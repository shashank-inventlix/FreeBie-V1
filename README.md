# FreeBie: AI Fashion Stylist & E-Commerce Platform

FreeBie is an open-source, full-stack application that acts as a personal AI fashion stylist while integrating seamlessly with modern e-commerce features. It utilizes advanced computer vision and GenAI to understand user wardrobes, recommend outfits, and provide accurate body measurements and skin tone analysis.

## 🚀 Features

- **Virtual Wardrobe:** Users can upload images of their clothing, and the AI automatically categorizes and tags them (Category, Color, Style, Season).
- **AI Fashion Assistant:** A conversational bot to ask for styling tips and outfit recommendations.
- **Body Measurement AI:** A dedicated Python microservice to estimate body measurements using computer vision.
- **Skin Tone Analysis:** An AI service to determine skin tone from images, providing highly personalized clothing color recommendations.
- **E-Commerce Hub:** Browse stores, add items to cart, and manage profile settings in a beautiful React Native UI.

## 🛠 Architecture

FreeBie is designed as a Microservices-based platform to handle specialized AI workloads cleanly.

1. **Frontend (`/frontend`)**
   - Built with React Native & Expo.
   - Beautiful, responsive UI with a Bottom Tab Navigator.
2. **Core Backend (`/backend`)**
   - Node.js & Express API.
   - MongoDB database for user data, wardrobe items, and sessions.
   - Cloudinary integration for image hosting.
   - Gemini Vision integration for instant clothing metadata classification.
3. **AI Measurement Service (`/aiMeasurementSystem`)**
   - Python FastAPI server.
   - Dedicated computer vision system for processing body metrics.
4. **Skin Tone Analysis (`/skinToneAnalysis`)**
   - Python FastAPI server.
   - Analyzes user selfies to detect skin undertones.
5. **AI Voice Assistant (`/aiVoiceAssistant`)**
   - Python implementation for Voice-to-Voice AI conversational features.

## 🏃 Getting Started

To run FreeBie locally, you will need to start the respective servers. 
Please read our [CONTRIBUTING.md](CONTRIBUTING.md) for a step-by-step guide on setting up your environment variables and launching each service.

## 🛡 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
