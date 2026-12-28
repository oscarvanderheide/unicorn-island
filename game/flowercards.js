// The islands' plants drawn as cut paper (STYLE.md: few clean pieces, a white backing card, no outlines), for cardfield.js.
// Every island has its own (Oscar: no plant shared between islands). Each drawing stands on the bottom of its canvas with a
// margin of about 10 units. A draw function only uses its own seeded numbers, so it draws the same each time it is called.
import { rng } from './kit.js';
import { E, S as SM, C, P, piece, ink, line } from './cut.js';

const lerp = (a, b, t) => a + (b - a) * t;

/* ---------------- the meadow ---------------- */

// lavender: a clump of four or five stalks, each topped with a spike of little lilac buds
function lavenderStalk(g, x0, y0, x1, y1) {
  piece(g, '#7f9d5e', C(x0, y0, x1, y1, 2.2, 1.6), 0.4);
  const n = 6;
  for (let k = n; k >= 0; k--) {
    const t = k / (n + 1),
      x = lerp(x1, x0, t * 0.55),
      y = lerp(y1, y0, t * 0.55),
      s = k % 2 ? 1 : -1,
      r = 6.2 - k * 0.35;
    piece(g, k % 2 ? '#a58ed8' : '#bba6ea', E(x + s * 3.2, y, r * 0.85, r * 1.15, s * 0.4), 0.5);
  }
  piece(g, '#c9b8f0', E(x1, y1 - 3, 3.6, 4.6), 0.4);
}
export const LAVENDER = {
  w: 110,
  h: 150,
  size: 0.44,
  n: 3,
  pick: true,
  border: 3,
  draw(g, v) {
    const R = rng(301 + v * 17),
      m = 4 + (v % 2);
    for (const s of [-1, 1]) piece(g, '#8fa877', C(55, 140, 55 + s * 26, 112 - v * 4, 3, 1.5), 0.4); // two grey-green leaves at the foot
    for (let i = 0; i < m; i++) {
      const t = (i + 0.5) / m,
        x1 = 18 + t * 74 + (R() - 0.5) * 8,
        y1 = 26 + Math.abs(t - 0.5) * 34 + R() * 12;
      lavenderStalk(g, 55 + (t - 0.5) * 10, 140, x1, y1);
    }
  },
  hold: {
    w: 50,
    h: 150,
    size: 0.46,
    draw(g) {
      lavenderStalk(g, 25, 140, 25, 26);
    }
  }
};

// poppies: a red cup of four petals with a dark middle on a hairy stalk, a bud nodding beside it, cut leaves at the foot
function poppyHead(g, x, y, r) {
  piece(g, '#c25550', E(x, y - r * 0.15, r * 1.05, r * 0.85), 0.6); // the back petals
  piece(
    g,
    '#d9706c',
    SM([
      [x - r * 1.2, y - r * 0.5],
      [x - r * 0.4, y + r * 0.9],
      [x + r * 0.1, y + r * 0.2],
      [x - r * 0.3, y - r * 0.6]
    ]),
    0.7
  );
  piece(
    g,
    '#e07a6e',
    SM([
      [x + r * 1.2, y - r * 0.5],
      [x + r * 0.4, y + r * 0.9],
      [x - r * 0.1, y + r * 0.2],
      [x + r * 0.3, y - r * 0.6]
    ]),
    0.7
  );
  ink(g, '#4b3d3d', E(x, y - r * 0.45, r * 0.42, r * 0.2));
  ink(g, 'rgba(255,230,220,.35)', E(x - r * 0.55, y - r * 0.05, r * 0.25, r * 0.12, -0.6));
}
export const POPPY = {
  w: 110,
  h: 120,
  size: 0.4,
  n: 3,
  pick: true,
  border: 3,
  draw(g, v) {
    const R = rng(331 + v * 23),
      fx = 40 + v * 12,
      fy = 30 + R() * 6;
    for (const [s, l] of [
      [-1, 30],
      [1, 26]
    ])
      piece(
        g,
        '#7f9d5e',
        SM([
          [55, 112],
          [55 + s * l * 0.5, 96],
          [55 + s * l, 92],
          [55 + s * l * 0.7, 102],
          [55 + s * 8, 110]
        ]),
        0.4
      ); // cut leaves
    piece(g, '#86a466', C(55, 112, fx, fy + 10, 2.2, 1.8), 0.4);
    const bx = v === 1 ? 26 : 84,
      by = 52 + R() * 8;
    piece(g, '#86a466', C(55, 112, bx, by, 1.8, 1.5), 0.4);
    piece(g, '#9aa85a', E(bx + (bx < 55 ? -3 : 3), by + 4, 5, 7.5, bx < 55 ? 0.5 : -0.5), 0.5); // the bud, nodding
    ink(g, '#c25550', E(bx + (bx < 55 ? -4 : 4), by + 7, 2.4, 3));
    poppyHead(g, fx, fy, 23);
    if (v === 2) {
      piece(g, '#86a466', C(55, 112, 86, 46, 1.9, 1.6), 0.4);
      poppyHead(g, 86, 40, 17);
    }
  },
  hold: {
    w: 60,
    h: 130,
    size: 0.36,
    draw(g) {
      piece(g, '#86a466', C(30, 120, 30, 38, 2.2, 1.8), 0.4);
      piece(
        g,
        '#7f9d5e',
        SM([
          [30, 100],
          [16, 88],
          [10, 84],
          [14, 94],
          [28, 104]
        ]),
        0.4
      );
      poppyHead(g, 30, 30, 19);
    }
  }
};

// wheat: three or four stalks, each with a golden ear of grains in pairs, long blades of leaf
function ear(g, x0, y0, x1, y1) {
  piece(g, '#c9a94a', C(x0, y0, x1, y1 + 30, 1.8, 1.4), 0.4);
  for (let k = 0; k < 6; k++) {
    const t = k / 6,
      x = lerp(x1, lerp(x0, x1, 0.86), t),
      y = y1 + t * 34;
    for (const s of [-1, 1]) piece(g, s < 0 ? '#cf9c35' : '#e3c461', E(x + s * 4.2, y, 4.4, 7, s * 0.35), 0.4);
  }
  piece(g, '#e8cc6e', E(x1, y1 - 4, 2.8, 5), 0.3);
}
export const WHEAT = {
  w: 90,
  h: 170,
  size: 0.58,
  n: 3,
  pick: true,
  border: 3,
  draw(g, v) {
    const R = rng(361 + v * 29),
      m = 3 + (v === 1 ? 1 : 0);
    for (const s of [-1, 1]) piece(g, '#a8b47c', C(45, 160, 45 + s * 24, 112 + v * 6, 2.4, 1.2), 0.3); // blades of leaf
    for (let i = 0; i < m; i++) {
      const t = (i + 0.5) / m;
      ear(g, 45 + (t - 0.5) * 8, 160, 16 + t * 58 + (R() - 0.5) * 6, 14 + Math.abs(t - 0.5) * 26 + R() * 10);
    }
  },
  hold: {
    w: 40,
    h: 170,
    size: 0.56,
    draw(g) {
      piece(g, '#a8b47c', C(20, 160, 30, 120, 2, 1.2), 0.3);
      ear(g, 20, 160, 20, 14);
    }
  }
};

// a dandelion clock: a white ball of seeds on a stalk, a rosette of toothed leaves; drawing 1 is the stalk blown bare
function dandelionDraw(g, v) {
  piece(
    g,
    '#86a466',
    P([
      [14, 158],
      [26, 146],
      [30, 152],
      [40, 142],
      [44, 150],
      [50, 144],
      [56, 150],
      [60, 142],
      [70, 152],
      [74, 146],
      [86, 158]
    ]),
    0.3
  );
  piece(g, '#7f9d5e', C(50, 156, 50, 62, 2.2, 1.8), 0.4);
  if (v === 1) {
    piece(g, '#9aa85a', E(50, 58, 5, 6), 0.5); // the bare head
    piece(g, '#c9d79a', E(50, 54, 3.2, 3.2), 0.3);
    return;
  }
  const pts = [];
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2,
      r = i % 2 ? 31 : 36;
    pts.push([50 + Math.cos(a) * r, 44 + Math.sin(a) * r]);
  }
  piece(g, '#fcf8f1', SM(pts), 0.8);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    line(g, '#e2d6c1', 1.4, [
      [50 + Math.cos(a) * 6, 44 + Math.sin(a) * 6],
      [50 + Math.cos(a) * 27, 44 + Math.sin(a) * 27]
    ]);
  }
  ink(g, '#c79a66', E(50, 44, 5, 5));
}
export const DANDELION = {
  w: 100,
  h: 170,
  size: 0.5,
  n: 2,
  pick: true,
  border: 3,
  draw: dandelionDraw,
  hold: { w: 100, h: 170, size: 0.48, draw: g => dandelionDraw(g, 0) }
};

/** the meadow's umbrella tree (paper.js umbrella): a dark trunk forking into two branches under a wide, flat crown of three
 *  layers of paper, a lighter one on top. Its own drawing for each tree (seed), in its colours */
export function umbrellaTree(col, col2, seed) {
  return {
    w: 320,
    h: 330,
    draw(g) {
      const R = rng(seed),
        lean = (R() - 0.5) * 16;
      piece(g, '#6b4e36', C(160, 320, 160 + lean, 150, 13, 9), 0.6);
      for (const s of [-1, 1])
        piece(g, '#6b4e36', C(160 + lean, 158, 160 + lean + s * 70, 108 + R() * 10, 7, 4.5), 0.6);
      ink(g, 'rgba(255,240,220,.18)', C(156, 310, 156 + lean, 170, 3, 2));
      const crown = (cx, cy, rx, ry, c, k) => {
        const pts = [];
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * Math.PI * 2,
            w = 1 + (R() - 0.5) * 0.12 + (Math.sin(a) < 0 ? 0.04 : 0);
          pts.push([cx + Math.cos(a) * rx * w, cy + Math.sin(a) * ry * w]);
        }
        piece(g, c, SM(pts), k);
      };
      crown(160 + lean, 96, 148, 46, col, 1.2);
      crown(160 + lean + (R() - 0.5) * 20, 70, 112, 36, col2, 1);
      crown(160 + lean + (R() - 0.5) * 30, 48, 64, 24, col, 0.8);
      for (let i = 0; i < 4; i++)
        ink(g, 'rgba(255,255,235,.16)', E(110 + i * 34 + lean, 62 + (i % 2) * 8, 16, 5, -0.15));
    }
  };
}

/** a pine cut from paper (the forest's and the village's, which were 3D cones): a short trunk under three tiers of green,
 *  each a triangle with a cut zigzag hem, the top one coming to a point; the lit side of each tier a little paler.
 *  `v` (0..2) picks one of three cuts, so a grove is not one tree copied */
export function pineTree(col, v, trunk = true) {
  return {
    w: 220,
    h: 380,
    draw(g) {
      const R = rng(71 + v * 13),
        cx = 110 + (R() - 0.5) * 6;
      if (trunk) piece(g, '#6b4e36', C(110, 372, 110, 300, 11, 9), 0.6);
      for (let i = 0; i < 3; i++) {
        const bot = 322 - i * 92,
          top = i === 2 ? 14 : bot - 158,
          hw = 98 - i * 22 + (R() - 0.5) * 6,
          x = cx + (i - 1) * (R() - 0.5) * 4,
          teeth = 5 - i + (v % 2),
          pts = [[x, top]];
        pts.push([x + hw, bot]);
        for (let k = 1; k < teeth * 2; k++) {
          const t = k / (teeth * 2);
          pts.push([x + hw - t * hw * 2, bot + (k % 2 ? 14 + R() * 5 : 0)]);
        }
        pts.push([x - hw, bot]);
        piece(g, col, P(pts), 1 - i * 0.1);
        // the lit side, printed on: a paler wedge from the tip down the left
        ink(
          g,
          'rgba(255,252,225,.16)',
          P([
            [x, top + 6],
            [x - hw + 8, bot - 2],
            [x - hw * 0.25, bot - 2]
          ])
        );
      }
    }
  };
}

/** a colour mixed towards cream by k (0..1): the lighter tone of a piece */
const tint = (hex, k) => {
  const n = parseInt(hex.slice(1), 16),
    m = (c, w) => Math.round(c + (w - c) * k);
  return `rgb(${m(n >> 16, 252)},${m((n >> 8) & 255, 248)},${m(n & 255, 241)})`;
};
/** a round shape with a lumpy edge (wool, candy floss, a clipped bush): `n` lumps, `d` how deep */
const lumpy = (cx, cy, rx, ry, n, d, turn = 0) => {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2 + turn,
      k = i % 2 ? 1 + d : 1;
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  return SM(pts);
};

/* ---------------- the candy island ---------------- */
const SWEETS = ['#e98f8f', '#f2b56b', '#f2d86b', '#9ed9a0', '#8fc3e0', '#bba6ea']; // (wonders.js BANDS: a plot is all one of these)

// a pompom flower: a fluffy ball of wool in one of the rainbow's colours on a pale stalk with two round leaves
export const POMPOM = {
  w: 70,
  h: 110,
  size: 0.36,
  n: 6,
  pick: true,
  border: 3,
  draw(g, v) {
    const col = SWEETS[v % 6];
    piece(g, '#b9d08a', C(35, 102, 35 + (v % 2 ? 3 : -3), 44, 2.2, 1.8), 0.4);
    piece(g, '#a6c27a', E(24, 84, 9, 5, 0.5), 0.4);
    piece(g, '#a6c27a', E(46, 76, 9, 5, -0.5), 0.4);
    piece(g, col, lumpy(35 + (v % 2 ? 3 : -3), 32, 23, 22, 9, 0.12, v * 0.3), 0.9);
    piece(g, tint(col, 0.35), lumpy(31 + (v % 2 ? 3 : -3), 27, 13, 12, 7, 0.14, v), 0.4);
    ink(g, 'rgba(255,255,255,.4)', E(26 + (v % 2 ? 3 : -3), 22, 5, 3.5, -0.5));
  }
};

/** a candy-floss tree: a striped candy stick under a big soft cloud of floss in one colour and cream */
export const FLOSS = {
  w: 200,
  h: 300,
  size: 2.0,
  n: 6,
  draw(g, v) {
    const col = SWEETS[v % 6],
      R = rng(611 + v * 13);
    piece(g, '#fbf5ea', C(100, 290, 100, 120, 7, 6), 0.6);
    for (let y = 130; y < 285; y += 22)
      ink(
        g,
        col,
        P([
          [92, y + 10],
          [108, y],
          [108, y + 8],
          [92, y + 18]
        ])
      );
    const lump = (x, y, r, c) => piece(g, c, lumpy(x, y, r, r * 0.86, 8, 0.07, R() * 3), 0.9);
    lump(100, 96, 62, col);
    lump(52, 112, 40, '#fbf7ee');
    lump(150, 108, 42, tint(col, 0.45));
    lump(92, 50, 40, tint(col, 0.45));
    lump(128, 62, 34, '#fbf7ee');
    lump(70, 72, 30, col);
    for (const [x, y] of [
      [80, 40],
      [140, 96],
      [46, 100]
    ])
      ink(g, 'rgba(255,255,255,.35)', E(x, y, 10, 6, -0.4));
  }
};

/* ---------------- the castle ---------------- */
const ROSES = [
  ['#f4a6c4', '#f8dde4', '#e48fb2'],
  ['#d9706c', '#e98f8f', '#c25550']
];
function roseDraw(g, v, x = 40, top = 30) {
  const [a, b, c] = ROSES[v % 2];
  piece(g, '#6f8f55', C(x, 102, x, top + 14, 2.2, 2), 0.4);
  piece(
    g,
    '#7f9d5e',
    SM([
      [x, 82],
      [x - 22, 70],
      [x - 16, 64],
      [x - 2, 74]
    ]),
    0.4
  );
  piece(
    g,
    '#7f9d5e',
    SM([
      [x, 66],
      [x + 22, 56],
      [x + 16, 50],
      [x + 2, 60]
    ]),
    0.4
  );
  piece(g, c, E(x, top, 21, 18), 0.8); // the outer petals
  piece(
    g,
    a,
    SM([
      [x - 20, top - 2],
      [x - 8, top + 18],
      [x + 8, top + 18],
      [x + 20, top - 2],
      [x, top + 6]
    ]),
    0.7
  );
  piece(g, b, E(x, top - 5, 11, 9), 0.5);
  line(g, c, 2, [
    [x - 6, top - 6],
    [x - 1, top - 10],
    [x + 5, top - 6],
    [x + 1, top - 1],
    [x - 3, top - 4]
  ]);
}
/** a rose bush of the castle's beds: one big rose on a thorny stalk, two leaves */
export const ROSE = {
  w: 80,
  h: 110,
  size: 0.38,
  n: 2,
  pick: true,
  border: 3,
  draw: (g, v) => roseDraw(g, v)
};

/** a cypress: a tall green flame of paper, a lighter layer on its sunny side, a stump of trunk */
export const CYPRESS = {
  w: 90,
  h: 320,
  size: 2.7,
  n: 2,
  draw(g, v) {
    const [a, b] = v ? ['#5f8665', '#76a07a'] : ['#6f9670', '#86ad86'];
    piece(g, '#8d6a48', C(45, 310, 45, 280, 6, 5), 0.5);
    piece(
      g,
      a,
      SM([
        [45, 8],
        [70, 90],
        [78, 190],
        [70, 270],
        [45, 292],
        [20, 270],
        [12, 190],
        [20, 90]
      ]),
      1
    );
    piece(
      g,
      b,
      SM([
        [45, 30],
        [56, 100],
        [60, 200],
        [52, 262],
        [42, 250],
        [38, 160],
        [40, 80]
      ]),
      0.4
    );
    for (let y = 70; y < 270; y += 38) ink(g, 'rgba(40,70,50,.22)', E(34 + ((y / 38) % 2) * 22, y, 10, 4, 0.3));
  }
};

/** a clipped bush in a terracotta pot: 0 a ball, 1 a ball on a ball, 2 a cone */
export const TOPIARY = {
  w: 90,
  h: 205,
  size: 1.5,
  n: 3,
  draw(g, v) {
    const GY = 195,
      G = '#6f9670',
      G2 = '#86ad86';
    piece(
      g,
      '#c98a5e',
      P([
        [22, GY - 30],
        [68, GY - 30],
        [62, GY],
        [28, GY]
      ]),
      0.6
    );
    piece(
      g,
      '#d89a6e',
      P([
        [18, GY - 34],
        [72, GY - 34],
        [72, GY - 26],
        [18, GY - 26]
      ]),
      0.4
    );
    piece(g, '#8d6a48', C(45, GY - 32, 45, GY - 80, 3.4, 3), 0.4);
    if (v === 2) {
      piece(
        g,
        G,
        SM([
          [45, 30],
          [60, 70],
          [80, 150],
          [45, 146],
          [10, 150],
          [30, 70]
        ]),
        1
      );
      piece(
        g,
        G2,
        SM([
          [45, 44],
          [54, 80],
          [62, 132],
          [46, 128],
          [40, 80]
        ]),
        0.4
      );
      return;
    }
    piece(g, G, lumpy(45, GY - 106, 37, 36, 10, 0.06), 1);
    piece(g, G2, lumpy(38, GY - 114, 18, 16, 6, 0.1), 0.4);
    if (v === 1) {
      piece(g, G, lumpy(45, 37, 23, 22, 8, 0.07), 1);
      piece(g, G2, lumpy(40, 32, 11, 10, 5, 0.12), 0.4);
    }
  }
};
