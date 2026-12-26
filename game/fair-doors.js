// The doors of the fair (docs/islands/regenboog-fair-plan.md, step 5): the wall from shore to shore, the enormous doors, the bell on
// its post, the eyes, the tiny door. The stops in the wall are in set-regenboog.js; here is only what is drawn.
// STAND-INS: a plain wall and plain doors, two eyes behind a hatch.
import { THREE, card, slab, paper, whiteEdge } from './kit.js';
import { LINES, SPOTS, standIn } from './fair.js';

const ease = t => ((t = Math.max(0, Math.min(1, t))), t * t * (3 - 2 * t));

export function doors(S, fair) {
  const { girl, sfx, root } = S,
    { wall: W, doors: D, tiny: T } = LINES,
    d0 = D.x - D.wide / 2,
    d1 = D.x + D.wide / 2;
  const group = (x, z, into = root) => {
    const g = new THREE.Group();
    g.userData.live = true;
    g.position.set(x, 0, z);
    into.add(g);
    return g;
  };
  // the wall: it sinks out of the picture while she is north of it (our camera looks north)
  const wall = group(0, 0);
  // (the stops in it are the set's own, and doors that open are no longer where they were built)
  wall.userData.walkIn = true;
  for (const [a, b] of [
    [W.x0, d0 - 0.1],
    [d1 + 0.1, W.x1]
  ])
    wall.add(
      slab(
        [
          [a, W.z - W.half],
          [b, W.z - W.half],
          [b, W.z + W.half],
          [a, W.z + W.half]
        ],
        W.high,
        W.high,
        paper('#c9d3da'),
        paper('#8fa3b4')
      )
    );
  // the big doors, each on its hinge; the tiny one in the right leaf
  const face = paper('#7d94a8'),
    side = paper('#64798c'),
    half = D.wide / 2,
    leafPts = [
      [0, 0],
      [half - 0.03, 0],
      [half - 0.03, D.high],
      [0, D.high - 0.7]
    ],
    hole = (x0, x1, y0, y1) => [
      [x0, y0],
      [x1, y0],
      [x1, y1],
      [x0, y1]
    ];
  const left = group(d0, W.z, wall),
    right = group(d1, W.z, wall);
  left.add(card(leafPts, 0.16, face, side));
  // (the right leaf is drawn from its hinge to the west)
  const tx0 = T.x - T.wide / 2 - d1,
    tx1 = T.x + T.wide / 2 - d1;
  right.add(
    card(
      [
        [0, 0],
        [0, D.high - 0.7],
        [-half + 0.03, D.high],
        [-half + 0.03, 0],
        [tx0, 0],
        [tx0, T.high],
        [tx1, T.high],
        [tx1, 0]
      ],
      0.16,
      face,
      side,
      [hole(-1.55, -0.55, 3.0, 3.5)]
    )
  );
  const tiny = group(tx1, 0.02, right);
  tiny.add(card(hole(-T.wide, 0, 0, T.high), 0.08, paper('#e8b84e'), whiteEdge));
  // the hatch, and two eyes behind it
  const eyes = group(-1.05, -0.12, right);
  eyes.position.y = 3.25;
  const plain = c => new THREE.MeshBasicMaterial({ color: c });
  for (const s of [-1, 1]) {
    const e = new THREE.Mesh(new THREE.CircleGeometry(0.17, 20), plain('#ffffff')),
      p = new THREE.Mesh(new THREE.CircleGeometry(0.075, 14), plain('#2c2a33'));
    e.position.set(s * 0.23, 0, 0);
    p.position.set(s * 0.23, -0.05, 0.01);
    eyes.add(e, p);
  }
  const hatch = group(-1.05, 0.1, right);
  hatch.position.y = 3.0;
  hatch.add(card(hole(-0.52, 0.52, 0, 0.5), 0.04, paper('#5a6e80'), whiteEdge));
  // light behind the tiny door
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(T.wide, T.high), plain('#ffe9a8'));
  glow.position.set((tx0 + tx1) / 2, T.high / 2, -0.5);
  right.add(glow);

  // a tap on the little door, or on the light in it: through it she goes
  const enter = () => {
    if (!fair.gate('tiny')) return;
    const [x, z] = fair.spot('inside');
    S.walkThen(x, z, () => {}, 0.4);
  };
  S.tap(right, enter, 'deurtje');

  /* the bell */
  let film = -1,
    swing = 0,
    still = 0,
    tinyOpen = 0,
    wide = 0,
    down = 0;
  const [bx, bz] = SPOTS.bell;
  const ring = () => {
    if (S.playing()) return;
    const [wx, wz] = S.at([bx + 0.75, bz + 0.5]);
    S.walkThen(
      wx,
      wz,
      () => {
        swing = 1;
        sfx.chime();
        if (film < 0 && !fair.gate('tiny')) film = 0;
      },
      0.6
    );
  };
  standIn(S, bx, bz, 0.2, 1.95, '#8a6a4c', { tap: ring, name: 'kermisbel' });
  const rope = group(bx + 0.35, bz + 0.1);
  rope.position.y = 1.9;
  rope.userData.walkIn = true;
  rope.add(
    card(hole(-0.05, 0.05, -1.1, 0), 0.05, paper('#e0457b'), whiteEdge),
    card(hole(-0.24, 0.24, -0.05, 0.36), 0.14, paper('#f2c65c'), whiteEdge)
  );
  S.tap(rope, ring);

  return {
    step({ dt }) {
      const here = S.where() === 'regenboog';
      // the bell, the hatch, the eyes, and then the tiny door
      swing = Math.max(0, swing - dt * 0.5);
      if (here && fair.at() === 'jungle' && !fair.gate('tiny') && film < 0) {
        still = girl.walking ? 0 : still + dt;
        if (still > 7) {
          still = 0;
          swing = 0.5;
        }
      }
      rope.rotation.z = Math.sin(swing * 16) * 0.35 * swing;
      if (film >= 0) {
        film += dt;
        if (film > 4.2) {
          film = -1;
          fair.unlock('tiny');
          sfx.pop?.();
        }
      }
      const open = film < 0 ? 0 : ease((film - 0.8) / 0.4) * (1 - ease((film - 3.5) / 0.4));
      hatch.position.x = -1.05 + 1.02 * open;
      eyes.visible = open > 0.1;
      eyes.position.x = -1.05 + (film > 1.4 && film < 2.6 ? Math.sin((film - 1.4) * 5) * 0.08 : 0);
      tinyOpen += ((fair.gate('tiny') ? 1 : 0) - tinyOpen) * Math.min(1, dt * 5);
      tiny.rotation.y = -1.9 * tinyOpen;
      glow.visible = tinyOpen > 0.05;
      wide += ((fair.gate('doors') ? 1 : 0) - wide) * Math.min(1, dt * 1.6);
      left.rotation.y = 1.75 * wide;
      right.rotation.y = -1.75 * wide;
      // down out of the picture while she is north of it
      const [, lz] = S.at([0, W.z + 0.1]),
        sink = here && girl.z < lz - (fair.parts.ride?.on() ? 3 : 0) && !S.flying() ? 1 : 0;
      down += (sink - down) * Math.min(1, dt * 4);
      wall.position.y = -(D.high + 0.4) * down;
    },
    toys: { kermisdeuren: { state: () => ({ film: +film.toFixed(1), tiny: fair.gate('tiny'), down: +down.toFixed(2) }), ring } },
    spots: { kermisbel: [bx, 1.2, bz] }
  };
}
