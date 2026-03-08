from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from . import crud, models, schemas
from .database import engine, get_db
from .ml.predict import get_risk_prediction

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Student Performance Intelligence API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/add-student", response_model=schemas.StudentResponse)
def add_student(student: schemas.StudentCreate, db: Session = Depends(get_db)):
    return crud.create_student(db=db, student=student)

@app.post("/add-course", response_model=schemas.CourseResponse)
def add_course(course: schemas.CourseCreate, db: Session = Depends(get_db)):
    return crud.create_course(db=db, course=course)

@app.post("/add-grade", response_model=schemas.GradeResponse)
def add_grade(grade: schemas.GradeCreate, db: Session = Depends(get_db)):
    return crud.create_grade(db=db, grade=grade)

@app.get("/top-students")
def get_top_students(db: Session = Depends(get_db)):
    return crud.get_top_students(db=db)

@app.get("/student-performance/{student_id}")
def student_performance(student_id: int, db: Session = Depends(get_db)):
    perf = crud.get_student_performance(db=db, student_id=student_id)
    if not perf:
        raise HTTPException(status_code=404, detail="Student not found")
    return perf

@app.post("/predict-risk/{student_id}")
def predict_risk(student_id: int, db: Session = Depends(get_db)):
    perf = crud.get_student_performance(db=db, student_id=student_id)
    if not perf:
        raise HTTPException(status_code=404, detail="Student not found")
        
    prediction = get_risk_prediction(perf["average_marks"], perf["failed_subjects"])
    return prediction

@app.get("/stats")
def get_general_stats(db: Session = Depends(get_db)):
    total_students = db.query(models.Student).count()
    from sqlalchemy import func
    avg_query = db.query(func.avg(models.Grade.marks)).scalar()
    avg_marks = float(avg_query) if avg_query else 0.0
    return {
        "total_students": total_students,
        "average_marks": avg_marks
    }
