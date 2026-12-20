// The village, as a blockout: grey card stand-ins on real ground, with her real house. Nothing else here is drawn yet. It exists to answer three questions before any
// drawing is done: does a set of this size run on the phone, do the camera's shots work with the controls, and how small
// does she get. Everything stands where the pixel game's map (js/map.js) has it, scaled down: T() below turns a tile of
// that map into a place on this set, so the old map's spots keep their meaning. Only places come from the map: the shape of
// every path, square and patch is cut by hand, never a row of tiles. The numbers are copied, never imported
// (the site takes only game/ from this branch). Trees, sea and shadows are the real thing, at the real count: they are
// what the phone pays for.
import { CARDS5 } from './cards5.js';
import { THREE, rng, paper, slab, card, blob, ribbon, circlePts, inPoly, edgeDist, edgeMat, whiteEdge } from './kit.js';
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
  stall,
  pondDress,
  shop,
  GROUND
} from './props.js';
import { pumpkin } from './pumpkin.js';
import { buttonFrom } from './potion.js';
import { swing, slide, seesaw, plane } from './toys.js';
import { dog, ball } from './dog.js';
import { duck, butterfly } from './critters.js';
import { pondSecret } from './pondsecret.js';
import { farm, well, scarecrow } from './farm.js';
import { grandma, gardener, fisher, player } from './folk.js';
import { dolphin } from './critters2.js';
import { inOval } from './flora.js';
import { STORY } from './story.js';
import { hut } from './fortune.js';
import { cardField } from './cardfield.js';
import { townhouse, hedge, arch, footbridge, wade, shed } from './village.js';
import { windows, windowLady, sillCat, postman } from './villagers.js';
import { paperBoat, waterWheel, reeds, nest } from './brook.js';
import { PEOPLE3 } from './people3.js';
import { pen } from './pen.js';
import { flock, bubbles } from './walkfx.js';
import { keeps } from './gifts.js';
import { PROPS } from './people.js';
import { BLOOMS, POT } from './bloomcards.js';
import { dorpLand, bosLand, weiLand, ORIGIN, BACK, SPREAD } from './lands.js';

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
    const { SAND, GRASS: GRASS0, SAND_N, GRASS_N, SAND_S, GRASS_S, SAND_W, GRASS_W, SAND_G, GRASS_G, HIGH } = dorpLand();
    // the ground is the island's real printed paper (it costs what it will cost); what stands on it is still grey
    const sandP = GROUND.sand,
      grassP = GROUND.grass,
      highP = GROUND.high;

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
    const GRASS = NOTCHES.reduce(notch, GRASS0);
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
        root.add(slab(pts, h, h + 0.6, paper(N.wood), edgeMat));
        S.floor(h, pts);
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
    const H_G = 0.2,
      RISES = [
        { pts: oblong(13.5, -1.3, 3.6, 3.0), h: 0.25 }, // the east knoll, wild flowers on it and no trees (from the zipline's mat they stood in front of her)
        { pts: GRASS_G, h: H_G } // the purple hut's knoll
      ];
    shore(S, [
      ...[SAND, SAND_N, SAND_S, SAND_W, SAND_G].map(o => [o, H_SAND, 0.55, sandP]),
      ...[GRASS, GRASS_N, GRASS_W, GRASS_S].map(o => [o, H_GRASS, 0.32, grassP]),
      [GRASS_G, H_G, 0.32 + H_G, grassP],
      [RISES[0].pts, RISES[0].h, RISES[0].h, grassP],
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
    steps('s', 0.3 * K, 0.55);
    steps('e', -8.4, 0.55); // (east, down to the lane from the forest's bridge)

    for (let z = NORTH.z0; z < NORTH.z1; z += 0.32)
      root.add(slab(rect(NORTH.x0 - 0.05, z, NORTH.x1 + 0.05, z + 0.28), DECK, 0.06, P('thing'), edgeMat));
    for (let x = EAST.x0; x < EAST.x1; x += 0.32)
      root.add(slab(rect(x, EAST.z0 - 0.05, x + 0.28, EAST.z1 + 0.05), DECK, 0.06, P('thing'), edgeMat));
    for (let z = NORTH.z1 - 1.7; z > NORTH.z0 + 0.6; z -= 1.7)
      for (const x of [NORTH.x0, NORTH.x1]) put(box(0.12, 1.6, 0.12, 'dark'), x, DECK - 0.6, z);
    for (let x = 8.3 * K + 2; x < EAST.x1 - 0.6; x += 1.7)
      for (const z of [EAST.z0, EAST.z1]) put(box(0.12, 1.6, 0.12, 'dark'), x, DECK - 0.6, z);

    // the pond: a sheet of water lying in the green; nobody walks on it
    // the pond lies well west of the playground, in the middle of the west lobe (Oscar: they were too close)
    const [pcx, pcz] = [-11.6 * K, 0.5 * K], // (where it always was: the park grew round it)
      POND = blob(pcx, pcz, 2.2, 1.75, 86, 40, 0.05);
    root.add(slab(POND, H_GRASS + 0.02, 0.02, P('water'), whiteEdge));
    const pondLook = pondDress(S, POND, pcx, pcz, H_GRASS, 86); // the deeper middle, the pebbles round it, lily pads, ripples (props.js)

    // the brook (2026-12-20, Claude's idea, Oscar: "sure"): out of the duck pond's east side, past the hedge's end, along
    // the foot of the village and between it and the vegetable gardens, and down onto the beach and into the sea west of
    // the jetty. Shallow: she wades through it with a splash (village.js wade), or goes over one of its two footbridges
    const BROOK = [
        [pcx + 1.6, pcz + 1.3],
        [-16.2, 3.9],
        [-13.2, 5.6],
        [-9.0, 7.0],
        [-4.5, 8.0],
        [0.0, 8.5],
        [4.0, 9.0],
        [6.6, 9.9],
        [7.8, 10.9]
      ],
      BROOK_SAND = [
        [7.6, 10.6],
        [8.5, 12.0],
        [9.2, 13.6],
        [9.7, 15.2]
      ];
    const brookPts = ribbon(BROOK, 0.78, 476, 0.06),
      brookSand = ribbon(BROOK_SAND, 0.9, 477, 0.08);
    root.add(slab(brookPts, H_GRASS + 0.014, 0.014, paper('#a6d3dc'), whiteEdge));
    root.add(slab(brookSand, H_SAND + 0.012, 0.012, paper('#a6d3dc'), whiteEdge));
    // where it drops off the grass onto the sand: a little fall of white card
    {
      const fall = card(
        [
          [-0.42, 0],
          [0.42, 0],
          [0.36, 0.34],
          [-0.36, 0.34]
        ],
        0.02,
        paper('#e6f6f9')
      );
      fall.position.set(7.75, H_SAND, 10.82);
      fall.rotation.y = -0.6;
      root.add(fall);
    }
    const brookWade = wade(S, brookPts);
    // the footbridges: on the lane south to the gardens, and further east between the gardens and the jetty's lawn
    const FOOTBRIDGES = [
      [
        [-1.45, 7.45],
        [-1.75, 9.25]
      ],
      [
        [4.85, 8.15],
        [4.55, 9.95]
      ]
    ];

    S.sea({
      land: [SAND, SAND_N, SAND_S, SAND_W, SAND_G],
      x0: -60,
      x1: 60,
      z0: -22,
      z1: 34,
      deep: [230, 170, 0, 0],
      fine: 1.8
    });

    // where she can stand: the first floor that holds the spot counts
    for (const s of stairs) S.floorBox(s.h, ...s.b);
    S.water(H_GRASS, POND); // light water: she swims among the ducks, snorkel or not
    S.floor(H_HIGH, HIGH);
    for (const r of RISES) S.floor(r.h, r.pts);
    const decks = FOOTBRIDGES.map(fb => footbridge(S, fb[0], fb[1], H_GRASS, 1.1)); // (planks over the brook: before the grass under them)
    S.floor(H_GRASS, GRASS);
    S.floor(H_GRASS, GRASS_N);
    S.floor(H_GRASS, GRASS_W);
    S.floor(H_GRASS, GRASS_S);
    S.floorBox(DECK, NORTH.x0, NORTH.z0, NORTH.x1, NORTH.z1);
    // A tap on the narrow planks carries on to the far landing. A new tap can redirect her.
    S.groundTap((x, z) => {
      if (x < NORTH.x0 - 0.18 || x > NORTH.x1 + 0.18 || z < NORTH.z0 - 0.4 || z > NORTH.z1) return false;
      const south = z > S.girl.z;
      S.walkThen(6 * K, south ? NORTH.z1 + 1.35 : NORTH.z0 - 1.6, () => {});
      return true;
    });
    S.floorBox(DECK, EAST.x0, EAST.z0, EAST.x1, EAST.z1);
    for (const s of [SAND, SAND_N, SAND_S, SAND_W, SAND_G]) S.floor(H_SAND, s, 0.22);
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
    const SQ = [0.6 * K, -0.6 * K],
      F = [-3.0, 15.6]; // the middle of the fountain square; the middle of the vegetable gardens in the south
    // the clothes shop, on the lawn west of the terrace, a short way from its door down to the west lane (Oscar: by the
    // paddock it felt cramped; then it stood on the north bridge's path; then it stood against the terrace's corner)
    // (2026-12-20: on the square now, in the row of houses against the hill)
    const SHOP = [-5.9, -5.2];
    // the cat's door, past the park on its pine knoll: stepping stones lead there from the pond lane's end
    const HUT = [-30.6, -2.6];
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
      'south',
      [
        [SQ[0] + 0.1, SQ[1] + 2.0],
        [0.4, 3.4],
        [-0.6, 5.6],
        [-1.4, 7.3],
        [-1.75, 9.4],
        [F[0] + 0.3, F[1] - 2.9]
      ],
      0.85,
      64
    ); // south, over the brook's footbridge, to the gardens' well
    W(
      'east',
      [
        [SQ[0] + 2.8, SQ[1] + 0.3],
        ...kk([
          [3.9, 0.5],
          [6.0, 1.85],
          [7.6, 2.45]
        ]),
        fromEast.on,
        fromEast.into,
        fromEast.end
      ],
      0.9,
      65
    ); // east to the bridge
    W(
      'west',
      [
        [SQ[0] - 5.0, SQ[1] + 0.4],
        [-8.0, -0.9],
        [-11.2, -0.75],
        [-13.6, -0.7],
        [-15.6, -1.3],
        [pcx + 2.4, pcz - 2.6],
        [pcx, pcz - 2.75],
        [pcx - 2.4, pcz - 2.55],
        [pcx - 3.5, pcz - 2.2]
      ],
      0.8,
      66
    ); // west, through the arch in the park's hedge, and along the pond's north bank in front of its benches
    stones(
      [
        [-24.0, -1.2],
        [-24.8, -0.95],
        [-25.6, -0.85],
        [-26.4, -0.95],
        [-27.2, -1.25],
        [-28.0, -1.6]
      ],
      166
    ); // on to the purple hut's knoll
    W(
      'north',
      [
        fromNorth.end,
        fromNorth.into,
        fromNorth.on,
        ...kk([
          [5.9, -4.4],
          [5.35, -3.3],
          [5.5, -1.6],
          [6.05, 0.2],
          [6.5, 1.75]
        ])
      ],
      0.85,
      67
    ); // from the north bridge past the terrace's east stairs, down to the east lane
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
    const stoneY = (x, z) => riseAt(x, z) ?? H_GRASS;
    // (the north and east ways run on up to their planks themselves, so their landings need no stones of their own)
    laid.push(fromNorth.flare, fromEast.flare);
    for (const k of ['north', 'south', 'east', 'west']) {
      const [line, w, seed] = WAYS[k];
      laid.push(ribbon(line, w, seed));
      mockTrail('stones', root, line, w, seed, stoneY);
    }
    cobbledRound(root, lay, SQ[0], SQ[1], 6.0, 3.1, 61, 1.25); // the square round the fountain, up to the houses' doors
    // the playground's sand, in the park north of the pond
    const PLAY = [-19.2, -6.0];
    lay(blob(PLAY[0], PLAY[1], 4.9, 2.4, 68, 44, 0.06), sandP);

    /* ---------------- her house, on the terrace ---------------- */
    const HOUSE = cottage(S, 0.3 * K, H_HIGH, -5.5 * K, 'voordeur', { onTap: () => (post && post.tapHouse('home')) || HOUSE.toggle() }); // the real one (props.js); its front door is a cut to the room inside (set-huis.js)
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
    // a flower garden on both sides of the house (Oscar's idea, 2026-11-26): two beds of paper flowers
    const bunch = bouquet(S); // the flowers she has picked, from the beds or from the grass
    // both beds' paper flowers are one field of cards (one draw)
    const bedFlowers = cardField(S, { ...BLOOMS, pot: POT }, bunch);
    const beds = [-1, 1].map(s =>
      flowerBed(
        S,
        0.3 * K + s * 3.7,
        H_HIGH,
        -5.5 * K + 0.15,
        320 + s,
        bunch,
        3.6,
        2.0,
        s < 0 ? ['#e98f8f', '#f2c65c'] : ['#bba6ea', '#f4a6c4'],
        bedFlowers
      )
    );
    // toy windmills (his idea too): one at the outer corner of each flower bed, one by the unicorns' gate, the playground, the pond. A tap, or running past, spins them
    const mills = [
      pinwheel(S, 0.3 * K - 5.75, H_HIGH, -5.5 * K + 1.15),
      pinwheel(S, 0.3 * K + 5.75, H_HIGH, -5.5 * K + 1.15, '#9ed9cf', '#f6efe2'),
      pinwheel(S, -5.6, H_HIGH, -10.6, '#bba6ea', '#f2c65c', 0.65), // (by the old babies' pen)
      pinwheel(S, PLAY[0] + 5.6, H_GRASS, PLAY[1] + 2.0, '#e98f8f', '#f6efe2'), // (at the playground sand's south-east corner)
      pinwheel(S, pcx - 3.0, H_GRASS, pcz + 2.6, '#9ed9cf', '#f4a6c4')
    ];
    // the flower pots by the front door: paper cards in the beds' field (the grey stand-in for a watering can is gone: the
    // real can is the farm's)
    [-1.3, -0.75, 0.75, 1.3].forEach((dx, i) => {
      const [x, z] = [0.3 * K + dx, -5.5 * K + 1.6];
      bedFlowers.add('pot', x, H_HIGH, z, { v: i, flip: false });
      S.solid({ x, z, r: 0.1 });
    });
    bedFlowers.build();

    /* ---------------- the square: fountain, stall, benches, lanterns ---------------- */
    const theFountain = fountain(S, SQ[0], H_GRASS + 0.015, SQ[1]);
    const theStall = stall(S, ...T(37, 40.5), H_GRASS); // the fruit stall: a real one now (props.js). A tap, and an apple to give away
    // the neighbours' houses: a row against the foot of the hill, the stairs up to her house between them, their gables to
    // the square (village.js). West of the stairs the accordion man's, the clothes shop, the window lady's; east of them
    // grandma's and the post office (Oscar, 2026-12-20: "add the new people")
    const HOUSES = {
      muzikant: townhouse(S, -10.0, H_GRASS, -5.25, {
        w: 2.3,
        h: 2.0,
        gable: 'bell',
        wall: '#d8ecd0',
        roof: '#7a8f9a',
        door: '#c0504d',
        shutter: '#e8d9a8',
        seed: 1
      }),
      raam: townhouse(S, -1.9, H_GRASS, -5.3, {
        w: 2.2,
        h: 2.3,
        gable: 'step',
        wall: '#f2d0d8',
        roof: '#b85c48',
        door: '#9B7FD0',
        shutter: '#8fb8b0',
        seed: 2
      }),
      oma: townhouse(S, 3.0, H_GRASS, -5.3, {
        w: 2.4,
        h: 2.0,
        gable: 'point',
        wall: '#d9e3f0',
        roof: '#c27a5a',
        door: '#e2b04a',
        shutter: '#7fa6c9',
        seed: 3
      }),
      post: townhouse(S, 6.7, H_GRASS, -5.25, {
        w: 2.6,
        h: 2.3,
        gable: 'step',
        wall: '#f5e6b0',
        roof: '#9a4a3a',
        door: '#d9706c',
        shutter: '#5f86b0',
        seed: 4
      })
    };
    // two benches looking at the pond, one at the square
    const benches = [
      [pcx - 1.5, pcz - 3.55],
      [pcx + 1.6, pcz - 3.55], // (back a little: the lane runs along the bank in front of them)
      [5.1, -3.55] // grandma's, beside her front door
    ].map(([x, z], i) => bench(S, x, H_GRASS, z, 0));
    // lanterns, each beside a path: a tap lights one, a tap puts it out (Oscar: "let me turn them on")
    const lamps = [
      [-4.9, 0.6], // the square's west rim
      [6.9, 2.3], // and its east
      [2.1, 5.7], // by the lane south, near the brook
      [8.6, -2.0], // by the lane from the forest's bridge
      [-12.7, 1.0], // beside the arch in the hedge
      [10.9, 2.3], // by the lane to the meadow's bridge
      [-2.7, 6.9], // at the village end of the footbridge
      [pcx - 3.4, pcz - 3.2] // where the stones to the cat's door begin (behind the lane: in front, it stood before her)
    ].map(([x, z], n) => lantern(S, x, inPoly(HIGH, x, z) ? H_HIGH : H_GRASS, z, n));

    // pigeons on the square, pecking between the cobbles on its open south and east side (Oscar, 2026-12-19: "de duif op het
    // plein, ja, absoluut doen. In het echt vinden de kinderen dit ook leuk"): walk at them and they clatter up and come
    // down a few steps on, so she can chase them round the fountain (walkfx.js)
    const pigeons = flock(
      S,
      'duif',
      [
        [SQ[0] + 1.6, SQ[1] + 1.0],
        [SQ[0] + 2.4, SQ[1] + 0.2],
        [SQ[0] + 0.8, SQ[1] + 1.8],
        [SQ[0] - 0.5, SQ[1] + 2.0],
        [SQ[0] + 2.7, SQ[1] + 1.4]
      ],
      (x, z) =>
        ((x - SQ[0]) / 4.6) ** 2 + ((z - SQ[1]) / 3.4) ** 2 < 1 &&
        Math.hypot(x - SQ[0], z - SQ[1]) > 1.15 &&
        z > SQ[1] - 2.2,
      { fly: true, shy: 1.3 }
    );
    // and now and then the fountain lets go of a few soap bubbles, which drift over the square at her height and pop when
    // she walks into them (Oscar: "de zeepbellen bij de fontein vind ik ook een leuk idee")
    const fountainBubbles = bubbles(S, SQ[0], 1.15, SQ[1]);

    /* ---------------- the playground: the swing and the slide (toys.js), and a ball ---------------- */
    // side by side, west to east: the seesaw, the swing (a little further back), the slide. One behind another, each was
    // half hidden from the front (the seesaw ran across her feet on the swing, its end across the swing's legs: 2026-12-01)
    const SS = [PLAY[0] - 3.4, PLAY[1] + 0.9],
      SW = [PLAY[0] - 0.0, PLAY[1] - 0.6],
      SL = [PLAY[0] + 1.9, PLAY[1] + 0.9];
    const theSwing = swing(S, SW[0], H_GRASS + 0.015, SW[1]),
      theSlide = slide(S, SL[0], H_GRASS + 0.015, SL[1]),
      theSeesaw = seesaw(S, SS[0], H_GRASS + 0.015, SS[1]); // (at the front of the sand, left of the slide's ladder: both ends on the sand)
    // the ball, and the dog who lives on the fountain square and fetches it (dog.js). It waits at the front of the sand,
    // between the swing and the slide's ladder, in the open (Oscar, 2026-12-07: behind the slide it was too hard to see)
    const theBall = ball(S, SL[0] - 1.0, H_GRASS + 0.015, SL[1] + 1.2),
      theDog = dog(S, SQ[0] - 1.5, SQ[1] + 1.2, theBall); // on the square, in the open
    // who else lives here (critters.js): the hen and her chicks by the carrot patch, the pig in its mud, two ducks on the pond
    const pondSpots = [
      [pcx - 0.8, pcz - 0.35],
      [pcx + 0.85, pcz + 0.5],
      [pcx + 0.05, pcz - 0.85],
      [pcx - 0.55, pcz + 0.75]
    ];
    /* ---------------- the vegetable gardens, in the south (farm.js): the well, the can, three rows to sow, the scarecrow, a shed ----------------
       (the farm's animals live on the meadow's farm now: Oscar, 2026-12-20, "yes, makes sense") */
    const theWell = well(S, F[0] + 0.3, H_GRASS, F[1] - 1.8),
      crow = scarecrow(S, F[0] - 7.6, H_GRASS, F[1] - 0.1);
    const theShed = shed(S, F[0] + 5.6, H_GRASS, F[1] + 1.6);
    const live = {
      eend1: duck(S, ...pondSpots[0], 'eend1', pondSpots),
      eend2: duck(S, ...pondSpots[1], 'eend2', [pondSpots[1], pondSpots[2], pondSpots[3], pondSpots[0]])
    };
    const secret = pondSecret(S, [pcx + 0.1, pcz + 0.05], H_GRASS + 0.02, [live.eend1.f, live.eend2.f]); // the pond's secret: with the snorkel, a dive in the middle, and up she comes with something funny (pondsecret.js)

    const flies = {
      vlinder1: butterfly(S, 0.3 * K - 3.6, -5.5 * K + 0.3, 'v1'),
      vlinder2: butterfly(S, 0.3 * K + 3.7, -5.5 * K + 0.2, 'v2', '#9ed9cf', '#f6efe2'),
      vlinder3: butterfly(S, F[0] - 2.4, F[1] + 1.6, 'v3', '#f2c65c', '#e98f8f')
    };
    const theFarm = farm(S, {
      can: [F[0] + 1.7, F[1] - 1.3],
      well: theWell,
      rows: [0, 1, 2].map(i => [F[0] - 4.6, F[1] - 0.6 + i * 0.95]),
      y: H_GRASS,
    }); // (three rows of four holes; what comes up from each is a surprise)
    // the neighbours' own plots beside it: dug beds with their rows coming up green, each a little different
    const GARDEN_BEDS = [
      [F[0] + 2.6, F[1] + 2.4, 1.5, 0.7],
      [F[0] - 1.6, F[1] + 3.6, 1.6, 0.65],
      [F[0] + 6.2, F[1] - 1.2, 1.2, 0.6]
    ];
    for (const [i, [bx, bz, rx, rz]] of GARDEN_BEDS.entries()) lay(blob(bx, bz, rx, rz, 880 + i, 28, 0.05), paper('#a07c55'));
    mills.push(pinwheel(S, F[0] - 2.6, H_GRASS, F[1] + 2.4, '#f2c65c', '#e98f8f'));

    /* ---------------- the unicorns' meadow: a fence with an open gate, and the race arch beside it ---------------- */
    // on the hill beside her house, west of her garden (Oscar, 2026-12-20: "pen besides house sounds nice, makes it feel more personal")
    const PEN = [-11.8, -15.5, -6.6, -12.5]; // (at the hill's back: in front, the houses of the square stood between it and the camera)
    {
      const [x0, z0, x1, z1] = PEN,
        g0 = (x0 + x1) / 2 - 0.7,
        g1 = (x0 + x1) / 2 + 0.7;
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
      rail(x0, z0, g0, z0);
      rail(g1, z0, x1, z0);
      rail(x0, z1, x1, z1);
      rail(x0, z0, x0, z1);
      rail(x1, z0, x1, z1);
    }
    // the babies of the rounds gone by live in it (pen.js)
    const thePen = pen(S, PEN);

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
    S.shared.can = theFarm;
    // (Oscar, 2026-11-28: not brambles any more. The witch's growing potion went wrong: a pumpkin as big as a house sits on the
    // bridge, and her shrinking potion makes it small again: pumpkin.js, potion.js)
    const thorns = pumpkin(S, 8.3 * K + 3.6, DECK, 2.4 * K, 1.2, potion, STORY.drankje, 0);
    // the clothes shop with its shopkeeper, on the green between the square and the unicorns' meadow (props.js shop); and coins lying about, here and there
    const theShop = shop(S, SHOP[0], SHOP[1], H_GRASS);
    // the fortune-teller cat's hut: go in for a hint (fortune.js, set-kat.js). Tucked away past the duck pond in a ring of pines
    // on a grove of its own (Oscar: on the lawn it stood too much in the open, "it should be a bit more ... hidden"); from the
    // village only its star shows over the trees. Stepping stones lead there from the pond
    const theHut = hut(S, HUT[0], H_G, HUT[1]);
    for (const [x, z, h] of [
      [-32.7, -4.0, 1.9],
      [-30.8, -4.6, 2.1],
      [-28.7, -4.0, 1.8],
      [-33.3, -1.7, 1.7],
      [-32.2, 0.4, 1.6],
      [-28.9, 0.6, 1.5],
      [-33.2, 0.0, 1.3]
    ])
      S.pine(
        x,
        z,
        riseAt(x, z) ?? H_GRASS,
        h,
        ['#6f9670', '#7fa676', '#5f8665'][Math.round(x * z) % 3 < 0 ? 0 : Math.round(x * z) % 3]
      );
    for (const [cx, cz] of [
      [-15.6, -2.9], // (in the park, inside the hedge by the arch)
      // (on the lawn just in front of the garden's bed, off its corner)
      [-8.4, 18.75],
      [3.4, 11.4],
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
    // the people of the village (folk.js): grandma knitting on the square's bench, the accordion player on the square, the gardener asleep
    // in his wheelbarrow by the carrots, the fisherman at the pond
    const folk = {
      oma: grandma(S, 5.1, -3.55, benches[2]),
      // (in the gap between the clothes shop and the window lady's house: in front of a door he hid her at it)
      muzikant: player(S, -3.75, -3.85),
      tuinman: gardener(S, F[0] - 4.4, F[1] - 2.9, theFarm),
      visser: fisher(S, pcx + 2.62, pcz - 0.4, -1)
    };
    // gifts kept and worn (gifts.js): grandma tucks a flower into her hair, the pig wears a boot upside down as a hat
    const wearers = [
      keeps(S, folk.oma.f, 'oma', 'bloem', {
        at: fr => (fr === 3 ? [70, 44] : [50, 36]),
        size: 0.32,
        anchor: [0.5, 0.3],
        rot: 0.6,
        done: f => f.onTap()
      }),
      // the accordion player tucks a flower into his cap's band and plays for her (Claude's idea)
      keeps(S, folk.muzikant.f, 'muzikant', 'bloem', {
        at: fr => (fr === 3 ? [66, 40] : fr === 2 ? [70, 64] : [67, 64]),
        size: 0.3,
        anchor: [0.5, 0.85],
        rot: 0.55,
        done: f => f.onTap()
      }),
    ];
    // the park's hedge: clipped beech from the hill's corner down to the brook, the lane through a white arch with roses
    // (village.js). It parts the park from the square, it does not shut it: the arch is always open
    hedge(
      S,
      [
        [-12.9, -7.0],
        [-13.6, -4.0],
        [-13.6, -0.7],
        [-13.8, 0.6],
        [-14.3, 2.6],
        [-15.2, 4.1]
      ],
      H_GRASS,
      [[-13.6, -0.7, 0.85]],
      23
    );
    arch(S, [-13.62, -1.5], [-13.62, 0.1], H_GRASS);
    const omaKnoop = buttonFrom(S, folk.oma);

    /* ---------------- the village's own life (villagers.js): windows that answer, the window lady, the cat, the postman ---------------- */
    let post = null;
    for (const [k, hh] of Object.entries(HOUSES))
      S.tap(hh.g, () => {
        if (post && post.tapHouse(k)) return;
        hh.openDoor(1.5, 0.45);
      });
    S.tap(theShed, () => post && post.tapHouse('shed'));
    const win = windows(S, HOUSES, {
      peek: { raam: { win: 2, spec: PEOPLE3.raamvrouw } },
      onHouse: k => !!(post && post.tapHouse(k)),
      onWindow: k => {
        if (k !== 'muzikant') return false;
        // music from the accordion man's window: a few notes float out
        const w = HOUSES.muzikant.wins[1] || HOUSES.muzikant.wins[0];
        S.sfx.note ? S.sfx.note() : S.sfx.chime();
        S.confetti(w.at[0], w.at[1], w.at[2] + 0.3, ['#4b3d3d', '#7a5a3e', '#bba6ea'], 7, S.starGeo, 1.6, true);
        return true;
      }
    });
    const lady = windowLady(S, win);
    const omaWin = HOUSES.oma.wins[0],
      cat = sillCat(S, omaWin.at[0], omaWin.at[1] - omaWin.h / 2 - 0.06, omaWin.at[2] + 0.26);
    {
      const D = k => HOUSES[k].doorAt,
        st = D('post'),
        R0 = -3.0,
        round = [[st[0], st[1] + 0.4], [st[0], R0]];
      for (const k of ['oma', 'raam', 'muzikant']) round.push([D(k)[0], R0], [D(k)[0], D(k)[1] + 0.4, k], [D(k)[0], R0]);
      round.push([st[0], R0]);
      const SHED_DOOR = [F[0] + 5.6 + 0.18, F[1] + 1.6 + 1.05];
      post = postman(S, {
        houses: HOUSES,
        round,
        // where each letter blows to: in the park's hedge by the arch, on the fruit stall's roof, in the brook against the
        // footbridge, on the scarecrow's hat, in the grass by the old babies' pen (x, y, z, up high, the ground under it)
        spots: [
          [-13.12, H_GRASS + 0.02, -2.55],
          [T(37, 40.5)[0], 2.05, T(37, 40.5)[1] + 0.1, true, H_GRASS],
          [-0.95, H_GRASS + 0.03, 8.15],
          [F[0] - 7.6, 1.6, F[1] - 0.05, true, H_GRASS],
          [-6.0, H_HIGH + 0.02, -12.2]
        ],
        doors: { muzikant: 0, raam: 1, oma: 2, shed: 3, home: 4 },
        doorAt: k =>
          k === 'home' ? [HOUSE.x, HOUSE.z + HOUSE.d / 2 + 0.55] : k === 'shed' ? SHED_DOOR : HOUSES[k].doorAt,
        deliver: k => {
          if (HOUSES[k]) HOUSES[k].openDoor(2.2, 0.9);
          if (k === 'raam') win.lookOut('raam', 1, 3);
        }
      });
    }
    /* ---------------- the brook's toys and the hidden little lives (brook.js, Claude's ideas) ---------------- */
    // a paper boat folded on the bank where the brook leaves the pond: it sails the brook under both footbridges, down
    // the little fall and out to sea
    const BOAT_OUT = [BROOK_SAND[3][0] + 0.45, BROOK_SAND[3][1] + 1.4];
    const theBoat = paperBoat(S, {
      bank: [-18.4, H_GRASS + 0.01, 2.9],
      path: [
        ...BROOK.map(([x, z]) => [x, H_GRASS + 0.02, z]),
        ...BROOK_SAND.map(([x, z]) => [x, H_SAND + 0.02, z]),
        [BOAT_OUT[0], H_SAND + 0.02, BOAT_OUT[1]],
        [BOAT_OUT[0] + 0.3, -0.56, BOAT_OUT[1] + 1.0],
        [BOAT_OUT[0] + 1.0, -0.56, BOAT_OUT[1] + 3.5]
      ],
      under: decks
    });
    // a water wheel in the brook below the square, turning by itself (its post on the gardens' bank)
    const theWheel = waterWheel(S, -6.8, H_GRASS, 7.71, -0.219, 1);
    // reeds at the duck pond's far edge, and the ducklings behind them
    const theReeds = reeds(S, pcx - 1.0, H_GRASS, pcz - 1.35, [
      [pcx - 1.0, pcz - 0.9],
      [pcx - 1.6, pcz],
      [pcx - 0.8, pcz + 0.9],
      [pcx + 0.4, pcz + 1.0],
      [pcx + 1.4, pcz + 0.2],
      [pcx + 0.9, pcz - 0.8],
      [pcx - 0.4, pcz - 1.0]
    ]);
    // a nest on the window lady's gutter, at the front corner by the stairs: seen from her own front garden on the
    // hill, heard from the square (the house is 2.3 to its eaves)
    const theNest = nest(S, HOUSES.raam.x + HOUSES.raam.w / 2 + 0.06, H_GRASS + 2.3, HOUSES.raam.z + HOUSES.raam.d / 2 - 0.3); // grandma gives her smallest button for the witch's potion (potion.js)
    const thePlane = plane(S, 0.3 * K + 4.6, H_HIGH, -5.5 * K + 2.5); // a paper aeroplane on the terrace: thrown from up here it sails out over the village (toys.js)
    const flipper = dolphin(S, EAST); // leaps over her once on every crossing of the long bridge (critters2.js)
    theFountain.tapped = () => {
      if (theFarm.holding() && !theFarm.full()) S.walkBeside(SQ[0], SQ[1], () => theFarm.fill(), 1.45, 1.6);
    };

    /* ---------------- trees and grass, planted (docs/plan/look.md, "How things are planted"; docs/islands/dorp.md) ----------------
       Every grove and every patch is placed by hand and belongs to something (Oscar, 2026-12-01: "the placement of the
       patches of grass or flower beds feels random"): pines at the terrace's back corners, a pair of round trees west of
       the shop, trees at the far corners of the farm. Flowers: a border along the foot of her
       terrace, two plots of wild daisies on the flower bank, yellow daisies on the east knoll. Tufts at the feet of
       trees, round the plots, at the pen's corners and beside the landings. None south of a place she plays. */
    const groundAt = (x, z) =>
        inPoly(HIGH, x, z)
          ? HIGH
          : [GRASS, GRASS_N, GRASS_W, GRASS_S, GRASS_G].find(g => inPoly(g, x, z) && edgeDist(g, x, z) > 0.3) ||
            [GRASS, GRASS_N, GRASS_W, GRASS_S, GRASS_G].find(g => inPoly(g, x, z)) ||
            null,
      yAt = (x, z) => (inPoly(HIGH, x, z) ? H_HIGH : (riseAt(x, z) ?? H_GRASS));
    const R = rng(91),
      feet = [];
    const GROVES = [
      ['pine', -12.4, -10.4, 1.6],
      ['pine', -12.1, -8.6, 1.9], // the hill's west corner
      ['pine', 4.4, -15.6, 1.8],
      ['pine', 5.7, -14.7, 1.5], // the hill's back, east
      [['#93b071', '#b3c98d'], -25.2, -3.6, 0.6],
      [['#93b071', '#b3c98d'], -24.4, -7.6, 0.5], // the park's west side
      [['#93b071', '#b3c98d'], -25.0, 2.6, 0.55], // the park's south-west, past the pond
      [['#d9806c', '#e9a48f'], 5.4, 15.6, 0.6],
      [['#d9806c', '#e9a48f'], 6.0, 17.6, 0.5], // apple trees at the gardens' east end
      ['pine', -12.6, 15.2, 1.5] // and one pine behind the scarecrow
    ];
    GROVES.forEach(([kind, x, z, size], n) => {
      const y = yAt(x, z);
      if (kind === 'pine') S.pine(x, z, y, size, ['#6f9670', '#7fa676', '#5f8665'][n % 3]);
      else S.lollipop(x, z, y, size, kind[0], kind[1], 100 + n, 1.0 + (n % 3) * 0.2);
      feet.push([x, y, z]);
    });
    const grassOk = (x, z) => {
      const on = groundAt(x, z);
      return (
        !!on &&
        edgeDist(on, x, z) > 0.3 &&
        (on === HIGH || edgeDist(HIGH, x, z) > 0.3) &&
        RISES.every(r => edgeDist(r.pts, x, z) > 0.2) &&
        !inPoly(POND, x, z) &&
        !inPoly(brookPts, x, z) &&
        edgeDist(brookPts, x, z) > 0.2 &&
        !Object.values(HOUSES).some(hh => Math.abs(x - hh.x) < hh.w / 2 + 0.35 && Math.abs(z - hh.z) < hh.d / 2 + 0.6) &&
        !(x > PEN[0] - 0.2 && x < PEN[2] + 0.2 && z > PEN[1] - 0.2 && z < PEN[3] + 0.2) &&
        edgeDist(POND, x, z) > 0.25 &&
        !laid.some(o => inPoly(o, x, z) || edgeDist(o, x, z) < 0.22) &&
        !(Math.abs(x - 0.3 * K) < 1.5 && z > -5.5 * K - 1.1 && z < -5.5 * K + 2.2) &&
        !(Math.abs(Math.abs(x - 0.3 * K) - 3.7) < 2.3 && Math.abs(z - (-5.5 * K + 0.15)) < 1.5) &&
        !S.solids.some(q => Math.hypot(q.x - x, q.z - z) < 0.45)
      );
    };
    // the plots: [middle, half sizes, kind, colours]; each on a paler cut of grass
    const PLOTS = [
        [-3.4, -13.9, 1.6, 0.4, 'tulip', ['#e98f8f', '#d9706c']], // her garden's back, behind the house
        [-21.6, 4.7, 1.1, 0.45, 'daisy', ['#f2efe6', '#f4a6c4']], // the park, south of the pond
        [-8.6, 3.2, 1.6, 0.6, 'tulip', ['#f4a6c4', '#e98f8f']], // the green between the square and the park's hedge
        [-8.2, 9.3, 1.3, 0.4, 'daisy', ['#f2c65c', '#f2efe6']], // wild flowers on the brook's far bank
        [13.5, -1.3, 1.2, 0.5, 'daisy', ['#f2c65c', '#f2efe6']] // on the east knoll's slope
      ],
      planted = [];
    PLOTS.forEach(([cx, cz, rx, rz, kind, cs], k) => {
      const base = yAt(cx, cz),
        up = 0.012 + layer++ * 0.003,
        mat = base === H_HIGH ? grassP : highP;
      root.add(slab(blob(cx, cz, rx + 0.4, rz + 0.35, 700 + k, 26, 0.09), base + up, up, mat, mat));
      inOval(R, cx, cz, rx, rz, Math.round(rx * rz * 18) + 4, 0.27, grassOk).forEach(([x, z, rr], i) =>
        planted.push([x, base + up, z, { kind, col: cs[i % cs.length], big: 1.25 - rr * 0.35 }])
      );
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * 6.283 + R(),
          x = cx + Math.cos(a) * (rx + 0.15),
          z = cz + Math.sin(a) * (rz + 0.12);
        if (grassOk(x, z)) planted.push([x, base + up, z, { tuft: true }]);
      }
    });
    // tufts in tight clumps: at the pen's corner posts, and on either side of each landing
    const clumps = [
      [PEN[0] - 0.3, PEN[3] + 0.3],
      [PEN[2] + 0.3, PEN[3] + 0.3],
      [-14.2, -5.6],
      [-15.0, 1.6],
      ...NOTCHES.flatMap(N => [N.at(N.tIn - 0.5, N.half + 0.9), N.at(N.tIn - 0.5, -N.half - 0.9)])
    ];
    for (const [cx, cz] of clumps)
      inOval(R, cx, cz, 0.6, 0.38, 5, 0.17, grassOk).forEach(([x, z]) =>
        planted.push([x, yAt(x, z), z, { tuft: true }])
      );
    for (const [x, y, z] of feet)
      for (const dx of [-0.32, 0.3]) if (grassOk(x + dx, z + 0.18)) planted.push([x + dx, y, z + 0.18, { tuft: true }]); // and at the foot of every tree
    for (let i = planted.length - 1; i >= 0; i--) {
      const [x, , z] = planted[i];
      if (Math.abs(x - SHOP[0]) < 2.4 && z > SHOP[1] - 1.4 && z < SHOP[1] + 2.4) planted.splice(i, 1);
    } // nothing grows in the shop or on its doorstep
    for (let i = planted.length - 1; i >= 0; i--) {
      const [x, , z, o] = planted[i];
      if (x > F[0] - 6.6 && x < F[0] - (o && o.tuft ? 1.9 : 2.6) && z > F[1] - 2.2 && z < F[1] + 2.8)
        planted.splice(i, 1);
    } // nothing grows on the farm's dug bed (farm.js)
    // the neighbours' beds: rows of green coming up
    for (const [bx, bz, rx, rz] of GARDEN_BEDS)
      for (let r = -1; r <= 1; r++)
        for (let k = -2; k <= 2; k++) planted.push([bx + k * rx * 0.34, H_GRASS + 0.02, bz + r * rz * 0.55, { tuft: true }]);
    let pi = 0;
    const grass = meadow(S, planted.length, () => planted[pi++] || null, 401, 0, undefined, bunch);

    const [sx, sz] = [0.3 * K, -7.3]; // on the hill, in front of her door
    // a jetty in the south-east, white with blue posts: the boat comes in here too (boat.js, jetty.js). Its planks begin in
    // its notch; its end stays where it always was
    {
      const N = fromJetty,
        at = N.at(N.tIn + 0.75, 0);
      jetty(S, 'dorp', at, N.u, DECK, Math.hypot(JETTY_END[0] - at[0], JETTY_END[1] - at[1]));
    }
    return {
      start: [sx, sz],
      uni: [sx - 1.1, sz + 0.1],
      shadow: { follow: 20 },
      back: BACK,
      pets: Object.values(live).map(c => c.f),
      sky: 2, // the shadow sheet follows the camera; the theatre's hills stand behind the forest
      step: e => {
        pondLook.step(e.time);
        secret.step(e);
        HOUSE.step(e);
        delivery(e.dt);
        theHut.step(e);
        theSwing.step(e);
        theSeesaw.step(e);
        theBall.step(e.dt);
        theDog.step(e);
        thePen.step(e);
        for (const c of Object.values(live)) if (!c.f.perched) c.step(e);
        for (const m of mills) m.step(e);
        theFarm.step(e);
        crow.step(e);
        theFountain.step(e);
        pigeons.step(e);
        fountainBubbles.step(e);
        for (const b of beds) b.step(e);
        bedFlowers.step(e);
        bunch.step(e);
        grass.step(e);
        for (const l of lamps) l.step(e);
        for (const b of Object.values(flies)) b.step(e);
        for (const b of benches) b.step(e);
        thorns.step(e);
        for (const q of Object.values(folk)) q.step(e);
        for (const w of wearers) w.step();
        omaKnoop.step(e);
        flipper.step(e);
        thePlane.step(e);
        theStall.step(e);
        theShop.step(e);
        for (const hh of Object.values(HOUSES)) hh.step(e);
        win.step(e);
        lady.step(e);
        cat.step(e);
        post.step(e);
        brookWade.step(e);
        theBoat.step(e);
        theWheel.step(e);
        theReeds.step(e);
        theNest.step(e);
      },
      toys: {
        duiven: pigeons,
        bellen: fountainBubbles,
        vijver: secret,
        winkel: theShop,
        kathuis: theHut,
        ...live,
        ...flies,
        ...folk,
        dolfijn: flipper,
        vliegtuig: thePlane,
        kraam: theStall,
        braam: thorns,
        pompoen: thorns,
        molen: mills[0],
        fontein: theFountain,
        bank: benches[2],
        lantaarn: lamps[0],
        tuin: beds[1],
        bos: bunch,
        gras: grass,
        boerderij: theFarm,
        huizen: HOUSES,
        ramen: win,
        postbode: post,
        dorpskat: cat,
        bootje: theBoat,
        waterrad: theWheel,
        riet: theReeds,
        nestje: theNest,
        vogelverschrikker: crow,
        wip: theSeesaw,
        swing: theSwing,
        slide: theSlide,
        dog: theDog,
        ball: {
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
          zone: [0.3 * K - 2.8, -5.5 * K + 0.9, 0.3 * K + 2.8, -6.4],
          span: 9.5,
          tall: 6.5,
          rise: 0.3
        }, // at her front door: close and low, the morning
        {
          name: 'speeltuin',
          zone: [PLAY[0] - 5.6, PLAY[1] - 3.0, PLAY[0] + 5.2, PLAY[1] + 2.6],
          span: 12,
          rise: 0.3,
          yaw: 0.2
        }, // the playground, seen a little from the east
        { name: 'vijver', zone: [pcx - 5, PLAY[1] + 2.6, pcx + 5.6, pcz + 4.4], span: 10.5, rise: 0.38, yaw: 0.22 }, // the pond: closer, looking down on the water
        { name: 'wei', zone: [PEN[0] - 0.8, PEN[1] - 0.8, PEN[2] + 0.8, PEN[3] + 1.6], span: 10, rise: 0.55 }, // the old babies' pen on the hill
        { name: 'plein', zone: [-5.2, -4.4, 7.4, 2.4], span: 12, rise: 0.26 }, // the square, the houses' fronts behind it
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
          span: 9.5,
          tall: 7,
          rise: 0.22,
          dof: 0.7,
          range: 2.2,
          play: false
        }, // the bridge to the forest: low and close behind her, the wood a wall ahead (Oscar, 2026-12-19: "when walking on the bridge to the forest, right now camera zooms out to show forest overview. but thats exactly what i dont want anymore")
        { name: 'boerderij', zone: [F[0] - 9.6, F[1] - 3.7, F[0] + 9.6, F[1] + 4.8], span: 12.5, rise: 0.34 }, // the farm in the south
        { name: 'dorp', span: 14 } // everywhere else
      ],
      spots: {
        wip: [SS[0], 0.6, SS[1]],
        bank: [5.1 - 0.4, 0.42, -3.55 + 0.13],
        swing: [SW[0], 0.55, SW[1]],
        slide: [SL[0] + 1.4, 0.85, SL[1]],
        door: [HOUSE.x, H_HIGH + 0.6, HOUSE.z + HOUSE.d / 2],
        fountain: [T(32, 41)[0], 0.5, T(32, 41)[1]]
      },
      /** named places of the old map, for tests and for the plan: where they are on this set */
      places: {
        start: [sx, sz],
        fountain: [SQ[0], SQ[1] + 2.0],
        stall: T(37, 41.8),
        swing: [SW[0], SW[1] + 0.95],
        slide: [SL[0] - 0.4, SL[1] + 0.15],
        pond: [pcx, pcz + 2.6],
        bench: [5.1, -2.75],
        pen: [(PEN[0] + PEN[2]) / 2, PEN[3] + 0.9],
        arch: T(44.5, 46.6),
        pole: [12.43, -6.39], // the zipline's mat (its post stands just past it)
        shed: [F[0] + 5.6, F[1] + 2.9],
        well: [F[0] + 0.3, F[1] - 0.8],
        rows: [F[0] - 4.6, F[1] - 0.35],
        crow: [F[0] - 7.6, F[1] + 1.0],
        north: [6 * K, -5.5 * K - 3.5],
        east: [8.3 * K + 1.9, 2.4 * K],
        thorns: [8.3 * K + 2.5, 2.4 * K],
        jetty: fromJetty.into,
        bank: [-8.2, 10.2],
        knoll: [11.2, -1.3],
        stones: [-23.6, -2.0],
        square: [SQ[0] - 2.0, SQ[1] + 1.6],
        brook: [-6.0, 7.6],
        hedgearch: [-12.6, -0.7],
        hut: [HUT[0] + 2.4, HUT[1] + 1.6],
        houses: [1.0, -3.2]
      }
    };
  }
};
