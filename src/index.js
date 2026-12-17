import ReactDOM from "react-dom/client";
import "bootstrap/dist/css/bootstrap.min.css";
import "./index.css";
import App from "./App";
import { DEMO_MODE } from "./config";
import { installMockServer } from "./demo/mockServer";

// In demo mode, backend and Raspberry Pi requests are answered with sample data.
if (DEMO_MODE) installMockServer();

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
