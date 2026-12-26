// What there is to play with at the fair besides the teacups: the crank of the gumball tower at the end of the street (gumball.js,
// fair-street.js), and the ball bath on the garden's lawn. Both stand there in blank paper from the beginning.
//   the bath     balls that roll out of her way as she walks through, and back into a heap behind her. A tap on it: she takes a run
//                and jumps in, balls fly up, and her sister jumps in after her
//   the tower    a turn of its crank and a gumball rolls to her, round the teacups; chewed, it is a bubble that lifts her off her feet
import { THREE, paper, slab, circlePts, whiteEdge } from './kit.js';
import { gumballs } from './gumball.js';
import { SPOTS } from './fair.js';
import { run } from './sister.js';

const BATH = SPOTS.bath,
  R = 2.3,
  N = 140,
  COLS = ['#fa596e', '#ffbd32', '#6acbc0', '#9168cb', '#fc91bd', '#82b849'];

export function fairPlay(S, fair, tower) {
  const { girl, sfx, root } = S,
    [bx, bz] = BATH,
    [wx, wz] = S.at(BATH);
  /* ---------------- the bath: a round floor with a rim, and loose balls ---------------- */
  const floor = new THREE.Group();
  for (const [r, h, col] of [
    [R + 0.42, 0.05, '#e2525c'],
    [R + 0.12, 0.058, '#fff0cc']
  ])
    floor.add(slab(circlePts(r, 41, 48).map(([a, b]) => [bx + a, bz + b]), h, h, paper(col), whiteEdge));
  // the rim, in blocks of two colours as round a circus ring; so low that she steps over it
  for (let i = 0; i < 28; i++) {
    const [a, b] = [(i / 28) * Math.PI * 2, ((i + 0.94) / 28) * Math.PI * 2],
      at = (r, t) => [bx + Math.cos(t) * r, bz + Math.sin(t) * r];
    floor.add(slab([at(R + 0.08, a), at(R + 0.36, a), at(R + 0.36, b), at(R + 0.08, b)], 0.24, 0.2, paper(i % 2 ? '#fff0cc' : '#e2525c'), whiteEdge));
  }
  const blank = fair.twin(floor);
  root.add(floor, blank);
  const dip = new THREE.Group();
  dip.position.set(bx, 0.058, bz);
  dip.userData.live = dip.userData.walkIn = dip.userData.tapWhenVisible = true;
  const balls = new THREE.InstancedMesh(new THREE.SphereGeometry(0.135, 14, 9), paper('#ffffff').clone(), N);
  balls.material.roughness = 0.3;
  balls.castShadow = balls.receiveShadow = true;
  balls.frustumCulled = false;
  dip.add(balls);
  root.add(dip);
  const pile = Array.from({ length: N }, (_, i) => {
    const r = 0.185 * Math.sqrt(i);
    return { x: r * Math.cos(i * 2.4), z: r * Math.sin(i * 2.4), h: 0, u: 0, v: 0, w: 0, r: 0.125 + ((i * 7) % 11) * 0.0075 };
  });
  let gay = null,
    settle = 3;
  const colour = is => {
    if (gay === is) return;
    gay = is;
    const c = new THREE.Color();
    for (let i = 0; i < N; i++) balls.setColorAt(i, c.set(is ? COLS[i % COLS.length] : i % 3 ? '#eef0f5' : '#dfe3ec'));
    balls.instanceColor.needsUpdate = true;
  };
  const m4 = new THREE.Matrix4();
  /** who is in it: [x, z] from its middle */
  const roll = (feet, dt) => {
    for (const b of pile) {
      let ax = -4 * b.x,
        az = -4 * b.z;
      if (b.h < 0.3)
        for (const [x, z] of feet) {
          const dx = b.x - x,
            dz = b.z - z,
            d = Math.max(0.001, Math.hypot(dx, dz)),
            push = (110 * Math.max(0, 0.58 - d)) / d;
          ax += push * dx;
          az += push * dz;
        }
      const drag = Math.exp(-(b.h > 0.01 ? 0.3 : 2.2) * dt);
      if (b.h > 0.01) ax = az = 0;
      b.u = (b.u + dt * ax) * drag;
      b.v = (b.v + dt * az) * drag;
      b.x += dt * b.u;
      b.z += dt * b.v;
      if (b.h > 0 || b.w > 0) {
        b.w -= 9.8 * dt;
        b.h += b.w * dt;
        if (b.h <= 0) {
          b.h = 0;
          b.w = b.w < -1.4 ? -b.w * 0.42 : 0;
        }
      }
    }
    for (let i = 0; i < N; i++) {
      const a = pile[i];
      for (let j = i + 1; j < N; j++) {
        const b = pile[j],
          near = a.r + b.r,
          dx = b.x - a.x;
        if (dx > near || dx < -near || Math.abs(a.h - b.h) > near) continue;
        const dz = b.z - a.z,
          d = Math.hypot(dx, dz);
        if (d >= near || !d) continue;
        const sep = (near - d) / 2 / d,
          hit = (0.8 * Math.max(0, (a.u - b.u) * dx + (a.v - b.v) * dz)) / (d * d);
        a.x -= dx * sep;
        a.z -= dz * sep;
        b.x += dx * sep;
        b.z += dz * sep;
        a.u -= dx * hit;
        a.v -= dz * hit;
        b.u += dx * hit;
        b.v += dz * hit;
      }
      const r = Math.hypot(a.x, a.z);
      if (r > R) {
        const out = (1.6 * Math.max(0, a.x * a.u + a.z * a.v)) / (r * r);
        a.u -= out * a.x;
        a.v -= out * a.z;
        a.x *= R / r;
        a.z *= R / r;
      }
    }
  };
  const lay = () => {
    pile.forEach((a, i) => balls.setMatrixAt(i, m4.makeScale(a.r / 0.135, a.r / 0.135, a.r / 0.135).setPosition(a.x, a.r + a.h, a.z)));
    balls.instanceMatrix.needsUpdate = true;
  };
  colour(false);
  lay();
  /** somebody lands in it at (x, z), from its middle: up they fly */
  const splash = (x, z, big = 1) => {
    settle = 5;
    for (const b of pile) {
      const dx = b.x - x,
        dz = b.z - z,
        d = Math.max(0.15, Math.hypot(dx, dz)),
        k = big / (0.45 + d);
      b.u += (dx / d) * 1.7 * k;
      b.v += (dz / d) * 1.7 * k;
      b.w = Math.max(b.w, (1.5 + Math.random() * 2.2) * k);
      b.h = Math.max(b.h, 0.01);
    }
    sfx.thud(0.7);
    sfx.boing();
    sfx.pop();
  };

  /* a tap: a run and a jump, and her sister after her */
  let jumps = 0;
  const RUNUP = R + 0.85;
  const leap = (who, to) => ({ who, to, from: [who.x, who.z], t: 0, down: false });
  /** one step of a jump; true once she has sat in it for a while and is up again */
  const fly = (j, dt) => {
    j.t += dt;
    const { who } = j,
      k = Math.min(1, j.t / 0.75);
    who.walking = false;
    if (k < 1) {
      who.x = j.from[0] + (j.to[0] - j.from[0]) * k;
      who.z = j.from[1] + (j.to[1] - j.from[1]) * k;
      who.lift = 4 * 1.05 * k * (1 - k);
      who.poseName = 'up';
      return false;
    }
    if (!j.down) {
      j.down = true;
      who.lift = 0;
      who.view = 'front';
      who.poseName = 'sit';
      splash(who.x - wx, who.z - wz);
      setTimeout(() => sfx.giggle(), 250);
    }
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
      hers = leap(girl, [wx + side * 0.35, wz + 0.1]);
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
      shot: { fx: 1, fz: 1, lag: 0.9, min: 4, rise: 0.36, ly: 0.6, span: 9.5 },
      touch: () => true,
      step(dt) {
        t += dt;
        done = done || fly(hers, dt);
        if (along && !done2) {
          if (!mine2) {
            // (she runs up on the other side; is it too long, she jumps from where she is)
            if (run(z, wx - side * 0.4, wz - R - 0.75, dt, 4) || t > 4) {
              mine2 = leap(z, [wx - side * 0.55, wz - 0.15]);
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
    if (fair.white()) {
      splash(0, 0, 0.7);
      return;
    }
    const a = Math.atan2(girl.z - wz, girl.x - wx),
      far = Math.hypot(girl.x - wx, girl.z - wz);
    if (far > R && far < RUNUP + 0.5) return jump();
    S.walkThen(wx + Math.cos(a) * RUNUP, wz + Math.sin(a) * RUNUP, jump, 0.8);
  };
  S.tap(dip, tapBath, 'ballenbak');

  /* ---------------- the tower's crank ---------------- */
  const gums = gumballs(S, tower, [SPOTS.carousel[0], SPOTS.carousel[1], 3.45]);
  for (const g of tower.faces)
    S.tap(
      g,
      () => {
        if (!fair.white()) return gums.crank();
        // (stiff card: it knocks, and somebody laughs)
        sfx.knock();
        setTimeout(() => sfx.giggle(), 300);
      },
      'kauwgomtoren'
    );

  return {
    step(o) {
      const white = fair.white(),
        dt = o.dt;
      colour(!white);
      gums.step(o);
      if (S.where() !== 'regenboog') return;
      const feet = [];
      for (const f of [girl, S.uni, S.zus()?.out && S.zus()]) {
        if (!f || f.away || (f.lift || 0) > 0.2 || Math.abs(f.y || 0) > 0.35) continue;
        const x = f.x - wx,
          z = f.z - wz;
        if (Math.hypot(x, z) < R + 0.8) feet.push([x, z]);
      }
      if (feet.length) settle = Math.max(settle, 2.5);
      if (settle <= 0) return;
      settle -= dt;
      const n = Math.min(4, Math.max(1, Math.ceil(dt * 90)));
      for (let i = 0; i < n; i++) roll(feet, dt / n);
      lay();
    },
    toys: {
      ballenbak: { state: () => ({ jumps, high: +Math.max(...pile.map(b => b.h)).toFixed(2), gums: gums.state() }), jump }
    },
    spots: { ballenbak: [bx, 0.15, bz], ...gums.spots }
  };
}
