// The meadow: one long island east of the village, over the bridge the pumpkin shuts, walked from west to east (since
// 2026-12-20, docs/islands/wei-v2-plan.md; Oscar: "the meadow starts of with the corn field and then we get to a small open
// patch with a fence and the mama [ewe] ... then we get to the farmland ... further east the island narrows and we have to
// go through some valley and then we can climb and get up the mountain"):
//   the corn         where the village's bridge lands: tall maize to walk through, bending as she goes.
//                    The first time the lamb is lost in it (corn.js)
//   the ewe's patch  where the island narrows: a little hollow of wild grass and dandelion clocks. Along its east side the
//                    land rises in a bank with a hedge on top, shore to shore, and a field gate in it. The first time the
//                    lamb's mother calls at the gate; bring her the lamb and she butts it open (corn.js ewePath)
//   the farm         on rolling ground (one smooth height map, no terraces): the farmhouse on its shelf at the back (a tap
//                    and she makes a cake at its door, bakeui.js), the sheep's pasture, the
//                    cows' paddock, a hay heap with rabbits round it, the trampoline and the tumble bar. The beach's bridge leaves its south
//                    shore, the jetty a little cove in the south-east
//   the gorge        east of the farm the mountains rise from shore to shore, and one narrow gorge runs through them, a
//                    stream on its floor: she crosses it on fourteen stepping stones that each sing a note (in order they
//                    play a tune). At its end water pours off a rock arch across it: she walks through the curtain (it is
//                    drawn aside for her). Its stream runs from a spring on the ridge to a cove by the farm
//                    (docs/islands/wei-east-plan.md)
//   the basin        out of the curtain the camera looks up at the tall mountain. At its foot a meadow: the sleeping giant,
//                    a tarn with the otter, the goat up on the first ledge, the painter on the second
//   the mountain     four tiers, a climbing wall up each, a rope bridge over a chasm and two rock pillars to hop across on
//                    the way; the nest on the top, and a zipline from there all the way down to the meadow
// Shapes are cut by hand; real ground, real trees and flowers; nothing here is a grey stand-in.
import { shut } from './shut.js';
import { wanderer } from './candy.js';
import { piece as cutPiece, E as cutE } from './cut.js';
import { CARDS3 } from './cards3.js';
import { ANIMALS } from './animals.js';
import { ANIMALS2 } from './animals2.js';
import { fieldFolk, TURNIP_AT, ACRE, FURROW } from './fieldfolk.js';
import { ploughed } from './turnipfield.js';
import { cornProp } from './cornprop.js';
import { trampoline } from './trampoline.js';
import { strawJump } from './strawjump.js';
import { tumbleBar } from './tumblebar.js';
import {
  THREE,
  rng,
  paper,
  slab,
  card,
  blob,
  ribbon,
  circlePts,
  inPoly,
  edgeDist,
  edgeMat,
  whiteEdge,
  facet,
  grassMap,
  grassBump,
  clamp
} from './kit.js';
import { jetty } from './jetty.js';
import { cottage, meadow, bouquet, lantern, GROUND } from './props.js';
import { cardField } from './cardfield.js';
import { LAVENDER, POPPY, WHEAT, DANDELION } from './flowercards.js';
import { fluff, movers, prints } from './walkfx.js';
import { bunnyHill, hillRise, HILL } from './bunnyhill.js';
import { leafPiles } from './leafpile.js';
import { CORN, fieldGate, lostLamb, ewePath } from './corn.js';
import { brush, pail, together } from './carebits.js';
import { cobs, bottle, milkTable, bale, rollable, BALE_END, cornHens, cornBunny } from './farmbits.js';
import { balloon } from './toys.js';
import { butterfly, pig } from './critters.js';
import { baker, painter, musician, gardener } from './folk.js';
import { yardFeast } from './yardfeast.js';
import { fluteWalk } from './fluitwalk.js';
import { playSolo } from './music.js';
import { catapult } from './catapult.js';
import { shed, SHED_HALF } from './shed.js';
import { sprinkler } from './sprinkler.js';
import { bedtime } from './bedtime.js';
import { donkey } from './donkey.js';
import { foal } from './foal.js';
import { penGames } from './pengames.js';
import { shedNight } from './shednight.js';
import { barn, yardFence } from './farmstead.js';
import { henHouse } from './henhouse.js';
import { well, farm, scarecrow } from './farm.js';
import { THINGS } from './things.js';
import { soupPot } from './soup.js';
import { bakeryGame } from './bakeui.js';
import { dressBakery } from './housedress.js';
import { meadowShop } from './meadowshop.js';
import { wildGrass, byEdge, SHOPLAWN } from './wildgrass.js';
import { PEOPLE2, PROPS2 } from './people2.js';
import { sheep, lamb, otter } from './critters2.js';
import { keeps } from './gifts.js';
import { nest } from './hatch.js';
import { summit } from './mountain.js';
import { climbWall } from './climbwall.js';
import { befriend } from './companion.js';
import { weiLand, shoreThrough, inset, BACK } from './lands.js';
import { giant, ZED } from './giant.js';
import { lick, learnToMoo, mudRoll, wildLap, layEgg, dustBath, climb, proud } from './farm-jokes.js';
import { MUDPIG, RUNPIG, YARDHEN } from './farmcards.js';
import { hopWay, curtain, waterPaper } from './gorge.js';
import { eastCam } from './eastcam.js';
import { flowerCave } from './flowercave.js';
import { drawCave } from './drawcave.js';
import { ropeBridge, crags, needles, waterSlide } from './peak.js';
import { tarnDress } from './tarn.js';
import { monkeys } from './monkeys.js';
import { ALPENROSE, GENTIAN, turf, strata, rockGarden } from './alpine.js';

/** loose hay to walk through: a straw, and its papers (leafpile.js). The cow's in the pasture, and what the girls jump into on the play lawn */
const HAYSTRAW = {
  shape: [
    [-0.1, -0.011],
    [0.09, -0.012],
    [0.105, 0],
    [0.09, 0.012],
    [-0.1, 0.011]
  ],
  cols: ['#e8cf7a', '#d9b95e', '#f0dc94', '#c9a44e']
};
const H_SAND = -0.32,
  H_GRASS = 0,
  // the outfit shop (meadowshop.js), and how far its front is turned from the south to the east
  SHOP = [48.55, 8.47],
  SHOP_TURN = 0.8,
  H_T1 = 3.2,
  H_T2 = 6.4,
  H_T3 = 9.4,
  H_TOPM = 12.2; // (the mountain's tiers. Its top was 8.2 until 2026-12-22, Oscar: "when we exit the narrow passage, we can
// look up and we see the very tall mountain")
const COL = {
  path: '#e6e1d6',
  rock: '#bdb6c9',
  rock2: '#cbc5d6',
  water: '#7fbcc0',
  foam: '#f6efe2',
  fall: '#bfe3ea',
  stone: '#d9d2c4'
};
const ss = v => {
  const t = Math.max(0, Math.min(1, v));
  return t * t * (3 - 2 * t);
};
/** a soft round rise: 1 in its middle, 0 from (rx, rz) out */
const bump = (x, z, cx, cz, rx, rz) => {
  const d = Math.hypot((x - cx) / rx, (z - cz) / rz);
  return d >= 1 ? 0 : 0.5 + 0.5 * Math.cos(Math.PI * d);
};

export default {
  name: 'wei',
  build(S) {
    const root = S.root,
      P = c => paper(COL[c] || c),
      { girl, sfx } = S;
    const rect = (x0, z0, x1, z1) => [
      [x0, z0],
      [x1, z0],
      [x1, z1],
      [x0, z1]
    ];
    const [OX, OZ] = S.at([0, 0]);
    const { SAND: SAND0, GRASS: GRASS0, bridge: W } = weiLand();
    // where a bridge or the jetty comes in, a notch is cut out of the island's edge, as wide as its planks and a step deep, and
    // the planks run on into it at their own height (Oscar: "wouldnt it be nicer if the wood extends a bit into the island
    // instead ... if necessary, cut out some part from the land"). The bridges' and the jetty's decks already reach that far
    // in under the grass; the way begins at the notch's inner end. [a point on land, out along (ux, uz), half its width]
    const NOTCHES = [
      { c: [W[0] + 0.3, W[1]], u: [-1, 0], half: 0.7, wood: '#b4afa4', path: 0.9 }, // the village's bridge (set-dorp.js)
      { c: [19.5, 10.8], u: [0, 1], half: 0.7, wood: '#c9a878', path: 0.8 }, // the beach's bridge (set-strand.js), from the farm's south shore
      { c: [6.3, 3.6], u: [0, 1], half: 0.66, wood: '#c9a878', path: 0.6 } // the jetty (jetty.js, below), in the farm's south-east cove
    ];
    // where the line c + n s + u t leaves the polygon outward: [t, edge, point], or null
    const leave = (P, c, u, n, sv) => {
      let best = null;
      for (let i = 0; i < P.length; i++) {
        const [ax, az] = P[i],
          [bx, bz] = P[(i + 1) % P.length],
          ox = c[0] + n[0] * sv,
          oz = c[1] + n[1] * sv,
          ex = bx - ax,
          ez = bz - az,
          den = u[0] * ez - u[1] * ex;
        if (Math.abs(den) < 1e-9) continue;
        const t = ((ax - ox) * ez - (az - oz) * ex) / den,
          q = ((ax - ox) * u[1] - (az - oz) * u[0]) / den;
        if (q < 0 || q > 1 || t < 0) continue;
        if (!best || t > best.t) best = { t, i, q, pt: [ox + u[0] * t, oz + u[1] * t] };
      }
      return best;
    };
    const notch = (P, N) => {
      const l = Math.hypot(...N.u),
        u = [N.u[0] / l, N.u[1] / l],
        n = [-u[1], u[0]],
        A = leave(P, N.c, u, n, -N.half),
        B = leave(P, N.c, u, n, N.half);
      if (!A || !B) return P;
      const tIn = N.tIn,
        inner = (sv, t) => [N.c[0] + n[0] * sv + u[0] * t, N.c[1] + n[1] * sv + u[1] * t];
      A.inner = inner(-N.half, tIn);
      B.inner = inner(N.half, tIn);
      const L = P.length,
        fwd = (B.i - A.i + L) % L,
        back = (A.i - B.i + L) % L;
      let [f, g] = fwd < back || (fwd === 0 && A.q < B.q) ? [A, B] : [B, A];
      if (f.i === g.i && f.q > g.q) [f, g] = [g, f];
      const out = [f.pt, f.inner, g.inner, g.pt],
        m = f.i === g.i ? L : (f.i - g.i + L) % L;
      for (let k = 0; k < m; k++) out.push(P[(g.i + 1 + k) % L]);
      return out;
    };
    for (const N of NOTCHES) {
      const l = Math.hypot(...N.u),
        u = [N.u[0] / l, N.u[1] / l],
        n = [-u[1], u[0]],
        ts = [-N.half, N.half].map(sv => leave(SAND0, N.c, u, n, sv).t);
      N.tIn = Math.min(...ts) - 1.0; // (one step deep, from the shore's nearer side)
      N.end = [N.c[0] + u[0] * (N.tIn - 0.02), N.c[1] + u[1] * (N.tIn - 0.02)];
    }
    const SAND = NOTCHES.reduce(notch, SAND0),
      GRASS = NOTCHES.reduce(notch, GRASS0);
    // in each notch a little stair of two wooden treads, up from the planks to the grass (Oscar: "when you cut a notch it
    // should then be like a little staircase"): the planks lie at -0.12, the treads at -0.06 and at the grass
    for (const N of NOTCHES) {
      const l = Math.hypot(...N.u),
        u = [N.u[0] / l, N.u[1] / l],
        n = [-u[1], u[0]],
        w = N.half - 0.03,
        at = (t, sv) => [N.c[0] + u[0] * t + n[0] * sv, N.c[1] + u[1] * t + n[1] * sv];
      [
        [N.tIn - 0.05, N.tIn + 0.3, H_GRASS],
        [N.tIn + 0.3, N.tIn + 0.6, H_GRASS - 0.06]
      ].forEach(([t0, t1, h]) => {
        const pts = [at(t0, -w), at(t1, -w), at(t1, w), at(t0, w)];
        root.add(slab(pts, h, h + 0.6, P(N.wood), edgeMat)); // (of the bridge's own wood, Oscar: "make it the same color as the wooden planks from the bridge")
        S.floor(h, pts).tread = 'wood';
      });
    }

    /* ---------------- the land: the corn's flat lobe, the farm's rolling ground, the valley's rocks ---------------- */
    // the meadow's own look (Oscar: the islands felt alike): warm late-summer grass
    const MEADOW = paper('#bcc56e', { map: grassMap, bump: grassBump });
    // The hedge along the top of the bank between the ewe's patch and the farm, from the north shore to the south shore,
    // bending with the rise (Oscar, 2026-12-20, of the fence that was here: "same with the fence running north-south ...
    // feels very unnatural"). [x, z] from north to south; the gate where the track goes up
    const HEDGE = [
      [9.75, -6.95],
      [8.9, -3.3],
      [8.4, 0.3],
      [8.7, 3.4],
      [9.3, 6.3]
    ];
    const GATE = [8.4, 0.3],
      GATE_HALF = 0.92;
    const hedgeX = z => {
      // (north of the hedge the farm's level ground runs on west, onto the new land)
      if (z <= HEDGE[0][1]) return HEDGE[0][0] - 6 * ss((HEDGE[0][1] - z) / 2.5);
      for (let i = 1; i < HEDGE.length; i++)
        if (z <= HEDGE[i][1]) {
          const [ax, az] = HEDGE[i - 1],
            [bx, bz] = HEDGE[i],
            k = ss((z - az) / (bz - az));
          return ax + (bx - ax) * k;
        }
      return HEDGE[HEDGE.length - 1][0];
    };
    /* ---------------- the gorge's line and its stream ---------------- */
    // (docs/islands/wei-east-plan.md) Its middle line bends a little, so its far end is not seen from its mouth; it is a
    // little narrower in the middle. The rock on each side is cut in pieces of different heights, a ragged skyline, each
    // reaching back to (and a little into) the sea.
    const GC = [
        [38.6, 0.45],
        [42.4, 0.2],
        [45.2, -0.5],
        [48.0, -0.9],
        [50.6, -0.7],
        [52.2, -0.5],
        [53.6, -0.45]
      ],
      CURTAIN_X = 51.9,
      ARCH = 5.1; // (the arch's top; it is 0.9 thick, the slab's skirt)
    const gcz = x => {
      if (x <= GC[0][0]) return GC[0][1];
      for (let i = 0; i < GC.length - 1; i++)
        if (x <= GC[i + 1][0]) {
          const k = ss((x - GC[i][0]) / (GC[i + 1][0] - GC[i][0]));
          return GC[i][1] + (GC[i + 1][1] - GC[i][1]) * k;
        }
      return GC[GC.length - 1][1];
    };
    const ghw = x => 1.38 - 0.16 * Math.sin(((x - 39) / 14) * Math.PI),
      gN = x => gcz(x) - ghw(x),
      gS = x => gcz(x) + ghw(x),
      edge = (f, xa, xb) => {
        const out = [];
        for (let x = xa; x < xb; x += 0.2) out.push([x, f(x)]);
        out.push([xb, f(xb)]);
        return out;
      };
    // The stream lies in a bed cut into the land, lower than the grass, with a real bank: from the pool under the waterfall
    // through the gorge, out of its mouth in a bend round the rock's foot, and over a sill into the sea in a cove there. (Oscar,
    // 2026-12-24, of a blue strip with a straight end that lay on the grass: "looks weird, and the land turns into water
    // abruptly"). `BED`: its outline from the shore up along the rock, round the pool, and back down the west bank. The rock
    // stands in it on both sides of the gorge
    const WATER = -0.15,
      BED = [
        [39.9, 5.0],
        [39.8, 3.2],
        [39.9, 2.1],
        ...edge(x => gS(x) + 0.3, 40.2, 52.0),
        [52.5, 0.9],
        [53.0, 0.55],
        [53.25, 0.0],
        [53.28, -0.6],
        [53.1, -1.2],
        [52.8, -1.9],
        ...edge(x => gN(x) - 0.3, 39.4, 52.4).reverse(),
        [39.0, -1.25],
        [38.68, -0.9],
        [38.45, -0.3],
        [38.36, 0.4],
        [38.3, 1.0],
        [38.05, 1.8],
        [37.75, 2.6],
        [37.7, 3.4],
        [37.85, 4.2],
        [37.75, 4.9]
      ],
      coastAt = ([x, z]) =>
        SAND0.reduce(
          (b, p, k) => (Math.hypot(p[0] - x, p[1] - z) < Math.hypot(SAND0[b][0] - x, SAND0[b][1] - z) ? k : b),
          0
        ),
      coastE = coastAt([39.6, 5.9]),
      coastW = coastAt([37.65, 5.6]),
      // the whole stream, closed along the shore
      STREAM = [...BED, ...SAND0.slice(coastE, coastW + 1).reverse()],
      fromStream = (x, z) => (inPoly(STREAM, x, z) ? 0 : edgeDist(STREAM, x, z));
    // The farm's ground: soft swells, no terraces (Oscar: the terraced ridge "feels .... weird and random"). The bank rises
    // from the ewe's patch to the hedge; behind it the land swells up to the windy knoll in the north-west (about 2), lies
    // level on a shelf for the farmhouse and the trampoline, and falls gently to the south shore and east to the valley,
    // where it meets the flat ground again. Worked out once on a grid (the set's measure) and read back between its points
    const PADS = [
      [27.4, -13.8, 9.6, 11.6], // the farmyard: house, barn, cowshed and the long table, level
      [26.2, 3.6, 1.4, 2.6], // the trampoline
      [32.8, 3.3, 1.9, 2.9], // the tumble bar
      [29.1, 10.8, 3.4, 5.2], // the bales to jump over: run-up, pile and hay
      [35.5, -5.7, 2.2, 3.0] // level mud wallow
    ];
    // the play lawn (east of the way to the beach): the trampoline and the tumble bar at the back, the bar on its worn patch
    // (tumblebar.js); the football before them; the bales to jump over in front (strawjump.js)
    const BARS = [32.8, 3.3],
      BARSOIL = blob(BARS[0], BARS[1], 1.55, 1.05, 477, 40, 0.09),
      // (and the donkey's: it stands at its bale all day)
      DONKEYSOIL = blob(12.5, 5.6, 1.9, 1.0, 479, 40, 0.1);
    const PLAYFIELD = blob(29.4, 6.9, 6.3, 5.4, 471, 48, 0.05);
    const swell = (x, z) =>
      0.72 +
      0.14 * Math.sin(0.55 * x + 0.3) * Math.cos(0.5 * z) -
      0.42 * ss((z - 1) / 9) +
      // (the rise the farmer's field lies over, highest at its back, where the scarecrow stands)
      0.62 * bump(x, z, 15.6, -12.2, 8.0, 9.0) +
      0.3 * bump(x, z, 25.0, -8.0, 6.5, 5.0) -
      0.32 * ss((x - 30) / 7);
    const rawFarm = (x, z) => {
      let h = swell(x, z);
      for (const [cx, cz, r0, r1] of PADS) {
        const d = Math.hypot(x - cx, z - cz);
        if (d < r1) h += (swell(cx, cz) - h) * (1 - ss((d - r0) / (r1 - r0)));
      }
      // the rabbits' hill (bunnyhill.js)
      return h + hillRise(x, z);
    };
    const G0 = [2.0, -29.0],
      GD = 0.2,
      GN = [Math.round((56.0 - G0[0]) / GD) + 1, Math.round((13.0 - G0[1]) / GD) + 1],
      HF = new Float32Array(GN[0] * GN[1]);
    for (let i = 0; i < GN[0]; i++)
      for (let k = 0; k < GN[1]; k++) {
        const x = G0[0] + i * GD,
          z = G0[1] + k * GD;
        let h = NaN;
        if (inPoly(SAND0, x, z)) {
          const hx = hedgeX(z),
            m =
              ss((x - (hx - 1.5)) / 1.4) *
              ss((39.2 + 3.6 * ss((-z - 6) / 2) - x) / 3.6) *
              ss((edgeDist(SAND0, x, z) - 0.4) / 2.6) *
              (x > 28 ? ss((fromStream(x, z) - 0.2) / 2.2) : 1);
          h = m > 0 ? rawFarm(x, z) * m : 0;
        }
        HF[i * GN[1] + k] = h;
      }
    /** the ground's height at (x, z), the set's measure: the farm's swells, flat elsewhere; null off the land */
    const groundAt = (x, z) => {
      const u = (x - G0[0]) / GD,
        v = (z - G0[1]) / GD;
      if (u < 0 || v < 0 || u > GN[0] - 1 || v > GN[1] - 1) return inPoly(SAND0, x, z) ? H_GRASS : null;
      const i = Math.min(GN[0] - 2, Math.floor(u)),
        k = Math.min(GN[1] - 2, Math.floor(v)),
        fu = u - i,
        fv = v - k,
        a = HF[i * GN[1] + k],
        b = HF[(i + 1) * GN[1] + k],
        c = HF[i * GN[1] + k + 1],
        d = HF[(i + 1) * GN[1] + k + 1];
      if (a !== a || b !== b || c !== c || d !== d) {
        const n = HF[Math.round(u) * GN[1] + Math.round(v)];
        return n !== n ? null : n;
      }
      return a * (1 - fu) * (1 - fv) + b * fu * (1 - fv) + c * (1 - fu) * fv + d * fu * fv;
    };
    const G = (x, z) => groundAt(x, z) ?? H_GRASS;

    // the corn's field: the whole west lobe but for a ragged margin of grass along the shore (wild flowers on it), the
    // little landing by the village's bridge, and its east edge where it opens onto the ewe's patch. No straight edge
    // anywhere (Oscar, 2026-12-20: "the way the field is cut of in a straight west-east line ... feels very unnatural")
    // (2026-12-22, Oscar: "when i get to the meadow, it's immediately cornfield. that's a bit too much": the field starts a
    // few steps on, round an open patch of grass where the bridge lands)
    const CORNP = shoreThrough(
      [
        [-11.2, -1.2],
        [-15.05, -2.7],
        [-13.7, -6.6],
        [-10.1, -9.95],
        [-5.0, -11.2],
        [-0.3, -10.0],
        [2.8, -7.3],
        [4.1, -4.4],
        [3.55, -1.5],
        [4.2, 2.6],
        [2.8, 6.7],
        [-0.3, 9.0],
        [-5.4, 9.25],
        [-9.7, 8.0],
        [-12.6, 5.6],
        [-9.8, 4.8],
        [-8.2, 3.2],
        [-8.0, 1.4],
        [-9.0, -0.2]
      ],
      471,
      6,
      0.12
    );
    /* ---------------- the gorge: the one way through the mountains east of the farm ---------------- */
    // [outline, height]: north, then south, west to east
    const RIDGES = [
      [
        [...edge(gN, 39.0, 43.8), [44.0, -6.4], [43.7, -11.2], [41.4, -10.6], [40.2, -9.6], [39.0, -8.9], [38.7, -4.0]],
        4.2
      ],
      [[...edge(gN, 43.4, 47.8), [48.0, -6.0], [47.8, -12.0], [45.6, -11.4], [43.5, -11.4], [43.3, -5.0]], 5.4],
      [[...edge(gN, 47.4, 51.2), [51.4, -6.5], [51.4, -14.2], [49.4, -12.6], [47.5, -12.2], [47.2, -5.5]], 4.7],
      [
        [...edge(gN, 50.9, 53.6), [54.0, -1.8], [54.2, -4.0], [53.9, -8.4], [53.4, -15.4], [51.2, -15.2], [50.7, -7.0]],
        5.6
      ],
      [[...edge(gS, 39.6, 44.0), [44.2, 5.9], [41.8, 6.6], [39.6, 7.2], [39.3, 3.2]], 3.6],
      [[...edge(gS, 43.6, 48.2), [48.4, 4.4], [45.4, 5.6], [43.4, 6.1]], 4.6],
      [[...edge(gS, 47.8, 51.4), [51.5, 4.3], [49.4, 4.3], [47.6, 4.7]], 4.0],
      // (the last one ends with the arch: out of the waterfall it is open to the south at once)
      [[...edge(gS, 51.2, 52.45), [52.3, 1.2], [51.7, 1.9], [51.0, 3.2]], ARCH - 0.2],
      // a few higher crags on top, so the skyline is not a row of tables
      [blob(45.6, -7.6, 1.5, 1.8, 4731, 24, 0.12), 6.6],
      [blob(52.4, -8.6, 1.2, 2.2, 4732, 24, 0.12), 7.0],
      [blob(45.8, 3.2, 1.2, 1.1, 4733, 24, 0.12), 5.5],
      [blob(41.0, -6.6, 1.1, 1.4, 4734, 24, 0.12), 5.0]
    ].map(([pts, h]) => ({ pts, h }));
    // the mountain's tiers (each [outline, height]): the first in two halves with a chasm between them (the rope bridge
    // crosses it), the second on each half (two rock pillars stand in the chasm between them), the third on the west half,
    // and the top on that. A climbing wall up each face (below)
    const T1W = blob(56.8, -9.6, 3.0, 4.2, 411, 13, 0.09),
      T1E = blob(65.0, -9.2, 3.2, 4.0, 412, 14, 0.09),
      T2E = blob(65.4, -11.2, 2.8, 2.4, 413, 12, 0.09),
      // (drawn out to the west, up to the ridge: there the painter has her easel, looking out over the sea)
      T2W = blob(57.2, -11.8, 2.2, 2.0, 414, 11, 0.09).map(([x, z]) => [x < 56 ? 56 - (56 - x) * 2.6 : x, z]),
      T3 = blob(57.6, -13.4, 2.35, 1.35, 415, 10, 0.08),
      TOPM = blob(57.7, -14.6, 2.0, 1.05, 416, 10, 0.07),
      TIERS = [
        [T1W, H_T1],
        [T1E, H_T1],
        [T2E, H_T2],
        [T2W, H_T2],
        [T3, H_T3],
        [TOPM, H_TOPM]
      ],
      TARN = blob(65.5, -2.2, 2.0, 1.3, 412, 40, 0.05),
      NEST_AT = [57.2, -14.7];
    const onRock = (x, z, m = 0) =>
      [...RIDGES.map(r => r.pts), ...TIERS.map(t => t[0])].some(q => inPoly(q, x, z) || (m && edgeDist(q, x, z) < m));
    // (the land with the stream's bed cut out of it)
    const nearest = p =>
        SAND.reduce(
          (b, q, k) =>
            Math.hypot(q[0] - p[0], q[1] - p[1]) < Math.hypot(SAND[b][0] - p[0], SAND[b][1] - p[1]) ? k : b,
          0
        ),
      CUT = [...SAND.slice(0, nearest(SAND0[coastE]) + 1), ...BED, ...SAND.slice(nearest(SAND0[coastW]))];
    root.add(slab(CUT, H_GRASS, 0.87, MEADOW, edgeMat)); // (no beach round the meadow: the grass goes right to the water. Oscar: "i dont think we even need a coastline for meadow")
    {
      const CAP = paper('#b7bf72'),
        MOSS = paper('#a9b878');
      RIDGES.forEach(({ pts, h }, i) => {
        root.add(slab(pts, h, h + 0.9, P(i % 2 ? 'rock2' : 'rock'), P(i % 2 ? 'rock' : 'rock2')));
        root.add(slab(inset(pts, 0.3), h + 0.01, 0.01, CAP, CAP));
      });
      // the stream: a bed of pale gravel, and the water in it, which leaves a strip of the gravel dry along the west bank. At
      // the shore its edge is running water: it falls over the sill into the sea
      // (the bed stops short of the shore: flush with it, its side and the falling water's lay in one plane and flickered)
      const gravel = STREAM.map(([x, z], i) => (i < BED.length ? [x, z] : [x, z - 0.12]));
      root.add(slab(gravel, WATER - 0.02, 0.5, P('#d8cbb0'), P('#c9b99a')));
      const wet = STREAM.map(([x, z], i) => {
          const west = x < 39.3 && z > -1.3 && z < 5.2;
          return west ? [x + 0.2 + 0.07 * Math.sin(i * 1.9), z] : [x, z];
        }),
        fallMat = waterPaper();
      // (its side is the fall: down to the sea's floor, or a dark slot shows under it behind the waves)
      root.add(slab(wet, WATER, 0.92, P('water'), fallMat));
      // foam where it falls, and a few boulders the stream has rolled down: at the bend, and on both sides of the sill
      const foam = paper('#fbfdfc', { extra: { emissive: '#dff2f7', emissiveIntensity: 0.35 } }),
        shore = SAND0.slice(coastE, coastW + 1);
      for (let i = 0; i < 9; i++) {
        const p = shore[Math.round((i / 8) * (shore.length - 1))],
          m = new THREE.Mesh(facet(new THREE.IcosahedronGeometry(0.1 + ((i * 5) % 4) * 0.03, 1)), foam);
        m.position.set(p[0] + 0.05 * Math.sin(i * 3), -0.52, p[1] + 0.14);
        root.add(m);
      }
      [
        [37.72, 5.32, 0.3, 0.24, 0],
        [37.42, 5.05, 0.2, 0.15, 1],
        [38.12, 2.05, 0.24, 0.2, 1],
        [38.3, 2.36, 0.15, 0.12, 0],
        [39.0, -1.05, 0.22, 0.2, 0],
        [39.25, 5.55, 0.26, 0.22, 1]
      ].forEach(([x, z, w, h, c], i) => {
        const m = new THREE.Mesh(facet(new THREE.IcosahedronGeometry(1, 1)), P(c ? 'rock' : 'rock2'));
        m.scale.set(w, h, w * 0.85);
        m.rotation.y = i * 1.3;
        m.position.set(x, WATER + h * 0.35, z);
        m.castShadow = m.receiveShadow = true;
        root.add(m);
      });
      TIERS.forEach(([pts, h], i) => {
        root.add(slab(pts, h, h + 0.9, P(i % 2 ? 'rock2' : 'rock'), P(i % 2 ? 'rock' : 'rock2')));
        root.add(slab(inset(pts, 0.25), h + 0.01, 0.01, i === TIERS.length - 1 ? MOSS : CAP, CAP));
      });
      root.add(slab(TARN, H_GRASS + 0.02, 0.02, P('water'), whiteEdge));
      // (no stones on its south side, where they walk out of it)
      tarnDress(S, TARN, 65.5, -2.2, H_GRASS, [[65.3, -0.9, 0.62]]);
      // the arch the curtain pours off, from rock to rock over the gorge
      const ax0 = CURTAIN_X + 0.04,
        ax1 = CURTAIN_X + 0.56;
      const over = m => [
        [ax0, gN(ax0) - m],
        [ax1, gN(ax1) - m],
        [ax1, gS(ax1) + m],
        [ax0, gS(ax0) + m]
      ];
      root.add(slab(over(0.6), ARCH, 0.9, P('rock2'), P('rock')));
      // all of it stands higher than she flies: she goes up over it (peaks.js)
      for (const { pts, h } of RIDGES) S.peak(pts, h);
      for (const [pts, h] of TIERS) S.peak(pts, h);
      S.peak(over(0.6), ARCH);
      // (the water slide's flume, where it stands clear of the rock)
      for (const [x, z, h] of [
        [63.2, -9.4, 8.9],
        [65.8, -8.3, 7.8],
        [67.7, -7.0, 6.5]
      ])
        S.peak([x, z, 0.6], h);
      // the fall's water comes from up there: a spring at the foot of the ridge's highest crag, a brook over the ridge's
      // grass, a step down onto the arch, along it, and over its edge
      root.add(slab(over(0.02), ARCH + 0.03, 0.03, P('water'), whiteEdge));
      const up = [
          [52.5, -6.6],
          [52.2, -5.6],
          [52.6, -4.4],
          [52.25, -3.0],
          [52.2, gN(52.2) + 0.02]
        ],
        step = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 5.62 - ARCH), fallMat);
      root.add(slab(ribbon(up, 0.5, 477), 5.6 + 0.04, 0.03, P('water'), whiteEdge));
      step.position.set(52.2, (5.62 + ARCH) / 2, gN(52.2) + 0.05);
      root.add(step);
    }
    const JETTY = [6.3, 5.9]; // (where its planks leave the shore, running out south-east)
    S.sea({ land: [SAND], wavesUnderLand: true, x0: -34, x1: 98, z0: -52, z1: 38, deep: [230, 180, 0, 0], fine: 1.8 });

    // where she can stand: the first floor that holds the spot counts. (Each rock keeps her a step off its face from below:
    // she stood half inside it)
    // the gorge's fourteen stepping stones, each singing a note: in order from the farm they play "Twinkle, twinkle"
    // (Claude's); off them the stream (no floor: she cannot go in it)
    const TWINKLE = [523.3, 523.3, 784, 784, 880, 880, 784, 698.5, 698.5, 659.3, 659.3, 587.3, 587.3, 523.3];
    const gorgeWay = hopWay(
      S,
      TWINKLE.map((_, i) => {
        const x = 39.4 + i * 1.0;
        return [x, gcz(x) + (i % 2 ? 0.1 : -0.08), 0.37];
      }),
      H_GRASS + 0.09,
      {
        notes: TWINKLE,
        seed: 4800,
        reach: 1.1,
        mats: [P('stone'), P('rock')],
        depth: 0.4,
        width: 1.1,
        bank: 1.25,
        wet: (x, z) => inPoly(STREAM, x, z)
      }
    );
    S.guide((ix, iz, own) => (own ? (gorgeWay.guide(ix, iz) ?? pillarWay.guide(ix, iz)) : null));
    // (the jetty's planks out over the water, before the stream and the farm's ground: off the land those have no floor, and
    // the first that holds the spot counts, so she could not walk out to the boat)
    {
      const on = (a, o) => [JETTY[0] + o, JETTY[1] + a];
      S.floor(-0.12, [on(-0.45, -0.6), on(3.2, -0.6), on(3.2, 0.6), on(-0.45, 0.6)]).tread = 'wood';
    }
    S.floor(H_GRASS, STREAM).fn = () => null;
    // the mountain's two treats on the way up (peak.js): a rope bridge over the chasm between the first tier's halves, and
    // two needles of rock to hop across between the second's: the mountain has split there, and they are what is left of it (the floors before the rock's, so they count there)
    const bridge = ropeBridge(S, [59.2, -7.5], [62.3, -7.5], H_T1, { ledges: [T1W, T1E] });
    const NEEDLES = needles(
      S,
      [
        { x: 60.3, z: -11.4, r: 0.52, y: H_T2 - 0.2, lean: [-0.25, -0.15], seed: 4821 },
        { x: 61.65, z: -11.7, r: 0.47, y: H_T2 + 0.22, lean: [0.2, -0.2], seed: 4835 }
      ],
      [P('rock'), P('rock2')]
    );
    for (const { pts, h } of NEEDLES) root.add(slab(pts, h + 0.005, 0.03, paper('#b7bf72'), paper('#b7bf72')));
    const pillarWay = hopWay(
      S,
      [
        [62.95, -11.45, 0.35],
        [61.65, -11.7, 0.42],
        [60.3, -11.4, 0.46],
        [59.05, -11.6, 0.35]
      ],
      H_T2,
      {
        reach: 0.3,
        band: 0.6,
        hop: 0.42,
        draw: false,
        still: true,
        up: [0, 0.22, -0.2, 0],
        drops: ['#b7bf72', '#d8c9a8']
      }
    );
    // the bell's cave, behind hanging flowers in the rock on the monkeys' ledge (flowercave.js; its room is set-grot.js)
    let toLedge = null;
    const CAVE = [56.0, -8.45]; // (its doorstep, clear of the umbrella tree and the monkeys)
    const bellCave = flowerCave(S, {
      pts: T2W,
      near: [56.4, -9.85],
      stand: CAVE,
      y: H_T1,
      rim: H_T2,
      door: 'belgrot',
      waits: () => !S.gear.bell,
      come: () => toLedge?.()
    });
    // the cave where drawings walk, one ledge higher, in the rock beside the third climbing wall (drawcave.js)
    let toPainter = null;
    const wallCave = drawCave(S, { pts: T3, near: [58.4, -11.9], y: H_T2, come: () => toPainter?.() });
    for (const [pts, h] of TIERS.slice().reverse()) S.floor(h, pts, 0, 0, 0.32);
    for (const { pts, h } of RIDGES.slice().sort((a, b) => b.h - a.h)) S.floor(h, pts, 0, 0, 0.32);
    S.water(H_GRASS, TARN); // the tarn is light water: she swims in it, snorkel or not
    // the farm's rolling ground: a floor whose height is read off the grid (null off the land: the sea)
    {
      const f = S.floor(1, rect(G0[0], G0[1], G0[0] + (GN[0] - 1) * GD, G0[1] + (GN[1] - 1) * GD));
      f.fn = (wx, wz) => groundAt(wx - OX, wz - OZ);
    }
    S.floor(H_GRASS, GRASS);
    S.floor(H_GRASS, SAND, 0.22);

    /* ---------------- paths ---------------- */
    const laid = [];
    let layer = 0;
    const lay = (pts, c, y = H_GRASS) => {
      const up = 0.015 + layer++ * 0.003;
      const m = typeof c === 'string' ? P(c) : c;
      root.add(slab(pts, y + up, up, m, whiteEdge));
      laid.push(pts);
      return pts;
    };
    const stepping = (line, seed) => {
      const R2 = rng(seed);
      line.forEach(([x, z], i) => {
        const st = slab(
          circlePts(0.19 + R2() * 0.06, seed + i, 14).map(([px, pz]) => [px * 1.25, pz]),
          H_GRASS + 0.025,
          0.025,
          P('path'),
          whiteEdge
        );
        st.position.set(x, 0, z);
        st.rotation.y = R2() * 3;
        root.add(st);
        laid.push(blob(x, z, 0.3, 0.3, 1, 8, 0));
      });
    };
    // where a way leaves a bridge it is as wide as the planks and narrows to its own width over a step or so: trodden wide
    // where everybody steps off (Oscar: "the bridge is wider than the start of the path. thats also kinda weird")
    for (const N of NOTCHES) {
      const l = Math.hypot(...N.u),
        u = [N.u[0] / l, N.u[1] / l],
        n = [-u[1], u[0]],
        at = (t, sv) => [N.c[0] + u[0] * t + n[0] * sv, N.c[1] + u[1] * t + n[1] * sv],
        side = [];
      for (let k = 0; k <= 8; k++) {
        const f = k / 8,
          e = f * f * (3 - 2 * f); // (a soft curve in, not a straight funnel)
        side.push([N.tIn - 0.02 - f * 1.3, N.half - 0.03 + (N.path / 2 - (N.half - 0.03)) * e]);
      }
      N.flare = [...side.map(([t, h]) => at(t, h)), ...side.reverse().map(([t, h]) => at(t, -h))];
      N.on = at(N.tIn - 2.2, 0); // (the way runs on straight along the planks' line before it bends)
    }
    const [, toBeach, toJetty] = NOTCHES.map(N => N.end),
      [, onBeach, onJetty] = NOTCHES.map(N => N.on);
    lay(ribbon([[6.4, 0.6], [6.15, 1.8], [6.4, 3.0], onJetty, toJetty], 0.6, 436), '#d3cd9c');
    // The track starts at the hedge. In the corn only the stalks part as she walks.
    const FARM_TRACKS = [
        [
          [
            [6.4, 0.35],
            [8.4, 0.3],
            [10.2, 0.15],
            [12.4, -0.6],
            [15.4, -1.2],
            [18.4, -1.5],
            [22.0, -1.5],
            [25.6, -1.2],
            [29.4, -1.1],
            [33.4, -1.0],
            [37.0, -0.6],
            [38.2, 0.2]
          ],
          0.9
        ],
        [
          [
            [31.7, -1.0],
            [31.8, -2.2]
          ],
          0.54
        ],
        [[[22.2, -1.5], [22.5, 0.8], [23.1, 3.6], [22.8, 6.4], [21.1, 8.7], onBeach, toBeach], 0.8]
      ],
      GORGE_TRACK = [
        [35.6, -0.8],
        [37.2, 0.2],
        [38.3, 0.42]
      ],
      // the farmyard, trodden all over before the farmhouse
      YARD = blob(26.5, -12.6, 5.3, 4.5, 431, 48, 0.05);
    FARM_TRACKS.push([GORGE_TRACK, 0.85]);
    // the farmer's way from the lane up to the field, between the hedge and the sheep
    FARM_TRACKS.push([
      [
        [15.9, -1.2],
        [15.6, -2.2],
        [15.8, -3.3]
      ],
      0.6
    ]);
    // the track from the corn's gate into the yard and up to the front door
    FARM_TRACKS.push([
      [
        [22.2, -1.5],
        [23.5, -3.9],
        [23.9, -6.8],
        [24.4, -10.6],
        [23.9, -16.4]
      ],
      0.85
    ]);
    for (const [line, w] of FARM_TRACKS) laid.push(ribbon(line, w, 433));
    laid.push(YARD, NOTCHES[1].flare, NOTCHES[2].flare);
    laid.push(STREAM);

    // the farm's ground: one sheet of paper over the grid, its trodden ways painted into it a paler green, lit by its own
    // slopes so the swells show
    {
      const segD = (line, x, z) => {
        let m = Infinity;
        for (let i = 0; i < line.length - 1; i++) {
          const [ax, az] = line[i],
            [bx, bz] = line[i + 1],
            dx = bx - ax,
            dz = bz - az,
            l2 = dx * dx + dz * dz || 1,
            t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2));
          m = Math.min(m, Math.hypot(x - ax - dx * t, z - az - dz * t));
        }
        return m;
      };
      const BASE = new THREE.Color('#bcc56e'),
        HIGH = new THREE.Color('#c5ca76'),
        WORN = new THREE.Color('#cdc995'),
        HILLTOP = new THREE.Color('#dbdc8c'),
        HILLFOOT = new THREE.Color('#93a84f'),
        // (the play field's mown stripes, one light, one lighter)
        MOWN = [new THREE.Color('#c9d07c'), new THREE.Color('#b3c164')],
        pos = [],
        col = [],
        uv = [],
        idx = [],
        id = new Int32Array(GN[0] * GN[1]).fill(-1),
        c = new THREE.Color();
      for (let i = 0; i < GN[0]; i++)
        for (let k = 0; k < GN[1]; k++) {
          const h = HF[i * GN[1] + k],
            x = G0[0] + i * GD,
            z = G0[1] + k * GD;
          if (h !== h || !inPoly(SAND, x, z) || (x > 37 && fromStream(x, z) < 0.03)) continue;
          id[i * GN[1] + k] = pos.length / 3;
          pos.push(x, h + 0.005, z);
          uv.push(x, -z);
          let d = Math.min(...FARM_TRACKS.map(([line, w]) => segD(line, x, z) - w / 2));
          if (inPoly(YARD, x, z) || inPoly(NOTCHES[1].flare, x, z) || inPoly(NOTCHES[2].flare, x, z)) d = -1;
          const t = d <= 0 ? 1 : 1 - ss(d / 0.14);
          c.copy(BASE).lerp(HIGH, ss(h / 1.8));
          if (inPoly(PLAYFIELD, x, z))
            c.lerp(MOWN[Math.floor((x + z * 0.25 + 100) / 1.2) % 2], ss(edgeDist(PLAYFIELD, x, z) / 0.25));
          if (inPoly(BARSOIL, x, z)) c.lerp(WORN, 0.95 * ss(edgeDist(BARSOIL, x, z) / 0.35));
          if (inPoly(DONKEYSOIL, x, z)) c.lerp(WORN, 0.8 * ss(edgeDist(DONKEYSOIL, x, z) / 0.4));
          c.lerp(WORN, t * 0.9);
          // (the rabbits' hill: lighter the higher, a darker ring round its foot, so it reads from above)
          const up = hillRise(x, z) / HILL.h;
          if (up > 0) c.lerp(HILLTOP, ss(up)).lerp(HILLFOOT, Math.max(0, 1 - Math.abs(up - 0.07) / 0.09));
          col.push(c.r, c.g, c.b);
        }
      for (let i = 0; i < GN[0] - 1; i++)
        for (let k = 0; k < GN[1] - 1; k++) {
          const a = id[i * GN[1] + k],
            b = id[(i + 1) * GN[1] + k],
            cc = id[i * GN[1] + k + 1],
            d = id[(i + 1) * GN[1] + k + 1];
          if (a < 0 || b < 0 || cc < 0 || d < 0) continue;
          if (G0[0] + i * GD < 38 && Math.max(pos[a * 3 + 1], pos[b * 3 + 1], pos[cc * 3 + 1], pos[d * 3 + 1]) < 0.008)
            continue;
          idx.push(a, cc, b, b, cc, d);
        }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      geo.setIndex(idx);
      geo.computeVertexNormals();
      // (its own sheet, with its colours in its corners: kept out of the set's baking, which would paint it one colour)
      const mat = paper('#ffffff', { map: grassMap, bump: grassBump }).clone();
      mat.vertexColors = true;
      mat.userData = {};
      const m = new THREE.Mesh(geo, mat);
      m.userData.live = true;
      m.receiveShadow = true;
      m.castShadow = true;
      root.add(m);
    }

    /* ---------------- the hedge on the bank, and its gate ---------------- */
    // a hedge of round bushes cut from card along the bank's top, overlapping, each standing on the ground under it, from
    // shore to shore, with the field gate where the track goes up. Solid: the farm is reached only through the gate
    {
      const TOPS = [
          paper('#6f9450', { map: grassMap, bump: grassBump }),
          paper('#78a056', { map: grassMap, bump: grassBump })
        ],
        SIDE = paper('#5f8645', { map: grassMap, bump: grassBump }),
        RH = rng(477),
        line = [];
      for (let z = HEDGE[0][1] - 0.2; z <= HEDGE[HEDGE.length - 1][1] + 0.2; z += 0.34)
        line.push([hedgeX(z) + (RH() - 0.5) * 0.08, z]);
      line.forEach(([x, z], i) => {
        if (Math.abs(z - GATE[1]) < GATE_HALF + 0.32) return;
        const g = G(x, z),
          top = g + 0.7 + RH() * 0.16;
        root.add(slab(blob(x, z, 0.34 + RH() * 0.06, 0.3, 4770 + i, 18, 0.08), top, top - g + 0.25, TOPS[i % 2], SIDE));
      });
      for (let i = 0; i < line.length - 1; i++) {
        const [ax, az] = line[i],
          [bx, bz] = line[i + 1],
          mz = (az + bz) / 2;
        if (Math.abs(mz - GATE[1]) < GATE_HALF + 0.1) continue;
        S.wall((ax + bx) / 2, mz, Math.abs(bx - ax) / 2 + 0.32, Math.abs(bz - az) / 2 + 0.06);
      }
    }
    {
      const TOPS = [
          paper('#6f9450', { map: grassMap, bump: grassBump }),
          paper('#78a056', { map: grassMap, bump: grassBump })
        ],
        SIDE = paper('#5f8645', { map: grassMap, bump: grassBump }),
        RB = rng(478);
      for (const [i, run] of [].entries())
        for (let j = 0; j < run.length - 1; j++) {
          const [ax, az] = run[j],
            [bx, bz] = run[j + 1],
            n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.34);
          for (let k = 0; k <= n; k++) {
            const x = ax + ((bx - ax) * k) / n,
              z = az + ((bz - az) * k) / n;
            if (!inPoly(SAND, x, z)) continue;
            const g = G(x, z),
              top = g + 0.7 + RB() * 0.16;
            root.add(
              slab(
                blob(x, z, 0.34 + RB() * 0.06, 0.3, 4900 + i * 40 + k, 18, 0.08),
                top,
                top - g + 0.25,
                TOPS[k % 2],
                SIDE
              )
            );
            S.wall(x, z, 0.3, 0.26);
          }
        }
    }
    const gateWall = S.wall(GATE[0], GATE[1], 0.12, GATE_HALF);
    const gate = fieldGate(S, GATE, GATE_HALF, G(...GATE));

    /* ---------------- the pens: the sheep's pasture inside the gate, the cows' paddock on the east slope ---------------- */
    // straight fences with square corners (Oscar, 2026-12-22, of the ovals: "a bit too small ... a rectangular structure would
    // make a little bit more sense"), twice the room they had, open to the lane on the south: [west, north, east, south,
    // the middle of the way in]
    // one pasture for all of them, one way in from the lane; the shed's front closes its north side (below)
    const FRONT = -8.9, // (the shed's front, where the fence meets it)
      SHED = [35.1, -8.95],
      GAP = 31.8,
      // (no ruler either: along the lane, round the rock's foot to the shed, and from the shed round the yard's edge)
      soft = p => {
        for (let k = 0; k < 2; k++)
          p = [
            p[0],
            ...p.slice(0, -1).flatMap((a, i) => {
              const b = p[i + 1];
              return [0.25, 0.75].map(q => [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q]);
            }),
            p[p.length - 1]
          ];
        // (a post every 0.85 step along it, however short the pieces of the bend)
        const far = [0];
        for (let i = 1; i < p.length; i++)
          far.push(far[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
        const L = far[far.length - 1],
          n = Math.round(L / 0.85);
        return Array.from({ length: n + 1 }, (_, q) => {
          const d = (L * q) / n,
            i = Math.max(
              1,
              far.findIndex(f => f >= d - 1e-6)
            ),
            u = (d - far[i - 1]) / (far[i] - far[i - 1]);
          return [0, 1].map(c => p[i - 1][c] + (p[i][c] - p[i - 1][c]) * u);
        });
      },
      EASTRUN = soft([
        [GAP + 0.95, -2.3],
        [35.6, -2.2],
        [37.7, -3.2],
        [38.0, -6.2],
        [37.6, -8.4],
        [SHED[0] + SHED_HALF, FRONT]
      ]),
      WESTRUN = soft([
        [SHED[0] - SHED_HALF, FRONT],
        [32.0, -9.6],
        [29.0, -9.5],
        [27.0, -7.7],
        [26.6, -4.5],
        [28.2, -2.2],
        [GAP - 0.95, -2.3]
      ]),
      PASTURE = [...EASTRUN, ...WESTRUN];
    yardFence(S, G, EASTRUN, 437, true);
    yardFence(S, G, WESTRUN, 438, true);
    // the pens' grass a little paler, laid into the farm's ground by the planting below (nothing grows on it)
    laid.push(PASTURE);
    {
      const { side, bend, z } = ACRE,
        at = way => r => [side(r, way), r + bend(side(r, way))],
        down = Array.from({ length: 24 }, (_, i) => z[0] + ((z[1] - z[0]) * i) / 23);
      laid.push([...down.map(at(-1)), ...down.map(at(1)).reverse()]);
    }

    /* ---------------- things ---------------- */
    let bake = null; // the farmhouse's cake game (bakeui.js): a tap on the house, she goes to its door and makes a cake
    // the farmhouse on its level shelf at the back of the farm, looking south over the yard (it was the bakery: Oscar,
    // "farmhouse is fine"); the cake game is still at its door
    const HOUSE = [23.8, -18.6];
    const bakery = cottage(S, HOUSE[0], G(...HOUSE), HOUSE[1], null, {
      wall: '#f4ead6',
      roof: '#b85c45',
      door: '#5f7f4e',
      strips: '#9c4a37',
      boxes: false,
      scale: 1.25,
      onTap: () => bake && bake.tap()
    });
    dressBakery(bakery); // the bread board, the rolling pin, what cools on the sills (housedress.js)
    // the farm's other buildings and its yard (farmstead.js; docs/islands/wei-farmstead-plan.md): the barn joined to the
    // house, the cowshed north of the cows' paddock, the hen house and the kitchen garden on the west side, the well
    // between house and table
    const theBarn = barn(S, 27.8, G(27.8, -18.8), -18.8);
    S.peak([27.8, -18.8, 1.9], 5); // (its roof is a little higher than she flies)
    S.peak([61.4, 7, 0.6], 3.7);
    const stable = shed(S, SHED[0], G(SHED[0], -9.2), SHED[1]);
    laid.push(
      [
        [-2, -2.6],
        [2, -2.6],
        [2, 0.4],
        [-2, 0.4]
      ].map(([a, b]) => [SHED[0] + a, SHED[1] + b])
    );
    // (north-east in the yard, clear of the long table, and not so far east that the pasture's shed stands before it)
    // (turned a little clockwise: its pop hole looks a bit to the west, at the yard)
    const theCoop = henHouse(S, 32.5, G(32.5, -15.0), -15.0, -0.26);
    // behind the buildings she would be out of sight, and there is nothing there: the farm's own fence runs from the
    // farmhouse to the shore, from the barn round the hens to the shed, and from the shed to the foot of the gorge's rock
    {
      const west = [[21.7, -19.0], [20.2, -20.0], [19.0, -21.2], [18.3, -22.5]],
        yard = [[30.2, -18.6], [32.0, -17.7], [33.7, -16.3], [33.9, -13.8], [33.8, -11.0]],
        rock = [[36.8, -9.7], [39.1, -9.5]];
      yardFence(S, G, soft(west), 439, true);
      yardFence(S, G, soft(yard), 440, true);
      yardFence(S, G, rock, 441, true);
      shut(S, [...west, [19.5, -26], [41, -26], [41, -9.9], ...[...rock].reverse(), [36.8, -11.0], ...[...yard].reverse(), [30.2, -20.2], [21.7, -20.2]]);
    }
    const theWell = well(S, 22.0, G(22.0, -7.9), -7.9);
    S.solid({ x: 22.0, z: -7.9, r: 0.75 });
    // (no fence along the yard's front: with the pens just below it, two fences ran side by side. Oscar, 2026-12-22)
    bake = bakeryGame(S, bakery, [HOUSE[0], HOUSE[1] + 1.8], [HOUSE[0] - 1.9, HOUSE[1] + 1.9]);
    // the meadow's animals (Oscar: "meadow needs more animals"): a cow and her calf in their paddock, the goat up on the
    // mountain's first ledge, over the rope bridge (goats belong on rocks) (candy.js wanderer)
    // the yard's hens (farm-jokes.js): one's straw nest against the hen house, out of the way of its door; the other's
    // dust bath, a bare hollow in the grass beside it, where no grass grows
    const HENNEST = [31.33, -14.49],
      DUST = [31.7, -11.3];
    root.add(
      slab(blob(...DUST, 0.62, 0.4, 88, 20, 0.08), G(...DUST) + 0.005, 0.004, paper('#cdb389'), paper('#cdb389'))
    );
    root.add(
      slab(
        blob(DUST[0] + 0.03, DUST[1] + 0.02, 0.42, 0.24, 89, 18, 0.08),
        G(...DUST) + 0.009,
        0.003,
        paper('#bfa277'),
        paper('#bfa277')
      )
    );
    laid.push(blob(...DUST, 0.8, 0.6, 88, 20, 0.08));
    // the goat's three shelves up the rock face behind its ledge, each as wide as four hooves
    const wallAt = x => {
        let best = -99;
        for (let v = -20; v <= 0; v += 0.01) if (inPoly(T2E, x, v)) best = v;
        return best;
      },
      // (as far out as the rock comes anywhere behind its whole length, not only at its middle: the face bends there)
      clearOf = x => Math.max(...[-0.5, -0.25, 0, 0.25, 0.5].map(d => wallAt(x + d))) + 0.13,
      SHELF = [
        [65.7, H_T1 + 0.75],
        [66.75, H_T1 + 1.45],
        [65.85, H_T1 + 2.2]
      ],
      SHELVES = [[65.2, wallAt(65.2) + 0.9, H_T1], ...SHELF.map(([x, y]) => [x, clearOf(x), y])].map(([x, z, y]) => [
        ...S.at([x, z]),
        y
      ]);
    for (const [i, [x, y]] of SHELF.entries()) {
      const z = wallAt(x),
        lip = (w, d) => [
          [x - w, z - 0.25],
          [x + w, z - 0.25],
          [x + w * 0.86, z + d * 0.7],
          [x + w * 0.2, z + d],
          [x - w * 0.7, z + d * 0.85]
        ];
      root.add(slab(lip(0.46, 0.5), y, 0.2, P(i % 2 ? 'rock2' : 'rock'), P(i % 2 ? 'rock' : 'rock2')));
      root.add(slab(lip(0.4, 0.42), y + 0.008, 0.01, paper('#b7bf72'), paper('#b7bf72')));
    }
    // (the cow answers when her calf has mooed as loud as she can)
    const answer = () => {
      field.koe.answer?.();
    };
    const field = {
      piglet: wanderer(
        S,
        { ...MUDPIG, size: 0.39 },
        [
          [34.7, -5.0],
          [34.4, -5.9],
          [35.3, -4.6]
        ],
        'big',
        () => S.sfx.oink(),
        mudRoll(S, S.at([35.0, -5.0]))
      ),
      piglet2: wanderer(
        S,
        { ...RUNPIG, size: 0.35 },
        [
          [36.5, -5.2],
          [36.7, -6.1],
          [36.1, -4.7]
        ],
        'big2',
        () => S.sfx.oink(),
        wildLap(S, [...S.at([35.5, -5.7]), 1.9, 1.35])
      ),
      erfkip: wanderer(
        S,
        YARDHEN,
        [
          [31.4, -12.8],
          [33.3, -12.9],
          [31.2, -13.4]
        ],
        'erfkip',
        () => S.sfx.cluck(),
        layEgg(S, HENNEST, G(...HENNEST))
      ),
      erfkip2: wanderer(
        S,
        YARDHEN,
        [
          [31.7, -11.1],
          [32.5, -11.9],
          [31.6, -12.3]
        ],
        'erfkip2',
        () => S.sfx.cluck(),
        dustBath(S, S.at(DUST))
      ),
      koe: wanderer(
        S,
        CARDS3.koe,
        [
          [28.8, -5.9],
          [30.6, -6.7],
          [29.0, -7.5],
          [30.6, -5.4]
        ],
        'koe',
        () => S.sfx.moo(),
        lick(S)
      ),
      kalf: wanderer(
        S,
        CARDS3.kalf,
        [
          [28.0, -4.6],
          [28.6, -3.2],
          [28.1, -3.8]
        ],
        'kalf',
        () => S.sfx.calf(),
        learnToMoo(S, () => answer)
      ),
      geit: wanderer(
        S,
        CARDS3.geit,
        [
          [63.6, -6.4],
          [66.4, -6.6],
          [65.2, -7.7]
        ],
        'geit',
        () => S.sfx.goat(),
        climb(S, SHELVES)
      )
    };
    {
      // the mother's moo back to her calf: her own drawing with her head up, wherever she stands
      const c = field.koe.f,
        act = c.act;
      let moo = 0;
      field.koe.answer = () => {
        if (field.koe.joke.state().phase || S.playing()) return;
        moo = 1.3;
        S.sfx.moo();
      };
      c.act = tick => (moo > 0 ? c.setFrame(3) : act(tick));
      const step = field.koe.step;
      field.koe.step = e => {
        if (moo > 0) {
          moo -= e.dt;
          c.walking = false;
          c.face = field.kalf.f.x < c.x ? -1 : 1;
          return;
        }
        step(e);
      };
    }
    // the mountain's monkeys, on its west half and over the chasm; the east half is the goat's (monkeys.js)
    const troop = monkeys(S, { low: T1W, high: T2W, Y0: H_GRASS, Y1: H_T1, Y2: H_T2, goat: () => field.geit.f });
    const meadowFolk = () => Object.values(field);
    const acre = ploughed(ACRE, TURNIP_AT, G),
      // the field's soil as it is drawn, ridges and all
      soil = (x, z) => acre.userData.soil(x, z) ?? G(x, z);
    root.add(acre);
    const stepFieldFolk = fieldFolk(S, G);
    const TRAMP = [26.2, 3.6];
    const tramp = trampoline(S, TRAMP[0], G(...TRAMP), TRAMP[1]); // the farm's trampoline in the yard, on the southern lawn (trampoline.js)
    const bars = tumbleBar(S, BARS[0], G(...BARS), BARS[1]);
    // the bales to jump over, and the loose hay behind them (strawjump.js), in front of the football
    const JUMP = [29.1, 10.8],
      jump = strawJump(S, JUMP[0], JUMP[1], G, HAYSTRAW, (x, z) => inPoly(PLAYFIELD, x, z));
    const // the balloon beside the trampoline, on the farm's south lawn, by the shore so it hides nobody behind it (Oscar,
      // 2026-12-22: "the hot air balloon should go to the area where the trampoline is"; it stood by the tarn)
      BALLOON = [17.0, 9.6],
      theBalloon = { step() {}, state: () => ({}) },
      bunch = bouquet(S);
    // the meadow's flowers, wheat and dandelion clocks: cut-paper cards that turn to the camera, every one can be picked (cardfield.js)
    const flora = cardField(
      S,
      {
        lavender: LAVENDER,
        poppy: POPPY,
        wheat: WHEAT,
        dandelion: DANDELION,
        alpenrose: ALPENROSE,
        gentian: GENTIAN
      },
      bunch
    );
    const TABLE = [28.0, -12.6];
    // the farm's donkey, by the big round bale between the hedge and the rabbits' hill (donkey.js; the bale is
    // hide and seek's, which comes when the set is built)
    const ezel = donkey(S, {
      bale: () => S.myFigures().find(f => f.roll && f.seeking && Math.hypot(f.x - 57.4, f.z - 6.74) < 1),
      busy: () => ezelkind.playing()
    });
    // and its foal, in the grass before it, who plays with her baby unicorn (foal.js)
    const ezelkind = foal(S, {
      mother: ezel,
      may: () => S.eve() < 0.4 && !pen.state().mode && !calfBottle.state().held && !stormNight?.dark()
    });
    const found = 0; // (the otter brought up the snorkel once; now it is in the beach's treasure, beach2.js)
    const folk = {
      bakker: baker(S, 23.95, -13.2, -1), // (at the long table's end)
      schilder: painter(S, 54.35, -11.95), // halfway up the mountain, on the second ledge's west end
      fluitist: musician(S, 'fluitist', PEOPLE2.fluitist, PROPS2.noot2, 17.0, 10.3, {
        // (on the west lawn, south of the rabbits: when he plays, the animals come out of the pasture, over the way and down to him)
        rim: [16.0, 10.7, 2.0, 1.2],
        sound: () => playSolo('flute', 'wei'),
        play: [0, 1],
        rest: 2,
        end: 3,
        from: [0.45, 0.98],
        loop: 5.0,
        // (at night they sleep on, and he plays for her alone)
        guests: () =>
          [herd.schaap, herd.schaap2, herd.lam, field.piglet, field.piglet2].filter(q => !abed.has(q) && !pen.has(q))
      })
    }; // (not the otter: it lives in its pool, floating on its back, and has no legs to walk up the hill on; Oscar found it sliding there on its back)   // the baker by his door, the painter painting the waterfall (folk.js)
    let toTop = null; // (up the climbing walls to the top, wall by wall: set once the walls are built)
    const EWE_HOME = [32.7, -5.4];
    const herd = {
      schaap: sheep(S, EWE_HOME[0], EWE_HOME[1]), // (the lamb's mother: the first time she calls at the gate, corn.js ewePath; then she grazes in the pasture with it)
      schaap2: sheep(S, 32.5, -7.4, 'schaap2'),
      lam: befriend(S, lamb(S, EWE_HOME[0] - 0.65, EWE_HOME[1] + 0.2), {
        hop: 2.2,
        speed: 2.6,
        hello: () => S.sfx.peep()
      }),
      /* the meadow's companion: it bounds along after her (companion.js) */ otter: otter(
        S,
        66.5,
        -2.6,
        [
          [66.5, -2.6],
          [66.0, -2.9],
          [66.8, -2.2]
        ],
        null
      ) /* (it no longer brings up the snorkel: that lies in the beach's treasure now) */
    };
    // (the lamb snuggles against its mother: that is meant, watch.js)
    herd.lam.f.with = herd.schaap.f;
    // a flower she gives the lamb, the lamb wears on her head between her ears from then on (gifts.js)
    const lambFlower = keeps(S, herd.lam.f, 'lam', 'bloem', {
      at: fr => (fr === 3 ? [95, 30] : [102, 60]),
      size: 0.38,
      anchor: [0.5, 0.32],
      rot: -0.2,
      done: f => f.onTap()
    });
    herd.schaap2.f.face = -1;
    let mudSteps = null;
    // the pig, come over from the village's old farm (Oscar, 2026-12-20: the village's farm became vegetable gardens, "yes,
    // makes sense"): in its mud on the farm's lower lawn, between the track south and the jetty
    {
      const [mx, mz] = [35.5, -5.7];
      const wallow = blob(mx, mz, 1.8, 1.45, 87, 40, 0.06);
      // who walks out of it leaves muddy prints for a dozen steps (walkfx.js)
      mudSteps = prints(S, {
        on: () => true,
        muddy: { in: (x, z) => inPoly(wallow, x, z), steps: 13 },
        col: '#4a3626',
        ground: '#b3b95f',
        lift: 0.02,
        life: 45
      });
      root.add(slab(wallow, G(mx, mz) + 0.02, 0.1, paper('#9c8f80'), paper('#8a7d6f')));
      laid.push(blob(mx, mz, 2.0, 1.65, 87, 40, 0.06));
      herd.varken = pig(S, mx, mz - 0.5);
    }
    herd.reus = giant(S, 61.9, H_GRASS, 6.5); // the old giant asleep in the basin's south grass, under the mountain (giant.js)
    const CLEAR = [-5.8, -1.6]; // the corn's round clearing
    // who hides in the corn (farmbits.js): the hen's nest in the south of the field, the rabbit's three hiding places in
    // the north, each between two of the lamb's spots; a little hollow among the stalks for each
    const NEST = [-4.6, 5.6],
      BUNNY = [
        [-5.4, -6.4],
        [-3.2, -4.4],
        [-6.0, -3.4]
      ],
      // (the hen's is longer towards the camera, which looks from the south-west here: stalks before her hid the chicks)
      HOLLOWS = [
        [...NEST, 1.0],
        [NEST[0] - 0.6, NEST[1] + 0.4, 1.0],
        [NEST[0] - 1.2, NEST[1] + 0.8, 0.9],
        ...BUNNY.map(([x, z]) => [x, z, 0.42])
      ];
    for (const [cx, cz] of [[10.2, 3.4], [32.4, -8.6], [66.9, 3.6], CLEAR]) S.coinAt(cx, cz); // coins lying about: on the knoll's top, in the sheep's pasture, in the basin's far corner, in the corn's round clearing
    // a little hoard on the second ledge's west half, for who hopped the pillars to it
    for (const [x, z] of [
      [58.7, -10.5],
      [58.2, -10.2],
      [57.6, -10.1],
      [57.0, -10.2],
      [56.4, -10.4]
    ])
      S.coinAt(x, z);
    // the nest on the mountain's top, where the egg hatches once the sun is put to bed (hatch.js); then the girls hug the
    // baby, and from up there her mama's stars light up in the sky, and a shooting star falls away south (mountain.js)
    {
      herd.summit = summit(S, (x, z) => inPoly(TOPM, x - OX, z - OZ), [58.1, H_TOPM, -14.7], NEST_AT);
      herd.nest = nest(S, NEST_AT[0], H_TOPM, NEST_AT[1], {
        drop: 14.7,
        sun: [-0.4, 1.1, -8.6],
        sisterFrom: [59.0, -14.4], // (she comes running in over the top: no steps up there any more)
        toTop: then => (toTop ? toTop(then) : then()), // (a tap on the sun from lower down: up the walls first)
        sisterWall: () => walls[3], // (her sister climbs up the last wall for the hatching, and down it after the stars)
        beacon: true,
        // (in the storm the nest is wet and cold: the egg goes in only after the night in the shed, shednight.js)
        notNow: () => !!stormNight?.early(),
        cold: () => stormNight.atNest(),
        slideAt: [58.0, -15.25], // (a little way off the slide's mouth, clear of the unicorn who stands behind her: her sister's turn is the last)
        after: done => herd.summit.start(done)
      });
    }
    const lamps = [
      [6.2, -5.3],
      [21.6, -16.8]
    ].map(([x, z], n) => lantern(S, x, G(x, z), z, n));
    const mills = []; // (the toy windmills are the village's)
    // dandelion clocks stand together, in two wild corners of their own: in the ewe's patch, and in the east past the giant
    const CLOCKS = [
      [5.6, -4.25],
      [6.1, -4.5],
      [5.85, -3.8],
      [6.55, -4.15],
      [5.15, -4.6],
      [61.6, 2.9],
      [62.4, 2.6],
      [62.0, 3.5],
      [62.9, 3.4],
      [61.2, 3.7]
    ];
    // a tap: she picks one, like any flower; walking through one blows its seeds off, and it is a bare stalk for a while.
    // The seeds are little paper parachutes that ride the meadow's wind a long way before they come down (walkfx.js;
    // Oscar, 2026-12-19: "de paardenbloemen in de wei, ja, ook een goed idee"). Her unicorn and her sister blow them too
    const seeds = fluff(S, { wind: [0.5, -0.15] });
    const clocks = CLOCKS.map(([x, z], i) => {
      const c = flora.add('dandelion', x, G(x, z), z, { v: 0, scale: 0.9 + (i % 5) * 0.06 }),
        [wx, wz] = S.at([x, z]);
      let bare = 0;
      return {
        state: () => ({ blown: flora.state().blown, full: !bare && !c.gone }),
        step({ dt }) {
          if (bare > 0) {
            bare -= dt;
            if (bare <= 0) {
              flora.cell(c, 0);
              c.pick = true;
            }
          } else if (
            !c.gone &&
            movers(S).some(f => f.walking && Math.hypot(f.x - wx, f.z - wz) < (f === S.uni ? 0.4 : 0.3))
          ) {
            bare = 28 + (i % 7) * 3;
            flora.cell(c, 1);
            c.pick = false; // (a bare stalk is not picked: she would hold a clock)
            flora.blow();
            S.sfx.flutter();
            seeds.emit(wx, G(x, z) + c.H * 0.85, wz, 22);
          }
        }
      };
    });
    const flies = {
      vlinder1: butterfly(S, -12.4, 1.0, 'w1'),
      vlinder2: butterfly(S, 6.0, 2.4, 'w2', '#bba6ea', '#f6efe2'),
      vlinder3: butterfly(S, 61.0, 1.0, 'w3', '#f2c65c', '#e98f8f')
    };

    /* ---------------- planting, composed ----------------
       Oscar, 2026-11-27: flowers and tufts scattered at random over the whole lawn looked messy, and without them it is
       empty. So, the way a garden or a model is planted (and the way the toy-like Zelda islands and Animal Crossing do it):
         1. Things grow in patches, never singly. Between the patches the lawn is bare, and that bareness is the calm.
         2. A patch is a cut of other grass with ONE kind of flower in one family of colours: thick and tall in the middle,
            thinning out, a few tufts at its rim.
         3. Tall things (golden grass, trees) stand at the back and the sides. Trees stand in groves of two or three of one
            colour, with tufts at their feet; none where it would hide her on a path.
       Every patch is placed by hand here; only the places inside a patch are left to chance. */
    const rocky = (x, z, m = 0.35) =>
      onRock(x, z, m) || [STREAM, TARN].some(q => inPoly(q, x, z) || edgeDist(q, x, z) < m);
    const bare = (x, z) =>
      inPoly(GRASS, x, z) &&
      edgeDist(GRASS, x, z) > 0.35 &&
      !rocky(x, z) &&
      !inPoly(CORNP, x, z) &&
      !laid.some(o => inPoly(o, x, z) || edgeDist(o, x, z) < 0.25) &&
      !S.solids.some(q => Math.hypot(q.x - x, q.z - z) < 0.5);
    // flat stones from its door to the basin, a step apart
    for (const [i, [x, z]] of [[51.35, 9.5], [52.1, 8.75], [52.75, 7.8], [53.5, 6.95], [54.1, 5.95], [54.9, 5.1]].entries())
      root.add(slab(blob(x, z, 0.34 + (i % 2) * 0.05, 0.25, 940 + i, 12, 0.08), H_GRASS + 0.025, 0.025, P('#cfc6c0'), whiteEdge));
    // the outfit shop on its lawn, its front turned to the basin she comes from, and high grass behind and beside it: none before
    // the door, the window or on the way there (wildgrass.js, SHOPLAWN)
    const outfits = meadowShop(S, ...SHOP, H_GRASS, SHOP_TURN),
      highGrass = wildGrass(S, SHOPLAWN, {
        ok: (x, z) => {
          if (!inPoly(GRASS, x, z) || rocky(x, z, 0.3)) return 0;
          if (S.solids.some(q => Math.hypot(q.x - x, q.z - z) < (q.r || 0.2) + 0.2)) return 0;
          return byEdge(edgeDist(GRASS, x, z));
        },
        ground: G,
        hues: ['#58793c', '#789a4c', '#7f9f50', '#aac274'],
        fine: true,
        apart: 0.17,
        // (cornflowers)
        daisies: ['#6f8fd0', '#f0dc9a']
      });
    const spots = [],
      golden = [],
      R = rng(461);
    // the corn (corn.js CORN): rows running away from the camera, a stalk every 0.4 along them
    // and a round clearing (a coin in it). Each stalk bends away from whoever walks through and springs back; the ones
    // between her and the camera bow down out of its way
    const corn = cardField(S, { mais: CORN }, null, { sway: ['mais'], part: { kinds: ['mais'], r: 10 } });
    {
      const RC = rng(483),
        open = (x, z) =>
          Math.hypot((x - CLEAR[0]) / 1.3, (z - CLEAR[1]) / 1.05) < 1 ||
          HOLLOWS.some(([hx, hz, r]) => Math.hypot(x - hx, z - hz) < r);
      for (let x = -15.0; x < 5.0; x += 0.55)
        for (let z = -12.5; z < 10.5; z += 0.4) {
          const px = x + 0.32 * Math.sin(z * 0.72 + x * 0.21) + (RC() - 0.5) * 0.14,
            pz = z + (RC() - 0.5) * 0.12;
          if (inPoly(CORNP, px, pz) && !open(px, pz)) corn.add('mais', px, H_GRASS, pz, { scale: 0.88 + RC() * 0.22 });
        }
      corn.build();
    }
    // the field's own ground: a darker, furrowed green under the corn
    root.add(slab(CORNP, H_GRASS + 0.006, 0.004, paper('#9fae5c'), paper('#9fae5c')));
    // the hay: two rolled bales by the farmhouse, which she can push (farmbits.js), and a loose heap of it in the pasture,
    // where the cow walks
    const HAY = [29.8, -8.0];
    const yardBales = [
      [31.4, -17.3],
      [30.9, -16.0]
    ].map((home, i) => {
      const f = S.figure('baal' + i, BALE_END),
        roll = rollable(S, f, home, {}),
        [wx, wz] = S.at(home),
        nap = S.figure('hay-z' + i, ZED);
      f.onTap = roll.push;
      nap.g.visible = false;
      // (an animal may sleep on it, until somebody pushes it)
      const top = () => f.floatY + f.H * 0.93;
      S.perch('hay' + i, wx, G(...home) + BALE_END.size * 0.93, wz, {
        available: roll.atHome,
        land(a) {
          a.asleep = true;
          S.sfx.snore?.();
        },
        tap(a) {
          a.asleep = a.asleep === false;
          a.t = 0;
          if (a.asleep) S.sfx.snore?.();
          else S.sfx.peep();
        },
        leave() {
          nap.g.visible = false;
        },
        update(a, pet) {
          if (!roll.atHome()) {
            nap.g.visible = false;
            a.exit = { name: 'ground', x: wx - 0.9, z: wz + 0.5, y: G(home[0] - 0.9, home[1] + 0.5) };
            return false;
          }
          const snooze = a.asleep !== false;
          const k = (a.t % 1.8) / 1.8;
          a.tilt = snooze ? 0.08 + 0.045 * Math.sin(a.t * 3) : 0;
          a.y = top() + (snooze ? 0 : 0.28 * Math.sin(Math.min(1, a.t / 0.36) * Math.PI));
          nap.g.visible = snooze && k < 0.85;
          nap.x = wx + pet.W * 0.32 + k * 0.22;
          nap.z = wz + 0.06;
          nap.floatY = nap.y = a.y + pet.H * 0.85 + k * 0.52;
        }
      });
      return roll;
    });
    // the cow's hay, loose on the ground to run through: the straw flies up and comes down wherever it will in the pasture,
    // like the forest's leaves (leafpile.js); not into the mud, the shed's front or the milk table. And south-east of the
    // farm the rabbits' hill with its holes (bunnyhill.js)
    const strewn = (x, z) =>
      x < 33 && inPoly(PASTURE, x, z) && edgeDist(PASTURE, x, z) > 0.35 && Math.hypot(x - 30.0, z + 3.9) > 0.8;
    const hay = leafPiles(S, [[HAY[0], HAY[1], 180, 1.65]], G, strewn, HAYSTRAW);
    const rabbits = bunnyHill(S, root, G);
    // the farm's small things to do (farmbits.js): ripe cobs at the corn's edges (near the bridge, at the clearing and
    // facing the ewe's patch), the calf's bottle on its table in the pasture, a round bale that rolls, and in the corn the hen on her nest and the shy rabbit
    const corncobs = cobs(S, [
      [-7.5, 1.3, 0.86],
      [-4.4, -1.8, 0.8],
      [3.35, -2.3, 0.84],
      [3.2, 2.0, 0.9]
    ]);
    // (the little table in the pasture with the calf's bottle on it)
    const MILKTABLE = [30.0, -3.9];
    const tableTop = milkTable(S, root, MILKTABLE, G(...MILKTABLE)),
      PAILSPOT = [MILKTABLE[0] + 0.92, MILKTABLE[1] + 0.06];
    // (the bottle and the brush on it, the pail with food beside it: carebits.js)
    const theBrush = brush(S, [MILKTABLE[0] + 0.24, MILKTABLE[1] + 0.06, tableTop]),
      thePail = pail(S, [...PAILSPOT, G(...PAILSPOT)]),
      calfBottle = together(bottle(S, [MILKTABLE[0] - 0.34, MILKTABLE[1], tableTop], field.kalf), theBrush, thePail);
    // (the bale: straw for under the strawberries, at the back of the field)
    const rollBale = bale(S, [22.3, -14.2]);
    // by the bridge, before the corn: somebody who holds up a stalk of it (cornprop.js)
    const prop = cornProp(S, [-11.7, -0.45], corn);
    const hens = cornHens(S, NEST, corn, -0.98); // (the turn of the corn's lens, `maisbrug`)
    const bunny = cornBunny(S, BUNNY, corn);
    // the first time, with the egg: the lamb is lost in the corn, and its mother calls at the gate in the hedge. Bring her
    // the lamb and she butts the gate open; the two go up into their pasture (corn.js). Any other time the gate stands open
    const STORY = !new URLSearchParams(location.search).has('set'),
      firstTime = () => STORY && S.quest.stage === 'ei';
    const lambLost = lostLamb(S, herd.lam, corn, {
      set: 'wei',
      mother: herd.schaap,
      // (in four parts of the field: two deep in the north, two near the south shore)
      spots: [
        [-9.6, -6.6],
        [-1.4, -6.8],
        [-8.2, 5.9],
        [0.8, 5.0]
      ],
      lost: firstTime,
      found: () => !!S.gear.lambFound,
      onFound: () => {
        S.gear.lambFound = true;
        S.save();
      }
    });
    const eweGap = ewePath(S, {
      set: 'wei',
      ewe: herd.schaap,
      lamb: herd.lam,
      // (on the patch's level grass: nearer the gate the ground rises and hid her back feet. Oscar, 2026-12-24)
      gap: [GATE[0] - 2.05, GATE[1] + 0.25],
      home: EWE_HOME,
      route: [[GATE[0] + 1.4, GATE[1] - 0.1], [12.9, -0.5], [20.0, -1.3], [31.8, -1.6], EWE_HOME],
      gate,
      gateAt: GATE,
      wall: gateWall,
      waiting: () => firstTime() && !S.gear.lambHome,
      found: () => !!S.gear.lambFound,
      onHome: () => {
        S.gear.lambHome = true;
        S.save();
      }
    });
    // the kitchen garden (farm.js): the well, the can, three rows to sow, the scarecrow at their back; what she pulls
    // goes in the soup pot by the kitchen door (soup.js). (The village's vegetable garden until Oscar had it moved here,
    // 2026-12-22)
    // (asleep in the shade of the yard's big tree)
    const BARROW = [19.8, -14.9],
      STOVE = [18.6, -2.6];
    const moestuin = farm(S, {
        tag: 'wei-',
        can: [21.2, -6.9],
        well: theWell,
        // (every row of the field, a hole each three quarters of a step from end to end)
        rows: ACRE.rows.map(gz => [15.7, gz]),
        xs: ACRE.rows.map(r => {
          const a = ACRE.side(r, -1) + 0.62,
            b = ACRE.side(r, 1) - 0.62,
            n = Math.round((b - a) / 0.75);
          return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n - 15.7);
        }),
        bed: false,
        lie: (x, z) => [ACRE.bend(x), soil(x, z + ACRE.bend(x)) - 0.02 - G(15.7, -6.4) - 0.05],
        y: G(15.7, -6.4) + 0.05,
        // (a few vegetables all over the field, the rest is hers to water)
        field: {
          grown: [
            [0, 0.25],
            [1, 0.8],
            [2, 0.35],
            [2, 0.95],
            [3, 0.08],
            [4, 0.62],
            [5, 0.3],
            [5, 0.85]
          ],
          sprouts: [
            [1, 0.3],
            [3, 0.68],
            [4, 0.15],
            [5, 0.55]
          ],
          pours: 6,
          soil,
          busy: () => fieldSprinkler.state().mode === 'held'
        }
      }),
      crow = scarecrow(S, 15.7, G(15.7, -13.0), -13.0),
      thePot = soupPot(S, { at: STOVE, y: G(...STOVE), farm: moestuin });
    // the sprinkler, in the big barn (sprinkler.js, as the one in the village's shed): put down in the field, every hole
    // round it comes up by and by
    const inField = (x, z, m = 0) => {
        const r = z - ACRE.bend(x);
        return r > ACRE.z[0] + m && r < ACRE.z[1] - m && x > ACRE.side(r, -1) + m && x < ACRE.side(r, 1) - m;
      },
      fieldSprinkler = sprinkler(S, {
        name: 'veldsproeier',
        shed: theBarn,
        door: [27.2, -16.3],
        look: [26.4, -16.1],
        inside: theBarn.on,
        y: (x, z) => (inField(x, z) ? soil(x, z) : G(x, z) + 0.01),
        slow: 0.3,
        land(x, z) {
          moestuin.wet(...S.at([x, z]));
          return inField(x, z, -0.1);
        },
        // (in the field it stands in a furrow, between the plants; not in the one the farmer hoes)
        settle([x, z]) {
          if (!inField(x, z)) return [x, z];
          const r = z - ACRE.bend(x),
            furrows = ACRE.rows.map(q => q + 0.55).filter(q => Math.abs(q - FURROW) > 0.1);
          return [x, furrows.sort((a, b) => Math.abs(a - r) - Math.abs(b - r))[0] + ACRE.bend(x)];
        },
        ok: (x, z) => bare(x, z)
      });
    S.tap(theBarn.g, fieldSprinkler.shedTap, 'boerenschuur');
    // (right at the end of her rows, so it is filled in two steps from the soil)
    const KATAPULT = [22.0, -3.7];
    laid.push(
      blob(15.7, -6.5, 1.9, 1.8, 612, 24, 0.05),
      blob(...STOVE, 0.9, 0.5, 613, 16, 0),
      blob(...KATAPULT, 1.3, 0.65, 614, 16, 0)
    );
    // the gardener dozes in his wheelbarrow at the end of his rows (from the village: Oscar, 2026-12-22, "probably
    // better off in the farm area in meadow"). Only water wakes him
    folk.tuinman = gardener(S, BARROW[0], BARROW[1], moestuin);
    // the farm's peacock, strutting along the house and barn; it spreads its tail when she taps it, a second tap and it
    // turns right round (farm-jokes.js), and now and then it opens by itself (kept north of the picnic's seats)
    const pauw = proud(
      S,
      wanderer(
        S,
        ANIMALS2.pauw,
        [
          [25.2, -16.2],
          [27.4, -15.6],
          [29.8, -15.2],
          [27.4, -15.6]
        ],
        'erfpauw',
        () => S.sfx.peep()
      )
    );
    // the catapult between the field and the pasture (catapult.js): its vegetables come down on these spots, clear of the
    // bottle's table, the hay and the mud, and whoever is nearest in there walks to each and eats it
    const katapult = catapult(S, {
      at: KATAPULT,
      yaw: 0.35,
      y: G(...KATAPULT),
      root,
      farm: moestuin,
      spots: [
        [28.3, -3.5],
        [28.4, -4.9],
        [28.2, -6.4],
        [29.7, -5.6],
        [30.2, -6.4],
        [31.2, -5.6],
        [31.5, -7.0],
        [31.6, -8.3],
        [31.7, -3.6],
        [32.8, -6.6],
        [33.2, -3.9]
      ],
      pigSpots: [
        [34.1, -4.7],
        [35.4, -4.5],
        [36.4, -5.6],
        [34.3, -6.4],
        [35.5, -5.7]
      ],
      eaters: () => {
        // (at night they sleep)
        if (S.eve() > 0.5) return [];
        const [ox, oz] = S.at([0, 0]);
        return [
          field.piglet,
          field.piglet2,
          field.kalf,
          field.koe,
          herd.schaap,
          herd.schaap2,
          herd.lam,
          herd.varken
        ].filter(
          q =>
            !abed.has(q) &&
            !pen.has(q) &&
            !stroll.has(q) &&
            !q.f.perched &&
            !q.f.away &&
            inPoly(PASTURE, q.f.x - ox, q.f.z - oz) &&
            !q.state?.().friend &&
            !q.busy?.() &&
            !q.joke?.state?.().phase &&
            !calfBottle.still(q.f)
        );
      }
    });
    // the long table in the yard and the baker who would like a cake on it (yardfeast.js)
    const feast = yardFeast(S, {
      root,
      at: TABLE,
      y: G(...TABLE),
      bake,
      baker: folk.bakker,
      flute: folk.fluitist,
      farmer: stepFieldFolk.farmer,
      boys: stepFieldFolk.players.map(p => p.f),
      herd: () => [
        ...(home()
          ? [
              ['ewe', herd.schaap.f, () => S.sfx.bleat()],
              ['lamb', herd.lam.f, () => S.sfx.lamb()]
            ]
          : []),
        ['ewe2', herd.schaap2.f, () => S.sfx.bleat()],
        ['cow', field.koe.f, () => S.sfx.moo()],
        ['calf', field.kalf.f, () => S.sfx.calf()],
        ['pig', field.piglet.f, () => S.sfx.oink()],
        ['donkey', ezel.f, () => S.sfx.heehaw()],
        ['foal', ezelkind.f, () => S.sfx.heehee()],
        ['peacock', pauw.f, () => S.sfx.peep()],
        ['hen', field.erfkip.f, () => S.sfx.cluck()],
        ['hen2', field.erfkip2.f, () => S.sfx.cluck()]
      ],
      pig2: field.piglet2.f,
      may: () => S.eve() < 0.4 && !stormNight?.dark() && !abed.state().modes.some(m => m !== 'out')
    });
    // at night they all sleep in the shed, close together (bedtime.js): [who, its bed (from the middle of the shed's front),
    // which way it looks, its first lying drawing, its sound], the ones at the back first
    let stormNight = null;
    // by day the little ones play with her baby unicorn when she comes by (pengames.js)
    const pen = penGames(S, {
      pen: PASTURE,
      kids: () => [
        [herd.lam, () => S.sfx.lamb()],
        [field.kalf, () => S.sfx.calf()],
        [field.piglet2, () => S.sfx.oink()],
        [field.piglet, () => S.sfx.squeak()]
      ],
      cow: field.koe,
      can: q =>
        !abed.has(q) &&
        !stroll.has(q) &&
        !q.f.perched &&
        !q.f.away &&
        !q.busy?.() &&
        !q.errand?.() &&
        !q.joke?.state?.().phase &&
        !calfBottle.still(q.f) &&
        inPoly(PASTURE, q.f.x - S.at([0, 0])[0], q.f.z - S.at([0, 0])[1]),
      may: () => home() && !stroll.on() && !ezelkind.playing() && S.eve() < 0.4 && !calfBottle.state().held && !stormNight?.dark()
    });
    const home = () => eweGap.state().phase === 'home',
      abed = bedtime(
        S,
        stable,
        [
          // (for a night with guests: the cow in the middle, for them to lie against)
          [field.koe, [0.72, -1.75], 1, 7, 'moo', null, [0.02, -1.2]],
          [herd.schaap, [-0.92, -1.2], 1, 5, 'bleat', home, [-1.12, -1.45]],
          [field.kalf, [0.08, -1.15], -1, 8, 'calf', null, [0.95, -1.7]],
          [herd.schaap2, [1.02, -0.68], 1, 5, 'bleat', null, [1.3, -1.25]],
          [herd.lam, [-0.72, -0.62], 1, 4, 'lamb', () => home() && !stormNight?.has(herd.lam)],
          [herd.varken, [-0.02, -0.24], 1, 4, 'oink', () => !herd.varken.busy(), [-1.2, -1.05]],
          [field.piglet, [0.62, -0.22], 1, 8, 'oink', null, [1.02, -0.42]],
          [field.piglet2, [1.12, -0.2], -1, 8, 'oink', null, [1.42, -0.62]]
        ],
        calfBottle
      );
    // the flute player's walk: up the path, along the lane past the pasture's gate, round between the bale and the play lawn
    // and home; the animals wait beside it where he comes by (fluitwalk.js)
    const stroll = fluteWalk(S, {
      player: folk.fluitist,
      // (west of the lavender beside the path, and not as far as the tumble bar)
      way: [
        [17, 10.3],
        [19.3, 10],
        [21.1, 8.7],
        [22.4, 6.6],
        [22.1, 4.6],
        [22.0, 2.6],
        [22.1, 0.8],
        [23.2, -0.7],
        [25.6, -1],
        [29.4, -0.9],
        [31.9, -0.8],
        [32.75, -0.15],
        [32.2, 0.65],
        [31.2, 1.3],
        [29.5, 1.75],
        [27.5, 1.4],
        [24.6, 1.2],
        [22.8, 1.2],
        [22.0, 2.4],
        [22.0, 4.5],
        [22.2, 6.5],
        [21.0, 8.6],
        [19.2, 9.9],
        [17, 10.3]
      ],
      row: [
        { q: field.piglet, at: [23.5, 5.6], say: () => S.sfx.oink(), v: 2.6 },
        { q: field.piglet2, at: [23.6, 4.6], say: () => S.sfx.squeak(), v: 2.6 },
        { q: herd.lam, at: [23.4, 0.7], say: () => S.sfx.lamb(), v: 2.4 },
        { q: herd.schaap, at: [24.9, -2.2], say: () => S.sfx.bleat(), v: 2.2 },
        { q: herd.schaap2, at: [26.6, -2.0], say: () => S.sfx.bleat(), v: 2.2 }
      ],
      can: q =>
        !abed.has(q) &&
        !pen.has(q) &&
        !stormNight?.has(q) &&
        !q.f.perched &&
        !q.f.away &&
        q.f.g.visible &&
        !calfBottle.still(q.f) &&
        ((q !== herd.schaap && q !== herd.lam) || home()),
      may: () => S.eve() < 0.4 && !stormNight?.dark(),
      still: g => calfBottle.still(g),
      busy: () => feast.has(folk.fluitist.f)
    });
    // groves of umbrella trees (paper.js umbrella), two or three together, at the back, never in a row and never at the
    // rock; none along the south shore (there they stand between the camera and her); a few tufts at their feet
    const LONE = [
      [14.8, -17.4, 1.05],
      [17.8, -19.4, 1.15],
      [31.2, -22.0, 0.95], // behind the farmhouse and barn
      [36.6, -17.4, 1.0],
      [20.4, -17.0, 1.5] // the yard's own tree, beyond the long table
    ].map(([x, z, r]) => [x, z, G(x, z), r]);
    LONE.forEach(([x, z, y, r], k) => {
      S.umbrella(x, z, y, r, ['#7f9d5e', '#6f9057', '#86a466'][k % 3], '#a3bf76', 470 + k);
      for (const dx of [-0.4, 0.35]) spots.push([x + dx, G(x + dx, z + 0.2), z + 0.2 + R() * 0.1, { tuft: true }]);
    });
    // (grass left standing at the field's rim and along the pasture's posts, where no scythe comes)
    {
      const RE = rng(533);
      for (let r = -11.9; r < -5.4; r += 0.55)
        for (const way of [-1, 1]) {
          if (RE() < 0.35) continue;
          const x = ACRE.side(r, way) + way * (0.22 + RE() * 0.2),
            z = r + ACRE.bend(x) + RE() * 0.2;
          spots.push([x, G(x, z), z, { tuft: true }]);
        }
      for (const [x, z] of [...EASTRUN, ...WESTRUN]) if (RE() < 0.4) spots.push([x, G(x, z), z + 0.12, { tuft: true }]);
    }
    let si = 0;
    const grass = meadow(S, spots.length, () => spots[si++] || null, 462, 0, ['#7f9d5e', '#8fb06c', '#86a466'], bunch);
    // golden grass in tufts along the back of each tier, where it never hides her
    for (const [cx, cz, h, n] of [
      [55.0, -9.3, H_T1, 4],
      [67.0, -8.4, H_T1, 4],
      [67.0, -12.6, H_T2, 4],
      [54.7, -12.9, H_T2, 3],
      [56.4, -13.6, H_T3, 3],
      [59.0, -15.0, H_TOPM, 2]
    ])
      for (let i = 0; i < n; i++) golden.push([cx + (i - n / 2) * 0.28 + R() * 0.1, h + 0.02, cz - R() * 0.25]);
    // (and in two clumps on the stream's west bank, a step back from the way)
    for (const [x, z] of [
      [37.85, 1.75],
      [37.62, 2.15],
      [37.5, 1.8],
      [37.5, 3.75],
      [37.62, 4.15],
      [37.35, 4.1]
    ])
      golden.push([x, H_GRASS, z]);
    for (const [x, y, z] of golden) flora.add('wheat', x, y, z, { scale: 0.75 + R() * 0.2 }); // (golden grass: wheat gone wild)
    // wild flowers in patches: poppies on the corn's ragged margin, as along a real field's edge; poppies on the knoll's
    // slope, lavender by the farmhouse's west wall and on the farm's south slope (every one picked, as before)
    {
      const RF = rng(497);
      const patch = (kind, cx, cz, rx, rz, n) => {
        for (let k = 0, tries = 0; k < n && tries < n * 6; tries++) {
          const a = RF() * 6.283,
            r = Math.sqrt(RF()),
            x = cx + Math.cos(a) * rx * r,
            z = cz + Math.sin(a) * rz * r;
          if (!bare(x, z)) continue;
          flora.add(kind, x, G(x, z) + 0.01, z, { scale: 0.85 + RF() * 0.3 });
          k++;
        }
      };
      patch('poppy', -13.3, -3.6, 0.6, 1.4, 14);
      patch('poppy', -2.6, 9.0, 1.4, 0.5, 14);
      patch('poppy', 2.9, -8.4, 0.9, 0.6, 10);
      patch('lavender', 23.4, 2.8, 0.65, 1.1, 18);
      patch('poppy', 10.1, -3.7, 0.75, 1.2, 18);
      // the basin under the mountain: poppies on its west side, lavender round the tarn's south
      patch('poppy', 58.2, 3.4, 1.0, 0.7, 14);
      patch('lavender', 63.4, 0.9, 0.9, 0.5, 12);
    }
    // the mountain's own planting (alpine.js; Oscar, 2026-12-22: "the mountains look kinda bland. Could have some flowers or
    // grassy things"): grass hanging over every rim, layers in the rock, and patches by hand. Bellflowers hang where a rim
    // is free, cushions sit on little shelves, ferns stand low in the wet gorge; pink alpine roses on the two lower ledges,
    // blue gentians higher up. Free of all of it: the climbing walls, the bridge's ends, the pillars, the goat's ledge
    {
      const [R1, R2, R3, R4, S1, S2, S3, S4] = RIDGES.map(r => r.pts),
        rocks = [...RIDGES, ...TIERS.map(([pts, h]) => ({ pts, h }))],
        WALLS = [
          [56.2, -5.4],
          [64.0, -8.9],
          [57.0, -12.0],
          [58.2, -13.6],
          // (and over the cave's mouth a drawing walks)
          [58.4, -12.2]
        ];
      turf(S, rocks, (x, z) => WALLS.some(([wx, wz]) => Math.abs(x - wx) < 0.62 && Math.abs(z - wz) < 0.8));
      turf(
        S,
        NEEDLES.map(({ pts, h }) => ({ pts, h, k: 0.55 }))
      );
      strata(S, rocks, H_GRASS);
      const trail = (pts, at, y, n, v, k = 1) => ({ kind: 'trail', pts, at, y, n, v, k }),
        cushion = (pts, at, y, v, k = 1, hang = false) => ({ kind: 'cushion', pts, at, y, v, k, hang }),
        fern = (pts, x, z, y = H_GRASS, k = 1) => ({ kind: 'fern', pts, at: [x, z], y, k }),
        N = x => [x, gN(x)],
        Z = x => [x, gS(x)];
      // (in the gorge she and the camera look east along the walls: what grows there turns to meet them)
      // (whole and clear of the rock, so a little smaller, and the ferns turned less: the stones between them stay free)
      const inGorge = q => ({
        ...q,
        k: q.k * (q.kind === 'trail' ? 1 : 0.85),
        turn: [q.kind === 'fern' ? -0.6 : -1, 0]
      });
      rockGarden(S, [
        // the gorge: ferns on wet stones at the water, bellflowers and cushions at her height and a little above, thicker towards the fall
        ...[39.9, 40.5, 42.6, 45.2, 45.8, 48.4, 49.1, 49.6].map((x, i) =>
          inGorge(fern(x < 43.6 ? R1 : x < 47.6 ? R2 : R3, x, gN(x), WATER + 0.06, 0.85 + (i % 3) * 0.12))
        ),
        ...[41.4, 44.2, 44.7, 47.0, 49.0, 50.6, 51.1].map((x, i) =>
          inGorge(fern(x < 43.8 ? S1 : x < 48 ? S2 : S3, x, gS(x), WATER + 0.06, 0.85 + (i % 3) * 0.12))
        ),
        inGorge(cushion(R1, N(41.6), 1.5, 0, 0.9, true)),
        inGorge(cushion(R2, N(44.4), 2.0, 1, 1, true)),
        inGorge(cushion(R2, N(46.8), 1.2, 0, 0.85)),
        inGorge(cushion(R3, N(48.6), 2.1, 2, 1, true)),
        inGorge(cushion(S1, Z(42.6), 1.9, 1, 1, true)),
        inGorge(cushion(S2, Z(45.6), 1.3, 2, 0.9, true)),
        inGorge(cushion(S2, Z(47.4), 2.3, 0, 1, true)),
        inGorge(cushion(S3, Z(49.9), 1.7, 1, 0.9, true)),
        inGorge(trail(R1, N(40.6), 4.2, 3, 0)),
        inGorge(trail(R2, N(45.6), 5.4, 3, 1, 1.1)),
        inGorge(trail(R3, N(49.0), 4.7, 3, 0)),
        inGorge(trail(S1, Z(41.6), 3.6, 2, 2)),
        inGorge(trail(S2, Z(46.4), 4.6, 3, 0, 1.1)),
        inGorge(trail(S3, Z(50.4), 4.0, 2, 1)),
        // out of the fall: the gorge's own end, on the left as she looks up at the mountain
        trail(R4, [53.9, -2.4], 5.6, 3, 0, 1.25),
        trail(R4, [54.2, -5.2], 5.6, 3, 1, 1.1),
        cushion(R4, [54.0, -3.6], 2.6, 1, 1.15, true),
        cushion(R4, [53.8, -1.7], 1.5, 2, 1),
        // and the ridge's south side, near the camera in that same look
        trail(S2, [47.2, 5.0], 4.6, 3, 0, 1.1),
        trail(S3, [49.5, 4.6], 4.0, 3, 1, 1.15),
        cushion(S3, [50.8, 4.6], 1.7, 0, 1.1, true),
        cushion(S3, [48.6, 4.8], 2.2, 2, 1),
        trail(S4, [52.2, 3.7], 4.3, 1, 2, 0.95),
        cushion(S4, [51.9, 4.0], 2.0, 1, 1, true),
        // the first ledges
        trail(T1W, [54.6, -5.8], H_T1, 2, 0),
        trail(T1W, [58.3, -5.7], H_T1, 2, 0, 0.9),
        // (beside the first wall on its west side: on the east side the monkeys climb)
        cushion(T1W, [55.2, -5.6], 1.5, 0, 0.9),
        trail(T1E, [63.0, -6.0], H_T1, 2, 2, 0.9),
        trail(T1E, [66.9, -5.8], H_T1, 2, 0),
        cushion(T1E, [65.4, -5.2], 1.6, 1, 1),
        // the second ledges
        // (its west face: the flowers over the bell's cave, flowercave.js)
        cushion(T2W, [57.6, -9.8], 4.7, 2, 1, true),
        trail(T2E, [67.3, -9.6], H_T2, 3, 1),
        // (on the two needles in the split)
        trail(NEEDLES[1].at(H_T2 + 0.1), [61.85, -11.0], H_T2 + 0.2, 1, 1, 0.75),
        cushion(NEEDLES[0].at(3.7), [60.1, -10.4], 3.7, 2, 0.9),
        fern(NEEDLES[0].at(H_GRASS), 59.8, -9.8, H_GRASS, 0.55),
        fern(NEEDLES[1].at(H_GRASS), 62.0, -9.8, H_GRASS, 0.6),
        cushion(T2E, [62.9, -9.9], 4.9, 0, 0.9),
        // and up to the top
        trail(T3, [55.8, -12.6], H_T3, 2, 0),
        trail(T3, [58.9, -12.4], H_T3, 2, 0, 0.9),
        trail(TOPM, [56.6, -13.8], H_TOPM, 3, 2),
        cushion(TOPM, [57.4, -13.6], 10.7, 0, 0.9)
      ]);
      // on the ledges: a patch of one flower each, out of the way of where she walks
      const RL = rng(523),
        ledge = (kind, h, cx, cz, rx, rz, n) => {
          for (let k = 0; k < n; k++) {
            const a = k * 2.4 + RL() * 0.5,
              r = Math.sqrt((k + 0.4) / n);
            flora.add(kind, cx + Math.cos(a) * rx * r, h + 0.02, cz + Math.sin(a) * rz * r, {
              scale: 0.9 + RL() * 0.3
            });
          }
        };
      ledge('alpenrose', H_T1, 54.8, -6.5, 0.55, 0.45, 8);
      ledge('alpenrose', H_T1, 66.7, -9.9, 0.6, 0.4, 8);
      ledge('gentian', H_T2, 66.3, -10.0, 0.7, 0.35, 11);
      ledge('gentian', H_T2, 54.3, -10.95, 0.5, 0.25, 7);
      ledge('gentian', H_T3, 56.0, -13.1, 0.35, 0.25, 6);
      // small umbrella trees, the meadow's own, where a ledge has a back corner to spare, and two on the ridge's skyline
      [
        [54.7, -8.0, H_T1, 0.75],
        [67.3, -10.8, H_T1, 0.7],
        [66.9, -12.3, H_T2, 0.8],
        // (the painter's shade)
        [53.85, -12.75, H_T2, 0.75],
        [52.6, -8.4, 7.0, 1.0],
        [53.2, -5.6, 5.6, 0.7],
        [45.4, -7.4, 6.6, 0.9]
      ].forEach(([x, z, y, r], k) =>
        S.umbrella(x, z, y, r, ['#7f9d5e', '#6f9057', '#86a466'][k % 3], '#a3bf76', 490 + k)
      );
      S.peak([52.6, -8.4, 1.1], 9.3); // (the tallest tree of the skyline)
    }
    // golden grass in tufts at the foot of the mountain's first face (at the back, where it never hides her)
    for (let x = 54.4; x < 68; x += 0.5 + R() * 0.5) {
      if ((x > 55.8 && x < 57.0) || (x > 58.8 && x < 62.8)) continue;
      let z = -6.2;
      while (onRock(x, z, 0.1) && z < -2.6) z += 0.1;
      if (!onRock(x, z, 0.08) && !inPoly(TARN, x, z)) flora.add('wheat', x, H_GRASS, z, { scale: 0.7 + R() * 0.25 });
    }
    flora.build();
    // the pictures of the way through the mountains: eastcam.js says where the camera is, from the farm's own picture to the
    // basin's and back (docs/islands/wei-east-plan.md, "The camera, stretch by stretch"). `hold`: a stick held ahead keeps her
    // going the same way while the camera turns
    const FARMPIC = { span: 14, tall: 9, rise: 0.34, riseTall: 0.42, ly: 0.8 },
      // (a wide lens from the south, high enough that the giant asleep in the south grass lies at the foot of the picture, and
      //  she shows over him. Low and close, looking up, it left him out and then hid her behind his face)
      BASIN = {
        span: 13,
        tall: 9,
        dist: 14,
        rise: 0.32,
        riseTall: 0.32,
        yaw: -0.15,
        ly: 1.9,
        fov: 42,
        dof: 0.35,
        range: 3
      },
      // behind the giant, and before him
      GIANT_N = [57.2, 2.6, 66.0, 6.4],
      GIANT_S = [56.4, 6.4, 66.4, 10.6],
      byGiant = () => {
        const x = girl.x - OX,
          z = girl.z - OZ;
        return [GIANT_N, GIANT_S].some(q => x > q[0] && x < q[2] && z > q[1] && z < q[3]);
      },
      // the shop's lawn, up to where she comes from: from the basin's own camera the hat would stand before her
      SHOPZONE = [43.5, 2.8, 56.4, 13.5],
      byShop = () => {
        const x = girl.x - OX,
          z = girl.z - OZ;
        return x > SHOPZONE[0] && x < SHOPZONE[2] && z > 3.4 && z < SHOPZONE[3];
      },
      // (nothing runs ahead in these two: the gorge has a camera of its own, right behind her, eastcam.js)
      KLOOF = { name: 'kloof', zone: [32.0, -3.6, CURTAIN_X, 3.2], ...FARMPIC, pad: 0, hold: true },
      VIEW = { name: 'uitzicht', zone: [CURTAIN_X, -4.9, 58.5, 3.4], ...BASIN, pad: 0, hold: true };
    const eastView = eastCam(S, {
      mid: gcz,
      arch: [52.2, -0.5],
      farm: FARMPIC,
      // (on her way to the outfit shop it is round to the shop's front already)
      basin: {
        ...BASIN,
        get yaw() {
          const k = clamp((girl.z - OZ - 1) / 2.4, 0, 1) * clamp((57.4 - (girl.x - OX)) / 2, 0, 1);
          return BASIN.yaw + (0.45 - BASIN.yaw) * k;
        }
      },
      back: () => stormNight.dark()
    });
    // a tap in the gorge: she goes to the stone nearest to where the finger points, wherever on the picture that is, on the
    // water, a rock wall or a flower; on the waterfall or past it she goes on through it (Oscar, 2026-12-24: with a trackpad
    // "it's hard to get onto the stone in the waterfall"). A tap at her own feet or nearer the camera: a stone back
    const gorgeTap = (cx, cy, hit, onHer) => {
      const gx = girl.x - OX,
        gz = girl.z - OZ,
        out = eastView.state().goal ? -1 : 1; // (which way the camera looks: 1 east, -1 west)
      if (S.playing() || Math.abs(girl.y || 0) > 1 || gz < -4.9 || gz > 4.6 || gx < 36.5 || gx > 59.5) return false;
      if (gx < 38.4 && Math.abs(gz - gcz(gx)) > 1.6) return false;
      const { from, to } = S.fingerRay(cx, cy),
        at = k => [0, 1, 2].map(i => from[i] + to[i] * k - [OX, 0, OZ][i]),
        toCurtain = (CURTAIN_X + OX - from[0]) / to[0],
        c = at(toCurtain),
        far = hit ? Math.hypot(...[0, 1, 2].map(i => hit.point.toArray()[i] - from[i])) : 1e9,
        // (the finger is on the water, or on what is seen through it)
        onFall =
          toCurtain > 0 &&
          toCurtain < far + 0.3 &&
          c[1] > -0.2 &&
          c[1] < ARCH &&
          Math.abs(c[2] - gcz(CURTAIN_X)) < ghw(CURTAIN_X) + 0.15,
        k = to[1] < -0.01 ? (H_GRASS + 0.09 - from[1]) / to[1] : 1e9,
        p = k < far ? at(k) : hit ? [hit.point.x - OX, hit.point.y, hit.point.z - OZ] : null,
        go = (x, z) => {
          S.walkThen(x + OX, z + OZ, () => {});
          return 'hold';
        };
      if (gx > CURTAIN_X + 0.7) {
        // in the basin: only the waterfall itself is the way back in
        if (!onFall || onHer) return false;
        const x = p && p[0] < CURTAIN_X - 0.5 ? clamp(p[0], 47, 51.4) : 48.4;
        return go(x, gcz(x));
      }
      const stones = gorgeWay.stones,
        near = x => stones.reduce((b, q, i) => (Math.abs(q.x - x) < Math.abs(stones[b].x - x) ? i : b), 0),
        mine = near(gx),
        feet = S.onScreen(girl.x, girl.y || 0, girl.z);
      if (onHer) {
        if (gx < 38.4) return go(stones[0].x, stones[0].z);
        const q = stones[mine + out];
        return q ? go(q.x, q.z) : out > 0 ? go(57.4, -1.2) : go(36.8, 0.2);
      }
      // (nothing under the finger, or the finger far up on the rock: as far as it goes that way)
      let x = p ? p[0] : out > 0 ? 99 : 0;
      // (the rock and the flowers right beside the fall, too: from halfway they hang before it)
      if (out > 0 && (onFall || (x > CURTAIN_X - 1.7 && p && p[1] > 0.5))) x = Math.max(x, CURTAIN_X + 2);
      if (gx < 38.4 && x < 38.6) return false;
      if (x > CURTAIN_X + 1.2) {
        // through the water: to the spot on the grass if that is where the finger is, else to where the mountain is seen
        const ok =
          theCurtain.state().open > 0.8 &&
          p &&
          p[0] > 53.4 &&
          p[0] < 59 &&
          Math.abs(p[2] + 0.8) < 2.6 &&
          S.heightAt(p[0] + OX, p[2] + OZ) === H_GRASS;
        return ok ? go(p[0], p[2]) : go(57.4, -1.2);
      }
      if (x < 38.6) {
        const h = p && p[0] > 30 ? S.heightAt(p[0] + OX, p[2] + OZ) : null;
        return h !== null && Math.abs(h) < 1 ? go(p[0], p[2]) : go(35.6, 0);
      }
      let i = near(x);
      if (i === mine) i = clamp(mine + (cy > feet[1] - 6 ? -out : out), 0, stones.length - 1);
      return go(stones[i].x, stones[i].z);
    };
    // the night in the shed (shednight.js): the first time out of the waterfall with the egg a storm comes up, and the lamb
    // brings them back to sleep with the animals
    stormNight = shedNight(S, {
      set: 'wei',
      lamb: herd.lam,
      bleat: () => S.sfx.lamb(),
      shed: stable,
      abed,
      first: firstTime,
      ready: home,
      way: gorgeWay,
      mid: gcz,
      fall: CURTAIN_X,
      nest: [NEST_AT[0], H_TOPM, NEST_AT[1]],
      eastPicture: () => eastView.now(),
      lookWest: () => eastView.west()
    });
    stable.stays(stormNight.keeps);
    // the waterfall over the gorge's end (gorge.js)
    const theCurtain = curtain(S, CURTAIN_X, gN(CURTAIN_X) - 0.05, gS(CURTAIN_X) + 0.05, WATER + 0.02, ARCH + 0.03, {
      others: () => [herd.lam.f, S.zus()].filter(f => f && f.out !== false)
    });
    // the island's ways, for a tap further off than she can see her way to (the whole of the gorge is in its picture)
    S.routes(
      [
        [-8, 1.6],
        [2.5, 0.4],
        [6.6, 0.4],
        [10.4, 0.2],
        [16.5, -0.6],
        [23.5, -0.4],
        [31.0, -0.4],
        [38.3, 0.4],
        ...[42.4, 46.4, 50.4, 52.6].map(x => [x, gcz(x)]),
        [55.6, -1.0],
        [60.6, -0.6],
        [23.9, -8.0],
        // round the giant's head to his face (from behind him a tap on him went to and fro for ever)
        [57.3, 3.4],
        [57.2, 6.6],
        [58.6, 8.4],
        [61.7, 8.1]
      ],
      [...Array.from({ length: 13 }, (_, i) => [i, i + 1]), [4, 14], [12, 15], [13, 15], [15, 16], [16, 17], [17, 18]]
    );
    jetty(S, 'wei', JETTY, [0, 1]); // a rustic jetty in the farm's south-east cove, with a box of flowers: the boat comes in here too (boat.js, jetty.js)
    // the climb (climbwall.js): four walls of small stones on the rock faces, one up each tier, zigzagging up: the first
    // up the west half's face out of the basin; over the rope bridge to the east half; the second up there; back west over
    // the pillars; the third and the last up to the top and the nest. Up there a tap on anything lower takes her all the
    // way down, wall by wall (Oscar, 2026-11-30: "getting down from the mountian is hard with tapping on small screen"),
    // and from below a tap on a wall or on a tier above takes her up to it. Or down the zipline (peak.js)
    const faceAt = (poly, x) => {
      let best = -99;
      for (let v = -20; v <= 0; v += 0.01) if (inPoly(poly, x, v)) best = v;
      return best;
    };
    const walls = [
      [56.2, T1W, H_GRASS, H_T1, 610],
      [64.0, T2E, H_T1, H_T2, 620],
      [57.0, T3, H_T2, H_T3, 630],
      [58.2, TOPM, H_T3, H_TOPM, 640]
    ].map(([x, poly, y0, y1, seed]) =>
      climbWall(S, {
        x,
        face: faceAt(poly, x),
        faceOf: q => faceAt(poly, q),
        y0,
        y1,
        seed,
        shot: { dist: 9.5, fov: 42 }
      })
    );
    const LEVELS = [H_GRASS, H_T1, H_T2, H_T3, H_TOPM];
    {
      const [mx0, mz0] = S.at([53.4, -16.6]),
        [mx1, mz1] = S.at([68.8, -4.8]);
      const onMountain = (x, z) => x > mx0 && x < mx1 && z > mz0 && z < mz1;
      const levelOf = y => {
        let k = 0;
        LEVELS.forEach((h, i) => {
          if (Math.abs(h - y) < Math.abs(LEVELS[k] - y)) k = i;
        });
        return k;
      };
      const here = () => levelOf(girl.y || 0);
      // (up on the gorge's rock, where only the unicorn's wings bring her: no way from there to the ledges but by air)
      const onRidge = () =>
        RIDGES.some(r => Math.abs((girl.y || 0) - r.h) < 0.4 && inPoly(r.pts, girl.x - OX, girl.z - OZ));
      // the first ledge and the second are each in two halves: the bridge joins the first's, the pillars the second's.
      // On a ledge, the half she is on, and across to the other ([from, to] the world's measure)
      const BRIDGE = [S.at([58.7, -7.5]), S.at([62.8, -7.5])],
        PILLARS = [S.at([58.6, -11.6]), S.at([63.4, -11.45])],
        westHalf = () => girl.x < S.at([60.75, 0])[0],
        across = ([a, b], toEast, then) => {
          const [p, q] = toEast ? [a, b] : [b, a];
          S.walkThen(p[0], p[1], () => S.walkThen(q[0], q[1], then, 0.35), 0.4);
        };
      // the wall up from ledge l starts on the east half of the first, the west half of the second; down to it, the other way
      const upSide = [null, 'east', 'west', null],
        downSide = [null, 'west', 'east', 'west', null];
      const onSide = (side, then) => {
        if (!side || (side === 'west') === westHalf()) return false;
        // (across on the bridge on the first ledge, over the pillars on the second)
        across(here() === 1 ? BRIDGE : PILLARS, side === 'east', then);
        return true;
      };
      // up, wall by wall, to tier `k`; then
      const upTo = (k, then) => {
        if (onRidge()) return;
        const l = here();
        if (l >= k) {
          if (then) then();
          return;
        }
        if (onSide(upSide[l], () => upTo(k, then))) return;
        walls[l].up(() => upTo(k, then));
      };
      const downTo = (k, then) => {
        if (onRidge()) return;
        const l = here();
        if (l <= k) {
          if (then) then();
          return;
        }
        if (onSide(downSide[l], () => downTo(k, then))) return;
        walls[l - 1].down(() => downTo(k, then));
      };
      toTop = then => upTo(4, then);
      // to the first ledge's west half, before the bell's cave but not into it
      toLedge = () => {
        if (onRidge()) return;
        const there = () => S.walkThen(CAVE[0] + 1.0 + OX, CAVE[1] + 1.4 + OZ, () => {});
        if (here() < 1) upTo(1, there);
        else if (here() > 1) downTo(1, there);
        else if (!onSide('west', there)) there();
      };
      // to the second ledge's west half, before the cave where drawings walk
      toPainter = () => {
        if (onRidge()) return;
        const there = () => S.walkThen(58.2 + OX, -11.3 + OZ, () => {}),
          west = () => onSide('west', there) || there();
        if (here() < 2) upTo(2, west);
        else if (here() > 2) downTo(2, west);
        else west();
      };
      walls.forEach((w, i) =>
        S.tap(
          w.hit,
          hit => {
            if (S.playing()) return;
            const l = here();
            if (l <= i) upTo(i + 1);
            // (from the ledge above: the wall's top rung is right under her feet on the picture. Only well down it means down)
            else if (!hit?.point || hit.point.y < LEVELS[l] - 0.9) downTo(i);
            else S.walkThen(hit.point.x, w.top[1], () => {});
          },
          'klimwand' + (i + 1)
        )
      );
      // up on a ledge, where the finger is on the picture says what it is for (Oscar, 2026-12-24: "once we are on a higher
      // platform, it's really difficult to click in the right places to proceed. It often happens that I suddenly go back
      // down"). On her own ledge: walk there. Towards the next way up, or anywhere on it: she takes it (over the bridge or
      // the pillars, or up the wall). Down only when the finger is well below her feet, on ground that lies below her
      const NEXT = [null, { x: 60.75, z: -7.5, y: H_T1 + 0.4 }, { x: 61.0, z: -11.5, y: H_T2 + 0.3 }];
      S.screenTap((cx, cy, hit, onHer) => {
        if (gorgeTap(cx, cy, hit, onHer)) return 'hold';
        if (onHer) return false;
        const l = here();
        if (S.playing() || l === 0 || !onMountain(girl.x, girl.z) || onRidge()) return false;
        const tall = Math.min(innerWidth, innerHeight),
          feet = S.onScreen(girl.x, girl.y || 0, girl.z),
          p = hit?.point,
          h = p ? S.heightAt(p.x, p.z) : null,
          below = cy > feet[1] + tall * 0.09,
          other = () => !!upSide[l] && (upSide[l] === 'west') !== westHalf();
        // her own ledge, this half of it or the other
        if (p && h !== null && Math.abs(h - LEVELS[l]) < 0.4 && Math.abs(p.y - LEVELS[l]) < 0.4) {
          const there = () => S.walkThen(p.x, p.z, () => {});
          if ((l === 1 || l === 2) && p.x < S.at([60.75, 0])[0] !== westHalf())
            across(l === 1 ? BRIDGE : PILLARS, westHalf(), there);
          else there();
          return true;
        }
        // a ledge above
        if (p && h !== null && h > LEVELS[l] + 1 && p.y > LEVELS[l] + 0.5 && onMountain(p.x, p.z)) {
          sfx.hop();
          upTo(other() ? l + 1 : levelOf(h));
          return true;
        }
        // towards the next way up
        if (l < 4) {
          const goal = other()
              ? S.onScreen(...(q => [S.at([q.x, q.z])[0], q.y, S.at([q.x, q.z])[1]])(NEXT[l]))
              : S.onScreen(walls[l].foot[0], LEVELS[l] + 1.3, walls[l].foot[1] - 0.5),
            d = Math.hypot(cx - goal[0], cy - goal[1]),
            ux = goal[0] - feet[0],
            uy = goal[1] - feet[1],
            tx = cx - feet[0],
            ty = cy - feet[1],
            cos = (ux * tx + uy * ty) / ((Math.hypot(ux, uy) || 1) * (Math.hypot(tx, ty) || 1));
          if (d < tall * 0.16 || (!below && cos > 0.6)) {
            sfx.hop();
            if (other()) across(l === 1 ? BRIDGE : PILLARS, upSide[l] === 'east', () => {});
            else upTo(l + 1);
            return true;
          }
        }
        // well below her, on what lies below: down
        if (below && (!p || p.y < LEVELS[l] - 0.9)) {
          sfx.hop();
          const k = h === null ? 0 : Math.min(l - 1, levelOf(h));
          downTo(k, () => h !== null && Math.abs(h - LEVELS[k]) < 0.4 && S.walkThen(p.x, p.z, () => {}));
          return true;
        }
        // anything else, the sky or a crag beside her: a few steps that way on her own ledge
        const s = Math.sign(cx - feet[0]);
        for (const q of [1.6, 1.0, 0.5])
          if (
            S.heightAt(girl.x + s * q, girl.z) !== null &&
            Math.abs(S.heightAt(girl.x + s * q, girl.z) - LEVELS[l]) < 0.3
          ) {
            S.walkThen(girl.x + s * q, girl.z, () => {});
            break;
          }
        return true;
      });
      S.groundTap((wx, wz) => {
        if (S.playing()) return false;
        // (into the shed when she cannot go in: to its doorstep, not round by the ways outside the pen)
        const step = stable.doorstep(wx, wz);
        if (step) {
          S.walkThen(...step, () => {}, 0.5);
          return true;
        }
        const h = S.heightAt(wx, wz),
          l = here();
        if (h === null) {
          // (only from the mountain itself: high on the beach's dune or in the castle's court a tap beside the way sent her here)
          if (l === 0 || !onMountain(girl.x, girl.z) || onRidge()) return false;
          sfx.hop();
          downTo(0); // (a tap on the sea from up there: all the way down)
          return true;
        }
        const k = levelOf(h);
        if (k === l || Math.abs(LEVELS[k] - h) > 0.4) return false; // (her own tier, or the meadow's low rises: a walk)
        if (k < l && !onMountain(girl.x, girl.z)) return false;
        if (k > l && !onMountain(wx, wz)) return false;
        if (onRidge()) return false;
        sfx.hop();
        const go = () => S.walkThen(wx, wz, () => {});
        if (k > l) upTo(k, go);
        else downTo(k, go);
        return true;
      });
    }
    // the folded peaks behind the ledges, and the spring on the top that runs down a wooden flume into the tarn: the way
    // down as a treat (peak.js)
    crags(
      S,
      [
        [61.0, -15.6, 2.5, 10.4, 0, 0.42],
        // (lower than the top: at 15.2 it stood right before mama's stars and the castle; Oscar, 2026-12-24)
        [65.4, -16.6, 3.6, 8.6, 0, 0.42],
        [54.6, -15.4, 2.2, 9.2, 0.2, 0.4],
        [67.6, -14.4, 1.7, 8.6, 0, 0.5]
      ],
      [COL.rock2, COL.rock, COL.rock2]
    );
    const glide = waterSlide(
      S,
      [
        [59.2, H_TOPM + 0.12, -14.4],
        // (still level until it is past the top's edge: going down sooner, the grass there came up through the flume)
        [59.95, H_TOPM + 0.08, -14.15],
        [60.6, H_TOPM - 0.7, -13.7],
        [61.6, 9.9, -11.9],
        [63.2, 8.6, -9.4],
        [65.8, 7.5, -8.3],
        [67.7, 6.2, -7.0],
        [67.4, 4.7, -5.3],
        [66.3, 3.3, -4.55],
        [64.8, 2.1, -4.35],
        [63.7, 1.3, -3.7],
        [63.6, 0.8, -2.8],
        [64.2, 0.5, -2.2]
      ],
      {
        topY: H_TOPM,
        stand: [58.9, -14.5],
        into: [65.4, -1.65],
        ground: (x, z) => {
          // (no leg among the pillars she hops over, nor on the bridge)
          if (x > 58.4 && x < 63.6 && ((z > -12.6 && z < -10.5) || (z > -8.4 && z < -6.6))) return null;
          for (const [pts, h] of TIERS.slice().reverse())
            if (inPoly(pts, x, z)) return edgeDist(pts, x, z) > 0.5 ? h : null;
          return inPoly(TARN, x, z) ? null : H_GRASS;
        },
        up: then => (toTop ? toTop(then) : then()),
        sister: () => (herd.nest.state().waits ? S.zus() : null),
        sisterDown: () => herd.nest.sisterDown(),
        wet: () => {
          // (not while it is under water itself)
          if (!herd.otter.f.g.visible) return;
          herd.otter.f.hopV = 2.4;
          sfx.peep();
        }
      }
    );
    // (the otter in the tarn at its foot slides down it too)
    herd.otter.flume = glide;
    // for who comes flying: a few coins on each of the four little caps on the gorge's rock, in front of the tree if one
    // stands there. Nobody gets up there on foot. (Last of all: a coin is remembered by its number on the island)
    const CAPS = [
      [5.0, [40.7, -6.3], [41.4, -6.1]],
      [6.6, [44.8, -6.8], [45.5, -6.4], [46.2, -6.8]],
      [7.0, [52.0, -7.5], [52.6, -7.0], [53.1, -7.6]],
      [5.5, [45.3, 3.2], [45.9, 2.7], [46.4, 3.3]]
    ];
    for (const [y, ...at] of CAPS) for (const [x, z] of at) S.coinAt(x, z, y);
    return {
      // coming out of the waterfall the camera swings round her by the south-west, over the outfit shop: like a crane it goes up
      // for as long as the shop would stand between the two
      camOver: (cx, cz) => {
        const gx = girl.x,
          gz = girl.z,
          dx = cx - gx,
          dz = cz - gz,
          L = Math.hypot(dx, dz) || 1,
          sx = SHOP[0] + OX - gx,
          sz = SHOP[1] + OZ - gz,
          along = (sx * dx + sz * dz) / L,
          beside = Math.abs(sx * dz - sz * dx) / L,
          t = clamp((4.4 - beside) / 2, 0, 1) * clamp((along - 0.5) / 2, 0, 1) * clamp((L - along + 3.5) / 2, 0, 1);
        return (1 + Math.min(10, (4.8 * L) / Math.max(along, 2))) * t * t * (3 - 2 * t);
      },
      comes: 'level', // (a tap on anything here brings her to it: comeUp in paper.js)
      // from the air: anywhere on the rock, but not on the low ground behind it or in its clefts, where the rock stands between
      // her and the camera
      mayLand: (x, z) => x < 38.6 || z > -4.9 || (S.heightAt(x + OX, z + OZ) ?? 0) > 1,
      start: [W[0] + 3.6, W[1] - 0.3],
      uni: [W[0] + 2.65, W[1] + 0.2],
      shadow: { follow: 20 },
      back: BACK,
      sky: 2,
      pets: [...meadowFolk(), herd.schaap, herd.schaap2, herd.lam, herd.otter].map(c => c.f),
      step(e) {
        const { dt, tick, stepped } = e;
        stepFieldFolk(dt, f => calfBottle.still(f) || feast.has(f));
        bakery.step(e);
        outfits.step(e);
        highGrass.step(e);
        stable.step(e);
        katapult.step(e);
        stormNight.step(e);
        pen.step(e);
        abed.step(e);
        moestuin.step(e);
        theBarn.step(e.dt);
        theCoop.step(e.dt);
        mudSteps.step(e);
        fieldSprinkler.step(e);
        crow.step(e);
        thePot.step(e);
        if (!calfBottle.still(pauw.f) && !feast.has(pauw.f)) pauw.step(e);
        feast.step(e);
        if (!calfBottle.still(ezel.f) && !feast.has(ezel.f)) ezel.step(e);
        if (!calfBottle.still(ezelkind.f) && !feast.has(ezelkind.f)) ezelkind.step(e);
        tramp.step(e);
        bars.step(e);
        jump.step(e);
        for (const q of Object.values(field))
          if (!q.f.perched && !calfBottle.still(q.f) && !abed.has(q) && !pen.has(q) && !stroll.has(q) && !feast.has(q.f))
            q.step(e);
        corncobs.step(e);
        rollBale.step(e);
        for (const b of yardBales) b.step(e);
        hens.step(e);
        prop.step(e);
        bunny.step(e);
        lambFlower.step();
        theBalloon.step(e);
        bunch.step(e);
        grass.step(e);
        flora.step(e);
        corn.step(e);
        gate.step(e);
        lambLost.step(e);
        hay.step(e);
        rabbits.step(e);
        seeds.step(e);
        for (const q of [
          ...walls,
          ...lamps,
          ...mills,
          ...clocks,
          ...Object.values(flies),
          ...Object.values(folk),
          ...Object.values(herd)
        ])
          if (
            !q.f?.perched &&
            !calfBottle.still(q.f) &&
            !abed.has(q) &&
            !stormNight.has(q) &&
            !pen.has(q) &&
            !stroll.has(q) &&
            !feast.has(q.f)
          )
            q.step(e);
        gorgeWay.step(e);
        eastView.step(e);
        theCurtain.step(e);
        bridge.step(e);
        troop.step(e);
        bellCave.step(e);
        wallCave.step(e);
        pillarWay.step(e);
        glide.step(e);
        // (last, so that whoever drinks stays put whatever else moved them)
        calfBottle.step(e);
      },
      toys: {
        schuur: stable,
        katapult,
        slapers: abed,
        onweer: stormNight,
        weispel: pen,
        moestuin,
        veldsproeier: fieldSprinkler,
        modderstappen: mudSteps,
        boerenschuur: theBarn,
        kippenhok: theCoop,
        vogelverschrikker: crow,
        soeppan: thePot,
        ...flies,
        ...folk,
        ...herd,
        ...field,
        bakkerij: bake,
        picknick: feast,
        ezeltje: ezel,
        ezelveulen: ezelkind,
        trampoline: tramp,
        duikelrek: bars,
        strosprong: jump,
        ballon: theBalloon,
        bos: bunch,
        gras: grass,
        kledingwinkel: outfits,
        bloemen: flora,
        paardenbloem: clocks[0],
        pluis: seeds,
        mais: corn,
        hek: gate,
        hooi: hay,
        kolven: corncobs,
        voetballen: stepFieldFolk.play,
        raap: stepFieldFolk.turnip,
        grap: { state: () => Object.fromEntries(Object.entries(field).map(([k, q]) => [k, q.joke?.state()])) },
        fles: calfBottle,
        borstel: theBrush,
        voeremmer: thePail,
        rolbaal: rollBale,
        kippen: hens,
        steun: prop,
        maiskonijn: bunny,
        konijnen: rabbits,
        lamzoek: { state: () => ({ lost: lambLost.lost(), at: lambLost.at() }) },
        ooi: eweGap,
        stenen: gorgeWay,
        gordijn: theCurtain,
        oostcamera: eastView,
        brug: bridge,
        apen: troop,
        bloemengrot: bellCave,
        tekengrot: wallCave,
        pilaren: pillarWay,
        waterglijbaan: glide,
        duiken: { state: () => ({ found, snorkel: S.gear.snorkel, swimming: !!girl.swimming }) }
      },
      // (the picture runs ahead of her: `ahead` in paper.js)
      leads: true,
      shots: [
        // the mountain (docs/islands/wei-east-plan.md): on each ledge side-on and a little above, her own height kept (fy 1),
        // the top first (its zone inside the others)
        // the top first (its zone inside the others). `ax` and `fx`: it looks between her and the next way up, so that is
        // always in the picture (Oscar, 2026-12-24)
        ...[
          ['top', [54.5, -16.6, 61.5, -13.75], 58.2, 0.6, 1.0],
          ['berg3', [55.0, -13.75, 60.2, -12.05], 58.0, 0.6, 1.9],
          ['berg2w', [53.4, -16.6, 60.75, -9.6], 57.4, 0.55, 1.7],
          ['berg2', [60.75, -16.6, 68.8, -9.6], 59.0, 0.5, 1.4],
          ['berg1', [54.2, -9.6, 60.75, -4.9], 63.0, 0.55, 1.5],
          ['berg1oost', [60.75, -9.6, 68.8, -4.9], 63.8, 0.6, 1.6]
        ].map(([name, zone, ax, fx, ly]) => ({
          name,
          zone,
          ax: ax,
          fx,
          span: 9.5,
          tall: 7,
          dist: 10,
          fov: 42,
          // (the camera stands right before the rock: to either side only)
          ahead: 0.7,
          aheadNear: 0,
          rise: 0.14,
          riseTall: 0.2,
          ly,
          fy: 1,
          dof: 0.5,
          range: 2.5,
          pad: 0.3
        })),
        // up on the gorge's rock, where she can only come flying: from the south and well above, over the lower rock before her
        {
          name: 'kam',
          zone: [38.4, -15.6, 54.2, 7.4],
          when: () => (girl.y || 0) > 3,
          span: 13,
          tall: 9,
          rise: 0.42,
          riseTall: 0.55,
          ly: 0.4,
          fy: 1
        },
        // the gorge (Oscar, 2026-12-22: "the camera should really get sort of close and behind us"): low behind her, looking
        // east along the water between the rock walls
        KLOOF,
        VIEW,
        // the giant (Oscar, 2026-12-19: "we can also do somethign interesting with close up camera when near the giant"):
        // low and close, so he lies across the picture like a hill and she is small beside his face (mine)
        // behind him she would be hidden: from higher up, over his belly
        {
          name: 'reusachter',
          zone: GIANT_N,
          span: 8.5,
          tall: 6.5,
          dist: 11,
          fov: 42,
          rise: 0.75,
          riseTall: 0.85,
          ly: -0.3,
          pad: 0
        },
        { name: 'reus', zone: GIANT_S, span: 7.5, tall: 6, dist: 9, fov: 42, rise: 0.22, riseTall: 0.3, ly: 0.7, pad: 0 },
        // the basin: wide, the mountain behind
        {
          name: 'kom',
          ahead: 0.8,
          zone: [52.0, -4.9, 69.5, 11],
          // (a shot holds on to her as long as she is in its zone: by the giant it lets go of her)
          when: () => !byGiant() && !byShop(),
          ...BASIN
        },
        // the lawn south-west of the basin, where the outfit shop stands
        // (turned to its front, so that the door is in plain view all the way)
        { name: 'winkelwei', ahead: 0.6, zone: SHOPZONE, ...BASIN, span: 9.5, tall: 7, dist: 10, yaw: 0.45, ly: 1.9 },
        // close first, wide later (docs/islands/wei-v2-plan.md): from where the bridge lands and all through the corn the
        // camera stays low, close and turned, so the field feels big; only near its east way out does it swing back
        // (Oscar, 2026-12-24, a try: before, `maisbrug` ended at x -8.8 and a second lens `mais` took over to 4.3:
        // span 10, rise 0.24, riseTall 0.32, yaw -0.25, ly 1.1, min 6, dof 0.6). `pad` keeps it from flicking at the edge
        {
          name: 'maisbrug',
          zone: [-17, -14, 1.6, 12],
          span: 7.6,
          tall: 6,
          rise: 0.37,
          riseTall: 0.43,
          yaw: -0.98,
          ly: 0.63,
          pad: 0.6,
          soft: true,
          ahead: 0.6
        },
        // the ewe's patch: out of the corn the camera lifts a little and turns towards the gate in the hedge; over the hedge
        // only the farm's treetops and the farmhouse's roof
        { name: 'ooi', zone: [1.6, -8, 8.05, 8], span: 8.5, tall: 6.5, rise: 0.28, riseTall: 0.36, ly: 0.6 },
        // the farm: through the gate the camera rises and pulls back wide over its swells
        // in the yard the camera looks a little higher, so the roofs are in the picture
        { name: 'hof', zone: [4.0, -28, 41.0, -7.7], span: 14.5, tall: 9, rise: 0.33, riseTall: 0.42, ly: 1.7 },
        // (the patch's picture also in the two shore corners north and south of it, which fell to the widest one)
        { name: 'ooirand', zone: [1.6, -14, 8.6, 12], span: 8.5, tall: 6.5, rise: 0.28, riseTall: 0.36, ly: 0.6 },
        // (it ends where the gorge's camera begins; beside that, north and south of the way in, the same picture)
        ...[
          ['erf', [8.05, -7.7, 36.9, 11.4]],
          ['erfnoord', [36.9, -7.7, 38.8, -3.6]],
          ['erfzuid', [36.9, 3.2, 38.8, 11.4]]
        ].map(([name, zone]) => ({ name, zone, span: 14, tall: 9, rise: 0.34, riseTall: 0.42, ly: 0.8, pad: 0 })),
        { name: 'wei', span: 15, tall: 8.5, rise: 0.3 }
      ],
      spots: {
        ...herd.reus.spots,
        ballon: [BALLOON[0], G(...BALLOON) + 3.3, BALLOON[1]],
        bloemengrot: [56.1, H_T1 + 1.3, -9.65]
      },
      places: {
        start: [W[0] + 3.6, W[1] - 0.3],
        landing: [-13.7, 2.55],
        corn: CLEAR,
        farmer: [15.7, -2.6], // (before the field, where the way up from the lane ends)
        football: [29.3, 8.0],
        cross: [6.0, 0.4], // (the ewe's patch)
        gap: [GATE[0] - 2.9, GATE[1] + 0.2], // (before the ewe at the gate, on the patch's side)
        ridge: [GATE[0] + 2.0, GATE[1] - 0.1], // (inside the gate: the farm's first view)
        sheep: [31.8, -1.6],
        straw: [JUMP[0] - 1.6, JUMP[1] + 0.9],
        hill: [BARS[0] - 0.4, BARS[1] + 1.4], // (before the tumble bar)
        bakery: [HOUSE[0], HOUSE[1] + 2.0],
        hay: [HAY[0] + 1.3, HAY[1] + 0.5],
        trampoline: [TRAMP[0], TRAMP[1] + 1.7],
        donkey: [13.2, 7.4],
        cows: [28.6, -1.6],
        south: [19.5, 9.1],
        jetty: [6.3, 6.4],
        valley: [38.2, 0.4], // (the gorge's mouth, on the farm's side)
        gorge: [45.4, gcz(45.4) + 0.1],
        cave: CAVE, // (before the flowers that hide the bell's cave, on the first ledge)
        view: [53.6, -0.4], // (just out of the waterfall)
        fall: [48.4, gcz(48.4)], // (in the gorge, before the waterfall)
        basin: [60.6, 0.2],
        pool: [62.9, -1.2], // (the tarn's west bank)
        goat: [65.0, -6.9],
        bridge: [58.9, -7.6],
        pillars: [63.4, -11.4],
        top: [58.6, -14.3],
        far: [67.2, -0.4],
        giant: [61.7, 8.1],
        outfits: outfits.front, // (before the outfit shop's door)
        balloon: [BALLOON[0] + 1.1, BALLOON[1] + 0.9]
      }
    };
  }
};
