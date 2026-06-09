import httpx
import logging
import base64
from .base_provider import VoiceProvider
from ..utils.config import get_settings

class SarvamProvider(VoiceProvider):
    def __init__(self):
        self.settings = get_settings()
        self.api_key = self.settings.sarvam_api_key
        
        if not self.api_key or self.api_key == "your_sarvam_api_key_here":
            logging.warning("Sarvam API key is not valid. Voice generation will fail.")
            
        self.base_url = "https://api.sarvam.ai/text-to-speech"
        self.model = self.settings.sarvam_model
        self.default_pace = self.settings.sarvam_default_pace
        self.default_sample_rate = self.settings.sarvam_default_sample_rate

    async def generate_audio(self, text: str, language: str, speaker: str) -> bytes:
        """
        Calls the Sarvam TTS API.
        """
        headers = {
            "API-Subscription-Key": self.api_key,
            "Content-Type": "application/json"
        }
        
        payload = {
            "inputs": [text],
            "target_language_code": language,
            "speaker": speaker,
            "pace": self.default_pace,
            "speech_sample_rate": self.default_sample_rate,
            "enable_preprocessing": True,
            "model": self.model
        }

        async with httpx.AsyncClient() as client:
            response = await client.post(self.base_url, json=payload, headers=headers)
            response.raise_for_status()
            
            data = response.json()
            if "audios" in data and len(data["audios"]) > 0:
                return base64.b64decode(data["audios"][0])
            else:
                raise ValueError("No audio returned from Sarvam API")
