import os
import trimesh

class GLBExporter:
    """
    Exports a trimesh object to a GLB (Binary glTF) file.
    Applies basic materials (like a neutral skin tone) to the mesh.
    """
    
    def export(self, mesh: trimesh.Trimesh, skin_color: tuple = (210, 170, 140, 255)) -> str:
        """
        Exports the mesh to GLB format and returns it as a Base64 Data URI.
        
        Args:
            mesh: The trimesh object
            skin_color: RGBA tuple for the material base color
            
        Returns:
            A base64 encoded Data URI string representing the GLB file.
        """
        import base64
        
        # Apply a basic material
        material = trimesh.visual.material.SimpleMaterial(
            image=None,
            diffuse=skin_color,
            ambient=(50, 50, 50, 255),
            specular=(20, 20, 20, 255),
            glossiness=0.1
        )
        
        # We assign the material to the visual part of the mesh
        mesh.visual = trimesh.visual.ColorVisuals(mesh=mesh, vertex_colors=skin_color)
        
        # Exporting scene to glb handles materials better.
        scene = trimesh.Scene(geometry=mesh)
        
        # Get binary bytes
        glb_bytes = scene.export(file_type='glb')
        
        # Encode as Base64 Data URI
        b64_str = base64.b64encode(glb_bytes).decode('utf-8')
        return f"data:model/gltf-binary;base64,{b64_str}"
