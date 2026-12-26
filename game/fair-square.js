// The square of the fair (docs/islands/regenboog-fair-plan.md, steps 6 and 14): the ring of fronts, the merry-go-round, everybody
// who stands there blank and white until the surprise. STAND-INS: plain fronts, a disc with four horses, four figures.
import { THREE, card, slab, circlePts, paper, whiteEdge } from './kit.js';
import { ANIMALS2 } from './animals2.js';
import { ANIMALS } from './animals.js';
import { CARDS3 } from './cards3.js';
import { LINES, SPOTS } from './fair.js';

export function square(S, fair) {
  const { sfx, root } = S,
    F = LINES.fronts;
  /* the fronts: five along the north, and the row between square and workshop with the stage door in it */
  const COL = ['#e98f8f', '#8fc3e0', '#f2d86b', '#8fd0c2', '#c9b4ee'];
  const w = (F.x - F.west) / 5;
  COL.forEach((c, i) => {
    const g = new THREE.Group(),
      h = [3.2, 3.8, 4.8, 3.6, 3.3][i];
    g.add(
      card(
        [
          [-w / 2 + 0.06, 0],
          [w / 2 - 0.06, 0],
          [w / 2 - 0.06, h * 0.8],
          [0, h],
          [-w / 2 + 0.06, h * 0.8]
        ],
        0.14,
        paper(c),
        whiteEdge
      )
    );
    const awning = card(
      [
        [-w * 0.36, 0],
        [w * 0.36, 0],
        [w * 0.3, 0.7],
        [-w * 0.3, 0.7]
      ],
      0.1,
      paper('#fbf5ea'),
      whiteEdge
    );
    awning.position.set(0, h * 0.42, 0.14);
    g.add(awning);
    g.position.set(F.west + w * (i + 0.5), 0, F.north);
    root.add(g, fair.twin(g));
  });
  const side = new THREE.Group();
  for (const [a, b] of [
    [F.north, SPOTS.stage[1] - LINES.stage.wide / 2],
    [SPOTS.stage[1] + LINES.stage.wide / 2, LINES.wall.z - 0.6]
  ])
    side.add(
      slab(
        [
          [F.x - 0.12, a],
          [F.x + 0.12, a],
          [F.x + 0.12, b],
          [F.x - 0.12, b]
        ],
        2.6,
        2.6,
        paper('#f2b8a0'),
        whiteEdge
      )
    );
  root.add(side, fair.twin(side));
  // the stage door: flat over the gap while it is shut, standing open along the row after that
  const stage = new THREE.Group();
  stage.userData.live = true;
  stage.position.set(F.x, 0, SPOTS.stage[1] - LINES.stage.wide / 2);
  stage.add(
    slab(
      [
        [-0.06, 0],
        [0.06, 0],
        [0.06, LINES.stage.wide],
        [-0.06, LINES.stage.wide]
      ],
      1.9,
      1.9,
      paper('#e8b84e'),
      whiteEdge
    )
  );
  root.add(stage);

  /* the merry-go-round */
  const [cx, cz] = SPOTS.carousel,
    wheel = new THREE.Group(),
    disc = slab(circlePts(2.3, 841), 0.22, 0.22, paper('#8fd0c2'), whiteEdge),
    roof = new THREE.Mesh(new THREE.ConeGeometry(2.7, 1.3, 12), paper('#e98f8f'));
  roof.position.y = 3.35;
  roof.castShadow = true;
  wheel.add(disc, roof);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2,
      pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.6, 6), paper('#e6c25e')),
      horse = card(circlePts(0.45, 842 + i), 0.1, paper(COL[i]), whiteEdge);
    pole.position.set(Math.cos(a) * 1.7, 1.45, Math.sin(a) * 1.7);
    horse.position.set(Math.cos(a) * 1.7, 1.1, Math.sin(a) * 1.7);
    horse.rotation.y = -a + Math.PI / 2;
    wheel.add(pole, horse);
  }
  wheel.position.set(cx, 0, cz);
  const wheelWhite = fair.twin(wheel);
  root.add(wheel, wheelWhite);
  S.solid({ x: cx, z: cz, r: 2.4 });
  let push = 0,
    turn = 0;
  const tapWheel = () => {
    push = 1;
    sfx.chime();
  };
  S.tap(wheel, tapWheel, 'kermismolen');
  S.tap(wheelWhite, tapWheel);

  /* everybody who waits for the surprise */
  const PEOPLE = [
    [ANIMALS2.flamingo, -10.2, 11.0],
    [CARDS3.alpaca, -9.4, 23.2],
    [ANIMALS.varken, 3.8, 20.6],
    [ANIMALS.hert, 3.4, 10.2]
  ].map(([spec, x, z], i) => {
    const f = S.figure('kermisgast' + i, spec);
    [f.x, f.z] = S.at([x, z]);
    const white = fair.blank(spec);
    f.onTap = () => {
      f.hopV = fair.white() ? 0.6 : 2.2;
      sfx.giggle();
    };
    return { f, spec, white, is: null };
  });

  return {
    step({ dt }) {
      push = Math.max(0, push - dt * 0.4);
      const v = fair.white() ? push * 1.5 : 0.7 + push;
      turn += v * dt;
      wheel.rotation.y = wheelWhite.rotation.y = turn;
      stage.rotation.y += ((fair.gate('stage') ? 1.6 : 0) - stage.rotation.y) * Math.min(1, dt * 3);
      const w = fair.white();
      for (const p of PEOPLE)
        if (p.is !== w) {
          p.is = w;
          p.f.become(w ? p.white : p.spec);
        }
    },
    toys: { plein: { state: () => ({ turn: +turn.toFixed(2), white: fair.white() }) } },
    spots: { kermismolen: [cx, 1.4, cz + 1.7] }
  };
}
