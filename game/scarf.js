// Grandma's striped scarf (docs/islands/dorp-characters-plan.md; the idea is Claude's, Oscar, 2026-12-23: "sounds nice",
// and "make sure that the ones that involve the unicorn will do something else when we don't have the unicorn yet").
//
//   a tap      she knits like mad for a moment and the scarf grows: off her needles, over the grass. The third time it is long
//              enough, and it winds itself round and round the unicorn, until only eyes and horn stick out. The unicorn
//              shakes, off it springs, and it wears a scarf of an ordinary size from then on (S.scarf, in the save).
//              No unicorn yet: round the girl instead, up to her eyes; she shakes, it springs loose and rolls itself up in
//              grandma's lap. She keeps nothing on
//   a pull     take the end with a finger and pull: it comes undone, row by row, back to the needles. Grandma looks at two bare
//              needles, looks at her, and laughs; then she casts on again
//
// It is one strip of paper with a length: everything (growing, winding, unwinding, coming undone) is that length going up or
// down along one way: down from the needles, over the grass, round whoever is being wrapped. The stripes are counted
// from its far end, so they travel along with it.
import { THREE, PAPER } from './kit.js';
import { piece, ink, E, C } from './cut.js';
import { OMA_KNIT } from './people.js';

const WIDE = 0.13, // how wide it is
  PERIOD = 0.17, // red, cream, red, mustard
  SHORT = 0.44, // how long it is when nobody has asked for more: down past the edge of the bench
  FEW = 0.055, // a piece of the way
  MAX = 420;
const mix = (a, b, k) => a + (b - a) * k,
  lim = (v, a, b) => Math.max(a, Math.min(b, v)),
  soft = k => k * k * (3 - 2 * k);

const outlines = new WeakMap();
/** how high the top of f's drawing is, and half its width there as far as the shoulders: measured on the picture itself, so that
 *  what she wears on her head counts too. For a cloth that hangs over her (rug.js) */
export function silhouette(f) {
  const cv = f.mat.map.image,
    key = f.kid + '|' + f.view + '|' + f.mat.map.version;
  let o = outlines.get(cv);
  if (o && o.key === key) return o;
  const n = 48,
    c = document.createElement('canvas');
  c.width = c.height = n;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(cv, 0, 0, n, n);
  const d = g.getImageData(0, 0, n, n).data;
  let top = -1,
    r = 0;
  for (let y = 0; y < n * 0.6; y++)
    for (let x = 0; x < n; x++)
      if (d[(y * n + x) * 4 + 3] > 100) {
        if (top < 0) top = y;
        r = Math.max(r, Math.abs((x + 0.5) / n - 0.5));
      }
  o = { key, top: (1 - Math.max(0, top) / n) * f.H + 0.03, r: r * f.W + 0.04 };
  outlines.set(cv, o);
  return o;
}
/** the knitting as a picture that repeats: bands across, a ribbed line of stitches, a pale cut edge on both sides */
function stripesTexture() {
  const W = 64,
    H = 128,
    c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');
  g.fillStyle = '#E8505B';
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#F4ECDC';
  g.fillRect(0, 14, W, 30);
  g.fillStyle = '#E6B748';
  g.fillRect(0, 78, W, 30);
  g.strokeStyle = 'rgba(90,40,40,.16)';
  g.lineWidth = 2;
  for (let y = 4; y < H; y += 8)
    for (let x = 4; x < W; x += 10) {
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + 4, y + 4);
      g.lineTo(x + 8, y);
      g.stroke();
    }
  g.globalCompositeOperation = 'multiply';
  g.drawImage(PAPER, 0, 0, 128, 256, 0, 0, W, H);
  g.globalCompositeOperation = 'source-over';
  g.fillStyle = '#f7f1e5';
  g.fillRect(0, 0, 5, H);
  g.fillRect(W - 5, 0, 5, H);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}
/** the fringe at its end */
function fringeTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 40;
  const g = c.getContext('2d');
  for (let i = 0; i < 5; i++) {
    g.fillStyle = i % 2 ? '#E6B748' : '#E8505B';
    g.fillRect(3 + i * 12.4, 0, 8, 38 - (i % 2) * 5);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
/** the scarf rolled up, in her lap */
export const ROLL = {
  w: 100,
  h: 100,
  frames: 1,
  size: 0.34,
  thing: true,
  does: ['rolled up'],
  draw(g) {
    piece(g, '#E8505B', E(50, 50, 38, 38));
    for (const [r, c] of [
      [31, '#F4ECDC'],
      [26, '#E8505B'],
      [19, '#E6B748'],
      [14, '#E8505B'],
      [7, '#F4ECDC']
    ])
      ink(g, c, E(50, 50, r, r));
    piece(g, '#E8505B', C(56, 84, 80, 84, 5), 0.6);
  }
};
/** a tangle of wool: what is left of the scarf when it is pulled undone */
export const WOOL = {
  w: 120,
  h: 84,
  frames: 1,
  size: 0.24,
  thing: true,
  does: ['a heap of wool'],
  draw(g) {
    piece(g, '#E8505B', E(60, 50, 42, 24));
    piece(g, '#D8434F', E(44, 40, 24, 17, -0.4), 0.6);
    piece(g, '#EE6A72', E(76, 42, 24, 18, 0.4), 0.6);
    for (const [x, y, a] of [
      [44, 42, 0.3],
      [74, 44, -0.5],
      [60, 56, 0.1]
    ])
      for (const r of [8, 14])
        ink(
          g,
          '#B9323F',
          gg => gg.ellipse(x, y, r + 1, r * 0.6 + 1, a, 0, 7) || gg.ellipse(x, y, r - 1, r * 0.6 - 1, a, 0, 7, true)
        );
  }
};

/** oma: grandma (folk.js) */
export function longScarf(S, oma) {
  const { girl, uni, sfx } = S,
    [ox, oz] = S.at([0, 0]);
  const mat = new THREE.MeshStandardMaterial({ map: stripesTexture(), side: THREE.DoubleSide, roughness: 0.95 }),
    fmat = new THREE.MeshStandardMaterial({
      map: fringeTexture(),
      side: THREE.DoubleSide,
      roughness: 0.95,
      alphaTest: 0.5
    });
  // (its sides are told apart by hand in lay(): three.js would turn the light round on whichever side it takes for the back)
  for (const m of [mat, fmat])
    m.onBeforeCompile = sh => {
      sh.fragmentShader = sh.fragmentShader.replace(
        '#include <normal_fragment_begin>',
        'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'
      );
    };
  const strip = (n, m) => {
    const geo = new THREE.BufferGeometry(),
      idx = [];
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 6), 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 4), 2));
    for (let i = 0; i < n - 1; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    geo.setIndex(idx);
    const q = new THREE.Mesh(geo, m);
    q.frustumCulled = false;
    q.castShadow = true;
    q.userData.live = true;
    S.root.add(q);
    return q;
  };
  const band = strip(MAX, mat),
    fringe = strip(2, fmat);
  // the wool that comes loose while it is pulled: a thin thread from its end to the finger
  const thread = new THREE.Mesh(
    new THREE.BufferGeometry(),
    new THREE.MeshStandardMaterial({ color: '#E8505B', roughness: 1 })
  );
  thread.userData.live = true;
  thread.visible = false;
  thread.frustumCulled = false;
  S.root.add(thread);
  // (what a finger takes hold of: a good handful round its end, not seen)
  const grip = new THREE.Mesh(new THREE.SphereGeometry(0.3, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
  grip.userData.live = true;
  S.root.add(grip);
  const roll = S.figure('sjaalrol', ROLL),
    wool = S.figure('wolkluwen', WOOL);
  roll.g.visible = wool.g.visible = false;
  roll.with = wool.with = oma.f;
  roll.turns = 0;

  // where it goes over the grass: from under her feet, forward and in a lazy bend to the spot where it winds
  const SPOT = [oma.f.x - 1.2, oma.f.z + 1.0];
  let long = SHORT, // how long it is now
    want = SHORT,
    fast = 1,
    mode = 'knit', // knit | grow | call | wind | held | shake | fall | back | rolled | pulled | bare | laugh
    t = 0,
    asks = 0,
    who = null, // whoever is being wrapped
    coil = null, // the way round them: { y0, r(y), ... }
    loose = 0, // 0 tight round them .. 1 lying round their feet
    wag = 0,
    pull = null,
    look = 0,
    wraps = { uni: 0, girl: 0 },
    undone = 0,
    dirty = true,
    ways = 0, // how long the way is as far as the spot
    lastKey = '';
  const uniOn = () => uni && uni.g.visible && !uni.away;
  const go = m => {
    mode = m;
    t = 0;
    dirty = true;
  };

  /* ---------------- the way it goes: points with the direction its width lies in ---------------- */
  const pts = [];
  const way = need => {
    pts.length = 0;
    const k = oma.f.point(OMA_KNIT[oma.f.frame] || OMA_KNIT[0]),
      g0 = S.heightAt(SPOT[0], SPOT[1]) ?? 0,
      add = (x, y, z, wx, wy, wz) => pts.push([x, y, z, wx, wy, wz]);
    const kx = k.x,
      ky = k.y,
      kz = k.z + 0.02,
      low = g0 + 0.03;
    // down from the needles (the swing is hers: the lower end stays where it is)
    const fx = oma.f.x - 0.23,
      bend = 0.16,
      n1 = 10;
    for (let i = 0; i <= n1; i++) {
      const u = i / n1;
      add(mix(kx, fx, soft(u)), mix(ky, low + bend, u), kz + 0.01 + u * 0.02, 1, 0, 0);
    }
    // round onto the grass
    for (let i = 1; i <= 5; i++) {
      const a = (i / 5) * (Math.PI / 2);
      add(fx, low + bend - Math.sin(a) * bend, kz + 0.03 + (1 - Math.cos(a)) * bend, 1, 0, 0);
    }
    // over the grass: a bezier forward, then away to the side
    const A = [fx, kz + 0.03 + bend],
      B = [fx - 0.02, A[1] + 0.75],
      D = SPOT,
      C2 = [D[0] + 0.75, D[1] + 0.42],
      n2 = 26;
    let px = A[0],
      pz = A[1];
    for (let i = 1; i <= n2; i++) {
      const u = i / n2,
        v = 1 - u,
        x = v * v * v * A[0] + 3 * v * v * u * B[0] + 3 * v * u * u * C2[0] + u * u * u * (D[0] + 0.2),
        z = v * v * v * A[1] + 3 * v * v * u * B[1] + 3 * v * u * u * C2[1] + u * u * u * (D[1] + 0.12),
        dx = x - px,
        dz = z - pz,
        d = Math.hypot(dx, dz) || 1;
      // (a small wave in it, as cloth lies)
      add(x, low + Math.max(0, Math.sin(i * 1.3)) * 0.012, z, dz / d, 0, -dx / d);
      px = x;
      pz = z;
    }
    let len = 0;
    for (let i = 1; i < pts.length; i++)
      len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
    ways = len;
    if (!coil || need <= len) return;
    // round and round: an oval in the wearer's own card's measure, a hand wider than the drawing at each height
    const f = who,
      yaw = f.g.rotation.y,
      cy = Math.cos(yaw),
      sy = Math.sin(yaw),
      step = Math.PI / 14,
      n = Math.ceil((coil.turns * Math.PI * 2) / step);
    let q = pts[pts.length - 1];
    for (let i = 0; i <= n && len < need + 0.2; i++) {
      const a0 = i * step,
        y = coil.y(a0 / (Math.PI * 2)),
        [mid, half] = coil.at(y),
        ease = Math.min(1, i / 8),
        r = (half + 0.035) * (1 + loose * 0.35),
        a = Math.PI * 0.12 + a0,
        lx = mid * (1 - loose * 0.4) + Math.cos(a) * r,
        lz = Math.sin(a) * (0.1 + loose * 0.22 + (i % 28) * 0.0004),
        yy = mix(y, 0.03 + (y / Math.max(0.2, coil.top)) * 0.16, loose);
      const x = f.x + lx * cy + lz * sy,
        z = f.z - lx * sy + lz * cy,
        w = f.y + yy;
      // (from lying flat it turns up on its edge as it goes round)
      const p = [
        mix(q[0], x, soft(ease)),
        mix(q[1], w, soft(ease)),
        mix(q[2], z, soft(ease)),
        0,
        1,
        0,
        ease >= 1 ? 1 : 0
      ];
      if (ease < 1) {
        p[3] = q[3] * (1 - ease);
        p[4] = ease;
        p[5] = q[5] * (1 - ease);
      }
      const last = pts[pts.length - 1];
      len += Math.hypot(p[0] - last[0], p[1] - last[1], p[2] - last[2]);
      pts.push(p);
    }
    coil.len = len;
  };
  /** the strip laid along the way as far as it is long */
  const lay = () => {
    way(long);
    const P = band.geometry.attributes.position,
      N = band.geometry.attributes.normal,
      UV = band.geometry.attributes.uv;
    let n = 0,
      s = 0,
      end = null,
      prev = null;
    const set = (p, at) => {
      const l = Math.hypot(p[3], p[4], p[5]) || 1,
        h = WIDE / 2 / l,
        dir = prev ? [p[0] - prev[0], p[1] - prev[1], p[2] - prev[2]] : [0, -1, 0];
      const nx = p[4] * dir[2] - p[5] * dir[1],
        ny = p[5] * dir[0] - p[3] * dir[2],
        nz = p[3] * dir[1] - p[4] * dir[0],
        nl = Math.hypot(nx, ny, nz) || 1,
        // (its lit side is the one we see: up, or towards us; round somebody it is the outside, so the far half lies in the shade)
        sg = p[6] ? 1 : ny * 0.9 + nz * 0.6 < 0 ? -1 : 1;
      for (const [j, m] of [
        [0, -1],
        [1, 1]
      ]) {
        P.setXYZ(n * 2 + j, p[0] - ox + p[3] * h * m, p[1] + p[4] * h * m, p[2] - oz + p[5] * h * m);
        N.setXYZ(n * 2 + j, (nx / nl) * sg, (ny / nl) * sg, (nz / nl) * sg);
        UV.setXY(n * 2 + j, j, (long - at) / PERIOD);
      }
      n++;
      end = { p, dir };
    };
    if (long > 0.03) {
      set(pts[0], 0);
      prev = pts[0];
      for (let i = 1; i < pts.length && n < MAX - 1; i++) {
        const a = pts[i - 1],
          b = pts[i],
          d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
        if (d < 1e-5) continue;
        if (s + d >= long || i === pts.length - 1) {
          const k = Math.min(1, (long - s) / d);
          set(
            a.map((v, j) => mix(v, b[j], k)),
            long
          );
          break;
        }
        s += d;
        if (d > FEW * 0.3 || i % 2) set(b, s);
        prev = b;
      }
    }
    band.visible = fringe.visible = n > 1;
    band.geometry.setDrawRange(0, Math.max(0, n - 1) * 6);
    P.needsUpdate = N.needsUpdate = UV.needsUpdate = true;
    if (n < 2) return;
    const { p, dir } = end,
      dl = Math.hypot(...dir) || 1,
      fp = fringe.geometry.attributes,
      l = Math.hypot(p[3], p[4], p[5]) || 1,
      h = WIDE / 2 / l;
    for (let e = 0; e < 2; e++)
      for (const [j, m] of [
        [0, -1],
        [1, 1]
      ]) {
        const o = e * 0.07;
        fp.position.setXYZ(
          e * 2 + j,
          p[0] - ox + p[3] * h * m + (dir[0] / dl) * o,
          p[1] + p[4] * h * m + (dir[1] / dl) * o,
          p[2] - oz + p[5] * h * m + (dir[2] / dl) * o
        );
        fp.normal.setXYZ(e * 2 + j, N.getX(n * 2 - 1), N.getY(n * 2 - 1), N.getZ(n * 2 - 1));
        fp.uv.setXY(e * 2 + j, j, 1 - e);
      }
    fp.position.needsUpdate = fp.normal.needsUpdate = fp.uv.needsUpdate = true;
    tip = [p[0], p[1], p[2]];
    grip.position.set(p[0] - ox, p[1] + 0.05, p[2] - oz);
  };
  let tip = [0, 0, 0];

  /* ---------------- round whom: how wide the drawing is at each height ---------------- */
  /** the drawing's middle and half its width at height y, measured on the picture itself, so that it fits whatever she wears */
  const shapeOf = f => {
    const cv = f.mat.map.image,
      w = 60,
      h = 60,
      c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(cv, 0, 0, w, h);
    const d = g.getImageData(0, 0, w, h).data,
      rows = [];
    for (let y = 0; y < h; y++) {
      let a = -1,
        b = -1;
      for (let x = 0; x < w; x++)
        if (d[(y * w + x) * 4 + 3] > 100) {
          if (a < 0) a = x;
          b = x;
        }
      rows.push(a < 0 ? null : [((a + 0.5) / w - 0.5) * f.W, ((b + 0.5) / w - 0.5) * f.W]);
    }
    const flip = f.view === 'side' ? f.face : 1;
    return y => {
      // (over a hand's width of rows, and smoothly from one to the next)
      const at = (1 - y / f.H) * h;
      let a = 0,
        b = 0,
        m = 0;
      for (let j = -5; j <= 5; j++) {
        const r = rows[Math.round(at + j)];
        if (!r) continue;
        a += r[0];
        b += r[1];
        m++;
      }
      if (!m) return [0, 0.1];
      a /= m;
      b /= m;
      return [((a + b) / 2) * flip, Math.max(0.08, (b - a) / 2)];
    };
  };
  const wrap = f => {
    who = f;
    loose = 0;
    // up to under the eyes, then one jump (behind the head) to the forehead
    const kid = !!f.kid,
      // (we look down on it, so the near side of a band lies lower in the picture than its height: a little up)
      eye = (kid ? S.head(f).y - f.y - 0.285 : f.H * 0.55) + 0.045,
      lo = 0.09,
      hi = eye - 0.115,
      brow = eye + (kid ? 0.12 : 0.095),
      pitch = 0.112,
      n = (hi - lo) / pitch;
    coil = {
      at: shapeOf(f),
      top: brow,
      turns: n + 0.5 + 1.1,
      y: u => (u < n ? lo + u * pitch : u < n + 0.5 ? mix(hi, brow, soft((u - n) / 0.5)) : brow),
      len: 0
    };
    // (the jump has to be behind: half a turn starts where it comes round to the back)
    const over = (0.06 + n) % 1,
      shift = (0.5 - over + 1) % 1;
    const n2 = n + (shift > 0.5 ? shift - 1 : shift);
    coil.turns = n2 + 0.5 + 0.95;
    coil.y = u => (u < n2 ? lo + (u / n2) * (hi - lo) : u < n2 + 0.5 ? mix(hi, brow, soft((u - n2) / 0.5)) : brow);
  };

  /* ---------------- while it winds she stands still: a little film, no black bars ---------------- */
  const film = {
    rest: true,
    look: [SPOT[0] + 0.45, SPOT[1] - 0.35],
    shot: {
      span: 5.6,
      tall: 4.2,
      rise: 0.26,
      ax: SPOT[0] + 0.45,
      az: SPOT[1] - 0.35,
      fx: 0,
      fz: 0,
      fy: 1,
      ly: 0.12,
      yaw: 0,
      min: 3.6
    },
    rate: 1.6,
    step() {
      girl.poseName = null;
    }
  };
  const stepTo = (f, x, z, dt, v) => {
    const dx = x - f.x,
      dz = z - f.z,
      d = Math.hypot(dx, dz);
    if (d < 0.05) {
      f.walking = false;
      return true;
    }
    const s = Math.min(d, v * dt),
      x0 = f.x,
      z0 = f.z;
    f.walking = true;
    f.dirX = dx / d;
    f.dirZ = dz / d;
    if (Math.abs(dx) > 0.05) f.face = Math.sign(dx);
    S.move(f, (dx / d) * s, (dz / d) * s);
    // (something in its way: close is close enough)
    if (Math.hypot(f.x - x0, f.z - z0) < s * 0.1) stuck += dt;
    return stuck > 0.6;
  };
  let stuck = 0;
  const release = () => {
    if (S.playing() === film) S.stopPlay();
    if (who === uni && uniOn()) {
      uni.busy = false;
      uni.walking = false;
    }
    if (who) who.lean = 0;
    who = null;
    coil = null;
    loose = 0;
  };
  const L1 = () => 1.15,
    L2 = () => ways - 0.12;

  /** a tap on grandma: the next beat. While one is going on it changes nothing */
  const ask = () => {
    if (S.playing() || (oma.shown() !== null && mode === 'knit' && !mad)) return;
    if (!['knit', 'rolled'].includes(mode)) return;
    const next = () => {
      if (!['knit', 'rolled'].includes(mode) || S.playing()) return;
      look = 4.5;
      lay();
      if (long < L1() - 0.1) {
        want = L1();
        fast = 1.0;
        go('grow');
        asks++;
      } else if (long < L2() - 0.1) {
        want = L2();
        fast = 1.2;
        go('grow');
        asks++;
      } else {
        // long enough: whoever is to be wrapped comes to its end
        asks++;
        stuck = 0;
        who = uniOn() ? uni : girl;
        go('call');
        S.play(film);
        if (who === uni) {
          uni.busy = true;
          uni.hopV = 1.8;
          sfx.neigh();
        }
      }
    };
    if (Math.hypot(girl.x - oma.f.x, girl.z - oma.f.z) > 3.4 || S.riding())
      S.walkThen(oma.f.x - 1.9, oma.f.z + 0.9, next, 0.7);
    else next();
  };
  let mad = false,
    tick = 0;

  /* ---------------- pulled undone ---------------- */
  const v = new THREE.Vector3();
  S.drag(grip, {
    start(x, y) {
      if (S.playing() || !['knit', 'rolled'].includes(mode) || long < SHORT + 0.2) return false;
      pull = { x, y, way: 0, from: long, at: S.fingerAt(x, y, v.set(...tip)) };
      return true;
    },
    move(x, y) {
      if (!pull) return;
      pull.way += Math.hypot(x - pull.x, y - pull.y);
      pull.x = x;
      pull.y = y;
      const p = S.fingerAt(x, y, v.set(...tip));
      if (p) pull.at = p;
      if (mode !== 'pulled' && pull.way > 10) {
        go('pulled');
        wool.g.visible = true;
      }
      // (about a hand's length of pulling for all of it)
      if (mode === 'pulled') {
        want = Math.max(0, pull.from - (pull.way - 10) / 68);
        fast = 5;
        look = 3;
      }
    },
    end() {
      const p = pull;
      pull = null;
      // (a finger that did not pull is a tap on grandma: what she holds, or the witch's button, still goes first)
      if (p && p.way <= 10) (oma.f.mesh.userData.tap || ask)();
    },
    cancel() {
      pull = null;
    }
  });
  const string = () => {
    // the loose wool, crinkled, from its end to the finger
    if (mode !== 'pulled' || !pull || !pull.at) {
      thread.visible = false;
      return;
    }
    const a = new THREE.Vector3(tip[0] - ox, tip[1] + 0.02, tip[2] - oz),
      b = new THREE.Vector3(pull.at.x - ox, Math.max(0.06, pull.at.y), pull.at.z - oz),
      n = 22,
      q = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n,
        c = Math.sin(u * Math.PI);
      q.push(
        new THREE.Vector3(mix(a.x, b.x, u), mix(a.y, b.y, u) + (i % 2 ? 0.03 : -0.01) * c - c * 0.05, mix(a.z, b.z, u))
      );
      if (q[i].y < 0.02) q[i].y = 0.02;
    }
    thread.geometry.dispose();
    thread.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q), 60, 0.011, 5);
    thread.visible = true;
  };

  oma.f.onTap = ask;
  oma.busy = () => !['knit', 'rolled'].includes(mode);

  return {
    ask,
    /** (for tests) pull so much of it undone, in steps on the ground */
    pull(d) {
      if (mode !== 'pulled') {
        pull = { x: 0, y: 0, way: 11, from: long, at: v.set(tip[0] - 0.7, 0.5, tip[2] + 0.3).clone() };
        go('pulled');
        wool.g.visible = true;
      }
      want = Math.max(0, want - d);
      fast = 5;
      look = 3;
    },
    state: () => ({
      mode,
      long: +long.toFixed(2),
      asks,
      who: who && (who.kid ? 'girl' : 'uni'),
      wraps: { ...wraps },
      undone,
      tip
    }),
    step({ dt }) {
      t += dt;
      tick += dt;
      const was = long;
      mad = ['grow', 'wind'].includes(mode) && want > long;
      // how long it is
      if (Math.abs(want - long) > 1e-4) {
        const v2 = fast * dt;
        long = want > long ? Math.min(want, long + v2) : Math.max(want, long - v2);
        if (mode === 'grow' || mode === 'wind') {
          if (Math.floor(tick * 9) !== Math.floor((tick - dt) * 9)) sfx.tick();
        }
      }
      // what grandma does
      if (mad) oma.show(9 + (Math.floor(tick * 9) % 2));
      if (mode === 'grow' && long >= want) {
        oma.show(null);
        go('knit');
      } else if (mode === 'call') {
        const there = stepTo(who, SPOT[0], SPOT[1], dt, 1.7);
        // (she herself steps out of the way, to where she can see it)
        if (who === uni && t > 0.1) {
          const ax = SPOT[0] - 1.05,
            az = SPOT[1] + 0.1;
          if (!film.there && Math.hypot(girl.x - ax, girl.z - az) > 0.08 && t < 3) stepTo(girl, ax, az, dt, 1.7);
          else {
            girl.walking = false;
            girl.face = 1;
            girl.view = 'side';
          }
        }
        if ((there && t > 0.9) || t > 5) {
          girl.walking = who.walking = false;
          who.face = 1;
          who.view = girl.view = 'side';
          who.setFrame(0, 'side');
          wrap(who);
          lay();
          way(1e3);
          want = coil.len - 0.06;
          fast = Math.max(2.4, (want - long) / 4.2);
          go('wind');
          sfx.whirr();
        }
      } else if (mode === 'wind') {
        // (it is pulled a little this way and that as it goes round)
        who.lean = Math.sin(t * 5) * 0.025;
        if (Math.floor(t * 2.2) !== Math.floor((t - dt) * 2.2)) sfx.swish(1);
        if (long >= want) {
          oma.show(0);
          who.lean = 0;
          go('held');
        }
      } else if (mode === 'held') {
        // only the eyes: a moment to look at that
        oma.show(t < 0.7 ? 0 : 8);
        if (t > 0.7 && t - dt <= 0.7) sfx.giggle();
        if (t > 2.1) go('shake');
      } else if (mode === 'shake') {
        who.lean = Math.sin(t * 26) * 0.1 * Math.min(1, t * 3);
        loose = Math.max(0, (t - 0.45) / 0.6) * 0.3;
        if (Math.floor(t * 8) !== Math.floor((t - dt) * 8)) sfx.rustle();
        if (t > 1.05) {
          who.lean = 0;
          sfx.boing();
          who.hopV = 2.4;
          if (who === uni) {
            wraps.uni++;
            S.scarf(true);
          } else wraps.girl++;
          go('fall');
        }
      } else if (mode === 'fall') {
        const k = Math.min(1, t / 0.4);
        loose = 0.3 + 0.7 * k * k;
        if (t > 0.75) {
          want = SHORT;
          fast = Math.max(5, (long - SHORT) / 1.5);
          sfx.whoosh();
          go('back');
        }
      } else if (mode === 'back') {
        // home it runs; without a unicorn it rolls itself up in her lap
        const mine = who === girl;
        oma.show(8);
        if (mine) {
          roll.g.visible = true;
          roll.grow = Math.min(1, t / 1.5);
        }
        if (long < ways && coil) {
          // (off whoever it was round: free again)
          if (S.playing() === film) S.stopPlay();
          if (who === uni) uni.busy = false;
          coil = null;
          if (mine) roll.stay = true;
        }
        if (long <= want + 1e-3) {
          release();
          sfx.pop();
          go(roll.stay ? 'rolled' : 'knit');
        }
      } else if (mode === 'rolled' || (mode === 'knit' && !roll.g.visible)) {
        if (oma.shown() === 8 && t > 1.2) oma.show(null);
      } else if (mode === 'pulled') {
        oma.show(long < 0.9 ? 7 : null);
        if (Math.floor(long * 9) !== Math.floor(was * 9)) sfx.tick();
        if (long <= 0.02) {
          long = want = 0;
          undone++;
          pull = null;
          sfx.pop();
          go('bare');
        } else if (!pull && t > 0.4) {
          // (let go halfway: the rest stays as it is, and she knits on from there)
          want = long;
          wool.g.visible = false;
          oma.show(null);
          go('knit');
        }
      } else if (mode === 'bare') {
        // two bare needles. Then at her ... and she has to laugh
        oma.show(t < 1.6 ? 7 : 8);
        look = Math.max(look, 2);
        if (t > 1.6 && t - dt <= 1.6) sfx.giggle();
        if (t > 3.6) {
          wool.g.visible = false;
          want = SHORT;
          fast = 0.5;
          go('grow');
        }
      }
      if (roll.g.visible) {
        const q = oma.f.point([112, 176]);
        // (it unrolls again as she knits on with it)
        if (mode === 'grow') roll.grow = Math.max(0, (roll.grow ?? 1) - dt * 1.6);
        roll.x = q.x;
        roll.z = q.z + 0.03;
        roll.floatY = roll.y = q.y - 0.02;
        roll.g.scale.setScalar(Math.max(0.05, roll.grow ?? 1));
        roll.lean = 0;
        if (mode === 'grow' && roll.grow <= 0) {
          roll.g.visible = false;
          roll.stay = false;
        }
      }
      if (wool.g.visible) {
        // the heap of wool grows where it is pulled to
        const d = mode === 'pulled' && pull && pull.at ? [pull.at.x, pull.at.z] : wool.at || [tip[0], tip[2]];
        if (!wool.at || mode === 'pulled') wool.at = d;
        wool.x = wool.at[0];
        wool.z = wool.at[1];
        const g0 = 0.01,
          hold = mode === 'pulled' && pull && pull.at ? Math.max(g0, pull.at.y - 0.1) : g0;
        wool.floatY = wool.y = mode === 'pulled' ? hold : Math.max(g0, (wool.y || 0) - dt * 2);
        // (and when she casts on again it rolls home to her feet, smaller as it goes)
        const home = mode === 'bare' ? soft(lim((t - 2.4) / 1.1, 0, 1)) : 0;
        wool.x = mix(wool.at[0], oma.f.x - 0.4, home);
        wool.z = mix(wool.at[1], oma.f.z + 0.3, home);
        wool.g.scale.setScalar(lim(0.35 + (2 - long) * 0.4, 0.3, 1.1) * (1 - home * 0.75));
      } else wool.at = null;
      if (look > 0) {
        look -= dt;
        if (!S.playing() && Math.hypot(girl.x - oma.f.x, girl.z - oma.f.z) < 4.2)
          S.lens({
            span: 6.6,
            tall: 4.8,
            rise: 0.27,
            ax: oma.f.x - 0.8,
            az: oma.f.z + 0.4,
            fx: 0.15,
            fz: 0.15,
            fy: 1,
            ly: 0.12,
            min: 4
          });
      }
      // (laid again only when something of it changed)
      const key = [long.toFixed(3), oma.f.frame, loose.toFixed(3), who && who.lean, mode].join('|');
      if (dirty || key !== lastKey || coil) lay();
      lastKey = key;
      dirty = false;
      string();
    }
  };
}
