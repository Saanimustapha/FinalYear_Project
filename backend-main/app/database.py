from motor.motor_asyncio import AsyncIOMotorClient
from app.config import MONGO_URI, DB_NAME

client = AsyncIOMotorClient(MONGO_URI)
db = client[DB_NAME]

async def init_db():
    # Ensure unique email and staff_id indexes
    await db.users.create_index("email", unique=True)
    await db.users.create_index("staff_id", unique=True)

def get_database():
    return db
