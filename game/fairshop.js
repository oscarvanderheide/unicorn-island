// The fair's outfit shop, the first house of the street on the left: a house dressed up for the party, with a striped party hat for a roof, a
// ruff of round flaps under it, a bow tie and gold buttons. fair-street.js puts it up with the other houses (partyHouse: it is white as they are, and
// gets its colour with them); what happens there once it has: fairShop, from fair-play.js. The room behind it is set-feestwinkel.js.
import { THREE, paper, circlePts } from './kit.js';
import { shopKit, shopShell, shopLife } from './shops.js';
import { paperSign } from './fair-suits.js';

/** the middle of its floor and how far its front is turned from the south to the east */
export const PARTYSHOP = { x: -10.3, z: 23.93, turn: 1.05 };
const PI = Math.PI,
  BOX = { W: 3.4, D: 2.7, H: 3.75 },
  CREAM = '#FCF8F1';

/** o: { solid, airy: the street's two halves, as(kind, mesh), post(x, z, r, u0, u1, v), lamp: the paper of a lit window } */
export function partyHouse({ solid, airy, as, post, lamp }) {
  const { x, z, turn } = PARTYSHOP,
    { W, D, H } = BOX,
    put = parent => {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      g.rotation.y = turn;
      parent.add(g);
      return shopKit(g);
    },
    K = put(solid),
    A = put(airy),
    q = shopShell(K, { ...BOX, wall: '#F7A9C4', side: '#E58BB0', trim: CREAM, awn: ['#7B62C4', '#F7D04A'], awnY: 2.25 });
  as('win', q.back);
  // windows with light in them: two over the awning, two more to the garden
  for (const [z1, r] of [[D / 2, 0], [-D / 2, PI]])
    for (const s of [-1, 1]) {
      const g = new THREE.Group();
      g.position.set(s * 1.12, 2.36, z1);
      g.rotation.y = r;
      A.g.add(g);
      const flat = (w, h, y, d, c) => A.flat([[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]], c, 0, y, d, { into: g });
      flat(0.72, 0.96, 0, 0.06, CREAM);
      as('win', flat(0.56, 0.8, 0.08, 0.09, lamp));
      flat(0.05, 0.8, 0.08, 0.12, CREAM);
    }
  // the bow tie and its buttons
  for (const s of [-1, 1]) {
    const p = [[0, 0], [s * 0.52, -0.32], [s * 0.6, 0], [s * 0.52, 0.32]];
    A.flat(s > 0 ? p : p.reverse(), '#D8574F', 0, 3.2, D / 2 + 0.12, { t: 0.08 });
  }
  A.block(0.24, 0.28, 0.14, '#B9443E', 0, 3.2, D / 2 + 0.15);
  for (const y of [2.76, 2.44]) A.flat(circlePts(0.11, 3, 14), '#F7D04A', 0, y, D / 2 + 0.08, { t: 0.08 });
  // the ruff: two rows of round flaps, all the way round
  const sx = W / 2 + 0.12,
    sz = D / 2 + 0.12;
  for (let r = 0; r < 2; r++)
    for (const [n, w, a, out] of [[9, W, 0, sz], [7, D, PI / 2, sx], [7, D, -PI / 2, sx], [9, W, PI, sz]])
      for (let i = 0; i < n; i++) {
        const u = -w / 2 - 0.05 + ((w + 0.1) * (i + 0.5)) / n,
          k = out + 0.1 + r * 0.09;
        A.flat(circlePts(0.29, i + r * 9, 18), (i + r) % 2 ? CREAM : '#9ED9CF', Math.cos(a) * u + Math.sin(a) * k, H + 0.12 - r * 0.2, -Math.sin(a) * u + Math.cos(a) * k, { r: [0, a, 0], t: 0.05 });
      }
  // the hat: eight sides, in rings, a pompom of red paper on its tip
  let y = H;
  const cols = ['#BBA6EA', '#F7D04A', '#BBA6EA', '#F4A6C4', '#BBA6EA', '#F7D04A', '#BBA6EA'],
    h = 0.37,
    R = i => 1.14 * (1 - i / 7.3);
  cols.forEach((c, i) => {
    A.drum(R(i + 1), R(i), h, 8, c, 0, y + h / 2, 0, sx * 0.98, sz * 1.05);
    y += h;
  });
  A.at(new THREE.Mesh(new THREE.IcosahedronGeometry(0.4, 1), paper('#D8574F')), 0, y + 0.2, 0);
  // what stands fast: its four walls, but not the step
  const c = Math.cos(turn),
    s = Math.sin(turn),
    line = (u0, v0, u1, v1) => {
      for (let i = 0, n = Math.ceil(Math.hypot(u1 - u0, v1 - v0) / 0.4); i <= n; i++) {
        const u = u0 + ((u1 - u0) * i) / n,
          v = v0 + ((v1 - v0) * i) / n;
        post(x + u * c + v * s, z - u * s + v * c);
      }
    },
    a = W / 2 - 0.05,
    b = D / 2 - 0.05;
  line(-a, b, a, b);
  line(-a, -b, a, -b);
  line(-a, -b, -a, b);
  line(a, -b, a, b);
  return q;
}

export function fairShop(S, fair) {
  const { sfx } = S,
    { x, z, turn } = PARTYSHOP,
    // (as the colour comes down the street it turns with the houses of its row: fair-street.js, HOUSES[0])
    ready = () => (fair.coloured != null ? fair.coloured <= 24.1 : !fair.white()),
    shop = shopLife(S, {
      q: { ...BOX, F: BOX.D / 2, dx: BOX.W / 2 - 0.62, x0: -BOX.W / 2 + 0.2, x1: BOX.W / 2 - 1.22 },
      at: [x, 0, z],
      yaw: turn,
      name: 'feestwinkel',
      ids: ['onesieleeuw', 'papierjurk', 'taarthoed'],
      door: ['#F7D04A', '#D9AE33', '#D8574F'],
      ready,
      // (stiff card: it knocks, and somebody laughs)
      knock() {
        sfx.knock();
        setTimeout(() => sfx.giggle(), 300);
      }
    });
  let sign = paperSign();
  return {
    step(dt) {
      shop.step(dt);
      // (the dress in the window is of her newest paper)
      if (sign === paperSign()) return;
      sign = paperSign();
      shop.renew(1);
    },
    toy: { state: shop.state },
    spots: { feestwinkel: [shop.front[0], 0.1, shop.front[1]] }
  };
}
