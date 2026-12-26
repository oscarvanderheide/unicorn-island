// The ball bath in the garden of the fair (docs/islands/regenboog-garden.md): an oval ring full of balls, deep enough to wade in.
//   walking   the balls come up to her waist. They pile up before her, roll off to the sides, and slowly close again behind her;
//             running, she throws them up. Where they are gone a sun looks up from the floor
//   the rim   she hops over it, and lands with a small splash; her sister and her unicorn too
//   a tap     a run and a jump, balls all over the lawn, and her sister jumps in after her
//   the horn  while her unicorn wades about, a ball sticks on its horn, and another; at three it shakes its head and off they fly
//   strayed   a ball that has lain on the lawn for a while hops back in by itself
//   left be   the balls lie in a rainbow. Walking stirs them all together; once everybody is out for a while they hop back to
//             their own ring, one ring after the other
// Real little balls: they weigh something, lie on each other and push each other away. One that lies still sleeps and costs next to
// nothing, until somebody or another ball bumps into it. The elephant in the hedge (fair-elephant.js) and the armadillo between the
// balls (fair-armadillo.js) use what is under `pit` at the end.
import { THREE, paper, slab, circlePts, whiteEdge } from './kit.js';
import { SPOTS } from './fair.js';
import { run } from './sister.js';

const TAU = Math.PI * 2,
  // the ring: half its width, half its depth, how high the rim
  A = 3.3,
  B = 2.5,
  RIM = 0.3,
  // the balls: how large, how far apart they lie, and how many lie on top of each other
  R = 0.17,
  GAP = 0.352,
  LAYERS = 2,
  RAINBOW = ['#ffbd32', '#f98a3c', '#fa596e', '#fc91bd', '#9168cb', '#5aa7e0', '#6acbc0', '#82b849'],
  // how wide somebody is in the balls, and how far up they are pushed
  BODY = 0.3,
  TALL = 1.0,
  // after so long with nobody in it they go home
  LEAVE = 5,
  // the tip of her unicorn's horn on its drawing (figures.js), and how many it bears
  HORN = [172, 40],
  ON_HORN = 3;

/** where the balls lie when they have been left alone: rows as in a box of oranges */
const lie = () => {
  const list = [];
  for (let l = 0; l < LAYERS; l++)
    for (let j = -12; j <= 12; j++)
      for (let i = -14; i <= 14; i++) {
        const x = (i + (j & 1) / 2 + (l ? 0.5 : 0)) * GAP,
          z = (j + (l ? 0.334 : 0)) * GAP * 0.866,
          k = Math.hypot(x / (A - R), z / (B - R));
        if (k > 1) continue;
        // (a little out of line, or it looks laid out with a ruler)
        const q = Math.sin(i * 12.9 + j * 78.2 + l * 37.7) * 43758.5,
          u = q - Math.floor(q);
        list.push({ x: x + (u - 0.5) * 0.03, y: R + l * 0.28, z: z + (((u * 7) % 1) - 0.5) * 0.03, ring: Math.min(RAINBOW.length - 1, Math.floor(k * RAINBOW.length)), u });
      }
  return list;
};

export function bath(S, fair) {
  const { girl, sfx, root } = S,
    [bx, bz] = SPOTS.bath,
    [wx, wz] = S.at(SPOTS.bath),
    oval = (r, n = 56) => circlePts(1, 41, n).map((_, i) => [bx + Math.cos((i / n) * TAU) * (A + r), bz + Math.sin((i / n) * TAU) * (B + r)]),
    // how far out [x, z] from its middle is: 1 is the inside of the rim
    far = (x, z) => Math.hypot(x / A, z / B);

  /* ---------------- the floor with its sun, and the rim in blocks of two colours, as round a circus ring ---------------- */
  const floor = new THREE.Group();
  floor.add(slab(oval(0.46), 0.04, 0.04, paper('#e2525c'), whiteEdge), slab(oval(0.04), 0.05, 0.05, paper('#5b86c9'), whiteEdge));
  const lying = (pts, y, col) => floor.add(slab(pts.map(([x, z]) => [bx + x, bz + z]), y, 0.01, paper(col), whiteEdge)),
    disc = (x, z, r, y, col, sx = 1) => lying(circlePts(r, 43, 26).map(([a, b]) => [x + a * sx, z + b]), y, col);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU,
      at = (r, t) => [Math.cos(t) * r * 1.15, Math.sin(t) * r];
    lying([at(1.2, a - 0.17), at(1.85 + (i % 2) * 0.25, a), at(1.2, a + 0.17)], 0.06, '#ffd76a');
  }
  disc(0, 0, 1.12, 0.066, '#ffc93f', 1.1);
  for (const s of [-1, 1]) {
    disc(s * 0.4, -0.2, 0.11, 0.074, '#4a3550');
    disc(s * 0.68, 0.18, 0.17, 0.074, '#f79a7d', 1.2);
  }
  lying([...Array.from({ length: 9 }, (_, i) => [Math.cos(0.35 + (i / 8) * 2.44) * 0.46, 0.12 + Math.sin(0.35 + (i / 8) * 2.44) * 0.42]), ...Array.from({ length: 9 }, (_, i) => [Math.cos(2.79 - (i / 8) * 2.44) * 0.36, 0.12 + Math.sin(2.79 - (i / 8) * 2.44) * 0.3])], 0.074, '#4a3550');
  for (let i = 0, n = 32; i < n; i++) {
    const at = (r, t) => [bx + Math.cos(t) * (A + r), bz + Math.sin(t) * (B + r)],
      [a, b] = [(i / n) * TAU, ((i + 0.95) / n) * TAU];
    floor.add(slab([at(0.02, a), at(0.36, a), at(0.36, b), at(0.02, b)], RIM, RIM - 0.04, paper(i % 2 ? '#fff0cc' : '#e2525c'), whiteEdge));
  }
  root.add(floor, fair.twin(floor));

  /* ---------------- the balls ---------------- */
  const HOME = lie(),
    N = HOME.length,
    P = new Float32Array(N * 3),
    O = new Float32Array(N * 3),
    V = new Float32Array(N * 3),
    // out on the lawn, and for how long
    out = new Float32Array(N),
    // blown in from outside: the rim does not hold it back
    air = new Uint8Array(N),
    // for how long it has lain still
    still = new Float32Array(N).fill(1),
    // 0 loose, 1 on its way into the trunk, 2 inside it, 3 on the horn
    kept = new Uint8Array(N),
    from = new Float32Array(N * 3),
    kt = new Float32Array(N),
    dip = new THREE.Group(),
    balls = new THREE.InstancedMesh(new THREE.SphereGeometry(R, 11, 7), paper('#ffffff').clone(), N);
  dip.position.set(bx, 0.05, bz);
  dip.userData.live = dip.userData.walkIn = dip.userData.tapWhenVisible = true;
  balls.material.roughness = 0.35;
  balls.castShadow = balls.receiveShadow = true;
  balls.frustumCulled = false;
  dip.add(balls);
  root.add(dip);
  HOME.forEach((h, i) => P.set([h.x, h.y, h.z], i * 3));
  let gay = null;
  const colour = is => {
    if (gay === is) return;
    gay = is;
    const c = new THREE.Color();
    HOME.forEach((h, i) => balls.setColorAt(i, c.set(is ? RAINBOW[h.ring] : i % 3 ? '#eef0f5' : '#dfe3ec')));
    balls.instanceColor.needsUpdate = true;
  };
  const m4 = new THREE.Matrix4(),
    lay = () => {
      for (let i = 0; i < N; i++) {
        const k = kept[i] === 2 ? 0 : kept[i] === 1 ? 1 - 0.55 * Math.max(0, kt[i]) : 1;
        balls.setMatrixAt(i, m4.makeScale(k, k, k).setPosition(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]));
      }
      balls.instanceMatrix.needsUpdate = true;
    };
  colour(false);
  lay();

  /* ---- how they move: each step they fall, and are then pushed out of each other, out of the floor, the rim and whoever is in there ---- */
  const CELL = R * 2,
    W = 40,
    head = new Int32Array(W * W),
    next = new Int32Array(N),
    cell = v => Math.max(0, Math.min(W - 1, Math.floor(v / CELL + W / 2)));
  const asleep = i => still[i] > 0.35;
  const apart = () => {
    head.fill(-1);
    for (let i = 0; i < N; i++) {
      if (kept[i]) continue;
      const c = cell(P[i * 3]) + W * cell(P[i * 3 + 2]);
      next[i] = head[c];
      head[c] = i;
    }
    for (let i = 0; i < N; i++) {
      if (kept[i] || asleep(i)) continue;
      const a = i * 3,
        cx = cell(P[a]),
        cz = cell(P[a + 2]);
      for (let gz = Math.max(0, cz - 1); gz <= Math.min(W - 1, cz + 1); gz++)
        for (let gx = Math.max(0, cx - 1); gx <= Math.min(W - 1, cx + 1); gx++)
          for (let j = head[gx + W * gz]; j >= 0; j = next[j]) {
            if (j === i || (j < i && !asleep(j))) continue;
            const b = j * 3,
              dx = P[b] - P[a],
              dy = P[b + 1] - P[a + 1],
              dz = P[b + 2] - P[a + 2],
              d2 = dx * dx + dy * dy + dz * dz;
            if (d2 >= CELL * CELL || d2 < 1e-9) continue;
            const d = Math.sqrt(d2),
              k = ((CELL - d) / d) * 0.5;
            if (asleep(j) && CELL - d > 0.012) still[j] = 0;
            P[a] -= dx * k;
            P[a + 1] -= dy * k;
            P[a + 2] -= dz * k;
            P[b] += dx * k;
            P[b + 1] += dy * k;
            P[b + 2] += dz * k;
            // (they rub: that is why a heap stays a heap for a while, and her furrow closes slowly)
            for (const e of [0, 2]) {
              const r = (P[b + e] - O[b + e] - (P[a + e] - O[a + e])) * 0.18;
              P[a + e] += r;
              P[b + e] -= r;
            }
          }
    }
  };
  let clack = 0;
  let flung = 0;
  const roll = (feet, dt) => {
    let most = 0;
    flung -= dt;
    O.set(P);
    for (let i = 0; i < N; i++) {
      if (kept[i] || asleep(i)) continue;
      const a = i * 3;
      V[a + 1] -= 9.8 * dt;
      for (let e = 0; e < 3; e++) P[a + e] += V[a + e] * dt;
    }
    for (let it = 0; it < 2; it++) {
      apart();
      for (let i = 0; i < N; i++) {
        if (kept[i]) continue;
        const a = i * 3;
        for (const f of feet) {
          const dx = P[a] - f.x,
            dz = P[a + 2] - f.z,
            d = Math.hypot(dx, dz) || 0.001,
            near = BODY + R;
          if (d > near || P[a + 1] > f.y + TALL) continue;
          const k = (near - d) / d;
          still[i] = 0;
          P[a] += dx * k;
          P[a + 2] += dz * k;
          // (a bow wave: what she runs into comes up as well, and now and then one flies)
          if (it === 0 && f.v > 1.2 && P[a + 1] < 0.75 && (dx * f.u + dz * f.w) / d > 0.4 * f.v) P[a + 1] += dt * Math.min(4, f.v) * (HOME[i].u < 0.12 ? 0.95 : 0.4);
        }
        if (asleep(i)) continue;
        const k = far(P[a], P[a + 2]) || 1e-6,
          edge = 1 - R / 2.9;
        if (air[i]) {
          if (k < edge) air[i] = 0;
          else if (P[a + 1] < RIM && V[a + 1] <= 0) [air[i], out[i]] = [0, 0.01];
        } else if (!out[i] && k > edge) {
          // (only what somebody threw: what she pushes along stays in, however high it piles up)
          if (flung > 0 && P[a + 1] > RIM + 0.42) out[i] = 0.01;
          else {
            P[a] *= edge / k;
            P[a + 2] *= edge / k;
          }
        } else if (!out[i] && P[a + 1] > RIM + 0.35 && flung <= 0) {
          // (above the rim nothing holds a pile up: it leans in, as a heap does, and comes down)
          const lean = edge - (P[a + 1] - RIM - 0.35) * 0.55;
          if (k > lean) {
            P[a] *= 1 - 0.3 * (1 - lean / k);
            P[a + 2] *= 1 - 0.3 * (1 - lean / k);
          }
        } else if (out[i] && k < 1.16 && P[a + 1] < RIM + R) {
          P[a] *= 1.16 / k;
          P[a + 2] *= 1.16 / k;
        }
        const low = out[i] ? R - 0.04 : R;
        if (P[a + 1] < low) P[a + 1] = low;
      }
    }
    for (let i = 0; i < N; i++) {
      if (kept[i] || asleep(i)) continue;
      const a = i * 3,
        fell = V[a + 1],
        lowOut = P[a + 1] <= R + 0.005,
        drag = Math.exp(-(lowOut ? (out[i] ? 1.3 : 3.2) : 0.25) * dt);
      for (let e = 0; e < 3; e++) V[a + e] = Math.max(-7, Math.min(7, (P[a + e] - O[a + e]) / dt));
      V[a] *= drag;
      V[a + 2] *= drag;
      // (squeezed together they well up, but do not shoot up: only what is thrown flies)
      if (flung <= 0 && !air[i] && !out[i] && V[a + 1] > 0.9) V[a + 1] = 0.9;
      // (from high up they bounce)
      if (lowOut && fell < -1.6) {
        V[a + 1] = -fell * 0.45;
        clack++;
      } else if (V[a + 1] > 0 && fell < 0) V[a + 1] *= 0.5;
      const v = Math.abs(V[a]) + Math.abs(V[a + 2]) + Math.abs(V[a + 1]);
      still[i] = v < 0.22 ? still[i] + dt : 0;
      if (asleep(i)) V[a] = V[a + 1] = V[a + 2] = 0;
      most = Math.max(most, v);
    }
    return most;
  };
  /** somebody lands in it at (x, z), from its middle: up they fly */
  const splash = (x, z, big = 1) => {
    busy = 4;
    if (big > 0.4) flung = 0.9;
    alone = 0;
    going = null;
    for (let i = 0; i < N; i++) {
      const a = i * 3,
        dx = P[a] - x,
        dz = P[a + 2] - z,
        d = Math.max(0.12, Math.hypot(dx, dz));
      if (d > 1.9 || kept[i]) continue;
      still[i] = 0;
      const k = big * (1 - d / 2) * (0.55 + 0.9 * HOME[i].u);
      V[a] += (dx / d) * 2.6 * k;
      V[a + 2] += (dz / d) * 2.6 * k;
      V[a + 1] = Math.max(V[a + 1], (P[a + 1] > R * 1.6 ? 5.2 : 2.6) * k);
    }
    sfx.thud(0.4 + 0.3 * big);
    sfx.pop();
  };

  /* ---- they go home: ring by ring from the middle, each with a hop ---- */
  let busy = 0.1,
    alone = 0,
    going = null;
  const home = dt => {
    if (!going) going = { t: 0, from: P.slice(), ring: -1 };
    going.t += dt;
    let left = false;
    const r = Math.min(RAINBOW.length - 1, Math.floor(going.t / 0.3));
    if (r > going.ring) {
      going.ring = r;
      if (S.audible(wx, wz, 11)) sfx.pop();
    }
    HOME.forEach((h, i) => {
      const a = i * 3,
        k = Math.max(0, Math.min(1, (going.t - h.ring * 0.3 - h.u * 0.25) / 0.6)),
        e = k * k * (3 - 2 * k),
        far = Math.hypot(h.x - going.from[a], h.z - going.from[a + 2]);
      if (k < 1) left = true;
      P[a] = going.from[a] + (h.x - going.from[a]) * e;
      P[a + 1] = going.from[a + 1] + (h.y - going.from[a + 1]) * e + Math.sin(k * Math.PI) * Math.min(1.1, 0.12 + far * 0.35);
      P[a + 2] = going.from[a + 2] + (h.z - going.from[a + 2]) * e;
    });
    if (!left) {
      going = null;
      busy = alone = 0;
      stirred = false;
      V.fill(0);
      out.fill(0);
      still.fill(1);
    }
  };

  /* ---------------- a tap: a run and a jump, and her sister after her ---------------- */
  let hold = false,
    jumps = 0,
    stirred = false;
  const leap = (who, to) => ({ who, to, from: [who.x, who.z], t: 0, down: false });
  /** one step of a jump; true once she has sat in it for a while and is up again */
  const fly = (j, dt) => {
    j.t += dt;
    const { who } = j,
      k = Math.min(1, j.t / 0.8);
    who.walking = false;
    if (k < 1) {
      who.x = j.from[0] + (j.to[0] - j.from[0]) * k;
      who.z = j.from[1] + (j.to[1] - j.from[1]) * k;
      who.lift = 4 * 1.35 * k * (1 - k);
      who.poseName = 'up';
      return false;
    }
    if (!j.down) {
      j.down = true;
      who.lift = 0;
      who.view = 'front';
      who.poseName = 'sit';
      splash(who.x - wx, who.z - wz, 1);
      sfx.boing();
      setTimeout(() => sfx.giggle(), 250);
    }
    // (she has gone under up to her chin, and comes up again)
    who.lift = -0.22 * Math.sin(Math.min(1, (j.t - 0.8) / 1.3) * Math.PI);
    if (j.t > 2.2 && who.poseName === 'sit') {
      who.poseName = null;
      who.hopV = 1.8;
    }
    return j.t > 2.5;
  };
  const jump = () => {
    if (S.playing()) return;
    jumps++;
    const side = girl.x < wx ? -1 : 1,
      z = S.zus(),
      along = z && z.out && Math.hypot(z.x - girl.x, z.z - girl.z) < 7,
      hers = leap(girl, [wx + side * 0.7, wz + 0.2]);
    girl.view = 'side';
    girl.face = -side;
    sfx.hop();
    let mine2 = null,
      t = 0,
      done = false,
      done2 = !along;
    S.play({
      name: 'ballenbak',
      rate: 2,
      look: [wx, wz],
      shot: { fx: 1, fz: 1, lag: 0.9, min: 4, rise: 0.4, ly: 0.6, span: 10.5 },
      touch: () => true,
      step(dt) {
        t += dt;
        done = done || fly(hers, dt);
        if (along && !done2) {
          if (!mine2) {
            // (she runs up on the other side; is it too long, she jumps from where she is)
            if (run(z, wx - side * 0.9, wz - B - 0.8, dt, 4) || t > 4) {
              mine2 = leap(z, [wx - side * 0.8, wz - 0.3]);
              z.view = 'front';
              sfx.hop();
            }
          } else done2 = fly(mine2, dt);
        }
        if (!done || !done2) return;
        S.stopPlay();
        for (const q of [girl, along ? z : null]) if (q) [q.poseName, q.lift] = [null, 0];
      }
    });
  };
  const tapBath = () => {
    if (S.playing()) return;
    if (fair.white()) return splash(0, 0, 0.5);
    const dx = girl.x - wx,
      dz = girl.z - wz,
      k = far(dx, dz) || 1,
      to = 1 + 0.95 / B;
    if (k > 1 && k < to + 0.2) return jump();
    S.walkThen(wx + (dx / k) * to, wz + (dz / k) * to, jump, 0.8);
  };
  S.tap(dip, tapBath, 'ballenbak');

  /* ---------------- taken out of it for a while: by the elephant's trunk, and by the unicorn's horn ---------------- */
  /** the `n` loose balls nearest to `tip` go to it, one after the other, and are gone; how many */
  const take = (n, tip) => {
    const near = [];
    for (let i = 0; i < N; i++) if (!kept[i] && !out[i]) near.push([Math.hypot(P[i * 3] - tip[0], P[i * 3 + 2] - tip[2]) - P[i * 3 + 1] * 0.8, i]);
    near.sort((a, b) => a[0] - b[0]);
    near.slice(0, n).forEach(([, i], j) => {
      kept[i] = 1;
      kt[i] = -(j / n) * 0.85;
      from.set(P.subarray(i * 3, i * 3 + 3), i * 3);
    });
    // (what lay on them comes down)
    for (const [d, i] of near) if (d < 1.6) still[i] = 0;
    mouth = tip;
    busy = Math.max(busy, 2);
    stirred = true;
    going = null;
    return Math.min(n, near.length);
  };
  let mouth = [0, 1, 0];
  /** one of them out of the trunk again at `tip`, with speed `v`; false when it is empty */
  const blow = (tip, v) => {
    const i = kept.indexOf(2);
    if (i < 0) return false;
    kept[i] = 0;
    still[i] = 0;
    out[i] = 0;
    P.set(tip, i * 3);
    V.set(v, i * 3);
    // (it comes from outside the ring, over the rim)
    if (far(tip[0], tip[2]) > 1) air[i] = 1;
    busy = Math.max(busy, 3);
    return true;
  };
  const swallow = dt => {
    for (let i = 0; i < N; i++) {
      if (kept[i] !== 1) continue;
      kt[i] += dt / 0.4;
      const k = Math.max(0, kt[i]),
        e = k * k;
      for (let q = 0; q < 3; q++) P[i * 3 + q] = from[i * 3 + q] + (mouth[q] - from[i * 3 + q]) * e;
      P[i * 3 + 1] += Math.sin(k * Math.PI) * 0.25;
      if (k >= 1) {
        kept[i] = 2;
        V.fill(0, i * 3, i * 3 + 3);
        if (Math.random() < 0.4) sfx.pop();
      }
    }
  };
  /* the horn: a ball more for every so long that it wades about */
  let wade = 0,
    shake = 0;
  const horn = [];
  const onHorn = (dt, u, inside) => {
    if (!u) return;
    const p = u.point(HORN, 0.03),
      at = i => [p.x - wx, p.y - 0.05 + 0.1 + i * R * 1.45, p.z - wz];
    if (shake > 0) {
      shake -= dt;
      u.lean = Math.sin(shake * 34) * 0.22;
      if (shake <= 0) {
        u.lean = 0;
        horn.forEach((i, n) => {
          kept[i] = 0;
          still[i] = 0;
          out[i] = inside ? 0 : 0.01;
          V.set([(n - 1) * 1.9, 3.6 + n * 0.7, 1.4 - n], i * 3);
        });
        horn.length = 0;
        busy = Math.max(busy, 3);
        sfx.pop();
      }
    } else if (inside && horn.length < ON_HORN) {
      // (only while it really wades)
      if (near.some(f => f.in && f.v > 0.4)) wade += dt;
      if (wade > 1) {
        wade = 0;
        let best = -1,
          d0 = 1.2;
        for (let i = 0; i < N; i++) {
          const d = Math.hypot(P[i * 3] - p.x + wx, P[i * 3 + 2] - p.z + wz);
          if (!kept[i] && !out[i] && d < d0) [best, d0] = [i, d];
        }
        if (best >= 0) {
          horn.push(best);
          kept[best] = 3;
          sfx.pop();
        }
      }
    } else if (horn.length) {
      // (three of them, or out on the lawn with fewer: a moment, and off with them)
      wade += dt;
      if (wade > 1.1) {
        wade = 0;
        shake = 0.7;
        sfx.neigh(1.3, 0.5);
      }
    }
    horn.forEach((i, n) => P.set(at(n), i * 3));
  };
  /** how high the balls lie at [x, z] */
  const top = (x, z) => {
    let y = R;
    for (let i = 0; i < N; i++) if (!kept[i] && P[i * 3 + 1] < 0.9 && Math.hypot(P[i * 3] - x, P[i * 3 + 2] - z) < R) y = Math.max(y, P[i * 3 + 1]);
    return y;
  };

  /** what has lain on the lawn for a while hops back in, with nobody beside it: or the bath would be empty in the end */
  const back = (dt, feet) => {
    for (let i = 0; i < N; i++) {
      if (!out[i] || kept[i]) continue;
      out[i] += dt;
      if (out[i] < 5 + HOME[i].u * 5) continue;
      const a = i * 3,
        x = P[a],
        z = P[a + 2];
      if (feet.some(f => Math.hypot(f.x - x, f.z - z) < 0.8)) continue;
      // (to its own side of the bath, and in more than one hop from far away)
      const dx = HOME[i].x * 0.8 - x,
        dz = HOME[i].z * 0.8 - z,
        d = Math.hypot(dx, dz),
        k = Math.min(1, 4.2 / d);
      V.set([dx * k * 1.02, 5.3, dz * k * 1.02], a);
      air[i] = 1;
      out[i] = 0;
      still[i] = 0;
      busy = Math.max(busy, 1.5);
      if (Math.random() < 0.3 && S.audible(wx, wz, 11)) sfx.pop();
    }
  };

  /** who was in it, and where, the last time */
  const was = new Map();
  let near = [];
  return {
    step(dt) {
      const white = fair.white();
      colour(!white);
      if (S.where() !== 'regenboog' || !dt) return;
      const feet = [];
      for (const f of [girl, S.uni, S.zus()?.out && S.zus()]) {
        if (!f || f.away || Math.abs(f.y || 0) > 0.35) continue;
        const x = f.x - wx,
          z = f.z - wz,
          k = far(x, z),
          old = was.get(f);
        was.set(f, { x, z, k });
        if (k > 1.5) continue;
        // (over the rim with a hop)
        if (old && old.k > 1.06 && k <= 1.06 && !(f.lift > 0.05) && !S.playing()) {
          f.hopV = 2.1;
          sfx.hop();
          setTimeout(() => splash(f.x - wx, f.z - wz, 0.26), 330);
        } else if (old && old.k < 1.0 && k >= 1.0 && !S.playing()) f.hopV = 2.1;
        if (old) {
          const u = (x - old.x) / dt,
            w = (z - old.z) / dt;
          feet.push({ x, z, y: Math.max(0, f.lift || 0), u, w, v: Math.min(6, Math.hypot(u, w)), in: k < 1.05, f });
        }
      }
      near = feet;
      const inside = feet.some(f => f.in);
      if (inside || feet.some(f => f.v > 0.1)) busy = Math.max(busy, 1.5);
      if (inside) stirred = true;
      if (!white) onHorn(dt, S.uni && !S.uni.away ? S.uni : null, feet.find(f => f.in && f.f === S.uni));
      alone = inside || hold || horn.length ? 0 : alone + dt;
      if (going || (alone > LEAVE && (stirred || out.some(o => o > 0)))) {
        if (!inside) {
          home(dt);
          return lay();
        }
        going = null;
        V.fill(0);
        still.fill(0);
      }
      swallow(dt);
      back(dt, feet);
      if (busy <= 0) return;
      busy -= dt;
      clack = 0;
      const n = Math.min(3, Math.max(1, Math.ceil(dt * 70)));
      let most = 0;
      for (let i = 0; i < n; i++) most = roll(feet, Math.min(0.016, dt / n));
      if (most > 1.2) busy = Math.max(busy, 0.5);
      if (clack && Math.random() < 0.5) sfx.tick();
      lay();
    },
    /** for whoever plays along: in the ring's own measure, from its middle */
    pit: { at: [bx, bz], A, B, R, take, blow, splash, top, feet: () => near, full: () => kept.reduce((n, k) => n + (k === 2 || k === 1), 0), hold: is => (hold = is) },
    toys: { ballenbak: { state: () => ({ jumps, balls: N, out: out.filter(o => o > 0).length, stirred, going: !!going, awake: still.filter(q => q <= 0.35).length, horn: horn.length, inside: kept.filter(q => q === 2).length }), jump } },
    spots: { ballenbak: [bx, 0.15, bz] }
  };
}
