// The village's cove, where the gardens' shore meets the pond's (docs/islands/dorp.md): a hollow curve of sand with a darker
// wet edge, boulders at both ends, and flat stones she can walk out over to a broad rock in the water.
import { slab, blob, paper, ribbon, edgeMat } from './kit.js';
import { pebble } from './props.js';
import { hopWay } from './gorge.js';

const GREYS = ['#cfc8ba', '#bdb5a6', '#ddd6c8'],
  WET = '#d6b680',
  // [x, z, how wide, how deep], from the sand outward; the last is the broad rock
  STONES = [
    [-17.75, 14.5, 0.46, 0.38],
    [-18.25, 15.4, 0.5, 0.4],
    [-19.0, 16.2, 0.46, 0.4],
    [-20.0, 17.3, 1.25, 0.85]
  ],
  // [x, z, radius, height]: two heaps, each a big one with smaller ones against it. All of each stone lies on the sand, clear of its
  // edge and of the bank by its own radius (the sand is 1.3 wide here), or it hangs over the lower layer
  BOULDERS = [
    [-14.52, 16.55, 0.36, 0.38],
    [-14.95, 16.1, 0.21, 0.2],
    [-14.72, 15.85, 0.15, 0.13],
    [-20.9, 11.2, 0.32, 0.32],
    [-20.4, 11.42, 0.2, 0.17]
  ],
  SMALL = [
    [-16.1, 14.2, 0.09],
    [-16.35, 14.0, 0.13],
    [-18.45, 12.45, 0.12],
    [-18.75, 12.3, 0.08],
    [-18.95, 12.4, 0.1]
  ];
// the low step of the broad rock, just over the water: [x, z, how wide, how deep]. She sits on its western edge (tickletoes.js)
const STEP = [-21.2, 17.78, 0.62, 0.34];
/** `curve`: the sand's hollow edge there, `sand`: its height. Gives back { way (hopWay: she leaps from stone to stone, step it),
 *  step: { rim, y, back } where she sits with her feet in the water } */
export function cove(S, curve, sand) {
  const root = S.root,
    n = curve.length - 1,
    wet = sand - 0.14;
  // the wet edge: a layer of darker card that comes out from under the sand and runs to nothing at both ends
  const out = curve.map(([x, z], i) => {
    const [ax, az] = curve[Math.max(0, i - 1)],
      [bx, bz] = curve[Math.min(n, i + 1)],
      l = Math.hypot(bx - ax, bz - az),
      w = 0.75 * Math.sin((Math.PI * i) / n) ** 0.7;
    // (towards the water, south-west)
    return [x + ((az - bz) / l) * -w, z + ((bx - ax) / l) * -w];
  });
  const edge = [...curve.map(([x, z]) => [x + 0.15, z - 0.15]), ...out.reverse()];
  root.add(slab(edge, wet, 0.5, paper(WET), edgeMat));
  STONES.forEach(([x, z, rx, rz], i) => {
    root.add(slab(blob(x, z, rx + 0.1, rz + 0.09, 40 + i, 11, 0.09), sand - 0.12, 0.6, paper('#a39c8e'), edgeMat));
    root.add(slab(blob(x, z, rx, rz, 50 + i, 10, 0.1), sand, 0.12, paper(GREYS[i % 3]), edgeMat));
  });
  const low = sand - 0.13;
  root.add(slab(blob(STEP[0], STEP[1], STEP[2], STEP[3], 57, 12, 0.05), low, 0.6, paper('#b9b1a3'), edgeMat));
  const [bx, bz, brx, brz] = STONES.at(-1);
  // (one narrow way over all the stones, so she does not catch between two)
  S.floor(sand, ribbon([[-17.1, 13.4], ...STONES.map(([x, z]) => [x, z])], 0.7, 61, 0));
  S.floor(sand, blob(bx, bz, brx - 0.12, brz - 0.1, 53, 16, 0.05));
  S.floor(wet, edge);
  BOULDERS.forEach(([x, z, r, h], i) => pebble(root, x, sand - 0.01, z, r, h, i * 1.7, i, GREYS));
  SMALL.forEach(([x, z, r], i) => pebble(root, x, sand - 0.01, z, r, r * 0.6, i * 2.1, i, GREYS));
  // (from the sand over the three stones onto the rock; its two ends are ground she walks on)
  const way = hopWay(S, [[-17.2, 13.62, 0.3], ...STONES.slice(0, 3).map(([x, z, r]) => [x, z, r]), [-19.6, 16.95, 0.3]], sand, {
    floor: false,
    draw: false,
    still: true,
    drops: ['#cfeaf0', '#f6efe2']
  });
  return {
    way,
    step: { rim: [STEP[0] - STEP[2] + 0.08, STEP[1] - 0.14], y: low, back: [-20.85, 17.5, sand], stones: STONES }
  };
}

/** The sandbank before the brook's mouth: `outline` its shape (lands.js). It is bare but for a bleached branch at the tip, that
 *  came down the stream too. Gives back the spots where things come to lie, [x, z], in the crook of it */
export function sandbank(S, outline, sand) {
  const root = S.root,
    [cx, cz] = [10.2, 17.6],
    // (the wet rim, wider on the brook's side)
    rim = outline.map(([x, z]) => {
      const l = Math.hypot(x - cx, z - cz);
      return [x + ((x - cx) / l) * 0.3, z + ((z - cz) / l) * (z < cz ? 0.42 : 0.24)];
    });
  root.add(slab(rim, sand - 0.14, 0.5, paper(WET), edgeMat));
  S.floor(sand - 0.14, rim);
  const wood = (pts, w, up, seed) => root.add(slab(ribbon(pts, w, seed, 0.05), sand + up, up + 0.02, paper('#cbb89c'), paper('#a48e70')));
  wood([[10.5, 18.25], [11.05, 17.95], [11.5, 17.35], [11.7, 16.75]], t => 0.17, 0.14, 71);
  wood([[11.15, 17.85], [10.95, 17.5], [11.0, 17.25]], t => 0.09, 0.1, 72);
  pebble(root, 8.75, sand - 0.01, 18.35, 0.16, 0.1, 1, 0, GREYS);
  pebble(root, 9.05, sand - 0.01, 18.45, 0.1, 0.06, 2, 1, GREYS);
  return [
    [9.75, 17.4],
    [10.45, 17.2],
    [9.05, 17.35],
    [10.05, 17.85],
    [11.2, 16.35],
    [9.4, 17.85],
    [10.55, 17.65]
  ];
}
