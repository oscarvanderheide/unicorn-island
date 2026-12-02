// Mock-ups of other forest trails, to choose from (Oscar, 2026-12-02: "the paths in the forest are ugly, and kind of over
// the top, too much. i dont know what i want though. maybe no paths would be better, maybe paths that are not heightened
// with respect to the grass, maybe some path made of small sticks"). Switched with ?trail=<kind> on the game's address;
// without it the forest has no trails ('none', Oscar's choice of 2026-12-02); ?trail=now brings back the trails it had.
//   none    nothing drawn: only the gaps between the trees show the way (Oscar's idea)
//   flat    the same earth, roots and stones, but flush with the moss: no rim, no edge (Oscar's idea)
//   worn    the moss itself trodden paler and thinner where feet go, flush (Claude's idea)
//   sticks  loose twigs lying across the way on the moss, no earth (Oscar's idea)
//   edged   twigs lining both sides, the moss between them (Claude's take on Oscar's sticks)
//   stones  flat stepping stones in the moss, one foot after the other (Claude's idea)
// worn and stones are also the meadow's and the village's ways (Oscar: "i do like the lightgreen path though and the flat
// stones. maybe we can use the light green for meadow and the stones for teh starting island"); `tint` gives worn an
// island's own two greens: [the trodden strip, its barer middle].
// Every piece is a flat sliver of paper (Oscar, of raised path pieces: "like walking on lego").
import { rng, paper, slab, blob, ribbon, sandMap, sandBump, grassMap, grassBump } from './kit.js';
import { spline, way } from './paths.js';

export const TRAILS = ['now', 'none', 'flat', 'worn', 'sticks', 'edged', 'stones'];
export const TRAIL = (() => {
  const k = typeof location !== 'undefined' && new URLSearchParams(location.search).get('trail');
  return TRAILS.includes(k) ? k : 'none';
})();

// (each piece a hair above the one before, so two never lie at exactly one height and flicker; all of them within 2 cm of
// the moss, so nothing stands proud of it)
let n = 0;
const flush = () => 0.004 + (n++ % 50) * 0.0003;
function flat(root, pts, y, mat) {
  // (`y` may be a function of where the piece lies: the ground's height there, for an island with rises)
  if (typeof y === 'function') y = y(pts[0][0], pts[0][1]);
  const h = flush(),
    m = slab(pts, y + h, h, mat, mat);
  m.castShadow = false;
  root.add(m);
  return m;
}

const EARTH = () => paper('#cbb089', { map: sandMap, bump: sandBump }),
  WORN = (tint = []) => paper(tint[0] || '#a9b57c', { map: grassMap, bump: grassBump }),
  BARE = (tint = []) => paper(tint[1] || '#bdb98a', { map: grassMap, bump: grassBump }),
  TWIGS = ['#9c7650', '#a8845c', '#8a6a48', '#b08d66'].map(c => paper(c)),
  STONES = ['#c9c2b4', '#bdb5a6', '#d3cdc0'].map(c => paper(c, { map: sandMap, bump: sandBump }));

/** a point `s` along the spline and the way across it */
function along(sp, s) {
  let i = 1;
  while (i < sp.length - 1 && sp[i].s < s) i++;
  const a = sp[i - 1],
    b = sp[i],
    t = Math.max(0, Math.min(1, (s - a.s) / (b.s - a.s || 1))),
    dx = b.x - a.x,
    dz = b.z - a.z,
    l = Math.hypot(dx, dz) || 1;
  return [a.x + dx * t, a.z + dz * t, -dz / l, dx / l, dx / l, dz / l];
}
/** a twig: a thin bent strip from (x, z) along (ux, uz), `len` long, with now and then a little side twig */
function twig(root, R, x, z, ux, uz, len, y) {
  const bend = (R() - 0.5) * 0.12,
    pts = [];
  for (let i = 0; i <= 4; i++) {
    const t = i / 4 - 0.5,
      b = Math.sin((t + 0.5) * Math.PI) * bend;
    pts.push([x + ux * t * len - uz * b, z + uz * t * len + ux * b]);
  }
  const mat = TWIGS[Math.floor(R() * TWIGS.length)];
  flat(root, ribbon(pts, 0.055 + R() * 0.025, Math.floor(R() * 1e6), 0.15), y, mat);
  if (R() < 0.45) {
    const [px, pz] = pts[1 + Math.floor(R() * 2)],
      sd = R() < 0.5 ? -1 : 1,
      a = Math.atan2(uz, ux) + sd * (0.5 + R() * 0.4),
      l = 0.1 + R() * 0.08;
    flat(
      root,
      ribbon(
        [
          [px, pz],
          [px + Math.cos(a) * l, pz + Math.sin(a) * l]
        ],
        0.035,
        Math.floor(R() * 1e6),
        0.1
      ),
      y,
      mat
    );
  }
}

/** a trail along `line`, `w` wide, in the chosen kind (never 'now': the set lays that itself) */
export function mockTrail(kind, root, line, w, seed, y, tint) {
  const R = rng(seed * 13 + 7),
    sp = spline(line),
    len = sp[sp.length - 1].s;
  if (kind === 'flat')
    // (paths.js way, with a lay that puts everything flush and skips the rim of moss)
    way(
      root,
      (pts, m) => (m.color.getHexString() === '86a266' ? pts : flat(root, pts, y, m) && pts),
      line,
      w,
      seed,
      'trail'
    );
  else if (kind === 'worn') {
    flat(root, ribbon(line, w * 0.95, seed, 0.22), y, WORN(tint));
    // (and barer in the middle, now and then, where the most feet went)
    for (let s = 0.4 + R() * 0.8; s < len - 0.5;) {
      const e = Math.min(len - 0.3, s + 0.8 + R() * 1.6),
        part = sp.filter(p => p.s >= s && p.s <= e).map(p => [p.x, p.z]);
      if (part.length > 1) flat(root, ribbon(part, w * 0.4, seed + Math.floor(s * 10), 0.25), y, BARE(tint));
      s = e + 0.5 + R() * 1.4;
    }
  } else if (kind === 'sticks')
    for (let s = 0.25; s < len - 0.15; s += 0.22 + R() * 0.2) {
      if (R() < 0.18) continue; // (gaps: fallen sticks, not a laid floor)
      const [x, z, nx, nz] = along(sp, s),
        a = (R() - 0.5) * 0.5,
        ux = nx * Math.cos(a) - nz * Math.sin(a),
        uz = nx * Math.sin(a) + nz * Math.cos(a),
        d = (R() - 0.5) * w * 0.25;
      twig(root, R, x + nx * d, z + nz * d, ux, uz, w * (0.75 + R() * 0.35), y);
    }
  else if (kind === 'edged')
    for (const side of [-1, 1])
      for (let s = 0.15 + R() * 0.2; s < len - 0.15; s += 0.28 + R() * 0.16) {
        if (R() < 0.12) continue;
        const [x, z, nx, nz, ax, az] = along(sp, s + 0.17),
          d = side * (w * 0.5 + (R() - 0.5) * 0.06),
          a = (R() - 0.5) * 0.3,
          ux = ax * Math.cos(a) - az * Math.sin(a),
          uz = ax * Math.sin(a) + az * Math.cos(a);
        twig(root, R, x + nx * d, z + nz * d, ux, uz, 0.3 + R() * 0.18, y);
      }
  else if (kind === 'stones')
    for (let s = 0.25, k = 0; s < len - 0.1; s += 0.42 + R() * 0.08, k++) {
      const [x, z, nx, nz, ax, az] = along(sp, s),
        d = (k % 2 ? 1 : -1) * w * (0.12 + R() * 0.06),
        r = 0.15 + R() * 0.05,
        rot = Math.atan2(az, ax) + (R() - 0.5) * 0.6,
        pts = blob(0, 0, r * 1.15, r * 0.9, Math.floor(R() * 1e6), 14, 0.12).map(([px, pz]) => [
          x + nx * d + px * Math.cos(rot) - pz * Math.sin(rot),
          z + nz * d + px * Math.sin(rot) + pz * Math.cos(rot)
        ]);
      flat(root, pts, y, STONES[Math.floor(R() * STONES.length)]);
    }
}

/** where a trail leaves the bridge or the jetty: the trodden shape `pts`, or along `line` (`w` wide) for the kinds that are pieces */
export function mockArea(kind, root, pts, line, w, y, tint) {
  if (kind === 'flat') flat(root, pts, y, EARTH());
  else if (kind === 'worn') flat(root, pts, y, WORN(tint));
  // (the others go on from the stair along its middle, as the trail itself does)
  else if (kind !== 'none') mockTrail(kind, root, line, w, 260, y);
}

/** the round where the trails meet, round the old beech */
export function mockRing(kind, root, cx, cz, r, seed, y, tint) {
  if (kind === 'flat' || kind === 'worn') {
    flat(root, blob(cx, cz, r, r, seed, 56, 0), y, kind === 'flat' ? EARTH() : WORN(tint));
    if (kind === 'flat')
      flat(root, blob(cx, cz, 1.0, 1.0, seed + 2, 44, 0), y, paper('#86a266', { map: grassMap, bump: grassBump }));
    return;
  }
  if (kind === 'none') return;
  // (the others go round it once, as a trail of their own kind)
  const line = [];
  for (let i = 0; i <= 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    line.push([cx + Math.cos(a) * (r - 0.4), cz + Math.sin(a) * (r - 0.4)]);
  }
  mockTrail(kind, root, line, 0.7, seed, y);
}
