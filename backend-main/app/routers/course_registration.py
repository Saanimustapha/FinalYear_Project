from fastapi import APIRouter, HTTPException, Depends
from app.models.lecturer_course import LecturerCourseRegistration, CourseStudentUpdate
from app.utils.auth import ensure_lecturer,ensure_lecturer_or_admin
from app.database import get_database
from app.utils.activity_log import log_activity
from datetime import datetime
from bson import ObjectId
from app.database import db


courses_collection = db["courses"]
active_courses = db["lecturer_course_registrations"]

router = APIRouter()
db = get_database()


@router.post("/register")
async def register_lecturer_course(
    registration: LecturerCourseRegistration,
    # Ensure only lecturers or admins can register courses
    current_user: dict = Depends(ensure_lecturer_or_admin)
):

    course_id = ObjectId(registration.course_id)

    existing = await db["lecturer_course_registrations"].find_one({
        "course_id": course_id,
        "semester": registration.semester,
        "year": registration.year
    })

    if existing:
        raise HTTPException(status_code=400, detail="Course already registered for this semester and year.")

    course = await db["courses"].find_one({"_id": course_id})
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    course_title = course.get("title", "Unknown Course")

    lecturer_name = f"{current_user.get('first_name', 'Unknown')} {current_user.get('last_name', 'Lecturer')}"
    lecturer_id = current_user["_id"]

    registration_doc = {
        "course_id": course_id,
        "course_title": course_title,
        "lecturer_id": lecturer_id,
        "lecturer_name": lecturer_name,
        "semester": registration.semester,
        "year": registration.year,
        "timestamp": datetime.utcnow()
    }

    await db["lecturer_course_registrations"].insert_one(registration_doc)
    await db["courses"].update_one(
    {"_id": course_id},
    {"$set": {"active": True}}
    )

    await log_activity(
        user_id=str(current_user["_id"]),
        action="Registered for a course",
        details=f"Lecturer {lecturer_name} registered for the course '{course_title}' for {registration.semester} semester, {registration.year}."
    )

    return {"message": "Course registered successfully."}


@router.get("/course-registrations")
async def get_lecturer_course_pairings(admin=Depends(ensure_lecturer_or_admin)):
    try:
        # Fetch all registrations
        registrations = await db["lecturer_course_registrations"].find().to_list(length=None)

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
            "message": "Course registrations retrieved successfully" if pairings else "No course registrations found"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

@router.get("/my-courses")
async def get_my_courses(current_user: dict = Depends(ensure_lecturer)):
    try:
        # Fetch only the courses that the current user (lecturer) has registered for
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


@router.post("/complete/{course_id}")
async def mark_course_completed(course_id: str, lecturer=Depends(ensure_lecturer_or_admin)):
    # 1) Convert the incoming course_id string into an ObjectId
    try:
        course_obj_id = ObjectId(course_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid course_id format")

    # 2) Look up the "active" registration in lecturer_course_registrations
    reg = await active_courses.find_one({"course_id": course_obj_id})
    if not reg:
        raise HTTPException(status_code=404, detail="Course not found in active courses")

    # 3) Ensure that this lecturer actually registered that course
    #    (compare ObjectId fields or their string forms)
    stored_lecturer_id = reg.get("lecturer_id")
    current_lecturer_id = lecturer["_id"]

    # If your DB stored `lecturer_id` as ObjectId:
    if isinstance(stored_lecturer_id, ObjectId):
        if stored_lecturer_id != current_lecturer_id:
            raise HTTPException(status_code=403, detail="You did not register this course")
    else:
        # If somehow it's stored as a string:
        if str(stored_lecturer_id) != str(current_lecturer_id):
            raise HTTPException(status_code=403, detail="You did not register this course")

    # 4) Mark the course itself as inactive/completed in the "courses" collection
    update_result = await courses_collection.update_one(
        {"_id": course_obj_id},
        {
            "$set": {
                "active": False,
                "completed_at": datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S")
            }
        }
    )
    if update_result.modified_count == 0:
        raise HTTPException(status_code=500, detail="Failed to mark the course complete.")

    # 5) Remove that registration entry from `lecturer_course_registrations`
    await active_courses.delete_one({"course_id": course_obj_id})

    # 6) Log the activity
    await log_activity(
        user_id=str(current_lecturer_id),
        action="Marked a course as completed",
        details=(
            f"{reg.get('course_title')} marked complete "
            f"by {lecturer.get('first_name')} {lecturer.get('last_name')}"
        )
    )

    return {"message": "Course marked as completed and archived."}


@router.delete("/deregister/{course_id}")
async def deregister_course(course_id: str, current_user=Depends(ensure_lecturer_or_admin)):
    """
    Deregister a lecturer from a course without marking it as completed.
    This removes the course registration entirely.
    Lecturers can only deregister themselves, admins can deregister any lecturer.
    """
    # 1) Convert the incoming course_id string into an ObjectId
    try:
        course_obj_id = ObjectId(course_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid course_id format")

    # 2) Determine target lecturer based on user role
    current_user_role = current_user.get("role")
    current_user_id = current_user["_id"]

    if current_user_role == "admin":
        # Admin can deregister any lecturer - find the registration
        reg = await db["lecturer_course_registrations"].find_one({
            "course_id": course_obj_id
        })
        if not reg:
            raise HTTPException(status_code=404, detail="Course registration not found")
        target_lecturer_id = reg.get("lecturer_id")
    else:
        # Lecturer can only deregister themselves
        reg = await db["lecturer_course_registrations"].find_one({
            "course_id": course_obj_id,
            "lecturer_id": current_user_id
        })
        if not reg:
            raise HTTPException(status_code=404, detail="Course registration not found for you")
        target_lecturer_id = current_user_id

    # 3) Remove the registration entry from lecturer_course_registrations
    delete_result = await db["lecturer_course_registrations"].delete_one({
        "course_id": course_obj_id,
        "lecturer_id": target_lecturer_id
    })

    if delete_result.deleted_count == 0:
        raise HTTPException(status_code=500, detail="Failed to deregister from course")

    # 4) Check if this was the last registration for this course
    # If so, mark the course as inactive
    remaining_registrations = await db["lecturer_course_registrations"].count_documents({
        "course_id": course_obj_id
    })

    if remaining_registrations == 0:
        await courses_collection.update_one(
            {"_id": course_obj_id},
            {"$set": {"active": False}}
        )

    # 5) Log the activity
    await log_activity(
        user_id=str(current_user_id),
        action="Deregistered from course" if current_user_role != "admin" else "Admin deregistered lecturer from course",
        details=(
            f"{reg.get('course_title')} deregistered "
            f"by {current_user.get('first_name')} {current_user.get('last_name')}"
        )
    )

    return {"message": f"Successfully deregistered from course '{reg.get('course_title')}'"}