import math
from typing import Dict

def calculate_distance(point1: Dict[str, float], point2: Dict[str, float]) -> float:
    """Calculates 2D Euclidean distance between two landmarks in pixel coordinates."""
    return math.sqrt((point1["x"] - point2["x"])**2 + (point1["y"] - point2["y"])**2)

def calculate_midpoint(point1: Dict[str, float], point2: Dict[str, float]) -> Dict[str, float]:
    """Calculates the midpoint between two landmarks."""
    return {
        "x": (point1["x"] + point2["x"]) / 2,
        "y": (point1["y"] + point2["y"]) / 2,
        "z": (point1["z"] + point2["z"]) / 2,
        "visibility": min(point1.get("visibility", 1.0), point2.get("visibility", 1.0))
    }
