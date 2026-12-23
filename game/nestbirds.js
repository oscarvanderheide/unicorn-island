// The baby birds in the nest on the pink house's window sill (Oscar, 2026-12-23: "when clicking, one of them should fly a
// little circle. second click, another bird, but it fails to fly and falls then mother bird comes and puts it back in the
// nest"). The rest is Claude's: where it falls, what the others do, where the mother sits.
//
//   by themselves  a cheep now and then; their mother sits on a step of the gable above and looks about
//   a tap          the right-hand one climbs on the rim, stretches its wings, dips (oh!), flies a little circle and lands,
//                  very proud; the others follow it with their eyes and cheer
//   the next       the left-hand one wants that too. It flaps and flaps, jumps, hangs there, and down it goes, head first into
//                  the flower box of the window below. Two feet stick out; up it comes with a leaf on its head. Down comes its
//                  mother, has a look at it, picks it up by its tuft, puts it back in the nest and gives it two little nudges
//   and so on, turn and turn about. A tap while they are busy changes nothing.
//
// Every bird is one card that is always somewhere: it is moved, never swapped or put down. The drawings: nestcards.js
import { NESTFOLK, NEST_SPOTS, NEST_RIM, POSE, CHICK, MOTHER } from './nestcards.js';

const lim = (v, a, b) => Math.max(a, Math.min(b, v)),
  soft = k => k * k * (3 - 2 * k),
  /** how far along from a to b `t` is, 0 .. 1 */
  part = (t, a, b) => lim((t - a) / (b - a), 0, 1),
  mix = (p, q, k) => p.map((v, i) => v + (q[i] - v) * k);
const FLYER = 2,
  FALLER = 0;
// the beats of the fall, in seconds from the tap
const F = {
  rim: 0.45,
  flap: 1.0,
  jump: 2.0,
  hang: 2.35,
  freeze: 3.05,
  drop: 3.27,
  land: 3.72,
  up: 5.0,
  come: 5.4,
  there: 6.7,
  grip: 7.9,
  lift: 8.2,
  over: 9.7,
  down: 10.2,
  nudge: 10.4,
  home: 11.9,
  end: 13.2
};
// and of the little circle
const C = { rim: 0.45, stretch: 1.0, go: 1.8, land: 4.5, proud: 4.9, back: 6.0, end: 6.45 };

/** x, y, z: where the nest lies; house: townhouse() (village.js); below: the window under it, with its flower box; planted(): are
 *  there flowers in that box (it then comes down before them, not behind them) */
export function nestBirds(S, x, y, z, house, below, planted = () => false) {
  const { sfx, girl } = S,
    nest = S.figure('nestkaart', NESTFOLK.nestkaart),
    birds = [0, 1, 2].map(i => S.figure('nestvogel' + i, NESTFOLK.nestvogel)),
    mother = S.figure('moedervogel', NESTFOLK.moedervogel);
  const cs = Math.cos(house.yaw),
    sn = Math.sin(house.yaw),
    /** a spot by the nest: along the house's front, up, out from it */
    at = (al, up, out) => [x + al * cs + out * sn, y + up, z - al * sn + out * cs],
    /** and what is the way back: how far along, up and out a spot is */
    from = ([px, py, pz]) => [(px - x) * cs - (pz - z) * sn, py - y, (px - x) * sn + (pz - z) * cs];
  for (const f of [nest, ...birds, mother]) {
    f.thing = true;
    f.still = true;
    // (square to the house, all of them, so that they stay before and behind each other)
    f.yaw = house.yaw * 0.6;
    if (f !== nest) f.with = nest;
  }
  nest.x = x;
  nest.z = z;
  nest.floatY = nest.y = y;

  /* ---------------- where everybody is: of a bird its middle counts, of the mother her feet ---------------- */
  const U = CHICK.unit,
    N = NESTFOLK.nestkaart,
    spotOf = ([px, py], out) => [(px - N.w / 2) / U, (N.h - py) / U, out],
    home = NEST_SPOTS.map((p, i) => spotOf(p, i === 1 ? -0.03 : -0.015)),
    rim = NEST_RIM.map(([px, py]) => spotOf([px, py - (CHICK.feet - CHICK.cy)], 0.03)),
    step = house.w / 2 / 3.4,
    [gx, gz] = house.loc(house.w / 2 - 1.5 * step, house.d / 2 + 0.02),
    PERCH = from([gx, house.g.position.y + house.h + 0.28, gz]),
    // in the flower box: its middle, among the leaves
    BOX = from([below.at[0] + house.out[0] * 0.235, below.at[1] - below.h / 2 + 0.02, below.at[2] + house.out[1] * 0.235]);
  const pos = home.map(p => p.slice()),
    spin = [0, 0, 0];
  let mum = PERCH.slice();

  let beat = null, // null | 'circle' | 'fall'
    t = 0,
    turn = 0, // whose turn a tap is: 0 the circle, 1 the fall
    asked = false, // (she is on her way to look)
    call = 5,
    open = 0, // all three with their beaks wide, for so long still
    look = 0,
    idle = 0,
    flaps = 0,
    time = 0,
    leaf = false;
  const count = { circles: 0, falls: 0 };
  const done = new Set();
  /** once in a beat, when it gets that far */
  const once = (when, name, fn) => {
    if (t < when || done.has(name)) return;
    done.add(name);
    fn();
  };
  const near = r => Math.hypot(girl.x - x, girl.z - z) < r;
  const begin = () => {
    asked = false;
    if (beat || S.playing()) return;
    beat = turn ? 'fall' : 'circle';
    turn = 1 - turn;
    t = flaps = 0;
    open = 0;
    done.clear();
    look = 1;
    if (!S.riding()) S.faceTo(x, z);
    sfx.peep();
  };
  const tap = () => {
    if (beat || asked || S.playing()) return;
    open = 0.9;
    sfx.peep();
    // from far off she comes to look first, to a spot beside the window that hides neither the nest nor the flower box
    const [al, , out] = from([girl.x, y, girl.z]);
    if (S.riding() || S.flying() || (Math.abs(al) > 0.75 && Math.abs(al) < 2.2 && out < 2.4)) return begin();
    const [wx, , wz] = at(-1.15, 0, 1.0);
    asked = 6;
    S.walkThen(wx, wz, begin, 0.5);
  };
  for (const f of [nest, ...birds, mother]) f.onTap = tap;

  /* ---------------- the little circle ---------------- */
  const circle = (dt, pose) => {
    const i = FLYER,
      R = rim[i],
      f = birds[i];
    // up on the rim, a look over it, twice a slow stretch of the wings
    if (t < C.go) {
      const k = part(t, 0, C.rim);
      pos[i] = mix(home[i], R, soft(k));
      pos[i][1] += Math.sin(k * Math.PI) * 0.07;
      pose[i] = t < C.rim ? 'up' : t < C.stretch ? 'gulp' : ['flapUp', 'stand', 'flapUp', 'flapDown'][Math.floor(part(t, C.stretch, C.go) * 3.99)];
      f.lean = 0;
      pose[0] = pose[1] = 'right';
    } else if (t < C.land) {
      once(C.go, 'off', () => sfx.flutter());
      const k = part(t, C.go, C.land),
        // (it is slow to get going and slow to land)
        a = (k + (soft(k) - k) * 0.6) * Math.PI * 2,
        dip = Math.sin(part(k, 0, 0.16) * Math.PI),
        was = pos[i];
      pos[i] = [
        R[0] - 0.72 * Math.sin(a),
        R[1] + 0.33 * (1 - Math.cos(a)) - 0.17 * dip + Math.sin(k * 40) * 0.012,
        R[2] + 0.5 * Math.sin(a / 2)
      ];
      flaps += dt * (dip > 0.05 ? 16 : 9);
      pose[i] = (dip > 0.05 ? 'panic' : 'flap') + (Math.floor(flaps) % 2 ? 'Down' : 'Up');
      f.lean = lim(((was[0] - pos[i][0]) / Math.max(dt, 1e-3)) * 0.16, -0.32, 0.32);
      once(C.go + 0.55, 'glad', () => sfx.peep());
      once(C.go + 1.3, 'more', () => sfx.flutter());
      once(C.go + 2.0, 'more2', () => sfx.flutter());
      for (const n of [0, 1]) pose[n] = watch(n, pos[i]);
    } else {
      once(C.land, 'down', () => {
        sfx.rustle(0.6);
        count.circles++;
      });
      // it wobbles on the rim, and then: ta-daa
      const w = part(t, C.land, C.proud + 0.2);
      f.lean = Math.sin(w * Math.PI * 3) * 0.28 * (1 - w);
      const k = part(t, C.back, C.end);
      pos[i] = mix(R, home[i], soft(k));
      pos[i][1] += Math.sin(k * Math.PI) * 0.07;
      pose[i] = t < C.proud ? (Math.floor(t * 9) % 2 ? 'flapUp' : 'flapDown') : t < C.back ? 'proud' : 'sit';
      once(C.proud, 'hurray', () => {
        sfx.peep();
        [170, 340, 520].forEach(d => setTimeout(() => sfx.peep(), d));
      });
      const cheer = t > C.proud && t < C.back && Math.floor(t * 5) % 2;
      pose[0] = pose[1] = cheer ? 'wide' : 'right';
      if (t >= C.end) finish();
    }
  };

  /* ---------------- the one that falls ---------------- */
  const fall = (dt, pose, mPose) => {
    const i = FALLER,
      R = rim[i],
      f = birds[i],
      // (it jumps out and a little up, clear of the shutters, and comes down in the box straight below)
      HIGH = [R[0] - 0.12, R[1] + 0.2, 0.2],
      LOW = [HIGH[0] + 0.02, HIGH[1] - 0.12, 0.22],
      // (head down in the leaves only its behind shows; and sitting up again)
      full = planted(),
      IN = [BOX[0] - 0.02, BOX[1] + (full ? 0.02 : -0.02), BOX[2] + (full ? 0.1 : 0)],
      SIT = [IN[0], BOX[1] + 0.045, IN[2]];
    f.lean = 0;
    if (t < F.jump) {
      const k = part(t, 0, F.rim),
        trying = t > F.flap;
      pos[i] = mix(home[i], R, soft(k));
      pos[i][1] += Math.sin(k * Math.PI) * 0.07;
      if (t < F.rim) pose[i] = 'up';
      else if (!trying) pose[i] = 'gulp';
      else {
        // flap, flap, flap: not a finger high
        once(F.flap, 'try', () => sfx.flutter());
        once(F.flap + 0.5, 'try2', () => sfx.flutter());
        flaps += dt * 11;
        pose[i] = Math.floor(flaps) % 2 ? 'flapDown' : 'flapUp';
        pos[i][1] += Math.abs(Math.sin((t - F.flap) * 9)) * 0.03;
        f.lean = Math.sin((t - F.flap) * 14) * 0.08;
      }
      pose[1] = pose[2] = 'left';
    } else if (t < F.land) {
      once(F.jump, 'jump', () => sfx.peep());
      once(F.hang, 'hang', () => sfx.flutter());
      once(F.hang + 0.35, 'hang2', () => sfx.flutter());
      if (t < F.hang) {
        const k = part(t, F.jump, F.hang);
        pos[i] = mix(R, HIGH, 1 - (1 - k) * (1 - k));
      } else if (t < F.drop) {
        pos[i] = mix(HIGH, LOW, part(t, F.hang, F.drop) ** 2);
        if (t < F.freeze) pos[i][0] += Math.sin(t * 38) * 0.012;
      } else {
        const k = part(t, F.drop, F.land);
        pos[i] = [LOW[0] + (IN[0] - LOW[0]) * k, LOW[1] + (IN[1] - LOW[1]) * k * k, LOW[2] + (IN[2] - LOW[2]) * k];
        once(F.drop, 'whee', () => sfx.whoosh());
      }
      // (for a blink it does not flap any more: oh dear)
      flaps += dt * 22;
      pose[i] = t < F.freeze ? (Math.floor(flaps) % 2 ? 'panicDown' : 'panicUp') : 'panicUp';
      f.lean = t > F.drop ? part(t, F.drop, F.land) * Math.PI : 0;
      pose[1] = pose[2] = t < F.freeze ? 'left' : 'under';
      if (t > F.freeze) mPose.f = 4;
    } else if (t < F.up) {
      once(F.land, 'plof', () => {
        const [px, py, pz] = at(IN[0], IN[1] + 0.1, IN[2] + 0.05);
        S.confetti(px, py, pz, ['#7f9d5e', '#93b071', '#CDBBA4'], 9, undefined, 1.3);
        sfx.rustle(1.2);
        sfx.thud(0.4);
        count.falls++;
      });
      const k = part(t, F.land, F.land + 0.25),
        kick = t > F.land + 0.45 && t < F.land + 1.0;
      pos[i] = IN.slice();
      pos[i][1] += Math.sin(k * Math.PI) * 0.035;
      pose[i] = 'legs';
      f.lean = kick ? Math.sin(t * 26) * 0.16 : 0;
      once(F.land + 0.45, 'kick', () => sfx.rustle(0.5));
      pose[1] = pose[2] = 'under';
      mPose.f = 4;
      leaf = true;
    } else {
      // up it comes with a leaf on its head
      once(F.up, 'pop', () => {
        sfx.rustle(0.6);
        sfx.peep();
      });
      once(F.come, 'mama', () => sfx.flutter());
      // where she goes: beside it on the edge of the box, up in a bow, and beside the nest. With her beak to the left
      const beak = n => {
        const [bx, by] = MOTHER.beak[n];
        return [-(bx - MOTHER.cx) / U, (MOTHER.feet - by) / U];
      };
      const HANG = 0.105, // (from its tuft to its middle)
        // (its tuft in her bent beak)
        BY = [SIT[0] - beak(3)[0], SIT[1] + HANG - beak(3)[1], SIT[2] + 0.04],
        // (over its own place in the nest, and it hangs right above it; then lower, and it sits)
        OVER = [home[i][0] - beak(1)[0], home[i][1] + 0.22 + HANG - beak(1)[1], 0.1],
        DOWN = [OVER[0], OVER[1] - 0.2, 0.06];
      if (t < F.come) mPose.f = 4;
      else if (t < F.there) {
        const k = part(t, F.come, F.there),
          e = soft(k);
        mum = mix(PERCH, BY, e);
        // (out and round, down along the front, and she brakes above the box)
        mum[0] += Math.sin(k * Math.PI) * 0.3;
        mum[2] += Math.sin(k * Math.PI) * 0.45;
        mum[1] += Math.sin(k * Math.PI) * 0.12;
        mPose.f = 'fly';
        mPose.face = k > 0.25 || PERCH[0] > BY[0] ? -1 : 1;
      } else if (t < F.lift) {
        mum = BY.slice();
        mPose.face = -1;
        // she sits, has a good look at it, bends down
        mPose.f = t < F.there + 0.6 ? 0 : t < F.grip - 0.3 ? 5 : 3;
        once(F.there + 0.1, 'well', () => sfx.peep());
        once(F.grip, 'got', () => sfx.click());
      } else if (t < F.nudge) {
        const k = part(t, F.lift, F.over),
          d = part(t, F.over, F.down);
        mum = t < F.over ? mix(BY, OVER, soft(k)) : mix(OVER, DOWN, soft(d));
        mum[0] += Math.sin(k * Math.PI) * 0.22;
        mum[2] += Math.sin(k * Math.PI) * 0.3;
        // (it is heavy: she goes up in pulls)
        mum[1] += Math.sin(k * Math.PI * 6) * 0.025 * Math.sin(k * Math.PI);
        mPose.f = 'fly';
        mPose.face = -1;
        once(F.lift, 'up1', () => sfx.flutter());
        once(F.lift + 0.6, 'up2', () => sfx.flutter());
        once(F.down, 'in', () => sfx.rustle(0.6));
      } else if (t < F.home) {
        // two little nudges, and off falls the leaf
        const n = Math.sin(part(t, F.nudge + 0.1, F.home - 0.2) * Math.PI * 4);
        mum = DOWN.slice();
        mum[0] -= Math.max(0, n) * 0.07;
        mum[1] -= Math.max(0, n) * 0.05;
        mPose.f = 'fly';
        mPose.face = -1;
        once(F.nudge + 0.75, 'leaf', () => {
          leaf = false;
          const [px, py, pz] = at(home[i][0], home[i][1] + 0.12, 0.08);
          S.confetti(px, py, pz, ['#7f9d5e'], 1, undefined, 0.7);
          sfx.peep();
        });
      } else {
        once(F.home, 'thanks', () => {
          sfx.flutter();
          [0, 160, 330].forEach(q => setTimeout(() => sfx.peep(), q));
        });
        const k = part(t, F.home, F.end);
        mum = mix(DOWN, PERCH, soft(k));
        mum[2] += Math.sin(k * Math.PI) * 0.35;
        mum[1] += Math.sin(k * Math.PI) * 0.15;
        mPose.f = k < 1 ? 'fly' : 0;
        mPose.face = 1;
      }
      // and the little one: in the box, in her beak, in the nest
      if (t < F.grip) {
        const k = part(t, F.up, F.up + 0.2);
        pos[i] = mix(IN, SIT, soft(k));
        pose[i] = t < F.come + 0.3 ? 'dizzy' : 'sorry';
        f.lean = t < F.come + 0.3 ? Math.sin((t - F.up) * 9) * 0.13 : 0;
      } else if (t < F.nudge) {
        const b = beak(t < F.lift ? 3 : 1),
          hung = [mum[0] + b[0], mum[1] + b[1] - HANG, mum[2] + (t < F.lift ? -0.04 : 0.02)];
        // (into the nest it goes behind the straw)
        pos[i] = mix(hung, home[i], soft(part(t, F.over + 0.1, F.down)));
        pose[i] = t < F.lift ? 'sorry' : t < F.down ? 'carried' : 'leaf';
        f.lean = t > F.lift && t < F.over ? Math.sin((t - F.lift) * 5) * 0.14 : 0;
      } else {
        pos[i] = home[i].slice();
        pose[i] = leaf ? 'leaf' : 'right';
      }
      const m = t < F.down ? pos[i] : mum;
      pose[1] = watch(1, m);
      pose[2] = watch(2, m);
      if (t >= F.home) {
        const wide = t < F.home + 1 && Math.floor(t * 5) % 2;
        for (const n of [0, 1, 2]) pose[n] = wide ? 'wide' : 'up';
      }
      if (t >= F.end) finish();
    }
  };
  /** which way nestling n looks to see p */
  const watch = (n, p) => {
    const dx = p[0] - home[n][0],
      dy = p[1] - home[n][1];
    return Math.abs(dx) > Math.abs(dy) * 0.9 ? (dx < 0 ? 'left' : 'right') : dy > 0 ? 'up' : 'under';
  };
  const finish = () => {
    beat = null;
    mum = PERCH.slice();
    birds.forEach((f, i) => {
      pos[i] = home[i].slice();
      f.lean = 0;
    });
    call = 6;
    idle = 0;
  };

  return {
    g: nest.g,
    tap,
    state: () => ({ open: open > 0, beat, t, turn, ...count, birds: birds.map(f => NAMES[f.frame]), mother: mother.frame }),
    step({ dt }) {
      time += dt;
      idle += dt;
      if (asked && (asked -= dt) <= 0) asked = false;
      const pose = ['sit', 'sit', 'sit'],
        mPose = { f: idle % 9 > 7.4 ? 5 : 0, face: -1 };
      if (beat) {
        // (a slow frame makes it wait, not jump)
        dt = Math.min(dt, 0.12);
        t += dt;
        (beat === 'circle' ? circle : fall)(dt, pose, mPose);
        if (beat === 'circle') mPose.f = t > C.proud ? 0 : 3;
      } else {
        // a cheep now and then gives them away, when she is close enough to hear
        call -= dt;
        if (call <= 0) {
          call = 6 + Math.random() * 6;
          if (near(7)) {
            open = 0.8;
            sfx.peep();
          }
        }
        // (each shuts its eyes for a moment in its own time)
        pose.forEach((_, i) => (idle + i * 1.7) % 5 > 4.75 && (pose[i] = 'sleep'));
      }
      if (open > 0) {
        open -= dt;
        if (!beat) for (const i of [0, 1, 2]) pose[i] = Math.floor(time * 5 + i * 0.4) % 2 ? 'wide' : 'sit';
      }
      birds.forEach((f, i) => {
        const [bx, by, bz] = at(...pos[i]),
          L = f.lean || 0,
          up = (CHICK.h - CHICK.cy) / U;
        // (it turns round its middle, not round its feet)
        f.x = bx + Math.sin(L) * up;
        f.z = bz;
        f.floatY = f.y = by - Math.cos(L) * up;
        f.setFrame(POSE[pose[i]]);
      });
      mother.face = mPose.face;
      mother.setFrame(mPose.f === 'fly' ? 1 + (Math.floor(time * 9) % 2) : mPose.f);
      const [mx, my, mz] = at(...mum);
      mother.x = mx - ((MOTHER.cx - MOTHER.w / 2) / U) * mother.face;
      mother.z = mz;
      mother.floatY = mother.y = my - (MOTHER.h - MOTHER.feet) / U;
      // the camera leans in while it goes on, and goes down with the one that falls
      if (beat && near(4.2) && !S.playing() && !S.riding()) {
        const low = beat === 'fall' ? soft(part(t, F.freeze, F.land)) * (1 - soft(part(t, F.lift, F.over))) : 0;
        S.lens({
          anchor: true,
          calm: true,
          span: 5.9,
          tall: 3.6,
          rise: 0.2,
          riseTall: 0.24,
          ax: x + 0.1,
          az: z + 0.3,
          fx: 0.06,
          fz: 0.06,
          fy: 1,
          ly: 1.27 - low * 0.32,
          min: 3.4,
          range: 3,
          dof: 0.5
        });
      }
    }
  };
}
const NAMES = Object.keys(POSE);
