// The lighthouse on the beach (Oscar, 2026-12-22, the lost star): her mama's little light lands in it, and from then on its
// lamp room glows, by day too, until they have been up. "its fine if the lighthouse is just something we enter at the bottom and
// come out at the top without showing inside": they go in at the door, the camera stays outside and goes up round the
// tower in one slow turn, past the windows, lit one by one as they climb; evening falls. The gallery's floor has a hole
// with a ladder in it, the way up and down up there, warm light coming out: they climb out, her baby in one leap. The big lamp is hers to turn:
// it looks where her finger points, out over the sea. Where its light falls on the lost star, that comes up out of the waves
// and shines: nothing gave it away before. Her sister is up there with them from the start that first time (she comes out
// of the hole after them); the two wonder how to get there, and think of a boat (Oscar, 2026-12-23). The boat itself is not shown: they find it on the beach.
// Down again: once the star has been seen, a tap on nearly anything (not on the lamp, the star or the baby) and they walk
// back down the ladder. A finger that drags turns the lamp. Before that, a tap on the ladder takes them down.
// She can go up as often as she likes and play with the lamp.
import { babyPose } from './figures.js';
import { THREE, paper, card, whiteEdge, WATER_Y } from './kit.js';
import { glowTex, beamTex } from './beach.js';
import { bubbleOverTwo } from './bubble.js';
import { TO_THE_STAR } from './loststar.js';
import { come as sisterCome, home as sisterHome, mine as sisterMine } from './sister.js';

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
  PH = 1.62,
  // which way they look out up there: south-east over the open sea, to where the candy island sleeps (0 is east, plus to
  // the south). The star lies a little left of the middle of that picture (set-strand.js)
  BASE = 0.7,
  // the furthest the lamp's light reaches over the water
  REACH = 80,
  // how much later the beats after the look at the star come
  LATE = 0.4,
  // how long the light must rest on the star before it is all the way up, and how long it takes to sink back
  UP = 3.4,
  SINK = 5,
  // the hole in the gallery's floor, where the ladder comes up: to the right of the lamp and a little to our side of it;
  // and half its width
  HOLE = [1.26, -0.5],
  HR = 0.4;
const ease = k => {
  k = Math.max(0, Math.min(1, k));
  return k * k * (3 - 2 * k);
};
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

export function lighthouse(S, x, y, z) {
  const { girl, uni, sfx } = S,
    out = [Math.cos(BASE), Math.sin(BASE)],
    /** a place up there: so far to the right and so far ahead, looking out to sea (in the lighthouse's own measure) */
    spot = (right, ahead) => [out[0] * ahead - out[1] * right, out[1] * ahead + out[0] * right],
    P = (right, ahead) => {
      const [a, b] = spot(right, ahead);
      return [wx + a, wz + b];
    },
    g = new THREE.Group(),
    [wx, wz] = S.at([x, z]);
  g.position.set(x, y, z);
  S.root.add(g);
  // (she flies over it, not through it: peaks.js)
  S.peak([x, z, 1.9], 8.1);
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

  /* ---------------- the windows, going up round the tower as the stair does (and the camera, in the film) ---------------- */
  const lean = Math.atan2(R0 - R1, H),
    wins = [
      [0, 0.2, 2.4],
      [-Math.PI / 4, 0, 2.95],
      [0, -0.2, 3.5],
      [-Math.PI / 4, 0, 4.05],
      [-Math.PI / 2, 0, 4.45]
    ].map(([side, px, h]) => {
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
        const turn = new THREE.Group();
        turn.rotation.y = side;
        o.position.set(px, h, wide(h) * APO + 0.015);
        o.rotation.x = -lean;
        turn.add(o);
        g.add(turn);
      }
      return { m, on: 0, lit: 0 };
    });

  /* ---------------- the hole in the gallery's floor, and the ladder that sticks up out of it ---------------- */
  const hatch = new THREE.Group();
  {
    const [a, b] = spot(...HOLE);
    hatch.position.set(a, DECK + 0.015, b);
    hatch.rotation.y = Math.atan2(-out[0], -out[1]);
    g.add(hatch);
  }
  const part = (geo, px, py, pz, col) => {
    const m = fold(geo, col);
    m.position.set(px, py, pz);
    hatch.add(m);
    return m;
  };
  part(new THREE.CylinderGeometry(HR + 0.08, HR + 0.08, 0.04, N, 1, false, FACE), 0, 0.01, 0, '#8d6a48');
  part(new THREE.CylinderGeometry(HR, HR, 0.02, N, 1, false, FACE), 0, 0.035, 0, '#3b3240');
  // (the rungs one sees going down into the dark)
  for (const [i, pz] of [-0.17, 0.05].entries())
    part(new THREE.BoxGeometry(0.4, 0.015, 0.06), 0, 0.052, pz, i ? '#7d6046' : '#a98259');
  // (the ladder's head, at the far side of the hole: whoever climbs is before it)
  for (const q of [-1, 1]) part(new THREE.BoxGeometry(0.07, 0.62, 0.07), q * 0.22, 0.31, -0.28, '#b98d62');
  for (const py of [0.2, 0.47]) part(new THREE.BoxGeometry(0.44, 0.055, 0.055), 0, py, -0.28, '#b98d62');
  const hutLight = (() => {
    const m = soft(glowTex(), '#ffd08a'),
      q = live(new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), m));
    // (warm light coming up out of it)
    q.rotation.x = -Math.PI / 2;
    q.position.set(0, 0.065, 0);
    hatch.add(q);
    return m;
  })();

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
  S.solid({ x, z: z + zf + PORCH * 0.4, r: PW + 0.06, of: ['girl', 'unicorn', 'zus'] });

  /* ---------------- going up ---------------- */
  const cloud = bubbleOverTwo(S, 'vuurtoren-hoe', TO_THE_STAR, 0, 1.3),
    ME = { name: 'vuurtoren' },
    sis = () => (sisterMine(S, ME) ? S.zus() : null);
  const DOOR = [wx, wz + front + 0.75],
    INSIDE = [wx, wz + zf + 0.3],
    Y = y + DECK + 0.02;
  const base = BASE;
  let mode = null,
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
    lit = 0,
    turnLamp = 0,
    freshly = false,
    glow = 0,
    forced = false,
    breath = 0,
    rise = 0,
    lastStep = 0,
    // the light out of the hole flickers up, to show the way down; and the finger on the screen, once the lamp is free play
    knock = 0,
    finger = null,
    down2 = false,
    sisterUp = false;
  const star = () => S.shared.seaStar,
    withUni = () => !!uni && !uni.away;
  const film = {
    name: 'lighthouse',
    cinema: true,
    look: [wx, wz + front],
    rate: 1.2,
    shot: {},
    // (once she has the lamp: where her finger is on the water)
    steer: false,
    herself: 0,
    at: () => [1e6, 1e6],
    aim(cx, cy) {
      const [ex, ez, ey] = S.camAt();
      // (a finger on the sky: the water right under it, at the horizon)
      let p = S.groundAt(cx, cy);
      for (let i = 1; !p && i < 40; i++) p = S.groundAt(cx, cy + i * 12);
      if (!p) return null;
      // (the ground plane lies at her feet, up here: on along the same line of sight, down to the water)
      const k = (ey - WATER_Y) / Math.max(0.05, ey - girl.y);
      return { x: ex + (p[0] - ex) * k, z: ez + (p[1] - ez) * k };
    },
    touch(d, cx, cy) {
      if (mode !== 'lamp') return true;
      if (atHole(cx, cy)) {
        leave();
        return true;
      }
      // (looking for the star, the finger is the lamp's)
      if (freshly) return false;
      finger = { cx, cy, x0: cx, y0: cy, since: t, turns: false };
      const lift = () => {
        const q = finger;
        finger = null;
        if (q && !q.turns && mode === 'lamp') tapped(q.x0, q.y0);
      };
      return {
        move(ax, ay) {
          if (!finger) return;
          finger.cx = ax;
          finger.cy = ay;
          if (Math.hypot(ax - finger.x0, ay - finger.y0) > 12) finger.turns = true;
        },
        end: lift,
        cancel: () => {
          finger = null;
        }
      };
    },
    step(dt, inp) {
      play(dt, inp || {});
    }
  };
  /* the camera: one slow glide at a time, from where it is to the next picture, setting off and arriving softly. A picture:
     where it looks (x, z, and h, the height), how wide, how steeply down, and from which side */
  let cam = null,
    from = null,
    to = null,
    gt = 0,
    gT = 1,
    since = 0;
  const FOOT = { x: wx, z: wz + front, h: y + 2.4, span: 17, rise: 0.21, yaw: 0, dof: 0.35, haze: 0 },
    OUT = Math.atan2(-out[0], -out[1]),
    pic = (right, ahead, h, span, rise, dof = 0) => {
      const [a, b] = P(right, ahead);
      return { x: a, z: b, h, span, rise, yaw: OUT, dof, haze: 1 };
    },
    // out over the sea past the lamp: the tower to the right, the open water to the left
    VIEW = pic(-4, 4, Y + 0.7, 15.5, 0.17),
    // the two of them before the lamp, thinking, room for their cloud
    THINK = pic(-1.4, 0, Y + 1.4, 10, 0.1),
    // the star is found: the three of them in one picture, the baby beside itself and the star small behind it
    JOY = pic(-2.6, 0, Y + 1.1, 10.5, 0.13);
  const glide = (next, secs) => {
      from = { ...cam };
      to = next;
      gt = 0;
      gT = secs;
    },
    put = next => {
      cam = { ...next };
      to = null;
      since = 0;
    },
    stepCam = dt => {
      since += dt;
      if (to) {
        gt += dt;
        const k = Math.min(1, gt / gT),
          e = k * k * k * (k * (k * 6 - 15) + 10);
        for (const n in cam) cam[n] = from[n] + (to[n] - from[n]) * e;
        if (k >= 1) to = null;
      }
      film.look = [cam.x, cam.z];
      film.shot = {
        span: cam.span,
        tall: cam.span * 0.75,
        rise: cam.rise,
        riseTall: cam.rise + 0.06,
        fy: 0,
        ly: cam.h - 0.5,
        yaw: cam.yaw,
        dof: cam.dof,
        // (clear air: the star lies far out)
        haze: cam.haze,
        range: 5 + (1 - cam.dof / 0.35) * 25,
        fx: 1,
        fz: 1,
        lag: 1,
        min: 3
      };
      // (from the beach's own picture into this one softly, and then right on it)
      film.rate = Math.min(6, 0.9 + since * 0.9);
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
  /** where they stand up there: she at the handle, wherever the lamp looks; her baby at the rail on her left */
  const handle = () => {
      const a = phi + Math.PI + 0.32;
      return [wx + Math.cos(a) * 1.32, wz + Math.sin(a) * 1.32];
    },
    // (as she stands there side on she fits between the lamp room's posts and the rail, nose, tail and kicking hooves; NEAR:
    // beside the girl, at the rail's near corner)
    RAILSPOT = P(-1.18, -0.08),
    NEAR = P(-1.08, -0.8),
    TOP = P(...HOLE),
    BESIDE = P(0.66, -1.24);
  /* her baby is the first to know whose star that is. joy: the drawing it holds (figures.js, BABY_POSES), or null: as ever */
  let joy = null,
    joyAct = null;
  const joyful = () => {
      if (joyAct) return;
      const act = uni.act;
      joyAct = act || (() => {});
      uni.act = (...a) => {
        // (over, or something came in between: as it was)
        if (S.playing() !== film) {
          uni.act = act;
          joyAct = joy = null;
          return act?.(...a);
        }
        return joy && !uni.walking && !S.gear.grown ? uni.setFrame(babyPose(joy), 'side') : joyAct(...a);
      };
    },
    // a leap in this drawing, looking left (-1, the star) or right
    leap = (pose, v, face = -1) => {
      joy = pose;
      uni.hopV = v;
      uni.face = face;
      uni.view = 'side';
      sfx.hop();
    },
    // in two bounds along the rail, coming towards us (to the girl) or going away again: seen from the front or from behind she
    // is slim enough for the gap between the posts and the rail
    bound = ([ax, az], [bx, bz], k, view) => {
      k = Math.max(0, Math.min(1, k));
      uni.x = ax + (bx - ax) * k;
      uni.z = az + (bz - az) * k;
      uni.view = view;
    },
    // the moment the star is up: it rears, kicks out behind, runs to her (look! look!), and back to the rail, where it can
    // hardly stay on the floor; then it stands and gazes, till they get their idea
    rejoice = (dt, hit) => {
      if (hit(0.1)) {
        joyful();
        leap('start', 2.6);
        sfx.neigh();
      }
      if (hit(0.65)) leap('kick', 3);
      if (hit(1.2)) leap('start', 2.8);
      if (hit(1.7)) joy = null;
      for (const m of [1.75, 2.1, 3.55, 3.9])
        if (hit(m)) {
          uni.hopV = 1.9;
          sfx.hop();
        }
      if (t > 1.7 && t < 2.45) bound(RAILSPOT, NEAR, (t - 1.75) / 0.65, 'front');
      if (t >= 2.45 && t < 3.5) {
        [uni.x, uni.z] = NEAR;
        uni.view = 'side';
        uni.face = 1;
        joy = Math.floor(t / 0.16) % 2 ? 'rub1' : 'lean1';
      }
      if (hit(3)) girl.hopV = 2.2;
      if (hit(3.5)) joy = null;
      if (t >= 3.5 && t < 4.5) bound(NEAR, RAILSPOT, (t - 3.55) / 0.65, 'back');
      if (hit(4.5)) {
        uni.strolling = false;
        [uni.x, uni.z] = RAILSPOT;
        leap('start', 3);
        sfx.neigh();
      }
      if (hit(5)) leap('kick', 2.8);
      if (hit(5.5)) leap('start', 2.6);
      if (hit(6)) leap('start', 1.8);
      if (hit(6.6)) joy = 'peer';
      // to her sister: there, there it is!
      if (hit(10.9)) leap('start', 2.6, 1);
      if (hit(11.4)) leap('start', 2.6);
      if (hit(11.9)) joy = 'peer';
      // a boat! Off they go
      if (hit(19.4 + LATE)) {
        leap('start', 2.8, 1);
        sfx.neigh();
      }
      if (hit(19.9 + LATE)) leap('kick', 2.8, 1);
      if (hit(20.4 + LATE)) leap('start', 2.4);
      if (hit(20.9 + LATE)) joy = null;
      if (joy) uni.view = 'side';
      else if (t < 1.7 || t > 2.45) uni.view = 'back';
    };
  const up = f => {
    f.floatY = f.y = Y;
    f.lift = 0;
    f.poseName = null;
  };
  /* on the ladder: `f.rung` is how far out of the hole it is, 0 (gone) to 1. What is still under the floor is cut off, as a
     swimmer is at the water */
  const CUT = [new THREE.Plane(new THREE.Vector3(0, 1, 0), -Y)],
    cut = (f, on) => {
      const c = on ? CUT : null;
      if (f.mat.clippingPlanes !== c) f.mat.clippingPlanes = f.mesh.customDepthMaterial.clippingPlanes = c;
    },
    onLadder = (f, k) => {
      f.rung = Math.max(0, Math.min(1, k));
      const baby = f === uni,
        // (the girls go up rung by rung, her baby in one leap)
        n = f.rung * 4,
        h = baby ? ease(f.rung) : (Math.floor(n) + ease(n - Math.floor(n))) / 4;
      f.floatY = f.y = Y - (1 - h) * (f.H + 0.15) + (baby ? Math.sin(f.rung * Math.PI) * 0.45 : 0);
      [f.x, f.z] = TOP;
      f.view = 'back';
      f.walking = false;
      f.poseName = baby || f.rung >= 1 ? null : 'hold';
      cut(f, f.rung < 1);
    },
    /** one step up (dir 1) or down (-1) the ladder; true once it is there */
    climbBy = (f, dir, dt) => {
      const was = f.rung,
        k = Math.max(0, Math.min(1, was + (dir * dt) / (f === uni ? 0.65 : 1.1)));
      onLadder(f, k);
      if (f === uni) {
        if (was === (dir > 0 ? 0 : 1)) sfx.hop();
      } else if (Math.floor(was * 4) !== Math.floor(k * 4)) sfx.note(200 + Math.floor(k * 4) * 25);
      return k === (dir > 0 ? 1 : 0);
    };
  const start = () => {
    if (S.playing() || mode) return;
    const s = star();
    freshly = !!s && s.here() && S.gear.star === 'sent';
    climbs++;
    film.cinema = true;
    film.steer = false;
    aim = finger = null;
    // (with her sister up there too the lamp swings less far round, so that she does not stand at the handle in her)
    phi = base - (freshly && S.zus() ? 0.35 : 0.6);
    far = 18;
    turned = held = idle = found = knock = 0;
    down2 = sisterUp = false;
    set('in');
    if (withUni()) uni.busy = true;
    put(FOOT);
    S.play(film);
    stepCam(0);
    sfx.click();
  };
  /** the finger is on the ladder's head or the hole */
  const atHole = (cx, cy) => onIt(cx, cy, TOP[0], Y + 0.25, TOP[1], 0.45),
    onIt = (cx, cy, px, py, pz, r) => {
      const [a, b] = S.onScreen(px, py, pz),
        [, c] = S.onScreen(px, py + r, pz);
      return Math.hypot(cx - a, cy - b) < Math.max(16, Math.abs(b - c));
    };
  /** a tap up there, the star seen: the star, the baby and the lamp answer; anything else, and down they go */
  const tapped = (cx, cy) => {
    const s = star();
    if (s && s.here() && onIt(cx, cy, s.x, WATER_Y + 0.4, s.z, 1)) {
      aim = [s.x, s.z];
      s.twinkle();
    } else if (withUni() && onIt(cx, cy, uni.x, uni.y + uni.H * 0.5, uni.z, uni.H * 0.45)) {
      uni.hopV = 2.4;
      sfx.neigh();
    } else if (onIt(cx, cy, wx, y + LAMP, wz, 0.5)) {
      // (a push: round it swings to the other side)
      const a = base + (phi > base ? -0.4 : 0.45);
      aim = [wx + Math.cos(a) * far, wz + Math.sin(a) * far];
    } else leave();
  };
  /** back down the ladder, her sister, she and the baby, one after the other */
  const leave = () => {
    set('leave');
    film.steer = false;
    film.cinema = true;
    finger = null;
    down2 = false;
    sfx.click();
    for (const f of [girl, uni, sis()])
      if (f) {
        f.poseName = null;
        f.goesIn = false;
      }
  };
  const below = () => {
    sfx.hop();
    S.dip(() => {
      S.shared.boat?.hide(false);
      set('out');
      open = wantOpen = 0;
      lit = 0;
      sisterUp = !!sis();
      both(f => {
        cut(f, false);
        f.floatY = undefined;
        f.lift = 0;
        f.poseName = null;
        [f.x, f.z] = INSIDE;
        f.view = 'front';
        f.g.visible = false;
      });
      const q = sis();
      if (q) {
        // (behind the shut door, a little further in than the girl)
        cut(q, false);
        q.floatY = undefined;
        [q.x, q.z] = [INSIDE[0], INSIDE[1] - 0.16];
        q.y = S.heightAt(...INSIDE) ?? y;
        q.view = 'front';
        q.walking = false;
      }
      for (const w of wins) w.on = 0;
      S.morning();
      put(FOOT);
      stepCam(0);
      S.cut('down from the lighthouse');
    }, 0.6);
  };

  const play = (dt, inp) => {
    // (up there we look from the north-west: a card that turns only most of the way after the camera stood askew, its nose
    // through the rail)
    if (uni) uni.turns = mode === 'in' || mode === 'climb' || mode === 'out' ? undefined : 1;
    const was = t;
    t += dt;
    stepCam(dt);
    const hit = m => was < m && t >= m,
      s = star();
    if (mode === 'in') {
      // in at the door, she first, her baby behind her
      if (hit(0.15)) {
        wantOpen = 1;
        sfx.hinge();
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
      // the camera outside, up round the tower in one slow turn, till it looks out over the sea past the lamp; behind the
      // windows they climb, each lights up as they pass, and evening falls
      if (hit(0.02)) {
        glide(VIEW, 8.8);
        S.night();
      }
      if (Math.floor(t / 0.3) !== Math.floor(was / 0.3) && t < 5)
        sfx.step ? sfx.step() : sfx.note(180 + (lastStep++ % 2) * 25);
      wins.forEach((w, i) => {
        if (hit(0.6 + i * 0.95)) {
          w.on = 1;
          sfx.note(392 * 2 ** ([0, 4, 7, 12, 16][i] / 12));
        }
      });
      if (hit(1.5)) S.shared.boat?.hide(true);
      // at the top: they wait on the ladder, still under the floor
      if (hit(4.6)) {
        both(f => {
          up(f);
          onLadder(f, 0);
          f.outside = false;
        });
      }
      if (t > 5.8) {
        set('round');
        turnLamp = 1;
      }
      return;
    }
    if (mode === 'round') {
      // out of the hole, and round to where they look out to sea
      if (freshly && s) {
        s.peek(0);
        s.shine(0.2);
      }
      if (hit(0.05)) both(f => (f.g.visible = true));
      // (the first time her sister is up there too, and comes up the ladder after the girl)
      if (freshly && hit(0.02)) {
        const q = sisterCome(S, ME, TOP);
        if (q) {
          up(q);
          onLadder(q, 0);
          q.outside = false;
        }
      }
      let there = !withUni() || walkOut(uni, RAILSPOT, 1.7, dt, t > 0.4);
      const at = withUni() ? 1.4 : 0.4;
      there = walkOut(girl, handle(), 1.5, dt, t > at) && there;
      const z = sis();
      if (z) there = walkOut(z, BESIDE, 1.5, dt, girl.outside && Math.hypot(girl.x - TOP[0], girl.z - TOP[1]) > 0.55) && there;
      if ((there && t > 3) || t > 9) {
        set('lamp');
        film.cinema = false;
        film.steer = freshly;
        for (const f of [girl, uni, z])
          if (f) {
            if (f.rung < 1) onLadder(f, 1);
            up(f);
            f.view = 'back';
            f.walking = false;
          }
        if (withUni()) uni.strolling = false;
      }
      return;
    }
    if (mode === 'lamp') {
      // the lamp looks where her finger is. It is heavy: it comes along a little behind, and rolls on when she lets go
      let to = freshly ? inp.destination : null;
      if (finger) {
        if (t - finger.since > 0.3) finger.turns = true;
        const q = finger.turns && film.aim(finger.cx, finger.cy);
        if (q) to = [q.x, q.z];
      }
      // (✕, or the space bar: down again)
      if (inp.act && t > 0.3) {
        leave();
        return;
      }
      if (inp.move && !to)
        to = [wx + Math.cos(phi) * far + inp.move[0] * 6, wz + Math.sin(phi) * far + inp.move[1] * 6];
      if (to) aim = to;
      idle = to ? 0 : idle + dt;
      const p0 = phi;
      if (aim) {
        const a = Math.atan2(aim[1] - wz, aim[0] - wx),
          d = Math.max(sis() ? -0.35 : -0.65, Math.min(0.45, wrap(a - base)));
        const turn = (base + d - phi) * Math.min(1, dt * 3.2);
        phi += Math.max(-1.5 * dt, Math.min(1.5 * dt, turn));
        far += (Math.max(9, Math.min(REACH, Math.hypot(aim[0] - wx, aim[1] - wz))) - far) * Math.min(1, dt * 3.2);
      }
      const v = Math.abs(phi - p0) / Math.max(dt, 0.001);
      turned += Math.abs(phi - p0);
      if (Math.floor(turned / 0.16) !== Math.floor((turned - Math.abs(phi - p0)) / 0.16)) sfx.ratchet();
      const [hx, hz] = handle();
      girl.x = hx;
      girl.z = hz;
      girl.floatY = girl.y = Y;
      if (withUni()) uni.floatY = uni.y = Y;
      const z = sis();
      if (z) {
        z.floatY = z.y = Y;
        z.view = 'back';
      }
      girl.view = 'back';
      girl.poseName = 'hold';
      girl.walking = v > 0.12;
      if (s && s.here()) {
        // how near the light is to it. Passing by, the star catches it for a moment; resting on it, the star slowly comes up,
        // and sinks back when the light goes on
        const off = Math.abs(wrap(Math.atan2(s.z - wz, s.x - wx) - phi)),
          near = Math.abs(far - Math.hypot(s.x - wx, s.z - wz)) < 20,
          on = near && off < 0.075,
          k0 = held;
        if (!freshly) s.shine(0.5);
        else {
          held = on ? Math.min(1, held + dt / UP) : Math.max(0, held - dt / SINK);
          // (a long while without finding it: its own faint light breathes, slowly a little stronger)
          const hint = Math.min(1, Math.max(0, (t - 15) / 30)) * (0.5 - 0.5 * Math.cos((t - 15) * 1.1));
          s.peek(held, hint);
          s.shine(0.2 + hint * 0.25 + Math.max(near ? 0.35 * Math.max(0, 1 - off / 0.16) : 0, held * 0.35));
          for (const [i, m] of [0.25, 0.5, 0.75].entries()) if (k0 < m && held >= m) sfx.note(523.25 * 2 ** ([0, 4, 7][i] / 12));
          if (held >= 1) {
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
          }
        }
      }
      if (mode === 'lamp') {
        // light comes up out of the hole; a while nothing done, and it creaks and flickers up once
        knock = Math.max(0, knock - dt * 0.8);
        if (!freshly && idle >= 7 && idle - dt < 7) {
          knock = 1;
          sfx.hinge();
        }
        if (!freshly && idle > 25) leave();
      }
      return;
    }
    if (mode === 'found') {
      // the beam holds it: there it bobs, small and far, and shines. We come a little nearer to the three of them, the star
      // stays in the picture; joy first, then a calm moment
      const a = Math.atan2(s.z - wz, s.x - wx);
      phi += wrap(a - phi) * Math.min(1, dt * 4);
      far += (Math.hypot(s.x - wx, s.z - wz) - far) * Math.min(1, dt * 4);
      s.shine(0.6);
      // (nudged by her baby, she turns to it)
      const nudged = withUni() && t > 2.4 && t < 3.6;
      girl.view = nudged ? 'side' : 'back';
      if (nudged) girl.face = -1;
      girl.floatY = girl.y = Y;
      if (withUni()) {
        uni.floatY = uni.y = Y;
        rejoice(dt, hit);
      }
      if (hit(0.02)) glide(JOY, 2.6);
      if (hit(6.8)) glide(THINK, 4.6);
      // her sister has been up all along: she sees it too, and hops
      const z = sis();
      if (z) {
        z.floatY = z.y = Y;
        z.view = 'back';
        if (hit(0.6) || hit(3.3)) z.hopV = 2.2;
      }
      // how do they get there? They think, and think ... a boat!
      if (hit(12.6 + LATE)) {
        for (const f of [girl, z]) if (f) f.view = 'front';
        cloud.show(9.6, girl, z || girl);
      }
      if (t > 12.6 + LATE) {
        const idea = t > 12.6 + LATE + 10 * TO_THE_STAR.beat;
        for (const f of [girl, z])
          if (f) {
            f.view = 'front';
            f.poseName = idea ? null : 'think';
            if (hit(12.6 + LATE + 14 * TO_THE_STAR.beat)) f.hopV = 2.2;
          }
        if (hit(12.6 + LATE + 14 * TO_THE_STAR.beat)) sfx.chime();
      }
      if (hit(22.2 + LATE)) glide(VIEW, 3.6);
      if (t > 22.6 + LATE) {
        for (const f of [girl, z]) if (f) f.poseName = null;
        set('lamp');
        idle = 0;
        film.cinema = false;
        aim = null;
      }
      return;
    }
    if (mode === 'leave') {
      // (who stands nearest the ladder goes first, and the next once the hole is free)
      const z = sis(),
        free = f => f.goesIn && f.rung < 0.3;
      if (z) walkIn(z, 2.1, dt);
      if (!z || free(z)) walkIn(girl, 1.7, dt);
      else girl.floatY = girl.y = Y;
      if (withUni()) {
        if (free(girl)) walkIn(uni, 1.8, dt);
        else uni.floatY = uni.y = Y;
      }
      const gone = [girl, z, withUni() ? uni : null].every(f => !f || (f.goesIn && f.rung === 0));
      if (!down2 && ((gone && t > 1) || t > 9)) {
        down2 = true;
        for (const f of [girl, uni, z]) if (f) f.goesIn = false;
        below();
      }
      return;
    }
    if (mode === 'out') {
      if (hit(0.5)) {
        wantOpen = 1;
        sfx.hinge();
      }
      if (hit(0.95)) girl.g.visible = true;
      if (t > 0.95) go(girl, wx - 0.45, DOOR[1] + 0.2, 1.5, dt);
      if (withUni()) {
        if (hit(1.7)) uni.g.visible = true;
        if (t > 1.7) go(uni, uni.z < DOOR[1] - 0.2 ? wx : wx + 0.75, DOOR[1] + 0.1, 1.6, dt);
      }
      // (her sister runs on home)
      const z = sis();
      if (z && t > 2.7 && go(z, wx, DOOR[1] + 0.1, 2, dt)) sisterHome(S, ME, -1);
      if (t > (sisterUp ? 4.2 : 3.1)) {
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
  // the way round the gallery: never through the lamp in the middle, always on the side the camera sees
  const arc = (f, [tx, tz]) => {
    const a = Math.atan2(f.z - wz, f.x - wx),
      b = Math.atan2(tz - wz, tx - wx),
      // (measured from straight behind the lamp, so the short way never runs round its far side)
      mid = base + Math.PI,
      d = wrap(b - mid) - wrap(a - mid);
    if (Math.abs(d) < 0.3) return [tx, tz];
    const n = a + Math.sign(d) * 0.3;
    return [wx + Math.cos(n) * 1.42, wz + Math.sin(n) * 1.42];
  };
  /** up out of the hole and to a place on the gallery; true once there */
  const walkOut = (f, to, v, dt, may) => {
    if (!f.outside) {
      if (may && climbBy(f, 1, dt)) {
        f.outside = true;
        up(f);
      }
      return false;
    }
    f.floatY = f.y = Y;
    return go(f, ...arc(f, to), v, dt) && Math.hypot(f.x - to[0], f.z - to[1]) < 0.1;
  };
  /** to the hole and down the ladder; f.goesIn once it is on it */
  const walkIn = (f, v, dt) => {
    if (f.goesIn) {
      if (f.rung > 0) climbBy(f, -1, dt);
      return;
    }
    f.floatY = f.y = Y;
    if (go(f, ...arc(f, TOP), v, dt) && Math.hypot(f.x - TOP[0], f.z - TOP[1]) < 0.1) {
      f.goesIn = true;
      f.rung = 1;
    }
  };
  S.tap(
    g,
    () => {
      if (mode || S.playing()) return;
      S.walkThen(...DOOR, start, 0.5);
    },
    'vuurtoren'
  );
  S.shared.light = {
    at: [wx, y + LAMP, wz],
    /** the film on the mountain (mountain.js): the little light has landed; the lamp room begins to glow, slowly */
    call(on) {
      forced = on;
      if (on) {
        rise = 0;
        // (the lamp looks at who looks: from the mountain here, from the beach afterwards)
        const [ex, ez] = S.camAt();
        phi = Math.atan2(ez - wz, ex - wx);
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
      // (for a test: is the star still to be found, what the cloud shows, the doors up there, who is up)
      fresh: freshly,
      cloud: cloud.on() ? cloud.frame() : null,
      doorsAt: [TOP[0], Y + 0.25, TOP[1]],
      sister: !!sis(),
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
      // it calls them, by day too, till they have been up: the whole lamp room glows, warm and still. No beams and nothing that
      // turns: they come and go behind the roof's posts, and a light up there is enough to say where to go
      const calls = forced || (S.gear.star === 'sent' && S.quest.stage === 'baby' && !mode);
      rise = calls ? Math.min(1, rise + dt / 2.6) : 0;
      // (it breathes, hardly)
      if (calls) breath += dt;
      const call = ease(rise) * (0.94 + 0.06 * Math.sin(breath * 1.1));
      const up = mode === 'round' || mode === 'lamp' || mode === 'found' || mode === 'leave',
        // (dark while her mama's stars come out, until the little light lands in it: mountain.js)
        waits = S.quest.stage === 'baby' && !S.gear.star,
        night = eve > 0.5 && !calls && !mode && !waits;
      if (!up) turnLamp = 0;
      lit += ((up ? turnLamp : 0) - lit) * Math.min(1, dt * 3);
      const want = calls ? call : Math.max(lit, night ? 1 : 0);
      glow += (want - glow) * Math.min(1, dt * 4);
      glassM.emissiveIntensity = glow * 2.2;
      // (warm light out of the hole while they are up)
      hutLight.opacity = up || mode === 'climb' ? eve * (0.28 + knock * 0.5 * Math.abs(Math.sin(knock * Math.PI * 3))) : 0;
      halo.material.opacity = glow * (up ? 0.22 : 0.55) * (0.35 + 0.65 * eve);
      flash.material.opacity = calls ? call * (0.62 - 0.12 * eve) : 0;
      flash.scale.setScalar(2.2 + 1.8 * ease(rise));
      light.intensity = glow * (up ? 2.2 : 3.4) * (0.4 + 0.6 * eve);
      // (while they are up there its warm light also falls on them from our side: seen against the lamp they were all dark)
      if (up) {
        const [a, b] = spot(0.4, -2.7);
        light.position.set(x + a, Y + 1.5, z + b);
      } else light.position.set(x, y + LAMP + 0.1, z);
      beams.visible = night && glow > 0.02;
      beamM.opacity = glow * 0.5;
      if (beams.visible) beams.rotation.y += dt * 0.6;
      // the lamp and its light
      if (!up && night) phi = -beams.rotation.y;
      else if (calls && !forced) phi = Math.PI / 2;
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
