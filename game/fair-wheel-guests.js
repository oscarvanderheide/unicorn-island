// Three of the square's guests (fair-guests.js) ride along in the big wheel (fair-wheel.js), by themselves. As soon as the girls are in it they come
// running over the bridge, wait on the bank, and hop into whichever empty seat comes by at the bottom. After a round or two each gets out and goes home.
//   the elephant   his seat sinks under him, and the wheel feels it: slowly up, fast down
//   the giraffe    a neck far too long: she rides standing, and knocks on the seat above her
//   the hippo      dances: her seat rocks, and over the top she makes the seats beside her hop
// They are the same three, not three more: as long as one of them is here, nobody stands at that spot on the square (`borrow` in fair-square.js).
import { leap } from './fair-guests.js';

const TAU = Math.PI * 2,
  WHO = [
    // [name, where on the bank they wait, how deep they sit, how many rounds]
    ['olifant', [-21.3, 11.5], 0.5, 1.6],
    ['nijlpaard', [-17.5, 11.5], 0.5, 1.9],
    ['giraf', [-22.7, 11.9], 0.62, 1.3]
  ],
  OVER = [
    [-9.2, 17.7],
    [-11.6, 17.1],
    [-15.6, 16.9],
    [-18.2, 14.2]
  ];

/** seat: the wheel's seat `i` ({ x, y, z, togo }, fair-wheel.js); taken(i): somebody is in it; sag, tilt: per seat; hop(i, v) */
export function wheelGuests(S, fair, { wx, end, cup, taken, sag, tilt, hop }) {
  const { sfx } = S,
    here = []; // { q, name, st: 'come' | 'wait' | 'in' | 'ride' | 'out' | 'home', c }
  let gap = 0,
    t = 0;
  const seatOf = i => here.find(g => g.c === i);
  const go = (g, to, dt) => leap(S, g.q, ...S.at(to), dt);
  const done = g => {
    here.splice(here.indexOf(g), 1);
    if (g.c >= 0) sag[g.c] = tilt[g.c] = 0;
    Object.assign(g.q.f, { lift: 0, lean: 0 });
    g.q.way = 0;
  };
  return {
    has: i => !!seatOf(i),
    heavy: () => here.find(g => g.name === 'olifant' && g.st === 'ride')?.c ?? -1,
    call() {
      gap = 0;
      WHO.forEach(([name, spot, deep, rounds], i) => {
        if (here.some(g => g.name === name)) return;
        const q = fair.parts.square?.borrow?.(name);
        if (q) here.push({ q, name, spot, deep, rounds, st: 'come', n: 0, c: -1, k: 0, wait: 0.2 + i * 0.9, went: 0, knock: 0 });
      });
    },
    /** `on`: the girls still ride; `w`: how fast the wheel turns */
    step(dt, on, w) {
      t += dt;
      gap = Math.max(0, gap - dt);
      for (const g of [...here]) {
        const { q } = g,
          f = q.f;
        // (somebody else has them now, the little theatre: then they are simply there)
        if (q.way !== Infinity) {
          if (g.c >= 0) sag[g.c] = tilt[g.c] = 0;
          here.splice(here.indexOf(g), 1);
          continue;
        }
        if (S.where() !== 'regenboog' || fair.white()) {
          [f.x, f.z] = q.home;
          done(g);
          continue;
        }
        if (g.st === 'come') {
          if ((g.wait -= dt) > 0) continue;
          const to = OVER[g.n] || g.spot;
          if (go(g, to, dt * 1.35) && ++g.n > OVER.length) {
            g.st = 'wait';
            f.face = Math.sign(S.at([wx, 0])[0] - f.x) || 1;
          }
        } else if (g.st === 'wait') {
          q.joy = Math.max(q.joy, 0.2);
          if (!on) {
            g.st = 'home';
            g.n = 0;
          } else if (!gap && here.find(o => o.st === 'wait') === g) g.st = 'planks';
        } else if (g.st === 'planks') {
          if (!on) {
            g.st = 'home';
            g.n = 0;
          } else if (go(g, [wx, end + 0.45], dt)) {
            for (let i = 0; i < 8; i++) {
              if (taken(i) || seatOf(i) || cup(i).togo > Math.max(0.3, w * 0.45)) continue;
              Object.assign(g, { c: i, st: 'in', k: 0, from: [f.x, f.z] });
              gap = 1.6;
              sfx.hop();
              break;
            }
          }
        }
        if (g.st === 'in' || g.st === 'ride') {
          const c = cup(g.c);
          g.k = Math.min(1, g.k + dt / 0.5);
          const e = g.k * g.k * (3 - 2 * g.k);
          f.x = g.from[0] + (c.x - g.from[0]) * e;
          f.z = g.from[1] + (c.z - 0.06 - g.from[1]) * e;
          f.lift = (c.y - g.deep) * e + Math.sin(g.k * Math.PI) * 0.4 - (f.y || 0);
          f.lean = c.lean;
          if (g.st === 'in') {
            if (g.k >= 1) {
              g.st = 'ride';
              hop(g.c, g.name === 'olifant' ? -3 : 1.4);
              if (g.name === 'olifant') sfx.thud();
              sfx.giggle();
            }
            continue;
          }
          g.went += (w * dt) / TAU;
          const high = Math.sin(c.a),
            top = high > 0.9;
          if (g.name === 'olifant') sag[g.c] += (0.42 - sag[g.c]) * Math.min(1, dt * 5);
          if (g.name === 'nijlpaard') tilt[g.c] = Math.sin(t * 5.2) * 0.24;
          if (g.name === 'giraf') {
            // (once a round, on the way up)
            const by = Math.cos(c.a) > 0.94;
            tilt[g.c] = Math.sin(t * 1.7) * 0.06;
            if (by && !g.knock) {
              sfx.knock();
              hop((g.c + 1) % 8, 2.4);
              q.joy = 1;
            }
            g.knock = by;
          }
          if (top && !g.high) {
            q.joy = 1.6;
            if (g.name === 'nijlpaard') for (const i of [1, 7]) hop((g.c + i) % 8, 2.2);
          }
          g.high = top;
          // (out at the bottom, not where somebody is just stepping in)
          if ((g.went > g.rounds || !on) && c.togo < Math.max(0.3, w * 0.3) && !gap) {
            sag[g.c] = tilt[g.c] = 0;
            hop(g.c, 2.6);
            Object.assign(g, { st: 'out', c: -1, k: 0, from: [f.x, f.z, f.lift] });
            gap = 1;
            sfx.hop();
          }
        } else if (g.st === 'out') {
          g.k = Math.min(1, g.k + dt / 0.55);
          const [x, z] = S.at([wx + 0.3, 10.9]);
          f.x = g.from[0] + (x - g.from[0]) * g.k;
          f.z = g.from[1] + (z - g.from[1]) * g.k;
          f.lift = g.from[2] * (1 - g.k) + Math.sin(g.k * Math.PI) * 0.4;
          f.lean = 0;
          if (g.k >= 1) {
            f.lift = 0;
            q.joy = 1.2;
            g.st = 'home';
            g.n = 0;
          }
        } else if (g.st === 'home') {
          if (go(g, OVER[OVER.length - 1 - g.n], dt * 0.8) && ++g.n >= OVER.length) done(g);
        }
      }
    },
    /** a tap on one of them in its seat: its own joke (fair-guests.js) */
    tap(i) {
      const g = seatOf(i);
      if (g?.st === 'ride') {
        g.q.joy = 1.4;
        hop(i, 1.8);
      }
    },
    state: () => here.map(g => [g.name, g.st, g.c])
  };
}
