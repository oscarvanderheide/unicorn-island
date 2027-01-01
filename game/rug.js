// The window lady (people3.js), her rug and her watering can (docs/islands/dorp-characters-plan.md; the idea is Claude's, Oscar,
// 2026-12-23: "sounds nice").
//
//   by herself  every so often she leans out and shakes her rug, or waters her window box; she waves when the girl passes
//   a tap       she shakes the rug too hard: it slips out of her hands, sails down and lands on the girl, if she stands
//               below, who then walks about as a rug with two feet. Nobody below: it lies on the path. A tap on the rug, there
//               or on her, and up it floats, back into the lady's hands
//   the next    she waters her box instead (turn and turn about). Whoever stands below gets it on her head, and up comes a
//               small flower in her hair. The lady laughs behind her hand. A tap on the girl, or on the flower, and it hops out of
//               her hair to the ground and is gone in a puff of petals; by itself it goes after a minute
//
// The rug is one real cloth: a sheet of points that lies flat, waves in the air, and hangs down round whoever is under it.
import { THREE, PAPER } from './kit.js';
import { glued } from './gifts.js';
import { PROPS3 } from './people3.js';
import { silhouette } from './scarf.js';

const NU = 25,
  NV = 19,
  WIDE = 1.25,
  DEEP = 0.86, // how big it lies on the path
  UP = 0.28; // (as she holds it, up in her window, it is a small thing)
const mix = (a, b, k) => a + (b - a) * k,
  lim = (v, a, b) => Math.max(a, Math.min(b, v)),
  soft = k => k * k * (3 - 2 * k);

/** the rug she shakes in the drawing: green with pink bands; a fringe at both ends, a pale cut edge */
function rugTexture() {
  const W = 320,
    H = 220,
    c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d'),
    F = 16;
  g.fillStyle = '#fbf5e9';
  for (let y = 5; y < H - 6; y += 12) {
    g.fillRect(0, y, F + 2, 7);
    g.fillRect(W - F - 2, y, F + 2, 7);
  }
  g.save();
  g.beginPath();
  g.rect(F, 0, W - 2 * F, H);
  g.clip();
  g.fillStyle = '#9ED9CF';
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#F4A6C4';
  for (const x of [44, 84, W - 96, W - 56]) g.fillRect(x, 0, 12, H);
  g.fillStyle = '#FBF5E9';
  for (const x of [66, W - 72]) g.fillRect(x, 0, 6, H);
  // (a row of diamonds along the middle)
  g.fillStyle = '#F2C65C';
  for (let y = 22; y < H; y += 44) {
    g.beginPath();
    g.moveTo(W / 2, y - 16);
    g.lineTo(W / 2 + 18, y);
    g.lineTo(W / 2, y + 16);
    g.lineTo(W / 2 - 18, y);
    g.fill();
  }
  g.globalCompositeOperation = 'multiply';
  g.drawImage(PAPER, 0, 0, 256, 256, 0, 0, W, H);
  g.restore();
  g.fillStyle = '#fbf5e9';
  g.fillRect(F, 0, W - 2 * F, 4);
  g.fillRect(F, H - 4, W - 2 * F, 4);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** win: windows() (villagers.js); below: [x, z] the spot under her window where the rug comes down */
export function rugLady(S, win, below) {
  const { girl, sfx } = S,
    p = win.peekers.raam,
    f = p.f,
    arms = p.arms; // (what she holds is on this card, out in front of the wall)
  const mat = new THREE.MeshStandardMaterial({
      map: rugTexture(),
      side: THREE.DoubleSide,
      roughness: 0.95,
      alphaTest: 0.5,
      // (its underside is not a black hole when it sails over our heads)
      emissive: '#5d8580',
      emissiveIntensity: 0.12,
      // (on the cobbles it lies over their pattern, not in it)
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -4
    }),
    geo = new THREE.PlaneGeometry(1, 1, NU - 1, NV - 1),
    rug = new THREE.Mesh(geo, mat),
    spin = new THREE.Group();
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, -0.5, 0), 1.6);
  geo.boundingBox = new THREE.Box3(new THREE.Vector3(-1.2, -1.6, -1.2), new THREE.Vector3(1.2, 0.5, 1.2));
  rug.frustumCulled = false;
  rug.castShadow = rug.receiveShadow = true;
  rug.userData.live = true;
  spin.add(rug);
  S.root.add(spin);
  spin.visible = false;

  let mode = 'home', // home | shake | sail | worn | lie | up | catch
    t = 0,
    turn = 0, // whose turn a tap is: 0 the rug, 1 the watering can
    day = 8 + Math.random() * 6,
    waved = false,
    wet = 0, // she is watering, for so long still
    drip = 0,
    time = 0,
    drape = 0, // 0 a flat cloth .. 1 hanging round her
    big = 1,
    flap = 0,
    from = [0, 0, 0],
    shape = { top: 1.2, r: 0.4 },
    was = [0, 0],
    drag = [0, 0],
    ends = 0,
    dark = false,
    ledge = 0;
  const count = { fell: 0, worn: 0, up: 0, flowers: 0 };
  const go = m => {
    mode = m;
    t = 0;
  };
  /** where she holds it */
  const hands = () => {
    const q = arms.point([120, 178]);
    // (never nearer the wall than this: her flower box sticks out under the window)
    return [q.x, q.y, Math.max(q.z + 0.08, p.w.at[2] + oz + p.h.out[1] * 0.62)];
  };
  const pos = [0, 0, 0],
    tilt = [0, 0];

  /* ---------------- the cloth ---------------- */
  const P = geo.attributes.position;
  const cloth = () => {
    const { top, r } = shape,
      hem = 0.27;
    for (let j = 0; j < NV; j++)
      for (let i = 0; i < NU; i++) {
        const u = (i / (NU - 1)) * 2 - 1,
          v = (j / (NV - 1)) * 2 - 1,
          d = Math.hypot(u, v),
          a = Math.atan2(v, u);
        // flat: a cloth in the air, its corners lagging behind
        const fx = (u * WIDE * big) / 2,
          fz = (v * DEEP * big) / 2,
          fy =
            (0.09 * Math.sin(u * 2.6 + time * 7) + 0.05 * Math.sin(v * 3 + u + time * 5.3)) * flap * big +
            0.13 * flap * big * (u * u + v * v * 0.6) * lim(ledge, -1, 1) +
            0.006 * Math.sin(u * 9 + v * 4) +
            0.008;
        let x = fx,
          y = fy,
          z = fz;
        if (drape > 0) {
          // round her: the middle on her hair, the rest straight down in folds, the four corners lowest
          const edge = 1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))),
            d0 = 0.44,
            k = lim((d - d0) / (edge - d0), 0, 1),
            q = Math.min(1, d / d0),
            corner = (edge - 1) / 0.4142,
            fold = Math.sin(a * 7) * 0.035 * k,
            rr = r * Math.sin((q * Math.PI) / 2) * (1 + 0.16 * k) + fold,
            low = hem - 0.14 * corner,
            wx = Math.cos(a) * rr + (drag[0] + Math.sin(time * 11) * drag[1]) * k * k,
            wz = Math.sin(a) * rr * 0.62,
            dome = top - 0.3 * (1 - Math.cos((q * Math.PI) / 2)),
            wy = mix(dome, low, k) + Math.abs(Math.sin(time * 11)) * drag[1] * 0.35 * k,
            // (the middle touches first, the ends come down after)
            w = soft(lim(drape * 1.9 - (d / 1.42) * 0.9, 0, 1));
          x = mix(x, wx, w);
          z = mix(z, wz, w);
          y = mix(fy, wy - top, w);
        }
        P.setXYZ(j * NU + i, x, y, z);
      }
    P.needsUpdate = true;
    geo.computeVertexNormals();
  };
  const [ox, oz] = S.at([0, 0]);
  const put = () => {
    spin.position.set(pos[0] - ox, pos[1], pos[2] - oz);
    rug.rotation.set(tilt[0], 0, tilt[1]);
  };
  /** no part of it goes into the lady's house: where it would, it lies against the front, and over her flower box */
  const spot = new THREE.Vector3();
  const offWall = () => {
    const [sn, cs] = p.h.out,
      [wx, wy, wz] = p.w.at,
      // (the box under her window, with what grows in it)
      low = wy - p.w.h / 2 - 0.24,
      high = wy - p.w.h / 2 + 0.04;
    rug.updateWorldMatrix(true, false);
    let moved = false;
    for (let n = 0; n < P.count; n++) {
      rug.localToWorld(spot.fromBufferAttribute(P, n));
      const dx = spot.x - wx - ox,
        dz = spot.z - wz - oz,
        across = dx * cs - dz * sn,
        out = dx * sn + dz * cs;
      // (how far out of the glass: the box, and below and beside it the shutters and the window boxes downstairs)
      const least = spot.y > low && spot.y < high && Math.abs(across) < p.w.w / 2 + 0.12 ? 0.48 : 0.38;
      if (Math.abs(across) > p.h.w / 2 + 0.05 || out >= least || out < -0.6) continue;
      spot.x += sn * (least - out);
      spot.z += cs * (least - out);
      rug.worldToLocal(spot);
      P.setXYZ(n, spot.x, spot.y, spot.z);
      moved = true;
    }
    if (!moved) return;
    P.needsUpdate = true;
    geo.computeVertexNormals();
  };
  const seat = () => {
    // onto her: from now on it goes where her own card goes
    girl.g.add(spin);
    spin.position.set(0, shape.top, 0);
    rug.rotation.set(0, 0, 0);
  };
  const unseat = () => {
    if (spin.parent === S.root) return;
    pos[0] = girl.g.position.x;
    pos[1] = girl.g.position.y + shape.top;
    pos[2] = girl.g.position.z;
    S.root.add(spin);
  };

  /* ---------------- under her window? ---------------- */
  const free = () =>
    !S.playing() &&
    !S.riding() &&
    !S.flying() &&
    !girl.swimming &&
    girl.g.visible &&
    (S.where() === 'dorp' || S.where() === undefined);
  const under = (r = 1.35) => free() && Math.hypot(girl.x - ox - below[0], girl.z - oz - below[1]) < r;

  /* ---------------- the flower in her hair ---------------- */
  let flower = null,
    bloom = 0,
    keep = 0,
    lift = 0,
    up = 0,
    stem = null, // (its card)
    fall = null; // (on its way down out of her hair: how long already, and to which side)
  const pluck = () => {
    if (!flower?.on() || fall) return false;
    fall = { t: 0, side: girl.view === 'side' ? -1 : 1 };
    girl.hopV = 1.8;
    sfx.pop();
    return true;
  };
  const gone = () => {
    flower.off();
    girl.mesh.remove(grip);
    fall = null;
    if (girl.onTap === pluck) girl.onTap = null;
  };
  // (the flower sticks out above her own card: this, unseen, lets a finger hit it there; only while it is on her)
  const grip = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.56), new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide }));
  grip.raycast = function (ray, hits) {
    if (flower?.on() && !fall) THREE.Mesh.prototype.raycast.call(this, ray, hits);
  };
  grip.userData.live = true;
  // (part of her: a tap on it does not make her walk up to it)
  grip.userData.worn = true;
  S.tap(grip, () => void pluck());
  const sprout = () => {
    if (!flower) flower = glued(girl, () => null, PROPS3.haarbloem.size, [0.5, 0.84], 0);
    if (fall) gone();
    if (flower.on()) return void (keep = 60);
    girl.onTap = pluck;
    const before = new Set(girl.mesh.children);
    flower.set('haarbloem', PROPS3.haarbloem, 0);
    stem = girl.mesh.children.find(c => !before.has(c));
    girl.mesh.add(grip);
    bloom = 0;
    keep = 60;
    lift = silhouette(girl).top;
    // (on top of a hat, if she wears one)
    up = Math.max(0, lift - 0.03 - (S.head(girl).y - girl.g.position.y));
    count.flowers++;
    sfx.pop();
    f.setFrame(5);
    win.lookOut('raam', 5, 3.2);
    sfx.giggle();
    wet = 0;
  };
  const stepFlower = dt => {
    if (!flower || !flower.on()) return;
    const m = stem;
    if (!m) return;
    keep -= dt;
    if (keep <= 0 || !girl.g.visible || S.where() !== 'dorp') {
      if (girl.g.visible) S.confetti(girl.x, girl.y + lift + 0.15, girl.z + 0.05, ['#7FA6E0', '#F6CF6A'], 7);
      return gone();
    }
    bloom = Math.min(1, bloom + dt * 1.3);
    const k = bloom < 1 ? soft(bloom) * (1 + Math.sin(bloom * Math.PI) * 0.25) : 1,
      head = S.head(girl);
    girl.mesh.worldToLocal(head);
    m.visible = true;
    m.scale.set(k, k, 1);
    m.rotation.z = Math.sin(time * (girl.walking ? 9 : 2)) * (girl.walking ? 0.13 : 0.05);
    m.position.set(head.x, head.y + up - 0.05, 0.02);
    grip.position.set(head.x, head.y + up + 0.09, 0.03);
    if (!fall) return;
    // up out of her hair, over in an arc, and down beside her feet
    fall.t += dt;
    const q = Math.min(1, fall.t / 0.75),
      high = m.position.y;
    m.position.x += fall.side * 0.52 * q;
    m.position.y = mix(high, 0.05, q * q) + Math.sin(q * Math.PI) * 0.28;
    m.rotation.z = -fall.side * q * 2.4;
    if (q < 1) return;
    m.getWorldPosition(spot);
    S.confetti(spot.x, spot.y + 0.06, spot.z + 0.05, ['#7FA6E0', '#F6CF6A', '#FBF5E9'], 9);
    gone();
  };

  /* ---------------- the water ---------------- */
  const dropMat = new THREE.MeshStandardMaterial({ color: '#8FC3E0', roughness: 0.6 }),
    dropGeo = new THREE.SphereGeometry(0.03, 8, 6),
    drops = Array.from({ length: 14 }, () => {
      const m = new THREE.Mesh(dropGeo, dropMat);
      m.userData.live = true;
      m.scale.y = 1.6;
      m.visible = false;
      S.root.add(m);
      return { m, t: -1, a: [0, 0, 0], b: [0, 0, 0] };
    });
  let hits = 0;
  const rain = dt => {
    // (she comes to the window first)
    if (wet > 0 && dark) wet = 0;
    if (wet > 0 && p.up >= 1) {
      wet -= dt;
      if (f.frame === 3 && (drip -= dt) <= 0) {
        drip = 0.13;
        const d = drops.find(q => q.t < 0);
        if (d) {
          const q = arms.point([214, 126]),
            on = under(),
            j = (Math.random() - 0.5) * 0.16;
          d.t = 0;
          d.on = on;
          d.a = [q.x - ox, q.y, q.z - oz + 0.1];
          d.b = on
            ? [girl.x - ox + j, girl.y + silhouette(girl).top - 0.05, girl.z - oz + 0.05]
            : [below[0] + 0.3 + j, 0.02, below[1] - 0.35 + j];
        }
      }
    }
    for (const d of drops) {
      if (d.t < 0) continue;
      d.t += dt / 0.62;
      const k = Math.min(1, d.t);
      d.m.visible = k < 1;
      d.m.position.set(mix(d.a[0], d.b[0], k), mix(d.a[1], d.b[1], k * k), mix(d.a[2], d.b[2], k));
      if (k < 1) continue;
      d.t = -1;
      if (Math.random() < 0.4 && S.audible(f.x, f.z)) sfx.tick();
      if (d.on && under() && mode !== 'worn' && ++hits > 6) {
        hits = 0;
        sprout();
      }
    }
  };
  const water = secs => {
    wet = secs;
    hits = 0;
    win.lookOut('raam', 3, secs);
  };

  /** the rug in her hands swings out to one side, and to the other */
  const flapRug = k => (p.frame = Math.floor(k) % 2 ? 6 : 2);

  /** a tap on her, or on her window */
  const tap = () => {
    // (her shutters are shut at night: then a tap is a knock like at any window)
    if (dark) return false;
    day = Math.max(day, 14);
    if (mode === 'home' && wet > 0) return true;
    if (mode === 'home' && turn === 0) {
      turn = 1;
      win.lookOut('raam', 2, 3);
      sfx.hello && sfx.hello();
      go('shake');
    } else if (mode === 'home') {
      turn = 0;
      sfx.hello && sfx.hello();
      water(5);
    } else if (mode === 'worn' || mode === 'lie') {
      // (her rug is down there: she laughs at that)
      win.lookOut('raam', 5, 2.4);
      sfx.giggle();
    }
    return true;
  };
  /** up it goes again, back into her hands */
  const floatUp = () => {
    if (mode !== 'worn' && mode !== 'lie') return;
    if (mode === 'worn') unseat();
    from = [...pos];
    sfx.whoosh();
    go('up');
  };
  S.tap(rug, floatUp);
  f.onTap = arms.onTap = tap;

  return {
    tap,
    up: floatUp,
    /** (for tests: __p.toyDo('kleed', 'show', 3)) her in drawing `frame`; -1: away from the window */
    show: (frame, secs = 60) => {
      day = 99;
      if (frame < 0) p.want = 0;
      else win.lookOut('raam', frame, secs);
    },
    state: () => ({
      mode,
      turn,
      ...count,
      drape: +drape.toFixed(2),
      frame: f.frame,
      wet: +wet.toFixed(1),
      flower: !!(flower && flower.on()),
      at: [...pos]
    }),
    step({ dt, eve }) {
      t += dt;
      time += dt;
      const night = (dark = eve > 0.72);
      rain(dt);
      stepFlower(dt);
      const gx = girl.x - ox,
        gz = girl.z - oz;
      if (mode === 'home' && !night) {
        // her own day
        if (p.frame === 2 || p.frame === 6) flapRug(time * 3.5);
        const d = Math.hypot(gx - (f.x - ox), gz - (f.z - oz + 1.2));
        if (d < 3.2 && !waved) {
          waved = true;
          win.lookOut('raam', 1, 3);
        }
        if (d > 5) waved = false;
        if ((day -= dt) <= 0) {
          day = 22 + Math.random() * 18;
          if (Math.random() < 0.5) {
            win.lookOut('raam', 2, 4.5);
            if (S.audible(f.x, f.z)) sfx.flutter();
          } else water(4.5);
        }
      } else if (mode === 'shake') {
        if (night) go('home');
        // (she comes to the window with it first)
        else if (p.up < 1) t = 0;
        // harder and harder ...
        flapRug(t * (3 + t * 2));
        if (Math.floor(t * 4) !== Math.floor((t - dt) * 4)) sfx.flutter();
        if (t > 1.25) {
          // ... and there it goes
          win.lookOut('raam', 4, 4);
          f.setFrame(4);
          arms.setFrame(4);
          from = hands();
          // (there from its first picture: not for one frame where it lay the last time)
          pos.splice(0, 3, ...from);
          big = UP;
          flap = 1;
          tilt[0] = tilt[1] = 0;
          count.fell++;
          drape = 0;
          spin.visible = true;
          sfx.whoosh();
          go('sail');
        }
      } else if (mode === 'sail') {
        // down like a leaf: a swing to the right, one to the left, and flat
        const T = 2.3,
          k = Math.min(1, t / T),
          on = under(1.6),
          sh = on ? silhouette(girl) : null,
          gy = on ? girl.y + sh.top : (S.heightAt(below[0] + ox, below[1] + oz) ?? 0) + 0.045,
          to = on ? [girl.x, gy, girl.z] : [below[0] + ox, gy, below[1] + oz],
          sway = Math.sin(k * Math.PI * 3) * (1 - k);
        if (sh) shape = sh;
        // (out from the wall first, then over to where it lands)
        pos[0] = mix(from[0], to[0], soft(k)) + sway * 0.55;
        pos[1] = mix(from[1], to[1], k) + Math.abs(sway) * 0.16 + Math.sin(k * Math.PI) * 0.12;
        // (first out, past the flower box, also when she stands close to the wall; then over to her)
        const out = Math.max(to[2], from[2] + 0.05);
        pos[2] = mix(mix(from[2], out, soft(Math.min(1, k * 1.6))), to[2], soft(lim((k - 0.5) / 0.5, 0, 1)));
        big = mix(UP, 1, soft(Math.min(1, k * 1.5)));
        flap = mix(1, 0.15, k * k);
        ledge = Math.cos(k * Math.PI * 6);
        tilt[0] = 0.45 * (1 - k) * (0.5 + 0.5 * Math.cos(k * 5));
        tilt[1] = -Math.cos(k * Math.PI * 3) * 0.5 * (1 - k);
        if (k >= 1) {
          if (on) {
            count.worn++;
            girl.flossT = 0;
            was = [girl.x, girl.z];
            tilt[0] = tilt[1] = 0;
            seat();
            sfx.puff();
            go('worn');
          } else {
            sfx.puff();
            go('lie');
          }
          win.lookOut('raam', 5, 3.4);
          sfx.giggle();
        }
      } else if (mode === 'worn') {
        drape = Math.min(1, drape + dt * 2.6);
        flap = Math.max(0, flap - dt);
        // its hem stays behind when she walks, and swings from foot to foot
        const vx = lim((girl.x - was[0]) / Math.max(dt, 0.004), -3, 3),
          go2 = girl.walking ? 1 : 0;
        was = [girl.x, girl.z];
        drag[0] = mix(drag[0], -vx * 0.05, Math.min(1, dt * 7));
        drag[1] = mix(drag[1], go2 * 0.05, Math.min(1, dt * 7));
        shape = silhouette(girl);
        spin.position.y = shape.top;
        // (off to do something else in it? then it goes home by itself)
        ends = free() && Math.hypot(gx - below[0], gz - below[1]) < 17 && !night ? 0 : ends + dt;
        if (ends > 0.05) {
          ends = 0;
          floatUp();
        }
      } else if (mode === 'lie') {
        flap = Math.max(0, flap - dt);
        tilt[0] = tilt[1] = 0;
        if (night) floatUp();
      } else if (mode === 'up') {
        const h = hands(),
          far = Math.hypot(h[0] - from[0], h[2] - from[2]),
          T = 1.7 + Math.min(1.4, far * 0.12),
          k = Math.min(1, t / T);
        drape = Math.max(0, drape - dt * 2.8);
        flap = Math.min(1, flap + dt * 3);
        ledge = Math.cos(t * 6);
        const e = soft(k),
          // (first straight up, clear of her, then across)
          over = soft(lim((k - 0.22) / 0.78, 0, 1)),
          sway = Math.sin(k * Math.PI * 3) * (1 - k) * k * 1.4;
        pos[0] = mix(from[0], h[0], over) + sway * 0.4;
        pos[1] = mix(from[1], h[1], e) + Math.sin(k * Math.PI) * (0.5 + far * 0.05);
        // (out from the wall while it rises: never up through the flower box)
        pos[2] = mix(mix(from[2], Math.max(from[2], h[2]), soft(lim(k / 0.3, 0, 1))), h[2], over);
        big = mix(1, UP, soft(lim((k - 0.4) / 0.6, 0, 1)));
        tilt[0] = 0.35 * Math.sin(k * Math.PI);
        tilt[1] = Math.sin(k * Math.PI * 3) * 0.3 * (1 - k);
        if (!night) win.lookOut('raam', 4, 1);
        if (k >= 1) {
          count.up++;
          spin.visible = false;
          drape = 0;
          drag = [0, 0];
          if (!night) win.lookOut('raam', 2, 1.4);
          sfx.flutter();
          go('catch');
        }
      } else if (mode === 'catch') {
        flapRug(t * 3.5);
        if (t > 1.4) {
          if (!night) win.lookOut('raam', 1, 1.6);
          go('home');
        }
      }
      if (spin.visible) {
        cloth();
        if (mode !== 'worn') put();
        if (mode !== 'lie') offWall();
      }
    }
  };
}
