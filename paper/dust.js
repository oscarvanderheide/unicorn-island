// Moon dust (Oscar, 2026-12-01: his pick for what she brings home from the moon). She scoops it from the glittering crater on
// the moon's underside (set-maan.js) into a little pouch that sits in her row after the coins. A tap on the pouch, on any
// island: a puff of glittering dust round her, and whoever is near (animals, people, her sister, her unicorn when she is
// not riding it) floats up slowly, turning a little, and drifts back down, as on the moon.
// No jump button any more, so this is how the moon's low gravity comes home.
//   POUCH                  the pouch's drawing (a figure spec: the moon's gift moment, and the row's icon)
//   sprinkle(o)            o: { figs, girl, uni, riding, confetti, sfx, starGeo }: start the float for everyone near her
//   dustY(f, dt)           paper.js, every frame for every figure: how far up the dust has it just now (0 when not)
import { E, C, P, piece, ink, eye } from './cut.js';

export const POUCH = {
  w: 130,
  h: 140,
  frames: 1,
  size: 0.42,
  thing: true,
  draw(g) {
    // a round cloth pouch, lilac, its neck tied with a gold cord; silver dust spilling at the top, and a star stitched on
    piece(g, '#9d88d6', E(65, 92, 46, 38));
    piece(
      g,
      '#bba6ea',
      P([
        [40, 60],
        [90, 60],
        [100, 40],
        [84, 30],
        [65, 36],
        [46, 30],
        [30, 40]
      ])
    );
    piece(g, '#e6b748', C(40, 62, 90, 62, 5));
    piece(g, '#e6b748', C(88, 62, 102, 78, 3.2), 0.6);
    for (const [x, y, r] of [
      [56, 26, 6],
      [70, 20, 7],
      [84, 26, 5],
      [64, 12, 4]
    ])
      piece(g, '#eef0f8', E(x, y, r, r), 0.5);
    ink(g, '#fff3c4', P(star(65, 96, 15, 7)));
    ink(g, 'rgba(255,255,255,.35)', E(48, 84, 9, 14));
  }
};
function star(cx, cy, R, r) {
  const p = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5,
      q = i % 2 ? r : R;
    p.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]);
  }
  return p;
}

const UP = 1.6, // how long the way up takes
  HOLD = 1.4, // how long they hang there
  DOWN = 2.2, // and drift back down
  HIGH = 1.5;
/** start the float for everyone within reach of her; gives how many floated */
export function sprinkle({ figs, girl, uni, riding, confetti, sfx, starGeo }) {
  confetti(girl.x, (girl.y || 0) + 1.2, girl.z, ['#eef0f8', '#dfe3f2', '#bba6ea', '#fff3c4'], 30, starGeo, 2.6);
  sfx.whirr();
  sfx.chime();
  let n = 0;
  for (const f of figs) {
    if (f === girl || f.thing || f.flat || !f.g || !f.g.visible) continue;
    if (f === uni && riding) continue;
    const d = Math.hypot(f.x - girl.x, f.z - girl.z);
    if (d > 4.2 || (f.dustT || 0) > 0) continue;
    f.dustT = 0.001 + d * 0.12; // (the near ones first: the dust spreads out from her)
    f.dustD = d * 0.12;
    f.dustPh = Math.random() * 6;
    n++;
  }
  if (n) setTimeout(() => sfx.giggle(), 700);
  return n;
}
/** how far up the dust has `f` now, stepping its float on by dt */
export function dustY(f, dt) {
  if (!(f.dustT > 0)) return 0;
  f.dustT += dt;
  const t = f.dustT - (f.dustD || 0);
  if (t < 0) return 0;
  if (t > UP + HOLD + DOWN) {
    f.dustT = 0;
    if (f.dustSpin) f.mesh.rotation.z = 0;
    f.dustSpin = false;
    return 0;
  }
  const k = t < UP ? ease(t / UP) : t < UP + HOLD ? 1 : 1 - ease((t - UP - HOLD) / DOWN);
  // a gentle wobble while up, and a slow turn of the drawing (the figure's own lean stays its owner's)
  if (f.mesh) {
    f.mesh.rotation.z = Math.sin(t * 1.7 + (f.dustPh || 0)) * 0.18 * k;
    f.dustSpin = true;
  }
  return k * HIGH + Math.sin(t * 2.3 + (f.dustPh || 0)) * 0.08 * k;
}
const ease = k => k * k * (3 - 2 * k);
