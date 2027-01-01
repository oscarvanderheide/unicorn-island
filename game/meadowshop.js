// The meadow's outfit shop, on its own lawn under the gorge's south wall: a farm cottage with one of the giant's woolly hats pulled
// over it for a roof, its big window full of clothes, and beside it the ball of wool the hat came from. The room is set-breiwinkel.js.
import { THREE, paper, card, edgeMat, whiteEdge } from './kit.js';
import { drawWearIcon } from './kids.js';
import { E, C, U, piece } from './cut.js';
import { partCard, standCard } from './cardfield.js';

const W = 3.5,
  D = 2.3,
  H = 2.35,
  F = D / 2,
  WOOD = '#A9714A',
  PI = Math.PI,
  rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
/** a piece of her clothes as a card `size` high (the icons of the shop's sheet) */
export const clothes = (id, size) => partCard({ w: 120, h: 120, draw: g => drawWearIcon(g, id) }, size, 2);
/** the same for a shop window: never wider than `wide`, drawing and white rim together, and in the middle of its own place. So
 *  nothing in a window runs into what hangs beside it, whatever is for sale */
export function windowClothes(id, size, wide) {
  const c = document.createElement('canvas');
  c.width = c.height = 120;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.colour = false;
  drawWearIcon(g, id);
  const px = g.getImageData(0, 0, 120, 120).data;
  let a = 120,
    b = 0;
  for (let i = 0; i < 14400; i++)
    if (px[i * 4 + 3] > 40) {
      a = Math.min(a, i % 120);
      b = Math.max(b, i % 120);
    }
  const s = Math.min(size, (wide * 120) / (b - a + 11)),
    m = clothes(id, s);
  m.geometry.translate(((60 - (a + b) / 2) / 120) * s, (size - s) / 2, 0);
  return m;
}

/** the bobble: a tuft of white wool, all ends */
const BOBBLE = {
  w: 200, h: 190,
  draw(g) {
    const ring = (r, n, k, a0) => U(...Array.from({ length: n }, (_, i) => E(100 + Math.cos(a0 + (i / n) * PI * 2) * r, 94 + Math.sin(a0 + (i / n) * PI * 2) * r, k, k)), E(100, 94, r, r));
    piece(g, '#E8DDC8', ring(66, 14, 18, 0), 0.8);
    piece(g, '#F4ECDC', ring(44, 11, 16, 0.3), 0.6);
    piece(g, '#FCF8F1', ring(22, 7, 14, 0.1), 0.6);
  }
};
/** the ball of red wool by the wall, its two needles in it and a loose end on the grass */
const SKEIN = {
  w: 230, h: 260,
  draw(g) {
    piece(g, '#C79A66', U(C(58, 24, 118, 150, 6), C(172, 24, 112, 150, 6)), 0.6);
    piece(g, '#7A5A3E', U(E(57, 22, 12, 12), E(173, 22, 12, 12)), 0.5);
    piece(g, '#D8574F', C(160, 246, 214, 247, 5), 0.3);
    piece(g, '#D8574F', E(115, 176, 76, 74), 0.9);
    g.strokeStyle = '#B9443E';
    g.lineWidth = 4;
    for (const [a, r] of [[0.5, 0.36], [0.5, 0.72], [-0.7, 0.4], [-0.7, 0.76]]) {
      g.beginPath();
      g.ellipse(115, 176, 72 * r, 70, a, a > 0 ? -1.5 : 1.7, a > 0 ? 1.5 : 4.5);
      g.stroke();
    }
  }
};

/** the front looks away from the sun: its cards give a little light themselves, or white wool is grey */
export const lit = (m, k = 0.45) => {
  m.material.emissive.set('#ffffff');
  m.material.emissiveMap = m.material.map;
  m.material.emissiveIntensity = k;
  return m;
};

export function meadowShop(S, x, z, y, yaw) {
  const { girl, sfx } = S,
    g = new THREE.Group(),
    sn = Math.sin(yaw),
    cs = Math.cos(yaw),
    // from the shop's own measure to the set's
    loc = (lx, lz) => [x + lx * cs + lz * sn, z - lx * sn + lz * cs];
  g.position.set(x, y, z);
  g.rotation.y = yaw;
  S.root.add(g);
  const at = (m, px, py, pz, r = [0, 0, 0], into = g) => {
      m.position.set(px, py, pz);
      m.rotation.set(...r);
      m.castShadow = m.receiveShadow = true;
      into.add(m);
      return m;
    },
    block = (w, h, d, c, px, py, pz, r, into) => at(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), paper(c)), px, py, pz, r, into),
    flat = (pts, c, px, py, pz, o = {}) => at(card(pts, o.t || 0.05, paper(c), whiteEdge, o.holes || []), px, py, pz, o.r, o.into);

  /* ---------------- the walls, the window and the door ---------------- */
  const x0 = -W / 2 + 0.2,
    dx = W / 2 - 0.62,
    x1 = dx - 0.6,
    win = rect(x0, 0.5, x1, 1.72),
    way = rect(dx - 0.42, 0.08, dx + 0.42, 1.72),
    hole = p => [[...p].reverse()];
  block(W + 0.24, 0.1, D + 0.24, WOOD, 0, 0.05, 0);
  block(W, H, 0.08, '#E2D6C1', 0, H / 2, -F);
  for (const s of [-1, 1]) block(0.08, H, D - 0.06, '#E2D6C1', s * (W / 2 - 0.04), H / 2, 0);
  flat(rect(-W / 2, 0, W / 2, H), '#F4ECDC', 0, 0, F, { t: 0.08, holes: [...hole(win), ...hole(way)] });
  at(
    new THREE.Mesh(new THREE.BoxGeometry(W - 0.2, 1.8, 0.04), paper('#FFE3A0', { extra: { emissive: '#F2B95C', emissiveIntensity: 0.45 } })),
    0, 1.0, F - 0.75
  );
  flat(rect(x0 - 0.09, 0.41, x1 + 0.09, 1.81), WOOD, 0, 0, F + 0.06, { holes: hole(win) });
  flat(rect(dx - 0.53, 0.04, dx + 0.53, 1.83), '#FCF8F1', 0, 0, F + 0.06, { holes: hole(way) });
  block(x1 - x0 + 0.3, 0.07, 0.26, WOOD, (x0 + x1) / 2, 0.45, F + 0.14);
  for (const s of [-1, 1]) block(0.14, H, 0.14, WOOD, s * (W / 2 - 0.02), H / 2, F + 0.02);
  const leaf = new THREE.Group();
  leaf.position.set(dx + 0.41, 0, F);
  leaf.userData.live = true;
  g.add(leaf);
  // (yellow, with a round window the light shines through: the one bright thing under the awning)
  const pane = Array.from({ length: 16 }, (_, i) => [-0.41 + Math.cos((i / 16) * PI * 2) * 0.2, 1.24 + Math.sin((i / 16) * PI * 2) * 0.2]);
  flat(rect(-0.81, 0.1, 0, 1.7), '#F2B93B', 0, 0, 0, { into: leaf, holes: hole(pane) });
  for (const y of [0.34, 0.66]) block(0.6, 0.05, 0.02, '#CF9C35', -0.41, y, 0.065, [0, 0, 0], leaf);
  // (a ball of wool for a knob)
  at(card(Array.from({ length: 12 }, (_, i) => [Math.cos((i / 12) * PI * 2) * 0.06, Math.sin((i / 12) * PI * 2) * 0.06]), 0.05, paper('#D8574F'), edgeMat), -0.7, 0.88, 0.05, [0, 0, 0], leaf);
  block(1.16, 0.09, 0.44, WOOD, dx, 0.045, F + 0.27);
  // (a mat of red wool on the step)
  block(0.8, 0.02, 0.3, '#D8574F', dx, 0.1, F + 0.29);
  // the clothes in the window, each on its hanger along a rail
  block(x1 - x0, 0.04, 0.04, '#7A5A3E', (x0 + x1) / 2, 1.64, F - 0.34);
  ['onesieschaap', 'onesiebij', 'tuinbroek'].forEach((id, i) => {
    const w = (x1 - x0) / 3,
      m = lit(windowClothes(id, 1.12, w - 0.05));
    at(m, x0 + w * (i + 0.5), 0.46, F - 0.2 - (i % 2) * 0.05);
  });
  // the awning
  const n = 10,
    s = (W + 0.1) / n;
  for (let i = 0; i < n; i++) {
    const px = -W / 2 - 0.05 + s * (i + 0.5),
      c = i % 2 ? '#FCF8F1' : '#D8574F';
    block(s, 0.045, 0.86, c, px, H - 0.29, F + 0.4, [0.42, 0, 0]);
    flat(
      Array.from({ length: 11 }, (_, k) => [-Math.cos((k / 10) * PI) * s * 0.5, -Math.sin((k / 10) * PI) * s * 0.55])
        .concat([[s / 2, 0.03], [-s / 2, 0.03]])
        .reverse(),
      c, px, H - 0.47, F + 0.8, { t: 0.03 }
    );
  }

  /* ---------------- the hat ---------------- */
  const sx = W / 2 + 0.3,
    sz = F + 0.34;
  let top = H - 0.05;
  const tier = (a, b, h, c) => {
    const geo = new THREE.CylinderGeometry(a, b, h, 12).toNonIndexed();
    geo.computeVertexNormals();
    at(new THREE.Mesh(geo, paper(c)), 0, top + h / 2, 0, [0, PI / 12, 0]).scale.set(sx, 1, sz);
    top += h;
  };
  tier(1.06, 1.04, 0.5, '#E6B748');
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * PI * 2;
    block(0.1, 0.5, 0.1, '#CF9C35', Math.sin(a) * sx * 1.035, H + 0.2, Math.cos(a) * sz * 1.035, [0, a, 0]);
  }
  for (const q of [
    [0.97, 1.0, 0.36, '#5F86A8'],
    [0.94, 0.97, 0.16, '#F4ECDC'],
    [0.8, 0.94, 0.4, '#5F86A8'],
    [0.72, 0.8, 0.16, '#D8574F'],
    [0.46, 0.72, 0.32, '#5F86A8'],
    [0.12, 0.46, 0.2, '#5F86A8']
  ])
    tier(...q);
  const bobble = new THREE.Group();
  bobble.position.set(0, top, 0);
  bobble.userData.live = true;
  g.add(bobble);
  bobble.add(lit(partCard(BOBBLE, 0.95)));
  S.peak([x, z, 2.2], H + 2.7);

  /* ---------------- the ball of wool with its needles ---------------- */
  const skein = new THREE.Group();
  skein.position.set(-W / 2 - 0.5, 0, F);
  skein.add(lit(standCard(SKEIN, 1.15), 0.3));
  g.add(skein);

  /* ---------------- solid, and in ---------------- */
  for (const lx of [-1.1, -0.4, 0.4, 1.1]) {
    const [px, pz] = loc(lx, -0.15);
    S.solid({ x: px, z: pz, r: F - 0.1 });
  }
  const [zx, zz] = loc(dx, F + 0.275),
    [ex, ez] = S.at(loc(dx, F + 0.7)),
    [mx, mz] = S.at(loc(dx, F + 0.3));
  // (the mat of wool lies on the step)
  S.doorstep(y + 0.11, [loc(dx - 0.58, F), loc(dx + 0.58, F), loc(dx + 0.58, F + 0.49), loc(dx - 0.58, F + 0.49)]);
  S.door('breiwinkel', [zx - 0.34, zz - 0.3, zx + 0.34, zz + 0.3], loc(dx, F + 1.0), [-sn, -cs]).byTap = 0.32;
  let open = 0,
    want = 0,
    visits = 0,
    wag = 0;
  const enter = () => {
    if (S.playing()) return;
    wag = 1;
    S.walkThen(
      ex,
      ez,
      () => {
        visits++;
        S.through('breiwinkel');
      },
      0.5
    );
  };
  S.tap(g, enter, 'breiwinkel');
  return {
    g,
    state: () => ({ coins: S.coins.have(), door: want, visits }),
    front: loc(dx, F + 1.3),
    step({ dt, tick }) {
      const near = Math.hypot(girl.x - mx, girl.z - mz) < 1.3 ? 1 : 0;
      if (near !== want) {
        want = near;
        sfx.door(near);
        // (the bobble nods to whoever comes to the door)
        if (near) wag = 1;
      }
      open += (want - open) * Math.min(1, dt * 6);
      leaf.rotation.y = open * 1.35;
      wag = Math.max(0, wag - dt * 0.8);
      bobble.rotation.z = Math.sin(tick * 9) * 0.22 * wag;
    }
  };
}
