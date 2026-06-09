import yaml
from typing import Dict, Any

class SizeRecommender:
    def __init__(self, config_path: str = "configs/size_charts.yaml"):
        with open(config_path, "r") as f:
            self.config = yaml.safe_load(f)

    def recommend(self, measurements: Dict[str, float]) -> Dict[str, str]:
        """
        Recommends sizes for different clothing categories based on measurements.
        """
        chest = measurements.get("chest", 0)
        waist = measurements.get("waist", 0)
        hip = measurements.get("hip", 0)

        recommendations = {}
        categories = self.config.get("categories", {})

        for category, sizes in categories.items():
            best_size = "Unknown"
            for size_name, thresholds in sizes.items():
                match = True
                if "chest_min" in thresholds and chest < thresholds["chest_min"]:
                    match = False
                if "chest_max" in thresholds and chest > thresholds["chest_max"]:
                    match = False
                if "waist_min" in thresholds and waist < thresholds["waist_min"]:
                    match = False
                if "waist_max" in thresholds and waist > thresholds["waist_max"]:
                    match = False
                if "hip_min" in thresholds and hip < thresholds["hip_min"]:
                    match = False
                if "hip_max" in thresholds and hip > thresholds["hip_max"]:
                    match = False
                
                if match:
                    best_size = size_name
                    break # Assuming sizes are ordered, first match is good enough
            
            recommendations[category] = best_size

        return recommendations
