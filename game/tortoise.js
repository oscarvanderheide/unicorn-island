// The village's tortoise, on the lawn of the fortune teller's islet (the beach has the sea turtle, critters2.js).
// Oscar, 2026-12-22, wants everybody to answer a tap in a way of their own; what this one does is Claude's:
//   standing: in it goes, the shell shuffles about, and the head comes out at the back. It looks, notices, goes back in,
//             shuffles round again, and comes out where it should. Then it plods to its next spot
//   walking:  its legs go so fast they are a fan, the dust flies, and it gets on not a bit faster; then it has to sit down
import { ANIMALS2 } from './animals2.js';

const PLOD = 0.45, // steps a second, whatever its legs do
  DUST = ['#d9c9a2', '#c9b98c', '#efe6cf'];
// the muddle inside the shell: [until, drawing]
const MUDDLE = [
  [0.6, 3],
  [1.8, 4],
  [2.8, 5],
  [3.7, 6],
  [4.7, 4],
  [5.7, 0]
];
const shuffles = t => (t > 0.6 && t < 1.7) || (t > 3.8 && t < 4.6);

export function tortoise(S, x, z, spots) {
  const { sfx } = S,
    f = S.figure('schildpad', ANIMALS2.landschildpad);
  [f.x, f.z] = S.at([x, z]);
  let mode = null, // null, 'tuck', 'walk', 'rush', 'sit'
    t = 0,
    at = 0,
    to = null,
    tucks = 0,
    rushes = 0,
    knock = 0; // (a tap that comes in the middle of something: the shell rocks, no more)
  const begin = m => {
    mode = m;
    t = 0;
  };
  f.onTap = () => {
    if (!mode) {
      begin('tuck');
      tucks++;
      sfx.tortoise();
    } else if (mode === 'walk') {
      begin('rush');
      rushes++;
      sfx.swish(3);
    } else {
      knock = 0.5;
      sfx.tortoise();
    }
  };
  f.act = tick => {
    f.setFrame(
      mode === 'tuck'
        ? MUDDLE.find(([end]) => t < end)?.[1] || 0
        : mode === 'walk'
          ? 1 + (Math.floor(tick / 4) % 2)
          : mode === 'rush'
            ? 7 + (tick % 2)
            : mode === 'sit'
              ? 9
              : 0
    );
    f.tilt =
      (mode === 'tuck' && shuffles(t)
        ? Math.sin(t * 17) * 0.1
        : mode === 'rush'
          ? 0.05
          : mode === 'sit'
            ? Math.sin(t * 7) * 0.03
            : 0) +
      Math.sin(knock * 25) * knock * 0.16;
  };
  return {
    f,
    state: () => ({ frame: f.frame, mode, tucks, rushes, at: [f.x, f.z] }),
    step({ dt }) {
      const was = t;
      t += dt;
      knock = Math.max(0, knock - dt);
      const every = secs => Math.floor(t / secs) !== Math.floor(was / secs);
      if (mode === 'tuck') {
        if (shuffles(t) && every(0.22)) sfx.tortoise();
        if (was < 1.8 && t >= 1.8) sfx.tortoise();
        if (was < 4.7 && t >= 4.7) sfx.tortoise();
        if (t > 5.7) {
          at = (at + 1) % spots.length;
          to = S.at(spots[at]);
          begin('walk');
        }
      }
      if (mode === 'walk' || mode === 'rush') {
        const dx = to[0] - f.x,
          dz = to[1] - f.z,
          d = Math.hypot(dx, dz);
        if (d > 0.05) {
          f.x += (dx / d) * Math.min(d, PLOD * dt);
          f.z += (dz / d) * Math.min(d, PLOD * dt);
          if (Math.abs(dx) > 0.05) f.face = Math.sign(dx);
        } else if (mode === 'walk') begin(null);
      }
      if (mode === 'rush') {
        if (every(0.1)) S.confetti(f.x - f.face * 0.3, f.y + 0.06, f.z + 0.04, DUST, 2, undefined, 1.1);
        if (every(0.3)) sfx.rustle();
        if (t > 2) {
          begin('sit');
          sfx.thud();
        }
      } else if (mode === 'sit' && t > 2.4) begin('walk');
    }
  };
}
