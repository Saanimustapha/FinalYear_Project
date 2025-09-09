from app.database import db
from bson import ObjectId
from fastapi import HTTPException

async def create_schedule(schedule_data: dict):
    # Convert string IDs to ObjectId
    schedule_data["course_id"] = ObjectId(schedule_data["course_id"])
    schedule_data["lecturer_id"] = ObjectId(schedule_data["lecturer_id"])
    
    result = await db["schedules"].insert_one(schedule_data)
    return str(result.inserted_id)

async def get_all_schedules():
    cursor = db["schedules"].find({})
    schedules = []
    async for doc in cursor:
        doc["_id"] = str(doc["_id"])
        doc["course_id"] = str(doc["course_id"])
        doc["lecturer_id"] = str(doc["lecturer_id"])
        schedules.append(doc)
    return schedules

async def get_lecturer_schedules(lecturer_id: str):
    """
    Retrieve all schedules for a specific lecturer.
    
    Args:
        lecturer_id: The ID of the lecturer as a string
        
    Returns:
        A list of schedule documents with ObjectIds converted to strings
    """
    try:
        # Convert string ID to ObjectId for MongoDB query
        lecturer_obj_id = ObjectId(lecturer_id)
        
        # Query schedules collection for the lecturer's schedules
        cursor = db["schedules"].find({"lecturer_id": lecturer_obj_id})
        
        # Process results
        schedules = []
        async for doc in cursor:
            # Convert ObjectIds to strings for JSON serialization
            doc["_id"] = str(doc["_id"])
            doc["course_id"] = str(doc["course_id"])
            doc["lecturer_id"] = str(doc["lecturer_id"])
            schedules.append(doc)
            
        return schedules
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching lecturer schedules: {str(e)}")
