// The snow island's things cut from paper (Oscar, 2026-12-01: "i usually prefer the paper style ... make everything but
// the world itself paper style"; "just do it all"). Drawn with cut.js as the figures are (STYLE.md: few clean pieces, a
// white backing card, no outlines); every drawing stands on the bottom of its canvas. A draw function uses only its own
// seeded numbers, so it draws the same every time it is called.
import { rng } from './kit.js';
import { E, S as SM, C, P, U, piece, ink, line, eye } from './cut.js';

const SNOW = '#f6f9fb',
  SNOWSH = 'rgba(150,175,205,.28)',
  COAL = '#33262E',
  BARK = '#6b4e36';

/** a round shape with a lumpy edge (snow, a holly bush): `n` lumps, `d` how deep */
const lumpy = (cx, cy, rx, ry, n, d, turn = 0) => {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2 + turn,
      k = i % 2 ? 1 + d : 1;
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  return SM(pts);
};
/** a ball of snow: white with a bluish shade low on the right and a bright spot high on the left */
function snowball(g, cx, cy, rx, ry, lift = 1) {
  piece(g, SNOW, E(cx, cy, rx, ry), lift);
  ink(g, SNOWSH, E(cx + rx * 0.22, cy + ry * 0.3, rx * 0.8, ry * 0.62));
  ink(g, SNOW, E(cx - rx * 0.06, cy - ry * 0.1, rx * 0.82, ry * 0.7));
  ink(g, 'rgba(255,255,255,.9)', E(cx - rx * 0.38, cy - ry * 0.42, rx * 0.16, ry * 0.12, -0.5));
}

/* ---------------- firs: tiers of dark green with a zigzag hem, a cap of snow dripping over each ---------------- */
/** a fir of colour `col` with `n` tiers (3 or 4); v picks the little differences */
export function firTree(col, n, v) {
  return {
    w: 240,
    h: 400,
    draw(g) {
      const R = rng(57 + v * 11 + n * 5),
        cx = 120 + (R() - 0.5) * 6;
      piece(g, BARK, C(120, 392, 120, 330, 12, 10), 0.6);
      const step = 300 / n;
      for (let i = 0; i < n; i++) {
        const bot = 350 - i * step,
          top = i === n - 1 ? 14 : bot - step * 1.75,
          hw = 104 - (i * 62) / (n - 1) + (R() - 0.5) * 6,
          x = cx + (i - 1) * (R() - 0.5) * 4,
          teeth = 5 - Math.min(i, 2),
          pts = [[x, top]];
        pts.push([x + hw, bot]);
        for (let k = 1; k < teeth * 2; k++) {
          const t = k / (teeth * 2);
          pts.push([x + hw - t * hw * 2, bot + (k % 2 ? 13 + R() * 4 : 0)]);
        }
        pts.push([x - hw, bot]);
        piece(g, col, P(pts), 1 - i * 0.1);
        ink(
          g,
          'rgba(255,252,225,.14)',
          P([
            [x, top + 6],
            [x - hw + 8, bot - 2],
            [x - hw * 0.25, bot - 2]
          ])
        );
        // the snow on the tier: a white cap from the tip down, its edge dripping in round drops
        const cy = top + (bot - top) * 0.5,
          cw = hw * 0.5 + 6,
          drips = 3 + (i < n - 1 ? 1 : 0),
          cap = [
            [x, top - 4],
            [x + cw * 0.55, top + (cy - top) * 0.5],
            [x + cw + 4, cy]
          ];
        for (let k = 1; k < drips * 2; k++) {
          const t = k / (drips * 2),
            deep = k % 2 ? 10 + R() * 9 : -2;
          cap.push([x + cw - t * cw * 2, cy + deep]);
        }
        cap.push([x - cw - 4, cy], [x - cw * 0.55, top + (cy - top) * 0.5]);
        piece(g, SNOW, SM(cap), 0.5);
        ink(
          g,
          SNOWSH,
          SM([
            [x + cw * 0.2, top + (cy - top) * 0.6],
            [x + cw + 2, cy + 2],
            [x + cw * 0.4, cy + 8]
          ])
        );
      }
    }
  };
}

/* ---------------- the big Christmas tree ---------------- */
// In the world's measure: 100 drawing units a step, the foot at the bottom; TREE.y(Y) and TREE.x(X) say where a point of the
// world lies on the drawing, so the glowing lights (snow.js) can be put on the garland the drawing has
export const TREE = {
  w: 360,
  h: 492,
  TIERS: 5,
  yb: i => 0.5 + i * 0.72,
  CH: 1.35,
  Rr: i => 1.6 - i * 0.29,
  x: X => 180 + X * 100,
  y: Y => 482 - Y * 100,
  /** the garland on tier i, a fraction t across from left to right: [X, Y] in the world's measure */
  garland(i, t) {
    const lo = 0.16,
      hi = 0.44,
      u = lo + (hi - lo) * t - Math.sin(t * Math.PI) * 0.12,
      Y = this.yb(i) + u * this.CH,
      hw = this.Rr(i) * (1 - u) - 0.06;
    return [(t * 2 - 1) * hw, Y];
  },
  draw(g) {
    const T = TREE,
      R = rng(941);
    piece(
      g,
      BARK,
      P([
        [T.x(-0.16), T.y(0)],
        [T.x(0.16), T.y(0)],
        [T.x(0.13), T.y(0.75)],
        [T.x(-0.13), T.y(0.75)]
      ]),
      0.6
    );
    for (let i = 0; i < T.TIERS; i++) {
      const b = T.yb(i),
        hw = T.Rr(i),
        x0 = T.x(0),
        top = T.y(b + T.CH),
        bot = T.y(b),
        teeth = 7 - i,
        pts = [[x0, top]];
      pts.push([T.x(hw), bot]);
      for (let k = 1; k < teeth * 2; k++) {
        const t = k / (teeth * 2);
        pts.push([T.x(hw - t * hw * 2), bot + (k % 2 ? 14 : 0)]);
      }
      pts.push([T.x(-hw), bot]);
      piece(g, i % 2 ? '#3f7f5a' : '#468a63', P(pts), 1);
      ink(
        g,
        'rgba(255,252,225,.14)',
        P([
          [x0, top + 8],
          [T.x(-hw) + 10, bot - 2],
          [T.x(-hw * 0.2), bot - 2]
        ])
      );
      // the garland: a gold band drooping across the tier
      const gl = [];
      for (let k = 0; k <= 16; k++) {
        const [X, Y] = T.garland(i, k / 16);
        gl.push([T.x(X), T.y(Y)]);
      }
      line(g, '#c9973a', 7, gl);
      line(g, '#f2c65c', 4.5, gl);
      // baubles, below the garland
      const BAUBLES = ['#e0605a', '#f2c65c', '#f4a6c4', '#8fc3e0', '#fcf8f1'],
        nb = 4 - Math.floor(i / 2);
      for (let k = 0; k < nb; k++) {
        const t = (k + 0.5) / nb,
          u = 0.07 + R() * 0.05,
          hwu = hw * (1 - u) - 0.2,
          X = (t * 2 - 1) * hwu,
          Y = b + u * T.CH,
          r = 11 - i * 1.2;
        piece(g, BAUBLES[(k + i * 2) % BAUBLES.length], E(T.x(X), T.y(Y) - 4, r, r), 0.6);
        ink(g, 'rgba(255,255,255,.75)', E(T.x(X) - r * 0.35, T.y(Y) - 4 - r * 0.35, r * 0.25, r * 0.2));
        piece(
          g,
          '#cf9c35',
          P([
            [T.x(X) - 3, T.y(Y) - 4 - r - 3],
            [T.x(X) + 3, T.y(Y) - 4 - r - 3],
            [T.x(X) + 3, T.y(Y) - 4 - r + 2],
            [T.x(X) - 3, T.y(Y) - 4 - r + 2]
          ]),
          0.3
        );
      }
    }
  }
};

/* ---------------- the snowman she builds: one frame, a card for each piece ---------------- */
// Every piece is drawn on the same frame (so the cards lie on each other exactly): 100 units a step, the foot 8 above the
// bottom. MAN.x(X), MAN.y(Y): where a point of the world lies on it
export const MAN = {
  w: 220,
  h: 240,
  foot: 8,
  x: X => 110 + X * 100,
  y: Y => 232 - Y * 100
};
const ball = (g, X, Y, r) => snowball(g, MAN.x(X), MAN.y(Y), r * 100, r * 92);
const manPart = draw => ({ w: MAN.w, h: MAN.h, draw });
export const MAN_SEED = manPart(g => ball(g, 0, 0.15, 0.17));
export const MAN_BIG = manPart(g => ball(g, 0, 0.44, 0.5));
export const MAN_MID = manPart(g => ball(g, 0, 1.1, 0.36));
export const MAN_HEAD = manPart(g => ball(g, 0, 1.6, 0.27));
/** the face (with the middle ball and the head again under it, for the buttons and the cheeks to sit on): coal eyes, rosy
 *  cheeks, a carrot nose, a smile of coal and two coal buttons */
export const MAN_FACE = manPart(g => {
  ball(g, 0, 1.1, 0.36);
  ball(g, 0, 1.6, 0.27);
  const hx = MAN.x(0),
    hy = MAN.y(1.62);
  eye(g, hx - 9, hy - 5, 5);
  eye(g, hx + 9, hy - 5, 5);
  ink(g, 'rgba(240,120,150,.4)', E(hx - 17, hy + 6, 6, 4));
  ink(g, 'rgba(240,120,150,.4)', E(hx + 17, hy + 6, 6, 4));
  for (let i = 0; i < 5; i++) {
    const a = Math.PI * (0.2 + i * 0.15);
    ink(g, COAL, E(hx + Math.cos(a) * 11, hy + 9 + Math.sin(a) * 5, 2.2, 2.2));
  }
  piece(
    g,
    '#e2803e',
    P([
      [hx - 1, hy - 2],
      [hx + 24, hy + 3],
      [hx - 1, hy + 6]
    ]),
    0.5
  );
  ink(g, '#c9692f', C(hx + 5, hy + 1, hx + 6, hy + 4, 0.8));
  for (const Y of [1.0, 1.18]) ink(g, COAL, E(MAN.x(0), MAN.y(Y), 4, 4));
});
/** stick arms waving up, and a red scarf with yellow stripes, its end hanging down in front */
export const MAN_ARMS = manPart(g => {
  for (const s of [-1, 1]) {
    const x0 = MAN.x(s * 0.3),
      y0 = MAN.y(1.2),
      x1 = MAN.x(s * 0.86),
      y1 = MAN.y(1.5);
    piece(g, '#7a5a3e', C(x0, y0, x1, y1, 3, 2.2), 0.5);
    const mx = x0 + (x1 - x0) * 0.72,
      my = y0 + (y1 - y0) * 0.72;
    piece(g, '#7a5a3e', C(mx, my, mx + s * 4, my - 15, 2, 1.6), 0.5);
    piece(g, '#7a5a3e', C(x1, y1, x1 + s * 10, y1 - 4, 2, 1.4), 0.5);
  }
  const ny = MAN.y(1.37),
    nx = MAN.x(0);
  piece(
    g,
    '#e0605a',
    SM([
      [nx - 30, ny - 7],
      [nx, ny - 11],
      [nx + 30, ny - 7],
      [nx + 31, ny + 6],
      [nx, ny + 10],
      [nx - 31, ny + 6]
    ]),
    0.6
  );
  piece(
    g,
    '#d24f4a',
    P([
      [nx + 8, ny + 2],
      [nx + 22, ny + 2],
      [nx + 30, ny + 40],
      [nx + 16, ny + 42]
    ]),
    0.6
  );
  for (const k of [0.45, 0.72]) {
    const ya = ny + 2 + k * 38;
    ink(
      g,
      '#f2c65c',
      P([
        [nx + 8 + k * 9, ya],
        [nx + 22 + k * 8, ya],
        [nx + 23 + k * 8, ya + 4],
        [nx + 9 + k * 9, ya + 4]
      ])
    );
  }
  for (const x of [nx + 18, nx + 22, nx + 26, nx + 30])
    piece(g, '#d24f4a', C(x - 1, ny + 41, x + 0.5, ny + 47, 1.4), 0.3);
  for (const x of [nx - 24, nx - 8, nx + 10])
    ink(
      g,
      '#f2c65c',
      P([
        [x, ny - 9],
        [x + 5, ny - 9],
        [x + 5, ny + 8],
        [x, ny + 8]
      ])
    );
});
/** the hat on its own card (it flies off): a black top hat with a red band; the brim's middle is 8 above the bottom */
export const MAN_HAT = {
  w: 80,
  h: 50,
  foot: 8,
  draw(g) {
    piece(
      g,
      '#4b3d3d',
      P([
        [22, 40],
        [24, 10],
        [56, 10],
        [58, 40]
      ]),
      0.6
    );
    ink(
      g,
      'rgba(255,255,255,.08)',
      P([
        [26, 12],
        [32, 12],
        [31, 38],
        [25, 38]
      ])
    );
    piece(
      g,
      '#e0605a',
      P([
        [23, 30],
        [57, 30],
        [57.5, 38],
        [22.5, 38]
      ]),
      0.3
    );
    piece(g, '#4b3d3d', E(40, 41, 30, 5), 0.6);
  }
};

/* ---------------- small things ---------------- */
/** holly: a clump of dark spiky leaves with red berries and a little snow on top */
const hollyLeaf = (x, y, a, l) => {
  const c = Math.cos(a),
    s = Math.sin(a),
    p = (u, v) => [x + c * u - s * v, y + s * u + c * v],
    w = l * 0.32;
  return P([
    p(0, 0),
    p(l * 0.2, -w),
    p(l * 0.35, -w * 0.55),
    p(l * 0.5, -w),
    p(l * 0.65, -w * 0.55),
    p(l * 0.8, -w),
    p(l, 0),
    p(l * 0.8, w),
    p(l * 0.65, w * 0.55),
    p(l * 0.5, w),
    p(l * 0.35, w * 0.55),
    p(l * 0.2, w)
  ]);
};
export const HOLLY = {
  w: 130,
  h: 100,
  size: 0.62,
  n: 2,
  draw(g, v) {
    const R = rng(611 + v * 7);
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI + 0.25 + (i / 8) * (Math.PI - 0.5) + (R() - 0.5) * 0.3,
        l = 40 + R() * 12;
      piece(g, i % 2 ? '#3d6b52' : '#4a7a5e', hollyLeaf(65 + Math.cos(a) * 4, 88 + Math.sin(a) * 2, a, l), 0.6);
    }
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI * 0.2 - i * 0.4 - R() * 0.2,
        l = 28 + R() * 10;
      piece(g, i % 2 ? '#4a7a5e' : '#56876a', hollyLeaf(65, 86, a - 0.6, l), 0.6);
    }
    for (const [bx, by] of [
      [58, 60],
      [66, 56],
      [62, 66],
      [80, 64],
      [46, 68],
      [88, 70]
    ].slice(0, 4 + v * 2))
      piece(g, '#d9443f', E(bx, by, 5, 5), 0.5);
    piece(g, SNOW, lumpy(66 - v * 6, 30 + v * 4, 22, 8, 5, 0.18), 0.4);
  }
};
/** snowdrops: two or three white bells nodding on bent stems, two blades of leaf */
export const SNOWDROP = {
  w: 70,
  h: 100,
  size: 0.3,
  n: 3,
  draw(g, v) {
    const R = rng(77 + v * 9),
      m = 2 + (v % 2);
    for (const s of [-1, 1]) piece(g, '#6f9a62', C(35, 92, 35 + s * 14, 50 + R() * 10, 3, 1.5), 0.3);
    for (let i = 0; i < m; i++) {
      const x = 22 + (i / Math.max(1, m - 1)) * 26 + (R() - 0.5) * 4,
        top = 22 + R() * 14,
        s = i % 2 ? 1 : -1;
      piece(g, '#7fa56b', U(C(35, 92, x, top, 1.6, 1.4), C(x, top, x + s * 8, top + 6, 1.4, 1.2)), 0.3);
      piece(
        g,
        '#fbfdff',
        SM([
          [x + s * 8, top + 4],
          [x + s * 15, top + 12],
          [x + s * 13, top + 24],
          [x + s * 8, top + 20],
          [x + s * 3, top + 24],
          [x + s * 1, top + 12]
        ]),
        0.5
      );
      piece(g, '#8fb87c', E(x + s * 8, top + 5, 3, 2.5), 0.2);
    }
  }
};
/** a little pyramid of snowballs, ready on the heap */
export const BALLS = {
  w: 120,
  h: 80,
  size: 0.42,
  n: 1,
  draw(g) {
    for (const [x, y] of [
      [30, 56],
      [60, 58],
      [90, 56],
      [45, 34],
      [75, 34],
      [60, 14]
    ])
      snowball(g, x, y + 6, 15, 14, 0.6);
  }
};
/** a puff of chimney smoke */
export const PUFF_CARD = {
  w: 70,
  h: 56,
  draw(g) {
    piece(g, '#efeae4', lumpy(35, 30, 25, 18, 6, 0.16), 0.4);
    ink(g, 'rgba(120,110,120,.12)', E(42, 38, 18, 10));
  }
};
