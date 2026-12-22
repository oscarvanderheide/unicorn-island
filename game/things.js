// Things of the paper world that she holds or that stand about, cut by the same scissors as the animals (see STYLE.md):
// few round pieces of sugar paper on a white card. Where a thing has a front it faces right. The sheet is animals.html.
import { E, S, C, U, P, piece, ink, line, eye } from './cut.js';

const DARK = '#33262E',
  PI = Math.PI;
const arc = (x, y, r, a0, a1, n = 6) =>
  Array.from({ length: n + 1 }, (_, i) => [
    x + Math.cos(a0 + ((a1 - a0) * i) / n) * r,
    y + Math.sin(a0 + ((a1 - a0) * i) / n) * r
  ]);
const cheek = (g, x, y, rx = 7, ry = 5) => ink(g, 'rgba(240,120,150,.4)', E(x, y, rx, ry));
/** a shape with straight sides and corners rounded by r (a box, a sleeve, a trouser leg) */
const round = (pts, r) =>
  S(
    pts.flatMap((p, i) => {
      const n = pts.length,
        to = q => {
          const dx = q[0] - p[0],
            dy = q[1] - p[1],
            l = Math.hypot(dx, dy) || 1,
            k = Math.min(r, l / 2) / l;
          return [p[0] + dx * k, p[1] + dy * k];
        };
      return [to(pts[(i + n - 1) % n]), p, to(pts[(i + 1) % n])];
    })
  );
/** a bent strip of paper: capsules along a row of points */
const strip = (pts, r) => U(...pts.slice(1).map((q, i) => C(...pts[i], ...q, r)));
const mir = (pts, cx = 100) => pts.map(([x, y]) => [2 * cx - x, y]).reverse();

// the watering can, from the side: spout and rose to the right, a big loop of a handle at the left.
// 0 empty (dark inside), 1 full (water at the open top), 2 pouring: tipped to the right, drops falling from the rose
const CAN = { c: '#6FB0B8', c2: '#5F9FAE', dark: '#3A7483', light: '#A5D3D6', water: '#8FD0E0' };
function drawGieter(g, f) {
  const k = CAN,
    pour = f === 2;
  g.save();
  g.translate(pour ? 76 : 80, pour ? 70 : 107);
  g.rotate(pour ? 0.75 : 0);
  piece(g, k.c2, strip(arc(-33, 0, 30, 0.5 * PI, 1.5 * PI, 8), 5));
  piece(g, k.c2, C(26, 24, 78, -22, 8, 5.5));
  // the rose: a little funnel and a disc with holes
  piece(
    g,
    k.c2,
    P([
      [73.6, -10.9],
      [94, -17.5],
      [75.4, -38.5],
      [66.4, -19.1]
    ])
  );
  piece(g, k.light, E(84.7, -28, 6, 14, -0.72), 0.6);
  ink(
    g,
    k.dark,
    U(
      ...[
        [0, 0],
        [0, -8],
        [0, 8],
        [-2.4, -4],
        [2.4, 4]
      ].map(([u, v]) => E(84.7 + u * 0.749 + v * 0.663, -28 - u * 0.663 + v * 0.749, 1.5, 1.5))
    )
  );
  piece(
    g,
    k.c,
    round(
      [
        [-29, -37],
        [29, -37],
        [33, 37],
        [-33, 37]
      ],
      10
    )
  );
  piece(g, k.c2, E(0, -37, 29, 9), 0.6);
  ink(g, f ? k.water : k.dark, E(0, -36.5, 25, 6.4));
  if (f) ink(g, '#D9F1F5', E(-9, -38, 8, 1.8));
  ink(
    g,
    k.light,
    round(
      [
        [-31, 14],
        [31, 14],
        [32, 22],
        [-32, 22]
      ],
      0
    )
  );
  g.restore();
  if (pour)
    for (const [x, y] of [
      [171, 96],
      [176, 112],
      [170, 126],
      [177, 139]
    ])
      piece(
        g,
        k.water,
        S([
          [x, y - 8],
          [x, y - 8],
          [x + 5, y + 2],
          [x, y + 6.5],
          [x - 5, y + 2]
        ]),
        0.6
      );
}

// the scarecrow, looking at us: a straw hat, a round face of sackcloth, a red shirt with its arms out on the cross beam,
// straw for hands and feet, patched blue trousers, a wooden post. 0 stands still, 1 leans left, 2 leans right (a wobble)
function drawSchrik(g, f) {
  const straw = '#E6B748',
    straw2 = '#CF9C35',
    sack = '#EBD9B4',
    red = '#D8574F',
    red2 = '#BC463F',
    blue = '#6F9BCB',
    blue2 = '#5880B2',
    wood = '#8D6A48';
  // a bunch of straw: a fan of stalks with their tips snipped blunt (a sharp tip frays the backing card)
  const fan = (x, y, rot, n = 4, l = 22, w = 22) => {
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    piece(
      g,
      straw,
      P([
        [0, -w * 0.36],
        ...Array.from({ length: 2 * n - 1 }, (_, i) => {
          const v = -w / 2 + (w * i) / (2 * n - 2);
          return i % 2
            ? [[l * 0.55, v]]
            : [
                [l, v - 1.8],
                [l, v + 1.8]
              ];
        }).flat(),
        [0, w * 0.36]
      ])
    );
    g.restore();
  };
  g.save();
  g.translate(100, 250);
  g.rotate(f === 1 ? -0.06 : f === 2 ? 0.06 : 0);
  g.translate(-100, -250);
  piece(
    g,
    wood,
    round(
      [
        [94, 130],
        [106, 130],
        [106, 250],
        [94, 250]
      ],
      3
    )
  );
  fan(44, 112, PI);
  fan(156, 112, 0);
  fan(87, 208, PI / 2, 3, 16, 18);
  fan(113, 208, PI / 2, 3, 16, 18);
  // trousers with two patches
  piece(
    g,
    blue,
    U(
      round(
        [
          [75, 150],
          [125, 150],
          [126, 176],
          [74, 176]
        ],
        4
      ),
      round(
        [
          [74, 160],
          [97, 160],
          [96, 212],
          [77, 212]
        ],
        5
      ),
      round(
        mir([
          [74, 160],
          [97, 160],
          [96, 212],
          [77, 212]
        ]),
        5
      )
    )
  );
  piece(
    g,
    straw2,
    P([
      [79, 184],
      [90, 182],
      [92, 194],
      [80, 196]
    ]),
    0.3
  );
  piece(
    g,
    blue2,
    P([
      [107, 168],
      [119, 169],
      [118, 180],
      [106, 179]
    ]),
    0.3
  );
  for (const [x, y, a] of [
    [79, 190, 0],
    [91, 188, 0],
    [85, 183, 1],
    [86, 195, 1],
    [107, 174, 0],
    [118, 174, 0],
    [112, 168.5, 1],
    [112, 179.5, 1]
  ])
    line(
      g,
      DARK,
      1.4,
      a
        ? [
            [x, y - 2.5],
            [x, y + 2.5]
          ]
        : [
            [x - 2.5, y],
            [x + 2.5, y]
          ]
    );
  // the shirt, arms straight out
  piece(
    g,
    red,
    U(
      round(
        [
          [75, 98],
          [125, 98],
          [129, 158],
          [71, 158]
        ],
        9
      ),
      C(80, 112, 50, 112, 13, 12),
      C(120, 112, 150, 112, 13, 12)
    )
  );
  piece(g, red2, C(42, 102, 42, 122, 3.5), 0.5);
  piece(g, red2, C(158, 102, 158, 122, 3.5), 0.5);
  ink(g, '#F4ECDC', U(E(100, 124, 2.6, 2.6), E(100, 138, 2.6, 2.6)));
  piece(
    g,
    straw,
    P([
      [113, 138],
      [123, 136],
      [124, 148],
      [114, 149]
    ]),
    0.3
  );
  for (const [x, y, a] of [
    [113, 143, 0],
    [124, 142, 0],
    [118, 136.5, 1],
    [119, 149, 1]
  ])
    line(
      g,
      DARK,
      1.4,
      a
        ? [
            [x, y - 2.5],
            [x, y + 2.5]
          ]
        : [
            [x - 2.5, y],
            [x + 2.5, y]
          ]
    );
  // a straw ruff, straw hair, the face
  piece(
    g,
    straw,
    P([
      [74, 92],
      [80, 106],
      [86, 98],
      [93, 109],
      [100, 99],
      [107, 109],
      [114, 98],
      [120, 106],
      [126, 92]
    ])
  );
  piece(
    g,
    straw2,
    P([
      [74, 52],
      [63, 58],
      [62, 62],
      [70, 65],
      [62, 70],
      [63, 74],
      [72, 76],
      [80, 60]
    ])
  );
  piece(
    g,
    straw2,
    P(
      mir([
        [74, 52],
        [63, 58],
        [62, 62],
        [70, 65],
        [62, 70],
        [63, 74],
        [72, 76],
        [80, 60]
      ])
    )
  );
  piece(g, sack, E(100, 70, 30, 28));
  eye(g, 87, 68, 5.4);
  eye(g, 113, 68, 5.4);
  cheek(g, 79, 79, 7, 5);
  cheek(g, 121, 79, 7, 5);
  piece(
    g,
    '#E2803E',
    S([
      [95, 73],
      [105, 73],
      [100, 82]
    ]),
    0.4
  );
  const sm = arc(100, 74, 14, 0.2 * PI, 0.8 * PI, 8);
  line(g, '#8A3D4C', 2, sm);
  for (const i of [2, 4, 6])
    line(g, '#8A3D4C', 1.5, [
      [sm[i][0], sm[i][1] - 2.6],
      [sm[i][0], sm[i][1] + 2.6]
    ]);
  // the hat, a little askew
  g.save();
  g.translate(100, 46);
  g.rotate(-0.1);
  piece(
    g,
    straw,
    U(
      E(0, 0, 45, 9),
      S([
        [-26, 4],
        [-22, -30],
        [22, -30],
        [26, 4]
      ])
    )
  );
  ink(
    g,
    red2,
    round(
      [
        [-22.5, -9],
        [22.5, -9],
        [23.5, -2],
        [-23.5, -2]
      ],
      2
    )
  );
  line(g, straw2, 1.6, [
    [-36, 2],
    [-20, 5]
  ]);
  line(g, straw2, 1.6, [
    [20, 5],
    [36, 2]
  ]);
  g.restore();
  g.restore();
}

// a little blackbird, round and dark with an orange beak. 0 sits, 1 flies with her wings up, 2 with her wings down
function drawVogel(g, f) {
  const b = '#4B3D3D',
    b2 = '#3A2E31',
    b3 = '#6B5852',
    o = '#E2803E',
    o2 = '#C96A2E';
  const face = (x, y) => {
    piece(g, b, E(x, y, 16, 15.5));
    piece(
      g,
      o,
      S([
        [x + 13, y - 4],
        [x + 26, y + 1],
        [x + 26, y + 1],
        [x + 13, y + 6]
      ]),
      0.6
    );
    ink(g, '#F0B354', E(x + 5, y - 2, 4.8, 5.4));
    eye(g, x + 5, y - 2, 3.7);
  };
  if (!f) {
    piece(g, o2, C(40, 66, 40, 74, 1.7));
    piece(g, o2, E(42, 76, 5, 2.2));
    piece(g, o, C(48, 66, 48, 74, 1.7));
    piece(g, o, E(50, 76, 5, 2.2));
    piece(
      g,
      b2,
      S([
        [30, 50],
        [9, 46],
        [9, 46],
        [14, 58],
        [28, 62]
      ])
    );
    piece(g, b, E(43, 54, 22, 17, -0.15));
    face(59, 38);
    piece(
      g,
      b3,
      S([
        [46, 49],
        [48, 61],
        [32, 64],
        [20, 56],
        [20, 56],
        [34, 47]
      ]),
      0.6
    );
    return;
  }
  const up = f === 1,
    y = up ? 3 : -2;
  g.save();
  g.translate(3, y);
  piece(
    g,
    b2,
    up
      ? S([
          [46, 46],
          [48, 12],
          [48, 12],
          [66, 24],
          [64, 46]
        ])
      : S([
          [46, 46],
          [50, 76],
          [50, 76],
          [66, 64],
          [64, 46]
        ])
  );
  piece(
    g,
    b2,
    S([
      [30, 42],
      [7, 36],
      [7, 36],
      [9, 50],
      [28, 50]
    ])
  );
  piece(g, b, E(46, 45, 22, 13.5, -0.08));
  face(66, 40);
  piece(
    g,
    b3,
    up
      ? S([
          [34, 46],
          [28, 10],
          [28, 10],
          [50, 20],
          [56, 46]
        ])
      : S([
          [34, 44],
          [34, 78],
          [34, 78],
          [52, 66],
          [56, 44]
        ]),
    0.8
  );
  g.restore();
}

// a carrot just pulled: the orange root points down and to the left, the green leaves stand up at the right
function drawWortel(g) {
  const o = '#E2803E',
    o2 = '#C96A2E',
    gr = '#7FB069',
    gr2 = '#5F9450';
  const leaf = (rot, l, col) => {
    g.save();
    g.translate(74, 46);
    g.rotate(rot);
    piece(
      g,
      col,
      S([
        [-5, 2],
        [-10, -l * 0.5],
        [-2, -l],
        [2, -l],
        [10, -l * 0.5],
        [5, 2]
      ])
    );
    g.restore();
  };
  leaf(-0.25, 34, gr2);
  leaf(1.3, 32, gr2);
  leaf(0.5, 38, gr);
  piece(g, o, C(66, 56, 25, 103, 16, 4));
  for (const [x, y, l] of [
    [60, 52, 9],
    [47, 64, 8],
    [44, 78, 6],
    [33, 86, 5]
  ])
    line(g, o2, 2, [
      [x, y],
      [x + l, y + l * 0.8]
    ]);
}

// a hen's egg
function drawEi(g) {
  piece(g, '#F0D6AC', U(E(30, 40, 17, 19), E(30, 33, 13, 20)));
  ink(g, '#FCF8F1', E(24, 27, 3.6, 6, 0.45));
}

// the picnic basket: wicker, a handle, a red checked cloth peeking out
function drawMand(g) {
  const w = '#C79A66',
    w2 = '#A87B4B',
    w3 = '#8D6A48',
    red = '#D8574F',
    cream = '#FCF8F1';
  piece(g, w3, strip(arc(75, 66, 40, PI, 2 * PI, 10), 4.5));
  piece(
    g,
    red,
    S([
      [66, 70],
      [72, 50],
      [92, 44],
      [112, 52],
      [118, 70]
    ])
  );
  piece(
    g,
    w,
    round(
      [
        [30, 66],
        [120, 66],
        [112, 116],
        [38, 116]
      ],
      12
    )
  );
  for (const y of [80, 92, 104])
    line(g, w2, 2, [
      [34 + (y - 66) * 0.16, y],
      [116 - (y - 66) * 0.16, y]
    ]);
  for (let r = 0; r < 4; r++)
    for (let x = 44 + (r % 2) * 9; x < 110; x += 18)
      line(g, w2, 2, [
        [x, 71 + r * 12],
        [x, 77 + r * 12]
      ]);
  piece(g, w2, C(30, 66, 120, 66, 5.5), 0.6);
  piece(
    g,
    red,
    S([
      [80, 60],
      [122, 60],
      [116, 82],
      [102, 94],
      [102, 94],
      [90, 80]
    ])
  );
  for (const [a, b] of [
    [
      [94, 62],
      [94, 80]
    ],
    [
      [104, 62],
      [104, 89]
    ],
    [
      [113, 63],
      [113, 77]
    ],
    [
      [87, 70],
      [118, 70]
    ],
    [
      [93, 79],
      [113, 79]
    ]
  ])
    line(g, cream, 1.6, [a, b]);
  for (const [a, b] of [
    [
      [84, 50],
      [84, 60]
    ],
    [
      [94, 47.5],
      [94, 60]
    ],
    [
      [104, 49],
      [104, 60]
    ],
    [
      [75, 54],
      [111, 54]
    ]
  ])
    line(g, cream, 1.6, [a, b]);
}

// a red apple with a leaf
/** a feather for the unicorn's wings: the owl's (brown, speckled), the gull's (white, a grey tip), the peacock's (green, with its eye) */
const featherOf = (vane, shaft, extra) => g => {
  piece(
    g,
    vane,
    S([
      [30, 8],
      [42, 26],
      [46, 56],
      [42, 86],
      [32, 108],
      [24, 86],
      [16, 58],
      [18, 28]
    ])
  );
  line(g, shaft, 2.6, [
    [31, 12],
    [31, 116]
  ]);
  for (let i = 0; i < 5; i++) {
    line(g, shaft, 1.2, [
      [31, 30 + i * 14],
      [42, 22 + i * 14]
    ]);
    line(g, shaft, 1.2, [
      [31, 30 + i * 14],
      [20, 22 + i * 14]
    ]);
  }
  if (extra) extra(g);
};
const drawVeerUil = featherOf('#B88B5C', '#7A5A3E', g => {
  for (const [x, y] of [
    [24, 40],
    [37, 52],
    [26, 70],
    [36, 86]
  ])
    ink(g, '#F1DDB4', E(x, y, 3.2, 2.4));
});
const drawVeerMeeuw = featherOf('#FBF7EE', '#B8BFC6', g => {
  ink(
    g,
    '#AEB6BE',
    S([
      [24, 86],
      [32, 108],
      [40, 86],
      [32, 92]
    ])
  );
});
const drawVeerPapegaai = featherOf('#E8505B', '#A83A44', g => {
  ink(
    g,
    '#F2C65C',
    S([
      [22, 60],
      [40, 60],
      [34, 84],
      [28, 84]
    ])
  );
  ink(
    g,
    '#5FA8D8',
    S([
      [24, 86],
      [38, 86],
      [32, 106]
    ])
  );
}); // the parrot's: red, a yellow band, a blue tip
/** the rainbow fruit from the rainbow island's tree: round, in bands of the rainbow, a leaf on top */
function drawRegenboog(g) {
  piece(g, '#7A5A3E', C(40, 22, 42, 10, 2.4));
  piece(
    g,
    '#7FB069',
    S([
      [42, 16],
      [52, 6],
      [64, 10],
      [64, 10],
      [54, 18]
    ])
  );
  const B = ['#E98F8F', '#F2B56B', '#F2D86B', '#9ED9A0', '#8FC3E0', '#BBA6EA'];
  g.save();
  piece(g, B[0], E(40, 50, 28, 28));
  if (g.colour) {
    g.beginPath();
    g.ellipse(40, 50, 26, 26, 0, 0, 6.283);
    g.clip();
    B.forEach((c, i) => {
      g.fillStyle = c;
      g.fillRect(10, 24 + i * 9, 60, 9.5);
    });
  }
  g.restore();
  ink(g, 'rgba(255,255,255,.55)', E(30, 38, 5, 8, 0.5));
}
/** a coin: round and golden, a lighter ring, a little star pressed in */
const BELPAD = 36;
/** the giant's bell (Oscar, 2026-12-01: hidden in the cave behind the waterfall; it wakes the sleeping giant): a little golden
 *  bell with a red bow, a clapper under its lip. Frame 0 hangs still, 1 and 2 swing one way and the other, ringing */
function drawBel(g, f) {
  // (the card is wider than the bell, so it can swing without being cut off: Oscar, 2026-12-01)
  const a = f === 1 ? -0.32 : f === 2 ? 0.32 : 0;
  g.save();
  g.translate(BELPAD, 0);
  g.translate(60, 26);
  g.rotate(a);
  g.translate(-60, -26);
  piece(g, '#C98F2A', E(60, 126, 10, 9)); // the clapper, peeping out under the lip
  piece(
    g,
    '#E0A93A',
    S([
      [60, 26],
      [80, 34],
      [88, 62],
      [92, 96],
      [106, 114],
      [60, 120],
      [14, 114],
      [28, 96],
      [32, 62],
      [40, 34]
    ])
  );
  piece(g, '#F2C65C', E(60, 114, 44, 7), 0.4); // the lip
  ink(g, '#FBE7A6', C(46, 50, 40, 94, 6)); // a shine down its side
  ink(g, '#C98F2A', C(30, 100, 90, 100, 2.2));
  piece(g, '#D9534F', E(44, 22, 15, 10), 0.6); // the bow
  piece(g, '#D9534F', E(76, 22, 15, 10), 0.6);
  piece(g, '#B8433F', E(60, 22, 8, 8), 0.5);
  g.restore();
}
/** the giant's red handkerchief with white dots, opened as a parachute over her: its four corners tied to strings that
 *  meet where she holds them (the bottom middle of the card). Frame 0 open, 1 puffed up wider (it breathes as she sways) */
function drawZakdoek(g, f) {
  const w = f === 1 ? 6 : 0,
    top = 18 - w * 0.5;
  for (const x0 of [24 - w, 70, 130, 176 + w])
    piece(g, '#9A7A5A', C(x0, 74, 100, 200, 1.8), 0.2); // (the strings stick out of the cloth: pieces, not ink)
  piece(g, '#F4ECDC', E(100, 202, 9, 7), 0.5); // the knot she holds
  piece(
    g,
    '#D9534F',
    S([
      [18 - w, 78],
      [24 - w, 46],
      [60, top + 2],
      [100, top - 4],
      [140, top + 2],
      [176 + w, 46],
      [182 + w, 78],
      [160, 70],
      [138, 80],
      [100, 70],
      [62, 80],
      [40, 70]
    ])
  );
  for (const [x, y, r] of [
    [52, 40, 6],
    [84, 28, 6],
    [118, 28, 6],
    [150, 40, 6],
    [68, 60, 5],
    [100, 50, 6],
    [134, 60, 5],
    [36, 62, 4],
    [166, 62, 4]
  ])
    ink(g, '#FBF5EA', E(x, y, r, r));
  ink(g, '#B8433F', C(40, 72, 160, 72, 3));
}
function drawMunt(g) {
  piece(g, '#E0A93A', E(32, 32, 26, 26));
  piece(g, '#F2C65C', E(32, 32, 21, 21), 0.3);
  ink(
    g,
    '#E0A93A',
    P([
      [32, 18],
      [36, 28],
      [46, 28],
      [38, 34],
      [41, 44],
      [32, 38],
      [23, 44],
      [26, 34],
      [18, 28],
      [28, 28]
    ])
  );
  ink(g, 'rgba(255,255,255,.55)', E(23, 22, 4, 6, 0.6));
}
/* ---------- what falls out of a tree when it is shaken (paper.js) ---------- */
/** a caterpillar hanging head down from its thread: 0 and 1 wriggle */
function drawRups(g, f) {
  const w = f ? 1 : -1;
  for (let i = 0; i < 6; i++) {
    const y = 14 + i * 13,
      x = 30 + Math.sin(i * 1.1) * 6 * w;
    piece(g, i % 2 ? '#8CC46E' : '#A6D486', E(x, y, 11, 9), 0.5);
    ink(g, 'rgba(255,255,255,.35)', E(x - 4, y - 3, 2.5, 2));
  }
  const hx = 30 + Math.sin(6 * 1.1) * 6 * w,
    hy = 100;
  line(g, '#5E8A4A', 2.2, [
    [hx - 5, hy + 8],
    [hx - 9, hy + 16]
  ]);
  line(g, '#5E8A4A', 2.2, [
    [hx + 5, hy + 8],
    [hx + 9, hy + 16]
  ]);
  piece(g, '#7FB862', E(hx, hy, 13, 12));
  eye(g, hx - 5, hy + 1, 3);
  eye(g, hx + 5, hy + 1, 3);
  cheek(g, hx, hy + 6, 4, 2.6);
}
/** a stripy sock, for no reason at all */
function drawSok(g) {
  piece(
    g,
    '#F6EFE2',
    round(
      [
        [22, 6],
        [52, 6],
        [52, 70],
        [74, 82],
        [76, 100],
        [48, 104],
        [22, 86]
      ],
      12
    )
  );
  for (const y of [18, 34, 50])
    piece(
      g,
      '#E98F8F',
      P([
        [22, y],
        [52, y],
        [52, y + 8],
        [22, y + 8]
      ]),
      0
    );
  piece(g, '#E98F8F', E(62, 96, 12, 8), 0);
  piece(
    g,
    '#E98F8F',
    P([
      [20, 4],
      [54, 4],
      [54, 12],
      [20, 12]
    ]),
    0.3
  );
}
/** a pinecone */
function drawDenappel(g) {
  piece(g, '#7A5A3E', E(30, 44, 18, 26));
  for (let r = 0; r < 5; r++)
    for (let c = 0; c < 3; c++)
      piece(g, r % 2 ? '#A77E54' : '#B88B5C', E(20 + c * 10 + (r % 2) * 5, 26 + r * 9, 6, 4.5), 0.3);
  line(g, '#5E4430', 3, [
    [30, 18],
    [30, 8]
  ]);
}
/** a birdwatcher who fell out of a tree: 0 tumbling, arms up; 1 sitting, dazed, little stars; 2 up again, waving */
function drawVogelaar(g, f) {
  const coat = '#7FA676',
    coat2 = '#5F8A5E',
    skin = '#F2C8A8',
    hat = '#B8925E',
    shorts = '#C9A36E',
    boots = '#6B4B33';
  const sit = f === 1,
    body = sit ? 118 : 96;
  if (sit) {
    piece(
      g,
      shorts,
      round(
        [
          [44, 148],
          [96, 148],
          [104, 170],
          [40, 170]
        ],
        8
      )
    );
    piece(g, boots, E(112, 172, 12, 8));
    piece(g, boots, E(30, 172, 12, 8));
  } else {
    for (const s of [-1, 1]) {
      piece(
        g,
        shorts,
        round(
          [
            [70 + s * 4, 140],
            [70 + s * 22, 140],
            [70 + s * (f ? 22 : 30), 172],
            [70 + s * (f ? 8 : 14), 172]
          ],
          6
        )
      );
      piece(g, boots, E(70 + s * (f ? 15 : 24), 178, 11, 7));
    }
  }
  piece(
    g,
    coat,
    round(
      [
        [42, body],
        [98, body],
        [104, body + 50],
        [36, body + 50]
      ],
      16
    )
  );
  if (f === 0) {
    line(g, coat2, 12, [
      [46, body + 8],
      [26, body - 30]
    ]);
    line(g, coat2, 12, [
      [94, body + 8],
      [114, body - 30]
    ]);
    piece(g, skin, E(24, body - 36, 8, 8));
    piece(g, skin, E(116, body - 36, 8, 8));
  } else if (f === 2) {
    line(g, coat2, 12, [
      [94, body + 8],
      [118, body - 24]
    ]);
    piece(g, skin, E(120, body - 30, 8, 8));
    line(g, coat2, 12, [
      [46, body + 10],
      [38, body + 44]
    ]);
  } else if (f !== 3) {
    line(g, coat2, 12, [
      [46, body + 10],
      [34, body + 40]
    ]);
    line(g, coat2, 12, [
      [94, body + 10],
      [106, body + 40]
    ]);
  }
  if (f !== 3) piece(
    g,
    '#33262E',
    round(
      [
        [56, body + 14],
        [84, body + 14],
        [84, body + 26],
        [56, body + 26]
      ],
      4
    )
  );
  // the binoculars on his chest (peeking: up at his eyes, below)
  if (f !== 3) {
    ink(g, '#8FB8C8', E(62, body + 20, 4, 4));
    ink(g, '#8FB8C8', E(78, body + 20, 4, 4));
  }
  const hy = body - 26;
  piece(g, skin, E(70, hy, 24, 24));
  eye(g, 61, hy + 2, f === 1 ? 2.6 : 3.6);
  eye(g, 79, hy + 2, f === 1 ? 2.6 : 3.6);
  cheek(g, 70, hy + 12, 6, 3.5);
  if (f === 0) ink(g, '#33262E', E(70, hy + 14, 5, 6));
  else
    line(g, '#33262E', 2.4, [
      [63, hy + 13],
      [70, hy + 16],
      [77, hy + 13]
    ]);
  piece(g, hat, U(E(70, hy - 16, 26, 7), E(70, hy - 22, 18, 12)));
  if (f === 3) {
    // peeking: the binoculars up at his eyes, a hand round each barrel (watcher.js: hiding on every island)
    line(g, coat2, 12, [
      [46, body + 8],
      [44, hy + 12]
    ]);
    line(g, coat2, 12, [
      [94, body + 8],
      [96, hy + 12]
    ]);
    piece(
      g,
      '#33262E',
      round(
        [
          [50, hy - 7],
          [90, hy - 7],
          [90, hy + 11],
          [50, hy + 11]
        ],
        6
      )
    );
    piece(g, '#4A3A42', E(60, hy + 2, 9, 9), 0.5);
    piece(g, '#4A3A42', E(80, hy + 2, 9, 9), 0.5);
    ink(g, '#8FB8C8', E(60, hy + 2, 6, 6));
    ink(g, '#8FB8C8', E(80, hy + 2, 6, 6));
    ink(g, '#FFFFFF', E(58, hy, 2, 2));
    ink(g, '#FFFFFF', E(78, hy, 2, 2));
    piece(g, skin, E(46, hy + 8, 8, 8));
    piece(g, skin, E(94, hy + 8, 8, 8));
  }
  if (f === 1)
    for (const [x, y] of [
      [40, hy - 38],
      [70, hy - 48],
      [100, hy - 38]
    ])
      piece(
        g,
        '#F2C65C',
        P([
          [x, y - 7],
          [x + 2, y - 2],
          [x + 7, y - 2],
          [x + 3, y + 2],
          [x + 5, y + 7],
          [x, y + 4],
          [x - 5, y + 7],
          [x - 3, y + 2],
          [x - 7, y - 2],
          [x - 2, y - 2]
        ]),
        0.3
      );
}
/** a hazelnut: 0 whole in its brown shell, 1 cracked open, the pale nut showing */
function drawNoot(g, f) {
  if (f === 1) {
    piece(
      g,
      '#8A5E3A',
      S([
        [8, 30],
        [10, 46],
        [22, 50],
        [22, 34]
      ])
    );
    piece(
      g,
      '#8A5E3A',
      S([
        [40, 30],
        [38, 46],
        [26, 50],
        [26, 34]
      ])
    );
    piece(g, '#F1DDB4', E(24, 30, 9, 11));
    ink(g, 'rgba(255,255,255,.5)', E(21, 26, 2.4, 3.6));
    return;
  }
  piece(g, '#9A6A40', E(24, 32, 15, 16));
  piece(
    g,
    '#C9A36E',
    S([
      [10, 22],
      [16, 12],
      [24, 8],
      [32, 12],
      [38, 22],
      [24, 20]
    ])
  );
  ink(g, 'rgba(255,255,255,.35)', E(18, 34, 3, 6, 0.3));
}
/** a bowl of hazelnuts, seen a little from above: a pale blue bowl, brown nuts heaped in it */
function drawSchaal(g) {
  for (const [x, y, r] of [
    [40, 40, 11],
    [58, 34, 12],
    [76, 38, 11],
    [94, 42, 10],
    [50, 50, 10],
    [68, 48, 11],
    [86, 52, 10]
  ]) {
    piece(g, '#9A6A40', E(x, y, r, r * 0.95));
    piece(g, '#C9A36E', E(x, y - r * 0.55, r * 0.75, r * 0.38), 0.3);
  }
  piece(
    g,
    '#9FC4C9',
    S([
      [16, 50],
      [114, 50],
      [108, 74],
      [92, 90],
      [38, 90],
      [22, 74]
    ])
  );
  piece(g, '#B8D6DA', E(65, 52, 50, 6), 0.2);
  ink(g, 'rgba(255,255,255,.5)', E(36, 66, 4, 9, 0.4));
}
/** a pear: yellow-green, round at the bottom, a short stalk and a leaf */
function drawPeer(g) {
  piece(g, '#7A5A3E', C(34, 14, 18, 10, 1.9));
  piece(
    g,
    '#7FB069',
    S([
      [36, 14],
      [44, 6],
      [54, 8],
      [54, 8],
      [46, 16]
    ])
  );
  piece(
    g,
    '#D8C45A',
    S([
      [34, 16],
      [40, 22],
      [44, 36],
      [52, 52],
      [50, 68],
      [34, 74],
      [18, 68],
      [16, 52],
      [24, 36],
      [28, 22]
    ])
  );
  ink(g, 'rgba(255,255,255,.45)', E(26, 50, 3.4, 7, 0.3));
}
function drawAppel(g) {
  piece(g, '#7A5A3E', C(32, 28, 35, 16, 1.9));
  piece(
    g,
    '#7FB069',
    S([
      [35, 22],
      [42, 10],
      [54, 12],
      [54, 12],
      [47, 23]
    ])
  );
  piece(g, '#D8574F', U(E(25, 41, 14, 17), E(39, 41, 14, 17)));
  ink(g, 'rgba(255,255,255,.45)', E(21, 34, 3.4, 6, 0.45));
}

/** canvas sizes (drawing units), how tall each card stands in the world (Anna is 1.2) and what each frame is */
/* a corn cob from the meadow's field (set-wei.js, farmbits.js): yellow kernels in rows, two green husk leaves folded back */
function drawMais(g) {
  const gr = '#8DB35E',
    gr2 = '#6F9A4A';
  g.save();
  g.translate(60, 64);
  g.rotate(-0.55);
  piece(g, gr2, S([[-6, 30], [-26, 10], [-22, -18], [-12, 4], [-2, 26]]));
  piece(g, '#E6B748', C(0, 26, 0, -38, 15, 11));
  for (let y = -34; y <= 22; y += 8)
    for (const x of [-8, 0, 8]) ink(g, '#F2CB5E', E(x, y + (x ? 3 : 0), 3.4, 3.2));
  piece(g, gr, S([[6, 30], [26, 12], [24, -14], [12, 6], [2, 26]]));
  piece(g, '#A7C46E', C(0, 30, 0, 44, 5, 3));
  g.restore();
}
/* a calf's milk bottle (set-wei.js, farmbits.js): white milk in a round glass, a pink teat on top */
/** 0 full, then a quarter less each, 4 empty: pale glass with the milk's white in it */
function drawMelkfles(g, f = 0) {
  piece(g, '#B9D9E2', U(C(50, 118, 50, 64, 28, 26), C(50, 60, 50, 46, 16, 14)));
  if (f < 4) {
    const top = [56, 76, 94, 112][f];
    ink(g, '#FFFDF6', q => {
      q.moveTo(27, top);
      q.lineTo(73, top);
      q.lineTo(73, 122);
      q.arc(50, 120, 23, 0, Math.PI);
      q.closePath();
    });
  }
  ink(g, 'rgba(255,255,255,.55)', C(36, 110, 36, 70, 3.5));
  for (const y of [74, 90, 106]) line(g, '#C8D6DE', 2, [[60, y], [70, y]]);
  piece(g, '#9ED9CF', C(50, 46, 50, 38, 19, 19), 0.6);
  piece(g, '#F4A6C4', C(50, 34, 50, 14, 10, 6), 0.6);
}

export const THINGS = {
  gieter: { w: 190, h: 154, draw: drawGieter, frames: 3, size: 0.56, does: ['empty', 'full', 'pour'] },
  vogelverschrikker: { w: 200, h: 260, draw: drawSchrik, frames: 3, size: 2, does: ['still', 'left', 'right'] },
  vogel: { w: 106, h: 88, draw: drawVogel, frames: 3, size: 0.34, does: ['sit', 'up', 'down'] },
  wortel: { w: 120, h: 120, draw: drawWortel, frames: 1, size: 0.4, does: ['carrot'] },
  mais: { w: 120, h: 128, draw: drawMais, frames: 1, size: 0.42, does: ['a corn cob'] },
  melkfles: { w: 100, h: 160, draw: drawMelkfles, frames: 5, size: 0.5, does: ["the calf's milk bottle"] },
  ei: { w: 60, h: 70, draw: drawEi, frames: 1, size: 0.2, does: ['egg'] },
  mand: { w: 150, h: 126, draw: drawMand, frames: 1, size: 0.45, does: ['basket'] },
  appel: {
    w: 128,
    h: 140,
    draw: g => {
      g.scale(2, 2);
      drawAppel(g);
    },
    frames: 1,
    size: 0.3,
    does: ['apple']
  },
  noot: { w: 48, h: 54, draw: drawNoot, frames: 2, size: 0.11, does: ['whole', 'cracked'] },
  schaal: { w: 130, h: 100, draw: drawSchaal, frames: 1, size: 0.26, does: ['a bowl of nuts'] },
  peer: {
    w: 140,
    h: 160,
    draw: g => {
      g.scale(2, 2);
      drawPeer(g);
    },
    frames: 1,
    size: 0.3,
    does: ['pear']
  },
  'veer-uil': { w: 62, h: 124, draw: drawVeerUil, frames: 1, size: 0.34, does: ['owl feather'] },
  'veer-meeuw': { w: 62, h: 124, draw: drawVeerMeeuw, frames: 1, size: 0.34, does: ['gull feather'] },
  'veer-papegaai': { w: 62, h: 124, draw: drawVeerPapegaai, frames: 1, size: 0.34, does: ['parrot feather'] },
  regenboog: { w: 80, h: 84, draw: drawRegenboog, frames: 1, size: 0.26, does: ['rainbow fruit'] },
  bel: { w: 120 + 2 * BELPAD, h: 142, draw: drawBel, frames: 3, size: 0.42, does: ['still', 'ding', 'dong'] },
  zakdoek: { w: 200, h: 214, draw: drawZakdoek, frames: 2, size: 1.5, does: ['open', 'puffed'] },
  munt: {
    w: 128,
    h: 128,
    draw: g => {
      g.scale(2, 2);
      drawMunt(g);
    },
    frames: 1,
    size: 0.42,
    does: ['coin']
  },
  rups: { w: 60, h: 122, draw: drawRups, frames: 2, size: 0.4, does: ['wriggle', 'wriggle'] },
  sok: { w: 90, h: 110, draw: drawSok, frames: 1, size: 0.22, does: ['sock'] },
  denappel: { w: 60, h: 78, draw: drawDenappel, frames: 1, size: 0.2, does: ['pinecone'] },
  // the lawn sprinkler from the garden shed (sprinkler.js): a coral foot with a coil of green hose on it, a yellow
  // stem, and the arm with a blue nozzle at each end, drawn at four points of its turn
  sproeier: {
    w: 200,
    h: 200,
    frames: 4,
    still: true,
    size: 0.5,
    does: ['arm across', 'a quarter on', 'arm end on', 'three quarters'],
    draw: (g, f) => {
      const a = (f * Math.PI) / 4,
        dx = Math.cos(a) * 78,
        dy = Math.sin(a) * 20,
        nozzle = s => piece(g, '#7FB8D8', E(100 + s * dx, 62 - s * dy, 13, 13));
      piece(g, '#E98F6C', E(100, 174, 70, 19));
      piece(g, '#7FA676', E(100, 164, 52, 13));
      piece(g, '#E98F6C', E(100, 163, 30, 6), 0);
      // (the nozzle at the back goes on before the stem, the one in front after it)
      nozzle(dy > 0 ? 1 : -1);
      piece(g, '#F2C65C', C(100, 162, 100, 66, 9));
      piece(g, '#F2C65C', C(100 - dx, 62 + dy, 100 + dx, 62 - dy, 8));
      piece(g, '#E0A93A', E(100, 62, 12, 12));
      nozzle(dy > 0 ? -1 : 1);
    }
  },
  // the village's soup pot (soup.js): a black pot on two logs over a fire. Two drawings, the flames and the steam a
  // little different in each; the soup itself and what floats in it are laid on the card by soup.js
  soeppan: {
    w: 220,
    h: 250,
    draw: (g, f) => {
      const d = f === 1 ? 1 : -1;
      // steam: two wisps over the pot's mouth
      piece(
        g,
        '#FCF8F1',
        S([
          [84 + d * 3, 70],
          [72 + d * 4, 52],
          [88 - d * 3, 34],
          [80 + d * 2, 14],
          [94 + d * 2, 30],
          [84 - d * 3, 50],
          [96 + d * 3, 68]
        ]),
        0.6
      );
      piece(
        g,
        '#FCF8F1',
        S([
          [120 - d * 3, 66],
          [128 - d * 4, 50],
          [116 + d * 3, 38],
          [124 - d * 2, 24],
          [134 - d * 2, 40],
          [126 + d * 3, 52],
          [134 - d * 3, 66]
        ]),
        0.6
      );
      // two logs crossed under it
      piece(g, '#7A5A3E', C(40, 226, 176, 238, 9));
      piece(g, '#8D6A48', C(44, 238, 180, 224, 9));
      // the pot: two ears, the round belly, the rim, and its mouth full of broth
      piece(g, '#33262E', U(E(38, 116, 13, 15), E(182, 116, 13, 15)));
      piece(
        g,
        '#4B3D3D',
        S([
          [44, 96],
          [30, 150],
          [56, 204],
          [110, 216],
          [164, 204],
          [190, 150],
          [176, 96]
        ])
      );
      ink(g, 'rgba(255,255,255,.10)', E(66, 150, 9, 34, 0.2));
      piece(g, '#33262E', E(110, 100, 70, 20), 0.6);
      piece(g, '#EFE3B8', E(110, 100, 59, 13.5), 0.4);
      // the fire: three tongues cut with straight edges, a yellow heart in each, licking up the belly
      for (const [x, h, lean] of [
        [66, 46 + d * 7, -6],
        [110, 60 - d * 8, 3],
        [154, 44 + d * 6, 7]
      ]) {
        piece(
          g,
          '#E2803E',
          P([
            [x - 19, 240],
            [x - 15, 240 - h * 0.45],
            [x - 8, 240 - h * 0.3],
            [x + lean * d * 0.6, 240 - h],
            [x + 9, 240 - h * 0.4],
            [x + 16, 240 - h * 0.55],
            [x + 19, 240]
          ])
        );
        piece(
          g,
          '#E6B748',
          P([
            [x - 9, 240],
            [x - 5, 240 - h * 0.3],
            [x + lean * d * 0.3, 240 - h * 0.6],
            [x + 6, 240 - h * 0.28],
            [x + 9, 240]
          ]),
          0.5
        );
      }
    },
    frames: 2,
    still: true,
    size: 1.15,
    does: ['fire a', 'fire b']
  },
  // a bowl of soup from the village's pot (soup.js), seen from the side: two wisps of steam over it
  soep: {
    w: 110,
    h: 96,
    draw: g => {
      line(g, '#F3EEE4', 5, [
        [42, 34],
        [36, 24],
        [44, 14],
        [40, 6]
      ]);
      line(g, '#F3EEE4', 5, [
        [66, 36],
        [72, 26],
        [64, 16],
        [68, 8]
      ]);
      piece(g, '#E59A4C', E(55, 48, 40, 9));
      piece(
        g,
        '#F6EFE0',
        S([
          [13, 48],
          [97, 48],
          [90, 70],
          [72, 86],
          [38, 86],
          [20, 70]
        ])
      );
      ink(
        g,
        '#8FB7CF',
        S([
          [17, 58],
          [93, 58],
          [91, 65],
          [19, 65]
        ])
      );
    },
    frames: 1,
    size: 0.38,
    does: ['a bowl of soup']
  },
  vogelaar: { w: 140, h: 196, draw: drawVogelaar, frames: 4, size: 1.15, does: ['tumble', 'dazed', 'wave', 'peek'] }
};
