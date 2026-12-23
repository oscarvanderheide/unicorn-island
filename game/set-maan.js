// The moon, seen from the side (Oscar, 2026-12-01: "we reach the moon and can walk around it like in a sideview where we
// stick to the moon and halfway are like upside down"). A room far beside the world, like the dive: a round paper moon
// hanging in the dark among pinprick stars, their own world of islands small and blue in the sky. The rocket from the
// rocket islet (set-raket.js) brings her here and takes her home.
//   arriving     the quiet drift: the rocket crosses the stars on a small flame, the camera pushes in on the moon, the
//                rocket turns upright over its top and sets down in puffs of dust; out hop she, her unicorn and her sister
//   walking      all the way round: every step a slow, floaty bounce (no jump button: walking on the moon is hopping). The
//                stick, the arrows or a finger beside her push her along the ground where she stands, so right on top is
//                left underneath; a tap somewhere on the moon walks her there, and if it is far she takes one long
//                floating leap. The camera follows her but never turns: underneath she really is upside down
//   footprints   stay in the dust where she has walked
//   the pebbles  a heap of moon pebbles: a tap and she picks one up; a tap anywhere and she throws it there. Thrown softly
//                it falls nearby; harder, it goes round the moon and bonks her on the back of the head; far too hard and it
//                flies off and is a new star (a small real orbit: the moon pulls it towards its middle)
//   the flag     rolled up against the rocket: a tap and she plants it on the top, and it stays (saved)
//   the dust     the glittering crater right underneath: there, upside down, she scoops moon dust into a pouch (a fanfare;
//                the pouch goes into her row: dust.js)
//   going home   a tap on the rocket: they hop in, it lifts off, the moon gets small, and the rocket islet's way home begins
import { THREE, paper, card, edgeMat, sunPts, circlePts, blob, cloudPts } from './kit.js';
import { E, C, P as PP, piece, ink, eye } from './cut.js';
import { makeRocket, WINDOWS, DOOR } from './rocket.js';
import { POUCH } from './dust.js';

const R = 4, // the moon's radius
  ZF = 0.85, // where the figures stand: in front of its face
  ZM = 0, // the moon's middle, front to back (its card is 1.2 thick)
  GM = 30, // how hard it pulls a thrown pebble
  WALK = 1.25; // how fast she goes round (steps a second, along the ground)
const T_ROCKET = 0,
  T_FLAG = 0.55,
  T_PEBBLES = 1.5,
  T_DUST = Math.PI;

/** the flag's cloth: pink, a unicorn's horn and a star on it */
const FLAG = {
  w: 160,
  h: 120,
  frames: 2,
  size: 0.5,
  thing: true,
  draw(g, f) {
    const wv = f ? -1 : 1;
    piece(
      g,
      '#f4a6c4',
      PP([
        [10, 14],
        [80, 14 + wv * 6],
        [150, 14],
        [150, 106],
        [80, 106 + wv * 6],
        [10, 106]
      ])
    );
    ink(
      g,
      '#fcf8f1',
      PP([
        [62, 88],
        [80, 24],
        [98, 88]
      ])
    );
    ink(g, '#e6b748', C(66, 70, 94, 62, 3));
    ink(g, '#e6b748', C(70, 54, 90, 48, 3));
    ink(g, '#fff3c4', E(124, 36, 10, 10));
  }
};
/** the moon rabbit is for another night; the moon's own little things: a pebble */
const pebbleGeo = (() => {
  const pts = circlePts(0.09, 7, 10);
  return pts;
})();

export default {
  name: 'maan',
  build(S) {
    const root = S.root,
      { girl, uni, sfx } = S,
      [ox, oz] = S.at([0, 0]),
      P = c => paper(c),
      put = (m, x, y, z) => {
        m.position.set(x, y, z);
        root.add(m);
        return m;
      };
    const CY = 0; // the moon's middle, up and down
    const surf = (th, h = 0) => [Math.sin(th) * (R + h), CY + Math.cos(th) * (R + h)]; // a place round the moon: [x, y]

    /* ---------------- the dark, the stars, their world in the sky ---------------- */
    const night = new THREE.Mesh(
      new THREE.PlaneGeometry(260, 160),
      new THREE.MeshBasicMaterial({ color: '#1d1b35', fog: false })
    );
    night.position.set(0, 0, -14);
    night.userData.live = true;
    root.add(night);
    const starMat = new THREE.MeshBasicMaterial({ color: '#f6e7ad', fog: false }),
      starMat2 = new THREE.MeshBasicMaterial({ color: '#dfe3f2', fog: false });
    const twinkles = [];
    {
      let s = 7;
      const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 150; i++) {
        const big = rnd() < 0.15,
          m = new THREE.Mesh(
            new THREE.CircleGeometry(big ? 0.09 : 0.045, big ? 5 : 6),
            rnd() < 0.6 ? starMat : starMat2
          );
        m.position.set(-46 + rnd() * 92, -26 + rnd() * 52, -13.5);
        m.userData.live = true;
        root.add(m);
        if (big) twinkles.push({ m, ph: rnd() * 6 });
      }
    }
    // a few bigger paper stars, glowing
    for (const [x, y, r] of [
      [-12, 7.5, 0.35],
      [10.5, 6.2, 0.28],
      [14, -5.5, 0.32],
      [-15, -4.6, 0.25],
      [6, 9.6, 0.22]
    ]) {
      const m = card(sunPts(r, 5), 0.03, paper('#f6e7ad', { extra: { emissive: '#f6e7ad', emissiveIntensity: 0.8 } }));
      m.castShadow = false;
      put(m, x, y, -9);
      twinkles.push({ m, ph: x });
    }
    // their own world, small and blue in the sky: sea, the islands as green blobs, a cloud
    const home = new THREE.Group();
    home.position.set(-10.5, 5.4, -8);
    home.userData.live = true;
    root.add(home);
    {
      const m = card(
        circlePts(1.7, 3, 40),
        0.06,
        paper('#5f9fae', { extra: { emissive: '#5f9fae', emissiveIntensity: 0.35 } })
      );
      m.castShadow = false;
      home.add(m);
      for (const [x, y, rx, ry, c, seed] of [
        [-0.5, 0.3, 0.55, 0.38, '#a8c98a', 1],
        [0.35, 0.55, 0.32, 0.22, '#a8c98a', 2],
        [0.55, -0.35, 0.42, 0.28, '#f2d27a', 3],
        [-0.25, -0.8, 0.3, 0.2, '#a8c98a', 4],
        [0.1, 1.25, 0.4, 0.16, '#eef3f8', 5]
      ]) {
        const b = card(
          blob(0, 0, rx, ry, 1400 + seed, 20, 0.12).map(([a, z]) => [a, -z]),
          0.03,
          paper(c, { extra: { emissive: c, emissiveIntensity: 0.3 } })
        );
        b.position.set(x, y, 0.05);
        b.castShadow = false;
        home.add(b);
      }
      const cl = card(
        cloudPts(0.9, 7),
        0.03,
        paper('#f7f1e6', { extra: { emissive: '#f7f1e6', emissiveIntensity: 0.3 } })
      );
      cl.position.set(-0.4, -0.2, 0.09);
      cl.castShadow = false;
      home.add(cl);
    }

    /* ---------------- the moon: a thick round card, craters on its face, a bumpy rim ---------------- */
    const moonPts = [];
    for (let i = 0; i < 120; i++) {
      const a = (i / 120) * Math.PI * 2;
      const bump = Math.sin(i * 1.7) * 0.03 + Math.sin(i * 0.43) * 0.04;
      moonPts.push([Math.cos(a) * (R - 0.04 + bump), CY + Math.sin(a) * (R - 0.04 + bump)]);
    }
    const moonMat = paper('#ebe4d2', { extra: { emissive: '#ebe4d2', emissiveIntensity: 0.18 } });
    const moon = put(card(moonPts, 1.2, moonMat, paper('#d9cfb8')), 0, 0, ZM);
    // the craters: rings of a deeper shade, a lighter rim on their top
    for (const [x, y, r] of [
      [-1.6, 1.4, 0.75],
      [1.3, 2.1, 0.45],
      [1.9, -0.6, 0.95],
      [-0.6, -1.9, 0.55],
      [-2.6, -1.0, 0.38],
      [0.3, 0.3, 0.3],
      [2.6, 1.0, 0.25],
      [-2.2, 2.6, 0.22]
    ]) {
      put(card(circlePts(r, Math.round(r * 99), 24), 0.03, P('#d8ceb6')), x, y, ZM + 0.61);
      put(card(circlePts(r * 0.78, Math.round(r * 77), 24), 0.03, P('#cfc4aa')), x - r * 0.08, y - r * 0.1, ZM + 0.63);
    }
    // little rocks standing on the rim, each turned to stand up from the ground where it is
    const onRim = (m, th, h = 0, z = ZF - 0.15) => {
      const [x, y] = surf(th, h);
      m.position.set(x, y, z);
      m.rotation.z = -th;
      root.add(m);
      return m;
    };
    for (const [th, w, hh, c] of [
      [-0.9, 0.32, 0.2, '#d6ccb4'],
      [-1.95, 0.4, 0.26, '#cfc4aa'],
      [2.3, 0.3, 0.18, '#d6ccb4'],
      [-2.7, 0.26, 0.16, '#cfc4aa'],
      [1.05, 0.22, 0.14, '#d6ccb4'],
      [2.75, 0.2, 0.12, '#cfc4aa']
    ]) {
      const pts = [];
      for (let i = 0; i <= 12; i++) {
        const a = (Math.PI * i) / 12;
        pts.push([Math.cos(a) * w, Math.sin(a) * hh]);
      }
      onRim(card(pts, 0.12, P(c), edgeMat), th, -0.04, ZF - 0.35);
    }

    /* ---------------- the rocket, the flag, the pebbles, the glittering crater ---------------- */
    const rk = makeRocket(S);
    root.add(rk.g);
    const ZR = 0.45; // (the rocket's front just behind the figures)
    const standRocket = () => {
      rk.g.position.set(0, CY + R - 0.04, ZR);
      rk.g.rotation.z = 0;
    };
    standRocket();
    const flagG = new THREE.Group();
    flagG.userData.live = true;
    root.add(flagG);
    const pole = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.5, 0.04), P('#c9d3df'));
    pole.position.y = 0.75;
    flagG.add(pole);
    const cloth = S.figure('maanvlag', FLAG);
    cloth.flat = true;
    const rolled = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.1, 8), P('#f4a6c4'));
    rolled.userData.live = true;
    root.add(rolled);
    // the pebbles: a little heap; one in her hand; one flying
    const pebM = P('#b9b0a0');
    const heap = new THREE.Group();
    heap.userData.live = true;
    for (const [x, y] of [
      [-0.12, 0.06],
      [0.1, 0.06],
      [0, 0.15],
      [0.22, 0.04],
      [-0.24, 0.04]
    ]) {
      const m = card(pebbleGeo, 0.08, pebM);
      m.position.set(x, y, 0);
      heap.add(m);
    }
    onRim(heap, T_PEBBLES, 0, ZF + 0.05);
    const pebble = card(pebbleGeo, 0.08, pebM);
    pebble.visible = false;
    pebble.userData.live = true;
    root.add(pebble);
    // pebbles thrown: they lie where they fell for a while
    const lying = [...Array(6)].map(() => {
      const m = card(pebbleGeo, 0.08, pebM);
      m.visible = false;
      m.userData.live = true;
      root.add(m);
      return { m, t: 0 };
    });
    let lyingI = 0;
    // the glittering crater, right underneath: a bowl in the rim, silver dust sparkling over it
    const crater = new THREE.Group();
    crater.userData.live = true;
    {
      const bowl = [];
      for (let i = 0; i <= 16; i++) {
        const a = Math.PI + (Math.PI * i) / 16;
        bowl.push([Math.cos(a) * 0.75, 0.02 + Math.sin(a) * -0.0 + (Math.sin((Math.PI * i) / 16) * -0.18 + 0.0)]);
      }
      const rimL = card(
        [
          [-1.0, 0],
          [-0.72, 0.16],
          [-0.55, 0.02]
        ],
        0.14,
        P('#d6ccb4'),
        edgeMat
      );
      const rimR = rimL.clone();
      rimR.scale.x = -1;
      crater.add(rimL, rimR);
      const dust = card(
        [
          [-0.6, 0.0],
          [-0.3, 0.07],
          [0, 0.09],
          [0.3, 0.07],
          [0.6, 0.0]
        ],
        0.1,
        P('#dfe3f2')
      );
      crater.add(dust);
    }
    {
      // (a finger's worth round the low crater: an invisible box to tap)
      const hit = new THREE.Mesh(
        new THREE.BoxGeometry(1.9, 1.0, 0.4),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
      );
      hit.position.set(0, 0.35, 0.3);
      crater.add(hit);
    }
    onRim(crater, T_DUST, 0, ZF - 0.05);
    const glitter = [...Array(9)].map((_, i) => {
      const m = card(
        sunPts(0.07 + (i % 3) * 0.03, 4),
        0.02,
        paper('#fff3c4', { extra: { emissive: '#fff3c4', emissiveIntensity: 0.9 } })
      );
      m.castShadow = false;
      m.userData.live = true;
      root.add(m);
      return { m, ph: i * 1.7, dx: ((i % 5) - 2) * 0.25, h: 0.2 + (i % 4) * 0.22 };
    });
    const pouch = S.figure('maanstof', POUCH);
    pouch.g.visible = false;
    pouch.flat = true;

    // footprints in the dust
    const steps = [...Array(48)].map(() => {
      const m = new THREE.Mesh(
        new THREE.CircleGeometry(0.06, 8),
        new THREE.MeshBasicMaterial({ color: '#c9bea4', fog: false })
      );
      m.scale.set(1.5, 0.55, 1);
      m.visible = false;
      m.userData.live = true;
      root.add(m);
      return m;
    });
    let stepI = 0,
      lastPrint = null;
    const print = th => {
      const m = steps[stepI++ % steps.length];
      const [x, y] = surf(th, -0.03);
      m.position.set(x, y, ZM + 0.605);
      m.rotation.z = -th;
      m.visible = true;
    };

    /* ---------------- the light: the moon's own, day or night (no S.night: that is the world's) ---------------- */
    const lamp = S.lamp(0, '#fff6e0', 40, 0.4);
    lamp.position.set(0, CY + 3, 9);

    /* ---------------- she goes round ---------------- */
    let mode = null,
      t = 0,
      th = 0, // where she is round the moon (0 on top, plus: clockwise)
      hh = 0, // how high above the ground
      vth = 0,
      face = 1,
      goal = null,
      leap = null,
      bounce = 0,
      still = 0,
      held = false,
      fly = null,
      bonks = 0,
      newStars = 0,
      throws = 0,
      laps = 0,
      lapFrom = 0,
      dustGot = false,
      latch = 0,
      lastIn = [0, 0],
      gift = 0,
      visits = 0;
    const flagUp = () => !!S.gear.moonFlag;
    const z = () => (S.zus().out ? S.zus() : null);
    // a figure on the moon at angle a, h above the ground
    const place = (f, a, h, fc) => {
      const [x, y] = surf(a, h);
      f.x = ox + x;
      f.z = oz + ZF;
      f.lift = y;
      f.lean = -a;
      if (fc) f.face = fc;
      f.view = 'side';
    };
    const ang = d => Math.atan2(Math.sin(d), Math.cos(d)); // (the short way round)
    // the companions follow along behind her, each bouncing a little after her
    const follow = { u: 0, z: 0 },
      fh = { u: 0, z: 0 };
    const companions = dt => {
      const back = -face;
      const wantU = th + (back * 1.35) / R,
        wantZ = th + (back * 2.5) / R;
      follow.u += ang(wantU - follow.u) * Math.min(1, dt * 2.6);
      follow.z += ang(wantZ - follow.z) * Math.min(1, dt * 2.2);
      const moving = Math.abs(vth) > 0.05 || leap;
      fh.u = leap ? Math.max(0, hh * 0.85) : moving ? Math.abs(Math.sin(bounce * Math.PI - 0.8)) * 0.24 : fh.u * 0.9;
      fh.z = leap ? Math.max(0, hh * 0.7) : moving ? Math.abs(Math.sin(bounce * Math.PI - 1.6)) * 0.28 : fh.z * 0.9;
      if (!uni.away) {
        uni.busy = true;
        uni.walking = !!moving;
        place(uni, follow.u, fh.u, face);
        uni.z = oz + ZF - 0.12;
      }
      const s = z();
      if (s) {
        s.walking = !!moving;
        place(s, follow.z, fh.z, face);
        s.z = oz + ZF - 0.06;
      }
    };
    const toGoal = (a, then, leapOk = true) => {
      const d = ang(a - th);
      if (leapOk && Math.abs(d) > 1.1) {
        leap = { from: th, d, t: 0, dur: 1.3 + Math.abs(d) * 0.45, high: 0.9 + Math.abs(d) * 0.85, then };
        face = Math.sign(d) || face;
        sfx.boing();
        goal = null;
      } else goal = { a, then };
    };
    // at window i, her face in the hole, however the rocket is turned (it flies here on its side: she lies along it, and
    // turns upright with it; lean turns a card about its feet, as the rocket turns about its own)
    const inside = (f, i) => {
      const [wx, wy] = WINDOWS[i];
      const r = rk.g.rotation.z,
        c = Math.cos(r),
        s = Math.sin(r),
        fy = wy + (i === 2 ? 0.34 : 0.3) - f.H;
      f.x = ox + rk.g.position.x + wx * c - fy * s;
      f.z = oz + ZR - 0.17;
      f.lift = rk.g.position.y + wx * s + fy * c;
      f.lean = r;
      f.view = 'front';
      f.walking = false;
    };
    // between her window (e 0) and the open door (e 1): inside, down to the door and out onto its sill, never at once
    const winDoor = (f, i, e, a) => {
      inside(f, i);
      const x0 = f.x,
        l0 = f.lift,
        z0 = f.z;
      hopOut(f, 0, a);
      // (back from the window, down at the back of the inside, behind whoever is still at a window, and forward out of
      // the door only at the end)
      const k = Math.max(0, Math.min(1, e)),
        ss = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u)),
        back = ss(k / 0.2) * (1 - ss((k - 0.75) / 0.25)),
        q = ss((k - 0.1) / 0.7),
        qz = ss((k - 0.75) / 0.25);
      f.x = x0 + (f.x - x0) * q;
      f.lift = l0 + (f.lift - l0) * q;
      f.z = z0 + (f.z - z0) * qz - 0.13 * back;
      if (k < 0.5) f.view = 'front';
    };
    const doorAt = () => [rk.g.position.x + (DOOR.x0 + DOOR.x1) / 2, rk.g.position.y + DOOR.y0];
    // hop from the door down to the ground at `a` (k 0..1), or back up (k 1..0)
    const hopOut = (f, k, a) => {
      const [dx, dy] = doorAt(),
        [gx, gy] = surf(a, 0),
        e = Math.max(0, Math.min(1, k));
      f.x = ox + dx + (gx - dx) * e;
      f.lift = dy + (gy - dy) * e + Math.sin(e * Math.PI) * 0.8;
      f.z = oz + ZF;
      f.lean = -a * e;
      f.view = 'side';
      f.face = gx > dx ? 1 : -1;
      f.walking = false;
    };
    const shot = (o, cut) => {
      toy.shot = { fx: 1, fz: 1, fy: 0, lag: 1, dof: 0.25, range: 6, yaw: 0, min: 2, rise: 0.02, riseTall: 0.05, ...o };
      if (cut) S.cut('film: the moon, a new shot');
    };
    const walkShot = () => {
      // following her, never turning: the look between the moon's middle and her
      const [x, y] = surf(th, hh);
      const wide = still > 3.5 && !goal && !leap && mode === 'walk',
        k = wide ? 0.15 : 0.82;
      // (near the top the look rises a little, so the rocket she came in stands whole in the picture)
      const top = wide ? 0 : Math.max(0, Math.cos(th)) ** 2;
      toy.look = [ox + x * k, oz];
      toy.shot.ly = CY + y * k + (R + 1.4 - y * k) * top - 0.5;
      toy.shot.span += ((wide ? 21 : 14.5) - toy.shot.span) * 0.02;
      toy.shot.tall = toy.shot.span * 0.9;
    };

    const toy = {
      cinema: false,
      look: [ox, oz],
      rate: 1.4,
      shot: null,
      lets: () => true, // (every tap down here is for the moon: the things on it, or a place to go)
      step(dt, inp) {
        t += dt;
        const time = performance.now() / 1000,
          s = z();
        if (mode === 'arrive') {
          toy.cinema = true;
          // (all the way here they look out of their windows: the rocket is placed first below, so they ride with it)
          const ride = () => {
            inside(girl, 0);
            if (!uni.away) inside(uni, 2);
            if (s) inside(s, 1);
          };
          // 1 the drift across the stars; 2 the push in, upright, down; 3 out they hop
          if (t < 6) {
            const k = t / 6;
            rk.g.position.set(-18 + k * 13, CY + 7.2 - k * 0.6, ZR);
            rk.g.rotation.z = -Math.PI / 2 + Math.sin(t * 0.8) * 0.04;
            rk.fire(0.35, time);
            toy.look = [ox - 4, oz];
            toy.shot.ly = 2.6;
            for (const [at, f] of [
              [0.6, 523.3],
              [2.0, 659.3],
              [3.4, 784],
              [4.8, 1046.5]
            ])
              if (t > at && t - dt <= at) sfx.note(f);
            ride();
          } else if (t < 11.5) {
            const k = (t - 6) / 5.5,
              e = k * k * (3 - 2 * k);
            const x0 = -5,
              y0 = CY + 6.6;
            rk.g.rotation.z = (-Math.PI / 2) * (1 - Math.min(1, k * 1.8));
            const yUp = CY + R + 3.2;
            if (k < 0.6) {
              const q = k / 0.6,
                qe = q * q * (3 - 2 * q);
              rk.g.position.set(x0 + (0 - x0) * qe, y0 + (yUp - y0) * qe, ZR);
              rk.fire(0.35, time);
            } else {
              const q = (k - 0.6) / 0.4;
              rk.g.position.set(0, yUp + (CY + R - 0.04 - yUp) * (1 - (1 - q) * (1 - q)), ZR);
              rk.fire(0.5 * (1 - q * 0.6), time);
            }
            toy.look = [ox - 4 + 4 * e, oz];
            toy.shot.ly = 2.6 + (CY + R + 1.4 - 0.5 - 2.6) * e;
            toy.shot.span = 34 + (12.5 - 34) * e;
            toy.shot.tall = toy.shot.span * 0.9;
            ride();
            if (t > 11.5 - dt) {
              standRocket();
              rk.fire(0, 0);
              sfx.thud();
              S.confetti(ox, CY + R + 0.2, oz + ZR + 0.4, ['#e2d6c1', '#ebe4d2', '#cfc4aa'], 18, undefined, 1.6);
            }
          } else {
            const k = t - 11.5;
            rk.open(Math.min(1, k / 0.5) * (k < 3.4 ? 1 : Math.max(0, 1 - (k - 3.4) / 0.4)));
            const outA = -0.22,
              outU = -0.5,
              outZ = 0.22;
            // (each first comes down inside to the door, then hops out)
            const out = (f, i, at, dur, a) => {
              if (k < at - 0.4) inside(f, i);
              else if (k < at) winDoor(f, i, (k - at + 0.4) / 0.4, a);
              else hopOut(f, (k - at) / dur, a);
            };
            out(girl, 0, 0.8, 0.7, outA);
            out(uni, 2, 1.5, 0.8, outU);
            if (s) out(s, 1, 2.2, 0.7, outZ);
            if ([0.8, 1.5, 2.2].some(a => k > a && k - dt <= a)) sfx.hop();
            if ([1.5, 2.3, 2.9].some(a => k > a && k - dt <= a))
              S.confetti(girl.x, girl.lift, girl.z, ['#e2d6c1', '#ebe4d2'], 5, undefined, 0.8);
            if (k > 4.2) {
              th = outA;
              face = -1;
              follow.u = outU;
              follow.z = outZ;
              visits++;
              S.coins.reward('maan', ox, CY + R + 1.4, oz + ZF);
              walkNow();
            }
          }
          return;
        }
        if (mode === 'leave') {
          toy.cinema = true;
          const k = t;
          rk.open(Math.min(1, k / 0.4) * (k < 2.8 ? 1 : Math.max(0, 1 - (k - 2.8) / 0.4)));
          // (each hops up to the door, then goes up inside to the window, never there at once)
          const climbIn = (f, i, a, at, dur) => {
            if (k < at) place(f, a, 0, face);
            else if (k < at + dur) hopOut(f, 1 - (k - at) / dur, a);
            else if (k < at + dur + 0.4) winDoor(f, i, 1 - (k - at - dur) / 0.4, a);
            else inside(f, i);
          };
          climbIn(girl, 0, th, 0.6, 0.6);
          climbIn(uni, 2, follow.u, 1.2, 0.7);
          if (s) climbIn(s, 1, follow.z, 1.9, 0.6);
          if ([0.6, 1.2, 1.9].some(a => k > a && k - dt <= a)) sfx.hop();
          if (k > 3.3) {
            // lift-off: a small flame (the moon pulls little), up and away; the camera pulls back and the moon gets small
            const q = k - 3.3;
            if (q - dt <= 0) sfx.boom();
            rk.fire(0.7, time);
            const up = q < 0.8 ? 0 : 0.6 * (q - 0.8) * (q - 0.8) + (q - 0.8) * 0.6;
            rk.g.position.y = CY + R - 0.04 + up;
            inside(girl, 0);
            inside(uni, 2);
            if (s) inside(s, 1);
            if (q < 1.2 && (q * 8) % 1 < ((q - dt) * 8) % 1)
              S.confetti(
                ox + (Math.random() - 0.5) * 1.6,
                CY + R + 0.1,
                oz + ZR + 0.4,
                ['#e2d6c1', '#ebe4d2'],
                3,
                undefined,
                1.2
              );
            toy.shot.span = Math.min(40, 14 + q * 4);
            toy.shot.tall = toy.shot.span * 0.9;
            toy.look = [ox, oz];
            toy.shot.ly = CY + Math.min(R + 3, 2 + q * 0.6) - 0.5;
            if (q > 5.2 && q - dt <= 5.2)
              S.dip(() => {
                mode = null;
                rk.fire(0, 0);
                standRocket();
                const zz = S.zus();
                if (zz.out) zz.owner = null; // (the rocket islet takes her on the other side)
                uni.busy = false;
                S.stopPlay();
                S.through('maan');
              }, 1.0);
          }
          return;
        }
        if (mode === 'gift') {
          toy.cinema = true;
          gift += dt;
          place(girl, th, 0, face);
          girl.walking = false;
          companions(dt);
          walkShot();
          // the pouch comes up out of the crater, over her head (her head points down here: that is "over" too), she
          // holds it up, the fanfare; then it flies into her row
          const top = S.head();
          const upx = Math.sin(th),
            upy = Math.cos(th);
          const [cx, cy] = surf(T_DUST, 0);
          const k = Math.min(1, gift / 1.0),
            e = k * k * (3 - 2 * k);
          pouch.g.visible = gift < 3.6;
          pouch.x = ox + cx + (top.x - ox - cx + upx * 0.3) * e;
          pouch.z = oz + ZF + 0.1;
          pouch.floatY = pouch.y = cy + (top.y - cy + upy * 0.3) * e;
          pouch.lean = -th;
          girl.poseName = gift > 0.7 && gift < 3.4 ? 'up' : null;
          if (gift > 1.0 && gift - dt <= 1.0) {
            sfx.song('fanfare', 'trumpet');
            S.confetti(top.x, top.y, top.z, ['#eef0f8', '#bba6ea', '#fff3c4', '#f2a7c0'], 26, S.starGeo, 2.6);
          }
          if (gift > 3.6) {
            pouch.g.visible = false;
            girl.poseName = null;
            S.gear.moonDust = true;
            S.row('stof');
            S.coins.reward('maanstof', top.x, top.y, top.z);
            S.save();
            mode = 'walk';
            toy.cinema = false;
          }
          return;
        }
        // walking round
        toy.cinema = false;
        let push = 0;
        {
          const px = inp.x || 0,
            py = -(inp.y || 0);
          const d = px * Math.cos(th) - py * Math.sin(th); // (the push along the ground where she stands: clockwise is plus)
          // a push picks its way along the ground when it starts (or changes); held the same, it keeps that way, so one
          // arrow held down carries her all the way round (past her side the right arrow would point back up)
          if (!px && !py) latch = 0;
          else if (latch && px === lastIn[0] && py === lastIn[1]) push = latch;
          else {
            push = Math.abs(d) > 0.3 ? Math.sign(d) : Math.abs(vth) > 0.05 ? Math.sign(vth) : face;
            latch = push;
          }
          lastIn = [px, py];
        }
        if (inp.act) actNear();
        if (push) {
          goal = null;
          if (!leap) vth += (push * (WALK / R) - vth) * Math.min(1, dt * 6);
        } else if (goal && !leap) {
          const d = ang(goal.a - th);
          if (Math.abs(d) < 0.03) {
            vth = 0;
            const g = goal;
            goal = null;
            if (g.then) g.then();
          } else vth += (Math.sign(d) * Math.min(WALK / R, Math.abs(d) * 3) - vth) * Math.min(1, dt * 6);
        } else if (!leap) vth *= Math.exp(-dt * 8);
        if (leap) {
          leap.t += dt;
          const k = Math.min(1, leap.t / leap.dur),
            e = k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k);
          th = leap.from + leap.d * (0.5 * e + 0.5 * k);
          hh = Math.sin(k * Math.PI) * leap.high;
          vth = 0;
          girl.walking = false;
          girl.poseName = k > 0.15 && k < 0.85 ? 'up' : null;
          if (k >= 1) {
            const then = leap.then;
            leap = null;
            hh = 0;
            girl.poseName = null;
            sfx.thud();
            S.confetti(girl.x, girl.lift, girl.z, ['#e2d6c1', '#ebe4d2'], 6, undefined, 1);
            print(th);
            if (then) then();
          }
        } else {
          const before = th;
          th += vth * dt;
          if (Math.abs(vth) > 0.04) {
            face = Math.sign(vth);
            bounce += (Math.abs(vth) * R * dt) / 0.9; // (a floaty hop every 0.9 of a step)
            hh = Math.abs(Math.sin(bounce * Math.PI)) * 0.3;
            girl.walking = true;
            if (Math.floor(bounce) !== Math.floor(bounce - (Math.abs(vth) * R * dt) / 0.9)) print(th);
            // a whole way round, the same way: a coin, once
            if (Math.sign(before) !== Math.sign(th) && Math.abs(th) > 2) {
              laps++;
              if (laps === 1) S.coins.reward('maanrond', girl.x, girl.lift + 1, girl.z);
            }
            still = 0;
          } else {
            hh *= Math.exp(-dt * 10);
            girl.walking = false;
            still += dt;
          }
        }
        th = ang(th);
        place(girl, th, hh, face);
        companions(dt);
        // her pebble, in her hand
        if (held) {
          const hd = S.hand();
          pebble.visible = true;
          pebble.position.set(hd.x - ox, hd.y, ZF + 0.1);
        }
        walkShot();
      }
    };
    const walkNow = () => {
      mode = 'walk';
      t = 0;
      toy.cinema = false;
      shot({ span: 14.5, tall: 13 }, false);
      rk.open(0);
      lastPrint = null;
    };
    /** a tap somewhere on the moon or in the sky round it: there she goes (or, with a pebble in her hand, it is thrown there) */
    const tapAt = hit => {
      if (mode !== 'walk' || !hit || !hit.point) return;
      const lx = hit.point.x - ox,
        ly = hit.point.y - CY;
      if (held) return throwAt(lx, ly);
      toGoal(Math.atan2(lx, ly));
    };
    const throwAt = (lx, ly) => {
      // from her hand towards the finger: the further the finger, the harder (and so: falls, goes round, or flies off)
      const hd = S.hand(),
        hx = hd.x - ox,
        hy = hd.y;
      const dx = lx - hx,
        dy = ly - hy,
        d = Math.hypot(dx, dy) || 1,
        v = Math.min(5.2, 0.9 + d * 0.62);
      held = false;
      pebble.visible = true;
      fly = { x: hx, y: hy, vx: (dx / d) * v, vy: (dy / d) * v, t: 0 };
      throws++;
      girl.poseName = 'up';
      setTimeout(() => {
        if (girl.poseName === 'up' && mode === 'walk' && !leap) girl.poseName = null;
      }, 350);
      sfx.swish(1);
    };
    const takePebble = () => {
      held = true;
      sfx.click();
    };
    const plantFlag = () => {
      if (flagUp()) return;
      S.gear.moonFlag = true;
      sfx.clang();
      S.confetti(
        ox + surf(T_FLAG, 1.2)[0],
        surf(T_FLAG, 1.2)[1],
        oz + ZF,
        ['#f4a6c4', '#fcf8f1', '#e6b748'],
        16,
        S.starGeo,
        2
      );
      S.coins.reward('maanvlag', ox + surf(T_FLAG, 1.2)[0], surf(T_FLAG, 1.2)[1], oz + ZF);
      S.save();
    };
    const scoop = () => {
      if (S.gear.moonDust) {
        // (already hers: the dust only glitters up round her)
        S.confetti(girl.x, girl.lift, girl.z, ['#eef0f8', '#bba6ea', '#fff3c4'], 12, S.starGeo, 1.6);
        sfx.chime();
        return;
      }
      mode = 'gift';
      gift = 0;
      goal = null;
      vth = 0;
    };
    const goHome = () => {
      if (mode !== 'walk') return;
      held = false;
      pebble.visible = false;
      mode = 'leave';
      t = 0;
      shot({ span: 12.5, tall: 11, ly: CY + R + 1.2 - 0.5 }, false);
      toy.look = [ox, oz];
    };
    const actNear = () => {
      const near = [
        [T_ROCKET + 0.2, () => toGoal(-0.2, goHome)],
        [T_PEBBLES, () => toGoal(T_PEBBLES - 0.12 * face, takePebble, false)],
        [T_DUST, () => toGoal(T_DUST, scoop, false)],
        ...(flagUp() ? [] : [[T_FLAG, () => toGoal(T_FLAG + 0.18, plantFlag, false)]])
      ].sort((a, b) => Math.abs(ang(a[0] - th)) - Math.abs(ang(b[0] - th)));
      if (held && fly === null) return throwAt(...surf(th + face * 1.4, 2.2));
      near[0][1]();
    };
    // the taps
    const sky = new THREE.Mesh(
      new THREE.PlaneGeometry(120, 80),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    sky.position.set(0, 0, -2);
    sky.userData.live = true;
    root.add(sky);
    S.tap(sky, tapAt, 'maanlucht');
    S.tap(moon, tapAt, 'maangrond');
    S.tap(rk.g, () => mode === 'walk' && toGoal(-0.2, goHome), 'maanraket');
    S.tap(heap, () => mode === 'walk' && !held && toGoal(T_PEBBLES - 0.12 * face, takePebble), 'steentjes');
    S.tap(crater, () => mode === 'walk' && toGoal(T_DUST, scoop), 'stofkuil');
    for (const g of glitter) S.tap(g.m, () => mode === 'walk' && toGoal(T_DUST, scoop));
    S.tap(rolled, () => mode === 'walk' && toGoal(T_FLAG + 0.18, plantFlag), 'vlag');
    cloth.onTap = () => {
      sfx.flutter && sfx.flutter();
      cloth.dustT = 0;
    };
    // the world in the sky: a tap and it shines (their home, far away)
    S.tap(home, () => {
      sfx.chime();
      S.confetti(
        home.position.x + ox,
        home.position.y,
        home.position.z + oz + 0.3,
        ['#9ed9cf', '#a8c98a', '#fcf8f1'],
        10,
        S.starGeo,
        1.4
      );
    });

    const begin = () => {
      mode = 'arrive';
      t = 0;
      held = false;
      fly = null;
      leap = null;
      goal = null;
      hh = 0;
      vth = 0;
      shot({ span: 34, tall: 30, ly: 2.6 }, true);
      toy.look = [ox - 4, oz];
      toy.cinema = true;
      // (her sister, if she came, stays with nobody as her owner up here: the stage learns a frame late that this is the
      // moon, and an owner would have her sent home to bed for being on the wrong island)
      girl.poseName = null;
      S.play(toy);
    };
    const startWalking = () => {
      // (here by a test's jump or the story book: on the moon at once, by the rocket)
      th = -0.25;
      face = -1;
      follow.u = -0.55;
      follow.z = 0.3;
      standRocket();
      walkNow();
      shot({ span: 14.5, tall: 13 }, true);
      S.play(toy);
    };
    // every other piece of card here (the craters on its face, the rocks on its rim, the stars) is the moon too: a tap on
    // it is a place to go (or to throw at), not a dead spot
    root.traverse(o => {
      if (o.isMesh && o.geometry.type === 'ExtrudeGeometry' && !o.userData.tap) S.tap(o, tapAt);
    });
    S.floor(0, [
      [-16, -1.5],
      [16, -1.5],
      [16, 1.5],
      [-16, 1.5]
    ]);
    S.door('maan', [-15.9, 1.4, -15.8, 1.5], [0, 0.5], [0, 1], false, begin);

    return {
      // (seen flat from the side: its ground is an upright card, footing.js)
      sideOn: true,
      start: [0, 0.5],
      uni: [-1, 0.5],
      shadow: { follow: 20 },
      step({ dt, time }) {
        if (S.where() === 'maan' && !S.playing() && !mode) startWalking();
        for (const q of twinkles) q.m.scale.setScalar(0.8 + 0.3 * Math.sin(time * 2 + q.ph));
        home.rotation.z = Math.sin(time * 0.1) * 0.05;
        lamp.intensity = 1.1;
        // the flag: rolled up against the rocket, or planted on the top, waving
        if (flagUp()) {
          rolled.visible = false;
          flagG.visible = true;
          const [x, y] = surf(T_FLAG, -0.05);
          flagG.position.set(x, y, ZF - 0.2);
          flagG.rotation.z = -T_FLAG;
          cloth.g.visible = true;
          const [fx, fy] = surf(T_FLAG, 0.95);
          cloth.x = ox + fx + Math.cos(T_FLAG) * 0.42;
          cloth.z = oz + ZF - 0.18;
          cloth.floatY = cloth.y = fy - Math.sin(T_FLAG) * 0.42;
          cloth.lean = -T_FLAG;
          cloth.setFrame(Math.floor(time * 2.5) % 2);
        } else {
          flagG.visible = false;
          cloth.g.visible = false;
          rolled.visible = true;
          const [x, y] = surf(0.33, 0.5);
          rolled.position.set(x, y, ZR + 0.25);
          rolled.rotation.z = -0.33 - 0.25;
        }
        // the glitter over the dust crater
        for (const g of glitter) {
          const k = (time * 0.6 + g.ph) % 1;
          const [x, y] = surf(T_DUST + g.dx * 0.15, g.h + k * 0.4);
          g.m.position.set(x, y, ZF + 0.1);
          g.m.scale.setScalar(Math.sin(k * Math.PI) + 0.01);
        }
        // a thrown pebble: pulled to the moon's middle; it lands, comes round to bonk her, or flies off to be a star
        if (fly) {
          for (let n = 0; n < 4; n++) {
            const h = dt / 4,
              r = Math.hypot(fly.x, fly.y - CY),
              a = GM / (r * r * r);
            fly.vx -= fly.x * a * h;
            fly.vy -= (fly.y - CY) * a * h;
            fly.x += fly.vx * h;
            fly.y += fly.vy * h;
          }
          fly.t += dt;
          pebble.visible = true;
          pebble.position.set(fly.x, fly.y, ZF + 0.1);
          pebble.rotation.z += dt * 6;
          const r = Math.hypot(fly.x, fly.y - CY),
            hd = S.head();
          if (fly.t > 0.9 && Math.hypot(fly.x - (hd.x - ox), fly.y - hd.y) < 0.45) {
            // bonk! on the back of her head
            bonks++;
            sfx.boing();
            S.confetti(hd.x, hd.y, hd.z, ['#fff3c4', '#f6e7ad'], 8, S.starGeo, 1.2);
            girl.hopV = 1.6;
            land(Math.atan2(fly.x, fly.y - CY));
          } else if (r < R + 0.05) land(Math.atan2(fly.x, fly.y - CY));
          else if (r > 15 || fly.t > 14) {
            // gone off into the dark: a new star, where it went
            newStars++;
            sfx.chime();
            const m = card(
              sunPts(0.22, 5),
              0.03,
              paper('#fff3c4', { extra: { emissive: '#fff3c4', emissiveIntensity: 0.9 } })
            );
            m.castShadow = false;
            const a = Math.atan2(fly.y - CY, fly.x);
            put(m, Math.cos(a) * 13, CY + Math.sin(a) * 8, -9);
            twinkles.push({ m, ph: Math.random() * 6 });
            S.confetti(ox + Math.cos(a) * 13, CY + Math.sin(a) * 8, oz - 9, ['#fff3c4', '#f6e7ad'], 10, S.starGeo, 1.6);
            fly = null;
            pebble.visible = false;
          }
        } else if (!held) pebble.visible = false;
        for (const q of lying)
          if (q.m.visible) {
            q.t += dt;
            if (q.t > 20) q.m.visible = false;
          }
      },
      toys: {
        maan: {
          state: () => ({
            mode,
            th,
            hh,
            face,
            leap: !!leap,
            held,
            flying: !!fly,
            throws,
            bonks,
            newStars,
            laps,
            dust: !!S.gear.moonDust,
            flag: flagUp(),
            visits,
            playing: S.playing() === toy,
            lean: girl.lean
          }),
          // (the tests' hooks: what a tap on these does, wherever the camera is)
          pebbles: () => mode === 'walk' && !held && toGoal(T_PEBBLES - 0.12 * face, takePebble),
          rocket: () => mode === 'walk' && toGoal(-0.2, goHome)
        }
      },
      shots: [
        {
          name: 'maan',
          span: 14.5,
          tall: 13,
          fy: 0,
          ly: R - 0.5,
          rise: 0.02,
          riseTall: 0.05,
          dof: 0.25,
          range: 6,
          min: 2
        }
      ],
      spots: {
        maanraket: [-0.55, CY + R + 2.3, ZR + 0.1],
        stofkuil: [0, CY - R - 0.1, ZF],
        steentjes: [surf(T_PEBBLES, 0.1)[0], surf(T_PEBBLES, 0.1)[1], ZF],
        vlag: [surf(0.33, 0.5)[0], surf(0.33, 0.5)[1], ZR + 0.25]
      },
      places: { start: [0, 0.5] }
    };
    function land(a) {
      const q = lying[lyingI++ % lying.length];
      const [x, y] = surf(a, 0.05);
      q.m.position.set(x, y, ZF + 0.05);
      q.m.visible = true;
      q.t = 0;
      fly = null;
      pebble.visible = false;
      sfx.click();
      S.confetti(ox + x, y, oz + ZF, ['#e2d6c1', '#ebe4d2'], 4, undefined, 0.8);
    }
  }
};
