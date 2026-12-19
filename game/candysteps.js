import { THREE, paper, rng } from './kit.js';

// All four play on contact. Keep the walking surface clear, even while the sweets swell back up.
export function candySteps(S) {
  const rand = rng(918),
    [ox, oz] = S.at([0, 0]);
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

  // A scalloped raspberry jelly. Each footfall sends a crest across the whole surface.
  const jelly = patch('jelly', 10, 0.006, 15.7);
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
    pos.setXYZ(i, x * scallop * 1.65, h, z * scallop * 1.3);
    rest.push(h);
    const shine = (x + 0.42) ** 2 + 5 * (z + 0.54) ** 2 < 0.055;
    colors.push(
      ...new THREE.Color(shine ? '#fff1ed' : r > 0.91 ? '#c33767' : r > 0.81 ? '#ff94ad' : '#f55485').toArray()
    );
  }
  surface.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const top = piece(jelly, surface, '#ffffff');
  top.material = top.material.clone();
  top.material.vertexColors = true;
  top.material.roughness = 0.33;
  // The figures are upright paper cards. Keep a flat patch under each set of feet
  // so a wave never cuts across the unicorn's legs, even when she stops mid-stride.
  const footprints = new Map();
  function ripple(dt) {
    const sister = S.zus?.();
    const near = [];
    for (const f of [S.girl, S.uni, sister?.out && sister]) {
      if (!f || f.away) continue;
      const x = f.x - ox - jelly.position.x,
        z = f.z - oz - jelly.position.z;
      if (Math.abs(f.y || 0) > 0.35 || Math.abs(x) > 2.7 || Math.abs(z) > 2.4) {
        footprints.delete(f);
        continue;
      }
      near.push({ x, z });
      const prev = footprints.get(f);
      if ((x / 1.65) ** 2 + (z / 1.3) ** 2 < 1 && (!prev || Math.hypot(x - prev.x, z - prev.z) > 0.52)) {
        waves.push({ x, z, t: 0 });
        footprints.set(f, { x, z });
      }
    }
    if (!waves.length && !near.length && !top.userData.deformed) return;
    top.userData.deformed = near.length > 0;
    for (const w of waves) w.t += dt;
    while (waves.length && waves[0].t >= 1.4) waves.shift();
    for (let i = 0; i < pos.count; i++) {
      let dy = 0;
      for (const w of waves) {
        const age = w.t - Math.hypot(pos.getX(i) - w.x, pos.getZ(i) - w.z) / 3.7;
        if (age > 0) dy -= Math.sin(17 * age) * Math.exp(-4 * age) * (1 - w.t / 1.4);
      }
      let clearance = 1;
      for (const foot of near) {
        const d = Math.hypot(pos.getX(i) - foot.x, pos.getZ(i) - foot.z);
        clearance = Math.min(clearance, Math.max(0, (d - 0.65) / 0.38));
      }
      pos.setY(i, rest[i] * clearance * (1 + Math.tanh(2.4 * dy)));
      const light = 1 + 0.65 * Math.tanh(3 * dy);
      surface.attributes.color.setXYZ(i, colors[i * 3] * light, colors[i * 3 + 1] * light, colors[i * 3 + 2] * light);
    }
    surface.attributes.color.needsUpdate = true;
    pos.needsUpdate = true;
    surface.computeVertexNormals();
  }

  const steps = patch('marshmallows', 13.22, 0, 11.5);
  const pillow = new THREE.LatheGeometry(
    [
      [0, 0],
      [0.38, 0],
      [0.46, 0.06],
      [0.47, 0.21],
      [0.44, 0.28],
      [0.36, 0.32],
      [0, 0.33]
    ].map(([r, h]) => new THREE.Vector2(r, h)),
    20
  );
  const pads = ['#fff8df', '#ffc0cf', '#fff8df', '#bde8ed', '#fff8df'].map((color, i) => {
    const pad = piece(steps, pillow, color);
    pad.position.set(i - 2, 0, i % 2 ? 0.18 : -0.18);
    return { pad, v: 0 };
  });
  function squish(x, z, dt) {
    for (const p of pads) {
      const { position, scale } = p.pad;
      const under = Math.hypot(position.x - x, position.z - z) < 0.57;
      const target = under ? 0.12 : 1;
      p.v += (target - scale.y) * (under ? 310 : 45) * dt;
      p.v *= Math.exp(-(under ? 21 : 8) * dt);
      scale.y = Math.max(0.09, scale.y + p.v * dt);
      scale.x = scale.z = 1 + 0.17 * (1 - scale.y);
    }
  }

  // Tufts break free from the same low, fluffy clumps that sway as she passes.
  const floss = patch('floss bushes', 10.65, 0.014, 1.1);
  floss.scale.y = 0.68;
  const puff = new THREE.DodecahedronGeometry(1, 1);
  const pinks = ['#ff96c6', '#ffc2dc', '#ffe2ed'];
  const bushes = [-1, 0, 1].map((i, k) => {
    const bush = new THREE.Group();
    bush.position.set(i * 0.65, 0, i * 0.8);
    floss.add(bush);
    for (let j = 0; j < 7; j++) {
      const tuft = piece(bush, puff, pinks[(j + k) % 3]);
      tuft.position.set(0.32 * Math.cos(j), j === 6 ? 0.47 : 0.22 + rand() * 0.1, 0.32 * Math.sin(j));
      tuft.scale.setScalar(0.3 + rand() * 0.11);
    }
    S.glue(bush);
    return { bush, cool: 0 };
  });
  const wisps = Array.from({ length: 36 }, (_, i) => {
    const mesh = piece(floss, puff, pinks[i % 3]);
    mesh.visible = false;
    return { mesh };
  });
  let next = 0;
  function float(x, z, travel, dt) {
    for (const b of bushes) {
      const p = b.bush.position;
      b.cool -= dt;
      if (travel > 0.001 && Math.hypot(x - p.x, z - p.z) < 0.87 && b.cool <= 0) {
        b.cool = 0.32;
        for (let j = 0; j < 7; j++) {
          const w = wisps[next++ % wisps.length];
          w.mesh.visible = true;
          w.mesh.position.set(p.x + rand() - 0.5, 0.45 + rand() * 0.3, p.z + rand() - 0.5);
          Object.assign(w, { t: 0, dx: rand() - 0.5, dz: rand() - 0.5, size: 0.06 + rand() * 0.11 });
        }
      }
      b.bush.scale.y = 1 - 0.34 * Math.max(0, b.cool / 0.32);
    }
    for (const w of wisps) {
      const m = w.mesh;
      if (!m.visible) continue;
      w.t += dt;
      m.position.x += dt * (w.dx + 0.38 * Math.sin(5 * w.t + w.dz * 6));
      m.position.z += dt * w.dz;
      m.position.y += dt * (0.65 + w.size * 3);
      m.rotation.z += dt * w.dx * 5;
      m.scale.setScalar(w.size * Math.max(0, 1 - (w.t / 2.2) ** 2));
      m.visible = w.t < 2.2;
    }
  }

  // A shallow saucer. A gentle inward slope gathers the balls into a new pile each time.
  const dip = patch('loose gumballs', 21.65, 0.014, 3.15);
  piece(dip, new THREE.CylinderGeometry(2.1, 2.14, 0.04, 40), '#98d7d2').position.y = 0.02;
  piece(dip, new THREE.TorusGeometry(2.06, 0.055, 6, 40), '#fff9e6').rotation.x = Math.PI / 2;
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
    return { x: r * Math.cos(i * 2.4), z: r * Math.sin(i * 2.4), u: 0, v: 0 };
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
        if (d >= 0.27 || !d) continue;
        const sep = (0.27 - d) / 2 / d;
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
      if (r > 1.92) {
        const bounce = (1.6 * Math.max(0, a.x * a.u + a.z * a.v)) / (r * r);
        a.u -= bounce * a.x;
        a.v -= bounce * a.z;
        a.x *= 1.92 / r;
        a.z *= 1.92 / r;
      }
      balls.setMatrixAt(i, matrix.makeTranslation(a.x, 0.175, a.z));
    }
    balls.instanceMatrix.needsUpdate = true;
  }

  let lastX, lastZ;
  return ({ dt }) => {
    const x = S.girl.x - ox,
      z = S.girl.z - oz;
    const travel = Math.hypot(x - lastX, z - lastZ);
    lastX = x;
    lastZ = z;
    const grounded = Math.abs(S.girl.y || 0) < 0.35;
    ripple(dt);
    float(grounded ? x - floss.position.x : Infinity, z - floss.position.z, travel, dt);
    const n = Math.max(1, Math.ceil(dt * 90));
    for (let i = 0; i < n; i++) {
      squish(grounded ? x - steps.position.x : Infinity, z - steps.position.z, dt / n);
      roll(x - dip.position.x, z - dip.position.z, dt / n, grounded);
    }
  };
}
