// The lighthouse on the beach (Oscar, 2026-12-22, the lost star): her mama's little light lands in it, and from then on its
// lamp glows and turns, by day too, until they have been up. "its fine if the lighthouse is just something we enter at the bottom and
// come out at the top without showing inside": they go in at the door, the camera stays outside and glides up along the
// windows, lit one by one as they climb, and out of the hatch at the top they come. There evening falls, and the big lamp
// is hers to turn: it looks where her finger points, out over the sea. Far off something small lies on the waves and
// catches the light: the star from the tip of mama's horn. Then the way back to the boat, and morning.
// Once it has been found she can go up as often as she likes and play with the lamp (a tap on her: down again).
import { THREE, paper, card, whiteEdge, WATER_Y } from './kit.js';
import { glowTex, beamTex } from './beach.js';
import { bubbleOver } from './bubble.js';
import { MAMA_KEY, starPast } from './loststar.js';

// how it is built: the wall's height, how wide at the foot and at the top, and eight sides, one of them looking at us
const H = 5,
  R0 = 1.5,
  R1 = 1.16,
  BANDS = 5,
  N = 8,
  FACE = Math.PI / N,
  APO = Math.cos(Math.PI / N),
  // the gallery: its floor, its rail; the roof stands on eight posts over the lamp
  DECK = H + 0.1,
  RD = 2.0,
  RAIL = 1.88,
  POSTS = 0.98,
  ROOF = DECK + 1.95,
  LAMP = DECK + 1.12,
  // the porch at the foot: how far it stands out, half its width, its height
  PORCH = 0.72,
  PW = 0.52,
  PH = 1.62;
const ease = k => {
  k = Math.max(0, Math.min(1, k));
  return k * k * (3 - 2 * k);
};
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

export function lighthouse(S, x, y, z) {
  const { girl, uni, sfx } = S,
    g = new THREE.Group(),
    [wx, wz] = S.at([x, z]);
  g.position.set(x, y, z);
  S.root.add(g);
  const flat = col => paper(col, { extra: { flatShading: true } }),
    fold = (geo, col) => {
      const m = new THREE.Mesh(geo, flat(col));
      m.castShadow = m.receiveShadow = true;
      return m;
    },
    glowing = (col, lit) =>
      new THREE.MeshStandardMaterial({
        color: col,
        emissive: lit,
        emissiveIntensity: 0,
        roughness: 0.7,
        flatShading: true
      }),
    soft = (map, col, opacity = 0) =>
      new THREE.MeshBasicMaterial({
        map,
        color: col,
        transparent: true,
        opacity,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending
      }),
    live = m => {
      m.userData.live = true;
      return m;
    };
  const wide = h => R0 + ((R1 - R0) * h) / H;

  /* ---------------- the tower ---------------- */
  for (let i = 0; i < BANDS; i++) {
    const h = H / BANDS,
      m = fold(
        new THREE.CylinderGeometry(wide((i + 1) * h), wide(i * h), h, N, 1, false, FACE),
        i % 2 ? '#fbf5ea' : '#d9706c'
      );
    m.position.y = h * (i + 0.5);
    g.add(m);
  }
  const deck = fold(new THREE.CylinderGeometry(RD, RD - 0.25, 0.2, N, 1, false, FACE), '#6f625c');
  deck.position.y = H;
  g.add(deck);
  const planks = fold(new THREE.CylinderGeometry(RD - 0.06, RD - 0.06, 0.03, N, 1, false, FACE), '#d9b98c');
  planks.position.y = DECK;
  g.add(planks);
  // the rail: a post at every corner, and two straight bars from post to post
  const railM = flat('#6f625c');
  for (let i = 0; i < N; i++) {
    const a = FACE + (i / N) * Math.PI * 2,
      am = a + Math.PI / N,
      p = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.5, 0.06), railM);
    p.position.set(Math.sin(a) * RAIL, DECK + 0.25, Math.cos(a) * RAIL);
    p.rotation.y = a;
    p.castShadow = true;
    g.add(p);
    for (const [h, t] of [
      [0.5, 0.06],
      [0.26, 0.035]
    ]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(2 * RAIL * Math.sin(Math.PI / N) + 0.05, t, 0.05), railM);
      bar.position.set(Math.sin(am) * RAIL * APO, DECK + h, Math.cos(am) * RAIL * APO);
      bar.rotation.y = am;
      bar.castShadow = true;
      g.add(bar);
    }
    // (the roof's posts, thin: the lamp stands free between them)
    const q = new THREE.Mesh(new THREE.BoxGeometry(0.07, ROOF - DECK, 0.07), flat('#fbf5ea'));
    q.position.set(Math.sin(a) * POSTS, (ROOF + DECK) / 2, Math.cos(a) * POSTS);
    q.rotation.y = a;
    q.castShadow = true;
    g.add(q);
  }
  const brim = fold(new THREE.CylinderGeometry(1.3, 1.3, 0.09, N, 1, false, FACE), '#fbf5ea');
  brim.position.y = ROOF;
  g.add(brim);
  const roof = fold(new THREE.ConeGeometry(1.24, 0.85, N, 1, false, FACE), '#d9706c');
  roof.position.y = ROOF + 0.46;
  g.add(roof);
  const knob = fold(new THREE.OctahedronGeometry(0.12), '#f2c65c');
  knob.position.y = ROOF + 0.98;
  g.add(knob);

  /* ---------------- the porch and its door ---------------- */
  const zf = R0 * APO,
    front = zf + PORCH,
    box = (w, h, d, px, py, pz, col) => {
      const m = fold(new THREE.BoxGeometry(w, h, d), col);
      m.position.set(px, py, pz);
      g.add(m);
      return m;
    };
  for (const s of [-1, 1]) box(0.12, PH, PORCH + 0.2, s * (PW + 0.06), PH / 2, zf + PORCH / 2 - 0.1, '#fbf5ea');
  box(PW * 2 + 0.24, 0.12, PORCH + 0.2, 0, PH + 0.06, zf + PORCH / 2 - 0.1, '#fbf5ea');
  // (dark inside)
  const dark = card(
    [
      [-PW, 0],
      [PW, 0],
      [PW, PH],
      [-PW, PH]
    ],
    0.02,
    paper('#4a4152')
  );
  dark.position.set(0, 0, zf + 0.06);
  g.add(dark);
  const gable = card(
    [
      [-PW - 0.26, 0],
      [PW + 0.26, 0],
      [0, 0.5]
    ],
    PORCH + 0.24,
    paper('#d9706c'),
    whiteEdge
  );
  gable.position.set(0, PH + 0.12, zf + PORCH / 2 - 0.06);
  g.add(gable);
  const hinge = live(new THREE.Group());
  hinge.position.set(-PW, 0, front);
  g.add(hinge);
  const leaf = card(
    [
      [0, 0.02],
      [PW * 2, 0.02],
      [PW * 2, PH - 0.01],
      [0, PH - 0.01]
    ],
    0.05,
    paper('#8fb7a6'),
    whiteEdge
  );
  hinge.add(leaf);
  for (const [ry, h] of [
    [0.45, 0.5],
    [1.12, 0.5]
  ]) {
    const p = card(
      [
        [0.16, ry - h / 2],
        [PW * 2 - 0.16, ry - h / 2],
        [PW * 2 - 0.16, ry + h / 2],
        [0.16, ry + h / 2]
      ],
      0.07,
      paper('#7aa593')
    );
    hinge.add(p);
  }
  const grip = fold(new THREE.OctahedronGeometry(0.055), '#f2c65c');
  grip.position.set(PW * 2 - 0.1, 0.78, 0.05);
  hinge.add(grip);

  /* ---------------- the windows, up the side we see ---------------- */
  const lean = Math.atan2(R0 - R1, H),
    wins = [
      [0.24, 2.45],
      [-0.24, 3.05],
      [0.24, 3.65],
      [-0.24, 4.25]
    ].map(([px, h]) => {
      const m = glowing('#8e93a8', '#ffc766'),
        frame = card(
          [
            [-0.17, -0.22],
            [0.17, -0.22],
            [0.17, 0.12],
            [0, 0.26],
            [-0.17, 0.12]
          ],
          0.05,
          paper('#6f625c')
        ),
        pane = live(
          card(
            [
              [-0.11, -0.16],
              [0.11, -0.16],
              [0.11, 0.09],
              [0, 0.18],
              [-0.11, 0.09]
            ],
            0.07,
            m
          )
        );
      for (const o of [frame, pane]) {
        o.position.set(px, h, wide(h) * APO + 0.015);
        o.rotation.x = -lean;
        g.add(o);
      }
      return { m, on: 0, lit: 0 };
    });

  /* ---------------- the big lamp: a barrel on a stand, with a long handle at its back ---------------- */
  const stand = fold(new THREE.CylinderGeometry(0.1, 0.24, LAMP - DECK - 0.1, 6), '#8d6a48');
  stand.position.y = (LAMP + DECK) / 2 - 0.05;
  g.add(stand);
  const lamp = live(new THREE.Group());
  lamp.position.y = LAMP;
  g.add(lamp);
  // (everything on the lamp looks along +x; lamp.rotation.y turns it, lean below tips it down to the water)
  const tip = new THREE.Group();
  lamp.add(tip);
  const barrel = fold(new THREE.CylinderGeometry(0.46, 0.3, 0.72, N), '#6f625c');
  barrel.rotation.z = -Math.PI / 2;
  tip.add(barrel);
  const rim = fold(new THREE.CylinderGeometry(0.52, 0.52, 0.09, N), '#f2c65c');
  rim.rotation.z = -Math.PI / 2;
  rim.position.x = 0.36;
  tip.add(rim);
  const glassM = glowing('#f6dfa6', '#ffcf86'),
    glass = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.06, N), glassM);
  glass.rotation.z = -Math.PI / 2;
  glass.position.x = 0.4;
  tip.add(glass);
  const bar = fold(new THREE.BoxGeometry(0.5, 0.06, 0.06), '#8d6a48');
  bar.position.set(-0.58, -0.12, 0);
  tip.add(bar);
  const cross = fold(new THREE.BoxGeometry(0.07, 0.07, 0.6), '#8d6a48');
  cross.position.set(-0.84, -0.12, 0);
  tip.add(cross);
  // its light: a long soft cone from the glass to where it falls on the water, and the pool of light there
  const coneM = soft(beamTex(), '#ffe2b0'),
    coneG = new THREE.ConeGeometry(1, 1, 24, 1, true);
  coneG.translate(0, -0.5, 0);
  coneG.rotateZ(Math.PI / 2);
  const cone = live(new THREE.Mesh(coneG, coneM));
  cone.position.x = 0.3;
  cone.visible = false;
  tip.add(cone);
  const poolM = soft(glowTex(), '#ffe9bd'),
    pool = live(new THREE.Mesh(new THREE.CircleGeometry(1, 32), poolM));
  pool.rotation.x = -Math.PI / 2;
  pool.visible = false;
  S.world(pool);
  // by night the two old beams go round by themselves; and a soft halo, and the glow that shows by day too
  const beams = live(new THREE.Group());
  beams.position.y = LAMP;
  beams.visible = false;
  g.add(beams);
  const beamM = soft(beamTex(), '#ffe2b0', 0.5);
  for (const ry of [0, Math.PI]) {
    const c = new THREE.Mesh(new THREE.ConeGeometry(1.7, 11, 24, 1, true), beamM),
      hold = new THREE.Group();
    c.rotation.z = Math.PI / 2;
    c.position.x = 5.5;
    hold.rotation.set(0, ry, -0.08);
    hold.add(c);
    beams.add(hold);
  }
  const sprite = (col, size, blending) => {
    const q = live(
      new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: glowTex(),
          color: col,
          transparent: true,
          opacity: 0,
          depthWrite: false,
          blending
        })
      )
    );
    q.scale.set(size, size, 1);
    q.position.y = LAMP;
    g.add(q);
    return q;
  };
  const halo = sprite('#ffd9a0', 4.6, THREE.AdditiveBlending),
    flash = sprite('#ffdf8a', 5.2, THREE.NormalBlending);
  const light = S.lamp(4, '#ffc98a', 13, 1.3);
  light.position.set(x, y + LAMP + 0.1, z);
  S.wall(x, z, R0 * 0.98, R0 * 0.98);
  S.solid({ x, z: z + zf + PORCH * 0.4, r: PW + 0.06 });

  /* ---------------- going up ---------------- */
  const cloud = bubbleOver(S, 'vuurtoren-mama', MAMA_KEY, 0, 1.6);
  const DOOR = [wx, wz + front + 0.75],
    INSIDE = [wx, wz + zf + 0.3],
    Y = y + DECK + 0.02;
  // which way they look out up there: over the boat's jetty, a little north of where the star lies
  let out = [0.7, 0.7],
    base = Math.PI / 4,
    mode = null,
    t = 0,
    open = 0,
    wantOpen = 0,
    phi = 0,
    far = 22,
    aim = null,
    held = 0,
    turned = 0,
    idle = 0,
    climbs = 0,
    found = 0,
    upTo = 0,
    lit = 0,
    turnLamp = 0,
    freshly = false,
    glow = 0,
    forced = false,
    rise = 0,
    lastStep = 0,
    pace = 0,
    lookTo = [wx, wz];
  const star = () => S.shared.seaStar,
    withUni = () => !!uni && !uni.away;
  const film = {
    name: 'lighthouse',
    cinema: true,
    look: [wx, wz + front],
    rate: 1.5,
    shot: {},
    // (once she has the lamp: where her finger is on the water)
    steer: false,
    herself: 0,
    at: () => [1e6, 1e6],
    aim(cx, cy) {
      const p = S.groundAt(cx, cy),
        [ex, ez, ey] = S.camAt();
      if (p) {
        // (the ground plane lies at her feet, up here: on along the same line of sight, down to the water)
        const k = (ey - WATER_Y) / Math.max(0.05, ey - girl.y);
        return { x: ex + (p[0] - ex) * k, z: ez + (p[1] - ez) * k };
      }
      return null;
    },
    touch(d) {
      if (mode !== 'lamp') return true;
      if (!freshly && d < 40) {
        down();
        return true;
      }
      return false;
    },
    step(dt, inp) {
      play(dt, inp || {});
    }
  };
  const near = {
    span: 9.5,
    tall: 7,
    rise: 0.2,
    riseTall: 0.3,
    ly: 0.75,
    fy: 1,
    yaw: 0,
    dof: 0.4,
    range: 5,
    fx: 1,
    fz: 1,
    lag: 1,
    min: 3
  };
  // (a glide sets off softly: the place it looks at is brought there by play(), slowly at first; now: at once)
  const frame = (shot, rate, look, now = false) => {
    film.shot = { ...near, ...shot };
    film.rate = rate;
    if (!look) return;
    lookTo = look;
    if (now) film.look = look;
    else pace = 0;
  };
  const go = (f, tx, tz, v, dt) => {
    const dx = tx - f.x,
      dz = tz - f.z,
      d = Math.hypot(dx, dz);
    if (d < 0.05) {
      f.walking = false;
      if (f === uni) f.strolling = false;
      return true;
    }
    const st = Math.min(d, v * dt);
    f.x += (dx / d) * st;
    f.z += (dz / d) * st;
    if (f === uni) f.strolling = true;
    else f.walking = true;
    f.view = Math.abs(dx) > Math.abs(dz) * 0.8 ? 'side' : dz > 0 ? 'front' : 'back';
    if (Math.abs(dx) > 0.02) f.face = Math.sign(dx);
    return false;
  };
  const set = m => {
    mode = m;
    t = 0;
  };
  const both = fn => {
    fn(girl);
    if (withUni()) fn(uni);
  };
  /** where they stand up there: she at the handle, wherever the lamp looks; her baby at the rail on her right */
  const handle = () => {
      const a = phi + Math.PI - 0.32;
      return [wx + Math.cos(a) * 1.32, wz + Math.sin(a) * 1.32];
    },
    rail = () => {
      const a = base + 1.5;
      return [wx + Math.cos(a) * 1.42, wz + Math.sin(a) * 1.42];
    };
  const start = () => {
    if (S.playing() || mode) return;
    const s = star();
    if (s) {
      const dx = s.home[0] - wx,
        dz = s.home[1] - wz;
      base = Math.atan2(dz, dx) - 0.2;
    }
    out = [Math.cos(base), Math.sin(base)];
    freshly = !!s && !starPast(S.gear, 'seen');
    climbs++;
    film.cinema = true;
    film.steer = false;
    aim = null;
    phi = base - 0.75;
    far = 20;
    turned = held = idle = found = upTo = 0;
    set('in');
    if (withUni()) uni.busy = true;
    frame({}, 1.6, [wx, wz + front], true);
    S.play(film);
    sfx.click();
  };
  const down = () => {
    set('down');
    film.steer = false;
    film.cinema = true;
    sfx.hop();
    S.dip(() => {
      set('out');
      open = wantOpen = 0;
      lit = 0;
      both(f => {
        f.floatY = undefined;
        f.lift = 0;
        f.poseName = null;
        [f.x, f.z] = INSIDE;
        f.view = 'front';
        f.g.visible = false;
      });
      for (const w of wins) w.on = 0;
      S.morning();
      frame({}, 1.6, [wx, wz + front], true);
      S.cut('down from the lighthouse');
    }, 0.6);
  };
  const behind = (span = 12, rise = 0.17) => ({
    span,
    tall: span * 0.75,
    rise,
    riseTall: rise + 0.05,
    fy: 0,
    ly: Y - 0.35,
    yaw: Math.atan2(-out[0], -out[1]),
    dof: 0,
    range: 30
  });
  // (off the middle, so the tower stands in the left of the picture and the open sea fills the rest)
  const ahead = () => [wx + out[0] * 5 - out[1] * 1.7, wz + out[1] * 5 + out[0] * 1.7];

  const play = (dt, inp) => {
    const was = t;
    t += dt;
    pace = Math.min(2.6, pace + dt * 1.3);
    film.look = [0, 1].map(i => film.look[i] + (lookTo[i] - film.look[i]) * Math.min(1, dt * pace));
    const hit = m => was < m && t >= m,
      s = star();
    if (mode === 'in') {
      // in at the door, she first, her baby behind her
      if (hit(0.15)) {
        wantOpen = 1;
        sfx.creak ? sfx.creak() : sfx.click();
      }
      if (t > 0.7 && girl.g.visible && go(girl, ...INSIDE, 1.5, dt)) girl.g.visible = false;
      if (withUni() && t > 1.1 && uni.g.visible) {
        const lined = Math.abs(uni.x - wx) < 0.12 || uni.z < DOOR[1] - 0.3;
        if (!lined) go(uni, wx, DOOR[1] + 0.15, 1.8, dt);
        else if (go(uni, ...INSIDE, 1.6, dt)) uni.g.visible = false;
      }
      if (!girl.g.visible && (!withUni() || !uni.g.visible)) {
        wantOpen = 0;
        sfx.thud();
        set('climb');
      }
      return;
    }
    if (mode === 'climb') {
      // the camera outside, up along the windows: each lights up as they pass
      const k = Math.min(1, t / 3.3);
      frame(
        { ly: 0.8 + (DECK - 0.1) * ease(k), rise: 0.2 - 0.1 * k, span: 9.5 + 2 * k },
        3,
        [wx, wz + front * (1 - k)],
        true
      );
      if (Math.floor(t / 0.24) !== Math.floor(was / 0.24) && t < 3.4)
        sfx.step ? sfx.step() : sfx.note(180 + (lastStep++ % 2) * 25);
      wins.forEach((w, i) => {
        if (hit(0.55 + i * 0.65)) {
          w.on = 1;
          sfx.note(392 * 2 ** ([0, 4, 7, 12][i] / 12));
        }
      });
      if (t > 3.7) {
        // up through the hatch, right behind the lamp's stand
        set('hatch');
        both(f => {
          f.floatY = f.y = Y - 0.7;
          f.x = wx + (f === uni ? 0.42 : -0.38);
          f.z = wz + 0.66;
          f.view = 'front';
          f.poseName = null;
          f.g.visible = true;
        });
        if (freshly || S.eve() < 0.5) S.night();
      }
      return;
    }
    if (mode === 'hatch') {
      const rise = (f, at) => {
        const k = ease((t - at) / 0.55);
        f.floatY = f.y = Y - 0.7 * (1 - k) + Math.sin(k * Math.PI) * 0.22;
      };
      rise(girl, 0);
      if (withUni()) rise(uni, 0.35);
      if (hit(0.05) || (withUni() && hit(0.4))) sfx.hop();
      if (t > 1.0) {
        set('round');
        turnLamp = 1;
        if (freshly && withUni()) uni.hopV = 1.6;
      }
      return;
    }
    if (mode === 'round') {
      // round to the side that looks out to sea; the camera comes round behind them
      if (hit(0.3)) frame(behind(14), 1.2, [wx, wz]);
      if (hit(2.0)) frame(behind(), 1.2, ahead());
      let there = go(girl, ...arc(girl, handle()), 1.5, dt);
      if (withUni()) there = go(uni, ...arc(uni, rail()), 1.6, dt) && there;
      there = there && Math.hypot(girl.x - handle()[0], girl.z - handle()[1]) < 0.1;
      if ((there && t > 3.4) || t > 6) {
        set('lamp');
        film.cinema = false;
        film.steer = true;
        both(f => {
          f.view = 'back';
          f.walking = false;
        });
      }
      return;
    }
    if (mode === 'lamp') {
      // the lamp looks where her finger is. It is heavy: it comes along a little behind, and rolls on when she lets go
      let to = inp.destination;
      if (inp.move && !to)
        to = [wx + Math.cos(phi) * far + inp.move[0] * 6, wz + Math.sin(phi) * far + inp.move[1] * 6];
      if (to) aim = to;
      idle = to ? 0 : idle + dt;
      const p0 = phi;
      if (aim) {
        const a = Math.atan2(aim[1] - wz, aim[0] - wx),
          d = Math.max(-0.95, Math.min(0.95, wrap(a - base)));
        const turn = (base + d - phi) * Math.min(1, dt * 3.2);
        phi += Math.max(-1.5 * dt, Math.min(1.5 * dt, turn));
        far += (Math.max(9, Math.min(40, Math.hypot(aim[0] - wx, aim[1] - wz))) - far) * Math.min(1, dt * 3.2);
      }
      const v = Math.abs(phi - p0) / Math.max(dt, 0.001);
      turned += Math.abs(phi - p0);
      if (Math.floor(turned / 0.16) !== Math.floor((turned - Math.abs(phi - p0)) / 0.16)) sfx.click();
      const [hx, hz] = handle();
      girl.x = hx;
      girl.z = hz;
      girl.view = 'back';
      girl.poseName = 'hold';
      girl.walking = v > 0.12;
      if (s && s.here()) {
        const px = wx + Math.cos(phi) * far,
          pz = wz + Math.sin(phi) * far,
          on =
            Math.hypot(px - s.x, pz - s.z) < 3.4 ||
            (Math.abs(wrap(Math.atan2(s.z - wz, s.x - wx) - phi)) < 0.045 &&
              Math.abs(far - Math.hypot(s.x - wx, s.z - wz)) < 9);
        held = on ? held + dt : Math.max(0, held - dt * 2);
        s.shine(on ? 1 : freshly ? 0.05 : 0.5);
        // (after a while without finding it, it catches the moon more and more by itself)
        s.wink(freshly ? (t < 9 ? 4 : t < 20 ? 2.2 : 1.1) : 3);
        if (freshly && held > 0.45) {
          freshly = false;
          found = 1;
          film.steer = false;
          film.cinema = true;
          girl.poseName = null;
          girl.walking = false;
          aim = [s.x, s.z];
          S.starTo('seen');
          sfx.chime();
          set('found');
        } else if (held > 0.3 && held - dt <= 0.3) s.twinkle();
      }
      if (!freshly && mode === 'lamp' && idle > 25) down();
      return;
    }
    if (mode === 'found') {
      // the beam holds it; we go and look: there it bobs, and it twinkles back
      const a = Math.atan2(s.z - wz, s.x - wx);
      phi += wrap(a - phi) * Math.min(1, dt * 4);
      far += (Math.hypot(s.x - wx, s.z - wz) - far) * Math.min(1, dt * 4);
      s.shine(1);
      both(f => {
        f.view = 'back';
      });
      const low = { ...behind(11, 0.2), ly: WATER_Y + 0.4 };
      if (hit(0.5)) frame(low, 0.95, [s.x, s.z]);
      for (const m of [2.6, 3.5, 4.4]) if (hit(m)) s.twinkle();
      if (hit(5.0)) frame(behind(12), 1.6, [s.x, s.z]);
      if (hit(6.0)) frame({ ...behind(9.5, 0.12), ly: Y + 0.85 }, 1.3, railLook());
      if (withUni() && hit(7.6)) {
        uni.hopV = 2.2;
        sfx.neigh();
      }
      if (withUni() && hit(8.2)) cloud.show(4.6, uni);
      if (hit(13)) {
        // from the star back over the water to the jetty, where the boat lies
        frame(low, 0.9, [s.x, s.z]);
        S.morning();
      }
      const b = S.shared.boat && S.shared.boat.boat;
      if (b && hit(15.2)) frame({ ...behind(11, 0.26), ly: WATER_Y + 0.8 }, 0.9, [b.x, b.z]);
      if (t > 18.6) down();
      return;
    }
    if (mode === 'out') {
      if (hit(0.5)) {
        wantOpen = 1;
        sfx.creak ? sfx.creak() : sfx.click();
      }
      if (hit(0.95)) girl.g.visible = true;
      if (t > 0.95) go(girl, wx - 0.45, DOOR[1] + 0.2, 1.5, dt);
      if (withUni()) {
        if (hit(1.7)) uni.g.visible = true;
        if (t > 1.7) go(uni, uni.z < DOOR[1] - 0.2 ? wx : wx + 0.75, DOOR[1] + 0.1, 1.6, dt);
      }
      if (t > 3.1) {
        wantOpen = 0;
        both(f => {
          f.walking = false;
          f.view = 'front';
          f.g.visible = true;
        });
        if (withUni()) uni.strolling = false;
        mode = null;
        S.stopPlay();
        S.shared.downFromLight = (S.shared.downFromLight || 0) + 1;
        S.save();
      }
    }
  };
  // the way round the gallery: never through the lamp in the middle
  const arc = (f, [tx, tz]) => {
    const a = Math.atan2(f.z - wz, f.x - wx),
      b = Math.atan2(tz - wz, tx - wx),
      d = wrap(b - a);
    if (Math.abs(d) < 0.3) return [tx, tz];
    const n = a + Math.sign(d) * 0.3;
    return [wx + Math.cos(n) * 1.4, wz + Math.sin(n) * 1.4];
  };
  const railLook = () => {
    const [rx, rz] = rail();
    // (she in the left of the picture, her cloud over the open sea beside her)
    return [rx + out[0] * 0.8 - out[1] * 1.6, rz + out[1] * 0.8 + out[0] * 1.6];
  };
  S.tap(
    g,
    () => {
      if (mode || S.playing()) return;
      S.walkThen(...DOOR, start, 0.5);
    },
    'vuurtoren'
  );
  // which way the beams would have to turn for one of them to point at the camera
  const toUs = () => {
    const [ex, ez] = S.camAt();
    return Math.atan2(-(ez - wz), ex - wx);
  };
  S.shared.light = {
    at: [wx, y + LAMP, wz],
    /** the film on the mountain (mountain.js): the little light has landed; the lamp warms up and its light begins to turn */
    call(on) {
      forced = on;
      if (on) {
        rise = 0;
        // (its beam first points out over the sea, and comes round to us)
        beams.rotation.y = toUs() + 1.1;
      }
    }
  };
  return {
    state: () => ({
      mode,
      t: +t.toFixed(1),
      climbs,
      found,
      phi: +phi.toFixed(2),
      far: +far.toFixed(1),
      base: +base.toFixed(2),
      door: DOOR,
      blinking: S.gear.star === 'sent',
      open: +open.toFixed(2)
    }),
    start,
    step({ dt, eve }) {
      cloud.step(dt);
      open += (wantOpen - open) * Math.min(1, dt * 6);
      hinge.rotation.y = -open * 1.9;
      for (const w of wins) {
        w.lit += ((mode ? w.on : eve > 0.5 ? 0.6 : 0) - w.lit) * Math.min(1, dt * 6);
        w.m.emissiveIntensity = w.lit * 1.8;
      }
      // it calls them, by day too, till they have been up: the lamp glows warm and its light goes round, slowly, and each time
      // a beam comes past us it swells, softly, and ebbs away again. (It was a hard blink-blink of a yellow disc; Oscar,
      // 2026-12-24: "the flashing of the lighthouse looks kind of weird")
      const calls = forced || (S.gear.star === 'sent' && S.quest.stage === 'baby' && !mode);
      rise = calls ? Math.min(1, rise + dt / 1.8) : 0;
      const swell = calls ? Math.pow(Math.abs(Math.cos(beams.rotation.y - toUs())), 5) : 0,
        call = ease(rise) * (0.35 + 0.65 * swell);
      const up = mode === 'round' || mode === 'lamp' || mode === 'found',
        // (dark while her mama's stars come out, until the little light lands in it: mountain.js)
        waits = S.quest.stage === 'baby' && !S.gear.star,
        night = eve > 0.5 && !calls && !mode && !waits;
      if (!up) turnLamp = 0;
      lit += ((up ? turnLamp : 0) - lit) * Math.min(1, dt * 3);
      const want = calls ? call : Math.max(lit, night ? 1 : 0);
      glow += (want - glow) * Math.min(1, dt * (calls ? 9 : 4));
      glassM.emissiveIntensity = glow * 2.2;
      halo.material.opacity = glow * (up ? 0.22 : 0.55) * (0.35 + 0.65 * eve);
      flash.material.opacity = calls ? ease(rise) * (0.1 + 0.6 * swell) * (1 - 0.6 * eve) : 0;
      flash.scale.setScalar(3 + 1.8 * swell);
      light.intensity = glow * (up ? 2.2 : 3.4) * (0.4 + 0.6 * eve);
      beams.visible = (night || (calls && eve > 0.3)) && glow > 0.02;
      beamM.opacity = (calls ? ease(rise) * eve : glow) * 0.5;
      if (beams.visible || calls) beams.rotation.y += dt * (calls ? 0.85 : 0.6);
      // the lamp and its light
      if (!up && (night || calls)) phi = -beams.rotation.y;
      const drop = y + LAMP - WATER_Y,
        slope = Math.atan2(drop, far),
        L = Math.hypot(drop, far);
      lamp.rotation.y = -phi;
      tip.rotation.z = up ? -slope : 0;
      cone.visible = pool.visible = lit > 0.02;
      if (cone.visible) {
        const w = 1.1 + far * 0.055;
        cone.scale.set(L, w * 0.8, w);
        coneM.opacity = lit * (mode === 'found' ? Math.max(0.12, 0.6 - t * 0.3) : 0.6);
        pool.position.set(wx + Math.cos(phi) * far, WATER_Y + 0.12, wz + Math.sin(phi) * far);
        pool.rotation.z = -phi;
        pool.scale.set(w * 2.3, w * 1.5, 1);
        poolM.opacity = lit * (mode === 'found' ? 0.4 : 0.62);
      }
    }
  };
}
