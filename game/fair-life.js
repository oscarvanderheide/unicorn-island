// What the guests of the fair's square do all day, by themselves, once the street is in colour (who they are and what a tap does: fair-guests.js).
//   on stilts   strolls round before the town hall in long slow strides and lifts her hat to the clock: the only one she can look in the face.
//               It winks and twirls its moustache
//   zebra       the only one still black and white trots over to the flowers by the shop and puts its nose in; up it comes with a pink petal on it,
//               glad with its bit of colour, till that blows away
//   hippo       practises her steps before the cake shop: on her toes to one side, and back again
// One after the other, never more than two at a time. A tap in the middle of it is the guest's own joke, there where it is, and then it goes on. They go
// round whoever stands in their way, or wait, and after a while turn back. Nothing in a film, before the ribbon, while the parade is on, or for whoever is wrapped up.
// A guest with a `life` holds its `way` at Infinity, so that nobody else moves it; `pose` is the drawing it is in, `tip` how far it leans.
import { THREE } from './kit.js';
import { GUESTS } from './fair-guests.js';

// (how far one half stride brings each: as far as its drawn feet go, or they would slide)
const STILTS = { step: 0.535, speed: 0.86, first: 9 },
  // (how far from the middle of whoever it goes round)
  ROOM = 0.95,
  ZEBRA = { step: 0.252, speed: 0.72, first: 12 };

/** guests: as fair-square.js made them; `clock`: the town hall (fair-townhall.js) */
export function life(S, fair, { guests, cart, march, clock }) {
  const { girl, sfx } = S,
    by = name => guests[GUESTS.findIndex(([n]) => n === name)],
    mid = S.at([-3, 17]),
    dist = () => (S.where() === 'regenboog' ? Math.hypot(girl.x - mid[0], girl.z - mid[1]) : Infinity);
  for (const q of guests) Object.assign(q, { life: null, pose: null, tip: 0, spec: q.f.spec, rested: 0 });

  /** a way over the street, through `pts` (the set's measure) */
  const path = pts => {
    const c = new THREE.CatmullRomCurve3(pts.map(p => (([x, z]) => new THREE.Vector3(x, 0, z))(S.at(p))));
    return { long: c.getLength(), at: s => c.getPointAt(Math.max(0, Math.min(1, s / c.getLength()))) };
  };
  /** a walk along `way`, on to `s`: true once there. It waits for who stands before it; too long, and `me.back` is set */
  const walk = (q, me, way, to, gait, dt) => {
    const { f } = q,
      dir = Math.sign(to - me.s) || 1,
      a = way.at(me.s),
      b = way.at(me.s + dir * 0.3),
      l = Math.hypot(b.x - a.x, b.z - a.z) || 1,
      [ux, uz] = [(b.x - a.x) / l, (b.z - a.z) / l];
    if (Math.abs(to - me.s) < 0.01) {
      q.pose = null;
      return true;
    }
    // round whoever stands on the way or close beside it: the shorter way, and once it passes on one side it keeps to that. Only who comes and stands
    // right before it is waited for
    const zus = S.zus(),
      near = [girl, S.uni, zus?.out && zus]
        .filter(o => o && !o.away && o.g.visible)
        .map(o => ({
          on: (o.x - a.x) * ux + (o.z - a.z) * uz,
          side: (o.x - a.x) * -uz + (o.z - a.z) * ux
        }));
    const close = near.filter(o => o.on > -0.9 && o.on < 2.4 && Math.abs(o.side) < 1.9),
      lo = Math.min(...close.map(o => o.side - ROOM)),
      hi = Math.max(...close.map(o => o.side + ROOM));
    let want = 0;
    if (close.length && lo < 0 && hi > 0) {
      me.pass ||= hi < -lo ? 1 : -1;
      want = Math.max(-1.9, Math.min(1.9, me.pass > 0 ? hi : lo));
    } else if (!close.length) me.pass = 0;
    me.off = me.off || 0;
    if (near.some(o => o.on > 0 && o.on < 0.95 && Math.abs(o.side - me.off) < 0.6)) {
      q.pose = null;
      me.held = (me.held || 0) + dt;
      if (me.held > 2.5) {
        me.held = 0;
        me.back = (me.back || 0) + 1;
      }
      return false;
    }
    me.held = 0;
    me.off += Math.max(-gait.speed * 0.75 * dt, Math.min(gait.speed * 0.75 * dt, want - me.off));
    const by = Math.min(gait.speed * dt, Math.abs(to - me.s));
    me.s += dir * by;
    const p = way.at(me.s),
      [x, z] = [p.x - uz * me.off, p.z + ux * me.off];
    // (as far as it really goes, aside too)
    me.gone = (me.gone || 0) + Math.min(Math.hypot(x - f.x, z - f.z), gait.speed * 2 * dt);
    [f.x, f.z] = [x, z];
    if (Math.abs(ux) > 0.2) f.face = Math.sign(ux);
    q.pose = gait.first + (Math.floor((me.gone / gait.step) * 4) % 4);
    return false;
  };

  /* ---- each: { ok(), begin(q) → (dt) => true once it is over } ---- */
  const round = path([[-0.6, 17.2], [-1.7, 15.3], [-3.3, 13.6], [-2.2, 12.8], [-0.7, 13.6], [-0.2, 15.5], [-0.6, 17.2]]), // prettier-ignore
    // (before the clock: the farthest west she comes)
    HALL = (() => {
      let best = 0;
      for (let s = 0; s < round.long; s += 0.1) if (round.at(s).x < round.at(best).x) best = s;
      return best;
    })(),
    flowers = path([[0.1, 21.9], [1.1, 21.7], [1.95, 21.2]]); // prettier-ignore
  const DOES = {
    stelten: {
      // (the popcorn cart goes that way too)
      ok: () => cart.free(),
      begin(q) {
        const me = { s: 0, at: 'go', t: 0 };
        return dt => {
          if (me.at === 'go') {
            // (somebody stays in her way: the other way round, home)
            if (me.back) Object.assign(me, { at: 'home', to: 0, back: 0 });
            else if (walk(q, me, round, HALL, STILTS, dt)) Object.assign(me, { at: 'hat', t: 0 });
          } else if (me.at === 'hat') {
            const was = me.t;
            me.t += dt;
            const at = s => was < s && me.t >= s;
            q.f.face = 1;
            q.pose = me.t > 0.5 && me.t < 2.3 ? 13 : null;
            q.tip = me.t > 0.8 && me.t < 2 ? Math.sin(((me.t - 0.8) / 1.2) * Math.PI) * -0.07 : 0;
            if (at(1.3)) {
              clock.greet();
              if (dist() < 9) sfx.note(784);
            }
            if (me.t > 3.2) Object.assign(me, { at: 'home', to: round.long, back: 0 });
          } else {
            if (me.back > 1) return true;
            if (me.back === 1 && !me.turned) Object.assign(me, { turned: true, to: me.to ? 0 : round.long });
            return walk(q, me, round, me.to, STILTS, dt);
          }
          return false;
        };
      }
    },
    zebra: {
      ok: () => true,
      begin(q) {
        const me = { s: 0, at: 'go', t: 0 };
        return dt => {
          if (me.at === 'go') {
            if (me.back) Object.assign(me, { at: 'home', back: 0 });
            else if (walk(q, me, flowers, flowers.long, ZEBRA, dt)) Object.assign(me, { at: 'smell', t: 0 });
          } else if (me.at === 'smell') {
            const was = me.t,
              { f } = q;
            me.t += dt;
            const at = s => was < s && me.t >= s;
            q.pose = me.t < 0.4 ? null : me.t < 2.4 ? 16 : me.t < 5 ? 17 : null;
            q.tip = me.t > 0.9 && me.t < 2.2 ? Math.sin(me.t * 9) * 0.012 : 0;
            if (at(2.4)) f.hopV = 1.2;
            // (off it blows)
            if (at(5)) S.confetti(f.x + f.face * 0.62, 0.98, f.z + 0.1, ['#F08FB0'], 2, undefined, 0.9);
            if (me.t > 5.6) Object.assign(me, { at: 'home', back: 0 });
          } else {
            if (me.back > 1) return true;
            return walk(q, me, flowers, 0, ZEBRA, dt);
          }
          return false;
        };
      }
    },
    nijlpaard: {
      ok: () => true,
      begin(q) {
        const { f } = q,
          BEAT = 0.36,
          FAR = 1.9,
          N = 6;
        let t = 0;
        return dt => {
          t += dt;
          // (over, a breath, back, a breath; twice)
          const leg = N * BEAT,
            turn = leg + 0.7,
            i = Math.floor(t / turn),
            u = t - i * turn,
            n = Math.min(N, u / BEAT),
            k = Math.min(1, u / leg);
          if (i > 3) return true;
          // (each step a little push, and still for a moment on her toes)
          const s = (Math.floor(n) + Math.min(1, (n % 1) * 1.6)) / N,
            x = (i % 2 ? 1 - s : s) * FAR;
          if (k < 1) {
            f.x = q.home[0] + x;
            f.z = q.home[1] + Math.sin((x / FAR) * Math.PI) * 0.2;
            f.face = i % 2 ? -1 : 1;
            f.lift = Math.sin((n % 1) * Math.PI) * 0.05;
            q.pose = 1 + (Math.floor(n) % 2);
          } else {
            f.x = q.home[0] + (i % 2 ? 0 : FAR);
            f.z = q.home[1];
            f.lift = 0;
            q.pose = null;
          }
          return false;
        };
      }
    }
  };

  /** out of it, wherever it stands; `home`: and then it goes home by itself */
  const drop = (q, home = false) => {
    if (!q.life) return;
    q.life = q.pose = null;
    q.tip = q.f.lift = 0;
    q.rested = 0;
    if (q.way === Infinity) q.way = home ? 0 : null;
  };
  const done = q => {
    const near = Math.hypot(q.f.x - q.home[0], q.f.z - q.home[1]) < 0.1;
    drop(q, !near);
    if (near) {
      [q.f.x, q.f.z] = q.home;
      q.f.face = q.face;
    }
  };
  const free = n => {
      const q = by(n),
        act = q.act.state();
      return !q.life && q.way === null && !q.joy && q.f.spec === q.spec && q.f.g.visible && !act.on && !act.rest;
    },
    start = n => Object.assign(by(n), { way: Infinity, life: DOES[n].begin(by(n)) });
  let next = 2.5,
    low = 0,
    asked = null;
  fair.parts.crossing = () => !!by('stelten').life;
  return {
    drop,
    step(dt) {
      const far = dist();
      for (const q of guests) {
        q.rested += dt;
        if (!q.life) continue;
        // (somebody else has it now, the party or the theatre: it stands where that puts it)
        if (q.way !== Infinity) {
          drop(q);
          continue;
        }
        if (far === Infinity || fair.white()) {
          drop(q);
          [q.f.x, q.f.z] = q.home;
          q.f.face = q.face;
          continue;
        }
        if (q.f.spec !== q.spec) {
          drop(q, true);
          continue;
        }
        const act = q.act.state();
        if (act.on || S.playing()) {
          q.pose = null;
          q.tip = q.f.lift = 0;
          low = 0;
          continue;
        }
        // (sunk down, or all in colour, halfway: a while like that, and then as before and on)
        if (act.rest) {
          q.pose = null;
          if ((low += dt) > 6) {
            low = 0;
            if (q === by('stelten')) q.act.tap();
            else {
              q.act.stop();
              q.f.hopV = 1.6;
            }
          }
          continue;
        }
        if (q.life(dt)) done(q);
      }
      if (asked && free(asked) && DOES[asked].ok()) {
        start(asked);
        asked = null;
      }
      if ((next -= dt) > 0) return;
      next = 0.5;
      if (far > 11 || S.playing() || fair.white() || !fair.past('ribbon') || guests.filter(q => q.life).length > 1 || march.due()) return;
      const name = Object.keys(DOES)
        .filter(n => free(n) && by(n).rested > 7 && DOES[n].ok())
        .sort((a, b) => by(b).rested - by(a).rested)[0];
      if (!name) return;
      start(name);
      next = 3 + Math.random() * 3;
    },
    toy: {
      /** for tests: only this one, as soon as it can */
      go: n => {
        next = 60;
        asked = n;
      },
      state: () => ({ who: GUESTS.filter((_, i) => guests[i].life).map(g => g[0]), at: guests.map(q => (([x, z]) => [+(q.f.x - x).toFixed(2), +(q.f.z - z).toFixed(2)])(S.at([0, 0]))), pose: guests.map(q => q.pose) })
    }
  };
}
