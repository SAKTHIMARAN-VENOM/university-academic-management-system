from sqlalchemy.orm import Session
from sqlalchemy import func
from . import models, schemas
from datetime import datetime

def create_student(db: Session, student: schemas.StudentCreate):
    db_student = models.Student(**student.model_dump())
    db.add(db_student)
    db.commit()
    db.refresh(db_student)
    return db_student

def create_course(db: Session, course: schemas.CourseCreate):
    db_course = models.Course(**course.model_dump())
    db.add(db_course)
    db.commit()
    db.refresh(db_course)
    return db_course

def create_academic_record(db: Session, record: schemas.AcademicRecordCreate):
    enrollment = db.query(models.Enrollment).filter(
        models.Enrollment.student_id == record.student_id,
        models.Enrollment.course_id == record.course_id
    ).first()
    if not enrollment:
        enrollment = models.Enrollment(student_id=record.student_id, course_id=record.course_id)
        db.add(enrollment)
        db.commit()
        db.refresh(enrollment)
        
    db_record = db.query(models.AcademicRecord).filter(
        models.AcademicRecord.student_id == record.student_id,
        models.AcademicRecord.course_id == record.course_id
    ).first()

    if db_record:
        for k, v in record.model_dump().items():
            setattr(db_record, k, v)
    else:
        db_record = models.AcademicRecord(**record.model_dump())
        db.add(db_record)

    db.commit()
    db.refresh(db_record)
    return db_record

def get_academic_records(db: Session, student_id: int):
    records = db.query(models.AcademicRecord, models.Course.course_name).join(
        models.Course, models.Course.id == models.AcademicRecord.course_id
    ).filter(models.AcademicRecord.student_id == student_id).all()

    response = []
    for r, c_name in records:
        r_dict = r.__dict__.copy()
        r_dict["course_name"] = c_name
        response.append(r_dict)
    return response

def get_student_performance(db: Session, student_id: int):
    records = db.query(models.AcademicRecord).filter(models.AcademicRecord.student_id == student_id).all()
    attendances = db.query(models.Attendance).filter(models.Attendance.student_id == student_id).all()
    student = db.query(models.Student).filter(models.Student.id == student_id).first()

    if not student:
        return None

    total_final = sum(r.final_marks for r in records)
    total_ct1 = sum(r.ct1_marks for r in records)
    total_ct2 = sum(r.ct2_marks for r in records)
    total_asn = sum(r.assignment_marks for r in records)
    failed_count = sum(1 for r in records if r.final_marks < 50)
    
    avg_final = total_final / len(records) if len(records) > 0 else 0.0
    avg_ct1 = total_ct1 / len(records) if len(records) > 0 else 0.0
    avg_ct2 = total_ct2 / len(records) if len(records) > 0 else 0.0
    avg_asn = total_asn / len(records) if len(records) > 0 else 0.0

    total_att = sum(a.attendance_percentage for a in attendances)
    avg_att = total_att / len(attendances) if len(attendances) > 0 else 0.0

    return {
        "student_id": student.id,
        "name": student.name,
        "average_final_marks": avg_final,
        "average_ct1": avg_ct1,
        "average_ct2": avg_ct2,
        "average_assignment": avg_asn,
        "average_attendance": avg_att,
        "failed_subjects": failed_count
    }

def get_top_students(db: Session):
    avg_marks_subq = db.query(
        models.AcademicRecord.student_id,
        func.avg(models.AcademicRecord.final_marks).label('avg_marks')
    ).group_by(models.AcademicRecord.student_id).subquery()

    ranked_students = db.query(
        avg_marks_subq.c.student_id,
        avg_marks_subq.c.avg_marks,
        func.rank().over(order_by=avg_marks_subq.c.avg_marks.desc()).label('rank')
    ).subquery()
    
    top_5 = db.query(
        models.Student.id,
        models.Student.name,
        ranked_students.c.avg_marks,
        ranked_students.c.rank
    ).join(
        ranked_students, 
        models.Student.id == ranked_students.c.student_id
    ).order_by(ranked_students.c.rank).limit(5).all()

    return [{"student_id": row.id, "name": row.name, "average_marks": float(row.avg_marks) if row.avg_marks else 0.0, "rank": int(row.rank)} for row in top_5]

def get_all_student_stats(db: Session):
    students = db.query(models.Student).all()
    stats = []
    for s in students:
        p = get_student_performance(db, s.id)
        if p:
            stats.append(p)
    return stats


# --- Profile ---
def create_or_update_profile(db: Session, student_id: int, profile: schemas.ProfileCreate):
    db_profile = db.query(models.StudentProfile).filter(models.StudentProfile.student_id == student_id).first()
    if not db_profile:
        db_profile = models.StudentProfile(student_id=student_id, **profile.model_dump(exclude_unset=True))
        db.add(db_profile)
    else:
        for key, value in profile.model_dump(exclude_unset=True).items():
            setattr(db_profile, key, value)
    db.commit()
    db.refresh(db_profile)
    return db_profile

def get_profile(db: Session, student_id: int):
    return db.query(models.StudentProfile).filter(models.StudentProfile.student_id == student_id).first()


# --- Attendance ---
def add_attendance(db: Session, student_id: int, attendance: schemas.AttendanceCreate):
    perc = 0.0
    total = attendance.present_hours + attendance.absent_hours
    if total > 0:
        perc = (attendance.present_hours / total) * 100

    db_att = db.query(models.Attendance).filter(
        models.Attendance.student_id == student_id,
        models.Attendance.course_id == attendance.course_id
    ).first()

    if db_att:
        db_att.present_hours = attendance.present_hours
        db_att.absent_hours = attendance.absent_hours
        db_att.attendance_percentage = perc
    else:
        db_att = models.Attendance(
            student_id=student_id,
            course_id=attendance.course_id,
            present_hours=attendance.present_hours,
            absent_hours=attendance.absent_hours,
            attendance_percentage=perc
        )
        db.add(db_att)
    db.commit()
    db.refresh(db_att)
    return db_att

def get_attendance(db: Session, student_id: int):
    records = db.query(models.Attendance, models.Course.course_name).join(
        models.Course, models.Course.id == models.Attendance.course_id
    ).filter(models.Attendance.student_id == student_id).all()
    
    res = []
    for a, cname in records:
        adict = a.__dict__.copy()
        adict["course_name"] = cname
        res.append(adict)
    return res


# --- Fees ---
def create_or_update_fees(db: Session, student_id: int, fees: schemas.FeesCreate):
    due = fees.total_fees - fees.paid_amount
    status = "PAID" if due <= 0 else "PARTIAL" if fees.paid_amount > 0 else "DUE"
    
    db_fees = db.query(models.Fees).filter(models.Fees.student_id == student_id).first()
    if db_fees:
        db_fees.total_fees = fees.total_fees
        
        # If paid_amount changed, it's a new payment
        if fees.paid_amount > db_fees.paid_amount:
            diff = fees.paid_amount - db_fees.paid_amount
            pay = models.PaymentHistory(student_id=student_id, amount=diff)
            db.add(pay)
            
        db_fees.paid_amount = fees.paid_amount
        db_fees.due_amount = due
        db_fees.status = status
    else:
        db_fees = models.Fees(
            student_id=student_id, 
            total_fees=fees.total_fees, 
            paid_amount=fees.paid_amount, 
            due_amount=due, 
            status=status
        )
        db.add(db_fees)
        if fees.paid_amount > 0:
            pay = models.PaymentHistory(student_id=student_id, amount=fees.paid_amount)
            db.add(pay)

    db.commit()
    db.refresh(db_fees)
    return db_fees

def get_fees(db: Session, student_id: int):
    fees = db.query(models.Fees).filter(models.Fees.student_id == student_id).first()
    if not fees:
        return None
    history = db.query(models.PaymentHistory).filter(models.PaymentHistory.student_id == student_id).order_by(models.PaymentHistory.date.desc()).all()
    fees_dict = fees.__dict__.copy()
    fees_dict["history"] = history
    return fees_dict
