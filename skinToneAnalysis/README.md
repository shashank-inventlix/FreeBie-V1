# Skin Tone Analysis System

A highly scalable, production-ready AI system for Skin Tone, Undertone, and Seasonal Color Analysis using MediaPipe, BiSeNet, and XGBoost.

## Features
- **Face Detection**: Fast and accurate landmark extraction using MediaPipe Face Mesh.
- **Face Parsing**: Precise skin segmentation (ignoring hair, eyes, lips, background) using PyTorch BiSeNet.
- **Image Normalization**: Robust illumination and white-balance correction.
- **Feature Engineering**: Extraction of LAB, HSV, RGB variance, means, and KMeans clustered dominant colors.
- **Machine Learning**: Blazing-fast inference using XGBoost tabular classifiers.
- **Production API**: Async, typed, and structured FastAPI endpoints.

## Directory Structure
- `app/`: Clean Architecture modules (detectors, segmentation, ML wrappers, API).
- `datasets/`: Storage for Monk, Fitzpatrick17k, and custom data.
- `training/` & `notebooks/`: Data science pipelines and XGBoost training code.
- `tests/`: Pytest suite for robust continuous integration.
- `scripts/`: Download and utility scripts.

## Setup Guide

### 1. Create and Activate Virtual Environment
Requires **Python 3.11+**.
```powershell
# Windows
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

### 2. Install Dependencies
```powershell
pip install -r requirements.txt
```

### 3. Environment Configuration
Update the `.env` file at the project root if necessary (default configuration is provided).

### 4. Running the Server
```powershell
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

## Future Integration (React Native)
This system exposes standard REST API endpoints (e.g., `POST /api/v1/analyze`) using `multipart/form-data` for image uploads. It returns strict JSON schemas easily consumable by React Native (`axios` or `fetch`).
