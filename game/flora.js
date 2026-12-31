// What grows and lies about on each island: every island has plants and small things of its own, so that arriving
// somewhere new looks new (Oscar, 2026-11-27: "all the areas need to feel unique ... the same flowers and mills and grass
// tufts everywhere doesn't make it feel like exploring a new area"). The village keeps the tufts, the garden flowers and
// the toy windmills. Nothing in this file is used on two islands.
//   forest    ferns, toadstools, fallen leaves
//   meadow    its flowers, wheat, dandelions and umbrella trees are cut-paper cards now (flowercards.js, cardfield.js)
//   beach     beach grass on the dune, starfish, driftwood, a net hung up to dry
//   rainbow   sprinkles on the ground (its pompom flowers and candy-floss trees: paper cards, flowercards.js)
//   castle    rose hedges, pennants, a golden ball on a pedestal (its roses, cypresses and clipped bushes: paper cards)
// scatter(S, n, pick, seed, make) plants n of something: `pick(R)` gives a spot [x, y, z] or null, `make(R, k)` the thing.
import { THREE, rng, paper, card, sunPts, edgeMat } from './kit.js';
import { groundTops, levelUnder } from './props.js';
import { E, P, piece, ink } from './cut.js';

const mesh = (geo, col, o) => {
  const m = new THREE.Mesh(geo, paper(col, o));
  m.castShadow = m.receiveShadow = true;
  return m;
};
const pickOf = (R, list) => list[Math.floor(R() * list.length)];
export function scatter(S, n, pick, seed, make) {
  const R = rng(seed),
    tops = groundTops(S),
    box = new THREE.Box3();
  let k = 0;
  for (let tries = 0; k < n && tries < n * 40; tries++) {
    const at = pick(R);
    if (!at) continue;
    const o = make(R, k++);
    o.position.set(0, 0, 0);
    o.updateMatrixWorld(true);
    box.setFromObject(o);
    // (on one level: a plant half over the edge of a patch hung in the air, Oscar)
    const w = Math.min(0.4, Math.max(0.04, (box.max.x - box.min.x) / 2)),
      y = levelUnder(tops, at[0], at[2], at[1], w);
    if (y === null) continue;
    o.position.set(at[0], Math.abs(y - at[1]) < 0.2 ? y : at[1], at[2]);
    S.root.add(o);
  }
  tops.done();
  return k;
}

/** room for `n` things at least `apart` from each other (and from `taken`): tries spots from `at(R)` ([x, z]) that `ok(x, z)` allows */
export function findSpots(R, n, apart, at, ok, taken = []) {
  const out = [];
  for (let tries = 0; out.length < n && tries < n * 500; tries++) {
    const [x, z] = at(R);
    if (
      !ok(x, z) ||
      out.some(([px, pz]) => Math.hypot(px - x, pz - z) < apart) ||
      taken.some(([px, pz]) => Math.hypot(px - x, pz - z) < apart * 0.6)
    )
      continue;
    out.push([x, z]);
  }
  return out;
}
/** `n` places inside an oval, thicker towards its middle, at least `gap` apart: [x, z, how far out (0 the middle, 1 the rim)] */
export function inOval(R, cx, cz, rx, rz, n, gap, ok) {
  const out = [];
  for (let tries = 0; out.length < n && tries < n * 60; tries++) {
    const a = R() * 6.283,
      rr = Math.pow(R(), 0.75),
      x = cx + Math.cos(a) * rx * rr,
      z = cz + Math.sin(a) * rz * rr;
    if ((ok && !ok(x, z)) || out.some(([px, pz]) => Math.hypot(px - x, pz - z) < gap)) continue;
    out.push([x, z, rr]);
  }
  return out;
}
/** plant a list of places [x, y, z] with `make` */
export function plantAt(S, list, seed, make) {
  let i = 0;
  return scatter(S, list.length, () => list[i++] || null, seed, make);
}

/* ---------------- the forest ---------------- */
const FERN = [
  [0, 0],
  [0.1, 0.055],
  [0.16, 0.03],
  [0.24, 0.07],
  [0.3, 0.035],
  [0.38, 0.06],
  [0.5, 0],
  [0.38, -0.035],
  [0.3, -0.015],
  [0.24, -0.045],
  [0.16, -0.015],
  [0.1, -0.035]
];
const fernGeo = card(FERN, 0.012, paper('#5f8665')).geometry;
export function fern(R) {
  const g = new THREE.Group(),
    c = pickOf(R, ['#5f8665', '#6f9670', '#547a5c']),
    n = 5 + Math.floor(R() * 3),
    m = paper(c, { side: THREE.DoubleSide });
  for (let i = 0; i < n; i++) {
    const hold = new THREE.Group();
    hold.rotation.y = (i / n) * Math.PI * 2 + R() * 0.4;
    const f = new THREE.Mesh(fernGeo, [m, m]);
    f.castShadow = true;
    f.rotation.z = 0.45 + R() * 0.35;
    f.rotation.x = -0.5;
    f.scale.setScalar(0.8 + R() * 0.5);
    hold.add(f);
    g.add(hold);
  }
  return g;
}
/** a fern cut from paper, for cardfield.js (Oscar, 2026-12-01: "not really liking those 3d like plants in the forest"; they
 *  were fronds of card fanned out in 3D): a clump of fronds rising from one foot and bending out, each a stalk with leaflets
 *  cut as teeth on both sides, getting smaller to the tip; the back fronds a darker green. One colour per variant */
const FERNCOLS = [
  ['#4f7457', '#5f8665'],
  ['#5d8460', '#6f9670'],
  ['#466b50', '#547a5c']
];
function frond(g, col, x0, y0, ang, len, bend, R) {
  // the stalk's points, curving out by `bend` as it goes
  const n = 7,
    sp = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      a = ang + bend * t;
    sp.push([x0 + Math.sin(a) * len * t, y0 - Math.cos(a) * len * t * (1 - 0.15 * t)]);
  }
  const left = [],
    right = [];
  for (let i = 0; i < n; i++) {
    const [x, y] = sp[i],
      [x2, y2] = sp[i + 1],
      dx = x2 - x,
      dy = y2 - y,
      d = Math.hypot(dx, dy) || 1,
      nx = -dy / d,
      ny = dx / d,
      w = (1 - i / n) * len * 0.16 + 2 + R() * 1.5;
    // a leaflet each side: out and a little forward, then back in at the stalk
    left.push([x + nx * 2, y + ny * 2], [x + dx * 0.7 + nx * w, y + dy * 0.7 + ny * w]);
    right.push([x - nx * 2, y - ny * 2], [x + dx * 0.7 - nx * w, y + dy * 0.7 - ny * w]);
  }
  piece(g, col, P([...left, sp[n], ...right.reverse()]), 0.5);
}
export const FERNCARD = {
  w: 200,
  h: 120,
  size: 0.42,
  n: 3,
  border: 4,
  draw(g, v) {
    const R = rng(611 + v * 7),
      [back, front] = FERNCOLS[v % 3];
    for (const a of [-1.05, -0.35, 0.35, 1.05])
      frond(g, back, 100, 110, a + (R() - 0.5) * 0.15, 78 + R() * 10, a * 0.5, R);
    for (const a of [-0.75, 0, 0.75])
      frond(g, front, 100, 112, a + (R() - 0.5) * 0.15, 70 + R() * 12, a * 0.55 + (a ? 0 : 0.2), R);
  }
};
/** the fairy rings' toadstools cut from paper, for cardfield.js (they were little 3D domes on sticks): a brown cap like half a
 *  moon with pale dots, its gills a cream strip under it, on a short pale stalk. Variants 1 and 3 have a small one beside */
const TOADCAPS = ['#b9785a', '#c98a5e', '#a8684e', '#d9a066'];
function toad(g, x, foot, h, r, col) {
  piece(
    g,
    '#f6efe2',
    P([
      [x - r * 0.3, foot],
      [x + r * 0.3, foot],
      [x + r * 0.22, foot - h],
      [x - r * 0.22, foot - h]
    ]),
    0.5
  );
  piece(g, '#e9dcc4', E(x, foot - h, r * 0.9, r * 0.16), 0.4);
  const dome = [];
  for (let i = 0; i <= 12; i++)
    dome.push([x + Math.cos((i / 12) * Math.PI) * r, foot - h - Math.sin((i / 12) * Math.PI) * r * 0.72]);
  piece(g, col, P(dome), 0.7);
  for (const [dx, dy, k] of [
    [-0.4, 0.3, 0.14],
    [0.15, 0.5, 0.12],
    [0.5, 0.22, 0.1]
  ])
    ink(g, 'rgba(255,248,232,.75)', E(x + dx * r, foot - h - dy * r, k * r, k * r * 0.8));
}
export const TOADSTOOL = {
  w: 96,
  h: 80,
  size: 0.2,
  n: 4,
  draw(g, v) {
    const col = TOADCAPS[v % 4];
    if (v % 2) toad(g, 72, 70, 12, 13, TOADCAPS[(v + 1) % 4]);
    toad(g, v % 2 ? 40 : 48, 70, 22, 26, col);
  }
};
const LEAF = [
    [0, 0],
    [0.05, 0.035],
    [0.11, 0.03],
    [0.16, 0],
    [0.11, -0.03],
    [0.05, -0.035]
  ],
  leafGeo = card(LEAF, 0.008, paper('#d9a066')).geometry;
export function fallenLeaf(R) {
  const m = paper(pickOf(R, ['#d9a066', '#c98a5e', '#e2b56b', '#b9785a'])),
    f = new THREE.Mesh(leafGeo, [m, m]);
  f.receiveShadow = true;
  f.rotation.x = -Math.PI / 2 + (R() - 0.5) * 0.3;
  f.rotation.z = R() * 6.28;
  f.position.y = 0.012;
  const g = new THREE.Group();
  g.add(f);
  return g;
}

/* ---------------- the beach ---------------- */
const BLADE = [
    [-0.016, 0],
    [0.016, 0],
    [0.004, 0.5]
  ],
  bladeGeo = card(BLADE, 0.008, paper('#c9c08a')).geometry;
export function beachGrass(R) {
  const g = new THREE.Group(),
    n = 6 + Math.floor(R() * 4);
  // (she walks through it, footing.js)
  g.userData.walkIn = true;
  for (let i = 0; i < n; i++) {
    const m = paper(pickOf(R, ['#c9c08a', '#b4b97c', '#d6cc98', '#a8b47c']), { side: THREE.DoubleSide }),
      b = new THREE.Mesh(bladeGeo, [m, m]);
    b.castShadow = true;
    const hold = new THREE.Group();
    hold.rotation.y = R() * 6.28;
    b.rotation.z = (R() - 0.5) * 0.9;
    b.scale.set(1, 0.8 + R() * 0.9, 1);
    hold.add(b);
    hold.position.set((R() - 0.5) * 0.12, 0, (R() - 0.5) * 0.12);
    g.add(hold);
  }
  return g;
}
const starGeoF = card(
  sunPts(0.13, 5).map(([x, y], i) => (i % 2 ? [x * 0.62, y * 0.62] : [x, y])),
  0.02,
  paper('#f2b56b')
).geometry;
export function starfish(R) {
  const m = paper(pickOf(R, ['#f2b56b', '#e98f8f', '#f4a6c4'])),
    f = new THREE.Mesh(starGeoF, [m, m]);
  f.castShadow = true;
  f.rotation.x = -Math.PI / 2;
  f.rotation.z = R() * 6.28;
  f.position.y = 0.02;
  f.scale.setScalar(0.8 + R() * 0.5);
  const g = new THREE.Group();
  g.add(f);
  return g;
}
export function driftwood(S, x, y, z, a = 0.3, l = 1.4) {
  const m = mesh(new THREE.CylinderGeometry(0.07, 0.09, l, 7), '#d9cfc2');
  m.rotation.z = Math.PI / 2;
  m.rotation.y = a;
  m.position.set(x, y + 0.08, z);
  S.root.add(m);
  const b = mesh(new THREE.CylinderGeometry(0.03, 0.045, 0.35, 5), '#cfc4b6');
  b.position.set(x + Math.cos(a) * 0.2, y + 0.2, z - Math.sin(a) * 0.2);
  b.rotation.z = 0.7;
  S.root.add(b);
  S.solid({ x, z, r: 0.3 });
}
/** the fisherwoman's net, hung up to dry between two poles that stand in the water: knotted cream mesh, red and white floats along
 *  its rope, a starfish still in it. (x, z) its middle, y the water. (Never a boat with oars here: the oar is what she is looking for) */
export function dryingNet(S, x, y, z, a = 0) {
  const g = new THREE.Group(),
    W = 0.92,
    add = (pts, t, col, px, py, pz, holes) => {
      const m = card(pts, t, paper(col), edgeMat, holes);
      m.position.set(px, py, pz);
      g.add(m);
      return m;
    },
    box = (w, h) => [
      [-w, 0],
      [w, 0],
      [w, h],
      [-w, h]
    ];
  g.position.set(x, y, z);
  g.rotation.y = a;
  S.root.add(g);
  for (const s of [-1, 1]) {
    add(box(0.05, 2.0), 0.09, '#8d6a48', s * W, -0.4, 0);
    add(box(0.07, 0.07), 0.12, '#fbf5ea', s * W, 1.36, 0); // (the rope's knot)
  }
  // the net hangs from the rope in a lazy bow, lower in the middle, its bottom loose just over the waves
  const sag = u => 4 * u * (1 - u),
    at = (u, v) => [
      -W + 0.05 + u * (2 * W - 0.1),
      (1 - v) * (0.42 - 0.2 * sag(u) + 0.03 * Math.sin(u * 19)) + v * (1.4 - 0.2 * sag(u))
    ],
    N = 14,
    M = 8,
    edge = (v, back) => Array.from({ length: 29 }, (_, i) => at(back ? 1 - i / 28 : i / 28, v)),
    holes = [];
  for (let i = 1; i < N; i++)
    for (let j = 1; j < M; j++)
      if ((i + j) % 2) {
        const k = 0.8;
        holes.push([at((i - k) / N, j / M), at(i / N, (j - k) / M), at((i + k) / N, j / M), at(i / N, (j + k) / M)]);
      }
  add([...edge(0), ...edge(1, true)], 0.02, '#f3e6c4', 0, 0, 0, holes);
  for (let i = 0; i < 7; i++) {
    const [px, py] = at((i + 0.5) / 7, 1);
    add(
      Array.from({ length: 12 }, (_, k) => [Math.cos((k / 12) * 6.283) * 0.095, Math.sin((k / 12) * 6.283) * 0.075]),
      0.05,
      i % 2 ? '#fbf5ea' : '#d9604f',
      px,
      py,
      0.03
    );
  }
  const [sx, sy] = at(0.66, 0.42);
  add(
    Array.from({ length: 10 }, (_, k) => {
      const r = k % 2 ? 0.075 : 0.17;
      return [Math.sin((k / 10) * 6.283 + 0.25) * r, Math.cos((k / 10) * 6.283 + 0.25) * r];
    }),
    0.04,
    '#f2a35b',
    sx,
    sy,
    0.035
  );
  S.wall(x, z, 1.0, 0.2);
}

/* ---------------- the rainbow island ---------------- */
const SWEET = ['#f4a6c4', '#f2b56b', '#f2d86b', '#9ed9a0', '#8fc3e0', '#bba6ea'];
const sprinkleGeo = new THREE.BoxGeometry(0.1, 0.02, 0.032);
export function sprinkle(R) {
  const f = new THREE.Mesh(sprinkleGeo, paper(pickOf(R, SWEET)));
  f.receiveShadow = true;
  f.rotation.y = R() * 6.28;
  f.position.y = 0.012;
  const g = new THREE.Group();
  g.add(f);
  return g;
}

/* ---------------- the castle ---------------- */
/** a low hedge with roses, from (x0, z0) to (x1, z1) along x or along z */
/** (a geometry with a crisp edge between every two faces: the castle's things folded from card, not smooth and round) */
const castleFacet = geo => {
  const g = geo.index ? geo.toNonIndexed() : geo;
  g.computeVertexNormals();
  return g;
};
/** (`field`: the castle's cardfield; its roses are then little cut-paper cards in it, turned to the camera: Oscar,
 *  2026-12-01, "make everything but the world itself paper style") */
export function roseHedge(S, x0, z0, x1, z1, y, seed = 1, field = null) {
  const R = rng(seed),
    w = Math.abs(x1 - x0) + 0.34,
    d = Math.abs(z1 - z0) + 0.34,
    cx = (x0 + x1) / 2,
    cz = (z0 + z1) / 2;
  const b = mesh(new THREE.BoxGeometry(w, 0.36, d), '#5f8665');
  b.position.set(cx, y + 0.18, cz);
  S.root.add(b);
  const n = Math.round((w + d) * (field ? 2.2 : 3));
  for (let i = 0; i < n; i++) {
    if (field) {
      // (along the hedge, a little in front of its middle line, so they sit on its top and show over its front edge)
      const u = (i + 0.5 + (R() - 0.5) * 0.5) / n;
      field.add(
        'bud',
        x0 === x1 ? cx + (R() - 0.3) * (w - 0.14) * 0.6 : x0 + (x1 - x0) * u,
        y + 0.3,
        x0 === x1 ? z0 + (z1 - z0) * u : cz + (R() - 0.3) * (d - 0.14) * 0.6,
        { v: i % 4 }
      );
      continue;
    }
    const r = mesh(new THREE.SphereGeometry(0.045, 6, 5), pickOf(R, ['#e98f8f', '#d9706c', '#f4a6c4', '#f8dde4']));
    r.position.set(cx + (R() - 0.5) * (w - 0.1), y + 0.37, cz + (R() - 0.5) * (d - 0.1));
    S.root.add(r);
  }
  S.wall(cx, cz, w / 2, d / 2);
}
export function pennant(S, x, y, z, col = '#e98f8f') {
  const p = mesh(castleFacet(new THREE.CylinderGeometry(0.025, 0.03, 1.9, 6)), '#8d6a48');
  p.position.set(x, y + 0.95, z);
  S.root.add(p);
  const f = card(
    [
      [0, 0],
      [0.5, -0.14],
      [0, -0.28]
    ],
    0.014,
    paper(col, { side: THREE.DoubleSide })
  );
  f.position.set(x + 0.02, y + 1.88, z);
  S.root.add(f);
  const k = mesh(castleFacet(new THREE.OctahedronGeometry(0.05)), '#f2c65c');
  k.position.set(x, y + 1.93, z);
  S.root.add(k);
  S.solid({ x, z, r: 0.08 });
}
/** a golden ball on a stone pedestal in the middle of the court. A tap: it spins, and glitters */
export function goldBall(S, x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  S.root.add(g);
  // folded card (Oscar, 2026-12-01: "make everything but the world itself paper style"): a six-sided pedestal, and a ball
  // folded from eight gores of gold paper in two shades, so its spin shows
  for (const [r, h, py] of [
    [0.6, 0.14, 0.07],
    [0.4, 0.5, 0.39],
    [0.48, 0.1, 0.69]
  ]) {
    const m = mesh(castleFacet(new THREE.CylinderGeometry(r * 0.92, r, h, 6)), '#d9cfc2');
    m.position.y = py;
    g.add(m);
  }
  const spin = new THREE.Group();
  spin.position.y = 1.1;
  spin.userData.live = true;
  g.add(spin);
  for (let i = 0; i < 8; i++)
    spin.add(
      mesh(
        castleFacet(new THREE.SphereGeometry(0.35, 1, 6, (i * Math.PI) / 4, Math.PI / 4)),
        i % 2 ? '#e2a94a' : '#f2c65c'
      )
    );
  S.glue(spin);
  S.solid({ x, z, r: 0.62 });
  const [wx, wz] = S.at([x, z]);
  let w = 0,
    spins = 0;
  S.tap(g, () => {
    w = 9;
    spins++;
    S.sfx.hop();
    S.confetti(wx, y + 1.5, wz, ['#f2c65c', '#f6dfa6', '#fbf5ea'], 12, S.starGeo, 2.2);
  });
  return {
    state: () => ({ spins }),
    step({ dt }) {
      if (w > 0.05) {
        spin.rotation.y += w * dt;
        w *= Math.exp(-dt * 1.1);
      }
    }
  };
}
