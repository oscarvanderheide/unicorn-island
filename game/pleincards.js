// The drawings for the square's and the playground's jokes (docs/islands/dorp-characters-plan.md, round 3): what the postman
// digs up out of his bag and the drawing the village made, what the sand girl finds, the boy's bucket.
// All face right, cut as docs/STYLE.md says. On the sheet people3.html.
import { E, S, C, U, P, piece, ink, line, eye } from './cut.js';
import { COATS } from './figures.js';
import { KID, HAIRS, SKINS, lookOf } from './kids.js';

const PI = Math.PI,
  DARK = '#33262E',
  CREAM = '#F4ECDC',
  WHITE = '#FCF8F1',
  GOLD = '#E6B748',
  STEEL = '#8D6A48';
const box = (x0, y0, x1, y1) =>
  P([
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1]
  ]);

/* ---------- the postman's last letter ---------- */
// cream with a gold edge and a red heart for a seal: 0 shut, 1 its flap open
function drawFeestbrief(g, f) {
  if (f)
    piece(
      g,
      GOLD,
      P([
        [14, 44],
        [70, 8],
        [126, 44]
      ]),
      0.5
    );
  piece(g, GOLD, box(10, 40, 130, 116));
  piece(g, WHITE, box(17, 47, 123, 109), 0.3);
  if (!f)
    line(g, STEEL, 3, [
      [18, 48],
      [70, 84],
      [122, 48]
    ]);
  piece(g, '#D8574F', heart(70, 80, 15), 0.5);
}
const heart = (x, y, r) =>
  S([
    [x, y - r * 0.45],
    [x + r * 0.55, y - r],
    [x + r * 1.1, y - r * 0.4],
    [x + r * 0.55, y + r * 0.5],
    [x, y + r],
    [x, y + r],
    [x - r * 0.55, y + r * 0.5],
    [x - r * 1.1, y - r * 0.4],
    [x - r * 0.55, y - r]
  ]);

/* ---------- the drawing the village made ---------- */
// wax crayon on a sheet of cream paper with a gold edge: grass, a sun, the two sisters hand in hand, and beside them an open spot; or
// (frame 1 and on) a baby unicorn in it, in the coat of COATS[frame - 1]. Along the foot five hands in the village's
// colours: everybody signed it. The sisters have the colours she gave them at the mirror.
const HANDS = ['#8FBF78', '#E88AA4', '#7FA9DD', '#B98A56', '#E8927A'];
function crayonKid(g, x, foot, h, who) {
  const o = KID[who],
    look = lookOf(who),
    hair = (HAIRS[look.hair] || [o.hair])[0],
    skin = (SKINS[look.skin] || [o.skin])[0],
    r = h * 0.21,
    hy = foot - h + r;
  for (const s of [-1, 1])
    line(g, skin, 5, [
      [x + s * 7, foot - h * 0.3],
      [x + s * 8, foot - 2]
    ]);
  // (the hair behind her head, then the dress, a wide triangle)
  ink(g, hair, E(x, hy - 3, r + 5, r + 4));
  if ((look.style || 'staart') !== 'kort') ink(g, hair, E(x - r - 6, hy + 4, 7, 12, 0.4));
  ink(
    g,
    look.body === 'jongen' ? '#6FBF9A' : o.dress,
    P([
      [x - 7, hy + r - 2],
      [x + 7, hy + r - 2],
      [x + h * 0.2, foot - h * 0.22],
      [x - h * 0.2, foot - h * 0.22]
    ])
  );
  ink(g, skin, E(x, hy + 2, r, r));
  for (const s of [-1, 1]) ink(g, DARK, E(x + s * r * 0.4, hy, 2.4, 2.8));
  line(g, '#B5485A', 2.6, [
    [x - 6, hy + 8],
    [x, hy + 11],
    [x + 6, hy + 8]
  ]);
}
function crayonUni(g, x, foot, u) {
  const C1 = '#B7A6C9';
  for (const dx of [-24, -10, 12, 26])
    line(g, C1, 6, [
      [x + dx, foot - 26],
      [x + dx, foot - 3]
    ]);
  ink(g, u.pink, E(x - 42, foot - 40, 7, 14, 0.5));
  ink(g, u.lilac, E(x - 46, foot - 30, 6, 11, 0.3));
  ink(g, C1, E(x, foot - 38, 36, 20));
  ink(g, u.body, E(x, foot - 38, 33, 17));
  ink(g, C1, U(E(x + 32, foot - 66, 21, 19), E(x + 46, foot - 60, 14, 12)));
  ink(g, u.body, U(E(x + 32, foot - 66, 18, 16), E(x + 46, foot - 60, 11, 9)));
  ink(g, u.pink, E(x + 16, foot - 78, 9, 9));
  ink(g, u.lilac, E(x + 12, foot - 66, 8, 9));
  ink(g, u.mint, E(x + 12, foot - 54, 7, 8));
  ink(
    g,
    GOLD,
    P([
      [x + 30, foot - 81],
      [x + 40, foot - 83],
      [x + 42, foot - 106]
    ])
  );
  ink(g, DARK, E(x + 38, foot - 68, 2.8, 3.2));
  line(g, '#B5485A', 2.4, [
    [x + 42, foot - 56],
    [x + 48, foot - 54],
    [x + 53, foot - 57]
  ]);
}
function drawTekening(g, f) {
  const W = 300,
    H = 210,
    foot = 158;
  piece(g, GOLD, box(10, 10, W - 10, H - 10));
  piece(g, '#FBF4E2', box(19, 19, W - 19, H - 19), 0.3);
  // sky: a few rubs of blue; the sun in the corner; grass
  for (let i = 0; i < 4; i++)
    line(g, 'rgba(130,185,225,.55)', 5, [
      [78 + i * 46, 36 + (i % 2) * 7],
      [112 + i * 46, 33 + (i % 2) * 7]
    ]);
  ink(g, '#F6CF6A', E(43, 43, 15, 15));
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * PI * 2 + 0.2;
    line(g, '#F0B94A', 3.4, [
      [43 + Math.cos(a) * 19, 43 + Math.sin(a) * 19],
      [43 + Math.cos(a) * 25, 43 + Math.sin(a) * 25]
    ]);
  }
  for (let i = 0; i < 21; i++)
    line(g, i % 2 ? '#8CC079' : '#74AD66', 5, [
      [26 + i * 12.4, foot + 3],
      [30 + i * 12.4, foot - 7 - (i % 3) * 3]
    ]);
  // hand in hand
  line(g, '#EDBB94', 5, [
    [88, foot - 52],
    [111, foot - 40],
    [132, foot - 54]
  ]);
  crayonKid(g, 80, foot, 98, 'anna');
  crayonKid(g, 140, foot, 112, 'fenna');
  if (f) crayonUni(g, 219, foot, COATS[(f - 1) % COATS.length]);
  // the five hands along the foot
  HANDS.forEach((c, i) => {
    const x = 50 + i * 50,
      y = 178;
    ink(g, c, E(x, y, 7, 6));
    [-0.95, -0.4, 0.1, 0.6].forEach(a =>
      line(g, c, 3.6, [
        [x + Math.sin(a) * 5, y - Math.cos(a) * 4],
        [x + Math.sin(a) * 12, y - Math.cos(a) * 11]
      ])
    );
  });
}

/* ---------- out of the bag, out of the sand ---------- */
// three fat sausages on a string, hanging from the top one's end
function drawWorst(g) {
  g.save();
  g.translate(4, 8);
  const pts = [
    [48, 40, 0.24],
    [53, 88, -0.2],
    [48, 134, 0.22]
  ];
  line(g, '#8D4A3A', 4, [
    [40, 12],
    [44, 22]
  ]);
  for (const [x, y, a] of pts) {
    const dx = Math.sin(a) * 18,
      dy = Math.cos(a) * 17;
    piece(g, '#C9604E', C(x - dx, y - dy, x + dx, y + dy, 13.5));
    ink(g, '#E08A74', C(x - dx - 5, y - dy, x + dx - 5, y + dy, 3.4));
  }
  piece(g, '#8D4A3A', U(E(53, 64, 4.5, 4), E(50, 111, 4.5, 4)), 0.4);
  g.restore();
}
function drawBot(g) {
  const c = '#F7F0DE';
  piece(
    g,
    c,
    U(C(38, 40, 112, 40, 10.5), E(30, 28, 15, 13), E(30, 51, 15, 13), E(120, 28, 15, 13), E(120, 51, 15, 13))
  );
  ink(g, '#DDD0B4', C(44, 45, 106, 45, 2.6));
}
// a blue teapot with a dent and a white flower: 0 upright, 1 tipped, sand running out of its spout
function drawTheepot(g, f) {
  const c = '#6FA3C8',
    c2 = '#5686AC';
  g.save();
  g.translate(84, 74);
  g.rotate(f ? 0.6 : 0);
  g.translate(-84, -74);
  piece(g, c2, U(C(34, 58, 22, 74, 5), C(22, 74, 36, 94, 5)));
  piece(g, c2, U(C(118, 86, 138, 74, 8, 6), C(138, 74, 146, 54, 6, 5)));
  piece(g, c, E(80, 80, 45, 36));
  piece(g, c2, E(80, 48, 24, 7), 0.5);
  piece(g, c, E(80, 38, 7, 6), 0.6);
  for (let i = 0; i < 5; i++) ink(g, WHITE, E(78 + Math.cos(i * 1.257) * 8, 82 + Math.sin(i * 1.257) * 8, 6, 6));
  ink(g, GOLD, E(78, 82, 4.6, 4.6));
  g.restore();
}
// the mole: a dark velvety lump with a pink nose and two big pink hands. 0 its eyes screwed up, 1 wide awake: oh!, 2 dives (its back)
function drawMol(g, f) {
  const c = '#6B5B6E',
    c2 = '#574A5B',
    pink = '#EFA3B4';
  if (f === 2) {
    piece(g, pink, U(E(48, 34, 9, 6, -0.5), E(92, 34, 9, 6, 0.5)));
    piece(g, c, U(E(70, 78, 38, 40), C(70, 40, 70, 60, 7)));
    piece(g, c2, C(70, 40, 74, 22, 5), 0.5);
    return;
  }
  piece(g, c, U(E(70, 84, 38, 34), E(74, 54, 34, 32)));
  piece(g, c2, E(70, 98, 24, 16), 0.4);
  piece(g, pink, E(86, 62, 11, 8.5), 0.6);
  if (f) {
    for (const x of [62, 96]) {
      ink(g, WHITE, E(x, 44, 9.5, 10.5));
      ink(g, DARK, E(x + 1, 45, 4, 4.8));
    }
    ink(g, DARK, E(84, 77, 4.6, 5.4));
  } else {
    for (const x of [62, 96])
      line(g, DARK, 2.6, [
        [x - 6, 45],
        [x, 48],
        [x + 6, 45]
      ]);
    line(g, DARK, 2.4, [
      [78, 74],
      [84, 77],
      [90, 74]
    ]);
  }
  for (const s of [-1, 1]) {
    const x = 70 + s * 36,
      y = f ? 62 : 88;
    piece(
      g,
      pink,
      U(E(x, y, 11, 10), ...[-0.7, 0, 0.7].map(a => C(x, y, x + Math.sin(a) * 15, y - Math.cos(a) * 15, 3.4)))
    );
  }
}
// the boy's bucket, big enough to go right over his head: 0 stands on the sand, its handle down; 1 upside down over his head,
// the handle fallen against its side; 2 upside down on the sand, the handle fallen against its side
function drawEmmer(g, f) {
  const c = '#5FA9A0',
    c2 = '#478B83',
    rim = '#7FC4BA';
  if (!f) {
    piece(g, c2, E(70, 26, 55, 10));
    piece(
      g,
      c,
      P([
        [14, 26],
        [126, 26],
        [116, 130],
        [24, 130]
      ])
    );
    piece(g, rim, C(15, 27, 125, 27, 6), 0.6);
    piece(g, GOLD, U(C(17, 34, 36, 70, 3.6), C(36, 70, 104, 70, 3.6), C(104, 70, 123, 34, 3.6)), 0.7);
    return;
  }
  if (f === 2) {
    // (drawn standing on its foot: the figure itself is turned over, sandkids.js setPail)
    piece(
      g,
      c,
      P([
        [14, 28],
        [126, 28],
        [116, 130],
        [24, 130]
      ])
    );
    piece(g, rim, C(15, 27, 125, 27, 6), 0.6);
    piece(g, c2, C(27, 129, 113, 129, 4.5), 0.5);
    piece(g, GOLD, U(C(17, 22, 36, 56, 3.6), C(36, 56, 104, 56, 3.6), C(104, 56, 123, 22, 3.6)), 0.7);
    return;
  }
  piece(
    g,
    c,
    P([
      [24, 10],
      [116, 10],
      [126, 112],
      [14, 112]
    ])
  );
  piece(g, rim, C(15, 112, 125, 112, 6), 0.6);
  piece(g, c2, C(27, 11, 113, 11, 4.5), 0.5);
  // (its handle fallen against it: under his chin it hid his arms)
  piece(g, GOLD, U(C(17, 105, 36, 74, 3.6), C(36, 74, 104, 74, 3.6), C(104, 74, 123, 105, 3.6)), 0.7);
}
// what comes out of it: 0 a fine tower, the bucket's own shape, 1 a crack and its top slides, 2 half down, 3 a heap
function drawToren(g, f) {
  const c = '#D8BB82', // (damp, from down below: darker than the sand it stands on)
    c2 = '#B99A60',
    c3 = '#E6CF9C';
  const body = [
    [
      [27, 30],
      [113, 30],
      [123, 131],
      [17, 131]
    ],
    [
      [40, 40],
      [118, 26],
      [126, 131],
      [15, 131]
    ],
    [
      [44, 82],
      [92, 64],
      [132, 131],
      [10, 131]
    ]
  ][f];
  if (!body) {
    piece(g, c, U(E(70, 122, 60, 12), E(62, 112, 38, 18), E(96, 118, 26, 12)));
    ink(g, c2, U(E(50, 120, 9, 3), E(88, 116, 12, 3.4)));
    return;
  }
  if (f) piece(g, c, U(E(26, 126, 20, 9), E(116, 125, 20, 10)));
  piece(g, c, P(body));
  if (f < 2) piece(g, c3, f ? C(42, 41, 116, 28, 4.5) : C(30, 31, 110, 31, 4.5), 0.5);
  ink(g, c2, U(E(48, 104, 6, 2.6), E(92, 88, 7, 2.8), E(72, 118, 5, 2.4)));
  if (f)
    line(g, '#A98C55', 3, [
      [84, f === 1 ? 34 : 72],
      [72, 84],
      [84, 100],
      [70, 128]
    ]);
}
// a hole in the sand, seen a little from above: a dark mouth with a rim of dug-up sand behind it (its front rim is a card of its own)
function drawZandrand(g) {
  const c = '#E6CF9C';
  piece(g, c, U(E(40, 34, 28, 14), E(84, 30, 34, 17), E(130, 33, 30, 15), E(166, 38, 20, 10)));
  ink(g, '#D3B881', U(E(58, 38, 12, 4), E(108, 36, 16, 5), E(146, 41, 9, 3.4)));
}

export const PLEIN = {
  feestbrief: {
    w: 140,
    h: 126,
    draw: drawFeestbrief,
    frames: 2,
    size: 0.42,
    still: true,
    thing: true,
    does: ['shut', 'open']
  },
  tekening: {
    w: 300,
    h: 210,
    draw: drawTekening,
    frames: COATS.length + 1,
    size: 0.6,
    still: true,
    thing: true,
    does: ['an open spot', ...COATS.map((_, i) => 'unicorn, coat ' + i)]
  },
  worst: { w: 104, h: 180, draw: drawWorst, frames: 1, size: 0.5, still: true, thing: true, does: ['sausages'] },
  bot: { w: 150, h: 80, draw: drawBot, frames: 1, size: 0.2, still: true, thing: true, does: ['bone'] },
  theepot: {
    w: 170,
    h: 146,
    draw: drawTheepot,
    frames: 2,
    size: 0.42,
    still: true,
    thing: true,
    does: ['stands', 'tipped']
  },
  mol: {
    w: 140,
    h: 130,
    draw: drawMol,
    frames: 3,
    size: 0.42,
    still: true,
    thing: true,
    does: ['screwed up', 'oh!', 'dives']
  },
  emmer: {
    w: 140,
    h: 140,
    draw: drawEmmer,
    frames: 3,
    size: 0.58,
    still: true,
    thing: true,
    does: ['on the sand', 'on his head', 'turned over on the sand']
  },
  zandtoren: {
    w: 140,
    h: 140,
    draw: drawToren,
    frames: 4,
    size: 0.56,
    still: true,
    thing: true,
    does: ['stands', 'cracks', 'slumps', 'a heap']
  },
  zandrand: {
    w: 200,
    h: 62,
    draw: drawZandrand,
    frames: 1,
    size: 0.17,
    still: true,
    thing: true,
    does: ['dug-up sand']
  }
};
