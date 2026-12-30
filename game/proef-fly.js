// The flight in (docs/islands/kasteel-nieuw.md): both girls on the baby's back, low over the sea to a gap between two mountains.
// Its foot is rock, higher than any boat gets, with water falling over it. Behind it the white lies still from mountain to
// mountain; the castle's tower stands out of it, far higher than the baby can fly: she tries, and sinks back. There is one small
// round hole in the white, with grass in it. She steers there herself, and there the landing begins.
//   The mountains of the south stand only as long as this lasts. Nobody ever looks that way again.
import { THREE, lazyTex, rng, PAPER } from './kit.js';
import { cutout, piece, line, ink, P as Po } from './cut.js';
import { soft, mix, clamp } from './proef-kit.js';
import { SPOT, ROUND, GAP } from './proef-land.js';

/** the picture of the one clear spot: the whole small round of it, white on every side, and the castle's tips over the white */
export const WEI = { dist: 11.6, fov: 40, tall: 11, rise: 0.22, ly: 1.45, fx: 0.25, fz: 0.2, az: SPOT[1] - 0.2, dof: 0.12, haze: 0.75, ahead: 0 };
/** how wide the mist opens before the camera there, across and up */
export const WINDOW = [0.32, 0.62, 0.32];

/* ---------------- the mountains of the south: drawn large, for they pass between them ---------------- */
const rock = (w, h, seed, peak) => ({ w, h, draw: g => {
  const R = rng(seed),
    j = k => (R() - 0.5) * k,
    // its outline: from the left foot over the top to the right foot
    side = (x0, y0, x1, y1, n) => Array.from({ length: n }, (_, i) => {
      const k = i / n;
      return [mix(x0, x1, k) + (i ? j(w * 0.035) : 0), mix(y0, y1, k) + (i ? j(h * 0.03) : 0)];
    }),
    top = [w * peak, h * 0.03],
    out = [...side(0, h * 0.62, top[0], top[1], 7), top, ...side(top[0] + w * 0.03, h * 0.05, w, h * 0.58, 7).slice(1), [w, h * 0.58]];
  piece(g, '#86abd0', Po([[0, h], ...out, [w, h]]), 1);
  // the side the sun does not reach
  const ridge = [top, [top[0] + w * 0.02, h * 0.2], [top[0] - w * 0.03, h * 0.36], [top[0] + w * 0.05, h * 0.55], [top[0] + w * 0.01, h * 0.78], [top[0] + w * 0.06, h]];
  piece(g, '#7197c0', Po([...ridge, [w, h], ...out.filter(p => p[0] > top[0]).reverse()]), 0.6);
  // folds of rock, one card over the other
  for (let i = 0; i < 6; i++) {
    const y = h * (0.42 + i * 0.1),
      x = w * (0.1 + R() * 0.7),
      s = w * (0.09 + R() * 0.07);
    piece(g, x + s / 2 > top[0] ? '#6a90ba' : i % 2 ? '#7da3ca' : '#90b3d5', Po([[x, y], [x + s * 0.5, y - h * 0.09 + j(h * 0.03)], [x + s, y + h * 0.03], [x + s * 1.2, y + h * 0.16], [x + s * 0.6, y + h * 0.12], [x + s * 0.1, y + h * 0.19], [x - s * 0.15, y + h * 0.08]]), 0.6);
  }
  // ledges, each with its snow
  for (let i = 0; i < 9; i++) {
    const y = h * (0.3 + 0.075 * i) + j(h * 0.03),
      x = w * (0.16 + R() * 0.68),
      l = w * (0.07 + R() * 0.09),
      th = h * 0.022;
    piece(g, x > top[0] ? '#658bb4' : '#7a9fc6', Po([[x - l, y], [x + l, y - th * 0.7], [x + l * 0.7, y + th * 2.2], [x - l * 0.2, y + th * 3], [x - l * 0.8, y + th * 1.6]]), 0.6);
    // (cut like the snow on top: a flat back and teeth that hang over the edge)
    const n = 5,
      hang = Array.from({ length: n * 2 - 1 }, (_, q) => [mix(x + l * 0.9, x - l * 0.9, (q + 0.5) / (n * 2 - 1)), y + th * (q % 2 ? -0.1 : 0.9 + R() * 1.5)]);
    piece(g, '#fbf7f0', Po([[x - l * 1.06, y], [x - l * 0.6, y - th * 1.1], [x + l * 0.1, y - th * 1.3], [x + l * 0.7, y - th * 1.7], [x + l * 1.06, y - th * 0.6], ...hang]), 0.5);
  }
  // the snow on top, with its teeth
  const a = out.filter(p => p[1] < h * 0.3),
    x0 = a[0][0],
    x1 = a[a.length - 1][0],
    teeth = Array.from({ length: 8 }, (_, i) => [mix(x1, x0, (i + 0.6) / 8), h * (i % 2 ? 0.24 : 0.36) + j(h * 0.05)]);
  piece(g, '#fbf7f0', Po([...a, ...teeth]), 0.8);
  ink(g, 'rgba(120,150,190,.16)', Po([top, ...a.filter(p => p[0] > top[0]), ...teeth.slice(0, 3)]));
  for (let i = 0; i < 12; i++) {
    const x = w * (0.1 + R() * 0.8),
      y = h * (0.45 + R() * 0.5);
    line(g, 'rgba(60,90,130,.18)', 3, [[x, y], [x + j(26), y + 18], [x + j(30), y + 34]]);
  }
} });

/** what closes the gap for a boat: rock with a flat top, and where the water runs over it */
const sill = { w: 620, h: 330, draw: g => {
  const R = rng(31);
  piece(g, '#7197c0', Po([[0, 330], [0, 40], [70, 26], [150, 44], [236, 30], [262, 52], [366, 52], [394, 26], [470, 40], [552, 22], [620, 36], [620, 330]]), 1);
  for (let i = 0; i < 11; i++) {
    const x = [30, 90, 160, 210, 410, 460, 520, 570][i % 8] + R() * 26,
      y = 80 + R() * 200,
      s = 30 + R() * 26;
    piece(g, i % 2 ? '#7da3ca' : '#6a90ba', Po([[x - s, y], [x - s * 0.2, y - s * 0.7], [x + s, y - s * 0.2], [x + s * 0.8, y + s * 0.8], [x - s * 0.5, y + s]]), 0.6);
  }
  for (const [x, w] of [[76, 60], [470, 74], [568, 40], [178, 44]]) piece(g, '#fbf7f0', Po([[x - w, 40], [x - w * 0.4, 24], [x + w * 0.5, 22], [x + w, 38], [x + w * 0.6, 54], [x + w * 0.3, 42], [x, 60], [x - w * 0.4, 44], [x - w * 0.7, 56]]), 0.6);
} };
/** the water that falls over it: strips of paper that slide down without an end */
const fallPicture = () => {
  const c = document.createElement('canvas'),
    g = c.getContext('2d'),
    R = rng(8);
  c.width = 128;
  c.height = 256;
  ['#6db5c8', '#8ccbd6', '#5fa9c0', '#9ed6de', '#74bccb', '#8ccbd6'].forEach((col, i) => {
    g.fillStyle = col;
    g.fillRect(i * 22, 0, 23, 256);
  });
  g.fillStyle = '#fbfdfb';
  for (let i = 0; i < 15; i++) {
    const x = 4 + R() * 114,
      y = R() * 256,
      h = 26 + R() * 44;
    for (const o of [0, -256]) {
      g.beginPath();
      g.roundRect(x, y + o, 6 + R() * 1, h, 3);
      g.fill();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapT = THREE.RepeatWrapping;
  return t;
};

export function flyingIn(S, K, L, I) {
  const { girl, uni, sfx, confetti } = S,
    { cloud } = I;
  let south = null,
    fall = null;
  const card = (d, w, h, x, y, z) => {
      const t = lazyTex(() => cutout(d.w, d.h, d.draw, PAPER, 1.5, 3.2));
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0), new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.95 }));
      m.position.set(x, y, z);
      south.add(m);
    },
    build = () => {
      south = new THREE.Group();
      south.userData.live = south.userData.walkIn = true;
      const [gx, gz] = GAP;
      // (from the gap's middle, z, how wide, how high, which, where its top is)
      for (const [x, z, w, h, seed, peak] of [[-19.6, 0, 31, 17.5, 5, 0.46], [20, -0.4, 32, 16.4, 8, 0.55], [-44, -5, 34, 18, 12, 0.5], [45, -6, 34, 19, 15, 0.45], [-62, -20, 34, 20, 21, 0.5], [62, -20, 34, 19, 22, 0.5]])
        card(rock(900, Math.round((900 * h) / w), seed, peak), w, h, gx + x, -0.9, gz + z);
      card(sill, 11.4, 6.1, gx, -0.9, gz - 0.7);
      fall = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 5.3).translate(0, 2.65, 0), new THREE.MeshStandardMaterial({ map: fallPicture(), roughness: 0.8 }));
      fall.position.set(gx + 0.08, -0.72, gz - 0.62);
      south.add(fall);
      // (where it comes down: a heap of foam)
      card({ w: 260, h: 80, draw: g => piece(g, '#fbf7f0', Po(Array.from({ length: 28 }, (_, i) => [8 + i * 9, 72 - 50 * Math.sin((i / 27) * Math.PI) ** 0.5 - (i % 3 ? 0 : 12)]).concat([[251, 78], [8, 78]]))) }, 3.3, 1, gx + 0.08, -0.62, gz - 0.5);
      S.root.add(south);
      // (the tower, as high as it is: through the clouds)
      L.grow(1);
    },
    pack = () => {
      if (!south) return;
      S.root.remove(south);
      south.traverse(m => m.isMesh && (m.geometry.dispose(), m.material.map?.dispose(), m.material.dispose()));
      south = fall = null;
    };

  /* ---------------- where she is, and how fast ---------------- */
  const at = { x: 0, y: 0, z: 0, vx: 0, vz: 0 },
    HIGH = 8.5, // as high as such small wings carry three
    NORTH = 13.4; // (closer to the castle she does not get: it only goes up from there)
  let clock = 0,
    still = 0, // how long nobody has steered
    effort = -1, // since when she tries to get higher, or -1
    tried = false,
    turned = 'back',
    // the camera: how far it is from her own picture of the flight to the one on the grass
    down = 0;
  const eyeAt = new THREE.Vector3(),
    eyeTo = new THREE.Vector3();
  /** both on her back, one behind the other */
  const seat = (f, i, k = 1, from = null) => {
    const [sSide, , sBack, sAlong] = S.seat(uni),
      side = uni.view === 'side',
      x = side ? uni.x - uni.face * (sAlong + 0.04 + i * 0.36) : uni.x + (i ? -0.15 : 0.15),
      z = side ? uni.z + 0.07 - i * 0.02 : uni.z - 0.1 + i * 0.03,
      up = uni.lift + (side ? sSide : sBack + 0.1 - i * 0.1);
    f.x = from ? mix(from[0], x, k) : x;
    f.z = from ? mix(from[1], z, k) : z;
    f.floatY = f.y = 0;
    f.lift = up * k + (from ? Math.sin(k * Math.PI) * 0.5 : 0);
    f.view = side ? 'side' : 'back';
    f.poseName = side && k > 0.4 ? 'ride' : null;
    f.face = uni.face;
    f.lean = uni.lean;
    K.walks(f, false);
  };
  /** all three of them where `at` says */
  const show = (z, dy) => {
    const { x, y, vx, vz } = at,
      away = -vz > Math.abs(vx) * (turned === 'back' ? 0.55 : 1.1) && down < 0.4;
    // (from the side or from behind; the one she has holds a little longer, so that it does not flicker between them)
    if (Math.hypot(vx, vz) > 0.9 || down > 0) turned = away ? 'back' : 'side';
    uni.x = x;
    uni.z = at.z;
    uni.y = uni.floatY = 0;
    uni.lift = Math.max(0, y + Math.sin(clock * 2.6) * 0.12 * clamp(y, 0, 1));
    uni.view = turned;
    if (turned === 'side' && Math.abs(vx) > 0.4) uni.face = Math.sign(vx);
    uni.lean = turned === 'back' ? clamp(-vx * 0.06, -0.24, 0.24) : clamp((dy / (Math.hypot(vx, vz) + 1)) * 0.42, -0.35, 0.35) * uni.face;
    uni.flapping = y > 0.25;
    uni.beatRate = effort >= 0 && effort < 1.5 ? 12 : dy < -1 ? 3.6 : 6;
    K.walks(uni, false);
    seat(girl, 0);
    seat(z, 1);
  };
  /** the picture: behind her and over her, more and more from above as the round of grass comes near; and at the end the one on the grass */
  const eye = (cam, pos, look) => {
    const near = soft(36, 13, Math.hypot(at.x - SPOT[0], at.z - SPOT[1])),
      up = effort >= 0 ? soft(0, 0.7, effort) * (1 - soft(1.7, 3, effort)) : 0,
      [wx, wz] = S.at([at.x * 0.8 + (at.z > GAP[1] ? GAP[0] : SPOT[0]) * 0.2, at.z]),
      k = soft(0, 1, down),
      high = mix(mix(1.9, 5.2, near), 1, up * 0.8);
    eyeAt.set(wx, HIGH + high, wz + mix(11.5, 10.4, near)).lerp(pos, k);
    eyeTo.set(wx, HIGH + mix(mix(1.7, -2.4, near), 4.4, up), wz - mix(9, 5, near)).lerp(look, k);
    cam.position.copy(eyeAt);
    cam.lookAt(eyeTo);
    return eyeTo;
  };
  /** the mist opens before the camera as it comes down to the grass, and stays so */
  const open = k => {
    if (k <= 0) return void (cloud.her = [0, 900, 0]);
    const [x, z] = S.at(SPOT);
    cloud.her = [x, 0.6, z];
    const w = Math.exp(3.4 * (1 - k));
    cloud.win = WINDOW.map(v => v * w);
  };

  return {
    open,
    /** the whole of it; `then`: they stand on the grass */
    go(then) {
      const z = K.sister();
      build();
      I.to('film');
      open(0);
      Object.assign(at, { x: GAP[0] - 1, y: HIGH - 0.6, z: 80, vx: 0, vz: -4 });
      clock = still = down = 0;
      effort = -1;
      tried = false;
      let p0 = null,
        from = null;
      K.play({
        eye,
        rate: 6,
        // (she steers, so no black bars; a finger says where to, the keys and the stick which way)
        cinema: false,
        steer: true,
        herself: 0,
        at: () => S.at([at.x, at.z]),
        aim: (cx, cy) => {
          const g = S.groundAt(cx, cy);
          if (g && g[1] > S.at([0, -4])[1]) return { x: g[0], z: g[1] };
          // (at the sky, or at the tower: up, as far as it goes)
          const [x, zz] = S.at([at.x, at.z]),
            p = S.fingerAt(cx, cy, new THREE.Vector3(x, at.y, zz));
          if (effort < 0 && at.z < GAP[1] - 5) effort = 0;
          return p && { x: x + (p.x - x) * 2, z: zz - 9 };
        }
      }, [
        // she steers: through the gap, and then wherever she likes over the white
        [null, (dt, t, first, q) => {
          if (first) {
            K.look(SPOT[0], SPOT[1], {});
            K.film().shot = { near: 0, side: 0, lag: 0, yaw: 0, ...WEI };
          }
          clock += dt;
          const m = q?.move,
            before = at.z > GAP[1] - 6,
            d = Math.hypot(at.x - SPOT[0], at.z - SPOT[1]);
          still = m ? 0 : still + dt;
          let vx = 0,
            vz = 0;
          if (before) {
            vx = m ? m[0] * 3.8 : 0;
            vz = -4 - (m ? Math.max(0, -m[1]) * 1.4 : 0);
          } else if (m) [vx, vz] = [m[0] * 5, m[1] * 5];
          else if (still > 7) {
            // (nobody steers: she goes to the green by herself)
            vx = ((SPOT[0] - at.x) / d) * 3;
            vz = ((SPOT[1] - at.z) / d) * 3;
          } else vz = -1.3 * soft(4, 9, d);
          if (at.z < NORTH + 2) vz = Math.max(vz, (NORTH - at.z) * 2);
          const k = 1 - Math.exp(-dt * 2.6);
          at.vx += (vx - at.vx) * k;
          at.vz += (vz - at.vz) * k;
          at.x += at.vx * dt;
          at.z += at.vz * dt;
          // (never through a mountain)
          const off = Math.abs(at.z - GAP[1] + 1),
            half = 2.5 + 11 * soft(4, 15, off);
          at.x = clamp(at.x, GAP[0] - half, GAP[0] + half);
          at.z = Math.min(at.z, before ? 90 : GAP[1] - 7);
          // up to the tower! Her wings go as fast as they can, and it is not nearly enough
          if (!tried && at.z < GAP[1] - 7.5) {
            tried = true;
            effort = 0;
          }
          const was = at.y;
          let y = HIGH + (before ? -0.5 : 0);
          if (effort >= 0) {
            const e0 = effort;
            effort += dt;
            y += 1.9 * soft(0, 1.4, effort) * (1 - soft(1.6, 2.7, effort));
            if (e0 === 0) sfx.neigh(1.3, 0.7);
            if (Math.floor(effort * 5) > Math.floor(e0 * 5) && effort < 1.6) sfx.flutter();
            if (e0 < 1.8 && effort >= 1.8) sfx.sigh();
            if (effort > 4.4) effort = -1;
          }
          at.y += (y - at.y) * (1 - Math.exp(-dt * 5));
          if (K.every(1.6, clock, dt)) sfx.whoosh();
          fall && (fall.material.map.offset.y = (clock * 0.42) % 1);
          show(z, (at.y - was) / dt);
          return d < ROUND - 0.4 && effort < 0 && !before;
        }],
        // there! In a bow round the green, and down
        [4.8, (dt, t, first) => {
          const film = K.film();
          if (first) {
            film.cinema = true;
            film.steer = false;
            film.shot = { near: 0, side: 0, lag: 0, yaw: 0, ...WEI };
            p0 = { ...at };
            sfx.harp?.();
          }
          clock += dt;
          const was = { ...at },
            k = clamp(t / 4.6, 0, 1),
            q = k * k * (3 - 2 * k),
            side = p0.x > -1 ? 1 : -1,
            bow = Math.sin(k * Math.PI);
          at.x = mix(p0.x + p0.vx * 0.35 * Math.min(t, 1) * (1 - k), -1.25, q) + side * 2.1 * bow * bow;
          at.z = mix(p0.z + p0.vz * 0.35 * Math.min(t, 1) * (1 - k), SPOT[1] + 0.7, q) - 1.1 * bow * bow;
          at.y = p0.y * (1 - soft(0.02, 1, k)) + 0;
          at.vx = (at.x - was.x) / dt;
          at.vz = (at.z - was.z) / dt;
          down = soft(0, 4.4, t);
          open(soft(0, 2.8, t));
          show(z, (at.y - was.y) / dt);
          if (K.at(4.55, t, dt)) {
            sfx.thud(0.4);
            confetti(...(p => [p[0], 0.1, p[1]])(S.at([uni.x, uni.z])), ['#e9e2c8', '#cfe0b0'], 8, S.starGeo, 1.2);
          }
          if (south && t > 3) pack();
        }],
        // off her back, one after the other
        [1.7, (dt, s, first) => {
          clock += dt;
          uni.flapping = false;
          uni.lift = 0;
          uni.lean = 0;
          uni.view = 'side';
          if (first) from = [[0.15, SPOT[1] + 0.25], [1.4, SPOT[1] + 0.5]];
          [[girl, 0, 0.35], [z, 1, 0.75]].forEach(([f, i, s0]) => {
            const k = 1 - soft(s0, s0 + 0.6, s);
            seat(f, i, k, from[i]);
            if (K.at(s0 + 0.55, s, dt)) sfx.hop();
            if (k === 0) f.lift = 0;
          });
          girl.lean = z.lean = 0;
        }],
        // and now? White, there and there and there
        [1.3, (dt, s, first) => {
          if (first) for (const f of [girl, z]) (f.poseName = null), K.stand(f, 'back');
        }],
        [1.3, (dt, s, first) => first && (K.stand(girl, 'side', -1), K.stand(z, 'side', 1))],
        [1.3, (dt, s, first) => first && (K.stand(girl, 'side', 1), K.stand(z, 'side', -1))],
        [0.7, (dt, s, first) => first && [girl, z].forEach(f => K.stand(f, 'back'))]
      ], () => {
        pack();
        uni.beatRate = 0;
        then();
      });
    },
    info: () => ({ x: +at.x.toFixed(1), y: +at.y.toFixed(1), z: +at.z.toFixed(1), effort: +effort.toFixed(1), south: !!south })
  };
}
