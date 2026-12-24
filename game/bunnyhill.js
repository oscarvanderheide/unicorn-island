// The meadow's rabbit hill: a smooth green hump with two holes in it on the south lawn, where the rabbits live. She can walk
// all over it. Only the shy one flees when she comes near: down its hole, and it peeks out of the other one. The other three
// stay where they sit, and each does something of its own when tapped, a step further with every tap:
//   the sleepy one   flops over on its side as rabbits do; one eye open; up again
//   the digger       digs, the earth flying out behind it; deeper, till only its behind sticks out; up with a carrot
//   the washer       washes one ear, held down before its face; hides its eyes behind both; they spring up
//   walk over a hole whoever is down there pops up under her and bumps her into a little jump
//   tap a hole       she bends down to look in it. Behind her the others creep up to watch; she looks round and there is
//                    nobody (all three went down the other hole); she looks in again and the shy one comes up nose to nose
import { THREE, paper, slab, blob } from './kit.js';
import { ANIMALS2 } from './animals2.js';

/** where the hill lies (the set's measure), how far it reaches and how high it is */
export const HILL = { x: 28.6, z: 5.0, rx: 2.5, rz: 1.8, h: 0.9 };

/** how much the hill lifts the ground at (x, z), the set's measure. Level at its foot and on its top: no edge to see */
export function hillRise(x, z) {
  const r2 = ((x - HILL.x) / HILL.rx) ** 2 + ((z - HILL.z) / HILL.rz) ** 2;
  return r2 < 1 ? HILL.h * (1 - r2) ** 1.6 : 0;
}

// the holes, as parts of the hill's half width and half depth from its middle: one in front, one at the side
const HOLES = [
  [-0.36, 0.5],
  [0.56, 0.12]
];
// where the three who stay sit, as parts of the same: on top, at the right foot, at the left foot
const HOMES = { slaper: [0.02, -0.16], graver: [0.98, 0.72], wasser: [-1.02, 0.16] };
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

  // the shy one, and the three who stay put
  const bunnies = ['bang', 'slaper', 'graver', 'wasser'].map((who, i) => {
    const f = S.figure('konijn' + (i + 1), ANIMALS2.heuvelkonijn),
      u = HOMES[who],
      b = {
        f,
        who,
        home: u ? S.at([HILL.x + u[0] * HILL.rx, HILL.z + u[1] * HILL.rz]) : null,
        side: who === 'graver' ? -1 : 1,
        hole: i ? 1 : 0,
        mode: 'sit',
        step: 0, // (how far its own joke has come: 0 at rest)
        t: 0,
        from: null,
        to: null,
        then: null,
        wait: 0
      };
    f.underfoot = true;
    f.noAside = true;
    f.face = b.side;
    [f.x, f.z] = b.home || beside(holes[0]);
    f.act = tick => {
      f.tilt = 0;
      f.setFrame(
        b.mode === 'peek'
          ? 3
          : b.mode === 'hop'
            ? b.t < 0.2
              ? 1
              : 2
            : b.step
              ? pose(b, tick)
              : f.hop > 0
                ? 1
                : tick % 40 < 3
                  ? 2
                  : 0
      );
    };
    f.onTap = () => {
      if (joke) return;
      if (b.home) return b.mode === 'sit' ? further(b) : undefined;
      if (b.mode === 'peek') dive(b, 0);
      else if (b.mode === 'sit') dive(b, 0.35);
      f.hopV = 2.4;
      sfx.peep();
    };
    return b;
  });

  /* ---------------- the jokes of the three who stay ---------------- */
  const EARTH = ['#c29a68', '#8f6c49', '#e6c98f'];
  /** the drawing for how far its joke is */
  function pose(b, tick) {
    if (b.who === 'slaper') {
      b.f.tilt = b.step === 1 ? 0.02 * Math.sin(b.t * 2.4) : 0;
      return b.step === 1 ? 4 : 5;
    }
    if (b.who === 'graver') {
      if (b.step === 1) return tick % 8 < 4 ? 6 : 2;
      if (b.step === 2) {
        b.f.tilt = 0.12 * Math.sin(b.t * 13);
        return 7;
      }
      return tick % 14 < 7 ? 8 : 0;
    }
    b.f.tilt = b.step === 1 ? 0.05 * Math.sin(b.t * 9) : 0;
    return b.step === 1 ? 9 : 10;
  }
  /** a tap: the next beat, and after the last one back to rest */
  function further(b) {
    b.step++;
    b.t = 0;
    b.dug = 0;
    const { f } = b;
    if (b.who === 'slaper') {
      if (b.step === 1) (sfx.thud(0.4), (f.hopV = 1.2));
      else if (b.step === 2) sfx.squeak();
    } else if (b.who === 'graver') {
      if (b.step === 3) carrot(b);
    } else if (b.step === 1) sfx.squeak();
    else if (b.step === 2) sfx.peep();
    if (b.step > (b.who === 'graver' ? 3 : 2)) rest(b, true);
  }
  function carrot(b) {
    b.f.hopV = 3.2;
    sfx.boing();
    S.confetti(b.f.x, (b.f.y || 0) + 0.2, b.f.z + 0.05, EARTH, 12, undefined, 2.4);
  }
  /** up it gets, and it is itself again */
  function rest(b, glad) {
    if (glad) {
      b.f.hopV = 3;
      if (b.who === 'graver') sfx.munch();
      else sfx.boing();
      if (b.who === 'wasser') S.confetti(b.f.x, (b.f.y || 0) + 0.6, b.f.z + 0.05, ['#fbf7ee', '#cfeaf0'], 6, undefined, 1.4);
    }
    b.step = 0;
    b.t = 0;
  }
  /** its joke going on by itself between two taps; left alone it comes to rest */
  function ownWork(b, dt) {
    const every = s => Math.floor(b.t / s) !== Math.floor((b.t - dt) / s);
    if (b.who === 'graver' && b.step < 3) {
      if (every(b.step === 1 ? 0.28 : 0.2)) {
        // (out behind it, as a dog does)
        S.confetti(b.f.x - b.f.face * 0.24, (b.f.y || 0) + 0.12, b.f.z + 0.04, EARTH, b.step === 1 ? 3 : 5, undefined, 1.6);
        if (every(0.6)) sfx.rustle();
      }
      // (it does not stop halfway: a while of digging and it has its carrot, tapped or not)
      if (b.t > (b.step === 1 ? 2.6 : 2.2)) further(b);
    } else if (b.who === 'graver') {
      if (every(0.8)) sfx.munch();
      if (b.t > 4.5) rest(b, false);
    } else if (b.who === 'slaper' && b.step === 1) {
      if (b.t > 9) rest(b, false);
    } else if (b.t > (b.who === 'slaper' ? 5 : 3.6)) rest(b, b.who === 'wasser');
  }

  /** beside a hole, a little towards us: where the shy one sits */
  function beside(h) {
    return [h.x + (h.i % 2 ? 0.42 : -0.42), h.z + 0.12];
  }
  const taken = (i, me) => bunnies.some(q => q !== me && !q.home && q.hole === i);
  const hop = (b, to, dur, then) => {
    b.step = 0;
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
      return;
    }
    hop(b, [h.x, h.z + 0.02], Math.max(0.28, Math.hypot(h.x - b.f.x, h.z - b.f.z) / 5), 'down');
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
  /** the three go back to where they always sit: out of the hole one after another, or over the grass */
  const homeward = () => {
    let k = 0;
    for (const b of bunnies)
      if (b.home) {
        if (b.mode === 'down') ((b.t = 0), (b.wait = 0.3 + 0.55 * k++));
        else if (b.mode === 'hop' && b.then === 'down') continue;
        else if (Math.hypot(b.f.x - b.home[0], b.f.z - b.home[1]) > 0.05) hop(b, b.home, 0.6, 'sit');
      } else if (b.mode !== 'down' && b.mode !== 'peek') dive(b, 0);
  };
  const stopJoke = () => {
    if (!joke) return;
    if (joke.at) {
      girl.lean = 0;
      if (joke.pose !== 'hold') girl.poseName = null;
    }
    homeward();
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
    const mine = bunnies[0],
      others = bunnies.slice(1);
    if (was === 0) {
      looks++;
      j.pose = girl.poseName === 'hold' ? 'hold' : null;
      bend(true);
      mine.hole = j.h.i;
      if (mine.mode === 'sit' || mine.mode === 'peek') dive(mine, 0);
      for (const b of others) ((b.step = 0), (b.hole = 1 - j.h.i));
    }
    // they creep out behind her back, one after another
    others.forEach((b, k) => {
      if (at(1.0 + k * 0.4)) {
        // (from wherever it sits, over the grass)
        if (b.mode === 'down') ((b.f.x = holes[b.hole].x), (b.f.z = holes[b.hole].z + 0.02));
        hop(b, seats(j.at, j.side)[k], 0.7, 'sit');
        sfx.hop();
      }
    });
    // they see her stir and are off down their holes, just as she looks round
    if (at(2.75)) {
      others.forEach((b, k) => dive(b, 0.01 + k * 0.12));
      sfx.rustle();
    }
    if (at(3.45)) bend(false);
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
    // and there they come again, all three out of that one hole
    if (at(6.3)) homeward();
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
      at: bunnies.map(b => [b.mode, b.hole, b.step, +(b.f.hop || 0).toFixed(2)])
    }),
    step({ dt }) {
      dt = Math.min(dt, 0.05);
      if (Math.hypot(holes[0].x - girl.x, holes[0].z - girl.z) > 14) return;
      if (joke) play(dt);
      // whoever is down a hole she walks over pops up under her
      const on = holes.find(h => Math.hypot(girl.x - h.x, girl.z - h.z) < 0.26);
      if (on && over !== on.i && !joke && girl.walking && !S.riding?.()) {
        girl.hopV = 3.4;
        sfx.hop();
        // (one that is down comes up under her; one already up top stays where it is, never put there out of thin air)
        const b = !taken(on.i) && bunnies.find(q => !q.home && q.mode === 'down');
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
          if (b.step) ownWork(b, dt);
          else if (!joke && !b.home && girl.walking && d < 1.1) dive(b, 0);
          else if (!joke && d < 3 && Math.abs(girl.x - f.x) > 0.2) f.face = girl.x < f.x ? -1 : 1;
        } else if (b.mode === 'wait') {
          if (b.t > b.wait) dive(b, 0);
        } else if (b.mode === 'hop') {
          const k = Math.min(1, b.t / b.dur);
          f.x = b.from[0] + (b.to[0] - b.from[0]) * k;
          f.z = b.from[1] + (b.to[1] - b.from[1]) * k;
          if (k < 1) continue;
          if (b.then === 'down') gone(b, joke && !b.home ? 9 : 0.7);
          else {
            b.mode = 'sit';
            if (joke) f.face = -joke.side;
            else if (b.home) f.face = b.side;
          }
        } else if (b.mode === 'down') {
          if (b.t <= b.wait) continue;
          if (b.home) {
            if (joke && joke.t < 6.3) continue;
            f.x = holes[b.hole].x;
            f.z = holes[b.hole].z + 0.02;
            hop(b, b.home, 0.6, 'sit');
            sfx.hop();
          } else if (!joke) peek(b, holes[1 - b.hole]);
        } else if (b.mode === 'peek' && !joke) {
          // (too near: down it goes; left alone a while: out it hops)
          if (girl.walking && d < 0.9 && over < 0) gone(b, 0.7);
          else if (b.t > 3 && d > 1.6) hop(b, beside(holes[b.hole]), 0.4, 'sit');
        }
      }
    }
  };
}
