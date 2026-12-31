// The pasture's animals at night: when evening falls they walk into their shed (shed.js) one after the other, the ones who
// lie at the back first, and sleep there in one heap in the straw; in the morning they come out again, each to where it was.
//   a tap        it lifts its head, says something, and sleeps on
//   a gift       she comes to it with the bottle, or something to eat: it gets up and meets her on the doorstep, and goes
//                back to bed when it has had it
// Their own step rests while `has` says so (set-wei.js). If she is not there to see it, they are simply in, or out.
import { go } from './farm-jokes.js';

/** list: [the animal's toy, [x, z] its bed from the middle of the shed's front, which way it faces, its first lying drawing
 *  (asleep; the next one is awake), its sound, may it go now, its bed further back for a
 *  night with guests in the straw]; bottle: the milk bottle (farmbits.js) */
export function bedtime(S, shed, list, bottle) {
  const { girl, sfx } = S,
    [fx, fz] = shed.front,
    sleepers = list.map(([q, [bx, bz], face, lying, say, may, aside], i) => ({
      q,
      f: q.f,
      i,
      bed: [fx + bx, fz + bz],
      door: [fx + bx * 0.6, fz + 0.9],
      step: [fx + bx * 0.2, fz + 0.95],
      face,
      lying,
      say,
      may,
      mode: 'out', // out | in (on its way to bed) | bed | leave (on its way out) | fed (to the doorstep, for what she brings)
      way: [],
      wait: 0,
      up: 0,
      fed: 0,
      home: null,
      own: [fx + bx, fz + bz],
      aside: aside && [fx + aside[0], fz + aside[1]],
      with: null
    })),
    of = new Map(sleepers.map(m => [m.q, m]));
  let night = false;
  // (somebody else has it just now: the bottle, her head, the flute player's walk, the feast at the long table)
  const lent = m => m.f.perched || m.q.strolling?.() || S.playing()?.name === 'taartfeest' || (m.mode !== 'fed' && bottle.still(m.f)),
    drinks = m => bottle.state().drinking === m.f.name,
    seen = () => S.where() === 'wei' && Math.hypot(girl.x - fx, girl.z - fz) < 15,
    walk = tick => 1 + (Math.floor(tick / 3) % 2);
  // (all in one heap: for the watchdog each belongs with the next, and the last with the kittens)
  /** through the doors and over the straw: straight on, whatever keeps her out there */
  const over = (f, [x, z], v, dt) => {
    const dx = x - f.x,
      dz = z - f.z,
      d = Math.hypot(dx, dz),
      s = Math.min(1, (v * dt) / (d || 1));
    f.walking = d > 0.06;
    if (!f.walking) return true;
    f.x += dx * s;
    f.z += dz * s;
    if (Math.abs(dx) > 0.04) f.face = Math.sign(dx);
    return false;
  };
  const lieDown = m => {
    m.mode = 'bed';
    [m.f.x, m.f.z] = m.bed;
    m.f.face = m.face;
    m.f.walking = false;
    m.with = m.f.with;
    m.f.with = sleepers[m.i + 1]?.f || shed.cats;
  };
  const getUp = m => {
    m.f.with = m.with;
    m.up = 0;
  };
  const wake = m => {
    m.mode = 'out';
    m.f.walking = false;
  };
  for (const m of sleepers) {
    const { f } = m,
      act = f.act,
      tap = f.onTap,
      feedAt = f.feedAt;
    f.act = tick => {
      if (m.mode === 'out' || lent(m)) return act(tick);
      if (m.mode === 'fed' && !f.walking) return act(tick);
      f.tilt = 0;
      f.setFrame(m.mode === 'bed' ? m.lying + (m.up > 0 ? 1 : 0) : f.walking ? walk(tick) : 0);
    };
    f.onTap = (...a) => {
      if (m.mode === 'out' || lent(m)) return tap?.(...a);
      if (m.mode === 'bed') m.up = 1.8;
      sfx[m.say]?.();
    };
    // (asked while she walks up to it with something, and until it is where she can give it)
    f.feedAt = () => {
      if (m.mode === 'out' || m.mode === 'leave') return feedAt ? feedAt() : bottle.state().held && [f.x, f.z];
      if (m.mode !== 'fed') {
        if (m.mode === 'bed') getUp(m);
        shed.set(true);
        m.mode = 'fed';
      }
      m.fed = 6;
      return m.step;
    };
  }
  const start = (m, mode, wait) => {
    m.mode = mode;
    m.wait = wait;
    m.way = null;
  };
  shed.keep(() => sleepers.some(m => ['in', 'leave', 'fed'].includes(m.mode)));
  return {
    has: q => {
      const m = of.get(q);
      return !!m && m.mode !== 'out' && !lent(m);
    },
    /** the i-th lifts its head a moment */
    look: i => (sleepers[i].up = 1.8),
    /** room at the front for who sleeps here tonight, or not (whoever lies there already stays where it is) */
    guests: on => {
      for (const m of sleepers) if (m.aside && m.mode !== 'bed') m.bed = on ? m.aside : m.own;
    },
    state: () => ({ night, modes: sleepers.map(m => m.mode), up: sleepers.filter(m => m.up > 0).length }),
    step({ dt, eve }) {
      const was = night;
      night = eve > 0.5;
      const there = seen();
      if (night !== was) for (const m of sleepers) m.wait = 0;
      let turn = 0;
      shed.fill(night && sleepers.some(m => m.mode !== 'out'));
      for (const m of night ? sleepers : [...sleepers].reverse()) {
        const { f, q } = m;
        if (lent(m)) continue;
        if (m.mode === 'fed') {
          if (drinks(m)) m.fed = 1.2;
          else if (over(f, m.step, 1.5, dt)) m.fed -= dt;
          if (m.fed > 0) continue;
          start(m, night ? 'in' : 'leave', 0);
        }
        m.up = Math.max(0, m.up - dt);
        if (night && (m.mode === 'out' || m.mode === 'leave')) {
          if (m.may && !m.may()) continue;
          if (m.mode === 'out') {
            // (first it finishes what it was doing; a film or a concert goes on)
            if (there && (shed.inside(girl) || S.playing() || q.errand?.())) continue;
            q.relocate?.();
            f.relocate?.();
            q.send?.(null);
            f.tilt = f.lift = 0;
            m.home = [f.x, f.z];
          }
          shed.set(true);
          start(m, 'in', there ? 0.6 + 1.1 * turn++ : 0);
        } else if (!night && (m.mode === 'bed' || m.mode === 'in')) {
          // (a film may ask them out: the morning after the storm, shednight.js)
          if (there && S.playing() && !S.playing().letOut) continue;
          if (m.mode === 'bed') getUp(m);
          shed.set(true);
          start(m, 'leave', there ? 1.2 + 1.0 * turn++ : 0);
        }
        if (m.mode !== 'in' && m.mode !== 'leave') continue;
        if (!there) {
          if (m.mode === 'in') lieDown(m);
          else {
            [f.x, f.z] = m.home;
            wake(m);
          }
          continue;
        }
        if ((m.wait -= dt) > 0) {
          f.walking = false;
          continue;
        }
        if (!m.way) {
          const goal = m.mode === 'in' ? m.door : m.home,
            round = from => S.wayFor(from, ...goal);
          m.way =
            m.mode === 'in'
              ? f.z < fz + 1.1 && Math.abs(f.x - fx) < 2
                ? [m.bed]
                : [...round(f), m.door, m.bed]
              : [m.door, m.home];
        }
        const to = m.way[0],
          v = f.H > 0.6 ? 1.3 : 1.6;
        if (to === m.bed || (to === m.door && m.mode === 'leave') ? over(f, to, v, dt) : go(S, f, ...to, v, dt)) {
          m.way.shift();
          if (!m.way.length) m.mode === 'in' ? lieDown(m) : wake(m);
        }
      }
    }
  };
}
