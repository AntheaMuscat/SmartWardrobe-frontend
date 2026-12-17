import ReactDOM from "react-dom/client";
import "bootstrap/dist/css/bootstrap.min.css";
import "./index.css";
import App from "./App";
import { PI_DEMO, API_DEMO } from "./config";
import { installMockServer } from "./demo/mockServer";

// Simulates the Raspberry Pi, and falls back to sample data if the backend is down.
installMockServer({ piDemo: PI_DEMO, apiDemo: API_DEMO });

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
