// The gallery: five portraits that sing. A tap and one begins, another tap and it holds its tongue; they are always in time with
// each other, so any of them go together (proef-band.js). In front of them the floor is polished to a shine: whoever steps on it
// in slippers goes sliding, all the way to the suit of armour, which puts itself together again as well as it can.
import { THREE } from './kit.js';
import { partCard } from './cardfield.js';
import * as D from './proef-cards2.js';
import { band, V, hz } from './proef-band.js';
import { clamp, soft, mix } from './proef-kit.js';

/** four bars, C a F G. Each part plays its own sixteenth `s` of the 64; `hit(len)`: its mouth is open that long */
const ROOT = [48, 45, 41, 43],
  STEP = 60 / 112 / 4;
export const VOICES = {
  // great-grandfather: bom .. bom-bom
  opa(s, t, v, out, hit) {
    const r = ROOT[s >> 4],
      k = s % 16,
      n = { 0: r, 6: r, 8: r + 7, 14: r + 5 }[k];
    if (n === undefined) return;
    const len = STEP * (k === 0 || k === 8 ? 3 : 1.7);
    V.sing(hz(n), t, len, 'o', 0.36 * v, out);
    V.bass(hz(n), t, len, 0.5 * v, out);
    hit(len);
  },
  // the aunt at the opera: long, high, and she shakes
  tante(s, t, v, out, hit) {
    const n = { 0: [76, 14], 16: [72, 10], 26: [74, 5], 32: [77, 14], 48: [79, 8], 56: [83, 7] }[s];
    if (!n) return;
    V.sing(hz(n[0]), t, STEP * n[1], 'a', 0.17 * v, out, 1.3);
    hit(STEP * n[1]);
  },
  // the baby prince: ba! ba! between the beats
  baby(s, t, v, out, hit) {
    const k = s % 16,
      r = ROOT[s >> 4] + 24;
    if (![2, 6, 10, 12, 14].includes(k)) return;
    const n = r + [0, 4, 7, 4, 0][[2, 6, 10, 12, 14].indexOf(k)] - (r + 7 > 74 && k === 10 ? 0 : 0);
    V.sing(hz(n - (ROOT[s >> 4] === 45 && k !== 2 && k !== 10 && k !== 14 ? 1 : 0)), t, STEP * 1.3, 'e', 0.15 * v, out);
    hit(STEP * 1.4);
  },
  // the dog of the house: on two and four, and at the end he howls
  hond(s, t, v, out, hit) {
    const k = s % 16;
    if (s === 56) {
      V.sing(hz(67), t, STEP * 7, 'u', 0.2 * v, out, 1.6);
      return hit(STEP * 7);
    }
    if (s < 56 && (k === 4 || k === 12 || (k === 14 && s > 32))) {
      V.woof(k === 14 ? 420 : 330, t, 0.8 * v, out);
      hit(0.14);
    }
  },
  // the twins: la-la-la, in thirds
  tweeling(s, t, v, out, hit) {
    const bar = s >> 4,
      k = s % 16,
      at = [0, 2, 3, 6, 8, 10, 11, 14].indexOf(k);
    if (at < 0) return;
    const m = [
      [72, 74, 76, 79, 76, 74, 72, 74],
      [72, 71, 69, 72, 76, 74, 72, 71],
      [69, 72, 77, 76, 74, 72, 69, 72],
      [71, 74, 79, 77, 74, 71, 74, 71]
    ][bar][at];
    const low = m - ([76, 79, 72, 69, 71].includes(m) ? 4 : 3);
    V.sing(hz(m), t, STEP * 1.5, 'a', 0.1 * v, out);
    V.sing(hz(low), t, STEP * 1.5, 'a', 0.08 * v, out);
    hit(STEP * 1.4);
  },
  // and what the armour does when all of them sing
  harnas(s, t, v, out, hit) {
    const k = s % 8;
    if (k === 0) V.kick(t, 0.8 * v, out);
    if (k === 4) V.snare(t, 0.5 * v, out);
    if (k % 2 === 0) V.hat(t, 0.8 * v, out);
    if ([3, 6].includes(k)) V.clank(t, 0.8 * v, out, k === 3 ? 1 : 1.25);
    if (k % 4 === 0) hit(0.12);
  }
};

export function gallery(S, K, H) {
  const { girl, uni, sfx, confetti } = S,
    [X0, X1] = [11, 36],
    SHINE = 0.35, // (from here to the front the floor is like glass)
    B = band(VOICES, { bpm: 112, bars: 4 }),
    NAMES = ['opa', 'tante', 'baby', 'hond', 'tweeling'];
  const people = D.PORTRAITS.map((p, i) => {
    const f = S.figure('portret' + i, { ...p, size: [2.7, 3, 2.3, 2.6, 2.7][i], thing: true, sole: false });
    f.name2 = NAMES[i];
    K.put(f, 14.2 + i * 4.05, -3.52);
    f.floatY = 1.72 + [0.1, -0.05, 0.35, 0.1, 0.05][i];
    // (the castle has been on its back: they hang as they please)
    f.crooked = [-0.12, 0.09, -0.2, 0.14, -0.07][i];
    f.act = () => f.setFrame(B.open(f.name2) ? 1 : 0);
    f.onTap = () => sing(f);
    return f;
  });
  let quiet = 0,
    all = false;
  const sing = f => {
    const on = !B.is(f.name2);
    f.pop = 1;
    if (!B.playing()) B.start();
    B.on(f.name2, on ? 1 : 0);
    sfx.pop();
    const n = NAMES.filter(q => B.is(q)).length;
    if (!n) B.stop(0.4);
    if (on) confetti(f.x, f.floatY + 1.4, -3, ['#fcf8f1', '#f2c65c', '#c9bbea'], 7, S.starGeo, 1.4);
    if (n === 5 && !all) {
      all = true;
      sfx.chime();
      confetti(23, 4.6, -2.4, ['#fcf8f1', '#f2c65c', '#c9bbea', '#f4a6c4'], 40, S.starGeo, 4);
    }
    if (n < 5) all = false;
    B.on('harnas', all ? 1 : 0);
  };
  H.put(D.slipperRack, 0.95, 12.7, 0, 0.0);
  S.solid({ x: 12.7, z: -0.05, r: 0.5 });

  /* ---------------- the armour, five pieces on top of each other ---------------- */
  const AX = 34.1,
    AZ = 1.6,
    parts = D.ARMOUR.map((a, i) => {
      const g = new THREE.Group(),
        m = partCard(a, a.tall);
      m.position.y = -a.tall / 2;
      g.add(m);
      g.userData.live = g.userData.walkIn = true;
      S.root.add(g);
      const q = { g, tall: a.tall * [0.86, 0.86, 0.9, 0.86, 0.6][i], i, x: 0, y: 0, r: 0, t: 9 };
      S.tap(m, () => rattle());
      return q;
    }),
    stack = order => {
      let y = 0;
      return order.map(i => {
        const at = y + parts[i].tall / 2;
        y += parts[i].tall;
        return [i, at];
      });
    };
  S.solid({ x: AX, z: AZ, r: 0.45 });
  let order = [0, 1, 2, 3, 4],
    falls = 0;
  for (const [i, y] of stack(order)) parts[i].y = y;
  const WRONG = [[0, 3, 1, 2, 4], [3, 2, 1, 0, 4], [1, 0, 4, 2, 3], [0, 1, 3, 2, 4], [2, 4, 0, 1, 3], [0, 1, 2, 3, 4]];
  const crash = () => {
    if (parts[0].t < 2.6) return;
    sfx.clang();
    sfx.rattle();
    order = WRONG[falls++ % WRONG.length];
    for (const [k, [i, y]] of stack(order).entries()) {
      const p = parts[i];
      Object.assign(p, {
        t: 0,
        from: [p.x, p.y, p.r],
        out: [(K.R() - 0.62) * 3.4, 0.35 + K.R() * 0.2, (K.R() - 0.5) * 7],
        to: [(K.R() - 0.5) * 0.12, y, i === 3 && k < 3 ? Math.PI : (K.R() - 0.5) * 0.16],
        wait: 1.15 + k * 0.24,
        k
      });
    }
  };
  const rattle = () => {
    if (parts[0].t < 2.6) return;
    if (Math.hypot(girl.x - AX, girl.z - AZ) < 2) return crash();
    sfx.rattle();
    parts.forEach(p => (p.jig = 1));
  };
  const stepArmour = dt => {
    for (const p of parts) {
      if (p.t < 9) {
        p.t += dt;
        const up = clamp(p.t / 0.62, 0, 1),
          back = soft(p.wait, p.wait + 0.42, p.t);
        if (p.t < p.wait) {
          p.x = mix(p.from[0], p.out[0], up);
          p.y = mix(p.from[1], p.out[1], up) + Math.sin(Math.PI * up) * 1.9;
          p.r = mix(p.from[2], p.out[2], up);
          if (K.at(0.62, p.t - dt, dt)) sfx.clang();
        } else {
          p.x = mix(p.out[0], p.to[0], back);
          p.y = mix(p.out[1], p.to[1], back) + Math.sin(Math.PI * back) * 0.8;
          p.r = mix(p.out[2], p.to[2], back);
          if (p.t - dt < p.wait + 0.42 && p.t >= p.wait + 0.42) {
            sfx.knock();
            if (p.k === 4) {
              sfx.ding();
              S.sfx.giggle();
            }
          }
          if (p.t > p.wait + 0.5) p.t = p.k === 4 ? 9 : Math.max(p.t, 8.5);
        }
      }
      p.jig = Math.max(0, (p.jig || 0) - dt * 1.6);
      const beat = all ? Math.abs(Math.sin(B.beat() * Math.PI)) * 0.07 : 0;
      p.g.position.set(AX + p.x + Math.sin(K.time() * 40 + p.i) * 0.04 * p.jig, p.y + beat * (0.4 + p.y * 0.5), AZ + p.i * 0.015);
      p.g.rotation.z = p.r + Math.sin(K.time() * 37 + p.i * 2) * 0.06 * p.jig + (all ? Math.sin(B.beat() * Math.PI) * 0.04 : 0);
    }
  };

  /* ---------------- the slide ---------------- */
  let slides = 0,
    rest = 0;
  /** off she goes, dir +1 to the armour, -1 back to the hall; her sister, the princess and the unicorn after her */
  const slide = dir => {
    const z = K.sis(),
      all4 = [girl, z, H.princess, uni],
      end = dir > 0 ? AX - 1.05 : X0 + 1.2;
    if (S.riding()) return;
    slides++;
    let done = false,
      over = 0;
    const st = all4.map((f, i) => ({ f, v: i ? 0 : 2.4, wait: i * 0.32, end: end - dir * i * 1.0, zz: clamp([girl.z, girl.z + 0.45, girl.z - 0.5, girl.z + 0.15][i], SHINE + 0.35, 3.1), out: false }));
    const shot = { span: 14.5, tall: 10, rise: 0.13, ly: 1.7, dof: 0.12, range: 4, haze: 0, fx: 1, fz: 1, lag: 1, yaw: 0, fy: 0 };
    const toy = {
      name: 'glijden',
      rate: 2,
      look: [girl.x + dir * 1.5, 0.4],
      shot,
      touch: () => {
        if (st[0].v > 1 && !girl.hop) {
          girl.hopV = 3;
          sfx.hop?.();
        }
        return true;
      },
      step(dt) {
        uni.busy = true;
        let going = 0;
        st.forEach((q, i) => {
          const f = q.f;
          if ((q.wait -= dt) > 0) return void going++;
          if (q.out) return;
          going++;
          const left = (q.end - f.x) * dir;
          q.v = Math.min(9.5, q.v + 7.5 * dt);
          f.x += dir * q.v * dt;
          f.z += (q.zz - f.z) * Math.min(1, dt * 3);
          f.face = dir;
          f.view = 'side';
          K.walks(f, false);
          // (arms up, leaning back, a little spin of joy half way)
          f.poseName = f === uni ? null : 'up';
          f.lean = dir * 0.26 * soft(1.5, 5, q.v) + Math.sin(K.time() * 14 + i) * 0.03;
          if (K.every(0.11, K.time() + i * 0.03, dt)) confetti(f.x - dir * 0.3, 0.06, f.z + 0.1, ['#fffdf8', '#f6e8d0'], 2, S.starGeo, 0.7);
          if (left <= 0) {
            f.x = q.end;
            q.out = true;
            f.poseName = null;
            f.lean = 0;
            f.hopV = 1.8;
            if (i === 0) {
              if (dir > 0) crash();
              else sfx.thud(0.6);
            } else sfx.squeak();
          }
        });
        toy.look = [clamp(girl.x + dir * 1.4, X0 + 6, X1 - 5.6), 0.4];
        if (K.every(0.5, K.time(), dt) && st[0].v > 3 && !st[0].out) sfx.whoosh();
        if (!going) over += dt;
        if (over > 0.35 && !done) {
          done = true;
          rest = 0.9;
          S.stopPlay();
          K.lineUp([z, H.princess, uni]);
        }
      }
    };
    sfx.squeak();
    sfx.whoosh();
    S.play(toy);
  };

  return {
    shots: [{ name: 'galerij', zone: [X0, -5, X1, 5], ax: 23.5, az: 0, fx: 0.86, fz: 0.15, fy: 0, span: 15.5, tall: 11, rise: 0.12, ly: 2.15, dof: 0.12, range: 4, haze: 0 }],
    info: () => ({ zingt: NAMES.filter(q => B.is(q)).length, all, slides, falls, order: order.join('') }),
    slide,
    sing: i => sing(people[i]),
    hush: () => B.stop(0.3),
    step(dt) {
      stepArmour(dt);
      const beat = B.beat();
      for (const f of people) {
        f.pop = Math.max(0, (f.pop || 0) - dt * 3);
        const on = B.is(f.name2);
        f.lean = f.crooked * (on ? 0.35 : 1) + (on ? Math.sin(beat * Math.PI) * 0.055 : 0);
        f.g.scale.setScalar(1 + 0.1 * Math.sin(f.pop * Math.PI) + (B.open(f.name2) ? 0.025 : 0));
      }
      // (in the kitchen one hears them through the wall; further off they sing on without anybody hearing)
      const far = Math.max(0, X0 - girl.x, girl.x - X1);
      B.level(clamp(1 - far / 9, 0.0, 1), 0.2);
      if (far > 26) (quiet += dt) > 4 && B.playing() && (B.stop(0.3), NAMES.forEach(n => B.on(n, 0)), B.on('harnas', 0), (all = false));
      else quiet = 0;
      rest -= dt;
      // onto the shining floor, on foot, to one side: there she goes
      if (!S.playing() && !K.film() && rest < 0 && girl.walking && girl.z > SHINE + 0.12 && girl.x > X0 + 1.4 && girl.x < AX - 2.2 && H.lit) {
        const d = girl.dirX || 0;
        if (Math.abs(d) > 0.35) slide(Math.sign(d));
      }
      void mix;
    }
  };
}
