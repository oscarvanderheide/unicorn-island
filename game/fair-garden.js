// The garden over the bridge (docs/islands/regenboog-fair-plan.md, step 15): the canal and its bridge, the purple ribbon she winds up on
// her way to the station, the pond with the big wheel standing in it, the maypole on the lawn.
// ROUGH: the wheel, the flamingos, the maypole and the alpacas are there to look at, with one small answer to a tap each.
import { THREE, slab, card, circlePts, paper, whiteEdge } from './kit.js';
import { ANIMALS2 } from './animals2.js';
import { CARDS3 } from './cards3.js';
import { LINES, SPOTS } from './fair.js';

const WATER = '#8fd0e0',
  PURPLE = '#9a5fe0',
  GONDOLAS = ['#e9739a', '#8fc3f0', '#f2a35e', '#b79af0', '#f2cb5c', '#7fd3bd', '#e9739a', '#7fd3bd'];

export function garden(S, fair) {
  const { girl, sfx, root } = S,
    { canal: C, bridge: B } = LINES,
    [wx, wz] = SPOTS.wheel,
    [mx, mz] = SPOTS.maypole;
  const rect = (x0, z0, x1, z1) => [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1]
  ];
  const live = (x = 0, y = 0, z = 0) => {
    const g = new THREE.Group();
    g.userData.live = true;
    g.position.set(x, y, z);
    return g;
  };

  /* ---------------- lawn and water: the canal bends west into the pond, one water ---------------- */
  const POND = [
    [C.x - C.half, 3.6],
    [-16.6, 3.2],
    [-19.4, 3.4],
    [-23.0, 3.6],
    [-26.0, 5.0],
    [-27.0, 7.2],
    [-25.6, 9.2],
    [-22.4, 10.0],
    [-19.2, 9.6],
    [-16.6, 8.8],
    [C.x - C.half, 9.4]
  ];
  // (a pale bank under it, a step wider)
  const wide = POND.map(([x, z]) => {
    const dx = x + 20.4,
      dz = z - 6.6,
      l = Math.hypot(dx, dz) || 1;
    return [x > -15 ? x : x + (dx / l) * 0.35, z + (dz / l) * 0.3];
  });
  root.add(slab(wide, 0.012, 0.012, paper('#e9dcb4'), whiteEdge));
  root.add(slab(rect(C.x - C.half - 0.25, C.z0, C.x + C.half + 0.25, C.z1), 0.012, 0.012, paper('#e9dcb4'), whiteEdge));
  root.add(slab(POND, 0.022, 0.012, paper(WATER), whiteEdge));
  root.add(slab(rect(C.x - C.half, C.z0, C.x + C.half, C.z1), 0.022, 0.012, paper(WATER), whiteEdge));
  // (nobody walks on the water)
  for (const [x, r] of [
    [-25.0, 1.9],
    [-22.6, 2.8],
    [-19.8, 2.8],
    [-17.0, 2.6],
    [-15.2, 2.6]
  ])
    S.solid({ x, z: 6.6, r, of: ['kermisflamingo0', 'kermisflamingo1'] });

  /* ---------------- the bridge: it stands upright on the far bank until the ribbon, then folds down over the water ---------------- */
  const bridge = live(C.x - C.half - 0.35, 0.03, B.z),
    LONG = C.half * 2 + 0.7;
  bridge.userData.walkIn = true;
  for (let i = 0; i < 7; i++) {
    const a = (i * LONG) / 7;
    bridge.add(
      slab(rect(a + 0.02, -B.wide / 2, a + LONG / 7 - 0.02, B.wide / 2), 0.03, 0.06, paper(i % 2 ? '#e8a25a' : '#dd9048'), whiteEdge)
    );
  }
  for (const z of [-B.wide / 2, B.wide / 2]) {
    const rail = card(
      [
        [0, 0],
        [0.14, 0],
        [0.14, 0.34],
        [LONG / 2, 0.56],
        [LONG - 0.14, 0.34],
        [LONG - 0.14, 0],
        [LONG, 0],
        [LONG, 0.42],
        [LONG / 2, 0.68],
        [0, 0.42]
      ],
      0.07,
      paper('#e9739a'),
      whiteEdge
    );
    rail.position.z = z;
    bridge.add(rail);
  }
  root.add(bridge);

  /* ---------------- the big wheel, standing in the pond ---------------- */
  const R = 2.9,
    HUB = 3.75,
    legs = new THREE.Group();
  for (const s of [-1, 1])
    legs.add(
      card(
        [
          [s * 1.75, 0],
          [s * 1.35, 0],
          [-s * 0.1, HUB + 0.1],
          [s * 0.2, HUB + 0.1]
        ],
        0.12,
        paper('#6f9fd8'),
        whiteEdge
      )
    );
  legs.position.set(wx, 0, wz - 0.1);
  const wheel = live(wx, HUB, wz - 0.35),
    rim = new THREE.Mesh(new THREE.TorusGeometry(R, 0.08, 6, 48), paper('#f2ca62'));
  rim.castShadow = true;
  wheel.add(rim);
  for (let i = 0; i < 4; i++) {
    const s = card(
      [
        [-R, -0.045],
        [R, -0.045],
        [R, 0.045],
        [-R, 0.045]
      ],
      0.05,
      paper('#f7dc8c'),
      whiteEdge
    );
    s.rotation.z = (i * Math.PI) / 4;
    wheel.add(s);
  }
  wheel.add(card(circlePts(0.34, 880), 0.16, paper('#e9739a'), whiteEdge));
  // (the gondolas hang straight down whichever way the wheel stands: they are moved, not turned)
  const cups = live(wx, HUB, wz - 0.2);
  GONDOLAS.forEach(c => {
    const g = new THREE.Group();
    g.add(
      card(
        Array.from({ length: 13 }, (_, i) => {
          const a = Math.PI + (i / 12) * Math.PI;
          return [Math.cos(a) * 0.5, Math.sin(a) * 0.46];
        }),
        0.26,
        paper(c),
        whiteEdge
      )
    );
    cups.add(g);
  });
  const legsWhite = fair.twin(legs),
    wheelWhite = fair.twin(wheel),
    cupsWhite = fair.twin(cups);
  root.add(legs, legsWhite, wheel, wheelWhite, cups, cupsWhite);
  let turn = 0,
    push = 0;
  const spin = () => {
    push = Math.min(2.4, push + 1.2);
    sfx.ratchet();
  };
  for (const g of [wheel, wheelWhite, cups, cupsWhite]) S.tap(g, spin, g === wheel ? 'reuzenrad' : undefined);

  /* ---------------- the maypole ---------------- */
  const pole = new THREE.Group(),
    TOP = 3.3;
  pole.add(
    card(
      [
        [-0.08, 0],
        [0.08, 0],
        [0.08, TOP],
        [-0.08, TOP]
      ],
      0.12,
      paper('#fbf5ea'),
      whiteEdge
    )
  );
  const knob = card(circlePts(0.26, 881), 0.2, paper('#e9739a'), whiteEdge);
  knob.position.y = TOP + 0.1;
  pole.add(knob);
  pole.position.set(mx, 0, mz - 0.9);
  // its ribbons, hanging out in a ring
  const skirt = live(mx, 0, mz - 0.9);
  ['#b79af0', '#7fd3bd', '#f2cb5c', '#e9739a', '#8fc3f0', '#f2a35e'].forEach((c, i) => {
    const r = card(
      [
        [0.04, TOP],
        [0.13, TOP],
        [0.72, 1.7],
        [1.12, 0.95],
        [0.98, 0.95],
        [0.6, 1.7]
      ],
      0.03,
      paper(c),
      whiteEdge
    );
    r.rotation.y = (i * Math.PI) / 3;
    skirt.add(r);
  });
  skirt.userData.walkIn = true;
  const poleWhite = fair.twin(pole),
    skirtWhite = fair.twin(skirt);
  skirtWhite.userData.walkIn = true;
  root.add(pole, poleWhite, skirt, skirtWhite);
  let whirl = 0,
    round = 0;
  const swirl = () => {
    whirl = Math.min(3, whirl + 2);
    sfx.chime();
  };
  for (const g of [pole, poleWhite, skirt, skirtWhite]) S.tap(g, swirl, g === pole ? 'meiboomkermis' : undefined);

  /* ---------------- who lives here ---------------- */
  const PETS = [
    ['kermisflamingo0', ANIMALS2.flamingo, -24.6, 8.4, 'flamingo', 1],
    ['kermisflamingo1', ANIMALS2.flamingo, -18.4, 8.2, 'flamingo', -1],
    ['kermisalpaca0', CARDS3.alpaca, -17.6, 22.2, 'hum', 1],
    ['kermisalpaca1', CARDS3.alpaca, -16.6, 13.2, 'hum', -1]
  ].map(([name, spec, x, z, sound, face]) => {
    const f = S.figure(name, spec);
    [f.x, f.z] = S.at([x, z]);
    f.face = face;
    f.onTap = () => {
      f.hopV = 2;
      sfx[sound]?.(0.8);
    };
    return { f, spec, white: fair.blank(spec), is: null };
  });

  /* ---------------- the ribbon: from the fairy over the bridge, round the maypole, past the pond, to the bow of the last parcel ---------------- */
  const line = new THREE.CatmullRomCurve3(
      [
        [-6.6, 20.4],
        [-9.4, 18.4],
        [-11.6, 17.1],
        [-13.5, 17.0],
        [-15.6, 17.2],
        [-18.0, 18.6],
        [-20.6, 18.9],
        [-22.6, 17.4],
        [-22.2, 14.8],
        [-21.0, 12.8],
        [-22.2, 11.2],
        [-24.6, 11.6],
        [-26.4, 13.4],
        [-26.9, 14.8]
      ].map(([x, z]) => new THREE.Vector3(x, 0, z)),
      false,
      'centripetal'
    ),
    N = 64,
    pts = line.getSpacedPoints(N);
  const strips = [];
  for (let i = 0; i < N; i++) {
    const a = pts[i],
      b = pts[i + 1],
      // (lying a little wavy, as a ribbon does: it rises on the bridge)
      y = Math.abs((a.x + b.x) / 2 - C.x) < C.half + 0.4 ? 0.1 : 0.06,
      g = live((a.x + b.x) / 2, y, (a.z + b.z) / 2),
      m = new THREE.Mesh(new THREE.BoxGeometry(a.distanceTo(b) + 0.09, 0.03, 0.3), paper(i % 2 ? PURPLE : '#ad78ee'));
    g.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x);
    m.receiveShadow = m.castShadow = true;
    g.userData.walkIn = true;
    g.userData.y = y;
    g.add(m);
    g.visible = false;
    root.add(g);
    strips.push(g);
  }
  const ball = live(),
    BALL = new THREE.SphereGeometry(1, 14, 10);
  ball.userData.walkIn = true;
  for (const [s, c] of [
    [1, PURPLE],
    [0.98, '#ad78ee']
  ]) {
    const m = new THREE.Mesh(BALL, paper(c));
    m.scale.set(s === 1 ? 1 : 1.03, s, s === 1 ? 1 : 0.45);
    m.castShadow = true;
    ball.add(m);
  }
  ball.visible = false;
  root.add(ball);

  let down = null,
    still = 0,
    tug = 0,
    t = 0;
  return {
    step({ dt }) {
      t += dt;
      const white = fair.white(),
        at = fair.at(),
        out = at === 'ribbon',
        here = S.where() === 'regenboog';
      // the bridge
      const want = fair.gate('bridge') ? 0 : 1.42;
      if (down !== null && down > 0.05 && want === 0 && down - (down - want) * Math.min(1, dt * 2.2) <= 0.05 && here) sfx.thud();
      down = down === null ? want : down + (want - down) * Math.min(1, dt * 2.2);
      bridge.rotation.z = down;
      // the wheel: still while the fair is white, a tap gives it a shove then too
      push = Math.max(0, push - dt * 0.6);
      turn += dt * ((white ? 0 : 0.3) + push * 0.7);
      wheel.rotation.z = wheelWhite.rotation.z = turn;
      for (const g of [cups, cupsWhite])
        g.children.forEach((c, i) => {
          const a = turn + (i * Math.PI) / 4;
          c.position.set(Math.cos(a) * R, Math.sin(a) * R, 0);
          c.rotation.z = Math.sin(t * 1.6 + i) * 0.05 * (1 + push);
        });
      // the maypole
      whirl = Math.max(0, whirl - dt * 0.8);
      round += dt * ((white ? 0 : 0.25) + whirl);
      skirt.rotation.y = skirtWhite.rotation.y = round;
      for (const p of PETS)
        if (p.is !== white) {
          p.is = white;
          p.f.become(white ? p.white : p.spec);
        }
      // the ribbon: what lies before her still lies there, what is behind her is in the ball
      const i0 = Math.round(fair.ribbon() * N);
      if (out && here && !S.playing()) {
        const [ox, oz] = S.at([0, 0]),
          x = girl.x - ox,
          z = girl.z - oz;
        // (she may cut a corner: a stretch ahead counts too, and nothing is ever left lying behind her)
        let far = i0;
        for (let i = i0; i <= Math.min(N, i0 + 16); i++) if (Math.hypot(pts[i].x - x, pts[i].z - z) < 1.6) far = i;
        if (far > i0) {
          fair.ribbon(far / N);
          sfx.tick();
          still = 0;
          if (far === N) {
            sfx.chime();
            S.confetti(girl.x, 1.2, girl.z, [PURPLE, '#ad78ee', '#fff6ea'], 16, undefined, 2.2);
          }
        }
        // (she stands about: it gives a tug, a wave that runs ahead along it)
        still += dt;
        if (still > 7) {
          still = 3;
          tug = 0.001;
          sfx.swish();
        }
        ball.position.set(x + 0.32 * (girl.face || 1), (girl.y || 0) + (girl.lift || 0) + 0.55, z + 0.18);
        ball.scale.setScalar(0.09 + 0.17 * fair.ribbon());
        ball.rotation.z = -fair.ribbon() * 30;
      }
      if (tug > 0) tug = tug > 1.6 ? 0 : tug + dt;
      strips.forEach((g, i) => {
        g.visible = out && i >= i0;
        const w = tug > 0 ? Math.max(0, 1 - Math.abs(i - i0 - tug * 34) / 4) : 0;
        g.position.y = g.userData.y + w * 0.32;
      });
      ball.visible = out && here && fair.ribbon() > 0.02 && !S.playing();
    },
    toys: { lintje: { state: () => ({ ribbon: +fair.ribbon().toFixed(2), bridge: +(down ?? 0).toFixed(2), turn: +turn.toFixed(1) }), spin } },
    spots: { reuzenrad: [wx, HUB, wz] }
  };
}
