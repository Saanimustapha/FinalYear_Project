from app.database import get_database
from bson import ObjectId
from fastapi import HTTPException

db = get_database()
courses_collection = db["courses"]


async def create_course(course_data: dict):
    return await courses_collection.insert_one(course_data)

async def update_course(course_id: str, updates: dict):
    return await courses_collection.update_one(
        {"_id": ObjectId(course_id)}, {"$set": updates}
    )

async def delete_course(course_id: str):
    return await courses_collection.delete_one({"_id": ObjectId(course_id)})


async def get_all_active_courses():
    try:
        # Fetch courses where 'active' is True
        cursor = courses_collection.find({"active": True})
        courses = await cursor.to_list(length=None)

        # Return empty list instead of throwing error if no courses found
        return courses
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching active courses: {str(e)}")

    
async def get_all_inactive_courses():
    try:
        # Fetch courses where 'active' is False (i.e., inactive)
        cursor = courses_collection.find({"active": False})
        courses = await cursor.to_list(length=None)

        # Return empty list instead of throwing error if no courses found
        return courses
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching inactive courses: {str(e)}")


async def register_course_for_lecturer(course_id: str, lecturer_id: str, semester: str, year: int):
    try:
        # Convert string IDs to ObjectId for MongoDB queries
        course_obj_id = ObjectId(course_id)
        lecturer_obj_id = ObjectId(lecturer_id)

        # Fetch the course details from the 'courses' collection
        course = await courses_collection.find_one({"_id": course_obj_id})
        if not course:
            raise HTTPException(status_code=404, detail="Course not found")
        
        # Fetch the lecturer details from the 'users' collection (only lecturers)
        lecturer = await db["users"].find_one({
            "_id": lecturer_obj_id,
            # "role": "lecturer"  # Ensure we're fetching a lecturer
        })
        if not lecturer:
            raise HTTPException(status_code=404, detail="Lecturer not found")

        # Extract the necessary details for the registration
        course_title = course.get("title", "Unknown Course")  # Ensure the course has a title
        lecturer_name = lecturer.get("first_name", "Unknown") + " " + lecturer.get("last_name", "Lecturer")

        # Create the registration document to store
        registration = {
            "course_id": course_obj_id,
            "course_title": course_title,  # Storing the course title directly
            "lecturer_id": lecturer_obj_id,
            "lecturer_name": lecturer_name,  # Storing the full name of the lecturer
            "semester": semester,
            "year": year
        }

        # Insert the registration into the 'lecturer_course_registrations' collection
        await db["lecturer_course_registrations"].insert_one(registration)
        await db["courses"].update_one(
        {"_id": course_obj_id},
        {"$set": {"active": True}}
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error during registration: {str(e)}")
    
def fix_object_ids(course):
    if isinstance(course, list):
        return [fix_object_ids(item) for item in course]
    elif isinstance(course, dict):
        return {
            key: str(value) if isinstance(value, ObjectId) else fix_object_ids(value)
            for key, value in course.items()
        }
    else:
        return course