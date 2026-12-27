// Three of the square's guests (fair-guests.js) go along in the big wheel (fair-wheel.js). As soon as the girls stand in line they come running
// over the bridge and join the end of it, get in after them, one at a time, and get out after them too. Then they go home.
//   the elephant   his seat sinks under him, and the wheel feels it: slowly up, fast down
//   the giraffe    a neck far too long: she rides standing, and knocks on the seat above her
//   the hippo      dances: her seat rocks, and over the top she makes the seats beside her hop
// They are the same three, not three more: as long as one of them is here, nobody stands at that spot on the square (`borrow` in fair-square.js).
import { leap } from './fair-guests.js';

const WHO = [
    // [name, how deep they sit]
    ['olifant', 0.5],
    ['nijlpaard', 0.5],
    ['giraf', 0.62]
  ],
  OVER = [
    [-9.2, 17.7],
    [-11.6, 17.1],
    [-15.6, 16.9],
    [-18.2, 14.2]
  ];

/** cup(i): the wheel's seat `i` ({ x, y, z, togo }, fair-wheel.js); spot(n): place `n` in the line, in the set's measure; sag, tilt: per seat; hop(i, v) */
export function wheelGuests(S, fair, { wx, cup, spot, sag, tilt, hop }) {
  const { sfx } = S,
    // { q, name, st: 'come' | 'line' | 'in' | 'ride' | 'out' | 'home', c: its seat, place: in the line, there: it stands on it }
    here = [];
  let t = 0;
  const seatOf = i => here.find(g => g.c === i);
  const go = (g, to, dt) => leap(S, g.q, ...S.at(to), dt);
  const done = g => {
    here.splice(here.indexOf(g), 1);
    if (g.c >= 0) sag[g.c] = tilt[g.c] = 0;
    Object.assign(g.q.f, { lift: 0, lean: 0 });
    g.q.way = 0;
  };
  const home = g =>
    Object.assign(g, { st: 'home', there: false, n: g.st === 'come' ? Math.max(0, OVER.length - g.n) : 0 });
  return {
    has: i => !!seatOf(i),
    heavy: () => here.find(g => g.name === 'olifant' && g.st === 'ride')?.c ?? -1,
    call() {
      WHO.forEach(([name, deep], i) => {
        const g = here.find(g => g.name === name);
        // (on its way home from the last ride: it turns round. Still in its seat: it stays there)
        if (g?.st === 'home') Object.assign(g, { st: 'come', n: OVER.length - g.n, wait: 0 });
        if (g) return;
        const q = fair.parts.square?.borrow?.(name);
        if (q)
          here.push({ q, name, deep, st: 'come', n: 0, c: -1, k: 0, wait: 0.1 + i * 0.35, place: 0, there: false });
      });
    },
    /** who is in the line or on the way to it; who sits in a seat */
    line: () => here.filter(g => g.st === 'come' || g.st === 'line'),
    seated: () => here.filter(g => g.st === 'ride'),
    busy: () => here.some(g => g.st === 'in' || g.st === 'out'),
    /** nobody else gets in: whoever still stands in the line goes home (`late`: only who has not got there) */
    dismiss(late = false) {
      for (const g of here) if (g.st === 'come' || (g.st === 'line' && !late)) home(g);
    },
    board(g, i) {
      Object.assign(g, { c: i, st: 'in', k: 0, there: false, from: [g.q.f.x, g.q.f.z] });
      sfx.hop();
    },
    off(g) {
      sag[g.c] = tilt[g.c] = 0;
      hop(g.c, 2);
      Object.assign(g, { st: 'out', c: -1, k: 0, from: [g.q.f.x, g.q.f.z, g.q.f.lift] });
      sfx.hop();
    },
    /** `on`: the wheel goes round for them (not while it stops for somebody) */
    step(dt, on) {
      t += dt;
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
          if (g.n >= OVER.length || (go(g, OVER[g.n], dt * 1.7) && ++g.n >= OVER.length)) g.st = 'line';
        } else if (g.st === 'line') {
          g.there = go(g, spot(g.place), dt * 1.3);
          if (g.there) f.face = Math.sign(S.at([wx, 0])[0] - f.x) || 1;
        } else if (g.st === 'in' || g.st === 'ride') {
          const c = cup(g.c);
          g.k = Math.min(1, g.k + dt / 0.55);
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
          if (g.name === 'olifant') sag[g.c] += (0.42 - sag[g.c]) * Math.min(1, dt * 5);
          if (!on) {
            tilt[g.c] *= Math.exp(-dt * 4);
            continue;
          }
          const top = Math.sin(c.a) > 0.9;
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
        } else if (g.st === 'out') {
          g.k = Math.min(1, g.k + dt / 0.6);
          // (onto the bank beside the planks: the girls may still stand on them)
          const [x, z] = S.at([wx + 1.1, 11.2]);
          f.x = g.from[0] + (x - g.from[0]) * g.k;
          f.z = g.from[1] + (z - g.from[1]) * g.k;
          f.lift = g.from[2] * (1 - g.k) + Math.sin(g.k * Math.PI) * 0.4;
          f.lean = 0;
          if (g.k >= 1) {
            f.lift = 0;
            q.joy = 1.2;
            home(g);
          }
        } else if (go(g, OVER[OVER.length - 1 - g.n] || OVER[0], dt * 0.8) && ++g.n >= OVER.length) done(g);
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
