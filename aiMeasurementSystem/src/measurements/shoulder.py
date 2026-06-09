from typing import Dict
import math

def calculate_shoulder_width_pixels(landmarks: Dict[str, Dict[str, float]]) -> float:
    """Calculates shoulder width in pixels using landmarks (11 and 12)."""
    if "LEFT_SHOULDER" not in landmarks or "RIGHT_SHOULDER" not in landmarks:
        return 0.0
    l_shoulder = landmarks["LEFT_SHOULDER"]
    r_shoulder = landmarks["RIGHT_SHOULDER"]
    
    return math.sqrt((l_shoulder["x"] - r_shoulder["x"])**2 + (l_shoulder["y"] - r_shoulder["y"])**2)
