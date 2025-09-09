from pydantic import BaseModel, Field
from typing import Optional
from enum import Enum
from bson import ObjectId

class PyObjectId(ObjectId):
    @classmethod
    def __get_validators__(cls):
        yield cls.validate

    @classmethod
    def validate(cls, v):
        if not ObjectId.is_valid(v):
            raise ValueError("Invalid ObjectId")
        return ObjectId(v)

    @classmethod
    def __get_pydantic_json_schema__(cls, schema):
        schema.update(type="string")

class RoleEnum(str, Enum):
    admin = "admin"
    lecturer = "lecturer"


class User(BaseModel):
    id: Optional[PyObjectId] = Field(alias="_id")
    staff_id: str
    first_name: str
    last_name: str
    department: str
    email: str
    university: str
    hashed_password: str
    role: RoleEnum = RoleEnum.lecturer
    is_active: bool = False

    class Config:
        populate_by_name = True
        json_encoders = {ObjectId: str}

