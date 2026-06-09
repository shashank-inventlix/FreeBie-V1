import os
import shutil
import random
import logging
from pathlib import Path
from tqdm import tqdm

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(message)s')
log = logging.getLogger(__name__)

def split_dataset(source_dir: str, target_dir: str, train_ratio=0.8, valid_ratio=0.1):
    source_path = Path(source_dir)
    target_path = Path(target_dir)
    
    if not source_path.exists():
        log.error(f"Source directory {source_dir} not found!")
        return

    # The classes in data_skintone
    classes = [d.name for d in source_path.iterdir() if d.is_dir()]
    log.info(f"Found classes: {classes}")

    # Create target directories
    for split in ['train', 'valid', 'test']:
        for cls in classes:
            (target_path / split / cls).mkdir(parents=True, exist_ok=True)

    # Distribute files
    for cls in classes:
        cls_dir = source_path / cls
        files = [f for f in cls_dir.iterdir() if f.is_file() and f.suffix.lower() in {'.jpg', '.jpeg', '.png'}]
        
        # Shuffle files
        random.seed(42)
        random.shuffle(files)
        
        total = len(files)
        train_end = int(total * train_ratio)
        valid_end = train_end + int(total * valid_ratio)
        
        train_files = files[:train_end]
        valid_files = files[train_end:valid_end]
        test_files = files[valid_end:]
        
        log.info(f"Class '{cls}': {len(train_files)} Train | {len(valid_files)} Valid | {len(test_files)} Test")
        
        def copy_files(file_list, split_name):
            for f in file_list:
                shutil.copy2(f, target_path / split_name / cls / f.name)
                
        copy_files(train_files, 'train')
        copy_files(valid_files, 'valid')
        copy_files(test_files, 'test')
        
    log.info(f"Successfully split the massive dataset into {target_path}")

if __name__ == '__main__':
    # We are pulling from the 35k dataset folder
    SOURCE = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'datasets', 'data_skintone'))
    
    # We will output to a clean datasets_split folder to avoid mixing with old Roboflow data
    TARGET = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'datasets_split'))
    
    split_dataset(SOURCE, TARGET)
