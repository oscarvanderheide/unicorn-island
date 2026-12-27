// The village's cove, where the gardens' shore meets the pond's (docs/islands/dorp.md): a wide hollow of sand with a darker
// wet edge, boulders at both ends, and flat stones she can walk out over to a broad rock in the water.
import { slab, blob, paper, ribbon, edgeMat } from './kit.js';
import { pebble } from './props.js';

const GREYS = ['#cfc8ba', '#bdb5a6', '#ddd6c8'],
  WET = '#d6b680',
  // [x, z, how wide, how deep], from the sand outward; the last is the broad rock
  STONES = [
    [-17.75, 14.5, 0.46, 0.38],
    [-18.25, 15.4, 0.5, 0.4],
    [-19.0, 16.2, 0.46, 0.4],
    [-20.0, 17.3, 1.25, 0.85]
  ],
  // [x, z, radius, height]: two heaps, each a big one with smaller ones against it
  BOULDERS = [
    [-15.3, 16.1, 0.42, 0.42],
    [-15.65, 15.55, 0.25, 0.22],
    [-14.95, 15.5, 0.2, 0.16],
    [-20.9, 11.62, 0.36, 0.34],
    [-20.35, 11.78, 0.22, 0.18]
  ],
  SMALL = [
    [-16.1, 14.2, 0.09],
    [-16.35, 14.0, 0.13],
    [-18.45, 12.45, 0.12],
    [-18.75, 12.3, 0.08],
    [-18.95, 12.4, 0.1]
  ];
/** `curve`: the sand's hollow edge there, `sand`: its height. Gives back where tufts grow at the foot of the bank, [x, z] */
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
  const [bx, bz, brx, brz] = STONES.at(-1);
  // (one narrow way over all the stones, so she does not catch between two)
  S.floor(sand, ribbon([[-17.1, 13.4], ...STONES.map(([x, z]) => [x, z])], 0.7, 61, 0));
  S.floor(sand, blob(bx, bz, brx - 0.12, brz - 0.1, 53, 16, 0.05));
  S.floor(wet, edge);
  BOULDERS.forEach(([x, z, r, h], i) => pebble(root, x, sand - 0.01, z, r, h, i * 1.7, i, GREYS));
  SMALL.forEach(([x, z, r], i) => pebble(root, x, sand - 0.01, z, r, r * 0.6, i * 2.1, i, GREYS));
  return [
    [-13.95, 12.5],
    [-14.05, 12.85],
    [-14.1, 14.3],
    [-17.9, 10.75],
    [-18.3, 10.8]
  ];
}
