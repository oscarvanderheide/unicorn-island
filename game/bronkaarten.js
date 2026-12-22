// The warm springs' cut-paper drawings (warmebron.js): the enormous blooms, the shy bud that opens in the warmth, the big
// round leaves at their feet, the folded paper duck, the bee asleep in the bud. STYLE.md: few clean pieces, no outlines.
import { E, S as SM, C, P, U, piece, ink, line } from './cut.js';

/** a petal from (x, y), `l` long and `w` wide, pointing along `a` (0 is up, clockwise) */
const petal = (x, y, a, l, w) => {
  const s = Math.sin(a),
    c = Math.cos(a),
    at = (u, v) => [x + s * u + c * v, y - c * u + s * v];
  return SM([
    at(-l * 0.04, 0),
    at(l * 0.3, -w * 0.42),
    at(l * 0.82, -w * 0.66),
    at(l * 1.12, 0),
    at(l * 0.82, w * 0.66),
    at(l * 0.3, w * 0.42)
  ]);
};
const vein = (g, col, x, y, a, r0, r1) =>
  line(g, col, 2.6, [
    [x + Math.sin(a) * r0, y - Math.cos(a) * r0],
    [x + Math.sin(a) * r1, y - Math.cos(a) * r1]
  ]);

/** the open bloom, looking at us: two rows of broad petals round a golden heart. v: its colour */
const BLOEI = [
  ['#d97f74', '#e99a88', '#c56c66', '#f3b9a4'],
  ['#d991a6', '#e9afbd', '#c47b93', '#f5cfd4'],
  ['#e3a56a', '#f0c088', '#cf8f58', '#f8dcb0']
];
export const BLOEM = {
  w: 230,
  h: 230,
  size: 1.7,
  n: 3,
  draw(g, v) {
    const [back, front, dark, pale] = BLOEI[v % 3],
      x = 115,
      y = 115;
    for (let i = 0; i < 7; i++) piece(g, i % 2 ? back : dark, petal(x, y, (i / 7) * 6.283 + 0.2, 88, 66), 0.9);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 6.283 + 0.62;
      piece(g, front, petal(x, y, a, 62, 54), 0.9);
      vein(g, pale, x, y, a, 26, 50);
    }
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * 6.283 + 0.1;
      piece(g, '#e6b748', C(x, y, x + Math.sin(a) * 30, y - Math.cos(a) * 30, 2.4, 2), 0.3);
      piece(g, '#f6dc8e', E(x + Math.sin(a) * 32, y - Math.cos(a) * 32, 5, 5), 0.4);
    }
    piece(g, '#cf9c35', E(x, y, 20, 19), 0.8);
    piece(g, '#e6b748', E(x - 1, y - 2, 14, 13), 0.4);
  }
};

/** the bud from the side, on its cup. f: 0 shut, 1 a chink, 2 half open, 3 wide open with its golden heart */
export function knop(g, f) {
  const x = 120,
    y = 182,
    o = [0, 0.2, 0.52, 0.95][f],
    L = [104, 106, 104, 102][f],
    W = [58, 58, 60, 62][f],
    B = '#b98fd0',
    F = '#cdaae0',
    D = '#a27abc';
  for (const [k, c] of [
    [-1, D],
    [1, D],
    [0, B]
  ])
    piece(g, c, petal(x, y, k * o * 1.05, L * 1.06, W), 0.9);
  if (f >= 2) {
    for (let i = 0; i < 7; i++) {
      const a = (i - 3) * 0.17 * (f - 1);
      piece(g, '#e6b748', C(x, y - 12, x + Math.sin(a) * 74, y - Math.cos(a) * 74, 2.6, 2.2), 0.3);
      piece(g, '#f8e09a', E(x + Math.sin(a) * 77, y - Math.cos(a) * 77, 6, 6), 0.4);
    }
  }
  for (const [k, l] of f < 2
    ? [
        [-0.5, 0.96],
        [0.5, 0.92]
      ]
    : [
        [-0.62, 0.78],
        [0.62, 0.76],
        [0, 0.56]
      ]) {
    const a = k * (o * 1.25 + 0.16);
    piece(g, F, petal(x, y, a, L * l, W * 0.98), 0.9);
    vein(g, '#e6d2ee', x, y, a, 34, L * l * 0.8);
  }
  // the green cup it sits in
  for (const k of [-0.75, 0, 0.75])
    piece(g, k ? '#6f9a72' : '#86ad7a', petal(x, y + 12, k * (0.8 + o * 0.5), 42, 24), 0.7);
  piece(g, '#6f9a72', E(x, y + 12, 17, 13), 0.6);
}
export const KNOP = { w: 240, h: 210, size: 1.35 };

/** big round leaves on short stalks, for the island's card field. v: one tall, two together, one broad and low */
const blad = (g, x, y, rx, ry, a, c, d) => {
  piece(g, c, U(E(x, y, rx, ry, a)), 1);
  // (a slit where the stalk comes in, its veins out to the edge)
  for (let i = -2; i <= 2; i++) {
    const b = a + i * 0.52,
      s = Math.sin(b),
      k = Math.cos(b);
    line(g, d, 3, [
      [x - Math.sin(a) * ry * 0.5, y + Math.cos(a) * ry * 0.5],
      [x + s * rx * 0.72, y - k * ry * 0.72]
    ]);
  }
};
export const BLAD = {
  w: 210,
  h: 170,
  size: 0.95,
  n: 3,
  draw(g, v) {
    if (v === 0) {
      piece(g, '#7f9d63', C(105, 160, 112, 96, 5, 4), 0.4);
      blad(g, 112, 66, 58, 50, 0.12, '#86ad7a', '#a9c795');
    } else if (v === 1) {
      piece(g, '#6f8f5c', C(104, 160, 62, 106, 5, 4), 0.4);
      piece(g, '#7f9d63', C(108, 160, 146, 92, 5, 4), 0.4);
      blad(g, 60, 92, 46, 38, -0.3, '#6f9a72', '#8fb489');
      blad(g, 146, 72, 50, 44, 0.3, '#93b683', '#b5cf9f');
    } else {
      piece(g, '#7f9d63', C(105, 160, 105, 124, 6, 5), 0.4);
      blad(g, 105, 112, 88, 40, 0, '#79a27a', '#9cc093');
    }
  }
};

/** a duck folded from one sheet: straight cuts, a light and a dark side to every fold. Facing right, afloat */
export const VOUWEEND = {
  w: 140,
  h: 116,
  size: 0.5,
  draw(g) {
    piece(
      g,
      '#e3ab45',
      P([
        [14, 62],
        [40, 78],
        [30, 98],
        [18, 88]
      ])
    );
    piece(
      g,
      '#e9b64f',
      P([
        [24, 74],
        [92, 66],
        [116, 80],
        [98, 104],
        [40, 104]
      ])
    );
    piece(
      g,
      '#f3cb6a',
      P([
        [34, 76],
        [84, 58],
        [96, 84],
        [52, 92]
      ]),
      0.7
    );
    piece(
      g,
      '#dca03e',
      P([
        [52, 92],
        [96, 84],
        [84, 58]
      ]),
      0.4
    );
    piece(
      g,
      '#f0c35e',
      P([
        [78, 74],
        [80, 34],
        [104, 24],
        [116, 44],
        [104, 84]
      ])
    );
    piece(
      g,
      '#f8dc8a',
      P([
        [80, 34],
        [104, 24],
        [110, 34],
        [92, 48]
      ]),
      0.4
    );
    piece(
      g,
      '#e2803e',
      P([
        [112, 38],
        [134, 46],
        [113, 54]
      ]),
      0.6
    );
    ink(g, '#33262e', E(101, 42, 4.4, 5));
    ink(g, '#fcf8f1', E(102.4, 40.4, 1.5, 1.5));
    ink(g, 'rgba(240,120,110,.4)', E(97, 55, 6, 4));
  }
};

/** the bee who sleeps in the bud. f: 0 and 1 its wings up and down */
export const BIJ = {
  w: 110,
  h: 92,
  size: 0.34,
  draw(g, f) {
    piece(g, '#e6eef0', f ? E(48, 30, 15, 20, -0.5) : E(40, 40, 20, 13, 0.3), 0.6);
    piece(g, '#f8f6ee', f ? E(64, 28, 14, 21, 0.2) : E(60, 36, 20, 13, -0.1), 0.6);
    piece(g, '#f2c65c', E(54, 58, 34, 24));
    for (const x of [38, 56]) piece(g, '#6b5148', C(x, 40, x - 1, 76, 5, 5), 0);
    piece(g, '#f6d680', E(80, 54, 18, 17), 0.6);
    ink(g, '#33262e', E(85, 52, 3.6, 4.4));
    ink(g, 'rgba(240,120,150,.45)', E(80, 62, 5, 3.4));
    line(g, '#6b5148', 2.4, [
      [84, 40],
      [90, 30],
      [96, 30]
    ]);
  }
};
