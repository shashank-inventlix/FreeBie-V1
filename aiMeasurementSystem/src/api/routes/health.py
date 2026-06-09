from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter()

class HealthResponse(BaseModel):
    status: str

@router.get("/health", response_model=HealthResponse)
async def health_check():
    return {"status": "ok"}

@router.get("/ready", response_model=HealthResponse)
async def readiness_check():
    return {"status": "ready"}

@router.get("/live", response_model=HealthResponse)
async def liveness_check():
    return {"status": "alive"}
