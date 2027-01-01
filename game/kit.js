// The kit: what every paper set is made of. Paper with grain, card slabs with a cut edge, hand-cut outlines.
// No scene, no game: a set (set-*.js) and the stage (paper.js) both build with this.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';
export { THREE };
// A pixel whose light cannot be worked out (the paper's grain on a face seen exactly edge-on: divided by nought) came out as
// "not a number" or endlessly bright, and the lens pass's glow smeared that one pixel into a white block as big as her head.
// Such a pixel is a plain middle grey here, and nothing is brighter than the glow has use for
THREE.ShaderChunk.opaque_fragment += `
  {
    vec3 px = gl_FragColor.rgb;
    bool sound = px.r >= 0. && px.g >= 0. && px.b >= 0. && px.r < 1000. && px.g < 1000. && px.b < 1000.;
    gl_FragColor.rgb = sound ? min( px, vec3( 12. ) ) : vec3( .3 );
  }
`;

/* ---------------- small helpers ---------------- */
export function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
}
export const lerp = (a, b, t) => a + (b - a) * t;
/** a picture on a texture that is drawn only when it is first needed: when a frame first shows it (or its shadow), when
 *  code reads `t.image`, or when the stage gets round to it, a few per frame (LATER). Drawing every picture of all the
 *  islands before the title was most of the wait at the start (2026-12-02). `make()` gives the canvas */
export const LATER = [];
/** the pictures drawn that nobody has seen yet, in pixels: the stage stops drawing ahead when there are many (`drawAhead`) */
export const HELD = { px: 0 };
/** the pictures the graphics chip has: how many pixels, and which frame it is (the stage counts them, `frame`) */
export const SHOWN = { px: 0, frame: 0, all: new Set() };
/** Pictures of islands she has left would pile up until an iPhone's Safari closes the page. So when the chip holds more than
 *  `most` pixels, those longest out of sight go (never one seen in the last half minute); they are drawn again when she comes back */
export function letPicturesGo(most = 26e6) {
  if (SHOWN.px <= most) return;
  const old = [...SHOWN.all].filter(p => SHOWN.frame - p.seen > 900).sort((a, b) => a.seen - b.seen);
  for (const p of old) {
    if (SHOWN.px <= most) return;
    p.go();
  }
}
export function lazyTex(make) {
  const t = new THREE.CanvasTexture();
  let cv = null,
    gone = false,
    drawn = false,
    given = false,
    leaving = false,
    version = t.version,
    px = 0,
    size = 0;
  // (three asks for the version of every picture it draws with, each frame: so that says when this one was last seen)
  const mine = { seen: 0, px: 0, go: null };
  Object.defineProperty(t, 'version', {
    get: () => {
      mine.seen = SHOWN.frame;
      return version;
    },
    set: v => {
      version = v;
    },
    configurable: true
  });
  const offChip = () => {
    if (SHOWN.all.delete(mine)) SHOWN.px -= mine.px;
  };
  const held = n => {
    HELD.px += n - px;
    px = n;
  };
  Object.defineProperty(t.source, 'data', {
    get: () => {
      drawn = true;
      if (!cv) {
        cv = make();
        held(cv.width * cv.height);
        size = px;
      }
      return cv;
    },
    set: v => {
      cv = v;
      given = true;
      drawn = true;
    },
    configurable: true
  });
  // (the graphics chip has its own copy now. An iPhone's Safari closes a page that keeps both; whoever still asks for the
  // canvas, a tap that needs its outline, gets it drawn again)
  t.onUpdate = () => {
    cv = null;
    held(0);
    offChip();
    // (one that was painted on afterwards cannot be drawn again as it was: it stays)
    if (given || version > 1 || !size) return;
    mine.px = size;
    mine.seen = SHOWN.frame;
    SHOWN.px += size;
    SHOWN.all.add(mine);
  };
  /** draw it if it never was: what is made ahead asks this, never `t.image`, or a picture already shown is drawn again */
  t.ahead = () => {
    if (!drawn) t.image;
  };
  t.addEventListener('dispose', () => {
    if (!leaving) gone = true;
    cv = null;
    held(0);
    offChip();
  });
  // (one thrown away is not drawn ahead; drawn when it is asked for all the same)
  const job = () => gone || t.ahead();
  job.made = () => gone || drawn;
  LATER.push(job);
  mine.go = () => {
    leaving = true;
    t.dispose();
    leaving = false;
    drawn = false;
    LATER.push(job);
  };
  return t;
}
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------------- paper ---------------- */
/** a tileable sheet of paper: soft clouds of value noise plus little fibres, near white (materials tint it) */
export function paperCanvas(size, seed, fibres = 900, contrast = 1) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const R = rng(seed),
    img = g.createImageData(size, size),
    d = img.data;
  const octs = [
    [6, 0.34],
    [14, 0.26],
    [34, 0.2],
    [80, 0.12],
    [170, 0.08]
  ].map(([n, w]) => {
    const a = new Float32Array(n * n);
    for (let i = 0; i < a.length; i++) a[i] = R();
    return { n, w, a };
  });
  const sm = t => t * t * (3 - 2 * t);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      let v = 0;
      for (const o of octs) {
        const fx = (x / size) * o.n,
          fy = (y / size) * o.n,
          ix = Math.floor(fx),
          iy = Math.floor(fy),
          tx = sm(fx - ix),
          ty = sm(fy - iy);
        const i0 = ix % o.n,
          i1 = (ix + 1) % o.n,
          j0 = (iy % o.n) * o.n,
          j1 = ((iy + 1) % o.n) * o.n;
        v += o.w * lerp(lerp(o.a[j0 + i0], o.a[j0 + i1], tx), lerp(o.a[j1 + i0], o.a[j1 + i1], tx), ty);
      }
      const k = (y * size + x) * 4,
        val = 238 + (v - 0.5) * 46 * contrast;
      d[k] = val + 3;
      d[k + 1] = val + 1;
      d[k + 2] = val - 4;
      d[k + 3] = 255;
    }
  g.putImageData(img, 0, 0);
  for (let i = 0; i < fibres; i++) {
    const x = R() * size,
      y = R() * size,
      a = R() * Math.PI * 2,
      l = 3 + R() * 16;
    g.strokeStyle = R() < 0.6 ? `rgba(255,255,250,${0.35 * contrast})` : `rgba(110,90,70,${0.12 * contrast})`;
    g.lineWidth = 0.5 + R() * 0.7;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(
      x + Math.cos(a + 1) * l * 0.5,
      y + Math.sin(a + 1) * l * 0.5,
      x + Math.cos(a) * l,
      y + Math.sin(a) * l
    );
    g.stroke();
  }
  return c;
}
export const PAPER = paperCanvas(512, 7);
export function tex(cv, repeat = 1, color = true) {
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  t.anisotropy = 4;
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
export const paperMap = tex(PAPER, 0.28),
  paperBump = tex(PAPER, 0.28, false);
/** paper with a print on it: little strokes for grass, a stipple for sand (drawn grey, the material tints it) */
export function printed(kind, seed) {
  const c = paperCanvas(512, seed),
    g = c.getContext('2d'),
    R = rng(seed + 1);
  if (kind === 'grass')
    for (let i = 0; i < 520; i++) {
      const x = R() * 512,
        y = R() * 512,
        l = 5 + R() * 7,
        a = -Math.PI / 2 + (R() - 0.5) * 0.9;
      g.strokeStyle = R() < 0.7 ? 'rgba(80,90,60,.28)' : 'rgba(255,255,240,.5)';
      g.lineWidth = 1.6;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
      g.stroke();
    }
  else
    for (let i = 0; i < 1400; i++) {
      g.fillStyle = R() < 0.6 ? 'rgba(120,95,60,.22)' : 'rgba(255,255,245,.5)';
      g.beginPath();
      g.arc(R() * 512, R() * 512, 0.8 + R() * 1.4, 0, 7);
      g.fill();
    }
  return c;
}
export const grassCv = printed('grass', 41),
  sandCv = printed('sand', 42);
export const grassMap = tex(grassCv, 0.3),
  grassBump = tex(grassCv, 0.3, false),
  sandMap = tex(sandCv, 0.3),
  sandBump = tex(sandCv, 0.3, false);
/** matte paper in a colour; every material shares the same grain so the whole set looks made of one kind of stock */
export const papers = new Map();
export function paper(color, o = {}) {
  // one material per kind of paper, shared: pieces of the same paper can then be drawn in one go (see bake). Never change one after making it
  const key = [
    color,
    (o.map || paperMap).uuid,
    (o.bump || paperBump).uuid,
    o.bumpScale ?? 1.6,
    o.side ?? THREE.FrontSide,
    JSON.stringify(o.extra || 0)
  ].join('|');
  let m = papers.get(key);
  if (!m) {
    papers.set(key, (m = makePaper(color, o)));
    m.userData.kind = key.slice(key.indexOf('|') + 1);
  }
  return m;
}
/** the white sheet of a kind of paper (same grain, side and glow, any colour): pieces of one kind are glued into one mesh that
 *  carries each piece's colour in its corners, so a set costs one draw per kind of paper however many colours it uses */
const sheets = new Map();
export function sheetOf(m) {
  const kind = m.userData.kind;
  if (!kind) return null;
  let s = sheets.get(kind);
  if (!s) {
    s = m.clone();
    s.color.set('#ffffff');
    s.vertexColors = true;
    sheets.set(kind, s);
  }
  return s;
}
export function makePaper(color, o) {
  return new THREE.MeshStandardMaterial({
    color,
    map: o.map || paperMap,
    bumpMap: o.bump || paperBump,
    bumpScale: o.bumpScale ?? 1.6,
    roughness: 0.93,
    metalness: 0,
    side: o.side ?? THREE.FrontSide,
    ...(o.extra || {})
  });
}
/** the cut edge of corrugated card: two paper skins and the fluting between them */
export function cardEdgeCanvas() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = '#b58e62';
  g.fillRect(0, 0, 256, 64);
  g.fillStyle = '#cfae84';
  g.fillRect(0, 0, 256, 9);
  g.fillRect(0, 55, 256, 9);
  g.strokeStyle = '#8c6842';
  g.lineWidth = 2.2;
  for (let x = -8; x < 270; x += 9) {
    g.beginPath();
    g.moveTo(x, 10);
    g.bezierCurveTo(x + 6, 22, x + 6, 42, x, 54);
    g.stroke();
  }
  g.fillStyle = 'rgba(70,45,25,.35)';
  g.fillRect(0, 9, 256, 2);
  g.fillRect(0, 53, 256, 2);
  const p = paperCanvas(128, 3, 120, 0.6);
  g.globalCompositeOperation = 'multiply';
  g.drawImage(p, 0, 0, 256, 64);
  return c;
}
export const EDGE = cardEdgeCanvas();

/* ---------------- card slabs (ExtrudeGeometry with honest UVs) ---------------- */
/** u along the outline, v up the cut edge from 0 to 1, tops in world units */
export function uvGen(depth) {
  return {
    generateTopUV(g, v, a, b, c) {
      return [a, b, c].map(i => new THREE.Vector2(v[i * 3], v[i * 3 + 1]));
    },
    generateSideWallUV(g, v, a, b, c, d) {
      const P = i => [v[i * 3], v[i * 3 + 1], v[i * 3 + 2]],
        A = P(a),
        B = P(b),
        C = P(c),
        D = P(d);
      const ux = Math.abs(A[1] - B[1]) < Math.abs(A[0] - B[0]);
      const u = p => (ux ? p[0] : p[1]) * 0.7;
      return [
        new THREE.Vector2(u(A), A[2] / depth),
        new THREE.Vector2(u(B), B[2] / depth),
        new THREE.Vector2(u(C), C[2] / depth),
        new THREE.Vector2(u(D), D[2] / depth)
      ];
    }
  };
}
/** a flat piece of card cut to `pts` ([x, z] on the ground), lying with its top at y = top */
export function slab(pts, top, depth, topMat, edgeMat, holes = []) {
  const shape = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)));
  for (const h of holes) shape.holes.push(new THREE.Path(h.map(([x, z]) => new THREE.Vector2(x, -z))));
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: false,
    curveSegments: 4,
    UVGenerator: uvGen(depth)
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, top - depth, 0);
  const m = new THREE.Mesh(geo, [topMat, edgeMat]);
  m.castShadow = m.receiveShadow = true;
  m.userData.slab = top;
  return m;
}
/** an upright piece of card: outline in its own plane (x right, y up), `t` thick */
export function card(pts, t, mat, edgeMat = mat, holes = []) {
  const shape = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  for (const h of holes) shape.holes.push(new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y))));
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: t,
    bevelEnabled: false,
    curveSegments: 6,
    UVGenerator: uvGen(t)
  });
  geo.translate(0, 0, -t / 2);
  const m = new THREE.Mesh(geo, [mat, edgeMat]);
  m.castShadow = m.receiveShadow = true;
  return m;
}
export const edgeMat = (() => {
  const t = tex(EDGE, 1);
  t.repeat.set(1, 1);
  return new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 });
})();
export const whiteEdge = paper('#efe6d4');

/** a hand-cut blob: an ellipse with slow waves and a little scissor jitter */
export function blob(cx, cz, rx, rz, seed, n = 64, wob = 0.07) {
  const R = rng(seed),
    p1 = R() * 6,
    p2 = R() * 6,
    out = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2,
      r = 1 + wob * Math.sin(3 * a + p1) + wob * 0.6 * Math.sin(5 * a + p2) + (R() - 0.5) * 0.018;
    out.push([cx + Math.cos(a) * rx * r, cz + Math.sin(a) * rz * r]);
  }
  return out;
}
const inPolySlow = (p, x, z) => {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const zi = p[i][1],
      zj = p[j][1];
    if (zi > z !== zj > z) {
      const xi = p[i][0];
      if (x < ((p[j][0] - xi) * (z - zi)) / (zj - zi) + xi) c = !c;
    }
  }
  return c;
};
// (squared distances and one root at the end)
const edgeDistSlow = (p, x, z) => {
  let best = 1e18;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const a = p[j],
      b = p[i],
      ax = a[0],
      az = a[1],
      dx = b[0] - ax,
      dz = b[1] - az;
    // (a corner given twice made the old way of reckoning answer NaN for the whole outline, and the snow island's north-west
    // bank has one: its planting was laid out with that answer, so it stays)
    if (dx === 0 && dz === 0) return NaN;
    let t = ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz);
    t = t > 0 ? (t < 1 ? t : 1) : 0;
    const ex = ax + dx * t - x,
      ez = az + dz * t - z,
      d = ex * ex + ez * ez;
    if (d < best) best = d;
  }
  return Math.sqrt(best);
};
/* While the world is built the sets ask these two millions of times (is this tuft on the lawn, how far from its edge), and
   nearly half of the building went into it. So the ground is cut in squares of half a step, and for each square asked about
   it is kept, per outline, which of its sides can be the nearest to a point in there, and, where no side comes near, whether
   the square is inside. The answers are the same to the last digit. Only during the building (`quickOutlines`, paper.js):
   after it the squares are let go. An outline must not be changed once it has been asked about while the building goes on. */
const SQ = 0.5,
  WIDE_SQ = 4; // (first in wide squares: a small one then only looks at the sides its wide one kept)
let outlines = null;
export function quickOutlines(on) {
  outlines = on ? new Map() : null;
}
/** which sides of the outline (`all`: from x, from z, along x, along z, ...) can be nearest to a point in the square of `size` round (mx, mz), out of those in
 *  `some` (none given: all). By their places in `all`: their numbers themselves were four times as much, for thousands of squares */
const away = [],
  kept = [];
function nearSides(all, some, mx, mz, size, p) {
  const reach = size * Math.SQRT1_2 + 1e-6, // (from its middle to its corner)
    many = some ? some.length : all.length / 4;
  let best = Infinity;
  for (let n = 0; n < many; n++) {
    const i = some ? some[n] : n * 4,
      ax = all[i] - mx,
      az = all[i + 1] - mz,
      dx = all[i + 2],
      dz = all[i + 3],
      l = dx * dx + dz * dz;
    let t = l ? -(ax * dx + az * dz) / l : 0;
    t = t > 0 ? (t < 1 ? t : 1) : 0;
    const ex = ax + dx * t,
      ez = az + dz * t,
      d = ex * ex + ez * ez;
    away[n] = d;
    if (d < best) best = d;
  }
  best = Math.sqrt(best);
  const most = (best + 2 * reach) ** 2;
  let k = 0;
  for (let n = 0; n < many; n++) if (away[n] <= most) kept[k++] = some ? some[n] : n * 4;
  return { all, sides: kept.slice(0, k), inside: best > reach ? inPolySlow(p, mx, mz) : null, small: null };
}
function squareOf(p, x, z) {
  let o = outlines.get(p);
  if (!o) {
    o = { n: p.length, asked: 0, twice: false, all: null, squares: new Map() };
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][0] === p[j][0] && p[i][1] === p[j][1]) o.twice = true;
    outlines.set(p, o);
  }
  // (asked now and then only: not worth the squares. And never where an outline has a corner twice: edgeDistSlow)
  if (o.twice || o.n !== p.length || ++o.asked < 60) return null;
  const i = Math.floor(x / WIDE_SQ),
    k = Math.floor(z / WIDE_SQ);
  if (!(i > -8000 && i < 8000 && k > -8000 && k < 8000)) return null;
  const key = (i + 8000) * 16384 + k + 8000;
  let q = o.squares.get(key);
  if (!q) {
    o.all ||= p.flatMap(([bx, bz], n) => {
      const [ax, az] = p[n ? n - 1 : p.length - 1];
      return [ax, az, bx - ax, bz - az];
    });
    q = nearSides(o.all, null, (i + 0.5) * WIDE_SQ, (k + 0.5) * WIDE_SQ, WIDE_SQ, p);
    o.squares.set(key, q);
  }
  // (nowhere near a side, and few of them: good enough as it is)
  if (q.inside !== null && q.sides.length < 10) return q;
  const a = Math.floor((x - i * WIDE_SQ) / SQ),
    b = Math.floor((z - k * WIDE_SQ) / SQ),
    n = a * 16 + b;
  q.small ||= [];
  return (q.small[n] ||= nearSides(o.all, q.sides, i * WIDE_SQ + (a + 0.5) * SQ, k * WIDE_SQ + (b + 0.5) * SQ, SQ, p));
}
export function inPoly(p, x, z) {
  const q = outlines && squareOf(p, x, z);
  return q && q.inside !== null ? q.inside : inPolySlow(p, x, z);
}
export function edgeDist(p, x, z) {
  const q = outlines && squareOf(p, x, z);
  if (!q) return edgeDistSlow(p, x, z);
  const { all, sides } = q;
  let best = 1e18;
  for (let n = 0; n < sides.length; n++) {
    const i = sides[n],
      ax = all[i],
      az = all[i + 1],
      dx = all[i + 2],
      dz = all[i + 3];
    let t = ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz);
    t = t > 0 ? (t < 1 ? t : 1) : 0;
    const ex = ax + dx * t - x,
      ez = az + dz * t - z,
      d = ex * ex + ez * ez;
    if (d < best) best = d;
  }
  return Math.sqrt(best);
}

/* ---------------- outlines used again and again ---------------- */
export function wavyTop(w, h, seed, amp, waves) {
  const R = rng(seed),
    p = R() * 6,
    pts = [[-w / 2, 0]];
  for (let i = 0; i <= 40; i++) {
    const x = -w / 2 + (w * i) / 40;
    pts.push([
      x,
      h + Math.sin((x / w) * Math.PI * waves + p) * amp + Math.sin(x * 1.7 + p * 2) * amp * 0.3 + (R() - 0.5) * 0.04
    ]);
  }
  pts.push([w / 2, 0]);
  return pts;
}
export function cloudPts(w, seed) {
  const R = rng(seed),
    pts = [],
    bumps = 4 + Math.floor(R() * 2);
  pts.push([-w / 2, 0]);
  for (let b = 0; b < bumps; b++) {
    const x0 = -w / 2 + (w * b) / bumps,
      x1 = -w / 2 + (w * (b + 1)) / bumps,
      r = (x1 - x0) / 2,
      cx = (x0 + x1) / 2,
      hb = r * (1.1 + R() * 0.7);
    for (let i = 0; i <= 8; i++) {
      const a = Math.PI - (Math.PI * i) / 8;
      pts.push([cx + Math.cos(a) * r, Math.sin(a) * hb]);
    }
  }
  pts.push([w / 2, 0]);
  return pts;
}
export function sunPts(r, rays) {
  const p = [];
  for (let i = 0; i < rays * 2; i++) {
    const a = (i / (rays * 2)) * Math.PI * 2,
      rr = i % 2 ? r * 0.78 : r;
    p.push([Math.cos(a) * rr, Math.sin(a) * rr]);
  }
  return p;
}
export function circlePts(r, seed, n = 40) {
  const R = rng(seed),
    p = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2,
      rr = r * (1 + (R() - 0.5) * 0.025);
    p.push([Math.cos(a) * rr, Math.sin(a) * rr]);
  }
  return p;
}
/** a path cut by hand: a ribbon of card along a line of points ([x, z]), about `w` wide, bending smoothly through them,
 *  its edges a little uneven as scissors leave them. Gives the outline (for slab) */
export function ribbon(line, w, seed, wob = 0.09) {
  const R = rng(seed),
    ph = R() * 6,
    mid = [],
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
  const left = [],
    right = [];
  // (w: how wide it is, or how wide at each point: a function of x, z)
  const wide = typeof w === 'function' ? w : () => w;
  mid.forEach(([x, z], i) => {
    const [px, pz] = mid[Math.max(0, i - 1)],
      [qx, qz] = mid[Math.min(mid.length - 1, i + 1)],
      l = Math.hypot(qx - px, qz - pz) || 1,
      nx = -(qz - pz) / l,
      nz = (qx - px) / l;
    const end = Math.min(1, 0.55 + Math.min(i, mid.length - 1 - i) * 0.15); // the ends are cut round
    const hl = (wide(x, z) / 2) * end * (1 + wob * Math.sin(i * 0.7 + ph) + (R() - 0.5) * 0.05),
      hr = (wide(x, z) / 2) * end * (1 + wob * Math.sin(i * 0.5 + ph * 2) + (R() - 0.5) * 0.05);
    left.push([x + nx * hl, z + nz * hl]);
    right.push([x - nx * hr, z - nz * hr]);
  });
  return [...left, ...right.reverse()];
}
export const WATER_Y = -0.62; // where things float
// the sea is drawn after everything else that is not see-through: so a boat can keep the waves out (the lid in boat.js)
export const SEA_ORDER = 2;
/** folded card from a few-sided cylinder or cone (6 sides: a hexagonal pillar, 4: a square pyramid): every side a flat sheet
 *  with a crisp fold, not shaded round as a smooth cylinder is */
export function facet(geo) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  g.computeVertexNormals();
  if (g !== geo) geo.dispose();
  return g;
}

/* (?marks, for tests/t-paper-solid.mjs: every piece remembers which line of which file put it there, so the check can say
   whose it is) */
if (/[?&]marks\b/.test(location.search)) {
  const add = THREE.Object3D.prototype.add;
  THREE.Object3D.prototype.add = function (...list) {
    const at = (new Error().stack || '').split('\n').slice(2, 9).map(l => (l.match(/([\w-]+\.js):(\d+)/) || []).slice(1).join(':'));
    for (const o of list) if (o && o.userData && !o.userData.madeAt) o.userData.madeAt = at.filter(l => l && !/^(kit|three)/.test(l)).slice(0, 4);
    return add.apply(this, list);
  };
}
