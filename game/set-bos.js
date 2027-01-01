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
import { shore, meadow, bouquet, pinwheel, cabin, GROUND } from './props.js';
import { witchHut } from './witchhut.js';
import { fox } from './fox.js';
import { deerLeaps, digger, cheeks, rubber, FERN, BUSH, LOG } from './forest-jokes.js';
import { findSpots, inOval, plantAt, FERNCARD, TOADSTOOL, fallenLeaf } from './flora.js';
import { E, C, piece } from './cut.js';
import { cardField, partCard } from './cardfield.js';
import { pineTree } from './flowercards.js';
import { playSolo } from './music.js';
import { musician, witch } from './folk.js';
import { PEOPLE2, PROPS2 } from './people2.js';
import { hedgehog, owl, squirrel, butterfly, deer, boars } from './critters.js';
import { owlSeek } from './owlseek.js';
import { befriend } from './companion.js';
import { way, ground } from './paths.js';
import { forestLife } from './forest-life.js';
import { woodland } from './woodland.js';
import { gnomeTower } from './gnometower.js';
import { tidyGnomes } from './tidygnomes.js';
import { gnomeSize } from './gnomesize.js';
import { TRAIL, mockTrail, mockArea, mockRing } from './trailmock.js';
import { crossing } from './crossing.js';
import { picnic } from './picnic.js';
import { ladybug } from './ladybug.js';
import { bosBugs } from './bosbugs.js';
import { mushroom } from './potion.js';
import { treehouse } from './treehouse.js';
import { forestShop } from './forestshop.js';
import { bosLand, BACK, SPREAD, bosGrow, ORIGIN } from './lands.js';
import { leafPiles } from './leafpile.js';
import { puffballs, fireflies } from './walkfx.js';
import { forestWake } from './boswake.js';
import { lanePath, LANECAMS } from './boslane.js';
import { clipTo } from './polyclip.js';
import { forestGrass, byEdge } from './wildgrass.js';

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
// The island grew (Oscar, 2026-12-19: "the island can be made somewhat larger to make the areas be located a bit further
// apart"): the shore and the wood spread out from where the bridge lands (lands.js, bosGrow), while each room keeps its
// size and everything in it keeps its place in it. `M` takes a place as it was laid out (the numbers below) to the grown
// island: in and round a room it moves with the room, out in the wood it spreads with the land, softly in between, so the
// ways between the rooms simply grow longer. The rooms as laid out: [middle x, z, half width, half depth]
const ROOM0 = {
  glade: [8.3, 8.8, 6.4, 4.4],
  beech: [-2.5, -0.8, 4.15, 3.45],
  cave: [5.2, -7.2, 3.4, 2.0],
  picnic: [12.6, -7.6, 2.4, 1.9],
  fawn: [12.4, -0.6, 2.6, 1.9],
  cabin: [18.9, -4.3, 2.6, 1.9],
  oak: [25.4, 2.2, 5.0, 4.6],
  witch: [-15.6, -1.6, 4.2, 2.6],
  nook: [-17.2, 3.8, 2.0, 1.6],
  bluebells: [-12.2, 6.0, 2.0, 1.5],
  boars: [-9.4, -7.6, 2.2, 1.7],
  nest: [-5.4, -9.1, 1.8, 1.6]
};
// The rooms that moved out when the beech's clearing became large (docs/islands/bos-clearing-plan.md): how far, on top of
// the above. Everything laid out in a room goes along with it. And the clearing's own size now, half its width and depth
const SHIFT = { beech: [-3.34, -4.19], witch: [-5.3, -0.75], boars: [-5.83, -3.98], nest: [-2.1, -4.4] },
  SIZE = { beech: [6.2, 4.6], bluebells: [2.46, 1.76] };
const M = p => {
  const [x, z] = spread(p);
  let near = 1.35,
    by = null;
  for (const [name, [cx, cz, w, d]] of Object.entries(ROOM0)) {
    const e = Math.hypot((p[0] - cx) / (w + 2), (p[1] - cz) / (d + 2));
    if (e < near) [near, by] = [e, SHIFT[name]];
  }
  return by ? [x + by[0], z + by[1]] : [x, z];
};
/** a place on the island's map, in the world's measure */
const W = ([x, z]) => [x - ORIGIN.bos[0], z - ORIGIN.bos[1]];
const spread = ([x, z]) => {
  let sx = 0,
    sz = 0,
    sw = 0;
  for (const [cx, cz, w, d] of Object.values(ROOM0)) {
    const k = Math.max(0, Math.min(1, (1.35 - Math.hypot((x - cx) / (w + 2), (z - cz) / (d + 2))) / 0.35));
    if (!k) continue;
    const [gx, gz] = bosGrow([cx, cz]);
    sx += k * (gx - cx);
    sz += k * (gz - cz);
    sw += k;
  }
  if (sw >= 1) return [x + sx / sw, z + sz / sw];
  const [gx, gz] = bosGrow([x, z]);
  return [x + sx + (1 - sw) * (gx - x), z + sz + (1 - sw) * (gz - z)];
};
/** a room's shot as laid out, moved with its room: its zone and where it looks */
const moved = (room, sh) => {
  const [cx, cz] = ROOM0[room],
    [mx, mz] = M([cx, cz]),
    dx = mx - cx,
    dz = mz - cz;
  if (sh.zone) sh.zone = [sh.zone[0] + dx, sh.zone[1] + dz, sh.zone[2] + dx, sh.zone[3] + dz];
  if (sh.ax !== undefined) [sh.ax, sh.az] = [sh.ax + dx, sh.az + dz];
  return sh;
};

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
      { c: bosGrow([-17.1, 9.4]), u: [-0.6, 0.8], half: 0.66, wood: '#a97a4e', path: 0.7 } // the jetty of round logs (jetty.js, below), out to the south-south-west so its trail leaves it heading north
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
        // The upper tread overlaps the bank by 0.05. Its top must clear the grass.
        [N.tIn - 0.05, N.tIn + 0.3, H_GRASS + 0.018],
        [N.tIn + 0.3, N.tIn + 0.6, H_GRASS - 0.06]
      ].forEach(([t0, t1, h]) => {
        const pts = [at(t0, -w), at(t1, -w), at(t1, w), at(t0, w)];
        root.add(slab(pts, h, h + 0.6, paper(N.wood), edgeMat));
        S.floor(h, pts).tread = 'wood';
      });
    }
    // the forest floor rises in a low mossy bank behind the cave's rock, where the tallest pines stand (nobody walks on it:
    // it lies in the thick wood)
    const [rx, rz] = M([5.0, -10.4]); // the cave's rock, at the back of its own hollow (2026-12-19: 2.5 steps further north, so a belt of wood lies between the hollow and the beech)
    const RISES = [{ pts: blob(rx - 0.1, rz - 0.9, 4.3, 1.2, 261, 44, 0.05), h: 0.25 }];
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

    S.sea({ land: [SAND, SAND_E], x0: -70, x1: 74, z0: -34, z1: 19, deep: [230, 180, 0, 0], fine: 1.8 });

    /* ---------------- the cave's rock: three slabs of pale stone and a dark mouth ---------------- */
    // (2026-12-20, Oscar, seeing it from the east: "i think the cave should be a bit larger to (what is then the right but
    // actually north because of the east view)": the rock reaches a step further north, its south face and mouth where
    // they were. ROCK0 is the rock as it was, which the wood was laid round, so no pine of the wood changes)
    // (only its north half is stretched, so the south half, the mouth and the owl's ledge are the stone they were)
    const north = (pts, z0, k) => pts.map(([x, z]) => [x, z < z0 ? z0 + (z - z0) * k : z]);
    const ROCK0 = blob(rx, rz, 2.7, 1.15, 221, 40, 0.06),
      ROCK = north(ROCK0, rz, 3.35);
    // (2026-12-22, Oscar: "the cave could extend a bit further north" and "the cave entrance is just a little bit too small
    // for the big sister to walk in": longer to the north again, and the lowest ledge higher than she is)
    const LEDGE = 1.7;
    root.add(slab(ROCK, LEDGE, LEDGE, P('rock'), P('rock2')));
    root.add(
      slab(
        north(blob(rx - 0.15, rz - 0.1, 2.05, 0.85, 222, 36, 0.06), rz - 0.1, 3.1),
        LEDGE + 0.75,
        0.75,
        P('rock2'),
        P('rock')
      )
    );
    root.add(
      slab(
        north(blob(rx + 0.2, rz - 0.2, 1.3, 0.58, 223, 30, 0.06), rz - 0.2, 3.2),
        LEDGE + 1.35,
        0.6,
        P('rock'),
        P('rock2')
      )
    );
    const mouthZ = (() => {
      let z = rz;
      for (let v = rz; v < rz + 2; v += 0.01) if (inPoly(ROCK, rx, v)) z = v;
      return z;
    })();
    {
      const R = 0.66,
        SIDE = 0.95; // (the taller sister stands about 1.3 high)
      const arch = [
        [-R, 0],
        [R, 0],
        [R, SIDE]
      ];
      for (let i = 1; i < 12; i++)
        arch.push([Math.cos((i / 12) * Math.PI) * R, SIDE + Math.sin((i / 12) * Math.PI) * R]);
      arch.push([-R, SIDE]);
      const m = put(card(arch, 0.04, P('mouth')), rx, 0, mouthZ + 0.03);
      m.castShadow = false;
    }

    S.door('eihol', [rx - 0.72, mouthZ - 0.15, rx + 0.72, mouthZ + 0.45], [rx, mouthZ + 1.0], [0, -1]).byTap = 0.6; // the dark mouth: the way into the egg's cave (set-hol.js)
    // (the rock is no floor; and a set's first floor that holds a spot is the one she stands on, so it comes first)
    S.floor(null, ROCK);

    /* ---------------- rooms in a thick wood ---------------- */
    // Oscar, 2026-12-19 (docs/islands/bos-rooms-plan.md): "the trees need to be repositioned, and perhaps the island shape
    // as well, to make the areas feel more separated"; "the initial area should be like an open place surrounded by
    // trees"; "i guess i want the areas to be separated by dense placement of trees". The island is thick wood, and the
    // places are rooms cut out of it: open lawns with the wood standing round them, joined by short ways that bend, so the
    // next room shows only round the bend. She can stand only in a room or on a way: they are the forest's only floors,
    // so the wood needs no solid per tree. Before, a grid of pines stood over the whole island and she walked anywhere.
    // The trees stay where they stand, also between the camera and her (Oscar, 2026-12-02: trees disappearing "dont fucking
    // do that"), so no tree may stand there: every room keeps its camera's side low (`front`, below)
    const laid = [];
    // (each piece lies a hair higher than the one before: two flat cards at exactly the same height flicker where they overlap)
    let layer = 0;
    const lay = (pts, c, y = H_GRASS, edge = null) => {
      const up = 0.015 + layer++ * 0.003;
      const m = typeof c === 'string' ? P(c) : c;
      // (a trail's rim of moss gets a mossy cut edge, a white one read as a grey seam; and the trails' earth an earthen one)
      const hex = m.color && m.color.getHexString();
      root.add(slab(pts, y + up, up, m, edge || (hex === '86a266' || hex === 'cbb089' ? m : whiteEdge)));
      laid.push(pts);
      return pts;
    };
    const [ox, oz] = M([12.4, -0.6]), // the fawn's glade, on the way east
      [nx, nz] = M([-17.2, 3.8]), // the hedgehog's nook, south of the witch's garden
      [ax, az] = M([18.6, -5.4]), // the log cabin, in a clearing of its own north-east of the fawn's
      [tx, tz] = M(T(56.5, 13)); // the big oak, on the east lobe
    const CR = M([-2.5, -0.8]), // the old beech, where the ways meet (2026-12-19: 2 steps up and west, for a belt of wood between it and the landing glade)
      [gx, gz] = M([12.6, -7.6]), // the picnic, in a sunny glade of its own north of the fawn's (Oscar: "within the forest in some area surrounded by trees not with paths")
      [hx, hz] = M([26.6, 5.4]), // the old harp glade by the shore, now part of the oak's lawn
      [hwx, hwz] = M([-15.6, -3.2]), // the witch's house, at the back of her garden
      [bx, bz] = M([-9.4, -7.6]), // the boar piglets, rooting at the end of a way of their own
      BELLS = M([-12.2, 6.0]), // a glade of bluebells, on the way up from the jetty
      // a fairy ring of singing toadstools, on the landing glade's east side, a little back from the way up from the bridge:
      // a step further forward, and the leaf piles by that way and the ring with its listeners ran into each other
      FAIRY = M([10.3, 6.9]),
      SQ3 = [ox + 1.9, oz - 0.9], // the round tree in the fawn's glade
      // the hedgehog's heap of leaves, well inside its lawn (Oscar: "the leaves are in a weird spot, at the edge of the slightly heightened patch of grass")
      HEAP = [nx + 0.6, nz + 0.1],
      HARPIST = [FAIRY[0], FAIRY[1] - 1.25],
      NEST = M([-5.4, -9.6]); // the owl's nest in an old hollow tree, a secret room past the boars
    // the rooms: [name, middle x, z, half width, half depth, its camera: from where (a unit step towards it), how far back,
    // how high]. The camera numbers follow the room's shot below: D = span / 1.02 (at least `min`), H = D * rise
    const camOf = (span, rise, yaw = 0, min = 8) => {
      const D = Math.max(min, span / 1.02);
      return { u: [Math.sin(yaw), Math.cos(yaw)], D, H: D * rise };
    };
    const CAMS = {
      glade: camOf(12, 0.68),
      beech: camOf(12, 0.46, -0.08, 4),
      cave: camOf(10, 0.35, 1.3),
      picnic: camOf(7.1, 0.36, -0.2, 4),
      fawn: camOf(8.5, 0.5, -0.2),
      cabin: camOf(9, 0.5, -0.4),
      oak: camOf(9.5, 0.1, -0.25, 3),
      witch: camOf(10.5, 0.45, -0.4),
      nook: camOf(8, 0.45, 0, 3),
      bluebells: camOf(7.6, 0.85),
      boars: camOf(12.5, 0.5, 0.2, 3),
      nest: camOf(7, 0.6, 0.2, 3)
    };
    const ROOMS = Object.entries(ROOM0).map(([name, [x0, z0, w0, d0]], i) => {
      let [x, z] = M([x0, z0]),
        [w, d] = SIZE[name] ?? [w0, d0];
      // (twice as wide to the west, for the outfit shop: forestshop.js. The boars stay where they were)
      if (name === 'boars') [x, z, w, d] = [x - 2.5, z - 0.5, 5.0, 2.9];
      return { name, x, z, w, d, cam: CAMS[name], pts: blob(x, z, w, d, 250 + i, 40, 0.06) };
    });
    const room = name => ROOMS.find(r => r.name === name);
    // the ways between them: [line, width]. Each bends once, so the room at its other end is not seen from the one it leaves
    const WAYCAM = camOf(11, 0.6);
    const WAYS = [
      // the landing glade's way out, between the sleeping pines, to the beech: it leaves the glade's back straight away
      // from the camera, so the pines stand either side of it in the picture, and bends west once it is in the wood.
      // (W: read off the island's map. The rest was laid out before the island grew: M)
      [
        [
          M([6.4, 5.6]),
          // (one even, gentle curve all the way: the camera looks along it from right behind her)
          W([8.16, -29.88]),
          W([6.58, -32.59]),
          W([4.73, -35.04]),
          W([2.61, -37.24]),
          W([0.24, -39.2]),
          W([-2.4, -40.9])
        ],
        1.9
      ],
      [
        [
          W([-2.4, -44.9]),
          W([0.6, -44.7]),
          W([2.4, -45.2]),
          W([4.2, -46.6])
        ],
        1.2
      ], // the beech, north-east up to the cave's hollow
      [
        [
          W([-1.2, -43]),
          W([5, -42.4]),
          W([9.4, -40.1]),
          M([10.2, -0.9])
        ],
        1.2
      ], // east, from the beech to the fawn's glade (south of the old trunk the fawn leaps over)
      [
        [
          W([-12.9, -43]),
          W([-18, -42.6]),
          W([-21.6, -41.4])
        ],
        1.2
      ], // west, from the beech to the witch's garden
      [
        [
          W([-18.2, -42.8]),
          W([-18.8, -46.6]),
          W([-18.2, -50.3])
        ],
        1.0
      ], // the boar piglets' own way, north out of the west one
      [
        [
          W([-16.2, -52.6]),
          W([-13.6, -53.8]),
          W([-11.6, -54])
        ],
        0.95
      ], // past the boars, narrow, to the owl's nest: a secret
      [
        [
          M([12.1, -2.3]),
          M([12.4, -4.4]),
          M([12.6, -5.9])
        ],
        1.1
      ], // north out of the fawn's glade to the picnic
      [
        [
          M([14.7, -1.4]),
          M([16.3, -2.6]),
          M([17.4, -3.2])
        ],
        1.1
      ], // north-east out of the fawn's glade to the cabin
      [
        [
          M([14.9, 0.0]),
          M([17.6, 0.6]),
          M([20.8, 1.2])
        ],
        1.2
      ], // east out of the fawn's glade to the oak's lawn
      [
        [
          W([-26, -38.4]),
          W([-25, -36.2]),
          W([-23.4, -34.4])
        ],
        1.1
      ], // south out of the witch's garden to the hedgehog's nook
      [
        [
          M([-15.6, 4.4]),
          M([-14.6, 5.2]),
          M([-13.8, 5.6])
        ],
        1.1
      ] // on to the bluebells
    ];
    // the jetty's way up to the bluebells starts at the jetty (below, once its notch is cut)
    // (the room's lawn, a lighter green than the forest floor, clipped to the land; the old beech has a ring of earth of its own)
    const land = clipLand => clipTo(clipLand, SAND) || clipLand;
    for (const r of ROOMS) r.floor = land(r.pts);
    // Every way's rim of moss is laid first and all their earth after (the notches' flares are the forest's only trodden
    // earth: Oscar chose "no paths for the forest", 2026-12-02)
    const RIMS = [],
      EARTH = [],
      FLARES = [],
      MOSSY = paper('#86a266', { map: grassMap, bump: grassBump });
    // where a way leaves the bridge or the jetty it is as wide as the planks, and narrows softly to its own width
    for (const N of NOTCHES) {
      const [u, n] = unit(N),
        at = (t, sv) => [N.c[0] + u[0] * t + n[0] * sv, N.c[1] + u[1] * t + n[1] * sv],
        side = [];
      for (let k = 0; k <= 8; k++) {
        const f = k / 8,
          e = f * f * (3 - 2 * f); // (a soft curve in, not a straight funnel)
        side.push([N.tIn - 0.05 - f * 1.3, N.half - 0.03 + (N.path / 2 - (N.half - 0.03)) * e]);
      }
      // (with the way's own rim of moss round it, so the way and its wide start are one piece)
      const flare = [...side.map(([t, h]) => at(t, h)), ...[...side].reverse().map(([t, h]) => at(t, -h))];
      const rim = [...side.map(([t, h]) => at(t, h + 0.16)), ...[...side].reverse().map(([t, h]) => at(t, -h - 0.16))];
      FLARES.push(flare);
      if (TRAIL !== 'now') {
        laid.push(rim);
        EARTH.push(() => mockArea(TRAIL, root, flare, [at(N.tIn - 0.05, 0), at(N.tIn - 1.0, 0)], N.path, H_GRASS));
      } else {
        RIMS.push(rim);
        EARTH.push(() => lay(flare, ground('trail')));
      }
      N.way = at(N.tIn - 1.0, 0); // (the way starts inside the flare's narrow end)
      N.on = at(N.tIn - 2.2, 0); // (and runs on straight along the planks' line before it bends)
    }
    const [, fromJetty] = NOTCHES.map(N => N.way),
      [, onJetty] = NOTCHES.map(N => N.on);
    WAYS.push([
      [
        fromJetty,
        onJetty,
        ...[
          [-16.0, 8.2],
          [-14.2, 7.3],
          [-13.2, 6.6]
        ].map(M)
      ],
      1.2
    ]); // from the jetty up to the bluebells
    // (each way runs on a little into the room at either end, so no hair of wood is left between them)
    const reach = (a, b2) => {
      const l = Math.hypot(a[0] - b2[0], a[1] - b2[1]) || 1;
      return [a[0] + ((a[0] - b2[0]) / l) * 0.7, a[1] + ((a[1] - b2[1]) / l) * 0.7];
    };
    // (and on from there a step towards the room's middle: a way that comes in at a slant only grazed the room's edge,
    // and between the two lay a thin wedge of no floor whose tip she stood stuck at, by the beech)
    const inward = p => {
      const r = ROOMS.find(q => inPoly(q.floor, p[0], p[1]));
      if (!r) return null;
      const l = Math.hypot(r.x - p[0], r.z - p[1]);
      return l > 0.9 ? [p[0] + ((r.x - p[0]) / l) * 0.9, p[1] + ((r.z - p[1]) / l) * 0.9] : null;
    };
    for (const w of WAYS) {
      const L = w[0];
      if (L !== WAYS[WAYS.length - 1][0]) {
        L.unshift(reach(L[0], L[1]));
        const i = inward(L[0]);
        if (i) L.unshift(i);
      }
      L.push(reach(L[L.length - 1], L[L.length - 2]));
      const i = inward(L[L.length - 1]);
      if (i) L.push(i);
    }
    for (const w of WAYS) w.pts = land(ribbon(w[0], w[1], 260 + WAYS.indexOf(w), 0.06));
    // where the glade's way out leaves its lawn: the sleeping pines stand either side of it there (boswake.js)
    const GL = room('glade'),
      OUT = WAYS[0][0];
    const gateAt = (() => {
      // (along the way's line, past where the glade's lawn ends on both sides of it, not only in its middle: the lawn's
      // edge runs slant here, and she walked round the pines on the lawn's far corner)
      const at = t => {
        for (let i = 0; i < OUT.length - 1; i++) {
          const [a, b2] = [OUT[i], OUT[i + 1]],
            l = Math.hypot(b2[0] - a[0], b2[1] - a[1]),
            d = [(b2[0] - a[0]) / l, (b2[1] - a[1]) / l];
          if (t > l && i < OUT.length - 2) {
            t -= l;
            continue;
          }
          return { p: [a[0] + d[0] * t, a[1] + d[1] * t], across: [-d[1], d[0]] };
        }
      };
      const lawn = t => {
        const { p, across: n } = at(t);
        return [-2.2, -1.1, 0, 1.1, 2.2].some(k => inPoly(GL.floor, p[0] + n[0] * k, p[1] + n[1] * k));
      };
      let t = 0;
      while (t < 6 && lawn(t)) t += 0.05;
      t += 0.3;
      const { p, across } = at(t);
      return { at: p, across, t };
    })();
    // and on from there the lane of sleeping pines, to where the beech's clearing begins (boslane.js)
    const LANE = (() => {
      const p = lanePath(OUT, gateAt.t, 99),
        floor = room('beech').floor;
      let s = gateAt.t;
      while (s < 25 && !inPoly(floor, ...p.at(s))) s += 0.1;
      return lanePath(OUT, gateAt.t, s);
    })();
    // where she can stand: the rooms, the ways, the notches' flares (the treads have their own, above)
    for (const r of ROOMS) S.floor(H_GRASS, r.floor);
    for (const w of WAYS) S.floor(H_GRASS, w.pts);
    for (const f of FLARES) S.floor(H_GRASS, f);
    // (the boar glade's south-east edge cut across the ground beside it and left a thin point of floor there: walking to the
    // owl's nest she slid into its tip and no tap got her on. A small patch of floor fills it)
    S.floor(H_GRASS, blob(-18.88, -16.18, 0.55, 0.55, 263, 16, 0));
    // the ways as a map, for finding a far way (paper.js wayTo): each way's line, its ends joined to the other ends in the
    // same room and to the way they branch off
    {
      const nodes = [],
        edges = [],
        ends = [];
      for (const w of WAYS) {
        const ids = w[0].map(p => nodes.push(p) - 1);
        for (let i = 1; i < ids.length; i++) edges.push([ids[i - 1], ids[i]]);
        w.ids = ids;
        ends.push([ids[0], w], [ids[ids.length - 1], w]);
      }
      for (const r of ROOMS) {
        const inn = ends.filter(([i]) => inPoly(r.floor, ...nodes[i]) || edgeDist(r.floor, ...nodes[i]) < 0.9);
        for (let a = 0; a < inn.length; a++)
          for (let b = a + 1; b < inn.length; b++) edges.push([inn[a][0], inn[b][0]]);
      }
      for (const [i, w] of ends)
        for (const w2 of WAYS)
          if (w2 !== w && inPoly(w2.pts, ...nodes[i])) {
            const j = w2.ids.reduce((a, b) =>
              Math.hypot(nodes[b][0] - nodes[i][0], nodes[b][1] - nodes[i][1]) <
              Math.hypot(nodes[a][0] - nodes[i][0], nodes[a][1] - nodes[i][1])
                ? b
                : a
            );
            edges.push([i, j]);
          }
      S.routes(nodes, edges);
    }
    const inRoom = (x, z, pad = 0) =>
      ROOMS.some(r => ((x - r.x) / (r.w + pad)) ** 2 + ((z - r.z) / (r.d + pad)) ** 2 < 1);
    const onWay = (x, z, pad = 0) => WAYS.some(w => inPoly(w.pts, x, z) || (pad && edgeDist(w.pts, x, z) < pad));
    const walkable = (x, z) => inRoom(x, z) || onWay(x, z) || FLARES.some(f => inPoly(f, x, z));
    // the old name: the clearings are the rooms (forestLife, the floor's flowers)
    const inClearing = (x, z, pad = 0) => inRoom(x, z, pad) || onWay(x, z, pad);
    // One level of grass across every join. The world-space texture continues across
    // overlapping triangles, with no raised card edges to cast lines on the lawn.
    const lawn = pts => {
      const shape = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)));
      const geo = new THREE.ShapeGeometry(shape);
      geo.rotateX(-Math.PI / 2);
      const m = new THREE.Mesh(geo, GROUND.grass);
      m.position.y = H_GRASS + 0.006;
      m.receiveShadow = true;
      root.add(m);
      laid.push(pts);
    };
    for (const r of ROOMS) if (r.name !== 'witch') lawn(r.floor);
    for (const w of WAYS) lawn(w.pts);
    // the witch's garden, her own green (last, over the ends of the ways that come into it)
    lay(land(blob(hwx - 0.3, hwz + 1.4, 3.9, 2.4, 239, 40, 0.06)), paper('#6a8c64'));
    // (and closer round the hut the darker moss of a place where the sun does not come)
    lay(land(blob(hwx + 0.25, hwz + 0.55, 2.7, 1.55, 243, 36, 0.08)), paper('#567a5b'));
    for (const f of RIMS) lay(f, MOSSY);
    for (const f of EARTH) f();
    // the signpost on the clearing's east side, where three of its four ways meet, on a ring of trodden earth (a true
    // circle)
    const SIGN = [CR[0] + 3.4, CR[1] - 0.5],
      RING = 1.35;
    if (TRAIL !== 'now') {
      laid.push(blob(...SIGN, RING, RING, 239, 56, 0), blob(...SIGN, 0.75, 0.75, 241, 44, 0));
      mockRing(TRAIL, root, SIGN[0], SIGN[1], RING, 239, H_GRASS);
    } else {
      lay(blob(...SIGN, RING, RING, 239, 56, 0), ground('trail'));
      lay(blob(...SIGN, 0.75, 0.75, 241, 44, 0), GROUND.grass); // (moss in the middle, at its foot)
    }

    /* ---------------- things: the cabin, the beech and the berry plants, the big oak with the treehouse ---------------- */
    const theCabin = cabin(S, ax, H_GRASS, az); // a cabin of logs where the pixel game had the atelier (Oscar: a log cabin, not a normal house)
    // the man who plays a tree (watcher.js; `WATCH` in paper.js has the same spot): beside the way east to the fawn, in the
    // front row of the pines on its north side
    const WATCHER = W([5.4, -43.35]);
    // the old beech, its signpost and the berry plants on its grass, and hide and seek (crossing.js)
    // Trunk at the back, the swing to its left and the hollow log to its right.
    const BEECH = [CR[0] - 0.64, CR[1] - 2.88];
    // six berry plants, a colour each, in two close groups of three (within a group their leaves almost touch) in the shade at the rim, the middle left open for running:
    // the three colours that mix (red, yellow, blue) left of the beech's swing, clear of its whole arc, the other three at the wood's edge north of the way
    // west. In the order red, orange, yellow, green, teal, blue, purple;
    // third and fourth: which way its berries roll, straight out of its row (not against the beech's roots, nor in between
    // the other plants, where she cannot step)
    const PLANTS = [
      [-5.2, -2.35, -5.2, 0],
      [-5.36, -0.95, -5.36, 2],
      [-4.97, -2.68, -4.97, 0],
      // (no green one: hard to see on the grass)
      null,
      [-5.8, -1, -5.8, 2],
      [-4.76, -2.3, -4.76, 0],
      [-5.57, -1.33, -5.57, 2]
    ].map(q => q && [CR[0] + q[0], CR[1] + q[1], CR[0] + q[2], CR[1] + q[3]]);
    // (each board of its signpost points the way its path leaves the clearing: the cave's, the way west to the witch, the
    // way east to the oak's treehouse, and the way down to the landing glade and the village's bridge)
    const wayOut = (L, k) => {
      const l = Math.hypot(L[k][0] - SIGN[0], L[k][1] - SIGN[1]);
      return [(L[k][0] - SIGN[0]) / l, (L[k][1] - SIGN[1]) / l, ...L[k]];
    };
    // the wood's own pines at the clearing's edge, for hide and seek: the one nearest each spot, made a tree of its own
    // below. Clear of the ways and of the beech's crown, tall enough to
    // hide her sister, with open grass beside each
    // the beech's leaves: one drift swept forward from the golden end of the bough (leafpile.js)
    const LEAFY = [
      [0.35, 0.49]
    ].map(([x, z]) => [CR[0] + x, CR[1] + z]);
    // (the world's measure)
    const CUT = [
      [2.98, -51.779],
      [2.895, -50.083],
      [21.882, -45.779]
    ].map(([x, z]) => [x - S.at([0, 0])[0], z - S.at([0, 0])[1]]);
    const HIDE_PINES = [
      [-6.0, -2.9],
      [3.6, -4.6],
      [6.6, 1.5],
      [-6.7, 1.4]
    ].map(([x, z]) => [CR[0] + x, CR[1] + z]);
    const cross = crossing(S, BEECH, SIGN, CR, PLANTS, {
      grot: wayOut(WAYS[1][0], 2),
      heks: wayOut(WAYS[3][0], 2),
      hut: wayOut(WAYS[2][0], 2),
      dorp: wayOut(WAYS[0][0], WAYS[0][0].length - 3)
    });
    // a ladybird or a caterpillar in each clearing, creeping about on its own small round (bosbugs.js)
    const bugs = bosBugs(
      S,
      Object.fromEntries(
        Object.entries({
          beech: [1.9, -0.7, 0.6],
          oak: [0.1, -0.6, 0.9],
          bluebells: [-0.1, 0.75, 0.35], // (clear of where the gnomes' tower stands)
          fawn: [0.8, 0.3, 0.7],
          cabin: [0.8, 1.0, 0.45],
          nook: [1.5, -0.4, 0.45],
          picnic: [-1.8, 0.1, 0.4],
          boars: [1.0, -0.35, 0.45],
          witch: [1.4, 0.9, 0.5]
        }).map(([name, [dx, dz, r]]) => [name, [room(name).x + dx, room(name).z + dz, r]])
      )
    );
    // the first one she meets hops and flies off when tapped, nothing more (Oscar, 2026-12-23)
    const firstBeetle = ladybug(S, 4, BR[0] - 3.4, BR[1] - 5.7, 0.72);
    const theTree = treehouse(S, tx, tz); // the big oak and its treehouse (treehouse.js)
    // (its crown is higher than she flies: she goes over it, peaks.js)
    S.peak([29.2, -4.7, 2.9], 7.8, true);
    // the woodpecker's tree by the cabin and the round one in the fawn's glade (planted first, so no pine grows into them)
    const cabinTree = S.lollipop(ax + 2.12, az + 1.56, H_GRASS, 0.7, '#7fa676', '#a3c08c', 480, 1.5);
    const orchardTree = S.lollipop(SQ3[0] + 0.5, SQ3[1] - 0.2, H_GRASS, 0.65, '#93b071', '#b3c98d', 481, 1.4);

    /* ---------------- the wood: thick between the rooms, low on each room's camera side ---------------- */
    // A pocket in the pine fringe, at the glade's closed end: the way to the nook leaves at its north-west corner, and
    // nothing of theirs, crown included, stands in its mouth. Pink comes forward on the right. [x,z,turn] in gnome order, also used for the little girls' exits.
    const HOMES = [
      [1.95, -2.05, -0.25],
      [0.35, -2.75, 0.05],
      [-1.2, -2.3, 0.25],
      [3, -0.65, -0.45]
    ].map(([dx, dz, turn]) => [BELLS[0] + dx, BELLS[1] + dz, turn]);
    const GNOMES = [...HOMES, [BELLS[0] + 3.7, BELLS[1] - 0.2]];
    // Where the tests and the toys stand her: kept clear of trunks
    const KEEP = [
      [nx + 2.6, nz + 0.4],
      [nx + 1.2, nz + 0.4],
      [tx - 2.6, tz + 1.7],
      [tx - 1.4, tz + 2.7],
      [ax + 1.5, az + 2.7],
      [hx - 2.1, hz + 1.2],
      [gx + 1.4, gz + 2.7],
      [hwx - 3.2, hwz + 3.15],
      // (the harpist by the ring, the man who plays a tree, and the sleeping pines)
      HARPIST,
      WATCHER,
      ...LANE.pairs.flatMap(q => q.trees)
    ];
    // the owl's hide and seek by night (owlseek.js, Oscar 2026-12-03): four hiding places, each a hop out of the picture
    // from the last (measured in t-paper-owlfind.mjs), and her nest in the old hollow tree in its secret room. Since the
    // island grew they lie along the ways she walks, a short hop apart, each beside its way on the side away from the
    // camera: from the cave down its way to the beech, along the way west to the witch's garden
    const along = (L, f, side) => {
      const seg = L.slice(1).map((p, i) => Math.hypot(p[0] - L[i][0], p[1] - L[i][1])),
        tot = seg.reduce((a, b) => a + b, 0);
      let t = f * tot,
        i = 0;
      while (i < seg.length - 1 && t > seg[i]) t -= seg[i++];
      const [a, b] = [L[i], L[i + 1]],
        dx = (b[0] - a[0]) / seg[i],
        dz = (b[1] - a[1]) / seg[i],
        n = dx > 0 ? [dz, -dx] : [-dz, dx]; // (the side away from the camera: north)
      return [a[0] + dx * t + n[0] * side, a[1] + dz * t + n[1] * side];
    };
    // the outfit shop (forestshop.js), its front turned towards the piglets and the way she comes by. Laid before the wood: no pine stands near it
    const SHOP = W([-22.7, -53.3]),
      outfits = forestShop(S, ...SHOP, H_GRASS, 0.62);
    const OWL_HIDES = [
      // (up in a pine behind the way east, a step off it; none by the lane of sleeping pines, whose camera looks along it)
      [...W([9.0, -42.3]), 'pine'],
      [...W([-1.7, -46.3]), 'log'], // (at the clearing's back rim, just west of the way to the cave)
      [...W([-11.6, -47.4]), 'pine'], // (behind the clearing, left of the beech)
      [...W([-16.95, -44.6]), 'fern'] // (beside the way west to the witch, just left of the ring of toadstools)
    ];
    // (the open spot in the wood where that ring stands, right of the fern: no pine in it)
    const RINGSPOT = W([-15.0, -44.6]);
    // every spot where she walks, and from where its camera looks: a tree may stand south of her (towards the camera) only
    // as tall as the line from the camera to her head lets it. At d steps from her towards a camera D back and H high, that
    // is 1.1 + (H - 1.1) d / D. Low growth there, the tall wood behind (the plan's "front")
    const SEEN = [];
    // (the man who plays a tree: nothing tall before him, his arms are the joke)
    for (const k of [-0.5, 0, 0.5]) SEEN.push([WATCHER[0] + k, WATCHER[1], WAYCAM]);
    for (const r of ROOMS)
      for (let x = r.x - r.w; x <= r.x + r.w; x += 0.6)
        for (let z = r.z - r.d; z <= r.z + r.d; z += 0.6)
          if (((x - r.x) / r.w) ** 2 + ((z - r.z) / r.d) ** 2 < 1 && inPoly(r.floor, x, z)) SEEN.push([x, z, r.cam]);
    for (const w of WAYS)
      for (const [x, z] of w.pts.filter((_, i) => i % 2 === 0)) {
        const { s } = LANE.find(x, z);
        if (w !== WAYS[0] || s < LANE.s0 || s > LANE.s1) SEEN.push([x, z, WAYCAM]);
      }
    // (the gnomes' two right-hand doorsteps and the bluebells, down to the grass: so from a little behind them)
    for (const [x, z] of [HOMES[0], HOMES[3], GNOMES.at(-1)])
      for (const k of [-0.5, 0, 0.5]) SEEN.push([x + k, z - 0.6, CAMS.bluebells]);
    // (the lane has cameras of its own, that look along it)
    for (let s = LANE.s0; s < LANE.s1; s += 0.5) {
      const [x, z] = LANE.at(s);
      LANECAMS.forEach((c, i) => {
        const yaw = i ? LANE.clear(s) : LANE.yaw(s),
          u = [Math.sin(yaw), Math.cos(yaw)];
        for (const k of [-0.4, 0.4]) SEEN.push([x + u[1] * k, z - u[0] * k, { u, ...c }]);
      });
    }
    // (and where it comes round into the clearing: it swings over this corner of the wood, so nothing tall stands in it)
    for (let s = LANE.pairs.at(-1).s; s < LANE.s1 + 2.2; s += 0.6)
      for (let k = 0; k <= 1; k += 0.125) {
        const yaw = LANE.yaw(LANE.s1) * (1 - k) - 0.08 * k,
          u = [Math.sin(yaw), Math.cos(yaw)],
          [x, z] = LANE.at(s);
        for (const side of [-0.8, 0, 0.8])
          SEEN.push([x + u[1] * side, z - u[0] * side, { u, D: 6.4 + 2.2 * k, H: 2.3 + 1.4 * k }]);
      }
    const tallest = (x, z) => {
      let m = 9;
      for (const [px, pz, c] of SEEN) {
        const dx = x - px,
          dz = z - pz,
          d = dx * c.u[0] + dz * c.u[1];
        if (d <= 0.1 || d > c.D) continue;
        const lat = Math.abs(dx * c.u[1] - dz * c.u[0]);
        if (lat > 0.95) continue;
        const h = 1.1 + ((c.H - 1.1) * d) / c.D;
        if (h < m) m = h;
      }
      return m;
    };
    // (the cave's rock, grown north on 2026-12-20, is seen from the east: what stands between its north half and the cave's
    // camera stays below the camera's line to the rock at half its height)
    const ROCK_SEEN = ROCK.filter(([, z]) => z < rz - 0.2).filter((_, i) => i % 2 === 0),
      rockCap = (x, z) => {
        const c = CAMS.cave,
          D = c.D * 1.15;
        let m = 9;
        for (const [px, pz] of ROCK_SEEN) {
          const dx = x - px,
            dz = z - pz,
            d = dx * c.u[0] + dz * c.u[1];
          if (d <= 0.3 || d > D) continue;
          if (Math.abs(dx * c.u[1] - dz * c.u[0]) > 1.1) continue;
          m = Math.min(m, 1.2 + ((c.H - 1.2) * d) / D);
        }
        return m;
      };
    // (an outline whose box is further off than the nearest so far is not looked at)
    const WALKED = [...ROOMS.map(r => r.floor), ...WAYS.map(w => w.pts)].map(pts => {
      const [xs, zs] = [0, 1].map(k => pts.map(p => p[k]));
      return [pts, Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)];
    });
    const near = (x, z) => {
      let m = 9;
      for (const [pts, x0, z0, x1, z1] of WALKED) {
        const far = m + 1e-6;
        if (x < x0 - far || x > x1 + far || z < z0 - far || z > z1 + far) continue;
        m = Math.min(m, inPoly(pts, x, z) ? 0 : edgeDist(pts, x, z));
      }
      return m;
    };
    const R = rng(271),
      GAP = 1.0,
      PINES = ['#5f8665', '#6f9670', '#547a5c', '#7fa676'];
    const toCam = (x, z, qx, qz, far) => z > qz && z < qz + far && Math.abs(x - qx) < 0.9 + (z - qz) * 0.35;
    const owlClear = (x, z) =>
      OWL_HIDES.some(([qx, qz, kind]) => kind !== 'pine' && Math.hypot(x - qx, z - qz) < 1.1) ||
      Math.hypot(x - RINGSPOT[0], z - RINGSPOT[1]) < 1.1 ||
      ((x - NEST[0]) / 1.5) ** 2 + ((z - NEST[1] - 0.2) / 1.3) ** 2 < 1;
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
    const loosePines = [],
      TREEPTS = [],
      DEEP = [],
      TALL = [],
      LOW = []; // (spots on a camera's side where only low growth may stand: ferns, below)
    const onLand = (x, z) => {
      const on = inPoly(GRASS, x, z) ? GRASS : inPoly(GRASS_E, x, z) ? GRASS_E : null;
      return on && edgeDist(on, x, z) > 0.45 && !inPoly(ROCK0, x, z) && edgeDist(ROCK0, x, z) > 0.5;
    };
    const BOX = [SAND, SAND_E]
      .flat()
      .reduce(
        (b, [x, z]) => [Math.min(b[0], x), Math.min(b[1], z), Math.max(b[2], x), Math.max(b[3], z)],
        [9e9, 9e9, -9e9, -9e9]
      );
    const OLD = [-40.201766521525876, -24.62031527506319, BOX[2], BOX[3]];
    const pineAt = (gx2, gz2, dice) => {
      const x = gx2 + (dice() - 0.5) * 0.3,
        z = gz2 + (dice() - 0.5) * 0.3,
        r1 = dice(),
        r2 = dice();
      if (!onLand(x, z)) return;
      const d = near(x, z);
      // (a step off every floor, so a card never stands over where she walks; far from every floor, where only a glimpse
      // of it is ever seen, every other spot. Nearer, every spot: Oscar, 2026-12-19, on a thin stretch behind the glade
      // where she stopped on open grass: "i dont like invisible walls in my game. just put more trees")
      if (d < 0.55 || (d > 5 && r1 < 0.5)) return;
      // The meeting looks back at the cauldron from the south-west (meetToy, yaw -0.4).
      const ahead = z - (hwz + 1.46);
      if (ahead > 1.8 && ahead < 5.6 && Math.abs(x - (hwx - 1.55 - Math.tan(0.4) * ahead)) < 1.3) return;
      if (z > az + 2.4 && z < az + 5.2 && Math.abs(x - ax + 0.42 * (z - az - 1.6)) < 1.2) return;
      if (KEEP.some(([px, pz]) => Math.hypot(x - px, z - pz) < 1.0) || owlClear(x, z)) return;
      if (S.solids.some(s => Math.hypot(s.x - x, s.z - z) < 1.0)) return;
      if (Math.hypot(x - SHOP[0], z - SHOP[1]) < 2.7) return;
      // (nor right under a room's camera, where a trunk is only a big blur across the picture; round its foot, kept well
      // below it. It used to clear a ring 3.6 wide, and on the grown island those rings made holes in the wood)
      let underCam = 9;
      for (const r of ROOMS) {
        const e = Math.hypot(x - r.x - r.cam.u[0] * r.cam.D, z - r.z - r.cam.u[1] * r.cam.D);
        if (e < 3.6) underCam = Math.min(underCam, e < 1.2 ? 0 : Math.max(0.9, r.cam.H * 0.55));
      }
      if (underCam === 0) return;
      // tall at the back, where the island rises; never taller than a camera's line to her allows
      const back = Math.max(0, Math.min(1, (6 - z) / 16)),
        cap = Math.min(tallest(x, z), underCam / 0.95),
        h = Math.min(2.2 + back * 0.9 + r2 * 0.6, cap * 0.95);
      if (h < 0.95) {
        LOW.push([x, z]);
        return;
      }
      n++;
      // (where the rock has grown since the wood was laid: no pine, and the ones after it keep their looks; and between
      // the cave's camera and the rock's north end, no higher than the camera's line to the rock's middle)
      if (inPoly(ROCK, x, z) || edgeDist(ROCK, x, z) < 0.5) return;
      // (nor where the gnomes' trees stand)
      if (GNOMES.some(([hx3, hz3]) => Math.hypot(x - hx3, z - hz3) < 0.89)) return;
      // (nor where a bank or a rock would cut into its branches: tests/t-paper-feet.mjs, `side`)
      if (CUT.some(([hx4, hz4]) => Math.hypot(x - hx4, z - hz4) < 0.05)) return;
      const hh = Math.min(h, rockCap(x, z));
      if (hh < 0.95) return;
      TREEPTS.push([x, z]);
      TALL.push([x, z, hh]);
      // a pine on a room's back or sides, a step from where she walks, is a tree of its own: a tap shakes it. All the
      // others are plain cards in one piece (one draw, for the phone)
      if (
        // (the owl's pines: trees of their own, so that she can shake it and a tap can find her)
        OWL_HIDES.some(q => q[2] === 'pine' && Math.hypot(x - q[0], z - q[1]) < 0.75) ||
        // (and those her sister hides behind)
        HIDE_PINES.some(([hx2, hz2]) => Math.hypot(x - hx2, z - hz2) < 0.75) ||
        (d < 1.25 &&
          hh > 1.6 &&
          ROOMS.some(r => inPoly(r.floor, x, z + 1.1) || inPoly(r.floor, x - 1.1, z) || inPoly(r.floor, x + 1.1, z)))
      )
        loosePines.push(S.pine(x, z, riseAt(x, z), hh, PINES[n % 4]));
      else {
        deepWood.add('pine', x, riseAt(x, z), z, {
          v: (n % 4) * 3 + (Math.floor(Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453)) % 3),
          scale: hh,
          flip: false
        });
        DEEP.push([x, z]);
        nDeep++;
      }
    };
    // (the wood is laid from the corner the island had before its north-west grew: from the new one every tree on it would stand somewhere else.
    // What grew is planted after it, by its own dice)
    const row = gz2 => ((Math.round(gz2 / GAP) % 2) * GAP) / 2;
    for (let gz2 = OLD[1]; gz2 < OLD[3]; gz2 += GAP * 0.87) for (let gx2 = OLD[0] + row(gz2); gx2 < OLD[2]; gx2 += GAP) pineAt(gx2, gz2, R);
    const R2 = rng(277);
    for (let gz2 = OLD[1] - 2 * GAP * 0.87; gz2 < -5; gz2 += GAP * 0.87)
      for (let gx2 = OLD[0] + row(gz2) - 2 * GAP; gx2 < (gz2 < OLD[1] - 0.01 ? 0 : OLD[0] + row(gz2) - 0.01); gx2 += GAP) pineAt(gx2, gz2, R2);
    // Fill gaps at the near corners only where the forest grid left room. Keep both
    // approaches open and use the same camera clearance as the rest of the wood.
    for (const [dx, dz, v] of [[-2.95, 2.45, 1], [2.85, 2.65, 7]]) {
      const x = BELLS[0] + dx, z = BELLS[1] + dz;
      const scale = Math.min(2.35, tallest(x, z) * 0.94);
      if (scale < 1.4 || !onLand(x, z) || near(x, z) < 0.65) continue;
      if (TREEPTS.some(([a, b]) => Math.hypot(a - x, b - z) < 0.84)) continue;
      if (S.solids.some(q => Math.hypot(q.x - x, q.z - z) < 1)) continue;
      deepWood.add('pine', x, riseAt(x, z), z, { v, scale, flip: false });
      TREEPTS.push([x, z]);
      TALL.push([x, z, scale]);
      DEEP.push([x, z]);
      nDeep++;
    }
    deepWood.build();
    // Only the tapped trees open their eyes: two dark ovals, the same as the sleepy pines' when they wake, and no mouth
    // (Oscar, 2026-12-20: smiling trees "looks creepy/cringe. maybe just the eyes like the trees that get woken up").
    // Share the artwork and move it with the swaying card.
    const smile = partCard(
      {
        w: 120,
        h: 72,
        draw(g) {
          for (const x of [38, 82]) piece(g, '#433627', E(x, 28, 6, 9), 0.2);
        }
      },
      0.32
    );
    const smilingTrees = [...loosePines, cabinTree, orchardTree];
    function smiles(dt) {
      for (const t of smilingTrees) {
        if (t.wob > 0.8) {
          if (!t.smile) {
            t.smile = new THREE.Mesh(smile.geometry, smile.material);
            t.smile.userData.live = true;
            t.smile.position.set(0, t.card ? t.top * 0.43 : t.top - 0.18, t.card ? 0.025 : 0.13);
            t.sway.add(t.smile);
          }
          t.happy = 1.45;
        }
        if (t.smile) t.smile.visible = (t.happy -= dt) > 0;
      }
    }
    // (the owl's pine: the wood's own pine nearest the spot, given to her hide and seek)
    for (const q of OWL_HIDES)
      if (q[2] === 'pine') {
        const t = loosePines.reduce((a, b) =>
          Math.hypot(b.x - q[0], b.z - q[1]) < Math.hypot(a.x - q[0], a.z - q[1]) ? b : a
        );
        q[0] = t.x;
        q[1] = t.z;
        q[3] = t;
      }
    // (the one at the back is behind the log now: three of the four)
    const hidePines = HIDE_PINES.filter((_, i) => i !== 1).map(([hx2, hz2]) =>
      loosePines.reduce((a, b) => (Math.hypot(b.x - hx2, b.z - hz2) < Math.hypot(a.x - hx2, a.z - hz2) ? b : a))
    );
    for (const t of loosePines) t.passes = true;
    console.log('TREES', n, nDeep, loosePines.length, LOW.length);

    // the forest's own floor (flora.js): ferns, toadstools, fallen leaves, and a few flowers to pick, no tufts. Planted, not
    // scattered (docs/plan/look.md): beds of ferns and carpets of fallen leaves among the trunks, fairy rings in the shade, a glade of
    // bluebells at the end of its own little trail and a few on the back rims of the clearings where somebody lives
    // (the wood's trunks, by the half step: no fern grows out of one)
    const TREEH = new Set(TREEPTS.map(([x, z]) => Math.round(x * 2) + ',' + Math.round(z * 2)));
    const treeNear = (x, z) => {
      const i = Math.round(x * 2),
        j = Math.round(z * 2);
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (TREEH.has(i + a + ',' + (j + b))) return true;
      return false;
    };
    const spotAt = (x, z) => {
        const on = inPoly(GRASS, x, z) ? GRASS : inPoly(GRASS_E, x, z) ? GRASS_E : null;
        if (
          !on ||
          edgeDist(on, x, z) < 0.3 ||
          inPoly(ROCK, x, z) ||
          edgeDist(ROCK, x, z) < 0.25 ||
          (Math.abs(x - ax) < 1.5 && Math.abs(z - az) < 1.2) ||
          RISES.some(r => edgeDist(r.pts, x, z) < 0.2) ||
          S.solids.some(q => Math.hypot(q.x - x, q.z - z) < 0.45) ||
          treeNear(x, z)
        )
          return null;
        if (laid.some(o => edgeDist(o, x, z) < 0.35)) return null; // (never astride a path's edge: ferns grew onto them)
        return [x, riseAt(x, z) + (laid.some(o => inPoly(o, x, z)) ? 0.018 : 0), z];
      },
      okAt = (x, z) => !!spotAt(x, z),
      // (ground cover where it is seen: in the wood's edge round the rooms and ways, not deep in it)
      inWood = (x, z) => okAt(x, z) && !inClearing(x, z, 0.3) && near(x, z) < 2.4,
      anywhere = R2 => [BOX[0] + R2() * (BOX[2] - BOX[0]), BOX[1] + R2() * (BOX[3] - BOX[1])],
      FR = rng(403);
    // Small groups against the pines. Check each frond's position as well as the centre of its bed.
    const fernOk = (x, z) => {
      if (!okAt(x, z) || FLARES.some(f => inPoly(f, x, z) || edgeDist(f, x, z) < 0.8)) return false;
      const gap = near(x, z);
      if (gap < 0.8 || gap > 1.65) return false;
      let trunks = 0;
      for (const [px, pz] of TREEPTS) {
        if ((px - x) ** 2 + (pz - z) ** 2 < 2.2 ** 2) trunks++;
        if (trunks === 3) return true;
      }
      return false;
    };
    const fernBeds = findSpots(FR, 7, 5, anywhere, fernOk),
      rings = findSpots(FR, 6, 5, anywhere, inWood, fernBeds),
      carpets = findSpots(FR, 12, 3.4, anywhere, inWood, rings),
      bells = [
        [BELLS[0] + 3.7, BELLS[1] - 0.2, 0.39, 0.34, 14],
        [gx - 1.8, gz - 2.1, 1.2, 0.7, 12]
      ]; // (none by the nook: there they stood between her and the witch)
    // the ferns and the fairy rings' toadstools cut from paper, all of them one piece (cardfield.js)
    // (the ferns bend aside as she walks through them and spring back: cardField's sway)
    const shrooms = cardField(S, { toadstool: TOADSTOOL, fern: FERNCARD }, null, { sway: ['fern'] }),
      TR = rng(404);
    for (const [cx, cz] of fernBeds)
      for (const [x, z] of inOval(FR, cx, cz, 0.62, 0.46, 3, 0.32, fernOk)) {
        // (keep the doorsteps clear)
        if (GNOMES.some(([px, pz]) => Math.hypot(x - px, z - pz) < 1.4)) continue;
        const at = spotAt(x, z);
        if (at) shrooms.add('fern', at[0], at[1], at[2], { scale: 0.7 + TR() * 0.25 });
      }
    // (the low side of a room, towards its camera, where no tree may stand, is left bare: ferns there looked walkable)
    for (const [cx, cz] of rings)
      for (let i = 0, k = 7; i < k; i++) {
        const at = spotAt(cx + Math.cos((i / k) * 6.283) * 0.55, cz + Math.sin((i / k) * 6.283) * 0.42);
        if (!at) continue;
        const scale = 0.75 + TR() * 0.4;
        // (none in the owl's log or behind it, only before its end)
        if (OWL_HIDES.some(([x, z, kind]) => kind === 'log' && Math.abs(at[0] - x) < 0.95 && at[2] < z + 0.12)) continue;
        // (nor half behind the fern the fawn leaps over: LEAPS, below)
        if (Math.abs(at[0] - ox - 0.62) < 0.6 && at[2] < oz - 1.7) continue;
        // (nor on the gnomes' doorsteps)
        if (HOMES.some(([px, pz]) => Math.hypot(at[0] - px, at[2] - pz) < 1.6)) continue;
        shrooms.add('toadstool', at[0], at[1], at[2], { scale });
      }
    // Little families of caps follow the damp sides of the roots and hollow stump.
    for (const [dx, dz, scale] of [
      [-1.4, -2.58, 2.5], [-1.72, -2.47, 1.6], [-1.2, -2.42, 1.3],
      [0.26, -2.5, 2], [0.56, -2.4, 1.4],
      [-4.2, 2.8, 2.1], [-3.84, 2.86, 1.4]
    ]) {
      const x = CR[0] + dx, z = CR[1] + dz;
      shrooms.add('toadstool', x, riseAt(x, z), z, { v: 0, scale });
    }
    // and a few by themselves beside the ways, each little group at the foot of a pine on the side away from the camera, just
    // off where she walks: [x, z, scale], placed by hand
    const BYWAYS = [
      // the way east from the beech, past the man who plays a tree
      [[7.62, -42.08, 1.1], [7.3, -42.2, 0.75], [7.98, -41.98, 0.85]],
      // the way to the cabin
      [[19.62, -41.72, 1.05], [19.86, -41.82, 0.75]],
      // the way to the oak
      [[24.28, -37.92, 0.9], [24.5, -37.74, 1.15], [24.92, -37.74, 0.75], [23.98, -37.85, 0.7]],
      // from the witch's garden down to the hedgehog
      [[-24.05, -36.55, 1.1], [-23.86, -36.3, 0.8], [-23.78, -36.62, 0.9]],
      // up from the jetty to the bluebells
      [[-20.86, -28.88, 1.0], [-20.62, -28.98, 0.75]]
    ].map(q => q.map(([x, z, scale]) => [...W([x, z]), scale]));
    for (const [x, z, scale] of BYWAYS.flat()) shrooms.add('toadstool', x, riseAt(x, z), z, { scale });
    // A little pair under the blue pine, on the outside of its tap area.
    for (const [dx, dz, scale] of [[-0.62, 0.48, 2.2], [-0.92, 0.36, 1.5]]) {
      const x = HOMES[2][0] + dx, z = HOMES[2][1] + dz;
      shrooms.add('toadstool', x, riseAt(x, z), z, { v: 0, scale });
    }
    // the undergrowth the fawn leaps over, on the back rim of its glade, either side of the way to the picnic: ferns, a hazel
    // bush, an old trunk (forest-jokes.js deerLeaps; from right to left)
    const LEAPS = [
      [ox + 0.62, oz - 1.78, 0.42],
      [ox - 1.75, oz - 1.72, 0.66],
      [ox - 4.0, oz - 1.95, 0.5]
    ];
    shrooms.build();
    for (const [i, name, spec] of [
      [0, 'varenbos', FERN],
      [1, 'hazelaar', BUSH],
      [2, 'boomstam', LOG]
    ]) {
      const f = S.figure(name, spec);
      f.thing = true;
      [f.x, f.z] = S.at([LEAPS[i][0], LEAPS[i][1]]);
      if (i) S.solid({ x: LEAPS[i][0], z: LEAPS[i][1], r: 0.34, of: ['hert'] });
    }
    // the boars' own tree, right behind them: they root for what falls out of it, and she rubs her side on it
    const BOARTREE = S.lollipop(bx + 0.1, bz - 0.5, H_GRASS, 0.95, '#bda352', '#d3bd6c', 482, 1.35);
    // A single puffball on the quiet rim of the fawn's lawn.
    const PUFFS = [[ox - 1.62, oz + 0.68]];
    const puffs = puffballs(S, PUFFS),
      glow = fireflies(
        S,
        ['glade', 'beech', 'fawn', 'bluebells', 'nest', 'nook'].map(n => {
          const r = room(n);
          return [r.x, r.z, Math.min(r.w, r.d) * 0.8];
        }),
        4
      );
    plantAt(
      S,
      carpets.flatMap(([cx, cz]) => inOval(FR, cx, cz, 1.1, 0.75, 11, 0.16, okAt).map(([x, z]) => spotAt(x, z))),
      405,
      fallenLeaf
    );
    // The wind sweeps leaves past the swing and into the heap.
    const drift = Array.from({ length: 19 }, (_, i) => {
      const t = i / 18, x = BEECH[0] - 3.05 + 3.42 * t + 0.15 * Math.sin(i * 5),
        z = BEECH[1] + 1.32 + 1.32 * t + 0.31 * Math.sin(t * 5) + 0.13 * Math.cos(i * 4);
      return [x, riseAt(x, z), z];
    });
    plantAt(S, drift, 934, fallenLeaf);
    const flowers = bells.flatMap(([cx, cz, width, depth, count]) =>
      inOval(FR, cx, cz, width, depth, count, 0.26, okAt).map(([x, z, rr]) => [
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
      uil: owl(S, rx + 1.6, rz + 0.75, 1.7), // (on the lowest ledge of the rock)
      // (right of the ladder; the one with the hollow lives on its left)
      eekhoorn: squirrel(S, tx + 0.95, tz + 0.6, 1.4, 'eekhoorn', [tx, tz - 0.15, 0.5]),
      // more of the forest's own (Oscar: deer, boar, squirrels): a shy fawn that grazes in the orchard, a row of boar piglets rooting in the west, two more squirrels
      hert: deer(S, [
        [ox - 0.4, oz + 0.2],
        [ox + 1.6, oz - 0.8],
        [ox - 1.8, oz + 0.6]
      ]),
      zwijn: boars(S, bx, bz),
      // (the second squirrel keeps to the cabin end of the east way; a seed she plants grows in a room)
      eekhoorn2: forestLife(
        S,
        [
          ...[
            [14.9, -1.6],
            [16.3, -2.6]
          ].map(M),
          [ax, az + 1.75],
          [ax + 2.2, az + 0.9]
        ],
        // (and never before a door or where something is done: Oscar, 2026-12-22, a tree she had planted stood in front of
        // the cabin's door)
        (x, z) =>
          inRoom(x, z, -0.4) &&
          !inPoly(ROCK, x, z) &&
          ![
            [ax, az + 1.6, 1.3],
            [rx, mouthZ + 1.0, 1.3],
            [hwx - 1, hwz + 1.5, 2.0],
            [gx, gz, 2.0],
            [CR[0] + 1.8, CR[1] - 3.0, 1.9], // (the fox's ferns)
            // (the big heap of leaves)
            ...LEAFY.map(([x, z]) => [x, z, 2.6]),
            [HARPIST[0], HARPIST[1] + 0.6, 1.8]
          ].some(([qx, qz, r]) => Math.hypot(x - qx, z - qz) < r)
      ),
      // the fox and the wood mouse in their three ferns right of the beech: each fern, and from where it leaps at it (clear of
      // the beech and of where her sister and the unicorn wait)
      bosvos: fox(S, {
        ferns: [
          [0.96, -3.26, 1.5, -2.46],
          [1.9, -3.6, 1.1, -2.9],
          [2.8, -3.1, 1.9, -2.5]
        ].map(([x, z, fx, fz]) => [CR[0] + x, CR[1] + z, CR[0] + fx, CR[1] + fz]),
        rests: [
          [1.5, -2.3],
          [2.5, -2.1],
          [0.6, -2.0]
        ].map(([x, z]) => [CR[0] + x, CR[1] + z]),
        behind: [
          [-1.1, -3.94],
          [-0.28, -3.92]
        ].map(([x, z]) => [CR[0] + x, CR[1] + z])
      }),
      eekhoorn3: squirrel(S, tx - 1.45, tz + 0.65, 1.2, 'eekhoorn3', [tx, tz - 0.15, 0.5])
    };
    // her feather at night: hide and seek through the wood to her nest in the old hollow tree (owlseek.js); the lantern
    // finds fireflies, glowing toadstools and a fox's eyes on the way
    const hoots = owlSeek(S, live.uil, {
      hides: OWL_HIDES,
      tapped: i => OWL_HIDES[i][2] === 'log' && cross.tapLog(),
      nest: NEST,
      sights: [
        [7.4, -2.6, 'vuurvliegjes'],
        [-6.4, -2.9, 'paddenstoelen'],
        [-8.6, -9.3, 'vos']
      ].map(([x, z, k]) => [...M([x, z]), k])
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
    // the picnic in the clearing: the hedgehog, fawn and two squirrels join her (picnic.js); butterflies about
    // the witch's house in her own corner (laid above, before the trees: Oscar, "she needs her own little house")
    const house = witchHut(S, hwx, H_GRASS, hwz);
    for (const [cx, cz] of [
      [hx + 0.6, hz - 0.4],
      [nx - 1.0, nz - 0.6],
      [ox + 1.4, oz - 1.2],
      [gx + 1.6, gz - 0.8]
    ])
      S.coinAt(cx, cz); // coins lying about: in the harp's glade, the nook, the orchard, the picnic's glade
    const heks = witch(S, hwx - 2.0, hwz + 1.5, house); // the witch and her pot, outside her door, left of it (folk.js)
    // The red mushroom is both his seat and the top of the ring. Whoever listens sits all round the ring, just outside its
    // toadstools: she in front, the animals round the sides, a gap behind him ([x, z, half width, half depth], folk.js rimArc)
    const CONCERT_RIM = [FAIRY[0], FAIRY[1], 3.0, 2.4];
    const harpO = {
      sound: () => playSolo('harp', 'bos'),
      play: [0, 1],
      rest: 0,
      end: 3,
      from: [0.33, 1.0],
      solid: 0,
      once: true,
      rim: CONCERT_RIM,
      guests: () => [live.egel, live.eekhoorn, live.eekhoorn2, live.eekhoorn3, live.hert, live.zwijn]
    };
    const harp = musician(S, 'harpist', PEOPLE2.harpist, PROPS2.noot2, HARPIST[0], HARPIST[1], harpO); // she sits and listens, and all the forest's animals come and sit round the harp (not the owl on her ledge)   // (folk.js)
    S.solid({ x: HARPIST[0], z: HARPIST[1], r: 0.5 });
    const thePicnic = picnic(S, gx - 0.1, H_GRASS + 0.02, gz + 0.1, [
      live.egel,
      live.eekhoorn,
      live.hert,
      live.eekhoorn3
    ]);
    const flies = {
      vlinder1: butterfly(S, BELLS[0] + 3.64, BELLS[1] - 0.18, 'v1'),
      vlinder2: butterfly(S, ox, oz + 0.3, 'v2', '#bba6ea', '#f6efe2')
    };

    jetty(S, 'bos', bosGrow([-17.7, 10.2]), [-0.6, 0.8]); // a jetty of round logs in the west: the boat comes in here too (boat.js, jetty.js)
    // the red mushroom with white dots the witch's shrinking potion wants: once she has asked for it, the boar piglets root it
    // up (potion.js). (It used to stand in the clearing where the paths meet, found before the witch was ever met. Oscar)
    // what they do at a tap (forest-jokes.js): before the mushroom, which falls back on the boars' own tap; after the fawn is
    // made a companion, so that its leaps go before following her
    const jokes = {
      herten: deerLeaps(S, live.hert, LEAPS),
      graver: digger(S, live.eekhoorn, [
        [tx + 1.7, tz + 0.75],
        [tx + 2.4, tz + 0.2],
        [tx + 1.3, tz + 1.35],
        [tx + 3.1, tz + 0.7],
        [tx + 1.1, tz + 2.0],
        [tx + 2.0, tz + 1.7],
        [tx + 2.7, tz + 1.4]
      ]),
      wangen: cheeks(
        S,
        live.eekhoorn3,
        [
          // (fallen under the crown's left half)
          [tx - 1.75, tz + 1.15],
          [tx - 2.45, tz + 0.55],
          [tx - 2.2, tz + 1.6],
          [tx - 3.0, tz + 1.05],
          [tx - 1.35, tz + 1.75]
        ],
        [tx, tz],
        theTree.hollow
      ),
      schurker: rubber(S, live.zwijn, BOARTREE, () => theShroom.state().digging)
    };
    const theShroom = mushroom(S, live.zwijn);
    // the leaves, each heap by its number: 0 the tidy gnomes', on the open lawn west of the way up from the bridge
    // (tidygnomes.js), 1 the hedgehog's, 2 the old beech's
    const TIDYHEAP = [BR[0] - 1.9, BR[1] - 3.0];
    const leaves = leafPiles(
      S,
      [
        // (well up from the shore)
        [...TIDYHEAP, 90, 1.5],
        // (the hedgehog's heap in its nook, higher and wider: it dives under it, woodland.js)
        [...HEAP, 40, 1.35],
        // the old beech's own, on its clearing: a wide one to run through
        ...LEAFY.map(p => [...p, 315, 3.05])
      ],
      riseAt,
      (x, z) => inPoly(GRASS, x, z) || inPoly(GRASS_E, x, z)
    );
    // her sister's places for hide and seek (crossing.js): the beech's own heaps come after the three others
    cross.hideIn({
      pines: hidePines,
      leaves,
// (two places in the wide heap: its left and its right half)
      heaps: [-0.83, 0.83].map(dx => [2, [LEAFY[0][0] + dx, LEAFY[0][1]]]),
      log: hoots.covers[OWL_HIDES.findIndex(q => q[2] === 'log')],
      // (the stump of a tree that stood at the clearing's south-west rim, and a big fern in the wood's edge between the
      // heap and the lane: either side of the open grass, both clear of the ways)
      stump: [CR[0] - 4.6, CR[1] + 2.6],
      fern: [CR[0] + 1.9, CR[1] + 3.2]
    });
    const wood = woodland(
      S,
      FAIRY,
      riseAt,
      {
        hedgehog: live.egel,
        nook: [nx, nz],
        heapAt: HEAP,
        perchTree: cabinTree,
        leaves,
        heap: 1
      }
    );
    const tidy = tidyGnomes(S, { leaves, heap: 0, at: TIDYHEAP, wide: 1.5, ground: riseAt });
    const gnomes = gnomeTower(S, {
      homes: HOMES,
      colours: PINES,
      // (where the tower stands: beside her as she comes in, else further back or west)
      spots: [
        [0.78, 0.24],
        [0.0, -0.56],
        [-0.98, 0.3]
      ].map(([dx, dz]) => [BELLS[0] + dx, BELLS[1] + dz]),
      ground: riseAt,
      flutter: (x, z) => flies.vlinder1.visit(...S.at([x, z]), 0.25)
    });
    // with the potion she gets as small as they are, and runs in at one door and out at another (gnomesize.js)
    const tiny = gnomeSize(S, { crew: gnomes.crew, mid: BELLS, from: M([-14.2, 7.3]), ground: riseAt });
    // The bells lead from the sleeping pines to the beech.
    const BLUES = (() => {
      // (six along the lane, each right across the way from a pine, so in the gap between two on its own side: clear of the
      // trunks and of the low camera behind the girls)
      const pts = [];
      for (let k = 0; k < 6; k++) {
        const i = Math.floor(k * 2.2),
          { s, trees } = LANE.pairs[i],
          p = LANE.at(s);
        pts.push([2 * p[0] - trees[0][0], 2 * p[1] - trees[0][1]]);
      }
      for (const index of [1, 2, 6, 9]) {
        for (const [f, side] of [
          [0.24, 0.56],
          [0.5, -0.56],
          [0.76, 0.56]
        ])
          pts.push(along(WAYS[index][0], f, side));
      }
      return pts;
    })();
    // Once the pines stand up, the wood is open (Oscar, 2026-12-19: "do we really need the sort of invisible walls in the
    // forest. initially, to prevent proceeding, yes, but afterwards ... do we?"; "if it doesnt hurt perfromance then yes
    // open up"): all the forest floor can be walked on, and what stops her is a pine, as wide as its lowest branches (the
    // loose pines are solids of their own already). Until the pines wake, only the rooms and the ways are floors. Made
    // last, so every other floor comes first where they lie over each other
    S.feet(DEEP, 0.36);
    // She goes in among the trees only as far as the camera still sees her: a spot is open while no pine stands between it
    // and the camera that looks there (the camera of the room it lies by, else the ways' camera), by the same line the
    // wood was laid by (`tallest`, above). Behind the first trees she would be gone (and trees never vanish): there the
    // tree she would go behind is what stops her. Worked out for a spot the first time anyone asks, then kept
    const [wx0, wz0] = S.at([0, 0]),
      seenMemo = new Map();
    // (asked for every spot of the wood: no small lists made in here, they were a third of a gigabyte of scrap)
    const BIG = [
      [ax, az, 2.6, 1.8],
      [...NEST, 3.2, 0.8]
    ];
    const seenAt = (x, z) => {
      let c = WAYCAM,
        best = 2.4;
      for (const r of ROOMS) {
        const e = inPoly(r.floor, x, z) ? 0 : edgeDist(r.floor, x, z);
        if (e < best) {
          best = e;
          c = r.cam;
        }
      }
      // (only a pine close in front of her counts: the one she would step behind, right there beside her, so what stops
      // her is a tree. A pine is a cone about as wide at its foot as 0.58 of its height: where the line from the camera to her head
      // passes it at height L, it is 0.29 (h - L) wide either side, and her head a hand's width)
      for (let i = 0; i < TALL.length; i++) {
        const p = TALL[i],
          h = p[2],
          dx = p[0] - x,
          dz = p[1] - z,
          d = dx * c.u[0] + dz * c.u[1];
        if (d <= 0.1 || d > 1.6) continue;
        const L = 1.0 + ((c.H - 1.0) * d) / c.D;
        if (h > L && Math.abs(dx * c.u[1] - dz * c.u[0]) < 0.29 * (h - L) + 0.12) return false;
      }
      // (and the two big things she could go behind: the cabin, the owl's hollow tree. [x, z, height, half width])
      for (let i = 0; i < BIG.length; i++) {
        const p = BIG[i],
          h = p[2],
          w = p[3],
          dx = p[0] - x,
          dz = p[1] - z,
          d = dx * c.u[0] + dz * c.u[1];
        if (d > 0.1 && d < 4.5 && h > 1.0 + ((c.H - 1.0) * d) / c.D && Math.abs(dx * c.u[1] - dz * c.u[0]) < w + 0.12)
          return false;
      }
      return true;
    };
    const openAt = h => (x, z) => {
      const i = Math.round((x - wx0) * 5),
        k = Math.round((z - wz0) * 5),
        key = i * 100003 + k;
      if (!seenMemo.has(key)) seenMemo.set(key, seenAt(i / 5, k / 5));
      return seenMemo.get(key) ? h : null;
    };
    const woods = [
      ...RISES.map(r => S.floor(r.h, r.pts)),
      S.floor(H_GRASS, GRASS, 0.35),
      S.floor(H_GRASS, GRASS_E, 0.35)
    ];
    for (const f of woods) {
      f.off = true;
      f.fn = openAt(f.h);
      // (the rooms' cameras hold her while she is in among the trees: paper.js shotFor)
      f.wild = true;
    }
    const wake = forestWake(S, {
      woods,
      harp,
      wood,
      ground: riseAt,
      // (her side of the sleepy trees: the glade, its pocket, the landing and the bridge's end)
      inGlade: (x, z) =>
        inPoly(GL.floor, x, z) || edgeDist(GL.floor, x, z) < 0.9 || FLARES.some(f => inPoly(f, x, z)) || z > 11,
      gate: gateAt.at,
      across: gateAt.across,
      blues: BLUES,
      lane: LANE,
      // (which pair each bluebell opens with: the lane's own six; the others, further off, with the first pair)
      blueOf: BLUES.map((p, i) => {
        const { s } = LANE.find(...p);
        return i > 5 || s < LANE.pairs[0].s - 1.6
          ? -1
          : LANE.pairs.reduce((a, q, k) => (Math.abs(q.s - s) < Math.abs(LANE.pairs[a].s - s) ? k : a), 0);
      }),
      arrive: () => cross.invite(),
      beech: BEECH
    });
    S.steerTap(wake.steer);
    // high grass that bends (wildgrass.js): among the trees that shut her out, and on the lane of sleeping pines from side to side.
    // Not over what hides or lives in the wood's edge, nor where the red toadstool comes up
    const KEEP_SHORT = [
      [bx + 1.35, bz + 0.45, 0.9],
      [...SHOP, 2.5],
      ...GNOMES.map(([x, z]) => [x, z, 0.65]),
      ...OWL_HIDES.filter(q => q[2] !== 'pine').map(([x, z]) => [x, z, 1.1]),
      ...BLUES.map(([x, z]) => [x, z, 0.3]),
      ...shrooms.cards.map(c => [c.x, c.z, c.kind === 'fern' ? 0.5 : 0.35]),
      // (nor between those by the ways and the camera: a tuft is twice as high as they are)
      ...BYWAYS.flat().map(([x, z]) => [x, z + 0.4, 0.45]),
      [WATCHER[0], WATCHER[1], 0.8]
    ];
    // (what stands there but the pines: round those it grows)
    const PINE_AT = [...TALL, ...LANE.pairs.flatMap(q => q.trees)],
      THINGS_THERE = S.solids.filter(q => !PINE_AT.some(([x, z]) => Math.hypot(q.x - x, q.z - z) < 0.12));
    const highGrass = forestGrass(S, {
      trunks: TALL,
      low: LOW,
      near,
      lane: LANE,
      box: BOX,
      ok: (x, z) => {
        for (let i = 0; i < KEEP_SHORT.length; i++) {
          const q = KEEP_SHORT[i],
            dx = q[0] - x,
            dz = q[1] - z;
          if (dx * dx + dz * dz < q[2] * q[2]) return 0;
        }
        for (let i = 0; i < THINGS_THERE.length; i++) {
          const q = THINGS_THERE[i],
            dx = q.x - x,
            dz = q.z - z,
            r = (q.r || 0.2) + 0.1;
          if (dx * dx + dz * dz < r * r) return 0;
        }
        if (inPoly(ROCK, x, z) || edgeDist(ROCK, x, z) < 0.3) return 0;
        const on = inPoly(GRASS, x, z) ? GRASS : inPoly(GRASS_E, x, z) ? GRASS_E : null;
        return on ? byEdge(edgeDist(on, x, z)) : 0;
      },
      figs: () => [S.eggCard(), ...Object.values(live).map(c => c.f), ...live.zwijn.figs.slice(1), ...bugs.figs],
      toCam: (x, z) => {
        let r = null,
          least = Infinity;
        for (const q of ROOMS) {
          const d = (q.x - x) * (q.x - x) + (q.z - z) * (q.z - z);
          if (d < least) {
            least = d;
            r = q;
          }
        }
        return inPoly(r.floor, x, z) || edgeDist(r.floor, x, z) < 2.5 ? r.cam.u : WAYCAM.u;
      },
      hues: ['#2f5029', '#3f632f', '#446b33', '#5c8046']
    });
    return {
      comes: 'level', // (a tap on anything here brings her to it: comeUp in paper.js)
      pets: [live.eekhoorn, live.eekhoorn2, live.eekhoorn3, live.egel, live.hert].map(c => c.f),
      step: e => {
        smiles(e.dt);
        wood.step(e);
        tiny.step(e);
        gnomes.step(e);
        tidy.step(e);
        leaves.step(e);
        hoots.step(e);
        cross.step(e);
        bugs.step(e.dt);
        firstBeetle(e.dt);
        theShroom.step(e);
        outfits.step(e);
        for (const c of Object.values(live)) {
          if (c.f.perched && S.playing()) S.shared.table?.releaseGuest(c.f);
          if (!c.f.perched || c === live.eekhoorn2) c.step(e);
        }
        for (const q of Object.values(jokes)) q.end();
        for (const b of Object.values(flies)) b.step(e);
        bunch.step(e);
        grass.step(e);
        highGrass.step(e);
        shrooms.step(e);
        harp.step(e);
        heks.step(e);
        house.step(e);
        theTree.step(e);
        theCabin.step(e);
        thePicnic.step(e);
        wake.step(e);
        puffs.step(e);
        glow.step(e);
      },
      toys: {
        bladhut: outfits.toy,
        stuifzwammen: puffs,
        // (for tests: where the ferns are that bend as she walks through, the world's measure, and how many bend now)
        varens: {
          state: () => ({
            swaying: shrooms.state().swaying,
            ferns: shrooms.cards.filter(c => c.kind === 'fern').map(c => S.at([c.x, c.z]))
          })
        },
        vuurvliegjes: glow,
        woodland: wood,
        kabouters: gnomes,
        kabouterklein: tiny,
        opruimkabouters: tidy,
        bladeren: leaves,
        bugs,
        ...live,
        ...jokes,
        ...flies,
        uilroep: hoots,
        heks,
        heksenhut: house,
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
      // (the picture runs ahead of her: `ahead` in paper.js)
      // (in the rooms to either side only: at each room's foot stands the wood)
      leads: { near: 0 },
      shots: [
        // Each room has a camera of its own, nearly still while she is in it (Oscar, 2026-12-18: "like the candy island,
        // the forest should feel like it has separate areas"). Since 2026-12-19 the rooms are cut out of a thick wood and
        // each camera stands on its room's low side (`ROOMS` above lays the wood by these numbers: keep them alike).
        // Between the rooms, on the ways, the follow camera `bos`
        // the landing glade: the whole open lawn, the harpist at its back by the sleeping trees, the sea behind the camera
        moved('glade', {
          name: 'ingang',
          zone: [2.2, 4.2, 14.6, 13.4],
          ax: 8.4,
          az: 6.7,
          ly: 0.29,
          fx: 0.35,
          fz: 1.28,
          lag: 0.4,
          span: 12,
          tall: 7.5,
          rise: 0.68,
          riseTall: 0.72
        }),
        // See the high crown, the drift and the sign together as she comes off the lane.
        {
          name: 'kruispunt',
          aheadNear: 1,
          zone: [CR[0] - 6.2, CR[1] - 4.6, CR[0] + 6.2, CR[1] + 4.6],
          ax: CR[0] + 0.1,
          az: CR[1] - 0.1,
          // (she goes out of it towards the lane, south: the picture goes along)
          fx: 0.45,
          fz: 0.65,
          span: 12.5,
          tall: 6.7,
          rise: 0.46,
          riseTall: 0.44,
          yaw: -0.08,
          min: 4,
          ly: 1.05
        },
        // the cave's hollow, from the east, side on (Oscar, 2026-12-18, after the pictures: "Yes, cave from east"): the
        // rock's flank, the owl in profile on her ledge, the mouth at its left end. The forest's one bold turn, so the
        // stick keeps its old 'up' while it stays pushed (paper.js, `hold`)
        moved('cave', {
          name: 'grot',
          zone: [1.8, -9.3, 8.6, -5.2],
          ax: 5.2,
          // (a little further north than it was, so the rock's grown north end is in the picture: 2026-12-20)
          az: -8.0,
          fx: 0.6,
          fz: 0.3,
          lag: 0.7,
          span: 10,
          tall: 7,
          rise: 0.35,
          riseTall: 0.5,
          yaw: 1.3,
          ly: 0.9,
          hold: true,
          // (Oscar, 2026-12-22: it turned too fast)
          soft: true
        }),
        // the picnic: close to the blanket
        {
          name: 'picknick',
          zone: [gx - 2.4, gz - 1.9, gx + 2.4, gz + 1.9],
          ax: gx,
          az: gz + 0.3,
          fx: 0.2,
          fz: 0.2,
          span: 7.1,
          min: 4,
          tall: 5.4,
          rise: 0.36,
          riseTall: 0.46,
          yaw: -0.2
        },
        // the fawn's glade, where three ways meet
        {
          name: 'hert',
          zone: [ox - 2.6, oz - 1.9, ox + 2.6, oz + 1.9],
          ax: ox,
          az: oz + 0.2,
          fx: 0.3,
          fz: 0.2,
          span: 8.5,
          tall: 6.5,
          rise: 0.5,
          riseTall: 0.65,
          yaw: -0.2,
          ly: 0.3
        },
        // the owl's nest: tight, low and soft at the edges
        {
          name: 'uilennest',
          zone: [NEST[0] - 1.6, NEST[1] - 1.1, NEST[0] + 1.6, NEST[1] + 1.5],
          ax: NEST[0],
          az: NEST[1] + 0.5,
          fx: 0.3,
          fz: 0.3,
          span: 7,
          tall: 5,
          rise: 0.6,
          riseTall: 0.7,
          yaw: 0.2,
          ly: 0.6,
          dof: 1.6,
          min: 3
        },
        // the witch's garden, turned: her house at an angle, the pot in front
        moved('witch', {
          name: 'heks',
          zone: [-19.8, -4.2, -11.4, 1.0],
          ax: -15.6,
          az: -1.4,
          // (along with her down to the hedgehog's nook, which lies south)
          aheadNear: 1,
          fx: 0.45,
          fz: 0.6,
          span: 11.5,
          tall: 7.5,
          rise: 0.5,
          riseTall: 0.6,
          ly: 0.55,
          yaw: -0.4
        }),
        // the hedgehog's nook: level, close
        {
          name: 'egel',
          zone: [nx - 2.0, nz - 1.6, nx + 2.0, nz + 1.6],
          ax: nx,
          az: nz + 0.2,
          fx: 0.5,
          fz: 0.5,
          span: 9.5,
          tall: 6,
          rise: 0.52,
          riseTall: 0.55,
          min: 3
        },
        {
          name: 'klokjes',
          zone: [BELLS[0] - 2.45, BELLS[1] - 2, BELLS[0] + 3.1, BELLS[1] + 1.5],
          ax: BELLS[0] + 0.45,
          az: BELLS[1] - 0.5,
          fx: 0.32,
          fz: 0.32,
          span: 7.6,
          tall: 6,
          rise: 0.85
        },
        // the boar piglets, at the end of their own way, and the outfit shop on the west side of their glade
        {
          name: 'zwijnen',
          zone: [bx - 7.4, bz - 3.4, bx + 2.4, bz + 2.4],
          // (it hardly goes along to the east: the owl's nest is a secret, and stood in the picture there)
          ax: bx - 2.4,
          az: bz + 0.3,
          fx: 0.12,
          fz: 0.3,
          span: 12.5,
          tall: 5.5,
          rise: 0.5,
          riseTall: 0.65,
          yaw: 0.2,
          ly: 1.7,
          min: 3
        },
        // the cabin's clearing, turned from the south-east
        moved('cabin', {
          name: 'hut',
          zone: [16.3, -6.2, 21.5, -2.4],
          ax: 18.9,
          az: -4.0,
          fx: 0.3,
          fz: 0.3,
          span: 9,
          tall: 6.5,
          rise: 0.5,
          riseTall: 0.65,
          yaw: -0.4
        }),
        // the oak's lawn, the whole east lobe: at the oak's foot the camera is low on the grass, looking up at the treehouse
        {
          name: 'eik',
          zone: moved('oak', { zone: [20.4, -2.4, 30.4, 6.8] }).zone,
          ax: tx,
          az: tz + 1.4,
          fx: 0.55,
          fz: 0.5,
          lag: 1,
          span: 9.5,
          tall: 7,
          min: 3,
          rise: 0.1,
          riseTall: 0.2,
          ly: 1.4,
          yaw: -0.25,
          dof: 1.2,
          range: 1.4
        },
        // on the ways: behind her and a little above, the wood close on both sides
        { name: 'bos', span: 11, rise: 0.6, aheadNear: 1 }
      ],
      spots: { grot: [rx, 0.6, mouthZ] },
      places: {
        start: [BR[0] - 0.3, BR[1] - 2.2],
        hert: [ox - 0.4, oz + 1.2],
        zwijn: [bx, bz + 1.2],
        outfits: outfits.front,
        picnic: [gx - 0.2, gz + 1.3],
        witch: [hwx - 2.3, hwz + 2.85],
        harp: [HARPIST[0] + 0.6, HARPIST[1] + 1.3],
        // (where he plays once the forest is awake, and she sits to listen)
        concert: [FAIRY[0], FAIRY[1] + 1.85],
        // (between the first pair of the lane's pines)
        lane: LANE.at(LANE.s0 - 2),
        clearing: [CR[0] - 0.5, CR[1] - 0.2],
        crossing: [CR[0] - 0.5, CR[1] - 0.2],
        grot: [rx, mouthZ + 0.5],
        // (on the grass right of the cave, below the owl's ledge: the story book's owl point; at the mouth the pine hides her)
        owl: [rx + 1.9, mouthZ + 1.6],
        atelier: [ax, az + 2.3],
        fairy: [FAIRY[0], FAIRY[1] + 2.2],
        orchard: [ox, oz],
        nook: [nx, nz],
        oak: [tx, tz + 1.1]
      }
    };
  }
};
