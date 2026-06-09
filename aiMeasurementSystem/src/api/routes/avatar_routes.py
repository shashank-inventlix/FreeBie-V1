import os
from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse
from ..schemas.avatar_schemas import AvatarRequest, AvatarResponse
from ...avatar_generation.services.avatar_generator import AvatarGenerator
from ...avatar_generation.storage.avatar_storage import AvatarStorage

router = APIRouter()
generator = AvatarGenerator()
storage = AvatarStorage()

@router.post("/generate", response_model=AvatarResponse)
async def generate_avatar(request: AvatarRequest):
    try:
        metadata = generator.generate(
            user_id=request.user_id,
            measurements=request.measurements,
            body_type=request.body_type,
            height_cm=request.height_cm
        )
        return AvatarResponse(**metadata)
    except Exception as e:
        print(f"Avatar Generation Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/user/{user_id}", response_model=AvatarResponse)
async def get_latest_avatar(user_id: str):
    metadata = storage.get_latest_avatar(user_id)
    if not metadata:
        raise HTTPException(status_code=404, detail="No avatar found for user")
    return AvatarResponse(**metadata)

@router.get("/static/{user_id}/{file_name}")
async def serve_avatar_file(user_id: str, file_name: str):
    file_path = os.path.join(storage._get_user_dir(user_id), file_name)
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="File not found")
    return FileResponse(file_path, media_type="model/gltf-binary")
