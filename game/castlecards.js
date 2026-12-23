// Paper cards of what the castle island's characters use in their jokes (castle-jokes.js, docs/characters-plan.md, section 4), by the
// rules of docs/STYLE.md. The sheet is castlecards.html.
import { E, S, C, U, P, piece, ink, line } from './cut.js';
import { ANIMALS } from './animals.js';

const LEAF = '#7fa865',
  LEAF2 = '#6b9355',
  LIGHT = '#98bd7a',
  ROSE = '#f4a6c4',
  ROSE2 = '#e27fa6',
  POT = '#d9906a',
  POT2 = '#c67b58',
  WOOD = '#8d6a48',
  GOLD = '#f2c65c';

/* ---------------- the rose keeper's own bush, in its pot: wild, a ball, a heart, a unicorn, one leaf, growing back ---------------- */
const bud = (g, x, y, r = 8) => {
  piece(g, ROSE, E(x, y, r, r), 0.5);
  ink(g, ROSE2, E(x + r * 0.1, y + r * 0.1, r * 0.45, r * 0.45));
};
/** little cut leaves printed on the green */
const flecks = (g, pts) => {
  for (const [x, y, a] of pts) ink(g, LIGHT, E(x, y, 7, 3.4, a));
};
function drawStruik(g, f) {
  const X = 130;
  // the stem, and with one leaf left the bare twigs
  if (f === 4) {
    piece(g, WOOD, U(C(X, 216, X - 2, 120, 5), C(X, 172, X - 34, 138, 3.6), C(X, 158, X + 36, 120, 3.6)), 0.6);
    piece(g, WOOD, C(X - 2, 122, X + 8, 88, 3.2), 0.5);
    piece(
      g,
      LEAF,
      S([
        [X + 7, 92],
        [X + 14, 66],
        [X + 38, 54],
        [X + 34, 80]
      ]),
      0.7
    );
    line(g, LEAF2, 2.2, [
      [X + 11, 88],
      [X + 32, 62]
    ]);
  } else if (f !== 3) piece(g, WOOD, C(X, 216, X, 160, 6), 0.6);
  // the pot
  const pot = () => {
    piece(
      g,
      POT,
      P([
        [X - 38, 214],
        [X + 38, 214],
        [X + 29, 260],
        [X - 29, 260]
      ])
    );
    piece(
      g,
      POT2,
      P([
        [X - 45, 204],
        [X + 45, 204],
        [X + 43, 219],
        [X - 43, 219]
      ]),
      0.7
    );
  };
  if (f !== 3) pot();
  if (f === 0) {
    // grown wild: sprigs out on all sides
    for (const [x, y, x1, y1] of [
      [70, 110, 40, 84],
      [92, 64, 74, 30],
      [160, 62, 182, 26],
      [190, 118, 224, 100],
      [76, 160, 44, 170],
      [184, 158, 216, 172]
    ]) {
      piece(g, LEAF2, C(x, y, x1, y1, 4), 0.6);
      const q = Math.atan2(y1 - y, x1 - x),
        [mx, my] = [x + (x1 - x) * 0.62, y + (y1 - y) * 0.62];
      piece(g, LEAF, U(E(x1, y1, 15, 7.5, q), E(mx, my, 13, 6.5, q + 0.9), E(mx, my, 13, 6.5, q - 0.9)), 0.6);
    }
    piece(
      g,
      LEAF,
      U(
        E(98, 92, 40, 38),
        E(152, 84, 42, 40),
        E(178, 126, 38, 36),
        E(84, 136, 38, 36),
        E(132, 144, 50, 40),
        E(130, 110, 46, 46)
      )
    );
    flecks(g, [
      [88, 84, 0.5],
      [120, 70, -0.6],
      [158, 66, 0.4],
      [186, 118, -0.5],
      [74, 138, -0.4],
      [108, 158, 0.5],
      [152, 160, -0.3],
      [136, 116, 0.6]
    ]);
    for (const [x, y] of [
      [102, 104],
      [150, 92],
      [174, 144],
      [122, 140],
      [80, 116]
    ])
      bud(g, x, y, 9);
  } else if (f === 1) {
    piece(g, LEAF, E(X, 112, 68, 68));
    flecks(g, [
      [96, 84, 0.6],
      [130, 64, 0.1],
      [164, 86, -0.6],
      [84, 122, 0.9],
      [176, 124, -0.9],
      [106, 150, -0.5],
      [154, 152, 0.5]
    ]);
    for (const [x, y] of [
      [108, 100],
      [150, 104],
      [128, 134]
    ])
      bud(g, x, y, 9);
  } else if (f === 2) {
    piece(
      g,
      LEAF,
      S([
        [130, 184],
        [92, 146],
        [58, 106],
        [58, 66],
        [88, 44],
        [118, 54],
        [130, 74],
        [142, 54],
        [172, 44],
        [202, 66],
        [202, 106],
        [168, 146]
      ])
    );
    flecks(g, [
      [84, 70, -0.5],
      [172, 68, 0.5],
      [78, 104, 0.7],
      [184, 102, -0.7],
      [108, 140, 0.7],
      [154, 138, -0.7],
      [130, 98, 0]
    ]);
    for (const [x, y] of [
      [102, 92],
      [158, 92],
      [130, 124]
    ])
      bud(g, x, y, 9);
  } else if (f === 3) {
    // a unicorn, standing on the rim: far legs, tail, body, near legs, neck and head, a golden twig for a horn, roses for a mane
    piece(g, LEAF2, C(104, 160, 102, 204, 9), 0.6);
    piece(g, LEAF2, C(158, 158, 160, 204, 9), 0.6);
    pot();
    piece(
      g,
      LEAF2,
      S([
        [84, 124],
        [54, 116],
        [36, 142],
        [40, 178],
        [58, 172],
        [62, 148],
        [86, 146]
      ])
    );
    piece(
      g,
      GOLD,
      P([
        [184, 46],
        [198, 50],
        [211, 16]
      ]),
      0.6
    );
    piece(
      g,
      LEAF,
      S([
        [160, 48],
        [160, 24],
        [176, 40]
      ]),
      0.6
    );
    piece(
      g,
      LEAF,
      U(
        E(124, 138, 52, 32),
        C(156, 128, 174, 72, 24, 20),
        E(184, 68, 27, 23),
        E(208, 78, 19, 15),
        C(90, 156, 86, 200, 11),
        C(144, 158, 146, 200, 11)
      )
    );
    flecks(g, [
      [108, 126, 0.3],
      [138, 144, -0.4],
      [160, 104, 1.1],
      [92, 146, 0.4],
      [120, 156, 0]
    ]);
    for (const [x, y] of [
      [160, 52],
      [146, 72],
      [140, 94],
      [130, 112]
    ])
      bud(g, x, y, 11);
    ink(g, '#33262E', E(190, 64, 4.4, 5.4));
    ink(g, '#fff', E(191.6, 62, 1.5, 1.8));
    ink(g, '#4f7040', E(218, 77, 2.2, 2.6));
  } else if (f === 5) {
    piece(g, LEAF, U(E(112, 150, 26, 24), E(148, 146, 28, 26), E(130, 124, 26, 24)));
    flecks(g, [
      [112, 146, 0.4],
      [148, 140, -0.4],
      [130, 122, 0.2]
    ]);
    bud(g, 132, 144, 8);
  }
}

/* ---------------- the owl of the castle's window, in its nightcap: asleep, awake, cross, one eye open ---------------- */
function drawSlaapuil(g, f) {
  g.save();
  g.translate(0, 34);
  ANIMALS.uil.draw(g, [1, 0, 2, 1][f]);
  g.restore();
  const y = [39, 34, 31, 39][f];
  // the cap: over both ears, its tip hanging to the side with a pompon
  piece(
    g,
    '#8fb4d8',
    S([
      [38, y + 14],
      [42, y - 10],
      [66, y - 26],
      [96, y - 24],
      [124, y - 8],
      [140, y + 20],
      [130, y + 26],
      [112, y + 8],
      [116, y + 16],
      [78, y + 22]
    ])
  );
  for (const x of [58, 78, 98]) ink(g, '#f6e7a8', E(x, y - 6 + (x === 78 ? -6 : 0), 3.6, 3.6));
  piece(g, '#fcf8f1', C(42, y + 14, 114, y + 14, 6.5), 0.6);
  piece(g, '#fcf8f1', E(136, y + 28, 9, 9), 0.7);
}

/* ---------------- the miller's flour sack by the mill: its far rim, and its front (the mouse goes in between) ---------------- */
const SAK = '#e6d3ae',
  SAK2 = '#cfb88c';
function drawZakrand(g) {
  piece(g, SAK2, E(70, 34, 46, 18));
  piece(g, '#fffaf0', E(70, 38, 38, 12), 0.5);
}
function drawZak(g) {
  piece(
    g,
    SAK,
    S([
      [26, 40],
      [48, 50],
      [92, 50],
      [114, 40],
      [126, 82],
      [124, 126],
      [98, 136],
      [42, 136],
      [16, 126],
      [14, 82]
    ])
  );
  // the rim rolled over, a patch, an ear of wheat
  piece(g, SAK2, C(26, 42, 114, 42, 7), 0.5);
  piece(g, '#fffaf0', U(E(44, 42, 13, 6), E(84, 44, 17, 6)), 0.5);
  line(g, '#b98a5a', 3, [
    [70, 122],
    [70, 74]
  ]);
  for (const [y, s] of [
    [78, 1],
    [78, -1],
    [90, 1],
    [90, -1],
    [102, 1],
    [102, -1]
  ])
    ink(g, '#d9a445', E(70 + s * 8, y, 7, 4, -s * 0.7));
  ink(g, '#d9a445', E(70, 66, 4, 8));
}
/* ---------------- what the white mouse sees in the window: a ghost with two eyes ---------------- */
function drawSpook(g, f) {
  piece(g, '#eef3f4', U(E(60, 62, 28, 24), E(36, 40, 15, 15), E(84, 40, 15, 15)), 0.4);
  if (f === 1) for (const s of [-1, 1]) ink(g, '#4a3f48', E(60 + s * 11, 62, 6, 1.6));
  else for (const s of [-1, 1]) ink(g, '#4a3f48', E(60 + s * 11, 60, f ? 7 : 4.6, f ? 8.5 : 5.4));
  if (f === 2) ink(g, '#4a3f48', E(60, 77, 5, 6.5));
}

export const CASTLECARDS = {
  zakrand: { w: 140, h: 60, draw: drawZakrand, frames: 1, size: 0.24, does: ['the far rim'] },
  zak: { w: 140, h: 146, draw: drawZak, frames: 1, size: 0.56, does: ['stands'] },
  spookmuis: {
    w: 120,
    h: 96,
    draw: drawSpook,
    frames: 3,
    size: 0.27,
    does: ['two eyes', 'blink', 'just as frightened']
  },
  slaapuil: {
    w: 156,
    h: 172,
    draw: drawSlaapuil,
    frames: 4,
    size: 0.85,
    does: ['asleep', 'awake', 'cross', 'asleep again']
  },
  struik: {
    w: 260,
    h: 270,
    draw: drawStruik,
    frames: 6,
    size: 1.5,
    does: ['wild', 'a ball', 'a heart', 'a unicorn', 'one leaf', 'growing back']
  }
};
