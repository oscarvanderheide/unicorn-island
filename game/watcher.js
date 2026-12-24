// The birdwatcher, a running gag: one man in a green coat who tries to hide on every island, and does it badly. He is always
// the same man, the same drawing, face and hat in plain sight (watchercards.js); only how he hides belongs to the island.
//   in the corn, thin, with a cob on his hat; in the wood, a tree; and so on (`HIDES` in watchercards.js). Where there is
//   nothing of the island's own yet he sits behind a heap of its stuff with his binoculars
//   He looks left and right whether anybody sees him. When she is close he shuts his eyes, so nobody can. A tap: he
//   peeps with one eye, and quickly shuts it again. That is all: no trick, no story, nothing counts him, nothing is saved
// He is also the man who now and then tumbles out of a shaken tree (paper.js `fallen`); as long as he is out, he is not here.
// Built for each island right after the island itself (paper.js, `WATCH`), at a spot in the world's measure.
import { E, U, C, piece, ink, line } from './cut.js';
import { hidingMan, PEEKING } from './watchercards.js';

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
      [60, 94, '#9ED9CF'],
      [120, 98, '#F2C65C'],
      [158, 104, '#BBA6EA']
    ])
      piece(g, c, C(x - 5, y, x + 5, y, 2.4), 0.3);
  },
  // a clipped hedge in a ball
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


/** the man hiding at (x, z) of the world, on island `kind` */
export function watcher(S, kind, x, z) {
  const [ox, oz] = S.at([0, 0]),
    card = hidingMan(kind),
    f = S.figure('vogelaar-' + kind, card || PEEKING),
    heap = card ? null : S.figure('vogelaar-hoop-' + kind, { ...HEAP, draw: padded(HEAPS[kind]) });
  let clock = 0,
    peep = 0, // (seconds left of the one eye open)
    found = 0,
    frame = 0;
  f.x = x;
  f.z = z;
  if (heap) {
    // (a little behind his heap, so from the camera it is in front of his legs; his eyes just over it)
    f.z = z - 0.14;
    f.sink = 0.12;
    heap.x = x;
    heap.z = z + 0.1;
    heap.sink = HEAP_SINK;
    // (he stands in his heap's solid, his legs behind its drawing: meant, so the continuity watchdog lets it be, watch.js)
    f.with = heap;
  }
  S.solid({ x: x - ox, z: z - oz, r: heap ? 0.5 : 0.3, of: [f.name, heap?.name] });
  f.onTap = () => {
    found++;
    peep = 1.2;
    S.sfx.rustle();
  };
  if (heap) heap.onTap = f.onTap;
  f.act = () => f.setFrame(frame);
  return {
    f,
    heap,
    state: () => ({ found, at: [x, z], shown: f.g.visible, frame }),
    step({ dt, away }) {
      // (while he lies dazed under a tree he shook out of, or runs off, he is not here as well: one man)
      f.g.visible = !away;
      clock += dt;
      peep = Math.max(0, peep - dt);
      const near = Math.hypot(S.girl.x - x, S.girl.z - z) < 2.4,
        side = Math.floor(clock / 2.6) % 2;
      frame = heap ? (peep ? 0 : 1) : peep ? 3 : near ? 2 : side;
      if (heap) f.face = side ? 1 : -1;
    }
  };
}
