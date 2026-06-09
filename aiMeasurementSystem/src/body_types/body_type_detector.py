import yaml
from typing import Dict, Any

class BodyTypeDetector:
    def __init__(self, config_path: str = "configs/body_types.yaml"):
        with open(config_path, "r") as f:
            self.config = yaml.safe_load(f)

    def detect(self, measurements: Dict[str, float], gender: str = "male") -> str:
        """
        Detects body type based on geometric ratios of measurements.
        """
        shoulder = measurements.get("shoulder", 1)
        waist = measurements.get("waist", 1)
        hip = measurements.get("hip", 1)

        ratios = {
            "shoulder_to_waist_ratio": shoulder / waist if waist else 1,
            "waist_to_hip_ratio": waist / hip if hip else 1,
            "shoulder_to_hip_ratio": shoulder / hip if hip else 1,
            "waist_to_shoulder_ratio": waist / shoulder if shoulder else 1,
            "hip_to_shoulder_ratio": hip / shoulder if shoulder else 1,
            "hip_to_waist_ratio": hip / waist if waist else 1,
        }

        types_config = self.config.get(f"{gender}_body_types", {})
        
        for btype, rules in types_config.items():
            match = True
            for rule_name, rule_val in rules.items():
                if rule_name.endswith("_min"):
                    base_ratio = rule_name.replace("_min", "")
                    if ratios.get(base_ratio, 1) < rule_val:
                        match = False
                        break
                elif rule_name.endswith("_max"):
                    base_ratio = rule_name.replace("_max", "")
                    if ratios.get(base_ratio, 1) > rule_val:
                        match = False
                        break
            if match:
                return btype.replace("_", " ").title()
        
        return "Rectangle" # Default fallback
