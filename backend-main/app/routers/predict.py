from fastapi import APIRouter, UploadFile, BackgroundTasks, Depends, File
from fastapi.responses import JSONResponse
from app.ml_models import face_rec, headpose_attention, emotion
from PIL import Image
import numpy as np
import cv2
from io import BytesIO
import time
import pandas as pd
from app.utils.auth import ensure_lecturer_or_admin
from app.utils.email import send_engagement_report
from typing import List
from datetime import datetime
from app.database import db
from collections import defaultdict


router = APIRouter()
CSV_FILE = "engagement_summary.csv"
LOG_FILE = "engagement_logs.json"

def str_to_time(t: str):
    return datetime.strptime(t, "%H:%M").time()


@router.post("/predict")
async def predict_multiple(
    background_tasks: BackgroundTasks,
    files: List[UploadFile] = File(...),
    current_user: dict = Depends(ensure_lecturer_or_admin)
):
    lecturer_id = current_user["_id"]

    today = datetime.now().strftime("%A")  # e.g., "Monday"
    now_time = datetime.now().strftime("%H:%M")  # e.g., "10:30"

    current_schedule = await db.schedules.find_one({
    "lecturer_id": lecturer_id,
    "schedule.day": today
    })


    for day_schedule in current_schedule["schedule"]:
        if day_schedule["day"] == today:
            start = str_to_time(day_schedule["start_time"])
            end = str_to_time(day_schedule["end_time"])
            now = str_to_time(now_time)
            if start <= now <= end:
                course_id = current_schedule["course_id"]

    course_doc = await db.courses.find_one({"_id": course_id})
    course_name = course_doc["title"] if course_doc else "Unknown Course"

    try:
        results_dict = {}

        for file in files:
            contents = await file.read()
            nparr = np.frombuffer(contents, np.uint8)
            img_cv2 = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
            if img_cv2 is None:
                continue  # Skip invalid images

            # Face recognition
            face_recognition_results = await face_rec.recognize_faces(img_cv2)
            # Duration & Timestamp
            timestamp = time.strftime("%H:%M:%S", time.localtime())
            now = datetime.now()
            date = now.strftime("%A, %d %b %Y")

            for face in face_recognition_results:
                student_name = face.get("name", "unknown")
                student_id = face.get("student_id", "unknown")
                coords = face.get("coordinates")  # (top, right, bottom, left)
                # Headpose
                headpose_results = headpose_attention.process_headpose(img_cv2,face_coordinates=coords)
                attention_score = float(headpose_results.get("attention_score") or 0)

                # Emotion (DeepFace FER model)
                pil_image = Image.open(BytesIO(contents)).convert("RGB")
                emotion_label = emotion.predict_emotion(pil_image, coords=coords)

                emotion_weights = {
                    "surprise": 0.9, "fear": 0.2, "disgust": 0.1,
                    "happy": 1.0, "sad": 0.4, "angry": 0.3, "neutral": 0.7
                }
                emotion_weight = emotion_weights.get(emotion_label, 0.7)

                # Engagement score
                engagement_score = round((attention_score / 100) * 0.6 + emotion_weight * 0.4, 3)



                result = {
                    "course_id": course_id,               
                    "lecturer_id": lecturer_id,   
                    "student_id": student_id,
                    "student_name": student_name,
                    "session_date": date,  
                    "timestamp": timestamp,            
                    "engagement_score": engagement_score,
                    "attention_score": attention_score,
                    "emotion": emotion_label,
                    "emotion_weight": emotion_weight
                    }
                
                await db.engagement_analytics.insert_one(result)

        cursor = db.engagement_analytics.find({
        "lecturer_id": lecturer_id,
        "course_id": course_id,
        "session_date": date
        }).sort("timestamp", 1)  

        session_data = await cursor.to_list(length=None)

        # Group scores per student
        student_scores = defaultdict(lambda: {
            "engagement": [],
            "attention": [],
            "emotion_weights": []
        })


        for record in session_data:
            key = (record["student_id"], record["student_name"])
            student_scores[key]["engagement"].append(record["engagement_score"])
            student_scores[key]["attention"].append(record["attention_score"])
            student_scores[key]["emotion_weights"].append(record["emotion_weight"])

        # Average per student
        rows = []
        for (student_id, student_name), metrics in student_scores.items():
            avg_engagement = sum(metrics["engagement"]) / len(metrics["engagement"])
            avg_attention = sum(metrics["attention"]) / len(metrics["attention"])
            avg_emotion_weight = sum(metrics["emotion_weights"]) / len(metrics["emotion_weights"])

            # round to 1 d.p
            avg_emotion_weight = round(avg_emotion_weight, 1)

            # find closest emotion in mapping
            overall_emotion = min(
                emotion_weights.keys(),
                key=lambda e: abs(emotion_weights[e] - avg_emotion_weight)
            )

            rows.append({
                "student_id": student_id,
                "student_name": student_name,
                "average_engagement_score": round(avg_engagement, 3),
                "average_attention_score": round(avg_attention, 3),
                "average_emotion_weight": round(avg_emotion_weight,3),
                "overall_emotion": overall_emotion
            })

        # ---- Compute overall daily engagement ----
        overall_day_engagement = sum(
            row["average_engagement_score"] for row in rows
        ) / len(rows) if rows else 0

        # Prepare document for daily summary
        daily_summary = {
            "lecturer_id": lecturer_id,
            "course_id": course_id,
            "date": date,  # same format as session_date
            "overall_day_engagement": round(overall_day_engagement, 3),
            "student_engagement": [
                {
                    "student_id": row["student_id"],
                    "student_name": row["student_name"],
                    "average_engagement_score": row["average_engagement_score"]
                }
                for row in rows
            ]
        }

        # Save into a separate collection
        await db.daily_engagement.update_one(
            {
                "lecturer_id": lecturer_id,
                "course_id": course_id,
                "date": date
            },
            {"$set": daily_summary},
            upsert=True  # ensures it updates if exists, inserts otherwise
        )

        # Create DataFrame
        df = pd.DataFrame(rows)

        # Write the first line manually (date + course name), then append student data
        with open(CSV_FILE, "w") as f:
            f.write(f"Date: {date}, Course: {course_name}\n")
        df.to_csv(CSV_FILE, mode="a", index=False)

        # Email the full report
        background_tasks.add_task(send_engagement_report, current_user["email"], CSV_FILE)

        return JSONResponse(content={
            "message": "Processed all images.",
            "total_faces": len(results_dict),
            "csv_generated": CSV_FILE
        })

    except Exception as e:
        print(f"Error during bulk prediction: {e}")
        return JSONResponse(status_code=500, content={"error": str(e)})
