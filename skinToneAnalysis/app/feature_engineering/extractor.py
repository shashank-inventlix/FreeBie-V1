from typing import Dict, Any, List
import pandas as pd
import logging

log = logging.getLogger(__name__)

class FeatureExtractor:
    """
    Compiles raw statistical and clustering metrics into a structured
    tabular format (Pandas DataFrame) for XGBoost inference and training.
    """
    
    def extract_features(self, stats: Dict[str, Dict[str, List[float]]], dominant_colors: Dict[str, Any]) -> pd.DataFrame:
        """
        Extracts features and flattens them into a single row DataFrame.
        """
        features = {}

        try:
            # Flatten LAB metrics
            if "LAB" in stats:
                features["lab_l_mean"] = stats["LAB"]["mean"][0]
                features["lab_a_mean"] = stats["LAB"]["mean"][1]
                features["lab_b_mean"] = stats["LAB"]["mean"][2]
                
                features["lab_l_median"] = stats["LAB"]["median"][0]
                features["lab_a_median"] = stats["LAB"]["median"][1]
                features["lab_b_median"] = stats["LAB"]["median"][2]
                
                features["lab_l_variance"] = stats["LAB"]["variance"][0]
                features["lab_a_variance"] = stats["LAB"]["variance"][1]
                features["lab_b_variance"] = stats["LAB"]["variance"][2]
                
            # Flatten HSV metrics
            if "HSV" in stats:
                features["hsv_h_mean"] = stats["HSV"]["mean"][0]
                features["hsv_s_mean"] = stats["HSV"]["mean"][1]
                features["hsv_v_mean"] = stats["HSV"]["mean"][2]
                
                features["hsv_h_median"] = stats["HSV"]["median"][0]
                features["hsv_s_median"] = stats["HSV"]["median"][1]
                features["hsv_v_median"] = stats["HSV"]["median"][2]

            # Flatten RGB metrics
            if "RGB" in stats:
                features["rgb_r_mean"] = stats["RGB"]["mean"][0]
                features["rgb_g_mean"] = stats["RGB"]["mean"][1]
                features["rgb_b_mean"] = stats["RGB"]["mean"][2]

            # Brightness and Saturation specific features
            if "HSV" in stats:
                features["brightness"] = stats["HSV"]["mean"][2]
                features["saturation"] = stats["HSV"]["mean"][1]

            # Dominant colors flattening
            dom_colors = dominant_colors.get("dominant_colors", [])
            for i, color in enumerate(dom_colors):
                prefix = color["role"].lower() # primary, secondary, tertiary
                
                features[f"{prefix}_lab_l"] = color["lab"][0]
                features[f"{prefix}_lab_a"] = color["lab"][1]
                features[f"{prefix}_lab_b"] = color["lab"][2]
                features[f"{prefix}_percentage"] = color["percentage"]

            # Fill missing keys if less than 3 colors were found
            for role in ["primary", "secondary", "tertiary"]:
                if f"{role}_percentage" not in features:
                    features[f"{role}_lab_l"] = 0.0
                    features[f"{role}_lab_a"] = 0.0
                    features[f"{role}_lab_b"] = 0.0
                    features[f"{role}_percentage"] = 0.0

            df = pd.DataFrame([features])
            log.info("Feature engineering completed successfully.")
            return df
            
        except Exception as e:
            log.error(f"Error during feature engineering: {str(e)}", exc_info=True)
            return pd.DataFrame()
