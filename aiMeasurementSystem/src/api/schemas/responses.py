from pydantic import BaseModel
from typing import Dict

class MeasurementData(BaseModel):
    shoulder: float
    chest: float
    waist: float
    hip: float
    arm_length: float
    leg_length: float
    inseam: float

class MeasurementResponse(BaseModel):
    measurements: MeasurementData
    body_type: str
    recommended_sizes: Dict[str, str]
    confidence: float
