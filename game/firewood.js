// A stack of firewood: round logs with their pale sawn ends to both sides, three high, a cap of snow on top. Solid.
import { THREE, rng, paper, slab } from './kit.js';

/** `line` [[x, z], [x, z]]: where the stack runs, standing on height `y` */
export function firewood(S, y, line, seed = 61) {
  const [[ax, az], [bx, bz]] = line,
    L = Math.hypot(bx - ax, bz - az),
    ux = (bx - ax) / L,
    uz = (bz - az) / L,
    R = rng(seed),
    r = 0.15,
    LONG = 0.62,
    n = Math.floor(L / (2 * r)),
    logs = [];
  // (each row lies in the hollows of the one under it)
  for (let row = 0; row < 3; row++)
    for (let i = 0; i < n - row; i++) logs.push([(i + 0.5 + row / 2) * 2 * r, r + row * r * 1.74, 0.9 + R() * 0.1]);
  const geo = new THREE.CylinderGeometry(r, r, LONG, 9);
  geo.rotateX(Math.PI / 2);
  const wood = paper('#8a5f42'),
    sawn = paper('#e3c193'),
    m = new THREE.InstancedMesh(geo, [wood, sawn, sawn], logs.length),
    o = new THREE.Object3D();
  logs.forEach(([d, h, s], i) => {
    const out = (R() - 0.5) * 0.08;
    o.position.set(ax + ux * d - uz * out, y + h, az + uz * d + ux * out);
    o.rotation.set(0, Math.atan2(-uz, ux), 0);
    o.scale.set(s, s, 1);
    o.updateMatrix();
    m.setMatrixAt(i, o.matrix);
  });
  // (`live`: the pass that melts still things together knows nothing of instances)
  m.userData.live = true;
  m.castShadow = m.receiveShadow = true;
  S.root.add(m);
  // the snow on it: one cut piece with a wavy edge, hanging a little over both sides
  const at = (d, w) => [ax + ux * d - uz * w, az + uz * d + ux * w],
    K = 9,
    side = q =>
      Array.from({ length: K + 1 }, (_, i) => at(r + ((L - 2 * r) * i) / K, q * (LONG / 2 + 0.02 + R() * 0.09)));
  const top = y + r * 2 + 2 * r * 1.74;
  const snow = slab([...side(-1), ...side(1).reverse()], top + 0.1, 0.12, paper('#f4f8fa'), paper('#dfe9ef'));
  S.root.add(snow);
  for (let i = 0; i * 0.4 <= L; i++) S.solid({ x: ax + ux * i * 0.4, z: az + uz * i * 0.4, r: 0.32 });
}
