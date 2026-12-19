// The forest asleep, and the harpist who plays it awake (Oscar, 2026-12-18: "some sort of way to make forest open up with
// music harp player"; the plan with his answers: docs/islands/bos-harp-plan.md, and since 2026-12-19
// docs/islands/bos-rooms-plan.md). Where she comes into the forest over the village's bridge lies an open glade with the
// thick wood standing round it. Its one way on is shut by two young birches asleep, bowed over across it from either
// side, their crowns hanging to the grass like a curtain (Oscar: "if its sleeping trees. then the path should be blocked
// by the way they hang and then when the music plays they should get erect again not evaporate"). The harpist sits
// beside them with three strings missing from his harp. Coming near him plays a little film of his problem (he dreams of
// the birches standing to his song; a gust blew his strings away); she finds the three strings round the glade (in a
// leaf pile, up a pine, in the west corner, under a toadstool of the fairy ring, in a hollow log: three of those five,
// each twinkling now and then where it hides), brings each to him, and he ties it on and plays a little more of "Vader
// Jacob". With the third he plays it whole: the toadstools sing along, the birches wake, yawn, stretch and stand up
// either side of the way, the bluebells along it open one by one up to the old beech, and he hops over on his toadstool
// to the fairy ring, where from then on a tap on him and he plays and the forest's animals come and sit (Oscar: "after the
// quest the harp player should be seated in somewhere where we can intereact to make him play and animals will sit
// down"). From then on the whole forest is open (S.gear.forestAwake, saved; once per save: a new round does not close it).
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
/** A birch asleep across the way (Oscar, 2026-12-19, on the round blue trees that went up in sparkles: "if its sleeping
 *  trees. then the path should be blocked by the way they hang and then when the music plays they should get erect again
 *  not evaporate ... reconsider their design carefully"). Young birches bend: snow bows them over a path, their crowns
 *  hanging to the ground, and they spring up again. Two stand either side of the glade's way out, bowed towards each other
 *  in their sleep, their crowns a curtain of leaves across it; the music wakes them, they yawn, stretch and stand. Cut
 *  like the wood's pines: a white trunk with dark marks, a crown of small yellow-green leaves on hanging twigs.
 *  Frames: 0 and 1 asleep, bowed right over (breathing), 2 half up (a yawn), 3 stretching up, 4 standing. Faces right:
 *  it bends to the right; the world flips the one on the other side */
const BIRCH_BEND = [2.95, 2.8, 1.45, -0.08, 0];
const BIRCH_LEAF = ['#86a656', '#9fbf63', '#b9d27a'];
const BX = 220; // (its foot, in the middle of the card: a figure stands on its card's middle)
/** the trunk's middle line from its foot: [x, y, angle from upright, radius] at each step */
const birchLine = bend => {
  const pts = [],
    L = bend > 2 ? 236 : 250,
    n = 28;
  let x = BX,
    y = 332,
    a = 0;
  for (let i = 0; i <= n; i++) {
    const s = i / n;
    a = bend * Math.pow(s, bend > 2 ? 1.35 : 1.8);
    pts.push([x, y, a, 13 - 8 * s]);
    x += (Math.sin(a) * L) / n;
    y -= (Math.cos(a) * L) / n;
  }
  return pts;
};
// the crown's lumps along the trunk's top: [how far up it (0 foot, 1 top), how far to its side (+ its far side), radius, shade]
const BIRCH_LUMPS = [
  [0.56, -30, 24, 0], [0.62, 32, 26, 0], [0.7, -40, 28, 0], [0.76, 36, 30, 0], [0.84, -28, 30, 1], [0.88, 30, 28, 1],
  [0.96, -6, 32, 1], [1.04, 18, 24, 1], [0.8, 2, 22, 2], [0.94, -32, 16, 2], [1.08, -12, 16, 2]
];
const birchAt = (pts, s, side) => {
  const k = Math.min(pts.length - 1, s * (pts.length - 1)),
    i = Math.floor(Math.min(k, pts.length - 2)),
    f = k - i,
    [x0, y0, a0] = pts[i],
    [x1, y1] = pts[i + 1],
    over = Math.max(0, s - 1) * 240;
  const x = x0 + (x1 - x0) * f + Math.sin(a0) * over,
    y = y0 + (y1 - y0) * f - Math.cos(a0) * over;
  // (the side: square to the trunk; a bowed tree's far side is its underside)
  return [x + Math.cos(a0) * side, y + Math.sin(a0) * side];
};
export const BIRCH = {
  w: 440,
  h: 344,
  frames: 5,
  still: true,
  size: 2.9,
  thing: true,
  draw(g, f) {
    const bend = BIRCH_BEND[f],
      pts = birchLine(bend),
      up = f === 3 ? 1 : 0,
      bowed = bend > 2,
      lumps = BIRCH_LUMPS.map(([s, side, r, sh]) => [
        ...birchAt(pts, s + up * 0.08 + (bowed ? 0.04 : 0), side * (1 + up * 0.25)),
        r * (1 - up * 0.1),
        sh
      ]);
    // its hanging twigs: leafy tongues down from under the crown, behind it, each its own length; bowed over, they reach
    // the grass across the way, a curtain; standing, a fringe under the crown
    const tongue = (x, y, w, len, col, vein) => {
      piece(g, col, S_([[x - w / 2, y], [x + w / 2, y], [x + w * 0.36, y + len * 0.72], [x + 2, y + len], [x - w * 0.36, y + len * 0.72]]), 0.45);
      ink(g, vein, C(x, y + 6, x + 1, y + len * 0.8, 1.6, 1));
    };
    {
      const xs = lumps.map(([x, , r]) => [x - r * 0.75, x + r * 0.75]).flat(),
        x0 = Math.min(...xs) + 6,
        x1 = Math.max(...xs) - 6,
        n = Math.max(4, Math.round((x1 - x0) / 15));
      for (let i = 0; i <= n; i++) {
        const x = x0 + ((x1 - x0) * i) / n,
          // (where the crown is above this twig: it hangs from the lowest lump over it)
          over = lumps.filter(([lx, , r]) => Math.abs(lx - x) < r * 0.8),
          y = over.length ? Math.max(...over.map(([, ly, r]) => ly + r * 0.35)) : lumps[0][1],
          jag = [0, 16, 6, 24, 10, 2, 20][i % 7],
          len = bowed ? Math.max(30, 324 - y - jag) : bend > 0.6 ? 60 + jag * 1.6 : (up ? 20 : 34) + jag;
        tongue(x, y - 4, 26, len, BIRCH_LEAF[i % 2], BIRCH_LEAF[2 - (i % 2)]);
      }
    }
    // the trunk: white, a little shade down its underside, and the dark marks of a birch across it
    const segs = [];
    for (let i = 0; i < pts.length - 1; i++) segs.push(C(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], pts[i][3], pts[i + 1][3]));
    piece(g, '#F4ECDC', U(...segs), 0.7);
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0, a0, r0] = pts[i],
        [x1, y1, , r1] = pts[i + 1],
        c = Math.cos(a0) * 0.55,
        s2 = Math.sin(a0) * 0.55;
      ink(g, '#E2D6C1', C(x0 + c * r0, y0 + s2 * r0, x1 + c * r1, y1 + s2 * r1, r0 * 0.5, r1 * 0.5));
    }
    for (let i = 2; i < pts.length - 6; i += 3) {
      const [x, y, a, r] = pts[i],
        side = i % 2 ? 1 : -1,
        L = r * (0.5 + ((i * 7) % 5) * 0.12);
      ink(g, '#4B3D3D', C(x + Math.cos(a) * side * r, y + Math.sin(a) * side * r, x + Math.cos(a) * side * (r - L), y + Math.sin(a) * side * (r - L) + 1, 2.2, 1.4));
    }
    // a twig or two off the trunk below the crown, and the crown, cut in three greens, the shade first, the light on top
    for (const [s, side] of [[0.5, 1], [0.62, -1]]) {
      const [x, y] = birchAt(pts, s, 0),
        [ex, ey] = birchAt(pts, s + 0.12 + up * 0.1, side * 30);
      piece(g, '#E9DFCB', C(x, y, ex, ey, 3, 2), 0.4);
    }
    for (let shade = 0; shade < 3; shade++) {
      const mine = lumps.filter(q => q[3] === shade);
      if (mine.length) piece(g, BIRCH_LEAF[shade], U(...mine.map(([x, y, r]) => E(x, y, r, r * 0.8 * (1 + up * 0.15)))), shade === 2 ? 0.4 : 0.8);
    }
    // (its foot in the moss)
    ink(g, '#7FA676', E(BX, 332, 26, 5));
  }
};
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
/** the harpist's dream in his thought bubble: his harp whole, notes flying, and a birch that was bowed standing up */
const DREAM = {
  w: 220,
  h: 170,
  draw(g) {
    harpIn(g, 46, 150, 6);
    for (const [x, y] of [[86, 54], [104, 30], [118, 62]]) noteIn(g, x, y);
    // (the birch: a white trunk standing, a green crown, and the bow it was in, faint)
    piece(g, 'rgba(244,236,220,.5)', C(150, 160, 186, 120, 4, 3), 0.2);
    piece(g, '#F4ECDC', C(176, 162, 178, 70, 5, 3.5), 0.4);
    for (const y of [140, 118, 96]) ink(g, '#4B3D3D', C(173, y, 177, y, 1.6, 1.6));
    piece(g, '#9fbf63', U(E(178, 62, 26, 22), E(164, 78, 16, 14), E(192, 78, 16, 14)), 0.6);
    ink(g, '#b9d27a', E(184, 56, 10, 8));
    for (const [x, y, r] of [[148, 40, 3.5], [206, 34, 3], [200, 104, 3.5], [140, 96, 3]]) piece(g, '#f2c65c', E(x, y, r, r), 0.2);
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

  /* the two sleepy birches either side of the way out, bowed across it, and solids across it while they sleep */
  const [gx, gz] = o.gate,
    [nx, nz] = o.across;
  const trees = [-1, 1].map((k, i) => {
    // (one a little further back than the other, so their crowns lie one over the other and not side by side)
    const x = gx + nx * 0.95 * k - (i ? 0 : 0.0),
      z = gz + nz * 0.95 * k - (i ? 0.22 : 0),
      f = S.figure('slaapberk' + i, BIRCH);
    [f.x, f.z] = W([x, z]);
    f.y = o.ground(x, z);
    f.turns = 0.85;
    const t = { f, x, z, i, state: 'asleep', wob: 0, pose: 0, solid: S.solid({ x, z, r: 0.28 }) };
    f.onTap = () => tapTree(t);
    f.act = () => {
      f.setFrame(t.pose);
      f.tilt = Math.sin(t.wob * 14) * 0.035 * t.wob;
    };
    return t;
  });
  // (their crowns meet over the way: one drawing against the other, meant)
  trees[1].f.with = trees[0].f;
  // each bows towards the other: the one on the picture's left to the right (its drawing faces right), the other mirrored
  const sideways = () => {
    const [qx, qz] = S.camAt(),
      [a, b] = trees,
      l = Math.hypot(a.f.x - qx, a.f.z - qz) || 1,
      rx = -(a.f.z - qz) / l,
      rz = (a.f.x - qx) / l,
      aLeft = (a.f.x - b.f.x) * rx + (a.f.z - b.f.z) * rz < 0;
    a.f.face = aLeft ? 1 : -1;
    b.f.face = -a.f.face;
  };
  // (asleep, solids across the way between them, so she cannot slip through: the way is 1.2 wide; and on past their
  // trunks, where the glade's lawn reaches round the outside of one)
  const wall = [-1.9, -1.55, -1.25, -0.5, -0.17, 0.17, 0.5, 1.25, 1.55, 1.9].map(k =>
    S.solid({ x: gx + nx * k, z: gz + nz * k, r: 0.3, home: [gx + nx * k, gz + nz * k] })
  );
  // (a solid nothing wide still keeps her a hand's width off: taken away, they go right off the island)
  const shut = on => {
    for (const q of wall) on ? q.move(...q.home, 0.3) : q.move(q.home[0] + 500, q.home[1], 0);
    // (and the wood round the rooms and ways: shut while they sleep, open to walk into once they stand)
    for (const f of o.woods || []) f.off = on;
  };
  const tapTree = t => {
    t.wob = 1;
    if (t.state === 'asleep') {
      // (a tap on one asleep: it shivers in its sleep and snores on, a low soft note)
      sfx.tune('A2:.6', 'guitar', 0.38, 0.45);
      sfx.rustle();
    } else sfx.rustle();
  };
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
  // his problem, without words (about 13 s): he nods, plays three notes and plucks air at the gap, looks at the birches
  // and dreams of them standing up to his song, then of the gust that blew his strings away, and holds his harp out to her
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
        // after the first, the ring's toadstools hop one by one on the beat; after the second, the sleeping birches stir,
        // and settle back to sleep
        if (n === 1) for (let i = 0; i < 5; i++) if (st > 0.38 * (i + 1) && st - dt <= 0.38 * (i + 1)) wood.hop(i);
        if (n === 2 && st > 3.4 && st - dt <= 3.4) {
          stretch = 1;
          trees.forEach(t => (t.wob = 0.8));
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
  // the waking (about 30 s, no cut anywhere). W0 the strung harp sparkles, her sister runs in to listen; W1 "Vader Jacob"
  // twice, the toadstools sing along; W2 "slaapt gij nog", paper notes drift to the sleeping birches and they stir in
  // their sleep; W3 "alle klokken luiden": they wake, yawn, stretch and stand up straight either side of the way, their
  // leaves shaking out; W4 the bluebells along the way open one by one up to the beech, the camera going along, while the
  // harpist hops over to his toadstool by the fairy ring; W5 bim bam bom, a look at the beech in the sun, and back to the
  // glade, the way open and him in his new place (Oscar: "after the quest the harp player should be seated in somewhere
  // where we can intereact to make him play and animals will sit down")
  let waking = null;
  function startWaking() {
    const w = { t: 0, phase: 0, glide: 0 };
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
    // "alle klokken luiden": they wake, one a beat after the other
    at(13.6, () => {
      w.phase = 3;
      sfx.tune('G4:.5 G4:.5 G4 F4 E4:2', 'harp', 0.42, 1);
    });
    trees.forEach((t, i) => {
      const t0 = 13.8 + i * 0.6;
      at(t0, () => {
        t.state = 'waking';
        t.pose = 2;
        t.wob = 0.5;
        sfx.tune('E3:.6 A3:1', 'guitar', 0.38, 0.4);
      });
      at(t0 + 1.0, () => {
        t.pose = 3;
        t.wob = 1;
        sfx.rustle();
        const [wx, wz] = W([t.x, t.z]);
        S.confetti(wx, 2.2, wz, ['#9fbf63', '#b9d27a', '#86a656'], 10, undefined, 1.4);
      });
      at(t0 + 2.2, () => {
        t.pose = 4;
        t.state = 'awake';
      });
    });
    at(16.4, () => {
      shut(false);
      sfx.tune('C4:.6 G3:.6 C4:1.4', 'harp', 0.5, 1);
      sfx.tune('C4', 'musicbox', 0.5, 0.6);
    });
    at(17.4, () => {
      w.phase = 4;
      w.glide = 0;
      hopOver();
    });
    w.beats.sort((a, b) => a[0] - b[0]);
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
        if (w.phase === 4) {
          // up the way between the birches, behind the opening bluebells, to the beech in the sun, then back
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
          // (from the first bluebell past the birches: from the gate itself the camera stood among their crowns)
          const path = [...BLUES, o.beech],
            u = Math.min(path.length - 1.001, k * (path.length - 1)),
            j = Math.floor(u),
            f = u - j,
            [lx, lz] = [path[j][0] + (path[j + 1][0] - path[j][0]) * f, path[j][1] + (path[j + 1][1] - path[j][1]) * f];
          if (w.glide < 9) {
            // (from high up, looking down onto the way: from lower the pines either side hid the bluebells)
            film.shot = still(lx, lz + 0.5, 8, 1.05, 0.3);
            film.look = W([lx, lz + 0.5]);
          } else {
            film.shot = wide;
            film.look = W([vx, vz + 0.6]);
          }
          if (w.glide > 8.2 && w.glide - dt <= 8.2) {
            sfx.tune('C4 G3 C4:2', 'harp', 0.5, 1);
            S.confetti(...[W(o.beech)[0], 3.2, W(o.beech)[1]], ['#fff6d8', '#f2c65c'], 14, S.starGeo, 2.6);
          }
          if (w.glide > 13) finish();
        }
      },
      ob => trees.some(t => isIn(ob, t.f.g))
    );
    S.play(film);
  }
  const isIn = (ob, g) => {
    for (let p = ob; p; p = p.parent) if (p === g) return true;
    return false;
  };
  // the harpist goes to his own place when the wood is awake: hop by hop on his toadstool, his harp in his arms, from
  // beside the birches to the fairy ring (about 4 s); there a tap on him and he plays, she sits, the animals come
  let hop = null;
  const seatAt = p => {
    [hf.x, hf.z] = W(p);
    o.harpSolid.move(...p, 0.5);
  };
  function hopOver() {
    const [x0, z0] = o.harpAt,
      [x1, z1] = o.concert,
      n = Math.max(3, Math.round(Math.hypot(x1 - x0, z1 - z0) / 0.55));
    hop = { t: 0, n, from: [x0, z0], to: [x1, z1] };
    o.harpSolid.move(x0, z0, 0);
  }
  const settle = () => {
    hop = null;
    seatAt(o.concert);
    hf.face = o.concertFace;
    o.harpO.rim = o.concertRim;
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
  let glintI = 0;
  const glint = (q, loud = false, heard = true) => {
    const s = q.s || q,
      h = HIDES[s.place],
      at = lying(s),
      [x, y, z] = h.kind === 'pine' && s.state === 'hidden' ? h.high : [at[0], o.ground(...at) + 0.15, at[1]],
      [wx, wz] = W([x, z]);
    S.confetti(wx, y + 0.1, wz, ['#fff6d8', '#f2c65c'], 4, S.starGeo, 0.6);
    if (heard) sfx.tune(STRING_NOTE[s.i], 'harp', 0.38, loud ? 0.5 : 0.22);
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
  // asleep: the birches bowed across the way and the solids between them, the harpist beside them; awake: the birches
  // standing either side of it, and the harpist on his toadstool by the fairy ring
  const show = on => {
    shut(on);
    trees.forEach(t => {
      t.state = on ? 'asleep' : 'awake';
      t.pose = on ? 0 : 4;
    });
    if (on) {
      seatAt(o.harpAt);
      hf.face = o.harpFace;
    } else settle();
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
    // the birches: breathing slowly in their sleep (a held pose, then the other), shivering when tapped
    sideways();
    for (const t of trees) {
      t.wob = Math.max(0, t.wob - dt * 0.8);
      if (t.state === 'asleep') t.pose = Math.floor((clock + t.i * 1.3) / 1.7) % 2;
      t.f.y = o.ground(t.x, t.z);
    }
    // the harpist hopping over to his toadstool by the fairy ring
    if (hop) {
      hop.t += dt;
      const each = 0.42,
        k = Math.min(1, hop.t / (each * hop.n)),
        [x0, z0] = hop.from,
        [x1, z1] = hop.to;
      [hf.x, hf.z] = W([x0 + (x1 - x0) * k, z0 + (z1 - z0) * k]);
      hf.face = Math.sign(x1 - x0) || 1;
      if (Math.floor(hop.t / each) !== Math.floor((hop.t - dt) / each) && k < 1) {
        hf.hopV = 2.2;
        sfx.hop();
      }
      if (k >= 1) settle();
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
    if (!asleep && !waking && wall[0].r) show(false);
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
      // (each place still holding a string twinkles in turn, wherever she is in the glade, so there is always somewhere to
      // go and look: Oscar found the quest confusing; only near it is the twinkle heard)
      if (nextGlint <= 0) {
        const left = strings.filter(s => s.state === 'hidden' || (s.state === 'found' && !s.drop));
        if (left.length) {
          const s = left[glintI++ % left.length],
            [x, z] = lying(s),
            [ox2, oz2] = W([0, 0]);
          nextGlint = 3.2 / left.length + 0.8;
          glint(s, false, Math.hypot(girl.x - ox2 - x, girl.z - oz2 - z) < 3);
        }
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
    spot: W(SPOT),
    pine: W([pineT.x, pineT.z]),
    log: W([lx0, lz0]),
    trees: trees.map(t => [...W([t.x, t.z]).map(v => +v.toFixed(2)), t.state, t.pose]),
    wall: wall.some(q => q.r),
    harpist: [+hf.x.toFixed(2), +hf.z.toFixed(2)],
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
