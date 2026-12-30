// The drawings of the ballroom (proef-ball.js): its wall and floor, the small dragon who keeps the fire, the rail with skirts,
// and what hangs from the ceiling.
import { E, S, C, U, P, piece, ink, line, eye } from './cut.js';
import { rect, arch, star, WALLH, U1, F1 } from './proef-cards2.js';
const GOLD = '#E6B748',
  GOLD2 = '#CF9C35',
  INK = '#33262E';

/** rose paper with white panels, three tall mirrors, and a garland of paper flowers along the top */
export const ballWall = w => ({ w: w * U1, h: WALLH * U1, draw: g => {
  const W = w * U1,
    H = WALLH * U1;
  piece(g, '#F3CFD3', rect(0, 0, W, H), 0);
  for (let x = 20; x < W; x += 80) ink(g, '#F8DCDD', rect(x, 0, 40, H - 70));
  for (let j = 0; j < 5; j++) for (let x = 40 + (j % 2) * 40; x < W; x += 80) ink(g, 'rgba(255,255,255,.6)', star(x, 60 + j * 46, 7));
  // the mirrors: only the paper sky of the other side in them
  for (const x of [W * 0.36, W * 0.53, W * 0.7]) {
    piece(g, GOLD, arch(x - 58, 74, 116, 214), 0.9);
    piece(g, GOLD2, arch(x - 50, 82, 100, 206), 0.4);
    ink(g, '#CFE6EC', arch(x - 44, 88, 88, 200));
    ink(g, 'rgba(255,255,255,.55)', P([[x - 30, 250], [x + 14, 118], [x + 28, 122], [x - 14, 262]]));
    ink(g, 'rgba(255,255,255,.4)', P([[x + 4, 262], [x + 34, 170], [x + 40, 174], [x + 14, 266]]));
    piece(g, '#FCF8F1', U(E(x, 66, 15, 12), E(x - 16, 72, 10, 8), E(x + 16, 72, 10, 8)), 0.6);
    ink(g, '#E9849F', E(x, 66, 6, 5));
  }
  piece(g, '#FCF3EA', rect(0, H - 62, W, 62), 0.7);
  for (let x = 12; x < W; x += 78) piece(g, '#F6E3DA', rect(x, H - 48, 62, 34), 0.35);
  piece(g, GOLD, rect(0, H - 68, W, 8), 0.6);
  for (let x = 0; x < W; x += 150) {
    const L = [];
    for (let i = 0; i <= 10; i++) L.push([x + i * 15, 14 + Math.sin((i / 10) * Math.PI) * 26]);
    line(g, '#8FBF7A', 7, L);
    L.forEach(([a, b], i) => i % 2 && piece(g, ['#FCF8F1', '#F2C65C', '#E9849F'][i % 3], E(a, b, 8, 8), 0.4));
  }
} });
/** boards laid in a fan, warm and polished */
export const ballFloor = (w, d) => ({ w: w * F1, h: d * F1, draw: g => {
  const W = w * F1,
    H = d * F1;
  piece(g, '#E7BE8C', rect(0, 0, W, H), 0);
  for (let j = 0; j * 30 < H; j++) for (let x = -(j % 2) * 30; x < W; x += 60) ink(g, j % 2 ? '#EFCB9C' : '#DDB07C', P([[x, j * 30], [x + 30, j * 30 + 15], [x, j * 30 + 30], [x - 30, j * 30 + 15]]));
} });
/** the round plate they dance on, seen from above */
export const dancePlate = { w: 320, h: 220, draw: g => {
  piece(g, GOLD, E(160, 110, 156, 106), 0);
  ink(g, '#FCF3EA', E(160, 110, 146, 97));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2,
      b = a + Math.PI / 12;
    ink(g, i % 2 ? '#F4A6C4' : '#BBA6EA', P([[160, 110], [160 + Math.cos(a) * 128, 110 + Math.sin(a) * 84], [160 + Math.cos(b) * 134, 110 + Math.sin(b) * 88], [160 + Math.cos(b + 0.26) * 128, 110 + Math.sin(b + 0.26) * 84]]));
  }
  ink(g, '#FCF3EA', E(160, 110, 44, 29));
  ink(g, GOLD, star(160, 110, 24));
} };
/** the hearth: pale stone, and no fire in it (whoever sits before it does that) */
export const hearth = { w: 260, h: 230, draw: g => {
  piece(g, '#EDE3D3', rect(24, 36, 212, 194));
  for (let j = 0; j < 4; j++) for (const s of [0, 1]) piece(g, (j + s) % 2 ? '#E0D3BF' : '#F6EEE1', rect(s ? 196 : 26, 52 + j * 44, 38, 38), 0.35);
  ink(g, '#5B4A56', arch(72, 78, 116, 152, 0.55));
  piece(g, '#A8744C', C(88, 218, 168, 210, 10, 10), 0.6);
  piece(g, '#8D5F3C', C(94, 208, 174, 220, 9, 9), 0.6);
  piece(g, GOLD, rect(8, 22, 244, 20));
  piece(g, '#FCF3EA', rect(16, 12, 228, 12), 0.5);
} };

/** the small dragon of the hearth, looking to the right. 0 quiet, 1 his cheeks full, 2 out with it */
export const dragon = { w: 210, h: 196, frames: 3, size: 1.25, draw: (g, f = 0) => {
  const B = '#8CCBA5',
    B2 = '#74B892';
  // tail, with a leaf at its end
  piece(g, B2, U(C(66, 160, 22, 158, 15, 9), C(22, 158, 12, 128, 9, 6)));
  piece(g, '#E9965E', S([[12, 132], [-2, 112], [8, 92], [24, 108], [22, 130]]), 0.5);
  // the spikes along his back
  piece(g, '#E9965E', U(P([[44, 146], [34, 122], [60, 128]]), P([[52, 122], [46, 96], [72, 108]]), P([[70, 102], [68, 76], [92, 90]])), 0.5);
  // body, belly, feet
  piece(g, B, S([[52, 178], [50, 138], [70, 108], [104, 96], [132, 112], [142, 146], [136, 180], [94, 188]]));
  piece(g, '#F8EBCB', S([[108, 116], [130, 120], [137, 148], [130, 178], [106, 182], [98, 150]]), 0.4);
  for (const y of [132, 148, 164]) line(g, 'rgba(206,176,120,.6)', 2.6, [[107, y], [120, y + 3], [132, y]]);
  piece(g, B2, U(E(76, 184, 22, 11), E(126, 185, 20, 10)), 0.6);
  // a wing much too small for him
  piece(g, '#C9B4EC', S([[74, 128], [44, 108], [40, 84], [60, 92], [72, 82], [82, 98], [92, 122]]), 0.7);
  line(g, '#AF97DA', 2.6, [[80, 122], [62, 98]]);
  // his arm
  piece(g, B2, C(112, 134, f === 2 ? 142 : 132, f === 2 ? 128 : 146, 8, 7), 0.5);
  // the head: horns, cheeks, one soft nose
  piece(g, '#F8EBCB', U(C(96, 40, 86, 18, 7, 4), C(118, 34, 116, 10, 7, 4)), 0.5);
  piece(g, B, U(E(112, 66, 40, 36), E(146, 78, f === 1 ? 32 : 28, f === 1 ? 26 : 21)));
  if (f === 1) piece(g, '#A5D9B8', E(140, 88, 25, 20), 0.4);
  if (f === 2) {
    ink(g, '#8A3D4C', E(166, 86, 10, 11));
    ink(g, '#F08A7C', E(167, 91, 6, 5));
  } else line(g, '#4F7F66', 2.8, f === 1 ? [[163, 92], [170, 90]] : [[140, 93], [152, 97], [164, 92]]);
  ink(g, '#4F7F66', U(E(163, 68, 2.6, 3), E(154, 66, 2.6, 3)));
  if (f === 0) eye(g, 124, 62, 5.4);
  else line(g, INK, 3, f === 1 ? [[117, 61], [124, 65], [131, 61]] : [[117, 64], [124, 58], [131, 64]]);
  ink(g, 'rgba(240,120,130,.4)', E(116, 80, 9, 6));
} };
/** his warm breath: three curls, one behind the other */
export const breath = { w: 230, h: 110, draw: g => {
  for (const [x, y, r, c] of [[40, 66, 17, '#F9D9A2'], [100, 58, 27, '#F7C08C'], [174, 54, 38, '#F4A98C']]) {
    piece(g, c, U(E(x, y, r, r * 0.86), E(x - r * 0.8, y + r * 0.4, r * 0.66, r * 0.5), E(x + r * 0.7, y + r * 0.46, r * 0.6, r * 0.46)), 0.5);
    const L = [];
    for (let i = 0; i <= 12; i++) L.push([x + Math.cos(i * 0.62) * r * (0.62 - i * 0.045), y + Math.sin(i * 0.62) * r * (0.55 - i * 0.04)]);
    line(g, 'rgba(255,255,255,.75)', 3.4, L);
  }
} };

/** the skirts: how wide at the top and at the hem, and how high (in steps); each hangs below the one before it */
export const TIERS = [[0.4, 1.12, 0.56], [0.86, 1.6, 0.52], [1.3, 2.04, 0.5], [1.72, 2.5, 0.5]];
const V = 130;
export const SKIRTS = [['#F4A6C4', '#FBD3E1'], ['#F2C65C', '#FBE6AE'], ['#8FCBE0', '#CFEAF2'], ['#BBA6EA', '#E0D6F7']];
export const SKIRTS2 = [['#9ED9CF', '#D3F0EA'], ['#F0936F', '#FACDB9'], ['#A9D28C', '#DCEFCD'], ['#E9849F', '#F8C9D5']];
export const skirt = (n, [c, c2]) => {
  const [a, b, h] = TIERS[n],
    w = (b + 0.16) * V,
    H = (h + 0.1) * V,
    m = w / 2,
    A = (a * V) / 2,
    B = (b * V) / 2,
    y = h * V;
  return { w, h: H, tall: h + 0.1, draw: g => {
    const N = 4 + n * 2,
      hem = [];
    for (let i = 0; i <= N * 4; i++) hem.push([m + B - (i / (N * 4)) * 2 * B, y - 6 + Math.abs(Math.sin((i / 4) * Math.PI)) * 10 - Math.sin((i / (N * 4)) * Math.PI) * -4]);
    // (a frill peeps out below)
    piece(g, c2, P([[m - A, 8], [m + A, 8], ...hem.map(([px, py]) => [px, py + 2])]));
    piece(g, c, P([[m - A, 4], [m + A, 4], ...hem.map(([px, py]) => [m + (px - m) * 0.955, py - 13])]), 0.7);
    for (let i = 1; i < N; i++) {
      const k = i / N - 0.5;
      line(g, 'rgba(255,255,255,.4)', 3, [[m + k * 2 * A, 12], [m + k * 1.9 * B, y - 22]]);
    }
    for (let i = 0; i < N; i++) {
      const k = (i + 0.5) / N - 0.5;
      ink(g, c2, n % 2 ? star(m + k * 1.75 * B, y - 30, 8) : E(m + k * 1.75 * B, y - 30, 5.5, 5.5));
    }
    piece(g, GOLD, rect(m - A - 1, 2, A * 2 + 2, 7), 0.3);
  } };
};
/** the rail the skirts hang on */
export const rail = { w: 560, h: 260, draw: g => {
  piece(g, '#C99C6A', U(C(34, 20, 34, 246, 7, 7), C(526, 20, 526, 246, 7, 7), C(8, 252, 60, 252, 7, 7), C(500, 252, 552, 252, 7, 7)));
  piece(g, GOLD, C(20, 18, 540, 18, 7, 7));
  piece(g, GOLD2, U(E(18, 18, 11, 11), E(542, 18, 11, 11)), 0.5);
} };
/** bells on a ribbon, high above the plate */
export const bells = { w: 420, h: 100, draw: g => {
  const L = [];
  for (let i = 0; i <= 20; i++) L.push([10 + i * 20, 10 + Math.sin((i / 20) * Math.PI) * 24]);
  line(g, '#E9849F', 7, L);
  for (let i = 0; i < 7; i++) {
    const x = 42 + i * 56,
      y = 16 + Math.sin(((x - 10) / 400) * Math.PI) * 24;
    piece(g, GOLD, S([[x - 8, y], [x + 8, y], [x + 13, y + 24], [x + 20, y + 32], [x - 20, y + 32], [x - 13, y + 24]]), 0.6);
    piece(g, GOLD2, E(x, y + 36, 6, 6), 0.4);
  }
} };
