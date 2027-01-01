// The beach: a wide island of sand south of the meadow, over a long bridge. Made for paper, not a port.
//   the sandcastle   every tap she builds a piece more; it stays; a tap on the finished castle and she jumps on it
//   the lighthouse   on its rock in the east: a tap lights it and its beams turn (at night it is on by itself)
//   the lagoon       all along the south coast, down a smooth slope of sand (lagoon.js, shore.js)
//   Ko's landing     a branch of the boat's jetty in the east: the gull on its posts, the seal on a rock beside it
//   who lives here   the crab (dances, digs in), the turtle (tucks in, walks on), the gull, the seal
//   palms to shake (a coconut drops), a parasol and a bench to sit and look at the sea, a green dune with the kite
// Laid out on its map (docs/islands/strand.md): one boardwalk from the stair over the dune to the boat's jetty, in lazy bends
// (Oscar, 2026-12-22: "the paths on the island itself also feel too straight, not natural"), and side ways that leave it at
// a slant, to the green dune, the bar and the water. The dunes and the palms stand at the back.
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
import { loosewood } from './paths.js';
import { shore, meadow, bouquet, pinwheel, bench, lantern, GROUND } from './props.js';
import { palm, parasol, sandcastle } from './beach.js';
import { lighthouse } from './lighthouse.js';
import { seaStar } from './seastar.js';
import { crab, gull, turtle, seal } from './critters2.js';
import { befriend } from './companion.js';
import { strandLand, regenboogLand, ORIGIN, BACK } from './lands.js';
import { voyage } from './voyage.js';
import { ferry } from './boat.js';
import { findSpots, inOval, plantAt, beachGrass, starfish, driftwood, dryingNet } from './flora.js';
import { leapGap, SNORKEL } from './gear.js';
import { breakBridge } from './brokenbridge.js';
import { bubbleOver } from './bubble.js';
import { frisbee, kite } from './toys.js';
import { sandField } from './sandfield.js';
import { digging, sealBall, iceCream, lifeguard, sunbather } from './beach2.js';
import { CARDS3 } from './cards3.js';
import { lagoon } from './lagoon.js';
import { musician } from './folk.js';
import { gullSteals } from './feathers.js';
import { PEOPLE2, PROPS2 } from './people2.js';
import { beachClub } from './beachclub.js';
import { beachShop } from './beachshop.js';
import { captain } from './captain.js';
import { oarCarry } from './oarcarry.js';
import { gullGame } from './gullgame.js';
import { card } from './kit.js';
import { flock, prints } from './walkfx.js';
import { ANIMALS2 } from './animals2.js';
import { crabber, fisherwoman } from './steiger.js';
import { playTable } from './play-table.js';
import { mermaids } from './mermaids.js';
import { toddler, father, beachKit } from './beachkit.js';
import { channel, inChannel } from './sandchannel.js';
import { pierRod, leapingFish } from './pierplay.js';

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
    // past the bar and the lighthouse to the boat. Dunes at the back, flat sand in front to play on, the bay to swim in.
    // Where the jetty comes in, a notch is cut out of the sand as wide as the planks and a step
    // deep, as on the meadow (set-wei.js): the planks end in it, and two treads of their own wood step down to the sand
    // (the decks lie higher than the sand here). [a point on land, out along (ux, uz), half its width]
    // (the bridge from the meadow no longer lands on the sand: since 2026-12-20 it runs into the fishing jetty along the big
    // dune's foot, and the way onto the island is the stair over the dune. docs/islands/strand-dune-plan.md)
    const NOTCHES = [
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
    const [NJ] = NOTCHES;

    /* ---------------- the land: sand, the green dune and its top, a low sand dune behind the ship ---------------- */
    // the dunes are the beach's heights, at the back (the camera looks north): the green dune in the north-west with a
    // higher top where the kite flies, and a low dune of sand along the north-east shore behind Captain Ko's ship.
    // Each is low enough to walk onto anywhere (she steps up 0.34)
    const H_TOP = H_DUNE + 0.22,
      H_RIDGE = H_SAND + 0.2;
    const DUNETOP = blob(-10.75, -5.85, 1.3, 0.9, 506, 36, 0.05),
      RIDGE = blob(8.3, -7.2, 2.0, 0.75, 505, 40, 0.05);
    const ZC = -1.7,
      XT = -24.5, // (the way up from the jetty and the first top: the dune's far side, out of the beach's sight)
      landing = -12.55,
      crest = -18.9;
    // Round off the ridge at the two shores. The crossing is a shallow saddle between higher shoulders.
    const smooth = t => {
      t = Math.min(1, Math.max(0, t));
      return t * t * (3 - 2 * t);
    };
    const ridgeX = z => crest + 0.54 * Math.sin((z - ZC) * 0.46) * smooth((Math.abs(z - ZC) - 0.6) / 3);
    const radius = (x, z) => {
      const dx = x - ridgeX(z);
      return Math.hypot(dx / (dx < 0 ? 3.42 : 4.97), (z + 1) / 9.08);
    };
    // the dune's west part: a hollow for the stair that climbs south, a shoulder of sand on either hand, and past the first
    // top it falls away to the open sea. (`rim`: 1 at its foot)
    const rim = (x, z) => {
      const u = x - XT;
      return ((u / (u < 0 ? 4.6 : 6)) ** 4 + ((z + 4.55) / 6.35) ** 4) ** 0.25;
    };
    const west = (x, z) => {
      const u = x - XT,
        up = smooth((z + 10.9) / 7.6),
        across = u < 0 ? smooth((4.6 + u) / 2.3) : smooth((6 - u) / 2.2),
        // (the right shoulder runs on beside the top; the left one slopes down well before the way east along the crossing, so that
        // from the first top she sees its boards go on to the left)
        beside = u < 0 ? smooth((-0.2 - z) / 1.4) : smooth((ZC - z - 0.9) / 2.2),
        shoulder = smooth((Math.abs(u) - 0.65) / 1.5) * beside * smooth((z + 10.9) / 4);
      return (2.38 * up + 1.15 * shoulder) * across * smooth((1.8 - z) / 2.2) * smooth((1 - rim(x, z)) / 0.2);
    };
    const onDune = (x, z) => radius(x, z) < 1 || rim(x, z) < 1;
    const duneHeight = (x, z) => {
      const shoulders = smooth((Math.abs(z - ZC) - 0.65) / 2.5),
        ridge = (2.38 + shoulders * (0.66 + 0.2 * Math.sin(z * 1.6))) * smooth((1 - radius(x, z)) / 0.84);
      // and one round top past the boards of the crossing: from the first top there is sand on the left too, behind the way on
      const hump =
        3.5 * smooth((1 - Math.hypot((x + 20.2) / 2.7, (z - 1) / 2.6)) / 0.75) * smooth((z - ZC - 0.75) / 1.1);
      return H_SAND + Math.max(ridge, rim(x, z) < 1 ? west(x, z) : 0, radius(x, z) < 1 ? hump : 0);
    };
    const D1 = Array.from({ length: 96 }, (_, i) => {
      const a = (i * Math.PI) / 48,
        z = -1 + 9.08 * Math.sin(a),
        c = Math.cos(a);
      return [ridgeX(z) + c * (c < 0 ? 3.42 : 4.97), z];
    });
    const D2 = Array.from({ length: 72 }, (_, i) => {
      const a = (i * Math.PI) / 36,
        k = (Math.cos(a) ** 4 + Math.sin(a) ** 4) ** -0.25;
      return [XT + Math.cos(a) * k * (Math.cos(a) < 0 ? 4.6 : 6), -4.55 + Math.sin(a) * k * 6.35];
    });
    const H_LOOK = duneHeight(crest, ZC) + 0.06;
    let climbZ = 0; // (where she was on the stair a frame ago: is she going up?)
    const groundAt = (x, z) => {
      if (onDune(x, z)) return duneHeight(x, z);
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
      [DUNE, H_DUNE, 0.32, GROUND.grass],
      [DUNETOP, H_TOP, H_TOP - H_DUNE, GROUND.high],
      [RIDGE, H_RIDGE, H_RIDGE - H_SAND, paper('#f1dcac', { map: sandMap, bump: sandBump })]
    ]);
    // (the dry sand is a card of its own, not glued to the rest: where she digs, a piece of it is left out, sandfield.js)
    const dryCard = slab(SAND, H_SAND, 0.55, GROUND.sand, edgeMat);
    dryCard.userData.live = true;
    root.add(dryCard);
    // Like the farm, light one continuous sheet by the normals of its slopes.
    {
      const pos = [],
        uv = [],
        tri = [];
      for (let i = 0; i <= 104; i++)
        for (let j = 0; j <= 128; j++) {
          const x = -29.3 + i * 0.16,
            z = -11.2 + j * 0.16,
            h = duneHeight(x, z);
          pos.push(x, h - 0.006, z);
          uv.push(x, -z);
          const a = i * 129 + j;
          if (i && j && (onDune(x, z) || onDune(x - 0.16, z - 0.16)))
            tri.push(a - 130, a - 129, a - 1, a - 1, a - 129, a);
        }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      geo.setIndex(tri);
      geo.computeVertexNormals();
      const dune = new THREE.Mesh(geo, duneSand('#f3dfaf', 507));
      dune.userData.live = true;
      dune.castShadow = dune.receiveShadow = true;
      root.add(dune);
    }
    root.add(slab(ROCK, H_ROCK, 0.32, P('rock2'), P('rock')));
    root.add(slab(SEALROCK, -0.3, 1.3, P('rock2'), P('rock')));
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
    // Captain Ko's landing: a branch north off the boat's jetty, with a platform at its end (Oscar, 2026-12-22: the jetty
    // "could be extended and perhaps branch and we can have the seal with the ball there"; the pier in the south went)
    const JE = 22.6, // (the jetty's end, where the boat lies)
      ARM = { x0: 18.85, x1: 20.15, z0: -5.2, z1: -0.6 },
      LAND = { x0: 18, x1: 21, z0: -6.7, z1: -5.2 },
      // (north of it the outfit shop on piles in the sea, with boards before its door: beachshop.js. The landing itself stays the seal's and the ball's)
      SHOP = [19.5, -9.35],
      PORCH = { x0: 18.05, x1: 20.95, z0: -8.45, z1: -6.7 };
    // the bridge from the meadow (this set's, all the way)
    // (the bridge is broken in the middle, brokenbridge.js. Her baby unicorn leaps it with her on its back, gear.js)
    const GAP = [-16.2, -14.2],
      // West along the shore's north side, one corner, and the stair begins: up along the dune's own back to the lookout
      // (2026-12-22, Oscar: "can we make the jetty shorter?"; it went on round the dune's west side, half as long again)
      turn = XT,
      half = 0.85,
      JT = { x0: turn - 3.9, x1: 0.87, z0: -13.1, z1: -11.4 },
      UP0 = -10.45, // (where the stair begins)
      UP1 = ZC - 0.8,
      BZ1 = JT.z0 + 0.02, // (the bridge's planks end where the jetty's begin)
      ROD = -15.4, // (the rod's bucket)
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
    const wreck = breakBridge(S, { x0: BR.x0, x1: BR.x1, z0: GAP[0], z1: GAP[1], deck: DECK }),
      gap = leapGap(S, 0, GAP[0], GAP[1], DECK, spare, wreck);
    {
      // (six folded sides)
      const st = new THREE.Mesh(
        new THREE.CylinderGeometry(0.27, 0.3, 0.3, 6),
        paper('#d9cfc2', { extra: { flatShading: true } })
      );
      st.position.set(-3.29, H_SAND + 0.15, -4.8);
      st.castShadow = true;
      root.add(st);
    }
    // (where she sits to listen: on the towel beside the music. A tap on the guitarist is the party, beachclub.js)
    const LISTEN = [-4.2, -4.35];
    const guitar = musician(S, 'gitarist', PEOPLE2.gitarist, PROPS2.noot2, -3.05, -4.75, {
      sound: () => S.sfx.song('oldmac', 'guitar'),
      play: [0, 1],
      rest: 2,
      end: 3,
      from: [-0.05, 0.6],
      loop: 4.6,
      seat: LISTEN,
      guests: () => [live.krab, live.schildpad]
    }); // she plays the guitar under the palm beside the bar, for the two who dance there (folk.js, beachclub.js)
    const disc = frisbee(S, 1.1, H_SAND, 1.3); // a frisbee beside the way down to the water, where they pass: she throws, the unicorn fetches (toys.js)
    const planks = ({ x0, x1, z0, z1 }) => {
      for (let z = z0; z < z1 - 0.04; z += 0.32)
        root.add(slab(rect(x0, z, x1, Math.min(z + 0.28, z1)), DECK, 0.06, P('plank'), edgeMat));
    };
    planks(ARM);
    planks({ ...LAND, x0: LAND.x0 - 0.05, x1: LAND.x1 + 0.05 });
    planks({ ...PORCH, z0: SHOP[1] - 1.1 });
    for (const x of [PORCH.x0 + 0.05, PORCH.x1 - 0.05]) for (const z of [SHOP[1] - 1.0, SHOP[1], PORCH.z0]) post(x, z);
    for (const z of [-1.7, -3.4]) for (const x of [ARM.x0 + 0.05, ARM.x1 - 0.05]) post(x, z);
    const perch = [
      [LAND.x0, LAND.z0 + 0.1],
      [LAND.x1, LAND.z0 + 0.1],
      [LAND.x0, LAND.z1 - 0.1]
    ];
    for (const [x, z] of perch) post(x, z, 2.4, DECK + 0.9); // the tall posts of the landing: the gull's
    post(LAND.x1, LAND.z1 - 0.1);

    /* ---------------- the fishing jetty, the stair over the big dune and the lookout on its top ---------------- */
    // (Oscar, 2026-12-19: "some more walking on jetty like wooden structed after the jump would be ok. we could see
    // characters fishing ... the feeling of walking over a dune and finally seeing the see is always magical irl")
    const deckRun = (x0, z0, x1, z1, west = false) => {
      const length = west ? x1 - x0 : z1 - z0,
        n = Math.round(length / 0.32);
      for (let i = 0; i < n; i++) {
        const a = (i * length) / n,
          b = ((i + 1) * length) / n - 0.032;
        const pts = west ? rect(x0 + a, z0, x0 + b, z1) : rect(x0, z0 + a, x1, z0 + b);
        root.add(slab(pts, DECK, 0.06, P('plank'), edgeMat));
      }
      S.floorBox(DECK, x0, z0 - 0.01, x1, z1 + 0.01).tread = 'wood';
    };
    deckRun(JT.x0, JT.z0, JT.x1, JT.z1, true);
    deckRun(XT - 0.66, JT.z1, XT + 0.66, UP0);
    for (let x = JT.x1 - 0.06; x > JT.x0 + 0.4; x -= 1.55) {
      // (none where the crabbing boy sits, nor where she fishes)
      if (Math.abs(x) > 0.72 && Math.abs(x - ROD - 0.1) > 1.2) post(x, JT.z0);
      if (Math.abs(x - XT) > 0.8 && Math.abs(x + 10) > 0.73) post(x, JT.z1);
    }
    for (const x of [XT - 0.64, XT + 0.64]) {
      post(x, JT.z1);
      post(x, UP0 - 0.1);
    }
    dryingNet(S, -19.9, WATER_Y, JT.z0 - 0.75, 0.12);
    // the stair: a row of wooden steps following the dune's face, each step a slab down into the sand, with a rope rail on
    // posts both sides. Its floor steps with the treads (each well under the 0.34 she steps up by herself)
    const [OX, pathZ] = S.at([0, ZC]),
      treadMat = P('plank');
    // `along`: 'x' from west to east at z = c, or 'z' from north to south at x = c
    const stair = (a0, a1, h0, h1, along = 'x', c = ZC, half = 0.5) => {
      const n = Math.round((a1 - a0) / 0.28),
        da = (a1 - a0) / n,
        pt = (a, b) => (along === 'x' ? [a, c + b] : [c + b, a]),
        strip = (a, b, w) => (along === 'x' ? rect(a, c - w, b, c + w) : rect(c - w, a, c + w, b));
      const hs = Array.from({ length: n }, (_, i) => {
        const a = a0 + i * da;
        const sand = Math.max(
          ...[a, a + da / 2, a + da].flatMap(q => [-half, 0, half].map(b => groundAt(...pt(q, b))))
        );
        return Math.max(h0 + ((h1 - h0) * (i + 0.5)) / n, sand + 0.05);
      });
      // Ease into any high contour one tread early, from either direction.
      for (let i = 1; i < n; i++) hs[i] = Math.max(hs[i], hs[i - 1] - 0.21);
      for (let i = n - 2; i >= 0; i--) hs[i] = Math.max(hs[i], hs[i + 1] - 0.21);
      hs.forEach((h, i) => {
        const a = a0 + i * da;
        root.add(slab(strip(a, a + da + 0.004, half), h, h - H_SAND + 0.04, treadMat, edgeMat));
      });
      const f = S.floor(Math.max(...hs), strip(a0, a1, half)),
        o = along === 'x' ? OX : pathZ - ZC;
      f.tread = 'wood';
      f.fn = (wx, wz) => hs[Math.max(0, Math.min(n - 1, Math.floor(((along === 'x' ? wx : wz) - o - a0) / da)))];
      const tops = []; // (the posts on the south or east side: where a gull can sit)
      for (const side of [-1, 1]) {
        const mid = pt((a0 + a1) / 2, side * (half + 0.04)),
          long = (a1 - a0) / 2 - 0.02;
        S.wall(...mid, ...(along === 'x' ? [long, 0.05] : [0.05, long]));
        let last;
        for (let i = 0; i < n; i = Math.min(n - 1, i + 3)) {
          const [x, z] = pt(a0 + da * (i + 0.5), side * (half + 0.04)),
            h = hs[i];
          post(x, z, h + 1.35, h + 0.5);
          if (side === 1) tops.push([x, z, h + 0.5]);
          if (last) {
            const run = Math.hypot(x - last.x, z - last.z),
              rise = h - last.h;
            const rope = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(run, rise), 0.035, 0.035), P('#e9dcc0'));
            rope.position.set((x + last.x) / 2, (h + last.h) / 2 + 0.47, (z + last.z) / 2);
            rope.rotation.order = 'YZX';
            if (along === 'z') rope.rotation.y = -Math.PI / 2;
            rope.rotation.z = Math.atan2(rise, run);
            root.add(rope);
          }
          last = { x, z, h };
          if (i === n - 1) break;
        }
      }
      return tops;
    };
    post(JT.x0 + 0.07, JT.z0);
    // (the gull's post: one of the row, far enough from her hat to be seen, and from her pail to have to walk to it)
    const perchX = JT.x1 - 0.06 - 17 * 1.55;
    // four gulls circling out over the open sea in the south, seen from the top of the dune. Lit from within a little: from there we look
    // at their shaded side
    const SEAGULL = 1.7;
    const farGulls = [0, 1, 2, 3].map(i => {
      const f = S.figure('duinmeeuw' + i, ANIMALS2.meeuw);
      f.thing = true;
      // (on the figure's own material: a copy of it would keep the one drawing, and the wings would never move)
      const glow = () => {
        f.mat.emissiveMap = f.mat.map;
      };
      f.setFrame(1);
      f.mat.emissive.set('#ffffff');
      f.mat.emissiveIntensity = 0.55;
      glow();
      f.mat.needsUpdate = true;
      // (some flaps, then a short glide with the wings held up)
      f.act = tick => {
        f.setFrame((tick + i * 17) % 44 < 12 ? 1 : 1 + (Math.floor((tick + i * 2) / 3) % 2));
        glow();
      };
      const [cx, cz] = S.at(
        [
          [-23, 17],
          [-27, 20],
          [-25.5, 15],
          [-22, 22]
        ][i]
      );
      let a = i * 1.7;
      f.fly = dt => {
        a += (0.24 + i * 0.04) * dt;
        f.x = cx + Math.cos(a) * 3.2;
        f.z = cz + Math.sin(a) * 3;
        f.floatY = f.y = 4.3 + i * 0.5 + Math.sin(a * 3) * 0.3;
        // (beak first all the way round: we look south at them, so east is on the left)
        f.face = Math.sin(a) > 0 ? 1 : -1;
      };
      f.fly(0);
      // (drawn bigger out there, or its beating wings are too small to see)
      f.g.scale.setScalar(SEAGULL);
      return f;
    });
    const jettyFolk = {
      krabber: crabber(S, -10, JT.z1 + 0.04),
      visvrouw: fisherwoman(
        S,
        JT.x0 + 0.48,
        JT.z1 - 0.45,
        -1,
        [perchX, JT.z0, DECK + 0.2],
        [JT.x0 + 1.08, JT.z0 + 0.34, DECK]
      )
    };
    const maids = mermaids(S); // on three rocks in the sea north of the jetty, half way
    // between them, the rod she can fish with herself, and the fish that leap over (pierplay.js)
    const rod = pierRod(S, ROD, DECK, JT.z0 + 0.3, JT.z0),
      leaper = leapingFish(S, JT.x0 + 3.6, -1.5, JT.z0, JT.z1, DECK);

    // up along the dune's back from the north, and at the top a few boards east to the lookout; down the far side
    const H_VIEW = Math.max(...[-0.8, 0, 0.8].flatMap(a => [-0.7, 0, 0.7].map(b => duneHeight(XT + a, ZC + b)))) + 0.06;
    stair(UP0, UP1, DECK, H_VIEW, 'z', XT, 0.6);
    const view = rect(XT - 0.9, UP1 - 0.01, XT + 0.9, ZC + 0.8);
    root.add(slab(view, H_VIEW, 0.6, P('plank'), edgeMat));
    S.floor(H_VIEW, view).tread = 'wood';
    S.wall(XT - 0.94, ZC, 0.05, 0.8);
    S.wall(XT, ZC + 0.84, 0.9, 0.05);
    for (const [x, z] of [
      [XT - 0.9, ZC],
      [XT - 0.9, ZC + 0.84],
      [XT, ZC + 0.84],
      [XT + 0.9, ZC + 0.84]
    ])
      post(x, z, 0.9, H_VIEW + 0.5);
    // (the rope goes on round the platforms, from post to post, as it does beside the steps)
    const level = (x0, z0, x1, z1, h) => {
      const rope = new THREE.Mesh(
        new THREE.BoxGeometry(Math.max(x1 - x0, 0.035), 0.035, Math.max(z1 - z0, 0.035)),
        P('#e9dcc0')
      );
      rope.position.set((x0 + x1) / 2, h + 0.47, (z0 + z1) / 2);
      root.add(rope);
    };
    level(XT - 0.9, ZC, XT - 0.9, ZC + 0.84, H_VIEW);
    level(XT - 0.9, ZC + 0.84, XT + 0.9, ZC + 0.84, H_VIEW);
    // on along the crossing, nearly level, to the lookout; and from there down onto the beach
    const crossing = stair(XT + 0.9, crest - 0.8, H_VIEW, H_LOOK, 'x', ZC, 0.6);
    // The way on goes left out of the ocean view, and the girls may not see that (Oscar, 2026-12-24). When she has looked at the sea
    // and has her breath back, one of the four gulls glides in, sits on the rail to the left, hops one post further along,
    // and flies off; some time later once more. A tap on it there takes her on, too.
    const guide = (() => {
      const f = farGulls[0],
        circle = f.fly,
        seats = [crossing[1], crossing[2]].map(([x, z, h]) => [...S.at([x, z]), h]);
      let seat = -1, // (-1: out over the sea with the others)
        wait = 0,
        go = null;
      const off = (n, secs, high) => {
        go = { from: [f.x, f.z, f.floatY], size: f.g.scale.x, t: 0, secs, high };
        seat = n;
        wait = 0;
      };
      const onward = () => (seat === 0 ? off(1, 0.9, 0.35) : off(-1, 4.5, 1.2));
      f.onTap = () => {
        if (seat < 0 || go) return;
        S.sfx.squawk();
        onward();
        S.walkThen(...S.at(stations[2]), () => {});
      };
      f.act = tick => {
        f.setFrame(seat >= 0 && !go ? 0 : 1 + (Math.floor(tick / 3) % 2));
        f.mat.emissiveMap = f.mat.map;
      };
      return {
        f,
        state: () => ({ seat, flying: !!go, wait, at: [f.x, f.floatY + 0.3, f.z] }),
        step(dt, looking) {
          wait += dt;
          if (!looking && seat < 0) wait = 0;
          if (!go) {
            if (seat < 0 && wait > 2.5) {
              off(0, 3.4, 0.5);
              S.sfx.squawk();
            } else if (seat >= 0 && (wait > 3.5 || !looking)) looking ? onward() : off(-1, 4.5, 1.2);
          }
          circle(dt);
          if (!go && seat < 0) return;
          const to = seat < 0 ? [f.x, f.z, f.floatY] : seats[seat];
          let at = to;
          if (go) {
            go.t = Math.min(1, go.t + dt / go.secs);
            const k = smooth(go.t);
            at = to.map((v, i) => go.from[i] + (v - go.from[i]) * k);
            at[2] += Math.sin(go.t * Math.PI) * go.high;
            f.g.scale.setScalar(go.size + ((seat < 0 ? SEAGULL : 1) - go.size) * k);
          }
          [f.x, f.z] = at;
          f.floatY = f.y = at[2];
          // (to the left on the screen, as the way goes; out over the sea it faces where it circles)
          if (seat >= 0 || go) f.face = seat < 0 ? 1 : -1;
          if (go && go.t >= 1) {
            go = null;
            // (back out there, it leaves them be for a good while)
            wait = seat < 0 ? -9 : 0;
          }
        }
      };
    })();
    stair(crest + 0.8, landing, H_LOOK, H_SAND);
    const lookout = rect(crest - 0.8, ZC - 0.8, crest + 0.8, ZC + 0.8);
    root.add(slab(lookout, H_LOOK, 0.5, P('plank'), edgeMat));
    S.floor(H_LOOK, lookout).tread = 'wood';
    for (const z of [ZC - 0.84, ZC + 0.84]) {
      S.wall(crest, z, 0.8, 0.05);
      for (const x of [crest - 0.75, crest, crest + 0.75]) post(x, z, 0.9, H_LOOK + 0.5);
      level(crest - 0.75, z, crest + 0.75, z, H_LOOK);
    }

    // the long way round by the jetty: further than she looks for a way by herself
    S.routes(
      [
        [-0.4, -12.25],
        [-7, -12.25],
        [-15, -12.25],
        [XT, -12.25],
        [XT, UP0],
        [XT, ZC],
        [crest, ZC],
        [landing + 0.6, ZC],
        [-5.5, -1.7],
        [0.6, -1.3]
      ],
      [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => [i, i + 1])
    );
    // The way over the dune has four stations, with a flight of steps between every two. From most of them the sand hides part of
    // the next flight, so a tap on a flight, or on the sand beside it, takes the whole of it.
    // (`sent`: walkThen asks here again for the spot she is sent to)
    const stations = [
      [XT, JT.z1 - 0.5],
      [XT, ZC],
      [crest, ZC],
      [landing + 0.6, ZC]
    ];
    let sent = false;
    S.levelWay((wx, wz) => {
      if (sent || S.playing()) return false;
      const oz = pathZ - ZC,
        x = S.girl.x - OX,
        z = S.girl.z - oz,
        tx = wx - OX,
        tz = wz - oz,
        // where along the way: 1 is the first top, 1.5 somewhere on the flight after it
        along = (px, pz, wide) =>
          Math.abs(px - XT) < 0.95 && Math.abs(pz - ZC) < 0.85
            ? 1
            : Math.abs(px - XT) < wide && pz > UP0 && pz < ZC
              ? 0.5
              : Math.abs(pz - ZC) < 0.9 && px > XT && px < landing
                ? px < crest - 0.8
                  ? 1.5
                  : px < crest + 0.8
                    ? 2
                    : 2.5
                : null,
        jetty = z <= UP0 && z > JT.z0 && x > JT.x0 && x < XT + 5,
        foot = Math.abs(z - ZC) < 0.9 && x >= landing && x < landing + 1.3,
        her = jetty ? 0 : foot ? 3 : along(x, z, 0.9);
      if (her === null) return false;
      const on = along(tx, tz, 0.9);
      // (which way: by the flight she tapped, or on bare sand by the side of her it lies on)
      let to = null;
      if (on !== null && on !== her) to = on > her ? Math.ceil(on) : Math.floor(on);
      else if (on !== null || inPoly(D1, tx, tz) || inPoly(D2, tx, tz)) {
        const d = her < 1 ? tz - z : her === 1 ? (tx > XT ? 1 : -1) : tx - x; // (from the first top: the sand on her left leads on, on her right back down)
        if (jetty) to = 1;
        else if (Math.abs(d) > 0.25) to = d > 0 ? Math.floor(her) + 1 : Math.ceil(her) - 1;
      }
      if (to === null || to < 0 || to > 3 || to === her) return false;
      const [gx, gz] = stations[to];
      sent = true;
      S.walkThen(OX + gx, oz + gz, () => {});
      sent = false;
      return true;
    });

    const pool = lagoon(S, { y: WATER_Y, sand: SAND0, x0: -15.3 }); // the lagoon: the sea along the whole south coast, calm and light; anybody swims there (lagoon.js; its water before the sand's floor)
    S.sea({ land: [SAND, SEALROCK, pool.land], x0: -46, x1: 46, z0: -26, z1: 58, deep: [230, 180, 0, 0], fine: 1.8 }); // (the open sea's waves are cut round the bay)

    S.floorBox(DECK, BR.x0, BR.z0, BR.x1, BZ1 + 0.05).tread = 'wood';

    S.floorBox(DECK, ARM.x0 - 0.05, ARM.z0 - 0.1, ARM.x1 + 0.05, ARM.z1 + 0.1).tread = 'wood';
    S.floorBox(DECK, LAND.x0, LAND.z0, LAND.x1, LAND.z1).tread = 'wood';
    S.floorBox(DECK, PORCH.x0, PORCH.z0, PORCH.x1, PORCH.z1 + 0.1).tread = 'wood';
    S.floorBox(DECK, NJ.at(NJ.deck)[0], -0.6, JE, 0.6).tread = 'wood'; // the boat's jetty (its planks are laid with the boat, below)
    for (const [h, pts] of treads) S.floor(h, pts).tread = 'wood';
    S.floor(H_ROCK, ROCK);
    // The ridge has no walking floor except on the boards, even beside the high lookout.
    // (a floor a little wider than the dune: she stops a hand off its foot, not with half of her in the sand; the stair's
    // floors, registered first, win where they cross it)
    S.floor(null, D1);
    S.floor(null, D2);
    S.floor(H_TOP, DUNETOP).tread = 'sand';
    S.floor(H_DUNE, DUNE).tread = 'sand';
    S.floor(H_RIDGE, RIDGE).tread = 'sand';

    /* ---------------- paths: boards laid on the sand ---------------- */
    // (only planks, straight on the sand, no strip of paper under them: paths.js. `laid`: where they lie, so nothing grows, lies
    // or is dug there. The long way first; a side way begins at its side)
    const laid = [],
      wood = loosewood(root, groundAt),
      run = (line, w, seed) => {
        laid.push(ribbon(line, w, seed));
        wood.way(line, w, seed);
      };
    // where a way leaves the jetty it is as wide as the planks and narrows to its own width over a
    // step or so, boards laid across all the way (Oscar on the meadow: "the bridge is wider than the start of the path")
    const FLARE = 1.3;
    for (const N of NOTCHES) {
      const side = [],
        wide = f => N.half - 0.03 + (N.path / 2 - (N.half - 0.03)) * f * f * (3 - 2 * f); // (a soft curve in, not a straight funnel)
      for (let k = 0; k <= 8; k++) side.push([N.tIn - 0.07 - (k / 8) * (FLARE - 0.05), wide(k / 8)]);
      laid.push([...side.map(([t, h]) => N.at(t, h)), ...side.reverse().map(([t, h]) => N.at(t, -h))]);
      for (let t = N.tIn - 0.2, k = 0; t > N.tIn - FLARE + 0.15; t -= 0.31, k++)
        wood.put([...N.at(t), -N.u[0], -N.u[1], wide((N.tIn - 0.02 - t) / FLARE) * 0.95, 0.125], k + 1);
    }
    const from = N => N.at(N.tIn - FLARE + 0.02); // (a way starts where its landing has narrowed)
    const FOOT = [landing, ZC]; // (where the stair over the dune comes down onto the sand)
    // to the water, between the sandcastle and the ice cream; to the bar;
    // and the boardwalk itself, south round the green dune in one lazy bend, past the bar, round the lighthouse rock's foot
    // to the boat
    const WAYS = [
      [
        [-1.2, -1.95],
        [-0.2, -1.15],
        [0.2, 0.2],
        [-0.25, 1.7],
        [-0.4, 3.0],
        [0.25, 4.3]
      ],
      [
        [2.0, -2.1],
        [1.15, -2.55],
        [0.65, -3.4],
        [0.75, -4.4]
      ],
      [
        FOOT,
        [-10.4, -1.4],
        [-7.6, -0.75],
        [-4.9, -0.85],
        [-2.4, -1.6],
        [0.3, -2.1],
        [3.2, -2.0],
        [6.0, -1.45],
        [8.6, -1.2],
        [10.8, -0.85],
        from(NJ)
      ]
    ];
    // the plank floor before the bar, where they dance
    laid.push(rect(-2.5, -6.15, 2.5, -4.35));
    for (let k = 0; k < 6; k++) wood.put([0, -6.0 + k * 0.3, 0, 1, 2.42, 0.135], k + 2);
    for (const i of [2, 0, 1]) run(WAYS[i], i === 2 ? 0.85 : 0.8, [535, 536, 531][i]);
    // west: up onto the green dune, two treads at its edge, and across it to the foot of the kite's top
    {
      const a = [-7.1, -2],
        b = [-9.3, -4.95],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
      let s = 0;
      while (s < l && !inPoly(DUNE, a[0] + d[0] * s, a[1] + d[1] * s)) s += 0.02;
      const E = t => [a[0] + d[0] * (s + t), a[1] + d[1] * (s + t)];
      run([[-5.2, -0.85], [-6.4, -1.3], [-7.2, -2.1], E(-0.66)], 0.7, 533);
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
        root.add(slab(pts, h, h - H_SAND + 0.02, P('#cfac7c'), edgeMat));
        S.floor(h, pts).tread = 'wood';
        laid.push(pts);
      });
      run([E(0.2), [-9.15, -4.55], [-9.5, -4.95]], 0.7, 534);
    }
    // towels, striped: [middle, turned by, long, wide, its colour]. The family's at the dune's foot, the swimmers' by the lagoon
    for (const [x, z, a, w, d, c, tap] of [
      [-10.4, 2.45, 0.08, 1.8, 0.95, '#e98f8f'],
      [9.4, 2.15, 0.12, 1.4, 0.6, '#f2c65c'],
      [11.1, 2.25, -0.14, 1.4, 0.6, '#9ed9cf'],
      // (for whoever wants to sit and listen to the guitar)
      [...LISTEN, 0.1, 1.3, 0.6, '#9ed9cf', guitar.hear],
      // (in the shade of the birdwatcher, who is a parasol: paper.js `WATCH`)
      [7.35, 2.35, 0.16, 1.4, 0.6, '#e98f8f']
    ])
      for (let i = 0; i < 6; i++) {
        const u0 = -w / 2 + (i * w) / 6,
          at = (u, v) => [x + u * Math.cos(a) - v * Math.sin(a), z + u * Math.sin(a) + v * Math.cos(a)],
          pts = [at(u0, -d / 2), at(u0 + w / 6, -d / 2), at(u0 + w / 6, d / 2), at(u0, d / 2)];
        const strip = slab(pts, H_SAND + 0.03, 0.02, paper(i % 2 ? c : '#fbf5ea'), whiteEdge);
        root.add(strip);
        if (tap) S.tap(strip, tap, i ? undefined : 'luisterdoek');
      }
    // stones where the lagoon's shore ends, against the big dune in the west and by the jetty in the east: [x, z, rx, rz, high]
    for (const [i, [x, z, rx, rz, h]] of [
      [-15.7, 8.35, 0.75, 0.5, 0.3],
      [-14.9, 8.75, 0.42, 0.32, 0.1],
      [-16.5, 8.95, 0.4, 0.3, 0.08],
      [14.75, 2.35, 0.55, 0.42, 0.24],
      [15.3, 3.05, 0.38, 0.3, 0.04]
    ].entries()) {
      root.add(slab(blob(x, z, rx, rz, 901 + i, 12, 0.12), H_SAND + h, h + 0.72, P('rock2'), P('rock')));
      S.solid({ x, z, r: rx });
    }
    const dryFloor = S.floor(H_SAND, SAND, 0.22);

    /* ---------------- things ---------------- */
    // the gull's bucket game, on the open sand north of the boardwalk, between the green mound and the bar: three upturned buckets,
    // its fish under one (gullgame.js). The treasure's palms stand behind it
    const bucketGame = gullGame(S, -5.4, -2.75);

    // (the tallest pine on the dune: just over its tip, peaks.js)
    S.peak([-13, -4.7, 0.8], 3.4);
    const light = lighthouse(S, 13.8, H_ROCK, -4.6),
      castle = sandcastle(S, -3.4, H_SAND, 3.2),
      bunch = bouquet(S);
    // palms in groves on the dunes at the back: two behind the kite's top, two at the green dune's corner by the bridge
    // (palms[2] is the one to shake, `palm` below), three on the sand dune behind the ship
    // (since 2026-12-20: on the green dune in the west, by the stair's foot, and on the sand dune behind the ship; none on
    // the big dune, whose bare top is the skyline from the jetty)
    const palmSites = [
      [-11.65, -5.28, 1],
      [-12.65, -5.05, 2],
      // (the treasure lies between this one and the last: room for the hole, its heap and the chest, digging)
      [-6.9, -5.65, 3],
      [7.1, -7.3, 4],
      [9.6, -7.15, 5],
      [8.3, -7.55, 6],
      [-3.8, -5.8, 7]
    ];
    const palms = palmSites.map(([x, z, n]) => palm(S, x, groundAt(x, z), z, 560 + n, 2.3 + (n % 3) * 0.3));
    parasol(S, -12.15, H_SAND, 1.9); // (the family's corner at the green dune's west tip, beside it, not in front of anybody looking north. Oscar's rule: nothing between the camera and her)
    // (the swimmers' parasol, by the lifeguard; further west it stood before whoever talked to Captain Ko)
    parasol(S, 10.2, H_SAND, 1.55, '#9ed9cf', '#fbf5ea');
    const benches = [bench(S, -12.95, H_SAND, 2.1)];
    const lamps = []; // (the lighthouse is the beach's light)
    // (no driftwood: the round 3D logs looked out of place on the paper beach. Oscar, 2026-11-30)
    const mills = [];
    for (const [cx, cz] of [
      [crest, ZC + 0.3],
      [11.8, -3.7],
      [18.5, -5.9],
      [-14.6, 6.5]
    ])
      S.coinAt(cx, cz); // coins lying about: on the lookout on the big dune, on the lighthouse's rock, on Ko's landing, by the stones at the lagoon's west end
    const live = {
      krab: befriend(
        S,
        crab(S, -4.9, 4.4, [
          [-4.9, 4.4],
          [-2.9, 4.5],
          [-4.7, 4.0]
        ]),
        { speed: 2.4, hop: 0.8, gap: 1.0, hello: () => S.sfx.click() }
      ), // the beach's companion: it scuttles after her (companion.js)
      schildpad: turtle(
        S,
        2.3,
        3.9,
        [
          [2.3, 3.9],
          [4.6, 4.2],
          [6.4, 4.3]
        ],
        q => [live.krab, live.zeehond].some(o => o.f.with === q) || S.girl.with === q
      ),
      meeuw: gull(S, [
        [perch[0][0], perch[0][1], DECK + 0.9],
        [perch[1][0], perch[1][1], DECK + 0.9],
        [perch[2][0], perch[2][1], DECK + 0.9]
      ]),
      zeehond: seal(S, 22.7, -6.05, -0.3)
    };
    // Walk-through things (walkfx.js; Oscar, 2026-12-19: "voor het strand de voetstappen ... zeker doen. De krabbetjes ook.
    // Strandlopertjes ook", and: no fake waves washing anything away). Her footprints, her sister's and the unicorn's
    // round hooves stay in the sand a while and fade; three little crabs on the east shore scuttle off sideways when she
    // comes and dig themselves in, and come up again; four sandpipers on the west shore run off on their legs and peck
    const SANDY = ['#ecd3a0', '#f7ecd0', '#e2c58a'];
    const steps = prints(S, {
      on: (x, z) =>
        inPoly(SAND, x, z) &&
        !inPoly(DUNE, x, z) &&
        !laid.some(o => inPoly(o, x, z)) &&
        Math.abs((S.heightAt(...S.at([x, z])) ?? 99) - H_SAND) < 0.03,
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
        [14.2, 1.95]
      ],
      // (clear of the swimmers' towels)
      (x, z) => shoreAt(x, z, 2.2) && x > 12.2 && z > 1.65 && Math.hypot(x - 10.4, z - 4.5) > 2.6,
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
        [-11.6, 5.4],
        [-12.6, 5.7],
        [-10.6, 5.9],
        [-12, 6.1]
      ],
      (x, z) =>
        shoreAt(x, z, 2.4) &&
        x < -9.6 &&
        z > 4.2 &&
        Math.hypot(x + 13.3, z - 4.8) > 1.2 &&
        !inPoly(D1, x, z) &&
        edgeDist(D1, x, z) > 0.55,
      { shy: 1.5, speed: 3.0 }
    );
    pool.wade(live.krab.f); // (the gull's feather comes when it steals her ice cream: feathers.js, below)   // (the crab, following her into the lagoon, is in it up to its middle)
    // more to do, and more people (beach2.js): the spade and the treasure, the seal's ball, the kite, the ice cream man, the lifeguard, the sunbather
    const digOk = (x, z) =>
      inPoly(SAND, x, z) &&
      edgeDist(SAND, x, z) > 0.4 &&
      !inPoly(D1, x, z) &&
      edgeDist(D1, x, z) > 0.4 &&
      !inPoly(DUNE, x, z) &&
      edgeDist(DUNE, x, z) > 0.3 &&
      !inPoly(ROCK, x, z) &&
      !inPoly(RIDGE, x, z) &&
      edgeDist(RIDGE, x, z) > 0.3 &&
      !laid.some(o => inPoly(o, x, z)) &&
      // (the channel keeps its shape: she digs at its dam only, sandchannel.js)
      !inChannel(x, z, 0.45) &&
      !pool.has(x, z);
    // (between the two palms west of the bar: they are the guide, nothing else marks it. Far enough from the mound for the heap)
    const treasureSpot = [-5.12, -5.1];
    // the sand she digs in: a hole, a heap, and she walks down into the one and over the other
    // (the slope beside it belongs to it where the children's channel runs down to the lagoon)
    // (whole tiles of it: sandfield.js)
    const OFF = [-8, 3.8, -4, 7.8],
      onSlope = (x, z) =>
        x >= OFF[0] - 0.01 && x <= OFF[2] + 0.01 && z >= OFF[1] - 0.01 && z <= OFF[3] + 0.01 && !inPoly(SAND, x, z);
    const sand = sandField(S, {
      over: { has: onSlope, y: (x, z) => Math.min(0, pool.slope.at(x, z) - H_SAND), tone: pool.slope.tone },
      y: H_SAND,
      box: [-30, -11, 21, 9],
      floor: dryCard,
      ground: [root.getObjectByName('slope').material],
      inside: (x, z) => {
        if (x >= OFF[0] - 0.01 && x <= OFF[2] + 0.01 && z >= OFF[1] - 0.01 && z <= OFF[3] + 0.01) return true;
        return inPoly(SAND, x, z) && edgeDist(SAND, x, z) > 0.03;
      },
      open: (x, z) =>
        ((inPoly(SAND, x, z) && edgeDist(SAND, x, z) > 0.1) || inChannel(x, z, 0.4)) &&
        !inPoly(D1, x, z) &&
        !inPoly(DUNE, x, z) &&
        !inPoly(ROCK, x, z) &&
        !inPoly(RIDGE, x, z) &&
        // (nor so near the boardwalk that thrown sand comes over the ends of its planks)
        !laid.some(o => inPoly(o, x, z) || edgeDist(o, x, z) < 0.16)
    });
    dryFloor.fn = (x, z) => H_SAND + sand.at(x - S.at([0, 0])[0], z - S.at([0, 0])[1]);
    pool.slope.dug = (x, z) => sand.at(x, z);
    steps.gone = (x, z) => Math.abs(sand.at(x - S.at([0, 0])[0], z - S.at([0, 0])[1])) > 0.012;
    const spade = digging(S, -2.0, 3.75, H_SAND, treasureSpot, digOk, sand),
      sealToy = sealBall(S, live.zeehond, [19.9, -5.8], DECK);
    const theKite = kite(S, -10.31, H_TOP, -5.85, () => true); // (the whole beach is windy)
    // (between the channel and the castle, looking at the little boat)
    const kid = toddler(S, -4.55, 5.3, castle);
    const sluice = channel(S, {
      y: H_SAND,
      sand,
      slope: pool.slope,
      dry: (x, z) => inPoly(SAND, x, z),
      spade,
      pool,
      cheer: kid.cheer
    });
    const people = {
      ijsverkoper: iceCream(S, -3.6, 0.75), // (beside the boardwalk on its way from the dune, where everybody passes, west of the way to the water)
      badmeester: lifeguard(S, 9.2, 4.5, { hands: pool.handsUp, gull: live.meeuw, post: [10.13, 1.6, H_SAND + 1.86] }),
      // (on the open sand between the way to the water and the swimmers' towels; before the lighthouse she lay in the way)
      zonnebader: sunbather(S, 4.8, 1.75, sand),
      peuter: kid,
      vader: father(S, -10.4, 2.5, kid) // (at the top of the slope, facing the castle, out of the crab's and the turtle's way)
    };
    const kit = beachKit(S, { sand: H_SAND, deck: DECK });
    people.badmeester.f.face = -1; // (the lifeguard on her chair on the sand above the bay, looking out over it)   // the gull's feather for the wings (paper.js)
    // the gull swoops down and steals her ice cream, and flies off with it to the top of the parasol; scared there, it drops it, and a feather (feathers.js)
    const theft = { step() {}, state: () => ({ mode: null, steals: 0 }) }; // (the gull no longer steals her ice cream for its feather: its bucket game gives it now, gullgame.js. Oscar, 2026-12-03)   // (to the top of the red parasol by the cart, where she can see it)
    // the boat to the rainbow island, at a short jetty where the bridge used to start (boat.js): the rainbow island's end of it is its jetty (set-regenboog.js)
    const RB = { z0: -0.6, z1: 0.6 },
      JX = NJ.at(NJ.deck)[0], // (its planks begin in its notch)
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
    for (const x of [JX + 1.1, JX + 2.9, JX + 4.7, JE - 0.15])
      for (const z of [RB.z0, RB.z1]) {
        const m = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.6, 0.11), paper('#8d6a48'));
        m.castShadow = true;
        m.position.set(x, -0.72, z);
        root.add(m);
      }
    const theBoat = ferry(S, [
      { name: 'strand', stand: S.at([JE - 0.3, 0]), moor: S.at([JE + 1.6, 0]), long: JE - 0.3 - JX },
      {
        name: 'regenboog',
        // (out past the jetty's end, not under it: Oscar 2026-12-18 "the boat is sort of under the jetty. move it more left")
        stand: S.at([rb[0] + RBJ.x0 + 0.4, rb[1] + (RBJ.z0 + RBJ.z1) / 2]),
        moor: S.at([rb[0] + RBJ.x0 - 1.64, rb[1] + (RBJ.z0 + RBJ.z1) / 2]),
        long: RBJ.x1 - RBJ.x0 - 0.4,
        low: true,
        open: () => !S.shared.island || S.shared.island.risen()
      }
    ]);
    const lostStar = seaStar(S, S.at([64, 30])); // the lost star on the waves, far out where the candy island sleeps: its west lawn comes up there (seastar.js)
    S.shared.boat = theBoat; // (the candy island's parrot takes one of its oars: parrotoar.js)
    const homeOar = oarCarry(S, theBoat); // up from the dive with the oar: held up high, carried on her shoulder to the boat, laid in (oarcarry.js)
    const theVoyage = voyage(S, theBoat, { x: lostStar.x - 2.6, z: lostStar.z + 0.5 }); // (over the sunk island, just before the star: where it rises under the boat, at the end of the film after the last ring)   // what she meets on the way (voyage.js)
    const club = beachClub(S, guitar);
    const outfits = beachShop(S, ...SHOP, DECK, 0);
    const ship = [7.6, -4.7];
    const ko = captain(S, ship[0], H_SAND, ship[1], {
      sand: SAND,
      lagoon: pool.land,
      rock: ROCK,
      seal: SEALROCK,
      dune: D1,
      green: DUNE,
      zc: ZC,
      ways: WAYS,
      landing: LAND,
      boat: JE,
      ship,
      spot: treasureSpot,
      palms: palmSites
    }); // Captain Ko on his ship, stuck in the sand north of the lighthouse path (captain.js)
    // who does something of their own with a drink she made at the bar (beach-drinks.js): a tap on the turtle's captain is for the turtle, one anywhere on the
    // ship for Captain Ko
    club.drinks.own(ko.f, ko.drink);
    ko.asks(() => club.drinks.give(ko.f));
    club.drinks.own(kid.f, kid.drink);
    for (const f of [live.schildpad.f, live.schildpad.captain.f]) club.drinks.own(f, live.schildpad.drink);
    // the ring of bubbles out in the bathing bay: down there lie the boat's oars. With the snorkel she swims
    // onto it and dives (set-duik.js, seen from the side); without it she thinks of the snorkel
    const DIVE = [14.6, 12.6]; // (out in the quiet east of the bay, with water all round it)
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
    ).byTap = 0.45;
    // beach grass on the dune (with flowers to pick), and shells and pebbles on the sand
    const grass = meadow(
      S,
      0,
      R2 => {
        const x = -13.4 + R2() * 5.8,
          z = -8.1 + R2() * 5.0;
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
        !pool.has(x, z);
      plantAt(
        S,
        findSpots(BR2, 6, 1.3, R2 => [-13.4 + R2() * 5.8, -8.1 + R2() * 5.0], duneOk).flatMap(([cx, cz]) =>
          inOval(BR2, cx, cz, 0.5, 0.34, 5, 0.16, duneOk).map(([x, z]) => [x, groundAt(x, z), z])
        ),
        563,
        beachGrass
      );
      // and marram on the sand dune behind the ship, in clumps between its palms
      plantAt(
        S,
        findSpots(BR2, 5, 1.2, R2 => [6.3 + R2() * 4.0, -7.9 + R2() * 1.4], ridgeOk).flatMap(([cx, cz]) =>
          inOval(BR2, cx, cz, 0.45, 0.3, 4, 0.15, ridgeOk).map(([x, z]) => [x, H_RIDGE, z])
        ),
        565,
        beachGrass
      );
      // marram on the big dune: thick on both shoulders, kept off the stair and the lookout (the bare boards and the rails show
      // where the way over is)
      const stairBox = (x, z) =>
          (Math.abs(z - ZC) < 1.07 && x > XT - 1.1) ||
          (Math.abs(x - XT) < 1.05 && z < ZC + 1) ||
          (Math.abs(x - XT) < 2.4 && z > ZC) ||
          // (nor on the slope beside the way on, or it hides the boards from the first top)
          (x > XT && x < crest - 0.4 && z < ZC && z > ZC - 2.5 - 0.35 * (x - XT)),
        bigOk = (x, z) =>
          !stairBox(x, z) &&
          ((inPoly(D1, x, z) && edgeDist(D1, x, z) > 0.25) || (inPoly(D2, x, z) && edgeDist(D2, x, z) > 0.6));
      plantAt(
        S,
        findSpots(BR2, 128, 0.89, R2 => [-29 + R2() * 15.8, -10.8 + R2() * 19.3], bigOk).flatMap(([cx, cz]) =>
          inOval(BR2, cx, cz, 0.5, 0.32, 5, 0.15, bigOk).map(([x, z]) => [x, groundAt(x, z), z])
        ),
        566,
        beachGrass
      );
      const shore = x => {
          for (let z = 9.6; z > 0; z -= 0.05) if (inPoly(SAND, x, z) && edgeDist(SAND, x, z) > 0.12) return z;
          return null;
        },
        cols = ['#fbf5ea', '#f4c6b8', '#e8d5b0', '#cbc5d6', '#f6dfa6'],
        shells = [];
      for (let x = -12.4; x < 12.6; x += 0.2 + BR2() * 0.3) {
        const z0 = shore(x);
        if (z0 === null) continue;
        const z = z0 - 0.12 + (BR2() - 0.5) * 0.16; // (along the slope's top, where the water left them)
        if (!laid.some(o => inPoly(o, x, z)) && !inChannel(x, z, 0.4)) shells.push([x, z]);
      }
      for (const [hx, hz] of [[13.2, 1.8]])
        for (const [x, z] of inOval(BR2, hx, hz, 0.5, 0.34, 9, 0.13, sandOk)) shells.push([x, z]);
      sand.lying.push(...shells);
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

    const table = (S.shared.table = playTable(S)); // (the animals she carries and stacks, everybody's)
    return {
      comes: 'level', // (a tap on anything here brings her to it: comeUp in paper.js)
      start: [-0.4, -12.25],
      uni: [0.5, -11.6],
      table,
      // the gull keeps its posts: its feather comes from there
      pets: [live.krab, live.schildpad, live.zeehond].map(c => c.f),
      shadow: { follow: 20 },
      back: BACK,
      sky: 2.6,
      step(e) {
        {
          const x = S.girl.x - OX,
            z = S.girl.z - (pathZ - ZC),
            mix = (a, b, t) => a + (b - a) * t,
            lay = (a, b, t) => S.lens(Object.fromEntries(Object.keys(a).map(k => [k, mix(a[k], b[k], t)])));
          // Along the jetty's far end and up the stair the camera comes round behind her, slowly, with her steps; it looks south
          // over the open sea at the top, and on the way to the beach it goes back the way it came.
          const PIER = { yaw: 0, rise: 0.42, span: 9, min: 8, ly: 0.12, dof: 0.6, mist: 0 },
            CORNER = { yaw: 1.0, rise: 0.34, span: 8, min: 8, ly: 0.2, dof: 0.6, mist: 0 },
            UP = { yaw: 3.0, rise: 0.07, span: 3.4, min: 5, ly: 0.75, dof: 0.6, mist: 0 },
            SEA = { yaw: 3.0, rise: 0.09, span: 6, min: 8, ly: 1.0, dof: 0.6, mist: 0.2 },
            CREST = { yaw: 1.2, rise: 0.24, span: 9, min: 9, ly: 0.4, dof: 0.6, mist: 0.35 },
            SANDY = { yaw: 0, rise: 0.32, span: 15, min: 8, ly: 0, dof: 1, mist: 0 };
          if (S.girl.tired) S.girl.tired = Math.max(0, S.girl.tired - e.dt / 7); // (some seconds at the top and she has her breath back)
          if (!S.playing()) {
            if (Math.abs(z - ZC) < 0.95 && x > XT + 0.3 && x < landing + 0.3) {
              // (half way along the crossing it looks down from higher: the sand on her left would hide her)
              const t = smooth((x - XT - 0.3) / (crest - XT - 0.3));
              if (x < crest) lay(SEA, { ...CREST, rise: CREST.rise + 0.5 * (1 - t) }, t);
              else lay(CREST, SANDY, smooth((x - crest) / 5.6));
            } else if (Math.abs(x - XT) < 1 && z > -11.5 && z < ZC + 0.9) {
              const t = smooth((z + 11.8) / 6.6);
              if (z < -4) lay(CORNER, UP, t);
              else lay(UP, SEA, smooth((z + 4) / 2.2));
              // (climbing is slower than walking, slower towards the top, and it tires her; coming down she walks as ever)
              if (z > climbZ + 1e-4 && z > UP0 && z < UP1) {
                const high = smooth((z - UP0) / (UP1 - UP0));
                S.slow(0.8 - 0.25 * high);
                S.girl.tired = Math.max(S.girl.tired || 0, high);
              }
              climbZ = z;
            } else if (z < JT.z1 + 0.1 && z > JT.z0 - 0.1 && x < -15.5 && x > JT.x0 - 1)
              // (only on the jetty itself: without its west end this strip ran on over the sea and right across the
              //  village's gardens, and turned the camera there by the flower lady)
              // (past the stair, by the fisherwoman, it comes half back: her card faces the jetty's side)
              lay(PIER, CORNER, x > XT ? smooth((-15.5 - x) / (-15.5 - XT)) : 1 - 0.5 * smooth((XT - x) / 2.5));
          }
        }
        {
          const x = S.girl.x - OX,
            z = S.girl.z - (pathZ - ZC),
            onTop = Math.abs(x - XT) < 0.95 && Math.abs(z - ZC) < 0.85;
          guide.step(e.dt, onTop && !S.playing() && !(S.girl.tired > 0));
          for (const q of farGulls) if (q !== guide.f) q.fly(e.dt);
        }
        ko.step(e);
        club.step(e);
        outfits.step(e);
        maids.step(e);
        jettyFolk.krabber.step(e);
        jettyFolk.visvrouw.step(e);
        leaper.step(e);
        diveSpot.step(e);
        homeOar.step(e);
        bucketGame.step(e);
        theft.step(e);
        theBoat.step(e);
        theVoyage.step(e);
        sluice.step(e);
        spade.step(e);
        steps.step(e);
        crabs.step(e);
        pipers.step(e);
        sealToy.step(e);
        theKite.step(e);
        for (const q of Object.values(people)) q.step(e);
        kit.step(e);
        lostStar.step(e);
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
        live.schildpad.captain.step(e);
      },
      toys: {
        playTable: table,
        badhuis: outfits.toy,
        voetstappen: steps,
        krabbetjes: crabs,
        strandlopers: pipers,
        ...live,
        schildkrab: live.schildpad.captain,
        ...people,
        meeuwspel: bucketGame,
        roeithuis: homeOar,
        kapitein: ko,
        club,
        ...jettyFolk,
        wijzer: guide,
        ...maids.toys,
        hengel: rod,
        springvis: leaper,
        duikplek: diveSpot,
        dief: theft,
        ...pool.toys,
        schep: spade,
        geul: sluice,
        zeehondbal: sealToy,
        vlieger: theKite,
        boot: theBoat,
        voyage: theVoyage,
        gitarist: guitar,
        frisbee: disc,
        kloof: gap,
        vuurtoren: light,
        zeester: lostStar,
        zandkasteel: castle,
        palm: palms[2],
        bos: bunch,
        gras: grass,
        bank: benches[0]
      },
      // (the picture runs ahead of her: `ahead` in paper.js)
      leads: true,
      shots: [
        // Keep north up all the way round the fishing pier. Both sides of the crest share a bearing.
        {
          name: 'brug-zuid',
          // (still, so that the dune keeps the beach to itself)
          ahead: 0,
          zone: [-1.1, BR.z0 + 0.9, 1.1, -13.35],
          az: -16.5,
          fz: 0.08,
          span: 16,
          tall: 8,
          rise: 0.37,
          play: false,
          pad: 0.2
        },
        // the jetty: close enough to meet who sits there
        {
          name: 'steigerkop',
          aheadNear: 0,
          zone: [-2.4, -13.55, 1.3, -11.35],
          span: 12,
          tall: 8,
          rise: 0.46,
          ly: 0.1,
          dof: 0.6,
          pad: 0.15
        },
        {
          name: 'steiger',
          aheadNear: 0,
          zone: [JT.x0 - 1, -13.55, -2.4, -11.35],
          span: 9,
          tall: 6.6,
          rise: 0.44,
          ly: 0.12,
          dof: 0.6,
          pad: 0.15
        },
        // up the dune's back: low and close behind her, looking up the slope to the sky. The beach stays behind the ridge
        // (a small `span`, held off by `min`: so she is as near in a squarer window as on a phone)
        {
          name: 'duintrap',
          zone: [XT - 1.05, -11.35, XT + 1.05, UP1],
          span: 4.4,
          min: 5.6,
          tall: 5.4,
          rise: 0.15,
          fy: 1,
          ly: 0.55,
          yaw: 3.0,
          tapRange: 6,
          hold: true,
          pad: 0.1
        },
        {
          name: 'uitzicht',
          zone: [XT - 1.2, UP1, crest + 0.9, ZC + 1],
          span: 11,
          tall: 7,
          rise: 0.31,
          fy: 1,
          ly: -0.12,
          yaw: 3.0,
          tapRange: 6,
          hold: true,
          range: 6,
          pad: 0.15
        },
        {
          name: 'duinvoet',
          tapRange: 9,
          zone: [crest + 0.8, ZC - 1, landing + 0.3, ZC + 1],
          span: 16,
          tall: 9,
          rise: 0.57,
          yaw: 0,
          hold: true,
          pad: 0.2
        },
        // on the boat's jetty while Captain Ko calls them: wide enough that they see him wave on the way back
        {
          name: 'kowenkt',
          zone: [13.6, -1.1, 23.6, 1.1],
          when: () => ko.calling(),
          ax: 14.2,
          fx: 0.3,
          span: 22,
          tall: 13,
          rise: 0.26,
          ly: 1.6,
          dof: 0.12
        },
        {
          name: 'pier',
          zone: [15.6, -8.6, 23.4, 0.7],
          when: () => !ko.calling() || S.girl.z < S.at([0, -1.1])[1],
          // out on Ko's landing: looking down on the water, the gull and the seal
          // and the outfit shop behind it, with its roof
          span: 16,
          tall: 8,
          rise: 0.36,
          ly: 1.3
        },
        // before Captain Ko: low and close, so his ship towers over her
        {
          name: 'schip',
          zone: [5.0, -3.4, 10.6, -1.0],
          ax: 7.4,
          fx: 0.4,
          span: 11.5,
          tall: 8,
          rise: 0.12,
          riseTall: 0.22,
          ly: 1.45,
          dof: 0.6,
          range: 3,
          pad: 0.4
        },
        { name: 'vuurtoren', zone: [11.1, -6.7, 16.5, -1.75], span: 21, tall: 13, rise: 0.24, ly: 2.6 }, // by the lighthouse: back far enough to see its lamp
        pool.shot, // by the bathing bay: a little lower and closer (lagoon.js)
        { name: 'strand', span: 15, tall: 8.5, rise: 0.32 }
      ],
      spots: {
        stuurwiel: ko.spots.stuurwiel,
        kanon: ko.spots.kanon,
        koschip: ko.spots.koschip,
        duikplek: [14.6, WATER_Y + 0.05, 12.6],
        paal: [0, DECK + 0.7, GAP[1] + 0.12],
        paalnoord: [0, DECK + 0.7, GAP[0] - 0.12],
        zandkasteel: [-3.6, 0.08, 3.75],
        vuurtoren: [13.8, 1.6, -4.6],
        palm: [-6.9, 1.6, -5.65],
        bank: [-12.95, 0.1, 2.23]
      },
      places: {
        dive: [14.6, 12.6],
        start: [-0.4, -12.25],
        steiger: [-8.35, -12.25],
        fishing: [turn, -12.25],
        rod: [ROD + 0.7, -12.4],
        bend: [XT, -11.2],
        stair: [XT, -6],
        view: [XT, ZC],
        lookout: [crest, ZC],
        foot: [landing + 0.6, ZC],
        castle: [-3.5, 4.3],
        toddler: [-3.7, 5.5],
        channel: [-6.9, 5.1],
        father: [-9.6, 3.5],
        light: [13.8, -1.85],
        gull: [-7.3, -1.7],
        pier: [19.4, -5.7],
        dune: [-9, -4.6],
        crab: [4.6, 3.6],
        turtle: [2.5, 4.4],
        club: [0, -3.85],
        outfits: outfits.front,
        captain: [5.8, -2.2],
        spade: [-1.2, 4.4],
        cross: [treasureSpot[0], treasureSpot[1] + 0.7],
        icecream: [-3.2, 2.05],
        lifeguard: [8.3, 4.9],
        sunbather: [4.7, 2.55],
        ...pool.places,
        kite: [-10.2, -5.2],
        square: [0.6, -1.3], // (where the ways meet)
        parasol: [-11.2, 2.55],
        jetty: [13.4, 0.1],
        north: [0, BR.z0 + 2],
        lip: [0, GAP[1] + 1.2]
      }
    };
  }
};
