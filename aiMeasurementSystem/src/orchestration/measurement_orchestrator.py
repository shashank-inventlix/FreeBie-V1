import cv2
import numpy as np
import base64
from typing import Dict, Any

from ..pose.mediapipe_pose import PoseExtractor
from ..segmentation.mediapipe_segmentation import SegmentationExtractor
from ..segmentation.contour_processing import get_head_and_feet_y
from ..calibration.height_calibration import calculate_cm_per_pixel
from ..calibration.scale_conversion import pixels_to_cm, calculate_ellipse_circumference
from ..measurements import shoulder, chest, waist, hip, arm, leg, inseam
from ..body_types.body_type_detector import BodyTypeDetector
from ..size_prediction.size_recommender import SizeRecommender

class MeasurementOrchestrator:
    def __init__(self, pose_extractor: PoseExtractor, segmentation_extractor: SegmentationExtractor):
        self.pose_extractor = pose_extractor
        self.segmentation_extractor = segmentation_extractor
        self.body_detector = BodyTypeDetector()
        self.size_recommender = SizeRecommender()

    def decode_base64_image(self, b64_str: str) -> np.ndarray:
        if "," in b64_str:
            b64_str = b64_str.split(",")[1]
        img_data = base64.b64decode(b64_str)
        np_arr = np.frombuffer(img_data, np.uint8)
        img = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)
        # Convert BGR to RGB for MediaPipe
        return cv2.cvtColor(img, cv2.COLOR_BGR2RGB)

    def process_scan(self, height_cm: float, front_b64: str, left_b64: str, right_b64: str) -> Dict[str, Any]:
        """
        Full orchestration of measurement pipeline using Front, Left, and Right views.
        """
        # 1. Decode images
        front_img = self.decode_base64_image(front_b64)
        left_img = self.decode_base64_image(left_b64)
        # right_img = self.decode_base64_image(right_b64) # Can be used for validation/symmetry later

        h, w, _ = front_img.shape

        # 2. Extract Landmarks & Masks
        front_landmarks_raw = self.pose_extractor.extract_landmarks(front_img)
        if not front_landmarks_raw:
            raise ValueError("No pose detected in front frame")
            
        front_landmarks = self.pose_extractor.get_landmark_dict(front_landmarks_raw, w, h)
        front_mask = self.segmentation_extractor.extract_mask(front_img)
        left_mask = self.segmentation_extractor.extract_mask(left_img)

        # 3. Calibration
        top_y, bottom_y = get_head_and_feet_y(front_mask)
        
        if height_cm <= 0:
            # Auto-estimate height based on head proportions
            nose_y = front_landmarks["NOSE"]["y"] * h
            # Head length is roughly 2x the distance from top of head to nose
            head_length_px = (nose_y - top_y) * 2
            # Average adult head is ~23.5 cm
            estimated_cm_per_px = 23.5 / head_length_px if head_length_px > 0 else (175.0 / (bottom_y - top_y))
            height_cm = (bottom_y - top_y) * estimated_cm_per_px
            # Clamp to reasonable values
            height_cm = max(140.0, min(height_cm, 210.0))
            
        cm_per_pixel = calculate_cm_per_pixel(height_cm, top_y, bottom_y)
        if not cm_per_pixel:
            cm_per_pixel = height_cm / h # Fallback

        # 4. Extract Widths and Lengths (Pixels)
        shoulder_px = shoulder.calculate_shoulder_width_pixels(front_landmarks)
        chest_w_px = chest.calculate_chest_width_pixels(front_landmarks, front_mask)
        waist_w_px = waist.calculate_waist_width_pixels(front_landmarks, front_mask)
        hip_w_px = hip.calculate_hip_width_pixels(front_landmarks, front_mask)
        
        arm_px = arm.calculate_arm_length_pixels(front_landmarks)
        leg_px = leg.calculate_leg_length_pixels(front_landmarks)
        inseam_px = inseam.calculate_inseam_pixels(front_landmarks)

        # 5. Extract Depths (Pixels) - Assume alignment of Y-coordinates between front and left views
        y_level_chest = int((front_landmarks["LEFT_SHOULDER"]["y"] + front_landmarks["RIGHT_SHOULDER"]["y"]) / 2) + int((front_landmarks["LEFT_HIP"]["y"] - front_landmarks["LEFT_SHOULDER"]["y"]) * 0.2)
        y_level_waist = int(front_landmarks["LEFT_SHOULDER"]["y"] + (front_landmarks["LEFT_HIP"]["y"] - front_landmarks["LEFT_SHOULDER"]["y"]) * 0.7)
        y_level_hip = int((front_landmarks["LEFT_HIP"]["y"] + front_landmarks["RIGHT_HIP"]["y"]) / 2)

        chest_d_px = chest.calculate_chest_depth_pixels(left_mask, y_level_chest)
        waist_d_px = waist.calculate_waist_depth_pixels(left_mask, y_level_waist)
        hip_d_px = hip.calculate_hip_depth_pixels(left_mask, y_level_hip)

        # 6. Convert to CM
        measurements_cm = {
            "shoulder": round(pixels_to_cm(shoulder_px, cm_per_pixel), 1),
            "arm_length": round(pixels_to_cm(arm_px, cm_per_pixel), 1),
            "leg_length": round(pixels_to_cm(leg_px, cm_per_pixel), 1),
            "inseam": round(pixels_to_cm(inseam_px, cm_per_pixel), 1),
            # Calculate Circumferences
            "chest": round(calculate_ellipse_circumference(pixels_to_cm(chest_w_px, cm_per_pixel), pixels_to_cm(chest_d_px, cm_per_pixel)), 1),
            "waist": round(calculate_ellipse_circumference(pixels_to_cm(waist_w_px, cm_per_pixel), pixels_to_cm(waist_d_px, cm_per_pixel)), 1),
            "hip": round(calculate_ellipse_circumference(pixels_to_cm(hip_w_px, cm_per_pixel), pixels_to_cm(hip_d_px, cm_per_pixel)), 1),
            "height": round(height_cm, 1)
        }

        # 7. Post-processing (Body Type & Size)
        body_type = self.body_detector.detect(measurements_cm)
        recommended_sizes = self.size_recommender.recommend(measurements_cm)

        # Basic confidence score based on landmark visibility
        vis_scores = [lm["visibility"] for lm in front_landmarks.values()]
        confidence = sum(vis_scores) / len(vis_scores) if vis_scores else 0.0

        return {
            "measurements": measurements_cm,
            "body_type": body_type,
            "recommended_sizes": recommended_sizes,
            "confidence": round(confidence, 2)
        }
