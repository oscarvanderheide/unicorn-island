// The meadow's rabbit hill: a smooth green hump with holes in it on the south lawn, where the rabbits live. She can walk
// all over it.
//   come near a rabbit   it dives into its hole and peeks out of another one, further off
//   walk over a hole     whoever is down there pops up under her and bumps her into a little jump
//   tap a hole           she bends down to look in it. Behind her the others creep out to watch; she looks round and there
//                        is nobody; she looks in again and one comes up nose to nose, and down she sits
import { THREE, paper, slab, blob } from './kit.js';
import { ANIMALS2 } from './animals2.js';

/** where the hill lies (the set's measure), how far it reaches and how high it is */
export const HILL = { x: 12.7, z: 4.35, rx: 2.5, rz: 1.8, h: 0.9 };

/** how much the hill lifts the ground at (x, z), the set's measure. Level at its foot and on its top: no edge to see */
export function hillRise(x, z) {
  const r2 = ((x - HILL.x) / HILL.rx) ** 2 + ((z - HILL.z) / HILL.rz) ** 2;
  return r2 < 1 ? HILL.h * (1 - r2) ** 1.6 : 0;
}

// the holes, as parts of the hill's half width and half depth from its middle: two in front, one at each side, one on top
const HOLES = [
  [-0.42, 0.52],
  [0.34, 0.56],
  [0.66, -0.02],
  [-0.68, -0.08],
  [0.02, -0.12]
];
const UP = new THREE.Vector3(0, 1, 0);

/** G(x, z): the ground's height in the set's measure */
export function bunnyHill(S, root, G) {
  const { sfx, girl } = S;
  const holes = HOLES.map(([u, v], i) => {
    const x = HILL.x + u * HILL.rx,
      z = HILL.z + v * HILL.rz,
      g = new THREE.Group(),
      e = 0.1,
      normal = new THREE.Vector3(G(x - e, z) - G(x + e, z), 2 * e, G(x, z - e) - G(x, z + e)).normalize();
    g.position.set(x, G(x, z) + 0.012, z);
    g.quaternion.setFromUnitVectors(UP, normal);
    // (the earth they threw out, the dark way down, and a lip of earth along its far side)
    for (const [dz, rx, rz, y, col, seed] of [
      [0.03, 0.34, 0.25, 0.0, '#c29a68', 5],
      [-0.035, 0.27, 0.19, 0.008, '#8f6c49', 11],
      [0.0, 0.23, 0.155, 0.016, '#3f2f27', 17]
    ]) {
      const m = slab(blob(0, dz, rx, rz, seed + i, 20, 0.07), y, 0.008, paper(col), paper(col));
      m.userData.walkIn = true;
      g.add(m);
    }
    root.add(g);
    const [wx, wz] = S.at([x, z]);
    return { x: wx, z: wz, y: G(x, z), i, g };
  });

  const bunnies = [0, 1, 2, 3].map(i => {
    const f = S.figure('konijn' + (i + 1), ANIMALS2.konijn),
      b = { f, hole: i, mode: 'sit', t: 0, from: null, to: null, then: null, wait: 0 };
    f.underfoot = true;
    f.noAside = true;
    f.face = i % 2 ? -1 : 1;
    [f.x, f.z] = beside(holes[i]);
    f.act = tick =>
      f.setFrame(
        b.mode === 'peek' ? 3 : b.mode === 'hop' ? (b.t < 0.2 ? 1 : 2) : f.hop > 0 ? 1 : tick % 40 < 3 ? 2 : 0
      );
    f.onTap = () => {
      if (joke) return;
      if (b.mode === 'peek') dive(b, 0);
      else if (b.mode === 'sit') dive(b, 0.35);
      f.hopV = 2.4;
      sfx.peep();
    };
    return b;
  });

  /** beside a hole, a little towards us: where one sits */
  function beside(h) {
    return [h.x + (h.i % 2 ? -0.42 : 0.42), h.z + 0.1];
  }
  const taken = (i, me) => bunnies.some(q => q !== me && q.hole === i);
  /** the free hole furthest from her */
  const away = b =>
    holes
      .filter(h => h.i !== b.hole && !taken(h.i, b))
      .sort((p, q) => Math.hypot(q.x - girl.x, q.z - girl.z) - Math.hypot(p.x - girl.x, p.z - girl.z))[0] ||
    holes[b.hole];
  const hop = (b, to, dur, then) => {
    b.from = [b.f.x, b.f.z];
    b.to = to;
    b.dur = dur;
    b.then = then;
    b.mode = 'hop';
    b.t = 0;
    if (Math.abs(to[0] - b.f.x) > 0.05) b.f.face = Math.sign(to[0] - b.f.x);
    b.f.g.visible = true;
    b.f.hopV = 2.6;
  };
  const gone = (b, wait) => {
    b.mode = 'down';
    b.wait = wait;
    b.t = 0;
    b.f.g.visible = false;
    S.confetti(b.f.x, (b.f.y || 0) + 0.08, b.f.z + 0.05, ['#c29a68', '#e6c98f'], 5, undefined, 1.2);
  };
  /** into its hole, after `delay` */
  function dive(b, delay) {
    const h = holes[b.hole];
    if (b.mode === 'peek') return gone(b, 0.7 + delay);
    if (delay) {
      b.mode = 'wait';
      b.wait = delay;
      b.t = 0;
    } else hop(b, [h.x, h.z + 0.02], 0.28, 'down');
  }
  const peek = (b, h) => {
    b.hole = h.i;
    b.f.x = h.x;
    b.f.z = h.z + 0.04;
    b.f.g.visible = true;
    b.f.hop = 0;
    b.f.hopV = 1.2;
    b.mode = 'peek';
    b.t = 0;
  };

  /* ---------------- looking down a hole ---------------- */
  let joke = null,
    looks = 0;
  /** her unicorn waits on the far side of the hole, out of the way of what goes on behind her back */
  let waiting = null;
  const park = (dt, h, side) => {
    const u = S.uni;
    if (!u.g.visible || u.away || S.riding?.()) return;
    waiting = u;
    u.busy = true;
    const dx = h.x - side * 1.15 - u.x,
      dz = h.z + 0.15 - u.z,
      d = Math.hypot(dx, dz),
      k = Math.min(1, (dt * 3) / Math.max(0.01, d));
    u.x += dx * k;
    u.z += dz * k;
    u.walking = d > 0.06;
    u.face = d > 0.06 ? Math.sign(dx) || 1 : side;
  };
  const free = () => {
    if (!waiting) return;
    waiting.busy = false;
    waiting.walking = false;
    waiting = null;
  };
  const stopJoke = () => {
    if (!joke) return;
    if (joke.at) {
      girl.lean = 0;
      if (joke.pose !== 'hold') girl.poseName = null;
    }
    for (const b of bunnies) if (b.mode !== 'down' && b.mode !== 'peek') dive(b, 0);
    joke = null;
    free();
  };
  /** where the three who watch sit, behind her back */
  const seats = (at, side) => [0, 1, 2].map(k => [at[0] + side * (0.55 + k * 0.45), at[1] + (k - 1) * 0.28 + 0.12]);
  const look = h => {
    // (not from her unicorn's back)
    if (joke || S.riding?.()) return;
    // (she kneels on the side of the hole she comes from, so it is beside her in the picture; on the other side when the
    // hedge or something else leaves no room there for those behind her)
    let side = girl.x < h.x ? -1 : 1;
    const room = k => seats([h.x + k * 0.55, h.z + 0.12], k).every(p => S.free(p[0], p[1]));
    if (!room(side) && room(-side)) side = -side;
    const at = [h.x + side * 0.55, h.z + 0.12];
    joke = { h, side, at: false, t: 0, w: 0, d: Math.hypot(girl.x - at[0], girl.z - at[1]) };
    sfx.rustle();
    S.walkThen(
      at[0],
      at[1],
      () => {
        if (joke) joke.at = [girl.x, girl.z];
      },
      0.9
    );
  };
  holes.forEach((h, i) => S.tap(h.g, () => look(h), 'hol' + (i + 1)));

  /** she bends over the hole, or comes up again */
  const bend = down => {
    if (S.riding?.()) return;
    // (with something in her hands she only leans over: it stays where it is)
    if (joke.pose !== 'hold') girl.poseName = down ? 'sit' : null;
    girl.face = down ? -joke.side : joke.side;
    girl.lean = down ? joke.side * 0.42 : 0;
  };
  function play(dt) {
    const j = joke;
    if (!j.at) {
      // (on her way there; if something stops her, it is forgotten)
      j.w += dt;
      park(dt, j.h, j.side);
      // (sent somewhere else on the way, or stopped short: forgotten)
      const far = Math.hypot(girl.x - j.h.x - j.side * 0.55, girl.z - j.h.z - 0.12);
      if (j.w > 8 || far > j.d + 0.7 || (j.w > 0.6 && !girl.walking)) {
        joke = null;
        free();
      }
      return;
    }
    if (Math.hypot(girl.x - j.at[0], girl.z - j.at[1]) > 0.25) return stopJoke();
    park(dt, j.h, j.side);
    const was = j.t;
    j.t += dt;
    const at = s => was < s && j.t >= s;
    // the three who come to watch, and whoever lives in the hole she looks into
    const mine = bunnies.find(b => b.hole === j.h.i) || bunnies[0],
      others = bunnies.filter(b => b !== mine);
    if (was === 0) {
      looks++;
      j.pose = girl.poseName === 'hold' ? 'hold' : null;
      bend(true);
      for (const b of bunnies) if (b.mode === 'sit' || b.mode === 'peek') dive(b, 0);
    }
    // they creep out behind her back, one after another
    others.forEach((b, k) => {
      if (at(1.0 + k * 0.4)) {
        const h = holes[b.hole];
        b.f.x = h.x;
        b.f.z = h.z + 0.02;
        hop(b, seats(j.at, j.side)[k], 0.6, 'sit');
        sfx.hop();
      }
    });
    // they see her stir and are off down their holes, just as she looks round
    if (at(2.75)) {
      for (const b of others) dive(b, 0);
      sfx.rustle();
    }
    if (at(3.05)) bend(false);
    if (at(4.5)) bend(true);
    if (at(5.4)) {
      mine.hole = j.h.i;
      peek(mine, j.h);
      mine.f.hopV = 3.4;
      sfx.peep();
    }
    if (at(5.7)) {
      girl.lean = 0;
      if (j.pose !== 'hold') girl.poseName = 'sit';
      girl.x += j.side * 0.18;
      j.at = [girl.x, girl.z];
      girl.hopV = 3.2;
      sfx.hop();
      S.confetti(girl.x, girl.y + 1.1, girl.z + 0.05, ['#f4a6c4', '#f2c65c', '#9ed9cf'], 8, S.starGeo, 1.6);
    }
    if (at(6.3)) others.forEach((b, k) => peek(b, holes.filter(h => h.i !== mine.hole)[k]));
    if (j.t > 7.4) {
      if (j.pose !== 'hold') girl.poseName = null;
      girl.lean = 0;
      joke = null;
      free();
    }
  }

  let over = -1;
  return {
    holes,
    state: () => ({
      looks,
      holes: holes.map(h => [h.x, h.y, h.z]),
      joke: joke ? +joke.t.toFixed(2) : null,
      at: bunnies.map(b => [b.mode, b.hole, +(b.f.hop || 0).toFixed(2)])
    }),
    step({ dt }) {
      dt = Math.min(dt, 0.05);
      if (Math.hypot(holes[4].x - girl.x, holes[4].z - girl.z) > 14) return;
      if (joke) play(dt);
      // whoever is down a hole she walks over pops up under her
      const on = holes.find(h => Math.hypot(girl.x - h.x, girl.z - h.z) < 0.26);
      if (on && over !== on.i && !joke && girl.walking && !S.riding?.()) {
        girl.hopV = 3.4;
        sfx.hop();
        // (one that is down comes up under her; one already up top stays where it is, never put there out of thin air)
        const b = !taken(on.i) && bunnies.find(q => q.mode === 'down');
        if (b) {
          peek(b, on);
          b.f.hopV = 3;
        }
        sfx.peep();
      }
      over = on ? on.i : -1;
      for (const b of bunnies) {
        const f = b.f,
          d = Math.hypot(girl.x - f.x, girl.z - f.z);
        b.t += dt;
        if (b.mode === 'sit') {
          if (!joke && girl.walking && d < 1.1) dive(b, 0);
          else if (!joke && d < 3 && Math.abs(girl.x - f.x) > 0.2) f.face = girl.x < f.x ? -1 : 1;
        } else if (b.mode === 'wait') {
          if (b.t > b.wait) hop(b, [holes[b.hole].x, holes[b.hole].z + 0.02], 0.28, 'down');
        } else if (b.mode === 'hop') {
          const k = Math.min(1, b.t / b.dur);
          f.x = b.from[0] + (b.to[0] - b.from[0]) * k;
          f.z = b.from[1] + (b.to[1] - b.from[1]) * k;
          if (k < 1) continue;
          if (b.then === 'down') gone(b, joke ? 9 : 0.7);
          else {
            b.mode = 'sit';
            if (joke) f.face = -joke.side;
          }
        } else if (b.mode === 'down') {
          if (b.t > b.wait && !joke) {
            peek(b, away(b));
          }
        } else if (b.mode === 'peek' && !joke) {
          // (too near: down it goes; left alone a while: out it hops)
          if (girl.walking && d < 0.9 && over < 0) gone(b, 0.7);
          else if (b.t > 3 && d > 1.6) hop(b, beside(holes[b.hole]), 0.4, 'sit');
        }
      }
    }
  };
}
