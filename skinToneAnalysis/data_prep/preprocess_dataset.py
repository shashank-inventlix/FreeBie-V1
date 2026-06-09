import os
import cv2
import numpy as np
import logging
from pathlib import Path
from tqdm import tqdm
import math
import sys

# Add project root to path so we can import 'app' modules
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

# Import existing pipeline components
from app.detectors.face_detector import FaceDetector
from app.segmentation.face_parser import FaceParser

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
log = logging.getLogger(__name__)

class Preprocessor:
    def __init__(self):
        self.detector = FaceDetector(static_image_mode=True, max_num_faces=1)
        # self.parser = FaceParser() # Disabled due to missing weights
        
        # We will use MediaPipe FaceMesh landmark indices for left and right eye centers to calculate alignment angle.
        # Approx left eye center: 468, Approx right eye center: 473
        self.LEFT_EYE = 468
        self.RIGHT_EYE = 473

    def align_face(self, image: np.ndarray, landmarks) -> np.ndarray:
        """
        Rotates the image so the eyes are horizontally aligned.
        """
        if not landmarks:
            return image
            
        h, w, _ = image.shape
        # Get coordinates
        left_eye_x = landmarks.landmark[self.LEFT_EYE].x * w
        left_eye_y = landmarks.landmark[self.LEFT_EYE].y * h
        right_eye_x = landmarks.landmark[self.RIGHT_EYE].x * w
        right_eye_y = landmarks.landmark[self.RIGHT_EYE].y * h
        
        # MediaPipe LEFT_EYE is the person's left eye (appears on the right side of the image, higher X).
        # We need the vector from the left-side of the image to the right-side of the image to avoid 180-degree flips.
        delta_x = left_eye_x - right_eye_x
        delta_y = left_eye_y - right_eye_y
        angle = math.degrees(math.atan2(delta_y, delta_x))
        
        # If angle is extremely small, skip rotation to save time and prevent interpolation artifacts
        if abs(angle) < 2.0:
            return image
            
        # Center of rotation (between eyes)
        center = ((left_eye_x + right_eye_x) / 2, (left_eye_y + right_eye_y) / 2)
        
        # Rotate image
        M = cv2.getRotationMatrix2D(center, angle, 1.0)
        aligned_image = cv2.warpAffine(image, M, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
        return aligned_image

    def apply_clahe_lab(self, image_bgr: np.ndarray) -> np.ndarray:
        """
        Normalizes lighting by applying CLAHE ONLY to the L (Lightness) channel of LAB space.
        This preserves the hue/color of the skin while neutralizing shadow/highlight extremes.
        """
        lab = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2LAB)
        l, a, b = cv2.split(lab)
        
        clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8,8))
        l_eq = clahe.apply(l)
        
        lab_eq = cv2.merge((l_eq, a, b))
        return cv2.cvtColor(lab_eq, cv2.COLOR_LAB2BGR)

    def process_image(self, image_path: str, save_path: str) -> bool:
        """
        Processes a single image and saves the result.
        Returns True if successful, False if rejected (e.g., failed segmentation).
        """
        image = cv2.imread(image_path)
        if image is None:
            return False

        h, w, _ = image.shape

        # 1. Detect Face
        detection = self.detector.detect(image)
        if not detection["face_detected"]:
            return False

        # 2. Align Face (GAP ANALYSIS FIX)
        aligned_img = self.align_face(image, detection["landmarks"])
        
        # Re-detect bbox on aligned image since it shifted
        detection_aligned = self.detector.detect(aligned_img)
        if not detection_aligned["face_detected"]:
            # Fallback to original image if alignment caused face detection to fail
            aligned_img = image
            bbox = detection["bbox"]
        else:
            bbox = detection_aligned["bbox"]

        # --- 3. Parse Skin Mask (BiSeNet) ---
        # Disabled because you don't have the weights downloaded. MediaPipe bbox is sufficient.
        
        # --- 4. Face Parsing / Segmentation (Disabled due to missing weights) ---
        # Instead of parsing, we will just use the aligned image directly.
        # final_img = self.apply_skin_mask(aligned_image, bbox)
        final_img = aligned_img.copy()

        # 5. Color Normalization (CLAHE L-Channel)
        norm_img = self.apply_clahe_lab(final_img)

        # 6. Apply Mask to strip background/hair/clothes
        # Skin mask is 255 for skin, 0 for everything else
        final_img = norm_img

        # 7. Crop to bounding box to remove excess black background and standardize sizes somewhat
        # Add a 10% margin
        margin_y = int((bbox["y_max"] - bbox["y_min"]) * 0.1)
        margin_x = int((bbox["x_max"] - bbox["x_min"]) * 0.1)
        
        y1 = max(0, bbox["y_min"] - margin_y)
        y2 = min(h, bbox["y_max"] + margin_y)
        x1 = max(0, bbox["x_min"] - margin_x)
        x2 = min(w, bbox["x_max"] + margin_x)
        
        cropped_final = final_img[y1:y2, x1:x2]

        # 8. Save Output
        os.makedirs(os.path.dirname(save_path), exist_ok=True)
        cv2.imwrite(save_path, cropped_final)
        
        return True

def batch_preprocess_dataset(input_dir: str, output_dir: str):
    """
    Iterates over the dataset and processes all images.
    """
    log.info(f"Starting batch preprocessing from {input_dir} to {output_dir}")
    preprocessor = Preprocessor()
    
    input_path = Path(input_dir)
    image_extensions = {'.jpg', '.jpeg', '.png'}
    
    # Collect all images
    all_images = []
    for split in ['train', 'valid', 'test']:
        split_dir = input_path / split
        if not split_dir.exists():
            continue
        for class_dir in split_dir.iterdir():
            if not class_dir.is_dir(): continue
            for img_path in class_dir.iterdir():
                if img_path.suffix.lower() in image_extensions:
                    # Construct output path preserving structure
                    rel_path = img_path.relative_to(input_path)
                    out_path = Path(output_dir) / rel_path
                    all_images.append((str(img_path), str(out_path)))
                    
    log.info(f"Found {len(all_images)} images to process.")
    
    success_count = 0
    fail_count = 0
    
    # Process sequentially. (Could be parallelized with ThreadPoolExecutor if VRAM allows multiple models)
    for in_path, out_path in tqdm(all_images, desc="Preprocessing"):
        if os.path.exists(out_path):
            success_count += 1
            continue # Skip already processed
            
        if preprocessor.process_image(in_path, out_path):
            success_count += 1
        else:
            fail_count += 1
            
    log.info(f"Finished preprocessing. Successfully processed: {success_count}. Rejected: {fail_count}.")

if __name__ == "__main__":
    INPUT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'datasets_split'))
    OUTPUT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'datasets_processed'))
    
    batch_preprocess_dataset(INPUT_DIR, OUTPUT_DIR)
    # log.info(f"Preprocessing script ready. Uncomment execution block to begin processing {INPUT_DIR}.")
