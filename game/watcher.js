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
import { E, U, C, P, piece, ink, line } from './cut.js';
import { WATCHMAN, HATCRAB, NOSE_CARROT, manFrame } from './watchercards.js';
import { THINGS } from './things.js';

/* the heaps he hides behind, one kind per island: a paper card, wider than he is, drawn like everything else */
// The heaps are drawn on a 220 x 120 field, but they reach past it (bumps out to -16 and 236, bases down to 120) and the
// backing card grows 5 round that: on a card of that size they were cut off straight at the sides and the bottom
// (Oscar, 2026-12-07: "bushes with the dude with binoculars look cut off"). So the card is bigger and the drawing sits in
// its middle (PAD), at the same size in the world (size goes with h), and sinks by what it rose so it stands where it stood.
const PAD = [25, 15],
  HEAP = { w: 270, h: 144, frames: 4, still: true, size: (0.62 * 144) / 120, thing: true },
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
  // (low: he is a fir there, and his costume wants to be seen)
  bos: g => {
    for (let i = 0; i < 7; i++) {
      const x = 30 + i * 27,
        a = (i - 3) * 0.3;
      piece(g, i % 2 ? '#5F8665' : '#6F9670', E(x, 88, 11, 24, a));
    }
    piece(g, '#B07A48', E(110, 107, 100, 11));
    for (const [x, c] of [
      [50, '#D9873E'],
      [100, '#C4583E'],
      [150, '#E2A64A']
    ])
      piece(g, c, E(x, 105, 12, 6, 0.4), 0.5);
  },
  // a pile of hay with straws sticking out
  wei: g => {
    // (the straws are cut out of the card, else it is a loaf of bread)
    for (let i = 0; i < 13; i++) {
      const x = 22 + i * 14.6,
        a = (i - 6) * 0.13 + (i % 3) * 0.12 - 0.12,
        l = 34 + ((i * 5) % 4) * 7,
        y = 70 - 22 * Math.sin(((i + 0.5) / 13) * Math.PI);
      piece(g, i % 2 ? '#D9B24E' : '#F0D584', C(x, y + 8, x + Math.sin(a) * l, y + 8 - Math.cos(a) * l, 3.4, 2), 0.4);
    }
    piece(g, '#E8C66A', U(E(110, 84, 100, 32), E(80, 64, 48, 28), E(140, 62, 52, 28)));
    for (let i = 0; i < 26; i++) {
      const x = 24 + ((i * 53) % 172),
        y = 62 + ((i * 29) % 44),
        a = ((i * 7) % 11) / 4 - 1.3;
      line(g, i % 2 ? '#C9A040' : '#F7E3A4', 2.6, [
        [x, y],
        [x + Math.cos(a) * 20, y + Math.sin(a) * 9]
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
  // a cloud of candy floss, less of it with every bite (f 0 to 3)
  regenboog: (g, f) => {
    if (f === 3) {
      piece(g, '#F8C3DA', U(E(70, 112, 30, 8), E(150, 113, 24, 7)));
      return;
    }
    if (f === 0) bumps(g, ['#F8C3DA', '#F4A6C4', '#FBD7E6'], 6, 54);
    // (a bite out of the right, then only a low bit on the left)
    else if (f === 1) piece(g, '#F4A6C4', U(E(30, 70, 32, 28), E(66, 58, 34, 32), E(104, 66, 30, 28), E(186, 88, 28, 18)));
    piece(g, '#F8C3DA', f === 2 ? U(E(48, 98, 44, 20), E(150, 106, 50, 13)) : E(110, 94, 102, 22));
    for (const [x, y, c] of [
      [60, 94, '#9ED9CF'],
      [120, 98, '#F2C65C'],
      [158, 104, '#BBA6EA']
    ])
      piece(g, c, C(x - 5, y, x + 5, y, 2.4), 0.3);
  },
  // the foot of a statue, for the statue he is
  kasteel: g => {
    piece(g, '#AEB4BC', P([[48, 112], [172, 112], [166, 96], [54, 96]]));
    piece(g, '#C3C8CE', P([[60, 98], [160, 98], [160, 52], [60, 52]]));
    piece(g, '#D6DADF', P([[50, 54], [170, 54], [166, 40], [54, 40]]));
    // (a plate with a pair of binoculars on it: a great explorer)
    ink(g, '#98A0AA', U(E(98, 76, 10, 10), E(122, 76, 10, 10), C(98, 76, 122, 76, 4)));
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
  UP = -0.26, // (up: his feet still behind the heap, not standing in the air over it)
  // who stands otherwise: the fir in the wood behind a few ferns, the statue on its foot, the snowman in his drift
  STAND = { bos: -0.1, kasteel: -0.4, sneeuw: -0.16 },
  REST = { bos: 'fir', kasteel: 'hero', sneeuw: 'snowman' };
const GREEN = ['#4F7F4C', '#6B9C5E', '#5C8D55'],
  FLOSS = ['#F8C3DA', '#F4A6C4', '#FBD7E6'],
  SNOW = ['#FCFCFA', '#F4F6F8', '#DCE8F6'],
  HEARTS = ['#F2779F', '#F4A6C4', '#D9685E'];

/* what a tap brings on each island, a beat a tap, round and round. A beat is a little story: `yield 1.2` waits that many
   seconds, `yield fn` until fn(dt) is true. `m`: the man (below); `m.rest`: what he does between two taps */
const JOKES = {
  // the bush gets up on two boots and tiptoes to a better spot. A tap on the way: just a bush
  dorp: [m => m.ask(), m => m.sneak()],
  // he is a fir, one of many. Eyes shut: nobody sees him. Then his own needles tickle his nose
  bos: [
    function* (m) {
      m.S.sfx.rustle();
      m.wobble(0.5);
      yield 0.4;
      for (const p of ['firLook', 'fir', 'firLook']) {
        m.pose(p);
        yield 0.8;
      }
      m.pose('fir');
      yield 0.5;
    },
    function* (m) {
      for (const k of [0.25, 0.4, 0.6]) {
        m.pose('firItch');
        m.S.sfx.sniff();
        m.wobble(k);
        yield 0.55;
        m.pose('fir');
        yield 0.25;
      }
      m.S.sfx.sneeze();
      m.pose('bare');
      m.f.hopV = 2.4;
      m.burst(GREEN, 34, 0.9);
      m.burst(GREEN, 20, 0.4);
      yield 1.6;
      // (his picture is all he has to hide behind)
      m.S.sfx.squeak();
      m.pose('bareHide');
      yield 2.8;
      m.down(1.5);
      m.S.sfx.swish(1);
      yield 0.9;
      m.pose('fir');
      m.up();
      m.S.sfx.rustle();
      yield 0.5;
    }
  ],
  // a cob of corn on his hat: now he is a unicorn himself, and they will come to him. Two birds do
  wei: [
    function* (m) {
      m.pose('hornUp');
      m.up();
      m.f.hopV = 3;
      m.S.sfx.pop();
      yield 0.7;
      m.pose('horn');
      yield 0.9;
      m.pose('hornCall');
      m.S.sfx.neigh();
      m.f.hopV = 1.6;
      yield 1.4;
      m.pose('horn');
      yield 0.7;
      m.down();
      m.rest = 'hornAside';
      yield 0.4;
    },
    function* (m) {
      const { sfx } = m.S;
      m.pose('hornCall');
      m.up();
      sfx.neigh();
      yield 0.9;
      m.pose('hornUp');
      m.birds.come();
      sfx.flutter();
      yield 1.5;
      for (let i = 0; i < 7; i++) {
        sfx.nibble();
        m.birds.peck = i % 2;
        if (i === 3) m.pose('eaten');
        if (i % 2) m.burst(['#F2C230', '#F7DA6E'], 3, 1.25);
        yield 0.32;
      }
      m.birds.go();
      sfx.flutter();
      yield 1.3;
      m.pose('eatenCall');
      sfx.squeak();
      yield 1.2;
      m.pose('shrug');
      m.rest = null;
      yield 1;
      yield* m.picture();
    }
  ],
  // his hat gets up and walks off: somebody lives in it. The next tap it comes home
  strand: [
    function* (m) {
      const { sfx } = m.S;
      sfx.click();
      m.pose('bald');
      m.rest = 'bald';
      m.hat.off();
      sfx.pop();
      yield 0.5;
      yield m.hat.walk;
      m.up();
      m.pose('pat');
      sfx.squeak();
      yield 1.5;
      m.pose('baldShrug');
      yield 1.1;
      m.down();
      yield 0.4;
    },
    function* (m) {
      const { sfx } = m.S;
      m.hat.claws(true);
      sfx.click();
      yield 0.8;
      m.hat.claws(false);
      yield m.hat.back;
      m.rest = null;
      m.hat.on();
      sfx.thud();
      yield* m.ask();
    }
  ],
  // he hides behind candy floss, and he cannot leave it alone. When it is gone a lollipop has to do
  regenboog: [
    m => m.bite(1, 'full'),
    m => m.bite(2, 'full'),
    function* (m) {
      yield* m.bite(3, 'fullOh');
      m.S.sfx.squeak();
      yield 1;
      m.pose('thin');
      m.rest = 'thin';
      m.S.sfx.swish(2);
      yield 0.8;
      m.pose('thinPeek');
      yield 1;
      m.pose('thin');
      yield 0.4;
    },
    function* (m) {
      m.S.sfx.hello();
      m.pose('thinPeek');
      yield 0.8;
      yield* m.picture();
      m.rest = null;
      for (const k of [2, 1, 0]) {
        m.heapAt = k;
        m.S.sfx.puff();
        m.burst(FLOSS, 5, 0.3);
        yield 0.35;
      }
    }
  ],
  // a statue, very still. It looks; its nose itches; and it stands in another way than it did
  kasteel: [
    function* (m) {
      m.pose('heroLook');
      m.S.sfx.tick();
      yield 1.2;
      m.pose('hero');
      yield 0.6;
      m.pose('heroLook');
      yield 0.7;
      m.pose('hero');
      yield 0.3;
    },
    function* (m) {
      for (let i = 0; i < 6; i++) {
        m.pose(i % 2 ? 'hero' : 'heroNose');
        if (!(i % 2)) m.S.sfx.sniff();
        yield i % 2 ? 0.2 : 0.4;
      }
      m.pose('hero');
      yield 0.4;
    },
    m => m.turnInto('dance'),
    m => m.turnInto('strong'),
    function* (m) {
      yield* m.picture();
      m.pose('strong');
      yield* m.turnInto('hero');
    }
  ],
  // the end of his search: a man of snow with a carrot for a nose, and who loves carrots?
  sneeuw: [
    function* (m) {
      if (m.met) return yield* m.friends();
      m.S.sfx.tick();
      m.wobble(0.3);
      for (const p of ['snowLook', 'snowShut', 'snowLook']) {
        m.pose(p);
        yield 0.7;
      }
      m.pose('snowman');
      yield 0.3;
    },
    m => (m.met ? m.friends() : m.nose())
  ]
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
  const low = STAND[kind] ?? DOWN, // (where he is between two taps)
    high = Math.min(low, UP);
  let pose = REST[kind] || 'aside',
    feet = false, // (the heap is walking)
    sink = low, // how deep he is behind his heap, and what it is on its way to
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
  let shake = 0;
  // (with his heap nearly eaten he stands on the ground, not over it in the air)
  const tall = () => (m.heapAt > 1 ? 0 : high);
  const m = {
    S,
    f,
    rest: null,
    heapAt: 0,
    met: false,
    pose: p => (pose = p),
    up: () => (sink = tall()),
    down: (d = low) => (sink = d),
    wobble: k => (shake = k),
    burst: (cols, n, up) => S.confetti(f.x, (f.y || 0) + up, f.z + 0.12, cols, n, undefined, 2),
    /** up he pops, startled, holds up his picture and looks at her and past the unicorn, and down again */
    *ask() {
      pose = 'jump';
      f.hopV = 3;
      sink = tall();
      sfx.boing();
      yield 0.7;
      yield* m.picture();
    },
    /** have you seen this one? */
    *picture() {
      sink = tall();
      pose = 'show';
      sfx.hello();
      yield 1.5;
      pose = 'showSide';
      yield 0.9;
      pose = 'show';
      yield 0.9;
      pose = 'shrug';
      yield 1;
      sink = low;
      sfx.swish(1);
      yield 0.4;
    },
    /** a mouthful of what he hides behind: `k` is how much of it is gone */
    *bite(k, after) {
      pose = 'sip';
      sink = k > 1 ? 0 : low - 0.12;
      for (let i = 0; i < 4; i++) {
        sfx.munch();
        if (i === 1) m.heapAt = k;
        m.burst(FLOSS, 4, 0.55);
        yield 0.35;
      }
      pose = after;
      sfx.yum();
      yield 1;
    },
    /** the statue stands in another way, all at once and as if it always did */
    *turnInto(p) {
      yield 0.4;
      sfx.thud();
      f.hopV = 1.4;
      pose = m.rest = p;
      yield 0.8;
    },
    /** the carrot goes: into her unicorn, nose to nose with him; without one he shivers it off */
    *nose() {
      const u = S.uni,
        s = sideOf(u),
        can = () => !u.away && u.g.visible && !u.busy && !S.riding() && !S.playing() && !S.flying(),
        to = () => [at[0] + s * 0.95, at[1] + 0.2];
      let there = false;
      if (can() && near(u, 5)) {
        pose = 'snowShut';
        f.face = s;
        looks = true;
        let t = 0;
        yield dt => {
          t += dt;
          if (!can() || t > 5 || !near(S.girl, 7)) return true;
          u.stay = 2;
          const [tx, tz] = to(),
            dx = tx - u.x,
            dz = tz - u.z,
            d = Math.hypot(dx, dz);
          if (d < 0.08) return (there = true);
          const go = Math.min(d, dt * 1.7);
          u.walking = !!S.move(u, (dx / d) * go, (dz / d) * go);
          u.face = Math.abs(dx) > 0.06 ? sideTo(dx, dz, u) : u.face;
          return !u.walking;
        };
        u.walking = false;
      }
      const hold = secs => {
        let t = 0;
        return dt => {
          t += dt;
          if (there && can()) {
            u.stay = 2;
            u.walking = false;
            u.face = -s;
          }
          return t > secs;
        };
      };
      if (!there) {
        // (nobody to eat it: brr)
        for (let i = 0; i < 6; i++) {
          m.wobble(0.5);
          sfx.rattle();
          yield 0.2;
        }
        m.burst(SNOW, 30, 0.7);
        sfx.thud();
        carrot.drop(s);
        pose = 'cold';
        yield 1.8;
        pose = 'snowShow';
        sfx.hello();
        yield 2.4;
        pose = 'snowOh';
        m.burst(SNOW, 24, 0.5);
        sfx.puff();
        yield 0.7;
        carrot.gone();
        pose = 'snowman';
        looks = false;
        return;
      }
      sfx.sniff();
      yield hold(0.7);
      for (let i = 0; i < 3; i++) {
        sfx.munch();
        if (!i) pose = 'snowOh';
        S.confetti(f.x + s * 0.35, (f.y || 0) + 0.75, f.z + 0.15, ['#EE8A35', '#F3A55C'], 5, undefined, 1.4);
        yield hold(0.4);
      }
      // (nose to nose, a long look)
      yield hold(1.5);
      pose = 'snowJump';
      f.hopV = 3.6;
      sfx.boing();
      m.burst(SNOW, 40, 0.7);
      yield hold(1.1);
      pose = 'snowShow';
      sfx.chime();
      yield hold(2.2);
      m.met = true;
      yield* m.friends(hold);
    },
    /** he has found her, and cannot get over it */
    *friends(hold = secs => secs) {
      looks = true;
      pose = 'joy';
      for (let i = 0; i < 3; i++) {
        f.hopV = 2.6;
        sfx.giggle();
        S.confetti(f.x, (f.y || 0) + 1.2, f.z, HEARTS, 8, S.heartGeo, 2.4);
        yield hold(0.75);
      }
      m.rest = 'snowWave';
      pose = 'snowWave';
      sfx.hello();
      yield hold(1);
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
  let looks = false; // (he looks at her unicorn after all)
  /** which way (dx, dz) goes on the screen: right 1, left -1 */
  const sideTo = (dx, dz, o) =>
    S.onScreen(o.x + dx, o.y || 0, o.z + dz)[0] >= S.onScreen(o.x, o.y || 0, o.z)[0] ? 1 : -1;

  /* ---- who plays along: figures of his own, hidden until their moment ---- */
  // the hat on its crab (the beach)
  if (kind === 'strand') {
    const h = S.figure('vogelaar-hoed', HATCRAB);
    h.with = f;
    h.g.visible = false;
    h.onTap = () => tap();
    let up = 0,
      runs = false,
      claws = false,
      way = 0;
    const lay = k => {
      // (from his head in a bow down to the sand beside the heap, and along it)
      h.x = x + 1.25 * k;
      h.z = z + 0.2 + 0.35 * k;
      const gy = S.heightAt(h.x, h.z) ?? f.y,
        top = f.y + 0.62;
      const j = Math.min(1, k / 0.35);
      up = (top - gy) * (1 - j) + Math.sin(j * Math.PI) * 0.3;
      h.floatY = h.y = gy + up;
    };
    h.act = tick => h.setFrame(claws ? 3 : runs ? 1 + (Math.floor(tick / 2) % 2) : 0);
    const run = (dt, to) => {
      runs = true;
      const was = way;
      way += Math.sign(to - way) * Math.min(Math.abs(to - way), dt * 0.75);
      if (Math.floor(way * 9) !== Math.floor(was * 9)) sfx.click();
      lay(way);
      if (way !== to) return false;
      runs = false;
      return true;
    };
    m.hat = {
      off: () => {
        way = 0;
        h.g.visible = true;
        runs = true;
        lay(0);
      },
      walk: dt => run(dt, 1),
      back: dt => run(dt, 0),
      claws: on => (claws = on),
      on: () => {
        h.g.visible = claws = runs = false;
      }
    };
  }
  // two birds for his horn (the meadow)
  if (kind === 'wei') {
    const two = [-1, 1].map(s => {
      const b = S.figure('vogelaar-vogel' + (s < 0 ? 1 : 2), THINGS.vogel);
      b.with = f;
      b.g.visible = false;
      return { b, s };
    });
    let k = 0,
      to = 0;
    m.birds = {
      peck: 0,
      come: () => (to = 1),
      go: () => (to = 0),
      off: () => {
        k = to = 0;
        for (const { b } of two) b.g.visible = false;
      },
      step(dt) {
        if (!k && !to) return;
        k += Math.sign(to - k) * Math.min(Math.abs(to - k), dt / 1.2);
        const e = k * k * (3 - 2 * k);
        for (const { b, s } of two) {
          b.g.visible = k > 0;
          b.x = f.x + s * (0.17 + (1 - e) * 4.2);
          b.z = f.z + 0.05 - (1 - e) * 1.5;
          // (either side of the cob, on his hat's brim)
          b.floatY = b.y = (f.y || 0) + 1.1 + (1 - e) * 3.4;
          b.face = to ? -s : s;
          b.tilt = k === 1 && m.birds.peck === (s < 0 ? 0 : 1) ? 0.4 : 0;
        }
      }
    };
    for (const { b } of two) b.act = tick => b.setFrame(k === 1 ? 0 : 1 + (tick % 2));
  }
  // his nose in the snow
  const carrot = { drop() {}, gone() {} };
  if (kind === 'sneeuw') {
    const c = S.figure('vogelaar-neus', NOSE_CARROT);
    c.with = f;
    c.g.visible = false;
    carrot.drop = s => {
      c.x = f.x + s * 0.75;
      c.z = f.z + 0.4;
      c.g.visible = true;
      c.hopV = 2;
    };
    carrot.gone = () => (c.g.visible = false);
  }

  const settle = () => {
    beat = until = null;
    wait = shake = 0;
    feet = tapped = false;
    pose = m.rest || REST[kind] || 'aside';
    sink = m.rest === 'thin' ? tall() : low;
    if (!m.met) looks = false;
  };
  /** all of it over at once, everything where it was: he is wanted under a tree, or she has left */
  const stop = () => {
    if (!m.met) m.rest = null;
    m.heapAt = 0;
    m.hat?.on();
    m.birds?.off();
    carrot.gone();
    next = 0;
    settle();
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
    heap.setFrame(feet ? 1 + (Math.floor(tick / 3) % 2) : m.heapAt);
    f.tilt = shake > 0 ? Math.sin(tick * 2.4) * 0.12 * Math.min(1, shake * 3) : 0;
  };
  let look = 0;
  return {
    f,
    heap,
    state: () => ({ mode: beat ? pose : null, found, at: [...at], shown: f.g.visible, walks: feet, face: f.face, rest: m.rest, heap: m.heapAt, met: m.met }),
    step({ dt, away }) {
      // (while he lies dazed under a tree he shook out of, or runs off, he is not behind his heap as well: one man)
      f.g.visible = !away;
      if (away) {
        if (beat || m.rest || m.heapAt) stop();
        f.sink = sink;
        return;
      }
      f.sink += (sink - f.sink) * Math.min(1, dt * 10);
      // her unicorn is always just on the other side; without one he looks now here, now there
      look += dt;
      const uni = !S.uni.away && near(S.uni, 9);
      m.birds?.step(dt);
      shake = Math.max(0, shake - dt);
      if (uni) f.face = looks ? sideOf(S.uni) : -sideOf(S.uni);
      else if (look > 3.2 && !beat) {
        look = 0;
        f.face = -f.face;
      }
      if (!beat) return;
      if (until) {
        if (!until(dt)) return;
        until = null;
      } else if ((wait -= dt) > 0) return;
      const r = beat.next();
      if (r.done) settle();
      else if (typeof r.value === 'function') until = r.value;
      else wait = r.value;
    }
  };
}
