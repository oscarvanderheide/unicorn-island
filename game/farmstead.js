// The meadow's farm buildings (docs/islands/wei-farmstead-plan.md; Oscar, 2026-12-22: "the area needs an actual farm
// house. we got the animals and a corn field but not an actual farm"): the big barn joined to the farmhouse, the pasture's shed
// (shed.js), the hen house, the yard's fence with its gate, the cart. All folded card; solid.
import { THREE, paper, slab, card, edgeMat } from './kit.js';
import { rng } from './cut.js';

/** a building with its gable to the camera: `profile` is the gable's outline from the left foot over the roof to the right
 *  foot ([x, height]), `d` how deep it goes back. `door` [w, h]: an opening in the front; its walls are then the caller's. The first and last corners above the ground are the eaves */
export function gabled(S, x, y, z, profile, d, wall, roof, door = null) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  S.root.add(g);
  const W = paper(wall, { side: THREE.DoubleSide }),
    R = paper(roof),
    first = profile[0],
    last = profile[profile.length - 1];
  for (const s of [1, -1]) {
    const hole =
        s > 0 && door
          ? [
              [door[0] / 2, 0],
              [door[0] / 2, door[1]],
              [-door[0] / 2, door[1]],
              [-door[0] / 2, 0]
            ]
          : [],
      gable = card([...profile, ...hole], 0.07, W, edgeMat);
    gable.position.z = (s * d) / 2;
    g.add(gable);
  }
  for (const [px, ph] of [profile[1], profile[profile.length - 2]]) {
    const side = card(
      [
        [-d / 2, 0],
        [d / 2, 0],
        [d / 2, ph],
        [-d / 2, ph]
      ],
      0.07,
      W,
      edgeMat
    );
    side.position.x = px;
    side.rotation.y = Math.PI / 2;
    g.add(side);
  }
  // the roof: a sheet along every stretch of the outline above the eaves, with an overhang front and back
  const top = profile.slice(1, -1);
  for (let i = 0; i < top.length - 1; i++) {
    const [ax, ah] = top[i],
      [bx, bh] = top[i + 1],
      len = Math.hypot(bx - ax, bh - ah) + 0.16,
      r = new THREE.Mesh(new THREE.BoxGeometry(len, 0.08, d + 0.4), [edgeMat, edgeMat, R, R, edgeMat, edgeMat]);
    r.position.set((ax + bx) / 2, (ah + bh) / 2 + 0.05, 0);
    r.rotation.z = Math.atan2(bh - ah, bx - ax);
    r.castShadow = r.receiveShadow = true;
    g.add(r);
  }
  if (!door) S.wall(x, z, (last[0] - first[0]) / 2 + 0.12, d / 2 + 0.12);
  return g;
}
/** a flat piece of card on a front wall: [left, foot, width, height] */
function piece(g, z, [x, y, w, h], col) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.03), paper(col));
  m.position.set(x + w / 2, y + h / 2, z);
  m.receiveShadow = true;
  g.add(m);
  return m;
}
// the barn's two doors: how wide and how high the way in is, and how deep the room behind it
const WIDE = 1.9,
  HIGH = 1.85,
  ROOM = 1.3;

/** the big barn. Its doors swing open for a while (`peek(secs)`, `isOpen()`, `step(dt)`) on a small room with straw on its
 *  floor and one bale in the middle, `top` high, which carries what is kept there. She stays outside: all of it is a wall */
export function barn(S, x, y, z) {
  const D = 3.2,
    F = D / 2;
  const g = gabled(
    S,
    x,
    y,
    z,
    [
      [-2.5, 0],
      [-2.5, 2.2],
      [-1.75, 3.35],
      [0, 4.0],
      [1.75, 3.35],
      [2.5, 2.2],
      [2.5, 0]
    ],
    D,
    '#c4634c',
    '#8d4636',
    [WIDE, HIGH]
  );
  S.wall(x, z, 2.62, F + 0.12);
  const box = (w, h, d, px, py, pz, col, to = g) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), paper(col));
    m.position.set(px, py, pz);
    m.castShadow = m.receiveShadow = true;
    to.add(m);
    return m;
  };
  // the white frame round the way in
  piece(g, F + 0.06, [-WIDE / 2 - 0.07, HIGH, WIDE + 0.14, 0.09], '#f4ecdc');
  for (const s of [-1, 1]) piece(g, F + 0.06, [(s * (WIDE + 0.08)) / 2 - 0.04, 0, 0.08, HIGH], '#f4ecdc');
  // the room: planks at the back and the sides, a straw floor, the bale
  const PLANKS = ['#8a6242', '#7f593b', '#94694a'],
    RW = WIDE + 0.5;
  box(RW, 2.1, 0.02, 0, 1.05, F - ROOM - 0.03, '#5f4330');
  for (let i = 0; i < 7; i++) box(RW / 7 - 0.015, 2.1, 0.03, ((i - 3) * RW) / 7, 1.05, F - ROOM, PLANKS[(i * 2) % 3]);
  for (const s of [-1, 1]) box(0.03, 2.1, ROOM - 0.06, (s * RW) / 2, 1.05, F - ROOM / 2 - 0.03, PLANKS[1]);
  box(RW, 0.03, ROOM, 0, 2.1, F - ROOM / 2 - 0.05, PLANKS[1]);
  box(RW, 0.04, ROOM - 0.06, 0, 0.02, F - ROOM / 2 - 0.03, '#dcc47c');
  const top = 0.42;
  box(1.0, top - 0.04, 0.55, 0, top / 2 + 0.02, F - 0.55, '#cfa652');
  for (const dx of [-0.3, 0.3]) box(0.05, top - 0.03, 0.565, dx, top / 2 + 0.022, F - 0.55, '#b85c45');
  // the hay loft, its door open on the hay
  piece(g, 1.66, [-0.45, 2.45, 0.9, 0.7], '#f4ecdc');
  piece(g, 1.68, [-0.38, 2.51, 0.76, 0.58], '#e8cf7a');
  // the two leaves, each hung on its own side, a white frame and cross on both faces: open, its back is seen
  const leaves = [-1, 1].map(s => {
    const pivot = new THREE.Group(),
      w = WIDE / 2 - 0.01,
      H = HIGH - 0.04;
    pivot.position.set((s * WIDE) / 2, 0, F + 0.12);
    g.add(pivot);
    box(w, H, 0.05, (-s * w) / 2, HIGH / 2, 0, '#7a4f34', pivot);
    for (const f of [-1, 1]) {
      const pz = f * 0.035;
      for (const px of [0.05, w - 0.05]) box(0.08, H, 0.02, -s * px, HIGH / 2, pz, '#f4ecdc', pivot);
      for (const py of [0.07, HIGH - 0.07]) box(w, 0.08, 0.02, (-s * w) / 2, py, pz, '#f4ecdc', pivot);
      for (const d of [-1, 1])
        box(Math.hypot(w, H) - 0.14, 0.07, 0.02, (-s * w) / 2, HIGH / 2, pz, '#f4ecdc', pivot).rotation.z = d * Math.atan2(H, w);
    }
    S.glue(pivot);
    pivot.userData.live = true;
    return { pivot, s };
  });
  let open = 0,
    hold = 0;
  return {
    g,
    /** where the thing on the bale stands */
    on: [x, y + top + 0.01, z + F - 0.5],
    isOpen: () => hold > 0,
    peek(secs = 3.2) {
      if (hold <= 0) S.sfx.hinge?.();
      hold = secs;
    },
    state: () => ({ open }),
    step(dt) {
      hold = Math.max(0, hold - dt);
      open += ((hold > 0 ? 1 : 0) - open) * Math.min(1, dt * 5);
      for (const { pivot, s } of leaves) pivot.rotation.y = s * open * 3.05;
    }
  };
}
export function henHouse(S, x, y, z) {
  const g = gabled(
    S,
    x,
    y,
    z,
    [
      [-0.75, 0],
      [-0.75, 0.8],
      [0, 1.4],
      [0.75, 0.8],
      [0.75, 0]
    ],
    1.0,
    '#d3ae7c',
    '#b85c45'
  );
  // the pop hole and its little ladder
  piece(g, 0.55, [-0.22, 0.18, 0.44, 0.5], '#5a4232');
  const plank = piece(g, 0.72, [-0.2, 0.06, 0.4, 0.05], '#b98d5e');
  plank.rotation.x = 0.55;
  return g;
}
/** posts and two rails along a line [[x, z], ...], each post on the ground under it. Solid */
/** `round`: the line is a bend in many short pieces; only its two ends get a tall post */
export function yardFence(S, G, line, seed = 9, round = false) {
  const WOOD = paper('#b98d5e'),
    R = rng(seed),
    post = (x, z, h) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.1, h, 0.1), WOOD);
      m.position.set(x, G(x, z) + h / 2, z);
      m.rotation.y = (R() - 0.5) * 0.2;
      m.castShadow = m.receiveShadow = true;
      S.root.add(m);
    };
  for (let i = 0; i < line.length - 1; i++) {
    const [ax, az] = line[i],
      [bx, bz] = line[i + 1],
      L = Math.hypot(bx - ax, bz - az),
      n = Math.max(1, Math.round(L / 0.8));
    for (let k = 0; k <= n; k++) {
      const x = ax + ((bx - ax) * k) / n,
        z = az + ((bz - az) * k) / n;
      // (in a bend the next piece begins with this same post)
      if (round && k === n && i < line.length - 2) continue;
      post(x, z, round ? (i + k === 0 || (k === n && i === line.length - 2) ? 0.72 : 0.52) : k === 0 || k === n ? 0.72 : 0.52);
      if (k === n) continue;
      const x2 = ax + ((bx - ax) * (k + 1)) / n,
        z2 = az + ((bz - az) * (k + 1)) / n;
      for (const h of [0.22, 0.42]) {
        const r = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(x2 - x, z2 - z), 0.06, 0.04), WOOD);
        r.position.set((x + x2) / 2, (G(x, z) + G(x2, z2)) / 2 + h, (z + z2) / 2);
        r.rotation.y = -Math.atan2(z2 - z, x2 - x);
        r.castShadow = true;
        S.root.add(r);
      }
      S.wall((x + x2) / 2, (z + z2) / 2, Math.abs(x2 - x) / 2 + 0.14, Math.abs(z2 - z) / 2 + 0.14);
    }
  }
}
/** a hay cart: a box on two wheels, its shafts resting on the ground */
export function cart(S, x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  S.root.add(g);
  const box = (w, h, d, px, py, pz, col) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), paper(col));
    m.position.set(px, py, pz);
    m.castShadow = m.receiveShadow = true;
    g.add(m);
    return m;
  };
  box(1.4, 0.08, 0.8, 0, 0.48, 0, '#b98d5e');
  for (const s of [-1, 1]) box(1.4, 0.3, 0.06, 0, 0.66, s * 0.4, '#c9a878');
  box(1.1, 0.22, 0.62, 0, 0.7, 0, '#e8cf7a');
  for (const s of [-1, 1]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.08, 10), paper('#8a5a36'));
    w.rotation.x = Math.PI / 2;
    w.position.set(-0.15, 0.34, s * 0.48);
    w.castShadow = true;
    g.add(w);
    const shaft = box(0.9, 0.05, 0.05, 1.05, 0.28, s * 0.25, '#b98d5e');
    shaft.rotation.z = -0.45;
  }
  S.solid({ x, z, r: 0.75 });
}
