// The castle stair's keys (set-kasteeltrap.js, set-kasteelpuzzel.js). Each puzzle room gives a key; she carries it out to the
// stair and it opens the gate there (dragged to the lock with a finger, or a tap on the gate). A key is hers while
// `sleutel-k` is in the purse and its gate `poort-k` is not open yet: kept in the save, so it survives the cut through a door.
import { THREE, paper, card, circlePts } from './kit.js';

/** each gate its own key colour, so a child can see which goes where (the gate's lock plate has the same colour) */
export const KEYCOL = { 1: '#f2c65c', 2: '#9ed9cf', 3: '#f4a6c4' };

/** a key cut from card: a ring with a hole, a shaft, two teeth. Lies in its own x/y plane, the ring at the left */
export function keyCard(col) {
  const g = new THREE.Group(),
    m = paper(col),
    e = paper('#c9a46a');
  const ring = card(
    circlePts(0.12, 991, 22).map(([x, y]) => [x - 0.2, y]),
    0.03,
    m,
    e,
    [
      circlePts(0.05, 992, 14)
        .map(([x, y]) => [x - 0.2, y])
        .reverse()
    ]
  );
  g.add(ring);
  g.add(
    card(
      [
        [-0.09, 0.03],
        [0.24, 0.03],
        [0.24, -0.12],
        [0.19, -0.12],
        [0.19, -0.05],
        [0.15, -0.05],
        [0.15, -0.11],
        [0.1, -0.11],
        [0.1, -0.03],
        [-0.09, -0.03]
      ],
      0.03,
      m,
      e
    )
  ); // the shaft and its two teeth
  g.traverse(o => {
    if (o.isMesh) o.castShadow = true;
  });
  g.userData.live = true;
  return g;
}

/** which key she has in her hands now (1, 2, 3), or 0 */
export const keyHeld = S => [1, 2, 3].find(k => S.coins.had('sleutel-' + k) && !S.coins.had('poort-' + k)) || 0;

/** the key in her hands while she is on this set: drawn at her hands, she holds it in front of her */
export function carriedKey(S, setName) {
  const keys = {};
  for (const k of [1, 2, 3]) {
    keys[k] = keyCard(KEYCOL[k]);
    keys[k].visible = false;
    keys[k].scale.setScalar(1.3);
    S.root.add(keys[k]);
  }
  let wasHolding = false;
  return {
    keys,
    step(off = false) {
      const k = S.where() === setName && !off ? keyHeld(S) : 0;
      for (const n of [1, 2, 3]) keys[n].visible = +n === k;
      if (!k) {
        if (wasHolding && S.girl.poseName === 'hold') S.girl.poseName = null;
        wasHolding = false;
        return;
      }
      const h = S.hand(),
        [ox, oz] = S.at([0, 0]),
        g = keys[k];
      g.position.set(h.x - ox + S.girl.face * 0.12, h.y - 0.05, h.z - oz + 0.06);
      g.rotation.set(0, 0, S.girl.face > 0 ? 0.3 : Math.PI - 0.3);
      if (!S.playing()) S.girl.poseName = 'hold';
      wasHolding = true;
    }
  };
}
