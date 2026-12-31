// The clothes of the fair's shop, all that is their own: kids.js draws these pieces with her, in every pose.
//   onesieleeuw   a soft lion: a mane of round tufts about the hood, two ears, a pale tummy, a tail with a tuft. (The lion of petals and
//                 grass she makes herself in the jungle is another one: lion-suit.js)
//   papierjurk    a dress folded from the wrapping paper the girls printed themselves in the workshop, a ribbon round it as on their parcels
//   taarthoed     a cake to wear on her head: two layers, pink icing, a candle, a cherry
import { piece, ink, line, E, S, C, U, P } from './cut.js';
import { closePrints } from './paperworks.js';

export const LION = { kind: 'lion', c: '#F0BC58', c2: '#D49B3C', belly: '#FBEBC8', btn: '#B5622F' };
export const PAPERDRESS = ['#FBF8F0', '#E7E0EE'];
const MANE = '#CC7434',
  MANE2 = '#A9562A',
  RIBBON = '#8A63C9',
  RIBBON2 = '#6E46B4',
  PI = Math.PI;

const tufts = (g, x, y, r, from, to, n, k, size) => {
  for (let i = 0; i <= n; i++) {
    const a = from + ((to - from) * i) / n;
    piece(g, i % 2 ? MANE : MANE2, E(x + Math.cos(a) * r, y + Math.sin(a) * r, size * k, size * 0.8 * k, a), 0.5);
  }
};
const ear = (g, x, y, k) => {
  piece(g, LION.c, E(x, y, 13 * k, 13 * k), 0.7);
  ink(g, '#F3A98F', E(x, y + 1.5 * k, 7 * k, 7 * k));
};
/** on the hood round a head of radius r; `tilt`: seen from the side */
export function lionHood(g, x, y, r, tilt = 0) {
  const k = r / 41;
  // (round and under her chin; from the side it leaves the face free)
  if (tilt) tufts(g, x, y, r + 4 * k, 0.5 * PI, 1.86 * PI, 13, k, 16);
  else tufts(g, x, y, r + 5 * k, 0.28 * PI, 2.72 * PI, 18, k, 15.5);
  if (tilt) ear(g, x - r * 0.3, y - r * 0.98, k);
  else for (const s of [-1, 1]) ear(g, x + s * r * 0.68, y - r * 0.92, k);
}
/** from behind: all mane, in rows of locks that hang over each other, the crown on top */
export function lionBack(g, x, y, r) {
  piece(g, MANE2, E(x, y, r * 0.96, r * 0.96), 0.3);
  for (let row = 4; row >= 0; row--) {
    const py = y - r * 0.62 + row * r * 0.3,
      half = Math.sqrt(Math.max(0, r * r * 0.86 - (py - y) ** 2)),
      n = Math.max(2, Math.round(half / 11)) + (row % 2);
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n - 0.5;
      piece(g, row % 2 ? MANE2 : MANE, E(x + u * 2 * half, py + 6 - u * u * 14, 11.5, 15, -u * 0.7), 0.4);
    }
  }
  for (const s of [-1, 1]) ear(g, x + s * r * 0.68, y - r * 0.92, r / 41);
}
/** its tummy, in the outline of the suit */
export function lionTummy(g, cx, y0, y1, view) {
  if (view !== 'back') piece(g, LION.belly, E(cx + (view === 'side' ? 7 : 0), (y0 + y1) / 2 + 8, view === 'side' ? 9 : 14, (y1 - y0) * 0.36), 0.3);
}
export function lionSuitTail(g, x, y, d) {
  const p = [[x, y + 4], [x - d * 14, y + 10], [x - d * 25, y + 4], [x - d * 29, y - 10], [x - d * 27, y - 20]];
  piece(g, LION.c2, U(...p.slice(1).map((q, i) => C(...p[i], ...q, 4))), 0.6);
  piece(g, MANE, U(E(x - d * 27, y - 29, 8.5, 12), E(x - d * 33, y - 24, 6, 9, -d * 0.6), E(x - d * 21, y - 24, 6, 9, d * 0.6)), 0.6);
}

/** what is printed on the paper: `print(g, x, y, w, h)` fills a box with the girls' own prints. The game sets it to the sheet they made last;
 *  until they made one it is a few stars */
export const ownPaper = {
  /** fair.js: what she has made, { base, prints }, or null */
  hers: () => null,
  print(g, x, y, w, h) {
    const mine = ownPaper.hers();
    if (mine) return closePrints(g, mine.prints, x, y, w, h);
    for (let r = 0; r * 22 < h; r++)
      for (let i = 0; i * 24 < w; i++) {
        const px = x + i * 24 + (r % 2) * 12,
          py = y + r * 22;
        ink(g, ['#8fc3e0', '#e98f8f', '#a98bd8'][(i + r) % 3], P(Array.from({ length: 10 }, (_, j) => [px + Math.sin((j * PI) / 5) * (j % 2 ? 3 : 6.5), py - Math.cos((j * PI) / 5) * (j % 2 ? 3 : 6.5)])));
      }
  }
};
/** another one for every other paper: whoever keeps a drawing of the dress makes it anew when this changes */
let seen = [],
  sheets = 0;
export const paperSign = () => {
  const { prints, base } = ownPaper.hers() || {};
  if (prints !== seen[0] || base !== seen[1]) {
    seen = [prints, base];
    sheets++;
  }
  return sheets;
};
/** inside the outline `body` of a dress or a shirt: the prints */
export function paperPrint(g, body, cx, y0, y1) {
  if (!g.colour) return;
  g.save();
  g.beginPath();
  body(g);
  g.clip();
  g.fillStyle = ownPaper.hers()?.base || PAPERDRESS[0];
  g.fillRect(cx - 70, y0 - 20, 140, y1 - y0 + 60);
  ownPaper.print(g, cx - 62, y0 - 12, 124, y1 - y0 + 44);
  g.restore();
}
/** the ribbon round her middle at height y, `w` half as wide as she is there; its bow a little to one side, or at her back */
export function paperRibbon(g, cx, y, w, view) {
  const side = view === 'side',
    bx = cx + (side ? -w + 1 : view === 'back' ? 0 : -w * 0.5);
  piece(g, RIBBON, S([[cx - w, y - 3.5], [cx, y - 2], [cx + w, y - 3.5], [cx + w + 0.6, y + 3.5], [cx, y + 5], [cx - w - 0.6, y + 3.5]]), 0.4);
  piece(g, RIBBON2, U(C(bx, y + 1, bx - 6, y + 15, 2.8), C(bx, y + 1, bx + (side ? 0 : 6), y + 16, 2.8)), 0.4);
  piece(g, RIBBON, U(E(bx - 7.5, y - 1.5, 8, 5.4, 0.35), E(bx + 7.5, y - 1.5, side ? 6 : 8, 5.4, -0.35)), 0.6);
  piece(g, RIBBON2, E(bx, y, 3.8, 3.8), 0.4);
}

/** the cake hat, on a head of radius r at (x, y) */
export function cakeHat(g, x, y, r, side) {
  // (on a tall head of curls it is a little smaller, or its candle would stick out of her card)
  const b = y - r * 0.6,
    k = Math.min(r / 41, 0.96, Math.max(0.6, (b - 6) / 67)),
    t = x + (side ? 2 : 0),
    at = (px, py) => [t + px * k, b + py * k],
    layer = (w, y0, y1, sponge, icing) => {
      piece(g, sponge, S([at(-w, y1), at(w, y1), at(w + 1, y0), at(0, y0 + 5), at(-w - 1, y0)]), 0.8);
      // (icing, running down in drops)
      const n = 5;
      piece(
        g,
        icing,
        U(
          P([at(-w - 1, y1 - 2), at(w + 1, y1 - 2), at(w + 1, y1 + 6), at(-w - 1, y1 + 6)]),
          ...Array.from({ length: n }, (_, i) => {
            const px = -w + 4 + (i * (2 * w - 8)) / (n - 1);
            return C(...at(px, y1 + 4), ...at(px, y1 + [11, 7, 12, 8, 10][i]), 5.2 * k);
          })
        ),
        0.6
      );
    };
  // the plate it stands on: a paper doily
  piece(g, '#FCF8F1', U(...Array.from({ length: 9 }, (_, i) => E(...at(-40 + i * 10, 2 + Math.sin((i / 8) * PI) * 3), 7 * k, 5.5 * k))), 0.8);
  layer(32, 1, -18, '#F3D9A0', '#F4A6C4');
  for (const px of [-18, 0, 18]) ink(g, '#D8574F', E(...at(px, -2), 3 * k, 3 * k));
  layer(20, -18, -34, '#F3D9A0', '#FCF8F1');
  // a candle, its flame, and a cherry on either side
  piece(g, '#7CC4EE', P([at(-3.4, -51), at(3.4, -51), at(3.4, -34), at(-3.4, -34)]), 0.5);
  for (const py of [-47, -41]) ink(g, '#FCF8F1', P([at(-3.4, py + 2), at(3.4, py - 1), at(3.4, py + 1.4), at(-3.4, py + 4.4)]));
  piece(g, '#F7C948', S([at(0, -65), at(4.6, -56), at(0, -51), at(-4.6, -56)]), 0.5);
  for (const s of [-1, 1]) piece(g, '#D8374F', E(...at(s * 12, -37), 5.4 * k, 5.4 * k), 0.6);
}
