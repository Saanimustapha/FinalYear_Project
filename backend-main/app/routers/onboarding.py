from fastapi import APIRouter, UploadFile, File, Form, Depends, HTTPException
from fastapi.responses import JSONResponse
import shutil
import os
import cv2
import zipfile
from app.utils.auth import ensure_admin, get_current_user  # Import get_current_user
from datetime import datetime
from app.utils.activity_log import log_activity
from app.database import db

router = APIRouter()

# Utility function to extract frames from video and delete it after extraction
def extract_frames(video_path: str, output_dir: str, num_frames=50):
    try:
        video = cv2.VideoCapture(video_path)
        if not video.isOpened():
            raise Exception(f"Failed to open video: {video_path}")
        
        total_frames = int(video.get(cv2.CAP_PROP_FRAME_COUNT))
        frame_interval = max(1, total_frames // num_frames)
        
        os.makedirs(output_dir, exist_ok=True)
        
        frame_count = 0
        saved_frame_count = 0
        
        while True:
            ret, frame = video.read()
            if not ret:
                break
            if frame_count % frame_interval == 0:
                frame_filename = os.path.join(output_dir, f"frame_{saved_frame_count}.jpg")
                cv2.imwrite(frame_filename, frame)
                saved_frame_count += 1
            frame_count += 1
        
        video.release()
        
        # Delete the original video file after extracting frames
        os.remove(video_path)
    except Exception as e:
        raise Exception(f"Error extracting frames: {e}")

# Route to upload a single student's video and extract frames
@router.post("/upload/single")
async def upload_single_student(
    name: str = Form(...), 
    student_id: str = Form(...), 
    level: str = Form(...),  # Accept level e.g (CPEN 400) as a form field
    video_file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user)  # Get the current user
):
    try:
        if current_user.get("role") != "admin":
            raise HTTPException(status_code=403, detail="Only admins can onboard students.")
        
        students_folder = "students"
        os.makedirs(students_folder, exist_ok=True)
        
        student_dir = os.path.join(students_folder, f"{student_id}_{name}_{level}")  # Include level in folder name
        os.makedirs(student_dir, exist_ok=True)
        
        video_path = os.path.join(student_dir, f"{name}_{student_id}.mp4")
        with open(video_path, "wb") as buffer:
            shutil.copyfileobj(video_file.file, buffer)
        
        extract_frames(video_path, student_dir)
        
        await log_activity(user_id=str(current_user["_id"]), action="onboarded a new student", details=f"Student: {name}, ID: {student_id}, Level: {level}")
        
        return {"message": f"Video uploaded, frames saved successfully"}
    except Exception as e:
        return JSONResponse(status_code=500, content={"message": f"Error uploading video: {str(e)}"})

# Route to upload bulk student videos
@router.post("/upload/bulk")
async def upload_bulk_students(
    zip_file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user)  # Get the current user
):
    try:
        if current_user.get("role") != "admin":
            raise HTTPException(status_code=403, detail="Only admins can onboard students.")
        
        students_folder = "students"
        os.makedirs(students_folder, exist_ok=True)
        
        temp_dir = "temp_bulk_upload"
        os.makedirs(temp_dir, exist_ok=True)
        
        zip_path = os.path.join(temp_dir, zip_file.filename)
        with open(zip_path, "wb") as buffer:
            shutil.copyfileobj(zip_file.file, buffer)
        
        extracted_folder = os.path.join(temp_dir, "extracted")
        with zipfile.ZipFile(zip_path, 'r') as zip_ref:
            zip_ref.extractall(extracted_folder)
        
        extracted_contents = os.listdir(extracted_folder)
        if len(extracted_contents) == 1 and os.path.isdir(os.path.join(extracted_folder, extracted_contents[0])):
            extracted_folder = os.path.join(extracted_folder, extracted_contents[0])
        
        for filename in os.listdir(extracted_folder):
            if filename.endswith(".mp4"):
                try:
                    parts = filename.rsplit('.', 1)[0]
                    student_info = parts.split('_', 2)  # Now split into 3 parts: ID, Name, Level
                    
                    if len(student_info) != 3:
                        continue
                    
                    student_id, name, level = student_info
                    student_id, name, level = student_id.strip(), name.strip(), level.strip()
                    
                    student_dir = os.path.join(students_folder, f"{student_id}_{name}_{level}")  # Include level in folder name
                    os.makedirs(student_dir, exist_ok=True)
                    
                    video_source_path = os.path.join(extracted_folder, filename)
                    video_destination_path = os.path.join(student_dir, filename)
                    shutil.move(video_source_path, video_destination_path)
                    
                    extract_frames(video_destination_path, student_dir)
                    
                    await log_activity(user_id=str(current_user["_id"]), action="onboarded a new student", details=f"Student: {name}, ID: {student_id}, Level: {level}")
                except Exception as e:
                    continue
        
        shutil.rmtree(temp_dir)
        return {"message": "Bulk videos uploaded, frames saved successfully!"}
    except Exception as e:
        return JSONResponse(status_code=500, content={"message": f"Error uploading bulk videos: {str(e)}"})
    
@router.get("/students")
async def get_onboarded_students(user=Depends(get_current_user)):
    try:
        students = await db["face_encodings"].find().to_list(length=None)

        return {
            "students": [
                {
                    "name": s.get("name", "Unknown"),
                    "student_id": s.get("student_id", ""),
                    # "email": s.get("email", ""),
                    "level": s.get("level", "")
                }
                for s in students
            ]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch onboarded students: {str(e)}")