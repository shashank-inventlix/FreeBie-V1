import torch
import numpy as np
from typing import Dict, Any

class BodyShapeMapper:
    """
    Maps body measurements and body type to SMPL-X beta shape parameters.
    In a fully trained system, this would use a neural network (A2B) or 
    optimization loop to find the exact betas that match the circumferences.
    Here we use an empirical heuristic model to set the primary betas.
    """
    
    def __init__(self):
        # Base beta templates for different body types (heuristic values)
        self.body_type_templates = {
            "Athletic": [0.5, -1.0, 0.5, 0.0, 0.5, -0.5, 0.0, 0.0, 0.0, 0.0],
            "Average": [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
            "Slim": [-1.0, 0.5, -0.5, 0.0, -0.5, 0.0, 0.0, 0.0, 0.0, 0.0],
            "Heavy": [2.0, 0.0, 1.0, 0.0, 0.5, 0.0, 0.0, 0.0, 0.0, 0.0],
            "Inverted Triangle": [0.5, -1.5, 1.0, -0.5, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
            "Rectangle": [0.0, 0.5, -0.5, 0.5, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
            "Triangle": [1.0, 1.0, -1.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 0.0]
        }

    def measurements_to_betas(self, measurements: Dict[str, float], body_type: str = "Average") -> torch.Tensor:
        """
        Converts measurements into SMPL-X betas.
        Beta 0 generally correlates with overall size/weight.
        Beta 1 generally correlates with height/build.
        """
        # Start with the template for the body type
        template = self.body_type_templates.get(body_type, self.body_type_templates["Average"])
        betas = np.array(template, dtype=np.float32)
        
        # We can fine-tune betas based on specific ratios if needed.
        # For example, high waist relative to chest increases beta[2] or similar.
        chest = measurements.get("chest", 100.0)
        waist = measurements.get("waist", 85.0)
        
        # Simple adjustment based on waist-to-chest ratio
        ratio = waist / chest if chest > 0 else 0.85
        if ratio > 0.95:
            # Increase girth
            betas[0] += 1.0
            betas[2] += 0.5
        elif ratio < 0.75:
            # Narrow waist
            betas[1] -= 0.5
            betas[2] -= 0.5
            
        # Ensure we return exactly 10 parameters
        if len(betas) < 10:
            betas = np.pad(betas, (0, 10 - len(betas)))
        elif len(betas) > 10:
            betas = betas[:10]
            
        return torch.tensor(betas).unsqueeze(0)
