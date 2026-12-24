// The village's own pieces (2026-12-20, docs/islands/dorp-v2-plan.md): the neighbours' houses round the square, the clipped
// hedge with its arch round the park, the brook from the duck pond to the sea with its little footbridges, and the
// garden shed. Everything is cut from card like the rest of the game, and none of it stands on another island.
//
//   townhouse   a narrow house with its gable to the square, as in a Dutch village street: a stepped, a bell-shaped or a
//               plain pointed gable, a door, windows on two floors whose panes glow in the evening, a chimney. Solid.
//   hedge       a clipped hedge of beech, flat on top, along a line, with gaps where a way goes through. Solid.
//   arch        a white wooden arch over a gap in the hedge, roses on it.
//   footbridge  a few planks over the brook with a low rail each side; she walks over it (a floor of its own).
//   wade        the brook answers her feet: walking through it she splashes, softly, now and then.
//   shed        a little plank shed for a garden plot, a sloping roof, a door with a heart cut in it.
import { THREE, paper, card, slab, ribbon, edgeMat, whiteEdge, rng, lerp, inPoly, blob } from './kit.js';

export const box = (w, h, d, m) => {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  b.castShadow = b.receiveShadow = true;
  return b;
};
const rect = (cx, cy, w, h) => [
  [cx - w / 2, cy - h / 2],
  [cx + w / 2, cy - h / 2],
  [cx + w / 2, cy + h / 2],
  [cx - w / 2, cy + h / 2]
];

/** the outline of a house's front, from the ground up, for its gable's kind */
function frontOutline(w, h, kind) {
  const hw = w / 2;
  if (kind === 'step') {
    // three steps up each side, a little square top
    const s = hw / 3.4,
      r = 0.28;
    return [
      [-hw, 0],
      [hw, 0],
      [hw, h],
      [hw - s, h],
      [hw - s, h + r],
      [hw - 2 * s, h + r],
      [hw - 2 * s, h + 2 * r],
      [hw - 3 * s, h + 2 * r],
      [hw - 3 * s, h + 3 * r],
      [-hw + 3 * s, h + 3 * r],
      [-hw + 3 * s, h + 2 * r],
      [-hw + 2 * s, h + 2 * r],
      [-hw + 2 * s, h + r],
      [-hw + s, h + r],
      [-hw + s, h],
      [-hw, h]
    ];
  }
  if (kind === 'bell') {
    // a bell gable: curls in from each side up to a round top
    const pts = [
      [-hw, 0],
      [hw, 0],
      [hw, h]
    ];
    for (let i = 1; i <= 8; i++) {
      const t = i / 8,
        x = hw - t * (hw * 0.55),
        y = h + Math.sin(t * Math.PI * 0.5) * 0.45;
      pts.push([x, y]);
    }
    for (let i = 0; i <= 10; i++) {
      const a = (i / 10) * Math.PI;
      pts.push([Math.cos(a) * hw * 0.45, h + 0.45 + Math.sin(a) * 0.38]);
    }
    for (let i = 8; i >= 1; i--) {
      const t = i / 8,
        x = -hw + t * (hw * 0.55),
        y = h + Math.sin(t * Math.PI * 0.5) * 0.45;
      pts.push([x, y]);
    }
    pts.push([-hw, h]);
    return pts;
  }
  return [
    [-hw, 0],
    [hw, 0],
    [hw, h],
    [0, h + hw * 0.75],
    [-hw, h]
  ];
}

/** a neighbour's house, its front to the south (the camera), at (x, z) on ground y. o: { w, h, d, gable: 'step' | 'bell' |
 *  'point', wall, roof, door, trim, up: windows upstairs (0, 1 or 2), seed }. Gives back { x, z, w, d, g, doorAt, step } */
export function townhouse(S, x, y, z, o = {}) {
  const w = o.w || 2.3,
    h = o.h || 2.2,
    d = o.d || 1.7,
    T = 0.07,
    kind = o.gable || 'point',
    g = new THREE.Group(),
    yaw = o.yaw || 0,
    cs = Math.cos(yaw),
    sn = Math.sin(yaw),
    // a spot of the house's own (lx across its front, lz out of its front door) -> where that is on the set
    loc = (lx, lz) => [x + lx * cs + lz * sn, z - lx * sn + lz * cs];
  g.position.set(x, y, z);
  g.rotation.y = yaw;
  S.root.add(g);
  const wallM = paper(o.wall || '#e9c9a8', { side: THREE.DoubleSide }),
    roofM = paper(o.roof || '#b85c48'),
    trimM = paper(o.trim || '#f6efe2'),
    doorM = paper(o.door || '#5f86b0');
  // each house's panes glow by themselves in the evening (one material per house, so each can be lit on its own later)
  const pane = new THREE.MeshStandardMaterial({
    color: '#3b3a45',
    emissive: '#ffbf6e',
    emissiveIntensity: 0,
    roughness: 0.6
  });
  const front = frontOutline(w, h, kind);
  const top = Math.max(...front.map(p => p[1]));
  // where the door and the windows go: the door off the middle, a window beside it, and the floor above
  const doorX = w > 2.5 ? -w * 0.22 : w * 0.18,
    holes = [rect(doorX, 0.62, 0.52, 1.2)],
    wins = [],
    panes = [],
    shutters = [],
    casements = [];
  const downX = doorX < 0 ? w * 0.2 : -w * 0.22;
  wins.push([downX, 1.0, 0.5, 0.55]);
  if (w > 2.5) wins.push([w * 0.38 * Math.sign(downX) + 0.0001, 1.0, 0.36, 0.55]);
  const ups = o.up ?? (h > 1.9 ? 2 : 1),
    upY = Math.min(h + 0.25, 1.95);
  if (ups === 1) wins.push([0, upY, 0.46, 0.5]);
  if (ups === 2) for (const s of [-1, 1]) wins.push([s * w * 0.22, upY, 0.42, 0.5]);
  if (kind !== 'point' || w > 2.0) wins.push([0, top - 0.42, 0.26, 0.3]); // a little attic window up in the gable
  for (const [cx, cy, ww, hh] of wins) holes.push(rect(cx, cy, ww, hh));
  // a window somebody looks out of: shut it is like the others; its two halves, glass and bars, swing into the room, and
  // behind them is a bit of that room, with a curtain at each side
  const openWindow = (cx, cy, ww, hh, i) => {
    const room = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.9), pane);
    room.position.set(cx, cy, -0.36);
    room.userData.live = true;
    face.add(room);
    panes.push(room);
    for (const s of [-1, 1]) {
      const cloth = card(
        [
          [0, -hh / 2 - 0.1],
          [0, hh / 2 + 0.1],
          [-s * 0.17, hh / 2 + 0.1],
          [-s * 0.13, 0.08],
          [-s * 0.06, -0.08],
          [-s * 0.09, -hh / 2 - 0.1]
        ],
        0.015,
        paper('#c9b8e8', { side: THREE.DoubleSide })
      );
      cloth.position.set(cx + s * (ww / 2 + 0.05), cy, -0.28);
      face.add(cloth);
    }
    const leaves = [-1, 1].map(s => {
      const hinge = new THREE.Group(),
        glass = new THREE.Mesh(new THREE.PlaneGeometry(ww / 2, hh), pane);
      hinge.position.set(cx + (s * ww) / 2, cy, 0);
      hinge.userData.live = true;
      glass.position.set((-s * ww) / 4, 0, -T / 2 - 0.01);
      hinge.add(glass);
      for (const bar of [rect((-s * ww) / 4, 0, ww / 2, 0.04), rect(-s * (ww / 2 - 0.01), 0, 0.02, hh)]) {
        const b = card(bar, 0.015, trimM);
        b.position.z = T / 2 + 0.005;
        hinge.add(b);
      }
      face.add(hinge);
      return { hinge, s };
    });
    casements[i] = { leaves, open: 0, want: 0 };
  };
  const face = new THREE.Group();
  face.position.z = d / 2;
  g.add(face);
  face.add(
    card(
      front,
      T,
      wallM,
      edgeMat,
      holes.map(hl => hl.slice().reverse())
    )
  );
  wins.forEach(([cx, cy, ww, hh], i) => {
    const f = card(rect(cx, cy, ww + 0.12, hh + 0.12), 0.02, trimM, trimM, [rect(cx, cy, ww, hh).reverse()]);
    f.position.z = T / 2 + 0.005;
    face.add(f);
    if ((o.opens || []).includes(i)) return void openWindow(cx, cy, ww, hh, i);
    for (const bar of [rect(cx, cy, ww, 0.04), rect(cx, cy, 0.04, hh)]) {
      const b = card(bar, 0.015, trimM);
      b.position.z = T / 2 + 0.005;
      face.add(b);
    }
    const p = new THREE.Mesh(new THREE.PlaneGeometry(ww, hh), pane);
    p.position.set(cx, cy, -T / 2 - 0.01);
    p.userData.live = true;
    face.add(p);
    panes.push(p);
  });
  // shutters beside the windows below the attic, in the door's colour: folded back against the wall by day, shut at
  // night, and a tap on a window swings them (each on its hinge, so they stay themselves: live)
  const shutterM = paper(o.shutter || o.door || '#5f86b0', { side: THREE.DoubleSide });
  wins.forEach(([cx, cy, ww, hh], i) => {
    if (cy > h + 0.4) return;
    const pair = [];
    for (const sd of [-1, 1]) {
      const hinge = new THREE.Group();
      hinge.position.set(cx + (sd * (ww + 0.12)) / 2, cy, T / 2 + 0.03);
      hinge.userData.live = true;
      const leaf = card(rect((-sd * (ww / 2 + 0.06)) / 2, 0, ww / 2 + 0.06, hh + 0.1), 0.02, shutterM, edgeMat);
      // two little cut-outs, as shutters have
      for (const yy of [-hh * 0.22, hh * 0.22]) {
        const slot = card(rect((-sd * (ww / 2 + 0.06)) / 2, yy, 0.12, 0.04), 0.01, paper('#4b3d3d'));
        slot.position.z = 0.015;
        leaf.add(slot);
      }
      hinge.add(leaf);
      face.add(hinge);
      pair.push({ hinge, sd });
    }
    shutters[i] = { pair, open: 1, want: 1, wait: 0 };
  });
  // the door: a card in the doorway, a round top light over it, a knob, a step
  // (on a hinge at its left edge, so it can open a little: live)
  const door = new THREE.Group();
  door.position.set(doorX - 0.25, 0, -0.005);
  door.userData.live = true;
  door.add(card(rect(0.25, 0.62, 0.5, 1.18), 0.04, doorM, edgeMat));
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), paper('#e2b04a'));
  knob.position.set(0.41, 0.62, 0.04);
  door.add(knob);
  face.add(door);
  face.add(
    slab(
      [
        [doorX - 0.38, 0],
        [doorX + 0.38, 0],
        [doorX + 0.38, 0.26],
        [doorX - 0.38, 0.26]
      ],
      0.07,
      0.07,
      paper('#d9c6a2'),
      edgeMat
    )
  );
  // a band of trim along the eaves line, as the old houses have
  {
    const band = card(rect(0, h - 0.03, w + 0.06, 0.07), 0.03, trimM);
    band.position.z = T / 2;
    face.add(band);
  }
  // the back and the sides, and the roof: two sheets over a ridge from front to back
  const back = card(front, T, wallM, edgeMat);
  back.position.z = -d / 2;
  g.add(back);
  for (const s of [-1, 1]) {
    const side = card(rect(0, h / 2, d, h), T, wallM, edgeMat);
    side.position.x = (s * w) / 2;
    side.rotation.y = (s * Math.PI) / 2;
    g.add(side);
  }
  const rise = kind === 'point' ? (w / 2) * 0.75 : top - h - 0.12,
    slope = Math.hypot(w / 2 + 0.12, rise + 0.08);
  for (const s of [-1, 1]) {
    const r = box(slope, 0.07, d - 0.02, [edgeMat, edgeMat, roofM, roofM, edgeMat, edgeMat]);
    r.position.set(s * (w / 4 + 0.02), h + rise / 2 + 0.02, -0.02);
    r.rotation.z = -s * Math.atan2(rise + 0.08, w / 2 + 0.12);
    g.add(r);
  }
  const chim = box(0.26, 0.55, 0.26, paper('#b9675a'));
  chim.position.set(w * 0.25 * (o.seed % 2 ? 1 : -1), h + rise * 0.6 + 0.2, -d * 0.2);
  g.add(chim);
  // (a house turned on its spot is a row of round solids along its width: a wall is square to the map)
  if (!yaw) S.wall(x, z, w / 2 + 0.1, d / 2 + 0.1);
  else {
    const r = d / 2 + 0.06,
      n = Math.max(2, Math.ceil(w / (r * 1.1)));
    for (let i = 0; i < n; i++) {
      const [qx, qz] = loc(-w / 2 + r - 0.06 + ((w - 2 * r + 0.12) * i) / (n - 1), 0);
      S.solid({ x: qx, z: qz, r });
    }
  }
  const [dx, dz] = S.at(loc(doorX, d / 2 + 0.45));
  let doorOpen = 0,
    doorWant = 0,
    doorShut = 0;
  return {
    x,
    z,
    w,
    h,
    d,
    g,
    face,
    door,
    doorAt: [dx, dz],
    chimney: [
      loc(chim.position.x, chim.position.z)[0],
      y + chim.position.y + 0.3,
      loc(chim.position.x, chim.position.z)[1]
    ],
    yaw,
    loc,
    /** which way its front looks, on the map */
    out: [sn, cs],
    lit: 0,
    doorX,
    /** the windows, in the world: [x, y, z (the glass), w, h], and which have shutters */
    wins: wins.map(([cx, cy, ww, hh], i) => {
      const [qx, qz] = loc(cx, d / 2 - 0.12);
      return { at: [qx, y + cy, qz], w: ww, h: hh, i, shutters: !!shutters[i] };
    }),
    panes,
    /** the two halves of window i, if it is one that opens (o.opens), and how far open it is, 0 .. 1; openWindow(i, true/false) */
    leaves: i => (casements[i] ? casements[i].leaves.map(l => l.hinge) : []),
    opened: i => (casements[i] ? casements[i].open : 0),
    openWindow(i, v) {
      if (casements[i]) casements[i].want = v ? 1 : 0;
    },
    /** the door opens a crack for `secs` (a neighbour taking in a letter, the postman at the door) */
    openDoor(secs = 1.6, wide = 0.9) {
      if (doorWant === 0 && S.audible(dx, dz)) S.sfx.door(1);
      doorWant = wide;
      doorShut = secs;
    },
    /** window i's shutters swing shut and open again (a tap), or stay as they are: shut(i, true/false) */
    swing(i) {
      const sh = shutters[i];
      if (!sh) return false;
      sh.want = 0;
      sh.wait = 0.7;
      S.sfx.click && S.sfx.click();
      return true;
    },
    shut(i, v) {
      if (shutters[i]) shutters[i].want = v ? 0 : 1;
    },
    step({ dt, eve }) {
      const want = (eve > 0.45 ? 1 : 0) * 0.6 + this.lit;
      pane.emissiveIntensity = lerp(pane.emissiveIntensity, 0.06 + want, Math.min(1, dt * 2));
      if (doorShut > 0 && (doorShut -= dt) <= 0) {
        doorWant = 0;
        setTimeout(() => { if (S.audible(dx, dz)) S.sfx.door(0); }, 350);
      }
      doorOpen += (doorWant - doorOpen) * Math.min(1, dt * 5);
      door.rotation.y = -doorOpen * 1.2;
      for (const c of casements) {
        if (!c || c.open === c.want) continue;
        c.open = c.want > c.open ? Math.min(1, c.open + dt * 4) : Math.max(0, c.open - dt * 4);
        for (const { hinge, s } of c.leaves) hinge.rotation.y = -s * c.open * 1.72;
      }
      for (const sh of shutters) {
        if (!sh) continue;
        if (sh.wait > 0 && (sh.wait -= dt) <= 0) sh.want = 1;
        sh.open += (sh.want - sh.open) * Math.min(1, dt * 6);
        // open: folded back flat against the wall beside the window; shut: over the glass
        for (const { hinge, sd } of sh.pair) hinge.rotation.y = sd * sh.open * Math.PI * 0.94;
      }
    }
  };
}

/** a clipped hedge along a line of points [[x, z], ...] on ground y (a number or a function of x, z), with gaps
 *  [[x, z, half], ...] where nothing grows: flat-topped blocks of dark beech, each a little different. Solid */
export function hedge(S, line, y, gaps = [], seed = 1, high = 0.95) {
  // (2026-12-21, Oscar: "i dont really like the design of the green ... used as like a fence": it was a row of dark round
  // pillars. Now one clipped hedge that runs along its line in a single piece: a broad lower band and a narrower rounded
  // top of lighter leaf, a blossom here and there)
  const R = rng(seed),
    LOW = paper('#6f9652'),
    TOP = paper('#86ad62'),
    SIDE = paper('#5f8546'),
    BLOOM = [paper('#f8dde4'), paper('#fcf8f1'), paper('#f4a6c4')],
    at = typeof y === 'function' ? y : () => y,
    pts = [];
  for (let i = 0; i < line.length - 1; i++) {
    const [ax, az] = line[i],
      [bx, bz] = line[i + 1],
      L = Math.hypot(bx - ax, bz - az),
      n = Math.max(1, Math.round(L / 0.42));
    for (let k = 0; k < n; k++) pts.push([ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n]);
  }
  pts.push(line[line.length - 1]);
  const open = ([x, z]) => gaps.some(([gx, gz, half]) => Math.hypot(x - gx, z - gz) < half);
  // the stretches between the gaps, each one piece
  const runs = [];
  let run = [];
  for (const p of pts) {
    if (open(p)) {
      if (run.length) runs.push(run);
      run = [];
    } else run.push(p);
  }
  if (run.length) runs.push(run);
  runs.forEach((r, n) => {
    if (r.length < 2) r = [r[0], [r[0][0] + 0.3, r[0][1]]];
    // (every third point carries the line: it bends, it does not wobble)
    const spine = r.filter((_, i) => i % 3 === 0 || i === r.length - 1),
      g0 = at(...r[Math.floor(r.length / 2)]),
      low = high * 0.72;
    S.root.add(slab(ribbon(spine, 0.62, seed * 31 + n, 0.05), g0 + low, low, LOW, SIDE));
    S.root.add(slab(ribbon(spine, 0.4, seed * 37 + n, 0.07), g0 + high, high - low + 0.02, TOP, LOW));
    // blossoms lying on its top, a few
    r.forEach(([x, z], i) => {
      if ((i + n) % 4 !== 1) return;
      const b = new THREE.Mesh(new THREE.CircleGeometry(0.05 + R() * 0.02, 7), BLOOM[(i + n) % 3]);
      b.rotation.x = -Math.PI / 2;
      b.position.set(x + (R() - 0.5) * 0.16, g0 + high + 0.008, z + (R() - 0.5) * 0.16);
      S.root.add(b);
    });
  });
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i],
      [bx, bz] = pts[i + 1];
    if (open(pts[i]) || open(pts[i + 1])) continue;
    S.wall((ax + bx) / 2, (az + bz) / 2, Math.abs(bx - ax) / 2 + 0.28, Math.abs(bz - az) / 2 + 0.28);
  }
}

/** a low picket fence along a line of points [[x, z], ...] on ground y: cream pickets cut from card, each with a round
 *  top and its own small lean, two rails behind them and a stouter post every so often. Solid. (Oscar, 2026-12-21, of the
 *  hedge along her shelf: "i also really dont like the design of the sort of bushes, or the plant thingy that serves as a
 *  sort of fence") */
export function picket(S, line, y, high = 0.42, seed = 1) {
  const R = rng(seed),
    WOOD = [paper('#f6efe2'), paper('#efe6d4')],
    RAIL = paper('#d9ccb2'),
    w = 0.085,
    pale = (h, wd) => {
      const pts = [
        [-wd / 2, 0],
        [wd / 2, 0]
      ];
      for (let i = 0; i <= 8; i++) {
        const a = (i / 8) * Math.PI;
        pts.push([(Math.cos(a) * wd) / 2, h - wd / 2 + (Math.sin(a) * wd) / 2]);
      }
      return pts;
    };
  for (let i = 0; i < line.length - 1; i++) {
    const [ax, az] = line[i],
      [bx, bz] = line[i + 1],
      L = Math.hypot(bx - ax, bz - az),
      yaw = -Math.atan2(bz - az, bx - ax),
      n = Math.max(1, Math.round(L / 0.17));
    for (const h of [0.3, 0.7]) {
      const r = box(L + 0.04, 0.035, 0.025, RAIL);
      r.position.set((ax + bx) / 2 + ((bz - az) / L) * 0.03, y + high * h, (az + bz) / 2 - ((bx - ax) / L) * 0.03);
      r.rotation.y = yaw;
      S.root.add(r);
    }
    for (let k = i ? 1 : 0; k <= n; k++) {
      const t = k / n,
        post = k === n || (!i && !k),
        p = card(
          pale(high * (post ? 1.2 : 0.94 + R() * 0.1), post ? w * 1.4 : w),
          post ? 0.07 : 0.025,
          WOOD[k % 2],
          whiteEdge
        );
      p.position.set(ax + (bx - ax) * t, y, az + (bz - az) * t);
      p.rotation.y = yaw;
      p.rotation.z = post ? 0 : (R() - 0.5) * 0.08;
      S.root.add(p);
    }
    for (let k = 0; k < Math.ceil(L / 0.3); k++) {
      const t = (k + 0.5) / Math.ceil(L / 0.3);
      S.wall(ax + (bx - ax) * t, az + (bz - az) * t, 0.18, 0.18);
    }
  }
}

/** a white wooden arch over a way, its posts at a and b ([x, z]), on ground y, roses climbing it */
export function arch(S, a, b, y) {
  const g = new THREE.Group(),
    [ax, az] = a,
    [bx, bz] = b,
    span = Math.hypot(bx - ax, bz - az),
    wood = paper('#f6efe2'),
    H = 1.45;
  g.position.set((ax + bx) / 2, y, (az + bz) / 2);
  g.rotation.y = -Math.atan2(bz - az, bx - ax);
  S.root.add(g);
  for (const s of [-1, 1]) {
    for (const t of [-0.07, 0.07]) {
      const p = box(0.07, H, 0.07, wood);
      p.position.set((s * span) / 2, H / 2, t);
      g.add(p);
    }
    S.solid({ x: ax + (bx - ax) * (s < 0 ? 0 : 1), z: az + (bz - az) * (s < 0 ? 0 : 1), r: 0.12 });
  }
  // the round top: a half ring of card, upright across the way
  const ring = [],
    r0 = span / 2,
    r1 = span / 2 + 0.12;
  for (let i = 0; i <= 16; i++) ring.push([Math.cos((i / 16) * Math.PI) * r1, Math.sin((i / 16) * Math.PI) * r1]);
  for (let i = 16; i >= 0; i--) ring.push([Math.cos((i / 16) * Math.PI) * r0, Math.sin((i / 16) * Math.PI) * r0]);
  for (const t of [-0.07, 0.07]) {
    const c = card(ring, 0.04, wood, whiteEdge);
    c.position.set(0, H, t);
    g.add(c);
  }
  // roses: little rounds of pink and red card, and leaves, along the posts and over the top
  const R = rng(931),
    leaf = paper('#5d8a4a');
  for (let i = 0; i < 22; i++) {
    const u = i / 21,
      a = u * Math.PI,
      onTop = u > 0.18 && u < 0.82;
    const px = onTop ? Math.cos(a) * (r0 + 0.06) : (u < 0.5 ? 1 : -1) * (r0 + 0.04),
      py = onTop ? H + Math.sin(a) * (r0 + 0.06) : 0.35 + R() * (H - 0.2);
    const f = new THREE.Mesh(
      new THREE.CircleGeometry(0.06 + R() * 0.03, 9),
      i % 3 ? paper(['#e98f8f', '#f4a6c4', '#d9706c'][i % 3]) : leaf
    );
    f.position.set(px + (R() - 0.5) * 0.06, py, 0.1 + R() * 0.02);
    g.add(f);
  }
  return g;
}

/** a footbridge over the brook: planks from a to b ([x, z]) `wide` across, on ground y, a low rail each side. She walks
 *  over it (S.floor, so register it before the ground it lies on) */
export function footbridge(S, a, b, y, wide = 1.1) {
  const [ax, az] = a,
    [bx, bz] = b,
    L = Math.hypot(bx - ax, bz - az),
    ux = (bx - ax) / L,
    uz = (bz - az) / L,
    nx = -uz,
    nz = ux,
    top = y + 0.07,
    planks = [paper('#b88a5a'), paper('#a97c4f')],
    rail = paper('#8d6a48'),
    n = Math.round(L / 0.24);
  for (let i = 0; i < n; i++) {
    const t0 = (i / n) * L + 0.01,
      t1 = ((i + 1) / n) * L - 0.01,
      w = wide / 2;
    const pts = [
      [ax + ux * t0 - nx * w, az + uz * t0 - nz * w],
      [ax + ux * t1 - nx * w, az + uz * t1 - nz * w],
      [ax + ux * t1 + nx * w, az + uz * t1 + nz * w],
      [ax + ux * t0 + nx * w, az + uz * t0 + nz * w]
    ];
    S.root.add(slab(pts, top, 0.07, planks[i % 2], edgeMat));
  }
  for (const s of [-1, 1]) {
    const ox = nx * s * (wide / 2 - 0.04),
      oz = nz * s * (wide / 2 - 0.04);
    for (const t of [0.1, L / 2, L - 0.1]) {
      const p = box(0.06, 0.42, 0.06, rail);
      p.position.set(ax + ux * t + ox, top + 0.21, az + uz * t + oz);
      S.root.add(p);
    }
    const r = box(L, 0.05, 0.05, rail);
    r.position.set((ax + bx) / 2 + ox, top + 0.4, (az + bz) / 2 + oz);
    r.rotation.y = -Math.atan2(uz, ux);
    S.root.add(r);
    // the rails are solid: she crosses along the planks
    for (let t = 0.2; t < L; t += 0.35) S.solid({ x: ax + ux * t + ox * 1.02, z: az + uz * t + oz * 1.02, r: 0.05 });
  }
  const deck = [
    [ax - nx * (wide / 2), az - nz * (wide / 2)],
    [bx - nx * (wide / 2), bz - nz * (wide / 2)],
    [bx + nx * (wide / 2), bz + nz * (wide / 2)],
    [ax + nx * (wide / 2), az + nz * (wide / 2)]
  ];
  S.floor(top, deck);
  return deck;
}

/** a long footbridge in a low arch, on posts: the same planks and rails as footbridge(), bent up `rise` in the middle;
 *  she walks up and over it (the floor is a slope). Oscar, 2026-12-21: "the bridge is flat. curved would be nicer." */
export function archbridge(S, a, b, y, wide = 1.3, rise = 0.55) {
  const [ax, az] = a,
    [bx, bz] = b,
    L = Math.hypot(bx - ax, bz - az),
    ux = (bx - ax) / L,
    uz = (bz - az) / L,
    nx = -uz,
    nz = ux,
    top = y + 0.07,
    up = t => top + rise * Math.sin((Math.PI * Math.max(0, Math.min(L, t))) / L),
    planks = [paper('#b88a5a'), paper('#a97c4f')],
    rail = paper('#8d6a48'),
    n = Math.round(L / 0.24),
    w = wide / 2;
  for (let i = 0; i < n; i++) {
    const t0 = (i / n) * L + 0.01,
      t1 = ((i + 1) / n) * L - 0.01;
    const pts = [
      [ax + ux * t0 - nx * w, az + uz * t0 - nz * w],
      [ax + ux * t1 - nx * w, az + uz * t1 - nz * w],
      [ax + ux * t1 + nx * w, az + uz * t1 + nz * w],
      [ax + ux * t0 + nx * w, az + uz * t0 + nz * w]
    ];
    S.root.add(slab(pts, up((t0 + t1) / 2), 0.09, planks[i % 2], edgeMat));
  }
  const K = 6;
  for (const s of [-1, 1]) {
    const ox = nx * s * (w - 0.04),
      oz = nz * s * (w - 0.04);
    for (let k = 0; k <= K; k++) {
      const t = 0.1 + ((L - 0.2) * k) / K,
        h = up(t);
      // the rail's post; and between the ends a leg down into the water under it
      const post = box(0.06, 0.42, 0.06, rail);
      post.position.set(ax + ux * t + ox, h + 0.21, az + uz * t + oz);
      S.root.add(post);
      if (k > 0 && k < K) {
        const leg = box(0.11, h - y + 1.0, 0.11, rail);
        leg.position.set(ax + ux * t + ox, (h + y - 1.0) / 2, az + uz * t + oz);
        S.root.add(leg);
      }
      if (k < K) {
        const t2 = 0.1 + ((L - 0.2) * (k + 1)) / K,
          h2 = up(t2),
          len = Math.hypot(t2 - t, h2 - h);
        const r = box(len + 0.04, 0.05, 0.05, rail);
        r.position.set(ax + ux * ((t + t2) / 2) + ox, (h + h2) / 2 + 0.4, az + uz * ((t + t2) / 2) + oz);
        r.rotation.order = 'YZX';
        r.rotation.y = -Math.atan2(uz, ux);
        r.rotation.z = Math.atan2(h2 - h, t2 - t);
        S.root.add(r);
      }
    }
    for (let t = 0.2; t < L; t += 0.35) S.solid({ x: ax + ux * t + ox * 1.02, z: az + uz * t + oz * 1.02, r: 0.05 });
  }
  const deck = [
    [ax - nx * w, az - nz * w],
    [bx - nx * w, bz - nz * w],
    [bx + nx * w, bz + nz * w],
    [ax + nx * w, az + nz * w]
  ];
  const f = S.floor(top, deck),
    wx0 = f.pts[0][0] - deck[0][0],
    wz0 = f.pts[0][1] - deck[0][1];
  f.fn = (wx, wz) => up((wx - wx0 - ax) * ux + (wz - wz0 - az) * uz);
  return deck;
}

/** the brook answers her feet: in it (pts, the water's outline) and walking, a soft splash and a few drops now and then */
export function wade(S, pts) {
  let last = null,
    wait = 0;
  return {
    step({ dt }) {
      const g = S.girl,
        [lx, lz] = S.at([0, 0]),
        x = g.x - lx,
        z = g.z - lz;
      wait -= dt;
      const inIt = inPoly(pts, x, z) && Math.abs(g.y - (S.heightAt(g.x, g.z) ?? g.y)) < 0.05,
        moved = last ? Math.hypot(g.x - last[0], g.z - last[1]) : 0;
      last = [g.x, g.z];
      if (inIt && moved > dt * 0.6 && wait <= 0) {
        wait = 0.32 + Math.random() * 0.15;
        S.confetti(g.x, g.y + 0.08, g.z, ['#bfe3ec', '#e6f6f9', '#9fd0dc'], 6, S.circleGeo, 1.2);
        if (Math.random() < 0.6) S.sfx.splash && S.sfx.splash(0.35);
      }
    }
  };
}

/** a little plank shed at (x, z) on ground y, its door to the south: a pitched roof of two boards, a door that swings
 *  open on the gardener's tools (g.peek() opens it for a moment, g.step(dt) moves it) */
export function shed(S, x, y, z, col = '#c8a070') {
  const g = new THREE.Group(),
    w = 1.5,
    d = 1.2,
    h = 1.15,
    rise = 0.5,
    wallM = paper(col, { side: THREE.DoubleSide }),
    roofM = paper('#b5654a', { side: THREE.DoubleSide }),
    dark = paper('#5a4634');
  g.position.set(x, y, z);
  S.root.add(g);
  // (2026-12-21, Oscar: "the barn ... looks weird, its roof i mean": it was one flat board lying askew. Now a gable)
  const gable = [
    [-w / 2, 0],
    [w / 2, 0],
    [w / 2, h],
    [0, h + rise],
    [-w / 2, h]
  ];
  // (wide double doors: through one narrow door the sprinkler was half hidden, Oscar, 2026-12-21)
  const DX = 0,
    DW = 0.94,
    DH = 0.96;
  const doorHole = rect(DX, DH / 2 + 0.02, DW, DH);
  const f = card(gable, 0.05, wallM, edgeMat, [doorHole.slice().reverse()]);
  f.position.z = d / 2;
  g.add(f);
  // the planks: thin darker lines down the front, not across the door
  for (let i = -3; i <= 3; i++) {
    if (Math.abs(i * 0.2 - DX) < DW / 2 + 0.03) continue;
    const l = card(rect(i * 0.2, h / 2, 0.015, h - 0.05), 0.01, paper('#9d7a52'));
    l.position.z = d / 2 + 0.03;
    g.add(l);
  }
  // inside, seen when the door stands open: the dark of the shed, a rake, a spade and a flowerpot. (A real little room, with
  // sides and a floor: its back stood right behind the doorway, and cut the sprinkler in half. Oscar, 2026-12-22)
  const ROOM = 0.6,
    RW = DW + 0.3,
    RH = h - 0.03;
  const inside = card(rect(DX, RH / 2 + 0.02, RW, RH), 0.02, dark);
  inside.position.z = d / 2 - ROOM;
  g.add(inside);
  for (const s of [-1, 1]) {
    const side = box(0.02, RH, ROOM - 0.04, dark);
    side.position.set(DX + (s * RW) / 2, RH / 2 + 0.02, d / 2 - ROOM / 2 - 0.02);
    g.add(side);
  }
  const boards = box(RW, 0.02, ROOM - 0.04, dark);
  boards.position.set(DX, 0.04, d / 2 - ROOM / 2 - 0.02);
  g.add(boards);
  const tool = (px, hh, head, hw) => {
    const st = box(0.03, hh, 0.03, paper('#c79a66'));
    st.position.set(px, hh / 2 + 0.04, d / 2 - 0.15);
    st.rotation.z = (px - DX) * 0.5;
    g.add(st);
    const hd = box(hw, 0.09, 0.03, paper(head));
    hd.position.set(px - Math.sin(st.rotation.z) * hh * 0.5, hh + 0.04, d / 2 - 0.15);
    g.add(hd);
  };
  tool(DX - 0.38, 0.72, '#8d8f96', 0.17);
  tool(DX - 0.27, 0.62, '#a8aab0', 0.1);
  const pot = box(0.12, 0.11, 0.1, paper('#d9825a'));
  pot.position.set(DX + 0.37, 0.08, d / 2 - 0.12);
  g.add(pot);
  // the two doors, each hung on its own side
  const hinges = [-1, 1].map(s => {
    const hinge = new THREE.Group();
    hinge.position.set(DX + (s * DW) / 2, 0, d / 2 + 0.03);
    hinge.userData.live = true;
    g.add(hinge);
    hinge.add(card(rect((-s * DW) / 4, DH / 2 + 0.02, DW / 2 - 0.012, DH - 0.02), 0.03, paper('#8fa86a'), edgeMat));
    const knob = box(0.04, 0.04, 0.03, paper('#f2c65c'));
    knob.position.set(-s * (DW / 2 - 0.07), DH * 0.5, 0.03);
    hinge.add(knob);
    return hinge;
  });
  const back = card(gable, 0.05, wallM, edgeMat);
  back.position.z = -d / 2;
  g.add(back);
  for (const s of [-1, 1]) {
    const side = card(rect(0, h / 2, d, h), 0.05, wallM, edgeMat);
    side.position.x = (s * w) / 2;
    side.rotation.y = (s * Math.PI) / 2;
    g.add(side);
  }
  // the roof: two boards meeting at the ridge, a hand's width over the walls all round
  const slope = Math.atan2(rise, w / 2),
    len = Math.hypot(w / 2, rise) + 0.2;
  for (const s of [-1, 1]) {
    const r = box(len, 0.06, d + 0.3, roofM);
    r.position.set((s * (w / 2 + 0.1)) / 2, h + rise / 2 + 0.03, 0);
    r.rotation.z = -s * slope;
    g.add(r);
  }
  S.wall(x, z, w / 2 + 0.08, d / 2 + 0.08);
  let open = 0,
    hold = 0;
  /** the door swings open for a moment */
  g.isOpen = () => hold > 0;
  g.peek = (secs = 3.2) => {
    if (hold <= 0) S.sfx.creak ? S.sfx.creak() : S.sfx.click && S.sfx.click();
    hold = secs;
  };
  g.step = dt => {
    hold = Math.max(0, hold - dt);
    open += ((hold > 0 ? 1 : 0) - open) * Math.min(1, dt * 5);
    // (right round, flat against the planks: half open it stuck out where she stands, and she walked through it)
    hinges.forEach((hinge, i) => (hinge.rotation.y = (i ? 1 : -1) * open * 3.05));
  };
  return g;
}
