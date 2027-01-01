// Captain Ko and his ship, stuck in the sand on the beach (Oscar, 2026-11-29: the beach "needs a memorable character").
// A little crooked pirate ship lies on the sand, tilted, with a patched sail and a smiling fish on its flag. On deck
// stands Captain Ko: a round old sailor with a white beard, a blue coat, a red sash, a wooden leg, and a hole in his hat
// shaped like the parrot that flew off to the candy island.
//   the captain   a tap and he does his next thing: blows his big brass horn (the whole beach hears it), waves his hat
//                 and laughs, or looks out to sea through his telescope (and then at her)
//                 (to two sisters in the pirate's outfit: the dance of the wooden legs, pegjig.js)
//   the wheel     a tap and he spins it: the ship rocks as if it sailed, though it goes nowhere
//   the cannon    a tap: BOOM, and a burst of confetti and paper streamers flies out over the sand
import { treasureMap } from './treasuremap.js';
import { pegJig } from './pegjig.js';
import { THREE, paper, slab, blob, whiteEdge, PAPER } from './kit.js';
import { E, S as SM, C, U, P, piece, ink, line, eye, cutout } from './cut.js';

const NAVY = '#3F5C8C',
  NAVY2 = '#2F4870',
  SK = '#EBBD98',
  SK2 = '#D4A27C',
  BEARD = '#F4ECDC',
  BEARD2 = '#DCD2C0',
  HAT = '#2E2A3A',
  GOLD = '#F2C65C',
  GOLD2 = '#D9A43A',
  RED = '#D9534F',
  WOOD = '#B9875A',
  DARK = '#33262E',
  MOUTH = '#8A3D4C';
const arcPts = (cx, cy, r, a0, a1, n = 10) =>
  [...Array(n + 1)].map((_, i) => {
    const a = a0 + ((a1 - a0) * i) / n;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  });

/** frames: 0 standing, 1 blowing his horn, 2 waving his hat, laughing, 3 looking through his telescope, 4 his arms up in
 *  fright, his hat gone, 5 and 6 waving both arms over his head: come here! 7 and 8 the same, his map in his hand,
 *  9 his hand in his coat, 10 his map out of it, rolled up, 11 the map unrolled before him, in both hands; the dance with the two pirates (pegjig.js):
 *  12 his wooden leg out over the rail, 13 the same, lifted higher, 14 his boot out the other way, 15 stuck in his own deck; her drink (beach-drinks.js draws the glass):
 *  16 his hand out with it, 17 drinking, his eyes shut, 18 his arm flung out */
/** where his hand is with her glass in it, per drawing */
const KO_HAND = { 16: [214, 168], 17: [174, 142], 18: [238, 140] };
export const KAPITEIN = {
  w: 260,
  h: 330,
  frames: 19,
  size: 1.45,
  draw(g, f) {
    const GY = 322;
    // his legs: a black boot, and a wooden leg
    const kicks = f === 12 || f === 13;
    if (f === 14) piece(g, '#2E2A3A', U(C(96, 246, 40, 230, 17, 15), E(28, 216, 12, 24, -0.25)));
    else piece(g, '#2E2A3A', U(C(104, 252, 102, 302, 17, 15), E(96, 310, 24, 11)));
    if (kicks) {
      const y = f === 13 ? 194 : 230;
      piece(g, NAVY2, C(158, 246, 194, (246 + y) / 2, 17, 14));
      piece(g, WOOD, C(194, (246 + y) / 2, 242, y, 9, 7));
      piece(g, '#6E4A2C', C(192, (246 + y) / 2 - 1, 199, (246 + y) / 2 - 3, 13), 0.4);
      piece(g, '#8D6A48', E(243, y, 6, 8), 0.4);
    } else {
      piece(g, WOOD, C(150, 250, 152, 318, 8, 6));
      piece(g, '#8D6A48', E(152, 318, 9, 5), 0.4);
    }
    // the far arm (behind): on his hip, or up holding the hat
    if (f === 2) {
      piece(g, NAVY2, C(84, 156, 40, 96, 15, 13));
      piece(g, SK, E(36, 88, 13, 13), 0.6);
      piece(
        g,
        HAT,
        P([
          [2, 70],
          [36, 48],
          [72, 70],
          [58, 80],
          [36, 74],
          [16, 80]
        ]),
        0.7
      );
    } else if ((f > 3 && f < 9) || kicks || f === 15) {
      const [x, y] = f === 6 || f === 8 ? [58, 58] : [28, 78];
      piece(g, NAVY2, C(82, 158, x, y + 10, 15, 13));
      piece(g, SK, E(x, y, 13, 13), 0.6);
    } else if (f !== 11) {
      piece(g, NAVY2, C(80, 160, 54, 214, 15, 13));
      piece(g, SK, E(56, 220, 12, 12), 0.6);
    }
    // his coat and round belly, the red sash, gold buttons
    piece(
      g,
      NAVY,
      SM([
        [70, 138],
        [170, 138],
        [204, 200],
        [196, 262],
        [150, 272],
        [92, 272],
        [44, 262],
        [38, 200]
      ])
    );
    ink(g, NAVY2, C(120, 150, 120, 270, 3));
    ink(g, 'rgba(255,255,255,.14)', E(150, 196, 26, 34));
    piece(
      g,
      RED,
      SM([
        [44, 204],
        [198, 196],
        [200, 222],
        [46, 230]
      ]),
      0.4
    );
    piece(
      g,
      RED,
      P([
        [160, 214],
        [182, 252],
        [168, 256],
        [150, 222]
      ]),
      0.4
    );
    for (const y of [166, 186, 244, 260]) piece(g, GOLD, E(132, y, 5, 5), 0.3);
    // his head, the beard, the hat
    piece(g, SK, E(122, 98, 46, 44));
    if (f === 1) {
      piece(g, 'rgba(240,120,140,.6)', E(156, 112, 16, 13), 0.3);
    }
    if (f === 17) for (const x of [108, 146]) line(g, DARK, 2.8, arcPts(x, 88, 6, 0.1 * Math.PI, 0.9 * Math.PI, 6));
    else {
      eye(g, 108, 90, 5);
      eye(g, 146, 90, 5.4);
    }
    if (f === 3) {
      ink(g, SK, E(146, 90, 9, 8));
      line(g, DARK, 2.6, arcPts(146, 90, 6, 0.1 * Math.PI, 0.9 * Math.PI, 6));
    } // (one eye shut, the other at the telescope)
    piece(g, BEARD2, E(108, 79, 10, 4), 0.2);
    piece(g, BEARD2, E(146, 79, 11, 4), 0.2);
    piece(
      g,
      BEARD,
      SM([
        [76, 110],
        [168, 110],
        [176, 150],
        [154, 196],
        [122, 212],
        [92, 196],
        [70, 150]
      ])
    );
    for (const [x, y] of [
      [100, 150],
      [122, 166],
      [146, 150],
      [112, 186],
      [136, 184]
    ])
      line(g, BEARD2, 2, [
        [x, y],
        [x + 4, y + 14]
      ]);
    piece(g, BEARD, U(E(108, 116, 20, 9), E(140, 116, 20, 9)), 0.5); // his moustache
    piece(g, SK2, E(128, 104, 11, 9), 0.5); // the nose
    if (f === 17) ink(g, MOUTH, E(130, 128, 6, 5));
    else if (f === 4 || f === 15) ink(g, MOUTH, E(126, 132, 8, 10));
    else if (f === 2 || f > 4) {
      ink(g, MOUTH, gg => {
        gg.moveTo(140, 126);
        gg.arc(126, 126, 14, 0, Math.PI);
        gg.closePath();
      });
      ink(g, '#EE8FA6', E(126, 134, 7, 3.5));
    } else if (f !== 1) line(g, MOUTH, 2.6, arcPts(126, 124, 8, 0.2 * Math.PI, 0.8 * Math.PI, 6));
    ink(g, 'rgba(240,120,140,.4)', E(96, 106, 9, 6));
    ink(g, 'rgba(240,120,140,.4)', E(156, 106, 9, 6));
    if (f !== 2 && f !== 4) {
      // the hat, with a hole where his parrot sat, and a gold anchor
      piece(
        g,
        HAT,
        P([
          [62, 72],
          [96, 42],
          [122, 36],
          [150, 42],
          [184, 72],
          [164, 84],
          [122, 74],
          [82, 84]
        ])
      );
      ink(
        g,
        '#BFE3EA',
        P([
          [148, 52],
          [156, 46],
          [162, 50],
          [160, 58],
          [152, 60]
        ])
      );
      line(g, GOLD, 2.6, [
        [118, 48],
        [118, 68]
      ]);
      line(g, GOLD, 2.6, arcPts(118, 60, 8, 0.15 * Math.PI, 0.85 * Math.PI, 6));
      line(g, GOLD, 2.4, [
        [112, 52],
        [124, 52]
      ]);
    } else {
      piece(g, BEARD2, E(122, 60, 14, 8), 0.3);
    } // (hat off: a white tuft)
    // the near arm, and what it does
    if (f > 15) {
      const [x, y] = KO_HAND[f];
      if (f === 17) {
        piece(g, NAVY, C(170, 162, 214, 184, 16, 14));
        piece(g, NAVY, C(214, 184, x + 10, y + 6, 14, 12));
      } else piece(g, NAVY, C(170, 160, x - 8, y + 2, 16, 13));
      piece(g, SK, E(x, y, 13, 13), 0.6);
    } else if (f === 9) {
      // (in under the edge of his coat)
      piece(g, NAVY, C(172, 160, 206, 204, 16, 14));
      piece(g, NAVY, C(206, 204, 158, 202, 14, 12));
      piece(
        g,
        NAVY2,
        P([
          [122, 150],
          [160, 156],
          [168, 232],
          [122, 238]
        ]),
        0.6
      );
      piece(g, GOLD, E(134, 190, 5, 5), 0.3);
    } else if (f === 10) {
      piece(g, '#D9BB82', C(206, 92, 226, 172, 14, 14));
      piece(g, '#EBD3A0', C(202, 93, 222, 173, 10, 10), 0.4);
      piece(g, RED, C(204, 128, 226, 122, 5), 0.4);
      piece(g, NAVY, C(170, 160, 204, 158, 16, 14));
      piece(g, SK, E(214, 150, 13, 13), 0.6);
    } else if (f === 11) {
      piece(g, NAVY2, C(80, 158, 42, 198, 15, 13));
      piece(g, NAVY, C(170, 158, 212, 192, 16, 13));
      piece(
        g,
        '#EBD3A0',
        P([
          [44, 176],
          [84, 170],
          [128, 177],
          [172, 169],
          [212, 175],
          [208, 212],
          [214, 252],
          [170, 246],
          [126, 253],
          [82, 247],
          [40, 252],
          [46, 212]
        ])
      );
      line(g, '#A98A58', 3, [
        [62, 226],
        [88, 206],
        [116, 214],
        [138, 198]
      ]);
      line(g, RED, 7, [
        [152, 200],
        [176, 226]
      ]);
      line(g, RED, 7, [
        [176, 200],
        [152, 226]
      ]);
      piece(g, SK, E(42, 210, 13, 13), 0.6);
      piece(g, SK, E(212, 208, 13, 13), 0.6);
    } else if (f === 1) {
      piece(g, NAVY, C(170, 160, 188, 128, 16, 14));
      piece(
        g,
        GOLD,
        P([
          [146, 120],
          [170, 112],
          [244, 84],
          [252, 132],
          [172, 128]
        ])
      );
      ink(g, GOLD2, E(248, 108, 6, 24));
      piece(g, SK, E(184, 124, 13, 13), 0.6);
    } else if (f === 3) {
      piece(g, NAVY, C(170, 160, 190, 112, 16, 14));
      piece(g, '#8D6A48', C(150, 90, 236, 64, 9, 11));
      piece(g, GOLD, C(222, 68, 240, 62, 12));
      piece(g, SK, E(188, 98, 13, 13), 0.6);
    } else if (kicks) {
      // (his hand on his belly, clear of the leg)
      piece(g, NAVY, C(172, 160, 200, 196, 16, 14));
      piece(g, NAVY, C(200, 196, 172, 212, 14, 12));
      piece(g, SK, E(164, 214, 13, 13), 0.6);
    } else if (f > 3) {
      const map = f === 7 || f === 8,
        [x, y] = map ? (f === 8 ? [218, 84] : [192, 66]) : f === 6 ? [232, 78] : [198, 56];
      if (map) {
        // (an old sheet with a red cross on it, held up by its lower edge)
        const a = f === 8 ? 0.22 : -0.14,
          at = (u, v) => [x + u * Math.cos(a) - v * Math.sin(a), y - 30 + u * Math.sin(a) + v * Math.cos(a)];
        piece(
          g,
          '#EBD3A0',
          P([
            at(-34, -22),
            at(-10, -25),
            at(12, -21),
            at(34, -24),
            at(32, 0),
            at(35, 23),
            at(6, 20),
            at(-34, 24),
            at(-31, 2)
          ]),
          0.7
        );
        line(g, RED, 6, [at(-9, -9), at(9, 9)]);
        line(g, RED, 6, [at(9, -9), at(-9, 9)]);
      }
      piece(g, NAVY, C(168, 160, x, y + 10, 16, 14));
      piece(g, SK, E(x, y, 13, 13), 0.6);
    } else if (f === 2) {
      piece(g, NAVY, C(170, 160, 214, 200, 16, 14));
      piece(g, SK, E(216, 206, 13, 13), 0.6);
    } else {
      piece(g, NAVY, C(170, 160, 184, 214, 16, 14));
      piece(g, SK, E(176, 222, 13, 13), 0.6);
      piece(g, '#8D6A48', C(176, 230, 200, 290, 7, 8));
      piece(g, GOLD, C(196, 282, 202, 296, 9));
    }
  }
};

/** his hat by itself, when it flies off his head */
const KOHOED = {
  w: 130,
  h: 60,
  frames: 1,
  size: (1.45 * 60) / 330,
  thing: true,
  draw(g) {
    piece(
      g,
      HAT,
      P([
        [4, 42],
        [38, 12],
        [64, 6],
        [92, 12],
        [126, 42],
        [106, 54],
        [64, 44],
        [24, 54]
      ])
    );
    line(g, GOLD, 2.6, [
      [60, 18],
      [60, 38]
    ]);
    line(g, GOLD, 2.6, arcPts(60, 30, 8, 0.15 * Math.PI, 0.85 * Math.PI, 6));
  }
};

/* ---------- the ship, cut from paper (Oscar, 2026-12-01: "the pirate boat has like a flcikering deck. the 3d version sucks
   anyway. make it paper style, also the canon and the other things on it"). Flat cards standing one behind the other, like a
   diorama: the far side of the hull, the deck, the mast and its sail, the flag, the wheel, the cannon, the near side of the
   hull with its bands and portholes, and a bank of sand in front where it is stuck. 100 pixels on a card are one step ---------- */
const K = 0.01,
  HULL_PTS = [
    [-1.7, -0.05],
    [1.4, -0.05],
    [1.9, 0.4],
    [2.35, 1.38],
    [2.12, 1.32],
    [1.88, 1.2],
    [-1.5, 1.2],
    [-1.55, 1.82],
    [-2.35, 1.92],
    [-2.25, 1.2],
    [-2.1, 0.5]
  ];
/** a card from a drawing w by h pixels; (ax, ay) the pixel that sits at the card's origin */
function flatCard(w, h, draw, ax, ay) {
  const t = new THREE.CanvasTexture(cutout(w, h, draw, PAPER, 2));
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  const geo = new THREE.PlaneGeometry(w * K, h * K);
  geo.translate((w / 2 - ax) * K, (ay - h / 2) * K, 0);
  const m = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.95 })
  );
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5 });
  m.castShadow = true;
  return m;
}
/** the hull seen from its side, in the ship's steps (x along it, y up), on a card with its origin at the keel's middle */
const HX = u => 245 + 100 * u,
  HY = v => 210 - 100 * v,
  hullPath = P(HULL_PTS.map(([u, v]) => [HX(u), HY(v)]));
function drawHull(g, near) {
  piece(g, near ? '#9A6E47' : '#7A5536', hullPath);
  g.save();
  g.beginPath();
  hullPath(g);
  g.clip();
  // the planks, one strip of paper each, a shade apart
  for (let k = 0; k < 10; k++)
    if (k % 2)
      ink(
        g,
        near ? 'rgba(120,80,45,.35)' : 'rgba(70,45,25,.3)',
        P([
          [0, HY(k * 0.2)],
          [500, HY(k * 0.2)],
          [500, HY(k * 0.2 + 0.2)],
          [0, HY(k * 0.2 + 0.2)]
        ])
      );
  if (near) {
    piece(
      g,
      '#F2C65C',
      P([
        [0, HY(0.62)],
        [500, HY(0.62)],
        [500, HY(0.52)],
        [0, HY(0.52)]
      ]),
      0.5
    );
    piece(
      g,
      '#E98F8F',
      P([
        [0, HY(0.92)],
        [500, HY(0.92)],
        [500, HY(0.82)],
        [0, HY(0.82)]
      ]),
      0.5
    );
  }
  g.restore();
  // the rail along the top, a darker strip
  piece(
    g,
    near ? '#6E4A2C' : '#5A3C24',
    U(
      C(HX(-1.5), HY(1.18), HX(1.88), HY(1.18), 5),
      C(HX(1.9), HY(1.2), HX(2.3), HY(1.35), 4),
      C(HX(-2.32), HY(1.9), HX(-1.56), HY(1.8), 5),
      C(HX(-1.53), HY(1.8), HX(-1.5), HY(1.2), 4)
    ),
    0.4
  );
  if (!near) return;
  // portholes: a gold rim, dark glass, a glint; a little window in the stern
  for (const u of [-0.9, -0.1, 0.7]) {
    piece(g, '#F2C65C', E(HX(u), HY(0.3), 14, 14), 0.6);
    ink(g, '#33262E', E(HX(u), HY(0.3), 9.5, 9.5));
    ink(g, 'rgba(255,255,255,.7)', E(HX(u) + 3, HY(0.3) - 4, 3, 2.4));
  }
  piece(
    g,
    '#F2C65C',
    P([
      [HX(-2.1), HY(1.62)],
      [HX(-1.8), HY(1.64)],
      [HX(-1.8), HY(1.38)],
      [HX(-2.08), HY(1.36)]
    ]),
    0.5
  );
  ink(
    g,
    '#33262E',
    P([
      [HX(-2.05), HY(1.57)],
      [HX(-1.85), HY(1.58)],
      [HX(-1.85), HY(1.43)],
      [HX(-2.04), HY(1.42)]
    ])
  );
}
/** the deck, lying flat: planks of pale wood */
function drawDeck(g) {
  piece(
    g,
    '#E8D5B0',
    P([
      [4, 4],
      [366, 4],
      [366, 66],
      [4, 66]
    ]),
    0.2
  );
  for (let k = 1; k < 5; k++)
    line(g, '#C9B08A', 2, [
      [4, 4 + k * 12.4],
      [366, 4 + k * 12.4]
    ]);
  for (const [x, r] of [
    [60, 0],
    [150, 1],
    [240, 2],
    [310, 3]
  ])
    line(g, '#C9B08A', 1.6, [
      [x + r * 9, 4 + r * 12.4],
      [x + r * 9, 16.4 + r * 12.4]
    ]);
}
/** the mast, its yard, ropes, and the patched sail; origin at the deck's level under the mast */
const SX = u => 95 + 100 * (u - 0.3),
  SY = v => 425 - 100 * v;
function drawSail(g) {
  line(g, '#8D6A48', 1.6, [
    [SX(-0.65), SY(3.6)],
    [SX(-1.0), SY(1.0)]
  ]);
  line(g, '#8D6A48', 1.6, [
    [SX(1.25), SY(3.6)],
    [SX(1.5), SY(1.0)]
  ]);
  piece(g, '#8D6A48', C(SX(0.3), SY(0.9), SX(0.3), SY(4.22), 6.5, 5));
  piece(
    g,
    '#F4ECDC',
    P([
      [SX(-0.62), SY(3.56)],
      [SX(1.22), SY(3.56)],
      [SX(1.34), SY(2.4)],
      [SX(1.26), SY(1.86)],
      [SX(0.35), SY(2.02)],
      [SX(-0.6), SY(1.86)],
      [SX(-0.7), SY(2.5)]
    ]),
    0.8
  );
  line(g, '#E0D4BC', 2, [
    [SX(0.1), SY(3.5)],
    [SX(0.0), SY(2.0)]
  ]);
  line(g, '#E0D4BC', 2, [
    [SX(0.75), SY(3.5)],
    [SX(0.85), SY(2.0)]
  ]);
  // the patch, sewn on with big stitches
  piece(
    g,
    '#E2B86A',
    P([
      [SX(0.42), SY(2.95)],
      [SX(0.8), SY(2.99)],
      [SX(0.78), SY(2.62)],
      [SX(0.4), SY(2.6)]
    ]),
    0.5
  );
  for (const [a, b2] of [
    [
      [0.44, 2.9],
      [0.4, 2.84]
    ],
    [
      [0.6, 2.98],
      [0.6, 2.92]
    ],
    [
      [0.78, 2.76],
      [0.84, 2.76]
    ],
    [
      [0.58, 2.62],
      [0.58, 2.56]
    ]
  ])
    line(g, '#8A6A3A', 1.6, [
      [SX(a[0]), SY(a[1])],
      [SX(b2[0]), SY(b2[1])]
    ]);
  piece(g, '#8D6A48', C(SX(-0.68), SY(3.6), SX(1.28), SY(3.6), 4.5), 0.6);
}
/** the flag: blue with a smiling orange fish, a notch in its tail; origin where it meets the mast */
function drawFlag(g) {
  piece(
    g,
    '#3F5C8C',
    P([
      [4, 4],
      [76, 8],
      [62, 25],
      [76, 44],
      [4, 46]
    ])
  );
  piece(
    g,
    '#F2B56B',
    U(
      E(30, 25, 13, 8),
      P([
        [40, 25],
        [52, 16],
        [52, 34]
      ])
    ),
    0.4
  );
  eye(g, 24, 23, 2.4);
  line(g, '#8A3D4C', 1.4, [
    [19, 27],
    [22, 29],
    [25, 28]
  ]);
}
/** the ship's wheel, its middle at the card's middle; and the post it turns on */
function drawWheel(g) {
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4;
    piece(g, '#B9875A', C(45, 45, 45 + Math.cos(a) * 40, 45 + Math.sin(a) * 40, 3.4, 4.6), 0.4);
  }
  piece(g, '#8D6A48', gg => {
    gg.moveTo(45 + 31, 45);
    gg.arc(45, 45, 31, 0, Math.PI * 2);
    gg.moveTo(45 + 23, 45);
    gg.arc(45, 45, 23, 0, Math.PI * 2, true);
  });
  piece(g, '#F2C65C', E(45, 45, 8, 8), 0.5);
  ink(g, '#D9A43A', E(45, 45, 3.5, 3.5));
}
function drawPost(g) {
  piece(
    g,
    '#8D6A48',
    U(
      C(16, 8, 16, 64, 6),
      P([
        [4, 64],
        [28, 64],
        [26, 72],
        [6, 72]
      ])
    )
  );
}
/** the cannon on its little cart; origin at the cart wheel's hub */
function drawCannon(g) {
  piece(g, '#4A4458', U(C(26, 44, 104, 26, 17, 13), E(22, 45, 13, 13)));
  ink(g, 'rgba(255,255,255,.18)', C(34, 36, 96, 22, 4, 3));
  piece(g, '#2E2A3A', E(108, 25, 8, 13), 0.5);
  ink(g, '#141018', E(109, 25, 4.5, 8));
  piece(g, '#5C556A', C(70, 36, 72, 30, 6), 0.3);
  piece(
    g,
    '#8D6A48',
    P([
      [14, 52],
      [74, 46],
      [70, 62],
      [18, 66]
    ]),
    0.5
  );
  piece(g, '#B9875A', E(40, 62, 13, 13), 0.6);
  ink(g, '#6E4A2C', E(40, 62, 4, 4));
}
/** the bank of sand heaped in front of the hull, with a wavy top */
function drawBank(g) {
  const top = [];
  for (let i = 0; i <= 26; i++)
    top.push([
      4 + i * 21.3,
      18 + Math.sin(i * 0.9) * 5 + (i % 3 === 0 ? -4 : 0) + Math.pow(Math.abs(i - 13) / 13, 2) * 22
    ]);
  piece(g, '#E8CF98', P([...top, [558, 76], [4, 76]]), 0.6);
  ink(
    g,
    'rgba(255,255,255,.35)',
    P([...top.slice(4, 20).map(([x, y]) => [x, y + 5]), [top[19][0], top[19][1] + 11], [top[4][0], top[4][1] + 11]])
  );
}

/** the ship lying in the sand at (x, z) in the set's measure, the sand at height y; its bow to the east */
export function captain(S, x, y, z, chart) {
  const { sfx, girl } = S;
  const ship = new THREE.Group();
  ship.position.set(x, y - 0.35, z);
  ship.rotation.set(0, -0.12, -0.09);
  ship.userData.live = true;
  S.root.add(ship);
  const rock = new THREE.Group();
  ship.add(rock);
  const DECK = 1.02;
  const far = flatCard(500, 215, g => drawHull(g, false), 245, 210);
  far.position.z = -0.5;
  rock.add(far);
  const deck = flatCard(370, 70, drawDeck, 185, 35);
  deck.rotation.x = -Math.PI / 2;
  deck.position.set(0.05, DECK, -0.12);
  rock.add(deck);
  const sail = flatCard(255, 340, drawSail, 95, 425 - 100 * 0.0);
  sail.position.set(0.3 - 0.3, 0, -0.36);
  rock.add(sail);
  const flag = flatCard(80, 50, drawFlag, 4, 8);
  flag.position.set(0.29, 4.18, -0.36);
  rock.add(flag);
  const post = flatCard(32, 76, drawPost, 16, 72);
  post.position.set(-1.9, 1.62, -0.16);
  rock.add(post);
  // the wheel at the stern (turned to face us, so she sees it spin), and the cannon at the bow
  const wheel = new THREE.Group();
  wheel.position.set(-1.9, 2.2, -0.1);
  rock.add(wheel);
  wheel.add(flatCard(90, 90, drawWheel, 45, 45));
  const cannon = new THREE.Group();
  const CANNON_X = 1.45;
  cannon.position.set(CANNON_X, 1.12, 0.02);
  cannon.rotation.z = 0.22;
  rock.add(cannon);
  cannon.add(flatCard(124, 80, drawCannon, 40, 62));
  const near = flatCard(500, 215, g => drawHull(g, true), 245, 210);
  near.position.z = 0.26;
  rock.add(near);
  const bank = flatCard(562, 80, drawBank, 281, 76);
  bank.position.set(x + 0.1, y - 0.14, z + 0.55);
  bank.rotation.y = -0.12;
  S.root.add(bank); // (on the sand itself, not tilted with the ship: its foot stays under the sand)
  for (let k = 0; k < 5; k++) S.solid({ x: x - 1.8 + k * 0.95, z, r: 0.78 });
  // a tap on the ship takes her before it, on our side: walking to the spot under the finger led her round behind it. While
  // she still needs his map, he shows it as she gets there, wherever on the ship or on him the finger came down
  const before = hit => {
    if (S.playing()) return;
    const [wx, wz] = S.at([x, z]),
      shows = mapWanted();
    if (shows) coming = 25;
    // (for the map always right below him, a little to his right so that she hides nothing, wherever the finger came down.
    //  Near enough will do: a companion on the very spot must not keep it from her)
    S.walkThen(
      shows ? f.x + 0.75 : Math.max(wx - 1.8, Math.min(wx + 2.0, hit?.point?.x ?? wx)),
      wz + 1.7,
      () => {
        coming = 0;
        if (shows && mapWanted() && !S.playing()) map.start();
      },
      shows ? 0.9 : 0.2
    );
  };
  // (the near side of the hull is a card as tall as its stern, so its empty paper hangs before the captain and the cannon: a finger
  //  there means them, not the ship)
  // (with a drink in her hand every part of the ship means: for him)
  let ask = () => false;
  const onShip = hit => {
    if (ask()) return;
    const p = hit?.point && rock.worldToLocal(hit.point.clone());
    if (p && p.y > 1.22 && Math.abs(p.x + 1.05) < 0.55) return f.onTap(hit);
    if (p && p.y > 1.3 && p.x > 1.0) return onCannon(hit);
    before(hit);
  };
  for (const m of [far, near, sail, bank]) S.tap(m, m === near ? onShip : hit => ask() || before(hit), m === near ? 'koschip' : undefined);
  // the sand round the hull where it got stuck: a low paper patch
  S.root.add(slab(blob(x + 0.1, z + 0.15, 2.9, 1.05, 913, 36, 0.06), y + 0.015, 0.02, paper('#E8CF98'), whiteEdge));

  // the captain, on deck by the wheel
  const f = S.figure('kapitein', KAPITEIN);
  const deckAt = () => {
    const v = new THREE.Vector3(gift ? gift.x : -1.05, DECK, -0.1);
    rock.localToWorld(v);
    return v;
  };
  let next = 0,
    act = null,
    t = 0,
    spin = 0,
    spins = 0,
    booms = 0,
    horns = 0,
    rockT = 0,
    // (she is on her way to him: he stops calling and waits, his map put away)
    coming = 0,
    bursts = [];
  const map = treasureMap(S, f, chart);
  // two pirates before his ship (the outfit from the palm island): the dance of the wooden legs, by turns with what he does otherwise.
  // Never while he calls them for the map: then that comes first
  const jig = pegJig(S, f, rock, {
      deck: DECK,
      at: [x, z],
      boom: () => fire(),
      shake: s => (rockT = Math.max(rockT, s))
    }),
    pirate = () => girl.wear?.dress === 'piraat';
  let danced = false;
  const ACTS = ['horn', 'wave', 'look'];
  // the lost star (Oscar, 2026-12-22): "Before the lighthouse scene he does something funny but not show the treasure map",
  // and "have the pirate waving at them after the lighthouse scene". While the lighthouse still blinks he looks at it
  // through his telescope, gets the light in his eye and loses his hat. Once they have seen the star from up there he
  // and have found that the boat has no oar (boat.js), he blows his horn and waves his map at them, now and then, until she
  // comes for it. The first two times his cannon goes off too, so that they look round on the jetty
  const hat = S.figure('kapitein-hoed', KOHOED);
  hat.thing = true;
  hat.with = f;
  hat.g.visible = false;
  let hatT = -1,
    back = 0,
    calls = 0,
    callT = 9.4,
    rest = 5,
    fire = () => {};
  const onCannon = hit => ask() || gift || (calling() ? before(hit) : fire());
  const puzzled = () => S.gear.star === 'sent' && S.quest.stage === 'baby',
    calling = () =>
      S.gear.star === 'seen' && !!S.gear.boatTry && !S.gear.snorkel && !S.gear.treasureMap && S.where() === 'strand';
  const mapWanted = () => !puzzled() && !S.gear.snorkel;
  /* her own drink (beach-drinks.js). He takes a sip, nods, and the rest goes into his cannon: a wild one comes out as a cloud of bubbles
     in its colours, over the whole beach; one that was hardly whirled as a single very large one, slowly, and then plop */
  let gift = null, // { d, g: the glass, kit, t, wild, big: the one large bubble, n: bubbles still to come }
    gifts = 0;
  const HIS = -1.05,
    THERE = 0.5,
    MUZZLE = new THREE.Vector3(0.69, 0.37, 0.06),
    muzzle = () => {
      rock.updateWorldMatrix(true, true);
      return cannon.localToWorld(MUZZLE.clone());
    },
    drink = {
      can: () => !gift && !calling() && !jig.on() && map.pose() === null && !bursts.length,
      come(then) {
        coming = 25;
        // (to the left of him: from there the lifeguard on her chair is not in front of the cannon)
        S.walkThen(f.x - 1.2, S.at([x, z])[1] + 1.6, () => {
          coming = 0;
          then();
        }, 0.45);
      },
      give(d, from, kit) {
        act = null;
        f.lean = 0;
        girl.view = 'side';
        girl.face = 1;
        gifts++;
        gift = { d, kit, t: 0, x: HIS, wild: kit.wild(d), all: kit.colours(d), big: null, n: 0, g: kit.glass(f, d, from) };
      }
    };
  /** hopping along the deck on his wooden leg */
  const along = (to, t, secs) => {
    const k = Math.max(0, Math.min(1, t / secs)),
      from = to === THERE ? HIS : THERE,
      n = 4,
      s = k * n;
    gift.x = from + (to - from) * (Math.floor(s) + Math.min(1, (s % 1) * 1.6)) / n;
    if (k >= 1) gift.x = to;
    f.lean = k > 0 && k < 1 ? (Math.floor(s) % 2 ? 0.07 : -0.07) : 0;
    return k > 0 && k < 1 ? Math.abs(Math.sin(Math.min(1, (s % 1) * 1.6) * Math.PI)) * 0.12 : 0;
  };
  const giftStep = dt => {
    const q = gift,
      was = q.t,
      hit = m => was < m && q.t >= m;
    q.t += dt;
    const t = q.t,
      hold = (fr, a, edge = 26) => {
        f.setFrame(fr);
        q.g?.put(...KO_HAND[fr], a, { r: 13, edge }, dt);
      },
      say = name => S.audible(f.x, f.z, 9) && sfx[name]();
    let up = 0;
    f.lean *= 0.85;
    if (t < 1) hold(16, 0);
    else if (t < 2.3) {
      // one sip
      hold(17, 0.35 + 0.35 * Math.sin(((t - 1) / 1.3) * Math.PI), -24);
      if (hit(1.35) || hit(1.85)) say('gulp');
      if (hit(1.85)) q.g.set(q.kit.left(q.d, 0.75));
    } else if (t < 3.3) {
      // a nod, and another: that is good stuff
      hold(16, 0);
      f.lean = -0.13 * Math.abs(Math.sin((t - 2.3) * Math.PI * 2));
      if (hit(2.4)) say('hoho');
    } else if (t < 4.8) {
      hold(16, 0.12 * Math.sin(t * 9));
      up = along(THERE, t - 3.3, 1.4);
      for (let i = 1; i <= 4; i++) if (hit(3.3 + (i - 0.35) * 0.35)) say('thud');
    } else if (t < 5.25) {
      // he swings it back ...
      hold(16, 0.55 * Math.min(1, (t - 4.8) / 0.3));
      f.lean = 0.1 * Math.min(1, (t - 4.8) / 0.3);
    } else if (q.g) {
      // ... and out with it, in a high arc, into the barrel
      if (hit(5.25)) {
        q.kit.fling(q.g.rim(), muzzle, q.d, { n: 14, secs: 0.6, high: 0.45, hit: () => say('blub') });
        q.g.set(q.kit.left(q.d, 0));
        say('splash');
      }
      hold(18, -1.25);
      f.lean = -0.08;
      if (t > 5.8) {
        q.g.away();
        q.g = null;
      }
    } else if (q.wild) {
      // it swells and shakes, he bends over it, and boom
      if (t < 7.2) {
        const k = (t - 5.8) / 1.4;
        f.setFrame(0);
        f.lean = -0.1 * Math.min(1, k * 3);
        cannon.rotation.z = 0.22 + Math.sin(t * 46) * 0.05 * k;
        cannon.scale.set(1 + 0.1 * k, 1 + 0.22 * k, 1);
        if (hit(6.1) || hit(6.5) || hit(6.8) || hit(7)) say('blub');
      } else {
        if (hit(7.2)) {
          cannon.rotation.z = 0.22;
          cannon.scale.set(1, 1, 1);
          say('boom');
          cannon.position.x -= 0.22;
          rockT = Math.max(rockT, 1);
          bursts.push({ t: 0 });
          q.n = 44;
          f.hopV = 2.4;
        }
        // (the whole cloud in a good half second, the first the furthest)
        for (let want = Math.ceil(44 * (1 - Math.min(1, (t - 7.2) / 0.6))); q.n > want; q.n--) {
          const v = muzzle(),
            R = Math.random,
            k = 0.45 + 0.55 * (q.n / 44);
          q.kit.bubbles.blow(v.x + 0.1, v.y + 0.05, v.z + 0.1, {
            colour: q.all[q.n % q.all.length],
            r: 0.1 + R() * R() * 0.2,
            v: [(R() * 13 - 7.5) * k, (0.6 + R() * 3) * k, (R() * 7.5 - 0.5) * k],
            life: 5 + R() * 5
          });
        }
        f.setFrame(t < 9.6 ? 2 : 0);
        if (hit(7.7)) say('hoho');
        if (t < 9.6 && Math.floor(t * 3) !== Math.floor(was * 3)) f.hopV = 1.4;
        if (t > 9.8) up = along(HIS, t - 9.8, 1.4);
        if (t > 11.3) gift = null;
      }
    } else {
      // one large bubble grows out of it, slowly; he looks at it through his telescope; it lets go, drifts up, and plop
      const v = muzzle(),
        k = Math.min(1, (t - 5.8) / 2.6);
      if (!q.big && k < 1) q.big = q.kit.bubbles.blow(v.x, v.y, v.z + 0.12, { colour: q.all[Math.floor(q.all.length / 2)], r: 0.02, held: true, life: 3, drift: 0.05 });
      const b = q.big;
      if (b?.held) {
        b.r = 0.03 + 0.5 * k * k * (3 - 2 * k);
        b.x = v.x + b.r * 0.75;
        b.y = v.y + b.r * 0.7;
        cannon.scale.set(1, 1 + 0.06 * Math.sin(t * 9) * (1 - k), 1);
        if (hit(6.2) || hit(7) || hit(7.8)) say('blub');
        if (k >= 1) {
          cannon.scale.set(1, 1, 1);
          b.held = false;
          b.age = 0;
          b.v = [0.1, 0.35, 0.3];
          b.gone = () => {
            q.burst = q.t;
            say('boing');
            f.hopV = 2;
          };
          say('pop');
        }
      }
      if (!q.burst) f.setFrame(t > 6.5 ? 3 : 0);
      else {
        const u = t - q.burst;
        f.setFrame(u < 2 ? 2 : 0);
        if (u >= 0.4 && u - dt < 0.4) say('hoho');
        if (u > 2.2) up = along(HIS, u - 2.2, 1.4);
        if (u > 3.7) gift = null;
      }
    }
    if (!gift) f.lean = 0;
    return up;
  };
  f.onTap = hit => {
    if (jig.on() || gift) return;
    if (pirate() && !calling() && !act && !danced) {
      coming = 25;
      const [, wz] = S.at([x, z]);
      S.walkThen(f.x + jig.HER[0], wz + jig.HER[1], () => {
        coming = 0;
        if (S.playing()) return;
        danced = true;
        jig.start();
      }, 0.6);
      return;
    }
    danced = false;
    if (puzzled()) {
      if (act) return;
      act = 'peek';
      t = 0;
      sfx.click();
      return;
    }
    if (mapWanted()) return before(hit);
    if (act) return;
    act = ACTS[next++ % ACTS.length];
    t = 0;
    if (act === 'horn') {
      horns++;
      sfx.foghorn ? sfx.foghorn() : sfx.horn();
    } else if (act === 'wave') sfx.hoho ? sfx.hoho() : sfx.hello();
    else sfx.click();
  };
  const hitBox = (w, h, d) =>
    new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
  {
    const hb = hitBox(0.9, 0.9, 0.5);
    wheel.add(hb);
    S.tap(
      wheel,
      hit => {
        if (calling()) return before(hit);
        if (spin > 0.3) return;
        spin = 2.2;
        spins++;
        rockT = 2.2;
        sfx.whirr();
        if (!act) {
          act = 'wave';
          t = 0;
        }
      },
      'stuurwiel'
    );
  }
  {
    const hb = hitBox(1.0, 0.6, 0.6);
    hb.position.set(0.3, 0.25, 0);
    cannon.add(hb);
    fire = () => {
      if (bursts.length) return;
      booms++;
      sfx.boom ? sfx.boom() : sfx.thud();
      const v = new THREE.Vector3(0.7, 0.37, 0);
      cannon.localToWorld(v);
      S.confetti(v.x, v.y, v.z, ['#F4A6C4', '#F2C65C', '#9ED9CF', '#BBA6EA', '#FBF5EA', '#E98F8F'], 60, S.starGeo, 6.5);
      cannon.position.x -= 0.12;
      bursts.push({ t: 0 });
      rockT = Math.max(rockT, 0.8);
      for (const q of [girl, S.uni]) if (!q.away && Math.hypot(q.x - v.x, q.z - v.z) < 6) q.hopV = 3;
    };
    S.tap(cannon, hit => onCannon(hit), 'kanon');
  }
  const spots = {
    kapitein: null,
    koschip: [x + 0.4, y + 0.45, z + 0.3],
    stuurwiel: [x - 1.9, y + 1.75, z - 0.1],
    kanon: [x + 1.75, y + 1.0, z]
  };
  return {
    f,
    spots,
    calling,
    drink,
    /** `fn` says whether she just gave him what she holds: a tap anywhere on his ship asks it first */
    asks: fn => (ask = fn),
    state: () => ({
      gift: gift && { t: gift.t, wild: gift.wild },
      gifts,
      pose: map.pose(),
      at: [f.x, f.z],
      act,
      horns,
      spins,
      booms,
      calls,
      calling: calling(),
      map: map.open(),
      jig: jig.state()
    }),
    step({ dt, time }) {
      map.step();
      jig.step(dt, pirate() && !gift && !calling() && !act && !coming && map.pose() === null);
      if (!pirate()) danced = false;
      const up = gift ? giftStep(dt) : 0,
        d = deckAt();
      f.x = d.x;
      f.z = d.z + 0.05;
      f.floatY = f.y = d.y + jig.up() + up;
      f.face = 1;
      const head = f.y + f.H * 0.8;
      coming = girl.walking ? Math.max(0, coming - dt) : Math.max(0, Math.min(coming, 0.6) - dt);
      const pose = map.pose() ?? jig.pose();
      if (gift) act = null;
      else if (pose !== null) {
        act = null;
        f.setFrame(pose);
      } else if (coming > 0 && !act) f.setFrame(0);
      else if (act === 'peek') {
        const was = t,
          hit = m => was < m && t >= m;
        t += dt;
        f.setFrame(t < 1.5 ? 3 : t < 4.3 ? 4 : t < 5.4 ? 0 : 2);
        if (hit(1.5)) {
          // blink, right in his eye
          sfx.boing ? sfx.boing() : sfx.thud();
          S.confetti(f.x + 0.45, head + 0.1, f.z + 0.1, ['#fff6d0', '#ffe9a8', '#fbf5ea'], 16, S.starGeo, 2.4);
          hatT = 0;
          f.hopV = 2.2;
        }
        // staggering back on his wooden leg, this way and that
        back = t < 1.5 ? 0 : t < 3.6 ? Math.min(1, (t - 1.5) * 2.2) : Math.max(0, back - dt * 1.6);
        f.x -= back * 0.42 + (t > 1.5 && t < 3.6 ? Math.sin((t - 1.5) * 7) * 0.07 : 0);
        f.lean = t > 1.5 && t < 3.6 ? 0.2 + Math.sin((t - 1.5) * 7) * 0.14 : f.lean * 0.85;
        if (hit(2.1) || hit(2.7)) sfx.thud();
        if (hatT >= 0) {
          // up it goes, round and round, and down on his head again a little askew
          hatT += dt;
          const k = Math.min(1, hatT / 2.7);
          hat.g.visible = k < 1;
          hat.face = 1;
          hat.x = f.x + Math.sin(k * Math.PI) * 0.5;
          hat.z = f.z + 0.03;
          hat.floatY = hat.y = head + Math.sin(k * Math.PI) * 1.5;
          hat.lean = -k * Math.PI * 6;
          if (k >= 1) {
            hatT = -1;
            sfx.hop();
          }
        }
        if (hit(5.4)) sfx.hoho ? sfx.hoho() : sfx.hello();
        if (t > 7) {
          act = null;
          back = 0;
          f.lean = 0;
          f.setFrame(0);
        }
      } else if (act) {
        t += dt;
        f.setFrame(act === 'horn' ? 1 : act === 'wave' ? 2 : 3);
        if (act === 'look' && t > 1.6) f.face = Math.sign(girl.x - f.x) || 1;
        if (act === 'wave' && Math.floor(t * 4) !== Math.floor((t - dt) * 4)) f.hopV = 1.2;
        if (t > (act === 'horn' ? 2.0 : 2.4)) {
          act = null;
          f.setFrame(0);
        }
      } else if (calling() && !(S.playing() && (S.playing().cinema || S.playing().name === 'lighthouse'))) {
        // the horn, then his map waved over his head; then a while nothing, a little longer each time
        const was = callT;
        callT += dt;
        if (callT > rest + 5) {
          callT = 0;
          rest = Math.min(12, rest + 1.5);
          calls++;
        }
        if (callT < 1.5) {
          f.setFrame(1);
          if (callT < was) sfx.foghorn ? sfx.foghorn() : sfx.horn();
        } else if (callT < 5) {
          f.setFrame(7 + (Math.floor(callT * 4.5) % 2));
          if (Math.floor(callT * 2.2) !== Math.floor(was * 2.2)) f.hopV = 1.3;
          if (was < 1.5 && calls < 3) fire();
        } else f.setFrame(0);
      } else f.setFrame(0);
      // (the first call comes at once)
      if (!calling()) {
        rest = 5;
        callT = 9.4;
      }
      if (spin > 0) {
        spin -= dt;
        wheel.rotation.z += dt * 9 * Math.min(1, spin);
      }
      if (rockT > 0) {
        rockT -= dt;
        rock.rotation.z = Math.sin(time * 5) * 0.05 * Math.min(1, rockT);
        rock.rotation.x = Math.sin(time * 3.4) * 0.03 * Math.min(1, rockT);
      } else {
        rock.rotation.z *= 0.9;
        rock.rotation.x *= 0.9;
      }
      for (const b of bursts) b.t += dt;
      if (bursts.length && bursts[0].t > 1.2) bursts.shift();
      cannon.position.x += (CANNON_X - cannon.position.x) * Math.min(1, dt * 4);
      flag.rotation.y = Math.sin(time * 2.6) * 0.3;
      flag.scale.x = 1 - Math.abs(Math.sin(time * 2.6)) * 0.12; // (a paper flag: it bends at the pole and flutters)
    }
  };
}
