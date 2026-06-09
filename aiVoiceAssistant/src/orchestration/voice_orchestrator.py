from ..services.cache_service import CacheService
from ..providers.provider_selector import get_voice_provider
from ..utils.config import get_settings
import logging

class VoiceOrchestrator:
    def __init__(self):
        self.cache_service = CacheService()
        self.provider = get_voice_provider()
        self.settings = get_settings()

    async def generate_speech(self, text: str, language: str, speaker: str) -> dict:
        """
        Orchestrates the cache lookup and provider execution.
        """
        # 1. Generate Hash
        audio_hash = self.cache_service.generate_hash(language, speaker, text)

        # 2. Cache Lookup
        exists_in_cache = await self.cache_service.get_cached_audio(audio_hash)
        
        audio_url = f"{self.settings.api_prefix}/audio/{audio_hash}"
        
        if exists_in_cache:
            logging.info(f"Cache hit for hash: {audio_hash}")
            return {
                "audio_id": audio_hash,
                "audio_url": audio_url,
                "cached": True
            }

        # 3. Generate Audio via Provider
        logging.info(f"Cache miss. Generating audio via {self.provider.__class__.__name__}")
        audio_bytes = await self.provider.generate_audio(text, language, speaker)

        # 4. Store Cache
        await self.cache_service.store_audio(audio_hash, audio_bytes)

        return {
            "audio_id": audio_hash,
            "audio_url": audio_url,
            "cached": False
        }
