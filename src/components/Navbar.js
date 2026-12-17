import { Link, useLocation } from "react-router-dom";
import { colors } from "../styles/theme";
import { DEMO_MODE } from "../config";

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
         {DEMO_MODE && (
            <div className="sw-demo-banner" role="status">
               <strong>Demo mode</strong> · Sample wardrobe data, with the Raspberry Pi camera, LED and
               sensors simulated
            </div>
         )}
      </header>
   );
}

export default Navbar;
