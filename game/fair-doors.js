// The doors of the fair (docs/islands/regenboog.md, "The story here"): the wall from shore to shore, the enormous old fairground doors
// between round bushes, the bell on its post, the eyes in the hatch, the tiny door right under them. She gets her head through the
// tiny door, and there she is stuck. The parrot gives her a peck, something in the doors goes clonk, and they slide apart
// with her still in one of them. The camera rides through with her, and doors, bushes and wood sink into the ground as she walks away from them, so that nothing
// ever stands before the lens. The stops in the wall are in set-regenboog.js; here is only what is drawn.
//   fair.parts.bell = { ring(), enter() }   for the parrot (fair-jungle.js), who sits on the bell and later beside the little door
import { THREE, card, slab, paper, whiteEdge, lazyTex, paperBump, PAPER } from './kit.js';
import { piece, ink, line, E, S as SM, C, P } from './cut.js';
import { LINES, SPOTS } from './fair.js';
import { picture } from './fair-jungle.js';
import { stuckIn } from './fair-jungle-cast.js';
import { cutout } from './cut.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  ease = t => ((t = clamp(t, 0, 1)), t * t * (3 - 2 * t));

/* ---------------- flat drawings ---------------- */
// the wall's stones, a sheet that goes on for ever: 2.4 steps wide, 1.2 high
const stones = lazyTex(() => {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#93846f';
  g.fillRect(0, 0, 512, 256);
  const cols = ['#b7a893', '#c0b29d', '#ad9e8a', '#bbad98', '#b2a38f'];
  for (let y = 0; y < 3; y++)
    for (let i = -1; i < 5; i++) {
      const x = i * 128 + (y % 2) * 64,
        h = 256 / 3;
      g.fillStyle = cols[(((i + 4) % 4) * 2 + y * 3) % 5];
      g.beginPath();
      g.roundRect(x + 4, y * h + 4, 120, h - 8, 12);
      g.fill();
      g.fillStyle = 'rgba(255,250,235,.22)';
      g.fillRect(x + 14, y * h + 7, 100, 4);
    }
  return c;
});
stones.wrapS = stones.wrapT = THREE.RepeatWrapping;
stones.colorSpace = THREE.SRGBColorSpace;
stones.anisotropy = 4;
const stoneMat = new THREE.MeshStandardMaterial({
  map: stones,
  roughness: 0.95,
  bumpMap: paperBump,
  bumpScale: 0.8
});
const bellPic = {
  w: 150,
  h: 160,
  draw(g) {
    piece(g, '#b98a2e', E(75, 140, 15, 14));
    piece(g, '#c9952f', C(75, 8, 75, 24, 9));
    piece(
      g,
      '#e8b63f',
      SM([
        [75, 14],
        [106, 22],
        [116, 60],
        [120, 98],
        [142, 122],
        [136, 134],
        [75, 138],
        [14, 134],
        [8, 122],
        [30, 98],
        [34, 60],
        [44, 22]
      ])
    );
    ink(g, '#f6d57e', E(52, 66, 8, 32, 0.12));
    line(g, '#b98a2e', 5, [
      [22, 116],
      [128, 116]
    ]);
  }
};
// a post with an arm to the right, and its foot
const postPic = {
  w: 130,
  h: 270,
  draw(g) {
    piece(
      g,
      '#7d5f48',
      P([
        [18, 262],
        [22, 14],
        [44, 14],
        [48, 262]
      ])
    );
    piece(g, '#8d6d53', C(14, 26, 116, 26, 9));
    piece(g, '#7d5f48', C(38, 74, 82, 30, 5));
  }
};
const ropePic = {
  w: 60,
  h: 200,
  draw(g) {
    piece(g, '#e0457b', C(30, 6, 30, 140, 6));
    for (let y = 18; y < 136; y += 16)
      line(g, '#f59ab8', 4, [
        [26, y + 6],
        [34, y]
      ]);
    piece(
      g,
      '#e0457b',
      SM([
        [30, 134],
        [48, 144],
        [52, 194],
        [30, 188],
        [8, 194],
        [12, 144]
      ])
    );
    piece(g, '#f2c65c', E(30, 142, 15, 11));
  }
};
const vinePic = {
  w: 420,
  h: 120,
  draw(g) {
    let a = [8, 14];
    for (let i = 1; i <= 14; i++) {
      const b = [8 + i * 29, 14 + Math.sin((i / 14) * Math.PI) * 62];
      piece(g, '#5a8f5f', C(...a, ...b, 3.5), 0.4);
      piece(g, i % 2 ? '#6fa76b' : '#5a9764', E(b[0] - 12, b[1] + (i % 2 ? 12 : -7), 15, 8, i % 2 ? 0.8 : -0.5), 0.5);
      a = b;
    }
  }
};

// one of the great doors, the seam on its right: carousel paint from long ago, half a sun, bulbs of which a few are out
const leafPic = {
  w: 300,
  h: 420,
  draw(g) {
    const box = (x, y, w, h, r, c) => {
        g.fillStyle = c;
        g.beginPath();
        g.roundRect(x, y, w, h, r);
        g.fill();
      },
      path = (d, c, wide) => {
        const q = new Path2D(d);
        g.lineCap = g.lineJoin = 'round';
        if (wide) {
          g.strokeStyle = c;
          g.lineWidth = wide;
          g.stroke(q);
        } else {
          g.fillStyle = c;
          g.fill(q);
        }
      },
      dot = (x, y, r, c) => {
        g.fillStyle = c;
        g.beginPath();
        g.arc(x, y, r, 0, 7);
        g.fill();
      };
    // (a high shoulder that rises to the seam)
    const top = o => `M${o} 420 V${92 + o} Q${20 + o} ${44 + o} ${96} ${38 + o} Q${200} ${30 + o} ${250} ${2 + o} H300 V420 Z`;
    path(top(0), '#6b3f3a');
    path(top(8), '#b95f45');
    path(top(16), '#e2a552');
    path(top(28), '#efc27a');
    // the big arched panel, and its planks
    path('M40 420 V232 Q40 132 160 126 H300 V420 Z', '#8f4a3c');
    path('M50 420 V234 Q50 142 162 136 H300 V420 Z', '#d3793f');
    path('M62 420 V238 Q62 154 164 148 H300 V420 Z', '#e08f4a');
    for (let i = 0; i < 5; i++) {
      path(`M${98 + i * 40} 420 V${[196, 172, 160, 158, 158][i]}`, '#c87238', 3);
      dot(118 + i * 40, 386, 3.4, '#a9582f');
    }
    path('M76 420 V244 Q76 168 168 162 H300', '#f6e0a8', 5);
    // half a sun at the seam
    for (let i = 0; i < 6; i++) {
      const a = Math.PI / 2 + (i + 0.5) * (Math.PI / 6),
        at = (r, b) => `${300 + Math.cos(b) * r} ${262 - Math.sin(b) * r}`;
      path(`M${at(48, a - 0.2)} L${at(i % 2 ? 84 : 98, a)} L${at(48, a + 0.2)} Z`, i % 2 ? '#f6e0a8' : '#f4c65a');
    }
    dot(300, 262, 52, '#8f4a3c');
    dot(300, 262, 47, '#f4c65a');
    dot(300, 262, 38, '#f9dc8c');
    // (it is asleep, too)
    path('M270 258 Q278 267 287 259', '#8f4a3c', 4);
    path('M289 281 Q294 285 300 285', '#8f4a3c', 4);
    dot(268, 274, 6, '#eea56a');
    // bulbs along the top and the arch
    const bulb = (x, y, on) => {
      dot(x, y + 2, 8, '#6b3f3a');
      dot(x, y, 7, on ? '#fff0b8' : '#a98f78');
      if (on) dot(x - 2, y - 2, 2.4, '#ffffff');
    };
    [
      [36, 98],
      [66, 72],
      [102, 64],
      [142, 62],
      [182, 57],
      [220, 47],
      [256, 32]
    ].forEach(([x, y], i) => bulb(x, y, i !== 1 && i !== 4));
    // where the paint has come off
    path('M92 330 q16 -8 26 2 q8 12 -6 18 q-18 4 -20 -20', '#efc9a0');
    path('M26 200 q8 -4 10 8 q-2 16 -10 10 z', '#f6e6c4');
    path('M206 104 q14 -7 26 0 q-4 10 -16 9 q-12 0 -10 -9', '#f6e6c4');
    box(292, 4, 8, 416, 0, '#6b3f3a');
  }
};
// what stands round them: round clumps, light on their west side
const clump = (c, bloom) => ({
  w: 300,
  h: 170,
  draw(g) {
    const at = [
      [44, 118, 40],
      [98, 86, 50],
      [160, 70, 58],
      [220, 92, 48],
      [262, 122, 36]
    ];
    piece(g, c[0], E(150, 138, 142, 30));
    for (const [x, y, r] of at) piece(g, c[0], E(x, y + 8, r, r));
    for (const [x, y, r] of at) {
      ink(g, c[1], E(x - 2, y, r * 0.93, r * 0.93));
      ink(g, c[2], E(x - r * 0.2, y - r * 0.26, r * 0.62, r * 0.58));
      ink(g, c[3], E(x - r * 0.34, y - r * 0.46, r * 0.26, r * 0.2));
    }
    for (let i = 0; i < 22; i++) {
      const x = 26 + i * 11.8,
        y = 116 + 26 * Math.sin(i * 2.7);
      line(g, c[i % 3 ? 2 : 0], 4, [
        [x, y],
        [x + 7, y - 7]
      ]);
      if (bloom && i % 4 === 1) {
        for (let k = 0; k < 5; k++) ink(g, bloom, E(x + Math.cos(k * 1.257) * 6, y + Math.sin(k * 1.257) * 6, 5, 5));
        ink(g, '#f2d58a', E(x, y, 3.6, 3.6));
      }
    }
  }
});
const crown = c => ({
  w: 260,
  h: 400,
  draw(g) {
    piece(
      g,
      '#7d5f48',
      SM([
        [96, 398],
        [112, 350],
        [114, 170],
        [146, 170],
        [148, 350],
        [166, 398]
      ])
    );
    const at = [
      [60, 156, 48],
      [200, 160, 48],
      [84, 92, 56],
      [180, 96, 56],
      [130, 66, 58],
      [130, 146, 62]
    ];
    for (const [x, y, r] of at) piece(g, c[0], E(x, y + 8, r, r));
    for (const [x, y, r] of at) {
      ink(g, c[1], E(x - 2, y, r * 0.92, r * 0.92));
      ink(g, c[2], E(x - r * 0.2, y - r * 0.26, r * 0.6, r * 0.55));
    }
    for (let i = 0; i < 20; i++) {
      const x = 130 + Math.sin(7 * i) * Math.sqrt(i) * 20,
        y = 112 + Math.cos(7 * i) * Math.sqrt(i) * 18;
      line(g, c[i % 2 ? 3 : 0], 5, [
        [x, y],
        [x + 8, y - 8]
      ]);
    }
  }
});

/** the jungle's own shot once more, as far as the theatre's (fair-theatre.js), for when that is there */
const withoutStage = (when, shots) =>
  shots.flatMap(s => (s.name === 'jungle' ? [s, { ...s, name: 'jungle-open', zone: [-32, 27, 4.6, 45], when }] : [s]));

export function doors(S, fair) {
  const { girl, sfx, root } = S,
    { wall: W, doors: D, tiny: T } = LINES,
    d0 = D.x - D.wide / 2,
    d1 = D.x + D.wide / 2;
  const group = (x, y, z, into = root) => {
    const g = new THREE.Group();
    g.userData.live = true;
    g.position.set(x, y, z);
    into.add(g);
    return g;
  };
  const box = (x0, x1, y0, y1) => [
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1]
  ];
  const plain = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });

  /* ---------------- the wall: it sinks into the ground as she walks away from it to the north (our camera looks north) ---------------- */
  const wall = group(0, 0, 0);
  // (the stops in it are the set's own, and doors that open are no longer where they were built)
  wall.userData.walkIn = true;
  const top = paper('#cdbfa9'),
    edge = paper('#a99a86');
  const stone = (x0, x1, z1, high) => {
    const w = x1 - x0,
      g = new THREE.PlaneGeometry(w, high),
      uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * w + x0) / 2.4, (uv.getY(i) * high) / 1.2);
    const m = new THREE.Mesh(g, stoneMat);
    m.position.set((x0 + x1) / 2, high / 2, z1 + 0.012);
    m.receiveShadow = true;
    wall.add(m);
  };
  const block = (x0, x1, z0, z1, high) => {
    wall.add(slab([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], high, high, top, edge)); // prettier-ignore
    stone(x0, x1, z1, high);
    wall.add(slab([[x0 - 0.06, z0 - 0.06], [x1 + 0.06, z0 - 0.06], [x1 + 0.06, z1 + 0.09], [x0 - 0.06, z1 + 0.09]], high + 0.14, 0.16, top, whiteEdge)); // prettier-ignore
  };
  block(W.x0, d0, W.z - W.half, W.z + W.half, W.high);
  block(d1, W.x1, W.z - W.half, W.z + W.half, W.high);
  for (const [x, y, h, turn] of [
    [d0 - 2.6, 2.3, 0.95],
    [d1 + 2.7, 2.35, 0.9, 1],
    [d1 + 6, 2.3, 1]
  ]) {
    const m = picture('fair-rank', vinePic, h, 3, 1.4);
    m.position.set(x, y, W.z + W.half + 0.08);
    if (turn) m.rotation.y = Math.PI;
    wall.add(m);
  }

  /* ---------------- the big doors, that slide apart before the wall; the tiny one in the right leaf ---------------- */
  const DZ = W.z + 0.66,
    SLIDE = 4.6,
    wood = paper('#d3793f'),
    rim = paper('#6b3f3a'),
    dark = paper('#6b3f3a');
  const left = group(D.x, 0, DZ, wall),
    right = group(D.x, 0, DZ, wall);
  for (const [leaf, s] of [
    [left, -1],
    [right, 1]
  ]) {
    const m = picture('fair-deur', leafPic, D.high, 3, 2);
    m.position.x = s * ((D.high * leafPic.w) / leafPic.h / 2 - 0.02);
    if (s > 0) m.rotation.y = Math.PI;
    leaf.add(m);
    // (what has grown over them goes along)
    const v = picture('fair-rank', vinePic, 0.95, 3, 1.4);
    v.position.set(s * 2.35, D.high - 1.75, 0.06);
    v.rotation.z = s * 0.12;
    leaf.add(v);
  }
  // where the tiny door is, from the seam
  const tx = T.x - D.x,
    tr = T.wide / 2 - 0.08,
    tx1 = tx + tr;
  const flat = (into, pts, z, thick, face, edge2) => {
    const m = card(pts, thick, face, edge2);
    m.position.z = z;
    into.add(m);
    return m;
  };
  // a round-topped frame, the door in it as brown as the rest until it opens, and the light behind it
  const arch = (r, h, x = tx) =>
    [[x + r, 0], ...Array.from({ length: 13 }, (_, i) => [x + Math.cos((i / 12) * Math.PI) * r, h - 0.3 + Math.sin((i / 12) * Math.PI) * 0.3]), [x - r, 0]]; // prettier-ignore
  flat(right, arch(tr + 0.12, T.high + 0.12), 0.05, 0.05, rim, whiteEdge);
  const glow = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(arch(tr, T.high).map(q => new THREE.Vector2(...q)))), plain('#fff0b8'));
  glow.position.set(0, 0, 0.085);
  right.add(glow);
  const tiny = group(tx1, 0, 0.13, right);
  flat(tiny, arch(tr - 0.01, T.high - 0.01, -tr), 0, 0.05, wood, whiteEdge);
  flat(tiny, arch(tr - 0.12, T.high - 0.13, -tr), 0.03, 0.02, paper('#e08f4a'), wood);

  /* round them: bushes shoulder to shoulder that come forward to both sides, and a tree behind them */
  const wings = group(D.x, 0, DZ);
  const G1 = ['#2f5f4a', '#47835a', '#6ea56c', '#a3c98a'],
    G2 = ['#7c4a58', '#b3707c', '#d79a9a', '#efc9b8'],
    TREE = crown(['#33604a', '#437a55', '#5f9566', '#86b57c']),
    GREEN = clump(G1, '#f0d9c8');
  for (const s of [-1, 1]) {
    const put = (key, L, x, z, high, flip) => {
      const m = picture(key, L, high, 5, 1.5);
      m.position.set(s * x, 0, z);
      if (flip) m.rotation.y = Math.PI;
      wings.add(m);
    };
    put('fair-poortboom', TREE, 6.1, 0.2, 6.6, s < 0);
    put('fair-poortboom', TREE, 8.6, 0.05, 5.7, s > 0);
    put('fair-poortstruik', GREEN, 4.9, 0.5, 1.9, s < 0);
    put('fair-poortbloei', clump(G2, '#f6e3b4'), 6.5, 1.15, 1.8, s > 0);
    put('fair-poortstruik', GREEN, 8.1, 1.8, 1.7, s > 0);
    put('fair-poortstruik', GREEN, 4.5, 1.05, 0.8, s > 0);
  }
  // its light on the ground before it, and round it
  const soft = lazyTex(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d'),
      q = g.createRadialGradient(64, 64, 4, 64, 64, 64);
    q.addColorStop(0, 'rgba(255,255,255,1)');
    q.addColorStop(0.4, 'rgba(255,255,255,.45)');
    q.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = q;
    g.fillRect(0, 0, 128, 128);
    return c;
  });
  const shine = o =>
    plain('#ffd98a', { transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, ...o });
  const beam = new THREE.Mesh(new THREE.BufferGeometry(), shine({ side: THREE.DoubleSide, vertexColors: true }));
  {
    const z0 = DZ + 0.1,
      z1 = 29.9,
      pos = [T.x - tr, 0.05, z0, T.x + tr, 0.05, z0, T.x + 1.5, 0.05, z1, T.x - 1.5, 0.05, z1];
    beam.geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    beam.geometry.setAttribute('color', new THREE.Float32BufferAttribute([1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0], 3));
    beam.geometry.setIndex([0, 2, 1, 0, 3, 2]);
  }
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3), shine({ map: soft }));
  halo.position.set(tx, 0.5, 0.36);
  // the light that breaks through the seam as they open
  const seam = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), shine({ map: soft }));
  seam.position.set(D.x, 2.1, DZ + 0.2);
  seam.userData.live = seam.userData.walkIn = true;
  wall.add(seam);
  for (const m of [beam, halo]) m.userData.live = m.userData.walkIn = true;
  wall.add(beam);
  right.add(halo);

  /* ---------------- right above it in the same leaf: a hatch, and behind it two eyes ---------------- */
  const HX = tx + 0.12,
    HY = 1.72,
    HW = 0.68,
    HH = 0.72;
  flat(right, box(HX - HW - 0.09, HX + HW + 0.09, HY - 0.09, HY + HH + 0.09), 0.05, 0.05, dark, whiteEdge);
  const inside = new THREE.Mesh(new THREE.PlaneGeometry(HW * 2, HH), plain('#1d1724'));
  inside.position.set(HX, HY + HH / 2, 0.085);
  right.add(inside);
  const eyes = group(HX, HY + HH / 2 - 0.02, 0.095, right),
    pupils = [],
    disc = (r, c, z) => {
      const m = new THREE.Mesh(new THREE.CircleGeometry(r, 26), plain(c));
      m.position.z = z;
      return m;
    };
  for (const s of [-1, 1]) {
    const e = group(s * 0.3, 0, 0, eyes),
      p = group(0, 0, 0.004, e),
      ball = disc(0.25, '#fff8e8', 0),
      glint = disc(0.035, '#ffffff', 0.006);
    ball.scale.y = 1.16;
    glint.position.set(0.035, 0.05, 0.006);
    p.add(disc(0.13, '#2c2433', 0), glint);
    e.add(ball);
    pupils.push(p);
  }
  const hatch = group(HX, HY, 0.14, right);
  hatch.add(
    card(box(-HW, HW, 0, HH), 0.05, paper('#e08f4a'), whiteEdge),
    card(box(-0.16, 0.16, 0.1, 0.19), 0.1, paper('#f4c65a'), whiteEdge)
  );
  S.glue(left);
  S.glue(right);
  S.glue(wall);
  S.glue(wings);

  /* ---------------- the bell on its post ---------------- */
  const [bx, bz] = SPOTS.bell,
    HANG = 2.42;
  const post = group(bx, 0, bz),
    postCard = picture('fair-paal', postPic, 2.7, 4, 1.4);
  postCard.position.x = 0.24;
  post.add(postCard);
  const bell = group(bx + 0.32, HANG, bz + 0.05),
    bellCard = picture('fair-bel', bellPic, 0.92, 4, 1.6);
  bellCard.position.y = -0.92;
  bell.add(bellCard);
  const rope = group(bx + 0.32, HANG - 0.8, bz + 0.09),
    ropeCard = picture('fair-touw', ropePic, 1.0, 4, 1.6);
  ropeCard.position.y = -1.0;
  rope.add(ropeCard);
  bell.userData.walkIn = rope.userData.walkIn = true;

  let film = -1,
    swing = 0,
    pull = 0,
    still = 3,
    tinyOpen = 0,
    wide = null,
    down = 0,
    low = 0,
    air = 0,
    gloom = 0;

  /* she pulls the rope. The bell; high up a hatch opens: two eyes, left, right, down, and there she is. Shut. And right at the
     bottom a door she had not seen, with light behind it */
  const T0 = {
    // (the bell rings out before the hatch moves; shut again, a moment nothing at all)
    up: 1.2,
    open: 3.0,
    left: 4.2,
    right: 5.4,
    down: 6.6,
    wide: 7.5,
    blink: 8.4,
    shut: 10.0,
    low: 11.0,
    tiny: 12.6,
    fly: 14.0,
    end: 15.2
  };
  // one still picture for all of it: her at the rope, the hatch and right under it the little door. (In the world's measure)
  const at2 = (x, z) => ({ ax: S.at([x, 0])[0], az: S.at([0, z])[1], fx: 0, fz: 0, fy: 0, dof: 0.35, range: 5 }),
    ASK = { ...at2(-3.5, 29.4), span: 9.6, tall: 7.4, rise: 0.17, riseTall: 0.22, ly: 1.5 };
  const toy = {
    cinema: true,
    shot: undefined,
    rate: 2,
    step(dt) {
      const was = film,
        at = s => was < s && film >= s;
      film += dt;
      if (was <= 0) {
        girl.face = -1;
        girl.view = 'side';
      }
      girl.poseName = film < 1.3 ? 'up' : null;
      if (at(0.35)) {
        swing = 1;
        sfx.bell();
        sfx.boom && sfx.boom();
      }
      if (at(0.95)) sfx.bell();
      pull = ease(film / 0.35) * (1 - ease((film - 0.9) / 0.5));
      toy.shot = ASK;
      if (at(T0.up + 0.3)) {
        girl.view = 'back';
        girl.setFrame(0, 'back');
      }
      if (at(T0.open)) sfx.door(true);
      if (at(T0.wide)) sfx.peep();
      if (at(T0.shut)) sfx.thud();
      if (at(T0.tiny)) {
        fair.unlock('tiny');
        sfx.door(true);
        sfx.chime();
      }
      // (first the light, then him)
      if (at(T0.fly)) fair.parts.parrot?.to(4);
      if (film >= T0.end) {
        film = -1;
        S.stopPlay();
      }
    }
  };
  // (sunk out of the picture their tap spots are still there, under the ground before the lens: a tap there is for the ground)
  const ring = () => {
    if (down > 0.5) return 'on';
    if (S.playing()) return;
    const [wx, wz] = S.at([bx + 0.95, bz + 0.45]);
    S.walkThen(
      wx,
      wz,
      () => {
        if (fair.gate('tiny')) {
          swing = 1;
          sfx.bell();
          return;
        }
        film = 0;
        S.play(toy);
      },
      0.6
    );
  };
  for (const g of [post, bell, rope]) S.tap(g, ring);
  S.tap(rope, ring, 'kermisbel');

  /* into the little door: she bends down, her head goes in, and there she is stuck. She pulls and kicks, has a rest, kicks again; the
     parrot hops up to her and gives her one good peck. Clonk, says something in the great doors: light in the seam, and they slide apart, and
     she goes along in hers, until she drops out. She sits there and looks, gets up, and walks in; the camera goes ahead of her through the gate */
  let through = -1;
  const T1 = {
    bend: 0.6,
    head: 1.0,
    shove: 1.6,
    kick: 2.4,
    rest: 3.3,
    again: 4.5,
    peck: 5.9,
    clonk: 6.8,
    open: 7.8,
    plop: 8.95,
    up: 11.6,
    walk: 12.6,
    end: 16.2
  };
  const behind = new THREE.Mesh(
      new THREE.PlaneGeometry(1.62, 0.97),
      new THREE.MeshStandardMaterial({
        alphaTest: 0.5,
        side: THREE.DoubleSide,
        roughness: 0.92,
        bumpMap: paperBump,
        bumpScale: 0.6
      })
    ),
    stuckAt = group(T.x, 0, DZ + 0.4);
  behind.position.y = 0.485;
  behind.castShadow = true;
  stuckAt.add(behind);
  stuckAt.visible = false;
  stuckAt.userData.walkIn = behind.userData.walkIn = true;
  let looks = [],
    fromX = 0;
  // (drawn as she sets off, in what she is wearing now)
  const drawStuck = () => {
    for (const q of looks) q.dispose();
    const D2 = stuckIn(girl.kid, girl.wear);
    looks = [0, 1, 2, 3].map(f => {
      const q = new THREE.CanvasTexture(cutout(D2.w, D2.h, g => D2.draw(g, f), PAPER, 2, 3));
      q.colorSpace = THREE.SRGBColorSpace;
      return q;
    });
    behind.material.map = looks[0];
    behind.material.needsUpdate = true;
  };
  const freed = () => {
    through = -1;
    girl.sink = girl.lean = 0;
    girl.walking = false;
    girl.g.visible = true;
    girl.poseName = null;
    stuckAt.visible = false;
    fair.parts.parrot?.mood(0);
  };
  // (close by while she is stuck; from there back and ahead at once, through the gate)
  const FROM = { ...at2(T.x - 0.5, 28.7), span: 7.4, tall: 5.6, rise: 0.16, riseTall: 0.22, ly: 1.05 },
    TO = { ...at2(D.x, 24.6), span: 14.4, tall: 9.6, rise: 0.21, riseTall: 0.3, ly: 1.9 },
    // what the doors sing as they open
    SONG = [
      [-1.0, 392],
      [-0.6, 523],
      [0, 659],
      [0.7, 784],
      [0.95, 880],
      [1.2, 1047],
      [2.1, 1319],
      [2.75, 1047],
      [3.45, 1568]
    ],
    slid = t => ease((t - T1.open) / 3.2);
  const squeeze = {
    cinema: true,
    shot: { ...FROM },
    rate: 2.4,
    step(dt) {
      const was = through,
        at = s => was < s && through >= s,
        [x, z] = S.at([T.x, 0]),
        bird = fair.parts.parrot;
      through += dt;
      const t = through,
        go2 = ease((t - T1.open - 0.5) / 5);
      for (const k of ['ax', 'span', 'tall', 'rise', 'riseTall', 'ly']) squeeze.shot[k] = FROM[k] + (TO[k] - FROM[k]) * go2;
      // (and in through the gate only as she gets up, or she would sit under the picture)
      squeeze.shot.az = FROM.az + (TO.az - FROM.az) * ease((t - T1.up) / 4.4);
      girl.walking = t < T1.bend;
      if (t < T1.plop) {
        girl.x += (x - girl.x) * Math.min(1, dt * 8);
        girl.z = z + 28.35 - 0.35 * ease(t / T1.bend);
        girl.view = 'back';
        girl.sink = 0.38 * ease((t - T1.bend) / 0.3);
      }
      if (at(T1.head)) {
        girl.g.visible = false;
        stuckAt.visible = true;
        sfx.thud();
      }
      if (at(T1.shove)) sfx.thud();
      if (at(T1.kick)) sfx.squeeze();
      if (at(T1.rest)) bird?.mood(1);
      if (at(T1.again)) sfx.squeeze();
      if (at(T1.peck - 0.5)) {
        bird?.mood(2);
        sfx.giggle();
      }
      if (at(T1.peck)) {
        bird?.mood(0);
        bird?.push();
      }
      if (at(T1.clonk)) {
        sfx.thud();
        sfx.boom && sfx.boom();
      }
      // (that he had not meant: off he goes, to the bell)
      if (at(T1.clonk + 0.45)) bird?.to(3);
      if (at(T1.open)) sfx.whoosh();
      for (const [when, n] of SONG) if (at(T1.open + when)) sfx.note(n);
      if (stuckAt.visible) {
        const kicks = (t > T1.kick && t < T1.rest) || (t > T1.again && t < T1.peck - 0.2) || t > T1.open + 0.25,
          tick = Math.floor(t / 0.11),
          f = kicks ? 1 + (tick % 2) : 0;
        if (behind.material.map !== looks[f]) behind.material.map = looks[f];
        // (two shoves in, then not an inch further; and then the door takes her along)
        stuckAt.position.x = T.x + SLIDE * slid(t);
        stuckAt.position.z = DZ + 0.42 - 0.1 * ease((t - T1.head) / 0.2) - 0.1 * ease((t - T1.shove) / 0.2);
        stuckAt.rotation.z = kicks ? (tick % 2 ? 0.09 : -0.09) : 0;
        stuckAt.scale.setScalar(1.36);
      }
      if (at(T1.plop)) {
        sfx.pop();
        sfx.boing();
        stuckAt.visible = false;
        girl.g.visible = true;
        girl.sink = 0;
        girl.x = x + SLIDE * slid(t);
        girl.view = 'side';
        // (on her seat on the ground, and she looks at what the doors do)
        girl.face = -1;
        girl.poseName = 'sit';
        girl.setFrame(0, 'side');
        fromX = girl.x;
      }
      if (t >= T1.plop) girl.z = z + 28.0 + 0.55 * ease((t - T1.plop) / 0.35);
      if (at(T1.up)) {
        girl.poseName = null;
        girl.hopV = 1.8;
      }
      if (t > T1.walk) {
        const k = ease((t - T1.walk) / (T1.end - T1.walk - 0.2)),
          [mx, mz] = S.at([D.x + 0.3, 25.1]);
        girl.walking = k < 1;
        girl.view = k > 0.12 ? 'back' : 'side';
        girl.x = fromX + (mx - fromX) * Math.min(1, k * 1.5);
        girl.z = z + 28.55 + (mz - z - 28.55) * k;
      }
      if (t > T1.end) {
        fair.unlock('doors');
        wide = 1;
        freed();
        S.stopPlay();
      }
    }
  };
  const go = () => {
    drawStuck();
    through = 0;
    S.play(squeeze);
  };
  const enter = () => {
    if (down > 0.5) return 'on';
    if (S.playing()) return;
    // (apart, they stand behind the bushes: a tap there is for the ground)
    if (fair.gate('doors')) return 'on';
    const [x, z] = S.at([T.x, 28.35]);
    if (fair.gate('tiny')) return void S.walkThen(x, z, go, 0.35);
    // still shut: she knocks, and the bell is what answers
    const [kx, kz] = S.at([clamp(girl.x - ox, d0 + 0.5, d1 - 0.5), 28.3]);
    S.walkThen(
      kx,
      kz,
      () => {
        girl.view = 'back';
        girl.setFrame(0, 'back');
        sfx.knock();
        still = 3.2;
      },
      0.5
    );
  };
  const [ox, oz] = S.at([0, 0]);
  S.tap(right, enter, 'deurtje');
  S.tap(left, enter);
  fair.parts.bell = { ring, enter };

  // before the doors: a step in, half a step more to get out again
  let near = false;
  const upright = () => S.camera.aspect < 1;
  const before = () => {
    const x = girl.x - ox,
      z = girl.z - oz,
      pad = near ? 0.35 : 0;
    return (near = x > -8 - pad && x < 2 + pad && z < 30.9 + pad && z > 27 - pad);
  };

  return {
    step({ dt }) {
      const here = S.where() === 'regenboog',
        first = here && fair.at() === 'jungle',
        open = fair.gate('tiny');
      // (a film that was broken off, a jump in the story book)
      if (film >= 0 && S.playing() !== toy) film = -1;
      if (through >= 0 && S.playing() !== squeeze) {
        freed();
      }
      if (film < 0) pull = 0;
      // the parrot on the bell pecks at it: it tinkles, and the rope swings
      swing = Math.max(0, swing - dt * 0.32);
      const bird = fair.parts.parrot;
      if (first && !open && !S.playing() && girl.z < S.at([0, 32])[1]) {
        still += girl.walking ? dt * 0.4 : dt;
        if (still > 4 && bird?.at() === 3 && bird.peck()) {
          still = 0;
          swing = Math.max(swing, 0.45);
          sfx.jingle();
        }
      }
      // (idle before the open little door: he calls beside it)
      if (first && open && !fair.gate('doors') && !S.playing()) {
        still = girl.walking ? 0 : still + dt;
        if (still > 5) {
          still = 0;
          bird?.call();
        }
        // she walks into it by herself
        const lx = girl.x - ox,
          lz = girl.z - oz;
        if (!fair.gate('doors') && Math.abs(lx - T.x) < 0.55 && lz < 28.05 && lz > 26.6) go();
      }
      bell.rotation.z = Math.sin(swing * 26) * 0.42 * swing;
      rope.rotation.z = Math.sin(swing * 26 - 0.7) * 0.3 * swing;
      rope.position.y = HANG - 0.8 - pull * 0.22 - (HANG + 1) * down;

      const f = film;
      hatch.position.x =
        HX + (HW * 2 + 0.02) * (f < 0 ? 0 : ease((f - T0.open) / 0.45) * (1 - ease((f - T0.shut) / 0.3)));
      eyes.visible = f > T0.open;
      if (eyes.visible) {
        const go2 = (a, b, s) => (b - a) * ease((f - s) / 0.25);
        let px = go2(0, -0.09, T0.left) + go2(-0.09, 0.09, T0.right) + go2(0.09, -0.07, T0.down),
          py = go2(0, -0.1, T0.down);
        for (const p of pupils) p.position.set(px, py, 0.004);
        const shut = s => 1 - Math.max(0, 1 - Math.abs(f - s) / 0.13);
        eyes.scale.y = Math.max(0.06, shut(T0.blink) * shut(T0.blink + 0.45));
        eyes.scale.x = 1 + 0.1 * ease((f - T0.wide) / 0.15);
      }

      tinyOpen += ((open ? 1 : 0) - tinyOpen) * Math.min(1, dt * 3);
      // the great doors: as the film has them, or as the story has them
      if (through >= 0) wide = slid(through);
      else {
        const to = fair.gate('doors') ? 1 : 0;
        wide = wide === null || !here ? to : wide + (to - wide) * Math.min(1, dt * 1.6);
      }
      // (shut again in its leaf once they stand open)
      tiny.rotation.y = 1.95 * tinyOpen * (1 - wide);
      glow.visible = tinyOpen > 0.03 && wide < 0.5;
      left.position.x = D.x - SLIDE * wide;
      right.position.x = D.x + SLIDE * wide;
      const burst = through >= 0 ? Math.sin(Math.PI * ease((through - T1.open) / 3.6)) : 0;
      seam.visible = through > T1.clonk && through < T1.open + 3.6;
      seam.scale.set(0.5 + 0.14 * Math.sin(through * 6) + burst * 8, 4.6 + burst * 3, 1);
      seam.material.opacity = 0.75 * ease((through - T1.clonk) / 0.5) * ease((T1.open + 3.6 - through) / 1.2);
      // the little lit door is the only light in the picture
      const lit = tinyOpen * (1 - wide);
      beam.material.opacity = 0.6 * lit;
      halo.material.opacity = (through > T1.head - 0.2 ? 0.07 : 0.45) * lit;
      beam.visible = halo.visible = lit > 0.02;
      gloom +=
        ((first && open && wide === 0 && through < T1.clonk ? 0.3 : 0) - gloom) * Math.min(1, dt * 2);
      if (here && gloom > 0.01) S.gloom(gloom);

      // As she walks away from them to the north they sink, step by step with her: the doors, the wall, the bushes and the jungle's plants.
      // Beside the doors, where nobody comes through, at once: close under the wall it would hide her
      const cx = Math.abs(girl.x - ox - D.x),
        back = DZ + oz - girl.z,
        aside = ease((cx - 3) / 2),
        riding = fair.parts.ride?.on(),
        sink = !here || S.flying() ? 0 : riding ? (back > 4.4 ? 1 : 0) : ease((back - 1.8 + 1.2 * aside) / (4.5 - 3.3 * aside));
      down += (sink - down) * Math.min(1, dt * (riding ? 5 : 7));
      if (Math.abs(sink - down) < 0.002) down = sink;
      wings.position.y = -8 * down;
      wings.visible = down < 1;
      wall.position.y = -(D.high + 0.6) * down;
      wall.visible = down < 1;
      const away = fair.parts.jungle?.wood;
      if (away) {
        away.position.y = -9.2 * down;
        // (the high wood before the wall also while somebody rides over it, or it stands before that camera; and lower than she
        //  flies as long as she is in the air, wherever that is: she would go behind its tops)
        const { tall, hedge } = fair.parts.jungle;
        low += ((riding ? 1 : S.flying() ? 0.68 : 0) - low) * Math.min(1, dt * (S.flying() ? 2 : 5));
        tall.position.y = -9 * low;
        tall.visible = low < 0.99;
        air += ((S.flying() ? 1 : 0) - air) * Math.min(1, dt * 2);
        hedge.position.y = -1.5 * air;
        away.visible = down < 1;
      }
      post.position.y = -(HANG + 1) * down;
      bell.position.y = HANG + post.position.y;
      for (const g of [post, bell, rope]) g.visible = down < 1;
      bird?.show(down < 0.5);
    },
    // the two cameras south of the wall
    shots: withoutStage(
      () => (!before() || upright()) && fair.parts.jungle.stage(),
      [
        {
          // the doors between their bushes, and she before them: wide, from a little above
          name: 'deuren',
          zone: [-8, 27.0, 2, 30.9],
          pad: 0,
          when: () => before() && !upright(),
          ax: -3.2,
          az: 30.4,
          fx: 0.5,
          fz: 0.5,
          lag: 0.7,
          span: 12.6,
          tall: 9,
          rise: 0.27,
          riseTall: 0.3,
          ly: 1.35,
          fy: 1,
          side: 2.6,
          dof: 0.4,
          range: 5
        },
        {
          name: 'jungle',
          zone: [-32, 27, 26, 45],
          // (not where the doors have their own: that one lies inside this one, and a shot holds on to her. The same for the theatre's)
          when: () => (!before() || upright()) && !fair.parts.jungle.stage(),
          ax: -2,
          az: 34.8,
          fx: 0.75,
          fz: 0.5,
          lag: 0.7,
          span: 11,
          tall: 7.5,
          rise: 0.24,
          riseTall: 0.36,
          ly: 0.55,
          fy: 1,
          near: -0.5,
          side: 1.8,
          dof: 0.5,
          range: 3.4
        }
      ]
    ),
    toys: {
      kermisdeuren: {
        state: () => ({
          film: +film.toFixed(1),
          tiny: fair.gate('tiny'),
          down: +down.toFixed(2),
          through: +through.toFixed(1)
        }),
        ring
      }
    },
    spots: { kermisbel: [bx, 1.2, bz] }
  };
}
