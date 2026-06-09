import pytest
from src.calibration.scale_conversion import pixels_to_cm, calculate_ellipse_circumference
from src.calibration.height_calibration import calculate_cm_per_pixel

def test_pixels_to_cm():
    assert pixels_to_cm(100, 0.5) == 50.0
    assert pixels_to_cm(0, 0.5) == 0.0

def test_calculate_cm_per_pixel():
    # Height is 180cm, pixels from head to toe is 900
    assert calculate_cm_per_pixel(180.0, 100, 1000) == 180.0 / 900.0
    assert calculate_cm_per_pixel(180.0, 100, 100) is None

def test_calculate_ellipse_circumference():
    # Circle case: width = depth = 100 -> r = 50, C = 2 * pi * r = 100 * pi ~ 314.159
    c = calculate_ellipse_circumference(100, 100)
    assert abs(c - 314.159) < 0.1
    
    # Ellipse case: width=40, depth=30
    c2 = calculate_ellipse_circumference(40, 30)
    # Approx 110.5
    assert abs(c2 - 110.5) < 0.5
