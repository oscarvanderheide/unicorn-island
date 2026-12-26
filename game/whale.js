// The whale: one animal in every sea (docs/STYLE.md). A humpback: a big round head, a pale grooved throat, long flippers and a
// tail that stands out of the water.
//   WHALE       as he lies in the water, for voyage.js, fair-cliff.js and far out at sea (paper.js). The card goes on under the
//               water: whaleFoot(up) is where its foot is, with `up` from 0 (under) to 1 (lying there), and SPOUT is where he blows
//   WHALE_DEEP  the whole of him, swimming, for the deep sea (set-diepzee.js)
import { E, C, U, piece, ink, line, eye } from './cut.js';

const SKIN = '#6E9AC0',
  DEEP = '#557FA8',
  LIGHT = '#8FB4D2',
  THROAT = '#F4ECDC',
  FOLD = '#CDBFA9',
  LIP = '#3F5A7A',
  DARK = '#33262e',
  CHEEK = 'rgba(240,120,150,.45)',
  SPRAY = '#FCF8F1',
  SPRAY2 = '#D8ECF1';

/** a smooth closed shape THROUGH the points; a point with a third value is a sharp corner */
const T = pts => g => {
  const n = pts.length,
    len = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]) || 1,
    dir = pts.map((b, i) => {
      if (b[2]) return [0, 0];
      const a = pts[(i + n - 1) % n],
        c = pts[(i + 1) % n],
        k = len(b, c) / len(a, b),
        x = (b[0] - a[0]) * k + (c[0] - b[0]) / k,
        y = (b[1] - a[1]) * k + (c[1] - b[1]) / k,
        l = Math.hypot(x, y) || 1;
      return [x / l, y / l];
    });
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < n; i++) {
    const b = pts[i],
      j = (i + 1) % n,
      c = pts[j],
      l = len(b, c) * 0.36;
    g.bezierCurveTo(b[0] + dir[i][0] * l, b[1] + dir[i][1] * l, c[0] - dir[j][0] * l, c[1] - dir[j][1] * l, c[0], c[1]);
  }
  g.closePath();
};
/** a printed line, bent towards b */
const bend = (g, col, w, a, b, c) => {
  const pts = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12,
      s = 1 - t;
    pts.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
  }
  line(g, col, w, pts);
};
const at = (g, x, y, turn, sx, sy, draw) => {
  g.save();
  g.translate(x, y);
  g.rotate(turn);
  g.scale(sx, sy);
  draw();
  g.restore();
};
/** ink that stays inside this piece */
const within = (g, shape, draw) => {
  if (!g.colour) return;
  g.save();
  g.beginPath();
  shape(g);
  g.clip();
  draw();
  g.restore();
};
/** the tail's two lobes, the stalk coming from below to 0, 0 */
const LOBE = [
  [0, 20],
  [-34, 18],
  [-72, 2],
  [-98, -30],
  [-104, -66, 1],
  [-66, -50],
  [-30, -36],
  [-4, -14]
];
const fluke = g => {
  piece(g, DEEP, T(LOBE));
  piece(g, SKIN, T(LOBE.map(([x, y, q]) => [-x, y, q]).reverse()), 0.8);
};
const spots = (g, list) => {
  for (const [x, y, a, b = a, r = -0.25] of list) ink(g, LIGHT, E(x, y, a, b, r));
};
const drops = (g, list) => {
  for (const [x, y, r = 6] of list) piece(g, SPRAY2, E(x, y, r, r * 1.2), 0.4);
};
/** an eye squeezed shut, and one that laughs */
const squeezed = (g, x, y) =>
  line(g, DARK, 4, [
    [x - 9, y - 9],
    [x + 6, y],
    [x - 9, y + 9]
  ]);
const laughs = (g, x, y) => bend(g, DARK, 4, [x - 12, y + 5], [x, y - 14], [x + 12, y + 5]);

/* ---------------- lying in the water, his tail up behind him ---------------- */
const lying = (g, f) => {
  const full = f === 4,
    glad = f === 6 || f === 8,
    // (his tail over the other way)
    d = f === 7 || f === 8 ? 1 : 0;
  g.save();
  g.translate(14, 60);
  if (f === 1) {
    // the spout: a column of white paper, a cloud of lumps on top, drops falling
    piece(g, SPRAY2, U(C(466, 110, 460, 28, 8, 15), C(476, 110, 484, 28, 8, 15)));
    piece(
      g,
      SPRAY,
      U(E(434, 6, 25, 18), E(470, -12, 30, 22), E(508, 6, 25, 18), E(453, 20, 19, 13), E(491, 20, 19, 13))
    );
    drops(g, [
      [410, 38],
      [532, 36],
      [424, 64],
      [520, 66]
    ]);
  }
  at(g, 134 + d * 20, 112 - d * 6, d ? 0.16 : -0.22, 1, 1, () => fluke(g));
  // the fin on his back
  piece(
    g,
    DEEP,
    T([
      [262, 200],
      [284, 160],
      [270, 126, 1],
      [312, 134],
      [352, 150],
      [340, 190]
    ]),
    0.5
  );
  const body = T([
    [126 + d * 20, 120 - d * 5],
    [146 + d * 20, 116 - d * 3],
    [162 + d * 12, 160],
    [204, 196],
    [262, 184],
    [336, 136],
    [426, 102],
    [512, 104],
    [580, 146],
    // (a deep breath goes into his throat: it swells up before him, as a whale's does)
    ...(full
      ? [
          [612, 196],
          [650, 246],
          [636, 318],
          [560, 362]
        ]
      : [
          [608, 210],
          [598, 270],
          [556, 320]
        ]),
    [470, 356],
    [360, 366],
    [250, 346],
    [176, 296],
    [134 + d * 6, 220],
    [122 + d * 16, 160]
  ]);
  piece(g, SKIN, body);
  within(g, body, () => {
    ink(
      g,
      THROAT,
      T([
        [680, 196],
        [606, 226],
        [540, 238],
        [486, 246],
        [440, 268],
        [380, 290],
        [300, 296],
        [200, 300],
        [150, 300],
        [200, 420],
        [680, 420]
      ])
    );
    const o = full ? 46 : 0;
    for (let i = 0; i < 5; i++)
      bend(
        g,
        FOLD,
        2.6,
        [600 - i * 8 + o, 246 + i * (full ? 24 : 17)],
        [500 - i * 10 + o * 0.6, 262 + i * 18],
        [400 - i * 26, 312 + i * 13]
      );
  });
  spots(g, [
    [380, 136, 20, 8],
    [424, 124, 11, 5],
    [350, 160, 9, 4.5],
    [232, 214, 11, 5],
    [206, 226, 7, 3.5],
    [560, 160, 4.5],
    [576, 180, 4],
    [548, 142, 3.6],
    [584, 202, 3.6]
  ]);
  ink(g, DEEP, E(470, 103, 10, 3.5)); // the blowhole
  // the face
  if (full) {
    squeezed(g, 498, 206);
    ink(g, CHEEK, E(526, 228, 20, 12));
    bend(g, LIP, 3.6, [482, 240], [476, 232], [478, 222]);
  } else if (f === 5) {
    squeezed(g, 498, 200);
    ink(g, '#5b3a4c', E(598, 240, 19, 14, -0.35));
    ink(g, '#e88a9a', E(596, 247, 11, 6, -0.35));
    ink(g, CHEEK, E(522, 224, 17, 10));
    drops(g, [
      [632, 214, 6],
      [646, 240, 5],
      [630, 266, 4.6]
    ]);
  } else {
    if (glad) laughs(g, 498, 206);
    else eye(g, 498, 206, 8.5);
    ink(g, CHEEK, E(516, 230, glad ? 18 : 15, glad ? 10 : 8.5));
    bend(g, LIP, 3.6, [488, 245], [glad ? 466 : 474, 240], [glad ? 466 : 473, glad ? 214 : 224]);
  }
  // the flipper, and lifted when he is glad
  piece(
    g,
    DEEP,
    glad && !d
      ? T([
          [410, 254],
          [442, 248],
          [450, 270],
          [416, 284],
          [364, 262],
          [320, 222],
          [322, 206],
          [368, 222]
        ])
      : T([
          [404, 238],
          [438, 236],
          [450, 256],
          [428, 288],
          [380, 318],
          [322, 330],
          [312, 320],
          [352, 286]
        ]),
    1.2
  );
  g.restore();
};

/* ---------------- upright, as whales stand up out of the water when they want to see something ---------------- */
const upright = (g, f) => {
  const wave = f === 9;
  g.save();
  g.translate(200, 29);
  g.scale(0.72, 0.72);
  at(g, 112, 400, wave ? 0.1 : -0.18, 0.85, 0.85, () => {
    piece(g, DEEP, C(4, 14, 16, 140, 17, 30));
    fluke(g);
  });
  // the far flipper: it waves at them
  piece(
    g,
    DEEP,
    T(
      wave
        ? [
            [398, 330],
            [436, 300],
            [476, 226],
            [500, 222],
            [502, 270],
            [462, 354],
            [404, 392]
          ]
        : [
            [398, 330],
            [440, 318],
            [500, 268],
            [520, 276],
            [508, 320],
            [456, 372],
            [404, 392]
          ]
    )
  );
  const body = T([
    [232, 555],
    [210, 470],
    [204, 380],
    [216, 280],
    [246, 180],
    [300, 100],
    [368, 58],
    [410, 62],
    [424, 96],
    [420, 180],
    [424, 280],
    [430, 380],
    [432, 555]
  ]);
  piece(g, SKIN, body);
  within(g, body, () => {
    ink(
      g,
      THROAT,
      T([
        [424, 60],
        [404, 96],
        [388, 150],
        [372, 206],
        [346, 238],
        [330, 300],
        [326, 400],
        [330, 580],
        [480, 580],
        [480, 60]
      ])
    );
    for (let i = 0; i < 4; i++)
      bend(g, FOLD, 3.2, [412 - i * 6, 150 + i * 32], [404 - i * 14, 260], [408 - i * 20, 560]);
  });
  spots(g, [
    [262, 216, 8, 18, 0.25],
    [246, 262, 5, 10, 0.25],
    [300, 132, 6, 11, 0.25],
    [236, 330, 6, 13, 0.25],
    [366, 78, 4.5],
    [384, 74, 4],
    [350, 92, 3.6],
    [372, 98, 3.6]
  ]);
  if (wave) laughs(g, 326, 180);
  else eye(g, 334, 184, 11);
  ink(g, CHEEK, E(342, 218, 15, 10, 0.4));
  bend(g, LIP, 4.4, [376, 202], wave ? [360, 230] : [362, 214], wave ? [348, 212] : [352, 204]);
  // the near flipper
  piece(
    g,
    DEEP,
    T([
      [262, 330],
      [300, 322],
      [318, 346],
      [296, 392],
      [236, 436],
      [196, 446],
      [192, 430],
      [226, 384]
    ]),
    1.2
  );
  g.restore();
};

/* ---------------- only his tail, going down ---------------- */
const diving = g => {
  g.save();
  g.translate(100, 0);
  piece(g, SKIN, C(300, 420, 302, 250, 44, 20));
  at(g, 302, 226, 0, 1.45, 1.35, () => fluke(g));
  drops(g, [
    [236, 330],
    [372, 322],
    [180, 290, 5],
    [424, 286, 5],
    [262, 296, 5]
  ]);
  g.restore();
};

const UNIT = 78, // drawing units to a step of the world
  WET = 100 / UNIT, // so much of the card is under the water as he lies there
  TALL = 4.4; // and so far he sinks to be gone
export const WHALE = {
  w: 700,
  h: 460,
  frames: 10,
  size: 460 / UNIT,
  res: 1.5,
  shared: true,
  still: true,
  draw: (g, f) => (f === 2 ? diving(g) : f === 3 || f === 9 ? upright(g, f) : lying(g, f)),
  does: [
    'calm',
    'blows',
    'tail',
    'stands up to look',
    'full of air',
    'coughs',
    'glad',
    'calm, tail over',
    'glad, tail over',
    'stands up and waves'
  ]
};
/** how high the card's foot is, from the water's surface; `up` from 0, under the water, to 1; `k` his scale */
export const whaleFoot = (up, k = 1) => -(WET + TALL * (1 - up)) * k;
/** where he blows: so far before his middle, and so far above the water */
export const SPOUT = { x: (484 - 350) / UNIT, y: (360 - 160) / UNIT };

/* ---------------- the whole of him, swimming: 0 swims, 1 sings, 2 a big stroke of his tail ---------------- */
function swims(g, f) {
  const up = f === 2;
  g.save();
  g.translate(22, 0);
  at(g, 92, up ? 118 : 152, up ? -0.75 : -1.3, 0.8, 0.95, () => fluke(g));
  piece(
    g,
    DEEP,
    T([
      [226, 120],
      [240, 84],
      [222, 52, 1],
      [264, 58],
      [308, 72],
      [300, 110]
    ]),
    0.5
  );
  const body = T([
    [88, up ? 118 : 144],
    [148, up ? 126 : 130],
    [232, 98],
    [330, 66],
    [430, 60],
    [512, 88],
    [560, 150],
    [554, 214],
    [510, 254],
    [420, 274],
    [310, 264],
    [214, 226],
    [146, up ? 176 : 182],
    [86, up ? 138 : 166]
  ]);
  piece(g, SKIN, body);
  within(g, body, () => {
    ink(
      g,
      THROAT,
      T([
        [610, 160],
        [548, 176],
        [490, 186],
        [440, 194],
        [390, 214],
        [320, 238],
        [250, 243],
        [200, 236],
        [200, 330],
        [610, 330]
      ])
    );
    for (let i = 0; i < 4; i++)
      bend(g, FOLD, 2.6, [552 - i * 10, 194 + i * 16], [460 - i * 10, 208 + i * 17], [360 - i * 24, 250 + i * 9]);
  });
  spots(g, [
    [330, 96, 20, 8],
    [374, 84, 11, 5],
    [296, 118, 9, 4.5],
    [176, 146, 11, 5],
    [510, 110, 4.5],
    [528, 130, 4],
    [496, 94, 3.6],
    [538, 152, 3.6]
  ]);
  ink(g, DEEP, E(424, 62, 10, 3.5));
  eye(g, 450, 154, 8);
  ink(g, CHEEK, E(468, 176, 14, 8));
  if (f === 1) {
    ink(g, '#4B3D3D', E(546, 184, 15, 10, -0.2));
    ink(g, '#e88a9a', E(544, 189, 8, 4, -0.2));
  }
  bend(g, LIP, 3.4, [440, 193], [427, 188], [426, 172]);
  piece(
    g,
    DEEP,
    up
      ? T([
          [350, 196],
          [384, 188],
          [396, 210],
          [366, 236],
          [306, 246],
          [252, 232],
          [250, 218],
          [300, 214]
        ])
      : T([
          [354, 194],
          [388, 192],
          [398, 214],
          [376, 250],
          [328, 284],
          [276, 292],
          [268, 280],
          [308, 246]
        ]),
    1.2
  );
  g.restore();
}
export const WHALE_DEEP = { w: 604, h: 310, draw: swims, frames: 3, size: 3.1, does: ['swim', 'sing', 'tail up'] };
