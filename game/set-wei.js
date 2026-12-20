// The meadow: a wide, open island of flowers east of the village, over the bridge the pumpkin shuts. Not a copy of the
// pixel game's meadow: it keeps the waterfall with its singing stones and the kite, and is otherwise made for paper.
//   the farm         where she lands: the farmhouse (a tap and she makes a cake at its door, bakeui.js), the sheep's pen,
//                    the cows' paddock, a hay heap to run through and rabbits round it; a fence along the corn with the
//                    field gate in it (corn.js). Plan: docs/islands/wei-farm-plan.md
//   the corn         tall maize to walk through, bending as she goes; the first time the lamb is lost in it
//   the ridge        five low terraces past the corn; on its top lies a kite. Run and it flies
//   the balloon      on its rope at the back, in the north-east (so it never stands between her and the camera)
//   the waterfall    in the east: a cliff, falling water, a pool crossed by five stepping stones that each sing a note
//   the mountain     three climbing walls behind the waterfall up to the nest; the giant sleeps in the south-east
//   dandelions       paper clocks in two wild corners: a tap picks one; walking through one and the seeds drift off
// Shapes are cut by hand; real ground, real trees and flowers; nothing here is a grey stand-in.
import { wanderer } from './candy.js';
import { CARDS3 } from './cards3.js';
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
  grassBump
} from './kit.js';
import { mockTrail, mockArea } from './trailmock.js';
import { jetty } from './jetty.js';
import { cottage, shore, meadow, bouquet, pinwheel, bench, lantern, GROUND } from './props.js';
import { cardField } from './cardfield.js';
import { LAVENDER, POPPY, WHEAT, DANDELION } from './flowercards.js';
import { fluff, movers, flock } from './walkfx.js';
import { leafPiles } from './leafpile.js';
import { CORN, farmGate, lostLamb, ewePath } from './corn.js';
import { kite, balloon } from './toys.js';
import { butterfly } from './critters.js';
import { baker, painter, musician } from './folk.js';
import { bakeryGame } from './bakeui.js';
import { PEOPLE2, PROPS2 } from './people2.js';
import { sheep, lamb, otter } from './critters2.js';
import { keeps } from './gifts.js';
import { nest } from './hatch.js';
import { summit } from './mountain.js';
import { climbWall } from './climbwall.js';
import { befriend } from './companion.js';
import { weiLand, BACK } from './lands.js';
import { giant, ZED } from './giant.js';
import { E as cE, C as cC, U as cU, P as cP, piece, line } from './cut.js';

const H_SAND = -0.32,
  H_GRASS = 0,
  H_HILL = 0.48,
  H_TOP = 0.96,
  H_C4 = 5.6,
  H_TOPM = 8.2; // (the mountain's two upper tiers: 4.1 and 5.5 until 2026-12-19, Oscar: "the mountain could be much higher
// and with nice camera movement it could feel like a real climb")
const COL = {
  path: '#e6e1d6',
  rock: '#bdb6c9',
  rock2: '#cbc5d6',
  water: '#7fbcc0',
  foam: '#f6efe2',
  fall: '#bfe3ea',
  stone: '#d9d2c4'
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
    const { SAND: SAND0, GRASS: GRASS0, SAND_E, GRASS_E, HILL, TOP, bridge: W } = weiLand();
    // where a bridge or the jetty comes in, a notch is cut out of the island's edge, as wide as its planks and a step deep, and
    // the planks run on into it at their own height (Oscar: "wouldnt it be nicer if the wood extends a bit into the island
    // instead ... if necessary, cut out some part from the land"). The bridges' and the jetty's decks already reach that far
    // in under the grass; the way begins at the notch's inner end. [a point on land, out along (ux, uz), half its width]
    const NOTCHES = [
      { c: [W[0] + 0.3, W[1]], u: [-1, 0], half: 0.7, wood: '#b4afa4', path: 0.9 }, // the village's bridge (set-dorp.js)
      { c: [-0.5, 10.8], u: [0, 1], half: 0.7, wood: '#c9a878', path: 0.8 }, // the beach's bridge (set-strand.js)
      { c: [8.6, 8.6], u: [1, 1], half: 0.66, wood: '#c9a878', path: 0.6 } // the jetty (jetty.js, below)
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

    /* ---------------- the land: the meadow, the ridge across its waist ---------------- */
    // the meadow's own look (Oscar: the islands felt alike): warm late-summer grass
    const MEADOW = paper('#bcc56e', { map: grassMap, bump: grassBump });
    // The meadow is a farm under a high mountain (Oscar, 2026-12-19, docs/islands/wei-farm-plan.md): the farmyard where
    // the village's bridge lands, a field of corn taller than she is, and across the island's waist a ridge she climbs out
    // of the corn onto, from where the valley and the mountain open up. The ridge is five terraces of card, each 0.3 above
    // the last, so she walks up it anywhere (she steps up 0.34) and no stairs are needed. [middle, half sizes, seed]
    const RIDGE = [
      [10.4, -4.5, 5.6, 9.0, 0.3],
      [10.8, -5.4, 4.6, 7.4, 0.6],
      [11.2, -6.2, 3.6, 5.8, 0.9],
      [11.5, -6.9, 2.6, 4.2, 1.2],
      [11.7, -7.4, 1.6, 2.6, 1.5]
    ].map(([cx, cz, rx, rz, h], i) => ({ pts: blob(cx, cz, rx, rz, 470 + i, 56, 0.05), h }));
    const H_RIDGE = 1.5; // (its top, where the kite is)
    const RIDGEG = [0, 1, 2, 3, 4].map(i =>
      paper(['#c3c872', '#c8c977', '#cdca7b', '#d3cc80', '#dccf86'][i], { map: grassMap, bump: grassBump })
    );
    const ridgeAt = (x, z) => {
      for (let i = RIDGE.length - 1; i >= 0; i--) if (inPoly(RIDGE[i].pts, x, z)) return RIDGE[i].h;
      return H_GRASS;
    };
    // the corn: the whole middle of the west half, from the farmyard's fence to the ridge's foot, shore to shore
    // (it ends short of the south shore, Oscar 2026-12-20: the trampoline and the jetty were squeezed in between the corn,
    // the ridge and the sea. A strip of open meadow runs along the shore there, where the beach's bridge comes in)
    const CORN_X0 = -4.0,
      CORN_X1 = 4.9,
      CORN_Z1 = 5.4,
      inCorn = (x, z) =>
        x > CORN_X0 + 0.35 &&
        z < CORN_Z1 + 0.25 * Math.sin(x * 1.3) &&
        x < CORN_X1 &&
        inPoly(GRASS0, x, z) &&
        edgeDist(GRASS0, x, z) > 0.45 &&
        ridgeAt(x, z) === H_GRASS &&
        edgeDist(RIDGE[0].pts, x, z) > 0.3;
    shore(S, [
      [SAND, H_GRASS, 0.87, MEADOW],
      [SAND_E, H_GRASS, 0.87, MEADOW], // (no beach round the meadow: the grass goes right to the water. Oscar: "i dont think we even need a coastline for meadow")
      ...RIDGE.map((r, i) => [r.pts, r.h, 0.3, RIDGEG[i]])
    ]);
    const stairs = [];
    // the last z inside `poly` going north (dir -1) or south (dir 1) from z = 0 along x
    const edge = (poly, x, dir) => {
      let best = 0;
      for (let v = 0; Math.abs(v) < 30; v += dir * 0.02) if (inPoly(poly, x, v)) best = v;
      return best;
    };

    /* ---------------- the waterfall: a cliff of pale stone, water falling in paper strips, a pool, five stones that sing ---------------- */
    const CLIFF = blob(23.5, -7.6, 5.8, 2.3, 411, 44, 0.06),
      POOL = blob(23.5, -3.1, 4.5, 2.15, 412, 44, 0.05),
      H_T1 = 3.1;
    // the first tier is as tall as the waterfall (Oscar: "the first climb can also be like the entire height of the
    // waterfall. the watefall is like not connected to part of the mountain"): the water comes over its lip and runs down
    // its whole face into the pool. (It was three low tiers, and the fall hung in the air in front of the upper two)
    root.add(slab(CLIFF, H_T1, H_T1, P('rock'), P('rock2')));
    // the mountain goes on up (Oscar, 2026-11-30: "the mountain could be much higher ... once on top, we could find the nice
    // hatching spot there"): two more tiers behind, each a step further back, reaching down into the sea behind the island,
    // stone steps up the front of each, and on the top the nest, with nothing but sea and sky behind it
    const CLIFF4 = blob(23.4, -9.4, 2.9, 1.2, 415, 36, 0.06),
      TOPM = blob(23.8, -10.75, 2.45, 1.35, 416, 36, 0.05);
    root.add(slab(CLIFF4, H_C4, H_C4 + 0.6, P('rock2'), P('rock')));
    root.add(slab(TOPM, H_TOPM, H_TOPM + 0.6, P('rock'), P('rock2')));
    // each tier wears a cap of grass a little in from its edge, so it reads as a mountain with rock faces, not a cake; the top a softer moss
    {
      const MOSS = paper('#a9b878'),
        CAP = paper('#b7bf72');
      root.add(slab(blob(23.8, -10.8, 2.1, 1.05, 417, 32, 0.05), H_TOPM + 0.012, 0.012, MOSS, MOSS));
      for (const [b, h] of [
        [blob(23.5, -8.0, 5.2, 1.7, 418, 40, 0.07), H_T1],
        [blob(23.4, -9.55, 2.4, 0.75, 421, 32, 0.07), H_C4]
      ])
        root.add(slab(b, h + 0.01, 0.01, CAP, CAP));
    }
    root.add(slab(POOL, H_GRASS + 0.02, 0.02, P('water'), whiteEdge));
    const fallZ = (() => {
      let z = -7.6;
      for (const x of [22.3, 22.9, 23.5, 24.1, 24.7])
        for (let v = -7.6; v < -4; v += 0.01) if (inPoly(CLIFF, x, v)) z = Math.max(z, v);
      return z;
    })(); // (in front of the cliff all along its width: where the cliff bulged, it covered a corner of the water)
    const fall = [0, 1, 2].map(ph => {
      const g = new THREE.Group();
      g.userData.live = true;
      g.visible = ph === 0;
      g.position.set(23.5, 0, fallZ + 0.04);
      root.add(g);
      const back = card(rect(-1.15, 0.02, 1.15, 3.1), 0.03, P('fall'));
      g.add(back);
      for (let i = 0; i < 9; i++) {
        const x = -1.0 + i * 0.25,
          top = 3.05 - ((i * 7 + ph * 5) % 9) * 0.31,
          len = 0.5 + ((i * 3 + ph) % 4) * 0.22,
          st = card(rect(x - 0.05, Math.max(0.05, top - len), x + 0.05, top), 0.02, P('foam'));
        st.position.z = 0.03;
        g.add(st);
      }
      for (let i = 0; i < 5; i++) {
        const f = new THREE.Mesh(new THREE.CircleGeometry(0.2 + ((i + ph) % 3) * 0.06, 10), P('foam'));
        f.rotation.x = -Math.PI / 2;
        f.position.set(-0.9 + i * 0.45 + (ph - 1) * 0.08, 0.05, 0.35 + ((i + ph) % 2) * 0.22);
        g.add(f);
      }
      S.glue(g);
      return g;
    });
    const stones = [20.1, 21.8, 23.5, 25.2, 26.9].map((x, i) => {
      const g = new THREE.Group();
      g.userData.live = true;
      g.position.set(x, 0, -3.0 + (i % 2 ? 0.18 : -0.12));
      root.add(g);
      const st = slab(circlePts(0.5, 420 + i, 16), H_GRASS + 0.09, 0.09, P('stone'), P('rock'));
      g.add(st);
      S.glue(g);
      return { g, x, z: g.position.z, dip: 0, on: false };
    });
    // (no wall round the cliff any more: its ledges are floors now, too high to step onto except by the steps)

    S.sea({ land: [SAND, SAND_E], x0: -34, x1: 58, z0: -30, z1: 22, deep: [230, 180, 0, 0], fine: 1.8 });

    // where she can stand: the first floor that holds the spot counts
    for (const s of stairs) S.floorBox(s.h, ...s.b);
    S.floorBox(H_GRASS + 0.09, 18.9, -3.4, 28.1, -2.7); // the way over the pool: she hops from stone to stone (the hop is in step, below)
    S.door('waterval', [22.6, fallZ - 0.1, 24.4, fallZ + 0.75], [23.5, fallZ + 1.5], [0, -1], true, null, H_GRASS); // (only down in the pool: not from the mountain's first ledge above it)   // under the fall: the way into the cave behind it (set-grot.js); she has to swim there
    // (each tier keeps her a step off its rock face from below: she stood half inside it)
    S.floor(H_TOPM, TOPM, 0, 0, 0.32);
    S.floor(H_C4, CLIFF4, 0, 0, 0.32);
    S.floor(H_T1, CLIFF, 0, 0, 0.32);
    S.water(H_GRASS, POOL); // the pool is light water: she swims in it, snorkel or not
    for (let i = RIDGE.length - 1; i >= 0; i--) S.floor(RIDGE[i].h, RIDGE[i].pts);
    S.floor(H_GRASS, GRASS);
    S.floor(H_GRASS, GRASS_E);
    S.floor(H_GRASS, SAND, 0.22);
    S.floor(H_GRASS, SAND_E, 0.22);

    /* ---------------- paths, cut by hand ---------------- */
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
    const X = [-9.5, 2.0]; // the middle of the farmyard
    const [fromVillage, toBeach] = NOTCHES.map(N => N.end); // (the ways begin at the notches' inner ends)
    // The ways are written down first and laid after (below)
    const WAYS = {},
      WAY = (k, line, ...rest) => (WAYS[k] = [line, ...rest]);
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
    const [onVillage, onBeach] = NOTCHES.map(N => N.on);
    const GATE = [-4.0, 2.6]; // the field gate in the farmyard's fence, into the corn (corn.js farmGate)
    WAY('yard', [fromVillage, onVillage, [-10.5, 2.3], [-7.0, 2.7], [GATE[0] - 0.9, GATE[1]]], 0.9, 432); // from the bridge over the yard to the field gate
    WAY(
      'east',
      [
        [15.4, 3.4],
        [16.6, 1.6],
        [17.6, -0.9],
        [18.7, -2.1],
        [19.2, -2.6]
      ],
      0.85,
      434
    ); // from the ridge's foot over the valley to the pool's singing stones
    WAY('south', [[-0.4, 5.6], [-0.6, 8.3], onBeach, toBeach], 0.8, 435); // from the corn's south edge over the shore strip to the beach's bridge
    // The ways are the grass itself trodden paler, flush with it (trailmock.js worn), and only these three: over the yard,
    // over the valley to the pool, and from the corn to the beach's bridge (none in the corn: she walks through it). Oscar, 2026-12-02, choosing from the forest's mock-ups:
    // "i do like the lightgreen path ... maybe we can use the light green for meadow ... overall i think we can also use
    // less paths there". The hill's stairs, the farmyard, the jetty and the way on round the pool to the climbing wall are
    // found across the grass. (Laid in `laid` all the same, so flowers and tufts keep off them.)
    const TINT = ['#c3c58c', '#d1cb9c'];
    for (const N of [NOTCHES[0], NOTCHES[1]]) {
      laid.push(N.flare);
      mockArea('worn', root, N.flare, null, 0, H_GRASS, TINT);
    }
    for (const [line, w, seed] of Object.values(WAYS)) {
      laid.push(ribbon(line, w, seed));
      mockTrail('worn', root, line, w, seed, H_GRASS, TINT);
    }
    // the farmyard, trodden all over before the farmhouse, and the corn's little clearing by the beach's bridge
    for (const pts of [
      blob(X[0], X[1] - 0.6, 3.2, 2.0, 431, 36, 0.06),
      blob(-0.6, 8.7, 1.5, 0.9, 441, 36, 0.06)
    ]) {
      laid.push(pts);
      mockArea('worn', root, pts, null, 0, H_GRASS, TINT);
    }
    const PASTURE = lay(blob(-9.5, 6.4, 2.4, 1.4, 437, 36, 0.06), GROUND.high); // the sheep's pen in the yard: a paler patch of grass
    // its fence, cut from card like everything else (Oscar: "make the fence"): low posts with a pointed top and two rails
    // between, a little in from the pasture's rim, open on the north side where a gate faces the lane. It is solid: she
    // and the lamb go in and out through the gate
    // (and the same round the cows' paddock north of the farmhouse, its gate on the south side, towards the yard)
    const PADDOCK = lay(blob(-7.8, -11.0, 2.7, 2.3, 438, 40, 0.06), GROUND.high);
    for (const [PEN, cx, cz, GATE, north] of [
      [PASTURE, -9.5, 6.4, [-9.2, 0.6], true],
      [PADDOCK, -7.8, -11.0, [-7.6, 0.65], false]
    ]) {
      const WOOD = paper('#b98d5e'),
        ring = PEN.map(([x, z]) => [cx + (x - cx) * 0.95, cz + (z - cz) * 0.95]),
        n = ring.length,
        open = ([x, z]) => (north ? z < cz : z > cz) && Math.abs(x - GATE[0]) < GATE[1];
      const post = (x, z, ang, tall) => {
        const h = tall ? 0.62 : 0.48,
          m = card(
            [
              [-0.045, 0],
              [0.045, 0],
              [0.045, h - 0.05],
              [0, h],
              [-0.045, h - 0.05]
            ],
            0.04,
            WOOD,
            whiteEdge
          );
        m.position.set(x, H_GRASS, z);
        m.rotation.y = ang;
        root.add(m);
      };
      for (let i = 0; i < n; i++) {
        const a = ring[i],
          b = ring[(i + 1) % n];
        if (open(a) || open(b)) {
          if (open(b) && !open(a)) post(...a, -Math.atan2(b[1] - a[1], b[0] - a[0]), true); // the gateposts, taller
          if (open(a) && !open(b)) post(...b, -Math.atan2(b[1] - a[1], b[0] - a[0]), true);
          continue;
        }
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
          ang = -Math.atan2(b[1] - a[1], b[0] - a[0]);
        for (const [y0, y1] of [
          [0.16, 0.22],
          [0.32, 0.38]
        ]) {
          const r = card(rect(0, y0, L + 0.02, y1), 0.025, WOOD, whiteEdge);
          r.position.set(a[0], H_GRASS, a[1]);
          r.rotation.y = ang;
          root.add(r);
        }
        if (i % 2 === 0) post(...a, ang, false);
        S.wall(
          (a[0] + b[0]) / 2,
          (a[1] + b[1]) / 2,
          Math.abs(b[0] - a[0]) / 2 + 0.08,
          Math.abs(b[1] - a[1]) / 2 + 0.08
        );
      }
    }
    // the farmyard's fence: the same posts and rails, along the corn's edge from the north shore to the south shore, with
    // the field gate in it (corn.js farmGate). Solid, so the corn is reached only through the gate
    // (and the same fence across the island's waist east of the ridge, its one gap on the way down to the valley, where the
    // lamb's mother stands the first time: corn.js ewePath)
    const fenceAcross = (x, gz, polys, half = 0.7) => {
      const WOOD = paper('#b98d5e'),
        top = Math.min(...polys.map(P => edge(P, x, -1))),
        bot = Math.max(...polys.map(P => edge(P, x, 1))),
        post = (z, tall) => {
          const h = tall ? 0.72 : 0.56,
            m = card(
              [
                [-0.05, 0],
                [0.05, 0],
                [0.05, h - 0.06],
                [0, h],
                [-0.05, h - 0.06]
              ],
              0.04,
              WOOD,
              whiteEdge
            );
          m.position.set(x, H_GRASS, z);
          m.rotation.y = Math.PI / 2;
          root.add(m);
        };
      for (const [z0, z1] of [
        [top - 0.3, gz - half],
        [gz + half, bot + 0.3]
      ]) {
        for (const [y0, y1] of [
          [0.2, 0.28],
          [0.4, 0.48]
        ]) {
          const r = card(rect(0, y0, z1 - z0, y1), 0.025, WOOD, whiteEdge);
          r.position.set(x, H_GRASS, z0);
          r.rotation.y = -Math.PI / 2;
          root.add(r);
        }
        for (let z = z0 + 0.4; z < z1 - 0.2; z += 0.9) post(z, false);
        S.wall(x, (z0 + z1) / 2, 0.08, (z1 - z0) / 2);
      }
      post(gz - half - 0.02, true);
      post(gz + half + 0.02, true);
      return S.wall(x, gz, 0.1, half);
    };
    const gateWall = fenceAcross(GATE[0], GATE[1], [SAND0]);
    const PATH_GAP = [16.5, 1.8],
      gapWall = fenceAcross(PATH_GAP[0], PATH_GAP[1], [SAND0, SAND_E], 1.0);
    stepping([[28.45, -2.85]], 455); // from the last singing stone onto the bank
    /* ---------------- things ---------------- */
    let bake = null; // the bakery's cake game (bakeui.js): a tap on the house, she goes to its door and makes a cake; it stands on a little table left of the door
    // the farmhouse at the back of the farm, looking south over the yard (it was the bakery: Oscar, "farmhouse is fine"); the cake game is still at its door
    const bakery = cottage(S, -12.4, H_GRASS, -10.6, null, {
      wall: '#f4ead6',
      roof: '#b85c45',
      door: '#5f7f4e',
      onTap: () => bake && bake.tap()
    });
    bake = bakeryGame(S, bakery, [-12.4, -9.35], [-14.25, -9.1]);
    // more of the meadow's own (Oscar: "meadow needs more animals"): a cow and her calf on the east lawn, a goat on the hill (candy.js wanderer)
    const field = {
      koe: wanderer(
        S,
        CARDS3.koe,
        [
          [-9.2, -11.4],
          [-6.6, -11.8],
          [-7.8, -10.0],
          [-6.4, -10.4]
        ],
        'koe',
        () => S.sfx.moo()
      ),
      kalf: wanderer(
        S,
        CARDS3.kalf,
        [
          [-8.6, -10.4],
          [-7.0, -11.2],
          [-8.4, -12.2]
        ],
        'kalf',
        () => S.sfx.moo()
      ),
      geit: wanderer(
        S,
        CARDS3.geit,
        [
          [10.2, -5.0],
          [12.2, -4.4],
          [10.8, -8.2]
        ],
        'geit',
        () => S.sfx.bleat()
      )
    };
    const meadowFolk = () => Object.values(field);
    const tramp = trampoline(S, 3.6, H_GRASS, 7.9); // a trampoline on the meadow strip along the south shore, between the beach's bridge and the jetty (trampoline.js)
    const theKite = kite(S, 11.7, H_RIDGE, -7.4),
      theBalloon = balloon(S, 28.4, H_GRASS + 0.03, 2.2),
      bunch = bouquet(S);
    // the meadow's flowers, wheat and dandelion clocks: cut-paper cards that turn to the camera, every one can be picked (cardfield.js)
    const flora = cardField(S, { lavender: LAVENDER, poppy: POPPY, wheat: WHEAT, dandelion: DANDELION }, bunch);
    const found = 0; // (the otter brought up the snorkel once; now it is in the beach's treasure, beach2.js)
    const folk = {
      bakker: baker(S, -10.85, -9.25),
      schilder: painter(S, 17.4, -2.2), // on the pool's west bank, facing the fall, her easel between her and the water
      fluitist: musician(S, 'fluitist', PEOPLE2.fluitist, PROPS2.noot2, 24.4, 2.0, {
        sound: () => S.sfx.song('jacques', 'flute'),
        play: [0, 1],
        rest: 2,
        end: 3,
        from: [0.45, 0.98],
        loop: 5.0,
        guests: () => [herd.schaap, herd.schaap2, herd.lam, ...meadowFolk()]
      })
    }; // (not the otter: it lives in its pool, floating on its back, and has no legs to walk up the hill on; Oscar found it sliding there on its back)   // the baker by his door, the painter painting the waterfall (folk.js)
    let toTop = null; // (up the climbing walls to the top, wall by wall: set once the walls are built)
    const herd = {
      schaap: sheep(S, 19.8, 3.6), // (the lamb's mother: the first time she stands in the gap on the way down to the valley, corn.js ewePath; then she grazes here with it)
      schaap2: sheep(S, -10.0, 6.6, 'schaap2'),
      lam: befriend(S, lamb(S, -8.9, 6.4), { hop: 2.2, speed: 2.6, hello: () => S.sfx.peep() }),
      /* the meadow's companion: it bounds along after her (companion.js) */ otter: otter(
        S,
        21.6,
        -1.75,
        [
          [21.6, -1.75],
          [25.6, -1.9],
          [21.6, -4.3]
        ],
        null
      ) /* (it no longer brings up the snorkel: that lies in the beach's treasure now) */
    };
    // a flower she gives the lamb, the lamb wears on her head between her ears from then on (gifts.js)
    const lambFlower = keeps(S, herd.lam.f, 'lam', 'bloem', {
      at: fr => (fr === 3 ? [95, 30] : [102, 60]),
      size: 0.38,
      anchor: [0.5, 0.32],
      rot: -0.2,
      done: f => f.onTap()
    });
    herd.schaap2.f.face = -1;
    herd.reus = giant(S, 21.2, H_GRASS, 6.4); // the old giant asleep in the grass on the south shore (giant.js); (east and in a little: his hat lay over the edge, Oscar)
    for (const [cx, cz] of [
      [12.1, -7.8],
      [-10.4, 6.9],
      [28.0, -2.0],
      [0.6, -4.0]
    ])
      S.coinAt(cx, cz); // coins lying about: on the ridge's top, in the sheep's pen, at the far end, in the corn's round clearing
    // the nest on the mountain's top, where the egg hatches once the sun is put to bed (hatch.js); then the girls hug the
    // baby, and from up there her mama's stars light up in the sky, and a shooting star falls away south (mountain.js)
    {
      const [ox, oz] = S.at([0, 0]);
      herd.summit = summit(S, (x, z) => inPoly(TOPM, x - ox, z - oz), [23.8, H_TOPM, -10.75], [23.5, -10.75]);
      herd.nest = nest(S, 23.5, H_TOPM, -10.75, {
        drop: 10.7,
        sun: [-0.4, 1.1, -8.6],
        sisterFrom: [25.6, -10.4], // (she comes running in over the top: no steps up there any more)
        toTop: then => (toTop ? toTop(then) : then()), // (a tap on the sun from lower down: up the walls first)
        sisterWall: () => walls[2], // (her sister climbs up the last wall for the hatching, and down it after the stars)
        beacon: true,
        after: done => herd.summit.start(done)
      });
    }
    const benches = [bench(S, 11.9, H_RIDGE, -8.7)];
    const lamps = [
      [-6.0, 0.9],
      [18.7, 1.1]
    ].map(([x, z], n) => lantern(S, x, H_GRASS, z, n));
    const mills = []; // (the toy windmills are the village's)
    // dandelion clocks stand together, in two wild corners of their own (by the jetty's track; past the giant)
    const CLOCKS = [
      [17.8, -10.8],
      [18.6, -11.1],
      [18.3, -10.2],
      [19.1, -10.5],
      [17.7, -10.1],
      [26.1, 6.4],
      [26.9, 6.1],
      [26.5, 7.0],
      [27.3, 6.8],
      [25.9, 7.1]
    ];
    // a tap: she picks one, like any flower; walking through one blows its seeds off, and it is a bare stalk for a while.
    // The seeds are little paper parachutes that ride the meadow's wind a long way before they come down (walkfx.js;
    // Oscar, 2026-12-19: "de paardenbloemen in de wei, ja, ook een goed idee"). Her unicorn and her sister blow them too
    const seeds = fluff(S, { wind: [0.5, -0.15] });
    const clocks = CLOCKS.map(([x, z], i) => {
      const c = flora.add('dandelion', x, H_GRASS, z, { v: 0, scale: 0.9 + (i % 5) * 0.06 }),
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
            seeds.emit(wx, H_GRASS + c.H * 0.85, wz, 22);
          }
        }
      };
    });
    const flies = {
      vlinder1: butterfly(S, -11.2, 4.4, 'w1'),
      vlinder2: butterfly(S, 9.5, -2.6, 'w2', '#bba6ea', '#f6efe2'),
      vlinder3: butterfly(S, 22.0, 0.6, 'w3', '#f2c65c', '#e98f8f')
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
    const bare = (x, z) => {
      const on = inPoly(RIDGE[0].pts, x, z) ? null : inPoly(GRASS, x, z) ? GRASS : inPoly(GRASS_E, x, z) ? GRASS_E : null;
      return (
        !!on &&
        edgeDist(on, x, z) > 0.35 &&
        edgeDist(RIDGE[0].pts, x, z) > 0.35 &&
        !inPoly(POOL, x, z) &&
        edgeDist(POOL, x, z) > 0.35 &&
        !inPoly(CLIFF, x, z) &&
        edgeDist(CLIFF, x, z) > 0.35 &&
        !laid.some(o => inPoly(o, x, z) || edgeDist(o, x, z) < 0.25) &&
        !S.solids.some(q => Math.hypot(q.x - x, q.z - z) < 0.5)
      );
    };
    const cut = (cx, cz, rx, rz, seed, mat) => {
      const up = 0.012 + layer++ * 0.003;
      root.add(slab(blob(cx, cz, rx, rz, seed, 28, 0.09), H_GRASS + up, up, mat, mat));
      return H_GRASS + up;
    }; // a patch of other grass (not in `laid`: things grow on it)
    const spots = [],
      golden = [],
      R = rng(461);
    // the corn (corn.js CORN): rows running away from the camera, a stalk every 0.4 along them, with a mouth inside the
    // gate, a round clearing in the middle (a coin in it) and a little trodden one by the beach's bridge. Each stalk bends
    // away from whoever walks through and springs back; the ones between her and the camera bow down out of its way
    const corn = cardField(S, { mais: CORN }, null, { sway: ['mais'], part: { kinds: ['mais'], r: 10 } });
    {
      const RC = rng(483),
        open = (x, z) =>
          Math.hypot((x - 0.6) / 1.3, (z + 4.0) / 1.05) < 1 ||
          Math.hypot(x - GATE[0] - 0.4, z - GATE[1]) < 0.95;
      for (let x = CORN_X0 + 0.45; x < CORN_X1; x += 0.55)
        for (let z = -21; z < 12; z += 0.4) {
          const px = x + (RC() - 0.5) * 0.14,
            pz = z + (RC() - 0.5) * 0.12;
          if (inCorn(px, pz) && !open(px, pz)) corn.add('mais', px, H_GRASS, pz, { scale: 0.88 + RC() * 0.22 });
        }
      corn.build();
    }
    // the field's own ground: a darker, furrowed green under the corn, so from the ridge it reads as a field
    {
      const pts = [];
      for (let z = -21; z <= CORN_Z1 + 0.2; z += 0.25) {
        let lo = null;
        for (let x = CORN_X0 + 0.25; x < CORN_X1 + 0.2; x += 0.1)
          if (inPoly(GRASS0, x, z) && edgeDist(GRASS0, x, z) > 0.3 && ridgeAt(x, z) === H_GRASS && edgeDist(RIDGE[0].pts, x, z) > 0.15) {
            lo = x;
            break;
          }
        if (lo !== null) pts.push([lo, z]);
      }
      const right = [];
      for (let z = CORN_Z1 + 0.2; z >= -21; z -= 0.25) {
        let hi = null;
        for (let x = CORN_X1 + 0.2; x > CORN_X0; x -= 0.1)
          if (inPoly(GRASS0, x, z) && edgeDist(GRASS0, x, z) > 0.3 && ridgeAt(x, z) === H_GRASS && edgeDist(RIDGE[0].pts, x, z) > 0.15) {
            hi = x;
            break;
          }
        if (hi !== null) right.push([hi, z]);
      }
      const FIELD = [...pts, ...right];
      if (FIELD.length > 4) root.add(slab(FIELD, H_GRASS + 0.006, 0.004, paper('#9fae5c'), paper('#9fae5c')));
    }
    // the hay: two round bales and a loose heap of it in front of the farmhouse, in the farm's back meadow where the rabbits are
    const bales = [
      [-13.9, -6.2],
      [-13.3, -6.9]
    ];
    const HAY = [-11.4, -5.8];
    // the dandelions' two corners: wild, at the edges (by the track to the jetty, and in the east past the giant)
    cut(18.4, -10.6, 1.4, 1.0, 495, GROUND.high);
    cut(26.6, 6.6, 1.3, 1.0, 496, GROUND.high);
    // groves of umbrella trees (paper.js umbrella), two or three together, at the back and the sides, never in a row and
    // never at the rock; a few tufts at their feet
    const LONE = [
      [-15.2, -1.6, H_GRASS, 1.1],
      [-14.9, -7.8, H_GRASS, 0.95], // on the farm's west edge
      [-10.6, -13.4, H_GRASS, 1.0],
      [-8.6, -14.2, H_GRASS, 1.1], // behind the farmhouse and the paddock
      [9.8, -10.4, 0, 1.05],
      [13.4, -10.0, 0, 1.15], // on the ridge's back
      [17.4, -12.0, H_GRASS, 1.1],
      [18.6, -12.9, H_GRASS, 0.95], // in the valley's north-west corner
      [27.4, -12.4, H_GRASS, 1.05],
      [28.6, -11.4, H_GRASS, 1.15] // behind the mountain
    ].map(([x, z, y, r]) => [x, z, y || ridgeAt(x, z), r]); // (none along the south shore: there they stand between the camera and her)
    LONE.forEach(([x, z, y, r], k) => {
      S.umbrella(x, z, y, r, ['#7f9d5e', '#6f9057', '#86a466'][k % 3], '#a3bf76', 470 + k);
      for (const dx of [-0.4, 0.35]) spots.push([x + dx, y, z + 0.2 + R() * 0.1, { tuft: true }]);
    });
    // the hay: round bales lying at the wheat fields' ends, cut from paper like everything else (Oscar: they were 3D, paper
    // style would be better): the roll seen from the side, its rolled-up end towards us with a spiral, straw sticking out
    const BALE = {
      w: 220,
      h: 150,
      frames: 1,
      size: 0.72,
      thing: true,
      draw(g) {
        piece(g, '#E3C461', cU(cC(78, 78, 178, 78, 64, 64)));
        for (const y of [34, 58, 82, 106, 126])
          line(g, '#C9A94A', 2.4, [
            [96, y],
            [132, y + 3],
            [176, y - 1],
            [206, y + 2]
          ]);
        for (const [x, y, a] of [
          [118, 16, -0.5],
          [160, 18, 0.3],
          [204, 60, 0.9],
          [196, 118, 1.4],
          [140, 140, 1.8],
          [104, 142, 2.2]
        ])
          line(g, '#D9B957', 2, [
            [x, y],
            [x + Math.cos(a - 1.57) * 9, y + Math.sin(a - 1.57) * 9]
          ]);
        piece(g, '#D6B24F', cE(74, 78, 60, 64), 0.8);
        piece(g, '#E8CC6E', cE(74, 78, 50, 54), 0.3);
        const sp = [];
        for (let i = 0; i <= 40; i++) {
          const a = (i / 40) * Math.PI * 2 * 2.6,
            r = 4 + (i / 40) * 42;
          sp.push([74 + Math.cos(a) * r * 0.94, 78 + Math.sin(a) * r]);
        }
        line(g, '#B8923E', 2.6, sp);
        piece(
          g,
          '#B9675A',
          cP([
            [120, 12],
            [130, 12],
            [130, 144],
            [120, 144]
          ]),
          0.2
        ); // a red band round it
      }
    };
    bales.forEach(([x, z], i) => {
      if (!bare(x, z)) return;
      const f = S.figure('baal' + i, BALE),
        [wx, wz] = S.at([x, z]);
      f.x = wx;
      f.z = wz;
      f.floatY = f.y = H_GRASS;
      f.face = i % 2 ? -1 : 1;
      const nap = S.figure('hay-z' + i, ZED);
      nap.g.visible = false;
      S.perch('hay' + i, wx, H_GRASS + f.H * 0.91, wz, {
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
          const snooze = a.asleep !== false;
          const k = (a.t % 1.8) / 1.8;
          a.tilt = snooze ? 0.08 + 0.045 * Math.sin(a.t * 3) : 0;
          a.y = H_GRASS + f.H * 0.91 + (snooze ? 0 : 0.28 * Math.sin(Math.min(1, a.t / 0.36) * Math.PI));
          nap.g.visible = snooze && k < 0.85;
          nap.x = wx + pet.W * 0.32 + k * 0.22;
          nap.z = wz + 0.06;
          nap.floatY = nap.y = a.y + pet.H * 0.85 + k * 0.52;
        }
      });
      S.solid({ x, z, r: 0.38 });
    });
    // in front of the farmhouse, a loose heap of hay to run through: the straw flies up and comes down wherever it will, like the
    // forest's leaves (leafpile.js). And rabbits in the grass round it that hop off when she comes, to chase round the heap
    // and the paddock (walkfx.js flock, as the village's pigeons). Both Claude's, for Oscar's "more animals and some cute
    // interactions" (2026-12-20)
    const backYard = (x, z) =>
      x < GATE[0] - 0.6 &&
      z < -4.4 &&
      inPoly(GRASS0, x, z) &&
      edgeDist(GRASS0, x, z) > 0.8 &&
      !inPoly(PADDOCK, x, z) &&
      edgeDist(PADDOCK, x, z) > 0.4;
    const hay = leafPiles(S, [[HAY[0], HAY[1], 120, 1.35]], () => H_GRASS, backYard, {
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
        [-14.2, -4.8],
        [-9.8, -5.6],
        [-12.0, -7.8],
        [-9.6, -8.4]
      ],
      backYard,
      { shy: 1.5, speed: 3.2 }
    );
    // the first time, with the egg: a round bale lies against the field gate and the lamb is lost in the corn; the ewe calls
    // at the gate. She pushes the bale off and the gate swings open (corn.js). Any other time the gate stands open
    const STORY = !new URLSearchParams(location.search).has('set'),
      firstTime = () => STORY && S.quest.stage === 'ei';
    const gate = farmGate(S, {
      set: 'wei',
      gate: GATE,
      bale: BALE,
      rest: [-7.2, -0.6],
      wall: gateWall,
      open: () => !!S.gear.farmGate || !firstTime(),
      free: (x, z) =>
        x < GATE[0] - 0.45 &&
        inPoly(GRASS0, x, z) &&
        edgeDist(GRASS0, x, z) > 0.6 &&
        !inPoly(PASTURE, x, z) &&
        edgeDist(PASTURE, x, z) > 0.45 &&
        Math.hypot(x + 12.4, z + 10.6) > 1.7 &&
        !bales.some(([bx, bz]) => Math.hypot(x - bx, z - bz) < 0.8),
      done: () => {
        S.gear.farmGate = true;
        S.save();
      }
    });
    const lambLost = lostLamb(S, herd.lam, corn, {
      set: 'wei',
      mother: herd.schaap,
      spots: [
        [-1.6, -12.4],
        [3.0, -6.2],
        [-1.4, 3.2]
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
      gap: PATH_GAP,
      home: [19.8, 3.6],
      wall: gapWall,
      waiting: () => firstTime() && !S.gear.lambHome,
      found: () => !!S.gear.lambFound,
      onHome: () => {
        S.gear.lambHome = true;
        S.save();
      }
    });
    let si = 0;
    const grass = meadow(S, spots.length, () => spots[si++] || null, 462, 0, ['#7f9d5e', '#8fb06c', '#86a466'], bunch);
    // golden grass in tufts along the back of each tier, where it never hides her
    for (const [cx, cz, h, n] of [
      [21.0, -8.4, H_T1, 4],
      [27.6, -7.6, H_T1, 4],
      [21.6, -9.9, H_C4, 4],
      [25.6, -10.0, H_C4, 2],
      [22.2, -11.4, H_TOPM, 4],
      [25.3, -11.3, H_TOPM, 3]
    ])
      for (let i = 0; i < n; i++) golden.push([cx + (i - n / 2) * 0.28 + R() * 0.1, h + 0.02, cz - R() * 0.25]);
    for (const [x, y, z] of golden) flora.add('wheat', x, y, z, { scale: 0.75 + R() * 0.2 }); // (golden grass: wheat gone wild)
    // wild flowers in patches on the ridge's slopes, where the old fields' flowers went (every one picked, as before), and
    // poppies along the farmhouse's east wall (mine)
    {
      const RF = rng(497);
      const patch = (kind, cx, cz, rx, rz, n) => {
        for (let k = 0, tries = 0; k < n && tries < n * 6; tries++) {
          const a = RF() * 6.283,
            r = Math.sqrt(RF()),
            x = cx + Math.cos(a) * rx * r,
            z = cz + Math.sin(a) * rz * r;
          if (RIDGE.some(q => Math.abs(edgeDist(q.pts, x, z)) < 0.22) || !inPoly(GRASS, x, z) && !inPoly(GRASS_E, x, z)) continue;
          if (laid.some(o => inPoly(o, x, z))) continue;
          flora.add(kind, x, ridgeAt(x, z) + 0.01, z, { scale: 0.85 + RF() * 0.3 });
          k++;
        }
      };
      patch('lavender', 6.6, -3.0, 1.0, 1.6, 18);
      patch('poppy', 9.0, -10.6, 1.4, 0.8, 16);
      patch('lavender', 14.6, -3.6, 0.9, 1.8, 16);
      patch('poppy', 11.0, 2.4, 1.6, 0.9, 16);
      patch('poppy', -8.6, -3.0, 0.6, 0.9, 10);
    }
    flora.build();

    const NOTES = [392, 440, 523.3, 587.3, 659.3];
    let sung = 0,
      hopping = false;
    const [px0, pz0] = S.at([18.9, -3.4]),
      [px1, pz1] = S.at([28.1, -2.7]),
      sx = stones.map(s => S.at([s.x, s.z])[0]);
    function ring(s, i) {
      s.dip = 1;
      sung++;
      sfx.note(NOTES[i]);
      S.confetti(sx[i], 0.12, S.at([s.x, s.z])[1], ['#bfe3ea', '#f6efe2'], 5, undefined, 1.2);
    }
    stones.forEach((s, i) => {
      const play = () => ring(s, i);
      S.perch('note' + i, sx[i], H_GRASS + 0.09, S.at([s.x, s.z])[1], {
        radius: 30,
        land: play,
        tap: play,
        update(a) {
          a.y = H_GRASS + 0.09 + s.g.position.y + 0.38 * Math.sin(s.dip * Math.PI);
        }
      });
    });
    jetty(S, 'wei', [8.6, 8.6], [1, 1]); // a rustic jetty in the south-east, with a box of flowers: the boat comes in here too (boat.js, jetty.js)
    // the climb (climbwall.js): three walls of small stones on the rock faces, one up each tier, zigzagging up. The first
    // beside the waterfall from the pool's bank, the whole height of the fall; the second up the next tier's face; the last
    // up to the top and the nest. Up there a tap on anything lower takes her all the way down, wall by wall (Oscar,
    // 2026-11-30: "getting down from the mountian is hard with tapping on small screen"), and from below a tap on a wall or
    // on a tier above takes her up to it
    const faceAt = (poly, x) => {
      let best = -99;
      for (let v = -14; v <= 0; v += 0.01) if (inPoly(poly, x, v)) best = v;
      return best;
    };
    const walls = [
      climbWall(S, {
        x: 26.9,
        face: faceAt(CLIFF, 26.9),
        faceOf: x => faceAt(CLIFF, x),
        y0: H_GRASS,
        y1: H_T1,
        seed: 610
      }),
      climbWall(S, {
        x: 25.2,
        face: faceAt(CLIFF4, 25.2),
        faceOf: x => faceAt(CLIFF4, x),
        y0: H_T1,
        y1: H_C4,
        seed: 620
      }),
      climbWall(S, { x: 22.5, face: faceAt(TOPM, 22.5), faceOf: x => faceAt(TOPM, x), y0: H_C4, y1: H_TOPM, seed: 630 })
    ];
    const LEVELS = [H_GRASS, H_T1, H_C4, H_TOPM];
    {
      const [mx0, mz0] = S.at([19.0, -12.6]),
        [mx1, mz1] = S.at([31.0, -4.6]);
      const onMountain = (x, z) => x > mx0 && x < mx1 && z > mz0 && z < mz1;
      const levelOf = y => {
        let k = 0;
        LEVELS.forEach((h, i) => {
          if (Math.abs(h - y) < Math.abs(LEVELS[k] - y)) k = i;
        });
        return k;
      };
      const here = () => levelOf(girl.y || 0);
      // up, wall by wall, to tier `k`; then
      const upTo = (k, then) => {
        const l = here();
        if (l >= k) {
          if (then) then();
          return;
        }
        walls[l].up(() => upTo(k, then));
      };
      const downTo = (k, then) => {
        const l = here();
        if (l <= k) {
          if (then) then();
          return;
        }
        walls[l - 1].down(() => downTo(k, then));
      };
      toTop = then => upTo(3, then);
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
        const h = S.heightAt(wx, wz),
          l = here();
        if (h === null) {
          if (l === 0) return false;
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
    return {
      start: [W[0] + 1.4, W[1]],
      uni: [W[0] + 0.4, W[1] + 0.5],
      shadow: { follow: 20 },
      back: BACK,
      sky: 2,
      pets: [...meadowFolk(), herd.schaap, herd.schaap2, herd.lam, herd.otter].map(c => c.f),
      step(e) {
        const { dt, tick, stepped } = e;
        bakery.step(e);
        tramp.step(e);
        for (const q of Object.values(field)) if (!q.f.perched) q.step(e);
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
          ...benches,
          ...lamps,
          ...mills,
          ...clocks,
          ...Object.values(flies),
          ...Object.values(folk),
          ...Object.values(herd)
        ])
          if (!q.f?.perched) q.step(e);
        if (stepped) {
          const on = Math.floor(tick / 2) % 3;
          fall.forEach((g, i) => {
            g.visible = i === on;
          });
        }
        // the stones: stepping onto one makes it dip and sing its note (hers to play, like keys)
        // between two stones she is in the air: a hop as high as the gap is wide, so where she is says how high she is
        if (!S.playing() && girl.x > px0 && girl.x < px1 && girl.z > pz0 && girl.z < pz1) {
          let gap = 0;
          const ends = [px0 + 0.15, ...sx.flatMap(x => [x - 0.46, x + 0.46]), px1 - 0.15];
          for (let k = 0; k < ends.length; k += 2)
            if (girl.x > ends[k] && girl.x < ends[k + 1])
              gap = Math.sin(((girl.x - ends[k]) / (ends[k + 1] - ends[k])) * Math.PI);
          girl.lift = gap * 0.24;
          hopping = true;
        } else if (hopping) {
          hopping = false;
          if (!S.playing()) girl.lift = 0;
        }
        stones.forEach((s, i) => {
          const on =
            !S.playing() &&
            !(girl.lift > 0.05) &&
            Math.abs(girl.x - S.at([s.x, s.z])[0]) < 0.5 &&
            Math.abs(girl.z - S.at([s.x, s.z])[1]) < 0.5;
          if (on && !s.on) ring(s, i);
          s.on = on;
          if (s.dip > 0) s.dip = Math.max(0, s.dip - dt * 3);
          s.g.position.y = -0.05 * Math.sin(s.dip * Math.PI);
        });
      },
      toys: {
        ...flies,
        ...folk,
        ...herd,
        ...field,
        bakkerij: bake,
        trampoline: tramp,
        vlieger: theKite,
        ballon: theBalloon,
        bos: bunch,
        gras: grass,
        bloemen: flora,
        bank: benches[0],
        paardenbloem: clocks[0],
        pluis: seeds,
        mais: corn,
        hek: gate,
        hooi: hay,
        konijnen: rabbits,
        lamzoek: { state: () => ({ lost: lambLost.lost(), at: lambLost.at() }) },
        ooi: eweGap,
        stenen: { state: () => ({ sung }) },
        duiken: { state: () => ({ found, snorkel: S.gear.snorkel, swimming: !!girl.swimming }) }
      },
      shots: [
        // the climb (Oscar: "with camera angles and whatnot we can play around"): low under the mountain looking up its
        // steps; side-on along the ledge with the tiers towering over her; wider on the upper tier; and on the top the sea behind
        {
          name: 'top',
          zone: [21.0, -12.3, 26.6, -9.62],
          span: 9.5,
          tall: 7,
          rise: 0.22,
          riseTall: 0.3,
          ly: 0.2,
          fy: 1
        }, // (fy 1: the camera keeps her own height, high up here)
        {
          name: 'klim3',
          zone: [20.0, -9.62, 26.6, -8.3],
          span: 9,
          tall: 7,
          rise: 0.2,
          riseTall: 0.26,
          ly: 0.7,
          yaw: 0.45,
          fy: 1
        },
        {
          name: 'klim2',
          zone: [19.5, -8.3, 29.4, -6.0],
          span: 8.5,
          tall: 6.5,
          rise: 0.13,
          riseTall: 0.17,
          ly: 1.1,
          yaw: -0.35,
          fy: 1
        },
        // the giant (Oscar, 2026-12-19: "we can also do somethign interesting with close up camera when near the giant"):
        // low and close, so he lies across the picture like a hill and she is small beside his face (mine)
        { name: 'reus', zone: [16.8, 6.5, 26, 10.4], span: 7.5, tall: 6, rise: 0.15, riseTall: 0.3, ly: 0.3 },
        // close first, wide later (Oscar, 2026-12-19: "camera angle/position important here. we might go for up close first
        // and zoomed out later"; docs/islands/wei-farm-plan.md, shots A to C): the yard low and close, nothing past the fence;
        // in the corn close and high over her, looking down into the stalks round her; on the ridge far back and turned a
        // little towards the mountain, so climbing out of the corn opens up the valley and the nest's glow on the top
        { name: 'erf', zone: [-17, -20, GATE[0] + 0.1, 12], span: 9, tall: 6.5, rise: 0.26, riseTall: 0.4 },
        // in the corn: low and from the south, looking up the field's long side, so the stalks close in round her and the
        // rows run off ahead (Oscar, 2026-12-20: first "somewhat west ... show the mountain already", then "the field is
        // larger in north south direction ... maybe we need the camera more south instead of west. its ok not to show the
        // mountain"; and "the camera angle could be a bit lower"). The stalks between her and the camera bow away (part)
        {
          name: 'mais',
          zone: [GATE[0] + 0.1, -20, CORN_X1 - 0.2, CORN_Z1 + 0.4],
          span: 10,
          tall: 7,
          rise: 0.24,
          riseTall: 0.32,
          yaw: -0.25,
          ly: 1.8,
          min: 6,
          dof: 0.6
        },
        // the way down to the valley through the fence's gap: looking east past her over the valley, which opens up as she
        // and the sheep come round the ridge's foot
        {
          name: 'pad',
          zone: [14.8, -0.6, 18.6, 6.4],
          span: 12,
          tall: 7.5,
          rise: 0.3,
          riseTall: 0.4,
          yaw: -0.6,
          ax: 22,
          az: -3,
          fx: 0.75,
          fz: 0.85
        },
        {
          name: 'rug',
          zone: [CORN_X1 - 0.2, -14, 16.2, 4.6],
          span: 18,
          tall: 11,
          rise: 0.34,
          riseTall: 0.42,
          yaw: -0.4,
          ax: 22,
          az: -8,
          fx: 0.72,
          fz: 0.8,
          ly: 1.4,
          lag: 0.85
        },
        { name: 'waterval', zone: [18.4, -6.2, 29.2, -0.5], span: 12.5, rise: 0.4 }, // at the pool: looking down on the stones
        { name: 'wei', span: 15, tall: 8.5, rise: 0.3 }
      ],
      spots: { ...herd.reus.spots, ballon: [28.4, 3.3, 2.2], vlieger: [11.7, H_RIDGE + 0.3, -7.4] },
      places: {
        trampoline: [1.8, 7.9],
        cows: [-7.6, -7.6],
        hay: [-11.4, -4.2],
        goat: [10.0, -4.0],
        start: [W[0] + 1.4, W[1]],
        cross: [X[0], X[1]],
        hill: [11.4, -6.9],
        corn: [0.6, -4.0],
        gap: [15.2, 2.8],
        ridge: [6.6, -1.0],
        giant: [19.4, 7.6],
        top: [22.4, -10.4],
        climb: [27.2, -4.7], // (the foot of the first wall, beside the waterfall)
        balloon: [27.0, 3.4],
        bakery: [-12.4, -9.2],
        pool: [19.4, -2.2],
        far: [28.4, -2.6],
        south: [-0.5, 9.1],
        sheep: [-9.2, 4.4],
        fall: [23.5, -4.1]
      }
    };
  }
};
