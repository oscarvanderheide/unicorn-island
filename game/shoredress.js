// What lies along the village's shore between the places to play. Everything belongs to its neighbour (docs/islands/dorp.md, "The shore"):
// the fisher's net dries below the pond, the dog buries its bones on the beach behind its kennel, the bridge keeper has a mooring post, and sea
// thrift grows wild at the foot of the flower garden's bank. A dark wet rim runs round all of it.
import { THREE, slab, blob, paper, edgeMat } from './kit.js';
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

/** `rim`: the outline of the wet edge, `sand`: the sand's height */
export function shoreDress(S, rim, sand) {
  const { root } = S,
    card = (key, D, w, x, z, turn = 0, y = 0) => {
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
