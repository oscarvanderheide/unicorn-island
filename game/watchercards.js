// The birdwatcher's drawings (watcher.js: hiding on every island; things.js: fallen out of a tree). One man: always the same
// green coat, hat, face and boots, however he hides, put together from what he does with his legs, arms, eyes and mouth.
// An arm that reaches out of his body is a piece() of its own: as a line() only its hand was on the white card, and the
// hand floated beside him (Oscar, 2026-12-23: "missing part of his arms").
import { E, S, C, U, P, piece, ink, line, eye } from './cut.js';
import { drawRing } from './ownflower.js';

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
  ]
};
const down = (pts, dy) => pts.map(([x, y]) => [x, y + dy]);

/** his head, its middle at (x, y) */
function drawHead(g, x, y, { eyes = 'open', mouth = 'smile', hat = true } = {}) {
  piece(g, COAT.skin, E(x, y, 24, 24));
  const dx = { side: 6, left: -6 }[eyes] || 0;
  for (const s of [-1, 1])
    // ('one': he peeps through one eye)
    if (eyes === 'shut' || (eyes === 'one' && s < 0))
      line(g, DARK, 2.6, [
        [x + s * 9 - 5, y + 1],
        [x + s * 9, y + 4],
        [x + s * 9 + 5, y + 1]
      ]);
    else eye(g, x + s * 9 + dx, y + 2, eyes === 'dazed' ? 2.6 : 3.6);
  for (const s of [-16, 16]) ink(g, 'rgba(240,120,150,.4)', E(x + s, y + 11, 5, 3.5));
  if (mouth === 'o') ink(g, DARK, E(x, y + 14, 5, 6));
  else if (mouth !== 'none')
    line(g, DARK, 2.4, [
      [x - 7, y + (mouth === 'flat' ? 15 : 13)],
      [x, y + (mouth === 'flat' ? 15 : 16)],
      [x + 7, y + (mouth === 'flat' ? 15 : 13)]
    ]);
  if (hat) piece(g, COAT.hat, U(E(x, y - 16, 26, 7), E(x, y - 22, 18, 12)));
}

/** the man, on a field of 140 x 196, his boots at the foot of it.
 *  o: legs 'spread' | 'stand' | 'sit' | null, arms (ARMS, or his own points), eyes 'open' | 'dazed' | 'shut' | 'side' | 'left' | 'one',
 *  mouth 'smile' | 'o' | 'flat', glasses 'chest' | 'eyes' | 'aside' | null, hat, thin (0 to 1: how much of his width is left, his knees together) */
export function drawMan(g, o = {}) {
  const { legs = 'stand', arms = ARMS.down, eyes = 'open', mouth = 'smile', glasses = 'chest', hat = true, thin = 1 } = o,
    k = COAT,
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
      const at = x => 70 + s * x * thin;
      piece(
        g,
        k.shorts,
        round(
          [
            [at(4), 140],
            [at(22), 140],
            [at(wide ? 30 : 22), 172],
            [at(wide ? 14 : 8), 172]
          ],
          6 * thin
        )
      );
      piece(g, k.boots, E(at(wide ? 24 : 15), 178, 11, 7));
    }
  }
  piece(
    g,
    k.coat,
    round(
      [
        [70 - 28 * thin, body],
        [70 + 28 * thin, body],
        [70 + 34 * thin, body + 50],
        [70 - 34 * thin, body + 50]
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
  drawHead(g, 70, hy, { eyes, mouth, hat });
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

/* ---- hiding, one way for each island. Every drawing has the same four frames, his eyes: to the right, to the left, shut,
   and one eye open. He never dresses up: his coat and his boots are always to be seen, and mostly his face, that is the joke ---- */
const EYES = ['side', 'left', 'shut', 'one'];
const HIDES = {
  // the corn: arms along his sides, as thin as he can, a cob on his hat
  wei(g, eyes) {
    drawMan(g, {
      thin: 0.62,
      eyes,
      mouth: 'flat',
      glasses: null,
      arms: [
        [
          [54, 106],
          [51, 138]
        ],
        [
          [86, 106],
          [89, 138]
        ]
      ]
    });
    piece(g, '#F2C230', C(70, 34, 70, -14, 11, 6));
    for (let i = 0; i < 5; i++)
      line(g, '#D79B1E', 2, [
        [59 + i, 26 - i * 9],
        [81 - i, 22 - i * 9]
      ]);
    piece(g, '#7FAA5A', U(E(58, 26, 7, 17, -0.4), E(82, 26, 7, 17, 0.4)));
  },
  // the wood: a tree. His hands together over his head for its top
  bos(g, eyes) {
    drawMan(g, {
      thin: 0.8,
      eyes,
      mouth: 'flat',
      over: true,
      arms: [
        [
          [50, 108],
          [22, 74],
          [62, 6]
        ],
        [
          [90, 108],
          [118, 74],
          [78, 6]
        ]
      ]
    });
  },
  // the beach: a parasol beside a real one, in its colours, pulled down over his head: only his coat and his boots stick out.
  // To peep with one eye he lifts it a little
  strand(g, eyes) {
    const GREEN = '#9ED9CF',
      CREAM = '#FBF5EA',
      up = eyes === 'one' ? 42 : 0,
      TOP = [70, 2 - up],
      // (the rim, from left to right: it hangs a little lower in the middle, as the real one seen from the front)
      rim = [-56, -34, 18, 70, 122, 174, 196].map(x => [x, 102 - up - (((x - 70) / 126) ** 2) * 16]);
    drawMan(g, {
      thin: 0.62,
      eyes,
      mouth: 'flat',
      glasses: null,
      arms: [
        [
          [54, 106],
          [51, 138]
        ],
        [
          [86, 106],
          [89, 138]
        ]
      ]
    });
    piece(g, CREAM, P([TOP, ...rim.slice().reverse()]));
    for (const k of [0, 2, 4]) ink(g, GREEN, P([TOP, rim[k + 1], rim[k]]));
    piece(g, '#A9764A', E(70, 1 - up, 5, 5), 0.5);
  },
  // the village: one of the big paper flowers. His coat is the stalk
  dorp(g, eyes) {
    drawRing(g, 70, 66, 0.68, 0, { s: 0, c: 0, a: 0, l: 1 });
    drawRing(g, 70, 66, 0.68, 1, { s: 1, c: 3, a: 0.2, l: 1 });
    // (his arms flat along his sides, a leaf in each hand, as leaves on a stalk)
    for (const s of [-1, 1])
      piece(
        g,
        '#7FAA5A',
        S([
          [70 + s * 17, 147],
          [70 + s * 30, 124],
          [70 + s * 60, 112],
          [70 + s * 48, 138]
        ])
      );
    drawMan(g, {
      thin: 0.62,
      eyes,
      glasses: null,
      arms: [
        [
          [54, 106],
          [51, 138]
        ],
        [
          [86, 106],
          [89, 138]
        ]
      ]
    });
  },
  // the candy island: a candy cane in a row of them. One arm up over his head for the hook, a red ribbon wound round him
  regenboog(g, eyes) {
    // (an arc like the hook of a real one, and to the same side)
    const hook = [180, 155, 130, 105, 80, 55, 30, 5].map(a => {
      const r = (a * Math.PI) / 180;
      return [66 + 34 * Math.cos(r), 14 - 32 * Math.sin(r)];
    });
    drawMan(g, {
      thin: 0.62,
      eyes,
      mouth: 'flat',
      glasses: null,
      over: true,
      arms: [
        [[54, 108], [34, 80], ...hook],
        [
          [86, 106],
          [89, 138]
        ]
      ]
    });
    for (const y of [104, 122, 140])
      piece(
        g,
        '#e9636f',
        P([
          [46, y + 5],
          [94, y - 7],
          [94, y + 1],
          [46, y + 13]
        ]),
        0.4
      );
  },
  // the castle: a clipped bush in a pot, a ball of box on his hat and on each hand
  kasteel(g, eyes) {
    drawMan(g, {
      thin: 0.8,
      eyes,
      mouth: 'flat',
      glasses: null,
      arms: [
        [
          [50, 106],
          [12, 104]
        ],
        [
          [90, 106],
          [128, 104]
        ]
      ]
    });
    const ball = (x, y, r) => {
      piece(g, '#4F7A55', E(x, y, r, r));
      ink(g, '#79A077', U(E(x - r * 0.3, y - r * 0.4, 4, 2.4, 0.5), E(x + r * 0.4, y + 2, 4, 2.4, -0.4)));
    };
    ball(70, 18, 22);
    ball(-6, 82, 21);
    ball(146, 82, 21);
    piece(g, '#C77B52', P([[38, 142], [102, 142], [94, 190], [46, 190]]));
    piece(g, '#D98F63', P([[32, 130], [108, 130], [106, 146], [34, 146]]));
  },
  // the snow: a penguin among the penguins, his arms flat along his sides and only his hands sticking out, a white bib and a
  // paper beak on a string (how he waddles: watcher.js)
  sneeuw(g, eyes) {
    for (const s of [-1, 1]) piece(g, COAT.skin, E(70 + s * 33, 139, 7, 4.5, s * 0.3));
    drawMan(g, {
      thin: 0.85,
      eyes,
      glasses: null,
      mouth: 'none',
      arms: null
    });
    for (const s of [-1, 1]) piece(g, COAT.coat2, C(70 + s * 23, 107, 70 + s * 27, 134, 4.5));
    piece(g, '#FCF8F1', E(70, 122, 21, 25), 0.6);
    line(g, '#C9445A', 2, [
      [47, 76],
      [93, 76]
    ]);
    piece(g, '#EE8A35', P([[60, 76], [80, 76], [70, 94]]), 0.7);
  }
};
const PAD_X = 72,
  PAD_Y = 68,
  // (how tall he is beside the girls, as he was when he fell out of a tree)
  TALL = 1.15,
  // (on these islands a little taller: among the big flowers he was the smallest)
  TALLER = { dorp: 1.22 };
// (the islands where his way of hiding is chosen; on the others he still sits behind his heap)
const CHOSEN = ['dorp', 'bos', 'wei', 'strand', 'regenboog', 'sneeuw'];
/** his card for island `kind`, or null where he only sits behind his heap */
export const hidingMan = kind =>
  CHOSEN.includes(kind) && {
    w: 140 + 2 * PAD_X,
    h: 196 + PAD_Y,
    frames: EYES.length,
    still: true,
    size: (TALL * (TALLER[kind] || 1) * (196 + PAD_Y)) / 196,
    does: EYES,
    draw(g, f) {
      g.save();
      g.translate(PAD_X, PAD_Y);
      HIDES[kind](g, EYES[f]);
      g.restore();
    }
  };
/** behind a heap: 0 his binoculars at his eyes, 1 to the side */
export const PEEKING = {
  w: 140,
  h: 196,
  frames: 2,
  still: true,
  size: TALL,
  does: ['peek', 'aside'],
  draw: (g, f) => drawMan(g, f ? { arms: ARMS.aside, glasses: 'aside' } : { arms: ARMS.eyes, glasses: 'eyes' })
};
