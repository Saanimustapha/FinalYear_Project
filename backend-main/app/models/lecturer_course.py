from pydantic import BaseModel
from enum import Enum
from typing import Optional

class SemesterEnum(str, Enum):
    first = "first"
    second = "second"
    
class LecturerCourseRegistration(BaseModel):
    course_id: str
    semester: SemesterEnum
    year: int

class CourseStudentUpdate(BaseModel):
    course_id: str
    student_id: str
    semester: Optional[SemesterEnum]
    year: Optional[int]

class UpdateStudentModel(BaseModel):
    oldStudentId: str
    newStudentId: Optional[str] = None
    name: Optional[str] = None
    level: Optional[str] = None