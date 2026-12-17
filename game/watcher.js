// The birdwatcher, a running gag (Oscar, 2026-12-03: "birdwatcher as a running gag is also nice"). He is the man who now
// and then tumbles out of a shaken tree (paper.js); besides that he hides on every island, crouched behind a little heap of
// that island's own stuff, only his hat and his binoculars showing, watching the island's birds: the village's ducks,
// the forest's owl, the meadow's lamb (the nearest thing to a bird there), the beach's gull, the candy island's
// flamingos, the castle's peacock, the snow island's penguins. Nothing counts him: he is simply there to be found.
//   A tap on him or his heap: up he pops, startled, arms in the air; then a wave; then down again behind his heap, peeking.
//   Always the same. He waits for her: he never moves by himself. While he is out of a tree (paper.js `fallen`), his
//   heap stands empty.
// Built for each island right after the island itself (paper.js, `WATCH`), at a spot in the world's measure.
import { THINGS } from './things.js';
import { E, U, C, piece, ink, line } from './cut.js';

/* the heaps he hides behind, one kind per island: a paper card, wider than he is, drawn like everything else */
// The heaps are drawn on a 220 x 120 field, but they reach past it (bumps out to -16 and 236, bases down to 120) and the
// backing card grows 5 round that: on a card of that size they were cut off straight at the sides and the bottom
// (Oscar, 2026-12-07: "bushes with the dude with binoculars look cut off"). So the card is bigger and the drawing sits in
// its middle (PAD), at the same size in the world (size goes with h), and sinks by what it rose so it stands where it stood.
const PAD = [25, 15],
  HEAP = { w: 270, h: 144, frames: 1, size: (0.62 * 144) / 120, thing: true },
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

/** the birdwatcher hiding at (x, z) of the world, behind the heap of island `kind` */
export function watcher(S, kind, x, z) {
  const { sfx } = S,
    [ox, oz] = S.at([0, 0]),
    heap = S.figure('vogelaar-hoop-' + kind, { ...HEAP, draw: padded(HEAPS[kind] || HEAPS.dorp) }),
    f = S.figure('vogelaar-' + kind, THINGS.vogelaar);
  // he stands a little behind his heap, so from the camera the heap is in front of his legs
  f.x = x;
  f.z = z - 0.14;
  heap.x = x;
  heap.z = z + 0.1;
  heap.sink = HEAP_SINK;
  // (he stands in his heap's solid, his legs behind its drawing: meant, so the continuity watchdog lets it be, watch.js)
  f.with = heap;
  S.solid({ x: x - ox, z: z - oz, r: 0.5, of: [f.name, heap.name] });
  const DOWN = 0.12, // (crouched: his eyes just over the heap)
    UP = 0.38; // (up: his feet still behind the heap, not standing in the air over it)
  f.sink = DOWN;
  let mode = null,
    t = 0,
    found = 0;
  const pop = () => {
    if (mode) return;
    mode = 'up';
    t = 0;
    found++;
    f.hopV = 3;
    sfx.boing();
    S.confetti(f.x, (f.y || 0) + 1.2, f.z, ['#F2C65C', '#FBF5EA', '#7FA676'], 10, S.starGeo, 2.4);
  };
  f.onTap = pop;
  heap.onTap = pop;
  f.act = () => f.setFrame(mode === 'up' ? 0 : mode === 'wave' ? 2 : 3);
  return {
    f,
    heap,
    state: () => ({ mode, found, at: [f.x, f.z], shown: f.g.visible }),
    step({ dt, away }) {
      // (while he lies dazed under a tree he shook out of, or runs off, he is not behind his heap as well: one man)
      f.g.visible = !away;
      if (away) {
        mode = null;
        f.sink = DOWN;
        return;
      }
      if (!mode) {
        f.sink += (DOWN - f.sink) * Math.min(1, dt * 6);
        return;
      }
      t += dt;
      f.sink += (DOWN - UP * (mode === 'down' ? 0 : 1) - f.sink) * Math.min(1, dt * 10);
      if (mode === 'up' && t > 0.8) {
        mode = 'wave';
        t = 0;
        sfx.hello();
      } else if (mode === 'wave' && t > 1.8) {
        mode = 'down';
        t = 0;
        sfx.swish(1);
      } else if (mode === 'down' && t > 0.5) mode = null;
    }
  };
}
