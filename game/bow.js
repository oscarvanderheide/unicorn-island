// The rainbow of the morning after the storm (shednight.js), cut out of paper: six bands lying over each other like roof tiles, each
// with an uneven edge cut by hand, a light rim where the paper is cut, its shadow on the next one and a pattern of its own printed
// on it; clouds of paper where it goes down.
//   k    how much of it is there, drawn from its foot in the west (0 .. 1); off: how much is gone again, from the same foot
import { THREE, paper } from './kit.js';

const PARTS = 160,
  // [the paper, what is printed on it, the pattern]
  BANDS = [
    ['#de7473', '#f3b3ae', 'dots'],
    ['#ea9350', '#f9c795', 'dashes'],
    ['#efcb58', '#fbeab4', 'rings'],
    ['#83c48a', '#c0e6bd', 'leaves'],
    ['#7fb0de', '#c3def4', 'waves'],
    ['#a48cd8', '#d6caf3', 'dots']
  ];

/** o: { r (its outer edge), band (how wide a band is), clouds ([[angle, size], ..]) } */
export function paperBow({ r, band, clouds }) {
  const g = new THREE.Group(),
    grows = [],
    pops = [];
  g.userData.live = true;
  g.visible = false;
  const mat = (c, glow, extra = {}) => {
      const m = paper(c, { side: THREE.DoubleSide, extra: { emissive: c, emissiveIntensity: glow, ...extra } });
      // (that far off the haze would swallow it)
      for (const q of [m].flat()) q.fog = false;
      return m;
    },
    add = (geo, m, z, to = g) => {
      const q = new THREE.Mesh(geo, m);
      q.position.z = z;
      q.castShadow = q.receiveShadow = false;
      to.add(q);
      return q;
    },
    // a strip along the arc between two edges, its triangles in the order it is drawn in: from the west
    strip = (lo, hi) => {
      const p = [],
        n = [],
        uv = [],
        ix = [];
      for (let i = 0; i <= PARTS; i++) {
        const a = Math.PI * (1 - i / PARTS);
        for (const q of [lo(a), hi(a)]) {
          p.push(Math.cos(a) * q, Math.sin(a) * q, 0);
          n.push(0, 0, 1);
          uv.push((i / PARTS) * 14, q / 10);
        }
        if (i) ix.push(i * 2 - 2, i * 2, i * 2 - 1, i * 2 - 1, i * 2, i * 2 + 1);
      }
      return geometry(p, n, uv, ix);
    },
    geometry = (p, n, uv, ix) => {
      const q = new THREE.BufferGeometry();
      q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
      q.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
      q.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      q.setIndex(ix);
      return q;
    },
    // small cut shapes all along a band, in the same order: pts(j) are the corners of number j round its middle, along and across
    print = (mid, step, pts) => {
      const p = [],
        n = [],
        uv = [],
        ix = [],
        many = Math.floor((Math.PI * mid) / step);
      for (let j = 0; j < many; j++) {
        const a = Math.PI * (1 - (j + 0.5) / many),
          c = Math.cos(a),
          s = Math.sin(a),
          at = p.length / 3,
          q = pts(j);
        q.forEach(([u, v], i) => {
          p.push(c * (mid + v) + s * u, s * (mid + v) - c * u, 0);
          n.push(0, 0, 1);
          uv.push(u, v);
          if (i > 1) ix.push(at, at + i, at + i - 1);
        });
      }
      return geometry(p, n, uv, ix);
    },
    // an edge as scissors cut it
    edge = (at, seed) => a => at + 0.07 * Math.sin(a * 17 + seed * 2.1) + 0.04 * Math.sin(a * 39 + seed * 5.3),
    round = (rx, ry, n = 10) =>
      Array.from({ length: n }, (_, i) => [Math.cos((i / n) * 2 * Math.PI) * rx, Math.sin((i / n) * 2 * Math.PI) * ry]),
    PRINTS = {
      dots: m =>
        print(m, 1.7, j => round(j % 2 ? 0.2 : 0.3, j % 2 ? 0.2 : 0.3).map(([u, v]) => [u, v + (j % 2 ? 0.3 : -0.25)])),
      dashes: m => print(m, 2.0, () => round(0.62, 0.15)),
      rings: m => print(m, 2.4, () => round(0.42, 0.42, 6)),
      leaves: m =>
        print(m, 1.5, j =>
          round(0.5, 0.17, 8).map(([u, v]) => [u * 0.8 - v * 0.6, (j % 2 ? 1 : -1) * (u * 0.6 + v * 0.8)])
        ),
      waves: m => print(m, 1.35, j => round(0.52, 0.14, 8).map(([u, v]) => [u, v + (j % 2 ? 0.26 : -0.26)]))
    };
  const edges = Array.from({ length: BANDS.length + 1 }, (_, i) => edge(r - i * band, i));
  // (the white sheet it is all glued on)
  grows.push(
    add(
      strip(
        a => edges[BANDS.length](a) - 0.45,
        a => edges[0](a) + 0.45
      ),
      mat('#f9f3e7', 0.55),
      0
    )
  );
  BANDS.forEach(([c, light, pattern], i) => {
    const z = 0.1 + (BANDS.length - i) * 0.12,
      lo = edges[i + 1],
      hi = edges[i];
    // (each lies over the next one in: its shadow falls there)
    if (i < BANDS.length - 1)
      grows.push(
        add(
          strip(a => lo(a) - 0.42, lo),
          mat('#4b3f5c', 0, { transparent: true, opacity: 0.2, depthWrite: false }),
          z - 0.05
        )
      );
    grows.push(add(strip(lo, hi), mat(c, 0.5), z));
    grows.push(
      add(
        strip(lo, a => lo(a) + 0.16),
        mat(light, 0.6),
        z + 0.03
      )
    );
    grows.push(add(PRINTS[pattern](r - (i + 0.46) * band), mat(light, 0.5), z + 0.04));
  });
  // ---- the clouds it goes down in: two layers of puffs, the back one bluish
  const puffs = (list, c, z, to, rim) => {
    for (const [x, y, q] of list) {
      if (rim)
        add(new THREE.CircleGeometry(q + 0.22, 28), mat('#ffffff', 0.6), z - 0.04, to).position.set(x, y, z - 0.04);
      add(new THREE.CircleGeometry(q, 28), mat(c, 0.5), z, to).position.set(x, y, z);
    }
  };
  for (const [a, size] of clouds) {
    const c = new THREE.Group();
    c.position.set(Math.cos(a) * (r - band * 3), Math.sin(a) * (r - band * 3), 1.2);
    puffs(
      [
        [-4.6, 0.3, 1.9],
        [-2.0, 1.7, 2.5],
        [1.6, 2.0, 2.7],
        [4.6, 0.7, 2.1]
      ],
      '#d3dfea',
      0,
      c,
      true
    );
    puffs(
      [
        [-5.6, -0.9, 1.5],
        [-3.0, -0.3, 2.1],
        [0.2, 0.1, 2.5],
        [3.3, -0.4, 2.0],
        [5.8, -1.0, 1.4]
      ],
      '#f6f1e8',
      0.4,
      c,
      true
    );
    c.at = 1 - a / Math.PI;
    c.big = size;
    pops.push(c);
    g.add(c);
  }
  /** k, off: see above */
  g.draw = (k, off) => {
    for (const m of grows) {
      const n = m.geometry.index.count / 3,
        a = Math.round(n * off),
        b = Math.round(n * k);
      m.geometry.setDrawRange(a * 3, Math.max(0, b - a) * 3);
    }
    for (const q of pops) {
      // (a cloud puffs up once the rainbow has got there)
      const u = Math.max(0, Math.min(1, (k - q.at) * 7)) * Math.max(0, Math.min(1, (q.at - off) * 9 + 1)),
        s = off >= 1 ? 0 : u * (1 + 0.25 * Math.sin(u * Math.PI));
      q.visible = s > 0.01;
      q.scale.setScalar(Math.max(0.01, s * q.big));
    }
  };
  return g;
}
