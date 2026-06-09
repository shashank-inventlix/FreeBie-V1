from pydantic import BaseModel, Field

class SpeechRequest(BaseModel):
    text: str = Field(..., description="Text to synthesize")
    language: str = Field(default="en-IN", description="Language code")
    speaker: str = Field(default="priya", description="Speaker identity/voice")

class SpeechResponse(BaseModel):
    audio_url: str = Field(..., description="URL to the generated audio file")
    cached: bool = Field(..., description="Whether the response was served from cache")
