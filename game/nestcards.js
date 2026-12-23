// The nest on the pink house's window sill (nestbirds.js), cut by the same scissors as the rest (STYLE.md): the straw nest,
// a nestling and its mother. The nestlings look at us, a ball of fluff with a tuft and a big yellow beak, as they did when
// the nest was one card; each is a card of its own now, so that one can leave it. All at the same measure. Sheet: people3.html.
import { E, S, C, U, P, piece, ink, line } from './cut.js';

const UNIT = 220, // drawing units a step (a little big for birds: the camera stays where it is)
  DARK = '#33262E',
  FLUFF = '#9C8A78',
  FLUFF2 = '#7E6C5C',
  BELLY = '#CDBBA4',
  BEAK = '#F2C14A',
  THROAT = '#E37D5A',
  LEAF = '#7f9d5e';

/* ---------- the nest: only the straw, the birds sit behind it ---------- */
/** where each nestling's middle is, and where its feet stand on the rim (drawing units) */
export const NEST_SPOTS = [
    [44, 68],
    [80, 62],
    [116, 69]
  ],
  NEST_RIM = [
    [36, 74],
    [80, 75],
    [124, 74]
  ];
function drawNest(g) {
  piece(
    g,
    '#B8955E',
    S([
      [14, 70],
      [50, 78],
      [80, 74],
      [112, 79],
      [146, 70],
      [128, 104],
      [80, 112],
      [32, 104]
    ])
  );
  for (const [x0, y0, x1, y1] of [
    [18, 76, 92, 94],
    [62, 80, 142, 74],
    [30, 96, 110, 82],
    [70, 106, 136, 86],
    [24, 84, 66, 108]
  ])
    line(g, '#9C7A48', 3.5, [
      [x0, y0],
      [x1, y1]
    ]);
}

/* ---------- a nestling ---------- */
// what each drawing is: eyes (dot, big, shut, glad, dizzy), beak (0 shut, 1 a peep, 2 wide open), look [x, y] which way its face
// is turned, wings (none, in, up, down, out, limp), feet (none, stand, hang), leaf: one on its head
const POSES = {
  sit: {},
  wide: { beak: 2, look: [0, -5] },
  left: { look: [-6, 0] },
  right: { look: [6, 0] },
  up: { look: [0, -6] },
  under: { look: [-3, 7] },
  sleep: { eyes: 'shut', look: [0, 3] },
  stand: { wings: 'in', feet: 'stand' },
  gulp: { wings: 'in', feet: 'stand', eyes: 'big', look: [-3, 7] },
  flapUp: { wings: 'up', feet: 'hang', beak: 1 },
  flapDown: { wings: 'down', feet: 'hang', beak: 1 },
  panicUp: { wings: 'up', feet: 'hang', eyes: 'big', beak: 2 },
  panicDown: { wings: 'down', feet: 'hang', eyes: 'big', beak: 2 },
  legs: { over: true },
  dizzy: { wings: 'limp', eyes: 'dizzy', beak: 1, leaf: true },
  sorry: { wings: 'limp', look: [6, -4], leaf: true },
  carried: { wings: 'limp', feet: 'hang', look: [0, -4], leaf: true },
  leaf: { look: [5, -4], leaf: true },
  proud: { wings: 'out', feet: 'stand', eyes: 'glad', beak: 1 }
};
const NAMES = Object.keys(POSES);
/** the number of a nestling's drawing by its name */
export const POSE = Object.fromEntries(NAMES.map((n, i) => [n, i]));
export const CHICK = { cx: 75, cy: 62, w: 150, h: 120, unit: UNIT, feet: 92, top: 38 };
function drawNestling(g, f) {
  const { eyes = 'dot', beak = 0, look = [0, 0], wings, feet, leaf, over } = POSES[NAMES[f]],
    { cx, cy } = CHICK;
  if (over) {
    // head down in the leaves: a round behind, a bit of tail and two feet in the air
    for (const s of [-1, 1]) {
      piece(g, BEAK, C(cx + s * 7, cy - 6, cx + s * 11, cy - 28, 2.6), 0.6);
      for (const d of [-6, 0, 6])
        piece(g, BEAK, C(cx + s * 11, cy - 28, cx + s * 11 + d, cy - 37 + Math.abs(d) * 0.5, 2), 0.4);
    }
    piece(g, FLUFF, E(cx, cy + 8, 20, 22));
    piece(
      g,
      FLUFF2,
      P([
        [cx - 7, cy - 4],
        [cx + 7, cy - 4],
        [cx, cy - 19]
      ]),
      0.6
    );
    return;
  }
  if (feet)
    for (const s of [-1, 1]) {
      const y = feet === 'hang' ? 29 : 27,
        x = cx + s * 7;
      piece(g, BEAK, C(x, cy + 18, x + (feet === 'hang' ? s * 2 : 0), cy + y, 2.4), 0.5);
      for (const d of [-5, 0, 5]) piece(g, BEAK, C(x, cy + y - 1, x + d, cy + y + 2, 1.9), 0.4);
    }
  // the tuft sticks out of the top
  piece(
    g,
    FLUFF2,
    U(
      C(cx - 3, cy - 18, cx - 7, cy - 28, 2.4),
      C(cx + 1, cy - 18, cx + 1, cy - 31, 2.4),
      C(cx + 4, cy - 18, cx + 9, cy - 27, 2.4)
    ),
    0.5
  );
  const wing = s => {
    const at = pts => S(pts.map(([x, y]) => [cx + s * x, cy + y]));
    if (wings === 'up')
      return at([
        [12, 6],
        [22, -22],
        [38, -36],
        [44, -26],
        [40, -8],
        [22, 12]
      ]);
    if (wings === 'down')
      return at([
        [12, -4],
        [30, 2],
        [46, 20],
        [38, 27],
        [24, 22],
        [12, 12]
      ]);
    if (wings === 'out')
      return at([
        [12, -4],
        [32, -10],
        [52, -8],
        [50, 4],
        [34, 12],
        [12, 12]
      ]);
    if (wings === 'limp')
      return at([
        [13, -2],
        [25, 6],
        [29, 22],
        [22, 25],
        [13, 14]
      ]);
    return at([
      [13, -4],
      [22, 2],
      [22, 14],
      [15, 19],
      [11, 8]
    ]);
  };
  const away = wings && wings !== 'in';
  if (away) for (const s of [-1, 1]) piece(g, FLUFF2, wing(s), 0.8);
  piece(g, FLUFF, U(E(cx, cy - 3, 18, 18), E(cx, cy + 7, 19.5, 17)));
  ink(g, BELLY, E(cx, cy + 15, 12, 8.5));
  if (wings === 'in') for (const s of [-1, 1]) piece(g, FLUFF2, wing(s), 0.5);
  const x = cx + look[0],
    y = cy - 6 + look[1] * 0.8;
  ink(g, 'rgba(240,120,150,.35)', U(E(x - 12, y + 6, 3.6, 2.6), E(x + 12, y + 6, 3.6, 2.6)));
  for (const s of [-1, 1]) {
    const ex = x + s * 7.5;
    if (eyes === 'big') {
      ink(g, '#FCF8F1', E(ex, y - 1, 5.4, 6));
      ink(g, DARK, E(ex + look[0] * 0.2, y - 1 + look[1] * 0.25, 2.5, 3));
    } else if (eyes === 'shut')
      line(g, DARK, 1.8, [
        [ex - 3, y - 1],
        [ex, y + 1],
        [ex + 3, y - 1]
      ]);
    else if (eyes === 'glad')
      line(g, DARK, 2, [
        [ex - 3.4, y + 1],
        [ex, y - 3],
        [ex + 3.4, y + 1]
      ]);
    else if (eyes === 'dizzy') {
      line(g, DARK, 1.8, [
        [ex - 3, y - 4],
        [ex + 3, y + 2]
      ]);
      line(g, DARK, 1.8, [
        [ex + 3, y - 4],
        [ex - 3, y + 2]
      ]);
    } else {
      ink(g, DARK, E(ex, y - 1, 2.7, 3.4));
      ink(g, '#fff', E(ex + 0.9, y - 2.3, 0.9, 0.9));
    }
  }
  const by = y + 4,
    wide = [6.5, 7.5, 11][beak],
    long = [9.5, 12, 20][beak];
  piece(
    g,
    BEAK,
    P([
      [x - wide, by],
      [x + wide, by],
      [x, by + long]
    ]),
    0.6
  );
  if (beak)
    ink(
      g,
      THROAT,
      P([
        [x - wide * 0.55, by + 3],
        [x + wide * 0.55, by + 3],
        [x, by + long * 0.7]
      ])
    );
  if (leaf) {
    // (askew over one eye's side, its stalk in the air: one of the window box's)
    piece(g, '#5f7d45', C(cx + 1, cy - 23, cx + 9, cy - 33, 1.5), 0.4);
    piece(g, LEAF, E(cx - 4, cy - 21, 17, 7.5, -0.22), 0.9);
    line(g, '#5f7d45', 1.4, [
      [cx - 17, cy - 18],
      [cx + 9, cy - 24]
    ]);
  }
}

/* ---------- the mother ---------- */
// from the side, facing right: the same brown and tuft, a pale speckled breast. 0 sits, 1 wings up, 2 wings down, 3 bends down
// with her beak low, 4 a fright: tall, beak open, 5 looks back over her shoulder
export const MOTHER = { cx: 84, w: 190, h: 160, unit: UNIT, feet: 148, beak: { 1: [160, 73], 2: [160, 73], 3: [152, 118] } };
function drawMother(g, f) {
  const fly = f === 1 || f === 2,
    BACK = '#8A7664',
    WING = '#6E5C4D';
  if (!fly)
    for (const x of [80, 94]) {
      piece(g, '#D9A23C', C(x, 122, x + 2, 145, 2.8), 0.5);
      piece(g, '#D9A23C', C(x - 4, 146, x + 10, 146, 2.2), 0.4);
    }
  // tail
  piece(
    g,
    WING,
    S(
      f === 3
        ? [
            [52, 84],
            [16, 62],
            [10, 74],
            [44, 104]
          ]
        : [
            [54, 92],
            [14, 100],
            [14, 113],
            [54, 112]
          ]
    )
  );
  const farWing = up =>
    up
      ? S([
          [82, 88],
          [92, 36],
          [108, 22],
          [116, 44],
          [108, 86]
        ])
      : S([
          [82, 96],
          [98, 142],
          [110, 148],
          [116, 128],
          [108, 96]
        ]);
  if (fly) piece(g, WING, farWing(f === 1));
  piece(g, BACK, E(80, 100, 38, 27, f === 3 ? 0.35 : -0.16));
  // her head
  const [hx, hy] = f === 3 ? [122, 104] : f === 4 ? [110, 58] : f === 5 ? [104, 66] : [120, 70],
    way = f === 5 ? -1 : 1;
  piece(
    g,
    FLUFF2,
    U(
      C(hx - way * 4, hy - 20, hx - way * 13, hy - 31, 2.6),
      C(hx, hy - 20, hx - way * 5, hy - 34, 2.6),
      C(hx + way * 3, hy - 20, hx + way * 3, hy - 31, 2.6)
    ),
    0.5
  );
  if (f === 4)
    piece(
      g,
      BEAK,
      U(
        P([
          [hx + 17, hy - 5],
          [hx + 40, hy - 11],
          [hx + 20, hy + 5]
        ]),
        P([
          [hx + 17, hy + 3],
          [hx + 36, hy + 12],
          [hx + 14, hy + 11]
        ])
      ),
      0.6
    );
  else if (f === 3)
    piece(
      g,
      BEAK,
      P([
        [hx + 17, hy - 2],
        [hx + 33, hy + 16],
        [hx + 9, hy + 14]
      ]),
      0.6
    );
  else
    piece(
      g,
      BEAK,
      P([
        [hx + way * 18, hy - 5],
        [hx + way * 41, hy + 3],
        [hx + way * 17, hy + 8]
      ]),
      0.6
    );
  piece(g, BACK, U(E(hx, hy, 22, 21), E((hx + 98) / 2, (hy + 92) / 2, 21, 20)));
  ink(g, '#E9D9BE', f === 3 ? E(106, 121, 20, 12, 0.4) : E(103, 107, 16, 19, 0.35));
  for (const [x, y] of f === 3
    ? [
        [98, 119],
        [107, 123],
        [115, 120]
      ]
    : [
        [98, 100],
        [106, 105],
        [99, 112],
        [108, 115]
      ])
    ink(g, '#8A7664', E(x, y, 1.9, 2.4));
  ink(g, 'rgba(240,120,150,.4)', E(hx + way * 6, hy + 8, 5, 3.6));
  const big = f === 4 ? 1.3 : 1;
  ink(g, DARK, E(hx + way * 8, hy - 3, 3.9 * big, 4.9 * big));
  ink(g, '#fff', E(hx + way * 9.3, hy - 5, 1.4, 1.4));
  // the near wing
  piece(
    g,
    WING,
    f === 1
      ? S([
          [58, 94],
          [48, 34],
          [62, 14],
          [80, 38],
          [94, 92]
        ])
      : f === 2
        ? S([
            [56, 98],
            [54, 136],
            [66, 149],
            [82, 134],
            [94, 98]
          ])
        : f === 3
          ? S([
              [98, 100],
              [84, 122],
              [54, 108],
              [38, 88],
              [66, 84]
            ])
          : S([
              [98, 90],
              [90, 114],
              [58, 120],
              [36, 112],
              [62, 90]
            ]),
    0.8
  );
}

export const NESTFOLK = {
  nestkaart: { w: 160, h: 122, draw: drawNest, frames: 1, size: 122 / UNIT, still: true, does: ['straw'] },
  nestvogel: {
    w: CHICK.w,
    h: CHICK.h,
    draw: drawNestling,
    frames: NAMES.length,
    size: CHICK.h / UNIT,
    still: true,
    does: NAMES
  },
  moedervogel: {
    w: MOTHER.w,
    h: MOTHER.h,
    draw: drawMother,
    frames: 6,
    size: MOTHER.h / UNIT,
    still: true,
    does: ['sits', 'wings up', 'wings down', 'bends', 'a fright', 'looks back']
  }
};
