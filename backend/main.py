from fastapi import FastAPI, Depends, HTTPException, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from . import crud, models, schemas
from .database import engine, get_db
from .ml.predict import get_risk_prediction
import os
import shutil
from datetime import datetime

# Re-enforce schema definitions naturally
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="University Student Intelligence System")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
from .auth import verify_password, create_access_token, get_current_user, get_current_admin


@app.post("/login", response_model=schemas.Token)
def login(request: schemas.LoginRequest, db: Session = Depends(get_db)):
    if request.role == "student":
        user = db.query(models.Student).filter(models.Student.login_id == request.login_id).first()
    elif request.role == "admin":
        user = db.query(models.Admin).filter(models.Admin.login_id == request.login_id).first()
    else:
        raise HTTPException(status_code=400, detail="Invalid role specified")

    if not user or not verify_password(request.password, user.password_hash):
        raise HTTPException(
            status_code=401,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token = create_access_token(data={"sub": user.login_id, "role": request.role})
    return {"access_token": access_token, "token_type": "bearer", "role": request.role}

@app.get("/profile", response_model=schemas.CoreProfileUpdateResp)
def get_user_profile(db: Session = Depends(get_db), current_user = Depends(get_current_user)):
    return crud.get_core_profile(db, current_user.id)

@app.put("/profile", response_model=schemas.CoreProfileUpdateResp)
def update_user_profile(profile_data: schemas.CoreProfileUpdateReq, db: Session = Depends(get_db), current_user = Depends(get_current_user)):
    return crud.update_core_profile(db, current_user.id, profile_data)

@app.get("/stats")
def get_general_stats(db: Session = Depends(get_db)):
    total = db.query(models.Student).count()
    from sqlalchemy import func
    avg_query = db.query(func.avg(models.AcademicRecord.final_marks)).scalar()
    return {
        "total_students": total,
        "average_marks": float(avg_query) if avg_query else 0.0
    }

@app.get("/top-students")
def get_top_students(db: Session = Depends(get_db)):
    return crud.get_top_students(db=db)


# ========== STUDENT LIST + FULL ==========
@app.get("/students", response_model=list[schemas.StudentListItem])
def list_students(db: Session = Depends(get_db)):
    return db.query(models.Student).all()

@app.get("/students/{student_id}/full")
def get_student_full(student_id: int, db: Session = Depends(get_db)):
    student = db.query(models.Student).filter(models.Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    perf = crud.get_student_performance(db, student_id)
    profile = crud.get_profile(db, student_id)
    records = crud.get_academic_records(db, student_id)
    attendance = crud.get_attendance(db, student_id)
    fees = crud.get_fees(db, student_id)

    prediction = None
    insights_data = None
    if perf:
        pred = get_risk_prediction(
            attendance_percentage=perf["average_attendance"],
            ct1_marks=perf["average_ct1"],
            ct2_marks=perf["average_ct2"],
            assignment_marks=perf.get("average_assignment", 0),
            final_marks=perf["average_final_marks"]
        )
        prediction = pred

        warnings = []
        for att in attendance:
            if att["attendance_percentage"] < 75:
                warnings.append(f"Low attendance in {att.get('course_name', 'Subject')}: {att['attendance_percentage']:.1f}%")
        
        for r in records:
            if r["final_marks"] < 50:
                warnings.append(f"Failing Subject: {r.get('course_name')} ({r['final_marks']} / 100)")
                
        if pred["risk_level"] == "High":
            warnings.append(f"CRITICAL: Aggregated analytics anticipate HIGH failure trajectory (probability: {pred['risk_probability']*100:.1f}%)")
        elif pred["risk_level"] == "Medium":
            warnings.append(f"WARNING: Slipping thresholds dictate MEDIUM risk factors.")

        insights_data = {
            "student_id": perf["student_id"],
            "name": perf["name"],
            "average_marks": perf["average_final_marks"],
            "overall_attendance": perf["average_attendance"],
            "failed_subjects": perf["failed_subjects"],
            "risk_level": pred["risk_level"],
            "risk_probability": pred["risk_probability"],
            "warnings": warnings,
        }

    return {
        "student": {
            "id": student.id,
            "name": student.name,
            "department": student.department,
            "admission_year": student.admission_year,
            "role": student.role if student.role else "student",
        },
        "profile": profile,
        "performance": perf,
        "academic_records": records,
        "attendance": attendance,
        "fees": fees,
        "prediction": prediction,
        "insights": insights_data,
    }


# ========== SUB-ROUTES ==========

@app.get("/students/{student_id}/profile", response_model=schemas.ProfileResponse)
def get_student_profile(student_id: int, db: Session = Depends(get_db)):
    profile = crud.get_profile(db, student_id)
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    return profile

@app.put("/students/{student_id}/profile", response_model=schemas.ProfileResponse)
def update_profile(student_id: int, profile: schemas.ProfileCreate, db: Session = Depends(get_db)):
    return crud.create_or_update_profile(db, student_id, profile)

@app.post("/students/{student_id}/academic", response_model=schemas.AcademicRecordResponse)
def update_academic(student_id: int, record: schemas.AcademicRecordCreate, db: Session = Depends(get_db)):
    return crud.create_academic_record(db, record)

@app.post("/students/{student_id}/attendance", response_model=schemas.AttendanceResponse)
def update_attendance(student_id: int, attendance: schemas.AttendanceCreate, db: Session = Depends(get_db)):
    return crud.add_attendance(db, student_id, attendance)

@app.get("/attendance/summary/{student_id}", response_model=schemas.AttendanceSummaryResponse)
def get_attendance_summary(student_id: int, db: Session = Depends(get_db)):
    student = db.query(models.Student).filter(models.Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    return crud.get_attendance_summary(db, student_id)

@app.get("/exam-schedule", response_model=list[schemas.ExamScheduleResponse])
def get_exam_schedule(db: Session = Depends(get_db)):
    return crud.get_exam_schedule(db)

@app.get("/student-analysis/{student_id}", response_model=schemas.StudentAnalysisResponse)
def get_student_analysis(student_id: int, db: Session = Depends(get_db)):
    analysis = crud.get_student_analysis(db, student_id)
    if not analysis:
        raise HTTPException(status_code=404, detail="Student not found")
    return analysis

@app.post("/students/{student_id}/fees", response_model=schemas.FeesResponse)
def update_fees(student_id: int, fees: schemas.FeesCreate, db: Session = Depends(get_db)):
    return crud.create_or_update_fees(db, student_id, fees)

@app.post("/predict-risk/{student_id}")
def manual_predict_risk(student_id: int, db: Session = Depends(get_db)):
    perf = crud.get_student_performance(db=db, student_id=student_id)
    if not perf:
        raise HTTPException(status_code=404, detail="Student not found")
        
    return get_risk_prediction(
        perf["average_attendance"], 
        perf["average_ct1"], 
        perf["average_ct2"], 
        perf.get("average_assignment", 0), 
        perf["average_final_marks"]
    )

@app.post("/feedback", response_model=schemas.FeedbackResponse)
def submit_feedback(feedback: schemas.FeedbackCreate, db: Session = Depends(get_db), current_user = Depends(get_current_user)):
    # Assuming current_user is a Student object
    if getattr(current_user, "role", "student") != "student":
        raise HTTPException(status_code=403, detail="Only students can submit feedback")

    new_feedback = models.Feedback(
        student_id=current_user.id,
        teacher_name=feedback.teacher_name,
        feedback_text=feedback.feedback_text,
        image_url=feedback.image_url
    )
    db.add(new_feedback)
    db.commit()
    db.refresh(new_feedback)
    return new_feedback

@app.get("/feedback", response_model=list[schemas.FeedbackResponse])
def get_feedback(db: Session = Depends(get_db), current_admin = Depends(get_current_admin)):
    return db.query(models.Feedback).all()

# ========== ASSIGNMENT UPLOAD ==========

UPLOAD_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

ALLOWED_EXTENSIONS = {".pdf", ".docx", ".pptx", ".ppt"}
MAX_FILE_SIZE = 5 * 1024 * 1024  # 5MB


@app.post("/assignment/upload")
async def upload_assignment(
    student_id: int = Form(...),
    subject: str = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    # Validate file extension
    _, ext = os.path.splitext(file.filename)
    if ext.lower() not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid file type '{ext}'. Allowed: PDF, DOCX, PPT/PPTX",
        )

    # Validate file size
    contents = await file.read()
    if len(contents) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="File size exceeds 5MB limit")

    # Save file to uploads/
    safe_filename = f"{student_id}_{subject.replace(' ', '_')}_{int(datetime.utcnow().timestamp())}{ext.lower()}"
    file_path = os.path.join(UPLOAD_DIR, safe_filename)
    with open(file_path, "wb") as f:
        f.write(contents)

    # Check if record exists → UPDATE, else → INSERT
    existing = (
        db.query(models.Assignment)
        .filter(
            models.Assignment.student_id == student_id,
            models.Assignment.subject == subject,
        )
        .first()
    )

    if existing:
        # Remove old file if it exists
        if existing.file_path and os.path.exists(existing.file_path):
            try:
                os.remove(existing.file_path)
            except OSError:
                pass
        existing.file_path = file_path
        existing.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(existing)
        return {"message": f"Assignment for '{subject}' updated successfully", "action": "updated", "id": existing.id}
    else:
        new_assignment = models.Assignment(
            student_id=student_id,
            subject=subject,
            file_path=file_path,
        )
        db.add(new_assignment)
        db.commit()
        db.refresh(new_assignment)
        return {"message": f"Assignment for '{subject}' uploaded successfully", "action": "inserted", "id": new_assignment.id}


@app.get("/assignment/subjects")
def get_assignment_subjects(db: Session = Depends(get_db)):
    """Return list of available subjects (course names) for the dropdown."""
    courses = db.query(models.Course).all()
    return [{"id": c.id, "name": c.course_name} for c in courses]


@app.get("/assignments/{student_id}")
def get_student_assignments(student_id: int, db: Session = Depends(get_db)):
    """Return all assignments for a given student."""
    assignments = (
        db.query(models.Assignment)
        .filter(models.Assignment.student_id == student_id)
        .all()
    )
    return [
        {
            "id": a.id,
            "subject": a.subject,
            "file_path": a.file_path,
            "uploaded_at": a.uploaded_at.isoformat() if a.uploaded_at else None,
            "updated_at": a.updated_at.isoformat() if a.updated_at else None,
        }
        for a in assignments
    ]


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=10000)
