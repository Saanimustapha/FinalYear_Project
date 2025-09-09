from pydantic import BaseModel
from typing import List,Optional

class DaySchedule(BaseModel):
    day: str  # e.g., "Monday", "Tuesday", etc.
    start_time: str
    end_time: str

class ScheduleCreate(BaseModel):
    course_id: str
    lecturer_id: str
    schedule: List[DaySchedule]  # List of day-specific schedules
    venue: str
    semester: str
    year: int


class ScheduleUpdate(BaseModel):
    course_id: Optional[str] = None
    lecturer_id: Optional[str] = None
    schedule: Optional[List[DaySchedule]] = None
    venue: Optional[str] = None
    semester: Optional[str] = None
    year: Optional[int] = None