from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
from .database import Base

class Student(Base):
    __tablename__ = "students"

    id = Column(Integer, primary_key=True, index=True)
    login_id = Column(String, unique=True, index=True)
    password_hash = Column(String)
    name = Column(String, index=True)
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
