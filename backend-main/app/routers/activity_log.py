from fastapi import APIRouter, Depends, HTTPException
from typing import List
from app.schemas.activity_log import ActivityLogResponse
from app.utils.auth import get_current_user, ensure_admin
from app.database import db
from bson import ObjectId
from datetime import datetime

router = APIRouter()

@router.get("/activity", response_model=List[ActivityLogResponse])
async def get_activity_logs(
    current_user: dict = Depends(get_current_user), 
    is_admin: bool = Depends(ensure_admin)
):
    """
    Retrieves activity logs:
    - Admins: See all logs.
    - Regular users: See only their logs.
    """
    if is_admin:
        # Fetch all logs for admin
        activity_logs = await db.activity_logs.find().sort("timestamp", -1).to_list(100)
       
    else:
        user_id = str(current_user["_id"])  # Ensure correct type
        activity_logs = await db.activity_logs.find({"user_id": ObjectId(user_id)}).sort("timestamp", -1).to_list(100)
        
    # Now convert the data to the correct format before passing to ActivityLogResponse model
    return [
        ActivityLogResponse(
            user_id=str(log["user_id"]),  # Ensure user_id is a string
            user_name=log.get("user_name", "Unknown"),  # Ensure user_name exists or set a default
            action=log.get("action", "No action specified"),
            details=str(log.get("details", "")),  # Ensure details is a string, even if it's a dict
            timestamp=log["timestamp"] if isinstance(log["timestamp"], datetime) else datetime.fromisoformat(log["timestamp"])  # Convert to datetime if necessary
        ) 
        for log in activity_logs
    ]
