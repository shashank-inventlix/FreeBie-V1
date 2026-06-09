import cv2
import numpy as np
from typing import Tuple

def get_body_width_at_y(mask: np.ndarray, y_coord: int) -> float:
    """
    Given a binary mask and a Y-coordinate, calculates the width of the body contour at that Y.
    """
    if y_coord < 0 or y_coord >= mask.shape[0]:
        return 0.0

    row = mask[y_coord, :]
    body_pixels = np.where(row > 0)[0]
    
    if len(body_pixels) == 0:
        return 0.0
        
    return float(body_pixels[-1] - body_pixels[0])

def get_head_and_feet_y(mask: np.ndarray) -> Tuple[int, int]:
    """
    Finds the topmost (head) and bottommost (feet) Y-coordinates of the segmented body.
    """
    body_pixels = np.where(mask > 0)
    if len(body_pixels[0]) == 0:
        return (0, 0)
        
    top_y = int(np.min(body_pixels[0]))
    bottom_y = int(np.max(body_pixels[0]))
    
    return top_y, bottom_y
