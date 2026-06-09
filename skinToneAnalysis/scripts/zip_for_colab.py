import os
import zipfile
import logging
from pathlib import Path

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(message)s')
log = logging.getLogger(__name__)

def create_colab_zip():
    base_dir = Path(__file__).resolve().parent.parent
    zip_path = base_dir.parent / 'skinToneAnalysis.zip'
    
    # Folders and files to exclude from the zip to save massive amounts of space and time
    exclude_dirs = {'.venv', 'outputs', '__pycache__', '.pytest_cache', '.git'}
    exclude_exts = {'.pyc', '.pth', '.pt'}
    
    log.info(f"Starting compression. This may take a few minutes depending on dataset size...")
    log.info(f"Creating zip at: {zip_path}")
    
    file_count = 0
    with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as zipf:
        for root, dirs, files in os.walk(base_dir):
            # Modify dirs in-place to skip excluded directories entirely
            dirs[:] = [d for d in dirs if d not in exclude_dirs]
            
            for file in files:
                if any(file.endswith(ext) for ext in exclude_exts):
                    continue
                    
                file_path = Path(root) / file
                arcname = file_path.relative_to(base_dir.parent)
                
                zipf.write(file_path, arcname)
                file_count += 1
                
                if file_count % 5000 == 0:
                    log.info(f"Zipped {file_count} files...")
                    
    log.info(f"Success! Zipped {file_count} files into {zip_path}")
    log.info("You can now upload this file to Google Drive.")

if __name__ == '__main__':
    create_colab_zip()
