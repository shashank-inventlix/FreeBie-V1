from fastapi import APIRouter, HTTPException, Path
from fastapi.responses import FileResponse
from ..models.request_models import SpeechRequest
from ..models.response_models import SpeechResponse
from ..orchestration.voice_orchestrator import VoiceOrchestrator
from ..services.cache_service import CacheService
import logging
import os

router = APIRouter()
orchestrator = VoiceOrchestrator()
cache_service = CacheService()

@router.post("/tts", response_model=SpeechResponse)
async def generate_speech(request: SpeechRequest):
    try:
        result = await orchestrator.generate_speech(
            text=request.text,
            language=request.language,
            speaker=request.speaker
        )
        return SpeechResponse(**result)
    except Exception as e:
        logging.error(f"Failed to generate speech: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/audio/{audio_id}")
async def get_audio(audio_id: str = Path(..., description="The ID of the audio file to stream")):
    try:
        file_path = cache_service.get_audio_path(audio_id)
        if not os.path.exists(file_path):
            raise HTTPException(status_code=404, detail="Audio file not found")
        
        return FileResponse(
            path=file_path, 
            media_type="audio/wav", 
            filename=f"{audio_id}.wav"
        )
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Failed to retrieve audio: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")
