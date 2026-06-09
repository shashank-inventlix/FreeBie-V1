import uvicorn
from fastapi import FastAPI
from app.api.endpoints import router as api_router
from app.config.settings import settings
import app.logging.logger as logger_module
import logging

def create_app() -> FastAPI:
    # Initialize structured logging
    logger_module.setup_logging()
    log = logging.getLogger(__name__)
    log.info(f"Starting {settings.APP_NAME} v{settings.APP_VERSION}")

    app = FastAPI(
        title=settings.APP_NAME,
        version=settings.APP_VERSION,
        description="Production-ready Skin Tone Analysis System API",
    )

    app.include_router(api_router, prefix="/api/v1")

    @app.get("/health")
    async def health_check():
        return {"status": "ok", "app": settings.APP_NAME, "version": settings.APP_VERSION}

    return app

app = create_app()

if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=settings.DEBUG,
    )
