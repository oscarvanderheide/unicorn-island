// The gnomes by the bluebells (docs/islands/bos.md): four little doors, three in fat old trees and one in a stump. A tap at
// a door and its gnome comes out and climbs on top of the others. They want to be as tall as she is. With all four up,
// the top one looks her in the eye and lifts his hat; then the lot comes down, and they get up with each other's hats on.
// The order matters: somebody who carries a gnome much bigger than himself gives way at once.
import { THREE } from './kit.js';
import { standCard } from './cardfield.js';
import { E, S as curve, P, C, U, piece, ink, eye } from './cut.js';

const SKIN = '#F3C6A0',
  DARK = '#4B3D3D',
  BARK = '#7A5A3E',
  WOOD = '#C79A66',
  GLOW = '#F6D98A';
// `size`: how tall with his hat on, in steps, the biggest first; his door has the colour of his hat
const GNOMES = [
  { size: 0.62, hat: '#D8574F', coat: '#5E86A8', beard: '#F4ECDC' },
  { size: 0.54, hat: '#E6B748', coat: '#8D6AA8', beard: '#C9854A' },
  { size: 0.45, hat: '#7FA8D2', coat: '#CF6F5A', beard: '#7A5A3E', braids: true },
  { size: 0.36, hat: '#ED80AB', coat: '#83B767', beard: '#F4ECDC' }
];
export const TALL = 178, // a gnome's drawing, feet to tip, in units
  SHOULDER = 114, // how high the next one stands on him: on his squashed hat
  HEAD = 90; // where a hat's card starts

export const body = (o, up) => ({
  w: 120,
  h: 122,
  draw(g) {
    g.save();
    g.translate(60, 114);
    for (const k of [-1, 1]) piece(g, DARK, E(k * 15, -6, 15, 9));
    for (const k of [-1, 1]) {
      piece(g, o.coat, up ? C(k * 26, -44, k * 42, -90, 9, 8) : C(k * 26, -44, k * 41, -22, 9, 8));
      piece(g, SKIN, up ? E(k * 42, -94, 9, 9) : E(k * 42, -16, 9, 9));
    }
    piece(
      g,
      o.coat,
      curve([
        [-30, -10],
        [-32, -40],
        [-18, -62],
        [18, -62],
        [32, -40],
        [30, -10],
        [0, -5]
      ])
    );
    if (o.braids) for (const k of [-1, 1]) piece(g, o.beard, C(k * 32, -66, k * 36, -34, 9, 6));
    piece(g, SKIN, E(0, -76, 33, 27));
    if (!o.braids)
      piece(
        g,
        o.beard,
        curve([
          [-34, -78],
          [-20, -64],
          [0, -66],
          [20, -64],
          [34, -78],
          [30, -44],
          [2, -18],
          [-28, -44]
        ])
      );
    for (const k of [-1, 1]) {
      eye(g, k * 13, -79, 4.8);
      ink(g, 'rgba(240,120,150,.4)', E(k * 23, -70, 6, 4.5));
    }
    piece(g, '#EBA583', E(0, -70, 8, 6.5), 0.5);
    g.restore();
  }
});
export const hat = (col, flat) => ({
  w: 104,
  h: 104,
  draw(g) {
    g.save();
    g.translate(52, 186);
    if (flat)
      piece(
        g,
        col,
        curve([
          [-42, -88],
          [-34, -110],
          [0, -116],
          [34, -110],
          [42, -88],
          [0, -94]
        ])
      );
    else
      piece(
        g,
        col,
        curve([
          [-42, -88],
          [-28, -122],
          [-8, -160],
          [16, -176],
          [18, -150],
          [30, -116],
          [42, -88],
          [0, -94]
        ])
      );
    g.restore();
  }
});
/** the frame of a little door at (x, y) (the middle of its sill), and the light inside */
const hole = (g, x, y) => {
  piece(
    g,
    WOOD,
    U(
      E(x, y - 28, 21, 23),
      P([
        [x - 21, y - 28],
        [x + 21, y - 28],
        [x + 21, y + 1],
        [x - 21, y + 1]
      ])
    ),
    0.5
  );
  ink(
    g,
    GLOW,
    U(
      E(x, y - 28, 16, 18),
      P([
        [x - 16, y - 28],
        [x + 16, y - 28],
        [x + 16, y],
        [x - 16, y]
      ])
    )
  );
};
const oldTree = (leaf, leaf2) => ({
  w: 300,
  h: 420,
  draw(g) {
    piece(
      g,
      BARK,
      P([
        [100, 230],
        [200, 230],
        [208, 340],
        [244, 408],
        [194, 398],
        [150, 410],
        [106, 398],
        [56, 408],
        [92, 340]
      ])
    );
    ink(
      g,
      'rgba(255,240,210,.14)',
      P([
        [104, 230],
        [122, 230],
        [112, 396],
        [74, 402],
        [98, 340]
      ])
    );
    piece(
      g,
      leaf2,
      curve([
        [30, 190],
        [44, 90],
        [150, 30],
        [256, 90],
        [270, 190],
        [210, 236],
        [150, 222],
        [90, 236]
      ])
    );
    piece(
      g,
      leaf,
      curve([
        [60, 150],
        [80, 70],
        [150, 22],
        [220, 70],
        [236, 150],
        [150, 176]
      ])
    );
    hole(g, 150, 402);
    piece(g, WOOD, E(150, 304, 11, 11), 0.4);
    ink(g, GLOW, E(150, 304, 7.5, 7.5));
  }
});
const stump = {
  w: 170,
  h: 130,
  draw(g) {
    piece(
      g,
      BARK,
      P([
        [42, 36],
        [128, 36],
        [132, 84],
        [160, 122],
        [118, 114],
        [85, 122],
        [52, 114],
        [10, 122],
        [38, 84]
      ])
    );
    piece(g, '#E2C79A', E(85, 34, 45, 15), 0.6);
    ink(g, '#C79A66', E(85, 34, 27, 8));
    ink(g, '#E2C79A', E(85, 34, 22, 6));
    hole(g, 85, 114);
  }
};
const door = col => ({
  w: 40,
  h: 56,
  draw(g) {
    piece(
      g,
      col,
      U(
        E(20, 22, 16, 18),
        P([
          [4, 22],
          [36, 22],
          [36, 52],
          [4, 52]
        ])
      )
    );
    piece(g, '#FFF3A2', E(20, 20, 6, 6), 0.4);
    piece(g, DARK, E(30, 34, 2.8, 2.8), 0.3);
  }
});
const flower = col => ({
  w: 60,
  h: 80,
  draw(g) {
    piece(g, '#548557', C(30, 74, 30, 30, 3));
    piece(g, '#87b958', E(40, 60, 11, 5, -0.6));
    for (let i = 0; i < 5; i++) piece(g, col, E(30 + 12 * Math.cos(i * 1.257), 24 + 12 * Math.sin(i * 1.257), 9, 8));
    piece(g, '#fff0cc', E(30, 24, 7, 7));
  }
});

const clamp = k => Math.max(0, Math.min(1, k)),
  ease = k => k * k * (3 - 2 * k),
  arc = k => 4 * k * (1 - k);

/** `homes`: four spots [x, z], the biggest gnome's first (the third lives in the stump, the others in trees); `spots`: where
 *  a tower can stand, the first one she is not on is taken; `flutter(x, z)`: a butterfly comes there */
export function gnomeTower(S, { homes, spots, ground, flutter }) {
  const { root, sfx, girl } = S,
    [ox, oz] = S.at([0, 0]),
    unit = 2.9 / 420,
    LEAVES = [['#8FAE55', '#728F44'], ['#86A64F', '#69863F'], null, ['#93B05A', '#768F48']];
  // (the flowers by the doors: also those of saves from when one gnome planted them)
  const planted = () => Math.min(3, S.gear.woodFlowers ?? Math.max(0, ...(S.gear.gardens || [])));

  const folk = GNOMES.map((o, i) => {
    const [x, z] = homes[i],
      k = o.size / TALL,
      place = new THREE.Group();
    place.position.set(x, ground(x, z), z);
    root.add(place);
    const wood = standCard(i === 2 ? stump : oldTree(...LEAVES[i]), i === 2 ? 130 * unit : 2.9);
    place.add(wood);
    // the door, on its hinge
    const leaf = standCard(door(o.hat), 56 * unit * 0.86),
      hinge = new THREE.Group();
    leaf.position.x = 17 * unit;
    hinge.position.set(-17 * unit, (i === 2 ? 13 : 15) * unit, 0.02);
    hinge.add(leaf);
    place.add(hinge);
    // what a finger finds: the whole foot of the trunk and the grass round it, for the door itself is small
    const pad = new THREE.Mesh(new THREE.BoxGeometry(i === 2 ? 1.05 : 1.2, 0.85, 0.7), new THREE.MeshBasicMaterial({ visible: false }));
    // (a box out over the grass, or a finger just before the door finds the ground first)
    pad.position.set(0, 0.4, 0.27);
    pad.userData.live = pad.userData.walkIn = true;
    place.add(pad);
    S.solid({ x, z, r: i === 2 ? 0.34 : 0.42 });

    const g = new THREE.Group(),
      down = standCard(body(o, false), 122 * k),
      up = standCard(body(o, true), 122 * k),
      cap = new THREE.Group(),
      point = standCard(hat(o.hat, false), 104 * k),
      flat = standCard(hat(o.hat, true), 104 * k);
    g.add(down, up);
    cap.add(point, flat);
    for (const m of [g, cap]) {
      m.visible = false;
      m.userData.live = m.userData.walkIn = m.userData.tapWhenVisible = m.userData.mobileTarget = true;
      root.add(m);
      S.tap(m, tickle);
    }
    S.tap(pad, () => knock(i), 'kabouter' + i);
    return {
      i,
      k,
      x,
      z,
      place,
      wood,
      hinge,
      g,
      down,
      up,
      cap,
      flat,
      point,
      does: 'home',
      t: 0,
      level: -1,
      wears: i,
      open: 0,
      rattle: 0,
      step: 0,
      lean: 0
    };
  });
  const blooms = [0, 1, 3].map(i => {
    // (beside the pad, not on it: the butterfly that comes to it would take the taps meant for the door)
    const x = homes[i][0] - 0.74,
      z = homes[i][1] + 0.34,
      m = standCard(flower(GNOMES[i].hat), 0.3);
    m.position.set(x, ground(x, z), z);
    m.userData.walkIn = true;
    root.add(m);
    return m;
  });

  let tower = [], // who climbs up, from below
    mode = 'build', // build, hello, fall, home
    t = 0,
    clock = 0,
    idle = 0,
    poke = 0,
    base = spots[0],
    bloom = 9,
    rounds = 0;
  const block = S.solid({ x: base[0], z: base[1], r: 0 });
  const standing = () => tower.filter(f => f.does === 'up');
  const heightOf = n => tower.slice(0, n).reduce((h, f) => h + SHOULDER * f.k, 0);
  // how hard it is: the most that anybody is bigger than the one who carries him
  const strain = up => up.reduce((s, f, n) => (n ? Math.max(s, up[n - 1].i - f.i) : s), 0);
  const fromDoor = f => Math.hypot(f.g.position.x - f.x, f.g.position.z - f.z - 0.12);

  function knock(i) {
    const f = folk[i];
    idle = 0;
    sfx.knock();
    f.rattle = 0.4;
    // (nobody at home, or they are just tumbling: the door rattles, and up there they wobble from laughing)
    if (mode !== 'build' || f.does !== 'home') {
      if (f.does === 'up' && mode === 'build') {
        poke = 1;
        sfx.giggle();
      }
      return;
    }
    if (!tower.length)
      base =
        spots.find(q => [girl, S.uni].every(p => !p || Math.hypot(p.x - ox - q[0], p.z - oz - q[1]) > 0.95)) ||
        spots[0];
    f.level = tower.length;
    f.wears = i;
    tower.push(f);
    go(f, 'out', [f.x, f.z + 0.12], base);
    sfx.door();
  }
  function go(f, does, from, to) {
    Object.assign(f, { does, from, to, t: 0 });
  }
  // a tap on the tower: they laugh and wobble; another at once, and down it comes
  function tickle() {
    idle = 0;
    if (mode !== 'build' || !standing().length) return;
    sfx.giggle();
    if (poke > 0.35 && tower.every(f => f.does === 'up')) fall();
    else poke = 1;
  }
  function fall() {
    mode = 'fall';
    t = 0;
    sfx.whoosh();
    // everybody gets the hat of somebody else
    const n = tower.length,
      turn = n > 1 ? 1 + (rounds % (n - 1)) : 0;
    tower.forEach((f, j) => {
      const side = j % 2 ? -1 : 1;
      f.does = 'fall';
      f.start = f.g.position.toArray();
      f.to = [base[0] + side * (0.28 + 0.2 * j), base[1] + 0.14 + 0.1 * (j % 3)];
      f.side = side;
      f.wears = tower[(j + turn) % n].i;
      f.capFrom = f.cap.position.clone();
    });
    rounds++;
  }

  /** puts the hat he wears on f's head: a big one comes down over a small one's eyes */
  function wear(f, squashed, lift = 0) {
    const h = folk[f.wears];
    h.cap.position
      .set(0, (HEAD * f.k - Math.max(0, h.k - f.k) * 14) * f.g.scale.y + lift, 0.014)
      .applyEuler(f.g.rotation)
      .add(f.g.position);
    h.cap.rotation.copy(f.g.rotation);
    h.cap.visible = f.g.visible;
    h.cap.scale.setScalar(f.g.scale.x);
    h.flat.visible = squashed;
    h.point.visible = !squashed;
  }
  /** along his line from `from` to `to`, round her if she stands in the way; true once he is there */
  function walk(f, dt, speed) {
    f.t = Math.min(1, f.t + (dt * speed) / (Math.hypot(f.to[0] - f.from[0], f.to[1] - f.from[1]) || 1));
    let x = f.from[0] + (f.to[0] - f.from[0]) * f.t,
      z = f.from[1] + (f.to[1] - f.from[1]) * f.t;
    const hx = girl.x - ox,
      hz = girl.z - oz,
      d = Math.hypot(x - hx, z - hz);
    if (d < 0.5 && d > 0.001) {
      x = hx + ((x - hx) / d) * 0.5;
      z = hz + ((z - hz) / d) * 0.5;
    }
    f.step += dt * 9;
    f.g.position.set(x, ground(x, z) + 0.05 * Math.abs(Math.sin(f.step)), z);
    f.lean = Math.floor(f.step / Math.PI) % 2 ? 0.1 : -0.1;
    // (small in the doorway, his own size on the grass)
    f.g.scale.setScalar(0.55 + 0.45 * clamp(fromDoor(f) / 0.5));
    return f.t >= 1;
  }

  function step({ dt }) {
    if (!root.visible) return;
    const past = at => t >= at && t - dt < at;
    clock += dt;
    idle += dt;
    t += dt;
    bloom += dt;
    poke = Math.max(0, poke - dt * 0.9);
    // left alone: down they come, and in they go
    const far = Math.hypot(girl.x - ox - base[0], girl.z - oz - base[1]) > 8;
    if (mode === 'build' && tower.length && tower.every(f => f.does === 'up') && (far || idle > 40)) fall();

    const up = standing(),
      hard = strain(up),
      sway = Math.sin(clock * (3.2 + hard)) * (0.012 + 0.014 * up.length + 0.03 * hard + 0.09 * poke),
      foot = ground(base[0], base[1]);
    for (const f of folk) {
      const p = f.g.position;
      f.lean = 0;
      let squash = 1;
      if (f.does === 'out') {
        f.g.visible = true;
        // (he waits at the foot until it is his turn)
        if (walk(f, dt, 2.1) && up.length === f.level && !tower.some(q => q.does === 'climb')) {
          f.does = 'climb';
          f.t = 0;
          f.start = p.toArray();
          sfx.hop();
        }
      } else if (f.does === 'climb') {
        f.t = Math.min(1, f.t + dt / 0.55);
        const [sx, sy, sz] = f.start,
          k = ease(f.t);
        p.set(
          sx + (base[0] - sx) * k + 0.25 * arc(f.t),
          sy + (foot + heightOf(f.level) - sy) * k + 0.22 * arc(f.t),
          sz + (base[1] + 0.01 * f.level - sz) * k
        );
        f.g.scale.setScalar(1);
        if (f.t >= 1) {
          f.does = 'up';
          idle = t = 0;
          sfx.note([330, 392, 494, 659][f.level]);
          poke = Math.max(poke, 0.35);
        }
      } else if (f.does === 'up') {
        // each stands on the one below, and the higher the further it swings
        const h = heightOf(f.level),
          on = up[f.level + 1];
        f.lean = -sway * 0.9;
        if (on && on.i < f.i) squash = 1 - 0.05 * (f.i - on.i) * (1 + 0.4 * Math.sin(clock * 22));
        p.set(base[0] + sway * h * 1.4, foot + h, base[1] + 0.01 * f.level);
      } else if (f.does === 'fall') {
        // over he goes, lies there, and gets up
        const k = clamp(t / 0.62),
          [sx, sy, sz] = f.start,
          gy = ground(f.to[0], f.to[1]),
          rise = ease(clamp((t - 1.15) / 0.3));
        p.set(sx + (f.to[0] - sx) * k, sy + (gy - sy) * k * k + 0.12 * arc(k), sz + (f.to[1] - sz) * k);
        f.lean = -f.side * Math.PI * 0.5 * k * (1 - rise);
        if (k >= 1) p.y += 0.1 * Math.sin(Math.abs(f.lean));
        if (t > 1.9) f.lean = 0.12 * Math.sin(clock * 9 + f.i);
      } else if (f.does === 'back' && walk(f, dt, 1.7)) {
        f.does = 'home';
        f.g.visible = folk[f.wears].cap.visible = false;
        sfx.click();
      }
      if (f.does !== 'home') {
        const on = tower[f.level + 1],
          carries = f.does === 'up' && !!on && (on.does === 'up' || on.does === 'climb'),
          greets = mode === 'hello' && f === tower.at(-1);
        f.down.userData.turn(S, f.g);
        f.g.rotation.z = f.lean;
        f.g.scale.y = f.g.scale.x * squash;
        f.up.visible = carries || greets;
        f.down.visible = !f.up.visible;
        if (f.does !== 'fall')
          wear(f, carries, greets ? 0.17 * Math.abs(Math.sin(clamp((t - 0.35) / 1.5) * Math.PI * 2)) : 0);
      }
      // the door: open while he goes through it
      const through = (f.does === 'out' || f.does === 'back') && fromDoor(f) < 0.75;
      f.open += (Number(through) - f.open) * Math.min(1, dt * 12);
      f.rattle = Math.max(0, f.rattle - dt);
      f.hinge.scale.x = 1 - 0.8 * f.open - 0.12 * Math.abs(Math.sin(f.rattle * 40)) * Math.min(1, f.rattle * 4);
      f.wood.userData.turn(S, f.place);
    }

    if (mode === 'build') {
      // somebody much too heavy on somebody small: a moment of trembling, and down
      if (hard >= 2 && t > 0.75 && !tower.some(f => f.does === 'out' || f.does === 'climb')) fall();
      else if (up.length === 4 && t > 0.7) {
        mode = 'hello';
        t = 0;
        sfx.hello();
      }
    } else if (mode === 'hello') {
      if (past(1))
        S.confetti(
          ox + base[0],
          foot + heightOf(4),
          oz + base[1],
          GNOMES.map(o => o.hat),
          8,
          S.heartGeo,
          1.4
        );
      if (t > 2.5) {
        // the whole tower was up: a flower more by the doors, up to three
        if (planted() < 3) {
          S.gear.woodFlowers = planted() + 1;
          bloom = -2.4;
          S.save();
        }
        fall();
      }
    } else if (mode === 'fall') {
      if (past(0.62)) sfx.thud();
      if (past(1.6)) sfx.boing();
      if (past(2)) sfx.giggle();
      // the hats sail up and come down, each on another head
      const k = clamp(t / 1.6);
      for (const f of tower) {
        if (k >= 1) {
          wear(f, false);
          continue;
        }
        const h = folk[f.wears],
          a = h.capFrom,
          head = ground(f.to[0], f.to[1]) + HEAD * f.k;
        h.cap.position.set(
          a.x + (f.to[0] - a.x) * k,
          a.y + (head - a.y) * k + 0.75 * arc(k),
          a.z + (f.to[1] + 0.014 - a.z) * k
        );
        h.down.userData.turn(S, h.cap);
        h.cap.rotation.z = Math.sin(k * Math.PI) * 0.9 * f.side;
        h.cap.scale.setScalar(1);
        h.flat.visible = false;
        h.point.visible = h.cap.visible = true;
      }
      if (t > 3.1) {
        mode = 'home';
        for (const f of tower) go(f, 'back', [...f.to], [f.x, f.z + 0.12]);
      }
    } else if (tower.every(f => f.does === 'home')) {
      tower = [];
      mode = 'build';
    }
    block.move(base[0], base[1], mode !== 'fall' && tower.some(f => f.does === 'up') ? 0.24 : 0);

    blooms.forEach((m, n) => {
      m.visible = n < planted();
      const fresh = n === planted() - 1;
      m.scale.setScalar(fresh ? 0.02 + 0.98 * ease(clamp(bloom / 0.7)) : 1);
      m.userData.turn(S, m);
      if (fresh && bloom >= 0 && bloom - dt < 0) {
        sfx.chime();
        flutter?.(m.position.x, m.position.z);
      }
    });
  }
  return {
    step,
    state: () => ({
      mode,
      tower: tower.map(f => f.i),
      up: standing().length,
      hats: tower.map(f => f.wears),
      flowers: planted(),
      rounds,
      base: S.at(base),
      doors: folk.map(f => S.at([f.x, f.z]))
    })
  };
}
