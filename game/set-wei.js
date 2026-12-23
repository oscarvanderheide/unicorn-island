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
//                    and she makes a cake at its door, bakeui.js), the windy knoll with the kite, the sheep's pasture, the
//                    cows' paddock, a hay heap with rabbits round it, the trampoline and the balloon. The beach's bridge leaves its south
//                    shore, the jetty a little cove in the south-east
//   the gorge        east of the farm the mountains rise from shore to shore, and one narrow gorge runs through them, a
//                    stream on its floor: she crosses it on fourteen stepping stones that each sing a note (in order they
//                    play a tune). At its end water pours off a rock arch across it: she walks through the curtain (it
//                    parts round her), and the bell's cave is tucked in the rock just before it (since 2026-12-22,
//                    docs/islands/wei-east-plan.md)
//   the basin        out of the curtain the camera looks up at the tall mountain. At its foot a meadow: the sleeping giant,
//                    a tarn with the otter, the painter, the goat up on the first ledge
//   the mountain     four tiers, a climbing wall up each, a rope bridge over a chasm and two rock pillars to hop across on
//                    the way; the nest on the top, and a zipline from there all the way down to the meadow
// Shapes are cut by hand; real ground, real trees and flowers; nothing here is a grey stand-in.
import { wanderer } from './candy.js';
import { CARDS3 } from './cards3.js';
import { ANIMALS } from './animals.js';
import { ANIMALS2 } from './animals2.js';
import { fieldFolk, TURNIP_AT, TURNIP_FIELD } from './fieldfolk.js';
import { TOPS, ploughed } from './turnipfield.js';
import { cornProp } from './cornprop.js';
import { trampoline } from './trampoline.js';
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
  grassMap,
  grassBump,
  clamp
} from './kit.js';
import { jetty } from './jetty.js';
import { cottage, meadow, bouquet, lantern, GROUND } from './props.js';
import { cardField } from './cardfield.js';
import { LAVENDER, POPPY, WHEAT, DANDELION } from './flowercards.js';
import { fluff, movers, flock } from './walkfx.js';
import { leafPiles } from './leafpile.js';
import { CORN, fieldGate, lostLamb, ewePath } from './corn.js';
import { cobs, bottle, bale, rollable, BALE_END, cornHens, cornBunny } from './farmbits.js';
import { kite, balloon } from './toys.js';
import { butterfly, pig } from './critters.js';
import { baker, painter, musician, gardener } from './folk.js';
import { yardFeast } from './yardfeast.js';
import { milking, strawberries } from './picnicfood.js';
import { barn, cowshed, henHouse, yardFence, cart } from './farmstead.js';
import { well, farm, scarecrow } from './farm.js';
import { soupPot } from './soup.js';
import { bakeryGame } from './bakeui.js';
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
import { hopWay, curtain, caveMouth } from './gorge.js';
import { ropeBridge, crags, waterSlide } from './peak.js';
import { monkeys } from './monkeys.js';
import { ALPENROSE, GENTIAN, turf, strata, rockGarden } from './alpine.js';

const H_SAND = -0.32,
  H_GRASS = 0,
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
      { c: [28.2, 9.9], u: [1, 1], half: 0.66, wood: '#c9a878', path: 0.6 } // the jetty (jetty.js, below), in the farm's south-east cove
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
        S.floor(h, pts);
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
    // The farm's ground: soft swells, no terraces (Oscar: the terraced ridge "feels .... weird and random"). The bank rises
    // from the ewe's patch to the hedge; behind it the land swells up to the windy knoll in the north-west (about 2), lies
    // level on a shelf for the farmhouse and the trampoline, and falls gently to the south shore and east to the valley,
    // where it meets the flat ground again. Worked out once on a grid (the set's measure) and read back between its points
    const PADS = [
      [22.5, -13.8, 9.0, 11.0], // the farmyard: house, barn, cowshed and the long table, level
      [16.7, 7.65, 1.3, 2.3], // the trampoline
      [13.0, 8.5, 1.3, 2.2], // the balloon beside it
      [28.9, -4.0, 1.65, 2.35], // level mud wallow
      [10.0, -13.2, 2.7, 4.2] // the strawberry patch, level (centre, flat out to, blended by)
    ];
    // the kite lies on the open south lawn, where the wind comes in off the sea (Oscar, 2026-12-22: it "doesnt feel right
    // near the farm house"; the knoll it had there is gone)
    // (just across the lane from the trampoline: balloon, trampoline and kite share one mown field along the shore)
    const KNOLL = [21.3, 8.2];
    const PLAYFIELD = blob(17.1, 8.35, 7.0, 2.35, 471, 48, 0.05);
    const swell = (x, z) =>
      0.72 +
      0.14 * Math.sin(0.55 * x + 0.3) * Math.cos(0.5 * z) -
      0.42 * ss((z - 1) / 9) +
      0.3 * bump(x, z, 21.0, -8.0, 6.5, 5.0) -
      0.32 * ss((x - 24) / 7);
    const rawFarm = (x, z) => {
      let h = swell(x, z);
      for (const [cx, cz, r0, r1] of PADS) {
        const d = Math.hypot(x - cx, z - cz);
        if (d < r1) h += (swell(cx, cz) - h) * (1 - ss((d - r0) / (r1 - r0)));
      }
      return h;
    };
    const G0 = [2.0, -29.0],
      GD = 0.2,
      GN = [Math.round((50.0 - G0[0]) / GD) + 1, Math.round((13.0 - G0[1]) / GD) + 1],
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
              ss((33.2 + 3.6 * ss((-z - 6) / 2) - x) / 3.6) *
              ss((edgeDist(SAND0, x, z) - 0.4) / 2.6);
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
    // (docs/islands/wei-east-plan.md) Its middle line bends a little, so its far end is not seen from its mouth; it is a
    // little narrower in the middle. The rock on each side is cut in pieces of different heights, a ragged skyline, each
    // reaching back to (and a little into) the sea. Just before the curtain at its east end a niche in the north wall
    // holds the mouth of the bell's cave (set-grot.js)
    const GC = [
        [32.6, 0.45],
        [36.4, 0.2],
        [39.2, -0.5],
        [42.0, -0.9],
        [44.6, -0.7],
        [46.2, -0.5],
        [47.6, -0.45]
      ],
      CURTAIN_X = 45.9,
      CAVE = [44.85, 0.5, 1.05]; // (the niche: its middle x, half its width, how deep)
    const gcz = x => {
      if (x <= GC[0][0]) return GC[0][1];
      for (let i = 0; i < GC.length - 1; i++)
        if (x <= GC[i + 1][0]) {
          const k = ss((x - GC[i][0]) / (GC[i + 1][0] - GC[i][0]));
          return GC[i][1] + (GC[i + 1][1] - GC[i][1]) * k;
        }
      return GC[GC.length - 1][1];
    };
    const ghw = x => 1.38 - 0.16 * Math.sin(((x - 33) / 14) * Math.PI),
      gN0 = x => gcz(x) - ghw(x),
      // (its west side slants open, so the camera in the gorge sees into it)
      gN = x => gN0(x) - (x < CAVE[0] + CAVE[1] ? CAVE[2] * clamp((x - CAVE[0] + CAVE[1] + 1.35) / 1.0, 0, 1) : 0),
      gS = x => gcz(x) + ghw(x),
      edge = (f, xa, xb) => {
        const out = [];
        for (let x = xa; x < xb; x += 0.2) out.push([x, f(x)]);
        // (the niche's east side straight up and down)
        for (const x of [CAVE[0] + CAVE[1]])
          if (x > xa && x < xb && f === gN) out.push([x - 0.001, gN(x - 0.002)], [x + 0.001, gN0(x)]);
        out.sort((a, b) => a[0] - b[0]);
        out.push([xb, f(xb)]);
        return out;
      };
    // [outline, height]: north, then south, west to east
    const RIDGES = [
      [
        [...edge(gN, 33.0, 37.8), [38.0, -6.4], [37.7, -11.2], [35.4, -10.6], [34.2, -9.6], [33.0, -8.9], [32.7, -4.0]],
        4.2
      ],
      [[...edge(gN, 37.4, 41.8), [42.0, -6.0], [41.8, -12.0], [39.6, -11.4], [37.5, -11.4], [37.3, -5.0]], 5.4],
      [[...edge(gN, 41.4, 45.2), [45.4, -6.5], [45.4, -14.2], [43.4, -12.6], [41.5, -12.2], [41.2, -5.5]], 4.7],
      [
        [...edge(gN, 44.9, 47.6), [48.0, -1.8], [48.2, -4.0], [47.9, -8.4], [47.4, -15.4], [45.2, -15.2], [44.7, -7.0]],
        5.6
      ],
      [[...edge(gS, 33.6, 38.0), [38.2, 5.9], [35.8, 6.6], [33.6, 7.2], [33.3, 3.2]], 3.6],
      [[...edge(gS, 37.6, 42.2), [42.4, 4.4], [39.4, 5.6], [37.4, 6.1]], 4.6],
      [[...edge(gS, 41.8, 45.4), [45.5, 4.3], [43.4, 4.3], [41.6, 4.7]], 4.0],
      // (the last one ends with the arch: out of the waterfall it is open to the south at once)
      [[...edge(gS, 45.2, 46.4), [46.5, 3.2], [45.2, 4.3]], 4.3],
      // a few higher crags on top, so the skyline is not a row of tables
      [blob(39.6, -7.6, 1.5, 1.8, 4731, 24, 0.12), 6.6],
      [blob(46.4, -8.6, 1.2, 2.2, 4732, 24, 0.12), 7.0],
      [blob(39.8, 3.2, 1.2, 1.1, 4733, 24, 0.12), 5.5],
      [blob(35.0, -6.6, 1.1, 1.4, 4734, 24, 0.12), 5.0]
    ].map(([pts, h]) => ({ pts, h }));
    // the stream between them, and the niche's floor
    const GORGE = [...edge(gN0, 32.6, 46.9), ...edge(gS, 32.6, 46.9).reverse()],
      NICHE = [
        [CAVE[0] - CAVE[1] - 0.33, gN(CAVE[0]) + 0.01],
        [CAVE[0] + CAVE[1] - 0.01, gN(CAVE[0]) + 0.01],
        [CAVE[0] + CAVE[1] - 0.01, gN0(CAVE[0] + CAVE[1]) + 0.95],
        [CAVE[0] - CAVE[1] + 0.01, gN0(CAVE[0] - CAVE[1]) + 0.95],
        [CAVE[0] - CAVE[1] - 1.3, gN0(CAVE[0] - CAVE[1] - 1.3) + 0.02]
      ];
    // the mountain's tiers (each [outline, height]): the first in two halves with a chasm between them (the rope bridge
    // crosses it), the second on each half (two rock pillars stand in the chasm between them), the third on the west half,
    // and the top on that. A climbing wall up each face (below)
    const T1W = blob(50.8, -9.6, 3.0, 4.2, 411, 13, 0.09),
      T1E = blob(59.0, -9.2, 3.2, 4.0, 412, 14, 0.09),
      T2E = blob(59.4, -11.2, 2.8, 2.4, 413, 12, 0.09),
      T2W = blob(51.2, -11.8, 2.2, 2.0, 414, 11, 0.09),
      T3 = blob(51.6, -13.4, 2.35, 1.35, 415, 10, 0.08),
      TOPM = blob(51.7, -14.6, 2.0, 1.05, 416, 10, 0.07),
      TIERS = [
        [T1W, H_T1],
        [T1E, H_T1],
        [T2E, H_T2],
        [T2W, H_T2],
        [T3, H_T3],
        [TOPM, H_TOPM]
      ],
      TARN = blob(59.5, -2.2, 2.0, 1.3, 412, 40, 0.05),
      NEST_AT = [51.2, -14.7];
    const onRock = (x, z, m = 0) =>
      [...RIDGES.map(r => r.pts), ...TIERS.map(t => t[0])].some(q => inPoly(q, x, z) || (m && edgeDist(q, x, z) < m));
    root.add(slab(SAND, H_GRASS, 0.87, MEADOW, edgeMat)); // (no beach round the meadow: the grass goes right to the water. Oscar: "i dont think we even need a coastline for meadow")
    {
      const CAP = paper('#b7bf72'),
        MOSS = paper('#a9b878');
      RIDGES.forEach(({ pts, h }, i) => {
        root.add(slab(pts, h, h + 0.9, P(i % 2 ? 'rock2' : 'rock'), P(i % 2 ? 'rock' : 'rock2')));
        root.add(slab(inset(pts, 0.3), h + 0.01, 0.01, CAP, CAP));
      });
      // the stream: pale water a little under the grass, foam round each stone (the stones are hopWay's, below)
      root.add(slab(GORGE, H_GRASS + 0.012, 0.012, P('water'), whiteEdge)); // (over the meadow's sheet, which runs under it)
      root.add(slab(NICHE, H_GRASS + 0.06, 0.2, P('rock2'), P('rock')));
      TIERS.forEach(([pts, h], i) => {
        root.add(slab(pts, h, h + 0.9, P(i % 2 ? 'rock2' : 'rock'), P(i % 2 ? 'rock' : 'rock2')));
        root.add(slab(inset(pts, 0.25), h + 0.01, 0.01, i === TIERS.length - 1 ? MOSS : CAP, CAP));
      });
      root.add(slab(TARN, H_GRASS + 0.02, 0.02, P('water'), whiteEdge));
      // the arch the curtain pours off, from rock to rock over the gorge
      const ax0 = CURTAIN_X - 0.45,
        ax1 = CURTAIN_X + 0.4;
      root.add(
        slab(
          [
            [ax0, gN0(ax0) - 0.6],
            [ax1, gN0(ax1) - 0.6],
            [ax1, gS(ax1) + 0.6],
            [ax0, gS(ax0) + 0.6]
          ],
          4.9,
          1.5,
          P('rock2'),
          P('rock')
        )
      );
    }
    // the cave's mouth in the niche's east side, dark, right beside the falling water: it looks west, at whoever comes over
    // the stones (set-grot.js is behind it)
    const MOUTH = [CAVE[0] + CAVE[1], gN0(CAVE[0] + CAVE[1]) - 0.5];
    caveMouth(S, MOUTH[0] - 0.04, H_GRASS + 0.06, MOUTH[1], 0.8, 1.25, -Math.PI / 2);

    S.sea({ land: [SAND], wavesUnderLand: true, x0: -34, x1: 92, z0: -52, z1: 38, deep: [230, 180, 0, 0], fine: 1.8 });

    // where she can stand: the first floor that holds the spot counts. (Each rock keeps her a step off its face from below:
    // she stood half inside it)
    // the cave's niche: at its back the door into the cave behind the waterfall (set-grot.js)
    S.floor(H_GRASS + 0.09, NICHE);
    // the gorge's fourteen stepping stones, each singing a note: in order from the farm they play "Twinkle, twinkle"
    // (Claude's); off them the stream (no floor: she cannot go in it)
    const TWINKLE = [523.3, 523.3, 784, 784, 880, 880, 784, 698.5, 698.5, 659.3, 659.3, 587.3, 587.3, 523.3];
    const gorgeWay = hopWay(
      S,
      TWINKLE.map((_, i) => {
        const x = 33.4 + i * 1.0;
        return [x, gcz(x) + (i % 2 ? 0.1 : -0.08), 0.37];
      }),
      H_GRASS + 0.09,
      { notes: TWINKLE, seed: 4800, reach: 0.95, mats: [P('stone'), P('rock')], depth: 0.2, width: 1.1 }
    );
    S.guide((ix, iz, own) => (own ? (gorgeWay.guide(ix, iz) ?? pillarWay.guide(ix, iz)) : null));
    S.floor(H_GRASS, GORGE).fn = () => null;
    // the mountain's two treats on the way up (peak.js): a rope bridge over the chasm between the first tier's halves, and
    // two rock pillars to hop across between the second's (the floors before the rock's, so they count there)
    const bridge = ropeBridge(S, [53.2, -7.5], [56.3, -7.5], H_T1);
    const pillarWay = hopWay(
      S,
      [
        [56.95, -11.45, 0.35],
        [55.65, -11.5, 0.36],
        [54.35, -11.55, 0.36],
        [53.05, -11.6, 0.35]
      ],
      H_T2,
      { seed: 4820, reach: 0.3, band: 0.6, depth: H_T2 + 0.9, mats: [P('rock2'), P('rock')], hop: 0.42, skip: [0, 3] }
    );
    S.door(
      'waterval',
      [MOUTH[0] - 0.8, gN(CAVE[0]), MOUTH[0] + 0.1, MOUTH[1] + 0.25],
      [CAVE[0] - 0.55, gN0(CAVE[0]) + 0.5],
      [0, 1],
      true,
      null
    );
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
            [21.4, -1.3],
            [24.6, -1.2],
            [28.2, -1.0],
            [31.2, -0.6],
            [33.4, -0.45]
          ],
          0.9
        ],
        [
          [
            [15.4, -1.2],
            [15.6, -2.1]
          ],
          0.54
        ],
        [[[21.4, -1.3], [20.2, -0.4], [19.2, 2.2], [19.6, 6.0], onBeach, toBeach], 0.8],
        [[[19.4, 4.6], [22.6, 6.0], [25.4, 7.6], onJetty, toJetty], 0.6]
      ],
      GORGE_TRACK = [
        [29.8, -0.4],
        [31.4, 0.2],
        [32.8, 0.45]
      ],
      // the farmyard, trodden all over before the farmhouse
      YARD = blob(22.6, -13.0, 7.2, 5.0, 431, 48, 0.05);
    FARM_TRACKS.push([GORGE_TRACK, 0.85]);
    // the cart track from the corn's gate into the yard and up to the front door
    FARM_TRACKS.push([
      [
        [12.4, -0.6],
        [18.8, -1.7],
        [20.1, -3.6],
        [20.0, -6.4],
        [20.4, -10.6],
        [19.6, -16.4]
      ],
      0.85
    ]);
    for (const [line, w] of FARM_TRACKS) laid.push(ribbon(line, w, 433));
    laid.push(YARD, NOTCHES[1].flare, NOTCHES[2].flare);
    // the brook: the gorge's stream, out of its mouth and south along the rock's foot to the sea (it never crosses the track)
    const BROOK = [
      [32.75, 0.9],
      [32.9, 2.2],
      [33.2, 3.4],
      [33.3, 4.05]
    ];
    {
      // Follow the actual shore across the width of the mouth.
      const bank = x => {
        let z = 3.5;
        while (z < 8 && inPoly(SAND, x, z)) z += 0.01;
        return z;
      };
      BROOK[BROOK.length - 1][1] = bank(33.3);
      const pts = ribbon(BROOK, 0.55, 476);
      for (const p of pts) if (p[1] > 3.5 && p[1] > bank(p[0]) - 0.18) p[1] = bank(p[0]);
      const lip = Array.from({ length: 12 }, (_, i) => {
        const x = 33.04 + i * 0.048;
        return [x, bank(x)];
      });
      root.add(
        slab(
          [
            ...lip,
            ...lip
              .slice()
              .reverse()
              .map(([x, z]) => [x, z - 0.12])
          ],
          0.013,
          0.91,
          P('water'),
          P('water')
        )
      );
      root.add(slab(pts, H_GRASS + 0.014, 0.014, P('water'), whiteEdge));
      laid.push(pts);
    }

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
          if (h !== h || !inPoly(SAND, x, z)) continue;
          id[i * GN[1] + k] = pos.length / 3;
          pos.push(x, h + 0.005, z);
          uv.push(x, -z);
          let d = Math.min(...FARM_TRACKS.map(([line, w]) => segD(line, x, z) - w / 2));
          if (inPoly(YARD, x, z) || inPoly(NOTCHES[1].flare, x, z) || inPoly(NOTCHES[2].flare, x, z)) d = -1;
          const t = d <= 0 ? 1 : 1 - ss(d / 0.14);
          c.copy(BASE).lerp(HIGH, ss(h / 1.8));
          if (inPoly(PLAYFIELD, x, z))
            c.lerp(MOWN[Math.floor((x + z * 0.25 + 100) / 1.2) % 2], ss(edgeDist(PLAYFIELD, x, z) / 0.25));
          c.lerp(WORN, t * 0.9);
          col.push(c.r, c.g, c.b);
        }
      for (let i = 0; i < GN[0] - 1; i++)
        for (let k = 0; k < GN[1] - 1; k++) {
          const a = id[i * GN[1] + k],
            b = id[(i + 1) * GN[1] + k],
            cc = id[i * GN[1] + k + 1],
            d = id[(i + 1) * GN[1] + k + 1];
          if (a < 0 || b < 0 || cc < 0 || d < 0) continue;
          if (G0[0] + i * GD < 32 && Math.max(pos[a * 3 + 1], pos[b * 3 + 1], pos[cc * 3 + 1], pos[d * 3 + 1]) < 0.008)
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
      for (const [i, run] of [
        [
          [26.2, -19.0],
          [29.0, -15.8],
          [29.0, -12.4]
        ],
        [
          [31.6, -12.3],
          [34.8, -12.0]
        ]
      ].entries())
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
    const PENS = [
        [13.1, -7.2, 18.7, -2.35, 15.6],
        [21.5, -7.2, 27.0, -2.35, 24.1]
      ],
      [PASTURE, PADDOCK] = PENS.map(([w, n, e, s]) => [
        [w, n],
        [e, n],
        [e, s],
        [w, s]
      ]);
    for (const [i, [w, n, e, s, gx]] of PENS.entries())
      yardFence(
        S,
        G,
        [
          [gx + 0.75, s],
          [e, s],
          [e, n],
          [w, n],
          [w, s],
          [gx - 0.75, s]
        ],
        437 + i
      );
    // the pens' grass a little paler, laid into the farm's ground by the planting below (nothing grows on it)
    laid.push(PASTURE, PADDOCK);
    {
      const { x, z } = TURNIP_FIELD;
      laid.push(rect(x[0], z[0], x[1], z[1]));
    }

    /* ---------------- things ---------------- */
    let bake = null; // the farmhouse's cake game (bakeui.js): a tap on the house, she goes to its door and makes a cake; it stands on a little table left of the door
    // the farmhouse on its level shelf at the back of the farm, looking south over the yard (it was the bakery: Oscar,
    // "farmhouse is fine"); the cake game is still at its door
    const HOUSE = [19.4, -18.6];
    const bakery = cottage(S, HOUSE[0], G(...HOUSE), HOUSE[1], null, {
      wall: '#f4ead6',
      roof: '#b85c45',
      door: '#5f7f4e',
      scale: 1.25,
      onTap: () => bake && bake.tap()
    });
    // the farm's other buildings and its yard (farmstead.js; docs/islands/wei-farmstead-plan.md): the barn joined to the
    // house, the cowshed north of the cows' paddock, the hen house and the kitchen garden on the west side, the well
    // between house and table, the cart by the gate; the fence along the yard's front from the knoll to the paddock
    barn(S, 23.4, G(23.4, -18.8), -18.8);
    cowshed(S, 30.2, G(30.2, -11.0), -11.0);
    henHouse(S, 11.6, G(11.6, -20.4), -20.4);
    const theWell = well(S, 14.2, G(14.2, -15.4), -15.4);
    S.solid({ x: 14.2, z: -15.4, r: 0.75 });
    cart(S, 27.4, G(27.4, -8.6), -8.6);
    // (no fence along the yard's front: with the pens just below it, two fences ran side by side. Oscar, 2026-12-22)
    bake = bakeryGame(S, bakery, [HOUSE[0], HOUSE[1] + 1.8], [HOUSE[0] - 1.9, HOUSE[1] + 1.9]);
    // the meadow's animals (Oscar: "meadow needs more animals"): a cow and her calf in their paddock, the goat up on the
    // mountain's first ledge, over the rope bridge (goats belong on rocks) (candy.js wanderer)
    // the yard's hens (farm-jokes.js): one's straw nest against the hen house, out of the way of its door; the other's
    // dust bath, a bare hollow in the grass beside it, where no grass grows
    const HENNEST = [10.5, -19.65],
      DUST = [9.3, -18.5];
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
      SHELF = [
        [59.7, H_T1 + 0.75],
        [60.75, H_T1 + 1.45],
        [59.85, H_T1 + 2.2]
      ],
      SHELVES = [[59.2, wallAt(59.2) + 0.9, H_T1], ...SHELF.map(([x, y]) => [x, wallAt(x) + 0.26, y])].map(
        ([x, z, y]) => [...S.at([x, z]), y]
      );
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
          [28.0, -2.7],
          [27.5, -3.6],
          [28.6, -2.5]
        ],
        'big',
        () => S.sfx.oink(),
        mudRoll(S, S.at([28.35, -3.3]))
      ),
      piglet2: wanderer(
        S,
        { ...RUNPIG, size: 0.35 },
        [
          [29.9, -3.0],
          [30.4, -4.0],
          [29.6, -2.4]
        ],
        'big2',
        () => S.sfx.oink(),
        wildLap(S, [...S.at([28.95, -3.85]), 1.75, 1.0])
      ),
      erfkip: wanderer(
        S,
        YARDHEN,
        [
          [11.8, -18.8],
          [13.4, -19.2],
          [12.6, -18.2]
        ],
        'erfkip',
        () => S.sfx.cluck(),
        layEgg(S, HENNEST, G(...HENNEST))
      ),
      erfkip2: wanderer(
        S,
        YARDHEN,
        [
          [9.6, -19.0],
          [10.2, -17.8],
          [9.2, -20.2]
        ],
        'erfkip2',
        () => S.sfx.cluck(),
        dustBath(S, S.at(DUST))
      ),
      koe: wanderer(
        S,
        CARDS3.koe,
        [
          [23.0, -5.6],
          [25.6, -6.1],
          [24.2, -6.5],
          [25.9, -5.3]
        ],
        'koe',
        () => S.sfx.moo(),
        lick(S)
      ),
      kalf: wanderer(
        S,
        CARDS3.kalf,
        [
          [22.6, -4.2],
          [23.4, -3.6],
          [22.4, -3.4]
        ],
        'kalf',
        () => S.sfx.moo(),
        learnToMoo(S, () => answer)
      ),
      geit: wanderer(
        S,
        CARDS3.geit,
        [
          [57.6, -6.4],
          [60.4, -6.6],
          [59.2, -7.7]
        ],
        'geit',
        () => S.sfx.bleat(),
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
    root.add(ploughed(TURNIP_FIELD, TURNIP_AT, G));
    const stepFieldFolk = fieldFolk(S, G);
    const TRAMP = [16.7, 7.65];
    const tramp = trampoline(S, TRAMP[0], G(...TRAMP), TRAMP[1]); // the farm's trampoline in the yard, on the southern lawn (trampoline.js)
    // the kite on the windy knoll's top: run up there and it climbs, the wind holds it (on the farm's lower ground it is too still)
    const theKite = kite(
        S,
        KNOLL[0] + 0.3,
        G(KNOLL[0] + 0.3, KNOLL[1] - 0.1),
        KNOLL[1] - 0.1,
        (wx, wz) => Math.hypot(wx - S.at(KNOLL)[0], wz - S.at(KNOLL)[1]) < 3.2
      ),
      // the balloon beside the trampoline, on the farm's south lawn, by the shore so it hides nobody behind it (Oscar,
      // 2026-12-22: "the hot air balloon should go to the area where the trampoline is"; it stood by the tarn)
      BALLOON = [13.0, 8.5],
      theBalloon = balloon(S, BALLOON[0], G(...BALLOON) + 0.03, BALLOON[1]),
      bunch = bouquet(S);
    // the meadow's flowers, wheat and dandelion clocks: cut-paper cards that turn to the camera, every one can be picked (cardfield.js)
    const flora = cardField(
      S,
      { lavender: LAVENDER, poppy: POPPY, wheat: WHEAT, dandelion: DANDELION, alpenrose: ALPENROSE, gentian: GENTIAN, knol: TOPS },
      bunch
    );
    const TABLE = [23.6, -12.4];
    const found = 0; // (the otter brought up the snorkel once; now it is in the beach's treasure, beach2.js)
    const folk = {
      bakker: baker(S, TABLE[0] - 1.75, TABLE[1], -1), // (at the long table's end)
      schilder: painter(S, 53.2, -2.9), // in the basin just out of the gorge, painting the mountain
      fluitist: musician(S, 'fluitist', PEOPLE2.fluitist, PROPS2.noot2, TABLE[0] + 1.95, TABLE[1] + 0.1, {
        // (at the long table's other end: the picnic's music)
        rim: [TABLE[0] + 2.0, TABLE[1] + 0.4, 2.0, 1.7],
        sound: () => S.sfx.song('jacques', 'flute'),
        play: [0, 1],
        rest: 2,
        end: 3,
        from: [0.45, 0.98],
        loop: 5.0,
        guests: () => [herd.schaap, herd.schaap2, herd.lam, field.piglet, field.piglet2]
      })
    }; // (not the otter: it lives in its pool, floating on its back, and has no legs to walk up the hill on; Oscar found it sliding there on its back)   // the baker by his door, the painter painting the waterfall (folk.js)
    let toTop = null; // (up the climbing walls to the top, wall by wall: set once the walls are built)
    const EWE_HOME = [15.6, -4.3];
    const herd = {
      schaap: sheep(S, EWE_HOME[0], EWE_HOME[1]), // (the lamb's mother: the first time she calls at the gate, corn.js ewePath; then she grazes in the pasture with it)
      schaap2: sheep(S, 17.4, -5.6, 'schaap2'),
      lam: befriend(S, lamb(S, EWE_HOME[0] - 0.65, EWE_HOME[1] + 0.2), {
        hop: 2.2,
        speed: 2.6,
        hello: () => S.sfx.peep()
      }),
      /* the meadow's companion: it bounds along after her (companion.js) */ otter: otter(
        S,
        60.5,
        -2.6,
        [
          [60.5, -2.6],
          [60.0, -2.9],
          [60.8, -2.2]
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
    // the pig, come over from the village's old farm (Oscar, 2026-12-20: the village's farm became vegetable gardens, "yes,
    // makes sense"): in its mud on the farm's lower lawn, between the track south and the jetty
    {
      const [mx, mz] = [28.9, -4.0];
      root.add(slab(blob(mx, mz, 1.3, 0.9, 87, 32, 0.06), G(mx, mz) + 0.02, 0.1, paper('#9c8f80'), paper('#8a7d6f')));
      laid.push(blob(mx, mz, 1.5, 1.1, 87, 32, 0.06));
      herd.varken = pig(S, mx, mz);
    }
    herd.reus = giant(S, 55.9, H_GRASS, 6.5); // the old giant asleep in the basin's south grass, under the mountain (giant.js)
    const CLEAR = [-5.8, -1.6]; // the corn's round clearing
    // who hides in the corn (farmbits.js): the hen's nest in the south of the field, the rabbit's three hiding places in
    // the north, each between two of the lamb's spots; a little hollow among the stalks for each
    const NEST = [-4.6, 5.6],
      BUNNY = [
        [-5.4, -6.4],
        [-3.2, -4.4],
        [-6.0, -3.4]
      ],
      HOLLOWS = [[...NEST, 0.8], ...BUNNY.map(([x, z]) => [x, z, 0.42])];
    for (const [cx, cz] of [[10.9, -7.6], [16.6, -4.4], [60.9, 3.6], CLEAR]) S.coinAt(cx, cz); // coins lying about: on the knoll's top, in the sheep's pasture, in the basin's far corner, in the corn's round clearing
    // a little hoard on the second ledge's west half, for who hopped the pillars to it
    for (const [x, z] of [
      [52.7, -10.5],
      [52.2, -10.2],
      [51.6, -10.1],
      [51.0, -10.2],
      [50.4, -10.4]
    ])
      S.coinAt(x, z);
    // the nest on the mountain's top, where the egg hatches once the sun is put to bed (hatch.js); then the girls hug the
    // baby, and from up there her mama's stars light up in the sky, and a shooting star falls away south (mountain.js)
    {
      herd.summit = summit(S, (x, z) => inPoly(TOPM, x - OX, z - OZ), [52.1, H_TOPM, -14.7], NEST_AT);
      herd.nest = nest(S, NEST_AT[0], H_TOPM, NEST_AT[1], {
        drop: 14.7,
        sun: [-0.4, 1.1, -8.6],
        sisterFrom: [53.0, -14.4], // (she comes running in over the top: no steps up there any more)
        toTop: then => (toTop ? toTop(then) : then()), // (a tap on the sun from lower down: up the walls first)
        sisterWall: () => walls[3], // (her sister climbs up the last wall for the hatching, and down it after the stars)
        beacon: true,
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
      [55.6, 2.9],
      [56.4, 2.6],
      [56.0, 3.5],
      [56.9, 3.4],
      [55.2, 3.7]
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
    // the farmer's field: young turnips in rows, and the enormous one among them (fieldfolk.js)
    {
      const RT = rng(485);
      for (const x of TURNIP_FIELD.rows)
        for (let z = TURNIP_FIELD.z[0] + 0.45; z < -2.9; z += 0.52) {
          const px = x + (RT() - 0.5) * 0.06,
            pz = z + (RT() - 0.5) * 0.1;
          flora.add('knol', px, G(px, pz) + 0.04, pz, { scale: 0.85 + RT() * 0.3 });
        }
    }
    const flies = {
      vlinder1: butterfly(S, -12.4, 1.0, 'w1'),
      vlinder2: butterfly(S, 6.0, 2.4, 'w2', '#bba6ea', '#f6efe2'),
      vlinder3: butterfly(S, 55.0, 1.0, 'w3', '#f2c65c', '#e98f8f')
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
      onRock(x, z, m) || [GORGE, TARN].some(q => inPoly(q, x, z) || edgeDist(q, x, z) < m);
    const bare = (x, z) =>
      inPoly(GRASS, x, z) &&
      edgeDist(GRASS, x, z) > 0.35 &&
      !rocky(x, z) &&
      !inPoly(CORNP, x, z) &&
      !laid.some(o => inPoly(o, x, z) || edgeDist(o, x, z) < 0.25) &&
      !S.solids.some(q => Math.hypot(q.x - x, q.z - z) < 0.5);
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
    // the hay: two rolled bales by the farmhouse, which she can push (farmbits.js), and a loose heap of it in the yard
    // where the rabbits are
    const HAY = [12.8, 4.4];
    const yardBales = [
      [27.0, -17.0],
      [25.9, -16.2]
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
    // the yard, a loose heap of hay to run through: the straw flies up and comes down wherever it will, like the forest's
    // leaves (leafpile.js). And rabbits in the grass round it that hop off when she comes, to chase round the heap and the
    // house (walkfx.js flock, as the village's pigeons)
    const yard = (x, z) =>
      x > 10.0 &&
      x < 15.6 &&
      z > 2.0 &&
      z < -4.4 &&
      inPoly(GRASS0, x, z) &&
      edgeDist(GRASS0, x, z) > 0.8 &&
      Math.hypot(x - HOUSE[0], z - HOUSE[1]) > 1.8 &&
      !(x > TABLE[0] - 4.2 && x < TABLE[0] + 2.6 && Math.abs(z - TABLE[1]) < 1.6) &&
      Math.hypot(x - TRAMP[0], z - TRAMP[1]) > 1.3 &&
      Math.hypot(x - BALLOON[0], z - BALLOON[1]) > 1.3 &&
      !inPoly(PASTURE, x, z) &&
      edgeDist(PASTURE, x, z) > 0.4;
    const hay = leafPiles(S, [[HAY[0], HAY[1], 120, 1.35]], G, yard, {
      shape: [
        [-0.1, -0.011],
        [0.09, -0.012],
        [0.105, 0],
        [0.09, 0.012],
        [-0.1, 0.011]
      ],
      cols: ['#e8cf7a', '#d9b95e', '#f0dc94', '#c9a44e'],
      mound: '#d8b862'
    });
    const rabbits = flock(
      S,
      'konijn',
      [
        [11.0, 3.4],
        [14.6, 3.2],
        [11.4, 5.8],
        [14.4, 5.6]
      ],
      yard,
      { shy: 1.5, speed: 3.2 }
    );
    // the farm's small things to do (farmbits.js): ripe cobs at the corn's edges (near the bridge, at the clearing and
    // facing the ewe's patch), the calf's bottle by the road, a round bale up on the knoll that rolls down
    // through the hay, and in the corn the hen on her nest and the shy rabbit
    const corncobs = cobs(S, [
      [-7.5, 1.3, 0.86],
      [-4.4, -1.8, 0.8],
      [3.35, -2.3, 0.84],
      [3.2, 2.0, 0.9]
    ]);
    const calfBottle = bottle(S, [22.95, -1.95, G(22.95, -1.95) - 0.02], field.kalf, [23.9, -2.75], [22.55, -2.0]);
    // (the bale lies against the strawberry patch's gate until she pushes it off: picnicfood.js)
    const BALE_HOME = S.gear.strawgate ? [12.6, -9.8] : [10.0, -11.1],
      rollBale = bale(S, BALE_HOME, { hay: [HAY[0], HAY[1], 0.8], onHay: () => hay.burst(0) });
    // by the bridge, before the corn: somebody who holds up a stalk of it (cornprop.js)
    const prop = cornProp(S, [-11.7, -0.45], corn);
    const hens = cornHens(S, NEST, corn);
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
      gap: [GATE[0] - 1.05, GATE[1] + 0.25],
      home: EWE_HOME,
      route: [[GATE[0] + 1.4, GATE[1] - 0.1], [12.9, -0.5], [15.6, -1.9], EWE_HOME],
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
    const BARROW = [19.7, -9.9];
    const moestuin = farm(S, {
        tag: 'wei-',
        can: [15.4, -13.6],
        well: theWell,
        rows: [-11.35, -10.4, -9.45].map(gz => [16.6, gz]),
        y: G(16.6, -10.4)
      }),
      crow = scarecrow(S, 17.9, G(17.9, -12.7), -12.7),
      thePot = soupPot(S, { at: [17.6, -14.6], y: G(17.6, -14.6), farm: moestuin });
    laid.push(blob(16.6, -10.4, 1.9, 1.8, 612, 24, 0.05));
    // the gardener dozes in his wheelbarrow at the end of his rows (from the village: Oscar, 2026-12-22, "probably
    // better off in the farm area in meadow"). A tap or a full can wakes him
    folk.tuinman = gardener(S, BARROW[0], BARROW[1], moestuin);
    // the farm's peacock, strutting along the house and barn; it spreads its tail when she taps it, a second tap and it
    // turns right round (farm-jokes.js), and now and then it opens by itself (kept north of the picnic's seats)
    const pauw = proud(
      S,
      wanderer(
        S,
        ANIMALS2.pauw,
        [
          [20.8, -16.2],
          [23.0, -15.6],
          [25.4, -15.2],
          [23.0, -15.6]
        ],
        'erfpauw',
        () => S.sfx.peep()
      )
    );
    // what the baker needs: milk from the cow and strawberries from the patch behind the bale (picnicfood.js)
    const TABLE_TOP = G(...TABLE) + 0.6,
      ask = () => feast?.ready();
    const melk = milking(S, {
        cow: field.koe,
        // (the milking place inside the paddock: her stool, the pail, and the cow standing over it at her hay)
        post: [25.46, -3.6],
        stool: [24.45, -3.7],
        stand: [25.55, -3.95],
        hay: [26.55, -4.0],
        G,
        y: G(25.3, -3.65),
        baker: folk.bakker,
        top: [TABLE[0] - 0.75, TABLE_TOP, TABLE[1]],
        onGiven: () => {
          S.gear.melk = true;
          S.save();
          ask();
        }
      }),
      aardbeien = strawberries(S, {
        at: [10.0, -13.2],
        y: G(10.0, -13.2),
        G,
        bale: rollBale,
        home: BALE_HOME,
        aside: [12.6, -9.8],
        fence: yardFence,
        baker: folk.bakker,
        top: [TABLE[0] + 0.75, TABLE_TOP, TABLE[1]],
        root,
        onGiven: () => {
          S.gear.aardbei = true;
          S.save();
          ask();
        }
      });
    laid.push(blob(10.0, -13.2, 2.3, 1.7, 613, 24, 0.05));
    // the long table in the yard and its picnic (yardfeast.js, docs/islands/wei-farm-picnic-plan.md, step one)
    const feast = yardFeast(S, {
      food: [melk, aardbeien],
      root,
      at: TABLE,
      y: G(...TABLE),
      bake,
      baker: folk.bakker,
      flute: folk.fluitist,
      boys: stepFieldFolk.players,
      sheep: [herd.schaap, herd.schaap2, herd.lam],
      others: [field.koe, field.kalf, field.piglet, field.piglet2]
    });
    // groves of umbrella trees (paper.js umbrella), two or three together, at the back, never in a row and never at the
    // rock; none along the south shore (there they stand between the camera and her); a few tufts at their feet
    const LONE = [
      [14.2, -23.4, 1.05],
      [19.6, -23.4, 1.15],
      [25.6, -22.6, 0.95], // behind the farmhouse and barn
      [30.8, -18.6, 1.0],
      [27.4, -14.6, 1.5] // the yard's own tree, beyond the long table
    ].map(([x, z, r]) => [x, z, G(x, z), r]);
    LONE.forEach(([x, z, y, r], k) => {
      S.umbrella(x, z, y, r, ['#7f9d5e', '#6f9057', '#86a466'][k % 3], '#a3bf76', 470 + k);
      for (const dx of [-0.4, 0.35]) spots.push([x + dx, G(x + dx, z + 0.2), z + 0.2 + R() * 0.1, { tuft: true }]);
    });
    let si = 0;
    const grass = meadow(S, spots.length, () => spots[si++] || null, 462, 0, ['#7f9d5e', '#8fb06c', '#86a466'], bunch);
    // golden grass in tufts along the back of each tier, where it never hides her
    for (const [cx, cz, h, n] of [
      [49.0, -9.3, H_T1, 4],
      [61.0, -8.4, H_T1, 4],
      [61.0, -12.6, H_T2, 4],
      [49.6, -12.0, H_T2, 3],
      [50.4, -13.6, H_T3, 3],
      [53.0, -15.0, H_TOPM, 2]
    ])
      for (let i = 0; i < n; i++) golden.push([cx + (i - n / 2) * 0.28 + R() * 0.1, h + 0.02, cz - R() * 0.25]);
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
      patch('lavender', 21.6, 2.6, 0.65, 1.1, 18);
      patch('poppy', 11.3, -7.45, 1.0, 0.35, 12); // (the far end of the farmer's field)
      // the basin under the mountain: poppies on its west side, lavender round the tarn's south
      patch('poppy', 52.2, 3.4, 1.0, 0.7, 14);
      patch('lavender', 57.4, 0.9, 0.9, 0.5, 12);
    }
    // the mountain's own planting (alpine.js; Oscar, 2026-12-22: "the mountains look kinda bland. Could have some flowers or
    // grassy things"): grass hanging over every rim, layers in the rock, and patches by hand. Bellflowers hang where a rim
    // is free, cushions sit on little shelves, ferns stand low in the wet gorge; pink alpine roses on the two lower ledges,
    // blue gentians higher up. Free of all of it: the climbing walls, the bridge's ends, the pillars, the goat's ledge
    {
      const [R1, R2, R3, R4, S1, S2, S3, S4] = RIDGES.map(r => r.pts),
        rocks = [...RIDGES, ...TIERS.map(([pts, h]) => ({ pts, h }))],
        WALLS = [
          [50.2, -5.4],
          [58.0, -8.9],
          [51.0, -12.0],
          [52.2, -13.6]
        ];
      turf(S, rocks, (x, z) => WALLS.some(([wx, wz]) => Math.abs(x - wx) < 0.62 && Math.abs(z - wz) < 0.8));
      strata(S, rocks, H_GRASS);
      const trail = (pts, at, y, n, v, k = 1) => ({ kind: 'trail', pts, at, y, n, v, k }),
        cushion = (pts, at, y, v, k = 1, hang = false) => ({ kind: 'cushion', pts, at, y, v, k, hang }),
        fern = (pts, x, z, y = H_GRASS, k = 1) => ({ kind: 'fern', pts, at: [x, z], y, k }),
        N = x => [x, gN(x)],
        Z = x => [x, gS(x)];
      // (in the gorge she and the camera look east along the walls: what grows there turns to meet them)
      const WEST = [-1.3, 0],
        inGorge = q => ({ ...q, turn: WEST });
      rockGarden(S, [
        // the gorge: ferns at the water, bellflowers and cushions at her height and a little above, thicker towards the fall
        ...[33.9, 34.5, 36.6, 39.2, 39.8, 42.4, 43.1, 43.6].map((x, i) =>
          inGorge(fern(x < 37.6 ? R1 : x < 41.6 ? R2 : R3, x, gN(x), H_GRASS + 0.02, 0.85 + (i % 3) * 0.12))
        ),
        ...[35.4, 38.2, 38.7, 41.0, 43.0, 44.6, 45.1].map((x, i) =>
          inGorge(fern(x < 37.8 ? S1 : x < 42 ? S2 : S3, x, gS(x), H_GRASS + 0.02, 0.85 + (i % 3) * 0.12))
        ),
        inGorge(cushion(R1, N(35.6), 1.5, 0, 0.9, true)),
        inGorge(cushion(R2, N(38.4), 2.0, 1, 1, true)),
        inGorge(cushion(R2, N(40.8), 1.2, 0, 0.85)),
        inGorge(cushion(R3, N(42.6), 2.1, 2, 1, true)),
        inGorge(cushion(S1, Z(36.6), 1.9, 1, 1, true)),
        inGorge(cushion(S2, Z(39.6), 1.3, 2, 0.9, true)),
        inGorge(cushion(S2, Z(41.4), 2.3, 0, 1, true)),
        inGorge(cushion(S3, Z(43.9), 1.7, 1, 0.9, true)),
        inGorge(trail(R1, N(34.6), 4.2, 3, 0)),
        inGorge(trail(R2, N(39.6), 5.4, 3, 1, 1.1)),
        inGorge(trail(R3, N(42.4), 4.7, 3, 0)),
        inGorge(trail(S1, Z(35.6), 3.6, 2, 2)),
        inGorge(trail(S2, Z(40.4), 4.6, 3, 0, 1.1)),
        inGorge(trail(S3, Z(44.4), 4.0, 2, 1)),
        // out of the fall: the gorge's own end, on the left as she looks up at the mountain
        trail(R4, [47.9, -2.4], 5.6, 3, 0, 1.25),
        trail(R4, [48.2, -5.2], 5.6, 3, 1, 1.1),
        cushion(R4, [48.0, -3.6], 2.6, 1, 1.15, true),
        cushion(R4, [47.8, -1.7], 1.5, 2, 1),
        // and the ridge's south side, near the camera in that same look
        trail(S2, [41.2, 5.0], 4.6, 3, 0, 1.1),
        trail(S3, [43.5, 4.6], 4.0, 3, 1, 1.15),
        cushion(S3, [44.8, 4.6], 1.7, 0, 1.1, true),
        cushion(S3, [42.6, 4.8], 2.2, 2, 1),
        trail(S4, [46.2, 3.7], 4.3, 2, 2, 0.95),
        cushion(S4, [45.9, 4.0], 2.0, 1, 1, true),
        // the first ledges
        trail(T1W, [48.6, -5.8], H_T1, 2, 0),
        trail(T1W, [52.3, -5.7], H_T1, 2, 0, 0.9),
        // (beside the first wall on its west side: on the east side the monkeys climb)
        cushion(T1W, [49.2, -5.6], 1.5, 0, 0.9),
        trail(T1E, [57.0, -6.0], H_T1, 2, 2, 0.9),
        trail(T1E, [60.9, -5.8], H_T1, 2, 0),
        cushion(T1E, [59.4, -5.2], 1.6, 1, 1),
        // the second ledges
        trail(T2W, [49.9, -10.0], H_T2, 3, 1),
        cushion(T2W, [51.6, -9.8], 4.7, 2, 1, true),
        trail(T2E, [59.9, -8.9], H_T2, 3, 1),
        cushion(T2E, [56.9, -9.9], 4.9, 0, 0.9),
        // and up to the top
        trail(T3, [49.8, -12.6], H_T3, 2, 0),
        trail(T3, [52.9, -12.4], H_T3, 2, 0, 0.9),
        cushion(T3, [52.2, -12.1], 7.8, 1, 0.9),
        trail(TOPM, [50.6, -13.8], H_TOPM, 3, 2),
        cushion(TOPM, [51.4, -13.6], 10.7, 0, 0.9)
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
      ledge('alpenrose', H_T1, 48.8, -6.5, 0.55, 0.45, 8);
      ledge('alpenrose', H_T1, 60.7, -9.9, 0.6, 0.4, 8);
      ledge('gentian', H_T2, 60.3, -10.0, 0.7, 0.35, 11);
      ledge('gentian', H_T2, 49.8, -11.2, 0.4, 0.5, 8);
      ledge('gentian', H_T3, 50.0, -13.1, 0.35, 0.25, 6);
      // small umbrella trees, the meadow's own, where a ledge has a back corner to spare, and two on the ridge's skyline
      [
        [48.7, -8.0, H_T1, 0.75],
        [61.3, -10.8, H_T1, 0.7],
        [60.9, -12.3, H_T2, 0.8],
        [49.5, -12.3, H_T2, 0.6],
        [46.6, -8.4, 7.0, 1.0],
        [47.2, -5.6, 5.6, 0.7],
        [39.4, -7.4, 6.6, 0.9]
      ].forEach(([x, z, y, r], k) =>
        S.umbrella(x, z, y, r, ['#7f9d5e', '#6f9057', '#86a466'][k % 3], '#a3bf76', 490 + k)
      );
    }
    // golden grass in tufts at the foot of the mountain's first face (at the back, where it never hides her)
    for (let x = 48.4; x < 62; x += 0.5 + R() * 0.5) {
      if ((x > 49.8 && x < 51.0) || (x > 52.8 && x < 56.8)) continue;
      let z = -6.2;
      while (onRock(x, z, 0.1) && z < -2.6) z += 0.1;
      if (!onRock(x, z, 0.08) && !inPoly(TARN, x, z)) flora.add('wheat', x, H_GRASS, z, { scale: 0.7 + R() * 0.25 });
    }
    flora.build();
    // the waterfall over the gorge's end: it parts round her as she walks through (gorge.js). Beyond it, the basin
    // in the gorge: low and close behind her, looking east along the water. It and the next change over exactly at the
    // waterfall, behind its water
    const KLOOF = {
      name: 'kloof',
      // (from a few steps before the rocks: there the front rock hid her before the camera had turned)
      zone: [30.9, -3.6, CURTAIN_X, 3.2],
      span: 5.4,
      tall: 4.6,
      rise: 0.3,
      riseTall: 0.38,
      yaw: -1.5,
      ly: 0.8,
      min: 3.2,
      dof: 0.7,
      range: 1,
      pad: 0,
      hold: true
    };
    // which way the camera looks along the gorge: the way she came in, so the stones always lie ahead of her. In from the
    // farm it looks east; back in through the waterfall it looks west
    const EASTWARD = -1.5,
      WESTWARD = 1.5;
    let along = EASTWARD,
      outX = 99;
    const OUT = 27.6;
    const inBox = ([x0, z0, x1, z1]) => girl.x - OX > x0 && girl.x - OX < x1 && girl.z - OZ > z0 && girl.z - OZ < z1;
    // turning round halfway, the stones behind her are below the picture: a tap at her feet, or nearer than she is, takes
    // her two stones back
    const stonesBack = (x, z) => {
      const gx = girl.x - OX,
        gz = girl.z - OZ,
        back = along < 0 ? -1 : 1;
      if (gx < 33.2 || gx > 46.6 || Math.abs(gz - gcz(gx)) > 0.6 || Math.abs(z - girl.z) > 1.5) return false;
      if ((x - girl.x) * back < -0.12) return false;
      const to = gx + back * 2;
      S.walkThen(to + OX, gcz(to) + OZ, () => {});
      return true;
    };
    // out of the waterfall: the camera low over the bay, looking up ("when we exit the narrow passage, we can look up and we
    // see the very tall mountain"): lower than what it looks at (rise under 0), her feet at the picture's bottom edge
    const VIEW = {
      name: 'uitzicht',
      zone: [CURTAIN_X, -4.9, 49.8, 3.4],
      span: 10.5,
      tall: 9,
      rise: -0.17,
      riseTall: -0.1,
      ly: 1.65,
      dof: 0.25,
      range: 4,
      yaw: 0,
      min: 8,
      pad: 0,
      // (a stick still held ahead out of the gorge keeps her going the same way)
      hold: true
    };
    let lookUp = 0;
    const theCurtain = curtain(S, CURTAIN_X, gN0(CURTAIN_X) - 0.05, gS(CURTAIN_X) + 0.05, H_GRASS + 0.01, 3.4, {
      // (behind the sheets of water the camera goes over to the other side; out in the basin it stands far back and low for
      // a moment, the whole mountain over her)
      before: dir => S.lens({ ...(dir > 0 ? KLOOF : VIEW), zone: undefined, name: undefined }),
      out: dir => {
        lookUp = dir > 0 ? 2.8 : 0;
        if (dir < 0) {
          along = WESTWARD;
          S.lens({ ...KLOOF, yaw: along, zone: undefined, name: undefined });
        }
        S.cut('through the waterfall, behind its water');
      }
    });
    // the island's ways, for a tap further off than she can see her way to (the whole of the gorge is in its picture)
    S.routes(
      [
        [-8, 1.6],
        [2.5, 0.4],
        [6.6, 0.4],
        [10.4, 0.2],
        [16.5, -0.6],
        [22.5, 0.2],
        [28.5, -0.2],
        [32.3, 0.4],
        ...[36.4, 40.4, 44.4, 46.6].map(x => [x, gcz(x)]),
        [49.6, -1.0],
        [54.6, -0.6],
        [19.8, -8.0],
        // round the giant's head to his face (from behind him a tap on him went to and fro for ever)
        [51.3, 3.4],
        [51.2, 6.6],
        [52.6, 8.4],
        [55.7, 8.1]
      ],
      [...Array.from({ length: 13 }, (_, i) => [i, i + 1]), [4, 14], [12, 15], [13, 15], [15, 16], [16, 17], [17, 18]]
    );
    jetty(S, 'wei', [28.2, 9.9], [1, 1]); // a rustic jetty in the farm's south-east cove, with a box of flowers: the boat comes in here too (boat.js, jetty.js)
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
      [50.2, T1W, H_GRASS, H_T1, 610],
      [58.0, T2E, H_T1, H_T2, 620],
      [51.0, T3, H_T2, H_T3, 630],
      [52.2, TOPM, H_T3, H_TOPM, 640]
    ].map(([x, poly, y0, y1, seed]) =>
      climbWall(S, { x, face: faceAt(poly, x), faceOf: q => faceAt(poly, q), y0, y1, seed })
    );
    const LEVELS = [H_GRASS, H_T1, H_T2, H_T3, H_TOPM];
    {
      const [mx0, mz0] = S.at([47.4, -16.6]),
        [mx1, mz1] = S.at([62.8, -4.8]);
      const onMountain = (x, z) => x > mx0 && x < mx1 && z > mz0 && z < mz1;
      const levelOf = y => {
        let k = 0;
        LEVELS.forEach((h, i) => {
          if (Math.abs(h - y) < Math.abs(LEVELS[k] - y)) k = i;
        });
        return k;
      };
      const here = () => levelOf(girl.y || 0);
      // the first ledge and the second are each in two halves: the bridge joins the first's, the pillars the second's.
      // On a ledge, the half she is on, and across to the other ([from, to] the world's measure)
      const BRIDGE = [S.at([52.7, -7.5]), S.at([56.8, -7.5])],
        PILLARS = [S.at([52.6, -11.6]), S.at([57.4, -11.45])],
        westHalf = () => girl.x < S.at([54.75, 0])[0],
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
        const l = here();
        if (l >= k) {
          if (then) then();
          return;
        }
        if (onSide(upSide[l], () => upTo(k, then))) return;
        walls[l].up(() => upTo(k, then));
      };
      const downTo = (k, then) => {
        const l = here();
        if (l <= k) {
          if (then) then();
          return;
        }
        if (onSide(downSide[l], () => downTo(k, then))) return;
        walls[l - 1].down(() => downTo(k, then));
      };
      toTop = then => upTo(4, then);
      walls.forEach((w, i) =>
        S.tap(
          w.hit,
          () => {
            if (S.playing()) return;
            const l = here();
            if (l <= i) upTo(i + 1);
            else downTo(i);
          },
          'klimwand' + (i + 1)
        )
      );
      S.groundTap((wx, wz) => {
        if (S.playing()) return false;
        if (stonesBack(wx, wz)) return true;
        const h = S.heightAt(wx, wz),
          l = here();
        if (h === null) {
          // (only from the mountain itself: high on the beach's dune or in the castle's court a tap beside the way sent her here)
          if (l === 0 || !onMountain(girl.x, girl.z)) return false;
          sfx.hop();
          downTo(0); // (a tap on the sea from up there: all the way down)
          return true;
        }
        const k = levelOf(h);
        if (k === l || Math.abs(LEVELS[k] - h) > 0.4) return false; // (her own tier, or the meadow's low rises: a walk)
        if (k < l && !onMountain(girl.x, girl.z)) return false;
        if (k > l && !onMountain(wx, wz)) return false;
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
        [55.0, -15.6, 2.5, 10.4, 0, 0.42],
        [59.4, -16.6, 3.6, 15.2, 0.34, 0.36],
        [48.6, -15.4, 2.2, 9.2, 0.2, 0.4],
        [61.6, -14.4, 1.7, 8.6, 0, 0.5]
      ],
      [COL.rock2, COL.rock, COL.rock2]
    );
    const glide = waterSlide(
      S,
      [
        [53.2, H_TOPM + 0.12, -14.4],
        [54.6, H_TOPM - 0.7, -13.7],
        [55.6, 9.9, -11.9],
        [57.2, 8.6, -9.4],
        [59.8, 7.5, -8.3],
        [61.7, 6.2, -7.0],
        [61.4, 4.7, -5.3],
        [60.3, 3.3, -4.55],
        [58.8, 2.1, -4.35],
        [57.7, 1.3, -3.7],
        [57.6, 0.8, -2.8],
        [58.2, 0.5, -2.2]
      ],
      {
        topY: H_TOPM,
        stand: [52.9, -14.5],
        into: [59.4, -1.65],
        ground: (x, z) => {
          // (no leg among the pillars she hops over, nor on the bridge)
          if (x > 52.4 && x < 57.6 && ((z > -12.6 && z < -10.5) || (z > -8.4 && z < -6.6))) return null;
          for (const [pts, h] of TIERS.slice().reverse())
            if (inPoly(pts, x, z)) return edgeDist(pts, x, z) > 0.5 ? h : null;
          return inPoly(TARN, x, z) ? null : H_GRASS;
        },
        up: then => (toTop ? toTop(then) : then()),
        wet: () => {
          herd.otter.f.hopV = 2.4;
          sfx.peep();
        }
      }
    );
    return {
      start: [W[0] + 3.6, W[1] - 0.3],
      uni: [W[0] + 2.65, W[1] + 0.2],
      shadow: { follow: 20 },
      back: BACK,
      sky: 2,
      pets: [...meadowFolk(), herd.schaap, herd.schaap2, herd.lam, herd.otter].map(c => c.f),
      step(e) {
        const { dt, tick, stepped } = e;
        stepFieldFolk(dt, calfBottle.still);
        bakery.step(e);
        melk.step(e);
        aardbeien.step(e);
        moestuin.step(e);
        crow.step(e);
        thePot.step(e);
        if (!calfBottle.still(pauw.f)) pauw.step(e);
        bake.step(e);
        feast.step(e);
        tramp.step(e);
        for (const q of Object.values(field)) if (!q.f.perched && !calfBottle.still(q.f)) q.step(e);
        corncobs.step(e);
        calfBottle.step(e);
        rollBale.step(e);
        for (const b of yardBales) b.step(e);
        hens.step(e);
        prop.step(e);
        bunny.step(e);
        theKite.step(e);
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
          if (!q.f?.perched && !calfBottle.still(q.f)) q.step(e);
        gorgeWay.step(e);
        // (on her way back to the farm the camera looks west, until it is itself out from between the rocks, or she turns
        // back in there; before the curtain's own say, which goes first)
        if (along === WESTWARD) {
          const gx = girl.x - OX;
          outX = Math.min(outX, gx);
          if (!S.playing() && inBox([OUT, KLOOF.zone[1], CURTAIN_X, KLOOF.zone[3]]))
            S.lens({ ...KLOOF, yaw: along, zone: undefined, name: undefined });
          if (gx < OUT || (gx < 32.5 && gx > outX + 1)) along = EASTWARD;
        } else outX = 99;
        theCurtain.step(e);
        bridge.step(e);
        troop.step(e);
        pillarWay.step(e);
        glide.step(e);
        // the look up at the mountain, out of the waterfall: from far back, then in to her
        lookUp = Math.max(0, lookUp - dt);
        if (lookUp > 0 && girl.x - OX > VIEW.zone[0] && girl.x - OX < VIEW.zone[2] && !S.playing())
          S.lens({ span: 16, tall: 13, rise: -0.2, riseTall: -0.12, ly: 2.85 });
      },
      toys: {
        melk,
        aardbeien,
        moestuin,
        vogelverschrikker: crow,
        soeppan: thePot,
        ...flies,
        ...folk,
        ...herd,
        ...field,
        bakkerij: bake,
        picknick: feast,
        trampoline: tramp,
        vlieger: theKite,
        ballon: theBalloon,
        bos: bunch,
        gras: grass,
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
        rolbaal: rollBale,
        kippen: hens,
        steun: prop,
        maiskonijn: bunny,
        konijnen: rabbits,
        lamzoek: { state: () => ({ lost: lambLost.lost(), at: lambLost.at() }) },
        ooi: eweGap,
        stenen: gorgeWay,
        gordijn: theCurtain,
        brug: bridge,
        apen: troop,
        pilaren: pillarWay,
        waterglijbaan: glide,
        duiken: { state: () => ({ found, snorkel: S.gear.snorkel, swimming: !!girl.swimming }) }
      },
      shots: [
        // the mountain (docs/islands/wei-east-plan.md): on each ledge side-on and a little above, her own height kept (fy 1),
        // the top first (its zone inside the others)
        {
          name: 'top',
          zone: [48.5, -16.6, 55.5, -13.0],
          span: 9.5,
          tall: 7,
          rise: 0.22,
          riseTall: 0.3,
          ly: 0.3,
          fy: 1
        },
        {
          name: 'berg2',
          zone: [47.4, -16.6, 62.8, -9.6],
          span: 9.5,
          tall: 7,
          rise: 0.18,
          riseTall: 0.24,
          ly: 1.0,
          fy: 1
        },
        {
          name: 'berg1',
          zone: [47.4, -9.6, 62.8, -4.9],
          span: 9.5,
          tall: 7,
          rise: 0.16,
          riseTall: 0.22,
          ly: 1.4,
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
          zone: [51.6, 3.6, 60.0, 6.4],
          span: 8.5,
          tall: 6.5,
          rise: 0.72,
          riseTall: 0.85,
          ly: -0.5,
          pad: 0.15
        },
        { name: 'reus', zone: [50.4, 4.9, 60.4, 10.6], span: 7.5, tall: 6, rise: 0.15, riseTall: 0.3, ly: 0.3 },
        // the basin: wide, the mountain behind
        {
          name: 'kom',
          zone: [46.0, -4.9, 63.5, 11],
          span: 13,
          tall: 9,
          rise: 0.3,
          riseTall: 0.36,
          yaw: -0.15,
          ly: 1.6
        },
        // close first, wide later (docs/islands/wei-v2-plan.md): in the corn low and from the south, so the stalks close in
        // round her and the rows run off ahead (Oscar, 2026-12-20: "more south instead of west. its ok not to show the
        // mountain", "a bit lower"). The stalks between her and the camera bow away (part)
        {
          name: 'maisbrug',
          zone: [-17, -14, -8.8, 12],
          span: 7.6,
          tall: 6,
          rise: 0.37,
          riseTall: 0.43,
          yaw: -0.98,
          ly: 0.63,
          pad: 0.35
        },
        {
          name: 'mais',
          zone: [-8.8, -14, 4.3, 12],
          span: 10,
          tall: 7,
          rise: 0.24,
          riseTall: 0.32,
          yaw: -0.25,
          ly: 1.1,
          min: 6,
          dof: 0.6
        },
        // the ewe's patch: out of the corn the camera lifts a little and turns towards the gate in the hedge; over the hedge
        // only the farm's treetops and the farmhouse's roof
        { name: 'ooi', zone: [4.3, -8, 8.05, 8], span: 8.5, tall: 6.5, rise: 0.28, riseTall: 0.36, ly: 0.6 },
        // the farm: through the gate the camera rises and pulls back wide over its swells
        // in the yard the camera looks a little higher, so the roofs are in the picture
        { name: 'hof', zone: [4.0, -28, 35.0, -7.7], span: 14.5, tall: 9, rise: 0.33, riseTall: 0.42, ly: 1.7 },
        // (it ends where the gorge's camera begins; beside that, north and south of the way in, the same picture)
        ...[
          ['erf', [8.05, -7.7, 30.9, 11.4]],
          ['erfnoord', [30.9, -7.7, 32.8, -3.6]],
          ['erfzuid', [30.9, 3.2, 32.8, 11.4]]
        ].map(([name, zone]) => ({ name, zone, span: 14, tall: 9, rise: 0.34, riseTall: 0.42, ly: 0.8, pad: 0 })),
        { name: 'wei', span: 15, tall: 8.5, rise: 0.3 }
      ],
      spots: {
        ...herd.reus.spots,
        ballon: [BALLOON[0], G(...BALLOON) + 3.3, BALLOON[1]],
        vlieger: [KNOLL[0] + 0.3, G(...KNOLL) + 0.3, KNOLL[1] - 0.1]
      },
      places: {
        start: [W[0] + 3.6, W[1] - 0.3],
        landing: [-13.7, 2.55],
        corn: CLEAR,
        farmer: [12.0, -0.95], // (on the lane, before his field)
        football: [26.6, 4.4],
        cross: [6.0, 0.4], // (the ewe's patch)
        gap: [GATE[0] - 1.5, GATE[1] + 0.2], // (before the gate, on the patch's side)
        ridge: [GATE[0] + 2.0, GATE[1] - 0.1], // (inside the gate: the farm's first view)
        sheep: [15.6, -1.9],
        hill: [KNOLL[0] - 0.4, KNOLL[1] + 0.6],
        bakery: [HOUSE[0], HOUSE[1] + 2.0],
        hay: [HAY[0], HAY[1] + 1.3],
        trampoline: [TRAMP[0], TRAMP[1] + 1.2],
        cows: [24.4, -1.9],
        south: [19.5, 9.1],
        jetty: [26.4, 8.2],
        valley: [32.2, 0.4], // (the gorge's mouth, on the farm's side)
        gorge: [39.4, gcz(39.4) + 0.1],
        cave: [CAVE[0] - 0.2, gN0(CAVE[0]) + 0.15], // (at the niche with the cave's mouth)
        fall: [CAVE[0] - 0.2, gN0(CAVE[0]) + 0.15],
        view: [47.6, -0.4], // (just out of the waterfall)
        basin: [54.6, 0.2],
        pool: [56.9, -1.2], // (the tarn's west bank)
        goat: [59.0, -6.9],
        climb: [50.2, -4.6], // (the foot of the first wall)
        bridge: [52.9, -7.6],
        pillars: [57.4, -11.4],
        top: [52.6, -14.3],
        far: [61.2, -0.4],
        giant: [55.7, 8.1],
        balloon: [BALLOON[0] + 1.1, BALLOON[1] + 0.9]
      }
    };
  }
};
