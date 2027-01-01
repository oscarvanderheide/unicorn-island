// The garden's paths (docs/islands/regenboog-garden.md): one wide way from the bridge to the boardwalk, a narrower one to every ride, wider before the ride. All of
// one height and one paper, so that they read as a single sheet cut to shape.
import { THREE, slab, blob, paper, whiteEdge } from './kit.js';
import { prints, steps } from './fair-lawn.js';

const PATH = '#f9dcbd',
  RIM = '#fbe6cf',
  TOP = 0.032;
// [the line it follows, how wide]
export const WAYS = [
    [
      [
        [-14.4, 17],
        [-18.5, 16.6],
        [-24, 16.9],
        [-30, 16.3],
        [-36, 16.6],
        [-43, 17.3],
        [-49.6, 18.6],
        [-55.4, 20]
      ],
      2
    ],
    // the big wheel, the swing ride, the teacups, the station
    [
      [
        [-17.2, 16.9],
        [-18.3, 14.4],
        [-19.4, 11.2]
      ],
      1.6
    ],
    [
      [
        // (in one lazy bend)
        [-29.4, 16.4],
        [-30.2, 14.6],
        [-31.9, 12.8],
        [-32.2, 11.0],
        [-31.2, 9.4],
        [-31.0, 8.2]
      ],
      1.6
    ],
    [
      [
        [-40.2, 17],
        [-40.8, 14],
        [-41.2, 11.6],
        [-41.6, 9.6]
      ],
      1.6
    ],
    [
      [
        // (in one lazy bend over the open lawn, up to the steps)
        [-47.4, 18.0],
        [-50.4, 15.4],
        [-51.9, 12.2],
        [-52.0, 9.4]
      ],
      1.6
    ],
    // the ball bath: in one bend round to the pit, so that its steps are seen from the side; it runs on under the lowest of its steps
    [
      [
        [-25, 16.9],
        [-24.2, 18.9],
        [-23.9, 20.9],
        [-24.3, 22.6],
        [-25.4, 23.45],
        [-27.2, 23.4]
      ],
      1.5
    ]
  ],
  // where a path ends: [x, z, radius]
  ENDS = [
    [-19.4, 11.6, 1.4],
    [-31, 8.2, 1.4],
    [-41.6, 9.7, 1.7],
    // (as wide as the steps of the station that go up from it)
    [-52.0, 8.6, 1.5]
  ];

export function ways(S, fair) {
  const beads = WAYS.map(([line, w]) => [steps(line, 0.3), w / 2]);
  /** is (x, z) on a path, or closer to it than `by` */
  // (asked for every tuft of the lawn: no lists or functions made in here)
  const within = (p, x, z, r) => (p[0] - x) * (p[0] - x) + (p[1] - z) * (p[1] - z) < r * r;
  fair.onWay = (x, z, by = 0) => {
    for (let k = 0; k < beads.length; k++) {
      const l = beads[k][0],
        r = beads[k][1] + by;
      for (let i = 0; i < l.length; i++) if (within(l[i], x, z, r)) return true;
    }
    for (let i = 0; i < ENDS.length; i++) if (within(ENDS[i], x, z, ENDS[i][2] + by)) return true;
    return false;
  };
  const g = new THREE.Group(),
    lay = (pts, top, col) => g.add(slab(pts, top, 0.02, paper(col), whiteEdge));
  const strip = (line, w) => {
    const mid = new THREE.CatmullRomCurve3(
        line.map(([x, z]) => new THREE.Vector3(x, 0, z)),
        false,
        'centripetal'
      ).getPoints(line.length * 8),
      left = [],
      right = [];
    mid.forEach((p, i) => {
      const a = mid[Math.max(0, i - 1)],
        b = mid[Math.min(mid.length - 1, i + 1)],
        l = Math.hypot(b.x - a.x, b.z - a.z) || 1,
        nx = ((b.z - a.z) / l) * (w / 2),
        nz = ((a.x - b.x) / l) * (w / 2);
      left.push([p.x + nx, p.z + nz]);
      right.push([p.x - nx, p.z - nz]);
    });
    return [...left, ...right.reverse()];
  };
  for (const [wider, top, col] of [
    [0.13, TOP - 0.008, RIM],
    [0, TOP, PATH]
  ]) {
    for (const [line, w] of WAYS) lay(strip(line, w + wider * 2), top, col);
    for (const [x, z, r] of ENDS) lay(blob(x, z, r + wider, (r + wider) * 0.94, 7, 44, 0.01), top, col);
  }
  g.add(prints(S, fair, { WAYS, ENDS, TOP }));
  const w = fair.twin(g);
  for (const q of [g, w]) {
    S.root.add(q);
    S.glue(q);
  }
}
