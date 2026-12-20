// The beach: a wide island of sand south of the meadow, over a long bridge. Made for paper, not a port.
//   the sandcastle   every tap she builds a piece more; it stays; a tap on the finished castle and she jumps on it
//   the lighthouse   on its rock in the east: a tap lights it and its beams turn (at night it is on by itself)
//   the pier         out into the sea in the south; the gull on its posts, the seal on a rock beside its end
//   who lives here   the crab (dances, digs in), the turtle (tucks in, walks on), the gull, the seal
//   palms to shake (a coconut drops), a parasol and a bench to sit and look at the sea, a green dune with the fish kite
// Laid out on its map (docs/islands/strand.md): one boardwalk from the bridge to the pier, a square of planks halfway
// where the ways to the dunes and to the boat branch off, the dunes and the palms at the back.
// Everything tall stands in the north or at the sides: nothing between her and the camera where she plays.
import {
  THREE,
  rng,
  paper,
  slab,
  blob,
  ribbon,
  circlePts,
  inPoly,
  edgeDist,
  edgeMat,
  whiteEdge,
  sandMap,
  sandBump,
  WATER_Y
} from './kit.js';
import { way, ground } from './paths.js';
import { shore, meadow, bouquet, pinwheel, bench, lantern, GROUND } from './props.js';
import { palm, parasol, lighthouse, sandcastle } from './beach.js';
import { crab, gull, turtle, seal } from './critters2.js';
import { befriend } from './companion.js';
import { strandLand, regenboogLand, ORIGIN, BACK } from './lands.js';
import { voyage } from './voyage.js';
import { ferry } from './boat.js';
import { findSpots, inOval, plantAt, beachGrass, starfish, driftwood, rowboat } from './flora.js';
import { leapGap, SNORKEL } from './gear.js';
import { bubbleOver } from './bubble.js';
import { frisbee, kite } from './toys.js';
import { digging, sealBall, iceCream, lifeguard, sunbather } from './beach2.js';
import { CARDS3 } from './cards3.js';
import { lagoon } from './lagoon.js';
import { musician } from './folk.js';
import { gullSteals } from './feathers.js';
import { PEOPLE2, PROPS2 } from './people2.js';
import { captain } from './captain.js';
import { oarCarry } from './oarcarry.js';
import { gullGame } from './gullgame.js';
import { card } from './kit.js';
import { flock, prints } from './walkfx.js';
import { ANIMALS2 } from './animals2.js';
import { crabber, fisherwoman } from './steiger.js';

const H_SAND = -0.32,
  H_DUNE = 0,
  H_ROCK = -0.02,
  DECK = -0.12;
const COL = { plank: '#c9a878', post: '#8d6a48', rock: '#bdb6c9', rock2: '#cbc5d6', path: '#f3e6c4' };

export default {
  name: 'strand',
  build(S) {
    const root = S.root,
      P = c => paper(COL[c] || c);
    const rect = (x0, z0, x1, z1) => [
      [x0, z0],
      [x1, z0],
      [x1, z1],
      [x0, z1]
    ];
    const put = (m, x, y, z) => {
      m.position.set(x, y, z);
      root.add(m);
      return m;
    };
    const post = (x, z, h = 1.6, top = DECK + 0.2) => {
      // (square posts: folded card, not a smooth round)
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.11, h, 0.11), P('post'));
      m.castShadow = true;
      return put(m, x, top - h / 2, z);
    };
    const { SAND: SAND0, DUNE, ROCK, SEALROCK, bridge: BR } = strandLand();
    // The beach is a day at the seaside along one boardwalk (Oscar, 2026-12-01, docs/islands/strand.md): from the bridge
    // down to the pier, with a little square of planks halfway where a way goes west up onto the dunes and one east past
    // the lighthouse to the boat. Dunes at the back, flat sand in front to play on, the bay to swim in.
    // Where the bridge, the pier and the jetty come in, a notch is cut out of the sand as wide as the planks and a step
    // deep, as on the meadow (set-wei.js): the planks end in it, and two treads of their own wood step down to the sand
    // (the decks lie higher than the sand here). [a point on land, out along (ux, uz), half its width]
    // (the bridge from the meadow no longer lands on the sand: since 2026-12-20 it runs into the fishing jetty along the big
    // dune's foot, and the way onto the island is the stair over the dune. docs/islands/strand-dune-plan.md)
    const NOTCHES = [
      { c: [-1.0, 9.0], u: [0, 1], half: 0.65, wood: COL.plank, path: 0.85 }, // the pier
      { c: [15.0, 0], u: [1, 0], half: 0.65, wood: COL.plank, path: 0.75 } // the boat's jetty
    ];
    // where the line c + n s + u t leaves the polygon outward: [t, edge, point], or null
    const leave = (Pl, c, u, n, sv) => {
      let best = null;
      for (let i = 0; i < Pl.length; i++) {
        const [ax, az] = Pl[i],
          [bx, bz] = Pl[(i + 1) % Pl.length],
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
    const notch = (Pl, N) => {
      const { u, n } = N,
        A = leave(Pl, N.c, u, n, -N.half),
        B = leave(Pl, N.c, u, n, N.half);
      if (!A || !B) return Pl;
      const inner = sv => [N.c[0] + n[0] * sv + u[0] * N.tIn, N.c[1] + n[1] * sv + u[1] * N.tIn];
      A.inner = inner(-N.half);
      B.inner = inner(N.half);
      const L = Pl.length,
        fwd = (B.i - A.i + L) % L,
        back = (A.i - B.i + L) % L;
      let [f, g] = fwd < back || (fwd === 0 && A.q < B.q) ? [A, B] : [B, A];
      if (f.i === g.i && f.q > g.q) [f, g] = [g, f];
      const out = [f.pt, f.inner, g.inner, g.pt],
        m = f.i === g.i ? L : (f.i - g.i + L) % L;
      for (let k = 0; k < m; k++) out.push(Pl[(g.i + 1 + k) % L]);
      return out;
    };
    for (const N of NOTCHES) {
      const l = Math.hypot(...N.u);
      N.u = [N.u[0] / l, N.u[1] / l];
      N.n = [-N.u[1], N.u[0]];
      N.at = (t, sv = 0) => [N.c[0] + N.u[0] * t + N.n[0] * sv, N.c[1] + N.u[1] * t + N.n[1] * sv];
      const ts = [-N.half, N.half].map(sv => leave(SAND0, N.c, N.u, N.n, sv).t);
      N.tIn = Math.min(...ts) - 1.0; // (one step deep, from the shore's nearer side)
      N.deck = N.tIn + 0.6; // (the planks begin past the two treads)
      N.end = N.at(N.tIn - 0.02);
    }
    const SAND = NOTCHES.reduce(notch, SAND0);
    const [NP, NJ] = NOTCHES;

    /* ---------------- the land: sand, the green dune and its top, a low sand dune behind the ship ---------------- */
    // the dunes are the beach's heights, at the back (the camera looks north): the green dune in the north-west with a
    // higher top where the fish kite flies, and a low dune of sand along the north-east shore behind Captain Ko's ship.
    // Each is low enough to walk onto anywhere (she steps up 0.34)
    const H_TOP = H_DUNE + 0.22,
      H_RIDGE = H_SAND + 0.2;
    const DUNETOP = blob(-11.8, -3.1, 1.3, 0.9, 506, 36, 0.05),
      RIDGE = blob(7.6, -6.9, 2.0, 0.75, 505, 40, 0.05);
    // The big dune (since 2026-12-20, docs/islands/strand-dune-plan.md): a wall of sand across the north, between the
    // fishing jetty and the beach, in three tiers of card, each too high to step onto. The only way over is the wooden
    // stair at XC, up to a little lookout on the top: from the jetty nothing of the beach shows, from the top all of it
    // (five thin tiers, like the contour lines of a map cut from card: steep towards the jetty, a long slope towards the
    // beach, the top nearer the jetty)
    const XC = -6.0; // (where the stair crosses)
    const TIERS = [
      [-2.3, -7.2, 7.6, 3.3, 0.36],
      [-2.7, -7.55, 6.6, 2.75, 0.7],
      [-3.2, -7.85, 5.4, 2.2, 1.05],
      [-3.4, -8.1, 4.5, 1.6, 1.4],
      [-3.6, -8.25, 3.6, 1.0, 1.7]
    ].map(([cx, cz, rx, rz, up], i) => ({ pts: blob(cx, cz, rx, rz, 507 + i, 64, 0.065), h: H_SAND + up }));
    const D1 = TIERS[0].pts,
      H_TOPD = TIERS[TIERS.length - 1].h,
      H_LOOK = H_TOPD + 0.05;
    const groundAt = (x, z) => {
      for (let i = TIERS.length - 1; i >= 0; i--) if (inPoly(TIERS[i].pts, x, z)) return TIERS[i].h;
      return inPoly(DUNETOP, x, z)
              ? H_TOP
              : inPoly(DUNE, x, z)
                ? H_DUNE
                : inPoly(RIDGE, x, z)
                  ? H_RIDGE
                  : inPoly(ROCK, x, z)
                    ? H_ROCK
                    : H_SAND;
    };
    const duneSand = (c, s2) => paper(c, { map: sandMap, bump: sandBump, seed: s2 });
    shore(S, [
      [SAND, H_SAND, 0.55, GROUND.sand],
      [DUNE, H_DUNE, 0.32, GROUND.grass],
      [DUNETOP, H_TOP, H_TOP - H_DUNE, GROUND.high],
      [RIDGE, H_RIDGE, H_RIDGE - H_SAND, paper('#f1dcac', { map: sandMap, bump: sandBump })],
    ]);
    // (the tiers' cut sides are sand too, a shade darker: with the cardboard edge of the other heights they read as a
    // layered cake, not a dune)
    const duneSide = paper('#dcbc86', { map: sandMap, bump: sandBump });
    TIERS.forEach((T, i) =>
      root.add(
        slab(
          T.pts,
          T.h,
          T.h - (i ? TIERS[i - 1].h : H_SAND) + 0.02,
          duneSand(['#efd7a2', '#f1dba8', '#f3dfaf', '#f5e3b6', '#f7e8c0'][i], i),
          duneSide
        )
      )
    );
    root.add(slab(ROCK, H_ROCK, 0.32, P('rock2'), P('rock')));
    root.add(slab(SEALROCK, -0.3, 0.5, P('rock2'), P('rock')));
    // in each notch two treads of the planks' own wood, down from the deck to the sand
    const treads = [];
    for (const N of NOTCHES) {
      const w = N.half - 0.03;
      [
        [N.tIn - 0.05, N.tIn + 0.3, H_SAND + 0.07],
        [N.tIn + 0.3, N.deck, H_SAND + 0.14]
      ].forEach(([t0, t1, h]) => {
        const pts = [N.at(t0, -w), N.at(t1, -w), N.at(t1, w), N.at(t0, w)];
        root.add(slab(pts, h, h + 0.7, P(N.wood), edgeMat));
        treads.push([h, pts]);
      });
      // (the sand's floor keeps 0.22 in from its edge, so a floor of sand runs on up to the first tread: she walks on)
      const w2 = N.half - 0.03;
      treads.push([H_SAND, [N.at(N.tIn - 0.4, -w2), N.at(N.tIn, -w2), N.at(N.tIn, w2), N.at(N.tIn - 0.4, w2)]]);
    }
    // the bridge from the meadow (this set's, all the way), and the pier
    const PIER = { x0: -1.6, x1: -0.4, z0: NP.at(NP.deck)[1], z1: 15.6 },
      HEAD = { x0: -2.5, x1: 0.5, z0: 14.2, z1: 15.8 }; // (further west than it was: the bathing bay has the water east of it all to itself, with floats all round. Oscar, 2026-11-30)
    // (the bridge has a gap in the middle: the planks are gone. Her baby unicorn leaps it with her on its back, gear.js)
    const GAP = [-15.8, -14.2],
      // the fishing jetty along the big dune's foot: the bridge runs into its middle, the stair over the dune leaves it at XC
      JT = { x0: XC - 2.5, x1: 1.9, z0: -12.5, z1: -11.0 },
      BZ1 = JT.z0 + 0.02, // (the bridge's planks end where the jetty's begin)
      spare = new THREE.Group();
    spare.visible = false;
    spare.userData.live = true;
    root.add(spare);
    for (let z = BR.z0; z < BZ1 - 0.05; z += 0.32) {
      const pl = slab(rect(BR.x0 - 0.05, z, BR.x1 + 0.05, Math.min(z + 0.28, BZ1)), DECK, 0.06, P('plank'), edgeMat);
      if (z > GAP[0] - 0.1 && z < GAP[1] - 0.2) spare.add(pl);
      else root.add(pl);
    }
    for (let z = BZ1 - 1.2; z > BR.z0 + 0.6; z -= 1.7)
      if (z < GAP[0] - 0.4 || z > GAP[1] + 0.4) for (const x of [BR.x0, BR.x1]) post(x, z);
    const gap = leapGap(S, 0, GAP[0], GAP[1], DECK, spare);
    {
      // (six folded sides)
      const st = new THREE.Mesh(
        new THREE.CylinderGeometry(0.27, 0.3, 0.3, 6),
        paper('#d9cfc2', { extra: { flatShading: true } })
      );
      st.position.set(8.1 - 0.24, H_SAND + 0.15, 1.55);
      st.castShadow = true;
      root.add(st);
    }
    const guitar = musician(S, 'gitarist', PEOPLE2.gitarist, PROPS2.noot2, 8.1, 1.6, {
      sound: () => S.sfx.song('oldmac', 'guitar'),
      play: [0, 1],
      rest: 2,
      end: 3,
      from: [-0.05, 0.6],
      loop: 4.6,
      guests: () => [live.krab, live.schildpad]
    }); // she plays the guitar under the parasol (folk.js)
    const disc = frisbee(S, 2.6, H_SAND, 4.6); // a frisbee on the open sand east of the boardwalk: she throws, the unicorn fetches (toys.js)
    for (let z = PIER.z0; z < HEAD.z0; z += 0.32)
      root.add(
        slab(rect(PIER.x0 - 0.05, z, PIER.x1 + 0.05, Math.min(z + 0.28, HEAD.z0)), DECK, 0.06, P('plank'), edgeMat)
      );
    for (let z = HEAD.z0; z < HEAD.z1; z += 0.32)
      root.add(slab(rect(HEAD.x0 - 0.05, z, HEAD.x1 + 0.05, z + 0.28), DECK, 0.06, P('plank'), edgeMat));
    for (let z = PIER.z0 + 1.6; z < HEAD.z0; z += 1.7) for (const x of [PIER.x0, PIER.x1]) post(x, z);
    const perch = [
      [HEAD.x0, HEAD.z1 - 0.1],
      [HEAD.x1, HEAD.z1 - 0.1],
      [HEAD.x0, HEAD.z0 + 0.1]
    ];
    for (const [x, z] of perch) post(x, z, 2.4, DECK + 0.9); // the tall posts at the pier's head: the gull's
    post(HEAD.x1, HEAD.z0 + 0.1);

    /* ---------------- the fishing jetty, the stair over the big dune and the lookout on its top ---------------- */
    // (Oscar, 2026-12-19: "some more walking on jetty like wooden structed after the jump would be ok. we could see
    // characters fishing ... the feeling of walking over a dune and finally seeing the see is always magical irl")
    // the jetty: planks laid across, posts along both sides, none where the bridge comes in or the stair goes up
    for (let x = JT.x0; x < JT.x1 - 0.05; x += 0.32)
      root.add(slab(rect(x, JT.z0 - 0.03, Math.min(x + 0.28, JT.x1), JT.z1 + 0.03), DECK, 0.06, P('plank'), edgeMat));
    for (let x = JT.x0 + 0.1; x < JT.x1 - 0.6; x += 1.45) {
      if (Math.abs(x) > 1.0) post(x, JT.z0);
      if (Math.abs(x - XC) > 0.85) post(x, JT.z1);
    }
    post(JT.x1 - 0.06, JT.z0);
    post(JT.x1 - 0.06, JT.z1);
    rowboat(S, JT.x0 - 1.0, WATER_Y - 0.02, (JT.z0 + JT.z1) / 2, 0.25); // (tied up off the jetty's west end)
    // the stair: a row of wooden steps following the dune's face, each step a slab down into the sand, with a rope rail on
    // posts both sides. Its floor steps with the treads (each well under the 0.34 she steps up by herself)
    const OZ = S.at([0, 0])[1],
      stairs = [],
      treadMat = P('plank');
    const stair = prof => {
      const z0 = prof[0][0],
        z1 = prof[prof.length - 1][0],
        hAt = z => {
          for (let i = 1; i < prof.length; i++)
            if (z <= prof[i][0] || i === prof.length - 1) {
              const [a, b] = [prof[i - 1], prof[i]],
                k = Math.max(0, Math.min(1, (z - a[0]) / (b[0] - a[0])));
              return a[1] + (b[1] - a[1]) * k;
            }
        },
        // (never under the dune where its tiers run in under a step: a little above the highest it covers; and never a
        // step up of more than 0.26, more steps where the dune is steep)
        under = (za, zb) =>
          Math.max(...[XC - 0.5, XC, XC + 0.5].flatMap(x => [za, (za + zb) / 2, zb].map(z => groundAt(x, z)))),
        heights = n => {
          const dz = (z1 - z0) / n;
          return [...Array(n)].map((_, k) => Math.max(hAt(z0 + dz * (k + 0.5)), under(z0 + dz * k, z0 + dz * (k + 1)) + 0.05));
        };
      let n = Math.max(2, Math.round((z1 - z0) / 0.27)),
        hs = heights(n);
      while (n < 40 && hs.some((h, k) => k && Math.abs(h - hs[k - 1]) > 0.26)) hs = heights(++n);
      const dz = (z1 - z0) / n;
      for (let k = 0; k < n; k++) {
        const za = z0 + dz * k,
          h = hs[k];
        root.add(slab(rect(XC - 0.5, za, XC + 0.5, za + dz + 0.004), h, h - H_SAND + 0.04, treadMat, edgeMat));
      }
      const f = S.floor(Math.max(...hs), rect(XC - 0.5, z0, XC + 0.5, z1));
      f.fn = (wx, wz) => hs[Math.max(0, Math.min(n - 1, Math.floor((wz - OZ - z0) / dz)))];
      stairs.push({ z0, z1, hAt });
      // posts every few steps on both sides, and a rope from top to top
      const tops = [];
      for (let k = 0; k <= n; k += 3) tops.push([z0 + dz * Math.min(k, n - 0.5), hs[Math.min(k, n - 1)]]);
      if ((n - 1) % 3) tops.push([z1 - dz / 2, hs[n - 1]]);
      for (const sx of [XC - 0.54, XC + 0.54]) {
        tops.forEach(([z, h]) => post(sx, z, h - H_SAND + 0.55, h + 0.5));
        for (let i = 1; i < tops.length; i++) {
          const [za, ha] = tops[i - 1],
            [zb, hb] = tops[i],
            l = Math.hypot(zb - za, hb - ha),
            rope = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.035, l), P('#e9dcc0'));
          rope.position.set(sx, (ha + hb) / 2 + 0.47, (za + zb) / 2);
          rope.rotation.x = -Math.atan2(hb - ha, zb - za);
          root.add(rope);
        }
      }
    };
    // who sits on the jetty (steiger.js): the crabbing boy on its edge past the stair, facing the camera, and the
    // fisherwoman at its far end, looking out east over it, with the gull on the corner post beside her
    const jettyFolk = {
      krabber: crabber(S, JT.x0 + 0.95, JT.z0 - 0.04, DECK), // (at the ends, both: on her way along the jetty she never passes in front of, or behind, either of them)
      visvrouw: fisherwoman(S, JT.x1 - 0.5, (JT.z0 + JT.z1) / 2 - 0.1, 1, [JT.x1 - 0.06, JT.z0, DECK + 0.2])
    };
    const LOOK = { z0: -9.08, z1: -7.42 };
    // up from the jetty to the lookout, and down from it to the beach (where the dune's tiers end, the stair is a little
    // above them all the way: they must never cover a step)
    stair([
      [JT.z1, DECK + 0.08],
      [LOOK.z0, H_LOOK - 0.04]
    ]);
    stair([
      [LOOK.z1, H_LOOK - 0.04],
      [-2.95, H_SAND + 0.06]
    ]);
    // the lookout: a square of planks on the dune's top, a rail round its two sides
    root.add(slab(rect(XC - 0.8, LOOK.z0, XC + 0.8, LOOK.z1), H_LOOK, 0.5, P('plank'), edgeMat));
    S.floor(H_LOOK, rect(XC - 0.8, LOOK.z0, XC + 0.8, LOOK.z1));
    for (const sx of [XC - 0.84, XC + 0.84])
      for (const z of [LOOK.z0 + 0.05, (LOOK.z0 + LOOK.z1) / 2, LOOK.z1 - 0.05]) post(sx, z, 0.9, H_LOOK + 0.5);

    const pool = lagoon(S, { y: WATER_Y, sand: SAND0, x0: 1.2 }); // the bathing bay: the sea south of the sand, east of the pier, calm and light; anybody swims there (lagoon.js; its water before the sand's floor)
    S.sea({ land: [SAND, SEALROCK, pool.land], x0: -46, x1: 46, z0: -26, z1: 58, deep: [230, 180, 0, 0], fine: 1.8 }); // (the open sea's waves are cut round the bay)

    S.floorBox(DECK, BR.x0, BR.z0, BR.x1, BZ1 + 0.05);
    S.floorBox(DECK, JT.x0, JT.z0, JT.x1, JT.z1);
    S.floorBox(DECK, PIER.x0, PIER.z0, PIER.x1, HEAD.z0 + 0.1);
    S.floorBox(DECK, HEAD.x0, HEAD.z0, HEAD.x1, HEAD.z1);
    S.floorBox(DECK, NJ.at(NJ.deck)[0], -0.6, 16.5, 0.6); // the boat's jetty (its planks are laid with the boat, below)
    for (const [h, pts] of treads) S.floor(h, pts);
    S.floor(H_ROCK, ROCK);
    // the big dune's tiers: too high to step onto from below, and she keeps a hand off their edges; the stair's rails are
    // walls, so she stays on the boards all the way over
    // (a floor a little wider than the dune: she stops a hand off its foot, not with half of her in the sand; the stair's
    // floors, registered first, win where they cross it)
    S.floor(H_TOPD, blob(-2.3, -7.2, 7.6 + 0.3, 3.3 + 0.3, 507, 64, 0.065));
    for (const st of stairs)
      for (const sx of [XC - 0.56, XC + 0.56]) S.wall(sx, (st.z0 + st.z1) / 2, 0.05, (st.z1 - st.z0) / 2 - 0.02);
    for (const sx of [XC - 0.86, XC + 0.86]) S.wall(sx, (LOOK.z0 + LOOK.z1) / 2, 0.05, (LOOK.z1 - LOOK.z0) / 2);
    S.floor(H_TOP, DUNETOP);
    S.floor(H_DUNE, DUNE);
    S.floor(H_RIDGE, RIDGE);

    /* ---------------- paths: boards laid on the sand ---------------- */
    const laid = [];
    let layer = 0,
      top = H_SAND; // (the top of the last piece laid)
    // (the boardwalk's ground gets a cut edge of its own colour: where a way runs into the square or into a landing, a pale
    // one drew a seam across the boards, one piece laid on top of another instead of one boardwalk)
    const BOARDS_HEX = ground('boards').color.getHexString();
    const lay = (pts, c, y = H_SAND) => {
      const up = 0.015 + layer++ * 0.003;
      const m = typeof c === 'string' ? P(c) : c;
      root.add(slab(pts, y + up, up, m, m.color && m.color.getHexString() === BOARDS_HEX ? m : whiteEdge));
      laid.push(pts);
      top = y + up;
      return pts;
    };
    const WOODS = ['#d9b98c', '#cfac7c', '#e2c59c', '#c8a676'];
    // a board across a way, on the piece laid last: [middle, which way the way runs (a unit), half its length, half its
    // width]. A sliver of paper printed on it, no edge of another colour, like the boardwalk's own boards (paths.js; Oscar
    // found raised pieces "like walking on lego")
    const board = ([x, z], [ax, az], hl, hw, k) => {
      const m = P(WOODS[k % WOODS.length]),
        pts = [
          [x - az * hl - ax * hw, z + ax * hl - az * hw],
          [x - az * hl + ax * hw, z + ax * hl + az * hw],
          [x + az * hl + ax * hw, z - ax * hl + az * hw],
          [x + az * hl - ax * hw, z - ax * hl - az * hw]
        ];
      root.add(slab(pts, top + 0.004, 0.004, m, m));
    };
    // where a way leaves a bridge, the pier or the jetty it is as wide as the planks and narrows to its own width over a
    // step or so, boards laid across all the way (Oscar on the meadow: "the bridge is wider than the start of the path")
    const FLARE = 1.3;
    for (const N of NOTCHES) {
      const side = [],
        wide = f => N.half - 0.03 + (N.path / 2 - (N.half - 0.03)) * f * f * (3 - 2 * f); // (a soft curve in, not a straight funnel)
      for (let k = 0; k <= 8; k++) side.push([N.tIn - 0.07 - (k / 8) * (FLARE - 0.05), wide(k / 8)]);
      lay([...side.map(([t, h]) => N.at(t, h)), ...side.reverse().map(([t, h]) => N.at(t, -h))], ground('boards'));
      for (let t = N.tIn - 0.2, k = 0; t > N.tIn - FLARE + 0.15; t -= 0.34, k++)
        board(N.at(t), [-N.u[0], -N.u[1]], wide((N.tIn - 0.02 - t) / FLARE) * 0.92, 0.125, k + 1);
    }
    const from = N => N.at(N.tIn - FLARE + 0.02); // (a way starts where its landing has narrowed)
    // the square of planks halfway down the boardwalk, where the ways to the dunes and to the boat branch off
    const X = [0.3, -2.0],
      SQ = 0.78; // (half its side)
    const FOOT = [XC, -2.98]; // (where the stair over the dune comes down onto the sand)
    way(root, lay, [FOOT, [XC + 0.3, -2.2], [-3.2, -1.7], [X[0] - SQ + 0.02, X[1] + 0.1]], 0.85, 531, 'boards'); // the boardwalk: from the stair's foot to the square,
    way(root, lay, [[X[0], X[1] + SQ - 0.02], [0.1, 1.6], [-0.5, 5.0], from(NP)], 0.85, 535, 'boards'); // and on to the pier
    way(
      root,
      lay,
      [[X[0] + SQ - 0.02, X[1]], [4.0, -1.8], [7.4, -1.3], [10.0, -0.95], [12.4, -0.45], from(NJ)],
      0.75,
      532,
      'boards'
    ); // east, past Ko's ship and along the lighthouse rock's foot, to the boat's jetty
    // west: up onto the green dune, two treads at its edge, and across it to the foot of the kite's top
    {
      const a = [XC - 0.1, -2.5],
        b = [-9.9, -2.7],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
      let s = 0;
      while (s < l && !inPoly(DUNE, a[0] + d[0] * s, a[1] + d[1] * s)) s += 0.02;
      const E = t => [a[0] + d[0] * (s + t), a[1] + d[1] * (s + t)];
      way(root, lay, [a, E(-0.66)], 0.7, 533, 'boards');
      [
        [-0.64, -0.34, H_SAND + 0.11],
        [-0.34, -0.02, H_SAND + 0.22]
      ].forEach(([t0, t1, h]) => {
        const [p0, p1] = [E(t0), E(t1)],
          w = 0.36,
          pts = [
            [p0[0] + d[1] * w, p0[1] - d[0] * w],
            [p1[0] + d[1] * w, p1[1] - d[0] * w],
            [p1[0] - d[1] * w, p1[1] + d[0] * w],
            [p0[0] - d[1] * w, p0[1] + d[0] * w]
          ];
        root.add(slab(pts, h, h - H_SAND + 0.02, P(WOODS[1]), edgeMat));
        S.floor(h, pts);
        laid.push(pts);
      });
      way(root, lay, [E(0.02), b, [-10.6, -2.9]], 0.7, 534, 'boards', H_DUNE);
    }
    // the square itself, laid over the ways' ends: planks across, on a bed of the boardwalk's own ground
    lay(rect(X[0] - SQ, X[1] - SQ, X[0] + SQ, X[1] + SQ), ground('boards'));
    for (let k = 0; k < 5; k++) board([X[0], X[1] - 0.6 + k * 0.3], [0, 1], 0.72, 0.135, k + 2);
    S.floor(H_SAND, SAND, 0.22);

    /* ---------------- things ---------------- */
    // the gull's bucket game, on the open sand west of the sandcastle: three upturned buckets, its fish under one (gullgame.js)
    const bucketGame = gullGame(S, -6.05, 1.8);
    S.solid({ x: -6.05, z: 1.8, r: 0.95 });
    const light = lighthouse(S, 11.5, H_ROCK, -3.6),
      castle = sandcastle(S, -3.4, H_SAND, 3.2),
      bunch = bouquet(S);
    // palms in groves on the dunes at the back: two behind the kite's top, two at the green dune's corner by the bridge
    // (palms[2] is the one to shake, `palm` below), three on the sand dune behind the ship
    // (since 2026-12-20: on the green dune in the west, by the stair's foot, and on the sand dune behind the ship; none on
    // the big dune, whose bare top is the skyline from the jetty)
    const palms = [
      [-11.2, -4.4, 1],
      [-13.0, -3.8, 2],
      [-8.5, -3.7, 3],
      [6.4, -7.0, 4],
      [8.9, -6.85, 5],
      [7.6, -7.25, 6],
      [-9.3, -4.75, 7]
    ].map(([x, z, n]) => palm(S, x, groundAt(x, z), z, 560 + n, 2.3 + (n % 3) * 0.3));
    parasol(S, -13.2, H_SAND, -0.6); // (the family's corner at the green dune's west tip, beside it, not in front of anybody looking north. Oscar's rule: nothing between the camera and her)
    parasol(S, 7.4, H_SAND, 1.2, '#9ed9cf', '#fbf5ea');
    const benches = [bench(S, -14.0, H_SAND, -0.4)];
    const lamps = []; // (the lighthouse is the beach's light)
    // (no driftwood: the round 3D logs looked out of place on the paper beach. Oscar, 2026-11-30)
    const mills = [];
    for (const [cx, cz] of [
      [XC + 0.3, (LOOK.z0 + LOOK.z1) / 2],
      [10.0, -2.5],
      [-0.6, 15.4],
      [-5.0, 7.8]
    ])
      S.coinAt(cx, cz); // coins lying about: on the lookout on the big dune, on the lighthouse's rock, at the end of the pier, by the turtle
    const live = {
      krab: befriend(
        S,
        crab(S, 5.2, 3.6, [
          [5.2, 3.6],
          [8.2, 5.0],
          [3.9, 1.2]
        ]),
        { speed: 2.4, hop: 0.8, gap: 1.0, hello: () => S.sfx.click() }
      ), // the beach's companion: it scuttles after her (companion.js)
      schildpad: turtle(S, -6.2, 6.4, [
        [-6.2, 6.4],
        [-2.6, 7.2],
        [-10.2, 5.2]
      ]),
      meeuw: gull(S, [
        [perch[0][0], perch[0][1], DECK + 0.9],
        [perch[1][0], perch[1][1], DECK + 0.9],
        [perch[2][0], perch[2][1], DECK + 0.9]
      ]),
      zeehond: seal(S, -4.2, 14.45, -0.3)
    };
    // Walk-through things (walkfx.js; Oscar, 2026-12-19: "voor het strand de voetstappen ... zeker doen. De krabbetjes ook.
    // Strandlopertjes ook", and: no fake waves washing anything away). Her footprints, her sister's and the unicorn's
    // round hooves stay in the sand a while and fade; three little crabs on the east shore scuttle off sideways when she
    // comes and dig themselves in, and come up again; four sandpipers on the west shore run off on their legs and peck
    const SANDY = ['#ecd3a0', '#f7ecd0', '#e2c58a'];
    const steps = prints(S, {
      on: (x, z) =>
        inPoly(SAND, x, z) && !inPoly(DUNE, x, z) && Math.abs((S.heightAt(...S.at([x, z])) ?? 99) - H_SAND) < 0.03,
      col: '#c39f62',
      ground: '#ecd3a0',
      life: 40
    });
    const shoreAt = (x, z, d) => inPoly(SAND, x, z) && edgeDist(SAND, x, z) > 0.35 && edgeDist(SAND, x, z) < d;
    const crabs = flock(
      S,
      'krab',
      [
        [13.2, 2.2],
        [13.0, 3.4],
        [14.1, 1.2]
      ],
      (x, z) => shoreAt(x, z, 2.2) && x > 12.2 && z > 0.6 && Math.hypot(x - 10.4, z - 4.5) > 2.6,
      {
        name: 'krabbetje',
        spec: { ...ANIMALS2.krab, size: 0.3 },
        frames: { stand: 0, peck: 1, go: [1, 2], dug: 3 },
        dig: SANDY,
        speed: 1.8,
        shy: 1.1
      }
    );
    const pipers = flock(
      S,
      'strandloper',
      [
        [-12.2, 2.6],
        [-12.9, 1.8],
        [-11.6, 3.4],
        [-12.3, 4.1]
      ],
      (x, z) =>
        shoreAt(x, z, 2.4) && x < -9.6 && Math.hypot(x + 13.2, z + 0.6) > 1.4 && Math.hypot(x + 14.0, z + 0.4) > 1.2,
      { shy: 1.5, speed: 3.0 }
    );
    pool.wade(live.krab.f); // (the gull's feather comes when it steals her ice cream: feathers.js, below)   // (the crab, following her into the lagoon, is in it up to its middle)
    // more to do, and more people (beach2.js): the spade and the treasure, the seal's ball, the fish kite, the ice cream man, the lifeguard, the sunbather
    const digOk = (x, z) =>
      inPoly(SAND, x, z) &&
      edgeDist(SAND, x, z) > 0.7 &&
      !inPoly(DUNE, x, z) &&
      edgeDist(DUNE, x, z) > 0.3 &&
      !inPoly(ROCK, x, z) &&
      !inPoly(RIDGE, x, z) &&
      edgeDist(RIDGE, x, z) > 0.3 &&
      !laid.some(o => inPoly(o, x, z)) &&
      !(x > PIER.x0 - 0.4 && x < PIER.x1 + 0.4 && z > PIER.z0 - 0.4) &&
      !pool.has(x, z);
    const spade = digging(S, -2.0, 3.75, H_SAND, [-8.8, 5.6], digOk),
      sealToy = sealBall(S, live.zeehond, [-1.8, 14.7], DECK);
    const fishKite = kite(S, -11.8, H_TOP, -3.2, () => true, CARDS3.viskite, 'viskite'); // (the whole beach is windy)
    const people = {
      ijsverkoper: iceCream(S, 1.6, 0.5), // (beside the boardwalk just south of the square, where everybody passes; the sandcastle across the way)
      badmeester: lifeguard(S, 9.75, 6.25),
      zonnebader: sunbather(S, 11.9, 3.3)
    };
    people.badmeester.f.face = -1; // (the lifeguard on her chair on the sand above the bay, looking out over it)   // the gull's feather for the wings (paper.js)
    // the gull swoops down and steals her ice cream, and flies off with it to the top of the parasol; scared there, it drops it, and a feather (feathers.js)
    const theft = { step() {}, state: () => ({ mode: null, steals: 0 }) }; // (the gull no longer steals her ice cream for its feather: its bucket game gives it now, gullgame.js. Oscar, 2026-12-03)   // (to the top of the red parasol by the cart, where she can see it)
    // the boat to the rainbow island, at a short jetty where the bridge used to start (boat.js): the rainbow island's end of it is its jetty (set-regenboog.js)
    const RB = { z0: -0.6, z1: 0.6 },
      JX = NJ.at(NJ.deck)[0], // (its planks begin in its notch)
      JE = 16.5,
      RBJ = regenboogLand().bridge,
      rb = [ORIGIN.regenboog[0] - ORIGIN.strand[0], ORIGIN.regenboog[1] - ORIGIN.strand[1]]; // (the beach's jetty, out east where the old bridge began; the island's, far out at sea)
    for (let x = JX; x < JE; x += 0.32)
      root.add(
        slab(
          [
            [x, RB.z0 - 0.05],
            [Math.min(x + 0.28, JE), RB.z0 - 0.05],
            [Math.min(x + 0.28, JE), RB.z1 + 0.05],
            [x, RB.z1 + 0.05]
          ],
          -0.12,
          0.06,
          paper('#c9a878'),
          edgeMat
        )
      );
    for (const x of [JX + 1.1, JE - 0.15])
      for (const z of [RB.z0, RB.z1]) {
        const m = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.6, 0.11), paper('#8d6a48'));
        m.castShadow = true;
        m.position.set(x, -0.72, z);
        root.add(m);
      }
    const theBoat = ferry(S, [
      { name: 'strand', stand: S.at([JE - 0.3, 0]), moor: S.at([JE + 1.2, 0]) },
      {
        name: 'regenboog',
        // (out past the jetty's end, not under it: Oscar 2026-12-18 "the boat is sort of under the jetty. move it more left")
        stand: S.at([rb[0] + RBJ.x0 + 0.4, rb[1] + (RBJ.z0 + RBJ.z1) / 2]),
        moor: S.at([rb[0] + RBJ.x0 - 1.24, rb[1] + (RBJ.z0 + RBJ.z1) / 2]),
        low: true,
        open: () => !S.shared.island || S.shared.island.risen()
      }
    ]);
    S.shared.boat = theBoat; // (the candy island's parrot takes one of its oars: parrotoar.js)
    const homeOar = oarCarry(S, theBoat); // up from the dive with the oar: held up high, carried on her shoulder to the boat, laid in (oarcarry.js)
    const theVoyage = voyage(S, theBoat, { x: ORIGIN.regenboog[0] - 27, z: ORIGIN.regenboog[1] + 39 }); // (over the sunk island, west of its rainbow: where it rises under the boat, at the end of the band after the last ring)   // what she meets on the way (voyage.js)
    const ko = captain(S, 6.9, H_SAND, -4.5); // Captain Ko on his ship, stuck in the sand north of the lighthouse path (captain.js)
    // the ring of bubbles out in the bathing bay: down there lie the boat's oars. With the snorkel she swims
    // onto it and dives (set-duik.js, seen from the side); without it she thinks of the snorkel
    const DIVE = [7.6, 12.0]; // (clear of the rubber duck and east of the seal's rock, so nothing stands in front of her)
    const diveSpot = (() => {
      const g = new THREE.Group();
      g.position.set(DIVE[0], WATER_Y + 0.03, DIVE[1]);
      g.userData.live = true;
      root.add(g);
      // (Oscar, 2026-12-01: "the diving spot there only really needs the bubbles and some sparkles as indicator": no dark
      // patch, no oars' shadows, no ring of foam; a finger finds it by a patch nobody sees)
      const hitPad = new THREE.Mesh(
        new THREE.CylinderGeometry(0.7, 0.7, 0.5, 16),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitPad.scale.z = 0.7;
      hitPad.position.y = 0.2;
      g.add(hitPad);
      // bubbles cut from paper (Oscar, 2026-11-30: "the bubbles where we can dive is weird. it should be drawn paper style"):
      // round paper bubbles, each with a shine, rising out of the middle, swelling and popping; now and then a sparkle
      const bubs = [...Array(6)].map((_, i) => {
        const b = new THREE.Group(),
          r = 0.07 + (i % 3) * 0.035;
        b.add(card(circlePts(r, 660 + i, 16), 0.012, P('#eef8fb'), whiteEdge));
        const sh = card(circlePts(r * 0.3, 670 + i, 8), 0.006, P('#ffffff'), whiteEdge);
        sh.position.set(-r * 0.35, r * 0.35, 0.012);
        b.add(sh);
        b.castShadow = false;
        g.add(b);
        return { m: b, a: i * 1.05, r: 0.05 + (i % 3) * 0.08, ph: i / 6 };
      });
      const think = bubbleOver(S, 'gedachte-snorkel', SNORKEL, 0, 1.0);
      let wishes = 0;
      S.tap(
        g,
        () => {
          if (S.playing()) return;
          const [wx, wz] = S.at(DIVE);
          if (!S.gear.snorkel) {
            S.walkThen(
              wx - 0.9,
              wz - 1.2,
              () => {
                wishes++;
                S.girl.face = 1;
                think.show(3, S.girl);
                S.sfx.rustle();
              },
              1.6
            );
            return;
          }
          S.walkThen(wx, wz, () => {}, 0.3);
        },
        'duikplek'
      );
      return {
        state: () => ({ wishes, wishing: think.on() }),
        step({ dt, time }) {
          think.step(dt);
          if (Math.floor(time / 0.7) !== Math.floor((time - dt) / 0.7)) {
            const a = time * 2.3;
            S.confetti(
              ...S.at([DIVE[0] + Math.cos(a) * 0.35, DIVE[1]]).flatMap((v, j) =>
                j ? [WATER_Y + 0.15, v + Math.sin(a) * 0.2] : [v]
              ),
              ['#f2c65c', '#fbf7ee'],
              2,
              S.starGeo,
              0.7
            );
          }
          for (const b of bubs) {
            const k = (time * 0.45 + b.ph) % 1,
              was = (time * 0.45 - dt * 0.45 + b.ph) % 1;
            b.m.position.set(Math.cos(b.a) * b.r, 0.05 + k * 0.55, Math.sin(b.a) * b.r * 0.6);
            b.m.scale.setScalar(k < 0.85 ? 0.5 + k * 0.7 : 0);
            if (was < 0.85 && k >= 0.85)
              S.confetti(
                ...S.at([DIVE[0] + Math.cos(b.a) * b.r, DIVE[1]]).flatMap((v, j) => (j ? [WATER_Y + 0.55, v] : [v])),
                ['#fbf7ee', '#cfeaf0'],
                3,
                undefined,
                0.6
              );
          }
        }
      };
    })();
    S.door(
      'duik',
      [DIVE[0] - 0.4, DIVE[1] - 0.35, DIVE[0] + 0.4, DIVE[1] + 0.35],
      [DIVE[0] + 1.1, DIVE[1] - 0.5],
      [0, 1],
      true,
      null,
      null,
      () => !!S.gear.snorkel
    );
    // beach grass on the dune (with flowers to pick), and shells and pebbles on the sand
    const grass = meadow(
      S,
      0,
      R2 => {
        const x = -14.5 + R2() * 5.8,
          z = -5.4 + R2() * 5.0;
        if (
          !inPoly(DUNE, x, z) ||
          edgeDist(DUNE, x, z) < 0.3 ||
          edgeDist(DUNETOP, x, z) < 0.2 ||
          laid.some(o => inPoly(o, x, z) || edgeDist(o, x, z) < 0.22) ||
          S.solids.some(q => Math.hypot(q.x - x, q.z - z) < 0.5)
        )
          return null;
        return [x, groundAt(x, z), z];
      },
      562,
      10,
      ['#a8bd7c', '#b9c98a', '#93ad6a'],
      bunch
    );
    // planted, not scattered (docs/plan/look.md): beach grass in clumps round the dune, the shells where the sea left them (a line along
    // the south shore, and two heaps), starfish in threes by the water
    {
      const BR2 = rng(563),
        duneOk = (x, z) =>
          inPoly(DUNE, x, z) &&
          edgeDist(DUNE, x, z) > 0.22 &&
          edgeDist(DUNETOP, x, z) > 0.2 &&
          !laid.some(o => inPoly(o, x, z) || edgeDist(o, x, z) < 0.25) &&
          !S.solids.some(q => Math.hypot(q.x - x, q.z - z) < 0.5),
        ridgeOk = (x, z) =>
          inPoly(RIDGE, x, z) && edgeDist(RIDGE, x, z) > 0.2 && !S.solids.some(q => Math.hypot(q.x - x, q.z - z) < 0.5);
      const sandOk = (x, z) =>
        inPoly(SAND, x, z) &&
        edgeDist(SAND, x, z) > 0.5 &&
        !inPoly(DUNE, x, z) &&
        edgeDist(DUNE, x, z) > 0.3 &&
        !inPoly(ROCK, x, z) &&
        !inPoly(RIDGE, x, z) &&
        edgeDist(RIDGE, x, z) > 0.3 &&
        !laid.some(o => inPoly(o, x, z) || edgeDist(o, x, z) < 0.25) &&
        !S.solids.some(q => Math.hypot(q.x - x, q.z - z) < 0.7) &&
        !(x > PIER.x0 - 0.6 && x < PIER.x1 + 0.6 && z > PIER.z0 - 1.5) &&
        !pool.has(x, z);
      plantAt(
        S,
        findSpots(BR2, 6, 1.3, R2 => [-14.5 + R2() * 5.8, -5.4 + R2() * 5.0], duneOk).flatMap(([cx, cz]) =>
          inOval(BR2, cx, cz, 0.5, 0.34, 5, 0.16, duneOk).map(([x, z]) => [x, groundAt(x, z), z])
        ),
        563,
        beachGrass
      );
      // and marram on the sand dune behind the ship, in clumps between its palms
      plantAt(
        S,
        findSpots(BR2, 5, 1.2, R2 => [5.6 + R2() * 4.0, -7.6 + R2() * 1.4], ridgeOk).flatMap(([cx, cz]) =>
          inOval(BR2, cx, cz, 0.45, 0.3, 4, 0.15, ridgeOk).map(([x, z]) => [x, H_RIDGE, z])
        ),
        565,
        beachGrass
      );
      // marram on the big dune: thick on every tier, kept off the stair and the lookout (the bare boards and the rails show
      // where the way over is)
      const stairBox = (x, z) => Math.abs(x - XC) < 1.15 && z > JT.z1 - 0.2 && z < -2.7,
        bigOk = (x, z) =>
          inPoly(D1, x, z) &&
          !stairBox(x, z) &&
          TIERS.every(T => !inPoly(T.pts, x, z) || edgeDist(T.pts, x, z) > 0.14) &&
          TIERS.every(T => inPoly(T.pts, x, z) || edgeDist(T.pts, x, z) > 0.1);
      plantAt(
        S,
        findSpots(BR2, 40, 0.95, R2 => [-9.8 + R2() * 15.2, -10.4 + R2() * 6.6], bigOk).flatMap(([cx, cz]) =>
          inOval(BR2, cx, cz, 0.5, 0.32, 5, 0.15, bigOk).map(([x, z]) => [x, groundAt(x, z), z])
        ),
        566,
        beachGrass
      );
      const shore = x => {
          for (let z = 9.6; z > 0; z -= 0.05) if (inPoly(SAND, x, z) && edgeDist(SAND, x, z) > 1.0) return z;
          return null;
        },
        cols = ['#fbf5ea', '#f4c6b8', '#e8d5b0', '#cbc5d6', '#f6dfa6'],
        shells = [];
      for (let x = -12.4; x < 12.6; x += 0.2 + BR2() * 0.3) {
        const z0 = shore(x);
        if (z0 === null) continue;
        const z = z0 - 0.15 + Math.sin(x * 1.3) * 0.22 + (BR2() - 0.5) * 0.2;
        if (sandOk(x, z)) shells.push([x, z]);
      }
      for (const [hx, hz] of [
        [-11.8, 1.8],
        [13.2, 1.8]
      ])
        for (const [x, z] of inOval(BR2, hx, hz, 0.5, 0.34, 9, 0.13, sandOk)) shells.push([x, z]);
      shells.forEach(([x, z], k) => {
        const st = slab(
          circlePts(0.05 + BR2() * 0.06, 580 + k, 9).map(([px, pz]) => [px * (1 + BR2() * 0.5), pz]),
          H_SAND + 0.03,
          0.03,
          paper(cols[k % cols.length]),
          whiteEdge
        );
        st.position.set(x, 0, z);
        st.rotation.y = BR2() * 3;
        root.add(st);
      });
      plantAt(
        S,
        [
          [-9.6, 6.0],
          [4.0, 8.15],
          [12.2, 2.2]
        ].flatMap(([cx, cz]) => inOval(BR2, cx, cz, 0.5, 0.36, 3, 0.28, sandOk).map(([x, z]) => [x, H_SAND, z])),
        564,
        starfish
      );
    }

    return {
      start: [-0.4, -11.75],
      uni: [0.5, -11.6],
      // the gull keeps its posts: its feather comes from there
      pets: [live.krab, live.schildpad, live.zeehond].map(c => c.f),
      shadow: { follow: 20 },
      back: BACK,
      sky: 2.6,
      step(e) {
        ko.step(e);
        jettyFolk.krabber.step(e);
        jettyFolk.visvrouw.step(e);
        diveSpot.step(e);
        homeOar.step(e);
        bucketGame.step(e);
        theft.step(e);
        theBoat.step(e);
        theVoyage.step(e);
        spade.step(e);
        steps.step(e);
        crabs.step(e);
        pipers.step(e);
        sealToy.step(e);
        fishKite.step(e);
        for (const q of Object.values(people)) q.step(e);
        light.step(e);
        castle.step(e);
        bunch.step(e);
        grass.step(e);
        gap.step(e);
        disc.step(e);
        guitar.step(e);
        pool.step(e);
        for (const q of [...palms, ...benches, ...lamps, ...mills, ...Object.values(live)])
          if (!q.f?.perched) q.step(e);
      },
      toys: {
        voetstappen: steps,
        krabbetjes: crabs,
        strandlopers: pipers,
        ...live,
        ...people,
        meeuwspel: bucketGame,
        roeithuis: homeOar,
        kapitein: ko,
        ...jettyFolk,
        duikplek: diveSpot,
        dief: theft,
        ...pool.toys,
        schep: spade,
        zeehondbal: sealToy,
        viskite: fishKite,
        boot: theBoat,
        voyage: theVoyage,
        gitarist: guitar,
        frisbee: disc,
        kloof: gap,
        vuurtoren: light,
        zandkasteel: castle,
        palm: palms[2],
        bos: bunch,
        gras: grass,
        bank: benches[0]
      },
      shots: [
        // The way in (docs/islands/strand-dune-plan.md). From the meadow's shore on, the camera follows her from behind,
        // looking south: the bridge, the leap, the jetty and the dune's wall ahead, and nothing of the beach. Over the dune's
        // top it rises and the whole beach and the sea lie below; going down the stair it comes round to the beach's own
        // look, from the sea. The beach's one bold turn (as the forest's cave is the forest's), so the stick keeps its old
        // 'up' while it stays pushed (`hold`)
        {
          name: 'brug-zuid',
          zone: [-1.1, BR.z0 + 0.9, 1.1, GAP[1] + 0.6],
          span: 11,
          tall: 7,
          rise: 0.3,
          riseTall: 0.42,
          yaw: Math.PI,
          hold: true,
          dof: 0.8,
          range: 2,
          play: false
        }, // the bridge from the meadow, from behind her: the gap ahead, and beyond it the jetty and the dune
        {
          name: 'steiger',
          zone: [JT.x0 - 0.4, GAP[1] + 0.6, JT.x1 + 0.6, JT.z1 + 0.05],
          ax: -3.7,
          az: -11.6,
          fx: 0.2,
          fz: 0.5,
          span: 12.5,
          tall: 7,
          rise: 0.1,
          riseTall: 0.16,
          ly: 0.2,
          yaw: Math.PI,
          hold: true
        }, // the jetty, low over the water from the north: the fishers face the camera, the dune is a wall behind them
        {
          name: 'duintrap',
          zone: [XC - 1.2, JT.z1 + 0.05, XC + 1.2, LOOK.z0 + 0.25],
          span: 7.5,
          tall: 5.5,
          rise: 0.12,
          riseTall: 0.18,
          ly: 0.5,
          fy: 1,
          yaw: Math.PI + 0.25,
          hold: true
        }, // climbing: close behind her and low, the stair and the sky, the top just above her
        {
          name: 'uitzicht',
          zone: [XC - 1.2, LOOK.z0 + 0.25, XC + 1.2, LOOK.z1 + 0.3],
          ax: 0.5,
          az: 5.5,
          fx: 0.45,
          fz: 0.25,
          span: 30,
          tall: 17,
          rise: 0.36,
          riseTall: 0.48,
          ly: 1.2,
          fy: 1,
          yaw: Math.PI,
          hold: true,
          dof: 0.25,
          range: 6,
          play: false
        }, // the top: up and back over her shoulder, the beach, the pier, the bay and the open sea
        {
          name: 'afdaling',
          zone: [XC - 1.4, LOOK.z1 + 0.3, XC + 1.4, -3.6],
          span: 10,
          tall: 7,
          rise: 0.32,
          riseTall: 0.42,
          ly: 0.3,
          fy: 1,
          yaw: -Math.PI / 2,
          hold: true
        }, // going down: from the side (the east, where the sand is open), the dune behind her and the beach ahead
        { name: 'pier', zone: [-2.8, 9.4, 0.8, 16.2], span: 13, tall: 8, rise: 0.5 }, // out on the pier: looking down on the water, the gull and the seal
        { name: 'vuurtoren', zone: [8.2, -5.8, 14.2, -1.5], span: 16, tall: 10, rise: 0.34 }, // by the lighthouse: back far enough to see its lamp
        pool.shot, // by the bathing bay: a little lower and closer (lagoon.js)
        { name: 'strand', span: 15, tall: 8.5, rise: 0.32 }
      ],
      spots: {
        stuurwiel: ko.spots.stuurwiel,
        kanon: ko.spots.kanon,
        duikplek: [7.6, WATER_Y + 0.05, 12.0],
        paal: [0, DECK + 0.7, GAP[1] + 0.12],
        paalnoord: [0, DECK + 0.7, GAP[0] - 0.12],
        zandkasteel: [-3.6, 0.08, 3.75],
        vuurtoren: [11.5, 1.6, -3.6],
        palm: [-8.5, 1.6, -3.7],
        bank: [-14.0, 0.1, -0.27]
      },
      places: {
        dive: [7.6, 12.0],
        start: [-0.4, -11.75],
        steiger: [-3.6, -11.7],
        stair: [XC, -9.6],
        lookout: [XC, -7.2],
        foot: [XC, -2.4],
        castle: [-3.5, 4.3],
        light: [10.6, -1.9],
        gull: [-7.7, 2.6],
        pier: [-1.0, 15.0],
        dune: [-10.4, -2.0],
        crab: [5.2, 4.6],
        turtle: [-6.2, 7.0],
        spade: [-1.2, 4.4],
        cross: [-8.8, 6.3],
        icecream: [2.0, 1.8],
        lifeguard: [9.0, 7.0],
        sunbather: [11.6, 4.4],
        ...pool.places,
        kite: [-11.2, -2.3],
        square: [0.6, -1.3],
        parasol: [-12.4, 0.7],
        jetty: [13.4, 0.1],
        north: [0, BR.z0 + 2],
        lip: [0, GAP[1] + 1.2]
      }
    };
  }
};
