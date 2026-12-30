// The land of the castle island's try-out (set-proef.js): a green bowl with mountains all round, open only in the south where
// they come down. A gravel way runs from the landing meadow to the court; the gardens lie left and right of it:
//   north-west  the snails' hill     north        the castle, flat on its back     north-east  the mattress hill
//   west        the queen's lake     the middle   the court                        east        the king's tree
//   south-west  high grass           south        the landing meadow               south-east  the washing
import { THREE, rng, paper, slab, card, blob, ribbon, inPoly, edgeDist, edgeMat, whiteEdge, lazyTex, PAPER, grassMap, grassBump, sandMap, sandBump } from './kit.js';
import { cutout, E as El, S as Sm, C as Cp, U, P as Po, piece, ink, line } from './cut.js';
import { cardField, partCard } from './cardfield.js';
import { CASTLE, towerPart, towerTop, doorOpen, cloudShape } from './proef-cards.js';
import { curve, soft, mix } from './proef-kit.js';

/** where the mist begins on the meadow; the castle's foot; how tall its card is */
export const EDGE = 15.6,
  DOORZ = -9,
  TALL = 20,
  WIDE = (TALL * CASTLE.w) / CASTLE.h;
/** where things are: the lake (middle, half its width and depth), the king's tree, the hill of mattresses, the washing, the
 *  snails' hill (its foot), the quails' house, and the green "tree" they lean on */
export const AT = {
  lake: [-26.6, -3.6, 12, 7.6],
  tree: [27, -13],
  hill: [17, -30],
  wash: [24, 15],
  snails: [-29, -24],
  hut: [11.4, 4.4],
  neck: [-14.3, -1.6],
  grass: [-25, 18]
};

const poplar = { w: 130, h: 430, draw: g => {
  piece(g, '#7a5a3e', Cp(65, 424, 65, 350, 9, 7));
  piece(g, '#6f9a63', Sm([[65, 10], [92, 90], [104, 210], [100, 330], [65, 384], [30, 330], [26, 210], [38, 90]]));
  piece(g, '#86ad74', Sm([[60, 50], [78, 120], [82, 220], [74, 310], [54, 330], [42, 230], [46, 120]]), 0.4);
  for (const [x, y] of [[58, 120], [70, 180], [56, 240], [66, 296]]) line(g, 'rgba(60,96,62,.35)', 3, [[x - 7, y + 12], [x, y], [x + 7, y + 12]]);
} };
const lime = { w: 220, h: 330, draw: g => {
  piece(g, '#8d6a48', Cp(110, 324, 110, 180, 9, 8));
  piece(g, '#7fa868', El(110, 106, 92, 90));
  piece(g, '#98bd7c', El(102, 96, 64, 62), 0.4);
  ink(g, 'rgba(255,255,255,.16)', El(88, 76, 26, 22));
} };
const old = { w: 760, h: 640, draw: g => {
  // (the king's tree: only the crown, its trunk is the thing the beard winds round)
  piece(g, '#5f8a5c', U(El(180, 330, 170, 150), El(580, 330, 170, 150), El(380, 420, 240, 150)));
  piece(g, '#6f9a63', U(El(270, 210, 170, 140), El(500, 220, 170, 140), El(380, 330, 220, 160)), 0.8);
  piece(g, '#86ad74', U(El(380, 150, 150, 120), El(240, 300, 100, 80), El(540, 300, 100, 80)), 0.8);
  for (const [x, y] of [[300, 120], [420, 90], [470, 190], [200, 260], [330, 250], [560, 280], [420, 330], [260, 390], [520, 400], [130, 350], [640, 350]])
    line(g, 'rgba(62,98,62,.32)', 5, [[x - 16, y + 14], [x, y], [x + 16, y + 14]]);
} };
const mountain = (w, h, seed, near) => ({ w, h, draw: g => {
  const R = rng(seed),
    j = k => (R() - 0.5) * k,
    top = [w * (0.46 + j(0.1)), h * 0.06],
    left = [[0, h], [w * 0.14, h * (0.66 + j(0.06))], [w * 0.24, h * (0.6 + j(0.05))], [w * 0.36, h * (0.28 + j(0.06))]],
    right = [[w * 0.6, h * (0.3 + j(0.06))], [w * 0.7, h * (0.36 + j(0.05))], [w * 0.86, h * (0.7 + j(0.05))], [w, h]];
  piece(g, near ? '#86abd0' : '#b2cbe4', Po([...left, top, ...right]), 1);
  // the side the sun does not reach
  piece(g, near ? '#7197c0' : '#9dbad8', Po([top, ...right, [w * 0.6, h], [w * 0.52, h * 0.7], [w * 0.57, h * 0.45]]), 0.5);
  piece(g, '#fbf7f0', Po([[w * 0.36, h * 0.3], top, [w * 0.61, h * 0.31], [w * 0.56, h * 0.36], [w * 0.52, h * 0.3], [w * 0.47, h * 0.4], [w * 0.42, h * 0.31]]), 0.5);
  if (near) piece(g, '#93ad82', Po([[0, h], [w * 0.1, h * 0.82], [w * 0.3, h * 0.88], [w * 0.5, h * 0.8], [w * 0.72, h * 0.89], [w * 0.9, h * 0.81], [w, h]]), 0.5);
} });
const D = {
  bush: { w: 200, h: 150, size: 0.95, draw: g => {
    piece(g, '#6f9a63', U(El(60, 96, 54, 46), El(140, 96, 54, 46), El(100, 66, 58, 50)));
    piece(g, '#86ad74', El(92, 62, 36, 28), 0.4);
  } },
  reed: { w: 170, h: 240, n: 2, size: 1.3, draw: (g, v) => {
    // (broad leaves and fat cigars: thin ones turn black from afar)
    for (const [x, t, l] of v ? [[44, 96, -26], [92, 70, 10], [128, 110, 28]] : [[40, 110, -24], [80, 66, -6], [126, 90, 24]])
      piece(g, v ? '#7fa66a' : '#8db577', Sm([[x - 10, 236], [x - 11 + l * 0.4, 160], [x + l, t], [x + 12 + l * 0.4, 164], [x + 10, 236]]), 0.6);
    for (const [x, t] of v ? [[66, 30], [112, 52]] : [[60, 44], [104, 22]]) {
      piece(g, '#8db577', Cp(x, 200, x, t + 40, 5, 5), 0.3);
      piece(g, '#a8744c', Cp(x, t + 58, x, t + 16, 13, 12), 0.6);
    }
  } },
  daisy: { w: 90, h: 100, n: 2, size: 0.34, sway: true, draw: (g, v) => {
    line(g, '#6f9a63', 4, [[45, 96], [45, 44]]);
    for (let i = 0; i < 8; i++) piece(g, '#fcf8f1', El(45 + Math.cos(i * 0.785) * 20, 34 + Math.sin(i * 0.785) * 18, 10, 9), 0.2);
    piece(g, v ? '#e6b748' : '#ecc45c', El(45, 34, 11, 10), 0.3);
  } },
  butter: { w: 90, h: 120, n: 2, size: 0.44, draw: (g, v) => {
    line(g, '#6f9a63', 4, [[45, 116], [44 + v * 4, 46]]);
    piece(g, '#edbd45', Sm([[24, 24], [34, 40], [45, 24], [56, 40], [66, 24], [62, 54], [45, 62], [28, 54]]), 0.4);
  } },
  bell: { w: 130, h: 160, n: 2, size: 0.6, draw: (g, v) => {
    piece(g, '#86ad74', Sm([[54, 156], [22, 116], [16, 84], [48, 108], [66, 156]]), 0.5);
    piece(g, '#78a368', Sm([[66, 156], [104, 118], [112, 88], [78, 108], [56, 156]]), 0.5);
    piece(g, '#86ad74', Cp(64, 150, 64, 44, 6, 5), 0.3);
    for (const [x, y] of v ? [[42, 34], [86, 44], [64, 78]] : [[42, 48], [88, 32], [60, 82]]) piece(g, '#b59fe0', Sm([[x - 14, y - 14], [x + 14, y - 14], [x + 21, y + 20], [x, y + 12], [x - 21, y + 20]]), 0.6);
  } },
  fern: { w: 170, h: 120, n: 2, size: 0.62, draw: (g, v) => {
    for (const a of v ? [-1.1, -0.6, -0.1, 0.45, 1] : [-0.95, -0.4, 0.15, 0.65, 1.15]) {
      const x = 85 + Math.sin(a) * 76,
        y = 112 - Math.cos(a) * 92;
      piece(g, a < 0 ? '#5f8a5c' : '#78a368', Sm([[81, 114], [(85 + x) / 2 - 11, (112 + y) / 2 - 8], [x, y], [(85 + x) / 2 + 11, (112 + y) / 2 + 4], [89, 114]]), 0.4);
    }
  } },
  shroom: { w: 100, h: 100, n: 2, size: 0.42, draw: (g, v) => {
    piece(g, '#fcf4e4', Cp(50, 94, 50, 50, 10, 9));
    piece(g, v ? '#d9705e' : '#e0964f', Sm([[10, 56], [22, 22], [50, 10], [78, 22], [90, 56], [50, 62]]), 0.6);
    for (const [x, y] of [[34, 34], [58, 24], [68, 44]]) ink(g, '#fcf8f1', El(x, y, 6, 5));
  } },
  tuft: { w: 130, h: 84, n: 2, size: 0.34, draw: (g, v) => {
    piece(g, v ? '#86a466' : '#94b372', Po([[8, 80], [16, 26], [36, 66], [46, 10], [64, 62], [82, 16], [92, 66], [116, 28], [122, 80]]), 0.4);
  } }
};

export function land(S, K) {
  const scene = S.root,
    R = rng(77);
  // (a rounded square more than a circle: the gardens stand in its corners)
  const isle = (rx, rz, seed) => {
      const Q = rng(seed),
        a = [Q() * 6.3, Q() * 6.3, Q() * 6.3];
      return Array.from({ length: 130 }, (_, i) => {
        const t = (i / 130) * Math.PI * 2,
          c = Math.cos(t),
          n = Math.sin(t),
          r = 1 / (Math.abs(c) ** 3.4 + Math.abs(n) ** 3.4) ** (1 / 3.4),
          w = 1 + 0.012 * Math.sin(t * 5 + a[0]) + 0.01 * Math.sin(t * 9 + a[1]) + 0.006 * Math.sin(t * 17 + a[2]);
        return [c * r * rx * w, -5 + n * r * rz * w];
      });
    },
    GRASS = isle(49, 36, 31),
    SAND = isle(50.8, 37.7, 31),
    [lx, lz, lw, ld] = AT.lake,
    LAKE = blob(lx, lz, lw, ld, 33, 60, 0.06);
  scene.add(slab(SAND, -0.32, 0.55, paper('#ecd3a0', { map: sandMap, bump: sandBump }), edgeMat));
  scene.add(slab(GRASS, 0, 0.32, paper('#a3bf76', { map: grassMap, bump: grassBump }), edgeMat));
  S.sea({ land: [SAND], x0: -74, x1: 74, z0: -60, z1: 52 });
  // water in layers of paper, a little darker and lighter by turns, and lilies on it
  scene.add(slab(blob(lx, lz, lw + 0.5, ld + 0.5, 33, 60, 0.06), 0.012, 0.012, paper('#e9dcbc'), whiteEdge));
  const lakeTop = new THREE.Group();
  scene.add(lakeTop);
  lakeTop.add(slab(LAKE, 0.03, 0.014, paper('#5fa9b6'), whiteEdge));
  lakeTop.add(slab(blob(lx, lz - 0.1, lw * 0.84, ld * 0.8, 34, 50, 0.08), 0.042, 0.01, paper('#74b9c3'), whiteEdge));
  lakeTop.add(slab(blob(lx + 0.6, lz + 0.1, lw * 0.6, ld * 0.55, 35, 44, 0.1), 0.052, 0.01, paper('#88c8cd'), whiteEdge));

  /* the ways: gravel, in lazy curves. They show only once the mist is gone: before that nobody knows where anything is */
  const later = new THREE.Group();
  later.userData.live = later.userData.walkIn = true;
  scene.add(later);
  const gravel = paper('#e7d6b4', { map: sandMap, bump: sandBump }),
    way = (pts, w, seed, y) => later.add(slab(ribbon(curve(pts, 6), w, seed), y, 0.012, gravel, whiteEdge));
  later.add(slab(blob(0, -4.4, 12.4, 4.4, 36, 60, 0.05), 0.02, 0.012, gravel, whiteEdge));
  way([[0.4, 21], [-0.5, 15], [0.8, 8], [0.2, 2], [0, -3]], 2.7, 41, 0.018);
  way([[-9, -5], [-13, -12], [-17, -18.5], [-22, -21.4]], 1.9, 42, 0.016);
  way([[9.4, -5], [14, -8.4], [19.4, -9.4], [23.6, -10.4]], 1.9, 43, 0.016);
  way([[12.4, -7], [13, -13], [12, -19], [13.2, -24.8]], 1.8, 44, 0.014);
  way([[1, 6.4], [7, 9.4], [13, 12.6], [18.4, 13.8]], 1.9, 45, 0.014);
  way([[0, 11], [-6, 13.2], [-12.4, 15.6], [-17.6, 17]], 1.8, 46, 0.014);

  // the mountains, all round but where they landed
  {
    const mats = new Map();
    for (const [x, z, w, h, turn, near] of [
      [-44, -56, 34, 25, 0, 0], [-16, -60, 38, 30, 0, 0], [17, -59, 36, 27, 0, 0], [45, -55, 34, 25, 0, 0],
      [-60, -42, 34, 22, 0.55, 1], [-30, -49, 30, 16, 0.1, 1], [2, -51, 30, 15, 0, 1], [32, -49, 30, 16.5, -0.1, 1], [60, -42, 34, 22, -0.55, 1],
      [-64, -16, 32, 20, 1, 1], [64, -16, 32, 20, -1, 1], [-64, 8, 28, 15, 1.2, 1], [64, 8, 28, 15, -1.2, 1]
    ]) {
      const d = mountain(300, Math.round((300 * h) / w), Math.abs(x * 7 + z) | 0, near);
      const t = lazyTex(() => cutout(d.w, d.h, d.draw, PAPER, 2, 2.4));
      t.colorSpace = THREE.SRGBColorSpace;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0), new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.95 }));
      m.position.set(x, -0.9, z);
      m.rotation.y = turn;
      mats.set(m, 1);
      scene.add(m);
    }
  }

  /* ---------------- the castle: one card that stands, leans and goes over ---------------- */
  const castle = new THREE.Group();
  castle.position.set(0, 0, DOORZ);
  castle.userData.live = castle.userData.walkIn = true;
  const pics = [CASTLE.drawHat, CASTLE.draw].map(d => {
    const t = lazyTex(() => cutout(CASTLE.w, CASTLE.h, d, PAPER, 2.4));
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  });
  const wallMat = new THREE.MeshStandardMaterial({ map: pics[0], alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.92 }),
    depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, alphaTest: 0.5, map: pics[0] }),
    face = new THREE.Mesh(new THREE.PlaneGeometry(WIDE, TALL).translate(0, TALL / 2 - ((CASTLE.h - CASTLE.foot) / CASTLE.h) * TALL, 0), wallMat);
  face.castShadow = face.receiveShadow = true;
  face.customDepthMaterial = depth;
  castle.add(face);
  scene.add(castle);
  const wall = S.wall(0, DOORZ - 0.1, WIDE * 0.42, 0.35),
    flat = S.floor(0.1, [[-WIDE * 0.41, DOORZ - TALL * 0.95], [WIDE * 0.41, DOORZ - TALL * 0.95], [WIDE * 0.41, DOORZ], [-WIDE * 0.41, DOORZ]]);
  flat.off = true;
  // (feet stay off its edge)
  S.floor(null, blob(lx, lz, lw + 0.55, ld + 0.6, 33, 60, 0.06));
  S.floor(0, GRASS);
  S.floor(-0.32, SAND, 0.22);
  const house = {
    g: castle,
    lean: 0,
    /** 0 stands, a quarter turn lies */
    set(a) {
      house.lean = a;
      castle.rotation.x = -a;
      castle.position.y = 0.1 * soft(1.2, 1.57, a);
    },
    /** flat for good, and she can walk on it; or upright, with a wall again */
    down() {
      wallMat.map = depth.map = pics[1];
      wall[2] = wall[3] = -9;
      flat.off = false;
    },
    up() {
      wall[2] = WIDE * 0.42;
      wall[3] = 0.35;
      flat.off = true;
    }
  };

  /* ---------------- planting: every garden has its own, and between them bare lawn ---------------- */
  const tree = (key, d, x, z, h, r = 0.34) => S.cardTree(x, z, 0, key, d, h, { r });
  // poplars at the lake's far end (none before the snails' hill: they would hide the race)
  for (const [x, z, h] of [[-42.4, 3.6, 6.2], [-43.6, -1.6, 6.8], [-43, -7, 6.4]]) tree('proef-poplar', poplar, x, z, h);
  // clipped lime trees along the way to the castle
  for (const [x, z] of [[-6.4, 17.6], [6.6, 17.2]]) tree('proef-lime', lime, x, z, 3.1);
  // round the landing meadow
  for (const [x, z] of [[-12.4, 24.6], [12.6, 25.2]]) tree('proef-lime', lime, x, z, 3.4);
  // dark old wood behind the king's tree
  for (const [x, z, h] of [[34.6, -18.4, 6.6], [37.4, -12, 6.2], [36.6, -6, 5.8]]) tree('proef-poplar', poplar, x, z, h);
  const F = cardField(S, D, null, { sway: ['reed', 'daisy', 'butter', 'bell', 'fern'] }),
    onLake = (x, z) => inPoly(LAKE, x, z),
    ok = (x, z) => edgeDist(GRASS, x, z) > 0.6 && inPoly(GRASS, x, z) && !onLake(x, z) && !(Math.abs(x) < WIDE * 0.46 && z < DOORZ + 1),
    patch = (kind, cx, cz, rx, rz, n) => {
      for (let i = 0; i < n; i++) {
        const a = R() * 6.283,
          r = Math.sqrt(R()),
          x = cx + Math.cos(a) * r * rx,
          z = cz + Math.sin(a) * r * rz;
        if (ok(x, z)) F.add(kind, x, 0, z, { scale: 0.85 + R() * 0.35 });
      }
    };
  // reeds along the lake's far bank and at its ends, none where one stands to look at the water
  for (let i = 0; i < LAKE.length; i++) {
    const [x, z] = LAKE[i];
    if (z > lz + 1.5 || (x > lx + lw - 3.4 && z > lz - 2)) continue;
    const dx = x - lx,
      dz = z - lz,
      l = Math.hypot(dx, dz);
    if (i % 2) F.add('reed', x + (dx / l) * 0.45, 0, z + (dz / l) * 0.45, { scale: 0.85 + R() * 0.4 });
  }
  patch('daisy', -6.8, 21.6, 2.6, 1.5, 15);
  patch('daisy', 7.4, 19.4, 2.4, 1.4, 13);
  patch('daisy', -2.8, 27, 2, 1, 9);
  // (in the mist: something underfoot, in patches)
  patch('tuft', -2.6, 9, 1.8, 1, 7);
  patch('tuft', 3, 2.2, 1.7, 1, 7);
  patch('tuft', -7, 6, 1.6, 1, 6);
  patch('daisy', 5.6, -2.8, 1.6, 0.9, 8);
  patch('daisy', -6.4, 1.6, 1.6, 0.9, 8);
  patch('fern', 32, -16.4, 3.4, 1.3, 12);
  patch('fern', 21.4, -17, 2.2, 1, 7);
  patch('shroom', 33.8, -8.8, 1.6, 0.9, 6);
  patch('butter', 27.4, -29.4, 2, 1.6, 13);
  patch('butter', 11.6, -34.6, 1.6, 1.2, 9);
  patch('bell', 16.6, 18.6, 1.7, 1.1, 10);
  patch('bell', 32.4, 13.4, 1.8, 1.2, 10);
  patch('tuft', -20, -19.2, 2, 0.8, 7);
  patch('daisy', -36.8, 8.6, 2, 1, 9);
  F.build();
  /* the great tower, grown high: storey upon storey behind the castle, its top above the clouds; and the open front door */
  const high = new THREE.Group();
  high.position.set(2.67, 0, DOORZ - 0.12);
  high.userData.live = high.userData.walkIn = true;
  high.visible = false;
  const storey = partCard({ w: 200, h: 260, draw: towerPart }, 5.4),
    parts = Array.from({ length: 6 }, (_, i) => {
      const m = i ? storey.clone() : storey;
      high.add(m);
      return m;
    }),
    topPart = partCard({ w: 260, h: 330, draw: towerTop }, 7);
  high.add(topPart);
  const clouds = [[-6.4, 27.4, 0.5, 9.5], [6.8, 25.4, 0.3, 10.5], [0.6, 24, 0.6, 12]].map(([x, y, z, w], i) => {
    const m = partCard({ w: 300, h: 130, draw: g => cloudShape(g, i) }, (w * 130) / 300);
    m.position.set(x, y, z);
    m.scale.setScalar(0.001);
    high.add(m);
    return m;
  });
  scene.add(high);
  /** 0 as it was, 1 through the clouds */
  const grow = k => {
    high.visible = k > 0;
    const y0 = 15.2 - 5.4;
    parts.forEach((m, i) => m.position.set(0, mix(y0 - 1.2, y0 + i * 3.5, k), -0.01 * i));
    topPart.position.set(0, mix(y0 + 1.4, y0 + 6 * 3.5 + 0.8, k), 0.02);
    clouds.forEach((m, i) => m.scale.setScalar(Math.max(0.001, soft(0.45 + i * 0.1, 0.9 + i * 0.05, k))));
  };
  const doorway = partCard({ w: 130, h: 190, draw: doorOpen }, 3.95);
  doorway.position.set(0.04, 0.02, DOORZ + 0.03);
  doorway.userData.walkIn = true;
  doorway.visible = false;
  scene.add(doorway);
  // the mat before the door
  scene.add(slab([[-1.5, DOORZ + 0.5], [1.5, DOORZ + 0.5], [1.5, DOORZ + 1.5], [-1.5, DOORZ + 1.5]], 0.045, 0.02, paper('#c98f5a'), whiteEdge));
  scene.add(slab([[-1.3, DOORZ + 0.64], [1.3, DOORZ + 0.64], [1.3, DOORZ + 1.36], [-1.3, DOORZ + 1.36]], 0.055, 0.01, paper('#e0ae78'), whiteEdge));
  /** the castle off the ground, tower and all (the dance) */
  const bounce = y => {
    castle.position.y = high.position.y = y;
    doorway.position.y = 0.02 + y;
  };
  return { bounce, GRASS, LAKE, lakeTop, later, house, crown: old, flat, grow, F, onLake, openDoor: v => (doorway.visible = v), doorway };
}
