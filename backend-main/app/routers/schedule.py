from fastapi import APIRouter, Depends, HTTPException
from app.schemas.schedule import ScheduleCreate,ScheduleUpdate
from app.utils.schedule import create_schedule, get_all_schedules, get_lecturer_schedules
from app.utils.auth import get_current_user
from app.utils.activity_log import log_activity
from app.database import db
from bson import ObjectId
from fastapi.encoders import jsonable_encoder
from fastapi.responses import JSONResponse

router = APIRouter()

schedule_collection = db["schedules"]

@router.post("/create")
async def create(schedule: ScheduleCreate, current_user=Depends(get_current_user)):
    try:
        # Convert IDs
        course_id = ObjectId(schedule.course_id)
        user_id = ObjectId(schedule.lecturer_id)

        # Check course exists
        course = await db["courses"].find_one({"_id": course_id})
        if not course:
            raise HTTPException(status_code=404, detail="Course not found")
        course_title = course.get("title", "Unknown Course")

        # Check if user exists and has appropriate role
        user = await db["users"].find_one({
            "_id": user_id,
            "role": {"$in": ["lecturer", "admin"]}
        })
        if not user:
            raise HTTPException(status_code=404, detail="Lecturer/Admin not found")

        # Validate course registration
        registration = await db["lecturer_course_registrations"].find_one({
            "course_id": course_id,
            "lecturer_id": user_id,
            "semester": schedule.semester,
            "year": schedule.year
        })
        if not registration:
            raise HTTPException(status_code=400, detail="Course not registered for this user")

        # Check for duplicate schedule
        for entry in schedule.schedule:
            duplicate = await db["schedules"].find_one({
                "course_id": course_id,
                "lecturer_id": user_id,
                "semester": schedule.semester,
                "year": schedule.year,
                "schedule.day": entry.day,
                "schedule.start_time": entry.start_time,
                "schedule.end_time": entry.end_time
            })
            if duplicate:
                raise HTTPException(
                    status_code=400,
                    detail=f"Duplicate schedule exists for {entry.day} from {entry.start_time} to {entry.end_time}"
                )

        # Add course title to saved data
        schedule_data = schedule.dict()
        schedule_data["course_title"] = course_title

        # Save to DB
        schedule_id = await create_schedule(schedule_data)

        # Log activity
        schedule_times = ', '.join([
            f"{entry.day}: {entry.start_time} to {entry.end_time}"
            for entry in schedule.schedule
        ])

        await log_activity(
            user_id=str(current_user["_id"]),
            action="Created class schedule",
            details=f"{course_title} scheduled on {schedule_times} in {schedule.venue}"
        )

        return {
            "message": "Schedule created",
            "schedule_id": schedule_id,
            "course": {
                "id": str(course_id),
                "title": course_title
            }
        }

    except Exception as e:
        print(f"Error in schedule creation: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error occurred: {str(e)}")



@router.get("/all")
async def list_schedules():
    try:
        schedules = await get_all_schedules()
        return {"schedules": schedules}
    except Exception as e:
        print(f"Error retrieving schedules: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error retrieving schedules: {str(e)}")


@router.delete("/{schedule_id}")
async def delete_schedule(schedule_id: str, current_user=Depends(get_current_user)):
    """
    Delete a schedule. Lecturers can only delete their own schedules,
    while admins can delete any schedule.
    """
    try:
        # Convert schedule_id to ObjectId
        try:
            schedule_obj_id = ObjectId(schedule_id)
        except Exception:
            raise HTTPException(status_code=400, detail="Invalid schedule ID format")

        # Find the schedule
        schedule = await db["schedules"].find_one({"_id": schedule_obj_id})
        if not schedule:
            raise HTTPException(status_code=404, detail="Schedule not found")

        # Check permissions
        current_user_id = current_user["_id"]
        current_user_role = current_user.get("role")
        schedule_lecturer_id = schedule.get("lecturer_id")

        # Admins can delete any schedule, lecturers can only delete their own
        if current_user_role != "admin" and current_user_id != schedule_lecturer_id:
            raise HTTPException(
                status_code=403,
                detail="You can only delete your own schedules"
            )

        # Delete the schedule
        delete_result = await db["schedules"].delete_one({"_id": schedule_obj_id})
        if delete_result.deleted_count == 0:
            raise HTTPException(status_code=500, detail="Failed to delete schedule")

        # Log activity
        course_title = schedule.get("course_title", "Unknown Course")
        schedule_times = ', '.join([
            f"{entry.get('day', 'Unknown')}: {entry.get('start_time', 'Unknown')} to {entry.get('end_time', 'Unknown')}"
            for entry in schedule.get("schedule", [])
        ])

        await log_activity(
            user_id=str(current_user_id),
            action="Deleted class schedule",
            details=f"{course_title} schedule deleted ({schedule_times})"
        )

        return {"message": f"Schedule for '{course_title}' deleted successfully"}

    except HTTPException:
        raise
    except Exception as e:
        print(f"Error deleting schedule: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error deleting schedule: {str(e)}")


@router.get("/lecturer/{lecturer_id}")
async def get_lecturer_schedule(lecturer_id: str, current_user=Depends(get_current_user)):
    """
    Get all schedules for a specific lecturer.
    Lecturers can only view their own schedules, while admins can view any lecturer's schedules.
    """
    try:
        # Check permissions
        current_user_id = str(current_user["_id"])
        current_user_role = current_user.get("role")
        
        # Enforce permission: only admins can view other lecturers' schedules
        if current_user_role != "admin" and current_user_id != lecturer_id:
            raise HTTPException(
                status_code=403,
                detail="You can only view your own schedules"
            )
            
        # Get the lecturer's schedules
        schedules = await get_lecturer_schedules(lecturer_id)
        
        return {"schedules": schedules}
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error retrieving lecturer schedules: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error retrieving lecturer schedules: {str(e)}")


@router.put("/update/{schedule_id}")
async def update_schedule(schedule_id: str, updated: ScheduleUpdate):
    # 1) Validate ID
    try:
        oid = ObjectId(schedule_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid schedule ID")

    # 2) Only include fields the client sent (ensure plain dicts)
    update_data = (
        updated.model_dump(exclude_unset=True)  # Pydantic v2
        if hasattr(updated, "model_dump")
        else updated.dict(exclude_unset=True)   # Pydantic v1 fallback
    )

    # If 'schedule' is present, ensure it's a list of plain dicts
    if "schedule" in update_data and update_data["schedule"] is not None:
        update_data["schedule"] = [
            (ds if isinstance(ds, dict) else
             (ds.model_dump() if hasattr(ds, "model_dump") else ds.dict()))
            for ds in update_data["schedule"]
        ]

    if not update_data:
        raise HTTPException(status_code=400, detail="No fields provided for update")

    # (Optional) If you store course_id/lecturer_id as ObjectId in Mongo, coerce them here:
    for fk in ("course_id", "lecturer_id"):
        v = update_data.get(fk)
        if isinstance(v, str) and len(v) == 24:
            try:
                update_data[fk] = ObjectId(v)
            except Exception:
                # leave as string if you actually store them as strings
                pass

    # 3) Perform update
    result = await schedule_collection.update_one({"_id": oid}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Schedule not found")

    # 4) Fetch & fully JSON-encode (convert ALL ObjectIds to str)
    doc = await schedule_collection.find_one({"_id": oid})
    if not doc:
        raise HTTPException(status_code=404, detail="Schedule not found after update")

    # Convert every ObjectId recursively
    doc_jsonable = jsonable_encoder(doc, custom_encoder={ObjectId: str})

    # 5) Return a Response (pre-encoded) so FastAPI won’t re-encode and blow up
    return JSONResponse(
        content=jsonable_encoder(
            {"message": "Schedule updated successfully", "data": doc_jsonable}
        )
    )
