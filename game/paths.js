// Paths with a character of their own, one kind per island (Oscar, 2026-11-29: "the paths look kinda boring").
// The village is cobbled, the meadow has a cart track with a grass ridge, the forest a trodden trail with roots across
// and a mossy rim, the beach boards laid across the sand, the castle raked gravel between kerbstones.
// A set calls way(...) where it laid a plain ribbon before: the base still goes through the set's own lay (so trees and
// flowers keep off it, and the pieces still stack without flicker); the details lie on top of it. They are flat cards
// only, so they change nothing about where she walks, and the set is glued into one draw per kind of paper (paper.js bake).
import {
  rng,
  paper,
  slab,
  blob,
  ribbon,
  circlePts,
  inPoly,
  edgeDist,
  sandMap,
  sandBump,
  grassMap,
  grassBump
} from './kit.js';

/** the smooth line a ribbon bends through (the same curve as kit.js ribbon), with each point's distance along it */
export function spline(line) {
  const mid = [],
    n = line.length,
    at = i => line[Math.max(0, Math.min(n - 1, i))];
  for (let i = 0; i < n - 1; i++)
    for (let k = 0; k < 8; k++) {
      const t = k / 8,
        [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      mid.push(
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
  mid.push(line[n - 1]);
  let s = 0;
  return mid.map((p, i) => {
    if (i) s += Math.hypot(p[0] - mid[i - 1][0], p[1] - mid[i - 1][1]);
    return { x: p[0], z: p[1], s };
  });
}
/** a point `s` along the line, and the way across it (to the left of walking): [x, z, nx, nz, ax, az] */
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
/** the line moved sideways by `d` (to the left of walking), from `s0` to `s1` along it */
function offset(sp, d, s0 = 0, s1 = sp[sp.length - 1].s, step = 0.35) {
  const out = [];
  for (let s = s0; s < s1; s += step) {
    const [x, z, nx, nz] = along(sp, s);
    out.push([x + nx * d, z + nz * d]);
  }
  const [x, z, nx, nz] = along(sp, s1);
  out.push([x + nx * d, z + nz * d]);
  return out;
}
/** the top of the card the set's lay just put down (the last thing added to root) */
function topOf(root) {
  const m = root.children[root.children.length - 1];
  m.geometry.computeBoundingBox();
  return m.geometry.boundingBox.max.y;
}
/** a little flat piece on the path: outline `pts` round 0, 0, turned by `rot`, at x, z, `h` proud of `top` */
// (Oscar, later the same day: the raised pieces felt "like walking on lego. not nice. dont need 3d like stuff in the paths". So
//  every piece lies flat now, a sliver of paper glued down with no edge of another colour showing: printed, not built)
const FLAT = 0.004;
function chip(root, pts, x, z, rot, top, h, mat, edge) {
  const c = Math.cos(rot),
    s = Math.sin(rot),
    m = slab(
      pts.map(([px, pz]) => [x + px * c - pz * s, z + px * s + pz * c]),
      top + FLAT,
      FLAT,
      mat,
      mat
    );
  m.castShadow = false;
  root.add(m);
  return m;
}

const P = (c, o) => paper(c, o),
  SAND = { map: sandMap, bump: sandBump },
  GRASS = { map: grassMap, bump: grassBump };
const STYLE = {
  /** the village: cobbles, set in rows across the way, every other row shifted half a stone; here and there one is missing */
  cobble(root, sp, w, R, top) {
    const shades = ['#eee5d1', '#e4d9c2', '#f3ecdc', '#dacdb3', '#e9dfca'].map(c => P(c)),
      edge = P('#c4b597'),
      half = w / 2,
      len = sp[sp.length - 1].s;
    const across = Math.max(3, Math.round(w / 0.2)),
      cw = w / across;
    for (let s = 0.12, row = 0; s < len - 0.1; s += 0.19, row++) {
      const [x, z, nx, nz, ax, az] = along(sp, s),
        rot = Math.atan2(az, ax);
      for (let k = 0; k < across + 1; k++) {
        const d = -half + cw * (k + (row % 2 ? 0 : 0.5));
        if (Math.abs(d) > half - cw * 0.45) continue;
        if (R() < 0.5) continue; // (loose stones here and there, not a grid of them)
        const sw = 0.075 + R() * 0.012,
          sd = cw * 0.4 + R() * 0.01;
        chip(
          root,
          blob(0, 0, sw, sd, Math.floor(R() * 1e6), 10, 0.1),
          x + nx * d + (R() - 0.5) * 0.02,
          z + nz * d + (R() - 0.5) * 0.02,
          -rot + (R() - 0.5) * 0.25,
          top,
          0.022,
          shades[Math.floor(R() * shades.length)],
          edge
        );
      }
    }
  },
  /** the meadow: a cart track, two worn ruts and a ridge of grass between them that comes and goes; pebbles at the sides */
  // (Oscar, 2026-11-30: the meadow's paths looked weird, "make it less annoying for the eyes". Each rut and grass strip was a
  //  piece of its own with a white cut edge, so the lane read as rails of thin lines. Now: two wide soft ruts a shade darker
  //  than the lane, printed flat with no edge, and a grass ridge only now and then, long and soft)
  lane(root, sp, w, R, top, lay, seed) {
    const len = sp[sp.length - 1].s,
      rut = P('#ddc99c', SAND),
      ridge = P('#c9cf8e', GRASS);
    const flat = (pts, mat, k) => {
      const m = slab(pts, top + FLAT * k, FLAT, mat, mat);
      m.castShadow = false;
      root.add(m);
    };
    for (const side of [-1, 1])
      flat(ribbon(offset(sp, side * w * 0.2, 0.35, len - 0.35), w * 0.3, seed + 7 + side, 0.08), rut, 1);
    for (let s = 1.0 + R() * 1.5; s < len - 1.2;) {
      const e = Math.min(len - 0.8, s + 1.4 + R() * 1.6);
      if (e - s > 0.8) flat(ribbon(offset(sp, 0, s, e, 0.25), w * 0.12, seed + 20 + Math.floor(s * 10), 0.1), ridge, 2);
      s = e + 1.6 + R() * 2.2;
    }
  },
  /** the forest: a trodden earth trail; roots cross it here and there, little stones and pine needles lie on it */
  trail(root, sp, w, R, top) {
    const len = sp[sp.length - 1].s,
      root1 = P('#8a6a4c'),
      root2 = P('#9c7a58'),
      stone = P('#c9c2b4'),
      needle = P('#9a7a52'),
      edge = P('#7a5c40');
    for (let s = 1.0 + R() * 1.2; s < len - 0.6; s += 1.6 + R() * 1.8) {
      // a root, out of the moss on one side and back into the earth part way across
      const [x, z, nx, nz, ax, az] = along(sp, s),
        side = R() < 0.5 ? -1 : 1,
        reach = 0.45 + R() * 0.45,
        bend = (R() - 0.5) * 0.5,
        pts = [];
      for (let i = 0; i <= 6; i++) {
        const t = i / 6,
          d = side * (w * 0.5 + 0.12 - t * w * reach),
          b = Math.sin(t * Math.PI) * bend * 0.3 + t * bend * 0.25;
        pts.push([x + nx * d + ax * b, z + nz * d + az * b]);
      }
      const thick = 0.055 + R() * 0.03,
        a = ribbon(pts, thick, Math.floor(R() * 1e6), 0.25),
        m = slab(a, top + FLAT, FLAT, R() < 0.5 ? root1 : root2, R() < 0.5 ? root1 : root2);
      m.castShadow = false;
      root.add(m);
      if (R() < 0.6) {
        const t0 = 0.2 + R() * 0.3,
          [px, pz] = pts[Math.round(t0 * 6)],
          [qx, qz] = [px - side * nx * 0.25 + ax * (R() - 0.5) * 0.4, pz - side * nz * 0.25 + az * (R() - 0.5) * 0.4],
          b = slab(
            ribbon(
              [
                [px, pz],
                [(px + qx) / 2 + (R() - 0.5) * 0.06, (pz + qz) / 2 + (R() - 0.5) * 0.06],
                [qx, qz]
              ],
              thick * 0.6,
              Math.floor(R() * 1e6),
              0.2
            ),
            top + FLAT,
            FLAT,
            root2,
            root2
          );
        b.castShadow = false;
        root.add(b);
      } // a little side root
    }
    for (let s = 0.3; s < len; s += 0.35 + R() * 0.6) {
      // stones and pine needles
      const [x, z, nx, nz] = along(sp, s),
        d = (R() - 0.5) * w * 0.85;
      if (R() < 0.55)
        chip(
          root,
          blob(0, 0, 0.04 + R() * 0.035, 0.03 + R() * 0.025, Math.floor(R() * 1e6), 9, 0.12),
          x + nx * d,
          z + nz * d,
          R() * 3,
          top,
          0.025,
          stone,
          edge
        );
      else
        for (let k = 0; k < 3; k++)
          chip(
            root,
            [
              [-0.07, -0.006],
              [0.07, -0.006],
              [0.07, 0.006],
              [-0.07, 0.006]
            ],
            x + nx * d + (R() - 0.5) * 0.08,
            z + nz * d + (R() - 0.5) * 0.08,
            R() * 3,
            top,
            0.008,
            needle,
            needle
          );
    }
  },
  /** the beach: boards laid across the sand, each a little askew, one or two sunk away under drifted sand */
  boards(root, sp, w, R, top) {
    const len = sp[sp.length - 1].s,
      woods = ['#d9b98c', '#cfac7c', '#e2c59c', '#c8a676'].map(c => P(c)),
      edge = P('#9c7a52'),
      nail = P('#8a7a68');
    for (let s = 0.2; s < len - 0.15; s += 0.34) {
      if (R() < 0.07) continue;
      const [x, z, , , ax, az] = along(sp, s),
        rot = Math.atan2(az, ax) + Math.PI / 2 + (R() - 0.5) * 0.12,
        l = (w * (0.86 + R() * 0.16)) / 2,
        h = 0.12 + R() * 0.015,
        sh = (R() - 0.5) * 0.08;
      chip(
        root,
        [
          [-l, -h],
          [l, -h],
          [l, h],
          [-l, h]
        ],
        x - az * sh,
        z + ax * sh,
        -rot,
        top,
        0.03,
        woods[Math.floor(R() * woods.length)],
        edge
      );
    }
  },
  /** the castle: raked pale gravel with kerbstones along both sides */
  gravel(root, sp, w, R, top) {
    const len = sp[sp.length - 1].s,
      kerbs = [P('#cfc6d8'), P('#c4bacf')],
      edge = P('#a79db6'),
      grit = P('#cfc7b8');
    for (const side of [-1, 1])
      for (let s = 0.15, i = 0; s < len - 0.2; s += 0.5, i++) {
        const e = Math.min(len - 0.1, s + 0.46),
          [x0, z0, nx, nz] = along(sp, s),
          [x1, z1] = along(sp, e),
          d = side * (w / 2 - 0.06);
        const ax = x1 - x0,
          az = z1 - z0,
          l = Math.hypot(ax, az) || 1,
          ux = (ax / l) * 0.23,
          uz = (az / l) * 0.23,
          vx = nx * 0.055,
          vz = nz * 0.055,
          cx = (x0 + x1) / 2 + nx * d,
          cz = (z0 + z1) / 2 + nz * d;
        const m = slab(
          [
            [cx - ux - vx, cz - uz - vz],
            [cx + ux - vx, cz + uz - vz],
            [cx + ux + vx, cz + uz + vz],
            [cx - ux + vx, cz - uz + vz]
          ],
          top + FLAT,
          FLAT,
          kerbs[i % 2],
          kerbs[i % 2]
        );
        m.castShadow = false;
        root.add(m);
      }
    for (let k = 0; k < len * 9; k++) {
      const s = R() * len,
        [x, z, nx, nz] = along(sp, s),
        d = (R() - 0.5) * (w - 0.2);
      chip(root, circlePts(0.014 + R() * 0.012, k, 6), x + nx * d, z + nz * d, 0, top, 0.006, grit, grit);
    } // a few loose bits of grit
  }
};
/** the ground each kind lies on, and what goes under it first */
const BASE = {
  cobble: () => P('#d3c4a6', SAND),
  lane: () => P('#e8d8ae', SAND),
  trail: () => P('#cbb089', SAND),
  boards: () => P('#ead4a6', SAND),
  gravel: () => P('#ece6da', SAND)
};

/** the village square: a round of the same cobbles, laid in rings round the fountain (`hole`: the bare middle it stands in) */
export function cobbledRound(root, lay, cx, cz, rx, rz, seed, hole, y, outline = null) {
  // (`outline`: the square's own cut instead of a round, the rings still laid round (cx, cz) and out to rx, rz)
  const out = lay(outline || blob(cx, cz, rx, rz, seed, 48, 0.05), BASE.cobble(), y),
    top = topOf(root),
    R = rng(seed * 7 + 5);
  const shades = ['#eee5d1', '#e4d9c2', '#f3ecdc', '#dacdb3', '#e9dfca'].map(c => P(c)),
    edge = P('#c4b597');
  for (let r = hole, ring = 0; r < Math.max(rx, rz); r += 0.19, ring++) {
    const n = Math.max(6, Math.round((2 * Math.PI * r) / 0.2)),
      ph = R() * 6;
    for (let i = 0; i < n; i++) {
      const a = ph + (i / n) * Math.PI * 2,
        x = cx + (Math.cos(a) * r * rx) / Math.max(rx, rz),
        z = cz + (Math.sin(a) * r * rz) / Math.max(rx, rz);
      if (!inPoly(out, x, z) || edgeDist(out, x, z) < 0.1 || R() < 0.5) continue;
      chip(
        root,
        blob(0, 0, 0.075 + R() * 0.012, 0.068, Math.floor(R() * 1e6), 10, 0.1),
        x,
        z,
        -a + Math.PI / 2 + (R() - 0.5) * 0.25,
        top,
        0.022,
        shades[Math.floor(R() * shades.length)],
        edge
      );
    }
  }
  return out;
}

/** lay a path along `line`, `w` wide, of the island's kind: lay is the set's own (so the base stacks and keeps trees off) */
export function way(root, lay, line, w, seed, kind, y, wob) {
  const sp = spline(line),
    R = rng(seed * 7 + 3);
  if (kind === 'trail') lay(ribbon(line, w + 0.32, seed + 1, 0.16), P('#86a266', GRASS), y); // the forest's: a rim of moss where feet have not quite worn it bare
  lay(ribbon(line, w, seed, wob), BASE[kind](), y);
  STYLE[kind](root, sp, w, R, topOf(root), (pts, mat) => lay(pts, mat, y), seed);
}
/** the ground of a kind of path, for a round place where paths meet (the meadow's crossing) */
export const ground = kind => BASE[kind]();
