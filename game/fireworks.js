// Fireworks cut from paper: a little rocket climbs, and up there a flower, a star, a heart or a willow of paper strips unfolds, hangs
// a moment and comes down in bits. Soft: they open slowly, nothing flashes, and never more than a few at a time.
//   const f = fireworks(S);
//   f.shoot([x, y, z], size, { kind, hue, rise, wait })   in the world's measure. kind: flower star heart willow ring
//   f.at(nx, ny, dist)      the place in the picture (-1..1 from left to right and from below to above) so far from the camera, and
//                           how big a burst of 1 is there: [[x, y, z], unit]. A burst further off than something never covers it
//   f.dust([x, y, z], hue)  one little star left hanging in the air, that twinkles and goes out
//   f.step(dt), f.count()
import { THREE } from './kit.js';

const HUES = [
    ['#f0608f', '#ffe9b8', '#ffc53d'],
    ['#3fc4a0', '#ffe9b8', '#b58af0'],
    ['#ffb92e', '#fff1d6', '#f2705a'],
    ['#58a6f2', '#ffe9b8', '#f77fae'],
    ['#a577ea', '#ffe9b8', '#4fcfae']
  ],
  GOLD = ['#ffc53d', '#ffe9b8', '#f59a4a'],
  MANY = 700,
  LIFE = 2.7,
  RISE = 0.6,
  TAU = Math.PI * 2,
  clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  ease = k => ((k = clamp(k)), k * k * (3 - 2 * k));

const shapeOf = pts => new THREE.ShapeGeometry(new THREE.Shape(pts.map(q => new THREE.Vector2(...q)))),
  starPts = (n, r0, r1) =>
    Array.from({ length: n * 2 }, (_, i) => {
      const a = Math.PI / 2 + (i * Math.PI) / n,
        r = i % 2 ? r1 : r0;
      return [Math.cos(a) * r, Math.sin(a) * r];
    }),
  // (each about one step high, its middle in the middle)
  FORMS = {
    petal: g => [
      [0, -0.5 - g],
      [0.13 + g, -0.12],
      [0.2 + g, 0.2],
      [0.12 + g, 0.42 + g],
      [0, 0.5 + g],
      [-0.12 - g, 0.42 + g],
      [-0.2 - g, 0.2],
      [-0.13 - g, -0.12]
    ],
    strip: g => [
      [-0.05 - g, -0.5 - g],
      [0.05 + g, -0.5 - g],
      [0.08 + g, 0.5 + g],
      [-0.08 - g, 0.5 + g]
    ],
    star: g => starPts(5, 0.5 + g * 1.6, 0.24 + g),
    heart: g =>
      Array.from({ length: 26 }, (_, i) => {
        const a = (i / 26) * TAU,
          k = 0.03 + g * 0.05;
        return [
          16 * Math.sin(a) ** 3 * k,
          (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * k
        ];
      }),
    dot: g =>
      Array.from({ length: 12 }, (_, i) => [Math.cos((i / 12) * TAU) * (0.5 + g), Math.sin((i / 12) * TAU) * (0.5 + g)])
  };

/* what a burst is made of. Each piece: [form, where it ends up (x, y), how big, which colour, how it is turned, how far it droops] */
const around = (form, n, r, size, col, off = 0, droop = 0.25) =>
    Array.from({ length: n }, (_, i) => {
      const a = ((i + off) / n) * TAU;
      return [form, Math.cos(a) * r, Math.sin(a) * r, size, col, a - Math.PI / 2, droop];
    }),
  KINDS = {
    flower: [
      ...around('petal', 12, 0.8, 0.44, 0),
      ...around('petal', 10, 0.48, 0.34, 2, 0.5),
      ...around('dot', 7, 0.23, 0.1, 1),
      ['star', 0, 0, 0.24, 2, 0, 0.1]
    ],
    star: [
      ...around('strip', 10, 0.55, 0.62, 0),
      ...around('star', 10, 0.98, 0.2, 2),
      ...around('star', 5, 0.24, 0.16, 1, 0.25)
    ],
    ring: [
      ...around('dot', 14, 0.95, 0.12, 0),
      ...around('star', 14, 0.72, 0.17, 1, 0.5),
      ...around('dot', 9, 0.42, 0.1, 2)
    ],
    heart: [
      ...Array.from({ length: 20 }, (_, i) => {
        const a = (i / 20) * TAU,
          x = (16 * Math.sin(a) ** 3) / 17,
          y = (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 17;
        return [i % 2 ? 'heart' : 'star', x, y + 0.1, i % 2 ? 0.2 : 0.17, i % 2 ? 0 : 1, 0, 0.18];
      }),
      ['heart', 0, 0.05, 0.42, 0, 0, 0.1]
    ],
    willow: Array.from({ length: 13 }, (_, i) => {
      const a = Math.PI * (-0.12 + (1.24 * i) / 12);
      return [0.35, 0.62, 0.86].map((r, j) => [
        'strip',
        Math.cos(a) * r,
        Math.sin(a) * r * 0.8 + 0.1,
        0.3 - j * 0.04,
        (i + j) % 2 ? 0 : 1,
        a - Math.PI / 2,
        0.5 + j * 0.45
      ]);
    }).flat()
  };

export function fireworks(S) {
  const forms = {},
    M = new THREE.Matrix4(),
    C = new THREE.Color(),
    q = new THREE.Vector3(),
    right = new THREE.Vector3(),
    up = new THREE.Vector3(),
    back = new THREE.Vector3();
  const many = (geo, mat) => {
    const m = new THREE.InstancedMesh(geo, mat, MANY);
    m.count = 0;
    m.frustumCulled = false;
    m.userData.live = m.userData.walkIn = true;
    m.raycast = () => {};
    S.world(m);
    return m;
  };
  for (const [name, pts] of Object.entries(FORMS)) {
    const top = many(shapeOf(pts(0)), new THREE.MeshBasicMaterial({ fog: false, side: THREE.DoubleSide })),
      // (the pale cut edge of the paper, just behind it)
      rim = many(
        shapeOf(pts(0.05)).translate(0, 0, -0.06),
        new THREE.MeshBasicMaterial({ color: '#fffaf0', fog: false, side: THREE.DoubleSide })
      );
    rim.instanceMatrix = top.instanceMatrix;
    top.setColorAt(0, C.set('#ffffff'));
    forms[name] = { top, rim, n: 0 };
  }
  const glow = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d'),
      r = g.createRadialGradient(32, 32, 2, 32, 32, 32);
    r.addColorStop(0, 'rgba(255,255,255,.55)');
    r.addColorStop(0.5, 'rgba(255,255,255,.16)');
    r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 64, 64);
    const m = many(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({
        map: new THREE.CanvasTexture(c),
        transparent: true,
        depthWrite: false,
        fog: false,
        blending: THREE.AdditiveBlending
      })
    );
    m.setColorAt(0, C);
    return { top: m, n: 0 };
  })();
  /** one piece of paper this frame, flat to the camera: at (x, y) from `o` in the picture's own directions, `z` towards us */
  const put = (into, o, x, y, z, size, turn, color) => {
    if (into.n >= MANY || size < 0.004) return;
    const c = Math.cos(turn) * size,
      n = Math.sin(turn) * size;
    M.set(
      right.x * c + up.x * n,
      up.x * c - right.x * n,
      back.x * size,
      o[0] + right.x * x + up.x * y + back.x * z,
      right.y * c + up.y * n,
      up.y * c - right.y * n,
      back.y * size,
      o[1] + right.y * x + up.y * y + back.y * z,
      right.z * c + up.z * n,
      up.z * c - right.z * n,
      back.z * size,
      o[2] + right.z * x + up.z * y + back.z * z,
      0,
      0,
      0,
      1
    );
    into.top.setMatrixAt(into.n, M);
    into.top.setColorAt(into.n++, color);
  };
  let bursts = [],
    stars = [],
    turnOf = 0;
  const all = [...Object.values(forms), glow];
  return {
    count: () => bursts.length,
    at(nx, ny, dist) {
      const cam = S.camera;
      q.set(nx, ny, 0.5).unproject(cam).sub(cam.position).normalize();
      cam.getWorldDirection(back);
      const k = dist / Math.max(0.2, q.dot(back)),
        high = Math.tan((cam.fov * Math.PI) / 360) * dist;
      return [
        [cam.position.x + q.x * k, cam.position.y + q.y * k, cam.position.z + q.z * k],
        Math.min(high, high * cam.aspect * 0.6)
      ];
    },
    shoot(o, size, { kind = 'flower', hue = turnOf++, rise = 2.4, wait = 0, sound = true } = {}) {
      const cols = (kind === 'willow' ? GOLD : HUES[hue % HUES.length]).map(c => new THREE.Color(c));
      bursts.push({
        o,
        size,
        kind,
        cols,
        rise,
        a: -RISE - wait,
        sound,
        spin: (bursts.length % 2 ? 1 : -1) * 0.12,
        n: hue
      });
    },
    dust(o, hue = 0) {
      if (stars.length < 160)
        stars.push({ o, a: 0, c: new THREE.Color(HUES[hue % HUES.length][hue % 3]), life: 1.1 + (hue % 5) * 0.16 });
    },
    clear() {
      bursts = [];
      stars = [];
    },
    step(dt) {
      if (!bursts.length && !stars.length) {
        if (glow.top.count || forms.star.top.count) for (const f of all) f.top.count = f.rim ? (f.rim.count = 0) : 0;
        return;
      }
      S.camera.matrixWorld.extractBasis(right, up, back);
      for (const f of all) f.n = 0;
      const eve = S.eve();
      for (const b of bursts) {
        const was = b.a;
        b.a += dt;
        if (b.a < -RISE) continue;
        if (b.a < 0) {
          // on its way up: a little rocket with a tail of bits
          if (was < -RISE && b.sound) S.sfx.whoosh();
          for (let i = 0; i < 6; i++) {
            const k = clamp((b.a + RISE - i * 0.05) / RISE);
            if (!k) continue;
            const e = 1 - (1 - k) * (1 - k);
            put(
              i ? forms.dot : forms.star,
              b.o,
              Math.sin(i * 2 + k * 9) * 0.04 * b.size,
              -b.rise * b.size * (1 - e),
              0,
              b.size * (i ? 0.075 - i * 0.009 : 0.17),
              i ? 0 : k * 5,
              b.cols[i % 3]
            );
          }
          continue;
        }
        if (was < 0 && b.sound) {
          S.sfx.pop();
          [0, 2, 4].forEach((n, i) =>
            setTimeout(() => S.sfx.note(392 * 2 ** ([0, 2, 4, 7, 9][(b.n + n) % 5] / 12)), 60 + i * 90)
          );
        }
        const open = 1 - Math.exp(-b.a * 4.2),
          late = Math.max(0, b.a - 0.8),
          gone = ease((b.a - 1.5) / (LIFE - 1.5)),
          spin = b.spin * b.a,
          c = Math.cos(spin),
          n = Math.sin(spin);
        KINDS[b.kind].forEach(([form, x, y, size, col, turn, droop], i) => {
          // (they do not all go at once)
          const own = clamp(1 - gone * (1.1 + ((i * 7) % 5) * 0.16)),
            r = open * b.size,
            sway = Math.sin(b.a * 3 + i * 1.7) * 0.03 * late;
          put(
            forms[form],
            b.o,
            (x * c - y * n + sway) * r,
            (x * n + y * c) * r - droop * late * late * 0.42 * b.size,
            0.02 * i * b.size * 0.1,
            size * b.size * ease(b.a / 0.35) * own,
            turn + spin + sway * 6,
            b.cols[col]
          );
        });
        put(
          glow,
          b.o,
          0,
          0,
          -0.1 * b.size,
          b.size * (1.6 + 1.6 * open),
          0,
          C.copy(b.cols[0]).multiplyScalar(0.55 * (0.25 + 0.75 * eve) * ease(b.a / 0.5) * (1 - gone))
        );
      }
      bursts = bursts.filter(b => b.a < LIFE);
      stars.forEach((s, i) => {
        s.a += dt;
        const k = s.a / s.life;
        put(
          i % 3 ? forms.star : forms.dot,
          s.o,
          0,
          -0.35 * k * k,
          0,
          (i % 3 ? 0.17 : 0.09) * Math.sin(Math.PI * Math.sqrt(clamp(k))) * (0.8 + 0.2 * Math.sin(s.a * 14 + i)),
          s.a * 2 + i,
          s.c
        );
      });
      stars = stars.filter(s => s.a < s.life);
      for (const f of all) {
        f.top.count = f.n;
        if (f.rim) f.rim.count = f.n;
        f.top.instanceMatrix.needsUpdate = true;
        f.top.instanceColor.needsUpdate = true;
      }
    }
  };
}
