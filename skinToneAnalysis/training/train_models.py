import os
import sys
# Ensure app modules can be imported
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

import pandas as pd
import xgboost as xgb
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, classification_report
import logging
from app.config.settings import settings
import json

logging.basicConfig(level=logging.INFO)
log = logging.getLogger(__name__)

def train_and_evaluate(df: pd.DataFrame, target_col: str, model_save_path: str, classes: list):
    """
    Generic pipeline to train an XGBoost classifier, evaluate it,
    and save the resulting model.
    """
    log.info(f"--- Training Model for {target_col} ---")
    
    # Assuming df contains features and multiple targets. We drop other targets.
    # In a real dataset, you'd specify exact feature columns.
    X = df.drop(columns=["tone_label", "undertone_label", "season_label"], errors='ignore')
    y = df[target_col]

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

    model = xgb.XGBClassifier(
        objective='multi:softprob',
        num_class=len(classes),
        eval_metric='mlogloss',
        use_label_encoder=False,
        random_state=42
    )

    model.fit(X_train, y_train, eval_set=[(X_test, y_test)], verbose=False)

    # Evaluation
    preds = model.predict(X_test)
    
    acc = accuracy_score(y_test, preds)
    prec = precision_score(y_test, preds, average='weighted')
    rec = recall_score(y_test, preds, average='weighted')
    f1 = f1_score(y_test, preds, average='weighted')
    
    log.info(f"Accuracy: {acc:.4f}, Precision: {prec:.4f}, Recall: {rec:.4f}, F1: {f1:.4f}")
    log.info("\n" + classification_report(y_test, preds, target_names=classes))

    # Save Model
    os.makedirs(os.path.dirname(model_save_path), exist_ok=True)
    model.save_model(model_save_path)
    log.info(f"Model saved to {model_save_path}\n")
    
    return {
        "accuracy": acc,
        "precision": prec,
        "recall": rec,
        "f1": f1
    }

def main():
    # Placeholder for loading actual extracted dataset features
    # df = pd.read_csv("datasets/extracted_features.csv")
    
    # For demonstration of the pipeline logic, we would run:
    # train_and_evaluate(df, "tone_label", settings.XGB_TONE_MODEL_PATH, [...classes...])
    # train_and_evaluate(df, "undertone_label", settings.XGB_UNDERTONE_MODEL_PATH, [...classes...])
    # train_and_evaluate(df, "season_label", settings.XGB_SEASON_MODEL_PATH, [...classes...])
    log.info("Training pipeline script is ready. Awaiting dataset feature extraction to execute.")

if __name__ == "__main__":
    main()
