// The village's hedges: rose bushes that somebody keeps in shape, planted shoulder to shoulder along a line. Each bush is
// one cut-paper card with leaves glued on in layers, dark at the foot and light on top, and wild roses between them. All
// of an island's hedges are one card field (one draw), and like every plant a bush turns to the camera.
import { rng } from './kit.js';
import { E, S as SM, U, piece, ink } from './cut.js';
import { cardField } from './cardfield.js';

const W = 240,
  H = 180,
  FOOT = 166;
/** one leaf, its stalk at (x, y), pointing along `a` (0 is up) */
const leaf = (x, y, l, a) => {
  const s = Math.sin(a),
    c = Math.cos(a),
    at = (u, v) => [x + u * c + v * s, y + u * s - v * c],
    w = l * 0.52;
  return SM([at(0, -l * 0.1), at(-w, l * 0.25), at(-w * 0.9, l * 0.7), at(0, l * 1.05), at(w * 0.9, l * 0.7), at(w, l * 0.25)]);
};
const rose = (g, x, y, r, col, heart) => {
  piece(g, col, U(...[0, 1, 2, 3, 4].map(i => E(x + Math.sin(i * 1.257) * r * 0.62, y - Math.cos(i * 1.257) * r * 0.62, r * 0.52, r * 0.52))), 0.5);
  ink(g, heart, E(x, y, r * 0.42, r * 0.42));
  ink(g, '#e6b748', E(x, y, r * 0.24, r * 0.24));
};
// what each bush is like: its lumps [x, y, rx, ry], and its roses [x, y, which colour]
const ROSES = [
  ['#f8dde4', '#f0b3c6'],
  ['#f4a6c4', '#dd7fa3'],
  ['#fcf8f1', '#f3dfc4']
];
const BUSHES = [
  { lumps: [[62, 92, 46, 50], [122, 78, 52, 56], [182, 94, 44, 48]], roses: [[84, 66, 0], [150, 52, 1], [126, 102, 0], [188, 88, 0], [50, 102, 1]] },
  { lumps: [[58, 86, 42, 50], [114, 92, 50, 48], [178, 80, 48, 56]], roses: [] },
  { lumps: [[66, 80, 48, 54], [130, 90, 50, 50], [186, 98, 40, 46]], roses: [[62, 58, 2], [112, 82, 2], [170, 82, 0], [92, 112, 2]] },
  { lumps: [[60, 98, 42, 44], [118, 82, 54, 54], [184, 88, 42, 50]], roses: [[140, 60, 1]] }
];
const HEDGE = {
  w: W,
  h: H,
  size: 1,
  n: BUSHES.length,
  border: 4,
  draw(g, v) {
    const { lumps, roses } = BUSHES[v],
      R = rng(300 + v * 7),
      // leaves that stand out all round a lump, tips outward
      fringe = (k, from, to, n, l) =>
        lumps.flatMap(([x, y, rx, ry]) =>
          Array.from({ length: n }, (_, i) => {
            const a = from + ((to - from) * (i + 0.5)) / n + (R() - 0.5) * 0.16;
            return leaf(x + Math.sin(a) * rx * k, y - Math.cos(a) * ry * k, l * (0.9 + R() * 0.25), a);
          })
        );
    // the foot: the bushes close together down to the ground, in the shade
    piece(g, '#4f7340', U(...lumps.map(([x, , rx]) => E(x, 128, rx + 2, FOOT - 128)), ...lumps.map(([x, y, rx, ry]) => E(x, y, rx * 0.92, ry * 0.92)), ...fringe(0.82, -2.0, 2.0, 13, 15)), 1);
    // three layers, each smaller, higher up and lighter
    piece(g, '#5f8546', U(...lumps.map(([x, y, rx, ry]) => E(x, y + 8, rx * 0.9, ry * 0.9)), ...fringe(0.72, -2.3, 2.3, 12, 14)), 0.8);
    piece(g, '#6f9652', U(...lumps.map(([x, y, rx, ry]) => E(x - 2, y - 3, rx * 0.68, ry * 0.64)), ...fringe(0.55, -2.4, 2.4, 10, 13)), 0.7);
    piece(g, '#86ad62', U(...lumps.map(([x, y, rx, ry]) => E(x - 5, y - 13, rx * 0.42, ry * 0.34)), ...fringe(0.36, -1.5, 1.2, 6, 12)), 0.6);
    // single leaves, light on the crowns and dark low down
    for (const [x, y, rx, ry] of lumps) {
      for (let i = 0; i < 4; i++) piece(g, '#a0c078', leaf(x - 16 + i * 9 + (R() - 0.5) * 4, y - ry * 0.26 + (i % 2) * 7, 11, -0.7 + i * 0.4), 0.35);
      for (let i = 0; i < 3; i++) piece(g, '#6f9652', leaf(x - rx * 0.6 + i * rx * 0.58, y + ry * 0.72 + (i % 2) * 8, 13, -0.6 + i * 0.6), 0.4);
    }
    for (const [x, y, c] of roses) {
      piece(g, '#4f7340', leaf(x - 5, y + 5, 14, -2.1), 0.4);
      piece(g, '#5f8546', leaf(x + 5, y + 5, 14, 2.0), 0.4);
      rose(g, x, y, 12.5, ...ROSES[c]);
    }
  }
};

const fields = new WeakMap();
/** a hedge along a line of points [[x, z], ...] on ground y (a number or a function of x, z), with gaps [[x, z, half], ...]
 *  where nothing grows, `high` tall. Solid. It stands there once growHedges(S) is called, after the last one */
export function hedge(S, line, y, gaps = [], seed = 1, high = 0.95) {
  if (!fields.has(S)) fields.set(S, cardField(S, { hedge: HEDGE }));
  const field = fields.get(S),
    R = rng(seed),
    at = typeof y === 'function' ? y : () => y,
    open = (x, z) => gaps.some(([gx, gz, half]) => Math.hypot(x - gx, z - gz) < half),
    half = high * 0.55;
  // where the bushes stand: evenly along the whole line, the first and the last their own half width inside its ends, so
  // that none grows into the house or the arch it runs up to
  const legs = line.slice(1).map((b, i) => [line[i], b, Math.hypot(b[0] - line[i][0], b[1] - line[i][1])]),
    all = legs.reduce((s, l) => s + l[2], 0),
    spot = t => {
      for (const [a, b, l] of legs) {
        if (t <= l) return [a[0] + ((b[0] - a[0]) * t) / l, a[1] + ((b[1] - a[1]) * t) / l];
        t -= l;
      }
      return line[line.length - 1];
    },
    inset = Math.min(half * 0.8, all / 2),
    n = Math.max(1, Math.round((all - inset * 2) / (high * 0.62)));
  for (let i = 0; i <= n; i++) {
    if (!i && all < half) continue;
    const [x, z] = spot(inset + ((all - inset * 2) * i) / n);
    if (open(x, z)) continue;
    field.add('hedge', x + (R() - 0.5) * 0.08, at(x, z), z + (R() - 0.5) * 0.12, {
      v: (i * 3 + Math.round(seed)) % BUSHES.length,
      flip: R() > 0.5,
      scale: high * (0.94 + R() * 0.16)
    });
  }
  // nobody walks through it
  for (const [a, b, l] of legs) {
    const m = Math.max(1, Math.round(l / 0.42));
    for (let i = 0; i < m; i++) {
      const p = k => [a[0] + ((b[0] - a[0]) * k) / m, a[1] + ((b[1] - a[1]) * k) / m],
        [ax, az] = p(i),
        [bx, bz] = p(i + 1);
      if (open(ax, az) || open(bx, bz)) continue;
      S.wall((ax + bx) / 2, (az + bz) / 2, Math.abs(bx - ax) / 2 + 0.28, Math.abs(bz - az) / 2 + 0.28);
    }
  }
}
/** the island's hedges come to stand, all as one piece. Gives back that piece: its step(e) keeps the bushes turned to the
 *  camera, so the set calls it every frame */
export function growHedges(S) {
  return fields.get(S).build();
}
