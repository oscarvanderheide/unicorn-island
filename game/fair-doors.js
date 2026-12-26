// The doors of the fair (docs/islands/regenboog-fair-plan.md, step 5): the wall from shore to shore, the enormous doors, the bell on
// its post, the eyes, the tiny door. The stops in the wall are in set-regenboog.js; here is only what is drawn, and the two
// cameras south of the wall. Through the tiny door goes her head, and then she is stuck: only her skirt
// and her kicking legs stick out, until the parrot gives her a peck.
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

  /* ---------------- the wall: it sinks out of the picture while she is north of it (our camera looks north) ---------------- */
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
  block(W.x0, d0 - 0.7, W.z - W.half, W.z + W.half, W.high);
  block(d1 + 0.7, W.x1, W.z - W.half, W.z + W.half, W.high);
  // (the doors hang between two gate posts, far higher than the wall)
  block(d0 - 0.78, d0 - 0.05, W.z - W.half, W.z + W.half + 0.14, D.high + 0.1);
  block(d1 + 0.05, d1 + 0.78, W.z - W.half, W.z + W.half + 0.14, D.high + 0.1);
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

  /* ---------------- the big doors, each on its hinge; the tiny one in the right leaf ---------------- */
  const back = paper('#5d6f78'),
    planks = [paper('#8ba4ac'), paper('#7f97a0')],
    gold = paper('#d8b45c'),
    stud = paper('#f0d690'),
    dark = paper('#46555c'),
    half = D.wide / 2 - 0.03;
  const left = group(d0, 0, W.z + 0.2, wall),
    right = group(d1, 0, W.z + 0.2, wall);
  // where the tiny door is, from the right leaf's hinge
  const tx = T.x - d1,
    tx0 = tx - T.wide / 2 + 0.08,
    tx1 = tx + T.wide / 2 - 0.08,
    F = 0.13;
  const flat = (into, pts, z, thick, face, rim, holes) => {
    const m = card(pts, thick, face, rim, holes);
    m.position.z = z;
    into.add(m);
    return m;
  };
  for (const [leaf, s] of [
    [left, 1],
    [right, -1]
  ]) {
    const span = (a, b, y0, y1) => box(Math.min(s * a, s * b), Math.max(s * a, s * b), y0, y1);
    // (the back of the right leaf goes round the hole of the tiny door)
    flat(
      leaf,
      s > 0
        ? span(0, half, 0, D.high)
        : [
            [-half, D.high],
            [-half, 0],
            [tx0, 0],
            [tx0, T.high],
            [tx1, T.high],
            [tx1, 0],
            [0, 0],
            [0, D.high]
          ],
      0,
      0.14,
      back,
      back
    );
    const n = 4,
      w = half / n;
    for (let i = 0; i < n; i++) {
      const a = i * w + 0.03,
        b = (i + 1) * w - 0.03,
        [l, r] = s > 0 ? [a, b] : [-b, -a];
      const over = s < 0 && r > tx0 - F && l < tx1 + F;
      flat(leaf, box(l, r, over ? T.high + F : 0.04, D.high - 0.04), 0.1, 0.06, planks[i % 2], whiteEdge);
      if (!over) continue;
      // (what is left of a plank beside the little door)
      if (l < tx0 - F - 0.05)
        flat(leaf, box(l, Math.min(r, tx0 - F), 0.04, T.high + F + 0.01), 0.1, 0.06, planks[i % 2], whiteEdge);
      if (r > tx1 + F + 0.05)
        flat(leaf, box(Math.max(l, tx1 + F), r, 0.04, T.high + F + 0.01), 0.1, 0.06, planks[i % 2], whiteEdge);
    }
    for (const y of [1.62, 4.22]) {
      flat(leaf, span(0.02, half - 0.02, y, y + 0.34), 0.16, 0.05, gold, whiteEdge);
      for (let i = 0; i < 4; i++) {
        const m = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.05, 10), stud);
        m.rotation.x = Math.PI / 2;
        m.position.set(s * (0.28 + i * 0.53), y + 0.17, 0.2);
        leaf.add(m);
      }
    }
  }
  // (no daylight between the two)
  flat(left, box(half - 0.03, half + 0.1, 0, D.high - 0.02), -0.09, 0.03, back, back);
  // the tiny door: a round-topped frame, the door in it as blue as the rest until it opens, and the light behind it
  const arch = (r, h, x = tx) =>
    [[x + r, 0], ...Array.from({ length: 13 }, (_, i) => [x + Math.cos((i / 12) * Math.PI) * r, h - 0.3 + Math.sin((i / 12) * Math.PI) * 0.3]), [x - r, 0]]; // prettier-ignore
  const tr = (tx1 - tx0) / 2;
  {
    const a = box(tx - tr - F, tx + tr + F, 0, T.high + F),
      b = arch(tr, T.high).reverse();
    flat(right, [a[1], a[2], a[3], a[0], ...b], 0.13, 0.08, planks[0], back);
  }
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(tr * 2, T.high), plain('#fff0b8'));
  glow.position.set(tx, T.high / 2, -0.12);
  right.add(glow);
  const tiny = group(tx1, 0, 0.12, right);
  flat(tiny, arch(tr - 0.01, T.high - 0.01, -tr), 0, 0.06, planks[1], whiteEdge);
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
    const z0 = W.z + 0.3,
      z1 = 29.9,
      pos = [T.x - tr, 0.05, z0, T.x + tr, 0.05, z0, T.x + 1.5, 0.05, z1, T.x - 1.5, 0.05, z1];
    beam.geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    beam.geometry.setAttribute('color', new THREE.Float32BufferAttribute([1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0], 3));
    beam.geometry.setIndex([0, 2, 1, 0, 3, 2]);
  }
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3), shine({ map: soft }));
  halo.position.set(tx, 0.5, 0.36);
  for (const m of [beam, halo]) m.userData.live = m.userData.walkIn = true;
  wall.add(beam);
  right.add(halo);

  /* ---------------- high up in the same leaf: a hatch, and behind it two eyes ---------------- */
  const HX = -1.1,
    HY = 3.12,
    HW = 0.62,
    HH = 0.66;
  flat(right, box(HX - HW - 0.09, HX + HW + 0.09, HY - 0.09, HY + HH + 0.09), 0.17, 0.07, dark, whiteEdge);
  const inside = new THREE.Mesh(new THREE.PlaneGeometry(HW * 2, HH), plain('#1d1724'));
  inside.position.set(HX, HY + HH / 2, 0.21);
  right.add(inside);
  const eyes = group(HX, HY + HH / 2 - 0.02, 0.22, right),
    pupils = [],
    disc = (r, c, z) => {
      const m = new THREE.Mesh(new THREE.CircleGeometry(r, 26), plain(c));
      m.position.z = z;
      return m;
    };
  for (const s of [-1, 1]) {
    const e = group(s * 0.27, 0, 0, eyes),
      p = group(0, 0, 0.004, e),
      ball = disc(0.21, '#fff8e8', 0),
      glint = disc(0.035, '#ffffff', 0.006);
    ball.scale.y = 1.16;
    glint.position.set(0.035, 0.05, 0.006);
    p.add(disc(0.11, '#2c2433', 0), glint);
    e.add(ball);
    pupils.push(p);
  }
  const hatch = group(HX, HY, 0.26, right);
  hatch.add(
    card(box(-HW, HW, 0, HH), 0.05, planks[0], whiteEdge),
    card(box(-0.16, 0.16, 0.1, 0.19), 0.12, gold, whiteEdge)
  );
  S.glue(left);
  S.glue(right);
  S.glue(wall);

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
    wide = 0,
    down = 0,
    low = 0,
    air = 0,
    gloom = 0;

  /* she pulls the rope. The bell; high up a hatch opens: two eyes, left, right, down, and there she is. Shut. And right at the
     bottom a door she had not seen, with light behind it */
  const T0 = {
    // (the bell rings out; the picture is up there before the hatch moves; shut again, a moment nothing at all)
    up: 1.8,
    open: 3.2,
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
  // (a toy's own shot is in the world's measure. `up`: on a phone held upright, or the hatch and the little door are cut off at its side)
  const [upX, upZ] = S.at([-2.9, 29.4]),
    [lowX, lowZ] = S.at([-2.5, 28.8]);
  const HIGH = {
      ax: upX,
      az: upZ,
      fx: 0,
      fz: 0,
      dist: 6.6,
      rise: -0.2,
      riseTall: -0.12,
      ly: 2.35,
      fy: 0,
      fov: 30,
      up: { ax: S.at([T.x, 0])[0], dist: 7, fov: 45, ly: 2.6 }
    },
    LOW = {
      ax: lowX,
      az: lowZ,
      fx: 0,
      fz: 0,
      dist: 6.0,
      rise: -0.06,
      riseTall: 0,
      ly: 0.75,
      fy: 0,
      fov: 30,
      up: { ax: S.at([T.x - 0.2, 0])[0], dist: 7, fov: 45, ly: 1.1 }
    };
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
      toy.shot = film > T0.up && film < T0.low ? HIGH : film >= T0.low ? LOW : undefined;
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

  /* through the little door: she bends down, her head goes in, and there she is stuck. She pulls and kicks, has a rest, kicks again; the
     parrot hops up to her and gives her one good peck: plop. On the other side she sits on the ground and shakes her head */
  let through = -1;
  const T1 = {
    bend: 0.6,
    head: 1.0,
    shove: 1.6,
    kick: 2.4,
    rest: 3.3,
    again: 4.5,
    peck: 5.9,
    plop: 6.12,
    out: 6.6,
    up: 10.4,
    end: 11.4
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
    stuckAt = group(T.x, 0, W.z + 0.7);
  behind.position.y = 0.485;
  behind.castShadow = true;
  stuckAt.add(behind);
  stuckAt.visible = false;
  stuckAt.userData.walkIn = behind.userData.walkIn = true;
  let looks = [];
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
  const [inX, inZ] = S.at([T.x - 0.2, 28.8]),
    // (low before the little door, until she is through)
    CLOSE = {
      ax: inX,
      az: inZ,
      fx: 0,
      fz: 0,
      dist: 4.7,
      rise: -0.03,
      riseTall: 0,
      ly: 0.62,
      fy: 0,
      fov: 30,
      up: { dist: 6, fov: 43, ly: 0.8 }
    },
    // (and then on her where she sits on the other side: from the door straight to the whole square she fell out of the picture)
    [outX, outZ] = S.at([T.x, 24.6]),
    THERE = {
      ax: outX,
      az: outZ,
      fx: 0,
      fz: 0,
      span: 10.5,
      tall: 8,
      rise: 0.3,
      riseTall: 0.36,
      ly: 0.9,
      fy: 0,
      dof: 0.5,
      range: 4
    };
  const squeeze = {
    cinema: true,
    shot: undefined,
    rate: 2.4,
    step(dt) {
      squeeze.shot = through < T1.out ? CLOSE : THERE;
      const was = through,
        at = s => was < s && through >= s,
        [x, z] = S.at([T.x, 0]),
        bird = fair.parts.parrot;
      through += dt;
      const t = through;
      girl.x += (x - girl.x) * Math.min(1, dt * 8);
      girl.walking = t < T1.bend;
      // (the wall stays up until there is nothing of her left on this side)
      if (t < T1.out) {
        girl.z = z + 28.15 - 0.45 * ease(t / T1.bend);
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
      if (at(T1.plop)) {
        sfx.pop();
        sfx.boing();
      }
      if (stuckAt.visible) {
        const kicks = (t > T1.kick && t < T1.rest) || (t > T1.again && t < T1.peck - 0.2),
          gone = ease((t - T1.plop) / 0.28),
          tick = Math.floor(t / 0.11),
          f = t >= T1.plop ? 3 : kicks ? 1 + (tick % 2) : 0;
        if (behind.material.map !== looks[f]) behind.material.map = looks[f];
        // (two shoves in, then not an inch further)
        stuckAt.position.z =
          W.z + 0.72 - 0.1 * ease((t - T1.head) / 0.2) - 0.1 * ease((t - T1.shove) / 0.2) - 0.7 * gone;
        stuckAt.position.y = 0.1 * gone;
        stuckAt.rotation.z = kicks ? (tick % 2 ? 0.09 : -0.09) : 0;
        stuckAt.scale.setScalar(1.36 - 0.6 * gone);
        if (gone >= 1) stuckAt.visible = false;
      }
      if (at(T1.out)) {
        girl.g.visible = true;
        girl.sink = 0;
        girl.view = 'side';
        girl.poseName = 'sit';
        girl.setFrame(0, 'side');
      }
      if (t >= T1.out) {
        girl.z = z + 26.1 - 0.95 * ease((t - T1.out) / 0.45);
        // (sitting, she looks one way and the other: where is she?)
        girl.face = t < T1.out + 2.2 ? 1 : -1;
        if (at(T1.up)) {
          girl.poseName = null;
          girl.hopV = 1.8;
        }
      }
      if (t > T1.end) {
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
    if (fair.gate('doors')) {
      const [x, z] = fair.spot('inside');
      return void S.walkThen(x, z, () => {}, 0.4);
    }
    const [x, z] = S.at([T.x, 28.15]);
    if (fair.gate('tiny')) return void S.walkThen(x, z, go, 0.35);
    // still shut: she knocks, and the bell is what answers
    const [kx, kz] = S.at([clamp(girl.x - ox, d0 + 0.5, d1 - 0.5), 28.1]);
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
      if (first && open && !S.playing()) {
        still = girl.walking ? 0 : still + dt;
        if (still > 5) {
          still = 0;
          bird?.call();
        }
        // she walks into it by herself
        const lx = girl.x - ox,
          lz = girl.z - oz;
        if (Math.abs(lx - T.x) < 0.55 && lz < 27.95 && lz > 26.6) go();
      }
      bell.rotation.z = Math.sin(swing * 26) * 0.42 * swing;
      rope.rotation.z = Math.sin(swing * 26 - 0.7) * 0.3 * swing;
      rope.position.y = HANG - 0.8 - pull * 0.22 - (HANG + 1) * down;

      const f = film;
      hatch.position.x =
        HX + (HW * 2 + 0.02) * (f < 0 ? 0 : ease((f - T0.open) / 0.45) * (1 - ease((f - T0.shut) / 0.3)));
      hatch.position.z = 0.26;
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
      // (shut again in its leaf once the great ones stand open)
      tiny.rotation.y = 1.95 * tinyOpen * (1 - wide);
      glow.visible = tinyOpen > 0.03;
      wide += ((fair.gate('doors') ? 1 : 0) - wide) * Math.min(1, dt * 1.6);
      left.rotation.y = 1.75 * wide;
      right.rotation.y = -1.75 * wide;
      // the little lit door is the only light in the picture
      const lit = tinyOpen * (1 - wide);
      beam.material.opacity = 0.6 * lit;
      halo.material.opacity = (through > T1.head - 0.2 ? 0.07 : 0.55) * lit;
      beam.visible = halo.visible = lit > 0.02;
      gloom +=
        ((first && open && through < T1.out ? (through > T1.bend ? 0.5 : 0.8) : 0) - gloom) * Math.min(1, dt * 2);
      if (here && gloom > 0.01) S.gloom(gloom);

      // down out of the picture while she is north of it, and the jungle's plants with it
      // (beside the doors nobody comes through: there any place on this side of it counts, close under the wall too)
      const beside = girl.x < S.at([d0, 0])[0] || girl.x > S.at([d1, 0])[0],
        [, lz] = S.at([0, beside && !fair.parts.ride?.on() ? W.z : 26.3]),
        sink = here && girl.z < lz - (fair.parts.ride?.on() ? 3 : 0) && !S.flying() ? 1 : 0;
      down += (sink - down) * Math.min(1, dt * 5);
      if (Math.abs(sink - down) < 0.002) down = sink;
      wall.position.y = -(D.high + 0.6) * down;
      wall.visible = down < 1;
      const away = fair.parts.jungle?.wood;
      if (away) {
        away.position.y = -9.2 * down;
        // (the high wood before the wall also while somebody rides over it, or it stands before that camera; and lower than she
        //  flies as long as she is in the air, wherever that is: she would go behind its tops)
        const { tall, hedge } = fair.parts.jungle;
        low += ((fair.parts.ride?.on() ? 1 : S.flying() ? 0.68 : 0) - low) * Math.min(1, dt * (S.flying() ? 2 : 5));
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
          // from the height of her knees, looking up: the doors run out of the top of the picture
          name: 'deuren',
          zone: [-8, 27.0, 2, 30.9],
          pad: 0,
          // (upright it would show a strip of the doors, without her: there the jungle's own picture has them whole)
          when: () => before() && !upright(),
          ax: -3.5,
          az: 29.5,
          fx: 0.2,
          fz: 0.2,
          lag: 0.7,
          dist: 6.3,
          fov: 33,
          span: 9,
          tall: 9,
          rise: -0.17,
          riseTall: -0.1,
          ly: 1.15,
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
