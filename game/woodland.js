import { capSound } from './forest-harp.js';
// The bluebell garden, the orchard woodpecker and the hedgehog’s leaves.
import { THREE } from './kit.js';
import { standCard } from './cardfield.js';
import { E, S as curve, P, C, U, piece, ink, line, eye, TAU } from './cut.js';

const red = '#d95851',
  gold = '#efad43',
  blue = '#549db8',
  cream = '#fff0cc',
  bark = '#663e42';
const colours = [red, gold, blue];
const drawing = draw => ({ w: 120, h: 140, draw });
const door = col =>
  drawing(g => {
    piece(
      g,
      bark,
      U(
        E(60, 63, 48, 53),
        P([
          [12, 63],
          [108, 63],
          [108, 128],
          [12, 128]
        ])
      )
    );
    piece(
      g,
      col,
      U(
        E(60, 65, 38, 42),
        P([
          [22, 65],
          [98, 65],
          [98, 126],
          [22, 126]
        ])
      )
    );
    for (const x of [40, 60, 80])
      line(g, '#854640', 2, [
        [x, 46],
        [x, 124]
      ]);
    piece(g, bark, E(60, 59, 25, 25));
    piece(g, '#fff3a2', E(60, 59, 19, 19));
    line(g, bark, 5, [
      [39, 59],
      [81, 59]
    ]);
    line(g, bark, 5, [
      [60, 38],
      [60, 80]
    ]);
    piece(g, gold, E(82, 103, 8, 8));
    piece(g, '#b87b4e', C(16, 127, 104, 127, 5));
  });
const gnome = col =>
  drawing(g => {
    for (const x of [40, 80]) piece(g, bark, E(x, 122, 16, 10));
    piece(g, col, E(60, 96, 34, 27));
    piece(
      g,
      '#fff3d9',
      curve([
        [20, 51],
        [100, 51],
        [95, 96],
        [60, 119],
        [28, 95]
      ])
    );
    piece(g, '#ffcb9c', E(60, 67, 35, 22));
    for (const x of [44, 76]) eye(g, x, 67, 4);
    piece(g, '#ec8e76', E(60, 79, 11, 8));
    piece(
      g,
      col,
      curve([
        [15, 62],
        [38, 27],
        [84, 3],
        [75, 30],
        [111, 61]
      ])
    );
    piece(g, col, C(22, 54, 98, 54, 8));
    piece(g, cream, E(81, 14, 7, 7));
    for (const s of [-1, 1]) piece(g, '#ffcb9c', E(60 + s * 37, 91, 9, 10));
  });
const flower = col =>
  drawing(g => {
    piece(g, '#548557', C(60, 128, 60, 54, 5));
    for (const s of [-1, 1]) piece(g, '#87b958', E(60 + s * 18, 106, 22, 10, -s * 0.6));
    for (let i = 0; i < 6; i++) {
      const a = (TAU * i) / 6;
      piece(g, col, E(60 + 26 * Math.cos(a), 53 + 26 * Math.sin(a), 20, 15, a));
    }
    piece(g, cream, E(60, 53, 18, 18));
  });
const cap = col =>
  drawing(g => {
    piece(g, cream, C(60, 110, 60, 65, 21, 15));
    piece(
      g,
      col,
      curve([
        [4, 88],
        [20, 33],
        [60, 15],
        [100, 33],
        [116, 88],
        [60, 83]
      ])
    );
    for (const [x, y, r] of [
      [35, 62, 8],
      [60, 40, 9],
      [87, 61, 6]
    ])
      ink(g, cream, E(x, y, r, r));
    for (const x of [51, 69]) eye(g, x, 99, 3);
    line(g, bark, 2, [
      [56, 107],
      [60, 110],
      [64, 107]
    ]);
  });
const bird = drawing(g => {
  piece(
    g,
    '#394959',
    P([
      [48, 94],
      [21, 130],
      [56, 120],
      [77, 78]
    ])
  );
  piece(g, cream, E(60, 83, 27, 36, 0.28));
  piece(g, '#394959', E(46, 83, 18, 33, 0.48));
  piece(g, '#394959', E(67, 50, 27, 25));
  piece(
    g,
    red,
    P([
      [39, 46],
      [25, 14],
      [69, 23],
      [87, 35]
    ])
  );
  piece(g, cream, E(75, 53, 15, 14));
  eye(g, 78, 51, 5);
  piece(
    g,
    gold,
    P([
      [90, 47],
      [114, 56],
      [88, 62]
    ])
  );
  for (const y of [83, 95]) piece(g, gold, C(75, y, 94, y - 4, 2.4), 0.4);
  ink(g, cream, U(E(45, 76, 6, 3), E(38, 88, 5, 3)));
});
const clamp = t => Math.max(0, Math.min(1, t));
const jump = t => Math.sin(Math.PI * clamp(t));

// Leave a little silence, then answer in the same rhythm. A new tap interrupts the answer.
function echo(answer) {
  let beats = [],
    time = 0,
    next = -1;
  return {
    tap(key) {
      if (next >= 0) beats = [];
      if (beats.length === 0 || time - beats.at(-1).time >= 0.075) beats.push({ key, time });
      if (beats.length > 10) beats.shift();
      next = -1;
    },
    step(dt) {
      if (!beats.length) return;
      time += dt;
      const elapsed = time - beats.at(-1).time - 0.85;
      if (elapsed < 0) return;
      if (next < 0) next = 0;
      while (next < beats.length && elapsed >= beats[next].time - beats[0].time) answer(beats[next++].key);
      if (next === beats.length) beats = [];
    }
  };
}

export function woodland(
  S,
  trees,
  [rx, rz],
  ground,
  { hedgehog, nook, heapAt, butterfly, perchTree, leaves, heap, onSing }
) {
  let singHook = onSing || null;
  const { root, sfx, girl } = S,
    [ox, oz] = S.at([0, 0]);
  const cards = [],
    steps = [];
  function add(D, h, x, y, z) {
    const m = standCard(D, h);
    root.add(m);
    m.position.set(x, y, z);
    m.userData.tapWhenVisible = true;
    cards.push(m);
    return m;
  }
  function burst(m, col, shape = S.starGeo) {
    const { x, y, z } = m.position;
    S.confetti(ox + x, y + 0.35, oz + z, [col, cream, '#ffd77b'], 10, shape, 1.8);
  }
  const nearest = (x, z) =>
    trees.reduce((a, b) => (Math.hypot(a.x - x, a.z - z) < Math.hypot(b.x - x, b.z - z) ? a : b));
  const distance = (x, z) => Math.hypot(girl.x - ox - x, girl.z - oz - z);

  // The door fits between the roots under the lowest branches. The whole
  // tree answers, so a little finger needn't hit the tiny door.
  const home = nearest(-9.6, 5.6);
  const { x: gx, z: gz } = home,
    gy = ground(gx, gz);
  const front = add(door(red), 0.19, gx, gy + 0.01, gz + 0.04);
  const elf = add(gnome(red), 0.31, gx, gy, gz + 0.13);
  const blooms = colours.map((col, i) => {
    const x = gx - 0.45 - i * 0.36,
      z = gz + 0.33 + 0.12 * Math.sin(i * 3.9);
    return add(flower(col), 0.28, x, ground(x, z), z);
  });
  // Keep the fullest garden from saves made when there were three doors.
  const planted = () => Math.min(3, S.gear.woodFlowers ?? Math.max(0, ...(S.gear.gardens || [])));
  let growing = false,
    outing = -1,
    plot = 0,
    quiet = 0,
    away = true,
    visits = 0;
  function tend() {
    if (outing >= 0) return;
    growing = planted() < 3;
    plot = planted() < 3 ? planted() : visits % 3;
    outing = 0;
    visits++;
    away = false;
    sfx.hello();
  }
  home.onShake = tend;
  S.tap(front, tend, 'tuin');
  S.tap(elf, () => {
    sfx.giggle();
    burst(elf, red, S.heartGeo);
  });
  blooms.forEach((m, i) => S.tap(m, () => butterfly.visit(...S.at([m.position.x, m.position.z]), 0.25)));
  steps.push(dt => {
    const d = distance(gx, gz);
    if (d > 6) away = true;
    quiet = away && d < 4 && !girl.walking && !S.playing() ? quiet + dt : 0;
    if (quiet > 1.8) tend();
    elf.visible = outing >= 0;
    if (elf.visible) {
      const m = blooms[plot],
        before = outing;
      outing += dt;
      const out = clamp(outing / 1.1) - clamp((outing - 3.1) / 1.1);
      elf.position.x = gx + out * (m.position.x + 0.24 - gx);
      elf.position.z = gz + 0.13 + out * 0.27;
      elf.position.y = gy + 0.055 * Math.abs(Math.sin(out * 3 * Math.PI));
      elf.scale.setScalar(0.5 + 0.5 * out);
      elf.rotation.z = 0.48 * jump((outing - 1.1) / 0.8);
      front.scale.x = 1 - 0.86 * clamp(1 - out * 3);
      if (before < 1.6 && outing >= 1.6 && planted() < 3) {
        S.gear.woodFlowers = plot + 1;
        sfx.rustle();
        S.save();
      }
      if (before < 2.1 && outing >= 2.1) butterfly.visit(...S.at([m.position.x, m.position.z]), 0.25);
      if (outing >= 4.2) outing = -1;
    } else front.scale.x = 1;
    blooms.forEach((m, i) => {
      m.visible = i < planted();
      m.scale.setScalar(
        growing && plot === i && outing >= 1.6 && outing < 2.3 && i === planted() - 1
          ? 0.1 + 0.9 * clamp((outing - 1.6) / 0.7)
          : 1
      );
    });
  });

  // Five singing mushrooms.
  const pitches = [330, 392, 440, 494, 587, 659],
    caps = [null]; // red is drawn with the harpist
  let beat = 0;
  const sing = (i, reply) => {
    const c = caps[i];
    c.age = 0;
    if (!capSound(i, reply)) sfx.note(pitches[i] * (reply ? 1.5 : 1));
    if (reply) burst(c.m, c.col);
    beat++;
  };
  const chorus = echo(i => sing(i, true));
  for (const [i, col] of [red, gold, '#83b767', blue, '#a37ac5', '#ed80ab'].entries()) {
    if (!i) continue;
    const a = (i * Math.PI) / 3,
      x = rx + 1.52 * Math.sin(a),
      z = rz - 1.35 * Math.cos(a);
    const y = ground(x, z) + 0.02,
      m = add(cap(col), 0.69, x, y, z);
    const c = { m, col, age: 10 };
    caps.push(c);
    const play = () => {
      sing(i, false);
      if (!singHook?.(i)) chorus.tap(i);
    };
    S.tap(m, play, 'zang' + i);
    S.solid({ x, z, r: 0.25 });
    steps.push(dt => {
      c.age += dt;
      m.position.y = y + 0.29 * jump(c.age / 0.38);
      m.scale.y = 1 + 0.23 * Math.sin(c.age * 20) * clamp(1 - c.age * 2);
    });
  }
  steps.push(dt => chorus.step(dt));
  // Grip the cabin tree. Pivot around the claws so only the beak rocks into the bark.
  const m = standCard(bird, 0.74);
  m.geometry.translate(-0.1, -0.25, 0);
  m.position.set(-0.09, 0.87, 0.075);
  perchTree.sway.add(m);
  m.userData.mobileTarget = true;
  // A tap and it shows off (Oscar, 2026-12-22: "the woodpecker should have a nice, funny interaction"; the gag is
  // Claude's): a drum roll, faster and faster, until its beak sticks in the bark; it tugs and tugs, pops loose, loops
  // away over backwards, falls to the ground, sits there dizzy with stars round its head (Oscar, 2026-12-22: it hung in
  // the air), and flaps back up to its perch
  const KNOCKS = [0, 0.3, 0.55, 0.76, 0.94, 1.1, 1.23],
    STUCK = 1.4,
    POP = 2.9,
    DIZZY = 3.55,
    BACK = 5.2,
    END = 6.1,
    HOME = [-0.09, 0.87],
    OUT = [-0.62, 0.23],
    IN = -0.3;
  const stars = [0, 1, 2].map(() => {
    const st = new THREE.Mesh(S.starGeo, new THREE.MeshBasicMaterial({ color: '#ffd75e', side: THREE.DoubleSide }));
    st.visible = false;
    st.userData.live = true;
    st.raycast = () => {};
    perchTree.sway.add(st);
    return st;
  });
  let age = END,
    knocks = 0;
  const past = (a, b, at) => a < at && b >= at;
  S.tap(
    m,
    () => {
      // (stuck, a tap helps it loose)
      if (age > STUCK && age < POP) age = POP - 0.02;
      else if (age >= END) {
        age = 0;
        knocks++;
      }
    },
    'specht'
  );
  const chips = () => S.confetti(ox + perchTree.x - 0.1, ground(perchTree.x, perchTree.z) + 1.05, oz + perchTree.z + 0.1, ['#c99a68', '#8d6a48'], 4, undefined, 1.2);
  steps.push(dt => {
    const was = age < END ? age : END;
    age = Math.min(END, was + dt);
    let [x, y] = HOME,
      turn = 0.24,
      squash = 1;
    KNOCKS.forEach((k, i) => {
      if (was <= k && age > k) {
        if (i === 0) sfx.woodpecker();
        if (i % 2 === 0) chips();
      }
    });
    if (age < STUCK) {
      const last = KNOCKS.filter(k => k <= age).pop() || 0;
      turn = 0.24 - 0.54 * (age > KNOCKS.at(-1) + 0.08 ? 1 : jump((age - last) / 0.14));
    } else if (age < POP) {
      // tugging: its body pulls back and stretches, the beak stays where it is
      const tug = Math.abs(Math.sin((age - STUCK) * 7));
      turn = IN + tug * 0.16;
      x -= tug * 0.06;
      squash = 1 + tug * 0.16;
      if (past(was, age, STUCK + 0.15)) sfx.peep();
      if (past(was, age, STUCK + 0.7)) sfx.peep();
    } else if (age < DIZZY) {
      const k = (age - POP) / (DIZZY - POP);
      x = HOME[0] + (OUT[0] - HOME[0]) * k;
      y = HOME[1] + (OUT[1] - HOME[1]) * k * k + 0.3 * Math.sin(Math.PI * k);
      turn = IN + k * (Math.PI * 2 + 0.9 - IN);
      if (past(was, age, POP + 0.001)) {
        sfx.popfree();
        chips();
      }
    } else if (age < BACK) {
      [x, y] = OUT;
      y += 0.12 * Math.abs(Math.sin((age - DIZZY) * 14)) * clamp(1 - (age - DIZZY) * 3);
      turn = 0.9 + 0.2 * Math.sin((age - DIZZY) * 6);
      if (past(was, age, DIZZY + 0.001)) sfx.knock();
      if (past(was, age, DIZZY + 0.5)) sfx.giggle();
    } else if (age < END) {
      const k = (age - BACK) / (END - BACK);
      x = OUT[0] + (HOME[0] - OUT[0]) * k;
      y = OUT[1] + (HOME[1] - OUT[1]) * k + 0.1 * Math.abs(Math.sin(k * 16));
      turn = 0.9 + (0.24 - 0.9) * k;
    }
    m.position.set(x, y, 0.075 + 0.3 * clamp((HOME[1] - y) / 0.5));
    m.rotation.z = turn;
    m.scale.set(squash, 1 / Math.sqrt(squash), 1);
    stars.forEach((st, i) => {
      st.visible = age > DIZZY && age < BACK;
      const a = age * 6 + i * 2.09;
      st.position.set(x - 0.2 + 0.19 * Math.cos(a), y + 0.27 + 0.05 * Math.sin(a), 0.42 + 0.1 * Math.sin(a));
      st.rotation.z = a;
    });
  });

  // The hedgehog dives under its heap of leaves, the same paper leaves as the piles at the forest's entrance (leafpile.js;
  // Oscar 2026-12-17: the drawn heap and its confetti "feel like shit now. cant you make it the same style"). Walking
  // through it or tapping it again and it jumps out: the whole heap flies up and comes down where it will. When it goes
  // to hide again, its own leaves lying near skitter back over the ground into a heap first (Claude's: the heap must be
  // there to dive under, and a heap that grew back by itself was the old drawing's trick). The same guest can still go to
  // the picnic or the harp.
  const [px, pz] = heapAt,
    py = ground(px, pz);
  // (what a finger finds: the heap's place, there whether or not its leaves are)
  const pile = new THREE.Mesh(new THREE.SphereGeometry(0.5, 10, 6), new THREE.MeshBasicMaterial({ visible: false }));
  pile.scale.set(1.15, 0.6, 0.8);
  pile.position.set(px, py + 0.1, pz);
  root.add(pile);
  let scatter = 10,
    hiding = false,
    wasIn = false;
  const scatterLeaves = () => {
    scatter = 0;
    hiding = false;
    leaves.shiver(heap, false);
    sfx.rustle();
    leaves.burst(heap);
    hedgehog.uncover();
  };
  const hide = () => {
    if (leaves.heap(heap) < 0.85 && leaves.gather(heap)) sfx.rustle();
    hedgehog.dive(ox + px, oz + pz, () => {
      hiding = true;
      leaves.shiver(heap, true);
      sfx.rustle();
    });
  };
  S.tap(
    pile,
    () => {
      if (scatter < 2) return;
      if (hiding) scatterLeaves();
      else hide();
    },
    'bladhoop'
  );
  steps.push(dt => {
    scatter += dt;
    const d = Math.hypot(girl.x - hedgehog.f.x, girl.z - hedgehog.f.z);
    if (!hiding && scatter > 5 && girl.walking && d < 1.6 && distance(px, pz) > 0.8 && !S.playing()) hide();
    const inside = Math.hypot(girl.x - ox - px, girl.z - oz - pz) < 0.56 && Math.abs(girl.y - py) < 0.5;
    if ((inside && !wasIn && scatter >= 2) || (hiding && !hedgehog.hidden())) scatterLeaves();
    wasIn = inside;
    // (it trembles now and then, not all the time)
    if (hiding) leaves.shiver(heap, Math.sin(scatter * 1.3) > 0.2);
  });
  return {
    /** what a toadstool's song tells (boswake.js): fn(i) */
    set onSing(fn) {
      singHook = fn;
    },
    /** toadstool i hops, as when it sings, and sings its note too if `note` (the harpist's music in the forest's waking) */
    hop(i, note = false) {
      const c = caps[i];
      if (!c) return;
      c.age = 0;
      if (note && !capSound(i, false)) sfx.note(pitches[i]);
    },
    /** where toadstool i stands, in the set's measure */
    capAt: i => (caps[i] ? [caps[i].m.position.x, caps[i].m.position.z] : null),
    state: () => ({
      door: S.at([gx, gz]),
      bird: S.at([perchTree.x - 0.17, perchTree.z + 0.075]),
      knocks,
      flight: 0,
      visits,
      notes: beat,
      hiding,
      flowers: planted()
    }),
    step({ dt }) {
      for (const step of steps) step(dt);
      if (root.visible) for (const m of cards) if (m.visible) m.userData.turn(S, m);
    }
  };
}
