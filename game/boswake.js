// Play three different mushrooms. The harp remembers them and sings them back to the pines.
import { piece, ink, E, S as shape, C } from './cut.js';
import { bubbleOver } from './bubble.js';
import { pineTree } from './flowercards.js';
import { HARP_LOST } from './people2.js';

/** a lost harp string: a little curl of paper string, frame = which of the three (its colour) */
const SNAAR = {
  w: 130,
  h: 110,
  frames: 3,
  size: 0.38,
  thing: true,
  draw(g, f) {
    const col = HARP_LOST[f][1],
      pts = [];
    for (let k = 0; k <= 24; k++) {
      const a = k * 0.46,
        r = 6 + k * 1.6;
      pts.push([64 + Math.cos(a) * r, 56 + Math.sin(a) * r * 0.78]);
    }
    for (let k = 0; k < pts.length - 1; k++) piece(g, col, C(...pts[k], ...pts[k + 1], 4.4), 0.4);
  }
};
/** a bluebell beside the trail: 0 shut, its head bowed, 1 open, its bells out */
const BLUEBELL = {
  w: 90,
  h: 160,
  frames: 2,
  size: 0.46,
  thing: true,
  draw(g, f) {
    piece(g, '#6f9670', shape([[40, 150], [22, 110], [30, 96], [44, 140]]), 0.4);
    piece(g, '#5f8665', C(46, 150, 46, 36, 3), 0.3);
    if (!f) {
      piece(g, '#5f8665', C(46, 38, 60, 46, 3), 0.3);
      for (const [x, y] of [[62, 56], [60, 82], [56, 106]]) piece(g, '#7E8FC8', E(x, y, 6, 10));
      return;
    }
    piece(g, '#5f8665', C(46, 36, 62, 30, 3), 0.3);
    for (const [x, y, s] of [[64, 40, 1], [26, 70, -1], [64, 92, 1], [28, 118, -1]]) {
      piece(g, '#5f8665', C(46, y - 6, x - s * 6, y - 6, 2), 0.2);
      piece(g, '#8FA6E6', shape([[x - 9, y - 12], [x + 9, y - 12], [x + 12, y + 8], [x + 4, y + 4], [x, y + 10], [x - 4, y + 4], [x - 12, y + 8]]));
    }
  }
};

const pine = pineTree('#6f9670', 1);
const SLEEPING_PINE = {
  w: 760, h: 400, frames: 5, still: true, size: 2.85, thing: true,
  draw(g, frame) {
    g.save();
    g.translate(380, 389);
    g.rotate([0.61, 0.57, 0.31, -0.07, 0][frame]);
    g.translate(-110, -372);
    pine.draw(g);
    for (const x of [91, 129]) {
      if (frame < 3) {
        for (const k of [-1, 1]) ink(g, '#433627', C(x, 299, x + k * 9, 295, 2.6));
      } else ink(g, '#433627', E(x, 296, 4, 6));
    }
    g.restore();
  }
};

export function forestWake(S, o) {
  const { girl, sfx } = S,
    W = p => S.at(p),
    { harp, wood } = o,
    hf = harp.f;
  const STORY = !new URLSearchParams(location.search).has('set');
  const gear = S.gear;
  const asleepNow = () =>
    !gear.forestAwake && STORY && (S.quest.stage === 'dream' || S.quest.stage === 'zoek');
  const herIn = () => {
    const [ox, oz] = W([0, 0]);
    return o.inGlade(girl.x - ox, girl.z - oz);
  };

  /* the two sleepy pines either side of the way out, bowed across it, and solids across it while they sleep */
  const [gx, gz] = o.gate,
    [nx, nz] = o.across;
  const trees = [-1, 1].map((k, i) => {
    // (one a little further back than the other, so their crowns lie one over the other and not side by side)
    const x = gx + nx * 0.95 * k,
      z = gz + nz * 0.95 * k - (i ? 0.22 : 0),
      f = S.figure('slaapden' + i, SLEEPING_PINE);
    [f.x, f.z] = W([x, z]);
    f.y = o.ground(x, z);
    f.turns = 0.85;
    const t = { f, x, z, i, state: 'asleep', wob: 0, pose: 0, solid: S.solid({ x, z, r: 0.28 }) };
    f.onTap = () => tapTree(t);
    f.act = () => {
      f.setFrame(t.pose);
      f.tilt = Math.sin(t.wob * 14) * 0.035 * t.wob;
    };
    return t;
  });
  // (their crowns meet over the way: one drawing against the other, meant)
  trees[1].f.with = trees[0].f;
  // each bows towards the other: the one on the picture's left to the right (its drawing faces right), the other mirrored
  const sideways = () => {
    const [qx, qz] = S.camAt(),
      [a, b] = trees,
      l = Math.hypot(a.f.x - qx, a.f.z - qz) || 1,
      rx = -(a.f.z - qz) / l,
      rz = (a.f.x - qx) / l,
      aLeft = (a.f.x - b.f.x) * rx + (a.f.z - b.f.z) * rz < 0;
    a.f.face = aLeft ? 1 : -1;
    b.f.face = -a.f.face;
  };
  // (asleep, solids across the way between them, so she cannot slip through: the way is 1.2 wide; and on past their
  // trunks, where the glade's lawn reaches round the outside of one)
  const wall = [-1.9, -1.55, -1.25, -0.5, -0.17, 0.17, 0.5, 1.25, 1.55, 1.9].map(k =>
    S.solid({ x: gx + nx * k, z: gz + nz * k, r: 0.3, home: [gx + nx * k, gz + nz * k] })
  );
  // (a solid nothing wide still keeps her a hand's width off: taken away, they go right off the island)
  const shut = on => {
    for (const q of wall) on ? q.move(...q.home, 0.3) : q.move(q.home[0] + 500, q.home[1], 0);
    // (and the wood round the rooms and ways: shut while they sleep, open to walk into once they stand)
    for (const f of o.woods || []) f.off = on;
  };
  const tapTree = t => {
    t.wob = 1;
    if (t.state === 'asleep') {
      // (a tap on one asleep: it shivers in its sleep and snores on, a low soft note)
      sfx.tune('A2:.6', 'guitar', 0.38, 0.45);
      hint = 0;
      sfx.rustle();
    } else sfx.rustle();
  };
  // the bluebells along the way out, from the sleepy trees up to the beech (always there: shut while the forest sleeps)
  const BLUES = o.blues;
  const blues = BLUES.map(([x, z], i) => {
    const b = S.figure('boshyacint' + i, BLUEBELL);
    [b.x, b.z] = W([x, z]);
    b.face = i % 2 ? -1 : 1;
    b.ring = 0;
    b.act = () => {
      b.tilt = Math.sin(b.ring * 8) * 0.15 * b.ring;
    };
    b.onTap = () => {
      if (b.frame !== 1) return;
      b.ring = 1;
      sfx.tune(['C5', 'A4', 'G4', 'E4', 'D4', 'C4'][i], 'musicbox', 0.4, 0.5);
    };
    return b;
  });


  const dream = bubbleOver(S, 'harpdroom', {
    w: 220, h: 170,
    draw(g) {
      piece(g, '#CF9C35', C(16, 145, 36, 22, 7, 5));
      piece(g, '#E6B748', C(36, 22, 104, 46, 6, 5));
      piece(g, '#E6B748', C(104, 46, 98, 145, 5, 5));
      HARP_LOST.forEach(([, col], i) => {
        const x = 47 + i * 19;
        piece(g, col, C(x, 28 + i * 7, x, 144, 3));
      });
      piece(g, '#CF9C35', C(12, 145, 102, 145, 6));
      g.save();
      g.translate(123, 6);
      g.scale(0.41, 0.41);
      pine.draw(g);
      g.restore();
    }
  }, 0, 1.3);
  const notes = ['E4', 'G4', 'A4', 'B4', 'D5'];
  // Old saves counted delivered strings by hiding place. Keep that progress.
  const melody = () => gear.forestMelody ??= (gear.forestStrings || []).map((_, i) => i + 1);
  const flights = [0, 1, 2].map(i => {
    const f = S.figure('harpsnaar' + i, SNAAR);
    f.fx = true;
    f.g.visible = false;
    f.setFrame(i);
    return f;
  });
  let asleep = asleepNow(), laid = false, passRings = 0, outFor = 0, clock = 0;
  let hint = 0, suggest = 0, waking = null, tied = 0;
  const show = on => {
    asleep = on;
    shut(on);
    trees.forEach(t => {
      t.state = on ? 'asleep' : 'awake';
      t.pose = on ? 0 : 4;
    });
    blues.forEach(b => b.setFrame(on ? 0 : 1));
    tied = on ? melody().length : 3;
    flights.forEach(f => f.g.visible = false);
    waking = null;
  };
  let film = null, pose = 0;
  const [gateX, gateZ] = W(o.gate);
  const close = () => focus(hf.x - 0.3, hf.z, 8.6, 0.36, 1.1);
  const ring = () => focus(hf.x, hf.z + 1.1, 8, 0.62, 0.55);
  const gate = () => focus(gateX, gateZ, 8, 0.42, 0.9);
  function focus(ax, az, span, rise, ly) {
    film.shot = { ax, az, fx: 0, fz: 0, fy: 1, lag: 1, span, tall: span * 0.75,
      rise, riseTall: rise + 0.12, ly, yaw: 0, dof: 0.8, range: 2, min: 3 };
    film.look = [ax, az];
  }
  function scene(name, camera, beats) {
    let time = 0;
    film = { cinema: true, name, rate: 0.9, step(dt) {
      girl.walking = false;
      girl.view = 'side';
      girl.face = Math.sign(hf.x - girl.x) || 1;
      time += dt;
      while (beats.length && time >= beats[0][0]) beats.shift()[1]();
      if (!beats.length) {
        pose = 0;
        S.stopPlay();
        film = null;
      }
    }};
    camera();
    S.play(film);
  }
  function intro() {
    scene('intro', close, [
      [0.7, () => { pose = 1; hf.hopV = 1; }],
      [1.4, () => { pose = 0; dream.show(2.6, hf); }],
      [4.1, gate],
      [4.9, () => tapTree(trees[0])],
      [5.6, () => tapTree(trees[1])],
      [6.4, ring],
      ...[1, 2, 3, 4].map(i => [6.9 + i * 0.36, () => wood.hop(i, true)]),
      [9, () => { gear.forestHeard = true; S.save(); }]
    ]);
  }
  const act = hf.act, listen = hf.onTap;
  hf.face = -1;
  hf.act = tick => {
    if (!asleep) return act(tick);
    hf.setFrame(tied < 3 ? 4 * (tied + 1) + pose : waking ? Math.floor(clock * 5) % 2 : 0);
  };
  const play = i => {
    if (!asleep) return false;
    if (S.playing() || !gear.forestHeard || melody().includes(i) || melody().length >= 3) return true;
    const f = flights[melody().length];
    melody().push(i);
    S.save();
    hint = 2;
    f.origin = W(wood.capAt(i));
    f.age = 0;
    f.g.visible = true;
    return true;
  };
  wood.onSing = play;
  hf.onTap = () => {
    if (!asleep) return listen();
    if (S.playing() || waking) return;
    hf.hopV = 1.6;
    dream.show(2, hf);
    hint = 0;
  };
  function answer() {
    waking = true;
    const tune = melody().map(i => notes[i]).join(' ');
    const beats = [
      [0.55, () => sfx.tune(tune, 'harp', 0.48, 1)],
      ...melody().map((i, k) => [0.55 + k * 0.48, () => wood.hop(i)]),
      [2.2, () => {
        sfx.tune(tune + ' E5:.5 D5:.5 B4 A4 G4:2', 'harp', 0.42, 1);
        focus((hf.x + gateX) / 2, (hf.z + gateZ) / 2, 11, 0.48, 0.8);
      }]
    ];
    for (let i = 0; i <= 8; i++) beats.push([2.5 + i * 0.27, () => {
      const k = i / 8;
      S.confetti(hf.x + (gateX - hf.x) * k, 1 + Math.sin(k * Math.PI),
        hf.z + (gateZ - hf.z) * k, ['#fff6d8', '#e6b748'], 5, S.starGeo, 0.7);
    }]);
    beats.push([4.8, gate], [5.4, () => sfx.tune('G4 B4 D5 G5:2 D5 B4 G4:2', 'harp', 0.44, 1)]);
    trees.forEach((t, i) => {
      const start = 5.4 + i * 0.44;
      beats.push([start, () => { t.state = 'waking'; t.wob = 1; t.pose = 2; }],
        [start + 0.88, () => {
          t.pose = 3;
          sfx.rustle();
          S.confetti(t.f.x, 2, t.f.z, ['#fff6d8', '#b9d27a'], 14, S.starGeo, 1.6);
        }],
        [start + 1.55, () => { t.pose = 4; t.state = 'awake'; }]);
    });
    blues.forEach((b, i) => beats.push([8 + i * 0.46, () => {
      focus(b.x, b.z + 0.5, 8, 1.05, 0.3);
      b.setFrame(1);
      b.onTap();
    }]));
    beats.push([11, () => {
      const [x, z] = W(o.beech);
      focus(x, z, 9, 0.78, 0.8);
      sfx.tune('C4 G4 C5:2', 'harp', 0.4, 1);
      S.confetti(x, 3, z, ['#fff6d8', '#e6b748'], 16, S.starGeo, 2);
    }], [13, () => {
      gear.forestAwake = true;
      show(false);
      S.save();
      S.coins.reward('bos-wakker', hf.x, 1.6, hf.z);
    }]);
    scene('finale', ring, beats.sort((a, b) => a[0] - b[0]));
  }
  const step = ({ dt }) => {
    clock += dt;
    dream.step(dt);
    if (!laid || (asleep && !asleepNow())) {
      laid = true;
      show(asleepNow());
    }
    if (asleep && S.where() === 'bos' && !herIn() && !S.playing()) {
      outFor += dt;
      if (outFor > 0.6) {
        gear.forestAwake = true;
        show(false);
        S.save();
      }
    } else outFor = 0;
    sideways();
    for (const t of trees) {
      t.wob = Math.max(0, t.wob - dt * 0.8);
      if (t.state === 'asleep') t.pose = Math.floor((clock + t.i * 1.3) / 1.7) % 2;
      t.f.y = o.ground(t.x, t.z);
    }
    blues.forEach((b, i) => {
      b.ring = Math.max(0, b.ring - dt * 0.9);
      // (open, each rings softly as she walks by: once, until she has gone on a little way)
      const d = Math.hypot(girl.x - b.x, girl.z - b.z);
      if (b.frame === 1 && !waking && girl.walking && d < 0.7 && !b.rang) {
        b.rang = true;
        b.ring = 0.7;
        passRings++;
        sfx.tune(['C5', 'A4', 'G4', 'E4', 'D4', 'C4'][i], 'musicbox', 0.4, 0.3);
      }
      if (d > 1.6) b.rang = false;
    });

    if (!asleep || S.where() !== 'bos') return;
    if (film || S.playing()) return;
    if (tied === 3) return answer();
    if (!gear.forestHeard && herIn()) return intro();
    if (melody().length < 3 && (hint -= dt) <= 0) {
      const remaining = [1, 2, 3, 4].filter(i => !melody().includes(i));
      const i = remaining[suggest++ % remaining.length];
      const [x, z] = W(wood.capAt(i));
      wood.hop(i);
      S.confetti(x, 0.9, z, ['#fff6d8', HARP_LOST[tied][1]], 5, S.starGeo, 0.7);
      hint = 1.6;
    }
    flights.forEach((f, index) => {
      if (!f.g.visible) return;
      f.age += dt;
      const k = Math.min(1, f.age / 0.52);
      const [x, z] = f.origin;
      f.x = x + (hf.x - 0.32 - x) * k;
      f.z = z + (hf.z - z) * k;
      f.floatY = f.y = 0.7 + 0.3 * k + Math.sin(k * Math.PI) * 0.85;
      if (k === 1) {
        f.g.visible = false;
        tied++;
        hf.hopV = 1.2;
        S.confetti(f.x, 1, f.z, ['#fff6d8', HARP_LOST[index][1]], 9, S.starGeo, 1);
      }
    });
  };
  return {
    step,
    wake() {
      gear.forestAwake = true;
      show(false);
    },
    state: () => ({
      asleep, tied, passRings, waking, film: film?.name, heard: !!gear.forestHeard, melody: [...melody()], inGlade: herIn(),
      caps: [1, 2, 3, 4].map(i => W(wood.capAt(i))),
      trees: trees.map(t => [t.f.x, t.f.z, t.state, t.pose]),
      wall: wall.some(q => q.r),
      harpist: [hf.x, hf.z]
    })
  };
}
