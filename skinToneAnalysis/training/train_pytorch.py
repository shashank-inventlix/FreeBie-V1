import os
import sys
import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import DataLoader
import copy
import logging
import timm
import json
from sklearn.metrics import confusion_matrix, precision_score, recall_score, f1_score
import numpy as np
from collections import Counter
import torchvision.transforms as transforms
import torchvision.datasets as datasets
from transformers import get_cosine_schedule_with_warmup
from tqdm import tqdm

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
log = logging.getLogger(__name__)

def get_transforms():
    """
    Safe augmentation pipeline: No Hue shifts, spatial augmentations only.
    """
    train_transform = transforms.Compose([
        transforms.RandomHorizontalFlip(p=0.5),
        transforms.RandomAffine(degrees=15, translate=(0.05, 0.05), scale=(0.9, 1.1)),
        transforms.GaussianBlur(kernel_size=3),
        transforms.ColorJitter(brightness=0.1, contrast=0.1),
        transforms.Resize((224, 224)),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
    ])

    valid_transform = transforms.Compose([
        transforms.Resize((224, 224)),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
    ])
    
    return train_transform, valid_transform

def verify_datasets(image_datasets, output_dir):
    """
    Computes per-class counts and percentages for train, valid, and test sets.
    Prints a distribution table and generates a dataset_report.json.
    Warns if class distribution differs by > 2% across splits.
    """
    log.info("Verifying dataset distribution boundaries...")
    
    report = {
        'split_sizes': {},
        'class_distribution': {},
        'warnings': []
    }
    
    # Store global stats
    for split in ['train', 'valid', 'test']:
        report['split_sizes'][split] = len(image_datasets[split])
        
    class_names = image_datasets['train'].classes
    
    # Get target lists from datasets
    
    targets = {split: [s[1] for s in image_datasets[split].samples] for split in ['train', 'valid', 'test']}
    
    counts = {
        'train': Counter(targets['train']),
        'valid': Counter(targets['valid']),
        'test':  Counter(targets['test'])
    }
    
    log.info(f"--- Safe Dataset Distribution Report ---")
    log.info(f"{'Class Name':<15} | {'Train':<10} | {'Valid':<10} | {'Test':<10} | {'Train %':<8} | {'Valid %':<8} | {'Test %':<8}")
    log.info("-" * 85)
    
    for idx, cls in enumerate(class_names):
        tr_c = counts['train'].get(idx, 0)
        vl_c = counts['valid'].get(idx, 0)
        ts_c = counts['test'].get(idx, 0)
        
        tr_p = (tr_c / report['split_sizes']['train'] * 100) if report['split_sizes']['train'] > 0 else 0
        vl_p = (vl_c / report['split_sizes']['valid'] * 100) if report['split_sizes']['valid'] > 0 else 0
        ts_p = (ts_c / report['split_sizes']['test'] * 100) if report['split_sizes']['test'] > 0 else 0
        
        variance = max([tr_p, vl_p, ts_p]) - min([tr_p, vl_p, ts_p])
        
        report['class_distribution'][cls] = {
            'train_count': tr_c, 'valid_count': vl_c, 'test_count': ts_c,
            'train_percent': tr_p, 'valid_percent': vl_p, 'test_percent': ts_p,
            'variance_percent': variance
        }
        
        if variance > 2.0:
            warning = f"Imbalance for '{cls}': varies by {variance:.2f}% across splits."
            log.warning(warning)
            report['warnings'].append(warning)
            
        log.info(f"{cls:<15} | {tr_c:<10} | {vl_c:<10} | {ts_c:<10} | {tr_p:<7.2f}% | {vl_p:<7.2f}% | {ts_p:<7.2f}%")
        
    log.info("-" * 85)
    
    report_path = os.path.join(output_dir, 'dataset_report.json')
    with open(report_path, 'w') as f:
        json.dump(report, f, indent=4)
        
    log.info(f"Dataset report saved to {report_path}")

def train_model():
    # Use preprocessed dataset instead of raw dataset
    data_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'datasets_processed'))
    
    if not os.path.exists(data_dir):
        log.error(f"Processed dataset directory {data_dir} not found! Please run data_prep/preprocess_dataset.py first.")
        sys.exit(1)

    train_transform, valid_transform = get_transforms()
    
    # Use standard torchvision ImageFolder to save memory
    image_datasets = {
        'train': datasets.ImageFolder(os.path.join(data_dir, 'train'), train_transform),
        'valid': datasets.ImageFolder(os.path.join(data_dir, 'valid'), valid_transform),
        'test': datasets.ImageFolder(os.path.join(data_dir, 'test'), valid_transform)
    }
    
    output_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'outputs', 'models'))
    os.makedirs(output_dir, exist_ok=True)
    
    # Run Dataset Verification
    verify_datasets(image_datasets, output_dir)
    
    dataloaders = {x: DataLoader(image_datasets[x], batch_size=16, shuffle=(x == 'train'), num_workers=0, pin_memory=True)
                   for x in ['train', 'valid', 'test']}
    
    dataset_sizes = {x: len(image_datasets[x]) for x in ['train', 'valid', 'test']}
    class_names = image_datasets['train'].classes

    device = torch.device("cuda:0" if torch.cuda.is_available() else "cpu")
    log.info(f"Using device: {device}")
    log.info(f"Classes found: {class_names}")

    if dataset_sizes['train'] == 0:
        log.error("Training dataset is empty.")
        sys.exit(1)

    # Architectural Upgrade: ConvNeXt-Tiny or EfficientNet-B0
    # Drop_rate adds heavy regularization to prevent overfitting on 35k images
    model = timm.create_model('convnext_tiny', pretrained=True, num_classes=len(class_names), drop_rate=0.4)
    model = model.to(device)

    # Label Smoothing Cross Entropy (Prevents overconfidence on borderline skin tones)
    criterion = nn.CrossEntropyLoss(label_smoothing=0.1)
    
    # AdamW with Weight Decay
    optimizer = optim.AdamW(model.parameters(), lr=1e-3, weight_decay=1e-2)

    num_epochs = 30
    total_steps = len(dataloaders['train']) * num_epochs
    
    # Cosine Annealing with Warmup
    scheduler = get_cosine_schedule_with_warmup(
        optimizer, num_warmup_steps=len(dataloaders['train']) * 3, num_training_steps=total_steps
    )

    output_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'outputs', 'models'))
    os.makedirs(output_dir, exist_ok=True)
    checkpoint_path = os.path.join(output_dir, 'skintone_convnext_checkpoint.pth')
    final_model_path = os.path.join(output_dir, 'skintone_convnext.pth')

    best_acc = 0.0
    start_epoch = 0

    if os.path.exists(checkpoint_path):
        log.info(f"Resuming from {checkpoint_path}")
        checkpoint = torch.load(checkpoint_path, map_location=device)
        model.load_state_dict(checkpoint['model_state_dict'])
        optimizer.load_state_dict(checkpoint['optimizer_state_dict'])
        scheduler.load_state_dict(checkpoint['scheduler_state_dict'])
        start_epoch = checkpoint['epoch'] + 1
        best_acc = checkpoint['best_acc']

    best_model_wts = copy.deepcopy(model.state_dict())

    log.info("Starting training loop...")
    for epoch in range(start_epoch, num_epochs):
        log.info(f'Epoch {epoch+1}/{num_epochs}')
        log.info('-' * 10)

        for phase in ['train', 'valid']:
            if phase == 'train':
                model.train()
            else:
                model.eval()

            running_loss = 0.0
            running_corrects = 0

            # Wrap dataloader in tqdm for a progress bar
            for inputs, labels in tqdm(dataloaders[phase], desc=phase, leave=False):
                inputs = inputs.to(device)
                labels = labels.to(device)

                optimizer.zero_grad()

                with torch.set_grad_enabled(phase == 'train'):
                    outputs = model(inputs)
                    _, preds = torch.max(outputs, 1)
                    loss = criterion(outputs, labels)

                    if phase == 'train':
                        loss.backward()
                        # Gradient Clipping (Prevents exploding gradients)
                        torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)
                        optimizer.step()
                        scheduler.step()

                running_loss += loss.item() * inputs.size(0)
                running_corrects += torch.sum(preds == labels.data)

            epoch_loss = running_loss / dataset_sizes[phase]
            epoch_acc = running_corrects.double() / dataset_sizes[phase]

            log.info(f'{phase} Loss: {epoch_loss:.4f} Acc: {epoch_acc:.4f}')

            if phase == 'valid' and epoch_acc > best_acc:
                best_acc = epoch_acc
                best_model_wts = copy.deepcopy(model.state_dict())

        torch.save({
            'epoch': epoch,
            'model_state_dict': model.state_dict(),
            'optimizer_state_dict': optimizer.state_dict(),
            'scheduler_state_dict': scheduler.state_dict(),
            'best_acc': best_acc,
        }, checkpoint_path)

    log.info(f'Best val Acc: {best_acc:4f}')
    
    # Save Final Best Model
    model.load_state_dict(best_model_wts)
    torch.save(model.state_dict(), final_model_path)
    log.info('Done!')

if __name__ == '__main__':
    train_model()
