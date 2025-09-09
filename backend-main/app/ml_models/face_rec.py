import face_recognition
import motor.motor_asyncio
import numpy as np
import os
import cv2

# MongoDB Setup
MONGO_URI = os.getenv("MONGO_URI", "mongodb+srv://root:foWac1KrbZBf3SYN@cluster0.irq1c.mongodb.net/")
DB_NAME = os.getenv("DB_NAME", "edugaze")

client = motor.motor_asyncio.AsyncIOMotorClient(MONGO_URI)
db = client[DB_NAME]
collection = db['face_encodings']

async def fetch_known_faces():
    known_faces = {}
    async for document in collection.find():
        person_name = document['name']
        encodings = document['encodings']
        student_id = document['student_id']
        known_faces[student_id] = {
            "name": person_name,
            "encodings": [np.array(enc) for enc in encodings]
        }
    return known_faces

async def recognize_faces(image_np):
    known_faces = await fetch_known_faces()
    rgb_image = cv2.cvtColor(image_np, cv2.COLOR_BGR2RGB)
    face_locations = face_recognition.face_locations(rgb_image)
    unknown_encodings = face_recognition.face_encodings(rgb_image, face_locations)

    results = []
    for face_encoding, (top, right, bottom, left) in zip(unknown_encodings, face_locations):
        best_match = None
        best_student_id = None
        lowest_distance = 0.6

        for student_id, data in known_faces.items():
            encodings = data["encodings"]
            distances = face_recognition.face_distance(encodings, face_encoding)
            if np.any(distances < lowest_distance):
                best_idx = np.argmin(distances)
                lowest_distance = distances[best_idx]
                best_match = data["name"]
                best_student_id = student_id

        results.append({
            "name": best_match if best_match else "Unknown",
            "student_id": best_student_id if best_student_id else None,
            "coordinates": (top, right, bottom, left)
        })

    return results
