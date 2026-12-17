import { useEffect, useState } from "react";
import { colors } from "../styles/theme";
import Navbar from "../components/Navbar";
import PageHeader from "../components/PageHeader";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { PI_URL, DEMO_MODE } from "../config";
import { demoCameraFeed } from "../demo/clothingArt";

function AddClothes() {
   const [humidityData, setHumidityData] = useState({});
   const [brightness, setBrightness] = useState(1);
   const [color, setColor] = useState("#ffffff");
   const [message, setMessage] = useState("");


   //Humidity
   useEffect(() => {
      const fetchHumidity = async () => {
         try {
            const res = await fetch(`${PI_URL}/humidity`);
            const data = await res.json();
            setHumidityData(data); 
         } catch (err) {
            console.error(err);
         }
      };

      fetchHumidity();
      const interval = setInterval(fetchHumidity, 30000); // every 30 seconds
      return () => clearInterval(interval);
   }, []);
   
   // Capture Image
   const captureImage = async () => {
      let seconds = 5;
      const toastId = toast.info(`Taking picture in ${seconds}...`, {
         autoClose: false,
      });
      // timer
      const countdown = setInterval(() => {
         seconds--;
         if (seconds > 0) {
            toast.update(toastId, {
               render: `Taking picture in ${seconds}...`,
            });
         } else {
            clearInterval(countdown); // stop timer at 0
         }
      }, 1000);

      try {
         await new Promise((resolve) => setTimeout(resolve, 5000)); // wait 5 seconds
         const res = await fetch(`${PI_URL}/capture`, { method: "POST" }); // trigger pi capture
         const data = await res.json();
         setMessage(`Captured: ${data.file}`);

         toast.update(toastId, {
            render: DEMO_MODE
               ? "Simulated capture complete. With the Raspberry Pi connected, the photo is added to your wardrobe."
               : "Image captured — processing complete! Added to wardrobe.",
            type: "success",
            isLoading: false,
            autoClose: 4000,
         });
      } catch (err) {
         console.error(err);
         clearInterval(countdown);
         toast.update(toastId, {
            render: "Capture failed. Check connection to Raspberry Pi.",
            type: "error",
            isLoading: false,
            autoClose: 5000,
         });
      }
   };

   const setLed = async (newColor = color, newBrightness = brightness) => {
      // Convert hex to RGB BEFORE sending
      const rgb = hexToRgb(newColor || color);
      setColor(newColor || color);
      setBrightness(newBrightness);

      try {
         const response = await fetch(`${PI_URL}/led`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
               color: rgb,  // RGB array [255,0,0]
               brightness: newBrightness
            }),
         });

         if (!response.ok) throw new Error('LED update failed');
         toast.success("LED updated!", { toastId: "led-ok" });
      } catch (err) {
         console.error("LED Error:", err);
         toast.error("Failed to update LED. Check Pi connection.", { toastId: "led-err" });
      }
   };

   const hexToRgb = (hex) => {
      const bigint = parseInt(hex.slice(1), 16); // remove #
      return [
         (bigint >> 16) & 255,  // R
         (bigint >> 8) & 255,   // G
         bigint & 255           // B
      ];
   };

   const panelTitle = { fontSize: "1.15rem", margin: "0 0 12px", color: colors.textMain };

   return (
      <>
         <Navbar />
         <main className="sw-page">
            <div className="sw-page-inner">
               <PageHeader
                  title="Add clothes"
                  intro="Hang a piece in front of the wardrobe camera and capture it. It's photographed, its background removed, and it's sorted into your wardrobe."
               >
                  <button className="sw-btn sw-btn-primary" onClick={captureImage}>
                     Capture clothing
                  </button>
               </PageHeader>

               <div className="row g-4">
                  <div className="col-lg-8">
                     <section className="sw-card" style={{ padding: 14 }} aria-label="Wardrobe camera">
                        <img
                           src={DEMO_MODE ? demoCameraFeed : `${PI_URL}/video_feed`}
                           alt="Live view from the wardrobe camera"
                           style={{
                              width: "100%",
                              aspectRatio: "4 / 3",
                              borderRadius: 16,
                              backgroundColor: "#1B1527",
                              objectFit: "cover",
                              display: "block",
                           }}
                        />
                        {(DEMO_MODE || message) && (
                           <p style={{ margin: "12px 6px 2px", color: colors.textMuted, fontSize: "0.92rem" }}>
                              {message
                                 ? message
                                 : "No Raspberry Pi is connected, so the camera, LED strip and DHT sensor are simulated."}
                           </p>
                        )}
                     </section>
                  </div>

                  <div className="col-lg-4 d-flex flex-column gap-4">
                     <section className="sw-card" style={{ padding: 22 }}>
                        <h2 style={panelTitle}>Inside the wardrobe</h2>
                        <div className="d-flex gap-3">
                           {[
                              ["Temperature", humidityData.temperature, "°C", "#FFF4D9"],
                              ["Humidity", humidityData.humidity, "%", "#E9F7F1"],
                           ].map(([label, value, unit, bg]) => (
                              <div key={label} style={{ flex: 1, background: bg, borderRadius: 16, padding: "12px 14px" }}>
                                 <div style={{ color: colors.textMuted, fontSize: "0.85rem", fontWeight: 600 }}>{label}</div>
                                 <div className="sw-display" style={{ fontSize: "1.8rem", color: colors.textMain }}>
                                    {value ?? "—"}
                                    <span style={{ fontSize: "1rem", marginLeft: 2 }}>{unit}</span>
                                 </div>
                              </div>
                           ))}
                        </div>
                     </section>

                     <section className="sw-card" style={{ padding: 22 }}>
                        <h2 style={panelTitle}>Wardrobe light</h2>
                        <div className="d-flex align-items-center gap-3 mb-3">
                           <div
                              aria-hidden="true"
                              style={{
                                 width: 52,
                                 height: 52,
                                 flexShrink: 0,
                                 borderRadius: "50%",
                                 background: color,
                                 opacity: 0.25 + brightness * 0.75,
                                 boxShadow: `0 0 ${10 + brightness * 26}px ${color}`,
                                 border: "2px solid #E2D6F0",
                                 transition: "all 0.2s ease",
                              }}
                           />
                           <label className="d-flex align-items-center gap-2" style={{ fontWeight: 600, cursor: "pointer" }}>
                              <input
                                 type="color"
                                 value={color}
                                 onChange={(e) => setLed(e.target.value)}
                                 style={{ width: 44, height: 36, border: "none", background: "none", cursor: "pointer" }}
                              />
                              Colour
                           </label>
                        </div>
                        <label htmlFor="led-brightness" style={{ fontWeight: 600, fontSize: "0.92rem" }}>
                           Brightness {Math.round(brightness * 100)}%
                        </label>
                        <input
                           id="led-brightness"
                           type="range"
                           min="0"
                           max="1"
                           step="0.05"
                           value={brightness}
                           onChange={(e) => setLed(color, parseFloat(e.target.value))}
                           style={{ width: "100%" }}
                        />
                     </section>
                  </div>
               </div>
            </div>
         </main>

         <ToastContainer position="top-right" autoClose={3000} newestOnTop={false} closeOnClick pauseOnHover theme="colored" />
      </>
   );
}

export default AddClothes;
