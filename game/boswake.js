// The forest asleep, and the harpist who plays it awake (Oscar, 2026-12-18: "some sort of way to make forest open up with
// music harp player"; the plan with his answers: docs/islands/bos-harp-plan.md, and since 2026-12-19
// docs/islands/bos-rooms-plan.md). Where she comes into the forest over the village's bridge lies an open glade with the
// thick wood standing round it. Its one way on is shut by three sleepy trees, not like the others: round, dusky blue,
// their eyes closed, a bellflower hanging shut from each (Oscar: "dont do like the "cross" of two sticks to block the
// area. instead we could have i dunno slightly different styled trees that evaporate when the harpist has done his
// thing"). The harpist sits at the glade's back beside them with three strings missing from his harp. Coming near him
// plays a little film of his problem (a gust blew them away); she finds the three strings round the glade (in a leaf
// pile, up a pine, in the west corner, under a toadstool of the fairy ring, in a hollow log: three of those five), brings
// each to him, and he ties it on and plays a little more of "Vader Jacob". With the third he plays it whole: the
// toadstools sing along, the bells open and wait for her taps, and each tree she taps rings, bim bam bom, and goes up
// into sparkles like breath on a cold morning; the bluebells along the way open one by one up to the old beech. From then
// on the whole forest is open (S.gear.forestAwake, saved; once per save: a new round does not close it again).
// Asleep only in a story at its very start (dream, zoek) and only while she is inside the glade: a save that puts her
// anywhere else in the forest, the jetty, a landing from the air, a ?set= link, all find it awake (and wake it, quietly).
// Set coordinates throughout, like set-bos.js; figures think in the world's measure (S.at).
import { THREE, inPoly } from './kit.js';
import { standCard } from './cardfield.js';
import { piece, ink, line, E, S as shape, C, U } from './cut.js';
import { bubbleOver } from './bubble.js';
import { come, run, home, mine } from './sister.js';
import { HARP_LOST } from './people2.js';

/* ---------------- drawings ---------------- */
const STRING_NOTE = ['E4', 'G4', 'C5']; // (each string's own note when it is plucked: the red, the blue, the golden one)
/** a lost harp string: a little curl of paper string, frame = which of the three (its colour) */
const SNAAR = {
  w: 130,
  h: 110,
  frames: 3,
  size: 0.38,
  thing: true,
  draw(g, f) {
    const col = HARP_LOST[f][1],
      pts = [];
    for (let k = 0; k <= 24; k++) {
      const a = k * 0.46,
        r = 6 + k * 1.6;
      pts.push([64 + Math.cos(a) * r, 56 + Math.sin(a) * r * 0.78]);
    }
    for (let k = 0; k < pts.length - 1; k++) piece(g, col, C(...pts[k], ...pts[k + 1], 4.4), 0.4);
  }
};
/** a bellflower hanging from a sleepy tree: 0 shut (a bud), 1 open (a bell with a flared rim) */
const BELL = {
  w: 100,
  h: 150,
  frames: 2,
  size: 0.42,
  thing: true,
  draw(g, f) {
    piece(g, '#5f8665', C(50, 10, 50, 58, 3.5), 0.3);
    piece(g, '#6f9670', shape([[50, 40], [74, 30], [84, 44], [62, 52]]), 0.4);
    if (!f) {
      piece(g, '#9C86D0', shape([[50, 56], [70, 74], [68, 112], [50, 132], [32, 112], [30, 74]]));
      ink(g, '#BBA6EA', E(44, 90, 6, 22));
      return;
    }
    piece(
      g,
      '#BBA6EA',
      shape([[50, 54], [74, 66], [80, 104], [94, 132], [64, 124], [50, 136], [36, 124], [6, 132], [20, 104], [26, 66]])
    );
    ink(g, '#9C86D0', E(50, 126, 22, 6));
    piece(g, '#F4ECDC', E(50, 134, 4, 6), 0.3);
  }
};
/** a bluebell beside the trail: 0 shut, its head bowed, 1 open, its bells out */
const BLUEBELL = {
  w: 90,
  h: 160,
  frames: 2,
  size: 0.46,
  thing: true,
  draw(g, f) {
    piece(g, '#6f9670', shape([[40, 150], [22, 110], [30, 96], [44, 140]]), 0.4);
    piece(g, '#5f8665', C(46, 150, 46, 36, 3), 0.3);
    if (!f) {
      piece(g, '#5f8665', C(46, 38, 60, 46, 3), 0.3);
      for (const [x, y] of [[62, 56], [60, 82], [56, 106]]) piece(g, '#7E8FC8', E(x, y, 6, 10));
      return;
    }
    piece(g, '#5f8665', C(46, 36, 62, 30, 3), 0.3);
    for (const [x, y, s] of [[64, 40, 1], [26, 70, -1], [64, 92, 1], [28, 118, -1]]) {
      piece(g, '#5f8665', C(46, y - 6, x - s * 6, y - 6, 2), 0.2);
      piece(g, '#8FA6E6', shape([[x - 9, y - 12], [x + 9, y - 12], [x + 12, y + 8], [x + 4, y + 4], [x, y + 10], [x - 4, y + 4], [x - 12, y + 8]]));
    }
  }
};
const S_ = shape;
/** a sleepy tree: round and soft where the wood's pines are sharp, dusky blue where they are green, its crown drooping
 *  and its eyes shut. Three of them, each its own shape and blue: [crown colours, how wide, how tall, droop] */
const SLEEPERS = [
  [['#7f8fbf', '#93a1cf', '#6d7cad'], 1.0, 1.0, 1],
  [['#8a86c2', '#a09cd4', '#7672ad'], 0.86, 1.12, -1],
  [['#7896b8', '#8fabcb', '#6683a6'], 1.08, 0.9, 1]
];
const sleepyTree = ([cols, w, h, side]) => ({
  w: 240,
  h: 320,
  draw(g) {
    const cx = 120,
      top = 320 - 300 * h,
      R = 86 * w;
    // (a soft grey-lilac trunk, a little bent, as if leaning in its sleep)
    piece(g, '#857a8f', S_([[cx - 16, 318], [cx + 16, 318], [cx + 12 + side * 6, 210], [cx + side * 10, 150], [cx - 12 + side * 6, 210]]), 0.5);
    // the crown: three soft lobes, the lowest hanging down on one side
    piece(g, cols[2], E(cx - side * 30 * w, top + R * 1.15, R * 0.72, R * 0.62), 0.6);
    piece(g, cols[0], E(cx, top + R * 0.8, R, R * 0.78), 0.8);
    piece(g, cols[1], E(cx + side * 26 * w, top + R * 0.62, R * 0.58, R * 0.5), 0.5);
    // drooping tips along its underside
    for (let i = 0; i < 6; i++) {
      const x = cx - R * 0.85 + (i * R * 1.7) / 5,
        y = top + R * 1.35 + Math.sin(i * 1.9) * 6,
        L = 18 + ((i * 13) % 3) * 7;
      piece(g, i % 2 ? cols[0] : cols[2], S_([[x - 12, y - 10], [x + 12, y - 10], [x + 6, y + L * 0.7], [x, y + L], [x - 6, y + L * 0.7]]), 0.3);
    }
    // its eyes shut: two soft arcs, and a blush
    const ey = top + R * 0.95;
    for (const dx of [-24, 24]) {
      const pts = [];
      for (let k = 0; k <= 8; k++) {
        const a = Math.PI * (k / 8);
        pts.push([cx + dx * w + Math.cos(a) * 11, ey + Math.sin(a) * 6]);
      }
      line(g, '#3f3a58', 4, pts);
      ink(g, 'rgba(244,166,196,.45)', E(cx + dx * w * 1.35, ey + 15, 9, 5));
    }
  }
});
/** a hollow log lying in the grass, its open end towards her; it rolls a little when tapped */
const LOG = {
  w: 240,
  h: 120,
  draw(g) {
    piece(g, '#8a6646', S_([[18, 40], [196, 34], [214, 62], [198, 100], [22, 104], [8, 72]]), 0.6);
    for (const y of [54, 70, 86]) line(g, '#6e4f36', 3, [[34, y], [100, y - 2], [170, y + 2]]);
    piece(g, '#b08a5e', E(196, 68, 30, 36), 0.4);
    ink(g, '#4a3626', E(198, 68, 19, 24));
    ink(g, '#a07b52', E(196, 68, 24, 30, 0.1));
    ink(g, '#4a3626', E(198, 68, 19, 24));
    piece(g, '#6f9670', S_([[60, 36], [74, 18], [86, 34]]), 0.3);
    piece(g, '#5f8665', S_([[120, 34], [132, 12], [142, 32]]), 0.3);
  }
};
/** the harpist's dream in his thought bubble: his harp whole, notes flying, and a sleepy tree going up in sparkles */
const DREAM = {
  w: 220,
  h: 170,
  draw(g) {
    harpIn(g, 54, 150, 6);
    for (const [x, y] of [[96, 50], [116, 28], [132, 58]]) noteIn(g, x, y);
    piece(g, '#857a8f', C(176, 162, 178, 118, 5, 4), 0.4);
    piece(g, 'rgba(127,143,191,.55)', E(178, 96, 30, 26), 0.2);
    for (const [x, y, r] of [[158, 62, 4], [184, 48, 5], [204, 70, 3.5], [170, 34, 3], [196, 26, 3.5]]) piece(g, '#f2c65c', E(x, y, r, r), 0.2);
  }
};
/** and how they were lost: a gust blowing three little curls of string off his harp */
const BLOWN = {
  w: 220,
  h: 170,
  draw(g) {
    harpIn(g, 54, 150, 3);
    for (const [y, w] of [[54, 1], [84, 0.8], [112, 1]]) line(g, '#A9C6E0', 6, [[70, y], [120, y - 8 * w], [170, y + 4]]);
    HARP_LOST.forEach(([, col], i) => {
      const x = 150 + i * 22,
        y = 44 + i * 34;
      for (let k = 0; k < 10; k++) {
        const a = k * 0.7,
          r = 3 + k * 1.1;
        piece(g, col, E(x + Math.cos(a) * r, y + Math.sin(a) * r, 2.6, 2.6), 0.2);
      }
    });
  }
};
function harpIn(g, x, y, strings) {
  piece(g, '#CF9C35', C(x, y, x + 20, y - 120, 7, 5), 0.5);
  piece(g, '#E6B748', C(x + 20, y - 120, x + 76, y - 96, 6, 5), 0.5);
  piece(g, '#E6B748', C(x + 76, y - 96, x + 70, y, 5, 5), 0.5);
  piece(g, '#CF9C35', C(x - 4, y, x + 74, y, 6, 6), 0.5);
  for (let i = 0; i < 6; i++) {
    if (i >= strings) continue;
    const sx = x + 16 + i * 10;
    line(g, i % 2 ? '#D8574F' : '#A9825A', 2, [[sx, y - 4], [sx + 2, y - 100 + i * 4]]);
  }
}
function noteIn(g, x, y) {
  piece(g, '#4B3D3D', E(x, y + 16, 9, 7, -0.4), 0.3);
  piece(g, '#4B3D3D', C(x + 7, y + 14, x + 8, y - 16, 2.2), 0.2);
  piece(g, '#4B3D3D', C(x + 8, y - 16, x + 20, y - 8, 2.2), 0.2);
}

/**
 * o: { harp (the harpist's toy, folk.js musician), wood (woodland.js), leaves (leafpile.js), pileI (which pile hides a string),
 *      pileAt [x, z] (that pile), trees (the loose pines), ground(x, z), beech [x, z], all in the set's measure, and from
 *      set-bos.js the glade's own places: inGlade(x, z) (her side of the sleepy trees), gate [x, z] and across [dx, dz]
 *      (where the sleepy trees stand and the line they stand on), blues (the bluebells along the way out), hides (the five
 *      hiding places: pile, pine near, corner, log), spot and zus (where she and her sister stand by him), view [x, z]
 *      (the middle of the films' picture) }
 */
export function forestWake(S, o) {
  const { girl, sfx, root } = S,
    W = p => S.at(p),
    { harp, wood, leaves } = o,
    hf = harp.f;
  const STORY = !new URLSearchParams(location.search).has('set');
  const gear = S.gear;
  const asleepNow = () =>
    !gear.forestAwake && STORY && (S.quest.stage === 'dream' || S.quest.stage === 'zoek');
  const herIn = () => {
    const [ox, oz] = W([0, 0]);
    return o.inGlade(girl.x - ox, girl.z - oz);
  };

  /* the sleepy trees across the way out, a bell hanging shut from each, and solids between them (taken away as they go) */
  const [gx, gz] = o.gate,
    [nx, nz] = o.across;
  const trees = [-0.62, 0.02, 0.6].map((k, i) => {
    const D = SLEEPERS[i],
      x = gx + nx * k,
      // (the middle one a little further back, so the three stand as a little group, not a fence)
      z = gz + nz * k - (i === 1 ? 0.25 : 0),
      m = standCard(sleepyTree(D), 1.95 * D[2]);
    m.position.set(x, o.ground(x, z), z);
    m.userData.live = true;
    m.material.transparent = true;
    root.add(m);
    const b = S.figure('klokbloem' + i, BELL);
    [b.x, b.z] = W([x + 0.28 * D[3], z + 0.14]);
    b.floatY = b.y = 0.78 + i * 0.07;
    b.face = D[3];
    b.ring = 0;
    b.act = () => {
      b.tilt = Math.sin(b.ring * 9 + i) * 0.22 * b.ring;
    };
    const t = { m, b, x, z, i, gone: 0, going: -1, wob: 0, solid: S.solid({ x, z, r: 0.4 }) };
    S.tap(m, () => b.onTap(), 'boshek');
    return t;
  });
  // (and two more solids between them, so she cannot slip through: the way is 1.2 wide)
  const wall = [...trees.map(t => t.solid)];
  for (const k of [-0.3, 0.3]) wall.push(S.solid({ x: gx + nx * k, z: gz + nz * k, r: 0.36 }));
  const bells = trees.map(t => t.b);
  // the bluebells along the way out, from the sleepy trees up to the beech (always there: shut while the forest sleeps)
  const BLUES = o.blues;
  const blues = BLUES.map(([x, z], i) => {
    const b = S.figure('boshyacint' + i, BLUEBELL);
    [b.x, b.z] = W([x, z]);
    b.face = i % 2 ? -1 : 1;
    b.ring = 0;
    b.act = () => {
      b.tilt = Math.sin(b.ring * 8) * 0.15 * b.ring;
    };
    b.onTap = () => {
      if (b.frame !== 1) return;
      b.ring = 1;
      sfx.tune(['C5', 'A4', 'G4', 'E4', 'D4', 'C4'][i], 'musicbox', 0.4, 0.5);
    };
    return b;
  });

  /* ---------------- the three strings and where they hide ---------------- */
  const [px0, pz0] = o.pileAt,
    H = o.hides;
  // (the pine: the wood's own loose pine nearest its spot, on the glade's north-east rim)
  const pineT = o.trees.reduce((a, b) => (Math.hypot(b.x - H.pine[0], b.z - H.pine[1]) < Math.hypot(a.x - H.pine[0], a.z - H.pine[1]) ? b : a));
  const cap4 = wood.capAt(4) || H.toad;
  const spot = (x, z, alt) => (S.heightAt(...W([x, z])) === null ? alt : [x, z]);
  const HIDES = {
    1: { kind: 'pile', at: [px0 + 0.15, pz0 + 0.25] },
    2: { kind: 'pine', at: spot(pineT.x + 0.35, pineT.z + 0.6, H.pine), high: [pineT.x + 0.1, o.ground(pineT.x, pineT.z) + pineT.top * 0.72, pineT.z + 0.12] },
    3: { kind: 'corner', at: H.corner },
    4: { kind: 'toad', at: [cap4[0] + 0.4, cap4[1] + 0.4] },
    5: { kind: 'log', at: [H.log[0] + 0.55, H.log[1] + 0.3] }
  };
  // the first game ever on this phone hides them at 1, 3 and 5 (the pile by where she lands, the corner, the log: none
  // of them by the harpist); every later new game
  // takes the next three of the five (how many times the forest has woken here, in the browser; the pick is kept in the
  // save, so a game keeps its places)
  const COMBOS = [[1, 3, 5], [2, 4, 5], [1, 2, 4], [3, 4, 5], [1, 2, 3], [2, 3, 4], [1, 4, 5], [1, 2, 5]];
  const ROUNDS = 'eh-paper-bos-wakker';
  const rounds = () => {
    try {
      return +localStorage.getItem(ROUNDS) || 0;
    } catch (e) {
      return 0;
    }
  };
  const chosen = () => {
    if (gear.forestPick === undefined) gear.forestPick = rounds() % COMBOS.length;
    return COMBOS[gear.forestPick % COMBOS.length];
  };
  // the hollow log that holds one: a card of its own, so a finger finds it
  const [lx0, lz0] = H.log;
  const log5 = standCard(LOG, 0.46);
  log5.position.set(lx0, o.ground(lx0, lz0) + 0.01, lz0);
  log5.userData.live = true;
  root.add(log5);
  let logRoll = 0;

  // (what was found and given lives in the save, which is read after the island is built: so asked each time, and laid
  // out on the first frame, `arrange`)
  const given = () => gear.forestStrings || (gear.forestStrings = []),
    foundL = () => gear.forestFound || (gear.forestFound = []);
  const tied = () => given().length;
  const strings = [0, 1, 2].map(i => {
    const f = S.figure('harpsnaar' + i, SNAAR);
    f.fx = true; // (it comes out from under things with a little puff: not a pop the watchdog should count)
    f.g.visible = false;
    f.setFrame && f.setFrame(i);
    f.face = 1;
    return { f, i, place: 0, state: 'hidden', t: 0, from: null };
  });
  // the string with colour i belongs to the i-th chosen place
  const arrange = () => {
    const c = chosen();
    strings.forEach((s, i) => {
      s.place = c[i];
      s.state = given().includes(c[i]) ? 'given' : foundL().includes(c[i]) ? 'found' : 'hidden';
      s.f.g.visible = s.state === 'found';
      s.f.floatY = undefined;
      if (s.state === 'found') put(s, HIDES[s.place].at);
    });
  };
  const put = (s, [x, z]) => {
    [s.f.x, s.f.z] = W([x, z]);
    s.f.y = o.ground(x, z) + 0.02;
    s.f.floatY = s.f.y;
  };
  let held = null,
    lastFind = 0,
    heard = () => !!gear.forestHeard;
  // a found string comes out where she can see it, with a soft pluck of its own note and a puff of glitter
  const reveal = s => {
    if (s.state !== 'hidden' || !heard() || !asleep) return false;
    s.state = 'found';
    foundL().push(s.place);
    S.save();
    lastFind = 0;
    const h = HIDES[s.place];
    put(s, h.at);
    s.f.g.visible = true;
    if (h.kind === 'pine') {
      s.drop = { t: 0, from: h.high };
      [s.f.x, s.f.z] = W([h.high[0], h.high[2]]);
      s.f.floatY = s.f.y = h.high[1];
    } else s.f.hopV = 2.2;
    const [wx, wz] = W(h.at);
    S.confetti(wx, o.ground(...h.at) + 0.3, wz, ['#fff6d8', HARP_LOST[s.i][1], '#f2c65c'], 8, S.starGeo, 1.2);
    sfx.tune(STRING_NOTE[s.i], 'harp', 0.38, 0.7);
    return true;
  };
  const stringAt = place => strings.find(s => s.place === place);
  // the hiding places answer: the pile kicked, the pine shaken, the toadstool sung, the fern tapped, the corner walked into
  pineT.onShake = () => {
    const s = stringAt(2);
    if (s) reveal(s);
  };
  wood.onSing = i => {
    const s = stringAt(4);
    if (i === 4 && s) reveal(s);
  };
  S.tap(log5, () => {
    sfx.hop();
    log5.userData.wob = 1;
    const s = stringAt(5);
    // (it rolls over a little, and what was inside slides out of its open end; else it only rocks)
    if (s && reveal(s)) logRoll = 0.01;
  });
  // (the west pile: a tap walks her through it, as walking into it kicks it)
  const pileHit = new THREE.Mesh(new THREE.SphereGeometry(0.6, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
  pileHit.scale.set(1.1, 0.5, 0.8);
  pileHit.position.set(px0, o.ground(px0, pz0) + 0.1, pz0);
  pileHit.userData.live = true;
  root.add(pileHit);
  S.tap(pileHit, () => S.walkThen(...W([px0 + 0.1, pz0 + 0.1]), () => {}, 0.3));

  // picking one up, carrying it, putting it down
  const take = s => {
    if (s.state !== 'found') return;
    s.state = 'held';
    held = s;
    sfx.hop();
    S.hands.take(me, () => drop(s));
  };
  const drop = s => {
    if (held !== s) return;
    held = null;
    s.state = 'found';
    const [ox, oz] = W([0, 0]);
    put(s, [girl.x - ox + girl.face * 0.3, girl.z - oz + 0.1]);
    s.dropAt = [girl.x - ox + girl.face * 0.3, girl.z - oz + 0.1];
    if (girl.poseName === 'hold') girl.poseName = null;
  };
  strings.forEach(s => {
    s.f.onTap = () => {
      if (s.state !== 'found' || S.playing()) return;
      S.walkThen(s.f.x, s.f.z + 0.15, () => take(s), 0.5);
    };
  });
  const me = {};

  /* ---------------- the harpist ---------------- */
  // his drawing: strings missing while it sleeps (people2.js: frames 4-15), and a pose of his own in the films
  let pose = null,
    tune = null;
  const act0 = hf.act;
  hf.act = tick => {
    act0(tick);
    const p = pose !== null ? pose : hf.frame % 4,
      t = asleep ? tied() : 3;
    hf.setFrame(p + (t < 3 ? 4 * (t + 1) : 0));
  };
  const listenTap = hf.onTap;
  // (a string in her hands is given to him: she walks up to him and hands it over, paper.js offers)
  S.offer(
    to => {
      if (to !== hf || !held) return false;
      give();
      return 'snaar';
    },
    f => (held && (!f || f === hf) ? 'snaar' : null)
  );
  hf.onGift = k => k === 'snaar';
  hf.onTap = () => {
    if (!asleep) return listenTap();
    if (S.playing() || film) return;
    if (tied() >= 3) return startWaking();
    if (!heard()) return startProblem();
    // (he plays what he can, and the nearest string still hidden answers with its own note)
    brokenTune(1);
    const s = nearestHidden();
    if (s) setTimeout(() => glint(s, true), 1500);
  };
  const broken = () => {
    const t = tied();
    return ['C4 D4 E4', 'C4 D4 E4 C4 C4 D4 E4 C4', 'C4 D4 E4 C4 C4 D4 E4 C4 E4 F4 G4:2'][Math.min(2, t)];
  };
  let tuneT = 0,
    plucking = 0;
  const brokenTune = (vol = 1) => {
    if (tune && tune.stop) tune.stop();
    tune = sfx.tune(broken(), 'harp', 0.38, vol);
    plucking = tune.dur;
    // (and at the gap, a dull pluck of nothing)
    setTimeout(() => asleep && sfx.tune('G2:.4', 'guitar', 0.38, 0.7 * vol), tune.dur * 1000 + 150);
  };

  /* ---------------- films ---------------- */
  // where she stands by him: right of him, before his harp; her sister comes to her other side (set-bos.js)
  const SPOT = o.spot,
    ZUS = o.zus,
    [vx, vz] = o.view;
  let film = null;
  const still = (ax, az, span, rise, ly = 0.4, yaw = 0) => {
    const [x, z] = W([ax, az]);
    return { ax: x, az: z, fx: 0, fz: 0, fy: 1, lag: 1, span, tall: span * 0.75, rise, riseTall: rise + 0.12, ly, yaw, dof: 0.8, range: 2, min: 3 };
  };
  const filmToy = (shot, look, step, lets = null) => ({ cinema: true, rate: 0.9, shot, look: W(look), step, lets });
  const stand = () => {
    girl.walking = false;
    girl.view = 'side';
    girl.face = Math.sign(hf.x - girl.x) || 1;
  };
  const sad = bubbleOver(S, 'harpdroom', DREAM, 0, 1.05),
    blown = bubbleOver(S, 'harpwind', BLOWN, 0, 1.05);
  // his problem, without words (about 13 s): he nods, plays three notes and plucks air at the gap, looks at the sleepy trees
  // and dreams of them going up in sparkles to his song, then of the gust that blew his strings away, and holds his harp out to her
  const startProblem = () => {
    S.walkThen(
      ...W(SPOT),
      () => {
        if (film || S.playing()) return;
        let t = 0;
        const beats = [];
        const at = (s, fn) => beats.push([s, fn]);
        at(0.6, () => (hf.hopV = 1.4));
        at(1.6, () => brokenTune(1));
        at(5.0, () => {
          pose = 0;
          hf.face = -1;
          sad.show(3.4, hf);
        });
        at(8.8, () => blown.show(3.0, hf));
        at(12.2, () => {
          hf.face = 1;
          pose = 3;
          sfx.hum(0.8);
        });
        at(14.0, () => {
          pose = null;
          gear.forestHeard = true;
          lastFind = 0;
          S.save();
          end();
        });
        // (looking up a little: his thoughts go over his head)
        film = filmToy(still(vx, vz, 9, 0.3, 1.0), [vx, vz], dt => {
          stand();
          t += dt;
          while (beats.length && t >= beats[0][0]) beats.shift()[1]();
        });
        S.play(film);
      },
      0.6
    );
  };
  const end = () => {
    if (S.playing() === film) S.stopPlay();
    film = null;
  };
  // a string given: he ties it on, plucks it, and plays as much of the song as he now can (about 7 s); the wood stirs
  function give() {
    const s = held;
    if (!s) return;
    S.hands.free(me);
    held = null;
    if (girl.poseName === 'hold') girl.poseName = null;
    s.state = 'tying';
    s.t = 0;
    const [hx, hz] = [hf.x, hf.z],
      from = [s.f.x, s.f.y, s.f.z];
    let t = 0,
      done = false,
      played = null;
    const n = tied() + 1;
    const song = ['C4 D4 E4 C4 C4 D4 E4 C4', 'C4 D4 E4 C4 C4 D4 E4 C4 E4 F4 G4:2 E4 F4 G4:2'][n - 1];
    film = filmToy(still(vx, vz - 0.1, 6.8, 0.3, 0.6), [vx, vz - 0.1], dt => {
      stand();
      t += dt;
      const k = Math.min(1, t / 0.7);
      s.f.x = from[0] + (hx + 0.35 - from[0]) * k;
      s.f.z = from[2] + (hz + 0.05 - from[2]) * k;
      s.f.floatY = s.f.y = from[1] + (1.1 - from[1]) * k + Math.sin(k * Math.PI) * 0.5;
      if (k >= 1 && !done) {
        done = true;
        s.state = 'given';
        s.f.g.visible = false;
        given().push(s.place);
        gear.forestFound = foundL().filter(p => p !== s.place);
        S.save();
        hf.hopV = 1.2;
        S.confetti(hx, 1.2, hz, ['#fff6d8', HARP_LOST[s.i][1], '#f2c65c'], 10, S.starGeo, 1.6);
        sfx.tune(STRING_NOTE[s.i], 'harp', 0.38, 1);
        if (n === 3) {
          end();
          return startWaking();
        }
      }
      if (done && !played && t > 1.4) {
        played = sfx.tune(song, 'harp', 0.38, 1);
        plucking = played.dur;
        s.songAt = t;
      }
      if (s.songAt !== undefined) {
        const st = t - s.songAt;
        // after the first, the ring's toadstools hop one by one on the beat; after the second, the sleepy trees stir and
        // stretch, their bells swing, muffled, and they settle back to sleep
        if (n === 1) for (let i = 0; i < 5; i++) if (st > 0.38 * (i + 1) && st - dt <= 0.38 * (i + 1)) wood.hop(i);
        if (n === 2 && st > 3.4 && st - dt <= 3.4) {
          stretch = 1;
          trees.forEach(t => (t.wob = 0.8));
          bells.forEach(b => (b.ring = 0.6));
          sfx.tune('C3:.5 G2:.5', 'guitar', 0.38, 0.45);
        }
        if (st > played.dur + 0.6) {
          s.songAt = undefined;
          end();
        }
      }
      // (never longer than this, whatever the sound does: a film that waits for nothing holds her for ever)
      if (t > 14) {
        s.songAt = undefined;
        end();
      }
    });
    S.play(film);
  }
  // the waking (about 35 s with her taps). W0 the strung harp sparkles, her sister runs in to listen; W1 "Vader Jacob"
  // twice, the toadstools sing along; W2 "slaapt gij nog", paper notes drift to the sleepy trees and they stir; W3 "alle
  // klokken luiden": their bells open and wait for her; W4 her taps, bim bam bom: each tree she taps rings and goes up in
  // sparkles; with the last the bluebells open from there up to the beech, the camera goes along; W5 the last bim bam
  // bom, a look at the beech in the sun, and back to her. No cut anywhere
  let waking = null;
  function startWaking() {
    const w = { t: 0, phase: 0, taps: 0, wait: 0, glide: 0 };
    waking = w;
    const zus = come(S, me, W(o.from));
    if (zus) zus.onTap = () => {};
    sfx.tune('C4:.25 E4:.25 G4:.25 C5:.25 E5:.25 G5:.25 C6:1', 'harp', 0.3, 1);
    S.confetti(hf.x, 1.4, hf.z, ['#fff6d8', '#f2c65c', '#F4A6C4'], 16, S.starGeo, 2.2);
    const wide = still(vx, vz + 0.6, 11, 0.34, 0.6),
      at = (s, fn) => w.beats.push([s, fn]);
    w.beats = [];
    at(3, () => (tune = sfx.tune('C4 D4 E4 C4 C4 D4 E4 C4', 'harp', 0.42, 1)));
    for (let i = 0; i < 8; i++) at(3 + i * 0.42, () => wood.hop(i % 5, false));
    at(6.6, () => (tune = sfx.tune('C4 D4 E4 C4 C4 D4 E4 C4', 'harp', 0.42, 1)));
    for (let i = 0; i < 8; i++) at(6.6 + i * 0.42, () => wood.hop(i % 5, true));
    at(10.4, () => (tune = sfx.tune('E4 F4 G4:2 E4 F4 G4:2', 'harp', 0.42, 1)));
    for (let i = 0; i < 6; i++)
      at(10.4 + i * 0.5, () => {
        const k = i / 5,
          [hx0, hz0] = o.harpAt,
          [ax, az] = [hx0 + (gx - hx0) * k, hz0 + (gz + 0.2 - hz0) * k];
        const [wx, wz] = W([ax, az]);
        S.confetti(wx, 1.4 + Math.sin(k * 3) * 0.3, wz, ['#4B3D3D', '#fff6d8'], 3, S.starGeo, 0.6);
        trees.forEach(t => (t.wob = Math.max(t.wob, 0.6)));
        stretch = 0.5;
      });
    at(13.6, () => {
      w.phase = 3;
      bells.forEach(b => {
        b.setFrame(1);
        b.ring = 1;
      });
      sfx.tune('G4:.5 G4:.5 G4 F4 E4:2', 'harp', 0.42, 1);
    });
    film = filmToy(
      wide,
      [vx, vz + 0.6],
      dt => {
        stand();
        w.t += dt;
        while (w.beats.length && w.t >= w.beats[0][0]) w.beats.shift()[1]();
        if (zus && mine(S, me)) {
          if (run(zus, ...W(ZUS), dt)) {
            zus.walking = false;
            zus.face = Math.sign(hf.x - zus.x) || 1;
          }
        }
        if (w.phase === 3) {
          // waiting for her taps: the harp keeps the line going softly, and after a while the next bell sparkles
          w.wait += dt;
          if (w.wait > 6 && w.wait - dt <= 6) hintBell();
          if (w.wait > 12) {
            w.wait = 0;
            sfx.tune('G4:.5 G4:.5 G4 F4 E4:2', 'harp', 0.42, 0.5);
          }
        }
        if (w.phase === 4) {
          // through where the trees stood and up the way behind the opening bluebells, to the beech in the sun, then back
          w.glide += dt;
          const k = Math.min(1, w.glide / 6);
          const bi = Math.floor(k * 6.99);
          blues.forEach((b, i) => {
            if (i <= bi && b.frame !== 1) {
              b.setFrame(1);
              b.ring = 1;
              sfx.tune(['C5', 'A4', 'G4', 'E4', 'D4', 'C4'][i], 'musicbox', 0.4, 0.6);
              const [bx, bz] = BLUES[i];
              S.confetti(...[W([bx, bz])[0], 0.5, W([bx, bz])[1]], ['#8FA6E6', '#fff6d8'], 4, S.starGeo, 0.8);
            }
          });
          const path = [[gx, gz], ...BLUES, o.beech],
            u = Math.min(path.length - 1.001, k * (path.length - 1)),
            j = Math.floor(u),
            f = u - j,
            [lx, lz] = [path[j][0] + (path[j + 1][0] - path[j][0]) * f, path[j][1] + (path[j + 1][1] - path[j][1]) * f];
          if (w.glide < 9) {
            film.shot = still(lx, lz + 1.5, 10, 0.5, 0.5);
            film.look = W([lx, lz + 1.5]);
          } else {
            film.shot = wide;
            film.look = W([vx, vz + 0.6]);
          }
          if (w.glide > 8.2 && w.glide - dt <= 8.2) {
            sfx.tune('C4 G3 C4:2', 'harp', 0.5, 1);
            bells.forEach(b => (b.ring = 1));
            S.confetti(...[W(o.beech)[0], 3.2, W(o.beech)[1]], ['#fff6d8', '#f2c65c'], 14, S.starGeo, 2.6);
          }
          if (w.glide > 13) finish();
        }
      },
      ob => trees.some(t => ob === t.m) || bells.some(b => isIn(ob, b.g))
    );
    S.play(film);
  }
  const isIn = (ob, g) => {
    for (let p = ob; p; p = p.parent) if (p === g) return true;
    return false;
  };
  const hintBell = () => {
    const b = bells[Math.min(2, waking ? waking.taps : 0)];
    S.confetti(b.x, (b.y || 1) + 0.2, b.z, ['#fff6d8', '#f2c65c'], 6, S.starGeo, 0.9);
  };
  // her taps on the bells: bim, bam, bom, whichever bell she taps
  const BIMBAM = ['C4', 'G3', 'C4'];
  bells.forEach(b => {
    b.onTap = () => {
      b.ring = 1;
      if (!waking || waking.phase !== 3) {
        // (asleep: a bell nods with a muffled tok, and its tree shivers in its sleep)
        sfx.tune('A2:.3', 'guitar', 0.38, 0.5);
        const t = trees.find(q => q.b === b);
        if (t) t.wob = 0.7;
        return;
      }
      if (trees.every(q => q.going >= 0)) return;
      const w = waking;
      sfx.tune(BIMBAM[w.taps] + ':2', 'harp', 0.5, 1);
      sfx.tune(BIMBAM[w.taps], 'musicbox', 0.5, 0.6);
      w.taps++;
      w.wait = 0;
      S.confetti(b.x, (b.y || 1) + 0.1, b.z, ['#BBA6EA', '#fff6d8', '#f2c65c'], 8, S.starGeo, 1.4);
      // (the tree whose bell it is goes up in sparkles; a tap on one already going rings the next still standing)
      const t = trees[b === trees[0].b ? 0 : b === trees[1].b ? 1 : 2],
        go = t.going < 0 ? t : trees.find(q => q.going < 0);
      if (go) evaporate(go);
      if (w.taps === 3) {
        w.phase = 4;
        w.glide = 0;
      }
    };
  });
  // a sleepy tree going: it rises a little, swells, and fades into sparkles of its own blue (about 1.6 s)
  const evaporate = t => {
    t.going = 0;
    t.solid.move(t.x, t.z, 0);
    sfx.rustle();
    const [wx, wz] = W([t.x, t.z]);
    S.confetti(wx, 1.2, wz, [...SLEEPERS[t.i][0], '#fff6d8'], 14, S.starGeo, 1.8);
  };
  let stretch = 0;
  function finish() {
    try {
      localStorage.setItem(ROUNDS, String(rounds() + 1));
    } catch (e) {}
    gear.forestAwake = true;
    S.save();
    waking = null;
    end();
    if (mine(S, me)) home(S, me, 1);
    S.confetti(girl.x, 1.4, girl.z, ['#F4A6C4', '#fff6d8', '#f2c65c'], 12, S.heartGeo, 1.6);
    S.coins.reward('bos-wakker', hf.x, 1.6, hf.z);
  }

  /* ---------------- hints, now and then ---------------- */
  // (a string still to bring him: hidden, or found and lying about; where it is, in the set's measure)
  const lying = s => {
    const [ox, oz] = W([0, 0]);
    return s.state === 'hidden' ? HIDES[s.place].at : [s.f.x - ox, s.f.z - oz];
  };
  const nearestHidden = () => {
    const [ox, oz] = W([0, 0]);
    let best = null,
      bd = 1e9;
    for (const s of strings) {
      if (s.state !== 'hidden' && !(s.state === 'found' && !s.drop)) continue;
      const [x, z] = lying(s),
        d = Math.hypot(girl.x - ox - x, girl.z - oz - z);
      if (d < bd) {
        bd = d;
        best = s;
      }
    }
    return best && { s: best, d: bd };
  };
  const glint = (q, loud = false) => {
    const s = q.s || q,
      h = HIDES[s.place],
      at = lying(s),
      [x, y, z] = h.kind === 'pine' && s.state === 'hidden' ? h.high : [at[0], o.ground(...at) + 0.15, at[1]],
      [wx, wz] = W([x, z]);
    S.confetti(wx, y + 0.1, wz, ['#fff6d8', '#f2c65c'], 3, S.starGeo, 0.5);
    sfx.tune(STRING_NOTE[s.i], 'harp', 0.38, loud ? 0.5 : 0.22);
  };

  /* ---------------- every frame ---------------- */
  let asleep = true,
    passRings = 0,
    outFor = 0,
    laid = false,
    askAt = -9,
    giveAt = -9,
    clock = 0,
    nextGlint = 0,
    nextTune = 2,
    trail = 0,
    hinted25 = false;
  const wakeQuietly = () => {
    gear.forestAwake = true;
    S.save();
  };
  const show = on => {
    for (const s of wall) on ? s.move(s.x, s.z, s === wall[3] || s === wall[4] ? 0.36 : 0.4) : s.move(s.x, s.z, 0);
    trees.forEach(t => {
      t.m.visible = on;
      t.b.g.visible = on;
      if (!on) t.going = 9;
    });
    log5.visible = true;
    pileHit.visible = true;
  };
  me.step = ({ dt }) => {
    clock += dt;
    sad.step(dt);
    blown.step(dt);
    const was = asleep;
    // (a forest that should no longer sleep: a save loaded, the story moved on, she is somewhere past the edge)
    if (asleep && !waking) {
      if (!asleepNow()) asleep = false;
      else if (S.where() === 'bos' && !herIn() && !S.playing()) {
        // (outside the glade for a moment, not a frame: a step of the way-finding on the bridge's end is not her past it)
        outFor += dt;
        if (outFor > 0.6) {
          wakeQuietly();
          asleep = false;
        }
      } else outFor = 0;
    }
    if (was && !asleep) {
      show(false);
      blues.forEach(b => b.setFrame(1));
      strings.forEach(s => (s.f.g.visible = false));
      if (held) {
        S.hands.free(me);
        held = null;
      }
    }
    if (!laid) {
      laid = true;
      arrange();
      show(asleep);
      blues.forEach(b => b.setFrame(asleep ? 0 : 1));
    }
    if (stretch > 0) stretch = Math.max(0, stretch - dt * 0.7);
    // the sleepy trees: breathing slowly in their sleep, stirring, stretching to his song, and going up in sparkles
    for (const t of trees) {
      if (!t.m.visible) continue;
      t.wob = Math.max(0, t.wob - dt * 0.6);
      const breathe = 1 + Math.sin(clock * 1.3 + t.i * 2.1) * 0.012,
        up = Math.sin(stretch * Math.PI) * 0.06;
      let k = 0;
      if (t.going >= 0) {
        t.going += dt;
        k = Math.min(1, t.going / 1.6);
        // (sparkles rise off it as it goes)
        if (Math.floor(t.going * 6) !== Math.floor((t.going - dt) * 6) && k < 1) {
          const [wx, wz] = W([t.x, t.z]);
          S.confetti(wx, 0.8 + k * 1.6, wz, [SLEEPERS[t.i][0][1], '#fff6d8'], 3, S.starGeo, 0.7);
        }
        if (k >= 1) {
          t.going = 9;
          t.m.visible = false;
          t.b.fx = true;
          t.b.g.visible = false;
          continue;
        }
      }
      t.m.position.y = o.ground(t.x, t.z) + k * 0.6;
      t.m.scale.set(breathe * (1 + k * 0.25), breathe * (1 + up + k * 0.1), 1);
      t.m.material.opacity = 1 - k * k;
      t.m.material.depthWrite = k < 0.3;
      t.m.rotation.z = Math.sin(t.wob * 12) * 0.05 * t.wob;
      t.m.userData.turn(S, t.m);
      t.b.floatY = t.b.y = 0.78 + t.i * 0.07 + k * 0.6;
      t.b.g.scale.setScalar(Math.max(0.01, 1 - k));
      t.b.ring = Math.max(0, t.b.ring - dt * 0.8);
    }
    blues.forEach((b, i) => {
      b.ring = Math.max(0, b.ring - dt * 0.9);
      // (open, each rings softly as she walks by: once, until she has gone on a little way)
      const d = Math.hypot(girl.x - b.x, girl.z - b.z);
      if (b.frame === 1 && !waking && girl.walking && d < 0.7 && !b.rang) {
        b.rang = true;
        b.ring = 0.7;
        passRings++;
        sfx.tune(['C5', 'A4', 'G4', 'E4', 'D4', 'C4'][i], 'musicbox', 0.4, 0.3);
      }
      if (d > 1.6) b.rang = false;
    });
    // the log: rolled over a little way once tapped (and it stays so), rocking when tapped again
    if (logRoll > 0 && logRoll < 1) logRoll = Math.min(1, logRoll + dt * 1.4);
    const lw = (log5.userData.wob = Math.max(0, (log5.userData.wob || 0) - dt * 1.5));
    log5.position.x = lx0 + Math.sin(logRoll * Math.PI * 0.5) * 0.4;
    log5.position.y = o.ground(lx0, lz0) + 0.01 + Math.sin(logRoll * Math.PI) * 0.06;
    log5.rotation.z = Math.sin(lw * 16) * 0.06 * lw - Math.sin(logRoll * Math.PI) * 0.12;
    log5.userData.turn(S, log5);
    // a way that has opened: she may pass
    if (!asleep && wall[0].r) show(false);
    if (waking && waking.phase === 4 && wall.some(s => s.r)) for (const s of wall) s.move(s.x, s.z, 0);
    // the strings: one dropping out of the pine, one in her hands, found ones she walks over
    const [ox, oz] = W([0, 0]);
    for (const s of strings) {
      if (s.drop) {
        s.drop.t += dt;
        const k = Math.min(1, s.drop.t / 1.4),
          [hx2, hy, hz2] = s.drop.from,
          [tx, tz] = HIDES[s.place].at;
        [s.f.x, s.f.z] = W([hx2 + (tx - hx2) * k + Math.sin(k * 9) * 0.15 * (1 - k), hz2 + (tz - hz2) * k]);
        s.f.floatY = s.f.y = hy + (o.ground(tx, tz) + 0.02 - hy) * k;
        if (k >= 1) s.drop = null;
      }
      if (s.state === 'found' && !s.drop && !S.playing() && girl.walking) {
        if (Math.hypot(girl.x - s.f.x, girl.z - s.f.z) < 0.4 && !held) take(s);
      }
      if (s.state === 'held') {
        if (S.where() !== 'bos') {
          // (she took it off the island: it waits where she found it)
          S.hands.free(me);
          held = null;
          s.state = 'found';
          put(s, HIDES[s.place].at);
          continue;
        }
        const h = S.hand();
        s.f.x = h.x + girl.face * 0.1;
        s.f.z = h.z + 0.05;
        s.f.floatY = s.f.y = h.y - 0.1;
        if (!S.playing()) girl.poseName = 'hold';
        // (near him with it: she gives it)
        if (!S.playing() && !film && Math.hypot(girl.x - hf.x, girl.z - hf.z) < 1.35 && clock > giveAt + 2) {
          giveAt = clock;
          S.walkThen(...W(SPOT), () => held && !film && give(), 0.5);
        }
      }
    }
    if (!asleep || S.where() !== 'bos') return;
    // the corner: walked into, its string is seen (it lies there all along, caught on a twig)
    const c3 = stringAt(3);
    if (c3 && c3.state === 'hidden' && heard()) {
      const [x, z] = HIDES[3].at;
      if (Math.hypot(girl.x - ox - x, girl.z - oz - z) < 1.6) reveal(c3);
    }
    // the west pile kicked about: what was under it shows
    const c1 = stringAt(1);
    if (c1 && c1.state === 'hidden' && heard() && leaves.heap(o.pileI) < 0.6) reveal(c1);
    // his broken tune now and then, softly from the east, until she has heard him out
    if (!film && !S.playing()) {
      const d = Math.hypot(girl.x - hf.x, girl.z - hf.z);
      // (all three tied but not awake yet: the game was left during the waking. It plays again when she comes to him)
      if (tied() >= 3) {
        if (d < 3.2) startWaking();
        return;
      }
      if (!heard()) {
        nextTune -= dt;
        if (nextTune <= 0 && herIn()) {
          nextTune = 7.5;
          brokenTune(Math.max(0.15, Math.min(0.7, 1.6 / Math.max(1, d))));
        }
        // (coming near him: he looks up and the little film of his problem plays; once she has walked off it asks again)
        if (d < 3.2 && clock > askAt + 3) {
          askAt = clock;
          startProblem();
        }
      }
    }
    if (plucking > 0) {
      plucking -= dt;
      pose = plucking > 0 && !film ? (Math.floor(clock * 4) % 2) : pose;
      if (plucking <= 0 && !film) pose = null;
    }
    // the hints, never from afar: a glint when she is close; after a while he plucks and the nearest answers; after
    // longer, little stars drift from his harp towards it
    if (heard() && !film && !S.playing() && !held && strings.some(s => s.state === 'hidden' || s.state === 'found')) {
      lastFind += dt;
      const q = nearestHidden();
      nextGlint -= dt;
      if (q && q.d < 3 && nextGlint <= 0) {
        nextGlint = 2.4;
        glint(q);
      }
      if (q && lastFind > 25 && !hinted25) {
        hinted25 = true;
        brokenTune(0.6);
        setTimeout(() => glint(q, true), 1500);
      }
      if (q && lastFind > 50) {
        trail -= dt;
        if (trail <= 0) {
          trail = 8;
          const [x, z] = lying(q.s);
          for (let k = 1; k <= 5; k++)
            setTimeout(() => {
              const [h0, h1] = o.harpAt,
                [wx, wz] = W([h0 + (x - h0) * (k / 5), h1 + (z - h1) * (k / 5)]);
              S.confetti(wx, 1.3 - k * 0.15, wz, ['#fff6d8', '#f2c65c'], 2, S.starGeo, 0.4);
            }, k * 260);
        }
      }
    } else if (!heard()) lastFind = 0;
    if (lastFind < 1) hinted25 = false;
  };
  me.state = () => ({
    asleep,
    heard: heard(),
    tied: tied(),
    found: [...foundL()],
    places: strings.map(s => [s.place, s.state, +s.f.x.toFixed(2), +s.f.z.toFixed(2)]),
    hides: Object.fromEntries(Object.entries(HIDES).map(([k, h]) => [k, W(h.at).map(v => +v.toFixed(2))])),
    held: held ? held.i : null,
    waking: waking ? { phase: waking.phase, taps: waking.taps, t: +waking.t.toFixed(1) } : null,
    film: !!film,
    bells: bells.map(b => [+b.x.toFixed(2), +(b.y || 0).toFixed(2), +b.z.toFixed(2)]),
    spot: W(SPOT),
    pine: W([pineT.x, pineT.z]),
    log: W([lx0, lz0]),
    trees: trees.map(t => [...W([t.x, t.z]).map(v => +v.toFixed(2)), t.going >= 9 ? 'gone' : t.going >= 0 ? 'going' : 'asleep']),
    pile: W([px0, pz0]),
    inGlade: herIn(),
    passRings
  });
  me.wake = () => {
    // (for tests: the forest awake at once)
    gear.forestAwake = true;
    asleep = false;
    show(false);
  };
  return me;
}
