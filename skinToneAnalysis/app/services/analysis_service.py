import numpy as np
import logging
from typing import Dict, Any

from app.detectors.face_detector import FaceDetector
from app.segmentation.face_parser import FaceParser
from app.preprocessing.normalizer import ImageNormalizer
from app.color_analysis.analyzer import ColorAnalyzer
from app.feature_engineering.extractor import FeatureExtractor
from app.classifiers.xgboost_classifier import XGBoostClassifiers
from app.schemas.responses import AnalysisResponse, ConfidenceScore

log = logging.getLogger(__name__)

class AnalysisService:
    def __init__(self):
        self.detector = FaceDetector()
        self.parser = FaceParser()
        self.normalizer = ImageNormalizer()
        self.analyzer = ColorAnalyzer()
        self.extractor = FeatureExtractor()
        self.classifiers = XGBoostClassifiers()

    def analyze_image(self, image: np.ndarray) -> AnalysisResponse:
        log.info("Starting complete analysis pipeline.")
        
        # 1. Face Detection
        detect_result = self.detector.detect(image)
        if not detect_result["face_detected"]:
            raise ValueError("No face detected in the image.")
            
        bbox = detect_result["bbox"]
        detection_confidence = detect_result["confidence"]

        # 2. Face Parsing (Skin Segmentation)
        skin_mask = self.parser.parse(image, bbox=bbox)
        if np.count_nonzero(skin_mask) == 0:
            raise ValueError("Could not segment valid skin pixels.")

        # 3. Normalization
        norm_image = self.normalizer.normalize(image)

        # 4. Skin Extraction
        skin_pixels = self.analyzer.extract_skin_pixels(norm_image, skin_mask)
        if len(skin_pixels) == 0:
            raise ValueError("No valid skin pixels remaining after normalization and filtering.")

        # 5. Color Analysis
        stats = self.analyzer.calculate_statistics(skin_pixels)
        dom_colors = self.analyzer.get_dominant_colors(skin_pixels, k=3)

        # 6. Feature Engineering
        features_df = self.extractor.extract_features(stats, dom_colors)

        # 7. Classification
        tone, tone_conf = self.classifiers.predict_tone(features_df)
        undertone, undertone_conf = self.classifiers.predict_undertone(features_df)
        season = self.classifiers.predict_season(features_df)

        log.info("Analysis pipeline completed successfully.")

        return AnalysisResponse(
            skinTone=tone,
            undertone=undertone,
            season=season,
            confidence=ConfidenceScore(
                tone=tone_conf,
                undertone=undertone_conf,
                detection=detection_confidence
            ),
            dominantColors=dom_colors.get("dominant_colors", []),
            metrics=stats
        )
