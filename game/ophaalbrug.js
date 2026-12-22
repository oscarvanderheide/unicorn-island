// The castle's drawbridge and its two chains (docs/islands/kasteel-plan.md, 7). The bridge stands up against the far bank. From
// its tip a chain comes down to a wheel on this side of the moat, left and right, and runs on over low posts along the bank:
// one to the toymaker's workshop in the east wing, one to the dragon's waterworks in the west. A slack chain lies in the
// grass between its posts and rattles when she plucks it; one that has been wound tight hangs straight and rings like a string.
// Both tight is not enough: the stone lion holds the bolt (leeuw.js).
//   ophaalbrug(S, { box, stage, floor, west, east })   west, east: [x, y, z] where each chain comes from
import { THREE, paper, slab, circlePts } from './kit.js';
import { ANIMALS2 } from './animals2.js';
import { KK } from './lands.js';
import { STONE } from './castleland.js';

const { C, MOAT } = KK,
  BX = 2,
  HINGE = -22.35,
  LEN = 3.3,
  UP = 1.42,
  // (the marks' names are Dutch)
  KEY = { west: 'west', east: 'oost' },
  // the wheels on this bank, and the line of the posts
  WHEEL = 1.85,
  BANK = -18.92,
  smooth = k => k * k * (3 - 2 * k),
  clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function ophaalbrug(S, { box, stage, floor, west, east }) {
  const { root, sfx } = S,
    [OX, OZ] = S.at([0, 0]),
    g = new THREE.Group();
  g.userData.live = true;
  g.position.set(BX, C + 0.02, HINGE);
  root.add(g);
  for (let i = 0; i < 10; i++)
    box(2.1, 0.12, LEN / 10 - 0.02, i % 2 ? '#b98a5a' : '#c49767', 0, -0.12, (i + 0.5) * (LEN / 10), 0, g);
  for (const s of [-1, 1]) box(0.14, 0.18, LEN, '#8d6a48', s * 0.98, -0.12, LEN / 2, 0, g);
  // two iron bands under it (what shows while it stands up)
  for (const z of [0.7, 1.7, 2.7]) box(2.0, 0.03, 0.16, '#8a8390', 0, -0.16, z, 0, g);
  // (a boss of iron on either end of the middle band; the right one has come loose, see below)
  {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.07, 6), paper('#a59db0'));
    m.position.set(-0.62, -0.2, 1.7);
    g.add(m);
  }
  S.glue(g);
  // the two posts it hangs from (low and wide apart: the castle's door and windows show between and over them)
  for (const s of [-1, 1]) {
    box(0.6, 1.15, 0.6, STONE.side, BX + s * 1.75, C, -22.7);
    box(0.76, 0.16, 0.76, STONE.cope, BX + s * 1.75, C + 1.15, -22.7);
    S.wall(BX + s * 1.75, -22.7, 0.32, 0.32);
  }
  // the low wall on the far bank, left and right of it (the trumpeter ducks behind his)
  for (const [x0, x1] of [
    [-3.9, -0.15],
    [4.15, 9.6]
  ]) {
    box(x1 - x0, 0.42, 0.26, STONE.side, (x0 + x1) / 2, C, -22.5);
    box(x1 - x0 + 0.1, 0.1, 0.36, STONE.cope, (x0 + x1) / 2, C + 0.42, -22.5);
  }
  const shut = S.wall(BX, -22.6, 1.4, 0.2);

  /* ---------------- the wheels, the posts, the chains ---------------- */
  const wheels = [-1, 1].map(s => {
    const x = BX + s * WHEEL;
    for (const dz of [-0.17, 0.17]) box(0.2, 0.86, 0.1, '#9b7650', x, C, BANK + dz);
    S.solid({ x, z: BANK, r: 0.24 });
    const w = new THREE.Group();
    w.userData.live = true;
    w.position.set(x, C + 0.8, BANK);
    root.add(w);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.16, 10), paper('#b98a5a'));
    disc.rotation.x = Math.PI / 2;
    disc.castShadow = true;
    w.add(disc);
    const peg = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.07, 0.26), paper('#8d6a48'));
    w.add(peg);
    const peg2 = peg.clone();
    peg2.rotation.z = Math.PI / 2;
    w.add(peg2);
    S.glue(w);
    return w;
  });
  const SIDES = {
    west: { s: -1, posts: [-3.4, -6.8, -10.2], from: west, w: wheels[0] },
    east: { s: 1, posts: [8.6, 12.6, 16.7], from: east, w: wheels[1] }
  };
  const MAX = 260,
    TOR = new THREE.TorusGeometry(0.078, 0.024, 4, 8),
    mat4 = new THREE.Matrix4(),
    quat = new THREE.Quaternion(),
    turn = new THREE.Quaternion(),
    X = new THREE.Vector3(1, 0, 0),
    dir = new THREE.Vector3(),
    pos = new THREE.Vector3(),
    one = new THREE.Vector3(1.35, 0.85, 1),
    edge = new THREE.Quaternion().setFromAxisAngle(X, 1.2);
  for (const name of ['west', 'east']) {
    const q = SIDES[name];
    for (const x of q.posts) {
      box(0.17, 0.72, 0.17, '#9b7650', x, C, BANK);
      box(0.24, 0.07, 0.24, '#b98a5a', x, C + 0.72, BANK);
    }
    q.links = new THREE.InstancedMesh(TOR, paper('#8f8794'), MAX);
    q.links.frustumCulled = false;
    q.links.castShadow = true;
    q.links.userData.live = true;
    root.add(q.links);
    // (slack 1 .. tight 0; `hum`: she plucked it; `jerk`: the lion pulls at it)
    q.slack = stage.is[KEY[name]]() ? 0 : 1;
    q.hum = 0;
    q.jerk = 0;
    q.pays = 0;
    // a finger's worth of room round it, to pluck
    const x0 = q.s < 0 ? q.posts[2] : BX + WHEEL,
      x1 = q.s < 0 ? BX - WHEEL : q.posts[2],
      hit = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 0.9, 0.3), paper('#8f8794'));
    hit.position.set((x0 + x1) / 2, C + 0.4, BANK);
    hit.visible = false;
    hit.userData.through = true;
    root.add(hit);
    S.tap(hit, () => pluck(name));
  }
  let time = 0,
    plucked = 0;
  function pluck(name, hard = 1) {
    const q = SIDES[name];
    q.hum = hard;
    plucked++;
    if (q.slack < 0.05) {
      // (a string: the west one low, the east one a fifth higher)
      sfx.note(name === 'west' ? 196 : 293.7);
    } else sfx.rattle();
  }
  const tip = s => {
    const a = g.rotation.x;
    return [
      BX + s * 0.98 + Math.sin(g.rotation.z) * 0.2,
      g.position.y - Math.sin(a) * (LEN - 0.12) + s * Math.sin(g.rotation.z) * 0.98,
      HINGE + Math.cos(a) * (LEN - 0.12)
    ];
  };
  function lay(q, k) {
    // where it hangs: from its wing over the posts to the wheel, and up to the bridge's tip
    const top = [
        q.from,
        ...[...q.posts].reverse().map(x => [x, C + 0.82, BANK]),
        [BX + q.s * WHEEL, C + 1.03, BANK],
        tip(q.s)
      ],
      n0 = top.length - 1;
    let n = 0,
      rest = 0;
    for (let i = 0; i < n0; i++) {
      const a = top[i],
        b = top[i + 1],
        L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]),
        last = i === n0 - 1,
        // (over the water the slack hangs in a long bow; along the bank it lies in the grass)
        sag = (last ? 0.05 + q.slack * 0.75 * (1 - k) : 0.02 + q.slack * (i ? 0.95 : 0.9)) * Math.min(1.1, L / 3.4),
        shake = q.hum * Math.sin(time * (q.slack < 0.05 ? 70 : 24) + i) * (q.slack < 0.05 ? 0.035 : 0.09),
        at = u => [
          a[0] + (b[0] - a[0]) * u,
          Math.max(last ? -9 : C + 0.05, a[1] + (b[1] - a[1]) * u - (sag - shake) * 4 * u * (1 - u)),
          a[2] + (b[2] - a[2]) * u
        ],
        // (a slack chain is longer than the way it goes)
        M = Math.max(2, Math.round((L * (1 + 0.18 * q.slack)) / 0.04));
      let p = at(0);
      for (let j = 1; j <= M && n < MAX; j++) {
        const r = at(j / M);
        rest += Math.hypot(r[0] - p[0], r[1] - p[1], r[2] - p[2]);
        if (rest >= 0.135) {
          rest = 0;
          dir.set(r[0] - p[0], r[1] - p[1], r[2] - p[2]).normalize();
          quat.setFromUnitVectors(X, dir);
          if (n % 2) quat.multiply(edge);
          else quat.multiply(turn.identity());
          q.links.setMatrixAt(n++, mat4.compose(pos.set(...r), quat, one));
        }
        p = r;
      }
    }
    q.links.count = n;
    q.links.instanceMatrix.needsUpdate = true;
  }

  /* ---------------- the loose fitting, which has waited years to fall ---------------- */
  const fit = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.07, 6), paper('#a59db0'));
  fit.userData.live = true;
  fit.castShadow = true;
  root.add(fit);
  const FIT = [BX + 0.55, C + 2.1, HINGE + 0.62];
  const seat = new THREE.Vector3();
  let fall = -1;

  /* ---------------- what the moat does when the bridge comes down ---------------- */
  const RING = Array.from({ length: 3 }, (_, i) => {
    const m = slab(circlePts(1, 880 + i, 28), 0, 0.012, paper('#8fc4d2'), paper('#8fc4d2'), [
      circlePts(0.86, 890 + i, 24).reverse()
    ]);
    m.position.set(BX, MOAT + 0.015 + i * 0.004, -20.7);
    m.userData.live = true;
    m.visible = false;
    m.castShadow = false;
    root.add(m);
    return { m, t: -1 };
  });
  const swans = [-1, 1].map((s, i) => {
    const f = S.figure('grachtzwaan' + i, ANIMALS2.zwaan);
    const home = BX + s * (s < 0 ? 4.6 : 5.4);
    f.x = OX + home;
    f.z = OZ - 20.75;
    f.floatY = f.y = MOAT - 0.04;
    f.face = -s;
    let fear = 0,
      flap = 0;
    f.act = () => f.setFrame(flap > 0 ? 2 : 0);
    f.onTap = () => {
      flap = 0.7;
      sfx.flutter();
    };
    return {
      f,
      scare: () => {
        fear = 9;
        flap = 1.6;
        sfx.flutter();
      },
      step(dt) {
        fear = Math.max(0, fear - dt);
        flap = Math.max(0, flap - dt);
        const to = home + (fear > 0 ? s * 3.2 : Math.sin(time * 0.16 + i * 2.4) * 0.9),
          dx = to - (f.x - OX),
          v = clamp(dx * 1.4, -1, 1) * (fear > 6 ? 2.4 : 0.32);
        f.x += v * dt;
        if (Math.abs(v) > 0.05) f.face = Math.sign(v);
        f.floatY = f.y = MOAT - 0.04 + Math.sin(time * 1.3 + i) * 0.012;
      }
    };
  });

  /* ---------------- its own slow life ---------------- */
  // `down` 0..1; `lean`: a tremble that dies out; `tilt`: towards one side
  let down = -1,
    lean = 0,
    tilt = 0,
    secs = 7.6,
    creak = 0,
    splash = false;
  return {
    pluck,
    slack: n => SIDES[n].slack,
    state: () => ({
      bridge: +down.toFixed(2),
      west: +SIDES.west.slack.toFixed(2),
      east: +SIDES.east.slack.toFixed(2),
      plucked,
      fit: fall < 0 ? 1 : 0
    }),
    /** where the chain's wheel stands (the set's measure), for the picture */
    wheel: name => [BX + SIDES[name].s * WHEEL, C + 0.8, BANK],
    /** a dreadful creak: it hardly stirs. The first time a fitting comes off */
    stir() {
      lean = 1;
      sfx.squeak();
      sfx.rumble(0.6);
      if (fall < 0) fall = 0;
    },
    /** the lion pulls: the tight chains hold, the slack side gives and swings, everything drops back */
    wobble() {
      const w = SIDES.west.slack < 0.05,
        e = SIDES.east.slack < 0.05;
      lean = 1.5;
      tilt = w === e ? 0 : w ? 1 : -1;
      for (const n of ['west', 'east']) SIDES[n].jerk = SIDES[n].slack > 0.05 ? 1 : 0.15;
      if (w) pluck('west');
      if (e) pluck('east');
      sfx.rattle();
    },
    step({ dt }) {
      time += dt;
      const goal = stage.is.brug() ? 1 : 0;
      if (down < 0) down = goal;
      const was = down;
      down += Math.sign(goal - down) * Math.min(Math.abs(goal - down), dt / secs);
      lean *= Math.exp(-dt * 1.5);
      if (lean < 0.004) lean = 0;
      const slow = smooth(down);
      g.rotation.x = -(1 - slow) * UP + lean * 0.05 * (0.6 + 0.4 * Math.sin(time * 9));
      g.rotation.z = lean * tilt * 0.045 * (0.7 + 0.3 * Math.sin(time * 8));
      floor.off = down < 0.98;
      shut[2] = shut[3] = down < 0.98 ? 1.4 : -1;
      if (down < 0.98) shut[3] = 0.2;
      if (goal && was < 1) {
        creak -= dt;
        if (creak < 0) {
          creak = 0.95;
          sfx.squeak();
          sfx.rattle();
        }
        if (was < 0.4 && down >= 0.4) for (const q of swans) q.scare();
        if (down >= 1) {
          sfx.boom();
          sfx.splash(0.8);
          splash = true;
          for (const s of [-1, 1])
            S.confetti(
              OX + BX + s * 1.1,
              C + 0.15,
              OZ - 19.15,
              ['#e9e4dc', '#d8d2c8', '#e2d7c8'],
              12,
              S.circleGeo,
              1.7,
              true
            );
          S.confetti(OX + BX, MOAT + 0.2, OZ - 20.4, ['#8fd0e0', '#f6efe2', '#cfeaf0'], 24, undefined, 2.6);
          RING.forEach((r, i) => (r.t = -i * 0.35));
        }
      }
      for (const r of RING) {
        if (r.t === -1 && !splash) continue;
        r.t += dt;
        const u = clamp(r.t / 2.6, 0, 1);
        r.m.visible = u > 0 && u < 1;
        r.m.scale.set(0.8 + u * 2.4, 1, 0.35 + u * 0.8);
      }
      for (const n of ['west', 'east']) {
        const q = SIDES[n],
          want = stage.is[KEY[n]]() ? 0 : 1,
          s0 = q.slack;
        q.slack += clamp(want - q.slack, -dt / 2.2, dt / 2.2);
        q.hum *= Math.exp(-dt * (q.slack < 0.05 ? 1.6 : 3));
        q.jerk *= Math.exp(-dt * 2.2);
        if (q.jerk > 0.05) q.hum = Math.max(q.hum, q.jerk);
        q.w.rotation.z = q.s * (smooth(1 - q.slack) * 5 + slow * 9) + q.jerk * Math.sin(time * 11) * 0.3;
        if (q.hum > 0.01 || q.slack !== s0 || down !== was || lean || !q.laid) lay(q, slow);
        q.laid = q.hum <= 0.01;
      }
      if (fall >= 0 && fall < 9) {
        const f0 = fall;
        fall += dt;
        if (fall > 0.5) {
          // (it lets go on one side, hangs, and drops)
          const t = Math.max(0, fall - 1.1),
            y = FIT[1] - 4.6 * t * t;
          fit.rotation.z = Math.min(1.1, (fall - 0.5) * 3) + t * 5;
          fit.position.set(FIT[0] + t * 0.3, y, FIT[2] + t * 0.9);
          if (f0 <= 0.5) sfx.click();
          if (y < MOAT - 0.1) {
            sfx.splash(0.6);
            S.confetti(
              OX + fit.position.x,
              MOAT + 0.15,
              OZ + fit.position.z,
              ['#8fd0e0', '#f6efe2'],
              14,
              undefined,
              2.4
            );
            fit.visible = false;
            fall = 9;
          }
        }
      } else if (fall < 0) {
        // (it rides on the bridge's underside)
        fit.visible = down < 0.02;
        seat.set(0.62, -0.2, 1.7).applyEuler(g.rotation).add(g.position);
        fit.position.copy(seat);
        fit.rotation.x = g.rotation.x;
        [FIT[0], FIT[1], FIT[2]] = [seat.x, seat.y, seat.z];
      }
      for (const q of swans) q.step(dt);
    }
  };
}
