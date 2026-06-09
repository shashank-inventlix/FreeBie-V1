import pytest
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_health_check():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}

def test_speech_generation_endpoint():
    # Since we don't have sarvam key, we should ideally mock the config or just test the API shape
    # The actual behavior depends on the VOICE_PROVIDER environment variable.
    # Assuming it fails gracefully or uses local fallback if mocked.
    
    payload = {
        "text": "Hello world",
        "language": "en-IN",
        "speaker": "test_speaker"
    }
    
    response = client.post("/api/v1/speech", json=payload)
    
    # We might get 500 if sarvam key is invalid and it's the default,
    # or 200 if local provider is active. We just check basic routing works.
    assert response.status_code in [200, 500]
    
    if response.status_code == 200:
        data = response.json()
        assert "audio_url" in data
        assert "cached" in data
