import cv2
import numpy as np

def is_blurry(image: np.ndarray, threshold: float = 100.0) -> bool:
    """
    Computes the variance of the Laplacian of an image to detect blur.
    A lower variance indicates higher blurriness.
    """
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY) if len(image.shape) == 3 else image
    variance = cv2.Laplacian(gray, cv2.CV_64F).var()
    return variance < threshold
