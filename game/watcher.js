// The birdwatcher, a running gag: one man in a green coat who tries to hide on every island, and does it badly. He is always
// the same man, the same drawing, face and hat in plain sight (watchercards.js); only how he hides belongs to the island.
//   in the corn, thin, with a cob on his hat; in the wood, a tree; and so on (`HIDES` in watchercards.js)
//   He looks left and right whether anybody sees him. When she is close he shuts his eyes, so nobody can. A tap: he
//   peeps with one eye, and quickly shuts it again. That is all: no trick, no story, nothing counts him, nothing is saved
// He is also the man who now and then tumbles out of a shaken tree (paper.js `fallen`); as long as he is out, he is not here.
// Built for each island right after the island itself (paper.js, `WATCH`), at a spot in the world's measure.
import { hidingMan } from './watchercards.js';

/** he goes about with the penguins (snow.js, `S.shared.penguins`): picks one, waddles up beside it, body rocking left and
 *  right on stiff legs, stands there as if he belongs, and after a while goes on to another */
function mingle(S, f, lean) {
  const STEP = 0.24, // (seconds a side: held, as all that moves here)
    LEAN = 0.2,
    SPEED = 0.6;
  let goal = null,
    pal = null,
    wait = 1.5,
    t = 0,
    stuck = 0;
  S.shared.mingler = f;
  const choose = () => {
    const { flock, area } = S.shared.penguins,
      others = flock().filter(q => q !== pal);
    pal = others[Math.floor(Math.random() * others.length)] || null;
    if (!pal) return;
    // (beside it, on the side he comes from, inside the ground they wander on)
    const s = f.x < pal.x ? -1 : 1,
      [x0, z0, x1, z1] = area;
    goal = [Math.max(x0, Math.min(x1, pal.x + s * 0.78)), Math.max(z0, Math.min(z1, pal.z + 0.06))];
  };
  return dt => {
    t += dt;
    f.walking = false;
    if (!goal) {
      lean.k = 0;
      if ((wait -= dt) > 0 || !S.shared.penguins) return;
      choose();
      t = stuck = 0;
      return;
    }
    const dx = goal[0] - f.x,
      dz = goal[1] - f.z,
      d = Math.hypot(dx, dz);
    // (she stands in his way: he waits, and tries somebody else)
    const her = [S.girl, S.uni].some(o => o.g.visible && Math.hypot(o.x - f.x - (dx / (d || 1)) * 0.3, o.z - f.z - (dz / (d || 1)) * 0.3) < 0.5);
    // (a penguin in his way, and he getting closer to it: he goes to another, as they do for each other, `crowd` in snow.js)
    const over = (x, z) =>
        S.shared.penguins.flock().reduce((n, q) => {
          const a = Math.abs(q.x - x) / 0.62,
            b = Math.abs(q.z - z) / 0.42;
          return a < 1 && b < 1 ? n + 2 - a - b : n;
        }, 0),
      through = over(f.x + (dx / (d || 1)) * 0.15, f.z + (dz / (d || 1)) * 0.15) > over(f.x, f.z);
    if (d > 0.08 && !her && !through && stuck < 0.6) {
      const go = Math.min(d, SPEED * dt);
      f.walking = !!S.move(f, (dx / d) * go, (dz / d) * go);
      stuck = f.walking ? 0 : stuck + dt;
      if (Math.abs(dx) > 0.04) f.face = Math.sign(dx);
      lean.k = (Math.floor(t / STEP) % 2 ? 1 : -1) * LEAN;
      return;
    }
    if (d <= 0.08 && pal) f.face = Math.sign(pal.x - f.x) || 1;
    goal = null;
    wait = through ? 0.4 + Math.random() : 2 + Math.random() * 2.5;
  };
}

/** the man hiding at (x, z) of the world, on island `kind` */
export function watcher(S, kind, x, z) {
  const [ox, oz] = S.at([0, 0]),
    f = S.figure('vogelaar-' + kind, hidingMan(kind));
  const lean = { k: 0 },
    mixes = kind === 'sneeuw' ? mingle(S, f, lean) : null;
  let clock = 0,
    peep = 0, // (seconds left of the one eye open)
    found = 0,
    frame = 0;
  f.x = x;
  f.z = z;
  // (up on his heap of earth)
  if (kind === 'dorp') f.sink = -0.05;
  // (the one who walks about has no fixed place to be solid at)
  if (!mixes) S.solid({ x: x - ox, z: z - oz, r: 0.3, of: [f.name] });
  f.onTap = () => {
    found++;
    peep = 1.2;
    S.sfx.rustle();
  };
  f.act = () => {
    f.setFrame(frame);
    if (mixes) f.tilt = lean.k;
  };
  return {
    f,
    state: () => ({ found, at: [f.x, f.z], walks: !!f.walking, shown: f.g.visible, frame }),
    step({ dt, away }) {
      // (while he lies dazed under a tree he shook out of, or runs off, he is not here as well: one man)
      f.g.visible = !away;
      clock += dt;
      peep = Math.max(0, peep - dt);
      if (mixes && !away) mixes(Math.min(dt, 0.05));
      // (on his way he has to see where he goes)
      const near = !f.walking && Math.hypot(S.girl.x - f.x, S.girl.z - f.z) < 2.4,
        side = Math.floor(clock / 2.6) % 2;
      frame = peep ? 3 : near ? 2 : side;
    }
  };
}
