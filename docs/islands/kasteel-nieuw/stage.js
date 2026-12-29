// The sketches' own little stage: flat paper scenery, the castle in every state it has in the story (standing, tipping, flat,
// half blown up), the big puffer, and figures set down by their feet. Used by sketches.js and map.js. The game loads none of it.
import { E, S, C, U, P, piece, ink, line, eye } from '../../../game/cut.js';
import { cutout, paperCanvas, FIGS, drawKid } from '../../../game/figures.js';
import { CARDS6 } from './borrowed.js';
import { CAST, COL } from './cast.js';
export { E, S, C, U, P, piece, ink, line, eye, CAST, COL, FIGS, cutout };
export const grain = paperCanvas(256, 7, 400), sheet = paperCanvas(512, 3, 1200, 1.1);
const K = COL;

const made = new Map();
const cardOf = (key, D, draw) => {
  if (!made.has(key)) made.set(key, cutout(D.w, D.h, draw, grain));
  return made.get(key);
};
/** a figure by its feet at (x, y), `tall` pixels high. o: f frame, flip, rot, alpha */
export function put(g, name, x, y, tall, o = {}) {
  let D, c;
  const f = o.f || 0;
  if (name === 'anna' || name === 'fenna') {
    D = FIGS[name];
    const k = { view: o.view || 'side', pose: o.pose || 'stand', f, eyes: o.eyes || 'open' };
    c = cardOf(name + JSON.stringify(k), D, q => drawKid(q, name, k));
  } else {
    D = CAST[name] || CARDS6[name] || FIGS[name];
    const dr = o.view && D[o.view] ? D[o.view] : D.draw;
    c = cardOf(name + (o.view || '') + f, D, q => dr(q, f));
  }
  const h = tall, w = (h * D.w) / D.h;
  g.save();
  g.translate(x, y);
  g.rotate(o.rot || 0);
  if (o.flip) g.scale(-1, 1);
  g.globalAlpha = o.alpha ?? 1;
  g.shadowColor = 'rgba(60,40,40,.32)';
  g.shadowBlur = 7;
  g.shadowOffsetX = 3;
  g.shadowOffsetY = 5;
  g.drawImage(c, -w / 2, -h, w, h);
  g.restore();
}
/** heights beside each other: `step` pixels a step */
export const tallOf = (name, step) => (CAST[name] || CARDS6[name] || FIGS[name]).size * step;
export const set = (g, step) => (name, x, y, o = {}) => put(g, name, x, y, tallOf(name, step) * (o.k || 1), o);

/** any drawing as a card with a white rim, its top left at (x, y) */
export function card(g, w, h, draw, x, y, o = {}) {
  const c = cutout(w, h, draw, grain, o.s || 2, o.border ?? 5);
  g.save();
  g.translate(x, y);
  g.shadowColor = 'rgba(60,40,40,.3)';
  g.shadowBlur = o.blur ?? 9;
  g.shadowOffsetX = 3;
  g.shadowOffsetY = 6;
  if (o.t) g.transform(...o.t);
  g.drawImage(c, 0, 0, w, h);
  g.restore();
  return c;
}

/* ---------------- scenery ---------------- */
export function sky(g, W, H, top = '#8FD0D6', low = '#CDE9E2') {
  const q = g.createLinearGradient(0, 0, 0, H);
  q.addColorStop(0, top);
  q.addColorStop(1, low);
  g.fillStyle = q;
  g.fillRect(0, 0, W, H);
}
export function cloudShape(x, y, w, h, seed = 1) {
  const b = [];
  let s = seed;
  const R = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const n = Math.max(4, Math.round(w / (h * 0.55)));
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, r = h * (0.42 + 0.3 * R()) * (0.75 + 0.5 * Math.sin(Math.PI * t));
    b.push(E(x + (t - 0.5) * w, y - r * 0.35 + (R() - 0.5) * h * 0.12, r * 1.15, r));
  }
  return U(...b);
}
export const hill = (g, col, pts, H) => piece(g, col, P([[pts[0][0], H], ...pts, [pts[pts.length - 1][0], H]]), 1);
export function curve(pts, n = 14) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let j = 0; j < n; j++) {
      const t = j / n, a = t * t, b = a * t;
      out.push([0, 1].map(k => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * a + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * b)));
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}
export function cypress(g, x, y, h, col = '#4F8A57') {
  piece(g, '#7A5A3E', C(x, y, x, y - h * 0.12, h * 0.025, h * 0.02));
  piece(g, col, S([[x, y - h * 1.04], [x + h * 0.13, y - h * 0.62], [x + h * 0.13, y - h * 0.2], [x, y - h * 0.06], [x - h * 0.13, y - h * 0.2], [x - h * 0.13, y - h * 0.62]]));
  ink(g, 'rgba(255,255,255,.1)', S([[x, y - h * 0.94], [x + h * 0.05, y - h * 0.5], [x, y - h * 0.12], [x - h * 0.03, y - h * 0.5]]));
}
export function roundTree(g, x, y, r, col = '#7DB56A') {
  piece(g, '#8D6A48', C(x, y, x, y - r * 1.1, r * 0.14, r * 0.1));
  piece(g, col, U(E(x, y - r * 1.75, r * 0.95, r * 0.9), E(x - r * 0.6, y - r * 1.35, r * 0.62, r * 0.55), E(x + r * 0.6, y - r * 1.35, r * 0.62, r * 0.55)));
}
/** paper over everything, and the light at the edges */
export function finish(g, W, H, y = 0) {
  g.save();
  g.globalCompositeOperation = 'multiply';
  g.globalAlpha = 0.75;
  g.fillStyle = g.createPattern(sheet, 'repeat');
  g.fillRect(0, y, W, H);
  g.restore();
}
export const FONT = '"Avenir Next", "Avenir", sans-serif';
export function words(g, t, x, y, px, o = {}) {
  g.save();
  g.font = `${o.w || 600} ${px}px ${FONT}`;
  g.textAlign = o.a || 'left';
  g.textBaseline = o.b || 'alphabetic';
  if (o.halo) {
    g.lineJoin = 'round';
    g.lineWidth = o.hw || px * 0.28;
    g.strokeStyle = o.halo;
    g.strokeText(t, x, y);
  }
  g.fillStyle = o.c || '#3B2F36';
  g.fillText(t, x, y);
  const w = g.measureText(t).width;
  g.restore();
  return w;
}
/** the strip over a sketch: its number, what happens, and a line under it */
export function banner(g, W, y, n, t, sub) {
  g.fillStyle = '#FBF6EA';
  g.fillRect(0, y, W, 92);
  g.fillStyle = '#3B2F36';
  g.beginPath();
  g.arc(44, y + 46, 27, 0, 7);
  g.fill();
  words(g, n, 44, y + 47, 27, { a: 'center', b: 'middle', c: '#fff', w: 700 });
  words(g, t, 88, y + 41, 31, { w: 700 });
  let px = 22;
  g.font = `500 ${px}px ${FONT}`;
  while (g.measureText(sub).width > W - 112) g.font = `500 ${(px -= 0.5)}px ${FONT}`;
  words(g, sub, 88, y + 74, px, { c: '#8A6C4A', w: 500 });
}

/* ---------------- the castle ---------------- */
const WALL = '#E5CFA6', WALL2 = '#D4BB8E', STONE = '#CBAF7F', DOOR = '#B9763A', DOOR2 = '#9C5F2C', GLASS = '#7FB0C4';
const wobble = (o, x, y) => (o.bend ? o.bend(x, y) : [x, y]);
/** the whole castle on a card of 760 x 900, its foot at y = 880, its middle x = 380.
 *  o.bend(x, y): where each point goes (for one that is only half blown up); o.flag: 0 white flags, 1 her own painted ones; o.hat: the great tower with a pointed roof on it, as before the fall */
export function castleDraw(o = {}) {
  const q = (x, y) => wobble(o, x, y),
    // a wall whose sides follow the bend: cut in slices
    slab = (g, col, x0, x1, y0, y1, lift = 1, n = 8) => {
      const L = [], R = [];
      for (let i = 0; i <= n; i++) {
        const y = y0 + ((y1 - y0) * i) / n;
        L.push(q(x0, y));
        R.unshift(q(x1, y));
      }
      piece(g, col, P([...L, ...R]), lift);
    },
    shape = (g, col, pts, lift = 1) => piece(g, col, P(pts.map(p => q(...p))), lift),
    crenels = (g, col, x0, x1, y, n, h = 26) => {
      const w = (x1 - x0) / (n * 2 - 1);
      for (let i = 0; i < n; i++) shape(g, col, [[x0 + i * 2 * w, y + 3], [x0 + i * 2 * w, y - h], [x0 + (i * 2 + 1) * w, y - h], [x0 + (i * 2 + 1) * w, y + 3]], 0.7);
    },
    stones = (g, list) => list.forEach(([x, y, w]) => shape(g, STONE, [[x, y], [x + w, y], [x + w, y + 15], [x, y + 15]], 0.3)),
    window_ = (g, x, y, w, h) => {
      const top = [];
      for (let i = 0; i <= 8; i++) top.push([x - (Math.cos((Math.PI * i) / 8) * w) / 2, y - h + w / 2 - (Math.sin((Math.PI * i) / 8) * w) / 2]);
      shape(g, DOOR2, [[x - w / 2 - 5, y + 5], ...top.map(([a, b]) => [a + (a - x) * 0.22, b - 5]), [x + w / 2 + 5, y + 5]], 0.6);
      shape(g, GLASS, [[x - w / 2, y], ...top, [x + w / 2, y]], 0);
      const a = q(x, y), b = q(x, y - h);
      line(g, DOOR2, 3, [a, b]);
    },
    roof = (g, col, col2, x, y, w, h) => {
      shape(g, col, [[x - w / 2, y], [x - w * 0.26, y - h * 0.5], [x, y - h], [x + w * 0.26, y - h * 0.5], [x + w / 2, y]]);
      shape(g, col2, [[x - w / 2, y], [x - w * 0.45, y - h * 0.1], [x + w * 0.45, y - h * 0.1], [x + w / 2, y]], 0.4);
      shape(g, col2, [[x - w * 0.36, y - h * 0.31], [x - w * 0.315, y - h * 0.4], [x + w * 0.315, y - h * 0.4], [x + w * 0.36, y - h * 0.31]], 0.2);
    },
    flag = (g, x, y, s = 1, col = '#FCF8F1') => {
      const a = q(x, y), b = q(x, y - 46 * s);
      piece(g, '#8D6A48', C(...a, ...b, 2.6, 2.6), 0.4);
      const p = [[x, y - 46 * s], [x + 44 * s, y - 38 * s], [x + 34 * s, y - 28 * s], [x + 46 * s, y - 16 * s], [x, y - 14 * s]].map(p => q(...p));
      piece(g, o.flag ? '#F4A6C4' : col, P(p), 0.6);
      if (o.flag) ink(g, K.gold, E(...q(x + 17 * s, y - 30 * s), 6 * s, 6 * s));
    };
  return g => {
    // the great tower, behind on the right
    slab(g, WALL2, 452, 548, 160, 880, 1, 18);
    slab(g, '#C9AF80', 520, 548, 160, 880, 0, 18);
    shape(g, WALL, [[438, 172], [438, 132], [562, 132], [562, 172]]);
    crenels(g, WALL, 438, 562, 134, 4, 30);
    for (const y of [250, 380, 510]) window_(g, 494, y, 36, 62);
    stones(g, [[458, 282, 26], [516, 296, 22], [458, 418, 24], [518, 434, 18], [488, 548, 24], [456, 176, 22]]);
    if (o.hat) roof(g, '#8CC3C9', '#79B1B8', 500, 138, 160, 92), flag(g, 500, 52, 1);
    else flag(g, 500, 106, 1.25);
    // the keep
    slab(g, WALL, 250, 450, 420, 880);
    roof(g, '#8CC3C9', '#79B1B8', 350, 424, 244, 118);
    window_(g, 350, 560, 62, 88);
    // side towers
    slab(g, WALL2, 84, 196, 470, 880);
    slab(g, WALL2, 566, 678, 470, 880);
    roof(g, '#DB6A58', '#C95A49', 140, 474, 154, 152);
    roof(g, '#B79AD9', '#A385C9', 622, 474, 154, 152);
    flag(g, 140, 326);
    flag(g, 622, 326);
    window_(g, 140, 580, 38, 62);
    window_(g, 622, 580, 38, 62);
    // the front wall
    slab(g, WALL, 178, 586, 640, 880);
    crenels(g, WALL, 178, 586, 642, 8, 28);
    window_(g, 246, 774, 52, 72);
    window_(g, 518, 774, 52, 72);
    stones(g, [[190, 664, 34], [420, 660, 30], [300, 672, 28], [196, 800, 30], [548, 690, 28], [470, 838, 32], [260, 838, 34], [96, 620, 26], [160, 660, 24], [100, 760, 28], [578, 640, 26], [642, 700, 26], [590, 800, 28], [262, 460, 26], [414, 500, 24], [420, 610, 22]]);
    // the door
    const arch = r => {
      const p = [];
      for (let i = 0; i <= 10; i++) p.push([382 - Math.cos((Math.PI * i) / 10) * r, 770 - Math.sin((Math.PI * i) / 10) * r * 1.1]);
      return p;
    };
    shape(g, STONE, [[382 - 66, 880], ...arch(66), [382 + 66, 880]], 0.6);
    shape(g, DOOR, [[382 - 52, 880], ...arch(52), [382 + 52, 880]], 0.4);
    const a = q(382, 880), b = q(382, 713);
    line(g, DOOR2, 4, [a, b]);
    ink(g, K.gold, U(E(...q(370, 812), 5, 5), E(...q(394, 812), 5, 5)));
    // two pennants
    for (const [x, c, c2] of [[140, '#D9594C', K.gold], [622, '#9E86D6', K.gold]]) {
      shape(g, c, [[x - 22, 612], [x + 22, 612], [x + 22, 716], [x, 740], [x - 22, 716]], 0.6);
      ink(g, c2, E(...q(x, 660), 11, 11));
    }
  };
}
export const CASTLE = { w: 760, h: 900 };

/* ---------------- the big puffer ---------------- */
/** a harmonica of folded paper as big as a hay cart, a cushion on top to jump on, a horn like a great flower.
 *  Card of 620 x 330: its wheels at y 318, the cushion's top at `squash` (0 full, 1 flat), the horn to the right */
export function pufferDraw(squash = 0, blow = 0) {
  const top = 92 + squash * 92, low = 262, n = 5;
  return g => {
    // the pipe, and the horn like a flower
    piece(g, K.gold2, C(300, 232, 420, 206, 26, 30));
    piece(g, '#E9849F', S([[404, 176], [470, 150], [560, 76], [606, 66], [600, 180], [604, 306], [556, 292], [470, 250], [404, 236]]));
    piece(g, '#F4A6C4', S([[582, 76], [612, 60], [616, 190], [610, 316], [580, 296], [566, 188]]), 0.6);
    ink(g, '#B9536F', S([[588, 104], [600, 96], [604, 190], [598, 282], [586, 270], [578, 188]]));
    for (const [y0, y1] of [[186, 112], [206, 190], [226, 262]]) line(g, 'rgba(160,60,90,.35)', 4, [[424, y0], [562, y1]]);
    // the folds
    const h = (low - top - 22) / n;
    for (let i = n - 1; i >= 0; i--) {
      const y = top + 22 + i * h, c = i % 2 ? '#F6E2B8' : '#E9849F';
      piece(g, c, P([[52, y], [22, y + h / 2], [52, y + h + 1], [308, y + h + 1], [338, y + h / 2], [308, y]]), 0.7);
    }
    // the board under it, its wheels
    piece(g, '#8D6A48', P([[24, 256], [340, 256], [346, 282], [18, 282]]));
    for (const x of [74, 288]) {
      piece(g, '#7A5A3E', E(x, 288, 30, 30));
      piece(g, K.tan, E(x, 288, 20, 20), 0.4);
      for (let i = 0; i < 3; i++) line(g, '#7A5A3E', 4, [[x + Math.cos(i * 1.05) * 20, 288 + Math.sin(i * 1.05) * 20], [x - Math.cos(i * 1.05) * 20, 288 - Math.sin(i * 1.05) * 20]]);
    }
    // the cushion
    piece(g, '#9E86D6', S([[24, top + 8], [40, top - 12], [180, top - 18], [320, top - 12], [338, top + 8], [330, top + 30], [180, top + 36], [30, top + 30]]));
    piece(g, K.gold, U(E(26, top + 10, 9, 9), E(336, top + 10, 9, 9)), 0.5);
    piece(g, K.mint, P([[92, top - 8], [130, top - 10], [132, top + 20], [94, top + 20]]), 0.4);
    line(g, K.mint2, 2, [[96, top - 4], [126, top - 6], [128, top + 16], [98, top + 16], [96, top - 4]]);
    if (blow) for (const [x, y, r] of []) ink(g, '#fff', E(x, y, r, r));
  };
}
export const PUFFER = { w: 630, h: 330 };

/** a coin, a mattress, small things that fly */
export function coin(g, x, y, r, k = 1) {
  piece(g, K.gold2, E(x, y, r * k, r));
  piece(g, K.gold, E(x, y, r * 0.78 * k, r * 0.78), 0.2);
}
export function mattress(g, x, y, w, h, rot, c, c2) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  piece(g, '#FCF8F1', S([[-w / 2 - 4, 0], [-w / 2, -h / 2 - 3], [0, -h / 2 - 5], [w / 2, -h / 2 - 3], [w / 2 + 4, 0], [w / 2, h / 2 + 3], [0, h / 2 + 5], [-w / 2, h / 2 + 3]]));
  piece(g, c, S([[-w / 2, 0], [-w / 2 + 3, -h / 2], [0, -h / 2 - 2], [w / 2 - 3, -h / 2], [w / 2, 0], [w / 2 - 3, h / 2], [0, h / 2 + 2], [-w / 2 + 3, h / 2]]), 0.3);
  for (let i = -3; i <= 3; i++) line(g, c2, w * 0.028, [[(i * w) / 8, -h / 2 + 3], [(i * w) / 8, h / 2 - 3]]);
  g.restore();
}
/** a thought bubble: a cloud, two puffs, and what is in it */
export function thought(g, x, y, w, h, tx, ty, draw) {
  for (const [t, r] of [[0.14, 7], [0.4, 11], [0.68, 16]]) piece(g, '#FFFDF7', E(tx + (x - tx) * t, ty + (y + h * 0.36 - ty) * t, r, r * 0.9));
  piece(g, '#FFFDF7', U(E(x, y, w * 0.42, h * 0.42), E(x - w * 0.34, y + h * 0.06, w * 0.2, h * 0.28), E(x + w * 0.34, y + h * 0.05, w * 0.2, h * 0.28), E(x - w * 0.16, y - h * 0.24, w * 0.24, h * 0.26), E(x + w * 0.18, y - h * 0.23, w * 0.24, h * 0.26), E(x, y + h * 0.24, w * 0.3, h * 0.24)));
  draw(g);
}
