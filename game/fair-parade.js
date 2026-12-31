// The little parade of the fair's street: now and then, by itself. A drum roll, everybody of the street gets in line, the woman on stilts in front,
// the panda with the popcorn cart at the end, and off they march, round the open middle where the girls mostly are, to a march of their own.
//   she stands in its way     it bends round her
//   she walks along in it     her sister and the unicorn hop on the beat too, and confetti comes down on the three of them
//   a tap on one of them      a leap and a handful of confetti, and it marches on
// After two times the tune they cheer, and each goes home again. Whoever is wrapped marches as a parcel (fair-wrap.js). Not while it is white, not before the
// ribbon, not while she rides or a film plays. A guest whose `way` is not null is on his way: nobody else asks him for anything then.
import { THREE } from './kit.js';
import { GUESTS, leap } from './fair-guests.js';

const ORDER = ['stelten', 'olifant', 'zebra', 'nijlpaard', 'kangoeroe', 'giraf'],
  GAP = 1.5,
  // (the cart is long)
  CART = 2.1,
  BEAT = 0.44,
  SPEED = 1.15,
  // the round, in the set's measure: between the open middle and the lower end of the street, the fairy and the lanterns outside it or beside it
  ROUND = [
    [-0.6, 15.6],
    [0.3, 18.2],
    [0.2, 20.8],
    [-1.2, 22.1],
    [-3.3, 22.4],
    [-5.4, 22.0],
    [-6.5, 20.6],
    [-6.6, 18.4],
    [-5.9, 16.2],
    [-4.2, 15.0],
    [-2.2, 14.8]
  ],
  COLOURS = ['#f6b8cd', '#bfe0d4', '#ffd76a', '#b9d9f2', '#c9b3e6'],
  TUNE = 'C5 C5:.5 D5:.5 E5 C5 G5 E5 C5:2 D5 D5:.5 E5:.5 F5 D5 E5 C5 G4:2 C5 C5:.5 D5:.5 E5 C5 F5 A5 G5:2 F5 D5 B4 G4 C5 E5 C5:2',
  BASS = 'C3 G3 C3 G3 C3 G3 C3 G3 G3 D3 G3 D3 C3 G3 C3 G3 C3 G3 C3 G3 F3 C3 C3 G3 G3 D3 G3 D3 C3 G3 C3:2',
  LONG = 32;

/** guests: as fair-square.js made them; `cart`: { f, free(), march(is) }, the panda (fair-keepers.js) */
export function parade(S, fair, { guests, cart }) {
  const { girl, sfx } = S,
    line = new THREE.CatmullRomCurve3(
      ROUND.map(([x, z]) => {
        const [a, b] = S.at([x, z]);
        return new THREE.Vector3(a, 0, b);
      }),
      true
    ),
    M = 240,
    pts = line.getSpacedPoints(M).slice(0, M),
    all = line.getLength(),
    by = name => guests[GUESTS.findIndex(([n]) => n === name)],
    row = [...ORDER.map(n => ({ q: by(n) })), { q: { f: cart.f, joy: 0, way: null }, cart: true }].map((r, i) => ({ ...r, back: i * GAP + (i === ORDER.length ? CART - GAP : 0), off: 0, sign: 0 }));
  let on = null, // { does: 'line' | 'march', t, s, beat }
    wait = 35,
    held = false,
    along = 0,
    clock = 0,
    trail = [], // where she was in the last two seconds, and whether that was beside one of them
    songs = [];
  const mid = S.at([-3, 18.8]);
  const at = s => {
    const u = ((((s / all) * M) % M) + M) % M,
      i = Math.floor(u),
      a = pts[i],
      b = pts[(i + 1) % M],
      k = u - i;
    return [a.x + (b.x - a.x) * k, a.z + (b.z - a.z) * k, b.x - a.x, b.z - a.z];
  };
  /** where [x, z] is along the round, and how far beside it (to its left is more than 0) */
  const beside = (x, z) => {
    let best = 1e9,
      n = 0;
    pts.forEach((p, i) => {
      const d = (p.x - x) ** 2 + (p.z - z) ** 2;
      if (d < best) [best, n] = [d, i];
    });
    const a = pts[n],
      b = pts[(n + 1) % M],
      l = Math.hypot(b.x - a.x, b.z - a.z);
    return [(n / M) * all, ((x - a.x) * (b.z - a.z) - (z - a.z) * (b.x - a.x)) / l];
  };
  const around = (a, b) => {
    const d = Math.abs((((a - b) % all) + all) % all);
    return Math.min(d, all - d);
  };
  let sides = new Map();
  /** whoever stands on the round or close to it, those who stand together as one: { s: where along it, off: how far the parade goes aside there } */
  const inWay = () => {
    const groups = [],
      kept = new Map();
    for (const f of [girl, S.uni, S.zus()]) {
      if (!f || f.away || (f !== girl && f !== S.uni && !f.out) || !f.g.visible) continue;
      const [s, l] = beside(f.x, f.z),
        // (while she walks with them they only make room for her)
        R = (f === S.uni ? 1.35 : 1.1) * (girl.walking || along > 0 ? 0.55 : 1);
      if (Math.abs(l) > 2.6) continue;
      const q = groups.find(q => q.some(p => around(p.s, s) < 2.4));
      (q || groups[groups.push([]) - 1]).push({ f, s, lo: l - R, hi: l + R });
    }
    const list = groups.flatMap(q => {
      const lo = Math.min(...q.map(p => p.lo)),
        hi = Math.max(...q.map(p => p.hi));
      if (lo > 0 || hi < 0) return [];
      // (the shorter way round them; and once they pass on one side they keep to it)
      const old = q.map(p => sides.get(p.f)).find(Boolean),
        side = old && Math.abs(hi + lo) < 1.2 ? old : hi < -lo ? 1 : -1;
      for (const p of q) kept.set(p.f, side);
      return q.map(p => ({ s: p.s, off: side > 0 ? hi : lo }));
    });
    sides = kept;
    return list;
  };
  const near = () => S.where() === 'regenboog' && Math.hypot(girl.x - mid[0], girl.z - mid[1]);
  const may = () => {
    const d = near();
    return !fair.white() && fair.past('ribbon') && d !== false && d < 6.5 && !S.playing() && cart.free() && guests.every(q => q.life || (q.way === null && !q.act.state().on));
  };
  const start = () => {
    on = { does: 'line', t: 0, s: 0, beat: -1 };
    for (const r of row) {
      r.off = 0;
      r.q.way = Infinity;
    }
    cart.march(true);
    for (let i = 0; i < 9; i++) setTimeout(() => sfx.tick(), i * 85);
    setTimeout(() => sfx.thud(0.5), 820);
  };
  const stop = cheer => {
    for (const s of songs) s.stop(0.4);
    songs = [];
    row.forEach((r, i) => {
      r.q.f.lift = r.q.f.lean = 0;
      r.q.way = r.cart ? null : 0.9 + i * 0.35;
      if (!cheer) return;
      r.q.joy = 1.4;
      r.q.f.hopV = 2.6;
      S.confetti(r.q.f.x, 2.2, r.q.f.z, COLOURS, 7, undefined, 0.8);
    });
    cart.march(false);
    if (cheer) sfx.cheer();
    on = null;
    along = 0;
    trail = [];
    wait = 110 + Math.random() * 40;
  };
  const play = () => {
    const d = near() || 0,
      v = S.playing() ? 0.15 : Math.max(0.12, 1 - Math.max(0, d - 6) / 14);
    if (near() === false) return;
    songs = [sfx.tune(TUNE, 'trumpet', BEAT, 0.8 * v), sfx.tune(BASS, 'accordion', BEAT, 0.9 * v)];
  };
  return {
    /** the music of the island is soft while they play */
    loud: () => !!on && on.does === 'march',
    /** they march, or are about to: nobody begins anything else */
    due: () => !!on || (!held && wait < 3 && may()),
    /** no parade (they are lent out); whoever marched stands at home. `false`: the wait begins anew */
    hold(is) {
      if (on) stop(false);
      held = is;
      wait = 35;
    },
    /** a tap on one of them while they march: true if it was for the parade */
    tap(q) {
      if (!on || q.way !== Infinity) return false;
      q.f.hopV = 3;
      S.confetti(q.f.x, q.f.H + 0.3, q.f.z, COLOURS, 14, undefined, 1.2);
      sfx.pop();
      setTimeout(() => sfx.giggle(), 200);
      return true;
    },
    step(dt) {
      if (!on) {
        if (held || !may()) return;
        // (whoever is about on something of their own finishes that first: fair-life.js)
        if ((wait -= dt) <= 0 && !guests.some(q => q.life)) start();
        return;
      }
      // (she has left the island, or it is white again in the story book: they simply stand at home)
      if (near() === false || !fair.past('ribbon') || fair.white()) {
        stop(false);
        for (const r of row)
          if (!r.cart) {
            [r.q.f.x, r.q.f.z] = r.q.home;
            r.q.f.face = r.q.face;
            r.q.way = null;
          }
        return;
      }
      on.t += dt;
      const block = inWay();
      let there = true;
      const was = on.beat;
      if (on.does === 'march') {
        on.s += SPEED * dt;
        on.beat = on.t / BEAT;
        const n = Math.floor(on.beat);
        if (n !== Math.floor(was)) {
          if (n >= LONG * 2) return stop(true);
          if (n % LONG === 0) play();
          if (near() < 14 && !S.playing()) n % 2 ? sfx.tick() : sfx.thud(0.22);
          // (popcorn from the cart on every fourth beat, and a handful of paper from the hat in front on every eighth)
          if (n % 4 === 2) cart.pop();
          if (n % 8 === 0) S.confetti(row[0].q.f.x, 2.6, row[0].q.f.z, COLOURS, 8, undefined, 0.9);
          if (along > 1.2) {
            const z = S.zus();
            for (const f of [S.uni, z?.out && z]) if (f && !f.away && !f.hop) f.hopV = 1.4;
            if (n % 4 === 0) S.confetti(girl.x, 2.4, girl.z, COLOURS, 9, undefined, 0.8);
          }
        }
      }
      let close = false;
      row.forEach((r, i) => {
        const s = on.s - r.back,
          [x, z, tx, tz] = at(s),
          l = Math.hypot(tx, tz) || 1,
          f = r.q.f;
        // round whoever stands there
        let want = 0;
        for (const { s: w, off } of block) {
          const d = around(s, w) - (r.cart ? 0.5 : 0),
            k = d < 0.8 ? 1 : Math.max(0, 1 - (d - 0.8) / 1.7),
            o = off * k * k * (3 - 2 * k);
          if (Math.abs(o) > Math.abs(want)) want = o;
        }
        r.off += Math.max(-1.5 * dt, Math.min(1.5 * dt, (want - r.off) * Math.min(1, dt * 4)));
        const gx = x + (tz / l) * r.off,
          gz = z - (tx / l) * r.off;
        if (on.does === 'line') {
          if (r.cart) there = cart.to(gx, gz, dt) && there;
          else there = leap(S, r.q, gx, gz, dt) && there;
          return;
        }
        f.x = gx;
        f.z = gz;
        if (Math.abs(tx / l) > 0.25) f.face = Math.sign(tx);
        const b = on.beat + i,
          up = Math.abs(Math.sin(on.beat * Math.PI));
        if (r.cart) cart.pose(Math.floor(on.beat) % 2);
        else {
          f.lift = up * Math.min(0.13, 0.2 / f.H);
          f.lean = (Math.floor(b) % 2 ? 1 : -1) * 0.05 * up;
          r.q.joy = Math.floor(b / 2) % 2 ? 0.5 : 0.17;
        }
        if (Math.hypot(girl.x - gx, girl.z - gz) < 1.7) close = true;
      });
      if (on.does === 'line') {
        if (there || on.t > 7) Object.assign(on, { does: 'march', t: 0, beat: -1 });
        return;
      }
      // (she is much faster than they are, so she walks a bit, stands, walks on: beside them for two seconds, and a step further)
      clock += dt;
      trail.push([clock, girl.x, girl.z, close]);
      while (clock - trail[0][0] > 2) trail.shift();
      const withThem =
        clock - trail[0][0] > 1.8 &&
        trail.filter(q => q[3]).length > trail.length * 0.75 &&
        trail.some(q => Math.hypot(q[1] - girl.x, q[2] - girl.z) > 0.9);
      along = withThem ? 2 : Math.max(0, along - dt * 0.7);
    },
    toy: {
      state: () => ({ does: on?.does ?? null, t: on ? +on.t.toFixed(1) : 0, s: on ? +on.s.toFixed(1) : 0, along: +along.toFixed(1), wait: +wait.toFixed(0), may: may() }),
      go: () => (wait = 0)
    }
  };
}
