from pydantic import BaseModel
from typing import List, Optional

class StudentBase(BaseModel):
    name: str
    department: str
    admission_year: int

class StudentCreate(StudentBase):
    pass

class StudentResponse(StudentBase):
    id: int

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

class GradeCreate(BaseModel):
    student_id: int
    course_id: int
    marks: float

class GradeResponse(BaseModel):
    id: int
    enrollment_id: int
    marks: float

    class Config:
        from_attributes = True

class StudentStats(BaseModel):
    student_id: int
    name: str
    average_marks: float
    failed_subjects: int
