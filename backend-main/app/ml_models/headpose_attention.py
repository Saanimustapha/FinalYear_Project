import cv2
import numpy as np
import mediapipe as mp

mp_face_mesh = mp.solutions.face_mesh
face_mesh = mp_face_mesh.FaceMesh(static_image_mode=True, refine_landmarks=True)

# Landmark indices
LEFT_EYE_IDX = 33
RIGHT_EYE_IDX = 263
NOSE_TIP_IDX = 1
CHIN_IDX = 152
LEFT_MOUTH_IDX = 61
RIGHT_MOUTH_IDX = 291


def compute_head_pose(landmarks, shape):
    h, w, _ = shape

    def get_coord(idx):
        return (int(landmarks[idx].x * w), int(landmarks[idx].y * h))

    image_points = np.array([
        get_coord(NOSE_TIP_IDX),
        get_coord(CHIN_IDX),
        get_coord(LEFT_EYE_IDX),
        get_coord(RIGHT_EYE_IDX),
        get_coord(LEFT_MOUTH_IDX),
        get_coord(RIGHT_MOUTH_IDX)
    ], dtype="double")

    model_points = np.array([
        (0.0, 0.0, 0.0),
        (0.0, -63.6, -12.5),
        (-43.3, 32.7, -26),
        (43.3, 32.7, -26),
        (-28.9, -28.9, -24.1),
        (28.9, -28.9, -24.1)
    ])

    focal_length = w
    center = (w / 2, h / 2)
    camera_matrix = np.array([
        [focal_length, 0, center[0]],
        [0, focal_length, center[1]],
        [0, 0, 1]
    ], dtype="double")

    dist_coeffs = np.zeros((4, 1))
    _, rot_vec, _ = cv2.solvePnP(model_points, image_points, camera_matrix, dist_coeffs)
    rot_matrix, _ = cv2.Rodrigues(rot_vec)
    angles, *_ = cv2.RQDecomp3x3(rot_matrix)
    return angles


def smart_attention_score(yaw, eye_angle):
    yaw_abs = abs(yaw)
    eye_abs = abs(eye_angle)
    same_dir = (yaw > 10 and eye_angle > 10) or (yaw < -10 and eye_angle < -10)
    opposite_dir = (yaw > 10 and eye_angle < -10) or (yaw < -10 and eye_angle > 10)

    if yaw_abs < 10 and eye_abs < 10:
        return 100
    elif yaw_abs < 10 and eye_abs < 20:
        return 75
    elif yaw_abs < 10:
        return 50
    elif opposite_dir:
        return 60
    elif same_dir:
        return 25
    else:
        return 50


def process_headpose(image_np, face_coordinates=None):
    """
    Compute attention score for a specific face.
    - image_np: full frame
    - face_coordinates: (top, right, bottom, left) bounding box for one face
    """
    if face_coordinates:
        top, right, bottom, left = face_coordinates
        image_np = image_np[top:bottom, left:right]  # crop to that face

    rgb = cv2.cvtColor(image_np, cv2.COLOR_BGR2RGB)
    results = face_mesh.process(rgb)

    if results.multi_face_landmarks:
        # For cropped face we assume 1 detection
        landmarks = results.multi_face_landmarks[0].landmark
        h, w, _ = rgb.shape
        angles = compute_head_pose(landmarks, (h, w, 3))
        yaw = angles[1]

        left_eye = (int(landmarks[LEFT_EYE_IDX].x * w),
                    int(landmarks[LEFT_EYE_IDX].y * h))
        right_eye = (int(landmarks[RIGHT_EYE_IDX].x * w),
                     int(landmarks[RIGHT_EYE_IDX].y * h))
        eye_vector = np.array(right_eye) - np.array(left_eye)
        eye_angle = np.arctan2(eye_vector[1], eye_vector[0]) * 180 / np.pi

        score = smart_attention_score(yaw, eye_angle)
        return {"attention_score": score}

    return {"attention_score": None}

