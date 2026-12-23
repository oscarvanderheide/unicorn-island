import { THREE, paper, slab, circlePts, whiteEdge } from './kit.js';

export const raspberry = [13, 19.6];
/** the gumball bath: its middle, and how far a ball rolls out from it */
export const BATH = [16.4, 4.3, 1.6];
const jellies = [
  [...raspberry, 2.1, 1.32, '#f55485', '#c33767', '#ff94ad'],
  [-15.6, 13.1, 1.55, 1.25, '#ffab35', '#db6726', '#ffe588'],
  [5.6, 37.9, 1.65, 1.3, '#a279ed', '#7750c3', '#ddbcff']
];

export function candySteps(S, flamingos) {
  const [ox, oz] = S.at([0, 0]);
  function patch(name, x, y, z) {
    const group = new THREE.Group();
    group.name = name;
    group.userData.live = true;
    group.position.set(x, y, z);
    S.root.add(group);
    return group;
  }
  function piece(group, geometry, color) {
    const mesh = new THREE.Mesh(geometry, paper(color));
    group.add(mesh);
    mesh.receiveShadow = mesh.castShadow = true;
    return mesh;
  }

  const falls = []; // where a flamingo sat down just now: one big wave
  const ripples = jellies.map(([cx, cz, rx, rz, fill, edge, lip]) => {
    const jelly = patch('jelly', cx, 0.012, cz);
    const surface = new THREE.RingGeometry(0, 1, 48, 20).rotateX(-Math.PI / 2);
    const pos = surface.attributes.position,
      rest = [],
      colors = [],
      waves = [];
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        z = pos.getZ(i),
        r = Math.hypot(x, z);
      const scallop = 1 + 0.045 * Math.cos(9 * Math.atan2(z, x));
      const h = 0.089 * (1 - r ** 14);
      pos.setXYZ(i, x * scallop * rx, h, z * scallop * rz);
      rest.push(h);
      const shine = (x + 0.42) ** 2 + 5 * (z + 0.54) ** 2 < 0.055;
      colors.push(...new THREE.Color(shine ? '#fff1ed' : r > 0.91 ? edge : r > 0.81 ? lip : fill).toArray());
    }
    surface.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    const top = piece(jelly, surface, '#ffffff');
    top.material = top.material.clone();
    top.material.vertexColors = true;
    top.material.roughness = 0.33;
    // The birds stay in place. Find the triangle under each once, then follow its
    // three moving corners. Their tap-triggered hops are added on top by the game.
    const birds = [];
    for (const f of flamingos) {
      const x = f.x - ox - cx,
        z = f.z - oz - cz;
      if (Math.abs(x) > rx || Math.abs(z) > rz) continue;
      const foot = new THREE.Vector3(x, 0, z),
        triangle = new THREE.Triangle();
      const indices = surface.index.array;
      for (let i = 0; i < indices.length; i += 3) {
        const a = indices[i],
          b = indices[i + 1],
          c = indices[i + 2];
        triangle.a.fromBufferAttribute(pos, a);
        triangle.b.fromBufferAttribute(pos, b);
        triangle.c.fromBufferAttribute(pos, c);
        triangle.a.y = triangle.b.y = triangle.c.y = 0;
        if (!triangle.containsPoint(foot)) continue;
        const w = triangle.getBarycoord(foot, new THREE.Vector3());
        const follow = () => {
          f.floatY = f.y = jelly.position.y + w.x * pos.getY(a) + w.y * pos.getY(b) + w.z * pos.getY(c);
        };
        follow();
        birds.push(follow);
        break;
      }
    }
    // The figures are upright paper cards. Keep a flat patch under each set of feet
    // so a wave never cuts across the unicorn's legs, even when she stops mid-stride.
    const footprints = new Map();
    return function ripple(dt) {
      const sister = S.zus?.();
      const near = [];
      for (const f of [S.girl, S.uni, sister?.out && sister]) {
        if (!f || f.away) continue;
        const x = f.x - ox - jelly.position.x,
          z = f.z - oz - jelly.position.z;
        if (Math.abs(f.y || 0) > 0.35 || Math.abs(x) > rx + 1.05 || Math.abs(z) > rz + 1.05) {
          footprints.delete(f);
          continue;
        }
        near.push({ x, z, f });
        const prev = footprints.get(f);
        if ((x / rx) ** 2 + (z / rz) ** 2 < 1 && (!prev || Math.hypot(x - prev.x, z - prev.z) > 0.52)) {
          waves.push({ x, z, t: 0 });
          footprints.set(f, { x, z });
        }
      }
      for (let i = falls.length - 1; i >= 0; i--) {
        const [x, z] = [falls[i][0] - jelly.position.x, falls[i][1] - jelly.position.z];
        if ((x / rx) ** 2 + (z / rz) ** 2 >= 1) continue;
        falls.splice(i, 1);
        for (const t of [0, -0.18, -0.36]) waves.push({ x, z, t });
      }
      if (!waves.length && !near.length && !top.userData.deformed) return;
      top.userData.deformed = near.length > 0;
      for (const w of waves) w.t += dt;
      while (waves.length && waves[0].t >= 1.4) waves.shift();
      function wave(x, z) {
        let dy = 0;
        for (const w of waves) {
          const age = w.t - Math.hypot(x - w.x, z - w.z) / 3.7;
          if (age > 0) dy -= Math.sin(17 * age) * Math.exp(-4 * age) * (1 - w.t / 1.4);
        }
        return dy;
      }
      // A level patch rises with the wave beneath all four hooves. The stage
      // resets the drawing each frame, keeping hops and walking height independent.
      const pony = near.find(foot => foot.f === S.uni);
      let rise = 0;
      if (pony) {
        const r = Math.hypot(pony.x / rx, pony.z / rz);
        rise = Math.min(1, Math.max(0, (1 - r) * 3)) * 0.089 * (1 + Math.tanh(2.4 * wave(pony.x, pony.z)));
        S.uni.g.position.y += rise;
        if (S.riding()) S.girl.g.position.y += rise;
      }
      for (let i = 0; i < pos.count; i++) {
        const dy = wave(pos.getX(i), pos.getZ(i));
        let clearance = 1,
          support = 0;
        for (const foot of near) {
          const d = Math.hypot(pos.getX(i) - foot.x, pos.getZ(i) - foot.z);
          if (foot === pony) support = Math.min(1, Math.max(0, (0.85 - d) / 0.28));
          clearance = Math.min(clearance, Math.max(0, (d - 0.65) / 0.38));
        }
        pos.setY(i, Math.min(rest[i] * 2, rise * support + rest[i] * clearance * (1 + Math.tanh(2.4 * dy))));
        const light = 1 + 0.65 * Math.tanh(3 * dy);
        surface.attributes.color.setXYZ(i, colors[i * 3] * light, colors[i * 3 + 1] * light, colors[i * 3 + 2] * light);
      }
      for (const follow of birds) follow();
      surface.attributes.color.needsUpdate = true;
      pos.needsUpdate = true;
      surface.computeVertexNormals();
    };
  });
  // The gumball bath, one of the market's rides, before the machine: a round floor with a red rim like the machine's own
  // (set-regenboog.js). A gentle inward slope gathers the balls into a new pile each time.
  for (const [r, h, col] of [
    [BATH[2] + 0.32, 0.05, '#e2525c'],
    [BATH[2] + 0.12, 0.056, '#fff0cc']
  ])
    S.root.add(
      slab(
        circlePts(r, 41, 48).map(([a, b]) => [BATH[0] + a, BATH[1] + b]),
        h,
        h,
        paper(col),
        whiteEdge
      )
    );
  const dip = patch('loose gumballs', BATH[0], 0.056, BATH[1]);
  const palette = ['#fa596e', '#ffbd32', '#6acbc0', '#9168cb', '#fc91bd', '#82b849'];
  const balls = new THREE.InstancedMesh(new THREE.SphereGeometry(0.135, 12, 8), paper('#ffffff').clone(), 60);
  balls.material.roughness = 0.24;
  balls.castShadow = true;
  balls.frustumCulled = false;
  dip.add(balls);
  const matrix = new THREE.Matrix4();
  const pile = Array.from({ length: balls.count }, (_, i) => {
    balls.setColorAt(i, new THREE.Color(palette[i % palette.length]));
    const r = 0.16 * Math.sqrt(i);
    // (big and small, so they lie in a heap and never in rows)
    return { x: r * Math.cos(i * 2.4), z: r * Math.sin(i * 2.4), u: 0, v: 0, r: 0.1 + ((i * 7) % 11) * 0.0065 };
  });
  let settle = 3;
  function roll(x, z, dt, onLawn) {
    if (onLawn && Math.hypot(x, z) < 2.6) settle = 3;
    if (settle <= 0) return;
    settle -= dt;
    for (const b of pile) {
      const dx = b.x - x,
        dz = b.z - z,
        d = Math.hypot(dx, dz);
      const push = onLawn ? (110 * Math.max(0, 0.61 - d)) / Math.max(0.001, d) : 0;
      b.u = (b.u + dt * (push * dx - 4 * b.x)) * Math.exp(-2.2 * dt);
      b.v = (b.v + dt * (push * dz - 4 * b.z)) * Math.exp(-2.2 * dt);
      b.x += dt * b.u;
      b.z += dt * b.v;
    }
    for (let i = 0; i < pile.length; i++) {
      const a = pile[i];
      for (let j = i + 1; j < pile.length; j++) {
        const b = pile[j],
          dx = b.x - a.x,
          dz = b.z - a.z,
          d = Math.hypot(dx, dz);
        const near = a.r + b.r;
        if (d >= near || !d) continue;
        const sep = (near - d) / 2 / d;
        const impulse = (0.8 * Math.max(0, (a.u - b.u) * dx + (a.v - b.v) * dz)) / (d * d);
        a.x -= dx * sep;
        a.z -= dz * sep;
        b.x += dx * sep;
        b.z += dz * sep;
        a.u -= dx * impulse;
        a.v -= dz * impulse;
        b.u += dx * impulse;
        b.v += dz * impulse;
      }
      const r = Math.hypot(a.x, a.z);
      if (r > BATH[2]) {
        const bounce = (1.6 * Math.max(0, a.x * a.u + a.z * a.v)) / (r * r);
        a.u -= bounce * a.x;
        a.v -= bounce * a.z;
        a.x *= BATH[2] / r;
        a.z *= BATH[2] / r;
      }
      balls.setMatrixAt(i, matrix.makeScale(a.r / 0.135, a.r / 0.135, a.r / 0.135).setPosition(a.x, a.r, a.z));
    }
    balls.instanceMatrix.needsUpdate = true;
  }

  const step = ({ dt }) => {
    const x = S.girl.x - ox,
      z = S.girl.z - oz;
    const grounded = Math.abs(S.girl.y || 0) < 0.35;
    for (const ripple of ripples) ripple(dt);
    falls.length = 0;
    const n = Math.max(1, Math.ceil(dt * 90));
    for (let i = 0; i < n; i++) {
      roll(x - dip.position.x, z - dip.position.z, dt / n, grounded);
    }
  };
  /** something sits down in the jelly at x, z (the world's measure) */
  step.fall = (x, z) => falls.push([x - ox, z - oz]);
  return step;
}
