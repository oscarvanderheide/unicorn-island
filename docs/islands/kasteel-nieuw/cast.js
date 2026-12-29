// First sketches of who lives on the new castle island, cut with the game's own scissors (game/cut.js), so that they can be
// put on a figure sheet later. Nothing in the game loads this. All face right. Sizes are heights in steps.
import { E, S, C, U, P, piece, ink, line, eye } from '../../../game/cut.js';

export const COL = {
  skin: '#F0C6A2', skin2: '#E2B28C', cream: '#FCF8F1', cream2: '#F4ECDC', cream3: '#E2D6C1', pink: '#F4A6C4', rose: '#E9849F',
  lilac: '#BBA6EA', lilac2: '#9E86D6', mint: '#9ED9CF', mint2: '#6FBFB3', gold: '#E6B748', gold2: '#CF9C35', orange: '#E2803E',
  red: '#D9594C', brown: '#8D6A48', brown2: '#7A5A3E', tan: '#C79A66', dark: '#4B3D3D', ink: '#33262E', blue: '#7FB4D8', blue2: '#5E97C0',
  green: '#7DB56A', green2: '#5F9A55'
};
const K = COL;
const cheek = (g, x, y, r = 8) => ink(g, 'rgba(240,120,150,.42)', E(x, y, r * 1.2, r * 0.8));
const smile = (g, x, y, r = 7, w = 2.6, col = '#8A3D4C') =>
  line(g, col, w, Array.from({ length: 7 }, (_, i) => [x + Math.cos(Math.PI * (0.15 + 0.7 * (i / 6))) * -r, y + Math.sin(Math.PI * (0.15 + 0.7 * (i / 6))) * r * 0.8]));
const shut = (g, x, y, r = 6) => line(g, K.ink, 2.8, [[x - r, y - 1], [x - r * 0.4, y + r * 0.45], [x + r * 0.4, y + r * 0.45], [x + r, y - 1]]);
const glad = (g, x, y, r = 6) => line(g, K.ink, 2.8, [[x - r, y + 2], [x, y - r * 0.6], [x + r, y + 2]]);
const crownAt = (g, x, y, w, h, rot = 0, col = K.gold, col2 = K.gold2) => {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  piece(g, col, P([[-w, 0], [-w * 1.12, -h], [-w * 0.55, -h * 0.5], [0, -h * 1.15], [w * 0.55, -h * 0.5], [w * 1.12, -h], [w, 0]]));
  piece(g, col2, P([[-w, 0], [-w * 1.02, -h * 0.26], [w * 1.02, -h * 0.26], [w, 0]]), 0.4);
  for (const [k, c] of [[-1.12, K.rose], [0, K.mint2], [1.12, K.rose]]) piece(g, c, E(w * k, -h * (k ? 1.05 : 1.2), w * 0.13, w * 0.13), 0.4);
  g.restore();
};

/** the princess who overdoes everything: red hair in two buns, a crown far too big for her, a ball gown with a patch, wellies.
 *  0 stands, 1 leaps with her arms up and her crown in the air, 2 startled, both hands before her mouth */
export function princess(g, f = 0) {
  const up = f === 1, oops = f === 2, sh = 128;
  // boots
  piece(g, '#4F8A5C', U(C(88, 196, 86, 222, 9, 10), E(92, 226, 15, 8)));
  piece(g, '#5FA36C', U(C(112, 196, 112, 222, 9, 10), E(119, 226, 15, 8)));
  // far arm
  if (up) piece(g, K.skin2, C(84, sh + 10, 52, 88, 9, 8));
  // gown
  piece(g, '#EFA94A', S([[86, 116], [116, 116], [132, 160], [150, 206], [100, 214], [50, 206], [70, 160]]));
  piece(g, '#FBE3B4', S([[54, 196], [100, 206], [148, 196], [153, 208], [100, 218], [48, 208]]), 0.5);
  piece(g, K.mint, P([[116, 168], [134, 164], [138, 182], [119, 186]]), 0.4);
  line(g, K.mint2, 1.6, [[118, 170], [132, 167], [135, 180], [121, 183], [118, 170]]);
  // hair behind, two buns
  piece(g, '#B94E2B', U(E(62, 34, 19, 18), E(140, 32, 18, 17)));
  piece(g, '#C95C33', E(100, 74, 47, 46));
  // face
  piece(g, K.skin, E(104, 80, 38, 36));
  piece(g, '#C95C33', S([[58, 72], [66, 36], [104, 26], [140, 38], [147, 74], [132, 58], [112, 56], [92, 62], [74, 64]]));
  if (oops) {
    ink(g, '#fff', U(E(98, 78, 8, 9), E(125, 78, 8, 9)));
    eye(g, 99, 79, 4.4);
    eye(g, 125, 79, 4.4);
  } else if (up) {
    glad(g, 98, 80);
    glad(g, 125, 80);
    ink(g, '#8A3D4C', E(113, 97, 8, 7));
  } else {
    eye(g, 99, 80, 4.8);
    eye(g, 125, 80, 4.8);
    smile(g, 113, 92, 9);
  }
  cheek(g, 88, 93, 7);
  cheek(g, 133, 93, 7);
  for (const [x, y] of [[104, 89], [109, 91], [118, 90]]) ink(g, 'rgba(180,95,50,.6)', E(x, y, 1.4, 1.4));
  // the crown: over one eyebrow, or up in the air
  if (up) crownAt(g, 106, 14, 27, 13, 0.2);
  else crownAt(g, 107, 53, 41, 32, oops ? -0.22 : 0.16);
  // near arm(s)
  if (up) piece(g, K.skin, C(116, sh + 8, 154, 90, 9, 8));
  else if (oops) piece(g, K.skin, U(C(118, sh + 10, 118, 106, 9, 9), C(90, sh + 12, 104, 106, 9, 9)));
  else piece(g, K.skin, C(110, sh + 8, 120, 172, 10, 9));
}

/** the queen in her bath: 0 sings, one arm up out of the foam with the bath brush; 1 only the arm and the brush stick out */
export function queenTub(g, f = 0) {
  const only = f === 1;
  // the brush, held up like the sword in the lake
  piece(g, K.tan, C(262, 100, 292, 14, 5, 5));
  piece(g, K.cream3, C(284, 38, 300, -6 + 0, 12, 12));
  for (let i = 0; i < 4; i++) line(g, '#B7A98F', 3, [[293 + i * 3, 32 - i * 9], [304 + i * 3, 36 - i * 9]]);
  piece(g, K.skin, C(228, 158, 262, 102, 13, 11));
  piece(g, K.skin, E(263, 98, 13, 12));
  if (!only) {
    // hair, shoulders, face, shower cap with the crown on top
    piece(g, K.skin, S([[130, 190], [146, 150], [184, 142], [222, 150], [236, 190]]));
    piece(g, K.skin, E(184, 110, 42, 40));
    piece(g, '#A7D8E8', S([[134, 100], [138, 58], [184, 38], [228, 56], [234, 98], [208, 84], [184, 80], [158, 86]]));
    for (const [x, y] of [[160, 66], [186, 56], [210, 70], [176, 76], [146, 84], [222, 86]]) ink(g, '#fff', E(x, y, 5, 5));
    piece(g, '#8CC5DA', S([[132, 102], [158, 86], [184, 81], [210, 85], [236, 100], [210, 96], [184, 92], [158, 97]]), 0.5);
    crownAt(g, 182, 45, 22, 24, -0.1);
    glad(g, 178, 110, 7);
    glad(g, 208, 110, 7);
    ink(g, '#8A3D4C', E(195, 130, 9, 11));
    cheek(g, 166, 124, 8);
    cheek(g, 219, 124, 8);
    ink(g, 'rgba(120,80,60,.9)', E(212, 132, 2, 2));
  }
  // foam behind the rim
  piece(g, K.cream, U(E(92, 172, 34, 26), E(130, 166, 28, 24), E(228, 172, 30, 24), E(262, 176, 26, 20), E(166, 178, 34, 20), E(200, 178, 30, 18)));
  // the tub, on its gold feet
  piece(g, K.gold2, U(E(94, 276, 13, 13), E(244, 276, 13, 13)));
  piece(g, '#F3B9C8', S([[44, 176], [300, 176], [296, 226], [262, 272], [170, 280], [82, 272], [48, 226]]));
  piece(g, '#FBE9EC', C(46, 182, 296, 182, 11, 11), 0.7);
  ink(g, 'rgba(255,255,255,.55)', E(100, 226, 20, 8, -0.4));
  // foam over the rim
  piece(g, K.cream, U(E(80, 188, 24, 18), E(110, 200, 17, 14), E(214, 190, 22, 16), E(246, 198, 16, 13)));
  for (const [x, y, r] of [[92, 178, 6], [222, 182, 5], [120, 176, 5]]) ink(g, 'rgba(160,190,220,.35)', E(x, y, r, r));
}

const spiral = (g, x, y, r, col, w = 5) => {
  const p = [];
  for (let i = 0; i <= 40; i++) {
    const a = -0.6 + (i / 40) * Math.PI * 4.2, q = r * (1 - (i / 40) * 0.92);
    p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]);
  }
  line(g, col, w, p);
};
/** a riding snail with its coat of arms on a cloth. f: which knight's colours */
export function snail(g, f = 0) {
  const a = f ? '#D98A5B' : '#8FB9D9', b = f ? '#C0683C' : '#5E93BE', cloth = f ? K.gold : K.rose;
  piece(g, '#E8C38E', S([[26, 208], [60, 182], [160, 176], [214, 176], [232, 120], [262, 104], [286, 122], [282, 168], [262, 206], [180, 216], [70, 218]]));
  piece(g, '#E8C38E', U(C(256, 116, 250, 70, 5, 5), C(276, 118, 284, 72, 5, 5)));
  piece(g, '#F2D4A6', U(E(250, 64, 10, 10), E(285, 66, 10, 10)), 0.6);
  eye(g, 251, 64, 4.6);
  eye(g, 286, 66, 4.6);
  cheek(g, 262, 150, 8);
  smile(g, 272, 142, 8);
  piece(g, a, E(136, 124, 76, 74));
  spiral(g, 138, 126, 60, b, 8);
  piece(g, cloth, S([[104, 48], [166, 48], [186, 82], [176, 116], [136, 104], [96, 116], [86, 82]]));
  for (const x of [96, 116, 136, 156, 176]) piece(g, K.cream2, E(x, 112 - Math.abs(x - 136) * 0.12 + 2, 5, 5), 0.3);
}
/** a feather duster, in place of a lance */
export function duster(g) {
  piece(g, K.tan, C(14, 34, 150, 34, 5, 5));
  piece(g, K.gold, C(144, 34, 160, 34, 8, 8));
  for (const [a, c] of [[-0.75, K.pink], [0.75, K.pink], [-0.42, K.lilac], [0.42, K.lilac], [0, K.cream]])
    piece(g, c, S([[158, 34 - 6], [190 + Math.cos(a) * 34, 34 + Math.sin(a) * 46 - 10], [206 + Math.cos(a) * 24, 34 + Math.sin(a) * 50], [188 + Math.cos(a) * 30, 34 + Math.sin(a) * 40 + 11], [158, 34 + 6]]), 0.6);
}

/** the ghost: 0 only two striped socks (his sheet blew off), 1 under his own sheet, 2 under the king's flowery curtain */
export function ghost(g, f = 0) {
  const sock = (x, y, r) => {
    g.save();
    g.translate(x, y);
    g.rotate(r);
    piece(g, K.cream, U(C(0, -26, 0, 4, 9, 10), C(2, 8, 18, 10, 10, 9)));
    for (const [yy, c] of [[-26, K.red], [-12, K.red], [2, K.red]]) ink(g, c, P([[-10, yy], [10, yy], [10, yy + 7], [-10, yy + 7]]));
    ink(g, K.red, E(24, 11, 6, 8));
    g.restore();
  };
  sock(76, 206, f ? 0 : -0.06);
  sock(112, 208 - (f ? 0 : 12), f ? 0 : 0.16);
  if (!f) return;
  const c = f === 2 ? '#F2B8C6' : K.cream;
  piece(g, c, S([[42, 190], [50, 84], [66, 30], [98, 16], [130, 30], [146, 84], [156, 190], [138, 178], [122, 194], [104, 180], [84, 194], [66, 180]]));
  if (f === 2) for (const [x, y] of [[74, 60], [122, 56], [64, 118], [100, 140], [136, 122], [84, 166], [124, 168]]) {
    for (let i = 0; i < 5; i++) ink(g, '#fff', E(x + Math.cos(i * 1.257) * 6, y + Math.sin(i * 1.257) * 6, 4.4, 4.4));
    ink(g, K.gold, E(x, y, 3.6, 3.6));
  }
  ink(g, K.ink, U(E(94, 82, 7, 10), E(122, 82, 7, 10)));
  cheek(g, 80, 102, 8);
  cheek(g, 136, 102, 8);
  smile(g, 108, 98, 8);
}

/** a corgi puppy. 0 stands, 1 asleep, only its head and paws (for in the crown) */
export function pup(g, f = 0) {
  const c = '#E0964F', c2 = '#C97C39';
  if (f === 1) {
    piece(g, c, U(P([[34, 44], [28, 8], [58, 28]]), P([[86, 28], [114, 8], [110, 44]])));
    ink(g, '#F0B9A2', U(P([[38, 38], [35, 18], [52, 30]]), P([[92, 30], [108, 18], [105, 38]])));
    piece(g, c, E(71, 58, 40, 34));
    piece(g, K.cream, S([[64, 26], [78, 26], [86, 62], [98, 76], [72, 92], [44, 76], [56, 62]]), 0.4);
    ink(g, K.ink, E(71, 66, 6, 4.6));
    shut(g, 50, 58, 6);
    shut(g, 92, 58, 6);
    return;
  }
  piece(g, c2, U(C(54, 96, 52, 112, 9, 8), C(104, 96, 104, 112, 9, 8)));
  piece(g, K.cream, E(26, 74, 10, 9));
  piece(g, c, S([[26, 90], [28, 64], [70, 58], [116, 64], [122, 92], [100, 104], [46, 104]]));
  piece(g, K.cream, U(C(66, 96, 64, 114, 9, 8), C(116, 96, 118, 114, 9, 8), E(112, 92, 16, 14)), 0.5);
  piece(g, c, U(P([[92, 34], [88, 0], [116, 20]]), P([[128, 18], [150, -2], [150, 34]])));
  piece(g, c, E(122, 50, 32, 29));
  piece(g, K.cream, S([[116, 22], [128, 22], [136, 50], [156, 62], [138, 78], [112, 72], [118, 50]]), 0.4);
  eye(g, 112, 46, 4.2);
  eye(g, 139, 46, 4.2);
  ink(g, K.ink, E(145, 60, 5.4, 4.2));
  piece(g, '#EE8FA6', E(140, 74, 5, 7), 0.3);
}
/** the king's crown upside down, five puppies asleep in it */
export function crownBasket(g) {
  const at = (x, y, k, r) => {
    g.save();
    g.translate(x, y);
    g.rotate(r);
    g.scale(k, k);
    pup(g, 1);
    g.restore();
  };
  at(24, 10, 0.92, -0.18);
  at(214, 14, 0.92, 0.2);
  at(120, -4, 0.96, 0.02);
  piece(g, K.gold2, S([[34, 86], [320, 86], [300, 110], [54, 110]]), 0.4);
  at(66, 46, 0.92, -0.08);
  at(172, 48, 0.92, 0.1);
  piece(g, K.gold, P([[26, 108], [328, 108], [318, 190], [286, 176], [262, 214], [232, 178], [204, 176], [177, 220], [150, 176], [122, 178], [92, 214], [68, 176], [36, 190]]));
  piece(g, K.gold2, P([[26, 108], [328, 108], [325, 128], [29, 128]]), 0.4);
  for (const [x, c] of [[80, K.rose], [177, K.mint2], [274, K.rose]]) piece(g, c, E(x, 152, 10, 11), 0.4);
}

/** the royal treasurer: a money pig who hiccups coins. 1: hic, a coin jumps out of his slot */
export function moneypig(g, f = 0) {
  const c = '#F3AEBE', c2 = '#E08FA4';
  piece(g, c2, U(C(70, 150, 68, 176, 13, 12), C(158, 150, 158, 176, 13, 12)));
  line(g, c2, 6, [[24, 96], [14, 88], [18, 78], [28, 82], [24, 92]]);
  piece(g, c, S([[28, 116], [40, 60], [100, 36], [170, 44], [206, 88], [196, 140], [140, 164], [62, 158]]));
  piece(g, c, U(C(92, 152, 90, 178, 13, 12), C(180, 150, 182, 176, 13, 12)));
  piece(g, c2, P([[148, 52], [150, 20], [178, 42]]), 0.6);
  piece(g, c, P([[176, 56], [190, 22], [206, 56]]), 0.6);
  piece(g, '#F9C9D4', E(214, 104, 19, 21), 0.6);
  ink(g, '#B76178', U(E(210, 104, 3.4, 6), E(220, 104, 3.4, 6)));
  eye(g, 184, 84, 5.4);
  cheek(g, 176, 110, 10);
  ink(g, '#A9566B', C(88, 44, 124, 40, 4, 4));
  for (const [x, y] of [[74, 94], [112, 118], [128, 78], [62, 130]]) {
    for (let i = 0; i < 5; i++) ink(g, '#fff', E(x + Math.cos(i * 1.257) * 7, y + Math.sin(i * 1.257) * 7, 5, 5));
    ink(g, K.gold, E(x, y, 4, 4));
  }
  if (f) {
    piece(g, K.gold, E(106, 12, 19, 19));
    ink(g, K.gold2, E(106, 12, 12, 12));
    ink(g, K.gold, E(106, 12, 9, 9));
  }
}

/** an ermine, one of the king's own: 0 sits up, 1 in the air, long and white, the tip of its tail black */
export function ermine(g, f = 0) {
  const c = K.cream, s = K.cream3;
  if (f === 1) {
    piece(g, s, U(C(58, 82, 30, 100, 7, 5), C(112, 74, 142, 92, 7, 5)));
    piece(g, c, S([[34, 84], [44, 52], [88, 40], [126, 48], [138, 66], [120, 82], [84, 72], [54, 96]]));
    piece(g, c, C(40, 74, 12, 52, 7, 5));
    piece(g, '#3A3140', C(13, 53, 4, 40, 6, 3), 0.4);
    piece(g, c, U(C(50, 86, 22, 88, 7, 5), C(118, 76, 150, 80, 7, 5)));
  } else {
    piece(g, s, U(C(56, 88, 54, 116, 7, 6), C(108, 88, 110, 116, 7, 6)));
    piece(g, c, S([[34, 92], [36, 60], [74, 48], [112, 54], [128, 66], [122, 98], [80, 102], [44, 104]]));
    piece(g, c, C(40, 76, 16, 46, 7, 5));
    piece(g, '#3A3140', C(16, 46, 16, 30, 6, 3), 0.4);
    piece(g, c, U(C(48, 94, 44, 118, 7, 6), C(116, 92, 118, 118, 7, 6)));
  }
  const y = f === 1 ? -4 : 0;
  piece(g, c, C(116, 66 + y, 128, 44 + y, 15, 14));
  piece(g, c, U(E(118, 22 + y, 7, 8), E(140, 22 + y, 7, 8)));
  ink(g, '#F2C4CC', U(E(118, 23 + y, 3.6, 4.4), E(140, 23 + y, 3.6, 4.4)));
  piece(g, c, S([[108, 34 + y], [116, 20 + y], [142, 20 + y], [156, 38 + y], [160, 48 + y], [146, 58 + y], [116, 56 + y]]));
  eye(g, 134, 36 + y, 4.2);
  ink(g, '#33262e', E(156, 44 + y, 3.6, 3));
  cheek(g, 130, 48 + y, 5.5);
}
/** the dormouse in its nightcap who cannot sleep: something jingles under the mattresses */
export function dormouse(g) {
  piece(g, '#B98658', C(28, 92, 8, 70, 10, 8));
  piece(g, '#CB9A6B', S([[24, 96], [34, 60], [70, 52], [98, 70], [98, 100], [60, 108]]));
  piece(g, '#CB9A6B', U(E(60, 38, 13, 13), E(98, 36, 13, 13)));
  ink(g, '#F0B9A2', U(E(60, 38, 7, 7), E(98, 36, 7, 7)));
  piece(g, '#CB9A6B', E(82, 58, 32, 27));
  piece(g, K.cream2, E(98, 68, 14, 10), 0.4);
  piece(g, K.lilac, S([[56, 40], [76, 20], [70, 2], [40, 4], [28, 26], [46, 16], [54, 22]]));
  piece(g, K.cream, E(28, 28, 8, 8), 0.5);
  ink(g, '#fff', U(E(78, 54, 8, 8), E(102, 54, 7, 8)));
  eye(g, 79, 55, 4.2);
  eye(g, 102, 55, 4.2);
  ink(g, '#D98A96', E(108, 64, 3.4, 3));
}
/** the lake's monster: 0 its head and neck, 1 one hump. He is shy and hums along with the queen */
export function monster(g, f = 0) {
  const c = '#8CC9A9', c2 = '#6BAF8E';
  if (f === 1) {
    piece(g, c, S([[4, 90], [22, 34], [80, 10], [138, 34], [156, 90]]));
    for (const [x, y] of [[46, 34], [80, 20], [114, 34]]) piece(g, K.gold, E(x, y - 6, 10, 10), 0.5);
    for (const [x, y] of [[60, 58], [100, 56], [82, 76]]) ink(g, c2, E(x, y, 9, 7));
    return;
  }
  piece(g, c, S([[30, 214], [40, 130], [56, 70], [96, 62], [104, 100], [92, 150], [96, 214]]));
  for (const [x, y] of [[36, 170], [40, 130], [48, 94]]) piece(g, K.gold, E(x, y, 9, 9), 0.5);
  piece(g, c, U(C(78, 30, 74, 8, 5, 4), C(104, 28, 110, 8, 5, 4)));
  piece(g, K.gold, U(E(74, 7, 8, 8), E(111, 7, 8, 8)), 0.5);
  piece(g, c, S([[56, 60], [66, 26], [110, 22], [156, 44], [160, 70], [126, 86], [76, 84]]));
  eye(g, 104, 46, 5.6);
  ink(g, c2, U(E(146, 50, 3, 3)));
  cheek(g, 102, 66, 9);
  smile(g, 134, 62, 10);
}
/** the frog who has been kissed so often: 0 frog with a tiny crown */
export function frog(g) {
  const c = '#8FBF5A', c2 = '#74A544';
  piece(g, c2, U(E(34, 92, 24, 12), E(118, 92, 24, 12)));
  piece(g, c, S([[28, 92], [34, 52], [76, 40], [118, 52], [124, 92], [76, 102]]));
  piece(g, '#E6EDC0', E(76, 78, 30, 19), 0.4);
  piece(g, c, U(E(50, 38, 15, 15), E(102, 38, 15, 15)));
  ink(g, '#fff', U(E(51, 37, 9, 9), E(101, 37, 9, 9)));
  eye(g, 53, 38, 5);
  eye(g, 99, 38, 5);
  crownAt(g, 76, 34, 15, 17, 0.05);
  cheek(g, 42, 64, 7);
  cheek(g, 110, 64, 7);
  smile(g, 76, 58, 18);
  ink(g, 'rgba(225,90,120,.75)', U(E(118, 58, 4, 3), E(122, 52, 4, 3)));
}
/** the cook on the ceiling */
export function cook(g) {
  piece(g, '#6A7BA6', U(C(88, 214, 88, 244, 12, 11), C(118, 214, 118, 244, 12, 11)));
  piece(g, K.dark, U(E(92, 250, 16, 8), E(124, 250, 16, 8)));
  piece(g, K.cream, S([[62, 220], [58, 160], [80, 124], [128, 124], [150, 160], [146, 220], [104, 230]]));
  piece(g, '#DDE6EE', S([[78, 222], [80, 168], [130, 168], [134, 222], [104, 228]]), 0.4);
  piece(g, K.skin, E(106, 90, 40, 37));
  piece(g, '#6E4A34', S([[74, 100], [92, 104], [108, 98], [126, 104], [146, 98], [134, 114], [108, 108], [86, 116]]), 0.5);
  piece(g, K.cream, U(E(76, 38, 24, 22), E(106, 26, 28, 24), E(136, 38, 24, 22), P([[68, 44], [146, 44], [140, 68], [72, 68]])));
  eye(g, 98, 84, 4.6);
  eye(g, 124, 84, 4.6);
  cheek(g, 84, 96, 8);
  cheek(g, 136, 96, 8);
  piece(g, K.cream, C(138, 146, 172, 128, 13, 11));
  piece(g, K.skin, E(178, 124, 11, 10));
  piece(g, K.dark, U(C(178, 122, 214, 112, 4, 4), S([[206, 104], [256, 92], [262, 104], [214, 120]])));
}
/** a royal quail: round, speckled, a pleated collar, and a curl on her head that nods with every step */
export function quail(g) {
  piece(g, K.gold2, U(C(52, 100, 50, 118, 3, 3), C(68, 100, 70, 118, 3, 3)));
  piece(g, '#8A6B9A', C(26, 78, 8, 66, 9, 4));
  piece(g, '#9C7DAE', E(58, 76, 42, 32));
  piece(g, '#B9A0C8', S([[62, 62], [98, 62], [98, 92], [76, 106], [54, 104]]), 0.4);
  piece(g, '#8A6B9A', S([[26, 66], [56, 58], [66, 76], [46, 92], [24, 82]]), 0.6);
  for (const [x, y] of [[36, 72], [48, 68], [44, 80], [80, 78], [72, 90], [86, 90]]) ink(g, '#FCF8F1', E(x, y, 3, 3));
  piece(g, '#9C7DAE', C(86, 60, 92, 42, 14, 16));
  piece(g, K.cream, U(...[0, 1, 2, 3, 4, 5, 6].map(i => E(67 + i * 7, 60 + Math.sin(i * 0.52) * 5, 7, 9))));
  piece(g, '#4A3B5C', U(C(90, 28, 92, 14, 2.6, 3), C(92, 14, 106, 12, 4, 7)), 0.6);
  piece(g, K.gold, P([[105, 38], [119, 44], [105, 49]]), 0.5);
  eye(g, 97, 40, 4.2);
  cheek(g, 92, 50, 5);
}

const roomy = D => {
  // (room above the drawing for what is in the air: a crown, a coin, the brush)
  const t = D.top || 0;
  return t ? { ...D, h: D.h + t, size: (D.size * (D.h + t)) / D.h, draw: (g, f) => (g.save(), g.translate(0, t), D.draw(g, f), g.restore()) } : D;
};
const ALL = {
  princess: { w: 200, h: 240, draw: princess, top: 22, frames: 3, size: 1.3 },
  queenTub: { w: 340, h: 296, draw: queenTub, top: 22, frames: 2, size: 1.75 },
  snail: { w: 310, h: 226, draw: snail, frames: 2, size: 1.35 },
  duster: { w: 250, h: 74, draw: duster, frames: 1, size: 0.4 },
  ghost: { w: 200, h: 232, draw: ghost, frames: 3, size: 1.25 },
  pup: { w: 172, h: 126, draw: pup, top: 10, frames: 2, size: 0.5 },
  crownBasket: { w: 354, h: 226, draw: crownBasket, top: 12, frames: 1, size: 0.95 },
  moneypig: { w: 246, h: 196, draw: moneypig, top: 18, frames: 2, size: 1.0 },
  ermine: { w: 170, h: 126, draw: ermine, top: 6, frames: 2, size: 0.55 },
  dormouse: { w: 126, h: 114, draw: dormouse, frames: 1, size: 0.4 },
  monster: { w: 172, h: 220, draw: monster, top: 12, frames: 2, size: 2.1 },
  frog: { w: 152, h: 110, draw: frog, frames: 1, size: 0.42 },
  cook: { w: 270, h: 264, draw: cook, frames: 1, size: 1.6 },
  quail: { w: 128, h: 124, draw: quail, frames: 1, size: 0.52 }
};
export const CAST = Object.fromEntries(Object.entries(ALL).map(([k, D]) => [k, roomy(D)]));
