from fastapi import APIRouter, Depends, HTTPException
from app.utils.auth import ensure_admin  # Ensure only admin can access this
from app.database import db
from app.utils.activity_log import log_activity  # Adjust the path based on your project structure
from bson import ObjectId
from app.models.user import User  

router = APIRouter()

@router.put("/promote/{user_id}", dependencies=[Depends(ensure_admin)])
async def promote_user_to_admin(user_id: str):
    """
    Promote a user to admin. Only accessible to current admins.
    """
    # Validate if the user_id is a valid ObjectId
    try:
        user_object_id = ObjectId(user_id)
    except Exception as e:
        raise HTTPException(status_code=400, detail="Invalid user ID format.")

    # Fetch the user from the database using the provided user_id
    user = await db.users.find_one({"_id": user_object_id})
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")

    # Check if the user is already an admin
    if user["role"] == "admin":
        raise HTTPException(status_code=400, detail="User is already an admin.")

    # Update the user's role to admin
    await db.users.update_one(
        {"_id": user_object_id},
        {"$set": {"role": "admin"}}
    )

    await log_activity(user_object_id, "Admin Promotion", f"User {user['staff_id']} promoted to admin.")

    return {"message": f"User {user['staff_id']} has been promoted to admin."}


@router.put("/demote/{user_id}", dependencies=[Depends(ensure_admin)])
async def demote_admin_to_lecturer(user_id: str):
    """
    Demote an admin to a lecturer. Only accessible to current admins.
    """
    # Validate if the user_id is a valid ObjectId
    try:
        user_object_id = ObjectId(user_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid user ID format.")

    # Fetch the user from the database using the provided user_id
    user = await db.users.find_one({"_id": user_object_id})
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")

    # Check if the user is NOT an admin
    if user["role"] != "admin":
        raise HTTPException(status_code=400, detail="User is not an admin.")

    # Update the user's role to lecturer
    await db.users.update_one(
        {"_id": user_object_id},
        {"$set": {"role": "lecturer"}}
    )

    await log_activity(user_object_id, "Admin Demotion", f"Admin {user['staff_id']} demoted to lecturer.")

    return {"message": f"Admin {user['staff_id']} has been demoted to lecturer."}
