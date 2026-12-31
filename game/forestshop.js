// The forest's outfit shop, in the boars' glade: a log cabin under a roof of great fallen leaves, with an acorn for a chimney. The room is set-bladwinkel.js.
import { THREE, card, circlePts } from './kit.js';
import { shopKit, shopShell, shopLife, saddle, gable, glow } from './shops.js';

const PI = Math.PI,
  BOX = { W: 3.2, D: 2.1, H: 2.25 },
  RISE = 1.3,
  CREAM = '#F0DDB4',
  LEAF = [[0, 0], [0.12, -0.6], [0.34, -0.96], [0.5, -0.8], [0.62, -0.84], [0.84, -0.42], [1, 0], [0.84, 0.42], [0.62, 0.84], [0.5, 0.8], [0.34, 0.96], [0.12, 0.6]],
  FALL = ['#E2803E', '#D8574F', '#E6B748', '#B96A2C', '#E2803E', '#E6B748', '#D8574F'];

export function forestShop(S, x, z, y, yaw) {
  const g = new THREE.Group(),
    K = shopKit(g),
    { W, D, H } = BOX;
  g.position.set(x, y, z);
  g.rotation.y = yaw;
  S.root.add(g);
  const q = shopShell(K, { ...BOX, wall: '#A9774D', side: '#8D6A48', trim: CREAM, awn: ['#7E9A52', '#F4ECDC'], awnY: 2.36 });
  // logs: a post on every corner, and lying ones up the sides and the back
  for (const s of [-1, 1]) for (const e of [-1, 1]) K.drum(0.13, 0.15, H, 8, '#6B4C33', (s * W) / 2, H / 2, (e * D) / 2);
  for (let i = 0; i < 7; i++) {
    const c = i % 2 ? '#8D6A48' : '#7A5A3E';
    for (const s of [-1, 1]) K.drum(0.15, 0.15, D - 0.1, 8, c, s * (W / 2 - 0.02), 0.17 + i * 0.3, 0).rotation.set(PI / 2, 0, 0);
    K.drum(0.15, 0.15, W - 0.1, 8, c, 0, 0.17 + i * 0.3, -D / 2 + 0.02).rotation.set(0, 0, PI / 2);
  }
  for (const e of [D / 2, -D / 2]) K.flat(gable(BOX, RISE), '#A9774D', 0, 0, e, { t: 0.08 });
  K.flat(circlePts(0.33, 4, 22), CREAM, 0, H + 0.52, D / 2 + 0.07);
  K.at(card(circlePts(0.25, 4, 22), 0.05, glow('#FFE3A0', '#F2B95C', 0.5)), 0, H + 0.52, D / 2 + 0.1);
  K.block(0.05, 0.5, 0.03, CREAM, 0, H + 0.52, D / 2 + 0.14);
  K.block(0.5, 0.05, 0.03, CREAM, 0, H + 0.52, D / 2 + 0.14);
  // the roof: three rows of leaves like tiles, the lowest first
  const a = saddle(K, BOX, RISE, 1, () => '#8E4E20', 0.3);
  for (const s of [-1, 1]) {
    const slope = new THREE.Group(),
      l = 1.25;
    slope.position.set(0, H + RISE + 0.1, 0);
    slope.rotation.z = -s * a;
    g.add(slope);
    for (let r = 2; r >= 0; r--)
      for (let i = 0; i < 5; i++) {
        const lz = -D / 2 - 0.12 + ((i + (r % 2) * 0.5) * (D + 0.24)) / 4.4,
          up = (2 - r) * 0.05 + (i % 2) * 0.02,
          pts = LEAF.map(([u, v]) => [s * u * l, v * 0.4]);
        K.flat(s > 0 ? pts : pts.reverse(), FALL[(i * 2 + r * 3) % 7], s * (-0.05 + r * 0.62), 0.06 + up, lz, { r: [-PI / 2, 0, 0], t: 0.03, into: slope });
        K.block(l * 0.8, 0.02, 0.03, '#8E4E20', s * (0.4 + r * 0.62), 0.09 + up, lz, [0, 0, 0], slope);
      }
  }
  // the acorn; its cap lifts like a hat for whoever comes to the door
  const top = H + RISE;
  K.drum(0.2, 0.13, 0.5, 10, '#C79A66', -0.95, top - 0.28, -0.3);
  const cap = new THREE.Group();
  cap.position.set(-0.95, top, -0.3);
  cap.userData.live = true;
  g.add(cap);
  K.drum(0.14, 0.29, 0.22, 10, '#6B4C33', 0, 0.05, 0, 1, 1, cap);
  K.block(0.06, 0.2, 0.06, '#6B4C33', 0, 0.24, 0, [0, 0, 0], cap);
  S.peak([x, z, 2.1], top + 0.5);
  let hat = 0;
  const shop = shopLife(S, {
    q,
    at: [x, y, z],
    yaw,
    name: 'bladwinkel',
    ids: ['onesievos', 'kabouterjurk', 'onesielieveheer'],
    // (with the awning up high, small enough for the fox's ears to show under it)
    size: 0.8,
    door: ['#D8574F', '#B9443E', '#F2C65C'],
    tapOn: g,
    nod() {
      hat = 1;
    }
  });
  for (const lx of [-0.95, -0.32, 0.32, 0.95]) {
    const [px, pz] = shop.loc(lx, -0.12);
    S.solid({ x: px, z: pz, r: D / 2 - 0.12 });
  }
  return {
    front: shop.front,
    toy: { state: shop.state },
    step({ dt }) {
      shop.step(dt);
      hat = Math.max(0, hat - dt * 0.9);
      cap.position.y = top + Math.sin(Math.min(1, hat) * PI) * 0.22;
      cap.rotation.z = Math.sin(hat * PI) * 0.3;
    }
  };
}
