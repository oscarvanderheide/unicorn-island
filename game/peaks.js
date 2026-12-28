// High rock, and flying over it. An island says which rock stands higher than she flies (S.peak in paper.js: an outline and its
// top), and from that comes one smooth hill of air over all of it: `over(x, z)`, how high she flies there. It goes by the place
// alone, never by where she is heading, so it is the same going straight at the rock, along it, turning or coming back, and it
// is never steeper than she can fly up. It begins some fifteen steps before the mountain and ends as far behind it.
// North of the rock it goes down much more slowly: the camera flies south of her and looks down at her past the rock, so as
// long as she sinks no faster than it looks down, the rock never comes between the two and the camera never comes into it.
import { edgeDist, inPoly } from './kit.js';

// how far over the rock she flies; how steep the air goes down on every side, and to the north; how round its edges are
const CLEAR = 2,
  SIDE = 0.7,
  NORTH = 0.4,
  ROUND = 0.6;
const RING = [[0, 0]];
for (let i = 0; i < 8; i++) RING.push([Math.cos(i * 0.7854), Math.sin(i * 0.7854)]);

/** sets(): the islands there are now */
export function makePeaks(sets) {
  const near = (x, z) =>
    sets().filter(s => {
      if (!s.peaks?.length || s.sunk) return false;
      const b = (s.peakBox ??= boxOf(s.peaks.flatMap(p => p.pts))),
        far = (Math.max(...s.peaks.map(p => p.h)) + CLEAR) / NORTH;
      return x > b[0] - far && x < b[2] + far && z > b[1] - far && z < b[3] + far;
    });
  const at = (list, x, z) => {
    let best = -Infinity;
    for (const s of list)
      for (const p of s.peaks) {
        if (p.h + CLEAR <= best) continue;
        let c = 1e9;
        if (inside(p, x, z)) c = 0;
        else
          for (const [qx, qz] of p.rim) {
            const dx = (x - qx) * SIDE,
              dz = (z - qz) * (z < qz ? NORTH : SIDE),
              d = dx * dx + dz * dz;
            if (d < c) c = d;
          }
        best = Math.max(best, p.h + CLEAR + ROUND - Math.sqrt(c + ROUND * ROUND));
      }
    return best;
  };
  /** the highest rock within m of (x, z) */
  const roof = (x, z, m = 0) => {
    let best = -Infinity;
    for (const s of sets())
      if (s.peaks && !s.sunk)
        for (const p of s.peaks)
          if (p.h > best && x > p.box[0] - m && x < p.box[2] + m && z > p.box[1] - m && z < p.box[3] + m)
            if (inPoly(p.pts, x, z) || (m && edgeDist(p.pts, x, z) < m)) best = p.h;
    return best;
  };
  return {
    /** how high she flies at (x, z) because of the rock near there (-Infinity: none near) */
    over(x, z) {
      const list = near(x, z);
      if (!list.length) return -Infinity;
      // (a step round about taken together: no kinks where one rock's air meets another's)
      let sum = 0;
      for (const [dx, dz] of RING) sum += at(list, x + dx, z + dz);
      return sum / RING.length;
    },
    roof,
    /** is (x, z) under a roof she can stand below (`open`: the big tent, the treehouse)? There she goes out from under it first, and up then */
    cover: (x, z) => sets().some(s => s.peaks && !s.sunk && s.peaks.some(p => p.open && inside(p, x, z))),
    /** going (dx, dz) from (x, z) with her feet at h, just off the ground beside a wall: how fast she may go, 0 to 1 */
    room(x, z, dx, dz, h) {
      for (const [d, k] of [
        [0.5, 0],
        [0.9, 0.25],
        [1.3, 0.5],
        [1.7, 0.75]
      ])
        if (roof(x + dx * d, z + dz * d, 0.35) > h - 0.3) return k;
      return 1;
    }
  };
}
/** a rock for the list: its outline (the world's measure) and its top */
export function peakOf(pts, h, open = false) {
  const rim = [];
  pts.forEach(([x, z], i) => {
    const [u, w] = pts[(i + 1) % pts.length],
      n = Math.max(1, Math.ceil(Math.hypot(u - x, w - z) / 0.5));
    for (let k = 0; k < n; k++) rim.push([x + ((u - x) * k) / n, z + ((w - z) * k) / n]);
  });
  return { pts, h, rim, open, box: boxOf(pts) };
}
const inside = (p, x, z) =>
  x > p.box[0] && x < p.box[2] && z > p.box[1] && z < p.box[3] && inPoly(p.pts, x, z);
const boxOf = pts =>
  pts.reduce(
    (b, [x, z]) => [Math.min(b[0], x), Math.min(b[1], z), Math.max(b[2], x), Math.max(b[3], z)],
    [1e9, 1e9, -1e9, -1e9]
  );
