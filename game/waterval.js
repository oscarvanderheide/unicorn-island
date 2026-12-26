// The waterfall beside the castle, where the moat ends against the rock (docs/islands/kasteel-plan.md, 7). It comes down the
// mountain in two leaps and falls straight into the moat, and it is made of strips of paper that really fall: whatever is
// held in the water makes them part and go round.
//   her finger       held in the water opens it like a curtain; the spray flies up and the rainbow in it grows brighter
//   the pans         the royal kitchen does its washing up here. Three pans hang on a rope: slide one under the fall and
//                    the water drums on it, each its own note, and washes the soot off until the copper shines. They push each
//                    other along. The big one fills: it gets heavy, the rope sags, it runs over. Pulled down, it is emptied
//   the dipper       a little brown bird that bobs on its stone. A full pan hanging quiet, out of the water, is its bath
// Everything stays as she leaves it. Nothing to finish.
// Laid out from (x, z): the middle of the fall on the moat's northern edge, on ground y; `moat`: the water's height.
import { THREE, rng, paper, slab, blob, circlePts, whiteEdge } from './kit.js';
import { E, S as SM, U, C, piece, ink, line, eye } from './cut.js';
import { puppet } from './stalpaarden.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  ROCK = ['#bdb6c9', '#cbc5d6', '#b1a9c2', '#c4bcd0'],
  WET = '#857d9a',
  WOOD = '#9b7650',
  TINT = ['#8fc4cc', '#a9d6da', '#c4e4e6', '#e2f1f0'];

/* ---------------- the pans: sooty, half washed, shining ---------------- */
const METAL = [
    ['#75666a', '#625459', '#83747a'],
    ['#b0785f', '#8f6456', '#c08a70'],
    ['#dc9468', '#c07a52', '#f0b98e']
  ],
  shine = (g, f, pts) => {
    if (f === 2) line(g, '#fbe3c8', 5, pts);
  },
  /** soot in blots: many, a few, none */
  soot = (g, f, spots) => {
    if (f < 2) for (const [x, y, r] of f ? spots.slice(0, 2) : spots) ink(g, 'rgba(62,50,58,.5)', E(x, y, r * 1.2, r));
  };
const PANNEN = [
  {
    // the frying pan, hung by its handle
    w: 78,
    h: 128,
    at: [39, 14],
    frames: 3,
    note: 'E5',
    r: 0.33,
    cy: -0.76,
    kg: 0.05,
    draw(g, f = 0) {
      const [c, d, l] = METAL[f];
      piece(g, '#6d5a50', U(C(39, 18, 39, 56, 5, 6), E(39, 14, 7, 7)));
      piece(g, d, E(39, 88, 33, 33));
      piece(g, c, E(39, 88, 26, 26), 0.5);
      ink(g, l, E(39, 90, 19, 18));
      soot(g, f, [
        [30, 84, 9],
        [50, 98, 7],
        [48, 78, 6],
        [32, 102, 6]
      ]);
      shine(g, f, [
        [21, 86],
        [25, 76],
        [33, 69]
      ]);
    }
  },
  {
    // the saucepan
    w: 100,
    h: 104,
    at: [50, 12],
    frames: 3,
    note: 'B4',
    r: 0.36,
    cy: -0.6,
    kg: 0.08,
    draw(g, f = 0) {
      const [c, d, l] = METAL[f];
      piece(g, '#6d5a50', U(C(50, 14, 50, 40, 4), C(22, 46, 50, 38, 4), C(78, 46, 50, 38, 4)));
      piece(
        g,
        c,
        SM([
          [12, 44],
          [50, 40],
          [88, 44],
          [84, 78],
          [74, 98],
          [26, 98],
          [16, 78]
        ])
      );
      piece(g, d, C(14, 47, 86, 47, 6), 0.7);
      ink(g, l, C(30, 88, 70, 88, 4));
      soot(g, f, [
        [34, 80, 9],
        [64, 70, 9],
        [50, 90, 7],
        [30, 62, 5]
      ]);
      shine(g, f, [
        [25, 60],
        [27, 74],
        [33, 84]
      ]);
    }
  },
  {
    // the big one: it turns in its hoop
    w: 134,
    h: 134,
    at: [67, 58],
    pivot: -0.46,
    frames: 3,
    note: 'E4',
    r: 0.48,
    cy: -0.8,
    kg: 0.12,
    fills: true,
    draw(g, f = 0) {
      const [c, d, l] = METAL[f];
      piece(
        g,
        c,
        SM([
          [12, 56],
          [67, 50],
          [122, 56],
          [126, 90],
          [104, 126],
          [67, 131],
          [30, 126],
          [8, 90]
        ])
      );
      piece(g, d, C(15, 57, 119, 57, 7.5), 0.8);
      ink(g, l, C(36, 114, 96, 114, 5));
      soot(g, f, [
        [46, 104, 12],
        [92, 92, 12],
        [66, 118, 10],
        [30, 82, 8],
        [70, 82, 7]
      ]);
      shine(g, f, [
        [26, 76],
        [28, 94],
        [38, 108]
      ]);
    }
  }
];
const HENGSEL = {
  w: 134,
  h: 74,
  at: [67, 12],
  draw(g) {
    piece(
      g,
      '#6d5a50',
      U(
        C(67, 14, 40, 24, 4),
        C(40, 24, 19, 58, 4),
        C(67, 14, 94, 24, 4),
        C(94, 24, 115, 58, 4),
        E(19, 60, 6, 6),
        E(115, 60, 6, 6)
      )
    );
  }
};
/** the dipper: round, brown, a white bib, a short tail that stands up. 0 stands, 1 bobs, 2 wings up, 3 wings down, 4 fluffed up in its bath */
const SPREEUW = {
  w: 116,
  h: 104,
  frames: 5,
  size: 0.44,
  draw(g, f = 0) {
    const fly = f === 2 || f === 3,
      dip = f === 1 ? 7 : f === 4 ? 9 : 0,
      b = '#7A5F56',
      b2 = '#66504A';
    if (!fly) {
      piece(g, '#B79A86', C(52, 80, 52, 94, 2.4), 0.5);
      piece(g, '#B79A86', C(64, 80, 64, 94, 2.4), 0.5);
    }
    piece(g, b2, C(26, 54 + dip * 0.4, 12, fly ? 58 : 38, 7, 5));
    if (f === 2)
      piece(
        g,
        b2,
        SM([
          [40, 54],
          [26, 18],
          [44, 10],
          [68, 48]
        ])
      );
    piece(g, b, E(56, 60 + dip, f === 4 ? 36 : 32, f === 4 ? 27 : 25));
    piece(g, b, E(82, 38 + dip, 19, 18));
    piece(g, '#FBF3E4', E(80, 60 + dip, 14, 15, 0.5), 0.5);
    ink(g, '#A8705A', E(70, 76 + dip, 14, 6, -0.2));
    piece(
      g,
      '#4B3D3D',
      SM([
        [96, 34 + dip],
        [113, 39 + dip],
        [96, 45 + dip]
      ]),
      0.5
    );
    if (f === 3)
      piece(
        g,
        b2,
        SM([
          [34, 52],
          [66, 52],
          [54, 92],
          [36, 88]
        ])
      );
    else if (f !== 2) piece(g, b2, E(46, 60 + dip, 17, f === 4 ? 14 : 10, f === 4 ? -0.5 : 0.25), 0.6);
    eye(g, 86, 35 + dip, 4.4);
  }
};

export function waterval(S, { x: X, y: Y, z: Z, moat }) {
  const { root, girl, sfx } = S,
    [OX, OZ] = S.at([0, 0]),
    P0 = c => paper(c),
    R = rng(1301),
    V3 = (x, y, z) => new THREE.Vector3(OX + X + x, Y + y, OZ + Z + z),
    her = () => [girl.x - OX - X, girl.z - OZ - Z],
    // The falls keep moving in distant shots. Listen only from their bank.
    heard = () => !S.flying() && S.audible(OX + X, OZ + Z, 7),
    POOL = moat - Y,
    // the plane the water falls in, the lip it falls from, half its width
    WZ = 0.3,
    LIP = 2.72,
    HALF = 0.92,
    box = (w, h, d, c, x, y, z) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), P0(c));
      m.position.set(X + x, Y + y + h / 2, Z + z);
      m.castShadow = m.receiveShadow = true;
      root.add(m);
      return m;
    };

  /* ---------------- the rock: folded boulders heaped against the mountain ---------------- */
  const facets = c => paper(c, { extra: { flatShading: true } }),
    boulder = (x, y, z, rx, ry, rz, i) => {
      const g = new THREE.IcosahedronGeometry(1, 1),
        p = g.attributes.position,
        seen = new Map();
      for (let k = 0; k < p.count; k++) {
        const key = [p.getX(k), p.getY(k), p.getZ(k)].map(v => v.toFixed(3)).join();
        if (!seen.has(key)) seen.set(key, 0.86 + R() * 0.24);
        const s = seen.get(key);
        p.setXYZ(k, p.getX(k) * s * rx, p.getY(k) * s * ry, p.getZ(k) * s * rz);
      }
      g.computeVertexNormals();
      const m = new THREE.Mesh(g, facets(ROCK[i % 4]));
      m.position.set(X + x, Y + y, Z + z);
      m.castShadow = m.receiveShadow = true;
      root.add(m);
    };
  [
    // the shoulders on either side of the fall
    [-1.8, 0.7, -0.75, 1.1, 1.9, 1.0],
    [1.5, 0.45, -0.8, 0.8, 1.6, 0.95],
    [-1.35, 2.35, -1.15, 0.8, 0.85, 1.0],
    [1.4, 2.1, -1.15, 0.78, 0.95, 1.0],
    // the step above, and its shoulders
    [-1.7, 3.5, -2.7, 1.4, 1.8, 1.2],
    [1.35, 3.1, -2.8, 1.3, 1.6, 1.2],
    [-0.1, 5.2, -4.0, 1.7, 1.5, 1.2],
    [-3.2, 1.6, -2.2, 1.5, 2.6, 1.6],
    [2.5, 1.0, -2.6, 1.1, 1.7, 1.4],
    // (and one where she would be out of sight behind the pans)
    [2.6, 0.2, -1.35, 0.62, 0.72, 0.62]
  ].forEach((b, i) => boulder(...b, i));
  // the wall behind the water, dark and wet, with moss on it; the stone lip it leaps from; the basin above
  box(2.1, LIP + 1.2, 1.6, WET, 0, -1.2, -0.95);
  box(2.1, 0.2, 0.5, ROCK[1], 0, LIP - 0.24, 0.0);
  // (the water bends over it in one sheet)
  box(HALF * 2 + 0.06, 0.07, 0.62, TINT[1], 0, LIP - 0.03, 0.08);
  box(0.98, 0.07, 0.5, TINT[1], 0, 5.4, -2.0);
  box(2.2, 3.0, 1.0, WET, -0.1, LIP - 0.2, -2.45);
  for (const [mx, my, rx, ry] of [
    [-0.72, 0.7, 0.2, 0.34],
    [0.66, 1.5, 0.22, 0.3],
    [0.35, 0.35, 0.3, 0.16],
    [-0.3, 1.95, 0.26, 0.14]
  ]) {
    const m = new THREE.Mesh(new THREE.CircleGeometry(1, 9), P0(my > 1 ? '#7c9d72' : '#6d8f6b'));
    m.scale.set(rx, ry, 1);
    m.position.set(X + mx, Y + my, Z - 0.14);
    root.add(m);
  }
  const still = (pts, y, c) => {
    const m = slab(pts, y, 0.04, P0(c), whiteEdge);
    m.castShadow = false;
    root.add(m);
  };
  still(blob(X, Z - 1.0, 1.0, 0.95, 1302, 24, 0.04), Y + LIP + 0.02, '#a9d6da');
  // the ledge she stands on, and the post the rope is tied to
  root.add(slab(blob(X + 3.75, Z - 0.92, 1.15, 0.8, 1303, 22, 0.05), Y + 0.035, 0.035, P0('#d8cfc4'), whiteEdge));
  const AX = -1.35,
    BX = 2.78,
    RY = 1.95;
  box(0.18, RY + 0.18, 0.18, WOOD, BX, 0, -0.14);
  box(0.34, 0.24, 0.34, '#cfc4b8', BX, 0, -0.14);
  box(0.1, 0.1, 0.62, WOOD, BX, RY - 0.02, 0.06);
  S.solid({ x: X + BX, z: Z - 0.14, r: 0.16 });
  S.wall(X - 0.9, Z - 3.4, 3.15, 3.6);
  S.solid({ x: X + 2.65, z: Z - 1.35, r: 0.6 });

  /* ---------------- the water ---------------- */
  const N = 200,
    N2 = 34,
    // (a strip cut by hand: rounded above, running to a tongue below)
    geo = new THREE.ShapeGeometry(
      new THREE.Shape(
        [
          [-0.5, -0.3],
          [-0.22, -0.46],
          [0.1, -0.5],
          [0.42, -0.4],
          [0.5, -0.2],
          [0.46, 0.34],
          [0.2, 0.5],
          [-0.24, 0.48],
          [-0.48, 0.3]
        ].map(q => new THREE.Vector2(...q))
      )
    ),
    wet = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      side: THREE.DoubleSide,
      roughness: 0.7,
      emissive: '#bfe3e8',
      emissiveIntensity: 0.16
    }),
    strips = new THREE.InstancedMesh(geo, wet, N + N2);
  strips.userData.live = true;
  strips.frustumCulled = false;
  strips.receiveShadow = true;
  strips.raycast = () => {};
  root.add(strips);
  strips.position.set(X, Y, Z);
  const M4 = new THREE.Matrix4(),
    QU = new THREE.Quaternion(),
    ZAX = new THREE.Vector3(0, 0, 1),
    PV = new THREE.Vector3(),
    SV = new THREE.Vector3(),
    col = new THREE.Color();
  const born = (q, any) => {
    q.x = (Math.random() * 2 - 1) * (q.up ? 0.42 : HALF);
    q.y = q.up ? 5.4 : LIP;
    q.vx = 0;
    q.vy = q.up ? -1.6 : -1.1;
    if (any) {
      // (already falling when she first sees it)
      const t = Math.random();
      q.y -= t * (q.up ? 2.6 : LIP - POOL);
      q.vy = -1.2 - t * 2.6;
    }
    q.hit = 0;
  };
  const drops = Array.from({ length: N + N2 }, (_, i) => {
    const q = { up: i >= N, w: 0.13 + R() * 0.13, l: 0.42 + R() * 0.34, dz: (i % 9) * 0.012 };
    born(q, true);
    strips.setColorAt(i, col.set(TINT[Math.floor(R() * TINT.length)]));
    return q;
  });
  // spray: small round dots, up from the foam
  const NS = 44,
    dots = new THREE.InstancedMesh(
      new THREE.CircleGeometry(0.05, 7),
      new THREE.MeshStandardMaterial({ color: '#f4faf8', roughness: 0.9, emissive: '#dff0f0', emissiveIntensity: 0.3 }),
      NS
    ),
    mist = Array.from({ length: NS }, () => ({ t: 9, x: 0, y: 0, vx: 0, vy: 0, z: 0, s: 1 }));
  dots.userData.live = true;
  dots.frustumCulled = false;
  dots.raycast = () => {};
  dots.position.set(X, Y, Z);
  root.add(dots);
  let mi = 0,
    spray = 0;
  const spit = (x, y, v = 1, z = WZ + 0.12) => {
    const q = mist[mi++ % NS];
    Object.assign(q, {
      t: 0,
      x,
      y,
      z: z + Math.random() * 0.2,
      vx: (Math.random() - 0.5) * 2 * v,
      vy: (0.8 + Math.random() * 1.4) * v,
      s: 0.6 + Math.random() * 0.9
    });
  };
  // foam on the moat where it lands
  const foams = [0, 1, 2].map(i => {
    const m = slab(
      blob(0, 0, 1.12 - i * 0.2, 0.3 - i * 0.05, 1310 + i, 26, 0.1),
      0,
      0.03,
      P0(['#c4e4e6', '#dff0ee', '#f4faf6'][i]),
      whiteEdge
    );
    m.castShadow = false;
    m.userData.live = true;
    m.position.set(X, moat + 0.03 + i * 0.025, Z + WZ + 0.12);
    root.add(m);
    return m;
  });

  /* ---------------- the rainbow in the spray ---------------- */
  const bow = new THREE.Group(),
    bowMat = ['#e98f8f', '#f2b56b', '#f2d36b', '#9ed9a0', '#9ec5ea', '#bba6ea'].map((c, i) => {
      const r1 = 2.15 - i * 0.09,
        m = new THREE.MeshBasicMaterial({
          color: c,
          transparent: true,
          opacity: 0,
          depthWrite: false,
          side: THREE.DoubleSide,
          vertexColors: false
        }),
        q = new THREE.Mesh(new THREE.RingGeometry(r1 - 0.09, r1, 40, 1, 0.16, Math.PI - 0.5), m);
      q.userData.live = true;
      q.raycast = () => {};
      q.renderOrder = 4;
      bow.add(q);
      return m;
    });
  bow.userData.live = true;
  bow.position.set(X + 0.55, moat - 0.1, Z + WZ + 0.105);
  root.add(bow);
  let bright = 0;

  /* ---------------- the pans on their rope ---------------- */
  const NR = 22,
    rope = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.045, 0.045), P0('#b59468'), NR);
  rope.userData.live = true;
  rope.frustumCulled = false;
  rope.raycast = () => {};
  rope.position.set(X, Y, Z);
  root.add(rope);
  const pans = PANNEN.map((D, i) => {
    const pot = puppet(D),
      m = D.pivot ? puppet(HENGSEL) : pot;
    if (D.pivot) {
      pot.position.set(0, D.pivot, 0.012);
      m.add(pot);
    }
    root.add(m);
    return {
      D,
      m,
      pot,
      i,
      x: [1.2, 1.72, 2.3][i],
      y: RY,
      a: 0,
      va: 0,
      soot: 1,
      fill: 0,
      hits: 0,
      ring: 0,
      wetFor: 0,
      held: false,
      tip: 0,
      lift: 0,
      lx: 0
    };
  });
  for (const p of pans) p.lx = p.x;
  const big = pans[2],
    /** how high the rope hangs at x, with what hangs on it */
    ropeY = x => {
      const u = clamp((x - AX) / (BX - AX), 0, 1);
      let y = RY + 0.16 * (1 - u) - 0.2 * u * (1 - u);
      for (const p of pans) {
        const k = clamp((p.x - AX) / (BX - AX), 0.02, 0.98),
          w = p.D.kg + p.fill * 0.34;
        y -= w * 1.9 * k * (1 - k) * (u < k ? u / k : (1 - u) / (1 - k)) * 1.4;
      }
      return y;
    },
    /** the middle of a pan, for the water and the finger */
    mid = p => [p.x - Math.sin(p.a) * p.D.cy, p.y + Math.cos(p.a) * p.D.cy];
  // the water in the big one
  const brim = new THREE.Mesh(new THREE.CircleGeometry(1, 18), P0('#a9d6da'));
  brim.userData.live = true;
  brim.raycast = () => {};
  brim.position.set(0, -0.45, 0.02);
  big.m.add(brim);

  /* ---------------- her hands ---------------- */
  const SPOT = [3.72, -1.15],
    near = () => {
      const [hx, hz] = her();
      return S.where() === 'kasteel' && !S.flying() && Math.hypot(hx - SPOT[0], hz - SPOT[1]) < 1.7;
    },
    free = () => !S.playing() && !S.flying(),
    come = () => {
      if (free() && !near()) S.walkThen(OX + X + SPOT[0], OZ + Z + SPOT[1], () => S.faceTo(OX + X, OZ + Z), 0.7);
    },
    reach = () => {
      if (!girl.walking) girl.poseName = 'up';
      girl.face = -1;
      girl.view = 'side';
    },
    done = () => {
      if (girl.poseName === 'up') girl.poseName = null;
    };
  let finger = null,
    swishT = 0,
    time = 0;
  const at = (cx, cy) => {
    const p = S.fingerAt(cx, cy, V3(0, 1, WZ));
    return p ? [p.x - OX - X, p.y - Y] : null;
  };
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 3.5), new THREE.MeshBasicMaterial({ visible: false }));
  sheet.userData.live = true;
  sheet.position.set(X, Y + 1.05, Z + WZ);
  root.add(sheet);
  S.drag(sheet, {
    start(cx, cy) {
      if (!free() || !near()) return false;
      finger = at(cx, cy);
      reach();
    },
    move(cx, cy) {
      const p = at(cx, cy);
      if (p) finger = [clamp(p[0], -1.6, 1.7), clamp(p[1], POOL, LIP + 0.2)];
      reach();
    },
    end() {
      finger = null;
      done();
    },
    cancel() {
      finger = null;
      done();
    }
  });
  S.tap(sheet, come, 'waterval');
  for (const p of pans) {
    // (a wider plate behind each, for a finger that is not so precise)
    const hit = new THREE.Mesh(
      new THREE.PlaneGeometry(p.D.r * 2 + 0.16, 1.25),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hit.userData.live = true;
    hit.position.set(0, p.D.cy * 0.78, 0.03);
    p.m.add(hit);
    let grab = 0,
      y0 = 0;
    const let_ = () => {
      p.held = false;
      done();
    };
    S.drag(p.m, {
      start(cx, cy) {
        if (!free() || !near()) return false;
        const q = at(cx, cy);
        if (!q) return false;
        grab = p.x - q[0];
        y0 = q[1];
        p.held = true;
        p.pull = 0;
        reach();
        sfx.click();
      },
      move(cx, cy) {
        const q = at(cx, cy);
        if (!q) return;
        p.x = q[0] + grab;
        p.pull = clamp((y0 - q[1]) * 1.6, 0, 1);
        reach();
      },
      end: let_,
      cancel: let_
    });
    S.tap(p.m, come, p === big ? 'waterpan' : undefined);
  }

  /* ---------------- the dipper ---------------- */
  // its stone in the moat
  {
    const g = new THREE.IcosahedronGeometry(1, 1);
    const m = new THREE.Mesh(g, facets('#a89fba'));
    m.scale.set(0.34, 0.2, 0.26);
    m.position.set(X + 1.95, moat + 0.06, Z + 0.95);
    m.castShadow = true;
    root.add(m);
  }
  const bird = S.figure('waterspreeuw', SPREEUW),
    STONE = [1.95, POOL + 0.23, 0.97],
    b = {
      x: STONE[0],
      y: STONE[1],
      z: STONE[2],
      mode: 'steen',
      t: 0,
      frame: 0,
      from: null,
      to: null,
      bobs: 0,
      baths: 0,
      wait: 0
    };
  bird.act = () => bird.setFrame(b.frame);
  bird.face = -1;
  const rimAt = () => {
      const c = Math.cos(big.a),
        s = Math.sin(big.a);
      return [big.x + s * 0.38, big.y - c * 0.38, WZ + 0.02];
    },
    flyTo = (to, mode, secs = 0.9) => {
      b.from = [b.x, b.y, b.z];
      b.to = to;
      b.next = mode;
      b.secs = secs;
      b.mode = 'vliegt';
      b.t = 0;
      if (heard()) sfx.flutter();
    };
  bird.onTap = () => {
    if (b.mode === 'bad') flyTo(() => STONE, 'steen');
    else if (b.mode === 'steen') {
      // (under it goes, and up again on the same stone)
      b.mode = 'duikt';
      b.t = 0;
      if (heard()) sfx.peep();
    }
  };
  function stepBird(dt) {
    b.t += dt;
    const calm = big.fill > 0.45 && !big.held && big.wetFor <= 0 && Math.abs(big.va) < 0.5 && big.x > 1.35;
    if (b.mode === 'steen') {
      // bob, bob, bob: what dippers do all day
      b.frame = b.t % 2.2 > 1.1 && b.t % 0.5 < 0.24 ? 1 : 0;
      if (b.t > 5) bird.face = Math.floor(b.t / 5) % 2 ? 1 : -1;
      b.wait = calm ? b.wait + dt : 0;
      if (b.wait > 1.4) {
        b.wait = 0;
        bird.face = big.x > b.x ? 1 : -1;
        flyTo(rimAt, 'bad');
      }
    } else if (b.mode === 'vliegt') {
      const k = Math.min(1, b.t / b.secs),
        e = k * k * (3 - 2 * k),
        to = b.to();
      [b.x, b.y, b.z] = [0, 1, 2].map(i => b.from[i] + (to[i] - b.from[i]) * e);
      b.y += Math.sin(k * Math.PI) * 0.35;
      b.frame = 2 + (Math.floor(b.t * 14) % 2);
      if (Math.abs(to[0] - b.from[0]) > 0.1) bird.face = Math.sign(to[0] - b.from[0]);
      if (k >= 1) {
        b.mode = b.next;
        b.t = 0;
        if (b.mode === 'bad') {
          b.baths++;
          if (heard()) sfx.peep();
        }
      }
    } else if (b.mode === 'bad') {
      [b.x, b.y, b.z] = rimAt();
      const splash = b.t % 1.5 < 0.8;
      b.frame = splash ? (Math.floor(b.t * 9) % 2 ? 4 : 1) : 0;
      if (splash && Math.random() < dt * 14) spit(b.x + (Math.random() - 0.5) * 0.4, b.y + 0.1, 0.7);
      if (heard() && Math.floor(b.t / 1.5) !== Math.floor((b.t - dt) / 1.5)) sfx.splash(0.3);
      big.fill = Math.max(0, big.fill - dt * 0.03);
      if (big.held || big.fill < 0.2 || big.wetFor > 0 || b.t > 14) {
        if (heard()) sfx.peep();
        flyTo(() => STONE, 'steen');
      }
    } else if (b.mode === 'duikt') {
      const k = b.t / 2;
      b.frame = k < 0.2 || k > 0.85 ? 2 : 1;
      b.y = STONE[1] - Math.sin(clamp(k, 0, 1) * Math.PI) * 0.75 + (k < 0.2 ? 0.25 * Math.sin(k * 5 * Math.PI) : 0);
      b.x = STONE[0] - Math.sin(clamp(k, 0, 1) * Math.PI) * 0.45;
      if ((k > 0.25 && k - dt / 2 <= 0.25) || (k > 0.82 && k - dt / 2 <= 0.82)) {
        if (heard()) sfx.splash(0.4);
        for (let i = 0; i < 7; i++) spit(b.x, POOL + 0.1, 0.9, b.z);
      }
      if (k >= 1) {
        [b.x, b.y, b.z] = STONE;
        b.mode = 'steen';
        b.t = 0;
      }
    }
    bird.x = OX + X + b.x;
    bird.z = OZ + Z + b.z;
    bird.floatY = bird.y = Y + b.y;
  }

  /* ---------------- every frame ---------------- */
  function stepWater(dt) {
    const o = [];
    if (finger) o.push({ x: finger[0], y: finger[1], r: 0.44, pan: null });
    for (const p of pans) {
      const [px, py] = mid(p);
      p.hits = 0;
      if (px < HALF + p.D.r) o.push({ x: px, y: py, r: p.D.r, pan: p });
    }
    const n = Math.max(1, Math.ceil(dt / 0.03)),
      h = dt / n;
    drops.forEach((q, i) => {
      for (let k = 0; k < n; k++) {
        q.vy = Math.max(-4.4, q.vy - 6 * h);
        q.vx *= 1 - Math.min(1, h * 1.1);
        q.x += q.vx * h;
        q.y += q.vy * h;
        if (!q.up)
          for (const c of o) {
            const dx = q.x - c.x,
              dy = q.y - c.y,
              d = Math.hypot(dx, dy);
            if (d >= c.r) continue;
            if (c.pan) {
              c.pan.hits++;
              // (into the open pan, not off it)
              if (c.pan.D.fills && dy > c.r * 0.2 && c.pan.fill < 1) {
                c.pan.fill = Math.min(1, c.pan.fill + 0.011);
                born(q);
                break;
              }
            }
            const s = Math.sign(dx) || (Math.random() < 0.5 ? -1 : 1),
              nx = d > 0.02 ? dx / d : s,
              ny = Math.max(0.12, d > 0.02 ? dy / d : 1),
              l = Math.hypot(nx, ny);
            q.x = c.x + (nx / l) * c.r;
            q.y = c.y + (dy > 0 ? (ny / l) * c.r : dy);
            q.vx = s * (1.0 + Math.random() * 0.9);
            q.vy *= 0.45;
            if (Math.random() < 0.3) spit(q.x, q.y, 0.75);
          }
        if (q.y < (q.up ? LIP + 0.05 : POOL)) {
          if (!q.up && Math.random() < 0.5) spit(q.x, POOL + 0.06, 1);
          born(q);
        }
      }
      const v = Math.hypot(q.vx, q.vy);
      QU.setFromAxisAngle(ZAX, Math.atan2(q.vx, -q.vy));
      const l0 = q.l * (0.55 + v * 0.16),
        top = Math.min(q.y + l0 / 2, (q.up ? 5.44 : LIP) + 0.02),
        foot = Math.max(q.y - l0 / 2, q.up ? LIP : POOL - 0.02),
        len = Math.max(0.05, top - foot);
      PV.set(q.x, (top + foot) / 2, (q.up ? -1.72 : WZ) + q.dz);
      M4.compose(PV, QU, SV.set(q.w, len, 1));
      strips.setMatrixAt(i, M4);
    });
    strips.instanceMatrix.needsUpdate = true;
    const busy = (finger && Math.abs(finger[0]) < HALF + 0.4 ? 1 : 0) + pans.filter(p => p.wetFor > 0).length * 0.5;
    spray += (Math.min(1.4, busy) - spray) * Math.min(1, dt * 1.4);
    if (finger && busy && (swishT -= dt) < 0) {
      swishT = 0.45;
      sfx.splash(0.35);
    }
    mist.forEach((q, i) => {
      q.t += dt;
      q.vy -= 4.2 * dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      const s = q.t < 0.9 && q.y > POOL - 0.05 ? q.s * Math.min(1, (0.9 - q.t) * 3) : 0.0001;
      M4.compose(PV.set(q.x, q.y, q.z), QU.identity(), SV.set(s, s, s));
      dots.setMatrixAt(i, M4);
    });
    dots.instanceMatrix.needsUpdate = true;
    foams.forEach((m, i) =>
      m.scale.set(1 + Math.sin(time * 2.2 + i * 2) * 0.05 + spray * 0.06, 1, 1 + Math.sin(time * 1.7 + i) * 0.1)
    );
  }
  function stepPans(dt) {
    // they push each other along the rope; nobody passes
    const order = [...pans].sort((p, q) => p.i - q.i);
    for (const p of pans) p.x = clamp(p.x, AX + 0.45 + p.i * 0.6, BX - 0.48 - (2 - p.i) * 0.58);
    const held = order.findIndex(p => p.held),
      gap = (p, q) => (p.D.r + q.D.r) * 0.86;
    const h = held < 0 ? 0 : held;
    for (let i = h + 1; i < 3; i++) order[i].x = Math.max(order[i].x, order[i - 1].x + gap(order[i - 1], order[i]));
    for (let i = h - 1; i >= 0; i--) order[i].x = Math.min(order[i].x, order[i + 1].x - gap(order[i], order[i + 1]));
    for (const p of pans) {
      const vx = (p.x - p.lx) / Math.max(dt, 1e-3);
      if (Math.floor(p.x * 5) !== Math.floor(p.lx * 5) && p.held) sfx.tick();
      p.lx = p.x;
      // it swings from its hook: dragged along, struck by the water
      const heavy = 1 + p.fill * 1.6;
      p.va +=
        (-p.a * 34 - p.va * 2.2 - clamp(vx, -6, 6) * 1.5 + (p.hits ? (Math.random() - 0.5) * p.hits * 6 : 0) / heavy) *
        dt;
      p.a = clamp(p.a + p.va * dt, -0.6, 0.6);
      p.y = ropeY(p.x);
      // in the water: it rings, and the soot goes
      p.wetFor = p.hits ? Math.min(20, Math.max(0.35, p.wetFor + dt)) : p.wetFor > 0.35 ? 0.35 : p.wetFor - dt;
      p.ring -= dt;
      if (p.hits) {
        const was = p.D.frames - 1 - Math.round(p.soot * 2);
        p.soot = Math.max(0, p.soot - dt * 0.2);
        const f = p.D.frames - 1 - Math.round(p.soot * 2);
        if (f !== was && f === 2) {
          if (heard()) sfx.ding();
          const q = V3(...mid(p), WZ + 0.3);
          S.confetti(q.x, q.y, q.z, ['#fbe3c8', '#f2c65c'], 6, S.starGeo, 1.2);
        }
        if (p.ring <= 0) {
          p.ring = 0.34 + p.i * 0.16 + Math.random() * 0.3;
          // (loud when it comes in, a soft drumming afterwards; full, it only thuds)
          if (heard()) sfx.tune(p.D.note, 'musicbox', 0.3, (0.12 + 0.5 * Math.exp(-p.wetFor / 4)) * (1 - p.fill * 0.6));
          rings++;
        }
      }
      // the big one: full it runs over, pulled down it is poured out
      if (p.D.fills) {
        const want = p.held && p.pull > 0.3 ? p.pull * 1.6 : 0;
        p.tip += (want - p.tip) * Math.min(1, dt * 5);
        const [px, py] = mid(p);
        if (p.tip > 0.7 && p.fill > 0) {
          p.fill = Math.max(0, p.fill - dt * 0.9);
          for (let i = 0; i < 2; i++) spit(px - 0.5, py + 0.05, 0.6);
          if ((swishT -= dt) < 0) {
            swishT = 0.3;
            sfx.splash(0.5);
          }
        } else if (p.fill >= 1 && Math.random() < dt * 16)
          spit(px + (Math.random() < 0.5 ? -0.5 : 0.5), py + 0.32, 0.45);
      }
      p.m.position.set(X + p.x, Y + p.y - 0.02, Z + WZ + 0.12 + p.i * 0.015);
      p.m.rotation.z = p.a;
      if (p.D.pivot) p.pot.rotation.z = p.tip;
      p.pot.frame(2 - Math.round(p.soot * 2));
    }
    brim.visible = big.fill > 0.12 && big.tip < 0.5;
    brim.scale.set(0.43, 0.025 + big.fill * 0.05, 1);
    brim.rotation.z = -big.a * 0.7;
    // the rope from the rock to the post
    for (let i = 0; i < NR; i++) {
      const x0 = AX + ((BX - AX) * i) / NR,
        x1 = AX + ((BX - AX) * (i + 1)) / NR,
        y0 = ropeY(x0),
        y1 = ropeY(x1);
      QU.setFromAxisAngle(ZAX, Math.atan2(y1 - y0, x1 - x0));
      M4.compose(PV.set((x0 + x1) / 2, (y0 + y1) / 2, WZ + 0.1), QU, SV.set(Math.hypot(x1 - x0, y1 - y0) + 0.01, 1, 1));
      rope.setMatrixAt(i, M4);
    }
    rope.instanceMatrix.needsUpdate = true;
  }
  let rings = 0;

  // (its first picture: from far away it is seen before anyone has been near)
  stepWater(0.02);
  stepPans(0.02);
  stepBird(0.02);
  return {
    shots: [
      {
        name: 'waterval',
        zone: [X + 2.0, Z - 7, X + 6.1, Z - 0.1],
        // (a little to the east of it: past the golden ball in the court, and she beside the pans, not behind them)
        ax: X + 1.9,
        fx: 0.15,
        az: Z - 0.4,
        fz: 0.3,
        span: 10,
        tall: 6.2,
        rise: 0.09,
        riseTall: 0.16,
        ly: Y * 0.5 - 0.5 + 1.2,
        min: 4,
        dof: 0.35,
        range: 5,
        pad: 0.3
      }
    ],
    places: { waterfall: [X + SPOT[0], Z + SPOT[1]] },
    state: () => {
      const w3 = p =>
          V3(...p)
            .toArray()
            .map(q => +q.toFixed(3)),
        under = finger
          ? drops.filter(
              q => !q.up && Math.abs(q.x - finger[0]) < 0.25 && q.y < finger[1] - 0.45 && q.y > finger[1] - 1.1
            ).length
          : null;
      return {
        finger,
        under,
        spray: +spray.toFixed(2),
        bow: +bright.toFixed(2),
        rings,
        pans: pans.map(p => ({
          x: +p.x.toFixed(2),
          y: +p.y.toFixed(2),
          soot: +p.soot.toFixed(2),
          fill: +p.fill.toFixed(2),
          tip: +p.tip.toFixed(2),
          held: p.held,
          wet: p.wetFor > 0
        })),
        bird: { mode: b.mode, baths: b.baths },
        spots: { water: w3([-0.2, 1.7, WZ]), pans: pans.map(p => w3([...mid(p), WZ + 0.12])), fall: w3([0.1, 1.2, WZ]) }
      };
    },
    step({ dt }) {
      time += dt;
      const [hx, hz] = her(),
        here = S.where() === 'kasteel' && Math.hypot(hx, hz) < 60;
      // (nobody near: it falls on where it is, unseen, for nothing)
      if (!here) return;
      if (finger && (!near() || girl.walking)) finger = null;
      stepWater(dt);
      stepPans(dt);
      stepBird(dt);
      // (by day in the sun, at night a pale one in the moonlight)
      const eve = S.eve(),
        want = (0.26 + spray * 0.42) * (1 - eve * 0.85);
      bright += (want - bright) * Math.min(1, dt * 1.2);
      for (const m of bowMat) m.opacity = bright;
    }
  };
}
