// The castle's own flag came off its tower when it fell, and the rain has washed it as white as a sheet. It hangs to dry on the
// east lawn with six pots of paint before it. A tap on the cloth: she throws paint there, and her sister throws the same on the
// other half, so whatever they do becomes a picture with two sides that match, as in a folded paper. A finger that goes on
// moving goes on throwing. The seventh pot is water: what it hits is white again. One of the king's ermines dips its tail in the
// colour they have. What they made hangs on the castle once it stands, over the dance, and on the roof beside mama.
//   P.flag   the picture: a list of [x, y (in hundredths of the cloth), colour, seed]
import { THREE, rng } from './kit.js';
import { partCard, standCard } from './cardfield.js';
import { piece, ink, line, E, C, U, P as Po } from './cut.js';
import { TRY } from './proef-cards.js';
import { AT } from './proef-land.js';
import { P, soft, mix, clamp, keep } from './proef-kit.js';

const W = 5.2,
  H = 3.4,
  LOW = 0.72, // (the cloth's lower edge above the grass)
  PXW = 624,
  PXH = 408,
  LINEN = '#FCF8F1',
  NOTES = [262, 294, 330, 392, 440, 523, 659];
/** six paints; the last is water */
export const PAINT = ['#E5535C', '#F0954C', '#F2C65C', '#6FBF73', '#5AA7D6', '#A07FD8', LINEN];

/** one splat, `k` of the way there (it spreads, and then it runs down a little) */
function splat(g, x, y, c, seed, side, k = 1) {
  const R = rng(seed * 31 + 7),
    r = 34 + R() * 15,
    q = r * (0.45 + 0.55 * soft(0, 0.3, k)),
    n = 7 + Math.floor(R() * 4),
    a0 = R() * 6.28,
    L = [E(x, y, q * 0.7, q * 0.66)];
  for (let i = 0; i < n; i++) {
    const a = a0 + ((i + R() * 0.5) / n) * 6.283,
      far = q * (0.82 + R() * 0.5),
      dx = Math.cos(a) * far * side,
      dy = Math.sin(a) * far;
    L.push(C(x, y, x + dx, y + dy, q * 0.24, q * (0.1 + R() * 0.09)));
    if (R() < 0.55) L.push(E(x + dx * 1.42, y + dy * 1.42, q * 0.1, q * 0.1));
  }
  const run = soft(0.2, 1, k);
  for (let i = 0; i < 2; i++) {
    const dx = (R() - 0.5) * r * 0.9 * side,
      l = r * (0.7 + R() * 1.0) * run;
    if (run > 0) L.push(C(x + dx, y + q * 0.3, x + dx, y + q * 0.5 + l, 5.4, 4.2), E(x + dx, y + q * 0.5 + l, 6, 7));
  }
  ink(g, PAINT[c], U(...L));
}
const both = (g, [u, v, c, seed], k = 1) => {
  splat(g, (u / 100) * PXW, (v / 100) * PXH, c, seed, 1, k);
  splat(g, (1 - u / 100) * PXW, (v / 100) * PXH, c, seed, -1, k);
};
/** the cloth and all that is on it */
const paintAll = g => {
  // (cut.js: this is the coloured side)
  g.colour = true;
  g.fillStyle = LINEN;
  g.fillRect(0, 0, PXW, PXH);
  for (const s of P.flag || []) both(g, s);
};
const sheet = () => {
  const c = document.createElement('canvas');
  c.width = PXW;
  c.height = PXH;
  paintAll(c.getContext('2d'));
  return c;
};
const texture = c => {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};
export const painted = () => !!P.flag?.length;
/** her flag on a card of its own, for wherever it hangs. side -1, 1: the left or the right half of it, as a long pennant with a
 *  point; 0: all of it, with a wavy edge */
export function herFlag(w, h, side = 0) {
  const all = sheet(),
    c = document.createElement('canvas'),
    k = 130;
  c.width = Math.round(w * k);
  c.height = Math.round(h * k);
  const g = c.getContext('2d'),
    [cw, ch] = [c.width, c.height];
  const path = (m, col) => {
    g.beginPath();
    if (side) [[m, m], [cw - m, m], [cw - m, ch * 0.86 - m * 0.4], [cw / 2, ch - m * 1.2], [m, ch * 0.86 - m * 0.4]].forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p)));
    else {
      g.moveTo(0, m + 4);
      g.bezierCurveTo(cw * 0.35, m - 6, cw * 0.6, m + 14, cw - m, m + 2);
      g.lineTo(cw - m, ch - m - 8);
      g.bezierCurveTo(cw * 0.6, ch - m + 6, cw * 0.35, ch - m - 14, 0, ch - m - 4);
    }
    g.closePath();
    if (col) (g.fillStyle = col), g.fill();
  };
  path(0, '#FFFDF7');
  path(5);
  g.save();
  g.clip();
  // (as much of it as fits, from the middle outwards)
  const part = side ? Math.min(0.5, (cw / ch) * (PXH / PXW)) : 1,
    from = side < 0 ? 0.5 - part : side > 0 ? 0.5 : 0;
  g.drawImage(all, from * PXW, 0, part * PXW, PXH, 0, 0, cw, ch);
  g.restore();
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h, side ? 1 : 10, 1).translate(side ? 0 : w / 2, -h / 2, 0), new THREE.MeshStandardMaterial({ map: texture(c), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.95 }));
  m.userData.live = m.userData.walkIn = true;
  return m;
}

const frame = { w: 640, h: 470, draw: g => {
  piece(g, '#A87C52', U(C(26, 462, 26, 26, 9, 8), C(614, 462, 614, 26, 9, 8)));
  piece(g, '#8D6A48', C(8, 34, 632, 34, 8, 8), 0.6);
  piece(g, '#E6B748', U(E(26, 16, 12, 12), E(614, 16, 12, 12)), 0.5);
  for (const x of [92, 206, 320, 434, 548]) piece(g, '#E9849F', Po([[x - 7, 24], [x + 7, 24], [x + 6, 60], [x - 6, 60]]), 0.4);
} };
const pot = c => ({ w: 110, h: 104, draw: g => {
  const water = c === 6;
  line(g, '#B8A98F', 4, [[16, 40], [22, 8], [55, 0], [88, 8], [94, 40]]);
  piece(g, water ? '#C99A62' : '#EFE6D6', Po([[12, 34], [98, 34], [90, 100], [20, 100]]));
  if (water) for (const y of [52, 84]) line(g, '#A87C4A', 5, [[15, y], [95, y]]);
  else ink(g, PAINT[c], Po([[12, 34], [98, 34], [96, 46], [86, 50], [82, 68], [72, 68], [68, 48], [44, 46], [38, 58], [30, 58], [26, 46], [13, 44]]));
  piece(g, water ? '#CFE9F2' : PAINT[c], E(55, 34, 43, 11), 0.3);
  if (water) for (const [x, y, r] of [[34, 26, 11], [52, 20, 14], [74, 27, 10]]) piece(g, '#FFFFFF', E(x, y, r, r), 0.3);
  else ink(g, 'rgba(255,255,255,.4)', E(42, 31, 13, 3));
} });

export function flagYard(S, K, L, I) {
  const { girl, uni } = S,
    [FX, FZ] = AT.flag,
    snd = (n, ...a) => S.sfx[n]?.(...a),
    canvas = document.createElement('canvas');
  canvas.width = PXW;
  canvas.height = PXH;
  const g = canvas.getContext('2d'),
    tex = texture(canvas);
  paintAll(g);

  /* ---------------- what stands there ---------------- */
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(W, H, 22, 14), new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: 0.95 })),
    at = cloth.geometry.attributes.position,
    rest = at.array.slice();
  cloth.position.set(FX, LOW + H / 2, FZ + 0.06);
  cloth.castShadow = cloth.receiveShadow = true;
  cloth.userData.live = true;
  L.later.add(cloth);
  const stand = standCard(frame, 4.42);
  stand.position.set(FX, 0, FZ);
  L.later.add(stand);
  S.wall(FX, FZ, W / 2 + 0.35, 0.16);
  const POTZ = FZ + 0.95,
    pots = PAINT.map((c, i) => {
      const m = standCard(pot(i), 0.62);
      m.position.set(FX + (i - 3) * 0.78, 0, POTZ);
      m.userData.live = true;
      L.later.add(m);
      return { m, x: FX + (i - 3) * 0.78, up: 0 };
    });
  S.wall(FX, POTZ, 2.75, 0.2);
  const erm = K.folk('hermelijnkwast', TRY.ermineBrush, { bob: 0.05, sway: 0.05, pace: 2.2, frame: (f, tick) => (f.goes ? Math.floor(tick / 2) % 2 : 2 + have) });
  erm.g.visible = false;

  /* ---------------- throwing ---------------- */
  let playing = false,
    have = 4,
    chose = false,
    since = 0,
    thrown = 0,
    finger = null,
    wait = 0,
    came = true,
    seed = 1 + ((P.flag?.length || 0) * 7) % 900;
  const balls = [],
    wet = [],
    rings = [];
  const ball = () => {
    let b = balls.find(q => q.t >= 1);
    if (!b) {
      const m = new THREE.Mesh(new THREE.CircleGeometry(0.15, 14), new THREE.MeshStandardMaterial({ roughness: 0.9 }));
      m.userData.live = m.userData.walkIn = true;
      m.raycast = () => {};
      S.root.add(m);
      balls.push((b = { m, t: 1 }));
    }
    return b;
  };
  const toss = (f, u, v, s, wait) => {
    const b = ball();
    b.m.material.color.set(have === 6 ? '#CFE9F2' : PAINT[have]);
    Object.assign(b, { t: -wait / 0.36, f, to: [FX + (u - 0.5) * W, LOW + (1 - v) * H, FZ + 0.1], s, from: null });
  };
  const throwAt = (u, v) => {
    u = clamp(u, 0.03, 0.97);
    v = clamp(v, 0.04, 0.94);
    // (she throws at her own half, whichever half the finger is on)
    const s = [Math.round(Math.min(u, 1 - u) * 100), Math.round(v * 100), have, (seed = (seed % 997) + 1)],
      her = u <= 0.5 ? girl : K.sis(),
      other = her === girl ? K.sis() : girl;
    toss(her, u, v, s, 0);
    toss(other, 1 - u, v, null, 0.1);
    thrown++;
    since++;
    // (nobody has touched a pot yet: the ermine sees to it)
    if (!chose && since > 5) choose((have + 1) % 6, true);
  };
  const choose = (i, self) => {
    if (!self) chose = true;
    have = i;
    since = 0;
    pots[i].up = 1;
    snd('note', NOTES[i], 0.5);
    snd('blub');
  };
  const land = b => {
    b.m.visible = false;
    const [x, y] = b.to;
    rings.push({ x: x - FX, y: y - LOW - H / 2, t: 0 });
    if (rings.length > 6) rings.shift();
    snd('splash', 0.8);
    if (!b.s) return;
    snd('note', NOTES[b.s[2]] * (b.s[1] < 40 ? 2 : 1), 0.5);
    P.flag = [...(P.flag || []), b.s].slice(-260);
    wet.push({ s: b.s, t: 0 });
  };
  const spot = (cx, cy) => {
    const p = S.fingerAt(cx, cy, new THREE.Vector3(0, 0, FZ + 0.06));
    return p && [(p.x - FX) / W + 0.5, 1 - (p.y - LOW) / H];
  };
  const toy = {
    name: 'vlag',
    rate: 1.6,
    look: [FX, FZ + 2.6],
    shot: { span: 12.6, tall: 9, rise: 0.15, ly: 2.05, dof: 0.2, range: 4, haze: 0.5, fx: 1, fz: 1, lag: 1, yaw: 0, fy: 0 },
    touch(far, cx, cy) {
      const q = S.fingerAt(cx, cy, new THREE.Vector3(0, 0, POTZ)),
        i = q && q.y < 0.72 && q.y > -0.25 ? pots.findIndex(o => Math.abs(o.x - q.x) < 0.4) : -1;
      if (i >= 0) {
        choose(i);
        return true;
      }
      const s = spot(cx, cy);
      if (!s) return true;
      if (s[0] < -0.12 || s[0] > 1.12 || s[1] > 1.3) {
        stop();
        return true;
      }
      throwAt(...s);
      finger = s;
      wait = 0.2;
      return {
        move(x, y) {
          finger = spot(x, y) || finger;
        },
        end: () => (finger = null),
        cancel: () => (finger = null)
      };
    },
    step(dt, q) {
      uni.busy = true;
      if (q?.act) throwAt(0.15 + Math.random() * 0.35, 0.15 + Math.random() * 0.6);
      if (q && Math.hypot(q.x || 0, q.y || 0) > 0.5 && !finger) return stop();
      wait -= dt;
      if (finger && wait <= 0 && finger[0] > 0 && finger[0] < 1 && finger[1] > 0 && finger[1] < 1) {
        wait = 0.17;
        throwAt(...finger);
      }
      [[girl, -3.15], [K.sis(), 3.15]].forEach(([f, dx]) => {
        K.walks(f, false);
        f.x = mix(f.x, FX + dx, 1 - Math.exp(-dt * 7));
        f.z = mix(f.z, FZ + 2.4, 1 - Math.exp(-dt * 7));
        f.view = 'back';
        f.poseName = (f.threw ?? 9) < 0.3 ? 'up' : null;
        f.threw = (f.threw ?? 9) + dt;
      });
      if (K.go(uni, FX + 4.7, FZ + 2.7, dt, 2.6)) K.stand(uni, 'side', -1);
    }
  };
  const start = () => {
    if (playing || K.film() || S.riding() || S.playing()) return;
    playing = true;
    finger = null;
    S.play(toy);
  };
  const stop = () => {
    if (!playing) return;
    playing = false;
    finger = null;
    came = false;
    for (const f of [girl, K.sis()]) f.poseName = null;
    S.stopPlay();
    K.lineUp([K.sis(), uni]);
    keep();
    if (I.stage === 'staat') hoist(true);
  };
  const come = hit => {
    const p = hit?.point,
      was = playing;
    S.walkThen(FX - 3.15, FZ + 2.4, () => {
      start();
      if (!was && p && playing) throwAt((p.x - FX) / W + 0.5, 1 - (p.y - LOW) / H);
    });
  };
  S.tap(cloth, come, 'vlag');
  pots.forEach((o, i) => S.tap(o.m, () => S.walkThen(FX - 3.15, FZ + 2.4, () => (start(), choose(i)))));
  erm.onTap = () => {
    erm.hopV = 2.6;
    snd('squeak');
  };

  /* ---------------- on the castle ---------------- */
  let up = null,
    roll = 1;
  /** her picture beside the front door, half of it on each side, and small ones on the towers */
  const hoist = quick => {
    if (up) for (const m of up) m.removeFromParent(), m.geometry.dispose(), m.material.map.dispose(), m.material.dispose();
    up = null;
    if (!painted()) return;
    const u = 20 / 900;
    up = [[140, 606, 1.72, 3.05, -1], [622, 606, 1.72, 3.05, 1], [141, 281, 1.5, 1.0, 0], [623, 281, 1.5, 1.0, 0]].map(([x, y, w, h, side]) => {
      const m = herFlag(w, h, side);
      m.position.set((x - 380) * u, (880 - y) * u, 0.09);
      m.castShadow = false;
      L.house.g.add(m);
      return m;
    });
    roll = quick ? 1 : 0;
    if (!quick) snd('fwoop', 0.8);
  };

  return {
    hoist,
    settle() {
      erm.g.visible = P.at !== 'feest';
      K.put(erm, pots[have].x + 0.1, POTZ + 0.5);
      if (['staat', 'feest'].includes(P.at)) hoist(true);
    },
    shots: [[FX - 8.5, FZ - 2.5, FX + 7, FZ + 5, { name: 'vlag', span: 12.6, tall: 9, rise: 0.15, ly: 2.05, ahead: 0.3, fz: 0.7, az: FZ + 2.6, ax: FX, fx: 0.4, dof: 0.2, range: 4 }]],
    info: () => ({ vlag: P.flag?.length || 0, verf: have, gooit: playing }),
    step(dt) {
      const t = K.time();
      if (up && roll < 1) {
        roll = Math.min(1, roll + dt / 0.7);
        up.forEach(m => (m.scale.y = 0.04 + 0.96 * soft(0, 1, roll)));
      }
      if (up) for (const m of up.slice(2)) m.scale.x = 1 + 0.05 * Math.sin(t * 2.3 + m.position.x);
      if (window.__p && !window.__p.vlag) window.__p.vlag = { pots: () => pots.map(o => S.onScreen?.(o.x, 0.4, POTZ)) };
      if (Math.abs(girl.x - FX) > 26 || !erm.g.visible) return;
      // the balls on their way
      for (const b of balls) {
        if (b.t >= 1) continue;
        const was = b.t;
        b.t = Math.min(1, b.t + dt / 0.36);
        if (b.t < 0) {
          b.m.visible = false;
          continue;
        }
        if (!b.from) {
          b.from = [b.f.x + 0.22, b.f.H * 1.08, b.f.z - 0.1];
          b.f.threw = 0;
          b.f.hopV = 1.1;
          snd('swish', 0.8);
        }
        void was;
        b.m.visible = true;
        const k = b.t;
        b.m.position.set(mix(b.from[0], b.to[0], k), mix(b.from[1], b.to[1], k) + Math.sin(k * Math.PI) * 0.5, mix(b.from[2], b.to[2], k));
        b.m.scale.set(1, 1 + 0.25 * Math.sin(k * 9), 1);
        if (b.t >= 1) land(b);
      }
      // what is still running
      for (let i = wet.length - 1; i >= 0; i--) {
        const w = wet[i];
        w.t += dt / 0.9;
        both(g, w.s, Math.min(1, w.t));
        tex.needsUpdate = true;
        if (w.t >= 1) wet.splice(i, 1);
      }
      // the cloth: a breath of wind, and a dent that goes round wherever something hit it
      for (const r of rings) r.t += dt;
      while (rings.length && rings[0].t > 1.2) rings.shift();
      for (let i = 0; i < at.count; i++) {
        const x = rest[i * 3],
          y = rest[i * 3 + 1],
          loose = 0.3 + 0.7 * soft(H / 2, -H / 2, y);
        let z = Math.sin(t * 1.3 + x * 1.5) * 0.05 * loose + Math.sin(t * 2.1 - x * 2.6 + y) * 0.02 * loose;
        for (const r of rings) {
          const d = Math.hypot(x - r.x, y - r.y);
          z -= Math.sin((d - r.t * 5) * 3.2) * 0.13 * Math.exp(-d * 0.9) * (1 - r.t / 1.2);
        }
        at.array[i * 3 + 2] = z;
      }
      at.needsUpdate = true;
      cloth.geometry.computeVertexNormals();
      // the pots, and the ermine at the one they have
      pots.forEach((o, i) => {
        o.up = Math.max(0, o.up - dt / 0.4);
        o.m.position.y = Math.sin(o.up * Math.PI) * 0.22;
        o.m.rotation.z = playing && i === have ? Math.sin(t * 5) * 0.05 : 0;
      });
      if (K.go(erm, pots[have].x + 0.1, POTZ + 0.5, dt, 4)) K.stand(erm, null, 1);
      // (she stands still before it: that is asking for paint)
      if (girl.walking) came = true;
      if (!playing && came && !girl.walking && !S.flying() && Math.abs(girl.x - FX) < 3.8 && Math.abs(girl.z - FZ - 2.4) < 0.75) start();
    }
  };
}
