// The drawings of the ride by night (set-proefvlucht.js): the islands as a pop-up book, every house with its lights on, and
// what the friends hang from. 40 units are one step.
import { E, S, C, U, P, piece, ink, line, rng } from './cut.js';
import { rect, arch, star } from './proef-cards2.js';
export const V3 = 40;
const LIT = '#FFD98A',
  LIT2 = '#FFF0C2',
  EDGE = '#FCF8F1';
const card = (w, h, draw) => ({ w, h, draw, tall: h / V3 });
// (a line is only seen on something: what stands by itself is a row of rods)
const bar = (g, c, w, pts, lift = 0.4) => piece(g, c, U(...pts.slice(1).map((p, i) => C(pts[i][0], pts[i][1], p[0], p[1], w / 2, w / 2))), lift);
const win = (g, x, y, w = 14, h = 18) => {
  piece(g, EDGE, rect(x - 2, y - 2, w + 4, h + 4), 0.3);
  ink(g, LIT, rect(x, y, w, h));
  ink(g, LIT2, rect(x + 2, y + h * 0.35, w - 4, h * 0.6));
  line(g, '#B98A56', 1.6, [[x + w / 2, y], [x + w / 2, y + h]]);
};
export const pine = (k = 0) => {
  const [a, b, c] = [['#3F7A66', '#4C8B73', '#5B9B80'], ['#2F6A62', '#3C7A6E', '#4A897B'], ['#4F8A5E', '#5D9A6A', '#6DAA78']][k % 3];
  return card(120, 210, g => {
    piece(g, '#7A5A3E', rect(53, 170, 14, 38));
    piece(g, a, P([[60, 74], [112, 178], [8, 178]]));
    piece(g, b, P([[60, 40], [100, 130], [20, 130]]), 0.6);
    piece(g, c, P([[60, 6], [88, 84], [32, 84]]), 0.6);
  });
};
export const house = (wall, roof, k = 0) => card(150, 150, g => {
  piece(g, '#A5715A', rect(100, 20, 16, 40));
  piece(g, wall, rect(18, 68, 114, 80));
  piece(g, roof, k % 2 ? P([[4, 76], [40, 22], [110, 22], [146, 76]]) : P([[4, 76], [75, 10], [146, 76]]), 0.8);
  piece(g, '#9A6B45', arch(64, 100, 24, 48, 0.5), 0.5);
  win(g, 30, 92, 20, 24);
  win(g, 100, 92, 20, 24);
  if (!(k % 2)) win(g, 67, 44, 16, 18);
});
/** the clock house in the middle of the village */
export const clockHouse = card(130, 250, g => {
  piece(g, '#E9DCC4', rect(24, 78, 82, 170));
  piece(g, '#C9677C', P([[10, 86], [65, 6], [120, 86]]), 0.8);
  piece(g, EDGE, E(65, 122, 26, 26), 0.5);
  for (let i = 0; i < 12; i++) ink(g, '#8D6A48', E(65 + Math.cos((i * Math.PI) / 6) * 20, 122 + Math.sin((i * Math.PI) / 6) * 20, 1.8, 1.8));
  line(g, '#5C4538', 3.4, [[65, 122], [65, 106]]);
  line(g, '#5C4538', 3.4, [[65, 122], [76, 128]]);
  win(g, 36, 166, 18, 24);
  win(g, 76, 166, 18, 24);
  piece(g, '#8FB07A', arch(51, 200, 28, 48, 0.5), 0.5);
});
export const fountain = card(150, 120, g => {
  piece(g, '#BFE1F2', S([[75, 14], [100, 30], [110, 70], [100, 72], [90, 40], [75, 28], [60, 40], [50, 72], [40, 70], [50, 30]]));
  piece(g, '#B9C2D6', U(rect(68, 40, 14, 50), E(75, 72, 38, 10)));
  piece(g, '#A7B1C9', P([[8, 86], [142, 86], [128, 118], [22, 118]]), 0.6);
  ink(g, '#9CCBE6', E(75, 88, 62, 7));
});
export const barn = card(230, 190, g => {
  piece(g, '#B84E45', P([[24, 188], [24, 90], [60, 44], [115, 18], [170, 44], [206, 90], [206, 188]]));
  piece(g, '#E9DCC4', P([[12, 96], [54, 38], [115, 6], [176, 38], [218, 96], [204, 100], [168, 50], [115, 24], [62, 50], [26, 100]]), 0.7);
  piece(g, EDGE, rect(82, 100, 66, 88), 0.5);
  piece(g, '#8F3B36', rect(88, 106, 54, 82), 0.3);
  line(g, EDGE, 5, [[88, 106], [142, 188]]);
  line(g, EDGE, 5, [[142, 106], [88, 188]]);
  win(g, 102, 54, 26, 28);
  win(g, 40, 118, 24, 26);
  win(g, 166, 118, 24, 26);
});
export const hay = card(110, 84, g => {
  piece(g, '#E3B95B', S([[8, 78], [18, 34], [54, 10], [92, 34], [102, 78], [55, 84]]));
  for (const p of [[[26, 70], [34, 40]], [[46, 74], [50, 26]], [[66, 74], [64, 30]], [[84, 70], [76, 42]]]) line(g, '#C99A3F', 3, p);
});
/** a row of corn, as wide as `n` plants */
export const corn = n => card(n * 26 + 14, 84, g => {
  const R = rng(n * 7);
  for (let i = 0; i < n; i++) {
    const x = 20 + i * 26,
      h = 58 + R() * 18;
    bar(g, '#5E8F4E', 5, [[x, 84], [x, 84 - h]], 0.2);
    piece(g, '#6FA35A', S([[x, 60], [x - 18, 40], [x - 14, 52], [x, 72]]), 0.4);
    piece(g, '#7DB56A', S([[x, 50], [x + 18, 32], [x + 13, 46], [x, 62]]), 0.4);
    piece(g, '#F2C65C', E(x + 3, 84 - h + 12, 7, 14, 0.1), 0.4);
  }
});
/** the mountain with the nest on top (the nest itself is a card of its own) */
export const mountain = card(420, 250, g => {
  piece(g, '#6E78A8', P([[6, 248], [70, 150], [96, 166], [168, 54], [196, 40], [236, 40], [262, 62], [318, 146], [340, 132], [414, 248]]));
  piece(g, '#8791BF', P([[120, 248], [186, 100], [214, 150], [250, 110], [300, 248]]), 0.4);
  piece(g, EDGE, P([[160, 70], [196, 38], [236, 38], [266, 70], [250, 84], [234, 68], [214, 92], [196, 72], [180, 88]]), 0.6);
  for (const [x, y] of [[70, 200], [330, 190], [120, 176]]) ink(g, '#5E6897', P([[x, y], [x + 22, y - 16], [x + 40, y + 6]]));
});
export const nest = card(110, 56, g => {
  piece(g, '#9A7048', S([[4, 22], [28, 14], [55, 12], [82, 14], [106, 22], [94, 48], [55, 55], [16, 48]]));
  for (let i = 0; i < 11; i++) line(g, i % 2 ? '#C79A66' : '#7A5A3E', 3, [[10 + i * 8, 22 + (i % 3) * 5], [26 + i * 7, 34 + (i % 2) * 9]]);
  piece(g, '#F4E9F2', P([[78, 22], [84, 6], [90, 14], [96, 4], [102, 22], [92, 30]]), 0.4);
});
export const lighthouse = card(120, 280, g => {
  piece(g, '#8791A8', S([[4, 276], [20, 250], [100, 250], [116, 276]]));
  piece(g, EDGE, P([[34, 256], [44, 74], [76, 74], [86, 256]]));
  for (const [a, b] of [[104, 140], [178, 214]]) piece(g, '#D9594C', P([[43 - (a - 74) * 0.055, a], [77 + (a - 74) * 0.055, a], [77 + (b - 74) * 0.055, b], [43 - (b - 74) * 0.055, b]]), 0.3);
  piece(g, '#5C4A56', rect(34, 66, 52, 10), 0.4);
  piece(g, LIT2, rect(44, 36, 32, 30), 0.3);
  piece(g, '#D9594C', P([[36, 38], [60, 10], [84, 38]]), 0.6);
  win(g, 53, 152, 14, 18);
  piece(g, '#9A6B45', arch(50, 224, 20, 32, 0.5), 0.4);
});
export const palm = card(160, 200, g => {
  piece(g, '#A67A50', S([[74, 198], [82, 120], [76, 64], [88, 62], [98, 120], [92, 198]]));
  for (const [x, y, a] of [[34, 62, 0.5], [128, 60, -0.5], [50, 34, 1], [112, 32, -1], [82, 24, 0]]) piece(g, a ? '#5C9A6B' : '#74B07E', S([[82, 62], [(82 + x) / 2, y - 8], [x, y + 6], [(82 + x) / 2 + 4, y + 14]]), 0.5);
  for (const x of [74, 90]) piece(g, '#8D5F3E', E(x, 70, 9, 9), 0.4);
});
export const ship = card(300, 260, g => {
  piece(g, '#8D6A48', rect(146, 20, 9, 170));
  piece(g, '#F1E6D2', S([[84, 58], [150, 44], [218, 58], [208, 100], [222, 142], [150, 130], [78, 142], [92, 100]]), 0.7);
  piece(g, '#5C4A56', E(150, 88, 18, 18), 0.3);
  for (const x of [143, 157]) ink(g, '#F1E6D2', E(x, 86, 4.4, 5));
  piece(g, '#5C4A56', S([[155, 20], [196, 14], [190, 28], [200, 40], [155, 40]]), 0.4);
  piece(g, '#9A5F42', S([[12, 168], [60, 180], [240, 180], [292, 156], [266, 236], [230, 256], [66, 256], [30, 230]]));
  piece(g, '#B87A52', S([[14, 172], [60, 184], [240, 184], [288, 162], [282, 184], [240, 204], [60, 204], [22, 192]]), 0.4);
  for (const x of [80, 130, 180, 230]) win(g, x, 212, 15, 15);
});
export const rock = card(150, 70, g => {
  piece(g, '#7D88A6', S([[4, 66], [22, 28], [64, 10], [112, 20], [146, 66]]));
  ink(g, '#929DBA', S([[30, 40], [64, 18], [92, 24], [60, 34]]));
});
/** the big wheel: its foot, its turning rim, one cabin */
export const wheelFoot = card(220, 250, g => {
  for (const x of [20, 200]) bar(g, '#C9677C', 12, [[110, 20], [x, 246]]);
  piece(g, '#F2C65C', E(110, 20, 16, 16), 0.5);
});
export const rim = card(420, 420, g => {
  const n = 10;
  for (let i = 0; i < n; i++) bar(g, '#E8D9C2', 6, [[210, 210], [210 + Math.cos((i * 2 * Math.PI) / n) * 190, 210 + Math.sin((i * 2 * Math.PI) / n) * 190]]);
  for (const [r, w, c] of [[194, 13, '#E9849F'], [150, 7, '#9ED9CF']]) {
    const q = [];
    for (let i = 0; i <= 60; i++) q.push([210 + Math.cos((i * Math.PI) / 30) * r, 210 + Math.sin((i * Math.PI) / 30) * r]);
    bar(g, c, w, q, 0.5);
  }
  for (let i = 0; i < 40; i++) ink(g, i % 2 ? LIT2 : '#FFC1D2', E(210 + Math.cos((i * Math.PI) / 20) * 194, 210 + Math.sin((i * Math.PI) / 20) * 194, 4, 4));
  piece(g, '#F2C65C', star(210, 210, 34), 0.6);
});
export const cabin = c => card(70, 66, g => {
  bar(g, '#8D6A48', 4, [[14, 24], [35, 4], [56, 24]]);
  piece(g, c, S([[6, 26], [35, 30], [64, 26], [58, 58], [35, 64], [12, 58]]));
  ink(g, LIT2, E(35, 44, 9, 7));
});
export const tent = (a, b) => card(210, 200, g => {
  piece(g, b, P([[20, 198], [28, 92], [182, 92], [190, 198]]));
  for (let i = 0; i < 4; i++) ink(g, a, P([[28 + i * 41, 94], [48 + i * 41, 94], [44 + i * 42, 196], [22 + i * 42, 196]]));
  piece(g, a, S([[8, 100], [60, 60], [105, 14], [150, 60], [202, 100], [105, 108]]), 0.8);
  for (let i = 0; i < 7; i++) piece(g, i % 2 ? a : b, E(26 + i * 26.5, 101, 13, 11), 0.3);
  piece(g, LIT, arch(84, 128, 42, 70, 0.5), 0.5);
  ink(g, LIT2, arch(94, 146, 22, 52, 0.5));
  piece(g, '#F2C65C', S([[105, 16], [105, -2], [128, 5], [105, 12]]), 0.4);
});
/** one arch of the roller coaster, its rail over the top (the train rides on it) */
export const HILLS = [[0, 1.2], [2.2, 3.9], [4.6, 1.5], [7.2, 4.5], [10.0, 1.3], [12.4, 3.2], [15, 1.1]];
export const coaster = pts => card(15.6 * V3, 5 * V3, g => {
  const q = pts.map(([x, y]) => [x * V3 + 10, 5 * V3 - y * V3 + 10]);
  for (let i = 0; i < q.length; i += 5) bar(g, '#D9C6B0', 5, [[q[i][0], q[i][1]], [q[i][0], 5 * V3]], 0.2);
  for (let i = 0; i + 5 < q.length; i += 5) bar(g, '#C7B29B', 3, [[q[i][0], 5 * V3], [q[i + 5][0], q[i + 5][1] + 8]], 0.2);
  bar(g, '#D9594C', 10, q, 0.6);
  for (let i = 2; i < q.length; i += 4) ink(g, LIT2, E(q[i][0], q[i][1] - 1, 3, 3));
});
export const wagon = (c, k) => card(76, 50, g => {
  piece(g, c, S([[4, 14], [16, 20], [58, 20], [72, 8], [70, 38], [38, 46], [6, 40]]));
  for (const x of [20, 56]) piece(g, '#5C4A56', E(x, 43, 6, 6), 0.3);
  ink(g, LIT2, E(38, 32, 5, 5));
  void k;
});
export const cloud = (k = 0) => card(300, 130, g => {
  const c = ['#5C69A8', '#7280BC', '#8C98CE'][k % 3];
  piece(g, c, U(E(80, 86, 62, 38), E(142, 58, 60, 48), E(206, 74, 56, 42), E(252, 98, 40, 26), E(44, 100, 38, 24), rect(44, 92, 208, 32)));
  ink(g, 'rgba(255,255,255,.14)', U(E(136, 46, 40, 26), E(70, 74, 34, 18)));
});
/** the sea: a strip of round waves, one every two steps */
export const wave = (n, c, c2) => card(n * 80, 70, g => {
  const pts = [[0, 70]];
  for (let i = 0; i < n * 2; i++) for (let k = 0; k <= 8; k++) pts.push([i * 40 + k * 5, 24 - Math.sin((k * Math.PI) / 8) * 14]);
  pts.push([n * 80, 70]);
  piece(g, c, P(pts), 0.2);
  for (let i = 0; i < n * 2; i++) line(g, c2, 3, [[i * 40 + 6, 26], [i * 40 + 13, 17], [i * 40 + 20, 14], [i * 40 + 28, 17]]);
});
/** what the friends come along on: a bunch of balloons, their strings together at the bottom */
export const balloons = k => card(130, 190, g => {
  const cs = [['#E9849F', '#F2C65C', '#7FB8D8'], ['#9ED9CF', '#F28C5C', '#C9A6E4'], ['#F2C65C', '#8FC97F', '#E9849F']][k % 3];
  for (const [x, y] of [[36, 60], [94, 56], [65, 34]]) bar(g, '#E8DCC8', 2.4, [[65, 188], [x + (65 - x) * 0.35, 130], [x, y + 30]], 0.1);
  [[36, 52], [94, 48], [65, 32]].forEach(([x, y], i) => {
    piece(g, cs[i], U(E(x, y, 27, 31), P([[x - 5, y + 36], [x + 5, y + 36], [x, y + 28]])), 0.6);
    ink(g, 'rgba(255,255,255,.4)', E(x - 9, y - 11, 6, 9, 0.5));
  });
});
/** grandma's chair, for her on the way up */
export const mast = card(40, 40, g => ink(g, LIT, E(20, 20, 10, 10)));
export const stall = card(150, 130, g => {
  piece(g, '#C79A66', rect(18, 76, 114, 52));
  for (const x of [18, 126]) piece(g, '#9A6B45', rect(x, 24, 7, 104), 0.3);
  for (let i = 0; i < 6; i++) piece(g, i % 2 ? EDGE : '#E9849F', S([[12 + i * 21, 10], [33 + i * 21, 10], [33 + i * 21, 36], [22 + i * 21, 44], [12 + i * 21, 36]]), 0.3);
  ink(g, LIT2, rect(27, 46, 96, 30));
  for (let i = 0; i < 4; i++) piece(g, '#D9A25C', E(42 + i * 22, 72, 10, 7), 0.3);
});
void C;
