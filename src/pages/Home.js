import { useEffect, useState, useCallback } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { colors } from "../styles/theme";
import Navbar from "../components/Navbar";
import PageHeader from "../components/PageHeader";
import { API_URL } from "../config";

function Home() {
   const reduceMotion = useReducedMotion();
   const [weatherData, setWeatherData] = useState(null);
   const [allItems, setAllItems] = useState([]);
   const [outfitData, setOutfitData] = useState(null);
   const [selectedStyle, setSelectedStyle] = useState("all");
   const [availableStyles, setAvailableStyles] = useState(["all"]);
   const [greeting, setGreeting] = useState("Hello");

   // Greeting based on time of day
   useEffect(() => {
      const hour = new Date().getHours();
      if (hour < 12) setGreeting("Good morning");
      else if (hour < 18) setGreeting("Good afternoon");
      else setGreeting("Good evening");
   }, []);

   // ────────────────────────────────────────────────────────────────────────────────
   //  Clothing Categories & Helper Functions (moved up to avoid use-before-define)
   // ────────────────────────────────────────────────────────────────────────────────

   const TOP_TYPES = [
      "t-shirt", "long-sleeve t-shirt", "sleeveless tank top", "blouse",
      "button-up shirt", "polo shirt", "v-neck shirt", "crew neck t-shirt",
      "turtleneck", "off-shoulder top", "cropped top", "fitted shirt", "loose hoodie"
   ];

   const OUTERWEAR_TYPES = ["denim jacket", "leather jacket", "cardigan"];

   const BOTTOM_TYPES = [
      "trousers", "jeans", "shorts", "cargo pants", "sweatpants",
      "mini skirt", "midi skirt", "maxi skirt", "pencil skirt", "pleated skirt"
   ];

   const DRESS_TYPES = ["dress", "summer dress", "cocktail dress", "maxi dress", "jumpsuit", "overalls"];

   const TOP_HEAVINESS = {
      "t-shirt": "light", "long-sleeve t-shirt": "medium", "sleeveless tank top": "light",
      "blouse": "light", "button-up shirt": "medium", "polo shirt": "light",
      "v-neck shirt": "light", "crew neck t-shirt": "light", "turtleneck": "heavy",
      "off-shoulder top": "light", "cropped top": "light", "fitted shirt": "medium",
      "loose hoodie": "heavy"
   };

   const OUTERWEAR_HEAVINESS = {
      "denim jacket": "medium", "leather jacket": "medium", "cardigan": "medium"
   };

   const BOTTOM_HEAVINESS = {
      "shorts": "light", "mini skirt": "light", "midi skirt": "light", "maxi skirt": "medium",
      "jeans": "medium", "trousers": "medium", "cargo pants": "medium", "pencil skirt": "medium",
      "pleated skirt": "light", "sweatpants": "heavy"
   };

   const DRESS_HEAVINESS = {
      "dress": "medium", "summer dress": "light", "cocktail dress": "medium", "maxi dress": "medium",
      "jumpsuit": "medium", "overalls": "heavy"
   };

   const COLD_FORBIDDEN = ["cropped top", "sleeveless tank top", "off-shoulder top", "shorts", "mini skirt"];
   const HOT_FORBIDDEN = ["hoodie", "sweater", "turtleneck", "loose hoodie"];

   const normalize = (t) => t?.toLowerCase()?.trim() || "";

   const isTop = (t) => TOP_TYPES.includes(normalize(t));
   const isOuterwear = (t) => OUTERWEAR_TYPES.includes(normalize(t));
   const isBottom = (t) => BOTTOM_TYPES.includes(normalize(t));
   const isDress = (t) => DRESS_TYPES.includes(normalize(t));
   const isRealTop = (t) => isTop(t) && !isOuterwear(t);

   const getHeaviness = (item) => {
      const type = normalize(item?.type);
      return (
         TOP_HEAVINESS[type] ||
         OUTERWEAR_HEAVINESS[type] ||
         BOTTOM_HEAVINESS[type] ||
         DRESS_HEAVINESS[type] ||
         "medium"
      );
   };

   const isItemAppropriate = (item, isCold, isHot) => {
      if (!item?.type) return false;
      const type = normalize(item.type);
      const heaviness = getHeaviness(item);

      if (isCold) {
         if (COLD_FORBIDDEN.includes(type)) return false;
         if (isBottom(type) && heaviness === "light") return false;
         if (isRealTop(type) && heaviness === "light") return false;
      }
      if (isHot) {
         if (HOT_FORBIDDEN.includes(type)) return false;
         if (heaviness === "heavy" && !isOuterwear(type)) return false;
      }
      if (!isCold && !isHot) {
         if (heaviness === "heavy" && !isOuterwear(type)) return false;
      }
      return true;
   };

   const pickRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];

   // ────────────────────────────────────────────────────────────────────────────────
   //  Fetch all outfits (stable reference)
   // ────────────────────────────────────────────────────────────────────────────────
   const fetchAllOutfits = useCallback((weatherCondition) => {
      fetch(`${API_URL}/wardrobe?nocache=${Date.now()}`)
         .then((res) => res.json())
         .then((data) => {
            const outfits = data.outfits || [];

            const flatItems = outfits.flat().filter(Boolean);
            const uniqueMap = new Map();
            flatItems.forEach((item) => {
               const key = item.image_path;
               if (!uniqueMap.has(key)) uniqueMap.set(key, item);
            });
            const uniqueItems = Array.from(uniqueMap.values());

            setAllItems(uniqueItems);

            const styles = new Set(["all"]);
            uniqueItems.forEach((item) => {
               if (item?.style) styles.add(item.style.toLowerCase());
            });
            setAvailableStyles([...styles]);
         })
         .catch((err) => {
            console.error("Outfit fetch error:", err);
            setAllItems([]);
            setAvailableStyles(["all"]);
         });
   }, []);

   // Fetch weather + outfits (now safe order)
   useEffect(() => {
      const apiKey = "152ed82b5242e33c5906ac1fd3372c22";
      const cacheKey = "weatherCache";
      const cacheDuration = 10 * 60 * 1000;

      const cached = localStorage.getItem(cacheKey);
      if (cached) {
         try {
            const parsed = JSON.parse(cached);
            const isFresh = Date.now() - parsed.timestamp < cacheDuration;

            if (isFresh && parsed.data) {
               setWeatherData(parsed.data);
               fetchAllOutfits(parsed.data.condition);
               return;
            }
         } catch (e) {
            console.warn("Invalid weather cache format", e);
            localStorage.removeItem(cacheKey);
         }
      }

      const url = `https://api.openweathermap.org/data/2.5/weather?q=Malta,MT&units=metric&appid=${apiKey}`;
      fetch(url)
         .then((res) => res.json())
         .then((data) => {
            const weatherMain = data.weather[0].main.toLowerCase();
            const temp = data.main.temp;

            let condition = "mild";
            if (weatherMain.includes("rain")) condition = "rainy";
            else if (temp <= 18) condition = "cold";
            else if (temp >= 25) condition = "hot";

            const formatted = {
               location: "Malta 🇲🇹",
               temperature: Math.round(temp),
               feelsLike: Math.round(data.main.feels_like),
               description: data.weather[0].description.replace(/\b\w/g, (c) => c.toUpperCase()),
               humidity: `${data.main.humidity}%`,
               wind: `${Math.round(data.wind.speed * 3.6)} km/h`,
               icon: `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`,
               condition,
            };

            fetch(`${API_URL}/weather-log`, {
               method: "POST",
               headers: { "Content-Type": "application/json" },
               body: JSON.stringify(formatted),
            }).catch((err) => console.warn("Weather log error:", err));

            localStorage.setItem(
               cacheKey,
               JSON.stringify({ data: formatted, timestamp: Date.now() })
            );

            setWeatherData(formatted);
            fetchAllOutfits(formatted.condition);
         })
         .catch((err) => {
            console.error("Weather fetch error:", err);
            const fallback = {
               location: "Malta 🇲🇹",
               temperature: 20,
               feelsLike: 20,
               description: "Partly Cloudy",
               humidity: "60%",
               wind: "10 km/h",
               icon: "https://openweathermap.org/img/wn/02d@2x.png",
               condition: "mild",
            };
            setWeatherData(fallback);
            fetchAllOutfits(fallback.condition);
         });
   }, [fetchAllOutfits]);

   // Pick appropriate outfit (disable exhaustive-deps warning - practical solution)
   const pickWeatherAppropriateOutfit = useCallback((items, weatherCondition) => {
      if (!items || items.length === 0) {
         setOutfitData(null);
         return;
      }

      const temp = weatherData?.temperature ?? 20;
      const isCold = temp <= 18;
      const isHot = temp >= 25;
      const styleLower = selectedStyle.toLowerCase();

      // Filter items by weather appropriateness
      const appropriateItems = items.filter((item) => isItemAppropriate(item, isCold, isHot));

      if (appropriateItems.length === 0) {
         setOutfitData(null);
         return;
      }

      // Dresses
      let dressOutfit = null;
      const dresses = appropriateItems.filter((i) => isDress(i.type));
      if (styleLower === "all") {
         if (dresses.length > 0) dressOutfit = [pickRandom(dresses)];
      } else {
         const styledDresses = dresses.filter((i) => normalize(i.style) === styleLower);
         if (styledDresses.length > 0) dressOutfit = [pickRandom(styledDresses)];
      }

      // Tops + Bottoms
      let baseOutfit = [];
      const realTops = appropriateItems.filter((i) => isRealTop(i.type));
      const bottoms = appropriateItems.filter((i) => isBottom(i.type));

      if (styleLower === "all") {
         if (realTops.length > 0 && bottoms.length > 0) {
            baseOutfit = [pickRandom(realTops), pickRandom(bottoms)];
         }
      } else {
         const styledTops = realTops.filter((i) => normalize(i.style) === styleLower);
         const styledBottoms = bottoms.filter((i) => normalize(i.style) === styleLower);
         if (styledTops.length > 0 && styledBottoms.length > 0) {
            baseOutfit = [pickRandom(styledTops), pickRandom(styledBottoms)];
         }
      }

      // Outerwear (optional)
      const outerwearItems = appropriateItems.filter((i) => isOuterwear(i.type));
      let useOuterwear = styleLower === "all" ? outerwearItems : outerwearItems.filter((i) => normalize(i.style) === styleLower);

      let finalOutfit = baseOutfit.length > 0 ? [...baseOutfit] : dressOutfit || [];
      if (useOuterwear.length > 0 && finalOutfit.length > 0) {
         const shouldAdd = isCold || (!isHot && Math.random() > 0.5);
         if (shouldAdd) finalOutfit.push(pickRandom(useOuterwear));
      }

      const newOutfit = finalOutfit.length > 0 ? [...finalOutfit] : null;
      setOutfitData(newOutfit);
      // eslint-disable-next-line react-hooks/exhaustive-deps
   }, [selectedStyle, weatherData]);

   // Recompute when relevant data changes
   useEffect(() => {
      if (allItems.length > 0 && weatherData) {
         pickWeatherAppropriateOutfit(allItems, weatherData.condition);
      }
   }, [selectedStyle, allItems, weatherData, pickWeatherAppropriateOutfit]);

   const getWeatherSuggestion = (temp, condition) => {
      if (temp <= 18) return "❄️ Chilly day — layer up with a jacket or coat!";
      if (temp >= 25) return "☀️ Sunny & hot — keep it light and breathable!";
      if (condition === "rainy") return "🌧 Rainy — bring an umbrella and consider a light jacket.";
      return "🌤 Mild & comfortable — shirt + trousers is perfect.";
   };

   const capitalize = (t) => (t ? t.charAt(0).toUpperCase() + t.slice(1) : "");
   // a new key makes the hangers swing in again when the outfit changes
   const outfitKey = (outfitData || []).map((i) => i?.image_path).join("|");

   return (
      <>
         <Navbar />
         <main className="sw-page">
            <div className="sw-page-inner">
               <PageHeader
                  title={`${greeting}, Anthea`}
                  intro="Here's today's weather in Malta, and an outfit from your wardrobe to match it."
               />

               <div className="row g-4 align-items-stretch">
                  {/* Weather */}
                  <div className="col-lg-5">
                     {weatherData && (
                        <motion.section
                           className="sw-card h-100"
                           style={{
                              padding: "28px",
                              background: "linear-gradient(160deg, #FFFFFF 0%, #EEF5FF 100%)",
                           }}
                           initial={{ opacity: 0, y: 12 }}
                           animate={{ opacity: 1, y: 0 }}
                           aria-label="Today's weather"
                        >
                           <div className="d-flex justify-content-between align-items-start">
                              <div>
                                 <h2 className="sw-section-title" style={{ marginBottom: 2 }}>
                                    {weatherData.location}
                                 </h2>
                                 <p style={{ color: colors.textMuted, margin: 0 }}>{weatherData.description}</p>
                              </div>
                              <img
                                 src={weatherData.icon}
                                 alt=""
                                 width="84"
                                 height="84"
                                 style={{
                                    background: "#FFFFFF",
                                    borderRadius: "50%",
                                    boxShadow: "0 6px 18px rgba(91,56,140,0.12)",
                                 }}
                              />
                           </div>

                           <div
                              className="sw-display"
                              style={{ fontSize: "4.5rem", color: colors.textMain, margin: "8px 0 4px" }}
                           >
                              {weatherData.temperature}°
                           </div>

                           <div className="d-flex flex-wrap gap-2 mb-4">
                              {[
                                 `Feels like ${weatherData.feelsLike}°`,
                                 `${weatherData.humidity} humidity`,
                                 `${weatherData.wind} wind`,
                              ].map((t) => (
                                 <span
                                    key={t}
                                    style={{
                                       background: "#FFFFFF",
                                       border: `1px solid ${colors.border}`,
                                       borderRadius: 999,
                                       padding: "4px 12px",
                                       fontSize: "0.88rem",
                                       fontWeight: 600,
                                       color: colors.textMain,
                                    }}
                                 >
                                    {t}
                                 </span>
                              ))}
                           </div>

                           <p
                              style={{
                                 background: colors.accent2,
                                 color: colors.accent1,
                                 borderRadius: 16,
                                 padding: "12px 16px",
                                 margin: 0,
                                 fontWeight: 600,
                              }}
                           >
                              {getWeatherSuggestion(weatherData.temperature, weatherData.condition)}
                           </p>
                        </motion.section>
                     )}
                  </div>

                  {/* Outfit */}
                  <div className="col-lg-7">
                     <motion.section
                        className="sw-card h-100"
                        style={{ padding: "28px" }}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        aria-label="Today's outfit"
                     >
                        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
                           <h2 className="sw-section-title" style={{ margin: 0 }}>
                              Today's outfit
                           </h2>
                           <div className="d-flex align-items-center gap-2">
                              <label htmlFor="style" className="visually-hidden">
                                 Style
                              </label>
                              <select
                                 id="style"
                                 value={selectedStyle}
                                 onChange={(e) => setSelectedStyle(e.target.value)}
                                 className="form-select"
                                 style={{ width: 170, borderRadius: 999, fontWeight: 600 }}
                              >
                                 {availableStyles.map((style) => (
                                    <option key={style} value={style}>
                                       {style === "all" ? "Any style" : capitalize(style)}
                                    </option>
                                 ))}
                              </select>
                              <button
                                 className="sw-btn sw-btn-soft"
                                 style={{ padding: "0.5rem 1rem" }}
                                 onClick={() => pickWeatherAppropriateOutfit(allItems, weatherData?.condition)}
                                 disabled={!allItems.length}
                              >
                                 Try another
                              </button>
                           </div>
                        </div>

                        {outfitData ? (
                           <div className="sw-rail-wrap">
                              <div className="sw-rail" aria-hidden="true" />
                              <div className="sw-rail-items">
                                 {outfitData.map(
                                    (item, i) =>
                                       item && (
                                          <motion.figure
                                             key={`${outfitKey}-${i}`}
                                             className="sw-hanging"
                                             style={{ transformOrigin: "50% 0%" }}
                                             initial={reduceMotion ? false : { rotate: i % 2 ? 8 : -8 }}
                                             animate={{ rotate: 0 }}
                                             transition={{ type: "spring", stiffness: 110, damping: 6, delay: i * 0.12 }}
                                          >
                                             <svg viewBox="0 0 120 60" aria-hidden="true">
                                                <path
                                                   d="M60 22V16c0-3 2-4 4-5.5 2-1.4 3.5-3.3 3.5-6A7.5 7.5 0 0 0 53 3"
                                                   stroke="#8B71CF"
                                                   strokeWidth="3"
                                                   fill="none"
                                                   strokeLinecap="round"
                                                />
                                                <path
                                                   d="M60 22 8 50c-4 2.2-2.6 7 1.8 7h100.4c4.4 0 5.8-4.8 1.8-7L60 22Z"
                                                   stroke="#8B71CF"
                                                   strokeWidth="3"
                                                   fill="none"
                                                   strokeLinejoin="round"
                                                />
                                             </svg>
                                             <img src={item.image_path} alt={item.type} />
                                             <figcaption>
                                                <strong style={{ display: "block", textTransform: "capitalize" }}>
                                                   {item.type}
                                                </strong>
                                                <span
                                                   style={{
                                                      color: colors.textMuted,
                                                      textTransform: "capitalize",
                                                      fontSize: "0.9rem",
                                                   }}
                                                >
                                                   {item.colour} · {item.style}
                                                </span>
                                                {isOuterwear(item.type) && (
                                                   <span
                                                      style={{
                                                         display: "inline-block",
                                                         marginLeft: 6,
                                                         background: colors.mint,
                                                         color: "#2F6F58",
                                                         borderRadius: 999,
                                                         padding: "1px 8px",
                                                         fontSize: "0.75rem",
                                                         fontWeight: 700,
                                                      }}
                                                   >
                                                      Layer
                                                   </span>
                                                )}
                                             </figcaption>
                                          </motion.figure>
                                       )
                                 )}
                              </div>
                           </div>
                        ) : (
                           <div
                              style={{
                                 background: "#FFF8E6",
                                 border: "1px solid #FBE3A6",
                                 borderRadius: 18,
                                 padding: "20px 22px",
                              }}
                           >
                              <p className="mb-1" style={{ fontWeight: 700 }}>
                                 No outfit fits today's weather yet
                              </p>
                              <p className="mb-0" style={{ color: colors.textMuted }}>
                                 Add a few more tops, bottoms or dresses to your wardrobe, or try another style.
                              </p>
                           </div>
                        )}
                     </motion.section>
                  </div>
               </div>
            </div>
         </main>
      </>
   );
}

export default Home;
