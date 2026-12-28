// Water cut from paper, that moves as water does. Two kinds:
//   ribbon   a stream through the air or down a wall, along any path: a strip with a white cut rim, bulges that travel down it and
//            pale slivers that run along. It begins at the top and ends at the top: the front runs down when it is let go,
//            and when it stops the last of it falls after
//   pool     water behind glass, seen from its side: three sheets of waves one behind the other, with room for a thing to
//            float between them. One row of little springs carries the waves, so what falls in makes a real splash
//            that runs to the sides and back
import { THREE, rng, paper, makePaper, card, circlePts, whiteEdge } from './kit.js';

export const WATER = { deep: '#5fa9b9', mid: '#7cc0ca', light: '#a5d9de', foam: '#f4faf7' };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  wet = c => paper(c, { side: THREE.DoubleSide, extra: { emissive: c, emissiveIntensity: 0.12 } });

/** a mesh of quads whose corners are written anew every frame: `strips` rows of `n` pieces each */
function moving(to, mat, strips, n, lies) {
  const geo = new THREE.BufferGeometry(),
    count = strips * (n + 1) * 2,
    pos = new Float32Array(count * 3),
    uv = new Float32Array(count * 2),
    nor = new Float32Array(count * 3),
    idx = [];
  for (let i = 0; i < count; i++) nor[i * 3 + (lies ? 1 : 2)] = 1;
  for (let s = 0; s < strips; s++)
    for (let i = 0; i < n; i++) {
      const a = (s * (n + 1) + i) * 2;
      // (the side with the light on it: up for what lies down, else towards the camera)
      if (lies) idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      else idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  geo.setIndex(idx);
  // (a finger looks for it within this; it is never big)
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 6);
  const m = new THREE.Mesh(geo, mat);
  m.frustumCulled = false;
  m.castShadow = false;
  m.receiveShadow = true;
  to.add(m);
  return {
    m,
    /** corner `side` (0, 1) of step i in strip s */
    put(s, i, side, x, y, z) {
      const k = (s * (n + 1) + i) * 2 + side;
      pos[k * 3] = x;
      pos[k * 3 + 1] = y;
      pos[k * 3 + 2] = z;
      uv[k * 2] = x;
      uv[k * 2 + 1] = y;
    },
    done() {
      geo.attributes.position.needsUpdate = true;
      geo.attributes.uv.needsUpdate = true;
    }
  };
}

/** o: { w: how wide, seed, speed: how fast it runs (its whole length in a second is 1), flat: it lies down (in a trough) instead of
 *  standing up to the camera, foam: a splash where it lands }. `step(dt, on, path, k)`: path(u) => [x, y, z] from 0, where it
 *  leaves, to 1, where it lands; k: how thick just now */
export function ribbon(to, o = {}) {
  const N = 16,
    D = o.slivers ?? 6,
    R = rng(o.seed || 1),
    g = new THREE.Group(),
    w = o.w || 0.2,
    speed = o.speed || 1.6;
  g.userData.live = g.userData.walkIn = true;
  g.visible = false;
  to.add(g);
  const rim = moving(g, wet(WATER.foam), 1, N, o.flat),
    body = moving(g, wet(o.col || WATER.mid), 1, N, o.flat),
    pale = moving(g, wet('#d5eff0'), D, 4, o.flat),
    sl = Array.from({ length: D }, (_, i) => ({
      u: (i + R() * 0.6) / D,
      side: ((i * 0.618) % 1) - 0.5,
      l: (0.13 + R() * 0.12) * (o.long || 1),
      v: 0.85 + R() * 0.4
    }));
  const foam = o.foam
    ? [-1, 0, 1].map(i => {
        const m = card(
          circlePts(w * (i ? 0.42 : 0.55) * (o.splash || 1), (o.seed || 1) + i + 5, 12).map(([a, b]) => [a, b * 0.62]),
          0.025,
          paper(WATER.foam),
          whiteEdge
        );
        m.castShadow = false;
        g.add(m);
        return m;
      })
    : [];
  let head = 0,
    tail = 0,
    t = R() * 9,
    thick = 1;
  const P = [0, 0, 0],
    nrm = [0, 0, 0];
  /** the point at u, and which way is across there */
  const at = (path, u) => {
    const a = path(Math.max(0, u - 0.02)),
      b = path(Math.min(1, u + 0.02)),
      p = path(u);
    let dx = b[0] - a[0],
      dy = o.flat ? b[2] - a[2] : b[1] - a[1];
    const l = Math.hypot(dx, dy) || 1;
    P[0] = p[0];
    P[1] = p[1];
    P[2] = p[2];
    nrm[0] = -dy / l;
    nrm[1] = o.flat ? 0 : dx / l;
    nrm[2] = o.flat ? dx / l : 0;
  };
  const cross = (m, s, i, c, half, lift) => {
    for (const [side, q] of [
      [0, c - half],
      [1, c + half]
    ])
      m.put(
        s,
        i,
        side,
        P[0] + nrm[0] * q,
        P[1] + nrm[1] * q + (o.flat ? lift : 0),
        P[2] + nrm[2] * q + (o.flat ? 0 : lift)
      );
  };
  return {
    g,
    /** the water has reached the end */
    get lands() {
      return head >= 1 && tail < 0.98;
    },
    get on() {
      return g.visible;
    },
    step(dt, on, path, k = 1) {
      t += dt;
      thick += (k - thick) * Math.min(1, dt * 8);
      if (on) {
        if (tail > 0) {
          // (let go again while the last of it still falls: a new front from the top)
          head = tail >= 0.5 ? 0 : head;
          tail = 0;
        }
        head = Math.min(1, head + dt * speed * 1.5);
      } else if (head > 0) {
        tail += dt * speed * 1.5;
        head = Math.min(1, head + dt * speed * 1.5);
        if (tail >= head) head = tail = 0;
      }
      g.visible = head > 0.01;
      if (!g.visible) return;
      for (let i = 0; i <= N; i++) {
        const q = i / N,
          u = tail + (head - tail) * q;
        at(path, u);
        // (bulges that travel down with the water; a rounded front and a thinning end)
        const swell = Math.min(1, 0.2 / w),
          bulge = 1 + swell * (0.13 * Math.sin(u * 11 - t * speed * 9) + 0.07 * Math.sin(u * 23 - t * speed * 13 + 1)),
          end = head < 1 ? Math.min(1, (1 - q) * 5 + 0.35) : 1,
          start = tail > 0 ? Math.min(1, q * 3 + 0.12) : 1,
          half = (w / 2) * thick * bulge * end * start;
        cross(rim, 0, i, 0, half + 0.022, -0.008);
        cross(body, 0, i, 0, half, 0);
      }
      sl.forEach((s, j) => {
        s.u = (s.u + dt * speed * s.v) % 1.15;
        for (let i = 0; i <= 4; i++) {
          const u = clamp(s.u - s.l * (1 - i / 4), tail, head);
          at(path, clamp(u, 0, 1));
          cross(pale, j, i, s.side * w * 0.72 * thick, Math.sin((i / 4) * Math.PI) * Math.min(0.016, w * 0.075) * thick, 0.009);
        }
      });
      rim.done();
      body.done();
      pale.done();
      const land = head >= 1 && tail < 0.98;
      if (foam.length) {
        const p = path(1);
        foam.forEach((m, i) => {
          m.visible = land;
          const q = Math.sin(t * 8.5 + i * 2.1);
          m.position.set(
            p[0] + (i - 1) * w * 0.44 * (o.splash || 1) + Math.sin(t * 5 + i) * 0.02,
            p[1] + 0.03 + q * 0.018,
            p[2] + 0.03 + i * 0.006
          );
          m.scale.set(thick * (1 + q * 0.12), thick * (1 - q * 0.16), 1);
        });
      }
    }
  };
}

/** falling water down a wall, on for good: what a little waterfall is. `g` may be moved and narrowed from outside */
export function fallsDown(to, x, z, top, foot, w, seed) {
  const g = new THREE.Group(),
    H = top - foot;
  g.userData.live = g.userData.walkIn = true;
  g.position.set(x, top, z);
  to.add(g);
  const r = ribbon(g, { w, seed, speed: 0.95, foam: true, slivers: 11, long: 2.4 }),
    // (over the lip first, and then straight down)
    path = u => {
      const over = Math.min(1, u / 0.12);
      return [0, -H * Math.max(0, (u - 0.05) / 0.95), -0.1 + 0.1 * over];
    };
  return { g, step: dt => r.step(dt, true, path) };
}

/** o: { x, y, w, h, zs: [back, middle, front] } the inside of the glass, y its floor. `level` 0 to 1 is set from outside */
export function pool(to, o) {
  const N = 30,
    g = new THREE.Group(),
    H = new Float32Array(N + 1),
    V = new Float32Array(N + 1);
  g.userData.live = g.userData.walkIn = true;
  to.add(g);
  const clear = makePaper(WATER.light, {
    side: THREE.DoubleSide,
    extra: { transparent: true, opacity: 0.3, depthWrite: false, emissive: WATER.light, emissiveIntensity: 0.12 }
  });
  const sheets = [
    { z: o.zs[0], up: 0.07, ph: 0, amp: 0.7, body: moving(g, wet(WATER.deep), 1, N), rim: moving(g, wet('#d5eff0'), 1, N) },
    { z: o.zs[1], up: 0.03, ph: 2.2, amp: 0.85, body: moving(g, wet(WATER.mid), 1, N), rim: moving(g, wet(WATER.foam), 1, N) },
    { z: o.zs[2], up: -0.02, ph: 4.1, amp: 1, body: moving(g, clear, 1, N), rim: moving(g, wet(WATER.foam), 1, N) }
  ];
  // (and two pale lines under the surface, that rock along)
  const lines = moving(g, wet('#b9e0e4'), 2, N);
  // bubbles, pushed down by what falls in, that wobble up again
  const bubbles = Array.from({ length: 9 }, (_, i) => {
    const m = card(circlePts(0.035 + (i % 3) * 0.014, 70 + i, 12), 0.012, paper('#e3f4f4'), whiteEdge);
    m.castShadow = false;
    m.visible = false;
    g.add(m);
    return { m, t: -1, x: 0, y: 0, v: 0, ph: i * 1.9 };
  });
  let level = 0,
    t = 0;
  const top = () => o.y + level * o.h,
    idx = x => clamp(((x - o.x) / o.w + 0.5) * N, 0, N);
  return {
    g,
    get level() {
      return level;
    },
    set level(v) {
      level = clamp(v, 0, 1);
    },
    top,
    /** how high the water stands at x, waves and all; and how it leans there */
    at(x) {
      const i = idx(x),
        a = Math.floor(i),
        b = Math.min(N, a + 1);
      return top() + H[a] + (H[b] - H[a]) * (i - a);
    },
    slope(x) {
      const i = Math.round(idx(x));
      return ((H[Math.min(N, i + 2)] - H[Math.max(0, i - 2)]) * N) / (4 * o.w);
    },
    /** something falls in at x: `f` how hard (below 0: down), over how wide */
    push(x, f, wide = 0.12) {
      const c = idx(x);
      for (let i = 0; i <= N; i++) {
        const d = ((i - c) / N) * o.w;
        V[i] += f * Math.exp((-d * d) / (wide * wide));
      }
    },
    bubble(x, deep) {
      const b = bubbles.find(q => q.t < 0);
      if (!b || level < 0.08) return;
      b.t = 0;
      b.x = clamp(x, o.x - o.w / 2 + 0.08, o.x + o.w / 2 - 0.08);
      b.y = Math.max(o.y + 0.06, top() - deep);
      b.v = 0.35 + Math.random() * 0.4;
    },
    step(dt) {
      t += dt;
      g.visible = level > 0.004;
      if (!g.visible) return;
      // the springs, in small steps so that a slow frame cannot blow them up
      const n = Math.max(1, Math.ceil(dt / 0.008)),
        h = dt / n,
        c = 1.5 * (N / o.w) * 1.0;
      for (let q = 0; q < n; q++) {
        for (let i = 0; i <= N; i++) {
          const l = H[Math.max(0, i - 1)],
            r = H[Math.min(N, i + 1)];
          V[i] += (c * c * (l + r - 2 * H[i]) - H[i] * 14 - V[i] * 1.7) * h;
        }
        let mean = 0;
        for (let i = 0; i <= N; i++) mean += H[i] += V[i] * h;
        mean /= N + 1;
        for (let i = 0; i <= N; i++) H[i] = clamp(H[i] - mean, -0.16, 0.16);
      }
      const y0 = o.y,
        shallow = Math.min(1, (level * o.h) / 0.2);
      for (const s of sheets) {
        for (let i = 0; i <= N; i++) {
          const x = o.x + (i / N - 0.5) * o.w,
            // (never quite still: a slow swell, each sheet its own way)
            swell = Math.sin((i / N) * 9.4 + s.ph + t * (s.ph > 3 ? -1.3 : 1.1)) * 0.02,
            y = Math.max(y0 + 0.004, Math.min(o.y + o.h + 0.07, top() + (s.up + H[i] * s.amp + swell) * shallow)),
            r = Math.max(y0, y - 0.034);
          s.body.put(0, i, 0, x, y0, s.z);
          s.body.put(0, i, 1, x, r, s.z);
          s.rim.put(0, i, 0, x, r, s.z + 0.004);
          s.rim.put(0, i, 1, x, y, s.z + 0.004);
        }
        s.body.done();
        s.rim.done();
      }
      for (const q of [0, 1]) {
        const below = 0.24 + q * 0.3,
          here = clamp((level * o.h - below - 0.08) / 0.15, 0, 1);
        for (let i = 0; i <= N; i++) {
          const u = i / N,
            y = top() - below + (H[i] * 0.6 + Math.sin(u * 11 + q * 2 + t * (q ? 0.9 : -0.8)) * 0.022) * here,
            half = 0.011 * here * Math.max(0, Math.sin(u * 9.5 + q * 2.4 + t * 0.35));
          lines.put(q, i, 0, o.x + (u - 0.5) * o.w, y - half, o.zs[1] + 0.006);
          lines.put(q, i, 1, o.x + (u - 0.5) * o.w, y + half, o.zs[1] + 0.006);
        }
      }
      lines.done();
      for (const b of bubbles) {
        if (b.t < 0) {
          b.m.visible = false;
          continue;
        }
        b.t += dt;
        b.y += b.v * dt;
        b.m.visible = true;
        b.m.position.set(b.x + Math.sin(b.t * 7 + b.ph) * 0.03, b.y, (o.zs[1] + o.zs[2]) / 2);
        b.m.scale.setScalar(Math.min(1, b.t * 6));
        if (b.y > top() - 0.05) b.t = -1;
      }
    }
  };
}
