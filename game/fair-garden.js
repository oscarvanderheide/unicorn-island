// The garden over the bridge (docs/islands/regenboog-fair-plan.md, step 15): the canal and its bridge, the pond with the big wheel standing in it, the teacups on the lawn, the maypole.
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

const WATER = '#8fd0e0';

/** the big wheel's water */
export const POND = [
  [LINES.canal.x - LINES.canal.half, 3.6],
  [-16.6, 3.2],
  [-19.4, 3.2],
  [-21.8, 3.7],
  [-23.2, 5.0],
  [-23.5, 7.2],
  [-22.8, 9.2],
  [-20.4, 10.2],
  [-17.6, 9.8],
  [-16.0, 9.0],
  [LINES.canal.x - LINES.canal.half, 9.2]
];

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
  // (a pale bank under it, a step wider)
  const wide = POND.map(([x, z]) => {
    const dx = x + 19,
      dz = z - 6.6,
      l = Math.hypot(dx, dz) || 1;
    return [x > -15 ? x : x + (dx / l) * 0.35, z + (dz / l) * 0.3];
  });
  root.add(slab(wide, 0.012, 0.012, paper('#e9dcb4'), whiteEdge));
  root.add(slab(rect(C.x - C.half - 0.25, C.z0, C.x + C.half + 0.25, C.z1), 0.012, 0.012, paper('#e9dcb4'), whiteEdge));
  root.add(slab(POND, 0.022, 0.012, paper(WATER), whiteEdge));
  root.add(slab(rect(C.x - C.half, C.z0, C.x + C.half, C.z1), 0.022, 0.012, paper(WATER), whiteEdge));

  /* ---------------- the bridge: it stands upright on the far bank until the two of them are out of their parcels, then folds down over the water ---------------- */
  const bridge = live(C.x - C.half - 0.35, 0.03, B.z),
    LONG = C.half * 2 + 0.7;
  bridge.userData.walkIn = true;
  for (let i = 0; i < 7; i++) {
    const a = (i * LONG) / 7;
    bridge.add(
      slab(
        rect(a + 0.02, -B.wide / 2, a + LONG / 7 - 0.02, B.wide / 2),
        0.03,
        0.06,
        paper(i % 2 ? '#e8a25a' : '#dd9048'),
        whiteEdge
      )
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
    for (let x = -23.4; x < C.x - C.half; x += STEP) {
      const e = edge(x);
      if (!e) continue;
      const z0 = e[0] + 0.1,
        z1 = x > p0 - STEP / 2 && x < p1 + STEP / 2 ? end : e[1] - 0.1,
        w = S.wall(x, (z0 + z1) / 2, STEP / 2, (z1 - z0) / 2);
      // (and over the water into the wheel's seats: fair-wheel-guests.js)
      w.of = [...FLAMINGOS, 'gast-olifant', 'gast-nijlpaard', 'gast-giraf'];
    }
  }

  /* ---------------- the flamingos: one with her legs, one with her neck ---------------- */
  const birds = [flamingo(S, -22.4, 8.2, FLAMINGOS[0], 'legs'), flamingo(S, -16.4, 7.6, FLAMINGOS[1], 'neck')],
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
  const dance = children(Object.create(S, { root: { value: may } }), mx, mz - 0.9, 1.35, 0.012);
  root.add(fair.twin(dance.pole));

  /* ---------------- two alpacas: one tries on hairdos, one blows bubble gum ---------------- */
  const wool = [
    alpaca(
      S,
      [
        [-22.0, 22.8],
        [-21.4, 23.8]
      ],
      'kermisalpaca0',
      hairdos(S)
    ),
    alpaca(
      S,
      [
        [-17.0, 13.0],
        [-17.6, 13.8]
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
  const PETS = [...birds.map(b => [b.f, ANIMALS2.flamingo]), ...wool.map(a => [a.f, CARDS3.alpaca])].map(
    ([f, spec]) => ({
      f,
      spec,
      white: fair.blank(spec),
      is: null
    })
  );

  let down = null;
  return {
    step(e) {
      const { dt } = e;
      const white = fair.white(),
        here = S.where() === 'regenboog';
      // the bridge
      const want = fair.gate('bridge') ? 0 : 1.42;
      if (down !== null && down > 0.05 && want === 0 && down - (down - want) * Math.min(1, dt * 2.2) <= 0.05 && here)
        sfx.thud();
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
    },
    toys: {
      tuinbrug: { state: () => ({ bridge: +(down ?? 0).toFixed(2) }) },
      kopjes: cups.toy,
      kermisrad: { state: wheel.state, ride: wheel.ride, leave: wheel.leave, trick: wheel.trick, shove: wheel.shove },
      kermismeiboom: { state: dance.state },
      kermisflamingos: { state: () => birds.map(b => b.state()) },
      kermisalpacas: { state: () => wool.map(a => a.state()) }
    },
    spots: {
      theekopjes: [SPOTS.carousel[0], 0.9, SPOTS.carousel[1] + 1.7],
      reuzenrad: [SPOTS.wheel[0], 3.5, SPOTS.wheel[1]]
    }
  };
}
