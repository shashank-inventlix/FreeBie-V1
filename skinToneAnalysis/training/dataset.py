import os
import cv2
import numpy as np
from torch.utils.data import Dataset
import torchvision.datasets as datasets

class AlbumentationsImageFolder(Dataset):
    """
    Custom Dataset wrapper for PyTorch's ImageFolder to support Albumentations.
    Albumentations expects numpy arrays (cv2), while standard ImageFolder returns PIL Images.
    """
    def __init__(self, root_dir, transform=None):
        self.dataset = datasets.ImageFolder(root_dir)
        self.transform = transform
        self.classes = self.dataset.classes

    def __len__(self):
        return len(self.dataset)

    def __getitem__(self, idx):
        path, label = self.dataset.samples[idx]
        
        # Read image using OpenCV (BGR) and convert to RGB
        image = cv2.imread(path)
        if image is None:
            raise ValueError(f"Failed to read image at {path}")
            
        image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
        
        if self.transform:
            # Albumentations returns a dict
            augmented = self.transform(image=image)
            image = augmented['image']
            
        return image, label
