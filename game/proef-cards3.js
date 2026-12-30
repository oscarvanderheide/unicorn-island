// The drawings of the castle's tower (set-proeftoren.js): its walls, the flights that fold, the plate that tips, the junk whose
// shadow is mama, the windows on the way up and the roof.
import { E, S, C, U, P, piece, ink, line, eye, rng } from './cut.js';
import { rect, arch, star } from './proef-cards2.js';
const K = {
  cream: '#FCF8F1', cream3: '#E2D6C1', rose: '#E9849F', gold: '#E6B748', gold2: '#CF9C35', red: '#D9594C', brown: '#8D6A48',
  brown2: '#7A5A3E', tan: '#C79A66', dark: '#4B3D3D', ink: '#33262E', blue: '#6FA3D0', green: '#7DB56A'
};
export const TW = 17,
  U3 = 40;
/** a round tower's wall from inside: big pale stones, darker to the sides. `tone`: how late it is on this floor */
export const towerWall = (h, tone, seed) => ({ w: TW * U3, h: h * U3, draw: g => {
  const W = TW * U3,
    H = h * U3,
    R = rng(seed),
    [base, a, b, c] = [['#E9D6B4', '#F2E3C6', '#DFC9A2', '#EBD9B8'], ['#E3BFA4', '#EDCDB2', '#D6AE94', '#E6C4A9'], ['#A79AC2', '#B4A8CD', '#978AB6', '#ADA0C8'], ['#6E78AE', '#7A84B8', '#636DA3', '#747EB3']][tone];
  piece(g, base, rect(0, 0, W, H), 0);
  for (let j = 0, y = 0; y < H; j++, y += 34) for (let x = -((j % 2) * 34); x < W; x += 68) ink(g, [a, b, c][Math.floor(R() * 3)], rect(x + 1.5, y + 1.5, 65, 31));
  // (round: the light falls off to both sides)
  for (let i = 0; i < 5; i++) for (const s of [0, 1]) ink(g, 'rgba(70,50,80,.055)', rect(s ? W - 26 - i * 24 : 0, 0, 26 + i * 24, H));
} });
export const ledge = (w, tone = 0) => ({ w: w * U3, h: 34, draw: g => {
  const W = w * U3;
  piece(g, ['#C9AE82', '#B98F76', '#8176A3'][tone], P([[10, 12], [W - 10, 12], [W - 34, 33], [34, 33]]));
  piece(g, ['#F6EAD2', '#F0D6BE', '#C6BBDD'][tone], rect(1, 1, W - 2, 14), 0.6);
} });
/** one step of a flight in its strip's colour, seen from the side it shows */
export const step = (c, c2) => ({ w: 46, h: 40, draw: g => {
  piece(g, c, rect(1, 4, 44, 35));
  piece(g, c2, rect(1, 1, 44, 9), 0.4);
  ink(g, 'rgba(255,255,255,.35)', rect(5, 16, 36, 4));
} });
/** the handle of a strip: pull here */
export const tab = (c, c2) => ({ w: 90, h: 190, draw: g => {
  piece(g, c, rect(33, 0, 24, 110));
  ink(g, c2, rect(42, 0, 6, 110));
  piece(g, c, g2 => {
    E(45, 142, 40, 40)(g2);
    // (the hole a finger goes through)
    g2.moveTo(45 + 19, 142);
    g2.arc(45, 142, 19, 0, Math.PI * 2, true);
  });
  piece(g, c2, P([[33, 92], [57, 92], [45, 108]]), 0.3);
} });
export const smallDoor = open => ({ w: 120, h: 170, draw: g => {
  piece(g, '#F6EAD2', arch(4, 2, 112, 168, 0.5), 0.7);
  ink(g, open ? '#FBE3A4' : '#6B4A3A', arch(16, 16, 88, 154, 0.5));
  if (open) {
    ink(g, '#FFF3CE', arch(34, 50, 52, 120, 0.5));
    piece(g, '#9A6B45', P([[12, 168], [12, 60], [22, 34], [30, 28], [30, 168]]), 0.6);
  } else {
    piece(g, '#9A6B45', arch(18, 18, 84, 152, 0.5), 0.4);
    for (const x of [40, 60, 80]) line(g, '#7F5536', 3, [[x, 30], [x, 166]]);
    piece(g, K.gold, E(88, 106, 7, 7), 0.4);
  }
  ink(g, '#F2C65C', star(60, 12, 9));
} });
export const cord = { w: 40, h: 170, draw: g => {
  piece(g, K.gold2, rect(17, 0, 6, 120));
  piece(g, K.gold, S([[10, 118], [30, 118], [34, 160], [20, 168], [6, 160]]), 0.6);
  piece(g, K.gold2, E(20, 118, 12, 8), 0.4);
} };
/** the flight of stairs behind the wall, between two floors: w by h steps, going up to the right (or left: turned over) */
export const flight = (w, h, tone = 0) => ({ w: w * U3 + 40, h: h * U3 + 70, draw: g => {
  const W = w * U3,
    H = h * U3,
    n = Math.round(w * 1.7),
    pts = [[10, H + 66], [10, H + 34]];
  for (let i = 0; i < n; i++) pts.push([14 + (i / n) * W, 34 + H - ((i + 1) / n) * H], [14 + ((i + 1) / n) * W, 34 + H - ((i + 1) / n) * H]);
  pts.push([W + 30, 34], [W + 30, 66], [46, H + 66]);
  piece(g, ['#C99C6A', '#B98A72', '#8A7FB0'][tone], P(pts));
  for (let i = 0; i < n; i++) ink(g, ['#E8C894', '#E0B79A', '#B9AEDA'][tone], rect(14 + (i / n) * W, 34 + H - ((i + 1) / n) * H, W / n, 6));
} });
/** a window on the way up: 0 the gardens, big, everybody waves; 1 smaller, and red sun; 2 only clouds and the first stars */
export const windowView = k => ({ w: 170, h: 190, draw: g => {
  piece(g, '#F6EAD2', arch(2, 2, 166, 186, 0.5));
  const hole = arch(16, 16, 138, 158, 0.5);
  ink(g, ['#F8DFA6', '#EFA58F', '#4E5A98'][k], hole);
  g.save();
  g.beginPath();
  hole(g);
  if (g.colour) g.clip();
  if (k < 2) {
    ink(g, k ? '#F8D08A' : '#FFF6DC', E(k ? 60 : 118, k ? 104 : 54, 20, 20));
    ink(g, ['#8FB2A6', '#B07F92'][k], P([[0, 124], [34, 88], [60, 116], [96, 80], [130, 112], [170, 92], [170, 190], [0, 190]]));
    ink(g, ['#8CBF72', '#9A8F6E'][k], S([[-10, 128], [60, 112], [120, 122], [190, 110], [190, 200], [-10, 200]]));
    const s = k ? 0.55 : 1,
      y = k ? 156 : 142;
    // the lake with the tub, the mattresses, the king, the ghost
    ink(g, ['#7FC4D8', '#A98BB0'][k], E(46, y, 34 * s, 9 * s));
    ink(g, '#F3B9C8', rect(46 - 12 * s, y - 13 * s, 24 * s, 11 * s));
    ink(g, '#A7D8E8', E(46, y - 18 * s, 7 * s, 7 * s));
    for (let i = 0; i < 4; i++) ink(g, ['#F2B8C6', '#A9CFE3', '#F3DB9A', '#B9DDBB'][i], rect(128 - 15 * s, y - 4 * s - i * 5 * s, 30 * s, 4.4 * s));
    for (const [x, c] of [[78, '#C9525C'], [94, '#FCF8F1'], [106, '#E8A13C']]) {
      ink(g, c, U(E(x, y + 12 * s, 6 * s, 10 * s), E(x, y - 1 * s, 5 * s, 5 * s)));
      line(g, c, 3 * s, [[x + 4 * s, y + 8 * s], [x + 11 * s, y - 6 * s]]);
    }
  } else {
    for (const [x, y, r] of [[50, 60, 7], [112, 48, 5], [130, 88, 6], [40, 104, 4], [84, 82, 8]]) ink(g, '#F8E7A8', star(x, y, r));
    ink(g, '#C9C4E0', U(E(40, 160, 44, 18), E(96, 168, 50, 20), E(140, 156, 34, 16)));
    ink(g, '#E6E2F2', U(E(56, 168, 34, 12), E(116, 176, 40, 14)));
  }
  g.restore();
  line(g, '#F6EAD2', 6, [[85, 16], [85, 176]]);
  line(g, '#F6EAD2', 6, [[16, 98], [154, 98]]);
} });

/* ---------------- the room that tips ---------------- */
export const PL = 14;
export const plate = { w: PL * U3, h: 46, draw: g => {
  const W = PL * U3;
  piece(g, '#A8744C', S([[4, 22], [W - 4, 22], [W - 60, 42], [W / 2, 46], [60, 42]]));
  piece(g, '#D9A56C', rect(2, 2, W - 4, 22), 0.6);
  for (let x = 40; x < W; x += 86) line(g, '#B98450', 3, [[x, 5], [x, 21]]);
} };
export const ball = { w: 130, h: 130, draw: g => {
  piece(g, '#D9705E', E(65, 65, 60, 60));
  piece(g, '#F3DB9A', S([[8, 48], [65, 34], [122, 48], [124, 74], [65, 62], [6, 74]]), 0.3);
  for (const [x, y] of [[40, 96], [66, 104], [92, 96]]) ink(g, '#F3DB9A', star(x, y, 9));
} };
/** a mat: a pair of soles to stand on */
export const mat = k => ({ w: 110, h: 34, draw: g => {
  piece(g, ['#8FBF93', '#A9CFE3', '#A9CFE3', '#8FBF93'][k], S([[4, 18], [16, 4], [94, 4], [106, 18], [94, 30], [16, 30]]));
  ink(g, K.cream, U(E(43, 17, 9, 6, 0.1), E(67, 17, 9, 6, -0.1)));
} });
export const ladder = { w: 100, h: 270, draw: g => {
  piece(g, '#A8744C', U(rect(12, 0, 13, 252), rect(75, 0, 13, 252)));
  for (let i = 0; i < 8; i++) piece(g, '#C99C6A', rect(8, 14 + i * 30, 84, 11), 0.5);
  for (const x of [18, 82]) {
    piece(g, K.dark, E(x, 256, 13, 13));
    ink(g, '#8C7D7D', E(x, 256, 5, 5));
  }
} };
export const armchair = { w: 170, h: 160, draw: g => {
  piece(g, '#5E8FC4', S([[22, 128], [18, 40], [50, 8], [120, 8], [152, 40], [148, 128]]));
  piece(g, '#7FAAD6', S([[40, 100], [40, 46], [84, 26], [130, 46], [130, 100]]), 0.4);
  piece(g, '#5E8FC4', U(C(22, 82, 22, 126, 17, 15), C(148, 82, 148, 126, 17, 15)));
  piece(g, '#7FAAD6', S([[34, 96], [136, 96], [138, 124], [32, 124]]), 0.5);
  piece(g, K.brown2, U(rect(28, 134, 14, 20), rect(128, 134, 14, 20)));
  for (const [x, y] of [[64, 52], [106, 52], [84, 74]]) ink(g, '#4E7CB0', E(x, y, 4, 4));
} };
export const pudding = { w: 140, h: 110, draw: g => {
  piece(g, '#F4F1EA', E(70, 98, 66, 10));
  piece(g, '#F2C6CE', S([[22, 96], [32, 40], [54, 18], [86, 18], [108, 40], [118, 96]]));
  piece(g, '#D9705E', S([[34, 44], [54, 16], [86, 16], [106, 44], [98, 60], [84, 48], [70, 64], [56, 48], [42, 60]]), 0.5);
  piece(g, '#C4454F', E(70, 10, 9, 9), 0.4);
  eye(g, 56, 74, 4);
  eye(g, 84, 74, 4);
  line(g, '#8A3D4C', 2.6, [[62, 84], [70, 88], [78, 84]]);
} };
export const hatch = open => ({ w: 150, h: 60, draw: g => {
  piece(g, '#8D5F3C', rect(3, 3, 144, 30));
  ink(g, open ? '#FFF0BE' : '#6B4630', rect(14, 10, 122, 20));
  if (open) piece(g, '#A8744C', P([[136, 10], [146, 10], [146, 58], [136, 58]]), 0.5);
  else for (const x of [44, 75, 106]) line(g, '#A8744C', 4, [[x, 11], [x, 29]]);
} });

/* ---------------- the junk whose shadow is mama ---------------- */
/** each stands on its pin in the middle of its card, turned the way that is right. `ghost`: only its shape, for the shadow */
const junk = (w, h, draw) => ({ w, h, draw });
export const JUNK = {
  // a barrel on its side: her body
  ton: junk(170, 120, g => {
    piece(g, '#A8744C', S([[12, 24], [85, 8], [158, 24], [166, 60], [158, 96], [85, 112], [12, 96], [4, 60]]));
    for (const y of [36, 60, 84]) line(g, '#8D5F3C', 3, [[12, y], [158, y]]);
    for (const x of [40, 130]) piece(g, '#7C8896', rect(x - 6, 14, 12, 92), 0.4);
  }),
  // a stool with four long legs: hers
  kruk: junk(150, 150, g => {
    piece(g, '#C99C6A', U(C(28, 20, 16, 140, 9, 7), C(58, 20, 52, 142, 9, 7), C(98, 20, 102, 142, 9, 7), C(124, 20, 134, 140, 9, 7)));
    piece(g, '#A8744C', rect(8, 6, 134, 22), 0.6);
  }),
  // an old boot, upside down: her neck and her head
  laars: junk(170, 200, g => {
    piece(g, '#B5654A', S([[92, 196], [158, 196], [160, 110], [156, 40], [110, 8], [60, 14], [12, 34], [10, 62], [40, 78], [84, 84]]));
    piece(g, '#8F4A35', S([[156, 36], [112, 2], [56, 8], [8, 30], [14, 40], [60, 24], [110, 18], [148, 46]]), 0.4);
    piece(g, '#E3D3BC', rect(88, 176, 76, 20), 0.5);
    for (const y of [104, 126, 148]) line(g, '#FCF8F1', 4, [[96, y], [118, y + 4]]);
  }),
  // an umbrella, rolled up: her horn
  paraplu: junk(60, 190, g => {
    piece(g, '#7A5AA6', P([[30, 2], [48, 140], [12, 140]]));
    for (const y of [50, 80, 110]) line(g, '#9D7FC6', 4, [[24, y], [40, y + 14]]);
    piece(g, K.brown2, rect(26, 136, 8, 34), 0.4);
    line(g, K.brown2, 8, [[30, 168], [32, 182], [44, 182], [46, 172]]);
  }),
  // a mop: her tail
  dweil: junk(110, 190, g => {
    piece(g, K.tan, rect(50, 4, 10, 70));
    piece(g, '#E8E0D0', S([[32, 66], [78, 66], [100, 120], [96, 184], [70, 176], [56, 188], [40, 176], [14, 184], [10, 120]]));
    for (const x of [30, 46, 62, 78]) line(g, '#CFC4AE', 4, [[52 + (x - 52) * 0.4, 74], [x, 124], [x + (x - 54) * 0.2, 174]]);
    piece(g, '#D9705E', rect(34, 60, 42, 14), 0.5);
  })
};
export const lampBig = { w: 130, h: 150, draw: g => {
  piece(g, '#5F6B7A', S([[26, 146], [40, 122], [90, 122], [104, 146]]));
  piece(g, K.gold2, U(rect(56, 96, 18, 30)));
  piece(g, '#7C8896', S([[24, 40], [100, 18], [116, 60], [100, 98], [30, 88]]));
  piece(g, '#FFF0BE', S([[14, 38], [34, 34], [40, 64], [36, 92], [18, 90], [8, 64]]), 0.5);
} };
export const rackPole = { w: 60, h: 250, draw: g => {
  piece(g, '#8D5F3C', rect(24, 4, 12, 222));
  piece(g, '#7A5A3E', S([[4, 248], [14, 222], [46, 222], [56, 248]]), 0.6);
} };

/* ---------------- the roof ---------------- */
export const battlement = w => ({ w: w * U3, h: 80, draw: g => {
  const W = w * U3;
  for (let x = 4; x < W - 20; x += 62) piece(g, '#7A84B8', rect(x, 2, 38, 40));
  piece(g, '#6E78AE', rect(0, 34, W, 44), 0.6);
  for (let x = 6; x < W; x += 58) ink(g, '#7A84B8', rect(x, 42, 50, 15));
  for (let x = -20; x < W; x += 58) ink(g, '#646EA4', rect(x, 60, 50, 15));
} });
export const roofPole = g => piece(g, K.gold2, rect(10, 0, 7, 198));
export const roofFlag = { w: 90, h: 200, draw: g => {
  piece(g, K.gold2, rect(10, 0, 7, 198));
  piece(g, '#E9849F', S([[18, 10], [50, 4], [86, 16], [70, 32], [86, 52], [46, 46], [18, 56]]), 0.6);
} };
/** on the roof: the small round house over the stairs, its door open and the light on inside; and the moon */
export const stairHouse = { w: 190, h: 260, draw: g => {
  piece(g, '#7A84B8', P([[34, 258], [38, 104], [152, 104], [156, 258]]));
  for (const [x, y, w] of [[44, 122, 30], [112, 130, 32], [46, 176, 14], [136, 190, 14], [120, 236, 26]]) ink(g, '#8E97C6', rect(x, y, w, 12));
  piece(g, '#5A4E86', P([[16, 112], [95, 10], [174, 112]]), 0.7);
  ink(g, '#6B5F98', P([[95, 14], [95, 108], [128, 108]]));
  piece(g, '#F6EAD2', arch(58, 134, 74, 126, 0.5), 0.6);
  ink(g, '#FBD98F', arch(66, 144, 58, 116, 0.5));
  ink(g, '#FFF0C4', arch(78, 172, 34, 88, 0.5));
  piece(g, '#E9849F', S([[95, 12], [96, -2], [116, 4], [110, 12], [96, 14]]), 0.4);
} };
export const moon = { w: 200, h: 200, draw: g => {
  piece(g, '#F7EBC8', E(100, 100, 90, 90));
  ink(g, '#FBF4DE', E(92, 92, 72, 72));
  for (const [x, y, r] of [[70, 70, 14], [124, 96, 20], [84, 130, 11], [136, 142, 9]]) ink(g, '#EBD9AC', E(x, y, r, r));
} };
