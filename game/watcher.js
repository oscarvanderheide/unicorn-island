// The birdwatcher, a running gag (Oscar, 2026-12-03: "birdwatcher as a running gag is also nice"; 2026-12-23: "he appears on
// all islands but doesnt really have some sort of overarching purpose or interesting interactions. im sure u can create
// something funny"; what follows is Claude's). He is looking for a unicorn, and he will not find it:
//   everywhere   he hides behind a heap of that island's own stuff with his binoculars. When her unicorn is with her he
//                always happens to look the other way, whichever side she comes from. Asked, he holds up his own drawing
//                of a unicorn: have you seen this one?
//   each island  has a joke of its own, a beat further with every tap (`JOKES`)
// He starts nothing by himself, nothing counts him and nothing is saved: each island stands on its own, in any order. He is
// also the man who now and then tumbles out of a shaken tree (paper.js `fallen`); as long as he is out, his heap is empty.
// Built for each island right after the island itself (paper.js, `WATCH`), at a spot in the world's measure.
import { E, U, C, piece, ink, line } from './cut.js';
import { WATCHMAN, manFrame } from './watchercards.js';

/* the heaps he hides behind, one kind per island: a paper card, wider than he is, drawn like everything else */
// The heaps are drawn on a 220 x 120 field, but they reach past it (bumps out to -16 and 236, bases down to 120) and the
// backing card grows 5 round that: on a card of that size they were cut off straight at the sides and the bottom
// (Oscar, 2026-12-07: "bushes with the dude with binoculars look cut off"). So the card is bigger and the drawing sits in
// its middle (PAD), at the same size in the world (size goes with h), and sinks by what it rose so it stands where it stood.
const PAD = [25, 15],
  HEAP = { w: 270, h: 144, frames: 3, still: true, size: (0.62 * 144) / 120, thing: true },
  HEAP_SINK = (0.62 / 120) * (144 - 120 - PAD[1]);
const padded = draw => (g, fr) => {
  g.save();
  g.translate(PAD[0], PAD[1]);
  draw(g, fr);
  g.restore();
};
const bumps = (g, cols, n, y0) => {
  for (let i = 0; i < n; i++) {
    const x = 26 + (i * 168) / (n - 1),
      r = 30 + ((i * 37) % 3) * 6;
    piece(g, cols[i % cols.length], E(x, y0 + 26 - r * 0.6, r, r * 0.9));
  }
};
const HEAPS = {
  // a round bush with leaves
  dorp: g => {
    bumps(g, ['#6F9A5E', '#7FAA6A', '#628E55'], 5, 50);
    piece(g, '#7FAA6A', E(110, 92, 100, 26));
    for (const [x, y] of [
      [60, 60],
      [118, 46],
      [160, 70],
      [92, 84]
    ])
      ink(g, '#A3C98A', E(x, y, 8, 4, 0.6));
  },
  // ferns and fallen leaves
  bos: g => {
    for (let i = 0; i < 7; i++) {
      const x = 30 + i * 27,
        a = (i - 3) * 0.22;
      piece(g, i % 2 ? '#5F8665' : '#6F9670', E(x, 60, 16, 52, a));
    }
    piece(g, '#B07A48', E(110, 100, 104, 18));
    for (const [x, c] of [
      [50, '#D9873E'],
      [100, '#C4583E'],
      [150, '#E2A64A']
    ])
      piece(g, c, E(x, 98, 12, 6, 0.4), 0.5);
  },
  // a pile of hay with straws sticking out
  wei: g => {
    piece(g, '#E8C66A', U(E(110, 78, 100, 40), E(80, 54, 48, 34), E(140, 50, 52, 36)));
    for (let i = 0; i < 12; i++) {
      const x = 30 + i * 14;
      line(g, i % 2 ? '#C9A040' : '#F2D987', 2.4, [
        [x, 70 + (i % 3) * 8],
        [x + (i % 2 ? 8 : -6), 30 + (i % 4) * 6]
      ]);
    }
  },
  // a heap of sand with a shell and a little spade stuck in it
  strand: g => {
    piece(g, '#EAD39C', U(E(110, 86, 104, 34), E(110, 60, 70, 40)));
    ink(g, '#F6E7C0', E(92, 50, 28, 10, -0.2));
    piece(g, '#F4A6C4', E(150, 88, 10, 8, 0.3), 0.5);
    line(g, '#C9822E', 5, [
      [176, 46],
      [168, 86]
    ]);
    piece(g, '#5B9BD5', E(166, 92, 10, 12), 0.5);
  },
  // a cloud of candy floss
  regenboog: g => {
    bumps(g, ['#F8C3DA', '#F4A6C4', '#FBD7E6'], 6, 54);
    piece(g, '#F8C3DA', E(110, 94, 102, 22));
    for (const [x, y, c] of [
      [60, 64, '#9ED9CF'],
      [120, 50, '#F2C65C'],
      [158, 74, '#BBA6EA'],
      [94, 86, '#9ED9CF']
    ])
      piece(g, c, C(x - 5, y, x + 5, y, 2.4), 0.3);
  },
  // a clipped hedge in a ball, like the parterres
  kasteel: g => {
    piece(g, '#4F7A55', U(E(110, 66, 96, 50), E(110, 96, 104, 22)));
    ink(g, '#5F8A62', E(110, 52, 80, 30));
    for (const [x, y] of [
      [70, 60],
      [140, 48],
      [118, 80]
    ])
      ink(g, '#79A077', E(x, y, 9, 5, 0.5));
  },
  // a snowdrift with a little sparkle
  sneeuw: g => {
    piece(g, '#FBFDFF', U(E(110, 84, 104, 36), E(78, 58, 50, 34), E(146, 62, 46, 30)));
    ink(g, '#DCE8F6', E(110, 104, 96, 10));
    ink(g, '#DCE8F6', E(70, 70, 18, 6, 0.3));
    for (const [x, y] of [
      [120, 40],
      [170, 64]
    ])
      ink(g, '#BFD8F4', U(E(x, y, 6, 1.6), E(x, y, 1.6, 6)));
  }
};


/** a heap with two boots under it, one foot forward: the bush that walks (f 1, 2) */
const onFeet = draw => (g, f) => {
  if (!f) return draw(g, 0);
  for (const s of [-1, 1]) {
    const up = (f === 1) === s > 0 ? 9 : 0;
    piece(g, '#C9A36E', C(110 + s * 26, 88, 110 + s * 26, 106 - up, 9));
    piece(g, '#6B4B33', E(116 + s * 26, 113 - up, 17, 9));
  }
  g.save();
  g.translate(0, -19);
  draw(g, 0);
  g.restore();
};
HEAPS.dorp = onFeet(HEAPS.dorp);

const DOWN = 0.12, // (crouched: his eyes just over the heap)
  UP = -0.26; // (up: his feet still behind the heap, not standing in the air over it)

/* what a tap brings on each island, a beat a tap. A beat is a little story: `yield 1.2` waits that many seconds, `yield fn`
   until fn(dt) is true. `m`: the man (below) */
const JOKES = {
  // the bush gets up on two boots and tiptoes to a better spot. A tap on the way: just a bush
  dorp: [m => m.ask(), m => m.sneak()]
};

/** the birdwatcher hiding at (x, z) of the world, behind the heap of island `kind` */
export function watcher(S, kind, x, z) {
  const { sfx } = S,
    [ox, oz] = S.at([0, 0]),
    heap = S.figure('vogelaar-hoop-' + kind, { ...HEAP, draw: padded(HEAPS[kind] || HEAPS.dorp) }),
    f = S.figure('vogelaar-' + kind, WATCHMAN),
    jokes = JOKES[kind] || [m => m.ask()];
  heap.sink = HEAP_SINK;
  // (he stands in his heap's solid, his legs behind its drawing: meant, so the continuity watchdog lets it be, watch.js)
  f.with = heap;
  const solid = { x: x - ox, z: z - oz, r: 0.5, of: [f.name, heap.name] };
  S.solid(solid);
  let pose = 'aside',
    feet = false, // (the heap is walking)
    sink = DOWN, // how deep he is behind his heap, and what it is on its way to
    beat = null, // the story that is playing
    wait = 0,
    until = null,
    tapped = false, // a tap while it plays
    next = 0,
    found = 0,
    at = [x, z];
  /** he stands a little behind his heap, so from the camera the heap is in front of his legs */
  const stand = (px, pz) => {
    at = [px, pz];
    f.x = heap.x = px;
    f.z = pz - 0.14;
    heap.z = pz + 0.1;
    solid.move(px - ox, pz - oz);
  };
  stand(x, z);
  f.sink = sink;
  /** where `o` is on the screen: right of him 1, left of him -1 */
  const sideOf = o => (S.onScreen(o.x, o.y || 0, o.z)[0] >= S.onScreen(f.x, f.y || 0, f.z)[0] ? 1 : -1);
  const near = (o, r) => Math.hypot(o.x - at[0], o.z - at[1]) < r;
  const m = {
    pose: p => (pose = p),
    up: () => (sink = UP),
    down: () => (sink = DOWN),
    /** up he pops, startled, holds up his picture and looks at her and past the unicorn, and down again */
    *ask() {
      pose = 'jump';
      sink = UP;
      f.hopV = 3;
      sfx.boing();
      yield 0.7;
      pose = 'show';
      sfx.hello();
      yield 1.5;
      pose = 'showSide';
      yield 0.9;
      pose = 'show';
      yield 0.9;
      pose = 'shrug';
      yield 1;
      sink = DOWN;
      sfx.swish(1);
      yield 0.4;
    },
    /** the heap walks on two boots to another spot near by, or home again */
    *sneak() {
      const home = Math.hypot(at[0] - x, at[1] - z) > 0.1,
        // (the spot furthest from her: he sneaks away, not at her)
        spots = home
          ? [[x, z]]
          : [
              [x - 2.1, z + 0.1],
              [x - 1.6, z - 1],
              [x + 1.9, z - 0.5],
              [x + 1.7, z + 1]
            ].sort((a, b) => Math.hypot(b[0] - S.girl.x, b[1] - S.girl.z) - Math.hypot(a[0] - S.girl.x, a[1] - S.girl.z)),
        to = spots.find(clearWay);
      if (!to) return yield* m.ask();
      sink = DOWN - 0.06;
      pose = 'peek';
      sfx.rustle();
      yield 0.3;
      feet = true;
      let steps = 0,
        still = 0,
        stuck = 0;
      tapped = false;
      yield dt => {
        if (tapped) {
          // nothing to see here: a bush
          tapped = false;
          still = 1.3;
          sfx.rustle();
        }
        feet = !still;
        sink = still ? DOWN + 0.5 : DOWN - 0.06;
        still = Math.max(0, still - dt);
        if (still) return false;
        const dx = to[0] - at[0],
          dz = to[1] - at[1],
          d = Math.hypot(dx, dz),
          go = Math.min(d, dt * 0.75);
        if (d < 0.02) return true;
        const n = [at[0] + (dx / d) * go, at[1] + (dz / d) * go];
        // (somebody in the way: he waits, a bush again; too long, and he stays where he is)
        if ([S.girl, S.uni].some(o => o.g.visible && Math.hypot(o.x - n[0], o.z - n[1]) < 0.75 && near(o, 0.95))) {
          feet = false;
          stuck += dt;
          return stuck > 3;
        }
        stand(...n);
        steps += dt;
        if (steps > 0.34) {
          steps = 0;
          sfx.rustle();
        }
        return false;
      };
      feet = false;
      sink = DOWN;
      yield 0.4;
    }
  };
  /** nothing between here and there that a heap would walk into */
  const clearWay = ([tx, tz]) => {
    const [px, pz] = at,
      h = S.heightAt(px, pz);
    solid.move(1e4, 1e4);
    let ok = true;
    for (let i = 1; i <= 10 && ok; i++) {
      const cx = px + ((tx - px) * i) / 10,
        cz = pz + ((tz - pz) * i) / 10;
      for (const [a, b] of [
        [0, 0],
        [0.45, 0],
        [-0.45, 0],
        [0, 0.35]
      ])
        ok = ok && S.free(cx + a, cz + b, h);
      ok = ok && ![S.girl, S.uni].some(o => o.g.visible && Math.hypot(o.x - cx, o.z - cz) < 0.8);
    }
    solid.move(px - ox, pz - oz);
    return ok;
  };
  const stop = () => {
    beat = until = null;
    wait = 0;
    feet = tapped = false;
    pose = 'aside';
    sink = DOWN;
  };
  const tap = () => {
    if (beat) {
      tapped = true;
      return;
    }
    found++;
    beat = jokes[next % jokes.length](m);
    next++;
  };
  f.onTap = heap.onTap = tap;
  f.act = tick => {
    f.setFrame(manFrame(pose));
    heap.setFrame(feet ? 1 + (Math.floor(tick / 3) % 2) : 0);
  };
  let look = 0;
  return {
    f,
    heap,
    state: () => ({ mode: beat ? pose : null, found, at: [...at], shown: f.g.visible, walks: feet, face: f.face }),
    step({ dt, away }) {
      // (while he lies dazed under a tree he shook out of, or runs off, he is not behind his heap as well: one man)
      f.g.visible = !away;
      if (away) {
        stop();
        f.sink = sink;
        return;
      }
      f.sink += (sink - f.sink) * Math.min(1, dt * 10);
      // her unicorn is always just on the other side; without one he looks now here, now there
      look += dt;
      const uni = !S.uni.away && near(S.uni, 9);
      if (uni) f.face = -sideOf(S.uni);
      else if (look > 3.2) {
        look = 0;
        f.face = -f.face;
      }
      if (!beat) return;
      if (until) {
        if (!until(dt)) return;
        until = null;
      } else if ((wait -= dt) > 0) return;
      const r = beat.next();
      if (r.done) stop();
      else if (typeof r.value === 'function') until = r.value;
      else wait = r.value;
    }
  };
}
