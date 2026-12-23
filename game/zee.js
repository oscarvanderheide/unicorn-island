// The people of the submarine islet and the deep sea (set-duikboot.js, set-diepzee.js): the walrus captain, the shy octopus
// in the wreck, the anglerfish, the whale, the jellyfish, the sea stars and a little striped fish. Drawn by STYLE.md: few
// clean pieces, dot eyes, friendly (the walrus's tusks are short and blunt, the anglerfish smiles and has no teeth).
// On the sheet: zee.html.
import { E, S, C, U, P, piece, ink, line, eye } from './cut.js';

/** a drawing moved by (dx, dy) on its canvas: room for its backing card */
const pad = (draw, dx, dy) => (g, f) => {
  g.save();
  g.translate(dx, dy);
  draw(g, f);
  g.restore();
};
const NAVY = '#3F5C8C',
  CAP = '#2E2A3A',
  GOLD = '#E6B748',
  CHEEK = 'rgba(240,120,150,.4)';

/* ---------------- the walrus captain: round, brown-pink, a navy captain's cap ---------------- */
// 0 sits, 1 tips his cap (it rises off his head in his flipper), 2 a flipper forward (spinning the hatch wheel; pointing)
function drawWalrus(g, f) {
  const c = '#C9997E',
    c2 = '#B07F66',
    pale = '#EACFB8',
    G = 184;
  // the tail flippers behind, on the ground
  piece(g, c2, U(E(34, G - 6, 26, 7, -0.15), E(30, G - 16, 20, 6, -0.5)));
  // the far flipper
  // (3 and 4: he drums on his belly, one flipper down, the other up; 5: both flippers out, done)
  if (f === 3) piece(g, c2, C(150, 124, 190, 84, 10, 8));
  else if (f === 5) piece(g, c2, C(150, 126, 200, 112, 10, 8));
  else if (f !== 4) piece(g, c2, f === 2 ? C(150, 128, 196, 116, 10, 8) : C(126, 136, 116, G - 6, 11, 8));
  // the body and the head, one piece
  piece(
    g,
    c,
    U(
      S([
        [30, G - 2],
        [30, 134],
        [56, 98],
        [96, 76],
        [134, 74],
        [160, 96],
        [168, 138],
        [158, G - 2]
      ]),
      E(140, 82, 38, 34)
    )
  );
  ink(g, c2, E(108, 156, 40, 22));
  // the near flipper (on the ground; up to his cap; forward to the wheel)
  if (f === 1) piece(g, c, C(150, 132, 128, 58, 12, 9));
  else if (f === 3 || f === 4) {
    // his round belly, and the flipper that lands on it
    piece(g, pale, E(134, 150, 32, 27), 0.4);
    if (f === 3) piece(g, c, U(C(112, 122, 122, 146, 12, 9), E(134, 150, 17, 8, 0.3)));
    else {
      piece(g, c2, U(C(166, 126, 162, 144, 10, 8), E(154, 150, 15, 7, -0.3)));
      piece(g, c, C(112, 124, 84, 88, 12, 9));
    }
  } else if (f === 5) {
    piece(g, pale, E(134, 150, 32, 27), 0.4);
    piece(g, c, C(112, 126, 76, 104, 12, 9));
  } else if (f === 2) piece(g, c, C(146, 132, 190, 124, 12, 9));
  else piece(g, c, U(C(140, 128, 160, G - 8, 12, 9), E(170, G - 6, 17, 6)));
  // the whisker pads, the nose, the short blunt tusks
  piece(g, '#F2E8D8', U(C(160, 108, 163, 128, 4.2, 3.2), C(174, 106, 178, 124, 4.2, 3.2)), 0.5);
  piece(g, pale, U(E(166, 98, 15, 12), E(152, 102, 15, 12)), 0.6);
  for (const [x, y] of [
    [146, 98],
    [154, 104],
    [158, 96],
    [166, 102],
    [172, 96],
    [174, 104]
  ])
    ink(g, '#8f6a58', E(x, y, 1.6, 1.6));
  ink(g, '#4B3D3D', E(170, 88, 6, 4));
  // (drumming, his eyes shut with pleasure)
  if (f >= 3)
    line(g, '#33262E', 2.6, [
      [139, 71],
      [143, 67],
      [149, 67],
      [153, 71]
    ]);
  else eye(g, 146, 70, 5.2);
  ink(g, CHEEK, E(130, 90, 9, 6));
  // the cap: on his head, or lifted in his flipper
  const up = f === 1 ? -18 : 0,
    dx = f === 1 ? -10 : 0,
    tl = f === 1 ? -0.25 : 0;
  g.save();
  g.translate(140 + dx, 52 + up);
  g.rotate(tl);
  piece(
    g,
    NAVY,
    S([
      [-30, 8],
      [-26, -14],
      [4, -22],
      [28, -10],
      [26, 8]
    ])
  );
  piece(
    g,
    '#FCF8F1',
    P([
      [-29, 2],
      [27, 2],
      [26, 8],
      [-30, 8]
    ]),
    0.3
  );
  piece(g, CAP, E(28, 9, 17, 4.5, 0.08), 0.5);
  ink(g, GOLD, E(4, -6, 6, 5));
  ink(g, '#fff3c4', E(3, -7, 2.2, 2));
  g.restore();
}

/* ---------------- the shy octopus: big, soft, arms curled under it ---------------- */
// its colour changes at a tap: 0 pink, 1 mint, 2 apricot, 3 lilac; 4 waving all eight arms (pink, eyes happy)
const OCTO = [
  ['#E9A3B8', '#D9859E'],
  ['#9ED9CF', '#7FC0B6'],
  ['#F2B56B', '#DB9A50'],
  ['#BBA6EA', '#9F88D6'],
  ['#E9A3B8', '#D9859E']
];
function drawOcto(g, f) {
  const [c, c2] = OCTO[f],
    G = 196,
    wave = f === 4;
  // the far arms, then the head, then the near arms
  const arm = (x0, y0, x1, y1, x2, y2, r, col) => {
    piece(
      g,
      col,
      U(C(x0, y0, x1, y1, r, r * 0.8), C(x1, y1, x2, y2, r * 0.8, r * 0.45), E(x2, y2, r * 0.55, r * 0.55))
    );
  };
  if (wave) {
    for (const [x1, y1, x2, y2] of [
      [40, 92, 16, 52],
      [70, 70, 58, 26],
      [150, 70, 162, 26],
      [180, 92, 204, 52]
    ])
      arm(110 + (x1 - 110) * 0.3, 126, x1, y1, x2, y2, 11, c2);
  } else
    for (const [x1, y1, x2, y2] of [
      [52, 176, 30, 170],
      [90, 186, 74, 178],
      [134, 186, 152, 178],
      [170, 176, 192, 168]
    ])
      arm(110 + (x1 - 110) * 0.4, 140, x1, y1, x2, y2, 12, c2);
  piece(
    g,
    c,
    S([
      [56, 140],
      [52, 70],
      [82, 26],
      [138, 26],
      [168, 70],
      [164, 140],
      [110, 150]
    ])
  );
  ink(g, c2, U(E(90, 46, 7, 5), E(134, 56, 6, 4.5), E(118, 36, 4, 3)));
  if (wave) {
    for (const [x1, y1, x2, y2] of [
      [30, 132, 10, 110],
      [62, 150, 40, 168],
      [158, 150, 180, 168],
      [190, 132, 210, 110]
    ])
      arm(110 + (x1 - 110) * 0.3, 136, x1, y1, x2, y2, 12, c);
  } else
    for (const [x1, y1, x2, y2] of [
      [38, 160, 18, G - 10],
      [76, 176, 56, G - 6],
      [144, 176, 164, G - 6],
      [182, 160, 202, G - 10]
    ])
      arm(110 + (x1 - 110) * 0.45, 138, x1, y1, x2, y2, 13, c);
  // its suckers along the near arms, printed
  for (const [x, y] of [
    [60, 166],
    [90, 172],
    [130, 172],
    [160, 166]
  ])
    ink(g, 'rgba(255,255,255,.45)', U(E(x, y, 3, 2.4), E(x + (x < 110 ? -8 : 8), y + 6, 2.6, 2)));
  // the eyes: shy, looking down at the sand; waving, happy crescents
  if (wave) {
    line(g, '#33262e', 3.4, [
      [86, 104],
      [92, 98],
      [98, 104]
    ]);
    line(g, '#33262e', 3.4, [
      [122, 104],
      [128, 98],
      [134, 104]
    ]);
    ink(g, '#33262e', U(E(110, 122, 7, 5)));
  } else {
    eye(g, 92, 108, 6);
    eye(g, 128, 108, 6);
    line(g, '#33262e', 2.4, [
      [104, 124],
      [110, 127],
      [116, 124]
    ]);
  }
  ink(g, CHEEK, U(E(78, 120, 9, 6), E(142, 120, 9, 6)));
}

/* ---------------- the anglerfish: round, plum, a smile and no teeth, its little lamp on a stalk ---------------- */
// 0 and 1 swim (its tail one way and the other), 2 happy: mouth a round "o", fins up
function drawAngler(g, f) {
  const c = '#6B5A8C',
    c2 = '#57487A',
    tail = f === 1 ? -1 : 1;
  piece(
    g,
    c2,
    P([
      [52, 80],
      [16, 54 + 10 * tail],
      [22, 80 + 4 * tail],
      [16, 106 + 10 * tail]
    ])
  );
  piece(
    g,
    c2,
    P([
      [96, 44],
      [118, 26],
      [132, 46]
    ])
  );
  piece(g, c, E(110, 84, 56, 46));
  piece(
    g,
    c2,
    f === 2
      ? P([
          [104, 98],
          [86, 70],
          [96, 104]
        ])
      : P([
          [104, 100],
          [80, 118],
          [98, 108]
        ]),
    0.6
  );
  // the stalk and the lamp's bulb (the light itself is lit in the sea)
  piece(g, c2, C(132, 46, 152, 20, 3, 2.4));
  piece(g, c2, C(152, 20, 174, 22, 2.4, 2));
  piece(g, '#FFF3C4', E(178, 26, 9, 9));
  ink(g, '#FCF8F1', E(176, 23, 3.4, 3));
  ink(g, '#8A79B0', U(E(82, 70, 6, 4), E(98, 112, 5, 3.5), E(122, 118, 4, 3)));
  eye(g, 140, 72, 6.2);
  if (f === 2) ink(g, '#33262e', E(158, 98, 7, 8));
  else
    line(g, '#33262e', 3, [
      [146, 100],
      [156, 106],
      [166, 100]
    ]);
  ink(g, CHEEK, E(132, 92, 8, 6));
}

/* ---------------- the whale: long, blue-grey, a pale grooved throat ---------------- */
// 0 swims, 1 sings (its mouth a little open), 2 its tail up (a big stroke)
function drawWhale(g, f) {
  const c = '#7E9CC0',
    c2 = '#6A86AA',
    pale = '#DCE6EE',
    up = f === 2;
  // the fluke
  piece(
    g,
    c2,
    up
      ? U(C(70, 108, 26, 60, 15, 9), E(20, 46, 24, 9, -0.9), E(34, 40, 22, 8, -0.2))
      : U(C(70, 112, 28, 104, 15, 9), E(18, 92, 24, 9, -1.1), E(18, 118, 24, 9, 1.1))
  );
  // the body
  piece(
    g,
    c,
    S([
      [60, 116],
      [110, 78],
      [200, 56],
      [300, 58],
      [380, 78],
      [404, 110],
      [380, 140],
      [300, 156],
      [180, 150],
      [96, 134]
    ])
  );
  // the throat
  piece(
    g,
    pale,
    S([
      [230, 146],
      [300, 138],
      [372, 126],
      [396, 116],
      [380, 138],
      [300, 156],
      [240, 154]
    ]),
    0.5
  );
  for (const y of [132, 140, 148])
    line(g, '#c3d0dc', 1.6, [
      [250, y + 6],
      [330, y - 4],
      [380, y - 14]
    ]);
  // the flipper
  piece(g, c2, C(268, 124, 226, 152, 14, 9), 0.8);
  eye(g, 330, 98, 7);
  if (f === 1) ink(g, '#4B3D3D', E(388, 118, 12, 5, -0.25));
  else
    line(g, '#33262e', 3, [
      [360, 118],
      [380, 120],
      [398, 112]
    ]);
  ink(g, CHEEK, E(330, 118, 12, 7));
  // the blowhole
  ink(g, c2, E(300, 62, 8, 3));
}

/* ---------------- the jellyfish: a soft bell and wavy ribbons ---------------- */
// 0 open, 1 squeezed (a pulse that pushes it up)
function drawJelly(g, f) {
  const c = '#F2B8D4',
    c2 = '#D99BBE',
    sq = f === 1;
  for (const [x, ph] of [
    [44, 0],
    [60, 1],
    [76, 2]
  ]) {
    const pts = [],
      n = 8;
    for (let i = 0; i <= n; i++) pts.push([x + Math.sin(i * 1.1 + ph + (sq ? 1.5 : 0)) * 6, (sq ? 74 : 82) + i * 9]);
    const back = pts.map(([px, py]) => [px + 5, py]).reverse();
    piece(g, c2, P([...pts.map(([px, py]) => [px - 2, py]), ...back]), 0.5);
  }
  piece(
    g,
    c,
    sq
      ? S([
          [24, 80],
          [34, 34],
          [60, 20],
          [86, 34],
          [96, 80],
          [60, 72]
        ])
      : S([
          [16, 84],
          [26, 40],
          [60, 24],
          [94, 40],
          [104, 84],
          [60, 76]
        ])
  );
  ink(g, 'rgba(255,255,255,.4)', E(46, 46, 12, 8, -0.4));
  eye(g, 50, 60, 4);
  eye(g, 72, 60, 4);
  ink(g, CHEEK, U(E(42, 68, 6, 4), E(80, 68, 6, 4)));
}

/* ---------------- a sea star, standing on two of its arms ---------------- */
// 0 stands, 1 waves an arm. Its colour in the spec (three of them)
const starSpec = (c, c2) => ({
  w: 110,
  h: 110,
  frames: 2,
  size: 0.42,
  thing: true,
  does: ['stand', 'wave'],
  draw(g, f) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5 + (f === 1 && i === 2 ? -0.3 : 0),
        r = i % 2 ? 18 : 44;
      pts.push([55 + Math.cos(a) * r, 58 + Math.sin(a) * r]);
    }
    piece(g, c, S(pts));
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
      for (const k of [16, 28]) ink(g, c2, E(55 + Math.cos(a) * k, 58 + Math.sin(a) * k, 2.6, 2.6));
    }
    eye(g, 49, 54, 3.4);
    eye(g, 62, 54, 3.4);
    ink(g, CHEEK, U(E(44, 62, 4, 3), E(67, 62, 4, 3)));
  }
});

/* ---------------- a little striped fish (the sunlit school) ---------------- */
const fishSpec = (body, stripe) => ({
  w: 132,
  h: 90,
  frames: 1,
  size: 0.3,
  does: ['swim'],
  draw: pad(
    g => {
      piece(
        g,
        stripe,
        P([
          [30, 38],
          [6, 16],
          [12, 38],
          [6, 60]
        ])
      );
      piece(g, body, E(66, 38, 42, 24));
      ink(g, stripe, U(E(56, 38, 5, 22), E(80, 38, 4, 20)));
      piece(
        g,
        stripe,
        P([
          [58, 16],
          [74, 4],
          [80, 18]
        ]),
        0.5
      );
      eye(g, 92, 33, 4.2);
    },
    10,
    9
  )
});

/* ---------------- the treasure chest from the wreck: in it, the mermaid tail ----------------
   0 shut, 1 open (the lid up, gold glinting inside and the tail's lilac fin peeking over the rim) */
function drawChest(g, f) {
  const wood = '#9A6A45',
    dark = '#7A5236',
    G = 112;
  // the box
  piece(
    g,
    wood,
    P([
      [22, 56],
      [138, 56],
      [134, G],
      [26, G]
    ])
  );
  if (f === 1) {
    // the lid, tipped up and back; the inside dark, gold in it, and the fin
    piece(
      g,
      dark,
      S([
        [26, 58],
        [28, 18],
        [80, 6],
        [132, 18],
        [134, 58]
      ])
    );
    piece(
      g,
      '#5A3D2A',
      P([
        [30, 56],
        [130, 56],
        [128, 66],
        [32, 66]
      ]),
      0.4
    );
    piece(g, GOLD, U(E(48, 56, 12, 7), E(110, 56, 12, 7), E(78, 54, 9, 6)), 0.6);
    piece(
      g,
      '#BBA6EA',
      S([
        [72, 60],
        [60, 30],
        [72, 34],
        [82, 22],
        [92, 34],
        [102, 30],
        [90, 60]
      ])
    );
    line(g, '#9d88d2', 2, [
      [82, 54],
      [82, 32]
    ]);
  } else {
    // the lid, shut: a rounded top
    piece(
      g,
      dark,
      S([
        [20, 60],
        [22, 34],
        [80, 22],
        [138, 34],
        [140, 60]
      ])
    );
  }
  // gold bands and the lock
  ink(
    g,
    GOLD,
    P([
      [44, 56],
      [54, 56],
      [54, G],
      [44, G]
    ])
  );
  ink(
    g,
    GOLD,
    P([
      [106, 56],
      [116, 56],
      [116, G],
      [106, G]
    ])
  );
  piece(g, GOLD, U(E(80, 62, 10, 10)), 0.5);
  ink(g, dark, E(80, 64, 3, 4));
  ink(
    g,
    'rgba(255,255,255,.18)',
    P([
      [26, 70],
      [134, 70],
      [134, 74],
      [26, 74]
    ])
  );
}

export const SEA = {
  walrus: {
    w: 226,
    h: 204,
    draw: pad(drawWalrus, 4, 8),
    frames: 6,
    size: 1.25,
    does: ['sit', 'tip cap', 'flipper forward', 'drum', 'drum', 'done']
  },
  octopus: {
    w: 244,
    h: 214,
    draw: pad(drawOcto, 12, 2),
    frames: 5,
    size: 1.35,
    does: ['pink', 'mint', 'apricot', 'lilac', 'waves all eight']
  },
  angler: { w: 200, h: 150, draw: drawAngler, frames: 3, size: 0.85, does: ['swim', 'swim', 'happy'] },
  whale: { w: 444, h: 200, draw: pad(drawWhale, 14, 0), frames: 3, size: 2.6, does: ['swim', 'sing', 'tail up'] },
  jelly: { w: 120, h: 170, draw: drawJelly, frames: 2, size: 0.8, does: ['open', 'squeeze'] },
  starRed: starSpec('#E98F8F', '#F8DDE4'),
  starGold: starSpec('#E6B748', '#FFF3C4'),
  starLilac: starSpec('#BBA6EA', '#EEE6FA'),
  fishA: fishSpec('#F2D86B', '#E2803E'),
  fishB: fishSpec('#9ED9CF', '#5F86B0'),
  chest: { w: 160, h: 124, draw: pad(drawChest, 0, 2), frames: 2, size: 0.6, thing: true, does: ['shut', 'open'] }
};
