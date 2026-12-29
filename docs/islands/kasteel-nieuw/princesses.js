// Three looks for the princess, each far from the fair's fairy (orange buns, mint dress, boots too big) and from the two sisters.
// 0 stands; 1 her hand in somebody else's, looking up at them. All face right. Cards of 220 x 262, their feet at y 244.
import { E, S, C, U, P, piece, ink, line, eye } from '../../../game/cut.js';
import { COL } from './cast.js';
const K = COL;
const cheek = (g, x, y, r = 7, c = 'rgba(240,120,150,.42)') => ink(g, c, E(x, y, r * 1.2, r * 0.8));
const smile = (g, x, y, r = 8, c = '#8A3D4C') => line(g, c, 2.6, Array.from({ length: 7 }, (_, i) => { const a = Math.PI * (0.15 + 0.7 * (i / 6)); return [x - Math.cos(a) * r, y + Math.sin(a) * r * 0.8]; }));
const crown = (g, x, y, w, h, rot = 0) => {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  piece(g, K.gold, P([[-w, 0], [-w * 1.1, -h], [-w * 0.5, -h * 0.5], [0, -h * 1.15], [w * 0.5, -h * 0.5], [w * 1.1, -h], [w, 0]]));
  piece(g, K.gold2, P([[-w, 0], [-w * 1.02, -h * 0.28], [w * 1.02, -h * 0.28], [w, 0]]), 0.4);
  g.restore();
};
const face = (g, x, y, f) => {
  // startled eyes when she stands in the row
  if (f === 1) {
    ink(g, '#fff', U(E(x - 13, y - 2, 8, 9), E(x + 14, y - 2, 8, 9)));
    eye(g, x - 11, y - 2, 4.4);
    eye(g, x + 16, y - 2, 4.4);
    ink(g, '#8A3D4C', E(x + 3, y + 15, 5, 4));
  } else {
    eye(g, x - 13, y, 4.8);
    eye(g, x + 14, y, 4.8);
    smile(g, x + 2, y + 12);
  }
};

/** A. straight out of bed: pyjamas with stars, her dressing gown trailing like a king's cloak, a sleeping mask, rabbit slippers, a toothbrush */
export function bed(g, f = 0) {
  const hair = '#4A4160', hair2 = '#3B334E', robe = '#C9504E', robe2 = '#AE3F40', pj = '#CFE3F2';
  // the gown trails behind her
  piece(g, robe2, S([[84, 136], [62, 180], [34, 226], [10, 242], [60, 246], [118, 244], [118, 150]]));
  piece(g, K.cream, S([[36, 224], [8, 238], [14, 248], [64, 250], [114, 250], [114, 238], [64, 238]]), 0.5);
  for (const [x, y] of [[34, 242], [62, 245], [90, 245]]) ink(g, '#3A3140', E(x, y, 2.2, 3.4));
  // legs, slippers with ears
  piece(g, pj, U(C(100, 196, 98, 228, 11, 11), C(126, 196, 128, 228, 11, 11)));
  // pyjamas
  piece(g, pj, S([[94, 128], [134, 128], [142, 170], [142, 206], [114, 212], [86, 206], [86, 170]]));
  for (const [x, y] of [[104, 178], [126, 190], [128, 162], [108, 198], [102, 152]]) ink(g, K.gold, S([[x, y - 5], [x + 1.8, y - 1.6], [x + 5, y - 1], [x + 2.4, y + 1.6], [x + 3, y + 5], [x, y + 3], [x - 3, y + 5], [x - 2.4, y + 1.6], [x - 5, y - 1], [x - 1.8, y - 1.6]]));
  // the gown's front, open
  piece(g, robe, S([[88, 128], [108, 130], [100, 170], [94, 236], [58, 236], [70, 170]]), 0.7);
  piece(g, robe, S([[124, 130], [140, 128], [156, 170], [162, 234], [138, 236], [136, 170]]), 0.7);
  piece(g, K.cream, U(C(108, 132, 96, 234, 5, 6), C(124, 132, 138, 234, 5, 6)), 0.4);
  // rabbit slippers, peeping out from under it all
  for (const x of [98, 132]) {
    piece(g, '#F7C6D8', U(C(x + 4, 230, x - 5, 212, 5, 4.4), C(x + 12, 230, x + 9, 210, 5, 4.4)), 0.5);
    ink(g, '#E9849F', U(C(x + 3, 228, x - 4, 215, 2, 1.8), C(x + 12, 228, x + 9.4, 213, 2, 1.8)));
    piece(g, '#F7C6D8', E(x + 6, 238, 19, 10.5), 0.5);
    ink(g, K.ink, E(x + 13, 235, 2.1, 2.1));
    ink(g, '#D0607F', E(x + 23, 238, 2.4, 2));
  }
  // hair: slept on one side, up on the other
  piece(g, hair2, U(C(82, 84, 62, 122, 20, 10), C(146, 84, 152, 114, 18, 9)));
  piece(g, hair, U(E(114, 74, 50, 48), E(74, 66, 24, 24), E(68, 94, 17, 20), C(84, 48, 66, 32, 18, 12), C(100, 40, 94, 18, 15, 9)));
  piece(g, K.skin, E(117, 84, 40, 37), 0.6);
  piece(g, hair, S([[72, 76], [80, 42], [116, 32], [150, 44], [160, 78], [146, 66], [136, 56], [122, 66], [108, 56], [96, 70], [86, 64]]));
  face(g, 117, 86, f);
  cheek(g, 92, 99); cheek(g, 144, 99);
  // toothpaste
  if (f === 0) piece(g, '#fff', U(E(136, 100, 5, 4), E(141, 103, 4, 3)), 0.3);
  // the mask pushed up, the crown on top of it
  piece(g, K.lilac2, S([[80, 52], [98, 44], [116, 50], [136, 44], [154, 54], [146, 66], [128, 64], [116, 58], [104, 64], [88, 66]]), 0.7);
  for (const x of [99, 135]) line(g, '#fff', 2.4, [[x - 8, 54], [x - 3, 58], [x + 3, 58], [x + 8, 54]]);
  crown(g, 122, 40, 24, 22, 0.14);
  // arms: one with the brush, or her hand in somebody's
  if (f === 1) piece(g, robe, C(142, 140, 172, 152, 11, 9)), piece(g, K.skin, E(180, 155, 9, 9), 0.4);
  else {
    piece(g, robe, C(142, 142, 158, 158, 11, 10));
    piece(g, '#fff', C(160, 158, 166, 100, 3.4, 3.4), 0.5);
    piece(g, K.mint2, C(161, 150, 164, 122, 3.6, 3.6), 0.3);
    piece(g, '#fff', P([[158, 94], [172, 95], [171, 107], [157, 106]]), 0.4);
    piece(g, K.skin, E(162, 156, 9, 9), 0.4);
  }
  piece(g, robe, C(88, 142, 78, 176, 12, 10), 0.6);
  piece(g, K.skin, E(77, 184, 8.5, 8.5), 0.4);
}

/** B. one shoe: a cloud of dark curls with a small crown sunk into it, a wide blue ball gown, one shoe and one sock */
export function curls(g, f = 0) {
  const skin = '#A8714C', skin2 = '#946040', hair = '#3B2A2C', gown = '#6E9BD6', gown2 = '#5784C2';
  piece(g, skin2, U(C(102, 206, 100, 232, 8, 8), C(126, 206, 128, 232, 8, 8)));
  piece(g, '#F2F0EA', U(C(100, 218, 100, 238, 9.5, 9), E(107, 240, 15, 7)), 0.4);
  for (const y of [222, 230]) line(g, K.rose, 3.4, [[91, y], [109, y]]);
  piece(g, '#F2C14E', U(E(134, 240, 16, 7), P([[116, 234], [124, 234], [122, 247], [118, 247]])));
  piece(g, gown, S([[96, 128], [132, 128], [150, 164], [188, 214], [168, 224], [114, 230], [60, 224], [40, 214], [78, 164]]));
  piece(g, gown2, S([[40, 214], [76, 204], [114, 214], [152, 204], [188, 214], [168, 226], [114, 232], [60, 226]]), 0.5);
  piece(g, '#FCF8F1', S([[90, 164], [114, 170], [138, 164], [140, 172], [114, 180], [88, 172]]), 0.4);
  piece(g, hair, U(E(114, 62, 58, 48), E(62, 78, 26, 28), E(166, 78, 26, 28), E(78, 36, 28, 24), E(150, 36, 28, 24), E(114, 24, 30, 20), E(66, 108, 18, 16), E(162, 108, 18, 16)));
  for (const [x, y] of [[70, 60], [92, 30], [136, 28], [160, 58], [60, 92], [168, 92]]) line(g, 'rgba(255,255,255,.13)', 3, [[x - 8, y], [x - 3, y - 7], [x + 5, y - 5], [x + 6, y + 2]]);
  piece(g, skin, E(116, 86, 40, 37), 0.6);
  piece(g, hair, U(E(88, 56, 18, 13), E(114, 52, 20, 12), E(142, 57, 17, 13)), 0.4);
  face(g, 116, 88, f);
  cheek(g, 90, 101, 7, 'rgba(230,100,100,.4)'); cheek(g, 143, 101, 7, 'rgba(230,100,100,.4)');
  crown(g, 118, 22, 20, 20, -0.12);
  piece(g, gown, U(E(90, 138, 15, 13), E(138, 138, 15, 13)), 0.6);
  piece(g, skin, U(C(86, 146, 78, 178, 8, 8), f === 1 ? C(144, 144, 178, 156, 8, 8) : C(142, 146, 152, 176, 8, 8)));
}

/** C. half a knight: a black bob, a breastplate over a tutu, shin guards, a pan lid for a shield, the crown on like a helmet */
export function armour(g, f = 0) {
  const skin = '#EBC09A', hair = '#2F2B33', st = '#B9C3CC', st2 = '#97A4B0';
  piece(g, skin, U(C(102, 196, 102, 226, 8, 8), C(128, 196, 128, 226, 8, 8)));
  piece(g, st, U(C(102, 212, 102, 234, 11, 11), C(128, 212, 128, 234, 11, 11), E(108, 240, 17, 7), E(134, 240, 17, 7)));
  for (const x of [102, 128]) ink(g, st2, E(x + 2, 216, 5, 5));
  for (const [c, y, w] of [['#F7C6D8', 200, 62], ['#F4A6C4', 192, 56], ['#E9849F', 184, 46]]) piece(g, c, S([[115 - w, y], [115 - w * 0.5, y - 20], [115 + w * 0.5, y - 20], [115 + w, y], [115 + w * 0.6, y + 8], [115, y + 5], [115 - w * 0.6, y + 8]]), 0.5);
  piece(g, st, S([[92, 126], [138, 126], [144, 152], [134, 178], [115, 184], [96, 178], [86, 152]]));
  line(g, st2, 3, [[115, 134], [115, 178]]);
  ink(g, K.rose, U(E(108, 150, 6, 6), E(120, 150, 6, 6), P([[102.5, 152], [125.5, 152], [114, 165]])));
  piece(g, hair, S([[66, 116], [64, 62], [84, 32], [116, 24], [148, 32], [168, 62], [166, 116], [144, 122], [88, 122]]));
  piece(g, skin, E(116, 86, 40, 37), 0.6);
  piece(g, hair, S([[72, 76], [78, 44], [116, 34], [154, 44], [160, 76], [116, 70]]));
  face(g, 116, 88, f);
  cheek(g, 90, 101); cheek(g, 143, 101);
  piece(g, '#F2C9A8', P([[126, 104], [140, 100], [142, 105], [128, 109]]), 0.3);
  crown(g, 116, 42, 40, 26, 0);
  piece(g, st, U(E(88, 136, 14, 12), E(142, 136, 14, 12)), 0.6);
  piece(g, skin, f === 1 ? C(146, 142, 180, 156, 8, 8) : C(146, 144, 158, 172, 8, 8));
  piece(g, skin, C(84, 144, 74, 168, 8, 8));
  piece(g, '#C9CFD4', E(66, 178, 30, 32));
  piece(g, '#AEB7BF', E(66, 178, 22, 24), 0.3);
  piece(g, K.dark, E(66, 178, 7, 7), 0.6);
}
/** the rabbit slippers alone, their soles at (x, y): two rabbits side by side */
export const slippers = (g, x, y, gap = 34) => {
  for (const q of [x, x + gap]) {
    piece(g, '#F7C6D8', U(C(q + 4, y - 14, q - 6, y - 36, 5.4, 4.8), C(q + 13, y - 14, q + 11, y - 38, 5.4, 4.8)), 0.5);
    ink(g, '#E9849F', U(C(q + 3, y - 17, q - 5, y - 32, 2.2, 2), C(q + 13, y - 17, q + 11.4, y - 34, 2.2, 2)));
    piece(g, '#F7C6D8', E(q + 6, y - 6, 20, 11), 0.5);
    ink(g, K.ink, E(q + 13, y - 9, 2.2, 2.2));
    ink(g, '#D0607F', E(q + 24, y - 6, 2.5, 2.1));
  }
};
/** the blue ball gown on rabbit slippers. `who` 0: dark curls; 1: dark purple hair that has just been slept on.
 *  f: 0 stands, 1 startled with a hand on the one in front, 2 leaps, both arms up */
const gownOn = who => (g, f = 0) => {
  const skin = who ? K.skin : '#A8714C', skin2 = who ? K.skin2 : '#946040', hair = who ? '#4A4160' : '#3B2A2C', gown = '#6E9BD6', gown2 = '#5784C2', up = f === 2;
  piece(g, skin2, U(C(102, 196, 102, 234, 8, 8), C(128, 196, 134, 234, 8, 8)));
  slippers(g, 96, 247, 38);
  if (up) piece(g, skin2, C(92, 142, 56, 104, 8, 8));
  piece(g, gown, S([[96, 128], [132, 128], [150, 160], [184, 200], [166, 210], [114, 216], [62, 210], [44, 200], [78, 160]]));
  piece(g, gown2, S([[44, 200], [78, 191], [114, 200], [150, 191], [184, 200], [166, 212], [114, 218], [62, 212]]), 0.5);
  piece(g, '#FCF8F1', S([[90, 160], [114, 166], [138, 160], [140, 168], [114, 176], [88, 168]]), 0.4);
  if (who) piece(g, hair, U(E(114, 74, 50, 48), E(74, 66, 24, 24), E(68, 94, 17, 20), C(84, 48, 66, 32, 18, 12), C(100, 40, 94, 18, 15, 9), C(146, 84, 152, 112, 18, 10)));
  else {
    piece(g, hair, U(E(114, 62, 58, 48), E(62, 78, 26, 28), E(166, 78, 26, 28), E(78, 36, 28, 24), E(150, 36, 28, 24), E(114, 24, 30, 20), E(66, 108, 18, 16), E(162, 108, 18, 16)));
    for (const [x, y] of [[70, 60], [92, 30], [136, 28], [160, 58], [60, 92], [168, 92]]) line(g, 'rgba(255,255,255,.13)', 3, [[x - 8, y], [x - 3, y - 7], [x + 5, y - 5], [x + 6, y + 2]]);
  }
  piece(g, skin, E(116, 86, 40, 37), 0.6);
  if (who) piece(g, hair, S([[72, 76], [80, 42], [116, 32], [150, 44], [160, 78], [146, 66], [136, 56], [122, 66], [108, 56], [96, 70], [86, 64]]));
  else piece(g, hair, U(E(88, 56, 18, 13), E(114, 52, 20, 12), E(142, 57, 17, 13)), 0.4);
  if (up) {
    for (const x of [103, 130]) line(g, K.ink, 2.8, [[x - 6, 90], [x, 84], [x + 6, 90]]);
    ink(g, '#8A3D4C', E(118, 103, 8, 6.5));
  } else face(g, 116, 88, f);
  const c = who ? undefined : 'rgba(230,100,100,.4)';
  cheek(g, 90, 101, 7, c); cheek(g, 143, 101, 7, c);
  if (who) crown(g, 122, 42, 22, 20, 0.14); else crown(g, 118, 31, 20, 20, -0.12);
  piece(g, gown, U(E(90, 138, 15, 13), E(138, 138, 15, 13)), 0.6);
  if (up) piece(g, skin, C(142, 140, 176, 102, 8, 8));
  else piece(g, skin, U(C(86, 146, 78, 176, 8, 8), f === 1 ? C(144, 144, 178, 156, 8, 8) : C(142, 146, 152, 174, 8, 8)));
};
export const PRINCESSES = {
  royal: { w: 226, h: 262, draw: gownOn(0), frames: 3, size: 1.42 },
  royal2: { w: 226, h: 262, draw: gownOn(1), frames: 3, size: 1.42 },
  bed: { w: 220, h: 262, draw: bed, frames: 2, size: 1.42 },
  curls: { w: 220, h: 262, draw: curls, frames: 2, size: 1.42 },
  armour: { w: 220, h: 262, draw: armour, frames: 2, size: 1.42 }
};
