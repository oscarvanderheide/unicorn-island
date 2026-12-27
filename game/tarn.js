// The mountain's tarn, the pond at the foot of the water slide, made to read as water (docs/islands/wei-east-plan.md, "The tarn").
// Everything of flat cut paper but the few rocks: the water in three sheets, darker to the middle, a rim of grey stones, some
// rocks where the slope comes down to it, cotton grass behind them (it grows at mountain pools, and nowhere else in the game),
// and a mat of water crowfoot, small white flowers on floating leaves. Everything thinks in the set's measure.
import { THREE, paper, slab, card, circlePts, facet, rng } from './kit.js';
import { pebble } from './props.js';

const STONES = ['#c9c4d2', '#b6afc3', '#d8d3dd', '#a8a1b6', '#cdc6bd'];

/** pts: the tarn's outline, (cx, cz) its middle, y the grass round it, bare: [[x, z, r]] no stone of the rim there (the way out) */
export function tarnDress(S, pts, cx, cz, y, bare = []) {
  const g = new THREE.Group(),
    R = rng(4125),
    both = { side: THREE.DoubleSide };
  S.root.add(g);

  // deeper to the middle, and deepest under the rocks, away from the slide's end
  const sheet = (k, dx, dz, top, col) =>
    g.add(
      slab(
        pts.map(([x, z]) => [cx + dx + (x - cx) * k, cz + dz + (z - cz) * k]),
        top,
        0.008,
        paper(col),
        paper(col)
      )
    );
  sheet(0.8, 0.06, -0.06, y + 0.03, '#69abb8');
  sheet(0.52, 0.22, -0.16, y + 0.039, '#5698ab');
  // slivers of light on it: thin paper, pointed at both ends, lying still
  for (const [x, z, w] of [
    [65.05, -2.85, 0.62],
    [65.75, -2.0, 0.5],
    [66.35, -3.05, 0.4],
    [64.75, -1.45, 0.46],
    [66.1, -1.3, 0.36]
  ]) {
    const n = 8,
      line = [];
    for (let i = 0; i <= n; i++) line.push([x + (i / n - 0.5) * w, z - 0.035 * Math.sin((i / n) * Math.PI)]);
    for (let i = n - 1; i > 0; i--) line.push([x + (i / n - 0.5) * w, z + 0.02 * Math.sin((i / n) * Math.PI)]);
    g.add(slab(line, y + 0.047, 0.006, paper('#b5dde2'), paper('#b5dde2')));
  }

  // the rim: flat chips, no two alike, a bit apart
  const n = pts.length;
  let next = 0,
    run = 0;
  for (let i = 0; i < n; i++) {
    const a = pts[i],
      b = pts[(i + 1) % n],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (; next < run + L; next += 0.25 + R() * 0.13) {
      const k = (next - run) / L,
        x = a[0] + (b[0] - a[0]) * k,
        z = a[1] + (b[1] - a[1]) * k,
        l = Math.hypot(x - cx, z - cz) || 1,
        out = 0.02 + R() * 0.09,
        r = 0.1 + R() * 0.085,
        turn = R() * 6.3,
        c = Math.floor(R() * STONES.length);
      if (bare.some(([bx, bz, br]) => Math.hypot(x - bx, z - bz) < br)) continue;
      pebble(g, x + ((x - cx) / l) * out, y - 0.01, z + ((z - cz) / l) * out, r, 0.06 + R() * 0.05, turn, c, STONES);
    }
    run += L;
  }

  // the rocks at the back, that came down the slope: one big, two against it, one alone in the water before them
  for (const [x, z, w, h, turn, c] of [
    [66.75, -3.52, 0.42, 0.36, 0.4, 1],
    [67.25, -3.12, 0.27, 0.22, 1.9, 0],
    [66.22, -3.68, 0.24, 0.19, 2.8, 2],
    [64.95, -3.6, 0.27, 0.21, 1.1, 0]
  ]) {
    const m = new THREE.Mesh(facet(new THREE.IcosahedronGeometry(1, 1)), paper(STONES[c]));
    m.scale.set(w, h, w * 0.75);
    m.rotation.y = turn;
    m.position.set(x, y + h * 0.35, z);
    m.castShadow = m.receiveShadow = true;
    g.add(m);
  }

  // cotton grass behind them: thin blades, and stalks with a white tuft that hangs a little to one side
  const greens = ['#7f9f5a', '#6b8c4c', '#93ae68'].map(c => paper(c, both)),
    wool = paper('#fcf8f1', both),
    wool2 = paper('#ece4d6', both);
  const cotton = (x, z, wide, blades, tufts) => {
    const stem = (px, pz, h, w, lean, mat) => {
      const c = card(
        [
          [-w, 0],
          [w, 0],
          [w * 0.3, h]
        ],
        0.01,
        mat
      );
      c.position.set(px, y, pz);
      c.rotation.z = lean;
      g.add(c);
    };
    for (let i = 0; i < blades; i++) {
      const k = i / (blades - 1) - 0.5;
      stem(x + k * wide, z - 0.06 + R() * 0.12, 0.3 + R() * 0.2, 0.024, -k * 0.7 + (R() - 0.5) * 0.2, greens[i % 3]);
    }
    for (let i = 0; i < tufts; i++) {
      const k = (i + 0.5) / tufts - 0.5,
        px = x + k * wide * 0.9,
        pz = z + 0.03 + R() * 0.06,
        h = 0.54 + ((i * 5) % 4) * 0.08,
        lean = -k * 0.35;
      stem(px, pz, h, 0.013, lean, greens[1]);
      const side = i % 2 ? 1 : -1,
        tx = px - Math.sin(lean) * h,
        ty = y + Math.cos(lean) * h;
      for (const [dx, dy, r, mat, dz] of [
        [side * 0.035, -0.055, 0.07, wool2, 0.012],
        [0, 0, 0.082, wool, 0.026]
      ]) {
        const t = card(circlePts(r, 90 + i, 9), 0.01, mat);
        t.position.set(tx + dx, ty + dy, pz + dz);
        t.scale.y = 1.15;
        g.add(t);
      }
    }
  };
  cotton(66.95, -3.86, 0.95, 13, 6);
  cotton(65.3, -3.78, 0.5, 8, 3);

  // water crowfoot in the shallow east corner
  const leaf = [paper('#86ad6e'), paper('#76a064')],
    petal = paper('#fcf8f1'),
    heart = paper('#f2c65c');
  const flat = (p, x, z, up, mat) => {
    const c = card(p, 0.008, mat);
    c.rotation.x = -Math.PI / 2;
    c.position.set(x, y + up, z);
    g.add(c);
  };
  [
    [66.98, -1.62, 0.17, 1],
    [67.2, -1.86, 0.14, 1],
    [66.74, -1.44, 0.13, 0],
    [67.24, -1.58, 0.11, 0],
    [66.96, -1.9, 0.11, 0]
  ].forEach(([x, z, r, flower], i) => {
    // (a round leaf with a notch)
    const turn = i * 1.7,
      p = [[0, 0]];
    for (let j = 0; j <= 16; j++) {
      const a = turn + 0.3 + (j / 16) * (Math.PI * 2 - 0.6);
      p.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    flat(p, x, z, 0.054 + i * 0.003, leaf[i % 2]);
    if (!flower) return;
    const f = [];
    for (let j = 0; j < 30; j++) {
      const a = (j / 30) * Math.PI * 2,
        q = 0.062 + 0.034 * Math.abs(Math.sin(a * 2.5));
      f.push([Math.cos(a) * q, Math.sin(a) * q]);
    }
    flat(f, x + 0.02, z, 0.085, petal);
    flat(circlePts(0.03, 7, 10), x + 0.02, z, 0.095, heart);
  });
  return g;
}
