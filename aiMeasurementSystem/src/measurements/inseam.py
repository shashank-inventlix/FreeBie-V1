from typing import Dict
import numpy as np

def calculate_inseam_pixels(landmarks: Dict[str, Dict[str, float]]) -> float:
    """Calculates inseam (crotch to ankle) in pixels."""
    if "LEFT_HIP" not in landmarks or "RIGHT_HIP" not in landmarks or "LEFT_ANKLE" not in landmarks:
        return 0.0
    
    # Approximate crotch as midway between hips
    crotch_x = (landmarks["LEFT_HIP"]["x"] + landmarks["RIGHT_HIP"]["x"]) / 2
    crotch_y = (landmarks["LEFT_HIP"]["y"] + landmarks["RIGHT_HIP"]["y"]) / 2
    
    # Use left ankle for distance
    ankle = landmarks["LEFT_ANKLE"]
    
    return float(np.linalg.norm([crotch_x - ankle["x"], crotch_y - ankle["y"]]))
