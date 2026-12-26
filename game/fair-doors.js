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
  const HX = 1.95,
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
      const back = ease((film - T0.part - 0.3) / 4.4);
      for (const k of ['ax', 'span', 'tall', 'rise', 'riseTall', 'ly']) toy.shot[k] = ASK[k] + (INTO[k] - ASK[k]) * back;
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
      if (film >= T0.end) {
        film = -1;
        wide = 1;
        girl.walking = false;
        S.stopPlay();
      }
    }
  };
  /* tied shut (fair-vines.js): the bell, the eyes look out and see the knot, the doors try, the vines pull tight, and shut they are again */
  const H0 = { open: 1.6, down: 2.6, try: 4.2, sigh: 6.6, shut: 7.6, end: 8.4 };
  let held = false;
  const stuck = {
    cinema: true,
    shot: { ...ASK },
    rate: 2.4,
    step(dt) {
      const was = film,
        at = s => was < s && film >= s;
      film += dt;
      held = true;
      girl.poseName = film < 1.1 ? 'up' : null;
      if (at(0.35)) {
        swing = 1;
        sfx.bell();
      }
      pull = ease(film / 0.35) * (1 - ease((film - 0.7) / 0.5));
      if (at(1.4)) {
        girl.view = 'back';
        girl.setFrame(0, 'back');
      }
      if (at(H0.open)) sfx.door(true);
      if (at(H0.try)) sfx.squeeze();
      if (at(H0.try + 1.1)) sfx.squeeze();
      if (at(H0.try + 1.9)) sfx.thud();
      if (at(H0.sigh)) sfx.sigh();
      if (at(H0.shut)) sfx.thud();
      if (film >= H0.end) {
        film = -1;
        held = false;
        S.stopPlay();
        fair.parts.vines?.held();
      }
    }
  };
  let shiver = 0;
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
        film = 0;
        S.play(fair.parts.vines?.tied() ? stuck : toy);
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
  const [ox, oz] = S.at([0, 0]);
  S.tap(right, knock);
  S.tap(left, knock);
  fair.parts.bell = {
    ring,
    /** how far all of it has sunk (0 .. 1) */
    sunk: () => down,
    /** the doors shake: nothing holds them any more */
    shiver: k => (shiver = k)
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
      if (film >= 0 && S.playing() !== toy && S.playing() !== stuck) {
        film = -1;
        held = false;
        girl.walking = false;
        girl.poseName = null;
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
      bell.rotation.z = Math.sin(swing * 26) * 0.42 * swing;
      rope.rotation.z = Math.sin(swing * 26 - 0.7) * 0.3 * swing;
      rope.position.y = HANG - 0.8 - pull * 0.22 - (HANG + 1) * down;

      const tries = held ? Math.max(Math.sin(Math.PI * ease((film - H0.try) / 1.1)), Math.sin(Math.PI * ease((film - H0.try - 1.1) / 0.9))) : 0;
      shiver = Math.max(0, shiver - dt * 1.3);
      fair.parts.vines?.strain(tries);
      const f = held ? -1 : film;
      hatch.position.x =
        HX + (HW * 2 + 0.02) * (f < 0 ? 0 : ease((f - T0.open) / 0.45) * (1 - ease((f - T0.shut) / 0.3)));
      if (held) hatch.position.x += (HW * 2 + 0.02) * ease((film - H0.open) / 0.45) * (1 - ease((film - H0.shut) / 0.3));
      eyes.visible = f > T0.open || (held && film > H0.open);
      if (eyes.visible) {
        const go2 = (a, b, s) => (b - a) * ease((f - s) / 0.25);
        let px = go2(0, -0.09, T0.left) + go2(-0.09, 0.09, T0.right) + go2(0.09, -0.07, T0.down),
          py = go2(0, -0.1, T0.down);
        // (at the knot, in the middle and lower than they are)
        if (held) [px, py] = [-0.1 * ease((film - H0.down) / 0.3), -0.08 * ease((film - H0.down) / 0.3)];
        for (const p of pupils) p.position.set(px, py, 0.004);
        const shut = s => 1 - Math.max(0, 1 - Math.abs(f - s) / 0.13);
        eyes.scale.y = held ? 1 - 0.45 * ease((film - H0.sigh) / 0.4) : Math.max(0.06, shut(T0.blink) * shut(T0.blink + 0.45));
        eyes.scale.x = 1 + 0.1 * ease((f - T0.wide) / 0.15);
      }

      // the great doors: as the film has them, or as the story has them
      if (f > T0.part) wide = slid(f);
      else {
        const to = open ? 1 : 0;
        wide = wide === null || !here ? to : wide + (to - wide) * Math.min(1, dt * 1.6);
      }
      const give = 0.17 * tries + Math.sin(shiver * 40) * 0.03 * shiver;
      left.position.x = D.x - SLIDE * wide - give;
      right.position.x = D.x + SLIDE * wide + give;
      const burst = f > T0.part ? Math.sin(Math.PI * ease((f - T0.part) / 3.6)) : 0;
      seam.visible = f > T0.clonk && f < T0.part + 3.6;
      seam.scale.set(0.5 + 0.14 * Math.sin(f * 6) + burst * 8, 4.6 + burst * 3, 1);
      seam.material.opacity = 0.75 * ease((f - T0.clonk) / 0.5) * ease((T0.part + 3.6 - f) / 1.2);

      // As she walks away from them to the north they sink, step by step with her: the doors, the wall, the bushes and the jungle's plants.
      // Gone before she stands in the street: there everything is white, and no green or orange may be in the picture any more.
      // Beside the doors, where nobody comes through, at once: close under the wall it would hide her
      const cx = Math.abs(girl.x - ox - D.x),
        back = DZ + oz - girl.z,
        aside = ease((cx - 3) / 2),
        riding = fair.parts.ride?.on(),
        sink = !here || S.flying() ? 0 : riding ? (back > 4.4 ? 1 : 0) : ease((back - 1.2 + 0.6 * aside) / (2.2 - aside));
      down += (sink - down) * Math.min(1, dt * (riding ? 5 : 7));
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
