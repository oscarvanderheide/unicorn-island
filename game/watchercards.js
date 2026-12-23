// The birdwatcher's drawings (watcher.js: behind his heap on every island; things.js: fallen out of a tree). One man, put
// together from what he does with his legs, arms, eyes and mouth, so that every pose is cut from the same paper.
// An arm that reaches out of his body is a piece() of its own: as a line() only its hand was on the white card, and the
// hand floated beside him (Oscar, 2026-12-23: "missing part of his arms").
import { E, S, C, U, P, piece, ink, line, eye } from './cut.js';

const DARK = '#33262E';
export const COAT = {
  coat: '#7FA676',
  coat2: '#5F8A5E',
  skin: '#F2C8A8',
  hat: '#B8925E',
  shorts: '#C9A36E',
  boots: '#6B4B33',
  glass: '#33262E',
  lens: '#8FB8C8'
};
/** straight sides, corners rounded by r */
const round = (pts, r) =>
  S(
    pts.flatMap((p, i) => {
      const n = pts.length,
        to = q => {
          const dx = q[0] - p[0],
            dy = q[1] - p[1],
            l = Math.hypot(dx, dy) || 1,
            k = Math.min(r, l / 2) / l;
          return [p[0] + dx * k, p[1] + dy * k];
        };
      return [to(pts[(i + n - 1) % n]), p, to(pts[(i + 1) % n])];
    })
  );
const box = (x0, y0, x1, y1, r) =>
  round(
    [
      [x0, y0],
      [x1, y0],
      [x1, y1],
      [x0, y1]
    ],
    r
  );

/** an arm along `pts` (shoulder, elbow, hand): a sleeve and a hand at the end of it */
function arm(g, k, pts) {
  const [hx, hy] = pts[pts.length - 1],
    [px, py] = pts[pts.length - 2],
    l = Math.hypot(hx - px, hy - py) || 1;
  piece(g, k.skin, E(hx + ((hx - px) / l) * 5, hy + ((hy - py) / l) * 5, 8.5, 8.5));
  piece(g, k.coat2, U(...pts.slice(1).map((q, i) => C(...pts[i], ...q, 7))));
}
// where his arms go: [left, right], from the shoulder; `over`: in front of his face
export const ARMS = {
  down: [
    [
      [46, 106],
      [34, 138]
    ],
    [
      [94, 106],
      [106, 138]
    ]
  ],
  up: [
    [
      [46, 106],
      [24, 64]
    ],
    [
      [94, 106],
      [116, 64]
    ]
  ],
  wave: [
    [
      [46, 106],
      [36, 138]
    ],
    [
      [94, 106],
      [114, 92],
      [120, 66]
    ]
  ],
  // the binoculars held at his eyes, straight at us
  eyes: [
    [
      [46, 106],
      [34, 94],
      [44, 76]
    ],
    [
      [94, 106],
      [106, 94],
      [96, 76]
    ]
  ],
  // ... and to the right
  aside: [
    [
      [48, 108],
      [64, 104],
      [88, 84]
    ],
    [
      [94, 106],
      [112, 98],
      [110, 84]
    ]
  ],
  shrug: [
    [
      [46, 108],
      [28, 122],
      [12, 106]
    ],
    [
      [94, 108],
      [112, 122],
      [128, 106]
    ]
  ],
  hold: [
    [
      [46, 104],
      [22, 74],
      [26, 24]
    ],
    [
      [94, 104],
      [118, 74],
      [114, 24]
    ]
  ]
};
const down = (pts, dy) => pts.map(([x, y]) => [x, y + dy]);

/** his picture of what he is looking for: a unicorn, by his own hand. Its middle at (x, y), `w` wide */
export function unicornPicture(g, x, y, w) {
  g.save();
  g.translate(x, y);
  g.scale(w / 120, w / 120);
  piece(g, '#FBF5EA', box(-60, -45, 60, 45, 3));
  ink(g, '#A9D8E6', box(-54, -39, 54, 39, 3));
  // (big and plain, a head and a neck: at this size nothing else is seen)
  piece(g, '#F2A7C0', U(E(-22, -8, 14, 20, 0.3), E(-30, 14, 14, 20, 0.2), E(-6, -27, 13, 9, 0.2)), 0.4);
  piece(g, '#FFFDF8', U(C(-10, 34, 0, 0, 17, 15), E(8, -6, 20, 18, 0.1), E(28, 4, 15, 12, 0.15)), 0.4);
  piece(
    g,
    '#EDB637',
    P([
      [4, -20],
      [18, -20],
      [22, -44]
    ]),
    0.4
  );
  piece(
    g,
    '#FFFDF8',
    P([
      [-12, -16],
      [-1, -21],
      [-9, -34]
    ]),
    0.3
  );
  ink(g, DARK, E(13, -7, 3.6, 4.6));
  ink(g, 'rgba(240,120,150,.55)', E(31, 6, 7, 5));
  g.restore();
}

/** the man, on a field of 140 x 196, his boots at the foot of it.
 *  o: legs 'spread' | 'stand' | 'sit' | null, arms (ARMS, or his own points), eyes 'open' | 'dazed' | 'shut' | 'side',
 *  mouth 'smile' | 'o' | 'flat', glasses 'chest' | 'eyes' | 'aside' | null, hat, k (other colours) */
export function drawMan(g, o = {}) {
  const { legs = 'stand', arms = ARMS.down, eyes = 'open', mouth = 'smile', glasses = 'chest', hat = true } = o,
    k = { ...COAT, ...o.k },
    body = legs === 'sit' ? 118 : 96,
    dy = body - 96,
    hy = body - 26;
  if (legs === 'sit') {
    piece(
      g,
      k.shorts,
      round(
        [
          [44, 148],
          [96, 148],
          [104, 170],
          [40, 170]
        ],
        8
      )
    );
    piece(g, k.boots, E(112, 172, 12, 8));
    piece(g, k.boots, E(30, 172, 12, 8));
  } else if (legs) {
    const wide = legs === 'spread';
    for (const s of [-1, 1]) {
      piece(
        g,
        k.shorts,
        round(
          [
            [70 + s * 4, 140],
            [70 + s * 22, 140],
            [70 + s * (wide ? 30 : 22), 172],
            [70 + s * (wide ? 14 : 8), 172]
          ],
          6
        )
      );
      piece(g, k.boots, E(70 + s * (wide ? 24 : 15), 178, 11, 7));
    }
  }
  piece(
    g,
    k.coat,
    round(
      [
        [42, body],
        [98, body],
        [104, body + 50],
        [36, body + 50]
      ],
      16
    )
  );
  const inFront = o.over ?? (glasses === 'eyes' || glasses === 'aside'),
    draw = () => arms && arms.forEach(a => arm(g, k, down(a, dy)));
  if (!inFront) draw();
  if (glasses === 'chest') {
    piece(g, k.glass, box(56, body + 14, 84, body + 26, 4));
    ink(g, k.lens, E(62, body + 20, 4, 4));
    ink(g, k.lens, E(78, body + 20, 4, 4));
  }
  piece(g, k.skin, E(70, hy, 24, 24));
  if (eyes === 'shut')
    for (const x of [61, 79])
      line(g, DARK, 2.6, [
        [x - 5, hy + 1],
        [x, hy + 4],
        [x + 5, hy + 1]
      ]);
  else {
    const dx = eyes === 'side' ? 6 : 0;
    eye(g, 61 + dx, hy + 2, eyes === 'dazed' ? 2.6 : 3.6);
    eye(g, 79 + dx, hy + 2, eyes === 'dazed' ? 2.6 : 3.6);
  }
  for (const x of [54, 86]) ink(g, 'rgba(240,120,150,.4)', E(x, hy + 11, 5, 3.5));
  if (mouth === 'o') ink(g, DARK, E(70, hy + 14, 5, 6));
  else
    line(
      g,
      DARK,
      2.4,
      mouth === 'flat'
        ? [
            [63, hy + 15],
            [77, hy + 15]
          ]
        : [
            [63, hy + 13],
            [70, hy + 16],
            [77, hy + 13]
          ]
    );
  if (hat) piece(g, k.hat, U(E(70, hy - 16, 26, 7), E(70, hy - 22, 18, 12)));
  if (glasses === 'eyes') {
    piece(g, k.glass, box(48, hy - 8, 92, hy + 12, 6));
    ink(g, k.lens, E(59, hy + 2, 7, 7));
    ink(g, k.lens, E(81, hy + 2, 7, 7));
  } else if (glasses === 'aside') {
    piece(g, k.glass, U(box(74, hy - 6, 102, hy + 10, 4), box(98, hy - 10, 122, hy + 14, 5)));
    piece(g, k.lens, E(121, hy + 2, 4, 10), 0.4);
  }
  if (inFront) draw();
}

/* ---- behind his heap: a wider and taller field, with room over his head for his picture ---- */
const PAD_X = 30,
  PAD_Y = 100;
/** a fir of three layers with a face in it: his costume for the wood. `legsOut`: his boots under it */
function fir(g, face) {
  for (const s of [-1, 1]) piece(g, COAT.boots, E(70 + s * 15, 178, 12, 8));
  piece(g, '#7A4A32', box(56, 150, 84, 176, 4));
  for (const [y, w, h, c] of [
    [164, 66, 78, '#41663F'],
    [108, 54, 78, '#4B7447'],
    [40, 40, 72, '#577F50']
  ])
    piece(
      g,
      c,
      P([
        [70 - w, y],
        [70, y - h],
        [70 + w, y],
        [70 + w * 0.6, y - 7],
        [70 + w * 0.3, y + 3],
        [70, y - 6],
        [70 - w * 0.3, y + 3],
        [70 - w * 0.6, y - 7]
      ])
    );
  piece(g, COAT.skin, E(70, 72, 25, 23), 0.5);
  features(g, 70, 70, face);
}
/** eyes and a mouth on their own, for a face that looks out of something */
function features(g, x, y, { eyes = 'open', mouth = 'smile' }) {
  if (eyes === 'shut')
    for (const e of [-9, 9])
      line(g, DARK, 2.6, [
        [x + e - 5, y + 1],
        [x + e, y + 4],
        [x + e + 5, y + 1]
      ]);
  else for (const e of [-9, 9]) eye(g, x + e + (eyes === 'side' ? 6 : 0), y + 2, 4);
  if (mouth === 'o') ink(g, DARK, E(x, y + 14, 5, 6));
  else if (mouth !== 'none')
    line(g, DARK, 2.4, [
      [x - 7, y + 12],
      [x, y + (mouth === 'flat' ? 12 : 15)],
      [x + 7, y + 12]
    ]);
}
/** out of the costume: long red underwear with white stripes, and a few twigs left on his head */
const UNDER = { coat: '#D9685E', coat2: '#D9685E', shorts: '#D9685E' };
function bare(g, o) {
  drawMan(g, { glasses: null, hat: false, k: UNDER, over: true, ...o });
  for (const y of [112, 124, 136])
    line(g, '#FBF5EA', 4, [
      [44, y],
      [96, y]
    ]);
  for (const [x, y, r] of [
    [58, 46, -0.5],
    [71, 41, 0],
    [84, 46, 0.5]
  ])
    piece(g, '#5C8D55', E(x, y, 5, 12, r), 0.5);
}
/** a cob of corn tied on his hat for a horn; `eaten`: only the cob is left */
function cob(g, eaten) {
  piece(g, eaten ? '#E9DDB8' : '#F2C230', C(70, 24, 70, -26, eaten ? 7 : 12, eaten ? 5 : 6));
  if (!eaten)
    for (let i = 0; i < 6; i++)
      line(g, '#D79B1E', 2, [
        [60 + i, 20 - i * 8],
        [80 - i, 16 - i * 8]
      ]);
  piece(g, '#7FAA5A', U(E(58, 26, 7, 15, -0.5), E(82, 26, 7, 15, 0.5)));
  // (the string under his chin)
  line(g, '#C9445A', 3, [
    [46, 62],
    [56, 88],
    [70, 94],
    [84, 88],
    [94, 62]
  ]);
}
/** no hat: three hairs on a round head */
const HAIRS = [-8, 0, 8];
function bald(g, o) {
  drawMan(g, { hat: false, ...o });
  for (const x of HAIRS) piece(g, '#8A5E3A', C(70 + x * 0.6, 48, 70 + x * 1.5, 36, 2.6), 0.3);
}
/** cheeks full of candy floss, a pink ring round his mouth */
function full(g, o) {
  drawMan(g, o);
  piece(g, '#F2B79C', U(E(48, 80, 13, 12), E(92, 80, 13, 12)), 0.4);
  ink(g, 'rgba(244,130,170,.75)', E(70, 84, 11, 7));
  ink(g, DARK, E(70, 84, 4, 2.6));
}
/** a great round lollipop on a thin stick, its middle at (x, y) */
function lolly(g, x, y, r) {
  piece(g, '#FBF5EA', C(x, y, x, 180, 4));
  piece(g, '#F2779F', E(x, y, r, r));
  for (let i = 0; i < 3; i++) ink(g, i % 2 ? '#F2779F' : '#FBF5EA', E(x, y, r * (0.75 - i * 0.24), r * (0.75 - i * 0.24)));
}
/** all of stone: the statue of a great explorer */
const STONE = {
  coat: '#C3C8CE',
  coat2: '#AEB4BC',
  skin: '#D6DADF',
  hat: '#AEB4BC',
  shorts: '#B7BDC4',
  boots: '#9AA1AA',
  glass: '#87909B',
  lens: '#CFCBC0'
};
const stone = o => ({ k: STONE, eyes: 'shut', mouth: 'flat', ...o });
const HERO = [
    [
      [46, 106],
      [26, 124],
      [42, 138]
    ],
    [
      [94, 104],
      [128, 82]
    ]
  ],
  NOSE = [
    HERO[0],
    [
      [94, 106],
      [114, 112],
      [82, 82]
    ]
  ],
  DANCE = [
    [
      [46, 104],
      [22, 70],
      [54, 24]
    ],
    [
      [94, 104],
      [118, 70],
      [86, 24]
    ]
  ],
  STRONG = [
    [
      [46, 106],
      [16, 104],
      [22, 68]
    ],
    [
      [94, 106],
      [124, 104],
      [118, 68]
    ]
  ],
  SIPS = [
    [
      [46, 106],
      [30, 118],
      [48, 92]
    ],
    [
      [94, 106],
      [110, 118],
      [92, 92]
    ]
  ],
  PAT = [
    [
      [46, 106],
      [26, 80],
      [46, 48]
    ],
    [
      [94, 106],
      [114, 80],
      [94, 48]
    ]
  ],
  HUG = [
    [
      [46, 108],
      [48, 128],
      [66, 122]
    ],
    [
      [94, 108],
      [92, 128],
      [76, 122]
    ]
  ];
/** a man of snow: three balls, sticks, coals, and a carrot. `nose` */
function snowman(g, { nose = true, ...face }) {
  piece(g, '#8A6242', U(C(40, 112, 8, 84, 4, 3), C(18, 93, 8, 104, 3, 2)));
  piece(g, '#8A6242', U(C(100, 112, 132, 84, 4, 3), C(122, 93, 132, 104, 3, 2)));
  piece(g, '#F4F6F8', E(70, 150, 50, 38));
  piece(g, '#FCFCFA', E(70, 108, 38, 32));
  piece(g, '#FCFCFA', E(70, 66, 29, 27));
  for (const y of [100, 116, 140]) ink(g, DARK, E(70, y, 4, 4));
  piece(g, '#D9685E', U(E(70, 88, 28, 7), C(88, 90, 94, 116, 7)), 0.6);
  features(g, 70, 60, { mouth: 'none', ...face });
  if (face.mouth !== 'o')
    for (const [x, y] of [
      [58, 80],
      [66, 83],
      [74, 83],
      [82, 80]
    ])
      ink(g, DARK, E(x, y, 2.2, 2.2));
  piece(g, COAT.hat, U(E(70, 42, 28, 7), E(70, 35, 19, 13)));
  if (nose)
    piece(
      g,
      '#EE8A35',
      P([
        [68, 64],
        [68, 77],
        [110, 73]
      ])
    );
}
/** the snow off him, but for what lies on his hat and his shoulders */
function snowy(g, o) {
  drawMan(g, o);
  piece(g, '#FCFCFA', U(E(70, 33, 17, 7), E(44, 100, 11, 6), E(96, 100, 11, 6)), 0.5);
}

const man = o => g => {
  if (o.picture) unicornPicture(g, 70, -22, 124);
  drawMan(g, o);
};
const POSES = {
  jump: man({ legs: 'spread', arms: ARMS.up, mouth: 'o' }),
  peek: man({ arms: ARMS.eyes, glasses: 'eyes' }),
  aside: man({ arms: ARMS.aside, glasses: 'aside' }),
  wave: man({ arms: ARMS.wave }),
  show: man({ arms: ARMS.hold, over: true, picture: true }),
  showSide: man({ arms: ARMS.hold, over: true, picture: true, eyes: 'side' }),
  shrug: man({ arms: ARMS.shrug, mouth: 'flat' }),
  // the wood: a fir
  fir: g => fir(g, { eyes: 'shut' }),
  firLook: g => fir(g, { eyes: 'side', mouth: 'flat' }),
  firItch: g => fir(g, { eyes: 'shut', mouth: 'o' }),
  bare: g => bare(g, { arms: ARMS.up, mouth: 'o' }),
  bareHide: g => {
    bare(g, { arms: null, eyes: 'side', mouth: 'flat' });
    unicornPicture(g, 70, 128, 104);
    for (const x of [18, 122]) piece(g, COAT.skin, E(x, 126, 8, 8));
  },
  // the meadow: a horn
  horn: g => {
    drawMan(g, { arms: ARMS.shrug, mouth: 'smile' });
    cob(g, false);
  },
  hornCall: g => {
    drawMan(g, { arms: ARMS.up, eyes: 'shut', mouth: 'o' });
    cob(g, false);
  },
  hornUp: g => {
    drawMan(g, { arms: ARMS.down, eyes: 'side', mouth: 'flat' });
    cob(g, false);
  },
  hornAside: g => {
    drawMan(g, { arms: ARMS.aside, glasses: 'aside' });
    cob(g, false);
  },
  eaten: g => {
    drawMan(g, { arms: ARMS.down, eyes: 'side', mouth: 'flat' });
    cob(g, true);
  },
  eatenCall: g => {
    drawMan(g, { arms: ARMS.up, eyes: 'shut', mouth: 'o' });
    cob(g, true);
  },
  // the beach: his hat has gone
  bald: g => bald(g, { arms: ARMS.aside, glasses: 'aside' }),
  pat: g => bald(g, { arms: PAT, mouth: 'o', over: true }),
  baldShrug: g => bald(g, { arms: ARMS.shrug, eyes: 'side', mouth: 'flat' }),
  // the candy island: he eats what he hides behind
  sip: g => {
    drawMan(g, { arms: SIPS, eyes: 'shut', over: true });
    piece(g, '#F4A6C4', U(E(60, 88, 15, 12), E(80, 87, 15, 13), E(70, 80, 14, 9)));
  },
  full: g => full(g, { arms: ARMS.down, eyes: 'side' }),
  fullOh: g => full(g, { arms: ARMS.up }),
  thin: g => {
    drawMan(g, { arms: null, eyes: 'shut', glasses: null });
    lolly(g, 70, 74, 21);
    for (const a of HUG) arm(g, COAT, a);
  },
  thinPeek: g => {
    drawMan(g, { arms: null, eyes: 'side', glasses: null });
    lolly(g, 52, 74, 21);
    for (const a of HUG) arm(g, COAT, down(a, 0).map(([x, y]) => [x - 10, y]));
  },
  // the castle: a statue
  hero: man(stone({ arms: HERO })),
  heroLook: man(stone({ arms: HERO, eyes: 'side' })),
  heroNose: man(stone({ arms: NOSE, eyes: 'open', mouth: 'o', over: true })),
  dance: man(stone({ arms: DANCE, legs: 'stand' })),
  strong: man(stone({ arms: STRONG, legs: 'spread' })),
  // the snow
  snowman: g => snowman(g, { eyes: 'open' }),
  snowLook: g => snowman(g, { eyes: 'side' }),
  snowShut: g => snowman(g, { eyes: 'shut' }),
  snowOh: g => snowman(g, { eyes: 'open', mouth: 'o', nose: false }),
  snowJump: g => snowy(g, { legs: 'spread', arms: ARMS.up, mouth: 'o' }),
  snowShow: g => {
    unicornPicture(g, 70, -22, 124);
    snowy(g, { arms: ARMS.hold, over: true });
  },
  joy: g => snowy(g, { legs: 'spread', arms: ARMS.up, eyes: 'shut' }),
  snowWave: g => snowy(g, { arms: ARMS.wave }),
  cold: g => snowy(g, { arms: HUG, eyes: 'shut', mouth: 'flat', over: true })
};
const NAMES = Object.keys(POSES);
/** the drawing of a pose, by its name */
export const manFrame = name => NAMES.indexOf(name);
export const WATCHMAN = {
  w: 200,
  h: 196 + PAD_Y,
  frames: NAMES.length,
  still: true,
  size: (1.15 * (196 + PAD_Y)) / 196,
  does: NAMES,
  draw(g, f) {
    g.save();
    g.translate(PAD_X, PAD_Y);
    POSES[NAMES[f]](g);
    g.restore();
  }
};

/** his hat with a crab under it, on its way: 0 a hat, 1 and 2 legs under it, 3 claws up */
export const HATCRAB = {
  w: 90,
  h: 70,
  frames: 4,
  size: 0.42,
  thing: true,
  does: ['a hat', 'walk', 'walk', 'claws'],
  draw(g, f) {
    if (f) {
      const sw = f === 1 ? 4 : -4;
      for (const s of [-1, 1]) {
        for (const i of [0, 1, 2]) piece(g, '#D9573F', C(45 + s * (10 + i * 7), 44, 45 + s * (16 + i * 10) + sw * (i % 2 ? 1 : -1), 60, 3.4), 0.4);
        if (f === 3) piece(g, '#E8694F', U(C(45 + s * 24, 46, 45 + s * 34, 30, 3.5), E(45 + s * 34, 22, 7, 8)));
      }
      piece(g, '#E8694F', E(45, 48, 22, 9));
      for (const s of [-1, 1]) eye(g, 45 + s * 8, 50, 3.4);
    }
    const y = f ? 0 : 12;
    piece(g, COAT.hat, U(E(45, 38 + y, 34, 8), E(45, 28 + y, 23, 16)));
  }
};
/** the carrot, fallen in the snow */
export const NOSE_CARROT = {
  w: 70,
  h: 40,
  frames: 1,
  size: 0.17,
  thing: true,
  draw(g) {
    piece(
      g,
      '#EE8A35',
      P([
        [12, 12],
        [12, 28],
        [60, 22]
      ])
    );
  }
};
