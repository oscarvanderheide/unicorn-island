// By boat to the castle (docs/islands/regenboog-fair-plan.md, "By boat to the castle"): the cliff before the castle's south shore, two tries, the
// whale, the parrot's feather, and the idea that it takes wings. Belongs to the sea: voyage.js makes it and calls its step.
// All in the world's measure. STAND-IN: they bump into the shore, think of the witch on her broom, and the feather comes down.
//   ferry.blockers.push((x, z) => bool)   what else the boat's bow runs up against
//   ferry.auto(fn)                        a film with the boat: fn(dt) gives { x, z, a, up }, null when it is over
//   ferry.crew()                          (set-regenboog.js) her sister in the bow
import { bubbleOver } from './bubble.js';
import { WITCH_FLYING } from './mamafly.js';

const SPOT = [150, 22];

export function castleCliff(S, ferry) {
  const { gear, girl } = S;
  const idea = bubbleOver(S, 'gedachte-kliffheks', WITCH_FLYING, 0, 1.25);
  let t = -1;
  const wanted = () => gear.fair?.step === 'done' && !gear.sawMama && !gear.wings;
  return {
    /** is its whale above the water (the voyage's own stays under meanwhile) */
    whaleUp: () => false,
    state: () => ({ t: +t.toFixed(1), wanted: wanted() }),
    step({ dt }) {
      idea.step(dt);
      const b = ferry.boat;
      if (t < 0) {
        if (wanted() && ferry.state().mode === 'sail' && Math.hypot(b.x - SPOT[0], b.z - SPOT[1]) < 9) {
          t = 0;
          S.sfx.thud();
          S.feathers.float('papegaai', girl.x + 0.4, 5, girl.z);
          S.sfx.parrot?.();
        }
        return;
      }
      const was = t;
      t += dt;
      if (was < 3 && t >= 3) idea.show(4, girl);
      if (t > 7.5) {
        t = -1;
        gear.sawMama = true;
        S.save();
      }
    }
  };
}
