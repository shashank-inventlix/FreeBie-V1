from typing import Dict
import numpy as np

def calculate_arm_length_pixels(landmarks: Dict[str, Dict[str, float]]) -> float:
    """Calculates arm length (shoulder to wrist) in pixels."""
    length = 0.0
    
    # Average of left and right arm lengths if both are visible
    arms = 0
    
    # Left arm
    if all(k in landmarks for k in ["LEFT_SHOULDER", "LEFT_ELBOW", "LEFT_WRIST"]):
        ls, le, lw = landmarks["LEFT_SHOULDER"], landmarks["LEFT_ELBOW"], landmarks["LEFT_WRIST"]
        l_len = np.linalg.norm([ls["x"]-le["x"], ls["y"]-le["y"]]) + \
                np.linalg.norm([le["x"]-lw["x"], le["y"]-lw["y"]])
        length += l_len
        arms += 1
        
    # Right arm
    if all(k in landmarks for k in ["RIGHT_SHOULDER", "RIGHT_ELBOW", "RIGHT_WRIST"]):
        rs, re, rw = landmarks["RIGHT_SHOULDER"], landmarks["RIGHT_ELBOW"], landmarks["RIGHT_WRIST"]
        r_len = np.linalg.norm([rs["x"]-re["x"], rs["y"]-re["y"]]) + \
                np.linalg.norm([re["x"]-rw["x"], re["y"]-rw["y"]])
        length += r_len
        arms += 1
        
    return length / arms if arms > 0 else 0.0
