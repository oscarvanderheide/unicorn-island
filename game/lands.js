// The world: where each set stands, and which sets exist together. A set file thinks in its own measure (its own middle at
// 0, 0); the stage puts it at ORIGIN and moves everything it registers there (paper.js buildSet).
import { blob, rng, edgeDist, inPoly } from './kit.js';
import { cutOut, inlet, soften } from './polyclip.js';

/** how spread out a set is: every place on it is this much further from the set's middle than on the pixel game's map at 0.6
 *  of a step per tile, while the things themselves keep their size. Oscar, 2026-11-26: at 1 everything felt cramped */
export const SPREAD = 1.7;
const K = SPREAD,
  wide = o => {
    for (const k of Object.keys(o)) {
      const v = o[k];
      o[k] =
        Array.isArray(v[0]) && Array.isArray(v[0][0])
          ? v.map(p => p.map(([x, z]) => [x * K, z * K]))
          : Array.isArray(v[0])
            ? v.map(([x, z]) => [x * K, z * K])
            : [v[0] * K, v[1] * K];
    }
    return o;
  };
/** how far the forest's shore lies from the village's: the length of the bridge between them. One number: change it and the
 *  forest, the bridge and the far shot all move with it */
export const NORTH_GAP = 13;
/** and how far the meadow's shore lies from the village's, over the east bridge */
export const EAST_GAP = 12;
export const ORIGIN = {
  eiland: [0, 0],
  dorp: [0, 0],
  bos: [1.2 * K, -12.5 * K - NORTH_GAP],
  huis: [-260, 0],
  wei: [9.97 * K + EAST_GAP + 15.2, 2.4 * K - 2.55]
}; // (the room inside her house stands far off to the side, beyond what any camera in the world can see)
/** where the theatre's hills stand when the village and the forest exist: behind the forest's north shore (on the island they stand at -16 and further) */
/** how much bigger the forest is than it was laid out (Oscar, 2026-12-19: "the island can be made somewhat larger to make
 *  the areas be located a bit further apart"): its shore and every place in the wood lie this much further from where the
 *  village's bridge lands, which stays where it was; its rooms keep their size (set-bos.js, `M`) */
export const BOS_GROW = 1.3;
const BOS_LANDING = [4.8 * K, 6.9 * K];
/** a place in the forest's measure as laid out -> where it is on the grown island */
export const bosGrow = ([x, z]) => [
  BOS_LANDING[0] + (x - BOS_LANDING[0]) * BOS_GROW,
  BOS_LANDING[1] + (z - BOS_LANDING[1]) * BOS_GROW
];
/** the west and north-west pushed further out, so that the clearing in the middle has room to be large (a place in the
 *  forest's measure, grown already, to where it is now): up to 5 steps west, 3 north. The south shore, the bridge, the
 *  jetty and everything east of the cave stay. The north-west corner another 4 west and 3 north, for the outfit shop in
 *  the boars' glade (forestshop.js) */
const eased = t => ((t = Math.max(0, Math.min(1, t))), t * t * (3 - 2 * t));
const BOS_NORTH = 3.2;
export const bosPush = ([x, z]) => {
  const X = x + ORIGIN.bos[0],
    Z = z + ORIGIN.bos[1];
  return [
    x - 5 * eased((-13 - X) / 12) * eased((-27 - Z) / 8) - 4 * eased((-17 - X) / 8) * eased((-41 - Z) / 8),
    z - BOS_NORTH * eased((9 - X) / 20) * eased((X + 40) / 12) * eased((-44 - Z) / 6) - 3 * eased((-8 - X) / 10) * eased((-46 - Z) / 6)
  ];
};
export const BACK = ORIGIN.bos[1] + bosGrow([0, -8.2 * K])[1] - BOS_NORTH - 5 + 16;
/** The worlds: every set of a world exists at once, built at the start (a far set costs nothing while it is out of view).
 *  The first test island is a world of its own; everything else is one world, joined by bridges and doors */
export const WORLDS = [
  ['eiland'],
  [
    'dorp',
    'bos',
    'huis',
    'wei',
    'strand',
    'regenboog',
    'kasteel',
    'grot',
    'hol',
    'winkel',
    'boomhut',
    'blokhut',
    'kasteelzaal',
    'schatkamer',
    'kasteeltrap',
    'kasteelpuzzel1',
    'kasteelpuzzel2',
    'kasteelpuzzel3',
    'kasteeltoren',
    'sneeuw',
    'duik',
    'vijverduik',
    'kersthuis',
    'kat',
    'raket',
    'palm',
    'maan',
    'duikboot',
    'diepzee',
    'verkeer',
    'ziekenhuis',
    'mri',
    'schouwburg',
    'kippenhok',
    'heksenkamer',
    'breiwinkel',
    'feestwinkel',
    'bladwinkel',
    'badwinkel'
  ]
];

/** the village (2026-12-20, docs/islands/dorp-v3-plan.md, "The walk from home"), in the world's measure: one shore round
 *  all of it, traced from the plan's map (docs/islands/dorp-v3.svg: a step is 20 of its points, the fountain at (1, 0)).
 *  Her home's shelf in the north-west above a winding lane; the square below it; the park (playground, pond, the purple
 *  hut's pine shelf) in the west; the kitchen gardens in the south past the brook. The east coast, where the forest's and
 *  the meadow's bridges and the jetty land, is where it always was. */
/** how much further south the lawn behind the gardens and its shore reach since 2026-12-27: room for high grass to mow. What lies on the
 *  shore there (skipping stones, drifts, sea thrift) moves along with this number */
export const DORP_SOUTH = 3.2;
export function dorpLand() {
  // a curve from a to b pulled towards c (as the map's own curves are drawn), n points, without its end
  const q = (a, c, b, n = 8) =>
      Array.from({ length: n }, (_, i) => {
        const t = i / n,
          u = 1 - t;
        return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]];
      }),
    line = (a, b, n = 4) => q(a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b, n),
    cut = (pts, seed, wob = 0.04) => {
      const R = rng(seed);
      return pts.map(([x, z]) => [x + (R() - 0.5) * wob, z + (R() - 0.5) * wob]);
    };
  // (the shore it always had, moved south from the gardens on: stretched between them and the point, the point itself its own shape)
  const south = ([x, z]) => [x, z + DORP_SOUTH * eased((z - 19) / 5)];
  const GRASS = cut(
    [
      // (2026-12-21, grown to the north-west and the south: the playground and the gardens each moved three steps away
      // from the pond and the square, a wooded bank in the room between. Oscar: "the areas need to feel a bit more
      // separated. so maybe island needs to be enlarged to accomodate")
      ...q([-33.8, -1.2], [-39.5, -16.5], [-21.5, -14.2], 16), // the playground's shoulder (grown again the same day: "you can make it bigger")
      ...q([-21.5, -14.2], [-18.0, -18.9], [-8.25, -17.7], 10), // behind her house
      ...q([-8.25, -17.7], [2.4, -17.65], [3.8, -9.8], 10),
      ...q([3.8, -9.8], [9.5, -12.2], [12.6, -8.6], 8), // the forest's bridge lands at x 10.2
      ...q([12.6, -8.6], [16.3, -4.8], [16.1, 0.6], 8),
      ...q([16.1, 0.6], [15.9, 6.2], [12.4, 9.5], 8), // the meadow's bridge at z 4.1, the jetty
      ...q([12.4, 9.5], [10.4, 11.3], [8.1, 11.4], 5),
      ...q([8.1, 11.4], [6.2, 27.4], [-4.4, 25.0], 18).map(south), // the farm (2026-12-21, further south: room for a yard and a field)
      ...q([-4.4, 25.0], [-16.4, 25.6], [-13.4, 9.5], 18).map(south),
      ...q([-13.4, 9.5], [-17.0, 10.4], [-20.35, 10.15], 6), // the pond's south bank
      // (2026-12-21: the purple hut's end went: the hut stands on an islet of its own now, ISLE below, and the shore
      // comes in to just past the pond's pines)
      ...q([-20.35, 10.15], [-24.6, 11.3], [-26.4, 8.2], 8),
      ...q([-26.4, 8.2], [-27.7, 4.6], [-26.9, 1.4], 8),
      ...q([-26.9, 1.4], [-28.2, 0.35], [-30.5, 0.35], 6),
      ...line([-30.5, 0.35], [-33.8, -1.2], 4)
    ],
    72
  );
  // the beach: the same shore a good step further out (where the coast turns in sharply, what would fold over itself goes)
  const SAND = inset(GRASS, -1.35).filter(([x, z]) => edgeDist(GRASS, x, z) > 1.2);
  // the cove: where the gardens' shore meets the pond's, the sand lies wide in the corner, in one hollow curve
  const COVE = [...q([-15.22, 17], [-16.3, 13.2], [-21.4, 11.75], 14), [-21.4, 11.75]];
  {
    const corner = ([x, z]) => x > -21.4 && x < -14 && z > 10.9 && z < 17,
      i = SAND.findIndex(corner);
    SAND.splice(i, SAND.filter(corner).length, ...COVE);
  }
  // (and the lawn comes out after it, so the sand is as narrow there as everywhere: a wide beach with nothing on it had no use)
  {
    const corner = ([x, z]) => x > -21.2 && x < -13 && z > 9.3 && z < 17.1,
      i = GRASS.findIndex(corner);
    GRASS.splice(i, GRASS.filter(corner).length, ...cut(q([-13.88, 17.0], [-14.9, 12.2], [-21.36, 10.45], 16), 73));
  }
  // where the brook drops onto the beach the lawn ends on both banks, square across the water in line with the fall (set-dorp.js):
  // the shore crossed the brook further on and at a slant, which left a thin green point on either side
  {
    const corner = ([x, z]) => x > 7.3 && x < 8.6 && z > 11.3 && z < 15.5,
      i = GRASS.findIndex(corner);
    GRASS.splice(i, GRASS.filter(corner).length, [8.45, 11.33], [7.87, 11.47], [7.04, 11.92], [6.84, 12.05], [6.73, 12.3], [6.72, 12.75], [6.82, 13.45], [6.98, 14.25], [7.1, 15.1]);
  }
  // the south point: the sand runs out a little way, for the skipping stones
  SAND.forEach((p, i) => {
    if (p[1] > 24 && p[0] > -8.5 && p[0] < 3.5) SAND[i] = [p[0], p[1] + 1.7 * Math.sin(((p[0] + 8.5) / 12) * Math.PI) ** 2];
  });
  // the sandbank before the brook's mouth: a hook of sand off the shore south of it, that catches what the stream brings
  const BANK = shoreThrough(
    [[7.3, 17.2], [8.6, 17.0], [9.6, 17.1], [10.5, 16.8], [10.95, 16.1], [11.45, 15.75], [11.95, 16.2], [12.0, 17.1], [11.4, 18.0], [10.2, 18.6], [8.8, 18.8], [7.1, 19.1]],
    83,
    5,
    0.04
  );
  {
    const beside = ([x, z]) => x > 5 && z > 17.1 && z < 18.95,
      i = SAND.findIndex(beside),
      out = BANK.filter(([x, z]) => x > 5 && !inPoly(SAND, x, z)),
      // (from the brook's side round the tip to the far side)
      start = out.reduce((a, p, k) => (p[0] < 8.8 && p[1] < 17.6 && (a < 0 || p[0] < out[a][0]) ? k : a), -1);
    SAND.splice(i, SAND.filter(beside).length, ...out.slice(start), ...out.slice(0, start));
    // (the brook's west bank bends on into the sandbank, no corner between them)
    const corner = ([x, z]) => x > 8.2 && x < 9.65 && z > 15.4 && z < 17.2,
      n = SAND.findIndex(corner);
    SAND.splice(n, SAND.filter(corner).length, [8.72, 15.5], [8.82, 16.0], [9.0, 16.45], [9.28, 16.8], [9.62, 17.0]);
  }
  // her home's shelf, a storey above the square: its front edge curls back at the right, where the lane goes down
  const HIGH = cut(
    [
      ...q([-18.5, -8.7], [-17.75, -17.4], [-8.85, -16.95], 12),
      ...q([-8.85, -16.95], [1.2, -17.2], [0.2, -9.55], 12),
      ...line([0.2, -9.55], [-3.1, -7.1], 4),
      ...q([-3.1, -7.1], [-9.5, -4.45], [-18.05, -6.35], 14),
      ...line([-18.05, -6.35], [-18.5, -8.7], 3)
    ],
    76,
    0.03
  );
  // (level across the head of the stair: the slanting front edge covered the top tread, all but a small triangle of it)
  {
    const near = ([x, z]) => x > -4.85 && x < -3.35 && z > -9,
      i = HIGH.findIndex(near),
      run = HIGH.filter(near);
    if (i >= 0) {
      const z = Math.max(...run.map(p => p[1]));
      HIGH.splice(i, run.length, [-3.3, z], [-4.9, z]);
    }
  }
  // the fortune teller's islet, off the west shore past the pond, a bridge's length of water between (Oscar, 2026-12-21:
  // "wouldnt be a bad idea maybe to have it really be a separate tiny island with a slightly longer bridge to get
  // there"); and the low rise on it that the purple hut stands on
  const ISLE_GRASS = blob(-38.5, 4.4, 3.9, 3.3, 78, 44, 0.05),
    ISLE = { GRASS: ISLE_GRASS, SAND: inset(ISLE_GRASS, -1.15) },
    KNOLL = blob(-38.6, 4.3, 2.7, 2.2, 77, 30, 0.04);
  // the duck pond: a lopsided bowl, deep to the north-west, with a narrow lip in the south-east where the brook leaves
  const POND = cut(
    [
      ...q([-21.15, 1.95], [-19.4, -0.3], [-16.8, 2.25], 12),
      ...q([-16.8, 2.25], [-14.5, 6.25], [-19.85, 5.9], 14),
      ...q([-19.85, 5.9], [-22.8, 5.15], [-21.15, 1.95], 10)
    ],
    86,
    0.03
  );
  return { SAND, GRASS, HIGH, KNOLL, POND, ISLE, COVE, BANK };
}
/** the forest's two bays, in its own measure (after the spread): coves [middle x, z, half width, half depth, seed] reaching
 *  up into the land from the south shore, one each side of where the village's bridge lands, so the landing glade stands
 *  on a point of land between them and the oak's lobe is a place of its own (Oscar, 2026-12-19, choosing the plan's
 *  option B: "With two bays") */
export const BOS_BAYS = [
  // [the line from out at sea up into the land, its half width at each point, seed]
  [
    [
      [-1.4, 19.0],
      [-2.5, 14.6],
      [-3.3, 11.0],
      [-3.5, 8.8]
    ],
    [11.0, 6.0, 2.9, 1.7],
    211
  ],
  [
    [
      [21.2, 15.6],
      [19.7, 11.0],
      [18.7, 7.8],
      [18.4, 6.0]
    ],
    [8.0, 4.4, 2.3, 1.35],
    212
  ]
];
export function bosLand() {
  const L = bosLand0();
  for (const k of ['SAND', 'GRASS', 'SAND_E', 'GRASS_E']) L[k] = L[k].map(bosGrow);
  L.under = L.under.map(P => P.map(bosGrow).map(bosPush));
  for (const k of ['SAND', 'GRASS', 'SAND_E', 'GRASS_E']) {
    // (the floor's inner outline keeps a little further from the water than the shore's edge)
    const m = k.startsWith('GRASS') ? 0.7 : 0;
    for (const [axis, widths, seed] of BOS_BAYS)
      L[k] =
        cutOut(
          L[k],
          inlet(
            axis.map(bosGrow),
            widths.map(w => w * BOS_GROW + m),
            seed
          )
        ) || L[k];
    // (the headlands either side of a cove rounded, as the sea wears them)
    L[k] = soften(L[k]).map(bosPush);
  }
  return L;
}
function bosLand0() {
  return wide({
    SAND: blob(0, 0, 15.2, 8.2, 201, 88, 0.04),
    GRASS: blob(0, -0.1, 14.4, 7.5, 202, 88, 0.04), // (bigger than the pixel game's forest: Oscar asked for more forest)
    SAND_E: blob(15.4, 0.3, 4.8, 5.4, 203, 56, 0.05),
    GRASS_E: blob(15.5, 0.3, 4.1, 4.7, 204, 56, 0.05), // the east: the treehouse glade
    under: [
      [0, 0.1, 15.6, 8.5, 211],
      [15.4, 0.4, 5.1, 5.7, 212]
    ].map(([cx, cz, rx, rz, seed]) => blob(cx, cz, rx, rz, seed, 56, 0.04)),
    bridge: [4.8, 6.9] // where the bridge from the village lands, in the forest's own measure
  });
}

/** a closed shore through hand-placed points (the set's measure): a smooth curve through each of them in turn, with a
 *  little scissor jitter, `per` points between two of them */
export function shoreThrough(pts, seed, per = 8, wob = 0.05) {
  const R = rng(seed),
    n = pts.length,
    out = [];
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [pts[(i - 1 + n) % n], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]];
    for (let k = 0; k < per; k++) {
      const t = k / per,
        t2 = t * t,
        t3 = t2 * t,
        cr = j =>
          0.5 *
          (2 * p1[j] +
            (-p0[j] + p2[j]) * t +
            (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 +
            (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3);
      out.push([cr(0) + (R() - 0.5) * wob, cr(1) + (R() - 0.5) * wob]);
    }
  }
  return out;
}
/** `pts` moved `d` inwards, each along the shore's normal there */
export function inset(pts, d) {
  const n = pts.length;
  let area = 0;
  for (let i = 0; i < n; i++) {
    const [ax, az] = pts[i],
      [bx, bz] = pts[(i + 1) % n];
    area += ax * bz - bx * az;
  }
  const s = area > 0 ? 1 : -1;
  return pts.map((p, i) => {
    const [ax, az] = pts[(i - 1 + n) % n],
      [bx, bz] = pts[(i + 1) % n],
      tx = bx - ax,
      tz = bz - az,
      l = Math.hypot(tx, tz) || 1;
    return [p[0] - (s * tz * d) / l, p[1] + (s * tx * d) / l];
  });
}
/** how far east the meadow's mountain end lies from where it was before 2026-12-20 (the valley and the farm came in
 *  between): everything at the waterfall and on the mountain, and the castle's island beyond, moved this much east */
// (six more for a wider farm: field, yard and pasture each on level ground of their own)
export const WEI_EAST = 36;
/** the meadow, in its own measure (made at its real size: not spread again). Since 2026-12-20 (Oscar: "wouldnt it make
 *  for a nicer experience when the meadow starts of with the corn field and then we get to a small open patch with a
 *  fence and the mama [ewe] ... then we get to the farmland ... further east the island narrows and we have to go through
 *  some valley and then we can climb"; docs/islands/wei-v2-plan.md) one long island from west to east: the corn's lobe
 *  where the village's bridge lands, a waist (the ewe's patch), the farm's lobe (the beach's bridge on its south shore), a
 *  second waist (the valley between rocks) and the mountain's lobe (the waterfall, the pool, the giant) */
export function weiLand() {
  const SAND = shoreThrough(
    [
      [-15.0, 2.55], // (where the village's bridge lands)
      [-15.9, -1.5],
      [-14.6, -6.8],
      [-10.4, -10.8],
      [-5.0, -12.1],
      [0.2, -10.8],
      [3.8, -7.8],
      [6.6, -5.7],
      [9.8, -6.9],
      // (the farm's lobe reaches far north, west and east: room between the buildings, and nothing near the water,
      // Oscar 2026-12-22: "way too close to the island edge")
      [8.4, -9.4],
      [8.2, -13.4],
      [11.2, -17.4],
      [15.4, -21.4],
      [21.6, -24.4],
      [30.6, -24.8],
      [37.2, -21.2],
      [40.4, -15.0],
      [40.4, -8.6],
      // (east of the farm the mountains, shore to shore, with one narrow gorge through them, and beyond it the basin under
      // the tall mountain: docs/islands/wei-east-plan.md)
      [41.4, -9.6],
      [45.0, -10.4],
      [49.0, -11.6],
      [52.4, -15.6],
      [56.4, -18.6],
      [61.0, -19.4],
      [65.6, -17.6],
      [68.2, -12.4],
      [68.8, -5.0],
      [68.2, 1.6],
      [66.2, 7.0],
      [62.0, 9.6],
      [57.4, 10.9],
      // (a lawn under the gorge's south wall, south-west of where she comes out of the waterfall: the outfit shop stands
      // here, clear of the view up at the mountain)
      [53.4, 12.2],
      [48.8, 12.4],
      [45.2, 10.6],
      [44.0, 7.2],
      [43.4, 5.6],
      [41.8, 6.0],
      // (a little cove against the rock's foot, where the gorge's stream runs out into the sea)
      [40.0, 6.2],
      [38.9, 5.5],
      [37.9, 5.4],
      [37.0, 6.7],
      [35.8, 10.0],
      // (the play lawn's south side two steps further out: room for the bales to jump over before the football)
      [32.4, 13.0],
      [27.4, 13.8],
      [22.8, 12.3],
      [19.5, 11.45], // (where the beach's bridge leaves)
      [17.0, 12.2],
      // (the south-west corner a step further out: the balloon stands here beside the trampoline, Oscar 2026-12-22: "make
      // sure you dont overcrowd")
      [13.4, 13.0],
      [10.4, 11.2],
      [9.2, 6.6],
      [6.4, 5.5],
      [3.6, 7.4],
      [0.0, 9.8],
      [-5.0, 10.1],
      [-10.0, 8.8],
      [-13.6, 5.8]
    ],
    401,
    8
  );
  return {
    SAND,
    GRASS: inset(SAND, 0.8),
    bridge: [-14.3, 2.55] // where the bridge from the village lands
  };
}

/** how far the beach's shore lies from the meadow's, over the south bridge */
export const SOUTH_GAP = 12;
// (its bridge leaves from the south shore of the meadow's farm since 2026-12-20: the beach lies under the farm)
ORIGIN.strand = [ORIGIN.wei[0] + 19.5, ORIGIN.wei[1] + 11.0 + SOUTH_GAP + 9.0];
/** the beach, in its own measure (made at its real size). `bridge`: the bridge from the meadow, this set's own, running north */
/** a smooth line through the points `p` (six pieces between each two) */
const throughPoints = p => {
  const out = [];
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b, c, d] = [p[i - 1] || p[i], p[i], p[i + 1], p[i + 2] || p[i + 1]];
    for (let k = 0; k < 6; k++) {
      const t = k / 6;
      out.push(
        [0, 1].map(
          j =>
            0.5 *
            (2 * b[j] +
              (c[j] - a[j]) * t +
              (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t +
              (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)
        )
      );
    }
  }
  return out;
};
export function strandLand() {
  // The western shore wraps the whole dune, leaving the bay and the pier untouched.
  // (2026-12-22: the north-east runs out further, so ship and lighthouse each have air round them; the shore by the boat's
  // jetty stays where it was. Oscar: "make the island a bit wider to the east if necessary")
  const wider = (x, z) => {
    const e = t => Math.min(1, Math.max(0, t)) ** 2 * (3 - 2 * Math.min(1, Math.max(0, t)));
    return [x + 1.9 * e((x - 5) / 6) * e((-z - 0.9) / 1.8), z - 0.5 * e((x - 2) / 4) * e((-z - 3) / 3)];
  };
  const coast = blob(0, 0, 15.5, 9.2, 501, 96, 0.04).map(([x, z]) => wider(x, z));
  const SAND = [
    ...coast.filter(([x, z]) => x >= 14.2 && z >= 0 && z < 1.6),
    // the dry sand's edge along the lagoon, one gentle bay from the jetty to the big dune (the slope into the water lies
    // outside it: shore.js)
    ...throughPoints([
      [14.9, 1.6],
      [13.9, 2.9],
      [12.6, 4.0],
      [11, 4.6],
      [9, 5.15],
      [6.5, 5.55],
      [4, 5.4],
      [1.5, 4.95],
      [-1, 4.65],
      [-3.2, 4.75],
      [-5, 5.15],
      [-7, 5.95],
      [-8.8, 6.5],
      [-11, 6.55],
      [-13, 6.8],
      [-15, 7.6],
      [-16.5, 8.4],
      [-17.9, 8.55]
    ]),
    [-19.8, 8.1],
    [-21.4, 6.65],
    [-22.35, 4.2],
    // (since 2026-12-24 the dune goes on in the west, with the stair up from the longer jetty: set-strand.js `west`)
    [-22.9, 2.7],
    [-24.5, 2.25],
    [-26.6, 1.95],
    [-28.5, 1.0],
    [-29.3, -0.8],
    [-29.5, -4],
    [-29.4, -7.5],
    [-28.7, -10.0],
    [-27.2, -11.1],
    [-24.5, -11.35],
    [-21.8, -11.15],
    [-20.4, -10.8],
    [-18.5, -10.65],
    [-16.4, -10.4],
    [-14, -9.3],
    [-11.6, -8.55],
    [-9.3, -8.3],
    [-7.4, -8.35],
    ...coast.filter(([x, z]) => x >= -7 && z < 0)
  ];
  return {
    SAND,
    DUNE: blob(-10.6, -5.7, 2.5, 2.1, 502, 56, 0.05),
    ROCK: blob(13.7, -4.35, 2.75, 2.25, 503, 36, 0.05),
    SEALROCK: blob(22.7, -6.1, 1.05, 0.75, 504, 24, 0.07), // the lighthouse's rock; the seal's rock, beside Ko's landing on the boat's jetty
    bridge: { x0: -0.6, x1: 0.6, z0: -9.0 - SOUTH_GAP - 0.6, z1: -8.3 }
  };
}

/** the rainbow island, far out at sea south-east of the beach (Oscar: "candy island shouldnt be so close. we need to travel
 *  further over sea and encounter things"; "candy island is also very small"). She gets there in the boat, steering it
 *  herself (boat.js), past the things of the voyage (voyage.js). Made at its real size, and bigger than it was.
 *  `bridge`: where its jetty runs out to the west (no bridge any more; the name is kept for the jetty and its shot) */
export const VOYAGE = 50; // how far the island's shore lies from the beach's, over the water
// (+26.4: the island a quarter bigger since 2026-12-17, its west shore where it was: Oscar found it cramped)
ORIGIN.regenboog = [ORIGIN.strand[0] + 15.0 + VOYAGE + 26.4, ORIGIN.strand[1] + 20];
export function regenboogLand() {
  // the fair (docs/islands/regenboog-fair-plan.md), one land from shore to shore: the garden in the west, the square in the
  // middle, the workshop in the east; the wall runs across at z 26 to 28, and south of it lies the jungle
  const SAND = shoreThrough(
    [
      // (the west: the coaster's station on its own corner in the north, open lawn, and the boardwalk along the sea south of it)
      [-55.2, 20.6],
      [-55.2, 15.0],
      [-55.5, 9.6],
      [-55.7, 4.6],
      [-54.6, 0.8],
      [-50.6, -1.4],
      [-45.4, -1.7],
      [-39.6, -1.6],
      [-33.0, -1.5],
      [-14.0, -1.4],
      [-6.0, -1.8],
      [1.2, -1.5],
      [7.0, -1.2],
      [13.0, -0.8],
      [19.0, 0.2],
      [23.6, 2.6],
      [25.6, 7.4],
      [25.8, 14.0],
      [25.2, 20.6],
      [24.6, 26.6],
      [21.4, 31.4],
      [18.4, 36.0],
      [14.6, 40.4],
      [8.0, 42.8],
      [0.0, 43.4],
      [-8.0, 43.0],
      [-16.0, 43.8],
      [-23.6, 43.8],
      [-29.0, 41.4],
      [-31.4, 36.0],
      [-32.0, 31.0],
      [-35.0, 29.4],
      [-41.0, 28.9],
      [-46.0, 28.2],
      [-50.2, 26.6],
      [-54.0, 24.2]
    ],
    601,
    8,
    0.08
  );
  // the shore she is washed up on (fair-ashore.js): it lies against the jungle's south side, a step lower, and goes round its south-west corner
  const BEACH = shoreThrough(
    [
      [5.8, 42.0],
      [7.6, 44.4],
      [6.2, 47.4],
      [2.4, 48.9],
      [-3.0, 49.4],
      [-9.5, 48.7],
      [-16.0, 49.4],
      [-22.5, 49.1],
      [-27.8, 47.4],
      [-30.8, 44.4],
      [-31.0, 41.4],
      [-28.8, 39.6],
      [-25.4, 39.8],
      [-22.0, 41.8],
      [-15.0, 42.4],
      [-8.0, 41.8],
      [0.0, 41.8]
    ],
    607,
    8,
    0.07
  );
  return {
    SAND,
    BEACH,
    GRASS: inset(SAND, 0.8),
    // (beside the station in the garden, out of sight of the jungle)
    bridge: { x0: -61.5, x1: -56.1, z0: 19.4, z1: 20.6 },
    // (what the sandbanks out at sea are measured from, islets.js: they lie south-west of the island, clear of the rings)
    isles: [-36.54, 38]
  };
}

/** the castle's island, east of the meadow's waterfall over the sea (flown to). Made at its real size */
// (+10: the castle further off, with more garden in front of it towards the meadow, Oscar 2026-11-29; the island's west edge stays as near)
// (CASTLE_SEA: open sea between the meadow's mountains and the castle's. They had grown towards each other until they
// touched: Oscar 2026-12-22, "it looks as if its overlapping with the mountains of castle island")
export const CASTLE_SEA = 22;
ORIGIN.kasteel = [ORIGIN.wei[0] + 30.7 + 12 + 10.9 + 10 + WEI_EAST + CASTLE_SEA, ORIGIN.wei[1] - 2.1];
/** The Sleeping Castle (docs/islands/kasteel-plan.md, 2026-12-22): the island rises northwards in terraces, so that each one
 *  hides the next. Heights: the valley 0, the swan gardens L, the rose maze M, the court with its two wings and the inner
 *  court C. RIM: the shore, clockwise from the west; the terraces' outlines and the water below, in the set's measure */
export const KK = { V: 0, L: 0.5, M: 1.1, C: 3.1, LAKE: 0.4, STREAM: -0.08, MOAT: 2.86 };
export function kasteelLand() {
  const RIM = shoreThrough(
    [
      [-25.2, 8.5],
      [-24.6, 2],
      [-25.4, -5],
      [-25.6, -14],
      [-22.5, -24.5],
      [-13, -32.5],
      [0, -36.2],
      [12.5, -34.8],
      [22.5, -28],
      [27.2, -17],
      [26.6, -5],
      [22.6, 4],
      [18.6, 11],
      [9, 15.1],
      [-2, 15.4],
      [-13, 14.9],
      [-21.5, 13.4]
    ],
    701,
    8,
    0.05
  );
  const IN = inset(RIM, 0.25),
    west = IN.findIndex(([x, z]) => x < 0 && z < -4.2),
    east = IN.findIndex(([x, z]) => x > 0 && z > -4.2),
    south = IN.findIndex(([x, z], i) => i > east && x < -6.6);
  // the high terrace: the west wing, the court, the east wing and the inner court; a notch where the maze's stairs come up
  const COURT = [
    ...IN.slice(west, east),
    [IN[east][0], -4.2],
    [15.9, -4.2],
    [15.9, -10.6],
    [3.2, -10.6],
    [3.2, -12],
    [0.8, -12],
    [0.8, -10.6],
    [-9.9, -10.6],
    [-9.9, -4.2],
    [IN[west][0], -4.2]
  ];
  // the swan gardens: from the ledge over the mill's falls round the lake to the gully in the east
  const GARDEN = [
    [IN[east][0], -4.2],
    ...IN.slice(east, south),
    [-6.6, IN[south][1]],
    [-6.6, 6.4],
    [-11.3, 6.4],
    [-11.3, 5.4],
    [-13.4, 5.4],
    [-13.4, 1.4],
    [15.9, 1.4],
    [15.9, -4.2]
  ];
  const MAZE = [
    [-8, -12.4],
    [14, -12.4],
    [14, 1.4],
    [-8, 1.4]
  ];
  // the lake, its outflow in the north-west (behind the arch, to the falls) and the grotto under the north path in the east
  const LAKE = [
    [-4.4, 8.2],
    [-4.7, 6.2],
    [-5.7, 5.15],
    [-8, 5.1],
    [-11.7, 5.1],
    [-11.7, 5.3],
    [-12.9, 5.3],
    [-12.9, 4.0],
    [-8, 4.0],
    [-4, 4.05],
    [0, 4.3],
    [4.5, 4.15],
    [9, 4.3],
    [11.6, 4.35],
    [11.7, 1.9],
    [13.5, 1.9],
    [13.6, 4.4],
    [15.2, 5.6],
    [15.9, 7.6],
    [15.0, 9.8],
    [12.2, 11.6],
    [7, 12.5],
    [1, 12.4],
    [-2.8, 11.2]
  ];
  // the mill's stream, down from the falls, past the wheel, round the landing's meadow to the sea
  const STREAM = [
    [-11.5, 5.75],
    [-12.9, 5.75],
    [-14.6, 5.8],
    [-16.4, 6.1],
    [-17.5, 7.0],
    [-18.1, 8.6],
    [-18.2, 11],
    [-17.9, 13.6],
    [-16.4, 13.8],
    [-16.6, 11.2],
    [-16.6, 9.2],
    [-15.8, 8.2],
    [-13.6, 8.1],
    [-12.0, 7.5],
    [-11.4, 6.7]
  ];
  // the moat: from rock to rock, under the drawbridge
  const MOAT = [
    [-22.8, -22.2],
    [-10, -22.1],
    [2, -22.2],
    [14, -22.1],
    [23.6, -22.3],
    [24.2, -19.4],
    [14, -19.3],
    [2, -19.4],
    [-10, -19.3],
    [-23.4, -19.4]
  ];
  return { SAND: RIM, RIM, COURT, GARDEN, MAZE, LAKE, STREAM, MOAT };
}

/** the bell's cave: a room far beside the world, like her bedroom */
ORIGIN.grot = [-260, 70];

/** under the beach's pier, seen from the side: where she dives for the boat's oars (set-duik.js) */
ORIGIN.duik = [-380, 370];
/** under the village's duck pond, seen from the side (set-vijverduik.js) */
ORIGIN.vijverduik = [-380, 430];

/** the egg's cave in the forest: a room far beside the world */
ORIGIN.hol = [-260, 140];

/** rooms far beside the world, each in through a door: the clothes shop in the village, the room up in the treehouse, the log cabin's workshop */
ORIGIN.winkel = [-260, 210];
ORIGIN.boomhut = [-260, 260];
ORIGIN.blokhut = [-260, 310];
ORIGIN.kasteelzaal = [-260, 370];
ORIGIN.kasteeltoren = [-260, 430];
ORIGIN.schatkamer = [-260, 490];
ORIGIN.kasteeltrap = [-260, 550];
ORIGIN.kasteelpuzzel1 = [-320, 370];
ORIGIN.kasteelpuzzel2 = [-320, 430];
ORIGIN.kasteelpuzzel3 = [-320, 490];
ORIGIN.kersthuis = [-320, 550];
ORIGIN.kat = [-200, 210];

/** the snow island: a bonus far out in the north, beyond the forest, over open sea (only the flying unicorn gets there, and
 *  Santa's sleigh brings her back). Made at its real size (set-sneeuw.js) */
ORIGIN.sneeuw = [ORIGIN.bos[0] + 6, ORIGIN.bos[1] - 62];
export function sneeuwLand() {
  return { SNOW: blob(0, 0, 17.5, 12.5, 901, 110, 0.04), ICE: blob(0, 0.2, 16.6, 11.6, 902, 110, 0.04) };
}

/** the rocket islet: a bonus far out at sea north of the meadow, between the forest's and the castle's waters (only the
 *  flying unicorn gets here; set-raket.js). Made at its real size, and inside the sea's reach that the other islands
 *  already ask for, so the waves need no more room */
ORIGIN.raket = [70, -55];
/** the palm island: far south, at the west end of the row of sandbanks by the candy island; only by boat (set-palm.js) */
ORIGIN.palm = [60, 82];
/** the moon: a room far beside the world, seen from the side (set-maan.js); the rocket goes there and back */
ORIGIN.maan = [-460, 640];

/** the submarine islet: a bonus out at sea between the village and the beach, south-west of the beach's dune (only the
 *  flying unicorn gets here; set-duikboot.js). Made at its real size, inside the sea's reach the beach already asks for */
ORIGIN.duikboot = [8, 50];
/** the deep sea: a room far beside the world, seen from the side (set-diepzee.js); the submarine goes down there and back */
ORIGIN.diepzee = [-760, 760];

/** the traffic island: a bonus out at sea south-west of the village, west of the submarine islet (only the flying unicorn
 *  gets here; set-verkeer.js). Made at its real size, inside the sea's reach the village already asks for */
ORIGIN.verkeer = [-34, 64];

/** the hospital island: a secret out at sea north-west, beyond the forest's west shore and the fortune-teller's pines (only
 *  the flying unicorn gets here; set-ziekenhuis.js). Made at its real size, inside the sea's reach the forest and the
 *  traffic island already ask for */
ORIGIN.ziekenhuis = [-56, -44];
/** inside the hospital: the scanner's room far beside the world (set-mri.js), in through the hospital's doors */
ORIGIN.mri = [-200, 300];
/** the fair's theatre: a room far beside the world (set-schouwburg.js), in through the town hall's door */
ORIGIN.schouwburg = [-200, 390];
/** inside the farm's hen house: a small room far beside the world (set-kippenhok.js), she crawls in through the hens' door */
ORIGIN.kippenhok = [-200, 450];
/** inside the witch's hut in the forest: a small room far beside the world (set-heksenkamer.js) */
ORIGIN.heksenkamer = [-200, 510];
/** inside the meadow's outfit shop (set-breiwinkel.js) */
ORIGIN.breiwinkel = [-200, 570];
/** inside the fair's outfit shop (set-feestwinkel.js) */
ORIGIN.feestwinkel = [-200, 630];
/** inside the forest's (set-bladwinkel.js) */
ORIGIN.bladwinkel = [-200, 690];
/** inside the beach's (set-badwinkel.js) */
ORIGIN.badwinkel = [-200, 750];
