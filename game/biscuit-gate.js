import { cubHunt } from './cub-hunt.js';
import { THREE, slab, blob, paper, whiteEdge, grassMap, grassBump, inPoly } from './kit.js';
import { leafPiles } from './leafpile.js';
import {
  missing,
  cub,
  partyCub,
  hatStack,
  bundle,
  biscuit,
  hedge,
  tree,
  love,
  bearPaw,
  pail,
  honeyPot,
  flossBasket
} from './biscuit-cards.js';
import { standCard } from './cardfield.js';
import { CLOUD } from './sweetcards.js';
import { rainbow, BANDS } from './wonders.js';
import { wobbles } from './wobble.js';
import { bubbleOver } from './bubble.js';
import { skyStar, STAR } from './loststar.js';

const X = -6,
  Z = 30;
// The south of the candy island, one land with the rest (Oscar: "think about the positioning of the gate s.t. it also
// makes sense when flying over the world later on in the game with the unicorn"). From above it is a pear: the round
// island, and below it a wide lower part, its north end tucked into the round shore. A biscuit wall with the doors in it
// runs right across from sea to sea; north of it the village, south of it the walled bay the rainbow comes down in, with
// the bears' cart on its lawn beside the lane. (It used to be a separate plate on a narrow neck.)
// (Oscar, 2026-12-22: "the starting area feels either too large or too empty ... dont overcrowd either". It was both: one
// sheet of sand three and a half phone screens wide with the pond far down in the south. The empty south lobe and a strip
// of the east shore are sea now, and every group has ground of its own, about one to a screen: the beach with the rainbow and the band,
// the bears' picnic beside the lane, the doors, the floss grove. The west shore stays: the jetty hangs on it)
// (Oscar, 2026-12-22, of the bathing pond that lay beside the lane: no water here, "we just got from the beach with a large
// lagoon, and we rode with a boat over the ocean". A lawn lies there now, and the south shore came in a little)
const smooth = pts => {
  for (let k = 0; k < 2; k++)
    pts = pts.flatMap((p, i) => {
      const q = pts[(i + 1) % pts.length];
      return [
        [p[0] * 0.75 + q[0] * 0.25, p[1] * 0.75 + q[1] * 0.25],
        [p[0] * 0.25 + q[0] * 0.75, p[1] * 0.25 + q[1] * 0.75]
      ];
    });
  return pts;
};
export const cove = smooth([
  [-15, -18],
  [-21, -19.5],
  [-25, -15],
  [-26.3, -8],
  [-26.5, 1],
  [-26, 8],
  [-23.8, 12.8],
  [-18.5, 14.8],
  [-12, 14],
  [-6, 13.4],
  [-1, 12.9],
  [2.2, 11.6],
  [6.2, 10.6],
  [11.6, 11.2],
  [15.8, 10.2],
  [18.4, 6.4],
  [19, 1],
  [20.2, -3.4],
  [24.2, -7.6],
  [25.2, -14],
  [23, -18.5],
  [18, -17],
  [0, -14]
]).map(([x, z]) => [x + X, z + Z]);
const ease = t => {
  t = Math.max(0, Math.min(1, t));
  return t * t * (3 - 2 * t);
};
const butter = '#ffae44';
const coats = ['#f5798a', '#62c6ab', '#ae8ae8'];
const clearing = {
  name: 'biscuit',
  zone: [-38, 28.3, 13, 49],
  ax: X,
  az: 35.1,
  span: 13.6,
  tall: 10.5,
  fx: 1,
  fz: 1,
  rise: 0.49,
  riseTall: 0.4,
  ly: 0.38,
  pad: 0.08,
  range: 4
};
export function biscuitGate(S) {
  const { root, girl, uni, sfx, gear } = S;
  const [ox, oz] = S.at([X, Z]);
  const put = (o, x, y, z, parent = root) => {
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  };
  const group = (x = 0, y = 0, z = 0, p = root) => {
    const a = put(new THREE.Group(), x, y, z, p);
    a.userData.live = true;
    return a;
  };
  const stage = group(X, 0, Z);
  const prop = (o, x, z, y = 0, p = stage) => put(o, x, y, z, p);
  const ground = (pts, h, col) => prop(slab(pts, h, 0.012, paper(col), whiteEdge), 0, 0);
  // the sand, inside the pink rim: a beach in the west, narrowing into the lane along the hedge
  // and out as a fan before the doors. The sand is where feet go; what is not walked is lawn
  ground(
    smooth([
      [-24.2, -0.9],
      [-24.6, 7],
      [-22.7, 12.4],
      [-18, 14.1],
      [-12, 13],
      [-6, 12.6],
      [-1, 12.1],
      [2.2, 10.8],
      [4.4, 8.4],
      [4.4, 5],
      [3.4, 2],
      [3.4, -0.9]
    ]),
    0.006,
    '#f5d8b7'
  );
  // the lawn under the hedges and the three bushes, from the rainbow's foot to the doors
  ground(
    smooth([
      [-2.5, -0.9],
      [-2.6, 2.6],
      [-3.6, 4.7],
      [-6, 5],
      [-10, 5.5],
      [-14.6, 5.5],
      [-16.6, 4],
      [-16.8, -0.9]
    ]),
    0.011,
    '#bdd68f'
  );
  // the bears' picnic lawn south of the lane: their handcart (cub-hunt.js) and their blanket
  ground(
    smooth([
      [-11.8, 9.9],
      [-10.6, 8.5],
      [-6.6, 8],
      [-2.2, 8.2],
      [0.6, 8.9],
      [0.9, 10.5],
      [-1.6, 11.5],
      [-6, 11.9],
      [-10.4, 11.7]
    ]),
    0.011,
    '#bdd68f'
  );
  // the floss grove's lawn, from the doors to the east shore
  ground(
    smooth([
      [2.5, -0.9],
      [2.6, 2.6],
      [3.6, 5.2],
      [5.4, 8],
      [8.4, 9.7],
      [12.4, 10],
      [15.4, 8.8],
      [17.3, 5.6],
      [17.7, -0.9]
    ]),
    0.011,
    '#a6d9bb'
  );
  const burst = (x, y, z, n = 12) => S.confetti(ox + x, y, oz + z, BANDS, n, S.starGeo, 1.9);
  // (against the wall at the back of the bay's west end, so the way west runs in front of it, never behind it)
  // (climbable: up its little clouds and down it, Oscar 2026-12-18 "can no longer go up the small clouds of the rainbow and
  // slide down")
  const entry = rainbow(S, X - 21.2, 0, Z + 3.6, 3.4, true);
  // (the island's own candy pink, a hair under it where they overlap; the walled bay's sandy lawn lies on it)
  root.add(slab(cove, -0.004, 0.91, paper('#f4d2de', { map: grassMap, bump: grassBump }), paper('#91544b')));
  // The bay and the town behind the doors are one land: the walls and the doors keep her in the bay until they open.
  const walk = cove;
  S.floor(0, walk, 0.3);
  // Sprinkle heaps in the bay's west end, near the rainbow's foot (Oscar: "there should be sprinkles in this part
  // already"): walk into one and the sprinkles burst up and patter down, and lie where they fall to be kicked again
  // (leafpile.js, as the forest's leaf piles). It lies where the rainbow's slide sets her down. The second lies a little
  // north-east of the grape jelly (Oscar, 2026-12-19: "put the sprinkles a bit north east of the pond thingy"), under the
  // floss trees, whose crowns are full of them; the two moved to the grove together
  const sprinkles = leafPiles(
    S,
    [
      [X - 16.8, Z + 5.4, 60, 1.1],
      [X + 14.3, Z + 7.2, 50, 1]
    ],
    () => 0,
    (x, z) => inPoly(walk, x, z),
    {
      shape: [
        [-0.075, -0.016],
        [0.075, -0.016],
        [0.085, 0],
        [0.075, 0.016],
        [-0.075, 0.016],
        [-0.085, 0]
      ],
      cols: ['#ff8fb4', '#ffd166', '#7fd1c7', '#b69cf0'],
      mound: '#fbe3ea'
    }
  );
  // The biscuit wall itself, sea to sea, either side of the doors: from above a line across the island.
  const brick = paper('#f1a154'),
    crust = paper('#ffcf80');
  // (from shore to shore, its ends at the water's edge: round its west end she could walk past the doors, Oscar 2026-12-18 "i can walk all the way to the
  // left to go around the sort of yellowish wall and allows me to skip the gate")
  // (each side sinks into the ground while she walks close along the inside of it: it hid her there, from the camera's side)
  const walls = [
    [-26.8, -4.75],
    [4.75, 19.9]
  ].map(([x0, x1]) => {
    const g = group(0, 0, 0, stage);
    g.add(
      slab(
        [
          [x0, -1.75],
          [x1, -1.75],
          [x1, -0.95],
          [x0, -0.95]
        ],
        1.55,
        1.55,
        crust,
        brick
      )
    );
    return g;
  });
  // The whole accessible shoreline fits inside the clearing. No route round a hinge.
  const wall = (x, z, w, d) => S.wall(X + x, Z + z, w, d);
  wall(-17.5, -0.25, 15.5, 1.98);
  wall(14.5, -0.25, 12.5, 1.98);
  for (const side of [-1, 1]) wall(side * 4.3, 0, 2.43, 0.46);
  const latch = wall(0, 0, 2, 0.52);
  // A line of high cloud behind the rainbow catches the eye at the top of the arc.
  const clouds = group(0, 0, 0, stage);
  const cloud = standCard(CLOUD, 2.38);
  for (const [i, [x, y]] of [
    [-18, 8],
    [-12, 11.1],
    [-6, 7.8],
    [-1, 10.4],
    [5, 8.7]
  ].entries()) {
    const puff = prop(i ? cloud.clone() : cloud, x - 10, 4 - i * 0.24, y, clouds);
    puff.castShadow = false;
  }
  const leaves = group(0, 0, 0, stage);
  const left = prop(biscuit(), -2.33, 0, 0, leaves);
  const right = prop(left.clone(), 2.33, 0, 0, leaves);
  right.scale.x = -1;
  const wings = group(0, 0, 0, stage);
  // (the trees and hedges along the wall shake when tapped: wobble.js)
  const shaker = wobbles(S),
    shake = (o, x, z, top, bush = false) => shaker.add(o, ox + x, oz + z, { top, bush });
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const tx = side * (5 + i * 1.52),
        tz = -0.38 - i * 0.21,
        hx = side * (4.03 + i * 1.56),
        hz = 0.24 + i * 0.75;
      shake(
        prop(tree(7.8 - i * 0.81, ['#e7959e', '#b799d0', '#efa77e'][i]), tx, tz, 0, wings),
        tx,
        tz,
        (7.8 - i * 0.81) * 0.8
      );
      shake(prop(hedge(2.3, i === 1), hx, hz, 0, wings), hx, hz, 1.4, true);
    }
    shake(prop(tree(4.5, '#ffb3bd'), side * 4.68, 0.74, 0, wings), side * 4.68, 0.74, 3.6);
    shake(prop(hedge(1.05, false), side * 4.31, 1.44, 0, wings), side * 4.31, 1.44, 0.6, true);
  }
  for (let i = 0; i < 5; i++)
    ground(blob(0.16 * Math.sin(i), 0.48 + i * 0.67, 0.81, 0.28, 52 + i, 18), 0.022, '#efc383');
  // The wall either side of the doors, lined with trees.
  for (const s of [-1, 1]) {
    for (let j = 0; j < 5; j++) {
      const x = s * (9 + j * 2.35);
      // (the east shore comes in here)
      if (x > 17) continue;
      shake(
        prop(tree(4.4 + 1.3 * Math.sin(j + 1), s < 0 ? '#ed92ac' : '#8cceb2'), x, 0.04 - j * 0.12, 0, wings),
        x,
        0.04 - j * 0.12,
        3.6
      );
      shake(prop(hedge(1.7, j % 2), x, 0.85 - j * 0.13, 0, wings), x, 0.85 - j * 0.13, 1.0, true);
    }
  }
  // Biscuits laid like stepping stones, one way from the jetty past the band and the bears' cart to the doors' own step (a tap on one
  // and she walks there). Golden, to show on the sand. (They began by the sprinkles, stopped short of the doors, and were
  // gone once she had met the bear)
  const way = new THREE.CatmullRomCurve3(
    [
      [-24.4, 7.9],
      [-21.4, 7.2],
      [-17.6, 7.4],
      [-13.6, 6.7],
      [-9.4, 6.7],
      [-5.4, 6.2],
      [-2.2, 5.7],
      [-0.2, 4.2]
    ].map(([x, z]) => new THREE.Vector3(x, 0, z))
  ).getSpacedPoints(22);
  way.forEach(({ x, z }, i) => {
    const disc = ground(blob(x, z, 0.44, 0.35, 130 + i, 14), 0.025, '#efc383');
    disc.userData.tapWhenVisible = true;
    S.tap(disc, () => {
      if (!S.playing()) S.walkThen(ox + x, oz + z, () => {});
    });
  });
  const hunt = cubHunt(S, { prop, wall, ox, oz, burst, coats });
  // The bears' day out: they came to pick candy floss, and their blanket lies by the cart, a honey pot and three little pails in
  // the cubs' own colours on it, so it shows whose things these are and who is missing. A pail hops and sings the note its cub
  // comes home on.
  const spread = [-3.3, 10];
  ground(blob(spread[0], spread[1], 1.55, 0.98, 97, 40), 0.016, '#fff6e6');
  ground(blob(spread[0], spread[1], 1.4, 0.85, 97, 40), 0.024, '#f7a6b4');
  ground(blob(spread[0], spread[1], 1.02, 0.58, 97, 40), 0.03, '#fff0cc');
  const picnic = [
    [honeyPot(), -0.72, -0.22, 440],
    [pail(coats[0]), 0, -0.3, 523],
    [pail(coats[1]), 0.72, -0.16, 659],
    [pail(coats[2]), 0.32, 0.4, 784],
    // and in the grove, where the town's candy floss is picked: a basket full of it at the foot of the picker's ladder
    [flossBasket(), 8.2 - spread[0], 6.4 - spread[1], 587]
  ].map(([card, x, z, note], i) => {
    const it = { card: prop(card, spread[0] + x, spread[1] + z, 0.03), note, hop: 0 };
    if (i === 4) it.puff = [spread[0] + x, 0.8, spread[1] + z];
    S.tap(it.card, () => {
      if (it.hop > 0) return;
      it.hop = 1;
      sfx.note(note);
      if (it.puff) burst(...it.puff, 7);
    });
    return it;
  });
  // (beyond the doors lies the town itself now, built on the island: set-regenboog.js. Oscar, 2026-12-18, of the backdrop
  // village that stood here: "i dont like the current village that we enter when the gates open")
  const parent = group(0.85, 0, 2.54, stage);
  const sad = prop(cub(butter, true), 0, 0, 0, parent);
  const happy = prop(cub(butter), 0, 0, 0, parent);
  const thought = prop(missing(coats), 0.94, 2.54, 1.48);
  const heart = prop(love(), 0, 0, 0, stage);
  const pearl = new THREE.MeshBasicMaterial({ color: '#fff8eb', side: THREE.DoubleSide });
  const sphere = new THREE.SphereGeometry(1, 24, 16);
  // (the pink and the mint one come home with what they were busy with. When all three are there it goes behind their backs, the
  // hats behind the mint one, the bunting behind the big bear, and they smile as if nothing is going on)
  const babies = coats.map(() => group(0, 0, 0, stage));
  const plain = babies.map((b, i) => prop(cub(coats[i], false, 0.84), 0, 0, 0, b)),
    laden = ['flags', 'hats'].map((what, i) => prop(partyCub(coats[i], what), 0, 0, 0, babies[i])),
    hatsBack = prop(hatStack(), 0.3, -0.05, 0.34, babies[1]),
    flagsBack = prop(bundle(), 0, -0.06, 0.5, parent);
  const drops = [-1, 1].map(s =>
    prop(new THREE.Mesh(sphere, new THREE.MeshBasicMaterial({ color: '#74d7fa' })), s * 0.26, 0.71, 0.04, parent)
  );
  // Warm light through the seam, followed by little floating lights.
  const cv = document.createElement('canvas');
  cv.width = cv.height = 128;
  const g = cv.getContext('2d'),
    wash = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  wash.addColorStop(0, '#ffecaa');
  wash.addColorStop(0.34, '#ffb95366');
  wash.addColorStop(1, '#ff965000');
  g.fillStyle = wash;
  g.fillRect(0, 0, 128, 128);
  const paneGeo = new THREE.PlaneGeometry(1, 1);
  const gold = new THREE.MeshBasicMaterial({
    transparent: true,
    map: new THREE.CanvasTexture(cv),
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const light = prop(new THREE.Mesh(paneGeo, gold), 0, 0.12, 1.92);
  let landed = false;
  let time = 0,
    age = 0,
    last = -1,
    opening = 0,
    meeting = 0,
    sniff = 0;
  const count = () => gear.cubsHome || 0;
  // Where they are once the doors are open, relative to the gate: on the town's square, dressing it for a party. The big
  // bear under the bunting's west end, the pink one with it, well away from the one who hides behind his lollipop; the other two at the party table, by its left end
  let walked = null,
    // 1: behind the houses. The mint cub at the party table only for the surprise and the present (S.shared.hush, foldcake.js and
    // mamafly.js); the others from the moment they are there until the surprise, so that nobody competes with the one who hides
    hid = 0,
    hidMint = 0;
  const home = [-3.6, -19.9],
    porches = [
      [-2.55, -19.6],
      [-8.15, -17.75],
      [-7.0, -18.6]
    ];
  const paws = [-1, 1].map(side => {
    const paw = prop(bearPaw(butter), 0, 0);
    paw.scale.x = -side;
    paw.visible = false;
    return paw;
  });
  const kiss = prop(love(), 0, 0);
  kiss.visible = false;
  const closed = prop(cub(butter, false, 1.48, true), 0, 0, 0, parent);
  closed.visible = false;
  const held = () => ease((hugT - 0.58) / 0.35) * (1 - ease((hugT - 2.27) / 0.35));
  const joining = () => (join < 0 ? 0 : ease((hugT - join) / 0.88));
  const skips = () => Math.abs(Math.sin(Math.PI * 3 * Math.min(1, Math.max(0, (hugT - 0.65) / 1.8))));
  let hugT = -1,
    hugs = 0,
    chosen = null,
    join = -1;
  const family = [parent, ...babies];
  const hugToy = {
    lets: obj => family.some(b => b.userData.hug === obj.userData.tap),
    step(dt) {
      hugT += dt;
      // (her baby trots aside to wait on her left)
      const u = S.uni && !S.uni.away ? S.uni : null;
      if (u) {
        const tx = girl.x - 1.65,
          tz = girl.z + 0.6,
          dx = tx - u.x,
          dz = tz - u.z,
          d = Math.hypot(dx, dz),
          st = Math.min(d, 1.8 * dt);
        u.busy = hugT < 3.3;
        if (d > 0.02) {
          u.x += (dx / d) * st;
          u.z += (dz / d) * st;
          if (Math.abs(dx) > 0.05) u.face = Math.sign(dx);
        } else u.face = 1;
        u.strolling = d > 0.02;
      }
      girl.walking = false;
      girl.view = 'front';
      const solo = held() * (1 - joining());
      girl.poseName = hugT > 0.44 && hugT < 2.7 ? 'up' : null;
      girl.lean = solo * (chosen === parent ? 0.085 * Math.sin(hugT * 5) : chosen === babies[0] ? 0.16 : 0);
      girl.lift = solo * (chosen === parent ? 0.18 : chosen === babies[1] ? 0.56 * skips() : 0);
      if (
        chosen === babies[1] &&
        hugT >= 0.65 &&
        hugT < 2.45 &&
        Math.floor((hugT - 0.65) / 0.6) !== Math.floor((hugT - dt - 0.65) / 0.6)
      )
        sfx.boing();
      if (hugT > 3.3) {
        hugT = -1;
        girl.poseName = null;
        S.stopPlay();
      }
    }
  };
  const hugBear = bear => {
    if (S.playing() === hugToy && chosen !== bear && join < 0 && hugT < 2.6) {
      join = hugT;
      sfx.hello();
      return;
    }
    if (S.playing() || hugT >= 0) return;
    const hugAt = bear === parent || bear === babies[0] ? [1.9, -18.6] : [-4.6, -16.2];
    S.walkThen(
      ox + hugAt[0],
      oz + hugAt[1],
      () => {
        if (S.playing()) return;
        chosen = bear;
        join = -1;
        hugT = 0;
        hugs++;
        sfx.giggle ? sfx.giggle() : sfx.hello();
        S.play(hugToy);
      },
      0.4
    );
  };
  /* the lost star (Oscar, 2026-12-22): the eruption threw it over the doors. Once she has slid off the rainbow we see it come
     down behind them; from then on its sparkles rise there till the doors are open */
  const lost = skyStar(S, 'verloren-ster-poort', 0.9),
    wantStar = bubbleOver(S, 'gedachte-ster-poort', STAR, 0, 1),
    GOLD = ['#fff6d0', '#ffe9a8', '#f2c65c'];
  let wished = false,
    bearIn = 0,
    glitter = 0,
    falls = 0,
    fallT = 0;
  const starFalls = () => {
    let t = 0;
    falls++;
    fallT = 0;
    const x0 = girl.x,
      film = {
        name: 'starfalls',
        cinema: true,
        look: [x0, oz + 1.5],
        rate: 1.4,
        shot: { ...clearing, fx: 1, fz: 1, span: 13.6, ly: 1.2, rise: 0.2 },
        step(dt) {
          const was = t;
          t += dt;
          fallT = t;
          const hit = m => was < m && t >= m;
          girl.walking = false;
          girl.view = 'side';
          girl.face = 1;
          if (!uni.away) {
            uni.busy = true;
            uni.face = 1;
          }
          if (hit(0.3)) {
            film.look = [ox - 5, oz + 0.5];
            film.shot = { ...film.shot, span: 23, ly: 5.9, rise: 0.05, riseTall: 0.08 };
          }
          // down out of the sky, over the wall, and gone behind the doors
          const k = (t - 1.2) / 3;
          if (k >= 0 && k < 1) {
            const x = ox - 17 + 17 * k,
              y = 9.1 - 4.6 * k * k * k,
              z = oz + 1.2 - 4.4 * k;
            lost.put({ x, y, z, spin: -t * 5, size: 1.7, glow: 1 });
            if (Math.floor(t * 16) !== Math.floor(was * 16)) S.confetti(x, y + 0.4, z, GOLD, 3, S.starGeo, 0.7);
          } else lost.put(null);
          if (hit(1.2)) (sfx.whistle || sfx.whoosh)();
          if (hit(4.1)) {
            sfx.chime();
            S.confetti(ox, 7.1, oz - 2.6, GOLD, 26, S.starGeo, 3);
          }
          // back to the two of them: she hops, there it went!
          if (hit(5.4)) {
            film.look = [x0, girl.z];
            film.shot = { ...film.shot, span: 10, ly: 0.6, rise: 0.25 };
          }
          if (hit(7.3) && !uni.away) {
            uni.hopV = 2.4;
            sfx.neigh();
          }
          if (t > 8.6) {
            if (!uni.away) uni.busy = false;
            S.stopPlay();
          }
        }
      };
    S.play(film);
  };
  const starStep = dt => {
    wantStar.step(dt);
    // (and then the bear's sniffing: they go to him)
    if (bearIn > 0 && (bearIn -= dt) <= 0) guide();
    if (S.shared.starFell && !S.playing() && S.where() === 'regenboog' && girl.z > oz) {
      S.shared.starFell = false;
      if (gear.star === 'cake' && !gear.biscuitOpen) starFalls();
    }
    if (gear.star !== 'cake' || gear.biscuitOpen || S.shared.starFell || S.where() !== 'regenboog') return;
    glitter -= dt;
    if (glitter < 0) {
      glitter = 0.5;
      S.confetti(ox + (Math.random() - 0.5) * 2.4, 6.9, oz - 2.4, GOLD, 3, S.starGeo, 1.7);
    }
  };
  function guide(doors) {
    if (S.playing() || gear.biscuitOpen || !parent.visible) return;
    // (why she wants in there: the star. Once, before the bear has told her his own trouble)
    if (gear.star === 'cake' && !gear.metCub && !wished && doors) {
      wished = true;
      S.walkThen(
        ox - 0.27,
        oz + 2.86,
        () => {
          girl.view = 'back';
          wantStar.show(2.8, girl);
          sfx.chime();
          bearIn = 3;
        },
        1
      );
      return;
    }
    if (count() === 3) {
      S.walkThen(ox, oz + 1.55, open, 1);
      return;
    }
    if (gear.metCub) {
      meeting = 2.65;
      sfx.peep();
      return;
    }
    S.walkThen(
      ox - 0.27,
      oz + 2.86,
      () => {
        if (S.playing()) return;
        gear.metCub = true;
        meeting = 3.2;
        sfx.hello();
        S.save();
      },
      1
    );
  }
  for (const o of [parent, leaves, ...babies]) {
    o.userData.mobileTarget = o.userData.tapWhenVisible = true;
    const tap = () => (gear.biscuitOpen && o !== leaves ? hugBear(o) : guide(o === leaves));
    if (o !== leaves) o.userData.hug = tap;
    S.tap(o, tap, o === parent ? 'honingbeer' : o === leaves ? 'koekpoort' : undefined);
  }
  function open() {
    if (S.playing() || gear.biscuitOpen || opening) return;
    let t = 0;
    const start = [girl.x, girl.z, uni.x, uni.z];
    const score = [
      [0.35, 392],
      [0.64, 523],
      [1.12, 659],
      [2.12, 784],
      [2.36, 880],
      [2.6, 1047],
      [3.52, 1319],
      [4.14, 1047],
      [4.84, 1568]
    ];
    const film = {
      cinema: true,
      shot: { ...clearing, ax: ox, az: oz + 1, fx: 0, fz: 0, span: 8.6, ly: 1, rate: 2 },
      rate: 2.4,
      step(dt) {
        t += dt;
        for (const [when, n] of score) if (t >= when && t - dt < when) sfx.note(n);
        if (t >= 1.55 && t - dt < 1.55) sfx.whoosh();
        opening = ease((t - 1.42) / 3);
        const walk = ease((t - 3.33) / 3.3),
          pan = ease((t - 1.65) / 4.3);
        film.shot.az = oz + 1.3 - 4.9 * pan;
        film.shot.span = 8.6 + 5.85 * pan;
        film.shot.ly = 1 + 0.88 * pan;
        film.shot.rise = 0.3 - 0.094 * pan;
        girl.x = start[0] + (ox - start[0]) * walk;
        girl.z = start[1] + (oz - 2.33 - start[1]) * walk;
        girl.lift = Math.abs(Math.sin(walk * Math.PI * 10)) * 0.105;
        if (!uni.away) {
          uni.busy = true;
          uni.x = start[2] + (ox - 1.29 - start[2]) * walk;
          uni.z = start[3] + (oz - 1.97 - start[3]) * walk;
          uni.lift = Math.abs(Math.sin(walk * Math.PI * 8)) * 0.17;
        }
        if (t >= 7.32) {
          gear.biscuitOpen = true;
          S.stopPlay();
          S.save();
        }
      }
    };
    S.play(film);
  }
  let cutaway = 0,
    bearAway = false;
  function step(e) {
    const { dt } = e;
    if (!gear.biscuitOpen && !gear.cubsHome && !gear.metCub) opening = 0;
    // After crossing, lower only the foreground scenery as the camera moves over it.
    // The family stays in the square. Reverse the same motion on the walk back.
    // Away from the doors they stay down till she is at the wall: up, they stood right before the lens and hid her.
    const aside = ease((Math.abs(girl.x - ox) - 3) / 3),
      target = S.flying() ? 0 : ease((oz - girl.z - 1.8 + 1.2 * aside) / (4.5 - 3.3 * aside));
    cutaway += (target - cutaway) * (1 - Math.exp(-7 * dt));
    // These high cards sit between the grove and the lens in a tall window.
    clouds.visible = cutaway < 0.5;
    wings.position.y = leaves.position.y = -8.5 * cutaway;
    walls.forEach((w, i) => {
      const along = i ? girl.x - ox : ox - girl.x,
        close = !S.flying() && along > 3.2 && girl.z < oz && girl.z > oz - 10;
      w.position.y += ((close ? -1.65 : 0) - w.position.y) * (1 - Math.exp(-6 * dt));
      w.visible = w.position.y > -1.6;
    });
    // Keep the bay in the scene on both sides of the doorway, including on the way back, and the family on the square.
    if (girl.z < oz - 23 || Math.abs(girl.x - ox) > 33 || girl.z > oz + 19) {
      landed = false;
      if (gear.biscuitOpen && opening === 1 && walked === 1 && hugT < 0) return;
    }
    sprinkles.step(e);
    starStep(dt);
    shaker.step(e);
    // Anchor a story save here once her feet touch the ground.
    if (!landed && !S.playing() && S.where() === 'regenboog' && girl.z > oz && girl.z < oz + 17) {
      landed = true;
      S.save();
    }
    time += dt;
    age += dt;

    meeting = Math.max(0, meeting - dt);
    parent.visible = !bearAway;
    // Before they have met, his sniffing carries a little way: something round the bend is sad.
    sniff -= dt;
    if (!gear.metCub && sniff < 0 && Math.hypot(girl.x - ox - 0.85, girl.z - oz - 2.54) < 15) {
      sniff = 3.2;
      sfx.sniff();
    }
    for (const it of picnic) {
      it.hop = Math.max(0, it.hop - dt * 2.2);
      it.card.position.y = 0.03 + Math.sin(it.hop * Math.PI) * 0.28;
      it.card.rotation.z = Math.sin(it.hop * Math.PI * 2) * 0.16;
    }
    hunt.step(dt, !!gear.metCub && meeting < 0.45 && !gear.biscuitOpen);
    const n = count(),
      done = !!gear.biscuitOpen;
    if (n !== last) {
      last = n;
      age = 0;
    }
    if (done) {
      opening = 1;
      age = Math.max(3, age);
    }
    const door = opening;
    light.visible = n === 3 && !done && door < 1;
    const glow = Math.sin(door * Math.PI);
    light.scale.set(0.36 + 0.2 * Math.sin(time * 5) + glow * 7.5, 4 + glow * 3, 1);
    gold.opacity = 0.55 + 0.18 * glow;

    latch[2] = door === 1 ? 0 : 2;
    left.position.x = -2.33 - door * 5.9;
    right.position.x = -left.position.x;
    // The last little bear leads the family back to the lock. Wait for the child to follow.
    const wait = n === 3 ? ease((age - 1.5) / 1.4) : 0;
    const hug = n === 3 ? Math.sin(Math.PI * ease(age / 1.5)) : 0;
    const cross = ease((door - 0.28) / 0.72);
    // Clear the doorway before turning toward the house.
    // (a walk of its own, at their pace; a game opened again finds them there already)
    if (walked === null || door === 0) walked = done ? 1 : 0;
    if (cross > 0.45) walked = Math.min(1, walked + dt / 6);
    const porch = ease(walked),
      trot = walked > 0 && walked < 1 ? 1 : 0;
    parent.position.set(
      0.85 + 0.42 * wait + 0.45 * hug + 2.3 * cross * cross,
      Math.abs(Math.sin(time * 7)) * 0.16 * (wait * (1 - wait) * 4 + Math.max(cross * (1 - cross) * 4, trot)),
      2.54 - 1.67 * wait - 4.88 * cross
    );
    parent.position.x += (home[0] - parent.position.x) * porch;
    parent.position.z += (home[1] - parent.position.z) * porch;
    if (door === 0) S.shared.partied = false;
    const toHide = (was, on) => {
      const to = on && porch === 1 ? 1 : 0;
      return was + Math.sign(to - was) * Math.min(Math.abs(to - was), dt / 1.3);
    };
    hidMint = toHide(hidMint, S.shared.hush);
    hid = toHide(hid, S.shared.hush || !(S.shared.partied || gear.babyFell));
    const off = ease(hid),
      skip = Math.abs(Math.sin(hid * Math.PI * 4)) * 0.22;
    parent.position.z -= 3.6 * off;
    parent.position.y += skip;
    parent.visible = !bearAway && hid < 0.98;
    const px = 0.85 + 0.42 * wait + 0.45 * hug + 2.3 * cross * cross,
      pz = 2.54 - 1.67 * wait - 4.88 * cross;
    parent.rotation.z = (n === 3 ? 0.09 : 0.035) * Math.sin(time * (n === 3 ? 5 : 3));
    sad.visible = !gear.metCub || meeting > 0.55;
    happy.visible = !sad.visible;
    drops.forEach((d, i) => {
      const k = (time + i * 0.45) % 1;
      d.visible = sad.visible;
      d.position.y = 0.79 - k * 0.62;
      d.scale.set(0.045, 0.078, 0.045).multiplyScalar(Math.sin(Math.PI * k));
    });
    thought.visible = parent.visible && meeting > 0.45;
    thought.scale.setScalar(ease((3.2 - meeting) * 3) * ease((meeting - 0.45) * 3));
    heart.visible = n === 3 && age < 1.65;
    heart.position.set(0.85, 1.55 + age * 0.44, 2.54);
    // (in the group hug: to her and round her, and back again)
    const gk = hugT >= 0 ? ease(hugT / 0.65) * (1 - ease((hugT - 2.55) / 0.75)) : 0,
      gx = girl.x - ox,
      gz = girl.z - oz;
    const squeeze = bear => gk * (bear === chosen ? 1 : joining());
    const mom = squeeze(parent);
    const cuddle = held() * mom;
    closed.visible = cuddle > 0.45;
    if (closed.visible) happy.visible = false;
    if (mom > 0) {
      parent.position.x += (gx + 0.16 - parent.position.x) * mom;
      parent.position.z += (gz - 0.21 - parent.position.z) * mom;
      parent.position.y = 0.12 * cuddle + 0.14 * Math.sin(Math.PI * mom);
      parent.rotation.z = 0.065 * Math.sin(hugT * 5) * mom;
    }
    paws.forEach((paw, i) => {
      const side = i * 2 - 1;
      paw.visible = mom > 0.87;
      paw.position.set(gx + 0.11 + side * (0.46 - 0.23 * cuddle), 0.27 + girl.lift * 0.8, gz + 0.12);
      paw.rotation.z = -side * (0.1 + 0.36 * cuddle);
    });
    const sending = chosen === babies[0] && hugT > 0.72 && hugT < 2.55;
    kiss.visible = sending || cuddle > 0.4;
    if (kiss.visible) {
      const t = ease((hugT - 0.72) / 1.8);
      kiss.position.set(gx + (sending ? -0.4 : 0.18) + 0.16 * Math.sin(t * 7), 1.2 + t * 1.1, gz + 0.15);
      kiss.scale.setScalar(0.85 * Math.sin(Math.PI * t));
    }
    // (either side of her and one more on the right, never in front: the town's cameras look north, and she was lost behind them)
    const HUG = [
      [-0.5, 0.06],
      [0.5, 0.06],
      [0.92, -0.06]
    ];
    // (after the hug: quick, away with it)
    const away = n === 3 ? ease((age - 1.2) / 0.45) : 0;
    laden.forEach((m, i) => {
      m.visible = away < 0.5;
      plain[i].visible = !m.visible;
    });
    hatsBack.visible = flagsBack.visible = away >= 0.5 && walked !== 1;
    hatsBack.position.set(0.32 * away, 0.6 - 0.28 * away, -0.05);
    hatsBack.rotation.z = -0.55 * away;
    flagsBack.scale.x = Math.max(0.01, away);
    babies.forEach((b, i) => {
      const gone = i === 1 ? hidMint : hid,
        jump = Math.abs(Math.sin(gone * Math.PI * 4)) * 0.22;
      b.visible = hunt.home(i) && gone < 0.98;
      const x = px + 0.86 + i * 0.73 - hug * (0.44 + i * 0.18) - wait * (2.5 + i * 1.28);
      const bx = x + (porches[i][0] - x) * porch,
        // (at the party they jump for joy: party.js)
        joy = S.shared.cubsCheer > 0 ? Math.abs(Math.sin(time * 6 + i * 1.1)) * 0.4 : 0,
        by = 0.035 + 0.035 * Math.sin(time * 3 + i * 1.4) + joy + jump,
        z = pz + 0.31 + i * 0.13 - wait * 0.32,
        bz = z + (porches[i][1] - z) * porch - 3.6 * ease(gone);
      const k = squeeze(b),
        solo = k * (1 - joining()),
        side = i === 0 ? 1 : -1;
      const offset = side * 0.51 + (HUG[i][0] - side * 0.51) * joining();
      // Pink nuzzles her cheek, mint jumps in time with her, lavender tumbles in and back.
      const turn = i === 2 ? 2 * Math.PI * k : 0;
      const bounce = i === 1 ? 0.59 * skips() : i === 0 ? 0.42 * held() : 0;
      b.rotation.z = turn + (i === 0 ? 0.28 * solo * held() : 0.045 * Math.sin(time * 2 + i));
      b.position.set(
        bx + (gx + offset - bx) * k + 0.42 * Math.sin(turn),
        by + 0.42 * (1 - Math.cos(turn)) + bounce * solo + 0.19 * Math.sin(Math.PI * k),
        bz + (gz + HUG[i][1] - bz) * k
      );
      const squash = 0.12 * solo * (i === 1 ? 1 - skips() : Math.sin(Math.PI * k));
      b.scale.set(1 + squash, 1 - squash, 1);
    });
  }
  return {
    entry,
    /** the big bear is out: at its lemonade stand on the market (lemonade.js), the little ones at home */
    bearOut(out) {
      bearAway = out;
      parent.visible = !out;
    },
    // (for a test: the star's fall behind the doors)
    fall: starFalls,
    shots: [clearing],
    step,
    state: () => ({
      met: !!gear.metCub,
      cubs: count(),
      open: !!gear.biscuitOpen,
      door: opening,
      town: !!gear.biscuitOpen,
      bear: parent.visible,
      starFalls: falls,
      fallT,
      hugs,
      huggingBear: hugT < 0 ? null : join >= 0 ? 'all' : family.indexOf(chosen),
      family: family.map(b => S.onScreen(ox + b.position.x, b === parent ? 0.7 : 0.44, oz + b.position.z)),
      hugging: hugT >= 0,
      ...hunt.state()
    })
  };
}
