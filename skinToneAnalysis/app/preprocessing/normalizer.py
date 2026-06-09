import cv2
import numpy as np
import logging

log = logging.getLogger(__name__)

class ImageNormalizer:
    """
    Handles robust illumination normalization, white-balance correction,
    shadow reduction, highlight reduction, and noise reduction.
    """
    
    @staticmethod
    def white_balance(image: np.ndarray) -> np.ndarray:
        """
        Simple Gray-World assumption for white balance.
        """
        result = cv2.cvtColor(image, cv2.COLOR_BGR2LAB)
        avg_a = np.mean(result[:, :, 1])
        avg_b = np.mean(result[:, :, 2])
        result[:, :, 1] = result[:, :, 1] - ((avg_a - 128) * (result[:, :, 0] / 255.0) * 1.1)
        result[:, :, 2] = result[:, :, 2] - ((avg_b - 128) * (result[:, :, 0] / 255.0) * 1.1)
        return cv2.cvtColor(result, cv2.COLOR_LAB2BGR)

    @staticmethod
    def illumination_normalization(image: np.ndarray) -> np.ndarray:
        """
        CLAHE (Contrast Limited Adaptive Histogram Equalization) on L-channel in LAB space.
        """
        lab = cv2.cvtColor(image, cv2.COLOR_BGR2LAB)
        l, a, b = cv2.split(lab)
        clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
        cl = clahe.apply(l)
        limg = cv2.merge((cl, a, b))
        return cv2.cvtColor(limg, cv2.COLOR_LAB2BGR)
        
    @staticmethod
    def reduce_shadows_and_highlights(image: np.ndarray) -> np.ndarray:
        """
        Uses bilateral filtering and simple gamma correction to reduce shadows and highlights.
        """
        # Noise reduction while preserving edges
        denoised = cv2.bilateralFilter(image, 9, 75, 75)
        
        # Gamma correction
        gamma = 1.2
        inv_gamma = 1.0 / gamma
        table = np.array([((i / 255.0) ** inv_gamma) * 255 for i in np.arange(0, 256)]).astype("uint8")
        corrected = cv2.LUT(denoised, table)
        
        return corrected

    def normalize(self, image: np.ndarray) -> np.ndarray:
        """
        Execute the full normalization pipeline.
        """
        try:
            img_wb = self.white_balance(image)
            img_illum = self.illumination_normalization(img_wb)
            img_final = self.reduce_shadows_and_highlights(img_illum)
            log.info("Image normalization successful.")
            return img_final
        except Exception as e:
            log.error(f"Error during image normalization: {str(e)}", exc_info=True)
            return image
