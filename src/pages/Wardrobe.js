import { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import { colors } from "../styles/theme";
import Navbar from "../components/Navbar";
import PageHeader from "../components/PageHeader";
import { useNavigate } from "react-router-dom";
import { API_URL } from "../config";

function Wardrobe() {
   const [wardrobeData, setWardrobeData] = useState([]);
   const [selectedItems, setSelectedItems] = useState([]);
   const [loaded, setLoaded] = useState(false);
   const navigate = useNavigate();

   const topsRef = useRef(null);
   const bottomsRef = useRef(null);
   const outerwearRef = useRef(null);
   const dressesRef = useRef(null);
   const shoesRef = useRef(null);
   const accessoriesRef = useRef(null);

   // Backend type arrays
   const topTypes = [
      "t-shirt", "long-sleeve t-shirt", "sleeveless tank top", "hoodie",
      "blouse", "button-up shirt", "denim jacket", "leather jacket",
      "sweater", "cardigan", "polo shirt", "v-neck shirt",
      "crew neck t-shirt", "turtleneck", "off-shoulder top",
      "cropped top", "fitted shirt", "loose hoodie"
   ];
   const bottomTypes = [
      "trousers", "jeans", "shorts", "cargo pants", "sweatpants",
      "mini skirt", "midi skirt", "maxi skirt", "pencil skirt", "pleated skirt"
   ];
   const dressTypes = ["dress", "summer dress", "cocktail dress", "maxi dress", "jumpsuit", "overalls"];
   const outerwearTypes = ["jacket", "coat", "blazer"];
   const shoeTypes = ["shoes", "sneakers", "boots"];
   const accessoryTypes = ["hat", "cap", "beanie", "scarf", "belt", "handbag", "backpack",
      "sunglasses", "watch", "tie", "socks", "gloves", "jewelry", "earrings"
   ];

   useEffect(() => {
      fetch(`${API_URL}/wardrobe`, {
         mode: "cors",
         headers: { "Content-Type": "application/json" },
      })
         .then((res) => res.json())
         .then((data) => {
            const wardrobe = (data.wardrobe || []).map((item) => ({
               colour: item.colour,
               date_added: item.date_added,
               image_path: item.image_path,
               material: item.material,
               type: item.type.toLowerCase(), // lowercase for matching
               style: item.style,
            }));

            setWardrobeData(wardrobe);
            setLoaded(true);
         })
         .catch((err) => {
            console.error("Fetch failed:", err);
            setLoaded(true);
         });
   }, []);

   const handleSelect = (uniqueKey, e) => {
      e.stopPropagation();
      setSelectedItems((prev) =>
         prev.includes(uniqueKey)
            ? prev.filter((id) => id !== uniqueKey)
            : [...prev, uniqueKey]
      );
   };

   const scrollToSection = (ref) =>
      ref.current?.scrollIntoView({ behavior: "smooth", block: "start" });

   // Categorize items based on backend types
   const categorized = {
      Tops: wardrobeData.filter((item) => topTypes.includes(item.type)),
      Bottoms: wardrobeData.filter((item) => bottomTypes.includes(item.type)),
      Dresses: wardrobeData.filter((item) => dressTypes.includes(item.type)),
      Outerwear: wardrobeData.filter((item) => outerwearTypes.includes(item.type)),
      Shoes: wardrobeData.filter((item) => shoeTypes.includes(item.type)),
      Accessories: wardrobeData.filter((item) => accessoryTypes.includes(item.type)),
   };

   const handleAddToCalendar = () => {
      if (selectedItems.length === 0) {
         alert("Please select at least one item to add to the calendar.");
         return;
      }

      const itemsToAdd = wardrobeData.filter((i) =>
         selectedItems.includes(i.image_path)
      );

      navigate(`/calendar?items=${encodeURIComponent(JSON.stringify(itemsToAdd))}`);
   };

   const handleDeleteClothes = async () => {
      if (selectedItems.length === 0) {
         alert("Please select at least one item to delete.");
         return;
      }

      if (!window.confirm("Are you sure you want to delete them?")) return;

      try {
         const res = await fetch(`${API_URL}/delete_clothes`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ items: selectedItems }),
         });

         await res.json();

         setWardrobeData((prev) =>
            prev.filter((item) => !selectedItems.includes(item.image_path))
         );
         setSelectedItems([]);
      } catch (err) {
         console.error("Delete failed:", err);
      }
   };
   const formatDate = (dateStr) => {
      if (!dateStr) return "N/A";
      const date = new Date(dateStr);
      return date.toLocaleDateString("en-GB", {
         day: "2-digit",
         month: "short",
         year: "numeric",
      });
   };

   const sections = [
      { name: "Tops", ref: topsRef },
      { name: "Bottoms", ref: bottomsRef },
      { name: "Dresses", ref: dressesRef },
      { name: "Outerwear", ref: outerwearRef },
      { name: "Shoes", ref: shoesRef },
      { name: "Accessories", ref: accessoriesRef },
   ];
   const count = selectedItems.length;

   return (
      <>
         <Navbar />
         <main className="sw-page">
            <div className="sw-page-inner">
               <PageHeader
                  title="My wardrobe"
                  intro={
                     loaded
                        ? `${wardrobeData.length} pieces. Tap items to select them, then plan them on your calendar.`
                        : "Loading your clothes…"
                  }
               >
                  <button className="sw-btn sw-btn-primary" onClick={handleAddToCalendar}>
                     Plan on calendar{count > 0 && ` (${count})`}
                  </button>
                  <button className="sw-btn sw-btn-danger" onClick={handleDeleteClothes}>
                     Delete{count > 0 && ` (${count})`}
                  </button>
               </PageHeader>

               <nav className="d-flex flex-wrap gap-2 mb-4" aria-label="Wardrobe sections">
                  {sections
                     .filter((sec) => categorized[sec.name].length > 0)
                     .map((sec) => (
                        <button key={sec.name} className="sw-chip" onClick={() => scrollToSection(sec.ref)}>
                           {sec.name}
                           <span style={{ color: colors.textMuted, marginLeft: 6, fontWeight: 600 }}>
                              {categorized[sec.name].length}
                           </span>
                        </button>
                     ))}
               </nav>

               {loaded && wardrobeData.length === 0 && (
                  <div className="sw-card text-center p-5">
                     <h2 className="sw-section-title">Your wardrobe is empty</h2>
                     <p style={{ color: colors.textMuted, margin: 0 }}>
                        Capture clothes on the Add clothes page and they'll appear here.
                     </p>
                  </div>
               )}

               {sections.map(({ name: category, ref }, i) => {
                  const items = categorized[category];
                  if (!items.length) return null;

                  return (
                     <motion.section
                        key={category}
                        ref={ref}
                        className="mb-5"
                        style={{ scrollMarginTop: 110 }}
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.05 + i * 0.05 }}
                     >
                        <h2 className="sw-section-title">{category}</h2>

                        <div
                           className="d-grid"
                           style={{ gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))", gap: "20px" }}
                        >
                           {items.map((item) => {
                              const uniqueKey = item.image_path;
                              const isSelected = selectedItems.includes(uniqueKey);

                              return (
                                 <button
                                    key={uniqueKey}
                                    type="button"
                                    onClick={(e) => handleSelect(uniqueKey, e)}
                                    aria-pressed={isSelected}
                                    className="sw-card text-start"
                                    style={{
                                       display: "flex",
                                       flexDirection: "column",
                                       justifyContent: "flex-start",
                                       padding: "12px 12px 16px",
                                       cursor: "pointer",
                                       position: "relative",
                                       borderColor: isSelected ? colors.primary : colors.border,
                                       boxShadow: isSelected
                                          ? `0 0 0 3px ${colors.primary}33, 0 12px 28px rgba(91,56,140,0.18)`
                                          : undefined,
                                       transition: "box-shadow 0.15s ease, border-color 0.15s ease",
                                    }}
                                 >
                                    <span
                                       aria-hidden="true"
                                       style={{
                                          position: "absolute",
                                          top: 20,
                                          right: 20,
                                          width: 24,
                                          height: 24,
                                          borderRadius: "50%",
                                          display: "grid",
                                          placeItems: "center",
                                          fontSize: 14,
                                          fontWeight: 800,
                                          color: "#fff",
                                          border: isSelected ? "none" : "2px solid #CDBFE0",
                                          background: isSelected ? colors.primary : "rgba(255,255,255,0.9)",
                                       }}
                                    >
                                       {isSelected ? "✓" : ""}
                                    </span>

                                    <img
                                       src={item.image_path}
                                       alt={item.type}
                                       style={{
                                          width: "100%",
                                          height: "190px",
                                          objectFit: "contain",
                                          background: "#FBF7FD",
                                          borderRadius: "16px",
                                          padding: "14px",
                                          marginBottom: "12px",
                                          display: "block",
                                       }}
                                    />

                                    <h3
                                       style={{
                                          color: colors.textMain,
                                          fontSize: "1.1rem",
                                          margin: "0 4px 4px",
                                          textTransform: "capitalize",
                                       }}
                                    >
                                       {item.type}
                                    </h3>
                                    <p style={{ color: colors.textMuted, margin: "0 4px 10px", textTransform: "capitalize" }}>
                                       {`${item.colour} ${item.material}`}
                                    </p>
                                    <div className="d-flex flex-wrap gap-2 align-items-center" style={{ margin: "0 4px" }}>
                                       {item.style && (
                                          <span
                                             style={{
                                                background: colors.accent2,
                                                color: colors.accent1,
                                                borderRadius: 999,
                                                padding: "2px 10px",
                                                fontSize: "0.8rem",
                                                fontWeight: 700,
                                                textTransform: "capitalize",
                                             }}
                                          >
                                             {item.style}
                                          </span>
                                       )}
                                       <span style={{ fontSize: "0.82rem", color: colors.textMuted }}>
                                          Added {formatDate(item.date_added)}
                                       </span>
                                    </div>
                                 </button>
                              );
                           })}
                        </div>
                     </motion.section>
                  );
               })}
            </div>
         </main>
      </>
   );
}

export default Wardrobe;
