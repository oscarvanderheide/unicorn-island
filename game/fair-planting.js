// What grows round the rides in the garden (docs/islands/regenboog-garden.md, "Planting"): every ride has a kind of its own, with air between.
//   the swing ride   blossom trees on both sides, pink and cream, petals in the grass; behind it only the sea
//   the teacups      a striped tent, open to us, and a clipped tree in a tub on either side of the way in
//   the big wheel    lilies, reeds at the back, one weeping willow
//   the wide way     poplars where one ride would show behind another, and one lamp
// A tap on a tree shakes some petals or leaves out of it, and she walks on to the ground behind it.
// Nothing goes away because she walks behind it: what is tall stands beside the pictures of the rides, not in them. Only on the roller coaster, on the
// rails close behind it all, is what stands before her out of the picture, and the tent (as the wall is) while she is behind its cloth.
import { THREE, slab, circlePts, paper, whiteEdge, rng, facet } from './kit.js';
import { put, box, disc } from './fair-theatre-play.js';
import { SPOTS } from './fair.js';

const TAU = Math.PI * 2,
  CREAM = '#fff4e2',
  ROSE = '#e8798f',
  GOLD = '#f0c04e',
  PLUM = '#4a3550',
  BARK = '#9a7355',
  BLOSSOM = [
    ['#e58fa8', '#f0aebf', '#f9d3db'],
    ['#efc3a4', '#f6d9bd', '#fdeedd']
  ],
  WILLOW = ['#8fc08a', '#a9d08f', '#c0dea0'],
  GREEN = ['#7fb98a', '#93c998', '#a9d8a6'];

/* ---------------- shapes, [x, y] ---------------- */
/** a cloud of `n` bumps */
const lump = (cx, cy, rx, ry, n, R, d = 0.13) => {
  const m = n * 7,
    t = R() * 6;
  return Array.from({ length: m }, (_, i) => {
    const a = (i / m) * TAU,
      k = 1 - d + d * Math.abs(Math.sin(((a + t) * n) / 2)) * 1.25;
    return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k];
  });
};
/** a stem or a branch: half as wide as `w0` at its foot and `w1` at its end, bent by `b` */
const limb = (x0, y0, x1, y1, w0, w1, b = 0) => {
  const left = [],
    right = [];
  for (let i = 0; i <= 8; i++) {
    const t = i / 8,
      x = x0 + (x1 - x0) * t + Math.sin(t * Math.PI) * b,
      y = y0 + (y1 - y0) * t,
      w = w0 + (w1 - w0) * t;
    left.unshift([x - w, y]);
    right.push([x + w, y]);
  }
  return [...right, ...left];
};
const oval = (cx, cy, rx, ry, n = 20) => Array.from({ length: n }, (_, i) => [cx + Math.cos((i / n) * TAU) * rx, cy + Math.sin((i / n) * TAU) * ry]);

/* ---------------- plants: each puts its cards in `g`, its foot at 0, and says which of them shake at a tap ---------------- */
function blossom(g, h, k, cols) {
  const R = rng(k + 500),
    s = h / 4.6,
    f = k % 2 ? 1 : -1;
  put(g, limb(0, 0, 0.1 * f * s, 2.3 * s, 0.17 * s, 0.11 * s, (R() - 0.5) * 0.5 * s), BARK, 0, 0, 0, 0.12);
  put(g, limb(0.08 * f * s, 1.7 * s, 1.15 * f * s, 3 * s, 0.09 * s, 0.05 * s, 0.12 * f), BARK, 0, 0, 0.03, 0.1);
  put(g, limb(0.08 * f * s, 2 * s, -0.95 * f * s, 3.1 * s, 0.09 * s, 0.05 * s, -0.12 * f), BARK, 0, 0, 0.05, 0.1);
  put(g, limb(0.1 * f * s, 2.2 * s, 0, 3.7 * s, 0.08 * s, 0.05 * s), BARK, 0, 0, 0.01, 0.1);
  // [x, y, half its width, half its height, which shade, how far in front]
  return [
    [0, 3.95, 1.15, 0.72, 0, -0.12],
    [1.25 * f, 3.2, 0.95, 0.6, 0, -0.04],
    [-1.1 * f, 3.25, 1, 0.62, 1, 0.12],
    [0.35 * f, 3.35, 0.8, 0.5, 1, 0.2],
    [-0.25 * f, 4.15, 0.62, 0.4, 2, 0.06],
    [1.35 * f, 3.35, 0.5, 0.32, 2, 0.12],
    [-1.2 * f, 3.4, 0.5, 0.32, 2, 0.28]
  ].map(([x, y, rx, ry, t, z]) =>
    put(g, lump(x * s, y * s, rx * s * (0.94 + R() * 0.12), ry * s * (0.94 + R() * 0.12), 7 + Math.floor(R() * 3), R), cols[t], 0, 0, z, 0.08)
  );
}
function poplar(g, h, k) {
  const w = h * 0.15,
    leaf = (m, o, y0, y1) => {
      const side = (e, i) => [o + e * m * Math.sin(Math.pow(i / 16, 0.72) * Math.PI) * (1 + 0.07 * (i % 2)), y0 + ((y1 - y0) * i) / 16];
      return [...Array.from({ length: 17 }, (_, i) => side(1, i)), ...Array.from({ length: 15 }, (_, i) => side(-1, 15 - i))];
    };
  put(g, limb(0, 0, 0, h * 0.3, 0.11, 0.08), BARK, 0, 0, 0, 0.1);
  return [
    put(g, leaf(w, 0, h * 0.14, h), k % 2 ? '#8fc49a' : '#a9cf8c', 0, 0, 0.05, 0.1),
    put(g, leaf(w * 0.55, -w * 0.2, h * 0.2, h * 0.86), k % 2 ? '#abd6ae' : '#c4dfa4', 0, 0, 0.16, 0.05)
  ];
}
/** a stem, and long strips of paper that hang down from its crown: `airy` is for the strips, she walks through them */
function willow(g, airy, k) {
  const R = rng(k + 900),
    all = [];
  put(g, limb(0, 0, 0.25, 3, 0.24, 0.13, -0.2), BARK, 0, 0, 0, 0.16);
  all.push(put(g, lump(0.1, 3.6, 1.7, 0.85, 9, R, 0.1), WILLOW[0], 0, 0, -0.05, 0.1));
  for (let i = 0; i < 15; i++) {
    const u = ((i + 0.5) / 15) * 2 - 1,
      a = 0.1 + u * 2,
      top = 3.5 + 0.7 * Math.sqrt(1 - u * u),
      long = (2 + R() * 0.8) * (0.72 + 0.28 * Math.abs(u)),
      w = 0.15 + R() * 0.05,
      bend = u * 0.42,
      at = (e, t) => [a + bend * Math.sin(t * 1.5) + e * w * (1 - t * 0.72), top - long * t],
      down = Array.from({ length: 7 }, (_, j) => at(1, j / 6)),
      up = Array.from({ length: 7 }, (_, j) => at(-1, 1 - j / 6));
    all.push(put(airy, [...down, [a + bend, top - long - 0.12], ...up].reverse(), WILLOW[i % 3], 0, 0, 0.05 + (i % 3) * 0.07, 0.04));
  }
  all.push(put(g, lump(0, 3.95, 1.25, 0.5, 8, R, 0.1), WILLOW[1], 0, 0, 0.27, 0.06));
  return all;
}
/** grass with a few flowers on stalks */
function tuft(g, k, cols) {
  const R = rng(k + 300),
    blades = [[-0.5, 0]];
  for (let i = 0; i < 7; i++) {
    const u = -0.42 + i * 0.14;
    blades.push([u + (R() - 0.5) * 0.12, 0.3 + R() * 0.34], [u + 0.07, 0.12]);
  }
  put(g, [...blades, [0.5, 0]].reverse(), '#9ccb7c', 0, 0, 0, 0.05);
  for (let i = 0; i < 4; i++) {
    const a = -0.36 + i * 0.24,
      h = 0.45 + R() * 0.4;
    put(g, limb(a, 0, a + (R() - 0.5) * 0.1, h, 0.018, 0.014), '#7fae6d', 0, 0, 0.05, 0.03);
    put(g, lump(a, h, 0.13, 0.13, 5, R, 0.3), cols[i % cols.length], 0, 0, 0.09, 0.04);
    put(g, circlePts(0.045, k + i, 8), GOLD, a, h, 0.14, 0.02);
  }
}
function reeds(g, k) {
  const R = rng(k + 3);
  for (let i = 0; i < 7; i++) {
    const h = 0.8 + R() * 0.55,
      one = new THREE.Group();
    one.position.set((i - 3) * 0.13 + R() * 0.06, 0, (i % 3) * 0.08);
    one.rotation.z = (3 - i) * 0.09 + (R() - 0.5) * 0.1;
    g.add(one);
    put(one, [[-0.05, 0], [0.05, 0], [0.02, h], [-0.02, h]], ['#5f9e6b', '#7fb070', '#4c8a56'][i % 3], 0, 0, 0, 0.03);
    if (i % 2) put(one, oval(0, h, 0.065, 0.17, 12), '#9a6a45', 0, 0, 0.03, 0.05);
  }
}
/** ball on ball, in a striped tub */
function clipped(g, k) {
  const R = rng(k + 800);
  put(g, [[-0.36, 0], [0.36, 0], [0.46, 0.62], [-0.46, 0.62]], CREAM, 0, 0, 0, 0.5);
  for (const e of [-0.26, 0, 0.26]) put(g, [[e - 0.06, 0.02], [e + 0.06, 0.02], [e * 1.25 + 0.075, 0.6], [e * 1.25 - 0.075, 0.6]], ROSE, 0, 0, 0.27, 0.03);
  put(g, box(-0.5, 0.56, 0.5, 0.7), GOLD, 0, 0, 0.02, 0.56);
  put(g, box(-0.05, 0.6, 0.05, 2.6), BARK, 0, 0, 0, 0.1);
  return [
    [1.25, 0.56],
    [2.1, 0.42],
    [2.75, 0.28]
  ].map(([y, r], i) => put(g, lump(0, y, r, r, 11, R, 0.05), GREEN[i], 0, 0, 0.05, 0.22));
}
/** a striped cloth behind and beside, a roof with a scalloped rim, two poles in front: open to us */
function tent(g, r) {
  const HIGH = 4.1,
    N = 12,
    cloth = c => paper(c, { side: THREE.DoubleSide }),
    round = (r0, r1, h, a0, a1, c, y) => {
      const m = new THREE.Mesh(facet(new THREE.CylinderGeometry(r0, r1, h, 2, 1, true, a0, a1 - a0)), cloth(c));
      m.position.y = y;
      m.castShadow = m.receiveShadow = true;
      g.add(m);
    };
  // (three's cylinders begin at the south and go round by the east)
  for (let i = 0; i < N; i++) round(r, r + 0.12, HIGH, Math.PI / 2 + (i / N) * Math.PI, Math.PI / 2 + ((i + 1) / N) * Math.PI, i % 2 ? '#f6e3cd' : '#e9b7ae', HIGH / 2);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * TAU,
      mid = a + TAU / 48,
      c = i % 2 ? '#fbeedd' : '#d9737c',
      half = (r + 0.35) * Math.tan(TAU / 48);
    round(0.1, r + 0.35, 2.5, a, a + TAU / 24, c, HIGH + 1.25);
    if (Math.cos(mid) < -0.35) continue;
    const hem = new THREE.Group();
    hem.position.set(Math.sin(mid) * (r + 0.35), HIGH + 0.02, Math.cos(mid) * (r + 0.35));
    hem.rotation.y = mid;
    g.add(hem);
    put(hem, [[half, 0.06], [-half, 0.06], ...Array.from({ length: 9 }, (_, j) => [Math.cos(Math.PI * (1 + j / 8)) * half * 0.8, 0.02 + Math.sin(Math.PI * (1 + j / 8)) * half * 0.8])], c, 0, 0, 0, 0.05);
  }
  for (const e of [-1, 1]) {
    put(g, box(-0.1, 0, 0.1, HIGH), CREAM, e * (r + 0.1), 0, 0.5, 0.2);
    put(g, disc(0.2), GOLD, e * (r + 0.1), HIGH + 0.05, 0.52, 0.2);
  }
  put(g, box(-0.04, 0, 0.04, 0.9), CREAM, 0, HIGH + 2.3, 0, 0.05);
  put(g, [[0, 0.45], [0.8, 0.65], [0, 0.88]], GOLD, 0, HIGH + 2.3, 0.04, 0.04);
}

/* ---------------- where it all stands, in the set's measure ---------------- */
const PINK = 0,
  PALE = 1,
  // [x, z, high, seed, colour]. Nothing of a crown within 4.3 of the swing ride's middle: there the chairs fly
  TREES = [
    [-35.9, 1.2, 5.2, 1, PINK],
    [-37.9, 0.3, 4.4, 2, PALE],
    [-36.5, 9.5, 3.9, 3, PALE],
    [-26.0, 1.2, 5.0, 4, PINK],
    [-24.6, 4.6, 3.9, 5, PALE],
    [-26.4, 8.4, 3.8, 6, PINK]
  ],
  FLOWERS = [
    [-36.6, 2.0, 1.1],
    [-35.2, 2.1, 0.9],
    [-37.4, 1.2, 1],
    [-37.0, 10.0, 1],
    [-35.8, 10.1, 0.8],
    [-26.8, 1.9, 1],
    [-25.4, 2.0, 1.1],
    [-25.2, 5.2, 1.1],
    [-24.2, 5.4, 0.9],
    [-27.0, 9.0, 0.8],
    [-25.8, 9.1, 1]
  ],
  LILIES = [
    [-21.9, 4.6, 0.5, 1, true],
    [-21.3, 5.5, 0.36, 2, false],
    [-22.3, 5.7, 0.4, 3, false],
    [-21.4, 9.0, 0.42, 6, true],
    [-17.2, 9.1, 0.4, 4, true],
    [-16.4, 8.8, 0.32, 5, false]
  ],
  REEDS = [
    [-23.6, 4.2],
    [-22.4, 3.2],
    [-20.8, 2.6],
    [-17.2, 2.6]
  ],
  // (at the edge of two rides' pictures: they part one ride from the next on the way, and stand before neither)
  POPLARS = [
    [-25.1, 13.0, 3.9, 1],
    [-36.0, 12.9, 4.2, 4]
  ],
  LAMP = [-22.6, 15.3];

export function planting(S, fair) {
  const { girl, sfx, root } = S,
    groups = [];
  const at = (g, x, z, s = 1, turn = 0, y = 0) => {
    const q = new THREE.Group();
    q.position.set(x, y, z);
    q.rotation.y = turn;
    q.scale.setScalar(s);
    g.add(q);
    return q;
  };
  /** plants that belong together. gone(x, z): she is there, and they are out of the picture. fill(g, airy): airy is what she walks through */
  const bed = (fill, gone = null) => {
    const all = new THREE.Group(),
      g = new THREE.Group(),
      airy = new THREE.Group();
    all.userData.live = true;
    all.name = 'planten';
    airy.userData.walkIn = true;
    g.add(airy);
    const more = fill(g, airy) || {},
      order = [];
    g.traverse(o => order.push(o));
    const w = fair.twin(g),
      same = [];
    w.traverse(o => same.push(o));
    for (const [list, cols] of more.shakes || [])
      for (const m of list)
        for (const o of [m, same[order.indexOf(m)]])
          S.tapAdrift(o, hit => {
            sfx.rustle();
            const p = hit.point;
            S.confetti(p.x, p.y, p.z, fair.white() ? ['#f1f3f5', '#dfe3ec'] : cols, 9, undefined, 0.8);
            return 'on';
          });
    S.glue(g);
    S.glue(w);
    all.add(g, w);
    root.add(all);
    if (gone) groups.push({ all, gone });
  };

  /* ---------------- the swing ride's orchard, the willow and the tent ---------------- */
  const BACK = (x, z) => z < 0.4 && fair.parts.ride?.on(),
    [TX, TZ] = [SPOTS.carousel[0], SPOTS.carousel[1] - 0.1],
    CLOTH = 4.4;
  bed((g, airy) => {
    const shakes = TREES.map(([x, z, h, k, c]) => {
      const q = at(g, x, z, 1, ((k % 3) - 1) * 0.12),
        R = rng(k + 40);
      // some of it lies in the grass already
      for (let i = 0; i < 9; i++) {
        const a = R() * TAU,
          r = (0.7 + R() * 1.5) * (h / 4.6);
        airy.add(slab(circlePts(0.07 + R() * 0.04, k + i, 6).map(([u, v]) => [x + u + Math.cos(a) * r, z + v + Math.sin(a) * r * 0.7 + 0.3]), 0.03, 0.01, paper(BLOSSOM[c][1 + (i % 2)]), whiteEdge));
      }
      return [blossom(q, h, k, BLOSSOM[c]), BLOSSOM[c]];
    });
    FLOWERS.forEach(([x, z, s], i) => tuft(at(airy, x, z, s, ((i % 3) - 1) * 0.2), i, ['#f8cbd4', CREAM]));
    return { shakes };
  }, BACK);
  bed((g, airy) => {
    const spot = [-23.9, 10.4, 0.92];
    return { shakes: [[willow(at(g, ...spot), at(airy, ...spot), 1), WILLOW]] };
  }, BACK);
  const behind = (x, z) => z < TZ + 3 && x > TX - CLOTH - 2 && x < TX + CLOTH + 1 && Math.hypot(x - TX, z - TZ) > CLOTH;
  bed(g => tent(at(g, TX, TZ), CLOTH), (x, z) => (fair.parts.ride?.on() ? BACK(x, z) : !S.flying() && behind(x, z)));

  // (its cloth stops her also while it is out of the picture, as the wall does)
  for (let i = 0; i <= 36; i++) {
    const a = Math.PI * (1 + i / 36);
    S.solid({ x: TX + Math.cos(a) * (CLOTH + 0.06), z: TZ + Math.sin(a) * (CLOTH + 0.06), r: 0.14 });
  }

  /* ---------------- on the water and at its back; the two in their tubs ---------------- */
  bed((g, airy) => {
    for (const [x, z, r, k, flower] of LILIES) {
      const leaf = Array.from({ length: 17 }, (_, i) => {
        const a = 0.35 + (i / 16) * (TAU - 0.7) + k;
        return [x + Math.cos(a) * r, z + Math.sin(a) * r * 0.85];
      });
      airy.add(slab([...leaf, [x, z]], 0.07, 0.03, paper(GREEN[k % 2]), whiteEdge));
      if (flower)
        for (const [a, h] of [[-0.5, 0.22], [0.5, 0.22], [0, 0.3]]) {
          const u = Math.sin(a) * h;
          put(airy, [[0, 0], [u + 0.07, h * 0.6], [u * 1.2, h], [u - 0.07, h * 0.6]], a ? '#f8cbd4' : CREAM, x, 0.08, z + 0.02 + (a ? 0 : 0.04), 0.03);
        }
    }
    REEDS.forEach(([x, z], i) => reeds(at(airy, x, z, 0.85), i));
    return { shakes: [-2.8, 2.8].map((dx, i) => [clipped(at(g, SPOTS.carousel[0] + dx, 9.7, 0.95), i + 1), GREEN]) };
  });

  /* ---------------- along the way ---------------- */
  bed((g, airy) => {
    POPLARS.forEach(([x, z], i) => {
      tuft(at(airy, x - 0.5, z + 0.5, 0.95, -0.2), 20 + i, ['#f0b2c2', CREAM]);
      tuft(at(airy, x + 0.5, z + 0.6, 0.85, 0.2), 30 + i, [GOLD, CREAM]);
    });
    return { shakes: POPLARS.map(([x, z, h, k]) => [poplar(at(g, x, z, 1, ((k % 3) - 1) * 0.15), h, k), ['#8fc49a', '#a9cf8c', '#c4dfa4']]) };
  });
  bed(g => {
    const q = at(g, ...LAMP);
    put(q, box(-0.05, 0, 0.05, 2.3), PLUM, 0, 0, 0, 0.1);
    put(q, [[-0.17, 0], [0.17, 0], [0.22, 0.42], [-0.22, 0.42]], paper('#ffe3a0', { extra: { emissive: '#ffc050', emissiveIntensity: 0.95 } }), 0, 2.25, 0, 0.3);
    put(q, [[-0.3, 0], [0.3, 0], [0, 0.26]], PLUM, 0, 2.67, 0, 0.32);
    put(q, box(-0.16, 0, 0.16, 0.08), PLUM, 0, 0.02, 0, 0.3);
  });

  return {
    step() {
      const [ox, oz] = S.at([0, 0]);
      for (const b of groups) b.all.visible = !b.gone(girl.x - ox, girl.z - oz);
    },
    toys: { planten: { state: () => groups.map(b => b.all.visible) } }
  };
}
