import cv2
import numpy as np

def is_lighting_poor(image: np.ndarray, min_brightness: int = 50, max_brightness: int = 220) -> bool:
    """
    Evaluates if an image is too dark or too bright based on the average pixel intensity.
    """
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY) if len(image.shape) == 3 else image
    avg_brightness = np.mean(gray)
    
    if avg_brightness < min_brightness or avg_brightness > max_brightness:
        return True
    return False
