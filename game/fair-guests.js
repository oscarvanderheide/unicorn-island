// The six guests of the fair's square, once they are in colour (their drawings: fair-folk.js; blank and turning round at the
// surprise: fair-square.js). Each has a joke of its own in three beats, one further with every tap, and then again from the start:
//   zebra      the only one still black and white. Its stripes get a colour one by one; they turn into dots; all of it slides down
//              round its ankles, and springs up again, black
//   giraffe    is thrown an apple, then three, then a whole melon, and all of it is seen going down that neck
//   elephant   blows bubbles from the suds in its tub: a few small ones, a big one, and one as big as itself, which bursts over its head
//   kangaroo   leaps, and popcorn flies from her pouch; till it is empty and her little one looks out; which throws it all up in the air
//   hippo      dances: once round; round till she is giddy; and a great leap, and when she lands everybody hops
//   on stilts  sways far left and right; sinks down till she is no taller than the girls, and waves; and up again
import { THREE } from './kit.js';
import { standCard } from './cardfield.js';
import { FOLK, BITS, GULP } from './fair-folk.js';
import { SPOTS } from './fair.js';

/** who stands where: [name, drawing, [x, z], what it does when it is glad (two drawings), looks to] */
export const GUESTS = [
  ['kangoeroe', FOLK.kangoeroe, [-7.2, 22.3], [5, 0], 1],
  ['giraf', FOLK.giraf, [1.7, 14.3], [18, 0], -1],
  ['nijlpaard', FOLK.nijlpaard, [-1.9, 15.4], [6, 0], -1],
  ['olifant', FOLK.olifant, [-3.9, 16.7], [5, 0], -1],
  ['stelten', FOLK.stelten, [-0.6, 17.2], [8, 0], -1],
  ['zebra', FOLK.zebra, [0.1, 21.9], [11, 0], -1]
];

/** the unwrapping: where each of them stands then, from the middle between the two parcels: close together in a half circle behind
 *  them, open to the camera, the tall ones at the back with a string of flags between them */
export const PARTY = {
  nijlpaard: [-3.05, -0.85],
  olifant: [-1.8, -1.1],
  kangoeroe: [0.1, -1.3],
  zebra: [1.45, -1.05],
  giraf: [-2.35, -1.75],
  stelten: [2.0, -1.8]
};

/** a guest `q` leaps to [x, z] in the world, round the teacups if they are in between; true once there */
export function leap(S, q, x, z, dt) {
  const f = q.f,
    dx = x - f.x,
    dz = z - f.z,
    d = Math.hypot(dx, dz);
  q.hop = ((q.hop || 0) + dt / 0.42) % 1;
  if (d < 0.08) {
    f.lift = 0;
    [f.x, f.z] = [x, z];
    return true;
  }
  const v = Math.min(d, 3.2 * dt),
    [mx, mz] = S.at(SPOTS.carousel);
  f.x += (dx / d) * v;
  f.z += (dz / d) * v;
  const ax = f.x - mx,
    az = f.z - mz,
    r = Math.hypot(ax, az) || 1;
  if (r < 3.05) [f.x, f.z] = [mx + (ax / r) * 3.05, mz + (az / r) * 3.05];
  f.face = Math.sign(dx) || 1;
  // (the tall ones only step)
  f.lift = Math.sin(q.hop * Math.PI) * Math.min(0.34, 0.5 / f.H) * Math.min(1, d * 2);
  q.joy = Math.max(q.joy, 0.2);
  return false;
}

/** guests: [{ f }] as fair-square.js made them, in the order of GUESTS. Each gets `act`: { tap(), step(dt) → the drawing it is in,
 *  or null: nothing going on }, and `at`, how it stands when nothing is */
export function guestActs(S, fair, guests) {
  const { girl, sfx, root } = S;
  const card = (spec, n) =>
    Array.from({ length: n }, () => {
      const m = standCard(spec, spec.size);
      m.visible = false;
      m.userData.walkIn = true;
      root.add(m);
      return { m, on: false };
    });
  const [ox, oz] = S.at([0, 0]);
  const put = (m, x, y, z) => m.position.set(x - ox, y, z - oz);

  /* ---------------- popcorn: it flies, lies about for a while, and is gone ---------------- */
  const corn = card(BITS.popcorn, 44);
  const pop = (x, y, z, n, up) => {
    for (const b of corn) {
      if (!n) break;
      if (b.on) continue;
      n--;
      const a = Math.random() * Math.PI * 2,
        s = 0.5 + Math.random() * 1.3;
      Object.assign(b, { on: true, t: 0, x, y, z, u: Math.cos(a) * s, w: Math.sin(a) * s * 0.6 + 0.35, v: up * (0.7 + Math.random() * 0.5) });
      b.m.visible = true;
    }
    sfx.pop();
  };
  const fall = dt => {
    for (const b of corn) {
      if (!b.on) continue;
      b.t += dt;
      if (b.y > 0.03 || b.v > 0) {
        b.v -= 9 * dt;
        b.x += b.u * dt;
        b.y = Math.max(0.03, b.y + b.v * dt);
        b.z += b.w * dt;
        b.m.rotation.z += b.u * 5 * dt;
        if (b.y <= 0.03 && b.v < -2) b.v *= -0.35;
      }
      put(b.m, b.x, b.y, b.z);
      if (b.t > 6) b.on = b.m.visible = false;
    }
  };

  /* ---------------- bubbles: they drift up and away; a tap and one bursts ---------------- */
  const bubbles = card(BITS.bel, 5);
  const burst = b => {
    if (!b.on) return;
    b.on = b.m.visible = false;
    sfx.pop();
    S.confetti(b.x, b.y + b.r, b.z, ['#cfe8f3', '#fcf8f1', '#f6ddeb'], 6, undefined, 1.4);
  };
  for (const b of bubbles) S.tap(b.m, () => burst(b), 'zeepbel');
  const bubble = (x, y, z, r) => {
    const b = bubbles.find(q => !q.on);
    if (!b) return null;
    Object.assign(b, { on: true, held: true, t: 0, x, y, z, r });
    b.m.visible = true;
    return b;
  };
  const drift = dt => {
    for (const b of bubbles) {
      if (!b.on) continue;
      if (!b.held) {
        b.t += dt;
        b.x += (b.dx + Math.sin(b.t * 1.7) * 0.25) * dt;
        b.y += 0.42 * dt;
        b.z += 0.12 * dt;
        if (b.t > b.life) burst(b);
      }
      b.m.scale.setScalar(Math.max(0.01, b.r * 2));
      put(b.m, b.x, b.y, b.z);
    }
  };

  /* ---------------- what the giraffe is thrown ---------------- */
  const [apple] = card(BITS.appel, 1),
    [melon] = card(BITS.meloen, 1);

  const all = () => [girl, S.uni, S.zus()?.out && S.zus(), ...guests.map(q => q.f)].filter(Boolean);

  /** a joke in beats: beats[i](f, me) gives (t, dt, was) → the drawing now, or null when it is over */
  const joke = (q, beats) => {
    const me = { rest: 0, turn: 0 };
    let n = 0,
      now = null,
      t = 0;
    return {
      me,
      state: () => ({ beat: n, on: !!now, rest: me.rest }),
      tap() {
        if (now) {
          q.f.hopV = Math.max(q.f.hopV || 0, 0.8);
          return;
        }
        now = beats[n](q.f, me);
        n = (n + 1) % beats.length;
        t = 0;
      },
      step(dt) {
        if (!now) return null;
        const was = t;
        t += dt;
        const r = now(t, dt, s => was < s && t >= s);
        if (r === null) {
          now = null;
          me.turn = 0;
          q.f.floatY = undefined;
          q.f.lean = 0;
        }
        return r;
      }
    };
  };

  const JOKES = {
    zebra: [
      (f, me) => {
        me.rest = 5;
        return (t, dt, at) => {
          for (let i = 0; i < 5; i++) if (at(i * 0.26 + 0.01)) sfx.note([392, 440, 523, 587, 659][i]);
          if (at(1.3)) {
            f.hopV = 1.8;
            sfx.chime();
          }
          return t > 1.7 ? null : Math.min(5, 1 + Math.floor(t / 0.26));
        };
      },
      (f, me) => {
        me.rest = 6;
        return (t, dt, at) => {
          if (at(0.01) || at(0.36)) sfx.swish(1);
          if (at(0.8)) {
            sfx.pop();
            f.hopV = 1.6;
          }
          return t < 0.8 ? 7 + (Math.floor(t / 0.1) % 2) : t < 1.4 ? 6 : null;
        };
      },
      (f, me) => {
        me.rest = 0;
        return (t, dt, at) => {
          if (at(0.01)) sfx.swish(2);
          if (at(0.6)) sfx.thud(0.4);
          if (at(1)) sfx.giggle();
          if (at(3.1)) {
            f.hopV = 2.6;
            sfx.boing();
          }
          return t < 0.6 ? 7 + (Math.floor(t / 0.1) % 2) : t < 1.5 ? 9 : t < 2.2 ? 10 : t < 3.1 ? 9 : t < 3.9 ? 11 : null;
        };
      }
    ],
    giraf: (() => {
      const thrown = (f, what, t, T) => {
        // (from her hands up to its mouth)
        const k = Math.min(1, t / T),
          [x, y, z] = [f.x + f.face * 0.46, 2.2, f.z + 0.15];
        what.m.visible = k < 1;
        if (k >= 1) return;
        what.m.rotation.z = -k * 5;
        put(what.m, girl.x + (x - girl.x) * k, 1 + (y - 1) * k + 5.5 * k * (1 - k), girl.z + 0.1 + (z - girl.z - 0.1) * k);
      };
      const lump = (t, from, T, first) => (t < from ? null : first + Math.min(GULP - 1, Math.floor(((t - from) / T) * GULP)));
      const FLY = 0.75;
      return [
        () => (t, dt, at) => {
          if (at(0.01)) sfx.hop();
          thrown(f0(), apple, t, FLY);
          if (at(FLY)) sfx.pop();
          if (at(1.4)) sfx.gulp();
          if (at(2.7)) sfx.boing();
          return t < FLY ? 1 : t < 1.4 ? 2 : t < 2.7 ? lump(t, 1.4, 1.3, 3) : t < 3.4 ? 18 : null;
        },
        () => (t, dt, at) => {
          // (three in a row, quick)
          const i = Math.min(2, Math.floor(t / 1.35)),
            u = t - i * 1.35;
          for (let j = 0; j < 3; j++) {
            if (at(j * 1.35 + 0.01)) sfx.hop();
            if (at(j * 1.35 + 0.5)) sfx.gulp();
          }
          if (t < 4.05) thrown(f0(), apple, u, 0.5);
          if (at(4.05)) sfx.boing();
          return t < 4.05 ? (u < 0.5 ? 1 : lump(u, 0.5, 0.85, 3)) : t < 4.8 ? 18 : null;
        },
        f => (t, dt, at) => {
          if (at(0.01)) sfx.hop();
          thrown(f, melon, t, 0.95);
          if (at(0.95)) sfx.thud(0.5);
          if (at(1.7)) sfx.gulp();
          if (at(4.3)) {
            sfx.boing();
            f.hopV = 1.2;
          }
          if (at(5.6)) {
            sfx.burp();
            f.hopV = 2;
          }
          if (at(6.1)) sfx.giggle();
          // (halfway it sticks, and it has to wriggle)
          f.lean = t > 2.6 && t < 3.6 ? Math.sin(t * 22) * 0.05 : 0;
          const k = t < 2.6 ? (t - 1.7) / 1.8 : t < 3.6 ? 0.5 : 0.5 + (t - 3.6) / 1.4;
          return t < 0.95 ? 1 : t < 1.7 ? 2 : t < 4.3 ? 3 + GULP + Math.min(GULP - 1, Math.floor(k * GULP)) : t < 6 ? 17 : t < 6.8 ? 18 : null;
        }
      ];
      function f0() {
        return guests[GUESTS.findIndex(g => g[0] === 'giraf')].f;
      }
    })(),
    olifant: (() => {
      const blow = (sizes, T, big) => f => {
        let made = 0,
          b = null;
        const tip = () => [f.x + f.face * 0.5, 1.1, f.z + 0.12];
        return (t, dt, at) => {
          if (at(0.01)) sfx.gulp();
          if (t < 0.6) return 1;
          if (t < 1) return 2;
          const u = t - 1,
            i = Math.floor(u / T);
          if (i < sizes.length) {
            if (made <= i) {
              made = i + 1;
              b = bubble(...tip(), 0.02);
              sfx.note(330 + i * 90);
            }
            const k = Math.min(1, (u - i * T) / (T * 0.85));
            if (b) {
              b.r = Math.max(0.02, sizes[i] * k);
              if (big && k >= 1) b.r += Math.sin(t * 40) * 0.015;
              if (k >= 1 && !big && b.held) Object.assign(b, { held: false, dx: f.face * (0.25 + i * 0.12), life: 4 + i });
            }
            if (big && k > 0.6) f.lean = -f.face * 0.08;
            return 3;
          }
          if (!big) return u < sizes.length * T + 0.8 ? 5 : null;
          const v = u - sizes.length * T;
          if (b) {
            burst(b);
            b = null;
            f.lean = 0;
            sfx.boing();
            S.confetti(f.x + f.face * 0.4, 1.3, f.z + 0.2, ['#f7fbff', '#e6f0f7'], 14, undefined, 2);
            setTimeout(() => sfx.giggle(), 700);
          }
          if (v < 1.9) return 4;
          f.lean = v < 2.6 ? Math.sin(v * 34) * 0.09 : 0;
          return v < 2.6 ? 4 : v < 3.4 ? 5 : null;
        };
      };
      return [blow([0.16, 0.2, 0.17], 0.55, false), blow([0.42], 1.3, false), blow([0.86], 2.4, true)];
    })(),
    kangoeroe: (() => {
      const from = f => [f.x + f.face * 0.2, 0.75, f.z + 0.15];
      const leap = (f, t, at, s, v, n) => {
        if (at(s)) {
          f.hopV = v;
          sfx.boing();
        }
        if (at(s + 0.16)) pop(from(f)[0], from(f)[1] + 0.4, from(f)[2], n, 3);
      };
      return [
        f => (t, dt, at) => {
          leap(f, t, at, 0.25, 3.4, 9);
          return t < 0.25 ? 1 : t < 0.8 ? 2 : t < 1 ? 1 : t < 1.6 ? 5 : null;
        },
        (f, me) => (t, dt, at) => {
          me.rest = 3;
          leap(f, t, at, 0.25, 3.4, 9);
          leap(f, t, at, 1.15, 4.2, 12);
          if (at(3)) {
            sfx.pop();
            sfx.squeak();
          }
          return t < 0.25 ? 1 : t < 0.85 ? 2 : t < 1.15 ? 1 : t < 1.85 ? 2 : t < 2 ? 1 : t < 3 ? 6 : t < 3.8 ? 3 : null;
        },
        (f, me) => (t, dt, at) => {
          me.rest = 0;
          for (const s of [0.2, 0.6, 1]) if (at(s)) pop(...from(f), 8, 4.4);
          if (at(0.3)) sfx.giggle();
          return t < 1.7 ? (Math.floor(t / 0.2) % 2 ? 4 : 3) : t < 2.4 ? 5 : null;
        }
      ];
    })(),
    nijlpaard: [
      (f, me) => (t, dt, at) => {
        if (at(0.01)) sfx.chime();
        for (let i = 0; i < 4; i++) if (at(0.1 + i * 0.35)) sfx.note([523, 659, 784, 1047][i]);
        me.turn = t < 1.5 ? Math.sin((Math.min(1, t / 1.5) * Math.PI) / 2) * Math.PI * 2 : 0;
        return t < 1.5 ? 1 : t < 2.3 ? 6 : null;
      },
      (f, me) => (t, dt, at) => {
        for (let i = 0; i < 9; i++) if (at(0.05 + i * 0.24)) sfx.note([523, 659, 784][i % 3] * (1 + i * 0.03));
        me.turn = t < 2.3 ? (t / 2.3) ** 1.7 * Math.PI * 10 : 0;
        if (at(2.3)) sfx.squeak();
        if (at(3.6)) sfx.giggle();
        f.lean = t > 2.3 && t < 4 ? Math.sin((t - 2.3) * 6) * 0.2 * (1 - (t - 2.3) / 1.9) : 0;
        return t < 2.3 ? 1 : t < 4 ? 3 : null;
      },
      f => {
        const UP = 1.15;
        return (t, dt, at) => {
          if (at(0.35)) sfx.boing();
          const k = (t - 0.35) / UP;
          f.floatY = k > 0 && k < 1 ? 4 * 1.7 * k * (1 - k) : undefined;
          if (at(0.35 + UP)) {
            sfx.thud(1);
            for (const q of all()) if (q !== f) setTimeout(() => (q.hopV = 2.6), Math.hypot(q.x - f.x, q.z - f.z) * 35);
            S.confetti(f.x, 0.2, f.z + 0.3, ['#f4a6c4', '#fcf8f1', '#bba6ea'], 14, undefined, 2);
          }
          if (at(2.1)) sfx.giggle();
          return t < 0.35 ? 0 : k < 1 ? 4 : t < 3 ? 5 : t < 3.9 ? 6 : null;
        };
      }
    ],
    stelten: [
      f => (t, dt, at) => {
        for (let i = 0; i < 4; i++) if (at(i * 0.65 + 0.01)) sfx.note(i % 2 ? 330 : 392);
        if (at(2.6)) sfx.giggle();
        f.lean = t < 2.6 ? Math.sin((t / 0.65) * Math.PI) * 0.11 : 0;
        return t < 2.6 ? 1 + (Math.floor(t / 0.65) % 2) : t < 3.3 ? 8 : null;
      },
      (f, me) => {
        me.rest = 6;
        return (t, dt, at) => {
          for (let i = 0; i < 3; i++) if (at(0.2 + i * 0.35)) sfx.note([392, 330, 262][i]);
          if (at(1.25)) sfx.thud(0.4);
          if (at(1.7)) sfx.giggle();
          return t < 0.2 ? 0 : t < 1.25 ? 3 + Math.min(2, Math.floor((t - 0.2) / 0.35)) : t < 1.7 ? 6 : t < 3.3 ? (Math.floor(t / 0.25) % 2 ? 7 : 6) : null;
        };
      },
      (f, me) => {
        me.rest = 0;
        return (t, dt, at) => {
          if (at(0.15)) {
            sfx.boing();
            f.hopV = 2.4;
          }
          return t < 0.15 ? 6 : t < 0.25 ? 5 : t < 0.35 ? 4 : t < 0.45 ? 3 : t < 1.5 ? 8 : null;
        };
      }
    ]
  };
  GUESTS.forEach(([name], i) => (guests[i].act = joke(guests[i], JOKES[name])));

  return {
    /** popcorn flies up from (x, y, z) in the world: `n` pieces, this hard */
    pop,
    step(dt) {
      fall(dt);
      drift(dt);
    }
  };
}
