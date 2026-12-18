// The forest, as a blockout: real ground, real trees (as many as a forest has: this is the heaviest set for the phone), the
// cave's rock and the rest in grey card. Reached from the village over the north bridge, through the gate (paper.js).
// Places come from the pixel game's map (js/map.js) by T() below; shapes are cut by hand. Numbers copied, never imported.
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
import { jetty } from './jetty.js';
import { shore, meadow, bouquet, pinwheel, cabin, witchHouse, GROUND } from './props.js';
import { findSpots, inOval, plantAt, FERNCARD, TOADSTOOL, fallenLeaf } from './flora.js';
import { cardField } from './cardfield.js';
import { pineTree } from './flowercards.js';
import { musician, witch } from './folk.js';
import { PEOPLE2, PROPS2 } from './people2.js';
import { hedgehog, owl, squirrel, butterfly, deer, boars } from './critters.js';
import { owlSeek } from './owlseek.js';
import { befriend } from './companion.js';
import { way, ground } from './paths.js';
import { playTable } from './play-table.js';
import { forestLife } from './forest-life.js';
import { woodland } from './woodland.js';
import { TRAIL, mockTrail, mockArea, mockRing } from './trailmock.js';
import { crossing } from './crossing.js';
import { picnic } from './picnic.js';
import { mushroom } from './potion.js';
import { treehouse } from './treehouse.js';
import { bosLand, BACK, SPREAD } from './lands.js';
import { leafPiles } from './leafpile.js';
import { forestWake } from './boswake.js';

/** a tile of the pixel game's map -> a place on this set (0.6 of a step per tile, the middle of the forest is 0, 0) */
const K = SPREAD,
  T = (x, z) => [(x - 33) * 0.6 * K, (z - 14) * 0.6 * K],
  kk = pts => pts.map(([x, z]) => [x * K, z * K]);
const GREY = {
  path: '#e6e1d6',
  thing: '#b4afa4',
  dark: '#8f8a80',
  rock: '#bdb6c9',
  rock2: '#cbc5d6',
  mouth: '#4a4458',
  bush: '#a9b59c'
};
const H_SAND = -0.32,
  H_GRASS = 0;

export default {
  name: 'bos',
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

    /* ---------------- the land ---------------- */
    const { SAND: SAND0, GRASS: GRASS0, SAND_E, GRASS_E, bridge: BR } = bosLand();
    // where the village's bridge and the jetty come in, a notch is cut out of the island's edge, as wide as the planks and a
    // step deep, with two treads of that bridge's own wood up to the forest floor, and the way begins as wide as the planks
    // (as on the meadow, set-wei.js; Oscar: "cut out some part from the land", "make it the same color as the wooden planks
    // from the bridge", "the bridge is wider than the start of the path. thats also kinda weird").
    // [a point on land on the planks' line, out along (ux, uz), half the planks' width, their wood, the way's own width]
    const NOTCHES = [
      { c: [BR[0], BR[1] - 1], u: [0, 1], half: 0.7, wood: '#b4afa4', path: 0.85 }, // the village's bridge (set-dorp.js, deck -0.12)
      { c: [-17.1, 9.4], u: [-0.6, 0.8], half: 0.66, wood: '#a97a4e', path: 0.7 } // the jetty of round logs (jetty.js, below), out to the south-south-west so its trail leaves it heading north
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
    const unit = N => {
      const l = Math.hypot(...N.u),
        u = [N.u[0] / l, N.u[1] / l];
      return [u, [-u[1], u[0]]];
    };
    const notch = (P, N) => {
      const [u, n] = unit(N),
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
      const [u, n] = unit(N),
        ts = [-N.half, N.half].map(sv => leave(SAND0, N.c, u, n, sv).t);
      N.tIn = Math.min(...ts) - 1.0; // (one step deep, from the shore's nearer side)
      N.end = [N.c[0] + u[0] * (N.tIn - 0.02), N.c[1] + u[1] * (N.tIn - 0.02)];
      // (the forest floor's inner outline runs well inside the shore by the bridge: it is cut only where the notch reaches it)
      N.grass = [-N.half, N.half].every(sv => (leave(GRASS0, N.c, u, n, sv) || { t: -9 }).t > N.tIn + 0.05);
    }
    const SAND = NOTCHES.reduce(notch, SAND0),
      GRASS = NOTCHES.filter(N => N.grass).reduce(notch, GRASS0);
    // in each notch a little stair of two wooden treads, up from the planks to the forest floor: the planks lie at -0.12,
    // the treads at -0.06 and at the floor (Oscar: "when you cut a notch it should then be like a little staircase")
    for (const N of NOTCHES) {
      const [u, n] = unit(N),
        w = N.half - 0.03,
        at = (t, sv) => [N.c[0] + u[0] * t + n[0] * sv, N.c[1] + u[1] * t + n[1] * sv];
      [
        [N.tIn - 0.05, N.tIn + 0.3, H_GRASS],
        [N.tIn + 0.3, N.tIn + 0.6, H_GRASS - 0.06]
      ].forEach(([t0, t1, h]) => {
        const pts = [at(t0, -w), at(t1, -w), at(t1, w), at(t0, w)];
        root.add(slab(pts, h, h + 0.6, paper(N.wood), edgeMat));
        S.floor(h, pts);
      });
    }
    // the forest floor rises in low mossy banks at the back, where the tall pines stand: one the cave's rock sits in, one
    // behind the cabin, one in the north-east. Low enough to walk onto anywhere (she steps up 0.34); no way runs over them
    const RISES = [
      { pts: blob(3.06, -9.5, 4.3, 1.95, 261, 44, 0.05), h: 0.25 }, // the cave's bank: round the rock's back and sides, not its mouth
      { pts: blob(-11.8, -9.75, 4.7, 1.35, 262, 44, 0.05), h: 0.2 }, // behind the cabin and the witch's corner
      { pts: blob(12.6, -9.1, 5.0, 1.45, 263, 44, 0.05), h: 0.3 } // the north-east, behind the fawn's clearing
    ];
    const riseAt = (x, z) => {
      for (const r of RISES) if (inPoly(r.pts, x, z)) return r.h;
      return H_GRASS;
    };
    const MOSS = paper('#87a866', { map: grassMap, bump: grassBump });
    shore(S, [
      [SAND, H_GRASS, 0.87, GROUND.wood],
      [SAND_E, H_GRASS, 0.87, GROUND.wood], // (no beach round the forest: the forest floor goes right to the water. Oscar)
      ...RISES.map(r => [r.pts, r.h, r.h, MOSS])
    ]);
    // the bridge from the village is the village's (set-dorp.js): it lands in the notch at bosLand().bridge

    S.sea({ land: [SAND, SAND_E], x0: -58, x1: 62, z0: -25, z1: 19, deep: [230, 180, 0, 0], fine: 1.8 });

    /* ---------------- the cave's rock: three slabs of pale stone and a dark mouth ---------------- */
    const [rx, rz] = T(36, 6.3),
      ROCK = blob(rx, rz, 2.7, 1.15, 221, 40, 0.06);
    root.add(slab(ROCK, 1.1, 1.1, P('rock'), P('rock2')));
    root.add(slab(blob(rx - 0.15, rz - 0.1, 2.05, 0.85, 222, 36, 0.06), 1.85, 0.75, P('rock2'), P('rock')));
    root.add(slab(blob(rx + 0.2, rz - 0.2, 1.3, 0.58, 223, 30, 0.06), 2.45, 0.6, P('rock'), P('rock2')));
    const mouthZ = (() => {
      let z = rz;
      for (let v = rz; v < rz + 2; v += 0.01) if (inPoly(ROCK, rx, v)) z = v;
      return z;
    })();
    {
      const arch = [
        [-0.5, 0],
        [0.5, 0],
        [0.5, 0.55]
      ];
      for (let i = 1; i < 12; i++)
        arch.push([Math.cos((i / 12) * Math.PI) * 0.5, 0.55 + Math.sin((i / 12) * Math.PI) * 0.42]);
      arch.push([-0.5, 0.55]);
      const m = put(card(arch, 0.04, P('mouth')), rx, 0, mouthZ + 0.03);
      m.castShadow = false;
    }

    S.door('eihol', [rx - 0.6, mouthZ - 0.15, rx + 0.6, mouthZ + 0.45], [rx, mouthZ + 1.0], [0, -1]); // the dark mouth: the way into the egg's cave (set-hol.js)
    // where she can stand
    S.floor(null, ROCK);
    for (const r of RISES) S.floor(r.h, r.pts);
    S.floor(H_GRASS, GRASS);
    S.floor(H_GRASS, GRASS_E);
    S.floor(H_GRASS, SAND, 0.22);
    S.floor(H_GRASS, SAND_E, 0.22);

    /* ---------------- a wood to walk through: trails like tunnels, small clearings off them ---------------- */
    // Oscar, 2026-12-01: "there's a lot of empty space. doesnt really feel like a forest. the idea is to discover things
    // walking through the trees. the tree with the road signs also isnt really in a central area" (docs/islands/bos.md).
    // The trees fill the island from shore to shore; the trails wind through them; everybody lives in a small clearing of
    // their own off a trail, glimpsed between the trunks. The old silver beech stands in the middle, where the trails meet.
    // The trees stay where they stand, also between the camera and her (Oscar: "trees get hidden when im behind this but
    // thats exactly what i dont want. i want to feel a bit lost in the forest"), the low camera at the oak's foot too
    // (Oscar, 2026-12-02: trees disappearing "dont fucking do that", on every island).
    const laid = [];
    // (each piece lies a hair higher than the one before: two flat cards at exactly the same height flicker where they overlap)
    let layer = 0;
    const lay = (pts, c, y = H_GRASS) => {
      const up = 0.015 + layer++ * 0.003;
      const m = typeof c === 'string' ? P(c) : c;
      // (a trail's rim of moss gets a mossy cut edge: a white one read as a grey seam along the trail)
      // (a trail's rim of moss gets a mossy cut edge, a white one read as a grey seam; and the trails' earth an earthen one,
      // so where one trail's earth runs into another's, or into a landing's, they read as one piece, not one on top of another)
      const hex = m.color && m.color.getHexString();
      root.add(slab(pts, y + up, up, m, hex === '86a266' || hex === 'cbb089' ? m : whiteEdge));
      laid.push(pts);
      return pts;
    };
    const [ox, oz] = T(45, 12),
      [nx, nz] = T(16.5, 16.5),
      [ax, az] = [18.6, -5.4], // the log cabin, deep in the east wood north of the trail to the oak, its door onto a side trail (Oscar: the witch's house, the cabin and the cave were "like too close"). Nothing that matters lies north of it: in the south-west it stood between the camera and the west trail
      [tx, tz] = T(56.5, 13);
    const CR = [-0.5, 0.8], // the old beech, in the middle of the island
      [gx, gz] = [8.8, -5.6], // the picnic, off every trail between the cave's rock and the fawn's clearing, in a wide sunny glade (Oscar: "within the forest in some area surrounded by trees not with paths"; "the picknick should be in some sort of open spot")
      [hx, hz] = [26.6, 5.4], // the harpist, at the end of a little trail beyond the oak
      [hwx, hwz] = [-15.6, -3.2], // the witch's house, where the west trail ends
      [bx, bz] = [-10.4, -6.6], // the boar piglets, rooting in the deep wood at the end of a trail of their own
      BELLS = [-12.2, 5.6], // a glade of bluebells, at the end of a little trail in the south-west
      FAIRY = [13.6, 6.3], // a fairy ring of toadstools, at the end of a little trail east of the bridge's
      SQ3 = [ox + 4.1, oz - 0.45], // the third squirrel's round tree
      // the hedgehog's heap of leaves, well inside its lawn (Oscar: "the leaves are in a weird spot, at the edge of the slightly heightened patch of grass": at nx + 1.4 the heap hung over the lawn's rim)
      HEAP = [nx + 0.6, nz + 0.1];
    // the clearings: [x, z, half its width, half its depth, laid as lawn?]. No tree stands in one
    const CLEARINGS = [
      [CR[0], CR[1] + 0.2, 4.3, 3.5, false], // round the beech, its bushes and its signpost
      [rx, mouthZ + 1.0, 2.8, 1.6, false], // before the cave's mouth
      [rx - 2.3, rz + 2.6, 1.4, 2.4, false], // (and below where the owl's ledge was, on the cave's left: a pine there took her taps)
      [ax + 0.4, az + 0.6, 3.4, 2.4, false], // the cabin's
      [hwx - 0.3, hwz + 0.6, 3.4, 2.5, false], // the witch's garden (laid below in her own green)
      [nx, nz, 1.9, 1.7, true], // the hedgehog's nook
      [bx, bz + 0.8, 2.4, 1.9, true], // the boar piglets'
      [gx, gz + 0.2, 3.8, 2.7, false], // the picnic's: wide and sunny
      [gx, gz, 2.6, 1.8, true], // (its lawn)
      [ox, oz, 2.6, 2.2, true], // the fawn's
      [SQ3[0] + 0.3, SQ3[1] - 0.1, 1.3, 1.1, false], // round the squirrel's tree
      [tx - 0.2, tz + 1.2, 3.3, 2.6, false], // the oak's (its glade laid below)
      [tx - 0.6, tz + 5.2, 2.2, 1.6, false], // (and where the oak's low camera stands: a pine there filled the picture, blurred)
      [hx - 0.4, hz + 0.2, 2.5, 1.8, true], // the harpist's
      [BELLS[0], BELLS[1], 1.7, 1.3, true], // the bluebells'
      [FAIRY[0], FAIRY[1], 1.6, 1.2, true] // the fairy ring's
    ];
    lay(blob(hwx - 0.3, hwz + 0.6, 2.8, 1.9, 239, 40, 0.06), paper('#7f9e6a')); // the witch's garden
    lay(blob(tx - 0.2, tz + 2.0, 3.0, 1.9, 236, 40, 0.06), GROUND.grass); // the glade under the big oak
    CLEARINGS.forEach(([x, z, w, d, lawn], i) => lawn && lay(blob(x, z, w, d, 250 + i, 40, 0.06), GROUND.grass));
    // (Oscar, 2026-11-30: "the paths around it dont form a nice circle". The ring is a true circle, laid over the trails'
    // ends, and every trail comes in straight at it, as spokes to a hub)
    const RING = 1.75,
      spoke = (deg, r) => [CR[0] + Math.cos((deg / 180) * Math.PI) * r, CR[1] + Math.sin((deg / 180) * Math.PI) * r];
    // Every trail's rim of moss is laid first and all their earth after, so where trails meet (and where a trail leaves a
    // landing) the earth runs together into one shape with the moss only round its outside, instead of one trail's green
    // rim lying across the next one's earth (Oscar: "the connections for other paths also feel weird. like just things
    // added on top of each other instead of truly being connected")
    const RIMS = [],
      EARTH = [],
      MOSSY = paper('#86a266', { map: grassMap, bump: grassBump });
    // where a trail leaves the bridge or the jetty it is as wide as the planks, and narrows softly to its own width
    for (const N of NOTCHES) {
      const [u, n] = unit(N),
        at = (t, sv) => [N.c[0] + u[0] * t + n[0] * sv, N.c[1] + u[1] * t + n[1] * sv],
        side = [];
      for (let k = 0; k <= 8; k++) {
        const f = k / 8,
          e = f * f * (3 - 2 * f); // (a soft curve in, not a straight funnel)
        side.push([N.tIn - 0.05 - f * 1.3, N.half - 0.03 + (N.path / 2 - (N.half - 0.03)) * e]);
      }
      // (with the trail's own rim of moss round it, so the trail and its wide start are one piece: Oscar, at the jetty, "the
      // normal path with the green sides is like on top of some part without green sides and like at a very sharp weird angle")
      const flare = [...side.map(([t, h]) => at(t, h)), ...[...side].reverse().map(([t, h]) => at(t, -h))];
      const rim = [...side.map(([t, h]) => at(t, h + 0.16)), ...[...side].reverse().map(([t, h]) => at(t, -h - 0.16))];
      // (?trail=<kind>: a mock-up of another kind of trail, trailmock.js; the trees keep off the same ground either way)
      if (TRAIL !== 'now') {
        laid.push(rim);
        EARTH.push(() => mockArea(TRAIL, root, flare, [at(N.tIn - 0.05, 0), at(N.tIn - 1.0, 0)], N.path, H_GRASS));
      } else {
        RIMS.push(rim);
        EARTH.push(() => lay(flare, ground('trail')));
      }
      N.way = at(N.tIn - 1.0, 0); // (the trail starts inside the flare's narrow end)
      N.on = at(N.tIn - 2.2, 0); // (and runs on straight along the planks' line before it bends)
    }
    const [fromBridge, fromJetty] = NOTCHES.map(N => N.way),
      [onBridge, onJetty] = NOTCHES.map(N => N.on);
    const trail = (line, w, seed) => {
      if (TRAIL !== 'now') {
        laid.push(ribbon(line, w + 0.32, seed + 1, 0.16));
        return EARTH.push(() => mockTrail(TRAIL, root, line, w, seed, H_GRASS));
      }
      RIMS.push(ribbon(line, w + 0.32, seed + 1, 0.16));
      // (the trail's own rim is already in RIMS: paths.js way lays one first, skip it here)
      const noRim = (pts, m, y) => (m.color && m.color.getHexString() === '86a266' ? null : lay(pts, m, y));
      EARTH.push(() => way(root, noRim, line, w, seed, 'trail'));
    };
    // the main trail: from the bridge up through the wood to the beech
    trail([fromBridge, onBridge, [7.6, 8.0], [6.0, 5.4], [4.0, 3.6], spoke(48, 2.75), spoke(48, 1.45)], 0.85, 234);
    // north, up to the cave's mouth
    // (it leaves the ring to the north-east and bends back to the mouth: straight north of the beech she walked behind its
    // crown, seen from the camera)
    trail([spoke(-40, 1.45), spoke(-40, 2.45), [4.6, -2.6], [4.6, -4.4], [rx + 0.5, mouthZ + 0.35]], 0.75, 235);
    // west, winding through the wood to the witch's garden
    trail(
      [spoke(186, 1.45), spoke(186, 2.45), [-3.6, 0.6], [-6.2, -0.4], [-8.4, -1.9], [-11.0, -2.5], [-13.1, -2.8]],
      0.75,
      242
    );
    // a trail of the boar piglets' own, north out of the west trail into the deep wood: it ends where they root
    trail(
      [
        [-8.6, -2.0],
        [-9.4, -3.2],
        [bx + 0.4, bz + 2.6]
      ],
      0.6,
      247
    );
    // the bluebells' glade: a little trail south-west out of the west trail, ending in it
    trail(
      [
        [-5.4, -0.2],
        [-6.8, 1.6],
        [-9.0, 3.4],
        [BELLS[0] + 1.4, BELLS[1] - 0.6]
      ],
      0.55,
      248
    );
    // north out of the east trail, up to the cabin's door
    trail(
      [
        [16.9, 1.05],
        [17.9, -1.2],
        [ax, az + 1.75]
      ],
      0.6,
      246
    );
    // east, through the wood past the fawn's clearing to the glade under the oak
    trail(
      [
        spoke(-6, 1.45),
        spoke(-6, 2.45),
        [6.2, -0.1],
        [8.8, 0.7],
        [11.6, 1.05],
        [14.8, 1.2],
        [17.6, 0.95],
        [20.45, 0.95]
      ],
      0.75,
      243
    );
    trail(
      [
        [24.6, 2.75],
        [25.4, 3.8],
        [hx - 0.9, hz - 0.5]
      ],
      0.55,
      249
    ); // and on from the oak's glade to the harpist, tucked away
    // the fairy ring: a little trail east out of the main one, to a ring of toadstools in the wood
    trail(
      [
        [6.7, 6.6],
        [8.9, 7.3],
        [11.2, 7.0],
        [FAIRY[0] - 1.3, FAIRY[1] + 0.1]
      ],
      0.55,
      251
    );
    // from the jetty north, past the hedgehog's nook, to the witch's pot
    trail([fromJetty, onJetty, [-16.9, 6.6], [-18.4, 4.6], [-19.4, 2.6], [-19.3, 0.6], [-18.0, -1.32]], 0.7, 244);
    for (const pts of RIMS) lay(pts, MOSSY);
    for (const f of EARTH) f();
    if (TRAIL !== 'now') {
      laid.push(blob(CR[0], CR[1], RING, RING, 239, 56, 0), blob(CR[0], CR[1], 1.0, 1.0, 241, 44, 0));
      mockRing(TRAIL, root, CR[0], CR[1], RING, 239, H_GRASS);
    } else {
      lay(blob(CR[0], CR[1], RING, RING, 239, 56, 0), ground('trail')); // the ring of earth round the beech
      lay(blob(CR[0], CR[1], 1.0, 1.0, 241, 44, 0), GROUND.grass); // (moss in the middle, round its roots)
    }

    /* ---------------- things: the cabin, the beech and the bushes somebody hides in, the big oak with the treehouse ---------------- */
    const theCabin = cabin(S, ax, H_GRASS, az); // a cabin of logs where the pixel game had the atelier (Oscar: a log cabin, not a normal house)
    // the old beech, its signpost and the bushes round the clearing, for hide and seek (crossing.js; they were grey balls)
    const BUSHES = [
      [-80, 3.0, 2.4],
      [-130, 3.0, 2.4],
      [152, 3.1, 2.4],
      [100, 3.1, 2.5]
    ].map(([a, rx2, rz2]) => [
      CR[0] + Math.cos((a / 180) * Math.PI) * rx2,
      CR[1] + Math.sin((a / 180) * Math.PI) * rz2
    ]);
    const cross = crossing(S, CR, BUSHES);
    const theTree = treehouse(S, tx, tz); // the big oak and its treehouse (treehouse.js)
    // a tree each for the two squirrels that live away from the oak (planted first, so no pine grows into them)
    S.lollipop(ax + 2.6, az - 0.4, H_GRASS, 0.7, '#7fa676', '#a3c08c', 480, 1.5);
    S.lollipop(SQ3[0] + 0.5, SQ3[1] - 0.2, H_GRASS, 0.65, '#93b071', '#b3c98d', 481, 1.4);

    /* ---------------- the trees: the wood, from shore to shore ---------------- */
    // where the tests and the toys stand her: kept clear of trunks
    const KEEP = [
      [nx + 2.6, nz + 0.4],
      [nx + 1.2, nz + 0.4],
      [tx - 2.6, tz + 1.7],
      [tx - 1.4, tz + 2.7],
      [ax + 1.5, az + 2.7],
      [hx - 2.1, hz + 1.2],
      [gx + 1.4, gz + 2.7],
      [hwx - 3.2, hwz + 3.15]
    ];
    const inClearing = (x, z, pad = 0) =>
      CLEARINGS.some(([cx2, cz2, w, d]) => ((x - cx2) / (w + pad)) ** 2 + ((z - cz2) / (d + pad)) ** 2 < 1);
    const treeOk = (x, z) => {
      const on = inPoly(GRASS, x, z) ? GRASS : inPoly(GRASS_E, x, z) ? GRASS_E : null;
      if (
        !on ||
        edgeDist(on, x, z) < 0.6 ||
        inPoly(ROCK, x, z) ||
        edgeDist(ROCK, x, z) < 0.7 ||
        inClearing(x, z, 0.25) ||
        laid.some(o => inPoly(o, x, z) || edgeDist(o, x, z) < 0.6) || // (a trail runs between trunks, never under one)
        RISES.some(r => edgeDist(r.pts, x, z) < 0.5) || // (on a bank or off it, never on its edge)
        Math.hypot(x - BR[0], z - (BR[1] - 1.5)) < 2.2 // (the bridge's landing stays open)
      )
        return false;
      if (KEEP.some(([px, pz]) => Math.hypot(x - px, z - pz) < 1.0)) return false;
      return !S.solids.some(s => Math.hypot(s.x - x, s.z - z) < 1.15);
    };
    // a jittered grid over the whole island: every spot that may hold a tree gets one, about 1.6 apart
    const R = rng(271),
      GAP = 1.6,
      PINES = ['#5f8665', '#6f9670', '#547a5c', '#7fa676'];
    // every spot where she walks or stands: the trails' and the clearings' outlines, sampled
    const NEAR = [
      ...laid.flatMap(o => o.filter((_, i) => i % 3 === 0)),
      ...CLEARINGS.flatMap(([x, z, w, d]) =>
        [0, 1, 2, 3, 4, 5, 6, 7].map(k => [x + Math.cos(k * 0.785) * w, z + Math.sin(k * 0.785) * d]).concat([[x, z]])
      )
    ];
    // the owl's hide and seek by night (owlseek.js, Oscar 2026-12-03): four hiding places in the wood west of the cave,
    // each a hop out of the picture from the last, and her nest in an old hollow tree in a nook of pines behind the cave
    // (it was by the oak, out in the open near the harp: "it needs to be a more secret-like spot")
    // (every hop goes sideways and lands just out of the picture, measured at 750 x 313 from where she found her: the
    // camera looks far to the north, so a place north of her was still in the picture, and twice as far was a long walk.
    // East behind the picnic, west below the cave, west past the beech's ring, west again towards the hedgehog's nook;
    // only the last flight, home, goes north (and the hint's stars show the way there too). Not north of the witch's
    // house, which stood between the camera and her, not in the nest's view from the south, and not by the boars' trail,
    // behind a wall of pines from the camera)
    const OWL_HIDES = [
        [12.6, -7.2, 'stone'],
        // (up in a pine of the wood here, the one nearest this spot: a stump stood here for her, "ugly", Oscar)
        [2.6, -3.2, 'pine'],
        [-5.0, -2.0, 'log'],
        [-13.5, 1.5, 'fern']
      ],
      NEST = [-5.4, -9.7];
    // (no pine on a hiding place or between it and the camera, and none in the nest's nook or its narrow way in from the
    // south. Left out after the dice are thrown, like the one below her ledge, so no other pine moves)
    // (the camera's side widens as it goes: it looks a little from the side as often as straight on)
    const toCam = (x, z, qx, qz, far) => z > qz && z < qz + far && Math.abs(x - qx) < 0.9 + (z - qz) * 0.35;
    const owlClear = (x, z) =>
      OWL_HIDES.some(
        ([qx, qz, kind]) => kind !== 'pine' && (Math.hypot(x - qx, z - qz) < 1.3 || toCam(x, z, qx, qz, 3.0))
      ) ||
      ((x - NEST[0]) / 1.8) ** 2 + ((z - NEST[1] - 0.4) / 1.5) ** 2 < 1 ||
      ((x - NEST[0]) / 1.5) ** 2 + ((z - NEST[1] - 1.9) / 1.3) ** 2 < 1 ||
      toCam(x, z, NEST[0], NEST[1] + 2, 5.2);
    const deepWood = cardField(S, {
      pine: {
        w: 220,
        h: 380,
        size: 1,
        n: 12,
        res: 1.2,
        draw: (g, v) => pineTree(PINES[Math.floor(v / 3)], v % 3).draw(g)
      }
    });
    let n = 0,
      nDeep = 0;
    const loosePines = [];
    for (let gz2 = -14; gz2 < 14; gz2 += GAP * 0.87)
      for (let gx2 = -26 + ((Math.round(gz2 / GAP) % 2) * GAP) / 2; gx2 < 34; gx2 += GAP) {
        const x = gx2 + (R() - 0.5) * 0.9,
          z = gz2 + (R() - 0.5) * 0.8;
        if (!treeOk(x, z)) continue;
        // (tall at the back, where the island rises; smaller towards the south shore, which is the camera's side)
        const back = Math.max(0, Math.min(1, (6 - z) / 16)),
          h = 1.3 + back * 1.3 + R() * 0.7;
        // (none below the owl's ledge on the cave's right either. Left out here, after the dice are thrown, and not as a
        // clearing: one more clearing changed every throw after it and moved every pine on the island)
        if (((x - rx - 2.3) / 1.65) ** 2 + ((z - rz - 2.6) / 2.65) ** 2 < 1 || owlClear(x, z) ||
            toCam(x, z, ...BELLS, 3.4) || toCam(x, z, ...FAIRY, 3.8) || toCam(x, z, ...HEAP, 3.6)) {
          n++;
          continue;
        }
        // a pine that can never stand between the camera (in the south) and her is a plain card in one piece with all the
        // others (one draw, for the phone); only the pines just south of where she walks are trees of their own, which a
        // shot takes away while they stand in front of her
        const deep = !NEAR.some(([px, pz]) => Math.abs(px - x) < 1.2 && pz < z + 0.5 && pz > z - 3.8);
        if (deep) {
          const H = 0.35 + h * 0.9;
          deepWood.add('pine', x, riseAt(x, z), z, {
            v: (n % 4) * 3 + (Math.floor(Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453)) % 3),
            scale: H,
            flip: false
          });
          S.solid({ x, z, r: 0.32 });
          nDeep++;
        } else loosePines.push(S.pine(x, z, riseAt(x, z), h, PINES[n % 4])); // pines, small and tall (the round trees are the village's)
        n++;
      }
    deepWood.build();
    // (the owl's pine: the wood's own pine nearest the spot, given to her hide and seek)
    for (const q of OWL_HIDES)
      if (q[2] === 'pine') {
        const t = loosePines.reduce((a, b) => (Math.hypot(b.x - q[0], b.z - q[1]) < Math.hypot(a.x - q[0], a.z - q[1]) ? b : a));
        q[0] = t.x;
        q[1] = t.z;
        q[3] = t;
      }
    // the nest's nook: pines close round its back and sides (some stood there already), its way in from the south open
    for (const [x, z, h] of [
      [-7.4, -9.7, 2.2],
      [-5.6, -11.7, 2.4]
    ])
      if (!S.solids.some(q => Math.hypot(q.x - x, q.z - z) < 1.0)) S.pine(x, z, riseAt(x, z), h, PINES[2]);
    console.log('TREES', n, nDeep);

    // the forest's own floor (flora.js): ferns, toadstools, fallen leaves, and a few flowers to pick, no tufts. Planted, not
    // scattered (docs/plan/look.md): beds of ferns and carpets of fallen leaves among the trunks, fairy rings in the shade, a glade of
    // bluebells at the end of its own little trail and a few on the back rims of the clearings where somebody lives
    const spotAt = (x, z) => {
        const on = inPoly(GRASS, x, z) ? GRASS : inPoly(GRASS_E, x, z) ? GRASS_E : null;
        if (
          !on ||
          edgeDist(on, x, z) < 0.3 ||
          inPoly(ROCK, x, z) ||
          edgeDist(ROCK, x, z) < 0.25 ||
          (Math.abs(x - ax) < 1.5 && Math.abs(z - az) < 1.2) ||
          RISES.some(r => edgeDist(r.pts, x, z) < 0.2) ||
          S.solids.some(q => Math.hypot(q.x - x, q.z - z) < 0.45)
        )
          return null;
        if (laid.some(o => edgeDist(o, x, z) < 0.35)) return null; // (never astride a path's edge: ferns grew onto them)
        return [x, riseAt(x, z) + (laid.some(o => inPoly(o, x, z)) ? 0.018 : 0), z];
      },
      okAt = (x, z) => !!spotAt(x, z),
      inWood = (x, z) => okAt(x, z) && !inClearing(x, z, 0.3),
      anywhere = R2 => [-25 + R2() * 58, -13 + R2() * 26],
      FR = rng(403);
    const fernBeds = findSpots(FR, 30, 3.0, anywhere, inWood),
      rings = findSpots(FR, 6, 5, anywhere, inWood, fernBeds),
      carpets = findSpots(FR, 14, 3.4, anywhere, inWood, rings),
      bells = [BELLS, [gx + 0.3, gz - 2.2], [FAIRY[0] + 0.2, FAIRY[1] - 1.7]]; // (none by the nook: there they stood between her and the witch)
    // the ferns and the fairy rings' toadstools cut from paper, all of them one piece (cardfield.js)
    const shrooms = cardField(S, { toadstool: TOADSTOOL, fern: FERNCARD }),
      TR = rng(404);
    for (const [cx, cz] of fernBeds)
      for (const [x, z] of inOval(FR, cx, cz, 1.0, 0.7, 8, 0.3, inWood)) {
        const at = spotAt(x, z);
        if (at) shrooms.add('fern', at[0], at[1], at[2], { scale: 0.8 + TR() * 0.45 });
      }
    for (const [cx, cz] of rings)
      for (let i = 0, k = 7; i < k; i++) {
        const at = spotAt(
          cx + Math.cos((i / k) * 6.283) * 0.55,
          cz + Math.sin((i / k) * 6.283) * 0.42
        );
        if (at) shrooms.add('toadstool', at[0], at[1], at[2], { scale: 0.75 + TR() * 0.4 });
      }
    shrooms.build();
    plantAt(
      S,
      carpets.flatMap(([cx, cz]) => inOval(FR, cx, cz, 1.1, 0.75, 11, 0.16, okAt).map(([x, z]) => spotAt(x, z))),
      405,
      fallenLeaf
    );
    const flowers = bells.flatMap(([cx, cz]) =>
      inOval(FR, cx, cz, 1.2, 0.7, 12, 0.26, okAt).map(([x, z, rr]) => [
        ...spotAt(x, z),
        { kind: 'spike', col: '#bba6ea', big: 1.25 - rr * 0.35 }
      ])
    );
    let fi = 0;
    const bunch = bouquet(S),
      grass = meadow(S, flowers.length, () => flowers[fi++] || null, 402, 0, ['#7a9a5c', '#8fae6e', '#6f9057'], bunch);

    // who lives here (critters.js): the shy hedgehog in the nook, the owl asleep on the cave's ledge, the squirrel at the oak
    const live = {
      egel: hedgehog(S, nx - 0.75, nz + 0.35),
      // (on the cave's right, Oscar 2026-12-02: "make it sit on the right side of the cave", so her thought bubble floats
      // out over the grass beside the rock and not into it)
      uil: owl(S, rx + 1.6, rz + 0.75, 1.1),
      eekhoorn: squirrel(S, tx - 0.8, tz + 0.6, 1.4, 'eekhoorn', [tx, tz - 0.15, 0.5]),
      // more of the forest's own (Oscar: deer, boar, squirrels): a shy fawn that grazes in the orchard, a row of boar piglets rooting in the west, two more squirrels
      hert: deer(S, [
        [ox - 0.4, oz + 0.2],
        [ox + 2.6, oz - 2.4],
        [ox - 2.4, oz + 1.0]
      ]),
      zwijn: boars(S, bx, bz),
      eekhoorn2: forestLife(S, [
        [4, 3.6], [2.4, 2.45], [2.1, 0.3], [5.4, 0], [8.8, 0.7], [14.8, 1.2],
        [17.9, -1.2], [ax, az + 1.75], [ax + 3.1, az - 0.2]
      ], (x,z) => (inPoly(GRASS, x,z) || inPoly(GRASS_E,x,z)) && !inPoly(ROCK,x,z) && !inClearing(x,z,0.12)) ,
      eekhoorn3: squirrel(S, SQ3[0], SQ3[1], 1.2, 'eekhoorn3', [SQ3[0] + 0.5, SQ3[1] - 0.2, 0.1])
    };
    // her feather at night: hide and seek through the wood to her nest in the old hollow tree (owlseek.js); the lantern
    // finds fireflies, glowing toadstools and a fox's eyes on the way
    const hoots = owlSeek(S, live.uil, {
      hides: OWL_HIDES,
      nest: NEST,
      sights: [
        [7.4, -2.6, 'vuurvliegjes'],
        [-6.4, -2.9, 'paddenstoelen'],
        [-8.6, -9.3, 'vos']
      ]
    });
    befriend(S, live.hert, {
      byTap: false,
      isFriend: (
        st => () =>
          st().mode === 'friend'
      )(live.hert.state),
      own: false,
      speed: 2.4,
      gap: 1.4
    }); // the forest's companion: the fawn, once it has come to her (she waits quietly), comes along (companion.js)
    // the picnic in the clearing: she sits down and the hedgehog and the squirrel come and sit with her (picnic.js); butterflies about
    // the witch's house in her own corner (laid above, before the trees: Oscar, "she needs her own little house")
    const house = witchHouse(S, hwx, H_GRASS, hwz);
    for (const [cx, cz] of [
      [hx + 0.6, hz - 0.4],
      [nx - 1.0, nz - 0.6],
      [ox + 1.4, oz - 1.2],
      [gx + 1.6, gz - 0.8]
    ])
      S.coinAt(cx, cz); // coins lying about: in the harp's glade, the nook, the orchard, the picnic's glade
    const heks = witch(S, hwx - 2.0, hwz + 1.5, house); // the witch and her pot, outside her door, left of it (folk.js)
    // the harpist sits in the fairy ring by the bridge, among its singing toadstools, where she comes into the forest
    // (Oscar, 2026-12-18: the forest's harp plan, docs/islands/bos-harp-plan.md). His old glade by the shore stays as it
    // was, a quiet sunny lawn with its coin: taking its clearing away would move every pine on the island
    const HARPIST = [FAIRY[0], FAIRY[1] + 0.1];
    const harp = musician(S, 'harpist', PEOPLE2.harpist, PROPS2.noot2, HARPIST[0], HARPIST[1], {
      sound: () => S.sfx.song('twinkle', 'harp'),
      play: [0, 1],
      rest: 0,
      end: 3,
      from: [0.33, 1.0],
      sink: 0.09,
      solid: 0.5,
      loop: 4.6,
      rim: [FAIRY[0], FAIRY[1], 2.5, 1.8], // (round the fairy ring: they sit round its rim, outside its toadstools)
      guests: () => [live.egel, live.eekhoorn, live.eekhoorn2, live.eekhoorn3, live.hert, live.zwijn]
    }); // she sits and listens, and all the forest's animals come and sit round the harp (not the owl on her ledge)   // (folk.js)
    const thePicnic = picnic(S, gx - 0.1, H_GRASS + 0.02, gz + 0.1, [live.egel, live.eekhoorn]);
    const flies = {
      vlinder1: butterfly(S, BELLS[0] + 0.4, BELLS[1] - 0.3, 'v1'),
      vlinder2: butterfly(S, ox, oz + 0.3, 'v2', '#bba6ea', '#f6efe2')
    };

    jetty(S, 'bos', [-17.7, 10.2], [-0.6, 0.8]); // a jetty of round logs in the west: the boat comes in here too (boat.js, jetty.js)
    // the red mushroom with white dots the witch's shrinking potion wants: once she has asked for it, the boar piglets root it
    // up (potion.js). (It used to stand in the clearing where the paths meet, found before the witch was ever met. Oscar)
    const theShroom = mushroom(S, live.zwijn);
    // leaf piles at the forest's entrance, on the open lawn where the bridge from the village lands (Oscar 2026-12-17: "put
    // them at the forest entrance though thats a nicer place", now the basket and the sticks are gone from there). They
    // were on the picnic's lawn and in the fawn's orchard first; pines in front hid them elsewhere. One each side of the way
    // up from the bridge, a few steps in from the shore. Walk into one and the leaves fly (leafpile.js)
    const leaves = leafPiles(
      S,
      [
        // (well up from the shore: Oscar, "dont put the leaves so close to the water")
        [BR[0] + 1.4, BR[1] - 2.6, 46],
        [BR[0] - 1.5, BR[1] - 3.0, 44],
        // (the hedgehog's heap in its nook, higher and wider: it dives under it, woodland.js)
        [...HEAP, 40, 1.35]
      ],
      riseAt,
      (x, z) => inPoly(GRASS, x, z) || inPoly(GRASS_E, x, z)
    );
    // The owl's hiding tree keeps its own tap.
    const wood = woodland(S, loosePines.filter(t => !OWL_HIDES.some(q => q[3] === t)), FAIRY, riseAt, {
      hedgehog: live.egel, nook: [nx, nz], heapAt: HEAP, butterfly: flies.vlinder1, squirrel: live.eekhoorn3, orchard: SQ3, leaves, heap: 2
    });
    const table = playTable(S, [live.eekhoorn.f, live.eekhoorn2.f, live.eekhoorn3.f, live.egel.f, live.hert.f]);
    // the landing glade asleep until the harpist's strings are found and his music wakes it (boswake.js; the plan:
    // docs/islands/bos-harp-plan.md). Made last, after every throw of the dice, so nothing else on the island moves
    const wake = forestWake(S, {
      harp,
      wood,
      leaves,
      pileI: 1,
      pileAt: [BR[0] - 1.5, BR[1] - 3.0],
      trees: loosePines.filter(t => !OWL_HIDES.some(q => q[3] === t) && !t.onShake),
      ground: riseAt,
      land: (x, z) => S.land(...S.at([x, z])),
      beech: CR
    });
    return {
      table,
      step: e => {
        wood.step(e);
        leaves.step(e);
        hoots.step(e);
        cross.step(e);
        theShroom.step(e);
        for (const c of Object.values(live)) {
          if (c.f.perched && S.playing()) table.releaseGuest(c.f);
          if (!c.f.perched || c === live.eekhoorn2) c.step(e);
        }
        for (const b of Object.values(flies)) b.step(e);
        bunch.step(e);
        grass.step(e);
        shrooms.step(e);
        harp.step(e);
        heks.step(e);
        house.step(e);
        theTree.step(e);
        theCabin.step(e);
        thePicnic.step(e);
        wake.step(e);
      },
      toys: {
        woodland: wood,
        bladeren: leaves,
        playTable: table,
        ...live,
        ...flies,
        uilroep: hoots,
        heks,
        verstoppertje: cross,
        rodepaddenstoel: theShroom,
        harpist: harp,
        boswakker: wake,
        boomhut: theTree,
        picknick: thePicnic,
        hut: theCabin,
        bos: bunch,
        gras: grass
      },
      start: [BR[0] - 0.3, BR[1] - 2.2],
      uni: [BR[0] + 0.6, BR[1] - 1.6],
      shadow: { follow: 20 },
      back: BACK,
      sky: 2,
      // Each area of the forest is a room with a camera of its own, nearly still while she is in it, each its own height,
      // turn and closeness (Oscar, 2026-12-18: "like the candy island, the forest should feel like it has separate areas
      // ... we oculd use camera angles to make areas feel more distinct"; docs/islands/bos-harp-plan.md, its cameras
      // table). Between the rooms the follow camera, `bos`, as before. Every shot was computed against the island's
      // trunks and then seen in the game at 750 x 313 (docs/islands/bos-cameras-*.jpg). `fx`/`fz` well under 1: the
      // camera leans after her a little, so she never walks out of the picture; `min` 3 lets a narrow one come close
      shots: [
        {
          name: 'elfenkring',
          zone: [FAIRY[0] - 2, FAIRY[1] - 1.5, FAIRY[0] + 2, FAIRY[1] + 2],
          ax: FAIRY[0], az: FAIRY[1], fx: 0.65, fz: 0.65, span: 8, tall: 6, rise: 0.48
        },
        // where she lands from the village: level, close, looking north over the leaf piles to the glade's edge
        {
          name: 'ingang',
          zone: [3.0, 5.6, 12.0, 12.5],
          ax: 7.4, az: 8.0, fx: 0.5, fz: 0.3, lag: 0.4, span: 9, tall: 6.5, rise: 0.3, riseTall: 0.45
        },
        // the beech: from higher up, looking down on the ring and its ways round it like a star
        {
          name: 'kruispunt',
          zone: [CR[0] - 3.6, CR[1] - 3.0, CR[0] + 3.6, CR[1] + 3.0],
          ax: CR[0] + 0.2, az: CR[1] + 0.6, fx: 0.2, fz: 0.2, span: 8.5, tall: 6.5, rise: 0.7, riseTall: 0.8
        },
        // the cave's hollow, from the east, side on (Oscar, 2026-12-18, after the pictures: "Yes, cave from east"): the
        // rock's flank, the owl in profile on her ledge, the mouth at its left end. The forest's one bold turn, so the
        // stick keeps its old 'up' while it stays pushed (paper.js, `hold`)
        {
          name: 'grot',
          zone: [0.6, -7.0, 6.0, -3.2],
          ax: 4.0, az: -5.4, fx: 0.7, fz: 0.3, lag: 0.7, span: 10, tall: 7, rise: 0.35, riseTall: 0.5, yaw: 1.3, ly: 0.9,
          hold: true
        },
        // the picnic: high, looking down into a sunny bowl
        {
          name: 'picknick',
          zone: [6.2, -7.8, 12.0, -3.6],
          ax: 8.8, az: -5.0, fx: 0.2, fz: 0.2, span: 10, tall: 7, rise: 0.8, riseTall: 0.9, yaw: -0.2
        },
        // the fawn's glade: through the glade's southern trunks, as if peeking at the shy fawn
        {
          name: 'hert',
          zone: [9.8, -3.5, 14.6, -0.3],
          ax: 11.8, az: -2.2, fx: 0.3, fz: 0.2, span: 8.5, tall: 6.5, rise: 0.5, riseTall: 0.65, yaw: -0.2, ly: 0.3
        },
        // the owl's nest: tight, low and soft at the edges
        {
          name: 'uilennest',
          zone: [-6.8, -10.6, -4.0, -7.6],
          ax: -5.4, az: -9.0, fx: 0.3, fz: 0.3, span: 6.5, tall: 5, rise: 0.15, riseTall: 0.3, yaw: 0.2, ly: 0.6,
          dof: 1.6, min: 3
        },
        // the witch's garden, turned: her house at an angle, the pot in front
        {
          name: 'heks',
          zone: [-19.3, -5.1, -12.5, -0.1],
          ax: -15.6, az: -2.0, fx: 0.25, fz: 0.25, span: 10.5, tall: 7.5, rise: 0.45, riseTall: 0.6, yaw: -0.4
        },
        // the hedgehog's nook: level, the witch's house behind
        {
          name: 'egel',
          zone: [-18.7, 0.9, -14.9, 4.3],
          ax: -16.8, az: 2.8, fx: 0.3, fz: 0.3, span: 8, tall: 6, rise: 0.3, riseTall: 0.45, min: 3
        },
        {
          name: 'klokjes',
          zone: [BELLS[0] - 2, BELLS[1] - 2, BELLS[0] + 2, BELLS[1] + 2],
          ax: BELLS[0], az: BELLS[1], fx: 0.65, fz: 0.65, span: 7, tall: 6, rise: 0.85
        },
        // the boar piglets (low was wanted, but the pines south of them hid her at every spot below rise 0.5)
        {
          name: 'zwijnen',
          zone: [-12.8, -7.7, -8.0, -3.9],
          ax: -10.4, az: -5.4, fx: 0.3, fz: 0.3, span: 7.5, tall: 5.5, rise: 0.5, riseTall: 0.65, yaw: 0.2, ly: 0.2,
          min: 3
        },
        // the cabin's clearing, turned from the south-east
        {
          name: 'hut',
          zone: [15.6, -7.2, 22.4, -2.4],
          ax: 18.8, az: -4.0, fx: 0.3, fz: 0.3, span: 9, tall: 6.5, rise: 0.5, riseTall: 0.65, yaw: -0.4
        },
        {
          name: 'eik',
          zone: [tx - 2.4, tz + 0.5, tx + 2.4, tz + 3.6],
          ax: tx,
          az: tz + 1.1,
          fx: 0.55,
          fz: 0.5,
          lag: 1,
          span: 9.5,
          tall: 7,
          min: 3,
          rise: -0.16,
          riseTall: -0.12,
          ly: 1.4,
          yaw: -0.25,
          dof: 1.2,
          range: 1.4
        }, // at the oak's foot the camera is already low on the grass, looking up at the treehouse
        // the old harp glade by the shore: low, from over the sea
        {
          name: 'oudeharp',
          zone: [23.7, 3.8, 28.7, 7.4],
          ax: 26.2, az: 5.4, fx: 0.2, fz: 0.2, span: 9, tall: 6.5, rise: 0.2, riseTall: 0.35
        },
        { name: 'bos', span: 13, rise: 0.3 } // (trees stay where they stand, also in front of her: Oscar, "i want to feel a bit lost in the forest")
      ],
      spots: { grot: [rx, 0.6, mouthZ] },
      places: {
        start: [BR[0] - 0.3, BR[1] - 2.2],
        hert: [ox - 0.4, oz + 2.4],
        zwijn: [bx, bz + 1.8],
        picnic: [gx - 0.2, gz + 1.3],
        witch: [hwx - 2.3, hwz + 2.85],
        harp: [HARPIST[0], HARPIST[1] + 1.3],
        clearing: [CR[0] + 0.3, CR[1] + 1.4],
        crossing: [CR[0] + 0.3, CR[1] + 1.4],
        grot: [rx, mouthZ + 0.5],
        // (on the grass right of the cave, below the owl's ledge: the story book's owl point; at the mouth the pine hides her)
        owl: [rx + 1.9, mouthZ + 1.6],
        atelier: [ax, az + 2.3],
        fairy: [FAIRY[0], FAIRY[1] + 1.6],
        orchard: [ox, oz],
        nook: [nx, nz],
        oak: [tx, tz + 1.1]
      }
    };
  }
};
