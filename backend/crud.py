from sqlalchemy.orm import Session
from sqlalchemy import func
from . import models, schemas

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

def create_grade(db: Session, grade: schemas.GradeCreate):
    # Check if enrollment exists
    enrollment = db.query(models.Enrollment).filter(
        models.Enrollment.student_id == grade.student_id,
        models.Enrollment.course_id == grade.course_id
    ).first()
    
    if not enrollment:
        enrollment = models.Enrollment(student_id=grade.student_id, course_id=grade.course_id)
        db.add(enrollment)
        db.commit()
        db.refresh(enrollment)
        
    db_grade = models.Grade(enrollment_id=enrollment.id, marks=grade.marks)
    db.add(db_grade)
    db.commit()
    db.refresh(db_grade)
    return db_grade

def get_student_performance(db: Session, student_id: int):
    # Calculate average marks
    avg_marks_query = db.query(func.avg(models.Grade.marks)).join(
        models.Enrollment, models.Enrollment.id == models.Grade.enrollment_id
    ).filter(models.Enrollment.student_id == student_id).scalar()
    
    avg_marks = float(avg_marks_query) if avg_marks_query else 0.0
    
    # Count failed subjects (< 50)
    failed_count = db.query(models.Grade).join(
        models.Enrollment, models.Enrollment.id == models.Grade.enrollment_id
    ).filter(
        models.Enrollment.student_id == student_id,
        models.Grade.marks < 50
    ).count()
    
    student = db.query(models.Student).filter(models.Student.id == student_id).first()
    if not student:
        return None
        
    return {
        "student_id": student.id,
        "name": student.name,
        "average_marks": avg_marks,
        "failed_subjects": failed_count
    }

def get_top_students(db: Session):
    # Rank students using window function
    avg_marks_subq = db.query(
        models.Enrollment.student_id,
        func.avg(models.Grade.marks).label('avg_marks')
    ).join(
        models.Grade, 
        models.Grade.enrollment_id == models.Enrollment.id
    ).group_by(models.Enrollment.student_id).subquery()

    # Rank students
    ranked_students = db.query(
        avg_marks_subq.c.student_id,
        avg_marks_subq.c.avg_marks,
        func.rank().over(order_by=avg_marks_subq.c.avg_marks.desc()).label('rank')
    ).subquery()
    
    # Get top 5
    top_5 = db.query(
        models.Student.id,
        models.Student.name,
        ranked_students.c.avg_marks,
        ranked_students.c.rank
    ).join(
        ranked_students, 
        models.Student.id == ranked_students.c.student_id
    ).order_by(ranked_students.c.rank).limit(5).all()

    return [{"student_id": row.id, "name": row.name, "average_marks": float(row.avg_marks), "rank": int(row.rank)} for row in top_5]

def get_all_student_stats(db: Session):
    # For ML data gathering
    students = db.query(models.Student).all()
    stats = []
    for s in students:
        p = get_student_performance(db, s.id)
        if p:
            stats.append(p)
    return stats
