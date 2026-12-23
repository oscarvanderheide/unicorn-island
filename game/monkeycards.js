// The mountain's monkeys as drawings (monkeys.js; Oscar, 2026-12-23: "several monkeys there, because they are good climbers
// and they can sort of also climb the mountain"). Chestnut fur and a cream face, long arms and a tail with a curl: no
// kin of the candy island's little brown one. One drawing for all of them, each in its own browns and of its own size.
// Seen from the front, but for walking (from the side) and climbing (its back to us, looking round over its shoulder).
import { E, S, C, U, piece, ink, line, eye } from './cut.js';

const PI = Math.PI,
  DARK = '#33262e',
  MOUTH = '#8c4a45',
  LEAF = '#7f9d5e',
  LEAF2 = '#a3bf76',
  BANANA = '#F2CF5B',
  BANANA2 = '#CF9C35';
const arc = (x, y, r, a, b) =>
  Array.from({ length: 9 }, (_, i) => {
    const t = a + ((b - a) * i) / 8;
    return [x + Math.cos(t) * r, y + Math.sin(t) * r];
  });
/** a limb through its elbow or knee */
const bent = (a, b, c, r0 = 8.5, r1 = 7) => U(C(...a, ...b, r0, (r0 + r1) / 2), C(...b, ...c, (r0 + r1) / 2, r1));
const curve = (pts, r) => U(...pts.slice(1).map((p, i) => C(...pts[i], ...p, r)));

const leaf = (g, x, y, k = 1, a = -0.5) => {
  piece(g, LEAF, E(x, y, 15 * k, 8 * k, a), 0.7);
  line(g, LEAF2, 2 * k, [
    [x - Math.cos(a) * 11 * k, y - Math.sin(a) * 11 * k],
    [x + Math.cos(a) * 11 * k, y + Math.sin(a) * 11 * k]
  ]);
};
const flower = (g, x, y, r = 8) => {
  piece(
    g,
    '#F4A6C4',
    U(
      ...[0, 1, 2, 3, 4].map(i =>
        E(x + Math.cos(i * 1.257 - 1.57) * r, y + Math.sin(i * 1.257 - 1.57) * r, r * 0.72, r * 0.72)
      )
    ),
    0.7
  );
  ink(g, '#F2CF5B', E(x, y, r * 0.55, r * 0.55));
};
const banana = (g, x, y, k = 1, a = 0) => {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  piece(
    g,
    BANANA,
    S([
      [-30 * k, -10 * k],
      [-22 * k, 8 * k],
      [0, 17 * k],
      [24 * k, 6 * k],
      [32 * k, -14 * k],
      [16 * k, -2 * k],
      [0, 3 * k],
      [-16 * k, -2 * k]
    ]),
    0.9
  );
  ink(g, BANANA2, U(E(-25 * k, -5 * k, 3.4 * k, 3 * k), E(26 * k, -8 * k, 3.4 * k, 3 * k)));
  g.restore();
};

/** the head round (x, y). eyes: open, shut, wink, wide, down; mouth: smile, open, o, none; turn: how far the face is turned to the right */
function head(g, k, x, y, { eyes = 'open', mouth = 'smile', turn = 0, rot = 0 } = {}) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  const t = turn;
  for (const s of [-1, 1]) {
    piece(g, k.c, E(s * 31 - t * 0.3, -2, 12.5, 13));
    ink(g, k.face2, E(s * 31 - t * 0.3, -2, 7, 7.5));
  }
  piece(g, k.c, E(0, 0, 31, 28));
  // a tuft of hair on its crown
  piece(g, k.c2, U(C(-4, -25, -9, -36, 4, 2), C(1, -26, 2, -39, 4.4, 2), C(6, -25, 12, -34, 4, 2)), 0.4);
  piece(
    g,
    k.face,
    S([
      [-20 + t, -7],
      [-9 + t, -17],
      [0 + t, -8],
      [9 + t, -17],
      [20 + t, -7],
      [21 + t, 10],
      [12 + t, 21],
      [-12 + t, 21],
      [-21 + t, 10]
    ]),
    0.4
  );
  const ex = 9.5,
    ey = -2;
  for (const s of [-1, 1]) {
    const X = s * ex + t;
    if (eyes === 'shut' || (eyes === 'wink' && s < 0)) line(g, DARK, 2.6, arc(X, ey - 1, 5, 0.15 * PI, 0.85 * PI));
    else if (eyes === 'down') {
      line(g, DARK, 2.6, arc(X, ey - 1, 5, 0.1 * PI, 0.9 * PI));
      ink(g, DARK, E(X + 1, ey + 3, 3.4, 2.6));
    } else eye(g, X, ey, eyes === 'wide' ? 6.2 : 4.8);
  }
  ink(g, '#B98370', U(E(-3 + t, 6, 1.8, 1.5), E(3 + t, 6, 1.8, 1.5)));
  if (mouth === 'smile') line(g, MOUTH, 2.4, arc(t, 8, 7, 0.18 * PI, 0.82 * PI));
  else if (mouth === 'o') ink(g, MOUTH, E(t, 14, 3.8, 4.4));
  else if (mouth === 'open')
    ink(g, MOUTH, gg => {
      gg.moveTo(t + 9, 10);
      gg.arc(t, 10, 9, 0, PI);
      gg.closePath();
    });
  else if (mouth === 'flat')
    line(g, MOUTH, 2.4, [
      [t - 5, 13],
      [t + 5, 13]
    ]);
  ink(g, 'rgba(240,120,150,.4)', U(E(-15 + t, 8, 5, 3.6), E(15 + t, 8, 5, 3.6)));
  g.restore();
}
const hand = (g, k, x, y, r = 7.5) => piece(g, k.face, E(x, y, r, r), 0.5);
const foot = (g, k, x, y, a = 0) => piece(g, k.face, E(x, y, 12, 6.5, a), 0.5);
const tail = (g, k, pts) => piece(g, k.c2, curve(pts, 4.6), 0.6);
const TAIL = [
    [78, 200],
    [50, 206],
    [30, 190],
    [28, 166],
    [42, 156],
    [50, 168]
  ],
  HANGTAIL = [
    [96, 166],
    [80, 186],
    [78, 206],
    [92, 214],
    [102, 204]
  ];

/** sitting on its bottom: the body and legs, everybody's */
function seat(g, k, o = {}) {
  tail(g, k, TAIL);
  piece(g, k.c2, U(bent([84, 196], [64, 188], [66, 208]), bent([116, 196], [136, 188], [134, 208])));
  piece(g, k.c, E(100, 176, 28, 34));
  if (!o.plain) piece(g, k.face2, E(101, 182, 17, 22), 0.4);
  foot(g, k, 68, 212);
  foot(g, k, 134, 212);
}
/** standing up on its two feet; sx: its hips to one side */
function stand(g, k, sx = 0) {
  tail(g, k, [
    [82 + sx, 188],
    [52, 192],
    [34, 172],
    [38, 152],
    [52, 154]
  ]);
  piece(g, k.c2, U(C(88 + sx, 188, 86, 206, 9.5, 8), C(112 + sx, 188, 114, 206, 9.5, 8)));
  foot(g, k, 84, 212);
  foot(g, k, 118, 212);
  piece(g, k.c, E(100 + sx, 164, 26, 34));
  piece(g, k.face2, E(101 + sx, 170, 16, 22), 0.4);
}
/** hanging: the body and dangling legs under a hold; lx: its legs swung forward or back */
function dangle(g, k, lx = 0) {
  tail(
    g,
    k,
    HANGTAIL.map(([x, y]) => [x - lx * 0.5, y - Math.abs(lx) * 0.2])
  );
  const up = Math.abs(lx) * 0.35;
  piece(
    g,
    k.c2,
    U(
      bent([90, 160], [86 + lx * 0.5, 182 - up * 0.3], [84 + lx, 202 - up]),
      bent([110, 160], [114 + lx * 0.5, 180 - up * 0.3], [116 + lx, 198 - up])
    )
  );
  foot(g, k, 84 + lx, 206 - up, lx * 0.02);
  foot(g, k, 118 + lx, 202 - up, lx * 0.02);
  piece(g, k.c, E(100, 138, 25, 32));
  piece(g, k.face2, E(101, 143, 15, 20), 0.4);
}

/** every pose by its name. Where it holds on: GRIP */
const POSES = {
  sit(g, k) {
    seat(g, k);
    piece(g, k.c, U(bent([76, 158], [62, 176], [70, 194]), bent([124, 158], [138, 176], [130, 194])));
    hand(g, k, 71, 196);
    hand(g, k, 129, 196);
    head(g, k, 100, 118);
  },
  look(g, k) {
    seat(g, k);
    piece(g, k.c, U(bent([76, 158], [62, 176], [70, 194]), bent([124, 158], [138, 176], [130, 194])));
    hand(g, k, 71, 196);
    hand(g, k, 129, 196);
    head(g, k, 103, 118, { turn: 8, rot: 0.08 });
  },
  scratch(g, k) {
    seat(g, k);
    piece(g, k.c, bent([76, 158], [62, 176], [70, 194]));
    hand(g, k, 71, 196);
    piece(g, k.c, bent([122, 156], [156, 140], [134, 104]));
    head(g, k, 98, 118, { eyes: 'shut', rot: 0.1 });
    hand(g, k, 131, 102, 8);
  },
  walk1: (g, k) => walk(g, k, 1),
  walk2: (g, k) => walk(g, k, -1),
  // its back to us: one arm far up, the leg on that side drawn up under it; and the other way round
  climb1: (g, k) => climbing(g, k, 1),
  climb2: (g, k) => climbing(g, k, -1),
  // by one arm, the other hand waving
  hang(g, k) {
    piece(g, k.c, C(112, 116, 106, 30, 8, 7));
    dangle(g, k);
    piece(g, k.c, bent([80, 122], [58, 118], [46, 94]));
    hand(g, k, 45, 90);
    hand(g, k, 106, 24, 9);
    head(g, k, 94, 90, { mouth: 'open', rot: -0.12 });
  },
  // on the vine by both hands: straight, legs thrown forward, legs behind
  vine: (g, k) => onVine(g, k, 0),
  vineF: (g, k) => onVine(g, k, 34),
  vineB: (g, k) => onVine(g, k, -30),
  // in the air, rolled up
  ball(g, k) {
    tail(g, k, [
      [66, 150],
      [48, 134],
      [54, 112],
      [70, 114]
    ]);
    piece(g, k.c, E(98, 140, 38, 36));
    head(g, k, 108, 122, { eyes: 'shut', rot: 0.5 });
    piece(g, k.c2, U(bent([76, 164], [104, 178], [128, 158]), bent([82, 150], [106, 164], [130, 146])));
    foot(g, k, 134, 158, -0.6);
    hand(g, k, 132, 143);
  },
  cheer(g, k) {
    stand(g, k);
    piece(g, k.c, U(bent([78, 146], [54, 128], [50, 92]), bent([122, 146], [146, 128], [150, 92])));
    hand(g, k, 50, 87);
    hand(g, k, 150, 87);
    head(g, k, 100, 106, { mouth: 'open' });
  },
  // the painter at her easel: thumb out, one eye shut, a leaf with berries on it for a palette
  paint(g, k) {
    stand(g, k);
    head(g, k, 96, 106, { eyes: 'wink', mouth: 'flat', turn: 5, rot: 0.05 });
    piece(g, k.c, bent([120, 146], [140, 138], [168, 122]));
    piece(g, k.face, U(E(172, 119, 9.5, 8.5), C(171, 114, 169, 98, 4.6, 4.2)), 0.6);
    piece(g, k.c, bent([80, 146], [58, 160], [72, 174]));
    piece(g, LEAF, E(62, 172, 27, 15, -0.2), 0.9);
    ink(g, '#E8505B', E(48, 172, 4.6, 4.2));
    ink(g, '#F2CF5B', E(59, 166, 4.6, 4.2));
    ink(g, '#8FA8E0', E(71, 164, 4.6, 4.2));
    hand(g, k, 74, 176, 7);
  },
  paint2(g, k) {
    stand(g, k);
    head(g, k, 96, 106, { mouth: 'smile', turn: 3, rot: -0.1 });
    piece(g, k.c, bent([120, 146], [146, 150], [162, 132]));
    // (a grass stalk for a brush)
    piece(g, '#8d6a48', C(154, 142, 172, 108, 2.4, 2), 0.5);
    piece(g, '#E8505B', E(174, 103, 6, 8.5, 0.4), 0.5);
    hand(g, k, 161, 131, 8);
    piece(g, k.c, bent([80, 146], [58, 160], [72, 174]));
    piece(g, LEAF, E(62, 172, 27, 15, -0.2), 0.9);
    ink(g, '#E8505B', E(48, 172, 4.6, 4.2));
    ink(g, '#F2CF5B', E(59, 166, 4.6, 4.2));
    ink(g, '#8FA8E0', E(71, 164, 4.6, 4.2));
    hand(g, k, 74, 176, 7);
  },
  // the otter in its pool: flat on its back, hands on its tummy, toes up
  otter: (g, k) => afloat(g, k, 0),
  otter2: (g, k) => afloat(g, k, 1),
  // the girls' dance: both arms to one side, the hips to the other
  floss1: (g, k) => flossing(g, k, 1),
  floss2: (g, k) => flossing(g, k, -1),
  // plop, on its bottom, legs in front
  bump(g, k) {
    tail(g, k, TAIL);
    piece(g, k.c, E(100, 182, 29, 31));
    piece(g, k.face2, E(101, 186, 17, 20), 0.4);
    piece(g, k.c2, U(C(84, 200, 54, 200, 9, 8), C(116, 200, 148, 200, 9, 8)));
    piece(g, k.face, U(E(48, 194, 7.5, 13, -0.2), E(154, 194, 7.5, 13, 0.2)), 0.6);
    piece(g, k.c, U(C(78, 164, 62, 184, 8, 7), C(122, 164, 138, 184, 8, 7)));
    head(g, k, 100, 126, { eyes: 'wide', mouth: 'o' });
  },
  // going through somebody's hair: sitting, at the height of a little one's head; standing, at the girl's
  pick1: (g, k) => picking(g, k, 0),
  pick2: (g, k) => picking(g, k, 1),
  comb1: (g, k) => combing(g, k, 0),
  comb2: (g, k) => combing(g, k, 1),
  findLeaf(g, k) {
    found(g, k, { eyes: 'down', mouth: 'o' });
    leaf(g, 146, 122, 1.35);
    hand(g, k, 136, 134);
  },
  findFlower(g, k) {
    found(g, k, { eyes: 'wide', mouth: 'o' });
    flower(g, 146, 118, 11);
    hand(g, k, 138, 134);
  },
  findBanana(g, k) {
    stand(g, k);
    piece(g, k.c, U(bent([78, 146], [56, 126], [66, 82]), bent([122, 146], [146, 126], [136, 82])));
    head(g, k, 100, 112, { mouth: 'open' });
    banana(g, 100, 62, 1.35);
    hand(g, k, 68, 68);
    hand(g, k, 134, 66);
  },
  eatLeaf(g, k) {
    seat(g, k);
    head(g, k, 100, 118, { eyes: 'shut', mouth: 'none' });
    piece(g, k.c, U(bent([76, 158], [60, 164], [86, 144]), bent([124, 158], [140, 164], [114, 144])));
    leaf(g, 100, 136, 0.9, 0);
    hand(g, k, 87, 141);
    hand(g, k, 113, 141);
  },
  flowerHat(g, k) {
    seat(g, k);
    piece(g, k.c, bent([124, 158], [138, 176], [130, 194]));
    hand(g, k, 129, 196);
    head(g, k, 100, 118, { mouth: 'smile', eyes: 'shut', rot: -0.1 });
    flower(g, 74, 98, 10);
    piece(g, k.c, bent([76, 158], [52, 146], [58, 118]));
    hand(g, k, 60, 114);
  },
  // (the flower behind her ear, once she has found it)
  sitF(g, k) {
    POSES.sit(g, k);
    flower(g, 74, 98, 10);
  },
  walkF1(g, k) {
    walk(g, k, 1);
    flower(g, 118, 112, 10);
  },
  walkF2(g, k) {
    walk(g, k, -1);
    flower(g, 118, 112, 10);
  },
  carry1: (g, k) => carrying(g, k, 1),
  carry2: (g, k) => carrying(g, k, -1),
  eatBanana1: (g, k) => eating(g, k, 0),
  eatBanana2: (g, k) => eating(g, k, 1)
};
function walk(g, k, s) {
  tail(g, k, [
    [62, 158],
    [38, 148],
    [28, 122],
    [38, 104],
    [52, 112]
  ]);
  piece(g, k.c2, U(C(74, 172, 74 - s * 13, 204, 9, 7.5), C(120, 172, 120 + s * 13, 204, 8.5, 7)));
  piece(g, k.c, E(94, 162, 40, 24, -0.12));
  piece(g, k.c, U(C(82, 174, 82 + s * 13, 204, 9.5, 8), C(128, 170, 128 - s * 13, 204, 9, 7.5)));
  foot(g, k, 86 + s * 13, 211);
  foot(g, k, 132 - s * 13, 211);
  head(g, k, 142, 134, { turn: 7 });
}
function climbing(g, k, s) {
  const X = x => 100 + (x - 100) * s;
  piece(g, k.c, U(bent([X(120), 118], [X(138), 82], [X(128), 34]), bent([X(80), 120], [X(54), 112], [X(56), 82])));
  hand(g, k, X(128), 28, 9);
  hand(g, k, X(56), 76, 9);
  piece(
    g,
    k.c2,
    U(bent([X(112), 160], [X(144), 158], [X(140), 184], 10, 8), bent([X(88), 164], [X(72), 184], [X(72), 206], 10, 8))
  );
  foot(g, k, X(143), 188, 0.1);
  foot(g, k, X(69), 211);
  piece(g, k.c, E(100, 140, 27, 35));
  tail(g, k, [
    [100, 168],
    [112, 184],
    [106, 204],
    [90, 206]
  ]);
  head(g, k, 100, 92, { turn: s * 9, rot: s * 0.1 });
}
function onVine(g, k, lx) {
  piece(g, k.c, U(C(116, 116, 105, 40, 8, 7), C(84, 116, 97, 26, 8, 7)));
  dangle(g, k, lx);
  hand(g, k, 105, 38, 8.5);
  hand(g, k, 97, 22, 8.5);
  head(g, k, 100, 92, { mouth: lx ? 'open' : 'smile', turn: lx * 0.2 });
}
function afloat(g, k, f) {
  tail(g, k, [
    [66, 204],
    [40, 208],
    [22, 196],
    [26, 182]
  ]);
  piece(g, k.c2, U(C(70, 194, 46, 190 - f * 3, 9, 8), C(76, 200, 54, 202, 9, 8)));
  piece(g, k.face, U(E(40, 182 - f * 4, 6, 11, 0.1), E(50, 192, 6, 11, 0.1)), 0.6);
  piece(g, k.c, E(100, 192 - f, 40, 21 + f));
  head(g, k, 148, 171, { eyes: 'shut', rot: PI * 0.5 - PI + 0.1, mouth: 'smile' });
  piece(g, k.c, U(bent([122, 186], [112, 170], [96, 175 - f * 2]), bent([118, 192], [104, 184], [86, 182 - f * 2])));
  hand(g, k, 94, 174 - f * 2);
  hand(g, k, 82, 180 - f * 2);
}
function flossing(g, k, s) {
  const X = x => 100 + (x - 100) * s;
  piece(g, k.c, bent([X(80), 146], [X(112), 164], [X(150), 172]));
  hand(g, k, X(154), 173);
  stand(g, k, -s * 11);
  piece(g, k.c, bent([X(114), 146], [X(140), 152], [X(164), 160]));
  hand(g, k, X(167), 162);
  head(g, k, 100 - s * 3, 106, { mouth: 'open', rot: -s * 0.1 });
}
function picking(g, k, f) {
  seat(g, k);
  head(g, k, 106, 118, { eyes: 'down', turn: 9, rot: 0.14, mouth: 'flat' });
  piece(g, k.c, U(bent([122, 156], [146, 160], [168, 142 + f * 9]), bent([112, 160], [138, 172], [164, 160 - f * 9])));
  hand(g, k, 171, 141 + f * 9, 7);
  hand(g, k, 167, 160 - f * 9, 7);
}
function combing(g, k, f) {
  stand(g, k);
  head(g, k, 100, 108, { eyes: 'down', turn: 9, mouth: 'flat' });
  piece(g, k.c, U(bent([122, 144], [148, 126], [170, 66 + f * 10]), bent([112, 150], [146, 140], [170, 88 - f * 10])));
  hand(g, k, 172, 63 + f * 10, 7.5);
  hand(g, k, 172, 86 - f * 10, 7.5);
}
function found(g, k, face) {
  stand(g, k);
  head(g, k, 98, 106, { turn: 9, ...face });
  piece(g, k.c, U(bent([80, 148], [74, 172], [92, 182]), bent([120, 148], [146, 156], [138, 138])));
  hand(g, k, 94, 183);
}
function carrying(g, k, s) {
  tail(g, k, [
    [80, 184],
    [50, 186],
    [34, 164],
    [40, 146]
  ]);
  piece(g, k.c2, U(C(90, 186, 90 - s * 12, 205, 9.5, 8), C(110, 186, 110 + s * 12, 205, 9.5, 8)));
  foot(g, k, 92 - s * 12, 212);
  foot(g, k, 114 + s * 12, 212);
  piece(g, k.c, E(100, 164, 26, 34));
  head(g, k, 104, 106, { turn: 8, mouth: 'smile' });
  piece(g, k.c, U(bent([78, 148], [82, 176], [104, 168]), bent([122, 148], [146, 168], [128, 174])));
  banana(g, 116, 164, 1.2, -0.3);
  hand(g, k, 104, 171);
  hand(g, k, 131, 172);
}
function eating(g, k, f) {
  seat(g, k);
  head(g, k, 100, 118 + f * 2, { eyes: f ? 'shut' : 'open', mouth: f ? 'none' : 'open' });
  piece(g, k.c, U(bent([76, 158], [62, 172], [90, 160]), bent([124, 158], [142, 168], [120, 152])));
  // (what is left of the banana, its skin hanging open)
  piece(g, '#FBF0C8', C(104, 156, 104, f ? 142 : 138, 8.5, 6.5), 0.6);
  piece(g, BANANA, U(C(104, 168, 104, 156, 9, 9), C(98, 156, 86, 166, 4.5, 3), C(110, 156, 122, 166, 4.5, 3)), 0.6);
  hand(g, k, 93, 164);
  hand(g, k, 116, 164);
}

/** the point of the drawing its upper hand holds on by, in the poses that hang from something */
export const GRIP = {
  hang: [106, 24],
  vine: [101, 30],
  vineF: [101, 30],
  vineB: [101, 30],
  climb1: [128, 28],
  climb2: [72, 28]
};
/** where the top of its head is, for what it wears (wear.js); no head to put a thing on, rolled up */
const CROWN = {
  sit: [100, 92],
  look: [104, 92],
  scratch: [100, 92],
  walk1: [142, 108],
  walk2: [142, 108],
  climb1: [102, 66],
  climb2: [98, 66],
  hang: [90, 64],
  vine: [100, 66],
  vineF: [100, 66],
  vineB: [100, 66],
  ball: null,
  cheer: [100, 80],
  paint: [97, 80],
  paint2: [94, 80],
  otter: null,
  otter2: null,
  floss1: [94, 80],
  floss2: [106, 80],
  bump: [100, 100],
  pick1: [110, 92],
  pick2: [110, 92],
  comb1: [100, 82],
  comb2: [100, 82],
  findLeaf: [98, 80],
  findFlower: [98, 80],
  findBanana: null,
  eatLeaf: [100, 92],
  flowerHat: null,
  sitF: null,
  walkF1: null,
  walkF2: null,
  carry1: [104, 80],
  carry2: [104, 80],
  eatBanana1: [100, 92],
  eatBanana2: [100, 94]
};

/** one monkey: its browns, how tall its card is (a sitting one fills two thirds of it), the poses it has */
const monkey = (c, c2, size, does) => ({
  w: 200,
  h: 230,
  size,
  still: true,
  frames: does.length,
  does,
  heads: does.map(n => CROWN[n]),
  draw: (g, f) => POSES[does[f]](g, { c, c2, face: '#F6DFC3', face2: '#E9C39C' })
});
const ALL = ['sit', 'look', 'scratch', 'walk1', 'walk2', 'climb1', 'climb2', 'hang'];
export const MONKEYS = {
  // the mimic
  naaap: monkey('#B4683C', '#8F4E2C', 1.12, [
    ...ALL,
    'paint',
    'paint2',
    'otter',
    'otter2',
    'floss1',
    'floss2',
    'cheer'
  ]),
  // the swinger, the darkest
  slingeraap: monkey('#8A5238', '#6A3C2A', 1.08, [...ALL, 'vine', 'vineF', 'vineB', 'ball', 'cheer']),
  // the mother
  moederaap: monkey('#C07A48', '#985B34', 1.22, [
    ...ALL,
    'pick1',
    'pick2',
    'comb1',
    'comb2',
    'findLeaf',
    'findFlower',
    'findBanana',
    'eatLeaf',
    'flowerHat',
    'sitF',
    'walkF1',
    'walkF2',
    'carry1',
    'carry2',
    'eatBanana1',
    'eatBanana2'
  ]),
  // her little one, the lightest
  aapkind: monkey('#D9965A', '#B47440', 0.78, [...ALL, 'bump', 'cheer', 'eatBanana1', 'eatBanana2'])
};
