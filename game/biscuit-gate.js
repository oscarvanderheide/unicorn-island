import { cubHunt } from './cub-hunt.js';
import { THREE, slab, blob, paper, whiteEdge, grassMap, grassBump, inPoly } from './kit.js';
import { leafPiles } from './leafpile.js';
import { missing, valley, cub, biscuit, hedge, tree, cottage, mill, garland, love } from './biscuit-cards.js';
import { standCard } from './cardfield.js';
import { CLOUD } from './sweetcards.js';
import { rainbow, BANDS } from './wonders.js';

const X = -6,
  Z = 30;
// The south of the candy island, one land with the rest (Oscar: "think about the positioning of the gate s.t. it also
// makes sense when flying over the world later on in the game with the unicorn"). From above it is a pear: the round
// island, and below it a wide lower part, its north end tucked into the round shore. A biscuit wall with the doors in it
// runs right across from sea to sea; north of it the village, south of it the walled bay the rainbow comes down in, with
// the pond in its little southern cove. (It used to be a separate plate on a narrow neck.)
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
  [-16, -33],
  [-21.5, -27],
  [-25, -19],
  [-26.3, -8],
  [-26.5, 1],
  [-26, 8],
  [-23.5, 13],
  [-17, 15.5],
  [-10, 16],
  [-7.5, 18],
  [-2, 20],
  [3.5, 19.8],
  [7.5, 17.8],
  [11, 15.2],
  [16, 13.8],
  [20.5, 10],
  [22.5, 3],
  [23.5, -5],
  [25, -14],
  [24.5, -21],
  [21, -28],
  [0, -20],
  [-12, -28]
]).map(([x, z]) => [x + X, z + Z]);
const ease = t => {
  t = Math.max(0, Math.min(1, t));
  return t * t * (3 - 2 * t);
};
const butter = '#ffae44';
const coats = ['#f5798a', '#62c6ab', '#ae8ae8'];
const clearing = {
  name: 'biscuit',
  mist: true,
  zone: [-38, 29.9, 13, 49],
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
const square = {
  ...clearing,
  name: 'bakery',
  zone: [-20, 18.95, 5, 29.91],
  az: 25.5,
  span: 12,
  tall: 9,
  ly: 1.25,
  rise: 0.22,
  fx: 0.52,
  fz: 0.43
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
  // the walled bay's sandy lawn, inside the pink rim
  ground(
    smooth([
      [-24.2, -0.9],
      [-24.6, 7],
      [-22, 11.4],
      [-16.6, 13.7],
      [-9.6, 14.2],
      [-6.6, 16.2],
      [-1.8, 18.1],
      [3.3, 17.9],
      [6.8, 16.1],
      [10.3, 13.6],
      [15.5, 12.2],
      [19.2, 8.7],
      [21, 3],
      [21, -0.9]
    ]),
    0.006,
    '#f5d8b7'
  );
  const burst = (x, y, z, n = 12) => S.confetti(ox + x, y, oz + z, BANDS, n, S.starGeo, 1.9);
  // (against the wall at the back of the bay's west end, so the way west runs in front of it, never behind it)
  const entry = rainbow(S, X - 21.2, 0, Z + 3.6, 3.4, false);
  // (the island's own candy pink, a hair under it where they overlap; the walled bay's sandy lawn lies on it)
  root.add(slab(cove, -0.004, 0.91, paper('#f4d2de', { map: grassMap, bump: grassBump }), paper('#91544b')));
  // Where she can walk, for now: the walled bay and the village behind the doors. The land either side of the village
  // is there to be seen (from the bay, from the air) until the town is built on it (docs/islands/regenboog-town-plan.md).
  const walk = smooth([
      [-26.5, -3],
      [-6, -3],
      [-6, -11],
      [6, -11],
      [6, -3],
      [23.5, -3],
      [22.5, 3],
      [20.5, 10],
      [16, 13.8],
      [11, 15.2],
      [7.5, 17.8],
      [3.5, 19.8],
      [-2, 20],
      [-7.5, 18],
      [-10, 16],
      [-17, 15.5],
      [-23.5, 13],
      [-26, 8]
    ]).map(([x, z]) => [x + X, z + Z]);
  S.floor(0, walk, 0.3);
  // Sprinkle heaps in the bay's west end, near the rainbow's foot (Oscar: "there should be sprinkles in this part
  // already"): walk into one and the sprinkles burst up and patter down, and lie where they fall to be kicked again
  // (leafpile.js, as the forest's leaf piles)
  const sprinkles = leafPiles(
    S,
    [
      [X - 20.2, Z + 7.2, 60, 1.1],
      [X - 14.2, Z + 9.6, 50, 1]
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
  for (const [x0, x1] of [
    [-26.1, -4.75],
    [4.75, 22.4]
  ])
    root.add(
      slab(
        [
          [X + x0, Z - 1.75],
          [X + x1, Z - 1.75],
          [X + x1, Z - 0.95],
          [X + x0, Z - 0.95]
        ],
        1.55,
        1.55,
        crust,
        brick
      )
    );
  stage.visible = false;
  // The whole accessible shoreline fits inside the clearing. No route round a hinge.
  const wall = (x, z, w, d) => S.wall(X + x, Z + z, w, d);
  wall(-14, -0.25, 12, 1.98);
  wall(13, -0.25, 11, 1.98);
  wall(0, -8, 10, 1.9);
  wall(-7, -3, 1.8, 4);
  wall(7, -3, 1.8, 4);
  for (const side of [-1, 1]) wall(side * 4.3, 0, 2.43, 0.46);
  const latch = wall(0, 0, 2, 0.52);
  // A line of high cloud behind the rainbow catches the eye at the top of the arc.
  const cloud = standCard(CLOUD, 2.38);
  for (const [i, [x, y]] of [
    [-18, 8],
    [-12, 11.1],
    [-6, 7.8],
    [-1, 10.4],
    [5, 8.7]
  ].entries()) {
    const puff = prop(i ? cloud.clone() : cloud, x - 10, 4 - i * 0.24, y);
    puff.castShadow = false;
  }
  const leaves = group(0, 0, 0, stage);
  const left = prop(biscuit(), -2.33, 0, 0, leaves);
  const right = prop(left.clone(), 2.33, 0, 0, leaves);
  right.scale.x = -1;
  const wings = group(0, 0, 0, stage);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      prop(
        tree(7.8 - i * 0.81, ['#e7959e', '#b799d0', '#efa77e'][i]),
        side * (5 + i * 1.52),
        -0.38 - i * 0.21,
        0,
        wings
      );
      prop(hedge(2.3, i === 1), side * (4.03 + i * 1.56), 0.24 + i * 0.75, 0, wings);
    }
    prop(tree(4.5, '#ffb3bd'), side * 4.68, 0.74, 0, wings);
    prop(hedge(1.05, false), side * 4.31, 1.44, 0, wings);
    ground(blob(side * 4.9, 2.2, 2.55, 3.86, 91, 36), 0.013, '#b1ce91');
  }
  for (let i = 0; i < 5; i++)
    ground(blob(0.16 * Math.sin(i), 0.48 + i * 0.67, 0.81, 0.28, 52 + i, 18), 0.022, '#fff0cc');
  // The wall either side of the doors, lined with trees.
  for (const s of [-1, 1]) {
    for (let j = 0; j < 5; j++) {
      const x = s * (9 + j * 2.35);
      prop(tree(4.4 + 1.3 * Math.sin(j + 1), s < 0 ? '#ed92ac' : '#8cceb2'), x, 0.04 - j * 0.12);
      prop(hedge(1.7, j % 2), x, 0.85 - j * 0.13);
    }
    ground(blob(10 * s, 2.4, 7, 2.53, 43, 48), 0.011, s < 0 ? '#c3d891' : '#a6d9bb');
  }
  // Biscuits laid like stepping stones from the rainbow's foot towards the doors; they are eaten up once she has met the bear.
  const biscuits = [];
  for (let i = 0; i < 13; i++) {
    const x = -15.2 + i * 1.13,
      z = 6.5 - i * 0.08 + 0.4 * Math.sin(i * 0.47);
    const disc = ground(blob(x, z, 0.44, 0.35, 130 + i, 14), 0.025, '#fff0c8');
    biscuits.push(disc);
    disc.userData.tapWhenVisible = true;
    S.tap(disc, () => {
      if (disc.visible && !S.playing()) S.walkThen(ox + x, oz + z, () => {});
    });
  }
  const hunt = cubHunt(S, { prop, ground, wall, ox, oz, burst, coats });
  // Beyond the doors. The high skyline also keeps the old summit out of the picture.
  const town = group(0, 0, 0, stage);

  prop(valley(), 0, -10.65, -0.3, town);
  for (const s of [-1, 1]) {
    prop(tree(4.56, '#ffaabd'), s * 3, -9.41, 0, town);
    prop(hedge(1.91, false), s * 2.35, -7.12, 0, town);
    prop(tree(6.6, '#93d1c2'), s * 6.8, -8.17, 0, town);
  }
  const bakery = prop(cottage(3.7, '#e36277', '#ed9d59'), 0, -6.45, 0, town);
  prop(cottage(3.35, '#58afac', '#eaa476'), -4.25, -5.56, 0, town);
  prop(cottage(4.03, '#ae75b7', '#ffc879'), 4.6, -5.8, 0, town);
  const axle = group(3.65, 1.22, -5.1, town);
  prop(mill(), 0, 0, -1.19, axle);
  for (const side of [-1, 1]) {
    prop(garland(), side * 4.12, -4.88, 3.55, town).rotation.z = side * 0.09;
    prop(hedge(1.48, false), side * 5.48, -3.96, 0, town);
    prop(tree(5.2, side > 0 ? '#ffb4b3' : '#9ed8c8'), side * 6.28, -2.16, 0, town);
    prop(hedge(1.35, true), side * 5.3, -1.75, 0, town);
  }
  ground(
    [
      [-0.7, 0],
      [0.7, 0],
      [1.81, -6.6],
      [-1.81, -6.6]
    ],
    0.012,
    '#fcedc2'
  );
  ground(blob(0, -3.35, 3.11, 1.66, 66, 50, 0.022), 0.023, '#f6be91');
  ground(blob(0, -3.35, 2.89, 1.52, 66, 50, 0.022), 0.034, '#fff0c8');
  ground(
    [
      [2, -6.9],
      [5, -6.9],
      [5, -4],
      [8, -3],
      [8, -1.6],
      [3.6, -3]
    ],
    0.026,
    '#94584a'
  );
  const neighbours = [-1, 1].map((s, i) => prop(cub(coats[i], false, 0.94), s * 2.73, -4.53, 0, town));
  wall(3.91, -5.7, 1.46, 1.13);
  wall(-4.18, -5.83, 1.33, 0.68);
  // A passage through the bakery connects this opening to the rest of Candy Island.
  S.door('bakker', [X - 0.65, Z - 6.19, X + 0.65, Z - 5.73], [X, Z - 4.73], [0, -1], true);
  S.door('bakker', [-12.02, 14.31, -10.61, 14.69], [-11.3, 15.08], [0, -1], true, null, 0, () => !!gear.biscuitOpen);
  S.tap(
    bakery,
    () => {
      if (gear.biscuitOpen && !S.playing()) S.walkThen(ox, oz - 5.53, () => S.through('bakker', 0));
    },
    'bakker'
  );
  // The heart framed by the original arch marks the return passage.
  const back = put(love(), -11.31, 1.05, 13.4);
  back.userData.tapWhenVisible = true;
  S.tap(
    back,
    () => {
      if (gear.biscuitOpen && !S.playing()) S.walkThen(ox - 5.31, oz - 15.04, () => S.through('bakker', 1));
    },
    'terugbakker'
  );
  const parent = group(0.85, 0, 2.54, stage);
  const sad = prop(cub(butter, true), 0, 0, 0, parent);
  const happy = prop(cub(butter), 0, 0, 0, parent);
  const thought = prop(missing(coats), 0.94, 2.54, 1.48);
  const heart = prop(love(), 0, 0, 0, stage);
  const pearl = new THREE.MeshBasicMaterial({ color: '#fff8eb', side: THREE.DoubleSide });
  const sphere = new THREE.SphereGeometry(1, 24, 16);
  const babies = coats.map(c => prop(cub(c, false, 0.84), 0, 0, 0, stage));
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
  // Windows wake up in sequence as the light reaches each house.
  const windows = [];
  for (const [x, z, h] of [
    [0, -6.45, 3.7],
    [-4.25, -5.56, 3.35],
    [4.6, -5.8, 4.03]
  ]) {
    const glow = gold.clone();
    for (const side of [-1, 1]) {
      const pane = prop(new THREE.Mesh(paneGeo, glow), x + side * h * 0.25, z + 0.04, h * 0.3, town);
      pane.scale.set(1.48, 1.66, 1);
    }
    windows.push(glow);
  }
  const motes = Array.from({ length: 36 }, (_, i) => prop(new THREE.Mesh(S.starGeo, pearl), 0, 0, 0, town));
  let landed = false;
  let time = 0,
    age = 0,
    last = -1,
    opening = 0,
    meeting = 0,
    sniff = 0;
  const count = () => gear.cubsHome || 0;
  function guide() {
    if (S.playing() || gear.biscuitOpen || !parent.visible) return;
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
    S.tap(o, guide, o === parent ? 'honingbeer' : o === leaves ? 'koekpoort' : undefined);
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
  function step(e) {
    const { dt } = e;
    back.visible = !!gear.biscuitOpen;
    if (!gear.biscuitOpen && !gear.cubsHome && !gear.metCub) opening = 0;
    if (girl.z < oz - 11 || Math.abs(girl.x - ox) > 33 || girl.z > oz + 19) {
      landed = false;
      // From high up (flying over on the unicorn, or the world seen whole) the bay, the wall and the village are there as
      // they are: the doors as she left them. Down on the island it is put away, so the shots on its south shore, which
      // look north from over the wall, see past it.
      const high = S.camAt()[2] > 22;
      stage.visible = high;
      town.visible = high && !!gear.biscuitOpen;
      leaves.visible = wings.visible = high;
      left.position.x = gear.biscuitOpen ? -8.23 : -2.33;
      right.position.x = -left.position.x;
      return;
    }
    stage.visible = true;
    sprinkles.step(e);
    // Anchor a story save here once her feet touch the ground.
    if (!landed && !S.playing() && S.where() === 'regenboog' && girl.z > oz && girl.z < oz + 17) {
      landed = true;
      S.save();
    }
    time += dt;
    age += dt;

    meeting = Math.max(0, meeting - dt);
    parent.visible = true;
    for (const d of biscuits) d.visible = !gear.metCub;
    // Before they have met, his sniffing carries a little way: something round the bend is sad.
    sniff -= dt;
    if (!gear.metCub && sniff < 0 && Math.hypot(girl.x - ox - 0.85, girl.z - oz - 2.54) < 15) {
      sniff = 3.2;
      sfx.sniff();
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
    town.visible = door > 0;
    windows.forEach((mat, i) => {
      mat.opacity = ease((door - 0.17 - i * 0.22) * 4) * (0.57 + 0.11 * Math.sin(time * 2 + i));
    });
    wings.visible = leaves.visible = girl.z > oz - 1.3 || S.camAt()[2] > 22;
    left.position.x = -2.33 - door * 5.9;
    right.position.x = -left.position.x;
    axle.rotation.z -= dt * 0.48;
    neighbours.forEach((v, i) => (v.position.y = Math.max(0, Math.sin(time * 4 + i * 3)) * 0.22));
    motes.forEach((m, i) => {
      const k = (time * 0.19 + i * 0.382) % 1;
      m.position.set(Math.sin(i * 31.7) * 5 + 0.28 * Math.sin(time + i), k * 4, -1 - (i % 6));
      m.rotation.z = time + i;
      m.scale.setScalar(1.46 * Math.sin(k * Math.PI) ** 2 * (0.59 + 0.41 * Math.sin(time * 4 + i)));
    });
    // The last little bear leads the family back to the lock. Wait for the child to follow.
    const wait = n === 3 ? ease((age - 1.5) / 1.4) : 0;
    const hug = n === 3 ? Math.sin(Math.PI * ease(age / 1.5)) : 0;
    const cross = ease((door - 0.28) / 0.72);
    parent.position.set(
      0.85 + 0.42 * wait + 0.45 * hug,
      Math.abs(Math.sin(time * 7)) * 0.16 * (wait * (1 - wait) * 4 + cross * (1 - cross) * 4),
      2.54 - 1.67 * wait - 4.88 * cross
    );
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
    babies.forEach((b, i) => {
      b.visible = hunt.home(i) && parent.visible;
      const x = parent.position.x + 0.86 + i * 0.73 - hug * (0.44 + i * 0.18) - wait * (2.5 + i * 1.28);
      b.position.set(
        x,
        0.04 + Math.max(0, Math.sin(time * 5 + i * 1.4)) * 0.125,
        parent.position.z + 0.31 + i * 0.13 - wait * 0.32
      );
    });
  }
  return {
    entry,
    shots: [clearing, square],
    step,
    state: () => ({
      met: !!gear.metCub,
      cubs: count(),
      open: !!gear.biscuitOpen,
      door: opening,
      town: town.visible,
      bear: parent.visible,
      ...hunt.state()
    })
  };
}
