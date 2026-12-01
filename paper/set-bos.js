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
import { musician, witch } from './folk.js';
import { PEOPLE2, PROPS2 } from './people2.js';
import { hedgehog, owl, squirrel, butterfly, deer, boars } from './critters.js';
import { owlHoots } from './feathers.js';
import { befriend } from './companion.js';
import { way, ground } from './paths.js';
import { crossing } from './crossing.js';
import { picnic } from './picnic.js';
import { mushroom } from './potion.js';
import { treehouse } from './treehouse.js';
import { bosLand, BACK, SPREAD } from './lands.js';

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
      { c: [-16.83, 9.7], u: [-0.866, 0.5], half: 0.66, wood: '#a97a4e', path: 0.7 } // the jetty of round logs (jetty.js, below)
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

    /* ---------------- clearings and paths, cut by hand ---------------- */
    const laid = [];
    // (each piece lies a hair higher than the one before: two flat cards at exactly the same height flicker where they overlap)
    let layer = 0;
    const lay = (pts, c, y = H_GRASS) => {
      const up = 0.015 + layer++ * 0.003;
      const m = typeof c === 'string' ? P(c) : c;
      // (a trail's rim of moss gets a mossy cut edge: a white one read as a grey seam along the trail)
      root.add(slab(pts, y + up, up, m, m.color && m.color.getHexString() === '86a266' ? m : whiteEdge));
      laid.push(pts);
      return pts;
    };
    const [cx, cz] = T(30, 12.5),
      [ox, oz] = T(45, 12),
      [nx, nz] = T(16.5, 16.5),
      [ax, az] = T(23.5, 8);
    // the rooms that lie off every trail: the picnic's glade, the harp's glade, the witch's garden (laid first, flat on the
    // floor: what is laid later lies a hair higher)
    // the picnic's glade: off every trail, in the trees north-east of the beech, between the cave's rock and the fawn's
    // clearing, with pines behind it and on both sides and open only towards the camera (Oscar, 2026-11-27: "it should be
    // more like within the forest in some area surrounded by trees not with paths"). Nothing lies north of it but the deep
    // wood, so its trees stand in front of nobody else's picture (south-west of the beech they stood at the foot of the
    // pictures at the cabin's door and at the beech)
    const [gx, gz] = [9.2, -5.2];
    lay(blob(gx, gz, 2.2, 1.6, 237, 40, 0.06), GROUND.grass);
    const [hx, hz] = [26.6, 5.4],
      oakX = T(56.5, 13)[0] - 0.6;
    lay(blob(hx, hz, 2.1, 1.5, 238, 36, 0.06), GROUND.grass);
    const [hwx, hwz] = [-15.6, -3.2];
    lay(blob(hwx - 0.3, hwz + 0.6, 2.8, 1.9, 239, 40, 0.06), paper('#7f9e6a'));
    // The forest is a dark pine wood with sunny rooms in it (paper/islands/bos.md): each room a clearing where somebody lives,
    // joined by trodden trails that all start at the ring round the old silver beech. No stepping stones across the moss: a
    // trail goes from somewhere to somewhere, and the trees stand in stands between the rooms, not sprinkled evenly.
    // the crossing (crossing.js): a ring of trodden earth round the old beech, and every trail starts at the ring
    const CR = [-2.9, -1.7];
    lay(blob(ox, oz, 2.6, 2.2, 232, 40, 0.06), GROUND.grass); // the fawn's clearing (the "orchard")
    lay(blob(nx, nz, 1.9, 1.7, 233, 36, 0.06), GROUND.grass); // the hedgehog's nook
    lay(blob(T(56.5, 13)[0] - 0.2, T(56.5, 13)[1] + 2.0, 3.0, 1.9, 236, 40, 0.06), GROUND.grass); // the glade under the big oak
    // (Oscar, 2026-11-30: "the paths around it dont form a nice circle". The ring is a true circle, laid over the trails'
    // ends, and every trail comes in straight at it, as spokes to a hub)
    const RING = 1.75,
      spoke = (deg, r) => [CR[0] + Math.cos((deg / 180) * Math.PI) * r, CR[1] + Math.sin((deg / 180) * Math.PI) * r];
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
      lay([...side.map(([t, h]) => at(t, h)), ...side.reverse().map(([t, h]) => at(t, -h))], ground('trail'));
      N.way = at(N.tIn - 1.23, 0); // (the trail itself starts just inside the flare's narrow end)
    }
    const [fromBridge, fromJetty] = NOTCHES.map(N => N.way);
    way(
      root,
      lay,
      [
        fromBridge,
        ...kk([
          [4.4, 3.7],
          [3.1, 2.3],
          [1.3, 1.1]
        ]),
        spoke(40, 2.75),
        spoke(40, 1.45)
      ],
      0.85,
      234,
      'trail'
    ); // the main trail: from the bridge to the ring
    way(
      root,
      lay,
      [
        spoke(-32, 1.45),
        spoke(-32, 2.45),
        ...kk([
          [0.7, -2.2],
          [1.5, -2.7]
        ]),
        [rx, mouthZ + 0.35]
      ],
      0.8,
      235,
      'trail'
    ); // from the ring up to the mouth of the cave
    way(
      root,
      lay,
      [spoke(183, 1.45), spoke(183, 2.4), [-6.6, -2.6], [-8.4, -3.5], [ax, az + 2.4], [-11.2, -3.45], [-13.1, -2.8]],
      0.7,
      242,
      'trail'
    ); // west: past the cabin's door (it runs right by the step) and on to the witch's garden
    way(
      root,
      lay,
      [
        spoke(-1, 1.45),
        spoke(-1, 2.4),
        [1.8, -1.35],
        [5.2, -0.5],
        [8.6, 0.55],
        [11.6, 1.05],
        [14.8, 1.2],
        [17.6, 0.95],
        [20.45, 0.95]
      ],
      0.7,
      243,
      'trail'
    ); // east: along the foot of the fawn's clearing, through the east wood, to the glade under the oak
    way(
      root,
      lay,
      [fromJetty, [-17.6, 7.9], [-19.4, 5.6], [-20.1, 3.0], [-19.7, 0.6], [-18.0, -1.32]],
      0.7,
      244,
      'trail'
    ); // from the jetty north, past the hedgehog's nook, to the witch's garden
    lay(blob(CR[0], CR[1], RING, RING, 239, 56, 0), ground('trail')); // the ring of earth round the beech
    lay(blob(CR[0], CR[1], 1.0, 1.0, 241, 44, 0), GROUND.grass); // (moss in the middle, round its roots)

    // the harp's glade: hidden far in the east of the forest, off every path, pines all round it but for a gap in front.
    // Out at the island's east end, east of the zipline: where it was, the cable from the treehouse ran right across the
    // picture in front of her (Oscar, 2026-12-01). No pine on the glade's west side where it would stand in the oak's view
    for (let i = 0; i < 12; i++) {
      if (Math.abs(hx + Math.cos(((-200 + i * 20) / 180) * Math.PI) * 2.9 - oakX) < 1.9) continue;
      const a = ((-200 + i * 20) / 180) * Math.PI,
        x = hx + Math.cos(a) * (2.9 + (i % 2) * 0.45),
        z = hz + Math.sin(a) * (2.1 + (i % 3) * 0.3);
      S.pine(x, z, H_GRASS, 2.0 + (i % 3) * 0.55, ['#547a5c', '#5f8665', '#6f9670'][i % 3]);
    }
    // the witch's own corner: off every path, deep in the north-west among the pines, behind the hedgehog's nook. Nothing lies
    // north of it, so her tall house stands in front of nothing (the camera looks from the south); from the picnic it shows
    // over the trees at the back. (Oscar, 2026-11-29: "the picknick is behind the witches house which makes it difficult to
    // see"; before, it stood straight south of the picnic's cloth)

    /* ---------------- things, in grey: the atelier, the bushes somebody hides in, the big oak with the treehouse ---------------- */
    const theCabin = cabin(S, ax, H_GRASS, az); // a cabin of logs where the pixel game had the atelier (Oscar: a log cabin, not a normal house)
    // (none in front, on the camera's side: they would stand between us and her counting at the trunk)
    // the old beech, its signpost and the bushes round the clearing, for hide and seek (crossing.js; they were grey balls)
    const BUSHES = [
      [-80, 3.0, 2.4],
      [-130, 3.0, 2.4],
      [152, 3.1, 2.4],
      [120, 3.1, 2.5]
    ].map(([a, rx2, rz2]) => [
      CR[0] + Math.cos((a / 180) * Math.PI) * rx2,
      CR[1] + Math.sin((a / 180) * Math.PI) * rz2
    ]);
    const cross = crossing(S, CR, BUSHES);
    const [tx, tz] = T(56.5, 13),
      theTree = treehouse(S, tx, tz); // the big oak and its treehouse (treehouse.js)

    /* ---------------- trees: a forest's worth, in stands ---------------- */
    // a tree each for the two squirrels that live away from the oak (planted first, so no pine grows into them). The east
    // one's stood on the trail to the oak: it is now at the fawn's clearing's east edge
    const SQ3 = [ox + 4.1, oz - 0.45];
    S.lollipop(ax + 2.5, az - 0.5, H_GRASS, 0.7, '#7fa676', '#a3c08c', 480, 1.5);
    S.lollipop(SQ3[0] + 0.5, SQ3[1] - 0.2, H_GRASS, 0.65, '#93b071', '#b3c98d', 481, 1.4);
    const sights = [
      [CR[0], CR[1]],
      [CR[0] - 2.2, CR[1] + 0.4],
      [CR[0] + 2.2, CR[1] + 0.4],
      [ox - 0.4, oz + 0.2],
      [ox + 2.6, oz - 2.4],
      [ox - 2.4, oz + 1.0],
      [nx + 5.2, nz + 2.6],
      [nx + 0.3, nz + 0.2],
      [gx, gz],
      [hx, hz],
      [cx - 0.2, cz - 0.25],
      [cx - 2.1, cz - 0.25],
      [cx + 1.7, cz - 0.25],
      [ax, az + 1.2],
      [hwx - 1.0, hwz + 0.4],
      [hwx + 0.6, hwz + 0.4],
      [tx - 0.6, tz + 0.8],
      [ax + 3.0, az - 0.3],
      SQ3
    ];
    // where the tests and the toys stand her: kept clear of trunks
    const KEEP = [
      [nx + 2.6, nz + 0.4],
      [nx + 1.2, nz + 0.4],
      [tx - 2.6, tz + 1.7],
      [tx - 1.4, tz + 2.7],
      [ax + 1.5, az + 2.7]
    ];
    // The stands: dense and tall at the back on the mossy banks, a wood between each two rooms; in front, on the camera's
    // side (it looks north), only ferns, no pines: they stood between the camera and her. Nothing in between: the open forest floor between the stands is where she walks.
    // [x, z, half its width, half its depth, how many, smallest, tallest]
    const STANDS = [
      [-11.8, -9.75, 4.4, 1.25, 14, 2.2, 3.2], // the deep wood behind the cabin, on its bank
      [-20.3, -4.9, 1.7, 1.3, 5, 1.9, 2.8], // behind the witch's corner, in the west
      [3.06, -10.3, 3.9, 1.15, 6, 2.3, 3.2], // behind the cave's rock, on its bank
      [-3.9, -7.5, 1.9, 1.5, 5, 1.8, 2.8], // beside the rock, north of the beech
      [-6.6, -8.4, 1.6, 1.0, 4, 2.0, 2.9], // between the cabin and the rock
      [12.6, -9.1, 4.7, 1.25, 14, 2.2, 3.2], // the north-east wood, on its bank
      [18.8, -5.6, 2.2, 2.0, 9, 1.9, 2.9], // the east wood, north of the trail to the oak
      [18.6, 4.6, 2.2, 2.3, 0, 0, 0], // and south of it: ferns only (pines here stood between the camera and her)
      [26.4, -5.6, 3.2, 1.5, 9, 2.2, 3.1], // behind the oak
      [31.0, 0.2, 1.6, 2.6, 5, 1.8, 2.7], // the east end
      [-14.4, 8.6, 1.4, 1.1, 0, 0, 0], // the south-west, by the jetty's trail: ferns only
      [-4.2, 10.6, 2.4, 0.9, 4, 1.2, 1.7], // along the south shore, low
      [14.0, 6.6, 3.4, 2.1, 0, 0, 0] // the south-east: ferns only
    ];
    const treeOk = (x, z) => {
      const on = inPoly(GRASS, x, z) ? GRASS : inPoly(GRASS_E, x, z) ? GRASS_E : null;
      if (
        !on ||
        edgeDist(on, x, z) < 0.6 ||
        inPoly(ROCK, x, z) ||
        edgeDist(ROCK, x, z) < 0.7 ||
        laid.some(o => inPoly(o, x, z) || edgeDist(o, x, z) < 0.55) ||
        RISES.some(r => edgeDist(r.pts, x, z) < 0.5) // (on a bank or off it, never on its edge)
      )
        return false;
      if (
        (Math.abs(x - ax) < 1.9 && Math.abs(z - az) < 1.9) ||
        (Math.abs(x - BR[0]) < 1.3 && z > BR[1] - 3.4) ||
        (Math.abs(x - rx) < 2.6 && z > rz)
      )
        return false; // nothing between the cave's mouth and the camera: the shot there is close and low, and a tree in front would hide her
      if (Math.abs(x - CR[0]) < 4.6 && z > CR[1] + 1.2 && z < CR[1] + 11) return false; // the crossing is seen from the south, over open grass (Oscar: no trees folding away)
      if (sights.some(([px, pz]) => Math.abs(x - px) < 1.9 && z > pz - 0.4 && z < pz + 5.5)) return false; // a clear view from the camera (in the south) to each place where something lives: no trees folding away here (Oscar), so none are planted in the way
      if (KEEP.some(([px, pz]) => Math.hypot(x - px, z - pz) < 1.0)) return false;
      return !S.solids.some(s => Math.hypot(s.x - x, s.z - z) < 1.1);
    };
    const R = rng(271);
    let n = 0;
    // the picnic glade's ring: pines behind it and down both sides, none in front (the camera looks from the south)
    for (let i = 0; i < 11; i++) {
      const a = ((-180 + i * 18) / 180) * Math.PI,
        x = gx + Math.cos(a) * (3.0 + (i % 2) * 0.4),
        z = gz + 0.3 + Math.sin(a) * (2.05 + (i % 3) * 0.25);
      if (!treeOk(x, z)) continue;
      S.pine(x, z, riseAt(x, z), 1.9 + (i % 3) * 0.45 + (z < gz ? 0.4 : 0), ['#5f8665', '#6f9670', '#547a5c'][i % 3]);
      n++;
    }
    for (const [sx, sz, srx, srz, many, lo, hi] of STANDS)
      for (let i = 0, got = 0; i < many * 120 && got < many; i++) {
        const a = R() * 6.283,
          rr = Math.sqrt(R()),
          x = sx + Math.cos(a) * srx * rr,
          z = sz + Math.sin(a) * srz * rr;
        if (!treeOk(x, z)) continue;
        // (the tallest in a stand's middle and back, smaller towards its front edge)
        const h = lo + (hi - lo) * (0.55 * (1 - rr) + 0.45 * R()) * (z < sz ? 1 : 0.85);
        S.pine(x, z, riseAt(x, z), h, ['#5f8665', '#6f9670', '#547a5c', '#7fa676'][n % 4]); // pines, small and tall (the round trees are the village's)
        n++;
        got++;
      }

    // the forest's own floor (flora.js): ferns, toadstools, fallen leaves, and a few flowers to pick, no tufts. Planted, not
    // scattered (PLAN.md): beds of ferns and carpets of fallen leaves at the feet of the stands, fairy rings in their shade,
    // three plots of bluebells on the edges of the clearings where somebody lives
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
      // a spot in a stand: lo..hi of the way out from its middle (1 its edge)
      inStand = (lo, hi) => R2 => {
        const s = STANDS[Math.floor(R2() * STANDS.length)],
          a = R2() * 6.283,
          r = lo + R2() * (hi - lo);
        return [s[0] + Math.cos(a) * s[2] * r, s[1] + Math.sin(a) * s[3] * r];
      },
      CLEAR = [
        [gx, gz, 2.2, 1.6],
        [tx - 0.2, tz + 2.0, 3.0, 1.9]
      ],
      onRim = R2 => {
        const [x0, z0, crx, crz] = CLEAR[Math.floor(R2() * CLEAR.length)],
          a = -0.3 - R2() * 2.5; // (on the far side, the back: flowers in front would stand before her)
        return [x0 + Math.cos(a) * (crx + 0.9), z0 + Math.sin(a) * (crz + 0.7)];
      },
      FR = rng(403);
    const fernBeds = findSpots(FR, 18, 3.1, inStand(0.85, 1.3), okAt),
      rings = findSpots(FR, 7, 4.6, inStand(0.3, 0.9), okAt, fernBeds),
      carpets = findSpots(FR, 12, 3.4, inStand(0.6, 1.2), okAt, rings),
      bells = findSpots(FR, 3, 7, onRim, (x, z) => okAt(x, z) && okAt(x + 1.3, z) && okAt(x - 1.3, z), fernBeds);
    // the ferns and the fairy rings' toadstools cut from paper, all of them one piece (cardfield.js)
    const shrooms = cardField(S, { toadstool: TOADSTOOL, fern: FERNCARD }),
      TR = rng(404);
    for (const [cx, cz] of fernBeds)
      for (const [x, z] of inOval(FR, cx, cz, 1.0, 0.7, 8, 0.3, okAt)) {
        const at = spotAt(x, z);
        if (at) shrooms.add('fern', at[0], at[1], at[2], { scale: 0.8 + TR() * 0.45 });
      }
    for (const [cx, cz] of rings)
      for (let i = 0; i < 7; i++) {
        const at = spotAt(cx + Math.cos((i / 7) * 6.283) * 0.55, cz + Math.sin((i / 7) * 6.283) * 0.42);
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
      egel: hedgehog(S, nx + 0.3, nz + 0.2),
      uil: owl(S, rx - 2.3, rz + 0.45, 1.1),
      eekhoorn: squirrel(S, tx - 0.8, tz + 0.6, 1.4, 'eekhoorn', [tx, tz - 0.15, 0.5]),
      // more of the forest's own (Oscar: deer, boar, squirrels): a shy fawn that grazes in the orchard, a row of boar piglets rooting in the west, two more squirrels
      hert: deer(S, [
        [ox - 0.4, oz + 0.2],
        [ox + 2.6, oz - 2.4],
        [ox - 2.4, oz + 1.0]
      ]),
      zwijn: boars(S, nx + 5.2, nz + 2.6),
      eekhoorn2: squirrel(S, ax + 3.0, az - 0.3, 1.3, 'eekhoorn2', [ax + 2.5, az - 0.5, 0.1]),
      eekhoorn3: squirrel(S, SQ3[0], SQ3[1], 1.2, 'eekhoorn3', [SQ3[0] + 0.5, SQ3[1] - 0.2, 0.1])
    };
    // her feather at night: she leads the way with hoots, branch by branch, to her nest by the big oak; the lantern finds
    // fireflies by the beech, glowing toadstools by the orchard and a fox's eyes on the way to the oak (feathers.js)
    const hoots = owlHoots(S, live.uil, {
      way: [
        [CR[0] + 1.0, CR[1] - 1.2, 2.1],
        [ox + 0.9, oz - 0.9, 1.7],
        [tx + 1.8, tz + 1.3, 0.95]
      ],
      sights: [
        [CR[0] - 0.6, CR[1] + 0.9, 'vuurvliegjes'],
        [ox - 1.0, oz + 0.8, 'paddenstoelen'],
        [(ox + tx) / 2, (oz + tz) / 2 - 1.2, 'vos']
      ]
    }); // her feather for the wings comes at night, when the girl hoots back to her (feathers.js)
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
      [nx + 0.8, nz + 0.6],
      [ox + 1.4, oz - 1.2],
      [gx + 1.6, gz - 0.8]
    ])
      S.coinAt(cx, cz); // coins lying about: in the harp's glade, the nook, the orchard, the picnic's glade
    const heks = witch(S, hwx - 2.0, hwz + 1.5, house); // the witch and her pot, outside her door, left of it (folk.js)
    const harp = musician(S, 'harpist', PEOPLE2.harpist, PROPS2.noot2, hx - 0.2, hz - 0.2, {
      sound: () => S.sfx.song('twinkle', 'harp'),
      play: [0, 1],
      rest: 0,
      end: 3,
      from: [0.33, 1.0],
      sink: 0.09,
      solid: 0.5,
      loop: 4.6,
      guests: () => [live.egel, live.eekhoorn, live.eekhoorn2, live.eekhoorn3, live.hert, live.zwijn]
    }); // she sits and listens, and all the forest's animals come and sit round the harp (not the owl on her ledge)   // (folk.js)
    const thePicnic = picnic(S, gx - 0.1, H_GRASS + 0.02, gz + 0.1, [live.egel, live.eekhoorn]);
    const flies = {
      vlinder1: butterfly(S, cx + 1.4, cz - 0.6, 'v1'),
      vlinder2: butterfly(S, ox, oz + 0.3, 'v2', '#bba6ea', '#f6efe2')
    };

    jetty(S, 'bos', [-17.7, 10.2], [-0.866, 0.5]); // a jetty of round logs in the west: the boat comes in here too (boat.js, jetty.js)
    // the red mushroom with white dots the witch's shrinking potion wants: once she has asked for it, the boar piglets root it
    // up (potion.js). (It used to stand in the clearing where the paths meet, found before the witch was ever met. Oscar)
    const theShroom = mushroom(S, live.zwijn);
    return {
      step: e => {
        hoots.step(e);
        cross.step(e);
        theShroom.step(e);
        for (const c of Object.values(live)) c.step(e);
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
      },
      toys: {
        ...live,
        ...flies,
        uilroep: hoots,
        heks,
        verstoppertje: cross,
        rodepaddenstoel: theShroom,
        harpist: harp,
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
      shots: [
        {
          name: 'kruispunt',
          zone: [CR[0] - 3.6, CR[1] - 3.0, CR[0] + 3.6, CR[1] + 3.0],
          span: 10,
          tall: 7,
          rise: 0.2,
          ly: 0.3
        }, // at the crossing the camera comes closer: the signpost's pictures, the bushes
        { name: 'grot', zone: [rx - 1.9, mouthZ - 0.2, rx + 1.9, mouthZ + 1.9], span: 8.5, tall: 6, rise: 0.22 }, // at the cave's mouth the camera comes close and low
        {
          name: 'eik',
          clearView: true,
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
        { name: 'bos', span: 13, rise: 0.3 }
      ],
      spots: { grot: [rx, 0.6, mouthZ] },
      places: {
        start: [BR[0] - 0.3, BR[1] - 2.2],
        hert: [ox - 0.4, oz + 2.4],
        zwijn: [nx + 5.2, nz + 4.4],
        picnic: [gx - 0.2, gz + 1.3],
        witch: [hwx - 2.3, hwz + 2.85],
        harp: [hx - 0.9, hz + 1.2],
        clearing: [CR[0] + 0.3, CR[1] + 1.4],
        crossing: [CR[0] + 0.3, CR[1] + 1.4],
        grot: [rx, mouthZ + 0.5],
        atelier: [ax, az + 2.3],
        orchard: [ox, oz],
        nook: [nx, nz],
        oak: [tx, tz + 1.1]
      }
    };
  }
};
