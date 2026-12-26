// What the forest's animals do when they are tapped (docs/characters-plan.md, section 6). Each does what such an animal
// really does, at its own place, and a next tap goes a step further, as the cat goes from roof to roof (Oscar, 2026-12-23).
// The deer leaps over a fern, then a bush, then a log, and back over all three; the squirrel at the oak digs for its acorn;
// the one in the fawn's glade fills its cheeks and empties them into its hole; the boar rubs its side on the tree and the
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
 *  way: a digging squirrel behind the unicorn's legs is no joke. `used`: which were taken this round */
function clearSpot(S, list, used) {
  const all = [S.girl, S.uni && !S.uni.away ? S.uni : null, S.zus && S.zus() && S.zus().out ? S.zus() : null].filter(
      Boolean
    ),
    open = i =>
      all.every(q => Math.abs(q.x - list[i][0] - 0.15) > 0.85 || q.z < list[i][1] - 1.3 || q.z > list[i][1] + 1.5),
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

/* ---------------- the squirrel in the fawn's glade ---------------- */
/** three times it finds something under its tree and its cheeks grow; then it waddles to its hole and empties them */
export function cheeks(S, c, spots, holeAt) {
  const { sfx } = S,
    f = c.f,
    walk = walker(S, f),
    at = spots.map(p => S.at(p)),
    home = [f.x, f.z],
    hole = S.figure('holletje', HOLE),
    nuts = Array.from({ length: 5 }, (_, i) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), paper(i % 2 ? '#C79A66' : '#a9743f'));
      m.visible = false;
      m.userData.live = true;
      S.root.add(m);
      return m;
    }),
    [ox, oz] = S.at([0, 0]);
  hole.thing = true;
  hole.g.scale.setScalar(1.35);
  [hole.x, hole.z] = S.at(holeAt);
  hole.setFrame(1);
  hole.act = () => hole.setFrame(1);
  let phase = null, // go, pick, sit, carry, pour, pat
    t = 0,
    n = 0,
    here = 0, // which spot it is at
    used = [],
    x0 = 0,
    z0 = 0,
    face = 1;
  f.onTap = () => {
    if (S.playing() || (phase && phase !== 'sit')) return;
    if (phase === 'sit' && t < 0.6) return;
    t = 0;
    if (n >= 3) {
      phase = 'carry';
      [x0, z0] = [f.x, f.z];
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
      for (const m of nuts) m.visible = false;
    },
    act(_, tick) {
      const full = n ? 6 + n : 0;
      f.setFrame(
        phase === 'pick' || phase === 'pour' || phase === 'pat'
          ? 4 + (Math.floor(tick / (phase === 'pour' ? 5 : 2)) % 2)
          : phase === 'go' && f.walking && !n
            ? 1 + (Math.floor(tick / 2) % 2)
            : full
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
          phase = 'pick';
          t = 0;
        }
      } else if (phase === 'pick') {
        if (t > 0.7) {
          phase = 'sit';
          t = 0;
          n++;
          face = 1;
          f.face = face;
          sfx.munch();
        }
      } else if (phase === 'sit') {
        // (chewing it into place)
        f.tilt = t < 1 ? Math.sin(t * 22) * 0.05 : 0;
        if (t > 14) {
          phase = 'carry';
          t = 0;
          [x0, z0] = [f.x, f.z];
        }
      } else if (phase === 'carry') {
        const far = Math.hypot(home[0] - x0, home[1] - z0),
          k = clamp((t * 1.6) / Math.max(0.3, far));
        f.x = x0 + (home[0] - x0) * k;
        f.z = z0 + (home[1] - z0) * k;
        f.face = 1;
        bob();
        if (k >= 1) {
          f.lift = f.tilt = 0;
          phase = 'pour';
          t = 0;
        }
      } else if (phase === 'pour') {
        // out they roll, one after another, into the hole
        nuts.forEach((m, i) => {
          const u = (t - 0.2 - i * 0.24) / 0.36,
            x1 = hole.x - ox - 0.02 + (i % 3) * 0.03;
          m.visible = u > 0 && u < 1;
          m.position.set(
            f.x - ox + 0.24 + (x1 - (f.x - ox + 0.24)) * u,
            f.y + 0.15 - 0.13 * u + Math.sin(clamp(u) * Math.PI) * 0.12,
            hole.z - oz + 0.05
          );
          if (u >= 1 && u - dt / 0.36 < 1) sfx.acorn();
        });
        if (t > 1.5) {
          n = 0;
          for (const m of nuts) m.visible = false;
          phase = 'pat';
          t = 0;
        }
      } else if (phase === 'pat') {
        if (Math.floor(t * 4) !== Math.floor((t - dt) * 4)) sfx.rustle(0.4);
        if (t > 0.8) {
          phase = null;
          f.face = 1;
        }
      }
    }
  };
  return { end: take(S, c, j), state: () => ({ phase, n, frame: f.frame }) };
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
