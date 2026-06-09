import math

def pixels_to_cm(pixels: float, cm_per_pixel: float) -> float:
    """Converts a pixel measurement to centimeters."""
    return pixels * cm_per_pixel

def calculate_ellipse_circumference(width_cm: float, depth_cm: float) -> float:
    """
    Calculates the circumference of an ellipse using Ramanujan's approximation.
    Used for chest, waist, and hip circumferences.
    C = pi * (3(a+b) - sqrt((3a+b)(a+3b)))
    where a is semi-major axis, b is semi-minor axis.
    """
    a = width_cm / 2.0
    b = depth_cm / 2.0
    
    # Ramanujan Approximation
    h = ((a - b) ** 2) / ((a + b) ** 2)
    circumference = math.pi * (a + b) * (1 + (3 * h) / (10 + math.sqrt(4 - 3 * h)))
    return circumference
