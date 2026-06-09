from fastapi.testclient import TestClient
from main import app
import numpy as np
import cv2
import io

client = TestClient(app)

def create_dummy_image():
    # Create a simple red 100x100 image
    img = np.zeros((100, 100, 3), dtype=np.uint8)
    img[:] = (0, 0, 255) # BGR
    is_success, buffer = cv2.imencode(".jpg", img)
    return io.BytesIO(buffer)

def test_health_check():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"

def test_analyze_endpoint_no_file():
    response = client.post("/api/v1/analyze")
    assert response.status_code == 422 # Unprocessable Entity (Missing file)

def test_analyze_endpoint_invalid_file():
    response = client.post(
        "/api/v1/analyze", 
        files={"file": ("test.txt", b"not an image", "text/plain")}
    )
    assert response.status_code == 400

# Testing the full pipeline requires mocking or actual valid face images,
# which are beyond the scope of a simple unit test. Integration tests 
# should be provided with real assets.
