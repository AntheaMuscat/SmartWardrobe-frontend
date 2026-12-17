import { useEffect, useState } from "react";
import { Bar, Pie } from "react-chartjs-2";
import {
   Chart as ChartJS,
   BarElement,
   CategoryScale,
   LinearScale,
   ArcElement,
   Tooltip,
   Legend,
   BarController,
   PieController,
} from "chart.js";
import { motion } from "framer-motion";
import Navbar from "../components/Navbar";
import PageHeader from "../components/PageHeader";
import { colors } from "../styles/theme";
import { API_URL } from "../config";

ChartJS.register(
   CategoryScale,
   LinearScale,
   BarElement,
   ArcElement,
   Tooltip,
   Legend,
   BarController,
   PieController
);
ChartJS.defaults.font.family = '"Nunito Sans", system-ui, sans-serif';
ChartJS.defaults.color = "#7B6F8C";

function Analytics() {
   const [data, setData] = useState(null);
   const [error, setError] = useState(null);

   useEffect(() => {
      fetch(`${API_URL}/analytics`, {
         credentials: "include",
      })
         .then((res) => {
            if (res.status === 401)
               throw new Error("Connect Google Calendar on the Calendar page to see your outfit analytics");
            if (!res.ok) throw new Error(`Status ${res.status}`);
            return res.json();
         })
         .then(setData)
         .catch((err) => setError(err.message));
   }, []);

   if (error || !data) {
      return (
         <>
            <Navbar />
            <main className="sw-page">
               <div className="sw-page-inner">
                  <PageHeader title="Analytics" intro="What you wear most, based on the outfits in your calendar." />
                  <div className="sw-card p-4" style={{ color: error ? colors.textMain : colors.textMuted }}>
                     {error ? `${error}.` : "Loading analytics…"}
                  </div>
               </div>
            </main>
         </>
      );
   }

   const mostWorn = data.most_worn || [];
   const favorites = data.favorites || [];

   // normalize mostWorn to array of objects: {name, count, image_url}
   const normalizedMostWorn = mostWorn.map((it) => {
      if (Array.isArray(it)) {
         return { name: it[0], count: it[1], image_url: null };
      }
      return { name: it.name ?? it[0], count: it.count ?? it[1], image_url: it.image_url ?? null };
   });

   // Brand palette for the charts (repeats if there are more items than colours)
   const PALETTE = ["#6C4AB6", "#F28DB2", "#7FCBB0", "#F5C35B", "#9C86D9", "#F6A88A", "#6FB3D9"];
   const generatePalette = (n) => Array.from({ length: Math.max(n, 0) }, (_, i) => PALETTE[i % PALETTE.length]);

   const barBackgrounds = generatePalette(normalizedMostWorn.length);
   const pieBackgrounds = generatePalette(favorites.length || 3);

   const mostWornChart = {
      labels: normalizedMostWorn.map((m) => m.name),
      datasets: [
         {
            label: "Times Worn",
            data: normalizedMostWorn.map((m) => m.count),
            backgroundColor: barBackgrounds,
            borderColor: barBackgrounds,
            borderWidth: 1,
            borderRadius: 10,
         },
      ],
   };

   const favoritesPie = {
      labels: favorites.map(([style]) =>
         style ? style.charAt(0).toUpperCase() + style.slice(1) : ""
      ),
      datasets: [
         {
            data: favorites.map(([, count]) => count),
            backgroundColor: pieBackgrounds,
            hoverOffset: 6,
         },
      ],
   };

   return (
      <>
         <Navbar />

         <main className="sw-page">
            <div className="sw-page-inner">
               <PageHeader title="Analytics" intro="What you wear most, based on the outfits in your calendar." />

               <div className="row g-4">
                  {/* Most Worn */}
                  <motion.div
                     className="col-lg-6"
                     initial={{ opacity: 0, y: 40 }}
                     animate={{ opacity: 1, y: 0 }}
                     transition={{ delay: 0.1 }}
                  >
                     <div
                        style={{
                           background: "white",
                           border: `1px solid ${colors.border}`,
                           borderRadius: "22px",
                           padding: "1.75rem",
                           boxShadow: "0 10px 30px rgba(91, 56, 140, 0.10)",
                           height: "100%",
                        }}
                     >
                        <h2 className="sw-section-title">Most worn</h2>

                        <Bar
                           data={mostWornChart}
                           options={{
                              responsive: true,
                              plugins: {
                                 legend: { display: false },
                              },
                           }}
                        />

                        <div style={{ display: "flex", gap: "1rem", marginTop: "1rem", alignItems: "center", flexWrap: "wrap" }}>
                           {normalizedMostWorn.map((item) => (
                              <div key={item.name} style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                                 {item.image_url ? (
                                    <img src={item.image_url} alt={item.name} style={{ width: 56, height: 56, objectFit: "cover", borderRadius: 8, border: "1px solid #eee" }} />
                                 ) : (
                                    <div style={{ width: 56, height: 56, background: "#f3f4f6", borderRadius: 8 }} />
                                 )}
                                 <div style={{ fontSize: "0.9rem" }}>
                                    <div style={{ fontWeight: 600, color: colors.primary }}>{item.name}</div>
                                    <div style={{ color: "#777" }}>{item.count}×</div>
                                 </div>
                              </div>
                           ))}
                        </div>

                        <p
                           className="mt-3"
                           style={{ color: "#777", fontSize: "0.9rem" }}
                        >
                           Total outfit events: <strong>{data.total_outfit_events ?? 0}</strong>
                        </p>
                     </div>
                  </motion.div>

                  <motion.div
                     className="col-lg-6"
                     initial={{ opacity: 0, y: 40 }}
                     animate={{ opacity: 1, y: 0 }}
                     transition={{ delay: 0.2 }}
                  >
                     <div
                        style={{
                           background: "white",
                           border: `1px solid ${colors.border}`,
                           borderRadius: "22px",
                           padding: "1.75rem",
                           boxShadow: "0 10px 30px rgba(91, 56, 140, 0.10)",
                           height: "100%",
                        }}
                     >
                        <h2 className="sw-section-title">Favourite styles</h2>

                        <Pie
                           data={favoritesPie}
                           options={{
                              responsive: true,
                              plugins: {
                                 legend: {
                                    position: "bottom",
                                 },
                              },
                           }}
                        />
                     </div>
                  </motion.div>
               </div>
            </div>
         </main>
      </>
   );
}

export default Analytics;
