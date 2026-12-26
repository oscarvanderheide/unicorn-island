// A somersault, the same one everywhere she turns one: the diving board, the trampoline, the jump off the tumble bar. She goes up
// stretched, curls into a ball, spins fast while she is small and slowly while she is long, as a real one does, and opens up again
// to land. The drawings are 'rol1' to 'rol3' in kids.js, their middle is `rolMid`; the card turns about that middle.
import { LATER } from './kit.js';
import { rolMid } from './kids.js';

const smooth = (a, b, u) => {
    const k = Math.max(0, Math.min(1, (u - a) / (b - a)));
    return k * k * (3 - 2 * k);
  },
  // how fast she turns, `u` of the way through her time in the air; and that added up, from 0 to 1
  speed = u => 0.22 * smooth(0.04, 0.12, u) * (1 - smooth(0.86, 0.94, u)) + smooth(0.14, 0.28, u) * (1 - smooth(0.66, 0.8, u)),
  N = 120,
  SUM = [0];
for (let i = 0; i < N; i++) SUM.push(SUM[i] + speed((i + 0.5) / N));

/** `u` of the way through: which drawing, and how much of all her turning is done */
export function phase(u) {
  u = Math.max(0, Math.min(1, u));
  const i = Math.min(N - 1, Math.floor(u * N)),
    turn = (SUM[i] + (SUM[i + 1] - SUM[i]) * (u * N - i)) / SUM[N],
    curl = Math.min(u - 0.1, 0.86 - u);
  return { pose: curl < 0 ? 'up' : curl < 0.05 ? 'rol1' : curl < 0.1 ? 'rol2' : 'rol3', turn };
}

/** how high the middle she turns about is above the foot of her card, in steps */
export const middleOf = f => (1 - rolMid(f.kid)[1] / f.h) * f.H;

/** from here on she turns (`lean`) about a point `pivot` above her feet; 0: on her feet again. Where her card hangs is this and
 *  nothing else: the stage adds it up itself every frame, also when it changes her drawing */
// (her place in the picture follows at once: the stage may have set it already in this frame, and then she hung a body's length too low)
export const turnAbout = (f, pivot) => {
  f.g.position.y += pivot - (f.pivot || 0);
  f.pivot = pivot;
  f.mesh.position.y = -pivot;
  f.g.rotation.z = f.lean;
};

/** she is `u` of the way through a somersault of `turns` turns, forwards. Her place (x, z, lift) stays that of her feet as if she
 *  stood; `somersault(f, null)` puts her card back on its feet, and does nothing when it is already */
export function somersault(f, u, turns = 1) {
  if (u === null) {
    if (!f.pivot) return;
    f.lean = 0;
    turnAbout(f, 0);
    f.poseName = null;
    f.drawNow();
    return;
  }
  const { pose, turn } = phase(u);
  f.lean = -turn * turns * Math.PI * 2 * (f.face || 1);
  turnAbout(f, middleOf(f));
  f.view = 'side';
  const fresh = f.poseName !== pose || f.drawnPose !== pose;
  f.poseName = pose;
  if (fresh) f.drawNow();
}

/** her drawings made ahead, a few per frame */
export const readySomersault = f => {
  for (const p of ['up', 'rol1', 'rol2', 'rol3']) LATER.push(() => f.kid && f.prime(0, p));
};
