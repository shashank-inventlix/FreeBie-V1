import mediapipe as mp
import numpy as np

mp_selfie_segmentation = mp.solutions.selfie_segmentation

class SegmentationExtractor:
    def __init__(self, model_selection=1):
        self.segmentation = mp_selfie_segmentation.SelfieSegmentation(
            model_selection=model_selection
        )

    def extract_mask(self, image: np.ndarray) -> np.ndarray:
        """
        Extracts the body segmentation mask.
        Returns a binary mask where body pixels are 255 and background is 0.
        """
        results = self.segmentation.process(image)
        if results.segmentation_mask is None:
            return np.zeros((image.shape[0], image.shape[1]), dtype=np.uint8)
        
        condition = results.segmentation_mask > 0.5
        mask = np.zeros((image.shape[0], image.shape[1]), dtype=np.uint8)
        mask[condition] = 255
        return mask
