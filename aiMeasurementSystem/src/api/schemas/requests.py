from pydantic import BaseModel, Field

class MeasurementRequest(BaseModel):
    height_cm: float = Field(0.0, ge=0.0, lt=250, description="User's height in centimeters")
    scan_id: str = Field(..., description="Unique scan session ID")
    front_frame: str = Field(..., description="Base64 encoded front view frame")
    left_frame: str = Field(..., description="Base64 encoded left view frame")
    right_frame: str = Field(..., description="Base64 encoded right view frame")
