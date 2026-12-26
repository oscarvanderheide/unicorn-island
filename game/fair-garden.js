// The garden over the bridge (docs/islands/regenboog-fair-plan.md, step 15): the bridge, the canal, the purple ribbon she winds up on
// her way to the station, the wheel, the pond, the maypole. STAND-INS: flat water, a wheel that turns, a pole.
import { THREE, slab, blob, circlePts, card, paper, whiteEdge } from './kit.js';
import { LINES, SPOTS } from './fair.js';

export function garden(S, fair) {
  const { girl, sfx, root } = S,
    { canal: C, bridge: B } = LINES;
  const rect = (x0, z0, x1, z1) => [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1]
  ];
  root.add(slab(rect(C.x - C.half, C.z0, C.x + C.half, C.z1), 0.012, 0.01, paper('#8fc7d6'), whiteEdge));
  root.add(slab(blob(SPOTS.wheel[0], SPOTS.wheel[1], 4.2, 2.4, 861), 0.012, 0.01, paper('#8fc7d6'), whiteEdge));
  /* the bridge: stands upright on the far bank until the ribbon, then lies down over the water */
  const bridge = new THREE.Group();
  bridge.userData.live = bridge.userData.walkIn = true;
  bridge.position.set(C.x - C.half - 0.1, 0.03, B.z);
  bridge.add(slab(rect(0, -B.wide / 2, C.half * 2 + 0.2, B.wide / 2), 0.02, 0.05, paper('#e98f8f'), whiteEdge));
  root.add(bridge);
  /* the big wheel, and the maypole */
  const wheel = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const s = card(
      [
        [-2.7, -0.05],
        [2.7, -0.05],
        [2.7, 0.05],
        [-2.7, 0.05]
      ],
      0.06,
      paper('#f2ca62'),
      whiteEdge
    );
    s.rotation.z = (i * Math.PI) / 4;
    wheel.add(s);
  }
  for (let i = 0; i < 8; i++) {
    const c = card(circlePts(0.36, 870 + i), 0.12, paper(['#e98f8f', '#8fc3e0', '#8fd0c2', '#c9b4ee'][i % 4]), whiteEdge),
      a = (i * Math.PI) / 4;
    c.position.set(Math.cos(a) * 2.7, Math.sin(a) * 2.7, 0.05);
    wheel.add(c);
  }
  wheel.position.set(SPOTS.wheel[0], 3.3, SPOTS.wheel[1] - 0.6);
  const wheelWhite = fair.twin(wheel);
  root.add(wheel, wheelWhite);
  const pole = new THREE.Group();
  pole.add(
    card(
      [
        [-0.07, 0],
        [0.07, 0],
        [0.07, 3.4],
        [-0.07, 3.4]
      ],
      0.1,
      paper('#fbf5ea'),
      whiteEdge
    )
  );
  pole.position.set(...[SPOTS.maypole[0], 0, SPOTS.maypole[1] - 1.2]);
  root.add(pole, fair.twin(pole));

  /* the ribbon on the ground: from the fairy, over the bridge, round the maypole, past the pond to the station */
  const line = new THREE.CatmullRomCurve3(
      [
        [-6.6, 20.4],
        [-9.4, 18.6],
        [-13.5, 17],
        [-17.0, 18.0],
        [-20.0, 18.6],
        [-22.4, 17.0],
        [-21.8, 14.2],
        [-22.4, 11.4],
        [-25.0, 11.8],
        [-26.2, 13.8]
      ].map(([x, z]) => new THREE.Vector3(x, 0.05, z))
    ),
    N = 60,
    pts = line.getSpacedPoints(N);
  const strips = [];
  for (let i = 0; i < N; i++) {
    const a = pts[i],
      b = pts[i + 1],
      m = new THREE.Mesh(new THREE.BoxGeometry(a.distanceTo(b) + 0.06, 0.02, 0.2), paper('#8a5fd0'));
    m.position.copy(a).lerp(b, 0.5);
    m.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x);
    m.receiveShadow = true;
    const g = new THREE.Group();
    g.userData.live = g.userData.walkIn = true;
    g.add(m);
    g.visible = false;
    root.add(g);
    strips.push(g);
  }
  const ball = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), paper('#8a5fd0'));
  ball.castShadow = true;
  ball.visible = false;
  ball.userData.live = ball.userData.walkIn = true;
  root.add(ball);
  let turn = 0,
    down = null;
  return {
    step({ dt }) {
      turn += dt * (fair.white() ? 0 : 0.35);
      wheel.rotation.z = wheelWhite.rotation.z = turn;
      const want = fair.gate('bridge') ? 0 : 1.45;
      down = down === null ? want : down + (want - down) * Math.min(1, dt * 2.5);
      bridge.rotation.z = down;
      const at = fair.at(),
        out = at === 'ribbon',
        i0 = Math.round(fair.ribbon() * N);
      strips.forEach((g, i) => (g.visible = out && i >= i0));
      if (out && S.where() === 'regenboog' && !S.playing()) {
        const [ox, oz] = S.at([0, 0]),
          x = girl.x - ox,
          z = girl.z - oz;
        // (a little ahead is enough: she may cut a corner, and nothing is ever left lying behind her)
        let far = i0;
        for (let i = i0; i <= Math.min(N, i0 + 14); i++) if (Math.hypot(pts[i].x - x, pts[i].z - z) < 1.5) far = i;
        if (far > i0) {
          fair.ribbon(far / N);
          sfx.tick();
        }
        ball.position.set(x + 0.3, (girl.y || 0) + 0.62, z + 0.16);
        ball.scale.setScalar(0.07 + 0.15 * fair.ribbon());
      }
      ball.visible = out && fair.ribbon() > 0.02;
    },
    toys: { lintje: { state: () => ({ ribbon: fair.ribbon(), bridge: +(down ?? 0).toFixed(2) }) } }
  };
}
