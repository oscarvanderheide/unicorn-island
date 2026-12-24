// The long table in the meadow's farmyard. The baker stands at it, empty, and thinks of a cake. The one she bakes at the
// farmhouse door (bakeui.js) stays there, to be eaten bite by bite. A tap on him or on his table, and she fetches it and sets it
// before him: he is glad, and there too every tap on it is a bite.
import { THREE, paper, slab } from './kit.js';
import { bubbleOver } from './bubble.js';
import { drawCake } from './bakeui.js';

const WISH = {
  w: 220,
  h: 250,
  draw: g =>
    drawCake(
      g,
      {
        layers: [0, 2],
        icing: 0,
        tops: [
          ['kers', 88, 108],
          ['kaars', 110, 100],
          ['kers', 132, 108]
        ]
      },
      true
    )
};

export function yardFeast(S, o) {
  const { girl, sfx } = S,
    [tx, tz] = o.at,
    [wx, wz] = S.at(o.at),
    top = o.y + 0.6,
    wood = paper('#b98d5e'),
    cloth = paper('#f6efe2'),
    red = paper('#e98f8f');
  // the table: legs, a plank top and a cloth with a red hem, all folded card
  const box = (cx, cz, w, d, y1, h, m) =>
    o.root.add(
      slab(
        [
          [cx - w / 2, cz - d / 2],
          [cx + w / 2, cz - d / 2],
          [cx + w / 2, cz + d / 2],
          [cx - w / 2, cz + d / 2]
        ],
        y1,
        h,
        m,
        m
      )
    );
  for (const lx of [-1.05, 1.05]) for (const lz of [-0.28, 0.28]) box(tx + lx, tz + lz, 0.12, 0.12, top - 0.1, 0.55, wood);
  box(tx, tz, 2.5, 0.86, top - 0.02, 0.1, wood);
  box(tx, tz, 2.2, 0.9, top, 0.02, red);
  box(tx, tz, 2.1, 0.78, top + 0.006, 0.012, cloth);
  for (const dx of [-0.8, 0, 0.8]) S.solid({ x: tx + dx, z: tz, r: 0.48 });
  // (set before him: glad every time. The first one is the one he was thinking of, and from then on he gives buns)
  o.bake.serve([wx, top + 0.01, wz + 0.1], () => {
    if (!S.gear.picnic) {
      S.gear.picnic = true;
      S.save();
    }
    wish.hide();
    bk.hopV = 2.6;
    sfx.hello();
    S.confetti(bk.x, (bk.y || 0) + 1.3, bk.z, ['#f4a6c4', '#e98f8f', '#f8c6d8'], 8, S.heartGeo, 1.6);
  });

  const wish = bubbleOver(S, 'bakker-denkt', WISH, 0, 1.25),
    bk = o.baker.f,
    bun = bk.onTap;
  let near = false;
  const ponder = () => wish.show(5, bk, bk.H * 0.7, -1);
  bk.onTap = () => {
    if (S.playing()) return;
    // (with a cake baked, a tap on him is a tap on his table)
    if (o.bake.bring()) return;
    if (S.gear.picnic) return bun();
    bk.hopV = 2;
    sfx.hop();
    ponder();
  };
  // a tap on the table: the cake comes to it
  const hit = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.5, 1.0), new THREE.MeshBasicMaterial({ visible: false }));
  hit.position.set(tx, top - 0.15, tz);
  o.root.add(hit);
  S.tap(
    hit,
    () => {
      if (!S.playing()) o.bake.bring();
    },
    'tafel'
  );
  return {
    state: () => ({ held: o.bake.held(), thinks: wish.on(), done: !!S.gear.picnic }),
    step(e) {
      const dt = Math.min(e.dt, 0.05);
      wish.step(dt);
      const d = Math.hypot(girl.x - bk.x, girl.z - bk.z);
      if (!S.gear.picnic && !S.playing() && !o.bake.held() && d < 3.2) {
        if (!near) ponder();
        near = true;
      } else if (d > 5) near = false;
    }
  };
}
