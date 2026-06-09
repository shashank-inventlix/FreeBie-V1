# AI Measurement System

This Python microservice provides computer vision-based body measurement estimation. It exposes a FastAPI backend designed to process images or data from the main Node.js API to calculate body metrics for outfit fitting.

## Setup

1. **Python Environment:** Requires Python 3.10+.
2. **Virtual Environment:**
   ```bash
   python -m venv .venv
   source .venv/bin/activate  # Mac/Linux
   .venv\Scripts\activate     # Windows
   ```
3. **Install Dependencies:**
   ```bash
   pip install -r requirements.txt
   ```
4. **Environment Variables:**
   Copy `.env.example` to `.env`.

## Running the Server
```bash
uvicorn main:app --host 0.0.0.0 --port 8001 --reload
```
The server will run on port `8001`. The main Node.js backend communicates directly with this port.
