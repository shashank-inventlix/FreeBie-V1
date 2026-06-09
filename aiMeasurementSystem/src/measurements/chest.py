from typing import Dict
import numpy as np

def calculate_chest_width_pixels(landmarks: Dict[str, Dict[str, float]], mask: np.ndarray) -> float:
    """Calculates chest width using the mask at the Y level of the shoulders/armpits."""
    # Approximate chest Y position (slightly below shoulders)
    if "LEFT_SHOULDER" not in landmarks or "RIGHT_SHOULDER" not in landmarks:
        return 0.0
    
    y_level = int((landmarks["LEFT_SHOULDER"]["y"] + landmarks["RIGHT_SHOULDER"]["y"]) / 2)
    # Move down a bit for chest
    y_level += int((landmarks["LEFT_HIP"]["y"] - landmarks["LEFT_SHOULDER"]["y"]) * 0.2)
    
    from ..segmentation.contour_processing import get_body_width_at_y
    return get_body_width_at_y(mask, y_level)

def calculate_chest_depth_pixels(side_mask: np.ndarray, y_level: int) -> float:
    """Calculates chest depth using the side view mask at the specific Y level."""
    from ..segmentation.contour_processing import get_body_width_at_y
    return get_body_width_at_y(side_mask, y_level)
