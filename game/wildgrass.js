// The patches of high grass in the village and the forest that bend for whoever walks through (tallgrass.js): where each one
// grows, and how high. Short lawn stays between them. They were chosen on the maps in docs/islands/grass-maps.
//   VILLAGE, FOREST   the patches: [name, how high (1 is her knees), its corners in the world's measure (rounded off here)]
//   wildGrass(S, spots, o)   puts them down in one piece
//     o.ok(x, z, tall)   how much of it may grow there, 0 .. 1 (the set's measure): not on a way, in the water, on a bed
//     o.figs()           the figures of this island that walk or lie in it: it bends for them too, so nobody is lost in it
//     o.ground, o.hues, o.daisies   as in tallgrass.js
import { inPoly, edgeDist } from './kit.js';
import { tallGrass } from './tallgrass.js';

export const VILLAGE = [
  ['garden', 1, [[-11.6, 21.6], [-9.2, 22.3], [-6, 23], [-3, 22.7], [0.5, 22.9], [3.4, 22], [5, 22.2], [4, 25], [-2, 26], [-8, 25.4], [-11, 24]]],
  ['pond', 1, [[-26.8, 6.2], [-24, 5.6], [-22.6, 6.6], [-21, 6.9], [-19.2, 6.7], [-17.4, 6.9], [-16, 6.8], [-14.2, 7.4], [-14, 9.6], [-18, 11], [-24, 11], [-27, 9]]],
  ['hammock', 0.9, [[-0.6, 11.6], [0.8, 11.5], [1.2, 13], [2.9, 14.35], [4.6, 13], [5, 11.5], [6.8, 11.2], [7.8, 13], [7.6, 16], [6.2, 16.2], [5.9, 14.5], [-0.8, 14.5]]],
  ['jetty', 0.85, [[0.6, 5.5], [4.2, 5.3], [6.2, 6.9], [9, 8.5], [9.9, 9.6], [9, 11.4], [7.6, 10.6], [5.4, 8], [2.6, 7.2], [0.2, 7]]],
  ['hill', 0.9, [[-18.6, -4.7], [-15, -4.9], [-13.4, -4.6], [-13.7, -2], [-15.6, -2.2], [-18.4, -1.7], [-19.6, -2.8]]],
  // (lower: what falls from the trees still shows)
  ['orchard', 0.62, [[-14.6, 9.6], [-12.6, 10], [-11.3, 11.6], [-10.8, 13.6], [-11.4, 14.5], [-14.6, 14.6]]],
  // (lower: the water and the paper boat show over it)
  ['brook', 0.62, [[-13, 3.6], [-9.6, 3.9], [-6, 4.9], [-4, 5.3], [-3.8, 7], [-6, 6.6], [-9, 6], [-12.6, 5.6]]],
  ['shore', 0.95, [[13.8, -4.6], [14.8, -4.4], [16.4, -1], [16.4, 2.9], [14.3, 2.9], [14.3, -1], [13.7, -3]]],
  ['playground', 1, [[-34.8, -9], [-33.4, -12.2], [-30.6, -13.9], [-26, -14.6], [-21.6, -14.6], [-20.6, -13.4], [-24, -13.3], [-29, -13], [-32.8, -11], [-34.2, -8.4], [-34, -5.4], [-35, -5]]],
  // (lower: it stands before the playground's camera)
  ['ridge', 0.7, [[-32.6, -3.9], [-27, -4.1], [-22, -2.6], [-21.8, -1], [-24, -0.9], [-27, -1.7], [-32.4, -1.5]]]
];
export const FOREST = [
  ['treehouse', 1.15, [[27, -36], [30, -35.6], [34, -36], [35, -34], [33, -30], [29, -30]]],
  // (the highest: the way to a secret closes again behind her)
  ['nest', 1.25, [[-17.3, -52.6], [-15, -54.6], [-11.4, -55], [-11.2, -52.4], [-13.4, -52], [-16, -50.8]]],
  ['jetty', 1.05, [[-23.4, -27], [-20, -30.6], [-17.4, -30.4], [-17.3, -28.6], [-20, -26.6], [-22, -25]]],
  ['cabin', 1.1, [[21, -45.4], [22.6, -43.9], [23, -42.2], [23, -41], [21, -41]]],
  ['cabin', 1.1, [[25, -41], [25.1, -42.2], [25.8, -43.8], [27.2, -45.4], [27.4, -41]]],
  ['glade', 1, [[14.9, -29.4], [17.4, -29], [17.4, -23], [12.6, -21.4], [13.4, -23.6], [15.2, -25.4]]],
  ['glade', 1, [[4, -29.2], [6, -28.4], [5.9, -25.6], [6.8, -23.6], [7.4, -21.4], [4, -22]]],
  ['oakway', 0.9, [[19, -39.4], [27.6, -37.6], [27.6, -34.6], [19, -36.6]]],
  ['fawn', 0.8, [[13, -38.6], [14.8, -37.5], [17, -37.5], [18.8, -38.6], [18.8, -36.4], [13, -36.4]]],
  ['boars', 0.75, [[-20.4, -51.2], [-19, -51], [-16.8, -51.1], [-15.6, -51.8], [-15.6, -49.8], [-20.4, -49.8]]],
  // (lower: berry footsteps go through it)
  ['beech', 0.6, [[-13, -41], [-11.4, -39.6], [-8, -39.1], [-3.8, -39.3], [-2.5, -40.2], [-1.5, -37.8], [-13, -37.8]]],
  // (the lane of sleeping pines, low: the egg hops through it behind her, and the lights come up out of it)
  ['lane', 0.62, [[7, -31.2], [9.4, -31.2], [8, -34.4], [5.4, -37.4], [1.4, -40.4], [-1.2, -40.2], [2, -36.4], [5.4, -33.2]]]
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
