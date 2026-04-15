from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime, date

class StudentBase(BaseModel):
    name: str
    department: str
    admission_year: int
    role: str = "student"

class StudentCreate(StudentBase):
    pass

class StudentResponse(StudentBase):
    id: int
    class Config:
        from_attributes = True

class StudentListItem(BaseModel):
    id: int
    name: str
    department: str
    admission_year: int
    role: str = "student"
    class Config:
        from_attributes = True

class CourseBase(BaseModel):
    course_name: str
    credits: int

class CourseCreate(CourseBase):
    pass

class CourseResponse(CourseBase):
    id: int
    class Config:
        from_attributes = True

class AcademicRecordBase(BaseModel):
    student_id: int
    course_id: int
    ct1_marks: float
    ct2_marks: float
    assignment_marks: float
    final_marks: float

class AcademicRecordCreate(AcademicRecordBase):
    pass

class AcademicRecordResponse(AcademicRecordBase):
    id: int
    course_name: Optional[str] = None
    class Config:
        from_attributes = True

class StudentStats(BaseModel):
    student_id: int
    name: str
    average_final_marks: float
    average_ct1: float
    average_ct2: float
    average_attendance: float
    failed_subjects: int

class ProfileCreate(BaseModel):
    email: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    department: Optional[str] = None
    year: Optional[int] = None
    blood_group: Optional[str] = None
    dob: Optional[str] = None

class ProfileResponse(ProfileCreate):
    id: int
    student_id: int
    class Config:
        from_attributes = True

class CoreProfileUpdateReq(BaseModel):
    name: str
    email: Optional[str] = None
    department: Optional[str] = None

class CoreProfileUpdateResp(CoreProfileUpdateReq):
    id: int
    class Config:
        from_attributes = True

class AttendanceCreate(BaseModel):
    course_id: int
    present_hours: int
    absent_hours: int

class AttendanceResponse(BaseModel):
    id: int
    student_id: int
    course_id: int
    course_name: Optional[str] = None
    present_hours: int
    absent_hours: int
    attendance_percentage: float
    class Config:
        from_attributes = True

class AttendanceSummaryItem(BaseModel):
    subject: str
    present_hours: int
    absent_hours: int
    attendance_percentage: float

class AttendanceSummaryResponse(BaseModel):
    total_present_hours: int
    total_absent_hours: int
    overall_percentage: float
    subject_wise_attendance: List[AttendanceSummaryItem]

class ExamScheduleResponse(BaseModel):
    id: int
    subject_code: str
    subject_name: str
    semester: int
    date: date
    session: str
    time: str

    class Config:
        from_attributes = True

class StudentAnalysisAttendanceItem(BaseModel):
    subject: str
    percentage: float

class StudentAnalysisMarksItem(BaseModel):
    subject: str
    score: float

class StudentAnalysisResponse(BaseModel):
    attendance: List[StudentAnalysisAttendanceItem]
    marks: List[StudentAnalysisMarksItem]
    present_hours: int
    absent_hours: int
    insights: List[str]
    suggestions: List[str]

class PaymentHistoryResponse(BaseModel):
    id: int
    amount: float
    date: datetime
    payment_method: str
    class Config:
        from_attributes = True

class FeesCreate(BaseModel):
    total_fees: float
    paid_amount: float

class FeesResponse(BaseModel):
    id: int
    student_id: int
    total_fees: float
    paid_amount: float
    due_amount: float
    status: str
    history: List[PaymentHistoryResponse] = []
    class Config:
        from_attributes = True

class InsightsResponse(BaseModel):
    student_id: int
    name: str
    average_marks: float
    overall_attendance: float
    failed_subjects: int
    risk_level: str
    risk_probability: float
    warnings: List[str]

class PredictionResponse(BaseModel):
    risk_probability: float
    risk_level: str

class StudentFullResponse(BaseModel):
    student: StudentListItem
    profile: Optional[ProfileResponse] = None
    performance: Optional[StudentStats] = None
    academic_records: List[AcademicRecordResponse] = []
    attendance: List[AttendanceResponse] = []
    fees: Optional[FeesResponse] = None
    prediction: Optional[PredictionResponse] = None
    insights: Optional[InsightsResponse] = None

class Token(BaseModel):
    access_token: str
    token_type: str
    role: str

class TokenData(BaseModel):
    login_id: Optional[str] = None
    role: Optional[str] = None

class LoginRequest(BaseModel):
    login_id: str
    password: str
    role: str = "student"  # 'student' or 'admin'

class FeedbackBase(BaseModel):
    teacher_name: str
    feedback_text: str
    image_url: Optional[str] = None

class FeedbackCreate(FeedbackBase):
    pass

class FeedbackResponse(FeedbackBase):
    id: int
    student_id: int
    timestamp: datetime

    class Config:
        from_attributes = True
