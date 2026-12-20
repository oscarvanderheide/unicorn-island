// Play all four toadstools of the ring. The harp remembers them and sings them back to the pines.
import { piece, ink, E, P, S as shape, C } from './cut.js';
import { rng } from './kit.js';
import { bubbleOver } from './bubble.js';
import { pineTree } from './flowercards.js';
import { HARP_LOST } from './people2.js';

/** the strings he lost, one for each toadstool she plays */
const N = HARP_LOST.length;
/** a lost harp string: a little curl of paper string, frame = which of the four (its colour) */
const SNAAR = {
  w: 130,
  h: 110,
  frames: N,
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
/* The two sleepy pines at the glade's way out (Oscar, 2026-12-19: "i think their design can be made a little bit better.
   cant they be curved a bit? its important to get this right as its like the first obstacle in the game"). The same pine as
   the wood's (pineTree('#6f9670', 1), its own pieces in its own order), bent along its spine: the trunk leans and curves
   over, each tier follows the curve a little more than the one below, and the top nods down like a sleepy head. They used
   to be the straight pine card turned stiffly on its foot. */
const PINE_BASE = [110, 372],
  PINE_LEN = 358;
/** the pine's own pieces, as pineTree(…, 1) cuts them: the trunk, then three tiers, each [points, its lit wedge] */
const PINE_TIERS = (() => {
  const R = rng(71 + 13),
    cx = 110 + (R() - 0.5) * 6,
    out = [];
  for (let i = 0; i < 3; i++) {
    const bot = 322 - i * 92,
      top = i === 2 ? 14 : bot - 158,
      hw = 98 - i * 22 + (R() - 0.5) * 6,
      x = cx + (i - 1) * (R() - 0.5) * 4,
      teeth = 6 - i,
      pts = [[x, top]];
    pts.push([x + hw, bot]);
    for (let k = 1; k < teeth * 2; k++) {
      const t = k / (teeth * 2);
      pts.push([x + hw - t * hw * 2, bot + (k % 2 ? 14 + R() * 5 : 0)]);
    }
    pts.push([x - hw, bot]);
    out.push({
      pts,
      lit: [[x, top + 6], [x - hw + 8, bot - 2], [x - hw * 0.25, bot - 2]],
      lift: 1 - i * 0.1
    });
  }
  return out;
})();
/** the bent spine for `bend` (1 asleep): it leans a little from the foot and turns more and more towards the top, so
 *  the trunk curves and the crown droops over. Returns where a point on the upright pine's middle line lies, and its turn */
function spineOf(bend) {
  const STEP = 2,
    spine = [[0, 0, 0]];
  for (let s = STEP; s <= PINE_LEN + 40; s += STEP) {
    const [x, y] = spine.at(-1),
      k = Math.min(1, s / PINE_LEN),
      a = bend * (0.42 * k + 1.1 * k * k - 0.42 * k * k * k);
    spine.push([x + Math.sin(a) * STEP, y - Math.cos(a) * STEP, a]);
  }
  return s => spine[Math.min(spine.length - 1, Math.max(0, Math.round(s / STEP)))];
}
/** a straight cut edge in short pieces, so it can bend */
const finer = pts =>
  pts.flatMap((p, k) => {
    const q = pts[(k + 1) % pts.length],
      n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 12));
    return Array.from({ length: n }, (_, j) => [p[0] + ((q[0] - p[0]) * j) / n, p[1] + ((q[1] - p[1]) * j) / n]);
  });
/** the pine bent as one sheet bends: every point goes along the spine as far as it was up the trunk, and out from it
 *  square to the spine there. Returns that map (for the face) */
function bentPine(g, bend) {
  const spine = spineOf(bend),
    [bx, by] = PINE_BASE,
    at = ([px, py]) => {
      const [x, y, a] = spine(by - py),
        u = px - bx;
      return [bx + x + u * Math.cos(a), by + y + u * Math.sin(a)];
    },
    trunk = [];
  for (let s = 0; s <= 78; s += 6) trunk.push(at([bx + 11 - s * 0.028, by - s]));
  for (let s = 78; s >= 0; s -= 6) trunk.push(at([bx - 11 + s * 0.028, by - s]));
  piece(g, '#6b4e36', P(trunk), 0.6);
  for (const t of PINE_TIERS) {
    piece(g, '#6f9670', P(finer(t.pts).map(at)), t.lift);
    ink(g, 'rgba(255,252,225,.16)', P(finer(t.lit).map(at)));
  }
  return at;
}
// 0 and 1 asleep (1 breathing in, its top a little lower, a small round mouth: a snore), 2 and 3 waking (3 eyes open),
// 4 awake: the wood's own pine, upright, with open eyes
const SLEEP_BEND = [1, 1.08, 0.58, 0.24, 0];
const SLEEPING_PINE = {
  w: 760, h: 400, frames: 5, still: true, size: 2.85, thing: true,
  draw(g, frame) {
    g.save();
    g.translate(380 - PINE_BASE[0], 389 - PINE_BASE[1]);
    let at = p => p;
    if (frame === 4) pine.draw(g);
    else at = bentPine(g, SLEEP_BEND[frame]);
    for (const x of [91, 129]) {
      if (frame < 3) {
        for (const k of [-1, 1]) ink(g, '#433627', C(...at([x, 299]), ...at([x + k * 9, 295]), 2.6));
      } else ink(g, '#433627', E(...at([x, 296]), 4, 6));
    }
    if (frame === 1) ink(g, '#5a4434', E(...at([110, 312]), 3.5, 4));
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
      z = gz + nz * 0.95 * k - (i ? 0.3 : 0),
      f = S.figure('slaapden' + i, SLEEPING_PINE);
    [f.x, f.z] = W([x, z]);
    f.y = o.ground(x, z);
    // (both cards face due south and do not turn after the camera: turning, each by its own bearing, two wide cards whose
    // crowns overlap cut through each other wherever the camera glides, and the crowns flickered: Oscar, 2026-12-19,
    // "the two sleeping trees sometimes flicker". Side by side and square to the same way, one stays behind the other)
    f.turns = 0;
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
        // (four strings between the posts: the fourth used to land on the right post)
        const x = 43 + i * 16.5;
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
  // (and a save from when three toadstools were enough keeps what it played: the fourth is still to be played. Only
  // toadstools 1 to 4, each once, so it can always be finished)
  const melody = () => {
    const m = (gear.forestMelody ??= (gear.forestStrings || []).map((_, i) => i + 1));
    if (m.some((i, k) => !(i >= 1 && i <= 4) || m.indexOf(i) !== k) || m.length > N)
      gear.forestMelody = [...new Set(m.filter(i => i >= 1 && i <= 4))].slice(0, N);
    return gear.forestMelody;
  };
  const flights = HARP_LOST.map((_, i) => {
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
    tied = on ? melody().length : N;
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
  /* His film starts when she goes to him: a tap on him, or walking up to him (Oscar, 2026-12-19: "cutscene with the harp
     player already starts when entering forest island. it should only start when talking to harp player"). Until then
     she walks about the glade as she likes, and now and then he tries his tune: three notes, a dull pluck where a string is
     missing, and he hangs his head, his cap in his hand. She walks up beside him, left of his harp at his own depth (in
     front of him the film's lower bar cut her off at the neck), and then the film begins */
  let going = 0,
    lure = 2.5,
    tuneT = -1;
  function talk() {
    if (going > 0 || film || S.playing()) return;
    going = 6;
    S.walkThen(hf.x - 1.02, hf.z + 0.05, () => {
      if (going <= 0) return;
      going = 0;
      intro();
    }, 0.45);
  }
  // (soft, from across the glade: the plan's broken tune; his hands on the strings, then his head hung)
  function broken(dt) {
    const t0 = tuneT;
    tuneT += dt;
    if (t0 <= 0) sfx.tune('E4 G4 A4', 'harp', 0.4, 0.32);
    if (t0 < 1.25 && tuneT >= 1.25) sfx.tune('A2:.6', 'guitar', 0.4, 0.3);
    pose = tuneT < 0.4 ? 1 : tuneT < 0.8 ? 0 : tuneT < 1.25 ? 1 : tuneT < 3.6 ? 3 : 0;
    if (tuneT >= 3.6) tuneT = -1;
  }
  function intro() {
    going = 0;
    tuneT = -1;
    pose = 0;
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
    hf.setFrame(tied < N ? 4 * (tied + 1) + pose : waking ? Math.floor(clock * 5) % 2 : 0);
  };
  const play = i => {
    if (!asleep) return false;
    if (S.playing() || !gear.forestHeard || melody().includes(i) || melody().length >= N) return true;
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
    if (!gear.forestHeard) return talk();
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
    if (tied === N) return answer();
    if (!gear.forestHeard) {
      const near = Math.hypot(girl.x - hf.x, girl.z - hf.z);
      if (tuneT >= 0) broken(dt);
      // (on her way to him: if she was sent somewhere else on the way, it is off)
      if (going > 0 && (going -= dt) <= 0) {
        going = 0;
        if (near < 2.6) intro();
      } else if (!going && herIn()) {
        if (near < 2.1) talk();
        else if (tuneT < 0 && (lure -= dt) <= 0) {
          lure = 9;
          tuneT = 0;
          broken(0);
        }
      }
      return;
    }
    if (melody().length < N && (hint -= dt) <= 0) {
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
    // (a test's old save: the melody as an older game kept it, saved as it is)
    setMelody(m) {
      gear.forestMelody = m;
      S.save();
    },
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
