// What closes one part of the castle island off from the next (set-kasteel.js, docs/islands/kasteel.md "The borders"). Each
// border runs from rock to rock, hides what lies behind it from this side's own picture, and has one way through:
//   valleyWall   the garden wall round the mill's valley: from the mill's house over the water, past the gate, to the
//                mountains in the south
//   dragonGate   its gate: two little towers and a shut door with a sleeping dragon's face on it. The paper lantern on top lifts
//                the door; the dragon wakes and looks out over the wall
//   roseGate     two leaves of hedge with shut rosebuds before the maze: the buds open one after another, then the leaves
//   stairDoor    a tall garden door before each of the two side stairs, bolted from above
//   wingHedge    a tall clipped hedge between the court and each of its two wings, with one way through where the path runs
import { THREE, rng, paper, card, whiteEdge } from './kit.js';
import { STONE } from './castleland.js';

const WALL = '#eadbc5',
  TONES = ['#d9c6ae', '#cbb69d', '#e3d2bd'],
  smooth = k => k * k * (3 - 2 * k),
  clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** a flat stone with its corners cut */
const stone = (w, h) => {
  const c = Math.min(w, h) * 0.2;
  return [
    [-w / 2 + c, -h / 2],
    [w / 2 - c, -h / 2],
    [w / 2, -h / 2 + c],
    [w / 2, h / 2 - c],
    [w / 2 - c, h / 2],
    [-w / 2 + c, h / 2],
    [-w / 2, h / 2 - c],
    [-w / 2, -h / 2 + c]
  ];
};
const oval = (rx, ry, x = 0, y = 0, n = 26) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return [x + Math.cos(a) * rx, y + Math.sin(a) * ry];
  });
const put = (to, pts, col, x, y, z, { t = 0.04, ry = 0, rz = 0, edge } = {}) => {
  const m = card(pts, t, typeof col === 'string' ? paper(col) : col, edge);
  m.position.set(x, y, z);
  m.rotation.set(0, ry, rz, 'YXZ');
  to.add(m);
  return m;
};
/** a prism of `n` flat sides, folded card */
const prism = (rTop, rBot, h, n) => {
  const g = new THREE.CylinderGeometry(rTop, rBot, h, n, 1, false, Math.PI / n).toNonIndexed();
  g.computeVertexNormals();
  return g;
};
const add = (to, geo, col, x, y, z) => {
  const m = new THREE.Mesh(geo, paper(col));
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  to.add(m);
  return m;
};

/** a little round tower from y0 up to `top`, with a pointed roof of three rows */
function turret(S, x, z, y0, top, r, cols) {
  const to = S.root;
  add(to, prism(r, r * 1.05, top - y0, 8), WALL, x, (top + y0) / 2, z);
  add(to, prism(r + 0.1, r + 0.02, 0.16, 8), STONE.cope, x, top, z);
  const rows = [
    [r + 0.2, r * 0.8, 0.44],
    [r * 0.86, r * 0.42, 0.42],
    [r * 0.48, 0, 0.46]
  ];
  let y = top + 0.08;
  rows.forEach(([a, b, h], i) => {
    add(to, prism(b, a, h, 8), cols[i % cols.length], x, y + h / 2, z);
    y += h - 0.05;
  });
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), paper('#f2c65c'));
  ball.position.set(x, y + 0.08, z);
  to.add(ball);
  // a slit of a window, and a few loose stones
  put(
    to,
    [
      [-0.07, 0],
      [0.07, 0],
      [0.07, 0.34],
      [0, 0.42],
      [-0.07, 0.34]
    ],
    '#5e5560',
    x,
    top - 0.95,
    z + r * 0.98,
    { t: 0.03 }
  );
  for (const [dx, dy, i] of [
    [-0.16, 0.5, 0],
    [0.12, 0.72, 1],
    [0.05, 0.28, 2]
  ])
    put(to, stone(0.26, 0.14), TONES[i], x + dx * r * 2, y0 + dy + 0.1, z + r * 0.98, { t: 0.05 });
}

/** a stretch of wall between two points (along x or z), from `foot` up to `top`, a coping on it and battlements */
function stretch(S, box, x0, z0, x1, z1, foot, top, seed, side = 1) {
  const along = Math.abs(x1 - x0) > Math.abs(z1 - z0),
    L = along ? x1 - x0 : z1 - z0,
    cx = (x0 + x1) / 2,
    cz = (z0 + z1) / 2,
    W = 0.42,
    R = rng(seed);
  const b = (l, h, d, c, u, y) =>
    box(along ? l : d, h, along ? d : l, c, cx + (along ? u : 0), y, cz + (along ? 0 : u));
  b(L, top - foot, W, WALL, 0, foot);
  b(L, 0.12, W + 0.14, STONE.cope, 0, top - 0.02);
  const n = Math.max(2, Math.round(L / 0.62));
  for (let i = 0; i < n; i++)
    b((L / n) * 0.56, 0.26, W * 0.8, i % 2 ? WALL : TONES[2], -L / 2 + ((i + 0.5) * L) / n, top + 0.1);
  // blocks along its foot, and stones showing in twos and threes where the plaster has gone. On the side one looks at
  const face = (w, h, c, u, y) =>
    along
      ? put(S.root, stone(w, h), c, cx + u, y, cz + W / 2 + 0.015, { t: 0.05 })
      : put(S.root, stone(w, h), c, cx + side * (W / 2 + 0.015), y, cz + u, { t: 0.05, ry: Math.PI / 2 });
  for (let u = -L / 2 + 0.05, i = 0; u < L / 2 - 0.25; i++) {
    const w = 0.4 + R() * 0.24;
    if (u + w < L / 2) face(w - 0.03, 0.26 + (i % 2) * 0.05, TONES[(i * 7) % 3], u + w / 2, foot + 0.15);
    u += w;
  }
  for (let u = -L / 2 + 0.7 + R() * 0.4; u < L / 2 - 0.6; u += 1.7 + R() * 0.9) {
    const y = foot + 0.75 + R() * (top - foot - 1.3);
    for (let i = 0; i < 3 + (R() > 0.5 ? 1 : 0); i++)
      face(0.27 + R() * 0.08, 0.14, TONES[i % 3], u + ((i % 2) - 0.5) * 0.31 + (i > 1 ? 0.12 : 0), y + (i >> 1) * 0.16);
  }
}

/** the stones that show on the other side of a wall along z */
function faces(S, x, z0, z1, foot, top, seed, side) {
  const R = rng(seed);
  for (let u = z0; u < z1 - 0.5; u += 1.3 + R() * 0.8) {
    const y = foot + 0.3 + R() * (top - foot - 0.8);
    for (let i = 0; i < 3; i++)
      put(S.root, stone(0.28 + R() * 0.08, 0.15), TONES[i], x, y + (i >> 1) * 0.17, u + ((i % 2) - 0.5) * 0.33, {
        t: 0.05,
        ry: (side * Math.PI) / 2
      });
  }
}

/** the wall round the valley. x, z: the middle of its gate; L: the gardens' height */
export function valleyWall(S, box, x, z, L, flora) {
  const TOP = L + 2.25;
  // from the mill's house over the water that runs to the falls: a low dark round of stones lets the water out
  const x0 = -13.6,
    x1 = x - 0.9,
    zw = 4.82,
    m = (x0 + x1) / 2,
    at = v => v - m,
    hole = [
      [at(-11.72), 0],
      [at(-11.72), 0.2],
      [at(-11.95), 0.42],
      [at(-12.35), 0.5],
      [at(-12.75), 0.42],
      [at(-12.98), 0.2],
      [at(-12.98), 0]
    ];
  const over = card(
    [[at(x0), 0], [at(x0), TOP - L + 0.2], [at(x1), TOP - L + 0.2], [at(x1), 0], ...hole],
    0.34,
    paper(WALL),
    paper(WALL)
  );
  over.position.set(m, L - 0.2, zw);
  S.root.add(over);
  box(1.5, 0.75, 0.04, '#5e5560', -12.35, L - 0.25, zw - 0.2);
  for (let i = 0; i < 6; i++) {
    const a = Math.PI * ((i + 0.5) / 6);
    put(S.root, stone(0.34, 0.17), TONES[i % 3], -12.35 + Math.cos(a) * 0.72, L - 0.1 + Math.sin(a) * 0.52, zw + 0.19, {
      t: 0.06,
      rz: a - Math.PI / 2
    });
  }
  box(x1 - x0, 0.12, 0.5, STONE.cope, m, TOP - 0.02, zw);
  for (let i = 0; i < 6; i++)
    box(0.26, 0.26, 0.34, i % 2 ? WALL : TONES[2], x0 + ((i + 0.5) * (x1 - x0)) / 6, TOP + 0.1, zw);
  for (const [dx, y, i] of [
    [-0.5, 1.2, 0],
    [-0.2, 1.36, 1],
    [0.62, 1.62, 2],
    [0.34, 1.62, 0]
  ])
    put(S.root, stone(0.28, 0.14), TONES[i], m + dx, L + y, zw + 0.18, { t: 0.05 });
  // from the gate to the corner, and south along the valley's end into the mountains
  const CX = -6.5;
  stretch(S, box, x + 1.6, z, CX, z, 0, TOP, 71);
  stretch(S, box, CX, z, CX, 14.5, 0, TOP, 72, -1);
  faces(S, CX + 0.21, z + 0.5, 14.2, L, TOP, 75, 1);
  // (a plain corner post, no tower: just past the gate the picture looks over it)
  box(0.62, TOP + 0.12, 0.62, WALL, CX, 0, z);
  box(0.76, 0.12, 0.76, STONE.cope, CX, TOP + 0.1, z);
  S.wall((x + 1.6 + CX) / 2, z, (CX - x - 1.6) / 2, 0.26);
  // (wider than it is: a drawing of her standing close is as broad as her arms)
  S.wall(CX, 10, 0.72, 4.5);
  // roses have climbed it while everybody slept: two of them, each from its own root
  const R = rng(733);
  // (and two on the lake's side)
  for (const [zr, h, w, s] of [
    [8.4, 1.9, 0.9, -1],
    [11.6, 1.5, 1.1, -1],
    [7.6, 1.6, 1.0, 1],
    [10.4, 1.3, 1.2, 1]
  ])
    for (let i = 0; i < 12; i++) {
      const u = i / 11,
        px = CX + s * 0.26,
        pz = zr + Math.sin(u * 5.2) * w * 0.5 * (0.4 + u),
        py = (s > 0 ? L : 0) + 0.15 + u * h;
      put(S.root, oval(0.17, 0.11), i % 2 ? '#6f9670' : '#5f8665', px, py, pz, {
        ry: (s * Math.PI) / 2,
        rz: R() * 3,
        t: 0.03
      });
      if (i % 3 === 2)
        put(S.root, oval(0.1, 0.1, 0, 0, 7), i % 2 ? '#e98f8f' : '#f4a6c4', px + s * 0.04, py + 0.06, pz + 0.06, {
          ry: (s * Math.PI) / 2,
          t: 0.05,
          edge: whiteEdge
        });
    }
}

/* ---------------- the first gate ---------------- */
export function dragonGate(S, box, x, y, z) {
  const HALF = 0.84, // half the way through
    HIGH = 2.05, // how high it is
    TOP = 2.6,
    BACK = z - 0.42, // the door slides up behind the front
    RISE = 2.12;
  // its front: one sheet of stone with the way cut out
  const arc = Array.from({ length: 11 }, (_, i) => {
      const a = Math.PI * (i / 10);
      return [Math.cos(a) * HALF, HIGH - 0.62 + Math.sin(a) * 0.62];
    }),
    front = card(
      [[HALF, 0], [1.35, 0], [1.35, TOP], [-1.35, TOP], [-1.35, 0], [-HALF, 0], ...arc.slice().reverse()],
      0.5,
      paper(WALL),
      paper(TONES[2])
    );
  front.position.set(x, y, z);
  S.root.add(front);
  box(2.8, 0.13, 0.62, STONE.cope, x, y + TOP - 0.02, z);
  for (const dx of [-0.82, 0, 0.82]) box(0.4, 0.24, 0.3, dx ? WALL : TONES[2], x + dx, y + TOP + 0.1, z + 0.1);
  // the round of stones, the middle one the biggest, and a post of blocks under each end
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * ((i + 0.5) / 7);
    put(
      S.root,
      stone(0.36, i === 3 ? 0.36 : 0.24),
      i === 3 ? '#bfab94' : TONES[i % 3],
      x + Math.cos(a) * (HALF + 0.12),
      y + HIGH - 0.62 + Math.sin(a) * 0.75,
      z + 0.27,
      { t: 0.07, rz: a - Math.PI / 2 }
    );
  }
  for (const s of [-1, 1])
    for (let i = 0; i < 4; i++)
      put(
        S.root,
        stone(i % 2 ? 0.28 : 0.36, 0.33),
        TONES[(i + (s > 0 ? 1 : 0)) % 3],
        x + s * (HALF + 0.17),
        y + 0.18 + i * 0.35,
        z + 0.27,
        {
          t: 0.07
        }
      );
  for (const s of [-1, 1]) {
    turret(S, x + s * 1.5, z - 0.12, 0, y + 2.75, 0.5, ['#c58d84', '#b9807a', '#d09a90']);
    S.wall(x + s * 1.5, z - 0.12, 0.6, 0.5);
    // the two posts the door slides between
    box(0.1, TOP + 0.1, 0.1, '#8d6a48', x + s * 1.0, y, BACK - 0.02);
  }

  /* the door: planks, and the dragon asleep on it */
  const g = new THREE.Group();
  g.userData.live = true;
  g.position.set(x, y, BACK);
  S.root.add(g);
  const PL = ['#a77f58', '#9b744f', '#b08960'];
  for (let i = 0; i < 6; i++) {
    const u = (i + 0.5) / 6 - 0.5;
    box(1.9 / 6 - 0.008, 2.1 + 0.3 * Math.cos(u * Math.PI), 0.1, PL[i % 3], u * 1.9, 0.01, 0, 0, g);
  }
  // (a board behind them: no light between two planks)
  box(1.86, 2.1, 0.04, '#7d5c3e', 0, 0.02, -0.06, 0, g);
  for (const h of [0.16, 1.98]) box(1.88, 0.13, 0.06, '#7d5c3e', 0, h, 0.07, 0, g);
  const MINT = '#93cdb8',
    MINT2 = '#7dbba6',
    PALE = '#c4e4d3',
    F = 0.1;
  for (const s of [-1, 1]) {
    // ears like little wings, two stubs of horn
    put(
      g,
      [
        [0, -0.13],
        [0.24, -0.02],
        [0.27, 0.22],
        [0.1, 0.16],
        [0, 0.13]
      ].map(([a, b]) => [a * s, b]),
      '#c9b5e6',
      s * 0.52,
      1.36,
      F,
      {
        t: 0.04,
        edge: whiteEdge
      }
    );
    put(
      g,
      [
        [-0.08, 0],
        [0.08, 0],
        [0.05 + 0.03 * s, 0.24],
        [0.05 * s, 0.27]
      ],
      '#f1dfb8',
      s * 0.27,
      1.68,
      F,
      { t: 0.05, edge: whiteEdge }
    );
  }
  put(g, oval(0.6, 0.54, 0, 1.27), MINT, 0, 0, F + 0.03, { t: 0.05, edge: whiteEdge });
  for (const [dx, dy, r] of [
    [0, 1.67, 0.08],
    [-0.14, 1.62, 0.05],
    [0.15, 1.61, 0.055]
  ])
    put(g, oval(r, r * 0.85, dx, dy, 14), MINT2, 0, 0, F + 0.065, { t: 0.02 });
  // one soft broad nose
  put(g, oval(0.37, 0.25, 0, 1.0), PALE, 0, 0, F + 0.09, { t: 0.06, edge: whiteEdge });
  for (const s of [-1, 1]) {
    put(g, oval(0.03, 0.022, s * 0.13, 1.08, 10), '#5f8d80', 0, 0, F + 0.125, { t: 0.01 });
    put(g, oval(0.085, 0.05, s * 0.45, 1.12, 12), '#f0a9b4', 0, 0, F + 0.065, { t: 0.02 });
  }
  /** a thin bow: a shut eye, a mouth */
  const bow = (w, d, t) => {
    const p = [];
    for (let i = 0; i <= 10; i++) p.push([(i / 10 - 0.5) * w, -Math.sin((i / 10) * Math.PI) * d]);
    for (let i = 10; i >= 0; i--)
      p.push([(i / 10 - 0.5) * w, -Math.sin((i / 10) * Math.PI) * d - t * (0.5 + 0.5 * Math.sin((i / 10) * Math.PI))]);
    return p;
  };
  put(g, bow(0.26, 0.05, 0.03), '#5f8d80', 0, 0.95, F + 0.125, { t: 0.01 });
  S.glue(g);
  const eyes = new THREE.Group(),
    lids = new THREE.Group();
  for (const q of [eyes, lids]) {
    q.userData.live = true;
    q.position.copy(g.position);
    S.root.add(q);
  }
  const eyeOf = [-1, 1].map(s => {
    const e = new THREE.Group();
    e.position.set(s * 0.27, 1.38, F + 0.075);
    put(e, oval(0.062, 0.078, 0, 0, 16), '#33262e', 0, 0, 0, { t: 0.015 });
    put(e, oval(0.021, 0.021, 0.02, 0.028, 10), '#fbf5ea', 0, 0, 0.012, { t: 0.01 });
    eyes.add(e);
    const l = put(lids, bow(0.2, 0.055, 0.032), '#3f4a4a', s * 0.27, 1.4, F + 0.075, { t: 0.015 });
    return { e, l };
  });

  /* the paper lantern on top of the gate: eight folds of card, a ring at its foot, and the rope from it to the door */
  const L = new THREE.Group();
  L.userData.live = true;
  S.root.add(L);
  const glow = ['#e98f7a', '#f3dcc0'].map(
    c =>
      new THREE.MeshStandardMaterial({
        color: c,
        roughness: 0.9,
        flatShading: true,
        emissive: '#f2a04a',
        emissiveIntensity: 0
      })
  );
  for (let i = 0; i < 8; i++) {
    const m = new THREE.Mesh(
      new THREE.LatheGeometry(
        [
          [0.17, 0],
          [0.36, 0.26],
          [0.4, 0.5],
          [0.3, 0.76],
          [0.1, 0.88]
        ].map(p => new THREE.Vector2(...p)),
        1,
        (i * Math.PI) / 4,
        Math.PI / 4
      ),
      glow[i % 2]
    );
    m.castShadow = true;
    L.add(m);
  }
  L.add(new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.06, 8), paper('#8d6a48')));
  const rope = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1, 0.045), paper('#a98a62'));
  rope.userData.live = true;
  S.root.add(rope);
  const lamp = S.lamp(0, '#ffb765', 7, 1.6),
    REST = y + TOP + 0.3;
  let lit = 0,
    litGoal = 0,
    time = 0,
    up = -1,
    goal = 0,
    tug = 0,
    peep = 0;
  const w = S.wall(x, z - 0.2, HALF + 0.05, 0.3),
    [OX, OZ] = S.at([0, 0]);
  // a tap on it while it is shut: she knocks. One eye opens a crack, a sigh, and it sleeps on. Up over the wall it winks
  const knock = () => {
    if (S.playing()) return;
    if (up > 0.8) {
      peep = 0.7;
      S.sfx.chime();
      return;
    }
    S.walkThen(
      x + OX,
      z + OZ + 1.3,
      () => {
        tug = 1;
        peep = 1.7;
        S.sfx.knock();
      },
      0.9
    );
  };
  for (const q of [g, eyes, lids, L]) S.tap(q, knock);
  return {
    g,
    state: () => +up.toFixed(2),
    lantern: () => [L.position.x, L.position.y, L.position.z],
    light: () => (litGoal = 1),
    want: v => (goal = v ? 1 : 0),
    step({ dt }) {
      if (up < 0) {
        up = goal;
        if (up) lit = litGoal = 1;
      }
      // (slowly: it is a paper lantern that lifts it)
      up += Math.sign(goal - up) * Math.min(Math.abs(goal - up), dt / 3.6);
      const e = smooth(clamp(up, 0, 1));
      time += dt;
      tug *= Math.exp(-dt * 2.6);
      peep = Math.max(0, peep - dt);
      const jolt = Math.abs(Math.sin(time * 13)) * 0.05 * tug * (1 - e);
      g.position.y = y + e * RISE + jolt;
      // (asleep it breathes a little; awake it blinks now and then)
      const awake = e > 0.12,
        blink = awake && time % 4.3 < 0.13;
      eyeOf.forEach(({ e: eye, l }, i) => {
        const open = awake ? !blink && !(peep > 0 && i === 1) : peep > 0 && peep < 1.45 && i === 1;
        eye.visible = open;
        l.visible = !open;
        eye.scale.y = awake ? 1 : 0.55;
      });
      eyes.position.y = lids.position.y = g.position.y;
      w[2] = up > 0.9 ? -1 : HALF + 0.05;
      lit += (litGoal - lit) * Math.min(1, dt * 2.2);
      for (const m of glow) m.emissiveIntensity = lit * (0.62 + Math.sin(time * 5.3) * 0.05);
      const sway = Math.sin(time * 0.9) * 0.07 * e + Math.sin(time * 13) * 0.05 * tug;
      L.position.set(x + sway, REST + e * (RISE + 0.35) - jolt * 0.6 + Math.sin(time * 1.4) * 0.05 * e, BACK);
      L.rotation.z = -sway * 0.6;
      const y0 = g.position.y + 2.38,
        y1 = L.position.y;
      rope.position.set(x + sway / 2, (y0 + y1) / 2, BACK);
      rope.scale.y = Math.max(0.05, y1 - y0);
      rope.rotation.z = -Math.atan2(sway, Math.max(0.2, y1 - y0));
      if (lamp.position.set) {
        const [wx, wz] = S.at([L.position.x, L.position.z]);
        lamp.position.set(wx, L.position.y + 0.3, wz + 0.4);
        lamp.intensity = lit * (0.6 + S.eve() * 1.6);
      }
    }
  };
}

/* ---------------- the way into the maze ---------------- */
/** o: { x, z: the middle of the opening; y: the maze's height; half: half its width; HEDGE, HEDGE2; opened: is it open for good? } */
export function roseGate(S, box, { x, z, y, half, HEDGE, HEDGE2, opened }) {
  const H = 1.2,
    HUES = [
      ['#cf5f62', '#e79a94'],
      ['#ecb94c', '#f6d88c'],
      ['#e98fb0', '#f7c1d4']
    ],
    buds = [],
    leaves = [-1, 1].map(s => {
      const g = new THREE.Group();
      g.userData.live = true;
      g.position.set(x + s * half, y, z);
      S.root.add(g);
      box(half - 0.02, H, 0.3, HEDGE, (-s * half) / 2, 0, 0, 0, g);
      box(half - 0.1, 0.08, 0.22, HEDGE2, (-s * half) / 2, H, 0, 0, g);
      // (its top goes up to the middle: together the two make a round)
      box(half * 0.6, 0.2, 0.26, HEDGE, -s * half * 0.68, H, 0, 0, g);
      box(half * 0.3, 0.16, 0.24, HEDGE2, -s * half * 0.84, H + 0.2, 0, 0, g);
      S.glue(g);
      return { g, s };
    });
  // (a bud is a shut drop; open it is a rose of three rounds)
  const petals = (r, k) =>
    Array.from({ length: 30 }, (_, i) => {
      const a = (i / 30) * Math.PI * 2,
        q = r * (0.86 + 0.14 * Math.abs(Math.cos(a * k)));
      return [Math.cos(a) * q, Math.sin(a) * q];
    });
  leaves.forEach(({ g, s }, side) =>
    [
      [0.3, 0.92],
      [0.62, 0.5],
      [0.9, 1.0]
    ].forEach(([u, h], i) => {
      const [c, c2] = HUES[(i + side) % 3],
        b = new THREE.Group(),
        bud = new THREE.Group(),
        rose = new THREE.Group();
      b.userData.live = true;
      b.position.set(-s * half * u, h, 0.17);
      put(
        bud,
        [
          [0, -0.13],
          [0.09, -0.04],
          [0.07, 0.08],
          [0, 0.17],
          [-0.07, 0.08],
          [-0.09, -0.04]
        ],
        c,
        0,
        0,
        0.02,
        { t: 0.05, edge: whiteEdge }
      );
      put(
        bud,
        [
          [0, -0.15],
          [0.11, -0.05],
          [0.05, 0.02],
          [0, -0.05],
          [-0.05, 0.02],
          [-0.11, -0.05]
        ],
        '#7da47c',
        0,
        0,
        0.055,
        { t: 0.02 }
      );
      put(rose, petals(0.24, 2.5), c, 0, 0, 0.02, { t: 0.04, edge: whiteEdge });
      put(rose, petals(0.165, 2.5), c2, 0, 0, 0.055, { t: 0.03, rz: 0.5 });
      put(rose, petals(0.085, 2), c, 0, 0, 0.08, { t: 0.03 });
      b.add(bud, rose);
      g.add(b);
      buds.push({ b, bud, rose, k: -1, order: side ? 5 - i : i });
    })
  );
  const w = S.wall(x, z, half, 0.24),
    [OX, OZ] = S.at([0, 0]);
  let k = -1,
    t = -1,
    want = false;
  const go = () => {
    if (S.playing()) return;
    S.walkThen(x + OX, z + OZ + 1.25, () => (want = true), 0.7);
  };
  for (const { g } of leaves) S.tap(g, go);
  return {
    state: () => +k.toFixed(2),
    /** gives true in the moment the way is free. near: is she on foot before it? */
    step({ dt }, near) {
      const open = opened();
      if (k < 0) {
        k = open ? 1 : 0;
        for (const q of buds) q.k = k;
      }
      if (open && t < 0) t = 9;
      if (t < 0 && (near || want)) {
        t = 0;
        S.sfx.sparkle ? S.sfx.sparkle() : S.sfx.chime();
      }
      let done = false;
      if (t >= 0) {
        const t0 = t;
        t += dt;
        if (t0 < 1.35 && t >= 1.35 && !open) {
          S.sfx.swish(1);
          done = true;
        }
      }
      for (const q of buds) {
        const g = t > 0.12 + q.order * 0.16 ? 1 : 0;
        q.k += (g - q.k) * Math.min(1, dt * 7);
        q.bud.visible = q.k < 0.35;
        q.rose.visible = !q.bud.visible;
        q.rose.scale.setScalar(0.45 + 0.55 * q.k + Math.sin(clamp(q.k, 0, 1) * Math.PI) * 0.18);
      }
      k += (t > 1.35 ? 1 : 0) > k ? Math.min(1 - k, dt / 1.3) : 0;
      const e = smooth(clamp(k, 0, 1));
      // (out over the steps, so that they never swing into who turns the hedge behind them)
      for (const { g, s } of leaves) g.rotation.y = s * e * 1.62;
      w[2] = k > 0.5 ? -1 : half;
      return done;
    }
  };
}

/* ---------------- the doors before the two side stairs ---------------- */
/** a tall garden door of two leaves between stone posts, with low walls to the rock beside it (x0, x1: how far these go) */
export function stairDoor(S, box, x, y, z, x0, x1) {
  const H = 1.75,
    HALF = 0.82;
  for (const s of [-1, 1]) {
    box(0.3, H + 0.18, 0.34, WALL, x + s * (HALF + 0.17), y, z);
    box(0.42, 0.1, 0.46, STONE.cope, x + s * (HALF + 0.17), y + H + 0.18, z);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), paper(TONES[1]));
    b.position.set(x + s * (HALF + 0.17), y + H + 0.4, z);
    b.castShadow = true;
    S.root.add(b);
  }
  for (const [a, b] of [
    [x0, x - HALF - 0.3],
    [x + HALF + 0.3, x1]
  ]) {
    if (b - a < 0.15) continue;
    box(b - a, H - 0.2, 0.3, WALL, (a + b) / 2, y, z);
    box(b - a, 0.1, 0.42, STONE.cope, (a + b) / 2, y + H - 0.2, z);
    for (let i = 0; i < 3; i++)
      put(S.root, stone(0.3, 0.16), TONES[i], a + (b - a) * (0.25 + (i % 2) * 0.4), y + 0.35 + i * 0.36, z + 0.16, {
        t: 0.05
      });
    S.wall((a + b) / 2, z, (b - a) / 2, 0.2);
  }
  const leaves = [-1, 1].map(s => {
    const g = new THREE.Group();
    g.userData.live = true;
    g.position.set(x + s * HALF, y, z);
    S.root.add(g);
    for (let i = 0; i < 4; i++)
      box(
        HALF / 4 - 0.008,
        H - 0.12 + (3 - i) * -0.05 + 0.1,
        0.07,
        i % 2 ? '#86a99b' : '#7a9e90',
        -s * HALF * ((i + 0.5) / 4),
        0.02,
        0,
        0,
        g
      );
    // (a board behind them: no light between two planks)
    box(HALF - 0.04, H - 0.14, 0.03, '#66897c', (-s * HALF) / 2, 0.03, -0.045, 0, g);
    for (const h of [0.26, 1.24]) box(HALF - 0.06, 0.1, 0.05, '#66897c', (-s * HALF) / 2, h, 0.05, 0, g);
    put(g, oval(0.05, 0.05, 0, 0, 12), '#e2bd5a', -s * (HALF - 0.12), 0.82, 0.07, { t: 0.05 });
    S.glue(g);
    return { g, s };
  });
  let k = -1,
    goal = 0,
    shake = 0,
    time = 0;
  const [OX, OZ] = S.at([0, 0]),
    knock = () => {
      if (S.playing() || goal) return;
      S.walkThen(
        x + OX,
        z + OZ + 0.85,
        () => {
          shake = 1;
          S.sfx.knock();
        },
        0.7
      );
    };
  for (const { g } of leaves) S.tap(g, knock);
  return {
    want: v => (goal = v ? 1 : 0),
    step({ dt }) {
      if (k < 0) k = goal;
      time += dt;
      shake *= Math.exp(-dt * 3);
      k += (goal - k) * Math.min(1, dt * 2.5);
      for (const q of leaves) q.g.rotation.y = q.s * (k * 1.7 + Math.max(0, Math.sin(time * 24)) * 0.04 * shake);
    }
  };
}

/* ---------------- between the court and its wings ---------------- */
/** x: where the hedge stands; z0 .. z1: from the bank of the moat to the ramp; way: the middle of the way through; low: how
 *  far it goes on, lower, along the ramp's edge */
export function wingHedge(S, box, x, z0, z1, way, low, y, HEDGE, HEDGE2) {
  const H = 1.9,
    HALF = 1.2,
    part = (a, b, h) => {
      box(0.42, h, b - a, HEDGE, x, y, (a + b) / 2);
      box(0.3, 0.08, b - a - 0.12, HEDGE2, x, y + h, (a + b) / 2);
      S.wall(x, (a + b) / 2, 0.21, (b - a) / 2);
    };
  // (low by the water: the drawbridge's chain hangs over it there)
  part(z0, z0 + 0.85, 0.5);
  part(z0 + 0.85, way - HALF, H);
  // (south of the way lower: the pictures of the wings look over it from there)
  part(way + HALF, z1, 0.8);
  if (low > z1) part(z1, low, 0.55);
  // on either side of the way a clipped pillar with a ball on it, and roses on its foot
  for (const s of [-1, 1]) {
    const z = way + s * (HALF + 0.12);
    // (the one on the south low: she must not vanish behind it in the way through)
    const top = s < 0 ? H + 0.12 : 0.85,
      r = s < 0 ? 0.34 : 0.27;
    box(0.62, top, 0.5, HEDGE2, x, y, z);
    const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), HEDGE);
    b.position.set(x, y + top + r * 0.8, z);
    b.castShadow = true;
    S.root.add(b);
    for (let i = 0; i < (s < 0 ? 5 : 2); i++)
      put(S.root, oval(0.1, 0.1, 0, 0, 7), i % 2 ? '#e98f8f' : '#f4a6c4', x - 0.2 + (i % 3) * 0.2, y + 0.3 + i * 0.36, z + 0.27, {
        t: 0.05,
        edge: whiteEdge
      });
  }
}
