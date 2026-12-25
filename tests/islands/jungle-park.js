// Sketches for the island behind the eruption: the jungle, the doors, the park seen from behind. Ideas, not the game's camera.
import * as K from './regenboog-party-kit.js';
const { E, S, C, U, P, TAU, piece, put, kid, baby, beast, c3, flat, ground, R, sky, glow, dusk, finish, COL, CREAM, bow, confetti, star, shade, foot, hoof, rng, fig, card, eye, ink, line } = K;
const G = () => K.g;
const GR = ['#5f9a6b', '#7bb277', '#4b8462', '#93c07c', '#3f7058'];
/* ---- jungle paper ---- */
const at = (x, y, a, k, f) => { const g = G(); g.save(); g.translate(x, y); g.rotate(a); g.scale(k, k); f(g); g.restore(); };
/** a long leaf from its stalk upwards; torn = the slits of a banana leaf */
const leaf = (x, y, l, w, a, col, o = {}) => at(x, y, a, 1, g => {
  flat(col, S([[0, 6], [-w * 0.8, -l * 0.25], [-w, -l * 0.6], [-w * 0.3, -l * 0.95], [0, -l * 1.12], [w * 0.3, -l * 0.95], [w, -l * 0.6], [w * 0.8, -l * 0.25]]), { edge: o.edge ?? 1.4, lift: 1, blur: o.blur || 0 });
  if (o.blur) return; g.strokeStyle = shade(col, 0.28); g.lineWidth = Math.max(1.2, w * 0.07); g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -l * 0.92); g.stroke(); g.lineWidth *= 0.55; for (let i = 1; i < 7; i++) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, -l * i * 0.12); g.quadraticCurveTo(s * w * 0.4, -l * (i * 0.12 + 0.06), s * w * 0.68, -l * (i * 0.12 + 0.13)); g.stroke(); } });
/** the big round leaf with bites out of it */
const monstera = (x, y, r, a, col, o = {}) => at(x, y, a, r / 50, g => {
  const p = []; for (const s of [-1, 1]) { const q = [[0, 0], [22, 12], [46, -4], [54, -26], [30, -30], [54, -40], [50, -58], [26, -52], [42, -72], [28, -86], [14, -70], [12, -96], [0, -104]].map(([a, b]) => [a * s, b]); p.push(q); }
  flat(col, q => { q.moveTo(0, 4); for (const [a, b] of p[1]) q.lineTo(a, b); for (const [a, b] of p[0].slice().reverse()) q.lineTo(a, b); q.closePath(); }, { edge: 1.6, lift: 1, blur: o.blur ? o.blur * 50 / r : 0 });
  if (o.blur) return; g.strokeStyle = shade(col, 0.28); g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -92); g.stroke(); g.lineWidth = 1.4; for (const [a, b, c] of [[36, -14, -8], [40, -46, -26], [28, -74, -52]]) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, c); g.lineTo(a * s, b); g.stroke(); } });
const trunk = (x, y0, y1, w, col = '#8d6a4c', o = {}) => { flat(col, S([[x - w * 0.5, y0], [x + w * 0.5, y0], [x + w * 0.46, (y0 + y1) / 2], [x + w * 1.1, y1], [x - w * 1.1, y1], [x - w * 0.46, (y0 + y1) / 2]]), { edge: 1.6, ...o }); };
const vine = (x0, y0, x1, y1, sag, col = '#4b8462') => { const g = G(), n = 12; g.save(); g.strokeStyle = col; g.lineWidth = 3.4; g.shadowColor = 'rgba(40,30,40,.35)'; g.shadowBlur = 4; g.shadowOffsetY = 3; g.beginPath(); const q = t => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + Math.sin(Math.PI * t) * sag]; for (let i = 0; i <= 30; i++) g.lineTo(...q(i / 30)); g.stroke(); g.restore(); for (let i = 1; i < n; i++) { const [x, y] = q(i / n); leaf(x, y, 13, 5, Math.PI + (i % 2 ? 0.5 : -0.5), GR[i % 4], { edge: 0.8 }); } };
const flower = (x, y, r, col) => { for (let i = 0; i < 5; i++) { const a = (i * TAU) / 5; flat(col, E(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, r * 0.55, r * 0.4, a), { edge: 0.8, lift: 0.5 }); } flat('#f2ca62', E(x, y, r * 0.3, r * 0.3), { lift: 0.4 }); };
/** wood behind wood: paler further off */
function wood(seed, far = '#b7d3b4', mid = '#8fba94', y = 210) {
  sky('#e9eec9', '#cfe2c4'); const r = rng(seed); for (let i = 0; i < 9; i++) { const x = i * 88 + r() * 60 - 20; flat(shade(far, 0.12), R(x, -10, 12 + r() * 20, y + 10), { blur: 3, lift: 0 }); } for (let i = 0; i < 22; i++) leaf(i * 38 - 20 + r() * 20, 26 + r() * 34, 80, 26, Math.PI + (r() - 0.5) * 1.6, far, { blur: 1.4 });
  for (let i = 0; i < 20; i++) monstera(i * 42 - 10 + r() * 16, y + 14, 34 + r() * 18, (r() - 0.5) * 1.1, i % 2 ? mid : shade(mid, 0.12), { blur: 0.9 });
}
/** light falling in through the leaves */
const rays = xs => { const g = G(); g.save(); g.globalCompositeOperation = 'lighter'; g.filter = 'blur(9px)'; for (const [x, w] of xs) { const q = g.createLinearGradient(0, 0, 0, 300); q.addColorStop(0, 'rgba(255,240,170,.36)'); q.addColorStop(1, 'rgba(255,240,170,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(x, -5); g.lineTo(x + w, -5); g.lineTo(x + w * 2.2 - 70, 310); g.lineTo(x - 90, 310); g.fill(); } g.restore(); };
/* ---- the one long snake ---- */
const SN = '#ec8a5e', SN2 = '#f6d28a';
function snake(pts, w, o = {}) {
  const g = G(), path = () => { g.beginPath(); const m = i => [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2]; g.moveTo(...pts[0]); for (let i = 1; i < pts.length - 1; i++) g.quadraticCurveTo(...pts[i], ...(i === pts.length - 2 ? pts[i + 1] : m(i))); };
  g.save(); g.lineCap = o.cap || 'round'; g.lineJoin = 'round'; g.shadowColor = 'rgba(50,30,40,.4)'; g.shadowBlur = 8; g.shadowOffsetX = 3; g.shadowOffsetY = 5; g.strokeStyle = CREAM; g.lineWidth = w + 4; path(); g.stroke(); g.shadowColor = 'transparent'; g.strokeStyle = SN; g.lineWidth = w; path(); g.stroke(); g.lineCap = 'butt'; g.strokeStyle = SN2; g.setLineDash([w * 0.42, w * 0.95]); path(); g.stroke(); g.setLineDash([]); g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = w * 0.3; path(); g.stroke(); g.restore();
}
const HEAD = { w: 150, h: 130, draw(g, f) { piece(g, SN, S([[18, 78], [20, 36], [60, 16], [96, 26], [138, 56], [142, 88], [110, 108], [50, 108]])); piece(g, SN2, S([[50, 100], [70, 88], [136, 84], [138, 92], [110, 107], [60, 108]]), 0.4); ink(g, SN2, E(44, 38, 13, 7, -0.5)); ink(g, SN2, E(32, 66, 7, 11)); if (f) line(g, '#33262e', 4, [[72, 52], [79, 57], [87, 57], [94, 52]]); else { ink(g, CREAM, E(84, 50, 14, 15)); eye(g, 88, 51, 8); } ink(g, '#8a4a34', E(130, 70, 3, 2.4)); line(g, '#8A3D4C', 3.4, [[76, 86], [92, 92], [112, 91], [130, 82]]); ink(g, 'rgba(240,90,110,.4)', E(68, 78, 10, 6)); } };
const head = (x, y, h, f = 0, o = {}) => put(fig(HEAD, 'slang', f), x, y, h, { floor: false, ax: 0.2, ay: 0.55, ...o });
const parrot = (f, x, y, h, o) => put(beast('papegaai', f), x, y, h, { floor: false, ...o });
const note = (x, y, s, col = '#7a5a5e') => { const g = G(); g.save(); g.fillStyle = g.strokeStyle = col; g.lineWidth = s * 0.18; g.beginPath(); g.ellipse(x, y, s * 0.42, s * 0.32, -0.4, 0, TAU); g.fill(); g.beginPath(); g.moveTo(x + s * 0.36, y - s * 0.1); g.lineTo(x + s * 0.36, y - s * 1.2); g.quadraticCurveTo(x + s * 0.8, y - s * 0.9, x + s * 0.75, y - s * 0.5); g.stroke(); g.restore(); };
const front = () => { for (const [x, y, l, w, a, c] of [[-10, 356, 190, 50, 0.55, 4], [40, 372, 130, 40, 0.1, 2], [764, 360, 200, 52, -0.55, 4], [704, 376, 130, 40, -0.1, 2], [-16, -14, 150, 44, 2.5, 4], [770, -14, 150, 44, -2.5, 4]]) leaf(x, y, l, w, a, shade(GR[c], -0.18), { blur: 1.6 }); };
const pics = {};
/* 1: she lands, alone; somebody answers */
pics.jungle1 = () => {
  K.scene(750, 350); wood(3); ground('#b9c98a', '#7f8f5c', q => { q.moveTo(-20, 206); q.quadraticCurveTo(375, 188, 770, 208); q.lineTo(770, 370); q.lineTo(-20, 370); }, 0); flat('#e8d9ad', E(330, 288, 230, 44), { lift: 0.3 });
  trunk(96, -20, 246, 40); trunk(640, -20, 240, 46, '#7d5f48'); vine(96, 40, 640, 26, 60); rays([[250, 60], [400, 40]]);
  for (const [x, y, r, a, c] of [[36, 262, 54, -0.5, 0], [150, 252, 46, 0.4, 1], [586, 248, 50, -0.3, 1], [700, 262, 60, 0.4, 0], [664, 280, 40, -0.2, 3]]) monstera(x, y, r, a, GR[c]);
  // a log that is no log
  snake([[500, 262], [560, 236], [640, 262], [700, 292], [790, 270]], 30); for (const [x, y] of [[520, 268], [690, 304]]) leaf(x, y, 40, 11, 0.5, GR[1]);
  // where she came down: broken leaves, and her
  leaf(262, 300, 70, 20, -1.35, GR[3]); leaf(372, 304, 70, 20, 1.4, GR[1]); put(kid('anna', { pose: 'sit' }), 318, 310, 96);
  flat('#7d5f48', C(400, 128, 646, 104, 7, 10), { edge: 1.4 }); leaf(420, 124, 34, 10, -0.6, GR[1]); parrot(2, 470, 128, 82, { flip: true }); note(406, 74, 15); note(384, 100, 11); flower(120, 268, 11, '#ef8fae'); flower(612, 252, 10, '#f0a070'); front(); finish(0.24);
};
/* 2: over the gap: a bridge with a pattern */
pics.jungle2 = () => {
  K.scene(750, 350); wood(8); const g = G(); rays([[180, 50], [470, 70]]);
  flat('#6f9b8f', R(-10, 236, 770, 130), { lift: 0 }); g.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 12; i++) g.fillRect(250 + (i * 61) % 250, 262 + (i * 17) % 70, 26, 2.4);
  for (const s of [0, 1]) { const f = x => s ? 750 - x : x; flat('#8a7a58', S([[f(-40), 210], [f(200), 206], [f(236), 240], [f(214), 370], [f(-40), 380]]), { edge: 0 }); flat('#b9c98a', S([[f(-40), 200], [f(120), 194], [f(236), 206], [f(226), 232], [f(100), 240], [f(-40), 236]]), { edge: 1.2 }); }
  trunk(86, -20, 224, 44); trunk(668, -20, 224, 44, '#7d5f48'); for (const [x, y, r, a, c] of [[20, 236, 50, -0.4, 0], [150, 224, 38, 0.3, 3], [610, 226, 40, -0.3, 1], [728, 238, 54, 0.3, 0]]) monstera(x, y, r, a, GR[c]);
  snake([[86, 96], [40, 130], [96, 176], [180, 214], [280, 236], [375, 242], [470, 236], [570, 212], [650, 176], [706, 120], [650, 60], [690, -20]], 28);
  put(kid('anna', { pose: 'up' }), 366, 230, 92, { floor: false, rot: 0.05 }); parrot(1, 462, 150, 76, { flip: true }); vine(180, -6, 560, -6, 50); flower(196, 212, 10, '#ef8fae'); flower(560, 210, 10, '#f2ca62'); front(); finish(0.24);
};
/* 3: the doors; the snake lifts her to the bell */
pics.jungle3 = () => {
  K.scene(750, 440); const g = G(); sky('#dfe8c4', '#cfe0bf'); const r = rng(5);
  flat('#a99a86', R(-20, -20, 790, 400), { lift: 0 }); for (let y = 0; y < 8; y++) for (let i = 0; i < 12; i++) flat(['#b7a893', '#c0b29d', '#ad9e8a'][Math.floor(r() * 3)], R(-30 + i * 70 - (y % 2) * 34, -6 + y * 50, 65, 45, 6), { lift: 0.3 });
  for (const s of [-1, 1]) { const x0 = 400, x1 = 400 + s * 190; flat('#5d6f78', P([[x0, -20], [x1, -20], [x1 + s * 12, 384], [x0, 384]]), { edge: 2.4, lift: 1.6 }); for (let i = 0; i < 4; i++) flat(i % 2 ? '#7f97a0' : '#8ba4ac', P([[x0 + s * (8 + i * 46), -20], [x0 + s * (48 + i * 46), -20], [x0 + s * (48 + i * 46 + i * 3), 378], [x0 + s * (8 + i * 46 + i * 2), 378]]), { lift: 0.5 }); for (const y of [54, 250]) flat('#d8b45c', P([[x0 + s * 4, y], [x1 - s * 2, y + 3], [x1, y + 24], [x0 + s * 4, y + 20]]), { lift: 0.8, edge: 1 }); for (const y of [64, 260]) for (let i = 0; i < 4; i++) flat('#f0d690', E(x0 + s * (28 + i * 44), y, 6, 6), { lift: 0.4 }); }
  g.fillStyle = 'rgba(40,30,40,.6)'; g.fillRect(398.5, -20, 3, 400);
  flat('#46555c', R(448, 104, 92, 44, 8), { edge: 2 }); flat('#241c2c', R(453, 109, 82, 34, 6), { lift: 0 }); for (const x of [478, 508]) { g.fillStyle = '#fff8e8'; g.beginPath(); g.ellipse(x, 126, 12, 14, 0, 0, TAU); g.fill(); g.fillStyle = '#241a2c'; g.beginPath(); g.ellipse(x - 4, 128, 6.6, 8, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 2, 124, 2.4, 0, TAU); g.fill(); }
  flat('#46555c', q => { q.moveTo(436, 380); q.lineTo(436, 346); q.arc(454, 346, 18, Math.PI, 0); q.lineTo(472, 380); }, { edge: 2 }); flat('#fff6df', q => { q.moveTo(440, 380); q.lineTo(440, 347); q.arc(454, 347, 14, Math.PI, 0); q.lineTo(468, 380); }, { lift: 0 }); glow(454, 362, 44, '255,240,200', 0.4);
  ground('#b9c98a', '#7f8f5c', q => { q.moveTo(-20, 380); q.quadraticCurveTo(375, 368, 770, 380); q.lineTo(770, 460); q.lineTo(-20, 460); }, 0);
  // the bell
  flat('#7d5f48', C(140, 30, 262, 40, 6, 6), { edge: 1.4 }); g.strokeStyle = '#7d5f48'; g.lineWidth = 3; g.beginPath(); g.moveTo(238, 42); g.lineTo(238, 56); g.stroke(); flat('#e6b748', q => { q.moveTo(214, 110); q.quadraticCurveTo(222, 100, 222, 80); q.quadraticCurveTo(222, 56, 238, 56); q.quadraticCurveTo(254, 56, 254, 80); q.quadraticCurveTo(254, 100, 262, 110); q.closePath(); }, { edge: 1.6 }); flat('#b98a2e', E(238, 115, 7, 7), { edge: 1 });
  vine(560, 10, 780, 60, 40); vine(-20, 10, 130, 0, 60); for (const [x, y, rr, a, c] of [[24, 398, 58, -0.4, 0], [96, 404, 40, 0.3, 3], [656, 400, 48, -0.3, 1], [728, 410, 60, 0.3, 0]]) monstera(x, y, rr, a, GR[c]);
  snake([[-30, 330], [40, 420], [130, 428], [250, 420], [320, 388], [290, 330], [190, 320], [140, 280], [168, 236]], 30); head(166, 230, 74, 0, { rot: -0.12 }); put(kid('anna', { view: 'side', pose: 'up' }), 200, 196, 82, { floor: false }); parrot(0, 318, 424, 58, { flip: true });
  for (const [x, y, l, w, a, c] of [[-10, 456, 150, 44, 0.6, 4], [764, 460, 160, 46, -0.55, 4]]) leaf(x, y, l, w, a, shade(GR[c], -0.18), { blur: 1.6 }); finish(0.28);
};

/* ---- the park: the same park from behind (blank card, struts) and from the front ---- */
const W = '#f3eee4', W2 = '#e4dccd';
const strut = (x, y, h, w = 9) => { flat('#d6c7ab', P([[x - w * 0.5, y - h], [x + w * 0.5, y - h], [x + w, y], [x - w, y]]), { lift: 0.8 }); at(x, y - h, -0.07, 1, () => flat('#c9dadb', R(-w * 1.5, -4, w * 3, 8), { lift: 0.2 })); };
function park(on) {
  const g = G(), k = (c, w = W) => (on ? c : w);
  // the hills of the roller coaster
  const top = x => 128 - 62 * Math.max(0, Math.sin((x - 380) / 58)) * (x > 560 ? 0.55 : 1) - (x - 380) * 0.02; for (let x = 392; x < 750; x += 22) flat(k('#c9a9e0', W2), R(x, top(x), 4, 200 - top(x)), { lift: 0.4 });
  g.save(); g.shadowColor = 'rgba(50,30,60,.35)'; g.shadowBlur = 5; g.shadowOffsetY = 4; g.strokeStyle = k('#ef6f8e'); g.lineWidth = 9; g.beginPath(); for (let x = 380; x < 770; x += 4) g.lineTo(x, top(x)); g.stroke(); g.restore();
  // the big wheel
  const cx = 150, cy = 112, rr = 88; flat(k('#7fa8d8', W2), P([[cx - 6, cy], [cx + 6, cy], [cx + 52, 214], [cx + 38, 214], [cx, cy + 24], [cx - 38, 214], [cx - 52, 214]]), { edge: 1 }); g.save(); g.shadowColor = 'rgba(50,30,60,.35)'; g.shadowBlur = 5; g.shadowOffsetY = 3; g.strokeStyle = k('#f2ca62'); g.lineWidth = 7; g.beginPath(); g.arc(cx, cy, rr, 0, TAU); g.stroke(); g.lineWidth = 3; for (let i = 0; i < 10; i++) { const a = (i * TAU) / 10 + 0.2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); g.stroke(); } g.restore();
  for (let i = 0; i < 10; i++) { const a = (i * TAU) / 10 + 0.2, x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr; flat(k(COL[i % 6]), q => { q.arc(x, y + 4, 12, 0, Math.PI); q.closePath(); }, { edge: 1 }); flat(k('#fff6ea', W2), P([[x - 14, y - 6], [x + 14, y - 6], [x, y - 17]]), { edge: 0.8, lift: 0.5 }); } flat(k('#ef6f8e', W2), E(cx, cy, 11, 11), { edge: 1 });
  ground(on ? '#e9c9b8' : '#ece7dd', on ? '#a06a80' : '#c9c0b0', q => { q.moveTo(-20, 204); q.quadraticCurveTo(375, 178, 770, 204); q.lineTo(770, 460); q.lineTo(-20, 460); }, 0);
  // the merry-go-round
  const mx = 370, my = 236; for (const x of [-62, -22, 22, 62]) flat(k('#fff6ea', W2), R(mx + x - 3, my - 84, 6, 84), { lift: 0.4 }); if (on) { put(baby(0, 'draw'), mx - 40, my - 6, 46, { sh: 0.4, floor: false }); put(beast('zwaan', 0), mx + 42, my - 4, 44, { sh: 0.4, floor: false }); } else for (const s of [-1, 1]) put(blankOf(baby(0), 'b0'), mx + s * 42, my - 6, 46, { sh: 0.6, floor: false }); flat(k('#8fd0c2'), E(mx, my + 2, 92, 14), { edge: 1.4 }); flat(k('#ef8fae'), P([[mx - 98, my - 82], [mx, my - 142], [mx + 98, my - 82]]), { edge: 1.6 }); if (on) for (const [a, b] of [[-60, -26], [14, 48]]) { g.fillStyle = '#fff6ea'; g.beginPath(); g.moveTo(mx, my - 141); g.lineTo(mx + a, my - 82); g.lineTo(mx + b, my - 82); g.fill(); } for (let i = 0; i < 9; i++) flat(k(i % 2 ? '#fff6ea' : '#f2ca62', i % 2 ? W : W2), q => { q.arc(mx - 88 + i * 22, my - 83, 11, 0, Math.PI); q.closePath(); }, { lift: 0.5 }); flat(k('#f2ca62', W2), P([[mx, my - 162], [mx + 22, my - 154], [mx, my - 146]]), { lift: 0.4 });
  if (!on) strut(mx, my + 14, 86, 11);
}
const bl = new Map();
function blankOf(c, key) { if (bl.has(key)) return bl.get(key); const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; o.lw = c.lw; o.lh = c.lh; const q = o.getContext('2d'); q.drawImage(c, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = W; q.fillRect(0, 0, o.width, o.height); bl.set(key, o); return o; }
const folk = [[() => beast('flamingo', 0), 'fl', 560, 268, 92], [() => c3('alpaca', 0), 'al', 636, 286, 100], [() => c3('kind', 0), 'ki', 700, 312, 84], [() => c3('ijsverkoper', 0), 'ij', 64, 290, 108], [() => beast('pauw', 0), 'pa', 196, 270, 76]];
const mark = (x, y, k, d) => { const g = G(); g.save(); g.translate(x, y); g.scale(k, k * 0.6); d(g); g.restore(); };
/* 4: behind the doors: the back of everything */
pics.park1 = () => {
  K.scene(750, 420); sky('#dfe3e2', '#f4efe6'); park(false); const g = G();
  for (const [c, k, x, y, h] of folk) { put(blankOf(c(), k), x, y, h); strut(x, y, h * 0.52, h * 0.075); }
  // her steps are the only colour there is
  flat('#4fa3d8', S([[250, 372], [310, 356], [372, 366], [366, 390], [300, 396], [256, 388]]), { lift: 0.2 }); at(238, 366, -1.3, 1, () => { flat('#c9d2d6', R(-15, -20, 30, 40, 3), { edge: 1.5 }); flat('#4fa3d8', R(-15, -8, 30, 12), { lift: 0 }); });
  for (let i = 0; i < 9; i++) mark(384 + i * 13, 366 - i * 4 + (i % 2 ? 8 : -3), 1 - i * 0.02, () => { g.rotate(1.15); foot(0, 0, 8, Math.PI, '#4fa3d8'); });
  put(kid('anna', { view: 'side', pose: 'think' }), 510, 366, 100); parrot(0, 450, 398, 56); dusk('#f0f0f2'); finish(0.16);
};
/* 5: everything turned round, and three parcels in her own paper */
pics.park2 = () => {
  K.scene(750, 420); sky('#5563ac', '#e0a0aa'); park(true); dusk('#b4b0e2'); const g = G(); glow(370, 180, 170, '255,200,120', 0.5); glow(150, 112, 130, '255,200,120', 0.35); glow(560, 100, 150, '255,170,150', 0.3);
  for (let i = 0; i < 20; i++) { const a = (i * TAU) / 20; flat('#fff2b8', E(150 + Math.cos(a) * 88, 112 + Math.sin(a) * 88, 2.4, 2.4), { lift: 0 }); glow(150 + Math.cos(a) * 88, 112 + Math.sin(a) * 88, 10, '255,210,120', 0.6); }
  for (const [c, k, x, y, h] of folk) put(k === 'fl' ? beast('flamingo', 2) : k === 'pa' ? beast('pauw', 1) : c(), x, y, h);
  const pap = (b, seed, s) => { flat('#fffaf0', b, { edge: 1.6, lift: 1.4 }); g.save(); g.beginPath(); b(g); g.clip(); const r = rng(seed); for (let i = 0; i < 150; i++) { const x = 180 + r() * 380, y = 260 + r() * 140, c = ['#4fa3d8', '#ef6f8e', '#5dbb8a', '#f0b429'][i % 4]; g.save(); g.translate(x, y); g.rotate(r() * 6); if (i % 3) foot(0, 0, 6 * s, 0, c); else { g.fillStyle = c; g.beginPath(); P(Array.from({ length: 10 }, (_, j) => { const a = (j * Math.PI) / 5, q = j % 2 ? 4 : 9; return [Math.cos(a) * q * s, Math.sin(a) * q * s]; }))(g); g.fill(); } g.restore(); } g.restore(); };
  // the unicorn's parcel: hooves, tail and horn stick out
  g.fillStyle = 'rgba(60,30,60,.3)'; for (const [x, w] of [[250, 62], [386, 44], [486, 44]]) { g.beginPath(); g.ellipse(x + 6, 388, w, 9, 0, 0, TAU); g.fill(); }
  for (const x of [222, 238, 262, 278]) { flat('#f4ecdc', C(x, 360, x, 380, 6), { edge: 1 }); flat('#a98fd0', E(x + 1, 385, 7.5, 4.6), { edge: 1 }); } for (const [x, y, c] of [[190, 332, '#f4a6c4'], [184, 344, '#bba6ea'], [188, 356, '#9ed9cf']]) flat(c, E(x, y, 12, 8, -0.4), { edge: 1 }); flat('#e6b748', P([[288, 298], [302, 262], [303, 300]]), { edge: 1.2 });
  pap(S([[196, 330], [204, 304], [262, 306], [276, 286], [316, 288], [322, 318], [300, 340], [296, 372], [208, 374]]), 3, 1); flat('#ef6f8e', R(243, 304, 10, 69), { lift: 0.2 }); bow(248, 302, 15);
  // her sister's: two feet and a ponytail
  for (const x of [376, 396]) { flat('#f0c8a4', C(x, 364, x, 380, 5), { edge: 1 }); flat('#d8456e', E(x + 3, 385, 9.5, 5), { edge: 1 }); } flat('#7a4a2c', S([[356, 268], [334, 270], [326, 296], [336, 316], [346, 298]]), { edge: 1.2 });
  pap(S([[352, 366], [350, 290], [352, 258], [386, 244], [422, 258], [424, 290], [420, 366], [386, 376]]), 9, 1); flat('#8fd0c2', q => { q.moveTo(351, 306); q.lineTo(424, 306); q.lineTo(424, 316); q.lineTo(351, 316); }, { lift: 0.2 }); bow(388, 310, 15, '#8fd0c2');
  // the star
  glow(486, 330, 84, '255,226,130', 0.7); pap(P(Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? 27 : 54; return [486 + Math.cos(a) * q, 338 + Math.sin(a) * q]; })), 5, 0.9); bow(486, 338, 15, '#f2a03d');
  put(kid('anna', { view: 'side', pose: 'up' }), 92, 392, 100); parrot(1, 566, 384, 70, { flip: true }); confetti(80, 0, 0, 750, 400, 21, 3.4); finish(0.28);
};
const n = new URLSearchParams(location.search).get('pic') || 'jungle1';
await pics[n](); window.ready = true;
