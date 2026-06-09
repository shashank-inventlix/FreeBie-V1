from pydantic import BaseModel, Field

class SpeechResponse(BaseModel):
    audio_id: str = Field(..., description="Unique ID for the generated audio")
    audio_url: str = Field(..., description="URL to stream the generated audio")
    cached: bool = Field(..., description="Whether the response was served from cache")
