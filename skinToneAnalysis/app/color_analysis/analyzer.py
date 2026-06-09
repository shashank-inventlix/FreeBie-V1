import cv2
import numpy as np
from typing import Dict, Any, Tuple
from sklearn.cluster import KMeans
import logging

log = logging.getLogger(__name__)

class ColorAnalyzer:
    """
    Handles extraction of skin pixels, color space conversions,
    statistical analysis, and dominant color clustering via KMeans.
    """

    def extract_skin_pixels(self, image: np.ndarray, mask: np.ndarray) -> np.ndarray:
        """
        Filters the normalized image using the skin mask, dropping
        background, shadows, and overly bright reflections.
        
        Args:
            image (np.ndarray): Normalized BGR image.
            mask (np.ndarray): Binary skin mask (255 = skin).
            
        Returns:
            np.ndarray: N x 3 array of valid BGR pixels.
        """
        try:
            # Apply basic mask
            skin = cv2.bitwise_and(image, image, mask=mask)
            
            # Convert to HSV to threshold out shadows and highlights
            hsv = cv2.cvtColor(skin, cv2.COLOR_BGR2HSV)
            
            # V channel (brightness) boundaries (e.g. drop < 20 for shadows, > 240 for highlights)
            lower_bound = np.array([0, 10, 20])
            upper_bound = np.array([180, 255, 240])
            
            valid_hsv_mask = cv2.inRange(hsv, lower_bound, upper_bound)
            final_mask = cv2.bitwise_and(mask, valid_hsv_mask)
            
            # Extract valid pixels
            pixels_bgr = image[final_mask == 255]
            log.info(f"Extracted {len(pixels_bgr)} valid skin pixels.")
            return pixels_bgr
            
        except Exception as e:
            log.error(f"Error extracting skin pixels: {str(e)}", exc_info=True)
            return np.array([])

    def calculate_statistics(self, pixels_bgr: np.ndarray) -> Dict[str, Dict[str, float]]:
        """
        Computes Mean, Median, Variance, StdDev in LAB, HSV, and RGB color spaces.
        """
        if len(pixels_bgr) == 0:
            return {}

        # Pixels are originally BGR, reshape to 1xNx3 to use OpenCV cvtColor
        pixels_bgr_reshaped = pixels_bgr.reshape(-1, 1, 3)
        pixels_lab = cv2.cvtColor(pixels_bgr_reshaped, cv2.COLOR_BGR2LAB).reshape(-1, 3)
        pixels_hsv = cv2.cvtColor(pixels_bgr_reshaped, cv2.COLOR_BGR2HSV).reshape(-1, 3)
        pixels_rgb = cv2.cvtColor(pixels_bgr_reshaped, cv2.COLOR_BGR2RGB).reshape(-1, 3)

        def get_stats(pixels):
            return {
                "mean": np.mean(pixels, axis=0).tolist(),
                "median": np.median(pixels, axis=0).tolist(),
                "variance": np.var(pixels, axis=0).tolist(),
                "std": np.std(pixels, axis=0).tolist()
            }

        stats = {
            "LAB": get_stats(pixels_lab),
            "HSV": get_stats(pixels_hsv),
            "RGB": get_stats(pixels_rgb)
        }
        
        log.info("Color statistics computed successfully.")
        return stats

    def get_dominant_colors(self, pixels_bgr: np.ndarray, k: int = 3) -> Dict[str, Any]:
        """
        Uses KMeans clustering to find the dominant colors (Primary, Secondary, Tertiary).
        Operates on LAB color space for perceptual uniformity.
        """
        if len(pixels_bgr) < k:
            return {}

        try:
            # Subsample if too many pixels to speed up KMeans
            if len(pixels_bgr) > 10000:
                indices = np.random.choice(len(pixels_bgr), 10000, replace=False)
                sampled_pixels = pixels_bgr[indices]
            else:
                sampled_pixels = pixels_bgr

            pixels_rgb = cv2.cvtColor(sampled_pixels.reshape(-1, 1, 3), cv2.COLOR_BGR2RGB).reshape(-1, 3)
            pixels_lab = cv2.cvtColor(sampled_pixels.reshape(-1, 1, 3), cv2.COLOR_BGR2LAB).reshape(-1, 3)
            
            kmeans = KMeans(n_clusters=k, random_state=42, n_init=10)
            kmeans.fit(pixels_lab)
            
            # Get cluster centers in LAB
            lab_centers = kmeans.cluster_centers_
            
            # We also want the RGB equivalents for display purposes
            rgb_kmeans = KMeans(n_clusters=k, random_state=42, n_init=10)
            rgb_kmeans.fit(pixels_rgb)
            rgb_centers = rgb_kmeans.cluster_centers_

            # Calculate percentages
            labels = kmeans.labels_
            counts = np.bincount(labels)
            total = len(labels)
            
            # Sort clusters by percentage
            sorted_indices = np.argsort(counts)[::-1]
            
            dominant_colors = []
            roles = ["Primary", "Secondary", "Tertiary"]
            
            for i, idx in enumerate(sorted_indices):
                if i >= len(roles):
                    break
                dominant_colors.append({
                    "role": roles[i],
                    "lab": lab_centers[idx].tolist(),
                    "rgb": rgb_centers[idx].tolist(),
                    "percentage": float(counts[idx] / total)
                })

            log.info("Dominant colors extracted via KMeans.")
            return {"dominant_colors": dominant_colors}

        except Exception as e:
            log.error(f"Error in KMeans clustering: {str(e)}", exc_info=True)
            return {}
