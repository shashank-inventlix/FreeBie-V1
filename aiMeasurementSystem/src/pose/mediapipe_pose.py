import mediapipe as mp
import numpy as np
from typing import Any, Dict, Optional

mp_pose = mp.solutions.pose

class PoseExtractor:
    def __init__(self, static_image_mode=True, model_complexity=2):
        self.pose = mp_pose.Pose(
            static_image_mode=static_image_mode,
            model_complexity=model_complexity,
            enable_segmentation=True,
            min_detection_confidence=0.5
        )

    def extract_landmarks(self, image: np.ndarray) -> Optional[Any]:
        """
        Extracts pose landmarks from an RGB image.
        """
        results = self.pose.process(image)
        if not results.pose_landmarks:
            return None
        return results.pose_landmarks

    def get_landmark_dict(self, landmarks: Any, image_width: int, image_height: int) -> Dict[str, Dict[str, float]]:
        """
        Converts normalized landmarks to pixel coordinates.
        """
        landmark_dict = {}
        for idx, landmark in enumerate(landmarks.landmark):
            # MediaPipe Pose has 33 landmarks
            name = mp_pose.PoseLandmark(idx).name
            landmark_dict[name] = {
                "x": landmark.x * image_width,
                "y": landmark.y * image_height,
                "z": landmark.z, # relative depth
                "visibility": landmark.visibility
            }
        return landmark_dict
