from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import Optional
from functools import lru_cache

class Settings(BaseSettings):
    sarvam_api_key: Optional[str] = None
    voice_provider: str = "sarvam" # Default to sarvam
    cache_strategy: str = "local" # 'local' or 'redis'
    redis_url: str = "redis://localhost:6379"
    api_prefix: str = "/api/v1"
    
    # Sarvam defaults
    sarvam_model: str = "bulbul:v3"
    sarvam_default_language: str = "hi-IN"
    sarvam_default_speaker: str = "priya"
    sarvam_default_pace: float = 0.9
    sarvam_default_sample_rate: int = 24000
    
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

@lru_cache()
def get_settings() -> Settings:
    return Settings()
