// Central place for backend addresses and demo settings.
//
// By default the app uses the real wardrobe backend (database, outfits,
// analytics, calendar, chatbot) and simulates only the Raspberry Pi (camera,
// LED and DHT sensor), so it works without the hardware.
// If the backend can't be reached, the app falls back to sample data.
//
// Options for a `.env.local` file:
//   REACT_APP_PI_DEMO=false                         use the real Raspberry Pi
//   REACT_APP_PI_URL=http://<your-pi-ip>:8000       Raspberry Pi address
//   REACT_APP_API_URL=https://<your-backend-url>    backend address
//   REACT_APP_API_DEMO=true                         always use sample data instead of the backend

export const API_URL =
   process.env.REACT_APP_API_URL || "https://antheamuscat-smart-wardrobe-backend.hf.space";

export const PI_URL = process.env.REACT_APP_PI_URL || "http://172.20.206.140:8000";

// Simulate the Raspberry Pi (on unless REACT_APP_PI_DEMO=false).
export const PI_DEMO = process.env.REACT_APP_PI_DEMO !== "false";

// Replace the backend with sample data (off unless REACT_APP_API_DEMO=true).
export const API_DEMO = process.env.REACT_APP_API_DEMO === "true";

// Kept for the pages: true when the Raspberry Pi is simulated.
export const DEMO_MODE = PI_DEMO;
