// Rain (Oscar, 2026-12-03: "the girls love splashing in puddles in real life so a rain mode would be nice", then "do
// rain"). It is weather, not chosen (weather.js: a shower now and then, or the little cloud she taps). In the rain
// (Claude's ideas from here on):
//   the light goes grey and soft, grey paper clouds are let down on their threads, and paper drops fall round her
//   (snowflakes on the snow island; nothing on the moon, nor indoors), with a soft hiss of rain under the island's chord;
//   puddles fill at three open flat spots of each island (picked from its map: on a path or a lawn, all of it on the one
//   card, a step from any edge, well away from trees, walls, doors and people, and looked at from the camera), rings rippling on them where the drops land. On the candy
//   island they are pink lemonade;
//   she jumps in one and it splashes: the higher she came down from, the bigger the splash (a tap hop, a jump off the
//   trampoline, a landing on her unicorn from the sky), and a big one makes whoever stands close hop; walking through,
//   little splashes at her feet. Her unicorn and her sister splash too;
//   the ducks love it: they hop and quack now and then;
//   when it stops, a paper rainbow is let down behind the islands for a while (paper.js, with the clouds).
// The puddles dry up slowly after the rain (half a minute or so), so there is time to jump in them in the sun.
//
// Walking through a puddle (Oscar 2026-12-17: the girls floss now when tapped, so "it feels as if there is no interaction
// with it. this thing with the leaves is so nice im sure you can come up with something equally awesome for the water
// puddles"; all of what follows is Claude's): stepping in throws up a crown of paper drops, every step after it a few
// more, each one a real little drop that arcs up and falls back (a ring where it lands on the water, a dark wet spot on
// the ground); a ring runs out over the water from every step; out of the puddle her feet leave wet prints for a few
// steps, which dry and shrink away. Flossing in a puddle splashes at every swing. A leaf from the forest's piles that
// lands in a puddle floats and bobs (leafpile.js, through S.puddle).
import { THREE } from './kit.js';
import { FLOSS } from './kids.js';
import { ORIGIN } from './lands.js';

/** where the puddles are, in the world's measure: [x, z] (each about 1.5 across) */
export const PUDDLES = {
  dorp: [
    [-7.79, 9.98],
    [-2.39, 4.58],
    [1.81, 10.58]
  ],
  bos: [
    [23.18, -29.7],
    // (on the fawn's orchard lawn, in full view; it lay by the entrance's leaf piles, too close: Oscar 2026-12-17)
    [15.2, -37.6],
    [-14.4, -26.7]
  ],
  wei: [
    [102.65, 1.93],
    [68.95, 1.9],
    [77.0, 2.4]
  ], // (the basin under the mountain, the farm's south slope, the lawn before the gorge)
  strand: [
    [67.65, 34.13],
    [65.35, 35.83],
    [61.31, 34.33]
  ],
  regenboog: [
    [153.05, 77.83],
    [159.65, 71.73],
    [138.85, 77.33]
  ],
  kasteel: [
    // (from the island's own middle: it has moved more than once)
    [ORIGIN.kasteel[0] - 13.15, ORIGIN.kasteel[1] + 11.87],
    [ORIGIN.kasteel[0] - 5.55, ORIGIN.kasteel[1] - 17.03],
    [ORIGIN.kasteel[0] + 7.55, ORIGIN.kasteel[1] - 12.33]
  ]
};
const R = 0.72; // (a puddle's radius, about: its blob is drawn round this)
const WATER = { regenboog: ['#f6b3cc', '#e98fb0'] },
  BLUE = ['#9cc3cf', '#7aa6b6'];
/** where no rain falls (no sky: the moon has none, the sea's floor is under water) */
const DRY = new Set(['maan', 'diepzee', 'duik', 'duikboot-binnen']);

/** a drop's picture: a little paper teardrop, white edged (or a snowflake) */
function dropTex(snow) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  if (snow) {
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.arc(32, 32, 15, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#dfe9f0';
    g.lineWidth = 3;
    g.stroke();
  } else {
    g.beginPath();
    g.moveTo(32, 2);
    g.bezierCurveTo(37, 28, 40, 44, 40, 52);
    g.arc(32, 52, 8, 0, Math.PI);
    g.bezierCurveTo(24, 44, 27, 28, 32, 2);
    g.fillStyle = '#8fbfd6';
    g.fill();
    g.strokeStyle = '#f7fbfc';
    g.lineWidth = 4;
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** one puddle's paper shape: a soft blob, never quite round */
function blobShape(r, seed) {
  const s = new THREE.Shape(),
    n = 22;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2,
      k = 1 + 0.12 * Math.sin(a * 3 + seed) + 0.07 * Math.sin(a * 5 + seed * 2.3),
      x = Math.cos(a) * r * k * 1.25,
      y = Math.sin(a) * r * k * 0.85;
    if (i) s.lineTo(x, y);
    else s.moveTo(x, y);
  }
  return s;
}

/** S: { scene, camera, girl, uni, zus, figures, sets(), set(), heightAt, topAt, confetti, sfx, audio(), circleGeo } */
export function rainWorld(S) {
  const drops = { rain: null, snow: null },
    N = 1600;
  let roof = null,
    rain = 0, // how hard it rains now (0..1, eased)
    wet = 0, // how full the puddles are (0..1: fills in the rain, dries slowly after)
    hiss = null,
    duckT = 3;
  const mkDrops = snow => {
    const pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 22;
      pos[i * 3 + 1] = Math.random() * 9;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 16;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const p = new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        map: dropTex(snow),
        size: snow ? 0.22 : 0.42,
        transparent: true,
        depthWrite: false,
        alphaTest: 0.15,
        opacity: 0
      })
    );
    p.frustumCulled = false;
    p.visible = false;
    p.renderOrder = 2;
    S.scene.add(p);
    return p;
  };
  /** every puddle of the sets that exist now: { x, z, y, g, rings } (made with their set, gone with it) */
  const pools = new Map(); // set -> puddles
  function makePools(q) {
    const list = PUDDLES[q.name];
    if (!list) return [];
    const [c1, c2] = WATER[q.name] || BLUE;
    return list.map(([x, z], i) => {
      const g = new THREE.Group(),
        shape = blobShape(R, i * 1.7 + x),
        rim = new THREE.Mesh(
          new THREE.ShapeGeometry(blobShape(R * 1.08, i * 1.7 + x)),
          new THREE.MeshStandardMaterial({ color: c2, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2 })
        ),
        top = new THREE.Mesh(
          new THREE.ShapeGeometry(shape),
          new THREE.MeshStandardMaterial({
            color: c1,
            roughness: 0.2,
            metalness: 0.05,
            polygonOffset: true,
            polygonOffsetFactor: -4
          })
        ),
        // (a sliver of sky caught in it)
        glint = new THREE.Mesh(
          new THREE.ShapeGeometry(blobShape(R * 0.28, i + 4)),
          new THREE.MeshBasicMaterial({ color: '#f4f8f8', polygonOffset: true, polygonOffsetFactor: -6 })
        );
      rim.rotation.x = top.rotation.x = glint.rotation.x = -Math.PI / 2;
      rim.receiveShadow = top.receiveShadow = true;
      top.position.y = 0.004;
      glint.position.set(R * 0.45, 0.008, -R * 0.25);
      g.add(rim, top, glint);
      const rings = [0, 1, 2].map(() => {
        const m = new THREE.Mesh(
          new THREE.RingGeometry(0.8, 1, 20),
          new THREE.MeshBasicMaterial({ color: '#f4f8f8', transparent: true, opacity: 0, depthWrite: false })
        );
        m.rotation.x = -Math.PI / 2;
        m.position.y = 0.012;
        m.userData = { t: Math.random(), x: 0, z: 0 };
        g.add(m);
        return m;
      });
      g.visible = false;
      g.scale.setScalar(0.001);
      S.scene.add(g);
      return { x, z, y: null, g, rings, splashT: 0 };
    });
  }
  const inPool = (x, z) => {
    if (wet < 0.25) return null;
    for (const list of pools.values())
      for (const p of list) {
        const dx = (x - p.x) / (R * 1.2 * wet),
          dz = (z - p.z) / (R * 0.8 * wet);
        if (dx * dx + dz * dz < 1) return p;
      }
    return null;
  };
  /** a splash at x, z of a fall from `h` high (0: a step) */
  const stats = { splashes: 0, last: 0, steps: 0, drops: 0, prints: 0, swings: 0 };
  function splash(p, x, z, h) {
    const k = Math.min(1, h / 2.2),
      y = (p.y ?? 0) + 0.05;
    S.confetti(x, y, z + 0.05, colsOf(p), Math.round(5 + 26 * k), S.circleGeo, 1.4 + 3.4 * k);
    throwDrops(p, x, p.y ?? 0, z, Math.round(10 + 24 * k), 2.6 + 3 * k);
    S.sfx.splash(0.35 + 0.9 * k);
    stats.splashes++;
    stats.last = k;
    // (the ring that runs out over the water)
    const r = p.rings[0];
    r.userData = { t: 0, x: x - p.x, z: z - p.z, big: 0.4 + 1.2 * k };
    // a big one: whoever stands close gets wet and hops
    if (k > 0.45)
      for (const f of S.figures)
        if (f !== S.girl && f.g.visible && Math.hypot(f.x - x, f.z - z) < 1.6 * k + 0.6 && !f.thing) f.hopV = 2.4;
  }
  const SEA_DROPS = ['#bfe4ed', '#bfe4ed', '#86c4d6'];
  const colsOf = p => (WATER[p.set] ? ['#f6b3cc', '#fde4ee', '#e98fb0'] : ['#9cc3cf', '#e9f3f6', '#7aa6b6']);

  // ---- the paper drops thrown up by feet: little discs of paper, white edged, that turn to the camera as they fly
  const ND = 120,
    dropGeo = new THREE.CircleGeometry(0.05, 9),
    rimGeo = new THREE.CircleGeometry(0.066, 9),
    dropIn = new THREE.InstancedMesh(
      dropGeo,
      new THREE.MeshStandardMaterial({ roughness: 0.45, polygonOffset: true, polygonOffsetFactor: -2 }),
      ND
    ),
    dropRim = new THREE.InstancedMesh(rimGeo, new THREE.MeshStandardMaterial({ color: '#f7fbfc', roughness: 0.8 }), ND);
  for (const m of [dropIn, dropRim]) {
    m.frustumCulled = false;
    m.count = 0;
    m.renderOrder = 3;
    S.scene.add(m);
  }
  const flying = [],
    DC = new THREE.Color(),
    DO = new THREE.Object3D(),
    NEARER = new THREE.Vector3();
  /** n drops from x, y, z, thrown up `up` hard, a little the way `dx, dz` (a step's way) */
  function throwDrops(p, x, y, z, n, up, dx = 0, dz = 0) {
    toss(colsOf(p), x, y, z, n, up, dx, dz);
  }
  /** the same drops wherever there is water (`sea`: this big, closer together; they fall back into it and leave no mark) */
  function toss(cols, x, y, z, n, up, dx, dz, sea = 0) {
    for (let i = 0; i < n && flying.length < ND; i++) {
      const a = Math.random() * Math.PI * 2,
        out = (0.5 + Math.random() * 1.3) * (sea ? 0.45 : 1);
      flying.push({
        x: x + Math.cos(a) * 0.08,
        y: y + 0.03,
        z: z + Math.sin(a) * 0.06,
        vx: Math.cos(a) * out + dx * 0.8,
        vz: Math.sin(a) * out * 0.7 + dz * 0.8,
        vy: up * (0.6 + Math.random() * 0.6),
        floor: y,
        sea,
        s: (0.7 + Math.random() * 0.7) * (sea || 1),
        col: cols[i % 3 === 1 ? 2 : 0]
      });
    }
    stats.drops += n;
  }
  function stepDrops(dt) {
    for (let i = flying.length - 1; i >= 0; i--) {
      const d = flying[i];
      d.vy -= 9 * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.z += d.vz * dt;
      if (d.vy < 0 && d.y <= d.floor) {
        flying.splice(i, 1);
        if (d.sea) continue;
        const p = inPool(d.x, d.z);
        if (p) ripple(d.x, p.y, d.z, 0.12 + 0.06 * d.s, 0.6);
        else spot(d.x, d.floor, d.z, 0.35 * d.s, Math.random() * 6.3, 2.5);
      }
    }
    const q = S.camera.quaternion;
    flying.forEach((d, i) => {
      DO.position.set(d.x, d.y, d.z);
      DO.quaternion.copy(q);
      DO.scale.set(d.s * 0.85, d.s * (1 + Math.min(0.6, Math.abs(d.vy) * 0.12)), d.s);
      DO.updateMatrix();
      dropRim.setMatrixAt(i, DO.matrix);
      // (the blue a hair before its white rim, towards the camera: in one plane they flickered through each other)
      DO.position.addScaledVector(NEARER.set(0, 0, 1).applyQuaternion(q), 0.02);
      DO.updateMatrix();
      dropIn.setMatrixAt(i, DO.matrix);
      dropIn.setColorAt(i, DC.set(d.col));
    });
    dropIn.count = dropRim.count = flying.length;
    dropIn.instanceMatrix.needsUpdate = dropRim.instanceMatrix.needsUpdate = true;
    if (dropIn.instanceColor) dropIn.instanceColor.needsUpdate = true;
  }

  // ---- rings running out over the water (from a step, a landing drop): a few of them, used in turn
  const ripples = Array.from({ length: 18 }, () => {
    const m = new THREE.Mesh(
      new THREE.RingGeometry(0.86, 1, 24),
      new THREE.MeshBasicMaterial({ color: '#f4f8f8', transparent: true, opacity: 0, depthWrite: false })
    );
    m.rotation.x = -Math.PI / 2;
    m.visible = false;
    m.renderOrder = 2;
    S.scene.add(m);
    return { m, t: 1, size: 0, dur: 1 };
  });
  let nextRipple = 0;
  function ripple(x, y, z, size, dur = 0.9) {
    const r = ripples[nextRipple++ % ripples.length];
    Object.assign(r, { t: 0, size, dur });
    r.m.position.set(x, y + 0.014, z);
    r.m.visible = true;
  }
  function stepRipples(dt) {
    for (const r of ripples) {
      if (!r.m.visible) continue;
      r.t += dt / r.dur;
      if (r.t >= 1) {
        r.m.visible = false;
        continue;
      }
      const k = 1 - (1 - r.t) * (1 - r.t),
        s = r.size * (0.15 + 0.85 * k);
      r.m.scale.set(s * 1.25, s, 1);
      r.m.material.opacity = 0.85 * (1 - r.t);
    }
  }

  // ---- wet prints and spots on the ground: dark, a little shiny; they dry by shrinking away
  const NP = 64,
    printGeo = new THREE.CircleGeometry(0.12, 10);
  printGeo.rotateX(-Math.PI / 2);
  const prints = new THREE.InstancedMesh(
      printGeo,
      new THREE.MeshStandardMaterial({
        color: '#2b403c',
        roughness: 0.3,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -3
      }),
      NP
    ),
    laid = [];
  prints.frustumCulled = false;
  prints.count = 0;
  prints.receiveShadow = true;
  S.scene.add(prints);
  /** a wet mark: size (1: a foot), its turn, and how long it takes to dry; long: a foot's length to its width */
  function spot(x, y, z, size, ang, life, long = 1) {
    if (laid.length >= NP) laid.shift();
    laid.push({ x, y: y + 0.01, z, size, ang, life, age: 0, long });
    stats.prints++;
  }
  function stepPrints(dt) {
    for (let i = laid.length - 1; i >= 0; i--) if ((laid[i].age += dt) >= laid[i].life) laid.splice(i, 1);
    laid.forEach((w, i) => {
      const k = Math.sqrt(1 - w.age / w.life);
      DO.position.set(w.x, w.y, w.z);
      DO.rotation.set(0, w.ang, 0);
      DO.scale.set(w.size * k, 1, w.size * k * w.long);
      DO.updateMatrix();
      prints.setMatrixAt(i, DO.matrix);
    });
    prints.count = laid.length;
    prints.instanceMatrix.needsUpdate = true;
  }

  /** who can splash: she, her unicorn, her sister; each remembers how high it came down from */
  const air = new Map();
  function splashers(dt) {
    for (const f of [S.girl, S.uni, S.zus()]) {
      if (!f || !f.g.visible || f.swimming) continue;
      const ground = S.heightAt(f.x, f.z, f) ?? f.y,
        h = f.y + (f.lift || 0) + (f.hop || 0) - ground;
      let a = air.get(f);
      if (!a)
        air.set(
          f,
          (a = { peak: 0, up: false, stepT: 0, was: null, wet: 0, lx: f.x, lz: f.z, gone: 0, side: 1, swing: -1 })
        );
      const pool = inPool(f.x, f.z),
        uni = f === S.uni,
        mx = f.x - a.lx,
        mz = f.z - a.lz,
        moved = Math.hypot(mx, mz);
      a.lx = f.x;
      a.lz = f.z;
      // (a door, a ride, a cut: no prints across the gap)
      const walked = moved > 0 && moved < 0.5;
      if (h > 0.08) {
        a.up = true;
        a.peak = Math.max(a.peak, h);
        continue;
      }
      if (a.up && h < 0.03) {
        a.up = false;
        const p = inPool(f.x, f.z);
        if (p) splash(p, f.x, f.z, a.peak);
        a.peak = 0;
      }
      const ux = moved ? mx / moved : 0,
        uz = moved ? mz / moved : 0,
        speed = moved / Math.max(dt, 1e-3);
      // stepping in: a crown of drops and a ring out over the water
      if (pool && !a.was && walked) {
        throwDrops(pool, f.x, pool.y ?? 0, f.z, uni ? 26 : 22, 3 + Math.min(1.5, speed * 0.4), ux, uz);
        ripple(f.x, pool.y ?? 0, f.z, 0.55, 1.1);
        S.sfx.splash(0.4);
        stats.steps++;
      }
      a.was = pool;
      // walking through: every step a few drops and its own ring
      a.stepT -= dt;
      if (f.walking && pool && a.stepT <= 0) {
        a.stepT = uni ? 0.22 : 0.28;
        stats.steps++;
        throwDrops(pool, f.x, pool.y ?? 0, f.z, 8, 2.4 + Math.min(1.2, speed * 0.35), ux, uz);
        ripple(f.x + ux * 0.1, pool.y ?? 0, f.z + uz * 0.1, 0.38, 0.9);
        if (Math.random() < 0.6) S.sfx.splash(0.2);
      }
      if (pool) a.wet = uni ? 10 : 7;
      // out of it: wet prints for a few steps (hers left and right of her way, the unicorn's round hooves)
      if (walked) a.gone += moved;
      else if (moved) a.gone = 0;
      if (!pool && a.wet > 0 && a.gone > (uni ? 0.24 : 0.3) && moved) {
        a.gone = 0;
        a.side = -a.side;
        const off = (uni ? 0.09 : 0.06) * a.side;
        spot(
          f.x - uz * off,
          f.y,
          f.z + ux * off,
          (uni ? 0.85 : 0.75) * (0.55 + 0.45 * (a.wet / (uni ? 10 : 7))),
          Math.atan2(ux, uz),
          5 + a.wet * 0.4,
          uni ? 1 : 1.6
        );
        a.wet--;
      }
      // flossing in a puddle: a splash at every swing, out to both sides
      if (pool && f.poseName === 'floss' && f.flossF !== a.swing) {
        a.swing = f.flossF;
        if (f.flossF % (FLOSS / 2) === 0) {
          const side = f.flossF === 0 ? -1 : 1;
          throwDrops(pool, f.x + side * 0.08, pool.y ?? 0, f.z, 14, 3, side * 0.9, 0);
          ripple(f.x + side * 0.1, pool.y ?? 0, f.z, 0.5, 1);
          S.sfx.splash(0.3);
          stats.swings++;
        }
      } else if (f.poseName !== 'floss') a.swing = -1;
    }
    stepDrops(dt);
    stepRipples(dt);
    stepPrints(dt);
  }
  function startHiss() {
    const a = S.audio();
    if (!a || hiss) return;
    const len = a.sampleRate * 3,
      buf = a.createBuffer(1, len, a.sampleRate),
      d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    for (let i = 0; i < 2000; i++) {
      const k = i / 2000;
      d[i] *= k;
      d[len - 1 - i] *= k;
    }
    const src = a.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const hp = a.createBiquadFilter(),
      lp = a.createBiquadFilter(),
      g = a.createGain();
    hp.type = 'highpass';
    hp.frequency.value = 900;
    lp.type = 'lowpass';
    lp.frequency.value = 4200;
    g.gain.value = 0;
    src.connect(hp);
    hp.connect(lp);
    lp.connect(g);
    g.connect(a.destination);
    src.start();
    hiss = { g, a };
  }
  return {
    get rain() {
      return rain;
    },
    get wet() {
      return wet;
    },
    /** (for tests) how many splashes, and the last one's size (0..1) */
    stats: () => ({ ...stats }),
    inPool,
    /** a few drops thrown up from open water, `y` its height: a swimmer's hands and feet, an oar, a bow.
     *  `size`: larger where the camera is further off (the boat) */
    drops: (x, y, z, n, up = 1.6, dx = 0, dz = 0, size = 0.78) => toss(SEA_DROPS, x, y, z, n, up, dx, dz, size),
    /** the last drop has fallen: no more rain from here on, the puddles still there */
    dry() {
      rain = 0;
    },
    /** a roof over [x0, z0, x1, z1] (the world's measure): no drop falls under it. Asked for every frame, by a film that looks in */
    under(r) {
      roof = r;
    },
    /** (for tests) rain and puddles at once */
    now(on) {
      rain = wet = on ? 1 : 0;
    },
    pools: () => [...pools.values()].flat().map(p => ({ set: p.set, x: p.x, z: p.z, y: p.y, shown: p.g.visible })),
    /** target: 1 while it rains; outdoors: false where no rain falls */
    step(dt, target) {
      rain += (target - rain) * Math.min(1, dt * 0.9);
      wet = Math.max(0, Math.min(1, wet + (rain > 0.5 ? dt / 5 : -dt / 35)));
      const here = S.set(),
        out = !!here && !!here.seaAsk && !DRY.has(here.name),
        snow = here && here.name === 'sneeuw';
      // the drops fall in a box round her, and start again at its top
      for (const kind of ['rain', 'snow']) {
        const want = rain > 0.02 && out && (kind === 'snow') === !!snow;
        if (!want && !drops[kind]) continue;
        const p = drops[kind] || (drops[kind] = mkDrops(kind === 'snow'));
        p.visible = want;
        if (!want) continue;
        // (it begins with single drops, and thins out to them again)
        p.material.opacity = Math.min(1, 0.55 + rain * 0.75);
        p.geometry.setDrawRange(0, Math.ceil(N * Math.min(1, rain * 1.2) ** 1.5));
        p.position.set(S.girl.x, (S.girl.y || 0) - 0.5, S.girl.z);
        const a = p.geometry.attributes.position,
          v = a.array,
          fall = kind === 'snow' ? 1.1 : 8.5;
        for (let i = 0; i < N; i++) {
          // (under the roof: this one is not seen until it starts again at the top)
          if (roof && v[i * 3 + 1] < 4) {
            const wx = p.position.x + v[i * 3],
              wz = p.position.z + v[i * 3 + 2];
            if (wx > roof[0] && wx < roof[2] && wz > roof[1] && wz < roof[3]) v[i * 3 + 1] = -1;
          }
          v[i * 3 + 1] -= fall * dt * (0.8 + (i % 7) * 0.06);
          if (kind === 'snow') v[i * 3] += Math.sin((v[i * 3 + 1] + i) * 1.3) * dt * 0.3;
          else v[i * 3] -= dt * 0.6; // (a little slant in the wind)
          if (v[i * 3 + 1] < 0) {
            v[i * 3 + 1] += 9;
            v[i * 3] = (Math.random() - 0.5) * 22;
            v[i * 3 + 2] = (Math.random() - 0.5) * 16;
          }
        }
        a.needsUpdate = true;
      }
      // the puddles of the sets that exist: made with them, gone with them
      const live = new Set(S.sets());
      for (const [q, list] of pools)
        if (!live.has(q)) {
          for (const p of list) {
            S.scene.remove(p.g);
            p.g.traverse(o => {
              if (o.geometry) o.geometry.dispose();
              if (o.material) o.material.dispose();
            });
          }
          pools.delete(q);
        }
      for (const q of live)
        if (!pools.has(q) && PUDDLES[q.name])
          pools.set(
            q,
            makePools(q).map(p => ({ ...p, set: q.name }))
          );
      for (const list of pools.values())
        for (const p of list) {
          if (p.y === null) {
            const h = S.heightAt(p.x, p.z);
            if (h === null || h === undefined) continue;
            p.y = S.topAt(p.x, p.z, h) + 0.012;
            p.g.position.set(p.x, p.y, p.z);
          }
          const s = Math.max(0.001, wet);
          p.g.visible = wet > 0.02;
          p.g.scale.set(s, 1, s);
          // rings where the drops land (and the big one of a splash)
          p.rings.forEach((m, i) => {
            const u = m.userData;
            u.t += dt * (u.big ? 1.3 : 1.6);
            if (u.t >= 1) {
              if (u.big) u.big = 0;
              if (rain < 0.3) {
                m.material.opacity = 0;
                return;
              }
              u.t = 0;
              const a = Math.random() * Math.PI * 2,
                r = Math.random() * 0.6;
              u.x = Math.cos(a) * r * R * 1.1;
              u.z = Math.sin(a) * r * R * 0.7;
            }
            const size = (u.big || 0.16) * (0.2 + u.t);
            m.position.set(u.x / s, 0.012, u.z / s);
            m.scale.set(size / s, size / s, 1);
            m.material.opacity = (1 - u.t) * (u.big ? 0.9 : 0.6 * rain);
          });
        }
      splashers(dt);
      // the ducks are happy: one hops and quacks now and then
      if (rain > 0.6 && out) {
        duckT -= dt;
        if (duckT <= 0) {
          duckT = 2.5 + Math.random() * 4;
          const ducks = S.figures.filter(
            f => /^eend/.test(f.name) && f.g.visible && Math.hypot(f.x - S.girl.x, f.z - S.girl.z) < 12
          );
          const d = ducks[Math.floor(Math.random() * ducks.length)];
          if (d) {
            d.hopV = 2.6;
            S.sfx.quack();
          }
        }
      }
      // the hiss of the rain, outdoors
      if (rain > 0.01) startHiss();
      if (hiss) hiss.g.gain.setTargetAtTime(out ? rain * 0.028 : rain * 0.006, hiss.a.currentTime, 0.6);
    }
  };
}
