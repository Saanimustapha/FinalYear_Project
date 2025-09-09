import os
import face_recognition
import numpy as np
import asyncio
from datetime import datetime
from bson import ObjectId
from app.database import get_database
from app.utils.activity_log import log_activity

# MongoDB Setup
db = get_database()
collection = db["face_encodings"]
classlist_collection = db["class_list"]

# Constants
STUDENTS_DIR = "students"
CHECK_INTERVAL = 10  # seconds


async def get_admin_user_id():
    """Fetch the admin user's ObjectId from MongoDB."""
    admin_user = await db.users.find_one({"role": "admin"})
    return admin_user["_id"] if admin_user else None


async def process_student_folder(student_name, admin_id):
    student_path = os.path.join(STUDENTS_DIR, student_name)
    encodings = []

    # Expect folder name format: 12345678_Nicole Brown_CPEN L400
    parts = student_name.split("_")
    if len(parts) < 3:
        print(f"⛔ Skipping {student_name}: Invalid folder name format.")
        return

    student_id, name, level = parts[0], parts[1], parts[2]
    # formatted_class_name = level.replace(" ", "")  # E.g., "CPEN 400" → "CPENL400"

    # Check if already uploaded
    existing = await collection.find_one({"student_id": student_id, "uploaded": True})

    for image_name in os.listdir(student_path):
        image_path = os.path.join(student_path, image_name)
        try:
            if image_name.lower().endswith(('.jpg', '.jpeg', '.png')):
                image = face_recognition.load_image_file(image_path)
                face_encs = face_recognition.face_encodings(image)
                for enc in face_encs:
                    norm_enc = enc / np.linalg.norm(enc)
                    encodings.append(norm_enc.tolist())
        except Exception as e:
            print(f"❌ Error processing {image_name}: {e}")

    if not encodings:
        print(f"❌ No valid face encodings found for {name}")
        return

    face_encoding_data = {
        "student_id": student_id,
        "name": name,
        "level": level,
        "uploaded": True,
        "encodings": encodings,
        "num_encodings": len(encodings),
        "updated_at": datetime.utcnow()
    }

    try:
        # Update or insert (upsert) the student's face data
        await collection.update_one(
            {"student_id": student_id},
            {"$set": face_encoding_data},
            upsert=True
        )

        if existing:
            print(f"🔄 Updated encodings for {name} (ID: {student_id}) in MongoDB.")
        else:
            print(f"✅ Uploaded {len(encodings)} encodings for {name} ({level}) to MongoDB.")

    except Exception as e:
        print(f"❌ Failed to write to MongoDB: {e}")
        return

    # ➕ Add student name and ID to classlist
    try:
        await classlist_collection.update_one(
            {"class": level},
            {
            "$addToSet": {
                "students": {
                    "student_id": student_id,
                    "name": name
                }
            }
            },
            upsert=True  # Create the class if it doesn’t exist yet
        )
        print(f"📚 Added student {student_id} to class {level}.")
    except Exception as e:
        print(f"❌ Failed to update classlist: {e}")

    if admin_id:
        await log_activity(
            user_id=admin_id,
            action="uploaded face encodings",
            details=f"{len(encodings)} encodings for {name} ({student_id}, Level: {level})"
        )



async def start_face_listener():
    """Monitors the students folder for new additions."""
    processed_students = set()
    admin_id = await get_admin_user_id()

    print("👀 Listening for new student folders...")

    while True:
        try:
            current_students = set(os.listdir(STUDENTS_DIR))
            new_students = current_students - processed_students

            if new_students:
                print(f"📂 New students detected: {new_students}")
                for student in new_students:
                    await process_student_folder(student, admin_id)

            processed_students = current_students

        except Exception as e:
            print(f"❌ Error during folder scan: {e}")

        await asyncio.sleep(CHECK_INTERVAL)