# Contributing to FreeBie AI Fashion Stylist

First off, thank you for considering contributing to FreeBie! It's people like you that make FreeBie such a great platform.

## How to Set Up Your Local Environment

FreeBie is composed of 4 main services. To run the full application locally, you will need to start all of them.

### Prerequisites
- Node.js (v18+)
- Python (v3.10+)
- MongoDB Atlas account (or local MongoDB)
- Expo Go (for mobile testing)

### 1. Backend API (Node.js & Express)
The backend handles authentication, wardrobe management, and database connections.
1. Navigate to the \`backend\` folder.
2. Run \`npm install\`.
3. Copy \`.env.example\` to \`.env\` and fill in your API keys (MongoDB, Gemini, Cloudinary, etc.).
4. Run \`npm run dev\` to start the server on port 5000.

### 2. Frontend App (React Native & Expo)
The mobile application interface.
1. Navigate to the \`frontend\` folder.
2. Run \`npm install\`.
3. Copy \`.env.example\` to \`.env\` and fill in the EXPO variables.
4. Run \`npx expo start -c\` to launch the bundler.

### 3. AI Measurement System (Python FastAPI)
The Python microservice that handles user body measurements.
1. Navigate to the \`aiMeasurementSystem\` folder.
2. Create a virtual environment: \`python -m venv .venv\`
3. Activate it: \`source .venv/Scripts/activate\` (Windows) or \`source .venv/bin/activate\` (Mac/Linux).
4. Run \`pip install -r requirements.txt\`.
5. Copy \`.env.example\` to \`.env\`.
6. Run \`uvicorn main:app --host 0.0.0.0 --port 8001 --reload\`.

### 4. Skin Tone Analysis (Python FastAPI)
The Python microservice for skin tone AI processing.
1. Navigate to the \`skinToneAnalysis\` folder.
2. Create and activate a virtual environment.
3. Run \`pip install -r requirements.txt\`.
4. Copy \`.env.example\` to \`.env\`.
5. Run \`uvicorn main:app --host 0.0.0.0 --port 8000 --reload\`.

## Pull Request Process
1. Fork the repository.
2. Create a feature branch (\`git checkout -b feature/AmazingFeature\`).
3. Commit your changes (\`git commit -m 'Add some AmazingFeature'\`).
4. Push to the branch (\`git push origin feature/AmazingFeature\`).
5. Open a Pull Request.

Please ensure your code follows the existing style, and never commit any \`.env\` files!
