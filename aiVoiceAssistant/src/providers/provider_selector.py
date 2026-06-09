from .base_provider import VoiceProvider
from .sarvam_provider import SarvamProvider
from .local_tts_provider import LocalTTSProvider
from ..utils.config import get_settings

def get_voice_provider() -> VoiceProvider:
    settings = get_settings()
    provider_name = settings.voice_provider.lower()
    
    if provider_name == "sarvam":
        return SarvamProvider()
    elif provider_name == "local":
        return LocalTTSProvider()
    else:
        # Fallback to local
        return LocalTTSProvider()
