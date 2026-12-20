// The owl's feather: hide and seek by night (Oscar, 2026-12-03, about the walk she led from branch to branch: "weird as
// fuck. it should be like hide and seek. we interact with the owl and it flies off outside of the screen (but not too far)
// and then it hides somewhere s.t. we can only see part of its body. then we click it and it flies off again. should be
// like 4 times maybe ... and eventually it goes to its nest with the baby owls. and then we get the feather. but the
// location of the nest right now is also kinda weird so out in the open near the harp. it needs to be a more secret-like
// spot"). Made harder the same day ("a little bit too easy. the baby owls are already visible before starting the game.
// they should only become visible after the owl is on its final position ... and only after clicking on the owl there do
// the baby owls reveal themselves. and then we get the feather").
//   by day     she sleeps on the cave's ledge; a tap while her feather is wanted and she thinks of the night (the moon),
//              and the sun/moon button wiggles
//   at night   the girl has a lantern. The owl is awake on her ledge and calls. A tap on her: found! she pops up with her
//              wings out and hoots, the girl hoots back, and off she flies, out of the picture, a trail of pale stars
//              behind her the way she went. She hides behind something in the wood (a mossy stone, a pine, a fallen log,
//              a fern) all the way down: nothing of her shows. Every few seconds (sooner when the girl is near) she peeks
//              out for a moment, ear tufts and eyes over the top or half of her round the pine's trunk, blinks, and ducks
//              again; every other peek a soft hoot. A tap on her, or on what she hides behind: found, and off again
//   the nest   then she flies home: an old hollow tree in a nook of pines behind the cave, its hole dark and empty, and
//              sits on the branch beside it, hooting now and then. A tap on her there: one by one the owlets come up out
//              of the hole and peep, everyone hops, and her feather rocks down. After that the owlets stay
//   a hint     (mine) when she has not been found for 25 s, a few pale stars drift from the girl the way she went
// owlToy: the owl (critters.js owl); o.hides: [[x, z, kind], ...] in the set's measure (kind: stone, pine, log, fern);
// o.nest: [x, z]; o.sights: [[x, z, kind], ...] what the lantern finds on the way (fireflies, glowing toadstools, a fox's eyes)
import { THREE, paper, card, facet } from './kit.js';
import { seatOn } from './props.js';
import { standCard } from './cardfield.js';
import { E, S as SM, U, piece, ink, line } from './cut.js';
import { bubbleOver, THOUGHTS } from './bubble.js';

const lumps = (g, col, list, lift = 1, flat = 0.8) =>
  piece(g, col, U(...list.map(([x, y, r]) => E(x, y, r, r * flat))), lift);

/** a mossy stone, as tall as the owl's body: her ear tufts and eyes peep over it */
const STONE = {
  w: 200,
  h: 132,
  draw(g) {
    piece(
      g,
      '#a9a2b8',
      SM([
        [14, 124],
        [18, 70],
        [52, 26],
        [104, 12],
        [156, 30],
        [188, 76],
        [190, 124]
      ])
    );
    ink(
      g,
      '#bdb6c9',
      SM([
        [40, 70],
        [64, 36],
        [108, 24],
        [146, 40],
        [130, 62],
        [84, 66]
      ])
    );
    // (moss on its top, in lumps, and a little down one side)
    lumps(
      g,
      '#7f9e5a',
      [
        [70, 30, 18],
        [100, 20, 20],
        [132, 28, 18],
        [160, 46, 14]
      ],
      0.6,
      0.55
    );
    lumps(
      g,
      '#94b46a',
      [
        [92, 18, 11],
        [124, 22, 10]
      ],
      0.4,
      0.55
    );
    ink(g, 'rgba(60,50,70,.18)', E(110, 112, 70, 10));
  }
};
/** a fern clump, its fronds arching out: her head pokes up out of the middle */
const FERN = {
  w: 220,
  h: 150,
  draw(g) {
    const frond = (x0, y0, x1, y1, w, col) => {
      piece(
        g,
        col,
        SM([
          [x0, y0],
          [(x0 + x1) / 2 - w * 0.4, (y0 + y1) / 2 - w],
          [x1, y1],
          [(x0 + x1) / 2 + w * 0.4, (y0 + y1) / 2 + w * 0.3]
        ]),
        0.5
      );
      // (its leaflets: little notches printed on along the stalk)
      for (let k = 1; k < 7; k++) {
        const t = k / 7,
          x = x0 + (x1 - x0) * t,
          y = y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * w * 0.35;
        line(g, 'rgba(40,70,45,.45)', 2, [
          [x, y],
          [x + (x1 > x0 ? 6 : -6), y + 7]
        ]);
      }
    };
    frond(110, 144, 10, 70, 22, '#4f7a52');
    frond(110, 144, 210, 74, 22, '#4f7a52');
    frond(110, 144, 36, 28, 24, '#5f8a5c');
    frond(110, 144, 186, 30, 24, '#5f8a5c');
    frond(110, 144, 84, 10, 20, '#6f9a66');
    frond(110, 144, 140, 12, 20, '#6f9a66');
    frond(110, 144, 60, 96, 18, '#46704b');
    frond(110, 144, 162, 98, 18, '#46704b');
  }
};
/** the old hollow tree's crown: dark, round and lumpy, older than every pine round it */
const OLD_CROWN = {
  w: 320,
  h: 220,
  draw(g) {
    lumps(g, '#3f6447', [
      [60, 140, 46],
      [110, 104, 60],
      [180, 92, 66],
      [250, 118, 54],
      [278, 160, 34],
      [160, 160, 50],
      [96, 170, 36],
      [226, 172, 36]
    ]);
    lumps(g, '#4b7350', [
      [100, 120, 40],
      [170, 100, 46],
      [236, 126, 36],
      [150, 150, 36]
    ]);
    lumps(
      g,
      '#5b8558',
      [
        [140, 70, 30],
        [196, 66, 28],
        [96, 100, 20]
      ],
      0.8
    );
    ink(g, 'rgba(255,255,235,.10)', E(168, 60, 24, 7, -0.2));
  }
};

/** a card turned to the camera, in a group at (x, z) of the set; it wobbles when shaken */
function standing(S, D, x, z, height, name, onTap) {
  const [wx, wz] = S.at([x, z]),
    gy = S.heightAt(wx, wz) ?? 0,
    g = new THREE.Group();
  g.position.set(x, gy, z);
  g.userData.live = true;
  S.root.add(g);
  const turn = new THREE.Group();
  g.add(turn);
  turn.add(standCard(D, height));
  S.tap(g, onTap, name);
  let wob = 0;
  return {
    wx,
    wz,
    gy,
    shake(k = 1) {
      wob = Math.max(wob, k);
    },
    step(dt) {
      if (wob > 0) {
        wob = Math.max(0, wob - dt * 2.2);
        g.rotation.z = Math.sin(wob * 26) * 0.06 * wob;
      }
      const [cx, cz] = S.camAt();
      turn.rotation.y = Math.atan2(cx - wx, cz - wz) * 0.85;
    }
  };
}

/** what she hides behind. Each says how she sits behind it: `back` steps further from the camera, and two poses, hidden
 *  (`hs`, `hl`: steps to the camera's right, how high her feet are; under the ground nothing of her shows) and peeking
 *  (`side`, `lift`: her ear tufts and eyes over the top, or half of her round the side); `pop` how far she comes up when
 *  she is found. kind: stone, log, fern (props of the forest's own), or pine (`tree`: a pine of the wood, S.pine's own) */
function cover(S, kind, x, z, name, onTap, tree) {
  if (kind === 'pine') {
    // up in one of the wood's own pines, behind its card, peeking out round its side (the stump that stood below the cave
    // for her was "ugly and serves no purpose": Oscar, 2026-12-03)
    const H = 0.35 + ((tree.top - 0.35) / 0.55) * 0.9,
      W = (H * 220) / 380,
      [wx, wz] = S.at([tree.x, tree.z]);
    S.tap(
      tree.g,
      () => {
        tree.wob = 1;
        S.sfx.rustle();
        onTap();
      },
      name
    );
    return {
      wx,
      wz,
      gy: S.heightAt(wx, wz) ?? 0,
      back: 0.14,
      hs: 0,
      hl: H * 0.22,
      side: W * 0.42,
      lift: H * 0.22,
      pop: 0.1,
      shake(k = 1) {
        tree.wob = Math.max(tree.wob, k);
      },
      step() {}
    };
  }
  if (kind === 'stone') {
    S.solid({ x, z, r: 0.45 });
    return {
      ...standing(S, STONE, x, z, 0.62, name, onTap),
      back: 0.3,
      hs: 0,
      hl: -0.36,
      side: 0,
      lift: 0.02,
      pop: 0.16
    };
  }
  if (kind === 'fern')
    return {
      ...standing(S, FERN, x, z, 0.7, name, onTap),
      back: 0.2,
      hs: 0,
      hl: -0.42,
      side: 0,
      lift: -0.03,
      pop: 0.18
    };
  // The same log is a seat by day and a hiding place during the owl's game.
  const log = {
    w: 240,
    h: 76,
    draw(g) {
      piece(
        g,
        '#865335',
        SM([
          [21, 16],
          [91, 14],
          [211, 16],
          [226, 37],
          [213, 65],
          [95, 63],
          [19, 65],
          [10, 40]
        ])
      );
      for (const [a, b, y] of [
        [32, 119, 30],
        [88, 171, 45],
        [31, 74, 53],
        [144, 194, 26]
      ])
        line(g, '#b67b50', 4, [
          [a, y],
          [a + 18, y - 3],
          [b, y]
        ]);
      piece(g, '#efc68b', E(211, 40, 16, 25));
      ink(g, '#ba814e', E(211, 40, 11, 18));
      ink(g, '#efc68b', E(211, 40, 8, 13));
      ink(g, '#ba814e', E(211, 40, 4, 7));
      lumps(g, '#89a653', [
        [32, 17, 12],
        [48, 13, 10],
        [62, 17, 9],
        [175, 16, 10]
      ]);
    }
  };
  const cover = standing(S, log, x, z, 0.54, name, () => {
    if (!onTap()) bench.sitDown();
  });
  const bench = seatOn(S, null, x, cover.gy, z);
  return {
    ...cover,
    back: 0.34,
    hs: 0,
    hl: -0.4,
    side: 0,
    lift: 0,
    pop: 0.14,
    step(dt) {
      cover.step(dt);
      bench.step({ dt });
    }
  };
}

/** the old hollow tree her nest is in: a thick old trunk, its roots like a foot, a round hole facing the camera's side
 *  (the south) with a lip of bark the owlets peep over, a branch stub beside it for their mother, a dark round crown */
function hollowTree(S, x, z, onTap) {
  const [wx, wz] = S.at([x, z]),
    gy = S.heightAt(wx, wz) ?? 0,
    g = new THREE.Group();
  g.position.set(x, gy, z);
  g.userData.live = true;
  S.root.add(g);
  const bark = paper('#7d6853'),
    bark2 = paper('#6b5845'),
    H = 2.2,
    R0 = 0.62,
    R1 = 0.44;
  const trunk = new THREE.Mesh(facet(new THREE.CylinderGeometry(R1, R0, H, 8)), bark);
  trunk.position.y = H / 2;
  // (a flat face of it straight to the south, where the hole is)
  trunk.rotation.y = Math.PI / 8;
  trunk.castShadow = trunk.receiveShadow = true;
  g.add(trunk);
  const hump = facet(new THREE.CylinderGeometry(0.5, 1, 1, 6));
  hump.translate(0, 0.5, 0);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * 6.283 + 0.9,
      r = new THREE.Mesh(hump, i % 2 ? bark : bark2);
    r.position.set(Math.cos(a) * 0.48, 0, Math.sin(a) * 0.48);
    r.rotation.y = -a;
    r.scale.set(0.5, 0.26, 0.24);
    r.castShadow = r.receiveShadow = true;
    g.add(r);
  }
  // the hole: a rim of paler wood, the dark inside, and in front of the owlets the lower lip of bark they peep over
  const HY = 1.2,
    face = (R0 + (R1 - R0) * (HY / H)) * Math.cos(Math.PI / 8),
    tilt = Math.atan((R0 - R1) / H) * Math.cos(Math.PI / 8),
    ring = (rx, ry, n = 18) =>
      Array.from({ length: n }, (_, i) => [Math.cos((i / n) * 6.283) * rx, Math.sin((i / n) * 6.283) * ry]);
  const hole = new THREE.Group();
  hole.position.set(0, HY, face + 0.015);
  hole.rotation.x = -tilt;
  g.add(hole);
  const rim = card(ring(0.29, 0.35), 0.02, paper('#a3866a'));
  const dark = card(ring(0.2, 0.26), 0.02, paper('#2e2228'));
  dark.position.z = 0.012;
  const lipPts = [];
  for (let i = 0; i <= 10; i++)
    lipPts.push([Math.cos(Math.PI + (i / 10) * Math.PI) * 0.29, Math.sin(Math.PI + (i / 10) * Math.PI) * 0.35]);
  // (the lip's top edge: a little above the hole's middle, cut wavy)
  lipPts.push([0.2, -0.08], [0.1, -0.04], [0, -0.07], [-0.1, -0.04], [-0.2, -0.08]);
  const lip = card(lipPts, 0.02, paper('#a3866a'));
  lip.position.z = 0.16;
  for (const m of [rim, dark, lip]) m.castShadow = false;
  hole.add(rim, dark, lip);
  // the branch stub on the hole's right, where their mother sits
  const stub = new THREE.Mesh(facet(new THREE.CylinderGeometry(0.06, 0.1, 0.8, 5)), bark);
  stub.rotation.z = Math.PI / 2 - 0.15;
  stub.position.set(0.78, HY - 0.28, 0.12);
  stub.castShadow = true;
  g.add(stub);
  for (const [dx, y, a] of [
    [-0.4, H - 0.1, 0.8],
    [0.36, H + 0.05, -0.7]
  ]) {
    const b = new THREE.Mesh(facet(new THREE.CylinderGeometry(0.07, 0.13, 0.9, 5)), bark);
    b.position.set(dx, y, 0);
    b.rotation.z = a;
    b.castShadow = true;
    g.add(b);
  }
  const turn = new THREE.Group();
  turn.position.y = H - 0.35;
  g.add(turn);
  const crown = standCard(OLD_CROWN, 1.6);
  crown.position.z = 0.25;
  turn.add(crown);
  S.solid({ x, z, r: 0.66 });
  S.tap(g, onTap, 'uil-boom');
  return {
    wx,
    wz,
    gy,
    // where the owlets stand in the hole and where their mother perches (the world's measure, and her lift)
    holeAt: [wx, wz + face + 0.11, gy + HY - 0.24],
    perch: [wx + 1.02, wz + 0.12, gy + HY - 0.2],
    step() {
      const [cx, cz] = S.camAt();
      turn.rotation.y = Math.atan2(cx - wx, cz - wz) * 0.85;
    }
  };
}

/** her lantern: a little paper lantern with a warm window and a handle */
const LANTERN = {
  w: 80,
  h: 120,
  frames: 1,
  size: 0.34,
  thing: true,
  draw(g) {
    g.strokeStyle = '#6f625c';
    g.lineWidth = 5;
    g.beginPath();
    g.arc(40, 22, 16, Math.PI, 0);
    g.stroke();
    g.fillStyle = '#6f625c';
    g.fillRect(16, 26, 48, 12);
    g.fillRect(12, 104, 56, 12);
    g.fillStyle = '#ffd98a';
    g.fillRect(20, 38, 40, 66);
    g.fillStyle = '#fff3c4';
    g.fillRect(28, 46, 24, 50);
    g.fillStyle = '#6f625c';
    g.fillRect(38, 38, 4, 66);
  }
};

export function owlSeek(S, owlToy, o = {}) {
  const { girl, sfx } = S,
    f = owlToy.f,
    // (the night: a crescent moon on dark sky, like the sky button's moon)
    think = bubbleOver(S, 'gedachte-nacht', THOUGHTS.nacht, 0, 1.0),
    own = f.onTap,
    act0 = f.act;
  const home = { x: f.x, z: f.z, lift: f.lift || 0 };
  // at: 0 her ledge, 1..n a hiding place, n + 1 her nest. mode: wait (on her ledge or hidden), found, fly, nest, done
  let at = 0,
    mode = 'wait',
    t = 0,
    fly = null,
    callT = 1.2,
    peekT = 2.5,
    peekRun = -1,
    peeks = 0,
    peek = 0,
    revealed = false,
    blink = 0,
    lost = 0,
    hints = 0,
    finds = 0,
    moons = 0,
    nudgeT = 0,
    held = false,
    frame = null;
  f.act = tick => (frame === null ? act0(tick) : f.setFrame(frame));
  const tapCover = i => () => {
    if (mode === 'wait' && at === i + 1) {
      found();
      return true;
    }
    if (!playing()) return false;
    covers[i].shake(0.6);
    return true;
  };
  const covers = (o.hides || []).map(([x, z, kind, tree], i) =>
    cover(S, kind, x, z, 'uil-schuil' + i, tapCover(i), tree)
  );
  const n = covers.length;
  const tree = o.nest ? hollowTree(S, o.nest[0], o.nest[1], () => tapNest()) : null;
  const floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const owlets = [0, 1].map(i => {
    const q = S.figure('uilskuiken' + i, f.spec);
    q.thing = true;
    q.g.scale.setScalar(0.6);
    q.g.visible = false;
    q.onTap = () => tapNest();
    return q;
  });
  // the lantern: a little paper lantern in her hand, and a warm light that goes with her
  const lantern = S.figure('uil-lantaarn', LANTERN);
  lantern.thing = true;
  // (in her hand: it belongs against her)
  lantern.with = girl;
  lantern.g.visible = false;
  const lamp = S.lamp(7, '#ffc98a', 7, 1.4),
    [lox, loz] = S.at([0, 0]);
  // what the lantern finds on the way: fireflies, glowing toadstools, a fox's eyes
  const glowMat = c => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false });
  const sights = (o.sights || []).map(([x, z, kind], i) => {
    const [wx, wz] = S.at([x, z]),
      y = S.heightAt(wx, wz) ?? 0,
      g = new THREE.Group();
    g.position.set(x, y, z);
    g.userData.live = true;
    S.root.add(g);
    const mats = [];
    if (kind === 'paddenstoelen')
      for (let k = 0; k < 4; k++) {
        const m = glowMat(k % 2 ? '#c9f2ff' : '#d9c8ff');
        mats.push(m);
        const r = 0.09 + k * 0.015,
          up = 0.12 + (k % 2) * 0.05,
          dome = [];
        for (let i = 0; i <= 8; i++)
          dome.push([Math.cos((i / 8) * Math.PI) * r, Math.sin((i / 8) * Math.PI) * r * 0.7]);
        const cap = card(dome, 0.01, m);
        cap.castShadow = cap.receiveShadow = false;
        cap.position.set((k - 1.5) * 0.22, up, (k % 2) * 0.12 + 0.012);
        const st = card(
          [
            [-0.03, 0],
            [0.03, 0],
            [0.022, up + 0.01],
            [-0.022, up + 0.01]
          ],
          0.01,
          paper('#efe6d4')
        );
        st.position.set(cap.position.x, 0, cap.position.z - 0.006);
        g.add(cap, st);
      }
    if (kind === 'vos')
      for (const dx of [-0.07, 0.07]) {
        const m = glowMat('#ffe28a');
        mats.push(m);
        const e = new THREE.Mesh(new THREE.CircleGeometry(0.035, 10), m);
        e.position.set(dx, 0.42, 0.2);
        g.add(e);
      }
    return { g, kind, wx, wz, y, mats, i, seen: 0 };
  });
  const night = () => S.eve() > 0.5,
    playing = () => night() && S.feathers.wants('uil') && S.where() === 'bos' && mode !== 'done';
  /** where she sits at stop i (the world's measure): x, z, lift; k: how far she peeks out (0 hidden, 1 peeking) */
  const spot = (i, k = 0) => {
    if (i === 0) return [home.x, home.z, (S.heightAt(home.x, home.z) ?? 0) + home.lift];
    if (i === n + 1 && tree) return tree.perch;
    const c = covers[i - 1],
      [cx, cz] = S.camAt();
    let dx = c.wx - cx,
      dz = c.wz - cz;
    const l = Math.hypot(dx, dz) || 1;
    dx /= l;
    dz /= l;
    // (away from the camera behind it, and to the camera's right for a peek round its side)
    const side = c.hs + (c.side - c.hs) * k;
    return [c.wx + dx * c.back - dz * side, c.wz + dz * c.back + dx * side, c.gy + c.hl + (c.lift - c.hl) * k];
  };
  /** not found for a while: a few pale stars drift from the girl towards (x, z) */
  const hint = (dt, x, z) => {
    lost += dt;
    if (lost <= 25) return;
    lost = 12;
    hints++;
    const dx = x - girl.x,
      dz = z - girl.z,
      l = Math.hypot(dx, dz) || 1;
    for (let k = 1; k <= 3; k++)
      setTimeout(
        () =>
          S.confetti(
            girl.x + (dx / l) * (0.8 + k * 0.7),
            (girl.y || 0) + 1.1,
            girl.z + (dz / l) * (0.8 + k * 0.7),
            ['#fff3a6', '#fbf7ee'],
            2,
            S.starGeo,
            0.4
          ),
        k * 260
      );
  };
  const found = () => {
    mode = 'found';
    t = 0;
    lost = 0;
    finds++;
  };
  // home on her branch, a tap on her (or the tree) and her owlets come up out of the hole, one and then the other; they
  // peep and hop, and she lets her feather go (Oscar: "only after clicking on the owl there do the baby owls reveal
  // themselves. and then we get the feather")
  const tapNest = () => {
    if (mode !== 'nest') return;
    mode = 'reveal';
    t = 0;
    revealed = true;
    f.hopV = 1.6;
    sfx.hoot();
    girl.face = Math.sign(f.x - girl.x) || girl.face;
  };
  const reset = () => {
    at = 0;
    mode = 'wait';
    fly = null;
    frame = null;
    f.x = home.x;
    f.z = home.z;
    f.lift = home.lift;
    f.floatY = f.y = S.heightAt(home.x, home.z) ?? 0;
  };
  f.onTap = () => {
    // by day: she wakes for a moment (critters.js) and, while her feather is wanted, thinks of the night
    if (!playing()) {
      if (own) own();
      if (!S.feathers.wants('uil') || night() || mode === 'done') return;
      moons++;
      setTimeout(() => think.show(3.2, f, f.H * 0.3, 1), 500);
      nudgeT = 7;
      return;
    }
    if (mode === 'wait') found();
    else if (mode === 'nest') tapNest();
  };
  return {
    covers,
    state: () => ({
      moons,
      thinking: think.on(),
      at,
      mode,
      flying: !!fly,
      lantern: lantern.g.visible,
      done: mode === 'done',
      peeking: peekRun >= 0,
      owlets: owlets[0].g.visible,
      finds,
      hints,
      n,
      // (her head, where a finger would tap her; and where every hiding place and the nest are)
      head: [f.x, (f.y || 0) + (f.lift || 0) + f.H * 0.78, f.z],
      spots: covers.map(c => [c.wx, c.wz]),
      nest: tree ? [tree.wx, tree.wz] : null
    }),
    step({ dt, time }) {
      think.step(dt);
      for (const c of covers) c.step(dt);
      if (tree) tree.step();
      // while she thinks of the night and the girl stands near the rock, the camera stands back and up a little, so her
      // bubble is not under the buttons at the top of the close shot at the cave's mouth
      if (think.on() && !S.playing() && Math.hypot(girl.x - f.x, girl.z - f.z) < 5) S.lens({ span: 8.5, ly: 1.3 });
      if (nudgeT > 0) {
        nudgeT -= dt;
        if (!night()) S.nudgeSky();
        else nudgeT = 0;
      }
      const on = playing();
      lantern.g.visible = on;
      if (on) {
        const h = S.hand();
        lantern.x = h.x + girl.face * 0.06;
        lantern.z = h.z + 0.05;
        lantern.floatY = lantern.y = h.y - 0.32;
        lantern.face = girl.face;
        if (!girl.poseName) girl.poseName = 'hold';
        lamp.position.set(h.x - lox, h.y + 0.1, h.z - loz);
        lamp.intensity = 2.6 + Math.sin(time * 9) * 0.15;
      } else {
        lamp.intensity = 0;
        if (held && girl.poseName === 'hold') girl.poseName = null;
      }
      held = on;
      // the sights: they show when the lantern comes near
      const [ccx, ccz] = S.camAt();
      for (const q of sights) {
        if (q.kind === 'paddenstoelen') q.g.rotation.y = Math.atan2(ccx - q.wx, ccz - q.wz) * 0.85;
        const d = Math.hypot(girl.x - q.wx, girl.z - q.wz),
          k = on ? Math.max(0, 1 - (d - 1.5) / 3) : 0;
        for (const m of q.mats)
          m.opacity =
            k *
            (q.kind === 'vos'
              ? Math.floor(time * 0.7 + q.i) % 4 === 0 && Math.sin(time * 20) > 0
                ? 0
                : 1
              : 0.8 + Math.sin(time * 3 + q.i) * 0.2);
        if (q.kind === 'vuurvliegjes' && k > 0 && Math.floor(time * 3) !== Math.floor((time - dt) * 3))
          S.confetti(
            q.wx + (Math.random() - 0.5) * 2,
            q.y + 0.4 + Math.random() * 1.2,
            q.wz + (Math.random() - 0.5) * 1.2,
            ['#fff3a6', '#f2e67a'],
            2,
            S.starGeo,
            0.3
          );
        if (k > 0.6 && !q.seen) {
          q.seen = 1;
          sfx.chime();
        }
      }
      // the owlets in their hole: nobody sees them till she has come home and been tapped there; after that they live
      // there, asleep by day, peeping out by night. While they come up, each rises from behind the hole's lip, cut off at the height they stand on
      if (tree) {
        floor.constant = -tree.holeAt[2];
        const shown = revealed || S.feathers.have().includes('uil');
        owlets.forEach((q, i) => {
          const up = mode === 'reveal' ? Math.max(0, Math.min(1, (t - 0.4 - i * 0.6) / 0.35)) : 1;
          q.g.visible = shown && up > 0;
          q.x = tree.holeAt[0] + (i ? 0.09 : -0.09);
          q.z = tree.holeAt[1];
          q.floatY = q.y = 0;
          q.lift = tree.holeAt[2] + (i ? 0.02 : 0) - (1 - up) * 0.32;
          // (below where they stand they are cut off while they come up, or they would show on the bark under the hole)
          const cut = up < 1 && q.g.visible ? [floor] : null;
          if (q.mat.clippingPlanes !== cut) q.mat.clippingPlanes = q.mesh.customDepthMaterial.clippingPlanes = cut;
          q.face = i ? 1 : -1;
          q.setFrame(!night() ? 1 : (Math.floor(time * 2.5) + i) % 5 === 0 ? 2 : 0);
        });
      }
      if (mode === 'done') {
        frame = null;
        return;
      }
      if (!on) {
        if (at !== 0 || mode !== 'wait') reset();
        return;
      }
      t += dt;
      if (mode === 'wait') {
        const [x, z, lift] = spot(at);
        f.x = x;
        f.z = z;
        f.floatY = f.y = 0;
        if (at === 0) {
          // on her ledge, awake, she calls now and then: wings out, a hoot, a few pale stars, so she is found in the dark
          frame = null;
          f.lift = lift;
          if ((callT -= dt) <= 0) {
            callT = 3.4;
            if (own) own();
            S.confetti(f.x, f.lift + f.H * 0.9, f.z + 0.05, ['#fff3a6', '#fbf7ee'], 4, S.starGeo, 0.8);
          }
          return;
        }
        // hidden, all of her, behind it. Now and then (more often when the girl is near) she peeks out for a moment, her
        // ear tufts and eyes over the top or half of her round the side, blinks, and goes down again; every other peek a
        // soft hoot. A tap on her while she peeks, or on what she hides behind at any time, finds her
        const c = covers[at - 1],
          near = Math.hypot(girl.x - c.wx, girl.z - c.wz) < 3.2;
        if (peekRun < 0 && (peekT -= dt) <= 0) {
          peekRun = 0;
          peeks++;
          peekT = (near ? 3.2 : 5.5) + Math.random() * 1.5;
          if (near) c.shake(0.4);
          if (peeks % 2) sfx.hoot();
        }
        if (peekRun >= 0) {
          peekRun += dt;
          const r = peekRun;
          peek = r < 0.3 ? r / 0.3 : r < 1.5 ? 1 : Math.max(0, 1 - (r - 1.5) / 0.3);
          if (r >= 1.8) peekRun = -1;
        } else peek = 0;
        const e = peek * peek * (3 - 2 * peek),
          [px, pz, plift] = spot(at, e);
        f.x = px;
        f.z = pz;
        f.lift = plift;
        blink -= dt;
        if (blink < -1.1) blink = 0.16;
        frame = blink > 0 ? 1 : 0;
        // (mine) not found for a long while: a few pale stars drift from the girl the way she went
        hint(dt, c.wx, c.wz);
        return;
      }
      if (mode === 'found') {
        // found! she pops up out of her hiding place, wings out, and hoots; the girl hoots back; then off she flies
        if (at > 0) {
          const [px, pz, plift] = spot(at, 1);
          f.x = px;
          f.z = pz;
          f.lift = plift + Math.min(1, t * 5) * (covers[at - 1].pop + 0.38);
        }
        peekRun = -1;
        frame = t < 1.4 ? 2 : 0;
        if (t - dt <= 0.02 && t > 0.02) {
          f.hopV = 1.8;
          sfx.hoot();
          S.confetti(f.x, (f.lift || 0) + f.H, f.z + 0.1, ['#fff3a6', '#fbf7ee', '#bba6ea'], 6, S.starGeo, 1.2);
        }
        if (t - dt < 0.9 && t >= 0.9) {
          girl.hopV = 2.2;
          girl.face = Math.sign(f.x - girl.x) || girl.face;
          sfx.hoot();
          S.confetti(girl.x, girl.y + 1.3, girl.z + 0.1, ['#fbf7ee', '#bba6ea'], 4, S.starGeo, 1.2);
        }
        if (t >= 1.9) {
          const to = spot(at + 1),
            d = Math.hypot(to[0] - f.x, to[1] - f.z);
          // (up and away in a long arc, slower the further she goes, so the girls see which way she went)
          fly = { t: 0, from: [f.x, f.lift || 0, f.z], to: at + 1, secs: Math.max(1.8, d / 3), up: 1.4 + d * 0.12 };
          mode = 'fly';
          frame = 2;
          f.hopV = 1.4;
          sfx.flutter();
        }
        return;
      }
      if (mode === 'fly') {
        fly.t += dt;
        const k = Math.min(1, fly.t / fly.secs),
          e = k * k * (3 - 2 * k),
          [x1, z1, up1] = spot(fly.to),
          [x0, up0, z0] = fly.from;
        f.x = x0 + (x1 - x0) * e;
        f.z = z0 + (z1 - z0) * e;
        f.floatY = f.y = 0;
        // (she comes down into her hiding place from above, a little above where she will sit, and settles)
        f.lift = up0 + (up1 + 0.3 * (1 - k) - up0) * e + Math.sin(k * Math.PI) * fly.up;
        f.face = Math.sign(x1 - x0) || f.face;
        frame = Math.floor(fly.t * 6) % 2 ? 2 : 0;
        // (a trail of pale stars for the first part of the flight only: which way she went, not where she came down)
        if (k < 0.35 && Math.floor(fly.t * 8) !== Math.floor((fly.t - dt) * 8))
          S.confetti(f.x, f.lift + f.H * 0.5, f.z, ['#fff3a6', '#fbf7ee'], 1, S.starGeo, 0.25);
        if (k >= 1) {
          at = fly.to;
          fly = null;
          t = 0;
          peek = 0;
          peekT = 2.5;
          peekRun = -1;
          lost = 0;
          mode = at === n + 1 ? 'nest' : 'wait';
          frame = 0;
        }
        return;
      }
      if (mode === 'nest' || mode === 'reveal') {
        // home: she sits on the branch by the hole and hoots now and then; the hole is dark and empty
        const [x, z, lift] = spot(at);
        f.x = x;
        f.z = z;
        f.lift = lift;
        f.floatY = f.y = 0;
        f.face = -1;
        if (mode === 'nest') {
          if ((callT -= dt) <= 0) {
            callT = 4;
            sfx.hoot();
          }
          frame = callT > 3.4 ? 2 : 0;
          // (and the way home, too: her nest is a secret, off every trail)
          hint(dt, tree.wx, tree.wz + 0.9);
          return;
        }
        // her owlets come up, one and then the other, peeping; they hop, and her feather comes
        frame = t < 0.6 || (t > 2.0 && t < 2.6) ? 2 : 0;
        owlets.forEach((q, i) => {
          const at2 = 0.75 + i * 0.6;
          if (t - dt < at2 && t >= at2) sfx.peep();
        });
        if (t - dt < 2.0 && t >= 2.0) {
          sfx.chime();
          for (const q of owlets) q.hopV = 2;
          f.hopV = 1.6;
        }
        if (t >= 2.6) {
          mode = 'done';
          S.feathers.float('uil', f.x, (f.y || 0) + (f.lift || 0) + 0.8, f.z);
        }
      }
    }
  };
}
