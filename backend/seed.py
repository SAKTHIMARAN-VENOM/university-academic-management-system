import os
import sys
from datetime import date, timedelta

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from sqlalchemy import text
from backend.database import engine, SessionLocal
from backend import models

try:
    from backend.auth import get_password_hash
except ImportError:
    # Fallback if auth isn't importable here for some reason
    from passlib.context import CryptContext
    pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
    def get_password_hash(password):
        return pwd_context.hash(password)

def run_seed():
    print("Dropping all objects in public schema radially via CASCADE...")
    with engine.connect() as con:
        con.execute(text("DROP SCHEMA public CASCADE; CREATE SCHEMA public;"))
        con.commit()
    
    print("Re-creating all tables cleanly...")
    models.Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    
    import random
    random.seed(42)

    # Seed Admins
    admin_hash = get_password_hash("admin123")
    for i in range(1, 4):
        admin = models.Admin(login_id=f"admin{i}", password_hash=admin_hash)
        db.add(admin)
    db.commit()

    # Base Courses
    courses = [
        models.Course(course_name="Data Structures", credits=4),
        models.Course(course_name="Database Systems", credits=4),
        models.Course(course_name="Operating Systems", credits=3),
        models.Course(course_name="Computer Networks", credits=3),
        models.Course(course_name="Machine Learning", credits=4),
    ]
    db.add_all(courses)
    db.commit()
    for c in courses: db.refresh(c)

    exam_schedule_rows = [
        models.ExamSchedule(subject_code="CS301", subject_name="Data Structures", semester=4, date=date.today() + timedelta(days=10), session="FN", time="09:30 AM - 12:30 PM"),
        models.ExamSchedule(subject_code="CS302", subject_name="Database Systems", semester=4, date=date.today() + timedelta(days=13), session="AN", time="01:30 PM - 04:30 PM"),
        models.ExamSchedule(subject_code="CS303", subject_name="Operating Systems", semester=4, date=date.today() + timedelta(days=16), session="FN", time="09:30 AM - 12:30 PM"),
        models.ExamSchedule(subject_code="CS304", subject_name="Computer Networks", semester=4, date=date.today() + timedelta(days=19), session="AN", time="01:30 PM - 04:30 PM"),
        models.ExamSchedule(subject_code="CS305", subject_name="Machine Learning", semester=4, date=date.today() + timedelta(days=22), session="FN", time="09:30 AM - 12:30 PM"),
    ]
    db.add_all(exam_schedule_rows)
    db.commit()
    
    student_names = [f"Student {i}" for i in range(1, 16)]
    
    students = []
    # Base Students
    student_hash = get_password_hash("student123")
    for idx, name in enumerate(student_names, 1):
        s = models.Student(
            login_id=f"student{idx}",
            password_hash=student_hash,
            name=name, 
            department=random.choice(["CSE", "ECE", "MECH", "IT"]),
            admission_year=random.choice([2021, 2022, 2023]),
            role="student"
        )
        db.add(s)
        students.append(s)
    db.commit()
    for s in students: db.refresh(s)

    # For each student, generate comprehensive data
    for s in students:
        # 1. Profile
        prof = models.StudentProfile(
            student_id=s.id,
            email=f"{s.name.split()[0].lower()}@university.edu",
            phone=f"+91 {random.randint(9000000000, 9999999999)}",
            address=f"{random.randint(10, 500)} Random St, City",
            department=s.department,
            year=2024 - s.admission_year,
            blood_group=random.choice(["O+","A+","B+","AB+","O-"]),
            dob=f"{random.randint(1,28)}/{random.randint(1,12)}/{2003 - (2024 - s.admission_year)}"
        )
        db.add(prof)

        # 2. Financials
        total_fees = random.choice([150000.0, 180000.0, 120000.0])
        paid = random.choice([total_fees, total_fees * 0.5, total_fees * 0.2, 0])
        due = total_fees - paid
        status = "PAID" if due == 0 else "PARTIAL" if paid > 0 else "DUE"
        
        fees = models.Fees(
            student_id=s.id,
            total_fees=total_fees,
            paid_amount=paid,
            due_amount=due,
            status=status
        )
        db.add(fees)
        
        if paid > 0:
            db.add(models.PaymentHistory(student_id=s.id, amount=paid))

        # 3. Academics & Attendance for 4 random courses
        enrolled_courses = random.sample(courses, 4)
        for c in enrolled_courses:
            db.add(models.Enrollment(student_id=s.id, course_id=c.id))
            
            # Synthetic variability
            base_skill = random.uniform(0.3, 0.95)
            
            ct1 = min(20, max(0, int(base_skill * 20 + random.uniform(-3, 3))))
            ct2 = min(20, max(0, int(base_skill * 20 + random.uniform(-3, 3))))
            asm = min(20, max(0, int(base_skill * 20 + random.uniform(-1, 3))))
            if random.random() < 0.15:
                asm = 0
            
            # Final is out of 100 but typically 60% weight if ct1,ct2,asm is 40.
            # We'll just define final_marks out of 100 directly matching skill.
            fin = min(100, max(0, int(base_skill * 100 + random.uniform(-10, 10))))

            rec = models.AcademicRecord(
                student_id=s.id,
                course_id=c.id,
                ct1_marks=ct1,
                ct2_marks=ct2,
                assignment_marks=asm,
                final_marks=fin
            )
            db.add(rec)
            
            # Attendance
            total_hrs = 45
            present = min(45, max(0, int(base_skill * 45 + random.uniform(-5, 5))))
            perc = (present / total_hrs) * 100
            
            att = models.Attendance(
                student_id=s.id,
                course_id=c.id,
                present_hours=present,
                absent_hours=total_hrs - present,
                attendance_percentage=perc
            )
            db.add(att)

    db.commit()
    print("Database successfuly seeded with 15 robust student dossiers and 3 admins.")
    db.close()

if __name__ == "__main__":
    run_seed()
