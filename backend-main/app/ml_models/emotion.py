import cv2
import numpy as np
from deepface import DeepFace
from PIL import Image

# Emotion labels used by DeepFace
EMOTION_LABELS = ['angry', 'disgust', 'fear', 'happy', 'sad', 'surprise', 'neutral']


def predict_emotion(pil_image, coords=None):
    """
    Predict the dominant emotion from a PIL image using DeepFace.
    
    Args:
        pil_image: A PIL Image (whole frame or cropped face).
        coords: (x, y, w, h) tuple for cropping the face region. 
                If None, the whole image is used.
                
    Returns:
        emotion_label: String representing the predicted emotion.
    """
    try:
        # Crop face if coordinates provided
        if coords:
            x, y, w, h = coords
            pil_image = pil_image.crop((x, y, x + w, y + h))

        # Convert PIL → OpenCV (BGR)
        img_cv2 = cv2.cvtColor(np.array(pil_image), cv2.COLOR_RGB2BGR)

        # Run DeepFace emotion analysis
        results = DeepFace.analyze(
            img_path=img_cv2,
            actions=['emotion'],
            detector_backend="opencv",
            enforce_detection=False
        )

        # DeepFace returns a list of dicts
        emotion_label = results[0]["dominant_emotion"]

    except Exception as e:
        print(f"[Emotion Prediction Error] {e}")
        emotion_label = "neutral"

    return emotion_label

