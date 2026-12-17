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

The app uses the real backend and database for the wardrobe, outfits, analytics, calendar and chatbot. The **Raspberry Pi is simulated**, so the camera feed, capture, LED control and sensor readings all work without the hardware. A banner under the navigation bar shows what is simulated. If the backend can't be reached, the app falls back to a sample wardrobe so every page still works.

Options for a `.env.local` file in this folder:

```
REACT_APP_PI_DEMO=false                      # use the real Raspberry Pi
REACT_APP_PI_URL=http://<your-pi-ip>:8000    # Raspberry Pi address
REACT_APP_API_URL=https://<your-backend-url> # backend address
REACT_APP_API_DEMO=true                      # always use sample data instead of the backend
```

## Running it

```bash
npm install
npm start        # development server at http://localhost:3000
npm run build    # production build in /build, ready for static hosting
```

The app uses hash-based URLs (such as `/#/wardrobe`) and relative asset paths, so the build works on static hosting such as GitHub Pages under any path.
