// What the forest's animals do when they are tapped (docs/characters-plan.md, section 6). Each does what such an animal
// really does, at its own place, and a next tap goes a step further, as the cat goes from roof to roof (Oscar, 2026-12-23).
// The deer leaps over a fern, then a bush, then a log, and back over all three; the squirrel at the oak digs for its acorn;
// the other fills its cheeks with the oak's acorns and pops them into its hollow in the trunk; the boar rubs its side on the tree and the
// leaves come down on the piglets. (The squirrel in the lookout: potion.js acornStore.)
// Who else has an animal goes first: a picnic, the harp, the tower of animals, any film. A joke takes over the animal's own
// step only while it runs (`take`), moves it with `lift` and never with a height of its own (`floatY` belongs to those who
// ask it along), and puts it back as it was (`off`) the moment its step is no longer asked for.
import { THREE, card, paper } from './kit.js';
import { FERNCARD } from './flora.js';
import { E, S as R, C, U, piece, ink, line } from './cut.js';

const ease = k => k * k * (3 - 2 * k),
  clamp = k => Math.max(0, Math.min(1, k)),
  EARTH = ['#8d6a48', '#a98f6f', '#7a5a3e'];

/* ---------------- the things that are there ---------------- */
/** a clump of ferns, as high as the fawn's knees: FERNCARD's fronds (flora.js), as a card of its own */
export const FERN = { ...FERNCARD, frames: 1, size: 0.66, thing: true, draw: g => FERNCARD.draw(g, 1) };
/** a hazel bush: low, round and lumpy, a few nuts in it */
export const BUSH = {
  w: 220,
  h: 150,
  frames: 1,
  size: 0.72,
  thing: true,
  draw(g) {
    piece(g, '#7a5a3e', U(C(104, 142, 96, 100, 5), C(116, 142, 126, 100, 5)));
    piece(g, '#5f8665', U(E(58, 96, 44, 36), E(108, 70, 54, 50), E(162, 94, 46, 38), E(110, 108, 74, 28)));
    piece(g, '#6f9670', U(E(66, 104, 34, 24), E(104, 84, 38, 32), E(150, 102, 34, 24)), 0.7);
    piece(g, '#86ad7c', U(E(92, 62, 18, 11, -0.3), E(154, 80, 15, 9, 0.3), E(50, 86, 14, 9, -0.4)), 0.4);
    for (const [x, y] of [
      [80, 98],
      [128, 60],
      [138, 108],
      [172, 92]
    ]) {
      piece(g, '#c79a66', E(x, y, 6.5, 7), 0.5);
      piece(g, '#93b071', E(x, y - 5, 7.5, 4), 0.4);
    }
  }
};
/** an old trunk that fell, moss on its back, a toadstool or two on its side, its sawn-round end towards us */
export const LOG = {
  w: 290,
  h: 130,
  frames: 1,
  size: 0.62,
  thing: true,
  draw(g) {
    piece(g, '#7a5a3e', C(226, 60, 244, 22, 9, 6));
    piece(g, '#8d6a48', C(52, 88, 246, 84, 36, 33));
    for (const [x0, y0, x1, y1] of [
      [96, 100, 168, 102],
      [128, 114, 214, 110],
      [190, 94, 250, 92]
    ])
      line(g, '#6f5138', 3, [
        [x0, y0],
        [x1, y1]
      ]);
    piece(
      g,
      '#7fa060',
      R([
        [74, 58],
        [110, 46],
        [176, 48],
        [236, 50],
        [262, 62],
        [234, 72],
        [206, 66],
        [186, 80],
        [158, 68],
        [128, 78],
        [104, 66]
      ]),
      0.6
    );
    piece(g, '#e2c79a', E(50, 88, 27, 34), 0.7);
    for (const k of [0.7, 0.42, 0.16]) {
      g.strokeStyle = '#b98f5f';
      g.lineWidth = 2.6;
      g.beginPath();
      g.ellipse(50, 88, 27 * k, 34 * k, 0, 0, Math.PI * 2);
      g.stroke();
    }
    for (const [x, y, k] of [
      [142, 104, 1],
      [160, 110, 0.75]
    ]) {
      piece(g, '#f4ecdc', C(x, y + 12 * k, x, y, 4 * k), 0.4);
      piece(g, '#d9706c', E(x, y - 2, 13 * k, 8 * k), 0.5);
      ink(g, '#fff', U(E(x - 4 * k, y - 3, 2.2 * k, 1.8 * k), E(x + 5 * k, y - 2, 1.8 * k, 1.5 * k)));
    }
  }
};
/** a little hole in the grass with its heap of earth: 0 just scratched open, 1 dug */
export const HOLE = {
  w: 130,
  h: 56,
  frames: 2,
  still: true,
  size: 0.21,
  thing: true,
  draw(g, f) {
    piece(g, '#a98f6f', U(E(66, 34, 54, 16), E(30, 28, 22, 13), E(102, 28, 20, 12)));
    piece(g, '#8d6a48', U(E(36, 26, 13, 8), E(96, 26, 12, 7)), 0.4);
    ink(g, '#4b3527', E(67, 34, f ? 33 : 22, f ? 10 : 6));
  }
};

/** an acorn: a flat one, as everything a paw can hold */
export const ACORN = {
  w: 64,
  h: 76,
  frames: 1,
  still: true,
  size: 0.17,
  thing: true,
  draw(g) {
    piece(g, '#7a5a3e', C(32, 16, 35, 7, 4, 3), 0.4);
    piece(g, '#c79a66', U(E(32, 42, 18, 20), E(32, 58, 7, 9)));
    ink(g, 'rgba(255,245,220,.45)', E(25, 46, 3.4, 9, 0.15));
    piece(g, '#8d6a48', E(32, 26, 23, 12.5), 0.6);
  }
};

/* ---------------- a joke takes over ---------------- */
/** `c`: what critters.js gave ({ f, figs, step }). `j`: { on(), step(e), act(f, tick), off() }. Gives what set-bos.js calls
 *  every frame after everybody's own step: a joke whose animal was not stepped (it is a guest, or carried) ends there */
function take(S, c, j, others = () => false) {
  const own = c.step,
    figs = c.figs || [c.f];
  let ran = false;
  const mine = () => j.on() && !S.playing() && !others() && !figs.some(f => f.perched) && !(c.guest && c.guest.asked());
  c.step = e => {
    ran = true;
    if (j.on() && mine()) j.step(e);
    else {
      if (j.on()) end();
      own.call(c, e);
    }
  };
  for (const f of figs) {
    const act = f.act;
    f.act = tick => (j.on() ? j.act(f, tick) : act(tick));
  }
  function end() {
    j.off();
    for (const f of figs) {
      f.lift = f.lean = f.tilt = 0;
      f.walking = false;
    }
  }
  return () => {
    if (!ran && j.on()) end();
    ran = false;
  };
}
/** walks f to (x, z), round what is in the way; true once it is there */
export function walker(S, f) {
  let path = [],
    goal = null,
    late = 0;
  return (x, z, v, dt) => {
    if (!goal || goal[0] !== x || goal[1] !== z) {
      goal = [x, z];
      path = S.wayFor(f, x, z);
      late = 0;
    }
    late += dt;
    const d0 = Math.hypot(x - f.x, z - f.z);
    if (d0 < 0.05) {
      f.walking = false;
      goal = null;
      return true;
    }
    while (path.length && Math.hypot(path[0][0] - f.x, path[0][1] - f.z) < 0.08) path.shift();
    const [px, pz] = (late < 4 && path[0]) || [x, z],
      dx = px - f.x,
      dz = pz - f.z,
      d = Math.hypot(dx, dz) || 1,
      s = Math.min(d, v * dt);
    if (!S.move(f, (dx / d) * s, (dz / d) * s) || late >= 4) {
      f.x += (dx / d) * s;
      f.z += (dz / d) * s;
    }
    f.walking = true;
    if (Math.abs(dx) > 0.05) f.face = Math.sign(dx);
    return false;
  };
}

/** the first of `list` ([x, z], the world's measure) not used yet where neither she, her sister nor her unicorn stands in the
 *  way: a digging squirrel behind the unicorn's legs is no joke. `used`: which were taken this round;
 *  `deep`: how far before a spot somebody still covers it (further where the camera is low) */
function clearSpot(S, list, used, deep = 1.5) {
  const all = [S.girl, S.uni && !S.uni.away ? S.uni : null, S.zus && S.zus() && S.zus().out ? S.zus() : null].filter(
      Boolean
    ),
    open = i =>
      all.every(q => Math.abs(q.x - list[i][0] - 0.15) > 0.85 || q.z < list[i][1] - 1.3 || q.z > list[i][1] + deep),
    left = list.map((_, i) => i).filter(i => !used.includes(i)),
    i = left.find(open) ?? left[0];
  used.push(i);
  return i;
}

/* ---------------- the deer ---------------- */
/** `row`: what it leaps over, [x, z, how high] in the set's measure, one after the other from right to left. Each tap one
 *  more; after the last, back over all of them in one go. Far from its glade (it comes along with her) it bounds on the
 *  spot instead, stiff-legged, as young deer do: once, twice, three times */
export function deerLeaps(S, c, row) {
  const { sfx } = S,
    f = c.f,
    walk = walker(S, f),
    L = row.map(([x, z, h]) => {
      const [wx, wz] = S.at([x, z]);
      return { x: wx, z: wz + 0.04, h };
    });
  // (GAP: how far before and after it the feet leave the ground)
  const GAP = 0.92,
    SECS = 0.82;
  let phase = null, // run, gather, fly, land, stand
    t = 0,
    n = 0, // how many it has cleared
    list = [], // the leaps still to do in this beat
    from = null,
    to = null,
    high = 0,
    bounds = 0,
    frame = 0,
    leaps = 0;
  const near = () => Math.hypot(f.x - L[1].x, f.z - L[1].z) < 7.5;
  const next = () => {
    t = 0;
    if (!list.length) {
      phase = 'stand';
      return;
    }
    const l = list.shift();
    if (l.spot) {
      from = to = [f.x, f.z];
      high = l.h;
      phase = 'gather';
      return;
    }
    from = [l.x - l.d * GAP, l.z];
    to = [l.x + l.d * GAP, l.z];
    high = l.h + 0.34;
    f.leapFace = l.d;
    phase = 'run';
  };
  f.onTap = () => {
    if (S.playing() || (phase && phase !== 'stand')) return;
    sfx.deer();
    if (near()) {
      bounds = 0;
      if (n < L.length) list = [{ ...L[n++], d: -1 }];
      else {
        list = L.slice()
          .reverse()
          .map(l => ({ ...l, d: 1 }));
        n = 0;
      }
    } else {
      n = 0;
      bounds = (bounds % 3) + 1;
      f.leapFace = f.face;
      list = Array.from({ length: bounds }, (_, i) => ({ spot: true, h: 0.5 + i * 0.16 }));
    }
    next();
  };
  const j = {
    on: () => !!phase,
    off() {
      phase = null;
      list = [];
      n = bounds = 0;
    },
    act(_, tick) {
      f.setFrame(phase === 'run' ? 1 + (Math.floor(tick / 2) % 2) : frame);
    },
    step({ dt }) {
      t += dt;
      if (phase === 'run') {
        if (walk(from[0], from[1], 3.6, dt)) {
          f.face = f.leapFace;
          phase = 'gather';
          t = 0;
        }
      } else if (phase === 'gather') {
        frame = 5;
        f.walking = false;
        if (t > 0.24) {
          phase = 'fly';
          t = 0;
          leaps++;
          sfx.swish(1);
        }
      } else if (phase === 'fly') {
        const k = clamp(t / SECS);
        f.x = from[0] + (to[0] - from[0]) * k;
        f.z = from[1] + (to[1] - from[1]) * k;
        f.lift = Math.sin(k * Math.PI) * high;
        frame = k < 0.62 ? 6 : 7;
        if (k >= 1) {
          f.lift = 0;
          phase = 'land';
          t = 0;
          sfx.leap();
        }
      } else if (phase === 'land') {
        frame = 5;
        if (t > 0.16) next();
      } else if (phase === 'stand') {
        // it stands there, head up, ready for the next one; left alone it goes back to its own life
        frame = 4;
        if (t > 0.5) f.face = S.girl.x < f.x ? -1 : 1;
        if (t > 7 || Math.hypot(S.girl.x - f.x, S.girl.z - f.z) > 6) {
          phase = null;
          n = 0;
        }
      }
    }
  };
  return { end: take(S, c, j), state: () => ({ phase, n, leaps, bounds, lift: f.lift || 0 }) };
}

/* ---------------- the squirrel at the oak ---------------- */
/** `spots`: where it digs, in the set's measure. Nothing; then a leaf; then the acorn; and with it up into the oak */
export function digger(S, c, spots) {
  const { sfx } = S,
    f = c.f,
    walk = walker(S, f),
    up = f.onTap,
    at = spots.map(p => S.at(p)),
    home = [f.x, f.z],
    holes = at.map(([x, z], i) => {
      const h = S.figure('kuiltje' + (i + 1), HOLE);
      h.thing = true;
      h.x = x + 0.3;
      h.z = z + 0.03;
      h.g.visible = false;
      return h;
    });
  let phase = null, // go, dig, look, home
    t = 0,
    n = 0,
    here = 0, // which spot it is at
    used = [],
    frame = 0;
  const clear = () => {
    for (const h of holes) h.g.visible = false;
  };
  f.onTap = () => {
    if (S.playing() || (phase && phase !== 'look')) return;
    if (phase === 'look' && t < 0.9) return;
    t = 0;
    if (n >= 3) {
      phase = 'home';
      return;
    }
    if (!n) used = [];
    here = clearSpot(S, at, used);
    phase = 'go';
    sfx.squirrel();
  };
  const j = {
    on: () => !!phase,
    off() {
      phase = null;
      n = 0;
      clear();
    },
    act(_, tick) {
      const run = 1 + (Math.floor(tick / 2) % 2);
      f.setFrame(phase === 'dig' ? 4 + (Math.floor(tick / 2) % 2) : f.walking ? run : frame);
    },
    step({ dt }) {
      t += dt;
      if (phase === 'go') {
        if (walk(at[here][0], at[here][1], 3.2, dt)) {
          f.face = 1;
          phase = 'dig';
          t = 0;
        }
      } else if (phase === 'dig') {
        const h = holes[here];
        if (t > 0.35) {
          h.g.visible = true;
          h.setFrame(t > 1 ? 1 : 0);
        }
        if (Math.floor(t * 4) !== Math.floor((t - dt) * 4)) {
          S.confetti(f.x + 0.12, f.y + 0.1, f.z + 0.05, EARTH, 3, undefined, 1.3);
          sfx.rustle(0.5);
        }
        if (t > 1.5) {
          phase = 'look';
          t = 0;
          n++;
          frame = n === 1 ? 6 : n === 2 ? 11 : 3;
          if (n === 3) sfx.chime();
        }
      } else if (phase === 'look') {
        // nothing: it scratches its head. A leaf: it holds it up, looks at it, and drops it. The acorn: it keeps that
        if (n === 2 && t > 1.7 && frame === 11) {
          frame = 6;
          S.confetti(f.x + 0.25, f.y + 0.3, f.z + 0.05, ['#E9D45A'], 1, LEAF, 0.6);
        }
        f.tilt = n < 3 ? Math.sin(t * 5) * 0.05 * clamp(2.4 - t) : 0;
        if (t > (n === 3 ? 6 : 12)) {
          t = 0;
          phase = 'home';
          if (n < 3) n = 0;
        }
      } else if (phase === 'home') {
        f.tilt = 0;
        if (walk(home[0], home[1], 3.4, dt)) {
          const got = n >= 3;
          phase = null;
          n = 0;
          clear();
          f.face = 1;
          if (got) up();
        }
      }
    }
  };
  return { end: take(S, c, j), state: () => ({ phase, n, frame: f.frame }) };
}

/* ---------------- the squirrel with its hollow in the oak ---------------- */
/** Acorns lie under the oak. Three times it stuffs one in its cheeks and they grow; then it climbs, heavy, to the bough under
 *  its hollow (treehouse.js squirrelHollow) and pops them in one by one; new ones drop from the crown.
 *  `spots`: where the acorns lie, `tree`: the oak's middle, both in the set's measure */
export function cheeks(S, c, spots, tree, hollow) {
  const { sfx } = S,
    f = c.f,
    walk = walker(S, f),
    at = spots.map(p => S.at(p)),
    home = [f.x, f.z],
    spot = ([x, z, up]) => [...S.at([tree[0] + x, tree[1] + z]), up],
    [barkX, barkZ] = spot(hollow.bark),
    [stepX, stepZ, stepUp] = spot(hollow.step),
    [intoX, intoZ, intoUp] = spot(hollow.into),
    HALF = ((f.H * 160) / 124) * 0.5,
    foot = [barkX - HALF * 0.9, barkZ],
    Q = Math.PI / 2,
    acorn = (name, x, z) => {
      const a = S.figure(name, ACORN);
      a.thing = true;
      a.x = x;
      a.z = z;
      return a;
    },
    // those in the grass, a hand to the right of where it stands to pick them up
    lying = at.map(([x, z], i) => {
      const a = acorn('eikel' + (i + 1), x + 0.3, z + 0.04);
      a.tilt = [1.2, -1.0, 1.5, -1.35, 0.9][i % 5];
      a.onTap = () => {
        if (!next(i)) a.hopV = 1.5;
      };
      return a;
    }),
    // those that go into the hollow
    flying = [0, 1, 2].map(i => {
      const a = acorn('hap' + (i + 1), stepX, stepZ);
      a.g.visible = false;
      return a;
    });
  let phase = null, // go, pick, sit, carry, up, pour, pat, down, home
    t = 0,
    n = 0, // how many are in its cheeks
    load = 0, // how many it came up with
    stored = 0,
    here = 0,
    gone = [], // the acorns that are not in the grass
    drop = [], // on their way down: [which, seconds]
    x0 = 0,
    z0 = 0;
  const to = p => {
    phase = p;
    t = 0;
  };
  /** the next beat; `i`: the acorn she pointed at. False when it is busy */
  function next(i) {
    if (S.playing() || (phase && phase !== 'sit') || (phase === 'sit' && t < 0.6)) return false;
    if (n >= 3) {
      to('carry');
      [x0, z0] = [f.x, f.z];
      return true;
    }
    if (gone.length >= at.length || gone.includes(i)) return false;
    if (i === undefined) here = clearSpot(S, at, gone, 3.2);
    else gone.push((here = i));
    to('go');
    sfx.squirrel();
    return true;
  }
  f.onTap = () => next();
  S.tap(hollow.hole, () => next(), 'eik-holte');
  S.tap(hollow.stub, () => next());
  const refill = () => {
    drop = gone.map((i, k) => [i, -0.3 - k * 0.45]);
  };
  const j = {
    on: () => !!phase,
    off() {
      phase = null;
      n = 0;
      refill();
      for (const a of flying) a.g.visible = false;
    },
    act(_, tick) {
      const step = Math.floor(tick / 2) % 2;
      f.setFrame(
        phase === 'pick'
          ? (n ? 14 : 4) + step
          : phase === 'up' && t < 1.25
            ? (load === 3 ? 12 : 16) + step
            : phase === 'down' || (f.walking && !n)
              ? 1 + step
              : n
                ? 6 + n
                : 0
      );
    },
    step({ dt }) {
      t += dt;
      // (with its cheeks full it cannot run: it goes in little heavy hops, sitting up)
      const bob = () => {
        f.lift = Math.abs(Math.sin(t * 9)) * 0.1;
        f.tilt = Math.sin(t * 9) * 0.07;
      };
      if (phase === 'go') {
        const there = walk(at[here][0], at[here][1], n ? 1.5 : 3, dt);
        if (n) bob();
        if (there) {
          f.lift = f.tilt = 0;
          f.face = 1;
          to('pick');
        }
      } else if (phase === 'pick') {
        if (t > 0.5) lying[here].g.visible = false;
        if (t > 0.7) {
          n++;
          sfx.munch();
          to('sit');
        }
      } else if (phase === 'sit') {
        // (chewing it into place)
        f.tilt = t < 1 ? Math.sin(t * 22) * 0.05 : 0;
        if (t > 14) {
          to('carry');
          [x0, z0] = [f.x, f.z];
        }
      } else if (phase === 'carry') {
        const far = Math.hypot(foot[0] - x0, foot[1] - z0),
          k = clamp((t * 1.6) / Math.max(0.3, far));
        f.x = x0 + (foot[0] - x0) * k;
        f.z = z0 + (foot[1] - z0) * k;
        f.face = 1;
        bob();
        if (k >= 1) {
          f.lift = f.tilt = 0;
          load = n;
          to('up');
        }
      } else if (phase === 'up') {
        // feet on the bark, up it goes head first, slow with all that in its cheeks, and round onto the bough
        const a = ease(clamp(t / 0.25)),
          b = clamp((t - 0.25) / 1.0),
          k = ease(clamp((t - 1.25) / 0.3)),
          top = stepUp + 0.12;
        // (heave by heave)
        const climb = b - Math.sin(b * Math.PI * 8) / (Math.PI * 8);
        f.x = foot[0] + (barkX - foot[0]) * a + (stepX - barkX) * k;
        f.z = barkZ + (stepZ - barkZ) * k;
        f.lift = (HALF * a + (top - HALF) * climb) * (1 - k) + stepUp * k;
        f.lean = Q * a * (1 - k);
        if (b > 0 && b < 1 && Math.floor(b * 4) !== Math.floor((b - dt) * 4)) sfx.rustle(0.4);
        if (k >= 1) {
          f.lean = 0;
          to('pour');
        }
      } else if (phase === 'pour') {
        // one after another out of its cheeks into the hollow, and each time they are a bit thinner
        for (let i = 0; i < load; i++) {
          const u = (t - 0.35 - i * 0.55) / 0.34,
            a = flying[i],
            k = clamp(u),
            mouth = f.x + 0.27;
          a.g.visible = u > 0 && u < 1;
          a.x = mouth + (intoX - mouth) * k;
          a.z = f.z + 0.06 + (intoZ - f.z - 0.06) * k;
          a.lift = stepUp + 0.27 + (intoUp - 0.08 - stepUp - 0.27) * k + Math.sin(k * Math.PI) * 0.12;
          a.tilt = -k * 4;
          a.g.scale.setScalar(1 - 0.3 * k * k);
          if (u > 0) n = Math.min(n, load - i - 1);
          if (u >= 1 && u - dt / 0.34 < 1) {
            sfx.acorn();
            stored = Math.min(3, stored + 1);
            hollow.show(stored);
          }
        }
        // (a nod with each)
        const beat = (t - 0.35) / 0.55;
        f.tilt = beat > 0 && beat < load ? -Math.sin((beat % 1) * Math.PI) * 0.09 : 0;
        if (t > 0.35 + load * 0.55 + 0.3) {
          n = 0;
          f.tilt = 0;
          to('pat');
        }
      } else if (phase === 'pat') {
        // it bends to its hollow to see that they lie well, and is content
        f.tilt = -Math.sin(clamp(t / 0.9) * Math.PI) * 0.16;
        if (t > 0.3 && t - dt <= 0.3) sfx.squirrel();
        if (t > 1.1) {
          f.tilt = 0;
          refill();
          to('down');
        }
      } else if (phase === 'down') {
        const k = ease(clamp(t / 0.25)),
          b = ease(clamp((t - 0.25) / 0.5)),
          a = ease(clamp((t - 0.75) / 0.18));
        f.face = -1;
        f.x = stepX + (barkX - stepX) * k + (foot[0] - barkX) * a;
        f.z = stepZ + (barkZ - stepZ) * k;
        f.lift = (stepUp + 0.12 * k + (HALF - stepUp - 0.12) * b) * (1 - a);
        f.lean = Q * k * (1 - a);
        if (a >= 1) {
          f.lift = f.lean = 0;
          sfx.hop();
          to('home');
        }
      } else if (phase === 'home') {
        if (walk(home[0], home[1], 3, dt)) {
          phase = null;
          f.face = 1;
        }
      }
    }
  };
  const end = take(S, c, j),
    step = c.step;
  c.step = e => {
    step(e);
    // the oak lets new ones fall where the others lay
    drop = drop.filter(d => {
      const a = lying[d[0]],
        was = d[1];
      d[1] += e.dt;
      if (d[1] < 0) return true;
      const k = d[1] / 0.85;
      a.g.visible = true;
      a.lift = k < 1 ? 4.6 * (1 - k * k) : Math.max(0, Math.sin(((k - 1) / 0.3) * Math.PI)) * 0.14;
      if (k >= 1 && was / 0.85 < 1) sfx.acorn();
      if (k < 1.3) return true;
      a.lift = 0;
      gone = gone.filter(i => i !== d[0]);
      return false;
    });
  };
  return { end, state: () => ({ phase, n, stored, frame: f.frame }) };
}

/* ---------------- the boar and her tree ---------------- */
const LEAF = card(
    [
      [-0.11, 0],
      [-0.03, 0.062],
      [0.05, 0.055],
      [0.11, 0],
      [0.05, -0.055],
      [-0.03, -0.062]
    ],
    0.008,
    paper('#d9a066')
  ).geometry,
  FALL = ['#E0913E', '#D9B23F', '#C9683A', '#B9A84C', '#E8B04A'];
/** a rub, and the first leaves lie on the piglets; a good long rub, and they are under a heap with their snouts out; and
 *  then they shake it all off. `tree`: S.lollipop's, planted behind her (set-bos.js) */
export function rubber(S, c, tree, busy) {
  const { sfx, girl } = S,
    [lead, ...kids] = c.figs,
    home = [lead.x, lead.z];
  const pool = Array.from({ length: 16 }, (_, i) => {
    const m = new THREE.Mesh(LEAF, paper(FALL[i % 5], { side: THREE.DoubleSide }));
    m.visible = false;
    m.castShadow = true;
    m.userData.live = true;
    S.root.add(m);
    return { m, t: -1 };
  });
  const [ox, oz] = S.at([0, 0]);
  let phase = null, // rub, wait, burst
    t = 0,
    n = 0, // 0 clean, 1 leaves on their backs, 2 a heap
    made = 0;
  const loose = () => {
    const q = pool.find(p => p.t < 0);
    if (!q) return;
    const k = kids[made % 2],
      a = ((made * 37) % 19) / 19 - 0.5;
    q.t = 0;
    q.x0 = tree.x + (((made * 7) % 11) / 10 - 0.62) * 1.5;
    q.x = (made % 3 ? k.x : lead.x) - ox + a * 0.7;
    q.z = k.z - oz + 0.06 + (made % 4) * 0.03;
    q.y0 = tree.top - 0.35 + ((made * 13) % 7) * 0.05;
    q.y1 = (k.y || 0) + (made % 3 ? 0.16 : 0.03);
    q.w = made * 1.7;
    made++;
  };
  const own = () => {
    if (S.playing() || busy()) return;
    if (phase && phase !== 'wait') return;
    if (phase === 'wait' && t < 0.5) return;
    phase = n === 2 ? 'burst' : 'rub';
    t = 0;
    sfx.boar();
  };
  for (const p of c.figs) p.onTap = own;
  const j = {
    on: () => !!phase,
    off() {
      phase = null;
      n = 0;
      for (const q of pool) {
        q.t = -1;
        q.m.visible = false;
      }
    },
    act(f, tick) {
      if (f === lead) f.setFrame(phase === 'rub' ? 4 : phase === 'burst' ? 0 : Math.floor(tick / 30) % 3 ? 0 : 4);
      else {
        const i = kids.indexOf(f);
        f.setFrame(n === 0 ? 0 : n === 1 ? 5 : Math.floor(tick / 9 + i * 2.5) % 5 === 0 ? 7 : 6);
      }
    },
    step({ dt }) {
      t += dt;
      const long = n === 1 ? 2.6 : 1.7;
      if (phase === 'rub') {
        // her side against the bark, to and fro, eyes shut
        const k = Math.min(1, t * 3, (long - t) * 3);
        lead.face = 1;
        lead.x = home[0] + Math.sin(t * 8.5) * 0.13 * k;
        lead.z = home[1];
        lead.tilt = Math.sin(t * 8.5 + 1) * 0.07 * k;
        kids.forEach((p, i) => {
          p.x += (home[0] - (i + 1) * 0.72 - p.x) * Math.min(1, dt * 4);
          p.z += (home[1] + (i + 1) * 0.12 - p.z) * Math.min(1, dt * 4);
          p.face = 1;
        });
        if (Math.floor(t * 2.7) !== Math.floor((t - dt) * 2.7)) {
          tree.wob = 1;
          if (t - dt < 1 / 2.7) sfx.rub();
        }
        const every = n === 1 ? 9 : 5;
        if (t < long - 0.5 && Math.floor(t * every) !== Math.floor((t - dt) * every)) loose();
        if (t >= long + 0.5) {
          lead.tilt = 0;
          n++;
          phase = 'wait';
          t = 0;
          if (n === 2) sfx.squeak();
        }
      } else if (phase === 'wait') {
        const gone = Math.hypot(girl.x - lead.x, girl.z - lead.z) > 6;
        if (t > (gone ? 3 : 16)) {
          phase = 'burst';
          t = 0;
        }
      } else if (phase === 'burst') {
        // the heap trembles, and out they come
        kids.forEach((p, i) => (p.tilt = Math.sin(t * 34 + i) * 0.09 * (t < 1.3 ? 1 : 0)));
        if (t >= 0.7 && t - dt < 0.7) {
          if (n)
            for (const p of kids) {
              S.confetti(p.x, (p.y || 0) + 0.25, p.z + 0.05, FALL, n === 2 ? 14 : 5, LEAF, 2.3);
              sfx.boar();
            }
          n = 0;
        }
        if (t > 1.4) {
          phase = null;
          for (const p of kids) p.tilt = 0;
        }
      }
      for (const q of pool) {
        if (q.t < 0) continue;
        q.t += dt / 1.25;
        const k = clamp(q.t),
          s = Math.sin(k * 7 + q.w);
        q.m.visible = q.t < 1.25;
        q.m.position.set(q.x0 + (q.x - q.x0) * k + s * 0.13 * (1 - k), q.y0 + (q.y1 - q.y0) * k, q.z);
        q.m.rotation.set(0.5 * s, 0, s * 0.8 + q.w);
        if (q.t >= 1.25) q.t = -1;
      }
    }
  };
  return { end: take(S, c, j, busy), state: () => ({ phase, n, frames: c.figs.map(f => f.frame) }) };
}
