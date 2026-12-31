// What lives and plays on the snow island (set-sneeuw.js). Oscar: "a bonus area like a snow area with a santa and iglo's,
// penguins, reindeer, christmas trees, sleigh, snowball throwing". Everything here is only this island's own.
//   firs           snow-covered firs, a white cap with drips on every tier. A tap: it shakes and the snow puffs off
//   igloos         domes of snow blocks; their doorways glow warm in the evening
//   Santa          by the door of his workshop. A tap: ho ho ho, and he gives her a wrapped present to carry. A tap on her
//                  opens it (a teddy, a train or a drum pops out); a tap on her unicorn and it opens it
//   the sleigh     a tap and she gets in, her unicorn behind her, Santa in front; the reindeer pull it up into the sky and
//                  fly her home to the village, the camera wide and to the side; they drop her by the fountain and fly back
//   reindeer       wander by the sleigh; each its own when tapped (snow-jokes.js), and it trots after her a little way
//   penguins       waddle round the igloos, now and then off to the pond to slide across it on their bellies. A tap:
//                  each its own (snow-jokes.js). A mother and her chick go in and out of the big igloo
//   the big tree   a Christmas tree with baubles, a garland and a star. A tap: its lights twinkle on to a tune
//   the snowman    she builds it, a ball at a time: big, middle, head, a face, arms and a scarf, a hat
//   snowballs      a tap on the heap: she makes one. With a snowball in her hands every tap throws it there, in a real
//                  arc: the snowman's hat flies off, penguins duck, reindeer hop, Santa laughs. A tap on her drops it
//   the ice        on the frozen pond she keeps gliding a little after she stops, arms out
//   snowflakes     a few slow paper flakes falling round her
import { penguinJokes } from './snow-jokes.js';
import { THREE, rng, paper, card, circlePts, slab, inPoly, whiteEdge } from './kit.js';
import { bubbleOver } from './bubble.js';
import { E, piece, ink } from './cut.js';
import { CARDS5, bulbs } from './cards5.js';
import { standCard, partCard } from './cardfield.js';
import {
  firTree,
  TREE,
  MAN,
  MAN_SEED,
  MAN_BIG,
  MAN_MID,
  MAN_HEAD,
  MAN_FACE,
  MAN_ARMS,
  MAN_HAT,
  PUFF_CARD,
  BALLS
} from './snowcards.js';
import { wanderer } from './candy.js';
import { come, mine, run, home } from './sister.js';

const G = 14; // gravity, as everywhere in the game
const DS = { side: THREE.DoubleSide };
const mesh = (geo, col, o) => {
  const m = new THREE.Mesh(geo, typeof col === 'string' ? paper(col, o) : col);
  m.castShadow = m.receiveShadow = true;
  return m;
};
const SNOW = '#f3f6f9',
  SNOW2 = '#e2eaf1';
/** the snowball in her hands, if any (snowballs()): with one, a tap on anything of this island throws it there */
let thrower = null;
/** S.tap, but with a snowball in her hands the tap throws it at `aim` ({ at(): [x, y, z] in the world, r, hit() }) */
const tapOr = (S, obj, fn, name, aim) =>
  S.tap(
    obj,
    hit => {
      if (thrower && thrower.holding()) {
        const [x, y, z] = aim.at();
        thrower.throwAt(x, y, z, aim);
        return;
      }
      fn(hit);
    },
    name
  );
export const PUFF = ['#f6f9fb', '#dfe8f0', '#ffffff', '#cfdde9'];

/* ---------------- tunes: bells, note by note (S.sfx.note is a soft bell). Old songs, free to use ---------------- */
const TUNES = {
  jingle: {
    beat: 0.25,
    notes: 'E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5:1.5 D5:.5 E5:4 F5 F5 F5:1.5 F5:.5 F5 E5 E5 E5:.5 E5:.5 E5 D5 D5 E5 D5:2 G5:2'
  },
  wish: {
    beat: 0.3,
    notes:
      'D5 G5 G5:.5 A5:.5 G5:.5 F#5:.5 E5 E5 E5 A5 A5:.5 B5:.5 A5:.5 G5:.5 F#5 D5 D5 B5 B5:.5 C6:.5 B5:.5 A5:.5 G5 E5 D5:.5 D5:.5 E5 A5 F#5 G5:2'
  },
  tannenbaum: { beat: 0.34, notes: 'D5 G5:.75 G5:.25 G5:1.5 A5:.5 B5:.75 B5:.25 B5:1.5 B5:.5 A5 B5 C6 F#5 A5 G5:2' }
};
const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const hz = n => {
  const m = /^([A-G])(#?)(\d)$/.exec(n);
  return 440 * Math.pow(2, (NOTE[m[1]] + (m[2] ? 1 : 0) + (+m[3] + 1) * 12 - 69) / 12);
};
/** play a tune on bells; gives back how long it lasts, the beats (for lights to dance to), and stop() */
export function bells(S, name) {
  const T = TUNES[name],
    ids = [],
    beats = [];
  let at = 0;
  for (const tok of T.notes.split(' ')) {
    const [n, b] = tok.split(':'),
      f = hz(n),
      w = at;
    ids.push(setTimeout(() => S.sfx.note(f), w * 1000));
    beats.push(w);
    at += (b ? +b : 1) * T.beat;
  }
  return {
    dur: at,
    beats,
    stop() {
      ids.forEach(clearTimeout);
    }
  };
}
/** a little jingle of sleigh bells */
export function jingle(S, n = 6) {
  const F = [1568, 1760, 2093, 2349, 1976];
  for (let i = 0; i < n; i++) setTimeout(() => S.sfx.note(F[(i * 3 + n) % F.length]), i * 70);
}
const hoho = S => S.sfx.hoho();

/* ---------------- textures of the island's own ---------------- */
const canvasTex = (w, h, draw, rx = 1, ry = 1) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = 4;
  return t;
};
/** snow: near white with a blue stipple and glints */
export const snowMap = canvasTex(
  512,
  512,
  (g, w, h) => {
    const R = rng(931);
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1600; i++) {
      g.fillStyle = R() < 0.7 ? 'rgba(150,175,205,.22)' : 'rgba(255,255,255,.9)';
      g.beginPath();
      g.arc(R() * w, R() * h, 0.7 + R() * 1.6, 0, 7);
      g.fill();
    }
    for (let i = 0; i < 60; i++) {
      g.strokeStyle = 'rgba(170,190,215,.18)';
      g.lineWidth = 2;
      g.beginPath();
      const x = R() * w,
        y = R() * h;
      g.arc(x, y, 10 + R() * 30, R() * 3, R() * 3 + 1.2);
      g.stroke();
    }
  },
  0.3,
  0.3
);
/** ice: pale with the curves skates leave */
export const iceMap = canvasTex(
  512,
  512,
  (g, w, h) => {
    const R = rng(932);
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 46; i++) {
      g.strokeStyle = R() < 0.5 ? 'rgba(255,255,255,.95)' : 'rgba(120,160,190,.25)';
      g.lineWidth = 1.2 + R() * 1.6;
      g.beginPath();
      const x = R() * w,
        y = R() * h,
        r = 30 + R() * 120,
        a = R() * 6;
      g.arc(x, y, r, a, a + 0.6 + R() * 1.4);
      g.stroke();
    }
    for (let i = 0; i < 300; i++) {
      g.fillStyle = 'rgba(255,255,255,.8)';
      g.fillRect(R() * w, R() * h, 2, 2);
    }
  },
  0.35,
  0.35
);
const blockMap = canvasTex(
  256,
  128,
  (g, w, h) => {
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#c3d3e2';
    g.lineWidth = 3;
    for (let r = 0; r < 4; r++) {
      const y = r * 32;
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(w, y);
      g.stroke();
      for (let x = (r % 2) * 21; x < w; x += 42) {
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x, y + 32);
        g.stroke();
      }
    }
  },
  4,
  2
);
const plankMap = canvasTex(
  256,
  256,
  (g, w, h) => {
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(90,30,30,.18)';
    for (let y = 0; y < h; y += 32) g.fillRect(0, y, w, 3);
  },
  1,
  1
);

/* ---------------- firs: cut from paper (snowcards.js firTree), a cap of snow dripping over every tier ---------------- */
// (they were cones with caps of snow; Oscar, 2026-12-01, wants everything but the ground paper style.) A fir is one of the
// stage's paper trees (S.cardTree): it turns to the camera, wobbles when tapped and is glued while she is elsewhere
const FIRS = ['#4f7d6c', '#46705f', '#5a8a76'];
export function fir(S, x, y, z, s = 1, seed = 1) {
  const R = rng(seed),
    col = FIRS[seed % 3],
    tiers = 3 + (R() < 0.45 ? 1 : 0),
    H = (2.0 + R() * 0.7) * s,
    v = seed % 2,
    top = 0.36 * s + H * 0.66 * ((tiers - 1) / tiers) + H * 0.44;
  const t = S.cardTree(x, z, y, ['fir', col, tiers, v].join('|'), firTree(col, tiers, v), top * 1.04, {
    kind: 'pine',
    r: 0.4 * s,
    top: top * 0.8
  });
  const [wx, wz] = S.at([x, z]),
    puff = () => {
      if (S.audible(wx, wz)) S.sfx.snowfall();
      S.confetti(wx, y + top * 0.8, wz, PUFF, 14, undefined, 1.2, true);
      S.confetti(wx, y + top * 0.5, wz + 0.3, PUFF, 8, undefined, 1.4);
    },
    // a tap is the stage's own for a paper tree (as a finger that just misses it gets): it wobbles, and now and then
    // something drops out. A snowball against it only wobbles it
    own = t.sway.children[0].userData.tap,
    hit = () => {
      t.wob = 1;
    };
  tapOr(S, t.g, h => own(h), null, { at: () => [wx, y + top * 0.55, wz], r: 0.75 * s, hit });
  // every new wobble, however it was started (not the wind's), shakes the snow off it
  let was = 0;
  t.step = () => {
    if (t.wob > 0.9 && t.wob > was + 0.2) puff();
    was = t.wob;
  };
  return t;
}

/* ---------------- igloos ---------------- */
const doorGlow = new THREE.MeshStandardMaterial({
  color: '#3e4a68',
  emissive: '#ffb062',
  emissiveIntensity: 0,
  roughness: 0.9,
  side: THREE.DoubleSide
});
// folded from card (Oscar, 2026-12-01: nothing smooth and round): a dome of eight flat faces in two rings, a tunnel that is
// half a six-sided prism, the doorway half a hexagon with a rim of card round it
export function igloo(S, x, y, z, r) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  S.root.add(g);
  const blocks = paper('#eef4f9', { map: blockMap, side: THREE.DoubleSide, extra: { flatShading: true } });
  const dome = mesh(new THREE.SphereGeometry(r, 8, 3, Math.PI / 8, Math.PI * 2, 0, Math.PI / 2), blocks);
  dome.scale.y = 0.84;
  g.add(dome);
  const tr = r * 0.44,
    tl = r * 0.75,
    tun = mesh(new THREE.CylinderGeometry(tr, tr, tl, 3, 1, true, Math.PI / 2, Math.PI), blocks);
  tun.rotation.x = Math.PI / 2;
  tun.position.set(0, 0, r * 0.72 + tl / 2 - 0.1);
  g.add(tun);
  const door = new THREE.Mesh(new THREE.CircleGeometry(tr * 0.8, 3, 0, Math.PI), doorGlow);
  door.position.set(0, 0.01, r * 0.72 + tl - 0.09);
  g.add(door);
  const hex = (q, rev) => {
    const pts = [0, 1, 2, 3].map(k => [Math.cos((k * Math.PI) / 3) * q, Math.sin((k * Math.PI) / 3) * q]);
    return rev ? pts.reverse() : pts;
  };
  const rim = card([...hex(tr * 0.9 + 0.06), ...hex(tr * 0.9 - 0.05, true)], 0.07, paper(SNOW2));
  rim.position.copy(door.position);
  g.add(rim);
  S.solid({ x, z, r: r + 0.08 });
  S.solid({ x, z: z + r * 0.72 + tl / 2, r: tr + 0.02 });
  return { door: [x, z + r * 0.72 + tl + 0.25], r };
}
/** the doorways of all igloos glow in the evening (one paper for all of them) */
export const iglooGlow = eve => {
  doorGlow.emissiveIntensity = 0.08 + eve * 1.5;
};

/* ---------------- Santa's workshop: red planks, a roof thick with snow, icicles, a wreath, a glowing window, smoke ---------------- */
export function workshop(S, x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  S.root.add(g);
  const W = 3.6,
    D = 2.4,
    H = 2.0,
    RISE = 1.15,
    OV = 0.35,
    wall = paper('#d66a5c', { map: plankMap }),
    half = D / 2 + OV,
    a = Math.atan2(RISE, half),
    L = Math.hypot(half, RISE);
  const box = (w, h, d, col, px, py, pz, to = g) => {
    const m = mesh(new THREE.BoxGeometry(w, h, d), col);
    m.position.set(px, py, pz);
    to.add(m);
    return m;
  };
  box(W, H, D, wall, 0, H / 2, 0);
  for (const sx of [-1, 1]) {
    const gab = card(
      [
        [-D / 2, 0],
        [D / 2, 0],
        [0, (RISE * (D / 2)) / half]
      ],
      0.06,
      wall
    );
    gab.rotation.y = Math.PI / 2;
    gab.position.set((sx * W) / 2, H, 0);
    g.add(gab);
  }
  for (const sz of [1, -1]) {
    const s = new THREE.Group();
    s.position.set(0, H + RISE / 2, (sz * half) / 2);
    s.rotation.x = sz * a;
    g.add(s);
    box(W + 0.5, 0.12, L + 0.04, '#7a4a44', 0, 0, 0, s);
    box(W + 0.42, 0.2, L - 0.06, SNOW, 0, 0.15, -0.02 * sz, s);
  }
  // the snow hanging over the front eave: a strip of card with a scalloped edge (it was a row of balls of snow)
  {
    const pts = [],
      w = W + 0.5,
      n = 11;
    pts.push([w / 2, 0.3], [-w / 2, 0.3]);
    for (let i = 0; i <= n * 4; i++) {
      const t = i / (n * 4),
        k = (i % 4) / 4;
      pts.push([-w / 2 + t * w, -0.04 - Math.sin(k * Math.PI) * (0.1 + ((i >> 2) % 3) * 0.025)]);
    }
    const edge = card(pts, 0.08, paper(SNOW), paper(SNOW2));
    edge.position.set(0, H + 0.04, half + 0.04);
    g.add(edge);
  }
  // icicles under the front eave
  for (let i = 0; i < 11; i++) {
    const l = 0.14 + ((i * 7) % 5) * 0.05,
      ic = mesh(new THREE.ConeGeometry(0.035, l, 6), '#d6ebf4');
    ic.rotation.x = Math.PI;
    ic.position.set(-W / 2 + 0.1 + (i * (W - 0.2)) / 10, H - l / 2 - 0.02, half + 0.02 - 0.1);
    g.add(ic);
  }
  // the door with a wreath, the window
  box(0.85, 1.35, 0.08, '#5f8f6a', -0.75, 0.675, D / 2 + 0.02);
  box(0.08, 0.08, 0.04, '#e6b748', -0.5, 0.66, D / 2 + 0.08);
  {
    // a ring of card with a leafy edge, inside and out
    const ring = (q, d, rev) => {
      const pts = [...Array(24)].map((_, i) => {
        const a = (i / 24) * Math.PI * 2,
          k = q + (i % 2 ? d : 0);
        return [Math.cos(a) * k, Math.sin(a) * k];
      });
      return rev ? pts.reverse() : pts;
    };
    const wr = card(ring(0.25, 0.04), 0.05, paper('#4f7d5c'), paper('#3d6b4c'), [ring(0.11, -0.025, true)]);
    wr.position.set(-0.75, 1.02, D / 2 + 0.08);
    g.add(wr);
    box(0.12, 0.1, 0.05, '#d9534f', -0.75, 0.84, D / 2 + 0.14);
    for (const [bx, by] of [
      [-0.85, 1.12],
      [-0.62, 1.0],
      [-0.8, 0.92],
      [-0.66, 1.17]
    ]) {
      const b = card(circlePts(0.035, 3, 6), 0.03, paper('#d9534f'));
      b.position.set(bx, by, D / 2 + 0.13);
      g.add(b);
    }
  }
  const pane = new THREE.MeshStandardMaterial({
    color: '#4a4a5c',
    emissive: '#ffbf6e',
    emissiveIntensity: 0,
    roughness: 0.6
  });
  {
    const wx = 0.8,
      wy = 1.15;
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.7, 0.05), pane);
    p.position.set(wx, wy, D / 2 + 0.01);
    g.add(p);
    box(0.98, 0.07, 0.07, '#fcf8f1', wx, wy + 0.36, D / 2 + 0.05);
    box(0.98, 0.07, 0.07, '#fcf8f1', wx, wy - 0.36, D / 2 + 0.05);
    box(0.07, 0.76, 0.07, '#fcf8f1', wx - 0.46, wy, D / 2 + 0.05);
    box(0.07, 0.76, 0.07, '#fcf8f1', wx + 0.46, wy, D / 2 + 0.05);
    box(0.06, 0.7, 0.06, '#fcf8f1', wx, wy, D / 2 + 0.05);
    box(0.9, 0.06, 0.06, '#fcf8f1', wx, wy, D / 2 + 0.05);
    box(1.06, 0.1, 0.2, SNOW, wx, wy - 0.42, D / 2 + 0.1);
  }
  // the chimney, and smoke puffing from it
  box(0.46, 1.1, 0.46, '#b65e4f', 1.05, H + 0.9, -0.45);
  box(0.56, 0.14, 0.56, SNOW, 1.05, H + 1.5, -0.45);
  // (puffs of card that turn to the camera, all four one drawing)
  const puffCard = partCard(PUFF_CARD, 0.36);
  const smoke = [0, 1, 2, 3].map(i => {
    const m = puffCard.clone();
    m.castShadow = false;
    m.raycast = () => {};
    m.userData.live = true;
    g.add(m);
    return { m, t: i * 0.9 };
  });
  S.wall(x, z, W / 2 + 0.1, D / 2 + 0.1);
  // the green door is the way into Santa's house (set-kersthuis.js): walking into it, or a tap on the house walks her there and in
  const dx = x - 0.75,
    dz = z + D / 2;
  S.door('kersthuis', [dx - 0.4, dz + 0.05, dx + 0.4, dz + 0.5], [dx, dz + 0.9], [0, -1]).byTap = 0.4;
  const [sx, sz] = S.at([dx, dz + 0.45]);
  S.tap(
    g,
    () => {
      if (S.playing()) return;
      S.sfx.thud();
      setTimeout(() => S.sfx.thud(), 160);
      S.walkThen(sx, sz, () => S.through('kersthuis'), 0.5);
    },
    'werkplaats'
  );
  const light = S.lamp(1, '#ffc98a', 7, 1.5);
  light.position.set(x + 0.8, y + 1.2, z + D / 2 + 0.6);
  return {
    door: [x - 0.75, z + D / 2 + 0.5],
    step({ dt, eve }) {
      pane.emissiveIntensity = 0.15 + eve * 1.6;
      light.intensity = eve * 2.2;
      const [cx, cz] = S.camAt(),
        [ax, az] = S.at([x + 1.05, z - 0.45]),
        turnY = Math.atan2(cx - ax, cz - az) * 0.85;
      for (const p of smoke) {
        p.t += dt;
        if (p.t > 3.6) p.t -= 3.6;
        const k = p.t / 3.6;
        p.m.position.set(1.05 + Math.sin(p.t * 1.3) * 0.15 + k * 0.5, H + 1.5 + k * 1.6, -0.45);
        p.m.scale.setScalar(0.5 + k * 1.3);
        p.m.rotation.y = turnY;
        p.m.visible = k < 0.95;
      }
    }
  };
}

/* ---------------- ice lanterns: a block of ice with a candle in it, lit in the evening ---------------- */
const lanternGlow = new THREE.MeshStandardMaterial({
  color: '#e4f0f6',
  emissive: '#ffc77a',
  emissiveIntensity: 0,
  roughness: 0.5
});
export function iceLantern(S, x, y, z) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.34, 0.3), lanternGlow);
  m.position.set(x, y + 0.17, z);
  m.rotation.y = 0.5;
  m.castShadow = m.receiveShadow = true;
  S.root.add(m);
  const cap = mesh(new THREE.CylinderGeometry(0.12, 0.2, 0.08, 6), SNOW);
  cap.rotation.y = 0.5;
  cap.position.set(x, y + 0.38, z);
  S.root.add(cap);
  S.solid({ x, z, r: 0.2 });
}
export const lanternsLit = (eve, dt) => {
  lanternGlow.emissiveIntensity += ((eve > 0.3 ? 1.4 : 0.22) - lanternGlow.emissiveIntensity) * Math.min(1, dt * 3);
};

/* ---------------- the big Christmas tree ---------------- */
// a card cut from paper (Oscar, 2026-12-01: nothing smooth and round; it was five cones and spheres): five tiers, a gold
// garland, baubles (snowcards.js TREE), turned to the camera. Its lights are glowing dots of card on the garland, a hair in
// front of the drawing, and turn with it; the star on top too
export function christmasTree(S, x, y, z) {
  const { sfx } = S,
    [wx, wz] = S.at([x, z]),
    g = new THREE.Group();
  g.position.set(x, y, z);
  S.root.add(g);
  const TIERS = TREE.TIERS,
    yb = TREE.yb,
    CH = TREE.CH;
  const face = new THREE.Group();
  face.userData.live = true;
  g.add(face);
  const H = TREE.h / 100,
    foot = (TREE.h - TREE.y(0)) / 100,
    pic = standCard(TREE, H);
  // (drawn from the ground line of its own drawing; the whole tree goes up until its lowest paper stands on the snow)
  pic.position.y = -foot - pic.userData.foot;
  face.position.y = foot + pic.userData.foot;
  face.add(pic);
  // the lights: three kinds that take turns, little six-sided dots of glowing card along the garland (one piece per kind)
  const LIGHTS = ['#ffd37a', '#ff9b8a', '#a8e0ff'].map(
    c => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0, roughness: 0.6 })
  );
  {
    const at = [[], [], []];
    let n = 0;
    for (let i = 0; i < TIERS; i++) {
      const m = 9 - i;
      for (let k = 0; k < m; k++) at[n++ % 3].push(TREE.garland(i, (k + 0.5) / m));
    }
    at.forEach((list, j) => {
      const p = [],
        idx = [],
        r = 0.065;
      list.forEach(([lx, ly], q) => {
        const o = p.length / 3;
        p.push(lx, ly + 0.03, 0);
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2;
          p.push(lx + Math.cos(a) * r, ly + 0.03 + Math.sin(a) * r, 0);
          idx.push(o, o + 1 + k, o + 1 + ((k + 1) % 6));
        }
      });
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
      geo.setIndex(idx);
      geo.computeVertexNormals();
      const dots = new THREE.Mesh(geo, LIGHTS[j]);
      dots.position.z = 0.03 + j * 0.002;
      dots.raycast = () => {};
      face.add(dots);
    });
  }
  // presents under it
  for (const [px, pz, w, h, c, rb, a] of [
    [-0.9, 1.1, 0.5, 0.38, '#e98f8f', '#f2c65c', 0.3],
    [0.2, 1.45, 0.42, 0.3, '#9ed9cf', '#f4a6c4', -0.2],
    [0.95, 0.9, 0.56, 0.44, '#bba6ea', '#fcf8f1', 0.5],
    [-0.35, 1.6, 0.3, 0.26, '#f2c65c', '#e0605a', 0.1]
  ]) {
    const b = new THREE.Group();
    b.position.set(px, 0, pz);
    b.rotation.y = a;
    g.add(b);
    const bx = mesh(new THREE.BoxGeometry(w, h, w * 0.9), c);
    bx.position.y = h / 2;
    b.add(bx);
    for (const r of [0, Math.PI / 2]) {
      const st = mesh(new THREE.BoxGeometry(w + 0.02, h + 0.02, 0.08), rb);
      st.position.y = h / 2;
      st.rotation.y = r;
      b.add(st);
    }
    // a bow of card on top
    const bow = card(
      [
        [0, 0],
        [-0.11, 0.07],
        [-0.11, -0.03],
        [0, 0],
        [0.11, -0.03],
        [0.11, 0.07]
      ],
      0.03,
      paper(rb)
    );
    bow.position.y = h + 0.04;
    bow.rotation.y = -a;
    b.add(bow);
  }
  // the star: a live piece of its own, turning slowly when it shines
  const starMat = new THREE.MeshStandardMaterial({
    color: '#f2c65c',
    emissive: '#ffd36b',
    emissiveIntensity: 0,
    roughness: 0.7
  });
  const STAR = [];
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / 5,
      r = i % 2 ? 0.14 : 0.34;
    STAR.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  const star = new THREE.Group();
  star.userData.live = true;
  star.position.set(0, yb(TIERS - 1) + CH + 0.22, 0.04);
  face.add(star);
  {
    const sm = card(STAR, 0.07, starMat, paper('#cf9c35'));
    star.add(sm);
  }
  S.solid({ x, z, r: 1.55 });
  const light = S.lamp(0, '#ffd9a0', 8, 1.4);
  light.position.set(x, y + 2.4, z + 1.8);
  let lit = 0,
    song = null,
    t = 0,
    songs = 0,
    plays = 0,
    night = false;
  const ORDER = ['jingle', 'wish', 'tannenbaum'];
  const play = () => {
    if (song && t < song.dur) return;
    plays++;
    song = bells(S, ORDER[songs++ % ORDER.length]);
    t = 0;
    lit = 1;
    S.confetti(wx, y + 5, wz, ['#f2c65c', '#fcf8f1', '#ffd37a'], 16, S.starGeo, 2.2);
    S.coins.reward('kerstboom', wx, y + 5.2, wz);
  };
  // a snowball against it: the lights flicker, a bauble rings
  let flick = 0;
  tapOr(S, g, play, 'kerstboom', {
    at: () => [wx, y + 2.0, wz + 0.4],
    r: 1.3,
    hit: () => {
      flick = 0.6;
      sfx.note(1568);
      setTimeout(() => sfx.note(2093), 120);
      S.confetti(wx, y + 2.4, wz + 0.9, PUFF, 10, undefined, 1.6);
    }
  });
  return {
    state: () => ({ lit: lit > 0, playing: !!song && t < song.dur, plays }),
    step({ dt, eve, time }) {
      t += dt;
      if (eve > 0.5 && !night) {
        night = true;
        lit = 1;
      } else if (eve < 0.5 && night) {
        night = false;
      }
      const singing = song && t < song.dur;
      if (!singing && !night && lit > 0 && t > (song ? song.dur : 0) + 25) lit = 0; // by day the lights go out again a while after the tune
      let beat = 0;
      if (singing) {
        for (const b of song.beats) if (b <= t) beat++;
      }
      flick = Math.max(0, flick - dt);
      LIGHTS.forEach((m, i) => {
        const want =
          flick > 0
            ? Math.floor(flick * 20 + i) % 2
              ? 2.4
              : 0
            : !lit
              ? 0
              : singing
                ? (beat + i) % 3 === 0
                  ? 3.2
                  : 1.0
                : 1.4 + 0.8 * Math.sin(time * 1.7 + i * 2.1);
        m.emissiveIntensity += (want - m.emissiveIntensity) * Math.min(1, dt * 10);
      });
      starMat.emissiveIntensity +=
        ((lit ? (singing ? 1.6 + Math.sin(time * 8) * 0.4 : 1.2) : 0.05) - starMat.emissiveIntensity) *
        Math.min(1, dt * 6);
      star.rotation.y += dt * (singing ? 2.4 : lit ? 0.5 : 0);
      const [cx, cz] = S.camAt();
      face.rotation.y = Math.atan2(cx - wx, cz - wz) * 0.85;
      light.intensity = lit ? 1.0 + eve * 1.6 : 0;
    }
  };
}

/* ---------------- the snowman she builds ---------------- */
// a small ball lies there to begin with. Every tap: the next piece. The finished one's hat flies off when a snowball hits it
export function snowman(S, x, y, z) {
  const { girl, sfx } = S,
    [wx, wz] = S.at([x, z]),
    g = new THREE.Group();
  g.position.set(x, y, z);
  S.root.add(g);
  // every piece is a card cut from paper (snowcards.js MAN_*), all on one frame so they lie on each other exactly, a hair
  // apart; they turn to the camera together (Oscar, 2026-12-01: nothing smooth and round; it was spheres and a cone)
  const face = new THREE.Group();
  face.userData.live = true;
  g.add(face);
  const FH = MAN.h / 100,
    // (the rim of the lowest ball lies under the ground line of the drawing: all of him goes up by that)
    FOOT = MAN.foot / 100 - 0.06;
  let dz = 0;
  /** a piece: a card in a group at its own middle (cy high), so it grows from there */
  const part = (D, cy) => {
    const p = new THREE.Group();
    p.userData.live = true;
    p.visible = false;
    p.position.set(0, cy, dz);
    dz += 0.012;
    const m = partCard(D, FH);
    m.position.y = -FOOT - cy;
    p.add(m);
    face.add(p);
    return p;
  };
  const seed = part(MAN_SEED, 0.15);
  const parts = [
    part(MAN_BIG, 0.44),
    part(MAN_MID, 1.1),
    part(MAN_HEAD, 1.6),
    part(MAN_FACE, 1.35),
    part(MAN_ARMS, 1.3)
  ];
  seed.visible = true;
  // the hat: its own card, so it can fly off
  const hat = new THREE.Group();
  hat.userData.live = true;
  hat.visible = false;
  face.add(hat);
  {
    const m = partCard(MAN_HAT, MAN_HAT.h / 100);
    m.position.y = -MAN_HAT.foot / 100;
    hat.add(m);
  }
  const HAT0 = [0, 1.83, dz + 0.01],
    STAGES = parts.length + 1;
  hat.position.set(...HAT0);
  hat.rotation.z = -0.12;
  S.solid({ x, z, r: 0.55 });
  let stage = 0,
    built = 0,
    t = -1,
    job = null,
    wig = 0,
    grow = null,
    fly = null,
    off = 0,
    knocks = 0,
    back = -1,
    home = -1,
    from = null;
  const show = () => {
    seed.visible = stage === 0;
    parts.forEach((p, i) => {
      p.visible = i < stage;
    });
    hat.visible = stage >= STAGES;
  };
  show();
  const puff = (py, n = 10) => S.confetti(wx, y + py, wz + 0.2, PUFF, n, undefined, 1.8);
  const tapped = () => {
    if (S.playing() || t >= 0) return;
    S.walkThen(
      wx + 1.05,
      wz + 0.55,
      () => {
        if (t >= 0) return;
        girl.view = 'side';
        girl.face = -1;
        job = stage < STAGES ? 'build' : 'hug';
        t = 0;
        girl.hopV = job === 'build' ? 1.4 : 2.6;
        sfx.hop();
      },
      1.3
    );
  };
  tapOr(S, g, tapped, 'sneeuwpop', {
    at: () => [wx, y + (stage >= 3 ? 1.6 : stage ? 0.5 : 0.2), wz],
    r: 0.3,
    hit: yy => me.hit(yy)
  });
  const me = {
    state: () => ({
      stage,
      done: stage >= STAGES,
      built,
      knocks,
      hat: fly ? 'flying' : off || home >= 0 ? 'off' : stage >= STAGES ? 'on' : 'none'
    }),
    /** where a snowball can hit it (the world's measure): its balls as spheres */
    spheres: () =>
      [
        [0.5, 0.44],
        [0.36, 1.1],
        [0.27, 1.6],
        [0.24, 1.86]
      ]
        .slice(0, Math.min(stage, 3) + (stage >= STAGES && !fly && !off && home < 0 ? 1 : 0))
        .map(([r, py]) => [wx, y + py, wz, r]),
    hit(py) {
      wig = 1;
      puff(Math.max(0.3, py - y), 12);
      if (stage >= STAGES && !fly && !off && home < 0) {
        knocks++;
        fly = {
          x: 0,
          y: HAT0[1],
          z: HAT0[2],
          vx: (Math.random() < 0.5 ? -1 : 1) * (0.9 + Math.random() * 0.6),
          vy: 4.2,
          vz: 0.6,
          spin: (Math.random() - 0.5) * 14
        };
        sfx.boing();
      } else sfx.thud();
    },
    step({ dt }) {
      {
        const [cx, cz] = S.camAt();
        face.rotation.y = Math.atan2(cx - wx, cz - wz) * 0.85;
      }
      if (t >= 0) {
        t += dt;
        if (job === 'build' && t > 0.35) {
          t = -1;
          stage++;
          built++;
          show();
          const p = stage < STAGES ? parts[stage - 1] : hat;
          grow = { p, k: 0 };
          puff(stage < 3 ? 0.3 : 1.2, 9);
          if (stage === STAGES) {
            sfx.chime();
            jingle(S, 8);
            S.confetti(wx, y + 2.2, wz, ['#e0605a', '#f2c65c', '#9ed9cf', '#fcf8f1'], 18, S.starGeo, 2.4);
            S.coins.reward('sneeuwpop', wx, y + 2.4, wz);
          } else sfx.thud();
        } else if (job === 'hug' && t > 0.3) {
          t = -1;
          wig = 1;
          sfx.boing();
          jingle(S, 4);
          if (!fly && !off && home < 0) back = 0;
        }
      }
      if (grow) {
        grow.k = Math.min(1, grow.k + dt / 0.32);
        const k = grow.k,
          s = k < 1 ? 0.4 + 0.75 * k - 0.15 * Math.sin(k * Math.PI) : 1;
        grow.p.scale.setScalar(s);
        if (k >= 1) {
          grow.p.scale.setScalar(1);
          grow = null;
        }
      }
      if (wig > 0) {
        wig = Math.max(0, wig - dt * 1.4);
        g.rotation.z = Math.sin(wig * 22) * 0.07 * wig;
      }
      if (back >= 0 && !fly && !off && home < 0) {
        back += dt;
        hat.position.y = HAT0[1] + Math.sin(Math.min(1, back / 0.45) * Math.PI) * 0.35;
        if (back > 0.45) {
          back = -1;
          hat.position.y = HAT0[1];
        }
      }
      if (fly) {
        const f = fly;
        f.vy -= G * dt;
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        f.z += f.vz * dt;
        hat.rotation.z += f.spin * dt;
        if (f.y <= 0.02 && f.vy < 0) {
          if (f.vy < -3) {
            f.vy *= -0.35;
            f.vx *= 0.5;
            f.vz *= 0.5;
            f.spin *= 0.4;
            sfx.thud();
          } else {
            f.y = 0.02;
            fly = null;
            off = 2.0;
            hat.rotation.z = 0;
          }
        }
        hat.position.set(f.x, f.y, f.z);
        return;
      }
      // lying in the snow a moment; then, in a hop, back onto its head
      if (off > 0) {
        off -= dt;
        if (off <= 0) {
          off = 0;
          home = 0;
          from = hat.position.clone();
        }
      }
      if (home >= 0) {
        home += dt;
        const k = Math.min(1, home / 0.55);
        hat.position.set(
          from.x + (HAT0[0] - from.x) * k,
          from.y + (HAT0[1] - from.y) * k + Math.sin(k * Math.PI) * 0.9,
          from.z + (HAT0[2] - from.z) * k
        );
        hat.rotation.z = -0.12 * k + (1 - k) * 6.283 * k;
        if (k >= 1) {
          home = -1;
          hat.rotation.z = -0.12;
          sfx.boing();
          wig = 0.6;
        }
      }
    }
  };
  return me;
}

/* ---------------- snowballs ---------------- */
// `targets()`: what a snowball can hit, each { at(): [x, y, z] in the world, r, hit(y), duck?(ball) }
export function snowballs(S, x, y, z, targets, extent) {
  const { girl, sfx } = S,
    [wx, wz] = S.at([x, z]),
    me = {};
  // the heap: a pile of snow with a few balls ready on top
  const heap = new THREE.Group();
  heap.position.set(x, y, z);
  S.root.add(heap);
  // (mounds folded from card, six-sided, and the balls ready on top a card of their own: nothing smooth and round)
  // (the same paper as the drifts': one sheet)
  const mound = paper('#eef3f8', { map: snowMap, extra: { flatShading: true } });
  for (const [hx, hz, r, s, a] of [
    [0, 0, 0.62, 0.55, 0.2],
    [-0.45, 0.2, 0.42, 0.5, 0.9],
    [0.42, 0.12, 0.38, 0.55, 0.5],
    [0.05, -0.32, 0.4, 0.6, 1.3]
  ]) {
    const m = mesh(new THREE.SphereGeometry(r, 6, 2, 0, Math.PI * 2, 0, Math.PI / 2), mound);
    m.scale.y = s;
    m.rotation.y = a;
    m.position.set(hx, 0, hz);
    heap.add(m);
  }
  const pile = new THREE.Group();
  pile.position.set(0.05, 0.16, 0.32);
  pile.userData.live = true;
  pile.add(partCard(BALLS, BALLS.size));
  heap.add(pile);
  S.solid({ x, z, r: 0.7 });
  // two snowballs: one in her hands while the other flies
  const balls = [0, 1].map(i => {
    const f = S.figure('sneeuwbal' + (i || ''), CARDS5.sneeuwbal);
    f.g.visible = false;
    const b = { f, fly: null };
    f.onTap = () => {
      if (held === b) throwAt(girl.x + girl.face * 4, 0.1, girl.z + 0.3);
    };
    return b;
  });
  let held = null,
    made = 0,
    thrown = 0,
    hits = 0,
    scoop = -1,
    again = -1,
    aimed = null;
  // the finger's place on the snow while she holds one: a sheet nobody sees, over the whole island, there only then (a
  // second little sheet far above keeps its middle out of the way of the controller's nearest-thing and the near-miss finder)
  const field = new THREE.Group();
  field.userData.live = true;
  field.visible = false;
  S.root.add(field);
  {
    const inv = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }),
      [x0, z0, x1, z1] = extent;
    const p = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), inv);
    p.rotation.x = -Math.PI / 2;
    p.position.set((x0 + x1) / 2, y + 0.06, (z0 + z1) / 2);
    p.castShadow = p.receiveShadow = false;
    field.add(p);
    const q = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.1), inv);
    q.rotation.x = -Math.PI / 2;
    q.position.set((x0 + x1) / 2, 400, (z0 + z1) / 2);
    field.add(q);
  }
  const drop = () => {
    if (!held) return;
    const b = held;
    held = null;
    S.hands.free(me);
    field.visible = false;
    girl.poseName = null;
    b.f.g.visible = false;
    S.confetti(girl.x + girl.face * 0.3, girl.y + 0.3, girl.z + 0.1, PUFF, 7, undefined, 1.2);
    sfx.rustle();
  };
  const take = () => {
    const b = balls.find(q => !q.fly && q !== held);
    if (!b) return;
    S.hands.take(me, drop);
    held = b;
    made++;
    b.f.g.visible = true;
    field.visible = true;
    sfx.hop();
    sisCome();
  };
  const make = () => {
    if (held || scoop >= 0 || S.playing()) return;
    S.walkThen(
      wx + 0.95,
      wz + 0.7,
      () => {
        if (held || S.playing()) return;
        scoop = 0;
        girl.face = -1;
        girl.view = 'side';
        S.confetti(wx + 0.5, y + 0.2, wz + 0.5, PUFF, 6, undefined, 1.2);
        sfx.pack();
      },
      1.2
    );
  };
  /** throw what she holds at a spot in the world (as high as `ty`); `who`: a target that was aimed at */
  const throwAt = (tx, ty, tz, who = null) => {
    if (!held || S.playing()) return false;
    const b = held;
    held = null;
    S.hands.free(me);
    field.visible = false;
    thrown++;
    const h = S.hand(),
      sx = h.x,
      sy = h.y + 0.15,
      sz = h.z;
    let dx = tx - sx,
      dz = tz - sz,
      d = Math.hypot(dx, dz);
    if (d > 9) {
      tx = sx + (dx / d) * 9;
      tz = sz + (dz / d) * 9;
      dx = tx - sx;
      dz = tz - sz;
      d = 9;
      ty = (S.heightAt(tx, tz) ?? 0) + 0.1;
    }
    const T = 0.42 + d * 0.055;
    b.fly = {
      x: sx,
      y: sy,
      z: sz,
      vx: dx / T,
      vz: dz / T,
      vy: (ty - sy + 0.5 * G * T * T) / T,
      t: 0,
      T,
      who,
      ducked: new Set()
    };
    if (Math.abs(dx) > 0.1) girl.face = Math.sign(dx);
    girl.view = 'side';
    girl.poseName = 'up';
    again = 0;
    aimed = who;
    sfx.swish(3);
    if (mine(S, sis) && sis.owe < 0) sis.owe = 1.0 + T; // (her sister answers it, once it has come down)
    return true;
  };
  me.throwAt = throwAt;
  thrower = { holding: () => !!held, throwAt };
  /* her sister (Oscar: "more moments where both girls are doing something"): the first snowball she makes, and her sister
     comes running from the side and stands a little way off across the snow. She scoops one of her own, and every ball
     thrown, at her or anywhere, she answers with one back (a moment later, at where the girl stands then: walking on is
     ducking). Hit, she plops down in the snow and giggles; now and then she hops out of the way. Nobody throws for a while,
     or the girl leaves the island, and she runs home */
  const sis = {
    mode: null,
    t: 0,
    owe: -1,
    idle: 0,
    near: 0,
    ducks: 0,
    hits: 0,
    hitHer: 0,
    throws: 0,
    held: false,
    fly: null
  };
  const STAND = S.at([x + 4.3, z + 0.9]),
    FROM = S.at([x + 10.5, z + 1.4]);
  const sisBall = S.figure('sneeuwbal-zus', CARDS5.sneeuwbal);
  sisBall.g.visible = false;
  const zz = () => S.zus();
  const sisFace = () => {
    const zs = zz();
    zs.view = 'side';
    zs.face = Math.sign(girl.x - zs.x) || -1;
  };
  const sisCome = () => {
    if (mine(S, sis)) return;
    const zs = come(S, sis, FROM);
    if (!zs) return;
    sis.mode = 'come';
    sis.t = 0;
    sis.idle = 0;
    sis.owe = -1;
    sis.held = false;
    zs.onTap = () => {
      zs.hopV = 2.6;
      sfx.giggle();
    };
  };
  const sisHit = () => {
    const zs = zz();
    sis.hits++;
    sis.held = false;
    sis.mode = 'plop';
    sis.t = 0;
    zs.poseName = 'sit';
    zs.hopV = 1.6;
    sfx.giggle();
    if (sis.owe < 0) sis.owe = 0.9;
  };
  const sisDuck = () => {
    if (sis.mode !== 'ready' && sis.mode !== 'scoop') return false;
    if (++sis.near % 3) return false;
    sis.ducks++;
    const zs = zz();
    zs.hopV = 3.4;
    sis.dodge = { t: 0, dx: (zs.z > STAND[1] ? -1 : 1) * 0.5 };
    sfx.hop();
    return true;
  };
  const sisT = {
    f: null,
    at: () => {
      const zs = zz();
      return [zs.x, (zs.y || 0) + zs.H * 0.5 + (zs.hop || 0), zs.z];
    },
    r: 0.5,
    hit: () => sisHit(),
    duck: () => sisDuck()
  };
  const allTargets = () => {
    if (!mine(S, sis) || sis.mode === 'come') return targets();
    sisT.f = zz();
    return [...targets(), sisT];
  };
  const sisThrow = () => {
    const zs = zz(),
      h = S.hand(zs),
      sx = h.x,
      sy = h.y + 0.15,
      sz = h.z,
      aimX = girl.x + Math.sin(sis.throws * 2.3) * 0.35,
      aimZ = girl.z + 0.05,
      ty = (girl.y || 0) + girl.H * 0.5;
    const dx = aimX - sx,
      dz = aimZ - sz,
      d = Math.hypot(dx, dz),
      T = 0.5 + d * 0.06;
    sis.fly = { x: sx, y: sy, z: sz, vx: dx / T, vz: dz / T, vy: (ty - sy + 0.5 * G * T * T) / T, t: 0 };
    sis.held = false;
    sis.throws++;
    sisFace();
    zs.poseName = 'up';
    sis.mode = 'throw';
    sis.t = 0;
    sfx.swish(3);
  };
  const stepSis = dt => {
    const zs = zz();
    if (sis.fly) {
      const q = sis.fly;
      q.t += dt;
      q.vy -= G * dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.z += q.vz * dt;
      sisBall.x = q.x;
      sisBall.z = q.z;
      sisBall.floatY = sisBall.y = q.y - sisBall.H * 0.5;
      sisBall.g.visible = true;
      sisBall.tilt = (sisBall.tilt || 0) + dt * 9;
      const gy = (girl.y || 0) + girl.H * 0.5 + (girl.hop || 0),
        ground = S.heightAt(q.x, q.z);
      if (Math.hypot(q.x - girl.x, q.y - gy, q.z - girl.z) < 0.5 && !S.playing()) {
        sis.fly = null;
        sisBall.g.visible = false;
        sis.hitHer++;
        girl.hopV = 2.8;
        S.confetti(q.x, q.y, q.z, PUFF, 14, undefined, 2.4);
        sfx.snowhit();
        sfx.giggle();
      } else if ((ground !== null && q.y <= ground + 0.08) || q.y < -1.2 || q.t > 4) {
        sis.fly = null;
        sisBall.g.visible = false;
        if (ground === null) sfx.splash();
        else splat(q.x, ground, q.z);
      }
    } else sisBall.g.visible = sis.held && mine(S, sis);
    if (!mine(S, sis)) {
      if (sis.mode) {
        sis.mode = null;
        sis.held = false;
      }
      return;
    }
    sis.t += dt;
    if (sis.dodge) {
      const q = sis.dodge;
      q.t += dt;
      const st = Math.min(dt, Math.max(0, 0.35 - (q.t - dt))) / 0.35;
      zs.z += q.dx * st;
      if (q.t > 0.35) sis.dodge = null;
    }
    if (sis.mode === 'come') {
      if (run(zs, STAND[0], STAND[1], dt)) {
        sis.mode = 'scoop';
        sis.t = 0;
      }
      return;
    }
    if (sis.mode === 'plop') {
      zs.poseName = 'sit';
      if (sis.t > 1.0) {
        zs.poseName = null;
        zs.hopV = 2.2;
        sis.mode = 'scoop';
        sis.t = 0;
      }
      return;
    }
    if (sis.mode === 'scoop') {
      sisFace();
      zs.poseName = 'sit';
      if (sis.t > 0.5) {
        zs.poseName = null;
        sis.held = true;
        sis.mode = 'ready';
        sis.t = 0;
        sfx.rustle();
      }
      return;
    }
    if (sis.mode === 'throw') {
      if (sis.t > 0.3) {
        zs.poseName = null;
        sis.mode = 'scoop';
        sis.t = 0;
      }
      return;
    }
    if (sis.mode === 'ready') {
      sisFace();
      zs.poseName = 'hold';
      const h = S.hand(zs);
      sisBall.x = h.x + zs.face * 0.06;
      sisBall.z = h.z + 0.16;
      sisBall.floatY = sisBall.y = h.y - sisBall.H * 0.5;
      sisBall.face = 1;
      if (sis.owe >= 0) {
        sis.owe -= dt;
        if (sis.owe <= 0) {
          if (sis.fly) sis.owe = 0.2;
          else {
            sis.owe = -1;
            if (Math.hypot(girl.x - zs.x, girl.z - zs.z) < 9) sisThrow();
          }
        }
      }
      sis.idle = held || balls.some(b => b.fly) ? 0 : sis.idle + dt;
      if (sis.idle > 22) {
        sis.held = false;
        zs.poseName = null;
        sis.mode = null;
        home(S, sis, 1);
      }
    }
  };
  S.tap(
    heap,
    () => {
      if (held) throwAt(wx, y + 0.5, wz);
      else make();
    },
    'sneeuwhoop'
  );
  S.tap(field, hit => {
    if (!held) return;
    if (hit && hit.point) throwAt(hit.point.x, (S.heightAt(hit.point.x, hit.point.z) ?? 0) + 0.12, hit.point.z);
    else throwAt(girl.x + girl.face * 4, 0.1, girl.z);
  });
  // a tap on anybody while she holds one: thrown at them
  S.offer(to => {
    if (!held) return null;
    const tg = allTargets().find(q => q.f === to);
    throwAt(to.x, (to.y || 0) + to.H * 0.55, to.z, tg || null);
    return 'sneeuwbal';
  });
  const splats = [];
  const splat = (px, py, pz) => {
    S.confetti(px, py + 0.1, pz, PUFF, 12, undefined, 2.2);
    sfx.snowhit();
    const h = S.heightAt(px, pz);
    if (h === null || Math.abs(h - py) > 0.3) return;
    const m = new THREE.Mesh(new THREE.CircleGeometry(0.22, 10), paper('#ffffff'));
    m.rotation.x = -Math.PI / 2;
    m.position.set(px - S.at([0, 0])[0], h + 0.02, pz - S.at([0, 0])[1]);
    m.receiveShadow = true;
    m.userData.live = true;
    S.root.add(m);
    splats.push({ m, t: 0 });
    if (splats.length > 8) {
      const o = splats.shift();
      S.root.remove(o.m);
      o.m.geometry.dispose();
    }
  };
  return {
    throwAt,
    holding: () => !!held,
    state: () => ({
      held: !!held,
      made,
      thrown,
      hits,
      flying: balls.filter(b => b.fly).length,
      field: field.visible,
      ball: held ? [held.f.x, held.f.y + held.f.H / 2, held.f.z] : null,
      sister: {
        here: mine(S, sis),
        mode: sis.mode,
        held: sis.held,
        throws: sis.throws,
        hit: sis.hits,
        hitHer: sis.hitHer,
        ducks: sis.ducks,
        at: S.zus() ? [+S.zus().x.toFixed(2), +S.zus().z.toFixed(2)] : null
      }
    }),
    step({ dt }) {
      {
        const [cx, cz] = S.camAt();
        pile.rotation.y = Math.atan2(cx - wx, cz - wz) * 0.85;
      }
      stepSis(dt);
      if (scoop >= 0) {
        scoop += dt;
        girl.poseName = 'sit';
        if (scoop > 0.45) {
          scoop = -1;
          girl.poseName = null;
          take();
        }
      }
      if (held && S.where() !== 'sneeuw' && !S.playing()) drop(); // (carried off the island, by the sleigh: it melts away)
      if (held) {
        if (!S.playing()) {
          if (again < 0 || again > 0.25) girl.poseName = 'hold';
          const h = S.hand();
          held.f.x = h.x + girl.face * 0.06;
          held.f.z = h.z + 0.16;
          held.f.floatY = held.f.y = h.y - held.f.H * 0.5;
          held.f.face = 1;
          held.f.g.visible = true;
        } else held.f.g.visible = false;
      }
      if (again >= 0) {
        again += dt;
        if (again > 0.28 && girl.poseName === 'up') girl.poseName = null;
        // still by the heap: she makes the next one by herself
        if (again > 0.55) {
          again = -1;
          if (!held && !S.playing() && Math.hypot(girl.x - wx, girl.z - wz) < 1.9) {
            scoop = 0;
            sfx.rustle();
          }
        }
      }
      for (const b of balls) {
        const q = b.fly;
        if (!q) continue;
        q.t += dt;
        q.vy -= G * dt;
        q.x += q.vx * dt;
        q.y += q.vy * dt;
        q.z += q.vz * dt;
        b.f.x = q.x;
        b.f.z = q.z;
        b.f.floatY = b.f.y = q.y - b.f.H * 0.5;
        b.f.g.visible = true;
        b.f.tilt = (b.f.tilt || 0) + dt * 9;
        let hit = null;
        for (const tg of q.who && q.who.at && !q.who.f ? [...allTargets(), q.who] : allTargets()) {
          const [tx, ty, tz] = tg.at(),
            dd = Math.hypot(q.x - tx, q.y - ty, q.z - tz);
          if (tg.duck && !q.ducked.has(tg.f) && Math.hypot(q.x - tx, q.z - tz) < 2.2 && q.vy < 3) {
            q.ducked.add(tg.f);
            if (tg.duck()) continue;
          }
          if (dd < tg.r) {
            hit = tg;
            break;
          }
        }
        const ground = S.heightAt(q.x, q.z);
        if (hit) {
          b.fly = null;
          b.f.g.visible = false;
          hits++;
          hit.hit(q.y);
          S.confetti(q.x, q.y, q.z, PUFF, 14, undefined, 2.4);
          sfx.snowhit();
          continue;
        }
        if ((ground !== null && q.y <= ground + 0.08) || q.y < -1.2 || q.t > 4) {
          b.fly = null;
          b.f.g.visible = false;
          if (ground === null) {
            sfx.splash();
            S.confetti(q.x, -0.5, q.z, ['#cfeaf0', '#f6efe2'], 8, undefined, 1.6);
          } else splat(q.x, ground, q.z);
        }
      }
    }
  };
}

/* ---------------- Santa, and the present he gives ---------------- */
export function santa(S, x, z) {
  const { girl, uni, sfx } = S,
    f = S.figure('kerstman', CARDS5.kerstman),
    [wx, wz] = S.at([x, z]);
  f.x = wx;
  f.z = wz;
  f.face = 1;
  S.solid({ x, z, r: 0.5 });
  const red = (g, x, y, r) => {
    piece(g, '#f52340', E(x, y, r, r));
    ink(g, '#fffaf1', E(x - r * 0.32, y - r * 0.35, r * 0.28, r * 0.28));
  };
  const clue = bubbleOver(
    S,
    'missing-nose',
    {
      w: 340,
      h: 264,
      frames: 1,
      draw(g) {
        CARDS5.rendier.draw(g, 0);
        for (let i = 0; i < 12; i++) {
          const a = (i * Math.PI) / 6;
          ink(g, '#dc2946', E(222 + 21 * Math.cos(a), 132 + 21 * Math.sin(a), 3, 3));
        }
        red(g, 294, 130, 32);
      }
    },
    0,
    1.65
  );
  const hint = bubbleOver(
    S,
    'penguin-nose',
    {
      ...CARDS5.pinguin,
      draw(g) {
        CARDS5.pinguin.draw(g, 0);
        red(g, 150, 155, 25);
      }
    },
    0,
    1.45
  );
  const ride = bubbleOver(S, 'ride-home', CARDS5.slee, 1, 1.35);
  const nose = S.figure('rode-neus', {
    w: 100,
    h: 100,
    frames: 1,
    size: 0.62,
    thing: true,
    draw(g) {
      red(g, 50, 50, 42);
    }
  });
  const chickHint = bubbleOver(S, 'find-chick', CARDS5.pinguinkuiken, 3, 1.15);
  nose.g.visible = false;
  let delay = 0,
    reveal = null;
  function penguin(f, chick) {
    if (S.gear.santaQuest !== 'search' || reveal) return;
    if (!chick) {
      chickHint.show(2.6, f);
      return;
    }
    chickHint.hide();
    reveal = { x: f.x, z: f.z, side: f.face, t: 0 };
    jingle(S, 3);
  }
  nose.onTap = () => {
    if (!reveal || reveal.t < 0.6 || S.playing()) return;
    S.walkThen(
      nose.x,
      nose.z,
      () => {
        if (S.gear.santaQuest !== 'search') return;
        S.gear.santaQuest = 'ready';
        reveal = null;
        nose.g.visible = false;
        S.confetti(nose.x, nose.y + 0.3, nose.z, ['#ff3448', '#fff5dc', '#ffce46'], 18, S.starGeo, 2);
        jingle(S, 6);
        ride.show(3, girl);
        S.save();
      },
      1.3
    );
  };
  const box = S.figure('cadeau', CARDS5.cadeau),
    toy = S.figure('verrassing', CARDS5.verrassing);
  box.g.visible = toy.g.visible = false;
  const me = {};
  let mode = null,
    t = 0,
    held = false,
    given = 0,
    opened = 0,
    laughs = 0,
    open = null,
    away = false;
  const paper0 = () => (given - 1) % 3;
  /** open the present where it is: the lid flies, sparkles, and what is inside pops up */
  const unwrap = (px, pz, py) => {
    held = false;
    girl.poseName = null;
    opened++;
    box.x = px;
    box.z = pz;
    box.floatY = box.y = py;
    box.face = 1;
    box.setFrame(paper0() * 2 + 1);
    box.g.visible = true;
    toy.setFrame((opened - 1) % 3);
    toy.x = px;
    toy.z = pz + 0.03;
    toy.floatY = toy.y = py + 0.1;
    toy.face = 1;
    toy.g.visible = true;
    toy.hopV = 4.2;
    open = { t: 0 };
    sfx.tearOpen();
    sfx.boing();
    setTimeout(() => sfx.chime(), 200);
    S.confetti(px, py + 0.5, pz, ['#f2c65c', '#f4a6c4', '#9ed9cf', '#fcf8f1'], 18, S.starGeo, 2.6);
    S.coins.reward('kerstcadeau', px, py + 1.2, pz);
  };
  const openHere = () => unwrap(girl.x + girl.face * 0.55, girl.z + 0.12, girl.y);
  box.onTap = () => {
    if (held && !S.playing()) {
      S.hands.free(me);
      openHere();
    }
  }; // (a finger on the box in her hands opens it too)
  S.offer(
    to => {
      if (!held || to !== uni) return null;
      S.hands.free(me);
      uni.hopV = 3;
      sfx.neigh();
      unwrap(uni.x + uni.face * 0.7, uni.z + 0.15, uni.y || 0);
      return 'cadeau';
    },
    to => (held && to === uni ? 'cadeau' : null)
  );
  f.onTap = () => {
    if (S.playing() || mode || away) return;
    if (held) {
      mode = 'laugh';
      t = 0;
      laughs++;
      hoho(S);
      return;
    }
    S.walkThen(
      wx + 1.35,
      wz + 0.55,
      () => {
        if (mode) return;
        girl.face = -1;
        girl.view = 'side';
        mode = 'laugh';
        t = 0;
        laughs++;
        hoho(S);
        jingle(S, 5);
        if (!S.gear.santaQuest || S.gear.santaQuest === 'search') {
          S.gear.santaQuest = 'search';
          clue.show(2.6, f);
          delay = 2.65;
          S.save();
        } else if (S.gear.santaQuest === 'ready') ride.show(3, f);
      },
      1.0
    );
  };
  f.act = () => f.setFrame(mode === 'laugh' ? 1 : mode === 'give' ? 2 : mode === 'wave' ? 3 : 0);
  return {
    f,
    penguin,
    state: () => ({ revealed: !!reveal, mode, held, given, opened, laughs, frame: f.frame, away }),
    holding: () => held,
    /** a snowball hit him: he laughs */
    hit() {
      if (away) return;
      mode = 'laugh';
      t = 0.2;
      laughs++;
      f.hopV = 2;
      hoho(S);
    },
    away(on) {
      away = on;
      f.g.visible = !on;
    },
    step({ dt }) {
      clue.step(dt);
      hint.step(dt);
      ride.step(dt);
      if (delay > 0 && (delay -= dt) <= 0 && S.gear.santaQuest === 'search') hint.show(3, f);
      chickHint.step(dt);
      nose.g.visible = !!reveal;
      if (reveal) {
        reveal.t += dt;
        const u = Math.min(1, reveal.t / 0.6);
        nose.x = reveal.x + reveal.side * 0.65 * u;
        nose.z = reveal.z + 0.85 * u;
        const floor = S.heightAt(nose.x, nose.z) ?? 0;
        nose.floatY = nose.y = floor + 0.3 * (1 - u) + 3.6 * u * (1 - u);
      }
      if (mode) {
        t += dt;
        if (mode === 'laugh' && t > 1.3) {
          if (
            S.gear.santaQuest !== 'search' &&
            S.gear.santaQuest !== 'ready' &&
            !held &&
            Math.hypot(girl.x - wx, girl.z - wz) < 2.2 &&
            !open
          ) {
            mode = 'give';
            t = 0;
            sfx.peep();
            given++;
            box.setFrame(paper0() * 2);
            box.g.visible = true;
          } else mode = null;
        } else if (mode === 'give' && t > 0.7) {
          mode = 'wave';
          t = 0;
          held = true;
          S.hands.take(me, openHere);
          sfx.hop();
        } else if (mode === 'wave' && t > 1.4) mode = null;
      }
      if (mode === 'give') {
        box.x = f.x + f.W * 0.42;
        box.z = f.z + 0.05;
        box.floatY = box.y = (f.y || 0) + f.H * 0.38;
        box.face = 1;
        box.g.visible = true;
      } else if (held) {
        if (!S.playing()) {
          girl.poseName = 'hold';
          const h = S.hand();
          box.x = h.x + girl.face * 0.04;
          box.z = h.z + 0.05;
          box.floatY = box.y = h.y - box.H * 0.55;
          box.face = 1;
          box.g.visible = true;
        } else box.g.visible = false;
      } else if (open) {
        open.t += dt;
        if (open.t > 3.2) {
          open = null;
          box.g.visible = toy.g.visible = false;
          S.confetti(box.x, box.y + 0.3, box.z, PUFF, 10, undefined, 1.4);
        }
      } else if (mode !== 'give') box.g.visible = false;
    }
  };
}

/* ---------------- penguins ---------------- */
// `area`: where they wander (the set's measure, [x0, z0, x1, z1]); `pond`: the ice (the world's measure); `door`: the big
// igloo's doorway (the set's measure), where the mother and her chick go in and out
export function penguins(S, area, pond, door, slideFrom, onSearch) {
  const { sfx } = S,
    at = p => S.at(p),
    R = rng(951);
  const inArea = () => at([area[0] + R() * (area[2] - area[0]), area[1] + R() * (area[3] - area[1])]);
  const make = (name, spec, kind) => {
    const f = S.figure(name, spec),
      [x, z] = inArea();
    f.x = x;
    f.z = z;
    f.face = R() < 0.5 ? 1 : -1;
    const p = {
      f,
      kind,
      mode: 'wait',
      t: R() * 2,
      goal: null,
      vx: 0,
      vz: 0,
      step: 0,
      flaps: 0,
      slides: 0,
      ducks: 0,
      inside: false,
      wait: 1 + R() * 3,
      next: 6 + R() * 10
    };
    f.act = tick =>
      f.setFrame(
        jokes.frame(p) ??
          (p.mode === 'flap'
            ? 3
            : p.mode === 'slide'
              ? 4
              : p.mode === 'duck'
                ? 5
                : f.walking
                  ? 1 + (Math.floor(tick / 2) % 2)
                  : 0)
      );
    f.relocate = () => jokes.drop(p);
    // (what each does of its own: snow-jokes.js. While she looks for the red nose they flap, all of them, and the chick has it)
    f.onTap = () => {
      if (p.inside) return;
      if (S.gear.santaQuest !== 'search' && jokes.tap(p)) return;
      p.flap();
    };
    p.flap = () => {
      if (p.inside || p.joke || p.mode === 'flap') return;
      p.mode = 'flap';
      p.t = 0;
      p.flaps++;
      onSearch(f, kind === 'chick');
      f.hopV = 2.4;
      kind === 'chick' ? sfx.penguinChick() : sfx.penguin();
      S.confetti(f.x, (f.y || 0) + 0.5, f.z, PUFF, 6, undefined, 1.4);
    };
    return p;
  };
  const flock = [
    make('pinguin', CARDS5.pinguin, 'slider'),
    make('pinguin2', CARDS5.pinguin, 'slider'),
    make('pinguin3', CARDS5.pinguin, 'slider'),
    make('pinguin4', CARDS5.pinguin, 'mother'),
    make('pinguinkuiken', CARDS5.pinguinkuiken, 'chick')
  ];
  // (for the man who hides among them, watcher.js: who is outdoors and on the snow, and the ground they wander on)
  S.shared.penguins = {
    flock: () => flock.filter(p => !p.inside && !p.joke && p.f.g.visible && ['wait', 'walk'].includes(p.mode)).map(p => p.f),
    area: [...at([area[0], area[1]]), ...at([area[2], area[3]])]
  };
  const mother = flock[3],
    chick = flock[4],
    // (a hand's breadth further out than the doorway: right in it they stood inside the wall, and never got away)
    [dx0, dz0] = at([door[0], door[1] + 0.14]);
  flock[1].next = 2.5; // (one of them goes for a slide soon after she comes)
  const onIce = (x, z) => inPoly(pond, x, z);
  const walkTo = (p, tx, tz, dt, v = 0.65) => {
    const f = p.f,
      dx = tx - f.x,
      dz = tz - f.z,
      d = Math.hypot(dx, dz);
    if (d < 0.12) {
      f.walking = false;
      return true;
    }
    const s = Math.min(d, v * dt);
    f.walking = S.move(f, (dx / d) * s, (dz / d) * s);
    if (Math.abs(dx) > 0.04) f.face = Math.sign(dx);
    if (!f.walking) {
      p.stuck = (p.stuck || 0) + dt;
      if (p.stuck > 1.5) {
        p.stuck = 0;
        return true;
      }
    } else p.stuck = 0;
    return false;
  };
  const jokes = penguinJokes(S, {
    flock,
    mother,
    chick,
    walkTo,
    out: () => fam.phase === 'out',
    // (whoever is in the igloo comes out now)
    call() {
      if (fam.phase === 'in') comeOut();
    },
    camp: at([(area[0] + area[2]) / 2, (area[1] + area[3]) / 2]),
    near: Math.hypot(area[2] - area[0], area[3] - area[1]) / 2 + 0.6
  });
  const slide = (p, vx, vz) => {
    p.mode = 'slide';
    p.t = 0;
    p.vx = vx;
    p.vz = vz;
    p.slides++;
    p.f.walking = false;
    p.f.face = vx >= 0 ? 1 : -1;
    if (S.audible(p.f.x, p.f.z)) S.sfx.slide();
  };
  /** how much somebody at x, z would stand in front of or behind the others (0: not at all) */
  const crowd = (f, x, z) => {
    let n = 0;
    for (const o of [...flock.map(q => q.f), S.girl, S.uni, S.shared.mingler]) {
      if (!o || o === f || !o.g.visible || o.away || (o === chick.f && f === mother.f)) continue;
      const dx = Math.abs(o.x - x) / 0.62,
        dz = Math.abs(o.z - z) / 0.42;
      if (dx < 1 && dz < 1) n += 2 - dx - dz;
    }
    return n;
  };
  const stepOne = (p, dt) => {
    const f = p.f;
    p.t += dt;
    if (p.inside) {
      f.g.visible = false;
      return;
    }
    if (p.mode === 'flap') {
      f.walking = false;
      if (p.t > 0.9) slide(p, f.face * 2.2, 0.4);
      return;
    }
    if (p.mode === 'duck') {
      f.walking = false;
      if (p.t > 1.0) {
        p.mode = 'wait';
        p.t = 0;
        p.wait = 0.6;
        f.hopV = 1.4;
      }
      return;
    }
    if (p.mode === 'slide') {
      const ice = onIce(f.x, f.z),
        k = ice ? 0.32 : 2.6;
      p.vx *= Math.exp(-k * dt);
      p.vz *= Math.exp(-k * dt);
      const ok = S.move(f, p.vx * dt, p.vz * dt);
      f.walking = false;
      if (ice && Math.random() < dt * 6)
        S.confetti(f.x - f.face * 0.3, (f.y || 0) + 0.05, f.z, ['#ffffff', '#dceaf2'], 1, undefined, 0.6);
      if (!ok || Math.hypot(p.vx, p.vz) < 0.18) {
        p.mode = 'wait';
        p.t = 0;
        p.wait = 1 + Math.random() * 1.5;
        f.hopV = 1.6;
      }
      return;
    }
    if (p.mode === 'toice') {
      if (walkTo(p, p.goal[0], p.goal[1], dt, 0.9)) {
        slide(p, (Math.random() - 0.5) * 0.8, 2.6 + Math.random() * 0.5);
      }
      return;
    }
    if (p.mode === 'walk') {
      // (somebody else in its way, and getting closer: it waits a little and goes somewhere else)
      const gx = p.goal[0] - f.x,
        gz = p.goal[1] - f.z,
        gd = Math.hypot(gx, gz) || 1;
      if (crowd(f, f.x + (gx / gd) * 0.15, f.z + (gz / gd) * 0.15) > crowd(f, f.x, f.z)) {
        f.walking = false;
        p.mode = 'wait';
        p.t = 0;
        p.wait = 0.4 + Math.random();
        return;
      }
      if (walkTo(p, p.goal[0], p.goal[1], dt)) {
        p.mode = 'wait';
        p.t = 0;
        p.wait = 1.2 + Math.random() * 3;
      }
      return;
    }
    // waiting: then off somewhere. A slider now and then goes for a slide on the ice
    f.walking = false;
    // (standing before or behind somebody: it moves on sooner)
    if (crowd(f, f.x, f.z)) p.t += dt * 3;
    if (p.t < p.wait || (jokes.looking() && !crowd(f, f.x, f.z))) return;
    p.next -= p.t;
    p.t = 0;
    if (p.kind === 'slider' && p.next <= 0) {
      p.next = 12 + Math.random() * 14;
      const s = slideFrom[Math.floor(Math.random() * slideFrom.length)];
      p.goal = at(s);
      p.mode = 'toice';
      return;
    }
    // after a slide, back up to the igloos
    p.goal = inArea();
    for (let i = 0; i < 8 && crowd(f, ...p.goal); i++) p.goal = inArea();
    p.mode = 'walk';
  };
  // the mother and her chick: out for a while, then in through the doorway, inside a while, out again
  let fam = { phase: 'out', t: 0, ins: 0 };
  const comeOut = () => {
    fam.phase = 'out';
    fam.t = 0;
    mother.inside = chick.inside = false;
    mother.f.g.visible = chick.f.g.visible = true;
    mother.f.x = dx0;
    mother.f.z = dz0;
    chick.f.x = dx0 - 0.3;
    chick.f.z = dz0 + 0.05;
    mother.mode = 'walk';
    // (straight out of the doorway first: at a slant it stood against the igloo's wall)
    mother.goal = [dx0 + (Math.random() - 0.5) * 0.3, dz0 + 1.1 + Math.random() * 0.4];
    mother.f.hopV = 1.6;
    if (S.audible(dx0, dz0)) sfx.penguin();
  };
  const stepFamily = dt => {
    // (one of them busy with something of its own: the other minds itself, and nobody goes indoors)
    if (mother.joke || chick.joke) {
      if (!mother.joke) mother.f.walking = false;
      if (!chick.joke) stepOne(chick, dt);
      return;
    }
    fam.t += dt;
    if (fam.phase === 'out') {
      stepOne(mother, dt);
      if (S.gear.santaQuest !== 'search' && fam.t > 14 && mother.mode === 'wait') {
        fam.phase = 'going';
        fam.t = 0;
      }
    } else if (fam.phase === 'going') {
      mother.mode = 'walk';
      if (walkTo(mother, dx0, dz0, dt) || fam.t > 12) {
        fam.phase = 'in';
        fam.t = 0;
        fam.ins++;
        mother.inside = chick.inside = true;
        mother.f.g.visible = chick.f.g.visible = false;
      }
    } else if (fam.phase === 'in') {
      if (fam.t > 7) comeOut();
    }
    // (the two belong together: she may stand right against it)
    if (!chick.joke) chick.f.with = mother.f;
    // the chick keeps close behind its mother (unless it is busy with its own flap or slide)
    if (!chick.inside) {
      if (chick.mode === 'flap' || chick.mode === 'slide' || chick.mode === 'duck') stepOne(chick, dt);
      else {
        chick.mode = 'walk';
        const tx = mother.f.x - mother.f.face * 0.66,
          tz = mother.f.z + 0.15;
        if (Math.hypot(tx - chick.f.x, tz - chick.f.z) > 0.25) walkTo(chick, tx, tz, dt, 1.0);
        else {
          chick.f.walking = false;
          chick.mode = 'wait';
        }
      }
    }
  };
  return {
    flock,
    state: () => ({
      slides: flock.reduce((n, p) => n + p.slides, 0),
      flaps: flock.reduce((n, p) => n + p.flaps, 0),
      ducks: flock.reduce((n, p) => n + p.ducks, 0),
      family: fam.phase,
      ins: fam.ins,
      modes: flock.map(p => p.mode),
      ...jokes.state()
    }),
    /** as targets for snowballs: they duck when one comes at them */
    targets: () =>
      flock
        .filter(p => !p.inside)
        .map(p => ({
          f: p.f,
          at: () => [p.f.x, (p.f.y || 0) + p.f.H * (p.mode === 'duck' ? 0.3 : 0.55), p.f.z],
          r: p.mode === 'duck' ? 0.12 : 0.3,
          duck: () => {
            if (p.mode === 'slide' || p.joke) return false;
            p.mode = 'duck';
            p.t = 0;
            p.ducks++;
            p === chick ? sfx.penguinChick() : sfx.penguin();
            return true;
          },
          hit: () => {
            p.flap();
          }
        })),
    /** the three that are nobody's mother or chick: hers to pick up and put somewhere (play-table.js) */
    loose: () => flock.filter(p => p !== mother && p !== chick).map(p => p.f),
    step(e) {
      const { dt } = e;
      for (const p of flock) if (p !== mother && p !== chick && !p.f.perched && !p.joke) stepOne(p, dt);
      stepFamily(dt);
      jokes.step(e);
    }
  };
}

/* ---------------- reindeer ---------------- */
export const reindeer = (S, spots, name, joke, spec = CARDS5.rendier) => {
  const r = wanderer(S, spec, spots, name, () => jingle(S, 5), joke);
  r.home = spots;
  return r;
};

/* ---------------- the sleigh, and the flight home ---------------- */
// `home()`: where in the village she gets out (the world's measure); `deer`: the reindeer (reindeer()); `santa`: santa()
export function sleigh(S, x, z, theSanta, deer, home) {
  const { girl, uni, sfx } = S,
    f = S.figure('slee', CARDS5.slee),
    [hx, hz] = S.at([x, z]);
  f.x = hx;
  f.z = hz;
  f.face = 1;
  f.thing = true;
  S.solid({ x, z, r: 0.55 });
  S.solid({ x: x + 0.9, z, r: 0.45 });
  S.solid({ x: x - 0.9, z, r: 0.45 });
  // Light the painted bulbs even in the night shade.
  function glow(fig, x, y, radius, color) {
    const dot = new THREE.Mesh(
      new THREE.CircleGeometry(radius, 12),
      new THREE.MeshStandardMaterial({ color, emissive: color })
    );
    dot.position.set(((x - fig.w / 2) * fig.H) / fig.h, ((fig.h - y) * fig.H) / fig.h, 0.025);
    dot.raycast = () => {};
    fig.mesh.add(dot);
    return dot;
  }
  const lights = bulbs.map(([x, y, color]) => glow(f, x, y + 39, 0.05, color));
  const reins = deer.map(() => {
    const l = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]),
      new THREE.LineBasicMaterial({ color: '#8d4a3e' })
    );
    l.frustumCulled = false;
    l.visible = false;
    S.world(l);
    return l;
  });
  let mode = null,
    t = 0,
    k = 0,
    path = null,
    flights = 0,
    land = null,
    alt = 0,
    sx = hx,
    sz = hz,
    last = 0,
    ay = 0;
  const acts = deer.map(d => d.f.act);
  const ALT = 5.6,
    DUR = 17,
    approach = 12,
    pause = 1.5;
  // the card's own left-right and away from the camera, in the world (every card turns to face the camera)
  const axes = () => {
    const ry = f.g.rotation.y;
    return { rx: Math.cos(ry), rz: -Math.sin(ry), bx: -Math.sin(ry), bz: -Math.cos(ry) };
  };
  const bez = (p0, p1, p2, p3, u) => {
    const v = 1 - u;
    return v * v * v * p0 + 3 * v * v * u * p1 + 3 * v * u * u * p2 + u * u * u * p3;
  };
  const ease = u => u * u * (3 - 2 * u);
  /** where the sleigh is and how high, `u` along the way */
  const along = u => {
    const [x0, z0, x3, z3] = path;
    return [bez(x0, x0 + 5, x3 + 7, x3, u), bez(z0, z0 + 14, z3 - 22, z3, u)];
  };
  /** place the sleigh, her, her unicorn and the reindeer for this moment */
  const seat = (px, pz, a, deerOn, t2, riders = true) => {
    sx = px;
    sz = pz;
    f.x = px;
    f.z = pz;
    f.floatY = f.y = a;
    f.face = 1;
    const A = axes();
    if (riders) {
      girl.x = px - A.rx * 0.3 + A.bx * 0.1;
      girl.z = pz - A.rz * 0.3 + A.bz * 0.1;
      girl.lift = a + 0.5 - girl.y;
      girl.poseName = 'sit';
      girl.view = 'side';
      girl.face = 1;
      uni.x = px - A.rx * 1.1 + A.bx * 0.22;
      uni.z = pz - A.rz * 1.1 + A.bz * 0.22;
      uni.lift = a + 0.36 - (uni.y || 0);
      uni.face = 1;
      uni.view = 'side';
      uni.walking = false;
    }
    if (!deerOn) return;
    deer.forEach((d, i) => {
      const ahead = 2.1 + i * 1.35,
        side = i % 2 ? 0.3 : -0.25,
        bob = Math.sin(t2 * 7 + i * 1.7) * 0.12;
      d.f.x = px + A.rx * ahead + A.bx * side;
      d.f.z = pz + A.rz * ahead + A.bz * side;
      d.f.floatY = d.f.y = a + 0.25 + bob;
      d.f.face = 1;
      d.f.walking = false;
      const p = reins[i].geometry.attributes.position,
        hy = a + 0.95,
        dy = d.f.y + 0.62;
      p.setXYZ(0, px + A.rx * 0.95, hy, pz + A.rz * 0.95);
      p.setXYZ(1, d.f.x - A.rx * 0.3, dy, d.f.z - A.rz * 0.3);
      p.needsUpdate = true;
      reins[i].visible = true;
    });
  };
  const toy = {
    look: [hx, hz],
    rate: 0.8,
    shot: { span: 12, tall: 8, rise: 0.3, riseTall: 0.42, dof: 0.8, range: 2, fx: 1, fz: 1, lag: 1, yaw: -0.5 },
    at: () => [sx, sz],
    step(dt, inp) {
      t += dt;
      if (mode === 'board') {
        // she hops in, her unicorn behind her, Santa in front; the reindeer line up
        const q = Math.min(1, t / 0.9),
          A = axes();
        girl.view = 'side';
        girl.face = 1;
        if (q < 1) {
          girl.lift = Math.sin(q * Math.PI) * 0.6 + q * 0.5;
          uni.lift = Math.sin(q * Math.PI) * 0.5 + q * 0.36;
          girl.poseName = q > 0.6 ? 'sit' : null;
        }
        girl.x += (hx - A.rx * 0.3 + A.bx * 0.1 - girl.x) * Math.min(1, dt * 8);
        girl.z += (hz - A.rz * 0.3 + A.bz * 0.1 - girl.z) * Math.min(1, dt * 8);
        uni.x += (hx - A.rx * 1.1 + A.bx * 0.22 - uni.x) * Math.min(1, dt * 6);
        uni.z += (hz - A.rz * 1.1 + A.bz * 0.22 - uni.z) * Math.min(1, dt * 6);
        uni.face = 1;
        deer.forEach((d, i) => {
          const tx = hx + A.rx * (2.1 + i * 1.35) + A.bx * (i % 2 ? 0.3 : -0.25),
            tz = hz + A.rz * (2.1 + i * 1.35) + A.bz * (i % 2 ? 0.3 : -0.25);
          d.f.x += (tx - d.f.x) * Math.min(1, dt * 3);
          d.f.z += (tz - d.f.z) * Math.min(1, dt * 3);
          d.f.face = 1;
        });
        if (t > 1.4) {
          mode = 'fly';
          t = 0;
          k = 0;
          flights++;
          f.setFrame(1);
          jingle(S, 10);
          sfx.whoosh();
          const [lx, lz] = home();
          land = [lx, lz];
          const [doorX, doorZ] = S.shared.santaDelivery.target;
          path = [hx, hz, doorX - 0.8, doorZ - 0.5];
          last = 0;
          for (const d of deer) d.joke?.fly?.();
          deer.forEach((d, i) => {
            d.f.act = () => d.f.setFrame(i === deer.length - 1 ? 5 : 4);
          });
          toy.shot = {
            span: 19,
            tall: 12,
            rise: 0.3,
            riseTall: 0.38,
            dof: 0.25,
            range: 5,
            fx: 1,
            fz: 1,
            lag: 1,
            yaw: -1.15,
            ly: 0
          };
          toy.rate = 1.3;
        }
        return;
      }
      if (mode === 'fly') {
        k = Math.min(1, t / DUR);
        // Slow over the terrace, hold the house in view for the drop, then glide to the square.
        const u = Math.min(1, t / approach);
        const v = ease(Math.max(0, (t - approach - pause) / (DUR - approach - pause)));
        const [ax, az] = along(ease(u));
        const px = ax + (land[0] - 1.2 - ax) * v;
        const pz = az + (land[1] - 0.1 - az) * v;
        const near = ease(Math.max(0, (u - 0.75) * 4));
        const ground = S.heightAt(land[0], land[1]) ?? 0;
        alt = (ALT - near * 1.6) * ease(Math.min(1, t / 3)) * (1 - v * v) + ground * v * v;
        seat(px, pz, alt, true, t);
        // Look half a second ahead to compensate for the camera's smoothing at cruising speed.
        const [aheadX, aheadZ] = along(ease(Math.min(1, (t + 0.48) / approach)));
        toy.look = [px + (aheadX - ax) + 1.7 * axes().rx, pz + (aheadZ - az) + 1.7 * axes().rz];
        toy.shot.ly = alt * (0.82 - 0.42 * near);
        toy.shot.yaw = -1.15 + 0.85 * near;
        toy.shot.span = 19 - 6 * near;
        if (t >= approach && t - dt < approach && S.gear.santaQuest === 'ready') {
          S.shared.santaDelivery.drop(px, alt + 0.35, pz);
        }
        if (t - last > 0.18 && alt > 0.5) {
          last = t;
          S.confetti(
            px - axes().rx * 1.3,
            alt + 0.4,
            pz - axes().rz * 1.3,
            ['#f2c65c', '#fcf8f1', '#ffd37a'],
            2,
            S.starGeo,
            0.4,
            true
          );
        }
        if (Math.floor(t / 2.4) !== Math.floor((t - dt) / 2.4)) jingle(S, 4);
        if (k >= 1) {
          mode = 'out';
          t = 0;
          f.setFrame(2);
          sfx.thud();
          toy.rate = 0.8;
          toy.shot = {
            span: 12,
            tall: 8,
            rise: 0.3,
            riseTall: 0.42,
            dof: 0.8,
            range: 2,
            fx: 1,
            fz: 1,
            lag: 1,
            yaw: -0.4
          };
        }
        return;
      }
      if (mode === 'out') {
        // she hops out onto the village's ground, her unicorn beside her; Santa waves
        const q = Math.min(1, t / 0.6),
          [lx, lz] = land;
        seat(sx, sz, f.y, true, 0);
        girl.x = girl.x + (lx - girl.x) * q;
        girl.z = girl.z + (lz - girl.z) * q;
        girl.lift = (1 - q) * girl.lift + Math.sin(q * Math.PI) * 0.5;
        girl.poseName = q > 0.4 ? null : 'sit';
        if (q >= 1) {
          mode = 'away';
          t = 0;
          ay = f.y;
          S.stopPlay();
          girl.x = lx;
          girl.z = lz;
          girl.view = 'front';
          const spot = [
            [lx - 0.9, lz + 0.2],
            [lx + 0.9, lz + 0.2],
            [lx, lz + 0.8],
            [lx, lz - 0.8]
          ].find(([ux, uz]) => S.heightAt(ux, uz) !== null && S.free(ux, uz, S.heightAt(ux, uz))) || [lx - 0.9, lz];
          uni.x = spot[0];
          uni.z = spot[1];
          uni.lift = 0;
          uni.hopV = 2.4;
          girl.hopV = 2.6;
          sfx.neigh();
          hoho(S);
          S.confetti(
            lx,
            (S.heightAt(lx, lz) ?? 0) + 0.8,
            lz,
            ['#e0605a', '#f2c65c', '#9ed9cf', '#fcf8f1'],
            16,
            S.starGeo,
            2.4
          );
          S.coins.reward('slee', lx, 2, lz);
        }
      }
    }
  };
  const go = () => {
    if (S.playing() || mode) return;
    S.walkThen(
      hx - 0.4,
      hz + 0.9,
      () => {
        if (S.playing() || mode) return;
        S.night();
        mode = 'board';
        t = 0;
        toy.rate = 0.8;
        toy.shot = {
          span: 12,
          tall: 8,
          rise: 0.3,
          riseTall: 0.42,
          dof: 0.8,
          range: 2,
          fx: 1,
          fz: 1,
          lag: 1,
          yaw: -0.5
        };
        S.play(toy);
        theSanta.away(true);
        for (const d of deer) d.joke?.off();
        f.setFrame(1);
        hoho(S);
        sfx.hop();
      },
      1.4
    );
  };
  f.onTap = () => {
    if (!S.gear.santaQuest || S.gear.santaQuest === 'search') return theSanta.f.onTap();
    go();
  };
  return {
    f,
    toy,
    state: () => ({ mode, flights, k: +k.toFixed(2), alt: +alt.toFixed(2), at: [sx, sz], land }),
    busy: () => !!mode,
    step({ dt }) {
      lights.forEach((dot, i) => {
        dot.material.emissiveIntensity = mode ? 1.7 + 0.75 * Math.sin(t * 5 + i * 2) : 0.35;
      });
      if (mode !== 'away') return;
      t += dt;
      // back home: Santa waves, then up and away north; far off, home again as if it never left
      if (t > 1.3) {
        f.setFrame(1);
        ay += dt * (1 + t * 0.5);
        sz -= dt * 8;
      }
      seat(sx, sz, ay, true, t, false);
      if (t > 9) {
        mode = null;
        f.setFrame(0);
        f.x = hx;
        f.z = hz;
        f.floatY = undefined;
        f.y = 0;
        sx = hx;
        sz = hz;
        reins.forEach(r => {
          r.visible = false;
        });
        deer.forEach((d, i) => {
          d.f.act = acts[i];
          d.joke?.off();
          d.f.floatY = undefined;
          const [dx, dz] = S.at(d.home[i % d.home.length]);
          d.f.x = dx;
          d.f.z = dz;
          d.f.y = 0;
        });
        theSanta.away(false);
      }
    }
  };
}

/* ---------------- falling snowflakes ---------------- */
export function flakes(S, n = 36) {
  const shape = new THREE.Shape();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2,
      r = i % 2 ? 0.028 : 0.075;
    (i ? shape.lineTo : shape.moveTo).call(shape, Math.cos(a) * r, Math.sin(a) * r);
  }
  const im = new THREE.InstancedMesh(new THREE.ShapeGeometry(shape), paper('#fbfdff', DS), n);
  im.userData.live = true;
  im.frustumCulled = false;
  im.castShadow = false;
  S.root.add(im);
  const R = rng(961),
    q = [...Array(n)].map(() => ({
      x: (R() - 0.5) * 20,
      y: R() * 7,
      z: (R() - 0.5) * 13,
      v: 0.3 + R() * 0.35,
      ph: R() * 6,
      s: 0.7 + R() * 0.6,
      spin: R() * 3
    })),
    o = new THREE.Object3D();
  return {
    step({ dt, time }) {
      const here = S.where() === 'sneeuw';
      im.visible = here;
      if (!here) return;
      const [ox, oz] = S.at([0, 0]),
        cx = S.girl.x - ox,
        cz = S.girl.z - oz;
      q.forEach((p, i) => {
        p.y -= p.v * dt;
        if (p.y < 0) {
          p.y = 6.5 + Math.random();
          p.x = (Math.random() - 0.5) * 20;
          p.z = (Math.random() - 0.5) * 13;
        }
        o.position.set(cx + p.x + Math.sin(time * 0.7 + p.ph) * 0.35, p.y, cz + p.z);
        o.rotation.set(time * 0.5 + p.ph, p.spin + time * 0.3, p.ph);
        o.scale.setScalar(p.s);
        o.updateMatrix();
        im.setMatrixAt(i, o.matrix);
      });
      im.instanceMatrix.needsUpdate = true;
    }
  };
}

/* ---------------- the ice: she keeps gliding a little after she stops ---------------- */
export function iceGlide(S, pond) {
  const { girl, sfx } = S;
  let px = null,
    pz = null,
    vx = 0,
    vz = 0,
    gliding = false,
    glides = 0,
    posed = false,
    walked = 0,
    still = 0;
  const stop = () => {
    if (gliding) {
      gliding = false;
      if (posed) {
        if (girl.poseName === 'up') girl.poseName = null;
        girl.lean = 0;
        posed = false;
      }
    }
    vx = vz = 0;
  };
  return {
    state: () => ({ gliding, glides, v: +Math.hypot(vx, vz).toFixed(2) }),
    step({ dt, time }) {
      if (S.playing() || girl.lift > 0.01 || dt <= 0) {
        stop();
        px = null;
        return;
      }
      const on = inPoly(pond, girl.x, girl.z);
      if (girl.walking) {
        walked += dt;
        still = 0;
        if (px !== null) {
          const k = Math.min(1, dt * 10);
          vx += ((girl.x - px) / dt - vx) * k;
          vz += ((girl.z - pz) / dt - vz) * k;
        }
        if (gliding) stop();
      } else if (on && Math.hypot(vx, vz) > 0.2 && (gliding || (walked > 0.3 && (still += dt) > 0.03))) {
        // (only after a real walk, and once she has really stopped: not at a corner of her way)
        if (!gliding) {
          gliding = true;
          glides++;
          walked = 0;
          sfx.swish(1.5);
        }
        vx *= Math.exp(-1.15 * dt);
        vz *= Math.exp(-1.15 * dt);
        if (!S.move(girl, vx * dt, vz * dt)) stop();
        else {
          if (!S.hands.busy({}) && girl.poseName !== 'hold') {
            girl.poseName = 'up';
            posed = true;
            girl.lean = Math.sin(time * 5) * 0.06;
          }
          if (Math.random() < dt * 8)
            S.confetti(girl.x, girl.y + 0.03, girl.z + 0.05, ['#ffffff', '#dceaf2'], 1, undefined, 0.5);
        }
      } else {
        if (!girl.walking && !on) walked = 0;
        if (!girl.walking && Math.hypot(vx, vz) <= 0.2) still = 0;
        if (gliding) stop();
        else if (!girl.walking && !(on && Math.hypot(vx, vz) > 0.2)) {
          vx = vz = 0;
        }
      }
      px = girl.x;
      pz = girl.z;
    }
  };
}
