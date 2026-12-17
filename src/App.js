import { HashRouter, Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home";
import Wardrobe from "./pages/Wardrobe";
import Outfits from "./pages/Outfits";
import AddClothes from "./pages/AddClothes";
import CalendarPage from "./pages/CalendarPage";
import Chatbot from "./pages/Chatbot";
import Analytics from "./pages/Analytics";
import SensorsInfo from "./pages/SensorsInfo";
import "./App.css";

// HashRouter keeps every page working on static hosting (such as GitHub Pages),
// where the server can't redirect deep links like /wardrobe back to index.html.
function App() {
   return (
      <HashRouter>
         <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/wardrobe" element={<Wardrobe />} />
            <Route path="/outfits" element={<Outfits />} />
            <Route path="/otifits" element={<Navigate to="/outfits" replace />} />
            <Route path="/add" element={<AddClothes />} />
            <Route path="/calendar" element={<CalendarPage />} />
            <Route path="/chatbot" element={<Chatbot />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/sensors" element={<SensorsInfo />} />
            <Route path="*" element={<Navigate to="/" replace />} />
         </Routes>
      </HashRouter>
   );
}

export default App;
