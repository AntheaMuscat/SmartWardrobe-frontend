// Central place for backend addresses and demo mode.
//
// Demo mode (the default) runs the whole app on sample data in the browser:
// the Raspberry Pi (camera, LED, DHT sensor) and the wardrobe backend are
// simulated, so the app works anywhere without the hardware.
//
// To use the real Raspberry Pi and backend, create a `.env.local` file with:
//   REACT_APP_DEMO=false
//   REACT_APP_PI_URL=http://<your-pi-ip>:8000          (optional)
//   REACT_APP_API_URL=https://<your-backend-url>        (optional)

export const API_URL =
   process.env.REACT_APP_API_URL || "https://antheamuscat-smart-wardrobe-backend.hf.space";

export const PI_URL = process.env.REACT_APP_PI_URL || "http://172.20.206.140:8000";

export const DEMO_MODE = process.env.REACT_APP_DEMO !== "false";
