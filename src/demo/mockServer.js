// Simulated Raspberry Pi, plus sample wardrobe data used when the backend is
// unavailable (or when REACT_APP_API_DEMO=true).

import { API_URL, PI_URL } from "../config";
import { clothingImage } from "./clothingArt";

// ── Sample wardrobe ─────────────────────────────────────────────────────────────
const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString();

const SEED = [
   // type, colour, material, style, added (days ago)
   ["t-shirt", "white", "cotton", "casual", 60],
   ["loose hoodie", "grey", "fleece", "casual", 41],
   ["cropped top", "pink", "cotton", "casual", 18],
   ["long-sleeve t-shirt", "navy", "jersey", "sporty", 33],
   ["polo shirt", "green", "piqué", "sporty", 25],
   ["button-up shirt", "light blue", "cotton", "smart", 52],
   ["blouse", "cream", "silk", "smart", 14],
   ["turtleneck", "black", "wool", "formal", 9],
   ["fitted shirt", "white", "poplin", "formal", 30],
   ["denim jacket", "denim", "denim", "casual", 70],
   ["cardigan", "beige", "knit", "smart", 22],
   ["leather jacket", "black", "leather", "formal", 45],
   ["blazer", "navy", "wool", "formal", 12],
   ["coat", "camel", "wool", "smart", 6],
   ["jeans", "blue", "denim", "casual", 80],
   ["shorts", "denim", "denim", "casual", 38],
   ["sweatpants", "charcoal", "cotton", "sporty", 27],
   ["pleated skirt", "olive", "polyester", "sporty", 20],
   ["trousers", "black", "wool blend", "formal", 48],
   ["midi skirt", "green", "satin", "smart", 16],
   ["trousers", "beige", "linen", "smart", 35],
   ["summer dress", "yellow", "linen", "casual", 28],
   ["cocktail dress", "burgundy", "crepe", "formal", 11],
   ["sneakers", "white", "leather", "casual", 90],
   ["boots", "brown", "suede", "smart", 40],
   ["shoes", "black", "leather", "formal", 55],
   ["handbag", "tan", "leather", "smart", 19],
   ["cap", "navy", "cotton", "sporty", 8],
   ["scarf", "red", "wool", "casual", 4],
   ["sunglasses", "black", "acetate", "casual", 2],
];

let nextId = 1;
const makeItem = ([type, colour, material, style, added]) => {
   const id = nextId++;
   // The real backend uses image_path as each item's unique key, so keep it unique.
   return {
      type,
      colour,
      material,
      style,
      date_added: daysAgo(added),
      image_path: `${clothingImage(type, colour)}#item-${id}`,
   };
};

const state = {
   wardrobe: SEED.map(makeItem),
   led: { color: [255, 214, 170], brightness: 0.6 },
   events: [],
};

const byType = (t) => state.wardrobe.filter((i) => i.type === t);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);

// Calendar: a few outfits already planned around today.
const seedEvents = () => {
   const plans = [
      [-3, 9, "Lecture day", "jeans"],
      [-1, 19, "Dinner with friends", "cocktail dress"],
      [0, 10, "Office day", "button-up shirt"],
      [2, 15, "Coffee catch-up", "cardigan"],
      [4, 8, "Gym session", "sweatpants"],
      [6, 11, "Weekend market", "summer dress"],
   ];
   state.events = plans.map(([day, hour, title, type], i) => {
      const start = new Date();
      start.setDate(start.getDate() + day);
      start.setHours(hour, 0, 0, 0);
      const end = new Date(start.getTime() + 2 * 3600000);
      const item = byType(type)[0];
      return {
         id: `demo-${i}`,
         summary: `Outfit: ${title}`,
         start: { dateTime: start.toISOString() },
         end: { dateTime: end.toISOString() },
         description: `IMAGE_URL: ${item?.image_path || ""}`,
      };
   });
};
seedEvents();

// ── Backend (wardrobe server) handlers ─────────────────────────────────────────
const TOPS = ["t-shirt", "loose hoodie", "cropped top", "long-sleeve t-shirt", "polo shirt",
   "button-up shirt", "blouse", "turtleneck", "fitted shirt"];
const BOTTOMS = ["jeans", "shorts", "sweatpants", "pleated skirt", "trousers", "midi skirt"];
const DRESSES = ["summer dress", "cocktail dress"];
const SHOES = ["sneakers", "boots", "shoes"];
const ACCESSORIES = ["handbag", "cap", "scarf", "sunglasses"];

const buildOutfitSuggestions = () => {
   const styles = [...new Set(state.wardrobe.map((i) => i.style))];
   const suggestions = {};
   const shoes = state.wardrobe.filter((i) => SHOES.includes(i.type));
   const accessories = state.wardrobe.filter((i) => ACCESSORIES.includes(i.type));

   styles.forEach((style) => {
      const inStyle = state.wardrobe.filter((i) => i.style === style);
      const tops = inStyle.filter((i) => TOPS.includes(i.type));
      const bottoms = inStyle.filter((i) => BOTTOMS.includes(i.type));
      const dresses = inStyle.filter((i) => DRESSES.includes(i.type));

      const core = [];
      shuffle(tops).forEach((top) => {
         if (bottoms.length && core.length < 3) core.push([top, pick(bottoms)]);
      });
      dresses.forEach((dress) => core.push([dress]));

      const styleShoes = shoes.filter((s) => s.style === style);
      const styleAcc = accessories.filter((a) => a.style === style);

      suggestions[style] = {
         core_outfits: core.map((items) => ({
            items,
            suggested_shoes: [pick(styleShoes.length ? styleShoes : shoes)].filter(Boolean),
            suggested_accessories: [pick(styleAcc.length ? styleAcc : accessories)].filter(Boolean),
         })),
      };
   });
   return { outfit_suggestions: suggestions };
};

const analytics = () => {
   const worn = [
      ["jeans", 14], ["t-shirt", 11], ["button-up shirt", 9], ["denim jacket", 8],
      ["loose hoodie", 7], ["trousers", 6], ["summer dress", 4],
   ];
   return {
      most_worn: worn
         .map(([type, count]) => ({ type, count, item: byType(type)[0] }))
         .filter((w) => w.item)
         .map(({ type, count, item }) => ({
            name: type.replace(/\b\w/g, (c) => c.toUpperCase()),
            count,
            image_url: item.image_path,
         })),
      favorites: [["casual", 21], ["smart", 13], ["formal", 8], ["sporty", 6]],
      total_outfit_events: 48 + state.events.length,
   };
};

const chatReply = (messages) => {
   const last = (messages.filter((m) => m.role === "user").pop()?.content || "").toLowerCase();
   const has = (...words) => words.some((w) => last.includes(w));

   if (has("hi", "hello", "hey") && last.length < 20)
      return "Hi! 😊 Tell me where you're heading today and I'll put an outfit together from your wardrobe.";
   if (has("interview", "office", "work", "meeting", "presentation"))
      return "For work, go with your light blue button-up shirt and beige linen trousers, add the camel coat if it's chilly, and finish with brown suede boots. Polished but comfortable 💼";
   if (has("date", "dinner", "party", "night", "formal", "wedding"))
      return "Your burgundy cocktail dress would be perfect ✨ Pair it with the black leather shoes and the tan handbag. Too cold? Throw the black leather jacket over it.";
   if (has("gym", "sport", "run", "workout", "active"))
      return "Easy one: navy long-sleeve tee, charcoal sweatpants and white sneakers. Add the navy cap if you're training outdoors 🏃‍♀️";
   if (has("rain", "cold", "winter", "chilly"))
      return "Layer up! Try the black turtleneck with black trousers and the camel coat, plus the red wool scarf for a pop of colour 🧣";
   if (has("hot", "summer", "beach", "sun", "warm"))
      return "Keep it light: the yellow linen summer dress with white sneakers and sunglasses ☀️ Or denim shorts with your white tee.";
   if (has("colour", "color", "match", "combo"))
      return "Neutrals are your best friend: beige, camel and cream go with almost everything you own. For contrast, try green with cream, or navy with light blue 🎨";
   if (has("casual", "weekend", "relax", "comfy"))
      return "Weekend vibes: grey hoodie, blue jeans and white sneakers, with the denim jacket on top if you head out later 👟";
   return "Good question! From your wardrobe, I'd start with your blue jeans and white tee. They work for most plans. Tell me the occasion or the weather and I can be more specific 💫";
};

// ── Raspberry Pi handlers ───────────────────────────────────────────────────────
const sensorReading = (time) => {
   const t = time / 3600000;
   return {
      timestamp: new Date(time).toISOString(),
      temperature: +(21.5 + 1.2 * Math.sin(t / 3) + Math.random() * 0.3).toFixed(1),
      humidity: +(56 + 4 * Math.cos(t / 4) + Math.random() * 1.5).toFixed(1),
      motion_detected: Math.random() < 0.3,
      led_color: state.led.color,
      led_brightness: state.led.brightness,
   };
};

const CAPTURE_POOL = [
   ["t-shirt", "lilac", "cotton", "casual"],
   ["blouse", "white", "chiffon", "smart"],
   ["jeans", "black", "denim", "casual"],
   ["midi skirt", "pink", "satin", "smart"],
   ["cardigan", "cream", "knit", "casual"],
];

// ── Router ──────────────────────────────────────────────────────────────────────
const json = (body, status = 200) =>
   new Response(JSON.stringify(body), {
      status,
      headers: { "Content-Type": "application/json" },
   });

const readBody = async (init) => {
   try {
      return init?.body ? JSON.parse(init.body) : {};
   } catch {
      return {};
   }
};

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function handleApi(path, method, init) {
   if (path === "/wardrobe") {
      return json({ wardrobe: state.wardrobe, outfits: state.wardrobe.map((i) => [i]) });
   }
   if (path === "/outfits") return json(buildOutfitSuggestions());
   if (path === "/analytics") return json(analytics());
   if (path === "/weather-log") return json({ status: "logged" });
   if (path === "/delete_clothes" && method === "POST") {
      const { items = [] } = await readBody(init);
      state.wardrobe = state.wardrobe.filter((i) => !items.includes(i.image_path));
      return json({ deleted: items.length });
   }
   if (path === "/chat" && method === "POST") {
      const { messages = [] } = await readBody(init);
      await wait(700);
      return json({ reply: chatReply(messages) });
   }
   if (path === "/google/login") return json({ demo: true });
   if (path === "/calendar/list") return json(state.events);
   if (path === "/calendar/add" && method === "POST") {
      const body = await readBody(init);
      const start = body.start || new Date().toISOString();
      const end = body.end || new Date(Date.parse(start) + 3600000).toISOString();
      const ev = {
         id: `demo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
         summary: `Outfit: ${body.item || "Outfit"}`,
         start: { dateTime: start },
         end: { dateTime: end },
         description: `IMAGE_URL: ${body.image_url || ""}`,
      };
      state.events.push(ev);
      return json(ev);
   }
   if (path === "/calendar/delete" && method === "POST") {
      const { event_id } = await readBody(init);
      state.events = state.events.filter((e) => e.id !== event_id);
      return json({ deleted: true });
   }
   return json({ error: "Not available in demo mode" }, 404);
}

async function handlePi(path, method, init) {
   if (path === "/humidity") {
      const { temperature, humidity } = sensorReading(Date.now());
      return json({ temperature, humidity });
   }
   if (path === "/sensor-logs") {
      const now = Date.now();
      const logs = Array.from({ length: 12 }, (_, i) => sensorReading(now - i * 5 * 60000));
      return json({ logs });
   }
   if (path === "/led" && method === "POST") {
      const { color, brightness } = await readBody(init);
      if (Array.isArray(color)) state.led.color = color;
      if (typeof brightness === "number") state.led.brightness = brightness;
      return json({ status: "ok", ...state.led });
   }
   if (path === "/capture" && method === "POST") {
      await wait(600);
      const item = makeItem([...pick(CAPTURE_POOL), 0]);
      state.wardrobe.unshift(item);
      const stamp = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14);
      return json({ file: `capture_${stamp}.jpg`, item });
   }
   return json({ error: "Not available in demo mode" }, 404);
}

const startsWithBase = (url, base) => {
   try {
      const b = new URL(base);
      return url.origin === b.origin;
   } catch {
      return false;
   }
};

const isFallbackWorthy = (res) => res.status >= 500;

// Only read-only wardrobe data falls back to samples. The chatbot, calendar and
// analytics always use the real backend, so their errors are shown as they are.
const FALLBACK_PATHS = ["/wardrobe", "/outfits", "/wardrobe/list"];

export const GOOGLE_TOKEN_KEY = "sw-google-session";

const getGoogleToken = () => {
   try {
      return localStorage.getItem(GOOGLE_TOKEN_KEY);
   } catch {
      return null;
   }
};

// Adds the signed Google token (from the Calendar login popup) to backend requests,
// so Google Calendar works even when the browser blocks third-party cookies.
// Requests are sent without cookies: the Hugging Face Spaces proxy answers CORS
// preflight requests itself and drops Access-Control-Allow-Credentials, so any
// request with credentials: "include" would be blocked. The token header replaces
// the session cookie.
const withGoogleHeader = (input, init) => {
   const token = getGoogleToken();
   const next = { ...init, credentials: "omit" };
   if (token) {
      const headers = new Headers(init.headers || (typeof input === "object" ? input.headers : undefined));
      headers.set("X-Google-Session", token);
      next.headers = headers;
   }
   return [input, next];
};

// Simulates the Raspberry Pi (when PI_DEMO is on), and answers wardrobe requests
// with sample data when API_DEMO is on or the backend can't be reached.
// Everything else goes to the network as normal.
export function installMockServer({ piDemo, apiDemo }) {
   const realFetch = window.fetch.bind(window);
   let warned = false;

   window.fetch = async (input, init = {}) => {
      const rawUrl = typeof input === "string" ? input : input.url;
      const method = (init.method || (typeof input === "object" && input.method) || "GET").toUpperCase();
      let url;
      try {
         url = new URL(rawUrl, window.location.href);
      } catch {
         return realFetch(input, init);
      }

      if (piDemo && startsWithBase(url, PI_URL)) {
         await wait(150);
         return handlePi(url.pathname, method, init);
      }

      if (startsWithBase(url, API_URL)) {
         if (apiDemo) {
            await wait(250);
            return handleApi(url.pathname, method, init);
         }
         const canFallBack = method === "GET" && FALLBACK_PATHS.includes(url.pathname);
         try {
            const res = await realFetch(...withGoogleHeader(input, init));
            if (!(canFallBack && isFallbackWorthy(res))) return res;
            throw new Error(`Backend returned ${res.status}`);
         } catch (err) {
            if (!canFallBack) throw err;
            if (!warned) {
               console.warn("Backend unavailable, using sample data instead:", err);
               warned = true;
            }
            window.__swBackendFallback = true;
            window.dispatchEvent(new Event("sw-backend-fallback"));
            return handleApi(url.pathname, method, init);
         }
      }

      return realFetch(input, init);
   };

   // The Google login popup sends the signed token back with postMessage.
   window.addEventListener("message", (event) => {
      if (!startsWithBase(new URL(event.origin), API_URL)) return;
      if (event.data?.type !== "sw-google-auth" || !event.data.token) return;
      try {
         localStorage.setItem(GOOGLE_TOKEN_KEY, event.data.token);
      } catch {
         /* storage unavailable: the session cookie may still work */
      }
      window.dispatchEvent(new Event("sw-google-connected"));
   });
}
