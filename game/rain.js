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
import { THREE } from './kit.js';

/** where the puddles are, in the world's measure: [x, z] (each about 1.5 across) */
export const PUDDLES = {
  dorp: [
    [-7.79, 9.98],
    [-2.39, 4.58],
    [1.81, 10.58]
  ],
  bos: [
    [23.18, -29.7],
    [9.28, -27.3],
    [-14.4, -26.7]
  ],
  wei: [
    [59.87, -6.71],
    [50.27, 0.49],
    [38.87, 11.29]
  ],
  strand: [
    [49.71, 33.73],
    [45.51, 40.33],
    [41.31, 34.33]
  ],
  regenboog: [
    [119.25, 65.2],
    [122.85, 46.0],
    [134.85, 66.4]
  ],
  kasteel: [
    [97.31, -6.94],
    [95.51, 5.66],
    [88.31, -4.54]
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

/** S: { scene, girl, uni, zus, figures, sets(), set(), heightAt, topAt, confetti, sfx, audio(), circleGeo } */
export function rainWorld(S) {
  const drops = { rain: null, snow: null },
    N = 1600;
  let rain = 0, // how hard it rains now (0..1, eased)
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
  const stats = { splashes: 0, last: 0, steps: 0 };
  function splash(p, x, z, h) {
    const k = Math.min(1, h / 2.2),
      y = (p.y ?? 0) + 0.05;
    const cols = WATER[p.set] ? ['#f6b3cc', '#fde4ee', '#e98fb0'] : ['#9cc3cf', '#e9f3f6', '#7aa6b6'];
    S.confetti(x, y, z + 0.05, cols, Math.round(5 + 26 * k), S.circleGeo, 1.4 + 3.4 * k);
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
  /** who can splash: she, her unicorn, her sister; each remembers how high it came down from */
  const air = new Map();
  function splashers(dt) {
    for (const f of [S.girl, S.uni, S.zus()]) {
      if (!f || !f.g.visible || f.swimming) continue;
      const ground = S.heightAt(f.x, f.z, f) ?? f.y,
        h = f.y + (f.lift || 0) + (f.hop || 0) - ground;
      let a = air.get(f);
      if (!a) air.set(f, (a = { peak: 0, up: false, stepT: 0 }));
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
      // walking through: little splashes at her feet
      a.stepT -= dt;
      if (f.walking && a.stepT <= 0) {
        const p = inPool(f.x, f.z);
        if (p) {
          a.stepT = 0.28;
          stats.steps++;
          S.confetti(f.x, (p.y ?? 0) + 0.04, f.z + 0.05, ['#9cc3cf', '#e9f3f6'], 3, S.circleGeo, 1.1);
          if (Math.random() < 0.5) S.sfx.splash(0.18);
        }
      }
    }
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
        p.material.opacity = Math.min(1, rain * 1.3);
        p.position.set(S.girl.x, (S.girl.y || 0) - 0.5, S.girl.z);
        const a = p.geometry.attributes.position,
          v = a.array,
          fall = kind === 'snow' ? 1.1 : 8.5;
        for (let i = 0; i < N; i++) {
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
