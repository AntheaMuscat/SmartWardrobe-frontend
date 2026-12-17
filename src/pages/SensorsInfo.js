import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Navbar from "../components/Navbar";
import PageHeader from "../components/PageHeader";
import { colors } from "../styles/theme";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { PI_URL, DEMO_MODE } from "../config";


export default function SensorsInfo() {
   const [logs, setLogs] = useState([]);
   const [loading, setLoading] = useState(true);

   const fetchSensorLogs = async () => {
      try {
         const res = await fetch(`${PI_URL}/sensor-logs`);
         const data = await res.json();
         setLogs(data.logs || []);
         setLoading(false);
      } catch (err) {
         console.error(err);
         toast.error("Failed to fetch sensor logs");
         setLoading(false);
      }
   };

   useEffect(() => {
      fetchSensorLogs();
      const interval = setInterval(fetchSensorLogs, 10000);
      return () => clearInterval(interval);
   }, []);

   const latest = logs[0];
   const time = (ts) => new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
   const day = (ts) => new Date(ts).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
   const ledSwatch = (log) => (
      <span className="d-inline-flex align-items-center gap-2">
         <span
            aria-hidden="true"
            style={{
               width: 14,
               height: 14,
               borderRadius: "50%",
               background: log.led_color ? `rgb(${log.led_color.join(",")})` : "#ddd",
               border: "1px solid rgba(51,38,74,0.15)",
            }}
         />
         {log.led_brightness != null ? `${Math.round(log.led_brightness * 100)}%` : "—"}
      </span>
   );

   return (
      <>
         <Navbar />
         <main className="sw-page">
            <div className="sw-page-inner">
               <PageHeader
                  title="Sensors"
                  intro={
                     DEMO_MODE
                        ? "Simulated readings from the wardrobe's DHT sensor, motion sensor and LED strip. Updates every 10 seconds."
                        : "Live readings from the wardrobe's DHT sensor, motion sensor and LED strip. Updates every 10 seconds."
                  }
               />

               {loading ? (
                  <p style={{ color: colors.textMuted }}>Loading sensor readings…</p>
               ) : logs.length === 0 ? (
                  <div className="sw-card p-4">No readings yet. Check that the Raspberry Pi is running.</div>
               ) : (
                  <>
                     <div className="row g-3 mb-4">
                        {[
                           ["Temperature", `${latest.temperature ?? "—"}°C`, "#FDEEF4"],
                           ["Humidity", `${latest.humidity ?? "—"}%`, "#E9F7F1"],
                           ["Motion", latest.motion_detected ? "Detected" : "None", "#FFF6DD"],
                           ["Light", ledSwatch(latest), "#F1EBFC"],
                        ].map(([label, value, bg]) => (
                           <div key={label} className="col-6 col-lg-3">
                              <motion.div
                                 className="sw-card h-100"
                                 style={{ padding: "18px 20px", background: bg }}
                                 initial={{ opacity: 0, y: 10 }}
                                 animate={{ opacity: 1, y: 0 }}
                              >
                                 <div style={{ color: colors.textMuted, fontWeight: 600, fontSize: "0.9rem" }}>{label}</div>
                                 <div className="sw-display" style={{ fontSize: "1.9rem", color: colors.textMain }}>
                                    {value}
                                 </div>
                              </motion.div>
                           </div>
                        ))}
                     </div>

                     <section className="sw-card" style={{ padding: "8px 8px 4px", overflowX: "auto" }}>
                        <h2 className="sw-section-title" style={{ margin: "14px 16px 6px" }}>
                           Recent readings
                        </h2>
                        <table className="table mb-0 align-middle" style={{ minWidth: 520 }}>
                           <thead>
                              <tr style={{ color: colors.textMuted, fontSize: "0.88rem" }}>
                                 <th scope="col" style={{ fontWeight: 600 }}>Time</th>
                                 <th scope="col" style={{ fontWeight: 600 }}>Temperature</th>
                                 <th scope="col" style={{ fontWeight: 600 }}>Humidity</th>
                                 <th scope="col" style={{ fontWeight: 600 }}>Motion</th>
                                 <th scope="col" style={{ fontWeight: 600 }}>Light</th>
                              </tr>
                           </thead>
                           <tbody>
                              {logs.map((log, idx) => (
                                 <tr key={idx}>
                                    <td>
                                       <strong>{time(log.timestamp)}</strong>{" "}
                                       <span style={{ color: colors.textMuted }}>{day(log.timestamp)}</span>
                                    </td>
                                    <td>{log.temperature ?? "—"}°C</td>
                                    <td>{log.humidity ?? "—"}%</td>
                                    <td>
                                       <span
                                          style={{
                                             borderRadius: 999,
                                             padding: "2px 10px",
                                             fontSize: "0.85rem",
                                             fontWeight: 700,
                                             background: log.motion_detected ? "#FFE3A3" : "#F3EFF7",
                                             color: log.motion_detected ? "#7A5300" : colors.textMuted,
                                          }}
                                       >
                                          {log.motion_detected ? "Detected" : "None"}
                                       </span>
                                    </td>
                                    <td>{ledSwatch(log)}</td>
                                 </tr>
                              ))}
                           </tbody>
                        </table>
                     </section>
                  </>
               )}
            </div>
         </main>
         <ToastContainer position="top-right" autoClose={3000} theme="colored" />
      </>
   );
}
