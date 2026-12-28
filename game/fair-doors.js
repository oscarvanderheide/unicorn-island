// The doors of the fair (docs/islands/regenboog.md, "The story here"): the wall from shore to shore, the enormous old fairground doors
// between round bushes, the bell on its post, and the eyes in the hatch. She rings, two eyes have a look at her, something in the doors
// goes clonk, and they slide apart. She walks in, the camera goes ahead of her, and doors, bushes and wood sink into the ground as she walks away from them, so that nothing
// ever stands before the lens. The stops in the wall are in set-regenboog.js; here is only what is drawn.
//   fair.parts.bell = { ring() }   for the parrot (fair-jungle.js), who sits on the bell
import { THREE, card, slab, paper, whiteEdge, lazyTex, paperBump } from './kit.js';
import { piece, ink, line, E, S as SM, C, P } from './cut.js';
import { LINES, SPOTS } from './fair.js';
import { picture, wider } from './fair-jungle.js';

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
// (its yoke goes round the ring under the arm; the clapper hangs on the rope)
const bellPic = {
  w: 150,
  h: 160,
  draw(g) {
    piece(
      g,
      '#e8b63f',
      SM([
        [75, 26],
        [104, 32],
        [115, 66],
        [120, 102],
        [142, 126],
        [136, 138],
        [75, 142],
        [14, 138],
        [8, 126],
        [30, 102],
        [35, 66],
        [46, 32]
      ])
    );
    ink(g, '#f6d57e', E(54, 72, 8, 30, 0.12));
    line(g, '#b98a2e', 5, [
      [22, 120],
      [128, 120]
    ]);
    // the yoke: a strap over its crown, with the eye it hangs by
    piece(g, '#5d4a44', C(56, 32, 94, 32, 7), 0.6);
    piece(g, '#5d4a44', C(75, 14, 75, 30, 7), 0.6);
    piece(g, '#5d4a44', E(75, 13, 12, 12), 0.6);
    ink(g, '#c9b8a4', E(75, 13, 5, 5));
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
    piece(g, '#7d5f48', C(40, 96, 92, 34, 6));
    piece(g, '#8d6d53', C(14, 26, 118, 26, 10));
    // an iron band round the arm, and under it the ring the bell hangs in
    piece(
      g,
      '#5d4a44',
      P([
        [76, 13],
        [90, 13],
        [90, 41],
        [76, 41]
      ]),
      0.6
    );
    ink(g, '#85706a', E(83, 20, 2.4, 2.4));
    ink(g, '#85706a', E(83, 33, 2.4, 2.4));
    piece(g, '#5d4a44', C(83, 38, 83, 52, 4), 0.5);
  }
};
// the rope: its upper end is up inside the bell, before anything of it can be seen, so it can be pulled down and still hangs in it; the clapper is on it
const ropePic = {
  w: 60,
  h: 250,
  draw(g) {
    piece(g, '#e0457b', C(30, 4, 30, 196, 5.5));
    for (let y = 14; y < 190; y += 16)
      line(g, '#f59ab8', 4, [
        [26, y + 6],
        [34, y]
      ]);
    piece(g, '#b98a2e', E(30, 82, 15, 14));
    ink(g, '#d9ab4a', E(26, 78, 5, 4));
    piece(
      g,
      '#e0457b',
      SM([
        [30, 188],
        [46, 197],
        [50, 244],
        [30, 239],
        [10, 244],
        [14, 197]
      ])
    );
    piece(g, '#f2c65c', E(30, 196, 14, 10));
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

// one of the great doors, the seam on its right: old dark planks up to a point far overhead, three straps of iron, a ring. Nothing on them
// that is funny: that is what the two eyes are for
const leafPic = {
  w: 300,
  h: 496,
  draw(g) {
    const path = (d, c, wide) => {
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
    const IRON = '#40383c',
      SHEEN = '#6d6166';
    const arch = o => `M${o} 496 V${206 + o * 0.6} C${o} ${104 + o} ${128 + o * 0.5} ${26 + o} 300 ${o} V496 Z`;
    path(arch(0), '#4a3430');
    path(arch(9), '#6b4a3f');
    // the planks, each a little other than the next
    g.save();
    g.clip(new Path2D(arch(22)));
    ['#87604f', '#7c5647', '#8d6654', '#805a4a', '#8a6251', '#7a5446'].forEach((c, i) => {
      const x = 20 + i * 47;
      path(`M${x} 0 H${x + 48} V496 H${x} Z`, c);
      path(`M${x} 0 V496`, '#553b34', 3.5);
      for (let k = 0; k < 4; k++) {
        const y = 60 + ((i * 67 + k * 121) % 420),
          q = x + 13 + ((i * 5 + k * 9) % 22);
        path(`M${q} ${y} q${k % 2 ? 4 : -4} 26 0 ${44 + ((i * 13) % 20)}`, k % 2 ? '#6d4b3f' : '#9a7361', 2.4);
      }
    });
    g.restore();
    path(arch(22), '#553b34', 4);
    // the iron: from the outer edge towards the seam, each ending in a leaf
    for (const [y, x0] of [
      [150, 58],
      [282, 12],
      [450, 12]
    ]) {
      path(
        `M${x0} ${y - 13} H214 Q226 ${y - 30} 238 ${y - 12} L262 ${y} L238 ${y + 12} Q226 ${y + 30} 214 ${y + 13} H${x0} Z`,
        '#33292c'
      );
      path(
        `M${x0} ${y - 14} H213 Q225 ${y - 31} 237 ${y - 13} L259 ${y - 2} L237 ${y + 9} Q225 ${y + 26} 213 ${y + 9} H${x0} Z`,
        IRON
      );
      path(`M${x0 + 4} ${y - 10} H210`, SHEEN, 2.2);
      for (let x = x0 + 18; x < 212; x += 38) {
        dot(x, y - 1, 5.6, '#2b2326');
        dot(x - 1, y - 3, 4.4, SHEEN);
      }
    }
    // an edge of iron along the seam, and the ring to pull it by
    path('M286 4 H300 V496 H286 Z', IRON);
    for (let y = 26; y < 490; y += 42) dot(293, y, 3.6, SHEEN);
    dot(258, 370, 14, '#2b2326');
    dot(257, 368, 12.5, IRON);
    dot(254, 365, 4, SHEEN);
    path('M258 374 m-21 22 a21 21 0 1 0 42 0 a21 21 0 1 0 -42 0', '#2b2326', 9);
    path('M258 372 m-21 22 a21 21 0 1 0 42 0 a21 21 0 1 0 -42 0', IRON, 6.5);
    path('M241 401 q4 12 14 14', SHEEN, 2.4);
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
    { wall: W, doors: D } = LINES,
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

  /* ---------------- the big doors, that slide apart before the wall ---------------- */
  const DZ = W.z + 0.66,
    SLIDE = 4.6,
    dark = paper('#40383c');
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
  }
  const flat = (into, pts, z, thick, face, edge2) => {
    const m = card(pts, thick, face, edge2);
    m.position.z = z;
    into.add(m);
    return m;
  };
  /* round them: bushes shoulder to shoulder that come forward to both sides, and a tree behind them */
  const wings = group(D.x, 0, DZ);
  const G1 = ['#2f5f4a', '#47835a', '#6ea56c', '#a3c98a'],
    G2 = ['#7c4a58', '#b3707c', '#d79a9a', '#efc9b8'],
    TREE = crown(['#33604a', '#437a55', '#5f9566', '#86b57c']),
    GREEN = wider(clump(G1, '#f0d9c8'), 8);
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
    put('fair-poortbloei', wider(clump(G2, '#f6e3b4'), 8), 6.5, 1.15, 1.8, s > 0);
    put('fair-poortstruik', GREEN, 8.1, 1.8, 1.7, s > 0);
    put('fair-poortstruik', GREEN, 4.5, 1.05, 0.8, s > 0);
  }
  // the light that breaks through the seam as they open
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
  const seam = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), shine({ map: soft }));
  seam.position.set(D.x, 2.1, DZ + 0.2);
  seam.userData.live = seam.userData.walkIn = true;
  wall.add(seam);

  /* ---------------- in the right leaf a hatch, and behind it two eyes ---------------- */
  // (small: a crack to peep through, and two eyes that hardly fit in it)
  const HX = 1.72,
    HY = 1.78,
    HW = 0.36,
    HH = 0.36,
    PEEP = 0.56;
  flat(right, box(HX - HW - 0.07, HX + HW + 0.07, HY - 0.07, HY + HH + 0.07), 0.05, 0.05, dark, whiteEdge);
  const inside = new THREE.Mesh(new THREE.PlaneGeometry(HW * 2, HH), plain('#1d1724'));
  inside.position.set(HX, HY + HH / 2, 0.085);
  right.add(inside);
  const peep = group(HX, HY + HH / 2, 0.095, right),
    eyes = group(0, 0, 0, peep),
    balls = [],
    pupils = [],
    disc = (r, c, z) => {
      const m = new THREE.Mesh(new THREE.CircleGeometry(r, 26), plain(c));
      m.position.z = z;
      return m;
    };
  peep.scale.set(PEEP, PEEP, 1);
  for (const s of [-1, 1]) {
    const e = group(s * 0.265, 0, 0, eyes),
      p = group(0, 0, 0.004, e),
      ball = disc(0.25, '#fff8e8', 0),
      glint = disc(0.035, '#ffffff', 0.006);
    ball.scale.y = 1.16;
    glint.position.set(0.035, 0.05, 0.006);
    p.add(disc(0.13, '#2c2433', 0), glint);
    e.add(ball);
    balls.push(e);
    pupils.push(p);
  }
  const hatch = group(HX, HY, 0.14, right);
  hatch.add(
    card(box(-HW, HW, 0, HH), 0.05, paper('#93695a'), whiteEdge),
    card(box(-0.1, 0.1, 0.05, 0.11), 0.1, paper('#6d6166'), whiteEdge)
  );
  S.glue(left);
  S.glue(right);
  S.glue(wall);
  S.glue(wings);

  /* ---------------- the bell on its post ---------------- */
  // (HANG: the ring under the arm, in which the bell turns. IN: how far under that the rope is tied, inside the bell; before it hangs the bell)
  const [bx, bz] = SPOTS.bell,
    HANG = 2.21,
    BX = bx + 0.42,
    IN = 0.42;
  const post = group(bx, 0, bz),
    postCard = picture('fair-paal', postPic, 2.7, 4, 1.6);
  postCard.position.x = 0.24;
  post.add(postCard);
  const bell = group(BX, HANG, bz + 0.09),
    bellCard = picture('fair-bel', bellPic, 0.92, 4, 1.8);
  bellCard.position.y = -0.92 + 0.075;
  bell.add(bellCard);
  const rope = group(BX, HANG - IN, bz + 0.05),
    ropeCard = picture('fair-touw', ropePic, 1.3, 4, 1.8);
  ropeCard.position.y = -1.3;
  rope.add(ropeCard);
  bell.userData.walkIn = rope.userData.walkIn = true;

  let film = -1,
    seen = 0,
    swing = 0,
    pull = 0,
    still = 3,
    wide = null,
    down = 0,
    low = 0,
    air = 0,
    from = [0, 0],
    was = [1e6, 0];

  /* she pulls the rope. The bell; a hatch opens in the door: two eyes, left, right, down, and there she is. Shut. A moment nothing at all.
     Clonk, light in the seam, and the great doors slide apart; and in she walks, the camera ahead of her */
  const T0 = {
    // (the bell rings out before the hatch moves)
    up: 1.2,
    open: 2.8,
    left: 3.9,
    right: 5.0,
    down: 6.1,
    wide: 6.9,
    blink: 7.7,
    shut: 9.1,
    clonk: 10.4,
    part: 11.4,
    walk: 14.8,
    end: 19.4
  };
  // one still picture for her at the rope and the hatch; from there back as the doors open, and in through them. (In the world's measure)
  const at2 = (x, z) => ({ ax: S.at([x, 0])[0], az: S.at([0, z])[1], fx: 0, fz: 0, fy: 0, dof: 0.35, range: 5 }),
    ASK = { ...at2(-3.5, 29.4), span: 9.6, tall: 7.4, rise: 0.17, riseTall: 0.22, ly: 1.2 },
    INTO = { ...at2(D.x, 23.4), span: 14.4, tall: 9.6, rise: 0.21, riseTall: 0.3, ly: 1.9 },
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
    slid = t => ease((t - T0.part) / 3.2);
  const toy = {
    cinema: true,
    shot: { ...ASK },
    rate: 2.4,
    step(dt) {
      const was = film,
        at = s => was < s && film >= s;
      film += dt;
      if (film > T0.end) {
        // (inside: off with it. fair-disguise.js)
        if (shed && fair.parts.disguise.shed(film - T0.end)) return;
        film = -1;
        wide = 1;
        return void S.stopPlay();
      }
      if (was <= 0) {
        shed = !!fair.parts.disguise?.suit();
        girl.face = -1;
        girl.view = 'side';
      }
      // (a whole lion: they are not sure, till she roars)
      const roars = shed && film > T0.wide - 0.35 && film < T0.wide + 0.9;
      if (film >= 1.15) girl.poseName = roars ? 'up' : null;
      if (shed && at(T0.wide - 0.35)) {
        sfx.lion();
        girl.hopV = 2;
      }
      if (at(0.35)) {
        swing = 1;
        sfx.bell();
        sfx.boom && sfx.boom();
      }
      if (at(0.95)) sfx.bell();
      pull = tug(film);
      const back = ease((film - T0.part - 0.3) / 4.4);
      for (const k of ['ax', 'span', 'tall', 'rise', 'riseTall', 'ly'])
        toy.shot[k] = ASK[k] + (INTO[k] - ASK[k]) * back;
      // (in through the gate only as she goes herself, or she would stand under the picture)
      toy.shot.az = ASK.az + (INTO.az - ASK.az) * ease((film - T0.walk + 0.6) / 5);
      if (at(T0.up + 0.3)) {
        girl.view = 'back';
        girl.setFrame(0, 'back');
      }
      if (at(T0.open)) sfx.door(true);
      if (at(T0.wide)) sfx.peep();
      if (at(T0.shut)) sfx.thud();
      if (at(T0.clonk)) {
        sfx.thud();
        sfx.boom && sfx.boom();
      }
      if (at(T0.part)) {
        sfx.whoosh();
        girl.hopV = 1.8;
        fair.parts.parrot?.call();
      }
      for (const [when, n] of SONG) if (at(T0.part + when)) sfx.note(n);
      if (at(T0.walk)) {
        fair.unlock('doors');
        from = [girl.x, girl.z];
      }
      if (film > T0.walk) {
        const k = ease((film - T0.walk) / (T0.end - T0.walk - 0.2)),
          [mx, mz] = S.at([D.x + 0.3, 23.9]);
        girl.walking = k < 1;
        girl.view = 'back';
        girl.x = from[0] + (mx - from[0]) * Math.min(1, k * 1.5);
        girl.z = from[1] + (mz - from[1]) * k;
      }
      if (film >= T0.end - 0.05) girl.walking = false;
    }
  };
  let shiver = 0,
    shed = false;
  // (sunk out of the picture their tap spots are still there, under the ground before the lens: a tap there is for the ground)
  const ring = () => {
    if (down > 0.5) return 'on';
    if (S.playing()) return;
    const [wx, wz] = S.at([bx + 0.95, bz + 0.45]);
    S.walkThen(
      wx,
      wz,
      () => {
        if (fair.gate('doors')) {
          swing = 1;
          sfx.bell();
          return;
        }
        const no = fair.parts.disguise?.ask();
        if (no) return void S.play(no);
        film = 0;
        S.play(toy);
      },
      0.6
    );
  };
  for (const g of [post, bell, rope]) S.tap(g, ring);
  S.tap(rope, ring, 'kermisbel');

  const knock = () => {
    if (down > 0.5) return 'on';
    if (S.playing()) return;
    // (apart, they stand behind the bushes: a tap there is for the ground)
    if (fair.gate('doors')) return 'on';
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
  /** she pulls the rope, `t` seconds after she took hold of it: up on her toes, both hands round it, down with it, and let go. How far down it is */
  const tug = t => {
    if (t > 1.15) {
      girl.lift = 0;
      return 0;
    }
    girl.view = 'side';
    girl.face = -1;
    girl.poseName = t < 0.95 ? 'trek' : null;
    const down = ease((t - 0.22) / 0.2) * (1 - ease((t - 0.85) / 0.2));
    // (her hands do not slide along it: she is as much higher as it still has to come down)
    girl.lift = t < 0.95 ? 0.2 * ease(t / 0.16) * (1 - ease((t - 0.22) / 0.2)) : 0;
    // (where the rope is at that height)
    const h = S.hand(),
      at = rope.position.x + Math.sin(rope.rotation.z) * (rope.position.y - h.y);
    girl.x += (S.at([at, 0])[0] - h.x) * (t < 0.95 ? 0.7 : 0);
    girl.z += (S.at([0, bz + 0.12])[1] - girl.z) * (t < 0.95 ? 0.5 : 0);
    return down;
  };
  const [ox, oz] = S.at([0, 0]);
  S.tap(right, knock);
  S.tap(left, knock);
  fair.parts.bell = {
    ring,
    /** how far all of it has sunk (0 .. 1) */
    sunk: () => down,
    tug,
    /** the doors shake */
    shiver: k => (shiver = k),
    /** the bell swings */
    chime: k => (swing = k),
    /** the picture with her at the rope and the hatch in it */
    shot: ASK,
    /** a film of fair-disguise.js has the doors: { hatch 0..1, look [x, y] (the pupils), size [w, h] (the eyes), wide 0..1, glow 0..1, pull 0..1 } */
    drive: null
  };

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
        open = fair.gate('doors');
      // (a film that was broken off, a jump in the story book)
      if (film >= 0 && S.playing() !== toy) {
        film = -1;
        girl.walking = false;
        girl.poseName = null;
      }
      const drive = fair.parts.bell.drive;
      if (film < 0) pull = drive ? drive.pull : 0;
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
      bell.rotation.z = Math.sin(swing * 26) * 0.42 * swing * (1 - 0.7 * pull);
      // (it goes where the bell goes: it is tied inside it)
      rope.rotation.z = Math.sin(swing * 26 - 0.7) * 0.16 * swing * (1 - pull);
      rope.position.x = BX + Math.sin(bell.rotation.z) * IN;
      rope.position.y = HANG - Math.cos(bell.rotation.z) * IN - pull * 0.2 - (HANG + 1) * down;

      shiver = Math.max(0, shiver - dt * 1.3);
      const f = film;
      hatch.position.x =
        HX - (HW * 2 + 0.02) * (f < 0 ? 0 : ease((f - T0.open) / 0.45) * (1 - ease((f - T0.shut) / 0.3)));
      if (drive) hatch.position.x = HX - (HW * 2 + 0.02) * drive.hatch;
      eyes.visible = f > T0.open || drive?.hatch > 0.3;
      if (!eyes.visible) seen = 0;
      if (eyes.visible) {
        const go2 = (a, b, s) => (b - a) * ease((f - s) / 0.25);
        let px = go2(0, -0.09, T0.left) + go2(-0.09, 0.09, T0.right) + go2(0.09, -0.07, T0.down),
          py = go2(0, -0.1, T0.down);
        if (drive) [px, py] = drive.look;
        // (a little cross-eyed: they look at something close by, through a small hole)
        pupils.forEach((p, i) => p.position.set(px + (i ? -0.03 : 0.03), py, 0.004));
        // one eye is there first, and then the other
        seen = Math.min(1, seen + dt * 2.4);
        balls.forEach((e, i) => (e.scale.y = Math.max(0.05, ease((seen - i * 0.42) / 0.4))));
        const shut = s => 1 - Math.max(0, 1 - Math.abs(f - s) / 0.13);
        const doubt = shed ? 1 - 0.45 * ease((f - T0.down - 0.2) / 0.2) * (1 - ease((f - T0.wide + 0.1) / 0.12)) : 1;
        eyes.scale.y = drive ? drive.size[1] : Math.max(0.06, shut(T0.blink) * shut(T0.blink + 0.45) * doubt);
        eyes.scale.x = drive ? drive.size[0] : 1 + 0.1 * ease((f - T0.wide) / 0.15);
      }

      // the great doors: as the film has them, or as the story has them
      if (f > T0.part) wide = slid(f);
      else if (drive) wide = drive.wide;
      else {
        const to = open ? 1 : 0;
        wide = wide === null || !here ? to : wide + (to - wide) * Math.min(1, dt * 1.6);
      }
      const give = Math.sin(shiver * 40) * 0.03 * shiver;
      left.position.x = D.x - SLIDE * wide - give;
      right.position.x = D.x + SLIDE * wide + give;
      const burst = f > T0.part ? Math.sin(Math.PI * ease((f - T0.part) / 3.6)) : 0;
      seam.visible = (f > T0.clonk && f < T0.part + 3.6) || drive?.glow > 0;
      seam.scale.set(0.5 + 0.14 * Math.sin(f * 6) + burst * 8, 4.6 + burst * 3, 1);
      seam.material.opacity = 0.75 * ease((f - T0.clonk) / 0.5) * ease((T0.part + 3.6 - f) / 1.2);
      if (drive) {
        // (so much light that what is behind it stays a secret)
        seam.scale.set(0.5 + drive.glow * 10, 4.6 + drive.glow * 5, 1);
        seam.material.opacity = Math.min(1, drive.glow * 2);
      }

      // As she walks away from them to the north they sink, step by step with her: the doors, the wall, the bushes and the jungle's plants.
      // Gone before she stands in the street: there everything is white, and no green or orange may be in the picture any more.
      // Beside the doors, where nobody comes through, at once: close under the wall it would hide her
      const cx = Math.abs(girl.x - ox - D.x),
        back = DZ + oz - girl.z,
        aside = ease((cx - 3) / 2),
        riding = fair.parts.ride?.on(),
        sink =
          // (from the roller coaster she looks down on all of it, as when she flies)
          !here || S.flying() || riding ? 0 : ease((back - 1.2 + 0.6 * aside) / (2.2 - aside));
      down += (sink - down) * Math.min(1, dt * 7);
      // (put down somewhere, by the story book or a save: at once as it is there)
      if (Math.abs(sink - down) < 0.002 || Math.hypot(girl.x - was[0], girl.z - was[1]) > 2) down = sink;
      was = [girl.x, girl.z];
      wings.position.y = -8 * down;
      wings.visible = down < 1;
      wall.position.y = -(D.high + 0.6) * down;
      wall.visible = down < 1;
      const away = fair.parts.jungle?.wood;
      if (away) {
        away.position.y = -9.2 * down;
        // (the high wood before the wall also while somebody rides over it, or it stands before that camera; and lower than she
        //  flies as long as she is in the air, wherever that is: she would go behind its tops)
        const { tall, hang, hedge } = fair.parts.jungle;
        hang.position.y = 18.4 * down;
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
          // (as far as `before` ever lets it: outside it no other shot of here holds)
          zone: [-8.4, 26.6, 2.4, 31.3],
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
          // upright: from the bell to the bush on the right, whoever is in it
          name: 'deuren-op',
          zone: [-8.4, 26.6, 2.4, 31.3],
          pad: 0,
          when: () => before() && upright(),
          ax: -1.7,
          az: 30.4,
          fx: 0.08,
          fz: 0.5,
          lag: 0.8,
          tall: 8.4,
          riseTall: 0.32,
          ly: 0.9,
          fy: 1,
          dof: 0.45,
          range: 4
        },
        {
          name: 'jungle',
          zone: [-32, 27, 26, 45],
          // (not where the doors have their own: that one lies inside this one, and a shot holds on to her. The same for the theatre's)
          when: () => !before() && !fair.parts.jungle.stage(),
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
          open: fair.gate('doors'),
          down: +down.toFixed(2)
        }),
        ring
      }
    },
    spots: { kermisbel: [bx, 1.2, bz] }
  };
}
