from fastapi import APIRouter, Depends, HTTPException
from app.utils.auth import get_current_user
from app.utils.course import fix_object_ids
from app.database import db
from bson import ObjectId

router = APIRouter()
courses_collection = db["courses"]

@router.get("/active")
async def get_active_courses(current_user: dict = Depends(get_current_user)):
    """
    Get all active courses - accessible to all authenticated users
    Returns 200 with empty array if no courses found (instead of 500 error)
    """
    try:
        cursor = db["courses"].find({"active": True})
        courses = await cursor.to_list(length=None)
        
        # Convert ObjectIds to strings
        courses = fix_object_ids(courses)
        
        return {
            "courses": courses,
            "message": "Active courses retrieved successfully" if courses else "No active courses found"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

@router.get("/inactive")
async def get_inactive_courses(current_user: dict = Depends(get_current_user)):
    """
    Get all inactive courses - accessible to all authenticated users
    Returns 200 with empty array if no courses found (instead of 500 error)
    """
    try:
        cursor = db["courses"].find({"active": False})
        courses = await cursor.to_list(length=None)
        
        # Convert ObjectIds to strings
        courses = fix_object_ids(courses)
        
        return {
            "courses": courses,
            "message": "Inactive courses retrieved successfully" if courses else "No inactive courses found"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

@router.get("/my-courses")
async def get_my_courses(current_user: dict = Depends(get_current_user)):
    """
    Get courses assigned to the current user - accessible to all authenticated users
    Returns 200 with empty array if no courses found (instead of 500 error)
    """
    try:
        # Fetch only the courses that the current user has registered for
        registrations = await db["lecturer_course_registrations"].find({
            "lecturer_id": current_user["_id"]
        }).to_list(length=None)

        # Format output with course code lookup
        pairings = []
        for reg in registrations:
            course_id = reg.get("course_id")
            course_code = "N/A"

            # Look up the course code from the courses collection
            if course_id:
                try:
                    course = await db["courses"].find_one({"_id": ObjectId(course_id)})
                    if course:
                        course_code = course.get("code", "N/A")
                except Exception:
                    pass  # Keep default course_code if lookup fails

            pairings.append({
                "course_id": str(course_id) if course_id else "",
                "course_code": course_code,
                "course_title": reg.get("course_title", "Unknown Course"),
                "lecturer_name": reg.get("lecturer_name", "Unknown Lecturer"),
                "semester": reg.get("semester", "N/A"),
                "year": reg.get("year", "N/A")
            })

        return {
            "pairings": pairings,
            "message": "User courses retrieved successfully" if pairings else "No courses found for user"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

@router.get("/all")
async def get_all_courses(current_user: dict = Depends(get_current_user)):
    """
    Get all courses (both active and inactive) - accessible to all authenticated users
    Returns 200 with empty array if no courses found (instead of 500 error)
    """
    try:
        cursor = db["courses"].find({})
        courses = await cursor.to_list(length=None)
        
        # Convert ObjectIds to strings
        courses = fix_object_ids(courses)
        
        return {
            "courses": courses,
            "message": "All courses retrieved successfully" if courses else "No courses found"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")
    


@router.put("/complete/{course_id}")
async def deactivate_course(course_id: str):
    if not ObjectId.is_valid(course_id):
        raise HTTPException(status_code=400, detail="Invalid course ID")

    result = await courses_collection.update_one(
        {"_id": ObjectId(course_id)},
        {"$set": {"active": False}}
    )

    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Course not found")

    return {"message": "Course marked as complete", "course_id": course_id}


@router.put("/activate/{course_id}")
async def activate_course(course_id: str):
    if not ObjectId.is_valid(course_id):
        raise HTTPException(status_code=400, detail="Invalid course ID")

    result = await courses_collection.update_one(
        {"_id": ObjectId(course_id)},
        {"$set": {"active": True}}
    )

    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Course not found")

    return {"message": "Course activated", "course_id": course_id}
