// Draws simple flat clothing illustrations as SVG data URIs, so demo mode
// needs no image files and no backend.

const COLOURS = {
   white: "#F8F8F6",
   cream: "#F3E6CC",
   beige: "#D9C3A0",
   camel: "#C19A6B",
   tan: "#C8956B",
   brown: "#7B5134",
   black: "#2B2B2E",
   grey: "#9AA0A6",
   charcoal: "#4A4E54",
   navy: "#243B6B",
   blue: "#4A78C2",
   "light blue": "#A9CBEB",
   denim: "#5B7FAF",
   green: "#6E9E78",
   olive: "#7D7D4A",
   red: "#C8423F",
   burgundy: "#7E2B3A",
   pink: "#F2A7BF",
   lilac: "#BFA6DA",
   yellow: "#F2CF5B",
   orange: "#E98B4A",
};

export const colourHex = (name) => COLOURS[(name || "").toLowerCase()] || "#B0B7C3";

const shade = (hex, amt) => {
   const n = parseInt(hex.slice(1), 16);
   const ch = (v) => Math.max(0, Math.min(255, Math.round(v * (1 + amt))));
   const r = ch((n >> 16) & 255);
   const g = ch((n >> 8) & 255);
   const b = ch(n & 255);
   return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
};

const SHAPES = {
   tee: (c, d) => `
    <path d="M70 30 Q100 48 130 30 L172 52 L158 90 L140 82 L140 210 Q100 218 60 210 L60 82 L42 90 L28 52Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M78 32 Q100 50 122 32" stroke="${d}" stroke-width="3" fill="none"/>`,
   longsleeve: (c, d) => `
    <path d="M70 30 Q100 48 130 30 L168 50 L186 168 L164 172 L142 86 L140 210 Q100 218 60 210 L58 86 L36 172 L14 168 L32 50Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M78 32 Q100 50 122 32" stroke="${d}" stroke-width="3" fill="none"/>`,
   turtleneck: (c, d) => `
    <path d="M70 34 L130 34 L168 52 L186 168 L164 172 L142 86 L140 210 Q100 218 60 210 L58 86 L36 172 L14 168 L32 52Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <rect x="78" y="12" width="44" height="28" rx="8" fill="${c}" stroke="${d}" stroke-width="3"/>
    <path d="M80 20 H120 M80 28 H120" stroke="${d}" stroke-width="2" opacity="0.6"/>`,
   hoodie: (c, d) => `
    <path d="M66 34 L134 34 L170 54 L188 170 L166 174 L144 88 L142 212 Q100 220 58 212 L56 88 L34 174 L12 170 L30 54Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M66 36 Q66 6 100 6 Q134 6 134 36 Q118 56 100 56 Q82 56 66 36Z" fill="${shade(c, -0.08)}" stroke="${d}" stroke-width="3"/>
    <path d="M92 56 V84 M108 56 V84" stroke="${d}" stroke-width="3" stroke-linecap="round"/>
    <path d="M70 150 H130 L124 186 H76Z" fill="${shade(c, -0.06)}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>`,
   shirt: (c, d) => `
    <path d="M70 30 L130 30 L168 50 L186 168 L164 172 L142 86 L140 210 Q100 218 60 210 L58 86 L36 172 L14 168 L32 50Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M70 30 L100 60 L130 30 L118 22 L100 40 L82 22Z" fill="${shade(c, 0.08)}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M100 60 V208" stroke="${d}" stroke-width="3"/>
    <g fill="${d}"><circle cx="106" cy="80" r="3"/><circle cx="106" cy="110" r="3"/><circle cx="106" cy="140" r="3"/><circle cx="106" cy="170" r="3"/></g>`,
   polo: (c, d) => `
    <path d="M70 30 L130 30 L172 52 L158 90 L140 82 L140 210 Q100 218 60 210 L60 82 L42 90 L28 52Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M70 30 L100 52 L130 30 L118 22 L100 38 L82 22Z" fill="${shade(c, 0.08)}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M100 52 V96" stroke="${d}" stroke-width="3"/><g fill="${d}"><circle cx="106" cy="66" r="3"/><circle cx="106" cy="84" r="3"/></g>`,
   cropped: (c, d) => `
    <path d="M70 50 Q100 68 130 50 L170 70 L156 104 L140 98 L140 160 Q100 168 60 160 L60 98 L44 104 L30 70Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M78 52 Q100 70 122 52" stroke="${d}" stroke-width="3" fill="none"/>`,
   jacket: (c, d) => `
    <path d="M66 30 L134 30 L170 52 L188 172 L166 176 L146 90 L146 214 L104 214 L100 60 L96 214 L54 214 L54 90 L34 176 L12 172 L30 52Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M66 30 L100 60 L80 96 L72 54Z M134 30 L100 60 L120 96 L128 54Z" fill="${shade(c, -0.1)}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M62 150 H88 M112 150 H138" stroke="${d}" stroke-width="3" stroke-linecap="round"/>`,
   coat: (c, d) => `
    <path d="M66 22 L134 22 L170 44 L188 168 L166 172 L148 84 L152 230 L104 230 L100 52 L96 230 L48 230 L52 84 L34 172 L12 168 L30 44Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M66 22 L100 52 L78 92 L70 46Z M134 22 L100 52 L122 92 L130 46Z" fill="${shade(c, -0.1)}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <g fill="${d}"><circle cx="112" cy="120" r="4"/><circle cx="112" cy="150" r="4"/><circle cx="112" cy="180" r="4"/></g>`,
   trousers: (c, d) => `
    <path d="M56 18 H144 L156 226 H110 L100 84 L90 226 H44Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M56 18 H144 V34 H56Z" fill="${shade(c, -0.08)}" stroke="${d}" stroke-width="3"/>
    <path d="M100 34 V84" stroke="${d}" stroke-width="3"/>`,
   jeans: (c, d) => `
    <path d="M56 18 H144 L156 226 H110 L100 84 L90 226 H44Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M56 18 H144 V34 H56Z" fill="${shade(c, -0.1)}" stroke="${d}" stroke-width="3"/>
    <path d="M100 34 V84 M60 40 Q72 62 92 44 M140 40 Q128 62 108 44" stroke="${shade(c, 0.35)}" stroke-width="3" fill="none" stroke-dasharray="5 4"/>`,
   sweatpants: (c, d) => `
    <path d="M56 18 H144 L150 206 Q132 224 112 206 L100 84 L88 206 Q68 224 50 206Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M56 18 H144 V36 H56Z" fill="${shade(c, -0.08)}" stroke="${d}" stroke-width="3"/>
    <path d="M94 36 Q90 52 96 58 M106 36 Q110 52 104 58" stroke="${d}" stroke-width="3" fill="none"/>`,
   shorts: (c, d) => `
    <path d="M52 40 H148 L162 152 H112 L100 96 L88 152 H38Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M52 40 H148 V56 H52Z" fill="${shade(c, -0.1)}" stroke="${d}" stroke-width="3"/>`,
   skirt: (c, d, len = 150) => `
    <path d="M64 30 H136 L${100 + 34 + len * 0.35} ${30 + len} Q100 ${42 + len} ${100 - 34 - len * 0.35} ${30 + len}Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M64 30 H136 V46 H64Z" fill="${shade(c, -0.08)}" stroke="${d}" stroke-width="3"/>`,
   pleated: (c, d) => `
    <path d="M64 30 H136 L166 170 Q100 182 34 170Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M64 30 H136 V46 H64Z" fill="${shade(c, -0.08)}" stroke="${d}" stroke-width="3"/>
    <path d="M82 46 L66 174 M100 46 V178 M118 46 L134 174" stroke="${d}" stroke-width="2.5" opacity="0.7"/>`,
   dress: (c, d, len = 210) => `
    <path d="M78 14 V40 M122 14 V40" stroke="${d}" stroke-width="5" stroke-linecap="round"/>
    <path d="M74 38 Q100 52 126 38 L134 96 L${168 + (len - 210) * 0.1} ${len} Q100 ${len + 14} ${32 - (len - 210) * 0.1} ${len} L66 96Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M66 96 Q100 106 134 96" stroke="${d}" stroke-width="3" fill="none"/>`,
   sneakers: (c, d) => `
    <path d="M20 150 Q24 104 60 100 L92 98 Q108 120 140 126 L172 134 Q188 140 186 160 L184 172 H22Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M20 168 H186" stroke="${d}" stroke-width="10" stroke-linecap="round"/>
    <path d="M70 112 L82 124 M82 108 L94 120 M94 106 L106 118" stroke="${d}" stroke-width="3" stroke-linecap="round"/>`,
   boots: (c, d) => `
    <path d="M60 40 H112 L114 140 Q150 140 172 156 Q182 164 180 180 H56Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M56 180 H180" stroke="${d}" stroke-width="10" stroke-linecap="round"/>
    <path d="M60 40 H112 V56 H60Z" fill="${shade(c, -0.12)}" stroke="${d}" stroke-width="3"/>`,
   shoes: (c, d) => `
    <path d="M24 156 Q28 126 62 124 Q100 132 130 128 Q176 130 182 158 L180 170 H26Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M24 170 H182" stroke="${d}" stroke-width="8" stroke-linecap="round"/>
    <path d="M66 128 Q86 146 108 132" stroke="${d}" stroke-width="3" fill="none"/>`,
   handbag: (c, d) => `
    <path d="M70 90 Q70 40 100 40 Q130 40 130 90" stroke="${d}" stroke-width="8" fill="none" stroke-linecap="round"/>
    <path d="M40 90 H160 L170 200 Q100 210 30 200Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M40 90 H160 L156 120 Q100 132 44 120Z" fill="${shade(c, -0.1)}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <rect x="92" y="116" width="16" height="14" rx="3" fill="#E8C76A" stroke="${d}" stroke-width="2"/>`,
   cap: (c, d) => `
    <path d="M40 140 Q40 70 104 70 Q162 70 164 140Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M150 136 Q190 136 196 154 Q170 160 140 150Z" fill="${shade(c, -0.12)}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="102" cy="70" r="6" fill="${d}"/><path d="M102 74 Q100 110 104 140" stroke="${d}" stroke-width="2.5" fill="none"/>`,
   scarf: (c, d) => `
    <path d="M50 50 Q100 80 150 50 L156 74 Q100 108 44 74Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M112 86 L132 200 L104 204 L92 92Z" fill="${shade(c, -0.06)}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M106 204 V218 M114 203 V217 M122 202 V216 M130 200 V214" stroke="${d}" stroke-width="3" stroke-linecap="round"/>
    <path d="M60 62 Q100 86 142 62" stroke="${shade(c, 0.3)}" stroke-width="5" fill="none"/>`,
   sunglasses: (c, d) => `
    <path d="M24 100 H176" stroke="${d}" stroke-width="6" stroke-linecap="round"/>
    <path d="M30 100 H90 Q92 150 60 150 Q28 150 30 100Z" fill="${c}" stroke="${d}" stroke-width="4"/>
    <path d="M110 100 H170 Q172 150 140 150 Q108 150 110 100Z" fill="${c}" stroke="${d}" stroke-width="4"/>
    <path d="M44 112 L60 128 M124 112 L140 128" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity="0.5"/>`,
};

const SHAPE_FOR_TYPE = {
   "t-shirt": "tee", "crew neck t-shirt": "tee", "v-neck shirt": "tee", "sleeveless tank top": "tee",
   "long-sleeve t-shirt": "longsleeve", "sweater": "longsleeve", "fitted shirt": "longsleeve",
   "off-shoulder top": "cropped", "cropped top": "cropped",
   turtleneck: "turtleneck",
   hoodie: "hoodie", "loose hoodie": "hoodie",
   blouse: "shirt", "button-up shirt": "shirt", "polo shirt": "polo",
   "denim jacket": "jacket", "leather jacket": "jacket", cardigan: "jacket", blazer: "jacket", jacket: "jacket",
   coat: "coat",
   trousers: "trousers", "cargo pants": "trousers", jeans: "jeans", sweatpants: "sweatpants", shorts: "shorts",
   "mini skirt": ["skirt", 90], "midi skirt": ["skirt", 150], "maxi skirt": ["skirt", 196],
   "pencil skirt": ["skirt", 130], "pleated skirt": "pleated",
   dress: "dress", "summer dress": ["dress", 180], "cocktail dress": ["dress", 190], "maxi dress": ["dress", 226],
   sneakers: "sneakers", boots: "boots", shoes: "shoes",
   handbag: "handbag", cap: "cap", scarf: "scarf", sunglasses: "sunglasses",
};

export function clothingImage(type, colour) {
   const spec = SHAPE_FOR_TYPE[(type || "").toLowerCase()] || "tee";
   const [shape, arg] = Array.isArray(spec) ? spec : [spec];
   const c = colourHex(colour);
   const d = shade(c, -0.38);
   const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="240" viewBox="0 0 200 240">${SHAPES[shape](c, d, arg)}</svg>`;
   return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

// A stand-in for the Raspberry Pi camera feed in demo mode.
export const demoCameraFeed = (() => {
   const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480">
    <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A3442"/><stop offset="1" stop-color="#151B24"/></linearGradient></defs>
    <rect width="640" height="480" fill="url(#g)"/>
    <rect x="150" y="60" width="340" height="12" rx="6" fill="#5C6B80"/>
    <path d="M320 72 V96 Q320 106 330 110 L470 168" stroke="#8796AB" stroke-width="5" fill="none"/>
    <path d="M320 96 Q310 106 300 110 L170 168" stroke="#8796AB" stroke-width="5" fill="none"/>
    <path d="M272 116 Q320 140 368 116 L430 146 L414 196 L392 186 L392 380 Q320 394 248 380 L248 186 L226 196 L210 146Z" fill="#A9CBEB" opacity="0.92"/>
    <g stroke="#E8F0FA" stroke-width="2" fill="none" opacity="0.55">
      <path d="M40 40 H90 M40 40 V90"/><path d="M600 40 H550 M600 40 V90"/>
      <path d="M40 440 H90 M40 440 V390"/><path d="M600 440 H550 M600 440 V390"/>
    </g>
    <circle cx="48" cy="462" r="6" fill="#FF5A5F"/>
    <text x="62" y="467" font-family="Inter, Arial, sans-serif" font-size="15" fill="#E8F0FA">LIVE · Pi Camera (simulated)</text>
  </svg>`;
   return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
})();
