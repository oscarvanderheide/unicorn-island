// The gumball machine as big as a house, by the biscuit doors: the bath full of loose gumballs is its tray. The same balls lie in its
// globe as in the bath. (rough: how it looks; the crank and the balls that tumble down the chute come after it is approved)
import { THREE, paper, facet, slab, circlePts } from './kit.js';

const COLS = ['#fa596e', '#ffbd32', '#6acbc0', '#9168cb', '#fc91bd', '#82b849'];

/** a round paper doily: scalloped edge, a ring of punched holes */
export function doily(cx, cz, r, n = 30) {
  const pts = [];
  for (let i = 0; i < n * 8; i++) {
    const a = (i / (n * 8)) * Math.PI * 2;
    pts.push([cx + Math.cos(a) * (r + 0.16 * Math.abs(Math.sin((a * n) / 2))), cz + Math.sin(a) * (r + 0.16 * Math.abs(Math.sin((a * n) / 2)))]);
  }
  return pts;
}
export function doilyHoles(cx, cz, r, n = 30) {
  return Array.from({ length: n }, (_, i) => {
    const a = ((i + 0.5) / n) * Math.PI * 2;
    return circlePts(0.09, 3, 10).map(([x, z]) => [cx + Math.cos(a) * (r - 0.12) + x, cz + Math.sin(a) * (r - 0.12) + z]);
  });
}

export function gumHouse(S, x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.userData.live = true;
  S.root.add(g);
  const add = (geo, mat, px = 0, py = 0, pz = 0, cast = true) => {
    const m = new THREE.Mesh(geo, typeof mat === 'string' ? paper(mat) : mat);
    m.position.set(px, py, pz);
    m.castShadow = cast;
    m.receiveShadow = true;
    g.add(m);
    return m;
  };
  const cyl = (r0, r1, h, n = 12) => facet(new THREE.CylinderGeometry(r0, r1, h, n));
  const RED = '#dd4450',
    DARK = '#b8323f',
    CREAM = '#fff3dc';
  // the foot, the body and its collar
  add(cyl(1.2, 1.32, 0.2, 16), DARK, 0, 0.1, 0);
  add(cyl(0.88, 1.12, 1.6, 16), RED, 0, 0.98, 0);
  add(cyl(1.06, 0.92, 0.22, 16), CREAM, 0, 1.86, 0);
  // the balls, a heap in the lower part of the globe
  const R = 1.28,
    cy = 2.98,
    balls = [];
  let s = 11;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let l = 0; l < 11; l++)
    for (let i = 0; i < 420; i++) {
      const r = 0.15 + rnd() * 0.06,
        px = (rnd() * 2 - 1) * R,
        pz = (rnd() * 2 - 1) * R,
        py = -R + 0.2 + l * 0.165;
      if (Math.hypot(px, py, pz) > R - r - 0.05 || py > 0.42 + 0.16 * Math.cos(px * 2)) continue;
      if (balls.some(b => Math.hypot(b[0] - px, b[1] - py, b[2] - pz) < (b[3] + r) * 0.9)) continue;
      balls.push([px, py, pz, r]);
    }
  const inst = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8), paper('#ffffff').clone(), balls.length);
  inst.material.roughness = 0.24;
  const M = new THREE.Matrix4();
  balls.forEach((b, i) => {
    inst.setMatrixAt(i, M.makeScale(b[3], b[3], b[3]).setPosition(b[0], cy + b[1], b[2]));
    inst.setColorAt(i, new THREE.Color(COLS[(i * 5 + (i >> 2)) % 6]));
  });
  inst.frustumCulled = false;
  g.add(inst);
  const glass = new THREE.MeshStandardMaterial({ color: '#eaf8fa', transparent: true, opacity: 0.3, roughness: 0.08, depthWrite: false });
  add(new THREE.SphereGeometry(R, 32, 20), glass, 0, cy, 0, false);
  const shine = new THREE.Mesh(new THREE.SphereGeometry(R * 1.005, 20, 14, 0.72, 0.2, 0.8, 0.62), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.7 }));
  shine.position.y = cy;
  shine.rotation.y = 0.2;
  g.add(shine);
  // (the edge of the glass, turned to us, so the globe reads as one round shape)
  const rim = new THREE.Mesh(new THREE.TorusGeometry(R, 0.028, 8, 64), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.75 }));
  rim.position.y = cy;
  rim.rotation.x = -0.3;
  g.add(rim);
  // the cap and its knob
  add(cyl(0.42, 0.86, 0.3), RED, 0, cy + R - 0.1, 0);
  add(cyl(0.9, 0.9, 0.09), CREAM, 0, cy + R - 0.27, 0);
  add(new THREE.SphereGeometry(0.17, 14, 10), '#ffbd32', 0, cy + R + 0.18, 0);
  // the crank: a cream disc on the front with a big handle
  const disc = add(facet(new THREE.CylinderGeometry(0.34, 0.34, 0.1, 24)), CREAM, 0, 1.36, 0.96);
  disc.rotation.x = Math.PI / 2 - 0.17;
  const bar = add(new THREE.BoxGeometry(0.56, 0.13, 0.12), '#ffbd32', 0, 1.37, 1.07);
  bar.rotation.set(-0.17, 0, 0.5);
  // the chute: a half pipe out of the body down to the tray, one of the balls on its way
  const L = 1.35,
    pipe = new THREE.CylinderGeometry(0.36, 0.32, L, 16, 1, true, -Math.PI / 2, Math.PI);
  const side = paper(CREAM).clone();
  side.side = THREE.DoubleSide;
  const ch = add(pipe, side, 0, 0.74, 1.45);
  ch.rotation.x = Math.PI / 2 + 0.42;
  add(new THREE.SphereGeometry(0.19, 14, 10), COLS[2], 0.03, 0.66, 1.5);
  add(new THREE.SphereGeometry(0.16, 14, 10), COLS[0], -0.04, 0.86, 1.13);
  // the mouth it comes out of
  const mouth = add(new THREE.CylinderGeometry(0.4, 0.4, 0.12, 20), DARK, 0, 0.8, 0.98);
  mouth.rotation.x = Math.PI / 2 - 0.15;
  return g;
}
/** the tray: a round floor in a red rim of card, high at the back under the chute, low in front to step over */
export function tray(S, cx, cz, r) {
  S.root.add(slab(circlePts(r + 0.1, 5, 48).map(([a, b]) => [cx + a, cz + b]), 0.056, 0.05, paper('#fff0cc'), paper('#fff0cc')));
  const n = 64,
    P = [],
    I = [],
    red = paper('#dd4450').clone();
  red.side = THREE.DoubleSide;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2,
      h = 0.13 + 0.42 * Math.pow((1 - Math.sin(a)) / 2, 1.6);
    for (const [q, yy] of [[r + 0.1, 0.02], [r + 0.14, h], [r + 0.3, h], [r + 0.34, 0.01]]) P.push(cx + Math.cos(a) * q, yy, cz + Math.sin(a) * q);
    if (i < n) for (let k = 0; k < 3; k++) { const o = i * 4 + k; I.push(o, o + 4, o + 1, o + 1, o + 4, o + 5); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((P.length / 3) * 2), 2));
  geo.setIndex(I);
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, red);
  m.castShadow = m.receiveShadow = true;
  S.root.add(m);
}
/** a crimped crust round a pool of jam, with puffs of cream at the back: the flamingos' jelly is a tart */
export function crust(S, cx, cz, rx, rz) {
  const g = new THREE.Group();
  g.userData.live = true;
  S.root.add(g);
  const n = 42,
    dough = [paper('#e9b872'), paper('#dfa55c')];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2,
      m = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), dough[i % 2]);
    m.scale.set(0.8, 0.62, 1.25);
    m.position.set(cx + Math.cos(a) * (rx + 0.16), 0.05, cz + Math.sin(a) * (rz + 0.16));
    m.rotation.y = -a + Math.PI / 2;
    m.rotation.y += 0.25;
    m.castShadow = m.receiveShadow = true;
    g.add(m);
  }
  for (const [a, k] of [[-2.35, 1], [-1.75, 1.25], [-1.1, 1.05]]) {
    const px = cx + Math.cos(a) * (rx - 0.25),
      pz = cz + Math.sin(a) * (rz - 0.1);
    [[0.34, 0.12], [0.26, 0.34], [0.17, 0.53], [0.08, 0.68]].forEach(([r, yy]) => {
      const m = new THREE.Mesh(new THREE.TorusGeometry(r * k * 0.62, r * k * 0.5, 8, 16), paper('#fffaf0'));
      m.rotation.x = Math.PI / 2;
      m.position.set(px, yy * k, pz);
      m.castShadow = m.receiveShadow = true;
      g.add(m);
    });
    const c = new THREE.Mesh(new THREE.SphereGeometry(0.13 * k, 12, 10), paper('#d8344a'));
    c.position.set(px, 0.84 * k, pz);
    c.castShadow = true;
    g.add(c);
  }
}
