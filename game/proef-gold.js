// The room full of gold: a sea of coins one can jump into. Something swims in it: two ears and a back with a slot in it glide
// by like a shark's fin, and it is the money pig, who leaps like a dolphin and is fed with what lies about.
// Every tap on the gold is one leap: up, over, head first in, gone, and up again somewhere else with something on her head.
import { THREE } from './kit.js';
import { partCard } from './cardfield.js';
import { TRY } from './proef-cards.js';
import * as D from './proef-cards2.js';
import { P, clamp, soft, mix, keep } from './proef-kit.js';

export function goldRoom(S, K, H) {
  const { girl, uni, sfx, confetti } = S,
    X0 = -30.6,
    EDGE = -14.9,
    ROWS = [-2.9, -1.5, -0.1, 1.3, 2.7],
    GOLD = ['#f6d67e', '#edbf50', '#e0a93a', '#fff0b8'],
    disc = new THREE.CircleGeometry(0.085, 12);
  /** the height of the gold at (x, z) */
  // (it lies against the back wall like a hill, and runs down to the front)
  const RISE = [1.25, 0.72, 0.28, -0.12, -0.42],
    slope = z => {
      const k = clamp((z - ROWS[0]) / (ROWS[1] - ROWS[0]), 0, 3.99),
        i = Math.floor(k);
      return mix(RISE[i], RISE[i + 1], k - i);
    },
    high = (x, z = 0) => 0.8 + slope(z - 0.5) + Math.sin(x * 0.75) * 0.1 + Math.sin(x * 1.7 + 1) * 0.05;
  const waves = ROWS.map((z, i) => {
    const m = partCard(D.goldWave(i), 1.86);
    m.position.set((X0 + EDGE) / 2 + (i % 2 ? 0.3 : -0.2) - 0.25 * i, -0.62 + RISE[i], z);
    m.y0 = -0.62 + RISE[i];
    m.userData.live = m.userData.walkIn = true;
    m.renderOrder = 0;
    S.root.add(m);
    m.push = 0;
    m.v = 0;
    return m;
  });
  // the edge she stands on: chests that keep the gold in, with a board from one to the other
  for (const [z, open] of [[-2.6, true], [2.9, false]]) {
    H.put(D.chest(open), 1.35, EDGE + 0.75, 0, z);
    S.solid({ x: EDGE + 0.75, z, r: 0.6 });
  }
  S.wall(EDGE - 8, 0, 8.1, 4);
  const shine = H.glow(13, '#ffcf6a', 0.16);
  shine.position.set(-22, 2, -1);

  const pig = K.folk('spaarvarken', TRY.pig, { frame: f => (f.show ? 1 : 0) }),
    coins = Array.from({ length: 12 }, () => {
      const m = partCard(D.coinCard, 0.24);
      m.userData.walkIn = true;
      m.visible = false;
      S.root.add(m);
      return { m, t: 9 };
    }),
    hats = [...D.HATS.map(h => partCard(h, h.tall)), partCard({ ...TRY.frog, draw: g => TRY.frog.draw(g, 0) }, 0.5), partCard({ ...TRY.frog, draw: g => TRY.frog.draw(g, 2) }, 0.5)];
  for (const m of hats) {
    m.visible = false;
    m.userData.walkIn = true;
    S.root.add(m);
  }
  const splash = (x, z, k = 1) => {
    confetti(x, high(x, z) + 0.1, z + 0.2, GOLD, Math.round(16 * k), disc, 3.4 * k);
    sfx.rattle();
    sfx.jingle?.();
    for (const w of waves) if (Math.abs(w.position.z - z) < 1.5) w.v += 0.9 * k;
  };
  /** a real one for her purse, the first dozen times */
  const earn = (x, z, n = 1) => {
    P.munten = P.munten || 0;
    if (P.munten >= 24) return;
    P.munten += n;
    keep();
    S.coins.earn(x, high(x, z) + 0.8, z, n);
  };

  /* ---------------- she and her sister ---------------- */
  let playing = false,
    dives = 0;
  const A = { f: null, hat: -1 },
    B = { f: null, hat: -1 };
  const sink = q => high(q.f.x, q.f.z) - 0.5,
    dive = (q, x, z, wait = 0) => {
      if (q.go) return;
      q.go = { t: -wait, from: [q.f.x, q.f.y ?? 0, q.f.z], x: clamp(x, X0 + 0.9, EDGE - 0.9), z: clamp(z, -2.2, 2.0) };
      if (q.hat >= 0) hats[q.hat].visible = false;
      q.hat = -1;
      q.f.face = Math.sign(q.go.x - q.f.x) || 1;
    };
  const UP = 0.95,
    GONE = 0.6;
  const swimmer = (q, dt, push) => {
    const f = q.f;
    f.view = 'side';
    if (q.go) {
      const g = q.go,
        was = g.t;
      g.t += dt;
      if (g.t < 0) {
        f.floatY = f.y = f.y ?? 0;
        return;
      }
      if (was <= 0) {
        sfx.hop?.();
        splash(f.x, f.z, 0.4);
      }
      if (g.t < UP) {
        const k = g.t / UP;
        f.x = mix(g.from[0], g.x, k);
        f.z = mix(g.from[2], g.z, k);
        f.floatY = f.y = mix(g.from[1], 0.1, k) + Math.sin(Math.PI * Math.min(1, k * 1.02)) * 2.9;
        f.poseName = 'up';
        // (feet first off, and over: head first in)
        f.lean = -f.face * soft(0.35, 0.95, k) * 2.5;
      } else if (g.t < UP + GONE) {
        if (was < UP) {
          splash(g.x, g.z, 1.3);
          dives++;
          if (q === A && dives % 2) earn(g.x, g.z);
        }
        const k = (g.t - UP) / GONE;
        f.floatY = f.y = -2.4;
        f.lean = 0;
        f.x = clamp(g.x + f.face * 0.9 * k, X0 + 0.8, EDGE - 0.8);
        // (the gold humps up over her as she goes)
        if (K.every(0.12, g.t, dt)) confetti(f.x, high(f.x, f.z) + 0.05, f.z + 0.3, GOLD, 3, disc, 0.9);
      } else {
        if (was < UP + GONE) {
          splash(f.x, f.z, 0.7);
          q.hat = q === A ? dives % 4 : (dives + 2) % 4;
          if (!(dives % 3 === 1 && q === B)) sfx.giggle();
          q.v = 4.2;
          q.y = -0.5;
          if (q.hat >= 2) S.sfx[q.hat === 2 ? 'boing' : 'quack']?.();
        }
        q.go = null;
      }
      return;
    }
    // up to her chest in it
    q.v = (q.v || 0) - 13 * dt;
    q.y = Math.max(0, (q.y || 0) + q.v * dt);
    if (q.y === 0) q.v = 0;
    f.poseName = q.y > 0.15 ? 'up' : null;
    f.lean = Math.sin(K.time() * 2.2 + f.x) * 0.05;
    if (push && (push.x || push.y)) {
      f.x = clamp(f.x + push.x * 1.9 * dt, X0 + 0.8, EDGE + 0.2);
      f.z = clamp(f.z + push.y * 1.5 * dt, -2.3, 2.1);
      if (Math.abs(push.x) > 0.2) f.face = Math.sign(push.x);
      if (K.every(0.3, K.time(), dt)) confetti(f.x, high(f.x, f.z), f.z + 0.3, GOLD, 2, disc, 0.8);
    }
    f.floatY = f.y = sink(q) + q.y + Math.sin(K.time() * 2.4 + f.z) * 0.03;
  };
  const wear = q => {
    if (q.hat < 0) return;
    const m = hats[q.hat],
      f = q.f;
    m.visible = !q.go;
    m.position.set(f.x - (f.lean || 0) * f.H * 0.9, f.y + f.H * 0.9, f.z + 0.05);
    m.rotation.z = (f.lean || 0) + Math.sin(K.time() * 3) * 0.05;
  };
  const out = () => {
    for (const q of [A, B]) {
      if (q.hat >= 0) hats[q.hat].visible = false;
      q.hat = -1;
      q.go = null;
      q.f.poseName = null;
      q.f.lean = 0;
    }
    playing = false;
    S.stopPlay();
    sfx.hop?.();
    K.play({ rate: 2 }, [[0.85, (dt, t, a) => {
      if (!a) return;
      K.look(-19.5, 0, shot);
      K.bow(girl, [girl.x, girl.y, girl.z], [EDGE + 1.5, 0, 0.7], 1.3, 0.75, null, 0);
      K.bow(B.f, [B.f.x, B.f.y, B.f.z], [EDGE + 2.6, 0, 1.2], 1.3, 0.82, null, 0);
    }]], () => K.lineUp([B.f, H.princess, uni]));
  };
  const shot = { span: 16, tall: 11, rise: 0.15, ly: 1.85, dof: 0.12, range: 4, haze: 0 };
  const start = (x, z) => {
    if (playing || K.film()) return;
    if (S.riding()) return;
    playing = true;
    A.f = girl;
    B.f = K.sis();
    const toy = {
      name: 'goud',
      rate: 1.6,
      look: [-20.6, 0],
      shot: { ...shot, fx: 1, fz: 1, lag: 1, yaw: 0, fy: 0 },
      lets: o => o.userData.fig === pig,
      touch(far, cx, cy) {
        const p = S.fingerAt(cx, cy, new THREE.Vector3(0, 0, girl.z));
        if (!p) return true;
        if (p.x > EDGE + 0.4) {
          out();
          return true;
        }
        const g = S.groundAt(cx, cy);
        leap(p.x, p.y < 1.6 && g ? clamp(g[1], -2.2, 2) : girl.z);
        return true;
      },
      step(dt, q) {
        uni.busy = true;
        if (q?.act) leap(girl.x + girl.face * 3, girl.z);
        swimmer(A, dt, q);
        swimmer(B, dt);
        // (her sister follows her about)
        if (!B.go && !A.go && Math.abs(B.f.x - A.f.x) > 3.4) dive(B, A.f.x + (A.f.x > -22 ? -1.4 : 1.4), A.f.z > 0 ? -1 : 1.2, 0.2);
        wear(A);
        wear(B);
        if (!A.go && girl.x > EDGE - 0.1) out();
      }
    };
    const leap = (x, z2) => {
      if (A.go) return;
      dive(A, x, z2);
      dive(B, x + (x > -22.5 ? -1.9 : 1.9), z2 > 0 ? z2 - 1.5 : z2 + 1.5, 0.28);
    };
    girl.y = B.f.y = 0;
    A.y = B.y = A.v = B.v = 0;
    S.play(toy);
    leap(x, z);
  };
  const call = hit => {
    const x = hit?.point?.x ?? -21,
      z = clamp(hit?.point?.z ?? 0, -2.2, 2);
    S.walkThen(EDGE + 0.95, 0.6, () => start(Math.min(x, EDGE - 1), z));
  };
  for (const [i, m] of waves.entries()) S.tap(m, call, i === 2 ? 'goud' : undefined);

  /* ---------------- the money pig ---------------- */
  K.put(pig, -24, -0.8);
  let mode = 'zwemt',
    pt = 0,
    a = 0,
    fed = 0,
    next = 5;
  /** they throw what they have in their hands: into the slot */
  const feed = () => {
    if (mode === 'niest') return;
    const from = playing ? [girl, K.sis()] : [girl];
    if (mode !== 'staat') {
      mode = 'staat';
      splash(pig.x, pig.z, 0.6);
      sfx.oink();
      pig.hopV = 0;
      pt = 0;
    } else pt = Math.min(pt, 0.6);
    from.forEach((f, i) => {
      if (Math.hypot(f.x - pig.x, f.z - pig.z) > 14) return;
      const c = coins.find(q => q.t > 1);
      if (!c) return;
      Object.assign(c, { t: -0.12 * i, from: [f.x, (f.y || 0) + f.H * 0.7, f.z + 0.1], secs: 0.7 });
      f.poseName = null;
    });
    sfx.swish(1);
  };
  pig.onTap = feed;
  pig.fat = 1;
  const stepPig = dt => {
    pt += dt;
    if (mode === 'zwemt') {
      // (round and round, and only its ears and the slot show)
      a += dt * 0.42;
      const x = -22.6 + Math.cos(a) * 5.4,
        z = Math.sin(a) * 1.25 - 0.3;
      pig.face = x > pig.x ? 1 : -1;
      K.put(pig, x, z);
      pig.floatY = pig.y = high(x, z) - 0.6 + Math.sin(K.time() * 2.2) * 0.05;
      if (K.every(0.45, K.time(), dt)) confetti(x - pig.face * 0.5, high(x, z) + 0.02, z + 0.2, GOLD, 2, disc, 0.6);
      if (pt > next) {
        mode = 'springt';
        pt = 0;
        pig.at = [pig.x, pig.z];
        splash(pig.x, pig.z, 0.6);
        sfx.oink();
      }
    } else if (mode === 'springt') {
      const k = pt / 1.25,
        go = pig.face * 3.2;
      K.put(pig, clamp(pig.at[0] + go * k, X0 + 1, EDGE - 1.2), pig.at[1]);
      pig.floatY = pig.y = Math.sin(Math.PI * k) * 2.6 + high(pig.x, pig.z) - 0.8;
      pig.lean = pig.face * mix(0.8, -0.9, k);
      if (k >= 1) {
        splash(pig.x, pig.z, 1.1);
        mode = 'zwemt';
        pig.lean = 0;
        pt = 0;
        next = 6 + K.R() * 5;
        // (the ring goes on from where it came down)
        a = Math.atan2((pig.z + 0.3) / 1.25, (pig.x + 22.6) / 5.4);
      }
    } else if (mode === 'staat') {
      pig.floatY = pig.y = high(pig.x, pig.z) - 0.42 + Math.sin(K.time() * 3) * 0.04;
      pig.lean = Math.sin(K.time() * 2) * 0.05;
      if (Math.abs(girl.x - pig.x) > 0.5) pig.face = Math.sign(girl.x - pig.x);
      if (pt > 5) {
        mode = 'zwemt';
        pt = 0;
        a = Math.atan2((pig.z + 0.3) / 1.25, (pig.x + 22.6) / 5.4);
      }
    } else {
      // it has had enough: ha.. ha.. TSJOE, a fountain
      const shake = pt < 1.2 ? Math.sin(pt * 34) * 0.06 * pt : 0;
      pig.lean = shake + (pt < 1.2 ? 0.16 * pig.face * pt : -0.3 * pig.face * Math.exp(-(pt - 1.2) * 4));
      pig.floatY = pig.y = high(pig.x, pig.z) - 0.4 + (pt > 1.2 ? Math.sin(Math.min(1, (pt - 1.2) / 0.7) * Math.PI) * 1.1 : 0);
      if (K.at(0.1, pt - dt, dt) || K.at(0.65, pt - dt, dt)) sfx.sniff?.();
      if (K.at(1.2, pt - dt, dt)) {
        sfx.sneeze();
        sfx.jingle?.();
        earn(pig.x, pig.z, 3);
      }
      if (pt > 1.2 && pt < 2.1 && K.every(0.1, pt, dt)) {
        confetti(pig.x, pig.y + 1.05, pig.z + 0.1, GOLD, 9, disc, 5.4);
        sfx.pop();
      }
      if (pt > 1.2) pig.fat += (1 - pig.fat) * Math.min(1, dt * 4);
      if (pt > 2.7) {
        mode = 'zwemt';
        pig.lean = 0;
        pt = 0;
        a = Math.atan2((pig.z + 0.3) / 1.25, (pig.x + 22.6) / 5.4);
      }
    }
    pig.g.scale.setScalar(pig.fat);
    pig.show = mode === 'staat' && pt < 0.3 ? 1 : 0;
    for (const c of coins) {
      if (c.t > 1) continue;
      c.t += dt / (c.secs || 0.7);
      c.m.visible = c.t > 0 && c.t < 1;
      if (c.t < 0) continue;
      const k = clamp(c.t, 0, 1);
      c.m.position.set(mix(c.from[0], pig.x - pig.face * 0.06, k), mix(c.from[1], pig.y + 0.95 * pig.fat, k) + Math.sin(Math.PI * k) * 1.5, mix(c.from[2], pig.z, k) + 0.08);
      c.m.rotation.z = k * 9;
      if (c.t >= 1) {
        c.m.visible = false;
        c.t = 9;
        sfx.ding();
        sfx.gulp?.();
        fed++;
        pig.hopV = 0;
        pig.fat = Math.min(1.5, pig.fat + 0.08);
        pt = 0;
        if (pig.fat > 1.42) {
          mode = 'niest';
          pt = 0;
        }
      }
    }
  };

  return {
    shots: [{ name: 'goud', zone: [-32, -5, -11.2, 5], ax: -20.6, az: 0, fx: 0.45, fz: 0.15, fy: 0, ...shot }],
    info: () => ({ goud: playing, dives, fed, pig: mode }),
    step(dt) {
      if (girl.x > 2 && !playing) return;
      stepPig(dt);
      for (const [i, w] of waves.entries()) {
        w.v += (-w.push * 60 - w.v * 5) * dt;
        w.push += w.v * dt;
        w.position.y = w.y0 + Math.sin(K.time() * 0.8 + i) * 0.02 - w.push * 0.5;
      }
    }
  };
}
