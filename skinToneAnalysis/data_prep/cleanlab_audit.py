import os
import torch
import numpy as np
import logging
from cleanlab.filter import find_label_issues
# Note: You will need to install cleanlab: pip install cleanlab

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
log = logging.getLogger(__name__)

def audit_labels(labels_file: str, probabilities_file: str):
    """
    Audits dataset labels using Cleanlab to find mislabeled images.
    
    Args:
        labels_file: Path to a numpy file (.npy) containing true integer labels (0, 1, 2, 3)
        probabilities_file: Path to a numpy file (.npy) containing predicted probabilities from cross-validation
    """
    if not os.path.exists(labels_file) or not os.path.exists(probabilities_file):
        log.error("Labels or Probabilities file not found. You must generate these first by running inference.")
        return

    log.info("Loading labels and predicted probabilities...")
    labels = np.load(labels_file)
    pred_probs = np.load(probabilities_file)
    
    log.info("Running Cleanlab to find label issues...")
    # Find label issues
    issues_indices = find_label_issues(
        labels=labels,
        pred_probs=pred_probs,
        return_indices_ranked_by='self_confidence'
    )
    
    log.info(f"Found {len(issues_indices)} potential label errors.")
    
    # In a real scenario, you would map these indices back to the image file paths
    # and save them to a CSV for manual review.
    output_csv = os.path.join(os.path.dirname(labels_file), 'label_issues_to_review.csv')
    
    with open(output_csv, 'w') as f:
        f.write("Dataset_Index\n")
        for idx in issues_indices:
            f.write(f"{idx}\n")
            
    log.info(f"Saved indices of problematic labels to {output_csv}. Please review these manually.")

if __name__ == '__main__':
    # To use this script, you must first train a model (even a simple one) using K-Fold Cross Validation
    # to generate out-of-sample predicted probabilities for your entire training set.
    # Save the true labels and predicted probabilities as .npy files, then run this script.
    
    data_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'outputs'))
    labels_path = os.path.join(data_dir, 'train_labels.npy')
    probs_path = os.path.join(data_dir, 'train_pred_probs.npy')
    
    # audit_labels(labels_path, probs_path)
    log.info("Script is ready. Uncomment audit_labels() once you have generated the .npy files.")
