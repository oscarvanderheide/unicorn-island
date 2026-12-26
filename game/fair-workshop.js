// The workshop behind the fronts (docs/islands/regenboog-fair-plan.md, steps 8 to 12): paint, her own prints on the big sheet, the roll,
// too big, the potion, and she carries it off. STAND-INS: three puddles, dots for prints, a drum for the roll, one tap for the potion.
import { THREE, slab, blob, circlePts, paper, whiteEdge } from './kit.js';
import { SPOTS, standIn } from './fair.js';

const PAINT = ['#8fc3e0', '#e98f8f', '#f2d86b'],
  // the sheet, 6 by 4 steps
  WIDE = 6,
  DEEP = 4,
  ENOUGH = 8;

export function workshop(S, fair) {
  const { girl, sfx, root } = S,
    [sx, sz] = SPOTS.sheet;
  const rect = (x0, z0, x1, z1) => [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1]
  ];
  standIn(S, SPOTS.shed[0], SPOTS.shed[1], 4, 3, '#b98f68');
  // paint, spilt right on the way from the stage door to the sheet
  const PUDDLES = PAINT.map((c, i) => [9.9 + (i % 2) * 0.7, sz + 2.6 - i * 1.7, c]);
  PUDDLES.forEach(([x, z, c], i) => root.add(slab(blob(x, z, 0.75, 0.55, 851 + i, 28), 0.024, 0.01, paper(c), whiteEdge)));
  PAINT.forEach((c, i) =>
    root.add(slab(circlePts(0.35, 855 + i).map(([x, z]) => [x + 13 + i * 2, z + SPOTS.tins[1]]), 0.5, 0.5, paper(c), whiteEdge))
  );
  const sheet = new THREE.Group();
  sheet.userData.live = true;
  sheet.add(slab(rect(sx - WIDE / 2, sz - DEEP / 2, sx + WIDE / 2, sz + DEEP / 2), 0.03, 0.012, paper('#fbf8f0'), whiteEdge));
  root.add(sheet);
  const dots = Array.from({ length: 60 }, () => {
    const m = new THREE.Mesh(new THREE.CircleGeometry(0.17, 14), paper(PAINT[0]));
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.04;
    m.visible = false;
    sheet.add(m);
    return m;
  });
  const showDots = () => {
    const list = fair.prints();
    dots.forEach((m, i) => {
      const p = list[i];
      m.visible = !!p;
      if (!p) return;
      m.position.x = sx + (p[0] - 0.5) * WIDE;
      m.position.z = sz + (p[1] - 0.5) * DEEP;
      m.material = paper(p[4]);
    });
  };
  // the horse on its pole
  standIn(S, SPOTS.horse[0], SPOTS.horse[1], 0.9, 1.3, '#f6b7c6', {
    name: 'losspaard',
    tap: () => sfx.neigh()
  });

  /* the roll: a drum in her own paper. In her arms from 'small' on, until the fairy has it */
  const roll = new THREE.Group(),
    drum = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 1.9, 20), [fair.sheet, whiteEdge, whiteEdge]);
  drum.rotation.z = Math.PI / 2;
  drum.position.y = 0.5;
  drum.castShadow = true;
  roll.add(drum);
  roll.userData.live = roll.userData.tapWhenVisible = roll.userData.walkIn = true;
  roll.visible = false;
  root.add(roll);
  let foot = null,
    walked = 0,
    from = [0, 0],
    size = 1,
    shrink = -1;
  const rollUp = () => {
    if (fair.at() !== 'asked' || fair.prints().length < ENOUGH) return;
    sfx.whoosh();
    fair.go('paper');
  };
  const potion = () => {
    if (fair.at() !== 'paper' || shrink >= 0) return;
    const [x, z] = S.at([sx - 2, sz]);
    S.walkThen(
      x,
      z + 1.1,
      () => {
        shrink = 0;
        sfx.chime();
      },
      1.6
    );
  };
  // (never a tap on the sheet itself: a finger there is where she walks to. Its edge curls up when there are prints enough)
  const curl = new THREE.Group(),
    lip = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, DEEP, 18), [fair.sheet, whiteEdge, whiteEdge]);
  lip.rotation.x = Math.PI / 2;
  lip.position.y = 0.24;
  lip.castShadow = true;
  curl.add(lip);
  curl.position.set(sx - WIDE / 2, 0, sz);
  curl.userData.live = curl.userData.tapWhenVisible = curl.userData.walkIn = true;
  curl.visible = false;
  root.add(curl);
  S.tap(curl, rollUp, 'vel');
  S.tap(roll, potion, 'rol');

  let seen = -1;
  return {
    step({ dt }) {
      const at = fair.at(),
        here = S.where() === 'regenboog';
      sheet.visible = !fair.past('paper');
      curl.visible = at === 'asked' && fair.prints().length >= ENOUGH;
      if (fair.prints().length !== seen) {
        seen = fair.prints().length;
        showDots();
      }
      // paint under her shoes, and prints where she walks on the sheet
      if (here && at === 'asked' && !S.playing()) {
        const [ox, oz] = S.at([0, 0]),
          x = girl.x - ox,
          z = girl.z - oz;
        for (const [px, pz, c] of PUDDLES)
          if (Math.hypot(x - px, (z - pz) * 1.3) < 0.8 && foot !== c) {
            foot = c;
            sfx.blub();
          }
        const on = Math.abs(x - sx) < WIDE / 2 && Math.abs(z - sz) < DEEP / 2;
        walked = Math.hypot(x - from[0], z - from[1]);
        if (on && walked > 0.6) {
          from = [x, z];
          const u = (x - sx) / WIDE + 0.5,
            v = (z - sz) / DEEP + 0.5,
            a = Math.atan2(girl.dirZ || 0, girl.dirX || 1);
          // (no paint yet: the blue tin was the nearest)
          fair.prints([...fair.prints(), [+u.toFixed(3), +v.toFixed(3), +a.toFixed(2), 0, foot || PAINT[0]]]);
          sfx.tick();
          if (fair.prints().length >= ENOUGH + 6) rollUp();
        }
      }
      // three drops, three sizes
      if (shrink >= 0) {
        const was = Math.floor(shrink / 0.6);
        shrink += dt;
        const n = Math.min(3, Math.floor(shrink / 0.6));
        if (n > was) sfx.pop();
        size = 1 - 0.2 * n;
        if (shrink > 2.2) {
          shrink = -1;
          fair.go('small');
        }
      } else size = at === 'small' ? 0.4 : 1;
      const held = at === 'small' && here;
      roll.visible = at === 'paper' || held;
      roll.scale.setScalar(size);
      if (held) {
        const [ox, oz] = S.at([0, 0]);
        roll.position.set(girl.x - ox, (girl.y || 0) + (girl.lift || 0) + 0.35, girl.z - oz + 0.16);
      } else roll.position.set(sx - 2, 0, sz);
    },
    toys: { werkplaats: { state: () => ({ foot, size: +size.toFixed(1), prints: fair.prints().length }), rollUp } },
    spots: { vel: [sx - WIDE / 2, 0.24, sz], rol: [sx - 2, 0.6, sz] }
  };
}
