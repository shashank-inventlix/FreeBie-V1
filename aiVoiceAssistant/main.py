from fastapi import FastAPI
from src.api.routes import router as speech_router
from src.monitoring.health import router as health_router
from src.utils.config import get_settings
import os

settings = get_settings()

app = FastAPI(
    title="FreeBie AI Voice Assistant",
    description="Independent voice generation service with caching and provider routing",
    version="1.0.0"
)

# Ensure outputs directory exists
os.makedirs("outputs/audio", exist_ok=True)

# Include routers
app.include_router(health_router, tags=["monitoring"])
app.include_router(speech_router, prefix=settings.api_prefix, tags=["speech"])

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8002, workers=4)
