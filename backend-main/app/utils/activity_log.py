from datetime import datetime
from fastapi import HTTPException
from app.database import db
from bson import ObjectId

async def log_activity(user_id: str, action: str, details: str = None):
    # Fetch the user details from the database
    user = await db.users.find_one({"_id": ObjectId(user_id)})
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Get user details for the log
    user_name = f"{user.get('first_name', '')} {user.get('last_name', '')}".strip()
    user_role = user.get('role', 'Unknown Role')
    
    # If details are not provided, create a default message
    if not details:
        details = f"{action} performed by {user_name} ({user_role})."
    
    # Log entry
    log_entry = {
        "user_id": user_id,   
        "user_name": user_name,
        "user_role": user_role,
        "action": action,
        "details": details,
        "timestamp": datetime.utcnow(),
    }
    
    # Insert log entry into the activity logs collection
    await db.activity_logs.insert_one(log_entry)