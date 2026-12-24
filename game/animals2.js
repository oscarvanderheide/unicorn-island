// More animals of the paper world, for the meadow, the beach and the sea, the rainbow island and the castle, and a kite.
// Cut by the same scissors as animals.js (see STYLE.md): few round pieces of sugar paper on a white card, dot eyes,
// a pink cheek. All face right (the world flips them). The sheet is animals2.html.
import { E, S, C, U, P, piece, ink, line, eye } from './cut.js';

const DARK = '#33262E',
  PI = Math.PI,
  CREAM = '#F4ECDC',
  WHITE = '#FCF8F1';
/** legs forward, legs back (frames 1 and 2 of a simple walker) */
const step = f => (f === 1 ? 1 : f === 2 ? -1 : 0);
const arc = (x, y, r, a0, a1, n = 6) =>
  Array.from({ length: n + 1 }, (_, i) => [
    x + Math.cos(a0 + ((a1 - a0) * i) / n) * r,
    y + Math.sin(a0 + ((a1 - a0) * i) / n) * r
  ]);
/** a shut eye: a little arc hanging down */
const shut = (g, x, y, r = 4.6, col = DARK) => line(g, col, 2.2, arc(x, y - r * 0.5, r * 1.05, 0.2 * PI, 0.8 * PI));
const smile = (g, x, y, r = 5, col = '#8A3D4C', w = 2) => line(g, col, w, arc(x, y, r, 0.15 * PI, 0.85 * PI));
const cheek = (g, x, y, rx = 7, ry = 5, a = 0.4) => ink(g, `rgba(240,120,150,${a})`, E(x, y, rx, ry));
/** a bent strip of paper: capsules along a row of points */
const strip = (pts, r) => U(...pts.slice(1).map((q, i) => C(...pts[i], ...q, r)));
/** n round lumps on a circle */
const ring = (cx, cy, R, r, n, a0 = 0) =>
  Array.from({ length: n }, (_, i) =>
    E(cx + Math.cos(a0 + (i / n) * 2 * PI) * R, cy + Math.sin(a0 + (i / n) * 2 * PI) * R, r, r)
  );
/** draw something turned by `a` about (x, y) */
const rot = (g, x, y, a, fn) => {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  fn();
  g.restore();
};

/* ---------------- the meadow ---------------- */

// the sheep: a cloud of cream wool lumps, a dark face and legs (the sheep of the test island, cut from paper).
// 0 stands, 1-2 walk, 3 is puffed up enormous and round (only her feet and her surprised face stick out), 4 is just shorn: small and pink, three tufts left
const SHEEP = {
  wool: '#F4ECDC',
  wool2: '#E2D6C1',
  face: '#4B3D3D',
  face2: '#3A2E31',
  skin: '#F6CFC8',
  skin2: '#E3A9A4'
};
/** the dark face under a cap of wool. look: '' | 'wide' (surprised) | 'glad' (a big smile and a blush); ear: 0 hanging to 1 flying */
function sheepHead(g, x, y, s = 1, look = '', ear = 0) {
  const k = SHEEP,
    wide = look === 'wide',
    glad = look === 'glad';
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  rot(g, -8, -13, 0.3 + ear * 0.7, () => piece(g, k.face2, E(-9 - ear * 3, 0, 11 + ear * 3, 5.5)));
  piece(g, k.face, E(0, 0, 19, 23, -0.4));
  piece(g, k.wool, U(E(-9, -19, 11, 10), E(4, -21, 10, 9), E(-3, -26, 9, 8)));
  rot(g, -11, -7, -0.45 + ear * 1.4, () => piece(g, k.face, E(-9 - ear * 3, 0, 11 + ear * 3, 6), 0.6));
  if (look === 'sleep') line(g, CREAM, 2.2, arc(4.5, -7, 6, 0.15 * PI, 0.85 * PI));
  else {
    ink(g, WHITE, E(4.5, -3.5, wide ? 8.4 : 6.2, wide ? 9.4 : 6.8));
    eye(g, wide ? 5.5 : 5, -3.5, 4.2);
  }
  ink(g, `rgba(246,140,165,${glad ? 0.8 : 0.5})`, E(-4, 9, glad ? 7.5 : 6, glad ? 5.5 : 4.5));
  ink(g, '#E9A0AE', E(11.5, 15, 3, 2.3, -0.4));
  if (wide) ink(g, CREAM, E(5, 17, 2.4, 2.8));
  else line(g, CREAM, 1.8, arc(4.5, 14.5, glad ? 5.5 : 4.2, 0.2 * PI, 0.9 * PI));
  g.restore();
}
function drawSchaap(g, f) {
  const k = SHEEP,
    sw = step(f) * 4;
  const leg = (x, s, col, y0) => piece(g, col, C(x, y0, x + s, 173, 4.8));
  if (f === 3) {
    for (const x of [82, 124]) leg(x, 0, k.face2, 160);
    piece(g, k.wool2, U(E(100, 107, 54, 52), ...ring(100, 107, 48, 18, 13)));
    for (const x of [70, 112]) leg(x, 0, k.face, 160);
    piece(g, k.wool, U(E(98, 104, 54, 52), ...ring(98, 104, 48, 18, 13, 0.2)));
    for (const [x, y, r] of [
      [70, 80, 15],
      [100, 68, 16],
      [128, 86, 15],
      [84, 110, 16],
      [118, 122, 15],
      [58, 116, 13],
      [98, 142, 14]
    ])
      piece(g, k.wool, E(x, y, r, r), 0.5);
    sheepHead(g, 164, 112, 1, 'wide', 0.75);
    return;
  }
  if (f === 4) {
    // lower and smaller: short thin legs under a little pink body, her head as big as ever
    const thin = (x, col) => piece(g, col, C(x, 150, x, 173.8, 4));
    thin(80, k.face2);
    thin(120, k.face2);
    piece(g, k.wool, U(E(54, 136, 8, 8), E(49, 142, 6, 6)));
    piece(g, k.skin, E(92, 144, 36, 20));
    for (const [x, y] of [
      [72, 139],
      [86, 150],
      [102, 140],
      [112, 151]
    ])
      line(g, k.skin2, 1.8, [
        [x - 5, y - 2],
        [x, y + 1],
        [x + 5, y - 2]
      ]);
    thin(70, k.face);
    thin(110, k.face);
    piece(g, k.wool, U(E(84, 124, 7.5, 6.5), E(93, 122, 6.5, 6)), 0.6);
    sheepHead(g, 144, 128, 1, 'glad', 0);
    return;
  }
  const lumps = [
    [62, 128, 20],
    [80, 114, 22],
    [102, 110, 22],
    [122, 120, 20],
    [124, 138, 17],
    [102, 142, 20],
    [80, 142, 20],
    [60, 140, 17]
  ];
  // 5 lying asleep, 6 lying with her head up
  const lie = f > 4;
  g.save();
  if (lie) g.translate(0, 12);
  else {
    leg(80, sw, k.face2, 150);
    leg(126, -sw, k.face2, 150);
  }
  piece(g, k.wool2, U(...lumps.map(([x, y, r]) => E(x + 2, y + 4, r, r))));
  if (!lie) {
    leg(66, -sw, k.face, 150);
    leg(112, sw, k.face, 150);
  }
  piece(g, k.wool, U(...lumps.map(([x, y, r]) => E(x, y, r, r)), E(92, 128, 26, 26)));
  for (const [x, y, r] of [
    [74, 126, 13],
    [96, 118, 14],
    [114, 132, 12],
    [88, 142, 12]
  ])
    piece(g, k.wool, E(x, y, r, r), 0.5);
  if (lie) for (const x of [64, 116]) piece(g, k.face, C(x, 159, x + 24, 161, 5.5, 4.5));
  sheepHead(g, 146, f === 5 ? 136 : 118, 1, f === 5 ? 'sleep' : '', 0);
  g.restore();
}

// the lamb: a small cloud on long legs, a big head. 0 stands, 1-2 walk, 3 is in the middle of a leap: all four legs out, ears flying
function drawLam(g, f) {
  const k = SHEEP,
    sw = step(f) * 4,
    leap = f === 3,
    // 4 lying asleep, 5 lying with its head up
    lie = f > 3;
  const lumps = [
    [52, 100, 14],
    [64, 90, 15],
    [80, 88, 15],
    [92, 98, 14],
    [80, 108, 14],
    [62, 108, 14]
  ];
  const leg = (x1, y1, x2, y2, col) => piece(g, col, C(x1, y1, x2, y2, 4.2, 3.8));
  g.save();
  g.translate(0, lie ? 24 : 10);
  if (leap) {
    g.translate(72, 100);
    g.rotate(-0.22);
    g.translate(-72, -128);
  }
  if (leap) {
    leg(60, 106, 34, 120, k.face2);
    leg(88, 108, 110, 124, k.face2);
  } else if (!lie) {
    leg(62, 108, 62 + sw, 133, k.face2);
    leg(90, 108, 90 - sw, 133, k.face2);
  }
  piece(g, k.wool, leap ? E(40, 90, 7, 7) : E(41, 97, 7, 7));
  piece(g, k.wool2, U(...lumps.map(([x, y, r]) => E(x + 1.5, y + 3, r, r))));
  if (leap) {
    leg(54, 104, 22, 104, k.face);
    leg(90, 106, 120, 112, k.face);
  } else if (!lie) {
    leg(54, 108, 54 - sw, 134, k.face);
    leg(82, 108, 82 + sw, 134, k.face);
  }
  piece(g, k.wool, U(...lumps.map(([x, y, r]) => E(x, y, r, r)), E(72, 99, 17, 15)));
  for (const [x, y, r] of [
    [62, 98, 9],
    [78, 94, 10],
    [74, 108, 9]
  ])
    piece(g, k.wool, E(x, y, r, r), 0.5);
  if (lie) for (const x of [48, 84]) leg(x, 118, x + 18, 119, k.face);
  sheepHead(g, 108, f === 4 ? 95 : 80, 0.8, leap ? 'glad' : f === 4 ? 'sleep' : '', leap ? 1 : 0);
  g.restore();
}

// the bumblebee: a round yellow ball with two brown stripes and little pale wings. 0 wings up, 1 wings down
function drawBij(g, f) {
  const y = '#F2CF5B',
    br = '#6B4A35',
    w = '#EEF4F1',
    w2 = '#D6E4E2';
  if (!f) {
    piece(g, w2, E(37, 30, 8, 14, -0.45));
    piece(g, w, E(52, 28, 9, 15, 0.2));
  } else piece(g, w2, E(27, 42, 15, 7.5, 0.35));
  piece(g, br, U(C(56, 42, 57, 28, 1.3), E(57, 26, 2.8, 2.8), C(61, 43, 67, 31, 1.3), E(68, 29, 2.8, 2.8)));
  piece(g, y, E(46, 56, 24, 20));
  ink(g, br, E(38, 56, 4.5, 18.5));
  ink(g, br, E(27, 56, 4, 11.5));
  if (f) piece(g, w, E(35, 50, 16, 8, 0.45), 0.6);
  eye(g, 59, 52, 3.8);
  cheek(g, 56, 61, 4.5, 3);
  smile(g, 64, 59, 2.8, '#8A3D4C', 1.6);
}

// the river otter, floating on her back, drawn from the waterline up: tail tip and hind feet at the left, a shell on her cream tummy, her head at the right.
// 0 floats, 1 taps the shell with a pebble, 2 has dived: only her tail and feet show
function drawOtter(g, f) {
  const b = '#8D6A48',
    b2 = '#7A5A3E',
    shell = '#F8DDE4',
    sh2 = '#E9A0AE',
    W = 98;
  if (f === 2) {
    piece(g, b2, E(80, 58, 8, 13, -0.5));
    piece(g, b2, E(132, 62, 8, 13, 0.55));
    piece(g, b2, C(104, 70, 114, 30, 10, 5.5));
    piece(
      g,
      b,
      S([
        [64, W],
        [64, W],
        [66, 74],
        [92, 58],
        [122, 60],
        [142, 78],
        [144, W],
        [144, W]
      ])
    );
    ink(g, '#C79A66', U(E(79, 55, 3, 5, -0.5), E(133, 59, 3, 5, 0.55)));
    return;
  }
  piece(g, b2, C(36, 90, 20, 74, 7, 5));
  piece(g, b2, E(54, 70, 7.5, 11, -0.3));
  piece(g, b2, E(68, 67, 7.5, 11, 0.25));
  ink(g, '#C79A66', U(E(54, 68, 3, 4.5, -0.3), E(68, 65, 3, 4.5, 0.25)));
  piece(g, b2, E(141, 54, 6, 6));
  piece(
    g,
    b,
    U(
      S([
        [42, W],
        [42, W],
        [46, 76],
        [80, 66],
        [124, 66],
        [150, 80],
        [182, 86],
        [182, W],
        [182, W]
      ]),
      E(158, 70, 25, 23)
    )
  );
  piece(
    g,
    CREAM,
    S([
      [62, 80],
      [72, 69],
      [104, 67],
      [130, 72],
      [128, 80],
      [96, 82]
    ]),
    0.4
  );
  piece(g, CREAM, E(172, 79, 12, 9), 0.4);
  piece(g, '#4B3D3D', E(182, 73, 4.2, 3.6), 0.4);
  eye(g, 163, 65, 4.8);
  cheek(g, 155, 79, 6.5, 4.5);
  smile(g, 173, 82, 4);
  // the shell on her tummy, a paw at each side
  piece(
    g,
    shell,
    S([
      [94, 68],
      [90, 54],
      [104, 45],
      [118, 54],
      [114, 68],
      [104, 70]
    ])
  );
  for (const x of [97, 104, 111])
    line(g, sh2, 1.4, [
      [104, 66],
      [x + (x - 104) * 0.5, 52]
    ]);
  piece(g, b, C(84, 73, 95, 64, 5.5, 5));
  if (f === 1) {
    piece(g, '#A39A92', E(121, 40, 7.5, 6.5));
    piece(g, b, C(127, 73, 122, 48, 5.5, 5));
  } else piece(g, b, C(127, 73, 114, 64, 5.5, 5));
}

/* ---------------- the beach and the sea ---------------- */

// the crab, looking at us: a red-orange shell, mitten claws, eyes on stalks.
// 0 claws up, 1 left claw high and right low, 2 right claw high and left low (a dance), 3 dug into the sand: eyes and claw tips above a little mound
function drawKrab(g, f, claws = null, look = 0) {
  const r = '#E2683E',
    r2 = '#C9532E',
    sand = '#EBD9B4',
    sand2 = '#D6BF92',
    G = 128;
  // everything on the right half is drawn once and mirrored for the left
  const side = (s, fn) => {
    g.save();
    g.translate(90, 0);
    g.scale(s, 1);
    fn();
    g.restore();
  };
  const pincer = () => piece(g, r, U(E(-2, 6, 12, 9), E(4, -6, 9, 14, 0.2), E(-10, -5, 5.5, 10, -0.4)));
  g.save();
  g.translate(6, 0);
  if (f === 3) {
    for (const s of [-1, 1])
      side(s, () => {
        rot(g, 42, 110, 0.35, pincer);
        piece(g, r2, C(13, 104, 14, 84, 3));
        piece(g, r, E(14, 80, 8, 8.5));
      });
    eye(g, 76, 80, 4.6);
    eye(g, 104, 80, 4.6);
    piece(
      g,
      sand,
      S([
        [32, G],
        [32, G],
        [42, 108],
        [72, 98],
        [108, 98],
        [138, 108],
        [148, G],
        [148, G]
      ])
    );
    ink(
      g,
      sand2,
      U(E(60, 114, 2, 1.6), E(84, 108, 2, 1.6), E(106, 116, 2, 1.6), E(124, 118, 2, 1.6), E(74, 121, 2, 1.6))
    );
    g.restore();
    return;
  }
  /** the claw on an arm: 0 low, 1 up, 2 high */
  const claw = up => {
    // (3 stretched out ahead, pointing; 4 down on what it stands on)
    const ex = [62, 54, 48, 64, 58][up],
      ey = [84, 64, 46, 72, 108][up];
    piece(g, r2, C(36, 90, ex - 2, ey + (up === 3 ? 3 : up === 4 ? -4 : 8), 5.5, 5));
    rot(g, ex + 2, ey - (up === 3 ? 2 : up === 4 ? -4 : 6), [0.6, 0.2, -0.1, 1.45, 2.5][up], pincer);
  };
  g.save();
  g.translate(90, 100);
  g.rotate(f === 1 ? -0.07 : f === 2 ? 0.07 : 0);
  g.translate(-90, -100);
  for (const s of [-1, 1])
    side(s, () => {
      for (const [x1, y1, x2, y2] of [
        [28, 106, 44, 122],
        [34, 100, 56, 114],
        [38, 94, 62, 102]
      ])
        piece(g, r2, C(x1, y1, x2, y2, 4, 2.8));
    });
  side(1, () => claw(claws ? claws[0] : f === 1 ? 0 : f === 2 ? 2 : 1));
  side(-1, () => claw(claws ? claws[1] : f === 1 ? 2 : f === 2 ? 0 : 1));
  for (const s of [-1, 1])
    side(s, () => {
      piece(g, r2, C(12, 80, 14, 62, 3));
      piece(g, r, E(14, 58, 8, 8.5));
    });
  piece(g, r, E(90, 98, 42, 26));
  eye(g, 76 + look, 58 + Math.abs(look) * 0.4, 4.6);
  eye(g, 104 + look, 58 + Math.abs(look) * 0.4, 4.6);
  cheek(g, 66, 100, 7, 5, 0.5);
  cheek(g, 114, 100, 7, 5, 0.5);
  smile(g, 90, 98, 9, '#7A2E2A');
  g.restore();
  g.restore();
}

// the little crab that is captain of the turtle (critters2.js): the same crab with a folded paper hat. 0 dug in, 1-2 scuttles,
// 3 points ahead, 4-5 knocks on the shell it stands on, 6 both claws up: there it is
function drawKapiteinkrab(g, f) {
  drawKrab(g, f === 0 ? 3 : f < 3 ? f : 0, [null, null, null, [3, 0], [2, 0], [4, 0], [2, 2]][f], f === 5 ? 3 : 0);
  const y = f === 0 ? 65 : 41;
  g.save();
  g.translate(96, y);
  g.rotate(f === 5 ? 0.12 : 0);
  piece(
    g,
    '#FCF8F1',
    P([
      [-20, 2],
      [0, -27],
      [20, 2]
    ]),
    0.8
  );
  piece(
    g,
    '#7CB3D9',
    P([
      [-29, 5],
      [-24, -9],
      [0, -4],
      [24, -9],
      [29, 5],
      [0, 9]
    ]),
    0.8
  );
  ink(g, '#F2C65C', E(0, -14, 4.2, 4.2));
  g.restore();
}

// the seagull: white, a grey wing with a dark tip, an orange beak and feet. 0 stands, 1 flies with her wings up, 2 with her wings down, 3 stands with a little fish in her beak
function drawMeeuw(g, f) {
  const w = WHITE,
    gr = '#AEBBC6',
    gr2 = '#93A2AE',
    tip = '#4B3D3D',
    o = '#E2803E',
    o2 = '#C96A2E';
  const face = (x, y, fish) => {
    if (fish) {
      piece(
        g,
        '#8FB8D0',
        U(
          E(x + 27, y + 5, 5.5, 13, 0.12),
          P([
            [x + 25, y + 14],
            [x + 19, y + 27],
            [x + 31, y + 27]
          ])
        )
      );
      ink(g, DARK, E(x + 28, y - 3, 1.4, 1.4));
    }
    piece(
      g,
      o,
      S([
        [x + 12, y - 5],
        [x + 32, y + 1],
        [x + 33, y + 4],
        [x + 12, y + 8]
      ]),
      0.6
    );
    eye(g, x + 5, y - 3, 4.2);
    cheek(g, x + 1, y + 8, 5.5, 4);
  };
  if (f === 0 || f === 3) {
    piece(g, o2, C(84, 112, 84, 130, 2.2));
    piece(g, o2, E(88, 133, 8, 3));
    piece(g, o, C(96, 112, 96, 130, 2.2));
    piece(g, o, E(100, 133, 8, 3));
    piece(
      g,
      tip,
      S([
        [44, 90],
        [14, 92],
        [14, 92],
        [20, 104],
        [46, 104]
      ])
    );
    piece(g, w, U(E(82, 94, 40, 23, -0.1), C(104, 86, 116, 60, 16, 17)));
    piece(
      g,
      gr,
      S([
        [100, 86],
        [94, 104],
        [62, 110],
        [30, 100],
        [30, 100],
        [62, 84]
      ]),
      0.7
    );
    face(116, 58, f === 3);
    return;
  }
  const up = f === 1;
  g.save();
  g.translate(0, up ? 4 : -3);
  piece(
    g,
    gr2,
    up
      ? S([
          [76, 72],
          [86, 20],
          [86, 20],
          [108, 42],
          [106, 72]
        ])
      : S([
          [76, 76],
          [88, 126],
          [88, 126],
          [106, 106],
          [106, 76]
        ])
  );
  piece(
    g,
    w,
    S([
      [52, 70],
      [16, 66],
      [16, 66],
      [20, 82],
      [50, 84]
    ])
  );
  piece(g, o2, E(58, 89, 8, 3.2));
  piece(g, w, U(E(84, 76, 38, 16, -0.05), E(126, 68, 17, 16)));
  piece(
    g,
    gr,
    up
      ? S([
          [60, 76],
          [50, 22],
          [50, 22],
          [84, 40],
          [96, 76]
        ])
      : S([
          [60, 74],
          [58, 126],
          [58, 126],
          [86, 108],
          [96, 74]
        ]),
    0.8
  );
  piece(
    g,
    tip,
    up
      ? S([
          [51, 42],
          [50, 22],
          [50, 22],
          [68, 32],
          [60, 40]
        ])
      : S([
          [58, 106],
          [58, 126],
          [58, 126],
          [74, 114],
          [66, 106]
        ]),
    0.4
  );
  face(126, 68, false);
  g.restore();
}

// the gull of the fishing jetty (steiger.js), the same bird with a face for getting away with it. 0-3 as above; 4 stands with a
// fish's tail sticking out of its beak; 5 looks the other way, all innocence, the tail still out; 6 the same, but its eye comes
// back to see whether you still look; 7-8 the tail goes in; 9 it is down (a lump in its neck, eyes shut); 10-11 on tiptoe, low;
// 12 caught: it looks straight at you; 13 looks the other way with nothing in its beak; 14-15 flies with
// the tail out, 16-17 with the whole fish
const GULL = {
  body: WHITE,
  wing: '#AEBBC6',
  tip: '#4B3D3D',
  beak: '#E2803E',
  leg2: '#C96A2E',
  fish: '#7FA9CC',
  fish2: '#5F8BB3'
};
/** the tail end of a fish out of the beak: `out` 1 all of it, 0 only the fin's points */
function gullTail(g, out) {
  const x = 12 + out * 22;
  if (out > 0.4) piece(g, GULL.fish, C(16, 3, x + 6, 6, 7, 5));
  piece(
    g,
    GULL.fish,
    P([
      [x + 2, 6],
      [x + 22, -11],
      [x + 18, 6],
      [x + 24, 22]
    ])
  );
  for (const s of [-1, 1])
    line(g, GULL.fish2, 1.8, [
      [x + 9, 6 + s * 2],
      [x + 17, 5 + s * 9]
    ]);
}
/** the fish in the fisherwoman's pail: all that shows is its tail, up in the air */
function drawEmmervis(g) {
  piece(
    g,
    GULL.fish,
    U(
      C(28, 56, 28, 30, 8, 5),
      P([
        [28, 36],
        [10, 11],
        [28, 17],
        [46, 11]
      ])
    )
  );
  for (const s of [-1, 1])
    line(g, GULL.fish2, 1.8, [
      [28 + s * 3, 27],
      [28 + s * 9, 18]
    ]);
}
/** its head at (x, y): dir -1 looks back over its shoulder, up: tilted (radians), tail: gullTail's `out`, eyes: '' | 'peek' | 'shut' */
function gullHead(g, x, y, { dir = 1, up = 0, tail = null, eyes = '', gape = 0 } = {}) {
  g.save();
  g.translate(x, y);
  g.scale(dir, 1);
  g.rotate(-up);
  if (gape)
    piece(
      g,
      GULL.leg2,
      S([
        [10, 4],
        [29, 9 + gape],
        [27, 12 + gape],
        [9, 12]
      ]),
      0.6
    );
  if (tail != null) gullTail(g, tail);
  piece(
    g,
    GULL.beak,
    S([
      [12, -5],
      [32, 1],
      [33, 4],
      [12, 8]
    ]),
    0.6
  );
  if (eyes === 'shut') shut(g, 4, -3, 5.4);
  else {
    ink(g, WHITE, E(4, -4, 7.6, 8.2));
    line(g, 'rgba(75,61,61,.35)', 1.2, arc(4, -4, 7.6, 0, 2 * PI, 16));
    if (eyes === 'peek') eye(g, 0, -1.5, 4.4);
    else if (eyes === 'up') eye(g, 6.5, -7, 4.4);
    else eye(g, 6, -3, 4.4);
  }
  cheek(g, -1, 9, 5.5, 4);
  g.restore();
}
/** the lifeguard's whistle, held in the beak by its end (origin: the middle of the head) */
function beakWhistle(g) {
  piece(
    g,
    '#F2C65C',
    U(
      E(38, 6, 9.5, 9),
      P([
        [20, -3],
        [38, -3],
        [38, 5],
        [20, 5]
      ])
    )
  );
  ink(g, '#C99B2E', E(38, 6, 3.4, 3.4));
}
// the gull of the bay (critters2.js) with the lifeguard's whistle: 0-3 as the gull above; 4 stands with it in its beak, 5-6 blows
// it, cheeks out; 7-8 flies with it
function drawBaaimeeuw(g, f) {
  if (f < 4) return drawMeeuw(g, f);
  const k = GULL;
  if (f > 6) {
    const up = f === 7;
    drawMeeuw(g, up ? 1 : 2);
    g.save();
    g.translate(126, 68 + (up ? 4 : -3));
    beakWhistle(g);
    piece(
      g,
      k.beak,
      S([
        [12, -5],
        [29, 0],
        [30, 4],
        [12, 8]
      ]),
      0.6
    );
    g.restore();
    return;
  }
  const blow = f > 4,
    hy = blow ? 52 : 58;
  for (const x of [84, 96]) {
    piece(g, x < 90 ? k.leg2 : k.beak, C(x, 112, x, 130, 2.2));
    piece(g, x < 90 ? k.leg2 : k.beak, E(x + 4, 133, 8, 3));
  }
  piece(
    g,
    k.tip,
    S([
      [44, 90],
      [14, 92],
      [14, 92],
      [20, 104],
      [46, 104]
    ])
  );
  piece(g, k.body, U(E(82, 94, 40, blow ? 26 : 23, -0.1), C(104, 86, 116, hy + 2, 16, 17)));
  piece(
    g,
    k.wing,
    S([
      [100, 86],
      [94, 104],
      [62, 110],
      [30, 100],
      [30, 100],
      [62, 84]
    ]),
    0.7
  );
  g.save();
  g.translate(116, hy);
  if (f === 6) g.rotate(-0.12);
  beakWhistle(g);
  if (blow) piece(g, k.body, U(E(0, 0, 17, 17), E(7, 9, 13, 11)));
  piece(
    g,
    k.beak,
    S([
      [12, -5],
      [29, 0],
      [30, 4],
      [12, 8]
    ]),
    0.6
  );
  if (blow) {
    shut(g, 4, -5, 5.4);
    cheek(g, 6, 10, 8, 6, 0.55);
    for (const [a, r] of f === 5
      ? [
          [-0.5, 1],
          [0.1, 1]
        ]
      : [
          [-0.8, 1.15],
          [-0.2, 1.15],
          [0.35, 1.15]
        ])
      line(g, WHITE, 3, [
        [38 + Math.cos(a) * 14 * r, 6 + Math.sin(a) * 14 * r],
        [38 + Math.cos(a) * 21 * r, 6 + Math.sin(a) * 21 * r]
      ]);
  } else {
    eye(g, 5, -5, 4.2);
    cheek(g, 1, 6, 5.5, 4);
  }
  g.restore();
}
function drawSteigermeeuw(g, f) {
  if (f < 4) return drawMeeuw(g, f);
  if (f > 13) {
    const up = f % 2 === 0,
      y = 68 + (up ? 4 : -3);
    drawMeeuw(g, up ? 1 : 2);
    g.save();
    g.translate(126, y);
    if (f < 16) gullTail(g, 0.7);
    else
      piece(
        g,
        GULL.fish,
        U(
          E(27, 9, 7, 16, 0.12),
          P([
            [25, 20],
            [17, 36],
            [32, 36]
          ])
        )
      );
    piece(
      g,
      GULL.beak,
      S([
        [12, -5],
        [32, 1],
        [33, 4],
        [12, 8]
      ]),
      0.6
    );
    g.restore();
    return;
  }
  const k = GULL,
    creep = f === 10 || f === 11,
    away = f === 5 || f === 6 || f === 13,
    low = creep ? 9 : f === 12 ? 4 : 0;
  // the legs: straight, or on tiptoe, wide and closed
  const legs =
    f === 10
      ? [
          [74, 70, 4],
          [104, 112, 4]
        ]
      : f === 11
        ? [
            [86, 88, 4],
            [95, 95, 4]
          ]
        : [
            [84, 84, 0],
            [96, 96, 0]
          ];
  legs.forEach(([a, b, t], i) => {
    const c = i ? k.beak : k.leg2;
    piece(g, c, C(84 + i * 12, 112 + low * 0.5, b, 130 - t, 2.2));
    if (t) piece(g, c, E(b + 4, 133, 5.5, 3));
    else piece(g, c, E(b + 4, 133, 8, 3));
  });
  g.save();
  g.translate(0, low);
  if (creep) {
    g.translate(82, 94);
    g.rotate(0.1);
    g.translate(-82, -94);
  }
  piece(
    g,
    k.tip,
    S([
      [44, 90],
      [14, 92],
      [14, 92],
      [20, 104],
      [46, 104]
    ])
  );
  const [hx, hy] = away
    ? [110, 44]
    : f === 7
      ? [118, 48]
      : f === 8
        ? [116, 44]
        : f === 9
          ? [117, 56]
          : creep
            ? [130, 74]
            : f === 12
              ? [116, 54]
              : [116, 58];
  piece(
    g,
    k.body,
    U(E(82, 94, 40, 23, -0.1), C(104, 86, hx, hy, 16, 17), f === 9 ? E(120, 80, 13, 11) : E(104, 86, 16, 16))
  );
  piece(
    g,
    k.wing,
    S([
      [100, 86],
      [94, 104],
      [62, 110],
      [30, 100],
      [30, 100],
      [62, 84]
    ]),
    0.7
  );
  if (away) gullHead(g, hx, hy, { dir: -1, up: 0.32, tail: f === 13 ? null : 1, eyes: f === 6 ? 'peek' : 'up' });
  else if (f === 12) {
    // straight at you
    for (const s of [-1, 1]) {
      ink(g, WHITE, E(hx + s * 8.5, hy - 4, 8, 9));
      line(g, 'rgba(75,61,61,.45)', 1.3, arc(hx + s * 8.5, hy - 4, 8.3, 0, 2 * PI, 16));
      eye(g, hx + s * 8, hy - 3.5, 4.6);
    }
    piece(
      g,
      k.beak,
      S([
        [hx - 7, hy + 5],
        [hx, hy + 2],
        [hx + 7, hy + 5],
        [hx, hy + 17]
      ]),
      0.6
    );
  } else
    gullHead(
      g,
      hx,
      hy,
      f === 4
        ? { tail: 1 }
        : f === 7
          ? { up: 0.45, tail: 0.55, gape: 3 }
          : f === 8
            ? { up: 0.75, tail: 0, gape: 1 }
            : f === 9
              ? { up: 0.1, eyes: 'shut' }
              : { up: 0.02 }
    );
  g.restore();
}

// the little sea turtle, from the side: a green shell with paler plates, flippers, a round head.
// 0 stands, 1-2 walk (flippers forward and back), 3 has tucked herself into her shell: two eyes look out of the dark
function drawSchildpad(g, f) {
  const sh = '#6FAE7A',
    sh2 = '#57935F',
    pat = '#A5D29A',
    sk = '#BBDB8E',
    sk2 = '#9DC576',
    sw = step(f),
    tuck = f === 3;
  g.save();
  g.translate(0, tuck ? 10 : 0);
  if (!tuck) {
    piece(g, sk2, C(118, 94, 134 - sw * 9, 109, 7.5, 5.5));
    piece(g, sk2, C(58, 96, 50 + sw * 7, 109, 7, 5));
    piece(
      g,
      sk,
      S([
        [38, 90],
        [18, 96],
        [18, 96],
        [36, 103]
      ])
    );
    piece(g, sk, U(C(126, 86, 150, 74, 11, 12), E(157, 70, 19, 17)));
    eye(g, 162, 66, 4.6);
    cheek(g, 154, 78, 6, 4.2);
    smile(g, 167, 76, 4);
  }
  piece(g, CREAM, C(44, 98, 124, 98, 7));
  piece(
    g,
    sh,
    S([
      [28, 96],
      [28, 96],
      [32, 62],
      [60, 42],
      [102, 42],
      [130, 62],
      [134, 96],
      [134, 96]
    ])
  );
  for (const [x, y, rx, ry] of [
    [81, 61, 16, 11],
    [53, 76, 11, 10],
    [109, 76, 11, 10],
    [81, 83, 12, 5.5]
  ])
    piece(g, pat, E(x, y, rx, ry), 0.3);
  piece(g, sh2, C(34, 94, 128, 94, 5), 0.5);
  if (tuck) {
    ink(g, '#35573C', E(119, 82, 10, 6.5));
    ink(g, '#fff', U(E(116, 81, 1.7, 1.9), E(123, 81, 1.7, 1.9)));
  } else {
    piece(g, sk, C(110, 96, 124 + sw * 9, 110, 8, 5.5));
    piece(g, sk, C(50, 98, 40 - sw * 7, 110, 7, 5));
  }
  g.restore();
}

// the village's tortoise (the sea turtle is the beach's): a high ochre dome, round feet, a wrinkled neck, from the side.
// 0 stands, 1-2 walks, 3 pulled in, two eyes in the dark of the front door, 4 pulled in deep, both doors dark, 5 the head
// has come out at the back and looks out, 6 it notices: eyes wide, 7-8 legs so fast they are a fan, 9 sat down, puffed out
function drawLandschildpad(g, f) {
  const sh = '#C79A4E',
    sh2 = '#A67B3A',
    pat = '#E6C684',
    sk = '#B9B583',
    sk2 = '#9A9668',
    dark = '#5A4327',
    sw = step(f),
    tuck = f >= 3 && f <= 6,
    fast = f === 7 || f === 8,
    sit = f === 9;
  // a head on its neck, looking right from (x, y), the neck's root at (nx, ny); `how`: 'open', 'wide', 'shut'
  const headAt = (nx, ny, x, y, how) => {
    piece(g, sk, U(C(nx, ny, x - 6, y + 5, 11, 11), E(x, y, 19, 16)));
    line(g, sk2, 1.8, [
      [nx + (x - nx) * 0.4, ny - 8],
      [nx + (x - nx) * 0.46, ny + 5]
    ]);
    if (how === 'shut')
      line(g, '#33262E', 2.4, [
        [x - 1, y - 4],
        [x + 4, y - 2.5],
        [x + 9, y - 4]
      ]);
    else {
      if (how === 'wide') ink(g, '#FCF8F1', E(x + 4, y - 4, 8, 8.5));
      eye(g, x + (how === 'wide' ? 5 : 5), y - 4, how === 'wide' ? 4 : 4.4);
    }
    cheek(g, x - 4, y + 6, 5.5, 3.8);
    if (how === 'wide') ink(g, '#4B3D3D', E(x + 12, y + 7, 2.6, 3));
    else smile(g, x + 9, y + 5, 4);
  };
  // one leg from the hip, `a` the lean forward
  const leg = (x, a, c, l = 20) =>
    piece(g, c, U(C(x, 100, x + Math.sin(a) * l, 100 + Math.cos(a) * l - 5, 8.5, 8)), 0.6);
  g.save();
  if (sit) {
    g.translate(84, 112);
    g.rotate(-0.5);
    g.translate(-84, -112);
  } else if (tuck) g.translate(0, 13);
  else if (fast) g.translate(0, -7);
  if (!tuck && !fast) {
    leg(92, sit ? 0.5 : -sw * 0.42, sk2);
    leg(138, sit ? 0.75 : sw * 0.42, sk2);
  }
  if (!tuck)
    piece(
      g,
      sk,
      S([
        [66, 98],
        [44, 104],
        [44, 104],
        [64, 109]
      ])
    );
  if (!tuck) headAt(152, 94, fast ? 194 : 188, fast ? 82 : 76, sit ? 'shut' : 'open');
  if (sit)
    piece(
      g,
      '#EE98B0',
      S([
        [198, 82],
        [206, 86],
        [203, 97],
        [196, 93]
      ]),
      0.5
    );
  if (f === 5 || f === 6) {
    g.save();
    g.translate(222, 0);
    g.scale(-1, 1);
    headAt(150, 92, 188, 82, f === 6 ? 'wide' : 'open');
    g.restore();
  }
  piece(g, CREAM, C(70, 105, 152, 105, 6.5));
  piece(
    g,
    sh,
    S([
      [54, 105],
      [54, 105],
      [58, 70],
      [82, 42],
      [111, 34],
      [140, 42],
      [164, 70],
      [168, 105],
      [168, 105]
    ])
  );
  // the plates: one on top, two rings of them down the sides
  for (const pts of [
    [
      [98, 44],
      [124, 44],
      [132, 60],
      [111, 70],
      [90, 60]
    ],
    [
      [84, 64],
      [106, 75],
      [104, 91],
      [80, 91],
      [71, 77]
    ],
    [
      [138, 64],
      [151, 77],
      [142, 91],
      [118, 91],
      [116, 75]
    ]
  ])
    piece(g, pat, P(pts), 0.35);
  for (const [x, y] of [
    [111, 57],
    [89, 80],
    [133, 80]
  ])
    ink(g, sh2, E(x, y, 5, 4));
  piece(g, sh2, C(60, 102, 162, 102, 5), 0.5);
  if (tuck) {
    // (the front door on the right, the back door on the left)
    ink(g, dark, E(153, 93, 9, 8));
    if (f !== 5 && f !== 6) ink(g, dark, E(69, 93, 8, 7));
    if (f === 3) ink(g, '#fff', U(E(150, 92, 1.9, 2.2), E(157, 92, 1.9, 2.2)));
  } else if (fast) {
    // (two fans of legs, in front of the shell)
    for (const x of [82, 142])
      for (let n = 0; n < 6; n++) {
        const a = -1.3 + n * 0.47 + (f === 8 ? 0.24 : 0);
        piece(g, n % 2 ? sk2 : '#CFCBA4', C(x, 102, x + Math.sin(a) * 27, 102 + Math.cos(a) * 17, 4.5, 6), 0.4);
      }
  } else if (!fast) {
    leg(80, sit ? 0.95 : sw * 0.42, sk);
    leg(150, sit ? 0.35 : -sw * 0.42, sk, sit ? 17 : 20);
  }
  g.restore();
}

// the dolphin, leaping: one arched body, turned about the middle of the card. 0 rises out of the water (nose up), 1 is at the top (level, most arched), 2 dives back in (nose down).
// No water on the card: the game adds the splash. She turns about (128, 112) in every frame: put that point of the three cards on the arc of her leap
function drawDolfijn(g, f) {
  const c = '#7F9DB8',
    c2 = '#6887A3',
    bel = '#EDF2F1',
    a = f === 1 ? 1.15 : 0.8;
  // half her thickness along her length, tail to beak: above her spine, below it; ys is the bend of her spine
  const st = [
    [-80, 5, 5],
    [-64, 8.5, 8.5],
    [-38, 18, 18],
    [-6, 26, 25],
    [26, 28, 26],
    [50, 25, 23],
    [64, 19, 19],
    [73, 10, 14],
    [82, 6, 9.5]
  ];
  const ys = x => a * (30 * (x / 90) ** 2 - 9);
  g.save();
  g.translate(128, 112);
  g.rotate(f === 0 ? -PI / 3 : f === 2 ? PI / 3 : 0);
  g.scale(1.08, 1.08);
  rot(g, -78, ys(-78), -Math.atan(0.6 * a), () =>
    piece(
      g,
      c2,
      S([
        [8, 0],
        [-8, -20],
        [-26, -24],
        [-16, 0],
        [-26, 24],
        [-8, 20]
      ])
    )
  );
  const yt = ys(-8) - 26;
  piece(
    g,
    c2,
    S([
      [6, yt + 6],
      [-10, yt - 20],
      [-28, yt - 26],
      [-22, yt - 6],
      [-30, yt + 8]
    ])
  );
  piece(
    g,
    c,
    S([
      ...st.map(([x, t]) => [x, ys(x) - t]),
      [88, ys(86) + 2],
      ...st.map(([x, , t]) => [x, ys(x) + t]).reverse(),
      [-84, ys(-82)]
    ])
  );
  const bs = st.slice(2);
  piece(
    g,
    bel,
    S([
      ...bs.map(([x, , t]) => [x, ys(x) + t * 0.3]),
      [85, ys(85) + 5],
      ...bs.map(([x, , t]) => [x, ys(x) + t - 2.5]).reverse()
    ]),
    0.4
  );
  const yb = ys(26) + 26;
  piece(
    g,
    c2,
    S([
      [36, yb - 12],
      [34, yb + 8],
      [20, yb + 22],
      [12, yb + 18],
      [16, yb - 2],
      [22, yb - 12]
    ]),
    0.7
  );
  line(g, '#4F6B85', 1.8, [
    [58, ys(58) + 6],
    [64, ys(64) + 10],
    [74, ys(74) + 8.5],
    [85, ys(85) + 3.5]
  ]);
  eye(g, 54, ys(54) - 4, 5.6);
  cheek(g, 45, ys(45) + 7, 7, 5);
  g.restore();
}

// the seal, lying on her tummy with her head up: grey, a pale chest and muzzle, whiskers. 0 lies, 1 claps her front flippers, 2 balances a ball on her nose
function drawZeehond(g, f) {
  const c = '#A9B5BF',
    c2 = '#8F9CA8',
    pale = '#E3E8E9',
    G = 148,
    ball = f === 2;
  const hx = ball ? 132 : 138,
    hy = 72,
    tilt = ball ? -0.55 : 0;
  g.save();
  g.translate(8, 0);
  piece(g, c2, U(E(22, 122, 14, 6.5, -0.6), E(18, 136, 14, 6.5, 0.1)));
  if (f === 1) piece(g, c2, C(122, 112, 158, 98, 8, 6));
  piece(
    g,
    c,
    U(
      S([
        [18, 134],
        [40, 108],
        [84, 100],
        [124, 106],
        [140, 128],
        [134, G],
        [80, G],
        [34, G - 2]
      ]),
      C(112, 116, hx - 4, hy + 10, 25, 21),
      E(hx, hy, 24, 22)
    )
  );
  piece(
    g,
    pale,
    S([
      [120, 144],
      [134, 128],
      [140, 106],
      [137, 94],
      [128, 104],
      [120, 124],
      [104, 140]
    ]),
    0.4
  );
  if (f === 1) piece(g, c, C(116, 126, 157, 107, 8.5, 6.5));
  else
    piece(
      g,
      c2,
      S([
        [104, 128],
        [124, 130],
        [152, 138],
        [154, G - 1],
        [114, G - 1]
      ]),
      0.8
    );
  rot(g, hx, hy, tilt, () => {
    piece(g, pale, E(15, 7, 12, 9), 0.4);
    piece(g, '#4B3D3D', E(24, 1, 4.6, 3.8), 0.4);
    eye(g, 5, -6, 5);
    cheek(g, -2, 8, 7, 5);
    for (const [x1, y1, x2, y2] of [
      [12, 5, 22, 4],
      [12, 8, 24, 9],
      [12, 11, 22, 14]
    ])
      line(g, c2, 1.2, [
        [x1, y1],
        [x2, y2]
      ]);
    smile(g, 5, 13, 3.6);
  });
  if (ball) {
    piece(g, WHITE, E(157, 37, 15, 15));
    ink(g, '#D8574F', E(157, 37, 5, 14.6));
    ink(g, '#6F9BCB', E(148, 37, 3, 11));
    ink(g, '#F2CF5B', E(166, 37, 3, 11));
  }
  g.restore();
}

/* ---------------- the rainbow island and the castle ---------------- */

// the white rabbit: long ears with pink inside, a pink nose, a ball of a tail.
// 0 sits, 1 hops (stretched out in the air, ears flying), 2 lands (bunched up), 3 peeks out of a hole: only her head, ears and two paws, cut flat at the bottom
const RAB = { w: WHITE, w2: '#E2D6C1', pink: '#F6C3CF', nose: '#EE98B0' };
function rabEar(g, x, y, a, col) {
  rot(g, x, y, a, () => {
    piece(
      g,
      col,
      S([
        [-8, 4],
        [-12, -22],
        [-3, -46],
        [3, -46],
        [12, -22],
        [8, 4]
      ])
    );
    ink(
      g,
      RAB.pink,
      S([
        [-3.5, -2],
        [-6.5, -20],
        [0, -37],
        [0, -37],
        [6.5, -20],
        [3.5, -2]
      ])
    );
  });
}
function rabHead(g, x, y, e1, e2, shut = false) {
  const k = RAB;
  g.save();
  g.translate(x, y);
  if (e2 !== null) rabEar(g, 2, -18, e2, k.w2);
  piece(g, k.w, U(E(0, 0, 27, 25), E(17, 8, 14, 12)));
  if (e1 !== null) rabEar(g, -12, -16, e1, k.w);
  piece(g, k.nose, E(29, 5, 3.8, 3.2), 0.4);
  if (shut) line(g, '#4A3B3F', 2.4, arc(8, -5, 5, 0.1 * PI, 0.9 * PI));
  else eye(g, 8, -4, 5.4);
  cheek(g, 2, 10, 8, 5.5);
  smile(g, 22, 13, 3.6);
  g.restore();
}
function drawKonijn(g, f) {
  g.save();
  g.translate(7, 0);
  rabbit(g, f);
  g.restore();
}
function rabbit(g, f) {
  const k = RAB,
    G = 164;
  if (f === 3) {
    rabEar(g, 114, 104, 0.22, k.w2);
    piece(
      g,
      k.w,
      S([
        [72, G],
        [72, G],
        [70, 124],
        [88, 100],
        [118, 98],
        [140, 108],
        [152, 126],
        [154, G],
        [154, G]
      ])
    );
    rabEar(g, 92, 106, -0.2, k.w);
    piece(g, k.nose, E(148, 130, 3.8, 3.2), 0.4);
    eye(g, 126, 122, 5.4);
    cheek(g, 120, 138, 8, 5.5);
    smile(g, 141, 139, 3.6);
    piece(g, k.w, E(98, G - 5.5, 9, 5), 0.6);
    piece(g, k.w, E(128, G - 5.5, 9, 5), 0.6);
    return;
  }
  if (f === 1) {
    piece(g, k.w, E(28, 108, 8, 8));
    piece(g, k.w2, C(48, 122, 22, 142, 8, 5.5));
    piece(g, k.w2, C(102, 120, 128, 134, 6.5, 5));
    piece(g, k.w, E(70, 112, 40, 22, -0.12));
    piece(g, k.w, C(46, 116, 14, 132, 9.5, 6));
    piece(g, k.w, C(98, 118, 122, 140, 7, 5.5));
    rabHead(g, 114, 84, -1.15, -0.85);
    return;
  }
  if (f === 2) {
    piece(g, k.w, E(40, 120, 8, 8));
    piece(g, k.w2, C(104, 130, 118, 155, 6.5, 5.5));
    piece(g, k.w, E(74, 126, 34, 30, 0.15));
    piece(g, k.w, E(84, 157, 22, 6.5));
    piece(g, k.w, C(100, 132, 110, 156, 7, 6));
    rabHead(g, 112, 98, -0.6, -0.3);
    return;
  }
  piece(g, k.w, U(E(34, 142, 9, 9), E(30, 136, 6, 6)));
  piece(g, k.w, E(70, 128, 36, 33));
  piece(g, k.w, E(88, 157, 20, 6.5));
  piece(g, k.w, C(98, 126, 104, 152, 7.5, 6.5));
  piece(g, k.w, E(108, 158, 9.5, 5));
  rabHead(g, 104, 88, -0.3, 0.1);
}

/** the rabbits of the meadow's hill (bunnyhill.js): the four of the white rabbit, and what each of them does by itself.
 *  4 flopped over on its side, eyes shut, 5 the same with one eye open and an ear up; 6 digs, head low, 7 is down in its
 *  own hole but for its behind, 8 eats the carrot it found; 9 washes one ear, pulled down before its face, 10 hides its
 *  eyes behind both */
function drawHeuvelkonijn(g, f) {
  if (f < 4) return drawKonijn(g, f);
  const k = RAB,
    G = 164;
  g.save();
  g.translate(7, 0);
  if (f === 4 || f === 5) {
    piece(g, k.w, E(28, 138, 8.5, 8.5));
    piece(g, k.w2, C(44, 142, 18, 152, 8, 5.5));
    piece(g, k.w, E(70, 143, 42, 20));
    piece(g, k.w, C(48, 150, 20, 160, 8.5, 5.5));
    piece(g, k.w, C(88, 150, 104, 160, 6.5, 5));
    if (f === 4) rabHead(g, 122, 138, -1.75, -1.5, true);
    else rabHead(g, 122, 136, -0.35, -1.5);
  } else if (f === 6) {
    piece(g, k.w, E(32, 104, 9, 9));
    piece(g, k.w2, C(96, 132, 128, 158, 7, 5.5));
    piece(g, k.w, E(64, 124, 37, 29, 0.5));
    piece(g, k.w, E(54, 157, 20, 6.5));
    rabHead(g, 108, 128, -1.5, -1.2);
    piece(g, k.w, C(88, 138, 108, 159, 7.5, 6));
  } else if (f === 7) {
    piece(
      g,
      k.w,
      S([
        [44, G],
        [44, G],
        [46, 130],
        [66, 104],
        [96, 102],
        [116, 124],
        [120, G],
        [120, G]
      ])
    );
    piece(g, k.w, E(78, 112, 12, 11));
    piece(g, k.w, E(56, 155, 11, 8));
    piece(g, k.w, E(106, 155, 11, 8));
  } else {
    piece(g, k.w, U(E(34, 142, 9, 9), E(30, 136, 6, 6)));
    piece(g, k.w, E(70, 128, 36, 33));
    piece(g, k.w, E(88, 157, 20, 6.5));
    if (f === 8) {
      rabHead(g, 104, 88, -0.45, -0.15);
      for (const a of [-0.5, 0, 0.5]) rot(g, 143, 107, 1.75 + a, () => piece(g, '#6E9C5C', E(0, -8, 3.4, 9), 0.5));
      piece(
        g,
        '#E88B45',
        S([
          [120, 98],
          [142, 99],
          [147, 107],
          [141, 114],
          [121, 104]
        ])
      );
      piece(g, k.w, C(98, 126, 128, 112, 7.5, 6.5));
    } else {
      rabHead(g, 104, 88, null, f === 10 ? null : 0.1, f === 9);
      if (f === 10) rabEar(g, 114, 72, 2.85, k.w2);
      rabEar(g, f === 10 ? 98 : 112, 70, f === 10 ? 3.0 : 2.7, k.w);
      piece(g, k.w, C(92, 128, 104, 112, 7, 6.5));
      piece(g, k.w, C(106, 130, f === 10 ? 122 : 126, 112, 7, 6.5));
    }
  }
  g.restore();
}

// the parrot: red, with yellow and blue wings, a pale face and a big hooked beak. 0 perched, 1 wings spread, 2 beak open (talking)
function drawPapegaai(g, f) {
  const r = '#D8574F',
    r2 = '#BC463F',
    bl = '#5B8FD0',
    bl2 = '#4877B5',
    ye = '#F2CF5B',
    horn = '#F0D6AC',
    spread = f === 1,
    talk = f === 2;
  piece(g, bl2, C(70, 140, 28, 164, 10, 5.5));
  piece(g, r2, C(74, 146, 40, 170, 9, 5));
  if (spread)
    piece(
      g,
      bl2,
      S([
        [84, 104],
        [60, 34],
        [66, 22],
        [84, 24],
        [102, 46],
        [104, 100]
      ])
    );
  for (const [x, col] of [
    [86, '#7E736F'],
    [98, '#958A85']
  ]) {
    piece(g, col, C(x, 154, x, 171, 2.6));
    piece(g, col, E(x + 4, 174, 8, 3.4));
  }
  piece(g, r, E(88, 120, 30, 40, 0.2));
  if (spread) {
    piece(
      g,
      bl,
      S([
        [96, 106],
        [42, 42],
        [18, 52],
        [18, 78],
        [32, 104],
        [56, 122],
        [80, 132]
      ])
    );
    piece(
      g,
      ye,
      S([
        [94, 106],
        [52, 60],
        [36, 72],
        [38, 92],
        [60, 114],
        [82, 126]
      ]),
      0.6
    );
    piece(
      g,
      r,
      S([
        [94, 104],
        [66, 80],
        [58, 92],
        [68, 110],
        [84, 120]
      ]),
      0.6
    );
  } else {
    piece(
      g,
      bl,
      S([
        [62, 110],
        [94, 114],
        [88, 136],
        [66, 160],
        [56, 152],
        [56, 124]
      ]),
      0.8
    );
    piece(
      g,
      ye,
      S([
        [72, 96],
        [96, 106],
        [92, 124],
        [60, 120]
      ]),
      0.6
    );
  }
  rot(g, 104, 66, talk ? -0.2 : 0, () => {
    rot(g, 19, 10, talk ? 0.8 : 0, () =>
      piece(
        g,
        '#4B3D3D',
        S([
          [-2, -1],
          [12, 4],
          [9, 14],
          [-2, 10]
        ])
      )
    );
    if (talk) piece(g, '#EE8FA6', E(26, 15, 5.5, 4.5, 0.4), 0.4);
    piece(g, r, E(0, 0, 27, 25));
    piece(g, WHITE, E(9, 2, 14, 12.5), 0.4);
    piece(
      g,
      horn,
      S([
        [18, -12],
        [34, -10],
        [42, 4],
        [36, 20],
        [30, 14],
        [22, 8]
      ]),
      0.8
    );
    eye(g, 8, -1, 4.8);
    cheek(g, 5, 9, 5.5, 3.6);
  });
}

// the flamingo: pink, a long bent neck, a pale beak with a dark tip, standing on one leg with the other folded up.
// 0 stands on one leg, 1 has her head down in the water, 2 has her wings out; 3 stands on the other leg, 4 on none, 5 sits where
// she fell; 6 has her neck in a loose loop and looks at you upside down, 7 thinks how it goes back, 8 pulls, 9 is halfway
function drawFlamingo(g, f) {
  const p = '#F4A6C4',
    p2 = '#E888AE',
    p3 = '#D9608C',
    leg = '#E58AA6',
    dip = f === 1,
    none = f === 4,
    sits = f === 5,
    open = f === 2 || none,
    loop = f >= 6,
    folded = pts => piece(g, p2, strip(pts, 2.8));
  g.save();
  g.translate(0, sits ? 82 : none ? 2 : 10);
  if (sits) {
    // (on her behind, both legs straight out before her)
    for (const [y, x] of [
      [122, 136],
      [130, 142]
    ]) {
      piece(g, leg, C(84, y - 4, x, y + 3, 2.8));
      piece(g, leg, E(x + 2, y - 3, 3.5, 9, 0.2));
    }
  } else if (none) {
    folded([
      [70, 126],
      [54, 148],
      [72, 162]
    ]);
    folded([
      [88, 126],
      [104, 146],
      [88, 162]
    ]);
  } else {
    // (the leg she stands on, and the other one folded up)
    const x = f === 3 ? 86 : 78;
    if (f === 3)
      folded([
        [68, 126],
        [54, 148],
        [70, 160]
      ]);
    piece(g, leg, C(x, 128, x, 221, 2.8));
    piece(g, leg, E(x, 176, 4.2, 4.2));
    piece(g, leg, E(x + 6, 224.5, 10, 3.5));
    if (f !== 3)
      folded([
        [88, 126],
        [100, 150],
        [84, 160]
      ]);
  }
  g.save();
  if (dip) {
    g.translate(78, 128);
    g.rotate(0.12);
    g.translate(-78, -128);
  }
  piece(
    g,
    p2,
    S([
      [46, 104],
      [22, 108],
      [22, 108],
      [30, 122],
      [52, 120]
    ])
  );
  if (open)
    piece(
      g,
      p2,
      S([
        [62, 96],
        [58, 32],
        [58, 32],
        [88, 54],
        [92, 94]
      ])
    );
  piece(g, p, E(74, 106, 36, 26, -0.1));
  if (open) {
    piece(
      g,
      p2,
      S([
        [92, 100],
        [44, 42],
        [22, 46],
        [18, 70],
        [32, 96],
        [60, 116]
      ])
    );
    piece(
      g,
      p3,
      S([
        [34, 46],
        [22, 46],
        [18, 70],
        [26, 86],
        [28, 64]
      ]),
      0.4
    );
  } else
    piece(
      g,
      p2,
      S([
        [86, 98],
        [80, 118],
        [52, 122],
        [30, 110],
        [30, 110],
        [58, 96]
      ]),
      0.7
    );
  g.restore();
  if (dip) {
    piece(
      g,
      p,
      U(
        strip(
          [
            [104, 104],
            [124, 104],
            [136, 124],
            [138, 156],
            [136, 186],
            [132, 204]
          ],
          6
        ),
        E(130, 210, 12.5, 11)
      )
    );
    piece(g, WHITE, C(125, 217, 119, 221, 5, 4.4), 0.6);
    piece(g, '#4B3D3D', C(116, 222, 110, 221, 3.8, 2.6), 0.5);
    shut(g, 133, 209, 3.6);
  } else if (loop) {
    // the neck goes up, round, and through itself: the far end over the near one
    const half = f === 9,
      tight = f === 8,
      hx = half ? 92 : tight ? 130 : 132,
      hy = half ? 74 : tight ? 58 : 76;
    piece(
      g,
      p,
      strip(
        half
          ? [
              [100, 98],
              [120, 84],
              [130, 62],
              [122, 38],
              [104, 30],
              [90, 42],
              [90, 60]
            ]
          : [
              [100, 98],
              [114, 82],
              [120, 60],
              [112, 40],
              [94, 32],
              [78, 40],
              [74, 56]
            ],
        6
      )
    );
    if (!half)
      piece(
        g,
        p,
        strip(
          [
            [74, 56],
            [80, 70],
            [96, 76],
            [114, tight ? 66 : 74],
            [hx, hy - 4]
          ],
          6
        )
      );
    rot(g, hx, hy, f === 7 ? 0.35 : tight ? -0.2 : 0, () => {
      // (hanging the wrong way up: the beak above, the eyes below)
      piece(g, p, E(0, 0, 15, 13.5));
      piece(g, WHITE, C(0, -4, 1, -13, 6, 5), 0.6);
      piece(g, '#4B3D3D', C(1, -15, 2, -20, 4, 2.8), 0.5);
      if (tight)
        for (const s of [-1, 1])
          line(g, DARK, 2.2, [
            [s * 9.5, 2],
            [s * 4, 4.5],
            [s * 9.5, 7]
          ]);
      else
        for (const x of [-6.5, 6.5]) {
          ink(g, '#fff', E(x, 4, 4.8, 5.2));
          ink(g, DARK, E(x + (f === 7 ? 1.6 : 0), f === 7 ? 1.6 : 4.4, 2.6, 2.9));
        }
      cheek(g, -11, -2, 3, 2.2);
      cheek(g, 11, -2, 3, 2.2);
    });
  } else {
    piece(
      g,
      p,
      U(
        strip(
          [
            [100, 98],
            [114, 86],
            [118, 68],
            [110, 52],
            [104, 36],
            [110, 24]
          ],
          6
        ),
        E(116, 22, 12.5, 11)
      )
    );
    piece(g, WHITE, C(125, 24, 134, 28, 5, 4.4), 0.6);
    piece(g, '#4B3D3D', C(136, 30, 134, 38, 4, 2.6), 0.5);
    if (none || sits) {
      ink(g, '#fff', E(118, 20, 5.4, 5.8));
      ink(g, DARK, E(119, sits ? 21.5 : 20, 2.6, 3));
    } else eye(g, 118, 20, 3.6);
    cheek(g, 113, 27, 4, 2.8);
  }
  g.restore();
}

// the peacock: a blue bird with a little crown, and a green tail full of eyes. 0 the tail closed, trailing behind; 1 half open; 2 a great fan
const PAUW = {
  b: '#3E7CB8',
  b2: '#2F659C',
  gr: '#5FA777',
  gr2: '#4A8F63',
  gr3: '#3C7852',
  gold: '#E6B748',
  o: '#CF9C35',
  o2: '#B8872E',
  tan: '#C79A66'
};
/** one eye of a tail feather: gold, blue, dark; turned by a, s times as big */
function pauwSpot(g, x, y, a, s = 1) {
  rot(g, x, y, a, () => {
    piece(g, PAUW.gold, E(0, 0, 9 * s, 10.5 * s), 0.3);
    ink(g, PAUW.b, E(0, 1.5 * s, 5.6 * s, 6.4 * s));
    ink(g, '#2B3A6B', E(0, 2.5 * s, 2.8 * s, 3.2 * s));
  });
}
/** the fan: n round feather ends on a circle round (cx, cy) from angle a0 to a1, a paler ring inside, an eye on every feather */
function pauwFan(g, cx, cy, R, a0, a1, n) {
  const k = PAUW,
    A = i => a0 + ((a1 - a0) * i) / (n - 1),
    at = (a, r) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  const sector = r => P([[cx, cy], ...arc(cx, cy, r, a0, a1, 28)]),
    lr = (((a1 - a0) * R) / (n - 1)) * 0.6;
  piece(g, k.gr2, U(sector(R), ...Array.from({ length: n }, (_, i) => E(...at(A(i), R), lr, lr))));
  piece(
    g,
    k.gr,
    U(
      sector(R * 0.72),
      ...Array.from({ length: n - 1 }, (_, i) => E(...at((A(i) + A(i + 1)) / 2, R * 0.72), lr * 0.8, lr * 0.8))
    ),
    0.6
  );
  for (let i = 0; i < n; i++) line(g, k.gr3, 1.4, [at(A(i), 18), at(A(i), R * 0.88)]);
  for (let i = 0; i < n; i++) pauwSpot(g, ...at(A(i), R + 1), A(i) + PI / 2);
  for (let i = 0; i < n - 1; i++)
    pauwSpot(g, ...at((A(i) + A(i + 1)) / 2, R * 0.64), (A(i) + A(i + 1)) / 2 + PI / 2, 0.72);
}
/** its fan from behind: plain quills, and its fluffy white drawers */
function pauwBack(g) {
  const k = PAUW,
    [x, y] = [132, 160];
  piece(g, k.b, U(E(x, 58, 14, 14), C(x, 62, x, 100, 9)));
  piece(
    g,
    '#8E9A6B',
    U(E(x, y - 34, 92, 62), C(x - 84, y - 22, x - 88, y - 2, 9), C(x + 84, y - 22, x + 88, y - 2, 9))
  );
  for (let i = 0; i <= 12; i++) {
    const a = PI + (i / 12) * PI;
    line(g, '#E9DEC0', 2.6, [
      [x + Math.cos(a) * 26, y + Math.sin(a) * 20 - 6],
      [x + Math.cos(a) * 84, y - 14 + Math.sin(a) * 74]
    ]);
  }
  for (const dx of [-13, 13]) {
    piece(g, k.o, C(x + dx, 184, x + dx, 201, 2.8));
    piece(g, k.o, E(x + dx, 204.5, 8.5, 3.4));
  }
  piece(g, k.tan, U(E(x - 34, 160, 18, 13, 0.5), E(x + 34, 160, 18, 13, -0.5)));
  const fluff = [];
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * PI * 2;
    fluff.push(E(x + Math.cos(a) * 24, 164 + Math.sin(a) * 18, 11, 11));
  }
  piece(g, WHITE, U(E(x, 164, 28, 22), ...fluff));
}
function drawPauw(g, f) {
  const k = PAUW;
  if (f === 0) {
    piece(
      g,
      k.gr2,
      S([
        [128, 152],
        [88, 160],
        [40, 180],
        [14, 194],
        [14, 194],
        [28, 204],
        [80, 198],
        [128, 182]
      ])
    );
    piece(
      g,
      k.gr,
      S([
        [128, 158],
        [90, 168],
        [56, 182],
        [56, 182],
        [86, 190],
        [126, 178]
      ]),
      0.6
    );
    for (const [x, y, s] of [
      [38, 192, 0.62],
      [62, 186, 0.66],
      [88, 179, 0.7],
      [112, 171, 0.7]
    ])
      pauwSpot(g, x, y, -1.25, s);
  } else if (f === 3) return pauwBack(g);
  else if (f === 1) pauwFan(g, 130, 168, 64, PI * 0.95, PI * 1.6, 6);
  else pauwFan(g, 132, 160, 92, PI * 0.96, PI * 2.04, 11);
  for (const [x, col] of [
    [140, k.o2],
    [152, k.o]
  ]) {
    piece(g, col, C(x, 186, x, 201, 2.6));
    piece(g, col, E(x + 4, 204.5, 8.5, 3.4));
  }
  piece(
    g,
    k.b2,
    U(
      C(174, 108, 168, 90, 1.5),
      E(168, 88, 4, 4),
      C(178, 106, 179, 86, 1.5),
      E(179, 84, 4, 4),
      C(182, 108, 190, 92, 1.5),
      E(190, 90, 4, 4)
    )
  );
  piece(g, k.b, U(E(146, 166, 30, 25), C(162, 154, 172, 130, 13, 10.5), E(176, 120, 15.5, 14.5)));
  piece(
    g,
    k.tan,
    S([
      [158, 156],
      [152, 176],
      [128, 180],
      [116, 166],
      [116, 166],
      [138, 152]
    ]),
    0.7
  );
  piece(g, WHITE, E(181, 120, 7.5, 6.5), 0.3);
  piece(
    g,
    k.o,
    S([
      [189, 115],
      [204, 121],
      [204, 122],
      [189, 126]
    ]),
    0.6
  );
  eye(g, 181, 119, 4);
}

// the baby dragon: mint green and round, a cream tummy, pink bumps down her back, tiny lilac wings, two horn nubs.
// 0 sits, 1 puffs a little smoke ring, 2 a small happy flame, 3 is asleep, curled up with her tail under her chin
const DRA = {
  c: '#9ED9CF',
  c2: '#7CC3B6',
  belly: '#FCF0D6',
  pink: '#F4A6C4',
  wing: '#BBA6EA',
  wing2: '#A08BD6',
  smoke: '#DCD8D2'
};
/** mood: '' | 'puff' (a round mouth) | 'flame' (mouth open, eye shut with joy) | 'shut' (asleep) */
function draakHead(g, x, y, a, mood) {
  const k = DRA;
  g.save();
  g.translate(x, y);
  g.rotate(a);
  piece(g, CREAM, E(-18, -31, 6, 10, -0.35));
  piece(g, CREAM, E(-2, -35, 6, 10, -0.05));
  piece(g, k.pink, U(E(-35, -14, 7, 7), E(-38, 2, 7, 7)));
  piece(g, k.c, U(E(0, 0, 38, 35), E(30, 12, 22, 18)));
  piece(
    g,
    k.c2,
    S([
      [-14, -6],
      [-34, -22],
      [-42, -10],
      [-34, 4],
      [-16, 6]
    ]),
    0.7
  );
  ink(
    g,
    k.pink,
    S([
      [-18, -4],
      [-32, -15],
      [-37, -9],
      [-31, 0],
      [-19, 2]
    ])
  );
  ink(g, k.c2, E(45, 5, 2.2, 3.2));
  if (mood === 'shut' || mood === 'flame') shut(g, 10, -2, 6.4);
  else eye(g, 10, -4, 6.4);
  ink(g, 'rgba(244,140,172,.8)', E(2, 14, 9, 6));
  if (mood === 'puff') ink(g, '#8A3D4C', E(47, 18, 3, 4));
  else if (mood === 'flame')
    ink(
      g,
      '#8A3D4C',
      S([
        [28, 18],
        [47, 15],
        [43, 26],
        [32, 27]
      ])
    );
  else smile(g, 33, 19, 6);
  g.restore();
}
function drawDraakje(g, f) {
  g.save();
  g.translate(4, 0);
  dragon(g, f);
  g.restore();
}
function dragon(g, f) {
  const k = DRA;
  if (f === 3) {
    piece(g, k.pink, U(E(48, 126, 7, 7), E(60, 112, 7.5, 7.5), E(78, 103, 7.5, 7.5), E(98, 101, 7.5, 7.5)));
    piece(g, k.c, E(88, 136, 50, 30));
    piece(
      g,
      k.wing,
      S([
        [68, 128],
        [54, 104],
        [68, 98],
        [80, 110],
        [90, 102],
        [98, 126]
      ]),
      0.8
    );
    draakHead(g, 150, 126, 0.25, 'shut');
    piece(
      g,
      k.pink,
      S([
        [126, 160],
        [138, 151],
        [147, 161],
        [137, 168]
      ])
    );
    piece(
      g,
      k.c2,
      S([
        [40, 148],
        [52, 166],
        [100, 168],
        [130, 166],
        [130, 166],
        [100, 156],
        [60, 150]
      ])
    );
    return;
  }
  piece(
    g,
    k.pink,
    S([
      [22, 134],
      [7, 118],
      [18, 105],
      [31, 119]
    ])
  );
  piece(
    g,
    k.c2,
    S([
      [78, 146],
      [50, 164],
      [22, 158],
      [14, 134],
      [24, 126],
      [34, 140],
      [50, 146],
      [76, 130]
    ])
  );
  piece(g, k.pink, U(E(50, 104, 7.5, 7.5), E(46, 122, 7.5, 7.5), E(50, 139, 7, 7)));
  piece(
    g,
    k.wing2,
    S([
      [70, 96],
      [52, 62],
      [62, 54],
      [84, 84]
    ])
  );
  piece(g, k.c, E(88, 126, 40, 40));
  piece(g, k.belly, E(102, 132, 24, 29), 0.4);
  for (const y of [120, 132, 144]) line(g, '#EAD9B0', 1.6, arc(102, y - 30, 34, 0.36 * PI, 0.64 * PI));
  piece(g, k.c, E(108, 160, 20, 7.5));
  ink(g, k.c2, U(E(118, 160, 1.5, 3), E(123, 161, 1.5, 2.6)));
  piece(
    g,
    k.wing,
    S([
      [72, 108],
      [40, 84],
      [38, 68],
      [52, 72],
      [54, 58],
      [68, 66],
      [76, 56],
      [86, 92]
    ]),
    0.8
  );
  piece(g, k.c, C(112, 120, 126, 130, 7, 6));
  draakHead(g, 122, 68, 0, f === 1 ? 'puff' : f === 2 ? 'flame' : '');
  if (f === 1) {
    piece(g, k.smoke, E(181, 84, 4.5, 4.5));
    piece(g, k.smoke, strip(arc(202, 71, 9.5, 0, 2 * PI, 14), 4.6));
  }
  if (f === 2) {
    piece(
      g,
      '#E2803E',
      S([
        [166, 86],
        [180, 72],
        [200, 68],
        [216, 78],
        [204, 82],
        [220, 90],
        [204, 96],
        [212, 104],
        [190, 102],
        [174, 98]
      ])
    );
    piece(
      g,
      '#F2CF5B',
      S([
        [172, 86],
        [184, 78],
        [198, 76],
        [206, 82],
        [196, 86],
        [204, 92],
        [190, 94],
        [178, 92]
      ]),
      0.4
    );
  }
}

/* ---------------- a thing to hold ---------------- */

// the kite: a red and yellow diamond on a cross of sticks, a tail of three bows. 0 the tail hangs straight, 1 it has swung left, 2 right
function drawVlieger(g, f) {
  const red = '#D8574F',
    ye = '#F2CF5B',
    wood = '#8D6A48',
    s = f === 1 ? -1 : f === 2 ? 1 : 0,
    cols = ['#6F9BCB', ye, red];
  const T = [70, 14],
    R = [116, 72],
    B = [70, 148],
    L = [24, 72],
    M = [70, 72];
  const pts = [B, [73 + s * 7, 168], [67 + s * 15, 188], [72 + s * 24, 208], [70 + s * 30, 222]];
  piece(g, wood, strip(pts, 1.3));
  pts.slice(1, 4).forEach(([x, y], i) =>
    rot(g, x, y, s * 0.35 + (i % 2 ? -0.2 : 0.2), () => {
      piece(
        g,
        cols[i],
        U(
          P([
            [0, 0],
            [-13, -7.5],
            [-13, 7.5]
          ]),
          P([
            [0, 0],
            [13, -7.5],
            [13, 7.5]
          ])
        )
      );
      piece(g, cols[i], E(0, 0, 3, 3), 0.4);
    })
  );
  piece(g, red, P([T, R, B, L]));
  ink(g, ye, P([T, R, M]));
  ink(g, ye, P([L, M, B]));
  line(g, wood, 2.2, [
    [70, 20],
    [70, 142]
  ]);
  line(g, wood, 2.2, [
    [30, 72],
    [110, 72]
  ]);
}

/** a swan on the castle's canal (Oscar, 2026-12-02: "we could use another animal ... in the castle courtyard"). Frames:
 *  0 floats, neck up; 1 bows, the neck curved forward and down (two of them face to face make a heart); 2 wings up */
const SWAN = { c: '#FCF8F1', c2: '#E9E1D3', beak: '#E2803E', knob: '#4B3D3D' };
/** frames: 0 floats, 1 bows, 2 wings up, 3 both wings up as sails, leaning back in the wind, 4 draws itself up to sing, 5 the
 *  sound that comes out */
function drawZwaan(g, f) {
  const k = SWAN,
    // a sail: a wing straight up, its feathers' ends in steps along the back edge
    sail = (dx, dy, c) =>
      piece(
        g,
        c,
        S([
          [60 + dx, 120],
          [40 + dx, 100 + dy],
          [44 + dx, 86 + dy],
          [26 + dx, 74 + dy],
          [34 + dx, 58 + dy],
          [18 + dx, 42 + dy],
          [32 + dx, 28 + dy],
          [30 + dx, 12 + dy],
          [58 + dx, 18 + dy],
          [84 + dx, 48 + dy],
          [100 + dx, 84 + dy],
          [102 + dx, 120]
        ])
      );
  if (f === 3) sail(12, 4, k.c2);
  // the far wing, up (frame 2)
  if (f === 2)
    piece(
      g,
      k.c2,
      S([
        [70, 112],
        [58, 74],
        [72, 50],
        [96, 64],
        [104, 100]
      ])
    );
  // the tail, a little point up at the back
  piece(
    g,
    k.c2,
    S([
      [44, 128],
      [22, 100],
      [30, 96],
      [58, 112]
    ])
  );
  piece(g, k.c, f === 4 ? U(E(86, 128, 56, 28), E(116, 116, 30, 30)) : E(86, 128, 56, 28));
  // the neck: up in an S, or bowed over forward and down
  const neck =
    f === 1
      ? [
          [118, 122],
          [124, 94],
          [138, 70],
          [158, 64],
          [170, 78],
          [170, 98]
        ]
      : f === 5
        ? [
            [116, 122],
            [132, 104],
            [138, 84],
            [146, 70]
          ]
        : f === 4
          ? [
              [120, 122],
              [126, 90],
              [126, 60],
              [128, 32]
            ]
          : f === 3
            ? [
                [116, 122],
                [126, 98],
                [116, 76],
                [114, 58],
                [118, 44]
              ]
            : [
                [116, 122],
                [128, 98],
                [126, 74],
                [118, 56],
                [124, 40]
              ];
  piece(g, k.c, strip(neck, 9));
  const [hx, hy] = [
      [132, 38],
      [168, 104],
      [132, 38],
      [124, 42],
      [134, 28],
      [150, 64]
    ][f],
    down = f === 1;
  piece(g, k.c, E(hx, hy, 13, 12));
  if (f === 5) {
    // wide open, as wide as it goes, dark inside
    piece(
      g,
      '#8A3D4C',
      P([
        [156, 58],
        [180, 44],
        [178, 86],
        [156, 72]
      ]),
      0.3
    );
    piece(
      g,
      k.beak,
      S([
        [152, 52],
        [168, 44],
        [186, 36],
        [176, 50],
        [158, 62]
      ]),
      0.6
    );
    piece(
      g,
      k.beak,
      S([
        [152, 72],
        [166, 82],
        [184, 92],
        [172, 78],
        [158, 66]
      ]),
      0.6
    );
  } else if (f === 3)
    // (its beak a little open: that was faster than it meant)
    piece(
      g,
      k.beak,
      U(
        S([
          [132, 34],
          [134, 42],
          [158, 40],
          [158, 35]
        ]),
        S([
          [132, 44],
          [134, 50],
          [152, 53],
          [152, 48]
        ])
      ),
      0.6
    );
  else
    // the orange beak with its dark knob
    piece(
      g,
      k.beak,
      down
        ? S([
            [160, 110],
            [176, 108],
            [172, 132],
            [166, 130]
          ])
        : S([
            [hx + 8, hy - 6],
            [hx + 10, hy + 6],
            [hx + 34, hy + 8 - (f === 4 ? 10 : 0)],
            [hx + 34, hy + 2 - (f === 4 ? 10 : 0)]
          ]),
      0.6
    );
  if (f !== 5) ink(g, k.knob, down ? E(168, 110, 5, 4) : E(hx + 9, hy, 4, 5));
  if (f === 4 || f === 5)
    line(g, k.knob, 2.4, [
      [hx - 3, hy - 4],
      [hx + 1, hy - (f === 5 ? 7 : 2)],
      [hx + 5, hy - 4]
    ]);
  else eye(g, down ? hx + 4 : hx + 2, down ? hy - 4 : hy - 3, f === 3 ? 5.4 : 4.2);
  cheek(g, down ? hx - 3 : hx - 1, down ? hy + 3 : hy + 5, 5, 3.5, 0.35);
  // the near wing: folded on the back, or up and out
  if (f === 2)
    piece(
      g,
      k.c,
      S([
        [62, 118],
        [44, 76],
        [58, 46],
        [84, 54],
        [104, 92],
        [100, 118]
      ])
    );
  else if (f === 3) sail(-4, 0, k.c);
  else
    piece(
      g,
      k.c,
      S([
        [46, 120],
        [70, 102],
        [104, 106],
        [112, 124],
        [92, 136],
        [58, 134]
      ])
    );
  line(g, k.c2, 1.6, [
    [62, 124],
    [84, 116],
    [100, 120]
  ]);
}
/** a carousel horse, prancing (the castle's carousel, castle.js; Oscar, 2026-12-02: "the merry go around needs
 *  paperstyle animals instead of the weird blocks"). Each frame is the same horse in another colour */
const HORSES = [
  { c: '#FCF8F1', c2: '#E9DFCF', mane: '#F4A6C4', mane2: '#DE86AC', saddle: '#BBA6EA' },
  { c: '#F8DDE4', c2: '#EDC3CE', mane: '#BBA6EA', mane2: '#9C86D2', saddle: '#9ED9CF' },
  { c: '#D3EEE7', c2: '#B6DDD3', mane: '#E6B748', mane2: '#CF9C35', saddle: '#F4A6C4' },
  { c: '#E2D7F5', c2: '#CBBCEA', mane: '#F4A6C4', mane2: '#DE86AC', saddle: '#E6B748' },
  { c: '#F6E6BC', c2: '#E8D29C', mane: '#9ED9CF', mane2: '#7FC2B6', saddle: '#E98F8F' }
];
function drawMolenpaard(g, f) {
  const k = HORSES[f % HORSES.length],
    hoof = '#E6B748';
  // the far legs: the back one down, the front one lifted
  piece(g, k.c2, U(C(76, 116, 70, 140, 9), C(70, 140, 66, 158, 9, 8)));
  piece(g, hoof, E(64, 162, 9, 6), 0.5);
  piece(g, k.c2, U(C(128, 114, 150, 124, 9), C(150, 124, 146, 142, 8)));
  piece(g, hoof, E(146, 147, 7, 6, 0.4), 0.5);
  // the tail, a few lumps falling back
  piece(g, k.mane2, U(E(46, 96, 11, 9), E(36, 108, 10, 9), E(30, 122, 9, 9), E(30, 136, 8, 8)));
  piece(g, k.c, E(96, 104, 50, 28));
  // the near legs
  piece(g, k.c, U(C(84, 118, 86, 142, 10), C(86, 142, 80, 160, 10, 9)));
  piece(g, hoof, E(80, 164, 10, 6), 0.5);
  piece(g, k.c, U(C(132, 116, 156, 132, 10), C(156, 132, 150, 150, 9)));
  piece(g, hoof, E(150, 155, 8, 6, 0.4), 0.5);
  // the neck and the big round head
  piece(
    g,
    k.c,
    S([
      [112, 104],
      [120, 74],
      [140, 46],
      [162, 50],
      [156, 82],
      [140, 104]
    ])
  );
  piece(
    g,
    k.c2,
    S([
      [144, 28],
      [150, 10],
      [160, 26]
    ]),
    0.6
  );
  piece(g, k.c, E(160, 50, 24, 21));
  piece(g, k.c, E(180, 62, 14, 12), 0.6);
  // the mane, lumps down the back of the neck, and a forelock
  piece(g, k.mane, U(E(140, 32, 10, 9), E(132, 44, 10, 10), E(124, 58, 10, 10), E(118, 72, 9, 9), E(114, 86, 8, 8)));
  piece(g, k.mane, E(156, 31, 9, 7, -0.4), 0.6);
  // the saddle and its cloth
  piece(
    g,
    k.saddle,
    S([
      [80, 80],
      [96, 74],
      [116, 78],
      [118, 96],
      [100, 110],
      [82, 104]
    ]),
    0.7
  );
  line(g, '#E6B748', 3, [
    [84, 104],
    [100, 109],
    [116, 98]
  ]);
  // the face: an eye, a pink cheek, a nostril, a smile; the bridle printed on
  eye(g, 166, 46, 4.8);
  cheek(g, 166, 60, 6, 4);
  ink(g, '#B9A39A', E(186, 58, 2.4, 2));
  smile(g, 180, 62, 5, '#8A3D4C', 1.8);
  line(g, k.saddle, 2.4, [
    [150, 54],
    [172, 70],
    [186, 70]
  ]);
}

/** canvas sizes (drawing units), how tall each card stands in the world (Anna is 1.2) and what each frame is */
// The candy town's own animals (Oscar, 2026-12-18: "im also missing some animals and things to make the world feel alive";
// he picked these three of Claude's ideas). A sugar bird for the square's bunting, a snail with a lollipop for a shell for the
// mushrooms in the west bend, a marshmallow lamb for the cake garden's lawn.

// the sugar bird: a round pink bird with a cream belly and a mustard beak, small enough to sit on the bunting's string.
// 0 sits, 1 wings up, 2 wings down (flying, legs tucked), 3 peeps with its head up
function drawSuikervogel(g, f) {
  const b = '#F4A6C4',
    b2 = '#E888AE',
    beak = '#E6B748',
    fly = f === 1 || f === 2,
    up = f === 3 ? -4 : 0;
  if (!fly) {
    piece(g, '#CF9C35', C(70, 102, 68, 114, 2.4));
    piece(g, '#CF9C35', C(84, 102, 84, 114, 2.4));
    piece(g, '#CF9C35', E(66, 116, 5.5, 2.2), 0.5);
    piece(g, '#CF9C35', E(85, 116, 5.5, 2.2), 0.5);
  }
  piece(
    g,
    b2,
    P([
      [46, 80],
      [14, 66],
      [20, 92],
      [48, 96]
    ])
  );
  if (f === 1)
    piece(
      g,
      b2,
      S([
        [52, 74],
        [40, 32],
        [66, 20],
        [88, 66]
      ])
    );
  piece(g, b, E(72, 82, 34, 27, -0.1));
  piece(g, WHITE, E(82, 92, 21, 13, -0.1), 0.6);
  piece(g, b2, E(97, 34 + up, 5, 8, -0.4));
  piece(g, b, E(100, 58 + up, 24, 22));
  if (f === 0 || f === 3)
    piece(
      g,
      b2,
      S([
        [48, 74],
        [84, 70],
        [92, 84],
        [62, 98],
        [44, 90]
      ])
    );
  if (f === 2)
    piece(
      g,
      b2,
      S([
        [52, 80],
        [88, 80],
        [80, 116],
        [58, 112]
      ])
    );
  if (f === 3) {
    piece(
      g,
      beak,
      P([
        [118, 48],
        [134, 36],
        [124, 56]
      ])
    );
    piece(
      g,
      beak,
      P([
        [120, 56],
        [136, 60],
        [120, 63]
      ])
    );
  } else
    piece(
      g,
      beak,
      P([
        [120, 52],
        [137, 59],
        [120, 66]
      ])
    );
  eye(g, 108, 53 + up, 4.8);
  cheek(g, 104, 66 + up, 6, 4);
}

// the gummy fish (Claude's idea, 2026-12-18, for the bay's pond: a liquorice fishing rod by the water, a tap and a gummy
// fish comes up on the line, flips and plops back): a see-through red gummy fish, sugar-dusted, with a cheerful eye.
// 0 swims, level; 1 flips, tail up; 2 leaps, curved, mouth open
function drawGomvis(g, f) {
  const red = '#E8505B',
    hi = '#F59AA0',
    lo = '#B8323F';
  const a = f === 1 ? -0.35 : f === 2 ? 0.28 : 0;
  rot(g, 90, 62, a, () => {
    const bend = f === 2 ? 8 : 0;
    // the tail: a forked fin behind
    piece(
      g,
      lo,
      P([
        [-38, 0],
        [-66, f === 1 ? -30 : -24 - bend],
        [-58, 0],
        [-66, f === 1 ? 18 : 24 - bend],
        [-38, 4]
      ])
    );
    piece(
      g,
      red,
      P([
        [-40, 0],
        [-62, f === 1 ? -26 : -20 - bend],
        [-55, 0],
        [-62, f === 1 ? 14 : 20 - bend],
        [-40, 3]
      ])
    );
    // the body, round in front and slim to the tail, a fin on its back
    piece(
      g,
      red,
      P([
        [-28, -12],
        [-6, -18 - bend],
        [14, -24 - bend],
        [24, -16 - bend],
        [40, -12],
        [56, -2],
        [56, 6],
        [40, 18],
        [10, 22],
        [-24, 14],
        [-42, 2]
      ])
    );
    // (see-through: a paler middle, as light through gummy)
    ink(g, 'rgba(255,214,220,.55)', E(14, 2, 24, 9));
    ink(g, 'rgba(255,255,255,.75)', E(28, -8, 10, 4, -0.3));
    // sugar crystals
    for (const [x, y] of [
      [-20, -4],
      [-8, 8],
      [4, -10],
      [22, 12],
      [36, 4],
      [-30, 6],
      [10, 14]
    ])
      ink(g, '#FFF7F0', E(x, y, 2.2, 2.2));
    // the eye and the mouth
    ink(g, '#FFFFFF', E(42, -4, 7, 7));
    ink(g, DARK, E(43, -4, 4, 4.4));
    ink(g, '#FFFFFF', E(44.5, -5.5, 1.4, 1.4));
    if (f === 2) piece(g, lo, E(56, 6, 5, 4.5));
    else
      line(g, '#8A3D4C', 2, [
        [50, 8],
        [54, 9],
        [57, 7]
      ]);
    ink(g, hi, E(-4, -14 - bend, 8, 3));
  });
}

// the lollipop snail: a mint snail carrying a pink lollipop with a cream swirl for a shell.
// 0 out, eyes up; 1 crawls, stretched; 2 hidden in its shell; 3 peeks out again. At home: 4 its little door open, 5 shut, 6 shut
// with a light on inside, 7 looks out through the door
function drawLollyslak(g, f) {
  const m = '#9ED9CF',
    m2 = '#7FC4B8',
    G = 128,
    k = f === 1 ? 10 : 0;
  const shell = (x, y, a = 0) =>
    rot(g, x, y, a, () => {
      piece(g, '#E888AE', E(3, 3, 40, 40));
      piece(g, '#F4A6C4', E(0, 0, 40, 40));
      const sp = [];
      for (let i = 0; i <= 40; i++) {
        const t = i / 40,
          a2 = t * 5 * PI,
          r = 3 + t * 31;
        sp.push([Math.cos(a2) * r, Math.sin(a2) * r]);
      }
      line(g, '#FCF8F1', 7, sp);
    });
  if (f === 2 || f >= 4) {
    piece(
      g,
      m2,
      S([
        [42, G],
        [42, G],
        [52, 116],
        [114, 116],
        [126, G],
        [126, G]
      ])
    );
    shell(84, 76, -0.08);
    if (f >= 4) {
      // the round window, and the door with its step
      const lit = f === 6,
        arch = (x0, x1, y0, y1) =>
          S([
            [x0, y1],
            [x0, y1],
            [x0, y0 + 9],
            [(x0 + x1) / 2, y0],
            [x1, y0 + 9],
            [x1, y1],
            [x1, y1]
          ]);
      piece(g, '#FCF8F1', E(84, 58, 14, 14), 0.5);
      ink(g, lit ? '#FFC92E' : '#6A4E6E', E(84, 58, 10.5, 10.5));
      if (lit) ink(g, '#FFE98A', E(84, 58, 6, 6));
      line(g, '#FCF8F1', 2.4, [
        [84, 47],
        [84, 69]
      ]);
      line(g, '#FCF8F1', 2.4, [
        [73, 58],
        [95, 58]
      ]);
      piece(g, '#FCF8F1', arch(67, 101, 77, 120), 0.5);
      if (f === 4 || f === 7) {
        ink(g, '#4B3546', arch(71, 97, 81, 119));
        if (f === 7) {
          piece(g, m, E(84, 112, 9, 8), 0.4);
          for (const x of [78, 90]) {
            piece(g, m, C(84 + (x - 84) * 0.5, 108, x, 97, 2.4), 0.3);
            piece(g, m, E(x, 95, 5, 5), 0.3);
            eye(g, x, 95, 3.2);
          }
        }
        piece(
          g,
          '#B98052',
          S([
            [101, 82],
            [101, 82],
            [113, 88],
            [113, 122],
            [113, 122],
            [101, 118],
            [101, 118]
          ]),
          0.5
        );
      } else {
        if (lit) ink(g, '#FFE27A', arch(69, 99, 79, 121));
        ink(g, '#B98052', arch(71, 97, 81, lit ? 117 : 119));
        for (const x of [79.5, 88.5])
          line(g, '#9A6840', 1.8, [
            [x, 87],
            [x, 116]
          ]);
        ink(g, '#F2C65C', E(93, 102, 2.6, 2.6));
      }
      piece(g, '#EBDCC0', C(68, 123, 100, 123, 3.6), 0.4);
    }
    return;
  }
  if (f === 3) {
    piece(
      g,
      m,
      S([
        [36, G],
        [36, G],
        [46, 116],
        [122, 112],
        [140, G],
        [140, G]
      ])
    );
    piece(g, m, C(128, 100, 124, 86, 2.6));
    piece(g, m, C(136, 100, 140, 86, 2.6));
    piece(g, m, E(124, 84, 5, 5));
    piece(g, m, E(140, 84, 5, 5));
    piece(g, m, E(132, 106, 13, 12));
    eye(g, 124, 84, 3.2);
    eye(g, 140, 84, 3.2);
    cheek(g, 136, 110, 5, 3.5);
    shell(82, 76);
    return;
  }
  piece(
    g,
    m,
    S([
      [16, G],
      [16, G],
      [36, 116],
      [124 + k, 114],
      [154 + k, 100],
      [168 + k, 96],
      [176 + k, 112],
      [174 + k, G],
      [174 + k, G]
    ])
  );
  piece(g, m, E(160 + k, 94, 16, 18));
  piece(g, m, C(154 + k, 84, 146 + k * 1.3, 58, 3.2, 2.6));
  piece(g, m, C(166 + k, 84, 172 + k * 1.3, 58, 3.2, 2.6));
  piece(g, m, E(146 + k * 1.3, 56, 6, 6));
  piece(g, m, E(172 + k * 1.3, 56, 6, 6));
  eye(g, 146 + k * 1.3, 56, 3.4);
  eye(g, 172 + k * 1.3, 56, 3.4);
  cheek(g, 158 + k, 104, 6, 4);
  smile(g, 168 + k, 102, 3.6);
  shell(80 + k * 0.4, 76);
}

// the marshmallow lamb: a soft pink marshmallow for a body, a round cream face, a pink puff on its head.
// 0 stands, 1 and 2 walk, 3 bounces (legs tucked, eyes shut with joy, mouth open); 4 flat as a pancake, 5 half flat, 6 taller than
// it was (candy-jokes.js); 7 and 8 walk with its face stuck to the lamb before it, 9 leans back and pulls, 10 the same with a
// front foot stuck to the ground
function drawSpekschaap(g, f) {
  const b = '#F8DDE4',
    b2 = '#EBC2CE',
    hoof = '#D9A3B4',
    G = 146,
    joy = f === 3,
    stuck = f === 7 || f === 8,
    pull = f === 9 || f === 10,
    sw = stuck ? (f === 7 ? 1 : -1) : step(f),
    lift = joy ? -8 : 0,
    foot = joy ? G - 14 : G - 4;
  if (f === 4) {
    // (from the camera's side: a round of marshmallow on the grass, its face on top, four hooves sticking out)
    for (const [x, y] of [
      [20, 137],
      [178, 137],
      [48, 145],
      [146, 146]
    ])
      piece(g, hoof, E(x, y, 9, 5), 0.6);
    piece(g, b2, E(98, 137, 78, 11));
    piece(g, b, E(98, 132, 78, 12));
    piece(g, '#F4A6C4', E(94, 126, 9, 4.5, -0.2), 0.5);
    piece(g, WHITE, E(132, 127, 33, 11));
    piece(g, b, U(E(112, 119, 9, 5), E(124, 116.5, 9, 5), E(136, 116, 8, 5)), 0.5);
    for (const x of [130, 148]) {
      ink(g, '#fff', E(x, 125, 6.6, 6));
      ink(g, DARK, E(x, 124, 3, 3.2));
    }
    ink(g, '#8A3D4C', E(140, 134, 4, 2));
    cheek(g, 120, 131, 6, 3);
    cheek(g, 158, 130, 5, 3);
    return;
  }
  g.save();
  if (f === 5 || f === 6) {
    g.translate(98, G);
    g.scale(f === 5 ? 1.1 : 0.86, f === 5 ? 0.6 : 1.2);
    g.translate(-98, -G);
  } else if (pull) {
    g.translate(56, G);
    g.rotate(-0.13);
    g.translate(-56, -G);
  }
  g.translate(0, lift);
  const leg = (x0, x1, col) => {
    piece(g, col, C(x0, 116, x1, foot - lift, 6.5));
    piece(g, hoof, E(x1 + 1, foot - lift + 1, 7.5, 4), 0.6);
  };
  leg(66 + sw * 4, 64 + sw * 6, b2);
  leg(112 - sw * 4, 112 - sw * 6, b2);
  piece(g, b, E(28, 80, 8, 8));
  leg(54 - sw * 5, 52 - sw * 7, b);
  if (f === 10) {
    // (the front foot stays where it is, the marshmallow of its leg gets long)
    piece(g, b, U(C(104, 112, 128, 136, 7, 3.4), C(128, 136, 142, 152, 3.4, 7)));
    piece(g, hoof, E(142, 156, 9, 4), 0.6);
  } else leg(100 + sw * 5, 102 + sw * 7, b);
  // (stuck: a thick strand of marshmallow from its chest to the one before it)
  if (stuck) piece(g, b, C(124, 102, 179, 98, 13, 9), 0.5);
  piece(
    g,
    b,
    S([
      [32, 90],
      [38, 66],
      [60, 58],
      [108, 58],
      [128, 68],
      [132, 92],
      [126, 116],
      [104, 124],
      [52, 124],
      [36, 116]
    ])
  );
  piece(g, '#FCECEF', E(80, 64, 32, 4.5), 0.4);
  piece(g, '#F4A6C4', E(128, 58, 13, 6, -0.6));
  if (stuck) {
    // its face pressed flat, one cheek up over its eye
    piece(g, WHITE, U(E(144, 76, 24, 28), E(160, 88, 13, 14)));
    piece(g, b, U(E(134, 50, 9, 8), E(146, 47, 9, 8), E(156, 52, 7, 7)));
    for (const [x, r] of [
      [145, 6.5],
      [160, 5.5]
    ]) {
      ink(g, '#fff', E(x, 69, r, r + 1));
      ink(g, DARK, E(x - 1.5, 70, r * 0.5, r * 0.55));
    }
    cheek(g, 160, 86, 8, 7);
    line(g, '#8A3D4C', 2.2, arc(150, 97, 4.5, 1.15 * PI, 1.85 * PI));
    g.restore();
    return;
  }
  piece(g, WHITE, E(146, 76, 28, 25));
  piece(g, b, U(E(138, 52, 9, 8), E(150, 49, 9, 8), E(160, 54, 7, 7)));
  if (joy) {
    shut(g, 156, 72, 5);
    piece(g, '#8A3D4C', E(166, 88, 4, 4.5), 0.4);
  } else if (pull) {
    line(g, DARK, 2.4, [
      [150, 67],
      [158, 71],
      [150, 75]
    ]);
    line(g, '#8A3D4C', 2.4, [
      [160, 89],
      [164, 86],
      [168, 89]
    ]);
  } else if (f === 5) {
    ink(g, '#fff', E(156, 70, 7.5, 10));
    ink(g, DARK, E(157, 70, 3.6, 5.5));
    ink(g, '#8A3D4C', E(165, 87, 4, 5));
  } else {
    eye(g, 156, 70, 5);
    smile(g, 166, 86, 4);
  }
  cheek(g, 152, 84, 7, 5);
  ink(g, '#E888AE', E(171, 77, 3, 2.4));
  g.restore();
}

export const ANIMALS2 = {
  schaap: {
    w: 210,
    h: 190,
    draw: drawSchaap,
    frames: 7,
    size: 1.2,
    does: ['stand', 'walk', 'walk', 'puffed', 'shorn', 'asleep', 'lying']
  },
  lam: { w: 160, h: 160, draw: drawLam, frames: 6, size: 0.75, does: ['stand', 'walk', 'walk', 'leap', 'asleep', 'lying'] },
  bij: { w: 96, h: 88, draw: drawBij, frames: 2, size: 0.22, does: ['wings up', 'wings down'] },
  otter: { w: 200, h: 110, draw: drawOtter, frames: 3, size: 0.5, does: ['float', 'tap', 'dive'] },
  krab: {
    w: 192,
    h: 140,
    draw: drawKrab,
    frames: 4,
    size: 0.5,
    does: ['claws up', 'left high', 'right high', 'dug in']
  },
  meeuw: { w: 180, h: 148, draw: drawMeeuw, frames: 4, size: 0.7, does: ['stand', 'wings up', 'wings down', 'fish'] },
  kapiteinkrab: {
    w: 192,
    h: 140,
    draw: drawKapiteinkrab,
    frames: 7,
    size: 0.54,
    does: ['dug in', 'scuttle', 'scuttle', 'points', 'knock', 'knocks', 'there it is']
  },
  baaimeeuw: {
    w: 180,
    h: 148,
    draw: drawBaaimeeuw,
    frames: 9,
    size: 0.7,
    does: ['stand', 'wings up', 'wings down', 'fish', 'whistle', 'blows', 'blows', 'flies, whistle', 'flies, whistle']
  },
  emmervis: { w: 56, h: 64, draw: drawEmmervis, frames: 1, size: 0.3, thing: true, does: ['tail'] },
  steigermeeuw: {
    w: 180,
    h: 148,
    draw: drawSteigermeeuw,
    frames: 18,
    still: true,
    size: 0.7,
    does: [
      'stand',
      'wings up',
      'wings down',
      'fish',
      'tail out',
      'innocent',
      'innocent, peeks',
      'slurp',
      'slurp',
      'swallowed',
      'tiptoe',
      'tiptoe',
      'caught',
      'innocent, nothing',
      'flies, tail',
      'flies, tail',
      'flies, fish',
      'flies, fish'
    ]
  },
  // (2026-12-23: half as big again, its captain with it: seen without a closer look)
  schildpad: { w: 190, h: 128, draw: drawSchildpad, frames: 4, size: 0.75, does: ['stand', 'walk', 'walk', 'tucked'] },
  landschildpad: {
    w: 222,
    h: 132,
    draw: drawLandschildpad,
    // the top of its head in each drawing, for what it wears (wear.js): in goes the head, in goes the hat
    heads: [[186, 62], [186, 62], [186, 62], null, null, [36, 80], [36, 80], [192, 60], [192, 60], [151, 18]],
    frames: 10,
    size: 0.62,
    does: [
      'stand',
      'walk',
      'walk',
      'eyes in the dark',
      'deep in',
      'out at the back',
      'it notices',
      'fast',
      'fast',
      'sat down'
    ]
  },
  dolfijn: { w: 240, h: 240, draw: drawDolfijn, frames: 3, size: 1.3, does: ['rise', 'top', 'dive'] },
  zeehond: { w: 198, h: 160, draw: drawZeehond, frames: 3, size: 0.8, does: ['lie', 'clap', 'ball'] },
  konijn: { w: 176, h: 176, draw: drawKonijn, frames: 4, size: 0.6, does: ['sit', 'hop', 'land', 'peek'] },
  heuvelkonijn: {
    w: 176,
    h: 176,
    draw: drawHeuvelkonijn,
    frames: 11,
    size: 0.6,
    does: ['sit', 'hop', 'land', 'peek', 'flop', 'one eye', 'dig', 'deep', 'carrot', 'wash', 'hide']
  },
  papegaai: { w: 170, h: 190, draw: drawPapegaai, frames: 3, size: 0.6, does: ['perched', 'wings', 'talk'] },
  flamingo: {
    w: 160,
    h: 250,
    draw: drawFlamingo,
    frames: 10,
    size: 1.15,
    does: [
      ...['one leg', 'head down', 'wings out', 'other leg', 'no leg', 'sits'],
      ...['neck in a loop', 'thinks', 'pulls', 'halfway']
    ]
  },
  pauw: {
    w: 264,
    h: 220,
    draw: drawPauw,
    frames: 4,
    size: 1.2,
    does: ['closed', 'half open', 'fan', 'fan from behind']
  },
  draakje: { w: 240, h: 180, draw: drawDraakje, frames: 4, size: 0.9, does: ['sit', 'smoke ring', 'flame', 'asleep'] },
  zwaan: {
    w: 196,
    h: 172,
    draw: drawZwaan,
    frames: 6,
    size: 0.8,
    does: ['float', 'bow (two make a heart)', 'wings up', 'sails', 'about to sing', 'the horn']
  },
  molenpaard: {
    w: 214,
    h: 182,
    draw: drawMolenpaard,
    frames: 5,
    size: 0.72,
    does: ['cream', 'pink', 'mint', 'lilac', 'butter']
  },
  vlieger: { w: 140, h: 240, draw: drawVlieger, frames: 3, size: 0.9, does: ['straight', 'left', 'right'] },
  suikervogel: {
    w: 156,
    h: 134,
    draw: drawSuikervogel,
    frames: 4,
    size: 0.5,
    does: ['sits', 'wings up', 'wings down', 'peeps']
  },
  lollyslak: {
    w: 212,
    h: 144,
    draw: drawLollyslak,
    frames: 8,
    size: 0.85, // (its door and the light behind it are to be seen without a closer look)
    does: ['out', 'crawls', 'hidden', 'peeks', 'door open', 'door shut', 'light on', 'looks out']
  },
  gomvis: { w: 180, h: 124, draw: drawGomvis, frames: 3, size: 0.4, does: ['swims', 'flips', 'leaps'] },
  spekschaap: {
    w: 196,
    h: 164,
    draw: drawSpekschaap,
    frames: 11,
    size: 1.05, // (flat as a pancake or stuck together: to be seen without a closer look)
    does: [
      ...['stands', 'walk', 'walk', 'bounces', 'pancake', 'half flat', 'tall'],
      ...['stuck', 'stuck', 'pulls', 'foot stuck']
    ]
  },
  duif: { w: 164, h: 140, draw: drawDuif, frames: 4, size: 0.42, does: ['stand', 'pecks', 'wings up', 'wings down'] },
  strandloper: { w: 150, h: 132, draw: drawStrandloper, frames: 4, size: 0.34, does: ['stand', 'run', 'run', 'pecks'] }
};

/* ---------------- walk-through flocks (walkfx.js) ---------------- */

// the pigeon of the village square: a round grey-lilac body, a darker wing with two bars, a shiny mint-and-lilac neck,
// pink feet. 0 stands, 1 pecks (head down to the cobbles), 2 and 3 fly (wings up, wings down, feet tucked)
function drawDuif(g, f) {
  const b = '#AEB2C8',
    b2 = '#9095B0',
    head = '#BCC0D4',
    feet = '#EE98B0',
    fly = f >= 2,
    peck = f === 1;
  if (!fly) {
    piece(g, feet, C(70, 106, 68, 124, 2.6));
    piece(g, feet, E(66, 126, 7, 2.6), 0.5);
    piece(g, feet, C(86, 106, 88, 124, 2.6));
    piece(g, feet, E(91, 126, 7, 2.6), 0.5);
  }
  // the far wing, up or down, behind the body
  if (f === 2)
    piece(
      g,
      b2,
      S([
        [56, 80],
        [50, 24],
        [78, 34],
        [94, 78]
      ])
    );
  if (f === 3)
    piece(
      g,
      b2,
      S([
        [58, 86],
        [60, 130],
        [86, 116],
        [94, 86]
      ])
    );
  // the tail: a fan of dark feathers with a pale tip
  piece(
    g,
    b2,
    P([
      [48, 82],
      [12, 72],
      [14, 96],
      [50, 98]
    ])
  );
  ink(
    g,
    '#E2D6C1',
    P([
      [16, 74],
      [22, 75],
      [23, 95],
      [16, 94]
    ])
  );
  piece(g, b, E(76, 88, 38, 25, -0.12));
  piece(g, '#C6C9DA', E(88, 99, 22, 12, -0.1), 0.5);
  // the head: up, or down at the ground pecking
  const [hx, hy] = peck ? [124, 100] : [116, 50];
  piece(g, b, peck ? C(98, 80, hx - 6, hy - 8, 16, 12) : C(100, 78, hx - 4, hy + 10, 17, 13));
  ink(g, '#9ED9CF', peck ? E(108, 86, 9, 7, 0.6) : E(106, 70, 8, 10, -0.3));
  ink(g, '#BBA6EA', peck ? E(114, 92, 6, 5, 0.6) : E(110, 62, 6, 7, -0.3));
  piece(g, head, E(hx, hy, 17, 15));
  piece(
    g,
    '#4B3D3D',
    P([
      [hx + 14, hy - 2],
      [hx + 28, hy + 3],
      [hx + 14, hy + 6]
    ]),
    0.5
  );
  ink(g, '#F4ECDC', E(hx + 14, hy - 1, 3.4, 2.4));
  eye(g, hx + 4, hy - 3, 4.2);
  ink(g, 'rgba(240,120,150,.35)', E(hx, hy + 7, 5.5, 3.8));
  // the near wing: folded with two dark bars, or spread
  if (fly)
    piece(
      g,
      b,
      f === 2
        ? S([
            [62, 82],
            [64, 16],
            [100, 36],
            [100, 82]
          ])
        : S([
            [62, 84],
            [66, 132],
            [102, 114],
            [100, 84]
          ]),
      0.8
    );
  else {
    piece(
      g,
      b2,
      S([
        [48, 80],
        [84, 72],
        [96, 86],
        [64, 102],
        [44, 94]
      ]),
      0.7
    );
    line(g, '#6E7390', 3, [
      [60, 84],
      [76, 80]
    ]);
    line(g, '#6E7390', 3, [
      [58, 92],
      [78, 88]
    ]);
  }
}

// the sandpiper: a little sandy bird on thin dark legs, white below, a long thin dark beak. It runs on the sand in a blur
// of legs. 0 stands, 1-2 run (legs wide, legs crossed), 3 pecks (beak in the sand)
function drawStrandloper(g, f) {
  const b = '#C9A777',
    b2 = '#A8875C',
    leg = '#4B3D3D',
    peck = f === 3;
  if (f === 1) {
    piece(g, leg, C(68, 92, 50, 118, 2));
    piece(g, leg, C(80, 92, 98, 118, 2));
  } else if (f === 2) {
    piece(g, leg, C(70, 92, 82, 119, 2));
    piece(g, leg, C(78, 92, 64, 119, 2));
  } else {
    piece(g, leg, C(68, 92, 66, 119, 2));
    piece(g, leg, C(80, 92, 82, 119, 2));
  }
  piece(g, leg, E(f === 1 ? 48 : 64, 120, 6, 2), 0.4);
  piece(g, leg, E(f === 1 ? 102 : 84, 120, 6, 2), 0.4);
  piece(
    g,
    b2,
    P([
      [46, 70],
      [16, 62],
      [22, 80],
      [48, 84]
    ])
  );
  piece(g, '#F4ECDC', E(76, 80, 32, 17, -0.1));
  piece(
    g,
    b,
    S([
      [40, 72],
      [70, 58],
      [104, 64],
      [100, 76],
      [70, 80],
      [42, 82]
    ])
  );
  const [hx, hy] = peck ? [112, 86] : [104, 52];
  piece(g, '#F4ECDC', peck ? C(96, 72, hx - 4, hy - 6, 12, 10) : C(98, 70, hx - 2, hy + 8, 12, 10));
  piece(g, b, E(hx, hy, 15, 13));
  piece(g, '#F4ECDC', E(hx + 4, hy + 6, 10, 6), 0.3);
  piece(
    g,
    leg,
    peck ? C(hx + 10, hy + 4, hx + 24, hy + 30, 2.4, 1.4) : C(hx + 12, hy + 2, hx + 38, hy + 6, 2.4, 1.4),
    0.5
  );
  eye(g, hx + 5, hy - 3, 3.8);
  ink(g, 'rgba(240,120,150,.35)', E(hx + 1, hy + 6, 4.5, 3.2));
  piece(
    g,
    b2,
    S([
      [44, 70],
      [78, 62],
      [94, 70],
      [64, 84],
      [42, 80]
    ]),
    0.6
  );
}
