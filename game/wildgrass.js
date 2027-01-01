// The high grass in the village, the forest and at the castle that swings aside for whoever walks through (tallgrass.js): where it grows, and how high.
// The village has patches with short lawn between them, chosen on the map in docs/islands/grass-maps. The forest has it among the
// trees that shut her out, so that the wood is dense, and on one way only, the lane of sleeping pines, from pine to pine.
//   VILLAGE, CASTLE   the patches: [name, how high (1 is her knees), its corners in the world's measure (rounded off here)]
//   wildGrass(S, spots, o)   puts them down in one piece
//     o.ok(x, z, tall)   how much of it may grow there, 0 .. 1 (the set's measure): not on a way, in the water, on a bed
//     o.figs()           the figures of this island that walk or lie in it: it swings aside for them too
//   forestGrass(S, o)   the forest's: { trunks [x, z, how high], low, near(x, z), lane, box, ok(x, z), figs, hues,
//     toCam(x, z): the way from there to the camera that looks at it }, all in the set's measure
//     o.ground, o.hues, o.daisies   as in tallgrass.js
import { inPoly, edgeDist } from './kit.js';
import { tallGrass } from './tallgrass.js';

export const VILLAGE = [
// (the big one, for the mower: all the lawn behind the gardens, down to the south shore)
  ['garden', 1, [[-11.6, 21.6], [-9.2, 22.3], [-6, 23], [-3, 22.7], [0.5, 22.9], [3.4, 22], [5.4, 22], [6.4, 24.5], [5.6, 28], [1, 30], [-5, 30], [-11, 29], [-14, 26], [-14, 23]]],
  ['pond', 1, [[-26.8, 6.2], [-24, 5.6], [-22.6, 6.6], [-21, 6.9], [-19.2, 6.7], [-17.4, 6.9], [-16, 6.8], [-14.2, 7.4], [-14, 9.6], [-18, 11], [-24, 11], [-27, 9]]],
// (all round the hammock and under it, up to the brook; set-dorp.js keeps it low beneath the cloth)
  ['hammock', 0.9, [[-1.2, 9], [2, 8.2], [5, 9], [7.4, 10.6], [8, 13], [7.6, 16], [6.2, 16.2], [5.9, 14.5], [-0.8, 14.5]]],
  // (the lawn west and south-west of the greenhouse, into the garden's own)
  ['glasshouse', 0.95, [[-15, 16.2], [-10.6, 16.2], [-11, 18], [-10.9, 20], [-9.6, 20.7], [-8, 22.2], [-5, 23.4], [-9, 25], [-13, 24], [-15.4, 20]]],
  ['jetty', 0.85, [[0.6, 5.5], [4.2, 5.3], [6.2, 6.9], [9, 8.5], [9.9, 9.6], [9, 11.4], [7.6, 10.6], [5.4, 8], [2.6, 7.2], [0.2, 7]]],
  ['hill', 0.9, [[-18.6, -4.7], [-15, -4.9], [-13.4, -4.6], [-13.7, -2], [-15.6, -2.2], [-18.4, -1.7], [-19.6, -2.8]]],
  // (the corner above the stepping stones, among its trees; short lawn before it, down to the sand)
  ['corner', 0.8, [[-18.6, 10.2], [-14.2, 10.6], [-13.8, 12.4], [-14, 14.4], [-14.8, 14], [-15.4, 12.9], [-16.6, 12.1], [-18.4, 11.4]]],
  // (lower: what falls from the trees still shows)
  ['orchard', 0.62, [[-14.6, 9.6], [-12.6, 10], [-11.3, 11.6], [-10.8, 13.6], [-11.4, 14.5], [-14.6, 14.6]]],
  // (lower: tulips stand in them. A border either side of the park's arch, the south one into the brook's; and the sweep round her front
  // garden, from the left of her door)
  ['archsouth', 0.68, [[-13.6, 1.1], [-12.3, 1.1], [-11.5, 2.4], [-10, 3.7], [-9.6, 5], [-12.6, 5.4], [-13.8, 4.6]]],
  ['archnorth', 0.68, [[-12.3, -5.6], [-10, -5.6], [-9.7, -4], [-10, -1.8], [-12.3, -1.7]]],
  ['frontgarden', 0.68, [[-16.6, -12.2], [-16.6, -9.2], [-15.9, -7.4], [-14.2, -6.7], [-11, -6.7], [-9.3, -6.9], [-9.4, -8.2], [-12.4, -8.3], [-13.7, -9], [-14.4, -10], [-14.6, -12]]],
  // (from the pond's to the orchard's, over the lawn between the brook and the step down to the sand; it ends beside the mud kitchen)
  ['pondside', 0.8, [[-18, 6.6], [-14.4, 6.6], [-12.4, 7.8], [-11.9, 9.2], [-12.4, 10.4], [-12.6, 11.4], [-14.8, 11.6], [-18, 10.8]]],
  // (lower: the water and the paper boat show over it)
  ['brook', 0.62, [[-13, 3.6], [-9.6, 3.9], [-6, 4.9], [-4, 5.3], [-3.8, 7], [-6, 6.6], [-9, 6], [-12.6, 5.6]]],
  ['shore', 0.95, [[13.8, -4.6], [14.8, -4.4], [16.4, -1], [16.4, 2.9], [14.3, 2.9], [14.3, -1], [13.7, -3]]],
  ['playground', 1, [[-34.8, -9], [-33.4, -12.2], [-30.6, -13.9], [-26, -14.6], [-21.6, -14.6], [-20.6, -13.4], [-24, -13.3], [-29, -13], [-32.8, -11], [-34.2, -8.4], [-34, -5.4], [-35, -5]]],
  // (lower: it stands before the playground's camera)
  ['ridge', 0.7, [[-32.6, -3.9], [-27, -4.1], [-22, -2.6], [-21.8, -1], [-24, -0.9], [-27, -1.7], [-32.4, -1.5]]]
];
// The castle's: only at its wild edges, among the rocks, by the mill, the springs and the carousel. The court, the maze and the lawn before the castle's door are
// clipped, and the picnic island is for sitting on
export const CASTLE = [
  // (behind the landing, up to the cypresses; and the corner by the stream on the camera's side, lower)
  ['landing', 0.85, [[141.8, 3.4], [147, 3.4], [147.2, 5.4], [144.6, 6], [141.8, 6.6]]],
  ['stream', 0.62, [[142.8, 11], [145, 10.8], [147.4, 10.9], [147.6, 13], [143.4, 13.2]]],
  // (the mill's meadow, on the camera's side of the way)
  ['mill', 0.9, [[150, 11], [153.4, 11], [155.6, 10.4], [157.4, 9.2], [158.8, 9], [158.8, 13.4], [150, 13.4]]],
  // (the swans' east bank, where nobody walks)
  ['swans', 0.9, [[181.4, 6], [183.6, 4.4], [187, 6], [186.6, 11.6], [181.6, 11.8]]],
  // (between the springs and the waterworks, clear of the cave's mouth; and among the giant flowers)
  ['springs', 0.85, [[142.4, -15.6], [145.4, -14.8], [149.8, -14.2], [149.2, -12.4], [147, -11.2], [145.4, -11.4], [145, -13.4], [142.4, -14.2]]],
  ['giants', 0.85, [[151.4, -13], [155.6, -13], [155.6, -5.4], [153.4, -5.4], [153.6, -9.4], [151.6, -11]]],
  ['carousel', 0.85, [[189, -10.8], [193, -11], [193, -4.6], [188.6, -4.6], [189.4, -7.4]]]
];
// The meadow's: only round the outfit shop, tall behind it and lower along the shore on the camera's side, with the way in between left open
export const SHOPLAWN = [
  ['behind', 1, [[87.6, 7.2], [90, 6.6], [94.2, 6.4], [95.4, 7.0], [94.6, 8.2], [93.4, 8.6], [91.6, 10.2], [90.8, 12.4], [89.4, 12.6], [88, 10]]],
  ['shore', 0.8, [[90.2, 12.3], [92.4, 13], [94.2, 12.4], [96.4, 11.9], [98.6, 11.4], [101, 10.7], [102.6, 11.2], [101, 13], [97.5, 14.4], [93, 14.6], [89.8, 13.8]]],
  ['rock', 0.9, [[95.2, 6.2], [97, 6.0], [97.6, 6.8], [96.6, 8.2], [95.4, 8.0]]],
  // (the far shore, behind the giant's feet)
  ['east', 0.9, [[109.2, 8.8], [110.4, 5.8], [110.8, 2.4], [111.8, 2.2], [112.4, 4], [110.8, 8.4], [109.4, 10]]]
];
/** how much grows `d` from the land's edge: a tuft is .8 wide, so none stands so near that its blades hang out over the cliff */
export const byEdge = d => (d < 0.45 ? 0 : Math.min(1, 0.45 + (d - 0.45) * 1.1));

/** the corners rounded off: a curve from the middle of each side to the next */
const rounded = p =>
  p.flatMap((b, i) => {
    const a = p.at(i - 1),
      c = p[(i + 1) % p.length];
    return [0, 0.25, 0.5, 0.75].map(t =>
      [0, 1].map(k => ((1 - t) * (1 - t) * (a[k] + b[k]) + t * t * (b[k] + c[k])) / 2 + 2 * t * (1 - t) * b[k])
    );
  });

export function wildGrass(S, spots, { ok, figs = () => [], ...rest }) {
  const [ox, oz] = S.at([0, 0]),
    all = spots.map(([, tall, p]) => {
      const pts = rounded(p).map(([x, z]) => [x - ox, z - oz]),
        xs = pts.map(q => q[0]),
        zs = pts.map(q => q[1]);
      return { tall, pts, box: [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)] };
    }),
    box = [0, 1, 2, 3].map(k => Math[k < 2 ? 'min' : 'max'](...all.map(q => q.box[k]))),
    high = (x, z) => {
      let h = 0;
      for (const { tall, pts, box: b } of all) {
        if (x < b[0] || x > b[2] || z < b[1] || z > b[3] || !inPoly(pts, x, z)) continue;
        h = Math.max(h, tall * (0.5 + 0.5 * Math.min(1, edgeDist(pts, x, z) / 0.7)));
      }
      return h && h * ok(x, z);
    },
    // (asked every step too, for the rustle: only once for each spot)
    memo = new Map(),
    known = (x, z) => {
      const key = Math.round(x * 5) * 100003 + Math.round(z * 5);
      if (!memo.has(key)) memo.set(key, high(x, z));
      return memo.get(key);
    };
  let laid = false;
  const grass = tallGrass(S, {
    ...rest,
    box,
    high: (x, z) => (laid ? known : high)(x, z),
    walkers: () => figs().map(f => (f.g.visible ? [f.x - ox, f.z - oz, 0.5] : [1e6, 1e6, 0]))
  });
  laid = true;
  return { ...grass, high };
}

/** where a point is, asked quickly: is one of `pts` within `r` of it, or how many are */
const among = (pts, cell = 1.5) => {
  const grid = new Map(),
    key = (i, k) => i * 1009 + k;
  for (const p of pts) {
    const id = key(Math.floor(p[0] / cell), Math.floor(p[1] / cell));
    if (!grid.has(id)) grid.set(id, []);
    grid.get(id).push(p);
  }
  const each = (x, z, f) => {
    const a = Math.floor(x / cell),
      b = Math.floor(z / cell);
    for (let i = a - 1; i <= a + 1; i++)
      for (let k = b - 1; k <= b + 1; k++) {
        const there = grid.get(key(i, k));
        if (there) for (let n = 0; n < there.length; n++) f(there[n]);
      }
  };
  const count = (x, z, r) => {
    let n = 0;
    each(x, z, p => (p[0] - x) * (p[0] - x) + (p[1] - z) * (p[1] - z) < r * r && n++);
    return n;
  };
  return Object.assign(count, { each });
};
/** how high grass may stand at a place, in steps, so that it covers no tree as the camera sees it: only the foot of a trunk, never up to the
 *  lowest branches. `trees`: among() of [x, z, how high]; `u`: the way from there to the camera */
const HALF = 0.2, // (half a tuft's width)
  FOOT = 0.14, // (how high it stands round a trunk)
  SLOPE = 0.33; // (how steeply the flattest of the forest's cameras looks down)
const room = (trees, x, z, u) => {
  let most = 0.36;
  trees.each(x, z, p => {
    const h = p[2],
      dx = x - p[0],
      dz = z - p[1],
      before = dx * u[0] + dz * u[1],
      side = Math.abs(dx * u[1] - dz * u[0]);
    if (before < -0.05) return;
    // (round the trunk itself short, over its foot only, so that no bare ring lies there)
    if (side < h * 0.035 + HALF) most = Math.min(most, Math.max(FOOT, before * SLOPE));
    if (side < h * 0.26 + HALF) most = Math.min(most, h * 0.1 + Math.max(0, before) * SLOPE);
  });
  // (a card is 0.46 high, and a tuft up to 1.18 times what is asked)
  return Math.max(0.09, most) / 0.46 / 1.18;
};
// how far into the wood it grows from where she walks (deeper in, the trees before it hide the ground), and how far either side of
// the lane's middle: past its pines, into the wood's own
const DEEP = 3.2,
  LANE_WIDE = 2.1;
const laneBox = lane => {
  const pts = [];
  for (let s = lane.s0 - 0.25; s < lane.s1 + 0.5; s += 0.5) pts.push(lane.at(s));
  const [xs, zs] = [0, 1].map(k => pts.map(p => p[k]));
  return [Math.min(...xs) - LANE_WIDE, Math.min(...zs) - LANE_WIDE, Math.max(...xs) + LANE_WIDE, Math.max(...zs) + LANE_WIDE];
};
export function forestGrass(S, { trunks, low, near, lane, box, ok, figs, hues, toCam }) {
  const [ox, oz] = S.at([0, 0]),
    trees = among(trunks),
    // (and the lane's own pines, that stand up)
    laneTrees = among([...trunks, ...lane.pairs.flatMap(q => q.trees.map(([x, z]) => [x, z, 2.85]))]),
    bare = among(low),
    onLane = (x, z) => {
      const { s, off } = lane.find(x, z);
      return off < LANE_WIDE && s > lane.s0 - 0.25 && s < lane.s1 + 0.1 ? { s, off } : null;
    },
    walkers = () => figs().map(f => (f.g.visible ? [f.x - ox, f.z - oz, 0.5] : [1e6, 1e6, 0])),
    // among the trees, low and dark, and shorter still round their stems, so that the branches stay whole. Never where no tree stands, for bare grass there would
    // look like a way in
    wood = tallGrass(S, {
      box,
      apart: 0.16,
      fine: true,
      loose: true,
      hues,
      daisies: false,
      walkers,
      high: (x, z) => {
        if (trees(x, z, 1.35) < 2 || bare(x, z, 0.6) || onLane(x, z)) return 0;
        const d = near(x, z);
        if (d < 0.22 || d > DEEP) return 0;
        const most = room(trees, x, z, toCam(x, z));
        return most && ok(x, z) * most;
      }
    }),
    // the lane: low, so that the egg shows, and the lights come up out of it; a little lower at both its ends, where it meets the short lawn
    way = tallGrass(S, {
      box: laneBox(lane),
      apart: 0.16,
      fine: true,
      loose: true,
      hues,
      daisies: false,
      walkers,
      high: (x, z) => {
        const q = onLane(x, z);
        if (!q) return 0;
        const end = Math.min(1, (q.s - lane.s0 + 0.25) / 0.9, (lane.s1 + 0.1 - q.s) / 0.9);
        const yaw = lane.clear(q.s),
          most = room(laneTrees, x, z, [Math.sin(yaw), Math.cos(yaw)]);
        return most && ok(x, z) * Math.min(0.62 * (0.72 + 0.28 * end), most);
      }
    });
  return {
    tufts: [wood.tufts, way.tufts],
    step(e) {
      wood.step(e);
      way.step(e);
    }
  };
}
