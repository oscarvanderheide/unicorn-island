// The drawings of the enchanted paintings (set-kasteelpuzzel1.js), cut from paper with cut.js. Each painting is PW x PH
// units (150 to one of the room's), drawn right up to its outer edge: the frame lies over it and is cut open where a path
// or the water runs out. Where those ends lie comes from the rules (paintings.js ENDS): endY(). So what is drawn and what
// the unicorn can walk are one thing.
import { E, S, C, U, P, piece, ink, line, eye, rng, cutout } from './cut.js';
import { PAPER } from './kit.js';

export const PW = 330,
  PH = 363,
  RIM = 16;
/** how high the ends of a path lie (low, middle, high) and the water's, from the painting's top */
export const PATHY = { 1: 268, 2: 186, 3: 104 },
  WATERY = 324;
export const endY = ([kind, h]) => (kind === 'water' ? WATERY : PATHY[h]);
export const endH = ([kind]) => (kind === 'water' ? 21 : 13);

/** the line the unicorn walks along in each painting, from its side a to its side b (in the forest and on the mountain
 *  there is something in the way: `gap`, the part of the line it cannot pass yet, as places along x) */
export const WALK = {
  weide: [
    [112, 247],
    [135, 260],
    [178, 270],
    [240, 266],
    [290, 268],
    [330, 268]
  ],
  bos: [
    [0, 268],
    [60, 268],
    [112, 264],
    [126, 255],
    [214, 234],
    [262, 212],
    [300, 188],
    [330, 186]
  ],
  rivier: [
    [0, 186],
    [80, 186],
    [112, 178],
    [147, 170],
    [182, 178],
    [214, 186],
    [330, 186]
  ],
  berg: [
    [0, 186],
    [66, 185],
    [118, 168],
    [170, 142],
    [226, 112],
    [276, 104],
    [330, 104]
  ],
  kasteel: [
    [0, 104],
    [44, 106],
    [82, 124],
    [104, 152],
    [136, 176],
    [172, 190]
  ]
};
export const GAP = { bos: [104, 222], berg: [134, 206] };
/** where the apple floats: from where it falls in (or comes in) to where it lies still */
export const FLOW = {
  rivier: [
    [203, 292],
    [232, 306],
    [268, 316],
    [302, 322]
  ],
  weide: [
    [0, 324],
    [34, 326],
    [66, 327]
  ],
  berg: [
    [330, 324],
    [290, 325],
    [236, 322]
  ]
};

/* ---------------- a few ways to cut ---------------- */
/** a smooth line through the points, as many points */
export function curve(pts, n = 8) {
  const out = [],
    at = i => pts[Math.max(0, Math.min(pts.length - 1, i))];
  for (let i = 0; i < pts.length - 1; i++)
    for (let k = 0; k < n; k++) {
      const t = k / n,
        [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      out.push(
        [0, 1].map(
          j =>
            0.5 *
            (2 * b[j] +
              (c[j] - a[j]) * t +
              (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t +
              (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)
        )
      );
    }
  out.push(pts[pts.length - 1]);
  return out;
}
/** land: everything under a line from left to right, one sheet of paper */
const land = (g, col, pts, lift = 1, bottom = PH + 12) => {
  const c = curve(pts);
  piece(g, col, P([...c, [c[c.length - 1][0], bottom], [c[0][0], bottom]]), lift);
};
/** a strip along a line, w wide (or a list of widths, one for each point) */
const strip = (pts, w) => {
  const c = curve(pts),
    N = c.length - 1,
    wide = i => {
      if (!Array.isArray(w)) return w;
      const u = (i / N) * (w.length - 1),
        k = Math.min(w.length - 2, Math.floor(u));
      return w[k] + (w[k + 1] - w[k]) * (u - k);
    },
    up = [],
    down = [];
  c.forEach(([x, y], i) => {
    const [px, py] = c[Math.max(0, i - 1)],
      [qx, qy] = c[Math.min(N, i + 1)],
      l = Math.hypot(qx - px, qy - py) || 1,
      nx = -(qy - py) / l,
      ny = (qx - px) / l,
      h = wide(i) / 2;
    up.push([x + nx * h, y + ny * h]);
    down.push([x - nx * h, y - ny * h]);
  });
  return P([...up, ...down.reverse()]);
};
const ROAD = '#f6e5bd',
  ROAD2 = '#cfa873';
/** a path: the same warm sand in every painting, a darker sheet under it that shows as its edge */
const road = (g, pts, w = 23) => {
  piece(
    g,
    ROAD2,
    strip(
      pts.map(([x, y]) => [x, y + 5]),
      w
    ),
    1
  );
  piece(g, ROAD, strip(pts, w - 3), 0);
};
/** past the painting's edges, so an end is cut off square by the edge and not by the scissors */
const out = (pts, a, b) => [
  ...(a ? [[pts[0][0] - 14, pts[0][1]]] : []),
  ...pts,
  ...(b ? [[pts[pts.length - 1][0] + 14, pts[pts.length - 1][1]]] : [])
];
const puff = (x, y, w, n, seed, h = 0.62) => {
  const R = rng(seed),
    bs = [E(x, y, w * 0.5, w * 0.5 * h)];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r = w * (0.2 + R() * 0.07);
    bs.push(E(x + Math.cos(a) * w * 0.36, y + Math.sin(a) * w * 0.36 * h, r, r * 0.92));
  }
  return U(...bs);
};
const cloud = (g, col, x, y, w) =>
  piece(
    g,
    col,
    U(
      E(x, y, w * 0.5, w * 0.12),
      E(x - w * 0.18, y - w * 0.09, w * 0.17, w * 0.13),
      E(x + w * 0.08, y - w * 0.14, w * 0.2, w * 0.17),
      E(x + w * 0.29, y - w * 0.05, w * 0.13, w * 0.1)
    ),
    0.5
  );
/** a fir: a few folded skirts of paper */
const fir = (g, x, y, h, c1, c2, lift = 0.7) => {
  piece(
    g,
    '#7a5a4e',
    P([
      [x - h * 0.035, y - h * 0.1],
      [x + h * 0.035, y - h * 0.1],
      [x + h * 0.035, y],
      [x - h * 0.035, y]
    ]),
    0.4
  );
  for (let i = 0; i < 3; i++) {
    const b = y - h * (0.07 + i * 0.25),
      t = b - h * (0.44 - i * 0.02),
      w = h * (0.25 - i * 0.055);
    piece(
      g,
      c1,
      P([
        [x, t],
        [x + w, b],
        [x + w * 0.4, b - h * 0.028],
        [x, b],
        [x - w * 0.45, b - h * 0.028],
        [x - w, b]
      ]),
      lift
    );
    piece(
      g,
      c2,
      P([
        [x, t + 1],
        [x + w * 0.96, b - 1],
        [x + w * 0.4, b - h * 0.034],
        [x + w * 0.1, b - 3]
      ]),
      0
    );
  }
};
const cypress = (g, x, y, h, c1, c2) => {
  piece(
    g,
    c1,
    S([
      [x, y - h * 1.08],
      [x + h * 0.13, y - h * 0.4],
      [x + h * 0.1, y + h * 0.04],
      [x - h * 0.1, y + h * 0.04],
      [x - h * 0.13, y - h * 0.4]
    ]),
    0.7
  );
  piece(
    g,
    c2,
    S([
      [x + h * 0.02, y - h * 0.86],
      [x + h * 0.095, y - h * 0.35],
      [x + h * 0.07, y],
      [x + h * 0.02, y - h * 0.1]
    ]),
    0
  );
};
const flower = (g, x, y, r, col, mid = '#f2c65c') => {
  piece(
    g,
    col,
    U(
      ...[0, 1, 2, 3, 4].map(i =>
        E(x + Math.cos(i * 1.257 - 1.57) * r * 0.62, y + Math.sin(i * 1.257 - 1.57) * r * 0.62, r * 0.48, r * 0.48)
      )
    ),
    0.5
  );
  piece(g, mid, E(x, y, r * 0.3, r * 0.3), 0);
};
const blade = (g, x, y, h, bend, w, col, lift = 0.4) =>
  piece(
    g,
    col,
    S([
      [x - w, y + 3],
      [x - w * 0.8 + bend * 0.3, y - h * 0.5],
      [x + bend, y - h * 1.06],
      [x + bend, y - h * 1.06],
      [x + w * 0.8 + bend * 0.3, y - h * 0.5],
      [x + w, y + 3]
    ]),
    lift
  );
const sunDisc = (g, x, y, r, c1, c2) => {
  piece(g, c2, E(x, y, r * 1.5, r * 1.5), 0.3);
  piece(g, c1, E(x, y, r, r), 0.6);
};

/* ---------------- the meadow ---------------- */
function weide(g) {
  piece(g, '#cfe3df', q => q.rect(-9, -9, PW + 18, PH + 18), 0);
  land(
    g,
    '#e2ead9',
    [
      [-9, 92],
      [80, 78],
      [190, 98],
      [339, 76]
    ],
    0.3
  );
  land(
    g,
    '#f3e7cd',
    [
      [-9, 124],
      [90, 116],
      [220, 128],
      [339, 112]
    ],
    0.3
  );
  sunDisc(g, 244, 74, 25, '#f7d78a', '#f6e7bd');
  cloud(g, '#fbf4e6', 90, 62, 92);
  cloud(g, '#fbf4e6', 300, 116, 60);
  land(
    g,
    '#b3c6d8',
    [
      [-9, 158],
      [60, 132],
      [130, 152],
      [210, 126],
      [339, 162]
    ],
    0.6
  );
  land(
    g,
    '#a9cdb4',
    [
      [-9, 182],
      [70, 158],
      [160, 176],
      [250, 152],
      [339, 172]
    ],
    0.7
  );
  // little round trees along the far hill, planted as a wood
  for (const [x, y, r] of [
    [226, 154, 10],
    [241, 151, 13],
    [259, 151, 11],
    [274, 154, 9]
  ])
    piece(g, '#7fae93', E(x, y - r * 0.6, r, r * 1.1), 0.5);
  land(
    g,
    '#a8c97f',
    [
      [-9, 214],
      [60, 192],
      [150, 190],
      [240, 206],
      [339, 194]
    ],
    0.9
  );
  // furrows of a lavender field over the hill
  for (let i = 0; i < 5; i++)
    piece(
      g,
      i % 2 ? '#b9a5d8' : '#a48fcb',
      strip(
        [
          [196 + i * 26, 206 - i],
          [214 + i * 24, 220],
          [236 + i * 24, 240]
        ],
        [3, 6, 9]
      ),
      0.4
    );
  land(
    g,
    '#8fba70',
    [
      [-9, 240],
      [50, 214],
      [120, 216],
      [200, 240],
      [339, 236]
    ],
    1
  );
  // the blossom tree behind the house
  piece(g, '#8d6a58', C(46, 216, 42, 170, 5, 3.5), 0.6);
  piece(g, '#eda3b9', puff(40, 146, 66, 8, 11, 0.9), 0.9);
  piece(g, '#f6c5d0', puff(35, 138, 40, 7, 12, 0.85), 0.5);
  for (const [x, y] of [
    [22, 158],
    [58, 134],
    [46, 160],
    [28, 126]
  ])
    piece(g, '#fdf0ec', E(x, y, 3.4, 3.4), 0.3);
  // the cottage: a warm door that the path begins at
  piece(
    g,
    '#d8705a',
    P([
      [126, 162],
      [126, 139],
      [138, 139],
      [138, 170]
    ]),
    0.7
  );
  piece(
    g,
    '#fbf1de',
    P([
      [72, 178],
      [146, 178],
      [146, 236],
      [72, 236]
    ]),
    1
  );
  piece(
    g,
    '#ecdcc2',
    P([
      [72, 226],
      [146, 226],
      [146, 236],
      [72, 236]
    ]),
    0
  );
  piece(
    g,
    '#d9785c',
    P([
      [61, 184],
      [81, 148],
      [137, 148],
      [157, 184]
    ]),
    1
  );
  piece(
    g,
    '#c5634b',
    P([
      [61, 184],
      [66, 175],
      [152, 175],
      [157, 184]
    ]),
    0
  );
  for (const [x, y] of [
    [88, 161],
    [104, 161],
    [120, 161]
  ])
    piece(g, '#e89178', E(x, y, 6, 4), 0);
  piece(
    g,
    '#5f9a92',
    S([
      [100, 238],
      [100, 190],
      [111, 186],
      [122, 190],
      [122, 238],
      [111, 238]
    ]),
    0.6
  );
  ink(g, '#f2c65c', E(117, 216, 1.9, 1.9));
  for (const x of [84, 134]) {
    piece(
      g,
      '#8fc0cf',
      P([
        [x - 7, 197],
        [x + 7, 197],
        [x + 7, 213],
        [x - 7, 213]
      ]),
      0.4
    );
    piece(
      g,
      '#fbf1de',
      U(
        P([
          [x - 0.9, 197],
          [x + 0.9, 197],
          [x + 0.9, 213],
          [x - 0.9, 213]
        ]),
        P([
          [x - 7, 204],
          [x + 7, 204],
          [x + 7, 206],
          [x - 7, 206]
        ])
      ),
      0
    );
    for (let i = 0; i < 3; i++) piece(g, '#e58ba5', E(x - 6 + i * 6, 215, 3.4, 3), 0.4);
  }
  for (const [x, y, r] of [
    [140, 130, 5],
    [146, 119, 6.5],
    [156, 107, 8]
  ])
    piece(g, '#f7efe2', E(x, y, r * 1.2, r), 0.3);
  land(
    g,
    '#7fae66',
    [
      [-9, 262],
      [40, 246],
      [100, 252],
      [180, 276],
      [339, 278]
    ],
    1
  );
  road(g, out([[111, 239], ...WALK.weide.slice(1)], false, true));
  // the near bank, and the pond with its reeds in the corner
  land(
    g,
    '#6c9f5c',
    [
      [-9, 292],
      [60, 288],
      [150, 294],
      [230, 296],
      [339, 288]
    ],
    1
  );
  piece(
    g,
    '#5e9150',
    S([
      [-30, 292],
      [70, 288],
      [150, 300],
      [172, 336],
      [150, 380],
      [-30, 380]
    ]),
    0.5
  );
  piece(
    g,
    '#7cbcc9',
    S([
      [-40, 300],
      [60, 297],
      [138, 308],
      [156, 338],
      [138, 380],
      [-40, 380]
    ]),
    0.8
  );
  piece(
    g,
    '#a9d8dc',
    S([
      [-20, 312],
      [40, 308],
      [70, 314],
      [40, 319],
      [-20, 320]
    ]),
    0
  );
  piece(
    g,
    '#a9d8dc',
    S([
      [92, 332],
      [120, 329],
      [136, 334],
      [118, 338]
    ]),
    0
  );
  for (const [x, y] of [
    [104, 319],
    [126, 322]
  ]) {
    piece(g, '#5d9a63', E(x, y, 10, 4.6), 0.5);
    flower(g, x + 1, y - 4, 6, '#f8dbe2');
  }
  // a patch of poppies on the right
  for (const [x, h, b] of [
    [196, 26, -3],
    [212, 34, 2],
    [230, 28, 4],
    [246, 36, -2],
    [264, 27, 3],
    [284, 33, -3],
    [302, 26, 3]
  ])
    blade(g, x, 345, h, b, 2.4, '#4f8349');
  for (const [x, y, r] of [
    [193, 317, 9],
    [214, 309, 11],
    [234, 316, 9],
    [244, 306, 11],
    [267, 316, 10],
    [281, 309, 11],
    [305, 317, 9]
  ]) {
    piece(
      g,
      '#dc5f4e',
      U(
        E(x - r * 0.45, y, r * 0.66, r * 0.8),
        E(x + r * 0.45, y, r * 0.66, r * 0.8),
        E(x, y + r * 0.2, r * 0.7, r * 0.7)
      ),
      0.6
    );
    piece(g, '#4b3d3d', E(x, y + 1, r * 0.24, r * 0.24), 0);
  }
  for (const [x, h, b] of [
    [10, 40, 3],
    [20, 52, -3],
    [30, 42, 5]
  ])
    blade(g, x, 352, h, b, 2.6, '#4f8349');
  for (const [x, y] of [
    [13, 312],
    [17, 300]
  ])
    piece(g, '#8d6248', E(x, y, 3.4, 9), 0.5);
}

/* ---------------- the forest ---------------- */
function bos(g) {
  piece(g, '#f0cf98', q => q.rect(-9, -9, PW + 18, PH + 18), 0);
  sunDisc(g, 176, 116, 40, '#fbecc0', '#f7dda6');
  const trunk = (x, w, col, lean = 0, top = -14) =>
    piece(
      g,
      col,
      P([
        [x - w * 0.34 + lean, top],
        [x + w * 0.34 + lean, top],
        [x + w * 0.42, 190],
        [x + w * 0.7, 300],
        [x - w * 0.7, 300],
        [x - w * 0.42, 190]
      ]),
      0.7
    );
  for (const [x, w] of [
    [70, 9],
    [112, 7],
    [150, 8],
    [212, 7],
    [246, 9],
    [286, 8]
  ])
    trunk(x, w, '#c9c79c');
  piece(g, '#b4c29b', U(E(40, 30, 92, 42), E(300, 24, 96, 48), E(170, -2, 110, 32)), 0.6);
  land(
    g,
    '#a3b88f',
    [
      [-9, 206],
      [80, 190],
      [170, 204],
      [260, 186],
      [339, 196]
    ],
    0.6
  );
  for (const [x, w, l] of [
    [36, 15, 4],
    [94, 12, -3],
    [236, 13, 3],
    [300, 17, -4]
  ])
    trunk(x, w, '#7f9f88', l);
  piece(g, '#7fa388', U(E(18, 24, 76, 48), E(92, 8, 56, 32), E(312, 20, 74, 56), E(244, 2, 56, 30)), 0.8);
  // ferns and little firs in the light at the back
  land(
    g,
    '#7d9f7e',
    [
      [-9, 232],
      [70, 218],
      [150, 226],
      [230, 210],
      [339, 190]
    ],
    0.7
  );
  fir(g, 62, 236, 62, '#5b8a78', '#4d7a6b');
  fir(g, 268, 200, 56, '#5b8a78', '#4d7a6b');
  // down in the ravine: mist, one behind the other, and a thread of a brook
  land(
    g,
    '#5c8586',
    [
      [86, 250],
      [140, 262],
      [190, 258],
      [250, 236]
    ],
    0.6
  );
  land(
    g,
    '#4a7077',
    [
      [92, 286],
      [140, 296],
      [200, 284],
      [240, 270]
    ],
    0.6
  );
  land(
    g,
    '#3b5c68',
    [
      [92, 322],
      [150, 316],
      [210, 322],
      [240, 310]
    ],
    0.6
  );
  piece(
    g,
    '#9fcfd2',
    strip(
      [
        [176, 268],
        [168, 292],
        [174, 316],
        [164, 345],
        [168, 380]
      ],
      [3, 5, 6, 9, 12]
    ),
    0.4
  );
  piece(g, '#7fa9a8', E(140, 306, 30, 5), 0.2);
  piece(g, '#7fa9a8', E(196, 290, 26, 4.4), 0.2);
  // the two sides: rock with moss on top
  const rock = '#6f6a86',
    rockD = '#5b5674',
    moss = '#6d9a63',
    mossL = '#86b374';
  piece(
    g,
    rock,
    P([
      [-14, 268],
      [126, 266],
      [130, 280],
      [120, 300],
      [124, 326],
      [110, 350],
      [112, 380],
      [-14, 380]
    ]),
    1.2
  );
  piece(
    g,
    rockD,
    P([
      [126, 268],
      [130, 280],
      [120, 300],
      [124, 326],
      [110, 350],
      [112, 380],
      [88, 380],
      [96, 340],
      [90, 312],
      [104, 290],
      [100, 270]
    ]),
    0
  );
  piece(
    g,
    '#85809c',
    S([
      [14, 300],
      [58, 296],
      [70, 312],
      [44, 322],
      [10, 316]
    ]),
    0.4
  );
  piece(
    g,
    '#85809c',
    S([
      [26, 336],
      [66, 332],
      [76, 346],
      [50, 354]
    ]),
    0.4
  );
  piece(
    g,
    rock,
    P([
      [208, 238],
      [268, 208],
      [344, 184],
      [344, 380],
      [222, 380],
      [226, 348],
      [214, 322],
      [220, 288],
      [206, 262]
    ]),
    1.2
  );
  piece(
    g,
    rockD,
    P([
      [208, 240],
      [206, 262],
      [220, 288],
      [214, 322],
      [226, 348],
      [222, 380],
      [246, 380],
      [244, 340],
      [238, 312],
      [244, 282],
      [230, 256],
      [232, 232]
    ]),
    0
  );
  piece(
    g,
    '#85809c',
    S([
      [262, 262],
      [306, 250],
      [318, 270],
      [284, 282]
    ]),
    0.4
  );
  piece(
    g,
    '#85809c',
    S([
      [268, 316],
      [300, 306],
      [322, 318],
      [300, 332]
    ]),
    0.4
  );
  piece(
    g,
    moss,
    S([
      [-24, 262],
      [60, 258],
      [126, 260],
      [134, 270],
      [122, 280],
      [106, 276],
      [92, 288],
      [72, 278],
      [40, 284],
      [10, 278],
      [-24, 284]
    ]),
    0.7
  );
  piece(
    g,
    moss,
    S([
      [200, 240],
      [238, 218],
      [280, 196],
      [352, 176],
      [352, 202],
      [320, 200],
      [300, 214],
      [272, 216],
      [254, 234],
      [232, 236],
      [214, 250]
    ]),
    0.7
  );
  road(
    g,
    out(
      [
        [0, 268],
        [60, 268],
        [116, 266]
      ],
      true,
      false
    )
  );
  road(
    g,
    out(
      [
        [212, 238],
        [262, 212],
        [300, 189],
        [330, 186]
      ],
      false,
      true
    )
  );
  // the big oak on the left with the owl's hole, and its roof of leaves (a little in from the edge, clear of the frame)
  g.save();
  g.translate(20, 0);
  piece(
    g,
    '#6a4f52',
    S([
      [-12, -30],
      [30, -30],
      [34, 90],
      [34, 190],
      [58, 256],
      [30, 252],
      [10, 258],
      [-30, 256]
    ]),
    1.2
  );
  piece(
    g,
    '#7d6062',
    S([
      [2, -20],
      [14, -20],
      [16, 90],
      [14, 200],
      [4, 240],
      [-4, 200]
    ]),
    0
  );
  piece(g, '#6a4f52', C(26, 116, 74, 82, 8, 4), 0.8);
  piece(g, '#3d2f3c', E(17, 148, 14, 18), 0);
  g.restore();
  piece(g, '#3f6f63', puff(14, 26, 118, 9, 31, 0.62), 1.2);
  piece(g, '#4f8573', puff(92, 62, 62, 8, 32, 0.6), 0.9);
  piece(g, '#5e9880', puff(20, 24, 62, 7, 33, 0.55), 0.5);
  piece(g, '#3f6f63', puff(322, 18, 116, 9, 34, 0.62), 1.2);
  piece(g, '#4f8573', puff(300, 14, 66, 8, 35, 0.6), 0.6);
  // toadstools and ferns: under the oak and in the right corner
  for (const [x, y, k, c] of [
    [26, 262, 0.8, '#d9604f'],
    [302, 316, 1.25, '#d9604f'],
    [282, 332, 0.9, '#e2803e']
  ]) {
    piece(g, '#f6ead6', C(x, y, x, y - 11 * k, 3.6 * k, 3 * k), 0.6);
    piece(
      g,
      c,
      S([
        [x - 13 * k, y - 10 * k],
        [x - 8 * k, y - 24 * k],
        [x + 8 * k, y - 24 * k],
        [x + 13 * k, y - 10 * k],
        [x, y - 8 * k]
      ]),
      0.6
    );
    for (const [dx, dy] of [
      [-4, -16],
      [3, -19],
      [6, -13]
    ])
      ink(g, '#fbf1de', E(x + dx * k, y + dy * k, 1.7 * k, 1.5 * k));
  }
  for (const [x, y] of [
    [24, 352],
    [312, 352],
    [262, 354]
  ])
    for (let i = -2; i <= 2; i++) blade(g, x + i * 4, y, 38 - Math.abs(i) * 7, i * 9, 4, i % 2 ? mossL : '#5c8f5e');
}

/* ---------------- the orchard by the river ---------------- */
function rivier(g) {
  piece(g, '#bfe0e2', q => q.rect(-9, -9, PW + 18, PH + 18), 0);
  land(
    g,
    '#d5e9df',
    [
      [-9, 70],
      [110, 58],
      [220, 76],
      [339, 60]
    ],
    0.3
  );
  cloud(g, '#fbf6ea', 62, 52, 84);
  cloud(g, '#fbf6ea', 246, 40, 70);
  land(
    g,
    '#c3b7dc',
    [
      [-9, 126],
      [50, 92],
      [104, 118],
      [160, 84],
      [230, 112],
      [339, 88]
    ],
    0.6
  );
  land(
    g,
    '#a393c6',
    [
      [-9, 150],
      [60, 128],
      [120, 116],
      [150, 104],
      [186, 118],
      [250, 142],
      [339, 126]
    ],
    0.8
  );
  // the fall comes down from between the hills
  piece(
    g,
    '#8a7bb0',
    P([
      [118, 116],
      [184, 118],
      [190, 186],
      [110, 186]
    ]),
    0.7
  );
  piece(
    g,
    '#dff1ee',
    S([
      [134, 104],
      [150, 108],
      [166, 104],
      [172, 150],
      [176, 200],
      [124, 200],
      [128, 150]
    ]),
    0.6
  );
  piece(
    g,
    '#a6d6db',
    strip(
      [
        [142, 114],
        [139, 150],
        [136, 196]
      ],
      [4, 6, 8]
    ),
    0
  );
  piece(
    g,
    '#a6d6db',
    strip(
      [
        [158, 114],
        [161, 150],
        [165, 196]
      ],
      [3, 5, 7]
    ),
    0
  );
  land(
    g,
    '#9cc777',
    [
      [-9, 172],
      [50, 150],
      [96, 150],
      [120, 172],
      [128, 200]
    ],
    0.9
  );
  land(
    g,
    '#9cc777',
    [
      [172, 200],
      [180, 172],
      [214, 148],
      [270, 152],
      [339, 166]
    ],
    0.9
  );
  // the orchard behind: small round apple trees in a row, a ladder against one
  for (const [x, y, r] of [
    [22, 152, 14],
    [54, 146, 15],
    [86, 150, 13],
    [292, 156, 14],
    [322, 162, 14]
  ]) {
    piece(g, '#8d6a58', C(x, y + 8, x, y - 8, 2.6), 0.4);
    piece(g, '#6fa45f', E(x, y - 16, r, r * 0.95), 0.7);
    for (const [dx, dy] of [
      [-5, -20],
      [5, -14],
      [1, -25]
    ])
      piece(g, '#dc5f4e', E(x + dx, y + dy, 2.4, 2.4), 0);
  }
  land(
    g,
    '#84b563',
    [
      [-9, 184],
      [60, 178],
      [120, 192],
      [150, 230],
      [170, 300],
      [180, 380]
    ],
    1
  );
  land(
    g,
    '#84b563',
    [
      [176, 216],
      [196, 190],
      [250, 180],
      [339, 178]
    ],
    1
  );
  // the river: from under the bridge, wider and wider, out at the right
  piece(
    g,
    '#5e9150',
    S([
      [116, 196],
      [186, 196],
      [226, 262],
      [290, 284],
      [360, 290],
      [360, 390],
      [110, 390],
      [140, 330],
      [150, 260]
    ]),
    0.4
  );
  piece(
    g,
    '#6fb4c6',
    S([
      [122, 188],
      [178, 188],
      [214, 262],
      [276, 294],
      [366, 303],
      [366, 392],
      [128, 392],
      [160, 324],
      [158, 260]
    ]),
    0.8
  );
  piece(
    g,
    '#8fcad4',
    S([
      [136, 200],
      [160, 200],
      [190, 270],
      [250, 312],
      [366, 324],
      [366, 334],
      [240, 330],
      [180, 296]
    ]),
    0
  );
  for (const [x, y, w] of [
    [176, 318, 22],
    [226, 340, 26],
    [292, 342, 22],
    [196, 282, 13]
  ])
    piece(g, '#cbe9ea', E(x, y, w, 2.6), 0);
  for (const [x, y, r] of [
    [170, 292, 9],
    [182, 299, 6],
    [306, 300, 8]
  ])
    piece(g, '#b9b0c4', E(x, y, r * 1.3, r * 0.8), 0.7);
  // the bridge: one arch of pale stone, the path over it
  piece(g, '#d7c8b4', q => {
    q.moveTo(98, 186);
    q.quadraticCurveTo(147, 158, 196, 186);
    q.lineTo(200, 216);
    q.lineTo(182, 218);
    q.quadraticCurveTo(147, 162, 112, 218);
    q.lineTo(94, 216);
    q.closePath();
  });
  for (const [x, y, a] of [
    [106, 200, -0.2],
    [118, 192, -0.5],
    [176, 192, 0.5],
    [188, 200, 0.2],
    [147, 181, 0]
  ])
    piece(g, '#c3b19c', E(x, y, 6, 3.6, a), 0);
  road(g, out(WALK.rivier, true, true));
  // irises on the near bank, left
  land(
    g,
    '#6c9f5c',
    [
      [-9, 262],
      [40, 256],
      [96, 274],
      [132, 316],
      [142, 380]
    ],
    1
  );
  land(
    g,
    '#5b8d4f',
    [
      [-9, 306],
      [44, 304],
      [92, 324],
      [112, 380]
    ],
    0.8
  );
  for (const [x, y, h, b] of [
    [24, 318, 50, -3],
    [46, 322, 60, 2],
    [70, 330, 48, 4],
    [92, 344, 40, 3]
  ]) {
    blade(g, x - 6, y + 20, h * 0.8, -7, 3, '#4f8349');
    blade(g, x + 6, y + 20, h * 0.7, 8, 3, '#4f8349');
    piece(g, '#4f8349', C(x, y + 14, x + b, y - h * 0.5, 1.8), 0.4);
    const X = x + b,
      Y = y - h * 0.62;
    piece(g, '#7f6cc0', U(E(X - 7, Y + 5, 7, 4.6, -0.6), E(X + 7, Y + 5, 7, 4.6, 0.6)), 0.6);
    piece(g, '#a48fd8', U(E(X - 3.6, Y - 5, 4.4, 8, -0.3), E(X + 3.6, Y - 5, 4.4, 8, 0.3)), 0.5);
    piece(g, '#f2c65c', E(X, Y + 4, 2.2, 4), 0);
  }
  // the near bank on the right that the apple tree stands on
  piece(
    g,
    '#74a75a',
    S([
      [206, 204],
      [260, 200],
      [360, 198],
      [360, 282],
      [300, 280],
      [246, 262],
      [214, 232]
    ]),
    0.6
  );
  for (const [x, y] of [
    [268, 232],
    [284, 244],
    [304, 236],
    [320, 250],
    [294, 224]
  ])
    flower(g, x, y, 6.5, '#fdf5ea');
}

/* ---------------- the mountain ---------------- */
function berg(g) {
  piece(g, '#f4d9cd', q => q.rect(-9, -9, PW + 18, PH + 18), 0);
  land(
    g,
    '#f8e7d3',
    [
      [-9, 88],
      [100, 70],
      [220, 92],
      [339, 74]
    ],
    0.3
  );
  piece(g, '#fbf3e2', E(66, 58, 21, 21), 0.5);
  const peak = (x, y, w, col, shade, snow = 0.3) => {
    const h = 260 - y;
    piece(
      g,
      col,
      P([
        [x, y],
        [x + w * 0.2, y + h * 0.22],
        [x + w * 0.3, y + h * 0.27],
        [x + w, 260],
        [x - w, 260],
        [x - w * 0.36, y + h * 0.3],
        [x - w * 0.24, y + h * 0.28]
      ]),
      0.9
    );
    piece(
      g,
      shade,
      P([
        [x, y],
        [x + w * 0.2, y + h * 0.22],
        [x + w * 0.3, y + h * 0.27],
        [x + w, 260],
        [x + w * 0.16, 260],
        [x + w * 0.1, y + h * 0.4],
        [x + w * 0.02, y + h * 0.24]
      ]),
      0
    );
    piece(
      g,
      '#fdf7f0',
      P([
        [x, y - 1],
        [x + w * snow * 0.95, y + h * snow],
        [x + w * 0.14, y + h * snow * 0.8],
        [x + w * 0.06, y + h * snow * 1.2],
        [x - w * 0.05, y + h * snow * 0.85],
        [x - w * 0.14, y + h * snow * 1.25],
        [x - w * snow * 0.98, y + h * snow]
      ]),
      0.5
    );
  };
  peak(278, 40, 120, '#c4b6df', '#b3a3d3');
  peak(30, 92, 100, '#c4b6df', '#b3a3d3', 0.26);
  peak(150, 30, 128, '#ab9bd0', '#9a88c3');
  cloud(g, '#fdf3ea', 292, 92, 76);
  cloud(g, '#fdf3ea', 30, 146, 78);
  land(
    g,
    '#9a8cbd',
    [
      [-9, 176],
      [60, 172],
      [120, 148],
      [180, 118],
      [240, 92],
      [339, 90]
    ],
    0.9
  );
  // dwarf firs on the ledge's far side
  fir(g, 40, 182, 48, '#6f9c8b', '#5f8a7b');
  fir(g, 62, 180, 36, '#6f9c8b', '#5f8a7b');
  fir(g, 258, 100, 42, '#6f9c8b', '#5f8a7b');
  // the wall of rock under the ledge, in folds
  piece(
    g,
    '#8476ab',
    P([
      [-14, 184],
      [66, 184],
      [118, 167],
      [170, 141],
      [226, 111],
      [276, 103],
      [344, 103],
      [344, 380],
      [-14, 380]
    ]),
    1.2
  );
  piece(
    g,
    '#7567a0',
    P([
      [228, 112],
      [276, 104],
      [344, 103],
      [344, 300],
      [300, 300],
      [290, 240],
      [262, 220],
      [268, 168],
      [240, 150]
    ]),
    0
  );
  piece(
    g,
    '#9587ba',
    P([
      [60, 196],
      [104, 178],
      [116, 214],
      [96, 250],
      [104, 292],
      [66, 300],
      [48, 250]
    ]),
    0.4
  );
  piece(
    g,
    '#9587ba',
    P([
      [168, 152],
      [214, 126],
      [222, 170],
      [200, 196],
      [206, 240],
      [172, 252],
      [160, 200]
    ]),
    0.4
  );
  // stones the goat can come down by
  for (const [x, y, w] of [
    [142, 208, 24],
    [166, 250, 26]
  ]) {
    piece(
      g,
      '#b3a7d0',
      S([
        [x - w, y],
        [x - w * 0.7, y - 7],
        [x + w * 0.7, y - 7],
        [x + w, y],
        [x + w * 0.6, y + 13],
        [x - w * 0.6, y + 13]
      ]),
      0.8
    );
    piece(
      g,
      '#93b98c',
      S([
        [x - w * 0.95, y - 1],
        [x - w * 0.6, y - 9],
        [x + w * 0.6, y - 9],
        [x + w * 0.95, y - 1],
        [x, y + 2]
      ]),
      0.3
    );
  }
  // snow lying along the ledge's back, then the path
  road(g, out(WALK.berg, true, true));
  // the alp below: grass, and the tarn against the right edge
  land(
    g,
    '#8fbf8d',
    [
      [-9, 262],
      [60, 256],
      [120, 278],
      [180, 292],
      [240, 288],
      [339, 282]
    ],
    1
  );
  land(
    g,
    '#78ab78',
    [
      [-9, 300],
      [70, 292],
      [140, 302],
      [210, 304],
      [339, 292]
    ],
    0.7
  );
  piece(
    g,
    '#62955f',
    S([
      [192, 318],
      [236, 298],
      [300, 293],
      [370, 292],
      [370, 392],
      [230, 392],
      [196, 350]
    ]),
    0.4
  );
  piece(
    g,
    '#6aaec4',
    S([
      [204, 322],
      [240, 304],
      [300, 300],
      [370, 301],
      [370, 392],
      [238, 392],
      [208, 350]
    ]),
    0.8
  );
  piece(
    g,
    '#a3d5dc',
    S([
      [250, 314],
      [290, 308],
      [370, 309],
      [370, 316],
      [290, 317]
    ]),
    0
  );
  piece(
    g,
    '#a3d5dc',
    S([
      [232, 338],
      [262, 334],
      [286, 339],
      [262, 343]
    ]),
    0
  );
  // edelweiss and gentians in the left corner, one clump of each
  for (const [x, y, r] of [
    [26, 326, 11],
    [48, 318, 10],
    [44, 338, 11],
    [68, 332, 10]
  ])
    flower(g, x, y, r, '#fbf6ec', '#e6b748');
  for (const [x, y] of [
    [100, 330],
    [114, 322],
    [118, 338],
    [134, 332]
  ])
    flower(g, x, y, 8.5, '#5f7fc8', '#dfe8f6');
}

/* ---------------- the castle ---------------- */
function kasteel(g) {
  piece(g, '#f3bd9c', q => q.rect(-9, -9, PW + 18, PH + 18), 0);
  land(
    g,
    '#f7cfa4',
    [
      [-9, 62],
      [100, 46],
      [220, 66],
      [339, 44]
    ],
    0.3
  );
  land(
    g,
    '#fae0b4',
    [
      [-9, 112],
      [110, 98],
      [230, 116],
      [339, 100]
    ],
    0.3
  );
  sunDisc(g, 70, 74, 27, '#fdf0c8', '#fbdfa6');
  cloud(g, '#fbe9d8', 288, 52, 72);
  land(
    g,
    '#d3a4bd',
    [
      [-9, 142],
      [50, 116],
      [110, 140],
      [180, 118],
      [260, 142],
      [339, 114]
    ],
    0.6
  );
  land(
    g,
    '#b98cb3',
    [
      [-9, 176],
      [70, 156],
      [160, 170],
      [250, 150],
      [339, 164]
    ],
    0.7
  );
  // the hill, and the high road's bank coming in from the left
  land(
    g,
    '#9d9fba',
    [
      [-9, 108],
      [40, 110],
      [84, 132],
      [106, 162],
      [150, 188],
      [339, 196]
    ],
    0.9
  );
  land(
    g,
    '#86b184',
    [
      [-9, 128],
      [38, 130],
      [74, 150],
      [98, 180],
      [150, 198],
      [250, 196],
      [339, 204]
    ],
    0.9
  );
  /* the castle: pale stone, rose roofs, gold flags */
  const stone = '#f7ead4',
    shade = '#e6d2bb',
    roof = '#cf7f8d',
    roofD = '#b86878',
    gold = '#e3b04b';
  const tower = (x, w, top, base, rh) => {
    piece(
      g,
      stone,
      P([
        [x - w / 2, top],
        [x + w / 2, top],
        [x + w / 2, base],
        [x - w / 2, base]
      ]),
      1
    );
    piece(
      g,
      shade,
      P([
        [x + w * 0.18, top],
        [x + w / 2, top],
        [x + w / 2, base],
        [x + w * 0.18, base]
      ]),
      0
    );
    if (rh) {
      piece(
        g,
        roof,
        P([
          [x - w * 0.68, top + 3],
          [x, top - rh],
          [x + w * 0.68, top + 3]
        ]),
        0.9
      );
      piece(
        g,
        roofD,
        P([
          [x, top - rh],
          [x + w * 0.68, top + 3],
          [x + w * 0.16, top + 3]
        ]),
        0
      );
    }
  };
  const win = (x, y, k = 1) =>
    piece(
      g,
      '#f6c864',
      S([
        [x - 4 * k, y + 8 * k],
        [x - 4 * k, y - 4 * k],
        [x, y - 9 * k],
        [x + 4 * k, y - 4 * k],
        [x + 4 * k, y + 8 * k]
      ]),
      0.3
    );
  const battle = (x0, x1, y, n) => {
    const w = (x1 - x0) / (n * 2 - 1);
    for (let i = 0; i < n; i++)
      piece(
        g,
        stone,
        P([
          [x0 + i * 2 * w, y - 8],
          [x0 + (i * 2 + 1) * w, y - 8],
          [x0 + (i * 2 + 1) * w, y + 2],
          [x0 + i * 2 * w, y + 2]
        ]),
        0.5
      );
  };
  tower(168, 24, 104, 196, 34);
  tower(250, 28, 74, 196, 42);
  tower(210, 38, 88, 196, 0);
  battle(191, 229, 87, 4);
  tower(210, 20, 62, 82, 34);
  win(168, 124);
  win(210, 112, 1.1);
  win(250, 98, 1.1);
  win(250, 128);
  tower(290, 26, 114, 200, 32);
  win(290, 136);
  piece(
    g,
    stone,
    P([
      [150, 146],
      [304, 146],
      [304, 200],
      [150, 200]
    ]),
    1
  );
  piece(
    g,
    shade,
    P([
      [150, 190],
      [304, 190],
      [304, 200],
      [150, 200]
    ]),
    0
  );
  battle(150, 304, 145, 10);
  for (const [x, y] of [
    [238, 164],
    [262, 172],
    [286, 162],
    [252, 184]
  ])
    piece(
      g,
      shade,
      P([
        [x - 6, y - 3],
        [x + 6, y - 3],
        [x + 6, y + 3],
        [x - 6, y + 3]
      ]),
      0
    );
  // the gatehouse; its dark arch, with the little gate in front of it (a card of its own)
  piece(
    g,
    stone,
    P([
      [164, 138],
      [216, 138],
      [216, 202],
      [164, 202]
    ]),
    1
  );
  battle(164, 216, 137, 4);
  piece(
    g,
    '#6b4a52',
    S([
      [174, 210],
      [174, 160],
      [190, 151],
      [206, 160],
      [206, 210],
      [190, 210]
    ]),
    0
  );
  piece(g, gold, E(190, 146, 4, 4), 0.4);
  road(g, out(WALK.kasteel, true, false));
  // terraces below: hedges in rows, roses, cypresses
  land(
    g,
    '#75a573',
    [
      [-9, 176],
      [50, 182],
      [90, 206],
      [150, 222],
      [240, 218],
      [339, 226]
    ],
    0.9
  );
  for (const [x, h] of [
    [28, 52],
    [52, 46],
    [240, 44],
    [262, 52],
    [306, 48]
  ])
    cypress(g, x, x < 100 ? 212 + (x - 28) * 0.3 : 238, h, '#4f8169', '#416f5a');
  land(
    g,
    '#65986a',
    [
      [-9, 246],
      [80, 238],
      [180, 256],
      [339, 250]
    ],
    0.9
  );
  for (const [y, n, x0] of [
    [274, 5, 34],
    [306, 6, 14]
  ])
    for (let i = 0; i < n; i++) {
      const x = x0 + i * 60 + (y > 290 ? 8 : 0);
      piece(g, '#4f8159', puff(x, y, 50, 7, 60 + i, 0.55), 0.8);
      for (const [dx, dy] of [
        [-13, -2],
        [0, -9],
        [12, 0],
        [-2, 5]
      ])
        piece(g, y > 290 ? '#e58ba5' : '#f4c3cf', E(x + dx, y + dy, 5, 4.6), 0.4);
    }
  land(
    g,
    '#58895e',
    [
      [-9, 332],
      [100, 326],
      [220, 336],
      [339, 328]
    ],
    0.9
  );
}

const PICS = { weide, bos, rivier, berg, kasteel };
/** a painting on its canvas, S2 dots to a unit, with the paper's grain over it */
export function paintPicture(k, S2 = 2.2) {
  const cv = document.createElement('canvas');
  cv.width = Math.round(PW * S2);
  cv.height = Math.round(PH * S2);
  const g = cv.getContext('2d');
  // (the shadows' sizes are in dots, whatever the scale: a drawing twice as big needs them twice as big)
  g.scale(S2, S2);
  g.colour = true;
  PICS[k](g);
  g.globalCompositeOperation = 'multiply';
  g.drawImage(PAPER, 0, 0, cv.width / S2, cv.height / S2);
  return cv;
}

/* ---------------- what moves in them: cards of their own ---------------- */
/** the dead birch, standing: pale bark, a last tuft of leaves. Its foot at (30, 158) */
function birch(g) {
  piece(
    g,
    '#e9e2d2',
    S([
      [20, 168],
      [23, 90],
      [25, 10],
      [30, 4],
      [36, 10],
      [39, 90],
      [42, 168]
    ]),
    1
  );
  piece(
    g,
    '#d3c8b6',
    S([
      [33, 162],
      [34, 90],
      [32, 20],
      [36, 20],
      [38, 90],
      [40, 162]
    ]),
    0
  );
  piece(g, '#e9e2d2', C(34, 62, 50, 46, 4, 2.4), 0.6);
  piece(g, '#e9e2d2', C(28, 44, 14, 30, 3.6, 2.2), 0.6);
  for (const [x, y, w] of [
    [27, 146, 5],
    [36, 128, 5],
    [27, 112, 6],
    [34, 94, 5],
    [28, 78, 4],
    [35, 70, 4],
    [30, 30, 4]
  ])
    ink(g, '#5b4b4d', E(x, y, w, 1.8));
  piece(g, '#e2b04c', U(E(52, 42, 7, 4.6, -0.6), E(47, 38, 6, 4, 0.7)), 0.6);
  piece(g, '#d99a3c', U(E(12, 27, 7, 4.4, 0.6), E(19, 24, 6, 4, -0.8)), 0.6);
  piece(g, '#e2b04c', U(E(30, 10, 7, 4.4, -0.9), E(36, 13, 6, 4, 0.4)), 0.6);
}
/** the apple tree over the river; its foot at (92, 176) */
function appleTree(g) {
  piece(
    g,
    '#86624f',
    S([
      [80, 184],
      [84, 130],
      [74, 96],
      [92, 80],
      [104, 96],
      [100, 130],
      [106, 184]
    ]),
    1
  );
  piece(g, '#86624f', C(90, 112, 46, 86, 7, 4), 0.8);
  piece(g, '#5e9553', puff(84, 58, 104, 9, 71, 0.78), 1.2);
  piece(g, '#5e9553', puff(38, 82, 50, 7, 72, 0.7), 1);
  piece(g, '#7cb266', puff(78, 48, 66, 8, 73, 0.7), 0.6);
  piece(g, '#7cb266', puff(36, 76, 26, 6, 74, 0.7), 0.4);
  for (const [x, y] of [
    [64, 34],
    [92, 28],
    [116, 52],
    [98, 74],
    [72, 66]
  ]) {
    piece(g, '#dc5444', E(x, y, 6.6, 6.4), 0.7);
    ink(g, '#f3a08e', E(x - 2, y - 2, 1.9, 1.5));
  }
}
function apple(g) {
  piece(g, '#7a5a3e', C(20, 14, 22, 6, 1.6), 0.4);
  piece(g, '#7cb266', E(28, 8, 6, 3.2, -0.4), 0.4);
  piece(g, '#dc5444', U(E(15, 21, 9.5, 11), E(25, 21, 9.5, 11)), 0.8);
  ink(g, '#f3a08e', E(13, 17, 3.2, 4));
}
/** the mountain goat, facing right. 0 stands and chews, 1 looks puzzled (head on one side, ears apart), 2 head down, eating */
function goat(g, f) {
  const B = '#F6EEDF',
    D = '#DACBB4',
    H = '#A98B6C',
    hoof = '#6E5A56';
  g.translate(0, 12);
  for (const [x, c] of [
    [44, D],
    [88, D],
    [34, B],
    [78, B]
  ]) {
    piece(g, c, C(x, 84, x, 108, 7, 5.6));
    piece(g, hoof, E(x + 1, 114, 7, 5));
  }
  piece(g, B, E(22, 58, 9, 6, -0.9));
  piece(g, B, E(58, 72, 38, 25));
  piece(g, B, U(E(30, 88, 9, 10), E(46, 94, 9, 10), E(62, 95, 9, 10), E(78, 90, 9, 11)), 0.6);
  const [hx, hy, a] = f === 2 ? [106, 84, 0.75] : f === 1 ? [98, 44, -0.3] : [98, 44, 0];
  piece(g, B, C(80, 66, hx - 6, hy + 4, 15, 13));
  g.save();
  g.translate(hx, hy);
  g.rotate(a);
  piece(
    g,
    H,
    S([
      [-6, -14],
      [-13, -34],
      [-26, -42],
      [-30, -36],
      [-20, -30],
      [-14, -12]
    ]),
    0.8
  );
  piece(
    g,
    H,
    S([
      [4, -16],
      [1, -36],
      [-10, -48],
      [-15, -42],
      [-7, -34],
      [-5, -14]
    ]),
    0.8
  );
  piece(g, D, E(-15, f === 1 ? -9 : -3, 11, 5, f === 1 ? 0.5 : -0.35), 0.7);
  piece(g, B, U(E(0, 0, 18, 16), E(14, 8, 13, 10)));
  piece(g, '#F3CFC8', E(22, 8, 6, 6.4), 0.4);
  ink(g, '#B98078', E(24, 6, 1.6, 1.4));
  piece(
    g,
    B,
    S([
      [8, 15],
      [16, 16],
      [15, 34],
      [11, 34]
    ]),
    0.6
  );
  eye(g, 6, -3, 4);
  if (f === 1) eye(g, 15, -5, 3.4);
  ink(g, 'rgba(240,120,150,.35)', E(3, 7, 4.6, 3.2));
  g.restore();
}
/** the castle's little gate: a wing of rose wood with gold bands, hung on its left */
function gate(g) {
  piece(
    g,
    '#c2707c',
    S([
      [4, 66],
      [4, 14],
      [20, 3],
      [36, 14],
      [36, 66],
      [20, 66]
    ]),
    0.6
  );
  for (const x of [13, 20, 27])
    line(g, '#a55a68', 1.4, [
      [x, 12],
      [x, 60]
    ]);
  for (const y of [24, 46])
    piece(
      g,
      '#e3b04b',
      P([
        [4, y],
        [36, y],
        [36, y + 5],
        [4, y + 5]
      ]),
      0.3
    );
  piece(g, '#e3b04b', E(30, 38, 2.8, 2.8), 0.5);
}
const flag = g => {
  piece(g, '#b58a3c', C(6, 6, 6, 44, 1.8), 0.4);
  piece(
    g,
    '#e3b04b',
    P([
      [7, 5],
      [34, 12],
      [7, 21]
    ]),
    0.6
  );
};
export const CARDS = {
  birch: { w: 60, h: 170, draw: birch, foot: [30, 158] },
  appleTree: { w: 150, h: 188, draw: appleTree, foot: [92, 176] },
  apple: { w: 40, h: 38, draw: apple, foot: [20, 32] },
  goat: { w: 140, h: 136, draw: goat, foot: [58, 129] },
  gate: { w: 40, h: 70, draw: gate, foot: [4, 66] },
  flag: { w: 40, h: 48, draw: flag, foot: [6, 46] }
};
/** one of those cards on a canvas, on its white backing */
export const cardCanvas = (c, f = 0, border = 3) => cutout(c.w, c.h, q => c.draw(q, f), PAPER, 2, border);
