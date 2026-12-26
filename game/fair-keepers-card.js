// Who works on the fair's street, as drawings (fair-keepers.js says what they do). They live nowhere else in the game. All face right.
//   panda   with the popcorn cart it pushes, one card
//   luiaard the sloth that hangs on the string of lights and lights them, one by one, as slowly as can be
//   mol     the mole who lives over the shop, in its nightcap, from the sill up
// All of them on one sheet, without the game: FOLK=keepers node cdp.mjs tests/t-fair-cast.mjs
import { E, S, C, U, P, piece, ink, line, eye } from './cut.js';
import { corn } from './fair-folk.js';

const DARK = '#33262E',
  WHITE = '#FCF8F1',
  CREAM = '#F4ECDC',
  RED = '#D9546A',
  GOLD = '#E6B748',
  MINT = '#7FCABB',
  PLUM = '#5B4358',
  // a panda's black, soft enough for its eyes to show on it
  SOOT = '#54464F',
  PATCH = '#7A6972';
const cheek = (g, x, y, rx = 7, ry = 5) => ink(g, 'rgba(240,120,150,.4)', E(x, y, rx, ry));
const lid = (g, x, y, r, up = -1) =>
  line(g, DARK, 2.6, Array.from({ length: 7 }, (_, i) => {
    const a = (i / 6 - 0.5) * 2.2;
    return [x + Math.sin(a) * r * 1.25, y + up * (0.6 - Math.cos(a)) * r * 1.2];
  }));
const smile = (g, x, y, r, w = 2.2) =>
  line(g, '#8A3D4C', w, Array.from({ length: 6 }, (_, i) => [x + Math.cos(0.5 + i * 0.4) * r, y + Math.sin(0.5 + i * 0.4) * r]));
const within = (g, shape, fn) => {
  if (!g.colour) return;
  g.save();
  g.beginPath();
  shape(g);
  g.clip();
  fn();
  g.restore();
};

/* ---------------- the panda and its cart ---------------- */
// 0 stands, 1 and 2 push, 3 it pops: the lid is up, 4 far too much of it, 5 popcorn all over the panda, 6 glad
const drawPanda = (g, f) => {
  const sw = f === 1 ? 1 : f === 2 ? -1 : 0,
    open = f === 3 || f === 4 || f === 5,
    up = f === 4 || f === 6,
    lift = f === 4 ? 15 : f === 3 ? 8 : f === 5 ? 11 : 0;
  // the cart: what is behind the glass first
  const glass = P([[190, 104], [326, 104], [326, 188], [190, 188]]),
    body = P([[180, 184], [336, 184], [326, 262], [190, 262]]);
  piece(g, '#DCEEF0', glass);
  within(g, glass, () => {
    const top = open ? 108 : 136;
    ink(g, '#F6DF9C', P([[186, top + 12], [330, top + 12], [330, 190], [186, 190]]));
    for (let r = 0; r < 6; r++)
      for (let i = 0; i < 9; i++) {
        const y = top + 8 + r * 14;
        if (y > 184) continue;
        ink(g, (i + r) % 4 ? WHITE : '#F8E7B6', corn(192 + i * 17 + (r % 2) * 8, y, 9));
      }
  });
  for (const x of [190, 326]) piece(g, GOLD, C(x, 98, x, 190, 4), 0.5);
  if (open) piece(g, WHITE, U(...Array.from({ length: f === 4 ? 9 : 7 }, (_, i) => corn(196 + (i * 124) / (f === 4 ? 8 : 6), 100 - (i % 2) * 9 - (f === 4 ? 6 : 0), 11))), 0.6);
  piece(g, RED, body);
  within(g, body, () => {
    g.fillStyle = CREAM;
    for (let i = 0; i < 4; i++) g.fillRect(200 + i * 38, 180, 17, 90);
  });
  piece(g, GOLD, C(178, 186, 338, 186, 6), 0.6);
  // the lid: a striped roof with a scalloped edge, and a flag
  g.save();
  g.translate(258, 98 - lift);
  g.rotate(f === 4 ? 0.1 : f === 3 ? -0.05 : 0);
  piece(g, PLUM, C(0, -44, 0, -78, 2.4), 0.5);
  piece(g, MINT, P([[2, -78], [30, -69], [2, -59]]), 0.5);
  const roof = P([[-88, 0], [88, 0], [66, -46], [-66, -46]]);
  piece(g, RED, U(roof, ...Array.from({ length: 6 }, (_, i) => E(-73 + i * 29.2, 1, 14.6, 11))));
  within(g, U(roof, ...Array.from({ length: 6 }, (_, i) => E(-73 + i * 29.2, 1, 14.6, 11))), () => {
    for (let i = 0; i < 3; i++) {
      const a = -58.4 + i * 58.4;
      ink(g, CREAM, P([[a, 14], [a + 29.2, 14], [a + 29.2, 0], [(a + 29.2) * 0.75, -46], [a * 0.75, -46], [a, 0]]));
    }
  });
  g.restore();
  for (const x of [214, 302]) {
    piece(g, PLUM, E(x, 266, 25, 25));
    piece(g, GOLD, E(x, 266, 17, 17), 0.4);
    const a0 = sw * 0.4;
    for (let i = 0; i < 4; i++) line(g, PLUM, 3, [[x + Math.cos(a0 + (i * Math.PI) / 4) * 17, 266 + Math.sin(a0 + (i * Math.PI) / 4) * 17], [x - Math.cos(a0 + (i * Math.PI) / 4) * 17, 266 - Math.sin(a0 + (i * Math.PI) / 4) * 17]]);
    ink(g, PLUM, E(x, 266, 5, 5));
  }
  piece(g, PLUM, C(188, 196, 146, 186, 5), 0.6);
  // the panda
  const leg = (x, d) => piece(g, SOOT, U(C(x, 232, x + d, 276, 17, 15), E(x + d + 5, 281, 19, 10)));
  if (up) for (const [a, b] of [[44, 14], [118, 146]]) piece(g, SOOT, C(a, 190, b, 132, 15, 13));
  else piece(g, SOOT, C(104, 184, 150, 184, 14, 12));
  leg(56, sw * 12);
  leg(98, -sw * 12);
  piece(g, WHITE, E(78, 208, 46, 44));
  const bib = S([[50, 188], [106, 188], [114, 226], [96, 246], [58, 246], [44, 226]]);
  piece(g, RED, bib, 0.6);
  within(g, bib, () => ink(g, CREAM, corn(79, 216, 13)));
  if (!up) piece(g, SOOT, C(54, 184, 140, 194, 15, 12), 0.8);
  g.save();
  g.translate(84, 128);
  g.rotate(f === 4 ? -0.12 : f === 5 ? 0.1 : 0.03);
  for (const x of [-36, 34]) piece(g, SOOT, E(x, -36, 16, 16));
  piece(g, WHITE, E(0, 0, 52, 45));
  for (const [x, a] of [[-13, 0.35], [26, -0.35]]) piece(g, PATCH, E(x, -1, 11, 14, a), 0.3);
  if (up || f === 5) for (const x of [-12, 26]) lid(g, x, -2, 5, 1);
  else {
    eye(g, -11, -2, 4.6);
    eye(g, 25, -2, 4.6);
  }
  piece(g, DARK, E(10, 12, 6.5, 4.6), 0.4);
  if (f === 4) ink(g, '#8A3D4C', E(10, 25, 7, 7));
  else smile(g, 10, 16, 8, 2.4);
  cheek(g, -26, 16, 7, 5);
  cheek(g, 35, 14, 5, 5);
  if (f === 5) {
    piece(g, WHITE, U(...[[-34, -34], [-14, -46], [10, -48], [32, -36], [-4, -62], [16, -64], [2, -78]].map(([x, y]) => corn(x, y, 15))));
    for (const [x, y] of [[-14, -46], [32, -36], [6, -62]]) ink(g, '#F1CF6B', E(x, y, 4.5, 4));
  } else {
    // a paper cap
    const cap = P([[-28, -34], [26, -36], [36, -66], [-34, -62]]);
    piece(g, WHITE, cap, 0.7);
    within(g, cap, () => {
      for (const x of [-26, -6, 14]) ink(g, RED, P([[x, -30], [x + 9, -30], [x + 11, -70], [x - 2, -70]]));
    });
  }
  g.restore();
  if (f === 5) piece(g, WHITE, U(corn(40, 178, 13), corn(122, 178, 13), corn(30, 284, 12), corn(74, 286, 13), corn(126, 286, 12), corn(152, 284, 10)), 0.7);
};

/* ---------------- the sloth on the string of lights (the string runs along the top of its card) ---------------- */
// 0 and 1 hand over hand, 2 reaches for the lamp ahead, 3 and 4 waves, 5 yawns, 6 sleeps
const drawLuiaard = (g, f) => {
  const c = '#B49A7E',
    c2 = '#947B63',
    face = '#EBDCC0',
    sw = f === 1 ? 1 : f === 0 ? -1 : 0,
    limb = (x, y, tx, col, ty = 16) => {
      piece(g, col, C(x, y, tx, ty, 14, 11));
      piece(g, c2, E(tx, ty - 1, 10, 8), 0.4);
    };
  limb(66, 104, 58 - sw * 8, c2);
  if (f === 2) limb(142, 100, 204, c2, 22);
  else limb(140, 100, 148 + sw * 8, c2);
  piece(g, c, S([[34, 96], [60, 76], [110, 82], [150, 80], [164, 104], [140, 134], [92, 146], [48, 132]]));
  ink(g, '#C9B294', S([[60, 88], [108, 92], [142, 90], [140, 104], [100, 112], [62, 106]]));
  limb(52, 112, 38 + sw * 8, c);
  if (f === 3 || f === 4) {
    const x = f === 3 ? 122 : 150;
    piece(g, c, C(134, 112, x, 176, 14, 11));
    piece(g, c2, E(x, 180, 11, 10), 0.4);
  } else limb(126, 108, 122 - sw * 8, c);
  g.save();
  g.translate(178, 108);
  g.rotate(f === 6 ? 0.55 : f === 5 ? -0.2 : 0.08);
  piece(g, c, E(0, 0, 38, 34));
  piece(g, face, E(6, 4, 30, 25), 0.6);
  for (const [x, a] of [[-10, 0.5], [22, -0.5]]) piece(g, c2, E(x, 2, 11, 6, a), 0.2);
  if (f === 5 || f === 6) for (const x of [-7, 19]) lid(g, x, 1, 4);
  else {
    eye(g, -7, 1, 4);
    eye(g, 19, 1, 4);
  }
  piece(g, DARK, E(7, 9, 6, 4.4), 0.4);
  if (f === 5) ink(g, '#8A3D4C', E(7, 20, 7, 7));
  else smile(g, 7, 12, 8.5, 2.4);
  cheek(g, -14, 14, 6, 4);
  cheek(g, 27, 13, 5, 4);
  // a lamplighter's cap
  piece(g, '#4A7CB8', S([[-30, -20], [-18, -42], [10, -46], [30, -34], [32, -20], [4, -26]]), 0.8);
  piece(g, GOLD, C(-28, -20, 38, -20, 4.5), 0.6);
  g.restore();
};

/* ---------------- the mole over the shop ---------------- */
// 0 looks out, 1 sniffs up, 2 calls down, 3 cheeks full, 4 glad
const drawMol = (g, f) => {
  const c = '#7F7898',
    c2 = '#665F80',
    pink = '#F0AFC0',
    full = f === 3;
  piece(g, c, S([[28, 150], [30, 100], [70, 78], [112, 100], [116, 150]]));
  g.save();
  g.translate(72, 80);
  g.rotate(f === 1 ? -0.35 : f === 2 ? 0.3 : 0);
  piece(g, '#4A7CB8', S([[-36, -14], [-30, -44], [0, -56], [-26, -70], [-58, -44], [-66, -14], [-56, -8]]), 0.8);
  piece(g, WHITE, E(-61, -8, 9, 9), 0.5);
  piece(g, c, full ? U(E(0, 0, 38, 34), E(16, 14, 27, 20)) : E(0, 0, 38, 34));
  piece(g, '#4A7CB8', S([[-37, -12], [-26, -38], [2, -46], [28, -34], [34, -14], [0, -24]]), 0.6);
  piece(g, GOLD, C(-36, -13, 34, -15, 5.5), 0.6);
  piece(g, '#A79FBE', S([[8, 0], [34, 0], [46, 8], [34, 20], [8, 20]]), 0.5);
  piece(g, pink, E(49, 7, 9, 8), 0.6);
  if (f === 4 || full) lid(g, 14, -4, 4.4, 1);
  else eye(g, 14, -5, 3.8);
  if (f === 2) ink(g, '#8A3D4C', E(30, 18, 6, 5));
  cheek(g, 2, 12, 7, 5);
  g.restore();
  for (const x of [48, 96]) {
    piece(g, c2, C(x, 124, x + 4, 142, 12, 11));
    piece(g, pink, E(x + 6, 145, 13, 9), 0.5);
  }
};
const drawMand = (g, f) => {
  if (f) piece(g, WHITE, U(corn(26, 31, 12), corn(42, 25, 13), corn(58, 31, 12)), 0.5);
  line(g, PLUM, 3, [[14, 40], [42, 6], [70, 40]]);
  piece(g, '#8D6A48', U(C(14, 40, 42, 7, 2.4), C(42, 7, 70, 40, 2.4)), 0.5);
  const b = P([[10, 38], [74, 38], [66, 72], [18, 72]]);
  piece(g, '#D9A05C', b);
  within(g, b, () => {
    for (const y of [48, 60]) line(g, '#B67F42', 3, [[8, y], [76, y]]);
  });
};

export const KEEPERS = {
  panda: { w: 360, h: 300, size: 1.85, frames: 7, still: true, draw: drawPanda },
  luiaard: { w: 236, h: 204, size: 1.05, frames: 7, still: true, draw: drawLuiaard },
  mol: { w: 140, h: 158, size: 0.86, frames: 5, still: true, draw: drawMol },
  mand: { w: 84, h: 82, size: 0.42, frames: 2, still: true, draw: drawMand }
};
