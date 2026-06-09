# FreeBie Frontend App

The mobile application for FreeBie AI Fashion Stylist, built with **React Native** and **Expo**.

## Architecture
- **Framework:** React Native via Expo (using Expo Router for file-based navigation).
- **Styling:** NativeWind (TailwindCSS for React Native).
- **State Management:** Zustand (for global stores like Cart, Auth, etc.).
- **Icons:** Expo Vector Icons (Ionicons, FontAwesome, etc.).

## Setup Instructions

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the Expo server:
   ```bash
   npx expo start -c
   ```

3. **Running on a Device:** 
   - Download the **Expo Go** app on your iOS or Android device.
   - Scan the QR code presented in the terminal.
4. **Running on an Emulator:**
   - Press `a` in the terminal to launch the Android emulator.
   - Press `i` to launch the iOS simulator (Mac only).

## Connecting to Backend
By default, API requests inside `/src/api/axios.ts` or `/src/modules/` point to `http://10.0.2.2:5000` (Android emulator localhost) or your local machine's IP. Ensure the backend server is running simultaneously.
