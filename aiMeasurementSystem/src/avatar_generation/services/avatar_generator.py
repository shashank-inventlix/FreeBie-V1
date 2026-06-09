from typing import Dict, Any

from .smpl_service import SMPLService
from .body_shape_mapper import BodyShapeMapper
from .mesh_optimizer import MeshOptimizer
from .glb_exporter import GLBExporter
from ..storage.avatar_storage import AvatarStorage

class AvatarGenerator:
    """
    Orchestrates the entire avatar generation pipeline.
    """
    
    def __init__(self):
        self.smpl = SMPLService()
        self.mapper = BodyShapeMapper()
        self.optimizer = MeshOptimizer()
        self.exporter = GLBExporter()
        self.storage = AvatarStorage()
        
    def generate(self, user_id: str, measurements: dict, body_type: str, height_cm: float = 175.0) -> dict:
        """
        Generates an avatar and saves it, returning the metadata.
        """
        # 1. Map measurements to SMPL betas
        betas = self.mapper.measurements_to_betas(measurements, body_type)
        
        # 2. Determine scale factor (SMPL-X default neutral is ~166cm)
        # We scale the whole mesh to roughly match the target height
        scale_factor = height_cm / 166.0 if height_cm > 0 else 1.0
        
        # 3. Generate raw mesh from SMPL
        vertices, faces = self.smpl.generate_mesh(betas, scale_factor=scale_factor)
        
        # 4. Optimize mesh
        optimized_mesh = self.optimizer.optimize(vertices, faces)
        
        # 5. Prepare storage version
        version = self.storage.prepare_new_version(user_id)
        
        # 6. Export to GLB Base64 Data URI
        data_uri = self.exporter.export(optimized_mesh)
        
        # 7. Register and return metadata
        metadata = self.storage.register_new_avatar(user_id, version, data_uri, body_type)
        
        return metadata
