// The garden flowers cut from paper (Oscar, 2026-12-01: "i usually prefer the paper style ... make everything but the world
// itself paper style"; "just do it all"). They were small three-dimensional flowers of card discs on sticks (bloom() in
// props.js); now each is a flat card turned to the camera, for cardfield.js, as the meadow's and the castle's are. Kinds:
// daisy, tulip, sun (tall), rose, spike (a stalk of little bells). Every colour a set asks for has its own drawing, so a
// set still plants "a white daisy" or "a lilac spike". Each stands on the bottom of its canvas.
import { E, S as SM, C, U, P, piece, ink, line } from './cut.js';

/** the colours of each kind, in the order of its drawings (bloom()'s colours, unchanged) */
export const BLOOM_COLS = {
  daisy: ['#f2efe6', '#f4a6c4', '#f2c65c', '#b9a3e0'],
  tulip: ['#e98f8f', '#d9706c', '#f4a6c4', '#bba6ea', '#f2c65c'],
  sun: ['#f2c65c', '#e6b748', '#f6dfa6'],
  rose: ['#d9706c', '#bba6ea', '#f4a6c4'],
  spike: ['#bba6ea', '#9ed9cf', '#f4a6c4']
};
// a rose is three rings of paper, outside in
const ROSE3 = {
  '#d9706c': ['#d9706c', '#e98f8f', '#f8dde4'],
  '#bba6ea': ['#bba6ea', '#d3c6f2', '#f2efe6'],
  '#f4a6c4': ['#f4a6c4', '#f8dde4', '#fcf8f1']
};
const darker = (hex, k = 0.82) => {
  const n = parseInt(hex.slice(1), 16),
    c = s => Math.round(((n >> s) & 255) * k);
  return `rgb(${c(16)},${c(8)},${c(0)})`;
};
const STEM = '#6f8f55',
  LEAF = '#7f9d5e',
  LEAF2 = '#86a466';

// a stem from its foot up to the flower, a leaf on one side
function stalk(g, x, foot, x2, top, s, leafAt = 0.4) {
  const ly = foot - (foot - top) * leafAt,
    lx = x + (x2 - x) * leafAt;
  piece(
    g,
    LEAF,
    SM([
      [lx, ly + 4],
      [lx + s * 11, ly - 3],
      [lx + s * 24, ly - 10],
      [lx + s * 18, ly + 2],
      [lx + s * 5, ly + 8]
    ]),
    0.4
  );
  piece(g, STEM, C(x, foot, x2, top, 2.3, 1.8), 0.4);
}

export const DAISY = {
  w: 72,
  h: 100,
  size: 0.42,
  n: 4,
  pick: true,
  border: 3,
  draw(g, v) {
    const col = BLOOM_COLS.daisy[v],
      x = 36,
      y = 30;
    stalk(g, 36, 97, x, y + 8, v % 2 ? 1 : -1);
    const petals = [];
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2 + v * 0.3;
      petals.push(E(x + Math.cos(a) * 15, y + Math.sin(a) * 15, 10.5, 5.6, a));
    }
    piece(g, col, U(...petals), 0.7);
    ink(g, darker(col, 0.9), E(x, y, 11, 11));
    piece(g, '#e2a13c', E(x, y, 8, 8), 0.5);
    ink(g, 'rgba(255,240,200,.5)', E(x - 2.5, y - 2.5, 2.8, 2.4));
  }
};

export const TULIP = {
  w: 72,
  h: 110,
  size: 0.5,
  n: 5,
  pick: true,
  border: 3,
  draw(g, v) {
    const col = BLOOM_COLS.tulip[v],
      x = 36,
      y = 30,
      s = v % 2 ? 1 : -1;
    piece(
      g,
      LEAF2,
      SM([
        [x + 1, 107],
        [x + s * 15, 78],
        [x + s * 20, 54],
        [x + s * 7, 86]
      ]),
      0.4
    );
    piece(g, STEM, C(x, 107, x, y + 12, 2.4, 2), 0.4);
    piece(g, darker(col), E(x, y + 5, 17, 19), 0.6);
    piece(
      g,
      col,
      SM([
        [x - 21, y - 16],
        [x - 20, y + 15],
        [x, y + 26],
        [x + 20, y + 15],
        [x + 21, y - 16],
        [x + 10, y - 3],
        [x, y - 21],
        [x - 10, y - 3]
      ]),
      0.7
    );
    ink(g, 'rgba(255,245,235,.35)', E(x - 8, y + 5, 3.2, 10, 0.15));
  }
};

export const SUN = {
  w: 96,
  h: 190,
  size: 0.75,
  n: 3,
  pick: true,
  border: 3,
  draw(g, v) {
    const col = BLOOM_COLS.sun[v],
      x = 48,
      y = 44;
    for (const [s, at] of [
      [-1, 124],
      [1, 96]
    ])
      piece(
        g,
        LEAF,
        SM([
          [x, at + 6],
          [x + s * 16, at - 6],
          [x + s * 32, at - 8],
          [x + s * 24, at + 6],
          [x + s * 6, at + 12]
        ]),
        0.4
      );
    piece(g, STEM, C(x, 187, x, y + 10, 3, 2.4), 0.4);
    const pts = [];
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2,
        r = i % 2 ? 25 : 40;
      pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
    }
    piece(g, darker(col, 0.9), SM(pts.map(([px, py]) => [x + (px - x) * 0.9, y + (py - y) * 0.9 + 2])), 0.6);
    piece(g, col, SM(pts), 0.7);
    piece(g, '#8d6a48', E(x, y, 17, 17), 0.5);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      ink(g, '#6d5038', E(x + Math.cos(a) * 9, y + Math.sin(a) * 9, 2, 2));
    }
  }
};

export const BROSE = {
  w: 72,
  h: 100,
  size: 0.42,
  n: 3,
  pick: true,
  border: 3,
  draw(g, v) {
    const [a, b, c] = ROSE3[BLOOM_COLS.rose[v]],
      x = 36,
      y = 30;
    stalk(g, 36, 97, x, y + 10, 1, 0.45);
    piece(
      g,
      LEAF2,
      SM([
        [x, 72],
        [x - 18, 62],
        [x - 12, 56],
        [x - 2, 66]
      ]),
      0.4
    );
    piece(g, a, E(x, y, 23, 20), 0.8);
    piece(g, b, E(x + 1, y - 1, 15, 13), 0.6);
    piece(g, c, E(x + 2, y - 2, 8, 7), 0.4);
    line(g, darker(a), 1.8, [
      [x - 13, y + 8],
      [x, y + 14],
      [x + 13, y + 8]
    ]);
  }
};

export const SPIKE = {
  w: 64,
  h: 130,
  size: 0.48,
  n: 3,
  pick: true,
  border: 3,
  draw(g, v) {
    const col = BLOOM_COLS.spike[v];
    for (const s of [-1, 1])
      piece(
        g,
        LEAF,
        SM([
          [32, 127],
          [32 + s * 12, 108],
          [32 + s * 16, 92],
          [32 + s * 4, 114]
        ]),
        0.4
      );
    piece(g, STEM, C(30, 127, 27, 40, 2, 1.6), 0.4);
    piece(g, STEM, C(27, 40, 38, 18, 1.6, 1.3), 0.4);
    for (let k = 4; k >= 0; k--) {
      const bx = k % 2 ? 41 : 17,
        by = 100 - k * 15 - 20,
        s = k % 2 ? 1 : -1;
      piece(g, STEM, C(27, by - 4, bx, by, 1, 1), 0);
      piece(
        g,
        k % 2 ? darker(col, 0.9) : col,
        SM([
          [bx - 8, by - 2],
          [bx + 8, by - 2],
          [bx + 9 + s, by + 13],
          [bx + 4, by + 11],
          [bx, by + 14],
          [bx - 4, by + 11],
          [bx - 9 + s, by + 13]
        ]),
        0.5
      );
    }
    piece(g, col, E(39, 19, 5.5, 6.5), 0.4);
  }
};

/** the kinds, for cardField */
export const BLOOMS = { daisy: DAISY, tulip: TULIP, sun: SUN, rose: BROSE, spike: SPIKE };

/** which drawing of `kind` shows colour `col` (no colour asked, or one it does not have: chance picks with R) */
export function bloomVariant(kind, col, R) {
  const cs = BLOOM_COLS[kind],
    i = col ? cs.indexOf(col) : -1;
  return i >= 0 ? i : Math.floor(R() * cs.length);
}

/** a flower pot by her front door: terracotta, a cushion of leaves, three flowers of one colour (drawing v: which colour) */
const POT_COLS = ['#f4a6c4', '#f2c65c', '#bba6ea', '#e98f8f'];
export const POT = {
  w: 84,
  h: 96,
  size: 0.44,
  n: 4,
  border: 3,
  draw(g, v) {
    const col = POT_COLS[v];
    piece(
      g,
      LEAF2,
      SM([
        [16, 52],
        [20, 34],
        [34, 26],
        [50, 26],
        [64, 34],
        [68, 52]
      ]),
      0.5
    );
    for (const [x, y, s] of [
      [28, 36, 0.9],
      [44, 24, 1],
      [60, 38, 0.85]
    ]) {
      const petals = [];
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + v;
        petals.push(E(x + Math.cos(a) * 7 * s, y + Math.sin(a) * 7 * s, 5.5 * s, 4 * s));
      }
      piece(g, col, U(...petals), 0.6);
      piece(g, '#e2a13c', E(x, y, 3.4 * s, 3.4 * s), 0.3);
    }
    piece(
      g,
      '#c9764f',
      P([
        [22, 62],
        [62, 62],
        [57, 93],
        [27, 93]
      ]),
      0.6
    );
    piece(g, '#d98a5f', q => q.roundRect(14, 50, 56, 14, 4), 0.7);
    ink(g, 'rgba(255,235,215,.35)', q => q.roundRect(18, 53, 30, 3, 1.5));
  }
};
