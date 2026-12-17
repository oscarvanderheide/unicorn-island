// The rocket to the moon (Oscar, 2026-12-01: "a very small island with rocket that we can enter and it blasts off into the
// sky and we reach the moon"). One rocket, cut from card, made twice: on its pad on the rocket islet (set-raket.js) and on
// the moon (set-maan.js). Its three round windows are real holes: whoever is inside (the two girls low, the unicorn's head
// at the top) shows through them, with the dark inside of the rocket behind.
//   makeRocket(S)  -> { g, door, button, flame, chutes, windows, inside, fire(k, t), open(k), chute(k, t), press(k) }
//   g's own measure: its foot (the fins' tips) at y 0, its front facing the camera (+z), 4.7 tall
import { THREE, paper, card, edgeMat, circlePts } from './kit.js';

const circle = (cx, cy, r, n = 24) => {
  const p = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  return p;
};
/** the body's outline: round-bellied, a pointed nose */
const BODY = (() => {
  const right = [
    [0.5, 0.45],
    [0.7, 0.8],
    [0.8, 1.4],
    [0.82, 2.2],
    [0.78, 3.0],
    [0.66, 3.5],
    [0.5, 3.9],
    [0.3, 4.3],
    [0.1, 4.6],
    [0, 4.7]
  ];
  return [
    ...right,
    ...right
      .slice(0, -1)
      .reverse()
      .map(([x, y]) => [-x, y])
  ];
})();
export const WINDOWS = [
  [-0.36, 2.2, 0.25],
  [0.36, 2.2, 0.25],
  [0, 3.0, 0.24]
]; // (her, her sister, the unicorn's head)
export const DOOR = { x0: -0.5, x1: -0.06, y0: 0.62, y1: 1.32 };
export const BUTTON = [0, 1.76]; // (between and under the girls' windows: in the picture of their faces)

export function makeRocket(S) {
  const g = new THREE.Group();
  g.userData.live = true;
  const P = c => paper(c),
    put = (m, x, y, z) => {
      m.position.set(x, y, z);
      g.add(m);
      return m;
    };
  // the dark inside, behind the windows
  put(
    card(
      BODY.map(([x, y]) => [x * 0.9, y * 0.98]),
      0.04,
      P('#3d3656')
    ),
    0,
    0,
    -0.34
  );
  // the body, with its three windows cut out
  const holes = WINDOWS.map(([x, y, r]) => circle(x, y, r).reverse());
  put(card(BODY, 0.06, P('#f4ecdc'), edgeMat, holes), 0, 0, 0);
  // the back of the body (so from the side and above it is a rocket, not a sheet): a second card further back
  put(card(BODY, 0.06, P('#e2d6c1'), edgeMat, holes), 0, 0, -0.42);
  // the nose, a stripe, the window rims
  put(
    card(
      BODY.filter(([, y]) => y >= 3.5),
      0.04,
      P('#e98f8f')
    ),
    0,
    0,
    0.045
  );
  put(
    card(
      [
        [-0.79, 1.36],
        [0.79, 1.36],
        [0.8, 1.52],
        [-0.8, 1.52]
      ],
      0.03,
      P('#5f86b0')
    ),
    0,
    0,
    0.045
  );
  for (const [x, y, r] of WINDOWS)
    put(card(circle(0, 0, r + 0.07), 0.03, P('#c9d3df'), edgeMat, [circle(0, 0, r).reverse()]), x, y, 0.05);
  // the fins: one to each side, one in front
  put(
    card(
      [
        [0.62, 0.62],
        [1.22, 0.05],
        [1.18, 0.0],
        [0.82, 0.0],
        [0.76, 1.5]
      ],
      0.05,
      P('#e98f8f')
    ),
    0,
    0,
    -0.2
  );
  put(
    card(
      [
        [-0.62, 0.62],
        [-0.76, 1.5],
        [-0.82, 0.0],
        [-1.18, 0.0],
        [-1.22, 0.05]
      ],
      0.05,
      P('#e98f8f')
    ),
    0,
    0,
    -0.2
  );
  put(
    card(
      [
        [-0.08, 0.0],
        [0.08, 0.0],
        [0.1, 0.55],
        [-0.1, 0.55]
      ],
      0.05,
      P('#d46f72')
    ),
    0.32,
    0,
    0.07
  );
  // the nozzle under it
  put(
    card(
      [
        [-0.32, 0.05],
        [0.32, 0.05],
        [0.22, 0.5],
        [-0.22, 0.5]
      ],
      0.05,
      P('#8f8aa0')
    ),
    0,
    0,
    -0.2
  );
  // the door (it swings open on its left edge) and the red button beside it
  const door = new THREE.Group();
  door.position.set(DOOR.x0, 0, 0.07);
  g.add(door);
  {
    const w = DOOR.x1 - DOOR.x0,
      r = 0.12,
      pts = [];
    for (let i = 0; i <= 8; i++) {
      const a = (i / 8) * Math.PI;
      pts.push([w / 2 + Math.cos(a) * (w / 2), DOOR.y1 - r + Math.sin(a) * r]);
    }
    const m = card([[w, DOOR.y0], ...pts, [0, DOOR.y0]], 0.03, P('#cfc3ae'));
    door.add(m);
    const k = card(circle(0, 0, 0.035, 10), 0.02, P('#8d6a48'));
    k.position.set(w - 0.07, (DOOR.y0 + DOOR.y1) / 2, 0.025);
    door.add(k);
  }
  const button = new THREE.Group();
  button.position.set(BUTTON[0], BUTTON[1], 0.07);
  g.add(button);
  button.add(card(circle(0, 0, 0.16, 20), 0.04, P('#efe6d4')));
  const knob = card(
    circle(0, 0, 0.12, 20),
    0.06,
    P('#d8574f', { extra: { emissive: '#d8574f', emissiveIntensity: 0.25 } })
  );
  knob.position.z = 0.04;
  button.add(knob);
  // the flame: three tongues, red outside, yellow in
  const flame = new THREE.Group();
  flame.visible = false;
  g.add(flame);
  for (const [col, w, h, z] of [
    ['#e2803e', 0.42, 1.3, 0.0],
    ['#f2b94e', 0.3, 0.95, 0.02],
    ['#fff3c4', 0.16, 0.6, 0.04]
  ]) {
    const pts = [];
    for (let i = 0; i <= 16; i++) {
      const a = (i / 16) * Math.PI;
      pts.push([Math.cos(a) * w, -Math.sin(a) * h * (0.75 + 0.25 * Math.cos(a * 3))]);
    }
    const m = card(pts, 0.02, new THREE.MeshBasicMaterial({ color: col, fog: false }));
    m.castShadow = false;
    m.position.set(0, 0.08, -0.2 + z);
    flame.add(m);
  }
  // three striped parachutes, folded away in the nose until the way home
  const chutes = new THREE.Group();
  chutes.visible = false;
  chutes.position.set(0, 4.7, -0.2);
  g.add(chutes);
  const cols = [
    ['#e98f8f', '#fcf8f1'],
    ['#9ed9cf', '#fcf8f1'],
    ['#e6b748', '#fcf8f1']
  ];
  cols.forEach(([a, b], i) => {
    const c = new THREE.Group();
    c.userData.i = i;
    const dome = [];
    for (let k = 0; k <= 18; k++) {
      const t = (k / 18) * Math.PI;
      dome.push([Math.cos(t) * 0.9, Math.sin(t) * 0.55]);
    }
    for (let k = 5; k >= 0; k--) dome.push([-0.9 + (k / 5) * 1.8, Math.sin((k / 5) * Math.PI * 5) * 0.05]);
    c.add(card(dome, 0.03, P(a), edgeMat));
    // its stripes: two wedges of the other colour
    for (const s of [-0.45, 0.45])
      c.add(
        (m => {
          m.position.z = 0.02;
          return m;
        })(
          card(
            [
              [s - 0.14, 0.02],
              [s + 0.14, 0.02],
              [s * 0.4 + 0.08, 0.5],
              [s * 0.4 - 0.08, 0.5]
            ],
            0.02,
            P(b)
          )
        )
      );
    // the cords down to the nose
    for (const x of [-0.85, 0, 0.85]) {
      const len = Math.hypot(x, 1.6),
        cord = new THREE.Mesh(new THREE.BoxGeometry(0.015, len, 0.015), P('#8f8aa0'));
      cord.position.set(x / 2, -0.8, 0);
      cord.rotation.z = Math.atan2(x, 1.6);
      c.add(cord);
    }
    chutes.add(c);
  });
  return {
    g,
    door,
    button,
    knob,
    flame,
    chutes,
    /** the flame at strength k (0 out), flickering with the time t */
    fire(k, t) {
      flame.visible = k > 0.02;
      if (!flame.visible) return;
      flame.children.forEach((m, i) => {
        const f = 1 + Math.sin(t * (31 + i * 7)) * 0.12 + Math.sin(t * 13 + i) * 0.08;
        m.scale.set(k * (0.9 + 0.1 * f), k * f * (1.1 - i * 0.05), 1);
      });
    },
    /** the door open by k (0 shut, 1 wide) */
    open(k) {
      door.rotation.y = -k * 1.7;
    },
    /** the button pressed in by k, glowing by `glow` */
    press(k, glow = 0) {
      knob.position.z = 0.04 - k * 0.035;
      knob.scale.setScalar(1 + glow * 0.12);
    },
    /** the parachutes out by k (0 folded in the nose, 1 open high above), swaying with the time t */
    chute(k, t) {
      chutes.visible = k > 0.02;
      if (!chutes.visible) return;
      chutes.children.forEach((c, i) => {
        const a = (i - 1) * 0.55 + Math.sin(t * 1.3 + i * 2) * 0.06;
        const up = 1.9 * k;
        c.position.set(Math.sin(a) * up * 0.9, Math.cos(a) * up, (i - 1) * 0.05);
        c.rotation.z = -a * 0.8;
        c.scale.setScalar(Math.max(0.05, k));
      });
    }
  };
}

/** a puff of rocket smoke: a white paper cloud card (the same as the sky's) */
export function smokePuff(seed) {
  const m = card(circlePts(0.8, seed, 18), 0.05, paper('#f7f1e6', { extra: { emissive: '#f7f1e6', emissiveIntensity: 0.45 } }), paper('#efe6d4'));
  m.castShadow = false;
  m.userData.live = true;
  return m;
}
