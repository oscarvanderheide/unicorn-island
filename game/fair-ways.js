// The garden's paths (docs/islands/regenboog-garden.md): one wide way from the bridge to the boardwalk, a narrower one to every ride, wider before the ride. All of
// one height and one paper, so that they read as a single sheet cut to shape; the purple ribbon lies on top (fair-garden.js).
import { THREE, slab, blob, paper, whiteEdge } from './kit.js';

const PATH = '#f3cdb4',
  RIM = '#fbe6cf',
  TOP = 0.032;
// [the line it follows, how wide]
const WAYS = [
    [
      [
        [-14.4, 17],
        [-18.5, 16.6],
        [-24, 16.9],
        [-30, 16.3],
        [-36, 16.6],
        [-43, 17.6],
        [-49.2, 20]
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
        [-29.8, 16.4],
        [-30.8, 12.8],
        [-31, 9.6]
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
        [-43.4, 17.6],
        [-44.3, 16.8]
      ],
      1.6
    ],
    // the ball bath
    [
      [
        [-25, 16.9],
        [-25.4, 19.2],
        [-27, 21.6],
        [-28.4, 22.6]
      ],
      1.5
    ]
  ],
  // where a path ends: [x, z, radius]
  ENDS = [
    [-19.4, 11.6, 1.4],
    [-31, 9.2, 1.7],
    [-41.6, 9.7, 1.7],
    [-44.3, 16.8, 0.8],
    [-28.4, 22.6, 0.75]
  ];

export function ways(S, fair) {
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
  const w = fair.twin(g);
  for (const q of [g, w]) {
    S.root.add(q);
    S.glue(q);
  }
}
