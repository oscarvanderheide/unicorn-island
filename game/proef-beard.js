// The king's beard, metres and metres of it: the way from the castle's door to his tree, three times round the trunk, and in the
// end the rope that pulls his castle upright. One white ribbon through any points; what lies on the ground lies flat, what
// hangs or is pulled tight shows its face to us.
import { THREE } from './kit.js';
import { cutout, line, piece, P } from './cut.js';

const MAX = 220;
export function beard(S, wide = 0.36) {
  // one curl of it, that fits onto itself: a waving edge on both sides, and strands
  const W = 240,
    H = 96,
    t = new THREE.CanvasTexture(
      cutout(
        W,
        H,
        g => {
          const up = [],
            down = [];
          for (let i = -1; i <= 25; i++) {
            const x = i * 10,
              a = (x / W) * Math.PI * 2;
            up.push([x, 16 + Math.sin(a * 3) * 6]);
            down.push([x, 80 + Math.sin(a * 3 + 1.7) * 6]);
          }
          piece(g, '#fcf8f1', P([...up, ...down.reverse()]), 0.8);
          for (const [y, o] of [[32, 0], [48, 1.2], [64, 2.3]])
            line(g, '#cfc3d6', 3.4, Array.from({ length: 27 }, (_, i) => [(i - 1) * 10, y + Math.sin(((i - 1) / 24) * Math.PI * 6 + o) * 5]));
        },
        null,
        1.4
      )
    );
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.anisotropy = 8;
  const geo = new THREE.BufferGeometry(),
    pos = new Float32Array(MAX * 6),
    nor = new Float32Array(MAX * 6),
    uv = new Float32Array(MAX * 4),
    idx = [];
  for (let i = 0; i < MAX - 1; i++) idx.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.setIndex(idx);
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.95 })),
    g = new THREE.Group();
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5, side: THREE.DoubleSide });
  mesh.frustumCulled = false;
  g.userData.live = g.userData.walkIn = true;
  g.add(mesh);
  S.root.add(g);
  const me = {
    g,
    mesh,
    /** through these points: [x, y, z, face?]; `face`: it hangs or is tight, so it is turned to us and not to the sky */
    draw(pts, w = wide) {
      const n = Math.min(MAX, pts.length);
      let far = 0;
      for (let i = 0; i < n; i++) {
        const p = pts[i],
          a = pts[Math.max(0, i - 1)],
          b = pts[Math.min(n - 1, i + 1)];
        let dx = b[0] - a[0],
          dy = b[1] - a[1],
          dz = b[2] - a[2];
        const l = Math.hypot(dx, dy, dz) || 1;
        dx /= l;
        dy /= l;
        dz /= l;
        if (i) far += Math.hypot(p[0] - a[0], p[1] - a[1], p[2] - a[2]) * (i === n - 1 || i === 0 ? 1 : 1);
        // (across it: level with the ground, or along the picture)
        const f = p[3] ?? 0,
          ux = 0,
          uy = 1 - f + f * 0.25,
          uz = f * 0.97;
        let cx = dy * uz - dz * uy,
          cy = dz * ux - dx * uz,
          cz = dx * uy - dy * ux;
        const c = Math.hypot(cx, cy, cz) || 1;
        cx *= (w / 2 / c) * (p[4] ?? 1);
        cy *= (w / 2 / c) * (p[4] ?? 1);
        cz *= (w / 2 / c) * (p[4] ?? 1);
        const k = i * 6;
        pos[k] = p[0] + cx;
        pos[k + 1] = p[1] + cy;
        pos[k + 2] = p[2] + cz;
        pos[k + 3] = p[0] - cx;
        pos[k + 4] = p[1] - cy;
        pos[k + 5] = p[2] - cz;
        for (const j of [0, 3]) {
          nor[k + j] = 0;
          nor[k + j + 1] = uy;
          nor[k + j + 2] = uz;
        }
        const s = far / (w * 2.5);
        uv[i * 4] = uv[i * 4 + 2] = s;
        uv[i * 4 + 1] = 1;
        uv[i * 4 + 3] = 0;
      }
      geo.setDrawRange(0, Math.max(0, n - 1) * 6);
      for (const q of ['position', 'normal', 'uv']) geo.attributes[q].needsUpdate = true;
      g.visible = n > 1;
    }
  };
  me.draw([]);
  return me;
}
