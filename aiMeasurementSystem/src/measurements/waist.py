from typing import Dict
import numpy as np

def calculate_waist_width_pixels(landmarks: Dict[str, Dict[str, float]], mask: np.ndarray) -> float:
    """Calculates waist width using the mask."""
    if "LEFT_HIP" not in landmarks or "LEFT_SHOULDER" not in landmarks:
        return 0.0
    
    # Approximate waist Y position (between shoulder and hip)
    y_level = int(landmarks["LEFT_SHOULDER"]["y"] + (landmarks["LEFT_HIP"]["y"] - landmarks["LEFT_SHOULDER"]["y"]) * 0.7)
    
    from ..segmentation.contour_processing import get_body_width_at_y
    return get_body_width_at_y(mask, y_level)

def calculate_waist_depth_pixels(side_mask: np.ndarray, y_level: int) -> float:
    from ..segmentation.contour_processing import get_body_width_at_y
    return get_body_width_at_y(side_mask, y_level)
