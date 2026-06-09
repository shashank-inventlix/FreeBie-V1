import pytest
from src.providers.local import LocalTTSProvider

@pytest.mark.asyncio
async def test_local_provider_generates_audio():
    provider = LocalTTSProvider()
    audio_bytes = await provider.generate_audio("Hello", "en", "speaker_1")
    
    assert isinstance(audio_bytes, bytes)
    assert len(audio_bytes) > 100 # Should contain wave header and silence
    assert audio_bytes.startswith(b"RIFF") # Basic WAV check
