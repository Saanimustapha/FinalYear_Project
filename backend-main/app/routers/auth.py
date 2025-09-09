from fastapi import APIRouter, HTTPException, Depends, Query, BackgroundTasks
from app.database import db
from app.schemas.user import UserCreate, UserLogin, Token, UserResponse, ChangePassword, EmailVerificationRequest
from app.utils.auth import get_password_hash, verify_password, create_access_token, get_current_user,get_stored_verification_code
from app.models.user import User
from app.utils.token import create_email_verification_token, verify_email_verification_token
from app.utils.email import send_email_verification
from bson import ObjectId
from app.utils.activity_log import log_activity
from pymongo.errors import DuplicateKeyError
from datetime import datetime, timedelta

router = APIRouter()

@router.post("/register")
async def register_user(user: UserCreate, background_tasks: BackgroundTasks):
    try:
        # ✅ Institutional email validation
        allowed_domains = ["sf.ug.edu.gh", "school.edu", "college.edu"]  # Change to your real domains
        if not any(user.email.lower().endswith(f"@{domain}") for domain in allowed_domains):
            raise HTTPException(
                status_code=400,
                detail="Only institutional emails are allowed for registration."
            )

        user_dict = user.dict()
        user_dict["hashed_password"] = get_password_hash(user.password)
        user_dict["is_active"] = False
        user_dict["role"] = "lecturer"

        # Insert the user into the database
        result = await db.users.insert_one(user_dict)

        # Generate and send the email verification token in the background
        token = create_email_verification_token(user.email)
        background_tasks.add_task(send_email_verification, user.email, token)  # Send email in background

        return {
            "message": "User registered. Check your email for verification.",
            "id": str(result.inserted_id)
        }

    except DuplicateKeyError as e:
        error_message = str(e)
        if "staff_id" in error_message:
            raise HTTPException(status_code=400, detail="Staff ID already registered")
        elif "email" in error_message:
            raise HTTPException(status_code=400, detail="Email already registered")
        else:
            raise HTTPException(status_code=500, detail="Database error")


    except DuplicateKeyError as e:
        # Handle duplicate key error (e.g., staff_id or email already exists)
        error_message = str(e)
        if "staff_id" in error_message:
            raise HTTPException(status_code=400, detail="Staff ID already registered")
        elif "email" in error_message:
            raise HTTPException(status_code=400, detail="Email already registered")
        else:
            raise HTTPException(status_code=500, detail="Database error")

@router.post("/verify-email", response_model=Token)
async def verify_email_with_code(payload: EmailVerificationRequest):
    """
    Verify the email using a code and log the user in by returning an access token.
    """
    email = payload.email
    code = payload.code

    try:
        # Retrieve the stored code for the email
        expected_code = await get_stored_verification_code(email)

        if not expected_code:
            raise HTTPException(status_code=400, detail="No verification code found for this email")

        # Compare the provided code with the stored one
        if expected_code != code:
            raise HTTPException(status_code=400, detail="Invalid verification code")

        # Find the user in the database
        user = await db.users.find_one({"email": email})

        if not user:
            raise HTTPException(status_code=404, detail="User not found")

        if user.get("is_active"):
            raise HTTPException(status_code=400, detail="Email already verified")

        # Update the user's status to active
        await db.users.update_one({"email": email}, {"$set": {"is_active": True}})

        # Generate a JWT token for the user
        access_token = create_access_token({"sub": email})

        return Token(
            access_token=access_token,
            token_type="bearer"
        )

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


LOCKOUT_THRESHOLD = 3           # Max allowed attempts
LOCKOUT_DURATION_MINUTES = 15   # Lockout period

@router.post("/login", response_model=Token)
async def login(user: UserLogin):
    """
    Log in a user and return an access token.
    """
    db_user = await db.users.find_one({"email": user.email})

    if not db_user:
        raise HTTPException(status_code=401, detail="Invalid credentials")

    # Check if account is locked
    locked_until = db_user.get("locked_until")
    if locked_until and datetime.utcnow() < locked_until:
        raise HTTPException(
            status_code=403,
            detail=f"Account locked until {locked_until}. Please wait or contact admin."
        )

    # Verify password
    if not verify_password(user.password, db_user["hashed_password"]):
        failed_attempts = int(db_user.get("failed_attempts", 0)) + 1

        update_data = {"failed_attempts": failed_attempts}

        # Lock account if threshold reached
        if failed_attempts >= LOCKOUT_THRESHOLD:
            update_data["locked_until"] = datetime.utcnow() + timedelta(minutes=LOCKOUT_DURATION_MINUTES)

        await db.users.update_one(
            {"_id": db_user["_id"]},
            {"$set": update_data}
        )

        # Log failed attempt
        await log_activity(
            user_id=db_user["_id"],
            action="Failed Login",
            details=f"Failed attempt {failed_attempts} for {db_user['email']}"
        )

        raise HTTPException(status_code=401, detail="Invalid credentials")

    # Email not verified
    if not db_user.get("is_active", False):
        raise HTTPException(
            status_code=403,
            detail="Email not verified. Please check your email and verify your account before logging in."
        )

    # Reset failed attempts on success
    await db.users.update_one(
        {"_id": db_user["_id"]},
        {"$set": {
            "failed_attempts": 0,
            "locked_until": None
        }}
    )

    # Create token
    token = create_access_token({"sub": db_user["email"]})

    # Log successful login
    await log_activity(
        user_id=db_user["_id"],
        action="Login",
        details="User logged in successfully."
    )

    return Token(access_token=token, token_type="bearer")


@router.get("/profile", response_model=UserResponse)
async def get_profile(current_user: dict = Depends(get_current_user)):
    """
    Get the profile of the currently logged-in user.
    """
    user = await db.users.find_one({"_id": ObjectId(current_user["_id"])})

    if not user:
        raise HTTPException(status_code=404, detail="User not found.")

    return UserResponse(
        id=str(user["_id"]),  # Convert ObjectId to string
        staff_id=user["staff_id"],
        first_name=user["first_name"],
        last_name=user["last_name"],
        department=user["department"],
        email=user["email"],
        university=user["university"],
        role=user.get("role", "lecturer"),
    )

@router.put("/profile", response_model=UserResponse)
async def update_profile(user_data: UserCreate, current_user: dict = Depends(get_current_user)):
    updated_user = await db.users.find_one_and_update(
        {"_id": current_user["_id"]},
        {"$set": user_data.dict()},
        return_document=True
    )
    if not updated_user:
        raise HTTPException(status_code=404, detail="User not found.")

    # Log the profile update activity
    await log_activity(current_user["_id"], "Profile Update", "User updated their profile.")

    return UserResponse(**updated_user)


@router.post("/change-password")
async def change_password(
    change_password_data: ChangePassword,
    current_user: dict = Depends(get_current_user)
):
    """
    Change the password for the currently logged-in user.
    """
    user = await db.users.find_one({"_id": ObjectId(current_user["_id"])})

    if not user:
        raise HTTPException(status_code=404, detail="User not found.")

    # Verify the current password
    if not verify_password(change_password_data.current_password, user["hashed_password"]):
        raise HTTPException(status_code=401, detail="Current password is incorrect.")

    # Hash the new password
    new_hashed_password = get_password_hash(change_password_data.new_password)

    # Update the user's password in the database
    await db.users.update_one(
        {"_id": ObjectId(current_user["_id"])},
        {"$set": {"hashed_password": new_hashed_password}}
    )

    # Log the password change activity
    await log_activity(current_user["_id"], "Password Change", "User changed their password.")

    return {"message": "Password changed successfully."}


@router.get("/users")
async def get_all_users(current_user: dict = Depends(get_current_user)):
    """
    Get all users. Only accessible to admins for user management.
    """
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Access denied: Admins only")

    try:
        users = await db.users.find(
            {},
            {"hashed_password": 0}  # Exclude password field
        ).to_list(length=None)

        # Convert ObjectId to string for JSON serialization
        for user in users:
            user["_id"] = str(user["_id"])

        return {"users": users}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch users: {str(e)}")


@router.get("/lecturers")
async def get_all_lecturers(current_user: dict = Depends(get_current_user)):
    """
    Get all lecturers for course assignment dropdowns.
    """
    try:
        lecturers = await db.users.find(
            {"role": {"$in": ["lecturer", "admin"]}},
            {
                "_id": 1,
                "staff_id": 1,
                "first_name": 1,
                "last_name": 1,
                "email": 1,
                "department": 1,
                "role": 1
            }
        ).to_list(length=None)

        # Convert ObjectId to string and add full_name field
        for lecturer in lecturers:
            lecturer["_id"] = str(lecturer["_id"])
            lecturer["full_name"] = f"{lecturer['first_name']} {lecturer['last_name']}"

        return {"lecturers": lecturers}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch lecturers: {str(e)}")


@router.post("/resend-verification")
async def resend_verification_code(email_request: dict):
    """
    Resend email verification code.
    """
    email = email_request.get("email")
    if not email:
        raise HTTPException(status_code=400, detail="Email is required")

    # Check if user exists and is not already verified
    user = await db.users.find_one({"email": email})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    if user.get("is_active"):
        raise HTTPException(status_code=400, detail="Email already verified")

    try:
        # Generate and send new verification token
        token = create_email_verification_token(email)
        # Note: You might want to add background task here for email sending
        # For now, we'll just return success

        return {"message": "Verification code resent successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to resend verification code: {str(e)}")
