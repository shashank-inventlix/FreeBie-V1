import os
import hashlib
from collections import defaultdict
import logging
from typing import List, Dict

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
log = logging.getLogger(__name__)

def find_exact_duplicates(dataset_dir: str) -> Dict[str, List[str]]:
    """
    Finds exact duplicate images using MD5 hashing.
    Returns a dictionary mapping the MD5 hash to a list of file paths.
    """
    log.info(f"Scanning {dataset_dir} for exact duplicates...")
    hashes = defaultdict(list)
    
    for root, _, files in os.walk(dataset_dir):
        for file in files:
            if file.lower().endswith(('.png', '.jpg', '.jpeg')):
                file_path = os.path.join(root, file)
                
                # Read file and calculate MD5 hash
                with open(file_path, 'rb') as f:
                    file_hash = hashlib.md5(f.read()).hexdigest()
                    
                hashes[file_hash].append(file_path)
                
    # Filter for hashes that have more than one file
    duplicates = {h: paths for h, paths in hashes.items() if len(paths) > 1}
    log.info(f"Found {len(duplicates)} sets of exact duplicate images.")
    
    return duplicates

def remove_duplicates(duplicates: Dict[str, List[str]], dry_run: bool = True):
    """
    Removes duplicate files, keeping only the first one in the list.
    """
    removed_count = 0
    for h, paths in duplicates.items():
        # Keep the first file, remove the rest
        files_to_remove = paths[1:]
        for file_path in files_to_remove:
            if dry_run:
                log.info(f"[DRY RUN] Would remove duplicate: {file_path}")
            else:
                try:
                    os.remove(file_path)
                    log.info(f"Removed duplicate: {file_path}")
                    removed_count += 1
                except Exception as e:
                    log.error(f"Failed to remove {file_path}: {e}")
                    
    if not dry_run:
        log.info(f"Total duplicates removed: {removed_count}")

if __name__ == '__main__':
    # Update this path if your dataset is located elsewhere
    DATASET_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'datasets'))
    
    if not os.path.exists(DATASET_DIR):
        log.error(f"Dataset directory {DATASET_DIR} not found.")
    else:
        duplicates = find_exact_duplicates(DATASET_DIR)
        
        # Change dry_run=False to actually delete the files
        remove_duplicates(duplicates, dry_run=True)
