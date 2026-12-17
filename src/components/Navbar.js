import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { colors } from "../styles/theme";
import { PI_DEMO, API_DEMO } from "../config";

const links = [
   { path: "/", label: "Home", icon: "🏠" },
   { path: "/wardrobe", label: "Wardrobe", icon: "👕" },
   { path: "/outfits", label: "Outfits", icon: "✨" },
   { path: "/add", label: "Add Clothes", icon: "📸" },
   { path: "/calendar", label: "Calendar", icon: "📅" },
   { path: "/chatbot", label: "Chatbot", icon: "💬" },
   { path: "/analytics", label: "Analytics", icon: "📊" },
   { path: "/sensors", label: "Sensors", icon: "📡" },
];

function Navbar() {
   const location = useLocation();
   const [backendDown, setBackendDown] = useState(() => !!window.__swBackendFallback);

   useEffect(() => {
      const onFallback = () => setBackendDown(true);
      window.addEventListener("sw-backend-fallback", onFallback);
      return () => window.removeEventListener("sw-backend-fallback", onFallback);
   }, []);

   const usingSampleData = API_DEMO || backendDown;

   return (
      <header className="sw-header">
         <nav className="sw-nav" style={{ backgroundColor: colors.primary }} aria-label="Main">
            <Link to="/" className="sw-brand">
               <span aria-hidden="true">🧥</span> Smart Wardrobe
            </Link>
            <div className="sw-links">
               {links.map((link) => {
                  const active = location.pathname === link.path;
                  return (
                     <Link
                        key={link.path}
                        to={link.path}
                        className={`sw-link${active ? " sw-link-active" : ""}`}
                        aria-current={active ? "page" : undefined}
                     >
                        <span aria-hidden="true" className="sw-link-icon">{link.icon}</span>
                        {link.label}
                     </Link>
                  );
               })}
            </div>
         </nav>
         {(PI_DEMO || usingSampleData) && (
            <div className="sw-demo-banner" role="status">
               <strong>Demo mode</strong>
               {PI_DEMO && " · Raspberry Pi camera, LED and sensors are simulated"}
               {usingSampleData && " · Showing a sample wardrobe because the backend is unavailable"}
            </div>
         )}
      </header>
   );
}

export default Navbar;
