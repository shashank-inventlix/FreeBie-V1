from typing import Dict
import numpy as np

def calculate_leg_length_pixels(landmarks: Dict[str, Dict[str, float]]) -> float:
    """Calculates leg length (hip to ankle) in pixels."""
    length = 0.0
    legs = 0
    
    # Left leg
    if all(k in landmarks for k in ["LEFT_HIP", "LEFT_KNEE", "LEFT_ANKLE"]):
        lh, lk, la = landmarks["LEFT_HIP"], landmarks["LEFT_KNEE"], landmarks["LEFT_ANKLE"]
        l_len = np.linalg.norm([lh["x"]-lk["x"], lh["y"]-lk["y"]]) + \
                np.linalg.norm([lk["x"]-la["x"], lk["y"]-la["y"]])
        length += l_len
        legs += 1
        
    # Right leg
    if all(k in landmarks for k in ["RIGHT_HIP", "RIGHT_KNEE", "RIGHT_ANKLE"]):
        rh, rk, ra = landmarks["RIGHT_HIP"], landmarks["RIGHT_KNEE"], landmarks["RIGHT_ANKLE"]
        r_len = np.linalg.norm([rh["x"]-rk["x"], rh["y"]-rk["y"]]) + \
                np.linalg.norm([rk["x"]-ra["x"], rk["y"]-ra["y"]])
        length += r_len
        legs += 1
        
    return length / legs if legs > 0 else 0.0
