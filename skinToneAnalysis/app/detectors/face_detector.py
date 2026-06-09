import cv2
import mediapipe as mp
import numpy as np
from typing import Dict, Any, Tuple, Optional
import logging

log = logging.getLogger(__name__)

class FaceDetector:
    """
    Face detection and landmark extraction using MediaPipe Face Mesh.
    Designed for production usage, handles multiple faces by selecting
    the one with the highest confidence/largest bounding box.
    """
    def __init__(self, static_image_mode: bool = True, max_num_faces: int = 5, min_detection_confidence: float = 0.5):
        self.mp_face_mesh = mp.solutions.face_mesh
        self.face_mesh = self.mp_face_mesh.FaceMesh(
            static_image_mode=static_image_mode,
            max_num_faces=max_num_faces,
            refine_landmarks=True,
            min_detection_confidence=min_detection_confidence
        )

    def detect(self, image: np.ndarray) -> Dict[str, Any]:
        """
        Detects faces in the given image and extracts landmarks for the most prominent face.
        
        Args:
            image (np.ndarray): BGR image loaded via OpenCV.
            
        Returns:
            Dict[str, Any]: A structured response containing face_detected, confidence, bbox, and landmarks.
        """
        try:
            # Convert BGR to RGB for MediaPipe
            image_rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
            results = self.face_mesh.process(image_rgb)
            
            if not results.multi_face_landmarks:
                log.info("No face detected in the image.")
                return {
                    "face_detected": False,
                    "confidence": 0.0,
                    "bbox": None,
                    "landmarks": None
                }

            h, w, _ = image.shape
            
            best_face = None
            max_area = 0
            
            # Find the largest/most prominent face if multiple are detected
            for face_landmarks in results.multi_face_landmarks:
                # Calculate bounding box
                x_coords = [landmark.x for landmark in face_landmarks.landmark]
                y_coords = [landmark.y for landmark in face_landmarks.landmark]
                
                x_min, x_max = min(x_coords), max(x_coords)
                y_min, y_max = min(y_coords), max(y_coords)
                
                # Convert normalized coordinates to pixel coordinates
                bbox = {
                    "x_min": int(x_min * w),
                    "y_min": int(y_min * h),
                    "x_max": int(x_max * w),
                    "y_max": int(y_max * h)
                }
                
                area = (bbox["x_max"] - bbox["x_min"]) * (bbox["y_max"] - bbox["y_min"])
                
                if area > max_area:
                    max_area = area
                    # We approximate confidence here since FaceMesh doesn't return bounding box confidence directly.
                    # In a production scenario with FaceDetection module we get exact confidence, but FaceMesh 
                    # implies high confidence if landmarks are resolved.
                    best_face = {
                        "face_detected": True,
                        "confidence": 0.99, # Defaulting high for successful mesh resolution
                        "bbox": bbox,
                        "landmarks": face_landmarks # Returning full normalized landmarks
                    }
                    
            log.info("Successfully extracted face and landmarks.")
            return best_face

        except Exception as e:
            log.error(f"Error during face detection: {str(e)}", exc_info=True)
            return {
                "face_detected": False,
                "confidence": 0.0,
                "bbox": None,
                "landmarks": None,
                "error": str(e)
            }

    def close(self):
        """Release MediaPipe resources"""
        self.face_mesh.close()
