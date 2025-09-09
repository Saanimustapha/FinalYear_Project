from pydantic import BaseModel
from typing import List, Optional

class FaceResult(BaseModel):
    name: str
    coordinates: tuple

class EngagementResult(BaseModel):
    faces: List[FaceResult]
    attention_score: Optional[int]
    emotion: str
