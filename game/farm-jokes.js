// What the meadow's animals and its farmer do when they are tapped (docs/characters-plan.md, section 5). Each does what
// such an animal really does, at its own place, and a next tap goes a step further (Oscar, 2026-12-23: "i'd rather the cat
// gets on the roof. and when we interact again, she gets on anotheeer roof, and another, and back, etc."; "all pidgeons
// should fly"). The picture never moves for it
// ("also dont like how camera zooms when we get close to cat dont do that").
// The jokes of the animals that wander are handed to candy.js wanderer; who else has an animal (the bottle, the milking,
// the picnic film) goes first: `off` puts it back as it was.
import { come, run, home, mine } from './sister.js';
import { TURNIP, HOE, MOUSE, NEST, NESTRIM } from './farmcards.js';

const ease = k => k * k * (3 - 2 * k);
/** one step of f to (x, z) at v; true once it is there */
export function go(S, f, x, z, v, dt) {
  const dx = x - f.x,
    dz = z - f.z,
    d = Math.hypot(dx, dz);
  if (d < 0.06) {
    f.walking = false;
    return true;
  }
  const s = Math.min(d, v * dt);
  if (!S.move(f, (dx / d) * s, (dz / d) * s)) {
    f.x += (dx / d) * s;
    f.z += (dz / d) * s;
  }
  f.walking = true;
  if (Math.abs(dx) > 0.04) f.face = Math.sign(dx);
  return false;
}

/* ---------------- the cow, and her calf ---------------- */
/** her big tongue goes up over the girl's face, once, and her hair (or her hat on top of it) stands straight up for a while */
export const lick = S => f => {
  const { girl, sfx } = S;
  let phase = null,
    t = 0,
    spot = null,
    licks = 0,
    withWas = null,
    timer = 0;
  const flat = () => {
    clearTimeout(timer);
    if (!girl.wear?.lik) return;
    const { lik, ...rest } = girl.wear;
    girl.redress(rest);
    sfx.puff();
  };
  const end = () => {
    if (phase === 'lick' && girl.eyes === 'shut') girl.eyes = 'open';
    if (f.with === girl) f.with = withWas;
    phase = null;
  };
  const start = () => {
    if (phase !== 'come') return;
    phase = 'lick';
    t = 0;
    f.face = girl.x < f.x ? -1 : 1;
    girl.face = -f.face;
    girl.view = 'side';
    withWas = f.with;
    f.with = girl;
  };
  return {
    state: () => ({ phase, licks, up: !!girl.wear?.lik }),
    flat,
    tap() {
      if (phase) return;
      // (at her nose: the side the girl is on, or the other one when something stands there)
      const s0 = girl.x < f.x ? -1 : 1,
        side = [s0, -s0].find(s => S.free(f.x + s * 0.94, f.z - 0.06, f.y));
      if (!side || S.playing()) return void sfx.moo();
      phase = 'come';
      t = 0;
      f.face = side;
      spot = [f.x + side * 0.94, f.z - 0.06];
      sfx.moo();
      S.walkThen(...spot, start, 0.3);
    },
    frame: () =>
      phase !== 'lick' ? (phase && t < 0.7 ? 3 : phase ? 0 : null) : t < 0.5 ? 4 : t < 0.95 ? 5 : t < 1.7 ? 6 : 0,
    off: end,
    step(dt) {
      if (!phase) return false;
      const was = t;
      t += dt;
      if (phase === 'come') {
        if (t > 7) end();
        return true;
      }
      if (Math.hypot(girl.x - spot[0], girl.z - spot[1]) > 0.45) {
        end();
        return false;
      }
      if (was < 0.1 && t >= 0.1) sfx.lick();
      if (was < 1 && t >= 1) {
        licks++;
        girl.redress({ ...girl.wear, lik: 1 });
        sfx.boing();
        clearTimeout(timer);
        timer = setTimeout(flat, 22000);
      }
      if (was < 1.8 && t >= 1.8) sfx.giggle();
      if (t > 3.8) end();
      return true;
    }
  };
};
/** the calf learns to moo: a peep, half a moo, and then one so big that it is astonished itself; and its mother answers */
export const learnToMoo = (S, mother) => f => {
  const { sfx } = S;
  let t = -1,
    n = 0;
  return {
    state: () => ({ n, t }),
    busy: () => t >= 0,
    tap() {
      if (t >= 0) return;
      t = 0;
      n = (n % 3) + 1;
    },
    frame: () =>
      t < 0
        ? null
        : n === 1
          ? t < 0.3
            ? 0
            : t < 0.7
              ? 4
              : 0
          : n === 2
            ? t < 0.3
              ? 0
              : t < 1
                ? 5
                : 0
            : t < 0.5
              ? 4
              : t < 1.9
                ? 6
                : t < 3.3
                  ? 7
                  : 0,
    off() {
      t = -1;
      f.tilt = 0;
    },
    step(dt) {
      if (t < 0) return false;
      const was = t,
        at = q => was < q && t >= q;
      t += dt;
      if (n === 1 && at(0.3)) sfx.squeak();
      if (n === 2 && at(0.3)) {
        sfx.squeak();
        setTimeout(() => sfx.calf(), 160);
      }
      if (n === 3) {
        if (at(0.5)) {
          sfx.foghorn();
          sfx.calf();
        }
        // (it shakes with it)
        f.tilt = t > 0.5 && t < 1.9 ? Math.sin(t * 60) * 0.025 : 0;
        if (at(3.1)) mother()?.();
      }
      if (t > (n === 3 ? 5 : 1.5)) {
        f.tilt = 0;
        t = -1;
        return false;
      }
      return true;
    }
  };
};

/* ---------------- the piglets ---------------- */
/** in the mud (at [x, z], the world's measure): a tap and it trots there, rolls over on its back and gets up brown all over;
 *  so it walks about, until a tap or some time later it shakes itself clean, the mud flying round */
export const mudRoll = (S, at) => f => {
  const { sfx } = S,
    BROWN = ['#8a7d6f', '#7F5F45', '#9C7757'];
  let phase = null, // go, roll, up, shake
    t = 0,
    brown = 0,
    rolls = 0;
  const spray = (n, v) => S.confetti(f.x, (f.y || 0) + 0.2, f.z + 0.05, BROWN, n, undefined, v);
  const to = p => {
    phase = p;
    t = 0;
  };
  return {
    state: () => ({ phase, brown: brown > 0, rolls }),
    busy: () => !!phase,
    tap() {
      if (phase) return;
      sfx.oink();
      to(brown > 0 ? 'shake' : 'go');
    },
    frame: tick =>
      phase === 'roll'
        ? 4
        : phase === 'up' || brown > 0
          ? 5 + (f.walking ? 1 + (Math.floor(tick / 3) % 2) : 0)
          : phase === 'go'
            ? 1 + (Math.floor(tick / 2) % 2)
            : null,
    off() {
      phase = null;
      brown = 0;
      f.tilt = 0;
    },
    step(dt) {
      if (!phase) {
        if (brown > 0 && (brown -= dt) <= 0) {
          brown = 1;
          to('shake');
        }
        if (!phase) return false;
      }
      const was = t;
      t += dt;
      if (phase === 'go') {
        if (go(S, f, at[0], at[1], 1.4, dt) || t > 6) {
          to('roll');
          sfx.splash();
          spray(12, 1.8);
        }
      } else if (phase === 'roll') {
        f.walking = false;
        f.tilt = Math.sin(t * 8) * 0.3;
        if (Math.floor(t / 0.55) !== Math.floor(was / 0.55)) {
          sfx.squeak();
          spray(4, 1.1);
        }
        if (t > 2.4) {
          f.tilt = 0;
          rolls++;
          brown = 16;
          sfx.pop();
          spray(6, 1.4);
          to('up');
        }
      } else if (phase === 'up') {
        if (was < 0.5 && t >= 0.5) sfx.oink();
        if (t > 1.6) phase = null;
      } else {
        f.walking = false;
        f.tilt = Math.sin(t * 34) * 0.2;
        if (Math.floor(t / 0.2) !== Math.floor(was / 0.2)) spray(5, 2);
        if (was === 0) sfx.flutter();
        if (t > 1.1) {
          f.tilt = 0;
          brown = 0;
          phase = null;
        }
      }
      return true;
    }
  };
};
/** a wild lap round the mud, as piglets do: its curl pulled straight behind it; it stops short, and the curl springs back.
 *  Every next tap a lap more, up to three. She stands in its way: it turns round and runs back. `c`: the lap's middle and
 *  its two radii */
export const wildLap =
  (S, [cx, cz, rx, rz]) =>
  f => {
    const { girl, sfx } = S;
    let phase = null, // go, run, stop
      t = 0,
      a = 0,
      dir = 1,
      left = 0,
      laps = 0,
      n = 0,
      turned = 0;
    const on = q => [cx + Math.cos(q) * rx, cz + Math.sin(q) * rz];
    return {
      state: () => ({ phase, laps, n }),
      busy: () => !!phase,
      tap() {
        if (phase) return;
        laps = (laps % 3) + 1;
        a = Math.atan2((f.z - cz) / rz, (f.x - cx) / rx);
        dir = Math.random() < 0.5 ? -1 : 1;
        left = Math.PI * 2 * laps;
        phase = 'go';
        t = 0;
        sfx.oink();
      },
      frame: () =>
        phase === 'run' || phase === 'go'
          ? 4 + (Math.floor(t / 0.13) % 2)
          : phase === 'stop'
            ? t > 1.3
              ? 0
              : Math.floor(t / 0.13) % 2
                ? 7
                : t < 0.4
                  ? 6
                  : 0
            : null,
      off() {
        phase = null;
        f.lift = 0;
      },
      step(dt) {
        if (!phase) return false;
        const was = t;
        t += dt;
        if (phase === 'go') {
          if (go(S, f, ...on(a), 2.4, dt) || t > 3) {
            phase = 'run';
            t = 0;
            sfx.squeak();
          }
          return true;
        }
        if (phase === 'run') {
          turned = Math.max(0, turned - dt);
          const v = 3.6 * dt,
            w = Math.hypot(Math.sin(a) * rx, Math.cos(a) * rz),
            da = v / w,
            ahead = on(a + dir * 0.35);
          const inWay = [girl, S.uni].some(
            q => q && !q.away && q.g.visible && Math.hypot(q.x - ahead[0], q.z - ahead[1]) < 0.55
          );
          if (inWay && turned <= 0) {
            dir = -dir;
            turned = 0.6;
            sfx.squeak();
          } else {
            a += dir * da;
            left -= da;
          }
          const [x, z] = on(a);
          if (Math.abs(x - f.x) > 0.002) f.face = x < f.x ? -1 : 1;
          f.x = x;
          f.z = z;
          f.walking = true;
          f.lift = Math.abs(Math.sin(t * 12)) * 0.07;
          if (Math.floor(t / 0.26) !== Math.floor(was / 0.26)) {
            sfx.hop();
            S.confetti(f.x - f.face * 0.2, f.y || 0, f.z, ['#a9b878', '#8fb06c', '#8a7d6f'], 2, undefined, 0.9);
          }
          // (it stops where she can see it, not behind somebody)
          const hidden = [girl, S.uni].some(
            q => q && !q.away && q.z > f.z && q.z < f.z + 2.4 && Math.abs(q.x - f.x) < 0.85
          );
          if ((left <= 0 && !hidden) || left < -5 || t > 14) {
            phase = 'stop';
            t = 0;
            f.lift = 0;
            f.walking = false;
            sfx.boing();
            n++;
          }
          return true;
        }
        if (was < 1.3 && t >= 1.3) sfx.oink();
        if (t > 1.9) phase = null;
        return true;
      }
    };
  };

/* ---------------- the hens ---------------- */
/** she goes to her nest (at [x, z] of the set, `y` its height), sits, squeezes ... and there is an egg; she looks at it and
 *  tells the whole yard. Three eggs, and from then on she sits on them. They lie there until she comes back to the island */
export const layEgg = (S, at, y) => f => {
  const { sfx } = S,
    [nx, nz] = S.at(at),
    nest = S.figure('kippennest', NEST),
    rim = S.figure('kippennest-rand', NESTRIM);
  [nest.x, nest.z, rim.x, rim.z] = [nx, nz - 0.05, nx, nz + 0.05];
  nest.floatY = nest.y = rim.floatY = rim.y = y;
  rim.with = nest;
  nest.with = f;
  let phase = null, // go, sit, look
    t = 0,
    eggs = 0;
  nest.act = () => nest.setFrame(eggs);
  const to = p => {
    phase = p;
    t = 0;
  };
  const me = {
    state: () => ({ phase, eggs }),
    busy: () => !!phase,
    tap() {
      if (phase) return;
      sfx.cluck();
      to('go');
    },
    frame: tick =>
      phase === 'go'
        ? 1 + (Math.floor(tick / 2) % 2)
        : phase === 'sit'
          ? eggs < 3 && t > 0.8 && t < 2.2
            ? 4
            : 3
          : phase
            ? 0
            : null,
    off() {
      phase = null;
      f.tilt = 0;
      f.lift = 0;
      f.with = null;
    },
    step(dt) {
      if (!phase) return false;
      const was = t,
        q = v => was < v && t >= v;
      t += dt;
      if (phase === 'go') {
        if (go(S, f, nx, nz, 1.1, dt) || t > 9) {
          [f.x, f.z] = [nx, nz];
          f.with = nest;
          f.face = S.girl.x < f.x ? -1 : 1;
          to('sit');
        }
        return true;
      }
      if (phase === 'sit') {
        f.walking = false;
        f.lift = 0.07;
        if (eggs >= 3) {
          // (all three warm under her: she shuffles, and stays a while)
          f.tilt = t < 0.8 ? Math.sin(t * 16) * 0.08 : 0;
          if (q(1)) sfx.cluck();
          if (t > 6) me.off();
          return !!phase;
        }
        f.tilt = t > 0.8 && t < 2.2 ? Math.sin(t * 40) * 0.05 : 0;
        if (q(0.9) || q(1.5)) sfx.squeeze();
        if (q(2.2)) {
          sfx.pop();
          eggs++;
          to('look');
        }
        return true;
      }
      // up, a step aside, and there it lies: she looks round at it, and crows about it
      f.tilt = t > 1.3 && t < 3 ? -Math.abs(Math.sin(t * 7)) * 0.16 : 0;
      f.lift = 0;
      if (t < 1) {
        const k = ease(t);
        f.x = nx + 0.72 * k;
        f.z = nz + 0.02;
        f.face = -1;
        if (q(0.05)) f.hopV = 1.6;
      }
      for (const v of [1.4, 1.85, 2.3]) if (q(v)) sfx.cluck();
      if (q(2.75)) sfx.squawk();
      if (t > 3.6) me.off();
      return !!phase;
    }
  };
  return me;
};
/** her dust bath, in the bare hollow (at [x, z], the world's measure): on her side, a wing throwing dust over herself; then
 *  up with every feather on end, and one good shake and she is smooth again */
export const dustBath = (S, at) => f => {
  const { sfx } = S,
    DUST = ['#cdb389', '#bfa277', '#dcc7a2'];
  let phase = null, // go, bathe, fluffy, shake
    t = 0,
    baths = 0;
  const to = p => {
    phase = p;
    t = 0;
  };
  const dust = (n, v) => S.confetti(f.x, (f.y || 0) + 0.15, f.z + 0.05, DUST, n, undefined, v);
  return {
    state: () => ({ phase, baths }),
    busy: () => !!phase,
    tap() {
      if (phase === 'fluffy' && t > 0.8) return to('shake');
      if (phase) return;
      sfx.cluck();
      to('go');
    },
    frame: tick =>
      phase === 'go'
        ? 1 + (Math.floor(tick / 2) % 2)
        : phase === 'bathe'
          ? 5 + (Math.floor(t / 0.28) % 2)
          : phase === 'fluffy'
            ? 7
            : phase === 'shake'
              ? t < 0.8
                ? 7
                : 0
              : null,
    off() {
      phase = null;
      f.tilt = 0;
    },
    step(dt) {
      if (!phase) return false;
      const was = t;
      t += dt;
      if (phase === 'go') {
        if (go(S, f, ...at, 1.1, dt) || t > 9) to('bathe');
      } else if (phase === 'bathe') {
        f.walking = false;
        if (Math.floor(t / 0.56) !== Math.floor(was / 0.56)) {
          dust(8, 1.7);
          sfx.rustle();
        }
        f.tilt = Math.sin(t * 5) * 0.08;
        if (t > 3) {
          baths++;
          sfx.pop();
          f.tilt = 0;
          to('fluffy');
        }
      } else if (phase === 'fluffy') {
        if (was < 0.7 && t >= 0.7) sfx.cluck();
        if (t > 2.6) to('shake');
      } else {
        f.tilt = t < 0.8 ? Math.sin(t * 38) * 0.16 : 0;
        if (was === 0) sfx.flutter();
        if (t < 0.8 && Math.floor(t / 0.2) !== Math.floor(was / 0.2)) dust(9, 2);
        if (t > 1.3) phase = null;
      }
      return true;
    }
  };
};

/* ---------------- the goat ---------------- */
/** up the rock face behind it, from shelf to shelf, a tap a shelf ([[x, z, y], ...], the world's measure, the first one where
 *  it takes off from the grass); on the top one it rears up and calls; the next tap, or after a while, down again */
export const climb = (S, steps) => f => {
  const { sfx } = S;
  let at = 0,
    phase = null, // go, leap, call
    behind = 0, // seconds it still goes round behind the unicorn
    t = 0,
    from = null,
    down = false,
    still = 0,
    n = 0;
  // (how a card turns after the camera, paper.js)
  const turned = () => {
    const [cx, cz] = S.camAt();
    return Math.atan2(cx - f.x, cz - f.z) * 0.85;
  };
  const leap = () => {
    phase = 'leap';
    t = 0;
    from = [f.x, f.z, f.floatY ?? f.y];
    at += down ? -1 : 1;
    n++;
    sfx.hop();
  };
  return {
    state: () => ({ phase, at, n }),
    tap() {
      if (phase) return;
      still = 0;
      if (at === 0) {
        phase = 'go';
        t = 0;
        down = false;
        behind = 0;
        sfx.goat();
      } else {
        down = at === steps.length - 1;
        leap();
      }
    },
    frame: tick =>
      phase === 'go'
        ? 1 + (Math.floor(tick / 2) % 2)
        : phase === 'leap'
          ? t < 0.38
            ? 3
            : 4
          : phase === 'call'
            ? t < 1.2
              ? 3
              : 4
            : at > 0
              ? 4
              : null,
    off() {
      phase = null;
      at = 0;
      f.floatY = undefined;
      f.yaw = null;
    },
    step(dt) {
      if (!phase && !at) return false;
      const was = t;
      t += dt;
      if (phase === 'go') {
        // (the unicorn stands in its way: round behind it)
        const u = S.uni,
          [gx, gz] = steps[0],
          past =
            u &&
            !u.away &&
            u.g.visible &&
            Math.abs(u.z - f.z) < 0.6 &&
            // (once it is past, it is: a hair short of its spot it went round and round for ever)
            Math.abs(gx - f.x) > 0.3 &&
            t < 6 &&
            (u.x - f.x) * (gx - f.x) > 0 &&
            Math.abs(u.x - f.x) < 1.5;
        if (past || behind > 0) {
          if (past && behind <= 0) behind = 1.6;
          behind -= dt;
          if (u && Math.abs(f.z - (u.z - 0.62)) > 0.05) go(S, f, f.x + Math.sign(gx - f.x) * 0.12, u.z - 0.62, 1.6, dt);
          else go(S, f, gx, f.z, 1.6, dt);
          return true;
        }
        if (go(S, f, gx, gz, 1.6, dt) || t > 8) leap();
        return true;
      }
      f.walking = false;
      if (phase === 'leap') {
        const k = Math.min(1, t / 0.55),
          [x, z, y] = steps[at],
          e = ease(k);
        f.x = from[0] + (x - from[0]) * e;
        f.z = from[1] + (z - from[1]) * e;
        // (between two shelves it leaps out and round, clear of the rock's corner and of the shelf over it; its card square to
        // the rock up there, and turned to the camera again as it comes down)
        const rock = at > 0 && from[2] > steps[0][2] + 0.1;
        if (rock) f.z += 0.55 * Math.sin(k * Math.PI);
        f.floatY = f.y = from[2] + (y - from[2]) * e + Math.sin(k * Math.PI) * (down ? 0.3 : 0.5);
        if (at === 1 && !down) f.yaw = turned() * (1 - e);
        else if (at === 0) f.yaw = turned() * e;
        else f.yaw = 0;
        if (Math.abs(x - from[0]) > 0.05) f.face = Math.sign(x - from[0]);
        if (k >= 1) {
          sfx.click();
          still = 0;
          if (at === 0) {
            f.floatY = undefined;
            f.yaw = null;
            phase = null;
            down = false;
          } else if (down) {
            leap();
          } else {
            phase = at === steps.length - 1 ? 'call' : null;
            t = 0;
          }
        }
        return true;
      }
      if (phase === 'call') {
        if (was < 0.3 && t >= 0.3) sfx.goat();
        if (t > 1.8) phase = null;
        return true;
      }
      // (up there it looks about; long enough, and it comes down by itself)
      if ((still += dt) > 25) {
        down = true;
        leap();
      }
      return true;
    }
  };
};

/* ---------------- the farm's peacock ---------------- */
/** a tap opens its fan; a tap while it is open and it rattles all its quills and turns right round, its fluffy white drawers
 *  to the front. Also by itself now and then only the fan, as before. Gives { step(e), state } for the wanderer `p` */
export function proud(S, p) {
  const { sfx } = S,
    f = p.f,
    walk = p.step;
  let fan = 0,
    clock = 9,
    turn = -1,
    turns = 0,
    mine_ = false;
  f.onTap = () => {
    if (f.perched) return sfx.peacock();
    if (turn >= 0) return;
    if (fan > 0.3 && mine_) {
      turn = 0;
      turns++;
      return;
    }
    fan = 6;
    mine_ = true;
    sfx.peacock();
    sfx.flutter();
  };
  f.act = tick => {
    const open = fan > 0 || turn >= 0,
      k = turn < 0 ? 1 : Math.cos(Math.PI * 2 * ease(Math.max(0, Math.min(1, (turn - 0.9) / 2.8))));
    f.setFrame(!open ? (f.walking ? 0 : 0) : turn < 0 && (fan > 5.75 || fan < 0.25) ? 1 : k < 0 ? 3 : 2);
    // (edge on for a moment as it comes round)
    f.mesh.scale.x = open ? Math.max(0.12, Math.abs(k)) : 1;
    // the rattle
    f.tilt = (turn >= 0 && turn < 0.9) || (turn > 1.9 && turn < 2.7) ? (Math.floor(tick) % 2 ? 0.035 : -0.035) : 0;
  };
  f.relocate = () => {
    turn = -1;
    fan = 0;
  };
  p.step = e => {
    const { dt } = e;
    if (turn >= 0) {
      const was = turn;
      turn += dt;
      f.walking = false;
      if (was === 0 || (was < 1.9 && turn >= 1.9)) sfx.rattle();
      if (turn > 4) {
        turn = -1;
        fan = 1.4;
      }
      return;
    }
    if (fan > 0) {
      f.walking = false;
      fan = Math.max(0, fan - dt);
      if (!fan) mine_ = false;
      return;
    }
    if ((clock -= dt) < 0) {
      clock = 14 + Math.random() * 10;
      fan = 3;
      mine_ = false;
    }
    walk(e);
  };
  p.state = () => ({ fan, turn, turns, frame: f.frame, at: [f.x, f.z] });
  return p;
}

/* ---------------- the farmer and the enormous turnip ---------------- */
/** o: { farmer (the figure), at: [x, z] the turnip, y, act (his hoeing: tick => frame), mouseFrom, sisterFrom } in the set's
 *  measure. He leaves his hoe standing where he was at work, and goes back to it. One tap, one more to pull: he, she, her sister, and then her unicorn; who has no unicorn yet gets the
 *  field mouse from between the rows. The last one does it. She walks off: they stop */
export function enormousTurnip(S, o) {
  const { girl, sfx } = S,
    f = o.farmer,
    [tx, tz] = S.at(o.at),
    [mx, mz] = S.at(o.mouseFrom),
    DOWN = -0.86,
    turnip = S.figure('raap', TURNIP),
    hoe = S.figure('schoffel', HOE),
    mouse = S.figure('veldmuis', MOUSE),
    SPOT = { boer: tx + 0.62, girl: tx + 1.32, zus: tx + 1.95, uni: tx + 2.72, muis: tx + 2.34 };
  [turnip.x, turnip.z] = [tx, tz - 0.03];
  turnip.floatY = turnip.y = o.y + DOWN;
  hoe.g.visible = mouse.g.visible = false;
  hoe.with = f; // (he pulls it out of the soil again where it stands)
  [mouse.x, mouse.z] = [mx, mz];
  S.solid({ x: o.at[0], z: o.at[1], r: 0.34 });
  let hx = f.x,
    hz = f.z, // (where he was hoeing)
    phase = null, // walk, heave, wait, join, pop, sat, cheer, home
    t = 0,
    crew = 0, // how many pull
    pulls = 0,
    out = 0, // seconds since it came out; 0 while it is planted
    grown = 1,
    wave = 0,
    knock = 0,
    again = false,
    help = null,
    aside = false, // the unicorn has stepped out from in front of them
    lane = 0; // the z along which the last one comes round the row
  const me = {},
    sister = {
      // (sister.js: her card is set straight every frame; what the pull does to her comes after that)
      stepSister: () => {
        const z = S.zus();
        if (z && z.owner === sister) bend(z, 3);
      }
    };
  const to = p => {
    phase = p;
    t = 0;
  };
  const uniHere = () => S.uni && !S.uni.away && S.uni.g.visible;
  const haul = () => {
    // two long pulls: 0 upright, 1 leaning right back
    if (phase !== 'heave') return 0;
    const k = (t % 1.1) / 1.1;
    return k < 0.6 ? ease(k / 0.6) : 1 - ease((k - 0.6) / 0.4);
  };
  /** how one of them (the n-th) stands: pulling, or sat on the ground */
  const bend = (q, n) => {
    if (!q || crew < n) return;
    if (phase === 'heave' || phase === 'wait' || phase === 'join') {
      q.lean = -haul() * 0.3;
      if (q.kid) q.poseName = 'hold';
    } else if (phase === 'pop' || phase === 'sat') {
      q.lean = 0.0;
      if (q.kid) {
        q.poseName = 'sit';
        q.lift = q.kid === 'anna' ? 0 : -0.05;
      }
    }
  };
  const upright = q => {
    if (!q) return;
    q.lean = 0;
    q.lift = 0;
    if (q.kid) q.poseName = null;
    if (q.with && q.with.isTurnip) q.with = null;
  };
  const letGo = () => {
    if (crew >= 2) upright(girl);
    const z = S.zus();
    if (mine(S, sister)) {
      upright(z);
      home(S, sister, 1);
    }
    if (help === 'uni') upright(S.uni);
    upright(f);
    f.with = girl.with = null;
    S.hands.free(me);
  };
  const end = () => {
    if (!phase || phase === 'home') return;
    letGo();
    if (help !== 'muis') help = null;
    crew = 0;
    aside = false;
    to('home');
  };
  const heave = () => {
    to('heave');
    pulls++;
  };
  const joinGirl = () => {
    to('join');
    S.walkThen(
      SPOT.girl,
      tz,
      () => {
        if (phase !== 'join' || crew !== 1) return;
        S.hands.take(me, end);
        girl.x = SPOT.girl;
        girl.z = tz;
        girl.face = -1;
        girl.view = 'side';
        girl.walking = false;
        girl.with = f;
        crew = 2;
        heave();
      },
      0.3
    );
  };
  const tap = () => {
    if (S.playing()) return;
    if (out) {
      // (out of the ground: he shows how it sounds)
      knock = Math.max(knock, 1.2);
      return void sfx.thud();
    }
    if (grown < 1) {
      wave = 1.6;
      return void sfx.hello();
    }
    if (!phase) {
      [hx, hz] = [f.x, f.z];
      [hoe.x, hoe.z] = [hx - 0.4, hz + 0.1];
      to('walk');
      return void sfx.hello();
    }
    if (phase !== 'wait') {
      if (phase === 'heave' && t > 0.5) again = true;
      return;
    }
    if (crew === 1) joinGirl();
    else if (crew === 2) {
      to('join');
      const z = come(S, sister, S.at(o.sisterFrom), { far: 6 });
      if (!z) {
        crew = 3;
        return tap();
      }
      z.onTap = tap;
      sfx.giggle();
    } else {
      help = uniHere() ? 'uni' : 'muis';
      to('join');
      if (help === 'muis') {
        [mouse.x, mouse.z] = [mx, mz];
        mouse.g.visible = true;
        mouse.hopV = 2.4;
        sfx.squeak();
      } else sfx.neigh();
    }
  };
  f.onTap = turnip.onTap = mouse.onTap = tap;
  f.act = tick => {
    const away = !!phase;
    if (phase === 'walk' || phase === 'home') f.setFrame(f.walking ? 4 + (Math.floor(tick / 3) % 2) : 11);
    else if (phase === 'pop' || phase === 'sat') f.setFrame(7);
    else if (phase === 'cheer') f.setFrame(11);
    else if (phase === 'wait') f.setFrame(t > 0.5 && t < 2 ? 8 : 6);
    else if (away) f.setFrame(6);
    else if (wave > 0 || knock > 0) f.setFrame(wave > 0 ? 12 : 0);
    else f.setFrame(o.act(tick));
    hoe.g.visible = away;
    mouse.setFrame(
      mouse.walking
        ? 1 + (Math.floor(tick / 2) % 2)
        : phase === 'heave'
          ? 3
          : phase === 'pop' || phase === 'sat'
            ? 4
            : 0
    );
  };
  return {
    state: () => ({ phase, crew, pulls, out, grown, help, waiting: phase === 'wait' }),
    /** the farmer's hoeing stands still while he is at it */
    busy: () => !!phase,
    end,
    /** (for tests) the next one is ripe at once */
    ripen() {
      out = 0;
      grown = 1;
    },
    step(e) {
      const dt = Math.min(e.dt, 0.05);
      wave = Math.max(0, wave - dt);
      knock = Math.max(0, knock - dt);
      const was = t,
        q = v => was < v && t >= v;
      t += dt;
      // how it lies: in the ground, up a little as they pull; or out, squashed as it comes down
      if (phase !== 'pop') {
        turnip.floatY = turnip.y = out ? o.y - 0.04 : o.y + DOWN * grown - (1 - grown) * 0.0 + haul() * 0.05 * crew;
        turnip.tilt =
          phase === 'heave' ? Math.sin(t * 22) * 0.03 * haul() : knock > 0 ? Math.sin(knock * 14) * 0.03 * knock : 0;
        turnip.g.scale.setScalar(out ? 1 : 0.35 + 0.65 * grown);
      }
      if (out && !phase) {
        out += dt;
        // (the big one is fetched, and a new one comes up, only while nobody looks)
        if (out > 90 && Math.hypot(girl.x - tx, girl.z - tz) > 16) {
          out = 0;
          grown = 0.05;
        }
      } else if (grown < 1) grown = Math.min(1, grown + dt / 150);
      if (mouse.g.visible && (!phase || phase === 'home') && phase !== 'join') {
        // home between the rows
        if (go(S, mouse, mx, mz, 2.2, dt)) {
          mouse.g.visible = false;
          help = null;
        }
      }
      if (!phase) return;
      if (S.playing()) return end();
      // she goes off, or takes something else in hand: they stop
      if (
        crew >= 2 &&
        phase !== 'home' &&
        phase !== 'cheer' &&
        Math.hypot(girl.x - SPOT.girl, girl.z - tz) > (phase === 'sat' || phase === 'pop' ? 0.5 : 0.3)
      )
        return end();
      if (phase === 'walk') {
        if (go(S, f, SPOT.boer, tz, 1.5, dt)) {
          f.face = -1;
          crew = 1;
          heave();
        }
        return;
      }
      if (phase === 'home') {
        if (go(S, f, hx, hz, 1.3, dt)) {
          f.face = -1;
          phase = null;
        }
        return;
      }
      // (against one another in the row: meant)
      f.with = turnip;
      bend(f, 1);
      if (crew >= 2) {
        bend(girl, 2);
        girl.view = 'side';
        girl.face = -1;
      }
      const u = S.uni,
        z = S.zus();
      if (help === 'uni' && u) {
        u.stay = 2;
        if (crew >= 4) {
          bend(u, 4);
          u.face = -1;
          u.walking = false;
          u.with = z;
        }
      } else if (uniHere() && u.z > tz - 0.1 && u.z < tz + 2.5 && u.x > tx - 1.2 && u.x < SPOT.uni + 0.4) {
        // (it stood in front of them: along the front to the end of the row, where it waits its turn)
        u.stay = 2;
        aside = true;
        go(S, u, SPOT.uni + 0.5, Math.max(u.z, tz + 0.9), 2, dt);
      } else if (aside && uniHere()) {
        u.stay = 2;
        u.walking = false;
        u.face = -1;
      }
      if (crew >= 4 && help === 'muis') bend(mouse, 4);
      if (phase === 'join') {
        if (crew === 1) {
          if (t > 9) end();
        } else if (crew === 2) {
          if (!mine(S, sister)) return end();
          if (run(z, SPOT.zus, tz, dt, 3)) {
            z.view = 'side';
            z.face = -1;
            z.with = girl;
            crew = 3;
            heave();
          } else if (t > 14) end();
        } else {
          const a = help === 'uni' ? u : mouse,
            x = help === 'uni' ? SPOT.uni : SPOT.muis;
          // (round the row on the side it is on, then in at its end)
          const near = Math.abs(a.x - x) < 0.3;
          if (t < dt * 1.5 || !lane) lane = help === 'uni' ? tz + (a.z < tz - 0.2 ? -1.0 : 1.0) : tz + 0.75;
          if (go(S, a, x, near ? tz : lane, help === 'uni' ? 2.6 : 2.4, dt)) {
            if (near) {
              a.face = -1;
              crew = 4;
              heave();
            }
          } else if (t > 12) end();
        }
        return;
      }
      if (phase === 'heave') {
        if (q(0.1) || q(1.2)) {
          sfx.squeeze();
          S.confetti(tx, o.y + 0.1, tz + 0.2, ['#b08b5e', '#9c7553'], 4, undefined, 0.9);
        }
        if (q(0.5) || q(1.6)) sfx.rustle();
        if (crew === 4 && t > 1.75) {
          sfx.pop();
          sfx.whoosh();
          S.confetti(tx, o.y + 0.3, tz + 0.1, ['#b08b5e', '#9c7553', '#6fa35b'], 26, undefined, 2.6);
          for (const p of [f, girl, z, help === 'uni' ? u : null]) if (p) p.hopV = 1.8;
          to('pop');
        } else if (t > 2.2) {
          to('wait');
          if (again) {
            again = false;
            tap();
          }
        }
        return;
      }
      if (phase === 'wait') {
        if (t > 12) end();
        return;
      }
      if (phase === 'pop') {
        // up it flies, and comes down on its own hole
        const k = Math.min(1, t / 0.95),
          y0 = o.y + DOWN;
        turnip.floatY = turnip.y = y0 + (o.y - 0.04 - y0) * k + Math.sin(k * Math.PI) * 1.25;
        turnip.tilt = Math.sin(k * Math.PI * 2) * 0.25;
        if (q(0.25)) sfx.thud();
        if (k >= 1) {
          turnip.tilt = 0;
          out = 0.01;
          sfx.thud();
          turnip.hopV = 1.1;
          to('sat');
        }
        return;
      }
      if (phase === 'sat') {
        if (q(0.5)) sfx.giggle();
        if (q(1.3)) sfx.giggle();
        if (t > 2.4) {
          for (const p of [girl, z, f]) if (p) upright(p);
          to('cheer');
          for (const p of [f, girl, z, help === 'uni' ? u : mouse]) if (p) p.hopV = 2.4;
          S.confetti(tx, o.y + 1.3, tz + 0.1, ['#b98ac6', '#fbf3e6', '#7db067'], 16, undefined, 2.2);
          sfx.cheer();
        }
        return;
      }
      if (phase === 'cheer' && t > 1.2) end();
    }
  };
}
