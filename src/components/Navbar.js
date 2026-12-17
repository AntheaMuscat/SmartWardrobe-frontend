import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { PI_DEMO, API_DEMO } from "../config";

const links = [
   { path: "/", label: "Home" },
   { path: "/wardrobe", label: "Wardrobe" },
   { path: "/outfits", label: "Outfits" },
   { path: "/add", label: "Add clothes" },
   { path: "/calendar", label: "Calendar" },
   { path: "/chatbot", label: "Ask Luna" },
   { path: "/analytics", label: "Analytics" },
   { path: "/sensors", label: "Sensors" },
];

const HangerIcon = () => (
   <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
         d="M12 7.2V6.4c0-.9.5-1.2 1.1-1.6.6-.4 1-1 1-1.8A2.1 2.1 0 0 0 12 1a2.1 2.1 0 0 0-2.1 1.9"
         stroke="#6C4AB6"
         strokeWidth="1.8"
         strokeLinecap="round"
      />
      <path
         d="M12 7.2 2.6 14.6c-.9.7-.4 2.1.7 2.1h17.4c1.1 0 1.6-1.4.7-2.1L12 7.2Z"
         stroke="#6C4AB6"
         strokeWidth="1.8"
         strokeLinejoin="round"
         fill="#FFF"
      />
   </svg>
);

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
         <nav className="sw-nav" aria-label="Main">
            <Link to="/" className="sw-brand">
               <span className="sw-brand-mark">
                  <HangerIcon />
               </span>
               Smart Wardrobe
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
                        {link.label}
                     </Link>
                  );
               })}
            </div>
         </nav>
         {(PI_DEMO || usingSampleData) && (
            <div className="sw-demo-banner" role="status">
               {PI_DEMO && "Portfolio demo: the Raspberry Pi hardware is simulated."}
               {usingSampleData && " The backend is offline, so sample clothes are shown."}
            </div>
         )}
      </header>
   );
}

export default Navbar;
