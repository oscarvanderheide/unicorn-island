// The raccoon of the village's brook, cut like the rest (docs/STYLE.md). It washes everything it finds, so it lives by the water and
// the mud kitchen. What it does when it has been thrown in: brookplay.js, brookAnimals.
import { E, S, C, U, piece, ink, line, eye } from './cut.js';

const G = '#A79C90', // its coat, the shade of it, its pale parts, its mask and the dark rings, its paws
  G2 = '#8A7F76',
  W = '#F4ECDC',
  M = '#5F5352',
  D = '#4B3D3D';

/** a turned bit of the drawing: `f` draws round (0, 0) */
const at = (g, x, y, a, f) => {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  f();
  g.restore();
};
/** the ringed tail: fat rounds of paper along `pts` [x, y, r], from the root to the tip, light and dark in turn */
const tail = (g, pts, lift = 0.6) => {
  piece(g, G2, U(...pts.map(([x, y, r]) => E(x, y, r, r))));
  pts.forEach(([x, y, r], i) => piece(g, i % 2 ? M : G, E(x, y, r, r), lift));
};
/** the head, its middle at (x, y), turned by `a`. o.shut: eyes closed; o.wide: a big surprised eye; o.wet: ears hanging, its cheeks thin */
const head = (g, x, y, a = 0, o = {}) =>
  at(g, x, y, a, () => {
    const ear = (ex, ey, col, turn) =>
      at(g, ex, ey, turn, () => {
        piece(g, col, E(0, -7, 9.5, 11.5));
        ink(g, W, E(0.5, -6.5, 5, 7));
      });
    ear(12, -20, G2, o.wet ? 0.9 : 0.35);
    // the pale ruff of its cheek, behind the face
    if (!o.wet) piece(g, W, U(E(-15, 10, 13, 11), E(-20, 1, 9, 9)));
    piece(
      g,
      G,
      U(
        E(0, 0, o.wet ? 25 : 28, o.wet ? 22 : 25),
        S([
          [10, -14],
          [30, -2],
          [43, 7],
          [40, 17],
          [22, 21],
          [2, 22]
        ])
      )
    );
    ear(-13, -18, G, o.wet ? -1.1 : -0.35);
    // a pale brow, the mask under it, and the pale snout
    piece(
      g,
      W,
      S([
        [-14, -9],
        [4, -15],
        [22, -9],
        [28, 0],
        [6, -3],
        [-12, 0]
      ]),
      0.4
    );
    piece(
      g,
      W,
      S([
        [6, 8],
        [24, 4],
        [42, 7],
        [41, 17],
        [24, 21],
        [4, 20]
      ]),
      0.4
    );
    piece(
      g,
      M,
      S([
        [-22, 8],
        [-12, -4],
        [6, -8],
        [22, -4],
        [30, 4],
        [16, 10],
        [2, 12],
        [-12, 16]
      ]),
      0.4
    );
    piece(g, D, E(42, 8, 5.2, 4.6), 0.5);
    if (o.shut)
      line(g, W, 2.6, [
        [5, 1],
        [8, 3.4],
        [11, 4],
        [14, 3.2],
        [17, 0.6]
      ]);
    else {
      if (o.wide) ink(g, W, E(11, 1, 8, 8.6));
      eye(g, 11, 1, o.wide ? 4.8 : 5);
    }
    if (o.wide) ink(g, D, E(29, 16, 2.8, 3.2));
  });

// 0 stands, 1-2 walk, 3 dry again: up on its hind legs, its tail sprung out enormous, 4 soaked: thin, ears and tail hanging,
// 5-6 sits and wrings its tail out like a cloth, one way and the other, 7-8 sits and washes its paws, one over the other
export function drawWasbeer(g, f) {
  const sw = f === 1 ? 4 : f === 2 ? -4 : 0,
    leg = (x, s, col, r = 7, y0 = 146) => {
      piece(g, col, C(x, y0, x + s * 0.6, 164, r));
      piece(g, D, C(x + s * 0.6, 165, x + s + 4, 173, r * 0.85, r * 0.8), 0.5);
    };
  if (f === 3) {
    tail(g, [
      [86, 158, 15],
      [64, 146, 24],
      [47, 122, 31],
      [44, 88, 34],
      [56, 56, 30],
      [78, 36, 20]
    ]);
    piece(g, D, C(104, 173, 116, 173, 6.5));
    piece(
      g,
      G,
      S([
        [92, 104],
        [118, 92],
        [142, 106],
        [146, 142],
        [138, 172],
        [104, 176],
        [86, 160],
        [84, 130]
      ])
    );
    piece(g, W, E(126, 140, 14, 25, -0.06), 0.5);
    piece(g, D, C(122, 173, 138, 173, 7));
    // both paws up in the air
    piece(g, G2, C(132, 116, 160, 104, 7, 5.5));
    piece(g, D, E(164, 101, 7, 6), 0.5);
    piece(g, G, C(110, 118, 88, 112, 7.5, 6));
    piece(g, D, E(83, 110, 7, 6), 0.5);
    head(g, 124, 74, -0.08, { wide: true });
    return;
  }
  if (f > 6) {
    const k = f === 7 ? 1 : -1;
    tail(g, [
      [66, 164, 11],
      [50, 162, 14],
      [35, 152, 15.5],
      [28, 136, 15],
      [32, 121, 12.5],
      [41, 111, 9]
    ]);
    piece(g, D, C(98, 173, 114, 173, 6));
    piece(
      g,
      G,
      S([
        [72, 116],
        [96, 100],
        [120, 112],
        [128, 144],
        [122, 172],
        [90, 178],
        [66, 164],
        [64, 138]
      ])
    );
    piece(g, W, E(109, 146, 12, 21), 0.5);
    piece(g, D, C(106, 173, 126, 174, 7));
    // both paws together before it, rubbing, one over the other and back
    piece(g, G2, C(112, 122, 142, 137 + k * 4, 6.6, 5.6));
    piece(g, D, E(149, 140 + k * 4, 8, 6, 0.5), 0.5);
    piece(g, G, C(100, 126, 138, 142 - k * 4, 7.4, 6));
    piece(g, D, E(146, 145 - k * 4, 8, 6, 0.3), 0.5);
    head(g, 108, 86, 0.2);
    return;
  }
  if (f > 4) {
    const k = f === 5 ? 1 : -1;
    piece(g, D, C(78, 173, 94, 173, 6));
    piece(
      g,
      G,
      S([
        [62, 112],
        [84, 100],
        [102, 112],
        [108, 146],
        [102, 172],
        [72, 177],
        [52, 162],
        [52, 136]
      ])
    );
    piece(g, W, E(90, 146, 10, 20), 0.5);
    // the wet tail comes round in front over the grass and up through both paws, twisted like a cloth: its rings lean over,
    // thin between the paws, the end hanging over to one side
    const r = [
      [106, 168, 9],
      [122, 168, 10],
      [138, 164, 10.5],
      [149, 153, 10],
      [153, 141, 7.5],
      [153, 130, 6],
      [153, 119, 7.5],
      [154 + k * 2, 106, 11],
      [157 + k * 6, 92, 12],
      [160 + k * 11, 79, 9.5]
    ];
    piece(g, G2, U(...r.map(([x, y, q]) => E(x, y, q, q))));
    r.forEach(([x, y, q], i) => piece(g, i % 2 ? M : G, E(x, y, q * 1.12, q * 0.85, i > 3 ? k * 0.5 : 1.2), 0.4));
    piece(g, D, C(88, 173, 106, 174, 6.5));
    piece(g, G2, C(90, 118, 142, 119 + k * 2, 6.4, 5.4));
    piece(g, D, E(151, 119 + k * 2, 9, 6.4, k * 0.4), 0.5);
    piece(g, G, C(80, 124, 140, 141 - k * 2, 7.2, 5.8));
    piece(g, D, E(150, 142 - k * 2, 9, 6.4, -k * 0.4), 0.5);
    head(g, 80, 82, 0.02, { wet: true, shut: true });
    return;
  }
  if (f === 4) {
    tail(g, [
      [62, 138, 8],
      [52, 147, 8],
      [44, 156, 7.5],
      [36, 164, 7],
      [27, 170, 6]
    ]);
    leg(80, 0, G2, 5);
    leg(122, 0, G2, 5);
    piece(g, G, E(94, 138, 37, 15, -0.08));
    leg(70, 0, G, 5.4);
    leg(112, 0, G, 5.4);
    head(g, 142, 122, 0.14, { wet: true });
    return;
  }
  tail(g, [
    [58, 134, 12],
    [44, 126, 15],
    [33, 112, 16.5],
    [30, 95, 16],
    [36, 79, 13.5],
    [46, 68, 9.5]
  ]);
  leg(82, sw, G2);
  leg(126, -sw, G2);
  piece(
    g,
    G,
    S([
      [48, 130],
      [62, 106],
      [96, 100],
      [130, 106],
      [144, 128],
      [134, 154],
      [98, 162],
      [60, 158]
    ])
  );
  piece(g, W, E(100, 153, 25, 6), 0.4);
  leg(68, -sw, G, 7.6);
  leg(114, sw, G, 7.6);
  head(g, 144, 103);
}

export const RACCOON = {
  wasbeer: {
    w: 206,
    h: 190,
    draw: drawWasbeer,
    frames: 9,
    size: 0.86,
    does: ['stand', 'walk', 'walk', 'dry again', 'soaked', 'wrings', 'wrings', 'washes', 'washes']
  }
};
