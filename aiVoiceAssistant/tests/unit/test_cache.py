import pytest
from src.services.cache_service import CacheService
import os
import hashlib

@pytest.fixture
def cache_service():
    return CacheService()

def test_generate_hash(cache_service):
    h1 = cache_service.generate_hash("hi-IN", "priya", "Stand straight")
    h2 = cache_service.generate_hash("hi-IN", "priya", "Stand straight")
    h3 = cache_service.generate_hash("en-IN", "priya", "Stand straight")
    
    assert h1 == h2
    assert h1 != h3
    assert len(h1) == 64 # SHA-256 length

@pytest.mark.asyncio
async def test_local_cache_storage(cache_service):
    # Setup
    cache_service.strategy = "local"
    test_hash = "test_hash_123"
    test_bytes = b"dummy audio data"
    
    # Store
    url = await cache_service.store_audio(test_hash, test_bytes)
    assert url == f"/outputs/audio/{test_hash}.wav"
    
    # Check physical file
    file_path = f"outputs/audio/{test_hash}.wav"
    assert os.path.exists(file_path)
    
    # Retrieve
    cached_url = await cache_service.get_cached_audio(test_hash)
    assert cached_url == url
    
    # Cleanup
    os.remove(file_path)
