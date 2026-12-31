// The maypole's ribbons (candy.js children dances them). Wide paper ribbons that braid down the pole as in the real dance: half the dancers
// go round one way and half the other, in and out past each other, and whoever passes on the outside has the upper ribbon there.
//   all of it follows from one number, how far the dancers have gone round (`turn`, in radians): run it back and the braid comes undone
//   the braid on the pole never changes shape: it is made once, whole, and drawn from the top down as far as it has got (drawRange). Only the
//   few points of the loose part, from the pole to a hand, are put down anew each frame. One drawing a ribbon
import { THREE } from './kit.js';

export const POLE = { top: 3.05, r: 0.118 };
const R = 0.144, // (from the pole's middle to the braid)
  DOWN = 0.58 / (Math.PI * 2), // (how far down it comes per radian round)
  HALF = 0.115, // (half a ribbon's width on the pole)
  THIN = 0.036, // (and gathered in a hand)
  OVER = 0.012, // (how far the upper ribbon of two lies over the lower one)
  FROM = POLE.top - 0.13,
  SLANT = Math.atan2(DOWN, R),
  STEP = 0.07,
  FREE = 13,
  TAIL = 3,
  ROWS = FREE + TAIL;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** which way they weave: 1 as far out as it goes, -1 as far in. The other half does the opposite */
export const weave = turn => Math.sin(2 * turn);

function cloth(colour) {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 4;
  const g = c.getContext('2d');
  g.fillStyle = '#fbf5ea';
  g.fillRect(0, 0, 64, 4);
  g.fillStyle = colour;
  g.fillRect(6, 0, 52, 4);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** `list`: a ribbon each, { colour, at: where its dancer begins (an angle round the pole), dir: 1 or -1, `most`: how far round it ever goes } */
export function maypoleRibbons(list, most) {
  const group = new THREE.Group();
  group.userData.live = true;
  const p = new THREE.Vector3(),
    a = new THREE.Vector3(),
    way = new THREE.Vector3(),
    side = new THREE.Vector3(),
    lying = new THREE.Vector3(),
    SEEN = new THREE.Vector3(0, 0.42, 0.91), // (from where the camera looks: the loose part shows it its broad side)
    upright = Math.cos(SLANT),
    rows = Math.ceil(most / STEP) + 1;
  const all = list.map(({ colour, at, dir }) => {
    const n = ROWS * 2 + rows * 3,
      pos = new Float32Array(n * 3),
      nor = new Float32Array(n * 3),
      uv = new Float32Array(n * 2),
      idx = [];
    for (let i = 0; i < ROWS; i++)
      for (const k of [0, 1]) {
        nor.set([0, 0.6, 0.8], (i * 2 + k) * 3);
        uv.set([k, 0.5], (i * 2 + k) * 2);
      }
    for (let i = 0; i < ROWS - 1; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    const loose = idx.length;
    for (let i = 0; i < rows; i++)
      for (const k of [0, 1, 2]) {
        const w = (k - 1) * HALF,
          psi = i * STEP,
          q = at + dir * (psi + (w * Math.sin(SLANT)) / R),
          // (over or under is said for the crossing this very point belongs to, so it changes in the gap between two ribbons)
          cross = psi + (w * (Math.sin(SLANT) / R - Math.cos(SLANT) / DOWN)) / 2,
          r = R + OVER * dir * clamp(5 * weave(cross), -1, 1),
          j = ROWS * 2 + i * 3 + k;
        pos.set([Math.cos(q) * r, FROM - DOWN * psi + w * Math.cos(SLANT), Math.sin(q) * r], j * 3);
        nor.set([Math.cos(q), 0, Math.sin(q)], j * 3);
        uv.set([k / 2, 0.5], j * 2);
      }
    for (let i = 0; i < rows - 1; i++)
      for (const k of [0, 1]) {
        const j = ROWS * 2 + i * 3 + k;
        // (the side away from the pole is its front, whichever way round it goes)
        if (dir > 0) idx.push(j, j + 1, j + 3, j + 1, j + 4, j + 3);
        else idx.push(j, j + 3, j + 1, j + 1, j + 3, j + 4);
      }
    const geo = new THREE.BufferGeometry(),
      where = new THREE.BufferAttribute(pos, 3);
    geo.setAttribute('position', where);
    geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, POLE.top / 2, 0), 2.7);
    const m = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({ map: cloth(colour), roughness: 0.9, side: THREE.DoubleSide })
    );
    m.castShadow = true;
    m.receiveShadow = true;
    group.add(m);
    return { m, at, dir, pos, where, loose };
  });
  return {
    group,
    /** ribbon `i`: its dancer has gone `turn` round; `end` (group's measure) is the hand, `tail` what hangs on below it; not yet wound it leaves the
     *  pole at the angle `a0`; `drop`: that much lower */
    lay(i, turn, end, { tail = 0, a0 = null, drop = 0, slack = 0.03 } = {}) {
      const { m, at, dir, pos, where, loose } = all[i],
        // (it leaves the pole a quarter round behind the dancer, as a taut ribbon does)
        psi = clamp(turn - Math.acos(R / Math.max(0.5, Math.hypot(end.x, end.z))), 0, most),
        row = Math.floor(psi / STEP),
        q = psi > 0 || a0 === null ? at + dir * psi : a0,
        r = R + OVER * dir * clamp(5 * weave(psi), -1, 1);
      m.geometry.setDrawRange(0, loose + (psi > 0 ? row * 12 : 0));
      a.set(Math.cos(q) * r, FROM - DOWN * psi - drop, Math.sin(q) * r);
      // (across the ribbon where it lies on the pole)
      lying.set(-Math.sin(q) * dir * Math.sin(SLANT), upright, Math.cos(q) * dir * Math.sin(SLANT));
      const wound = clamp(psi / 0.5, 0, 1),
        L = way.subVectors(end, a).length();
      side.crossVectors(way.divideScalar(L || 1), SEEN).normalize();
      // (its front stays to the camera: the back of a paper is in the dark)
      if (side.dot(lying) < 0) lying.negate();
      const put = (j, w) => {
        pos[j * 6] = p.x - side0.x * w;
        pos[j * 6 + 1] = p.y - side0.y * w;
        pos[j * 6 + 2] = p.z - side0.z * w;
        pos[j * 6 + 3] = p.x + side0.x * w;
        pos[j * 6 + 4] = p.y + side0.y * w;
        pos[j * 6 + 5] = p.z + side0.z * w;
      };
      for (let j = 0; j < FREE; j++) {
        const t = (j / (FREE - 1)) ** 1.5,
          turnTo = clamp(t / 0.16, 0, 1),
          thin = clamp(t / 0.3, 0, 1);
        p.lerpVectors(a, end, t);
        p.y -= slack * L * 4 * t * (1 - t);
        side0.copy(side).lerp(lying, wound * (1 - turnTo)).normalize();
        put(j, THIN + (HALF * (0.45 + 0.55 * wound) - THIN) * (1 - thin * (2 - thin)));
      }
      side0.set(-1, 0, 0);
      for (let j = 0; j < TAIL; j++) {
        p.copy(end);
        p.y -= (tail * (j + 1)) / TAIL;
        p.z += 0.01;
        put(FREE + j, tail > 0.01 ? THIN : 0);
      }
      // (only the loose part goes to the graphics chip again)
      where.clearUpdateRanges();
      where.addUpdateRange(0, ROWS * 6);
      where.needsUpdate = true;
    }
  };
}
const side0 = new THREE.Vector3();
