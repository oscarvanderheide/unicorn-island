// The thread of the adventure: what belongs to the story and not to one island.
//   EGG      the unicorn's egg, a card: 0 whole, 1 cracked, 2 open with a horn and two ears peeping out, 3 the empty shell
//   dream    the dream the sisters share at the very start: a cloud above their beds in which the egg hatches (hatchegg.js). Then it is morning, and the egg is somewhere to be found (the cave in the forest: set-hol.js)
// The stage keeps where the story stands (S.quest.stage: 'dream', 'zoek' = looking for the egg, 'baby' = the unicorn is
// with her). A start by a direct link (?set=...) is at 'baby', so every island can be looked at with the unicorn there.
import { THREE, paper, card, circlePts } from './kit.js';
import { FIGS, coat } from './figures.js';
import { P, piece, ink } from './cut.js';
import { HATCHEGG, LEAP, LEAP_DOWN, POSES as SHELLS, SHOWS, eggShell, hatcher } from './hatchegg.js';

const OVAL = (cx, cy, rx, ry, n = 26, top = 1) => {
  const p = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283,
      s = Math.sin(a);
    p.push([cx + Math.cos(a) * rx * (s < 0 ? 0.86 + 0.14 * (1 + s) : 1), cy + s * ry * (s < 0 ? top : 1)]);
  }
  return p;
};
const ZIG = [
  [30, 78],
  [42, 70],
  [52, 80],
  [62, 68],
  [72, 80],
  [82, 70],
  [92, 78]
];
export const EGG = {
  w: 124,
  h: 150,
  frames: 4,
  size: 0.56,
  thing: true,
  draw(g, f) {
    // (its spots in the colours of the baby inside: every round's egg is another baby, figures.js COATS)
    const u = coat(),
      shell = '#fbf5ea',
      spot = [u.pink, u.lilac, u.mint, u.markCol || u.horn];
    if (f < 2) {
      eggShell(g, u, f);
      return;
    }
    // the lower half of the shell, its edge broken in points
    const low = [
      [22, 92],
      ...ZIG.map(([x, y]) => [x, y + 16]),
      [102, 92],
      [100, 110],
      [90, 128],
      [62, 138],
      [34, 128],
      [24, 110]
    ];
    if (f === 2) {
      piece(g, u.body, P(OVAL(62, 74, 26, 24, 18))); // a little head
      piece(
        g,
        u.horn,
        P([
          [56, 54],
          [62, 22],
          [68, 54]
        ]),
        0.5
      ); // the horn
      piece(
        g,
        u.body,
        P([
          [38, 60],
          [42, 42],
          [52, 58]
        ]),
        0.5
      );
      piece(
        g,
        u.body,
        P([
          [86, 60],
          [82, 42],
          [72, 58]
        ]),
        0.5
      );
      piece(g, u.pink, P(OVAL(50, 52, 8, 6, 10)), 0.4); // a tuft of mane
      ink(g, '#43363a', P(OVAL(52, 76, 3.4, 3.4, 10)));
      ink(g, '#43363a', P(OVAL(72, 76, 3.4, 3.4, 10)));
      ink(g, '#f4a6c4', P(OVAL(46, 84, 5, 3.4, 10)));
      ink(g, '#f4a6c4', P(OVAL(78, 84, 5, 3.4, 10)));
    }
    piece(g, shell, P(low));
    [
      [44, 112, 6],
      [78, 116, 7],
      [62, 126, 5]
    ].forEach(([x, y, r], i) => ink(g, spot[i % 4], P(OVAL(x, y, r, r, 12))));
  }
};

/** The dream: built in the bedroom (set-huis.js). `at`: [x, y, z] in the set's measure, where the cloud hangs; `heads()`:
 *  over each sleeper's head in the world (x her head, y the top of her drawing), for the puffs to end just above. Gives back
 *  { start(done), step(dt), on() }. All cut paper (Oscar: "the dream should have paper egg/unicorn not 3d"): a cloud cut
 *  from pale card with two little puffs leading down to the sleepers; on it the egg's own card wobbles, cracks and opens,
 *  and the baby unicorn's own card hops out. Then the cloud folds away and `done` is called. */
export function dream(S, at, heads = null) {
  const g = new THREE.Group();
  g.position.set(...at);
  g.visible = false;
  g.userData.live = true;
  S.root.add(g);
  const lit = c => paper(c, { extra: { emissive: c, emissiveIntensity: 0.55 } });
  // a soft cloud like Oscar's picture: big round bumps all the way round, three on top, one each side, three underneath
  const PUFFS = [
    [0, 0.3, 0.52],
    [-0.6, 0.2, 0.46],
    [0.6, 0.2, 0.46],
    [-1.08, -0.02, 0.42],
    [1.08, -0.02, 0.42],
    [-0.58, -0.3, 0.44],
    [0, -0.36, 0.46],
    [0.58, -0.3, 0.44],
    [0, 0, 0.6]
  ];
  const cloud = () => {
    const p = [];
    for (let i = 0; i < 90; i++) {
      const a = (i / 90) * 6.283,
        dx = Math.cos(a),
        dy = Math.sin(a);
      let r = 0;
      for (const [cx, cy, cr] of PUFFS) {
        const b = dx * cx + dy * cy,
          c = cx * cx + cy * cy - cr * cr,
          d = b * b - c;
        if (d >= 0) r = Math.max(r, b + Math.sqrt(d));
      }
      p.push([dx * r, dy * r]);
    }
    return p;
  };
  {
    const back = card(
      cloud().map(([x, y]) => [x * 1.05, y * 1.1]),
      0.03,
      lit('#fbf7ee')
    );
    back.position.set(0, -0.1, -0.05);
    g.add(back);
    const front = card(cloud(), 0.03, lit('#bfcdf0'));
    front.position.set(0, -0.1, -0.02);
    g.add(front);
  }
  // little puffs down to each sleeper: they share it. Each trail starts under the cloud's side and steps down to just over
  // that sleeper's head, wherever it lies (Oscar 2026-12-07: they were at fixed spots, "kinda misplaced, especially for kid
  // on the left")
  const R = [0.13, 0.09, 0.06],
    trails = [-1, 1].map(side =>
      R.map((r, i) => {
        const p = new THREE.Group(),
          b = card(circlePts(r + 0.025, 3, 16), 0.03, lit('#fbf7ee')),
          f = card(circlePts(r, 3, 16), 0.03, lit('#bfcdf0'));
        b.position.z = -0.05;
        f.position.z = -0.02;
        p.add(b, f);
        p.position.set(side * [1.42, 1.72, 1.95][i], [-0.62, -0.76, -0.86][i], 0);
        g.add(p);
        return p;
      })
    );
  const v = new THREE.Vector3();
  const aim = () => {
    const hs = (heads && heads()) || [];
    if (hs.length !== 2) return;
    hs.sort((a, b) => a.x - b.x).forEach((h, s) => {
      // (the head in the cloud's own measure: its set's measure, less where the cloud hangs. `h` is over her head: her head
      // across, and as high as the top of her drawing; that card has an empty edge round her of about 0.2, so the last puff
      // hangs a little into it: just over her hair, never in it)
      g.parent.worldToLocal(v.copy(h)).sub(g.position);
      const side = s ? 1 : -1,
        x0 = side * 1.32,
        y0 = -0.66,
        x1 = v.x - side * 0.2,
        y1 = v.y + R[2] - 0.12;
      trails[s].forEach((p, i) => {
        const k = [0, 0.5, 1][i];
        p.position.x = x0 + (x1 - x0) * k;
        p.position.y = y0 + (y1 - y0) * k;
      });
    });
  };
  const egg = S.figure('droomei', HATCHEGG),
    eggBack = S.figure('droomei-achter', HATCHEGG),
    baby = S.figure('droomeenhoorn', FIGS.baby),
    [wx, wz] = S.at([at[0], at[2]]),
    BABY = 0.92, // (as big as the one that looks out of the shell)
    // when it knocks for the first time, when she is out, when the cloud folds up
    KNOCK = 1.7,
    OUT = KNOCK + SHOWS.dream.out,
    FOLD = OUT + LEAP + 1.7,
    // the hatching itself is the nest's (hatchegg.js), only shorter
    hatch = hatcher(egg, {
      unit: 0.56 / 150,
      add: m => S.world(m),
      sfx: S.sfx,
      lit: 0.55,
      back: 0.05,
      dim: 0.7,
      floor: () => -0.12,
      behind: eggBack
    });
  for (const f of [egg, eggBack, baby]) {
    f.g.visible = false;
    f.z = wz + 0.08;
    f.thing = true;
  }
  egg.g.scale.setScalar(1.75);
  baby.g.scale.setScalar(BABY);
  const glow = f => {
    if (f.mat.emissiveMap !== f.mat.map) {
      f.mat.emissiveMap = f.mat.map;
      f.mat.emissive.set('#ffffff');
      f.mat.emissiveIntensity = 0.5;
      f.mat.needsUpdate = true;
    }
  };
  const dark = f => {
    f.mat.emissive.set('#000000');
    f.mat.emissiveMap = null;
    f.mat.emissiveIntensity = 1;
    f.mat.needsUpdate = true;
  };
  let t = -1,
    done = null,
    popped = false,
    todo = 0; // (the egg's drawings, made ahead one a frame: made when first shown, each held the film up)
  egg.act = tick => {
    egg.setFrame(hatch.frame());
    if (t >= 0) glow(egg);
    egg.tilt = t > 0.9 && t < KNOCK ? Math.sin(tick * 0.9) * 0.08 : hatch.tilt();
  };
  eggBack.act = () => {
    eggBack.setFrame(SHELLS.indexOf('back'));
    if (t >= 0) glow(eggBack);
  };
  baby.act = () => {
    baby.setFrame(0);
    if (t >= 0) glow(baby);
  };
  return {
    on: () => t >= 0,
    start(fn) {
      t = 0;
      done = fn;
      popped = false;
      egg.g.scale.setScalar(1.75);
      hatch.clear();
      hatch.set('whole');
      g.visible = true;
      g.scale.setScalar(0.01);
      aim();
    },
    step(dt) {
      if (t < 0) return;
      t += dt > 0 ? Math.min(dt, 0.05) : 0;
      aim();
      const k = t < 0.9 ? t / 0.9 : t > FOLD ? Math.max(0, 1 - (t - FOLD) / 0.7) : 1;
      g.scale.setScalar(Math.max(0.01, k * (1 + Math.sin(t * 1.3) * 0.015)));
      // the egg wobbles, there is a knock, a crack runs through it, somebody looks out ... and out she hops, over the edge of
      // the shell (Oscar, 2026-12-24, on the old egg that burst in confetti: "very childish")
      if (t >= KNOCK && t - dt < KNOCK && !hatch.on()) hatch.start('dream');
      if (todo < SHELLS.length) egg.prime(todo++);
      else if (todo++ === SHELLS.length) eggBack.prime(SHELLS.indexOf('back'));
      hatch.step(dt);
      egg.x = wx;
      egg.floatY = egg.y = at[1] - 0.6;
      if (t >= OUT && !popped) {
        popped = true;
        hatch.leap(baby, [wx + 0.42, at[1] - 0.55, wz + 0.2], BABY, -1);
        glow(baby);
        S.sfx.hop();
      }
      const left = 1 - Math.max(0, Math.min(1, (t - OUT - LEAP_DOWN - 0.1) / 0.5)); // (the empty shell folds away behind her)
      egg.g.scale.setScalar(1.75 * Math.max(0.01, left));
      egg.g.visible = k > 0.6 && left > 0.02;
      baby.g.visible = popped && k > 0.05;
      baby.with = egg;
      if (popped && !hatch.leaping()) {
        // two small hops, back to the middle of the cloud; and with the cloud she folds away
        const hop = at => Math.max(0, Math.min(1, (t - OUT - LEAP - at) / 0.5)),
          [a, b] = [hop(0.1), hop(0.7)];
        baby.x = wx + 0.42 - 0.21 * (a + b);
        baby.floatY = baby.y = at[1] - 0.55 * k + 0.8 * (a * (1 - a) + b * (1 - b));
        baby.g.scale.setScalar(Math.max(0.01, BABY * k));
      }
      if (t > FOLD + 0.7) {
        t = -1;
        hatch.stop();
        hatch.clear();
        hatch.step(9);
        g.visible = egg.g.visible = eggBack.g.visible = baby.g.visible = false;
        dark(egg);
        dark(eggBack);
        dark(baby);
        if (done) done();
      }
    }
  };
}
