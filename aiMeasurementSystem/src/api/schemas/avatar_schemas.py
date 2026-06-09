from pydantic import BaseModel
from typing import Dict, Any, Optional

class AvatarRequest(BaseModel):
    user_id: str
    height_cm: float = 0.0
    measurements: Dict[str, float]
    body_type: str

class AvatarResponse(BaseModel):
    avatar_id: str
    avatar_url: str
    body_type: str
    generated_at: str
    version: int
