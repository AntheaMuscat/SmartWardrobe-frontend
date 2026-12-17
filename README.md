# Smart Wardrobe 🧥

An IoT wardrobe assistant built with React. A Raspberry Pi camera photographs clothes and adds them to a digital wardrobe, sensors track the wardrobe's temperature, humidity and motion, and the web app suggests outfits based on the weather and your style.

## Features

- **Home:** live Malta weather with a weather-appropriate outfit pick, filtered by style
- **Wardrobe:** every item grouped into tops, bottoms, dresses, outerwear, shoes and accessories; select items to delete them or plan them on the calendar
- **Outfits:** outfit suggestions per style, with recommended shoes and accessories
- **Add Clothes:** Raspberry Pi camera feed and capture, LED colour/brightness control, and temperature and humidity readings
- **Calendar:** plan outfits by day, synced to Google Calendar
- **Chatbot:** "Luna", a style assistant for outfit ideas
- **Analytics:** most-worn items and favourite styles
- **Sensors:** a log of DHT sensor, motion and LED readings

**Tech:** React 18, React Router, Bootstrap, Framer Motion, Chart.js, React Big Calendar. A Python backend serves the wardrobe data and connects to Google Calendar, and a Raspberry Pi runs the camera, LED strip and sensors.

## Demo mode

By default, the app runs in **demo mode**. The backend and the Raspberry Pi are simulated in the browser with a sample wardrobe, so every page works without the hardware. A banner under the navigation bar shows when demo mode is on.

To use the real Raspberry Pi and backend, create a `.env.local` file in this folder:

```
REACT_APP_DEMO=false
REACT_APP_PI_URL=http://<your-pi-ip>:8000
REACT_APP_API_URL=https://<your-backend-url>
```

## Running it

```bash
npm install
npm start        # development server at http://localhost:3000
npm run build    # production build in /build, ready for static hosting
```

The app uses hash-based URLs (such as `/#/wardrobe`) and relative asset paths, so the build works on static hosting such as GitHub Pages under any path.
