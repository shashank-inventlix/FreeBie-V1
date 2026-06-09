import hashlib
import os
import redis.asyncio as redis
from typing import Optional, Tuple
from ..utils.config import get_settings
import logging

class CacheService:
    def __init__(self):
        self.settings = get_settings()
        self.strategy = self.settings.cache_strategy.lower()
        self.local_cache_dir = "outputs/audio"
        os.makedirs(self.local_cache_dir, exist_ok=True)
        
        if self.strategy == "redis":
            self.redis_client = redis.from_url(self.settings.redis_url)
        else:
            self.redis_client = None

    def generate_hash(self, language: str, speaker: str, text: str) -> str:
        """Generates a SHA-256 hash based on the inputs."""
        raw_str = f"{language}_{speaker}_{text}"
        return hashlib.sha256(raw_str.encode('utf-8')).hexdigest()

    def get_audio_path(self, audio_id: str) -> str:
        """Returns the local file path for a given audio ID."""
        return os.path.join(self.local_cache_dir, f"{audio_id}.wav")

    async def get_cached_audio(self, audio_hash: str) -> bool:
        """
        Checks if audio exists in cache.
        Returns True if it exists, else False.
        """
        file_path = self.get_audio_path(audio_hash)
        
        if self.strategy == "redis":
            exists = await self.redis_client.exists(f"audio:{audio_hash}")
            if exists:
                return True
        else:
            if os.path.exists(file_path):
                return True
                
        return False

    async def store_audio(self, audio_hash: str, audio_bytes: bytes) -> None:
        """
        Stores the generated audio bytes.
        """
        file_path = self.get_audio_path(audio_hash)
        
        # Write to local disk (acting as persistent storage or local cache)
        with open(file_path, "wb") as f:
            f.write(audio_bytes)
            
        if self.strategy == "redis":
            # Store the reference in Redis with an expiry or keep it forever
            await self.redis_client.set(f"audio:{audio_hash}", file_path)
