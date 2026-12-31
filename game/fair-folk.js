// The six who came to the fair's square to surprise her (docs/islands/regenboog-fair-plan.md, steps 6 and 14). They live nowhere
// else in the game. Only their drawings; where they stand and what they do is in fair-guests.js. All face right.
import { E, S, C, U, P, piece, ink, line, eye } from './cut.js';

const PI = Math.PI,
  DARK = '#33262E',
  WHITE = '#FCF8F1',
  CREAM = '#F4ECDC',
  ROSE = '#E8798F',
  GOLD = '#E6B748',
  MINT = '#7FCABB',
  LILAC = '#BBA6EA',
  PLUM = '#6B5277';
const strip = (pts, ...rs) => U(...pts.slice(1).map((q, i) => C(...pts[i], ...q, rs[i] ?? rs.at(-1), rs[i + 1] ?? rs.at(-1))));
const cheek = (g, x, y, rx = 7, ry = 5) => ink(g, 'rgba(240,120,150,.4)', E(x, y, rx, ry));
/** an eye in side view: open, 'shut' (a curve down) or 'glad' (a curve up) */
const look = (g, x, y, r, how) => {
  if (!how || how === 'open') return eye(g, x, y, r);
  const up = how === 'glad' ? 1 : -1;
  line(g, DARK, 2.6, Array.from({ length: 7 }, (_, i) => {
    const a = (i / 6 - 0.5) * 2.2;
    return [x + Math.sin(a) * r * 1.25, y + up * (0.6 - Math.cos(a)) * r * 1.2];
  }));
};
/** what fn prints stays inside `shape` */
const within = (g, shape, fn) => {
  if (!g.colour) return;
  g.save();
  g.beginPath();
  shape(g);
  g.clip();
  fn();
  g.restore();
};
const smile = (g, x, y, r, w = 2.2) =>
  line(g, '#8A3D4C', w, Array.from({ length: 6 }, (_, i) => [x + Math.cos(0.5 + i * 0.4) * r, y + Math.sin(0.5 + i * 0.4) * r]));

/* ---------------- the baby elephant, and the tub of suds it blows bubbles from ---------------- */
// 0 stands, 1 trunk in the tub, 2 cheeks full, 3 blows, 4 foam all over its head, 5 glad
const drawOlifant = (g, f) => {
  const c = '#A9BDCE',
    c2 = '#8FA5B9',
    pink = '#F0BFC8',
    foam = '#F7FBFF';
  // (the tub: behind the trunk)
  const tub = P([[212, 160], [262, 160], [256, 202], [218, 202]]);
  piece(g, foam, U(E(222, 158, 12, 10), E(238, 152, 14, 12), E(253, 158, 11, 9)), 0.5);
  if (f !== 1) piece(g, ROSE, tub);
  const legs = (x, col) => {
    piece(g, col, C(x, 146, x, 190, 15, 14));
    for (const i of [-1, 0, 1]) ink(g, WHITE, E(x + i * 8, 200, 3.4, 3));
  };
  piece(g, c2, strip([[42, 112], [26, 128], [24, 146]], 4, 3, 3));
  piece(g, c2, E(23, 150, 6, 7), 0.5);
  legs(80, c2);
  legs(140, c2);
  piece(g, c, E(102, 116, 62, 48));
  legs(62, c);
  legs(122, c);
  // a cloth for the fair on its back
  const cloth = S([[66, 72], [96, 62], [124, 72], [130, 112], [98, 122], [64, 112]]);
  piece(g, LILAC, cloth, 0.6);
  within(g, cloth, () => {
    for (const [x, y] of [[80, 86], [98, 80], [115, 88], [88, 104], [108, 104]]) ink(g, '#F6E3A8', E(x, y, 4.5, 4.5));
  });
  const tilt = f === 3 ? -0.14 : f === 1 ? 0.12 : f === 5 ? -0.08 : 0;
  g.save();
  g.translate(160, 90);
  g.rotate(tilt);
  // the trunk first, so that the head lies over where it begins
  const trunk = {
    0: [[34, 8], [50, 26], [46, 48], [58, 60]],
    1: [[34, 8], [54, 18], [66, 44], [66, 82]],
    2: [[34, 8], [52, 22], [56, 40], [72, 42]],
    3: [[34, 4], [54, 4], [68, -10], [66, -34]],
    4: [[34, 8], [50, 26], [46, 48], [58, 60]],
    5: [[34, 4], [54, 0], [64, -16], [54, -32]]
  }[f];
  piece(g, c, strip(trunk, 17, 13, 11, 10));
  piece(g, c, E(0, 0, 46, 43));
  const full = f === 2 || f === 3;
  if (full) piece(g, c, E(26, 16, 21, 18), 0.4);
  piece(g, c2, S([[-14, -34], [-46, -38], [-62, -8], [-50, 30], [-24, 32], [-8, 0]]));
  ink(g, pink, S([[-20, -25], [-42, -27], [-52, -6], [-43, 20], [-26, 22], [-16, 0]]));
  look(g, 16, -8, 5.2, f === 3 || f === 4 ? 'shut' : f === 5 ? 'glad' : 'open');
  cheek(g, 18, 12, 8, 6);
  if (f === 0 || f === 5 || f === 4) smile(g, 22, 20, 8);
  if (f === 4)
    piece(g, foam, U(E(-22, -40, 17, 14), E(0, -48, 20, 17), E(22, -40, 16, 14), E(36, -26, 11, 10), E(38, 30, 12, 10), E(26, 38, 11, 10), E(46, 42, 9, 8)), 0.7);
  else {
    // a little paper hat
    piece(g, GOLD, P([[-14, -36], [14, -40], [-6, -72]]), 0.7);
    ink(g, ROSE, U(E(-4, -46, 3.4, 3.4), E(4, -44, 3, 3), E(-5, -57, 2.8, 2.8)));
    piece(g, ROSE, E(-6, -72, 6, 6), 0.4);
  }
  g.restore();
  if (f === 1) piece(g, ROSE, tub);
  within(g, tub, () => {
    g.fillStyle = CREAM;
    for (const x of [222, 238, 254]) g.fillRect(x - 3.5, 150, 7, 60);
  });
  piece(g, '#C95F76', C(212, 162, 262, 162, 4), 0.4);
};

/* ---------------- the giraffe: whatever it swallows is seen going down ---------------- */
// 0 stands, 1 mouth open to the sky, 2 chews, 3..9 one lump going down, 10..16 a huge one, 17 round belly, 18 glad
export const GULP = 7;
const NECK = [[140, 104], [134, 134], [126, 166], [116, 198], [106, 232]];
const onNeck = k => {
  const t = Math.max(0, Math.min(0.999, k)) * (NECK.length - 1),
    i = Math.floor(t),
    a = NECK[i],
    b = NECK[i + 1];
  return [a[0] + (b[0] - a[0]) * (t - i), a[1] + (b[1] - a[1]) * (t - i)];
};
const drawGiraf = (g, f) => {
  const c = '#F3D186',
    c2 = '#DDB664',
    spot = '#D08F4E',
    small = f >= 3 && f < 3 + GULP,
    big = f >= 3 + GULP && f < 3 + 2 * GULP,
    round = f === 17,
    k = small ? (f - 3) / (GULP - 1) : big ? (f - 3 - GULP) / (GULP - 1) : -1;
  piece(g, c2, strip([[40, 246], [24, 268], [24, 298]], 4, 3, 3));
  piece(g, spot, E(24, 304, 6, 10), 0.5);
  const leg = (x, col) => {
    piece(g, col, C(x, 276, x, 376, 11, 9));
    piece(g, '#8D6A48', P([[x - 10, 374], [x + 11, 374], [x + 12, 390], [x - 11, 390]]), 0.5);
  };
  leg(66, c2);
  leg(114, c2);
  const neck = strip([[144, 84], ...NECK, [98, 256]], 14, 14, 15, 17, 20, 24, 28),
    body = round ? E(84, 268, 62, 52) : E(82, 258, 54, 38);
  piece(g, c, U(body, neck, ...(k >= 0 ? [E(...onNeck(k), big ? 38 : 27, big ? 34 : 23)] : [])));
  leg(50, c);
  leg(98, c);
  within(g, U(body, neck, ...(k >= 0 ? [E(...onNeck(k), big ? 38 : 27, big ? 34 : 23)] : [])), () => {
    for (const [x, y, a, b] of [[142, 112, 8, 9], [126, 134, 7, 9], [134, 158, 9, 9], [114, 180, 8, 10], [126, 200, 9, 9], [102, 216, 9, 9], [112, 240, 12, 10], [82, 236, 12, 9], [56, 246, 11, 10], [92, 266, 13, 10], [64, 274, 12, 10], [116, 270, 9, 9], [38, 266, 8, 9]])
      ink(g, spot, S([[x - a, y - b * 0.6], [x, y - b * 1.3], [x + a * 1.2, y - b * 0.5], [x + a, y + b], [x - a * 0.6, y + b * 1.1]]));
  });
  // the head
  const up = f === 1;
  g.save();
  g.translate(144, 78);
  g.rotate(up ? -0.75 : f === 18 ? -0.12 : 0);
  for (const x of [-10, 4]) {
    piece(g, c2, C(x, -18, x - 3, -40, 3.6, 3.2), 0.5);
    piece(g, spot, E(x - 3, -43, 6, 6), 0.5);
  }
  piece(g, c2, S([[-16, -14], [-42, -24], [-44, -8], [-20, 0]]), 0.6);
  if (up) piece(g, '#E9C0A8', C(14, 14, 36, 24, 9, 9), 0.4);
  piece(g, c, S([[-22, -10], [-6, -28], [18, -22], [32, -8], [46, 0], [48, 14], [30, 20], [6, 20], [-18, 16]]));
  piece(g, '#F6E0C0', f === 2 ? E(38, 7, 17, 14) : E(38, 6, 15, 12), 0.5);
  ink(g, '#B08058', E(45, 1, 2.2, 2));
  look(g, 10, -6, 5, up || f === 2 || round ? 'shut' : f === 18 ? 'glad' : 'open');
  cheek(g, 14, 8, 7, 5);
  if (!up && f !== 2) smile(g, 36, 8, 6, 2);
  g.restore();
  // a bow tie for the fair
  if (k < 0 || k > 0.4) {
    piece(g, LILAC, P([[134, 116], [112, 104], [114, 128]]), 0.6);
    piece(g, LILAC, P([[136, 116], [158, 106], [157, 130]]), 0.6);
    piece(g, PLUM, E(135, 117, 6, 6), 0.4);
  }
};

/* ---------------- the hippo who dances ---------------- */
// 0 stands, 1 on her toes, 2 on the other toe, 3 giddy, 4 the great leap, 5 sits on her bottom, 6 bows, glad
const drawNijlpaard = (g, f) => {
  const c = '#B9A7CF',
    c2 = '#A08DB9',
    pink = '#F4A6C4',
    shoe = '#E8798F',
    toes = f === 1 || f === 2,
    leap = f === 4,
    sit = f === 5,
    dy = sit ? 20 : toes ? -6 : leap ? -8 : 0;
  g.save();
  g.translate(0, dy);
  const leg = (col, a, b, r = 17) => {
    piece(g, col, C(...a, ...b, r, r - 2));
    const an = Math.atan2(b[1] - a[1], b[0] - a[0]);
    piece(g, shoe, E(b[0] + Math.cos(an) * 7, b[1] + Math.sin(an) * 7, 17, 12, toes || leap ? an : 0), 0.5);
  };
  if (sit) {
    leg(c2, [96, 184], [146, 176], 16);
  } else if (leap) {
    leg(c2, [70, 184], [24, 200]);
    leg(c, [120, 184], [168, 190]);
  } else if (toes) {
    leg(c2, f === 1 ? [118, 184] : [80, 184], f === 1 ? [150, 200] : [46, 200], 15);
    leg(c, [100, 186], [100, 216]);
  } else {
    leg(c2, [76, 186], [74, 214]);
    leg(c, [122, 186], [124, 214]);
  }
  // the arm at the back
  const arm = (col, ...p) => piece(g, col, strip(p, 13, 11, 10));
  if (toes || leap) arm(c2, [128, 116], [160, 92], [150, 40]);
  else if (f === 3) arm(c2, [134, 126], [166, 118], [186, 130]);
  else if (f === 6) arm(c2, [130, 126], [160, 104], [172, 74]);
  else arm(c2, [134, 126], [156, 148], [140, 168]);
  piece(g, c, E(98, 144, 54, 54));
  // the tutu: stiff paper, folded
  const wide = toes ? 92 : leap ? 88 : 78,
    lift = leap ? -14 : toes ? -4 : 0,
    edge = Array.from({ length: 23 }, (_, i) => {
      const a = (i / 22) * PI,
        r = i % 2 ? 1 : 0.84;
      return [98 - Math.cos(a) * wide * r, 160 + lift + Math.sin(a) * 34 * r];
    });
  piece(g, '#E98FB2', P([...edge.map(([x, y]) => [x, y + 6]), [98 + wide * 0.8, 152 + lift], [98 - wide * 0.8, 152 + lift]]), 0.6);
  piece(g, pink, P([...edge, [98 + 50, 142], [98 - 50, 142]]), 0.6);
  for (let i = 2; i < 21; i += 3) {
    const a = (i / 22) * PI;
    line(g, '#E98FB2', 2, [[98 - Math.cos(a) * 46, 150], [98 - Math.cos(a) * wide * 0.8, 160 + lift + Math.sin(a) * 27]]);
  }
  if (sit) leg(c, [92, 178], [142, 194], 16);
  // the head: a big round one, the nose glued on its end
  const tilt = f === 3 ? 0.2 : f === 6 ? 0.16 : leap || toes ? -0.12 : 0;
  g.save();
  g.translate(112, 78);
  g.rotate(tilt);
  piece(g, c2, E(-26, -38, 11, 12), 0.6);
  piece(g, c, E(12, -44, 11, 12), 0.6);
  ink(g, pink, E(12, -44, 5.5, 6.5));
  piece(g, c, E(0, 0, 48, 42));
  piece(g, '#C9B9DB', E(34, 18, 34, 26), 0.6);
  ink(g, '#8B78A6', E(52, 6, 3.6, 3));
  look(g, 14, -12, 5.4, toes || f === 3 ? 'shut' : leap || f === 6 ? 'glad' : 'open');
  cheek(g, 8, 8, 8, 6);
  if (sit) ink(g, '#8A3D4C', E(46, 28, 5, 5));
  else smile(g, 40, 22, 10, 2.4);
  // a flower by her ear
  for (let i = 0; i < 5; i++) piece(g, WHITE, E(-8 + Math.cos(i * 1.257) * 9, -42 + Math.sin(i * 1.257) * 9, 7, 7), 0.3);
  piece(g, GOLD, E(-8, -42, 5.5, 5.5), 0.3);
  g.restore();
  if (toes || leap) arm(c, [66, 118], [34, 88], [54, 36]);
  else if (f === 3) arm(c, [62, 126], [32, 122], [12, 136]);
  else if (f === 6) arm(c, [64, 128], [50, 150], [84, 160]);
  else if (sit) arm(c, [58, 134], [36, 156], [32, 178]);
  else arm(c, [62, 128], [44, 150], [64, 166]);
  g.restore();
};

/* ---------------- the kangaroo, her pouch full of popcorn ---------------- */
// 0 stands, 1 crouches, 2 leaps, 3 her little one looks out, popcorn on its head, 4 it throws its arms up, 5 glad, 6 the pouch empty
export const corn = (x, y, r = 8) => U(E(x - r * 0.5, y, r * 0.7, r * 0.6), E(x + r * 0.5, y + r * 0.1, r * 0.7, r * 0.65), E(x, y - r * 0.5, r * 0.7, r * 0.65));
const drawKangoeroe = (g, f) => {
  const c = '#D9A175',
    c2 = '#C0875B',
    belly = '#F6E3C8',
    down = f === 1,
    leap = f === 2,
    joey = f === 3 || f === 4;
  g.save();
  g.translate(0, down ? 32 : leap ? 8 : 16);
  // tail, and the far leg
  piece(g, c2, leap ? strip([[70, 196], [40, 206], [12, 190]], 17, 11, 6) : strip([[74, 206], [44, down ? 222 : 238], [12, down ? 224 : 240]], 17, 11, 6));
  if (leap) piece(g, c2, strip([[100, 204], [84, 232], [54, 244]], 15, 9, 8));
  else piece(g, c2, C(112, down ? 226 : 242, 150, down ? 226 : 242, 8, 7));
  piece(g, c, S([[104, 96], [138, 92], [152, 132], [156, 186], [130, 226], [84, 228], [62, 196], [76, 146]]));
  ink(g, belly, S([[128, 104], [146, 112], [154, 160], [146, 206], [122, 214], [112, 160]]));
  // the arm at the back
  piece(g, c2, f === 5 || leap || joey ? strip([[142, 126], [168, 112], [178, 90]], 8, 7, 7) : strip([[142, 126], [164, 138], [176, 128]], 8, 7, 7));
  // (the inside of the pouch)
  piece(g, c2, S([[100, 160], [130, 154], [163, 162], [160, 190], [132, 206], [104, 194]]), 0.4);
  // popcorn, or her little one, out of the pouch
  if (joey) {
    const y = f === 4 ? 136 : 148;
    piece(g, c2, E(116, y - 28, 7, 16, -0.3), 0.4);
    piece(g, c2, E(138, y - 29, 7, 16, 0.25), 0.4);
    if (f === 4) for (const s of [-1, 1]) piece(g, '#E3B088', C(128 + s * 12, y + 22, 128 + s * 38, y - 4, 7, 6.5), 0.5);
    piece(g, '#E9BC95', E(128, y, 24, 21), 0.7);
    piece(g, belly, E(143, y + 6, 12, 9), 0.4);
    ink(g, DARK, E(152, y + 2, 3, 2.6));
    look(g, 131, y - 3, 4.2, f === 4 ? 'glad' : 'open');
    cheek(g, 126, y + 8, 5, 4);
    piece(g, WHITE, corn(126, y - 21, 11), 0.5);
    ink(g, '#F1CF6B', E(126, y - 19, 3.4, 2.8));
  } else if (f !== 6)
    for (const [x, y, r] of [[108, 158, 10], [124, 150, 11], [141, 152, 11], [155, 160, 9], [116, 164, 10], [133, 162, 11], [148, 166, 10]]) {
      piece(g, WHITE, corn(x, y, r), 0.4);
      ink(g, '#F1CF6B', E(x, y + 1, 3.2, 2.6));
    }
  const pouch = S([[98, 164], [130, 170], [164, 164], [162, 198], [134, 216], [102, 202]]);
  piece(g, '#E9BE92', pouch, 0.8);
  line(g, '#C98F62', 2.4, [[104, 172], [130, 177], [157, 172]]);
  // the big leg in front
  if (leap) {
    piece(g, c, E(94, 196, 32, 26, 0.5));
    piece(g, c, strip([[88, 208], [62, 230], [28, 234]], 14, 9, 8));
  } else {
    piece(g, c, E(92, down ? 206 : 208, 34, 28));
    piece(g, c, C(80, down ? 230 : 246, 132, down ? 230 : 246, 9, 8));
  }
  piece(g, c, f === 5 || leap ? strip([[122, 128], [104, 104], [112, 78]], 9, 7, 7) : joey ? strip([[112, 124], [88, 134], [82, 158]], 9, 7, 7) : strip([[122, 128], [140, 146], [160, 142]], 9, 7, 7));
  // the head
  g.save();
  g.translate(134, 72);
  g.rotate(leap ? -0.12 : down ? 0.1 : 0);
  piece(g, c2, E(-22, -40, 10, 25, -0.32), 0.6);
  piece(g, c, E(4, -44, 10, 25, 0.12), 0.6);
  ink(g, '#F0BFC0', E(4, -42, 5, 17, 0.12));
  piece(g, c, S([[-26, 4], [-22, -20], [2, -27], [22, -14], [42, 0], [44, 14], [28, 22], [0, 26], [-20, 20]]));
  piece(g, belly, E(34, 9, 15, 12), 0.5);
  ink(g, DARK, E(45, 3, 4, 3.4));
  look(g, 10, -4, 5, leap || f === 5 || joey ? 'glad' : down ? 'shut' : 'open');
  cheek(g, 12, 10, 7, 5);
  smile(g, 32, 11, 6, 2);
  g.restore();
  g.restore();
};

/* ---------------- the zebra: the only one who stayed black and white ---------------- */
// 0 black stripes; 1..5 more and more of them in colour, from the nose on; 6 dots; 7 and 8 shakes; 9 all of it round its ankles;
// 10 the same, looking the other way; 11 glad; 12..15 half a trot (the other half looks the same); 16 its nose in the flowers;
// 17 a petal on its nose
const GAY = ['#E8798F', '#EE9A5C', '#EBC04F', '#8CC27E', '#6FB9D6', '#A98BE0'];
const drawZebra = (g, f) => {
  const c = '#FBF5EA',
    c2 = '#E6DCCB',
    ink0 = '#4B3D47',
    bare = f === 9 || f === 10,
    shake = f === 7 ? 1 : f === 8 ? -1 : 0,
    trot = f >= 12 && f <= 15 ? (f - 12) / 4 : -1,
    sniff = f === 16,
    gay = f >= 1 && f <= 5 ? f * 3 : f === 6 || shake ? 99 : 0,
    col = i => (i < gay ? GAY[i % 6] : ink0);
  const socks = (x, y0) => {
    for (let i = 0; i < 4; i++) piece(g, GAY[(i + (x > 100 ? 2 : 0)) % 6], E(x, y0 - i * 7, 16 - i * 1.4, 6), 0.4);
  };
  const leg = (x, body, far) => {
    // (two legs across from each other stand and go back under it, the other two swing forward)
    const stands = far === x > 100,
      s = trot >= 0 ? (stands ? 1 : -1) * (20 - 40 * trot) : shake * (far ? -5 : 5),
      up = trot >= 0 && !stands ? Math.sin(trot * PI) * 9 : 0,
      shape = C(x, 124, x + s, 182 - up, 11, 9);
    piece(g, body, shape);
    if (!bare) within(g, shape, () => [140, 156, 170].forEach((y, i) => ink(g, f === 6 ? 'rgba(0,0,0,0)' : col(9 + i * 2), P([[x - 16, y], [x + 16, y - 3], [x + 16, y + 4], [x - 16, y + 7]]))));
    piece(g, '#6B5A68', P([[x + s - 10, 180 - up], [x + s + 10, 180 - up], [x + s + 12, 194 - up], [x + s - 11, 194 - up]]), 0.5);
    if (bare) socks(x, 184);
  };
  // the tail
  piece(g, c2, strip([[46, 96], [28, 108], [24, 130]], 5, 4, 4));
  piece(g, bare ? c2 : col(16), E(23, 136, 7, 12), 0.5);
  leg(72, c2, true);
  leg(134, c2, true);
  const body = U(E(98, 106, 56, 32), S(sniff ? [[112, 118], [108, 84], [138, 60], [172, 60], [176, 88], [150, 116]] : [[112, 118], [112, 84], [134, 48], [162, 44], [164, 74], [150, 112]]));
  piece(g, c, body);
  within(g, body, () => {
    if (bare) return;
    if (f === 6) {
      for (const [i, [x, y]] of [[142, 64], [152, 86], [130, 84], [136, 104], [116, 98], [110, 122], [96, 88], [90, 110], [76, 92], [72, 116], [58, 102], [152, 62], [122, 118]].entries()) ink(g, GAY[i % 6], E(x, y, 7, 7));
      return;
    }
    // (bent like the back they go round; shaking they all hang askew)
    const bands = [[150, 58, 0.5], [142, 72, 0.6], [136, 88, 0.75], [128, 104, 1], [114, 106, 1.35], [99, 106, 1.55], [84, 106, 1.65], [69, 106, 1.8], [55, 106, 2]];
    bands.forEach(([x, y, a], i) => ink(g, col(3 + i), S([[-6, -44], [2, -44], [6, 0], [1, 44], [-5, 44], [-1, 0]].map(([p, q]) => {
      const t = a - PI / 2 + shake * 0.3;
      return [x + p * Math.cos(t) - q * Math.sin(t), y + p * Math.sin(t) + q * Math.cos(t)];
    }))));
  });
  leg(60, c, false);
  leg(122, c, false);
  // the mane, cut like a brush
  for (let i = 0; i < 7; i++) {
    const x = 152 - i * 7.4,
      y = 26 + i * i * 1.15 + i * 3;
    piece(g, bare ? c2 : i % 2 ? '#EFE4D2' : col(i), E(x + shake * 3 - 3 + (sniff ? 11 - i * 1.6 : 0), y - 2 + (sniff ? 17 - i * 2.4 : 0), 8, 13, -0.5 - i * 0.07), 0.4);
  }
  // the head
  g.save();
  g.translate(sniff ? 171 : 160, sniff ? 73 : 54);
  g.rotate(shake * 0.16 + (f === 10 ? 0.12 : sniff ? 0.3 : 0));
  piece(g, c, E(-10, -28, 7, 13, -0.25), 0.6);
  ink(g, '#F0BFC8', E(-10, -27, 3.4, 8, -0.25));
  const head = S([[-22, -4], [-16, -24], [6, -28], [24, -14], [42, 2], [44, 18], [28, 26], [4, 24], [-16, 16]]);
  piece(g, c, head);
  within(g, head, () => {
    if (bare || f === 6) return;
    for (const [i, x] of [[1, 22], [2, -14]]) ink(g, col(i), S([[x - 4, -34], [x + 3, -34], [x + 1, -12], [x - 2, -12]]));
    ink(g, col(0), S([[2, -34], [8, -34], [7, -18], [4, -18]]));
  });
  piece(g, '#8B7385', E(35, 13, 15, 13), 0.6);
  ink(g, '#5B4654', E(42, 7, 2.4, 2.2));
  look(g, 9, -5, 5, shake || sniff ? 'shut' : f === 11 || f === 17 || f === 5 || f === 6 ? 'glad' : 'open');
  cheek(g, 10, 10, bare ? 10 : 7, bare ? 7 : 5);
  if (bare) ink(g, '#8A3D4C', E(38, 19, 3, 3));
  if (f === 17) piece(g, '#F08FB0', S([[30, 4], [33, -8], [44, -10], [52, -1], [46, 8], [36, 9]]), 0.5);
  g.restore();
};

/* ---------------- she who walks on stilts ---------------- */
// 0 stands high up, 1 and 2 one leg lifted, swaying left and right, 3 4 5 down she comes, 6 as small as anybody, 7 waves, 8 glad, high up,
// 9..12 half a stride (the other half looks the same), 13 her hat in the air
const DROP = [0, 0, 0, 60, 120, 172, 186, 186, 0];
const drawStelten = (g, f) => {
  const sk = '#C99168',
    sk2 = '#B07B55',
    coat = '#5FB3A6',
    coat2 = '#4A978B',
    hair = '#4B3037',
    drop = DROP[f] ?? 0,
    low = f === 6 || f === 7,
    sway = f === 1 ? -1 : f === 2 ? 1 : 0,
    stride = f >= 9 && f <= 12 ? (f - 9) / 4 : -1,
    hat = f === 13,
    top = 192 + drop + (stride >= 0 ? Math.abs(Math.cos(stride * PI)) * 5 : 0);
  // the trousers, as long as she is high; low down they lie in folds
  const trouser = (x, side) => {
    const lifted = sway && side === sway,
      fx = x + side * 6 - (lifted ? -side * 26 : 0),
      fy = lifted ? 372 : 414;
    if (drop < 100) {
      const t = P([[x - 17, top - 4], [x + 17, top - 4], [fx + 15, fy - 6], [fx - 15, fy - 6]]);
      piece(g, CREAM, t);
      within(g, t, () => {
        for (const d of [-9, 5]) ink(g, ROSE, P([[x + d - 2, top - 10], [x + d + 6, top - 10], [fx + d + 6, fy], [fx + d - 2, fy]]));
      });
    } else {
      const n = low ? 3 : 5,
        h = (414 - top) / n;
      for (let i = n - 1; i >= 0; i--) piece(g, i % 2 ? CREAM : ROSE, E(x + side * 4 + (i % 2 ? 3 : -3), top + h * (i + 0.5), 24 - i, h * 0.72), 0.5);
    }
    piece(g, PLUM, U(E(fx + 7, fy, 20, 9), P([[fx - 13, fy - 8], [fx + 9, fy - 8], [fx + 9, fy + 8], [fx - 13, fy + 8]])), 0.6);
  };
  // (walking she is seen from the side: one stilt stands and goes back under her, the other swings past it)
  const step = (x, dx, up) => {
    const fx = 97 + dx,
      fy = 414 - up,
      t = P([[x - 18, top - 4], [x + 18, top - 4], [fx + 14, fy - 6], [fx - 14, fy - 6]]);
    piece(g, CREAM, t);
    within(g, t, () => {
      for (const d of [-9, 5]) ink(g, ROSE, P([[x + d - 2, top - 10], [x + d + 6, top - 10], [fx + d + 6, fy], [fx + d - 2, fy]]));
    });
    piece(g, PLUM, U(E(fx + 7, fy, 20, 9), P([[fx - 13, fy - 8], [fx + 9, fy - 8], [fx + 9, fy + 8], [fx - 13, fy + 8]])), 0.6);
  };
  if (stride >= 0) {
    step(101, -42 + 84 * stride, Math.sin(stride * PI) * 16);
    step(93, 42 - 84 * stride, 0);
  } else {
    trouser(82, -1);
    trouser(112, 1);
  }
  g.save();
  g.translate(97, top);
  g.rotate(sway * -0.1);
  const arm = (col, ...p) => {
    piece(g, col, strip(p, 11, 10, 9));
    const [a, b] = p.at(-1);
    piece(g, sk, E(a, b, 10, 10), 0.5);
  };
  const up = f === 8 || f === 7;
  // the tails of her coat, and the arm at the back
  piece(g, coat2, P([[-30, -30], [30, -30], [36, 34], [18, 24], [0, 4], [-18, 24], [-36, 34]]));
  if (sway || (drop && !low)) arm(coat2, [22, -56], [50, -66 - sway * 14], [74, -62 - sway * 26]);
  else if (up || hat) arm(coat2, [22, -56], [46, -76], [54, -108]);
  else arm(coat2, [22, -56], [42, -36], [46, -10]);
  piece(g, coat, S([[-26, -72], [26, -72], [32, -30], [28, 8], [-28, 8], [-32, -30]]));
  piece(g, WHITE, P([[-7, -70], [21, -70], [9, -34]]), 0.4);
  for (const y of [-22, -8]) piece(g, GOLD, E(9, y, 4, 4), 0.3);
  if (sway || (drop && !low)) arm(coat, [-22, -56], [-50, -66 + sway * 14], [-74, -62 + sway * 26]);
  else if (f === 8) arm(coat, [-22, -56], [-46, -76], [-54, -108]);
  else arm(coat, [-22, -56], [-40, -36], [-38, -10]);
  // the head: a big round one, dark curls, a tall hat
  g.translate(2, -108);
  piece(g, hair, U(...[[-32, -8], [-37, 12], [-28, 30], [34, -6], [38, 14], [30, 30]].map(([x, y]) => E(x, y, 14, 14))));
  piece(g, sk2, E(-24, 8, 6, 8), 0.5);
  piece(g, sk, E(2, 0, 36, 35));
  piece(g, hair, U(...[[-22, -22], [-6, -30], [12, -31], [27, -22]].map(([x, y]) => E(x, y, 12, 9))), 0.6);
  const glad = up || sway || hat;
  look(g, 23, 2, 4.6, glad ? 'glad' : 'open');
  look(g, 4, 2, 4.2, glad ? 'glad' : 'open');
  ink(g, sk2, E(15, 9, 3.4, 2.6));
  cheek(g, -4, 13, 6, 4.4);
  cheek(g, 29, 13, 5, 4);
  if (drop && !low) ink(g, '#8A3D4C', E(14, 20, 5, 6));
  else smile(g, 14, 13, 8.5, 2.4);
  if (hat) {
    // (all her curls; and the hat by its brim in her hand)
    piece(g, hair, U(...[[-14, -34], [3, -39], [20, -34]].map(([x, y]) => E(x, y, 13, 11))), 0.6);
    g.translate(50, -2);
  }
  g.rotate(-0.06);
  piece(g, PLUM, P([[-20, -30], [26, -30], [31, -76], [-25, -76]]), 0.8);
  piece(g, ROSE, P([[-21, -36], [27, -36], [28, -47], [-22, -47]]), 0.4);
  piece(g, PLUM, C(-34, -29, 40, -29, 5.5), 0.7);
  piece(g, GOLD, U(...[0, 1, 2, 3, 4].map(i => E(-13 + Math.cos(i * 1.257) * 6, -42 + Math.sin(i * 1.257) * 6, 5, 5))), 0.4);
  g.restore();
};

export const FOLK = {
  olifant: { w: 276, h: 214, size: 1.3, frames: 6, still: true, draw: drawOlifant },
  giraf: { w: 204, h: 400, size: 2.55, frames: 19, still: true, draw: drawGiraf },
  nijlpaard: { w: 206, h: 236, size: 1.42, frames: 7, still: true, draw: drawNijlpaard },
  kangoeroe: { w: 196, h: 280, size: 1.7, frames: 7, still: true, draw: drawKangoeroe },
  zebra: { w: 216, h: 206, size: 1.3, frames: 18, still: true, draw: drawZebra },
  stelten: { w: 200, h: 432, size: 2.75, frames: 14, still: true, draw: drawStelten }
};

/* ---------------- what they throw about: an apple, a melon, a piece of popcorn, a bubble ---------------- */
export const BITS = {
  appel: {
    w: 60,
    h: 66,
    size: 0.26,
    draw(g) {
      piece(g, '#8D6A48', C(31, 18, 35, 8, 2.6), 0.5);
      piece(g, '#7FAE58', E(42, 12, 9, 5, -0.4), 0.5);
      piece(g, '#E0525C', U(E(23, 36, 14, 18), E(37, 36, 14, 18)));
      ink(g, 'rgba(255,255,255,.55)', E(19, 29, 3.4, 5.5, 0.4));
    }
  },
  meloen: {
    w: 130,
    h: 104,
    size: 0.6,
    draw(g) {
      const m = E(65, 54, 54, 40);
      piece(g, '#8D6A48', C(65, 16, 70, 7, 3), 0.5);
      piece(g, '#6FAE62', m);
      within(g, m, () => {
        for (const x of [20, 42, 65, 88, 110]) ink(g, '#4C8A4D', S([[x - 5, 8], [x + 4, 8], [x + (x - 65) * 0.24 + 7, 54], [x + 4, 100], [x - 5, 100], [x + (x - 65) * 0.24 - 6, 54]]));
      });
      ink(g, 'rgba(255,255,255,.4)', E(38, 34, 8, 4.5, -0.6));
    }
  },
  popcorn: {
    w: 44,
    h: 42,
    size: 0.2,
    draw(g) {
      piece(g, WHITE, corn(22, 23, 17));
      ink(g, '#F1CF6B', E(22, 25, 5.5, 4.5));
    }
  },
  bel: {
    w: 120,
    h: 120,
    size: 1,
    draw(g) {
      piece(g, '#CFE8F3', E(60, 60, 49, 49));
      ink(g, '#E6F5FB', E(57, 56, 39, 39));
      ink(g, '#F6DDEB', S([[84, 34], [98, 58], [88, 86], [80, 88], [90, 60], [80, 40]]));
      ink(g, '#FFFFFF', E(40, 38, 8, 12, 0.7));
      ink(g, '#FFFFFF', E(76, 82, 4, 5, 0.7));
    }
  }
};
