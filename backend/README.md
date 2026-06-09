# FreeBie Backend API

The backend for FreeBie AI Fashion Stylist. Built with Node.js, Express, and MongoDB.

## Features
- **User Authentication:** Enterprise-grade auth with JWT, OAuth (Google/Facebook), password resets, and role-based access.
- **Wardrobe Management:** CRUD operations for user clothing items, storing images in Cloudinary.
- **AI Classification Layer:** Uses Gemini 1.5 Flash Vision to automatically classify uploaded clothing images (Category, Style, Color, Season).
- **AI Chatbot Service:** Routes chat requests to LLMs (Mistral/Groq) for conversational fashion styling.
- **Microservice Integration:** Acts as the central hub, proxying complex ML requests to the dedicated Python FastAPI microservices (Skin Tone & Measurements).

## Environment Setup
Make a copy of `.env.example` and name it `.env`. You must provide your own API keys for Gemini, Cloudinary, and MongoDB.

## Scripts
- `npm run dev`: Starts the development server using `ts-node-dev`.
- `npm run build`: Compiles TypeScript to the `dist/` directory.
- `npm run start`: Runs the compiled server.

## Folder Structure
- `/src/controllers`: Request handlers.
- `/src/models`: Mongoose database schemas.
- `/src/routes`: API route definitions.
- `/src/services`: Business logic (Cloudinary, Gemini AI, etc.).
