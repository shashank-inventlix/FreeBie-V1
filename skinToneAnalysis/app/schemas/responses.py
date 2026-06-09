from pydantic import BaseModel
from typing import Dict, Any, List

class ConfidenceScore(BaseModel):
    tone: float
    undertone: float
    detection: float

class ColorRole(BaseModel):
    role: str
    lab: List[float]
    rgb: List[float]
    percentage: float

class AnalysisResponse(BaseModel):
    skinTone: str
    undertone: str
    season: str
    confidence: ConfidenceScore
    dominantColors: List[ColorRole]
    metrics: Dict[str, Any]
