from datetime import datetime, timedelta
from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer
from jose import jwt, JWTError, ExpiredSignatureError
from passlib.context import CryptContext
from app.config import JWT_SECRET
from app.database import db
from bson import ObjectId
import os
from typing import Optional
from app.models.activity_log import ActivityLog

# Password hashing context
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# OAuth2 scheme for token management
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")

# Function to hash passwords securely
def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)


async def store_verification_code(email: str, verification_code: str):
    # Example: Save the verification code to the database with the user's email.
    await db.users.update_one(
        {"email": email},
        {"$set": {"verification_code": verification_code}},
        upsert=True  # Create the document if it doesn't exist
    )

async def get_stored_verification_code(email: str) -> str:
    # Example: Retrieve the verification code for the user
    user = await db.users.find_one({"email": email})
    if user and "verification_code" in user:
        return user["verification_code"]
    else:
        raise ValueError("Verification code not found.")
    
    
# Function to verify if a password matches its hash
def verify_password(password: str, hashed_password: str) -> bool:
    return pwd_context.verify(password, hashed_password)

# Function to create a JWT access token
def create_access_token(data: dict, expires_delta: timedelta = timedelta(hours=1)) -> str:
    # Using email (sub) as the subject of the token
    to_encode = data.copy()
    to_encode.update({"exp": datetime.utcnow() + expires_delta})
    # print(f"Generated Token Data: {to_encode}")  # Debugging print
    return jwt.encode(to_encode, JWT_SECRET, algorithm="HS256")

# Dependency to get the current user from a JWT token
async def get_current_user(token: str = Depends(oauth2_scheme)):
    try:
        # Decode the token and extract the payload
        payload = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
        email = payload.get("sub")  # We use 'email' as the subject (sub)
        # print(f"Decoded email: {email}")  # Debugging print

        if not email:
            raise HTTPException(
                status_code=401,
                detail="Invalid token: No subject (email) found",
                headers={"WWW-Authenticate": "Bearer"},
            )

        # Fetch the user from the database using email (not staff_id)
        user = await db.users.find_one({"email": email})
        # print(f"User found: {user}")  # Debugging print

        if not user:
            raise HTTPException(
                status_code=401,
                detail="Invalid token: User not found",
                headers={"WWW-Authenticate": "Bearer"},
            )

        # Check if the user's email is verified
        if not user.get("is_active", False):
            raise HTTPException(
                status_code=403,
                detail="Email not verified. Please verify your email before accessing the system.",
                headers={"WWW-Authenticate": "Bearer"},
            )

        return user
    except ExpiredSignatureError:
        raise HTTPException(
            status_code=401,
            detail="Token has expired",
            headers={"WWW-Authenticate": "Bearer"},
        )
    except JWTError:
        raise HTTPException(
            status_code=401,
            detail="Invalid token",
            headers={"WWW-Authenticate": "Bearer"},
        )

async def ensure_admin(current_user: dict = Depends(get_current_user)) -> bool:
    if current_user.get("role") != "admin":
        return False
    return True

async def ensure_lecturer(current_user: dict = Depends(get_current_user)) -> dict:
    if current_user.get("role") != "lecturer":
        raise HTTPException(status_code=403, detail="Access denied: Lecturers only")
    return current_user

async def ensure_lecturer_or_admin(current_user: dict = Depends(get_current_user)) -> dict:
    if current_user.get("role") not in ["admin","lecturer"]:
        raise HTTPException(status_code=403, detail="Access denied: Lecturers or admins only")
    return current_user


