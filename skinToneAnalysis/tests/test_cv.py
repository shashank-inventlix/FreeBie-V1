import pytest
import numpy as np
from app.preprocessing.normalizer import ImageNormalizer

def test_image_normalization():
    normalizer = ImageNormalizer()
    # Create random BGR image
    img = np.random.randint(0, 255, (50, 50, 3), dtype=np.uint8)
    
    normalized = normalizer.normalize(img)
    
    assert normalized.shape == img.shape
    assert normalized.dtype == np.uint8

def test_image_normalization_empty():
    normalizer = ImageNormalizer()
    img = np.array([])
    # Should catch exception and return original array
    normalized = normalizer.normalize(img)
    assert len(normalized) == 0
