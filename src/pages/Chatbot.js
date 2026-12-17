import { useEffect, useRef, useState } from "react";
import { colors } from "../styles/theme";
import Navbar from "../components/Navbar";
import { API_URL } from "../config";

function Chatbot() {
   const [messages, setMessages] = useState([
      {
         user: "Luna",
         text: "Hi, I'm Luna 👋 What are you dressing for today? Tell me the occasion or the weather and I'll pick something from your wardrobe.",
      },
   ]);

   const [input, setInput] = useState("");
   const [typing, setTyping] = useState(false);
   const listRef = useRef(null);

   // keep the newest message in view
   useEffect(() => {
      const el = listRef.current;
      if (el) el.scrollTop = el.scrollHeight;
   }, [messages, typing]);

   const [history, setHistory] = useState([
      { role: "assistant", content: "Hey, I’m Luna 👋 What kind of outfit are you thinking about today?" }
   ]);

   const sendMessage = async () => {
      if (!input.trim()) return;

      const userMsg = { user: "You", text: input };
      setMessages(prev => [...prev, userMsg]);

      
      const newHistory = [
         ...history,
         { role: "user", content: input }
      ];
      setHistory(newHistory);

      const sendHistory = newHistory;

      setInput("");
      setTyping(true);

      try {
         const res = await fetch(`${API_URL}/chat`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
               messages: sendHistory 
            }),
         });

         const data = await res.json();

         const botText = data.reply || "Hmm… I couldn’t think of anything 😅 Try again?";

         const botMsg = { user: "Luna", text: botText };
         setMessages(prev => [...prev, botMsg]);

         
         setHistory(prev => [...prev, { role: "assistant", content: botText }]);

      } catch (err) {
         console.error("Chat error:", err);

         const errorMsg = {
            user: "Luna",
            text: "Oops… something weird happened. Mind asking again? 💫"
         };

         setMessages(prev => [...prev, errorMsg]);

         setHistory(prev => [
            ...prev,
            { role: "assistant", content: errorMsg.text }
         ]);
      }

      setTyping(false);
   };


   const handleKeyDown = (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
         e.preventDefault();
         sendMessage();
      }
   };


   const suggestions = [
      "What should I wear to a job interview?",
      "Put together a cosy outfit for a rainy day",
      "Which colours go with my black jeans?",
   ];

   return (
      <>
         <Navbar />
         <main className="sw-page" style={{ paddingTop: "2rem", paddingBottom: "2rem" }}>
            <div className="sw-page-inner" style={{ maxWidth: 880 }}>
               <section
                  className="sw-card"
                  style={{
                     display: "flex",
                     flexDirection: "column",
                     height: "calc(100vh - 170px)",
                     minHeight: 480,
                     overflow: "hidden",
                  }}
                  aria-label="Chat with Luna"
               >
                  <header
                     className="d-flex align-items-center gap-3"
                     style={{ padding: "18px 22px", borderBottom: `1px solid ${colors.border}` }}
                  >
                     <div
                        aria-hidden="true"
                        style={{
                           width: 46,
                           height: 46,
                           borderRadius: 16,
                           background: colors.secondary,
                           display: "grid",
                           placeItems: "center",
                           fontSize: "1.4rem",
                        }}
                     >
                        🌙
                     </div>
                     <div className="flex-grow-1">
                        <h1 style={{ margin: 0, fontSize: "1.45rem", color: colors.textMain }}>Luna</h1>
                        <p style={{ margin: 0, fontSize: "0.9rem", color: colors.textMuted }}>
                           Your style assistant. Luna knows what's in your wardrobe.
                        </p>
                     </div>
                  </header>

                  <div
                     ref={listRef}
                     aria-live="polite"
                     style={{
                        flex: 1,
                        padding: "20px 22px",
                        background: "#FBF8FD",
                        overflowY: "auto",
                        display: "flex",
                        flexDirection: "column",
                        gap: "12px",
                     }}
                  >
                     {messages.map((msg, idx) => {
                        const isUser = msg.user === "You";
                        return (
                           <div key={idx} style={{ display: "flex", justifyContent: isUser ? "flex-end" : "flex-start" }}>
                              <div
                                 style={{
                                    maxWidth: "78%",
                                    padding: "11px 15px",
                                    borderRadius: isUser ? "20px 20px 6px 20px" : "20px 20px 20px 6px",
                                    background: isUser ? colors.primary : "#FFFFFF",
                                    color: isUser ? "#FFFFFF" : colors.textMain,
                                    border: isUser ? "none" : `1px solid ${colors.border}`,
                                    boxShadow: isUser ? "0 6px 16px rgba(108,74,182,0.25)" : "0 4px 12px rgba(91,56,140,0.06)",
                                    lineHeight: 1.5,
                                    whiteSpace: "pre-wrap",
                                 }}
                              >
                                 {msg.text}
                              </div>
                           </div>
                        );
                     })}

                     {typing && (
                        <div style={{ color: colors.textMuted, fontSize: "0.9rem", paddingLeft: 4 }}>Luna is typing…</div>
                     )}

                     {messages.length === 1 && !typing && (
                        <div className="d-flex flex-wrap gap-2" style={{ marginTop: 4 }}>
                           {suggestions.map((q) => (
                              <button key={q} className="sw-chip" style={{ fontSize: "0.88rem" }} onClick={() => setInput(q)}>
                                 {q}
                              </button>
                           ))}
                        </div>
                     )}
                  </div>

                  <div
                     className="d-flex gap-2 align-items-end"
                     style={{ borderTop: `1px solid ${colors.border}`, padding: "14px 16px", background: "#FFFFFF" }}
                  >
                     <label htmlFor="chat-input" className="visually-hidden">
                        Message Luna
                     </label>
                     <textarea
                        id="chat-input"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Ask about outfits, styles or colours…"
                        rows={1}
                        className="form-control"
                        style={{ flex: 1, resize: "none", minHeight: 46, maxHeight: 120, borderRadius: 16, padding: "11px 14px" }}
                     />
                     <button className="sw-btn sw-btn-primary" onClick={sendMessage} disabled={!input.trim() || typing}>
                        Send
                     </button>
                  </div>
               </section>
            </div>
         </main>
      </>
   );
}

export default Chatbot;
