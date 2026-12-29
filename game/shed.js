// The shed at the back of the meadow's pasture, where its animals sleep (docs/islands/wei.md).
//   the doors    two wide leaves. A tap on the shed: she walks up to it and they swing open towards us, a tap and they shut
//   inside       a thick bed of loose hay, cut like the heap in the pasture but lying still, a lantern on its beam, and on two bales a heap of hay with three pairs of ears
//                sticking out: three kittens. Each tap one more looks out; when all three do they mew, and dive back in
import { THREE, rng, paper, slab, card, edgeMat } from './kit.js';
import { gabled } from './farmstead.js';
import { KITTENS } from './shedcards.js';
import { dressShed } from './barndress.js';

// half its width, its depth, and the way in: how wide, how high
const HALF = 1.9,
  DEEP = 2.5,
  WAY = 2.8,
  HIGH = 1.9,
  // how far a leaf swings
  WIDE = 1.92;
export const SHED_HALF = HALF;
const ease = k => k * k * (3 - 2 * k);

/** x, z: the middle of its front, y: the ground there (the set's measure) */
export function shed(S, x, y, z) {
  const { girl, sfx } = S,
    [wx, wz] = S.at([x, z]),
    GABLE = [
      [-HALF, 0],
      [-HALF, 2.0],
      [0, 3.15],
      [HALF, 2.0],
      [HALF, 0]
    ],
    g = gabled(
      S,
      x,
      y,
      z - DEEP / 2,
      GABLE,
      DEEP,
      '#c4634c',
      '#8d4636',
      [WAY, HIGH]
    ),
    front = DEEP / 2,
    box = (w, h, d, px, py, pz, col, to = g) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), col.isMaterial ? col : paper(col));
      m.position.set(px, py, pz);
      m.castShadow = m.receiveShadow = true;
      to.add(m);
      return m;
    };
  dressShed(g, GABLE, DEEP, WAY, HIGH);
  // the walls: the back, the sides, a cheek each side of the way in, and the shut doors
  S.wall(x, z - DEEP, HALF + 0.1, 0.1);
  for (const s of [-1, 1]) {
    S.wall(x + s * HALF, z - DEEP / 2, 0.12, DEEP / 2 + 0.1);
    S.wall(x + s * (HALF + WAY / 2) * 0.5, z, (HALF - WAY / 2) / 2, 0.1);
  }
  const shutWall = S.wall(x, z, WAY / 2, 0.1),
    // (while they sleep there is no room for her among them: she stays on the doorstep)
    full = S.wall(x, z + 0.05, 0, 0);
  // a white frame round the way in
  box(WAY + 0.28, 0.12, 0.05, 0, HIGH + 0.05, front + 0.095, '#f4ecdc');
  for (const s of [-1, 1]) box(0.12, HIGH, 0.05, s * (WAY / 2 + 0.06), HIGH / 2, front + 0.095, '#f4ecdc');
  // the little window up in the gable: at night there is light behind it
  const glow = new THREE.MeshStandardMaterial({
    color: '#f6e3b4',
    emissive: '#ffb95e',
    emissiveIntensity: 0,
    roughness: 0.9
  });
  box(0.52, 0.42, 0.04, 0, 2.42, front + 0.095, '#f4ecdc');
  box(0.4, 0.3, 0.03, 0, 2.42, front + 0.115, glow);
  box(0.04, 0.3, 0.03, 0, 2.42, front + 0.125, '#f4ecdc');
  box(0.4, 0.04, 0.03, 0, 2.42, front + 0.125, '#f4ecdc');

  /* ---------------- inside ---------------- */
  // planks on the walls, straw on the floor
  const PLANKS = ['#b98d5e', '#ad8153', '#c39868'];
  for (let i = 0; i < 9; i++)
    box(
      (HALF * 2 - 0.1) / 9 - 0.015,
      2.0,
      0.03,
      (i - 4) * ((HALF * 2 - 0.1) / 9),
      1.0,
      -DEEP / 2 + 0.06,
      PLANKS[(i * 2) % 3]
    );
  for (const s of [-1, 1]) box(0.03, 1.95, DEEP - 0.1, s * (HALF - 0.06), 0.98, 0, PLANKS[1]);
  const straw = slab(
    [
      [-HALF + 0.08, -DEEP / 2 + 0.05],
      [HALF - 0.08, -DEEP / 2 + 0.05],
      [HALF - 0.08, DEEP / 2],
      [WAY / 2 - 0.1, DEEP / 2 + 0.12],
      [0.7, DEEP / 2 + 0.2],
      [0.1, DEEP / 2 + 0.08],
      [-0.6, DEEP / 2 + 0.18],
      [-WAY / 2 + 0.1, DEEP / 2 + 0.1],
      [-HALF + 0.08, DEEP / 2]
    ],
    0.02,
    0.03,
    paper('#dcc47c'),
    paper('#c9ae64')
  );
  g.add(straw);
  // the hay: loose straws in heaps, and between them low ridges cut from card, one behind the other, so who lies there lies
  // in it and not on the floor. [x, z] from the middle of the front, half its width, its height
  const HAYCOLS = ['#e8cf7a', '#d9b95e', '#f0dc94', '#c9a44e'],
    R = rng(2612),
    bed = new THREE.Group();
  // (she walks through it)
  bed.userData.walkIn = true;
  bed.position.set(x, y, z);
  S.root.add(bed);
  const RIDGES = [
      [0.0, -1.62, 1.75, 0.42, 0],
      [-0.95, -0.98, 0.85, 0.34, 3],
      [0.95, -0.98, 0.85, 0.34, 0],
      [-1.2, -0.62, 0.6, 0.3, 1],
      [1.2, -0.57, 0.6, 0.3, 1],
      [-0.75, -0.2, 0.95, 0.17, 0],
      [0.8, -0.16, 0.95, 0.17, 0],
      [0.0, 0.02, 0.8, 0.11, 2]
    ],
    HEAPS = [
      [0, -1.5, 1.6, 0.4, 0.42, 90],
      [-1.15, -0.8, 0.65, 0.35, 0.26, 70],
      [1.15, -0.75, 0.65, 0.35, 0.26, 70],
      [0, -0.75, 0.6, 0.4, 0.1, 40],
      [-0.85, -0.12, 0.85, 0.24, 0.12, 60],
      [0.85, -0.1, 0.85, 0.24, 0.12, 60],
      [0, 0.0, 1.2, 0.18, 0.04, 40]
    ];
  for (const [rx, rz, half, h, c] of RIDGES) {
    const pts = [[-half, 0]],
      n = Math.round(half * 30);
    for (let i = 0; i <= n; i++) {
      const u = (i / n) * 2 - 1,
        top = h * Math.sqrt(Math.max(0, 1 - u * u)) * (0.86 + 0.14 * Math.sin(i * 0.9));
      pts.push([u * half + (R() - 0.5) * 0.05, Math.max(0.02, top + (i % 2 ? 0.035 : -0.02) * (0.5 + R()))]);
    }
    pts.push([half, 0]);
    const m = card(pts, 0.02, paper(HAYCOLS[c]), paper(HAYCOLS[c]));
    m.position.set(rx, 0.03, rz);
    m.receiveShadow = true;
    bed.add(m);
  }
  {
    const geo = card(
        [
          [-0.1, -0.011],
          [0.09, -0.012],
          [0.105, 0],
          [0.09, 0.012],
          [-0.1, 0.011]
        ],
        0.006,
        paper(HAYCOLS[0])
      ).geometry,
      all = HEAPS.flatMap(([hx, hz, rx, rz, h, n]) =>
        Array.from({ length: n }, () => {
          const a = R() * 6.283,
            q = Math.sqrt(R());
          return [
            hx + Math.cos(a) * q * rx,
            0.04 + h * (1 - q * q) * (0.5 + 0.5 * R()),
            hz + Math.sin(a) * q * rz,
            -Math.PI / 2 + (R() - 0.35) * 1.3,
            (R() - 0.5) * 0.4,
            R() * 6.283,
            1.5 + R() * 0.8
          ];
        })
      ),
      o = new THREE.Object3D();
    HAYCOLS.forEach((c, k) => {
      const mine = all.filter((_, i) => i % 4 === k),
        m = paper(c),
        im = new THREE.InstancedMesh(geo, [m, m], mine.length);
      mine.forEach(([a, b, d, rx, ry, rz, sc], i) => {
        o.position.set(a, b, d);
        o.rotation.set(rx, ry, rz);
        o.scale.setScalar(sc);
        o.updateMatrix();
        im.setMatrixAt(i, o.matrix);
      });
      im.userData.live = true; // (not glued with the set's still paper)
      im.receiveShadow = true;
      im.frustumCulled = false;
      bed.add(im);
    });
  }
  // two bales in the back corner, with the kittens' hay on them
  const BALES = [-1.02, -DEEP / 2 + 0.42];
  box(1.24, 0.42, 0.6, BALES[0], 0.23, BALES[1], '#d9b95e');
  for (const dx of [-0.36, 0.36]) box(0.05, 0.43, 0.615, BALES[0] + dx, 0.23, BALES[1], '#b85c45');
  // the lantern, on its cord from the beam across
  box(HALF * 2 - 0.1, 0.1, 0.1, 0, 1.98, 0.35, '#8a5a36');
  const lamp = new THREE.Group();
  lamp.position.set(0.1, 1.94, 0.35);
  g.add(lamp);
  box(0.02, 0.3, 0.02, 0, -0.15, 0, '#4b4450', lamp);
  box(0.24, 0.05, 0.24, 0, -0.31, 0, '#4b4450', lamp);
  box(0.17, 0.22, 0.17, 0, -0.44, 0, glow, lamp);
  box(0.21, 0.04, 0.21, 0, -0.57, 0, '#4b4450', lamp);
  const light = S.lamp(12, '#ffb866', 5, 1.3);
  // (a step before the way in: from its lantern's own spot it lit only the backs of who lies in front)
  light.position.set(x + 0.1, y + 1.5, z + 0.75);

  /* ---------------- the doors ---------------- */
  const leaves = [-1, 1].map(s => {
    const pivot = new THREE.Group(),
      w = WAY / 2 - 0.01;
    pivot.position.set(x + (s * WAY) / 2, y, z + 0.09);
    S.root.add(pivot);
    box(w, HIGH - 0.04, 0.05, (-s * w) / 2, HIGH / 2, 0, '#7a4f34', pivot);
    // (a white frame and cross on both its faces: open, we see its back)
    for (const f of [-1, 1]) {
      const pz = f * 0.035,
        H = HIGH - 0.04;
      for (const px of [0.05, w - 0.05]) box(0.09, H, 0.02, -s * px, HIGH / 2, pz, '#f4ecdc', pivot);
      for (const py of [0.07, HIGH - 0.07]) box(w, 0.09, 0.02, (-s * w) / 2, py, pz, '#f4ecdc', pivot);
      for (const d of [-1, 1])
        box(Math.hypot(w, H) - 0.14, 0.08, 0.02, (-s * w) / 2, HIGH / 2, pz, '#f4ecdc', pivot).rotation.z =
          d * Math.atan2(H, w);
    }
    S.glue(pivot);
    pivot.userData.live = true;
    return { pivot, s };
  });
  let k = 0,
    // (while the animals walk in or out it stays open)
    busy = () => false,
    // (nor may she shut it while there is a storm to shelter from: shednight.js)
    kept = () => false,
    crowd = false,
    warm = 0,
    open = false,
    visits = 0;
  const wallAt = [shutWall[2], shutWall[3]];
  const set = to => {
    if (open === to) return;
    open = to;
    if (S.audible(wx, wz, 9)) {
      sfx.door(to);
      sfx.hinge?.();
    }
  };
  const inside = f => f && f.g.visible && !f.away && Math.abs(f.x - wx) < HALF && f.z < wz + 0.25 && f.z > wz - DEEP;
  // (from a step outside the leaves' swing)
  const tap = () => {
    if (S.playing()) return;
    S.walkThen(
      wx,
      wz + 1.95,
      () => {
        girl.view = 'back';
        // (nobody is shut in)
        if (open && (busy() || kept())) return void sfx.hinge?.();
        if (open && (inside(girl) || inside(S.uni))) return void sfx.hinge?.();
        set(!open);
        if (open) visits++;
      },
      0.5
    );
  };
  // what takes the tap: the doors, and the front over them
  const face = new THREE.Mesh(
    new THREE.BoxGeometry(HALF * 2, 1.1, 0.1),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  face.position.set(x, y + HIGH + 0.55, z + 0.08);
  S.root.add(face);
  S.tap(face, tap, 'schuur');
  for (const { pivot } of leaves) S.tap(pivot, tap);

  /* ---------------- the kittens ---------------- */
  const cats = S.figure('hooikatjes', KITTENS);
  [cats.x, cats.z] = [wx + BALES[0], wz - DEEP / 2 + BALES[1] + 0.1];
  cats.floatY = cats.y = y + 0.42;
  let out = 0,
    rest = 0,
    asleep = false;
  const hay = n =>
    S.confetti(cats.x, cats.y + 0.35, cats.z + 0.1, ['#e8cf7a', '#d3b457', '#f0dc94'], n, undefined, 1.6);
  cats.onTap = () => {
    if (k < 0.9) return;
    cats.hopV = 1.2;
    if (asleep) return void sfx.purr?.();
    if (out >= 3) {
      out = 0;
      sfx.rustle();
      hay(16);
      return;
    }
    out++;
    rest = 7;
    hay(5);
    sfx.meow();
  };
  cats.act = () => cats.setFrame(asleep ? 4 : out);

  return {
    /** the middle of its front, in the world's measure */
    front: [wx, wz],
    deep: DEEP,
    open: () => k > 0.95,
    /** a tap in it while she cannot go in, asleep or in a storm: the doorstep to walk to ([x, z]), else null */
    doorstep: (px, pz) =>
      (full[2] || kept()) && Math.abs(px - wx) < HALF + 0.3 && pz < wz + 0.4 && pz > wz - DEEP - 0.5
        ? [wx, wz + 1.2]
        : null,
    keep: fn => (busy = fn),
    stays: fn => (kept = fn),
    inside,
    /** full of sleepers, or not */
    fill: on => (crowd = on),
    /** its lantern brighter, for a film that looks in (0 .. 1) */
    warm: v => (warm = v),
    cats,
    set,
    state: () => ({ open, k, out, asleep, visits }),
    step({ dt, eve }) {
      const to = open ? 1 : 0;
      if (k !== to) {
        k = to > k ? Math.min(1, k + dt / 0.9) : Math.max(0, k - dt / 0.9);
        for (const { pivot, s } of leaves) pivot.rotation.y = s * ease(k) * WIDE;
        [shutWall[2], shutWall[3]] = k > 0.6 ? [0, 0] : wallAt;
      }
      // (a film may bring her in among them: shednight.js)
      if (!crowd || S.playing()?.letIn) full[2] = full[3] = 0;
      else if (
        !full[2] &&
        ![girl, S.uni].some(
          f => f && Math.abs(f.x - wx) < HALF + 0.2 && Math.abs(f.z - wz + DEEP / 2) < DEEP / 2 + 0.35
        )
      )
        [full[2], full[3]] = [WAY / 2, 0.12];
      cats.g.visible = k > 0;
      asleep = eve > 0.5;
      if (asleep) out = 0;
      if (out && (rest -= dt) < 0) {
        out = 0;
        if (S.audible(wx, wz, 7)) sfx.rustle();
      }
      glow.emissiveIntensity += (eve * 1.5 - glow.emissiveIntensity) * Math.min(1, dt * 4);
      light.intensity = k * (0.8 + eve * 1.6 + warm * 5);
      lamp.rotation.z = Math.sin(performance.now() / 1400) * 0.02;
    }
  };
}
