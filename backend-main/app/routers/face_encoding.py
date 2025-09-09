from pinecone import Pinecone, ServerlessSpec
from pydantic import BaseModel
from fastapi import APIRouter, HTTPException, Depends
from app.utils.auth import get_current_user  # Assuming you have this function
from app.utils.activity_log import log_activity
from typing import List

# Initialize Pinecone with your API key
pc = Pinecone(api_key="pcsk_3puC4t_6fyJycRjvhH6ZFQB2Loe7EqC84ZJsE7nvE46nNMYe3yr2qf3EeTvcM3pNdttzQc")  # Replace with your Pinecone API key

# Define the index name and check if it exists, if not, create it
index_name = "face-encodings"

# Create an index if it doesn't exist
if index_name not in pc.list_indexes().names():
    pc.create_index(
        name=index_name,
        dimension=128,  # Adjust the dimension as needed for your use case (typically 128 for face encodings)
        metric="euclidean",  # Or cosine, depending on your use case
        spec=ServerlessSpec(
            cloud="aws",  # Cloud provider (e.g., AWS)
            region="us-east-1"  # Region (e.g., us-west-1)
        )
    )

# Connect to the Pinecone index
index = pc.Index(index_name)

router = APIRouter()

# Define a Pydantic model for the response when uploading face encodings
class FaceEncoding(BaseModel):
    student_id: str
    name: str
    level: str
    encoding: List[float]  # A list of floats representing the face encoding


@router.post("/upload_face_encoding")
async def upload_face_encoding(
    face_encoding: FaceEncoding,
    current_user: dict = Depends(get_current_user)  # Ensure only admin can upload encodings
):
    try:
        # Ensure the user is an admin
        if current_user.get("role") != "admin":
            raise HTTPException(status_code=403, detail="Only admins can upload face encodings.")

        # Save the encoding to Pinecone
        vector = face_encoding.encoding
        metadata = {
            "student_id": face_encoding.student_id,
            "name": face_encoding.name,
            "level": face_encoding.level,  # Save the level as well
        }

        # Store the encoding in Pinecone
        index.upsert([(face_encoding.student_id, vector, metadata)])  # Using student_id as the unique ID

        # Log activity
        await log_activity(user_id=str(current_user["_id"]), action="uploaded a face encoding", details=f"Student: {face_encoding.name}, ID: {face_encoding.student_id}")
        
        return {"message": "Face encoding uploaded successfully!"}

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error uploading face encoding: {str(e)}")


@router.get("/search_face_encoding")
async def search_face_encoding(
    encoding: List[float],  # The query encoding to search for
    top_k: int = 5,         # The number of closest matches to return
    current_user: dict = Depends(get_current_user)  # Ensure only admin can search
):
    try:
        # Ensure the user is an admin
        if current_user.get("role") != "admin":
            raise HTTPException(status_code=403, detail="Only admins can search for face encodings.")

        # Perform the similarity search
        results = index.query(queries=[encoding], top_k=top_k, include_metadata=True)

        if not results["matches"]:
            raise HTTPException(status_code=404, detail="No matching face found.")

        # Extract the metadata from the results and include the score for each match
        matching_students = [
            {
                "student_id": match["metadata"]["student_id"],
                "name": match["metadata"]["name"],
                "level": match["metadata"]["level"],  # Include level in the search results
                "score": match["score"]  # The similarity score
            }
            for match in results["matches"]
        ]

        return {"matches": matching_students}

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error searching for face encoding: {str(e)}")
