from typing import Dict
import numpy as np

def calculate_hip_width_pixels(landmarks: Dict[str, Dict[str, float]], mask: np.ndarray) -> float:
    """Calculates hip width using the mask."""
    if "LEFT_HIP" not in landmarks or "RIGHT_HIP" not in landmarks:
        return 0.0
    
    # Hip Y position
    y_level = int((landmarks["LEFT_HIP"]["y"] + landmarks["RIGHT_HIP"]["y"]) / 2)
    
    from ..segmentation.contour_processing import get_body_width_at_y
    return get_body_width_at_y(mask, y_level)

def calculate_hip_depth_pixels(side_mask: np.ndarray, y_level: int) -> float:
    from ..segmentation.contour_processing import get_body_width_at_y
    return get_body_width_at_y(side_mask, y_level)
