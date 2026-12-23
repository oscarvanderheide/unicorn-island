// The bell's cave on the meadow's mountain (Oscar, 2026-12-23, of its old mouth in the gorge: "looks weird when camera is
// behind", "too easy", "awkward to reach", "feels wrong to have a treasure chest there"). The new spot and how it hides are
// Claude's: in the rock face on the monkeys' ledge, behind bellflowers that hang down to the grass, set-grot.js behind it.
// It gives itself away to who looks: now and then a breath of air from inside moves the flowers and a gold glint slips out,
// sooner the longer she is on the ledge. They part for her when she comes close; a tap on them takes her in.
import { THREE, PAPER, paper, paperBump, lazyTex } from './kit.js';
import { E, S as SM, C, piece, ink, cutout } from './cut.js';
import { caveMouth } from './gorge.js';
import { onFace } from './alpine.js';

const LEAF = ['#7f9d5e', '#8fb06c', '#6f9057'],
  W = 90;
/** two stems side by side, thick with leaves, a pink bell at every other one; `v`: which of the drawings, `H` how long */
const strand = (g, v, H) => {
  for (const [i, x0] of [
    [0, 28],
    [1, 62]
  ]) {
    const L = H - ((i + v) % 2 ? 38 : 66),
      n = Math.round(L / 21),
      sway = (i ? -1 : 1) * (v % 2 ? 5 : -4);
    piece(g, '#6f9057', C(x0, 6, x0 + sway, 6 + L, 3.6, 2.2), 0.4);
    for (let k = 1; k <= n; k++) {
      const t = k / n,
        x = x0 + sway * t,
        y = 6 + L * t,
        s = (k + i) % 2 ? 1 : -1;
      piece(g, LEAF[(k + i + v) % 3], E(x + s * 9, y - 7, 13, 8.5, s * 0.6), 0.5);
      piece(g, LEAF[(k + i + v + 1) % 3], E(x - s * 9, y - 14, 12, 8, -s * 0.6), 0.5);
      if ((k + v) % 2 && k !== n) continue;
      const bx = x - s * 7;
      piece(
        g,
        k % 4 < 2 ? '#e08aa4' : '#f0a9bb',
        SM([
          [bx - 6, y - 9],
          [bx + 6, y - 9],
          [bx + 13, y + 10],
          [bx + 5, y + 8],
          [bx, y + 13],
          [bx - 5, y + 8],
          [bx - 13, y + 10]
        ]),
        0.6
      );
      ink(g, '#fbd9df', E(bx, y + 6, 3.6, 2.4));
    }
  }
};

/** pts: the rock's outline; near: [x, z] by the face; stand: the doorstep; y: the ledge's height, rim: the height of the rock's own rim, where they hang from; door: the name of the cut to the room;
 *  waits(): the bell is still in there; come(): brings her to the ledge from elsewhere. Gives back { step, state } */
export function flowerCave(S, { pts, near, stand, y, rim, door, waits, come }) {
  const { girl, sfx } = S,
    f = onFace(pts, ...near),
    yaw = Math.atan2(f.nx, f.nz),
    // (a spot `side` along the face and `out` before it)
    at = (side, out) => [f.x + f.nz * side + f.nx * out, f.z - f.nx * side + f.nz * out];
  const mouth = at(0, 0.03);
  caveMouth(S, mouth[0], y, mouth[1], 0.86, 1.4, yaw);
  const g = new THREE.Group();
  g.userData.live = true;
  // (she walks in through them, footing.js)
  g.userData.walkIn = true;
  g.position.set(f.x, rim + 0.04, f.z);
  g.rotation.y = yaw;
  S.root.add(g);
  // drawings of three lengths: down to the grass, halfway, and a short one
  const sheets = [
    [(rim - y) * 1.05, 600],
    [(rim - y) * 0.62, 372],
    [(rim - y) * 0.36, 216]
  ].map(([tall, H], k) => {
    const geo = new THREE.PlaneGeometry((tall * W) / H, tall);
    geo.translate(0, -tall / 2, 0);
    const mats = (k ? [k] : [0, 3]).map(v => {
      const map = lazyTex(() => cutout(W, H, q => strand(q, v, H), PAPER, 2, 3));
      map.colorSpace = THREE.SRGBColorSpace;
      map.anisotropy = 4;
      return [
        new THREE.MeshStandardMaterial({
          map,
          alphaTest: 0.5,
          side: THREE.DoubleSide,
          roughness: 0.9,
          bumpMap: paperBump,
          bumpScale: 0.6,
          emissive: '#ffffff',
          emissiveMap: map,
          emissiveIntensity: 0.2
        }),
        new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: 0.5 })
      ];
    });
    return { geo, mats };
  });
  // wild, not a row: the long ones cover the mouth, shorter ones hang out to both sides and over them. [along the face, how
  // far out, which length, stretched]
  const strands = [
    [-0.4, 0.2, 0, 0.97],
    [-0.02, 0.17, 0, 1],
    [0.36, 0.21, 0, 0.98],
    [-0.2, 0.26, 0, 0.93],
    [0.2, 0.25, 0, 0.95],
    [-0.66, 0.14, 1, 1.12],
    [0.62, 0.15, 1, 0.9],
    [0.05, 0.31, 1, 0.95],
    [-0.3, 0.33, 2, 1.1],
    [0.42, 0.3, 2, 1.25],
    [0.88, 0.13, 2, 0.95],
    [-0.9, 0.12, 2, 1.2]
  ].map(([x, out, k, sy], i) => {
    const { geo, mats } = sheets[k],
      [mat, depth] = mats[i % mats.length],
      m = new THREE.Mesh(geo, mat);
    m.customDepthMaterial = depth;
    m.castShadow = m.receiveShadow = true;
    m.position.set(x, 0, out);
    m.scale.set(i % 3 ? 1 : -1, sy, 1);
    g.add(m);
    return { m, x, long: k === 0 };
  });
  const [ox, oz] = S.at([0, 0]),
    step1 = at(0, 0.5),
    out = stand,
    // (out again: her unicorn beside and before her, not in front of the monkeys who sit there)
    comeOut = () => {
      if (!S.uni) return;
      S.uni.x = out[0] + ox + 0.55;
      S.uni.z = out[1] + oz + 1.45;
    },
    here = () => Math.abs((girl.y || 0) - y) < 0.6;
  S.door(door, [step1[0] - 0.5, step1[1] - 0.5, step1[0] + 0.38, step1[1] + 0.1], out, [0, -1], true, comeOut, y);
  let t = 0,
    open = 0,
    breath = 9,
    calm = 6.5,
    puff = 0;
  S.tap(
    g,
    () => {
      if (S.playing()) return;
      puff = 1;
      sfx.swish(1);
      if (here() && Math.hypot(girl.x - ox - f.x, girl.z - oz - f.z) < 6)
        S.walkThen(out[0] + ox, out[1] + oz, () => S.walkThen(step1[0] + ox, step1[1] + oz, () => {}, 0.1), 0.3);
      // (from elsewhere a tap brings her to the ledge, as one on the rock beside them does; what is behind them she finds there)
      else come();
    },
    'bloemengrot'
  );
  return {
    state: () => ({ open: +open.toFixed(2), puff: +puff.toFixed(2) }),
    step({ dt }) {
      t += dt;
      const d = here() ? Math.hypot(girl.x - ox - f.x, girl.z - oz - f.z) : 99;
      open += ((d < 1.05 ? 1 : 0) - open) * Math.min(1, dt * 6);
      if (d < 7 && waits()) {
        breath -= dt;
        if (breath < 0) {
          puff = 1;
          breath = calm;
          calm = Math.max(3, calm - 0.8);
          const [x, z] = at(0.1, 0.4);
          S.confetti(x + ox, y + 0.7, z + oz, ['#fff3c4', '#f2c65c'], 3, S.starGeo, 0.7);
        }
      } else if (d > 20) {
        breath = 9;
        calm = 6.5;
      }
      puff = Math.max(0, puff - dt / 1.6);
      // (twelve pictures a second, like everything of paper here)
      const q = Math.floor(t * 12) / 12;
      strands.forEach(({ m, x, long }, i) => {
        // (parting: held at the rim, their loose ends swing to both sides)
        const side = x < 0 ? -1 : 1;
        m.rotation.z =
          (long ? side * open * 0.17 : 0) + Math.sin(q * 7 + i * 1.3) * 0.045 * puff + Math.sin(q * 1.1 + i) * 0.008;
        // (blown out from the rock, never into it)
        m.rotation.x = -0.12 * puff * (0.6 + 0.4 * Math.sin(q * 9 + i));
      });
    }
  };
}
