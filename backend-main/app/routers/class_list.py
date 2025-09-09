from fastapi import APIRouter, HTTPException, Depends,status
from app.database import get_database
from app.utils.activity_log import log_activity
from app.utils.auth import get_current_user,ensure_admin
from app.models.course import PromotionRequest
from app.models.lecturer_course import UpdateStudentModel
from bson import ObjectId
from motor.motor_asyncio import AsyncIOMotorClient
from pymongo import ReturnDocument
from datetime import datetime


router = APIRouter()
db = get_database()

PROGRAM_CODES = ['CPEN', 'BMEN', 'AREN', 'FPEN', 'MTEN']

@router.get("/by-course/{course_code}")
async def get_class_list_by_course(
    course_code: str,
    current_user: dict = Depends(get_current_user)
):
    """
    Get the class list for a course.
    - Extracts program from the course code
    - Extracts level from the course document
    - For general courses, returns students from all programs at that level
    """
    course_code = course_code.upper()

    # Step 1: Parse program from course code
    program = course_code[:4].upper()
    is_program_course = program in PROGRAM_CODES

    # Step 2: Get the level from the courses collection
    course = await db.courses.find_one({"code": course_code})
    if not course:
        raise HTTPException(status_code=404, detail=f"Course '{course_code}' not found")

    level = course.get("year_level")
    if not isinstance(level, int):
        raise HTTPException(status_code=500, detail=f"Course '{course_code}' has an invalid or missing level")

    # Step 3: If program is recognized, fetch that class
    if is_program_course:
        class_key = f"{program} {level}"
        class_doc = await db.class_list.find_one({"class": class_key})
        
        # Add level to each student
        students = []
        if class_doc and "students" in class_doc:
            for student in class_doc.get("students", []):
                student_with_level = student.copy()
                student_with_level["level"] = level
                students.append(student_with_level)
                
        return {
            "class": course_code,
            "students": students
        }

    # Step 4: For general courses, pull from all classes at that level
    matching_classes = await db.class_list.find({"class": {"$regex": f"{level}$"}}).to_list(length=None)
    students = []
    for cls in matching_classes:
        class_name = cls.get("class", "Unknown")
        for student in cls.get("students", []):
            student_with_level = student.copy()
            student_with_level["level"] = level
            students.append(student_with_level)
            
    return {
        "class": f"General Level {level}",
        "students": students
    }

@router.delete("/{course_code}/{student_id}")
async def remove_student_from_course_class(
    course_code: str,
    student_id: str,
    current_user: dict = Depends(get_current_user)
):
    """
    Remove a student from a class using the course code (e.g., CPEN200 or GST101).
    Only the lecturer registered for that course (by course_id) can perform this action.
    """
    course_code = course_code.upper()
    user_id = str(current_user["_id"])

    # Step 1: Get course document by course_code
    course = await db.courses.find_one({"code": course_code})
    if not course:
        raise HTTPException(status_code=404, detail="Course not found.")

    course_id = str(course["_id"])
    level = course.get("level")
    if not isinstance(level, int):
        raise HTTPException(status_code=500, detail="Course has invalid or missing level.")

    # Step 2: Confirm lecturer is registered for this course
    lecturer_course = await db.lecturer_course_registrations.find_one({
        "lecturer_id": user_id,
        "course_id": ObjectId(course_id)
    })

    if not lecturer_course:
        raise HTTPException(status_code=403, detail="⛔ You are not authorized to manage this course.")

    # Step 3: Extract program from code
    program = course_code[:4]
    removed = False

    if program in PROGRAM_CODES:
        class_key = f"{program}{level}"
        result = await db.class_list.update_one(
            {"class": class_key},
            {"$pull": {"students": {"student_id": student_id}}}
        )
        removed = result.modified_count > 0
    else:
        # General course – remove from all classes of that level
        matching_classes = await db.class_list.find({"class": {"$regex": f"{level}$"}}).to_list(length=None)
        for cls in matching_classes:
            result = await db.class_list.update_one(
                {"_id": cls["_id"]},
                {"$pull": {"students": {"student_id": student_id}}}
            )
            if result.modified_count > 0:
                removed = True

    # Step 4: Log action
    await log_activity(
        user_id=user_id,
        action="Removed student from class",
        details={
            "student_id": student_id,
            "course_code": course_code,
            "level": level,
            "program": program if program in PROGRAM_CODES else "GENERAL"
        }
    )

    if removed:
        return {"message": f"✅ Removed student {student_id} from class(es) for course {course_code}."}
    else:
        return {"message": f"⚠️ Student {student_id} not found in any class for course {course_code}."}
# Class List


PROMOTION_MAP = {
    "400": None,    # None means graduation
    "300": "400",
    "200": "300",
    "100": "200"
}

async def only_admin(current_user: dict = Depends(get_current_user)) -> dict:
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Access denied: Admins only")
    return current_user

@router.post("/promote-students")
async def promote_students(data: PromotionRequest, current_user=Depends(only_admin)):
    exception_ids = set(s.strip() for s in data.exceptions)
    promoted_count = 0
    graduated_count = 0
    skipped = []

    try:
        all_classes = await db.class_list.find().to_list(length=None)

        for class_doc in all_classes:
            old_level = class_doc.get("class", "").strip()
            try:
                prefix, number = old_level.split()
            except ValueError:
                skipped.append(old_level)
                continue

            if number not in PROMOTION_MAP:
                skipped.append(old_level)
                continue

            new_number = PROMOTION_MAP[number]
            # Filter students: exclude exceptions (repeaters)
            movers = [s for s in class_doc.get("students", []) if s["student_id"] not in exception_ids]
            repeaters = [s for s in class_doc.get("students", []) if s["student_id"] in exception_ids]

            # Move movers to new class or Graduated class
            if movers:
                if new_number is None:
                    # Graduated
                    grad_class = f"{prefix} Graduated"
                    await db.class_list.update_one(
                        {"class": grad_class},
                        {"$addToSet": {"students": {"$each": movers}}},
                        upsert=True
                    )
                    graduated_count += len(movers)
                else:
                    new_class = f"{prefix} {new_number}"
                    await db.class_list.update_one(
                        {"class": new_class},
                        {"$addToSet": {"students": {"$each": movers}}},
                        upsert=True
                    )
                    promoted_count += len(movers)

            # Update the original class with repeaters only (may leave empty)
            await db.class_list.update_one(
                {"_id": class_doc["_id"]},
                {"$set": {"students": repeaters}}
            )

        # Update face_encodings for movers (skip exceptions)
        all_encodings = await db.face_encodings.find().to_list(length=None)
        for student in all_encodings:
            sid = student.get("student_id", "").strip()
            if sid in exception_ids:
                continue  # skip repeaters

            old_level = student.get("level", "").strip()
            try:
                prefix, number = old_level.split()
            except ValueError:
                skipped.append(old_level)
                continue

            if number not in PROMOTION_MAP:
                skipped.append(old_level)
                continue

            new_number = PROMOTION_MAP[number]
            if new_number is None:
                new_level = f"{prefix} Graduated"
                await db.face_encodings.update_one(
                    {"_id": student["_id"]},
                    {"$set": {
                        "level": new_level,
                        "status": "graduated",
                        "updated_at": datetime.utcnow()
                    }}
                )
            else:
                new_level = f"{prefix} {new_number}"
                await db.face_encodings.update_one(
                    {"_id": student["_id"]},
                    {"$set": {
                        "level": new_level,
                        "updated_at": datetime.utcnow()
                    }}
                )

        await log_activity(
            user_id=str(current_user["_id"]),
            action="End of year student promotion",
            details=(
                f"{current_user.get('first_name', 'Unknown')} {current_user.get('last_name', 'Admin')} "
                f"promoted {promoted_count} students and graduated {graduated_count}. "
                f"Repeaters excluded: {len(exception_ids)}. "
                f"Skipped malformed classes: {', '.join(skipped) if skipped else 'None'}."
            )
        )

        return {
            "message": "Promotion completed successfully.",
            "promoted": promoted_count,
            "graduated": graduated_count,
            "repeaters": list(exception_ids),
            "skipped": skipped
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Promotion failed: {str(e)}")



@router.put("/students/update")
async def update_student(
    data: UpdateStudentModel,
    current_user: dict = Depends(get_current_user),  # get full user dict here
    is_admin: bool = Depends(ensure_admin)           # bool flag for admin check
):
    if not is_admin:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin access required")

    old_id = data.oldStudentId.strip()
    new_id = data.newStudentId.strip() if data.newStudentId else None
    new_name = data.name.strip() if data.name else None
    new_level = data.level.strip() if data.level else None

    # Find student in face_encodings
    student_face = await db.face_encodings.find_one({"student_id": old_id})
    if not student_face:
        raise HTTPException(status_code=404, detail="Student not found in face_encodings.")

    old_level = student_face.get("level", "").strip()
    if not old_level:
        raise HTTPException(status_code=400, detail="Student has no level information.")

    try:
        prefix, number = old_level.split(maxsplit=1)
    except Exception:
        prefix = old_level
        number = ""

    update_fields = {}
    if new_id and new_id != old_id:
        update_fields["student_id"] = new_id
    if new_name and new_name != student_face.get("name", ""):
        update_fields["name"] = new_name
    if new_level and new_level != number:
        update_fields["level"] = f"{prefix} {new_level}".strip()

    if update_fields:
        update_fields["updated_at"] = datetime.utcnow()
        await db.face_encodings.update_one({"student_id": old_id}, {"$set": update_fields})
    else:
        return {"message": "No changes detected for the student."}

    classes_with_student = await db.class_list.find({"students.student_id": old_id}).to_list(length=None)
    if not classes_with_student:
        raise HTTPException(status_code=404, detail="Student not found in class_list.")

    for class_doc in classes_with_student:
        if new_level and new_level != number:
            # Remove from old class
            await db.class_list.update_one(
                {"_id": class_doc["_id"]},
                {"$pull": {"students": {"student_id": old_id}}}
            )

            orig_student_name = next(
                (s["name"] for s in class_doc["students"] if s["student_id"] == old_id),
                None
            )
            student_name_to_add = new_name if new_name else orig_student_name or "Unknown"
            student_id_to_add = new_id if new_id else old_id
            new_class_name = f"{prefix} {new_level}".strip()

            await db.class_list.update_one(
                {"class": new_class_name},
                {"$addToSet": {"students": {"student_id": student_id_to_add, "name": student_name_to_add}}},
                upsert=True
            )
        else:
            update_query = {}
            if new_id and new_id != old_id:
                update_query["students.$.student_id"] = new_id
            if new_name and new_name != next((s["name"] for s in class_doc["students"] if s["student_id"] == old_id), ""):
                update_query["students.$.name"] = new_name

            if update_query:
                await db.class_list.update_one(
                    {"_id": class_doc["_id"], "students.student_id": old_id},
                    {"$set": update_query}
                )

    details = f"Updated student {old_id}"
    if new_id and new_id != old_id:
        details += f", student_id -> {new_id}"
    if new_name and new_name != student_face.get("name", ""):
        details += f", name -> {new_name}"
    if new_level and new_level != number:
        details += f", level -> {new_level}"

    await log_activity(
        user_id=str(current_user["_id"]),
        action="Update student data",
        details=details
    )

    return {"message": "Student update successful."}