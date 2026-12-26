// Who always sits in the swing ride (fair-swings.js) already. They live nowhere else in the game. Each has four drawings, and the wind picks
// which: 0 it hangs still, 1 it begins, 2 and 3 flat out, one after the other. All face right.
//   the ostrich      sits with its eyes shut, and then a bird that cannot fly, flies
//   the guinea pig   a heap of hair, until the wind blows it back and there is somebody in there
//   the bat          hangs under its chair asleep, as bats do, and lets go of its wings
// `at` is the point of the drawing that sits on the chair (for the bat: that holds on to it).
import { E, S, C, U, P, piece, ink, line, eye } from './cut.js';

const DARK = '#33262E',
  WHITE = '#FCF8F1',
  CREAM = '#F4ECDC';
const strip = (pts, ...rs) => U(...pts.slice(1).map((q, i) => C(...pts[i], ...q, rs[i] ?? rs.at(-1), rs[i + 1] ?? rs.at(-1))));
const cheek = (g, x, y, rx = 7, ry = 5) => ink(g, 'rgba(240,120,150,.4)', E(x, y, rx, ry));
/** an eye that is shut (`up` -1: asleep) or shut with joy (`up` 1) */
const arc = (g, x, y, r, up, w = 2.6) =>
  line(g, DARK, w, Array.from({ length: 7 }, (_, i) => {
    const a = (i / 6 - 0.5) * 2.2;
    return [x + Math.sin(a) * r * 1.25, y + up * (0.6 - Math.cos(a)) * r * 1.2];
  }));

/* ---------------- the ostrich ---------------- */
const drawOstrich = (g, f) => {
  const c = '#6B5277',
    c2 = '#57425F',
    pink = '#F0B8B0',
    pink2 = '#DD9C96',
    fly = f > 1;
  // the tail: three white plumes
  for (const [x, y, r] of [[52, 150, 0.5], [44, 168, 0.15], [54, 184, -0.25]]) piece(g, x === 44 ? WHITE : CREAM, E(x, y, 30, 13, r), 0.6);
  // the far wing
  if (fly) piece(g, c2, f === 2 ? S([[112, 150], [96, 92], [70, 40], [104, 44], [128, 62], [150, 92], [150, 146]]) : S([[104, 150], [70, 128], [30, 118], [52, 100], [92, 100], [142, 120], [146, 150]])); // prettier-ignore
  // the legs: down over the edge, or stretched out behind
  const leg = (pts, col, toe) => {
    piece(g, col, strip(pts, 7, 5.5, 5));
    piece(g, col, toe, 0.5);
  };
  if (fly) {
    leg([[104, 196], [62, 214], [24, 208]], pink2, S([[28, 200], [8, 198], [4, 210], [26, 216]]));
    leg([[114, 200], [74, 226], [34, 230]], pink, S([[38, 222], [16, 222], [12, 234], [36, 238]]));
  } else {
    leg([[132, 192], [160, 204], [158, 250]], pink2, S([[150, 244], [180, 246], [182, 258], [150, 258]]));
    leg([[122, 196], [148, 208], [f ? 150 : 143, 254]], pink, S([[135, 248], [166, 250], [168, 262], [135, 262]]));
  }
  piece(g, c, S([[58, 168], [70, 132], [112, 120], [152, 136], [164, 170], [146, 200], [104, 210], [70, 198]]));
  // neck and head
  const neck = [
      [[146, 154], [172, 140], [168, 108], [184, 78]],
      [[146, 154], [168, 132], [170, 96], [186, 58]],
      [[144, 156], [176, 142], [206, 126], [234, 104]],
      [[144, 156], [178, 146], [210, 132], [238, 112]]
    ][f],
    [hx, hy] = neck[3];
  piece(g, pink, strip(neck, 14, 10, 9, 9));
  piece(g, WHITE, E(150, 154, 19, 13, -0.5), 0.6);
  // (three hairs on its crown, blown back)
  piece(g, c, fly ? U(C(hx - 6, hy - 14, hx - 32, hy - 20, 3.4, 2.4), C(hx - 8, hy - 10, hx - 34, hy - 8, 3.4, 2.4)) : U(C(hx - 4, hy - 16, hx - 13, hy - 36, 3.4, 2.4), C(hx + 2, hy - 18, hx + 1, hy - 39, 3.4, 2.4)), 0.5);
  piece(g, '#E8A25A', fly ? U(P([[hx + 12, hy - 8], [hx + 44, hy - 6], [hx + 14, hy + 5]]), P([[hx + 10, hy + 2], [hx + 34, hy + 11], [hx + 6, hy + 14]])) : P([[hx + 12, hy - 7], [hx + 42, hy + 5], [hx + 10, hy + 11]]));
  piece(g, pink, E(hx, hy, 21, 19));
  if (f === 1) eye(g, hx + 6, hy - 4, 5.4);
  else arc(g, hx + 6, hy - 3, 5.4, f ? 1 : -1);
  cheek(g, hx + 3, hy + 8, 6.5, 4.5);
  // the near wing: folded, lifted, up, down
  const wing = [
    S([[78, 150], [108, 136], [142, 152], [134, 180], [98, 190], [62, 176]]),
    S([[84, 158], [110, 138], [142, 152], [128, 172], [84, 172], [44, 150], [58, 142]]),
    S([[92, 168], [78, 120], [36, 62], [22, 24], [58, 34], [92, 52], [120, 84], [142, 126], [138, 166]]),
    S([[92, 150], [66, 164], [28, 200], [12, 240], [48, 238], [86, 222], [118, 196], [144, 168], [136, 146]])
  ][f];
  piece(g, '#7F6490', wing);
  const tips = { 0: [[70, 176, 13, 8, 0.3]], 1: [[52, 149, 14, 8, 0.4]], 2: [[34, 38, 17, 11, 0.9], [62, 45, 13, 9, 0.9]], 3: [[26, 230, 17, 11, -0.9], [54, 228, 13, 9, -0.9]] }[f];
  for (const q of tips) ink(g, WHITE, E(...q));
};

/* ---------------- the guinea pig with the long hair ---------------- */
/** a lock of hair: a soft curve from the first of four points to the last, thin at its end */
const lock = ([a, b, c, d], r) =>
  strip(
    Array.from({ length: 13 }, (_, i) => {
      const t = i / 12,
        u = 1 - t;
      return [0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]);
    }),
    ...Array.from({ length: 13 }, (_, i) => r * (1 - 0.72 * Math.pow(i / 12, 1.6)))
  );
const drawCavia = (g, f) => {
  const c = '#D9A05B',
    c2 = '#C08845',
    w = '#F6E7CC',
    pink = '#F0A9B4';
  if (f < 2) {
    // a heap: hair from its crown all the way down over the chair, and a nose
    const b = f ? 1 : 0,
      hang = (x, out, low, r = 12) => lock([[x, 40], [x + out * 0.9, 42], [x + out - 6 * b, low * 0.7], [x + out * 0.92 - 26 * b, low]], r);
    piece(g, pink, U(E(152, 122, 9, 6), E(130, 125, 9, 6)), 0.5);
    piece(g, c2, U(hang(96, -52, 122), hang(104, -34, 134), hang(128, 26, 128)));
    piece(g, c, S([[54, 104], [56, 56], [92, 26], [138, 30], [168, 64], [168, 104], [140, 118], [84, 120]]));
    piece(g, c, U(hang(100, -40, 128), hang(104, -20, 134)), 0.7);
    piece(g, c2, U(hang(132, 34, 118, 11)), 0.7);
    piece(g, c, U(hang(126, 38, f ? 84 : 112, 12), hang(124, 14, 128)), 0.7);
    piece(g, w, U(hang(112, -8, 134, 13), hang(116, 4, 130, 12)), 0.7);
    piece(g, c, U(lock([[112, 38], [104, 28], [94 - 8 * b, 24], [84 - 12 * b, 14]], 6), lock([[114, 36], [112, 24], [112 - 10 * b, 18], [108 - 16 * b, 8]], 6), lock([[116, 38], [124, 28], [134 - 10 * b, 24], [140 - 16 * b, 14]], 6)), 0.5); // prettier-ignore
    piece(g, pink, E(174, 84, 8, 6.5), 0.6);
    if (f) eye(g, 160, 72, 5);
    return;
  }
  // flat out: everything streams away behind, and here is its face
  const s = f === 2 ? 1 : -1,
    blow = (x, y, to, end, r, k) => lock([[x, y], [x + (to - x) * 0.35, (y * 2 + end) / 3 - 24 * s * k], [x + (to - x) * 0.7, (y + end * 2) / 3 + 26 * s * k], [to, end - 8 * s * k]], r); // prettier-ignore
  piece(g, c2, U(blow(132, 60, 22, 36, 13, 1), blow(126, 100, 26, 112, 14, -1)));
  piece(g, pink, U(E(160, 122, 10, 6, 0.4), E(122, 125, 10, 6)), 0.5);
  piece(g, c, S([[92, 90], [98, 58], [132, 42], [166, 50], [184, 80], [172, 110], [136, 122], [102, 116]]));
  piece(g, c, U(blow(130, 58, 14, 52, 13, -0.8), blow(124, 104, 32, 126, 13, 0.7)), 0.8);
  piece(g, w, U(blow(134, 66, 20, 72, 13, 0.9), blow(122, 86, 12, 92, 12, 0.9)), 0.7);
  // the face: round, with a white blaze, the small ear blown flat
  piece(g, c, E(158, 78, 34, 31), 0.6);
  piece(g, w, S([[160, 50], [176, 54], [194, 74], [194, 92], [174, 104], [168, 80]]), 0.4);
  piece(g, pink, S([[140, 54], [120, 46], [112, 58], [130, 68]]), 0.6);
  piece(g, pink, E(195, 79, 7, 6), 0.5);
  eye(g, 168, 72, 6);
  cheek(g, 163, 90, 8, 5.5);
  piece(g, '#8A3D4C', E(186, 95, 6, f === 2 ? 6 : 4.5), 0);
  // (its paws up)
  piece(g, pink, U(C(150, 108, 168, 118, 5.5), C(138, 110, 150, 122, 5.5)), 0.5);
};

/* ---------------- the bat, upside down ---------------- */
const drawBat = (g, f) => {
  const c = '#8C7BB8',
    c2 = '#6F5F9C',
    skin = '#B7A5DC',
    pink = '#F2B6C6';
  // the wings, open: three scallops each
  if (f > 1) {
    const d = f === 2 ? 0 : 1;
    for (const s of [-1, 1]) {
      const x = v => 130 + s * v,
        up = d ? 26 : -4;
      piece(g, c2, S([[x(6), 62], [x(40), 44 + up], [x(84), 30 + up * 1.7], [x(118), 34 + up * 2], [x(112), 60 + up * 1.6], [x(94), 66 + up], [x(82), 86 + up], [x(62), 82 + up * 0.6], [x(46), 100 + up * 0.4], [x(26), 94], [x(8), 104]])); // prettier-ignore
      piece(g, skin, U(C(x(14), 66, x(66), 48 + up, 3.6, 3), C(x(66), 48 + up, x(110), 40 + up * 1.9, 3, 2.4)), 0.4);
    }
  }
  // its feet, holding on
  piece(g, '#5A4B80', U(C(120, 30, 119, 11, 4.4), C(140, 30, 141, 11, 4.4)), 0.5);
  piece(g, c, f > 1 ? E(130, 62, 26, 38) : S([[108, 34], [130, 22], [152, 34], [164, 72], [150, 108], [110, 108], [96, 72]]));
  if (f > 1) ink(g, skin, E(130, 62, 14, 24));
  // the head hangs lowest, ears down
  for (const s of [-1, 1]) {
    piece(g, c, S([[130 + s * 6, 126], [130 + s * 30, 116], [130 + s * 38, 158], [130 + s * 24, 156]]), 0.7);
    ink(g, pink, S([[130 + s * 13, 128], [130 + s * 26, 124], [130 + s * 32, 149], [130 + s * 23, 146]]));
  }
  piece(g, c, E(130, 112, 31, 27));
  // (upside down: the eyes under the nose)
  for (const s of [-1, 1]) {
    if (!f) arc(g, 130 + s * 13, 116, 5, 1, 2.4);
    else if (f === 1) s < 0 ? arc(g, 117, 116, 5, 1, 2.4) : eye(g, 143, 116, 5);
    else eye(g, 130 + s * 13, 117, 5.4);
    cheek(g, 130 + s * 20, 105, 6, 4.5);
  }
  ink(g, '#5A4B80', E(130, 107, 4.4, 3.4));
  if (f > 1) piece(g, '#8A3D4C', E(130, 97, 7, 5.5), 0);
  // asleep: wrapped in its own wings
  if (f < 2) {
    piece(g, c2, S([[128, 24], [104, 34], [92, 70], [102, 100], [132, 92], [136, 56]]));
    piece(g, c2, f ? S([[134, 24], [158, 34], [174, 66], [170, 92], [146, 82], [128, 60]]) : S([[132, 24], [156, 34], [168, 70], [158, 100], [128, 94], [122, 56]]));
    line(g, skin, 2.2, [[106, 42], [101, 70], [108, 92]]);
    if (!f) line(g, skin, 2.2, [[153, 42], [159, 70], [151, 92]]);
  }
};

/** `size` the height of the whole drawing, `at` where it sits (or hangs) */
export const FLIERS = [
  { name: 'ostrich', w: 292, h: 272, size: 1.36, at: [118, 200], draw: drawOstrich },
  { name: 'cavia', w: 214, h: 146, size: 0.8, at: [122, 116], draw: drawCavia },
  { name: 'bat', w: 260, h: 172, size: 0.7, at: [130, 8], under: true, draw: drawBat }
];
