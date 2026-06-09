from typing import Dict, Optional
import numpy as np

def calculate_cm_per_pixel(height_cm: float, top_y: float, bottom_y: float) -> Optional[float]:
    """
    Calculates the conversion factor from pixels to centimeters based on the user's height.
    """
    pixel_height = bottom_y - top_y
    if pixel_height <= 0:
        return None
    return height_cm / pixel_height
