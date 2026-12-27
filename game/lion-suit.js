// Dressed up as a lion with what grows in the jungle (`wear.leeuw`: which pieces she has on, any of these letters; kids.js draws
// them with her, in every pose; the story of it: fair-disguise.js).
//   m   the mane: a big orange flower, pulled over her head, her face where its heart was
//   s   the tail: the end of a liana with its tassel
//   n   the nose: a dark berry, with blades of grass for whiskers
import { piece, ink, line, E, S, C, P, U } from './cut.js';

export const SUIT = 'msn';
const PETAL = '#f0913f',
  PETAL2 = '#cf6a2f',
  VEIN = '#d97530',
  GREEN = '#6fa65f',
  GREEN2 = '#4f8450',
  STEM = '#8fae5a',
  TUFT = '#b5622f',
  TUFT2 = '#8f4a27',
  BERRY = '#5b3448';

/** one petal from (x, y) along `a`: `l` long, `w` wide, its tip a little to one side */
const petal = (x, y, a, l, w, bend = 0) => {
  const at = (u, v) => [x + Math.cos(a) * u - Math.sin(a) * v, y + Math.sin(a) * u + Math.cos(a) * v];
  return S([
    at(-4, 0),
    at(l * 0.3, -w * 0.8),
    at(l * 0.75, -w * 0.8 + bend * 0.5),
    at(l, bend),
    at(l * 0.75, w * 0.8 + bend * 0.5),
    at(l * 0.3, w * 0.8)
  ]);
};
/** a ring of them round (x, y), from angle a0 to a1 */
const ring = (g, col, x, y, r, l, w, n, a0, a1, vein) => {
  const all = [];
  for (let i = 0; i < n; i++) {
    const a = a0 + ((a1 - a0) * i) / (a1 - a0 > 6.2 ? n : n - 1);
    all.push([a, l * (i % 2 ? 1 : 0.88)]);
  }
  for (const [a, k] of all) piece(g, col, petal(x + Math.cos(a) * r, y + Math.sin(a) * r, a, k, w, 3), 0.6);
  if (vein)
    for (const [a, k] of all) {
      const p = u => [x + Math.cos(a) * (r + u), y + Math.sin(a) * (r + u)];
      line(g, vein, 1.6, [p(k * 0.3), p(k * 0.72)]);
    }
};
/** behind her head: the outer petals. r: how big her head is */
export function maneBehind(g, x, y, r) {
  ring(g, PETAL2, x, y, r - 4, 34, 13, 14, 0.1, 0.1 + Math.PI * 2);
}
/** over her hair, round her face: the inner petals. From the side they leave the face free */
export function maneFront(g, x, y, r, side) {
  if (side) ring(g, PETAL, x, y, r - 7, 27, 12, 10, Math.PI * 0.6, Math.PI * 1.84, VEIN);
  else ring(g, PETAL, x, y, r - 5, 25, 12, 13, -Math.PI / 2, Math.PI * 1.5, VEIN);
}
/** from behind: the back of a flower, with the green it grew in and a bit of its stalk */
export function maneBack(g, x, y, r) {
  ring(g, PETAL2, x, y, r - 4, 34, 13, 14, 0.1, 0.1 + Math.PI * 2);
  ring(g, PETAL, x, y, r - 16, 32, 14, 12, 0.3, 0.3 + Math.PI * 2, VEIN);
  piece(g, PETAL, E(x, y, r - 8, r - 8), 0.3);
  ring(g, GREEN, x, y, 8, r - 14, 11, 6, 0.5, 0.5 + Math.PI * 2, GREEN2);
  piece(g, GREEN2, E(x, y, 12, 12), 0.5);
  piece(g, STEM, E(x - 1, y - 1, 6.5, 6.5), 0.5);
}
/** the tail from (x, y), to the side `d` she turns her back to; `up` how high its end hangs */
export function lionTail(g, x, y, d) {
  const p = [];
  for (let i = 0; i <= 9; i++) {
    const u = i / 9;
    p.push([x + d * (38 * Math.sin(u * 1.75)), y + 15 * Math.sin(u * Math.PI * 0.9) - 26 * u * u * u]);
  }
  const [tx, ty] = p.at(-1);
  piece(g, STEM, U(...p.slice(1).map((q, i) => C(...p[i], ...q, 4))), 0.6);
  // (the tassel: a loose bunch of dry threads)
  tuft(g, tx, ty + 4, 0);
}
/** the berry on her nose and the grass beside it; the face turned to the side has them further to the right */
export function lionNose(g, x, y, side) {
  for (const s of [-1, 1])
    for (const [k, dy] of [
      [-0.2, -2],
      [0.12, 3]
    ]) {
      const l = side && s > 0 ? 15 : 25,
        x0 = x + s * 9;
      piece(g, STEM, P([[x0, y + dy + 1], [x0 + s * l, y + dy + (k < 0 ? -6 : 5)], [x0, y + dy + 4]]), 0.3); // prettier-ignore
    }
  piece(g, BERRY, E(x, y, 8, 6.6), 0.5);
  ink(g, 'rgba(255,255,255,.55)', E(x - 2.6, y - 2.4, 2, 1.5));
}
/** the tassel by itself, from (x, y), turned by `a` (0: threads up), `k` times as big */
export function tuft(g, x, y, a, k = 1) {
  for (const [b, l, w, c] of [
    [-2.35, 20, 6, TUFT2],
    [-0.8, 20, 6, TUFT2],
    [-1.95, 27, 7, TUFT],
    [-1.2, 26, 7, TUFT2],
    [-1.55, 31, 7, TUFT]
  ])
    piece(g, c, petal(x, y, a + b, l * k, w * k, 3), 0.4);
}
