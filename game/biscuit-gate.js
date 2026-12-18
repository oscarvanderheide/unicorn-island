import { THREE, slab, blob, paper, whiteEdge, grassMap, grassBump } from './kit.js';
import { missing, valley, cub, biscuit, hedge, tree, cottage, mill, garland, love } from './biscuit-cards.js';
import { standCard } from './cardfield.js';
import { CLOUD } from './sweetcards.js';
import { rainbow, BANDS } from './wonders.js';

const X = -6,
  Z = 30;
export const cove = [
  [-19, 33],
  [-16, 26],
  [-15, 21],
  [-11, 19],
  [-2, 19],
  [3, 21],
  [4, 32],
  [1, 38],
  [-6, 39],
  [-16, 38]
];
const ease = t => {
  t = Math.max(0, Math.min(1, t));
  return t * t * (3 - 2 * t);
};
const butter = '#ffae44';
const coats = ['#f5798a', '#62c6ab', '#ae8ae8'];
const clearing = {
  name: 'biscuit',
  mist: true,
  zone: [-20, 29.9, 5, 40],
  ax: X,
  az: 33.4,
  span: 10.1,
  tall: 8.6,
  fx: 0.36,
  fz: 0.43,
  rise: 0.32,
  riseTall: 0.4,
  ly: 0.45,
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
  fx: 0.52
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
  const burst = (x, y, z, n = 12) => S.confetti(ox + x, y, oz + z, BANDS, n, S.starGeo, 1.9);
  const entry = rainbow(S, X - 6.55, 0, Z + 5, 3.4, false);
  root.add(slab(cove, 0, 0.91, paper('#f5d8b7', { map: grassMap, bump: grassBump }), paper('#91544b')));
  S.floor(0, cove, 0.3);
  stage.visible = false;
  // The whole accessible shoreline fits inside the clearing. No route round a hinge.
  const wall = (x, z, w, d) => S.wall(X + x, Z + z, w, d);
  wall(-7.65, 4, 2.4, 5);
  wall(7.65, 4, 2.4, 5);
  wall(0, 7.23, 8, 0.55);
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
    const puff = prop(i ? cloud.clone() : cloud, x, -3 - i * 0.24, y);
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
    prop(hedge(1.8, true), side * 5.96, 4.52, 0, wings);
    prop(hedge(1.15, false), side * 5.18, 5.32, 0, wings);
    ground(blob(side * 4.9, 2.2, 2.55, 3.86, 91, 36), 0.013, '#b1ce91');
  }
  for (let i = 0; i < 5; i++)
    ground(blob(0.16 * Math.sin(i), 0.48 + i * 0.67, 0.81, 0.28, 52 + i, 18), 0.022, '#fff0cc');
  const bush = prop(hedge(1.13, false), -3.18, 2.1, 0, wings);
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
  const film = new THREE.MeshBasicMaterial({ color: '#9deeff', transparent: true, opacity: 0.22, depthWrite: false });
  const bubble = group(0, 0, 0, stage);
  prop(new THREE.Mesh(sphere, film), 0, 0, 0, bubble).scale.setScalar(0.66);
  prop(new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.025, 6, 42), pearl), 0, 0, 0, bubble);
  prop(new THREE.Mesh(sphere, pearl), -0.33, 0.48, 0.41, bubble).scale.set(0.13, 0.04, 0.05);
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
    flight = null,
    peek = 0,
    opening = 0,
    meeting = 0,
    leap = 0;
  const count = () => gear.cubsHome || 0;
  const point = () =>
    [
      [-3.14, 1.35, 1.83],
      [1.87, 1.99, 4.12],
      [-1.3, 1.24, 5.25]
    ][count()];
  function guide() {
    if (S.playing() || flight || gear.biscuitOpen) return;
    if (count() === 3) {
      S.walkThen(ox, oz + 1.55, open, 1);
      return;
    }
    if (gear.metCub) {
      peek = 1;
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
  function rescue() {
    if (S.playing() || flight || leap || !bubble.visible) return;
    const [x, , z] = point();
    S.walkThen(
      ox + (count() === 1 ? 0.97 : x + 0.93),
      oz + z + (count() === 1 ? 0.92 : 0.42),
      () => {
        if (flight || S.playing() || !bubble.visible) return;
        // The middle cub is too high. Spring off a jelly and pop it at the top of the jump.
        leap = count() === 1 ? 0.46 : 0.16;
        girl.hopV = count() === 1 ? 4.7 : 2.4;
        sfx.hop();
      },
      1.2
    );
  }
  const jelly = prop(new THREE.Mesh(sphere, paper('#df5169')), 0.97, 5.04);
  const cap = prop(new THREE.Mesh(sphere, paper('#ffb6c8')), 0, 0, 0.68, jelly);
  cap.scale.set(0.74, 0.37, 0.74);
  const help = () => {
    if (bubble.visible) rescue();
    else guide();
  };
  for (const o of [parent, bubble, leaves, bush, jelly, ...babies]) {
    o.userData.mobileTarget = o.userData.tapWhenVisible = true;
    S.tap(
      o,
      o === bubble || o === bush || o === jelly || babies.includes(o) ? help : guide,
      o === parent ? 'honingbeer' : o === leaves ? 'koekpoort' : o === bubble ? 'welp' : undefined
    );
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
  function step({ dt }) {
    back.visible = !!gear.biscuitOpen;
    if (!gear.biscuitOpen && !gear.cubsHome && !gear.metCub) opening = 0;
    if (girl.z < oz - 11 || Math.abs(girl.x - ox) > 18) {
      landed = false;
      stage.visible = town.visible = false;
      leaves.visible = wings.visible = false;
      return;
    }
    stage.visible = true;
    // Anchor a story save here once her feet touch the ground.
    if (!landed && !S.playing() && S.where() === 'regenboog' && girl.z > oz && girl.z < oz + 7) {
      landed = true;
      S.save();
    }
    time += dt;
    age += dt;
    peek = Math.max(0, peek - dt);
    meeting = Math.max(0, meeting - dt);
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
    wings.visible = leaves.visible = girl.z > oz - 1.3;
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
    thought.visible = meeting > 0.45;
    thought.scale.setScalar(ease((3.2 - meeting) * 3) * ease((meeting - 0.45) * 3));
    heart.visible = n === 3 && age < 1.65;
    heart.position.set(0.85, 1.55 + age * 0.44, 2.54);
    const active = !!gear.metCub && n < 3 && !flight && meeting < 0.55;
    bubble.visible = !!active;
    jelly.visible = active && n === 1;
    jelly.scale.set(0.55, 0.22 + 0.04 * Math.sin(age * 5) + leap * 0.33, 0.52);
    if (active) {
      const [x, y, z] = point(),
        bounce = Math.sin(age * 3);
      bubble.position.set(x + (n === 2 ? 0.99 * Math.sin(age * 2) : 0), y + 0.21 * bounce + 0.23 * peek, z);
      const appear = ease((n === 0 ? 0.55 - meeting : age) * 1.8);
      bubble.position.y -= (1 - appear) * 0.66;
      bubble.scale.setScalar(0.54 + 0.46 * appear + peek * 0.12);
      if (n === 0) bush.rotation.z = 0.09 * Math.sin(time * 8);
    }
    if (leap) {
      leap = Math.max(0, leap - dt);
      if (!leap) {
        flight = { p: bubble.position.clone(), t: 0 };
        bubble.visible = jelly.visible = false;
        const p = flight.p;
        burst(p.x, p.y, p.z);
        sfx.peep();
      }
    }
    if (flight) flight.t += dt;
    babies.forEach((b, i) => {
      b.visible = i < n || (i === n && !!(active || flight));
      if (!b.visible) return;
      const home = [parent.position.x + 0.86 + i * 0.73, 0.04, parent.position.z + 0.31 + i * 0.13];
      if (n === 3) {
        home[0] -= hug * (0.44 + i * 0.18);
        home[0] -= wait * (2.5 + i * 1.28);
        home[2] -= wait * 0.32;
      }
      if (i < n) {
        b.position.set(...home);
        b.position.y += Math.max(0, Math.sin(time * 5 + i * 1.4)) * 0.125;
      } else {
        b.position.copy(flight ? flight.p : bubble.position);
        b.position.y -= 0.4;
        if (flight) {
          const k = ease(flight.t / 1.26);
          b.position.lerp(new THREE.Vector3(...home), k);
          b.position.y += Math.sin(Math.PI * k) * 1.24;
          b.rotation.z = 0.35 * Math.sin(2 * Math.PI * k);
        }
      }
    });
    if (flight && flight.t >= 1.26) {
      flight = null;
      gear.cubsHome = n + 1;
      age = 0;
      sfx.note([523, 659, 784][n]);
      sfx.giggle();
      burst(1.4 + n * 0.73, 0.9, 2.8);
      S.save();
    }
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
      focus: bubble.visible ? bubble.position.toArray() : null
    })
  };
}
