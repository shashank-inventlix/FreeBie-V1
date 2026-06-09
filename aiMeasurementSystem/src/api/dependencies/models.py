import logging
from typing import Dict, Any

# Simple dependency container to hold instantiated models to avoid reloading
_models: Dict[str, Any] = {}

def get_pose_extractor():
    from ...pose.mediapipe_pose import PoseExtractor
    if "pose" not in _models:
        logging.info("Initializing PoseExtractor")
        _models["pose"] = PoseExtractor()
    return _models["pose"]

def get_segmentation_extractor():
    from ...segmentation.mediapipe_segmentation import SegmentationExtractor
    if "segmentation" not in _models:
        logging.info("Initializing SegmentationExtractor")
        _models["segmentation"] = SegmentationExtractor()
    return _models["segmentation"]
