// Following the seals round the bathing bay. A tap on the pup while she swims: it barks and sets off, looking back and
// waiting when she falls behind. On the way a second pup pops up and falls in behind it, and further on a third, so it ends
// as a little line of seals. Back where they started they clap, the two friends dive away and the pup goes back to its
// round. Nothing to win: she may turn off at any moment, and then they wait a while and go home.
// `o`: { pup (the lagoon's swimmer), floater, bob, splash, ripple, inWater(), W([x, z]) }
import { CARDS4 } from './cards4.js';

// the round (the set's measure), and at which of its spots a friend comes up
const WAY = [
    [-4.4, 11.3],
    [-5.0, 13.4],
    [-3.6, 17.0],
    [0.6, 17.4],
    [3.0, 14.4],
    [1.0, 12.0],
    [-2.4, 10.8],
    [-5.0, 11.2]
  ],
  JOIN = { 2: 0, 4: 1 },
  GAP = 0.95;

export function sealTour(S, o) {
  const { girl, sfx } = S,
    { pup } = o,
    friends = [0.82, 0.68].map((k, i) => {
      const spec = CARDS4.zeehondje,
        f = o.floater('zeehondje' + (i + 2), { ...spec, size: spec.size * k }, 116);
      f.g.visible = false;
      f.in = false;
      f.act = tick => f.setFrame(t && phase === 'clap' ? Math.floor(tick / 2 + i) % 2 : 0);
      return f;
    });
  let on = false,
    phase = null, // lead | clap
    at = 0,
    t = 0,
    lost = 0,
    calls = 0,
    tours = 0,
    trail = [];
  const call = () => {
    sfx.sealPup();
    pup.f.hopV = 1.6;
    calls++;
  };
  const end = () => {
    on = false;
    phase = null;
    for (const f of friends) {
      if (f.in) o.splash(f.x, f.z, 10, 2.2);
      f.in = f.g.visible = false;
    }
    // back to its own loop, swimming there
    pup.mode = 'back';
    pup.t = 0;
  };
  /** where the leader was, `back` steps along its wake */
  const wake = back => {
    let [px, pz] = [pup.f.x, pup.f.z];
    for (const [x, z] of trail) {
      const d = Math.hypot(x - px, z - pz);
      if (d >= back) return [px + ((x - px) * back) / d, pz + ((z - pz) * back) / d];
      back -= d;
      px = x;
      pz = z;
    }
    return [px, pz];
  };
  return {
    friends,
    on: () => on,
    clapping: () => phase === 'clap',
    bark: () => call(),
    start() {
      on = true;
      phase = 'lead';
      at = 0;
      t = lost = 0;
      tours++;
      trail = [];
      pup.mode = 'tour';
      pup.t = 0;
      call();
    },
    state: () => ({ going: on, phase, at, tours, calls, with: friends.filter(f => f.in).length, pup: [pup.f.x, pup.f.z] }),
    step(dt) {
      t += dt;
      const f = pup.f;
      if (phase === 'clap') {
        if (Math.floor(t / 0.7) !== Math.floor((t - dt) / 0.7) && t < 2.2) call();
        if (t > 2.8) end();
        return;
      }
      const [x, z] = o.W(WAY[at]),
        dx = x - f.x,
        dz = z - f.z,
        d = Math.hypot(dx, dz),
        away = Math.hypot(girl.x - f.x, girl.z - f.z);
      // she is far behind, or out of the water, or busy with something else: it waits and looks back
      if (away > 3.2 || !o.inWater() || S.playing()) {
        lost += dt;
        if (Math.abs(girl.x - f.x) > 0.1) f.face = Math.sign(girl.x - f.x);
        if (Math.floor(lost / 3) !== Math.floor((lost - dt) / 3)) call();
        if (lost > 12) end();
        return;
      }
      lost = 0;
      const st = Math.min(d, (away < 1.6 ? 1.7 : 1.2) * dt);
      if (d > 0.01) {
        f.x += (dx / d) * st;
        f.z += (dz / d) * st;
        if (Math.abs(dx) > 0.15) f.face = Math.sign(dx);
      }
      if (!trail.length || Math.hypot(trail[0][0] - f.x, trail[0][1] - f.z) > 0.15) trail.unshift([f.x, f.z]);
      trail.length = Math.min(trail.length, 40);
      if (d < 0.08) {
        const who = JOIN[at];
        if (who !== undefined && !friends[who].in) {
          const q = friends[who];
          q.in = q.g.visible = true;
          [q.x, q.z] = wake(GAP * (who + 1));
          q.hopV = 2.4;
          sfx.splash();
          o.splash(q.x, q.z, 14, 2.4, 0.2);
          call();
        }
        at++;
        if (at >= WAY.length) {
          at = 0;
          phase = 'clap';
          t = 0;
          sfx.giggle();
          S.confetti(f.x, f.y + 0.7, f.z, ['#f2c65c', '#fbf5ea'], 16);
        }
      }
    },
    /** every frame: the friends swim along behind */
    idle(dt, time = performance.now() / 1000) {
      friends.forEach((q, i) => {
        if (!q.in) return;
        const [x, z] = wake(GAP * (i + 1)),
          dx = x - q.x,
          dz = z - q.z,
          k = Math.min(1, dt * 5);
        q.x += dx * k;
        q.z += dz * k;
        if (Math.abs(dx) > 0.03) q.face = Math.sign(dx);
        o.bob(q, time, i * 2.3 + 1);
      });
    }
  };
}
