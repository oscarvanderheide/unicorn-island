// The dragon suit of the clothes shop (`dress: 'onesiedraak'`), all that makes it more than a green one: kids.js draws these
// pieces with her, in every pose. The hood is a sleepy little dragon's head with its snout over her forehead; a row of soft
// plates runs from between its horns down her back to the end of a fat tail; two small wings, unless she wears others.
import { piece, ink, line, E, S, C, P, U } from './cut.js';

export const DRAGON = {
  c: '#79C68F',
  c2: '#569F74',
  belly: '#FBE9BE',
  band: '#E8C98A',
  plate: '#F08A5B',
  plate2: '#D66F49',
  horn: '#FFF3D6',
  wing: '#F5B45E',
  wing2: '#DB9343'
};
const K = DRAGON,
  PI = Math.PI;

/** one soft plate standing on (x, y), pointing along `a`: `l` high, `w` half as wide as its foot */
const plate = (x, y, a, l, w) => {
  const at = (u, v) => [x + Math.cos(a) * u - Math.sin(a) * v, y + Math.sin(a) * u + Math.cos(a) * v];
  return S([at(-5, -w), at(l * 0.45, -w * 1.05), at(l * 1.18, 0), at(l * 0.45, w * 1.05), at(-5, w)]);
};
const plates = (g, col, list) => list.forEach(p => piece(g, col, plate(...p), 0.6));

/** a horn from (x, y) up and to the side `s`, a little bent */
const horn = (x, y, s, k = 1) =>
  S([
    [x - s * 9 * k, y + 5],
    [x - s * 5 * k, y - 14 * k],
    [x + s * 9 * k, y - 36 * k],
    [x + s * 13 * k, y - 30 * k],
    [x + s * 11 * k, y - 10 * k],
    [x + s * 9 * k, y + 7]
  ]);
/** an ear like a little fin, to the side `s` */
function ear(g, x, y, s, k = 1) {
  const m = pts => S(pts.map(([px, py]) => [x + s * px * k, y + py * k]));
  piece(g, K.c2, m([[-8, -8], [12, -19], [27, -15], [17, -3], [18, 9], [-8, 10]]), 0.6); // prettier-ignore
  ink(g, K.plate, m([[-4, -3], [11, -12], [18, -11], [11, -2], [10, 4], [-4, 5]])); // prettier-ignore
}
const asleep = (g, x, y, w) =>
  line(g, '#33564A', 2.6, [-1, -0.5, 0, 0.5, 1].map(q => [x + q * w, y + (1 - q * q) * w * 0.55])); // prettier-ignore

/* ---------- the hood ---------- */
/** seen from the front: what is behind her head */
export function hoodBehind(g, x, y, r) {
  plates(g, K.plate, [[x, y - r - 5, -PI / 2, 25, 13]]);
  for (const s of [-1, 1]) {
    ear(g, x + s * (r + 5), y - 12, s);
    piece(g, K.horn, horn(x + s * r * 0.58, y - r * 0.86, s), 0.7);
  }
  piece(g, K.c2, E(x, y - 1, r + 11, r + 8));
}
/** ... and before it, all round her face: the snout lies over her fringe */
export function hoodFront(g, x, y, r) {
  const ring = q => {
    E(x, y - 2, r + 11, r + 9)(q);
    // (the hole for her face, cut the other way round)
    q.moveTo(x + r - 3, y + 4);
    q.ellipse(x, y + 4, r - 3, r - 4, 0, 0, PI * 2, true);
  };
  piece(g, K.c, ring);
  piece(g, K.c, E(x, y - r + 5, 23, 13.5), 0.8);
  for (const s of [-1, 1]) {
    ink(g, K.c2, E(x + s * 8, y - r + 5, 2.6, 3.4, s * 0.3));
    asleep(g, x + s * 28, y - r + 6, 6);
  }
}
/** seen from the side, looking right: behind her head */
export function hoodSideBehind(g, x, y, r) {
  const at = (a, l, w) => [x + Math.cos(a) * (r + 5), y - 2 + Math.sin(a) * (r + 5), a, l, w];
  plates(g, K.plate, [at(-PI * 0.55, 20, 11), at(-PI * 0.73, 23, 12), at(-PI * 0.92, 23, 12), at(PI * 0.88, 20, 11)]);
  piece(g, K.horn, horn(x + 6, y - r * 0.92, -1, 0.86), 0.6);
}
/** ... and before it: the back of her head all in, her face free, the snout over her forehead */
export function hoodSide(g, x, y, r) {
  const pts = [];
  for (let i = 0; i <= 26; i++) {
    const a = PI * (0.5 + (1.32 * i) / 26);
    pts.push([x - 1 + Math.cos(a) * (r + 10), y - 2 + Math.sin(a) * (r + 9)]);
  }
  for (let i = 26; i >= 0; i--) {
    const a = PI * (0.56 + (1.24 * i) / 26);
    pts.push([x + 15 + Math.cos(a) * (r - 9), y + 5 + Math.sin(a) * (r - 6)]);
  }
  piece(g, K.c, P(pts));
  piece(g, K.c, S([[x - 2, y - r - 2], [x + 22, y - r - 9], [x + 46, y - r + 4], [x + 60, y - r + 18], [x + 48, y - r + 29], [x + 26, y - r + 22], [x + 4, y - r + 16]]), 0.8); // prettier-ignore
  ink(g, K.c2, E(x + 48, y - r + 15, 2.6, 3.4, 0.5));
  asleep(g, x + 25, y - r + 5, 6);
  piece(g, K.horn, horn(x - 13, y - r * 0.76, -1), 0.7);
  ear(g, x - 22, y - 4, -1, 0.9);
}
/** seen from behind: the plates down the middle */
export function hoodBack(g, x, y, r) {
  for (const s of [-1, 1]) {
    ear(g, x + s * (r + 5), y - 12, s);
    piece(g, K.horn, horn(x + s * r * 0.58, y - r * 0.86, s), 0.7);
  }
  piece(g, K.c, E(x, y - 3, r + 11, r + 8));
  plates(g, K.plate, [
    [x, y + r - 6, -PI / 2, 24, 11],
    [x, y + 10, -PI / 2, 28, 13],
    [x, y - 16, -PI / 2, 28, 14],
    [x, y - r - 1, -PI / 2, 26, 13]
  ]);
}

/* ---------- the suit ---------- */
/** her tummy: a pale patch with a few bands, inside the suit's own outline `body`; from the side it lies more to the front */
export function tummy(g, body, x, y0, y1, side) {
  if (!g.colour) return;
  const cx = x + (side ? 9 : 0),
    w = side ? 15 : 17;
  g.save();
  g.beginPath();
  body(g);
  g.clip();
  piece(g, K.belly, S([[cx - w + 3, y0 - 12], [cx + w - 3, y0 - 12], [cx + w + 2, (y0 + y1) / 2], [cx + w, y1 + 2], [cx, y1 + 9], [cx - w, y1 + 2], [cx - w - 2, (y0 + y1) / 2]]), 0.4); // prettier-ignore
  for (let y = y0 + 17; y < y1 - 2; y += 15)
    line(
      g,
      K.band,
      2.6,
      [-1, -0.5, 0, 0.5, 1].map(q => [cx + q * (w - 5), y + (1 - q * q) * 3.5])
    );
  g.restore();
}
/** down her back, seen from the side: along it from (x0, y0) to (x1, y1) */
export function backSide(g, x0, y0, x1, y1) {
  const n = Math.max(2, Math.round((y1 - y0) / 21));
  for (let i = 0; i < n; i++) {
    const q = (i + 0.5) / n;
    plates(g, K.plate, [[x0 + (x1 - x0) * q, y0 + (y1 - y0) * q, PI * 0.94, 15, 9.5]]);
  }
}
/** ... and from behind */
export function backBack(g, x, y0, y1) {
  const n = Math.max(2, Math.round((y1 - y0) / 22));
  for (let i = n - 1; i >= 0; i--) plates(g, K.plate, [[x, y0 + ((y1 - y0) * (i + 1)) / n, -PI / 2, 21, 10]]);
}
/** the tail from (x, y), to the side `d`: fat where it begins, its end curled up, a leaf on it.
 *  `k` how big (smaller on the little one, or its end lies against her wing) */
export function dragonTail(g, x, y, d, k = 1, col = K.c2) {
  const mid = [[0, 0, 15], [14, 5, 13.5], [27, 5.5, 11], [38, 1, 8.5], [45, -8, 6.5], [47, -18, 5]].map(([a, b, r]) => [x + d * a * k, y + b * k, r * k]); // prettier-ignore
  const up = [[1, -PI / 2 + d * 0.1], [2, -PI / 2], [3, -PI / 2 - d * 0.35]].map(([i, a]) => [mid[i][0] - d * 2, mid[i][1] - mid[i][2] + 2, a, 12 * k, 7.5 * k]); // prettier-ignore
  plates(g, K.plate, up);
  const [ex, ey] = mid.at(-1),
    leaf = (px, py) => [ex + d * px * k, ey + py * k];
  piece(g, K.plate, S([leaf(-3, 6), leaf(-15, -4), leaf(-8, -12), leaf(3, -27), leaf(12, -10), leaf(16, 0), leaf(4, 6)]), 0.6); // prettier-ignore
  piece(g, col, U(...mid.slice(1).map((q, i) => C(mid[i][0], mid[i][1], q[0], q[1], mid[i][2], q[2]))), 0.6);
}
/** one little wing from her shoulder at (x, y), to the side `d` */
export function smallWing(g, x, y, d, k = 1, far = false) {
  const m = pts => pts.map(([px, py]) => [x + d * px * k, y + py * k]);
  const skin = S(m([[-4, 7], [2, -8], [30, -38], [39, -37], [47, -16], [50, -3], [36, -6], [32, 8], [21, 2], [10, 14]])); // prettier-ignore
  piece(g, far ? K.wing2 : K.wing, skin, 0.7);
  if (far) return;
  line(g, K.wing2, 2.4, m([[6, -1], [31, -26]])); // prettier-ignore
  line(g, K.wing2, 2.4, m([[8, 2], [33, -10]])); // prettier-ignore
}
/** for the picture in the shop: the whole suit by itself, on a card of 120 by 120 */
export function dragonIcon(g) {
  g.save();
  g.translate(60, 63);
  g.scale(0.57, 0.57);
  const r = 40,
    body = S([[-20, 20], [20, 20], [29, 40], [30, 66], [22, 78], [0, 81], [-22, 78], [-30, 66], [-29, 40]]); // prettier-ignore
  dragonTail(g, 14, 58, 1);
  for (const s of [-1, 1]) smallWing(g, s * 16, 40, s, 1.05);
  for (const s of [-1, 1]) {
    piece(g, K.c2, E(s * 14, 80, 12, 8));
    piece(g, K.c, C(s * 22, 34, s * 37, 56, 9, 10));
  }
  piece(g, K.c, body);
  tummy(g, body, 0, 26, 70, false);
  hoodBehind(g, 0, -20, r);
  piece(g, '#F6D3B8', E(0, -20, r, r - 1), 0);
  hoodFront(g, 0, -20, r);
  g.restore();
}
/** the plates down her round back in a somersault: along the points `pts` of her outline, away from the ball's middle `m` */
export function backRound(g, pts, [mx, my], k = 1) {
  plates(
    g,
    K.plate,
    pts.map(([x, y]) => [x, y, Math.atan2(y - my, x - mx), 15 * k, 9.5 * k])
  );
}
/** how big the tail is on her: `o` her measures */
export const tailSize = o => Math.min(1, 0.82 + Math.max(0, o.hem - o.neck - 72) * 0.007);
