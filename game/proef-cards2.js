// The drawings of the castle's inside (set-proefzaal.js): wallpapers, the candles that sleep, everything that fell over, the
// singing portraits, the sea of gold, and the kitchen that is still upside down.
import { E, S, C, U, P, piece, ink, line, eye, rng } from './cut.js';
const K = {
  skin: '#F0C6A2', skin2: '#E2B28C', cream: '#FCF8F1', cream2: '#F4ECDC', cream3: '#E2D6C1', pink: '#F4A6C4', rose: '#E9849F',
  lilac: '#BBA6EA', lilac2: '#9E86D6', mint: '#9ED9CF', mint2: '#6FBFB3', gold: '#E6B748', gold2: '#CF9C35', orange: '#E2803E',
  red: '#D9594C', brown: '#8D6A48', brown2: '#7A5A3E', tan: '#C79A66', dark: '#4B3D3D', ink: '#33262E', blue: '#7FB4D8', blue2: '#5E97C0',
  green: '#7DB56A', green2: '#5F9A55'
};
const cheek = (g, x, y, r = 8) => ink(g, 'rgba(240,120,150,.42)', E(x, y, r * 1.2, r * 0.8)),
  shut = (g, x, y, r = 6, w = 2.8) => line(g, K.ink, w, [[x - r, y - 1], [x - r * 0.4, y + r * 0.45], [x + r * 0.4, y + r * 0.45], [x + r, y - 1]]),
  glad = (g, x, y, r = 6, w = 2.8) => line(g, K.ink, w, [[x - r, y + 2], [x, y - r * 0.6], [x + r, y + 2]]),
  smile = (g, x, y, r = 7, w = 2.6) => line(g, '#8A3D4C', w, Array.from({ length: 7 }, (_, i) => [x - Math.cos(Math.PI * (0.15 + 0.7 * (i / 6))) * r, y + Math.sin(Math.PI * (0.15 + 0.7 * (i / 6))) * r * 0.8])),
  rect = (x, y, w, h) => P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]),
  arch = (x, y, w, h, k = 0.5) => {
    // (a door or a window with a round top: its foot at y + h)
    const r = w / 2,
      up = r * k * 2;
    return P([[x, y + h], ...Array.from({ length: 13 }, (_, i) => [x + r - Math.cos((Math.PI * i) / 12) * r, y + up - Math.sin((Math.PI * i) / 12) * up]), [x + w, y + h]]);
  },
  star = (x, y, r, k = 0.42, n = 5) => P(Array.from({ length: n * 2 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / n,
      q = i % 2 ? r * k : r;
    return [x + Math.cos(a) * q, y + Math.sin(a) * q];
  }));
export { rect, arch, star };

/* ---------------- walls: 44 to a step ---------------- */
export const WALLH = 8,
  U1 = 44;
/** the hall: warm plaster, panels below, a gold ledge, tall windows with evening light; the great blue stair door in the middle */
export const hallWall = w => ({ w: w * U1, h: WALLH * U1, draw: g => {
  const W = w * U1,
    H = WALLH * U1,
    mid = W / 2;
  piece(g, '#F0DDBE', rect(0, 0, W, H), 0);
  // stripes of a paler paper
  for (let x = 22; x < W; x += 88) ink(g, '#F6E8D0', rect(x, 0, 44, H - 96));
  // little crowns all over it
  for (let j = 0; j < 4; j++)
    for (let x = 44 + (j % 2) * 44; x < W; x += 88) ink(g, 'rgba(214,164,92,.55)', P([[x - 9, 52 + j * 58], [x - 10, 40 + j * 58], [x - 4, 46 + j * 58], [x, 37 + j * 58], [x + 4, 46 + j * 58], [x + 10, 40 + j * 58], [x + 9, 52 + j * 58]]));
  // windows, with sky in them
  for (const x of [mid - 330, mid - 190, mid + 190, mid + 330]) {
    piece(g, '#C98F5A', arch(x - 40, 56, 80, 158), 0.7);
    ink(g, '#8FC9DA', arch(x - 33, 64, 66, 143));
    ink(g, 'rgba(255,255,255,.55)', U(E(x - 8, 118, 15, 7), E(x + 5, 113, 12, 8)));
    line(g, '#C98F5A', 5, [[x, 64], [x, 207]]);
    line(g, '#C98F5A', 5, [[x - 33, 136], [x + 33, 136]]);
    // curtains tied to the side
    for (const s of [-1, 1]) {
      piece(g, '#C9705E', S([[x + s * 48, 42], [x + s * 14, 42], [x + s * 26, 110], [x + s * 42, 140], [x + s * 36, 214], [x + s * 60, 214], [x + s * 58, 110]]), 0.6);
      piece(g, K.gold, rect(x + s * 48 - 12, 134, 24, 7), 0.4);
    }
    piece(g, K.gold2, C(x - 62, 40, x + 62, 40, 5, 5), 0.6);
  }
  // panels, and the ledge above them
  piece(g, '#D9B27C', rect(0, H - 92, W, 92), 0.7);
  for (let x = 12; x < W; x += 74) if (Math.abs(x + 31 - mid) > 80) piece(g, '#E4C391', rect(x, H - 74, 58, 58), 0.35);
  piece(g, K.gold, rect(0, H - 98, W, 9), 0.6);
} });
/** the way up: a round arch of white stones, night-blue inside, and in it the first turn of the stairs going up */
export const stairDoor = { w: 200, h: 250, draw: g => {
  const n = 13;
  for (let i = 0; i < n; i++) {
    const a = Math.PI - (Math.PI * i) / (n - 1),
      x = 100 + Math.cos(a) * 82,
      y = 104 - Math.sin(a) * 88;
    piece(g, i % 2 ? '#E9E2D6' : '#FBF6EC', E(x, y, 17, 16), 0.5);
  }
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) piece(g, (i + (s > 0)) % 2 ? '#E9E2D6' : '#FBF6EC', rect(100 + s * 82 - 16, 114 + i * 27, 32, 24), 0.5);
  ink(g, '#39457F', arch(30, 28, 140, 222, 0.55));
  ink(g, '#4B58A0', arch(44, 46, 112, 204, 0.55));
  for (const [x, y, r] of [[64, 74, 6], [134, 66, 5], [104, 52, 7], [84, 98, 4], [142, 104, 6], [58, 122, 5]]) ink(g, '#F8E7A8', star(x, y, r));
  // steps, winding up to the right and out of sight
  for (let i = 0; i < 7; i++) {
    const y = 246 - i * 22,
      x = 44 + i * 9;
    piece(g, i % 2 ? '#E3D3BC' : '#F1E5D2', P([[x, y], [156, y], [156, y - 20], [x + 7, y - 20]]), 0.7);
  }
  piece(g, K.gold, P([[44, 188], [52, 188], [118, 60], [110, 58]]), 0.5);
} };
/** the gallery: deep green with leaves; the treasure room: night blue with stars of gold; the kitchen: tiles, and all of it upside down */
export const galleryWall = w => ({ w: w * U1, h: WALLH * U1, draw: g => {
  const W = w * U1,
    H = WALLH * U1;
  piece(g, '#6FA48C', rect(0, 0, W, H), 0);
  for (let j = 0; j < 7; j++)
    for (let x = 30 + (j % 2) * 30; x < W; x += 60) {
      const y = 26 + j * 40;
      line(g, 'rgba(255,255,255,.18)', 3, [[x, y + 14], [x, y - 10]]);
      ink(g, 'rgba(255,255,255,.18)', U(E(x - 8, y - 2, 8, 4, 0.6), E(x + 8, y - 2, 8, 4, -0.6), E(x, y - 14, 4, 7)));
    }
  piece(g, '#B98A5A', rect(0, H - 60, W, 60), 0.7);
  for (let x = 10; x < W; x += 60) piece(g, '#C99C6A', rect(x, H - 48, 48, 36), 0.35);
  piece(g, '#DDB47E', rect(0, H - 66, W, 8), 0.6);
  piece(g, '#B98A5A', rect(0, 0, W, 12), 0.6);
} });
export const vaultWall = w => ({ w: w * U1, h: WALLH * U1, draw: g => {
  const W = w * U1,
    H = WALLH * U1,
    R = rng(5);
  piece(g, '#5A6BA8', rect(0, 0, W, H), 0);
  for (let j = 0; j < 9; j++)
    for (let x = (j % 2) * 46 - 46; x < W; x += 92) ink(g, R() < 0.5 ? '#6476B4' : '#53649F', rect(x + 2, j * 40 + 2, 88, 36));
  for (let i = 0; i < W / 26; i++) ink(g, 'rgba(248,228,160,.8)', star(R() * W, R() * (H - 110) + 10, 4 + R() * 4));
  // pillars with a gold head
  for (let x = 0; x <= W; x += W / 4) {
    piece(g, '#7B8CC6', rect(x - 17, 0, 34, H), 0.8);
    ink(g, '#8E9ED4', rect(x - 9, 0, 9, H));
    piece(g, K.gold, rect(x - 24, 34, 48, 15), 0.6);
  }
} });
export const kitchenWall = w => ({ w: w * U1, h: WALLH * U1, draw: g => {
  const W = w * U1,
    H = WALLH * U1;
  // (drawn the right way up and turned over: the tiles are at the top, the paper with cherries below)
  g.save();
  g.translate(W, H);
  g.rotate(Math.PI);
  piece(g, '#F6E3C8', rect(0, 0, W, H), 0);
  for (let j = 0; j < 5; j++)
    for (let x = 30 + (j % 2) * 38; x < W; x += 76) {
      const y = 34 + j * 38;
      line(g, '#8FBF7A', 3, [[x - 7, y + 4], [x, y - 10], [x + 8, y + 2]]);
      ink(g, '#E27C74', U(E(x - 8, y + 8, 6, 6), E(x + 9, y + 6, 6, 6)));
    }
  piece(g, '#A9CFD8', rect(0, H - 130, W, 130), 0.6);
  for (let j = 0; j < 4; j++) for (let x = (j % 2) * 18; x < W; x += 36) ink(g, (x / 18 + j) % 4 < 2 ? '#BADAE1' : '#98C3CE', rect(x + 1, H - 129 + j * 33, 34, 31));
  piece(g, '#6FAEBB', rect(0, H - 136, W, 9), 0.6);
  g.restore();
} });
/** the end of a wall between two rooms, as one sees it from in front: a stone pillar */
export const pillar = { w: 60, h: 360, draw: g => {
  piece(g, '#E6D8C2', rect(8, 0, 44, 360));
  for (let i = 0; i < 9; i++) ink(g, i % 2 ? '#DDCDB4' : '#EFE4D2', rect(12, 4 + i * 40, 36, 34));
  piece(g, K.gold, rect(1, 330, 58, 30), 0.6);
  piece(g, K.gold, rect(1, 0, 58, 22), 0.6);
} };

/* ---------------- candles ---------------- */
/** 0 fast asleep in his nightshirt of wax, a last little ember; 1 awake and lit; 2 about to sneeze */
export const candle = { w: 100, h: 190, size: 1, frames: 3, draw: (g, f = 0) => {
  if (f) {
    piece(g, '#F6A03C', S([[50, 0], [68, 26], [66, 48], [50, 56], [34, 48], [33, 26]]), 0.5);
    ink(g, '#FCE08A', S([[50, 16], [60, 34], [57, 48], [50, 52], [43, 48], [41, 34]]));
  } else {
    line(g, '#6B5A4C', 5, [[50, 66], [49, 54]]);
    piece(g, '#E2703C', E(49, 50, 5, 5), 0.3);
  }
  piece(g, '#FBF1DC', S([[24, 72], [36, 60], [64, 60], [76, 72], [78, 128], [76, 168], [24, 168], [22, 128]]));
  piece(g, '#FFFDF6', U(C(30, 72, 28, 100, 7, 8), C(66, 70, 69, 90, 6, 7), C(50, 66, 50, 78, 8, 7)), 0.4);
  if (f === 0) {
    shut(g, 41, 106, 6);
    shut(g, 62, 106, 6);
    ink(g, '#8A3D4C', E(51, 122, 4, 5));
  } else if (f === 1) {
    eye(g, 41, 104, 4.6);
    eye(g, 62, 104, 4.6);
    smile(g, 51, 116, 9);
  } else {
    glad(g, 41, 106, 6);
    glad(g, 62, 106, 6);
    ink(g, '#8A3D4C', E(51, 124, 8, 9));
  }
  cheek(g, 32, 118, 6);
  cheek(g, 71, 118, 6);
  piece(g, K.gold, S([[8, 160], [92, 160], [84, 182], [50, 188], [16, 182]]));
  piece(g, K.gold2, S([[90, 162], [104, 162], [102, 180], [88, 180]]), 0.4);
} };
export const candleStand = { w: 90, h: 170, draw: g => {
  piece(g, K.gold2, U(C(45, 14, 45, 140, 7, 9), E(45, 60, 13, 9), E(45, 104, 12, 8)));
  piece(g, K.gold, S([[8, 166], [20, 142], [70, 142], [82, 166]]), 0.6);
  piece(g, K.gold, rect(14, 4, 62, 13), 0.6);
} };
export const bracket = { w: 90, h: 60, draw: g => {
  piece(g, K.gold2, S([[45, 56], [30, 40], [36, 20], [54, 20], [60, 40]]));
  piece(g, K.gold, rect(12, 6, 66, 14), 0.6);
} };
/** the great chandelier: a gold ring on chains, with room for nine candles and one jester */
export const chandelier = { w: 460, h: 220, draw: g => {
  for (const x of [70, 230, 390]) line(g, K.gold2, 7, [[230, 0], [x, 140]]);
  piece(g, K.gold2, E(230, 12, 14, 12));
  piece(g, K.gold, S([[10, 140], [30, 128], [230, 120], [430, 128], [450, 140], [440, 164], [230, 184], [20, 164]]));
  ink(g, K.gold2, S([[26, 152], [230, 166], [434, 152], [430, 162], [230, 178], [30, 162]]));
  for (const x of [50, 140, 230, 320, 410]) piece(g, '#9FD3DE', S([[x, 170], [x + 10, 190], [x, 214], [x - 10, 190]]), 0.5);
} };

/* ---------------- what fell over in the hall ---------------- */
export const throne = { w: 200, h: 280, draw: g => {
  piece(g, K.gold, S([[26, 100], [30, 30], [60, 16], [100, 4], [140, 16], [170, 30], [174, 100], [172, 190], [28, 190]]));
  piece(g, '#C9525C', S([[46, 104], [50, 48], [100, 28], [150, 48], [154, 104], [152, 180], [48, 180]]), 0.6);
  for (const [x, y] of [[76, 76], [124, 76], [100, 104], [76, 132], [124, 132]]) ink(g, '#A83D48', E(x, y, 4.4, 4.4));
  piece(g, K.gold, P([[74, 22], [72, 2], [86, 10], [100, -4 + 4], [114, 10], [128, 2], [126, 22]]), 0.6);
  piece(g, '#C9525C', S([[18, 178], [100, 168], [182, 178], [186, 208], [100, 214], [14, 208]]));
  piece(g, K.gold2, rect(12, 206, 176, 20), 0.6);
  piece(g, K.gold, U(C(28, 224, 22, 268, 10, 8), C(172, 224, 178, 268, 10, 8)));
  piece(g, K.gold, U(C(12, 150, 14, 206, 11, 10), C(188, 150, 186, 206, 11, 10)), 0.6);
} };
export const vase = { w: 150, h: 210, draw: g => {
  piece(g, '#F4F1EA', S([[52, 8], [98, 8], [94, 44], [138, 92], [132, 160], [104, 204], [46, 204], [18, 160], [12, 92], [56, 44]]));
  piece(g, '#5E8FC4', S([[50, 4], [100, 4], [100, 20], [50, 20]]), 0.5);
  for (const [x, y, r] of [[75, 116, 26], [36, 130, 13], [114, 130, 13]]) {
    for (let i = 0; i < 6; i++) ink(g, '#5E8FC4', E(x + Math.cos(i * 1.047) * r * 0.62, y + Math.sin(i * 1.047) * r * 0.62, r * 0.36, r * 0.36));
    ink(g, K.gold, E(x, y, r * 0.3, r * 0.3));
  }
  ink(g, '#5E8FC4', S([[34, 186], [116, 186], [106, 198], [44, 198]]));
} };
/** a tall clock with a face: his moustache is the hands */
export const clock = { w: 150, h: 340, draw: g => {
  piece(g, '#9A6B45', P([[16, 330], [22, 118], [128, 118], [134, 330]]));
  piece(g, '#7F5536', P([[14, 60], [75, 4], [136, 60], [136, 128], [14, 128]]));
  piece(g, K.cream, E(75, 78, 44, 44), 0.6);
  for (let i = 0; i < 12; i++) ink(g, '#9A6B45', E(75 + Math.sin(i * 0.5236) * 37, 78 - Math.cos(i * 0.5236) * 37, 2.6, 2.6));
  eye(g, 62, 66, 4.6);
  eye(g, 88, 66, 4.6);
  cheek(g, 52, 80, 7);
  cheek(g, 98, 80, 7);
  piece(g, K.dark, U(S([[75, 80], [50, 78], [38, 94], [58, 92]]), S([[75, 80], [100, 78], [112, 94], [92, 92]])), 0.3);
  piece(g, '#6B4630', rect(42, 146, 66, 150), 0.4);
  ink(g, '#53361F', rect(48, 152, 54, 138));
  piece(g, '#B98A5A', rect(6, 318, 138, 18), 0.6);
} };
export const pendulum = { w: 60, h: 140, draw: g => {
  piece(g, K.gold2, rect(27, 0, 6, 104), 0.4);
  piece(g, K.gold, E(30, 114, 20, 20), 0.5);
  ink(g, '#F6DC93', E(24, 108, 7, 7));
} };
export const chest = open => ({ w: 200, h: 190, draw: g => {
  if (open) {
    piece(g, '#8D5F3C', S([[14, 86], [16, 30], [40, 10], [160, 10], [184, 30], [186, 86]]));
    ink(g, '#6B4630', S([[26, 80], [28, 38], [48, 22], [152, 22], [172, 38], [174, 80]]));
    piece(g, K.gold, U(...[34, 58, 84, 110, 138, 164].map((x, i) => E(x, 88 - (i % 2) * 10, 19, 17))), 0.5);
  } else piece(g, '#A8744C', S([[14, 96], [16, 62], [40, 42], [160, 42], [184, 62], [186, 96]]));
  piece(g, '#A8744C', P([[12, 92], [188, 92], [180, 184], [20, 184]]));
  for (const x of [44, 156]) piece(g, K.gold2, rect(x - 7, open ? 92 : 44, 14, open ? 92 : 140), 0.4);
  piece(g, K.gold, rect(84, 86, 32, 34), 0.6);
  ink(g, K.dark, U(E(100, 100, 5, 5), rect(97.5, 100, 5, 11)));
} });
/** the marble great-grandfather: 0 dignified, 1 sneezing */
export const bust = { w: 150, h: 220, frames: 2, size: 1.5, draw: (g, f = 0) => {
  const c = '#EFEAE2',
    c2 = '#D8D0C6';
  piece(g, c2, P([[34, 214], [44, 160], [106, 160], [116, 214]]));
  piece(g, c, S([[14, 164], [30, 130], [75, 120], [120, 130], [136, 164], [75, 176]]));
  piece(g, c, C(75, 100, 75, 130, 17, 20));
  piece(g, c, E(75, 74, 40, 42));
  piece(g, c2, U(E(40, 52, 16, 14), E(60, 34, 18, 14), E(90, 34, 18, 14), E(110, 52, 16, 14), E(34, 78, 11, 13), E(116, 78, 11, 13)), 0.5);
  if (f) {
    glad(g, 62, 72, 7);
    glad(g, 90, 72, 7);
    ink(g, '#8f8478', E(76, 100, 10, 11));
  } else {
    ink(g, '#8f8478', U(E(62, 72, 4, 5), E(90, 72, 4, 5)));
    line(g, '#8f8478', 3, [[68, 102], [84, 102]]);
  }
  piece(g, c2, S([[70, 76], [82, 76], [86, 92], [76, 96], [66, 92]]), 0.4);
  piece(g, '#C9A46A', P([[20, 206], [130, 206], [134, 220], [16, 220]]), 0.6);
} };

/* ---------------- the singing portraits: 0 mouth shut, 1 open ---------------- */
const frameOf = (draw, bg, oval) => ({ w: 200, h: 250, frames: 2, size: 2.5, draw: (g, f = 0) => {
  piece(g, K.gold2, oval ? E(100, 125, 98, 123) : rect(4, 4, 192, 242));
  piece(g, K.gold, oval ? E(100, 125, 90, 115) : rect(12, 12, 176, 226), 0.6);
  const hole = oval ? E(100, 125, 74, 98) : rect(28, 28, 144, 194);
  ink(g, bg, hole);
  g.save();
  g.beginPath();
  hole(g);
  if (g.colour) g.clip();
  draw(g, f);
  g.restore();
  for (const [x, y] of oval ? [[100, 10], [100, 240], [10, 125], [190, 125]] : [[14, 14], [186, 14], [14, 236], [186, 236]]) piece(g, '#F6DC93', E(x, y, 11, 11), 0.5);
} });
const mouth = (g, x, y, f, r = 13) => (f ? (ink(g, '#8A3D4C', E(x, y + 4, r * 0.8, r)), ink(g, '#E98F8F', E(x, y + 10, r * 0.5, r * 0.45))) : smile(g, x, y, r * 0.8));
/** great-grandfather with his beard in curls; the opera aunt with a tower of hair; the baby prince; the dog of the house; the twins */
const grandpa = (g, f) => {
  piece(g, '#7A5A8C', S([[30, 240], [44, 180], [100, 164], [156, 180], [170, 240]]));
  piece(g, '#F0C6A2', E(100, 104, 44, 46));
  piece(g, '#E9E4DA', U(E(64, 146, 20, 22), E(100, 160, 26, 24), E(136, 146, 20, 22), E(80, 170, 16, 16), E(120, 170, 16, 16)), 0.6);
  mouth(g, 100, 128, f, 14);
  piece(g, '#E9E4DA', U(S([[100, 114], [70, 108], [52, 122], [76, 126]]), S([[100, 114], [130, 108], [148, 122], [124, 126]])), 0.5);
  piece(g, '#E0A98A', E(100, 104, 9, 10), 0.4);
  (f ? shut : (h, x, y) => eye(h, x, y, 5))(g, 80, 88);
  (f ? shut : (h, x, y) => eye(h, x, y, 5))(g, 120, 88);
  piece(g, '#C9525C', S([[56, 74], [60, 46], [100, 36], [140, 46], [144, 74], [100, 66]]));
  piece(g, '#FCF8F1', C(58, 74, 142, 74, 9, 9), 0.5);
};
const aunt = (g, f) => {
  piece(g, '#D97F9C', S([[26, 240], [46, 184], [100, 170], [154, 184], [174, 240]]));
  piece(g, '#F0C6A2', C(100, 140, 100, 176, 15, 18));
  piece(g, '#F2D27A', U(E(100, 58, 40, 22), E(100, 40, 33, 20), E(100, 24, 24, 16), E(62, 88, 14, 22), E(138, 88, 14, 22)));
  piece(g, '#F0C6A2', E(100, 108, 40, 42));
  piece(g, '#F2D27A', S([[62, 96], [76, 68], [100, 62], [124, 68], [138, 96], [100, 78]]), 0.5);
  shut(g, 82, 102, 7);
  shut(g, 118, 102, 7);
  cheek(g, 74, 120, 9);
  cheek(g, 126, 120, 9);
  mouth(g, 100, 124, f, 15);
  for (let i = 0; i < 5; i++) piece(g, '#FCF8F1', E(72 + i * 14, 182 + Math.sin(i * 0.785) * 9, 7, 7), 0.4);
  piece(g, '#7FC4B6', S([[118, 34], [146, 14], [150, 34], [128, 44]]), 0.4);
};
const baby = (g, f) => {
  piece(g, '#A9D3E6', S([[36, 240], [48, 186], [100, 174], [152, 186], [164, 240]]));
  piece(g, '#D9A27C', E(100, 116, 52, 50));
  line(g, '#6B4630', 5, [[100, 66], [96, 52], [106, 46], [110, 56]]);
  piece(g, '#D9A27C', U(E(48, 118, 11, 13), E(152, 118, 11, 13)), 0.5);
  if (f) {
    glad(g, 78, 106, 7);
    glad(g, 122, 106, 7);
  } else {
    eye(g, 78, 106, 6);
    eye(g, 122, 106, 6);
  }
  cheek(g, 66, 128, 10);
  cheek(g, 134, 128, 10);
  mouth(g, 100, 134, f, 13);
  piece(g, '#FCF8F1', S([[66, 180], [100, 172], [134, 180], [130, 204], [100, 214], [70, 204]]), 0.5);
};
const hound = (g, f) => {
  piece(g, '#5F86B0', S([[30, 240], [48, 192], [100, 178], [152, 192], [170, 240]]));
  piece(g, '#FCF8F1', S([[70, 188], [100, 200], [130, 188], [124, 214], [100, 206], [76, 214]]), 0.5);
  const y = f ? -8 : 0;
  piece(g, '#B98658', E(100, 100 + y, 46, 44));
  piece(g, '#8D6A48', U(S([[62, 70 + y], [40, 84 + y], [36, 130 + y], [58, 136 + y], [68, 98 + y]]), S([[138, 70 + y], [160, 84 + y], [164, 130 + y], [142, 136 + y], [132, 98 + y]])));
  piece(g, '#F4E6D0', S([[86, 90 + y], [114, 90 + y], [128, 122 + y], [100, 142 + y], [72, 122 + y]]), 0.5);
  if (f) shut(g, 78, 90 + y, 6), shut(g, 122, 90 + y, 6);
  else eye(g, 80, 90, 5.4), eye(g, 120, 90, 5.4);
  ink(g, K.ink, E(100, 106 + y, 9, 7));
  mouth(g, 100, 120 + y, f, 12);
};
const twins = (g, f) => {
  for (const [x, c, d] of [[70, '#E98A5E', 0], [130, '#E98A5E', 1]]) {
    piece(g, d ? '#8FBF93' : '#C9BBEA', S([[x - 40, 240], [x - 28, 190], [x, 178], [x + 28, 190], [x + 40, 240]]));
    piece(g, c, U(E(x, 102, 38, 36), E(x + (d ? 36 : -36), 100, 13, 15)));
    piece(g, '#F6D6BC', E(x, 120, 31, 32), 0.5);
    piece(g, c, S([[x - 32, 112], [x - 22, 88], [x, 84], [x + 22, 88], [x + 32, 112], [x + (d ? -8 : 8), 98]]), 0.5);
    eye(g, x - 11, 118, 4.4);
    eye(g, x + 11, 118, 4.4);
    for (const q of [-18, 0, 18]) ink(g, 'rgba(200,110,70,.5)', E(x + q, 128, 1.8, 1.8));
    if (f) ink(g, '#8A3D4C', E(x, 138, 7, 8));
    else smile(g, x, 132, 7);
  }
};
export const PORTRAITS = [frameOf(grandpa, '#8FA58A'), frameOf(aunt, '#7C8FB8', true), frameOf(baby, '#F0D9A8'), frameOf(hound, '#C98F7A', true), frameOf(twins, '#A9C3B4')];

/* ---------------- the sea of gold ---------------- */
/** one wave of it: a long strip of coins, a crest along its top. `k`: which one, so no two are alike */
export const goldWave = k => ({ w: 1100, h: 130, draw: g => {
  const R = rng(40 + k),
    top = x => 30 + Math.sin(x * 0.0171 + k * 2.1) * 13 + Math.sin(x * 0.041 + k) * 5,
    // (it runs out at its end in a slope, as a heap does)
    low = x => top(x) + 100 * Math.max(0, (x - 1000) / 100) ** 1.7,
    pts = Array.from({ length: 56 }, (_, i) => [i * 20, low(i * 20)]);
  piece(g, ['#C9953A', '#D6A33F', '#E0AF46', '#E8BA50', '#EFC45C'][k], P([[0, 130], ...pts]));
  for (let i = 0; i < 190; i++) {
    const x = R() * 1085,
      y = low(x) + 6 + R() * R() * (124 - low(x));
    ink(g, 'rgba(150,100,30,.4)', E(x + 1.5, y + 2, 11, 7.4));
    ink(g, ['#F6D67E', '#EDBF50', '#F2CB66'][i % 3], E(x, y, 11, 7.2));
    ink(g, 'rgba(190,138,46,.75)', E(x, y, 6.4, 3.9));
  }
  for (let i = 0; i < 9; i++) {
    const x = 50 + i * 122 + R() * 50,
      y = top(x) + 16;
    if (x > 1000) continue;
    if (i % 3 === 0) ink(g, '#D9705E', S([[x, y - 11], [x + 12, y], [x, y + 11], [x - 12, y]]));
    if (i % 3 === 1) ink(g, '#7FC4D8', S([[x, y - 10], [x + 10, y], [x, y + 10], [x - 10, y]]));
  }
} });
/** a plank over the edge of it, laid on two chests */
export const plank = { w: 300, h: 40, draw: g => {
  piece(g, '#B98A5A', S([[4, 10], [150, 4], [296, 8], [296, 26], [150, 30], [4, 30]]));
  for (const x of [40, 120, 200]) line(g, '#96693E', 3, [[x, 14], [x + 46, 15]]);
} };

/* ---------------- the kitchen that is still upside down ---------------- */
export const stove = { w: 300, h: 220, draw: g => {
  piece(g, '#5F6B7A', P([[14, 60], [286, 60], [286, 206], [14, 206]]));
  piece(g, '#4C5665', rect(6, 50, 288, 16), 0.6);
  for (const x of [34, 160]) {
    piece(g, '#7C8896', rect(x, 92, 106, 86), 0.5);
    ink(g, '#F6A03C', S([[x + 20, 164], [x + 26, 124], [x + 40, 142], [x + 54, 112], [x + 68, 142], [x + 82, 124], [x + 88, 164]]));
    line(g, K.gold, 6, [[x + 26, 102], [x + 80, 102]]);
  }
  for (const x of [28, 272]) piece(g, '#4C5665', C(x, 204, x, 216, 8, 8), 0.4);
} };
export const pot = { w: 200, h: 150, draw: g => {
  piece(g, '#C9705E', S([[20, 40], [180, 40], [176, 120], [150, 146], [50, 146], [24, 120]]));
  piece(g, '#D98A7A', S([[10, 32], [190, 32], [190, 48], [10, 48]]), 0.6);
  piece(g, '#A85546', U(C(14, 76, 2, 78, 8, 7), C(186, 76, 198, 78, 8, 7)), 0.5);
  ink(g, 'rgba(255,255,255,.4)', E(58, 92, 9, 22, 0.1));
} };
export const kitchenTable = { w: 330, h: 170, draw: g => {
  piece(g, '#A8744C', U(C(36, 40, 30, 162, 11, 10), C(294, 40, 300, 162, 11, 10)));
  piece(g, '#C99C6A', S([[6, 24], [324, 24], [324, 46], [6, 46]]));
  for (const x of [60, 170, 250]) line(g, '#A8744C', 3, [[x, 34], [x + 44, 35]]);
} };
export const jars = { w: 260, h: 120, draw: g => {
  piece(g, '#A8744C', rect(4, 100, 252, 16));
  for (const [x, c] of [[40, '#E98F8F'], [100, '#F2C65C'], [160, '#8FBF93'], [218, '#C9BBEA']]) {
    piece(g, c, S([[x - 24, 44], [x + 24, 44], [x + 26, 100], [x - 26, 100]]), 0.6);
    piece(g, '#FCF8F1', rect(x - 20, 30, 40, 15), 0.5);
    piece(g, '#FCF8F1', S([[x - 13, 62], [x + 13, 62], [x + 13, 84], [x - 13, 84]]), 0.3);
  }
} };
/** a lamp that hangs from the floor, straight up */
export const lampUp = { w: 120, h: 230, draw: g => {
  line(g, K.dark, 5, [[60, 0], [60, 130]]);
  piece(g, '#E98F6E', S([[60, 116], [92, 140], [112, 190], [8, 190], [28, 140]]));
  piece(g, '#FCE7A6', E(60, 196, 25, 17), 0.5);
} };
/** what lies about on the floor, which is their ceiling: carrot, egg, onion, cheese, fish, an old boot */
export const foods = [0, 1, 2, 3, 4, 5].map(k => ({ w: 110, h: 90, size: 0.52, draw: g => {
  if (k === 0) {
    piece(g, '#6FA85A', U(C(82, 26, 100, 8, 5, 4), C(84, 30, 104, 26, 5, 4), C(78, 24, 84, 4, 5, 4)));
    piece(g, '#E98A3C', S([[88, 22], [92, 42], [44, 74], [10, 82], [22, 58], [66, 26]]));
    for (const [x, y] of [[66, 36], [50, 50], [36, 62]]) line(g, '#C96F2A', 3, [[x, y], [x + 9, y + 9]]);
  } else if (k === 1) {
    piece(g, '#FCF4E6', S([[54, 6], [82, 34], [84, 66], [54, 86], [24, 66], [26, 34]]));
    for (const [x, y] of [[44, 34], [66, 46], [48, 64], [70, 68]]) ink(g, '#D9B27C', E(x, y, 4, 3));
  } else if (k === 2) {
    piece(g, '#8FBF7A', U(C(50, 22, 42, 2, 4, 3), C(56, 22, 60, 2, 4, 3)));
    piece(g, '#C98FA8', S([[54, 14], [84, 40], [80, 76], [54, 86], [28, 76], [24, 40]]));
    for (const x of [38, 54, 70]) line(g, '#A86A88', 2.6, [[54, 20], [x, 50], [54, 84]]);
  } else if (k === 3) {
    piece(g, '#F2C65C', P([[8, 80], [10, 48], [96, 14], [102, 78]]));
    piece(g, '#F6DA8C', P([[10, 48], [96, 14], [100, 24], [16, 56]]), 0.4);
    ink(g, '#D9A53C', U(E(38, 66, 8, 7), E(70, 50, 9, 8), E(82, 70, 6, 5)));
  } else if (k === 4) {
    piece(g, '#6FAEC4', P([[84, 46], [108, 22], [104, 46], [108, 72]]));
    piece(g, '#8FC6D8', S([[4, 48], [28, 22], [70, 24], [94, 46], [70, 70], [28, 72]]));
    eye(g, 26, 42, 5);
    for (const [x, y] of [[50, 38], [64, 46], [52, 56]]) line(g, '#5E97AE', 2.6, [[x, y - 5], [x + 5, y], [x, y + 5]]);
  } else {
    piece(g, '#B5654A', S([[22, 8], [62, 8], [60, 46], [100, 56], [102, 82], [24, 82]]));
    piece(g, '#8F4A35', rect(20, 76, 84, 11), 0.4);
    for (const y of [22, 34, 46]) line(g, '#FCF8F1', 3, [[32, y], [52, y + 3]]);
  }
} }));
export const pancake = { w: 120, h: 44, size: 0.3, draw: g => {
  piece(g, '#D9A15C', S([[4, 18], [30, 6], [60, 10], [92, 4], [116, 18], [108, 34], [88, 30], [70, 40], [40, 32], [14, 36]]));
  ink(g, '#EFC98A', S([[18, 16], [60, 14], [102, 16], [92, 24], [56, 26], [28, 26]]));
} };
/** what the soup thinks of it: bubbles of its own colour */
export const soupDrop = c => ({ w: 60, h: 60, size: 0.3, draw: g => {
  piece(g, c, E(30, 30, 24, 24));
  ink(g, 'rgba(255,255,255,.6)', E(22, 21, 7, 6));
} });
/** a heap of old armour at the end of the slide, and the slippers in a row before it */
export const armourHeap = { w: 260, h: 200, draw: g => {
  const c = '#B9C2CC',
    c2 = '#929DAB';
  piece(g, c2, S([[20, 190], [40, 120], [120, 100], [210, 116], [244, 190]]));
  piece(g, c, S([[60, 180], [70, 90], [130, 74], [186, 92], [196, 180]]));
  piece(g, c, S([[92, 84], [92, 34], [128, 14], [164, 34], [164, 84], [128, 92]]));
  ink(g, '#4C5665', rect(100, 48, 56, 9));
  piece(g, '#C9525C', S([[126, 16], [118, -6], [150, 0], [168, 20], [142, 10]]), 0.5);
  piece(g, c, U(E(46, 160, 24, 20), E(214, 162, 24, 20)));
  for (const y of [120, 144]) line(g, c2, 5, [[88, y], [170, y]]);
} };

/* ---------------- floors, laid flat: 32 to a step ---------------- */
export const F1 = 32;
export const floorOf = (kind, w, d) => ({ w: w * F1, h: d * F1, draw: g => {
  const W = w * F1,
    H = d * F1,
    R = rng(w * 7 + d);
  if (kind === 'tiles') {
    ink(g, '#F3E8D4', rect(0, 0, W, H));
    piece(g, '#F3E8D4', rect(0, 0, W, H), 0);
    for (let j = 0; j * 48 < H; j++) for (let i = 0; i * 48 < W; i++) if ((i + j) % 2) ink(g, R() < 0.5 ? '#DDBE96' : '#E2C6A0', rect(i * 48, j * 48, 47, 47));
    // the carpet from the front door to the stairs
    piece(g, '#D9B04A', rect(W / 2 - 58, 0, 116, H), 0.4);
    piece(g, '#C4555E', rect(W / 2 - 50, 0, 100, H), 0.3);
    for (let y = 16; y < H; y += 42) ink(g, '#D9757C', P([[W / 2, y - 11], [W / 2 + 13, y], [W / 2, y + 11], [W / 2 - 13, y]]));
  } else if (kind === 'wood') {
    piece(g, '#D9A56C', rect(0, 0, W, H), 0);
    // a runner along the pictures, and the shining boards in front of it
    for (let j = 0; j * 26 < H; j++) for (let x = -((j * 97) % 210); x < W; x += 210) ink(g, ['#E0B07A', '#D29C62', '#DCA972'][Math.floor(R() * 3)], rect(x + 1, j * 26 + 1, 208, 24));
    piece(g, '#5D8F78', rect(0, 18, W, 82), 0.4);
    ink(g, '#79A890', rect(0, 26, W, 5));
    ink(g, '#79A890', rect(0, 87, W, 5));
    for (let x = 40; x < W; x += 150) {
      const y = 128 + R() * 74;
      ink(g, 'rgba(255,255,255,.5)', P([[x, y], [x + 86, y - 5], [x + 92, y + 3], [x + 6, y + 9]]));
      ink(g, 'rgba(255,255,255,.35)', P([[x + 20, y + 16], [x + 70, y + 12], [x + 74, y + 17], [x + 24, y + 21]]));
    }
  } else if (kind === 'stone') {
    piece(g, '#6A78A8', rect(0, 0, W, H), 0);
    for (let j = 0; j * 46 < H; j++) for (let x = -((j % 2) * 40); x < W; x += 80) ink(g, ['#7583B4', '#606EA0', '#6D7BAC'][Math.floor(R() * 3)], rect(x + 2, j * 46 + 2, 76, 42));
  } else {
    // (a ceiling, seen from the wrong side: plaster with beams, and a rose of plaster where the lamp hangs)
    piece(g, '#F8F0E0', rect(0, 0, W, H), 0);
    for (let x = 30; x < W; x += 128) piece(g, '#B98A5A', rect(x, 0, 30, H), 0.5);
    for (let i = 0; i < 10; i++) ink(g, '#EFE2CB', E(W / 2 + 8 + Math.cos(i * 0.628) * 34, H / 2 + Math.sin(i * 0.628) * 34, 15, 15));
  }
} });
/** a curtain that hangs in an archway: 0 .. 1 folds */
export const drape = { w: 120, h: 300, draw: g => {
  piece(g, '#B8434F', S([[2, 0], [118, 0], [116, 150], [120, 298], [0, 298], [4, 150]]));
  for (let i = 0; i < 5; i++) ink(g, i % 2 ? '#C95561' : '#A53844', S([[8 + i * 22, 4], [22 + i * 22, 4], [24 + i * 22, 150], [21 + i * 22, 290], [9 + i * 22, 290], [6 + i * 22, 150]]));
  piece(g, K.gold, rect(0, 278, 120, 14), 0.4);
} };
/** a suit of armour in five pieces, from the floor up: boots, legs, breastplate, helmet, plume */
export const ARMOUR = [
  { w: 150, h: 50, tall: 0.42, draw: g => {
    piece(g, '#929DAB', U(S([[14, 48], [14, 20], [30, 6], [54, 8], [72, 34], [72, 48]]), S([[82, 48], [82, 20], [98, 6], [122, 8], [142, 34], [142, 48]])));
    for (const x of [26, 94]) line(g, '#B9C2CC', 5, [[x, 20], [x + 26, 22]]);
  } },
  { w: 120, h: 110, tall: 0.86, draw: g => {
    piece(g, '#B9C2CC', U(C(34, 20, 30, 98, 18, 13), C(86, 20, 90, 98, 18, 13)));
    piece(g, '#929DAB', S([[10, 4], [110, 4], [114, 40], [60, 48], [6, 40]]), 0.6);
    piece(g, '#D5DBE1', U(E(32, 60, 14, 13), E(88, 60, 14, 13)), 0.5);
  } },
  { w: 170, h: 120, tall: 0.94, draw: g => {
    piece(g, '#929DAB', U(C(28, 34, 16, 100, 15, 11), C(142, 34, 154, 100, 15, 11)));
    piece(g, '#B9C2CC', S([[34, 20], [85, 8], [136, 20], [136, 78], [112, 114], [58, 114], [34, 78]]));
    piece(g, '#D5DBE1', U(E(34, 30, 23, 20), E(136, 30, 23, 20)), 0.6);
    line(g, '#929DAB', 5, [[85, 18], [85, 106]]);
    piece(g, K.gold, P([[85, 40], [97, 56], [85, 76], [73, 56]]), 0.4);
  } },
  { w: 110, h: 100, tall: 0.78, draw: g => {
    piece(g, '#B9C2CC', S([[14, 96], [10, 44], [30, 10], [80, 10], [100, 44], [96, 96], [55, 104]]));
    ink(g, '#3E4754', rect(20, 42, 70, 11));
    for (const x of [36, 50, 64, 78]) ink(g, '#6A7585', E(x, 74, 4, 4));
    piece(g, '#D5DBE1', rect(50, 4, 10, 40), 0.4);
  } },
  { w: 100, h: 80, tall: 0.62, draw: g => {
    piece(g, '#D9594C', S([[48, 78], [30, 40], [52, 6], [90, 14], [96, 40], [74, 34], [60, 52], [60, 78]]));
    line(g, '#F08A7C', 4, [[54, 66], [50, 40], [68, 20]]);
  } }
];
/** the rack at the start of the shining floor: a row of slippers */
export const slipperRack = { w: 220, h: 110, draw: g => {
  for (const [x, c] of [[30, '#F7C6D8'], [92, '#A9CFE3'], [154, '#F3DB9A']])
    for (const q of [0, 26]) {
      piece(g, c, U(C(x + q + 2, 60, x + q - 4, 30, 6, 5), C(x + q + 13, 60, x + q + 13, 28, 6, 5)), 0.5);
      piece(g, c, E(x + q + 7, 68, 20, 13), 0.6);
      ink(g, K.ink, E(x + q + 14, 64, 2.4, 2.4));
    }
  piece(g, '#A8744C', rect(2, 80, 216, 12));
  piece(g, '#8D5F3C', U(rect(10, 90, 12, 20), rect(198, 90, 12, 20)));
} };
/* ---------------- what comes up on her head out of the gold ---------------- */
export const coinCard = { w: 40, h: 40, draw: g => {
  piece(g, '#EDBF50', E(20, 20, 15, 15));
  ink(g, '#CF9C35', E(20, 20, 10.5, 10.5));
  ink(g, '#F6D67E', E(20, 20, 8, 8));
} };
export const HATS = [
  { w: 110, h: 74, tall: 0.42, draw: g => {
    piece(g, K.gold, P([[14, 66], [6, 16], [32, 38], [55, 6], [78, 38], [104, 16], [96, 66]]));
    piece(g, K.gold2, rect(13, 54, 84, 14), 0.4);
    for (const [x, c] of [[30, K.red], [55, K.blue], [80, K.red]]) piece(g, c, E(x, 61, 5, 5), 0.3);
  } },
  { w: 130, h: 96, tall: 0.46, draw: g => {
    // (a soup tureen, upside down)
    piece(g, '#F4F1EA', S([[10, 88], [18, 40], [65, 14], [112, 40], [120, 88]]));
    piece(g, '#5E8FC4', rect(6, 78, 118, 11), 0.5);
    piece(g, '#5E8FC4', rect(46, 6, 38, 11), 0.5);
    for (const x of [40, 65, 90]) ink(g, '#5E8FC4', E(x, 52, 7, 7));
  } }
];
