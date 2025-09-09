from pydantic import BaseModel, EmailStr

class UserCreate(BaseModel):
    staff_id: str
    first_name: str
    last_name: str
    department: str
    email: EmailStr
    university: str
    password: str

class UserLogin(BaseModel):
    email: str
    password: str

class UserResponse(BaseModel):
    id: str
    staff_id: str
    first_name: str
    last_name: str
    department: str
    email: str
    university: str
    role: str

class Token(BaseModel):
    access_token: str
    token_type: str

class ChangePassword(BaseModel):
    current_password: str
    new_password: str


class EmailVerificationRequest(BaseModel):
    email: str
    code: int