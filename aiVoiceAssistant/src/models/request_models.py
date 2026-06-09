from pydantic import BaseModel, Field

class SpeechRequest(BaseModel):
    text: str = Field(..., description="Text to synthesize")
    language: str = Field(default="hi-IN", description="Language code")
    speaker: str = Field(default="priya", description="Speaker identity/voice")
