// What grows in the gardens round the castle (set-proef.js): the avenue's flower beds and clipped trees, the wood behind the king's
// tree, the hay meadow, the hedges round the washing, the sand by the lake, and the high grass in the south-west with four quails
// in it who play hide and seek. Every garden has ground and plants of its own; the court stays bare, for the pulling and the dance.
//   gardens(S, K, L, I) -> { step, info }
import { rng, paper, slab, blob, ribbon, inPoly, edgeDist, whiteEdge, sandMap, sandBump, grassMap, grassBump } from './kit.js';
import { E as El, S as Sm, C as Cp, U, P as Po, piece, ink, line } from './cut.js';
import { cardField, standCard } from './cardfield.js';
import { tallGrass } from './tallgrass.js';
import { watcher } from './watcher.js';
import { TRY } from './proef-cards.js';
import { AT } from './proef-land.js';

const G1 = '#5d8c5a',
  G2 = '#7dac70',
  G3 = '#4f7a55';
const leaves = (g, at) => {
  for (const [x, y] of at) line(g, 'rgba(48,84,54,.34)', 4, [[x - 8, y + 6], [x, y - 2], [x + 8, y + 6]]);
};
const pot = g => {
  piece(g, '#c77b52', Po([[62, 286], [158, 286], [148, 336], [72, 336]]));
  piece(g, '#d98f63', Po([[54, 270], [166, 270], [163, 292], [57, 292]]));
};
/** clipped trees in pots, each into something of the palace's own: a crown, a teapot, a duck, a unicorn */
const CLIPPED = {
  kroon: g => {
    piece(g, G3, Cp(110, 272, 110, 200, 9, 8));
    pot(g);
    piece(g, G1, Po([[34, 60], [68, 112], [110, 34], [152, 112], [186, 60], [172, 206], [48, 206]]));
    piece(g, G2, Po([[50, 168], [170, 168], [168, 206], [52, 206]]), 0.5);
    for (const [x, y] of [[34, 54], [110, 28], [186, 54]]) piece(g, G2, El(x, y, 16, 15), 0.6);
    leaves(g, [[72, 142], [112, 96], [146, 140], [110, 150]]);
  },
  theepot: g => {
    piece(g, G3, Cp(110, 272, 110, 210, 9, 8));
    pot(g);
    piece(g, G1, U(Sm([[158, 122], [190, 112], [206, 66], [218, 74], [204, 140], [168, 172]]), El(110, 146, 66, 62)));
    line(g, G1, 17, [[52, 118], [22, 116], [14, 150], [30, 180], [58, 178]]);
    piece(g, G2, El(110, 88, 40, 14), 0.6);
    piece(g, G2, El(110, 66, 13, 12), 0.6);
    leaves(g, [[82, 136], [124, 126], [104, 170], [144, 162]]);
  },
  eend: g => {
    piece(g, G3, Cp(110, 272, 110, 200, 9, 8));
    pot(g);
    piece(g, G1, U(Sm([[22, 118], [50, 150], [92, 138], [150, 128], [184, 160], [160, 212], [90, 218], [40, 190]]), El(146, 88, 42, 40), Cp(142, 120, 134, 160, 24, 34)));
    piece(g, '#e3a048', Sm([[180, 80], [214, 88], [212, 98], [180, 104]]), 0.5);
    piece(g, G2, Sm([[60, 160], [104, 152], [132, 172], [98, 198], [66, 188]]), 0.5);
    ink(g, '#2f4a35', El(156, 80, 5, 6));
    leaves(g, [[126, 104], [150, 176], [64, 206]]);
  },
  eenhoorn: g => {
    piece(g, G3, Cp(110, 272, 110, 220, 9, 8));
    pot(g);
    piece(g, '#e6b748', Po([[134, 70], [160, 4], [156, 76]]), 0.6);
    piece(g, G1, Po([[104, 72], [106, 34], [130, 62]]), 0.6);
    piece(g, G1, Sm([[70, 230], [66, 160], [78, 100], [112, 64], [152, 68], [184, 106], [206, 136], [196, 162], [168, 164], [138, 150], [140, 190], [152, 230]]));
    piece(g, G2, U(El(88, 78, 22, 20), El(68, 114, 22, 22), El(60, 156, 22, 24), El(58, 200, 20, 24)), 0.6);
    ink(g, '#2f4a35', El(146, 104, 5, 7));
    leaves(g, [[106, 130], [118, 186], [172, 134]]);
  }
};
const linden = { w: 260, h: 380, draw: g => {
  piece(g, '#7a5a3e', Cp(130, 374, 130, 230, 13, 11));
  piece(g, '#557f56', U(El(80, 190, 66, 74), El(182, 186, 66, 76), El(130, 116, 84, 92), El(130, 214, 80, 60)));
  piece(g, '#6b9862', U(El(116, 104, 58, 60), El(80, 180, 34, 38)), 0.5);
  for (const [x, y] of [[126, 72], [92, 128], [168, 122], [70, 206], [140, 196], [194, 200]]) line(g, 'rgba(48,84,54,.34)', 5, [[x - 10, y + 9], [x, y], [x + 10, y + 9]]);
} };
const hedgeD = { w: 420, h: 118, draw: g => {
  piece(g, G1, U(Po([[16, 34], [404, 34], [410, 114], [10, 114]]), El(20, 40, 12, 14), El(400, 40, 12, 14)));
  piece(g, G2, Sm([[18, 40], [80, 18], [150, 26], [210, 16], [280, 26], [344, 18], [402, 40], [330, 46], [210, 42], [90, 48]]), 0.5);
  leaves(g, [[60, 78], [118, 92], [176, 70], [238, 90], [292, 72], [352, 88]]);
} };
const ballD = { w: 120, h: 118, draw: g => {
  piece(g, G1, El(60, 62, 52, 52));
  piece(g, G2, El(52, 46, 32, 26), 0.4);
  leaves(g, [[48, 82], [80, 70], [72, 98]]);
} };
const rounds = (g, c, at) => at.forEach(([x, y, r]) => {
  piece(g, c, El(x, y, r, r * 0.94), 0.5);
  ink(g, 'rgba(255,255,255,.4)', El(x, y, r * 0.36, r * 0.34));
});
const PLANT = {
  // (a flower that wears a crown: the avenue's)
  kroontje: { w: 84, h: 120, n: 3, size: 0.46, draw: (g, v) => {
    const c = ['#d9606a', '#f3efe4', '#8f78c8'][v];
    piece(g, '#6f9a63', Sm([[40, 118], [18, 92], [14, 70], [36, 88], [46, 118]]), 0.4);
    piece(g, '#6f9a63', Cp(44, 116, 42, 56, 4, 4), 0.3);
    piece(g, c, Po([[16, 20], [30, 36], [42, 12], [54, 36], [68, 20], [62, 60], [22, 60]]), 0.8);
    for (const [x, y] of [[16, 18], [42, 10], [68, 18]]) ink(g, '#e6b748', El(x, y, 5, 5));
  } },
  stokroos: { w: 110, h: 260, n: 3, size: 1.15, draw: (g, v) => {
    piece(g, '#6f9a63', Cp(56, 256, 54, 26, 5, 3), 0.4);
    for (const s of [-1, 1]) piece(g, '#86ad74', Sm([[56, 250], [56 + s * 26, 238], [56 + s * 46, 206], [56 + s * 18, 214]]), 0.5);
    rounds(g, ['#e58aa0', '#c9445a', '#f2d9a8'][v], [[40, 176, 21], [72, 150, 20], [42, 122, 18], [68, 96, 16], [48, 68, 13], [58, 42, 10], [54, 22, 7]]);
  } },
  hooi: { w: 120, h: 120, n: 2, size: 0.5, draw: (g, v) => {
    for (const [x, t, l] of v ? [[40, 26, -20], [62, 12, 4], [84, 30, 20]] : [[36, 32, -14], [58, 16, -4], [82, 22, 22]]) {
      piece(g, v ? '#d9bb62' : '#cfae56', Sm([[x - 5, 116], [x - 5 + l * 0.4, 70], [x + l, t], [x + 6 + l * 0.4, 72], [x + 6, 116]]), 0.4);
    }
  } },
  boter: { w: 90, h: 120, n: 2, size: 0.42, draw: (g, v) => {
    line(g, '#6f9a63', 4, [[45, 116], [44 + v * 4, 46]]);
    piece(g, '#edbd45', Sm([[24, 24], [34, 40], [45, 24], [56, 40], [66, 24], [62, 54], [45, 62], [28, 54]]), 0.4);
  } },
  klokje: { w: 130, h: 160, n: 2, size: 0.56, draw: (g, v) => {
    piece(g, '#86ad74', Sm([[54, 156], [22, 116], [16, 84], [48, 108], [66, 156]]), 0.5);
    piece(g, '#78a368', Sm([[66, 156], [104, 118], [112, 88], [78, 108], [56, 156]]), 0.5);
    piece(g, '#86ad74', Cp(64, 150, 64, 44, 6, 5), 0.3);
    for (const [x, y] of v ? [[42, 34], [86, 44], [64, 78]] : [[42, 48], [88, 32], [60, 82]]) piece(g, '#8f9fe0', Sm([[x - 14, y - 14], [x + 14, y - 14], [x + 21, y + 20], [x, y + 12], [x - 21, y + 20]]), 0.6);
  } },
  varen: { w: 170, h: 120, n: 2, size: 0.66, draw: (g, v) => {
    for (const a of v ? [-1.1, -0.6, -0.1, 0.45, 1] : [-0.95, -0.4, 0.15, 0.65, 1.15]) {
      const x = 85 + Math.sin(a) * 76,
        y = 112 - Math.cos(a) * 92;
      piece(g, a < 0 ? '#5f8a5c' : '#78a368', Sm([[81, 114], [(85 + x) / 2 - 11, (112 + y) / 2 - 8], [x, y], [(85 + x) / 2 + 11, (112 + y) / 2 + 4], [89, 114]]), 0.4);
    }
  } },
  zwam: { w: 100, h: 100, n: 2, size: 0.42, draw: (g, v) => {
    piece(g, '#fcf4e4', Cp(50, 94, 50, 50, 10, 9));
    piece(g, v ? '#d9705e' : '#e0964f', Sm([[10, 56], [22, 22], [50, 10], [78, 22], [90, 56], [50, 62]]), 0.6);
    for (const [x, y] of [[34, 34], [58, 24], [68, 44]]) ink(g, '#fcf8f1', El(x, y, 6, 5));
  } },
  riet: { w: 170, h: 240, n: 2, size: 1.3, draw: (g, v) => {
    for (const [x, t, l] of v ? [[44, 96, -26], [92, 70, 10], [128, 110, 28]] : [[40, 110, -24], [80, 66, -6], [126, 90, 24]])
      piece(g, v ? '#7fa66a' : '#8db577', Sm([[x - 10, 236], [x - 11 + l * 0.4, 160], [x + l, t], [x + 12 + l * 0.4, 164], [x + 10, 236]]), 0.6);
    for (const [x, t] of v ? [[66, 30], [112, 52]] : [[60, 44], [104, 22]]) {
      piece(g, '#8db577', Cp(x, 200, x, t + 40, 5, 5), 0.3);
      piece(g, '#a8744c', Cp(x, t + 58, x, t + 16, 13, 12), 0.6);
    }
  } }
};

/** where nobody comes: the wood behind the king's tree (its crown would hide whoever walks there) */
export const inWood = (x, z) => x > 23.6 && z < -17.2;

export function gardens(S, K, L, I) {
  const { girl, sfx } = S,
    R = rng(505),
    later = L.later,
    // (what shows only once the mist is gone: before that nobody knows where anything is)
    SL = Object.create(S, { root: { value: later } }),
    [gx, gz] = AT.grass,
    ground = (pts, y, c, sand) => later.add(slab(pts, y, 0.008, paper(c, sand ? { map: sandMap, bump: sandBump } : { map: grassMap, bump: grassBump }), whiteEdge));

  /* ---------------- ground: every garden stands on its own ---------------- */
  const [lx, lz, lw, ld] = AT.lake;
  ground(blob(lx + 1, lz + 2.4, lw + 1.4, ld + 1.7, 51, 60, 0.05), 0.006, '#ead9b4', true);
  ground(blob(29.5, -12.4, 11.6, 7.6, 52, 60, 0.07), 0.006, '#88ab63');
  ground(blob(18, -28.4, 7.6, 5.6, 53, 60, 0.07), 0.006, '#cdc878');
  ground(blob(-28.6, -23.2, 18.4, 3.9, 54, 70, 0.05), 0.006, '#dcc79a', true);
  ground(blob(24.4, 15.4, 9.6, 4.9, 55, 60, 0.05), 0.006, '#b7d08c');
  ground(blob(AT.hut[0], AT.hut[1] + 0.9, 3.1, 1.9, 56, 40, 0.07), 0.006, '#e3d0a2', true);

  /* ---------------- the avenue: beds of crown flowers, and what the gardener has clipped ---------------- */
  const F = cardField(SL, PLANT, null, { sway: ['kroontje', 'stokroos', 'hooi', 'boter', 'klokje', 'varen', 'riet'] }),
    soil = paper('#b08c62', { map: sandMap, bump: sandBump }),
    bed = (x0, z0, x1, z1, seed) => {
      const pts = [0, 1, 2, 3].map(i => [x0 + ((x1 - x0) * i) / 3 + (i === 1 ? 0.12 : i === 2 ? -0.08 : 0), z0 + ((z1 - z0) * i) / 3]),
        edge = ribbon(pts, 1.25, seed, 0.03);
      later.add(slab(edge, 0.03, 0.02, soil, whiteEdge));
      const long = Math.abs(z1 - z0),
        n = Math.round(long / 0.3);
      for (let i = 0; i <= n; i++)
        for (let k = 0; k < 4; k++) {
          const x = x0 + ((x1 - x0) * i) / n - 0.42 + k * 0.28 + (i % 2) * 0.13 + (R() - 0.5) * 0.08,
            z = z0 + ((z1 - z0) * i) / n + (R() - 0.5) * 0.08;
          // (in bands, like the palace's striped cloth)
          if (inPoly(edge, x, z) && edgeDist(edge, x, z) > 0.1) F.add('kroontje', x, 0.03, z, { v: [0, 1, 2, 1][Math.floor((i / n) * 7.99) % 4], scale: 0.9 + R() * 0.2 });
        }
    };
  bed(-2.5, 9.2, -2.2, 1.6, 61);
  bed(2.6, 4.4, 2.5, 1.5, 62);
  bed(3, 16.2, 3.1, 10.2, 63);
  bed(-2.7, 16.4, -2.4, 14.2, 64);
  const clip = (kind, x, z, h) => L.trees.push({ m: S.cardTree(x, z, 0, 'proef-' + kind, { w: 220, h: 340, draw: CLIPPED[kind] }, h, { r: 0.42 }), x, z });
  clip('eenhoorn', ...AT.green, 2.5);
  clip('kroon', -5.2, 4.6, 2.3);
  clip('theepot', 6.3, 5.4, 2.3);
  clip('eend', 5.9, 12.6, 2.4);
  // (and one that is none of them)
  const man = watcher(S, 'kasteel', ...S.at([-8.3, 5.6]));

  /* ---------------- the king's wood: old limes, close together, ferns at their feet ---------------- */
  const tree = (key, d, x, z, h, r = 0.4) => S.cardTree(x, z, 0, key, d, h, { r });
  for (const [x, z, h] of [[25.4, -18.4, 5], [28.6, -18.9, 5.6], [32, -18.3, 5.2], [35.6, -19, 5.8], [39.2, -18.2, 5.4], [42.6, -16.6, 5], [44, -12.4, 5.3], [43.2, -7.6, 4.8], [44.4, -3, 5.2], [26.8, -21.4, 5.4], [30.4, -21.8, 5.8], [34, -21.6, 5.6], [37.8, -22, 6], [25.6, -24.6, 5.2], [29, -25.2, 5.6], [25.4, -28.4, 5], [28.4, -29.4, 5.4], [25.8, -32.2, 5]])
    tree('proef-linde', linden, x, z, h);
  S.wall(35.4, -25.8, 11.8, 8.4);
  const patch = (kind, cx, cz, rx, rz, n, o = {}) => {
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996 + R() * 0.5,
        r = Math.sqrt((i + 0.5) / n),
        x = cx + Math.cos(a) * r * rx,
        z = cz + Math.sin(a) * r * rz;
      if (inPoly(L.GRASS, x, z) && edgeDist(L.GRASS, x, z) > 0.5 && !(o.dry && inPoly(L.LAKE, x, z))) F.add(kind, x, 0.012, z, { scale: 0.85 + R() * 0.35, ...(o.v !== undefined ? { v: o.v } : {}) });
    }
  };
  patch('varen', 30.4, -17, 4.6, 0.7, 17);
  patch('varen', 38.4, -15.8, 2.6, 0.9, 10);
  patch('varen', 41.4, -9.6, 1, 2.4, 9);
  patch('zwam', 33.6, -9.2, 1.4, 0.8, 6);
  patch('zwam', 23.4, -15.6, 0.9, 0.6, 4);

  /* ---------------- the hay meadow, with the mattresses in it: stubble, and buttercups along its edge ---------------- */
  patch('hooi', 12.9, -31.4, 1.7, 1.5, 24);
  patch('hooi', 18.6, -33.4, 3.4, 0.8, 26);
  patch('boter', 10.7, -27.2, 0.8, 2, 16);
  patch('boter', 22.8, -32.6, 1.3, 0.9, 14);

  /* ---------------- the lake: reeds in clumps, sand to stand on ---------------- */
  for (const [x, z, rx, rz, n] of [[-37.4, -9.4, 1.6, 1, 11], [-31, -11.9, 1.5, 0.5, 9], [-24.6, -12, 2.2, 0.5, 12], [-18.8, -9.2, 1, 0.6, 7], [-39, 0.4, 0.6, 1.6, 9]]) patch('riet', x, z, rx, rz, n);

  /* ---------------- the washing's green: hedges round it, hollyhocks behind ---------------- */
  const hedge = (x, z, h = 0.82) => {
      const m = standCard(hedgeD, h);
      m.position.set(x, 0, z);
      later.add(m);
    },
    ball = (x, z, h = 1) => {
      const m = standCard(ballD, h);
      m.position.set(x, 0, z);
      later.add(m);
    };
  for (const x of [18.4, 21.3, 24.2, 27.1, 30]) hedge(x, 10.4);
  ball(16.7, 10.46, 1.05);
  ball(31.9, 10.46, 1.05);
  for (let i = 0; i < 6; i++) ball(33.6 + Math.sin(i * 1.7) * 0.18, 11.7 + i * 1.75, 0.92 + (i % 2) * 0.12);
  for (let i = 0; i < 5; i++) patch('stokroos', 18.2 + i * 2.95, 9.5, 1.15, 0.45, 8, { v: [0, 2, 1, 2, 0][i] });
  S.wall(24.2, 9.6, 7.7, 0.95);
  patch('klokje', 17, 19.2, 1.5, 0.9, 15);
  patch('klokje', 30.6, 18.8, 1.7, 0.9, 16);
  F.build();

  /* ---------------- the high grass, and the quails in it ---------------- */
  // (a way in from the path's end, and a trodden ring in its middle to sit in)
  const WAY = Array.from({ length: 9 }, (_, i) => [-11 - i * 0.9, 15.2 + i * 0.28]),
    high = (x, z) => {
      const e = 1 - Math.hypot((x - gx) / 12.4, (z - gz) / 7.2) + 0.035 * Math.sin(x * 1.3) + 0.03 * Math.sin(z * 1.9 + x * 0.6);
      if (e <= 0 || !inPoly(L.GRASS, x, z) || edgeDist(L.GRASS, x, z) < 0.8) return 0;
      const m = Math.hypot((x - gx) / 2.3, (z - gz) / 1.3),
        way = Math.min(...WAY.map(([a, b]) => Math.hypot(x - a, z - b)));
      if (m < 1 || way < 1.15) return 0;
      return Math.min(1, 0.4 + e * 3.4) * Math.min(1, 0.45 + (m - 1) * 0.9) * Math.min(1, 0.4 + (way - 1.15));
    },
    quails = [0, 1, 2, 3].map(i => {
      const f = K.folk('graskwartel' + i, { ...TRY.quail, size: 0.6 });
      Object.assign(f, { spot: i, down: 1, wait: i * 0.7, found: false, run: 0 });
      return f;
    }),
    SPOTS = [[-33.6, 16], [-30, 21.6], [-23.8, 22.8], [-19.4, 20.4], [-20.6, 14.4], [-27.4, 13.6], [-34.2, 20], [-24, 15.4]],
    grass = tallGrass(SL, {
      box: [gx - 13, gz - 8, gx + 13, gz + 8],
      high,
      hues: ['#7ba35c', '#9bbf76', '#93b765', '#c6d994'],
      daisies: ['#fcf8f1', '#e6b748'],
      walkers: () => quails.map(q => (q.run > 0 || q.found ? [q.x, q.z, 0.4] : q.down < 0.9 ? [q.x + Math.sin(K.time() * 17) * 0.24, q.z + 0.1, 0.4] : [1e6, 1e6, 0]))
    });
  const line2 = [];
  let glad = 0,
    pops = 0;
  const pop = q => {
    q.found = true;
    q.run = 0;
    q.hopV = 3.1;
    pops++;
    sfx.cluck();
    S.confetti(q.x, 0.7, q.z, ['#8f78c8', '#b8a6e0', '#f3efe4'], 4, undefined, 0.8);
    line2.push(q);
    if (line2.length === quails.length) glad = 2.6;
  };
  quails.forEach((q, i) => {
    K.put(q, ...SPOTS[i * 2]);
    q.spot = i * 2;
    q.floatY = -0.24;
    q.onTap = () => {
      if (!q.found) return S.walkThen(q.x + 0.7, q.z + 0.3, () => q.found || pop(q));
      q.hopV = 2.8;
      sfx.cluck();
    };
  });
  const away = q => {
    // (to a spot nobody has, not the nearest one)
    const free = SPOTS.map((p, i) => i).filter(i => !quails.some(o => o.spot === i) && Math.hypot(SPOTS[i][0] - girl.x, SPOTS[i][1] - girl.z) > 4);
    q.spot = free.length ? free[Math.floor(Math.random() * free.length)] : q.spot;
    q.found = false;
    q.run = 1;
  };

  return {
    info: () => ({ pops, row: line2.length, man: man.state().at }),
    step(dt) {
      L.F.step({ dt });
      man.step({ dt, away: false });
      if (!later.visible) {
        for (const q of quails) q.g.visible = false;
        return;
      }
      F.step({ dt });
      grass.step({ dt });
      const here = girl.x > gx - 15 && girl.x < gx + 14.5 && girl.z > gz - 9.5,
        on = !S.playing() && I.stage !== 'feest';
      if (glad > 0 && (glad -= dt) <= 0) {
        // all four in the row: a flutter, and off they go again, each to a new place
        for (const q of line2) {
          q.hopV = 3.4;
          away(q);
        }
        sfx.cluck();
        line2.length = 0;
      }
      if (!here && line2.length) {
        for (const q of line2) away(q);
        line2.length = 0;
        glad = 0;
      }
      quails.forEach((q, i) => {
        q.g.visible = Math.hypot(q.x - girl.x, q.z - girl.z) < 34;
        if (q.found) {
          // behind her in a row, as ducklings do
          q.down = Math.max(0, q.down - dt * 6);
          const n = line2.indexOf(q),
            to = n ? line2[n - 1] : S.riding() ? girl : S.uni,
            d = Math.hypot(to.x - q.x, to.z - q.z);
          if (d > (n ? 0.62 : 1)) K.go(q, to.x + ((q.x - to.x) / d) * 0.55, to.z + ((q.z - to.z) / d) * 0.55, dt, d > 2 ? 5.4 : 3.3);
          else K.walks(q, false);
          if (glad > 0 && Math.random() < dt * 3) q.hopV = 2.4;
        } else if (q.run) {
          q.down = Math.max(0, q.down - dt * 6);
          if (K.go(q, ...SPOTS[q.spot], dt, 4.2)) q.run = 0;
        } else {
          q.down = Math.min(1, q.down + dt * 3);
          // (now and then a head comes up and looks)
          q.wait -= dt;
          if (q.wait < 0) q.wait = 3 + i * 0.6 + Math.random() * 2;
          if (q.wait < 0.7) q.down = Math.min(q.down, 0.45);
          if (on && here && Math.hypot(q.x - girl.x, q.z - girl.z) < 1.15) pop(q);
        }
        q.floatY = q.down > 0.02 ? -0.24 * q.down : undefined;
      });
    }
  };
}
