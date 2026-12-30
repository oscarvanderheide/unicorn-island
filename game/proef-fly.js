// The flight in (docs/islands/kasteel-nieuw.md): both girls on the baby's back, up along a wall of rock and snow, over the edge,
// and there it lies: mountains all round, and between them white mist with only the castle's roofs above it. She flies straight
// at the roofs; the mist puffs up in front of her nose, she shakes her head and turns round. One green spot is clear: down there.
//   The mountains of the south stand only as long as this lasts. Nobody ever looks that way again.
import { THREE, lazyTex, rng, PAPER } from './kit.js';
import { cutout, piece, line, ink, P as Po } from './cut.js';
import { soft, mix, clamp } from './proef-kit.js';

/** the picture on the meadow, low and with a wide lens, so that the castle's roofs stand over the mist: where the flight ends */
export const WEI = { dist: 15.5, fov: 36, tall: 11, rise: -0.115, ly: 3.7, fx: 0.7, fz: 0.75, az: 20.5, dof: 0.12, haze: 0.75, ahead: 0 };

/* ---------------- the wall they come up along: drawn large, for they pass it close by ---------------- */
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

export function flyingIn(S, K, L, I) {
  const { girl, uni, sfx, confetti } = S,
    { cloud } = I;
  let south = null;
  const build = () => {
    south = new THREE.Group();
    south.userData.live = south.userData.walkIn = true;
    // (x, z, how wide, how high, which, where its top is; the low one in the middle is the gap they go over)
    for (const [x, z, w, h, seed, peak] of [[-19, 38, 34, 27, 5, 0.42], [21, 37.4, 33, 25, 8, 0.6], [2.5, 39.4, 27, 14.6, 3, 0.55], [-44, 36, 34, 22, 12, 0.5], [46, 35.4, 34, 23, 15, 0.45]]) {
      const d = rock(900, Math.round((900 * h) / w), seed, peak),
        t = lazyTex(() => cutout(d.w, d.h, d.draw, PAPER, 1.5, 3.2));
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0), new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.95 }));
      m.position.set(x, -0.9, z);
      south.add(m);
    }
    S.root.add(south);
  };
  const pack = () => {
    if (!south) return;
    S.root.remove(south);
    south.traverse(m => m.isMesh && (m.geometry.dispose(), m.material.map?.dispose(), m.material.dispose()));
    south = null;
  };

  /* ---------------- the way: [seconds, x, y, z], a smooth line through all of them ---------------- */
  const WAY = [
      // up along the snow, from left to right
      [0, -13, 2.5, 45], [2.6, -7.5, 6.6, 45], [5.2, -0.5, 11.2, 45], [7.2, 4, 15.2, 44],
      // over the edge, and out over the bowl
      [9, 4, 18, 40], [11, 2.6, 18.6, 34.5], [14, 1, 17.2, 28], [17.4, 0.4, 15, 19], [20, 0, 13.4, 10.5],
      // the mist comes up: she stops in the air
      [20.8, 0, 13.4, 9.2], [22.8, 0.4, 14, 10],
      // round, and down to the green
      [24.6, 4.4, 12.4, 13], [26.8, 7.4, 8, 19.5], [28.8, 4.4, 3.4, 23.4], [30.6, 0, 0.5, 23.6], [31.4, -1.3, 0, 23.1]
    ],
    LAND = WAY[WAY.length - 1][0],
    // where the camera is, seen from her, and what it looks at: [seconds, x, y, z, and x, y, z]
    EYE = [
      [0, 1.8, 0.1, 8.4, 1.8, 1.2, 0], [5, 1.4, -0.6, 8.8, 1.2, 1.5, 0], [7.4, 0, 0.9, 10.4, 0, 1.3, -2],
      [9.6, -1.2, 3.6, 13, -0.6, 0.2, -6], [12, -1, 4.2, 14, -0.8, -1.6, -14], [16.4, -0.4, 3.6, 13.4, -0.4, -1.4, -14],
      [20, 0.4, 2, 11, 0.2, 0, -8], [23, 0, 1.6, 11.4, 0, 0.4, -4], [26, -2, 2, 14, -1, -1, -4], [LAND, -2, 2, 15, -1, 1, -4]
    ],
    along = (list, t, n) => {
      let i = 0;
      while (i < list.length - 2 && list[i + 1][0] < t) i++;
      const a = list[i],
        b = list[i + 1],
        p = list[i - 1] || a,
        q = list[i + 2] || b,
        h = b[0] - a[0],
        k = clamp((t - a[0]) / h, 0, 1);
      return Array.from({ length: n }, (_, c) => {
        const u = c + 1,
          ma = p === a ? (b[u] - a[u]) / h : (b[u] - p[u]) / (b[0] - p[0]),
          mb = q === b ? 0 : (q[u] - a[u]) / (q[0] - a[0]);
        return (2 * k ** 3 - 3 * k * k + 1) * a[u] + (k ** 3 - 2 * k * k + k) * h * ma + (3 * k * k - 2 * k ** 3) * b[u] + (k ** 3 - k * k) * h * mb;
      });
    };

  let t = 0,
    turned = 'side';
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
  const fly = (dt, z) => {
    const [x, y, zz] = along(WAY, t, 3),
      [x2, y2, z2] = along(WAY, Math.min(LAND, t + 0.12), 3),
      dx = (x2 - x) / 0.12,
      dy = (y2 - y) / 0.12,
      dz = (z2 - zz) / 0.12;
    uni.x = x;
    uni.z = zz;
    uni.y = uni.floatY = 0;
    uni.lift = Math.max(0, y + Math.sin(t * 2.6) * 0.12 * clamp(y, 0, 1));
    // (from the side or from behind; the one she has holds a little longer, so that it does not flicker between them)
    const away = -dz > Math.abs(dx) * (turned === 'back' ? 0.7 : 1.3) && t < 22.6;
    turned = away ? 'back' : 'side';
    uni.view = turned;
    if (!away && Math.abs(dx) > 0.5) uni.face = Math.sign(dx);
    uni.lean = away ? clamp(-dx * 0.05, -0.2, 0.2) : clamp((dy / (Math.hypot(dx, dz) + 1)) * 0.42, -0.4, 0.4) * uni.face;
    // no! no: she shakes her head, all of her
    if (t > 20.9 && t < 22.6) uni.lean += Math.sin((t - 20.9) * 15) * 0.13 * Math.sin(((t - 20.9) / 1.7) * Math.PI);
    uni.flapping = t < LAND - 0.35;
    uni.beatRate = dy > 1 ? 9 : 5;
    K.walks(uni, false);
    seat(girl, 0);
    seat(z, 1);
  };
  /** the picture: beside her all the way, and at the end the one on the meadow */
  const eye = (cam, pos, look) => {
    const [ox, oy, oz, lx, ly, lz] = along(EYE, Math.min(t, LAND), 6),
      k = soft(24.4, LAND + 1.6, t),
      at = along(WAY, Math.min(t, LAND), 3),
      [wx, wz] = S.at([at[0], at[2]]);
    eyeAt.set(wx + ox, Math.max(1.2, at[1] + oy), wz + oz).lerp(pos, k);
    eyeTo.set(wx + lx, at[1] + ly, wz + lz).lerp(look, k);
    cam.position.copy(eyeAt);
    cam.lookAt(eyeTo);
    return eyeTo;
  };

  return {
    /** the whole of it; `then`: they stand on the meadow */
    go(then) {
      const z = K.sister();
      build();
      I.to('film');
      cloud.her = [0, 900, 0];
      t = 0;
      let from = null;
      K.play({ eye, rate: 6 }, [
        [LAND, (dt, _, first) => {
          if (first) {
            // (a little lower than on the meadow, for the film's black edge would lie over their feet)
            K.look(0.2, 22.6, {});
            K.film().shot = { near: 0, side: 0, lag: 0, yaw: 0, ...WEI, ly: 2.3 };
          }
          const was = t;
          t += dt;
          fly(dt, z);
          const now = s => was <= s && t > s;
          if (K.every(1.5, t, dt) && t < 8) sfx.whoosh();
          if (now(8.6)) sfx.harp?.();
          // the white swells up, over the roofs, right before her nose
          cloud.k[0] = 1 + 0.42 * soft(19.4, 20.9, t) * (1 - soft(23.4, 28, t));
          if (now(19.6)) sfx.puff();
          if (now(20.9)) sfx.neigh(1.2, 0.8);
          if (now(22.8)) sfx.whoosh();
          if (now(LAND - 0.1)) {
            sfx.thud(0.4);
            confetti(...((p) => [p[0], 0.1, p[1]])(S.at([uni.x, uni.z])), ['#e9e2c8', '#cfe0b0'], 8, S.starGeo, 1.2);
          }
          if (south && t > 17) pack();
        }],
        // off her back, one after the other
        [1.7, (dt, s, first) => {
          t += dt;
          uni.flapping = false;
          uni.lift = 0;
          uni.lean = 0;
          if (first) from = [[0.2, 22.6], [1.5, 22.9]];
          [[girl, 0, 0.35], [z, 1, 0.75]].forEach(([f, i, s0]) => {
            const k = 1 - soft(s0, s0 + 0.6, s);
            seat(f, i, k, from[i]);
            if (K.at(s0 + 0.55, s, dt)) sfx.hop();
            if (k === 0) f.lift = 0;
          });
          girl.lean = z.lean = 0;
        }],
        // and now? They look at the white, and at each other
        [1.2, (dt, s, first) => {
          t += dt;
          if (first) for (const f of [girl, z]) (f.poseName = null), K.stand(f, 'back');
        }],
        [1.3, (dt, s, first) => first && (K.stand(girl, 'side', 1), K.stand(z, 'side', -1))],
        [0.7, (dt, s, first) => first && [girl, z].forEach(f => K.stand(f, 'back'))]
      ], () => {
        pack();
        cloud.k[0] = 1;
        uni.beatRate = 0;
        then();
      });
    },
    info: () => ({ t: +t.toFixed(1), south: !!south })
  };
}
