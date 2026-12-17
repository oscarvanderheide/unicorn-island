// Leaf piles on the forest's open lawns, the picnic's glade and the fawn's orchard. Oscar picked it from a list of open play on 2026-12-17 ("leaf piles sounds nice"): she walks into a pile and
// its leaves burst up and flutter down wherever they will. Every leaf is a leaf of its own: it lies where it fell, and
// walking through it again kicks it up again, so a pile can be spread over the glade, kicked along and found again. The
// unicorn and her sister kick them too. Nothing to finish, nothing counted.
//
// The leaves are four instanced cards (one per colour of paper, so four draws for both piles), the low mound under each
// pile shrinks as its leaves leave it. Set coordinates throughout, as the rest of set-bos.js.
import { THREE, rng, paper, card } from './kit.js';

const LEAF = [
  [-0.08, 0],
  [-0.03, 0.035],
  [0.03, 0.03],
  [0.08, 0],
  [0.03, -0.03],
  [-0.03, -0.035]
];
const COLS = ['#d9a066', '#c98a5e', '#e2b56b', '#b9785a'];

/**
 * piles: [[x, z, leaves], ...] where they lie; ground(x, z): the floor's height there; free(x, z): may a leaf land there
 * (on the island's grass, not in the sea)
 */
export function leafPiles(S, piles, ground, free) {
  const R = rng(4711),
    geo = card(LEAF, 0.006, paper(COLS[0])).geometry,
    leaves = [];
  for (const [px, pz, n] of piles)
    for (let i = 0; i < n; i++) {
      // a heap: most leaves near the middle, the top ones high on the mound
      const a = R() * 6.283,
        r = Math.sqrt(R()) * 0.95,
        x = px + Math.cos(a) * r * 0.62,
        z = pz + Math.sin(a) * r * 0.44,
        top = 0.2 * (1 - r * r);
      leaves.push({
        x,
        z,
        y: ground(x, z) + 0.012 + top * (0.4 + 0.6 * R()),
        rx: -Math.PI / 2 + (R() - 0.5) * (0.5 + top * 4),
        ry: (R() - 0.5) * 0.4,
        rz: R() * 6.283,
        vx: 0,
        vy: 0,
        vz: 0,
        spin: [0, 0, 0],
        ph: R() * 6.283,
        s: 1.9 + R() * 0.7,
        col: Math.floor(R() * COLS.length),
        flying: false,
        pile: piles.findIndex(p => p[0] === px && p[1] === pz)
      });
    }
  const meshes = COLS.map((c, k) => {
    const m = paper(c),
      im = new THREE.InstancedMesh(geo, [m, m], leaves.filter(l => l.col === k).length);
    im.userData.live = true; // (moves: never glued with the set's still paper)
    im.receiveShadow = true;
    im.castShadow = false;
    im.frustumCulled = false;
    S.root.add(im);
    return im;
  });
  const slot = leaves.map(l => leaves.filter(o => o.col === l.col).indexOf(l));
  // the mound under each pile: a low dome of brown paper that sinks as its leaves are kicked away
  const mounds = piles.map(([px, pz, n]) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 6, 0, 6.283, 0, Math.PI / 2), paper('#b37a4f'));
    m.position.set(px, ground(px, pz) - 0.01, pz);
    m.scale.set(0.5, 0.16, 0.36);
    m.receiveShadow = true;
    m.userData.live = true;
    S.root.add(m);
    return { m, n, px, pz };
  });
  const o = new THREE.Object3D();
  const draw = () => {
    leaves.forEach((l, i) => {
      o.position.set(l.x, l.y, l.z);
      o.rotation.set(l.rx, l.ry, l.rz);
      o.scale.setScalar(l.s);
      o.updateMatrix();
      meshes[l.col].setMatrixAt(slot[i], o.matrix);
    });
    for (const im of meshes) im.instanceMatrix.needsUpdate = true;
    for (const p of mounds) {
      const left = leaves.filter(l => !l.flying && Math.hypot((l.x - p.px) / 0.7, (l.z - p.pz) / 0.5) < 1).length;
      const k = Math.min(1, left / (p.n * 0.8));
      p.m.scale.set(0.5 * k, 0.15 * k * k + 0.001, 0.36 * k);
      p.m.visible = k > 0.05;
    }
  };
  draw();

  // who kicks: her, the unicorn on its own feet, her sister when she is out playing. Each one's last spot gives its speed
  const last = new Map();
  let rustle = 0,
    kicks = 0;
  const kick = (l, dx, dz, speed) => {
    const hard = Math.min(1, speed / 2.2),
      side = (R() - 0.5) * 1.4,
      up = 1.4 + R() * 1.3 + (l.y - ground(l.x, l.z)) * 5;
    l.flying = true;
    l.vx = dx * (0.5 + R() * 1.1) * (0.6 + hard) - dz * side;
    l.vz = dz * (0.5 + R() * 1.1) * (0.6 + hard) + dx * side;
    l.vy = up * (0.7 + 0.5 * hard);
    l.spin = [(R() - 0.5) * 14, (R() - 0.5) * 8, (R() - 0.5) * 12];
    kicks++;
  };
  return {
    state: () => ({
      flying: leaves.filter(l => l.flying).length,
      kicks,
      piles: piles.map(([x, z]) => S.at([x, z])),
      left: mounds.map(p => p.m.scale.y),
      leaves: leaves.map(l => [+l.x.toFixed(2), +l.z.toFixed(2)])
    }),
    step({ dt }) {
      dt = Math.min(dt, 0.05);
      const [ox, oz] = S.at([0, 0]);
      const zus = S.zus?.();
      const movers = [S.girl, S.uni, zus && zus.out ? zus : null].filter(Boolean);
      let moved = false,
        kicked = 0;
      rustle -= dt;
      for (const f of movers) {
        const x = f.x - ox,
          z = f.z - oz,
          was = last.get(f);
        last.set(f, [x, z]);
        if (!was || !dt) continue;
        const dx = x - was[0],
          dz = z - was[1],
          d = Math.hypot(dx, dz),
          speed = d / dt;
        // (a jump in place, a ride or a cut: not a step through the leaves)
        if (speed < 0.35 || speed > 9 || Math.abs(f.y - ground(x, z)) > 0.35) continue;
        const reach = f === S.uni ? 0.42 : 0.3;
        for (const l of leaves) {
          if (l.flying || Math.abs(l.x - x) > reach || Math.abs(l.z - z) > reach) continue;
          if (Math.hypot(l.x - x, l.z - z) > reach) continue;
          kick(l, dx / d, dz / d, speed);
          kicked++;
        }
      }
      if (kicked && rustle <= 0) {
        S.sfx.rustle();
        rustle = 0.35;
      }
      for (const l of leaves) {
        if (!l.flying) continue;
        moved = true;
        l.ph += dt;
        // paper in the air: it rises on the kick, slows hard, and comes down slowly, rocking side to side as it goes
        l.vy -= 4.5 * dt;
        const drag = Math.exp(-2.2 * dt);
        l.vx *= drag;
        l.vz *= drag;
        if (l.vy < -0.55) l.vy = -0.55 - 0.1 * Math.sin(l.ph * 2.3);
        const sway = l.vy < 0 ? Math.sin(l.ph * 4.2) * 0.55 : 0;
        const nx = l.x + (l.vx + sway * Math.cos(l.rz)) * dt,
          nz = l.z + (l.vz + sway * Math.sin(l.rz)) * dt;
        if (free(nx, nz)) {
          l.x = nx;
          l.z = nz;
        } else {
          l.vx *= -0.3;
          l.vz *= -0.3;
        }
        l.y += l.vy * dt;
        const spinDown = l.vy < 0 ? 0.6 : 1;
        l.rx += l.spin[0] * dt * spinDown;
        l.ry += l.spin[1] * dt * spinDown;
        l.rz += l.spin[2] * dt * spinDown;
        const floor = ground(l.x, l.z) + 0.012;
        if (l.vy < 0 && l.y <= floor) {
          // it settles flat, as paper does, at whatever turn it came down with
          l.y = floor + R() * 0.006;
          l.flying = false;
          l.rx = -Math.PI / 2 + (R() - 0.5) * 0.3;
          l.ry = (R() - 0.5) * 0.2;
        }
      }
      if (moved || kicked) draw();
    }
  };
}
