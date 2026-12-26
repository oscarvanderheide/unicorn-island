// The toymaker's workshop on Castle Island (docs/islands/kasteel-plan.md, beat 5): a machine on the back wall that she
// builds herself. A drive wheel at the bottom, five bare pegs, a winding drum above, and through a hole in the wall the
// end of the drawbridge's eastern chain, hanging slack. Loose gears stand on the shelves and two belts hang on hooks.
//   turning     the drive wheel follows her finger, either way, and coasts on when she lets go
//   gears       drag one onto a peg. Two gears turn each other when their radii fill the gap between them exactly; too small
//               and there is a gap, too big and it does not fit (it knocks and goes back to its shelf)
//   belts       drag one onto a wheel and it hangs there; drag its loose end onto another wheel. It is only so long, and
//               a hub or a bare peg in between is in its way. Pulled too far it comes off
//   the sums    trains(): from the drive wheel out, neighbours in mesh turn opposite ways, wheels on one belt the same way,
//               the smaller the faster. A ring that asks one wheel to turn both ways jams: everything on it strains and rattles
//   the drum    winds the chain either way round, and unwinds it again. WIND turns and the pawl drops: onDone(), once.
//               From then on the pawl holds the chain and the drum's rim slips round its reel: a toy for good
//   help()      her sister does it (kasteelzus.js): she clears it, puts two gears on their pegs and turns the drive wheel
//   the toys    three little automata on three pegs' shafts: a bird (peg 2), a frog (peg 3), a knight (peg 5). They move with
//               the shaft's own angle, so slow is slow, and they face the way it turns
// How to mount it, in a set's build:
//   const werk = gearworks(S, { x, y, z, done: () => stage.is.oost(), onDone: () => stage.earn('oost') });
//   werk.step(e) in the set's step, `werkplaats: werk` in its toys, and (for the test) `werkplaats: [x, z + 2]` in its places.
// It takes 7 by 2 steps round (x, z), 3.6 high. She stands at x - 2.4, z + 1.2; her unicorn waits beside the building at
// x - 4.7 or x + 4.7 (z + 1.5), or else x - 3.7, z + 2.2: one of these must be ground, or it stays where it was. Nothing
// tall may stand south of it for some 9 steps, where the camera looks through. The arrangement is not saved (marks can
// only be added): after loading, the parts stand on their shelves; only the win is kept, by the caller.
import { THREE, paper, card, lazyTex, circlePts, PAPER } from './kit.js';
import { cutout, piece, ink, line, eye, E, S as SH, C, P, U } from './cut.js';
import { standCard } from './cardfield.js';
import { run } from './sister.js';

/* ---------------- the layout, on the wall: u to the right, v up, both from the middle of the workshop's foot ---------------- */
// (every distance between two wheels that should mesh is a whole number of K; the others are well off, so a gap looks like
//  a gap. Found by search: both ways round by gears alone even close with their teeth in step)
const K = 0.14,
  SIZE = { S: 2 * K, M: 3 * K, L: 4 * K },
  TOOTH = 0.045,
  HUB = 0.42,
  PIN = 0.05,
  REACH = 1.8,
  WIND = 3 * Math.PI * 2,
  FAST = 7;
const NODES = (() => {
  const D = [0.9, 0.85],
    W = [D[0] - 0.44, D[1] + 1.85];
  const off = (p, r, a) => [p[0] + r * Math.cos(a), p[1] + r * Math.sin(a)];
  // where two circles meet, on the side `s`
  const meet = (a, ra, b, rb, s) => {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      d = Math.hypot(dx, dy),
      t = (ra * ra - rb * rb + d * d) / (2 * d),
      h = Math.sqrt(ra * ra - t * t);
    return [a[0] + (dx / d) * t + (s * h * dy) / d, a[1] + (dy / d) * t - (s * h * dx) / d];
  };
  const p2 = off(W, 6 * K, -0.34),
    p1 = meet(D, 7 * K, p2, 6 * K, 1),
    p4 = off(W, 5 * K, 3.84),
    p3 = meet(D, 8 * K, p4, 6 * K, -1),
    p5 = meet(p1, 5 * K, p2, 5 * K, 1);
  return { D, W, 1: p1, 2: p2, 3: p3, 4: p4, 5: p5 };
})();
const PEGS = ['1', '2', '3', '4', '5'],
  FIXED = { D: SIZE.L, W: SIZE.M };
const gap = (a, b) => Math.hypot(NODES[a][0] - NODES[b][0], NODES[a][1] - NODES[b][1]);
const wheelR = (n, on) => FIXED[n] || (on[n] ? SIZE[on[n]] : 0);

/** what stops a gear of this size going on this peg (another wheel, or a belt's name), or null. `on`: { peg: size } */
export function gearStop(peg, size, on, belts = []) {
  for (const n of ['D', 'W', ...PEGS]) {
    if (n === peg) continue;
    const r = wheelR(n, on);
    if (r && gap(peg, n) < SIZE[size] + r - 0.02) return n;
  }
  for (const b of belts)
    if (b && b[1] && !b.includes(peg) && rubs(b[0], b[1], NODES[peg], SIZE[size] * HUB, on)) return b;
  return null;
}
/** does a hub (or a bare peg) of radius r at p stand in the way of a belt round a and b? */
function rubs(a, b, p, r, on) {
  const A = NODES[a],
    B = NODES[b],
    dx = B[0] - A[0],
    dy = B[1] - A[1],
    d = Math.hypot(dx, dy),
    t = ((p[0] - A[0]) * dx + (p[1] - A[1]) * dy) / (d * d);
  if (t <= 0 || t >= 1) return false;
  const off = Math.abs(dx * (p[1] - A[1]) - dy * (p[0] - A[0])) / d,
    half = HUB * (wheelR(a, on) * (1 - t) + wheelR(b, on) * t);
  return off < half + r + 0.01;
}
/** what stops a belt going round both a and b: 'far', the wheel or peg in between, or null */
export function beltStop(a, b, on) {
  if (a === b || !wheelR(a, on) || !wheelR(b, on)) return 'none';
  if (gap(a, b) > REACH) return 'far';
  for (const n of ['D', 'W', ...PEGS])
    if (n !== a && n !== b && rubs(a, b, NODES[n], Math.max(PIN, wheelR(n, on) * HUB), on)) return n;
  return null;
}
/** the sums: which wheels turn together, and how. `on`: { peg: size }, `belts`: [[a, b], ...]. Gives back groups of
 *  { nodes, ratio: { node: turns for one turn of the first }, edges, jam }; the drive wheel's group is the first */
export function trains(on, belts) {
  const all = ['D', 'W', ...PEGS].filter(n => wheelR(n, on)),
    edges = [];
  for (let i = 0; i < all.length; i++)
    for (let j = i + 1; j < all.length; j++) {
      const ra = wheelR(all[i], on),
        rb = wheelR(all[j], on);
      if (Math.abs(gap(all[i], all[j]) - ra - rb) < 0.015)
        edges.push({ a: all[i], b: all[j], k: -ra / rb, mesh: true });
    }
  for (const b of belts)
    if (b && b[1]) edges.push({ a: b[0], b: b[1], k: wheelR(b[0], on) / wheelR(b[1], on), mesh: false });
  const seen = new Set(),
    groups = [];
  for (const root of all) {
    if (seen.has(root)) continue;
    const g = { nodes: [root], ratio: { [root]: 1 }, edges: [], tree: [], jam: false };
    seen.add(root);
    for (let i = 0; i < g.nodes.length; i++) {
      const n = g.nodes[i];
      for (const e of edges) {
        if (e.a !== n && e.b !== n) continue;
        const m = e.a === n ? e.b : e.a,
          r = g.ratio[n] * (e.a === n ? e.k : 1 / e.k);
        if (!g.edges.includes(e)) g.edges.push(e);
        if (!seen.has(m)) {
          seen.add(m);
          g.nodes.push(m);
          g.ratio[m] = r;
          g.tree.push([n, m, e]);
        } else if (Math.abs(g.ratio[m] - r) > 1e-3) g.jam = true;
      }
    }
    groups.push(g);
  }
  return groups;
}

/* ---------------- drawings ---------------- */
const BIRD = {
  w: 130,
  h: 110,
  draw(g) {
    piece(
      g,
      '#7fa9b8',
      P([
        [34, 62],
        [8, 44],
        [12, 70],
        [40, 80]
      ])
    );
    piece(
      g,
      '#9cc7d2',
      SH([
        [30, 58],
        [52, 42],
        [92, 40],
        [104, 66],
        [84, 94],
        [46, 92]
      ])
    );
    piece(g, '#9cc7d2', E(92, 38, 22, 21));
    piece(g, '#F4ECDC', E(76, 76, 22, 14), 0.4);
    piece(
      g,
      '#E6B748',
      P([
        [111, 32],
        [126, 40],
        [110, 46]
      ])
    );
    ink(g, 'rgba(240,120,150,.4)', E(100, 47, 6, 4));
    eye(g, 98, 35, 5);
  }
};
const WING = {
  w: 80,
  h: 60,
  draw(g) {
    piece(
      g,
      '#6f9aab',
      SH([
        [70, 40],
        [60, 14],
        [30, 10],
        [8, 22],
        [24, 34],
        [20, 44],
        [44, 50],
        [62, 54]
      ])
    );
    line(g, '#9cc7d2', 2.5, [
      [56, 34],
      [28, 24]
    ]);
    line(g, '#9cc7d2', 2.5, [
      [56, 40],
      [34, 38]
    ]);
  }
};
const KNIGHT = {
  w: 120,
  h: 140,
  draw(g) {
    piece(
      g,
      '#d9706c',
      SH([
        [62, 34],
        [58, 8],
        [30, 2],
        [8, 20],
        [6, 44],
        [20, 36],
        [34, 28],
        [46, 40]
      ])
    );
    piece(
      g,
      '#a99fc6',
      SH([
        [32, 88],
        [58, 78],
        [82, 88],
        [84, 126],
        [58, 134],
        [30, 126]
      ])
    );
    piece(
      g,
      '#8f97b0',
      P([
        [28, 34],
        [56, 24],
        [86, 32],
        [90, 84],
        [30, 86]
      ])
    );
    piece(
      g,
      '#f6dcc4',
      P([
        [46, 52],
        [90, 50],
        [92, 78],
        [48, 80]
      ]),
      0.4
    );
    piece(
      g,
      '#b4bccd',
      P([
        [26, 38],
        [90, 34],
        [94, 50],
        [28, 54]
      ]),
      0.7
    );
    for (const x of [44, 58, 72])
      line(g, '#6f7791', 3, [
        [x, 45],
        [x + 7, 44.5]
      ]);
    ink(g, 'rgba(240,120,150,.45)', E(58, 74, 6, 4));
    eye(g, 62, 64, 5);
    eye(g, 80, 63, 5);
    line(g, '#33262e', 2, [
      [68, 73],
      [72, 75],
      [77, 73]
    ]);
    piece(
      g,
      '#e6b748',
      P([
        [68, 90],
        [106, 88],
        [106, 110],
        [88, 128],
        [70, 112]
      ])
    );
    piece(
      g,
      '#d9706c',
      P([
        [84, 94],
        [91, 94],
        [91, 101],
        [99, 101],
        [99, 108],
        [91, 108],
        [91, 118],
        [84, 118],
        [84, 108],
        [76, 108],
        [76, 101],
        [84, 101]
      ]),
      0.4
    );
  }
};
const LEG = {
  w: 44,
  h: 56,
  draw(g) {
    piece(g, '#8f97b0', C(18, 12, 18, 38, 8, 8));
    piece(
      g,
      '#7A5A3E',
      SH([
        [8, 36],
        [28, 36],
        [38, 46],
        [36, 50],
        [8, 50]
      ])
    );
  }
};
const FROG = {
  w: 140,
  h: 112,
  draw(g) {
    piece(g, '#5f8a58', E(34, 86, 24, 14));
    piece(
      g,
      '#7fae6a',
      SH([
        [18, 70],
        [44, 44],
        [92, 40],
        [116, 66],
        [104, 98],
        [40, 102]
      ])
    );
    piece(g, '#7fae6a', E(72, 28, 15, 15));
    piece(g, '#7fae6a', E(100, 28, 15, 15));
    piece(g, '#F4ECDC', E(84, 82, 26, 14), 0.4);
    piece(g, '#5f8a58', E(48, 98, 20, 7));
    piece(g, '#5f8a58', E(104, 98, 18, 7));
    eye(g, 75, 27, 7);
    eye(g, 103, 27, 7);
    line(g, '#33262e', 3, [
      [84, 60],
      [102, 64],
      [118, 58]
    ]);
    ink(g, 'rgba(240,120,150,.4)', E(76, 58, 7, 5));
  }
};

const COL = {
  S: ['#e6b748', '#c9962f'],
  M: ['#9ed9cf', '#74b5aa'],
  L: ['#bba6ea', '#9583c4'],
  D: ['#e98f8f', '#c76f72'],
  W: ['#cdd5de', '#9fa7bd']
};
/** a gear's outline: N teeth, one of them pointing along u, so angle 0 is a tooth to the right */
function gearPts(r) {
  const n = Math.round((r / K) * 4),
    p = (Math.PI * 2) / n,
    out = [];
  for (let i = 0; i < n; i++)
    for (const [a, rr] of [
      [-0.27, r - TOOTH],
      [-0.13, r + TOOTH],
      [0.13, r + TOOTH],
      [0.27, r - TOOTH]
    ])
      out.push([Math.cos((i + a) * p) * rr, Math.sin((i + a) * p) * rr]);
  return out;
}
const pitch = r => (Math.PI * 2) / Math.round((r / K) * 4);
const facets = (r, n) =>
  Array.from({ length: n }, (_, i) => [Math.cos((i / n) * Math.PI * 2) * r, Math.sin((i / n) * Math.PI * 2) * r]);

/** a wheel of card: the toothed plate with its windows, a hub in front for the belts, a cap. In its own x/y plane */
function wheel(r, cols, windows, grips = false) {
  const g = new THREE.Group(),
    face = paper(cols[0]),
    dark = paper(cols[1]),
    cream = paper('#f4ecdc');
  const holes = [],
    mid = (r * HUB + r) / 2 - 0.015,
    hr = Math.min((r - r * HUB) / 2 - 0.05, 0.11);
  for (let i = 0; i < windows; i++) {
    const a = ((i + 0.5) / windows) * Math.PI * 2;
    holes.push(
      facets(hr, 12)
        .map(([x, y]) => [x + Math.cos(a) * mid, y + Math.sin(a) * mid])
        .reverse()
    );
  }
  const plate = card(gearPts(r), 0.07, face, dark, holes);
  plate.position.z = 0.085;
  g.add(plate);
  // (the big wheel she turns has pale grips painted between its windows: it is hers to hold)
  for (let i = 0; i < (grips ? windows : 1); i++) {
    const a = (i / windows) * Math.PI * 2,
      dot = card(
        facets(grips ? 0.06 : 0.032, 10).map(([x, y]) => [x + Math.cos(a) * mid, y + Math.sin(a) * mid]),
        0.014,
        cream
      );
    dot.position.z = 0.125;
    dot.castShadow = false;
    g.add(dot);
  }
  const hub = card(facets(r * HUB, 12), 0.13, dark);
  hub.position.z = 0.185;
  g.add(hub);
  const cap = card(facets(r * HUB * 0.62, 8), 0.02, face);
  cap.position.z = 0.26;
  g.add(cap);
  return g;
}

/** a loop round two circles [u, v, r], as `n` points going round, each [u, v, nu, nv] with the outward side; and its length */
function loopPts(A, B, n, out) {
  let [ax, ay, ar] = A,
    [bx, by, br] = B,
    d = Math.hypot(bx - ax, by - ay);
  if (d <= Math.abs(ar - br) + 1e-4) {
    if (br > ar) [ax, ay, ar] = B;
    const L = Math.PI * 2 * ar;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      out[i] = [ax + Math.cos(a) * ar, ay + Math.sin(a) * ar, Math.cos(a), Math.sin(a)];
    }
    return L;
  }
  const base = Math.atan2(by - ay, bx - ax),
    q = Math.acos((ar - br) / d),
    t = Math.sqrt(d * d - (ar - br) * (ar - br)),
    a1 = Math.PI * 2 - 2 * q,
    l1 = a1 * ar,
    l2 = 2 * q * br,
    L = l1 + l2 + 2 * t;
  for (let i = 0; i < n; i++) {
    let s = (i / n) * L;
    if (s < l1) {
      const a = base + q + s / ar;
      out[i] = [ax + Math.cos(a) * ar, ay + Math.sin(a) * ar, Math.cos(a), Math.sin(a)];
    } else if ((s -= l1) < t) {
      const a = base - q,
        k = s / t;
      out[i] = [
        ax + Math.cos(a) * ar * (1 - k) + (bx - ax + Math.cos(a) * br) * k,
        ay + Math.sin(a) * ar * (1 - k) + (by - ay + Math.sin(a) * br) * k,
        Math.cos(a),
        Math.sin(a)
      ];
    } else if ((s -= t) < l2) {
      const a = base - q + s / br;
      out[i] = [bx + Math.cos(a) * br, by + Math.sin(a) * br, Math.cos(a), Math.sin(a)];
    } else {
      s -= l2;
      const a = base + q,
        k = s / t;
      out[i] = [
        bx + Math.cos(a) * br + (ax - bx + Math.cos(a) * (ar - br)) * k,
        by + Math.sin(a) * br + (ay - by + Math.sin(a) * (ar - br)) * k,
        Math.cos(a),
        Math.sin(a)
      ];
    }
  }
  return L;
}
/** a belt: one strip of card bent round a loop, with studs that run along it. set(A, B, z, shift) lays it */
function beltMesh(col, stud) {
  const N = 84,
    pts = [],
    g = new THREE.Group(),
    geo = new THREE.BufferGeometry(),
    // three faces round the loop: the outside, the front, the inside; each its own corners, for a cut look
    pos = new Float32Array(N * 6 * 3),
    nor = new Float32Array(N * 6 * 3),
    uv = new Float32Array(N * 6 * 2),
    idx = [];
  for (let i = 0; i < N; i++) {
    const j = (i + 1) % N;
    for (let f = 0; f < 3; f++) {
      const a = i * 6 + f * 2,
        b = j * 6 + f * 2;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
      uv.set([i * 0.09, f * 0.2, i * 0.09, f * 0.2 + 0.1], a * 2);
    }
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.setIndex(idx);
  const m = new THREE.Mesh(geo, paper(col, { side: THREE.DoubleSide }));
  m.castShadow = true;
  m.frustumCulled = false;
  g.add(m);
  const M = 7,
    studs = new THREE.InstancedMesh(card(facets(0.018, 6), 0.012, paper(stud)).geometry, paper(stud), M),
    mat = new THREE.Matrix4();
  studs.frustumCulled = false;
  g.add(studs);
  g.traverse(o => (o.userData.live = true));
  return {
    g,
    set(A, B, z, shift, thick = 0.042) {
      const L = loopPts(A, B, N, pts),
        w = 0.022;
      for (let i = 0; i < N; i++) {
        const [u, v, nu, nv] = pts[i],
          ou = u + nu * thick,
          ov = v + nv * thick,
          k = i * 18;
        pos.set([ou, ov, z - w, ou, ov, z + w, ou, ov, z + w, u, v, z + w, u, v, z + w, u, v, z - w], k);
        nor.set([nu, nv, 0, nu, nv, 0, 0, 0, 1, 0, 0, 1, -nu, -nv, 0, -nu, -nv, 0], k);
      }
      geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = true;
      for (let i = 0; i < M; i++) {
        const s = ((((i / M + shift / L) % 1) + 1) % 1) * N,
          a = pts[Math.floor(s) % N],
          b = pts[(Math.floor(s) + 1) % N],
          k = s - Math.floor(s),
          h = thick / 2;
        mat.makeTranslation(
          (a[0] + a[2] * h) * (1 - k) + (b[0] + b[2] * h) * k,
          (a[1] + a[3] * h) * (1 - k) + (b[1] + b[3] * h) * k,
          z + w + 0.006
        );
        studs.setMatrixAt(i, mat);
      }
      studs.instanceMatrix.needsUpdate = true;
      return L;
    }
  };
}

/* ---------------- the workshop ---------------- */
/** @param o { x, y, z, done, onDone }: the middle of its foot, the ground's height; done() says whether the chain was
 *  already wound tight (an earlier visit), onDone() is called once when she does it */
export function gearworks(S, { x, y, z, done = () => false, onDone = () => {} }) {
  const { girl, sfx } = S,
    [wx, wz] = S.at([x, z]),
    // the face of the back wall, in the workshop's own measure
    ZW = -0.4;
  const g = new THREE.Group();
  g.position.set(x, y, z);
  S.root.add(g);
  const add = (m, u, v, zz) => {
    m.position.set(u, v, zz);
    g.add(m);
    return m;
  };
  const box = (w, h, d, col, u, v, zz, parent = g) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), paper(col));
    m.castShadow = m.receiveShadow = true;
    m.position.set(u, v, zz);
    parent.add(m);
    return m;
  };
  const rect = (a, b, c, d) => [
    [a, b],
    [c, b],
    [c, d],
    [a, d]
  ];

  /* the building: a plank wall with a hole in it, two sloping sides, posts, a shingled lean-to roof, a scalloped awning */
  const HOLE = [-1.45, 2.5, -0.3, 3.2],
    WOOD = '#eee0c8',
    WOOD2 = '#c79a66',
    POST = '#a9815a',
    H = 3.4,
    HW = 3.4;
  {
    const back = add(
      card(rect(-HW, 0, HW, H + 0.12), 0.08, paper(WOOD), paper(WOOD2), [rect(...HOLE).reverse()]),
      0,
      0,
      ZW - 0.04
    );
    back.castShadow = false;
    // the planks' joints, printed lines of darker paper, broken where the hole is
    for (let i = 1; i < 10; i++) {
      const u = -HW + (i / 10) * HW * 2,
        cut = u > HOLE[0] && u < HOLE[2];
      for (const [a, b] of cut
        ? [
            [0.06, HOLE[1]],
            [HOLE[3], H]
          ]
        : [[0.06, H]]) {
        const j = box(0.012, b - a, 0.006, '#d9c19a', u, (a + b) / 2, ZW + 0.002);
        j.castShadow = false;
      }
    }
    // the hole's frame
    const [a, b, c, d] = HOLE;
    for (const [w, h, u, v] of [
      [c - a + 0.16, 0.08, (a + c) / 2, b - 0.03],
      [c - a + 0.16, 0.08, (a + c) / 2, d + 0.03],
      [0.08, d - b, a - 0.03, (b + d) / 2],
      [0.08, d - b, c + 0.03, (b + d) / 2]
    ])
      box(w, h, 0.05, POST, u, v, ZW + 0.02);
    // the floor's planks, and the sides, low in front so the light comes in
    box(HW * 2 + 0.1, 0.06, 1.35, WOOD2, 0, 0.03, 0.22);
    for (const s of [-1, 1]) {
      const side = card(
        [
          [-0.05, 0],
          [0.95, 0],
          [0.95, 1.0],
          [0.55, 1.35],
          [0.35, H],
          [-0.05, H + 0.1]
        ],
        0.07,
        paper(WOOD),
        paper(WOOD2)
      );
      side.rotation.y = -Math.PI / 2;
      side.castShadow = false;
      add(side, s * HW, 0, ZW);
      box(0.12, 1.06, 0.12, POST, s * HW, 0.53, ZW + 0.95);
      box(0.12, H, 0.1, POST, s * (HW - 0.02), H / 2, ZW + 0.32).castShadow = false;
    }
    box(HW * 2 + 0.12, 0.1, 0.1, POST, 0, H + 0.02, ZW + 0.34).castShadow = false;
    // the roof: three rows of lilac shingles, each a strip with a scalloped lower edge
    const LILAC = ['#a99fc6', '#b9acd8', '#a99fc6'];
    for (let r = 0; r < 3; r++) {
      const pts = [
        [-HW - 0.1, 0.34],
        [-HW - 0.1, 0.06]
      ];
      const n = 20,
        w = (HW * 2 + 0.2) / n;
      for (let i = 0; i < n; i++)
        for (let k = 1; k <= 4; k++) {
          const a = Math.PI * (k / 4);
          pts.push([-HW - 0.1 + i * w + (w * (1 - Math.cos(a))) / 2, 0.06 - Math.sin(a) * 0.07]);
        }
      pts.push([HW + 0.1, 0.34]);
      const row = card(pts, 0.03, paper(LILAC[r]), paper('#8f86b0'));
      row.rotation.x = -1.02;
      row.castShadow = false;
      add(row, 0, H - 0.08 + r * 0.04, ZW + 0.44 - r * 0.14);
    }
  }
  // the shelf up on the left, and the tray along the floor
  const SHELF = 1.68,
    TRAY = 0.13;
  box(1.98, 0.06, 0.3, WOOD2, -2.36, SHELF - 0.03, ZW + 0.15);
  for (const u of [-3.1, -1.65]) box(0.07, 0.24, 0.2, POST, u, SHELF - 0.18, ZW + 0.1);
  box(2.6, 0.07, 0.3, WOOD2, -1.05, TRAY - 0.035, ZW + 0.15);

  /* the pegs: a round of darker wood on the wall and a pin */
  const pegs = {};
  for (const p of PEGS) {
    const [u, v] = NODES[p],
      ring = add(card(facets(0.135, 12), 0.03, paper(WOOD2)), u, v, ZW + 0.015);
    ring.castShadow = false;
    const pin = new THREE.Group();
    pin.userData.live = true;
    const rod = card(facets(PIN, 8), 0.2, paper('#7a5a3e'));
    rod.position.z = 0.12;
    pin.add(rod);
    add(pin, u, v, ZW);
    pegs[p] = { pin };
  }

  /* the wheels that stay: hers, and the drum's rim */
  const spin = {},
    turnable = (r, cols, holes, grips) => {
      const w = wheel(r, cols, holes, grips);
      w.userData.live = true;
      S.glue(w);
      return w;
    };
  spin.D = add(turnable(FIXED.D, COL.D, 5, true), ...NODES.D, ZW);
  spin.W = add(turnable(FIXED.W, COL.W, 4), ...NODES.W, ZW);
  // the reel in front of the rim: two flanges and the wound chain between them, thicker the more is on it
  const reel = new THREE.Group(),
    coil = card(facets(0.15, 10), 0.09, paper('#8f86b0'));
  reel.userData.live = coil.userData.live = true;
  coil.position.z = 0.31;
  reel.add(coil);
  for (const zz of [0.265, 0.365]) {
    const f = card(facets(zz > 0.3 ? 0.13 : 0.24, 8), 0.02, paper(zz > 0.3 ? '#e6b748' : '#a98250'));
    f.position.z = zz;
    reel.add(f);
  }
  for (const a of [0, 1]) {
    const b = box(0.22, 0.035, 0.02, '#8d6a48', 0, 0, 0.385, reel);
    b.rotation.z = (a * Math.PI) / 2;
  }
  S.glue(reel);
  add(reel, ...NODES.W, ZW);

  /* the loose gears, each with its own place on a shelf */
  const gears = [
    ['L', -2.68, SHELF],
    ['S', -1.76, SHELF],
    ['M', -1.86, TRAY],
    ['M', -0.9, TRAY],
    ['S', -0.13, TRAY]
  ].map(([size, u, base], i) => {
    const r = SIZE[size],
      grp = turnable(r, COL[size], { S: 3, M: 4, L: 5 }[size]),
      home = [u, base + r + TOOTH];
    add(grp, ...home, ZW);
    return { i, size, r, grp, home, u: home[0], v: home[1], up: 0, th: i * 0.4, peg: null, seated: false, knock: 0 };
  });
  /* the belts on their two hooks */
  const belts = [
    ['#8a5f8f', '#f4ecdc', 2.24],
    ['#4f8496', '#f4ecdc', 2.84]
  ].map(([col, stud, u], i) => {
    const mesh = beltMesh(col, stud);
    g.add(mesh.g);
    box(0.1, 0.1, 0.16, POST, u, 1.46, ZW + 0.08);
    // (ends: a wheel's name or null; A and B: the two circles it lies round, on their way to where they should be)
    return { i, mesh, hook: [u, 1.46], a: null, b: null, A: [u, 1.45, 0.06], B: [u, 0.78, 0.11], run: 0, boing: 0 };
  });

  /* the chain: comes from behind the wall, through the hole, onto the reel */
  const LINKS = 30,
    CH0 = [-1.95, 3.02, ZW - 0.45],
    links = new THREE.InstancedMesh(
      card(
        [...facets(0.05, 10).map(([a, b]) => [a + (a > 0 ? 0.025 : -0.025), b])],
        0.026,
        paper('#8f86b0'),
        paper('#6f6791'),
        [
          facets(0.024, 8)
            .map(([a, b]) => [a + (a > 0 ? 0.025 : -0.025), b])
            .reverse()
        ]
      ).geometry,
      paper('#8f86b0'),
      LINKS
    );
  links.castShadow = true;
  links.frustumCulled = false;
  links.userData.live = true;
  g.add(links);
  /* the pawl over the hole: up while the chain hangs, down on it for good once it is tight */
  const pawl = new THREE.Group();
  pawl.userData.live = true;
  pawl.add(
    card(
      [
        [-0.07, 0.05],
        [-0.06, -0.06],
        [0.36, -0.05],
        [0.47, -0.14],
        [0.53, -0.02],
        [0.44, 0.06]
      ],
      0.07,
      paper('#e6b748'),
      paper('#c9962f')
    )
  );
  {
    const nail = card(facets(0.045, 8), 0.05, paper('#7a5a3e'));
    nail.position.z = 0.04;
    pawl.add(nail);
  }
  add(pawl, -1.12, 3.27, ZW + 0.12);

  /* the automata: a small figure beside a peg, a brass rod from a crank on the peg's shaft to it */
  const pic = (D, h) => {
    const m = standCard(D, h, 2);
    m.castShadow = false;
    return m;
  };
  const hinge = (D, h, px, py) => {
    // a part that turns about a point of its drawing (px, py in the drawing's points)
    const p = new THREE.Group(),
      m = pic(D, h),
      k = h / D.h;
    m.position.set((D.w / 2 - px) * k, -(D.h - py) * k, 0);
    p.add(m);
    return p;
  };
  const automaton = (peg, u, v, build) => {
    const grp = new THREE.Group(),
      rod = box(1, 0.035, 0.02, '#c9962f', 0, 0, 0),
      crank = card(facets(0.05, 8), 0.02, paper('#c9962f'));
    grp.userData.live = rod.userData.live = crank.userData.live = true;
    rod.castShadow = false;
    g.add(crank);
    add(grp, u, v, ZW + 0.2);
    const flip = new THREE.Group();
    grp.add(flip);
    const move = build(flip);
    return { peg, u, v, grp, flip, rod, crank, move, ph: 0, dir: 1, face: 1, w: 0, hop: 0 };
  };
  box(0.72, 0.05, 0.24, POST, 2.82, 1.83, ZW + 0.12);
  box(0.62, 0.05, 0.24, POST, -1.1, 1.15, ZW + 0.12);
  box(0.34, 0.05, 0.24, POST, 1.56, 2.905, ZW + 0.12);
  const autos = {
    vogel: automaton('2', 1.56, 2.94, f => {
      f.add(pic(BIRD, 0.38));
      const wing = hinge(WING, 0.24, 64, 44);
      wing.position.set(-0.02, 0.2, 0.03);
      f.add(wing);
      return ph => {
        wing.rotation.z = -Math.sin(ph * 2) * 0.75;
        f.position.y = Math.max(0, Math.sin(ph * 2)) * 0.07;
      };
    }),
    ridder: automaton('5', 2.82, 1.86, f => {
      const body = new THREE.Group(),
        b = pic(KNIGHT, 0.58);
      b.position.y = 0.11;
      body.add(b);
      const legs = [-0.055, 0.045].map((lx, i) => {
        const l = hinge(LEG, 0.24, 18, 10);
        l.position.set(lx, 0.2, i ? 0.015 : -0.015);
        body.add(l);
        return l;
      });
      f.add(body);
      return ph => {
        const s = Math.sin(ph * 2);
        legs[0].rotation.z = s * 0.6;
        legs[1].rotation.z = -s * 0.6;
        body.position.y = Math.abs(s) * 0.035;
        body.rotation.z = s * 0.05;
      };
    }),
    kikker: automaton('3', -1.1, 1.18, f => {
      const b = pic(FROG, 0.42),
        tongue = new THREE.Group();
      f.add(b);
      tongue.add(
        card(
          [
            [0, -0.018],
            [0.3, -0.016],
            [0.35, -0.045],
            [0.41, 0],
            [0.35, 0.045],
            [0.3, 0.016],
            [0, 0.018]
          ],
          0.012,
          paper('#e98f8f')
        )
      );
      tongue.position.set(0.12, 0.2, 0.02);
      f.add(tongue);
      return ph => {
        const s = Math.max(0, Math.sin(ph));
        tongue.scale.x = Math.max(0.01, Math.sqrt(s));
        tongue.visible = s > 0.02;
        b.scale.set(1 + s * 0.05, 1 - s * 0.08, 1);
      };
    })
  };

  S.wall(x, z + 0.12, 3.5, 0.75);

  /* ---------------- what is going on ---------------- */
  let won = !!done(),
    told = won,
    wasDone = won,
    drop = won ? 1 : 0,
    twang = 0,
    theta = { D: 0.2, W: 0 },
    wound = won ? -WIND : 0,
    omega = {},
    speed = 0,
    pull = 0,
    strain = 0,
    shake = 0,
    knockT = 0,
    tickA = 0,
    tickT = 0,
    creakA = 0,
    groups = [],
    held = null,
    clock = 0,
    chainV = 2.9,
    idle = 0,
    hints = 0,
    sway = 0,
    playingIt = false,
    helper = -1, // (her sister at it: how long already)
    waitFor = null,
    chimes = 0;
  const on = () => Object.fromEntries(gears.filter(q => q.seated).map(q => [q.peg, q.size])),
    tied = () => belts.filter(b => b.a && b.b).map(b => [b.a, b.b]),
    gearAt = p => gears.find(q => q.peg === p) || null,
    radius = n => FIXED[n] || gearAt(n)?.r || 0;
  const ang = n => (n in FIXED ? theta[n] : gearAt(n).th),
    setAng = (n, a) => {
      if (n in FIXED) theta[n] = a;
      else gearAt(n).th = a;
    };
  /** something was put on or taken off: do the sums again, and turn the teeth of what now meshes into each other's gaps */
  const redo = () => {
    groups = trains(on(), tied());
    for (const q of groups)
      for (const [a, b, e] of q.tree) {
        if (!e.mesh) continue;
        const f = Math.atan2(NODES[b][1] - NODES[a][1], NODES[b][0] - NODES[a][0]),
          pb = pitch(radius(b)),
          want = f + Math.PI - pb * (0.5 - (f - ang(a)) / pitch(radius(a))),
          now = ang(b);
        setAng(b, want + Math.round((now - want) / pb) * pb);
      }
  };
  redo();
  const groupOf = n => groups.find(q => q.nodes.includes(n));

  /* ---------------- her finger ---------------- */
  const at = new THREE.Vector3(wx, y, wz + ZW + 0.15);
  /** where the finger is on the wall: [u, v] */
  const finger = (cx, cy) => {
    const p = S.fingerAt(cx, cy, at);
    return p ? [p.x - wx, p.y - y] : null;
  };
  const near = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  /** what the finger is on: { kind, ... } or null */
  const pick = p => {
    // a belt's loose end first: it hangs over the wheel it is on
    for (const b of belts) if (b.a && !b.b && near(p, b.B) < 0.27) return { kind: 'belt', b };
    let best = null,
      bd = 1e9;
    for (const q of gears) {
      const d = near(p, [q.u, q.v]) / (q.r + 0.05);
      if (d < 1 && d < bd) [best, bd] = [{ kind: 'gear', q }, d];
    }
    if (best) return best;
    if (near(p, NODES.D) < FIXED.D + 0.1) return { kind: 'wheel' };
    if (near(p, NODES.W) < FIXED.W + 0.05) return { kind: 'drum' };
    // a belt's straight run, between its two wheels, or a belt on its hook
    for (const b of belts) {
      const dx = b.B[0] - b.A[0],
        dy = b.B[1] - b.A[1],
        l2 = dx * dx + dy * dy || 1,
        t = Math.max(0, Math.min(1, ((p[0] - b.A[0]) * dx + (p[1] - b.A[1]) * dy) / l2));
      if (near(p, [b.A[0] + dx * t, b.A[1] + dy * t]) < 0.29) return { kind: 'belt', b, end: t < 0.5 ? 'a' : 'b' };
    }
    for (const q of gears) {
      const d = near(p, [q.u, q.v]) - q.r;
      if (d < 0.16 && d < bd) [best, bd] = [{ kind: 'gear', q }, d];
    }
    if (best) return best;
    for (const [name, a] of Object.entries(autos)) if (near(p, [a.u, a.v + 0.25]) < 0.38) return { kind: 'auto', name };
    return null;
  };
  /** a gear comes off its peg: a belt round it loses that end */
  const takeOff = q => {
    if (!q.peg) return;
    for (const b of belts) {
      if (b.a !== q.peg && b.b !== q.peg) continue;
      b.a = b.a === q.peg ? b.b : b.a;
      b.b = null;
      if (b.a) [b.A, b.B] = nearest(b);
      b.boing = 1;
    }
    q.peg = null;
    q.seated = false;
  };
  // (the end that stays on its wheel is A: swap the two circles when it was B)
  const nearest = b => (near(b.A, NODES[b.a]) <= near(b.B, NODES[b.a]) ? [b.A, b.B] : [b.B, b.A]);
  const grab = p => {
    const h = pick(p);
    if (!h) return;
    held = { ...h, p, from: p, moved: 0 };

    if (h.kind === 'gear') {
      held.peg = h.q.peg;
      if (h.q.peg) {
        takeOff(h.q);
        redo();
        sfx.pop();
      } else sfx.tick();
    } else if (h.kind === 'belt') {
      const b = h.b;
      if (b.a && b.b) {
        // taken by its middle it comes off the nearer wheel
        const keep = near(p, NODES[b.a]) < near(p, NODES[b.b]) ? b.b : b.a;
        b.a = keep;
        b.b = null;
        [b.A, b.B] = nearest(b);
        redo();
      }
      sfx.squeak();
    } else if (h.kind === 'wheel') {
      held.a = Math.atan2(p[1] - NODES.D[1], p[0] - NODES.D[0]);
      speed = 0;
      pull = 0;
    } else if (h.kind === 'drum') {
      // too stiff to turn by hand: it gives a little, and the chain answers
      twang = 1;
      shake = Math.max(shake, 0.4);
      sfx.rattle();
    } else if (h.kind === 'auto') {
      autos[h.name].hop = 1;
      if (h.name === 'vogel') sfx.peep();
      else if (h.name === 'kikker') sfx.boing();
      else sfx.woodTap();
    }
  };
  const drag = p => {
    if (!held || !p) return;
    held.moved += near(p, held.p);
    held.p = p;
    if (held.kind === 'wheel') {
      const du = p[0] - NODES.D[0],
        dv = p[1] - NODES.D[1];
      const a = Math.atan2(dv, du);
      if (Math.hypot(du, dv) > 0.13) {
        const d = Math.atan2(Math.sin(a - held.a), Math.cos(a - held.a));
        pull = Math.max(-1.3, Math.min(1.3, pull + d));
      }
      held.a = a;
    }
  };
  const drop1 = () => {
    const h = held;
    held = null;
    if (!h) return;
    if (h.kind === 'gear') {
      const q = h.q,
        c = [q.u, q.v];
      let peg = null,
        bd = 0.42;
      for (const p of PEGS) if (near(c, NODES[p]) < bd) [peg, bd] = [p, near(c, NODES[p])];
      if (!peg) {
        sfx.swish(1);
        return;
      }
      // a peg that is taken: the new one goes on if it fits there, and the old one goes back to its shelf
      const old = gearAt(peg),
        others = Object.fromEntries(gears.filter(o => o.peg && o !== old).map(o => [o.peg, o.size])),
        ties = belts.filter(b => b.a && b.b).map(b => [b.a, b.b]),
        stop = gearStop(peg, q.size, others, ties);
      if (stop) {
        // it does not fit: what it runs into gives a knock too
        q.knock = 1;
        q.bump = [NODES[peg][0], NODES[peg][1]];
        const o = typeof stop === 'string' && gearAt(stop);
        if (o) o.knock = 0.6;
        shake = Math.max(shake, 0.25);
        sfx.thud();
        return;
      }
      if (old) {
        takeOff(old);
        redo();
      }
      q.peg = peg;
      q.seated = false;
      return;
    }
    if (h.kind === 'belt') {
      const b = h.b,
        c = b.end || h.p;
      let node = null,
        bd = 1e9;
      for (const n of ['D', 'W', ...PEGS]) {
        const r = n in FIXED ? FIXED[n] : gearAt(n)?.seated ? gearAt(n).r : 0,
          d = near(c, NODES[n]);
        if (r && n !== b.a && d < Math.max(0.42, r) && d < bd) [node, bd] = [n, d];
      }
      b.end = null;
      if (!node) {
        b.boing = 1;
        sfx.boing();
        return;
      }
      if (!b.a) {
        b.a = node;
        sfx.ratchet();
        return;
      }
      if (beltStop(b.a, node, on())) {
        b.boing = 1;
        shake = Math.max(shake, 0.2);
        sfx.boing();
        return;
      }
      b.b = node;
      sfx.ratchet();
      redo();
    }
  };

  /* ---------------- she plays ---------------- */
  const SPOT = [wx - 2.4, wz + 1.2],
    // where her unicorn waits: beside the workshop, clear of the machine; the first of these there is ground for
    ASIDE = [
      [-4.7, 1.5],
      [4.7, 1.5],
      [-4.4, 2.4],
      [4.4, 2.4],
      [-3.7, 2.2]
    ];
  let nextId = null,
    fingerId = null;
  const ears = {
    // (which finger it is: the stage hands a toy only the place)
    pointerdown: e => {
      nextId = e.pointerId;
    },
    pointermove: e => {
      if (e.pointerId === fingerId && held) drag(finger(e.clientX, e.clientY));
    },
    pointerup: e => {
      if (e.pointerId !== fingerId) return;
      if (held) drag(finger(e.clientX, e.clientY));
      fingerId = null;
      drop1();
    },
    pointercancel: e => {
      if (e.pointerId !== fingerId) return;
      fingerId = null;
      drop1();
    }
  };
  const letGo = () => {
    // she goes: whatever hangs on her finger goes back, the machine coasts on by itself
    fingerId = null;
    drop1();
    playingIt = false;
    for (const [k, f] of Object.entries(ears)) window.removeEventListener(k, f, true);
  };
  const toy = {
    look: [wx, wz + ZW],
    rate: 1.6,
    shot: {
      span: 9.2,
      tall: 7.7,
      rise: 0.03,
      riseTall: 0.09,
      fx: 1,
      fy: 1,
      fz: 1,
      lag: 1,
      yaw: 0,
      ly: 1.08,
      min: 5,
      dof: 0.4,
      range: 4
    },
    touch(d, cx, cy) {
      if (cx === undefined || held) return !!held;
      const p = finger(cx, cy);
      if (d < 34 && !(p && pick(p))) return false;
      if (!p || Math.abs(p[0]) > HW + 0.15 || p[1] < -0.12 || p[1] > 3.7) return false;
      fingerId = nextId;
      grab(p);
      return true;
    },
    step(dt, inp) {
      girl.walking = false;
      girl.view = 'side';
      girl.face = 1;
      const u = S.uni;
      if (u && !u.away && waitFor) {
        u.busy = true;
        if (run(u, waitFor[0], waitFor[1], dt, 2.4)) u.face = u.x < wx ? 1 : -1;
      }
      if (inp.act || inp.x || inp.y) {
        letGo();
        S.stopPlay();
      }
    }
  };
  const start = () => {
    if (S.playing()) return;
    S.walkThen(
      SPOT[0],
      SPOT[1],
      () => {
        if (S.playing()) return;
        waitFor = null;
        for (const [a, b] of ASIDE) if (!waitFor && S.free(wx + a, wz + b, girl.y || 0)) waitFor = [wx + a, wz + b];
        S.play(toy);
        playingIt = true;
        idle = 0;
        for (const [k, f] of Object.entries(ears)) window.addEventListener(k, f, true);
      },
      0.6
    );
  };
  S.tap(g, start, 'werkplaats');

  /* ---------------- the machine, every frame ---------------- */
  const win = () => {
    won = true;
    wound = Math.sign(wound) * WIND;
    twang = 1.6;
    shake = 0.5;
    sfx.clang();
    sfx.thud();
    if (!told) {
      told = true;
      chimes++;
      S.confetti(wx - 0.9, y + 3.0, wz + 0.1, ['#e6b748', '#f4ecdc', '#bba6ea'], 14, S.starGeo, 1.8);
      onDone();
    }
  };
  const turn = dt => {
    const G = groupOf('D'),
      drum = G.nodes.includes('W');
    let d = 0;
    if (held?.kind === 'wheel') {
      const most = FAST * dt;
      d = Math.max(-most, Math.min(most, pull));
      if (G.jam) {
        // it cannot turn: it gives a little under her finger, and everything on it strains
        strain = Math.max(-0.16, Math.min(0.16, strain + d * 0.4));
        if (Math.abs(d) > 1e-4) shake = Math.min(1, shake + dt * 6);
        pull *= Math.exp(-dt * 12);
        d = 0;
        speed = 0;
      } else {
        pull -= d;
        const k = 1 - Math.exp(-dt * 14);
        speed += (d / Math.max(dt, 1e-3) - speed) * k;
      }
    } else {
      pull = 0;
      if (G.jam) {
        if (Math.abs(speed) > 0.4) {
          strain = Math.sign(speed) * 0.14;
          shake = 1;
        }
        speed = 0;
      }
      speed *= Math.exp(-dt * (drum && !won ? 0.9 : 0.5));
      if (Math.abs(speed) < 0.04) speed = 0;
      d = speed * dt;
      strain *= Math.exp(-dt * 9);
    }
    if (d && drum) idle = 0;
    for (const n of G.nodes) {
      setAng(n, ang(n) + d * G.ratio[n]);
      omega[n] = (d * G.ratio[n]) / Math.max(dt, 1e-3);
    }
    if (drum && !won) {
      const before = wound;
      wound += d * G.ratio.W;
      if (Math.abs(wound - creakA) > 1.2) {
        creakA = wound;
        // (heavier and higher the tighter it is)
        if (Math.abs(wound) > Math.abs(before)) sfx.ratchet();
        else sfx.tick();
      }
      if (Math.abs(wound) >= WIND) win();
    }
    // what is not joined to her wheel runs out quickly
    for (const q of groups) {
      if (q === G) continue;
      let w = q.jam ? 0 : (omega[q.nodes[0]] || 0) * Math.exp(-dt * 3.5);
      if (Math.abs(w) < 0.05) w = 0;
      for (const n of q.nodes) {
        omega[n] = w * q.ratio[n];
        setAng(n, ang(n) + omega[n] * dt);
        if (n === 'W' && !won) wound += omega[n] * dt;
      }
    }
    // the teeth tick by, never faster than a quick tick
    tickT -= dt;
    if (Math.abs(theta.D - tickA) > pitch(FIXED.D) && tickT <= 0) {
      tickA = theta.D;
      tickT = 0.085;
      sfx.tick();
    }
    if (G.jam && shake > 0.35 && (knockT -= dt) <= 0) {
      knockT = 0.17;
      sfx.knock();
    }
  };
  const mat = new THREE.Matrix4(),
    quat = new THREE.Quaternion(),
    qx = new THREE.Quaternion(),
    pos = new THREE.Vector3(),
    one = new THREE.Vector3(1, 1, 1),
    ZAX = new THREE.Vector3(0, 0, 1),
    XAX = new THREE.Vector3(1, 0, 0);
  /** the chain from behind the wall to the reel: a slack curve that straightens as it is wound */
  const layChain = () => {
    let over = 9;
    const p = Math.min(1, Math.abs(wound) / WIND),
      r = 0.15 + p * 0.07,
      W = NODES.W,
      lean = Math.max(-1, Math.min(1, wound)),
      end = [W[0] - r * Math.sqrt(1 - lean * lean * 0.96), W[1] - lean * r, ZW + 0.31],
      sag =
        0.4 * Math.pow(1 - p, 0.75) +
        0.012 +
        Math.sin(clock * 34) * 0.03 * Math.min(1, twang) * (p > 0.5 ? 1 : 0.5) +
        Math.sin(clock * 5) * 0.035 * sway;
    coil.scale.set(r / 0.15, r / 0.15, 1);
    const du = end[0] - CH0[0],
      dv = end[1] - CH0[1],
      dz = end[2] - CH0[2],
      step = 0.092,
      len = Math.hypot(du, dv) + sag * sag * 1.1,
      n = Math.min(LINKS, Math.floor(len / step)),
      shift = (((Math.abs(wound) * 0.1) % (step * 2)) + step * 2) % (step * 2);
    for (let i = 0; i < LINKS; i++) {
      const s = (i * step + shift) / len,
        t = Math.min(1, s),
        slope = Math.atan2(dv - sag * 4 * (1 - 2 * t), du);
      // (behind the wall as far as the hole's left side, out through the hole, and then in front of the sill)
      const o = Math.max(0, Math.min(1, (t - 0.2) / 0.24));
      pos.set(CH0[0] + du * t, 0, CH0[2] + dz * o * o * (3 - 2 * o));
      // (what is further off looks lower here: set right, so that a tight chain is one straight line from where the camera stands)
      pos.y = CH0[1] + dv * t - sag * 4 * t * (1 - t) + 1.25 * ((end[2] - pos.z) / 9);
      quat.setFromAxisAngle(ZAX, slope).multiply(qx.setFromAxisAngle(XAX, i % 2 ? 1.05 : 0.15));
      one.setScalar(s < 1 && i <= n ? 1 : 0.0001);
      // (how high it runs under the pawl's tooth)
      if (Math.abs(pos.x + 0.72) < 0.06) over = pos.y;
      links.setMatrixAt(i, mat.compose(pos, quat, one));
    }
    links.instanceMatrix.needsUpdate = true;
    if (over < 9) chainV = over;
  };
  const ease = (a, b, dt, v = 14) => a + (b - a) * (1 - Math.exp(-dt * v));
  /** her sister at work: what lies about goes back to its shelf, two gears go up, and the wheel goes round */
  const helpStep = dt => {
    const t0 = helper,
      t = (helper += dt),
      at = s => t0 < s && t >= s,
      M = gears.filter(q => q.size === 'M');
    if (at(0.05)) {
      for (const q of gears) takeOff(q);
      for (const b of belts) b.a = b.b = null;
      redo();
    }
    if (at(0.7)) M[0].peg = '1';
    if (at(1.7)) M[1].peg = '2';
    // (slowly at first: it is heavy)
    if (t > 2.7) speed = Math.min(4.6, (t - 2.7) * 3.4);
    if (won) helper = -1;
  };
  const step = ({ dt }) => {
    clock += dt;
    if (helper >= 0) helpStep(dt);
    // (a film or a door took her away from it in the middle of a drag)
    if (playingIt && S.playing() !== toy) letGo();
    // a save loaded, or a new game begun, after this was built
    const d = !!done();
    if (d && !won) {
      won = told = true;
      wound = -WIND;
      drop = 1;
    } else if (!d && wasDone) {
      won = told = false;
      wound = creakA = 0;
    }
    wasDone = d;

    // the loose gears: on her finger, on their way to a peg, or home
    let changed = false;
    for (const q of gears) {
      const mine = held?.kind === 'gear' && held.q === q;
      q.knock = Math.max(0, q.knock - dt * 2.6);
      let to = q.home,
        v = 9;
      // (it lies a little above her finger, so she sees where it goes)
      if (mine) [to, v] = [[held.p[0], held.p[1] + 0.12], 30];
      else if (q.peg) [to, v] = [NODES[q.peg], 26];
      else if (q.bump && q.knock > 0.45) [to, v] = [q.bump, 20];
      else q.bump = null;
      q.u = ease(q.u, to[0], dt, v);
      q.v = ease(q.v, to[1], dt, v);
      const far = near([q.u, q.v], to);
      q.up = ease(q.up, mine ? 0.34 : q.bump ? 0.2 : q.peg ? 0 : Math.min(0.34, far * 0.6), dt, 16);
      if (q.peg && !q.seated && far < 0.012) {
        [q.u, q.v] = NODES[q.peg];
        q.seated = changed = true;
        speed *= 0.8;
        sfx.ratchet();
      }
    }
    if (changed) redo();
    turn(dt);
    shake = Math.max(0, shake - dt * 2.4);
    twang = Math.max(0, twang - dt * 1.3);
    if (won && drop < 1) drop = Math.min(1, drop + dt * 6);
    if (!won) drop = Math.max(0, drop - dt * 3);

    // stuck a long while (whatever she tried, the drum has not turned): it creaks and sways a little by itself, and is quiet again
    if (playingIt && !won) {
      idle += dt;
      if (idle > 75) {
        idle = 0;
        hints++;
        sway = 1;
        sfx.squeak();
      }
    }
    sway = Math.max(0, sway - dt * 0.4);

    /* draw it */
    const G = groupOf('D'),
      jitter = (n, k = 1) =>
        shake > 0.02 && G.jam && G.nodes.includes(n)
          ? Math.sin(clock * 61 + n.charCodeAt(0) * 2.1) * 0.03 * shake * k
          : 0,
      give = n => (G.jam && G.nodes.includes(n) ? strain * Math.max(-1, Math.min(1, G.ratio[n])) : 0) + jitter(n);
    spin.D.rotation.z = theta.D + give('D');
    spin.W.rotation.z = theta.W + give('W');
    reel.rotation.z = wound + (won ? 0 : give('W'));
    for (const q of gears) {
      const k = q.knock > 0 ? Math.sin(q.knock * 22) * 0.05 * q.knock : 0,
        n = q.seated ? q.peg : null;
      q.grp.position.set(q.u + k + (n ? jitter(n, 0.35) : 0), q.v + (n ? jitter(n, -0.3) : 0), ZW + q.up);
      q.grp.rotation.z = q.th + (n ? give(n) : 0);
      if (n) pegs[n].pin.rotation.z = q.th;
    }
    for (const b of belts) {
      const mine = held?.kind === 'belt' && held.b === b,
        hubOf = n => [NODES[n][0], NODES[n][1], Math.max(0.05, radius(n) * HUB)];
      b.boing = Math.max(0, b.boing - dt * 1.8);
      const bob = Math.sin(b.boing * 26) * 0.06 * b.boing;
      let A, B;
      if (b.a) A = hubOf(b.a);
      else if (mine) A = [held.p[0], held.p[1] + 0.12, 0.08];
      else A = [b.hook[0], b.hook[1] - 0.01, 0.06];
      if (b.b) B = hubOf(b.b);
      else if (mine && b.a) {
        // stretched from its wheel to her finger, as far as it goes; pulled much further it comes off the wheel
        const du = held.p[0] - A[0],
          dv = held.p[1] - A[1],
          l = Math.hypot(du, dv) || 1;
        if (l > REACH + 0.4) {
          b.a = null;
          sfx.pop();
        }
        const k = Math.min(1, REACH / l),
          q = l > REACH ? Math.sin(clock * 50) * 0.012 : 0;
        B = [A[0] + du * k + q, A[1] + dv * k - q, 0.07];
        b.end = [B[0], B[1]];
      } else {
        const hang = b.a ? 0.5 + A[2] : 0.68;
        // (off the floor's boards, when it hangs on the low wheel)
        B = [A[0], Math.max(0.24, A[1] - hang) + bob, b.a ? 0.09 : 0.11];
        b.end = mine ? [held.p[0], held.p[1]] : null;
      }
      const v = mine ? 30 : 17;
      for (let i = 0; i < 3; i++) {
        b.A[i] = ease(b.A[i], A[i], dt, v);
        b.B[i] = ease(b.B[i], B[i], dt, v);
      }
      const w = b.a ? omega[b.a] || 0 : 0;
      b.run += w * (b.a ? radius(b.a) * HUB : 0) * dt;
      const l = near(b.A, b.B);
      b.mesh.set(
        b.A,
        b.B,
        ZW + (b.a || mine ? 0.155 + b.i * 0.055 : 0.12) + (mine ? 0.16 : 0),
        b.run,
        0.05 - 0.012 * Math.min(1, l / REACH)
      );
    }
    layChain();
    // up: along the top of the hole; down: its tooth in the chain
    {
      const k = drop * drop;
      const down = -Math.asin(Math.min(1, (3.27 - chainV - 0.03) / 0.49)) + 0.29;
      pawl.rotation.z = 0.06 + (down - 0.06) * k + (drop < 1 ? 0 : Math.sin(clock * 40) * 0.03 * Math.min(1, twang));
    }
    for (const a of Object.values(autos)) {
      const q = gearAt(a.peg),
        w = q?.seated && !(G.jam && G.nodes.includes(a.peg)) ? omega[a.peg] || 0 : 0;
      a.ph += w * dt;
      a.w = w;
      if (Math.abs(w) > 0.15) a.dir = w < 0 ? 1 : -1;
      // it turns round to the way its shaft goes
      a.face = ease(a.face, a.dir, dt, 12);
      a.flip.scale.x = Math.abs(a.face) < 0.08 ? 0.08 * Math.sign(a.face || 1) : a.face;
      a.move(a.ph);
      a.hop = Math.max(0, a.hop - dt * 2.5);
      a.grp.position.y = a.v + Math.sin(a.hop * Math.PI) * 0.09;
      const th = pegs[a.peg].pin.rotation.z,
        [pu, pv] = NODES[a.peg],
        cu = pu + Math.cos(th) * 0.09,
        cv = pv + Math.sin(th) * 0.09,
        eu = a.u,
        ev = a.v + 0.04,
        l = Math.hypot(eu - cu, ev - cv);
      a.crank.position.set(cu, cv, ZW + 0.045);
      a.rod.position.set((cu + eu) / 2, (cv + ev) / 2, ZW + 0.03);
      a.rod.scale.x = l;
      a.rod.rotation.z = Math.atan2(ev - cv, eu - cu);
    }
  };
  step({ dt: 0 });

  return {
    toy,
    help: () => {
      if (!won && helper < 0) helper = 0;
    },
    step,
    start,
    /** the end of the chain behind the wall, in the set's measure: the bridge's own chain can come in here */
    chainEnd: [x + CH0[0], y + CH0[1], z + CH0[2]],
    /** for the tests: how much room the building takes, [x0, y0, z0, x1, y1, z1] from the middle of its foot */
    room() {
      const b = new THREE.Box3().setFromObject(g);
      return [b.min.x - wx, b.min.y - y, b.min.z - wz, b.max.x - wx, b.max.y - y, b.max.z - wz].map(q => +q.toFixed(2));
    },
    /** for the tests: where a named part, or a place on the wall, is on the screen now */
    spot(name) {
      const G = /^gear(\d)$/.exec(name),
        B = /^belt(\d)$/.exec(name),
        b = B && belts[+B[1]],
        p =
          typeof name !== 'string'
            ? name
            : G
              ? [gears[+G[1]].u, gears[+G[1]].v]
              : b
                ? b.a && !b.b
                  ? b.B
                  : [(b.A[0] + b.B[0]) / 2, (b.A[1] + b.B[1]) / 2]
                : NODES[name];
      return S.onScreen(wx + p[0], y + p[1], wz + ZW + 0.15);
    },
    /** for the tests: every arrangement of the five gears and the two belts that can be made, and what it does */
    census() {
      const out = { all: 0, winGears: [], winBelt: [], jams: 0, partial: 0, least: 9 },
        sizes = { S: 2, M: 2, L: 1 };
      const pairs = [];
      const ids = ['D', 'W', ...PEGS];
      for (let i = 0; i < 7; i++) for (let j = i + 1; j < 7; j++) pairs.push([ids[i], ids[j]]);
      const look = have => {
        const count = Object.keys(have).length;
        const can = pairs.filter(([a, b]) => !beltStop(a, b, have));
        const sets = [[], ...can.map(q => [q])];
        for (let i = 0; i < can.length; i++) for (let j = i + 1; j < can.length; j++) sets.push([can[i], can[j]]);
        for (const bs of sets) {
          out.all++;
          const G = trains(have, bs)[0];
          if (G.jam) out.jams++;
          else if (G.nodes.includes('W')) {
            out.least = Math.min(out.least, count + bs.length * 2);
            const name = JSON.stringify([have, bs.map(q => q.join('-'))]);
            (bs.length ? out.winBelt : out.winGears).push(name);
          } else if (['2', '3', '5'].some(n => G.nodes.includes(n))) out.partial++;
        }
      };
      const put = (i, have, left) => {
        if (i === PEGS.length) {
          look(have);
          return;
        }
        put(i + 1, have, left);
        for (const s of ['S', 'M', 'L'])
          if (left[s] && !gearStop(PEGS[i], s, have))
            put(i + 1, { ...have, [PEGS[i]]: s }, { ...left, [s]: left[s] - 1 });
      };
      put(0, {}, sizes);
      return out;
    },
    state: () => ({
      busy: playingIt,
      won,
      wins: chimes,
      wound: +(Math.abs(wound) / WIND).toFixed(3),
      turned: +wound.toFixed(2),
      drop: +drop.toFixed(2),
      jam: groupOf('D').jam,
      strain: +strain.toFixed(3),
      shake: +shake.toFixed(2),
      speed: +speed.toFixed(2),
      drive: +theta.D.toFixed(3),
      rim: +theta.W.toFixed(3),
      mounted: Object.fromEntries(gears.filter(q => q.seated).map(q => [q.peg, q.size])),
      gears: gears.map(q => ({
        size: q.size,
        peg: q.seated ? q.peg : null,
        home: near([q.u, q.v], q.home) < 0.03,
        th: +q.th.toFixed(3)
      })),
      belts: belts.map(b => [b.a, b.b]),
      omega: Object.fromEntries(groups.flatMap(q => q.nodes).map(n => [n, +(omega[n] || 0).toFixed(3)])),
      autos: Object.fromEntries(
        Object.entries(autos).map(([k, a]) => [k, { ph: +a.ph.toFixed(2), dir: a.dir, w: +a.w.toFixed(2) }])
      ),
      held: held?.kind || null,
      hints
    })
  };
}
