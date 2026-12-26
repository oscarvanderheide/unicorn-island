// Who lives on the village's duck pond, and what a tap does (Oscar, 2026-12-22, wants everybody to answer a tap in a way of
// their own; these jokes are Claude's):
//   the first duck     goes under, tail last, and comes up with something on its head: a water lily, a leaf, a paper boat, and
//                      the fisherman's own float (he thinks he has a bite). It wears it until it dives again
//   the mother duck    one quack, and the four little ones race out of the reeds and climb on her back, the fourth on her
//                      head; with that one she sinks to her neck. So the others are afloat already, and off they go
//   the row            a tap on the reeds (brook.js): out they come behind their mother, round the pond and home again. A tap on
//                      one of them: it shoots past them all, looks round, and now everybody follows it, wiggles and all
// Nobody here is ever put down anywhere: they all swim, at a speed, towards where they want to be, so whatever comes in
// between (another tap, the film of her dive, pondsecret.js) they go on from where they are.
import { piece, E, S as shape, C, U, P } from './cut.js';
import { ANIMALS } from './animals.js';
import { glued } from './gifts.js';
import { WEARABLE } from './wear.js';
import { PROPS3 } from './people3.js';
import { THREE } from './kit.js';

const WATER_Y = 0.035,
  DROPS = ['#8fc3cc', '#f6efe2', '#bfe6e2'],
  BUBBLES = ['#eef8fb', '#fbf7ee'];
const ease = k => k * k * (3 - 2 * k);

/** f swims towards (x, z), at most `v` a second: true when it is there */
function swim(f, x, z, v, dt, turn = true) {
  const dx = x - f.x,
    dz = z - f.z,
    d = Math.hypot(dx, dz);
  if (d < 0.02) return true;
  const s = Math.min(d, v * dt);
  f.x += (dx / d) * s;
  f.z += (dz / d) * s;
  if (turn && Math.abs(dx) > 0.05) f.face = Math.sign(dx);
  return false;
}

/** a floating duck makes room for the other one: a little nearer or further off, never through each other */
function makeRoom(f, others, mid, dt) {
  const [x, z] = others()[0] || [99, 99],
    dz = f.z - z;
  if (Math.abs(f.x - x) > 0.95 || Math.abs(dz) > 0.5) return;
  const way = f.z + Math.sign(dz || 1) * 1.1 * dt;
  if (Math.abs(way - mid) < 1.25) f.z = way;
}
/** the next of `spots` after number `at` that is well clear of where another duck is, or is going (`others()`: [[x, z],
 *  ...]); or else the one that is clearest */
function freeSpot(S, spots, at, others) {
  const taken = others();
  let best = at,
    room = -1;
  for (let i = 1; i <= spots.length; i++) {
    const n = (at + i) % spots.length,
      [x, z] = S.at(spots[n]),
      d = Math.min(9, ...taken.map(([a, b]) => Math.hypot(a - x, b - z)));
    if (d > 1.3) return n;
    if (d > room) {
      room = d;
      best = n;
    }
  }
  return best;
}

/* ---------------- what the pond puts on a duck's head ---------------- */
function drawLily(g) {
  // the pad, hanging down round its head, then the flower
  piece(
    g,
    '#6F9A52',
    shape([
      [10, 74],
      [26, 60],
      [74, 54],
      [124, 60],
      [140, 74],
      [120, 86],
      [100, 80],
      [76, 88],
      [50, 80],
      [28, 87]
    ])
  );
  piece(g, '#86AD6E', C(34, 70, 116, 70, 5), 0.3);
  for (const [x, y, c] of [
    [40, 32, '#EE9BBB'],
    [110, 32, '#EE9BBB'],
    [56, 18, '#F4B6CC'],
    [94, 18, '#F4B6CC']
  ])
    piece(g, c, U(C(75, 62, x, y, 11, 7)), 0.7);
  piece(g, '#F8DDE4', C(75, 60, 75, 20, 14, 7), 0.8);
  piece(g, '#F2C65C', E(75, 60, 13, 7), 0.6);
}
function drawBlad(g) {
  // a big leaf, bent over its head like a sun hat, the stalk sticking up at the back
  piece(g, '#7A8B3F', C(34, 40, 14, 14, 4.5, 4));
  piece(
    g,
    '#8FAE4B',
    shape([
      [14, 66],
      [30, 36],
      [72, 20],
      [122, 34],
      [158, 74],
      [158, 74],
      [128, 72],
      [108, 82],
      [84, 72],
      [58, 82],
      [38, 70]
    ])
  );
  piece(
    g,
    '#A9C566',
    P([
      [32, 44],
      [74, 38],
      [120, 48],
      [148, 68],
      [118, 54],
      [74, 45]
    ]),
    0.3
  );
  for (const [x0, y0, x1, y1] of [
    [62, 42, 54, 66],
    [92, 44, 92, 66],
    [118, 53, 124, 66]
  ])
    piece(g, '#A9C566', C(x0, y0, x1, y1, 1.8), 0.2);
}
function drawBootje(g) {
  // a boat folded from a sheet of paper: worn, an admiral's hat
  piece(
    g,
    '#5587AE',
    P([
      [75, 12],
      [106, 62],
      [44, 62]
    ])
  );
  piece(
    g,
    '#6FA3C8',
    P([
      [75, 12],
      [75, 62],
      [44, 62]
    ]),
    0.4
  );
  piece(
    g,
    '#6FA3C8',
    P([
      [10, 46],
      [75, 60],
      [140, 46],
      [116, 86],
      [34, 86]
    ])
  );
  piece(
    g,
    '#FCF8F1',
    P([
      [24, 68],
      [126, 68],
      [121, 76],
      [29, 76]
    ]),
    0.3
  );
}
function drawDobber(g) {
  piece(g, '#8D6A48', C(35, 10, 35, 30, 3.4));
  piece(g, '#FCF8F1', E(35, 54, 23, 25));
  piece(
    g,
    '#E0625C',
    shape([
      [12, 54],
      [12, 54],
      [16, 38],
      [35, 28],
      [54, 38],
      [58, 54],
      [58, 54]
    ]),
    0.5
  );
}
const hat = (w, h, size, draw, does) => ({ w, h, size, draw, frames: 1, thing: true, does: [does] });
export const HATS = {
  lelie: hat(150, 98, 0.32, drawLily, 'a water lily'),
  blad: hat(170, 94, 0.31, drawBlad, 'a leaf'),
  papierboot: hat(150, 98, 0.34, drawBootje, 'a paper boat'),
  dobber: hat(70, 90, 0.23, drawDobber, 'the float')
};
// how each sits on the head: the point of its card on the crown of the head, how far down over it, its turn
const WORN = {
  lelie: { anchor: [0.5, 0.86], down: 7, rot: 0.06 },
  blad: { anchor: [0.46, 0.84], down: 6, rot: 0.12 },
  bladlaag: { spec: 'blad', anchor: [0.42, 0.86], down: 27, rot: -0.08 }, // (fallen over its eyes)
  papierboot: { anchor: [0.5, 0.88], down: 6, rot: 0.05 },
  dobber: { anchor: [0.5, 0.88], down: 3, rot: 0 }
};
const ORDER = ['lelie', 'blad', 'papierboot', 'dobber'];
const CROWN = { 0: [92, 27], 2: [92, 27], 3: [88, 20], 4: [92, 27] }; // (the top of its head, by drawing: under water there is no hat)

/** the first duck. `spots` where it swims about, `fisher` the fisherman (folk.js), `away()` true while the film of her dive
 *  has the ducks */
export function hatDuck(
  S,
  name,
  spots,
  { fisher, centre, rowing = () => false, others = () => [], away = () => false }
) {
  const { sfx, girl } = S,
    f = S.figure(name, ANIMALS.eend);
  [f.x, f.z] = S.at(spots[0]);
  f.floatY = f.y = WATER_Y;
  const [midX, midZ] = S.at(centre);
  const hats = {},
    loose = {};
  for (const k in WORN) {
    const o = WORN[k],
      D = HATS[o.spec || k];
    hats[k] = glued(f, fr => CROWN[fr] && [CROWN[fr][0], CROWN[fr][1] + o.down], D.size, o.anchor, o.rot, 0.022);
  }
  // (one that came off lies on the water for a moment, and goes down)
  for (const k in HATS) {
    if (k === 'dobber') continue;
    const l = S.figure('vijverhoed-' + k, HATS[k]);
    l.g.visible = false;
    l.with = f;
    loose[k] = { f: l, t: -1 };
  }
  let mode = 'float', // 'float', 'tail' (up in the air), 'under', 'rise', 'show'
    t = 0,
    n = -1, // (which hat comes next)
    kind = null, // what it is coming up with
    on = null, // what it wears
    to = null,
    at = 0,
    dives = 0,
    clear = null, // (under water: where to come up, when it cannot be here)
    peck = 0;
  const wear = k => {
      if (on) hats[on].off();
      on = k;
      if (k) hats[k].set('vijverhoed|' + k, HATS[WORN[k].spec || k], 0);
    },
    doff = () => {
      const k = on && (WORN[on].spec || on),
        l = loose[k];
      if (l) {
        const p = f.point([CROWN[0][0], CROWN[0][1]]);
        l.t = 0;
        l.f.x = p.x;
        l.f.z = f.z + 0.06;
        l.from = p.y - 0.05;
        l.f.floatY = l.f.y = l.from;
        l.f.g.visible = true;
        l.f.face = f.face;
      }
      wear(null);
    },
    begin = m => {
      mode = m;
      t = 0;
    },
    splash = (k, v = 2.2) => S.confetti(f.x, WATER_Y + 0.12, f.z + 0.08, DROPS, k, undefined, v),
    // where it has to be for its head to come up right under the end of his line, facing him
    underLine = () => {
      const p = fisher.lineEnd();
      return [p.x - (CROWN[0][0] / f.w - 0.5) * f.W, p.z + 0.12];
    };
  f.onTap = () => {
    if (mode !== 'float') {
      // (busy: a ripple, no more)
      if (peck <= 0) splash(3, 1);
      peck = 0.5;
      return;
    }
    dives++;
    n = (n + 1) % ORDER.length;
    // (the fisherman is pulling something up already: the float another time)
    if (ORDER[n] === 'dobber' && !fisher.free()) n = 0;
    kind = ORDER[n];
    doff();
    begin('tail');
    sfx.splash();
    splash(9);
  };
  // something given to it: that goes on its head, so the hat comes off (wear.js puts the gift there)
  f.onGift = what => {
    if (mode === 'float' && on && WEARABLE.has(what)) doff();
    return false;
  };
  f.act = tick => {
    const up = mode === 'show';
    f.setFrame(
      mode === 'tail'
        ? 1
        : up && kind === 'dobber'
          ? t < 1.9
            ? 4
            : t < 2.7
              ? 2
              : 0
          : up && t < 1.1
            ? 3
            : mode === 'show' && t > 1.5 && t < 1.95
              ? 2
              : 0
    );
    f.tilt = mode === 'tail' ? Math.sin(t * 13) * 0.09 : Math.sin(tick * 0.4 + 1) * 0.04;
    if (up && kind === 'blad' && t > 2.3 && t < 2.9) f.tilt = Math.sin(t * 34) * 0.11; // (it shakes the leaf out of its eyes)
  };
  // under water it is all below the pond's sheet; `deep` 0 floating to 1 gone
  const lower = deep => (f.floatY = f.y = WATER_Y - deep * (f.H + 0.32));
  return {
    f,
    where: () => (to ? [[f.x, f.z], to] : [[f.x, f.z]]),
    state: () => ({
      dive: mode === 'tail' || mode === 'under' || mode === 'rise',
      mode,
      hat: on,
      kind,
      dives,
      at: [f.x, f.z]
    }),
    step({ dt }) {
      const was = t;
      t += dt;
      peck = Math.max(0, peck - dt);
      const past = s => was < s && t >= s;
      // (also while it shows its hat it drifts out of her way; not while it hangs on his line)
      if ((mode === 'tail' || mode === 'rise' || mode === 'show') && kind !== 'dobber' && !away())
        makeRoom(f, others, midZ, dt);
      if (mode === 'tail') {
        if (past(0.5)) splash(4, 1.4);
        if (t > 1.2) {
          lower(ease(Math.min(1, (t - 1.2) / 0.4)));
          if (past(1.25)) {
            sfx.splash();
            splash(7, 1.6);
          }
        }
        if (t > 1.65) {
          begin('under');
          sfx.blub();
        }
      } else if (mode === 'under') {
        lower(1);
        // bubbles say where it goes
        if (Math.floor(t / 0.16) !== Math.floor(was / 0.16))
          S.confetti(f.x + (Math.random() - 0.5) * 0.16, WATER_Y + 0.05, f.z, BUBBLES, 2, undefined, 0.7);
        let there = true;
        if (kind === 'dobber' && !away()) {
          const [x, z] = underLine();
          there = swim(f, x, z, 1.5, dt, false) && fisher.free();
          f.face = 1;
        } else if (kind === 'dobber') there = false;
        else if (!away()) {
          // (she is right above: it comes up somewhere else)
          if (!clear && others().some(([a, b]) => Math.hypot(a - f.x, b - f.z) < 1.1))
            clear = S.at(spots[(at = freeSpot(S, spots, at, others))]);
          if (clear) there = swim(f, clear[0], clear[1], 1.4, dt, false);
        }
        if (there && t > 0.9) {
          clear = null;
          begin('rise');
          wear(kind === 'blad' ? 'bladlaag' : kind);
          sfx.splash();
          splash(14, 2.8);
          if (kind === 'dobber') fisher.duck(true);
        }
      } else if (mode === 'rise') {
        const k = Math.min(1, t / 0.4);
        // (up a little too far, and back)
        lower(1 - ease(k) - Math.sin(k * Math.PI) * 0.06);
        if (k >= 1) begin('show');
      } else if (mode === 'show') {
        if (kind === 'dobber') {
          // they look at each other; he pulls, it bobs on his line; a quack; and it lets go
          lower(t < 1.9 ? -Math.max(0, Math.sin(t * 6.6)) * 0.05 : 0);
          if (past(1.9)) sfx.quack();
          if (t > 2.7) {
            wear(null);
            fisher.duck(false);
            begin('float');
          }
        } else {
          lower(0);
          if (kind === 'blad') {
            // it sees nothing: looks one way, the other way, shakes, and the leaf slides back
            if (past(1.1) || past(1.7)) f.face *= -1;
            if (past(2.6)) {
              wear('blad');
              splash(5, 1.6);
              sfx.rustle();
            }
          } else if (past(1.1)) f.face = girl.x < f.x ? -1 : 1; // (how do I look?)
          if (past(1.5)) sfx.quack();
          if (t > (kind === 'blad' ? 3.6 : 2.6)) begin('float');
        }
        if (mode === 'float') {
          at = freeSpot(S, spots, at, others);
          to = S.at(spots[at]);
        }
      } else {
        lower(0);
        if (!away()) {
          // (she comes by with the row, round the outside: he waits in the middle)
          const [ox, oz] = others()[0] || [99, 99];
          if (rowing()) {
            if (Math.hypot(ox - f.x, oz - f.z) < 1.5) to = [midX, midZ];
          } else {
            makeRoom(f, others, midZ, dt);
            // (she is on her way to just here: it goes elsewhere)
            const goal = others()[1];
            if (goal && !to && Math.hypot(goal[0] - f.x, goal[1] - f.z) < 1.2) {
              at = freeSpot(S, spots, at, others);
              to = S.at(spots[at]);
            }
          }
          // (made room, it goes back to its spot when that is clear again)
          const [x, z] = S.at(spots[at]);
          if (
            !to &&
            !(rowing() && Math.hypot(f.x - midX, f.z - midZ) < 0.3) &&
            Math.hypot(f.x - x, f.z - z) > 0.12 &&
            others().every(([a, b]) => Math.hypot(a - x, b - z) > 1.15)
          )
            to = [x, z];
        }
        if (to && !away() && swim(f, to[0], to[1], on === 'papierboot' ? 0.5 : 0.7, dt)) to = null;
      }
      for (const k in hats) hats[k].step();
      for (const k in loose) {
        const l = loose[k];
        if (l.t < 0) continue;
        l.t += dt;
        const fall = Math.min(1, l.t / 0.35),
          gone = Math.max(0, l.t - 2.4) / 1.1;
        l.f.x += l.f.face * -0.12 * dt;
        l.f.floatY = l.f.y =
          l.from +
          (WATER_Y - 0.03 - l.from) * fall * fall -
          ease(Math.min(1, gone)) * (l.f.H + 0.1) +
          Math.sin(l.t * 3) * 0.01;
        l.f.tilt = Math.sin(l.t * 2.4) * 0.08;
        if (gone >= 1) {
          l.t = -1;
          l.f.g.visible = false;
        }
      }
    }
  };
}

/* ---------------- the mother and her four ---------------- */
const GAP = 0.42, // one duckling behind another
  GAP_M = 0.66, // and next to their mother
  ROW_V = 0.5;
// where they sit on her, in her drawing: along her back from the neck to the tail, and the last one on her head
const SEATS = [
    [68, 73],
    [49, 74],
    [30, 75],
    [91, 31]
  ],
  SINK = [0, 0.045, 0.085, 0.12, 0.25]; // how deep she lies with so many aboard

/** the mother duck and the ducklings. `spots` where she swims about, `reeds` where they live, behind the reeds, `lap`
 *  [[x, z], ...] their way round the pond, `centre` its middle, `away()` true while the film of her dive has the ducks.
 *  One place says where each of them wants to be, and every one of them swims there:
 *    a duckling is 'home', in the 'row', on its way to her ('come'), jumping on ('hop'), riding ('ride'), jumping off
 *    ('slip') or swimming home ('back') */
export function brood(S, name, { spots, reeds, lap, centre, others = () => [], away = () => false }) {
  const { sfx } = S,
    m = S.figure(name, ANIMALS.eend),
    [cx, cz] = S.at(centre),
    [hx, hz] = S.at(reeds);
  [m.x, m.z] = S.at(spots[0]);
  m.floatY = m.y = WATER_Y;
  const homeOf = i => [hx - 0.3 + i * 0.2, hz - 0.05 * i];
  const kids = [0, 1, 2, 3].map(i => {
    const f = S.figure('eendje' + i, PROPS3.eendje);
    [f.x, f.z] = homeOf(i);
    f.floatY = f.y = WATER_Y;
    f.face = 1;
    f.with = m;
    return { i, f, mode: 'home', t: 0, d: 0, lat: 0, seat: -1, from: null, fast: false, proud: 0, peep: 0 };
  });
  /* the way: from the reeds onto a ring round the pond, once round (or more: whoever takes the lead leads them round again),
     and off it again where they came on. The ring is a table of points at even steps */
  const N = 240,
    ring = new THREE.CatmullRomCurve3(
      lap.map(p => new THREE.Vector3(S.at(p)[0], 0, S.at(p)[1])),
      true,
      'centripetal'
    ),
    C1 = ring.getLength(),
    table = ring.getSpacedPoints(N),
    [jx, jz] = [table[0].x, table[0].z],
    IN = Math.hypot(jx - hx, jz - hz);
  let L = 2 * IN + C1;
  const along = d => {
    d = Math.max(0, Math.min(L, d));
    const k = Math.min(d, L - d) / IN;
    if (k < 1) return [hx + (jx - hx) * k, hz + (jz - hz) * k, 0];
    const u = (((d - IN) % C1) / C1) * N,
      i = Math.min(N - 1, Math.floor(u)),
      a = table[i],
      b = table[i + 1];
    return [a.x + (b.x - a.x) * (u - i), a.z + (b.z - a.z) * (u - i), (b.x - a.x) / (C1 / N)];
  };
  /* the row: who swims behind whom (the mother is 'm'), how far the first one has come, and from where on they wiggle */
  let out = false,
    order = [],
    front = 0,
    wiggle = Infinity,
    waitM = 0,
    pending = false; // (the reeds were tapped while they were elsewhere: another round as soon as they are home)
  const mum = { d: 0, inRow: false };
  let mode = 'float', // hers: 'float', 'call' (they are coming aboard), 'ride', 'shed' (they go)
    t = 0,
    sink = 0,
    sinkV = 0,
    to = null,
    at = 0,
    quack = 0,
    gawp = 0, // (eyes wide)
    rock = 0,
    rides = 0,
    races = 0;
  const member = o => (o === 'm' ? mum : kids[o]),
    aboard = () => kids.filter(k => k.mode === 'ride').length,
    all = (...ms) => kids.every(k => ms.includes(k.mode)),
    say = () => {
      quack = 0.7;
      sfx.quack();
    },
    splash = (f, k, v = 1.4) => S.confetti(f.x, WATER_Y + 0.08, f.z + 0.06, DROPS, k, undefined, v),
    nextSpot = () => {
      at = freeSpot(S, spots, at, others);
      to = S.at(spots[at]);
    },
    endRow = () => {
      out = false;
      mum.inRow = false;
      wiggle = Infinity;
    };
  function outing() {
    if (out) return;
    if (!all('home') || mode !== 'float') {
      pending = true;
      if (mode === 'ride') shed();
      return;
    }
    pending = false;
    out = true;
    order = ['m', 0, 1, 2, 3];
    front = 0.95;
    L = 2 * IN + C1;
    wiggle = Infinity;
    waitM = 4;
    mum.inRow = true;
    mum.d = front;
    to = null;
    for (const k of kids) Object.assign(k, { mode: 'row', d: 0, lat: 0, fast: false, proud: 0 });
  }
  /** she calls, and wherever they are they come */
  function call() {
    if (mode !== 'float') {
      if (mode === 'ride') shed();
      else splash(m, 3, 1);
      return;
    }
    say();
    endRow();
    pending = false;
    mode = 'call';
    t = 0;
    to = null;
    // (her tail to where they come from, and never to the bank)
    const mx = kids.reduce((a, k) => a + k.f.x, 0) / 4;
    m.face = Math.abs(m.x - cx) > 0.9 ? Math.sign(m.x - cx) : Math.sign(m.x - mx) || 1;
    kids.forEach((k, i) => Object.assign(k, { mode: 'come', t: -0.35 - i * 0.16, seat: -1, fast: false, proud: 0 }));
  }
  function shed() {
    mode = 'shed';
    t = 0;
  }
  /** one of the row is tapped: past them all it goes */
  function race(i) {
    const k = kids[i];
    k.peep = 0.8;
    sfx.duckling();
    if (k.mode === 'home') return outing();
    if (k.mode === 'ride') rock = 0.8;
    if (!out || k.mode !== 'row' || k.d < 0.3 || k.fast || order[0] === i || front > L - IN - 0.8) {
      if (order[0] === i && k.mode === 'row') k.proud = Math.max(k.proud, 0.9); // (it is in front: it looks round once more)
      return;
    }
    races++;
    front += gap(i, order[0]) + 0.6;
    if (L - front < C1 * 0.7) L += C1; // (room to lead them round)
    order = [i, ...order.filter(o => o !== i)];
    k.fast = true;
    sfx.swish(3);
    splash(k.f, 6, 1.8);
  }
  const gap = (a, b) => (b === 'm' ? GAP_M + 0.2 : a === 'm' ? GAP_M : GAP);
  m.onTap = call;
  for (const k of kids) k.f.onTap = () => race(k.i);

  m.act = tick => {
    m.setFrame(gawp > 0 ? 4 : quack > 0 ? 2 : 0);
    m.tilt = Math.sin(tick * 0.4 + 2) * 0.035 + Math.sin(rock * 20) * rock * 0.1;
  };
  kids.forEach(k => {
    k.f.act = tick => {
      const hurry = k.fast || (k.mode === 'come' && k.t > 0);
      k.f.setFrame(k.peep > 0 || k.proud > 0 ? 1 : 0);
      k.f.tilt = hurry
        ? Math.sin(tick * 1.9 + k.i) * 0.13
        : k.mode === 'home'
          ? 0
          : k.mode === 'hop'
            ? Math.sin(k.t * 26) * 0.2
            : Math.sin(tick * 0.45 + k.i * 1.4) * 0.06;
    };
  });
  /** where the seat is now: she moves, sinks and rocks, and a seat under water is afloat */
  const seatAt = s => {
    const p = m.point(SEATS[s]);
    return [p.x, Math.max(WATER_Y - 0.01, p.y - 0.045), p.z + 0.03 + (s === 3 ? 0 : s * 0.014)];
  };
  const put = (f, x, y, z) => {
    f.x = x;
    f.z = z;
    f.floatY = f.y = y;
  };

  function stepRow(dt) {
    if (waitM > 0) {
      // they wait for her at the edge of the reeds (not for ever)
      waitM -= dt;
      const [x, z] = along(mum.d);
      if (Math.hypot(m.x - x, m.z - z) < 0.25) waitM = 0;
      makeRoom(m, others, cz, dt * 1.2);
    } else {
      const first = member(order[0]);
      front += (first.proud > 0 ? 0.1 : order[0] === 'm' ? ROW_V : ROW_V * 1.25) * dt;
    }
    let want = front;
    order.forEach((o, n) => {
      const q = member(o);
      if (n) want -= gap(order[n - 1], o);
      if (o === 'm' && !mum.inRow) return;
      const goal = Math.min(L, want),
        v = Math.max(0, Math.min(q.fast ? 2.1 : 0.95, ROW_V + 2.4 * (goal - q.d)));
      if (goal > q.d) q.d = Math.min(goal, q.d + v * dt);
      // past the others it swims on the inside
      if (q.fast) {
        const ahead = order.filter(p => p !== o && (p !== 'm' || mum.inRow)).map(p => member(p).d);
        const past = q.d > Math.max(...ahead) + 0.45;
        if (past && q.d > goal - 0.12) {
          q.fast = false;
          q.proud = 2;
          sfx.duckling();
          setTimeout(() => sfx.duckling(), 260);
          wiggle = Math.min(wiggle, q.d + 0.15);
        }
        q.lat += ((past ? 0 : 0.52) - q.lat) * Math.min(1, dt * 5);
        // (its mother sees it go by)
        if (mum.inRow && Math.abs(q.d - mum.d) < 0.35 && gawp <= 0) gawp = 1.3;
      } else if (q.lat) q.lat += -q.lat * Math.min(1, dt * 3);
      const [x, z, dir] = along(q.d),
        l = Math.hypot(cx - x, cz - z) || 1,
        into = Math.min(1, Math.max(0, q.d - wiggle) / 0.5) * Math.min(1, Math.max(0, L - IN - 0.4 - q.d) / 0.6),
        side = (q.lat || 0) + (into > 0 ? Math.sin(((q.d - wiggle) * Math.PI * 2) / 1.7) * 0.32 * into : 0);
      let gx = x + ((cx - x) / l) * side,
        gz = z + ((cz - z) / l) * side;
      const f = o === 'm' ? m : q.f;
      if (o !== 'm') {
        // (each has its own place behind the reeds)
        const near = 1 - ease(Math.min(1, Math.min(q.d, L - q.d) / 0.6)),
          [ox, oz] = homeOf(q.i);
        gx += (ox - hx) * near;
        gz += (oz - hz) * near;
      }
      swim(f, gx, gz, o === 'm' ? 1.15 : 2.8, dt, o === 'm' && waitM > 0);
      if (!(o === 'm' && waitM > 0) && Math.abs(dir) > 0.25) f.face = Math.sign(dir);
      if (q.proud > 0) {
        q.proud -= dt;
        // it looks round at them all, and then on
        if (q.proud > 0.4) f.face = -Math.sign(dir) || 1;
      }
      if (q.fast && Math.random() < dt * 22) splash(f, 1, 1.3);
    });
    if (mum.inRow && mum.d > L - IN - 0.6) {
      // (she does not fit behind the reeds)
      mum.inRow = false;
      nextSpot();
    }
    for (const k of kids) if (k.d >= L - 0.01 && k.mode === 'row') k.mode = 'home';
    if (all('home')) endRow();
  }

  function stepAboard(k, dt, waiting) {
    k.t += dt;
    const f = k.f;
    if (k.mode === 'come') {
      if (k.t < 0) return;
      const rank = waiting.indexOf(k),
        tx = m.x - m.face * (0.44 + rank * 0.27),
        tz = m.z + 0.07 + (rank % 2) * 0.05;
      const there = swim(f, tx, tz, 1.75, dt);
      if (!there && Math.hypot(tx - f.x, tz - f.z) > 0.3 && Math.random() < dt * 9) splash(f, 1, 1.1);
      if (Math.hypot(tx - f.x, tz - f.z) < 0.06) f.face = m.face;
      if (rank === 0 && Math.hypot(tx - f.x, tz - f.z) < 0.06 && !kids.some(q => q.mode === 'hop')) {
        k.mode = 'hop';
        k.t = 0;
        k.seat = aboard();
        k.from = [f.x, f.y, f.z];
        k.peep = 0.5;
        sfx.hop();
        splash(f, 4, 1.5);
      }
    } else if (k.mode === 'hop') {
      const T = k.seat === 3 ? 0.75 : 0.5,
        u = Math.min(1, k.t / T),
        [x, y, z] = seatAt(k.seat);
      put(
        f,
        k.from[0] + (x - k.from[0]) * u,
        k.from[1] + (y - k.from[1]) * u + Math.sin(u * Math.PI) * (k.seat === 3 ? 0.34 : 0.22),
        k.from[2] + (z - k.from[2]) * Math.min(1, u * 2)
      );
      f.face = m.face;
      if (u >= 1) {
        k.mode = 'ride';
        sinkV += k.seat === 3 ? 0.5 : 0.25;
        splash(m, k.seat === 3 ? 12 : 4, k.seat === 3 ? 2 : 1.3);
        if (k.seat === 3) {
          gawp = 1.8;
          sfx.gulp();
          sfx.splash();
          mode = 'ride';
          t = 0;
          rides++;
        } else sfx.click();
      }
    } else if (k.mode === 'ride') {
      put(f, ...seatAt(k.seat));
      f.face = m.face;
    } else if (k.mode === 'slip') {
      const u = Math.min(1, k.t / 0.42),
        x = k.from[0] - m.face * (k.seat === 3 ? 0.62 : 0.4),
        z = k.from[2] + 0.12;
      put(
        f,
        k.from[0] + (x - k.from[0]) * u,
        k.from[1] + (WATER_Y - k.from[1]) * u + Math.sin(u * Math.PI) * 0.12,
        k.from[2] + (z - k.from[2]) * u
      );
      if (u >= 1) {
        k.mode = 'back';
        k.t = 0;
        splash(f, 5, 1.4);
      }
    } else if (k.mode === 'back') {
      const [x, z] = homeOf(k.i);
      if (swim(f, x, z, 0.75, dt)) {
        k.mode = 'home';
        f.face = 1;
      }
    }
  }

  return {
    f: m,
    where: () => {
      const goal = mum.inRow && waitM > 0 ? along(mum.d) : to; // (or where she waits for the row)
      return goal ? [[m.x, m.z], goal] : [[m.x, m.z]];
    },
    kids,
    rowing: () => mum.inRow && waitM <= 0,
    outing,
    call,
    race,
    /** how far the reeds lean open: while they go out or come in */
    open: () =>
      (out && kids.some(k => k.mode === 'row' && (k.d < 0.9 || k.d > L - 0.9))) ||
      kids.some(k => k.mode === 'back' && Math.hypot(k.f.x - hx, k.f.z - hz) < 1),
    home: () => all('home'),
    state: () => ({
      mode,
      out,
      aboard: aboard(),
      rides,
      races,
      order: out ? order.join('') : '',
      sink: +sink.toFixed(2),
      kids: kids.map(k => k.mode),
      at: [m.x, m.z]
    }),
    /** the row, for the reeds' own state */
    row: () => ({
      out,
      d: +(out ? front : 0).toFixed(2),
      of: +L.toFixed(2),
      at: kids.map(k => [+k.f.x.toFixed(2), +k.f.z.toFixed(2)])
    }),
    step({ dt }) {
      t += dt;
      quack = Math.max(0, quack - dt);
      gawp = Math.max(0, gawp - dt);
      rock = Math.max(0, rock - dt);
      for (const k of kids) k.peep = Math.max(0, k.peep - dt);
      const film = away();
      if (out && !film) stepRow(dt);
      const waiting = kids
        .filter(k => k.mode === 'come')
        .sort((a, b) => Math.hypot(a.f.x - m.x, a.f.z - m.z) - Math.hypot(b.f.x - m.x, b.f.z - m.z));
      for (const k of kids) stepAboard(k, dt, waiting);
      // she lies as deep as they are many, and bobs when one lands
      const deep = SINK[aboard()];
      sinkV += ((deep - sink) * 60 - sinkV * 7) * dt;
      sink += sinkV * dt;
      m.floatY = m.y = WATER_Y - Math.max(-0.03, sink);
      if (mode === 'ride') {
        // on she goes, slowly, with all of them; then the ones on her back are afloat already, and off they swim
        if (t > 1.8 && !film) {
          if (!to) nextSpot();
          swim(m, to[0], to[1], 0.26, dt, false);
          makeRoom(m, others, cz, dt * 0.5);
        }
        if (Math.floor(t / 1.3) !== Math.floor((t - dt) / 1.3)) {
          const k = kids[Math.floor(t / 1.3) % 4];
          k.peep = 0.5;
          sfx.duckling();
        }
        if (t > 6.5) shed();
      } else if (mode === 'shed') {
        // the last one aboard is the first one off
        const next = kids.filter(k => k.mode === 'ride').sort((a, b) => b.seat - a.seat)[0];
        if (next && t > 0.38) {
          t = 0;
          Object.assign(next, { mode: 'slip', t: 0, from: [next.f.x, next.f.y, next.f.z], peep: 0.4 });
          sfx.hop();
        } else if (!next && t > 0.7) {
          mode = 'float';
          rock = 0.9; // (she shakes herself)
          splash(m, 8, 1.8);
          say();
          nextSpot();
        }
      } else if (mode === 'float' && !mum.inRow && !film) makeRoom(m, others, cz, dt);
      if (mode === 'float' && !mum.inRow && to && !film && swim(m, to[0], to[1], 0.6, dt)) to = null;
      if (pending && all('home') && mode === 'float') outing();
    }
  };
}
