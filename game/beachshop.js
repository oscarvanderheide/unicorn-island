// The beach's outfit shop, in the sea behind Captain Ko's landing, on piles: a tall bathing house of painted boards with a life ring in its gable. The room is set-badwinkel.js.
import { THREE } from './kit.js';
import { shopKit, shopShell, shopLife, saddle, gable } from './shops.js';

const PI = Math.PI,
  BOX = { W: 2.45, D: 1.9, H: 2.5 },
  RISE = 0.85,
  CREAM = '#FFF0CC',
  CORAL = '#E76D57';
/** an eighth of a ring between the two radii */
const arc = (r, r0, a0, a1) => {
  const o = [],
    n = [];
  for (let i = 0; i <= 10; i++) {
    const a = a0 + ((a1 - a0) * i) / 10;
    o.push([Math.cos(a) * r, Math.sin(a) * r]);
    n.unshift([Math.cos(a) * r0, Math.sin(a) * r0]);
  }
  return [...o, ...n];
};

export function beachShop(S, x, z, y, yaw) {
  const g = new THREE.Group(),
    K = shopKit(g),
    { W, D, H } = BOX;
  g.position.set(x, y, z);
  g.rotation.y = yaw;
  S.root.add(g);
  const q = shopShell(K, { ...BOX, wall: '#4BA79C', side: '#3C8D84', trim: CREAM, awn: [CORAL, CREAM], awnY: 2.2 });
  // boards, with cream laths on their seams
  for (let i = 1; i < 8; i++) K.block(0.05, H - 2.2, 0.03, CREAM, -W / 2 + (i * W) / 8, 2.2 + (H - 2.2) / 2, D / 2 + 0.05);
  for (let i = 1; i < 8; i++) K.block(0.05, H, 0.03, CREAM, -W / 2 + (i * W) / 8, H / 2, -D / 2 - 0.05);
  for (const s of [-1, 1]) {
    K.block(0.12, H, 0.12, CREAM, (s * W) / 2, H / 2, D / 2 + 0.01);
    for (let i = 1; i < 5; i++) K.block(0.03, H, 0.05, CREAM, s * (W / 2 + 0.01), H / 2, -D / 2 + (i * D) / 5);
  }
  for (const e of [D / 2, -D / 2]) K.flat(gable(BOX, RISE), CREAM, 0, 0, e, { t: 0.08 });
  saddle(K, BOX, RISE, 7, i => (i % 2 ? CREAM : CORAL));
  K.block(W + 0.24, 0.06, 1.0, '#C79A66', 0, 0.03, D / 2 + 0.6);
  // the life ring; it rolls round once for whoever comes to the door
  const ring = new THREE.Group();
  ring.position.set(0, H + 0.3, D / 2 + 0.1);
  ring.userData.live = true;
  g.add(ring);
  for (let i = 0; i < 8; i++) K.flat(arc(0.34, 0.18, (i * PI) / 4, ((i + 1) * PI) / 4), i % 2 ? '#FCF8F1' : '#D8574F', 0, 0, 0, { t: 0.09, into: ring });
  S.peak([x, z, 1.7], H + RISE + 0.3);
  let roll = 0;
  const shop = shopLife(S, {
    q,
    at: [x, y, z],
    yaw,
    name: 'badwinkel',
    ids: ['onesiehaai', 'kwaljurk'],
    size: 0.98,
    door: ['#F8C64E', '#DDA62F', CORAL],
    tapOn: g,
    nod() {
      if (!roll) roll = 1;
    }
  });
  for (const lx of [-0.55, 0, 0.55]) {
    const [px, pz] = shop.loc(lx, -0.1);
    S.solid({ x: px, z: pz, r: D / 2 - 0.12 });
  }
  return {
    front: shop.front,
    toy: { state: shop.state },
    step({ dt }) {
      shop.step(dt);
      roll = Math.max(0, roll - dt * 0.8);
      ring.rotation.z = -PI * 2 * roll * roll * (3 - 2 * roll);
    }
  };
}
