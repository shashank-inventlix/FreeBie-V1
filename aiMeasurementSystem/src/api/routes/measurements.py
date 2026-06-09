from fastapi import APIRouter, Depends, HTTPException
from ..schemas.requests import MeasurementRequest
from ..schemas.responses import MeasurementResponse
from ..dependencies.models import get_pose_extractor, get_segmentation_extractor
from ...orchestration.measurement_orchestrator import MeasurementOrchestrator

router = APIRouter()

@router.post("/measurements", response_model=MeasurementResponse)
async def process_measurements(
    request: MeasurementRequest,
    pose_extractor = Depends(get_pose_extractor),
    segmentation_extractor = Depends(get_segmentation_extractor)
):
    try:
        orchestrator = MeasurementOrchestrator(pose_extractor, segmentation_extractor)
        result = orchestrator.process_scan(
            height_cm=request.height_cm,
            front_b64=request.front_frame,
            left_b64=request.left_frame,
            right_b64=request.right_frame
        )
        return MeasurementResponse(**result)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
