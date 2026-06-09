import xgboost as xgb
import pandas as pd
from typing import Dict, Any, Tuple
import logging
from app.config.settings import settings
import os

log = logging.getLogger(__name__)

class XGBoostClassifiers:
    """
    Wrappers for the 3 distinct XGBoost classifiers:
    1. Skin Tone Classification (7 classes)
    2. Undertone Classification (3 classes)
    3. Seasonal Color Analysis (4 classes)
    """

    def __init__(self):
        self.tone_model = xgb.XGBClassifier()
        self.undertone_model = xgb.XGBClassifier()
        self.season_model = xgb.XGBClassifier()
        
        self._load_models()

        # Class Mapping Definitions
        self.tone_classes = ["Very Fair", "Fair", "Light", "Medium", "Olive", "Brown", "Deep Brown", "Deep"]
        self.undertone_classes = ["Warm", "Cool", "Neutral"]
        self.season_classes = ["Spring", "Summer", "Autumn", "Winter"]

    def _load_models(self):
        """Loads models if they exist, otherwise logs a warning."""
        try:
            if os.path.exists(settings.XGB_TONE_MODEL_PATH):
                self.tone_model.load_model(settings.XGB_TONE_MODEL_PATH)
            else:
                log.warning(f"Tone model not found at {settings.XGB_TONE_MODEL_PATH}")

            if os.path.exists(settings.XGB_UNDERTONE_MODEL_PATH):
                self.undertone_model.load_model(settings.XGB_UNDERTONE_MODEL_PATH)
            else:
                log.warning(f"Undertone model not found at {settings.XGB_UNDERTONE_MODEL_PATH}")

            if os.path.exists(settings.XGB_SEASON_MODEL_PATH):
                self.season_model.load_model(settings.XGB_SEASON_MODEL_PATH)
            else:
                log.warning(f"Season model not found at {settings.XGB_SEASON_MODEL_PATH}")

        except Exception as e:
            log.error(f"Error loading XGBoost models: {e}", exc_info=True)

    def predict_tone(self, features: pd.DataFrame) -> Tuple[str, float]:
        """Predicts Skin Tone (8 Classes mapping to Monk/Fitzpatrick scaled)"""
        try:
            pred_idx = self.tone_model.predict(features)[0]
            probs = self.tone_model.predict_proba(features)[0]
            confidence = float(probs[pred_idx])
            return self.tone_classes[pred_idx], confidence
        except Exception as e:
            log.warning(f"XGBoost tone failed, using deterministic LAB mapping fallback: {e}")
            try:
                l_val = features['lab_l_mean'].values[0]
                if l_val > 85: idx = 0 # Very Fair
                elif l_val > 75: idx = 1 # Fair
                elif l_val > 65: idx = 2 # Light
                elif l_val > 55: idx = 3 # Medium
                elif l_val > 45: idx = 4 # Olive
                elif l_val > 35: idx = 5 # Brown
                elif l_val > 25: idx = 6 # Deep Brown
                else: idx = 7 # Deep
                return self.tone_classes[idx], 1.0
            except:
                return "Unknown", 0.0

    def predict_undertone(self, features: pd.DataFrame) -> Tuple[str, float]:
        """Predicts Undertone (Warm, Cool, Neutral)"""
        try:
            pred_idx = self.undertone_model.predict(features)[0]
            probs = self.undertone_model.predict_proba(features)[0]
            confidence = float(probs[pred_idx])
            return self.undertone_classes[pred_idx], confidence
        except Exception as e:
            log.warning(f"XGBoost undertone failed, using deterministic LAB mapping fallback: {e}")
            try:
                b_val = features['lab_b_mean'].values[0]
                if b_val > 15: idx = 0 # Warm
                elif b_val < 5: idx = 1 # Cool
                else: idx = 2 # Neutral
                return self.undertone_classes[idx], 1.0
            except:
                return "Unknown", 0.0

    def predict_season(self, features: pd.DataFrame) -> str:
        """Predicts Seasonal Color (Spring, Summer, Autumn, Winter)"""
        try:
            pred_idx = self.season_model.predict(features)[0]
            return self.season_classes[pred_idx]
        except Exception as e:
            log.warning(f"XGBoost season failed, using deterministic LAB mapping fallback: {e}")
            try:
                l_val = features['lab_l_mean'].values[0]
                b_val = features['lab_b_mean'].values[0]
                is_warm = b_val > 10
                is_light = l_val > 60
                
                if is_warm and is_light: idx = 0 # Spring
                elif not is_warm and is_light: idx = 1 # Summer
                elif is_warm and not is_light: idx = 2 # Autumn
                else: idx = 3 # Winter
                return self.season_classes[idx]
            except:
                return "Unknown"
