// The fortune teller's islet: a scrap of evening by day. Soft and a little secret, never dark.
//   the twilight   falls as she comes over the footbridge, and stays behind when she goes back
//   the stones     five stepping stones, a new moon at the bridge and a full one at her door. Each lights up under her feet
//                  with a note of its own and goes out slowly. All five alight at once: a chime, and paper stars come down
//   the mist       a few torn strips of thin paper on the water round the shore
import { THREE, paper, slab, blob, card, circlePts, whiteEdge, clamp } from './kit.js';

const smooth = k => {
  k = clamp(k, 0, 1);
  return k * k * (3 - 2 * k);
};
const NOTES = [523.25, 587.33, 659.25, 783.99, 1046.5];
/** the golden part of moon `i` of 5: a thin sickle, a half, ... the whole round */
function phase(i, r) {
  if (i === 4) return circlePts(r, 41, 26);
  const n = 14,
    bulge = [-0.62, -0.05, 0.4, 0.75][i],
    out = [];
  for (let k = 0; k <= n; k++) {
    const a = -Math.PI / 2 + (Math.PI * k) / n;
    out.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  for (let k = n - 1; k > 0; k--) {
    const a = -Math.PI / 2 + (Math.PI * k) / n;
    out.push([-Math.cos(a) * r * bulge, Math.sin(a) * r]);
  }
  return out;
}

/** o: { y (the lawn), stones: [[x, z] x 5], mist: [[x, z, wide], ...], bridge: [x where the evening
 *  begins, x where it is all there], there: (x, z) => on the bridge or the islet } */
export function fortuneIsle(S, o) {
  const { girl, sfx } = S;
  /* the stones, from the new moon to the full one */
  const stones = o.stones.map(([x, z], i) => {
    const g = new THREE.Group(),
      base = paper('#76739f').clone(),
      gold = paper('#b9a77c').clone();
    g.userData.live = true;
    g.userData.walkIn = true;
    g.position.set(x, 0, z);
    g.add(slab(circlePts(0.33, 300 + i, 18), o.y + 0.02, 0.02, base, whiteEdge));
    g.add(slab(phase(i, 0.22), o.y + 0.032, 0.012, gold, gold));
    base.emissive.set('#8f86e0');
    gold.emissive.set('#ffd873');
    base.emissiveIntensity = gold.emissiveIntensity = 0;
    S.root.add(g);
    return { x, z, base, gold, lit: 0, on: false };
  });
  const DIM = new THREE.Color('#b9a77c'),
    BRIGHT = new THREE.Color('#ffe08a');
  let told = false, // (all five have been alight: once, until one goes out)
    rounds = 0;

  /* the mist: two thin sheets to a strip */
  const wisps = (o.mist || []).map(([x, z, w], i) => {
    const g = new THREE.Group();
    g.userData.live = true;
    g.userData.walkIn = true;
    for (const [k, c, dy, a] of [
      [1, '#e2dcf5', 0, 0.45],
      [0.66, '#faf8ff', -0.05, 0.55]
    ]) {
      const n = 9,
        top = [...Array(n * 3 + 1)].map((_, j) => {
          const u = j / (n * 3);
          return [
            (u - 0.5) * w * k,
            Math.sin(Math.PI * u) * 0.34 * k + Math.abs(Math.sin(u * n * 0.62 * Math.PI + i)) * 0.13 * Math.sin(Math.PI * u)
          ];
        }),
        m = card(
          [...top, ...top.slice(1, -1).reverse().map(([px, py]) => [px, -py * 0.28])].reverse(),
          0.015,
          new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: a, depthWrite: false, roughness: 1 })
        );
      m.castShadow = m.receiveShadow = false;
      m.position.set(k < 1 ? 0.22 * (i % 2 ? 1 : -1) : 0, dy, k < 1 ? 0.05 : 0);
      g.add(m);
    }
    g.position.set(x, -0.42, z);
    S.root.add(g);
    return { g, x, i };
  });

  return {
    state: () => ({
      rounds,
      lit: stones.map(s => +s.lit.toFixed(2))
    }),
    step({ dt, time }) {
      const [gx, gz] = [girl.x - S.at([0, 0])[0], girl.z - S.at([0, 0])[1]],
        here = S.where() === 'dorp';
      // the evening: only on the footbridge and the islet, never on the village's own shore, which reaches as far west.
      // It grows by how far along the bridge she is, and only down here (from the air the islet is a day like the rest)
      if (here && gx < o.bridge[0] && o.there(gx, gz))
        S.twilight(smooth((o.bridge[0] - gx) / (o.bridge[0] - o.bridge[1])) * smooth((4.5 - girl.y) / 2.5));
      // the stones
      for (const [i, s] of stones.entries()) {
        const on = here && girl.y < o.y + 0.3 && Math.hypot(gx - s.x, gz - s.z) < 0.42;
        if (on && !s.on) {
          sfx.note(NOTES[i]);
          const [wx, wz] = S.at([s.x, s.z]);
          S.confetti(wx, o.y + 0.12, wz + 0.1, ['#f2c65c', '#fbf5ea', '#bba6ea'], 4, S.starGeo, 1.5);
        }
        s.on = on;
        // (it goes out slowly, in nine seconds: time enough to step on all five. Walking straight to the door misses some)
        s.lit = on ? Math.min(1, s.lit + dt * 7) : Math.max(0, s.lit - dt / 9);
        const k = Math.min(1, s.lit * 1.6);
        s.gold.color.copy(DIM).lerp(BRIGHT, k);
        s.gold.emissiveIntensity = k * 1.1;
        s.base.emissiveIntensity = k * 0.45;
      }
      const all = stones.every(s => s.lit > 0);
      if (all && !told) {
        told = true;
        rounds++;
        sfx.chime();
        for (let k = 0; k < 7; k++) {
          const [wx, wz] = S.at([o.stones[2][0] - 2.4 + k * 0.75, o.stones[2][1] - 0.2 + (k % 3) * 0.3]);
          S.confetti(wx, o.y + 2.9 + (k % 2) * 0.5, wz, ['#ffe9a8', '#fff6d8', '#e6dcff'], 2, S.starGeo, 0.5, true);
        }
      } else if (!all) told = false;
      for (const w of wisps) w.g.position.x = w.x + Math.sin(time * 0.16 + w.i * 1.9) * 0.7;
    }
  };
}

/** the darker moss under the grove, cut from a sheet of its own */
export const mossPatch = (S, x, z, rx, rz, y, mat) => {
  const m = slab(blob(x, z, rx, rz, 417, 44, 0.09), y + 0.012, 0.012, mat, mat);
  S.root.add(m);
  return m;
};
