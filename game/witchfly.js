// The witch flies on her broom (Oscar, 2026-11-30: "when we first meet the witch she comes flying on a broom rather than
// jumping out of her own pot"; and once the pumpkin has shrunk she comes flying to see it). So the children know she can fly
// long before the baby wants to.
//   broomFor(S, f, name)   a broom card for the witch's figure `f`: { fig, fly(points, secs, done), flying(), step(dt), lean(x, z) }
//     fly       she rides it along a smooth curve through `points` ([x, y, z] in the world, the first where she starts), in
//               `secs` seconds, astride with her arms up, rocking a little; `done` when she is there
//     lean      the broom stands leaning on its bristles at (x, z), as by a door, while she is on foot
import { STORY, BROOM_Y } from './story.js';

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

/** how far above her path she rides, so her shoes never go into the ground as she lands */
const RIDE_CLEAR = 0.09;

export function broomFor(S, f, name = 'heks-bezem') {
  const b = S.figure(name, STORY.bezem);
  b.thing = true;
  // (it is hers: astride it, and as she gets off and props it up, it is against her drawing; the watchdog lets that be)
  b.with = f;
  b.g.visible = false;
  let ride = null,
    leanAt = null,
    settle = null,
    trick = null,
    tilt = 0,
    // (how far she and her broom are tilted, nose up positive: eased after the way her path climbs or dives)
    nose = 0;
  b.act = () => {
    b.setFrame(0);
    b.tilt = tilt;
  };
  // her near shin and shoe while she rides: a card of their own, the size of hers, in front of the broom (story.js)
  const shin = f.spec === STORY.heks ? S.figure(name + '-been', STORY.heksBeen) : null;
  if (shin) {
    shin.thing = true;
    shin.with = f;
    shin.g.visible = false;
    if (shin.mesh) shin.mesh.castShadow = false;
  } // (the stage clears a card's tilt every step: set again here)
  // where the broom's card sits: its stick on the stick drawn in her riding frame (story.js, frame 14: her far leg behind
  // it, her near leg over it; Oscar, 2026-12-17: "it should be between her legs, so one leg in front of it, one leg
  // behind"). Both cards are 0.005 a unit; the broom's stick is 32.5 down its 72 at the point over her middle, so its card's
  // foot is that far below the line her card puts it on. The broom's card is just behind hers: outside her drawing it
  // carries the straw and the tip on, the same line
  const U = f.H / f.spec.h,
    HIP = (f.spec.h - BROOM_Y) * U - (STORY.bezem.h - 32.5) * U;
  return {
    fig: b,
    flying: () => !!ride,
    /** standing there, it takes off by itself for a little circle and stands again (Oscar, 2026-12-22); false while it
     *  cannot */
    hop() {
      if (!leanAt || ride || settle || trick !== null) return false;
      trick = 0;
      return true;
    },
    fly(points, secs, done, ease = 'both') {
      ride = { points, secs, t: 0, done, ease };
      trick = null;
      nose = 0;
      leanAt = null;
      b.g.visible = true;
    },
    lean(x, z) {
      // (from where it was, as she gets off: she props it up there in half a second, it does not snap there)
      settle = b.g.visible ? { x: b.x, y: b.y, z: b.z, tilt: tilt + (b.lean || 0) * (b.face || 1), t: 0 } : null;
      b.lean = 0;
      f.lean = 0;
      trick = null;
      leanAt = [x, z];
      ride = null;
      if (shin) shin.g.visible = false;
      b.g.visible = true;
    },
    hide() {
      ride = null;
      trick = null;
      f.lean = 0;
      if (shin) shin.g.visible = false;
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
          [nx, ny, nz] = along(ride.points, Math.min(1, e + 0.02));
        // tilted with her path (Oscar, 2026-12-17: "maybe it should be slightly tilted"; and how witches on brooms are
        // drawn: leaning into the flight, a flat broom looks as if she is about to fall off): nose a little down as she
        // comes down, up as she climbs, rocking a hair; level again over the last bit, as she sets down
        const run = Math.hypot(nx - x, nz - z),
          want = run > 1e-4 ? Math.max(-0.2, Math.min(0.16, Math.atan2(ny - y, run) * 0.6)) : nose;
        nose += (want - nose) * Math.min(1, dt * 3);
        const L = (nose + Math.sin(ride.t * 3.5) * 0.025) * Math.min(1, (1 - u) / 0.12);
        if (Math.abs(nx - x) > 0.002) f.face = nx > x ? 1 : -1;
        // (still as she sets down: her shoes hang as low as her standing feet, so a dip put them in the ground)
        const rock = Math.sin(ride.t * 7) * 0.06 * Math.min(1, (1 - u) / 0.2);
        f.x = x;
        f.z = z;
        // (and a touch higher over the last bit, where her riding shoes reach a little under where she stands)
        f.floatY = f.y = y + rock + RIDE_CLEAR;
        f.walking = false;
        b.face = f.face;
        // (0.12 towards the straw, a hair behind her, both measured in her card as it turns after the camera (paper.js turns
        // every card about its own foot by 0.85 of the angle to the camera): put plainly 0.12 to the side, the broom's card
        // swung out in front of her near leg whenever the camera looked from the side)
        const [cx, cz] = S.camAt ? S.camAt() : [x, z + 10],
          th = Math.atan2(cx - x, cz - z) * 0.85,
          at = (lx, lz) => [x + lx * Math.cos(th) + lz * Math.sin(th), z - lx * Math.sin(th) + lz * Math.cos(th)];
        // (the broom a hair in front of her: over her far leg; her near shin a hair in front of the broom)
        // (all three tilted about her feet as one: her card and her shin's turn about that very point; the broom's card turns
        // about its own foot, so that foot is put where her tilt carries it)
        const lean = L * f.face,
          lx = -f.face * 0.12,
          ox = lx * Math.cos(lean) - HIP * Math.sin(lean),
          oy = lx * Math.sin(lean) + HIP * Math.cos(lean);
        f.lean = lean;
        b.lean = lean;
        [b.x, b.z] = at(ox, 0.03);
        if (shin) {
          [shin.x, shin.z] = at(0, 0.06);
          shin.face = f.face;
          shin.floatY = shin.y = f.y;
          shin.lean = lean;
          shin.g.visible = true;
        }
        b.floatY = b.y = y + rock + RIDE_CLEAR + oy;
        // (no rocking tilt of its own while she rides: the stick must stay on the one drawn in her)
        tilt = 0;
        if (u >= 1) {
          const d = ride.done;
          ride = null;
          f.lean = 0;
          b.lean = 0;
      if (shin) shin.g.visible = false;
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
        // (up, once round and down again: level while it flies, in front of where it stood so no tree covers it)
        if (trick !== null) {
          trick += dt;
          const u = Math.min(1, trick / 3.4),
            up = Math.min(1, u * 4, (1 - u) * 4),
            e = up * up * (3 - 2 * up),
            a = 2 * Math.PI * u * u * (3 - 2 * u);
          b.x += 1.1 * Math.sin(a);
          b.floatY = b.y += e * 1.0 + 0.55 * (1 - Math.cos(a));
          b.z += 0.7 * e;
          tilt = 1.22 * (1 - e) + e * 0.22 * Math.sin(2 * a);
          if (u >= 1) trick = null;
        }
      } // (turned about its foot's middle: lifted so the straw stands on the ground)
    }
  };
}
