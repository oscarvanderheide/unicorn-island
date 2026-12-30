// The four shops as solid folded-card buildings, for the sketches (look.mjs). Front to +z, its foot at y 0.
import { THREE, paper, card, edgeMat, whiteEdge, slab, blob, circlePts } from '/game/kit.js';
const PI = Math.PI,
  rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
function kit(g) {
  const at = (m, x, y, z, r = [0, 0, 0], into = g) => (m.position.set(x, y, z), m.rotation.set(...r), (m.castShadow = m.receiveShadow = true), into.add(m), m);
  return {
    at,
    block: (w, h, d, c, x, y, z, r, into) => at(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), paper(c)), x, y, z, r, into),
    flat: (pts, c, x, y, z, o = {}) => at(card(pts, o.t || 0.05, paper(c), o.edge || whiteEdge, o.holes || []), x, y, z, o.r, o.into),
    // a ring or a cone with flat sides: ra above, rb below, stretched to sx by sz
    drum(ra, rb, h, n, c, x, y, z, sx = 1, sz = 1, into) {
      const geo = new THREE.CylinderGeometry(ra, rb, h, n).toNonIndexed();
      geo.computeVertexNormals();
      const m = at(new THREE.Mesh(geo, paper(c)), x, y, z, [0, PI / n, 0], into);
      m.scale.set(sx, 1, sz);
      return m;
    },
    ball: (r, c, x, y, z) => at(new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), paper(c)), x, y, z)
  };
}
/** walls, a big window full of clothes, a door, a step and a striped awning: what makes each of them a shop at one glance */
function shell(g, K, o, dress) {
  const { W, D, H, wall, side, trim, awn, door, deep = '#6E4A3C' } = o,
    F = D / 2,
    x0 = -W / 2 + 0.2,
    dx = W / 2 - 0.62,
    x1 = dx - 0.6,
    lit = paper('#FFE3A0', { extra: { emissive: '#F2B95C', emissiveIntensity: 0.45 } }),
    win = rect(x0, 0.5, x1, 1.72),
    way = rect(dx - 0.38, 0.08, dx + 0.38, 1.66);
  K.block(W + 0.24, 0.1, D + 0.24, trim, 0, 0.05, 0);
  K.block(W, H, 0.08, side, 0, H / 2, -F);
  for (const s of [-1, 1]) K.block(0.08, H, D - 0.06, side, s * (W / 2 - 0.04), H / 2, 0);
  K.flat(rect(-W / 2, 0, W / 2, H), wall, 0, 0, F, { t: 0.08, holes: [[...win].reverse(), [...way].reverse()] });
  K.at(new THREE.Mesh(new THREE.BoxGeometry(W - 0.2, 1.8, 0.04), lit), 0, 1.0, F - 0.75);
  // frames
  K.flat(rect(x0 - 0.09, 0.41, x1 + 0.09, 1.81), trim, 0, 0, F + 0.06, { holes: [[...win].reverse()] });
  K.flat(rect(dx - 0.47, 0.04, dx + 0.47, 1.75), trim, 0, 0, F + 0.06, { holes: [[...way].reverse()] });
  K.block(x1 - x0 + 0.3, 0.07, 0.26, trim, (x0 + x1) / 2, 0.45, F + 0.14);
  // the door, open: turned into the shop
  const leaf = new THREE.Group();
  leaf.position.set(dx + 0.36, 0, F);
  leaf.rotation.y = 0.95;
  g.add(leaf);
  K.flat(rect(-0.72, 0.1, 0, 1.64), door, 0, 0, 0, { into: leaf });
  K.block(1.0, 0.09, 0.4, trim, dx, 0.045, F + 0.25);
  // the clothes in the window
  dress.forEach((id, i) => {
    const w = (x1 - x0) / dress.length,
      x = x0 + w * (i + 0.5);
    K.at(o.pic(id, 1.3), x, 0.98, F - 0.22 - (i % 2) * 0.05);
    K.block(0.04, 0.7, 0.04, '#A97A4E', x, 0.8, F - 0.36);
  });
  // the awning
  const n = Math.round(W / 0.36),
    s = (W + 0.1) / n,
    top = o.awnY || H - 0.12;
  for (let i = 0; i < n; i++) {
    const x = -W / 2 - 0.05 + s * (i + 0.5),
      c = awn[i % awn.length];
    K.block(s, 0.045, 0.86, c, x, top - 0.17, F + 0.4, [0.42, 0, 0]);
    K.flat(Array.from({ length: 11 }, (_, k) => [-Math.cos((k / 10) * PI) * s * 0.5, -Math.sin((k / 10) * PI) * s * 0.55]).concat([[s / 2, 0.03], [-s / 2, 0.03]]).reverse(), c, x, top - 0.35, F + 0.8, { t: 0.03 });
  }
  return { F, dx, x0, x1 };
}
/** a saddle roof: `strip(i)` the colour of the i-th strip from front to back */
function saddle(K, W, D, H, rise, n, strip, over = 0.28) {
  const half = W / 2 + over,
    a = Math.atan2(rise, W / 2),
    len = half / Math.cos(a),
    d = (D + 2 * over) / n;
  for (const s of [-1, 1])
    for (let i = 0; i < n; i++)
      K.block(len, 0.09, d, strip(i), (s * half) / 2, H + rise - (half / 2) * Math.tan(a) + 0.05, -D / 2 - over + d * (i + 0.5), [0, 0, -s * a]);
  return a;
}
const tri = (W, H, rise) => [[-W / 2, H], [W / 2, H], [0, H + rise]];

export const BUILD = {
  /** a farm cottage with one of the giant's woolly hats for a roof */
  meadow(g, pic) {
    const K = kit(g), W = 3.5, D = 2.3, H = 2.35;
    const q = shell(g, K, { W, D, H, wall: '#F4ECDC', side: '#E2D6C1', trim: '#A9714A', awn: ['#D8574F', '#FCF8F1'], door: '#6F9057', pic }, ['sheep', 'bee', 'farm']);
    for (const s of [-1, 1]) K.block(0.14, H, 0.14, '#A9714A', s * (W / 2 - 0.02), H / 2, D / 2 + 0.02);
    const sx = W / 2 + 0.3, sz = D / 2 + 0.34;
    let y = H - 0.05;
    const tier = (a, b, h, c) => { K.drum(a, b, h, 12, c, 0, y + h / 2, 0, sx, sz); y += h; };
    tier(1.06, 1.04, 0.5, '#E6B748');
    for (let i = 0; i < 36; i++) { const a = (i / 36) * PI * 2; K.block(0.1, 0.5, 0.1, '#CF9C35', Math.sin(a) * sx * 1.035, H + 0.2, Math.cos(a) * sz * 1.035, [0, a, 0]); }
    tier(0.97, 1.0, 0.36, '#5F86A8'); tier(0.94, 0.97, 0.16, '#F4ECDC'); tier(0.8, 0.94, 0.4, '#5F86A8'); tier(0.72, 0.8, 0.16, '#D8574F'); tier(0.46, 0.72, 0.32, '#5F86A8'); tier(0.12, 0.46, 0.2, '#5F86A8');
    K.ball(0.4, '#FCF8F1', 0, y + 0.24, 0);
    // her ball of wool by the wall
    K.ball(0.36, '#D8574F', -W / 2 - 0.45, 0.33, q.F - 0.1);
    for (const s of [-1, 1]) { K.block(0.05, 1.0, 0.05, '#C79A66', -W / 2 - 0.45 + s * 0.17, 0.75, q.F - 0.1, [0, 0, -s * 0.3]); K.ball(0.07, '#7A5A3E', -W / 2 - 0.45 + s * 0.32, 1.24, q.F - 0.1); }
  },
  /** a tall bathing house at the end of the bar */
  beach(g, pic) {
    const K = kit(g), W = 2.45, D = 1.9, H = 2.5, rise = 0.85;
    shell(g, K, { W, D, H, wall: '#4BA79C', side: '#3C8D84', trim: '#FFF0CC', awn: ['#E76D57', '#FFF0CC'], door: '#F8C64E', awnY: 2.2, pic }, ['shark', 'swim']);
    // boards
    for (let i = 1; i < 8; i++) { const x = -W / 2 + (i * W) / 8; K.block(0.05, H - 2.2, 0.03, '#FFF0CC', x, 2.2 + (H - 2.2) / 2, D / 2 + 0.05); }
    for (const s of [-1, 1]) { K.block(0.12, H, 0.12, '#FFF0CC', s * (W / 2), H / 2, D / 2 + 0.01); for (let i = 1; i < 5; i++) K.block(0.03, H, 0.05, '#FFF0CC', s * (W / 2 + 0.01), H / 2, -D / 2 + (i * D) / 5); }
    for (const z of [D / 2, -D / 2]) K.flat(tri(W, H, rise), '#FFF0CC', 0, 0, z, { t: 0.08 });
    saddle(K, W, D, H, rise, 7, i => (i % 2 ? '#FFF0CC' : '#E76D57'));
    // a life ring in the gable
    const ring = (r, r0, a0, a1) => { const o = [], n = []; for (let i = 0; i <= 10; i++) { const a = a0 + ((a1 - a0) * i) / 10; o.push([Math.cos(a) * r, Math.sin(a) * r]); n.unshift([Math.cos(a) * r0, Math.sin(a) * r0]); } return [...o, ...n]; };
    for (let i = 0; i < 8; i++) K.flat(ring(0.34, 0.18, (i * PI) / 4, ((i + 1) * PI) / 4), i % 2 ? '#FCF8F1' : '#D8574F', 0, H + 0.3, D / 2 + 0.1, { t: 0.09 });
    K.block(W + 0.5, 0.06, 1.0, '#C79A66', 0, 0.03, D / 2 + 0.6);
  },
  /** the corner house of the square, dressed up: a party hat, a ruff, a bow, buttons */
  fair(g, pic) {
    const K = kit(g), W = 3.4, D = 2.7, H = 3.75;
    shell(g, K, { W, D, H, wall: '#F7A9C4', side: '#E58BB0', trim: '#FCF8F1', awn: ['#7B62C4', '#F7D04A'], door: '#3F9C8B', awnY: 2.25, pic }, ['clown', 'cake', 'corn']);
    const lit = paper('#FFE27A', { extra: { emissive: '#F2C65C', emissiveIntensity: 0.6 } });
    for (const s of [-1, 1]) { K.block(0.72, 0.96, 0.05, '#FCF8F1', s * 1.12, 2.84, D / 2 + 0.05); K.at(new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.8, 0.05), lit), s * 1.12, 2.84, D / 2 + 0.08); K.block(0.05, 0.8, 0.03, '#FCF8F1', s * 1.12, 2.84, D / 2 + 0.12); }
    for (const s of [-1, 1]) K.flat([[0, 0], [s * 0.52, 0.32], [s * 0.6, 0], [s * 0.52, -0.32]].slice()[s > 0 ? 'reverse' : 'slice'](), '#D8574F', 0, 3.2, D / 2 + 0.12, { t: 0.08 });
    K.block(0.24, 0.28, 0.14, '#B9443E', 0, 3.2, D / 2 + 0.15);
    for (const y of [2.76, 2.44]) K.flat(circlePts(0.11, 3, 14), '#F7D04A', 0, y, D / 2 + 0.08, { t: 0.08 });
    // the ruff: two rows of round flaps, all the way round
    const sx = W / 2 + 0.12, sz = D / 2 + 0.12;
    for (let r = 0; r < 2; r++) for (const [n, w, turn, out] of [[9, W, 0, sz], [7, D, PI / 2, sx], [7, D, -PI / 2, sx]])
      for (let i = 0; i < n; i++) { const u = -w / 2 - 0.05 + ((w + 0.1) * (i + 0.5)) / n, k = out + 0.1 + r * 0.09; K.flat(circlePts(0.29, i + r * 9, 18), (i + r) % 2 ? '#FCF8F1' : '#9ED9CF', Math.cos(turn) * u + Math.sin(turn) * k, H + 0.12 - r * 0.2, -Math.sin(turn) * u + Math.cos(turn) * k, { r: [0, turn, 0], t: 0.05 }); }
    // the hat: eight sides, in rings
    let y = H;
    const cols = ['#BBA6EA', '#F7D04A', '#BBA6EA', '#F4A6C4', '#BBA6EA', '#F7D04A', '#BBA6EA'], h = 0.37, R = i => 1.14 * (1 - i / 7.3);
    cols.forEach((c, i) => { K.drum(R(i + 1), R(i), h, 8, c, 0, y + h / 2, 0, sx * 0.98, sz * 1.05); y += h; });
    K.ball(0.4, '#D8574F', 0, y + 0.2, 0);
  },
  /** a log cabin under a roof of great fallen leaves */
  forest(g, pic) {
    const K = kit(g), W = 3.2, D = 2.1, H = 2.25, rise = 1.3;
    shell(g, K, { W, D, H, wall: '#A9774D', side: '#8D6A48', trim: '#F0DDB4', awn: ['#7E9A52', '#F4ECDC'], door: '#D8574F', pic }, ['fox', 'hog', 'leaf']);
    for (const s of [-1, 1]) for (const z of [-1, 1]) K.drum(0.13, 0.15, H, 8, '#6B4C33', s * W / 2, H / 2, z * D / 2);
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) K.drum(0.15, 0.15, D - 0.1, 8, i % 2 ? '#8D6A48' : '#7A5A3E', s * (W / 2 - 0.02), 0.17 + i * 0.3, 0).rotation.set(PI / 2, 0, 0);
    for (const z of [D / 2, -D / 2]) K.flat(tri(W, H, rise), '#A9774D', 0, 0, z, { t: 0.08 });
    const lit = paper('#FFE3A0', { extra: { emissive: '#F2B95C', emissiveIntensity: 0.5 } });
    K.flat(circlePts(0.33, 4, 22), '#F0DDB4', 0, H + 0.52, D / 2 + 0.07); K.at(card(circlePts(0.25, 4, 22), 0.05, lit), 0, H + 0.52, D / 2 + 0.1);
    K.block(0.05, 0.5, 0.03, '#F0DDB4', 0, H + 0.52, D / 2 + 0.14); K.block(0.5, 0.05, 0.03, '#F0DDB4', 0, H + 0.52, D / 2 + 0.14);
    const a = saddle(K, W, D, H, rise, 1, () => '#8E4E20', 0.3);
    // the leaves, in three rows like tiles, the lowest first; each a flat card lying on the slope
    const cols = ['#E2803E', '#D8574F', '#E6B748', '#B96A2C', '#E2803E', '#E6B748', '#D8574F'];
    for (const s of [-1, 1]) {
      const slope = new THREE.Group();
      slope.position.set(0, H + rise + 0.1, 0); slope.rotation.z = -s * a; g.add(slope);
      for (let r = 2; r >= 0; r--) for (let i = 0; i < 5; i++) {
        const l = 1.25, w = 0.4, z = -D / 2 - 0.12 + ((i + (r % 2) * 0.5) * (D + 0.24)) / 4.4, c = cols[(i * 2 + r * 3) % 7];
        const pts = [[0, 0], [0.12, -0.6], [0.34, -0.96], [0.5, -0.8], [0.62, -0.84], [0.84, -0.42], [1, 0], [0.84, 0.42], [0.62, 0.84], [0.5, 0.8], [0.34, 0.96], [0.12, 0.6]].map(([u, v]) => [s * u * l, v * w]);
        const m = K.flat(s > 0 ? pts : pts.reverse(), c, s * (-0.05 + r * 0.62), 0.06 + (2 - r) * 0.05 + (i % 2) * 0.02, z, { r: [-PI / 2, 0, 0], t: 0.03, into: slope });
        K.block(l * 0.8, 0.02, 0.03, '#8E4E20', s * (0.4 + r * 0.62), 0.09 + (2 - r) * 0.05 + (i % 2) * 0.02, z, [0, 0, 0], slope);
      }
    }
    // an acorn for a chimney
    K.drum(0.2, 0.13, 0.5, 10, '#C79A66', -0.95, H + rise - 0.28, -0.3); K.drum(0.14, 0.29, 0.22, 10, '#6B4C33', -0.95, H + rise + 0.05, -0.3); K.block(0.06, 0.2, 0.06, '#6B4C33', -0.95, H + rise + 0.24, -0.3);
  }
};
