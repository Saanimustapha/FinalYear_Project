from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import (
    auth,
    admin,
    activity_log,
    onboarding,
    admin_course,
    course_registration,
    courses,
    schedule,
    class_list,
    # face_encoding,
    predict,
    fetch_analytics
)
from app.database import init_db
import asyncio
from app.face_listener import start_face_listener
from app.scheduler import schedule_checker

app = FastAPI(title="EduGaze API", version="1.0")

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Startup event to initialize DB and background tasks
@app.on_event("startup")
async def startup():
    print("🔧 Initializing database...")
    await init_db()
    print("✅ Database initialized.")

    print("🎥 Starting face listener...")
    asyncio.create_task(start_face_listener())
    print("✅ Face listener started.")

    # print("🎥 Starting face listener for insightface...")
    # asyncio.create_task(start_face_listener_Insightface())
    # print("✅ Face listener started.")

    print("📅 Starting schedule checker...")
    asyncio.create_task(schedule_checker())
    print("✅ Schedule checker running.")

# API Routers
app.include_router(auth.router, prefix="/auth", tags=["Authentication"])
app.include_router(admin.router, prefix="/admin", tags=["Admin"])
app.include_router(activity_log.router, prefix="/activity-log", tags=["Activity Logs"])
app.include_router(onboarding.router, prefix="/onboarding", tags=["Onboarding"])
app.include_router(class_list.router, prefix="/classes", tags=["Class List"])
app.include_router(admin_course.router, prefix="/admin/courses", tags=["Admin Course Management"])
app.include_router(course_registration.router, prefix="/lecturer/courses", tags=["Lecturer Course Management"])
app.include_router(courses.router, prefix="/courses", tags=["General Course Access"])
app.include_router(schedule.router, prefix="/schedules", tags=["Schedule"])
app.include_router(predict.router, prefix="/api",tags=["Engagement Analysis"])
app.include_router(fetch_analytics.router, prefix="/fetch-analytics",tags=["Fetching analytics data"])