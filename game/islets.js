// Only the return voyage has these shallows. Keep the ring course clear.
import { THREE, WATER_Y, slab, blob, paper, whiteEdge } from './kit.js';
import { standCard } from './cardfield.js';
import { ANIMALS2 } from './animals2.js';

export function islets(S, [bx, bz]) {
  const sea = new THREE.Group();
  sea.visible = false;
  S.world(sea);
  const spots = [
    [-7.55, -2.5],
    [-18, 1.5],
    [-28, -3],
    [-37, 1.5]
  ].map(([x, z]) => [bx + x, bz + z]);
  const put = (g, m, x, y, z) => {
    m.position.set(x, y, z);
    g.add(m);
    return m;
  };
  const box = (g, x, y, z, w, h, d, c) => put(g, new THREE.Mesh(new THREE.BoxGeometry(w, h, d), paper(c)), x, y, z);
  const doll = (g, name, size, x, z, f = 0) => {
    const a = ANIMALS2[name];
    return put(g, standCard({ ...a, draw: b => a.draw(b, f) }, size), x, 0, z);
  };
  const islands = spots.map(([x, z], i) => {
    const g = put(sea, new THREE.Group(), x, WATER_Y + 0.23, z);
    g.add(slab(blob(0, 0, 1.72, 1.48, 860 + i, 32, 0.06), -0.13, 0.32, paper('#f3d9a1'), whiteEdge));
    g.add(slab(blob(0, 0, 1.5, 1.25, 860 + i, 32, 0.06), 0, 0.14, paper('#ffe8b6'), whiteEdge));
    return g;
  });
  const [palm, rock, light, sand] = islands;
  // A bent palm and a brass-bound chest. Its lid turns around the back edge.
  box(palm, -0.69, 0.75, -0.29, 0.17, 1.65, 0.17, '#ac7050').rotation.z = -0.19;
  for (let i = 0; i < 7; i++) {
    const crown = put(palm, new THREE.Group(), -0.54, 1.54, -0.29);
    crown.rotation.y = (i * 2 * Math.PI) / 7;
    const leaf = put(
      crown,
      new THREE.Mesh(new THREE.OctahedronGeometry(1), paper(i % 2 ? '#60aa85' : '#8fc578')),
      0.48,
      0.07,
      0
    );
    leaf.scale.set(0.69, 0.09, 0.24);
    leaf.rotation.z = i % 2 ? 0.24 : -0.28;
  }
  const trunk = put(palm, new THREE.Group(), 0.43, 0, 0.19);
  const lid = put(trunk, new THREE.Group(), 0, 0.47, -0.36);
  box(trunk, 0, 0.23, 0, 1.19, 0.46, 0.74, '#ae653c');
  box(lid, 0, 0.14, 0.36, 1.19, 0.28, 0.74, '#cc8154');
  const brass = '#ffd467';
  for (const x of [-0.43, 0.43]) {
    box(trunk, x, 0.23, 0, 0.11, 0.48, 0.77, brass);
    box(lid, x, 0.14, 0.36, 0.11, 0.3, 0.77, brass);
  }
  box(lid, 0, 0.03, 0.75, 0.21, 0.23, 0.05, brass);
  const colors = ['#f47396', '#ffab5c', '#ffe06f', '#85dfaa', '#74cfee', '#c09bf4'];
  for (let i = 0; i < 6; i++) box(trunk, -0.45 + i * 0.18, 0.47, 0.03, 0.18, 0.04, 0.57, colors[i]);
  doll(rock, 'zeehond', 1.22, -0.37, 0.1);
  const pup = doll(rock, 'zeehond', 0.7, 0.58, 0.36, 1);
  const tower = (y, r1, r2, h, c) =>
    put(light, new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, 10), paper(c)), 0, y, 0);
  tower(0.46, 0.51, 0.66, 0.92, '#fffae5');
  tower(1.19, 0.41, 0.51, 0.55, '#ee7369');
  tower(1.68, 0.34, 0.41, 0.43, '#fffae5');
  const lamp = tower(2.15, 0.38, 0.38, 0.51, '#7dbac8');
  tower(2.65, 0.03, 0.62, 0.52, '#ee7369');
  lamp.material = lamp.material.clone();
  const beam = put(
    light,
    new THREE.Mesh(
      new THREE.ConeGeometry(1.08, 7, 24).rotateZ(Math.PI / 2).translate(-3.5, 0, 0),
      new THREE.MeshBasicMaterial({ color: '#fff29f', transparent: true, opacity: 0.32, depthWrite: false })
    ),
    0,
    2.16,
    0
  );
  doll(light, 'meeuw', 0.58, 0.85, 0.39);
  const crabs = Array.from({ length: 6 }, (_, i) => doll(sand, 'krab', i ? 0.45 : 0.76, 0, 0, i % 3));
  const trail = new THREE.InstancedMesh(
    new THREE.CircleGeometry(0.15, 10).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial(),
    6 * 50
  );
  trail.frustumCulled = false;
  sea.add(trail);
  const stamp = new THREE.Object3D();
  for (let i = 0; i < 300; i++) trail.setColorAt(i, new THREE.Color(colors[i % 6]));
  let path = [],
    open = 0,
    follow = false,
    lit = false,
    party = 0,
    near = -1;
  const unlocked = () => !!S.gear.island && S.gear.parrotOar === 'back';
  const distance = (x, z, i) => Math.hypot(x - spots[i][0], z - spots[i][1]);
  return {
    state: () => ({ visible: sea.visible, spots, open, lit, follow, party }),
    // Projecting a tap on the lighthouse roof onto the sea would send
    // the boat several steps past it. Count the silhouette as a destination.
    aim(cx, cy) {
      if (!sea.visible) return null;
      for (const [i, [x, z]] of spots.entries()) {
        const p = S.fingerAt(cx, cy, new THREE.Vector3(x, 0, z));
        if (p && Math.abs(p.x - x) < 1.75 && p.y > WATER_Y - 0.45 && p.y < [2, 1.3, 2.95, 0.95][i]) return { x, z };
      }
      return null;
    },
    // A tap on sand brings the bow alongside. A tap beyond it rounds the
    // nearest headland. A held stick still lets her choose which way round.
    steer(boat, m, goal) {
      if (!m || !unlocked()) return m;
      for (const [x, z] of spots) {
        const dx = x - boat.x,
          dz = z - boat.z,
          d = Math.hypot(dx, dz);
        if (d > 5.1 || m[0] * dx + m[1] * dz <= 0) continue;
        if (goal && Math.hypot(goal[0] - x, goal[1] - z) < 2.1) {
          if (d < 3.12) {
            S.unsteer();
            boat.v = 0;
            return null;
          }
          return m;
        }
        const cross = dx * m[1] - dz * m[0];
        if (Math.abs(cross) < 3.05) {
          const side = cross < 0 ? -1 : 1;
          const k = Math.acos(Math.min(1, 3.05 / d));
          const angle = Math.atan2(dz, dx) + side * (Math.PI / 2 - k);
          return [Math.cos(angle), Math.sin(angle)];
        }
      }
      return m;
    },
    blocked(x, z) {
      return unlocked() && spots.some((_, i) => distance(x, z, i) < 1.62);
    },
    step(dt, time, boat, sail) {
      if (!(sea.visible = unlocked())) {
        path = [];
        open = 0;
        follow = lit = false;
        party = 0;
        near = -1;
        return;
      }
      const { x, z, a } = boat;
      if (sail && near < 0) {
        near = spots.findIndex((_, i) => distance(x, z, i) < 3.65);
        if (near >= 0) {
          const [u, v] = spots[near];
          S.confetti(u, 0.5, v, colors, 18, S.starGeo, 2.4);
          if (near === 0) {
            S.gear.rainbowWake = true;
            S.sfx.chime();
          }
          if (near === 1) {
            follow = !follow;
            S.sfx.peep();
          }
          if (near === 2) {
            lit = !lit;
            S.sfx.click();
          }
          if (near === 3) {
            party = 5;
            S.sfx.hop();
          }
        }
      }
      if (near >= 0 && distance(x, z, near) > 5) near = -1;
      open = Math.min(1, open + (S.gear.rainbowWake ? dt * 1.35 : 0));
      lid.rotation.x = -1.85 * open;
      beam.visible = lit;
      beam.rotation.y = time * 0.83;
      lamp.material.emissive.setHex(lit ? 0xffdc67 : 0);
      party = Math.max(0, party - dt);
      crabs.forEach((f, i) => {
        const u = i * 1.257 + time * 1.8;
        f.visible = !i || party > 0;
        if (i) f.position.set(Math.cos(u) * 1.12, Math.abs(Math.sin(u * 3)) * 0.43, Math.sin(u) * 0.86);
      });
      if (!sail) {
        follow = false;
        path.length = 0;
      }
      const px = x - Math.cos(a) * 1.08,
        pz = z + Math.sin(a) * 1.08;
      if (sail && (!path.length || Math.hypot(path[0].x - px, path[0].z - pz) > 0.13)) {
        path.unshift({ x: px, z: pz, a, time });
      }
      while (path.length && (path.length > 50 || time - path.at(-1).time > 3.1)) path.pop();
      if (follow) {
        const target = path[10] || { x: px - Math.cos(a), z: pz + Math.sin(a) };
        const k = Math.min(1, dt * 3);
        pup.position.x += (target.x - spots[1][0] - pup.position.x) * k;
        pup.position.z += (target.z - spots[1][1] - pup.position.z) * k;
        pup.position.y = -0.36 + Math.sin(time * 5) * 0.11;
      } else pup.position.set(0.58, 0, 0.36);
      trail.count = 0;
      if (open > 0)
        for (let i = 0; i < path.length; i++) {
          const p = path[i],
            s = Math.min(1, (3.1 - time + p.time) * 1.6, (50 - i) / 8);
          for (let j = 0; j < 6; j++) {
            const d = (j - 2.5) * 0.108;
            stamp.position.set(p.x + d * Math.sin(p.a), WATER_Y + 0.19 + j * 0.002, p.z + d * Math.cos(p.a));
            stamp.scale.set(s, 1, s * 0.48);
            stamp.rotation.y = p.a;
            stamp.updateMatrix();
            trail.setMatrixAt(trail.count++, stamp.matrix);
          }
        }
      trail.instanceMatrix.needsUpdate = true;
    }
  };
}
