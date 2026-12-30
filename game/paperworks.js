// The paper works on the candy island (docs/islands/regenboog-party-plan.md, "The paper works"): the painting corner, its sheet coming
// off a big roll. She, her baby and her sister step in the paint and walk: everybody leaves their own prints, a shoe or a hoof, and
// colours mix where they cross.
//   a finger on the roll   the painted sheet folds itself round whoever and whatever is on it, printed as they made it, with a
//                          bow, and a clean sheet comes off the roll. The big lollipop always stands there
//   somebody wrapped up    walks on in it, the feet sticking out. A tap: it bursts open. By itself after a while
//   the first good sheet   also makes a piece of wrapping paper for the party table (gear.paper: its prints), which the bear
//                          wraps the star in (partytable.js, foldcake.js)
import { THREE, PAPER, paper, whiteEdge, slab, circlePts } from './kit.js';
import { E, P, piece, cutout } from './cut.js';
import { partCard } from './cardfield.js';
import { LOLLY } from './sweetcards.js';

/* ---- colours of paint mixed, as on a palette: two of the three make orange, green or purple. No other two mix (null): green
   walking over yellow stays green, and nothing turns to mud */
const PAINTS = { '#e98f8f': 'r', '#8fc3e0': 'b', '#f2d86b': 'y' };
const MIXED = { ry: '#f2a35e', by: '#8fcf7a', br: '#a98bd8' };
function mixPaint(a, b) {
  if (a === b) return a;
  const k = [PAINTS[a], PAINTS[b]].sort().join('');
  return MIXED[k] || null;
}

/* ---- a sheet's prints: [u, v, a, kind, colour], u and v 0 .. 1 over the sheet, a: which way it goes (0: to the right), kind: 0 a
   shoe, 1 a hoof, 2 a star, 3 a heart, 4 a pinch of glitter ---- */
const LONG = 3.3, // the sheet
  DEEP = 2.2,
  WHITE = '#fbf8f0';
const shoe = (g, r) => {
  g.ellipse(r * 0.35, 0, r * 0.72, r * 0.46, 0, 0, 7);
  g.moveTo(-r * 0.46, 0);
  g.ellipse(-r * 0.8, 0, r * 0.33, r * 0.36, 0, 0, 7);
};
const hoof = (g, r) => {
  g.moveTo(r * 0.2, 0);
  g.bezierCurveTo(r, -r * 0.2, r * 0.8, -r, -r * 0.1, -r * 0.8);
  g.bezierCurveTo(-r, -r * 0.6, -r, r * 0.6, -r * 0.1, r * 0.8);
  g.bezierCurveTo(r * 0.8, r, r, r * 0.2, r * 0.2, 0);
};
/** a star: what the horse on its pole stamps in the fair's workshop (kind 2, fair-workshop.js) */
const stamp = (g, r) => {
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5,
      q = r * (i % 2 ? 0.6 : 1.3);
    g.lineTo(Math.cos(a) * q, Math.sin(a) * q);
  }
  g.closePath();
};
/** and what it stamps fresh out of the paint: a heart (kind 3), its point down */
export const heart = (g, r) => {
  g.moveTo(0, r * 1.1);
  g.bezierCurveTo(-r * 1.9, -r * 0.1, -r * 1.05, -r * 1.35, 0, -r * 0.45);
  g.bezierCurveTo(r * 1.05, -r * 1.35, r * 1.9, -r * 0.1, 0, r * 1.1);
};
/** a pinch of glitter (kind 4): little sparks [x, y, how large], about a star's width round */
export const SPARKS = Array.from({ length: 15 }, (_, i) => {
  const a = i * 2.4,
    d = 1.75 * Math.sqrt((i + 0.4) / 15);
  return [Math.cos(a) * d, Math.sin(a) * d, i % 3 ? 0.27 : 0.5];
});
const glitter = (g, r) => {
  for (const [x, y, q] of SPARKS)
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4,
        l = q * r * (i % 2 ? 0.4 : 1),
        px = x * r + Math.cos(a) * l,
        py = y * r + Math.sin(a) * l;
      if (i) g.lineTo(px, py);
      else g.moveTo(px, py);
    }
};
/** the shapes the pogo stick can have under its foot, as points, `r` from the middle (y down): 2 a star, 3 a heart, 5 a flower, 6 a moon, 7 a fish */
export const stampPts = (kind, r) => {
  const round = (n, f) => Array.from({ length: n }, (_, i) => f((i / n) * Math.PI * 2));
  if (kind === 2) return Array.from({ length: 10 }, (_, i) => [Math.sin((i * Math.PI) / 5) * r * (i % 2 ? 0.52 : 1.05), -Math.cos((i * Math.PI) / 5) * r * (i % 2 ? 0.52 : 1.05)]);
  if (kind === 3) return round(28, a => [(r * 16 * Math.sin(a) ** 3) / 16, (-r * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))) / 16]);
  if (kind === 5) return round(50, a => [Math.cos(a - 0.314) * r * (0.78 + 0.3 * Math.abs(Math.cos(a * 2.5)) - 0.06), Math.sin(a - 0.314) * r * (0.72 + 0.3 * Math.abs(Math.cos(a * 2.5)))]);
  if (kind === 6) {
    // (its back, and home again along the bite out of it)
    const back = Array.from({ length: 19 }, (_, i) => 0.95 + (i / 18) * (Math.PI * 2 - 1.9)).map(a => [Math.cos(a) * r, Math.sin(a) * r]),
      bite = Array.from({ length: 13 }, (_, i) => Math.PI * 2 - 1.36 - (i / 12) * (Math.PI * 2 - 2.72)).map(a => [Math.cos(a) * r * 0.83 + r * 0.41, Math.sin(a) * r * 0.83]);
    return [...back, ...bite.slice(1, -1)].map(([x, y]) => [x + r * 0.2, y]);
  }
  return [[-1.1, 0], [-0.85, 0.34], [-0.45, 0.56], [0, 0.6], [0.4, 0.4], [0.68, 0.14], [1.1, 0.56], [1, 0], [1.1, -0.56], [0.68, -0.14], [0.4, -0.4], [0, -0.6], [-0.45, -0.56], [-0.85, -0.34]].map(([x, y]) => [x * r, y * r]);
};
const shape = kind => (g, r) => {
  stampPts(kind, r * 1.25).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
};
/** one print's outline, `r`: how large; at (0, 0), the way it goes to the right */
export const printPath = (g, kind, r) => [shoe, hoof, stamp, heart, glitter, shape(5), shape(6), shape(7)][kind](g, kind ? r * 0.75 : r);
/** a sheet that nobody has made: what the bear thinks of */
export const SAMPLE = [
  [0.16, 0.24, 0.5, 0, '#8fc3e0'],
  [0.34, 0.5, 0.6, 0, '#8fc3e0'],
  [0.5, 0.26, 0.4, 0, '#8fc3e0'],
  [0.7, 0.52, 0.5, 0, '#a98bd8'],
  [0.86, 0.26, 0.4, 0, '#8fc3e0'],
  [0.18, 0.78, -0.4, 1, '#e98f8f'],
  [0.5, 0.78, -0.4, 1, '#e98f8f'],
  [0.84, 0.76, -0.4, 1, '#e98f8f']
];
/** the prints laid over a box, `s`: how long the whole sheet is there */
export function drawPrints(g, list, x, y, w, h, s) {
  const t = (s * DEEP) / LONG,
    r = s * 0.05;
  for (let ty = 0; ty < h; ty += t)
    for (let tx = 0; tx < w; tx += s)
      for (const [u, v, a, kind, col] of list) {
        const px = tx + u * s,
          py = ty + v * t;
        if (px > w + r || py > h + r) continue;
        g.save();
        g.translate(x + px, y + py);
        g.rotate(a);
        g.fillStyle = col;
        g.beginPath();
        printPath(g, kind, r);
        g.fill();
        g.restore();
      }
}

/** her prints close together on something small, a dress: each kind she made in its own colour and slant, by turns (`list`: a sheet's prints) */
export function closePrints(g, list, x, y, w, h) {
  const big = list.filter(p => p[3] !== 4),
    from = big.length ? big : SAMPLE;
  let n = 0;
  for (let row = 0; row * 16 < h; row++)
    for (let i = 0; i * 19 < w; i++) {
      const [, , a, kind, col] = from[n++ % from.length];
      g.save();
      g.translate(x + i * 19 + (row % 2) * 9.5, y + row * 16);
      g.rotate(a);
      g.fillStyle = col;
      g.beginPath();
      printPath(g, kind, 7.4);
      g.fill();
      g.restore();
    }
}

/* ---- wrapped up: a drawing made over the outline of whatever is in it ---- */
const canvas = (w, h) => {
  const c = document.createElement('canvas');
  c.width = Math.ceil(w);
  c.height = Math.ceil(h);
  return c;
};
/** how far down a drawing begins at column x: a bow sits on her hair or on the baby's back, never over it */
const topOf = (img, x) => {
  const d = img.getContext('2d').getImageData(Math.round(x), 0, 1, img.height).data;
  for (let i = 0; i < img.height; i++) if (d[i * 4 + 3] > 128) return i;
  return 0;
};
/** `img`: the figure's own drawing. cut: how far down the paper comes (0 .. 1); neck: the bow sits there, not on top */
function wrapped(img, list, { cut = 0.86, neck = false }) {
  const W = img.width,
    H = img.height,
    pad = H * 0.09,
    grow = (r, col) => {
      const c = canvas(W + 2 * pad, H + 2 * pad),
        g = c.getContext('2d');
      g.save();
      g.beginPath();
      g.rect(0, 0, c.width, pad + H * cut);
      g.clip();
      for (let i = 0; i < 28; i++) {
        const a = (i / 28) * Math.PI * 2;
        for (const q of [1, 0.55]) g.drawImage(img, pad + Math.cos(a) * r * q, pad + Math.sin(a) * r * q);
      }
      g.restore();
      g.globalCompositeOperation = 'source-in';
      g.fillStyle = col;
      g.fillRect(0, 0, c.width, c.height);
      g.globalCompositeOperation = 'source-over';
      return c;
    },
    out = grow(H * 0.075, '#e2d3b8'),
    sheet = grow(H * 0.062, WHITE),
    s = sheet.getContext('2d'),
    g = out.getContext('2d');
  s.globalCompositeOperation = 'source-atop';
  drawPrints(s, list, 0, 0, sheet.width, sheet.height, H * 1.25);
  // (folds, running to the bow)
  const bx = pad + W / 2,
    by = pad + (neck ? H * (cut - 0.02) : topOf(img, W / 2) - H * 0.03);
  s.strokeStyle = 'rgba(120,95,70,.2)';
  s.lineWidth = H * 0.008;
  for (const a of neck ? [-2.2, -1.8, -1.35, -0.95] : [0.75, 1.25, 1.9, 2.4]) {
    s.beginPath();
    s.moveTo(bx, by);
    s.lineTo(bx + Math.cos(a) * H * 0.3, by + Math.sin(a) * H * 0.3);
    s.stroke();
  }
  g.drawImage(sheet, 0, 0);
  g.save();
  g.translate(bx, by);
  g.scale(H / (neck ? 230 : 165), H / (neck ? 230 : 165));
  g.colour = true;
  if (neck)
    piece(
      g,
      WHITE,
      P([
        [-9, 0],
        [9, 0],
        [24, 26],
        [11, 22],
        [0, 30],
        [-11, 22],
        [-24, 26]
      ]),
      0.5
    );
  for (const k of [-1, 1]) piece(g, '#58b7a6', E(k * 15, 0, 15, 9, k * -0.35), 0.5);
  piece(g, '#3f9c8c', E(0, 1, 6, 6), 0.3);
  g.restore();
  return { c: out, pad: pad / H };
}

/** `at`: the palette's middle; `puddles`: [{ x, z, r, col }], `water`: { x, z, r }, `table`: [x, y, z] where a sheet lies ready
 *  on the party table: all in the set's measure, on ground of height y */
export function paperWorks(S, at, y, puddles, water, table) {
  const { girl, sfx, root, gear } = S,
    [ox, oz] = S.at([0, 0]),
    X0 = at[0] - 1.6,
    X1 = X0 + LONG,
    Z0 = at[1] - DEEP / 2,
    Z1 = Z0 + DEEP,
    R = 0.36;

  /* ---- the paint and the water ---- */
  const pool = (p, col) => {
    const m = slab(
      circlePts(p.r, Math.round(p.x * 7 + p.z * 13) + 50, 22).map(([a, b]) => [a * 1.25, b]),
      y + 0.02,
      0.02,
      paper(col),
      whiteEdge
    );
    m.position.set(p.x, 0, p.z);
    root.add(m);
    [p.wx, p.wz] = S.at([p.x, p.z]);
  };
  for (const p of puddles) pool(p, p.col);
  pool(water, '#bfe3ea');
  for (const [r, dx] of [
    [0.2, -0.08],
    [0.1, 0.12]
  ]) {
    const ring = new THREE.Mesh(new THREE.RingGeometry(r * 0.88, r, 24), paper('#f6fbfb'));
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(water.x + dx, y + 0.045, water.z);
    ring.scale.x = 1.25;
    root.add(ring);
  }

  /* ---- the roll, and the sheet that comes off it ---- */
  const sheet = new THREE.Group();
  sheet.userData.live = sheet.userData.walkIn = true;
  sheet.position.set(X1 + 0.12, 0, 0);
  sheet.add(
    slab(
      [
        [-LONG - 0.12, Z0],
        [0, Z0 + 0.03],
        [0, Z1 - 0.03],
        [-LONG - 0.09, Z1 - 0.04]
      ],
      y + 0.012,
      0.012,
      paper(WHITE),
      whiteEdge
    )
  );
  root.add(sheet);
  const roll = new THREE.Group();
  roll.userData.live = true;
  roll.position.set(X1 + 0.12, y + R, at[1]);
  {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(R, R, DEEP - 0.04, 40, 1, true), paper('#f4ecdc'));
    body.rotation.x = Math.PI / 2;
    body.castShadow = true;
    const c = canvas(256, 256),
      g = c.getContext('2d');
    g.fillStyle = WHITE;
    g.beginPath();
    g.arc(128, 128, 127, 0, 7);
    g.fill();
    g.strokeStyle = '#dcc7a2';
    g.lineWidth = 5;
    g.beginPath();
    for (let a = 0; a < 6.5 * Math.PI * 2; a += 0.08) g.lineTo(128 + Math.cos(a) * (36 + a * 2.15), 128 + Math.sin(a) * (36 + a * 2.15));
    g.stroke();
    g.fillStyle = '#d9a05c';
    g.beginPath();
    g.arc(128, 128, 35, 0, 7);
    g.fill();
    g.fillStyle = '#8a5a3c';
    g.beginPath();
    g.arc(128, 128, 20, 0, 7);
    g.fill();
    const map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace;
    const end = new THREE.MeshStandardMaterial({ map, roughness: 0.9 });
    roll.add(body);
    for (const s of [-1, 1]) {
      const d = new THREE.Mesh(new THREE.CircleGeometry(R, 40), end);
      d.position.z = (s * (DEEP - 0.04)) / 2;
      if (s < 0) d.rotation.y = Math.PI;
      roll.add(d);
    }
  }
  root.add(roll);
  S.wall(X1 + 0.12, at[1], R, DEEP / 2);
  S.tap(roll, () => pull(), 'papierrol');

  /* ---- the big lollipop that stands on it ---- */
  const lolly = partCard({ w: LOLLY.w, h: LOLLY.h, draw: g => LOLLY.draw(g, 0) }, 1.9, 2.4),
    LX = X1 - 0.75,
    LZ = Z0 + 0.6;
  lolly.position.set(LX, y + 0.012, LZ);
  root.add(lolly);
  S.solid({ x: LX, z: LZ, r: 0.12 });

  /* ---- the prints ---- */
  const N = 500,
    flat = draw => {
      const s = new THREE.Shape(),
        out = [];
      if (draw === hoof) {
        const r = 0.11;
        s.moveTo(r * 0.2, 0);
        s.bezierCurveTo(r, -r * 0.2, r * 0.8, -r, -r * 0.1, -r * 0.8);
        s.bezierCurveTo(-r, -r * 0.6, -r, r * 0.6, -r * 0.1, r * 0.8);
        s.bezierCurveTo(r * 0.8, r, r, r * 0.2, r * 0.2, 0);
        out.push(s);
      } else {
        const r = 0.16,
          heel = new THREE.Shape();
        s.absellipse(r * 0.35, 0, r * 0.72, r * 0.46, 0, Math.PI * 2);
        heel.absellipse(-r * 0.8, 0, r * 0.33, r * 0.36, 0, Math.PI * 2);
        out.push(s, heel);
      }
      const geo = new THREE.ShapeGeometry(out, 8);
      geo.rotateX(-Math.PI / 2);
      const m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.9 }), N);
      m.userData.live = m.userData.walkIn = true;
      m.frustumCulled = false;
      m.count = 0;
      m.receiveShadow = true;
      root.add(m);
      return { m, n: 0 };
    },
    kinds = [flat(shoe), flat(hoof)],
    M = new THREE.Matrix4(),
    Q = new THREE.Quaternion(),
    UP = new THREE.Vector3(0, 1, 0),
    ONE = new THREE.Vector3(1, 1, 1),
    NONE = new THREE.Matrix4().makeScale(0, 0, 0),
    COL = new THREE.Color();
  let laid = [], // { x, z (the set's measure), a, kind, i, col }
    made = 0,
    mixes = 0,
    dips = 0,
    washes = 0;
  const STEPS = 140;
  const zus = () => {
    const z = S.zus?.();
    return z && z.out ? z : null;
  };
  const uni = () => (S.uni && !S.uni.away && !S.riding?.() ? S.uni : null);
  const walkers = [
    { f: () => girl, kind: 0, gap: 0.38, wide: 0.1, own: true },
    { f: uni, kind: 1, gap: 0.3, wide: 0.12, near: 0.55 },
    { f: zus, kind: 0, gap: 0.38, wide: 0.1, near: 0.55 }
  ].map(w => ({ ...w, wet: null, gone: 0, side: 1, x: null, z: 0, in: null, was: false }));
  // (near: who comes along behind her goes its own way, so close by is in it too)
  const inside = (p, f, near = 0) => Math.hypot((f.x - p.wx) / 1.25, f.z - p.wz) < p.r * 0.85 + near;
  const tint = (w, f, col) => {
    const m = w.wet && mixPaint(w.wet.col, col);
    if (!m || m === w.wet.col) return;
    mixes++;
    w.wet = { col: m, n: STEPS };
    if (!w.own) return;
    sfx.chime();
    S.confetti(f.x, y + 0.2, f.z, [m, '#fbf7ee'], 8, S.starGeo, 1.6);
  };
  const put = (w, x, z, a) => {
    const k = kinds[w.kind],
      i = k.n % N;
    k.n++;
    made++;
    laid = laid.filter(q => !(q.kind === w.kind && q.i === i));
    const lx = x - ox,
      lz = z - oz;
    laid.push({ x: lx, z: lz, a, kind: w.kind, i, col: w.wet.col });
    Q.setFromAxisAngle(UP, -a);
    M.compose(new THREE.Vector3(lx, (S.heightAt(x, z) ?? y) + 0.026 + (made % 9) * 0.0007, lz), Q, ONE);
    k.m.setMatrixAt(i, M);
    k.m.setColorAt(i, COL.set(w.wet.col));
    k.m.count = Math.min(N, k.n);
    k.m.instanceMatrix.needsUpdate = true;
    k.m.instanceColor.needsUpdate = true;
  };
  const walk = w => {
    const f = w.f();
    if (!f) return (w.x = null);
    const now = puddles.find(p => inside(p, f, w.near)) || null,
      high = (f.lift || 0) > 0.05 || (f.airUp || 0) > 0.05;
    if (now && now !== w.in && !high) {
      if (w.own) {
        dips++;
        sfx.splash();
      }
      else f.hopV = 1.8;
      S.confetti(f.x, y + 0.15, f.z, [now.col, '#fbf7ee'], w.own ? 9 : 5, undefined, 1.8);
      if (w.wet && w.wet.col !== now.col && mixPaint(w.wet.col, now.col)) tint(w, f, now.col);
      else w.wet = { col: now.col, n: STEPS };
    }
    w.in = now;
    const wash = inside(water, f);
    if (wash && !w.was) {
      if (w.own) sfx.splash();
      S.confetti(f.x, y + 0.2, f.z, ['#bfe3ea', '#f6fbfb', '#8fc3cc'], 12, undefined, 2.2);
      if (w.wet) {
        washes++;
        w.wet = null;
        f.hopV = 1.8;
      }
    } // (clean feet again)
    w.was = wash;
    const dx = f.x - w.x,
      dz = f.z - w.z,
      d = w.x === null ? 9 : Math.hypot(dx, dz);
    w.x = f.x;
    w.z = f.z;
    // (a door or a ride moved her: no prints across the gap)
    if (d > 1.5) return (w.gone = 0);
    w.gone += d;
    if (!w.wet || now || high || w.gone < w.gap || !d) return;
    w.gone = 0;
    w.side = -w.side;
    const a = Math.atan2(dz, dx),
      px = f.x - Math.sin(a) * w.wide * w.side,
      pz = f.z + Math.cos(a) * w.wide * w.side,
      under = laid.find(
        q =>
          Math.abs(q.x + ox - px) < 0.16 &&
          Math.abs(q.z + oz - pz) < 0.16 &&
          q.col !== w.wet.col &&
          mixPaint(q.col, w.wet.col)
      );
    // (a foot on a print of another colour: the two mix, on the foot and in this print)
    if (under) tint(w, f, under.col);
    put(w, px, pz, a);
    if (--w.wet.n <= 0) w.wet = null;
  };

  /* ---- wrapped up ---- */
  const parcels = new Map(); // a mesh -> what lies over it
  const cover = (mesh, W, H, f) => {
    let p = parcels.get(mesh);
    if (!p) {
      const mat = new THREE.MeshStandardMaterial({ alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9 }),
        m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
      m.userData.live = m.userData.walkIn = true;
      m.visible = false;
      mesh.add(m);
      p = { m, f, t: 0 };
      parcels.set(mesh, p);
      S.tap(m, () => burst(p));
    }
    p.W = W;
    p.H = H;
    return p;
  };
  const wrap = (mesh, W, H, img, list, o, f, secs) => {
    const p = cover(mesh, W, H, f),
      { c, pad } = wrapped(img, list, o),
      k = 1 + 2 * pad;
    p.m.material.map?.dispose();
    const map = (p.m.material.map = new THREE.CanvasTexture(c));
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    p.m.material.needsUpdate = true;
    p.m.scale.set(W + 2 * pad * H, H * k, 1);
    p.m.position.set(0, H / 2, 0.03);
    p.m.visible = true;
    p.t = secs;
    p.kid = f?.kid;
    p.cols = [...new Set(list.map(q => q[4])), WHITE];
    if (f) f.hopV = 1.8;
  };
  const V = new THREE.Vector3();
  function burst(p, quiet) {
    if (!p.m.visible) return;
    p.m.visible = false;
    if (quiet) return;
    p.m.getWorldPosition(V);
    S.confetti(V.x, V.y, V.z, p.cols, 26, undefined, 2.4);
    sfx.pop ? sfx.pop() : sfx.hop();
    if (p.f) p.f.hopV = 2.4;
  }

  /* ---- a finger on the roll ---- */
  const folding = new THREE.Mesh(
    new THREE.PlaneGeometry(LONG, DEEP),
    new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.9 })
  );
  folding.geometry.rotateX(-Math.PI / 2);
  folding.userData.live = folding.userData.walkIn = true;
  folding.visible = false;
  root.add(folding);
  let act = null, // { t, list, done }
    pulls = 0;
  const onSheet = (x, z) => x > X0 - 0.05 && x < X1 && z > Z0 && z < Z1;
  function pull() {
    if (act || S.playing()) return;
    pulls++;
    const here = laid.filter(q => onSheet(q.x, q.z)),
      list = here.slice(-60).map(q => [(q.x - X0) / LONG, (q.z - Z0) / DEEP, q.a, q.kind, q.col].map(v => (typeof v === 'number' ? +v.toFixed(3) : v)));
    for (const q of here) {
      kinds[q.kind].m.setMatrixAt(q.i, NONE);
      kinds[q.kind].m.instanceMatrix.needsUpdate = true;
    }
    laid = laid.filter(q => !here.includes(q));
    const c = canvas(660, 440),
      g = c.getContext('2d');
    g.fillStyle = WHITE;
    g.fillRect(0, 0, 660, 440);
    drawPrints(g, list, 0, 0, 660, 440, 660);
    folding.material.map?.dispose();
    folding.material.map = new THREE.CanvasTexture(c);
    folding.material.map.colorSpace = THREE.SRGBColorSpace;
    folding.material.needsUpdate = true;
    folding.visible = true;
    sheet.scale.x = 0.001;
    act = { t: 0, list, done: false };
    sfx.page();
  }
  const fold = dt => {
    act.t += dt;
    const k = Math.min(1, act.t / 0.6),
      e = k * k * (3 - 2 * k),
      out = Math.max(0, Math.min(1, (act.t - 0.5) / 0.9)),
      o = 1 - (1 - out) * (1 - out);
    // (the painted one lifts off the ground and closes round what stands on it)
    folding.position.set(X0 + LONG / 2 + (LX - X0 - LONG / 2) * e, y + 0.02 + 0.9 * e, at[1] + (LZ - at[1]) * e);
    folding.scale.setScalar(1 - 0.88 * e);
    folding.rotation.set(0.7 * e, 0.8 * e, 0);
    folding.visible = k < 1;
    // (and a clean one comes off the roll)
    sheet.scale.x = Math.max(0.001, o);
    if (out > 0 && out < 1) roll.rotation.z += dt * 7;
    if (k === 1 && !act.done) {
      act.done = true;
      const list = act.list;
      wrap(lolly, 1.9 * (LOLLY.w / LOLLY.h), 1.9, lolly.material.map.image, list, { cut: 0.45, neck: true }, null, 40);
      for (const f of [girl, uni(), zus()])
        if (f && onSheet(f.x - ox, f.z - oz) && !((f.lift || 0) > 0.3))
          wrap(f.mesh, f.W, f.H, f.mat.map.image, list, {}, f, f === girl ? 9 : 25);
      const [wx, wz] = S.at([LX, LZ]);
      S.confetti(wx, y + 1.3, wz, [WHITE, ...list.map(q => q[4])].slice(0, 6), 18, undefined, 2);
      sfx.chime();
      if (list.length >= 4 && !way && !gear.wrapped && !gear.babyFell && !gear.sawMama) send(list);
    }
    if (act.t > 1.5) {
      sheet.scale.x = 1;
      act = null;
    }
  };

  /* ---- a piece of it for the party table ---- */
  let way = null;
  S.shared.paperComing = false;
  function send(list) {
    gear.paper = list;
    S.shared.paperComing = true;
    const m = partCard(paperCard(() => list), 0.42, 2);
    m.userData.walkIn = true;
    root.add(m);
    way = { m, t: -0.9 };
    m.visible = false;
    S.save();
  }
  const fly = dt => {
    way.t += dt;
    if (way.t < 0) return;
    const k = Math.min(1, way.t / 2.6),
      e = k * k * (3 - 2 * k);
    way.m.visible = true;
    way.m.position.set(LX + (table[0] - LX) * e, y + 1 + (table[1] - y - 1) * e + Math.sin(k * Math.PI) * 2.2, LZ + 0.3 + (table[2] - LZ - 0.3) * e);
    way.m.rotation.z = Math.sin(way.t * 6) * 0.2 * (1 - k);
    if (k < 1) return;
    root.remove(way.m);
    way.m.geometry.dispose();
    way.m.material.map?.dispose();
    way = null;
    S.shared.paperComing = false;
    sfx.page();
  };

  return {
    pull,
    state: () => ({
      wet: walkers[0].wet?.col || null,
      left: walkers[0].wet?.n || 0,
      prints: made,
      hooves: kinds[1].n,
      dips,
      washes,
      mixes,
      pulls,
      onSheet: laid.filter(q => onSheet(q.x, q.z)).length,
      wrapped: [...parcels.values()].filter(p => p.m.visible).map(p => p.f?.name || 'lolly'),
      paper: gear.paper?.length || 0,
      busy: !!act || !!way
    }),
    step({ dt }) {
      if (act) fold(dt);
      if (way) fly(dt);
      const film = S.playing();
      for (const p of parcels.values()) {
        if (!p.m.visible) continue;
        p.t -= dt;
        // (a film, or she has become her sister: no paper round the wrong one)
        if (p.f && (film || p.f.kid !== p.kid)) burst(p, true);
        else if (p.t <= 0) burst(p);
      }
      if (!film) for (const w of walkers) walk(w);
    }
  };
}

/** the same card once more, with what is on the paper now */
export function redraw(map, spec, res) {
  map.image = cutout(spec.w, spec.h, spec.draw, PAPER, res);
  map.needsUpdate = true;
}

/** a sheet of wrapping paper, one corner curling over; list(): its prints */
export const paperCard = list => ({
  w: 150,
  h: 120,
  draw(g) {
    const shape = P([
      [14, 22],
      [112, 12],
      [138, 40],
      [132, 108],
      [18, 112]
    ]);
    piece(g, WHITE, shape, 0.8);
    if (g.colour) {
      g.save();
      g.beginPath();
      shape(g);
      g.clip();
      drawPrints(g, list(), 14, 12, 126, 102, 180);
      g.restore();
    }
    piece(
      g,
      '#efe2c8',
      P([
        [112, 12],
        [138, 40],
        [110, 40]
      ]),
      0.4
    );
  }
});
