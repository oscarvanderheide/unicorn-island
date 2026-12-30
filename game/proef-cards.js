// The drawings of the castle island's try-out (set-proef.js): the princess, her mother in the bath, her father in his
// nightcap, the quail, the castle on one card, the lake monster's neck and the small wrong door. Not for the game itself yet.
import { E, S, C, U, P, piece, ink, line, eye } from './cut.js';
import { CARDS6, kingHead, KING, arm, leg, within, ROSE } from './cards6.js';
const COL = {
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

function queenTub(g, f = 0) {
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

function quail(g) {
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

const pCheek = (g, x, y, r = 7, c = 'rgba(240,120,150,.42)') => ink(g, c, E(x, y, r * 1.2, r * 0.8));
const pSmile = (g, x, y, r = 8, c = '#8A3D4C') => line(g, c, 2.6, Array.from({ length: 7 }, (_, i) => { const a = Math.PI * (0.15 + 0.7 * (i / 6)); return [x - Math.cos(a) * r, y + Math.sin(a) * r * 0.8]; }));
const pCrown = (g, x, y, w, h, rot = 0) => {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  piece(g, K.gold, P([[-w, 0], [-w * 1.1, -h], [-w * 0.5, -h * 0.5], [0, -h * 1.15], [w * 0.5, -h * 0.5], [w * 1.1, -h], [w, 0]]));
  piece(g, K.gold2, P([[-w, 0], [-w * 1.02, -h * 0.28], [w * 1.02, -h * 0.28], [w, 0]]), 0.4);
  g.restore();
};
const pFace = (g, x, y, f) => {
  // startled eyes when she stands in the row
  if (f === 1) {
    ink(g, '#fff', U(E(x - 13, y - 2, 8, 9), E(x + 14, y - 2, 8, 9)));
    eye(g, x - 11, y - 2, 4.4);
    eye(g, x + 16, y - 2, 4.4);
    ink(g, '#8A3D4C', E(x + 3, y + 15, 5, 4));
  } else {
    eye(g, x - 13, y, 4.8);
    eye(g, x + 14, y, 4.8);
    pSmile(g, x + 2, y + 12);
  }
};

/** the rabbit slippers alone, their soles at (x, y): two rabbits side by side */
const slippers = (g, x, y, gap = 34) => {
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
  } else pFace(g, 116, 88, f);
  const c = who ? undefined : 'rgba(230,100,100,.4)';
  pCheek(g, 90, 101, 7, c); pCheek(g, 143, 101, 7, c);
  if (who) pCrown(g, 122, 42, 22, 20, 0.14); else pCrown(g, 118, 31, 20, 20, -0.12);
  piece(g, gown, U(E(90, 138, 15, 13), E(138, 138, 15, 13)), 0.6);
  if (up) piece(g, skin, C(142, 140, 176, 102, 8, 8));
  else piece(g, skin, U(C(86, 146, 78, 176, 8, 8), f === 1 || f === 3 ? C(144, 144, 182, f === 3 ? 134 : 156, 8, 8) : C(142, 146, 152, 174, 8, 8)));
};
const WALL = '#E5CFA6', WALL2 = '#D4BB8E', STONE = '#CBAF7F', DOOR = '#B9763A', DOOR2 = '#9C5F2C', GLASS = '#7FB0C4';
const wobble = (o, x, y) => (o.bend ? o.bend(x, y) : [x, y]);
/** the whole castle on a card of 760 x 900, its foot at y = 880, its middle x = 380.
 *  o.bend(x, y): where each point goes (for one that is only half blown up); o.flag: 0 white flags, 1 her own painted ones; o.hat: the great tower with a pointed roof on it, as before the fall */
function castleDraw(o = {}) {
  const q = (x, y) => wobble(o, x, y),
    // a wall whose sides follow the bend: cut in slices
    slab = (g, col, x0, x1, y0, y1, lift = 1, n = 8) => {
      const L = [], R = [];
      for (let i = 0; i <= n; i++) {
        const y = y0 + ((y1 - y0) * i) / n;
        L.push(q(x0, y));
        R.unshift(q(x1, y));
      }
      piece(g, col, P([...L, ...R]), lift);
    },
    shape = (g, col, pts, lift = 1) => piece(g, col, P(pts.map(p => q(...p))), lift),
    crenels = (g, col, x0, x1, y, n, h = 26) => {
      const w = (x1 - x0) / (n * 2 - 1);
      for (let i = 0; i < n; i++) shape(g, col, [[x0 + i * 2 * w, y + 3], [x0 + i * 2 * w, y - h], [x0 + (i * 2 + 1) * w, y - h], [x0 + (i * 2 + 1) * w, y + 3]], 0.7);
    },
    stones = (g, list) => list.forEach(([x, y, w]) => shape(g, STONE, [[x, y], [x + w, y], [x + w, y + 15], [x, y + 15]], 0.3)),
    window_ = (g, x, y, w, h) => {
      const top = [];
      for (let i = 0; i <= 8; i++) top.push([x - (Math.cos((Math.PI * i) / 8) * w) / 2, y - h + w / 2 - (Math.sin((Math.PI * i) / 8) * w) / 2]);
      shape(g, DOOR2, [[x - w / 2 - 5, y + 5], ...top.map(([a, b]) => [a + (a - x) * 0.22, b - 5]), [x + w / 2 + 5, y + 5]], 0.6);
      shape(g, GLASS, [[x - w / 2, y], ...top, [x + w / 2, y]], 0);
      const a = q(x, y), b = q(x, y - h);
      line(g, DOOR2, 3, [a, b]);
    },
    roof = (g, col, col2, x, y, w, h) => {
      shape(g, col, [[x - w / 2, y], [x - w * 0.26, y - h * 0.5], [x, y - h], [x + w * 0.26, y - h * 0.5], [x + w / 2, y]]);
      shape(g, col2, [[x - w / 2, y], [x - w * 0.45, y - h * 0.1], [x + w * 0.45, y - h * 0.1], [x + w / 2, y]], 0.4);
      shape(g, col2, [[x - w * 0.36, y - h * 0.31], [x - w * 0.315, y - h * 0.4], [x + w * 0.315, y - h * 0.4], [x + w * 0.36, y - h * 0.31]], 0.2);
    },
    flag = (g, x, y, s = 1, col = '#FCF8F1') => {
      const a = q(x, y), b = q(x, y - 46 * s);
      piece(g, '#8D6A48', C(...a, ...b, 2.6, 2.6), 0.4);
      const p = [[x, y - 46 * s], [x + 44 * s, y - 38 * s], [x + 34 * s, y - 28 * s], [x + 46 * s, y - 16 * s], [x, y - 14 * s]].map(p => q(...p));
      piece(g, o.flag ? '#F4A6C4' : col, P(p), 0.6);
      if (o.flag) ink(g, K.gold, E(...q(x + 17 * s, y - 30 * s), 6 * s, 6 * s));
    };
  return g => {
    // the great tower, behind on the right
    slab(g, WALL2, 452, 548, 160, 880, 1, 18);
    slab(g, '#C9AF80', 520, 548, 160, 880, 0, 18);
    shape(g, WALL, [[438, 172], [438, 132], [562, 132], [562, 172]]);
    crenels(g, WALL, 438, 562, 134, 4, 30);
    for (const y of [250, 380, 510]) window_(g, 494, y, 36, 62);
    stones(g, [[458, 282, 26], [516, 296, 22], [458, 418, 24], [518, 434, 18], [488, 548, 24], [456, 176, 22]]);
    if (o.hat) roof(g, '#8CC3C9', '#79B1B8', 500, 138, 160, 92), flag(g, 500, 52, 1);
    else flag(g, 500, 106, 1.25);
    // the keep
    slab(g, WALL, 250, 450, 420, 880);
    roof(g, '#8CC3C9', '#79B1B8', 350, 424, 244, 118);
    window_(g, 350, 560, 62, 88);
    // side towers
    slab(g, WALL2, 84, 196, 470, 880);
    slab(g, WALL2, 566, 678, 470, 880);
    roof(g, '#DB6A58', '#C95A49', 140, 474, 154, 152);
    roof(g, '#B79AD9', '#A385C9', 622, 474, 154, 152);
    flag(g, 140, 326);
    flag(g, 622, 326);
    window_(g, 140, 580, 38, 62);
    window_(g, 622, 580, 38, 62);
    // the front wall
    slab(g, WALL, 178, 586, 640, 880);
    crenels(g, WALL, 178, 586, 642, 8, 28);
    window_(g, 246, 774, 52, 72);
    window_(g, 518, 774, 52, 72);
    stones(g, [[190, 664, 34], [420, 660, 30], [300, 672, 28], [196, 800, 30], [548, 690, 28], [470, 838, 32], [260, 838, 34], [96, 620, 26], [160, 660, 24], [100, 760, 28], [578, 640, 26], [642, 700, 26], [590, 800, 28], [262, 460, 26], [414, 500, 24], [420, 610, 22]]);
    // the door
    const arch = r => {
      const p = [];
      for (let i = 0; i <= 10; i++) p.push([382 - Math.cos((Math.PI * i) / 10) * r, 770 - Math.sin((Math.PI * i) / 10) * r * 1.1]);
      return p;
    };
    shape(g, STONE, [[382 - 66, 880], ...arch(66), [382 + 66, 880]], 0.6);
    shape(g, DOOR, [[382 - 52, 880], ...arch(52), [382 + 52, 880]], 0.4);
    const a = q(382, 880), b = q(382, 713);
    line(g, DOOR2, 4, [a, b]);
    ink(g, K.gold, U(E(...q(370, 812), 5, 5), E(...q(394, 812), 5, 5)));
    // two pennants
    for (const [x, c, c2] of [[140, '#D9594C', K.gold], [622, '#9E86D6', K.gold]]) {
      shape(g, c, [[x - 22, 612], [x + 22, 612], [x + 22, 716], [x, 740], [x - 22, 716]], 0.6);
      ink(g, c2, E(...q(x, 660), 11, 11));
    }
  };
}

const gown = gownOn(0);
/** from behind: only curls, the gown, and two pairs of rabbit ears. 1: both hands up against the door */
function gownBack(g, f = 0) {
  const skin = '#A8714C',
    hair = '#3B2A2C';
  piece(g, '#946040', U(C(104, 196, 104, 234, 8, 8), C(126, 196, 126, 234, 8, 8)));
  for (const x of [100, 130]) {
    piece(g, '#F7C6D8', U(C(x - 5, 236, x - 9, 214, 5, 4.6), C(x + 5, 236, x + 8, 213, 5, 4.6)), 0.5);
    piece(g, '#F7C6D8', E(x, 241, 15, 10), 0.5);
    piece(g, '#FCF8F1', E(x, 240, 6, 6), 0.4);
  }
  if (f === 1) piece(g, skin, U(C(92, 142, 62, 100, 8, 8), C(138, 142, 168, 100, 8, 8)));
  piece(g, '#6E9BD6', S([[96, 128], [132, 128], [150, 160], [184, 200], [166, 210], [114, 216], [62, 210], [44, 200], [78, 160]]));
  piece(g, '#5784C2', S([[44, 200], [78, 191], [114, 200], [150, 191], [184, 200], [166, 212], [114, 218], [62, 212]]), 0.5);
  piece(g, '#FCF8F1', S([[90, 160], [114, 166], [138, 160], [140, 168], [114, 176], [88, 168]]), 0.4);
  piece(g, '#FCF8F1', U(S([[114, 168], [94, 158], [90, 176]]), S([[114, 168], [134, 158], [138, 176]])), 0.5);
  if (f !== 1) piece(g, skin, U(C(86, 146, 76, 176, 8, 8), C(142, 146, 152, 176, 8, 8)));
  piece(g, '#6E9BD6', U(E(90, 138, 15, 13), E(138, 138, 15, 13)), 0.6);
  piece(g, hair, U(E(114, 66, 58, 52), E(62, 78, 26, 28), E(166, 78, 26, 28), E(78, 36, 28, 24), E(150, 36, 28, 24), E(114, 24, 30, 20), E(68, 106, 20, 18), E(160, 106, 20, 18), E(114, 108, 34, 20)));
  for (const [x, y] of [[70, 60], [92, 34], [136, 32], [160, 58], [60, 92], [168, 92], [114, 70], [100, 100], [136, 96]]) line(g, 'rgba(255,255,255,.13)', 3, [[x - 8, y], [x - 3, y - 7], [x + 5, y - 5], [x + 6, y + 2]]);
  pCrown(g, 114, 31, 20, 20, 0);
}
/** the lake monster's neck, straight up out of the water: they take it for a tree */
function neck(g) {
  piece(g, '#7FC09A', S([[34, 24], [96, 24], [112, 120], [116, 300], [128, 556], [10, 556], [20, 300], [26, 120]]));
  for (const y of [70, 170, 270, 370, 470]) piece(g, K.gold, E(24 - (y - 70) * 0.02, y, 15, 16), 0.6);
  for (const [x, y] of [[72, 90], [58, 170], [88, 230], [54, 320], [92, 390], [66, 470], [98, 510]]) ink(g, 'rgba(60,120,90,.28)', E(x, y, 11, 8));
}
/** a small house with a small door. 0 shut, 1 open */
function hut(g, f = 0) {
  piece(g, '#E5CFA6', P([[30, 98], [160, 98], [154, 216], [36, 216]]));
  piece(g, '#9E86D6', P([[8, 106], [95, 24], [182, 106]]));
  piece(g, K.gold, E(95, 20, 9, 9), 0.5);
  const arch = S([[66, 216], [66, 148], [95, 122], [124, 148], [124, 216]]);
  piece(g, STONE, S([[58, 216], [58, 146], [95, 112], [132, 146], [132, 216]]), 0.5);
  if (f === 1) {
    piece(g, '#4B3D3D', arch, 0.2);
    piece(g, DOOR, P([[124, 144], [152, 132], [152, 221], [124, 216]]), 0.6);
    ink(g, K.gold, E(145, 180, 4, 4));
  } else {
    piece(g, DOOR, arch, 0.3);
    line(g, DOOR2, 3, [[95, 124], [95, 216]]);
    ink(g, K.gold, E(112, 178, 4.4, 4.4));
  }
}
/** what is left in her hand: the doorknob, with a bit of door */
function knob(g) {
  piece(g, DOOR, P([[12, 18], [28, 10], [44, 16], [62, 8], [68, 34], [62, 52], [66, 70], [44, 64], [30, 72], [14, 60], [20, 42]]));
  piece(g, K.gold2, E(41, 40, 16, 16), 0.7);
  piece(g, K.gold, E(41, 38, 12, 12), 0.6);
}
/** in her thoughts: her own front door */
function doorThought(g) {
  piece(g, STONE, S([[56, 168], [56, 74], [100, 20], [144, 74], [144, 168]]), 0.6);
  piece(g, DOOR, S([[68, 168], [68, 80], [100, 38], [132, 80], [132, 168]]), 0.5);
  line(g, DOOR2, 4, [[100, 42], [100, 168]]);
  ink(g, K.gold, U(E(91, 112, 5, 5), E(109, 112, 5, 5)));
}
const koning = CARDS6.koning,
  nightcap = g => {
    piece(g, '#7C9BD1', S([[58, 84], [60, 30], [96, 4], [150, 8], [172, 40], [172, 84], [114, 72]]));
    piece(g, '#7C9BD1', S([[84, 12], [50, 22], [22, 58], [30, 74], [62, 56], [96, 34]]), 0.8);
    piece(g, '#FCF8F1', E(24, 70, 13, 13), 0.8);
    piece(g, '#FCF8F1', S([[56, 74], [114, 60], [174, 74], [172, 90], [114, 76], [58, 90]]), 0.6);
  },
  capped = (g, f) => {
    koning.draw(g, f);
    nightcap(g);
  };
const spiral = (g, x, y, r, col, w = 5) => {
  const p = [];
  for (let i = 0; i <= 40; i++) {
    const a = -0.6 + (i / 40) * Math.PI * 4.2, q = r * (1 - (i / 40) * 0.92);
    p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]);
  }
  line(g, col, w, p);
};
/** a riding snail with its coat of arms on a cloth. f: which knight's colours */
function snail(g, f = 0) {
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
function duster(g) {
  piece(g, K.tan, C(14, 34, 150, 34, 5, 5));
  piece(g, K.gold, C(144, 34, 160, 34, 8, 8));
  for (const [a, c] of [[-0.75, K.pink], [0.75, K.pink], [-0.42, K.lilac], [0.42, K.lilac], [0, K.cream]])
    piece(g, c, S([[158, 34 - 6], [190 + Math.cos(a) * 34, 34 + Math.sin(a) * 46 - 10], [206 + Math.cos(a) * 24, 34 + Math.sin(a) * 50], [188 + Math.cos(a) * 30, 34 + Math.sin(a) * 40 + 11], [158, 34 + 6]]), 0.6);
}

/** a corgi puppy. 0 stands, 1 asleep, only its head and paws (for in the crown) */
function pup(g, f = 0) {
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
function crownBasket(g) {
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
function moneypig(g, f = 0) {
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
function ermine(g, f = 0, tip = '#3A3140') {
  const c = K.cream, s = K.cream3;
  if (f === 1) {
    piece(g, s, U(C(58, 82, 30, 100, 7, 5), C(112, 74, 142, 92, 7, 5)));
    piece(g, c, S([[34, 84], [44, 52], [88, 40], [126, 48], [138, 66], [120, 82], [84, 72], [54, 96]]));
    piece(g, c, C(40, 74, 12, 52, 7, 5));
    piece(g, tip, C(13, 53, 4, 40, 6, 3), 0.4);
    piece(g, c, U(C(50, 86, 22, 88, 7, 5), C(118, 76, 150, 80, 7, 5)));
  } else {
    piece(g, s, U(C(56, 88, 54, 116, 7, 6), C(108, 88, 110, 116, 7, 6)));
    piece(g, c, S([[34, 92], [36, 60], [74, 48], [112, 54], [128, 66], [122, 98], [80, 102], [44, 104]]));
    piece(g, c, C(40, 76, 16, 46, 7, 5));
    piece(g, tip, tip === '#3A3140' ? C(16, 46, 16, 30, 6, 3) : U(C(16, 50, 14, 26, 9, 6), E(17, 44, 9, 9)), 0.4);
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
function dormouse(g) {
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
function monster(g, f = 0) {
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
/** the cook on the ceiling */
function cook(g) {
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

/** the smallest ghost. 0 only his striped socks; then in what she throws over him: 1 his own sheet, 2 the flowery curtain,
 *  3 the checked tablecloth with the teapot on his head, 4 the king's underpants, he looks out of a leg */
function ghost(g, f = 0) {
  const sock = (x, y, r) => {
    g.save();
    g.translate(x, y);
    g.rotate(r);
    piece(g, K.cream, U(C(0, -26, 0, 4, 9, 10), C(2, 8, 18, 10, 10, 9)));
    for (const yy of [-26, -12, 2]) ink(g, K.red, P([[-10, yy], [10, yy], [10, yy + 7], [-10, yy + 7]]));
    ink(g, K.red, E(24, 11, 6, 8));
    g.restore();
  };
  sock(76, 246, f ? 0 : -0.06);
  sock(112, 248 - (f ? 0 : 12), f ? 0 : 0.16);
  if (!f) return;
  if (f === 4) {
    const c = '#F6EBDD';
    piece(g, c, S([[26, 86], [174, 86], [186, 176], [170, 232], [112, 226], [100, 182], [88, 226], [30, 232], [14, 176]]));
    piece(g, K.rose, P([[24, 84], [176, 84], [178, 104], [22, 104]]), 0.4);
    for (const [x, y] of [[48, 132], [92, 130], [136, 126], [160, 160], [38, 176], [70, 196], [136, 196]]) piece(g, K.rose, S([[x, y + 9], [x - 9, y - 2], [x - 5, y - 8], [x, y - 4], [x + 5, y - 8], [x + 9, y - 2]]), 0.2);
    // (nobody in the top of it: two eyes far down in one leg)
    ink(g, 'rgba(70,52,58,.5)', E(56, 214, 24, 13));
    ink(g, '#fff', U(E(48, 212, 6, 7), E(64, 212, 6, 7)));
    ink(g, K.ink, U(E(49, 213, 3, 4), E(65, 213, 3, 4)));
    return;
  }
  const c = f === 2 ? '#F2B8C6' : f === 3 ? '#F7EFE1' : K.cream,
    sheet = S([[42, 230], [50, 124], [66, 70], [98, 56], [130, 70], [146, 124], [156, 230], [138, 218], [122, 234], [104, 220], [84, 234], [66, 220]]);
  piece(g, c, sheet);
  if (f === 2)
    for (const [x, y] of [[74, 100], [122, 96], [64, 158], [100, 180], [136, 162], [84, 206], [124, 208]]) {
      for (let i = 0; i < 5; i++) ink(g, '#fff', E(x + Math.cos(i * 1.257) * 6, y + Math.sin(i * 1.257) * 6, 4.4, 4.4));
      ink(g, K.gold, E(x, y, 3.6, 3.6));
    }
  if (f === 3)
    within(g, sheet, () => {
      g.fillStyle = 'rgba(94,147,190,.5)';
      for (let i = 0; i < 9; i++) g.fillRect(30 + i * 26, 40, 13, 210);
      for (let i = 0; i < 9; i++) g.fillRect(20, 44 + i * 26, 160, 13);
    });
  ink(g, K.ink, U(E(94, 122, 7, 10), E(122, 122, 7, 10)));
  cheek(g, 80, 142, 8);
  cheek(g, 136, 142, 8);
  smile(g, 108, 138, f === 1 ? 11 : 7);
  if (f === 3) {
    piece(g, '#E99AAC', U(E(98, 38, 32, 22), C(128, 36, 150, 20, 6, 4)));
    piece(g, '#C9708A', S([[68, 26], [52, 26], [50, 46], [70, 48], [70, 41], [58, 40], [60, 33], [68, 33]]), 0.4);
    piece(g, '#C9708A', U(E(98, 17, 20, 6), E(98, 9, 6, 6)), 0.5);
  }
}
/** what hangs on the washing lines. 1 the flowery curtain, 2 the tablecloth, 3 the king's underpants, 0 the sheet with two round holes */
function cloth(g, k) {
  const c = ['#FCF8F1', '#F2B8C6', '#F7EFE1', '#F6EBDD'][k];
  if (k === 3) {
    piece(g, c, S([[14, 14], [246, 14], [262, 150], [250, 236], [150, 226], [130, 150], [110, 226], [10, 236], [-2, 150]]));
    piece(g, K.rose, P([[12, 12], [248, 12], [250, 38], [10, 38]]), 0.4);
    for (const [x, y] of [[50, 78], [120, 74], [196, 80], [34, 130], [84, 128], [172, 132], [226, 134], [54, 186], [204, 188]]) piece(g, K.rose, S([[x, y + 13], [x - 13, y - 3], [x - 7, y - 11], [x, y - 5], [x + 7, y - 11], [x + 13, y - 3]]), 0.2);
  } else {
    const shape = S([[14, 12], [130, 16], [246, 12], [250, 130], [244, 232], [188, 224], [130, 236], [70, 224], [16, 232], [10, 130]]);
    piece(g, c, shape);
    if (k === 1)
      for (let i = 0; i < 13; i++) {
        const x = 34 + (i % 4) * 62 + (Math.floor(i / 4) % 2) * 26,
          y = 48 + Math.floor(i / 4) * 52;
        if (x > 236) continue;
        for (let j = 0; j < 5; j++) ink(g, '#fff', E(x + Math.cos(j * 1.257) * 9, y + Math.sin(j * 1.257) * 9, 6.4, 6.4));
        ink(g, K.gold, E(x, y, 5, 5));
      }
    if (k === 2)
      within(g, shape, () => {
        g.fillStyle = 'rgba(94,147,190,.5)';
        for (let i = 0; i < 8; i++) g.fillRect(8 + i * 34, 0, 17, 250);
        for (let i = 0; i < 8; i++) g.fillRect(0, 10 + i * 34, 260, 17);
      });
    if (k === 0) {
      ink(g, 'rgba(94,110,140,.62)', U(E(98, 92, 17, 22), E(162, 92, 17, 22)));
      ink(g, 'rgba(255,240,190,.75)', U(E(99, 95, 12, 16), E(163, 95, 12, 16)));
    }
  }
  for (const x of [34, 226]) piece(g, K.tan, P([[x - 6, -6], [x + 6, -6], [x + 5, 26], [x - 5, 26]]), 0.4);
}
/** the lake's monster as it comes up: a long neck, a small friendly head. 1: it hums, eyes shut */
function nessie(g, f = 0) {
  const c = '#8CC9A9',
    c2 = '#6BAF8E';
  piece(g, c, S([[56, 520], [50, 380], [62, 230], [84, 120], [128, 110], [134, 190], [130, 330], [146, 520]]));
  for (const y of [180, 262, 344, 426]) piece(g, K.gold, E(66 - (y - 180) * 0.05, y, 13, 14), 0.5);
  for (const [x, y] of [[104, 240], [88, 310], [112, 380], [92, 450]]) ink(g, 'rgba(60,120,90,.26)', E(x, y, 11, 8));
  piece(g, c, U(C(104, 44, 98, 14, 7, 5), C(142, 42, 150, 14, 7, 5)));
  piece(g, K.gold, U(E(98, 12, 11, 11), E(151, 12, 11, 11)), 0.5);
  piece(g, c, S([[70, 92], [86, 40], [150, 34], [214, 66], [220, 104], [172, 128], [96, 126]]));
  if (f === 1) shut(g, 138, 72, 9);
  else eye(g, 138, 70, 7.4);
  ink(g, c2, E(202, 78, 4, 4));
  cheek(g, 134, 100, 12);
  if (f === 1) ink(g, '#8A3D4C', E(186, 104, 7, 8));
  else smile(g, 182, 98, 14);
}
const kissCrown = (g, x, y) => pCrown(g, x, y, 17, 22, 0.06);
/** the frog who has been kissed so often: 0 frog; and what becomes of him, always with his crown: 1 a teapot, 2 a duck, 3 a cactus, 4 a boot */
function frog(g, f = 0) {
  if (f === 1) {
    piece(g, '#7FB3CE', U(E(78, 86, 46, 34), C(116, 84, 146, 60, 8, 5)));
    piece(g, '#5E93BE', S([[36, 66], [10, 64], [8, 100], [38, 104], [38, 94], [20, 92], [20, 76], [36, 76]]), 0.4);
    piece(g, '#5E93BE', E(78, 56, 27, 8), 0.5);
    kissCrown(g, 78, 50);
    return;
  }
  if (f === 2) {
    piece(g, '#F2C65C', S([[14, 84], [30, 70], [74, 72], [98, 60], [118, 80], [104, 114], [40, 116]]));
    piece(g, '#F2C65C', E(100, 56, 25, 23));
    piece(g, '#E98A3C', S([[120, 52], [146, 58], [120, 66]]), 0.4);
    eye(g, 106, 50, 5);
    kissCrown(g, 98, 36);
    return;
  }
  if (f === 3) {
    piece(g, '#D98A5B', P([[48, 88], [104, 88], [98, 120], [54, 120]]));
    piece(g, '#74A544', U(C(76, 92, 76, 42, 19, 17), C(100, 70, 116, 52, 9, 8), C(52, 74, 36, 60, 9, 8)));
    for (const [x, y] of [[70, 56], [84, 66], [70, 78], [84, 46]]) line(g, '#fcf8f1', 2.6, [[x - 4, y], [x + 4, y]]);
    kissCrown(g, 76, 30);
    return;
  }
  if (f === 4) {
    piece(g, '#B5654A', S([[46, 44], [92, 44], [90, 84], [130, 94], [134, 118], [48, 118]]));
    piece(g, '#8F4A35', P([[44, 112], [136, 112], [136, 122], [44, 122]]), 0.4);
    piece(g, '#C97C5E', P([[42, 40], [96, 40], [96, 56], [42, 56]]), 0.4);
    kissCrown(g, 69, 38);
    return;
  }
  const c = '#8FBF5A';
  piece(g, '#74A544', U(E(34, 104, 24, 12), E(118, 104, 24, 12)));
  piece(g, c, S([[28, 104], [34, 64], [76, 52], [118, 64], [124, 104], [76, 114]]));
  piece(g, '#E6EDC0', E(76, 90, 30, 19), 0.4);
  piece(g, c, U(E(50, 50, 15, 15), E(102, 50, 15, 15)));
  ink(g, '#fff', U(E(51, 49, 9, 9), E(101, 49, 9, 9)));
  eye(g, 53, 50, 5);
  eye(g, 99, 50, 5);
  kissCrown(g, 76, 46);
  cheek(g, 42, 76, 7);
  cheek(g, 110, 76, 7);
  smile(g, 76, 70, 18);
}
/** the king on his own feet, his crown on. 0 stands, 1 waves, 2 laughs, 3 a finger to his lips, 4 both arms on the rope */
function kingUp(g, f = 0) {
  const k = KING,
    cx = 104;
  const cape = S([[cx - 46, 128], [cx + 22, 128], [cx + 34, 220], [cx + 16, 288], [cx - 66, 292], [cx - 72, 212]]);
  piece(g, k.cape, cape);
  within(g, cape, () => {
    g.fillStyle = k.ermine;
    g.fillRect(0, 272, 300, 26);
    g.fillStyle = k.spot;
    for (let x = cx - 64; x < cx + 26; x += 14) {
      g.beginPath();
      E(x, 282, 2.2, 3.4)(g);
      g.fill();
    }
  });
  if (f === 4) arm(g, k.cape2, ROSE[1], [cx - 4, 146], [cx + 34, 168], [cx + 70, 162], 11, 9.5);
  else arm(g, k.cape2, ROSE[1], [cx - 26, 146], [cx - 48, 176], [cx - 42, 206], 11, 9.5);
  leg(g, k.hose, k.shoe, [cx - 14, 238], [cx - 16, 268], [cx - 14, 296], 13);
  leg(g, k.hose, k.shoe, [cx + 18, 238], [cx + 18, 268], [cx + 20, 298], 13);
  const body = E(cx + 2, 194, 50, 54);
  piece(g, k.tunic, body);
  within(g, body, () => {
    g.fillStyle = k.tunic2;
    g.beginPath();
    E(cx + 32, 216, 20, 28)(g);
    g.fill();
    g.fillStyle = k.gold;
    g.fillRect(0, 214, 300, 9);
  });
  piece(g, k.gold, P([[cx + 14, 210], [cx + 31, 210], [cx + 31, 227], [cx + 14, 227]]), 0.4);
  piece(g, k.ermine, C(cx - 38, 140, cx + 30, 138, 13, 13), 0.6);
  const near = { 1: [[cx + 22, 148], [cx + 52, 128], [cx + 62, 92]], 2: [[cx + 22, 148], [cx + 48, 176], [cx + 34, 204]], 3: [[cx + 22, 150], [cx + 52, 146], [cx + 40, 118]], 4: [[cx + 20, 150], [cx + 50, 178], [cx + 88, 172]] }[f] || [[cx + 22, 148], [cx + 46, 178], [cx + 40, 208]];
  if (f !== 3) arm(g, k.cape, ROSE[0], ...near, 11, 9.5);
  kingHead(g, cx + 6, 106, f === 2 ? -0.24 : f === 4 ? -0.12 : 0, f === 3 || f === 4 ? 0 : f);
  if (f === 3) arm(g, k.cape, ROSE[0], ...near, 11, 9.5);
}
/** 5, 6: the same as 0 and 3, in his nightcap still */
const kingStands = (g, f) => {
  kingUp(g, f === 5 ? 0 : f === 6 ? 3 : f);
  if (f < 5) return;
  g.save();
  g.translate(-6, 10);
  nightcap(g);
  g.restore();
};
/** what falls out of his beard: a comb, a sandwich, a small nest with a chick in it */
function beardThing(g, k) {
  if (k === 0) {
    piece(g, K.lilac, P([[10, 24], [90, 24], [90, 42], [10, 42]]));
    for (let i = 0; i < 9; i++) piece(g, K.lilac, P([[12 + i * 9, 38], [17 + i * 9, 38], [16 + i * 9, 66], [13 + i * 9, 66]]), 0.2);
  } else if (k === 1) {
    piece(g, '#E2B877', P([[10, 66], [90, 66], [50, 14]]));
    piece(g, '#8FBF5A', S([[8, 66], [30, 58], [50, 68], [72, 58], [92, 66], [72, 74], [30, 74]]), 0.4);
    piece(g, '#D9705E', P([[14, 68], [88, 68], [86, 75], [16, 75]]), 0.3);
    piece(g, '#D2A25E', P([[10, 74], [90, 74], [86, 86], [14, 86]]), 0.4);
  } else {
    piece(g, '#F2C65C', E(50, 40, 19, 18));
    eye(g, 46, 36, 3.4);
    eye(g, 58, 36, 3.4);
    piece(g, '#E98A3C', S([[50, 42], [62, 44], [51, 48]]), 0.3);
    piece(g, '#9A7048', S([[10, 50], [90, 50], [78, 82], [22, 82]]));
    for (const [a, b] of [[14, 60], [30, 70], [52, 58], [66, 72]]) line(g, '#7a5535', 3, [[a, b], [a + 22, b - 4]]);
  }
}
/** a mattress seen from the front, in stripes */
function mattress(g, k) {
  const [c, c2] = [['#F2B8C6', '#E08FA4'], ['#A9CFE3', '#7FB3CE'], ['#F3DB9A', '#E3B04B'], ['#B9DDBB', '#8FBF93'], ['#C9BBEA', '#A58FD6'], ['#F6C7A4', '#E0964F']][k % 6];
  const s = S([[6, 40], [12, 10], [200, 4], [388, 10], [394, 40], [388, 68], [200, 74], [12, 68]]);
  piece(g, '#FCF8F1', S([[2, 40], [10, 6], [200, 0], [390, 6], [398, 40], [390, 72], [200, 78], [10, 72]]));
  piece(g, c, s, 0.3);
  for (let i = 0; i < 9; i++) line(g, c2, 9, [[34 + i * 41, 10], [34 + i * 41, 68]]);
  line(g, 'rgba(255,255,255,.7)', 4, [[14, 40], [386, 40]]);
}
function hay(g) {
  piece(g, '#E3B95C', S([[10, 170], [40, 90], [100, 40], [170, 22], [240, 44], [300, 96], [330, 170], [170, 182]]));
  piece(g, '#EFCB74', S([[60, 140], [110, 70], [180, 48], [240, 84], [270, 140], [170, 156]]), 0.5);
  for (const [x, y, a] of [[60, 120, 0.5], [120, 80, -0.4], [190, 70, 0.3], [250, 110, -0.6], [90, 150, 0.1], [160, 120, 0.7], [220, 150, -0.2], [290, 150, 0.4]]) line(g, '#C9983C', 4, [[x - 16 * Math.cos(a), y - 16 * Math.sin(a)], [x + 16 * Math.cos(a), y + 16 * Math.sin(a)]]);
  for (const [x, y] of [[26, 150], [80, 52], [252, 48], [318, 140]]) line(g, '#EFCB74', 4, [[x, y], [x + (x < 170 ? -16 : 16), y - 18]]);
}
/** the second knight wears a yellow sash, so that they can be told apart */
const ridder2 = (g, f) => {
  CARDS6.ridder.draw(g, f);
  if (f !== 3) piece(g, K.gold, S([[74, 176], [88, 172], [146, 220], [140, 232], [126, 230]]), 0.5);
};
/** in the unicorn's thoughts: the castle's tower standing up straight, and above it her mama among the stars */
function towerThought(g) {
  piece(g, '#5D6AA6', S([[20, 90], [40, 24], [110, 8], [180, 24], [200, 90], [170, 160], [50, 160]]), 0.5);
  for (const [x, y, r] of [[52, 46, 4], [168, 44, 4], [44, 96, 3], [178, 98, 3], [84, 30, 3], [140, 28, 3]]) ink(g, '#F6E3A1', E(x, y, r, r));
  piece(g, WALL, P([[88, 178], [90, 104], [132, 104], [134, 178]]), 0.6);
  piece(g, WALL2, U(P([[84, 92], [96, 92], [96, 106], [84, 106]]), P([[104, 92], [118, 92], [118, 106], [104, 106]]), P([[126, 92], [138, 92], [138, 106], [126, 106]]), P([[84, 100], [138, 100], [138, 112], [84, 112]])), 0.4);
  piece(g, '#8fc3cc', E(111, 138, 8, 13), 0.3);
  // mama's head, on top of it
  piece(g, '#FCF8F1', S([[96, 94], [94, 66], [104, 46], [126, 42], [146, 58], [148, 70], [132, 74], [120, 72], [122, 94]]), 0.5);
  piece(g, '#F2C65C', P([[118, 44], [130, 12], [126, 46]]), 0.4);
  piece(g, '#C9BBEA', S([[106, 46], [90, 54], [84, 78], [92, 96], [100, 84], [100, 64]]), 0.4);
  shut(g, 124, 58, 4);
}
/** in the king's thoughts: his queen */
const queenThought = g => {
  g.save();
  g.translate(16, 4);
  g.scale(0.52, 0.52);
  queenTub(g, 0);
  g.restore();
};
/** in somebody's thoughts: everybody pulling at one white rope */
const small = (draw, x, y, k) => g => {
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  draw(g, 0);
  g.restore();
};

/** one storey of the great tower as it grows; its top with a balcony, the same roof; the front door standing open; a flat cloud */
export function towerPart(g) {
  piece(g, WALL2, P([[52, -6], [148, -6], [148, 266], [52, 266]]), 1);
  ink(g, '#C9AF80', P([[122, 0], [146, 0], [146, 260], [122, 260]]));
  const w = [];
  for (let i = 0; i <= 8; i++) w.push([94 - Math.cos((Math.PI * i) / 8) * 17, 92 - Math.sin((Math.PI * i) / 8) * 17]);
  piece(g, DOOR2, P([[72, 148], ...w.map(([a, b]) => [a + (a - 94) * 0.25, b - 5]), [116, 148]]), 0.5);
  ink(g, GLASS, P([[77, 142], ...w, [111, 142]]));
  line(g, DOOR2, 3, [[94, 76], [94, 142]]);
  for (const [x, y, k] of [[60, 28, 24], [112, 48, 22], [62, 186, 26], [104, 214, 22], [70, 240, 20]]) piece(g, STONE, P([[x, y], [x + k, y], [x + k, y + 15], [x, y + 15]]), 0.3);
}
export function towerTop(g) {
  piece(g, WALL2, P([[82, 150], [178, 150], [178, 336], [82, 336]]));
  ink(g, '#C9AF80', P([[152, 156], [176, 156], [176, 330], [152, 330]]));
  piece(g, WALL, P([[58, 236], [202, 236], [202, 276], [58, 276]]));
  for (let i = 0; i < 5; i++) piece(g, WALL, P([[58 + i * 32, 240], [58 + i * 32, 208], [74 + i * 32, 208], [74 + i * 32, 240]]), 0.6);
  // (a wide roof on four thin posts: open on all sides, up there)
  piece(g, '#8CC3C9', P([[40, 152], [92, 78], [130, 14], [168, 78], [220, 152]]));
  piece(g, '#79B1B8', P([[40, 152], [50, 138], [210, 138], [220, 152]]), 0.4);
  piece(g, '#F2C65C', E(130, 14, 9, 9), 0.5);
  ink(g, '#5D6AA6', P([[92, 160], [146, 160], [146, 206], [92, 206]]));
}
export function doorOpen(g) {
  const arch = (r, k = 1.1) => Array.from({ length: 11 }, (_, i) => [65 - Math.cos((Math.PI * i) / 10) * r, 76 - Math.sin((Math.PI * i) / 10) * r * k]);
  piece(g, STONE, P([[2, 188], ...arch(62), [128, 188]]), 0.6);
  ink(g, '#6B4A3A', P([[14, 188], ...arch(50), [116, 188]]));
  // warm light from inside, and a floor that goes on
  ink(g, '#F6D58C', P([[30, 188], [30, 92], ...arch(33, 1.2).slice(1, 10), [100, 92], [100, 188]]));
  ink(g, '#FBE9BC', P([[44, 188], [44, 104], [54, 78], [76, 78], [86, 104], [86, 188]]));
  ink(g, '#D9705E', P([[50, 188], [58, 132], [72, 132], [80, 188]]));
  // the door itself, folded back against the wall
  piece(g, DOOR, P([[4, 186], [4, 84], [10, 54], [22, 40], [22, 186]]), 0.8);
  for (const y of [84, 146]) piece(g, K.gold, P([[3, y], [23, y - 3], [23, y + 6], [3, y + 9]]), 0.3);
}
export function cloudShape(g, i = 0) {
  piece(g, '#EDE6F2', U(E(70, 84, 62, 36), E(230, 86, 60, 34), E(150, 66, 80, 52), E(150, 96, 120, 26)));
  piece(g, '#FFFDF8', U(E(76 + i * 6, 78, 50, 28), E(222 - i * 8, 80, 48, 26), E(150, 58, 66, 40), E(150, 92, 104, 20)), 0.4);
}

const down = (draw, t) => (g, f) => (g.save(), g.translate(0, t), draw(g, f), g.restore());
export const TRY = {
  princess: { w: 226, h: 262, draw: gown, back: gownBack, frames: 4, size: 1.42 },
  queen: { w: 340, h: 318, draw: down(queenTub, 22), frames: 2, size: 1.88 },
  king: { ...koning, draw: capped },
  jester: CARDS6.nar,
  quail: { w: 128, h: 124, draw: quail, frames: 1, size: 0.52 },
  kingUp: { w: 230, h: 314, draw: kingStands, frames: 7, size: 1.72 },
  basket: { w: 354, h: 226, draw: down(crownBasket, 8), frames: 1, size: 0.86 },
  pup: { w: 162, h: 134, draw: down(pup, 10), frames: 2, size: 0.5 },
  knight1: CARDS6.ridder,
  knight2: { ...CARDS6.ridder, draw: ridder2 },
  snail: { w: 310, h: 232, draw: down((g, f) => snail(g, f), 4), frames: 2, size: 1.42 },
  duster: { w: 226, h: 72, draw: duster, frames: 1, size: 0.34 },
  ghost: { w: 200, h: 276, draw: ghost, frames: 5, size: 1.4 },
  cloths: [0, 1, 2, 3].map(k => ({ w: 260, h: 246, draw: down(g => cloth(g, k), 8), size: k === 3 ? 1.9 : 1.6 })),
  ermine: { w: 170, h: 132, draw: down(ermine, 6), frames: 2, size: 0.5 },
  // (the one who dips its tail in the paint, proef-flag.js: 2 to 8 are the pots)
  ermineBrush: { w: 170, h: 132, draw: down((g, f) => (f < 2 ? ermine(g, f) : ermine(g, 0, ['#E5535C', '#F0954C', '#F2C65C', '#6FBF73', '#5AA7D6', '#A07FD8', '#CFE9F2'][f - 2])), 6), frames: 9, size: 0.5 },
  dormouse: { w: 128, h: 116, draw: down(dormouse, 4), frames: 1, size: 0.44 },
  nessie: { w: 236, h: 530, draw: nessie, frames: 2, size: 3.3 },
  hump: { w: 160, h: 96, draw: down(g => monster(g, 1), 4), frames: 1, size: 0.7 },
  frog: { w: 152, h: 128, draw: frog, frames: 5, size: 0.56 },
  pig: { w: 246, h: 198, draw: down(moneypig, 8), frames: 2, size: 0.95 },
  cook: { w: 270, h: 268, draw: down(cook, 6), frames: 1, size: 1.66 },
  things: [0, 1, 2].map(k => ({ w: 100, h: 92, draw: g => beardThing(g, k), size: 0.4 })),
  mattress: [0, 1, 2, 3, 4, 5].map(k => ({ w: 400, h: 80, draw: g => mattress(g, k), size: 0.8 })),
  hay: { w: 340, h: 188, draw: hay, size: 1.5 },
  tower: { w: 220, h: 184, draw: towerThought, frames: 1, size: 0.72 },
  // (who is still missing at the beard: the queen, the knights, the jester, the ghost; and all of them pulling)
  missing: {
    w: 200,
    h: 176,
    frames: 4,
    size: 0.62,
    draw: (g, f) => [small(queenTub, 14, 4, 0.5), small(g2 => (snail(g2, 0), 0), 16, 24, 0.55), small(CARDS6.nar.draw, 34, 4, 0.54), small(g2 => ghost(g2, 0), 30, -40, 0.8)][f](g)
  },
  trunk: { w: 130, h: 340, draw: g => {
    piece(g, '#8D6A48', S([[14, 338], [34, 292], [40, 160], [26, 20], [46, 2], [84, 2], [104, 20], [90, 160], [96, 292], [118, 338]]));
    for (const [x, y, w] of [[52, 70, 26], [66, 130, 20], [50, 200, 24], [68, 262, 18]]) line(g, 'rgba(82,56,34,.4)', 4, [[x, y], [x + w * 0.4, y + 14], [x + w, y + 4]]);
  } },
  neck: { w: 140, h: 570, draw: neck, frames: 1, size: 6.4 },
  hut: { w: 190, h: 226, draw: hut, frames: 2, size: 1.9 },
  knob: { w: 80, h: 80, draw: knob, frames: 1, size: 0.34 },
  door: { w: 200, h: 180, draw: doorThought, frames: 1, size: 0.6 }
};
/** the whole castle on one card, its foot at 880 of 900 */
export const CASTLE = { w: 760, h: 900, foot: 880, draw: castleDraw() , drawHat: castleDraw({ hat: true }) };
