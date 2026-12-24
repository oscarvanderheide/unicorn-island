// Flat paper drawn on a canvas of its own: what the sweet works' wall is made of (sweetworks.js).
import { cutout, paperCanvas } from './cut.js';
import { FIGS, babyPose } from './figures.js';
import { drawKid } from './kids.js';
import { GOMBEER } from './gummy.js';
const CREAM = '#f7f1e5';
const grain = paperCanvas(512, 7),
  sheet = paperCanvas(512, 3, 1100, 1.25);
export let g, W, H;
export const use = (ctx, w, h) => {
  g = ctx;
  W = w;
  H = h;
};
/* ---- cards ---- */
const made = new Map();
export function card(key, w, h, draw, border = 5, s = 3) {
  if (!made.has(key)) {
    const c = cutout(w, h, draw, grain, s, border);
    c.lw = w;
    c.lh = h;
    made.set(key, c);
  }
  return made.get(key);
}
export const kid = (who, o = {}, eyes) => {
  const f = FIGS[who];
  return card(`kid${who}${JSON.stringify(o)}`, f.w, f.h, q => drawKid(q, who, o));
};
export const fig = (spec, name, f = 0, view = 'draw') =>
  card(`${name}/${f}/${view}`, spec.w, spec.h, q => spec[view](q, f), spec.border || 5);
export const baby = (pose, view = 'draw') =>
  fig(FIGS.baby, 'baby', typeof pose === 'string' ? babyPose(pose) : pose || 0, view);
export const bear = (f = 0) => fig(GOMBEER, 'bear', f);
/* ---- paper laid straight into the scene ---- */
export function flat(col, build, { lift = 1, edge = 0, blur = 0, ecol = CREAM } = {}) {
  g.save();
  if (blur) g.filter = `blur(${blur}px)`;
  if (lift) {
    g.shadowColor = 'rgba(60,35,50,.34)';
    g.shadowBlur = 4 + 5 * lift;
    g.shadowOffsetX = 2 * lift;
    g.shadowOffsetY = 3 * lift;
  }
  g.beginPath();
  build(g);
  if (edge) {
    g.strokeStyle = ecol;
    g.lineWidth = edge * 2;
    g.lineJoin = 'round';
    g.stroke();
  }
  g.fillStyle = col;
  g.fill();
  g.restore();
  if (edge && !blur) {
    g.save();
    g.beginPath();
    build(g);
    g.fillStyle = col;
    g.fill();
    g.restore();
  }
}
/** ground seen aslant with a cut edge under it */
export function ground(col, side, build, d = 8, o = {}) {
  g.save();
  g.translate(0, d);
  flat(side, build, { lift: 1.4, ...o });
  g.restore();
  flat(col, build, { lift: 0, ...o });
}
export const R =
  (x, y, w, h, r = 0) =>
  q => {
    q.moveTo(x + r, y);
    q.arcTo(x + w, y, x + w, y + h, r);
    q.arcTo(x + w, y + h, x, y + h, r);
    q.arcTo(x, y + h, x, y, r);
    q.arcTo(x, y, x + w, y, r);
    q.closePath();
  };
export const sky = (a, b) => {
  const q = g.createLinearGradient(0, 0, 0, H);
  q.addColorStop(0, a);
  q.addColorStop(1, b);
  g.fillStyle = q;
  g.fillRect(0, 0, W, H);
};
export function finish(vig = 0.2) {
  g.save();
  g.globalCompositeOperation = 'multiply';
  g.globalAlpha = 0.5;
  const p = g.createPattern(sheet, 'repeat');
  g.save();
  g.scale(0.7, 0.7);
  g.fillStyle = p;
  g.fillRect(0, 0, W / 0.7, H / 0.7);
  g.restore();
  g.globalAlpha = 1;
  const q = g.createRadialGradient(W / 2, H * 0.5, Math.min(W, H) * 0.4, W / 2, H / 2, Math.hypot(W, H) * 0.58);
  q.addColorStop(0, 'rgba(255,255,255,1)');
  q.addColorStop(1, `rgba(${255 - 255 * vig},${245 - 255 * vig},${240 - 235 * vig},1)`);
  g.fillStyle = q;
  g.fillRect(0, 0, W, H);
  g.restore();
}
const shade = (hex, k) => {
  const n = parseInt(hex.slice(1), 16),
    f = v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
};
export { shade };
