from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    APP_NAME: str = "SkinToneAnalysis"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = True
    LOG_LEVEL: str = "INFO"

    # Model Paths
    XGB_TONE_MODEL_PATH: str = "models/tone_model.json"
    XGB_UNDERTONE_MODEL_PATH: str = "models/undertone_model.json"
    XGB_SEASON_MODEL_PATH: str = "models/season_model.json"
    BISENET_WEIGHTS_PATH: str = "models/bisenet_face_parsing.pth"

    # Server Settings
    HOST: str = "0.0.0.0"
    PORT: int = 8000

    class Config:
        env_file = ".env"
        env_file_encoding = 'utf-8'

settings = Settings()
