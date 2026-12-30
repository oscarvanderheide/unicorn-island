// The inchworm of the forest's shop, whose own back is the measuring tape (set-bladwinkel.js). His drawings, with the wooden figure he
// measures: at its foot (IDLE, two), and for every height, the knee, the waist, the shoulder and the crown, one with his back in a
// loop and two stretched out; then the figure by itself (BARE), and a wave. Where he has measured, a leaf is pinned on.
import { piece, ink, line, E, S, C, U, P } from './cut.js';

export const HEIGHTS = 4,
  LOOP = k => 2 + (k - 1) * 3,
  REACH = k => 3 + (k - 1) * 3,
  BARE = 2 + HEIGHTS * 3,
  WAVES = BARE + 1,
  LEAVES = ['#6F9057', '#E2803E', '#E6B748', '#D8574F', '#E2803E', '#E6B748'];
const TAPE = '#F2C65C',
  DARK = '#7A5A3E',
  RED = '#D8574F',
  CLOTH = '#F1E2C6',
  FX = 224;

/** a leaf from its stalk at (x, y), `a` the way it points */
export function leaf(g, x, y, l, a, c) {
  const m = (u, v) => [x + (u * Math.cos(a) - v * Math.sin(a)) * l, y + (u * Math.sin(a) + v * Math.cos(a)) * l];
  piece(g, c, S([m(0, 0), m(0.3, -0.25), m(0.68, -0.22), m(1, 0), m(0.68, 0.22), m(0.3, 0.25)]), 0.6);
  line(g, 'rgba(90,50,30,.4)', 2, [m(0.12, 0), m(0.8, 0)]);
}
const at = (q, u) => {
  const v = 1 - u,
    w = [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u];
  return [0, 1].map(i => q.reduce((t, p, j) => t + p[i] * w[j], 0));
};
/** his body along the curve q, from his tail to his neck, the stripes of the tape on it, and his head */
function worm(g, q, how = 'look') {
  const n = 16,
    p = Array.from({ length: n + 1 }, (_, i) => at(q, i / n));
  piece(g, TAPE, U(...p.slice(1).map((b, i) => C(...p[i], ...b, 14))), 0.8);
  for (let i = 1; i < n; i++) {
    const [ax, ay] = p[i - 1],
      [bx, by] = p[i + 1],
      d = Math.hypot(bx - ax, by - ay) || 1,
      nx = (by - ay) / d,
      ny = -(bx - ax) / d,
      l = i % 4 ? 8 : 15;
    line(g, DARK, 2.4, [[p[i][0] + nx * 13, p[i][1] + ny * 13], [p[i][0] + nx * (13 - l), p[i][1] + ny * (13 - l)]]);
  }
  // (the little brass end of the tape is his tail)
  piece(g, '#CF9C35', E(...p[0], 13, 9), 0.5);
  const [x, y] = [p[n][0] + 3, p[n][1] - 16];
  for (const s of [-1, 1]) {
    piece(g, DARK, C(x + s * 9, y - 20, x + s * 15, y - 38, 2), 0.3);
    piece(g, RED, E(x + s * 16, y - 41, 5, 5), 0.4);
  }
  piece(g, TAPE, E(x, y, 27, 25), 0.9);
  for (const s of [-1, 1]) {
    const ex = x + 5 + s * 9;
    if (how === 'glad') line(g, '#3E3029', 2.8, [[ex - 5, y], [ex, y - 5], [ex + 5, y]]);
    else ink(g, '#3E3029', E(ex, y - 2, 3.4, 4.2));
    ink(g, 'rgba(240,120,150,.45)', E(x + 5 + s * 17, y + 8, 5, 3.6));
  }
  line(g, '#8A5F50', 2.4, [[x + 1, y + 8], [x + 5, y + 11], [x + 9, y + 8]]);
}
function figure(g, k) {
  piece(g, DARK, U(C(FX, 330, FX, 402, 6), C(FX, 396, FX - 38, 410, 5), C(FX, 396, FX + 38, 410, 5)), 0.6);
  piece(g, CLOTH, S([[FX - 16, 140], [FX - 50, 158], [FX - 44, 200], [FX - 32, 238], [FX - 50, 290], [FX - 44, 326], [FX, 334], [FX + 44, 326], [FX + 50, 290], [FX + 32, 238], [FX + 44, 200], [FX + 50, 158], [FX + 16, 140]]), 0.9);
  line(g, 'rgba(150,110,70,.4)', 2, [[FX, 150], [FX, 328]]);
  piece(g, '#C79A66', U(C(FX, 142, FX, 118, 11), E(FX, 104, 21, 21)), 0.6);
  if (k > 0) for (let i = 0; i < 5; i++) leaf(g, FX - 36 + i * 18, 262, 92, 1.95 - i * 0.19, LEAVES[(i + 1) % 6]);
  if (k > 1) for (let i = 0; i < 4; i++) leaf(g, FX - 27 + i * 18, 232, 44, 1.8 - i * 0.15, LEAVES[(i * 2) % 3 ? 0 : 3]);
  if (k > 2) for (const s of [-1, 1]) leaf(g, FX + s * 8, 152, 56, s > 0 ? 0.35 : Math.PI - 0.35, LEAVES[0]);
  if (k > 3) {
    piece(g, '#8B6A48', S([[FX - 36, 96], [FX - 28, 70], [FX, 58], [FX + 28, 70], [FX + 36, 96], [FX, 103]]), 0.8);
    piece(g, DARK, C(FX, 60, FX + 7, 40, 4), 0.5);
    for (let i = -2; i <= 2; i++) line(g, 'rgba(70,45,30,.4)', 2, [[FX + i * 13 - 5, 92 - Math.abs(i) * 2], [FX + i * 11, 74 + Math.abs(i) * 3], [FX + i * 13 + 5, 92 - Math.abs(i) * 2]]);
  }
}
// where his neck is at each height, and where his tail
const HEAD = [[116, 330], [180, 318], [186, 240], [170, 166], [196, 92]];
function draw(g, f = 0) {
  if (f === BARE) return figure(g, 0);
  if (f < 2 || f === WAVES) {
    figure(g, 0);
    const d = f === 1 ? 5 : 0;
    if (f === WAVES) piece(g, TAPE, U(C(118, 356, 146, 326, 6), E(148, 322, 8, 8)), 0.5);
    return worm(g, [[34, 402], [70, 330 + d], [96, 440], [114 + d, 344]], f === WAVES ? 'glad' : 'look');
  }
  const k = Math.floor((f - 2) / 3) + 1,
    how = (f - 2) % 3,
    [ax, ay] = HEAD[k - 1],
    [bx, by] = HEAD[k];
  figure(g, how ? k : k - 1);
  if (!how) return worm(g, k === 1 ? [[92, 402], [40, 330], [130, 280], [142, 372]] : [[ax - 4, ay + 34], [ax - 104, ay + 40], [ax - 92, ay - 46], [ax, ay + 2]]);
  const sway = how === 2 ? 4 : 0;
  worm(g, k === 1 ? [[108, 402], [150, 410], [170, 380], [bx, by]] : [[ax - 2, ay + 26], [ax - 20 - sway, ay], [bx - 18 - sway, by + 40], [bx, by]], k === HEIGHTS ? 'glad' : 'look');
}
export const WORM = { w: 340, h: 420, draw, frames: WAVES + 1, size: 1.72, still: true };
/** the figure with everything pinned on, while he is on his way down */
export const DRESSED = { w: 340, h: 420, draw: g => figure(g, HEIGHTS) };
/** rolled up, like a tape that is let go */
export const ROLL = {
  w: 110, h: 110,
  draw(g) {
    piece(g, TAPE, E(55, 55, 40, 40), 0.9);
    g.strokeStyle = '#CF9C35';
    g.lineWidth = 3;
    g.beginPath();
    for (let i = 0; i <= 60; i++) {
      const a = (i / 60) * 13,
        r = 9 + (i / 60) * 25;
      g.lineTo(55 + Math.cos(a) * r, 55 + Math.sin(a) * r);
    }
    g.stroke();
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2,
        r = i % 4 ? 34 : 30;
      line(g, DARK, 2.2, [[55 + Math.cos(a) * 39, 55 + Math.sin(a) * 39], [55 + Math.cos(a) * r, 55 + Math.sin(a) * r]]);
    }
    for (const s of [-1, 1]) line(g, '#3E3029', 2.6, [[55 + s * 8 - 4, 54], [55 + s * 8, 50], [55 + s * 8 + 4, 54]]);
  }
};
export const LOOSE = i => ({ w: 90, h: 50, draw: g => leaf(g, 8, 25, 74, 0, LEAVES[i]) });
