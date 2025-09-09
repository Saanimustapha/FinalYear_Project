from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class CourseCreate(BaseModel):
    code: str
    title: str
    year_level: int  # e.g., 100, 200, 300, 400
    description: str
    credits: str
    active: Optional[bool] = False  # default value

class CourseUpdate(BaseModel):
    title: Optional[str] = None
    year_level: Optional[int] = None
    description: Optional[str] = None
    credits: Optional[int] = None
    completed: Optional[bool] = None

class AssignmentRequest(BaseModel):
    lecturer_id: str
    course_id: str
    semester: str
    year: int


class CourseInDB(CourseCreate):
    id: str
    completed_at: Optional[datetime] = None

class PromotionRequest(BaseModel):
    exceptions: Optional[List[str]] = None
