// The village's pen: the babies of the rounds gone by live here (Oscar, 2026-12-03: "the pen outside should have the baby
// unicorns. not grown versions"). Every round of the story hatches a baby in a coat of her own (figures.js COATS); when the
// round ends and the girls are flown home, her baby walks out of the bedroom at night and from then on stands here, in the
// pen, while a new egg is dreamt of (paper.js toBed, gear.herd). Nothing here is counted: the pen is empty until the first
// round is over, and simply has more babies in it later. The newest stand nearest the gate; at most SPOTS.length are shown.
//   They wait for her, as everything does: they turn to look at her when she comes close; a tap on one and she hops and
//   neighs (each in a voice of her own, higher for the younger ones), hearts in her colours, and the others answer one by
//   one. When the girl brings her own baby up to the pen, they all hop once to say hello to her.
import { babySpec, coat } from './figures.js';

/** where they stand, in the pen [x0, z0, x1, z1] (the gate is in the middle of its north side): fractions across and down,
 *  the first spot nearest the gate. Well inside the rails, and so far apart across that none stands in front of another
 *  from the camera (a back row and a front row in turn) */
const SPOTS = [
  [0.5, 0.45],
  [0.31, 0.76],
  [0.69, 0.76],
  [0.13, 0.45],
  [0.87, 0.45]
];

export function pen(S, [x0, z0, x1, z1]) {
  const { girl, uni, sfx } = S,
    figs = SPOTS.map(([u, v], i) => {
      const f = S.figure('veulen' + i, babySpec(i + 1)),
        [wx, wz] = S.at([x0 + (x1 - x0) * u, z0 + (z1 - z0) * v]);
      f.x = wx;
      f.z = wz;
      f.face = u < 0.5 ? 1 : -1;
      f.g.visible = false;
      f.coatOf = -1;
      f.onTap = () => hello(i);
      return f;
    });
  let shown = null,
    chorus = [], // [figure index, seconds to wait] still to answer
    greeted = false;
  const voice = i => 1 + 0.06 * (figs.length - i) + 0.04 * (figs[i].coatOf % 3);
  const hop = (i, v = 3) => {
    const f = figs[i];
    f.hopV = v;
    sfx.neigh(voice(i));
    const u = coat(f.coatOf);
    S.confetti(f.x, f.y + 0.8, f.z, [u.pink, u.lilac, u.mint, '#fffdf8'], 9, S.heartGeo, 2);
  };
  function hello(i) {
    if (figs[i].hop > 0) return;
    hop(i);
    chorus = figs.map((f, j) => [j, 0.35 + 0.28 * Math.abs(j - i)]).filter(([j]) => j !== i && figs[j].g.visible);
  }
  /** who stands in the pen: the newest of the herd nearest the gate */
  const fill = () => {
    const herd = (S.gear.herd || []).slice(-figs.length),
      key = herd.join(',');
    if (key === shown) return;
    shown = key;
    figs.forEach((f, i) => {
      const c = herd[herd.length - 1 - i];
      if (c === undefined) {
        f.g.visible = false;
        return;
      }
      if (f.coatOf !== c) {
        f.become(babySpec(c));
        f.coatOf = c;
      }
      f.g.visible = true;
    });
  };
  fill();
  const close = (f, who, r) => Math.hypot(f.x - who.x, f.z - who.z) < r,
    [mx, mz] = S.at([(x0 + x1) / 2, (z0 + z1) / 2]),
    mid = { x: mx, z: mz };
  return {
    figs,
    state: () => ({ herd: figs.filter(f => f.g.visible).map(f => f.coatOf), chorus: chorus.length }),
    step({ dt }) {
      fill();
      if (!shown) return;
      for (const f of figs) if (f.g.visible && !(f.hop > 0) && close(f, girl, 3.2)) f.face = girl.x < f.x ? -1 : 1;
      for (const c of chorus) c[1] -= dt;
      for (const [j] of chorus.filter(c => c[1] <= 0)) hop(j, 2.4);
      chorus = chorus.filter(c => c[1] > 0);
      // her own baby comes up to the fence: they all say hello to her, once each time she comes
      const near = uni.g.visible && !uni.away && close(mid, uni, 4.2);
      if (near && !greeted && !chorus.length) {
        greeted = true;
        chorus = figs.map((f, j) => [j, 0.2 + 0.3 * j]).filter(([j]) => figs[j].g.visible);
        setTimeout(
          () => {
            if (!uni.away) {
              uni.hopV = 2.6;
              sfx.neigh();
            }
          },
          300 + 300 * chorus.length
        );
      } else if (!uni.g.visible || !close(mid, uni, 6)) greeted = false;
    }
  };
}
