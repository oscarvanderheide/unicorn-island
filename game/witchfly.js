// The witch flies on her broom (Oscar, 2026-11-30: "when we first meet the witch she comes flying on a broom rather than
// jumping out of her own pot"; and once the pumpkin has shrunk she comes flying to see it). So the children know she can fly
// long before the baby wants to.
//   broomFor(S, f, name)   a broom card for the witch's figure `f`: { fig, fly(points, secs, done), flying(), step(dt), lean(x, z) }
//     fly       she rides it along a smooth curve through `points` ([x, y, z] in the world, the first where she starts), in
//               `secs` seconds, astride with her arms up, rocking a little; `done` when she is there
//     lean      the broom stands leaning on its bristles at (x, z), as by a door, while she is on foot
import { STORY } from './story.js';

/** a point on a smooth curve through pts (Catmull-Rom), u from 0 to 1 */
export function along(pts, u) {
  const n = pts.length - 1,
    s = Math.min(n - 1e-6, Math.max(0, u * n)),
    i = Math.floor(s),
    k = s - i;
  const p0 = pts[Math.max(0, i - 1)],
    p1 = pts[i],
    p2 = pts[i + 1],
    p3 = pts[Math.min(n, i + 2)];
  return [0, 1, 2].map(
    j =>
      0.5 *
      (2 * p1[j] +
        (-p0[j] + p2[j]) * k +
        (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * k * k +
        (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * k * k * k)
  );
}

export function broomFor(S, f, name = 'heks-bezem') {
  const b = S.figure(name, STORY.bezem);
  b.thing = true;
  // (it is hers: astride it, and as she gets off and props it up, it is against her drawing; the watchdog lets that be)
  b.with = f;
  b.g.visible = false;
  let ride = null,
    leanAt = null,
    settle = null,
    tilt = 0;
  b.act = () => {
    b.setFrame(0);
    b.tilt = tilt;
  }; // (the stage clears a card's tilt every step: set again here)
  // where the stick crosses her, above her feet: at her hips, behind her dress, so it sticks out on both sides of her skirt
  // and her legs hang down below it, one on each side (Oscar, 2026-12-17: "the broom is also not between her legs"; at 0.3 it
  // ran across her stockings in front of her, as if she stood on it)
  const HIP = 0.38;
  return {
    fig: b,
    flying: () => !!ride,
    fly(points, secs, done, ease = 'both') {
      ride = { points, secs, t: 0, done, ease };
      leanAt = null;
      b.g.visible = true;
    },
    lean(x, z) {
      // (from where it was, as she gets off: she props it up there in half a second, it does not snap there)
      settle = b.g.visible ? { x: b.x, y: b.y, z: b.z, tilt, t: 0 } : null;
      leanAt = [x, z];
      ride = null;
      b.g.visible = true;
    },
    hide() {
      ride = null;
      leanAt = null;
      settle = null;
      b.g.visible = false;
    },
    step(dt) {
      if (ride) {
        ride.t += dt;
        // (ease 'out': she is already flying when she comes into sight, and slows down only to land)
        const u = Math.min(1, ride.t / ride.secs),
          e = ride.ease === 'out' ? u * (2 - u) : u * u * (3 - 2 * u);
        const [x, y, z] = along(ride.points, e),
          [nx, , nz] = along(ride.points, Math.min(1, e + 0.02));
        if (Math.abs(nx - x) > 0.002) f.face = nx > x ? 1 : -1;
        const rock = Math.sin(ride.t * 7) * 0.06;
        f.x = x;
        f.z = z;
        f.floatY = f.y = y + rock;
        f.walking = false;
        b.face = f.face;
        b.x = x - f.face * 0.12;
        // (behind her: her skirt covers the stick between her legs)
        b.z = z - 0.05;
        b.floatY = b.y = y + rock + HIP - b.H * 0.5;
        tilt = Math.sin(ride.t * 3.5) * 0.05;
        if (u >= 1) {
          const d = ride.done;
          ride = null;
          if (d) d();
        }
      } else if (leanAt) {
        b.face = 1;
        tilt = 1.22;
        b.x = leanAt[0];
        b.z = leanAt[1];
        b.floatY = b.y = (S.heightAt(leanAt[0], leanAt[1]) ?? 0) + (b.W / 2) * Math.sin(tilt) - 0.04;
        if (settle) {
          settle.t += dt;
          const u = Math.min(1, settle.t / 0.6),
            e = u * u * (3 - 2 * u);
          b.x = settle.x + (b.x - settle.x) * e;
          b.z = settle.z + (b.z - settle.z) * e;
          b.floatY = b.y = settle.y + (b.y - settle.y) * e;
          tilt = settle.tilt + (tilt - settle.tilt) * e;
          if (u >= 1) settle = null;
        }
      } // (turned about its foot's middle: lifted so the straw stands on the ground)
    }
  };
}
