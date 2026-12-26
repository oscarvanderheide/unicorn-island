// The dragon's waterworks: the western mechanism of the castle's drawbridge (docs/islands/kasteel-plan.md, beat 6).
// A mountain spring runs down a rock face through bamboo pipes, carved channels, dams and pools. All of it is simulated
// (flowNet below): water is counted, takes its time to travel, divides over the ways that are open, and what does not fit
// spills over a lip that is there to see. The bucket on the drawbridge's chain leaks, so one narrow channel alone never fills
// it: it stays about two thirds full. Ideas that do work (all proven in tests/t-paper-waterworks.mjs):
//   two streams at once   the ice melted, the stone out, the top pipe (partly) to the right
//   saving up             no dragon at all: the stone out, the right dam shut until its pool is full, then opened
// Nothing is timed or lost: stone and duck can be picked up wherever they are, every piece stays where it is left, the ice
// stays melted, and the win stays won.
//
//   waterworks(S, { x, y, z, done, onDone, dragon })   x, z: the middle of its foot, y the ground (the set's measure)
//     done     () => was it already won (asked again in every step until it says yes)
//     onDone   called once, when the catch has dropped behind the tight chain
//     dragon   the island's baby dragon: what its maker gave ({ f, step, state }), or the figure itself. Left out: its own
import { THREE, paper, slab, card, blob, circlePts, facet, rng, clamp, lerp, PAPER } from './kit.js';
import { cutout, piece, ink, eye, E, S as Sh, U } from './cut.js';
import { ANIMALS2 } from './animals2.js';
import { run } from './sister.js';

/* ---------------- the water, counted: no picture in here ---------------- */
/** The network. The spring gives 1 a second, the bucket holds 3.4. A stretch of channel
 *  is a row of cells the water moves through, one a tick, so its front and its tail are seen running. */
export const TICK = 1 / 30;
export function flowNet() {
  const SPRING = 1,
    NARROW = 0.5,
    LEAK = 0.6,
    BUCKET = 3.4,
    STONE_ROOM = 0.7,
    STONE_WEIGHT = 1.3;
  const edges = {};
  for (const [name, secs] of Object.entries({
    spring: 0.15,
    aL: 0.6,
    aR: 0.5,
    r1: 0.4,
    r2: 0.8,
    d1: 0.9,
    s1: 0.35,
    bL: 0.55,
    bR: 0.5,
    f: 0.9,
    spit: 0.35,
    i1: 0.25,
    i2: 0.7,
    s2: 0.5,
    d2: 0.4,
    ov1: 0.7,
    ov3: 0.35,
    ovb: 0.4
  })) {
    const n = Math.max(2, Math.round(secs / TICK));
    edges[name] = { n, h: 0, q: new Float32Array(n) };
  }
  const out = e => edges[e].q[edges[e].h],
    push = (e, v) => {
      const E_ = edges[e];
      E_.q[E_.h] = v;
      E_.h = (E_.h + 1) % E_.n;
    };
  const net = {
    // what she sets: the pipes' lean (above 0: the left end down), the dams (0 shut, 1 open), the stone's place, the ice
    a: 1,
    b: -1,
    d1: 0.5,
    d2: 1,
    stone: 'slot',
    melt: 0,
    pools: {
      p1: { v: 0, cap: 5 },
      p2: { v: 0, cap: 6 },
      p3: { v: 0, cap: 2.5 },
      bucket: { v: 0, cap: BUCKET }
    },
    gone: 0,
    given: 0,
    edges,
    /** the flow (a second) at k (0..1) along a stretch */
    flow(e, k) {
      const E_ = edges[e],
        i = Math.min(E_.n - 1, Math.floor(k * E_.n));
      return E_.q[(E_.h - 1 - i + E_.n * 2) % E_.n] / TICK;
    },
    room: p => (net.stone === p ? STONE_ROOM : 0),
    level: p => Math.min(1, (net.pools[p].v + net.room(p)) / net.pools[p].cap),
    weight: () => net.pools.bucket.v + (net.stone === 'bucket' ? STONE_WEIGHT : 0),
    /** how much of a pipe's water goes to its right end: level it divides, and a small lean already sends all one way */
    right: lean => clamp(0.5 - lean, 0, 1),
    full: () => net.weight() >= BUCKET - 0.06,
    held: () =>
      Object.values(net.pools).reduce((s, p) => s + p.v, 0) +
      Object.values(edges).reduce((s, e) => s + e.q.reduce((a, b) => a + b, 0), 0),
    tick() {
      const P = net.pools,
        // out of a pool through its outlet, never more than there is
        let_ = (p, rate) => {
          const v = Math.min(P[p].v, rate * Math.sqrt(net.level(p)) * TICK);
          P[p].v -= v;
          return v;
        },
        over = p => {
          const v = clamp(P[p].v + net.room(p) - P[p].cap, 0, P[p].v);
          P[p].v -= v;
          return v;
        };
      const spring = out('spring'),
        r = out('r1'),
        b = out('d1') + out('s1'),
        i = out('bR'),
        ra = net.right(net.a),
        rb = net.right(net.b),
        thru = net.stone === 'slot' ? 0 : Math.min(r, NARROW * TICK),
        ice = Math.min(out('i1'), NARROW * net.melt * TICK),
        iIn = out('i1');
      P.p1.v += out('aL');
      P.p2.v += out('r2');
      P.p3.v += out('ov1') + out('spit');
      P.bucket.v += out('i2') + out('d2');
      net.gone += out('s2') + out('ov3') + out('ovb');
      const f = out('f'),
        toF = out('bL'),
        toR = out('aR');
      net.given += SPRING * TICK;
      push('spring', SPRING * TICK);
      push('aL', spring * (1 - ra));
      push('aR', spring * ra);
      push('r1', toR);
      push('r2', thru);
      push('s1', r - thru);
      push('bL', b * (1 - rb));
      push('bR', b * rb);
      push('f', toF);
      push('spit', f);
      push('i1', i);
      push('i2', ice);
      push('s2', iIn - ice);
      push('ov1', over('p1'));
      push('d1', let_('p1', net.d1 * 1.6));
      push('d2', over('p2') + let_('p2', net.d2 * 2.4));
      push('ov3', over('p3') + let_('p3', 0.1));
      push('ovb', over('bucket'));
      net.gone += let_('bucket', LEAK);
    }
  };
  return net;
}

/* ---------------- where everything is on the rock (x right, y up from its foot) ---------------- */
const PIPE = 0.77,
  LEAN = 0.34,
  // (this far off level and all the water runs one way)
  SPLIT = 0.17,
  A = [-1.2, 3.38],
  B = [0.2, 1.92];
const POOL = {
  // x0, x1: its walls, y0: its bottom, y1: its lip, top: how far up it is open
  p1: { x0: -3.15, x1: -1.85, y0: 2.38, y1: 2.93, top: 3.2 },
  p2: { x0: 1.4, x1: 2.28, y0: 2.0, y1: 2.6, top: 2.95 },
  p3: { x0: -3.85, x1: -2.78, y0: 0.42, y1: 0.8, top: 1.0 }
};
const LINE = {
    r1: [
      [-0.6, 2.93],
      [-0.2, 2.9],
      [0.25, 2.86]
    ],
    r2: [
      [0.25, 2.86],
      [0.72, 2.81],
      [1.15, 2.78],
      [1.5, 2.74]
    ],
    d1: [
      [-1.95, 2.47],
      [-1.4, 2.42],
      [-0.7, 2.31],
      [-0.02, 2.17]
    ],
    f: [
      [-0.5, 1.5],
      [-1.3, 1.42],
      [-2.15, 1.33]
    ],
    i1: [
      [0.84, 1.55],
      [1.18, 1.52]
    ],
    i2: [
      [1.18, 1.52],
      [1.6, 1.49],
      [2.1, 1.43],
      [2.48, 1.38]
    ],
    d2: [
      [2.2, 2.08],
      [2.6, 2.04]
    ]
  },
  HALF = { r1: 0.13, r2: 0.09, d1: 0.12, f: 0.12, i1: 0.12, i2: 0.09, d2: 0.1 };
const SPRING_Y = 3.75;
const SLOT = [0.72, 2.86],
  ICE = [1.62, 1.5],
  DAM = { d1: [-1.7, 2.55], d2: [2.42, 2.28] },
  RISE = 0.36,
  MOUTH = [-2.76, 1.27],
  BX = 2.95,
  RIM = 1.2,
  DEEP = 0.62,
  SINK = 0.45,
  WHEEL = [2.95, 2.84],
  RING = [3.82, 2.72],
  POND = 0.13;
const FACE_Z = 0,
  WET_Z = -0.19,
  FRONT_Z = 0.05,
  PIPE_Z = 0.13,
  BUCKET_Z = 0.36;

/* ---------------- the paper ---------------- */
const COL = {
  face: '#c6bfdb',
  mid: '#a8a0c4',
  back: '#857da6',
  body: ['#aaa1c8', '#988fba', '#877eab'],
  stone: '#ddd6c8',
  stone2: '#c6bcab',
  moss: '#a9c08a',
  moss2: '#8fae7c',
  bamboo: '#c9bd78',
  bamboo2: '#a99c58',
  wood: '#b98a5a',
  wood2: '#8d6a48',
  gold: '#e3b04b',
  iron: '#8b8190',
  water: '#7fbcc8',
  loose: '#dba98f',
  loose2: '#c98f78'
};
/** the running water's paper: blue with pale cut streaks along it, and along its top edge a strip of plain foam */
function streaks() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const g = c.getContext('2d'),
    R = rng(61);
  g.fillStyle = '#7cbbc8';
  g.fillRect(0, 0, 256, 64);
  g.fillStyle = '#69a9ba';
  g.fillRect(0, 48, 256, 16);
  g.lineCap = 'round';
  for (let i = 0; i < 15; i++) {
    const x = R() * 256,
      y = 14 + R() * 42,
      l = 16 + R() * 34;
    g.strokeStyle = i % 3 ? '#dcefee' : '#a5d5da';
    g.lineWidth = 3 + R() * 3;
    // (drawn a second time a whole width on, so the strip joins up with itself)
    for (const d of [0, -256]) {
      g.beginPath();
      g.moveTo(x + d, y);
      g.lineTo(x + d + l, y);
      g.stroke();
    }
  }
  g.fillStyle = '#e6f3f0';
  g.fillRect(0, 0, 256, 7);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
/** the yellow duck, swimming, facing right */
function drawDuck(g) {
  piece(
    g,
    '#e0a93a',
    Sh([
      [18, 62],
      [6, 44],
      [26, 50],
      [34, 66]
    ])
  );
  piece(
    g,
    '#f0c44f',
    Sh([
      [16, 66],
      [30, 50],
      [62, 54],
      [92, 52],
      [98, 74],
      [78, 92],
      [40, 92],
      [20, 84]
    ])
  );
  piece(g, '#f0c44f', E(82, 36, 23, 22));
  piece(
    g,
    '#e2803e',
    Sh([
      [100, 34],
      [120, 36],
      [118, 44],
      [100, 46]
    ]),
    0.7
  );
  piece(
    g,
    '#e0a93a',
    Sh([
      [34, 66],
      [54, 60],
      [70, 70],
      [54, 82],
      [38, 78]
    ]),
    0.6
  );
  eye(g, 88, 31, 4.8);
  ink(g, 'rgba(240,120,150,.4)', E(80, 43, 6, 4));
}

/* ---------------- cutting the channels out of the card ---------------- */
const segDist = (x, y, a, b) => {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
  return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t);
};
/** how far (x, y) is outside everything that is carved; below 0: in it */
function carved(x, y) {
  let d = Math.hypot(x - A[0], y - SPRING_Y) - 0.13;
  for (const [name, line] of Object.entries(LINE))
    for (let i = 0; i < line.length - 1; i++) d = Math.min(d, segDist(x, y, line[i], line[i + 1]) - HALF[name]);
  // (P1's lip on the left, P3's on the right)
  d = Math.min(d, segDist(x, y, [-3.1, 3.01], [-3.36, 3.0]) - 0.08, segDist(x, y, [-2.8, 0.87], [-2.56, 0.86]) - 0.07);
  for (const p of Object.values(POOL)) {
    const r = 0.18,
      cx = (p.x0 + p.x1) / 2,
      cy = (p.y0 + p.top) / 2,
      qx = Math.abs(x - cx) - (p.x1 - p.x0) / 2 + r,
      qy = Math.abs(y - cy) - (p.top - p.y0) / 2 + r;
    d = Math.min(d, Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r);
  }
  // scissors, not a drill
  return d + 0.011 * Math.sin(x * 9 + 2) * Math.sin(y * 8 + 1);
}
/** the closed outlines where carved(x, y) = level (marching squares) */
function outlines(level) {
  const H = 0.05,
    X0 = -4,
    Y0 = 0.1,
    nx = 160,
    ny = 78,
    v = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) v.push(carved(X0 + i * H, Y0 + j * H) - level);
  const at = (i, j) => v[j * (nx + 1) + i],
    next = new Map(),
    pos = new Map();
  // a point on a cell's side, by the side's own name, so neighbouring cells share it
  const side = (i, j, up) => {
    const k = (j * (nx + 1) + i) * 2 + (up ? 1 : 0);
    if (!pos.has(k)) {
      const p = at(i, j),
        q = up ? at(i, j + 1) : at(i + 1, j),
        t = p / (p - q);
      pos.set(k, [X0 + (i + (up ? 0 : t)) * H, Y0 + (j + (up ? t : 0)) * H]);
    }
    return k;
  };
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      // round the cell: each side where it goes from in to out begins a stretch, from out to in ends one
      const c = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)].map(q => q < 0),
        s = [() => side(i, j, 0), () => side(i + 1, j, 1), () => side(i, j + 1, 0), () => side(i, j, 1)],
        from = [],
        to = [];
      for (let k = 0; k < 4; k++) {
        if (c[k] && !c[(k + 1) % 4]) from.push(s[k]());
        if (!c[k] && c[(k + 1) % 4]) to.push([k, s[k]()]);
      }
      from.forEach((f, k) => next.set(f, to[k % to.length][1]));
    }
  const loops = [];
  while (next.size) {
    const first = next.keys().next().value,
      loop = [];
    for (let k = first; next.has(k);) {
      loop.push(pos.get(k));
      const n = next.get(k);
      next.delete(k);
      k = n;
    }
    // (a point close on the last one is left out: the card's cut side needs no slivers)
    const L = loop.filter((p, i) => i === 0 || Math.hypot(p[0] - loop[i - 1][0], p[1] - loop[i - 1][1]) > 0.012);
    if (L.length > 8) loops.push(L);
  }
  return loops;
}
/** a closed outline bending smoothly through a few points */
function smooth(pts, k = 5) {
  const n = pts.length,
    out = [];
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [pts[(i + n - 1) % n], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]];
    for (let j = 0; j < k; j++) {
      const t = j / k;
      out.push(
        [0, 1].map(
          q =>
            0.5 *
            (2 * b[q] +
              (c[q] - a[q]) * t +
              (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t +
              (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t)
        )
      );
    }
  }
  return out;
}
/** falling water from one point to another: out, and faster and faster down */
const fall = (x0, y0, z0, x1, y1, z1) =>
  Array.from({ length: 7 }, (_, i) => {
    const t = i / 6;
    return [lerp(x0, x1, Math.pow(t, 0.8)), lerp(y0, y1, t * t), lerp(z0, z1, Math.min(1, t * 2.5)), 0, i ? 0 : 0.5];
  });

const DROPS = 120,
  // points across which a stretch's ribbon is drawn
  K = 20;

export function waterworks(S, o) {
  const { girl, uni, sfx } = S,
    { x: X, y: Y, z: Z } = o,
    [wx, wz] = S.at([X, Z]),
    net = flowNet(),
    R = rng(905);
  const g = new THREE.Group();
  g.position.set(X, Y, Z);
  g.userData.live = true;
  S.root.add(g);
  const P = (c, side) => paper(c, side ? { side: THREE.DoubleSide } : {});
  const put = (parent, m, z = 0, x = 0, y = 0) => {
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };
  const live = (parent = g) => {
    const q = new THREE.Group();
    q.userData.live = true;
    parent.add(q);
    return q;
  };

  /* ---------------- the rock: sheets of card one behind the other, the channels cut out of the front two ---------------- */
  const rock = new THREE.Group();
  g.add(rock);
  const FRONT = [
    [-4, 0],
    [-3.98, 1.3],
    [-3.92, 2.3],
    [-3.7, 3.1],
    [-3.3, 3.42],
    [-2.6, 3.55],
    [-1.9, 3.72],
    [-1.55, 3.95],
    [-1.0, 4.0],
    [-0.5, 3.86],
    [0.1, 3.52],
    [0.9, 3.36],
    [1.7, 3.3],
    [2.4, 3.5],
    [2.9, 3.86],
    [3.5, 3.84],
    [3.85, 3.55],
    [3.98, 2.6],
    [4, 1.2],
    [4, 0]
  ];
  put(rock, card(FRONT, 0.14, P(COL.face), P(COL.mid), outlines(0.05)), FACE_Z - 0.07);
  put(
    rock,
    card(
      FRONT.map(([a, b]) => [a * 0.995, b * 0.995]),
      0.1,
      P(COL.mid),
      P(COL.back),
      outlines(0)
    ),
    -0.19
  );
  put(
    rock,
    card(
      FRONT.map(([a, b]) => [a * 0.99, b * 0.99]),
      0.06,
      P(COL.back)
    ),
    -0.28
  );
  // behind it the mountain goes on: three more sheets, each its own peaks
  [
    [
      [-3.7, 0],
      [-3.75, 2.6],
      [-3.1, 3.6],
      [-2.5, 3.85],
      [-1.9, 3.7],
      [-0.6, 3.8],
      [0.4, 3.75],
      [1.2, 3.62],
      [2.0, 3.86],
      [2.6, 3.72],
      [3.4, 3.5],
      [3.8, 2.4],
      [3.8, 0]
    ],
    [
      [-3.4, 0],
      [-3.5, 2.2],
      [-2.9, 3.2],
      [-2.1, 3.95],
      [-1.4, 3.5],
      [0.2, 3.98],
      [1.0, 3.9],
      [1.7, 3.4],
      [2.9, 3.6],
      [3.5, 2.2],
      [3.5, 0]
    ],
    [
      [-2.9, 0],
      [-3.0, 1.9],
      [-1.8, 3.4],
      [0.6, 3.6],
      [2.2, 3.2],
      [3.1, 1.8],
      [3.1, 0]
    ]
  ].forEach((q, i) => put(rock, card(q, 0.24, P(COL.body[i]), P(COL.body[i])), -0.45 - i * 0.24));
  // a lower ledge in front, so the empty foot of the rock is folded too
  put(
    rock,
    card(
      [
        [-2.45, 0],
        [-2.4, 0.5],
        [-1.9, 0.92],
        [-1.1, 1.0],
        [-0.3, 0.86],
        [0.4, 0.95],
        [1.0, 0.8],
        [1.7, 0.9],
        [2.15, 0.6],
        [2.25, 0]
      ],
      0.1,
      P('#bbb3d3'),
      P(COL.mid)
    ),
    0.05
  );
  put(
    rock,
    card(
      [
        [-1.7, 0],
        [-1.5, 0.42],
        [-0.8, 0.6],
        [0.2, 0.48],
        [0.7, 0.3],
        [0.9, 0]
      ],
      0.08,
      P('#b0a7cb'),
      P(COL.mid)
    ),
    0.13
  );
  // moss over its shoulders, in one family of greens
  for (const [mx, my, w, c] of [
    [-3.45, 3.3, 0.7, 0],
    [-2.75, 3.52, 0.6, 1],
    [0.75, 3.38, 0.9, 0],
    [1.65, 3.3, 0.75, 1],
    [3.72, 3.62, 0.44, 0]
  ])
    put(
      rock,
      card(
        smooth([
          [-w / 2, 0.02],
          [-w / 4, 0.1],
          [w / 5, 0.11],
          [w / 2, 0.01],
          [w / 3, -0.12],
          [w / 8, -0.06],
          [-w / 8, -0.15],
          [-w / 3, -0.07]
        ]),
        0.12,
        P(c ? COL.moss2 : COL.moss)
      ),
      0.0,
      mx,
      my
    );
  // the stone dragon: his neck lies at the end of the lowest channel, his mouth hangs over the basin
  const stoneDragon = [
    [
      [
        [-1.55, 1.18],
        [-1.7, 1.02],
        [-2.05, 0.98],
        [-2.3, 1.05],
        [-2.35, 1.3],
        [-2.25, 1.55],
        [-1.95, 1.56],
        [-1.65, 1.5]
      ],
      COL.stone2,
      0.07,
      0.1
    ],
    // two long horns, swept back over his neck
    [
      [
        [-2.14, 1.56],
        [-1.92, 1.72],
        [-1.62, 1.92],
        [-1.98, 1.86],
        [-2.28, 1.68]
      ],
      COL.stone,
      0.05,
      0.13
    ],
    [
      [
        [-2.3, 1.62],
        [-2.08, 1.84],
        [-1.86, 2.06],
        [-2.2, 1.95],
        [-2.46, 1.7]
      ],
      COL.stone2,
      0.05,
      0.09
    ],
    // the lower jaw, a gap, and the head over it, a bump on its nose
    [
      [
        [-2.1, 1.06],
        [-2.5, 1.02],
        [-2.72, 1.1],
        [-2.74, 1.18],
        [-2.45, 1.2],
        [-2.1, 1.24]
      ],
      COL.stone2,
      0.1,
      0.17
    ],
    [
      [
        [-2.06, 1.22],
        [-2.02, 1.5],
        [-2.2, 1.7],
        [-2.4, 1.69],
        [-2.52, 1.57],
        [-2.64, 1.55],
        [-2.78, 1.62],
        [-2.88, 1.5],
        [-2.86, 1.38],
        [-2.72, 1.32],
        [-2.45, 1.33],
        [-2.3, 1.24]
      ],
      COL.stone,
      0.14,
      0.21
    ]
  ];
  // the plates along his back: they go on over the channel, smaller and smaller, so the channel is his body
  for (const [sx, sy, h] of [
    [-1.72, 1.52, 0.2],
    [-1.46, 1.55, 0.17],
    [-1.2, 1.55, 0.14],
    [-0.97, 1.57, 0.11]
  ])
    put(
      rock,
      card(
        [
          [-h * 0.75, -0.02],
          [h * 0.75, -0.02],
          [h * 0.55, h * 1.05]
        ],
        0.05,
        P(COL.stone2),
        P(COL.stone)
      ),
      0.04,
      sx,
      sy
    );
  for (const [q, c, t, z] of stoneDragon) put(rock, card(smooth(q), t, P(c), P(COL.stone2)), z);
  put(
    rock,
    card(
      smooth([
        [-2.44, 1.52],
        [-2.36, 1.56],
        [-2.28, 1.52],
        [-2.36, 1.49]
      ]),
      0.03,
      P('#8b8190')
    ),
    0.3
  );
  put(rock, card(circlePts(0.03, 3, 8), 0.03, P('#8b8190')), 0.3, -2.75, 1.47);

  // the pond at the foot, in a kerb of stones
  const pondIn = [
    [-3.95, 0],
    [3.95, 0],
    [3.95, 0.86],
    [-3.95, 0.86]
  ];
  rock.add(
    slab(pondIn, POND, 0.08, paper(COL.water, { extra: { emissive: COL.water, emissiveIntensity: 0.08 } }), P(COL.mid))
  );
  for (let k = 0, kx = -4.05; k < 7; k++) {
    const w = [1.15, 1.3, 1.05, 1.25, 1.1, 1.2, 0.99][k],
      h = 0.2 + (k % 3) * 0.02,
      m = new THREE.Mesh(new THREE.BoxGeometry(w - 0.04, h, 0.2), P(k % 2 ? COL.stone : '#d3cbbd'));
    m.castShadow = m.receiveShadow = true;
    put(rock, m, 0.94, kx + w / 2, h / 2);
    kx += w;
  }
  for (const s of [-1, 1]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.21, 0.84), P(COL.stone));
    m.castShadow = m.receiveShadow = true;
    put(rock, m, 0.43, s * 3.96, 0.105);
  }

  // the dams' wooden slides, the wheel's bearing, the ring where the chain goes into the wall
  for (const [dx, dy] of Object.values(DAM))
    for (const s of [-1, 1])
      put(
        rock,
        card(
          [
            [-0.03, -0.28],
            [0.03, -0.28],
            [0.03, 0.62],
            [-0.03, 0.62]
          ],
          0.08,
          P(COL.wood2)
        ),
        0.05,
        dx + s * 0.16,
        dy
      );
  {
    const W = [WHEEL[0] + 0.2, WHEEL[1]],
      ax = new THREE.Mesh(facet(new THREE.CylinderGeometry(0.05, 0.05, 0.55, 6)), P(COL.wood2));
    ax.rotation.x = Math.PI / 2;
    put(rock, ax, 0.22, W[0], W[1]);
    put(
      rock,
      card(
        smooth([
          [-0.17, 0],
          [0, 0.17],
          [0.17, 0],
          [0, -0.17]
        ]),
        0.06,
        P(COL.stone2)
      ),
      0.03,
      W[0],
      W[1]
    );
    put(
      rock,
      card(circlePts(0.15, 4, 14), 0.08, P(COL.stone), P(COL.stone2), [circlePts(0.075, 5, 12)]),
      0.04,
      ...RING
    );
    put(rock, card(circlePts(0.08, 6, 10), 0.02, P('#5d5670')), 0.01, ...RING);
  }

  const spotIn = [X - 0.85, Z + 1.6],
    SPOT = S.at(spotIn);
  const begin = () => {
    if (S.playing()) return;
    S.walkThen(
      ...SPOT,
      () => {
        if (S.playing() || Math.hypot(girl.x - SPOT[0], girl.z - SPOT[1]) > 0.7) return;
        idle = 0;
        S.play(toy);
      },
      0.6
    );
  };
  S.glue(rock);
  S.wall(X, Z - 0.02, 4.1, 1.05);

  /* ---------------- what moves ---------------- */
  const pipe = at => {
    const q = live();
    q.position.set(at[0], at[1], PIPE_Z);
    // half a bamboo: a high back wall, a low front one, and the water between them
    const L = PIPE + 0.05,
      wall = (top, z, c) =>
        put(
          q,
          card(
            smooth(
              [
                [-L, top],
                [0, top],
                [L, top],
                [L + 0.02, -0.06],
                [L - 0.06, -0.13],
                [0, -0.13],
                [-L + 0.06, -0.13],
                [-L - 0.02, -0.06]
              ],
              3
            ),
            0.03,
            P(c)
          ),
          z
        );
    wall(0.09, -0.07, COL.bamboo2);
    wall(0.0, 0.07, COL.bamboo);
    for (const kx of [-0.52, -0.2, 0.24, 0.56])
      put(
        q,
        card(
          [
            [-0.022, -0.14],
            [0.022, -0.14],
            [0.022, 0.015],
            [-0.022, 0.015]
          ],
          0.02,
          P(COL.bamboo2)
        ),
        0.095,
        kx
      );
    put(q, card(circlePts(0.1, 8, 14), 0.04, P(COL.gold), P('#c2923a')), 0.12, 0, -0.06);
    put(q, card(circlePts(0.04, 9, 10), 0.02, P(COL.wood2)), 0.15, 0, -0.06);
    S.glue(q);
    return { g: q, at, ang: 0, shake: 0 };
  };
  const pipes = { a: pipe(A), b: pipe(B) };
  const dam = ([dx, dy]) => {
    const q = live();
    q.position.set(dx, dy, 0.08);
    put(
      q,
      card(
        [
          [-0.15, -0.24],
          [0.15, -0.24],
          [0.15, 0.24],
          [-0.15, 0.24]
        ],
        0.06,
        P(COL.wood),
        P(COL.wood2)
      )
    );
    for (const s of [-1, 1])
      put(
        q,
        card(
          [
            [-0.15, -0.035],
            [0.15, -0.035],
            [0.15, 0.035],
            [-0.15, 0.035]
          ],
          0.03,
          P(COL.wood2)
        ),
        0.04,
        0,
        s * 0.16
      );
    put(q, card(circlePts(0.105, 11, 16), 0.07, P(COL.gold), P('#c2923a')), 0.09);
    S.glue(q);
    return { g: q, shake: 0 };
  };
  const dams = { d1: dam(DAM.d1), d2: dam(DAM.d2) };

  const stoneG = live();
  put(stoneG, card(smooth(blob(0, 0, 0.2, 0.17, 77, 9, 0.09), 3), 0.14, P(COL.loose), P(COL.loose2)));
  put(stoneG, card(smooth(blob(-0.02, 0.02, 0.13, 0.1, 78, 8, 0.09), 3), 0.04, P('#e7bda4'), P(COL.loose2)), 0.085);
  S.glue(stoneG);
  const stone = { x: SLOT[0], y: SLOT[1], z: 0.0, vy: 0, to: null, shake: 0 };

  const iceG = live();
  iceG.position.set(ICE[0], ICE[1], 0);
  put(
    iceG,
    card(
      [
        [-0.25, 0.14],
        [-0.1, 0.2],
        [0.13, 0.17],
        [0.26, 0.08],
        [0.23, -0.09],
        [0.15, -0.26],
        [0.09, -0.12],
        [0.02, -0.38],
        [-0.06, -0.12],
        [-0.13, -0.24],
        [-0.22, -0.08]
      ],
      0.16,
      P('#d3e8ec'),
      P('#b7d6de')
    )
  );
  put(
    iceG,
    card(
      [
        [-0.14, 0.09],
        [0.0, 0.14],
        [0.05, 0.02],
        [-0.08, -0.04]
      ],
      0.04,
      P('#eef6f4'),
      P('#d3e8ec')
    ),
    0.09
  );
  put(
    iceG,
    card(
      [
        [0.09, 0.09],
        [0.19, 0.05],
        [0.14, -0.06],
        [0.08, -0.01]
      ],
      0.04,
      P('#eef6f4'),
      P('#d3e8ec')
    ),
    0.09
  );
  S.glue(iceG);

  // the bucket: its front has a tall window, so she sees how full it is
  const bucketG = live(),
    body = [
      [-0.4, 0],
      [0.4, 0],
      [0.31, -DEEP],
      [-0.31, -DEEP]
    ];
  put(bucketG, card(body, 0.04, P('#6f5340')), -0.13);
  put(
    bucketG,
    card(body, 0.05, P(COL.wood), P(COL.wood2), [
      [
        [-0.29, -0.09],
        [0.29, -0.09],
        [0.235, -0.51],
        [-0.235, -0.51]
      ]
    ]),
    0.1
  );
  for (const [ty, w] of [
    [-0.05, 0.405],
    [-0.56, 0.33]
  ])
    put(
      bucketG,
      card(
        [
          [-w, 0.03],
          [w, 0.03],
          [w - 0.01, -0.03],
          [-w + 0.01, -0.03]
        ],
        0.03,
        P(COL.gold),
        P('#c2923a')
      ),
      0.14,
      0,
      ty
    );
  {
    const arc = r =>
      Array.from({ length: 13 }, (_, i) => [Math.cos((i / 12) * Math.PI) * r, Math.sin((i / 12) * Math.PI) * r * 1.05]);
    put(bucketG, card([...arc(0.4), ...arc(0.35).reverse()], 0.04, P(COL.iron)));
  }
  S.glue(bucketG);
  const pailW = new THREE.Mesh(
    new THREE.PlaneGeometry(0.62, 1),
    paper(COL.water, { extra: { emissive: COL.water, emissiveIntensity: 0.08 } })
  );
  pailW.receiveShadow = true;
  bucketG.add(pailW);
  const pailFoam = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.035), P('#e6f3f0'));
  bucketG.add(pailFoam);

  // the wheel the chain runs over, toothed; and the catch above it
  const wheelG = live();
  wheelG.position.set(WHEEL[0] + 0.2, WHEEL[1], BUCKET_Z);
  {
    const teeth = [];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 6.2832;
      teeth.push([Math.cos(a) * 0.29, Math.sin(a) * 0.29], [Math.cos(a + 0.12) * 0.2, Math.sin(a + 0.12) * 0.2]);
    }
    put(wheelG, card(teeth, 0.05, P('#c79a66'), P(COL.wood2)), 0.09);
    put(wheelG, card(circlePts(0.17, 12, 18), 0.12, P(COL.wood), P(COL.wood2)));
    put(wheelG, card(circlePts(0.06, 13, 10), 0.05, P(COL.gold)), 0.13);
    for (let i = 0; i < 3; i++)
      put(
        wheelG,
        card(circlePts(0.026, 14, 8), 0.02, P(COL.wood2)),
        0.12,
        Math.cos(i * 2.09) * 0.12,
        Math.sin(i * 2.09) * 0.12
      );
    S.glue(wheelG);
  }
  const catchG = live();
  catchG.position.set(WHEEL[0] + 0.62, WHEEL[1] + 0.32, BUCKET_Z + 0.09);
  put(
    catchG,
    card(
      smooth([
        [0.07, 0.06],
        [0.08, -0.05],
        [-0.1, -0.08],
        [-0.32, -0.12],
        [-0.3, 0.0],
        [-0.1, 0.05]
      ]),
      0.07,
      P(COL.gold),
      P('#c2923a')
    )
  );
  put(catchG, card(circlePts(0.035, 15, 8), 0.03, P(COL.wood2)), 0.05);
  S.glue(catchG);

  // (so far in front of the rock their shadows are only dark stripes and stains on it)
  for (const q of [wheelG, catchG, pipes.a.g, pipes.b.g]) q.traverse(m => (m.castShadow = false));

  const LINKS = 42,
    links = new THREE.InstancedMesh(new THREE.TorusGeometry(0.05, 0.017, 5, 9), P(COL.iron), LINKS);
  links.frustumCulled = false;
  g.add(links);

  /* the yellow duck */
  const duckG = live(),
    duckM = (() => {
      const t = new THREE.CanvasTexture(cutout(128, 100, drawDuck, PAPER, 2));
      t.colorSpace = THREE.SRGBColorSpace;
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(0.5, 0.39),
        new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, roughness: 0.95, side: THREE.DoubleSide })
      );
      m.castShadow = true;
      m.position.y = 0.11;
      duckG.add(m);
      return m;
    })();
  const duck = {
    at: 'pool',
    name: 'p1',
    s: 0,
    x: -2.5,
    y: 2.9,
    z: 0,
    vx: 0.1,
    vy: 0,
    wait: 0,
    face: 1,
    shake: 0,
    to: null
  };

  /* ---------------- the water's paper: every stretch a ribbon in one mesh, every pool a sheet in another ---------------- */
  const NAMES = Object.keys(net.edges),
    FOAM = Object.keys(POOL),
    strips = NAMES.length + FOAM.length,
    rg = new THREE.BufferGeometry(),
    rp = new Float32Array(strips * K * 2 * 3),
    ru = new Float32Array(strips * K * 2 * 2),
    rn = new Float32Array(strips * K * 2 * 3),
    ri = [];
  for (let s = 0; s < strips; s++)
    for (let i = 0; i < K; i++) {
      const v = (s * K + i) * 2;
      rn[v * 3 + 2] = rn[v * 3 + 5] = 1;
      if (i < K - 1) ri.push(v, v + 1, v + 2, v + 1, v + 3, v + 2);
    }
  rg.setAttribute('position', new THREE.BufferAttribute(rp, 3).setUsage(THREE.DynamicDrawUsage));
  rg.setAttribute('uv', new THREE.BufferAttribute(ru, 2).setUsage(THREE.DynamicDrawUsage));
  rg.setAttribute('normal', new THREE.BufferAttribute(rn, 3));
  rg.setIndex(ri);
  const map = streaks(),
    ribbons = new THREE.Mesh(
      rg,
      new THREE.MeshStandardMaterial({
        map,
        roughness: 0.85,
        side: THREE.DoubleSide,
        emissive: '#7cbbc8',
        emissiveIntensity: 0.1
      })
    );
  ribbons.frustumCulled = false;
  ribbons.receiveShadow = true;
  g.add(ribbons);
  const M = 14,
    pg = new THREE.BufferGeometry(),
    pp = new Float32Array(FOAM.length * M * 2 * 3),
    pu = new Float32Array(FOAM.length * M * 2 * 2),
    pn = new Float32Array(FOAM.length * M * 2 * 3),
    pi = [];
  for (let s = 0; s < FOAM.length; s++)
    for (let i = 0; i < M; i++) {
      const v = (s * M + i) * 2;
      pn[v * 3 + 2] = pn[v * 3 + 5] = 1;
      if (i < M - 1) pi.push(v, v + 1, v + 2, v + 1, v + 3, v + 2);
    }
  pg.setAttribute('position', new THREE.BufferAttribute(pp, 3).setUsage(THREE.DynamicDrawUsage));
  pg.setAttribute('uv', new THREE.BufferAttribute(pu, 2).setUsage(THREE.DynamicDrawUsage));
  pg.setAttribute('normal', new THREE.BufferAttribute(pn, 3));
  pg.setIndex(pi);
  const sheets = new THREE.Mesh(
    pg,
    paper(COL.water, { side: THREE.DoubleSide, extra: { emissive: COL.water, emissiveIntensity: 0.08 } })
  );
  sheets.frustumCulled = false;
  sheets.receiveShadow = true;
  g.add(sheets);

  const surface = p => POOL[p].y0 + 0.02 + net.level(p) * (POOL[p].y1 - POOL[p].y0 - 0.02);
  let sag = 0,
    drop = 0;
  const rim = () => RIM - sag - drop,
    pailTop = () => rim() - DEEP + 0.07 + net.level('bucket') * (DEEP - 0.14);
  /** a point on a pipe's floor, s from -1 (its left tip) to 1 */
  const onPipe = (k, s) => {
    const q = pipes[k],
      c = Math.cos(q.ang),
      n = Math.sin(q.ang);
    return [q.at[0] + s * PIPE * c + n * 0.06, q.at[1] + s * PIPE * n - c * 0.06, PIPE_Z, 0, 1];
  };
  const pipeWay = (k, s) => [0, 0.35, 0.7, 1].map(q => onPipe(k, s * q));
  const chan = name => LINE[name].map(([a, b]) => [a, b, WET_Z, -HALF[name] + 0.01, 1]);
  const FIXED = {
    r1: chan('r1'),
    r2: chan('r2'),
    d1: chan('d1'),
    f: chan('f'),
    i1: chan('i1'),
    i2: chan('i2'),
    d2: chan('d2')
  };
  // each stretch's line now: [x, y, z, where its floor is under that line, does it lie on a floor (1) or fall (0)]; and from
  // which part of it the water (and the duck) falls freely
  const WAYS = {
    spring: () => [fall(A[0], SPRING_Y, -0.1, A[0], onPipe('a', 0)[1] + 0.02, PIPE_Z), 0],
    aL: () => {
      const e = onPipe('a', -1.04);
      return [[...pipeWay('a', -1.04), ...fall(e[0], e[1] + 0.05, PIPE_Z, e[0] - 0.07, surface('p1'), FRONT_Z)], 0.6];
    },
    aR: () => {
      const e = onPipe('a', 1.04);
      return [[...pipeWay('a', 1.04), ...fall(e[0], e[1] + 0.05, PIPE_Z, e[0] + 0.05, 2.87, FRONT_Z)], 0.72];
    },
    r1: () => [FIXED.r1, 1],
    r2: () => [[...FIXED.r2, ...fall(1.52, 2.7, WET_Z, 1.62, Math.min(2.68, surface('p2')), WET_Z)], 0.6],
    s1: () => [fall(0.25, 2.8, 0.12, 0.25, onPipe('b', 0.06)[1] + 0.03, PIPE_Z), 0],
    d1: () => [[...FIXED.d1, ...fall(0.0, 2.12, WET_Z, 0.12, onPipe('b', 0)[1] + 0.03, PIPE_Z)], 0.85],
    bL: () => {
      const e = onPipe('b', -1.04);
      return [[...pipeWay('b', -1.04), ...fall(e[0], e[1] + 0.05, PIPE_Z, e[0] - 0.06, 1.44, FRONT_Z)], 0.72];
    },
    bR: () => {
      const e = onPipe('b', 1.04);
      return [[...pipeWay('b', 1.04), ...fall(e[0], e[1] + 0.05, PIPE_Z, e[0] + 0.03, 1.48, FRONT_Z)], 0.72];
    },
    f: () => [FIXED.f, 1],
    // the more there is, the further he spits
    spit: () => {
      const q = Math.sqrt(clamp(net.flow('spit', 0.2), 0, 1));
      return [fall(MOUTH[0], MOUTH[1], 0.16, MOUTH[0] - 0.16 - q * 0.42, surface('p3'), FRONT_Z), 0];
    },
    i1: () => [FIXED.i1, 1],
    i2: () => [[...FIXED.i2, ...fall(2.5, 1.33, WET_Z + 0.1, 2.72, Math.min(1.3, pailTop()), BUCKET_Z)], 0.72],
    s2: () => [fall(1.17, 1.46, 0.12, 1.17, POND, 0.42), 0],
    // (shut and brimming it runs over the board and down behind its rail)
    d2: () =>
      net.d2 < 0.05
        ? [
            [
              [2.24, 2.6, 0.02, 0, 0.5],
              [2.5, 2.61, 0.02, 0, 0.5],
              ...fall(2.56, 2.6, 0.03, 2.7, 1.95, 0.06),
              ...fall(2.7, 1.93, 0.06, 2.88, pailTop(), BUCKET_Z)
            ],
            0.2
          ]
        : [[...FIXED.d2, ...fall(2.62, 1.99, WET_Z + 0.1, 2.88, pailTop(), BUCKET_Z)], 0.35],
    ov1: () => [fall(-3.28, 2.99, FRONT_Z, -3.46, surface('p3'), FRONT_Z), 0],
    ov3: () => [fall(-2.6, 0.84, FRONT_Z, -2.48, POND, 0.4), 0],
    ovb: () => [fall(BX + 0.38, rim() - 0.03, BUCKET_Z + 0.08, BX + 0.52, POND, 0.5), 0]
  };
  const lines = {};
  function layLines() {
    for (const n of NAMES) {
      const [pts, loose] = WAYS[n]();
      const l = [0];
      for (let i = 1; i < pts.length; i++)
        l.push(l[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      lines[n] = { pts, l, len: l[l.length - 1] || 1e-3, loose };
    }
  }
  /** the point k (0..1) along a stretch, and which way it runs there */
  const along = (n, k, to = [0, 0, 0, 0, 0, 1, 0]) => {
    const { pts, l, len } = lines[n],
      d = clamp(k, 0, 1) * len;
    let i = 1;
    while (i < pts.length - 1 && l[i] < d) i++;
    const a = pts[i - 1],
      b = pts[i],
      t = clamp((d - l[i - 1]) / (l[i] - l[i - 1] || 1), 0, 1);
    for (let j = 0; j < 5; j++) to[j] = a[j] + (b[j] - a[j]) * t;
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      h = Math.hypot(dx, dy) || 1;
    to[5] = dx / h;
    to[6] = dy / h;
    return to;
  };
  const wide = f => (f < 0.006 ? 0 : 0.03 + 0.165 * Math.sqrt(f));
  let time = 0;
  const tmp = [0, 0, 0, 0, 0, 1, 0];
  function drawWater() {
    NAMES.forEach((n, s) => {
      const len = lines[n].len,
        n0 = net.edges[n].n;
      for (let i = 0; i < K; i++) {
        const k = i / (K - 1),
          v = (s * K + i) * 2,
          f = (net.flow(n, k) + net.flow(n, Math.max(0, k - 1 / n0)) + net.flow(n, Math.min(1, k + 1 / n0))) / 3,
          [x, y, z, floor, lies, dx, dy] = along(n, k, tmp),
          w = wide(f),
          cy = y + lies * (floor + w / 2),
          u = k * len * 0.9 - time * (lies > 0.5 ? 0.9 : 1.5);
        rp[v * 3] = x - (dy * w) / 2;
        rp[v * 3 + 1] = cy + (dx * w) / 2;
        rp[v * 3 + 3] = x + (dy * w) / 2;
        rp[v * 3 + 4] = cy - (dx * w) / 2;
        rp[v * 3 + 2] = rp[v * 3 + 5] = z;
        ru[v * 2] = ru[v * 2 + 2] = u;
        ru[v * 2 + 1] = 0.85;
        ru[v * 2 + 3] = 0.03;
      }
    });
    FOAM.forEach((p, j) => {
      const q = POOL[p],
        has = net.pools[p].v > 0.02,
        top = surface(p),
        low = has ? q.y0 - 0.1 : top,
        busy =
          p === 'p1'
            ? net.flow('aL', 0.9)
            : p === 'p2'
              ? net.flow('r2', 0.9)
              : net.flow('ov1', 0.9) + net.flow('spit', 0.9);
      for (let i = 0; i < M; i++) {
        const x = lerp(q.x0 - 0.06, q.x1 + 0.06, i / (M - 1)),
          y = top + (has ? Math.sin(time * 3.2 + x * 7) * (0.006 + 0.012 * Math.min(1, busy)) : 0),
          v = (j * M + i) * 2;
        pp.set([x, y, WET_Z, x, low, WET_Z], v * 3);
        pu.set([x, y, x, low], v * 2);
      }
      for (let i = 0; i < K; i++) {
        const x = lerp(q.x0 - 0.06, q.x1 + 0.06, i / (K - 1)),
          y = top + (has ? Math.sin(time * 3.2 + x * 7) * (0.006 + 0.012 * Math.min(1, busy)) : 0),
          v = ((NAMES.length + j) * K + i) * 2,
          h = has ? 0.016 : 0;
        rp.set([x, y + h, WET_Z + 0.006, x, y - h, WET_Z + 0.006], v * 3);
        ru.set([x, 0.97, x, 0.93], v * 2);
      }
    });
    rg.attributes.position.needsUpdate = rg.attributes.uv.needsUpdate = true;
    pg.attributes.position.needsUpdate = pg.attributes.uv.needsUpdate = true;
  }

  /* ---------------- drops, steam and warm breath: one set of little paper rounds ---------------- */
  const drops = new THREE.InstancedMesh(new THREE.CircleGeometry(0.035, 7), P('#ffffff', true), DROPS),
    bits = Array.from({ length: DROPS }, () => ({ t: 0, life: 0 })),
    mat4 = new THREE.Matrix4(),
    quat = new THREE.Quaternion(),
    v3 = new THREE.Vector3(),
    s3 = new THREE.Vector3(),
    colr = new THREE.Color(),
    Zax = new THREE.Vector3(0, 0, 1);
  drops.frustumCulled = false;
  for (let i = 0; i < DROPS; i++) {
    drops.setMatrixAt(i, mat4.makeScale(0, 0, 0));
    drops.setColorAt(i, colr.set('#dcefee'));
  }
  g.add(drops);
  let nextBit = 0;
  const bit = (x, y, z, vx, vy, col, life, size = 1, pull = 6, grow = 0) => {
    const i = nextBit++ % DROPS;
    Object.assign(bits[i], { x, y, z, vx, vy, life, t: 0, size, pull, grow });
    drops.setColorAt(i, colr.set(col));
    drops.instanceColor.needsUpdate = true;
  };
  const BLUE = ['#dcefee', '#a5d5da', '#8cc6d1'],
    WARM = ['#f2c65c', '#ec9a5e', '#f6dfa6', '#e98f8f'];
  const splash = (x, y, z, n, v = 1) => {
    for (let i = 0; i < n; i++)
      bit(
        x + (R() - 0.5) * 0.1,
        y,
        z + 0.02,
        (R() - 0.5) * 1.3 * v,
        (0.6 + R() * 0.8) * v,
        BLUE[i % 3],
        0.4,
        0.8 + R() * 0.6
      );
  };
  function stepBits(dt) {
    for (let i = 0; i < DROPS; i++) {
      const b = bits[i];
      if (b.t >= b.life) continue;
      b.t += dt;
      b.vy -= b.pull * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      const k = b.t / b.life,
        s = k >= 1 ? 0 : b.size * (1 + b.grow * k) * Math.min(1, (1 - k) * 3);
      quat.setFromAxisAngle(Zax, b.t * 4);
      drops.setMatrixAt(i, mat4.compose(v3.set(b.x, b.y, b.z), quat, s3.set(s, s, s)));
    }
    drops.instanceMatrix.needsUpdate = true;
  }
  // where water lands on something, drops jump up
  const LANDS = ['aL', 'aR', 's1', 'bL', 'bR', 'spit', 's2', 'ov1', 'ov3', 'ovb', 'i2', 'd2', 'r2', 'spring'];
  const owed = Object.fromEntries(LANDS.map(n => [n, 0]));
  function spatter(dt) {
    for (const n of LANDS) {
      const f = net.flow(n, 1);
      if (f < 0.02) continue;
      owed[n] += dt * (1.5 + f * 5);
      if (owed[n] < 1) continue;
      owed[n] = 0;
      const p = along(n, 1, tmp);
      splash(p[0], p[1], p[2], 1, 0.6 + f * 0.4);
    }
    // the bucket's leak: drops from its bottom, more the fuller it is
    const l = net.pools.bucket.v > 0.03 ? net.level('bucket') : 0;
    leak += dt * (l ? 2 + l * 9 : 0);
    if (leak > 1) {
      leak = 0;
      bit(BX - 0.12, rim() - DEEP - 0.02, BUCKET_Z + 0.1, 0, -0.2, BLUE[1], 0.42, 1.1);
    }
  }
  let leak = 0,
    drip = 0;

  /* ---------------- the chain ---------------- */
  const chainAt = [];
  function layChain() {
    const tight = clamp(drop / SINK, 0, 1),
      pts = [
        [BX, rim() + 0.4],
        [BX, WHEEL[1]]
      ],
      cx = WHEEL[0] + 0.2;
    for (let i = 1; i <= 6; i++) {
      const a = Math.PI - (i / 6) * 2.0;
      pts.push([cx + Math.cos(a) * 0.2, WHEEL[1] + Math.sin(a) * 0.2]);
    }
    const e = pts[pts.length - 1],
      slack = 0.34 * (1 - tight) - sag * 0.5;
    for (let i = 1; i <= 8; i++) {
      const t = i / 8;
      pts.push([
        lerp(e[0], RING[0], t),
        lerp(e[1], RING[1], t) -
          slack * 4 * t * (1 - t) -
          (tight >= 1 ? hum * Math.sin(time * 60) * 0.02 * Math.sin(t * Math.PI) : 0)
      ]);
    }
    let i = 1,
      left = 0,
      n = 0;
    chainAt.length = 0;
    for (let d = 0; n < LINKS; d += 0.082) {
      while (i < pts.length && d - left > Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])) {
        left += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        i++;
      }
      if (i >= pts.length) break;
      const a = pts[i - 1],
        b = pts[i],
        h = Math.hypot(b[0] - a[0], b[1] - a[1]),
        t = (d - left) / h,
        x = lerp(a[0], b[0], t),
        back = clamp((x - 3.4) / 0.42, 0, 1);
      quat.setFromAxisAngle(Zax, Math.atan2(b[1] - a[1], b[0] - a[0]));
      if (n % 2) quat.multiply(edgeOn);
      links.setMatrixAt(
        n++,
        mat4.compose(v3.set(x, lerp(a[1], b[1], t), lerp(BUCKET_Z, 0.06, back)), quat, s3.set(1.25, 0.8, 1))
      );
    }
    links.count = n;
    links.instanceMatrix.needsUpdate = true;
  }
  const edgeOn = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), 1.15);
  let hum = 0;

  /* ---------------- the baby dragon: he sits at the rock's east side; asked about the ice, he trots over and breathes ---------------- */
  let drake = null,
    mine = false,
    oldAct = null,
    dMode = 'seat',
    dt_ = 0,
    puff = 0,
    way = null,
    melting = false;
  const SEAT = [wx + 4.62, wz + 1.0],
    WARMAT = [wx + 2.45, wz + 1.35];
  const given = typeof o.dragon === 'function' ? o.dragon() : o.dragon;
  if (given) drake = given.f || given;
  else {
    drake = S.figure('waterdraakje', ANIMALS2.draakje);
    [drake.x, drake.z] = SEAT;
    drake.face = -1;
    mine = true;
    drake.onTap = () => {
      if (S.playing()) return;
      puff = 1;
      sfx.puff();
      smoke();
    };
  }
  const dragonAct = () => drake.setFrame(dMode === 'blow' && dt_ > 0.3 ? 2 : puff > 0 ? 1 : 0);
  const hold = () => {
    if (oldAct) return;
    // (no ground beside the rock: he sits before its corner)
    if (S.heightAt(...SEAT) === null) SEAT.splice(0, 2, wx + 3.7, wz + 1.6);
    oldAct = drake.act || (() => {});
    drake.act = dragonAct;
    way = null;
  };
  const letGo = () => {
    if (oldAct && !mine) {
      drake.act = oldAct;
      oldAct = null;
    }
    drake.walking = false;
    way = null;
    dMode = 'seat';
  };
  if (mine) oldAct = drake.act = dragonAct;
  const muzzle = () => [drake.x + drake.face * 0.42 - wx, 0.62, drake.z - wz];
  function smoke() {
    const [mx, my, mz] = muzzle();
    for (let i = 0; i < 6; i++)
      bit(
        mx,
        my,
        mz + 0.1,
        drake.face * (0.3 + R() * 0.4),
        0.3 + R() * 0.4,
        i % 2 ? '#e9e4dc' : '#d8d2c8',
        1.0 + R() * 0.4,
        1.4,
        -0.3,
        1.4
      );
  }
  const trot = (to, dt) => {
    if (!way || way.to !== to) way = { to, pts: [...S.wayFor(drake, ...to), to] };
    const q = way.pts[0],
      dx = q[0] - drake.x,
      dz = q[1] - drake.z,
      d = Math.hypot(dx, dz),
      st = 2.4 * dt;
    if (d <= st) {
      drake.x = q[0];
      drake.z = q[1];
      if (way.pts.length > 1) {
        way.pts.shift();
        return false;
      }
      drake.walking = false;
      return true;
    }
    drake.x += (dx / d) * st;
    drake.z += (dz / d) * st;
    drake.walking = true;
    if (Math.abs(dx) > 0.05) drake.face = Math.sign(dx);
    if (!(drake.hop > 0)) drake.hopV = 1.3;
    return false;
  };
  function stepDragon(dt) {
    puff = Math.max(0, puff - dt);
    if (!oldAct) return;
    dt_ += dt;
    if (dMode === 'seat') {
      if (trot(SEAT, dt)) drake.face = -1;
    } else if (dMode === 'go') {
      if (trot(WARMAT, dt)) {
        dMode = 'blow';
        dt_ = 0;
        drake.face = -1;
        sfx.sniff();
      }
    } else if (dMode === 'blow') {
      drake.face = -1;
      if (dt_ > 0.35 && dt_ - dt <= 0.35) sfx.whoosh();
      if (dt_ > 0.35 && dt_ < 3.4) {
        warmth += dt * 26;
        const [mx, my, mz] = muzzle();
        while (warmth > 1) {
          warmth--;
          const T = 0.5 + R() * 0.15;
          bit(
            mx,
            my,
            mz + 0.05,
            (ICE[0] - mx + (R() - 0.5) * 0.3) / T,
            (ICE[1] - my + (R() - 0.5) * 0.25) / T,
            WARM[Math.floor(R() * 4)],
            T,
            1.3,
            0,
            1.2
          );
        }
        if (dt_ > 0.8) melting = true;
      }
      if (dt_ > 3.7) {
        dMode = 'seat';
        dt_ = 0;
        drake.hopV = 2;
      }
    }
  }
  let warmth = 0;
  const askDragon = () => {
    if (melting || net.melt > 0) return;
    iceShake = 1;
    if (dMode !== 'seat') return;
    sfx.peep();
    drake.hopV = 1.8;
    dMode = 'go';
    dt_ = 0;
  };
  let iceShake = 0;

  /* ---------------- her finger ---------------- */
  const world = (x, y, z) => S.onScreen(wx + x, Y + y, wz + z);
  const facePlane = new THREE.Vector3(wx, Y + 2, wz + 0.1);
  /** where the finger is on the rock's face, in the rock's measure */
  const onFace = (cx, cy) => {
    const p = S.fingerAt(cx, cy, facePlane);
    return p ? [p.x - wx, p.y - Y] : null;
  };
  let grab = null,
    pointer = -1,
    idle = 0,
    creak = 0,
    swing = 0;
  const dist = (cx, cy, p) => (p ? Math.hypot(cx - p[0], cy - p[1]) : 1e9);
  const toBar = (cx, cy, a, b) => segDist(cx, cy, a, b);
  /** what she can take hold of near the finger: the nearest, each with its own generous reach (points on the screen) */
  function pick(cx, cy) {
    let best = null,
      bd = 1;
    const see = (k, d, reach) => {
      if (d / reach < bd) {
        bd = d / reach;
        best = k;
      }
    };
    see('duck', dist(cx, cy, world(duck.x, duck.y + 0.12, duck.z)), 36);
    see('stone', dist(cx, cy, world(stone.x, stone.y, stone.z)), 36);
    for (const k of ['a', 'b']) see(k, toBar(cx, cy, world(...onPipe(k, -1)), world(...onPipe(k, 1))), 32);
    for (const k of ['d1', 'd2'])
      see(
        k,
        toBar(
          cx,
          cy,
          world(DAM[k][0], DAM[k][1] + net[k] * RISE - 0.15, 0.1),
          world(DAM[k][0], DAM[k][1] + net[k] * RISE + 0.15, 0.1)
        ),
        32
      );
    if (net.melt < 0.9) see('ice', dist(cx, cy, world(ICE[0], ICE[1] - 0.05, 0.05)), 38);
    see('bucket', dist(cx, cy, world(BX, rim() - 0.3, BUCKET_Z)), 40);
    see('drake', dist(cx, cy, S.onScreen(drake.x, Y + 0.45, drake.z)), 38);
    return best;
  }
  const lean = (k, [fx, fy]) => {
    // (close to its middle a finger's width would swing it wildly: there it counts as a little way out)
    const dx = fx - pipes[k].at[0],
      s = grab.side,
      far = Math.max(0.35, dx * s);
    return Math.atan2((fy - pipes[k].at[1]) * s, far);
  };
  function take(k, cx, cy) {
    // (a second finger takes over: what the first one held is let go where it is)
    release();
    const p = onFace(cx, cy);
    if (!p) return;
    idle = 0;
    creak = 0;
    grab = { k, id: pointer, x0: cx, y0: cy, moved: false, click: 0 };
    if (pipes[k]) pipes[k].to = undefined;
    if (dams[k]) dams[k].to = undefined;
    if (k === 'a' || k === 'b') {
      grab.side = p[0] < pipes[k].at[0] ? -1 : 1;
      grab.off = pipes[k].ang - lean(k, p);
      grab.last = pipes[k].ang;
    } else if (k === 'd1' || k === 'd2') {
      grab.off = net[k] - p[1] / RISE;
      grab.last = net[k];
    }
  }
  function drag(cx, cy) {
    if (!grab) return;
    if (!grab.moved && Math.hypot(cx - grab.x0, cy - grab.y0) < 7) return;
    const p = onFace(cx, cy),
      k = grab.k;
    if (!p) return;
    if (!grab.moved) {
      grab.moved = true;
      if (k === 'stone') {
        net.stone = 'held';
        stone.to = null;
        sfx.knock();
      }
      if (k === 'duck') {
        duck.at = 'held';
        duck.to = null;
        sfx.squeak();
      }
    }
    if (k === 'a' || k === 'b') {
      pipes[k].ang = clamp(lean(k, p) + grab.off, -LEAN, LEAN);
      net[k] = pipes[k].ang / (2 * SPLIT);
      if (Math.abs(pipes[k].ang - grab.last) > 0.12) {
        grab.last = pipes[k].ang;
        sfx.knock();
      }
    } else if (k === 'd1' || k === 'd2') {
      net[k] = clamp(p[1] / RISE + grab.off, 0, 1);
      if (Math.abs(net[k] - grab.last) > 0.3) {
        grab.last = net[k];
        sfx.knock();
      }
    } else if (k === 'stone' || k === 'duck') {
      const t = k === 'stone' ? stone : duck;
      t.x = clamp(p[0], -3.9, 3.9);
      t.y = clamp(p[1] + (k === 'duck' ? 0.02 : 0.05), 0.15, 3.95);
      t.z = 0.5;
    } else if (k === 'bucket') swing = clamp((p[0] - BX) * 0.5, -0.16, 0.16);
  }
  /** let go; `tapped`: it was her finger that lifted, so a touch that never moved was a tap */
  function release(tapped) {
    if (!grab) return;
    const { k, moved } = grab;
    grab = null;
    if (moved) {
      if (k === 'stone') dropStone();
      else if (k === 'duck') dropDuck();
      return;
    }
    if (!tapped) return;
    // only touched: it moves a little under her finger, so she feels that it is loose
    // (and what can only go to and fro goes over at a tap, as every handle in the game does: `to`, in the step)
    if (k === 'a' || k === 'b') pipes[k].to = pipes[k].ang > 0 ? -LEAN : LEAN;
    else if (k === 'd1' || k === 'd2') dams[k].to = net[k] > 0.5 ? 0 : 1;
    else if (k === 'stone') stone.shake = 1;
    else if (k === 'duck') {
      duck.shake = 1;
      sfx.quack();
    } else if (k === 'ice') askDragon();
    else if (k === 'bucket') {
      swing = 0.13;
      sfx.squeak();
    } else if (k === 'drake' && dMode === 'seat') {
      puff = 0.9;
      sfx.puff();
      smoke();
    }
    if (['a', 'b', 'd1', 'd2', 'stone'].includes(k)) sfx.knock();
  }
  // (paper.js tells a toy where a finger comes down, not where it goes: that is listened for here)
  addEventListener('pointerdown', e => (pointer = e.pointerId), true);
  addEventListener('pointermove', e => grab && grab.id === e.pointerId && drag(e.clientX, e.clientY));
  addEventListener('pointerup', e => grab && grab.id === e.pointerId && release(true));
  addEventListener('pointercancel', e => grab && grab.id === e.pointerId && release());
  addEventListener('blur', () => release());

  /** what lies straight under a point: the highest pool, the bucket, or else the pond */
  const under = (x, y) => {
    let best = 'pond',
      h = POND;
    for (const [n, q] of Object.entries(POOL))
      if (x > q.x0 - 0.12 && x < q.x1 + 0.12 && y > q.y0 && q.y0 > h) {
        best = n;
        h = q.y0;
      }
    if (Math.abs(x - BX) < 0.44 && y > rim() - 0.35 && rim() - DEEP > h - 0.3) best = 'bucket';
    return best;
  };
  // (never where she stands: it would lie behind her)
  const clearOfHer = x => {
    const hx = girl.x - wx,
      q = clamp(x, -3.5, 3.5);
    return Math.abs(q - hx) < 0.8 ? hx + (q < hx ? -0.8 : 0.8) : q;
  };
  function dropStone() {
    if (Math.hypot(stone.x - SLOT[0], stone.y - SLOT[1]) < 0.5) {
      net.stone = 'slot';
      stone.to = 'slot';
      stone.vy = 0;
      sfx.thud();
      return;
    }
    net.stone = 'air';
    stone.to = under(stone.x, stone.y);
    stone.vy = 0;
  }
  const rest = p =>
    p === 'pond'
      ? [clearOfHer(stone.x), 0.17, 0.5]
      : p === 'bucket'
        ? [BX + 0.12, rim() - DEEP + 0.22, BUCKET_Z - 0.02]
        : p === 'slot'
          ? [...SLOT, 0]
          : [clamp(stone.x, POOL[p].x0 + 0.22, POOL[p].x1 - 0.2), POOL[p].y0 + 0.17, -0.1];
  function stepStone(dt) {
    for (const k of ['a', 'b']) {
      const q = pipes[k];
      if (q.to === undefined) continue;
      q.ang += clamp(q.to - q.ang, -dt * 2.2, dt * 2.2);
      net[k] = q.ang / (2 * SPLIT);
      if (q.ang === q.to) {
        q.to = undefined;
        sfx.knock();
      }
    }
    for (const k of ['d1', 'd2']) {
      const q = dams[k];
      if (q.to === undefined) continue;
      net[k] += clamp(q.to - net[k], -dt * 2, dt * 2);
      if (net[k] === q.to) {
        q.to = undefined;
        sfx.knock();
      }
    }
    stone.shake = Math.max(0, stone.shake - dt * 2.5);
    if (net.stone === 'held') return;
    if (net.stone === 'air') {
      const [rx, ry, rz] = rest(stone.to);
      stone.vy -= 9 * dt;
      stone.y += stone.vy * dt;
      stone.x += (rx - stone.x) * Math.min(1, dt * 6);
      if (stone.y > ry) return;
      stone.y = ry;
      stone.z = rz;
      net.stone = stone.to;
      const wet = net.pools[stone.to] ? net.pools[stone.to].v > 0.1 : true;
      if (wet) {
        splash(
          rx,
          stone.to === 'pond' ? POND : stone.to === 'bucket' ? pailTop() : surface(stone.to),
          rz + 0.2,
          12,
          1.5
        );
        sfx.splash();
      } else sfx.thud();
      if (stone.to === 'bucket') swing = 0.1;
      return;
    }
    const [rx, ry, rz] = rest(net.stone),
      k = Math.min(1, dt * 12);
    stone.x += (rx - stone.x) * k;
    stone.y += (ry - stone.y) * k;
    stone.z += (rz - stone.z) * k;
  }

  /* ---------------- the duck goes where the water goes ---------------- */
  const enter = (n, s = 0) => Object.assign(duck, { at: 'way', name: n, s, wait: 0 });
  const float = n => Object.assign(duck, { at: 'pool', name: n, wait: 0, vy: 0 });
  function dropDuck() {
    // onto a pipe or into a channel close by, or else down
    let best = null,
      bd = 0.3;
    for (const n of ['aL', 'aR', 'r1', 'r2', 'd1', 'bL', 'bR', 'f', 'i1', 'i2'])
      for (let i = 0; i <= 12; i++) {
        const s = (i / 12) * lines[n].loose * 0.98,
          p = along(n, s, tmp),
          d = Math.hypot(p[0] - duck.x, p[1] - duck.y);
        if (d < bd && !(n === 'r2' && net.stone === 'slot') && !(n === 'i2' && net.melt < 0.9)) {
          bd = d;
          best = [n, s];
        }
      }
    const u = under(duck.x, duck.y);
    if (best && (u === 'pond' || bd < 0.15)) {
      enter(...best);
      sfx.splash(0.6);
      return;
    }
    duck.at = 'air';
    duck.vy = 0;
    duck.to = u;
  }
  const waterY = n => (n === 'pond' ? POND : n === 'bucket' ? pailTop() : surface(n));
  /** where the water takes the duck at a stretch's end */
  function onward(n) {
    switch (n) {
      case 'spring':
        return enter(net.right(net.a) > 0.5 ? 'aR' : 'aL');
      case 'aL':
        return float('p1');
      case 'aR':
        return enter('r1');
      case 'r1':
        return enter(net.stone === 'slot' ? 's1' : 'r2');
      case 'r2':
        return float('p2');
      case 'd1':
      case 's1':
        return enter(net.right(net.b) > 0.5 ? 'bR' : 'bL');
      case 'bL':
        return enter('f');
      case 'bR':
        return enter('i1');
      case 'i1':
        return enter(net.melt > 0.9 ? 'i2' : 's2');
      case 'f':
        // through the stone dragon, and out of his mouth
        sfx.ptoo();
        return enter('spit');
      case 'spit':
      case 'ov1':
        return float('p3');
      case 'i2':
      case 'd2':
        return float('bucket');
      default:
        return float('pond');
    }
  }
  const ends = { p1: [-2.98, -2.05], p2: [1.58, 2.12], p3: [-3.66, -2.98], bucket: [BX - 0.08, BX + 0.08] };
  function stepDuck(dt) {
    duck.shake = Math.max(0, duck.shake - dt * 2);
    if (duck.at === 'held') return;
    if (duck.at === 'air') {
      duck.vy -= 8 * dt;
      duck.y += duck.vy * dt;
      const y = waterY(duck.to);
      if (duck.y <= y) {
        splash(duck.x, y, 0.3, 8, 1.2);
        sfx.splash(0.7);
        float(duck.to);
      }
      return;
    }
    if (duck.at === 'way') {
      const n = duck.name,
        l = lines[n],
        f = net.flow(n, duck.s),
        free = duck.s >= l.loose,
        leanS = n[0] === 'a' || n[0] === 'b' ? (n[1] === 'L' ? 1 : -1) * pipes[n[0]].ang : 0,
        v = free ? 2.2 : f > 0.05 ? 0.5 + f * 0.7 : leanS > 0.1 ? 0.5 : 0;
      // (a pipe tipped the other way: he slides back over its middle)
      if (leanS < -0.1 && !free) {
        duck.s -= (0.6 * dt) / l.len;
        if (duck.s <= 0) enter(n[0] + (n[1] === 'L' ? 'R' : 'L'));
      }
      duck.s += (v * dt) / l.len;
      const p = along(n, duck.s, tmp),
        k = Math.min(1, dt * 14),
        ty = p[1] + p[4] * (p[3] + wide(f) * 0.7);
      duck.x += (p[0] - duck.x) * k;
      duck.y += (ty - duck.y) * k;
      duck.z += (p[2] + 0.12 - duck.z) * k;
      if (v && Math.abs(p[5]) > 0.3) duck.face = Math.sign(p[5]);
      if (duck.s >= 1) onward(n);
      return;
    }
    // afloat: drifting to and fro, and with the water out of an open dam or over a brimming lip
    const n = duck.name;
    duck.wait += dt;
    let [a, b] = ends[n] || [-3.3, 3.3];
    if (n === 'pond') {
      const hx = girl.x - wx;
      if (duck.x < hx) b = Math.max(a, hx - 0.85);
      else a = Math.min(b, hx + 0.85);
      if (dMode === 'blow' || dMode === 'go') b = Math.min(b, 1.8);
    }
    let pull = 0;
    if (n === 'p1') pull = net.d1 > 0.6 && net.pools.p1.v > 0.1 ? 1 : net.flow('ov1', 0) > 0.3 ? -1 : 0;
    else if (n === 'p2') pull = net.d2 > 0.6 && net.pools.p2.v > 0.1 ? 1 : 0;
    else if (n === 'p3') pull = net.flow('ov3', 0) > 0.25 ? 1 : 0;
    else if (n === 'bucket') pull = net.flow('ovb', 0) > 0.2 ? 1 : 0;
    if (pull && duck.wait > 2.5) {
      duck.vx = pull * 0.4;
      if (pull > 0 ? duck.x >= b - 0.03 : duck.x <= a + 0.03) {
        const out = { p1: pull > 0 ? 'd1' : 'ov1', p2: 'd2', p3: 'ov3', bucket: 'ovb' }[n];
        return enter(out);
      }
    } else if (Math.abs(duck.vx) > 0.13 || !duck.vx) duck.vx = 0.12 * (duck.face || 1);
    duck.x += duck.vx * dt;
    if (duck.x > b) {
      duck.x += (b - duck.x) * Math.min(1, dt * 4);
      if (!pull) duck.vx = -0.12;
    }
    if (duck.x < a) {
      duck.x += (a - duck.x) * Math.min(1, dt * 4);
      if (!pull) duck.vx = 0.12;
    }
    duck.face = duck.vx < 0 ? -1 : 1;
    const k = Math.min(1, dt * 8);
    duck.y += (waterY(n) - 0.03 + Math.sin(time * 2.4) * 0.015 - duck.y) * k;
    duck.z += ((n === 'pond' ? 0.55 : n === 'bucket' ? BUCKET_Z : -0.12) - duck.z) * k;
  }

  /* ---------------- the bucket full: down it goes, the chain tight, the catch in ---------------- */
  let won = false,
    told = false,
    wt = 0,
    // (her sister at it: how long already)
    helper = -1;
  /** her sister at work (kasteelzus.js): the pool over the bucket is full, she pulls its dam up, and it all comes at once */
  const helpStep = dt => {
    const t0 = helper,
      t = (helper += dt),
      at = s => t0 < s && t >= s,
      P = net.pools;
    if (t < 1.6) {
      net.d2 = 0;
      P.p2.v = Math.max(P.p2.v, P.p2.cap * 0.96);
    }
    if (at(1.6)) sfx.squeak();
    if (t >= 1.6) {
      net.d2 = Math.min(1, net.d2 + dt * 2.2);
      // (more comes after it, or the leak would win in the end)
      P.p2.v = Math.max(P.p2.v, P.p2.cap * 0.5);
      if (net.d2 > 0.9) P.bucket.v += dt * 0.7;
    }
    if (won) helper = -1;
  };
  const DONE = () => !!(o.done && o.done());
  const setWon = () => {
    won = told = true;
    wt = 9;
    drop = SINK;
    net.pools.bucket.v = net.pools.bucket.cap;
  };
  function stepBucket(dt) {
    if (!won && net.full()) {
      won = true;
      wt = 0;
      sfx.squeak();
    }
    const w = clamp(net.weight() / net.pools.bucket.cap, 0, 1);
    sag += (0.07 * w - sag) * Math.min(1, dt * 4);
    if (won && wt < 9) {
      const w0 = wt;
      wt += dt;
      const at = t => w0 < t && wt >= t,
        q = Math.min(1, Math.max(0, wt - 0.35) / 0.85);
      drop = SINK * q * q + (wt > 1.2 ? Math.sin((wt - 1.2) * 16) * 0.03 * Math.exp(-(wt - 1.2) * 5) : 0);
      if (at(1.2)) {
        sfx.thud();
        sfx.rumble(0.6);
        hum = 1;
        splash(BX, POND, 0.55, 16, 1.7);
        swing = 0.05;
      }
      if (at(1.75)) {
        sfx.clang();
        S.confetti(wx + WHEEL[0] + 0.3, Y + 3.3, wz + 0.5, [COL.gold, '#fbf5ea', '#9ed9cf'], 14, S.starGeo, 2);
        if (S.playing() === toy) girl.hopV = 2.4;
        if (oldAct) drake.hopV = 2.6;
      }
      if (at(2.7) && !told) {
        told = true;
        if (o.onDone) o.onDone();
      }
      if (wt > 4) {
        wt = 9;
        drop = SINK;
      }
    }
    hum = Math.max(0, hum - dt * 1.4);
    // while it hangs free it swings a little after a touch; and when she has not known what to do for a long while, it creaks
    swing *= Math.exp(-dt * 0.9);
    creak = Math.max(0, creak - dt);
    bucketG.position.set(BX, rim(), BUCKET_Z);
    const s = grab?.k === 'bucket' ? swing : swing * Math.sin(time * 5);
    bucketG.rotation.z = won ? s * 0.3 : s;
    const h = net.level('bucket') * (DEEP - 0.14),
      has = net.pools.bucket.v > 0.03;
    pailW.visible = pailFoam.visible = has;
    pailW.scale.y = Math.max(0.01, h + 0.05);
    pailW.position.set(0, -DEEP + 0.02 + (h + 0.05) / 2, 0.02);
    pailFoam.position.set(0, -DEEP + 0.07 + h + Math.sin(time * 4) * 0.004, 0.03);
    wheelG.rotation.z = (drop + sag) / 0.2;
    const inIt = won && wt > 1.6 ? Math.min(1, (wt - 1.6) / 0.15) : 0;
    catchG.rotation.z = lerp(-0.75, 0.42, inIt);
  }

  /* ---------------- she plays ---------------- */
  const toy = {
    look: [wx + 0.55, wz],
    rate: 1.6,
    shot: {
      span: 12,
      tall: 9.2,
      rise: 0.16,
      riseTall: 0.3,
      ly: 1.42,
      fy: 1,
      fx: 1,
      fz: 1,
      lag: 1,
      yaw: 0,
      dof: 0.35,
      range: 4
    },
    touch(d, cx, cy) {
      const k = pick(cx, cy);
      if (k) {
        take(k, cx, cy);
        return true;
      }
      if (d < 36) return false;
      const p = onFace(cx, cy);
      if (!p || Math.abs(p[0]) > 4.15 || p[1] < -0.15 || p[1] > 4.1) return false;
      // on the water it splashes; on the rock nothing happens, and she stays
      for (const [n, q] of Object.entries(POOL))
        if (p[0] > q.x0 && p[0] < q.x1 && p[1] > q.y0 && p[1] < q.top && net.pools[n].v > 0.1) {
          splash(p[0], surface(n), 0.02, 7, 1.2);
          sfx.splash(0.6);
          return true;
        }
      if (p[1] < 0.35) {
        splash(p[0], POND, 0.5, 8, 1.3);
        sfx.splash(0.6);
      }
      return true;
    },
    step(dt, inp) {
      if (inp.act || inp.x || inp.y) {
        S.stopPlay();
        return;
      }
      girl.walking = false;
      girl.view = won && wt > 1.7 && wt < 4 ? 'front' : 'back';
      idle += dt;
      // the second and last help: after a long while without a touch the empty bucket stirs on its slack chain, and creaks
      if (!won && idle > 45) {
        idle = 20;
        swing = 0.12;
        sfx.squeak();
      }
      const u = uni && !uni.away && uni.g.visible ? uni : null;
      if (u) {
        u.busy = true;
        const to = uniAt(),
          s = Math.sign(to[0] - girl.x),
          // how far it has got past her, and how far in front of her it walks
          past = (u.x - girl.x) * s,
          front = u.z - girl.z;
        // (from her other side it goes round in front of her, never through her: aside, forward, across, and on)
        if (past < 1 && past >= 0 && front < 1) run(u, girl.x + s * 1.1, u.z, dt, 2.4);
        else if (past < 0 && past > -1 && front < 1) run(u, girl.x - s * 1.1, u.z, dt, 2.4);
        else if (past < 0 && front < 1) run(u, girl.x - s * 1.1, girl.z + 1.1, dt, 2.4);
        else if (past < 1) run(u, girl.x + s * 1.2, girl.z + 1.1, dt, 2.4);
        else if (run(u, ...to, dt, 2.4)) u.face = to[0] > wx ? -1 : 1;
      }
    }
  };
  // the unicorn waits beside the dragon, out of the way of the water (or, where there is no ground, on the other side)
  let aside = null;
  const uniAt = () => {
    if (!aside)
      aside = [
        [5.75, 1.35],
        [-4.75, 1.2]
      ]
        .map(([a, b]) => [wx + a, wz + b])
        .find(p => S.heightAt(...p) !== null) || [wx - 3.4, wz + 1.7];
    return aside;
  };
  let active = false;

  const shake = q => {
    q.shake = Math.max(0, q.shake - 1 / 24);
    return Math.sin(q.shake * 22) * q.shake;
  };
  // (everything on it, the moving parts too: or a tap on one of those counts as a tap on the ground there)
  S.tap(g, begin, o.name || 'waterwerk');
  pipes.a.ang = net.a * 2 * SPLIT;
  pipes.b.ang = net.b * 2 * SPLIT;
  layLines();
  let owe = 0,
    first = true;

  const px = (x, y, z) => {
    const p = world(x, y, z);
    return p ? p.map(Math.round) : null;
  };
  return {
    toy,
    start: begin,
    help: () => {
      if (!won && helper < 0) helper = 0;
    },
    spot: spotIn,
    done: () => won,
    /** (tests) everything, and where on the screen each thing is to be taken hold of */
    state: () => ({
      won,
      told,
      right: { a: +net.right(net.a).toFixed(2), b: +net.right(net.b).toFixed(2) },
      dams: [+net.d1.toFixed(2), +net.d2.toFixed(2)],
      stone: net.stone,
      melt: +net.melt.toFixed(2),
      level: Object.fromEntries(Object.keys(net.pools).map(p => [p, +net.level(p).toFixed(2)])),
      flow: Object.fromEntries(
        ['r2', 's1', 'bR', 'spit', 'i2', 's2', 'd2', 'ov1'].map(n => [n, +net.flow(n, 0.8).toFixed(2)])
      ),
      lost: +(net.given - net.held() - net.gone).toFixed(3),
      drop: +drop.toFixed(3),
      duck: { at: duck.at, name: duck.name, x: +duck.x.toFixed(2), y: +duck.y.toFixed(2) },
      dragon: dMode,
      swing: +swing.toFixed(3),
      playing: S.playing() === toy,
      held: grab && grab.k,
      at: {
        aL: px(...onPipe('a', -0.8)),
        aR: px(...onPipe('a', 0.8)),
        bL: px(...onPipe('b', -0.8)),
        bR: px(...onPipe('b', 0.8)),
        d1: px(DAM.d1[0], DAM.d1[1] + net.d1 * RISE, 0.1),
        d2: px(DAM.d2[0], DAM.d2[1] + net.d2 * RISE, 0.1),
        stone: px(stone.x, stone.y, stone.z),
        slot: px(...SLOT, 0),
        ice: px(ICE[0], ICE[1], 0.05),
        duck: px(duck.x, duck.y + 0.12, duck.z),
        bucket: px(BX, rim() - 0.3, BUCKET_Z),
        p1: px(-2.5, 2.7, 0),
        p2: px(1.84, 2.4, 0),
        stoneDragon: px(-2.4, 1.4, 0.2),
        her: S.onScreen(girl.x, (girl.y || 0) + 0.5, girl.z).map(Math.round)
      },
      unit: Math.round(Math.abs(world(1, 1, 0)[0] - world(0, 1, 0)[0]))
    }),
    step(e) {
      const dt = Math.min(0.1, e?.dt || 0);
      if (S.playing() === toy) {
        if (!active) hold();
        active = true;
      } else if (active) {
        active = false;
        release();
        if (uni) uni.busy = false;
        letGo();
        if (mine) hold();
      }
      if (!won && DONE()) setWon();
      // (far away it stands still: nobody sees it run)
      if (!first && !active && helper < 0 && Math.hypot(girl.x - wx, girl.z - wz) > 17) return;
      first = false;
      time += dt;
      if (helper >= 0) helpStep(dt);
      for (owe += dt; owe >= TICK; owe -= TICK) {
        net.tick();
        if (melting && net.melt < 1) net.melt = Math.min(1, net.melt + TICK / 3.2);
      }
      stepDragon(dt);
      stepBucket(dt);
      layLines();
      stepStone(dt);
      stepDuck(dt);
      drawWater();
      spatter(dt);
      stepBits(dt);
      layChain();
      for (const k of ['a', 'b']) {
        const q = pipes[k];
        q.g.rotation.z = q.ang + shake(q) * 0.05;
      }
      for (const k of ['d1', 'd2']) {
        const q = dams[k];
        q.g.position.set(DAM[k][0] + shake(q) * 0.02, DAM[k][1] + net[k] * RISE, 0.08);
      }
      stoneG.position.set(stone.x, stone.y, stone.z);
      stoneG.rotation.z = shake(stone) * 0.2;
      stoneG.visible = true;
      iceShake = Math.max(0, iceShake - dt * 1.6);
      const m = 1 - net.melt;
      iceG.visible = m > 0.03;
      iceG.scale.set(0.35 + 0.65 * m, Math.max(0.02, m), 0.4 + 0.6 * m);
      iceG.position.set(ICE[0] + Math.sin(iceShake * 24) * iceShake * 0.03, ICE[1] - 0.07 * net.melt, 0.02);
      if (melting && net.melt < 1) {
        drip += dt * 9;
        if (drip > 1) {
          drip = 0;
          bit(ICE[0] + (R() - 0.5) * 0.3, ICE[1] - 0.2, 0.15, 0, 0, BLUE[1], 0.5, 1);
          bit(ICE[0] + (R() - 0.5) * 0.3, ICE[1] + 0.15, 0.15, (R() - 0.5) * 0.2, 0.5, '#efece6', 1.1, 1.6, -0.2, 1.6);
        }
      }
      duckG.position.set(duck.x, duck.y, duck.z);
      duckG.rotation.z =
        Math.sin(time * 2.1) * 0.05 + shake(duck) * 0.25 + (duck.at === 'held' ? Math.sin(time * 9) * 0.1 : 0);
      duckM.scale.x = duck.face;
    }
  };
}
