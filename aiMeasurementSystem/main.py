from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from src.api.routes import health, measurements
import yaml

# Load app config
with open("configs/app.yaml", "r") as f:
    config = yaml.safe_load(f)

app = FastAPI(
    title=config["app"]["name"],
    version=config["app"]["version"]
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from src.api.routes import health, measurements, avatar_routes

# Include routers
prefix = config["api"]["prefix"]
app.include_router(health.router, prefix=prefix, tags=["health"])
app.include_router(measurements.router, prefix=prefix, tags=["measurements"])
app.include_router(avatar_routes.router, prefix=f"{prefix}/avatar", tags=["avatar"])

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host=config["server"]["host"],
        port=config["server"]["port"],
        workers=config["server"]["workers"]
    )
