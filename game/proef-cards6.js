// The drawings of the end (set-proefthuis.js): their bedroom by night, the dream, and the garden with the pen in the morning.
// 40 units are one step.
import { E, S, C, U, P, piece, ink, line, rng } from './cut.js';
import { rect, arch } from './proef-cards2.js';
const EDGE = '#FCF8F1',
  WOOD = '#C79A66',
  WOOD2 = '#9A6B45';
/** the back wall, with a real hole where the window is: 18 steps wide, 6 high; the window in its middle */
export const ROOM = { w: 720, h: 240, win: [300, 70, 120, 96] };
export const wall = { w: ROOM.w, h: ROOM.h, draw: g => {
  const [x, y, w, h] = ROOM.win;
  const all = (c, inset = 0) => piece(g, c, U(rect(0, 0, x - inset, ROOM.h), rect(x + w + inset, 0, ROOM.w - x - w - inset, ROOM.h), rect(x - inset - 1, 0, w + inset * 2 + 2, y - inset), rect(x - inset - 1, y + h + inset, w + inset * 2 + 2, ROOM.h - y - h - inset)));
  all('#B9C6E6');
  const inside = (px, py) => px > x - 8 && px < x + w + 8 && py > y - 8 && py < y + h + 8;
  for (let j = 0; j < 7; j++) for (let i = 0; i < 22; i++) {
    const px = 18 + i * 33 + (j % 2) * 16,
      py = 18 + j * 28;
    if (!inside(px, py)) ink(g, (i + j) % 3 ? '#CBD5EE' : '#D9C9EA', E(px, py, 4.4, 4.4));
  }
  ink(g, EDGE, rect(0, 212, ROOM.w, 7));
  ink(g, '#9FB0D6', rect(0, 219, ROOM.w, 21));
  // the frame round the hole
  piece(g, EDGE, U(rect(x - 9, y - 9, w + 18, 10), rect(x - 9, y - 9, 10, h + 18), rect(x + w - 1, y - 9, 10, h + 18)), 0.4);
  piece(g, WOOD, rect(x - 18, y + h - 2, w + 36, 11), 0.6);
} };
export const curtain = side => ({ w: 74, h: 150, draw: g => {
  const c = side < 0 ? (x => x) : (x => 74 - x);
  piece(g, '#F2B8C6', S([[c(6), 8], [c(60), 8], [c(46), 60], [c(22), 104], [c(30), 146], [c(6), 146]]), 0.6);
  for (const k of [14, 26]) line(g, 'rgba(200,90,130,.3)', 2.4, [[c(k), 14], [c(k + 4), 70], [c(k - 1), 140]]);
  piece(g, '#F2C65C', E(c(20), 104, 13, 5), 0.3);
} });
/** her bed, seen from the front; the pillow's end is on the side `s` */
export const bed = (s, c) => ({ w: 122, h: 84, draw: g => {
  const X = x => (s < 0 ? 122 - x : x);
  piece(g, WOOD2, U(rect(X(112) - 5, 6, 10, 76), E(X(112), 9, 7, 7)), 0.3);
  piece(g, WOOD2, U(rect(X(10) - 5, 30, 10, 52), E(X(10), 32, 7, 7)), 0.3);
  piece(g, WOOD, rect(10, 58, 102, 15), 0.3);
  piece(g, EDGE, rect(12, 44, 98, 16), 0.3);
  void c;
} });
export const table = lit => ({ w: 70, h: 110, draw: g => {
  piece(g, WOOD, rect(9, 58, 52, 50), 0.3);
  piece(g, WOOD2, rect(5, 54, 60, 8), 0.3);
  line(g, WOOD2, 2, [[14, 84], [56, 84]]);
  ink(g, EDGE, E(35, 73, 3, 3));
  piece(g, WOOD2, U(rect(32, 36, 6, 18), E(35, 53, 11, 4)), 0.3);
  piece(g, lit ? '#FFE3A0' : '#D9C49A', P([[18, 38], [27, 12], [43, 12], [52, 38]]), 0.4);
} });
export const picture = { w: 90, h: 74, draw: g => {
  piece(g, WOOD, rect(4, 4, 82, 66), 0.5);
  ink(g, '#DFF0F6', rect(11, 11, 68, 52));
  // (a drawing of their own, hung up: a unicorn, more or less)
  ink(g, '#F4A6C4', U(E(42, 42, 17, 10), C(54, 38, 62, 27, 5, 5), rect(30, 46, 4, 13), rect(48, 46, 4, 13)));
  ink(g, '#F2C65C', P([[62, 24], [70, 12], [67, 26]]));
  ink(g, '#8FC97F', rect(11, 58, 68, 5));
} };
/** the dream: a cloud with a cave in it */
export const dreamCloud = { w: 360, h: 240, draw: g => {
  const puffs = k => U(E(180, 110, 118 * k, 82 * k), E(80, 116, 62 * k, 54 * k), E(280, 116, 62 * k, 54 * k), E(120, 60, 60 * k, 46 * k), E(240, 60, 60 * k, 46 * k), E(180, 46, 56 * k, 40 * k), E(120, 172, 58 * k, 42 * k), E(240, 172, 58 * k, 42 * k), E(180, 182, 56 * k, 40 * k));
  piece(g, EDGE, puffs(1), 0.6);
  ink(g, '#7E86C4', puffs(0.9));
  ink(g, '#5B62A6', S([[70, 176], [74, 106], [118, 62], [180, 48], [244, 62], [288, 106], [292, 176], [240, 200], [120, 200]]));
  ink(g, '#8A7FB8', S([[78, 178], [130, 160], [230, 160], [286, 178], [240, 199], [120, 199]]));
  const R = rng(5);
  for (let i = 0; i < 15; i++) ink(g, '#FFF0C2', E(98 + R() * 166, 70 + R() * 62, 1.6 + R() * 1.6, 1.6 + R() * 1.6));
} };
export const puff = { w: 40, h: 40, draw: g => piece(g, '#BFCDF0', E(20, 20, 16, 16), 0.5) };
/** their house from outside, with the open front door */
export const home = { w: 300, h: 260, draw: g => {
  piece(g, '#A5715A', rect(204, 24, 26, 60));
  piece(g, '#F6E6C8', rect(34, 112, 232, 146));
  piece(g, '#D9677C', P([[10, 124], [66, 30], [234, 30], [290, 124]]), 0.8);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 9 - j; i++) line(g, 'rgba(255,255,255,.35)', 3, [[42 + j * 12 + i * 25, 106 - j * 25], [52 + j * 12 + i * 25, 112 - j * 25], [62 + j * 12 + i * 25, 106 - j * 25]]);
  piece(g, WOOD2, arch(124, 162, 52, 96, 0.5), 0.5);
  ink(g, '#5C4538', arch(130, 169, 40, 89, 0.5));
  for (const x of [58, 200]) {
    piece(g, EDGE, rect(x - 3, 148, 46, 50), 0.3);
    ink(g, '#BFE1F2', rect(x + 1, 152, 38, 42));
    line(g, EDGE, 3, [[x + 20, 152], [x + 20, 194]]);
    line(g, EDGE, 3, [[x + 1, 173], [x + 39, 173]]);
    piece(g, WOOD, rect(x - 5, 198, 50, 12), 0.3);
    for (let i = 0; i < 5; i++) ink(g, i % 2 ? '#F28C9F' : '#F2C65C', E(x + 1 + i * 9.5, 195, 5, 5));
  }
} };
export const fence = n => ({ w: n * 26 + 10, h: 48, draw: g => {
  piece(g, EDGE, rect(3, 16, n * 26 + 4, 6), 0.3);
  piece(g, EDGE, rect(3, 32, n * 26 + 4, 6), 0.3);
  for (let i = 0; i < n; i++) piece(g, EDGE, P([[9 + i * 26, 47], [9 + i * 26, 11], [16 + i * 26, 3], [23 + i * 26, 11], [23 + i * 26, 47]]), 0.4);
} });
export const appleTree = { w: 190, h: 230, draw: g => {
  piece(g, '#8D6A48', S([[82, 228], [88, 150], [70, 110], [84, 108], [96, 134], [112, 104], [122, 110], [106, 152], [114, 228]]));
  piece(g, '#7FB06C', U(E(95, 66, 62, 54), E(48, 86, 38, 34), E(142, 86, 38, 34)), 0.8);
  piece(g, '#98C480', U(E(86, 54, 38, 30), E(128, 78, 26, 20)), 0.4);
  for (const [x, y] of [[62, 60], [104, 40], [132, 74], [44, 96], [90, 92]]) piece(g, '#D9594C', E(x, y, 6.5, 6.5), 0.3);
} };
export const sunCard = { w: 160, h: 160, draw: g => {
  piece(g, '#F7D98A', P(Array.from({ length: 28 }, (_, i) => [80 + Math.cos((i * Math.PI) / 14) * (i % 2 ? 56 : 76), 80 + Math.sin((i * Math.PI) / 14) * (i % 2 ? 56 : 76)])));
  piece(g, '#F2C65C', E(80, 80, 46, 46), 0.4);
} };
export const hillStrip = (c, seed) => ({ w: 900, h: 110, draw: g => {
  const R = rng(seed),
    p = [[0, 110], [0, 50]];
  for (let i = 1; i < 9; i++) p.push([i * 100, 30 + R() * 34]);
  p.push([900, 48], [900, 110]);
  piece(g, c, S(p));
} });
void C;
