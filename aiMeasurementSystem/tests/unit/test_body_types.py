import pytest
from src.body_types.body_type_detector import BodyTypeDetector
import os

def test_body_type_detection(tmpdir):
    # Create dummy config
    config_content = """
male_body_types:
  inverted_triangle:
    shoulder_to_waist_ratio_min: 1.2
  rectangle:
    shoulder_to_waist_ratio_max: 1.1
    """
    config_path = os.path.join(tmpdir, "body_types.yaml")
    with open(config_path, "w") as f:
        f.write(config_content)
        
    detector = BodyTypeDetector(config_path)
    
    # Inverted Triangle (Shoulder much bigger than waist)
    assert detector.detect({"shoulder": 50, "waist": 40, "hip": 40}, "male") == "Inverted Triangle"
    
    # Rectangle (Shoulder similar to waist)
    assert detector.detect({"shoulder": 42, "waist": 40, "hip": 40}, "male") == "Rectangle"
