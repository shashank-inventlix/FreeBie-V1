# AI Voice Assistant

This microservice handles voice-to-voice and text-to-speech features for the FreeBie platform, utilizing Sarvam AI or similar TTS/STT services.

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
   Copy `.env.example` to `.env` and configure your API keys (e.g., Sarvam AI).

## Running
Currently structured as scripts/modules, but can be executed via the main entrypoint.
```bash
python main.py
```
