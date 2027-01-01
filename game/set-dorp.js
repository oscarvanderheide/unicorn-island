// The village, as a blockout: grey card stand-ins on real ground, with her real house. Nothing else here is drawn yet. It exists to answer three questions before any
// drawing is done: does a set of this size run on the phone, do the camera's shots work with the controls, and how small
// does she get. Everything stands where the pixel game's map (js/map.js) has it, scaled down: T() below turns a tile of
// that map into a place on this set, so the old map's spots keep their meaning. Only places come from the map: the shape of
// every path, square and patch is cut by hand, never a row of tiles. The numbers are copied, never imported
// (the site takes only game/ from this branch). Trees, sea and shadows are the real thing, at the real count: they are
// what the phone pays for.
import { dressHome, dressShop } from './housedress.js';
import { CARDS5 } from './cards5.js';
import { THREE, rng, paper, slab, card, blob, ribbon, circlePts, inPoly, edgeDist, edgeMat, whiteEdge,
  grassMap,
  grassBump
} from './kit.js';
import { cobbledRound, ground, spline } from './paths.js';
import { mockTrail } from './trailmock.js';
import { jetty } from './jetty.js';
import {
  cottage,
  shore,
  flowerBed,
  bouquet,
  meadow,
  pinwheel,
  fountain,
  bench,
  lantern,
  pondDress,
  pebble,
  shop,
  GROUND
} from './props.js';
import { pumpkin } from './pumpkin.js';
import { buttonFrom } from './potion.js';
import { longScarf } from './scarf.js';
import { rugLady } from './rug.js';
import { swing, slide, seesaw, plane } from './toys.js';
import { sandShape, flyingShoe } from './swingjokes.js';
import { dog, ball } from './dog.js';
import { hopball } from './hopball.js';
import { mower } from './mower.js';
import { sandKids } from './sandkids.js';
import { butterfly } from './critters.js';
import { pondSecret } from './pondsecret.js';
import { flowerGarden } from './flowerplot.js';
import { greenhouse } from './greenhouse.js';
import { flowerLady } from './flowerlady.js';
import { looseFruit } from './loosefruit.js';
import { fruitCrates, woodCrate } from './fruitcrates.js';
import { grandma, fisher, player, father } from './folk.js';
import { dolphin } from './critters2.js';
import { tortoise } from './tortoise.js';
import { hatDuck, brood } from './pondfolk.js';
import { inOval } from './flora.js';
import { hammock } from './hammock.js';
import { STORY } from './story.js';
import { hut } from './fortune.js';
import { fortuneIsle, mossPatch } from './fortuneisle.js';
import { drawbridge } from './drawbridge.js';
import { cardField } from './cardfield.js';
import { wildGrass, byEdge, VILLAGE } from './wildgrass.js';
import { cove, sandbank } from './cove.js';
import { tickleToes } from './tickletoes.js';
import { skipStones } from './skipstones.js';
import { shoreDress } from './shoredress.js';
import { hedge, growHedges } from './hedge.js';
import { shut } from './shut.js';
import { townhouse, picket, arch, footbridge, archbridge, shed } from './village.js';
import { windows, postman } from './villagers.js';
import { gableSill, sillCat } from './benchlife.js';
import { paperBoat, reeds, rushes } from './brook.js';
import { brookPlay, brookAnimals } from './brookplay.js';
import { brookFlow } from './brookflow.js';
import { mudKitchen } from './mudkitchen.js';
import { nestBirds } from './nestbirds.js';
import { PEOPLE3, RAAM_SILL, HOUSE_WALLS } from './people3.js';
import { pen } from './pen.js';
import { pigeonMan } from './pigeonman.js';
import { flock, bubbles, prints } from './walkfx.js';
import { keeps } from './gifts.js';
import { PROPS } from './people.js';
import { BLOOMS, POT, bloomVariant } from './bloomcards.js';
import { cutOut } from './polyclip.js';
import { dorpLand, DORP_SOUTH, inset, bosLand, weiLand, shoreThrough, ORIGIN, BACK, SPREAD } from './lands.js';

/** a tile of the pixel game's map -> a place on this set (the fountain square is the middle; 0.6 of a step per tile, spread out by SPREAD) */
const K = SPREAD,
  T = (x, z) => [(x - 31) * 0.6 * K, (z - 42) * 0.6 * K];
/** a list of places written at the old, cramped measure -> where they are now */
const kk = pts => pts.map(([x, z]) => [x * K, z * K]),
  kz = zone => zone.map(v => v * K);
const GREY = {
  sand: '#ded7c9',
  grass: '#c9c6b9',
  high: '#d5d1c5',
  path: '#e6e1d6',
  thing: '#b4afa4',
  dark: '#8f8a80',
  roof: '#a39e94',
  water: '#9db3b8',
  soil: '#b3a797',
  mud: '#9c8f80'
};
const H_SAND = -0.32,
  H_GRASS = 0,
  H_HIGH = 0.96; // the home hill, about a storey above the square (it was a low terrace of 0.48)

export default {
  name: 'dorp',
  build(S) {
    const root = S.root,
      P = c => paper(GREY[c]);
    const put = (m, x, y, z) => {
      m.position.set(x, y, z);
      root.add(m);
      return m;
    };
    const box = (w, h, d, c = 'thing') => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), P(c));
      m.castShadow = m.receiveShadow = true;
      return m;
    };
    const cyl = (r, h, c = 'thing', n = 10) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, n), P(c));
      m.castShadow = m.receiveShadow = true;
      return m;
    };
    const rect = (x0, z0, x1, z1) => [
      [x0, z0],
      [x1, z0],
      [x1, z1],
      [x0, z1]
    ];

    /* ---------------- the land: a beach, the green, and a terrace in the north where her house stands ---------------- */
    const { SAND: SAND0, GRASS: GRASS0, HIGH, POND, ISLE, COVE, BANK } = dorpLand();
    // her house on its shelf (docs/islands/dorp-v3-plan.md: the door near (-10, -13), nothing built on the strip south of
    // it), and where the one lane goes down off the shelf, at the bend
    const HX = -10,
      HZ = -13.9,
      STAIR_X = -4.1;
    // the ground is the island's real printed paper (it costs what it will cost); what stands on it is still grey
    const sandP = GROUND.sand,
      grassP = GROUND.grass,
      highP = GROUND.high,
      isleP = paper('#87a69a', { map: grassMap, bump: grassBump });

    // the bridges: planks on posts. East to the meadow; north to the forest, which is a set of its own standing in the same
    // world (lands.js): the bridge is this set's, all the way to the forest's shore
    const NORTH = { x0: 6 * K - 0.6, x1: 6 * K + 0.6, z0: ORIGIN.bos[1] + bosLand().bridge[1] - 0.7, z1: -5.5 * K },
      EAST = { x0: 8.3 * K, x1: ORIGIN.wei[0] + weiLand().bridge[0] + 0.6, z0: 2.4 * K - 0.6, z1: 2.4 * K + 0.6 },
      DECK = -0.12; // (the meadow is a set of its own too: this bridge is the village's, all the way over)
    // where a bridge or the jetty comes in, a notch is cut out of the green's edge, as wide as its planks and a step deep,
    // with two treads of its own wood up to the grass (as on the meadow, set-wei.js; Oscar: "cut out some part from the
    // land", "like a little staircase"). The village has a beach: the planks cross the sand above it, so only the grass is
    // cut. [a point on land, out along (ux, uz), half its width]
    const JETTY_END = [10.3 + 3.2 / Math.SQRT2, 10.3 + 3.2 / Math.SQRT2]; // (where the jetty's end has always been: the boat stops there)
    const NOTCHES = [
      { c: [6 * K, -8.6], u: [0, -1], half: 0.65, wood: GREY.thing, path: 0.85 }, // the north bridge
      { c: [13.2, 2.4 * K], u: [1, 0], half: 0.65, wood: GREY.thing, path: 0.9 }, // the east bridge
      { c: [10.6, 7.8], u: [0.4, 1], half: 0.65, wood: '#f3ece0', path: 0.7 } // the jetty (jetty.js): turned a little south, past the pen's corner
    ];
    // where the line c + n s + u t leaves the polygon outward: the furthest crossing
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
      const { u, n } = N,
        A = leave(P, N.c, u, n, -N.half),
        B = leave(P, N.c, u, n, N.half);
      if (!A || !B) return P;
      const inner = (sv, t) => [N.c[0] + n[0] * sv + u[0] * t, N.c[1] + n[1] * sv + u[1] * t];
      A.inner = inner(-N.half, N.tIn);
      B.inner = inner(N.half, N.tIn);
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
      const l = Math.hypot(...N.u);
      N.u = [N.u[0] / l, N.u[1] / l];
      N.n = [-N.u[1], N.u[0]];
      const ts = [-N.half, N.half].map(sv => leave(GRASS0, N.c, N.u, N.n, sv).t);
      N.tIn = Math.min(...ts) - 1.0; // (one step deep, from the grass's nearer edge)
      N.end = [N.c[0] + N.u[0] * (N.tIn - 0.02), N.c[1] + N.u[1] * (N.tIn - 0.02)];
      N.at = (t, sv) => [N.c[0] + N.u[0] * t + N.n[0] * sv, N.c[1] + N.u[1] * t + N.n[1] * sv];
    }
    // the brook (docs/islands/dorp-v3-plan.md, "One continuous brook"): one course, from inside the duck pond's east rim,
    // along the foot of the village between it and the vegetable gardens, off the grass west of the jetty and over the
    // beach into the sea. Everything of it comes from this one line: the cut in the green and in the sand, the water in
    // it, where nobody can stand, and the paper boat's way. It is crossed only by its two footbridges
    const BROOK = [
        [-17.75, 4.6],
        [-17.3, 4.75],
        [-14.8, 4.9],
        [-12.6, 6.0],
        [-10.3, 7.0],
        [-6.5, 7.45],
        [-2.2, 7.9],
        [1.0, 7.9],
        [3.5, 8.2],
        [5.75, 9.35],
        [6.9, 10.7],
        [7.45, 11.7]
      ],
      BROOK_SAND = [
        [7.45, 11.7],
        [7.75, 12.6],
        [8.1, 13.5],
        [8.4, 14.4],
        [8.7, 15.3],
        [9.0, 16.2]
      ],
      BROOK_W = 0.9,
      smooth = k => {
        const q = Math.max(0, Math.min(1, k));
        return q * q * (3 - 2 * q);
      },
      brookWide =
        (more = 0) =>
        x =>
          // (west of the lane it widens into a pool, for all that is thrown in: brookplay.js)
          BROOK_W + more + 2.0 * smooth((x + 12.4) / 2.2) * smooth((-3.2 - x) / 2.2),
      // (how far the water lies under the grass, and under the sand on the beach)
      BROOK_Y = H_GRASS - 0.2,
      BROOK_SAND_Y = H_SAND - 0.16;
    const brookAll = [...BROOK, ...BROOK_SAND.slice(1)],
      brookCut = ribbon(brookAll, brookWide(), 476, 0.06),
      // (where nobody stands: the cut and a hand's width of each bank, so no card hangs out over the water)
      brookPts = ribbon(brookAll, brookWide(0.3), 476, 0.06);
    const GRASS = cutOut(NOTCHES.reduce(notch, GRASS0), brookCut),
      SAND = cutOut(SAND0, brookCut);
    // where the course leaves an outline it starts inside: [x, z, along x, along z]
    const leaves = (line, poly) => {
      const i = line.findIndex(q => !inPoly(poly, ...q)),
        [ax, az] = line[i - 1],
        [bx, bz] = line[i],
        l = Math.hypot(bx - ax, bz - az);
      let t = 0;
      while (t < 1 && inPoly(poly, ax + (bx - ax) * t, az + (bz - az) * t)) t += 0.02;
      return { i, at: [ax + (bx - ax) * t, az + (bz - az) * t], u: [(bx - ax) / l, (bz - az) / l] };
    };
    // the pond's lip, where the brook leaves it; and the surf, where it ends
    // (how far down the stream the fall's south end stands from the pond's edge: it is slanted, see below)
    const FALL_OUT = 0.75;
    const SILL = leaves(BROOK, POND),
      SURF = leaves(BROOK_SAND, SAND0),
      BROOK_RUN = [...BROOK_SAND.slice(0, SURF.i), [SURF.at[0] - SURF.u[0] * 0.25, SURF.at[1] - SURF.u[1] * 0.25]];
    // the brook's mouth: past the sand it runs on into the crook of the sandbank and spreads out, a sheet over a sheet, each lower,
    // wider and nearer the sea's own colour, with a white rim as the waves have (it ended in a block with a bare side)
    const [MX, MZ] = SURF.at,
      MOUTH = [
        ribbon(
          [[MX - SURF.u[0] * 0.8, MZ - SURF.u[1] * 0.8], [MX, MZ], [MX + 0.38, MZ + 0.6], [MX + 1.1, MZ + 1.0]],
          // (its end round, not cut straight)
          (x, z) => {
            const r = (BROOK_W + 0.2) / 2,
              e = Math.min(r, Math.hypot(x - MX - 1.1, z - MZ - 1.0));
            return Math.max(0.06, 2 * Math.sqrt(r * r - (r - e) ** 2));
          },
          478,
          0.03
        ),
        blob(MX + 0.85, MZ + 0.8, 1.2, 0.8, 479, 40, 0.04),
        blob(MX + 1.35, MZ + 0.75, 1.75, 1.02, 480, 48, 0.04)
      ];
    // the planks reach in under the notch's treads
    NORTH.z1 = NOTCHES[0].at(NOTCHES[0].tIn + 0.6, 0)[1];
    EAST.x0 = NOTCHES[1].at(NOTCHES[1].tIn + 0.35, 0)[0];
    // in each notch a little stair of two treads of the bridge's own wood, up from the planks (-0.12) to the grass
    for (const N of NOTCHES) {
      const w = N.half - 0.03;
      [
        [N.tIn - 0.05, N.tIn + 0.3, H_GRASS],
        [N.tIn + 0.3, N.tIn + 0.6, H_GRASS - 0.06]
      ].forEach(([t0, t1, h]) => {
        const pts = [N.at(t0, -w), N.at(t1, -w), N.at(t1, w), N.at(t0, w)];
        // (drawn from the green's cut edge on: where the upper tread lay over the grass at the same height, the two flickered;
        // the floor still overlaps it, so there is no crack to walk into)
        const d0 = Math.max(t0, N.tIn),
          drawn = [N.at(d0, -w), N.at(t1, -w), N.at(t1, w), N.at(d0, w)];
        root.add(slab(drawn, h, h + 0.6, paper(N.wood), edgeMat));
        S.floor(h, pts).tread = 'wood';
      });
    }

    // low rises, walked onto anywhere (she steps up 0.34 by herself): the east knoll on the waterfront's lawn, and the
    // purple hut's knoll in its pines past the park
    const oblong = (cx, cz, w, d) => {
      const pts = [],
        hw = w / 2,
        hd = d / 2,
        rr = Math.min(hd, hw) * 0.9;
      for (let i = 0; i < 40; i++) {
        const a = (i / 40) * 6.283;
        pts.push([
          cx + Math.sign(Math.cos(a)) * (hw - rr) + Math.cos(a) * rr,
          cz + Math.sign(Math.sin(a)) * (hd - rr) + Math.sin(a) * rr
        ]);
      }
      return pts;
    };
    // The wooded banks (2026-12-21, Oscar: "the areas need to feel a bit more separated"): raised ground too high to
    // step onto, trees on it, between two neighbouring places, the lanes going through its openings. Both cameras look
    // north, so each bank is the backdrop of the place south of it; its trees stand on its south half, far enough from
    // where she walks north of it not to stand in front of her.
    // The park's ridge, from the west shore to the lane up to the playground: the pond and the hut south of it, the sand
    // north. The brook's wood, all along its south bank from the pond's lawn to the beach, with an opening at each
    // footbridge: the square north of it, the kitchen gardens south
    // (the park's ridge stands up; the brook's wood is a bed a finger high: raised, it hid the brook from the south, where
    // the camera is. Oscar, 2026-12-21: "wtf is this heighted part it looks horrible i cant see the water. behind it")
    // (and flat, it is ground like any other: she walks among its trees to the water's edge. No lawn that will not be
    // walked on.)
    const woodH = i => (i === 0 ? WOOD_H : 0.06);
    const WOOD_H = 0.55,
      brookZ = x => {
        let i = 1;
        while (i < BROOK.length - 1 && BROOK[i][0] < x) i++;
        const [ax, az] = BROOK[i - 1],
          [bx, bz] = BROOK[i];
        return az + ((bz - az) * (x - ax)) / (bx - ax);
      },
      woodPiece = (x0, x1, south, seed) => {
        const Rw = rng(seed),
          top = [],
          n = Math.max(2, Math.round((x1 - x0) / 0.7));
        for (let i = 0; i <= n; i++) {
          const x = x0 + ((x1 - x0) * i) / n;
          top.push([x, brookZ(x) + 0.56]);
        }
        const low = [];
        for (let i = n; i >= 0; i--) {
          const x = x0 + ((x1 - x0) * i) / n;
          low.push([x, south + Math.sin(i * 1.3 + seed) * 0.16]);
        }
        return [...top, ...low];
      },
      WOODS = [
        ribbon(
          [
            [-32.5, -2.4],
            [-30.6, -2.9],
            [-28.2, -3.0],
            [-25.8, -2.9],
            [-23.6, -2.4],
            [-21.9, -1.8]
          ],
          2.3,
          481,
          0.08
        )
      ];
    // (the brook's south bank has no bed of its own any more, raised or flat: its straight cut edges looked "so unnatural",
    // Oscar, 2026-12-21; the trees stand on the lawn itself, in loose clumps: GROVES)
    const H_G = 0.3,
      RISES = [
        // (the east knoll went: a raised disc of daisies alone on the waterfront's lawn, Oscar, 2026-12-21: "i dont like
        // randomly placed stuff just to fill up the space". Its daisies grow along grandma's gable now)
        ...WOODS.map((pts, i) => ({ pts, h: woodH(i), wood: i === 0 }))
      ];
    shore(S, [
      [SAND, H_SAND, 0.55, sandP],
      [GRASS, H_GRASS, 0.32, grassP],
      // (the islet is green alone, its cut edge straight down into the sea: no sand rim. Oscar, 2026-12-21)
      // (and of a cooler green than the village's: it is always evening there, fortuneisle.js)
      [ISLE.GRASS, H_GRASS, 0.95, isleP],
      ...WOODS.map((pts, i) => [pts, woodH(i), woodH(i), grassP]),
      [HIGH, H_HIGH, H_HIGH, highP]
    ]); // (no darker card under the land here: out in the water it showed as brown ledges between the waves)

    // stairs down from the terrace: in front of her door (south), and at its east end where the street goes on to the bridge
    const edge = (poly, at, axis) => {
      let best = -99;
      for (let v = -30; v <= 30; v += 0.01) if (axis === 'z' ? inPoly(poly, at, v) : inPoly(poly, v, at)) best = v;
      return best;
    };
    const stairs = [];
    const NSTEP = 6; // (0.16 each, up to the hill's 0.96)
    const steps = (dir, at, half) => {
      const lip = edge(HIGH, at, dir === 's' ? 'z' : 'x');
      for (let i = 0; i < NSTEP; i++) {
        const far = lip + 0.05 + (NSTEP - 1 - i) * 0.42,
          h = (i + 1) * 0.16 - 0.02;
        const b = dir === 's' ? [at - half, far - 0.5, at + half, far] : [far - 0.5, at - half, far, at + half];
        root.add(slab(rect(...b), h, h + 0.02, P('path'), edgeMat));
        stairs.push({ b, h });
      }
    };
    // one stair only, at the bend east of her garden (the straight stair through the houses is gone, and the east one)
    steps('s', STAIR_X, 0.6);
    const STAIR_TOP = edge(HIGH, STAIR_X, 'z'),
      STAIR_FOOT = STAIR_TOP + 0.05 + (NSTEP - 1) * 0.42;
    // (no stone cheek down the stair's west side: Oscar, 2026-12-21, "this part of the stairs is not necessary". Off the
    // upper treads the drop keeps her on them by itself)

    // (its middle is a drawbridge, drawbridge.js: a leaf two poles' spaces long, from the second pair of poles northward)
    const HINGE = NORTH.z1 - 3.4,
      LEAF_LEN = 3.4;
    for (let z = NORTH.z0; z < NORTH.z1; z += 0.32)
      if (z + 0.28 < HINGE - LEAF_LEN + 0.04 || z > HINGE - 0.04)
        root.add(slab(rect(NORTH.x0 - 0.05, z, NORTH.x1 + 0.05, z + 0.28), DECK, 0.06, P('thing'), edgeMat));
    for (let x = EAST.x0; x < EAST.x1; x += 0.32)
      root.add(slab(rect(x, EAST.z0 - 0.05, x + 0.28, EAST.z1 + 0.05), DECK, 0.06, P('thing'), edgeMat));
    // (the poles along the edges are solid: Oscar, 2026-12-22, "i can just walk through them. thats a bit strange")
    const pole = (x, z) => {
        put(box(0.12, 1.6, 0.12, 'dark'), x, DECK - 0.6, z);
        S.solid({ x, z, r: 0.06 });
      },
      northPoles = [],
      eastPoles = [];
    for (let z = NORTH.z1 - 1.7; z > NORTH.z0 + 0.6; z -= 1.7) northPoles.push(z);
    for (let x = 8.3 * K + 2; x < EAST.x1 - 0.6; x += 1.7) eastPoles.push(x);
    // (none under the leaf; its hinge has tall posts of its own)
    for (const z of northPoles)
      if (z > HINGE + 0.1 || z < HINGE - LEAF_LEN + 0.1) for (const x of [NORTH.x0, NORTH.x1]) pole(x, z);
    for (const x of eastPoles) for (const z of [EAST.z0, EAST.z1]) pole(x, z);
    // where she walks on such a bridge: the planks' whole width at both ends, narrowing before the first pole to a strip
    // between the two rows, so she glides along beside them and never catches on one. `a`, `b`: its ends, `p`, `q`: its first
    // and last pole along it, `c`: its middle line
    const between = (a, b, p, q, c, along) =>
      [
        [a, -0.6],
        [p - 0.35, -0.34],
        [q + 0.35, -0.34],
        [b, -0.6],
        [b, 0.6],
        [q + 0.35, 0.34],
        [p - 0.35, 0.34],
        [a, 0.6]
      ].map(([t, sv]) => (along === 'z' ? [c + sv, t] : [t, c + sv]));

    // the pond: a sheet of water lying in the green; nobody walks on it
    // the pond lies well west of the playground, in the middle of the west lobe (Oscar: they were too close)
    const [pcx, pcz] = [-19.1, 3.6]; // (downhill and a little east of where it was; its outline is the land's, lands.js)
    root.add(slab(POND, H_GRASS + 0.02, 0.02, P('water'), whiteEdge));
    // (no pebbles across the brook's mouth: Oscar, 2026-12-21, "i still see the ... stones where the pond becomes the brook")
    const pondLook = pondDress(S, POND, pcx, pcz, H_GRASS, 86, [SILL.at[0], SILL.at[1], 0.85]); // the deeper middle, the pebbles round it, lily pads, ripples (props.js)

    // the brook's water, lying in its cut (the course and the cut: above, with the land). On the green it runs a hand
    // under the grass between two cut banks; where the grass ends it falls down the bank's face onto the beach, and runs
    // on between low banks of sand to the surf
    const WATER = paper('#a6d3dc');
    root.add(slab(ribbon(BROOK, brookWide(0.14), 476, 0.06), BROOK_Y, 0.12, WATER, whiteEdge));
    // (its own colour at its side too: its end lies on the mouth's first sheet, and a pale side drew a line across the water)
    // (a ribbon's ends are cut round: it begins a little way in under the upper water, or its corners are missing at the fall's foot)
    root.add(slab(ribbon([[7.2, 11.24], ...BROOK_RUN], BROOK_W + 0.14, 477, 0.06), BROOK_SAND_Y, 0.05, WATER, WATER));
    ['#a6d3dc', '#8cc3c9', '#70adb0'].forEach((col, i) => {
      const y = BROOK_SAND_Y - 0.002 - i * 0.045;
      root.add(slab(MOUTH[i], y, 0.02, paper(col), whiteEdge));
      root.add(slab(inset(MOUTH[i], -0.045), y - 0.012, 0.02, paper('#f6f3e6'), whiteEdge));
    });
    {
      // where the green ends the brook drops onto the beach: a little waterfall like the pond's, an upright curtain of
      // white water across the stream, with streaks, foam along its foot and a stone at each end (it was a sheet leaning
      // out, which read as a triangular block: Oscar, 2026-12-21)
      const [ex, ez] = BROOK[BROOK.length - 1],
        [px, pz] = BROOK[BROOK.length - 2],
        l = Math.hypot(ex - px, ez - pz),
        ux = (ex - px) / l,
        uz = (ez - pz) / l,
        hw = BROOK_W / 2 - 0.01,
        top = BROOK_Y + 0.004,
        foot = BROOK_SAND_Y,
        at = (k, out = 0) => [ex - uz * hw * (1 - 2 * k) + ux * out, ez + ux * hw * (1 - 2 * k) + uz * out],
        curtain = new THREE.MeshBasicMaterial({ color: '#dcf1f5', side: THREE.DoubleSide }),
        streak = new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide });
      const sheet = (k0, k1, y1, mat, out) => {
        const a = at(k0, out),
          b = at(k1, out),
          g = new THREE.BufferGeometry(),
          v = [
            [a[0], foot, a[1]],
            [b[0], foot, b[1]],
            [b[0], y1, b[1]],
            [a[0], y1, a[1]]
          ];
        g.setAttribute('position', new THREE.Float32BufferAttribute([v[0], v[1], v[2], v[0], v[2], v[3]].flat(), 3));
        g.computeVertexNormals();
        root.add(new THREE.Mesh(g, mat));
      };
      // (the upper water runs on to the curtain over its whole width: its own end is cut round)
      root.add(slab([at(-0.08, -0.7), at(1.08, -0.7), at(1.08, -0.08), at(1, 0.035), at(0, 0.035), at(-0.08, -0.08)], BROOK_Y + 0.001, 0.1, WATER, WATER));
      sheet(0, 1, top, curtain, 0.04);
      for (const [k0, k1, y1] of [
        [0.08, 0.18, top],
        [0.3, 0.37, top - 0.04],
        [0.45, 0.58, top],
        [0.68, 0.75, top - 0.05],
        [0.82, 0.93, top]
      ])
        sheet(k0, k1, y1, streak, 0.047);
      for (const [k, out, r] of [
        [0.12, 0.14, 0.12],
        [0.35, 0.18, 0.15],
        [0.58, 0.14, 0.12],
        [0.82, 0.17, 0.14]
      ]) {
        const [fx, fz] = at(k, out),
          f = new THREE.Mesh(new THREE.CircleGeometry(r, 9), paper('#f6fbfb'));
        f.rotation.x = -Math.PI / 2;
        f.position.set(fx, foot + 0.012, fz);
        root.add(f);
      }
      for (const k of [-0.2, 1.2]) {
        const [sx, sz] = at(k, 0.2);
        pebble(root, sx, H_SAND - 0.01, sz, 0.14, 0.08, k * 3, k < 0 ? 0 : 2, ['#cfc8ba', '#bdb5a6', '#ddd6c8']);
      }
    }
    {
      // the pond's outlet: only the pond's own rim of small stones and the rushes. (The four big flat stones that lay
      // here as a sill went: raised they looked as if they floated, flat they meant nothing. Oscar, 2026-12-21: "is that
      // supposed to represent something?")
      const [sx, sz] = SILL.at,
        [ux, uz] = SILL.u;
      // rushes along the pond's rim on both sides of the sill, as far as where the pond widens: the throat is shut to
      // who would wade round the stones (the pond's open water further in is hers to swim, as before)
      {
        let n = 0,
          bd = 1e9;
        POND.forEach(([x, z], i) => {
          const d = Math.hypot(x - sx, z - sz);
          if (d < bd) {
            bd = d;
            n = i;
          }
        });
        for (const dir of [1, -1]) {
          let along = 0,
            next = 1.55,
            [px, pz] = POND[n];
          for (let k = 1; k < POND.length && along < (dir > 0 ? 2.1 : 2.6); k++) {
            const [x, z] = POND[(n + dir * k + POND.length * 2) % POND.length];
            along += Math.hypot(x - px, z - pz);
            [px, pz] = [x, z];
            if (along < next) continue;
            next = along + 0.5;
            // (a hand's width out on the bank, off the pond's middle)
            const l = Math.hypot(x - pcx, z - pcz) || 1;
            // (not where the fisherman sits, on the far shoulder)
            if (Math.hypot(x - (pcx + 2.05), z - (pcz - 1.75)) < 1.0) continue;
            rushes(S, x + ((x - pcx) / l) * 0.12, H_GRASS, z + ((z - pcz) / l) * 0.12, k + (dir > 0 ? 0 : 40));
          }
        }
        // and a bed of them standing in the pond's water on either side of the opening, a boat's width between them:
        // inside the rim too nobody wades round the stones
        for (const side of [-1, 1])
          for (const [back, off] of [
            [0.45, 0.62],
            [0.45, 1.12],
            [0.95, 0.74],
            [0.95, 1.24],
            [0.95, 1.74]
          ]) {
            const x = sx - ux * back - uz * side * off,
              z = sz - uz * back + ux * side * off;
            if (inPoly(POND, x, z)) rushes(S, x, H_GRASS + 0.02, z, 80 + side * 7 + back * 10 + off * 4);
          }
      }
      // the little fall where the pond spills into the brook: the pond lies a hand higher than the brook. An upright
      // curtain of white water stands across the brook, slanted so its face looks at the camera in the south and not
      // down the stream (square across, it was seen edge on); the pond's water runs on up to its top, so the two
      // meet; foam along its foot. (Oscar, 2026-12-21: "should be like a tiny waterfall style thing", and of the
      // sloping sheet that was here first: "its should be like vertical waterfall".)
      {
        const top = H_GRASS + 0.022,
          foot = BROOK_Y,
          // (no wider than the brook's own cut: wider, the raised water lay over the grass of both banks. Oscar,
          // 2026-12-21: "the water is too wide it covers part of the grass")
          hw = BROOK_W / 2 - 0.01,
          // (p: across the stream, towards the south bank)
          px = -uz,
          pz = ux,
          // (from the north bank, down the stream, back to the south bank at the pond's edge: so the side the water
          // falls down looks south-east, at the camera)
          A = [sx - px * hw + ux * FALL_OUT, sz - pz * hw + uz * FALL_OUT],
          B = [sx + px * hw - ux * 0.05, sz + pz * hw - uz * 0.05],
          C = [sx + px * hw - ux * 0.3, sz + pz * hw - uz * 0.3],
          A0 = [sx - px * hw - ux * 0.3, sz - pz * hw - uz * 0.3];
        // the pond's water, on to the fall's top
        root.add(slab([A0, A, B, C], top, 0.012, P('water'), P('water')));
        const quad = (a, b, y0, y1, mat, out = 0) => {
          // an upright sheet from a to b, `out` in front of the curtain's face
          const dx = b[0] - a[0],
            dz = b[1] - a[1],
            l = Math.hypot(dx, dz),
            nx = dz / l,
            nz = -dx / l,
            g = new THREE.BufferGeometry();
          const v = [
            [a[0] - nx * out, y0, a[1] - nz * out],
            [b[0] - nx * out, y0, b[1] - nz * out],
            [b[0] - nx * out, y1, b[1] - nz * out],
            [a[0] - nx * out, y1, a[1] - nz * out]
          ];
          g.setAttribute('position', new THREE.Float32BufferAttribute([v[0], v[1], v[2], v[0], v[2], v[3]].flat(), 3));
          g.computeVertexNormals();
          root.add(new THREE.Mesh(g, mat));
        };
        const at = k => [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k],
          // (unlit: the face looks away from the sun and came out dark slate, like a wall)
          curtain = new THREE.MeshBasicMaterial({ color: '#dcf1f5', side: THREE.DoubleSide }),
          streak = new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide });
        quad(A, B, foot, top, curtain);
        for (const [k0, k1, y1] of [
          [0.06, 0.16, top],
          [0.27, 0.33, top - 0.04],
          [0.42, 0.56, top],
          [0.66, 0.72, top - 0.05],
          [0.8, 0.92, top]
        ])
          for (const o of [-0.006, 0.006]) quad(at(k0), at(k1), foot, y1, streak, o);
        // pebbles frame it (Oscar: "could use some more stones now"): flat chips like the pond's rim, along both
        // banks beside the raised water, a bigger one at each end of the curtain
        {
          const COLS = ['#cfc8ba', '#bdb5a6', '#ddd6c8', '#aaa395', '#c6bfb0'],
            R = rng(613),
            stone = (along, side, out, r) =>
              pebble(
                root,
                sx + ux * along + px * side * (hw + out),
                H_GRASS - 0.01,
                sz + uz * along + pz * side * (hw + out),
                r,
                0.06 + R() * 0.03,
                R() * 6.3,
                Math.floor(R() * 5),
                COLS
              );
          // (the north bank, as far as the curtain's end there)
          for (let a = -0.2; a < FALL_OUT - 0.12; a += 0.21) stone(a, -1, 0.11 + R() * 0.05, 0.12 + R() * 0.05);
          stone(FALL_OUT + 0.06, -1, 0.14, 0.2);
          // (the south bank: the curtain ends at the pond's edge there)
          stone(-0.28, 1, 0.12, 0.13);
          stone(-0.04, 1, 0.15, 0.2);
          stone(0.2, 1, 0.13, 0.13);
          stone(0.4, 1, 0.12, 0.1);
        }
        // foam where it lands, along the curtain's foot on the brook's water
        for (const [k, off, r] of [
          [0.1, 0.1, 0.13],
          [0.3, 0.14, 0.16],
          [0.5, 0.1, 0.12],
          [0.7, 0.15, 0.15],
          [0.9, 0.1, 0.11],
          [0.4, 0.32, 0.09]
        ]) {
          const [fx, fz] = at(k),
            f = new THREE.Mesh(new THREE.CircleGeometry(r, 9), paper('#f6fbfb'));
          f.rotation.x = -Math.PI / 2;
          f.position.set(fx + ux * off, foot + 0.012, fz + uz * off);
          root.add(f);
        }
      }
    }
    // the footbridges: on the lane south to the gardens, and further east between the gardens and the jetty's lawn
    const FOOTBRIDGES = [
      [
        [-1.9, 6.95],
        [-1.9, 8.95]
      ]
    ]; // (square to the map: she crosses it along a line a tap can find)
    // (2026-12-21, Oscar: "having the two bridges here feels a bit silly": the second one, further east, went; its planks
    // and a few more carry her over the sea to the fortune teller's islet instead)
    const ISLE_BRIDGE = [
      [-26.8, 4.6],
      [-35.2, 4.6]
    ];

    S.sea({
      land: [SAND0, ISLE.GRASS],
      x0: -60,
      x1: 60,
      z0: -22,
      z1: 34,
      deep: [230, 170, 0, 0],
      fine: 1.8
    });

    // where she can stand: the first floor that holds the spot counts
    for (const s of stairs) S.floorBox(s.h, ...s.b);
    // the pond is not for swimming in (Oscar, 2026-12-22): only the dive from the bank, with the snorkel (pondsecret.js)
    S.floor(null, POND);
    S.floor(H_HIGH, HIGH);
    // (a wooded bank is no ground at all: nobody stands on it, and an old save from where one stands now finds the
    // nearest grass instead, paper.js)
    for (const r of RISES) S.floor(r.wood ? null : r.h, r.pts);
    // (planks over the brook: before the brook under them)
    const decks = FOOTBRIDGES.map(fb => footbridge(S, fb[0], fb[1], H_GRASS, 1.3));
    // the brook is no ground at all, from the pond's sill to the surf: before the green and the sand it is cut out of
    S.floor(null, brookPts);
    // the long footbridge to the islet, on posts in the water; then the islet's own ground
    archbridge(S, ISLE_BRIDGE[0], ISLE_BRIDGE[1], H_GRASS, 1.3, 0.55);
    S.floor(H_GRASS, GRASS);
    S.floor(H_GRASS, ISLE.GRASS);
    S.floor(DECK, between(NORTH.z0, NORTH.z1, northPoles.at(-1), northPoles[0], 6 * K, 'z')).tread = 'wood';
    // A tap on the narrow planks carries on to the far landing. A new tap can redirect her.
    S.groundTap((x, z) => {
      // (the stepping stones and the fish off the cove: tickletoes.js)
      if (theToes.tap(x, z)) return true;
      if (x < NORTH.x0 - 0.18 || x > NORTH.x1 + 0.18 || z < NORTH.z0 - 0.4 || z > NORTH.z1) return false;
      if (gate.closed()) {
        gate.ask();
        return true;
      }
      const south = z > S.girl.z;
      S.walkThen(6 * K, south ? NORTH.z1 + 1.35 : NORTH.z0 - 1.6, () => {});
      return true;
    });
    S.floor(DECK, between(EAST.x0, EAST.x1, eastPoles[0], eastPoles.at(-1), 2.4 * K, 'x')).tread = 'wood';
    const theCove = cove(S, COVE, H_SAND);
    S.guide((ix, iz, own) => (own ? theCove.way.guide(ix, iz) : null));
    const washed = sandbank(S, BANK, H_SAND);
    S.floor(H_SAND, SAND, 0.22);
    // the step between the beach and the green: whoever walks is up on the green already a little before its edge (and
    // comes down only a little past it), or half their card stood inside the land. In between it jumps (paper.js)
    const [ox, oz] = S.at([0, 0]);
    S.lip((x, z, y) => {
      const u = x - ox,
        w = z - oz,
        r = y > H_SAND / 2 ? 0.24 : 0.2;
      return [GRASS, ISLE.GRASS].some(o => edgeDist(o, u, w) < r) ? H_GRASS : null;
    });
    const riseAt = (x, z) => {
      for (const r of RISES) if (inPoly(r.pts, x, z)) return r.h;
      return null;
    };

    /* ---------------- the square, the paths, the patches: all cut by hand ----------------
       The old map gives where things are, never the shape of anything: nothing here lies on a grid. A path is a ribbon of card
       that winds (kit.js ribbon), a square is a blob, a side path is a row of stepping stones. */
    const COBBLE_HEX = ground('cobble').color.getHexString();
    const laid = []; // every outline lying on the ground, so no tree is planted on one
    // (each piece lies a hair higher than the one before: two flat cards at exactly the same height flicker where they overlap)
    let layer = 0;
    const lay = (pts, c, y = H_GRASS) => {
      const up = 0.015 + layer++ * 0.003;
      const m = typeof c === 'string' ? P(c) : c;
      // (the cobbled ways' ground gets a cut edge of its own colour: where one way runs into another, into the square or into
      // a landing, they read as one piece of cobbles, not one laid on top of another with a pale seam across it. Oscar, of
      // the forest: "the connections for other paths also feel weird. like just things added on top of each other")
      const own = m.color && m.color.getHexString() === COBBLE_HEX;
      root.add(slab(pts, y + up, up, m, own ? m : whiteEdge));
      laid.push(pts);
      return pts;
    };
    // stepping stones, each at the height of the ground under it, flat in the grass like the ways' (trailmock.js stones)
    const stones = (line, seed) => {
      const R2 = rng(seed);
      line.forEach(([x, z], i) => {
        const y = riseAt(x, z) ?? H_GRASS,
          stone = P(['#c9c2b4', '#bdb5a6', '#d3cdc0'][i % 3]),
          st = slab(
            circlePts(0.19 + R2() * 0.06, seed + i, 14).map(([px, pz]) => [px * 1.25, pz]),
            y + 0.006,
            0.006,
            stone,
            stone
          );
        st.position.set(x, 0, z);
        st.rotation.y = R2() * 3;
        root.add(st);
        laid.push(blob(x, z, 0.3, 0.3, 1, 8, 0));
      });
    };
    // every path starts inside the square's outline, so it is joined to it; benches and lanterns stand beside paths, never on them
    const SQ = [1.0, 0.0],
      // (how far south the gardens moved on 2026-12-21, behind the brook's wooded bank)
      GS = 3.0,
      F = [-2.4, 15.6 + GS]; // the middle of the fountain square; the middle of the vegetable gardens in the south
    // (the market garden, docs/islands/dorp-market-garden-plan.md, laid out anew 2026-12-23: the middle of the heaps she
    // plants in, the greenhouse's door in the far west, the bed of flowers to pick east of the lane, and the flower lady
    // in front of it, right of where the lane ends)
    const BED = [-4.7, 18.6],
      GLASS = [-9.0, 19.6],
      PICK = [1.05, 18.0],
      LADY = [0.35, 21.5];
    // the clothes shop, on the lawn west of the terrace, a short way from its door down to the west lane (Oscar: by the
    // paddock it felt cramped; then it stood on the north bridge's path; then it stood against the terrace's corner)
    // (2026-12-20: on the square now, in the row of houses against the hill)
    const SHOP = [-7.15, -1.9],
      SHOP_YAW = 0.4; // (forward on the square's west cheek, its awning angled in towards the fountain)
    // the cat's door, past the park on its pine knoll: stepping stones lead there from the pond lane's end
    const HUT = [-38.5, 3.9];
    // The ways are written down first and laid after, in an order (below): a side way goes under the way it joins
    const WAYS = {},
      W = (k, line, ...rest) => (WAYS[k] = [line, ...rest]);
    // where a way leaves a bridge or the jetty it is as wide as the planks and narrows softly to its own width (Oscar: "the
    // bridge is wider than the start of the path. thats also kinda weird")
    for (const N of NOTCHES) {
      const side = [];
      for (let k = 0; k <= 8; k++) {
        const f = k / 8,
          e = f * f * (3 - 2 * f);
        side.push([N.tIn - 0.06 - f * 1.3, N.half - 0.03 + (N.path / 2 - (N.half - 0.03)) * e]);
      }
      N.flare = [...side.map(([t, h]) => N.at(t, h)), ...side.reverse().map(([t, h]) => N.at(t, -h))];
      N.into = N.at(N.tIn - 1.3, 0); // (where the way goes on from the flare)
      N.on = N.at(N.tIn - 2.2, 0); // (and on straight along the planks' line, before it bends)
    }
    const [fromNorth, fromEast, fromJetty] = NOTCHES;
    W(
      'home',
      [
        [HX, HZ + 1.5],
        [HX - 0.3, HZ + 2.7],
        [-8.6, -10.3],
        [-6.25, -10.2],
        [-4.7, -9.8],
        [STAIR_X - 0.05, -8.7],
        [STAIR_X, STAIR_TOP - 0.2]
      ],
      0.75,
      62
    ); // from her door along the garden, round the bend, to the top of the stair
    W(
      'lane',
      [
        [STAIR_X, STAIR_FOOT + 0.1],
        [-3.8, -3.0],
        [-3.1, -1.9],
        [-2.0, -0.9]
      ],
      0.8,
      63
    ); // from the stair's foot, curling left of the window lady's house, into the square
    W(
      'south',
      [
        [0.2, 2.6],
        [-0.6, 4.2],
        [-1.5, 5.8],
        [-1.9, 6.95],
        [-1.9, 8.95],
        [-1.9, 11.0],
        [-1.9, 13.2],
        [-1.9, 13.2 + GS],
        [-1.85, 18.2],
        [-1.5, 19.8],
        [-0.6, 20.45],
        [1.2, 20.55],
        [3.9, 20.3]
      ],
      0.85,
      64
    ); // south, over the brook's first footbridge and through the gardens' hedge, past the flower bed to the shed
    W(
      'flowers',
      [
        [-1.4, 20.0],
        [-2.3, 21.0],
        [-3.9, 21.65],
        [-5.8, 21.6],
        [-7.5, 21.05],
        [-9.0, 20.1]
      ],
      0.7,
      71
    ); // west, along the front of the big flowers, to the greenhouse's door
    W('quay', [[4.6, 3.6], [5.3, 5.0], [7.4, 6.0], [9.3, 7.2], fromJetty.on, fromJetty.into], 0.7, 70); // from the square, the lane to the jetty
    W('east', [[4.2, 1.2], [6.4, 2.4], [8.8, 3.5], [11.0, 3.95], fromEast.on, fromEast.into, fromEast.end], 0.9, 65); // east, below grandma's house, to the meadow's bridge
    W(
      'west',
      [
        [-4.4, 1.2],
        [-7.6, 1.75],
        [-10.6, 0.6],
        [-12.0, -0.3],
        [-13.0, -0.8],
        [-14.2, -1.25],
        [-16.0, -1.6],
        [-18.4, -0.8]
      ],
      0.8,
      66
    ); // west, in front of the shop, through the rose arch in the park's hedge, to where the park's two ways part
    W(
      'play',
      [
        [-18.4, -0.8],
        [-19.3, -1.7],
        [-20.4, -3.6],
        [-21.2, -5.6]
      ],
      0.8,
      71
    ); // up to the right: the playground's sand
    W(
      'pond',
      [
        [-18.4, -0.8],
        [-20.4, -0.7],
        [-22.2, 0.3],
        [-23.4, 1.6],
        [-23.8, 3.2],
        [-25.0, 4.3],
        [-26.2, 4.6]
      ],
      0.75,
      72
    ); // down to the left: along the pond's north and west bank, round the pine spur, to the purple hut's shelf
    // off the bridge in one bow over the islet's lawn, to the hut's door: five moons, each lit by her feet (fortuneisle.js)
    const MOONS = [
      [-35.6, 4.75],
      [-36.3, 5.3],
      [-37.08, 5.72],
      [-37.9, 5.9],
      [-38.5, 5.36]
    ];
    for (const [x, z] of MOONS) laid.push(blob(x, z, 0.4, 0.4, 1, 8, 0));
    W(
      'north',
      [fromNorth.end, fromNorth.into, fromNorth.on, [10.3, -6.6], [10.6, -4.4], [10.5, -1.8], [10.6, 0.6], [10.9, 3.0]],
      0.85,
      67
    ); // from the forest's bridge, behind grandma's house, down to the east lane
    // How the ways join (Oscar, of the forest: "the connections for other paths also feel weird. like just things added on
    // top of each other instead of truly being connected"): a side way's end runs on to the middle of the way it joins and is
    // laid first, so that way's cobbles go on over it and no blunt end lies across them; the landings' wide starts are laid
    // before everything, the way running over them up to the planks; and the square comes last, over every way's end
    const joinTo = (k, end, into) => {
      const line = WAYS[k][0],
        i = end ? line.length - 1 : 0,
        [px, pz] = line[i];
      let best = null;
      for (const q of spline(WAYS[into][0]))
        if (!best || Math.hypot(q.x - px, q.z - pz) < Math.hypot(best.x - px, best.z - pz)) best = q;
      // (a point just off the middle is moved onto it; one further away gets the middle as one more point)
      if (Math.hypot(best.x - px, best.z - pz) < 0.8) line[i] = [best.x, best.z];
      else if (end) line.push([best.x, best.z]);
      else line.unshift([best.x, best.z]);
    };
    joinTo('north', true, 'east');
    // The ways are flat stepping stones in the grass, flush with it (trailmock.js stones), and only four: north to the
    // forest's bridge, east to the meadow's, south to the farm and west to the playground and the pond. Oscar, 2026-12-02,
    // choosing from the forest's mock-ups: "i do like ... the flat stones. maybe we can use ... the stones for teh starting
    // island. but overall i think we can also use less paths there". Her terrace, the stairs, the shop, the zipline's mat,
    // the pen and the jetty are found across the grass. (Each way's outline still goes into `laid`: no tree or flower
    // stands on it.) The square round the fountain stays cobbled: a village square, not a way.
    const stoneY = (x, z) => (inPoly(HIGH, x, z) ? H_HIGH : (riseAt(x, z) ?? H_GRASS));
    // (the north and east ways run on up to their planks themselves, so their landings need no stones of their own)
    laid.push(fromNorth.flare, fromEast.flare, fromJetty.flare);
    for (const k of Object.keys(WAYS)) {
      const [line, w, seed] = WAYS[k];
      laid.push(ribbon(line, w, seed));
      mockTrail('stones', root, line, w, seed, stoneY);
    }
    // the square: not a round in front of a row, but cut to the doors that stand round it (it narrows at each lane)
    const SQUARE = shoreThrough(
      [
        // (its west end is broad and runs in under the clothes shop's whole front, door and window. Oscar, 2026-12-23:
        // the stones "dont connect to the outfit shop", and the point they ended in looked weird from high up)
        [-8.75, 1.0],
        [-8.3, -0.35],
        [-6.7, -1.2],
        [-5.2, -1.8],
        [-3.9, -2.1],
        [-2.3, -3.0],
        [-0.3, -3.6],
        [1.6, -4.0],
        [3.6, -3.9],
        [5.2, -2.9],
        [6.3, -1.4],
        [7.2, 0.6],
        [7.0, 2.6],
        [5.2, 3.9],
        [2.6, 4.5],
        [-0.4, 4.6],
        [-3.4, 4.2],
        [-6.0, 3.4],
        [-7.9, 2.4]
      ],
      61,
      6,
      0.06
    );
    cobbledRound(root, lay, SQ[0], SQ[1], 10.4, 10.4, 61, 1.25, undefined, SQUARE);
    // the lanes as a map, for finding a far way (paper.js wayTo; a tap from the park on the square goes through the arch,
    // one across the brook goes over a footbridge): each lane's line, its ends joined to the nearest point of another
    // lane, and a ring round the fountain that the square's lanes all join
    {
      const nodes = [],
        edges = [],
        ids = {};
      // (and the brook's two banks, which no lane follows: a tap across the water finds a point on its own side from
      // which the way to a footbridge is known, and does not walk up and down before the water)
      const BANKS = {
        lip: [
          [-15.0, 3.6],
          [-16.4, 1.6]
        ],
        bankN: [
          [-12.4, 4.6],
          [-9.4, 5.4],
          [-5.6, 6.1],
          [-1.9, 6.6],
          [1.6, 6.6],
          [4.6, 7.3]
        ],
        // (the pond's south lawn, which no lane crosses: joined at its west end to the lane round the pond)
        // (the long footbridge to the fortune teller's islet, and on to her door)
        isle: [
          [-26.6, 4.6],
          [-29.4, 4.6],
          [-32.2, 4.6],
          [-35.2, 4.6],
          [-37.0, 5.6]
        ],
        bankS: [
          [-14.2, 7.0],
          [-16.6, 7.7],
          [-19.4, 7.7],
          [-21.9, 6.5],
          [-23.4, 4.4]
        ]
      };
      const lines = [...Object.entries(WAYS).map(([k, [line]]) => [k, line]), ...Object.entries(BANKS)];
      for (const [k, line] of lines) {
        ids[k] = line.map(p => nodes.push(p) - 1);
        for (let i = 1; i < ids[k].length; i++) edges.push([ids[k][i - 1], ids[k][i]]);
      }
      const ring = [
        [SQ[0] - 3.0, SQ[1] + 0.4],
        [SQ[0] - 0.4, SQ[1] + 2.6],
        [SQ[0] + 3.0, SQ[1] + 1.2],
        [SQ[0] + 1.2, SQ[1] - 2.4],
        [SQ[0] - 2.2, SQ[1] - 1.6]
      ].map(p => nodes.push(p) - 1);
      ring.forEach((i, n) => edges.push([i, ring[(n + 1) % ring.length]]));
      const far = (a, b) => Math.hypot(nodes[a][0] - nodes[b][0], nodes[a][1] - nodes[b][1]);
      // (never joined across the brook: that is no way)
      const dryLine = (a, b) => {
        for (let t = 0; t <= 1.001; t += 0.05)
          if (
            inPoly(
              brookPts,
              nodes[a][0] + (nodes[b][0] - nodes[a][0]) * t,
              nodes[a][1] + (nodes[b][1] - nodes[a][1]) * t
            )
          )
            return false;
        return true;
      };
      for (const k of Object.keys(ids))
        // (a lane joins at its two ends; a bank at every point of it, to whatever lane passes near)
        // (the south bank west of the garden bridge only at its bridge end: joined to the pond's lane as well, the way
        // round the pond pulled her west and the bridge pulled her east, and she walked up and down between them)
        for (const end of k === 'bankS'
          ? [ids[k][ids[k].length - 1]]
          : BANKS[k]
            ? ids[k]
            : [ids[k][0], ids[k][ids[k].length - 1]]) {
          let best = -1;
          for (let j = 0; j < nodes.length; j++)
            if (!ids[k].includes(j) && dryLine(end, j) && (best < 0 || far(end, j) < far(end, best))) best = j;
          if (best >= 0 && far(end, best) < (BANKS[k] ? 4.6 : 3.2)) edges.push([end, best]);
        }
      S.routes(nodes, edges);
    }
    // the playground's sand, on the park's grown west shoulder: about 14 by 8 steps of it
    const PLAY = [-25.6, -8.6],
      // (how the whole playground looks from its entrance, for the shots below)
      PLAYVIEW = { ax: PLAY[0], az: PLAY[1] + 0.4, fx: 0.2, fz: 0.4, span: 15.5, rise: 0.37, yaw: 0.12 };
    lay(blob(PLAY[0], PLAY[1], 6.7, 3.8, 68, 48, 0.05), sandP);
    // (and a lobe of it out to the west, under the whole seesaw: Oscar, 2026-12-21, "seesaw not fully in the sand")
    lay(blob(PLAY[0] - 5.4, PLAY[1] + 0.5, 2.9, 2.3, 69, 36, 0.05), sandP);
    // footprints in the playground's sand, as on the beach (walkfx.js): just over the sand's own card
    const PLAYSAND = [
      blob(PLAY[0], PLAY[1], 6.7, 3.8, 68, 48, 0.05),
      blob(PLAY[0] - 5.4, PLAY[1] + 0.5, 2.9, 2.3, 69, 36, 0.05)
    ];
    // and all along the beach, where the sand lies open
    const beachSteps = prints(S, {
      on: (x, z) => inPoly(SAND, x, z) && Math.abs((S.heightAt(...S.at([x, z])) ?? 99) - H_SAND) < 0.03,
      col: '#c4a168',
      ground: '#f1ddb0',
      // (over the two sheets of dry sand that lie on the damp one: shoredress.js)
      lift: 0.012,
      ball: true,
      life: 40
    });
    const playSteps = prints(S, {
      on: (x, z) => PLAYSAND.some(o => inPoly(o, x, z)),
      col: '#c39f62',
      ground: '#ecd3a0',
      lift: 0.015 + layer * 0.003 + 0.002,
      ball: true,
      life: 40
    });

    /* ---------------- her house, on the terrace ---------------- */
    const HOUSE = cottage(S, HX, H_HIGH, HZ, 'voordeur', {
      wall: HOUSE_WALLS[4],
      boxes: false,
      onTap: () => (post && post.tapHouse('home')) || HOUSE.toggle()
    }); // the real one (props.js); its front door is a cut to the room inside (set-huis.js)
    dressHome(HOUSE); // the scalloped edge of the roof and each sister's own window (housedress.js)
    const parcel = S.figure('kerstpak-cadeau', { ...CARDS5.cadeau, size: 0.95 });
    const target = S.at([HOUSE.x + 1.15, HOUSE.z + HOUSE.d / 2 + 1.9]);
    parcel.g.visible = false;
    let fall = null;
    S.shared.santaDelivery = {
      target,
      drop(x, y, z) {
        fall = { x, y, z, t: 0 };
        parcel.g.visible = true;
        delivery(0);
      }
    };
    parcel.onTap = () => {
      if (!parcel.g.visible || fall || S.playing()) return;
      S.walkThen(
        parcel.x,
        parcel.z,
        () => {
          if (S.gear.santaQuest !== 'delivered') return;
          S.gear.santaQuest = 'opened';
          parcel.g.visible = false;
          S.closet.buy('kerstpak');
          S.sfx.chime();
          S.save();
        },
        1.4
      );
    };
    function delivery(dt) {
      if (!fall && S.gear.santaQuest !== 'delivered') return;
      const [x, z] = target;
      const floor = S.heightAt(x, z) ?? H_HIGH;
      parcel.g.visible = true;
      if (!fall) {
        parcel.x = x;
        parcel.z = z;
        parcel.floatY = parcel.y = floor;
        return;
      }
      fall.t += dt;
      const u = Math.min(1, fall.t / 1.05);
      parcel.x = fall.x + (x - fall.x) * u;
      parcel.z = fall.z + (z - fall.z) * u;
      parcel.floatY = parcel.y = fall.y + (floor - fall.y) * u * u;
      if (u === 1) {
        fall = null;
        S.gear.santaQuest = 'delivered';
        S.sfx.chime();
        S.confetti(x, floor + 0.4, z, ['#ffcc42', '#ff4058', '#fff'], 14, S.starGeo, 2);
        S.save();
      }
    }
    // a flower garden beside the house (Oscar's idea, 2026-11-26): one bed of paper flowers, east of her door. (The one
    // west of it went: it stood behind the washing line and at the land's edge, and "maybe we dont need that patch of
    // flowers at all", Oscar, 2026-12-21)
    const bunch = bouquet(S); // the flowers she has picked, from the beds or from the grass
    // the beds' paper flowers are one field of cards (one draw)
    const bedFlowers = cardField(S, { ...BLOOMS, pot: POT }, bunch);
    const beds = [flowerBed(S, HX + 2.9, H_HIGH, HZ + 0.15, 321, bunch, 2.4, 1.7, ['#bba6ea', '#f4a6c4'], bedFlowers)];
    // toy windmills (his idea too): one at the outer corner of each flower bed, one by the unicorns' gate, the playground, the pond. A tap, or running past, spins them
    const mills = [
      // (on the open lawn between the tulips and the daisies, where it shows: in front of the house it was "hard to see", Oscar, 2026-12-21)
      pinwheel(S, -8.8, H_HIGH, -8.0),
      pinwheel(S, PLAY[0] + 6.4, H_GRASS, PLAY[1] + 3.6, '#e98f8f', '#f6efe2'), // (where the way comes up to the playground's sand)
      pinwheel(S, pcx - 3.4, H_GRASS, pcz + 3.4, '#9ed9cf', '#f4a6c4')
    ];
    // the flower pots by the front door: paper cards in the beds' field (the grey stand-in for a watering can is gone: the
    // real can is the farm's)
    // (two by the step are enough, not a row: Oscar's plan, "break up the line of identical flowerpots")
    [
      [-0.72, 1.45],
      [0.8, 1.62]
    ].forEach(([dx, dz], i) => {
      const [x, z] = [HX + dx, HZ + dz];
      bedFlowers.add('pot', x, H_HIGH, z, { v: i * 2, flip: i === 1 });
      S.solid({ x, z, r: 0.1 });
    });
    bedFlowers.build();

    /* ---------------- the square: fountain, stall, benches, lanterns ---------------- */
    const theFountain = fountain(S, SQ[0], H_GRASS + 0.015, SQ[1]);
    // the neighbours' houses: a row against the foot of the hill, the stairs up to her house between them, their gables to
    // the square (village.js). West of the stairs the accordion man's, the clothes shop, the window lady's; east of them
    // grandma's and the post office (Oscar, 2026-12-20: "add the new people")
    const HOUSES = {
      raam: townhouse(S, -0.95, H_GRASS, -4.35, {
        w: 2.2,
        h: 2.3,
        gable: 'step',
        wall: HOUSE_WALLS[1],
        roof: '#b85c48',
        door: '#9B7FD0',
        shutter: '#8fb8b0',
        // (hers: she looks out of it)
        opens: [2],
        seed: 2,
        yaw: 0.14
      }),
      // (the high gable, furthest back; the post office's roof a step lower beside it)
      muzikant: townhouse(S, 2.55, H_GRASS, -5.55, {
        w: 2.3,
        h: 2.45,
        gable: 'bell',
        wall: HOUSE_WALLS[0],
        roof: '#7a8f9a',
        door: '#c0504d',
        shutter: '#e8d9a8',
        seed: 1,
        yaw: -0.105
      }),
      post: townhouse(S, 5.95, H_GRASS, -4.2, {
        w: 2.6,
        h: 2.05,
        gable: 'step',
        wall: '#f5e6b0',
        roof: '#9a4a3a',
        door: '#d9706c',
        shutter: '#5f86b0',
        seed: 4,
        yaw: -0.33
      }),
      // (the short east wing, turned in towards the fountain; the east lane leaves below it)
      oma: townhouse(S, 8.15, H_GRASS, -0.95, {
        w: 2.4,
        h: 2.0,
        gable: 'point',
        wall: HOUSE_WALLS[2],
        roof: '#c27a5a',
        door: '#e2b04a',
        shutter: '#7fa6c9',
        seed: 3,
        yaw: -0.56
      })
    };
    // (cobbles fan out to each doorstep)
    for (const [k, hh] of Object.entries(HOUSES)) {
      const [ax, az] = hh.loc(hh.doorX, hh.d / 2 + 0.5);
      lay(blob(ax, az, 0.95, 0.75, 610 + k.length, 18, 0.06), ground('cobble'));
    }
    // (well clear of her door: who brings her a letter stands at the door, not in front of her)
    // (under her window, left of the door, turned with her house: Oscar, 2026-12-21, "put the bench at an angle too s.t.
    // it can be positioned in front of the window of the house more nicely")
    // (2026-12-21, Oscar: not in front of her window but right of her house, on a bench in front of her flower patch)
    // (straight to us, to the right of her door, not turned with her house: Oscar, 2026-12-22, it stood partly in the
    // flowers and he was not sure about the angle)
    const OMA_YAW = 0,
      // (2026-12-23, Oscar: a little south, just above the stone path, clear of the flowers by her house)
      OMA_BENCH = [9.45, 2.15];
    // two benches looking at the pond, one at the square
    const benches = [
      [PLAY[0] - 3.9, PLAY[1] - 2.7], // (a father sits on this one, folk.js)
      [PLAY[0] + 4.4, PLAY[1] - 4.1], // (at the sand's back margins: the middle and the front stay free for running)
      OMA_BENCH // grandma's, east of her house with her flowers behind it
    ].map(([x, z], i) => bench(S, x, H_GRASS, z, i === 2 ? -0.33 : 0, i === 2 ? OMA_YAW : 0)); // (on grandma's she sits on the free left half: in the middle, grandma's card stood in front of hers)
    // lanterns, each beside a path: a tap lights one, a tap puts it out (Oscar: "let me turn them on")
    const lamps = [
      [-9.3, 0.35], // the square's west end, at the shop's corner (clear of its window and door)
      [-0.7, 5.6], // by the lane south, towards the brook, on its bank
      [11.5, -3.6], // by the lane from the forest's bridge
      [-11.9, 0.9], // beside the rose arch
      [11.9, 2.6], // by the lane to the meadow's bridge
      [3.5, 6.5], // on the brook's bank, between the two footbridges
      // (on the lawn beside the lane, east of the fisherman: at -19.3, 1.1 it stood in the pond's rim, Oscar, 2026-12-21; and by the fork it took the taps of who walks to the pond)
      [-15.3, -0.35] // where the park's two ways part, by the pond
    ].map(([x, z], n) => lantern(S, x, inPoly(HIGH, x, z) ? H_HIGH : H_GRASS, z, n));

    // pigeons on the square, pecking between the cobbles on its open south and east side (Oscar, 2026-12-19: "de duif op het
    // plein, ja, absoluut doen. In het echt vinden de kinderen dit ook leuk"): walk at them and they clatter up and come
    // down a few steps on, so she can chase them round the fountain (walkfx.js)
    // the old man who feeds them stands west of the fountain, between the shop and the lady's house, clear of the lane that
    // comes down from her home (pigeonman.js; Oscar, 2026-12-23: the square was empty there). Two of them keep near him
    const MAN = [-3.5, 0.6];
    const pigeons = flock(
      S,
      'duif',
      [
        [SQ[0] + 1.6, SQ[1] + 1.0],
        [SQ[0] + 2.4, SQ[1] + 0.2],
        [SQ[0] + 0.8, SQ[1] + 1.8],
        [MAN[0] + 1.5, MAN[1] + 0.9],
        [MAN[0] - 0.7, MAN[1] + 1.0]
      ],
      (x, z) =>
        (((x - SQ[0]) / 4.6) ** 2 + ((z - SQ[1]) / 3.4) ** 2 < 1 || Math.hypot(x - MAN[0], z - MAN[1]) < 2.0) &&
        Math.hypot(x - SQ[0], z - SQ[1]) > 1.15 &&
        z > SQ[1] - 2.2,
      { fly: true, shy: 1.3, post: MAN }
    );
    const feeder = pigeonMan(S, MAN[0], MAN[1], pigeons);
    // and now and then the fountain lets go of a few soap bubbles, which drift over the square at her height and pop when
    // she walks into them (Oscar: "de zeepbellen bij de fontein vind ik ook een leuk idee")
    const fountainBubbles = bubbles(S, SQ[0], 1.15, SQ[1]);

    /* ---------------- the playground: the swing and the slide (toys.js), and a ball ---------------- */
    // side by side, west to east: the seesaw, the swing (a little further back), the slide. One behind another, each was
    // half hidden from the front (the seesaw ran across her feet on the swing, its end across the swing's legs: 2026-12-01)
    // the swing back left with its whole flight clear, the slide back right running out onto empty sand, the seesaw on the
    // left flank; the middle and the front are free (docs/islands/dorp-v3-plan.md)
    // (2026-12-21, Oscar: "the placement of the things in the playground looks weird": they stood far apart round a big
    // empty sand. Now close together in one row across a smaller sand, the children playing in front of them)
    // (and later that day: "the slide ends right at a point where the ground is heightened. the seesaw and swing are also
    // stupid close together. you can make it bigger": a wider sand, four steps between the toys, and the slide's end a
    // good three steps of open sand short of the hill)
    const SS = [PLAY[0] - 5.3, PLAY[1] + 0.4],
      SW = [PLAY[0] - 1.9, PLAY[1] - 1.8],
      SL = [PLAY[0] + 1.5, PLAY[1] - 0.9];
    // (the swing's two jokes, swingjokes.js: her shape in the sand after a big jump, and the shoe that flies off. The father is there later on)
    const PLAY_TOP = H_GRASS + 0.015 + layer * 0.003 + 0.004,
      inSand = (x, z) => {
        const [a, b] = S.at([0, 0]);
        return PLAYSAND.some(q => inPoly(q, x - a, z - b));
      },
      world = ([x, z]) => S.at([x, z]),
      // (the big bouncy ball: in the open front of the sand between the girl's heap and the boy, where nothing lands)
      theHop = hopball(S, {
        home: world([PLAY[0] - 0.3, PLAY[1] + 3.0]),
        lands: (x, z, hard) => [playSteps, beachSteps].forEach(q => q.ball(x, z, hard))
      }),
      theShape = sandShape(S, { y: PLAY_TOP, sandy: inSand, lands: (x, z) => theHop.aside(x, z) }),
      theFather = { shoe: on => folk.vader.shoe(on), top: () => folk.vader.top(), get f() { return folk.vader.f; } },
      spotAt = (x, z) => (([a, b]) => ({ x: a, z: b }))(world([PLAY[0] + x, PLAY[1] + z])),
      theShoe = flyingShoe(S, {
        y: PLAY_TOP,
        lands: (x, z) => theHop.aside(x, z, 0.7),
        at: world(SW),
        father: theFather,
        spots: {
          1: [
            { slide: { x0: world(SL)[0] + 1.05, y0: H_GRASS + 1.28, x1: world(SL)[0] + 3.3, y1: H_GRASS + 0.26, z: world(SL)[1] } },
            spotAt(0.3, 1.9)
          ],
          '-1': [{ father: true }, spotAt(-3.5, 1.7)]
        }
      });
    const theSwing = swing(S, SW[0], H_GRASS + 0.015, SW[1], {
        shape: theShape,
        shoe: theShoe,
        // (where her shape lies in the open: to the east on this side of the slide, not behind the boy and his bucket; to the west between the
        // swing and the seesaw or, thrown hard, over the seesaw and this side of it, not behind its plank)
        lands: x => {
          const [ax, az] = world(SW),
            [lx, lz] = world(SL),
            [sx, sz] = world(SS);
          if (x < ax) return [[ax - 1.6, az + 0.9], [sx - 0.9, sz + 1.7]].sort((a, b) => Math.abs(a[0] - x) - Math.abs(b[0] - x));
          if (x < lx - 0.9) return [[x, az + 0.8], [x, az]];
          const west = lx - 0.4,
            east = lx + 3.2;
          return [[x <= west || x >= east ? x : x - west < east - x ? west : east, lz + 1.15]];
        }
      }),
      theSlide = slide(S, SL[0], H_GRASS + 0.015, SL[1], { ball: () => theHop.take() }),
      theSeesaw = seesaw(S, SS[0], H_GRASS + 0.015, SS[1], { ball: () => theHop.take() }); // (at the front of the sand, left of the slide's ladder: both ends on the sand)
    // the ball, and the dog who lives in the kennel east of grandma's house and fetches it (dog.js). The ball waits at the front of the sand,
    // between the swing and the slide's ladder, in the open (Oscar, 2026-12-07: behind the slide it was too hard to see)
    const theBall = ball(S, PLAY[0] + 3.6, H_GRASS + 0.015, PLAY[1] + 2.2),
      theDog = dog(S, 11.5, 1.0, theBall); // beside its kennel (seek.js, paper.js HIDES), clear of the door (Oscar, 2026-12-23)
    // two village children in the open front of the sand: one pats a mound, the other rolls the ball back (sandkids.js)
    const theKids = sandKids(S, {
      mound: [PLAY[0] - 1.6, PLAY[1] + 1.7],
      stand: [PLAY[0] + 2.4, PLAY[1] + 1.5],
      slide: SL,
      y: H_GRASS + 0.02,
      ball: theBall,
      dog: theDog,
      sand: sandP
    });
    // who else lives here (critters.js): the hen and her chicks by the carrot patch, the pig in its mud, two ducks on the pond
    const pondSpots = [
      [pcx - 0.8, pcz - 0.35],
      [pcx + 0.85, pcz + 0.5],
      [pcx + 0.05, pcz - 0.85],
      [pcx - 0.55, pcz + 0.75]
    ];
    /* ---------------- the market garden, in the south (docs/islands/dorp-market-garden-plan.md) ----------------
       Oscar, 2026-12-22, of the flower garden with the well and the rows: "it feels like some low effort filler shit which
       is not nice for something so close to the start of the game". Now a place the flower lady keeps. North
       of the hedge the orchard, its apples and the brook's pool. South of it, through the one opening on the lane: to the
       east the bed of flowers to pick, her shed beside it and she herself in front; to the west the heaps of earth for the
       big flowers, and past them the greenhouse, where those are made. (Oscar, 2026-12-23: "the glass building should go
       much more west ... next to it we have the spots for the larger flowers ... where the glass building was we can have
       flower bed") */
    const SHED = [4.15, 18.75];
    const theShed = shed(S, SHED[0], H_GRASS, SHED[1], HOUSE_WALLS[3]);
    // the flower lady, who makes bouquets (flowerlady.js)
    const theLady = flowerLady(S, {
      at: LADY,
      y: H_GRASS,
      bunch,
      houses: HOUSES,
      // (a letter in her hands goes first)
      mail: k => !!(post && post.tapHouse(k)),
      caller: () => post && post.f,
      skip: { raam: [1], oma: [1] }, // (the nest's window, and the one upstairs where the cat used to sit)
      thanks: k => k === 'raam' && win.lookOut('raam', 1, 3)
    });
    // the orchard's fruit (loosefruit.js); its crates and what is thrown in the brook come with the brook, below
    const theFruit = looseFruit(S, -10, 11, H_GRASS);
    let theMower = null;
    const WAY_PTS = Object.values(WAYS).flatMap(([line]) => line);
    const live = {
      eend1: hatDuck(S, 'eend1', pondSpots, {
        fisher: {
          free: () => folk.visser.free(),
          lineEnd: () => folk.visser.lineEnd(),
          duck: on => folk.visser.duck(on)
        },
        centre: [pcx, pcz],
        rowing: () => live.eend2.rowing(),
        others: () => live.eend2.where(),
        away: () => secret.state().diving
      }),
      // (the mother, and her four behind the reeds at the pond's far edge)
      eend2: brood(S, 'eend2', {
        spots: [pondSpots[1], pondSpots[2], pondSpots[3], pondSpots[0]],
        reeds: [pcx - 0.9, pcz - 2.25],
        lap: [
          [pcx - 0.8, pcz - 1.3],
          [pcx - 1.5, pcz - 0.3],
          [pcx - 0.9, pcz + 1.0],
          [pcx + 0.5, pcz + 1.3],
          [pcx + 1.6, pcz + 0.6],
          [pcx + 1.2, pcz - 0.7],
          [pcx - 0.1, pcz - 1.3]
        ],
        centre: [pcx, pcz],
        others: () => live.eend1.where(),
        away: () => secret.state().diving
      })
    };
    // the pond's secret: with the snorkel, a jump from the west bank into the ring, and up she comes with something
    // funny (pondsecret.js)
    const ringX = pcx + 0.1;
    // (where she jumps from: the west bank, level with the ring)
    const ringZ = pcz + 0.05;
    let bankX = pcx;
    POND.forEach(([x, z], i) => {
      const [u, v] = POND[(i + 1) % POND.length];
      if (z > ringZ !== v > ringZ) bankX = Math.min(bankX, x + ((u - x) * (ringZ - z)) / (v - z));
    });
    // (a tortoise on the islet's lawn: a tap and it tucks in, comes out the wrong way round, tortoise.js, then plods to its next spot; Oscar, 2026-12-22: another
    // animal here. The spots stay south of the door's front)
    const SPOTS = [
      [HUT[0] - 1.5, HUT[1] + 2.3],
      [HUT[0] + 0.3, HUT[1] + 3.3],
      [HUT[0] + 2.0, HUT[1] + 2.8]
    ];
    live.schildpad = tortoise(S, ...SPOTS[0], SPOTS);
    const secret = pondSecret(S, [ringX, ringZ], H_GRASS, [bankX - 0.4, ringZ], [live.eend1.f, live.eend2.f]);

    const flies = {
      vlinder1: butterfly(S, HX - 3.5, HZ + 0.3, 'v1'),
      vlinder2: butterfly(S, HX + 2.9, HZ + 0.2, 'v2', '#9ed9cf', '#f6efe2'),
      vlinder3: butterfly(S, F[0] - 2.4, F[1] + 1.6, 'v3', '#f2c65c', '#e98f8f'),
      vlinder4: butterfly(S, BED[0] - 1.6, BED[1] - 1.2, 'v4', '#bba6ea', '#f6efe2'),
      vlinder5: butterfly(S, PICK[0] + 0.6, PICK[1] + 0.5, 'v5', '#f2c65c', '#f4a6c4')
    };
    hedge(
      S,
      [
        [-13.2, 15.55],
        [-10.4, 15.2],
        [-6.5, 15.05],
        [-2.95, 15.1]
      ],
      H_GRASS,
      [],
      41,
      0.5
    );
    hedge(
      S,
      [
        [-0.85, 15.1],
        [2.4, 15.05],
        [5.6, 15.4]
      ],
      H_GRASS,
      [],
      43,
      0.5
    );
    // the bed of flowers to pick, where the greenhouse stood: three rows, each a kind, the tallest at the back
    const garden = cardField(S, BLOOMS, bunch);
    {
      const R = rng(913);
      lay(blob(PICK[0], PICK[1], 2.05, 1.32, 880, 44, 0.03), paper('#9c7553'));
      for (const [dz, wide, n, kind] of [
        [-0.72, 1.3, 6, 'sun'],
        [0.02, 1.6, 8, 'spike'],
        [0.6, 1.2, 7, 'rose']
      ])
        for (let i = 0; i < n; i++)
          garden.add(
            kind,
            PICK[0] + ((i / (n - 1)) * 2 - 1) * wide + (R() - 0.5) * 0.12,
            H_GRASS + 0.02,
            PICK[1] + dz + (i % 2 ? -0.08 : 0.08) + (R() - 0.5) * 0.06,
            { scale: 0.95 + R() * 0.15 }
          );
    }
    garden.build();
    // the heaps of earth to plant in, three loose rows beside the greenhouse. A few odd flowers of hers stand there from
    // the start. (A saved game knows a heap by its number in this list: move them, but keep their order and never fewer)
    const thePlots = flowerGarden(
      S,
      [
        [-6.45, 16.95],
        [-4.95, 16.75],
        [-3.35, 17.0],
        [-2.75, 18.65],
        [-5.75, 18.55],
        [-4.2, 18.4],
        [-3.4, 20.2],
        [-6.5, 20.15],
        [-4.95, 20.35]
      ],
      {
        y: H_GRASS,
        bunch,
        taken: 1, // (the birdwatcher, who pretends to be a flower: paper.js `WATCH`)
        first: {
          0: 'eigen|7.6.0.100|1.3.0.100|3',
          2: 'eigen|0.1.0.110|5.7.10.110|1.3.0.90|0',
          5: 'eigen|3.4.0.110|0',
          7: 'eigen|1.2.0.115|2.0.15.100|1'
        }
      }
    );
    const theGlass = greenhouse(S, GLASS[0], GLASS[1], H_GRASS, { bunch });

    // on the hill beside her house, west of her garden (Oscar, 2026-12-20: "pen besides house sounds nice, makes it feel more personal")
    // (at the hill's back: in front, the houses of the square stood between it and the camera. 2026-12-23: a step nearer
    // and half a step longer, so that five foals can each do what they do in it, and well inside the hill's edge)
    const PEN = [-5.65, -14.5, -1.5, -11.7],
      GATE = [(PEN[0] + PEN[2]) / 2 - 0.7, (PEN[0] + PEN[2]) / 2 + 0.7];
    {
      const [x0, z0, x1, z1] = PEN,
        [g0, g1] = GATE;
      const rail = (ax, az, bx, bz) => {
        const l = Math.hypot(bx - ax, bz - az),
          r = put(box(l, 0.05, 0.04), (ax + bx) / 2, H_HIGH + 0.42, (az + bz) / 2),
          r2 = put(box(l, 0.05, 0.04), (ax + bx) / 2, H_HIGH + 0.22, (az + bz) / 2);
        r.rotation.y = r2.rotation.y = -Math.atan2(bz - az, bx - ax);
        for (let i = 0; i <= Math.round(l / 0.9); i++)
          put(
            box(0.07, 0.56, 0.07, 'dark'),
            ax + ((bx - ax) * i) / Math.round(l / 0.9),
            H_HIGH + 0.28,
            az + ((bz - az) * i) / Math.round(l / 0.9)
          );
        S.wall((ax + bx) / 2, (az + bz) / 2, Math.abs(bx - ax) / 2 + 0.12, Math.abs(bz - az) / 2 + 0.12);
      };
      // (the gate is in its south side, towards the lawn)
      rail(x0, z0, x1, z0);
      rail(x0, z1, g0, z1);
      rail(g1, z1, x1, z1);
      rail(x0, z0, x0, z1);
      rail(x1, z0, x1, z1);
    }
    // the babies of the rounds gone by live in it (pen.js)
    const thePen = pen(S, PEN, GATE, H_HIGH);

    /* ---------------- single things: the sword's stone, the zipline's pole, the bike, the mud ---------------- */
    // the brambles that shut the bridge to the meadow: watered, they bloom into roses and curl aside (props.js). The fountain fills the can as well as the well
    // (they open for the witch's potion, not for the watering can: the can is there from the start, the potion is the story's. Oscar, 2026-11-27)
    const potion = {
      holding: () => S.gear.potion,
      full: () => S.gear.potion,
      hint() {},
      pourThen(done) {
        S.sfx.swish(3);
        const h = S.hand();
        S.confetti(
          h.x + S.girl.face * 0.5,
          h.y + 0.2,
          h.z,
          ['#f4a6c4', '#f8dde4', '#bba6ea', '#f2c65c'],
          18,
          S.starGeo,
          2.4
        );
        setTimeout(done, 650);
        return true;
      }
    };
    // (Oscar, 2026-11-28: not brambles any more. The witch's growing potion went wrong: a pumpkin as big as a house sits on the
    // bridge, and her shrinking potion makes it small again: pumpkin.js, potion.js)
    const thorns = pumpkin(S, 8.3 * K + 3.6, DECK, 2.4 * K, 1.2, potion, STORY.drankje, 0);
    // the drawbridge to the forest, its winch on the lawn left of the landing and its keeper between the two
    const gate = drawbridge(S, {
      x: 6 * K,
      hinge: HINGE,
      len: LEAF_LEN,
      y: DECK,
      ground: H_GRASS,
      wood: GREY.thing,
      dark: GREY.dark,
      winch: [7.9, -9.7],
      keeper: [8.95, -9.55]
    });
    // the clothes shop with its shopkeeper, on the green between the square and the unicorns' meadow (props.js shop); and coins lying about, here and there
    const theShop = shop(S, SHOP[0], SHOP[1], H_GRASS, SHOP_YAW);
    // its roof plump as a bonnet with a ribbon, the window dressed, a hem along the foot (housedress.js)
    dressShop(theShop);
    // the fortune-teller cat's hut: go in for a hint (fortune.js, set-kat.js). Tucked away past the duck pond in a ring of pines
    // on a grove of its own (Oscar: on the lawn it stood too much in the open, "it should be a bit more ... hidden"); from the
    // village only its star shows over the trees. Stepping stones lead there from the pond
    // (on the islet's lawn itself: its raised shelf went, Oscar, 2026-12-21: "only need one green layer")
    const theHut = hut(S, HUT[0], H_GRASS, HUT[1]);
    // its own pines, blue as evening, in one grove round its back: tall behind the hut, low on the left.
    // The south side stays clear, so the roof, the little door and she share the picture
    mossPatch(S, HUT[0] - 0.7, HUT[1] - 0.75, 3.15, 1.75, H_GRASS, paper('#5f7f86', { map: grassMap, bump: grassBump }));
    for (const [x, z, h, c] of [
      [HUT[0] - 1.5, HUT[1] - 1.9, 2.2, '#50688c'],
      [HUT[0] + 0.5, HUT[1] - 2.1, 2.7, '#5d6a9a'],
      [HUT[0] + 1.75, HUT[1] - 1.3, 2.0, '#50688c'],
      [HUT[0] - 3.2, HUT[1] - 0.5, 1.2, '#5d6a9a'],
      [HUT[0] - 2.35, HUT[1] - 0.2, 0.9, '#6c7fa6']
    ])
      S.pine(x, z, H_GRASS, h, c);
    const theIsle = fortuneIsle(S, {
      y: H_GRASS,
      stones: MOONS,
      bridge: [-28.5, -34.8],
      there: (x, z) =>
        inPoly(ISLE.GRASS, x, z) || (Math.abs(z - ISLE_BRIDGE[0][1]) < 1 && x > ISLE_BRIDGE[1][0] - 0.6),
      mist: [
        [-41.6, 8.3, 3.0],
        [-37.4, 8.9, 3.4],
        [-33.6, 7.3, 2.6],
        [-43.9, 5.0, 2.4],
        [-41.6, 0.4, 3.0],
        [-34.6, 1.0, 2.6]
      ]
    });
    for (const [cx, cz] of [
      [-16.2, -3.4], // (in the park, inside the hedge by the arch)
      [-11.9, 20.5], // (past the greenhouse, at the garden's far end)
      [5.2, 12.2 + GS], // (at the gardens' east end, under the apple tree)
      [13.8, -5.2],
      [15.0, 3.7]
    ])
      S.coinAt(cx, cz); // (the third lay in the pen's middle until the babies came to live there: now on the lawn in front of it)
    // the zipline's post: where the ride from the treehouse in the forest ends (the cable and the ride are the forest's, treehouse.js)
    // The mat lies under the cable and the post stands past it, the way she rides (the cable comes in from the treehouse, to the
    // north-east, going [-0.46, 0.89]): she lets go over the mat before the post (Oscar: "the thingy where we land on should come
    // before the pole, not after, now we sort of glitch through". The mat lay past the post, and she swung back through it)
    {
      const [mx, mz] = [12.43, -6.39],
        [zx, zz] = [mx - 0.46 * 1.2, mz + 0.89 * 1.2],
        zy = inPoly(HIGH, zx, zz) ? H_HIGH : H_GRASS;
      put(new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.0, 0.18), paper('#8d6a48')), zx, zy + 1.5, zz).castShadow = true;
      put(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.08), paper('#7a5a3e')), zx, zy + 2.85, zz).castShadow =
        true;
      // a round mat to land on, flat on the grass (it was a raised disc her feet sank into): a sheet of card
      {
        const mat = slab(circlePts(0.56, 518, 24), 0.025, 0.025, paper('#9fc4c9'), paper('#86adb3'));
        delete mat.userData.slab;
        put(mat, mx, zy, mz);
      }
      S.solid({ x: zx, z: zz, r: 0.16 });
      S.shared.zipEnd = { at: S.at([mx, mz]), top: [...S.at([zx, zz]), zy + 2.85] };
    }
    // the people of the village (folk.js): grandma knitting on the square's bench, the accordion player on the square, the
    // fisherman at the pond (the gardener asleep in his wheelbarrow moved to the meadow's farm: Oscar, 2026-12-22)
    // (at the corner of his house beside his door: at the other one the fountain stood before him)
    const [mzx, mzz] = HOUSES.muzikant.loc(1.5, HOUSES.muzikant.d / 2 + 0.5);
    const folk = {
      oma: grandma(S, OMA_BENCH[0], OMA_BENCH[1], benches[2], OMA_YAW),
      vader: father(S, PLAY[0] - 3.9, PLAY[1] - 2.7),
      // (at the corner of his own house, off the postman's way along the doorsteps)
      muzikant: player(S, mzx, mzz, theDog),
      // (on the pond's far shoulder, seen across the water from its near bank, out of the paper boat's way)
      visser: fisher(S, pcx + 2.05, pcz - 1.75, -1)
    };
    // gifts kept and worn (gifts.js): grandma tucks a flower into her hair, the pig wears a boot upside down as a hat
    const wearers = [
      keeps(S, folk.oma.f, 'oma', 'bloem', {
        at: fr => (fr === 3 ? [70, 44] : [50, 36]),
        size: 0.32,
        anchor: [0.5, 0.3],
        rot: 0.6,
        done: () => folk.oma.hello()
      }),
      // the accordion player tucks a flower into his cap's band and plays for her (Claude's idea)
      keeps(S, folk.muzikant.f, 'muzikant', 'bloem', {
        at: fr =>
          [
            [67, 64],
            [67, 64],
            [70, 64],
            [66, 40],
            [64, 53],
            [76, 64],
            [80, 66]
          ][fr],
        size: 0.3,
        anchor: [0.5, 0.85],
        rot: 0.55,
        // (while he plays that would be a tap to hurry him)
        done: f => folk.muzikant.state().mode || f.onTap()
      })
    ];
    // the park's hedge: from the hill's corner down to the brook, the lane through a white arch with roses
    // (village.js). It parts the park from the square, it does not shut it: the arch is always open
    // behind the shop, from each back corner to the foot of her shelf: nobody walks round the back of it, out of sight
    for (const sx of [-1.65, 1.65]) {
      const c = Math.cos(SHOP_YAW),
        n = Math.sin(SHOP_YAW),
        bx = SHOP[0] + sx * c - 1.0 * n,
        bz = SHOP[1] - sx * n - 1.0 * c;
      hedge(
        S,
        [
          [bx, edge(HIGH, bx, 'z') + 0.3],
          [bx, bz - 0.15]
        ],
        H_GRASS,
        [],
        40 + sx,
        0.7
      );
    }
    // the neighbours' back gardens: the same rose hedge from house to house, along the lane to the forest's bridge and
    // round behind by the beach. From the square nobody can be seen behind the houses, and there is nothing there for her.
    // Open stay the stair, the lane, and the lawn round the drawbridge's winch
    {
      const back = (k, side, dz = 0.35) => HOUSES[k].loc((side * HOUSES[k].w) / 2, -HOUSES[k].d / 2 + dz),
        round = [
          back('oma', 1, 0.1),
          [9.2, -2.6],
          [8.9, -4.4],
          [8.1, -6.4],
          [6.7, -7.9],
          [5.1, -8.9],
          [3.5, -9.9],
          [3.0, -11.3],
          [2.45, -12.5],
          [1.6, -13.45],
          [0.6, -13.9],
          [-0.2, -13.8]
        ];
      [
        [[-2.35, -7.45], back('raam', -1)],
        [back('raam', 1), back('muzikant', -1)],
        [back('muzikant', 1), back('post', -1)],
        [back('post', 1), back('oma', -1)],
        round
      ].forEach((line, i) => hedge(S, line, H_GRASS, [], 50 + i, 0.8));
      // (and nobody comes down behind it from the air)
      const inside = [
        ...round,
        [0.3, -10.8],
        [-2.2, -7.6],
        ...['raam', 'muzikant', 'post', 'oma'].flatMap(k => [back(k, -1), back(k, 1)])
      ];
      shut(S, inside);
    }
    // The park's hedge: one line from the foot of her hill down to the brook's bank, the rose arch square in it where
    // the lane goes through (Oscar, 2026-12-21: the hedges were "weirdly oriented with respect to it. and they dont
    // close of the area": two short pieces stood at an angle to the arch and ended on the open lawn)
    hedge(
      S,
      [
        [-12.62, -1.75],
        [-12.35, -3.0],
        [-12.15, -4.3],
        [-12.05, -5.45]
      ],
      H_GRASS,
      [],
      23
    );
    hedge(
      S,
      [
        [-13.38, 0.15],
        [-13.6, 1.5],
        [-13.7, 3.0],
        [-13.62, 4.3],
        [-13.5, 4.85]
      ],
      H_GRASS,
      [],
      24
    );
    arch(S, [-13.28, -0.1], [-12.72, -1.5], H_GRASS);
    // a picket fence along the front of her shelf, low west of the stair so it stays under her garden's picture, a little
    // taller east of it on the outside of the bend (it was a hedge: Oscar, 2026-12-21)
    // on round the garden's west side and behind the house, a step inside the hill's edge, so it reads as one garden
    // (Oscar, 2026-12-23: "west and northwwest would look nice"; the east side stays open, it would get too busy). It
    // ends behind the house
    picket(
      S,
      [
        [-17.3, -7.0],
        [-17.85, -8.8],
        [-17.5, -10.7],
        [-16.9, -12.6],
        [-15.6, -14.5],
        [-13.7, -15.85],
        [-11.4, -16.45],
        [-7.9, -16.5]
      ],
      H_HIGH,
      0.42,
      27
    );
    picket(
      S,
      [
        [-17.3, -7.0],
        [-14.5, -6.4],
        [-11.9, -6.2],
        [-9.0, -6.5],
        [-6.4, -7.15],
        [-5.55, -7.3]
      ],
      H_HIGH,
      0.3,
      25
    );
    picket(
      S,
      [
        [-3.2, -8.0],
        [-2.2, -8.6],
        [-0.6, -9.75]
      ],
      H_HIGH,
      0.46,
      26
    );
    // (the hedge between the playground's sand and the pond went too: the park's ridge, with its pines, is there)
    // (the kitchen gardens' hedge went on 2026-12-21: the brook's wooded bank stands between them and the square now)
    const theScarf = longScarf(S, folk.oma);

    /* ---------------- the village's own life (villagers.js): windows that answer, the window lady, the cat, the postman ---------------- */
    let post = null;
    // a tap on a house brings her there first, to the door or under the window, and then the house answers. She stands to
    // the side of what she came for, so she never hides it
    const comeTo = (k, lx, then) => {
      const hh = HOUSES[k],
        [x, z] = S.at(hh.loc(lx, hh.d / 2 + 0.8));
      if (Math.hypot(S.girl.x - x, S.girl.z - z) < 1.2) then();
      else S.walkThen(x, z, then, 0.9);
    };
    for (const [k, hh] of Object.entries(HOUSES))
      S.tap(hh.g, () => {
        if (post && post.tapHouse(k)) return;
        if (theLady.toHouse(k)) return;
        comeTo(k, hh.doorX + (hh.doorX > 0 ? -0.6 : 0.6), () => hh.openDoor(1.5, 0.45));
      });
    // a tap on the shed: with the gardener's letter in her hand she brings it; else its door swings open on his tools
    S.tap(theShed, () => {
      if (post && post.state().held !== null) post.tapHouse('shed');
      else theMower.shedTap();
    });
    let lady = null;
    const win = windows(S, HOUSES, {
      onPeek: () => lady.tap(),
      peek: { raam: { win: 2, spec: PEOPLE3.raamvrouw, arms: PEOPLE3.raamarmen, sill: RAAM_SILL } },
      onHouse: k => !!(post && post.tapHouse(k)) || theLady.toHouse(k),
      come: (k, w, then) => {
        const hh = HOUSES[k],
          lx = (w.at[0] - hh.x) * Math.cos(hh.yaw) - (w.at[2] - hh.z) * Math.sin(hh.yaw);
        comeTo(k, lx + (lx > 0 ? -0.55 : 0.55), then);
      },
      onWindow: k => {
        if (k !== 'muzikant') return false;
        // music from the accordion man's window: a few notes float out
        const w = HOUSES.muzikant.wins[1] || HOUSES.muzikant.wins[0];
        [523, 659, 784].forEach((f, i) => setTimeout(() => S.sfx.note(f), i * 170));
        S.confetti(w.at[0], w.at[1], w.at[2] + 0.3, ['#4b3d3d', '#7a5a3e', '#bba6ea'], 7, S.starGeo, 1.6, true);
        return true;
      }
    });
    lady = rugLady(S, win, [HOUSES.raam.wins[2].at[0] + 0.15, -2.45]);
    // (the cat's own window is in grandma's gable, straight above her bench; from there it goes over the roofs)
    const cat = sillCat(S, gableSill(S, HOUSES.oma), HOUSES);
    // (after her scarf: once the witch wants the button, a tap on her is for that)
    const theWool = buttonFrom(S, { oma: folk.oma, cat, pigeons, feeder });
    {
      // his round follows the bent line of doorsteps: out from each door a step, along to the next
      const D = k => HOUSES[k].doorAt,
        O = k => {
          const hh = HOUSES[k];
          return hh.loc(hh.doorX, hh.d / 2 + 1.45);
        },
        round = [[D('post')[0], D('post')[1]], O('post')];
      for (const k of ['oma', 'post', 'muzikant', 'raam']) if (k !== 'post') round.push(O(k), [...D(k), k], O(k));
      round.push(O('post'));
      const SHED_DOOR = [SHED[0] - 0.6, SHED[1] + 1.25];
      post = postman(S, {
        houses: HOUSES,
        dog: theDog,
        // the village's drawing: in her gable, over the door, dry under the eave, where whoever comes up the path sees it
        home: { x: HOUSE.x, y: H_HIGH + 1.75, z: HOUSE.z + HOUSE.d / 2 + 0.06 },
        round,
        // where each letter comes down: on open ground beside a way she walks, never up on something or in the water
        // (Oscar, 2026-12-22: "They end up in weird places"). By the lane south before the footbridge, before the rose
        // arch, on the square's open west side, on the gardens' lawn past the footbridge, at the foot of the stair to her house
        spots: [
          [-2.5, 5.3],
          [-9.5, 2.3],
          [-2.6, 1.7],
          [-3.1, 12.3],
          [-2.6, -2.9]
        ].map(([x, z]) => [x, H_GRASS, z]),
        // where a letter goes in: the door, and the spot on it
        slots: {
          muzikant: [HOUSES.muzikant.door, 0.25, 0.92, 0.035],
          raam: [HOUSES.raam.door, 0.25, 0.92, 0.035],
          oma: [HOUSES.oma.door, 0.25, 0.92, 0.035],
          shed: [theShed, 0, 0.6, 0.7],
          home: [HOUSE.door, 0.27, 0.92, 0.04]
        },
        doors: { muzikant: 0, raam: 1, oma: 2, shed: 3, home: 4 },
        doorAt: k =>
          k === 'home' ? [HOUSE.x, HOUSE.z + HOUSE.d / 2 + 0.55] : k === 'shed' ? SHED_DOOR : HOUSES[k].doorAt,
        deliver: k => {
          if (HOUSES[k]) HOUSES[k].openDoor(2.2, 0.9);
          if (k === 'shed') theShed.peek(2.6);
          if (k === 'raam') win.lookOut('raam', 1, 3);
        }
      });
    }
    /* ---------------- the brook's toys and the hidden little lives (brook.js, Claude's ideas) ---------------- */
    // a paper boat folded on the bank where the brook leaves the pond: it sails the brook under both footbridges, down
    // the little fall and out to sea
    // (its way is the brook's own course, rounded as the water is; the last of it lies out past the sand)
    // It lies folded at the pond's lip, on the north bank; it floats on the pond through the opening, drops onto the
    // brook at the sill, down the fall, along the run on the beach, and on the real sea it soaks and sinks
    const BOAT_OUT = [SURF.at[0] + SURF.u[0] * 1.2, SURF.at[1] + SURF.u[1] * 1.2];
    const BROOK_WAY = [
      ...spline(BROOK.slice(SILL.i - 1)).map(({ x, z }) => [
        x,
        // (on the pond's level up to the fall's curtain in mid-stream, then down onto the brook)
        inPoly(POND, x, z) ||
        (Math.hypot(x - SILL.at[0], z - SILL.at[1]) < 1.2 &&
          (x - SILL.at[0]) * SILL.u[0] + (z - SILL.at[1]) * SILL.u[1] < FALL_OUT / 2 + 0.05)
          ? H_GRASS + 0.03
          : BROOK_Y + 0.02,
        z
      ]),
      ...spline(BROOK_RUN)
        .slice(1)
        .map(({ x, z }) => [x, BROOK_SAND_Y + 0.02, z]),
      [BOAT_OUT[0], -0.56, BOAT_OUT[1]],
      [BOAT_OUT[0] + 0.9, -0.56, BOAT_OUT[1] + 2.4]
    ];
    const theBoat = paperBoat(S, {
      bank: [SILL.at[0] + 1.0, H_GRASS + 0.01, SILL.at[1] - 1.3],
      path: BROOK_WAY,
      under: decks
    });
    // the pool at the orchard: crates along its bank, and all of it can go in, the animals too (brookplay.js)
    // (set down by hand along the bend of the bank, each a little turned, on ground trodden the way feet go past them:
    // in one straight row they looked sterile)
    const TROD = [
        [-12.0, 10.9],
        [-10.6, 11.0],
        [-8.9, 10.35],
        [-7.3, 10.55],
        [-5.6, 10.2],
        [-4.0, 10.85],
        [-2.7, 11.3]
      ],
      trodWide = x => {
        const k = Math.min(1, Math.max(0, (x + 12.0) / 9.3));
        return 0.3 + 1.75 * Math.sqrt(Math.sin(Math.PI * k)) + 0.18 * Math.sin(x * 2.3);
      };
    root.add(slab(ribbon(TROD, trodWide, 731, 0.12), H_GRASS + 0.014, 0.012, paper('#d2ba8e'), whiteEdge));
    const CRATES = [
      { x: -8.8, z: 10.1, a: 0.15, w: 1.25, has: ['roze', 'geel', 'blauw', 'roze', 'geel', 'blauw'] },
      { x: -7.4, z: 10.55, a: -0.13, w: 1.25, has: ['steen', 'badeend', 'steen', 'strandbal'] }
    ];
    for (const q of CRATES) woodCrate(S, q.x, H_GRASS, q.z, q.w, q.a);
    const theBrook = brookPlay(S, {
        // (what is thrown in ends on the sandbank; the paper boat sails past it)
        path: [...BROOK_WAY.slice(0, -1), [10.0, -0.56, 16.7]],
        wash: { spots: washed, y: H_SAND, first: ['badeend', 'geel'] },
        wide: brookWide(),
        green: SURF.at,
        y: H_GRASS,
        pool: [-11.6, -3.6],
        crates: CRATES,
        fruit: theFruit,
        bunch,
        boat: () => {
          const q = theBoat.state();
          return q.sailing && !q.sunk ? theBoat.g.position.toArray() : null;
        },
        under: decks
      }),
      theCrates = fruitCrates(S, {
        y: H_GRASS,
        fruit: theFruit
      }),
      theKitchen = mudKitchen(S, { x: -10.65, z: 10.7, a: 0.17, y: H_GRASS, brook: theBrook }),
      theHerd = brookAnimals(S, theBrook, { raccoon: [-8.4, 12.3], hen: [-5.7, 11.9], dog: theDog, crates: theCrates });
    // which way the water runs: ripples and a leaf now and then, all the way over the sheets of the mouth and in between the waves
    const MOUTH_Y = BROOK_SAND_Y + 0.02,
      theFlow = brookFlow(S, {
        path: [
          ...BROOK_WAY.slice(0, -2),
          // (over the three sheets, then round the north side of the sandbank)
          [MX + 0.4, MOUTH_Y, MZ + 0.5],
          [MX + 0.92, MOUTH_Y, MZ + 0.43],
          [MX + 1.12, MOUTH_Y - 0.045, MZ + 0.31],
          [MX + 1.47, MOUTH_Y - 0.045, MZ + 0.08],
          [MX + 1.62, MOUTH_Y - 0.09, MZ + 0.01],
          [MX + 2.07, MOUTH_Y - 0.09, MZ - 0.22],
          [MX + 2.3, -0.58, MZ - 0.33],
          [MX + 3.4, -0.6, MZ - 0.82]
        ],
        wide: brookWide(),
        from: [SILL.at[0] + SILL.u[0] * 1.1, SILL.at[1] + SILL.u[1] * 1.1],
        brook: theBrook,
        // (an apple tree's red at the pool, the green of the hammock's right tree)
        trees: [
          [-11.2, 8.4, '#cf6a45'],
          [3.6, 8.3, '#8fa64a']
        ]
      });
    // what lies along the shore
    shoreDress(S, {
      shore: SAND0,
      cuts: [brookCut],
      mouth: MOUTH[0],
      sand: H_SAND,
      // (the skipping stones, and where things wash up, stay easy to tell from what only lies there)
      keep: [[-3.1, 27.0 + DORP_SOUTH, 1.9], ...washed.map(([x, z]) => [x, z, 0.35]), [-17.1, 13.6, 0.6]]
    });
    // her feet in the sea at the end of the stepping stones, and the fish that tickle them
    const theToes = tickleToes(S, theCove.step);
    // flat stones on the south point, to skip over the sea
    const theSkips = skipStones(S, {
      y: H_SAND,
      at: [
        [-4.1, 27.0 + DORP_SOUTH],
        [-3.45, 27.25 + DORP_SOUTH],
        [-2.7, 27.1 + DORP_SOUTH],
        [-2.05, 27.3 + DORP_SOUTH],
        [-3.0, 26.75 + DORP_SOUTH]
      ]
    });
    // reeds at the duck pond's far edge, and the ducklings behind them
    const theReeds = reeds(S, pcx - 0.9, H_GRASS, pcz - 1.95, live.eend2);
    // a nest of card on the sill of the window lady's other window, clear of her roof (on the gutter it was half inside
    // the roof: Oscar, 2026-12-21)
    const nw = HOUSES.raam.wins[1],
      theNest = nestBirds(
        S,
        nw.at[0] + HOUSES.raam.out[0] * 0.24,
        nw.at[1] - nw.h / 2 - 0.16,
        nw.at[2] + HOUSES.raam.out[1] * 0.24,
        HOUSES.raam,
        HOUSES.raam.wins[0],
        () => !!S.gear.tuin?.boxes?.raam
      );
    // a paper aeroplane on the lawn just north of the pond (it lay on the terrace by her house: Oscar, 2026-12-21, "move this
    // elsewhere ... the area with the pond"; toys.js)
    const thePlane = plane(S, -21.0, H_GRASS, 0.55);
    const flipper = dolphin(S, EAST); // leaps over her once on every crossing of the long bridge (critters2.js)
    // a tap on the fountain: a small puff of soap bubbles goes out over the
    // side of the rim the finger touched, to chase and pop (docs/islands/dorp-v3-plan.md, "Play idea")
    theFountain.tapped = side => {
      const [wx, wz] = S.at(SQ),
        d = side && Math.hypot(side[0], side[1]) > 0.15 ? side : [S.girl.x - wx, S.girl.z - wz];
      fountainBubbles.puff(d[0], d[1]);
    };
    // and one bubble let go towards the lane from home each time she comes down the stair (the ordinary ones never drift
    // that far): the first sign of the square, coming past the shop's corner
    let laneBubble = false;
    const laneStep = () => {
      const g = S.girl,
        [wx, wz] = S.at(SQ),
        x = g.x - wx + SQ[0],
        z = g.z - wz + SQ[1];
      if (z < -9) laneBubble = false;
      else if (!laneBubble && Math.abs(x - STAIR_X) < 1.2 && z > STAIR_TOP + 0.6 && z < STAIR_FOOT + 1.5) {
        laneBubble = true;
        fountainBubbles.puff(STAIR_X + 1.2 - SQ[0], STAIR_FOOT + 2.4 - SQ[1], 1, 1.25);
      }
    };

    /* ---------------- trees and grass, planted (docs/plan/look.md, "How things are planted"; docs/islands/dorp.md) ----------------
       Every grove and every patch is placed by hand and belongs to something (Oscar, 2026-12-01: "the placement of the
       patches of grass or flower beds feels random"): pines at the terrace's back corners, a pair of round trees west of
       the shop, trees at the far corners of the farm. Flowers: a border along the foot of her
       terrace, two plots of wild daisies on the flower bank, yellow daisies on the east knoll. Tufts at the feet of
       trees, round the plots, at the pen's corners and beside the landings. None south of a place she plays. */
    const groundAt = (x, z) => (inPoly(HIGH, x, z) ? HIGH : inPoly(GRASS, x, z) ? GRASS : null),
      yAt = (x, z) => (inPoly(HIGH, x, z) ? H_HIGH : (riseAt(x, z) ?? H_GRASS));
    const R = rng(91),
      feet = [];
    const LEAF = ['#93b071', '#b3c98d'],
      LEAF2 = ['#86a868', '#a9c283'],
      APPLE = ['#d9806c', '#e9a48f'];
    const GROVES = [
      // a soft canopy behind her roof and at the garden's sides: round trees of different heights
      [LEAF, -13.0, -15.7, 0.75, 1.5],
      [LEAF2, -11.3, -16.2, 0.6, 1.9],
      [LEAF, -9.1, -16.0, 0.8, 1.45],
      [LEAF2, -15.6, -13.6, 0.65, 1.2],
      [LEAF, -16.9, -10.9, 0.55, 1.0],
      // the orchard shoulder on the right: the old babies' pen is behind it
      [APPLE, -6.6, -14.9, 0.6, 1.3],
      [APPLE, -6.3, -12.3, 0.55, 1.05],
      // the leafy bank on the outside of the bend
      // (2026-12-23: at its very edge by the picket fence; they stood right before the pen from where she looks into it)
      [LEAF2, -0.75, -9.75, 0.6, 1.1],
      [LEAF, -0.25, -10.75, 0.5, 0.9],
      // behind the high gable and the post office
      ['pine', 1.2, -8.9, 1.8],
      ['pine', 4.0, -8.3, 1.6],
      // the park: at the sand's back corners and on the curving bank
      [LEAF, -31.6, -12.3, 0.55, 1.0],
      [LEAF2, -20.3, -12.6, 0.55, 1.1],
      // the park's ridge: three tight knots of small pines, each with one low round tree at its foot, and grass between
      // them (Oscar, 2026-12-21: "i dont like randomly placed stuff just to fill up the space": they stood in one even
      // row, pine and round tree by turns). Low, and on the ridge's south edge: from the playground's camera they stand
      // below the children's feet, not in front of them
      ['pine', -31.9, -2.05, 1.15],
      ['pine', -31.1, -2.4, 1.0],
      [LEAF, -30.6, -1.95, 0.42, 0.55],
      ['pine', -27.7, -2.3, 1.15],
      ['pine', -26.9, -2.5, 1.0],
      [LEAF2, -26.4, -2.15, 0.42, 0.55],
      ['pine', -23.4, -1.8, 1.0],
      ['pine', -22.6, -1.55, 1.15],
      // the orchard, on the brook's south bank west of the lane: five low trees in two loose rows down its west side, apple
      // and pear by turns, whose fruit drops in the grass. East of them the lawn is open, for what rolls about there: a
      // tree there stood right in front of her
      [APPLE, -13.7, 10.6, 0.48, 0.6, 'fruit'],
      [LEAF2, -13.5, 12.4, 0.48, 0.6, 'fruit'],
      [APPLE, -12.2, 11.4, 0.48, 0.55, 'fruit'],
      [LEAF2, -12.0, 13.0, 0.48, 0.55, 'fruit'],
      [APPLE, -12.9, 14.3, 0.48, 0.55, 'fruit'],
      // the corner between the orchard and the pond's bank, above the stepping stones: one leafy grove, low like the orchard and
      // well south of the pond's daisies, or it stands before whoever walks there
      [LEAF, -15.4, 12.45, 0.54, 0.7],
      [LEAF2, -16.45, 11.95, 0.46, 0.55],
      [LEAF, -14.75, 13.85, 0.46, 0.5],
      // east of the lane, out of the bustle: the two old trees with the hammock, and lawn round them
      [APPLE, 1.6, 12.4, 0.48, 0.55, 'hang'],
      [LEAF2, 4.1, 12.4, 0.48, 0.55, 'hang'],
      // the pine spur the hut's way goes round, in two staggered groups: the door shows only at the last turn
      ['pine', -24.5, 1.7, 1.5],
      ['pine', -25.5, 2.5, 1.7],
      ['pine', -26.5, 3.0, 1.4]
    ];
    GROVES.forEach(([kind, x, z, size, stick, use], n) => {
      const y = yAt(x, z);
      if (kind === 'pine') S.pine(x, z, y, size, ['#6f9670', '#7fa676', '#5f8665'][n % 3]);
      else {
        const t = S.lollipop(x, z, y, size, kind[0], kind[1], 100 + n, stick || 1.0 + (n % 3) * 0.2);
        // the orchard's trees shake down their own fruit, apples or pears, to roll, carry, give or throw in the brook (loosefruit.js)
        if (use) {
          // (the two that carry the hammock are old ones, half as big again: Oscar, 2026-12-21, "the trees are too tiny
          // for the hammock". The rest of the orchard stays low, under her feet as seen from the square)
          const grown = use === 'hang' ? 1.5 : 1;
          t.g.scale.setScalar(grown);
          const [px, pz] = S.at([x, z]);
          t.onShake = () => theFruit.drop(kind === APPLE ? 'appel' : 'peer', px, pz, t.top * grown);
        }
      }
      feet.push([x, y, z]);
    });
    // a hammock between the two old trees east of the lane, its whole length to the gardens' camera (hammock.js)
    const theHammock = hammock(S, [1.6, 12.4], [4.1, 12.4], H_GRASS);
    // (byHouse: a bed of a house's own, against its wall: the rough box kept round every house is not kept)
    const grassOk = (x, z, byHouse) => {
      const on = groundAt(x, z);
      return (
        !!on &&
        edgeDist(on, x, z) > 0.3 &&
        (on === HIGH || edgeDist(HIGH, x, z) > 0.3) &&
        RISES.every(r => edgeDist(r.pts, x, z) > 0.2) &&
        !inPoly(POND, x, z) &&
        !inPoly(brookPts, x, z) &&
        edgeDist(brookPts, x, z) > 0.2 &&
        (byHouse ||
          !Object.values(HOUSES).some(
            hh => Math.abs(x - hh.x) < hh.w / 2 + 0.35 && Math.abs(z - hh.z) < hh.d / 2 + 0.6
          )) &&
        !(x > PEN[0] - 0.2 && x < PEN[2] + 0.2 && z > PEN[1] - 0.2 && z < PEN[3] + 0.2) &&
        edgeDist(POND, x, z) > 0.25 &&
        !laid.some(o => inPoly(o, x, z) || edgeDist(o, x, z) < 0.22) &&
        !(Math.abs(x - HX) < 1.5 && z > HZ - 1.1 && z < HZ + 2.2) &&
        !(x > HX - 5.6 && x < HX + 4.5 && Math.abs(z - (HZ + 0.15)) < 1.5) &&
        !S.solids.some(q => Math.hypot(q.x - x, q.z - z) < 0.45)
      );
    };
    // the plots: [middle, half sizes, kind, colours]; each on a paler cut of grass, but the tulips: those stand in
    // the high grass itself (wildgrass.js) and bend with it, no bed under them
    const PINK = ['#f4a6c4', '#e98f8f'];
    const PLOTS = [
        // a sweep of pink flowers curling from the left of her door round the lawn's west side into the foreground
        // (none right behind the washing line: from where the camera stands as she comes out of the house, the flowers
        // there swallowed the clothes. Oscar, 2026-12-21)
        [-15.6, -11.0, 0.55, 0.5, 'tulip', PINK],
        [-15.4, -9.6, 0.5, 0.7, 'tulip', PINK],
        [-14.6, -8.1, 0.8, 0.45, 'tulip', PINK],
        [-12.7, -7.5, 0.9, 0.35, 'tulip', PINK],
        [-10.7, -7.5, 0.8, 0.3, 'tulip', PINK],
        // and a few on the inside of the bend, by the stone cheek
        [-6.9, -8.0, 0.5, 0.3, 'daisy', ['#f2efe6', '#f4a6c4']],
        // (clear of the birdwatcher's bush, which stood in this bed: Oscar, 2026-12-21, "this bush is weirdly positioned in
        // a flower bed")
        // grandma's sunflowers, a narrow bed along her gable behind the bench, clear of the bench and of the forest's way
        // just past them (Oscar, 2026-12-21 and 22: partly on the path, then the bench partly in the flowers)
        [9.72, -0.45, 0.28, 0.5, 'sun', ['#f2c65c', '#e6b748'], true]
      ],
      tulips = [],
      planted = [];
    PLOTS.forEach(([cx, cz, rx, rz, kind, cs, byHouse], k) => {
      const base = yAt(cx, cz),
        up = 0.012 + layer++ * 0.003,
        mat = base === H_HIGH ? grassP : highP;
      const inGrass = kind === 'tulip';
      if (!inGrass) root.add(slab(blob(cx, cz, rx + 0.4, rz + 0.35, 700 + k, 26, 0.09), base + up, up, mat, mat));
      inOval(
        R,
        cx,
        cz,
        rx,
        rz,
        Math.round(rx * rz * 18) + 4,
        0.27,
        byHouse ? (x, z) => grassOk(x, z, true) : grassOk
      ).forEach(([x, z, rr], i) =>
        inGrass
          ? tulips.push([x, z, cs[i % cs.length], 1.5 - rr * 0.25])
          : planted.push([x, base + up, z, { kind, col: cs[i % cs.length], big: 1.25 - rr * 0.35 }])
      );
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * 6.283 + R(),
          x = cx + Math.cos(a) * (rx + 0.15),
          z = cz + Math.sin(a) * (rz + 0.12);
        if (!inGrass && grassOk(x, z)) planted.push([x, base + up, z, { tuft: true }]);
      }
    });
    // tufts in tight clumps: at the pen's corner posts, and on either side of each landing
    const clumps = [
      [PEN[0] - 0.3, PEN[3] + 0.3],
      [PEN[2] + 0.3, PEN[3] + 0.3],
      // (grass by the trees west of her house: Oscar, 2026-12-21, "have some grass thingies near the trees")
      [-15.3, -13.2],
      [-16.4, -10.6],
      [-13.4, -15.3],
      // (not left of the forest's landing: the drawbridge's keeper stands there)
      ...NOTCHES.flatMap((N, i) => [N.at(N.tIn - 0.5, N.half + 0.9), ...(i ? [N.at(N.tIn - 0.5, -N.half - 0.9)] : [])])
    ];
    for (const [cx, cz] of clumps)
      inOval(R, cx, cz, 0.6, 0.38, 5, 0.17, grassOk).forEach(([x, z]) =>
        planted.push([x, yAt(x, z), z, { tuft: true }])
      );
    for (const [x, y, z] of feet)
      for (const dx of [-0.32, 0.3]) if (grassOk(x + dx, z + 0.18)) planted.push([x + dx, y, z + 0.18, { tuft: true }]); // and at the foot of every tree
    for (let i = planted.length - 1; i >= 0; i--) {
      const [x, , z] = planted[i];
      if (Math.hypot(x - SHOP[0], z - SHOP[1]) < 3.0) planted.splice(i, 1);
    } // nothing grows in the shop or on its doorstep
    for (let i = planted.length - 1; i >= 0; i--) {
      const [x, , z, o] = planted[i];
      const m = o && o.tuft ? 0.3 : 0;
      if (x > -11.4 + m && x < 3.2 - m && z > 15.6 + m && z < 22.4 - m) planted.splice(i, 1);
    } // nothing wild grows among the planted flowers (flowerplot.js)
    // high grass that bends, in patches of its own (wildgrass.js): off the ways, the beds and the water, and round what stands there. A loose
    // tuft that stood in one is part of it now
    const highGrass = wildGrass(S, VILLAGE, {
      ok: (x, z) => {
        const on = groundAt(x, z);
        if (!on || inPoly(brookCut, x, z) || edgeDist(brookCut, x, z) < 0.25 || inPoly(POND, x, z) || edgeDist(POND, x, z) < 0.45) return 0;
        // (asked for every tuft: no small lists or functions made in here)
        for (const r of RISES) if (edgeDist(r.pts, x, z) < 0.45) return 0;
        for (const o of laid) if (inPoly(o, x, z) || edgeDist(o, x, z) < 0.25) return 0;
        for (let i = 0; i < PLOTS.length; i++) {
          const q = PLOTS[i],
            a = (x - q[0]) / (q[2] + 0.65),
            b = (z - q[1]) / (q[3] + 0.6);
          if (q[4] !== 'tulip' && a * a + b * b < 1) return 0;
        }
        for (let i = 0; i < S.solids.length; i++) {
          const q = S.solids[i],
            dx = q.x - x,
            dz = q.z - z,
            r = (q.r || 0.2) + 0.1;
          if (dx * dx + dz * dz < r * r) return 0;
        }
        // (low beneath the hammock, so that none sticks through the cloth, and round the coin by the greenhouse, so that it shows)
        const cloth = Math.hypot(Math.max(0, 1.6 - x, x - 4.1), z - 12.4),
          coin = Math.hypot(x + 11.9, z - 20.5),
          low = Math.min(1, 0.5 + Math.max(0, cloth - 0.45) * 0.8, 0.3 + Math.max(0, coin - 0.3) * 0.9);
        // (low: her shoes stay in sight from this low camera)
        return 0.55 * low * byEdge(edgeDist(on, x, z));
      },
      ground: yAt,
      figs: () => [S.eggCard(), theDog.f, ...theHerd.figs, ...theFruit.all.map(b => b.f)],
      // (a shade darker than the lawn, so that one sees where it stands)
      hues: ['#3f6c26', '#588335', '#5a8a32', '#86ab4e'],
      fine: true,
      loose: true,
      apart: 0.16,
      // (buttercups: the daisies are the fair's)
      daisies: ['#f7d55c', '#e0a63a']
    });
    for (let i = planted.length - 1; i >= 0; i--)
      if (planted[i][3]?.tuft && highGrass.high(planted[i][0], planted[i][2])) planted.splice(i, 1);
    let pi = 0;
    const grass = meadow(S, planted.length, () => planted[pi++] || null, 401, 0, undefined, bunch);
    // the pond's daisies stand in the high grass itself, no bed under them: one drift and two small ones beside it, their heads over the grass. They
    // bend aside with it
    const inGrassFlowers = cardField(S, { daisy: BLOOMS.daisy, tulip: BLOOMS.tulip }, bunch),
      DR = rng(92);
    for (const [cx, cz, rx, rz, n] of [
      [-19.3, 7.9, 1.6, 0.6, 14],
      [-21.8, 8.9, 0.65, 0.35, 4],
      [-16.9, 8.8, 0.75, 0.35, 5]
    ])
      inOval(DR, cx, cz, rx, rz, n, 0.32, grassOk).forEach(([x, z, rr], i) =>
        inGrassFlowers.add('daisy', x, yAt(x, z), z, {
          v: bloomVariant('daisy', i % 2 ? '#f4a6c4' : '#f2efe6', DR),
          scale: 1.48 - rr * 0.25
        })
      );
    // the bed along the park's hedge, on the square's side, either side of the arch: small tulips, full, in staggered rows
    // that follow the bushes, a hand's width clear of them and of each other, so that no flower covers the next
    {
      const R = rng(97);
      for (const line of [
        // south of the arch, down to the brook; north of it, up to her hill
        [[-13.6, 1.5], [-13.7, 3.0], [-13.6, 4.6]],
        [[-12.45, -2.4], [-12.15, -4.3], [-12.05, -5.3]]
      ])
        for (const [i, [a, b]] of [[line[0], line[1]], [line[1], line[2]]].entries()) {
          const rows = Math.round(Math.abs(b[1] - a[1]) / 0.36);
          for (let r = 0; r < rows + i; r++)
            for (let c = 0; c < 4; c++) {
              const k = r / rows,
                x = a[0] + (b[0] - a[0]) * k + 0.9 + c * 0.34 + (r % 2) * 0.17 + (R() - 0.5) * 0.08,
                z = a[1] + (b[1] - a[1]) * k + (R() - 0.5) * 0.08;
              // (the outer edge loose, not a ruler's line)
              if (c === 3 && R() < 0.5) continue;
              if (grassOk(x, z)) tulips.push([x, z, R() < 0.5 ? '#e98f8f' : '#f2c65c', 0.78 + R() * 0.1]);
            }
        }
    }
    for (const [x, z, col, scale] of tulips) inGrassFlowers.add('tulip', x, yAt(x, z), z, { v: bloomVariant('tulip', col, DR), scale });
    inGrassFlowers.build();
    const theHedges = growHedges(S);
    // the push mower in the shed (mower.js): it cuts the high grass, which grows again
    theMower = mower(S, {
      door: [SHED[0] - 0.6, SHED[1] + 1.25],
      look: [SHED[0] - 1.1, SHED[1] + 1.25],
      shed: theShed,
      inside: [SHED[0] + 0.06, H_GRASS + 0.055, SHED[1] + 0.33],
      y: H_GRASS,
      grass: highGrass
    });

    const [sx, sz] = [HX + 0.1, HZ + 2.35]; // a step onto the lawn, in front of her door
    // a jetty in the south-east, white with blue posts: the boat comes in here too (boat.js, jetty.js). Its planks begin in
    // its notch; its end stays where it always was
    {
      const N = fromJetty,
        at = N.at(N.tIn + 0.75, 0);
      jetty(S, 'dorp', at, N.u, DECK, Math.hypot(JETTY_END[0] - at[0], JETTY_END[1] - at[1]));
    }
    return {
      comes: true, // (a tap on anything here brings her to it: comeUp in paper.js)
      start: [sx, sz],
      uni: [sx - 1.1, sz + 0.1],
      shadow: { follow: 20 },
      back: BACK,
      pets: Object.values(live).map(c => c.f),
      sky: 2, // the shadow sheet follows the camera; the theatre's hills stand behind the forest
      step: e => {
        pondLook.step(e.time);
        // (first: what anybody else asks of the camera comes after the cat's sharp roofs)
        cat.step(e);
        secret.step(e);
        HOUSE.step(e);
        delivery(e.dt);
        theHut.step(e);
        theIsle.step(e);
        theHop.step(e);
        theSwing.step(e);
        theShape.step(e);
        theShoe.step(e);
        theSeesaw.step(e);
        theBall.step(e.dt);
        theDog.step(e);
        theKids.step(e);
        playSteps.step(e);
        beachSteps.step(e);
        theSkips.step(e);
        theCove.way.step(e);
        theToes.step(e);
        theShed.step(e.dt);
        theMower.step(e);
        thePen.step(e);
        for (const c of Object.values(live)) if (!c.f.perched) c.step(e);
        for (const m of mills) m.step(e);
        thePlots.step(e);
        theGlass.step(e);
        garden.step(e);
        highGrass.step(e);
        inGrassFlowers.step(e);
        theHedges.step(e);
        theFountain.step(e);
        pigeons.step(e);
        feeder.step(e);
        fountainBubbles.step(e);
        laneStep();
        for (const b of beds) b.step(e);
        bedFlowers.step(e);
        bunch.step(e);
        grass.step(e);
        for (const l of lamps) l.step(e);
        for (const b of Object.values(flies)) b.step(e);
        for (const b of benches) b.step(e);
        thorns.step(e);
        gate.step(e);
        for (const q of Object.values(folk)) q.step(e);
        for (const w of wearers) w.step();
        theScarf.step(e);
        theWool.step(e);
        flipper.step(e);
        thePlane.step(e);
        theLady.step(e);
        theFruit.step(e.dt);
        theHammock.step(e);
        theShop.step(e);
        for (const hh of Object.values(HOUSES)) hh.step(e);
        win.step(e);
        lady.step(e);
        post.step(e);
        theBoat.step(e);
        theBrook.step(e);
        theFlow.step(e);
        theHerd.step(e);
        theKitchen.step(e);
        theCrates.step(e);
        theReeds.step(e);
        theNest.step(e);
      },
      toys: {
        duiven: pigeons,
        duivenman: feeder,
        bellen: fountainBubbles,
        vijver: secret,
        winkel: theShop,
        kathuis: theHut,
        maaneiland: theIsle,
        ...live,
        ...flies,
        ...folk,
        sjaal: theScarf,
        wol: theWool,
        kleed: lady,
        dolfijn: flipper,
        vliegtuig: thePlane,
        bloemenvrouw: theLady,
        fruit: theFruit,
        hangmat: theHammock,
        braam: thorns,
        ophaalbrug: gate,
        pompoen: thorns,
        molen: mills[0],
        fontein: theFountain,
        bank: benches[2],
        lantaarn: lamps[0],
        tuin: beds[0],
        bos: bunch,
        gras: grass,
        bloementuin: thePlots,
        kas: theGlass,
        huizen: HOUSES,
        ramen: win,
        postbode: post,
        hek: thePen,
        dorpskat: cat,
        bootje: theBoat,
        beek: theBrook,
        stroom: theFlow,
        ketsen: theSkips,
        tenen: theToes,
        stapstenen: theCove.way,
        modderkeuken: theKitchen,
        kratten: theCrates,
        riet: theReeds,
        nestje: theNest,
        wip: theSeesaw,
        swing: theSwing,
        zandvorm: theShape,
        schoen: theShoe,
        skippybal: theHop,
        sporen: { state: () => ({ shore: beachSteps.state(), play: playSteps.state() }) },
        slide: theSlide,
        dog: theDog,
        zandkinderen: theKids,
        maaier: theMower,
        ball: {
          // (for a test: it lies there)
          put: (x, z) => Object.assign(theBall, { x, z, vx: 0, vz: 0, vy: 0, lift: 0 }),
          state: () => ({
            at: [theBall.x, theBall.z],
            lift: theBall.lift,
            held: !!theBall.held,
            kicks: theBall.kicks,
            moving: theBall.moving()
          })
        }
      },
      names: { house: HOUSE.toggle },
      info: () => ({ door: HOUSE.open }),
      // how the camera looks at each part (see the director in paper.js). On a bridge the camera looks straight along it:
      // turned, 'up' on the stick would walk her into the railing
      shots: [
        {
          name: 'thuis',
          zone: [-17.4, HZ - 1.2, -5.5, -6.6],
          ax: -9.8,
          az: -12.0,
          fx: 0.55,
          fz: 0.3,
          span: 11.5,
          tall: 7,
          rise: 0.21,
          ly: 0.5,
          yaw: -0.3,
          ease: 1.4,
          // (a few steps to the right of her door and the picture has opened: the whole path, and the stair down at its end)
          opens: { from: -9.4, to: -6.8, ax: -6.8, az: -9.0, fx: 0.3, fz: 0.3, span: 13.5, rise: 0.54, ly: 0.25, yaw: 0, dof: 0.35, ahead: 0.6 }
        }, // her garden: at her door one settled view, nearly north, of the door, both beds and the first stretch of path; it opens as she walks towards the stair
        // the babies' pen: a settled view from a little higher, so that five foals behind each other are all seen, with her
        // at its fence (2026-12-23)
        {
          name: 'wei',
          zone: [PEN[0] - 0.4, PEN[1] - 0.8, PEN[2] + 1.0, PEN[3] + 1.35],
          ax: (PEN[0] + PEN[2]) / 2,
          az: PEN[3] - 0.7,
          fx: 0.4,
          fz: 0.35,
          span: 8.4,
          rise: 0.74,
          range: 1.8
        },
        // (ax, az: the garden's, which do nothing while fx and fz are 1: with another anchor the picture ran ahead of her and came back)
        { name: 'bocht', zone: [-5.5, -11.6, -1.0, -3.4], ax: -6.8, az: -9.0, span: 12, tall: 7, rise: 0.52, glide: 1.5, ease: 1.4, ahead: 1 }, // the bend and the stair down: gliding with her, the treads and her feet in view
        {
          name: 'speeltuin',
          zone: [PLAY[0] - 7.4, PLAY[1] - 4.6, PLAY[0] + 6.6, PLAY[1] + 4.1],
          ax: PLAY[0],
          az: PLAY[1] + 0.4,
          fx: 0.45,
          fz: 0.4,
          span: 13,
          rise: 0.37,
          yaw: 0.12,
          ease: 1.4,
          // (at its entrance all of it is in the picture; it comes closer as she goes in)
          ahead: 0.6,
          opens: { from: -23.4, to: -20.9, out: true, ...PLAYVIEW, ahead: 0 }
        }, // the playground, from its entrance at a child's height
        // the lawn before it: the picture opens with her steps up the stones, so that all of the playground shows, and can be tapped, well before the sand
        {
          name: 'speeltuin-in',
          zone: [-26.5, -6.5, -14.2, 0.3],
          ax: PLAYVIEW.ax,
          az: PLAYVIEW.az,
          // (quick enough to keep her in the picture when she runs off to the right)
          glide: 2.8,
          ease: 0.6,
          ahead: 1,
          opens: { near: [-21, -4.6], from: 6.8, to: 1.6, out: true, ...PLAYVIEW, ahead: 0 }
        },
        // the long bridge to the islet: the camera stays with her the whole way over; the hut's own view begins at the
        // landing (it began halfway over, and swung ahead of her: Oscar, 2026-12-22)
        // (ax, az: the hut's anchor, which does nothing while fx and fz are 1. With the anchor already there, only fx eases
        // at the landing; easing both at once swung the camera east and back)
        {
          name: 'brug-eiland',
          zone: [-35.4, 3.4, -28.0, 5.8],
          ax: HUT[0] + 0.6,
          az: HUT[1] + 1.4,
          span: 11.5,
          rise: 0.27,
          ahead: 0.7
        },
        {
          name: 'hut',
          zone: [-43.8, 0.4, -32.4, 8.8],
          ax: HUT[0] + 0.6,
          az: HUT[1] + 1.4,
          fx: 0.55,
          fz: 0.4,
          span: 11.4,
          rise: 0.27,
          ly: 0.95,
          ahead: 0.5
        }, // the purple hut with its whole roof, and her
        {
          name: 'vijver',
          zone: [pcx - 4.6, pcz - 3.3, pcx + 5.2, pcz + 5.4],
          ax: pcx + 0.2,
          az: pcz + 0.6,
          fx: 0.5,
          fz: 0.45,
          span: 11.5,
          rise: 0.4,
          range: 1.6,
          ease: 1.2,
          ahead: 0.8
        }, // the pond: from its near bank, the reeds, the ducks and the fisherman across the water
        { name: 'plein', zone: [-6.2, -3.2, 8.2, 4.7], ax: 1.0, az: -1.1, fx: 0.75, fz: 0.7, span: 13, rise: 0.27, ease: 0.9, ahead: 1 }, // the square: it settles as she clears the corner, the fountain just below the middle
        {
          name: 'brug-oost',
          zone: [8.3 * K + 5.2, 2.4 * K - 1.5, EAST.x1 - 0.2, 2.4 * K + 1.5],
          span: 9.5,
          tall: 7,
          rise: 0.24,
          dof: 0.7,
          range: 2.2,
          play: false
        }, // the bridge to the meadow: low and close behind her, so ahead only the farmyard and its fence show, not the island (it was far back, span 26: docs/islands/wei-farm-plan.md)
        {
          name: 'brug-noord',
          zone: [6 * K - 1.1, NORTH.z0 + 0.2, 6 * K + 1.1, -5.5 * K - 0.9],
          ax: 6 * K,
          az: -10.6,
          span: 9.5,
          tall: 7,
          rise: 0.19,
          far: 9.5,
          dof: 0.7,
          range: 2.2,
          play: false
        }, // the bridge to the forest: low and close behind her, the wood a wall ahead (Oscar, 2026-12-19: "when walking on the bridge to the forest, right now camera zooms out to show forest overview. but thats exactly what i dont want anymore")
        {
          name: 'brugwachter',
          zone: [4.6, -11.9, 11.7, -6.8],
          ax: 9.7,
          az: -10.6,
          fx: 0.75,
          fz: 0.3,
          span: 9.5,
          tall: 7,
          rise: 0.75,
          // (it goes along with her as soon as she comes south of where it looks, or there is no ground under her to tap
          // on the way back. tests/t-dorp-tapsouth.mjs)
          near: 0,
          far: 9.5,
          dof: 0.5,
          range: 3,
          play: false,
          ahead: 0.7,
          // (never towards us: the houses stand there)
          aheadNear: 0
        }, // the drawbridge's keeper and winch, and all the yard round them: close, and high enough to look over the roofs behind her
        // (`far`, here and on the bridge: in a squarer window than a phone the camera stood behind that house, its roof
        // before the winch and her. Oscar, 2026-12-23. tests/t-dorp-bridgecam.mjs. The bridge and the lane have their ax, az
        // here too, though at fx = fz = 1 they do nothing: from 0, 0 the glide swung west through that house and back. And the
        // bridge's camera is low enough to pass under the beam between the tall posts)
        {
          name: 'noordlaan',
          zone: [8.6, -8.1, 12.0, -3.8],
          ax: 10.4,
          az: -10.6,
          span: 10,
          tall: 7.5,
          rise: 0.28,
          yaw: 0.12,
          far: 9.6,
          dof: 0.6,
          range: 2.5,
          glide: 1.2,
          ease: 1,
          ahead: 1
        }, // the lane behind her house: closer already, so the house slides out at the left as she walks up to the bridge
        // (and beside the house the ordinary picture, halfway in: from the village's the way in one go was a swoop on a big window)
        { name: 'noordlaan-in', zone: [9.6, -3.8, 12.0, 0.2], ax: 10.4, az: -10.6, span: 14, far: 15, glide: 1.2, ease: 1, ahead: 1 },
        // everything south of the brook has one view that simply walks along with her: a little closer and higher than the
        // village's, so the crates on the bank show over the hedge and the tall flowers. It changes only where she crosses
        // the brook. (Two settled views, the pool's and the garden's, with the village's own between, east and south of
        // them made the picture swing on open lawn.) Three zones, as the brook bends off to the south-east
        ...[
          ['tuinen', [-14.6, 8.0, 3.4, 26 + DORP_SOUTH]],
          ['tuinen-oost', [3.4, 9.6, 5.9, 26 + DORP_SOUTH]],
          ['tuinen-strand', [5.9, 11.6, 8.2, 26 + DORP_SOUTH]]
        ].map(([name, zone]) => ({ name, zone, span: 13, tall: 7.5, rise: 0.46, ease: 0.9, ahead: 1 })),
        { name: 'dorp', span: 14, ahead: 1 } // everywhere else
      ],
      spots: {
        wip: [SS[0], 0.6, SS[1]],
        bank: [OMA_BENCH[0] - 0.4, 0.42, OMA_BENCH[1] + 0.13],
        hangmat: [2.85, 0.32, 12.4],
        boomgaard: [-12.0, 0.95, 13.1],
        swing: [SW[0], 0.55, SW[1]],
        slide: [SL[0] + 1.4, 0.85, SL[1]],
        door: [HOUSE.x, H_HIGH + 0.6, HOUSE.z + HOUSE.d / 2],
        fountain: [SQ[0], 0.5, SQ[1]]
      },
      /** named places of the old map, for tests and for the plan: where they are on this set */
      places: {
        start: [sx, sz],
        fountain: [SQ[0], SQ[1] + 2.0],
        lady: [LADY[0] - 1.1, LADY[1] + 0.3],
        run: [-9.8, 8.7],
        hammock: [2.9, 13.6],
        swing: [SW[0], SW[1] + 0.95],
        slide: [SL[0] - 0.4, SL[1] + 0.15],
        pond: [pcx - 0.2, pcz + 3.3],
        bench: [OMA_BENCH[0], OMA_BENCH[1] + 0.8],
        pen: [(PEN[0] + PEN[2]) / 2, PEN[3] + 0.9],
        arch: T(44.5, 46.6),
        pole: [12.43, -6.39], // the zipline's mat (its post stands just past it)
        shed: [SHED[0] + 0.2, SHED[1] + 1.4],
        kas: [GLASS[0], GLASS[1] + 0.8],
        bloemen: [BED[0], BED[1] + 0.9],
        border: [PICK[0], PICK[1] + 1.7],
        north: [6 * K, -5.5 * K - 3.5],
        gate: [6 * K, -8.6],
        east: [8.3 * K + 1.9, 2.4 * K],
        thorns: [8.3 * K + 2.5, 2.4 * K],
        jetty: fromJetty.into,
        bank: [-8.6, 5.3],
        knoll: [11.2, -1.3],
        stones: [-24.4, 3.9],
        square: [SQ[0] - 2.0, SQ[1] + 1.6],
        brook: [-6.0, 6.2],
        hedgearch: [-11.4, 0.4],
        hut: [HUT[0] + 0.9, HUT[1] + 2.0],
        houses: [2.2, -2.2],
        // the walk from home, in order (docs/islands/dorp-v3-plan.md)
        garden: [-13.1, -10.2],
        lawnedge: [-9.0, -7.6],
        bend: [-4.5, -9.7],
        stairfoot: [STAIR_X, STAIR_FOOT + 0.5],
        corner: [-2.0, -1.0],
        play: [PLAY[0] + 0.4, PLAY[1] + 2.6],
        gardens: [-1.9, 12.9 + GS]
      }
    };
  }
};
