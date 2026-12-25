// The sea: rows of wavy card, like a toy theatre, that turn along with the camera so it always looks at their front.
// Only the tiles of rows in the picture are drawn (one small mesh, many copies). Where land is, the rows are cut by a
// picture of the coast seen from above, not by their own shape: so the cut stays on the shore whichever way they lie.
//   turned   which way the rows lie. Near the ordinary view (yaw 0) they lie still; far round they come along
//   org      a point of the world on row 0. The rows turn round what the camera looks at, never round the world's middle
//            (far from it they would stream past)
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';
import { sheetOf, paper } from './kit.js';

const GAP = 0.75,
  SEGS = 8,
  FOOT = -1.08,
  // (how high the rows stand and how deep they go, for what is in the picture)
  TOP = -0.4,
  LOW = -1.1,
  MAX = 16000,
  BLUES = ['#5f9fae', '#6fb0b8', '#4f8ea2', '#7fbcc0', '#5a97a8'].map(c => new THREE.Color(c)),
  EDGE = new THREE.Color('#efe6d4');

/** which way the rows lie for a camera looking from `yaw`: still round 0 and round half a turn, facing it to the side */
const lie = yaw => yaw - Math.sin(2 * yaw) / 2;

/** the coast from above: white where the sea has waves */
function coast(masks, { x0, x1, z0, z1 }) {
  const k = Math.min(8, 2048 / (x1 - x0), 2048 / (z1 - z0)),
    c = document.createElement('canvas');
  c.width = Math.floor((x1 - x0) * k);
  c.height = Math.floor((z1 - z0) * k);
  const g = c.getContext('2d');
  g.fillStyle = '#fff';
  g.fillRect(0, 0, c.width, c.height);
  // (each shore on its own: the rows run on 0.4 under its edge, but not where another shore lies over it)
  const one = document.createElement('canvas'),
    o = one.getContext('2d');
  for (const p of masks) {
    const xs = p.map(q => (q[0] - x0) * k),
      zs = p.map(q => (q[1] - z0) * k),
      l = Math.floor(Math.min(...xs)) - 2,
      t = Math.floor(Math.min(...zs)) - 2;
    one.width = Math.ceil(Math.max(...xs)) - l + 2;
    one.height = Math.ceil(Math.max(...zs)) - t + 2;
    o.beginPath();
    p.forEach((q, i) => o.lineTo(xs[i] - l, zs[i] - t));
    o.closePath();
    o.fillStyle = '#000';
    o.fill();
    o.globalCompositeOperation = 'destination-out';
    o.lineWidth = 0.8 * k;
    o.lineJoin = 'round';
    o.stroke();
    g.drawImage(one, l, t);
  }
  const m = new THREE.CanvasTexture(c);
  m.format = THREE.RedFormat;
  m.flipY = false;
  m.generateMipmaps = false;
  m.minFilter = m.magFilter = THREE.LinearFilter;
  return m;
}

/** one tile: SEGS steps of a row, its front and its cut top edge. x: the step, y: 0 foot, 1 top, z: front or back */
function tile() {
  const p = [],
    n = [],
    e = [],
    quad = (a, b, c, d, nn, edge) => {
      for (const q of [a, b, c, a, c, d]) {
        p.push(...q);
        n.push(...nn);
        e.push(edge);
      }
    };
  for (let i = 0; i < SEGS; i++) {
    quad([i, 0, 0.025], [i + 1, 0, 0.025], [i + 1, 1, 0.025], [i, 1, 0.025], [0, 0, 1], 0);
    quad([i, 1, 0.025], [i + 1, 1, 0.025], [i + 1, 1, -0.025], [i, 1, -0.025], [0, 1, 0], 1);
  }
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((p.length / 3) * 2).fill(0), 2));
  g.setAttribute('aEdge', new THREE.Float32BufferAttribute(e, 1));
  return g;
}

/** o: { masks (the shores), x0, x1, z0, z1, fine (cuts per step along a wave) } */
export function turnSea(o) {
  const step = 1 / o.fine,
    long = SEGS * step,
    U = {
      uTick: { value: 0 },
      uOrg: { value: new THREE.Vector2() },
      uDir: { value: new THREE.Vector2(1, 0) },
      uStep: { value: step },
      uRect: { value: new THREE.Vector4(o.x0, o.z0, o.x1 - o.x0, o.z1 - o.z0) },
      uCoast: { value: coast(o.masks, o) }
    },
    geo = tile(),
    // [the row, where along it the tile begins, the row's own rhythm]
    at = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 3), 3),
    tint = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 3), 3);
  at.setUsage(THREE.DynamicDrawUsage);
  tint.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('aAt', at);
  geo.setAttribute('aTint', tint);
  const mat = sheetOf(paper('#5f9fae')).clone();
  mat.vertexColors = false;
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader =
      `attribute vec3 aAt, aTint; attribute float aEdge; varying vec3 vTint; varying vec2 vSea;
       uniform float uTick, uStep; uniform vec2 uOrg, uDir;\n` +
      sh.vertexShader
        .replace(
          '#include <uv_vertex>',
          `float su = aAt.y + position.x * uStep;
           float sh = position.y * (.5 + sin(su * 2.1 + aAt.z) * .085 + sin(su * .7 + aAt.z * 1.7) * .05);
           vec2 seaUv = aEdge > .5 ? vec2(su * .7, position.z * 20.) : vec2(su, sh);
           vMapUv = (mapTransform * vec3(seaUv, 1.)).xy;
           vBumpMapUv = (bumpMapTransform * vec3(seaUv, 1.)).xy;
           vTint = mix(aTint, vec3(${EDGE.r.toFixed(4)}, ${EDGE.g.toFixed(4)}, ${EDGE.b.toFixed(4)}), aEdge);`
        )
        .replace(
          '#include <beginnormal_vertex>',
          `vec3 objectNormal = vec3(normal.x * uDir.x - normal.z * uDir.y, normal.y, normal.x * uDir.y + normal.z * uDir.x);`
        )
        .replace(
          '#include <begin_vertex>',
          `float ru = su + sin(uTick * .05 + aAt.x * 1.7) * .12, rv = aAt.x * ${GAP} + position.z;
           vSea = uOrg + ru * uDir + rv * vec2(-uDir.y, uDir.x);
           vec3 transformed = vec3(vSea.x, ${FOOT} + sh, vSea.y);`
        );
    sh.fragmentShader =
      'varying vec3 vTint; varying vec2 vSea; uniform sampler2D uCoast; uniform vec4 uRect;\n' +
      sh.fragmentShader.replace(
        '#include <color_fragment>',
        `vec2 sc = (vSea - uRect.xy) / uRect.zw;
         if (sc.x < 0. || sc.y < 0. || sc.x > 1. || sc.y > 1. || texture2D(uCoast, sc).r < .5) discard;
         diffuseColor.rgb *= vTint;`
      );
  };
  mat.customProgramCacheKey = () => 'turnsea';
  const m = new THREE.Mesh(geo, mat);
  m.receiveShadow = true;
  m.frustumCulled = false;
  m.userData.live = true;

  let turned = null,
    drawn = '';
  const org = U.uOrg.value,
    dir = U.uDir.value;

  /** the camera looks at (x, z) from `yaw` */
  const face = (yaw, x, z) => {
    const to = lie(yaw);
    if (turned === null) turned = 0;
    const d = to - turned;
    if (Math.abs(Math.sin(d / 2)) > 1e-5) {
      const c = Math.cos(d),
        s = Math.sin(d),
        dx = org.x - x,
        dz = org.y - z;
      org.set(x + dx * c + dz * s, z - dx * s + dz * c);
    }
    turned = to;
    // (a row runs to the camera's right)
    dir.set(Math.cos(to), -Math.sin(to));
  };

  /* which tiles are in the picture: the camera's view cut off between the rows' tops and feet, seen from above */
  const corner = [...Array(8)].map(() => new THREE.Vector3()),
    SIDES = [0, 1, 2, 3].flatMap(i => [
      [i, (i + 1) % 4],
      [i + 4, ((i + 1) % 4) + 4],
      [i, i + 4]
    ]),
    NDC = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1]
    ];
  const cull = eye => {
    const pts = [],
      put = (x, z) => {
        const dx = x - org.x,
          dz = z - org.y;
        pts.push([dx * dir.x + dz * dir.y, -dx * dir.y + dz * dir.x]);
      };
    corner.forEach((c, i) => c.set(...NDC[i % 4], i < 4 ? -1 : 1).unproject(eye));
    for (const c of corner) if (c.y >= LOW && c.y <= TOP) put(c.x, c.z);
    for (const [i, j] of SIDES) {
      const a = corner[i],
        b = corner[j];
      for (const y of [LOW, TOP]) {
        if (a.y > y === b.y > y) continue;
        const k = (y - a.y) / (b.y - a.y);
        put(a.x + (b.x - a.x) * k, a.z + (b.z - a.z) * k);
      }
    }
    if (pts.length < 3) return 0;
    // (every line between two of them: the widest of those is the outline)
    let v0 = Infinity,
      v1 = -Infinity;
    for (const p of pts) {
      v0 = Math.min(v0, p[1]);
      v1 = Math.max(v1, p[1]);
    }
    const R = U.uRect.value,
      r = long / 2 + 0.2;
    let n = 0;
    // (the nearest rows first: what stands behind them is then not painted twice)
    for (let k = Math.ceil(v1 / GAP) + 1; k >= Math.floor(v0 / GAP) - 1; k--) {
      const v = Math.min(v1, Math.max(v0, k * GAP));
      let a = Infinity,
        b = -Infinity;
      for (let i = 0; i < pts.length; i++)
        for (let j = i; j < pts.length; j++) {
          const p = pts[i],
            q = pts[j];
          if ((p[1] < v && q[1] < v) || (p[1] > v && q[1] > v)) continue;
          const f = Math.abs(q[1] - p[1]) < 1e-6 ? 0 : (v - p[1]) / (q[1] - p[1]),
            u = p[0] + (q[0] - p[0]) * f;
          a = Math.min(a, u);
          b = Math.max(b, u);
          if (f === 0) {
            a = Math.min(a, q[0]);
            b = Math.max(b, q[0]);
          }
        }
      const own = (Math.abs(Math.sin((k + 7) * 12.9898) * 43758.5453) % 1) * Math.PI * 2,
        col = BLUES[((k % 5) + 5) % 5];
      for (let i = Math.floor((a - 1) / long); i * long < b + 1 && n < MAX; i++) {
        const u = i * long,
          x = org.x + (u + long / 2) * dir.x - k * GAP * dir.y,
          z = org.y + (u + long / 2) * dir.y + k * GAP * dir.x;
        if (x < R.x - r || z < R.y - r || x > R.x + R.z + r || z > R.y + R.w + r) continue;
        at.setXYZ(n, k, u, own);
        tint.setXYZ(n, col.r, col.g, col.b);
        n++;
      }
    }
    return n;
  };
  return {
    m,
    face,
    tick: t => (U.uTick.value = t),
    /** just before the picture is drawn */
    see(eye) {
      const now = [...eye.matrixWorld.elements, ...eye.projectionMatrix.elements, org.x, org.y, turned]
        .map(v => (v || 0).toFixed(3))
        .join();
      if (now === drawn) return;
      drawn = now;
      const n = cull(eye);
      geo.instanceCount = n;
      m.visible = n > 0;
      for (const q of [at, tint]) {
        q.clearUpdateRanges();
        q.addUpdateRange(0, n * 3);
        q.needsUpdate = true;
      }
    },
    state: () => ({ turned, tiles: geo.instanceCount, org: [org.x, org.y] }),
    dispose() {
      geo.dispose();
      U.uCoast.value.dispose();
      mat.dispose();
    }
  };
}
