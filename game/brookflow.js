// Which way the village's brook runs: from the pond to the sea. Two quiet things, nothing to tap:
//   ripples   thin strips of paper a shade lighter than the water, that come up, drift a little way down the stream and go
//             again, on the brook, on the beach and out over the sheets of its mouth
//   leaves    now and then one comes down from a tree at the pool or at the hammock, floats under the footbridge and down the
//             little fall, and is lost between the waves. A finger drawn through the water takes it along, as everything there
// Both go exactly as fast as what is thrown in (brookplay.js). One mesh for all ripples and two leaves, made once.
import { THREE, paper, card } from './kit.js';
import { course } from './brookplay.js';

const N = 38,
  LONG = 0.62,
  rnd = (a, b) => a + Math.random() * (b - a),
  ease = k => k * k * (3 - 2 * k);

/** o: { path: the course [[x, y, z], ...] to the open sea, its water level but for the falls; wide(x, z); from: [x, z] below the
 *  pond's fall, where the ripples begin; brook: brookPlay's; trees: [[x, z, colour], ...] where leaves come from } */
export function brookFlow(S, o) {
  const way = course(o.path, o.wide),
    { speedAt } = o.brook,
    start = way.near(...o.from)[0];

  /* ---------------- ripples ---------------- */
  // the level stretches: a ripple keeps to one, clear of the foam under a fall
  const runs = [];
  way.P.forEach((p, i) => {
    const q = way.P[i - 1];
    if (!q || Math.abs(q.y - p.y) > 1e-4) runs.push([p.d, p.d]);
    else runs.at(-1)[1] = p.d;
  });
  const level = runs.map(([a, b]) => [Math.max(a, start) + LONG / 2, b - LONG / 2]).filter(([a, b]) => b > a);
  // a sliver, pointed at both ends and a little bent, lying flat, its length down the stream
  const pts = [];
  for (let i = 0; i <= 8; i++) pts.push([(i / 8 - 0.5) * LONG, 0.05 * Math.sin((Math.PI * i) / 8) ** 0.7]);
  for (let i = 7; i > 0; i--) pts.push([(i / 8 - 0.5) * LONG, -0.04 * Math.sin((Math.PI * i) / 8) ** 0.7]);
  const bend = pts.map(([x, z]) => [x, z + 0.035 * Math.cos((x / LONG) * Math.PI * 1.6)]),
    geo = new THREE.ShapeGeometry(new THREE.Shape(bend.map(([x, y]) => new THREE.Vector2(x, y)))).rotateX(-Math.PI / 2),
    strips = new THREE.InstancedMesh(geo, paper('#dff1f4'), N),
    M = new THREE.Matrix4();
  strips.receiveShadow = true;
  strips.frustumCulled = false;
  strips.userData.live = strips.userData.walkIn = true;
  S.root.add(strips);
  const total = level.reduce((a, [p, q]) => a + q - p, 0),
    marks = Array.from({ length: N }, () => ({ t: 0, life: 0 }));
  const begin = m => {
    let run;
    // (more of them where the water is wide)
    for (let k = 0; k < 4; k++) {
      let at = Math.random() * total;
      run = level.find(([p, q]) => (at -= q - p) <= 0) || level[0];
      m.d = run[1] + Math.min(0, at);
      if (Math.random() < way.at(m.d).half) break;
    }
    m.end = run[1];
    m.size = rnd(0.7, 1.15);
    m.flip = Math.random() < 0.5 ? -1 : 1;
    m.life = rnd(2.6, 4);
    m.t = 0;
    // (the near bank hides the south edge; two never lie on each other)
    for (let k = 0; k < 6; k++) {
      m.v = rnd(-0.72, 0.4);
      const half = way.at(m.d).half;
      if (marks.every(q => q === m || !q.life || Math.abs(q.d - m.d) > LONG || Math.abs(q.v - m.v) * half > 0.16)) break;
    }
  };
  marks.forEach(m => {
    begin(m);
    m.t = Math.random() * m.life;
  });

  /* ---------------- leaves ---------------- */
  const leaves = o.trees.map(([x, z, col], i) => {
    const g = new THREE.Group(),
      flat = new THREE.Group(),
      half = [
        [0.17, 0],
        [0.1, 0.055],
        [0, 0.078],
        [-0.09, 0.055],
        [-0.15, 0.01]
      ],
      body = card([...half, ...half.slice(1).reverse().map(([a, b]) => [a, -b])], 0.012, paper(col)),
      vein = card(
        [
          [0.12, 0.004],
          [-0.23, 0.011],
          [-0.23, -0.011],
          [0.12, -0.004]
        ],
        0.016,
        paper('#fbf1da')
      );
    flat.rotation.x = -Math.PI / 2;
    flat.add(body, vein);
    g.add(flat);
    g.visible = false;
    g.userData.live = g.userData.walkIn = true;
    S.root.add(g);
    return { g, from: Math.max(start + 0.3, way.near(x, z)[0]), wait: 3 + i * 9, d: 0, v: 0, vd: 0, vv: 0, t: 0, turn: 0 };
  });
  const FALL = 2.6;
  const drift = (l, dt, tick) => {
    if ((l.wait -= dt) > 0) return;
    if (!l.g.visible) {
      l.d = l.from + rnd(-0.5, 0.5);
      l.v = rnd(-0.4, 0.1);
      l.vd = l.vv = l.t = 0;
      l.turn = rnd(0, 6);
      l.g.visible = true;
    }
    l.t += dt;
    const p = way.at(l.d, l.v),
      up = 1 - Math.min(1, l.t / FALL),
      out = Math.min(1, (way.L - l.d) / 0.6);
    if (up === 0) {
      const pull = o.brook.pull(),
        near = pull ? Math.hypot(l.d - pull.d, (l.v - pull.v) * p.half) : 9;
      if (near < 0.8) {
        const k = Math.min(1, dt * 9) * (1 - near / 0.8);
        l.vd += (pull.vd - l.vd) * k;
        l.vv += (pull.vv - l.vv) * k;
      }
      l.vd *= Math.exp(-dt * 1.7);
      l.vv *= Math.exp(-dt * 1.7);
      l.d = Math.max(start, l.d + (speedAt(l.d) * (1.1 - 0.35 * l.v * l.v) + l.vd) * dt);
      l.v = Math.max(-0.7, Math.min(0.3, l.v + ((l.vv + Math.sin(l.d * 1.7) * 0.05) / p.half) * dt));
      l.turn += (0.25 + l.vd) * dt;
    } else l.turn += dt * 0.8;
    // (down it comes in slow swings, smaller and smaller)
    const swing = Math.sin(l.t * 3.4) * up;
    l.g.position.set(p.x + swing * 0.3, p.y + 0.004 + 1.5 * up, p.z);
    l.g.rotation.set(0, l.turn, swing * 0.7 + (up ? 0 : Math.sin(tick * 0.05) * 0.05));
    l.g.scale.setScalar(Math.max(0.01, Math.min(1, l.t * 2.5, out)));
    if (l.d >= way.L - 0.03) {
      l.g.visible = false;
      l.wait = rnd(9, 22);
    }
  };

  return {
    state: () => ({ leaves: leaves.map(l => [+l.d.toFixed(2), l.g.visible]), L: +way.L.toFixed(2), level }),
    step({ dt, tick }) {
      dt = Math.min(dt, 0.05);
      marks.forEach((m, i) => {
        m.t += dt;
        m.d += speedAt(m.d) * (1.1 - 0.35 * m.v * m.v) * dt;
        // (at the end of its stretch it goes a little sooner)
        if (m.d > m.end - 0.5) m.t = Math.max(m.t, m.life * 0.7);
        if (m.t >= m.life || m.d > m.end) begin(m);
        const p = way.at(m.d, m.v),
          k = m.t / m.life,
          s = ease(Math.min(1, k / 0.3, (1 - k) / 0.3)) * m.size;
        M.makeRotationY(Math.atan2(-p.uz, p.ux));
        M.elements[0] *= s;
        M.elements[2] *= s;
        const w = (0.35 + 0.65 * s) * m.flip;
        M.elements[8] *= w;
        M.elements[10] *= w;
        if (s < 0.01) M.elements[8] = M.elements[10] = 0;
        // (just over the water, under the colours a flower leaves in it)
        M.setPosition(p.x, p.y - 0.006, p.z);
        strips.setMatrixAt(i, M);
      });
      strips.instanceMatrix.needsUpdate = true;
      for (const l of leaves) drift(l, dt, tick);
    }
  };
}
