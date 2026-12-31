// The small animals of the paper world, cut by the same scissors as the unicorns (see STYLE.md): few round pieces of
// sugar paper on a white card, dot eyes, a pink cheek. All face right (the world flips them). The sheet is animals.html.
import { E, S, C, U, P, piece, ink, line, eye } from './cut.js';

const DARK = '#33262E',
  PI = Math.PI;
/** legs forward, legs back (frames 1 and 2 of a simple walker) */
const step = f => (f === 1 ? 1 : f === 2 ? -1 : 0);
const arc = (x, y, r, a0, a1, n = 6) =>
  Array.from({ length: n + 1 }, (_, i) => [
    x + Math.cos(a0 + ((a1 - a0) * i) / n) * r,
    y + Math.sin(a0 + ((a1 - a0) * i) / n) * r
  ]);
/** a shut eye: a little arc hanging down */
const shut = (g, x, y, r = 4.6) => line(g, DARK, 2.2, arc(x, y - r * 0.5, r * 1.05, 0.2 * PI, 0.8 * PI));
const smile = (g, x, y, r = 5, col = '#8A3D4C') => line(g, col, 2, arc(x, y, r, 0.15 * PI, 0.85 * PI));
const cheek = (g, x, y, rx = 7, ry = 5) => ink(g, 'rgba(240,120,150,.4)', E(x, y, rx, ry));

// the puppy: cream with brown patches, a floppy ear, a stump of a tail. 0 stands, 1-2 walk (the tail wags), 3 sits with her tongue out, 4 lies on her back, paws up
export const DOG = { c: '#F4ECDC', c2: '#DDCFB6', patch: '#C79A66', ear: '#8D6A48', tongue: '#EE8FA6', pad: '#E9A0AE' };
export function dogHead(g, x, y, rot, tongue, happy) {
  const d = DOG;
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  // (howling: her mouth a round o at the end of her muzzle)
  const howl = tongue === 'howl';
  if (tongue && !howl) piece(g, d.tongue, C(30, 24, 31, 37, 5.5));
  piece(g, d.c, U(E(0, 0, 36, 33), E(26, 14, 21, 17)));
  piece(g, d.patch, E(9, -9, 15, 14), 0.4);
  piece(
    g,
    d.ear,
    S([
      [-24, -26],
      [-4, -30],
      [-6, 2],
      [-18, 26],
      [-32, 18],
      [-34, -8]
    ])
  );
  piece(g, '#4B3D3D', E(44, 7, 6, 5), 0.5);
  if (happy) shut(g, 12, -5, 5.2);
  else eye(g, 12, -7, 5.2);
  cheek(g, 13, 13, 8, 5.5);
  if (howl) ink(g, '#8A3D4C', E(38, 21, 6, 6.5));
  else smile(g, 33, 19, 6);
  g.restore();
}
function drawHond(g, f) {
  const sw = step(f) * 7,
    d = DOG;
  if (f === 3) {
    piece(g, d.ear, C(54, 132, 36, 124, 6.5, 5));
    piece(g, d.c2, C(110, 104, 112, 130, 8));
    piece(g, d.c2, E(115, 135, 10, 5));
    piece(g, d.c, U(E(78, 114, 30, 28), C(84, 110, 100, 90, 24, 20)));
    piece(g, d.patch, E(72, 104, 14, 12), 0.4);
    piece(g, d.c, E(72, 124, 23, 17));
    piece(g, d.c, E(92, 136.5, 14, 5.5));
    piece(g, d.c, C(100, 106, 101, 131, 9));
    piece(g, d.c, E(104, 136.5, 11, 5.5));
    dogHead(g, 124, 60, 0, true, false);
    return;
  }
  // 5 sits and howls: the sitting body, the head tipped back, its nose to the sky and its mouth a round o
  if (f === 5) {
    piece(g, d.ear, C(54, 132, 36, 124, 6.5, 5));
    piece(g, d.c2, C(110, 104, 112, 130, 8));
    piece(g, d.c2, E(115, 135, 10, 5));
    piece(g, d.c, U(E(78, 114, 30, 28), C(84, 110, 100, 84, 24, 20)));
    piece(g, d.patch, E(72, 104, 14, 12), 0.4);
    piece(g, d.c, E(72, 124, 23, 17));
    piece(g, d.c, E(92, 136.5, 14, 5.5));
    piece(g, d.c, C(100, 106, 101, 131, 9));
    piece(g, d.c, E(104, 136.5, 11, 5.5));
    dogHead(g, 116, 62, -0.95, 'howl', true);
    return;
  }
  if (f === 4) {
    piece(g, d.ear, C(38, 126, 22, 118, 6.5, 5));
    piece(g, d.c2, C(52, 106, 40, 90, 8));
    piece(g, d.c2, C(100, 102, 110, 82, 8));
    piece(g, d.c, E(78, 116, 42, 26));
    piece(g, d.patch, E(56, 124, 15, 10), 0.4);
    piece(g, d.c, C(66, 106, 58, 78, 9.5));
    piece(g, d.c, C(88, 106, 92, 76, 9.5));
    ink(g, d.pad, U(E(57, 75, 4.5, 4), E(92, 73, 4.5, 4)));
    dogHead(g, 130, 108, -0.55, true, true);
    return;
  }
  const wag = f === 1 ? 8 : f === 2 ? -6 : 0;
  piece(g, d.ear, C(42, 88, 30 + wag, 68, 6.5, 5));
  piece(g, d.c2, C(76, 108, 76 + sw, 129, 7.5));
  piece(g, d.c2, E(79 + sw, 134, 9.5, 4.8));
  piece(g, d.c2, C(116, 106, 116 - sw, 129, 7.5));
  piece(g, d.c2, E(119 - sw, 134, 9.5, 4.8));
  piece(g, d.c, E(80, 96, 44, 27));
  piece(g, d.patch, E(64, 87, 18, 13), 0.4);
  piece(g, d.c, C(60, 108, 60 - sw, 132, 8.5));
  piece(g, d.c, E(63 - sw, 137, 10.5, 5));
  piece(g, d.c, C(102, 110, 102 + sw, 132, 8.5));
  piece(g, d.c, E(105 + sw, 137, 10.5, 5));
  dogHead(g, 130, 64, 0, false, false);
}

// the hen: plump and cream. 0 stands, 1-2 walk, 3 sits on her nest (lower, fluffed up, eye shut), 4 pecks: beak in the grass, tail up
function drawKip(g, f) {
  const sw = step(f),
    sit = f === 3,
    hy = sit ? 4 : 0,
    c = '#FCF8F1',
    c2 = '#E2D6C1',
    red = '#D8574F',
    o = '#E2803E',
    o2 = '#C96A2E';
  if (!sit) {
    piece(g, o2, C(56, 86, 56 - sw * 5, 97, 2.2));
    piece(g, o2, E(59 - sw * 5, 99.5, 7, 2.6));
    piece(g, o, C(68, 86, 68 + sw * 5, 97, 2.2));
    piece(g, o, E(71 + sw * 5, 99.5, 7, 2.6));
  }
  g.save();
  g.translate(sit ? 0 : sw, sit ? 11 : 0);
  if (f === 4) {
    g.translate(43, 73);
    g.rotate(0.85);
    g.translate(-56, -80);
  }
  // tail feathers, the comb behind the head
  piece(g, c, E(23, 55, 7, 15, -0.85));
  piece(g, c, E(28, 47, 8, 18, -0.45));
  piece(g, c, E(38, 45, 7.5, 17, -0.1));
  piece(g, red, U(E(81, 24 + hy, 5.5, 7), E(89, 21 + hy, 6, 7.5), E(97, 25 + hy, 5, 6.5)));
  // body and head in one piece
  piece(g, c, U(E(60, 66, sit ? 39 : 35, 25), C(78, 60 - hy / 2, 88, 42 + hy, 16, 18.5)));
  piece(
    g,
    c2,
    S([
      [74, 64],
      [70, 78],
      [48, 80],
      [28, 68],
      [28, 68],
      [52, 58]
    ]),
    0.7
  );
  piece(g, red, E(102, 56 + hy, 3.8, 5.8), 0.5);
  piece(
    g,
    o,
    S([
      [104, 39 + hy],
      [118, 44 + hy],
      [118, 44 + hy],
      [104, 50 + hy]
    ]),
    0.6
  );
  if (sit) shut(g, 94, 44 + hy, 4.4);
  else eye(g, 94, 40, 4.4);
  cheek(g, 90, 51 + hy, 5.5, 4);
  g.restore();
}

// the chick, a yellow ball. 0 stands, 1 hops a step (off the ground), 2 lands with the other foot forward
function drawKuiken(g, f) {
  const sw = step(f),
    up = f === 1 ? -3 : 0,
    y = '#F2CF5B',
    y2 = '#E0B441',
    o = '#E2803E',
    o2 = '#C96A2E';
  g.save();
  g.translate(0, 4);
  piece(g, o2, C(34, 54 + up, 34 - sw * 4, 60 + up, 1.8));
  piece(g, o2, E(36 - sw * 4, 62 + up, 5, 2.2));
  piece(g, o, C(43, 54 + up, 43 + sw * 4, 60, 1.8));
  piece(g, o, E(45 + sw * 4, 62, 5, 2.2));
  g.translate(0, up);
  piece(
    g,
    y2,
    S([
      [22, 46],
      [11, 33],
      [11, 33],
      [28, 36]
    ])
  );
  piece(g, y, E(37, 45, 18, 15.5));
  piece(
    g,
    y,
    S([
      [47, 19],
      [49, 10],
      [49, 10],
      [54, 17]
    ])
  );
  piece(
    g,
    y,
    S([
      [52, 17],
      [57, 11],
      [57, 11],
      [59, 19]
    ])
  );
  piece(g, y, E(52, 30, 17, 16));
  piece(
    g,
    y2,
    S([
      [38, 44],
      [40, 53],
      [29, 55],
      [20, 47],
      [20, 47],
      [29, 43]
    ]),
    0.6
  );
  piece(
    g,
    o,
    S([
      [67, 28],
      [78, 32.5],
      [78, 32.5],
      [67, 37]
    ]),
    0.6
  );
  eye(g, 59, 28, 3.4);
  cheek(g, 56, 37, 4.5, 3);
  g.restore();
}

// the pig: round and pink with a curly tail. 0 stands, 1-2 walk, 3 lies in the mud (legs tucked, eye shut, mud on her belly)
/** o (the piglets, farmcards.js): p, p2 its two pinks; tail: how far its curl is pulled straight, 0 to 1; run: legs far out */
function drawVarken(g, f, o = {}) {
  const sw = step(f) * (o.run ? 14 : 5),
    // (3 in its mud; 4 the same without the mud, asleep in the straw, 5 with its eyes open)
    mud = f > 2,
    p = o.p || '#F6BFCB',
    p2 = o.p2 || '#E7A0B3',
    sn = '#EE98B0',
    m = '#8D6A48';
  const curl = [
    [40, 72],
    [29, 69],
    [22, 60],
    [26, 51],
    [34, 53],
    [33, 60]
  ].map(([x, y], i) => [x + (40 - i * 5.6 - x) * (o.tail || 0), y + (72 - i * 5 - y) * (o.tail || 0)]);
  g.save();
  g.translate(0, mud ? 14 : 0);
  piece(g, p2, U(...curl.slice(1).map((q, i) => C(...curl[i], ...q, 3))));
  g.restore();
  if (!mud) {
    piece(g, p2, C(58, 104, 58 + sw, 116, 8));
    piece(g, sn, E(58 + sw, 120, 8, 4), 0.5);
    piece(g, p2, C(110, 104, 110 - sw, 116, 8));
    piece(g, sn, E(110 - sw, 120, 8, 4), 0.5);
  } else piece(g, p2, E(122, 121, 14, 5.5));
  piece(g, p, mud ? E(78, 96, 50, 30) : E(78, 80, 44, 35));
  if (!mud) {
    piece(g, p, C(68, 106, 68 - sw, 118, 9));
    piece(g, sn, E(68 - sw, 122.5, 9, 4.2), 0.5);
    piece(g, p, C(98, 106, 98 + sw, 118, 9));
    piece(g, sn, E(98 + sw, 122.5, 9, 4.2), 0.5);
  }
  g.save();
  g.translate(0, mud ? 14 : 0);
  piece(
    g,
    p2,
    S([
      [132, 50],
      [144, 22],
      [154, 32],
      [154, 54]
    ])
  );
  piece(g, p, E(128, 72, 34, 32));
  piece(
    g,
    sn,
    S([
      [104, 58],
      [104, 26],
      [120, 28],
      [130, 48]
    ])
  );
  piece(g, sn, E(160, 80, 11, 13), 0.6);
  ink(g, '#B9667C', U(E(157.5, 79, 2, 3.2), E(163.5, 79, 2, 3.2)));
  if (mud && f < 5) shut(g, 140, 68, 5.4);
  else eye(g, 140, 66, 5.4);
  cheek(g, 134, 86, 9, 6);
  smile(g, 149, 94, mud ? 6 : 5);
  g.restore();
  if (f === 3) {
    piece(
      g,
      m,
      S([
        [26, 108],
        [40, 102],
        [56, 110],
        [72, 104],
        [90, 112],
        [106, 108],
        [118, 116],
        [116, 125],
        [78, 126],
        [36, 125]
      ]),
      0.5
    );
    ink(g, m, U(E(52, 86, 7, 5), E(66, 93, 3.5, 3), E(90, 84, 5, 4)));
  }
}

// the white duck on the pond, drawn from the waterline up. 0 floats, 1 dives: head down, round bottom and tail in the air, feet paddling,
// 2 quacks, 3 looks up at what is on its head, 4 eyes wide (the pond's jokes, pondfolk.js)
function drawEend(g, f) {
  const w = '#FCF8F1',
    w2 = '#E2D6C1',
    o = '#E2803E',
    o2 = '#C96A2E';
  if (f === 1) {
    piece(
      g,
      o2,
      P([
        [82, 60],
        [85, 30],
        [92, 39],
        [99, 30],
        [102, 42],
        [112, 41]
      ])
    );
    piece(
      g,
      w,
      U(
        S([
          [40, 102],
          [40, 102],
          [24, 84],
          [30, 54],
          [50, 40],
          [74, 40],
          [96, 54],
          [106, 80],
          [100, 102],
          [100, 102]
        ]),
        S([
          [38, 58],
          [44, 16],
          [44, 16],
          [70, 44]
        ])
      )
    );
    piece(
      g,
      w2,
      S([
        [48, 96],
        [38, 74],
        [48, 50],
        [48, 50],
        [68, 68],
        [66, 92]
      ]),
      0.7
    );
    piece(
      g,
      o,
      P([
        [92, 80],
        [103, 49],
        [110, 59],
        [119, 52],
        [121, 64],
        [129, 67]
      ]),
      0.8
    );
    return;
  }
  piece(
    g,
    w,
    U(
      S([
        [30, 102],
        [30, 102],
        [15, 90],
        [11, 56],
        [11, 56],
        [34, 76],
        [56, 72],
        [72, 70],
        [104, 66],
        [114, 90],
        [98, 102],
        [98, 102]
      ]),
      C(88, 58, 86, 76, 13),
      E(92, 45, 20, 19)
    )
  );
  piece(
    g,
    w2,
    S([
      [78, 82],
      [66, 95],
      [40, 93],
      [22, 76],
      [22, 76],
      [50, 77]
    ]),
    0.7
  );
  if (f === 2)
    // the beak wide open
    piece(
      g,
      o,
      U(
        S([
          [108, 43],
          [130, 32],
          [132, 38],
          [111, 50]
        ]),
        S([
          [108, 49],
          [127, 55],
          [124, 61],
          [107, 56]
        ])
      ),
      0.6
    );
  else if (f === 3)
    // the beak up in the air
    piece(
      g,
      o,
      S([
        [106, 34],
        [125, 24],
        [130, 30],
        [112, 48]
      ]),
      0.6
    );
  else
    piece(
      g,
      o,
      S([
        [109, 41],
        [129, 45],
        [129, 51],
        [109, 54]
      ]),
      0.6
    );
  if (f === 4) {
    ink(g, '#CDBFA6', E(98, 40, 10, 10.5));
    ink(g, '#fff', E(98, 40, 8.4, 9));
  }
  if (f === 4) eye(g, 99, 41, 3.6);
  else eye(g, f === 3 ? 97 : 98, f === 3 ? 37 : 41, 4.4);
  cheek(g, 95, 52, 6, 4);
}

// the hedgehog: a cream face under a back of pointed pieces. 0 stands, 1-2 walk, 3 is rolled into a ball of spikes
const burst = (cx, cy, rx1, ry1, rx0, ry0, n, a0 = 0, a1 = 2 * PI) =>
  P(
    Array.from({ length: 2 * n + (a1 - a0 < 6.2 ? 1 : 0) }, (_, i) => {
      const a = a0 + ((a1 - a0) * i) / (2 * n),
        t = i % 2;
      return [cx + Math.cos(a) * (t ? rx1 : rx0), cy + Math.sin(a) * (t ? ry1 : ry0)];
    })
  );
function drawEgel(g, f) {
  const sw = step(f),
    b = '#7A5A3E',
    b2 = '#8D6A48',
    b3 = '#A9825A',
    c = '#F4ECDC',
    c2 = '#DDCFB6';
  if (f === 3) {
    piece(g, b, burst(62, 51, 31, 29, 24, 22, 14));
    piece(g, b2, burst(61, 50, 23, 21, 17, 15.5, 11, 0.3, 0.3 + 2 * PI), 0.8);
    piece(g, b3, burst(60, 49, 14, 12.5, 9, 8, 8, 0.1, 0.1 + 2 * PI), 0.8);
    return;
  }
  piece(g, c2, C(50, 70, 50 + sw * 3, 75, 4.5));
  piece(g, c2, C(90, 70, 90 - sw * 3, 75, 4.5));
  piece(g, b, burst(52, 56, 42, 36, 35, 29, 9, 0.8 * PI, 2 * PI));
  piece(
    g,
    c,
    S([
      [22, 72],
      [26, 48],
      [60, 38],
      [100, 36],
      [122, 62],
      [122, 62],
      [102, 79],
      [60, 80]
    ])
  );
  piece(g, c, C(40, 72, 40 - sw * 3, 76, 5));
  piece(g, c, C(82, 72, 82 + sw * 3, 76, 5));
  piece(g, b2, burst(50, 51, 34, 24, 28, 18.5, 12, 0.15, 0.15 + 2 * PI), 0.8);
  piece(g, b3, burst(48, 49, 21, 14, 15, 9.5, 8, 0, 2 * PI), 0.8);
  piece(g, '#C79A66', E(85, 42, 6.5, 7), 0.6);
  piece(g, '#4B3D3D', E(121, 61, 4.2, 3.8), 0.4);
  eye(g, 101, 55, 4.2);
  cheek(g, 96, 66, 6.5, 4.5);
  smile(g, 109, 66, 3.5);
}

// the owl, sitting upright and looking at us. 0 awake, 1 asleep (eyes are little arcs, head sunk), 2 hoots with her wings out
function drawUil(g, f) {
  const b = '#8D6A48',
    b2 = '#7A5A3E',
    c = '#F4ECDC',
    tan = '#D9B98C',
    o = '#E2803E',
    hy = f === 1 ? 5 : f === 2 ? -3 : 0,
    mir = pts => pts.map(([x, y]) => [156 - x, y]).reverse();
  const wing =
    f === 2
      ? [
          [52, 70],
          [22, 56],
          [10, 78],
          [22, 98],
          [36, 96],
          [44, 108],
          [56, 96]
        ]
      : [
          [46, 72],
          [38, 96],
          [50, 120],
          [60, 98],
          [56, 76]
        ];
  piece(g, b, E(78, 90, 34, 35));
  piece(g, tan, E(78, 98, 21, 24), 0.5);
  for (const [x, y] of [
    [70, 94],
    [86, 94],
    [78, 104],
    [68, 110],
    [88, 110]
  ])
    line(g, b, 2, [
      [x - 3.5, y - 2],
      [x, y + 1.5],
      [x + 3.5, y - 2]
    ]);
  piece(g, b2, S(wing), 0.8);
  piece(g, b2, S(mir(wing)), 0.8);
  piece(g, o, E(66, 124, 8.5, 4.5), 0.6);
  piece(g, o, E(90, 124, 8.5, 4.5), 0.6);
  g.save();
  g.translate(0, hy);
  piece(
    g,
    b2,
    S([
      [46, 42],
      [40, 14],
      [40, 14],
      [68, 30]
    ])
  );
  piece(
    g,
    b2,
    S(
      mir([
        [46, 42],
        [40, 14],
        [40, 14],
        [68, 30]
      ])
    )
  );
  piece(g, b, E(78, 54, 42, 34));
  piece(g, c, U(E(63, 57, 19, 18), E(97, 57, 19, 18)), 0.5);
  piece(
    g,
    o,
    S([
      [74, 62],
      [80, 59],
      [86, 62],
      [80, 75],
      [80, 75]
    ]),
    0.6
  );
  if (f === 1) {
    shut(g, 64, 60, 7);
    shut(g, 96, 60, 7);
  } else {
    eye(g, 65, 57, 6.5);
    eye(g, 97, 57, 6.5);
  }
  cheek(g, 52, 69, 6, 4);
  cheek(g, 108, 69, 6, 4);
  g.restore();
}

// the squirrel: russet with a big curled tail. 0 sits up, 1-2 run (stretched out, then gathered), 3 sits holding an acorn
// (two coats: the forest's red squirrels, and the grey one in the treehouse who keeps the acorns the witch wants. Oscar: "give
// the squirrel we need the acorn from another color", so her thought bubble shows which one)
const RED = { r: '#C9743F', r2: '#A85C30', li: '#E3A56C' },
  GREY = { r: '#8A8798', r2: '#6E6B7E', li: '#BDB9CA' };
function drawEekhoorn(g, f, coat = RED) {
  const { r, r2, li } = coat,
    c = '#F4ECDC',
    // (12, 13: running with its cheeks full; 16, 17: half full; 14, 15: digging with something in them)
    run = f === 1 || f === 2 || f === 12 || f === 13 || f === 16 || f === 17,
    full = f === 12 || f === 13 ? 3 : f >= 14 ? 1 : 0;
  // (o.turn: its head tipped; o.up: it looks up, a paw's width of wonder; o.full: how full its cheeks are, 0 to 3)
  const head = (x, y, o = {}) => {
    g.save();
    g.translate(x, y);
    if (o.turn) {
      g.translate(104, 60);
      g.rotate(o.turn);
      g.translate(-104, -60);
    }
    piece(
      g,
      r2,
      S([
        [86, 36],
        [84, 12],
        [92, 10],
        [100, 30]
      ])
    );
    piece(g, r, U(E(104, 47, 24, 22), E(121, 55, 11, 9.5)));
    piece(
      g,
      r,
      S([
        [95, 32],
        [95, 12],
        [104, 11],
        [112, 30]
      ])
    );
    if (o.full) {
      const k = [0, 15, 25, 35][o.full];
      piece(g, r, E(106 - k * 0.1, 58 + k * 0.32, k * 1.02, k * 0.8), 0.8);
      ink(g, 'rgba(240,120,150,.45)', E(103 - k * 0.1, 60 + k * 0.4, k * 0.56, k * 0.38));
    }
    piece(g, c, E(117, 57, 10, 6), 0.4);
    piece(g, '#4B3D3D', E(131, 53, 3.4, 3), 0.4);
    if (o.shut) shut(g, 111, 45, 5);
    else if (o.up) {
      ink(g, '#FFFFFF', E(111, 44, 6.6, 7));
      ink(g, DARK, E(112.5, 40.5, 3.6, 3.8));
    } else eye(g, 111, 45, 5);
    if (!o.full) cheek(g, 104, 58, 6, 4);
    g.restore();
  };
  if (f === 10) {
    // a leap: long and flat, all four stretched, the tail streaming behind
    piece(
      g,
      r,
      S([
        [58, 66],
        [40, 78],
        [12, 76],
        [2, 58],
        [10, 44],
        [30, 42],
        [48, 52]
      ])
    );
    piece(
      g,
      li,
      S([
        [46, 66],
        [26, 70],
        [10, 60],
        [18, 50],
        [36, 54]
      ]),
      0.6
    );
    piece(g, r2, C(58, 76, 28, 96, 6, 4.4));
    piece(g, r2, C(98, 70, 134, 82, 5.5, 4.2));
    piece(g, r, E(78, 70, 34, 15.5, -0.1));
    piece(g, c, E(88, 78, 18, 6, -0.1), 0.5);
    piece(g, r, C(60, 80, 38, 104, 7, 4.8));
    piece(g, r, C(98, 74, 142, 72, 5.8, 4.5));
    head(12, 0, { turn: -0.12 });
    return;
  }
  if (f === 4 || f === 5 || f === 14 || f === 15) {
    // digging: nose down in the grass, bottom up, the front paws going in turn, its tail high over its back
    const a = f % 10 === 4;
    piece(
      g,
      r,
      S([
        [44, 70],
        [22, 66],
        [8, 42],
        [18, 14],
        [44, 6],
        [62, 20],
        [58, 38],
        [44, 32],
        [36, 44],
        [48, 58]
      ])
    );
    piece(
      g,
      li,
      S([
        [38, 62],
        [22, 52],
        [20, 34],
        [32, 20],
        [48, 20],
        [38, 28],
        [30, 42]
      ]),
      0.6
    );
    piece(g, r2, C(54, 84, 46, 107, 6.5, 5));
    piece(g, r2, a ? C(92, 88, 116, 108, 5.2, 4.4) : C(92, 88, 96, 109, 5.2, 4.4));
    piece(g, r, E(72, 78, 33, 18, 0.32));
    piece(g, r, C(60, 84, 60, 108, 8, 5.4));
    piece(g, r, a ? C(96, 90, 94, 109, 5.6, 4.6) : C(96, 90, 120, 107, 5.6, 4.6));
    head(4, 32, { turn: 0.62, shut: true, full });
    return;
  }
  if (run) {
    const a = f === 1 || f === 12 || f === 16;
    piece(
      g,
      r,
      S(
        a
          ? [
              [60, 80],
              [44, 96],
              [14, 86],
              [8, 58],
              [24, 40],
              [44, 46],
              [38, 58],
              [42, 70]
            ]
          : [
              [60, 82],
              [40, 92],
              [16, 72],
              [14, 42],
              [34, 22],
              [56, 30],
              [48, 44],
              [46, 62]
            ]
      )
    );
    piece(
      g,
      li,
      S(
        a
          ? [
              [48, 82],
              [26, 80],
              [20, 60],
              [30, 50],
              [32, 64]
            ]
          : [
              [46, 78],
              [28, 68],
              [26, 46],
              [38, 34],
              [38, 52]
            ]
      ),
      0.6
    );
    if (a) {
      piece(g, r2, C(64, 90, 50, 106, 6, 4.5));
      piece(g, r2, C(98, 90, 116, 104, 5, 4));
    } else {
      piece(g, r2, C(62, 96, 78, 108, 5.5, 4));
      piece(g, r2, C(106, 90, 106, 107, 5, 4));
    }
    g.save();
    g.translate(0, a ? 0 : -4);
    piece(g, r, E(80, 86, 32, 17, a ? -0.05 : -0.2));
    piece(g, c, E(92, 94, 16, 7, a ? -0.05 : -0.2), 0.5);
    g.restore();
    if (a) {
      piece(g, r, C(60, 92, 42, 104, 7.5, 5));
      piece(g, r, C(102, 92, 124, 102, 5.5, 4.5));
    } else {
      piece(g, r, E(64, 92, 15, 13));
      piece(g, r, C(66, 104, 86, 109, 5.5, 4.5));
      piece(g, r, C(100, 92, 96, 108, 5.5, 4.5));
    }
    head(14, a ? 18 : 12, { full });
    return;
  }
  piece(
    g,
    r,
    S([
      [60, 104],
      [30, 110],
      [12, 80],
      [14, 42],
      [30, 14],
      [58, 14],
      [72, 34],
      [62, 52],
      [50, 44],
      [46, 60],
      [54, 80],
      [68, 96]
    ])
  );
  piece(
    g,
    li,
    S([
      [42, 94],
      [26, 72],
      [28, 44],
      [40, 28],
      [56, 28],
      [60, 40],
      [48, 38],
      [38, 50],
      [38, 72],
      [50, 90]
    ]),
    0.6
  );
  piece(g, r, E(84, 84, 22, 27, -0.12));
  piece(g, c, E(93, 86, 11, 18, -0.1), 0.5);
  piece(g, r, E(76, 100, 19, 13));
  piece(g, r, E(92, 109.5, 13, 4.8));
  if (f === 6) head(0, 0, { turn: -0.2, up: true });
  else if (f >= 7 && f <= 9) head(0, 0, { full: f - 6 });
  else head(0, 0);
  if (f === 6) {
    // puzzled: a paw behind its ear, scratching its head
    piece(g, r, C(90, 80, 82, 58, 5.5, 5));
  } else if (f === 11) {
    // a leaf, held up: that was not it
    piece(
      g,
      '#E9D45A',
      P([
        [112, 88],
        [101, 78],
        [106, 75],
        [98, 64],
        [109, 66],
        [114, 52],
        [120, 65],
        [131, 62],
        [124, 73],
        [130, 77],
        [118, 80]
      ]),
      0.6
    );
    line(g, '#A08A2C', 2, [
      [113, 94],
      [114, 62]
    ]);
    piece(g, r, C(90, 78, 106, 86, 5.5, 5));
  } else if (f === 3) {
    piece(g, '#C79A66', E(110, 82, 8, 9), 0.6);
    piece(g, '#7A5A3E', U(E(110, 75, 9, 4.5), C(110, 72, 111, 68, 1.6)), 0.6);
    piece(g, r, C(90, 76, 104, 84, 5.5, 5));
  } else piece(g, r, C(90, 78, 103, 86, 5.5, 5));
}

// the fawn: light brown with white spots on her back, big leaf ears, long thin legs, a cream tail that stands up.
// 0 stands, 1-2 walk, 3 grazes (head down in the grass, eye shut), 4 has heard something (head high, ears straight up, tail up)
const HERT = { c: '#DBA772', c2: '#BF8A58', cream: '#F4ECDC', spot: '#FCF8F1', inner: '#F2C4BC', hoof: '#7A5A3E' };
function fawnEar(g, x, y, rot, col) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  piece(
    g,
    col,
    S([
      [-9, 4],
      [-15, -20],
      [-3, -44],
      [3, -44],
      [15, -20],
      [9, 4]
    ])
  );
  ink(
    g,
    HERT.inner,
    S([
      [-4, -2],
      [-8, -19],
      [0, -36],
      [0, -36],
      [8, -19],
      [4, -2]
    ])
  );
  g.restore();
}
function fawnHead(g, x, y, rot, e1, e2, look) {
  const d = HERT;
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.scale(1.1, 1.1);
  fawnEar(g, 6, -19, e2, d.c2);
  piece(g, d.c, U(E(0, 0, 29, 27), E(23, 10, 15, 12.5)));
  piece(g, d.cream, E(27, 14, 10, 7.5), 0.4);
  fawnEar(g, -15, -15, e1, d.c);
  piece(g, '#4B3D3D', E(36.5, 7, 4, 3.5), 0.4);
  if (look === 'shut') shut(g, 9, -1, 5.6);
  else eye(g, 9, -3, look === 'wide' ? 6.6 : 5.8);
  cheek(g, 3, 12, 8, 5.5);
  smile(g, 25, 15, 3.6);
  g.restore();
}
function drawHert(g, f) {
  const d = HERT,
    sw = step(f) * 7,
    graze = f === 3,
    alert = f === 4;
  const leg = (x, s, col) => {
    piece(g, col, C(x, 158, x + s, 189, 6.5, 5.5));
    piece(g, d.hoof, E(x + s + 1, 194.5, 7.5, 5), 0.5);
  };
  if (f >= 5) {
    // the leap: 5 gathered, low on bent legs; 6 in the air, front legs tucked up, back legs stretched out behind; 7 coming
    // down, front legs reaching for the ground
    const limb = (col, ...p) => {
        for (let i = 0; i < p.length - 1; i++) piece(g, col, C(...p[i], ...p[i + 1], 7 - i, 6 - i), i ? 0.4 : 1);
        const [x, y] = p.at(-1);
        piece(g, d.hoof, E(x, y, 6.5, 5.5), 0.5);
      },
      spots = (x, y, a) => {
        const c = Math.cos(a),
          q = Math.sin(a);
        for (const [u, v] of [
          [-23, -9],
          [-9, -17],
          [7, -15],
          [-14, 0],
          [2, -3],
          [18, -8]
        ])
          piece(g, d.spot, E(x + u * c - v * q, y + u * q + v * c, 4.3, 4), 0.3);
      };
    g.save();
    g.translate(0, 10);
    if (f === 5) {
      limb(d.c2, [58, 160], [42, 176], [56, 195]);
      limb(d.c2, [112, 162], [120, 180], [108, 195]);
      piece(g, d.cream, E(38, 142, 5.5, 10.5, -0.9));
      piece(g, d.c, U(E(80, 156, 42, 25, -0.08), C(104, 146, 126, 118, 17, 14)));
      spots(80, 152, -0.08);
      limb(d.c, [52, 162], [34, 178], [50, 195]);
      limb(d.c, [98, 164], [108, 182], [94, 195]);
      fawnHead(g, 136, 104, 0.05, -0.9, -0.3, '');
    } else if (f === 6) {
      g.translate(10, 0);
      limb(d.c2, [56, 130], [26, 146], [8, 164]);
      limb(d.c2, [112, 126], [142, 132], [134, 152]);
      piece(g, d.cream, E(35, 104, 6, 13, -0.35));
      piece(g, d.c, U(E(80, 122, 43, 24, -0.16), C(106, 112, 130, 86, 17, 14)));
      piece(g, d.cream, E(84, 139, 22, 6, -0.16), 0.4);
      spots(80, 119, -0.16);
      limb(d.c, [50, 132], [18, 138], [0, 152]);
      limb(d.c, [104, 130], [136, 142], [122, 158]);
      fawnHead(g, 142, 72, -0.12, -1.0, -0.4, '');
    } else {
      limb(d.c2, [58, 118], [36, 126], [20, 146]);
      limb(d.c2, [114, 146], [134, 164], [146, 186]);
      piece(g, d.cream, E(40, 96, 6, 13, -0.1));
      piece(g, d.c, U(E(82, 128, 42, 24, 0.26), C(106, 128, 134, 104, 17, 14)));
      spots(82, 124, 0.26);
      limb(d.c, [52, 120], [28, 134], [16, 156]);
      limb(d.c, [102, 148], [120, 168], [130, 190]);
      fawnHead(g, 146, 92, 0.12, -0.8, -0.2, '');
    }
    g.restore();
    return;
  }
  g.save();
  g.translate(0, 10);
  leg(66, sw, d.c2);
  leg(112, -sw, d.c2);
  piece(g, d.cream, alert ? E(41, 117, 5.5, 12, -0.1) : E(37 - step(f) * 2, 124, 5.5, 10.5, -0.7 - step(f) * 0.3));
  // body and neck in one piece
  piece(
    g,
    d.c,
    U(
      E(80, 140, 42, 26),
      graze ? C(104, 136, 138, 150, 17, 14) : alert ? C(104, 132, 116, 94, 17, 14) : C(104, 132, 124, 102, 17, 14)
    )
  );
  piece(g, d.cream, E(82, 157, 24, 7), 0.4);
  for (const [x, y] of [
    [57, 129],
    [71, 121],
    [87, 123],
    [66, 138],
    [82, 135],
    [98, 131]
  ])
    piece(g, d.spot, E(x, y, 4.3, 4), 0.3);
  leg(52, -sw, d.c);
  leg(98, sw, d.c);
  if (graze) fawnHead(g, 148, 157, 0.9, -1.5, -0.9, 'shut');
  else if (alert) fawnHead(g, 122, 74, -0.15, 0.1, 0.32, 'wide');
  else fawnHead(g, 132, 86, 0, -0.6, 0.15, '');
  g.restore();
}

// the boar piglet: brown and round, cream stripes along her back, a soft snout, a little tail with a tuft.
// 0 stands, 1-2 walk, 3 roots in the earth (snout in the ground, bottom in the air, eye shut)
const LEAFCOL = ['#E0913E', '#D9B23F', '#C9683A', '#B9A84C', '#E8B04A'];
/** a fallen leaf, pointed at both ends, with its vein */
function fallen(g, x, y, a, k, i) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.scale(k, k);
  piece(
    g,
    LEAFCOL[i % 5],
    S([
      [-15, 0],
      [-13, -1],
      [-4, -8.5],
      [6, -7.5],
      [15, 0],
      [6, 7.5],
      [-4, 8.5],
      [-13, 1]
    ]),
    0.5
  );
  line(g, 'rgba(110,60,30,.5)', 1.6, [
    [-12, 0],
    [11, 0]
  ]);
  g.restore();
}
// how she stands while she digs up the red mushroom (pigdig.js), frames 8 and up: `lean` her body over her feet (plus: nose down),
// `nod` her head on her neck (plus: down), `on` her head pushed forward, `legs` how her front legs stand, `eyes` shut or open
const DIG = {
  8: { lean: 0.09, nod: 0.5, on: 0, legs: 'stand' }, // sniffs along the ground
  9: { lean: 0.12, nod: 0.36, on: 7, legs: 'stand' }, // sniffs, nose a little up and forward
  10: { lean: -0.07, nod: -0.12, on: -6, legs: 'back' }, // draws back for a push
  11: { lean: 0.36, nod: 0.3, on: -2, legs: 'kneel', shut: true }, // snout in the earth
  12: { lean: 0.46, nod: 0.12, on: 8, legs: 'kneel', shut: true }, // and shoves it forward
  13: { lean: -0.14, nod: -0.62, on: 0, legs: 'back', shut: true }, // up flies her head, and the earth with it
  14: { sit: true, lean: -0.42, nod: 0.36, on: 0 }, // plumps down on her bottom
  15: { lean: 0, nod: -0.06, on: 0, legs: 'stand', hat: true } // a clod of turf on her head
};
function drawZwijn(g, f) {
  if (f === 6 || f === 7) {
    // under the heap of leaves: only the snout pokes out (7: it sniffs, a little higher, and an ear comes up)
    const up = f === 7 ? -7 : 0;
    if (up)
      piece(
        g,
        '#825A3C',
        S([
          [92, 50],
          [92, 20],
          [107, 22],
          [116, 44]
        ])
      );
    piece(
      g,
      '#C98A3C',
      S([
        [14, 116],
        [24, 84],
        [48, 54],
        [84, 42],
        [118, 50],
        [148, 78],
        [168, 118]
      ])
    );
    let n = 0;
    for (const [cy, w, m] of [
      [108, 64, 7],
      [96, 60, 7],
      [83, 51, 6],
      [70, 40, 5],
      [57, 22, 3]
    ])
      for (let i = 0; i < m; i++, n++)
        fallen(
          g,
          86 - w + (2 * w * i) / (m - 1) + ((n * 7) % 5) - 2,
          cy + ((n * 11) % 7) - 3,
          ((n * 37) % 31) / 10,
          0.95,
          n * 3 + (n >> 2)
        );
    piece(g, '#A0744E', E(140, 90 + up, 21, 17));
    piece(g, '#DDA38E', E(156, 90 + up, 9.5, 12.5), 0.6);
    ink(g, '#A8685C', U(E(154, 89 + up, 1.9, 3), E(159, 89 + up, 1.9, 3)));
    smile(g, 143, 97 + up, 4.5);
    fallen(g, 126, 78, 0.5, 1, 1);
    fallen(g, 122, 104, -0.4, 1, 4);
    return;
  }
  const sw = step(f) * 5,
    root = f === 3,
    dig = DIG[f],
    b = '#A0744E',
    b2 = '#825A3C',
    st = '#EBD3A4',
    sn = '#DDA38E',
    hoof = '#4B3D3D';
  // (sitting down she leans back over her tail: a bit to the right, or it is cut off at the edge)
  g.save();
  if (dig && dig.sit) g.translate(12, 0);
  const tilt = fn => {
    g.save();
    if (root) {
      g.translate(92, 112);
      g.rotate(0.4);
      g.translate(-92, -112);
    } else if (dig) {
      const px = dig.sit ? 64 : dig.lean > 0 ? 92 : 62;
      g.translate(px, dig.sit ? 116 : 112);
      g.rotate(dig.lean);
      g.translate(-px, -110);
    }
    fn();
    g.restore();
  };
  const leg = (x1, y1, x2, y2, r, col) => {
    piece(g, col, C(x1, y1, x2, y2, r));
    piece(g, hoof, E(x2 + 1, y2 + r - 3, r + 0.5, 4.2), 0.5);
  };
  // a stripe along her back: a bent strip that follows the round of the body, flatter the lower it lies
  const stripe = (ky, x0, x1) => {
    const at = i => {
      const x = x0 + ((x1 - x0) * i) / 6;
      return [x, 72 - 33 * ky * Math.sqrt(1 - ((x - 76) / 47) ** 2)];
    };
    return U(...Array.from({ length: 6 }, (_, i) => C(...at(i), ...at(i + 1), 2.8)));
  };
  tilt(() => {
    const wag = step(f) * 5;
    piece(g, b2, C(38, 64, 25 + wag, 50, 3.6, 2.8));
    piece(g, b2, E(23 + wag, 47, 5, 4.4));
  });
  const kneel = dig && dig.legs === 'kneel',
    back = dig && dig.legs === 'back';
  if (dig && dig.sit) {
    leg(70, 100, 97, 103, 7, b2);
    leg(98, 88, 112, 104, 7, b2);
  } else if (kneel) {
    leg(54, 84, 46, 106, 7, b2);
    leg(110, 98, 124, 106, 7, b2);
  } else if (back) {
    leg(58, 94, 56, 106, 7, b2);
    leg(106, 90, 118, 106, 7, b2);
  } else if (root) {
    leg(52, 84, 48, 106, 7, b2);
    leg(112, 100, 122, 106, 7, b2);
  } else {
    leg(58, 94, 58 + sw, 106, 7, b2);
    leg(110, 94, 110 - sw, 106, 7, b2);
  }
  tilt(() => {
    piece(g, b, E(76, 72, 44, 33));
    piece(g, st, stripe(0.8, 44, 100), 0.3);
    piece(g, st, stripe(0.5, 38, 100), 0.3);
    piece(g, st, stripe(0.16, 36, 100), 0.3);
  });
  if (dig && dig.sit) {
    leg(66, 104, 92, 107, 8, b);
    leg(90, 88, 102, 107, 7.5, b);
  } else if (kneel) {
    leg(66, 88, 60, 107, 8, b);
    leg(98, 100, 110, 107, 8, b);
  } else if (back) {
    leg(68, 96, 66, 107, 8, b);
    leg(96, 92, 107, 107, 8, b);
  } else if (root) {
    leg(64, 88, 60, 107, 8, b);
    leg(100, 102, 108, 107, 8, b);
  } else {
    leg(68, 96, 68 - sw, 107, 8, b);
    leg(100, 96, 100 + sw, 107, 8, b);
  }
  tilt(() => {
    if (dig) {
      g.save();
      g.translate(108 + dig.on, 78);
      g.rotate(dig.nod);
      g.translate(-108, -78);
    }
    piece(
      g,
      b2,
      S([
        [126, 50],
        [134, 26],
        [146, 34],
        [148, 54]
      ])
    );
    piece(g, b, U(E(122, 70, 31, 29), E(145, 78, 16, 14)));
    piece(
      g,
      b2,
      S([
        [102, 56],
        [102, 28],
        [117, 30],
        [126, 50]
      ])
    );
    piece(g, sn, E(158, 79, 8.5, 11.5), 0.6);
    ink(g, '#A8685C', U(E(156, 78, 1.7, 2.8), E(160.5, 78, 1.7, 2.8)));
    if (root || f === 4 || (dig && dig.shut)) shut(g, 133, 66, 5.2);
    else eye(g, 133, 64, 5.2);
    cheek(g, 127, 82, 8, 5.5);
    smile(g, 143, 86, 4.5);
    if (dig && dig.hat) {
      piece(
        g,
        '#7A5A3E',
        S([
          [98, 40],
          [104, 28],
          [120, 24],
          [137, 30],
          [142, 42],
          [120, 47]
        ])
      );
      piece(
        g,
        '#86A850',
        S([
          [97, 33],
          [104, 22],
          [112, 25],
          [119, 15],
          [126, 24],
          [135, 20],
          [142, 34],
          [120, 31]
        ]),
        0.6
      );
    }
    if (dig) g.restore();
  });
  // (the first leaves on its back and its head)
  if (f === 5)
    [
      [48, 44, 0.3],
      [72, 36, -0.4],
      [94, 42, 0.5],
      [122, 40, -0.2],
      [60, 58, 1.1]
    ].forEach(([x, y, a], i) => fallen(g, x, y, a, 1.05, i));
  // the earth she turns over
  if (root) {
    piece(
      g,
      '#7A5A3E',
      S([
        [142, 119],
        [146, 106],
        [158, 103],
        [170, 107],
        [176, 119],
        [176, 119],
        [142, 119]
      ]),
      0.6
    );
    piece(g, '#7A5A3E', E(172, 94, 3.6, 3.2), 0.6);
  }
  g.restore();
}

/** canvas sizes (drawing units), how tall each card stands in the world (Anna is 1.2) and what each frame is */
// (what a squirrel can do, frame by frame: forest-jokes.js uses 4 and up)
const EEK = [
  'sit',
  'run',
  'run',
  'acorn',
  'dig',
  'dig',
  'puzzled',
  'cheek',
  'cheeks',
  'full',
  'leap',
  'leaf',
  'runfull',
  'runfull',
  'digmore',
  'digmore',
  'runsome',
  'runsome'
];
export const ANIMALS = {
  hond: {
    w: 194,
    h: 152,
    draw: drawHond,
    frames: 6,
    size: 0.8,
    does: ['stand', 'walk', 'walk', 'sit', 'roll', 'howls']
  },
  kip: { w: 132, h: 112, draw: drawKip, frames: 5, size: 0.55, does: ['stand', 'walk', 'walk', 'nest', 'pecks'] },
  kuiken: { w: 88, h: 78, draw: drawKuiken, frames: 3, size: 0.3, does: ['stand', 'walk', 'walk'] },
  varken: {
    w: 184,
    h: 136,
    draw: drawVarken,
    frames: 6,
    size: 0.75,
    does: ['stand', 'walk', 'walk', 'mud', 'asleep', 'lying']
  },
  eend: {
    w: 140,
    h: 112,
    draw: drawEend,
    frames: 5,
    heads: [[92, 27], null, [92, 27], [88, 20], [92, 27]],
    /* (what it wears, wear.js: head down there is none to be seen) */ size: 0.6,
    does: ['float', 'dive', 'quack', 'looks up', 'eyes wide']
  },
  egel: { w: 136, h: 90, draw: drawEgel, frames: 4, size: 0.45, does: ['stand', 'walk', 'walk', 'ball'] },
  uil: { w: 156, h: 138, draw: drawUil, frames: 3, size: 0.7, does: ['awake', 'asleep', 'hoot'] },
  eekhoorn: { w: 160, h: 124, draw: drawEekhoorn, frames: 18, size: 0.6, does: EEK },
  grijzeEekhoorn: {
    w: 160,
    h: 124,
    draw: (g, f) => drawEekhoorn(g, f, GREY),
    frames: 12,
    size: 0.6,
    does: EEK
  },
  hert: {
    w: 200,
    h: 220,
    draw: drawHert,
    frames: 8,
    size: 1,
    does: ['stand', 'walk', 'walk', 'graze', 'alert', 'gather', 'leap', 'land']
  },
  zwijn: {
    w: 190,
    h: 128,
    draw: drawZwijn,
    frames: 16,
    still: true,
    size: 0.6,
    does: [
      'stand',
      'walk',
      'walk',
      'root',
      'rub',
      'leaves',
      'heap',
      'sniff',
      'nose down',
      'nose on',
      'draws back',
      'snout in',
      'shoves',
      'tosses',
      'plumps down',
      'turf on'
    ]
  }
};
