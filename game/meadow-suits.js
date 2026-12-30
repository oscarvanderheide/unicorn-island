// The clothes of the meadow's shop (set-breiwinkel.js), all that is their own: kids.js draws these pieces with her, in every pose.
//   onesieschaap   a knitted sheep: a hood of wool curls with two dark ears, rows of stitches down the suit
//   onesiebij      a bumblebee: two feelers, broad stripes, and small wings of its own as long as she wears nothing else on her back
//   tuinbroek      dungarees over a striped shirt, with a straw hat as long as she has nothing else on her head
import { piece, ink, line, E, S, C, U, P } from './cut.js';

export const MEADOW_SUITS = {
  onesieschaap: { kind: 'sheep', c: '#F4ECDC', c2: '#DCCFB8', belly: '#FCF8F1', btn: '#DCCFB8' },
  onesiebij: { kind: 'bee', c: '#F0BE45', c2: '#CF9C35', belly: '#F9DE96', btn: '#4B3D3D' }
};
export const DENIM = ['#6C93BE', '#4E759F'],
  SHIRT = '#D8574F';
const DARK = '#4B3D3D',
  WOOL = '#FCF8F1',
  STRAW = '#E6B748',
  PI = Math.PI;

const within = (g, shape, draw) => {
  if (!g.colour) return;
  g.save();
  g.beginPath();
  shape(g);
  g.clip();
  draw();
  g.restore();
};
/** what is on the suit itself, all round: stitches or stripes, inside its outline `body` */
export function suitPrint(g, body, on, cx, y0, y1, k = 1) {
  within(g, body, () => {
    if (on.kind === 'bee')
      for (let y = y0 + 13 * k; y < y1 + 12; y += 24 * k) ink(g, DARK, P([[cx - 60, y], [cx + 60, y], [cx + 60, y + 12 * k], [cx - 60, y + 12 * k]]));
    else
      for (let r = 0, y = y0 + 8 * k; y < y1 + 8; y += 13 * k, r++)
        for (let i = -3; i < 4; i++) {
          const x = cx + (i * 14 + (r % 2) * 7) * k;
          line(g, on.c2, 2.4 * k, [[x - 4 * k, y], [x, y + 5 * k], [x + 4 * k, y]]);
        }
  });
}
/** what stands on the hood, over a head of radius r at (x, y); `tilt`: seen from the side */
export function suitHood(g, on, x, y, r, tilt = 0) {
  const k = r / 41;
  if (on.kind === 'bee') {
    for (const s of [-1, 1]) {
      const a = [x + s * r * 0.36 + tilt * 6, y - r - 4 * k],
        b = [x + s * r * 0.64 + tilt * 16, y - r * 1.62];
      piece(g, DARK, C(...a, ...b, 3 * k), 0.5);
      piece(g, DARK, E(...b, 7.5 * k, 7.5 * k), 0.6);
    }
    return;
  }
  // (from the side only the ear on this side, over the wool)
  if (!tilt) for (const s of [-1, 1]) ear(g, x + s * (r + 12 * k), y - 4 * k, s, k);
  const [from, to] = tilt ? [0.72 * PI, 1.8 * PI] : [PI * 1.03, PI * 1.97],
    n = tilt ? 8 : 8;
  for (let i = 0; i <= n; i++) {
    const a = from + ((to - from) * i) / n;
    piece(g, i % 2 ? on.c : WOOL, E(x + Math.cos(a) * (r + 3 * k), y + Math.sin(a) * (r + 3 * k), 12.5 * k, 11.5 * k), 0.5);
  }
  if (tilt) ear(g, x - r * 0.68, y + 2 * k, -1, k);
}
const ear = (g, x, y, s, k) => {
  piece(g, DARK, E(x, y, 16 * k, 8 * k, s * 0.5), 0.6);
  ink(g, '#D9A3A0', E(x + s, y + k, 9.5 * k, 3.8 * k, s * 0.5));
};
/** the back of the hood, seen from behind: all curls */
export function suitBack(g, on, x, y, r) {
  if (on.kind !== 'sheep') return;
  for (let row = 0; row < 4; row++) {
    const v = -0.62 + row * 0.44,
      w = Math.sqrt(1 - v * v) * r;
    for (let i = 0; i < 4; i++) piece(g, (i + row) % 2 ? on.c : WOOL, E(x - w + ((i + 0.5) * w) / 2, y + v * r, 10.5, 9.5), 0.4);
  }
}
export function suitTail(g, x, y, d, on) {
  if (on.kind === 'sheep') piece(g, WOOL, U(E(x - d * 8, y + 6, 9, 8), E(x - d * 13, y + 1, 7, 7)), 0.6);
  // (the sting: round, it stings nobody)
  else piece(g, DARK, C(x - d * 2, y + 7, x - d * 14, y + 10, 7, 3.5), 0.5);
}
/** the shirt at the neck and the bib over it, on a dress or on a boy's shirt and shorts. `low`: where the bib ends; `patch`: how low the patch sits, or null */
export function dungarees(g, o, cx, view, low, patch) {
  const n = o.neck,
    side = view === 'side',
    m = cx + (side ? 5 : 0),
    w = side ? 11 : 15,
    box = (x0, y0, x1, y1) => P([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
  const chest = S([[cx - 16, n - 5], [cx + 16, n - 5], [cx + 19, n + 10], [cx + 20, n + 22], [cx - 20, n + 22], [cx - 19, n + 10]]);
  piece(g, SHIRT, chest, 0.4);
  within(g, chest, () => {
    for (let y = n; y < n + 24; y += 8) ink(g, '#F4ECDC', box(cx - 30, y, cx + 30, y + 3.4));
  });
  if (view === 'back') {
    piece(g, DENIM[0], box(cx - 20, n + 19, cx + 20, low), 0.4);
    piece(g, DENIM[1], U(C(cx - 13, n - 3, cx + 9, n + 23, 3.4), C(cx + 13, n - 3, cx - 9, n + 23, 3.4)), 0.4);
    return;
  }
  piece(g, DENIM[0], S([[m - w, n + 11], [m + w, n + 11], [m + w + 3, low], [m - w - 3, low]]), 0.5);
  for (const s of side ? [0] : [-1, 1]) {
    piece(g, DENIM[1], C(m + s * 13 - (side ? 3 : 0), n - 4, m + s * 10, n + 15, 3.4), 0.4);
    piece(g, STRAW, E(m + s * 10, n + 16, 3.6, 3.6), 0.3);
  }
  piece(g, DENIM[1], box(m - w * 0.55, n + 23, m + w * 0.55, n + 35), 0.3);
  if (patch) piece(g, STRAW, box(cx - 22, patch - 15, cx - 7, patch), 0.4);
}
/** the straw hat, on a head of radius r at (x, y) */
export function strawHat(g, x, y, r, side) {
  const k = r / 41,
    b = y - r * 0.56,
    t = x + (side ? 2 : 0),
    at = (px, py) => [t + px * k, b + py * k];
  piece(g, '#CF9C35', E(t + (side ? 4 : 0), b, r + 20 * k, 10.5 * k, side ? -0.05 : 0), 0.9);
  piece(g, STRAW, S([at(-35, 0), at(-32, -31), at(-16, -42), at(16, -42), at(32, -31), at(35, 0), at(0, 5)]), 0.8);
  piece(g, SHIRT, S([at(-36, -13), at(0, -8), at(36, -13), at(37, -1), at(0, 5), at(-37, -1)]), 0.4);
  const [fx, fy] = at(22, -11);
  piece(g, WOOL, U(...[0, 1, 2, 3, 4].map(i => E(fx + Math.cos(i * 1.257) * 6 * k, fy + Math.sin(i * 1.257) * 6 * k, 5 * k, 5 * k))), 0.5);
  ink(g, STRAW, E(fx, fy, 3.6 * k, 3.6 * k));
}
/** the dungarees in the shop: laid out with their hat over them */
export function dungareesIcon(g) {
  g.save();
  g.translate(60, 0);
  strawHat(g, 0, 47, 26, false);
  g.translate(0, 0);
  for (const s of [-1, 1]) piece(g, DENIM[0], C(s * 11, 84, s * 13, 106, 9.5, 9), 0.5);
  piece(g, DENIM[0], S([[-20, 62], [20, 62], [24, 90], [0, 95], [-24, 90]]), 0.6);
  g.scale(0.86, 0.86);
  dungarees(g, { neck: 60 }, 0, 'front', 98, null);
  g.restore();
}
