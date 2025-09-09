from app.database import db  # Import your database connection
from app.utils.auth import get_password_hash  # Import your hashing function
import asyncio

async def create_admin_account():
    # Define the admin account details
    admin_data = {
        "staff_id": "admin123",
        "first_name": "Admin",
        "last_name": "User",
        "department": "EngineRoom",
        "email": "brownkathleen.nic@gmail.com",
        "university": "University",
        "hashed_password": get_password_hash("SecureAdminPassword123!"),  # Replace with your secure password
        "role": "admin",
        "is_active": True
    }

    # Insert the admin account into the database
    result = await db.users.insert_one(admin_data)
    print(f"Admin account created with ID: {result.inserted_id}")

# Run the function
if __name__ == "__main__":
    asyncio.run(create_admin_account())
