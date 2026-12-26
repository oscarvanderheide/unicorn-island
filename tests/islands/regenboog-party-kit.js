// The drawing kit for the plan's pictures: flat paper in two dimensions, with the game's own figures (game/cut.js).
import { E, S, C, U, P, TAU, piece, ink, line, eye, cutout, paperCanvas, rng } from '../../game/cut.js';
import { FIGS, babyPose } from '../../game/figures.js';
import { drawKid } from '../../game/kids.js';
import { ANIMALS2 } from '../../game/animals2.js';
import { CARDS3 } from '../../game/cards3.js';
import { GOMBEER } from '../../game/gummy.js';
import { CLOUD, LOLLY, CANE, swirlDisc } from '../../game/sweetcards.js';
import { FLOSS } from '../../game/flowercards.js';
import { LOSTSTAR, MAMA_KEY } from '../../game/loststar.js';
import * as BIS from '../../game/biscuit-cards.js';
export { E, S, C, U, P, TAU, piece, ink, line, eye, cutout, rng, FIGS, babyPose, drawKid, ANIMALS2, CARDS3, GOMBEER, CLOUD, LOLLY, CANE, FLOSS, LOSTSTAR, MAMA_KEY, swirlDisc, BIS };
export const CREAM = '#f7f1e5';
const grain = paperCanvas(512, 7), sheet = paperCanvas(512, 3, 1100, 1.25);
export let g, W, H;
export function scene(w, h, k = 2) {
  const c = document.createElement('canvas'); c.width = w * k; c.height = h * k; document.body.append(c);
  g = c.getContext('2d'); g.scale(k, k); g.colour = true; W = w; H = h; return c;
}
export const use = (ctx, w, h) => { g = ctx; W = w; H = h; };
/* ---- cards ---- */
const made = new Map();
export function card(key, w, h, draw, border = 5, s = 3) {
  if (!made.has(key)) { const c = cutout(w, h, draw, grain, s, border); c.lw = w; c.lh = h; made.set(key, c); }
  return made.get(key);
}
/** a card with its foot at (x, y), `h` high */
export function put(c, x, y, h, { flip = false, rot = 0, blur = 0, sh = 1, alpha = 1, ax = 0.5, ay = 0.97, floor = true, sx = 1, sy = 1 } = {}) {
  const w = (h * c.lw) / c.lh;
  if (floor && sh) { g.save(); g.filter = 'blur(2.5px)'; g.fillStyle = 'rgba(70,40,60,.28)'; g.beginPath(); g.ellipse(x + h * 0.07, y, w * 0.34, Math.max(2, h * 0.055), 0, 0, TAU); g.fill(); g.restore(); }
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(flip ? -sx : sx, sy); g.globalAlpha = alpha;
  if (blur) g.filter = `blur(${blur}px)`;
  if (sh) { g.shadowColor = 'rgba(60,35,50,.35)'; g.shadowBlur = 7 * sh; g.shadowOffsetX = 4 * sh; g.shadowOffsetY = 5 * sh; }
  g.drawImage(c, -w * ax, -h * ay, w, h); g.restore();
}
export const kid = (who, o = {}, eyes) => { const f = FIGS[who]; return card(`kid${who}${JSON.stringify(o)}`, f.w, f.h, q => drawKid(q, who, o)); };
export const HAT = { head: 'feesthoed' };
export const fig = (spec, name, f = 0, view = 'draw') => card(`${name}/${f}/${view}`, spec.w, spec.h, q => spec[view](q, f), spec.border || 5);
export const baby = (pose, view = 'draw') => fig(FIGS.baby, 'baby', typeof pose === 'string' ? babyPose(pose) : pose || 0, view);
export const bear = (f = 0) => fig(GOMBEER, 'bear', f);
export const beast = (n, f = 0) => fig(ANIMALS2[n], n, f);
export const c3 = (n, f = 0) => fig(CARDS3[n], 'c3' + n, f);
const meshCanvas = new Map();
export function biscuit(key, make) {
  if (!meshCanvas.has(key)) { const m = make(); let t; m.traverse ? m.traverse(o => { const mm = o.material && (Array.isArray(o.material) ? o.material : [o.material]).find(q => q.map); if (mm && !t) t = mm.map.image; }) : 0; t.lw = t.width; t.lh = t.height; meshCanvas.set(key, t); }
  return meshCanvas.get(key);
}
/* ---- paper laid straight into the scene ---- */
export function flat(col, build, { lift = 1, edge = 0, blur = 0, ecol = CREAM } = {}) {
  g.save(); if (blur) g.filter = `blur(${blur}px)`;
  if (lift) { g.shadowColor = 'rgba(60,35,50,.34)'; g.shadowBlur = 4 + 5 * lift; g.shadowOffsetX = 2 * lift; g.shadowOffsetY = 3 * lift; }
  g.beginPath(); build(g);
  if (edge) { g.strokeStyle = ecol; g.lineWidth = edge * 2; g.lineJoin = 'round'; g.stroke(); }
  g.fillStyle = col; g.fill(); g.restore();
  if (edge && !blur) { g.save(); g.beginPath(); build(g); g.fillStyle = col; g.fill(); g.restore(); }
}
/** ground seen aslant with a cut edge under it */
export function ground(col, side, build, d = 8, o = {}) {
  g.save(); g.translate(0, d); flat(side, build, { lift: 1.4, ...o }); g.restore(); flat(col, build, { lift: 0, ...o });
}
export const R = (x, y, w, h, r = 0) => q => { q.moveTo(x + r, y); q.arcTo(x + w, y, x + w, y + h, r); q.arcTo(x + w, y + h, x, y + h, r); q.arcTo(x, y + h, x, y, r); q.arcTo(x, y, x + w, y, r); q.closePath(); };
export const sky = (a, b) => { const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(0, 0, W, H); };
export function glow(x, y, r, col = '255,214,130', a = 0.8) { g.save(); g.globalCompositeOperation = 'lighter'; const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${col},${a})`); q.addColorStop(0.4, `rgba(${col},${a * 0.32})`); q.addColorStop(1, `rgba(${col},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); }
export function dusk(col = '#6b6fb8') { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = col; g.fillRect(0, 0, W, H); g.restore(); }
export function finish(vig = 0.2) {
  g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.5; const p = g.createPattern(sheet, 'repeat'); g.save(); g.scale(0.7, 0.7); g.fillStyle = p; g.fillRect(0, 0, W / 0.7, H / 0.7); g.restore();
  g.globalAlpha = 1; const q = g.createRadialGradient(W / 2, H * 0.5, Math.min(W, H) * 0.4, W / 2, H / 2, Math.hypot(W, H) * 0.58); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(1, `rgba(${255 - 255 * vig},${245 - 255 * vig},${240 - 235 * vig},1)`); g.fillStyle = q; g.fillRect(0, 0, W, H); g.restore();
}
/* ---- party things ---- */
export const COL = ['#ef8fae', '#8fd0c2', '#f2ca62', '#b8a0e6', '#f0a070', '#8fbfe8'];
export function bunting(x0, y0, x1, y1, sag, n = 10, s = 13, o = {}) {
  const at = t => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + Math.sin(Math.PI * t) * sag];
  g.save(); g.strokeStyle = '#8a6250'; g.lineWidth = 1.2; g.beginPath(); for (let i = 0; i <= 30; i++) g.lineTo(...at(i / 30)); g.stroke(); g.restore();
  for (let i = 0; i < n; i++) { const [x, y] = at((i + 0.5) / n); flat(COL[i % 6], P([[x - s * 0.5, y], [x + s * 0.5, y + 0.5], [x, y + s * 1.15]]), { lift: 0.5, edge: 1, ...o }); }
}
export function balloon(x, y, r, col, tx, ty, kind = 'round', o = {}) {
  if (tx !== undefined) { g.save(); g.strokeStyle = 'rgba(255,250,240,.9)'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(x, y + r); g.quadraticCurveTo(x + (tx - x) * 0.2, y + (ty - y) * 0.6, tx, ty); g.stroke(); g.restore(); }
  const shapes = {
    round: E(x, y, r * 0.88, r),
    heart: q => { q.moveTo(x, y + r); q.bezierCurveTo(x - r * 1.5, y, x - r * 0.9, y - r * 1.15, x, y - r * 0.45); q.bezierCurveTo(x + r * 0.9, y - r * 1.15, x + r * 1.5, y, x, y + r); },
    star: P(Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, k = i % 2 ? 0.58 : 1.12; return [x + Math.cos(a) * r * k, y + Math.sin(a) * r * k]; })),
    bear: U(E(x, y, r * 0.86, r * 0.8), E(x - r * 0.62, y - r * 0.62, r * 0.34, r * 0.34), E(x + r * 0.62, y - r * 0.62, r * 0.34, r * 0.34)),
    fish: U(E(x, y, r * 1.05, r * 0.72), P([[x - r * 0.8, y], [x - r * 1.6, y - r * 0.6], [x - r * 1.6, y + r * 0.6]]))
  };
  flat(col, P([[x - r * 0.14, y + r * 1.14], [x + r * 0.14, y + r * 1.14], [x, y + r * 0.9]]), { lift: 0, edge: 0 });
  flat(col, shapes[kind], { lift: 1, edge: Math.max(1, r * 0.07), ...o });
  g.save(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(x - r * 0.34, y - r * 0.36, r * 0.13, r * 0.24, 0.6, 0, TAU); g.fill();
  if (kind === 'bear') { g.fillStyle = '#33262e'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * r * 0.3, y - r * 0.1, r * 0.08, r * 0.1, 0, 0, TAU); g.fill(); } g.beginPath(); g.ellipse(x, y + r * 0.2, r * 0.13, r * 0.09, 0, 0, TAU); g.fill(); }
  if (kind === 'fish') { g.fillStyle = '#33262e'; g.beginPath(); g.ellipse(x + r * 0.55, y - r * 0.15, r * 0.09, r * 0.11, 0, 0, TAU); g.fill(); }
  g.restore();
}
/** wrapping paper: a pattern of prints inside a path */
export function printed(build, col, prints, seed = 1, o = {}) {
  flat(col, build, { edge: 1.6, ...o }); g.save(); g.beginPath(); build(g); g.clip(); prints(rng(seed)); g.restore();
}
export const foot = (x, y, s, a, col) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = col; g.beginPath(); g.ellipse(0, 0, s * 0.42, s * 0.7, 0, 0, TAU); g.ellipse(0, s * 0.95, s * 0.3, s * 0.32, 0, 0, TAU); g.fill(); g.restore(); };
export const hoof = (x, y, s, a, col) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = col; g.beginPath(); g.moveTo(0, s * 0.8); g.bezierCurveTo(-s, 0, -s * 0.7, -s * 0.9, 0, -s * 0.3); g.bezierCurveTo(s * 0.7, -s * 0.9, s, 0, 0, s * 0.8); g.fill(); g.restore(); };
export const prints = (x, y, w, h, n = 14, s = 4) => r => { for (let i = 0; i < n; i++) { const a = x + r() * w, b = y + r() * h, c = ['#ef6f8e', '#4fa3d8', '#f0b429', '#5dbb8a'][i % 4]; (i % 3 ? foot : hoof)(a, b, s, r() * 6, c); } };
export function bow(x, y, s, col = '#ef6f8e') {
  flat(col, U(S([[x, y], [x - s, y - s * 0.75], [x - s * 1.15, y + s * 0.1], [x - s * 0.8, y + s * 0.45]]), S([[x, y], [x + s, y - s * 0.75], [x + s * 1.15, y + s * 0.1], [x + s * 0.8, y + s * 0.45]])), { lift: 0.5, edge: 0.8 });
  flat(col, E(x, y, s * 0.26, s * 0.26), { lift: 0.4, edge: 0.6 });
}
export function gift(x, y, w, h, col, rib, seed = 1, pr = true) {
  printed(R(x - w / 2, y - h, w, h, 2), col, pr ? prints(x - w / 2, y - h, w, h, Math.round((w * h) / 170), Math.min(w, h) * 0.09) : () => {}, seed);
  flat(rib, R(x - w * 0.08, y - h, w * 0.16, h), { lift: 0 }); flat(rib, R(x - w / 2, y - h * 0.6, w, h * 0.13), { lift: 0 }); bow(x, y - h - 1, Math.min(w, h) * 0.26, rib);
}
export function confetti(n, x, y, w, h, seed = 5, s = 3.4) { const r = rng(seed); for (let i = 0; i < n; i++) { g.save(); g.translate(x + r() * w, y + r() * h); g.rotate(r() * 6); g.shadowColor = 'rgba(60,35,50,.3)'; g.shadowBlur = 2; g.shadowOffsetY = 1.5; g.fillStyle = COL[i % 6]; const k = s * (0.6 + r() * 0.7); r() < 0.5 ? g.fillRect(-k, -k * 0.5, k * 2, k) : (g.beginPath(), g.ellipse(0, 0, k * 0.8, k * 0.6, 0, 0, TAU), g.fill()); g.restore(); } }
export function streamer(x, y, l, col, a = 6, turns = 5) { g.save(); g.strokeStyle = CREAM; g.lineCap = 'round'; for (const [c, w] of [[CREAM, 5.4], [col, 3.8]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let i = 0; i <= 60; i++) g.lineTo(x + Math.sin((i / 60) * TAU * turns) * a * (0.5 + i / 90), y + (i / 60) * l); g.stroke(); } g.restore(); }
/* ---- the cake: tiers of pleated paper, like a paper lantern ---- */
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
export { shade };
export function tier(cx, yb, r, h, col, { e = 0.2, n = 22, drip = true, icing = CREAM, r2 = r, wins = 0, lit = false, eyes = true, band } = {}) {
  const yt = yb - h, sil = q => { q.moveTo(cx - r2, yt); q.lineTo(cx - r, yb); q.ellipse(cx, yb, r, r * e, 0, Math.PI, 0, true); q.lineTo(cx + r2, yt); q.ellipse(cx, yt, r2, r2 * e, 0, 0, Math.PI, true); q.closePath(); };
  flat(col, sil, { lift: 1.6, edge: 1.6 });
  g.save(); g.beginPath(); sil(g); g.clip();
  for (let i = 0; i < n; i++) { const a = (Math.PI * i) / n, b = (Math.PI * (i + 1)) / n, p = (q, y, rr) => [cx - rr * Math.cos(q), y + rr * e * Math.sin(q)]; g.fillStyle = i % 2 ? shade(col, -0.13) : shade(col, 0.1); g.beginPath(); g.moveTo(...p(a, yt, r2)); g.lineTo(...p(b, yt, r2)); g.lineTo(...p(b, yb, r)); g.lineTo(...p(a, yb, r)); g.fill(); }
  const q = g.createLinearGradient(cx - r, 0, cx + r, 0); q.addColorStop(0, 'rgba(80,30,60,.22)'); q.addColorStop(0.3, 'rgba(255,255,255,.12)'); q.addColorStop(1, 'rgba(80,30,60,.3)'); g.fillStyle = q; g.fillRect(cx - r - 4, yt - r, 2 * r + 8, h + 2 * r);
  if (band) band(cx, yt, yb, r, e);
  g.restore();
  for (let i = 0; i < wins; i++) { const a = Math.PI * ((i + 1) / (wins + 1)), x = cx - r * 0.96 * Math.cos(a), y = yb - h * 0.2 + r * e * Math.sin(a) * 0.9, w = Math.min(h * 0.34, (r * 1.1) / wins) * (0.55 + 0.45 * Math.sin(a)), hh = h * 0.5; win(x, y, w, hh, lit, eyes); }
  flat(shade(icing, 0), E(cx, yt, r2 * 1.03, r2 * e * 1.03), { lift: 0.6, edge: 0 });
  if (drip && h > r * 0.12) { const m = Math.max(9, Math.round(n * 0.62)); const u = q2 => { q2.moveTo(cx - r2 * 1.03, yt); for (let i = 0; i < m; i++) { const a = (Math.PI * (i + 0.5)) / m, x = cx - r2 * 1.03 * Math.cos(a), y = yt + r2 * e * 1.03 * Math.sin(a), w = ((Math.PI * r2) / m) * 0.56 * Math.max(0.25, Math.sin(a)), l = h * (0.1 + 0.11 * ((i * 7) % 3)); q2.moveTo(x - w, y - 3); q2.lineTo(x - w, y + l); q2.arc(x, y + l, w, Math.PI, 0, true); q2.lineTo(x + w, y - 3); } }; flat(icing, u, { lift: 0.8 }); }
  flat(shade(icing, 0.3), E(cx, yt, r2 * 0.99, r2 * e * 0.96), { lift: 0 });
}
export function win(x, y, w, h, lit, eyes) {
  const b = q => { q.moveTo(x - w / 2, y); q.lineTo(x - w / 2, y - h + w / 2); q.arc(x, y - h + w / 2, w / 2, Math.PI, 0); q.lineTo(x + w / 2, y); q.closePath(); };
  flat(lit ? '#ffd97a' : '#5a3a4a', b, { lift: 0.4, edge: 1.4 });
  if (eyes && !lit) for (const s of [-1, 1]) { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x + s * w * 0.17, y - h * 0.5, w * 0.11, w * 0.13, 0, 0, TAU); g.fill(); g.fillStyle = '#33262e'; g.beginPath(); g.ellipse(x + s * w * 0.17 + w * 0.03, y - h * 0.5, w * 0.055, w * 0.07, 0, 0, TAU); g.fill(); }
}
export const TIERS = ['#ee8fa8', '#8fcfc0', '#f3cd6b', '#b9a3e8'];
export const star = () => fig({ ...LOSTSTAR, border: 6 }, 'star', 0);
export function candle(x, y, h, w = h * 0.2) { flat('#fbf5ea', R(x - w / 2, y - h, w, h, 1.5), { edge: 1, lift: 0.8 }); g.save(); g.beginPath(); R(x - w / 2, y - h, w, h, 1.5)(g); g.clip(); g.strokeStyle = '#ef6f8e'; g.lineWidth = w * 0.3; for (let i = -1; i < 7; i++) { g.beginPath(); g.moveTo(x - w, y - h + i * w * 0.9 + w); g.lineTo(x + w, y - h + i * w * 0.9); g.stroke(); } g.restore(); }
/** the whole cake; open 0 (folded, a stack of pleats) to 1; returns the y of its top */
export function cake(cx, yb, r, { open = 1, lit = false, wins = true, n = 4, th = 0.62, bands = [], e = 0.2 } = {}) {
  let y = yb, rr = r; const o = Array.isArray(open) ? open : [open, open, open, open];
  for (let i = 0; i < n; i++) { const full = rr * 2 * th * 0.62, h = full * (0.1 + 0.9 * o[i]); tier(cx, y, rr, h, TIERS[i], { wins: wins && o[i] > 0.7 ? [5, 4, 3, 2][i] : 0, lit, drip: o[i] > 0.4, n: [30, 24, 20, 16][i], band: bands[i], e }); y -= h; rr *= 0.76; }
  return y;
}
export function stand(cx, y, r, h, col = '#fbf5ea') { flat(shade(col, -0.12), P([[cx - r * 0.16, y - h], [cx + r * 0.16, y - h], [cx + r * 0.4, y], [cx - r * 0.4, y]]), { edge: 1 }); g.save(); g.translate(0, 3); flat(shade(col, -0.18), E(cx, y - h, r, r * 0.2)); g.restore(); flat(col, E(cx, y - h, r, r * 0.2), { edge: 1, lift: 0.5 }); }
/* ---- houses, trees ---- */
export function house(x, y, w, h, wall, roof, o = {}) {
  flat(wall, R(x - w / 2, y - h, w, h, 3), { edge: 2, ...o }); flat(roof, P([[x - w * 0.62, y - h * 0.94], [x + w * 0.62, y - h * 0.94], [x + w * 0.3, y - h * 1.5], [x - w * 0.3, y - h * 1.5]]), { edge: 2, ...o });
  if (!o.blur) { for (let i = 0; i < 9; i++) flat(CREAM, E(x - w * 0.58 + (i * w * 1.16) / 8, y - h * 0.93, w * 0.085, w * 0.07), { lift: 0.4 }); win(x - w * 0.24, y - h * 0.4, w * 0.2, h * 0.32, false, o.eyes !== false); win(x + w * 0.24, y - h * 0.4, w * 0.2, h * 0.32, false, false); flat('#8a4a4c', q => { const a = w * 0.2; q.moveTo(x - a / 2, y); q.lineTo(x - a / 2, y - h * 0.42); q.arc(x, y - h * 0.42, a / 2, Math.PI, 0); q.lineTo(x + a / 2, y); }, { edge: 1.4, lift: 0.5 }); }
}
export const plant = (spec, name, v, x, y, h, o) => put(card(`${name}${v}`, spec.w, spec.h, q => spec.draw(q, v), spec.border || 4), x, y, h, o);
export const lolly = (v, x, y, h, o) => plant(LOLLY, 'lolly', v, x, y, h, o);
export const cloud = (x, y, h, o = {}) => plant(CLOUD, 'cloud', 0, x, y, h, { floor: false, ...o });
export const cane = (x, y, h, o) => plant(CANE, 'cane', 0, x, y, h, o);
export function flossTree(x, y, s, col, o = {}) {
  const tr = o.bare ? '#d9b48a' : '#e9c9a0'; flat(tr, P([[x - s * 0.05, y - s * 0.5], [x + s * 0.05, y - s * 0.5], [x + s * 0.09, y], [x - s * 0.09, y]]), { edge: 1.4, blur: o.blur });
  const b = [[0, -0.98, 0.26], [-0.24, -0.82, 0.24], [0.25, -0.83, 0.23], [-0.33, -0.6, 0.21], [0.33, -0.6, 0.21], [0, -0.62, 0.3]];
  flat(shade(col, -0.08), U(...b.map(([a, c, r]) => E(x + a * s, y + c * s, r * s, r * s * 0.86))), { edge: 2, blur: o.blur }); if (o.blur) return;
  flat(col, U(...b.map(([a, c, r]) => E(x + a * s - s * 0.02, y + c * s - s * 0.03, r * s * 0.86, r * s * 0.72))), { lift: 0 });
  g.save(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = s * 0.022; g.lineCap = 'round'; for (const [a, c, r] of b) { g.beginPath(); g.arc(x + a * s, y + c * s, r * s * 0.5, 3.6, 5.6); g.stroke(); } g.restore();
}
export function hatOn(x, y, s, rot = 0, col = '#ef6f8e') { g.save(); g.translate(x, y); g.rotate(rot); flat(col, P([[-s * 0.42, 0], [s * 0.42, 0], [0, -s]]), { edge: 1, lift: 0.5 }); for (const [a, b] of [[-0.12, -0.25], [0.15, -0.2], [0, -0.55]]) { g.fillStyle = '#fbe9a8'; g.beginPath(); g.arc(a * s, b * s, s * 0.07, 0, TAU); g.fill(); } flat('#fbf5ea', E(0, -s, s * 0.14, s * 0.14), { lift: 0.3 }); g.restore(); }
/** a thought cloud over somebody */
export function thought(x, y, w, h, tx, ty, draw, col = '#fffdf6') {
  for (const [k, r] of [[0.22, 3.2], [0.5, 5], [0.8, 7]]) flat(col, E(tx + (x - tx) * k * 0.7, ty + (y + h * 0.42 - ty) * k, r, r * 0.86), { lift: 0.7 });
  const b = []; for (let i = 0; i < 11; i++) { const a = (i / 11) * TAU; b.push(E(x + Math.cos(a) * w * 0.4, y + Math.sin(a) * h * 0.34, w * 0.15, h * 0.2)); } b.push(E(x, y, w * 0.45, h * 0.4)); flat(col, U(...b), { lift: 1.3 }); draw();
}
export function panel(x, y, w, h, draw) { g.save(); g.shadowColor = 'rgba(70,45,50,.35)'; g.shadowBlur = 8; g.shadowOffsetY = 3; g.fillStyle = CREAM; g.fillRect(x - 5, y - 5, w + 10, h + 10); g.restore(); const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2; const main = [g, W, H], q = c.getContext('2d'); q.scale(2, 2); q.colour = true; g = q; W = w; H = h; draw(); finish(0.12); [g, W, H] = main; g.drawImage(c, x, y, w, h); }
