from fastapi import APIRouter, Depends, Query
from fastapi.responses import JSONResponse
from fastapi.responses import Response
from app.utils.auth import ensure_lecturer_or_admin
from app.database import db
from bson import ObjectId
from bson import json_util

router = APIRouter()

@router.get("/daily-engagement/{course_id}")
async def get_daily_engagement(
    course_id: str,
    current_user: dict = Depends(ensure_lecturer_or_admin)
):
    lecturer_id = current_user["_id"]

    try:
        course_oid = ObjectId(course_id)
        lecturer_oid = ObjectId(lecturer_id)
    except Exception:
        return JSONResponse(status_code=400, content={"error": "Invalid ObjectId format"})

    # Query the daily_engagement collection
    # Projection: fetch only the fields we want
    cursor = db.daily_engagement.find(
        {"lecturer_id": lecturer_oid, "course_id": course_oid},
        {"date": 1, "overall_day_engagement": 1, "student_engagement": 1, "_id": 0}
    ).sort("date", 1)

    results = await cursor.to_list(length=None)

    # dumps -> JSON string; Response -> send it as raw JSON
    return Response(
        content=json_util.dumps(results),
        media_type="application/json"
    )
