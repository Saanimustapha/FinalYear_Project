from fastapi import APIRouter, Depends, HTTPException
from app.models.course import CourseCreate, CourseUpdate,AssignmentRequest
from app.utils.course import (
    create_course, update_course, delete_course,
    get_all_active_courses,get_all_inactive_courses, register_course_for_lecturer,fix_object_ids
)
from app.utils.auth import get_current_user
from app.utils.activity_log import log_activity
from bson import ObjectId
from app.database import db
from datetime import datetime


router = APIRouter()

async def only_admin(current_user: dict = Depends(get_current_user)) -> dict:
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Access denied: Admins only")
    return current_user


@router.post("/create")
async def create(course: CourseCreate, admin=Depends(only_admin)):
    await create_course(course.dict())
    await log_activity(
        user_id=str(admin["_id"]),
        action="Created a course",
        details={
            "code": course.code,
            "title": course.title,
            "credits": course.credits,
            "year_level": course.year_level
        }
    )
    return {"message": "Course created successfully"}

@router.put("/update/{course_id}")
async def update(course_id: str, updates: CourseUpdate, admin=Depends(only_admin)):
    update_data = updates.dict(exclude_unset=True)
    await update_course(course_id, update_data)
    await log_activity(
        user_id=str(admin["_id"]),
        action="updated a course",
        details={
            "course_id": course_id,
            "updates": update_data
        }
    )
    return {"message": "Course updated successfully"}

@router.put("/toggle-status/{course_id}")
async def toggle_course_status(course_id: str, admin=Depends(only_admin)):
    """
    Toggle the active status of a course (activate/deactivate)
    """
    try:
        # Get current course status
        course = await db["courses"].find_one({"_id": ObjectId(course_id)})
        if not course:
            raise HTTPException(status_code=404, detail="Course not found")

        # Toggle the active status
        new_status = not course.get("active", False)

        # Update the course
        await update_course(course_id, {"active": new_status})

        # Log the activity
        action = "activated" if new_status else "deactivated"
        await log_activity(
            user_id=str(admin["_id"]),
            action=f"{action.capitalize()} a course",
            details={
                "course_id": course_id,
                "course_title": course.get("title", "Unknown Course"),
                "new_status": "active" if new_status else "inactive"
            }
        )

        return {
            "message": f"Course {action} successfully",
            "active": new_status
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error toggling course status: {str(e)}")

@router.delete("/delete/{course_id}")
async def delete(course_id: str, admin=Depends(only_admin)):
    await delete_course(course_id)
    await log_activity(
        user_id=str(admin["_id"]),
        action="Deleted a course",
        details={
            "course_id": course_id
        }
    )
    return {"message": "Course deleted successfully"}


@router.get("/active")
async def list_active_courses(admin=Depends(only_admin)):
    try:
        courses = await get_all_active_courses()
        courses = fix_object_ids(courses)  # Convert ObjectIds to strings
        return {
            "courses": courses,
            "message": "Active courses retrieved successfully" if courses else "No active courses found"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")
    
@router.get("/inactive")
async def list_inactive_courses(admin=Depends(only_admin)):
    try:
        courses = await get_all_inactive_courses()
        courses = fix_object_ids(courses)  # Convert ObjectIds to strings
        return {
            "courses": courses,
            "message": "Inactive courses retrieved successfully" if courses else "No inactive courses found"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")
    
    

@router.post("/assign")
async def assign_course(
    request: AssignmentRequest,
    admin=Depends(only_admin)
):
    try:
        # Convert string IDs to ObjectId for MongoDB queries
        try:
            lecturer_object_id = ObjectId(request.lecturer_id)
        except Exception as e:
            raise HTTPException(status_code=400, detail="Invalid lecturer ID format")

        try:
            course_object_id = ObjectId(request.course_id)
        except Exception as e:
            raise HTTPException(status_code=400, detail="Invalid course ID format")

        # Fetch the lecturer's details from the 'users' collection
        lecturer = await db["users"].find_one({
            "_id": lecturer_object_id # Query by ObjectId
            # "role": "lecturer"          # Ensure the role is 'lecturer'
        })
        if not lecturer:
            raise HTTPException(status_code=404, detail="Lecturer not found")

        # Get lecturer's full name
        lecturer_name = lecturer.get("first_name", "Unknown Lecturer") + " " + lecturer.get("last_name", "")

        # Fetch the course's details from the 'courses' collection
        course = await db["courses"].find_one({"_id": course_object_id})
        if not course:
            raise HTTPException(status_code=404, detail="Course not found")

        course_name = course.get("title", "Unknown Course")

        # Check if the course has already been assigned for this semester/year
        existing = await db["lecturer_course_registrations"].find_one({
            "course_id": course_object_id,
            "semester": request.semester,
            "year": request.year
        })
        if existing:
            raise HTTPException(
                status_code=400,
                detail=f"'{course_name}' is already assigned for {request.semester} {request.year}."
            )

        # Register the course for the lecturer
        await register_course_for_lecturer(request.course_id, request.lecturer_id, request.semester, request.year)

        # Log the assignment
        await log_activity(
            user_id=str(admin["_id"]),
            action="Assigned course to lecturer",
            details=f"{course_name} assigned to {lecturer_name} for {request.semester} semester,{request.year}"
        )

        return {"message": f"Course '{course_name}' successfully assigned to lecturer '{lecturer_name}'"}

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error: {str(e)}")
    

