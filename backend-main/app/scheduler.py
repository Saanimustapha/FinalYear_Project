import asyncio
import cv2
import aiohttp
import traceback
import os
from datetime import datetime, timedelta
from fastapi import FastAPI
from app.database import db  # Ensure this is your correct MongoDB connection

# Constants
PREDICT_ENDPOINT = "http://127.0.0.1:8000/api/predict"
CAPTURE_DURATION_SECONDS = 60
FRAME_INTERVAL_SECONDS = 2
SAVE_FRAMES_DIR = "saved_frames"

# Track already scheduled classes
scheduled_classes = set()

async def capture_and_send_frames(duration=CAPTURE_DURATION_SECONDS):
    try:
        cap = cv2.VideoCapture(0)
        if not cap.isOpened():
            print("🚫 Unable to access the webcam.")
            return

        print("🎥 Camera started capturing frames...")
        start_time = datetime.utcnow()

        # Ensure the directory for saving frames exists
        if not os.path.exists(SAVE_FRAMES_DIR):
            os.makedirs(SAVE_FRAMES_DIR)

        async with aiohttp.ClientSession() as session:
            frame_count = 0
            while (datetime.utcnow() - start_time).seconds < duration:
                try:
                    ret, frame = cap.read()
                    if not ret:
                        print("⚠️ Failed to read frame.")
                        await asyncio.sleep(FRAME_INTERVAL_SECONDS)
                        continue

                    # Save frame locally with timestamp
                    timestamp = datetime.utcnow().strftime("%Y%m%d_%H%M%S")
                    filename = f"{SAVE_FRAMES_DIR}/frame_{timestamp}_{frame_count}.jpg"
                    cv2.imwrite(filename, frame)
                    frame_count += 1

                    # Encode and send frame to prediction endpoint
                    ret2, buffer = cv2.imencode('.jpg', frame)
                    if not ret2:
                        print("⚠️ Failed to encode frame.")
                        await asyncio.sleep(FRAME_INTERVAL_SECONDS)
                        continue

                    data = aiohttp.FormData()
                    data.add_field('file', buffer.tobytes(), filename='frame.jpg', content_type='image/jpeg')

                    async with session.post(PREDICT_ENDPOINT, data=data) as resp:
                        if resp.status == 200:
                            result = await resp.json()
                            print(f"✅ Prediction result: {result}")
                        else:
                            print(f"⚠️ Prediction failed: HTTP {resp.status}")
                except Exception as e:
                    print(f"❌ Error in frame processing: {e}")
                    traceback.print_exc()

                await asyncio.sleep(FRAME_INTERVAL_SECONDS)

        cap.release()
        print("🛑 Camera stopped.")
    except Exception as e:
        print(f"❌ Exception in capture_and_send_frames: {e}")
        traceback.print_exc()


async def schedule_checker():
    global scheduled_classes
    print("📅 Schedule checker started.")
    while True:
        try:
            now = datetime.utcnow()
            today = now.strftime('%A')

            upcoming_times = [
                (now + timedelta(minutes=i)).strftime('%H:%M') for i in range(3)
            ]

            cursor = db["schedules"].find({
                "schedule": {
                    "$elemMatch": {
                        "day": today,
                        "start_time": {"$in": upcoming_times}
                    }
                }
            })

            async for schedule in cursor:
                course_title = schedule.get("course_title", "Unknown Course")
                venue = schedule.get("venue", "Unknown Venue")

                for entry in schedule.get("schedule", []):
                    start_time = entry["start_time"]
                    class_key = f"{course_title}_{start_time}"

                    if entry["day"] == today and start_time in upcoming_times and class_key not in scheduled_classes:
                        print(f"⏳ Class '{course_title}' at {start_time} scheduled in {venue}")
                        asyncio.create_task(start_class_capture_at(start_time))
                        scheduled_classes.add(class_key)

        except Exception as e:
            print(f"❌ Error in schedule_checker: {e}")
            traceback.print_exc()

        await asyncio.sleep(60)


async def start_class_capture_at(start_time_str: str):
    try:
        now = datetime.utcnow()
        class_time = datetime.combine(now.date(), datetime.strptime(start_time_str, "%H:%M").time())

        if class_time < now:
            class_time += timedelta(days=1)

        wait_seconds = (class_time - now).total_seconds()
        print(f"🕒 Waiting {wait_seconds:.2f} seconds to start class at {start_time_str}")
        await asyncio.sleep(wait_seconds)

        print(f"📸 Starting capture for class at {start_time_str}")
        await capture_and_send_frames()
    except Exception as e:
        print(f"❌ Error in start_class_capture_at: {e}")
        traceback.print_exc()
