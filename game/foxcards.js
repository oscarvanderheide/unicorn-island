// The fox of the forest's old beech (Oscar, 2026-12-23: "i'd like a fox ... on the area with signposts in forest"), cut like
// the rest (docs/STYLE.md). What it does with these drawings: fox.js.
import { E, S, C, U, P, piece, ink, line, eye } from './cut.js';

const R = '#E2803E', // its coat, the shade of it, its pale parts, its dark socks and ear tips (as the fox in the traffic)
  R2 = '#C9682A',
  W = '#FCF8F1',
  D = '#4B3D3D';

/** a turned bit of the drawing: `f` draws round (0, 0) */
const at = (g, x, y, a, f) => {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  f();
  g.restore();
};
/** the brush, from its root at (x, y), `l` long in direction `a`, thick in the middle, its tip pale */
const brush = (g, x, y, a, l, fat = 1) =>
  at(g, x, y, a, () => {
    const w = 19 * fat;
    piece(
      g,
      R,
      S([
        [-4, -5],
        [l * 0.3, -w * 0.9],
        [l * 0.68, -w],
        [l, 0],
        [l * 0.68, w],
        [l * 0.3, w * 0.8],
        [-4, 5]
      ])
    );
    piece(
      g,
      W,
      S([
        [l * 0.7, -w * 0.92],
        [l * 0.88, -w * 0.6],
        [l + 2, 0],
        [l * 0.88, w * 0.6],
        [l * 0.7, w * 0.92],
        [l * 0.78, w * 0.35],
        [l * 0.68, 0],
        [l * 0.78, -w * 0.35]
      ]),
      0.5
    );
  });
/** a leg from the body to its dark sock */
const leg = (g, col, x0, y0, x1, y1, w = 8) => {
  piece(g, col, C(x0, y0, x1, y1, w, w * 0.72));
  const k = 0.52;
  piece(g, D, C(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, x1, y1, w * 0.8, w * 0.74), 0.5);
};
/** the head, its middle at (x, y), turned by `a`. o.shut: eyes closed; o.up: it squints up at its own crown; o.wide: big eyes;
 *  o.back: ears laid back; o.prick: ears stand tall and forward */
const head = (g, x, y, a = 0, o = {}) =>
  at(g, x, y, a, () => {
    const ear = (ex, k, far) =>
      at(g, ex, -18, (o.back ? -0.75 : o.prick ? 0.16 : -0.06) + (far ? -0.12 : 0), () => {
        const h = (o.prick ? 40 : 34) * k;
        piece(
          g,
          far ? R2 : R,
          P([
            [-12, 6],
            [-1, -h],
            [13, 6]
          ])
        );
        piece(
          g,
          D,
          P([
            [-5.2, -h * 0.56],
            [-1, -h],
            [4.6, -h * 0.56]
          ]),
          0.4
        );
        if (!far)
          ink(
            g,
            '#F7E6D2',
            P([
              [-5, 3],
              [0, -h * 0.48],
              [6, 3]
            ])
          );
      });
    ear(-15, 0.95, true);
    piece(
      g,
      R,
      U(
        E(0, 0, 31, 27),
        S([
          [14, -13],
          [38, 0],
          [52, 8],
          [50, 16],
          [30, 21],
          [10, 22]
        ])
      )
    );
    ear(9, 1);
    piece(
      g,
      W,
      S([
        [-19, 9],
        [-4, 8],
        [12, 5],
        [30, 7],
        [48, 13],
        [46, 17],
        [28, 21],
        [8, 26],
        [-10, 22]
      ]),
      0.5
    );
    piece(g, D, E(51, 9, 5.4, 4.8), 0.5);
    if (o.shut)
      line(g, '#33262E', 3, [
        [8, -2],
        [13, 1.5],
        [19, -1]
      ]);
    else if (o.up || o.wide) {
      ink(g, '#FFFFFF', E(13, -4, 7.4, 8));
      ink(g, '#33262E', o.up ? E(12, -8, 4, 4.2) : E(15, -3, 4.2, 4.6));
    } else eye(g, 13, -3, 5.2);
    ink(g, 'rgba(240,120,150,.4)', E(3, 11, 7, 4.6));
  });
/** what hangs on its head when it comes up out of the ferns */
const frond = (g, x, y, a, l) =>
  at(g, x, y, a, () => {
    piece(g, '#547a5c', C(0, 0, l, -4, 2.6, 1.6));
    for (let i = 1; i < 5; i++) {
      const t = (l * i) / 5;
      piece(g, i % 2 ? '#6f9670' : '#7fa676', U(E(t, -9, 5, 9 - i, 0.4), E(t, 6, 5, 9 - i, -0.4)), 0.4);
    }
  });
const LEAF = ['#c79a66', '#b9785a', '#e6b748'];
const litter = g =>
  [
    [66, 186, -0.2, 0],
    [88, 189, 0.3, 1],
    [112, 187, -0.1, 2],
    [136, 189, 0.25, 0],
    [156, 187, -0.3, 1]
  ].forEach(([x, y, a, c]) => piece(g, LEAF[c], E(x, y, 14, 5.5, a), 0.5));
/** stretched out in the air, round its middle */
const flying = (g, down) => {
  brush(g, -38, -2, Math.PI + (down ? 0.35 : -0.15), 56, 0.95);
  leg(g, R2, -30, 6, -56, down ? 4 : 26, 8);
  leg(g, R2, 34, 8, down ? 60 : 50, down ? 26 : 22, 7);
  piece(g, R, E(0, 0, 46, 23));
  piece(g, W, E(16, 13, 25, 8, -0.1), 0.5);
  leg(g, R, -26, 8, -48, down ? 18 : 34, 9);
  leg(g, R, 30, 10, down ? 50 : 40, down ? 34 : 30, 7.5);
  head(g, 48, -13, down ? 0.12 : -0.05, { back: down, prick: !down });
};
/** sitting; `h`: its head */
const sitting = (g, h) => {
  brush(g, 80, 176, Math.PI + 0.3, 66, 1.1);
  leg(g, R2, 128, 138, 134, 186, 8);
  piece(
    g,
    R,
    S([
      [66, 176],
      [66, 146],
      [88, 120],
      [118, 98],
      [142, 108],
      [144, 142],
      [132, 176],
      [104, 188],
      [80, 188]
    ])
  );
  piece(
    g,
    W,
    S([
      [126, 108],
      [146, 112],
      [146, 136],
      [134, 152],
      [124, 134]
    ]),
    0.5
  );
  piece(g, R2, E(88, 168, 25, 20), 0.5);
  piece(g, D, C(88, 187, 108, 187, 6), 0.6);
  leg(g, R, 122, 140, 124, 186, 8.5);
  h();
};

function drawFox(g, f) {
  if (f === 3) return sitting(g, () => head(g, 138, 84, 0));
  // it hears something: its head cocked, ears up, nose towards the ground there
  if (f === 4) return sitting(g, () => head(g, 142, 88, 0.42, { prick: true, wide: true }));
  if (f === 10)
    return sitting(g, () => {
      head(g, 138, 84, -0.06, { wide: true, back: true });
      frond(g, 104, 62, -0.35, 62);
      frond(g, 132, 54, 0.5, 42);
    });
  if (f === 11) return sitting(g, () => head(g, 136, 86, -0.34, { up: true }));
  if (f === 5) {
    // gathered to jump: chest on the ground, its bottom up, the brush straight behind
    brush(g, 64, 142, Math.PI + 0.35, 50, 1.1);
    leg(g, R2, 72, 158, 60, 187, 9);
    leg(g, R2, 128, 170, 158, 187, 7);
    piece(g, R, E(98, 156, 50, 24, 0.22));
    piece(g, R, E(74, 152, 29, 27));
    leg(g, R, 78, 164, 84, 187, 9.5);
    leg(g, R, 122, 174, 148, 188, 7.5);
    head(g, 154, 142, 0.16, { prick: true });
    return;
  }
  if (f === 6) return at(g, 118, 108, -0.62, () => flying(g, false));
  if (f === 7) return at(g, 112, 100, 0.92, () => flying(g, true));
  if (f === 8 || f === 9) {
    // head first in the ferns: only its hind end is left, legs going, the brush up like a flag
    const a = f === 8 ? 1 : -1;
    brush(g, 106, 84, -Math.PI / 2 + a * 0.32, 66);
    leg(g, R2, 122, 104, 162, a > 0 ? 66 : 96, 9);
    piece(
      g,
      R,
      S([
        [84, 190],
        [78, 146],
        [80, 106],
        [94, 82],
        [122, 82],
        [138, 104],
        [140, 146],
        [134, 190]
      ])
    );
    piece(g, W, E(134, 160, 9, 24), 0.4);
    leg(g, R, 92, 108, 58, a > 0 ? 100 : 70, 10);
    litter(g);
    return;
  }
  if (f === 12 || f === 13) {
    // curled up asleep, its nose under the tip of its brush (13: one eye open)
    piece(g, R2, E(104, 164, 62, 26));
    piece(g, R, E(94, 154, 56, 33, -0.08));
    head(g, 146, 156, 0.2, f === 12 ? { shut: true } : {});
    brush(g, 48, 172, 0.12, 112, 0.92);
    return;
  }
  // it stands (0), trots (1, 2)
  const s = f === 1 ? 1 : f === 2 ? -1 : 0;
  brush(g, 66, 128, Math.PI - (s ? 0.08 : 0.32), 52, 1.12);
  leg(g, R2, 74, 140, 74 - s * 18, 186, 8.5);
  leg(g, R2, 134, 142, 134 + s * 18, 186, 7.5);
  piece(g, R, U(E(100, 132, 50, 25), E(136, 118, 22, 24)));
  piece(g, W, E(146, 130, 11, 18, 0.25), 0.5);
  leg(g, R, 66, 142, 66 + s * 18, 187, 9.5);
  leg(g, R, 126, 146, 126 - s * 18, 187, 8);
  head(g, 154, 94, 0);
}
export const FOX = {
  w: 230,
  h: 200,
  draw: drawFox,
  frames: 14,
  // (more drawings than a walk has: they are poses, not a walk of twelve)
  still: true,
  size: 0.98,
  // (the crown of its head by frame, for what it wears, wear.js; none to be seen with its head in the ferns)
  heads: [
    [150, 68],
    [150, 68],
    [150, 68],
    [134, 58],
    [152, 64],
    [156, 116],
    null,
    null,
    null,
    null,
    [134, 58],
    [128, 62],
    [146, 130],
    [146, 130]
  ],
  does: [
    'stand',
    'trot',
    'trot',
    'sit',
    'listen',
    'gather',
    'leap',
    'dive',
    'stuck',
    'stuck',
    'fern on its head',
    'looks up',
    'asleep',
    'one eye'
  ]
};
