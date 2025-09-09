# from PIL import Image
# from app.ml_models.emotion import predict_emotion

# img = Image.open("Alexandra Daddario_1.jpg").convert("RGB")
# print(predict_emotion(img))

# from app.ml_models import headpose_attention
# import cv2

# image = cv2.imread("Alexandra Daddario_1.jpg")  # Replace with your image path
# result = headpose_attention.process_headpose(image)
# print("Headpose Result:", result)


# import asyncio
# import cv2
# from app.ml_models import face_rec  # Adjust this if your import path is different

# async def main():
#     # Load test image (change path to your actual test image)
#     image_path = "Alexandra Daddario_1.jpg"
#     image = cv2.imread(image_path)
    
#     if image is None:
#         print(f"❌ Failed to load image from {image_path}")
#         return

#     print("🔍 Running face recognition...")
#     results = await face_rec.recognize_faces(image)
#     print("✅ Face recognition result:")
#     print(results)

# if __name__ == "__main__":
#     asyncio.run(main())



