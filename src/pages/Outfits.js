import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { colors } from "../styles/theme";
import Navbar from "../components/Navbar";
import PageHeader from "../components/PageHeader";
import { API_URL } from "../config";

function Outfits() {
   const [outfitSuggestions, setOutfitSuggestions] = useState({});

   useEffect(() => {
      fetchOutfits();
   }, []);

   const fetchOutfits = () => {
      fetch(`${API_URL}/outfits?nocache=${Date.now()}`)
         .then((res) => res.json())
         .then((data) => {
            setOutfitSuggestions(data.outfit_suggestions || {});
         })
         .catch((err) => console.error("Fetch error:", err));
   };

   const capitalizeWords = (text) =>
      text
         ? text
            .toLowerCase()
            .replace(/\b\w/g, (char) => char.toUpperCase())
            .replace(/\s+/g, " ")
         : "";

   return (
      <>
         <Navbar />
         <main className="sw-page">
            <div className="sw-page-inner">
               <PageHeader
                  overlap={false}
                  title="Outfit ideas"
                  intro="Combinations from your wardrobe, grouped by style, with shoes and an accessory to finish the look."
               >
                  <button className="sw-btn sw-btn-primary" onClick={fetchOutfits}>
                     Shuffle outfits
                  </button>
               </PageHeader>

               {Object.entries(outfitSuggestions).map(([style, data], i) => (
                  <motion.div
                     key={style}
                     className="mb-5"
                     initial={{ opacity: 0, y: 16 }}
                     animate={{ opacity: 1, y: 0 }}
                     transition={{ delay: i * 0.06 }}
                  >
                     <h2 className="sw-section-title">{capitalizeWords(style)}</h2>

                     {/* Core Outfits (Top + Bottom or Dress) */}
                     {data.core_outfits?.length > 0 && (
                        <div
                           className="d-grid"
                           style={{ gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "22px" }}
                        >
                           {data.core_outfits.map((pair, index) => {
                              // pair may be legacy array [top, bottom] or new object {items, suggested_shoes, suggested_accessories}
                              const isObject = pair && !Array.isArray(pair) && pair.items;
                              const items = isObject ? pair.items : pair;
                              const shoes = isObject ? (pair.suggested_shoes ? (Array.isArray(pair.suggested_shoes) ? pair.suggested_shoes[0] : pair.suggested_shoe) : pair.suggested_shoe) : null;
                              const accessories = isObject ? (pair.suggested_accessories ? (Array.isArray(pair.suggested_accessories) ? pair.suggested_accessories[0] : pair.suggested_accessory) : pair.suggested_accessory) : null;
                              const pieces = items.filter(Boolean);
                              const extras = [shoes, accessories].filter(Boolean);

                              return (
                                 <article key={index} className="sw-card" style={{ padding: 16 }}>
                                    <div
                                       className="d-flex"
                                       style={{ gap: 10, background: "#FBF7FD", borderRadius: 18, padding: 12 }}
                                    >
                                       {pieces.map((item, j) => (
                                          <img
                                             key={j}
                                             src={item.image_path}
                                             alt={item.type}
                                             style={{ flex: 1, minWidth: 0, height: 200, objectFit: "contain" }}
                                          />
                                       ))}
                                    </div>

                                    <h3 style={{ fontSize: "1.1rem", margin: "14px 4px 2px", color: colors.textMain }}>
                                       {pieces.map((i) => capitalizeWords(i.type)).join(" + ")}
                                    </h3>
                                    <p style={{ color: colors.textMuted, margin: "0 4px", fontSize: "0.92rem" }}>
                                       {pieces.map((i) => capitalizeWords(i.colour)).join(" / ")}
                                    </p>

                                    {extras.length > 0 && (
                                       <div
                                          className="d-flex flex-wrap gap-2"
                                          style={{ borderTop: `1px dashed ${colors.border}`, marginTop: 14, paddingTop: 12 }}
                                       >
                                          {extras.map((x, k) => (
                                             <div
                                                key={k}
                                                className="d-flex align-items-center gap-2"
                                                style={{ background: colors.accent2, borderRadius: 14, padding: "6px 12px 6px 6px" }}
                                                title={k === 0 && shoes ? "Suggested shoes" : "Suggested accessory"}
                                             >
                                                <img
                                                   src={x.image_path}
                                                   alt=""
                                                   style={{ width: 40, height: 40, objectFit: "contain", background: "#fff", borderRadius: 10 }}
                                                />
                                                <span style={{ fontSize: "0.85rem", fontWeight: 700, color: colors.accent1 }}>
                                                   {capitalizeWords(`${x.colour} ${x.type}`)}
                                                </span>
                                             </div>
                                          ))}
                                       </div>
                                    )}
                                 </article>
                              );
                           })}
                        </div>
                     )}

                     {!data.core_outfits?.length && (
                        <p style={{ color: colors.textMuted }}>
                           No {style.toLowerCase()} outfits yet. Add a matching top and bottom, or a dress, to see one here.
                        </p>
                     )}
                  </motion.div>
               ))}
            </div>
         </main>
      </>
   );
}

export default Outfits;
