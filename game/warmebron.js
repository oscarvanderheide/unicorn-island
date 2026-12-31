// The warm springs of the castle's west wing (docs/islands/kasteel-plan.md, beat 6, the first shot): a playground with no goal.
// Everything answers a finger and nothing has to be done.
//   the water     two round pools in terraces of pale stone. A finger makes real rings in them (a little wave tank,
//                 `tank` below): they run out, bounce off the stone and cross, and whatever floats rides on them. The upper
//                 pool runs over into the lower one, the lower one away under a stone
//   the duck      folded paper. It drifts with the current, over the lip, round the lower pool, under the stone and comes up
//                 again with a plop out of the spring. Held under the water it pops up; lifted out it falls in; put on a big
//                 flower, the flower bows under it and throws it softly back
//   the steam     stands over the upper pool. A finger pushes it: it curls, clears and comes back, and after a good stir it
//                 is for a moment a hare, a whale, a duck or a heart
//   the flowers   enormous. Pulled down they whip back. The shy bud beside the pool opens in the warmth of steam that is
//                 pushed over it, and the bee asleep in it takes a turn
//   sitting in it a tap on the upper pool: she climbs in, the unicorn beside her; low and close, the garden high round her.
//                 The button or a tap beside the pool and she climbs out
//   the cave      warm stones that glow at night and ring when touched. The baby dragon knows it: with her near he runs in,
//                 turns round, curls up and purrs little rings. He comes out when she goes on, or another toy wants him
//
//   warmebron(S, { x, y, z, dragon, lamp })   x, z: the middle of the ground it lies on (the set's measure), y its height
//     dragon   what the dragon's maker gave ({ f, step, state }), or a function that gives it. Its step is wrapped, so his
//              own ways go on whenever he is not in the cave. Left out: an empty cave
//     lamp     which of the set's lamps lights the cave (S.lamp)
import {
  THREE,
  paper,
  slab,
  card,
  blob,
  circlePts,
  whiteEdge,
  facet,
  rng,
  clamp,
  lerp,
  PAPER,
  lazyTex,
  sandMap,
  sandBump
} from './kit.js';
import { cutout } from './cut.js';
import { BLOEM, KNOP, knop, BLAD, VOUWEEND, BIJ } from './bronkaarten.js';
import { KID, kidPoints } from './kids.js';
import { run } from './sister.js';

export { BLAD } from './bronkaarten.js';

const smooth = k => k * k * (3 - 2 * k),
  TAU = Math.PI * 2,
  // the two pools: middle, radius, the water's height over the ground
  U = { x: -1.6, z: -0.1, r: 1.9, y: 0.52 },
  W = { x: 2.15, z: 0.75, r: 1.15, y: 0.32 },
  // where the water comes up, and the stone it runs away under
  SPRING = [U.x - 0.8, U.z - 1.2],
  HOLE = [3.95, 0.35],
  // her seat in the water, and the unicorn's
  SEAT = [U.x + 0.2, U.z - 0.45],
  USEAT = [U.x - 1.02, U.z + 0.2],
  // the upright sheet the steam stands in
  MIST = U.z - 1.05,
  CAVE = { x: -5.55, z: -3.35, a: 0.24 };
const way = (a, b) => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
};
const D1 = way([U.x, U.z], [W.x, W.z]),
  D2 = way([W.x, W.z], HOLE);

/** the leaves at the flowers' feet and by the cave, for the island's card field (kind `blad`): x, z of the same middle */
export function bronPlants(flora, { x, y, z }) {
  for (const [dx, dz, v, s] of [
    [-6.35, 0.75, 0, 1.05],
    [-5.5, 0.95, 2, 1],
    [-5.15, 2.15, 1, 0.95],
    [-4.35, 2.45, 2, 0.8],
    [5.35, -0.55, 1, 1],
    [6.25, 0.1, 0, 0.95],
    [5.75, 1.5, 2, 0.9]
  ])
    flora.add('blad', x + dx, y + 0.01, z + dz, { v, scale: s, flip: dx > 0 });
}

/* ---------------- the wave tank: a round sheet of water that answers ---------------- */
/** h: how high the water stands in each cell; every cell is pulled towards its neighbours. The picture is cut from the same
 *  numbers: where the water stands high lies a pale sheet of paper, where it is low a dark one */
function tank({ x, z, r, y }, n, cols) {
  const N = n * n,
    h = new Float32Array(N),
    v = new Float32Array(N),
    wet = new Uint8Array(N),
    pix = new Uint8Array(N).fill(128),
    k = (n - 3) / (2 * r),
    DX = 1 / k,
    cell = q => (q + r) * k + 1;
  for (let j = 1; j < n - 1; j++)
    for (let i = 1; i < n - 1; i++)
      wet[j * n + i] = Math.hypot((i - 1) / k - r, (j - 1) / k - r) < r + DX * 0.4 ? 1 : 0;
  const map = new THREE.DataTexture(pix, n, n, THREE.RedFormat);
  map.magFilter = map.minFilter = THREE.LinearFilter;
  map.needsUpdate = true;
  const uni = {
      tH: { value: map },
      nH: { value: n },
      cA: { value: new THREE.Color(cols[0]) },
      cB: { value: new THREE.Color(cols[1]) },
      cC: { value: new THREE.Color(cols[2]) },
      cUp: { value: new THREE.Color(cols[3]) },
      cTop: { value: new THREE.Color(cols[4]) },
      cLow: { value: new THREE.Color(cols[5]) }
    },
    geo = new THREE.CircleGeometry(r + 0.05, 56);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.75,
    emissive: cols[1],
    emissiveIntensity: 0.1
  });
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, uni);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vPool;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvPool = position.xz / ${r.toFixed(4)};`);
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec2 vPool;
uniform sampler2D tH; uniform float nH;
uniform vec3 cA, cB, cC, cUp, cTop, cLow;
float cutAt(float at, float v) { float w = fwidth(v) * 0.8 + 0.0001; return smoothstep(at - w, at + w, v); }`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
{
  float t = texture2D(tH, (vPool * 0.5 + 0.5) * ((nH - 3.0) / nH) + 1.5 / nH).r * 2.0 - 1.004;
  float a = atan(vPool.y, vPool.x), d = length(vPool) + 0.025 * sin(a * 5.0 + 1.0) + 0.016 * sin(a * 9.0);
  vec3 c = mix(cA, cB, cutAt(0.55, d));
  c = mix(c, cC, cutAt(0.84, d));
  c = mix(cLow, c, 0.45 + 0.55 * cutAt(-0.13, t));
  c = mix(c, cUp, 0.75 * cutAt(0.12, t));
  c = mix(c, cTop, cutAt(0.36, t));
  diffuseColor.rgb *= c;
}`
      );
  };
  mat.customProgramCacheKey = () => 'bronwater' + r;
  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  mesh.position.set(x, y, z);
  mesh.userData.live = true;
  const val = (px, pz) => {
    const i = Math.round(cell(px - x)),
      j = Math.round(cell(pz - z));
    return i < 0 || j < 0 || i >= n || j >= n ? 0 : h[j * n + i];
  };
  let owe = 0;
  return {
    x,
    z,
    r,
    y,
    mesh,
    val,
    slope: (px, pz) => [
      (val(px + DX, pz) - val(px - DX, pz)) * k * 0.5,
      (val(px, pz + DX) - val(px, pz - DX)) * k * 0.5
    ],
    inside: (px, pz, m = 0) => Math.hypot(px - x, pz - z) < r - m,
    /** press the water down (`a` below 0) or lift it, over a round of radius `w` */
    push(px, pz, w, a) {
      const ci = cell(px - x),
        cj = cell(pz - z),
        m = Math.ceil(w * k * 1.8);
      for (let j = Math.max(1, Math.floor(cj - m)); j <= Math.min(n - 2, cj + m); j++)
        for (let i = Math.max(1, Math.floor(ci - m)); i <= Math.min(n - 2, ci + m); i++) {
          const o = j * n + i;
          if (wet[o]) h[o] = clamp(h[o] + a * Math.exp(-((i - ci) ** 2 + (j - cj) ** 2) / (w * k) ** 2), -0.2, 0.2);
        }
    },
    /** how much is moving (tests) */
    stir: () => h.reduce((s, q) => s + Math.abs(q), 0) / N,
    step(dt) {
      const T = 1 / 60,
        g = 2.9 * k * k * T;
      for (owe = Math.min(owe + dt, 0.12); owe >= T; owe -= T) {
        let sum = 0,
          m = 0;
        for (let j = 1; j < n - 1; j++)
          for (let i = 1; i < n - 1; i++) {
            const o = j * n + i;
            if (!wet[o]) continue;
            const q = h[o],
              l =
                (wet[o - 1] ? h[o - 1] : q) +
                (wet[o + 1] ? h[o + 1] : q) +
                (wet[o - n] ? h[o - n] : q) +
                (wet[o + n] ? h[o + n] : q) -
                4 * q;
            v[o] = (v[o] + l * g) * 0.984;
          }
        for (let o = 0; o < N; o++)
          if (wet[o]) {
            h[o] = (h[o] + v[o] * T) * 0.998;
            sum += h[o];
            m++;
          }
        // (the pool holds what it holds: a push makes rings, not more water)
        sum /= m;
        for (let o = 0; o < N; o++) if (wet[o]) h[o] -= sum;
      }
      for (let o = 0; o < N; o++) pix[o] = clamp(128 + h[o] * 1100, 0, 255);
      map.needsUpdate = true;
    }
  };
}

/* ---------------- what the steam can be for a moment: rounds [x, y, r], and where its eye is ---------------- */
const SHAPES = {
  haas: {
    eye: [-0.46, 0.26],
    at: [
      [0.02, -0.32, 0.42],
      [0.36, -0.4, 0.36],
      [-0.14, -0.5, 0.32],
      [0.74, -0.34, 0.17],
      [-0.34, 0.18, 0.31],
      [-0.54, 0.12, 0.2],
      [-0.2, 0.52, 0.13],
      [-0.14, 0.72, 0.13],
      [-0.08, 0.92, 0.11],
      [-0.42, 0.54, 0.12],
      [-0.42, 0.75, 0.12],
      [-0.4, 0.96, 0.1],
      [-0.36, -0.74, 0.16],
      [0.1, -0.76, 0.2],
      [0.44, -0.72, 0.2]
    ]
  },
  walvis: {
    eye: [-0.62, 0.02],
    at: [
      [-0.1, 0, 0.45],
      [-0.45, -0.04, 0.38],
      [0.3, -0.02, 0.38],
      [0.62, 0.08, 0.26],
      [0.86, 0.26, 0.18],
      [1.06, 0.48, 0.17],
      [0.8, 0.52, 0.16],
      [-0.72, -0.12, 0.24],
      [-0.1, -0.24, 0.36],
      [0.25, -0.22, 0.3],
      [-0.45, -0.24, 0.3],
      [-0.3, 0.6, 0.09],
      [-0.32, 0.78, 0.1],
      [-0.52, 0.92, 0.13],
      [-0.12, 0.94, 0.13]
    ]
  },
  eend: {
    eye: [-0.44, 0.42],
    at: [
      [0.12, -0.3, 0.42],
      [0.48, -0.26, 0.32],
      [-0.18, -0.34, 0.32],
      [0.78, -0.06, 0.2],
      [0.94, 0.12, 0.13],
      [0.02, -0.5, 0.3],
      [0.38, -0.5, 0.28],
      [-0.3, 0.04, 0.22],
      [-0.36, 0.34, 0.3],
      [-0.5, 0.3, 0.2],
      [-0.7, 0.28, 0.12],
      [-0.84, 0.25, 0.09],
      [0.3, -0.12, 0.26]
    ]
  },
  hart: {
    eye: null,
    at: [
      [0, -0.72, 0.13],
      [-0.16, -0.54, 0.2],
      [0.16, -0.54, 0.2],
      [0, -0.32, 0.28],
      [-0.36, -0.3, 0.26],
      [0.36, -0.3, 0.26],
      [-0.6, 0.02, 0.26],
      [0.6, 0.02, 0.26],
      [-0.26, 0, 0.32],
      [0.26, 0, 0.32],
      [-0.5, 0.32, 0.3],
      [0.5, 0.32, 0.3],
      [-0.22, 0.32, 0.24],
      [0.22, 0.32, 0.24]
    ]
  }
};

export function warmebron(S, o) {
  const { girl, uni, sfx } = S,
    X = o.x,
    Y = o.y,
    Z = o.z,
    [OX, OZ] = S.at([0, 0]),
    wX = OX + X,
    wZ = OZ + Z,
    R = rng(6061),
    V3 = (x, y, z) => new THREE.Vector3(x, y, z),
    P = (c, e) => paper(c, e),
    G = new THREE.Group(),
    L = new THREE.Group();
  // G stands still (glued with the island), L moves
  G.position.set(X, Y, Z);
  L.position.set(X, Y, Z);
  L.userData.live = true;
  L.name = 'warmebron';
  S.root.add(G, L);
  let time = 0,
    rung = 0,
    popped = 0;

  /* ---------------- the ground: warm sand, terraces of pale stone round the pools ---------------- */
  const ROCK = ['#d19c88', '#c98b78', '#dcae92', '#cf9a86'].map(c => P(c, { extra: { flatShading: true } })),
    SIDE = P('#e8d3ba');
  G.add(
    slab(
      blob(0.1, 0.1, 5.1, 3.05, 6100, 60, 0.05),
      0.014,
      0.03,
      P('#e2c29a', { map: sandMap, bump: sandBump }),
      whiteEdge
    )
  );
  for (const [x, z, r] of [
    [2.0, -5.9, 0.36],
    [1.35, -5.1, 0.33],
    [0.95, -4.25, 0.36],
    [0.35, -3.5, 0.34]
  ])
    G.add(slab(blob(x, z, r, r * 0.8, Math.round(x * 100), 12, 0.05), 0.045, 0.06, P('#ead9c2'), whiteEdge));
  /** a piece of a round kerb, from angle a0 to a1 */
  const kerb = (c, r0, r1, a0, a1) => {
    const pts = [],
      n = Math.ceil((a1 - a0) * 7);
    for (let i = 0; i <= n; i++) {
      const a = a0 + ((a1 - a0) * i) / n,
        r = r1 * (1 + 0.018 * Math.sin(a * 7) + 0.012 * Math.sin(a * 11 + 1));
      pts.push([c.x + Math.cos(a) * r, c.z + Math.sin(a) * r]);
    }
    for (let i = n; i >= 0; i--) {
      const a = a0 + ((a1 - a0) * i) / n;
      pts.push([c.x + Math.cos(a) * r0, c.z + Math.sin(a) * r0]);
    }
    return pts;
  };
  const A1 = Math.atan2(D1[1], D1[0]),
    A2 = Math.atan2(D2[1], D2[0]),
    IN1 = A1 + Math.PI;
  G.add(slab(blob(U.x, U.z, U.r + 0.74, U.r + 0.62, 6101, 40, 0.035), 0.17, 0.2, P('#ecdac2'), SIDE));
  G.add(slab(blob(U.x, U.z, U.r + 0.48, U.r + 0.42, 6102, 40, 0.025), 0.36, 0.38, P('#e4cdb0'), SIDE));
  G.add(slab(kerb(U, U.r - 0.02, U.r + 0.3, A1 + 0.17, A1 + TAU - 0.17), U.y + 0.09, 0.3, P('#f3e6d3'), P('#dcc3a6')));
  G.add(slab(blob(W.x, W.z, W.r + 0.5, W.r + 0.44, 6103, 34, 0.035), 0.15, 0.18, P('#e6cfb2'), SIDE));
  G.add(slab(kerb(W, W.r - 0.02, W.r + 0.24, A2 + 0.2, IN1 - 0.3), W.y + 0.08, 0.26, P('#f3e6d3'), P('#dcc3a6')));
  G.add(slab(kerb(W, W.r - 0.02, W.r + 0.24, IN1 + 0.3 - TAU, A2 - 0.2), W.y + 0.08, 0.26, P('#f3e6d3'), P('#dcc3a6')));
  const stone = (x, y, z, w, h, d, i, ry = R() * 6, to = G) => {
      const m = new THREE.Mesh(facet(new THREE.DodecahedronGeometry(1, 0)), ROCK[i % 4]);
      m.scale.set(w, h, d);
      m.rotation.y = ry;
      m.position.set(x, y, z);
      m.castShadow = m.receiveShadow = true;
      to.add(m);
      return m;
    },
    block = (c, dir, s, len, top, w, col) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(len, top, w), P(col));
      m.position.set(c.x + dir[0] * s, top / 2, c.z + dir[1] * s);
      m.rotation.y = -Math.atan2(dir[1], dir[0]);
      m.castShadow = m.receiveShadow = true;
      G.add(m);
    };
  // the overflow's three steps, and the channel out of the lower pool under its stones
  block(U, D1, 2.06, 0.34, 0.5, 0.78, '#efdfc8');
  block(U, D1, 2.32, 0.24, 0.4, 0.74, '#e6cfb2');
  block(U, D1, 2.56, 0.26, 0.3, 0.72, '#efdfc8');
  block(W, D2, 1.52, 0.74, 0.28, 0.5, '#efdfc8');
  for (const s of [-1, 1]) {
    const c = { x: W.x - D2[1] * s * 0.27, z: W.z + D2[0] * s * 0.27 };
    block(c, D2, 1.52, 0.66, 0.4, 0.1, '#dcc3a6');
  }
  stone(HOLE[0] + 0.2, 0.12, HOLE[1] + 0.4, 0.42, 0.36, 0.26, 0, 0.3);
  stone(HOLE[0] + 0.3, 0.16, HOLE[1] - 0.34, 0.4, 0.38, 0.28, 1, 1.2);
  stone(HOLE[0] + 0.62, 0.1, HOLE[1] + 0.02, 0.36, 0.42, 0.4, 2, 2.2);
  // (the dark under it)
  {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.42), P('#5c4a50'));
    m.position.set(HOLE[0] + 0.24, 0.15, HOLE[1]);
    G.add(m);
  }
  // a few boulders where the warm water comes up out of the rock
  stone(U.x - 1.62, 0.1, U.z - 1.86, 0.52, 0.38, 0.4, 1, 0.6);
  stone(U.x - 0.86, 0.1, U.z - 2.16, 0.4, 0.36, 0.32, 0, 1.9);
  stone(U.x - 2.16, 0.18, U.z - 1.42, 0.32, 0.3, 0.3, 2, 2.6);
  S.solid({ x: X + U.x, z: Z + U.z, r: U.r + 0.3 });
  S.solid({ x: X + W.x, z: Z + W.z, r: W.r + 0.24 });
  S.solid({ x: X + U.x + D1[0] * 2.35, z: Z + U.z + D1[1] * 2.35, r: 0.34 });
  S.solid({ x: X + HOLE[0] + 0.15, z: Z + HOLE[1], r: 0.62 });
  S.solid({ x: X + U.x - 1.4, z: Z + U.z - 1.95, r: 0.5 });

  /* ---------------- the water ---------------- */
  const COLS = ['#6fbcb4', '#8fd0c3', '#bfe5d3', '#d9f0e2', '#fbf8ec', '#4f9f9b'],
    pu = tank(U, 60, COLS),
    pw = tank(W, 40, COLS);
  L.add(pu.mesh, pw.mesh);
  // running water: a strip over the steps, its paler threads sliding along
  const runs = lazyTex(() => {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 128;
    const g = c.getContext('2d'),
      q = rng(6110);
    g.fillStyle = '#a5dacb';
    g.fillRect(0, 0, 64, 128);
    for (let i = 0; i < 9; i++) {
      const x = 4 + i * 6.6,
        y = q() * 128,
        l = 22 + q() * 34;
      g.fillStyle = i % 3 ? '#d9f0e2' : '#f8f6ea';
      for (const d of [0, -128, 128]) {
        g.beginPath();
        g.ellipse(x, y + d, 2.2 + q() * 0.4, l / 2, 0, 0, 7);
        g.fill();
      }
    }
    return c;
  });
  runs.wrapS = runs.wrapT = THREE.RepeatWrapping;
  runs.colorSpace = THREE.SRGBColorSpace;
  const runMat = new THREE.MeshStandardMaterial({
    map: runs,
    roughness: 0.8,
    side: THREE.DoubleSide,
    emissive: '#8fd0c3',
    emissiveIntensity: 0.1
  });
  const strip = (c, dir, prof, w) => {
    const pos = [],
      uv = [],
      idx = [];
    let len = 0;
    prof.forEach(([s, y], i) => {
      if (i) len += Math.hypot(s - prof[i - 1][0], y - prof[i - 1][1]);
      for (const k of [-1, 1]) {
        pos.push(c.x + dir[0] * s - dir[1] * k * w, y, c.z + dir[1] * s + dir[0] * k * w);
        uv.push(k * 0.5 + 0.5, -len * 0.9);
      }
      if (i) idx.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, runMat);
    m.receiveShadow = true;
    L.add(m);
  };
  const FALL = [
      [1.74, 0.53],
      [2.2, 0.53],
      [2.25, 0.43],
      [2.42, 0.43],
      [2.47, 0.345],
      [2.95, 0.335]
    ],
    AWAY = [
      [0.98, 0.335],
      [1.8, 0.33],
      [1.98, 0.1]
    ];
  strip(U, D1, FALL, 0.27);
  strip(W, D2, AWAY, 0.18);
  // the spring's bubbles: small rounds of paper that swell and burst
  const DISC = new THREE.CircleGeometry(1, 14);
  DISC.rotateX(-Math.PI / 2);
  const bubbles = Array.from({ length: 6 }, (_, i) => {
    const m = new THREE.Mesh(DISC, P(i % 2 ? '#fbf8ec' : '#d9f0e2'));
    L.add(m);
    return { m, t: i / 6, x: 0, z: 0, s: 0.05 };
  });
  let gurgle = 0;
  const DROPS = ['#d9f0e2', '#fbf8ec'],
    spray = (x, y, z, n, up = 1.6) => S.confetti(wX + x, Y + y, wZ + z, DROPS, n, S.circleGeo, up);
  // The duck loops through both pools even when the camera is at the lake.
  const hearPools = () => !S.flying() && S.audible(wX, wZ, 7);
  let wetAt = -9;
  const plash = (v = 0.6) => {
    if (!hearPools() || time - wetAt < 0.16) return;
    wetAt = time;
    sfx.splash(v);
  };

  /* ---------------- drawings that stand up and turn to us ---------------- */
  const sheet = (D, draw, s = 1.5) => {
    const t = lazyTex(() => cutout(D.w, D.h, draw, PAPER, s));
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  };
  /** a card of drawing D, `foot` (parts of its height) at its own middle. Its pictures: one per draw function */
  const stand = (D, draws, foot = 0, size = D.size) => {
    const maps = draws.map(d => sheet(D, d)),
      geo = new THREE.PlaneGeometry((size * D.w) / D.h, size);
    geo.translate(0, size * (0.5 - foot), 0);
    const mat = new THREE.MeshStandardMaterial({
        map: maps[0],
        alphaTest: 0.5,
        side: THREE.DoubleSide,
        roughness: 0.9
      }),
      m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    return {
      m,
      show(i) {
        if (mat.map === maps[i]) return;
        mat.map = maps[i];
      }
    };
  };
  let yaw = 0;
  const right = () => [Math.cos(yaw), -Math.sin(yaw)];

  /* ---------------- the enormous flowers: a long stalk that bends, a heavy head ---------------- */
  const STALK = new THREE.MeshStandardMaterial({ color: '#7f9d63', roughness: 0.9, side: THREE.DoubleSide }),
    SEG = 12;
  /** x, z: its foot; tip: where its head hangs, sideways and up; v: its colour, or 'knop' */
  const flower = (x, z, tip, size, v) => {
    const g = new THREE.Group(),
      shy = v === 'knop',
      head = shy
        ? stand(
            KNOP,
            [0, 1, 2, 3].map(f => c => knop(c, f)),
            0.1,
            size
          )
        : stand(BLOEM, [c => BLOEM.draw(c, v)], 0.5, size),
      geo = new THREE.BufferGeometry(),
      pos = new Float32Array((SEG + 1) * 6),
      nor = new Float32Array((SEG + 1) * 6),
      idx = [];
    for (let i = 0; i <= SEG; i++) nor[i * 6 + 2] = nor[i * 6 + 5] = 1;
    for (let i = 0; i < SEG; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    geo.setIndex(idx);
    const stalk = new THREE.Mesh(geo, STALK);
    stalk.castShadow = true;
    stalk.frustumCulled = false;
    head.m.position.z = 0.03;
    g.add(stalk, head.m);
    g.position.set(x, 0, z);
    L.add(g);
    S.solid({ x: X + x, z: Z + z, r: 0.14 });
    const f = { x, z, tip, size, shy, g, head, dx: 0, dy: 0, vx: 0, vy: 0, load: 0, held: null, warm: 0, ph: x * 3.1 };
    /** where its head is (this place's measure) */
    f.at = () => {
      const [rx, rz] = right(),
        q = tip[0] + f.dx;
      return [x + rx * q, tip[1] + f.dy + (shy ? size * 0.3 : 0), z + rz * q];
    };
    f.step = dt => {
      g.rotation.y = yaw;
      if (f.held) {
        const k = Math.min(1, dt * 14);
        f.vx = f.vy = 0;
        f.dx += (f.held[0] - f.dx) * k;
        f.dy += (f.held[1] - f.dy) * k;
      } else {
        // (a slow heavy spring; what sits on it weighs it down)
        for (let n = Math.ceil(dt / 0.02), t = dt / n; n > 0; n--) {
          f.vx += (-f.dx * 30 + f.load * 7 * Math.sign(tip[0] || 1) - f.vx * 2.1) * t;
          f.vy += (-f.dy * 30 - f.load * 19 - f.vy * 2.3) * t;
          f.dx += f.vx * t;
          f.dy += f.vy * t;
        }
      }
      const tx = tip[0] + f.dx + Math.sin(time * 0.7 + f.ph) * 0.012,
        ty = tip[1] + f.dy,
        // (the stalk goes up straight and hangs over at its end: pulled down, it bows from higher up)
        cx = tip[0] * 0.05 + f.dx * 0.3,
        cy = tip[1] * 0.92 + Math.max(0, -f.dy) * 0.25;
      let a = 0;
      for (let i = 0; i <= SEG; i++) {
        const t = i / SEG,
          px = 2 * t * (1 - t) * cx + t * t * tx,
          py = 2 * t * (1 - t) * cy + t * t * ty,
          ux = 2 * (1 - t) * cx + 2 * t * (tx - cx),
          uy = 2 * (1 - t) * cy + 2 * t * (ty - cy),
          l = Math.hypot(ux, uy) || 1,
          w = 0.075 - 0.032 * t;
        a = Math.atan2(ux, uy);
        pos.set([px - (uy / l) * w, py + (ux / l) * w, 0, px + (uy / l) * w, py - (ux / l) * w, 0], i * 6);
      }
      geo.attributes.position.needsUpdate = true;
      head.m.position.x = tx;
      head.m.position.y = ty;
      head.m.rotation.z = -a * (shy ? 0.45 : 0.3);
    };
    return f;
  };
  const flowers = [
      flower(-5.4, 0.35, [0.55, 3.2], 1.85, 0),
      flower(-4.85, 1.75, [-0.28, 1.85], 1.45, 1),
      flower(5.75, -0.85, [-0.36, 2.0], 1.5, 2),
      flower(6.2, 1.1, [0.2, 1.95], 1.35, 1)
    ],
    bud = flower(-3.82, -1.5, [-0.26, 1.6], 1.3, 'knop');
  flowers.push(bud);
  const petals = (f, n) => {
    const [x, y, z] = f.at();
    S.confetti(
      wX + x,
      Y + y,
      wZ + z + 0.1,
      f.shy ? ['#cdaae0', '#f8e09a'] : ['#f6dc8e', '#f3b9a4', '#f8dde4'],
      n,
      undefined,
      0.8,
      true
    );
  };
  // who sleeps in the bud
  const bee = stand(BIJ, [c => BIJ.draw(c, 0), c => BIJ.draw(c, 1)], 0.5);
  bee.m.visible = false;
  L.add(bee.m);
  let beeT = -1,
    opened = 0,
    budSteam = 0;
  const stepBud = dt => {
    const was = bud.warm,
      [bx, by] = bud.at();
    let in_ = 0;
    for (const p of puffs) in_ += Math.max(0, 1 - Math.hypot(p.x - bx, p.y - by) / 1.15) * Math.min(1, p.k * 3);
    budSteam = in_;
    // (it cools slowly, once it is open slower still: a while to look into it)
    bud.warm = clamp(bud.warm + dt * (Math.min(in_, 2.5) * 0.3 - (bud.warm > 0.9 ? 0.012 : 0.035)), 0, 1);
    const f = b => (b < 0.18 ? 0 : b < 0.45 ? 1 : b < 0.8 ? 2 : 3);
    if (f(was) !== f(bud.warm)) {
      bud.head.show(f(bud.warm));
      bud.vy += 0.5;
      if (bud.warm > was && hearPools()) sfx.pop();
      if (f(bud.warm) === 3 && bud.warm > was) {
        opened++;
        petals(bud, 6);
        if (hearPools()) sfx.chime();
        if (beeT < 0) beeT = 0;
      }
    }
    if (beeT >= 0) {
      // up out of the heart, a turn over the pool and round her, and home
      const t0 = beeT,
        T = 8.5;
      beeT += dt;
      const u = Math.min(1, beeT / T),
        e = Math.sin(u * Math.PI),
        a = u * TAU * 2 - 0.4,
        x = bx + e * (1.9 + Math.cos(a) * 1.15),
        y = by + 0.1 + e * (0.35 + Math.sin(a * 1.5) * 0.35) + Math.sin(beeT * 9) * 0.03;
      bee.m.visible = u < 1;
      bee.m.scale.x = x < bee.m.position.x ? -1 : 1;
      bee.m.position.set(x, y, bud.z + 0.12 + e * (0.35 + Math.sin(a) * 0.3));
      bee.m.rotation.y = yaw;
      bee.show(Math.floor(beeT * 12) % 2);
      if (hearPools() && Math.floor(beeT * 1.6) !== Math.floor(t0 * 1.6)) sfx.buzz();
      if (u >= 1) beeT = -1;
    }
  };

  /* ---------------- the steam: rounds of thin paper that rise, and go where a finger sends them ---------------- */
  const NP = 30,
    PUFF = (() => {
      const s = new THREE.Shape(),
        n = 7,
        q = Array.from({ length: n }, (_, i) => {
          const a = (i / n) * TAU,
            r = 0.86 + 0.08 * Math.sin(i * 2.3);
          return [Math.cos(a) * r, Math.sin(a) * r];
        });
      s.moveTo(...q[0]);
      // (seven round lobes, as a cloud is cut)
      for (let i = 0; i < n; i++) {
        const [ax, ay] = q[i],
          [bx, by] = q[(i + 1) % n];
        s.quadraticCurveTo((ax + bx) * 0.76, (ay + by) * 0.76, bx, by);
      }
      return new THREE.ShapeGeometry(s, 5);
    })(),
    steamMat = new THREE.MeshStandardMaterial({
      color: '#fdf8ee',
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
      roughness: 1,
      side: THREE.DoubleSide,
      emissive: '#f4ece0',
      emissiveIntensity: 0.16
    }),
    steam = new THREE.InstancedMesh(PUFF, steamMat, NP);
  steam.frustumCulled = false;
  steam.renderOrder = 3;
  steam.boundingSphere = new THREE.Sphere(V3(U.x, 1.6, U.z), 6);
  for (let i = 0; i < NP; i++) steam.setColorAt(i, new THREE.Color(['#ffffff', '#fbeee2', '#f3ecf6'][i % 3]));
  L.add(steam);
  const eyeM = new THREE.Mesh(
    new THREE.CircleGeometry(0.055, 12),
    new THREE.MeshStandardMaterial({ color: '#5a4a52', roughness: 1 })
  );
  eyeM.visible = false;
  L.add(eyeM);
  const birth = (p, age = 0) => {
      const a = R() * TAU,
        d = Math.sqrt(R());
      return Object.assign(p, {
        x: U.x + 0.1 + Math.cos(a) * d * 1.45,
        y: U.y + 0.05,
        z: MIST + Math.sin(a) * d * 0.42,
        vx: 0,
        vy: 0,
        rot: R() * 6,
        vr: (R() - 0.5) * 0.3,
        s: 0.3 + R() * 0.3,
        life: 6 + R() * 3.5,
        age,
        k: 0,
        ph: R() * 6,
        goal: null
      });
    },
    puffs = Array.from({ length: NP }, () => {
      const p = birth({}),
        a = R() * p.life;
      p.age = a;
      p.y += a * 0.26;
      return p;
    });
  let thin = 1,
    stirred = 0,
    lastStir = -9,
    form = null,
    formed = 0,
    formN = 0,
    formAt = -20;
  const mat4 = new THREE.Matrix4(),
    quat = new THREE.Quaternion(),
    eul = new THREE.Euler(),
    v3 = V3(0, 0, 0),
    s3 = V3(1, 1, 1);
  /** a finger in the steam at (x, y), going (fx, fy) a second */
  const waft = (x, y, fx, fy, dt) => {
    const sp = Math.hypot(fx, fy);
    let n = 0;
    for (const p of puffs) {
      const ax = p.x - x,
        ay = p.y - y,
        d = Math.hypot(ax, ay) || 0.01,
        w = Math.max(0, 1 - d / (0.62 + p.s * 0.7)) * Math.min(1, p.k * 2);
      if (!w) continue;
      n += w;
      if (p.goal && w * sp > 0.5) p.goal = null;
      if (p.goal) continue;
      const k = Math.min(1, dt * 13 * w),
        turn = Math.sign(fx * ay - fy * ax);
      // (along with the finger, and round it to either side: it curls)
      p.vx += (fx * 0.95 + (-ay / d) * turn * sp * 0.45 - p.vx) * k;
      p.vy += (fy * 0.95 + (ax / d) * turn * sp * 0.45 - p.vy) * k;
      p.vr += turn * sp * w * dt * 9;
    }
    // (sent off to the bud it is on its way somewhere: only stirring over the pool counts)
    if (n > 0.3 && sp > 0.4 && x > U.x - 1.3) {
      stirred += Math.min(2, n) * sp * dt;
      lastStir = time;
    }
    return n;
  };
  const shape = name => {
    const names = Object.keys(SHAPES),
      key = name || names[formN % names.length],
      list = SHAPES[key].at,
      // (the nearest puff to each place goes there, those over thin away)
      free_ = new Set(puffs);
    formN++;
    form = { key, t: 0, x: U.x + 0.35, y: 2.3 };
    formAt = time;
    stirred = 0;
    for (const [x, y, r] of list) {
      const gx = form.x + x * 0.98,
        gy = form.y + y * 0.98;
      let best = null,
        bd = 1e9;
      for (const p of free_) {
        const d = Math.hypot(p.x - gx, p.y - gy) + (p.k < 0.2 ? 3 : 0);
        if (d < bd) {
          bd = d;
          best = p;
        }
      }
      free_.delete(best);
      best.goal = { x: gx, y: gy, s: r * 1.12 };
    }
    for (const p of free_) p.age = Math.max(p.age, p.life - 0.7);
    sfx.whoosh();
  };
  const stepSteam = dt => {
    // (while she plays at the rock face behind it its camera looks past here: the steam thins away)
    const other = S.playing() && S.playing() !== toy,
      want = other ? 0 : girl.z - wZ < -5.2 ? 0.35 : 1;
    thin += (want - thin) * Math.min(1, dt * 1.6);
    steam.visible = thin > 0.03;
    if (stirred > 2.6 && time - lastStir > 0.35 && time - formAt > 9 && budSteam < 0.15) shape();
    stirred *= Math.exp(-dt * 0.12);
    if (form) {
      form.t += dt;
      const left = puffs.filter(p => p.goal).length;
      if (form.t > 1.3 && !form.said && left > SHAPES[form.key].at.length * 0.8) {
        form.said = true;
        formed++;
        sfx.harp ? sfx.harp() : sfx.chime();
      }
      if (form.t > 5.6 || left < SHAPES[form.key].at.length * 0.6) {
        for (const p of puffs)
          if (p.goal) {
            p.goal = null;
            p.age = p.life - 1.6 - R() * 2.2;
          }
        form = null;
      }
    }
    // (while it is something it is a little less thin, so its outline reads)
    steamMat.opacity += ((form ? 0.48 : 0.36) - steamMat.opacity) * Math.min(1, dt * 2);
    puffs.forEach((p, i) => {
      if (p.goal) {
        const sway = Math.sin(time * 1.1) * 0.05,
          t = 1 - Math.exp(-dt * 2.6);
        p.x += (p.goal.x + sway - p.x) * t;
        p.y += (p.goal.y + Math.sin(time * 0.8) * 0.04 - p.y) * t;
        p.z += (MIST - p.z) * t;
        p.s += (p.goal.s - p.s) * t;
        p.vx = p.vy = 0;
        p.k += (1 - p.k) * t;
        p.age = Math.min(p.age, p.life - 2);
      } else {
        p.age += dt * (p.y > 3.1 ? 2 : 1);
        if (p.age >= p.life) birth(p);
        const slow = Math.exp(-dt * 0.75);
        p.vx *= slow;
        p.vy *= slow;
        p.vr += ((i % 2 ? 0.12 : -0.12) - p.vr) * Math.min(1, dt * 0.8);
        p.x += (p.vx + Math.sin(time * 0.5 + p.ph) * 0.07) * dt;
        p.y = Math.max(U.y + 0.1, p.y + (p.vy + 0.26) * dt);
        p.rot += p.vr * dt;
        p.k = smooth(Math.min(1, p.age / 1.1)) * smooth(clamp((p.life - p.age) / 1.5, 0, 1));
      }
      eul.set(0, yaw, p.rot, 'YXZ');
      const s = Math.max(0.001, thin * p.s * p.k * (p.goal ? 1 : 0.8 + 0.5 * Math.min(1, p.age / p.life)));
      steam.setMatrixAt(i, mat4.compose(v3.set(p.x, p.y, p.z + i * 0.004), quat.setFromEuler(eul), s3.set(s, s, s)));
    });
    steam.instanceMatrix.needsUpdate = true;
    const e = form && form.t > 1.1 && SHAPES[form.key].eye;
    eyeM.visible = !!e;
    if (e) {
      eyeM.position.set(
        form.x + e[0] * 0.98 + Math.sin(time * 1.1) * 0.05,
        form.y + e[1] * 0.98 + Math.sin(time * 0.8) * 0.04,
        MIST + 0.16
      );
      eyeM.rotation.y = yaw;
    }
  };

  /* ---------------- the duck goes where the water goes ---------------- */
  const duckC = stand(VOUWEEND, [VOUWEEND.draw], 0.17);
  L.add(duckC.m);
  const duck = {
    at: 'pool',
    pool: pu,
    x: U.x + 0.95,
    y: U.y,
    z: U.z + 0.55,
    vx: 0,
    vy: 0,
    vz: 0,
    t: 0,
    face: 1,
    tilt: 0,
    dunk: 0,
    laps: 0,
    flung: 0
  };
  const MOUTH1 = [U.x + D1[0] * (U.r - 0.12), U.z + D1[1] * (U.r - 0.12)],
    MOUTH2 = [W.x + D2[0] * (W.r - 0.12), W.z + D2[1] * (W.r - 0.12)];
  /** which way the water goes at a spot: out of the spring and over the lip; round the lower pool and out */
  const current = (p, x, z) => {
    const m = p === pu ? MOUTH1 : MOUTH2,
      ax = m[0] - x,
      az = m[1] - z,
      a = Math.hypot(ax, az) + 0.12;
    let vx = ((ax / a) * 0.15) / a ** 0.8,
      vz = ((az / a) * 0.15) / a ** 0.8;
    if (p === pu) {
      const bx = x - SPRING[0],
        bz = z - SPRING[1],
        b = Math.hypot(bx, bz) + 0.25;
      vx += ((bx / b) * 0.13) / b;
      vz += ((bz / b) * 0.13) / b;
    } else {
      vx += -(z - W.z) * 0.6 * Math.min(1, a);
      vz += (x - W.x) * 0.6 * Math.min(1, a);
    }
    return [vx, vz];
  };
  const seats = () => (phase === 'sit' ? [[...SEAT, 0.72], ...(uniIn ? [[...USEAT, 0.95]] : [])] : []);
  /** in an arc through the air into a pool */
  const toss = (p, T = 1.15) => {
    const a = R() * TAU;
    let x = p.x + Math.cos(a) * p.r * 0.5,
      z = p.z + Math.abs(Math.sin(a)) * p.r * 0.5;
    for (const s of seats()) if (Math.hypot(x - s[0], z - s[1]) < s[2]) [x, z] = [U.x + 0.95, U.z + 0.75];
    Object.assign(duck, {
      at: 'air',
      pool: p,
      vx: (x - duck.x) / T,
      vz: (z - duck.z) / T,
      vy: (p.y - duck.y + 4.5 * T * T) / T
    });
  };
  const onFlower = f => {
    Object.assign(duck, { at: 'flower', f, t: 0 });
    f.load = 1;
    f.vy -= 0.8;
    if (hearPools()) sfx.quack();
  };
  const fling = () => {
    const f = duck.f;
    f.load = 0;
    f.vy += 2.5;
    duck.flung++;
    toss(pu, 1.3);
    petals(f, 5);
    if (hearPools()) sfx.boing();
  };
  const along = (c, d, prof, u) => {
    const s = lerp(prof[0][0], prof[prof.length - 1][0], u);
    let i = 1;
    while (i < prof.length - 1 && prof[i][0] < s) i++;
    const k = clamp((s - prof[i - 1][0]) / (prof[i][0] - prof[i - 1][0]), 0, 1);
    return [c.x + d[0] * s, lerp(prof[i - 1][1], prof[i][1], k), c.z + d[1] * s];
  };
  const stepDuck = dt => {
    duck.t += dt;
    const k = Math.min(1, dt * 12);
    let tilt = 0;
    if (duck.at === 'pool') {
      const p = duck.pool,
        [cx, cz] = current(p, duck.x, duck.z),
        [sx, sz] = p.slope(duck.x, duck.z);
      duck.vx += ((cx - duck.vx) * 1.3 - sx * 7) * dt;
      duck.vz += ((cz - duck.vz) * 1.3 - sz * 7) * dt;
      // (who sits in the water is in its way: it bumps softly round them)
      for (const [x, z, m] of seats()) {
        const ax = duck.x - x,
          az = duck.z - z,
          d = Math.hypot(ax, az) || 0.01;
        if (d < m) {
          duck.vx += (ax / d) * (m - d) * 14 * dt;
          duck.vz += (az / d) * (m - d) * 14 * dt;
        }
      }
      duck.x += duck.vx * dt;
      duck.z += duck.vz * dt;
      const [mx, mz] = p === pu ? MOUTH1 : MOUTH2;
      if (!duck.held && Math.hypot(duck.x - mx, duck.z - mz) < 0.34) {
        Object.assign(duck, { at: p === pu ? 'fall' : 'away', t: 0, from: [duck.x, duck.y, duck.z] });
        if (p === pu && hearPools()) sfx.squeak();
      }
      const ax = duck.x - p.x,
        az = duck.z - p.z,
        d = Math.hypot(ax, az),
        m = p.r - 0.2;
      if (d > m) {
        duck.x = p.x + (ax / d) * m;
        duck.z = p.z + (az / d) * m;
        const out = (duck.vx * ax + duck.vz * az) / d;
        if (out > 0) {
          duck.vx -= (1.5 * out * ax) / d;
          duck.vz -= (1.5 * out * az) / d;
        }
      }
      // up and down: paper floats. Held under it presses the water aside, let go it shoots up
      const w = p.y + p.val(duck.x, duck.z) * 0.8,
        want = w - 0.3 * duck.dunk,
        under = duck.y < w - 0.02;
      if (duck.dunk) {
        duck.y += (want - duck.y) * Math.min(1, dt * 9);
        duck.vy = 0;
      } else {
        const was = duck.y;
        duck.vy += (under ? (w - duck.y) * 95 - duck.vy * 2.2 : -7) * dt;
        if (!under && Math.abs(duck.vy) < 0.35 && duck.y < w + 0.03) {
          duck.y += (w - duck.y) * k;
          duck.vy = 0;
        } else duck.y += duck.vy * dt;
        if (was > w && duck.y <= w && duck.vy < -0.5) {
          p.push(duck.x, duck.z, 0.22, -0.1);
          spray(duck.x, w + 0.05, duck.z, 5, 1.1);
          plash(0.4);
          duck.vy *= -0.25;
        }
      }
      tilt = clamp(-sx * 1.2, -0.4, 0.4) + Math.sin(time * 2.1) * 0.05;
      if (Math.abs(duck.vx) > 0.07) duck.face = Math.sign(duck.vx);
    } else if (duck.at === 'fall' || duck.at === 'away') {
      const down = duck.at === 'fall',
        T = down ? 1.15 : 1.0,
        u = Math.min(1, duck.t / T),
        q = down ? along(U, D1, FALL, u) : along(W, D2, AWAY, u),
        e = Math.min(1, duck.t / 0.25);
      duck.x = lerp(duck.from[0], q[0], e);
      duck.y = lerp(duck.from[1], q[1], e);
      duck.z = lerp(duck.from[2], q[2], e);
      duck.face = 1;
      tilt = -0.28 * Math.sin(u * Math.PI);
      if (u >= 1) {
        if (down) {
          Object.assign(duck, { at: 'pool', pool: pw, vx: 0.5 * D1[0], vz: 0.5 * D1[1] + 0.2, vy: 0 });
          pw.push(duck.x, duck.z, 0.25, -0.12);
          spray(duck.x, W.y + 0.05, duck.z, 6, 1.1);
          plash(0.5);
        } else {
          Object.assign(duck, { at: 'under', t: 0 });
          if (hearPools()) sfx.gulp ? sfx.gulp() : sfx.blub();
        }
      }
    } else if (duck.at === 'under') {
      // the water takes it round below: the spring gurgles, and there it is
      duck.y = -0.6;
      if (duck.t > 1.6 && duck.t - dt <= 1.6) {
        if (hearPools()) sfx.blub();
        pu.push(...SPRING, 0.4, 0.09);
      }
      if (duck.t > 2.5) {
        Object.assign(duck, {
          at: 'pool',
          pool: pu,
          x: SPRING[0],
          z: SPRING[1],
          y: U.y - 0.2,
          vx: 0.3,
          vz: 0.3,
          vy: 2.6
        });
        duck.laps++;
        pu.push(...SPRING, 0.35, 0.16);
        spray(SPRING[0], U.y + 0.05, SPRING[1], 9, 1.8);
        if (hearPools()) sfx.pop();
        plash(0.7);
      }
    } else if (duck.at === 'held') {
      const [x, y, z] = duck.to;
      duck.x += (x - duck.x) * k;
      duck.y += (y - duck.y) * k;
      duck.z += (z - duck.z) * k;
      tilt = clamp((x - duck.x) * 1.4, -0.5, 0.5) + Math.sin(time * 9) * 0.05;
      if (Math.abs(x - duck.x) > 0.03) duck.face = Math.sign(x - duck.x);
      const p = duck.skim;
      if (p && Math.hypot(x - duck.x, z - duck.z) > 0.05) p.push(duck.x, duck.z, 0.16, -0.5 * dt);
    } else if (duck.at === 'flower') {
      const [x, y, z] = duck.f.at();
      duck.x += (x - duck.x) * k;
      duck.y += (y + 0.16 - duck.y) * k;
      duck.z += (z + 0.14 - duck.z) * k;
      if (duck.t > 1.9 && !duck.f.held) fling();
    } else if (duck.at === 'air') {
      duck.vy -= 9 * dt;
      duck.x += duck.vx * dt;
      duck.y += duck.vy * dt;
      duck.z += duck.vz * dt;
      tilt = Math.sin(duck.t * 9) * 0.35;
      const p = duck.pool;
      if (duck.vy < 0 && duck.y < p.y + 0.02) {
        Object.assign(duck, { at: 'pool', vx: duck.vx * 0.3, vz: duck.vz * 0.3 });
        p.push(duck.x, duck.z, 0.3, -0.16);
        spray(duck.x, p.y + 0.05, duck.z, 10, 1.8);
        plash(0.8);
        if (hearPools()) sfx.quack();
      }
    }
    duck.tilt += (tilt - duck.tilt) * Math.min(1, dt * 9);
    duckC.m.visible = duck.at !== 'under';
    duckC.m.position.set(duck.x, duck.y, duck.z);
    duckC.m.rotation.set(0, yaw, duck.tilt, 'YXZ');
    duckC.m.scale.x = duck.face;
  };

  /* ---------------- the cave: three sheets of rock behind one another, warm stones, and whose it is ---------------- */
  const cave = new THREE.Group();
  cave.position.set(CAVE.x, 0, CAVE.z);
  cave.rotation.y = CAVE.a;
  G.add(cave);
  const inCave = (cx, cz) => [
    CAVE.x + cx * Math.cos(CAVE.a) + cz * Math.sin(CAVE.a),
    CAVE.z - cx * Math.sin(CAVE.a) + cz * Math.cos(CAVE.a)
  ];
  const rock = (w, h, mw, mh, t, col, edge, z) => {
    const outer = [
        [-1.06, 0],
        [-1.12, 0.32],
        [-0.94, 0.62],
        [-0.62, 0.9],
        [-0.16, 1.02],
        [0.3, 0.97],
        [0.66, 0.78],
        [0.9, 0.5],
        [1.02, 0.24],
        [1.0, 0]
      ].map(([a, b]) => [a * w, b * h]),
      hole = mw
        ? [
            [1, 0],
            [1.03, 0.45],
            [0.74, 0.84],
            [0.12, 1],
            [-0.58, 0.93],
            [-1.0, 0.55],
            [-0.98, 0]
          ].map(([a, b]) => [a * mw, b * mh])
        : [],
      m = card([...outer, ...hole].reverse(), t, col, edge);
    m.position.z = z;
    cave.add(m);
    return m;
  };
  rock(1.5, 2.15, 0.86, 1.3, 0.24, P('#d19c88'), P('#e6bfa6'), 0);
  rock(1.42, 1.95, 0.76, 1.08, 0.12, P('#b97c6c'), P('#d3987f'), -1.0);
  rock(
    1.36,
    1.8,
    0,
    0,
    0.1,
    P('#7d534f', { extra: { emissive: '#e07a45', emissiveIntensity: 0.1 } }),
    P('#b97c6c'),
    -1.4
  );
  {
    const f = slab(
      [
        [-0.95, -1.4],
        [0.95, -1.4],
        [0.9, 0.25],
        [-0.9, 0.25]
      ],
      0.02,
      0.04,
      P('#a5705f'),
      P('#c98b78')
    );
    cave.add(f);
  }
  for (const [x, y, z, w, h, d, i, ry] of [
    [-1.42, 0.55, -0.62, 0.5, 0.95, 0.72, 1, 0.4],
    [1.34, 0.42, -0.62, 0.48, 0.78, 0.7, 0, 1.3],
    [-0.62, 1.62, -0.78, 0.82, 0.56, 0.6, 2, 0.8],
    [0.56, 1.46, -0.76, 0.78, 0.5, 0.6, 3, 2.1],
    [-0.1, 0.95, -1.95, 1.35, 1.05, 0.6, 1, 0.2]
  ])
    stone(x, y, z, w, h, d, i, ry, cave);
  // (a rolled stone on either side of the mouth)
  stone(-1.35, 0.16, 0.42, 0.34, 0.26, 0.3, 3, 1.1, cave);
  stone(1.3, 0.13, 0.36, 0.28, 0.22, 0.26, 2, 0.5, cave);
  for (const [cx, cz, r] of [
    [-1.36, -0.5, 0.42],
    [1.32, -0.5, 0.42],
    [-1.35, 0.42, 0.22],
    [1.3, 0.36, 0.16],
    [0, -1.6, 0.8],
    [-1.2, -1.3, 0.5],
    [1.1, -1.3, 0.5]
  ]) {
    const [x, z] = inCave(cx, cz);
    S.solid({ x: X + x, z: Z + z, r });
  }
  // the warm stones round his bed. Each is a note; touched, it glows up
  const NOTES = [262, 294, 330, 392, 440, 523, 587],
    warm = [
      [-0.72, 0.02],
      [-0.46, 0.2],
      [-0.16, 0.28],
      [0.16, 0.28],
      [0.46, 0.19],
      [0.71, 0.0],
      [0.62, -0.78]
    ].map(([cx, cz], i) => {
      const mat = new THREE.MeshStandardMaterial({
          color: ['#d98d63', '#e0a06c', '#cd7f5e'][i % 3],
          roughness: 0.9,
          flatShading: true,
          emissive: '#f07f3c',
          emissiveIntensity: 0.2
        }),
        m = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), mat),
        [x, z] = inCave(cx, cz),
        q = { m, mat, hot: 0, i };
      m.scale.set(0.155 + (i % 2) * 0.03, 0.1 + (i % 3) * 0.015, 0.14);
      m.rotation.y = i * 1.3;
      m.position.set(x, 0.07, z);
      m.castShadow = true;
      L.add(m);
      q.ring = () => {
        q.hot = 1;
        rung++;
        sfx.note(NOTES[i]);
      };
      S.tap(m, q.ring);
      return q;
    });
  const lamp = o.lamp === undefined ? null : S.lamp(o.lamp, '#ffa865', 5.5, 1.5);

  const given = () => (typeof o.dragon === 'function' ? o.dragon() : o.dragon),
    BED = inCave(0.02, -0.42),
    DOOR = inCave(0, 1.05);
  let drake = null,
    dm = 'out',
    dt_ = 0,
    path = null,
    purrs = 0,
    rest = 0,
    peep = 0,
    frame = null,
    bedSolid = null;
  const adopt = () => {
    const d = given();
    if (!d || !d.f || drake) return;
    drake = d;
    const f = d.f,
      own = { step: d.step, act: f.act, tap: f.onTap };
    // (his own ways as before whenever he is out: the wraps only listen)
    d.step = e => {
      if (dm === 'out') own.step(e);
      else homely(e.dt);
    };
    f.act = tick => {
      if (own.act) own.act(tick);
      if (frame !== null) f.setFrame(frame);
    };
    f.onTap = () => {
      if (dm !== 'lie') return own.tap && own.tap();
      peep = 1.6;
      purr(true);
    };
    bedSolid = S.solid({ x: X + BED[0], z: Z + BED[1], r: -1, fig: f });
  };
  const rings = Array.from({ length: 4 }, (_, i) => {
    const m = card(circlePts(0.13, 6200 + i, 16), 0.025, P('#e9e0d6'), whiteEdge, [
        circlePts(0.072, 6210 + i, 14).reverse()
      ]),
      q = { m, t: -1, x: 0, y: 0, z: 0 };
    m.castShadow = false;
    m.visible = false;
    L.add(m);
    S.tap(m, () => {
      if (q.t < 0) return;
      q.t = -1;
      m.visible = false;
      popped++;
      sfx.pop();
    });
    return q;
  });
  function purr(big) {
    const q = rings.find(r => r.t < 0);
    if (!q) return;
    const f = drake.f;
    Object.assign(q, { t: 0, x: f.x - wX + f.face * 0.34, y: 0.42, z: f.z - wZ + 0.32, big: big ? 1.6 : 1 });
    purrs++;
    // (a low purr, felt more than heard, and the stones glow up with it)
    sfx.heart(0.55);
    for (const w of warm) w.hot = Math.max(w.hot, big ? 0.8 : 0.45);
  }
  const trot = (tx, tz, dt, v) => {
    const f = drake.f;
    if (!path || path.x !== tx || path.z !== tz)
      path = { x: tx, z: tz, pts: [...(S.wayFor(f, tx, tz) || []), [tx, tz]] };
    const q = path.pts[0],
      dx = q[0] - f.x,
      dz = q[1] - f.z,
      d = Math.hypot(dx, dz),
      st = v * dt;
    if (d <= st) {
      [f.x, f.z] = q;
      path.pts.shift();
      if (path.pts.length) return false;
      path = null;
      return true;
    }
    f.x += (dx / d) * st;
    f.z += (dz / d) * st;
    if (Math.abs(dx) > 0.04) f.face = Math.sign(dx);
    if (!(f.hop > 0)) f.hopV = 1.3;
    return false;
  };
  /** straight on, without asking the ground: in and out of the cave's mouth */
  const step2 = (tx, tz, dt, v) => {
    path = { x: tx, z: tz, pts: [[tx, tz]] };
    return trot(tx, tz, dt, v);
  };
  const go = m => {
    dm = m;
    dt_ = 0;
    path = null;
  };
  function homely(dt) {
    const f = drake.f;
    dt_ += dt;
    f.walking = false;
    if (dm === 'see') {
      // he knows it: two hops on the spot
      f.face = CAVE.x + wX > f.x ? 1 : -1;
      if (dt_ > 0.9) go('come');
    } else if (dm === 'come') {
      if (trot(wX + DOOR[0], wZ + DOOR[1], dt, 2.9)) go('in');
      else if (dt_ > 9) go('out');
    } else if (dm === 'in') {
      if (step2(wX + BED[0], wZ + BED[1], dt, 1.7)) go('turn');
    } else if (dm === 'turn') {
      // round and round before he lies down, as dogs do
      const n = Math.floor(dt_ / 0.42);
      if (n !== Math.floor((dt_ - dt) / 0.42)) {
        f.face = -f.face;
        f.hopV = 1.1;
        sfx.rustle();
      }
      if (dt_ > 2.05) {
        f.face = 1;
        frame = 3;
        bedSolid.move(X + BED[0], Z + BED[1], 0.45);
        go('lie');
        rest = 1.2;
      }
    } else if (dm === 'lie') {
      peep = Math.max(0, peep - dt);
      frame = peep > 0 ? 0 : 3;
      f.lift = 0;
      rest -= dt;
      if (rest < 0) {
        rest = 3.1;
        purr();
      }
    } else if (dm === 'up') {
      if (step2(wX + DOOR[0], wZ + DOOR[1], dt, 2.2)) go('out');
    }
  }
  const stepCave = dt => {
    adopt();
    const play = S.playing(),
      x = girl.x - wX,
      z = girl.z - wZ,
      here = S.where() === S.root.name && !S.flying() && Math.abs((girl.y || 0) - Y) < 1.2;
    if (drake) {
      const f = drake.f,
        friend = drake.state && drake.state().friend !== false,
        // (hers is the south half of the ground; on her way to the rock face in the north he is up before she is there)
        near = here && x > -8 && x < 3.4 && z > -4.9 && z < 3.4,
        gone = !here || x > 5 || z < -5.7 || z > 4;
      if (dm === 'out') {
        wait = Math.max(0, wait - dt);
        const far = Math.hypot(f.x - wX - CAVE.x, f.z - wZ - CAVE.z);
        if (friend && near && !wait && far < 9 && (!play || play === toy) && Math.hypot(x - BED[0], z - BED[1]) > 1.3) {
          go('see');
          f.hopV = 2.6;
          sfx.peep();
        }
      } else if (play && play !== toy) {
        // (another toy takes him: he is let go where he stands, and goes on foot from there)
        letGo();
      } else if (gone && dm !== 'up') {
        if (dm === 'lie' || dm === 'turn' || dm === 'in') {
          frame = null;
          bedSolid.move(X + BED[0], Z + BED[1], -1);
          f.hopV = 2;
          go('up');
        } else letGo();
        wait = 2.5;
      }
    }
    for (const q of rings) {
      if (q.t < 0) continue;
      q.t += dt;
      const u = q.t / 3.6;
      q.m.position.set(q.x + 0.1 * Math.sin(q.t * 1.6) + u * 0.25, q.y + u * 1.1, q.z + u * 0.7);
      q.m.rotation.y = yaw;
      q.m.scale.setScalar(Math.max(0.01, (0.5 + u * 1.3) * (q.big || 1) * Math.min(1, (1 - u) * 6)));
      q.m.visible = u < 1;
      if (u >= 1) q.t = -1;
    }
    const eve = S.eve(),
      home = dm === 'lie' ? 1 : 0;
    ember += (home - ember) * Math.min(1, dt * 0.8);
    for (const q of warm) {
      q.hot *= Math.exp(-dt * 1.5);
      q.mat.emissiveIntensity = 0.16 + 0.16 * ember + eve * 0.75 + q.hot * 0.9 + Math.sin(time * 0.9 + q.i) * 0.04;
    }
    if (lamp && lamp.position.set) {
      const [lx, lz] = inCave(0, 0.1);
      lamp.position.set(OX + X + lx, Y + 0.75, OZ + Z + lz);
      lamp.intensity = here ? eve * 1.7 + ember * 0.5 : 0;
    }
  };
  let wait = 0,
    ember = 0;
  function letGo() {
    frame = null;
    if (bedSolid) bedSolid.move(X + BED[0], Z + BED[1], -1);
    if (drake) drake.f.walking = false;
    go('out');
    wait = 2.5;
  }

  /* ---------------- her finger ---------------- */
  /** the finger on the upright sheet through (x, z) that faces us, and on the flat one at height y (this place's measure) */
  const upright = (cx, cy, x, z) => {
      const p = S.fingerAt(cx, cy, V3(wX + x, Y, wZ + z));
      return p ? [p.x - wX, p.y - Y, p.z - wZ] : null;
    },
    level = (cx, cy, y) => {
      const p = S.fingerAt(cx, cy, V3(wX, Y, wZ)),
        [ax, az, ay] = S.camAt();
      if (!p) return null;
      const dy = p.y - ay,
        t = (Y + y - ay) / dy;
      return dy < -0.0001 && t > 0 ? [ax + (p.x - ax) * t - wX, az + (p.z - az) * t - wZ] : null;
    },
    onScreen = (x, y, z) => S.onScreen(wX + x, Y + y, wZ + z),
    gap = (cx, cy, p) => {
      const q = onScreen(...p);
      return q ? Math.hypot(cx - q[0], cy - q[1]) : 1e9;
    },
    waterAt = (cx, cy) => {
      for (const p of [pu, pw]) {
        const q = level(cx, cy, p.y);
        if (q && p.inside(...q, -0.03)) return [p, q[0], q[1]];
      }
      return null;
    };
  let F = null,
    lastId = -1;
  /** how far round a thing a finger still finds it: its own size on the screen, but a fingertip at least and never so much
   *  that it takes the water beside it (upright the whole pool is no wider than three fingers) */
  const reach = (p, size, most) => {
      const a = onScreen(...p),
        b = onScreen(p[0], p[1] + size, p[2]);
      return a && b ? clamp(Math.hypot(a[0] - b[0], a[1] - b[1]), 22, most) : most;
    },
    duckAt = () => [duck.x, duck.y + 0.15, duck.z];
  const pick = (cx, cy) => {
    if (['pool', 'fall', 'air', 'flower'].includes(duck.at) && gap(cx, cy, duckAt()) < reach(duckAt(), 0.7, 34))
      return { k: 'duck' };
    let best = null,
      bd = 1;
    for (const f of flowers) {
      const d = gap(cx, cy, f.at()) / reach(f.at(), f.size * 0.5, f.shy ? 34 : 60);
      if (d < bd) {
        bd = d;
        best = f;
      }
    }
    if (best) return { k: 'flower', f: best };
    const w = waterAt(cx, cy);
    if (w) return { k: 'water' };
    const p = upright(cx, cy, U.x, MIST);
    if (p && Math.abs(p[0] - U.x) < 2.7 && p[1] > U.y && p[1] < 3.7) return { k: 'steam' };
    return null;
  };
  const take = (cx, cy, id) => {
    const q = pick(cx, cy);
    if (!q) return false;
    drop();
    F = { ...q, id, x: cx, y: cy, x0: cx, y0: cy, t: 0, moved: false, last: null };
    touched = time;
    if (q.k === 'water') {
      const [p, x, z] = waterAt(cx, cy);
      F.p = p;
      F.last = [x, z];
      p.push(x, z, 0.2, -0.13);
      spray(x, p.y + 0.04, z, 5, 1.3);
      plash(0.5);
    } else if (q.k === 'duck') {
      if (duck.at === 'pool') duck.held = true;
      sfx.quack();
    } else if (q.k === 'flower') {
      F.from = upright(cx, cy, q.f.x, q.f.z);
      F.d0 = [q.f.dx, q.f.dy];
      q.f.vy -= 0.9;
      sfx.rustle();
    } else F.last = upright(cx, cy, U.x, MIST);
    return true;
  };
  const move = (cx, cy) => {
    if (!F) return;
    F.x = cx;
    F.y = cy;
    if (!F.moved && Math.hypot(cx - F.x0, cy - F.y0) > 8) F.moved = true;
  };
  /** the finger's work, once a frame: what it does goes with how fast it goes */
  const hand = dt => {
    if (!F || dt <= 0) return;
    F.t += dt;
    touched = time;
    if (F.k === 'water') {
      const w = waterAt(F.x, F.y);
      if (!w) return;
      const [p, x, z] = w;
      if (F.p === p) {
        // a wake: pressed down along the way it went
        const ax = x - F.last[0],
          az = z - F.last[1],
          d = Math.hypot(ax, az),
          n = Math.min(12, Math.ceil(d / 0.1));
        for (let i = 1; i <= n; i++)
          p.push(F.last[0] + (ax * i) / n, F.last[1] + (az * i) / n, 0.15, -Math.min(0.07, 0.025 + d * 0.12));
        if (d / dt > 2.2) {
          F.spray = (F.spray || 0) + d;
          if (F.spray > 0.5) {
            F.spray = 0;
            spray(x, p.y + 0.05, z, 3, 1.3);
            plash(0.35);
          }
        }
        // (a duck close by goes along in it)
        if (duck.at === 'pool' && duck.pool === p) {
          const g = Math.hypot(duck.x - x, duck.z - z);
          if (g < 0.6) {
            duck.vx += clamp(ax / dt, -2, 2) * (1 - g / 0.6) * Math.min(1, dt * 5);
            duck.vz += clamp(az / dt, -2, 2) * (1 - g / 0.6) * Math.min(1, dt * 5);
          }
        }
      }
      F.p = p;
      F.last = [x, z];
    } else if (F.k === 'steam') {
      const q = upright(F.x, F.y, U.x, MIST);
      if (!q) return;
      const l = F.last || q;
      waft(q[0], q[1], clamp((q[0] - l[0]) / dt, -5, 5), clamp((q[1] - l[1]) / dt, -5, 5), dt);
      F.last = q;
    } else if (F.k === 'flower') {
      if (!F.moved) return;
      const q = upright(F.x, F.y, F.f.x, F.f.z);
      if (!q || !F.from) return;
      const [rx, rz] = right();
      F.f.held = [
        clamp(F.d0[0] + (q[0] - F.from[0]) * rx + (q[2] - F.from[2]) * rz, -1.1, 1.1),
        clamp(F.d0[1] + q[1] - F.from[1], -F.f.tip[1] * 0.62, 0.25)
      ];
    } else if (F.k === 'duck') {
      if (!F.moved) {
        // held still: down it goes
        if (duck.at === 'pool' && F.t > 0.14) {
          if (!duck.dunk) {
            duck.pool.push(duck.x, duck.z, 0.2, -0.1);
            sfx.blub();
          }
          duck.dunk = 1;
        }
        return;
      }
      if (duck.at === 'flower') duck.f.load = 0;
      if (duck.at !== 'held' && !['pool', 'flower', 'air', 'fall'].includes(duck.at)) return drop();
      duck.dunk = 0;
      duck.held = false;
      duck.at = 'held';
      const w = waterAt(F.x, F.y + 6);
      if (w && w[0].inside(w[1], w[2], 0.2)) {
        duck.skim = w[0];
        duck.to = [w[1], w[0].y + 0.02, w[2]];
      } else {
        const q = upright(F.x, F.y, U.x, U.z);
        if (!q) return;
        duck.skim = null;
        duck.to = [clamp(q[0], -6.4, 6.2), clamp(q[1] - 0.1, 0.55, 3.8), U.z];
      }
    }
  };
  /** the finger lets go. `tap`: it hardly moved */
  function drop() {
    if (!F) return false;
    const q = F,
      tap = !q.moved && q.t < 0.35;
    F = null;
    if (q.k === 'duck') {
      duck.held = false;
      if (duck.at === 'pool' && duck.dunk) {
        duck.dunk = 0;
        duck.vy = 0.6;
        sfx.pop();
      } else if (duck.at === 'pool') {
        duck.vy = 1.0;
        duck.vx += (R() - 0.5) * 0.5;
      } else if (duck.at === 'held') {
        // over a flower's head: it sits down on it. Over water it falls in. Anywhere else it sails back to the pool
        const s = onScreen(duck.x, duck.y, duck.z),
          f = duck.skim ? null : flowers.find(w => !w.shy && gap(s[0], s[1], w.at()) < 48),
          p = [pu, pw].find(w => w.inside(duck.x, duck.z, 0.15));
        if (f) onFlower(f);
        else if (p) Object.assign(duck, { at: 'air', pool: p, vx: 0, vz: 0, vy: 0, t: 0 });
        else toss(duck.x > W.x - 1 ? pw : pu, 0.9);
        if (duck.skim) Object.assign(duck, { at: 'pool', pool: duck.skim, vx: 0, vz: 0, vy: 0 });
        duck.skim = null;
      }
    } else if (q.k === 'flower') {
      const f = q.f;
      if (f.held && f.dy < -0.35) {
        if (duck.at === 'flower' && duck.f === f) fling();
        else petals(f, 5);
        sfx.boing();
      } else if (tap) f.vy -= 1.2;
      f.held = null;
    }
    return tap ? q : false;
  }
  // (in the pool the finger is hers through `touch` below, which only tells where it comes down; walking about, S.drag
  // gives all of it)
  const FINGER = {
    start(cx, cy) {
      if (S.playing() || S.flying() || Math.hypot(girl.x - wX - U.x, girl.z - wZ - U.z) > 9) return false;
      return take(cx, cy, -2);
    },
    move,
    end() {
      const q = drop();
      if (q && q.k === 'water' && q.p === pu) bathe();
    },
    cancel: () => void drop()
  };
  for (const m of [pu.mesh, pw.mesh, duckC.m, ...flowers.map(f => f.head.m), steam]) S.drag(m, FINGER);
  addEventListener('pointerdown', e => (lastId = e.pointerId), true);
  addEventListener('pointermove', e => F && F.id === e.pointerId && move(e.clientX, e.clientY));
  addEventListener('pointerup', e => F && F.id === e.pointerId && drop());
  addEventListener('pointercancel', e => F && F.id === e.pointerId && drop());
  addEventListener('blur', () => drop());

  /* ---------------- she sits in it ---------------- */
  let phase = null,
    pt = 0,
    from = null,
    to = null,
    uniIn = false,
    uFrom = null,
    uTo = null,
    ut = 0,
    uSpot = null,
    touched = 0,
    glow = 0,
    baths = 0;
  const GIRL_Y = U.y - 0.27,
    UNI_Y = U.y - 0.3;
  /** where one can stand beside the upper pool, the nearest to (x, z) (this place's measure), not at `not` */
  const beside = (x, z, not = null, out = 0.6) => {
    let best = null,
      bd = 1e9;
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * TAU,
        px = U.x + Math.cos(a) * (U.r + out),
        pz = U.z + Math.sin(a) * (U.r + out),
        h = S.heightAt(wX + px, wZ + pz),
        d = Math.hypot(px - x, pz - z);
      if (h === null || Math.abs(h - Y) > 0.4 || d >= bd || !S.free(wX + px, wZ + pz, h)) continue;
      // (clear of the other one as we see them, not just a step away)
      if (not && Math.abs(px - not[0]) < 1.25) continue;
      best = [px, pz];
      bd = d;
    }
    return best;
  };
  const bathe = () => {
    if (S.playing() || phase) return;
    const p = beside(girl.x - wX, girl.z - wZ);
    if (!p) return;
    S.walkThen(wX + p[0], wZ + p[1], () => !S.playing() && S.play(toy), 0.7);
  };
  const arc = (f, a, b, t, T, up) => {
    const u = clamp(t / T, 0, 1);
    f.x = wX + lerp(a[0], b[0], smooth(u));
    f.z = wZ + lerp(a[2], b[2], smooth(u));
    f.floatY = f.y = Y + lerp(a[1], b[1], u) + Math.sin(u * Math.PI) * up;
    f.walking = false;
    return u >= 1;
  };
  const here3 = f => [f.x - wX, (f.y || 0) - Y, f.z - wZ];
  const intoWater = (f, n) => {
    pu.push(f.x - wX, f.z - wZ, 0.42, -0.2);
    spray(f.x - wX, U.y + 0.08, f.z - wZ + 0.2, n, 2.3);
    sfx.splash();
  };
  const leave = (ix = 0, iz = 0) => {
    if (phase !== 'sit' && phase !== 'in') return;
    const [gx, , gz] = here3(girl),
      l = Math.hypot(ix, iz) || 1;
    phase = 'out';
    pt = 0;
    drop();
    girl.asleep = false;
    girl.poseName = null;
    from = here3(girl);
    const p = beside(gx + (ix / l) * 3, gz + (iz / l) * 3 + (ix || iz ? 0 : 3)) ||
      beside(gx, gz) || [gx, gz + U.r + 0.7];
    to = [p[0], (S.heightAt(wX + p[0], wZ + p[1]) ?? Y) - Y, p[1]];
    if (Math.abs(to[0] - from[0]) > 0.1) girl.face = Math.sign(to[0] - from[0]);
    girl.view = 'side';
    if (uniIn === true || uniIn === 'hop') {
      // (a step further out than she: her way round the pool runs close along it, and it would stand in it)
      const ux = uni.x - wX,
        uz = uni.z - wZ + 1.6,
        q = beside(ux, uz, p, 1.4) || beside(ux, uz, p) || p;
      uFrom = here3(uni);
      uTo = [q[0], (S.heightAt(wX + q[0], wZ + q[1]) ?? Y) - Y, q[1]];
      if (Math.abs(uTo[0] - uFrom[0]) > 0.1) uni.face = Math.sign(uTo[0] - uFrom[0]);
    } else uFrom = null;
    plash(0.8);
  };
  const toy = {
    name: 'warmebron',
    look: [wX + U.x + 0.1, wZ + U.z - 0.2],
    rate: 1.1,
    shot: {
      span: 9.2,
      tall: 5,
      rise: 0.075,
      riseTall: 0.2,
      ly: 0.86,
      fx: 1,
      fy: 1,
      fz: 1,
      lag: 1,
      yaw: 0.09,
      min: 4,
      dof: 0.35,
      range: 4
    },
    get off() {
      return phase === 'sit' ? () => leave() : null;
    },
    tip: {},
    touch(d, cx, cy) {
      if (phase !== 'sit') return true;
      girl.asleep = false;
      // (on herself: a splash. A duck that floats against her has only what is nearer to it)
      const her = S.onScreen(girl.x, (girl.y || 0) + 0.45, girl.z),
        mine = Math.min(d, Math.hypot(cx - her[0], cy - her[1])),
        ducks = duck.at === 'pool' ? gap(cx, cy, duckAt()) : 1e9;
      if (mine < 28 && mine <= ducks) return plash(0.8), true;
      return take(cx, cy, lastId);
    },
    step(dt, inp) {
      const u = uni && !uni.away && uni.g.visible ? uni : null;
      pt += dt;
      if (!phase) {
        phase = 'in';
        pt = 0;
        baths++;
        from = here3(girl);
        to = [SEAT[0], GIRL_Y, SEAT[1]];
        if (Math.abs(to[0] - from[0]) > 0.1) girl.face = Math.sign(to[0] - from[0]);
        girl.view = 'side';
        sfx.hop();
        uniIn = false;
        uSpot = null;
        if (u) u.busy = true;
      }
      if (phase === 'in') {
        if (arc(girl, from, to, pt, 0.95, 0.85)) {
          phase = 'sit';
          touched = time;
          girl.poseName = 'sit';
          girl.view = 'front';
          intoWater(girl, 16);
        }
      } else if (phase === 'sit') {
        girl.walking = false;
        girl.view = 'front';
        girl.poseName = 'sit';
        // she rides the rings she makes
        girl.floatY = girl.y = Y + GIRL_Y + pu.val(...SEAT) * 0.35;
        if (inp.act) leave();
        else if (inp.x || inp.y) leave(inp.x, inp.y);
        // (a long quiet while: her eyes fall shut in the warmth)
        girl.asleep = time - touched > 11;
      } else if (phase === 'out') {
        const a = arc(girl, from, to, pt, 0.9, 0.75),
          b = !uFrom || !u || arc(u, uFrom, uTo, pt - 0.12, 0.9, 0.7);
        if (a && !toy.dripped) {
          toy.dripped = true;
          spray(girl.x - wX, 0.7, girl.z - wZ + 0.1, 8, 1);
        }
        if (a && b) {
          calm();
          S.stopPlay();
        }
        return;
      }
      if (!u) return;
      u.busy = true;
      // the unicorn trots to the edge, and in it jumps beside her
      if (!uniIn) {
        uSpot = uSpot || beside(U.x - 1.4, U.z + 2, from && [from[0], from[2]]) || [U.x - 1.6, U.z + 2.2];
        if (run(u, wX + uSpot[0], wZ + uSpot[1], dt, 2.6)) {
          uniIn = 'hop';
          ut = 0;
          uFrom = here3(u);
          uTo = [USEAT[0], UNI_Y, USEAT[1]];
          u.face = 1;
          sfx.hop();
        }
      } else if (uniIn === 'hop') {
        ut += dt;
        if (arc(u, uFrom, uTo, ut, 0.9, 0.8)) {
          uniIn = true;
          intoWater(u, 14);
          sfx.neigh(1.2);
        }
      } else {
        u.walking = false;
        u.face = 1;
        u.floatY = u.y = Y + UNI_Y + pu.val(...USEAT) * 0.35;
      }
    }
  };
  /** both of them as they were: on their own feet, awake */
  function calm() {
    girl.floatY = undefined;
    girl.asleep = false;
    if (uni) {
      uni.floatY = undefined;
      uni.busy = false;
      uni.walking = false;
    }
    phase = null;
    uniIn = false;
    toy.dripped = false;
  }
  // rosy cheeks: two rounds of thin pink on her own, coming up in the warmth
  const cheeks = [-1, 1].map(s => {
    const m = new THREE.Mesh(
      new THREE.CircleGeometry(1, 16),
      new THREE.MeshStandardMaterial({
        color: '#ee6f86',
        transparent: true,
        opacity: 0,
        depthWrite: false,
        roughness: 1
      })
    );
    m.visible = false;
    m.renderOrder = 2;
    L.add(m);
    return { m, s };
  });
  const stepCheeks = dt => {
    const inIt = phase === 'sit' && girl.view === 'front' && girl.kid;
    glow = inIt ? Math.min(1, glow + dt / 7) : 0;
    for (const { m, s } of cheeks) {
      m.visible = glow > 0.02;
      if (!m.visible) continue;
      const u = girl.H / girl.h,
        q = girl.point([kidPoints(girl.kid, 'front', 'sit').top[0] + s * 25, KID[girl.kid].headY + 20], 0.012);
      m.position.set(q.x - wX, q.y - Y, q.z - wZ);
      m.rotation.y = girl.g.rotation.y;
      m.scale.set(u * 11, u * 7.5, 1);
      m.material.opacity = glow * 0.5;
    }
  };

  let first = true,
    drip = 0;
  const px = p => {
    const q = p && onScreen(...p);
    return q ? q.map(Math.round) : null;
  };
  return {
    toy,
    bathe,
    flowers,
    /** (tests) */
    shape,
    warmBud: v => (bud.warm = v),
    putDuck(at, x = 0.4, z = 0.45) {
      Object.assign(duck, { at: 'pool', pool: at === 'w' ? pw : pu, vx: 0, vy: 0, vz: 0, dunk: 0, held: false });
      const c = at === 'w' ? W : U;
      duck.x = c.x + x;
      duck.z = c.z + z;
      duck.y = c.y;
    },
    state: () => ({
      phase,
      baths,
      uni: uniIn,
      cheeks: +glow.toFixed(2),
      asleep: !!girl.asleep,
      stir: [+(pu.stir() * 1000).toFixed(2), +(pw.stir() * 1000).toFixed(2)],
      duck: {
        at: duck.at,
        pool: duck.pool === pu ? 'u' : 'w',
        x: +duck.x.toFixed(2),
        y: +duck.y.toFixed(2),
        z: +duck.z.toFixed(2),
        laps: duck.laps,
        flung: duck.flung,
        dunk: duck.dunk
      },
      steam: {
        x: +(puffs.reduce((s, p) => s + p.x * p.k, 0) / puffs.reduce((s, p) => s + p.k, 0.001)).toFixed(2),
        stirred: +stirred.toFixed(2),
        form: form && form.key,
        formed
      },
      bud: { warm: +bud.warm.toFixed(2), opened, bee: beeT >= 0, steam: +budSteam.toFixed(2) },
      bend: flowers.map(f => +f.dy.toFixed(2)),
      dragon: dm,
      purrs,
      rung,
      popped,
      peep: peep > 0,
      held: F && F.k,
      // (where on the screen a finger finds each thing)
      at: {
        duck: px([duck.x, duck.y + 0.15, duck.z]),
        water: px([U.x + 0.95, U.y, U.z + 0.7]),
        water2: px([U.x - 0.2, U.y, U.z + 0.95]),
        lower: px([W.x, W.y, W.z]),
        steam: px([U.x + 1.0, 1.7, MIST]),
        steamL: px([U.x - 2.0, 1.75, MIST]),
        bud: px(bud.at()),
        flowers: flowers.map(f => px(f.at())),
        stones: warm.map(q => px(q.m.position.toArray())),
        ring: (q => q && px([q.m.position.x, q.m.position.y, q.m.position.z]))(rings.find(q => q.t > 0.5)),
        dragon: drake && S.onScreen(drake.f.x, drake.f.y + 0.25, drake.f.z).map(Math.round),
        side: px([U.x + 2.9, 0, U.z - 1.6]),
        front: px([U.x + 0.2, 0, U.z + 2.75]),
        her: S.onScreen(girl.x, (girl.y || 0) + 0.45, girl.z).map(Math.round)
      }
    }),
    step(e) {
      const dt = Math.min(0.1, e.dt || 0),
        play = S.playing();
      if (phase && play !== toy) calm();
      if (F && F.id === -2 && play) drop();
      stepCave(dt);
      const far = S.where() !== S.root.name || Math.hypot(girl.x - wX, girl.z - wZ) > 24;
      if (far && !first && !phase) return;
      first = false;
      time += dt;
      const [ax, az] = S.camAt();
      yaw = Math.atan2(ax - wX - U.x, az - wZ - U.z) * 0.9;
      hand(dt);
      // the spring, always a little; and the lower pool under the overflow
      gurgle -= dt;
      if (gurgle < 0) {
        gurgle = 0.5 + R() * 0.7;
        pu.push(SPRING[0] + (R() - 0.5) * 0.3, SPRING[1] + (R() - 0.5) * 0.2, 0.16, 0.05);
      }
      drip -= dt;
      if (drip < 0) {
        drip = 0.34;
        pw.push(W.x - D1[0] * (W.r - 0.2), W.z - D1[1] * (W.r - 0.2), 0.14, -0.045);
      }
      if (phase === 'sit' && !F && R() < dt * 0.5) pu.push(SEAT[0], SEAT[1], 0.4, -0.02);
      pu.step(dt);
      pw.step(dt);
      runs.offset.y = (time * 0.75) % 1;
      for (const b of bubbles) {
        b.t += dt * 1.3;
        if (b.t >= 1) {
          b.t = 0;
          b.x = SPRING[0] + (R() - 0.5) * 0.5;
          b.z = SPRING[1] + (R() - 0.5) * 0.3;
          b.s = 0.035 + R() * 0.05;
        }
        b.m.visible = b.x !== 0;
        b.m.position.set(b.x, U.y + 0.012, b.z);
        b.m.scale.setScalar(Math.max(0.001, b.s * Math.sin(Math.min(1, b.t * 1.1) * Math.PI * 0.62)));
      }
      stepSteam(dt);
      stepBud(dt);
      for (const f of flowers) f.step(dt);
      stepDuck(dt);
      stepCheeks(dt);
    }
  };
}
