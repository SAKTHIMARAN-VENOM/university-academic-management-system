from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, Date
from sqlalchemy.orm import relationship
from datetime import datetime
from .database import Base

class Student(Base):
    __tablename__ = "students"

    id = Column(Integer, primary_key=True, index=True)
    login_id = Column(String, unique=True, index=True)
    password_hash = Column(String)
    name = Column(String, index=True)
    email = Column(String, index=True, nullable=True)
    department = Column(String, index=True)
    admission_year = Column(Integer)
    role = Column(String, default="student")

    enrollments = relationship("Enrollment", back_populates="student", cascade="all, delete-orphan")
    profile = relationship("StudentProfile", back_populates="student", uselist=False, cascade="all, delete-orphan")
    attendances = relationship("Attendance", back_populates="student", cascade="all, delete-orphan")
    fees = relationship("Fees", back_populates="student", uselist=False, cascade="all, delete-orphan")
    academic_records = relationship("AcademicRecord", back_populates="student", cascade="all, delete-orphan")
    payments = relationship("PaymentHistory", back_populates="student", cascade="all, delete-orphan")
    feedbacks = relationship("Feedback", back_populates="student", cascade="all, delete-orphan")

class Admin(Base):
    __tablename__ = "admins"

    id = Column(Integer, primary_key=True, index=True)
    login_id = Column(String, unique=True, index=True)
    password_hash = Column(String)
    role = Column(String, default="admin")

class Feedback(Base):
    __tablename__ = "feedbacks"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"), nullable=False)
    teacher_name = Column(String, nullable=False)
    feedback_text = Column(String, nullable=False)
    image_url = Column(String, nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow)

    student = relationship("Student", back_populates="feedbacks")



class Course(Base):
    __tablename__ = "courses"

    id = Column(Integer, primary_key=True, index=True)
    course_name = Column(String, index=True)
    credits = Column(Integer)

    enrollments = relationship("Enrollment", back_populates="course", cascade="all, delete-orphan")
    academic_records = relationship("AcademicRecord", back_populates="course", cascade="all, delete-orphan")
    attendances = relationship("Attendance", back_populates="course", cascade="all, delete-orphan")


class Enrollment(Base):
    __tablename__ = "enrollments"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"))
    course_id = Column(Integer, ForeignKey("courses.id"))

    student = relationship("Student", back_populates="enrollments")
    course = relationship("Course", back_populates="enrollments")


class AcademicRecord(Base):
    __tablename__ = "academic_records"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"), nullable=False)
    course_id = Column(Integer, ForeignKey("courses.id"), nullable=False)
    ct1_marks = Column(Float, default=0.0)
    ct2_marks = Column(Float, default=0.0)
    assignment_marks = Column(Float, default=0.0)
    final_marks = Column(Float, default=0.0)

    student = relationship("Student", back_populates="academic_records")
    course = relationship("Course", back_populates="academic_records")


class StudentProfile(Base):
    __tablename__ = "student_profiles"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"), unique=True, nullable=False)
    email = Column(String)
    phone = Column(String)
    address = Column(String)
    department = Column(String)
    year = Column(Integer)
    blood_group = Column(String)
    dob = Column(String)

    student = relationship("Student", back_populates="profile")


class Attendance(Base):
    __tablename__ = "attendance"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"), nullable=False)
    course_id = Column(Integer, ForeignKey("courses.id"), nullable=False)
    present_hours = Column(Integer, default=0)
    absent_hours = Column(Integer, default=0)
    attendance_percentage = Column(Float, default=0.0)

    student = relationship("Student", back_populates="attendances")
    course = relationship("Course", back_populates="attendances")


class ExamSchedule(Base):
    __tablename__ = "exam_schedule"

    id = Column(Integer, primary_key=True, index=True)
    subject_code = Column(String, nullable=False, index=True)
    subject_name = Column(String, nullable=False)
    semester = Column(Integer, nullable=False, index=True)
    date = Column(Date, nullable=False, index=True)
    session = Column(String, nullable=False)
    time = Column(String, nullable=False)


class Fees(Base):
    __tablename__ = "fees"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"), unique=True, nullable=False)
    total_fees = Column(Float, default=0.0)
    paid_amount = Column(Float, default=0.0)
    due_amount = Column(Float, default=0.0)
    status = Column(String, default="DUE")  # PAID / PARTIAL / DUE

    student = relationship("Student", back_populates="fees")


class PaymentHistory(Base):
    __tablename__ = "payment_history"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"), nullable=False)
    amount = Column(Float, nullable=False)
    date = Column(DateTime, default=datetime.utcnow)
    payment_method = Column(String, default="BANK_TRANSFER")

    student = relationship("Student", back_populates="payments")

class ProfileUpdateLog(Base):
    __tablename__ = "profile_updates"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"), nullable=False)
    field_changed = Column(String, nullable=False)
    old_value = Column(String)
    new_value = Column(String)
    timestamp = Column(DateTime, default=datetime.utcnow)

    student = relationship("Student")


class Assignment(Base):
    __tablename__ = "assignments"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"), nullable=False)
    subject = Column(String, nullable=False)
    file_path = Column(String, nullable=False)
    uploaded_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    student = relationship("Student")
