import numpy as np
from .blur_detection import is_blurry
from .lighting_evaluation import is_lighting_poor
from .multi_person_detection import check_multiple_people
from typing import List

def validate_frame(image: np.ndarray) -> List[str]:
    """
    Runs all quality checks on a frame.
    Returns a list of error codes. If empty, the frame is good.
    """
    errors = []
    
    if is_blurry(image):
        errors.append("BLURRY_FRAME")
        
    if is_lighting_poor(image):
        errors.append("POOR_LIGHTING")
        
    if check_multiple_people(image):
        errors.append("MULTIPLE_PEOPLE")
        
    return errors
