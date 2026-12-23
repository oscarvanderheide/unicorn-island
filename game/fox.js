// The fox by the forest's signpost, and the wood mouse it never catches (Oscar, 2026-12-23: "i'd like a fox (dont forget
// interactions) on the area with signposts in forest"). It hunts the way foxes do: it listens, gathers itself, springs
// high and comes down nose first in the ferns, where it sticks. Nobody is caught, nobody is hurt.
//   a tap on the fox, or on one of its ferns   that fern rustles, the fox cocks its head, leaps and dives in. Only its legs
//                 and brush stick out. It works itself loose with a frond on its head, and the mouse looks on by another fern
//   the next      it dives again; the mouse climbs up its hind end and is on its head when it comes out. The fox looks for it
//                 left and right
//   the next      it looks up: there you are. It curls up, and the mouse stays on its back
//   the next      one eye opens, the mouse runs for the ferns, the fox stretches, and it can all begin again
// Left alone it sits, and now and then a fern stirs and its ears go there. In somebody's way it moves to another spot.
import { FOX } from './foxcards.js';
import { MOUSE } from './farmcards.js';
import { FERN, walker } from './forest-jokes.js';

const GREEN = ['#5f8665', '#6f9670', '#c79a66', '#b9785a'],
  clamp = k => Math.max(0, Math.min(1, k)),
  ease = k => k * k * (3 - 2 * k),
  U = FOX.size / FOX.h; // one unit of its drawing in the world

// where the mouse sits on it: [units from the middle towards its nose, units above the ground]
const RUMP = [-2, 116],
  CROWN = [16, 138],
  BACK = [-34, 74];

/** o.ferns: [x, z, from x, from z] each fern and where it leaps from; o.rests: where it sits; o.behind: two points behind the
 *  beech, from left to right, by which it slips from one side to the other. All in the set's measure */
export function fox(S, o) {
  const { girl, sfx } = S,
    f = S.figure('bosvos', FOX),
    m = S.figure('bosmuis', { ...MOUSE, size: 0.4 }),
    rests = o.rests.map(p => S.at(p)),
    behind = o.behind.map(p => S.at(p)),
    mid = (behind[0][0] + behind[1][0]) / 2,
    step = walker(S, f);
  let round = []; // what is left of the way round behind the beech
  /** off to somewhere: across to the other side it goes behind the tree, never through who stands in front of it */
  const setOff = x => {
    round = f.x < mid === x < mid ? [] : f.x < mid ? [...behind] : [behind[1], behind[0]];
  };
  const walk = (x, z, v, dt) => {
    if (!round.length) return step(x, z, v, dt);
    // (nothing stands on this stretch: straight there, no way to be worked out)
    const [px, pz] = round[0],
      dx = px - f.x,
      dz = pz - f.z,
      d = Math.hypot(dx, dz) || 1,
      go = Math.min(d, v * dt);
    f.x += (dx / d) * go;
    f.z += (dz / d) * go;
    f.walking = true;
    if (Math.abs(dx) > 0.05) f.face = Math.sign(dx);
    if (d - go < 0.05) round.shift();
    return false;
  };
  let wob = 0; // seconds a fern still shakes
  let shaking = 0;
  const ferns = o.ferns.map(([x, z, fx, fz], i) => {
    const c = S.figure('vossenvaren' + (i + 1), FERN),
      [wx, wz] = S.at([x, z]);
    c.x = wx;
    c.z = wz;
    c.face = i % 2 ? -1 : 1;
    c.act = tick => {
      c.setFrame(0);
      c.tilt = wob > 0 && shaking === i ? (tick % 2 ? 0.09 : -0.09) : 0;
    };
    c.onTap = () => tap(i);
    return { c, x: wx, z: wz, from: S.at([fx, fz]) };
  });
  [f.x, f.z] = rests[0];
  m.g.visible = false;
  const shake = (i, secs) => {
    shaking = i;
    wob = secs;
  };

  let phase = 'idle', // idle, aside, go, listen, gather, fly, stuck, out, peek, ride, up, sleep, wake, stretch
    t = 0,
    n = 0, // the beat: how many dives, then 3 once it sleeps
    at = 0, // the fern it is after
    by = 1, // the fern the mouse is at
    frame = 3,
    wait = 4,
    dives = 0,
    ax = 0,
    az = 0,
    goal = null,
    asked = null;
  const to = p => {
    phase = p;
    t = 0;
    asked = null;
  };

  /* ---------------- the mouse ---------------- */
  // hidden; or `out` beside its fern; or on the fox at `seat`, on its way there from (x0, z0, h0); or running off into a fern
  const mouse = { how: 'in', t: 0, seat: null, x0: 0, z0: 0, h0: 0 };
  const mouseTo = (how, seat) => {
    Object.assign(mouse, { how, seat, t: 0, x0: m.x, z0: m.z, h0: m.lift || 0 });
  };
  const side = i => (ferns[i].from[0] < ferns[i].x ? -1 : 1);
  function stepMouse(dt) {
    mouse.t += dt;
    const w = ferns[by],
      k = clamp(mouse.t / (mouse.how === 'on' ? 0.45 : 0.6)),
      s = side(by);
    m.g.visible = mouse.how !== 'in';
    // (the two of them and the fern they are at belong together, watch.js)
    m.with = mouse.how === 'on' ? f : w.c;
    m.walking = false;
    if (mouse.how === 'out') {
      m.x = w.x + s * 0.5 * ease(k);
      m.z = w.z + 0.06;
      m.lift = 0;
      m.walking = k < 1;
      m.face = k < 1 ? s : f.x < m.x ? -1 : 1;
    } else if (mouse.how === 'on') {
      const [dx, h] = mouse.seat,
        gx = f.x + f.face * dx * U,
        gz = f.z + 0.03,
        gh = h * U + (f.lift || 0);
      m.x = mouse.x0 + (gx - mouse.x0) * k;
      m.z = mouse.z0 + (gz - mouse.z0) * k;
      m.lift = mouse.h0 + (gh - mouse.h0) * k + Math.sin(k * Math.PI) * 0.22;
      m.face = f.face;
    } else if (mouse.how === 'off') {
      // down off the fox and into the fern
      const q = clamp(mouse.t / 0.9);
      m.x = mouse.x0 + (w.x - mouse.x0) * q;
      m.z = mouse.z0 + (w.z - 0.05 - mouse.z0) * q;
      m.lift = mouse.h0 * (1 - clamp(q * 3));
      m.face = w.x < mouse.x0 ? -1 : 1;
      m.walking = true;
      if (q >= 1) {
        mouse.how = 'in';
        shake(by, 0.4);
      }
    }
  }
  m.act = tick => m.setFrame(m.walking ? 1 + (Math.floor(tick / 2) % 2) : mouse.how === 'on' ? 4 : 0);

  /* ---------------- who is in the way ---------------- */
  const others = () =>
    [girl, S.uni && !S.uni.away ? S.uni : null, S.zus && S.zus() && S.zus().g.visible ? S.zus() : null].filter(Boolean);
  const room = (x, z) => Math.min(...others().map(q => Math.hypot(q.x - x, q.z - z)));
  /** somebody stands in front of it, or where it lands or leaps from */
  const hidden = i =>
    others().some(q => {
      const w = ferns[i],
        lo = Math.min(w.x, w.from[0]) - 0.45,
        hi = Math.max(w.x, w.from[0]) + 0.45;
      return q.x > lo && q.x < hi && q.z > Math.min(w.z, w.from[1]) - 0.3 && q.z < w.z + 1.6;
    });

  /* ---------------- a tap ---------------- */
  function hunt(i) {
    at = i;
    // (it slips back into its own fern first)
    if (mouse.how !== 'in') mouseTo('off');
    setOff(ferns[at].from[0]);
    shake(at, 0.8);
    sfx.rustle(0.6);
    to('go');
  }
  function tap(i) {
    if (S.playing()) return;
    // (a tap a little too early is not lost: it counts as soon as the beat has been seen)
    if ((phase === 'peek' && t < 1.5) || (phase === 'ride' && t < 2.2) || (phase === 'sleep' && t < 1.2)) {
      asked = { i };
      return;
    }
    if (phase === 'idle' || phase === 'aside' || phase === 'peek') {
      if (i === undefined) {
        // the fern the mouse was seen at; else the first one free of anybody
        const list = [by, ...ferns.keys()];
        i = list.find(q => !hidden(q)) ?? by;
      }
      hunt(i);
    } else if (phase === 'ride') {
      to('up');
      sfx.squeak();
    } else if (phase === 'sleep') {
      to('wake');
      sfx.squeak();
    } else if (i !== undefined) {
      shake(i, 0.4);
      sfx.rustle(0.4);
    }
  }
  f.onTap = () => tap();
  m.onTap = () => tap();

  f.act = tick => {
    f.setFrame(phase === 'stuck' ? 8 + (Math.floor(tick / 2) % 2) : f.walking ? 1 + (Math.floor(tick / 2) % 2) : frame);
  };
  const facing = x => {
    if (Math.abs(x - f.x) > 0.05) f.face = x < f.x ? -1 : 1;
  };

  const STEP = {
    idle(dt) {
      wait -= dt;
      frame = wait < 0 ? 4 : 3;
      if (wait < -1.6) wait = 5 + Math.random() * 4;
      else if (wait < 0 && wait + dt >= 0) {
        by = (by + 1) % ferns.length;
        shake(by, 0.7);
        facing(ferns[by].x);
      }
      if (t > 0.6 && room(f.x, f.z) < 0.6) {
        const best = rests.reduce((a, b) => (room(...b) > room(...a) ? b : a));
        if (room(...best) > 0.9) {
          goal = best;
          setOff(goal[0]);
          to('aside');
        }
      }
    },
    aside(dt) {
      if (!walk(goal[0], goal[1], 2.4, dt)) return;
      wait = 3;
      to('idle');
    },
    go(dt) {
      const w = ferns[at];
      if (!walk(w.from[0], w.from[1], 2.8, dt)) return;
      facing(w.x);
      shake(at, 0.9);
      sfx.rustle(0.4);
      sfx.squeak();
      to('listen');
    },
    listen() {
      frame = 4;
      if (t > 1.1) to('gather');
    },
    gather() {
      frame = 5;
      // (its bottom wiggles before it goes)
      f.tilt = t > 0.25 ? Math.sin(t * 22) * 0.035 : 0;
      if (t < 0.85) return;
      f.tilt = 0;
      ax = f.x;
      az = f.z;
      dives++;
      sfx.swish(1);
      to('fly');
    },
    fly() {
      const w = ferns[at],
        k = clamp(t / 0.85);
      f.x = ax + (w.x - ax) * k;
      f.z = az + (w.z - 0.05 - az) * k;
      f.lift = Math.sin(k * Math.PI) * 0.95;
      frame = k < 0.5 ? 6 : 7;
      if (k < 1) return;
      f.lift = 0;
      by = at;
      n++;
      sfx.thud(0.5);
      sfx.rustle();
      shake(at, 0.5);
      S.confetti(w.x, f.y + 0.35, w.z + 0.05, GREEN, 14, undefined, 1.8);
      to('stuck');
    },
    stuck(dt) {
      if (Math.floor(t * 2.5) !== Math.floor((t - dt) * 2.5)) {
        shake(at, 0.25);
        sfx.rustle(0.4);
      }
      if (n === 2 && t > 0.7 && mouse.how !== 'on') {
        // out of the fern it dived into, and up its back
        if (mouse.how === 'in') {
          m.x = ferns[at].x + side(at) * 0.35;
          m.z = ferns[at].z + 0.06;
          m.lift = 0;
        }
        mouseTo('on', RUMP);
        sfx.peep();
      }
      if (t < 2.4) return;
      ax = f.x;
      az = f.z;
      sfx.pop();
      S.confetti(f.x, f.y + 0.3, f.z + 0.1, GREEN, 8, undefined, 1.4);
      if (n === 2) mouseTo('on', CROWN);
      to('out');
    },
    out() {
      const w = ferns[at],
        k = clamp(t / 0.6);
      f.x = ax + (w.from[0] - ax) * k;
      f.z = az + (w.from[1] - az) * k;
      f.lift = Math.sin(k * Math.PI) * 0.25;
      frame = n === 1 ? 10 : 3;
      if (k < 1) return;
      f.lift = 0;
      sfx.hop();
      to(n === 1 ? 'peek' : 'ride');
    },
    // the first time: it sits there with a frond on its head, and the mouse looks on from another fern
    peek(dt) {
      frame = t < 1.4 ? 10 : 3;
      if (t >= 0.5 && t - dt < 0.5) {
        const free = [...ferns.keys()].filter(i => i !== at);
        by = free.find(i => !hidden(i)) ?? free[0];
        mouseTo('out');
        shake(by, 0.4);
        sfx.squeak();
      }
      if (t >= 1.2 && t - dt < 1.2) facing(m.x);
      if (t >= 1.4 && t - dt < 1.4) S.confetti(f.x, f.y + 0.7, f.z + 0.05, GREEN.slice(0, 2), 5, undefined, 1);
      if (t > 14) rest();
    },
    // the second: the mouse on its head, and it looks everywhere else
    ride() {
      frame = 3;
      const turn = Math.floor(t / 0.65);
      if (turn < 5 && turn !== STEP.turn) f.face = turn % 2 ? -f.face : f.face;
      STEP.turn = turn;
      if (t > 12) to('up');
    },
    up(dt) {
      frame = t < 1.5 ? 11 : 12;
      if (t >= 1.5 && t - dt < 1.5) {
        mouseTo('on', BACK);
        sfx.sniff();
      }
      if (t > 2.2) {
        n = 3;
        sfx.snore();
        to('sleep');
      }
    },
    sleep() {
      frame = 12;
    },
    wake(dt) {
      frame = 13;
      if (t >= 0.8 && t - dt < 0.8) {
        by = [...ferns.keys()].reduce((a, b) =>
          Math.hypot(ferns[b].x - f.x, ferns[b].z - f.z) < Math.hypot(ferns[a].x - f.x, ferns[a].z - f.z) ? b : a
        );
        mouseTo('off');
        sfx.squeak();
      }
      if (t > 1.8) {
        facing(ferns[by].x);
        to('stretch');
      }
    },
    stretch() {
      frame = t < 0.9 ? 5 : 0;
      if (t > 1.4) rest();
    }
  };
  function rest() {
    if (mouse.how === 'out') mouseTo('off');
    n = 0;
    wait = 4;
    to('idle');
  }

  return {
    f,
    mouse: m,
    state: () => ({ phase, n, dives, at, by, mouse: mouse.how, lift: f.lift || 0, asleep: phase === 'sleep' }),
    step({ dt }) {
      t += dt;
      wob = Math.max(0, wob - dt);
      STEP[phase](dt);
      if (asked && t > 2.2) {
        const { i } = asked;
        asked = null;
        tap(i);
      }
      stepMouse(dt);
      // (it goes in and out among its own ferns: the nearest is always meant to touch it, watch.js)
      f.with = ferns.reduce((a, b) => (Math.hypot(b.x - f.x, b.z - f.z) < Math.hypot(a.x - f.x, a.z - f.z) ? b : a)).c;
      // (she is far off: it is simply sitting there when she comes back)
      if (phase !== 'idle' && phase !== 'aside' && Math.hypot(girl.x - f.x, girl.z - f.z) > 14) {
        f.lift = f.tilt = 0;
        f.walking = false;
        mouse.how = 'in';
        [f.x, f.z] = rests[0];
        rest();
      }
    }
  };
}
