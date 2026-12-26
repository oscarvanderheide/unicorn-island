// The garden over the bridge (docs/islands/regenboog-fair-plan.md, step 15): the canal and its bridge, the purple ribbon she winds up on
// her way to the station, the pond with the big wheel standing in it, the teacups on the lawn, the maypole.
// To play with afterwards: the wheel to ride in (fair-wheel.js), the flamingos in the pond, the children and their maypole, two
// alpacas with a joke each.
import { THREE, slab, card, circlePts, paper, whiteEdge } from './kit.js';
import { ANIMALS2 } from './animals2.js';
import { CARDS3 } from './cards3.js';
import { LINES, SPOTS } from './fair.js';
import { teacups } from './fair-cups.js';
import { bigWheel } from './fair-wheel.js';
import { flamingo } from './critters2.js';
import { alpaca, children } from './candy.js';
import { hairdos, bubbleGum } from './candy-jokes.js';

const WATER = '#8fd0e0',
  PURPLE = '#9a5fe0';

export function garden(S, fair) {
  const { girl, sfx, root } = S,
    { canal: C, bridge: B } = LINES,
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
  const FLAMINGOS = ['kermisflamingo0', 'kermisflamingo1'],
    wheel = bigWheel(S, fair, n => {
      // (now and then one of them has had enough of the splashing)
      if (n % 3 === 1) birds[n % 2].later(0.1, 'flap');
    });
  // nobody walks on the water: column by column as wide as it is there, with the planks to the wheel left open
  {
    const [p0, p1, end] = wheel.planks,
      STEP = 0.4,
      edge = x => {
        const zs = [];
        POND.forEach(([ax, az], i) => {
          const [bx, bz] = POND[(i + 1) % POND.length];
          if (ax <= x !== bx <= x) zs.push(az + ((x - ax) / (bx - ax)) * (bz - az));
        });
        return zs.length ? [Math.min(...zs), Math.max(...zs)] : null;
      };
    for (let x = -26.8; x < C.x - C.half; x += STEP) {
      const e = edge(x);
      if (!e) continue;
      const z0 = e[0] + 0.1,
        z1 = x > p0 - STEP / 2 && x < p1 + STEP / 2 ? end : e[1] - 0.1,
        w = S.wall(x, (z0 + z1) / 2, STEP / 2, (z1 - z0) / 2);
      w.of = FLAMINGOS;
    }
  }

  /* ---------------- the flamingos: one with her legs, one with her neck ---------------- */
  const birds = [
      flamingo(S, -25.0, 8.0, FLAMINGOS[0], 'legs'),
      flamingo(S, -18.6, 8.2, FLAMINGOS[1], 'neck')
    ],
    ring = live(0, 0.03, 0);
  birds[0].pair(birds[1]);
  birds[1].pair(birds[0]);
  birds[1].f.face = -1;
  for (const r of [0.82, 0.55]) {
    const m = new THREE.Mesh(new THREE.RingGeometry(r, r + 0.07, 28).rotateX(-Math.PI / 2), paper('#f4fbfa'));
    m.userData.walkIn = true;
    ring.add(m);
  }
  ring.visible = false;
  root.add(ring);
  let wave = -1;
  birds[0].drops = birds[1].drops = ['#cfeaf0', '#ffffff', WATER];
  birds[0].splash = birds[1].splash = (x, z) => {
    const [ox, oz] = S.at([0, 0]);
    ring.position.set(x - ox, 0.035, z - oz);
    wave = 0;
  };

  /* ---------------- the maypole with the children round it: they come with the colours, before that there is a white pole ---------------- */
  const may = live();
  root.add(may);
  const dance = children(
    Object.create(S, { root: { value: may } }),
    mx,
    mz - 0.9,
    1.35,
    0.012
  );
  root.add(fair.twin(dance.pole));

  /* ---------------- two alpacas: one tries on hairdos, one blows bubble gum ---------------- */
  const wool = [
    alpaca(
      S,
      [
        // (off the way from the bridge)
        [-15.2, 22.8],
        [-15.5, 23.9]
      ],
      'kermisalpaca0',
      hairdos(S)
    ),
    alpaca(
      S,
      [
        [-15.6, 12.4],
        [-15.4, 11.2]
      ],
      'kermisalpaca1',
      bubbleGum(S)
    )
  ];
  wool[1].f.face = -1;
  /* ---------------- the teacups in the middle of the lawn; an alpaca comes along for a ride ---------------- */
  const cups = teacups(
    S,
    fair,
    wool.map(a => ({ f: a.f, free: () => !fair.white() }))
  );
  const PETS = [...birds.map(b => [b.f, ANIMALS2.flamingo]), ...wool.map(a => [a.f, CARDS3.alpaca])].map(([f, spec]) => ({
    f,
    spec,
    white: fair.blank(spec),
    is: null
  }));

  /* ---------------- the ribbon: from the grass past the bridge, round the teacups, past the pond, to the bow of the last parcel ---------------- */
  const line = new THREE.CatmullRomCurve3(
      [
        [-5.2, 20.1],
        [-7.2, 18.9],
        // (through the arch of the garden's gate, fair.js ARCH)
        [-8.8, 18.0],
        [-9.9, 16.8],
        [-11.6, 16.8],
        [-13.5, 17.0],
        [-15.4, 17.3],
        [-17.4, 18.3],
        [-20.0, 18.7],
        [-22.4, 17.5],
        [-23.4, 15.2],
        [-23.0, 12.8],
        [-23.4, 11.5],
        [-25.0, 11.6],
        [-26.4, 13.4],
        [-26.9, 14.8]
      ].map(([x, z]) => new THREE.Vector3(x, 0, z)),
      false,
      'centripetal'
    ),
    N = 64,
    pts = line.getSpacedPoints(N),
    // it begins on the grass past the bridge: nothing of it lies on the square or in the alley, she finds it when she looks round here
    // (the way before that still counts in fair.ribbon(), without a sound: fair-station.js walks by it)
    START = pts.findIndex(p => p.x < C.x - C.half - 1.4);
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
    g.name = 'lint';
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
    step(e) {
      const { dt } = e;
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
      wheel.step(e);
      cups.step(dt);
      may.visible = !white;
      for (const f of dance.kids) f.g.visible = !white;
      if (!white && here) {
        dance.step(e);
        for (const q of [...birds, ...wool]) if (!cups.has(q.f)) q.step(e);
      }
      if (wave >= 0) {
        wave += dt;
        ring.scale.setScalar(0.4 + wave * 1.3);
        if (wave > 1.1) wave = -1;
      }
      ring.visible = wave >= 0;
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
        // (she may cut a corner, or ride straight over the lawn: a long stretch ahead counts too, and nothing is ever left lying behind her)
        let far = i0;
        for (let i = i0; i <= Math.min(N, i0 + 30); i++) if (Math.hypot(pts[i].x - x, pts[i].z - z) < 1.6) far = i;
        if (far > i0) {
          fair.ribbon(far / N);
          if (far > START) sfx.tick();
          still = 0;
          if (far === N) {
            sfx.chime();
            S.confetti(girl.x, 1.2, girl.z, [PURPLE, '#ad78ee', '#fff6ea'], 16, undefined, 2.2);
          }
        }
        // (she stands about, here in the garden: it gives a tug, a wave that runs ahead along it)
        still = x < C.x - C.half ? still + dt : 0;
        if (still > 7) {
          still = 3;
          tug = 0.001;
          sfx.swish();
        }
        ball.position.set(x + 0.32 * (girl.face || 1), (girl.y || 0) + (girl.lift || 0) + 0.55, z + 0.18);
        ball.scale.setScalar(0.09 + 0.17 * Math.max(0, (fair.ribbon() * N - START) / (N - START)));
        ball.rotation.z = -fair.ribbon() * 30;
      }
      if (tug > 0) tug = tug > 1.6 ? 0 : tug + dt;
      strips.forEach((g, i) => {
        g.visible = out && i >= Math.max(i0, START);
        const w = tug > 0 ? Math.max(0, 1 - Math.abs(i - Math.max(i0, START) - tug * 34) / 4) : 0;
        g.position.y = g.userData.y + w * 0.32;
      });
      ball.visible = out && here && fair.ribbon() * N > START && !S.playing();
    },
    toys: {
      lintje: { state: () => ({ ribbon: +fair.ribbon().toFixed(2), bridge: +(down ?? 0).toFixed(2) }) },
      kopjes: cups.toy,
      kermisrad: { state: wheel.state, ride: wheel.ride, shove: wheel.shove },
      kermismeiboom: { state: dance.state },
      kermisflamingos: { state: () => birds.map(b => b.state()) },
      kermisalpacas: { state: () => wool.map(a => a.state()) }
    },
    spots: { theekopjes: [SPOTS.carousel[0], 0.9, SPOTS.carousel[1] + 1.7], reuzenrad: [SPOTS.wheel[0], 3.5, SPOTS.wheel[1]] }
  };
}
