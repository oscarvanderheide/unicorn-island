// What lies along the village's shore between the places to play. Everything belongs to its neighbour (docs/islands/dorp.md, "The shore"):
// the fisher's net dries below the pond, the dog buries its bones on the beach behind its kennel, the bridge keeper has a mooring post, and sea
// thrift grows wild at the foot of the flower garden's bank. Stones and shells lie
// in drifts along the tide line, bare sand between. The sand is dry and pale at the bank, damp lower down, and has a dark wet rim.
import { THREE, rng, slab, blob, ribbon, paper, edgeMat, inPoly, edgeDist } from './kit.js';
import { inset } from './lands.js';
import { cutOut } from './polyclip.js';
import { matOf } from './gifts.js';
import { E, C, S as SM, piece, ink } from './cut.js';

const WET = '#d6b680',
  /** a bare thread, cut out by itself (ink only colours what is there already) */
  line = (g, col, path) => {
    g.fillStyle = col;
    g.beginPath();
    path(g);
    g.fill();
  },
  /** a bent stroke, in short straight ones: from a over the bend b to c */
  bow = (g, col, [ax, ay], [bx, by], [cx, cy], w, put = line) => {
    const at = k => [(1 - k) ** 2 * ax + 2 * k * (1 - k) * bx + k * k * cx, (1 - k) ** 2 * ay + 2 * k * (1 - k) * by + k * k * cy];
    for (let i = 0; i < 6; i++) put(g, col, C(...at(i / 6), ...at((i + 1) / 6), w));
  },
  NET = {
    w: 330,
    h: 180,
    draw(g) {
      // two poles, a rope between them, and the net over it in loose bows
      const top = x => 34 + 20 * Math.sin((x / 330) * Math.PI),
        low = x => 128 + 14 * Math.sin((x / 330) * Math.PI * 3 + 0.6);
      for (let x = 30; x < 304; x += 24)
        for (const s of [1, -1]) {
          const to = Math.min(306, Math.max(24, x + s * 72));
          line(g, '#5d857b', C(x, top(x), to, low(to), 1.7));
        }
      for (let x = 24; x < 306; x += 12) line(g, '#4f766c', C(x, low(x), x + 12, low(x + 12), 2.4));
      bow(g, '#c9ab7c', [18, 32], [165, 76], [312, 32], 2.8, piece);
      for (const x of [58, 112, 166, 220, 274]) piece(g, x % 108 ? '#d9705c' : '#f3e8d2', E(x, top(x) + 3, 9, 7));
      piece(g, '#9a7650', C(18, 14, 18, 174, 5.5));
      piece(g, '#9a7650', C(312, 14, 312, 174, 5.5));
    }
  },
  RING = {
    w: 100,
    h: 100,
    draw(g) {
      const at = a => [50 + Math.cos(a) * 31, 50 + Math.sin(a) * 31];
      for (let i = 0; i < 24; i++) piece(g, i % 6 < 2 ? '#d9604f' : '#f6efe2', C(...at((i / 24) * 6.283), ...at(((i + 1) / 24) * 6.283), 10.5));
    }
  },
  BONE = {
    w: 110,
    h: 52,
    draw(g) {
      for (const [x, y] of [[20, 15], [20, 36], [90, 15], [90, 36]]) piece(g, '#f8f1e2', E(x, y, 12, 12));
      piece(g, '#f8f1e2', C(22, 25, 88, 25, 9));
    }
  },
  thrift = v => ({
    w: 120,
    h: 100,
    draw(g) {
      const heads = [
        [[30, 34], [54, 18], [82, 26], [100, 46]],
        [[24, 46], [46, 28], [70, 14], [94, 34]]
      ][v];
      for (const [x, y] of heads) bow(g, '#8fa35c', [60 + (x - 60) * 0.35, 84], [(x + 60) / 2, 60], [x, y], 2.4);
      piece(g, '#7f9c58', SM([[14, 96], [22, 78], [44, 68], [74, 67], [98, 77], [108, 96]]));
      ink(g, '#97b268', SM([[28, 92], [36, 80], [58, 74], [80, 78], [88, 92]]));
      heads.forEach(([x, y], i) => {
        piece(g, ['#ee9dbc', '#e583a8'][(i + v) % 2], E(x, y, 13, 11));
        ink(g, '#f9c6d8', E(x - 3, y - 3, 6, 4));
      });
    }
  });

const SHELL = [
    // a fan, a cockle, a snail's house, a mussel
    g => {
      piece(g, '#f3b9a8', SM([[50, 90], [16, 62], [10, 34], [30, 14], [50, 9], [70, 14], [90, 34], [84, 62]]));
      for (const x of [20, 35, 50, 65, 80]) ink(g, '#fbe3d8', C(50, 84, x, 20 + Math.abs(x - 50) * 0.3, 2, 3.4));
      piece(g, '#e79a8b', SM([[38, 92], [40, 82], [60, 82], [62, 92]]));
    },
    g => {
      piece(g, '#fbf5ea', E(50, 50, 42, 36));
      for (const x of [22, 36, 50, 64, 78]) ink(g, '#dccbb4', C(50, 82, x, 22 + Math.abs(x - 50) * 0.35, 1.4, 2.4));
    },
    g => {
      piece(g, '#e0a05e', SM([[8, 66], [24, 34], [54, 20], [84, 36], [92, 62], [76, 82], [40, 84]]));
      ink(g, '#f6d5a4', E(60, 54, 24, 21));
      ink(g, '#c98444', E(61, 55, 16, 14));
      ink(g, '#f6d5a4', E(62, 55, 8, 7));
    },
    g => {
      piece(g, '#5c6c93', SM([[10, 74], [22, 40], [52, 20], [86, 18], [84, 46], [58, 72], [26, 84]]));
      ink(g, '#8b9cc0', SM([[24, 66], [36, 44], [60, 30], [76, 28], [62, 48], [40, 66]]));
    }
  ].map(draw => ({ w: 100, h: 100, draw })),
  STONE = ['#c9ced0', '#a7b4b8', '#e9e2d2', '#cf9d86', '#8d9aa0', '#dcc7a6', '#a9bfb1'].map(c => new THREE.Color(c)),
  // where the sea lays things down: [x, z, how far to each side, stones, shells]. Between them the sand is bare
  DRIFTS = [
    [-18.6, 12.9, 2.6, 46, 9],
    [-23.6, 11.6, 1.5, 20, 5],
    [-14.6, 19.6, 1.6, 26, 6],
    [-9.6, 26.0, 1.5, 22, 6],
    [2.6, 26.6, 2.2, 40, 8],
    [10.4, 18.6, 1.4, 16, 5],
    [10.6, 12.2, 0.9, 16, 4],
    [14.6, 8.9, 1.3, 22, 5],
    [17.0, 4.4, 1.4, 26, 6],
    [17.3, -1.6, 1.6, 24, 6],
    [14.0, -9.0, 1.3, 20, 4],
    [-39.4, -6.6, 1.5, 28, 6],
    [-36.2, -2.8, 1.2, 16, 4]
  ];

/** Stones, shells and wisps of weed along the tide line of `shore` (the sand's outline), in drifts. `bare(x, z)`: not here */
function tideLine(root, shore, sand, bare) {
  const R = rng(907),
    stones = [],
    shells = SHELL.map(() => []),
    n = shore.length,
    len = shore.map((p, i) => Math.hypot(shore[(i + 1) % n][0] - p[0], shore[(i + 1) % n][1] - p[1])),
    // (d along the outline from point i, and `inn` steps in from it)
    at = (i, d, inn) => {
      while (d < 0) {
        i = (i - 1 + n) % n;
        d += len[i];
      }
      while (d > len[i]) {
        d -= len[i];
        i = (i + 1) % n;
      }
      const [ax, az] = shore[i],
        [bx, bz] = shore[(i + 1) % n],
        l = len[i] || 1,
        x = ax + ((bx - ax) * d) / l,
        z = az + ((bz - az) * d) / l,
        nx = -(bz - az) / l,
        nz = (bx - ax) / l,
        s = inPoly(shore, x + nx * 0.2, z + nz * 0.2) ? 1 : -1;
      return [x + nx * inn * s, z + nz * inn * s];
    },
    clear = (x, z, r) => !bare(x, z) && !stones.some(q => Math.hypot(q.x - x, q.z - z) < (q.r + r) * 0.95);
  for (const [cx, cz, half, many, few] of DRIFTS) {
    const i0 = shore.reduce((a, p, i) => (Math.hypot(p[0] - cx, p[1] - cz) < Math.hypot(shore[a][0] - cx, shore[a][1] - cz) ? i : a), 0),
      // (thick in the middle, thin at the ends; the line itself wavers)
      spot = () => {
        const d = (R() + R() + R() - 1.5) * 1.33 * half;
        return at(i0, d, 0.3 + 0.1 * Math.sin(d * 2.6 + cx) + (R() + R() - 1) * 0.17);
      };
    for (let k = 0; k < many; k++) {
      const r = k < 3 ? 0.13 + R() * 0.06 : k < many * 0.35 ? 0.065 + R() * 0.035 : 0.03 + R() * 0.03,
        [x, z] = spot();
      if (clear(x, z, r)) stones.push({ x, z, r, col: STONE[Math.floor(R() * STONE.length)], a: R() * 6.3 });
    }
    for (let k = 0; k < few * 1.6; k++) {
      const [x, z] = spot(),
        r = 0.115 + R() * 0.045;
      if (clear(x, z, r)) {
        shells[Math.floor(R() * 5) % SHELL.length].push({ x, z, r, a: (R() - 0.5) * 1.6 });
        stones.push({ x, z, r, none: true });
      }
    }
    // one wisp of weed
    const w = [-0.3, -0.1, 0.12, 0.34].map((d, k) => at(i0, d * half, 0.42 + (k % 2) * 0.07));
    if (!w.some(p => bare(...p))) {
      const m = slab(ribbon(w, 0.055, 900 + many, 0.12), sand + 0.02, 0.014, paper('#8c9a62'), edgeMat);
      m.castShadow = false;
      root.add(m);
    }
  }
  const o = new THREE.Object3D(),
    many = (geo, mat, list, put) => {
      const m = new THREE.InstancedMesh(geo, mat, list.length);
      list.forEach((q, i) => {
        put(q);
        o.updateMatrix();
        m.setMatrixAt(i, o.matrix);
        if (q.col) m.setColorAt(i, q.col);
      });
      m.castShadow = m.receiveShadow = true;
      m.frustumCulled = false;
      // (live: the set melts its still things into one, and would lose these)
      m.userData.walkIn = m.userData.live = true;
      root.add(m);
    };
  o.rotation.order = 'YXZ';
  many(new THREE.CylinderGeometry(0.78, 1, 1, 9), paper('#ffffff'), stones.filter(q => !q.none), q => {
    o.position.set(q.x, sand + q.r * 0.24, q.z);
    o.rotation.set(0, q.a, 0);
    o.scale.set(q.r * 1.15, q.r * 0.55, q.r * 0.9);
  });
  shells.forEach((list, k) => {
    if (list.length)
      many(new THREE.PlaneGeometry(2, 2), matOf('schelp' + k, SHELL[k], 0), list, q => {
        // (lying down, its front a little up, so the girls see its face)
        o.position.set(q.x, sand + q.r * 0.42, q.z);
        o.rotation.set(-1.02, 0, q.a);
        o.scale.setScalar(q.r * 1.25);
      });
  });
}

/** `shore`: the sand's outline; `cuts`: what is dug out of it (brook, channel); `mouth`: where the wet rim lies open too; `sand`: its height;
 *  `keep`: [x, z, r] to leave bare */
export function shoreDress(S, { shore, cuts, mouth, sand, keep }) {
  const { root } = S,
    cut = P => cuts.reduce((q, c) => cutOut(q, c), P),
    // (it lies under all the sand; where something is dug out it stays a little back behind the sand's own cut side, or the two flicker
    // through each other)
    rim = cutOut(cuts.reduce((q, c) => cutOut(q, inset(c, -0.07)), inset(shore, -0.34)), mouth);
  // two lighter sheets of sand over the damp one, each drier and further from the water, with a wavering edge
  [
    [0.5, 0.1, '#f1ddb0', 0.006],
    [0.86, 0.12, '#f7e8c6', 0.009]
  ].forEach(([far, wob, col, up], k) => {
    const line = inset(shore, far).map(([x, z], i) => {
      const [sx, sz] = shore[i],
        w = 1 + (wob / far) * Math.sin(x * 1.9 + z * 1.3 + k * 2);
      return [sx + (x - sx) * w, sz + (z - sz) * w];
    });
    const m = slab(cut(line), sand + up, 0.004, paper(col), paper(col));
    m.castShadow = false;
    root.add(m);
  });
  tideLine(root, shore, sand, (x, z) => cuts.some(c => inPoly(c, x, z) || edgeDist(c, x, z) < 0.12) || keep.some(([a, b, r]) => Math.hypot(x - a, z - b) < r));
  const card = (key, D, w, x, z, turn = 0, y = 0) => {
      const h = (w * D.h) / D.w,
        m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), matOf(key, D, 0));
      m.position.set(x, sand + h / 2 + y, z);
      m.rotation.y = turn;
      m.castShadow = true;
      root.add(m);
      return m;
    },
    flat = (pts, up, thick, c, side = edgeMat) => {
      const m = slab(pts, sand + up, thick, paper(c), side);
      root.add(m);
      return m;
    };
  /* the wet rim */
  root.add(slab(rim, sand - 0.14, 0.5, paper(WET), edgeMat));

  /* the fisher's net, below the pond, along the foot of the bank */
  card('strandnet', NET, 1.65, -22.6, 10.72, 0.06, -0.03);

  /* the bridge keeper's mooring post, a coil of rope round its foot and the life ring on it */
  {
    const [x, z] = [13.75, -7.75],
      post = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.115, 0.74, 7), paper('#8f6d4b')),
      cap = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.06, 7), paper('#f3e8d2'));
    post.position.set(x, sand + 0.35, z);
    cap.position.set(x, sand + 0.75, z);
    post.castShadow = cap.castShadow = true;
    root.add(post, cap);
    [[0.27, 0.05], [0.245, 0.1], [0.22, 0.15]].forEach(([r, up], i) => flat(blob(x, z, r, r * 0.9, 700 + i, 18, 0.04), up, 0.05, ['#dcc394', '#cfb27e', '#e4cfa4'][i], paper('#b3935f')));
    card('reddingsring', RING, 0.42, x + 0.02, z + 0.15, 0, 0.27);
  }

  /* the dog's hole, the sand it threw out behind it, its bone and its paw prints from the bank */
  {
    const [x, z] = [16.0, -4.35],
      low = m => ((m.userData.walkIn = true), (m.castShadow = false), m);
    low(flat(blob(x, z, 0.36, 0.27, 711, 18, 0.07), 0.012, 0.02, '#cda671'));
    low(flat(blob(x + 0.02, z - 0.02, 0.27, 0.18, 712, 18, 0.07), 0.02, 0.02, '#9c774c'));
    [[0.27, 0.19, 0.07], [0.17, 0.12, 0.13]].forEach(([rx, rz, up], i) => low(flat(blob(x + 0.42, z - 0.34, rx, rz, 713 + i, 16, 0.09), up, 0.07, ['#e3c48c', '#ecd3a0'][i])));
    const bone = card('hondenbot', BONE, 0.42, x - 0.02, z + 0.06, 0.1, 0.02);
    bone.rotation.set(-0.5, 0.1, 0.45);
    bone.userData.walkIn = true;
    for (let i = 0; i < 5; i++) {
      const px = x - 0.5 - i * 0.02,
        pz = z + 0.42 + i * 0.36,
        s = i % 2 ? 0.07 : -0.07;
      low(flat(blob(px + s, pz, 0.05, 0.045, 720 + i, 10, 0.05), 0.012, 0.02, '#c9a36c'));
      for (const d of [-0.05, 0, 0.05]) low(flat(blob(px + s + d, pz - 0.075 + Math.abs(d) * 0.4, 0.02, 0.022, 730 + i, 8, 0), 0.012, 0.02, '#c9a36c'));
    }
  }

  /* sea thrift: one cushion beside another at the foot of the bank below the greenhouse, and a small one further on */
  [
    [-14.12, 17.5, 0.62],
    [-14.2, 17.95, 0.5],
    [-13.98, 18.3, 0.66],
    [-13.95, 18.85, 0.54],
    [-13.72, 19.15, 0.44],
    [-12.05, 22.5, 0.56],
    [-11.75, 22.95, 0.46]
  ].forEach(([x, z, w], i) => {
    card('engelsgras|' + (i % 2), thrift(i % 2), w, x, z, i % 2 ? 0.12 : -0.1, -0.02).userData.walkIn = true;
  });
}
