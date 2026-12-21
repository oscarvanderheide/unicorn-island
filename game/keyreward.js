// The reward of a tower room (the castle stair's puzzle rooms): the key flies from where it was won to her hands, she
// holds it up high, a fanfare, and it is hers (the mark `sleutel-<k>`; it is then carried to the gate, castlekey.js).
// Split off from set-kasteelpuzzel.js on 2026-12-22, so each room can be a file of its own.
import { keyCard, KEYCOL } from './castlekey.js';

/** k: which room (1, 2, 3). give(from): from = [x, y, z] in the room's measure. Call step(dt) every frame */
export function keyReward(S, k) {
  const { girl, sfx } = S,
    KEYN = 'sleutel-' + k,
    fly = keyCard(KEYCOL[k]);
  fly.visible = false;
  fly.scale.setScalar(1.4);
  S.root.add(fly);
  let t = -1,
    from = null;
  return {
    has: () => S.coins.had(KEYN) || t >= 0,
    busy: () => t >= 0,
    give(at) {
      if (S.coins.had(KEYN) || t >= 0) return false;
      t = 0;
      from = at;
      fly.visible = true;
      sfx.chime();
      const [wx, wz] = S.at([at[0], at[2]]);
      S.coins.reward('puzzel-' + k, wx, at[1], wz);
      return true;
    },
    step(dt) {
      if (t < 0) return;
      const was = t;
      t += dt;
      const u = Math.min(1, t / 1.3),
        e = u * u * (3 - 2 * u),
        h = S.head(),
        [ox, oz] = S.at([0, 0]);
      fly.position.set(
        from[0] + (h.x - ox - from[0]) * e,
        from[1] + (h.y + 0.35 - from[1]) * e + Math.sin(u * Math.PI) * 0.7,
        from[2] + (h.z - oz + 0.05 - from[2]) * e
      );
      fly.rotation.set(0, 0, t * 6 * (1 - u));
      if (u >= 1) {
        girl.poseName = 'up';
        girl.view = 'front';
        if (was < 1.3) {
          sfx.song('fanfare', 'trumpet');
          girl.hopV = 2.6;
          S.confetti(girl.x, girl.y + 1.6, girl.z, [KEYCOL[k], '#fbf5ea', '#f2c65c'], 18, S.starGeo, 2.2);
        }
      }
      if (t > 3) {
        t = -1;
        fly.visible = false;
        S.coins.had(KEYN, true);
        girl.poseName = null;
      }
    }
  };
}
