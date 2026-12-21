// The village's brook toys and its hidden little lives (2026-12-20, docs/islands/dorp-v2-plan.md, step 4, Claude's ideas;
// Oscar said yes to the brook: "sure"):
//   paperBoat   a folded paper boat on the bank where the brook leaves the pond. A tap: she puts it on the water and it
//               sails the whole brook by itself, ducks under the two footbridges, tips down the little fall onto the sand
//               and out to sea, where it goes soggy and sinks. By the time she is back at the pond another lies folded
//               on the bank. A tap on it as it sails gives it a spin.
//   waterWheel  a little wooden wheel in the brook at the gardens, turning by itself; a tap and it spins fast, splashing
//   reeds       a clump of reeds at the duck pond's far edge that rustles now and then and peeps; a tap and the reeds part,
//               four ducklings paddle out in a row, round the pond, and back in
//   nest        a nest on a gutter: a cheep now and then gives it away; a tap and three beaks open wide
// All are things to find and play with, none waits on another (Oscar: "no need for blocking areas").
import { THREE, paper, card, inPoly } from './kit.js';
import { PROPS3 } from './people3.js';

const box = (w, h, d, m) => {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  b.castShadow = b.receiveShadow = true;
  return b;
};
const near = (S, x, z, r) => Math.hypot(S.girl.x - x, S.girl.z - z) < r;

/** a path of [x, y, z] points, walked by distance: at(d) gives [x, y, z, dirX, dirZ] */
function track(pts) {
  const segs = [];
  let L = 0;
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay, az] = pts[i - 1],
      [bx, by, bz] = pts[i],
      l = Math.hypot(bx - ax, bz - az) || 0.001;
    segs.push({ ax, ay, az, bx, by, bz, l, at: L });
    L += l;
  }
  return {
    L,
    at(d) {
      const s = segs.find(q => d <= q.at + q.l) || segs[segs.length - 1],
        u = Math.max(0, Math.min(1, (d - s.at) / s.l));
      return [s.ax + (s.bx - s.ax) * u, s.ay + (s.by - s.ay) * u, s.az + (s.bz - s.az) * u, (s.bx - s.ax) / s.l, (s.bz - s.az) / s.l, s];
    }
  };
}

/** the paper boat. o: { bank: [x, y, z] where it lies folded, path: [[x, y, z], ...] down the brook and out to sea,
 *  under: [deck outlines] the footbridges it ducks under, sea: y of the sea } */
export function paperBoat(S, o) {
  const g = new THREE.Group(),
    m = paper('#fbf7ee', { side: THREE.DoubleSide }),
    fold = paper('#e9e1d0', { side: THREE.DoubleSide });
  g.userData.live = true;
  S.root.add(g);
  // Folded as a child folds one from a sheet: two sloping sides that meet in a point at bow and stern and stand open
  // in the middle, and the pointed peak standing up between them. Every face is its own flat sheet, lit by itself,
  // and the faces turned away take the darker paper, so the folds show. (Oscar, 2026-12-21: "a paper style boat would
  // perhaps be nicer": it was a thick block with a triangle on it.)
  const sheet = (tris, mat) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(tris.flat(2), 3));
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    g.add(mesh);
  };
  const BOW = [-0.31, 0.15, 0],
    STERN = [0.31, 0.15, 0],
    K1 = [-0.13, 0, 0],
    K2 = [0.13, 0, 0],
    TOP = [0, 0.3, 0];
  for (const s of [1, -1]) {
    const MID = [0, 0.085, 0.115 * s],
      P = [0, 0.07, 0.05 * s];
    sheet(
      [
        [BOW, K1, MID],
        [K1, K2, MID],
        [K2, STERN, MID]
      ],
      s > 0 ? m : fold
    );
    sheet([[[-0.13, 0.05, 0], P, TOP]], s > 0 ? fold : m);
    sheet([[P, [0.13, 0.05, 0], TOP]], s > 0 ? m : fold);
  }
  // (a size up from the drawing above, so it reads at a phone's size)
  const path = track(o.path),
    B = 1.3;
  let d = -1,
    spin = 0,
    sink = 0,
    wait = 0,
    lastY = o.bank[1],
    fell = 0;
  const lie = () => {
    d = -1;
    sink = 0;
    g.position.set(...o.bank);
    g.rotation.set(0, 0.5, 0.25);
    g.scale.setScalar(B);
    g.visible = true;
  };
  lie();
  /* she puts it in herself (Oscar, 2026-12-21: at a tap it "sort of instantly goes into the pond ... it should be an
     animation where the girl actually just puts it in the brook"): she walks to the water's edge by it, takes it in both
     hands, bends down, sets it on the water and gives it a little push */
  // the water nearest where it lies, and where she stands to reach it: a step back towards its bank
  let d0 = 0;
  for (let k = 0.05; k < Math.min(path.L, 6); k += 0.05) {
    const [x, , z] = path.at(k),
      [bx, , bz] = path.at(d0);
    if (Math.hypot(x - o.bank[0], z - o.bank[2]) < Math.hypot(bx - o.bank[0], bz - o.bank[2])) d0 = k;
  }
  const WATER = path.at(d0).slice(0, 3),
    out = Math.hypot(o.bank[0] - WATER[0], o.bank[2] - WATER[2]) || 1,
    STAND = [WATER[0] + ((o.bank[0] - WATER[0]) / out) * 0.85 + 0.2, WATER[2] + ((o.bank[2] - WATER[2]) / out) * 0.85];
  let launching = null; // (seconds since she took hold of it)
  const PICK = 0.6,
    HOLD = 1,
    LOWER = 2.1,
    DONE = 2.6;
  const ease = k => k * k * (3 - 2 * k);
  const launch = () => {
    const [ox, oz] = S.at([0, 0]), // (the boat is in the set's measure, her hands in the world's)
      girl = S.girl,
      face = WATER[0] + ox > girl.x ? 1 : -1,
      from = g.position.clone(),
      held = new THREE.Vector3(),
      water = new THREE.Vector3(...WATER);
    launching = 0;
    S.sfx.hop();
    S.play({
      step(dt) {
        const t = (launching += dt);
        girl.face = face;
        if (girl.views.side) girl.view = 'side';
        girl.poseName = 'hold';
        // (bending to the water as she lowers it, and up again)
        const bend = t < HOLD ? 0 : t < LOWER ? ease((t - HOLD) / (LOWER - HOLD)) : 1 - ease(Math.min(1, (t - LOWER) / (DONE - LOWER)));
        girl.lean = -face * bend * 0.45;
        girl.lift = -bend * 0.12;
        const h = S.hand();
        held.set(h.x - ox + face * 0.14, h.y - 0.1, h.z - oz + 0.08);
        if (t < PICK) {
          g.position.lerpVectors(from, held, ease(t / PICK));
          g.position.y += Math.sin((t / PICK) * Math.PI) * 0.25;
          g.rotation.set(0, 0.5 * (1 - t / PICK), 0.25 * (1 - t / PICK));
        } else if (t < HOLD) g.position.copy(held);
        else if (t < LOWER) {
          const u = ease((t - HOLD) / (LOWER - HOLD));
          g.position.lerpVectors(held, water, u);
          g.rotation.set(0, 0, 0);
        } else g.position.copy(water);
        if (t >= DONE) {
          launching = null;
          d = d0;
          lastY = WATER[1];
          S.sfx.splash(0.4);
          S.confetti(WATER[0] + ox, WATER[1] + 0.05, WATER[2] + oz, ['#bfe3ec', '#e6f6f9'], 6, S.circleGeo, 1);
          S.stopPlay();
        }
      }
    });
  };
  S.tap(g, () => {
    if (launching !== null) return;
    if (d < 0) {
      S.walkThen(
        STAND[0] + S.at([0, 0])[0],
        STAND[1] + S.at([0, 0])[1],
        () => {
          if (d < 0 && launching === null && !S.playing()) launch();
        },
        0.6
      );
      return;
    }
    if (sink === 0) {
      spin = 1;
      S.sfx.swish ? S.sfx.swish(1) : S.sfx.pop();
    }
  });
  return {
    g,
    state: () => ({ sailing: d >= 0, d: +Math.max(d, 0).toFixed(2), of: +path.L.toFixed(2), sunk: sink >= 1, at: [g.position.x, g.position.z] }),
    /** (for tests) as a tap on it */
    tap: () => g.traverse(q => q.userData.tap && q.userData.tap()),
    step({ dt, tick }) {
      if (d < 0) {
        g.visible = true;
        return;
      }
      if (sink >= 1) {
        // sunk: another lies folded on the bank once she is away from there (nobody sees it come)
        wait -= dt;
        g.visible = false;
        if (wait <= 0 && !near(S, o.bank[0], o.bank[2], 7)) lie();
        return;
      }
      const [x, y, z, ux, uz, seg] = path.at(d),
        fast = seg.by < seg.ay - 0.05; // (the little fall: quick)
      d += dt * (fast ? 1.6 : 0.85);
      const under = (o.under || []).some(p => inPoly(p, x, z)),
        sq = g.scale.y + ((under ? 0.25 : 1) * B - g.scale.y) * Math.min(1, dt * 8);
      g.scale.set(B, sq, B);
      if (y < lastY - 0.08 && fell <= 0) {
        fell = 0.6;
        S.sfx.splash(0.5);
        S.confetti(x, y + 0.05, z, ['#bfe3ec', '#e6f6f9', '#9fd0dc'], 8, S.circleGeo, 1.4);
      }
      fell -= dt;
      lastY = y;
      spin = Math.max(0, spin - dt * 0.8);
      const bob = Math.sin(tick * 0.08 + d) * 0.012;
      g.position.set(x, y + bob - sink * 0.2, z);
      g.rotation.set(Math.sin(tick * 0.06) * 0.06 + sink * 0.6, -Math.atan2(uz, ux) + spin * spin * 9, Math.sin(tick * 0.05 + 1) * 0.05);
      if (d >= path.L) {
        // out at sea: it drifts on a moment, soaks through, tips and sinks
        sink = Math.min(1, sink + dt * 0.25);
        d = path.L;
        if (sink >= 1) wait = 6;
      }
    }
  };
}

/** a little water wheel standing in the brook at (x, y, z), the water running along `dir` (radians, as rotation.y), its
 *  axle on a post on the bank to its south (`side` 1) or north (-1) */
export function waterWheel(S, x, y, z, dir, side = 1) {
  const g = new THREE.Group(),
    wheel = new THREE.Group(),
    wood = paper('#a97c4f'),
    wood2 = paper('#8d6a48'),
    R = 0.5;
  g.position.set(x, y, z);
  g.rotation.y = dir;
  S.root.add(g);
  wheel.position.set(0, 0.4, 0);
  wheel.userData.live = true;
  g.add(wheel);
  // two rims of card with spokes, paddles between them
  for (const s of [-1, 1]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(R - 0.03, 0.025, 6, 20), wood2);
    ring.position.z = s * 0.07;
    ring.castShadow = true;
    wheel.add(ring);
    for (let i = 0; i < 4; i++) {
      const sp = box(R * 2 - 0.08, 0.035, 0.02, wood2);
      sp.position.z = s * 0.07;
      sp.rotation.z = (i / 4) * Math.PI;
      wheel.add(sp);
    }
  }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2,
      p = box(0.04, 0.16, 0.18, wood);
    p.position.set(Math.cos(a) * (R - 0.04), Math.sin(a) * (R - 0.04), 0);
    p.rotation.z = a;
    wheel.add(p);
  }
  const hub = box(0.1, 0.1, 0.22, wood2);
  wheel.add(hub);
  // the axle out to a post on the bank
  const ax = box(0.05, 0.05, 0.62, wood2);
  ax.position.set(0, 0.4, side * 0.33);
  g.add(ax);
  const post = box(0.1, 0.56, 0.1, wood);
  post.position.set(0, 0.28, side * 0.62);
  g.add(post);
  const c = Math.cos(dir),
    s = Math.sin(dir);
  // (local z is across the water: in the world that is (sin, cos) of the turn)
  S.solid({ x, z, r: 0.3 });
  S.solid({ x: x + s * side * 0.62, z: z + c * side * 0.62, r: 0.1 });
  let v = 1,
    drip = 0;
  S.tap(g, () => {
    v = 7;
    S.sfx.splash(0.8);
    S.confetti(x, y + 0.5, z, ['#bfe3ec', '#e6f6f9', '#9fd0dc'], 14, S.circleGeo, 2.2);
  });
  return {
    g,
    state: () => ({ speed: +v.toFixed(2) }),
    tap: () => g.traverse(q => q.userData.tap && q.userData.tap()),
    step({ dt }) {
      v += (1 - v) * Math.min(1, dt * 0.5);
      wheel.rotation.z -= dt * v * 0.9;
      // drops off the paddles as they come up out of the water
      drip -= dt * v;
      if (drip <= 0) {
        drip = 1.4;
        if (near(S, x, z, 9)) S.confetti(x + c * 0.4, y + 0.45, z - s * 0.4, ['#cfeaf0', '#e6f6f9'], v > 2 ? 5 : 2, S.circleGeo, 0.7);
      }
    }
  };
}

/** a clump of rushes standing still on a bank at (x, y, z): a handful of blades, a cattail or two. Solid: nobody walks
 *  through a bed of them (the banks of the duck pond's outlet) */
export function rushes(S, x, y, z, seed = 1) {
  const g = new THREE.Group(),
    green = [paper('#6f9a4e', { side: THREE.DoubleSide }), paper('#5d8742', { side: THREE.DoubleSide }), paper('#86ab5c', { side: THREE.DoubleSide })],
    brown = paper('#7a5236');
  g.position.set(x, y, z);
  S.root.add(g);
  for (let i = 0; i < 7; i++) {
    const k = i + Math.abs(Math.round(seed)) * 3,
      h = 0.42 + ((k * 37) % 7) * 0.05,
      blade = card(
        [
          [-0.025, 0],
          [0.025, 0],
          [0.004, h]
        ],
        0.01,
        green[k % 3]
      );
    blade.position.set(-0.24 + (i / 6) * 0.48 + Math.sin(k * 7.3) * 0.04, 0, Math.cos(k * 4.1) * 0.1);
    blade.rotation.z = Math.sin(k * 2.7) * 0.14;
    g.add(blade);
    if (k % 3 === 1) {
      const head = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.14, 6), brown);
      head.position.set(blade.position.x - Math.sin(blade.rotation.z) * h * 0.82, h * 0.82, blade.position.z);
      g.add(head);
    }
  }
  S.solid({ x, z, r: 0.3 });
  return g;
}

/** a clump of reeds at (x, y, z) at the water's edge, and four ducklings hiding behind it (just north, out of the
 *  camera's sight). lap: [[x, z], ...] the way round the pond they paddle, from the reeds and back to them */
export function reeds(S, x, y, z, lap) {
  const g = new THREE.Group(),
    green = [paper('#6f9a4e', { side: THREE.DoubleSide }), paper('#5d8742', { side: THREE.DoubleSide }), paper('#86ab5c', { side: THREE.DoubleSide })],
    brown = paper('#7a5236'),
    blades = [];
  g.position.set(x, y, z);
  S.root.add(g);
  for (let i = 0; i < 15; i++) {
    const bx = -0.5 + (i / 14) * 1.0 + Math.sin(i * 7.3) * 0.06,
      bz = Math.cos(i * 4.1) * 0.12,
      h = 0.55 + ((i * 37) % 7) * 0.05,
      pivot = new THREE.Group();
    pivot.position.set(bx, 0, bz);
    pivot.userData.live = true;
    const blade = card(
      [
        [-0.025, 0],
        [0.025, 0],
        [0.004, h]
      ],
      0.01,
      green[i % 3]
    );
    pivot.add(blade);
    if (i % 3 === 1) {
      // a cattail: a brown sausage on a stalk
      const head = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.14, 6), brown);
      head.position.y = h * 0.82;
      pivot.add(head);
    }
    pivot.rotation.z = Math.sin(i * 2.7) * 0.12;
    g.add(pivot);
    blades.push({ pivot, lean: pivot.rotation.z, side: bx < 0 ? -1 : 1 });
  }
  const home = [x, z - 0.3],
    kids = [0, 1, 2, 3].map(i => {
      const f = S.figure('eendje' + i, PROPS3.eendje);
      f.x = home[0] - 0.3 + i * 0.2;
      f.z = home[1] - 0.05 * i;
      f.floatY = f.y = y + 0.035;
      f.face = 1;
      return { f, trail: 0 };
    });
  const pts = [home, ...lap, home];
  let segL = [],
    L = 0;
  for (let i = 1; i < pts.length; i++) {
    const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    segL.push(l);
    L += l;
  }
  const along = d => {
    d = Math.max(0, Math.min(L, d));
    for (let i = 0; i < segL.length; i++) {
      if (d <= segL[i] || i === segL.length - 1) {
        const u = Math.min(1, d / segL[i]);
        return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u, Math.sign(pts[i + 1][0] - pts[i][0])];
      }
      d -= segL[i];
    }
  };
  let out = -1,
    part = 0,
    rustle = 3,
    wig = 0,
    peep = 0;
  S.tap(g, () => {
    if (out >= 0) return;
    out = 0;
    part = 1;
    S.sfx.rustle && S.sfx.rustle();
    setTimeout(() => S.sfx.peep && S.sfx.peep(), 400);
  });
  return {
    g,
    kids,
    state: () => ({ out: out >= 0, d: +Math.max(out, 0).toFixed(2), of: +L.toFixed(2), at: kids.map(k => [+k.f.x.toFixed(2), +k.f.z.toFixed(2)]) }),
    tap: () => g.traverse(q => q.userData.tap && q.userData.tap()),
    step({ dt, tick }) {
      // the reeds sway; now and then a rustle and a peep from behind them (more often when she is near)
      rustle -= dt;
      if (rustle <= 0 && out < 0) {
        rustle = near(S, x, z, 6) ? 4 + Math.random() * 3 : 9 + Math.random() * 6;
        wig = 0.8;
        if (near(S, x, z, 8)) S.sfx.peep && S.sfx.peep();
      }
      wig = Math.max(0, wig - dt);
      part = out >= 0 && out < L - 0.8 ? Math.min(1, part + dt * 2) : Math.max(0, part - dt);
      for (const b of blades)
        b.pivot.rotation.z = b.lean + Math.sin(tick * 0.05 + b.lean * 9) * 0.04 + Math.sin(wig * 25) * wig * 0.12 - b.side * part * 0.35;
      if (out >= 0) {
        // a row: mother's little ones one after the other, a peep now and then
        out += dt * 0.5;
        peep -= dt;
        if (peep <= 0) {
          peep = 2 + Math.random() * 2;
          if (near(S, kids[0].f.x, kids[0].f.z, 9)) S.sfx.peep && S.sfx.peep();
        }
        kids.forEach((k, i) => {
          const [kx, kz, dir] = along(out - i * 0.42);
          k.f.x = kx + (out - i * 0.42 <= 0 ? -0.3 + i * 0.2 : 0);
          k.f.z = kz;
          if (dir) k.f.face = dir;
          k.f.setFrame(Math.floor(tick / 20 + i) % 7 === 0 ? 1 : 0);
          k.f.tilt = Math.sin(tick * 0.2 + i) * 0.06;
        });
        if (out - 3 * 0.42 >= L) {
          out = -1;
          rustle = 12;
        }
      } else for (const k of kids) k.f.setFrame(0);
    }
  };
}

/** a nest at (x, y, z), on a gutter or a ledge: three nestlings in it */
export function nest(S, x, y, z) {
  const g = new THREE.Group(),
    straw = paper('#b8955e'),
    straw2 = paper('#9c7a48');
  g.position.set(x, y, z);
  S.root.add(g);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.13, 0.1, 10, 1, true), straw);
  bowl.material.side = THREE.DoubleSide;
  bowl.position.y = 0.05;
  g.add(bowl);
  for (let i = 0; i < 5; i++) {
    const tw = box(0.34, 0.015, 0.015, straw2);
    tw.position.set(0, 0.08 + (i % 2) * 0.02, -0.08 + i * 0.04);
    tw.rotation.y = i * 0.7;
    g.add(tw);
  }
  const birds = [-1, 0, 1].map(i => {
    const f = S.figure('nestje' + (i + 1), PROPS3.nestje);
    f.x = x + i * 0.09;
    f.z = z + 0.02 - Math.abs(i) * 0.03;
    f.face = i < 0 ? -1 : 1;
    f.floatY = f.y = y - 0.12;
    return { f, up: 0, i };
  });
  let call = 5;
  const cheep = (all = true) => {
    for (const b of birds) if (all || b.i === 0) b.up = all ? 2.4 + Math.random() * 0.6 : 1.2;
    S.sfx.peep && S.sfx.peep();
    if (all) setTimeout(() => S.sfx.peep && S.sfx.peep(), 300);
  };
  S.tap(g, () => cheep(true));
  for (const b of birds) b.f.onTap = () => cheep(true);
  return {
    g,
    state: () => ({ up: birds.map(b => b.up > 0) }),
    tap: () => cheep(true),
    step({ dt, tick }) {
      // a cheep now and then gives it away, when she is close enough to hear
      call -= dt;
      if (call <= 0) {
        call = 6 + Math.random() * 6;
        if (near(S, x, z, 7)) cheep(false);
      }
      for (const b of birds) {
        b.up = Math.max(0, b.up - dt);
        const want = b.up > 0 ? 0.06 + Math.abs(Math.sin(tick * 0.3 + b.i)) * 0.03 : -0.12;
        b.f.floatY = b.f.y += (y + want - b.f.y) * Math.min(1, dt * 10);
        b.f.setFrame(b.up > 0 && Math.floor(tick / 6 + b.i) % 2 === 0 ? 1 : 0);
      }
    }
  };
}
