from typing import Optional
from pydantic import BaseModel
from datetime import datetime

class ActivityLog(BaseModel):
    user_id: str  
    action: str   
    details: Optional[str] = None  
    timestamp: datetime = datetime.utcnow()  
