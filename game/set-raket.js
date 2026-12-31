// The rocket islet (Oscar, 2026-12-01: "a very small island with rocket that we can enter and it blasts off into the sky
// and we reach the moon ... make sure the camera movement is nice during the rocket scene"). A bonus far out at sea north of
// the meadow, reached only by the flying unicorn. One idea: a rocky little launch pad where a rocket waits to go to the
// moon (docs/islands/raket.md).
//   the rocket     on its round pad at the back. A tap: she walks to the ramp, her sister comes running, and the three of
//                  them go up and in (the launch, below)
//   the tower      striped, beside the rocket, its three countdown lamps on its face and a windsock on top
//   the landing    in the south, where the unicorn puts her down; a path up to the pad
//   its own plants silver star-thistles in two patches, lilac boulders with lichen
// The launch, a film in beats, each its own way of looking (Oscar: the camera movement):
//   1 the ramp      low at the rocket's foot, looking up: she, her unicorn and her sister walk up the ramp and in
//   2 the window    close on the three round windows: their faces, and the red button glowing. A tap presses it
//   3 the lamps     back: the tower's three lamps go out one by one, a beep each, lower each time
//   4 lift-off      at the ground: paper smoke rolls out both ways, it shakes, the rocket hangs a moment and rises; the
//                   camera tilts up after it
//   5 the clouds    beside the rocket as paper clouds rush down past it
//   6 the world     far above: the whole world of islands below, the rocket's trail of puffs, getting small
//   then the picture dips to dark, and the moon (set-maan.js) begins with the quiet drift through the stars.
// Home again (from the moon): the rocket comes down out of the sky under three striped parachutes onto its pad, the door
// opens, and they walk down the ramp.
import { THREE, paper, slab, card, blob, ribbon, edgeMat, whiteEdge, sunPts, cloudPts } from './kit.js';
import { makeRocket, smokePuff, WINDOWS, DOOR, BUTTON } from './rocket.js';
import { come, seen } from './sister.js';

const H = 0,
  SHORE = -0.32,
  PAD = 0.12,
  RX = 0,
  RZ = -2.3; // where the rocket stands (its foot), in the islet's measure
const RAMPX = RX + (DOOR.x0 + DOOR.x1) / 2,
  RAMP0 = RZ + 1.9,
  RAMP1 = RZ + 0.14; // the ramp: from its foot on the pad up north to the door

export const RAKET_LAND = () => ({
  RIM: blob(0, 0, 7.4, 5.7, 1101, 64, 0.05),
  LAND: blob(0, -0.1, 6.7, 5.0, 1102, 64, 0.05)
});

export default {
  name: 'raket',
  build(S) {
    const root = S.root,
      { girl, uni, sfx } = S,
      [ox, oz] = S.at([0, 0]),
      W = ([x, z]) => [x + ox, z + oz],
      P = c => paper(c),
      put = (m, x, y, z) => {
        m.position.set(x, y, z);
        root.add(m);
        return m;
      };
    const { RIM, LAND } = RAKET_LAND();

    /* ---------------- the land: lilac rock round the shore, pale sand on top, the pad ---------------- */
    root.add(slab(RIM, SHORE, 0.6, P('#bdb6c9'), P('#a99fc0')));
    root.add(slab(LAND, H, 0.32, P('#ece2cc'), P('#d9c9a8')));
    S.sea({ land: [RIM], x0: -16, x1: 16, z0: -13, z1: 13, deep: [120, 100, 0, 0], fine: 1.8 });
    S.floor(H, LAND);
    S.floor(SHORE, RIM, 0.22).tread = 'sand';
    const padPts = [];
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2;
      padPts.push([RX + Math.cos(a) * 2.1, RZ + 0.2 + Math.sin(a) * 1.7]);
    }
    root.add(slab(padPts, H + PAD, PAD, P('#b4aec2'), P('#9a93ab')));
    S.floor(H + PAD, padPts);
    {
      // a yellow ring painted on the pad
      const ring = [],
        hole = [];
      for (let i = 0; i < 40; i++) {
        const a = (i / 40) * Math.PI * 2;
        ring.push([RX + Math.cos(a) * 1.55, RZ + 0.2 + Math.sin(a) * 1.22]);
        hole.push([RX + Math.cos(a) * 1.38, RZ + 0.2 + Math.sin(a) * 1.08]);
      }
      root.add(slab(ring, H + PAD + 0.006, 0.006, P('#e6b748'), P('#e6b748'), [hole.reverse()]));
    }
    // paths of trodden sand: the landing, and up to the pad
    const lay = (pts, k) => root.add(slab(pts, H + 0.012 + k * 0.003, 0.012 + k * 0.003, P('#dccfb2'), whiteEdge));
    const LANDING = blob(0.2, 3.5, 1.5, 0.95, 1103, 30, 0.06);
    lay(LANDING, 0);
    lay(
      ribbon(
        [
          [0.2, 2.7],
          [0.6, 1.5],
          [0.1, 0.2],
          [RAMPX, -0.3]
        ],
        0.85,
        1104
      ),
      1
    );

    /* ---------------- the rocket on its pad ---------------- */
    // (in a group of the world's own, at the islet's place: high up, the islet's box is out of the picture and the stage
    // stops drawing what is in it, the rocket with it)
    const up = S.world(new THREE.Group());
    // (so that the ride at the fair can leave it out of the picture: fair-ride.js)
    S.shared.rocketUp = up;
    up.position.set(ox, 0, oz);
    const rk = makeRocket(S);
    rk.g.position.set(RX, H + PAD, RZ);
    up.add(rk.g);
    S.wall(RX, RZ - 0.1, 1.2, 0.45);
    // the ramp up to the door: a plank with two rails
    const ramp = new THREE.Group();
    ramp.userData.live = true;
    root.add(ramp);
    {
      const len = Math.hypot(RAMP0 - RAMP1, DOOR.y0),
        a = Math.atan2(DOOR.y0, RAMP0 - RAMP1);
      const plank = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.05, len), P('#c9a878'));
      plank.castShadow = plank.receiveShadow = true;
      plank.position.set(0, DOOR.y0 / 2, (RAMP0 + RAMP1) / 2);
      plank.rotation.x = a;
      ramp.add(plank);
      for (const s of [-0.24, 0.24]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, len), P('#e98f8f'));
        rail.position.set(s, DOOR.y0 / 2 + 0.42, (RAMP0 + RAMP1) / 2);
        rail.rotation.x = a;
        ramp.add(rail);
        for (const k of [0.1, 0.5, 0.9]) {
          const z = RAMP0 + (RAMP1 - RAMP0) * k,
            y = DOOR.y0 * k,
            post = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.42, 0.03), P('#e98f8f'));
          post.position.set(s, y + 0.21, z);
          ramp.add(post);
        }
      }
      ramp.position.set(RAMPX, H + PAD, 0);
    }

    /* ---------------- the tower: striped, three lamps on its face, a windsock on top ---------------- */
    const TX = RX - 2.2,
      TZ = RZ - 0.5,
      TH = 5.3;
    const tower = new THREE.Group();
    tower.position.set(TX, H + PAD, TZ);
    tower.userData.live = true;
    root.add(tower);
    const bar = (x0, y0, x1, y1, w, c, z = 0) => {
      const dx = x1 - x0,
        dy = y1 - y0,
        l = Math.hypot(dx, dy),
        nx = (-dy / l) * w,
        ny = (dx / l) * w;
      const m = card(
        [
          [x0 + nx, y0 + ny],
          [x1 + nx, y1 + ny],
          [x1 - nx, y1 - ny],
          [x0 - nx, y0 - ny]
        ],
        0.05,
        P(c),
        edgeMat
      );
      m.position.z = z;
      tower.add(m);
      return m;
    };
    for (let k = 0; k < 6; k++) {
      const y0 = (TH * k) / 6,
        y1 = (TH * (k + 1)) / 6,
        c = k % 2 ? '#fcf8f1' : '#e98f8f';
      bar(-0.42, y0, -0.36, y1, 0.05, c);
      bar(0.42, y0, 0.36, y1, 0.05, c);
      bar(-0.4, y0 + 0.05, 0.38, y1 - 0.05, 0.022, '#c9b8b0', -0.03);
      bar(0.4, y0 + 0.05, -0.38, y1 - 0.05, 0.022, '#c9b8b0', -0.03);
      bar(-0.4, y1, 0.4, y1, 0.03, c, 0.01);
    }
    bar(-0.6, TH, 0.6, TH, 0.07, '#8f8aa0', 0.02); // its top
    const lampMats = [];
    const LAMPS = [4.5, 3.85, 3.2];
    for (const y of LAMPS) {
      const back = card(sunPts(0.17, 10), 0.03, P('#4b3d3d'));
      back.position.set(0, y, 0.06);
      tower.add(back);
      const mat = new THREE.MeshBasicMaterial({ color: '#f6e7ad', fog: false });
      const disc = new THREE.Mesh(new THREE.CircleGeometry(0.12, 20), mat);
      disc.position.set(0, y, 0.085);
      tower.add(disc);
      lampMats.push(mat);
    }
    const lampsOn = n => lampMats.forEach((m, i) => m.color.set(i < n ? '#f6e7ad' : '#5a5066'));
    // the windsock: a striped paper cone on a pole, swinging in the sea wind
    const sock = new THREE.Group();
    sock.position.set(0.55, TH + 0.55, 0.02);
    tower.add(sock);
    {
      const pole = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.6, 0.03), P('#8f8aa0'));
      pole.position.set(0, -0.3, 0);
      tower.add(pole);
      pole.position.set(0.55, TH + 0.3, 0.02);
      for (let k = 0; k < 4; k++) {
        const x0 = k * 0.16,
          x1 = (k + 1) * 0.16,
          h0 = 0.12 - k * 0.022,
          h1 = 0.12 - (k + 1) * 0.022;
        const m = card(
          [
            [x0, -h0],
            [x1, -h1],
            [x1, h1],
            [x0, h0]
          ],
          0.02,
          P(k % 2 ? '#fcf8f1' : '#e2803e')
        );
        sock.add(m);
      }
    }
    S.wall(TX, TZ, 0.55, 0.3);

    /* ---------------- its own plants: silver star-thistles in two patches; lilac boulders with lichen ---------------- */
    const thistle = (x, z, h, seed) => {
      const g = new THREE.Group();
      g.position.set(x, H, z);
      const stalk = card(
        [
          [-0.012, 0],
          [0.012, 0],
          [0.008, h],
          [-0.008, h]
        ],
        0.015,
        P('#8fa38a')
      );
      g.add(stalk);
      const leaf = card(
        [
          [0, h * 0.3],
          [0.14, h * 0.48],
          [0.02, h * 0.42]
        ],
        0.015,
        P('#9fb59a')
      );
      leaf.scale.x = seed % 2 ? 1 : -1;
      g.add(leaf);
      const head = card(sunPts(0.075, 9), 0.02, P('#dfe3f2'));
      head.position.y = h;
      g.add(head);
      const eye = card(sunPts(0.035, 6), 0.02, P('#bba6ea'));
      eye.position.set(0, h, 0.015);
      g.add(eye);
      root.add(g);
      return g;
    };
    const thistles = [];
    for (const [cx, cz, n, seed] of [
      [-4.3, 1.0, 9, 1],
      [4.2, 0.7, 8, 2]
    ]) {
      for (let i = 0; i < n; i++) {
        const a = i * 2.4 + seed,
          r = 0.25 + (i % 4) * 0.28;
        thistles.push(thistle(cx + Math.cos(a) * r * 1.3, cz + Math.sin(a) * r * 0.8, 0.32 + ((i * 7) % 5) * 0.05, i));
      }
    }
    for (const [x, z, rx, ry, seed] of [
      [-4.9, -2.0, 0.8, 0.55, 1],
      [4.8, -2.4, 0.95, 0.7, 2],
      [5.5, -0.9, 0.5, 0.35, 3]
    ]) {
      const pts = [];
      for (let i = 0; i <= 20; i++) {
        const a = (Math.PI * i) / 20;
        pts.push([Math.cos(a) * rx, Math.sin(a) * ry * (1 + Math.sin(i * 1.7 + seed) * 0.07)]);
      }
      put(card(pts, 0.4, P('#c3bad3'), edgeMat), x, H, z);
      put(card(sunPts(0.12, 7), 0.02, P('#c7d3a5')), x - rx * 0.3, H + ry * 0.55, z + 0.21);
      put(card(sunPts(0.08, 6), 0.02, P('#c7d3a5')), x + rx * 0.35, H + ry * 0.35, z + 0.21);
      S.solid({ x, z, r: rx * 0.8 });
    }

    /* ---------------- the films ---------------- */
    const ZUS = 'raket';
    const puffs = [...Array(26)].map((_, i) => {
      const m = smokePuff(1200 + i);
      m.visible = false;
      up.add(m);
      return { m, t: -1, vx: 0, vy: 0, s: 1 };
    });
    let puffI = 0;
    const puff = (x, y, z, vx, vy, s) => {
      const p = puffs[puffI++ % puffs.length];
      p.m.visible = true;
      p.m.position.set(x, y, z);
      p.t = 0;
      p.vx = vx;
      p.vy = vy;
      p.s = s;
      p.m.scale.setScalar(0.1);
    };
    const clouds = [...Array(7)].map((_, i) => {
      const m = card(
        cloudPts(2.2 + (i % 3) * 0.6, 1300 + i),
        0.08,
        paper('#f7f1e6', { extra: { emissive: '#f7f1e6', emissiveIntensity: 0.55 } }),
        whiteEdge
      );
      m.castShadow = false;
      m.visible = false;
      m.userData.live = true;
      up.add(m);
      return m;
    });
    let mode = null,
      beat = '',
      t = 0,
      ry = 0,
      vy = 0,
      shake = 0,
      pressed = -1,
      launches = 0,
      homes = 0,
      nextPuff = 0;
    const rocketAt = () => [RX + ox, RZ + oz];
    const shotOf = o => ({ fx: 1, fz: 1, fy: 0, lag: 1, dof: 0.35, range: 4, yaw: 0, min: 2, ...o });
    const setBeat = (b, sh) => {
      beat = b;
      t = 0;
      film.shot = shotOf(sh);
      S.cut('film: the rocket, a new beat');
    };
    /** where somebody stands inside, at a window: her face in the hole */
    const atWindow = (f, i) => {
      const [wx, wy] = WINDOWS[i];
      f.x = RX + ox + wx;
      f.z = RZ + oz - 0.17;
      f.lift = H + PAD + ry + wy + (i === 2 ? 0.34 : 0.3) - f.H;
      f.view = 'front';
      f.walking = false;
      f.face = 1;
      f.lean = 0;
    };
    const zus = () => (S.zus().out ? S.zus() : null);
    /** along the ramp: k 0 at its foot, 1 at the door; past 1 she is inside */
    const onRamp = (f, k) => {
      const kk = Math.max(0, Math.min(1, k));
      f.x = RAMPX + ox;
      f.z = RAMP0 + (RAMP1 - RAMP0) * kk + oz;
      f.lift = PAD + DOOR.y0 * kk;
      f.view = 'back';
      f.walking = k > 0 && k < 1;
      f.lean = 0;
      // (through the door: from its sill in, to the back of the inside where whoever climbs up goes behind those already
      // at their windows)
      if (k > 1) f.z = RAMP1 + oz + (RZ - 0.3 - RAMP1) * Math.min(1, (k - 1) / 0.05);
    };
    /** between the door, just inside (e 0), and her window (e 1): up inside the rocket, never there at once */
    const doorWin = (f, i, e) => {
      onRamp(f, 1.05);
      const x0 = f.x,
        l0 = f.lift;
      atWindow(f, i);
      const k = Math.max(0, Math.min(1, e)),
        ss = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u)),
        qx = ss(k / 0.5),
        q = ss((k - 0.3) / 0.5),
        qz = ss((k - 0.75) / 0.25);
      // (over to her own window's side first, then up: not up behind the one already at the window over the door)
      f.x = x0 + (f.x - x0) * qx;
      f.lift = l0 + (f.lift - l0) * q;
      // (up at the back, and forward to the window only once there)
      f.z = RZ + oz - 0.3 + 0.13 * qz;
    };
    /** one step of a walk on the pad towards (x, z) (the world's measure); true once there */
    const stepTo = (f, x, z, dt, v = 1.6) => {
      const dx = x - f.x,
        dz = z - f.z,
        d = Math.hypot(dx, dz);
      if (d < 0.03) {
        f.walking = false;
        return true;
      }
      const st = Math.min(d, v * dt);
      f.x += (dx / d) * st;
      f.z += (dz / d) * st;
      f.walking = true;
      f.lift = 0;
      f.view = Math.abs(dx) > Math.abs(dz) * 0.6 ? 'side' : dz > 0 ? 'front' : 'back';
      if (Math.abs(dx) > 0.02) f.face = Math.sign(dx);
      return false;
    };
    // up the ramp one after the other: each waits at a spot of her own (none in front of another), walks to the ramp's
    // foot once the one before her is well up it, climbs, and goes up inside to her window
    const FOOT = () => [RAMPX + ox, RAMP0 + oz];
    let line = [],
      allIn = -1,
      sisCalled = false;
    const queueStep = dt => {
      let prev = null;
      for (const q of line) {
        const f = q.f;
        if (q.c < 0) {
          const go = prev ? prev.c > prev.dur * 0.45 : t > 0.5;
          if (go && stepTo(f, ...FOOT(), dt)) q.c = 0;
          else if (!go && q.wait) stepTo(f, q.wait[0] + ox, q.wait[1] + oz, dt);
        } else {
          q.c += dt;
          const k = q.c / q.dur;
          if (k < 1.05) onRamp(f, k);
          else doorWin(f, q.i, (k - 1.05) / 0.35);
        }
        prev = q;
      }
      if (allIn < 0 && line.every(q => q.c >= q.dur * 1.4)) allIn = t;
    };
    const film = {
      cinema: true,
      look: rocketAt(),
      rate: 1.3,
      shot: null,
      lets: o => {
        for (let p = o; p; p = p.parent) if (p === rk.button) return true;
        return false;
      },
      touch: () => {
        if (beat === 'window' && pressed < 0 && t > 0.8) {
          pressed = 0;
          return true;
        }
        return beat === 'window';
      },
      step(dt, inp) {
        t += dt;
        const time = performance.now() / 1000,
          [rx, rz] = rocketAt(),
          z = zus();
        if (mode === 'launch') {
          uni.busy = true;
          // (once in, they ride along at their windows however high it goes)
          if (beat === 'fire' || beat === 'clouds' || beat === 'world') {
            atWindow(girl, 0);
            if (z) atWindow(z, 1);
            atWindow(uni, 2);
          }
          if (beat === 'come') {
            // her sister runs to the ramp's foot; she waits there, looking at the rocket
            girl.view = 'back';
            girl.walking = false;
            // (asked out only once the camera is close in: she comes from outside the picture, and on this islet all of it
            // is in the picture from further back)
            if (!sisCalled) {
              const q = S.zus(),
                [fx, fz] = W([RAMPX + 6, RAMP0 + 2]);
              if (!q || q.out || !seen(fx, (S.heightAt(fx, fz) ?? 0) + 0.5, fz) || t > 3) {
                sisCalled = true;
                const c = come(S, ZUS, [fx, fz]);
                if (c) c.view = 'side';
              }
            }
            // (the unicorn to a spot of its own beside her, out of her sister's way)
            stepTo(uni, RAMPX + ox - 0.95, RAMP0 + oz + 0.6, dt);
            // (her, as asked out just now)
            const zc = zus();
            const there =
              sisCalled &&
              (!zc ||
                S.zus().x === undefined ||
                Math.hypot(zc.x - (RAMPX + ox + 0.7), zc.z - (RAMP0 + oz + 0.5)) < 0.2);
            if (zc && !there) {
              const dx = RAMPX + ox + 0.7 - zc.x,
                dz = RAMP0 + oz + 0.5 - zc.z,
                d = Math.hypot(dx, dz),
                st = Math.min(d, 2.6 * dt);
              zc.x += (dx / d) * st;
              zc.z += (dz / d) * st;
              zc.walking = true;
              zc.view = Math.abs(dx) > Math.abs(dz) * 0.6 ? 'side' : dz > 0 ? 'front' : 'back';
              zc.face = Math.sign(dx) || 1;
            }
            // (and the unicorn there too; a long wait at most, should she be held up)
            const uniThere = Math.hypot(uni.x - (RAMPX + ox - 0.95), uni.z - (RAMP0 + oz + 0.6)) < 0.05;
            if ((there && uniThere) || t > 10) {
              if (zc) zc.walking = false;
              uni.walking = false;
              uni.view = girl.view = 'back';
              if (zc) zc.view = 'back';
              line = [
                { f: girl, i: 0, dur: 2.0, c: -1 },
                ...(zc ? [{ f: zc, i: 1, dur: 2.0, c: -1, wait: [RAMPX + 0.7, RAMP0 + 0.5] }] : []),
                { f: uni, i: 2, dur: 1.8, c: -1, wait: [RAMPX - 0.95, RAMP0 + 0.6] }
              ];
              allIn = -1;
              setBeat('ramp', { span: 9.5, tall: 9, ly: 1.15, rise: -0.04, riseTall: 0.1 });
              film.look = [rx, rz + 1.2];
            }
          } else if (beat === 'ramp') {
            rk.open(allIn < 0 ? Math.min(1, t / 0.6) : Math.max(0, 1 - (t - allIn - 0.2) / 0.5));
            queueStep(dt);
            if (allIn >= 0 && t - dt <= allIn + 0.2 && t > allIn + 0.2) sfx.clang();
            if (allIn >= 0 && t > allIn + 1.2)
              setBeat('window', { span: 5.2, tall: 5.2, ly: PAD + 2.35 - 0.5, rise: 0.02, riseTall: 0.05, dof: 0.15 });
          } else if (beat === 'window') {
            film.look = [rx, rz];
            atWindow(girl, 0);
            if (z) atWindow(z, 1);
            atWindow(uni, 2);
            // the button glows until it is pressed (any tap: it is the only thing to do)
            if (pressed < 0) {
              rk.press(0, (Math.sin(t * 5) + 1) / 2);
              if (inp.act && t > 0.8) pressed = 0;
              if (t > 1.2 && Math.floor(t * 0.5) !== Math.floor((t - dt) * 0.5)) sfx.peep();
            } else {
              pressed += dt;
              rk.press(Math.min(1, pressed / 0.12) * (pressed < 0.5 ? 1 : 0), 0);
              if (pressed - dt <= 0) {
                sfx.click();
                sfx.chime();
                S.confetti(
                  rx + BUTTON[0],
                  PAD + BUTTON[1] + 0.2,
                  rz + 0.3,
                  ['#d8574f', '#f6e7ad', '#fcf8f1'],
                  8,
                  S.starGeo,
                  1.2
                );
              }
              if (pressed > 1.4)
                setBeat('lamps', { span: 11, tall: 10, ly: 2.4, rise: 0.04, riseTall: 0.12, dof: 0.3 });
            }
          } else if (beat === 'lamps') {
            film.look = [rx - 1.0, rz + 0.5];
            const n = t < 0.9 ? 3 : t < 1.9 ? 2 : t < 2.9 ? 1 : 0;
            lampsOn(n);
            for (const [at, f] of [
              [0.9, 880],
              [1.9, 660],
              [2.9, 440]
            ])
              if (t > at && t - dt <= at) sfx.note(f);
            atWindow(girl, 0);
            if (z) atWindow(z, 1);
            atWindow(uni, 2);
            if (t > 3.5) {
              setBeat('fire', { span: 12, tall: 11, ly: 1.9, rise: 0.04, riseTall: 0.12, dof: 0.3 });
              film.rate = 4;
              sfx.boom();
              vy = 0;
              ry = 0;
              shake = 1;
              nextPuff = 0;
            }
          } else if (beat === 'fire') {
            // the flame, smoke rolling out both ways along the ground, a shake; it hangs a moment, then up it goes
            rk.fire(Math.min(1, t / 0.4) * (1 + (t > 1.5 ? 0.25 : 0)), time);
            if (t > 1.5) {
              vy += dt * (2.2 + Math.min(4, (t - 1.5) * 1.5));
              ry += vy * dt;
            }
            shake = Math.max(0.25, shake - dt * 0.4);
            if ((t * 3) % 1 < ((t - dt) * 3) % 1) sfx.rumble(0.8);
            nextPuff -= dt;
            if (nextPuff <= 0) {
              nextPuff = ry < 2 ? 0.06 : 0.14;
              if (ry < 3) {
                const s = Math.random() < 0.5 ? -1 : 1;
                puff(
                  RX + s * 0.4,
                  H + PAD + 0.2 + Math.random() * 0.3,
                  RZ + 0.3 + Math.random() * 0.6,
                  s * (2.4 + Math.random() * 1.6),
                  0.25,
                  1.1 + Math.random() * 0.6
                );
              } else
                puff(RX + (Math.random() - 0.5) * 0.3, H + PAD + ry - 0.6, RZ, (Math.random() - 0.5) * 0.4, -0.6, 0.9);
            }
            const sh = film.shot;
            // (the camera stays on the ground and tilts up after it: the look climbs with the rocket's middle)
            sh.ly = 1.9 + Math.max(0, ry - 0.4) * 0.95 + vy * 0.75; // (ahead by its speed: the camera's look glides after it)
            sh.rise = 0.04 - Math.min(0.3, ry * 0.025);
            sh.span = 12 + Math.min(4, ry * 0.3);
            film.look = [rx - 0.6 + Math.sin(t * 61) * shake * 0.06, rz + 0.5];
            if (ry > 15) {
              setBeat('clouds', { span: 9, tall: 9, ly: PAD + ry + 2.2, rise: 0.1, riseTall: 0.2, dof: 0.2 });
              film.rate = 4;
              clouds.forEach((c, i) => {
                c.visible = true;
                c.position.set(
                  RX + (i % 2 ? 1.6 : -1.9) + (i % 3) * 0.4,
                  PAD + ry + 6 + i * 3.2,
                  RZ + (i % 3 === 0 ? 1.8 : i % 3 === 1 ? -1.6 : 0.9)
                );
              });
            }
          } else if (beat === 'clouds') {
            rk.fire(1.2, time);
            vy = Math.min(16, vy + dt * 5);
            ry += vy * dt;
            film.shot.ly = PAD + ry + 2.0 + vy * 0.75;
            film.look = [rx + 0.8 + Math.sin(t * 50) * 0.02, rz];
            nextPuff -= dt;
            if (nextPuff <= 0) {
              nextPuff = 0.12;
              puff(RX, H + PAD + ry - 0.6, RZ - 0.1, (Math.random() - 0.5) * 0.3, -0.3, 1);
            }
            if (t > 2.8) {
              setBeat('world', { span: 26, tall: 24, ly: 0.2, rise: 1.5, riseTall: 1.6, dof: 0.05, range: 30 });
              film.rate = 0.5;
              film.clearAir = true;
              clouds.forEach(c => (c.visible = false));
            }
          } else if (beat === 'world') {
            // the whole world below, the rocket a speck going up on its trail of puffs
            rk.fire(1.2, time);
            // (straight down on the islet, the camera pulling up and back: the rocket comes up at it and past, and the
            // islet shrinks among the others)
            vy = Math.min(14, vy + dt * 2);
            ry += vy * dt;
            const sh = film.shot;
            sh.span = Math.min(110, sh.span + dt * (8 + t * 4));
            sh.tall = sh.span * 0.9;
            film.look = [rx, rz + 4];
            nextPuff -= dt;
            if (nextPuff <= 0) {
              nextPuff = 0.1;
              puff(RX, H + PAD + ry - 0.8, RZ, 0, 0, 2.2);
            }
            if (t > 6.5 && t - dt <= 6.5)
              S.dip(() => {
                mode = null;
                film.clearAir = false;
                rk.fire(0, 0);
                for (const p of puffs) {
                  p.t = -1;
                  p.m.visible = false;
                }
                // (her sister goes along: on her way through she has no owner, so nobody sends her to bed; the moon takes her)
                const zz = S.zus();
                if (zz.out) zz.owner = null;
                S.stopPlay();
                S.through('maan');
              }, 1.1);
          }
        } else if (mode === 'home') {
          uni.busy = true;
          if (beat === 'fall') {
            // down out of the sky under three parachutes, swaying; slower near the ground
            ry = Math.max(0, ry - dt * (ry > 4 ? 2.6 : 0.9 + ry * 0.4));
            rk.chute(1, time);
            rk.g.rotation.z = Math.sin(time * 1.3) * 0.05 * Math.min(1, ry / 3);
            film.shot.ly = 1.8 + ry * 0.75;
            atWindow(girl, 0);
            if (z) atWindow(z, 1);
            atWindow(uni, 2);
            if (ry <= 0) {
              rk.g.rotation.z = 0;
              sfx.thud();
              for (let i = 0; i < 10; i++) {
                const s = i % 2 ? 1 : -1;
                puff(RX + s * 0.5, H + PAD + 0.1, RZ + 0.4, s * (1 + Math.random()), 0.1, 0.7);
              }
              setBeat('out', { span: 9.5, tall: 9, ly: 1.6, rise: 0.08, riseTall: 0.16 });
            }
          } else if (beat === 'out') {
            rk.chute(Math.max(0, 1 - t / 1.2), time);
            rk.open(Math.min(1, Math.max(0, (t - 1.2) / 0.6)));
            // out of the window, down inside to the door, down the ramp and on to a spot of each one's own: she first,
            // the unicorn, her sister
            let done = 0;
            for (const [f, i, at, dur, to] of [
              [girl, 0, 1.4, 1.8, [RAMPX - 0.1, RAMP0 + 0.95]],
              [uni, 2, 2.4, 1.6, [RAMPX + 0.85, RAMP0 + 0.5]],
              [z, 1, 3.4, 1.8, [RAMPX - 0.9, RAMP0 + 0.45]]
            ]) {
              if (!f) {
                done++;
                continue;
              }
              const u = t - at;
              if (u < 0) atWindow(f, i);
              else if (u < 0.4) doorWin(f, i, 1 - u / 0.4);
              else if (u < 0.4 + dur * 1.05) {
                onRamp(f, 1.05 - (u - 0.4) / dur);
                if (f.z > RZ + oz) {
                  f.view = 'front';
                  f.face = 1;
                }
              } else if (stepTo(f, to[0] + ox, to[1] + oz, dt, 1.3)) {
                f.view = 'front';
                done++;
              }
            }
            if (done === 3 || t > 14) {
              rk.open(0);
              mode = null;
              homes++;
              girl.lift = uni.lift = 0;
              uni.busy = false;
              if (z) {
                z.lift = 0;
                z.owner = ZUS;
                z.ownerSet = 'raket';
              }
              S.stopPlay();
              S.save();
            }
          }
        }
      }
    };
    const launch = () => {
      if (mode || S.playing()) return;
      S.walkThen(
        RAMPX + ox,
        RAMP0 + oz + 0.35,
        () => {
          if (mode || S.playing()) return;
          mode = 'launch';
          launches++;
          pressed = -1;
          ry = 0;
          vy = 0;
          rk.g.position.y = H + PAD;
          lampsOn(3);
          film.rate = 1.3;
          // (her sister is asked out in the film's first beat, once the camera is in close: see 'come')
          sisCalled = false;
          line = [];
          beat = 'come';
          t = 0;
          film.shot = shotOf({ span: 10, tall: 9, ly: 1.4, rise: 0.12, riseTall: 0.2 });
          film.look = rocketAt();
          girl.face = 1;
          S.play(film);
        },
        0.4
      );
    };
    S.tap(rk.g, launch, 'raket');
    S.tap(ramp, launch);
    // home from the moon: the door on the moon's side takes her through; here she arrives in the sky
    const arriveHome = () => {
      mode = 'home';
      ry = 16;
      lampsOn(3);
      rk.open(0); // (her sister stays without an owner till they are out: see the moon's own note)
      film.rate = 1.4;
      setBeat('fall', { span: 12, tall: 11, ly: 1.8 + ry * 0.75, rise: 0.02, riseTall: 0.1, dof: 0.3 });
      film.look = rocketAt();
      S.play(film);
      S.fadeIn(0.9);
    };
    S.door('maan', [40, 40, 41, 41], [RAMPX, RAMP0 + 0.5], [0, 1], false, arriveHome);

    return {
      start: [0.2, 3.5],
      uni: [-0.9, 3.7],
      shadow: { follow: 20 },
      step({ dt, time }) {
        rk.g.position.y = H + PAD + ry;
        sock.rotation.z = Math.sin(time * 1.7) * 0.15 + Math.sin(time * 4.3) * 0.04;
        sock.rotation.y = 0.3 + Math.sin(time * 0.7) * 0.2;
        for (const p of puffs) {
          if (p.t < 0) continue;
          p.t += dt;
          const life = 2.6;
          p.m.position.x += p.vx * dt;
          p.m.position.y += p.vy * dt;
          p.vx *= Math.exp(-dt * 1.2);
          const k = p.t / life;
          p.m.scale.setScalar(p.s * (0.3 + Math.min(1, p.t * 2) * 0.9) * (k > 0.7 ? 1 - (k - 0.7) / 0.3 : 1) + 0.01);
          if (p.t > life) {
            p.t = -1;
            p.m.visible = false;
          }
        }
        if (!mode) {
          rk.fire(0, 0);
          rk.chute(0, 0);
          rk.press(0, 0);
          ry = 0;
        }
      },
      toys: {
        raket: {
          state: () => ({ mode, beat, t, ry, launches, homes, playing: S.playing() === film, pressed })
        }
      },
      shots: [
        {
          name: 'lanceerplaats',
          zone: [-3.6, -5.6, 3.6, -0.2],
          span: 12.5,
          tall: 10,
          rise: 0.16,
          riseTall: 0.3,
          ly: 1.2
        }, // at the pad: lower and looking up, the rocket to its nose
        { name: 'raket', span: 14, tall: 9.5, rise: 0.3, ly: 0.4 }
      ],
      spots: { raket: [RX, 2.2, RZ + 0.2], knop: [RX + BUTTON[0], PAD + BUTTON[1], RZ + 0.1] },
      places: {
        start: [0.2, 3.5],
        pad: [0.8, -0.4],
        ramp: [RAMPX, RAMP0 + 0.35],
        west: [-4.0, 2.4],
        east: [4.0, 2.2],
        tower: [TX + 0.6, TZ + 1.4]
      }
    };
  }
};
