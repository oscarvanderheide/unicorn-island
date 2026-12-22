// The royal orchestra in the castle's great hall (set-kasteelzaal.js; docs/islands/kasteel-plan.md, beat 8). A stage of three
// broad steps in the hall's west wing, four musicians, a king who sleeps through everything but his own fanfare.
//   one rule      a tap sounds a thing, a finger that drags it moves it. That holds for the instruments lying on the stage's
//                 edge and for the musicians on it
//   the band      the stage is empty at first: a drum, a harp and a rack of bells lie on its edge. Drag one onto the knight,
//                 the jester or the lady (or tap it, then tap somebody): they take it and hop up onto the stage. Any of them
//                 plays any of them. The trumpeter waits at the foot of the stage; a tap on him or on the royal sheet of
//                 music and up he comes. Dragged off the stage, a musician puts the instrument back and goes home
//   the notes     every note is a paper shape: the drum a lilac round, the harp a mint drop, the bells a rose lozenge, the
//                 trumpet a gold star (the same shape is glued on the instrument). The step a musician stands on is the note:
//                 up a step and it sounds higher and its shape floats higher
//   the fanfare   a tap on the royal sheet: the trumpeter blows it, five shapes hang in a row over the stage for a while.
//                 As often as she likes. Nobody ever plays it on her musicians
//   the king      her notes float over to him. What fits the fanfare so far settles in a row above his crown and he sleeps
//                 lighter; the right shape at the wrong height joins the row too low or too high, and playing it again at
//                 another height puts it right; a shape that does not come next and he snores it all away (or eats it). All
//                 the shapes and not all the heights: he blinks, and hers and the trumpeter's hang over each other. No clock anywhere: she may wait as long as she likes
//                 between two notes. The whole fanfare wakes him
//   conducting    on the little round step she has the baton: every swing of the finger to the other side of her is a beat, so
//                 fast swings are fast music and no swing is no music. They play songs everybody knows, by who stands where
//                 (a drum high up on the third step, a harp down low), never the fanfare
// Everything here is in the set's own measure; `o` (from the set) says where things stand and what the king does.
import { THREE, paper } from './kit.js';
import { standCard } from './cardfield.js';
import { E, S as Smooth, P, C, U, piece, ink, line } from './cut.js';
import { PEOPLE2 } from './people2.js';

const CREAM = '#FCF8F1',
  LILAC = '#BBA6EA',
  LILAC2 = '#9A83CF',
  MINT = '#9ED9CF',
  MINT2 = '#6FBDB0',
  ROSE = '#F4A6C4',
  ROSE2 = '#E07FA6',
  GOLD = '#E6B748',
  GOLD2 = '#CF9C35',
  WOOD = '#C79A66',
  WOOD2 = '#8D6A48';

/* ---------------- the four shapes ---------------- */
const STAR = [...Array(10)].map((_, i) => {
  const a = Math.PI / 2 + (i * Math.PI) / 5,
    r = i % 2 ? 0.5 : 1.12;
  return [Math.cos(a) * r, Math.sin(a) * r];
});
const ROUND = [...Array(28)].map((_, i) => {
  const a = (i / 28) * Math.PI * 2;
  return [Math.cos(a) * 0.88, Math.sin(a) * 0.88];
});
const LOZENGE = [
  [0, 1.15],
  [0.78, 0],
  [0, -1.15],
  [-0.78, 0]
];
// a drop: its point up
const DROP = [...Array(30)].map((_, i) => {
  const a = -Math.PI / 2 + (i / 30) * Math.PI * 2,
    up = Math.max(0, Math.sin(a)) ** 3;
  return [Math.cos(a) * 0.82 * (1 - up * 0.85), Math.sin(a) * 0.82 - 0.22 + up * 0.62];
});
const KINDS = {
  rond: { pts: ROUND, col: '#A990E2' },
  drop: { pts: DROP, col: '#6CC7B8' },
  ruit: { pts: LOZENGE, col: '#EC7FA9' },
  ster: { pts: STAR, col: '#E9B73E' }
};
/** the shape in a drawing (y down), `r` its size */
const emblem = (g, kind, x, y, r) => {
  const at = k => P(KINDS[kind].pts.map(([a, b]) => [x + a * r * k, y - b * r * k]));
  ink(g, CREAM, at(1.32));
  ink(g, KINDS[kind].col, at(1));
};

/* ---------------- the instruments, cut from paper ---------------- */
function drawDrum(g) {
  piece(g, WOOD2, C(22, 14, 62, 30, 3.4));
  piece(g, WOOD2, C(108, 14, 72, 30, 3.4));
  piece(g, CREAM, U(E(22, 14, 6.5, 6.5), E(108, 14, 6.5, 6.5)), 0.5);
  const body = Smooth([
    [14, 36],
    [65, 30],
    [116, 36],
    [118, 98],
    [65, 112],
    [12, 98]
  ]);
  piece(g, '#E9DDF6', body);
  for (let i = 0; i < 6; i++)
    line(g, LILAC2, 2.6, [
      [20 + i * 16, i % 2 ? 48 : 94],
      [36 + i * 16, i % 2 ? 94 : 48]
    ]);
  piece(g, GOLD, C(18, 98, 112, 98, 5.5), 0.5);
  piece(g, GOLD2, E(65, 38, 51, 13), 0.6);
  piece(g, CREAM, E(65, 35, 46, 10), 0.4);
  emblem(g, 'rond', 65, 72, 17);
}
function drawHarp(g) {
  // the strings first, in the frame
  piece(
    g,
    '#F4ECDC',
    P([
      [30, 40],
      [84, 28],
      [40, 112]
    ]),
    0
  );
  for (let i = 0; i < 6; i++)
    line(g, i % 2 ? MINT2 : GOLD2, 1.8, [
      [36 + i * 8.6, 38 - i * 1.6],
      [38 + i * 6.4, 112 - i * 13]
    ]);
  piece(g, GOLD, C(27, 34, 34, 122, 6.5));
  piece(
    g,
    GOLD,
    Smooth([
      [18, 34],
      [28, 20],
      [48, 30],
      [66, 22],
      [84, 12],
      [98, 22],
      [92, 34],
      [70, 36],
      [48, 44],
      [30, 40]
    ])
  );
  piece(
    g,
    WOOD,
    Smooth([
      [84, 26],
      [96, 28],
      [84, 74],
      [54, 122],
      [30, 128],
      [32, 114],
      [54, 100]
    ])
  );
  piece(g, GOLD2, E(26, 30, 10, 10), 0.5);
  emblem(g, 'drop', 60, 84, 15);
}
function drawBells(g) {
  piece(g, WOOD2, C(16, 92, 16, 26, 5));
  piece(g, WOOD2, C(124, 92, 124, 26, 5));
  piece(g, WOOD2, C(6, 94, 28, 94, 5), 0.5);
  piece(g, WOOD2, C(112, 94, 134, 94, 5), 0.5);
  piece(g, WOOD, C(10, 22, 130, 22, 7.5));
  [36, 58, 82, 104].forEach((x, i) => {
    const s = 1 - Math.abs(i - 1.5) * 0.08;
    line(g, WOOD2, 3, [
      [x, 24],
      [x, 36]
    ]);
    piece(
      g,
      i % 2 ? '#F7C6D8' : ROSE,
      Smooth([
        [x - 5, 34],
        [x + 5, 34],
        [x + 8 * s, 52],
        [x + 14 * s, 68],
        [x - 14 * s, 68],
        [x - 8 * s, 52]
      ]),
      0.6
    );
    piece(g, GOLD, E(x, 70, 4, 4), 0.4);
  });
  emblem(g, 'ruit', 70, 21, 13);
}
/** what each plays: its shape, its voice and octave, its drawing, how big it is, where in somebody's arms */
const INST = {
  trom: { kind: 'rond', voice: 'guitar', oct: 3, size: 0.6, hold: 0.32, D: { w: 130, h: 122, draw: drawDrum } },
  harp: { kind: 'drop', voice: 'harp', oct: 4, size: 0.8, hold: 0.24, x: 0.25, D: { w: 112, h: 136, draw: drawHarp } },
  bel: { kind: 'ruit', voice: 'musicbox', oct: 4, size: 0.56, hold: 0.3, D: { w: 140, h: 106, draw: drawBells } },
  trompet: { kind: 'ster', voice: 'trumpet', oct: 5 }
};
const RESTS = ['trom', 'harp', 'bel'];
const STEP = ['C', 'E', 'G'];
/** the royal fanfare: who, on which step. A new dream may have another one (all three are the same chord, all four play) */
const FANFARES = [
  [
    ['trom', 0],
    ['harp', 1],
    ['trompet', 2],
    ['bel', 1],
    ['trompet', 2]
  ],
  [
    ['bel', 2],
    ['trompet', 1],
    ['trom', 0],
    ['trompet', 1],
    ['harp', 2]
  ],
  [
    ['harp', 0],
    ['trom', 1],
    ['harp', 0],
    ['bel', 1],
    ['trompet', 2]
  ]
];
/** the songs she conducts, a beat a word; two half beats share one ('G5,A5'); '-' holds the note before */
const SONGS = [
  'C D E C C D E C E F G - E F G - G,A G,F E C G,A G,F E C C G C - C G C -',
  'E E F G G F E D C C D E E D,D D - E E F G G F E D C C D E D C,C C -',
  'C C G G A A G - F F E E D D C - G G F F E E D - G G F F E E D - C C G G A A G - F F E E D D C -'
].map(s => s.split(' '));

function drawSheet(g) {
  // the royal sheet of music on its stand: a crown over a golden trumpet, no notes on it
  piece(g, WOOD2, C(60, 96, 60, 168, 5));
  piece(g, WOOD2, C(60, 160, 34, 176, 4.5), 0.6);
  piece(g, WOOD2, C(60, 160, 86, 176, 4.5), 0.6);
  piece(g, WOOD, C(16, 104, 104, 104, 5.5));
  piece(
    g,
    CREAM,
    P([
      [18, 16],
      [102, 16],
      [100, 102],
      [20, 102]
    ])
  );
  piece(g, '#E2D6C1', U(C(16, 15, 104, 15, 6)), 0.6);
  ink(
    g,
    GOLD,
    P([
      [40, 52],
      [36, 30],
      [48, 40],
      [60, 26],
      [72, 40],
      [84, 30],
      [80, 52]
    ])
  );
  ink(g, '#C9433F', U(E(60, 44, 3.4, 3.4), E(48, 46, 2.6, 2.6), E(72, 46, 2.6, 2.6)));
  ink(
    g,
    GOLD2,
    U(
      C(36, 76, 72, 76, 2.8),
      P([
        [68, 74],
        [80, 66],
        [86, 62],
        [86, 90],
        [80, 86],
        [68, 78]
      ])
    )
  );
}
function drawBaton(g) {
  piece(g, CREAM, C(10, 16, 74, 10, 2.6, 1.8));
  piece(g, '#C9433F', C(9, 16, 20, 15, 5.5, 4), 0.5);
}

const ease = k => k * k * (3 - 2 * k),
  clamp01 = k => Math.max(0, Math.min(1, k)),
  mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

/** o: { cols: [x], tiers: [[y, z]], edge: [y, z], rests: [x] (where the instruments lie), lane (the z people walk along in front of the
 *  stage), wait: [x, z] (the trumpeter), sheet: [x, z], podium: [x, z], rows: [y] (how high a shape floats, by step),
 *  folk: the set's people (q.n, q.f, q.home, q.base; q.band while they are the orchestra's), live() (she is in the hall by
 *  day), day() (it is not the feast), open() (the king has woken), king: { nose(), row(i, step), fit(n), near(), snore(i), beat(i) }, win(), again() } */
export function orkest(S, o) {
  const { girl, sfx, root } = S,
    white = paper('#fbf5ea', { side: THREE.DoubleSide }),
    W0 = () => S.at([0, 0]);
  const phrase = () => FANFARES[(S.gear.cycle || 0) % FANFARES.length];

  /* ---------------- the instruments at rest, and in somebody's arms ---------------- */
  const holderOf = {};
  const things = RESTS.map((n, i) => {
    const I = INST[n],
      g = new THREE.Group(),
      m = standCard(I.D, I.size);
    g.userData.live = true;
    g.add(m);
    // (a finger is wider than a harp: an unseen card a little bigger takes the touch)
    const hit = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 1.0), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.set(0, 0.42, 0.02);
    g.add(hit);
    root.add(g);
    const rest = [o.rests[i], o.edge[0], o.edge[1]];
    g.position.set(...rest);
    // (the one that goes along in somebody's arms, on their card)
    const held = standCard(I.D, I.size);
    held.castShadow = false;
    held.visible = false;
    holderOf[n] = held;
    return { n, g, rest, at: 'rust', t: 0, from: null, kick: 0 };
  });
  const thing = n => things.find(q => q.n === n);

  /* ---------------- the musicians ---------------- */
  const blazer = S.figure('hofblazer', PEOPLE2.trompetter);
  blazer.face = 1;
  const band = [
    ...o.folk.map(q => ({ n: q.n, f: q.f, q, inst: null })),
    { n: 'blazer', f: blazer, q: null, inst: 'trompet' }
  ].map(m => ({
    ...m,
    cell: null,
    st: 'thuis',
    x: 0,
    y: 0,
    z: 0,
    path: [],
    t: 0,
    hop: 0,
    kick: 0,
    frame: 0,
    swing: 0
  }));
  const horn = band[3];
  [horn.x, horn.z] = o.wait;
  horn.frame = 2;
  blazer.act = () => blazer.setFrame(horn.frame);
  const homeOf = m => (m.q ? m.q.home : o.wait),
    cellAt = ([c, t]) => [o.cols[c], o.tiers[t][0], o.tiers[t][1]],
    inCell = (c, t) => band.find(m => m.cell && m.cell[0] === c && m.cell[1] === t),
    up = () => band.filter(m => m.st === 'op');
  const freeCell = want => {
    if (want !== undefined && !inCell(want, 0)) return [want, 0];
    for (let t = 0; t < 3; t++) for (let c = 0; c < o.cols.length; c++) if (!inCell(c, t)) return [c, t];
    return [0, 0];
  };
  const keep = () => {
    S.gear.orkest = Object.fromEntries(band.filter(m => m.cell).map(m => [m.n, [m.inst, ...m.cell]]));
    S.save();
  };
  const holdIt = (m, n) => {
    m.inst = n;
    const h = holderOf[n];
    m.f.pose.add(h);
    h.visible = true;
    const q = thing(n);
    q.at = 'arm';
    q.g.visible = false;
  };
  /** the instrument back to its own place on the stage's edge, in one arc */
  const letGo = n => {
    const q = thing(n);
    if (!q) return;
    const h = holderOf[n],
      m = band.find(b => b.inst === n);
    if (m) {
      q.g.position.set(m.x + m.f.face * 0.15, m.y + 0.5, m.z + 0.08);
      m.inst = null;
    }
    h.visible = false;
    q.g.visible = true;
    q.at = 'terug';
    q.t = 0;
    q.from = q.g.position.toArray();
  };
  const goUp = (m, cell) => {
    m.cell = cell;
    m.st = 'lopen';
    if (m.q) {
      m.q.band = true;
      m.q.how = null;
      [m.x, m.z] = m.q.base || m.q.home;
      m.y = 0;
      m.f.lean = 0;
    }
    const x = o.cols[cell[0]];
    m.path = [
      [m.x, 0, o.lane],
      [x, 0, o.lane]
    ];
    for (let t = 0; t <= cell[1]; t++) m.path.push([x, ...o.tiers[t]]);
    keep();
  };
  const goHome = m => {
    const x = m.x,
      [hx, hz] = homeOf(m);
    m.path = [];
    for (let t = (m.cell ? m.cell[1] : 0) - 1; t >= 0; t--) m.path.push([x, ...o.tiers[t]]);
    m.path.push([x, 0, o.lane], [hx, 0, o.lane], [hx, 0, hz]);
    m.cell = null;
    m.st = 'weg';
    if (m.inst && m.inst !== 'trompet') letGo(m.inst);
    keep();
  };
  /** somebody takes an instrument, and is off to the stage with it */
  const give = (n, m) => {
    if (m === horn) {
      // (he has his trumpet, and nothing else will do)
      m.shake = 0.9;
      sfx.nope();
      letGo(n);
      return;
    }
    if (m.inst) letGo(m.inst);
    holdIt(m, n);
    m.f.hopV = 2.4;
    sfx.hello();
    if (!m.cell) goUp(m, freeCell(RESTS.indexOf(n)));
    else keep();
  };

  /* ---------------- the paper shapes in the air ---------------- */
  const geos = {};
  const shapeGeo = (pts, k) =>
    new THREE.ShapeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x * k, y * k))));
  const pool = [],
    air = [];
  const newShape = kind => {
    let s = pool.find(q => q.kind === kind);
    if (s) pool.splice(pool.indexOf(s), 1);
    else {
      const G = (geos[kind] = geos[kind] || [shapeGeo(KINDS[kind].pts, 0.185), shapeGeo(KINDS[kind].pts, 0.145)]),
        g = new THREE.Group(),
        back = new THREE.Mesh(G[0], white),
        front = new THREE.Mesh(G[1], paper(KINDS[kind].col, { side: THREE.DoubleSide }));
      front.position.z = 0.012;
      g.add(back, front);
      g.userData.live = true;
      root.add(g);
      s = { kind, g };
    }
    Object.assign(s, { mode: '', t: 0, op: null, wait: false, slot: 0, step: 0, big: 1, v: null, spin: 0 });
    s.g.visible = true;
    s.g.rotation.set(0, 0, 0);
    s.g.scale.setScalar(0.01);
    air.push(s);
    return s;
  };
  const drop = s => {
    s.g.visible = false;
    air.splice(air.indexOf(s), 1);
    pool.push(s);
  };

  /* ---------------- what the king has heard ---------------- */
  let level = 0,
    tries = 0,
    played = 0,
    lastNote = null;
  // the steps of what hangs over him: the shapes are always the fanfare's own, the heights need not be
  let heights = [];
  /** a note of hers, and what it is to him: { how, keep: how many of the row stay }. `past` it is the next one, `laag` it is the
   *  next one but at another height (it joins the row all the same, too high or too low), `beter` the last one again at another
   *  height (it takes its place), `wakker` all of it, `bijna` all the shapes in their order but not all the heights, `mis` */
  const judge = (n, step) => {
    const F = phrase();
    if (n === F[level][0]) {
      heights.push(step);
      level++;
      if (level === F.length) {
        const good = heights.every((h, i) => h === F[i][1]);
        level = 0;
        heights = [];
        return { how: good ? 'wakker' : 'bijna', keep: F.length };
      }
      return { how: step === F[level - 1][1] ? 'past' : 'laag', keep: level };
    }
    if (level && n === F[level - 1][0] && step !== heights[level - 1]) {
      heights[level - 1] = step;
      return { how: 'beter', keep: level };
    }
    // (the end of what she played may be the beginning of the fanfare again)
    const heard = [...F.slice(0, level).map(p => p[0]), n],
      steps = [...heights, step];
    let L = Math.min(level, heard.length - 1);
    while (L > 0 && !F.slice(0, L).every((p, i) => p[0] === heard[heard.length - L + i])) L--;
    level = L;
    heights = L ? steps.slice(-L) : [];
    return { how: 'mis', keep: L, i: tries++ };
  };

  /* ---------------- playing ---------------- */
  const soundOf = (n, step, len = 1.4, vol = 1) =>
    sfx.tune(`${STEP[step]}${INST[n].oct}:${len}`, INST[n].voice, 0.4, vol);
  const mouth = m => (m === horn ? [m.x + 0.68, m.y + 1.1, m.z + 0.1] : [m.x + 0.1, m.y + 0.95, m.z + 0.12]);
  const jolt = m => {
    m.kick = 1;
    m.f.hopV = 1.5;
    if (m === horn) m.blow = 0.5;
  };
  /** one note of a musician (or of an instrument that lies there). `hers`: the king hears it. Gives its shape back;
   *  `wait`: not counted until count(shape), because the finger may still turn out to be dragging */
  const play = (n, step, from, hers, wait) => {
    soundOf(n, step);
    if (n === 'trom') sfx.thud();
    const s = newShape(INST[n].kind);
    s.from = from;
    s.step = step;
    s.n = n;
    s.mode = 'op';
    s.wait = wait;
    s.hers = hers;
    if (hers && !wait) count(s);
    return s;
  };
  const count = s => {
    s.wait = false;
    if (!s.hers) return;
    played++;
    stuckT = 0;
    lastNote = [s.n, s.step];
    s.op = judge(s.n, s.step);
  };
  const playM = (m, wait = false) => {
    jolt(m);
    return play(m.inst, m.cell[1], mouth(m), true, wait);
  };
  let rung = null,
    rungT = 0;
  const playT = q => {
    q.kick = 1;
    rung = q.n;
    rungT = 9;
    // (who has nothing to play looks up)
    for (const m of band) if (m.st === 'thuis' && m !== horn && !(m.f.hop > 0)) m.f.hopV = 1.3;
    return play(q.n, 0, [q.rest[0], q.rest[1] + 0.5, q.rest[2] + 0.1], false, false);
  };

  /* ---------------- the fanfare, on request ---------------- */
  let demo = null,
    asked = 0;
  const BEAT = 0.62,
    HANG = 6.5;
  const request = () => {
    if (!o.live()) return;
    sheetKick = 1;
    sfx.rustle();
    if (demo) for (const s of air) if (s.mode === 'rij' || s.mode === 'gordijn') s.gone = true;
    demo = { t: horn.st === 'op' ? -0.55 : null, i: 0, hang: HANG };
    asked++;
    if (horn.st === 'thuis') goUp(horn, freeCell(3));
  };
  const stepDemo = dt => {
    if (!demo) return;
    if (demo.t === null) {
      if (horn.st === 'op') demo.t = -0.7;
      return;
    }
    // (somebody has him by the collar: he plays it when he is put down)
    if (horn.st !== 'op') return;
    const F = phrase();
    demo.t += dt;
    if (demo.i < F.length && demo.t >= demo.i * BEAT) {
      const [n, step] = F[demo.i];
      sfx.tune(`${STEP[step]}5:${demo.i === F.length - 1 ? 3 : 1.1}`, 'trumpet', 0.42);
      horn.blow = demo.i === F.length - 1 ? 1.1 : 0.45;
      horn.kick = 1;
      const s = newShape(INST[n].kind);
      s.mode = 'rij';
      s.from = mouth(horn);
      s.to = [o.rowX + demo.i * 0.86, o.rows[step], o.tiers[2][1] + 0.35];
      s.big = 1.15;
      s.gone = false;
      demo.i++;
    }
    if (demo.t > F.length * BEAT + demo.hang) {
      for (const s of air) if (s.mode === 'rij' || s.mode === 'gordijn') s.gone = true;
      demo = null;
    }
  };

  /* ---------------- a finger on the stage ---------------- */
  let hand = null;
  const scr = p => {
    const [ox, oz] = W0();
    return S.onScreen(p[0] + ox, p[1], p[2] + oz);
  };
  const unScr = (x, y, z) => {
    const [ox, oz] = W0(),
      p = S.fingerAt(x, y, new THREE.Vector3(o.cols[1] + ox, 1, z + oz));
    return p && [p.x - ox, p.y, p.z - oz];
  };
  const patch = new THREE.Mesh(new THREE.CircleGeometry(0.42, 24), paper('#f6e3a0'));
  patch.rotation.x = -Math.PI / 2;
  patch.scale.y = 0.6;
  patch.visible = false;
  patch.userData.live = true;
  root.add(patch);
  const finger = {
    start(x, y) {
      if (!o.live() || hand || S.playing() || S.riding()) return false;
      let best = null,
        bd = 1;
      const look = (p, rx, ry, what) => {
        const [sx, sy] = scr(p),
          d = Math.hypot((x - sx) / rx, (y - sy) / ry);
        if (d < bd) {
          bd = d;
          best = what;
        }
      };
      for (const m of band) if (m.st === 'op') look([m.x, m.y + 0.8, m.z], 44, 66, { m });
      for (const q of things) if (q.at === 'rust') look([q.rest[0], q.rest[1] + 0.35, q.rest[2]], 40, 34, { q });
      if (!best) return false;
      hand = { ...best, x, y, x0: x, y0: y, moved: false, note: null };
      if (best.m) {
        hand.note = playM(best.m, true);
        const [fx, fy] = scr([best.m.x, best.m.y, best.m.z]);
        hand.off = [fx - x, fy - y];
        hand.cell = best.m.cell;
      } else {
        hand.note = playT(best.q);
        const [fx, fy] = scr(best.q.rest);
        hand.off = [fx - x, fy - y];
      }
      return true;
    },
    move(x, y) {
      if (!hand) return;
      hand.x = x;
      hand.y = y;
      if (!hand.moved && Math.hypot(x - hand.x0, y - hand.y0) > 13) {
        hand.moved = true;
        if (hand.m) {
          // (she was picking him up, not playing him)
          if (hand.note && hand.note.wait) hand.note.mode = 'weg';
          hand.m.st = 'hand';
          sfx.whoosh();
        } else {
          hand.q.at = 'hand';
          sfx.hop();
        }
      }
    },
    end() {
      const h = hand;
      hand = null;
      patch.visible = false;
      if (!h) return;
      if (!h.moved) {
        if (h.m && h.note.wait) count(h.note);
        return;
      }
      if (h.m) putDown(h);
      else {
        const m = under(h);
        if (m) {
          h.q.at = 'rust';
          give(h.q.n, m);
        } else letGo(h.q.n);
      }
    },
    cancel() {
      const h = hand;
      hand = null;
      patch.visible = false;
      if (!h || !h.moved) {
        if (h && h.m && h.note.wait) count(h.note);
        return;
      }
      if (h.m) {
        h.m.path = [cellAt(h.m.cell)];
        h.m.st = 'lopen';
      } else letGo(h.q.n);
    }
  };
  /** who the instrument in the finger is held over */
  const under = h => {
    let best = null,
      bd = 1;
    for (const m of band) {
      if (m.st !== 'thuis' && m.st !== 'op') continue;
      const [ox, oz] = W0(),
        [sx, sy] = scr([m.f.x - ox, m.y + 0.8, m.f.z - oz]),
        d = Math.hypot((h.x - sx) / 52, (h.y - sy) / 74);
      if (d < bd) {
        bd = d;
        best = m;
      }
    }
    return best;
  };
  /** the place on the stage under a musician held by the finger (or null: off the stage) */
  const cellUnder = h => {
    const x = h.x + h.off[0],
      y = h.y + h.off[1],
      [ex, ey] = scr([o.cols[3], ...o.tiers[0]]),
      [nx] = scr([o.cols[2], ...o.tiers[0]]),
      wide = ex - nx;
    if (y > ey + 46 || x > ex + wide * 0.95) return null;
    let best = null,
      bd = 1e9;
    for (let c = 0; c < 4; c++)
      for (let t = 0; t < 3; t++) {
        const [sx, sy] = scr(cellAt([c, t])),
          d = Math.hypot((x - sx) * 0.6, y - sy);
        if (d < bd) {
          bd = d;
          best = [c, t];
        }
      }
    return best;
  };
  const putDown = h => {
    const m = h.m,
      cell = cellUnder(h);
    m.f.lean = 0;
    if (!cell) {
      // off the stage: down on the floor, the instrument back, and home
      m.x = Math.min(m.x, o.cols[3] + 1.2);
      m.st = 'weg';
      const x = m.x,
        [hx, hz] = homeOf(m);
      m.cell = null;
      m.path = [
        [x, 0, o.lane],
        [hx, 0, o.lane],
        [hx, 0, hz]
      ];
      if (m.inst && m.inst !== 'trompet') letGo(m.inst);
      sfx.hop();
      keep();
      return;
    }
    const other = inCell(...cell);
    if (other && other !== m) {
      // (they change places)
      other.cell = m.cell;
      other.path = [cellAt(m.cell)];
      other.st = 'lopen';
    }
    m.cell = cell;
    m.path = [cellAt(cell)];
    m.st = 'lopen';
    sfx.boing();
    keep();
  };
  for (const m of band) S.drag(m.f.g, finger);
  things.forEach((q, i) => {
    S.tap(q.g, () => o.live() && q.at === 'rust' && playT(q), 'instrument' + i);
    S.drag(q.g, finger);
  });
  /** a tap on one of the castle's people that the finger did not take (off the stage, or a controller): true if it was for
   *  the orchestra */
  const tapped = m => {
    if (m.st === 'op') {
      if (m.inst) playM(m);
      return true;
    }
    if (m.st !== 'thuis') return true;
    if (!o.live()) return false;
    if (m === horn) {
      request();
      return true;
    }
    if (rung && rungT > 0 && thing(rung).at === 'rust') {
      give(rung, m);
      rung = null;
      return true;
    }
    return false;
  };
  blazer.onTap = () => tapped(horn);

  /* ---------------- the royal sheet of music ---------------- */
  const sheet = new THREE.Group();
  sheet.userData.live = true;
  sheet.position.set(o.sheet[0], 0, o.sheet[1]);
  sheet.add(standCard({ w: 120, h: 184, draw: drawSheet }, 0.98));
  root.add(sheet);
  let sheetKick = 0;
  S.tap(sheet, request, 'muziekblad');

  /* ---------------- the conductor's step ---------------- */
  const pod = new THREE.Group();
  pod.position.set(o.podium[0], 0, o.podium[1]);
  pod.userData.live = true;
  root.add(pod);
  for (const [r, h, y, c] of [
    [0.5, 0.09, 0.045, '#d9c3a8'],
    [0.4, 0.09, 0.135, '#c98480']
  ]) {
    const geo = new THREE.CylinderGeometry(r, r, h, 12).toNonIndexed();
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, paper(c));
    m.position.y = y;
    m.castShadow = m.receiveShadow = true;
    pod.add(m);
  }
  const POD_H = 0.18,
    baton = standCard({ w: 84, h: 26, draw: drawBaton }, 0.17);
  baton.position.set(0, POD_H + 0.01, 0.16);
  pod.add(baton);
  let song = -1;
  const later = [];
  const conduct = {
    // (a child takes hold of her, or of the baton, and swings)
    grab: true,
    t: 0,
    idle: 0,
    side: 0,
    beats: 0,
    gap: 0.5,
    since: 9,
    at: 0,
    tilt: 0,
    step(dt, inp) {
      const q = conduct,
        [wx, wz] = S.at(o.podium);
      q.t += dt;
      q.since += dt;
      q.idle += dt;
      if (q.off) {
        // down again, in the same little arc
        const f = q.off,
          k = ease(Math.min(1, (f.t += dt) / 0.35));
        girl.x = f.from[0] + (f.to[0] - f.from[0]) * k;
        girl.z = f.from[1] + (f.to[1] - f.from[1]) * k;
        girl.lift = POD_H * (1 - k) + Math.sin(k * Math.PI) * 0.25;
        if (f.t >= 0.35) {
          q.off = null;
          S.stopPlay();
        }
        return;
      }
      if (q.t < 0.35) {
        // up onto the step, in a little arc
        const k = ease(q.t / 0.35);
        girl.x = q.from[0] + (wx - q.from[0]) * k;
        girl.z = q.from[1] + (wz - q.from[1]) * k;
        girl.lift = POD_H * k + Math.sin(k * Math.PI) * 0.25;
        return;
      }
      girl.x = wx;
      girl.z = wz;
      girl.lift = POD_H;
      girl.view = 'back';
      girl.poseName = q.since < Math.max(0.18, q.gap * 0.55) ? 'up' : 'hold';
      q.tilt += (q.side0 * 0.13 - q.tilt) * Math.min(1, dt * 12);
      girl.lean = q.tilt;
      const s = Math.sign(inp.x || 0);
      if (s && s !== q.side) {
        q.side0 = s;
        beat();
      }
      q.side = s;
      if (q.t > 0.8 && (inp.act || (inp.y > 0 && !inp.x))) return stepDown();
      if (q.idle > 7) stepDown();
    }
  };
  const stepDown = () => {
    const [wx, wz] = S.at([o.podium[0] + 0.72, o.podium[1] + 0.12]);
    conduct.off = { t: 0, from: [girl.x, girl.z], to: S.free(wx, wz, 0) ? [wx, wz] : [girl.x, girl.z] };
    girl.view = 'front';
    girl.poseName = null;
    girl.lean = 0;
    sfx.hop();
  };
  const small = (m, vol) => {
    const s = newShape(INST[m.inst].kind);
    s.from = mouth(m);
    s.step = m.cell[1];
    s.mode = 'op';
    s.hers = false;
    s.big = vol > 0.7 ? 0.8 : 0.55;
  };
  /** one swing of the baton: the next beat of the song, by whoever is up there */
  const beat = () => {
    const q = conduct,
      B = up();
    if (q.since < 2.4) q.gap = Math.max(0.14, q.since);
    q.since = 0;
    q.idle = 0;
    q.beats++;
    if (!B.length) {
      sfx.click();
      for (const w of things) w.kick = 0.6;
      return;
    }
    const T = SONGS[song],
      word = T[q.at % T.length],
      lead = B[Math.floor(q.at / 4) % B.length];
    const sing = (tok, len) => {
      if (tok === '-' || lead.st !== 'op' || !lead.inst) return;
      const I = INST[lead.inst];
      // (a step up is an octave up, a step down an octave down: a mouse of a drum, a bear of a harp)
      sfx.tune(`${tok}${I.oct + lead.cell[1] - (I.oct > 4 ? 1 : 0)}:${len}`, I.voice, 0.4, 1);
      jolt(lead);
      small(lead, 1);
    };
    word.split(',').forEach((tok, i, a) => {
      if (!i) sing(tok, 1.2);
      else later.push({ t: q.gap / a.length, go: () => sing(tok, 0.8) });
    });
    const rest = B.filter(m => m !== lead);
    if (rest.length) {
      const m = rest[q.at % rest.length],
        I = INST[m.inst];
      sfx.tune(`${q.at % 2 ? 'G' : 'C'}${I.oct + m.cell[1] - (I.oct > 4 ? 2 : 1)}:.8`, I.voice, 0.4, 0.45);
      if (m.inst === 'trom') sfx.tick();
      m.kick = 0.7;
      m.f.hopV = 0.9;
      small(m, 0.4);
    }
    o.king.beat(q.at);
    q.at++;
  };
  const mountPodium = () => {
    if (S.playing() || !o.live()) return;
    const [wx, wz] = S.at([o.podium[0] + 0.15, o.podium[1] + 0.62]);
    S.walkThen(
      wx,
      wz,
      () => {
        if (S.playing() || !o.live()) return;
        song = (song + 1) % SONGS.length;
        // (the fanfare's row off the curtain: this is another song)
        for (const s of air) if (s.mode === 'rij') s.gone = true;
        demo = null;
        Object.assign(conduct, {
          off: null,
          t: 0,
          idle: 0,
          side: 0,
          side0: 0,
          beats: 0,
          gap: 0.5,
          since: 9,
          at: 0,
          tilt: 0
        });
        conduct.from = [girl.x, girl.z];
        sfx.hop();
        S.play(conduct);
        for (const m of up()) m.f.hopV = 1.6;
      },
      0.7
    );
  };
  S.tap(pod, mountPodium, 'dirigent');

  /* ---------------- every frame ---------------- */
  const walk = (m, dt) => {
    if (!m.path.length) return true;
    const [tx, ty, tz] = m.path[0];
    if (!m.leg) m.leg = { from: [m.x, m.y, m.z], t: 0 };
    const L = m.leg,
      [fx, fy, fz] = L.from,
      d = Math.hypot(tx - fx, tz - fz),
      jump = Math.abs(ty - fy) > 0.05,
      T = jump ? Math.max(0.42, d / 3) : d / 2.1;
    L.t += dt;
    const k = T > 0 ? Math.min(1, L.t / T) : 1;
    m.x = fx + (tx - fx) * k;
    m.z = fz + (tz - fz) * k;
    m.y = fy + (ty - fy) * k + (jump ? Math.sin(k * Math.PI) * 0.34 : 0);
    if (!jump && Math.abs(tx - fx) > 0.08) m.f.face = Math.sign(tx - fx);
    m.hop += dt;
    if (!jump && m.hop > 0.34) {
      m.hop = 0;
      m.f.hopV = 1.1;
    }
    if (k >= 1) {
      m.path.shift();
      m.leg = null;
      if (jump) sfx.tick();
    }
    return !m.path.length;
  };
  const stepBand = (dt, time) => {
    const [ox, oz] = W0();
    for (const m of band) {
      m.kick = Math.max(0, m.kick - dt * 3.2);
      m.blow = Math.max(0, (m.blow || 0) - dt);
      m.shake = Math.max(0, (m.shake || 0) - dt);
      if (m.st === 'lopen' && walk(m, dt)) {
        m.st = 'op';
        m.f.face = 1;
      } else if (m.st === 'weg' && walk(m, dt)) {
        m.st = 'thuis';
        m.y = 0;
        if (m.q) {
          m.q.band = false;
          m.q.base = [m.x, m.z];
          m.f.floatY = undefined;
          m.f.face = m.q.face;
        } else m.f.face = 1;
      } else if (m.st === 'hand' && hand) {
        // held by the finger: he dangles, and the place he would land on lights up
        const c = cellUnder(hand),
          z = c ? o.tiers[c[1]][1] + 0.3 : 0.55,
          p = unScr(hand.x + hand.off[0], hand.y + hand.off[1], z);
        if (p) {
          const vx = p[0] - m.x;
          m.x += vx * Math.min(1, dt * 16);
          m.y += (Math.max(c ? o.tiers[c[1]][0] * 0.6 : 0.02, p[1]) - m.y) * Math.min(1, dt * 16);
          m.z += (z - m.z) * Math.min(1, dt * 12);
          m.swing += (-vx * 1.6 - m.swing * 9) * dt * 3;
        }
        if (c) {
          const [px, py, pz] = cellAt(c);
          patch.position.set(px, py + 0.02, pz + 0.05);
          if (hand.cell.join() !== c.join()) {
            // (a step higher, a higher squeak: he sounds as he would stand)
            if (hand.cell[1] !== c[1] && m.inst) soundOf(m.inst, c[1], 0.5, 0.4);
            hand.cell = c;
          }
        }
        patch.visible = !!c;
      }
      if (!m.q || m.q.band) {
        m.f.x = m.x + ox;
        m.f.z = m.z + oz;
        m.f.floatY = m.f.y = m.y;
        m.f.lean =
          m.st === 'hand'
            ? Math.max(-0.35, Math.min(0.35, m.swing)) + Math.sin(time * 9) * 0.05
            : Math.sin(m.kick * 9) * m.kick * 0.09 + Math.sin(m.shake * 26) * m.shake * 0.12;
      }
      if (m === horn) m.frame = m.blow > 0 ? (Math.floor(time * 7) % 2 ? 0 : 1) : 2;
      else if (m.q.band) m.q.frame = 0;
      if (m.inst && m.inst !== 'trompet') {
        const h = holderOf[m.inst],
          s = 1 + Math.sin(m.kick * 6) * m.kick * 0.1;
        // (low enough that the face looks out over it; the jester is a head shorter)
        h.position.set((INST[m.inst].x || 0.16) * m.f.face, INST[m.inst].hold - (m.n === 'nar' ? 0.08 : 0), 0.05);
        h.scale.set(s, s, 1);
        h.rotation.z = Math.sin(m.kick * 12) * m.kick * 0.14;
      }
    }
    for (const q of things) {
      q.kick = Math.max(0, q.kick - dt * 2.4);
      if (q.at === 'terug') {
        q.t += dt;
        const k = ease(clamp01(q.t / 0.55)),
          p = mix(q.from, q.rest, k);
        q.g.position.set(p[0], p[1] + Math.sin(k * Math.PI) * 0.5, p[2]);
        if (q.t >= 0.55) {
          q.at = 'rust';
          sfx.click();
        }
      } else if (q.at === 'hand' && hand) {
        const p = unScr(hand.x + hand.off[0], hand.y + hand.off[1], 0.95);
        if (p) q.g.position.set(p[0], p[1], p[2]);
        // (whoever it is held over is all ears)
        const m = under(hand);
        if (m && !(m.f.hop > 0) && !m.f.hopV) m.f.hopV = 1.4;
      } else if (q.at === 'rust') q.g.position.set(...q.rest);
      q.g.rotation.z = Math.sin(q.kick * 14) * q.kick * 0.12 + (q.at === 'hand' ? Math.sin(time * 5) * 0.05 : 0);
    }
  };
  /** the king has the last of it: what a shape of hers does when it reaches him */
  const arrive = s => {
    const op = s.op,
      nest = air.filter(q => q.mode === 'nest').sort((a, b) => a.slot - b.slot);
    const settle = i => {
      s.mode = 'nest';
      s.slot = i;
      s.t = 0;
    };
    const blow = (q, i) => {
      q.mode = 'waait';
      q.t = 0;
      q.v = [-1.5 - (i % 3) * 0.7, 1.3 + ((i * 7) % 4) * 0.35, 1.2 + (i % 2) * 0.6];
      q.spin = i % 2 ? 7 : -6;
    };
    if (op.how === 'past') {
      settle(op.keep - 1);
      o.king.fit(op.keep);
    } else if (op.how === 'laag') {
      settle(op.keep - 1);
      o.king.near();
    } else if (op.how === 'beter') {
      const old = nest.find(q => q.slot === op.keep - 1);
      if (old) blow(old, 0);
      settle(op.keep - 1);
      o.king.near();
    } else if (op.how === 'bijna') {
      // so nearly: he blinks, and is gone again. What she played goes to hang over the stage, and the trumpeter blows his own
      // over it, in the same places: what is alike lies in his shape, what is not hangs above or under it
      settle(op.keep - 1);
      o.king.almost();
      later.push({
        t: 1.5,
        go: () => {
          request();
          if (demo) demo.hang = 15;
          for (const q of air)
            if (q.mode === 'nest') {
              q.mode = 'gordijn';
              q.t = -0.12 * q.slot;
              q.p0 = q.g.position.toArray();
              q.gone = false;
              q.off = 0;
              q.to = [o.rowX + q.slot * 0.86, o.rows[q.step], o.tiers[2][1] + 0.42];
            }
        }
      });
    } else if (op.how === 'wakker') {
      settle(op.keep - 1);
      o.win();
    } else {
      const eaten = o.king.snore(op.i) === 'hap',
        stay = Math.max(0, op.keep - 1),
        off = nest.slice(0, nest.length - stay);
      off.forEach(blow);
      nest.slice(nest.length - stay).forEach((q, i) => (q.slot = i));
      if (op.keep > 0) settle(op.keep - 1);
      else if (eaten) {
        s.mode = 'hap';
        s.t = 0;
      } else blow(s, off.length);
    }
  };
  const stepAir = (dt, time) => {
    for (const s of [...air]) {
      s.t += dt;
      const g = s.g;
      let size = s.big;
      if (s.mode === 'op') {
        // up out of the instrument to the height of its step
        const k = clamp01(s.t / 0.4),
          top = [s.from[0] + 0.15, o.rows[s.step], s.from[2] + 0.1],
          p = mix(s.from, top, ease(k));
        g.position.set(...p);
        size *= 0.25 + 0.75 * k;
        if (k >= 1 && !s.wait) {
          s.t = 0;
          s.p0 = p;
          if (s.hers && !o.open() && s.op) s.mode = 'koning';
          else {
            s.mode = 'los';
            if (s.op && s.op.how === 'wakker') o.again();
          }
        }
      } else if (s.mode === 'koning') {
        const k = clamp01(s.t / 0.85),
          op = s.op,
          to = op.how !== 'mis' ? o.king.row(op.keep - 1, s.step) : o.king.nose(),
          p = mix(s.p0, to, ease(k));
        g.position.set(p[0], p[1] + Math.sin(k * Math.PI) * 0.18, p[2]);
        g.rotation.z = Math.sin(k * Math.PI * 2) * 0.2;
        if (k >= 1) arrive(s);
      } else if (s.mode === 'los' && !s.hers && !o.open()) {
        // (from an instrument that only lies there: off towards the king it goes, but it is so faint a note that halfway it
        //  sinks to the floor)
        const k = clamp01(s.t / 1.5),
          to = o.king.nose(),
          u = 0.62 * (1 - (1 - k) * (1 - k));
        g.position.set(
          s.p0[0] + (to[0] - s.p0[0]) * u,
          s.p0[1] + 0.3 * Math.sin(Math.min(1, k * 1.6) * Math.PI) - Math.max(0, s.p0[1] - 0.15) * k * k * k,
          s.p0[2] + (to[2] - s.p0[2]) * u + 0.1
        );
        g.rotation.z = k * k * 1.5;
        size *= 1 - 0.45 * k;
        if (k >= 1) drop(s);
      } else if (s.mode === 'los') {
        // (nobody to float to: it rises a little, and is gone)
        const k = clamp01(s.t / 0.9);
        g.position.set(s.p0[0] + 0.25 * k, s.p0[1] + 0.35 * k, s.p0[2]);
        size *= 1 - k * k;
        if (k >= 1) drop(s);
      } else if (s.mode === 'rij') {
        const k = clamp01(s.t / 0.45),
          p = mix(s.from, s.to, ease(k));
        if (s.gone) s.off = (s.off || 0) + dt;
        else s.off = 0;
        const f = clamp01(s.off / 0.8);
        g.position.set(p[0], p[1] + Math.sin(time * 1.7 + s.to[0]) * 0.03 + f * 0.5, p[2]);
        g.rotation.z = Math.sin(time * 1.3 + s.to[0] * 2) * 0.08;
        size *= (0.3 + 0.7 * k) * (1 - f * f);
        if (f >= 1) drop(s);
      } else if (s.mode === 'gordijn') {
        const k = clamp01(s.t / 1.1),
          p = mix(s.p0, s.to, ease(k));
        if (s.gone) s.off += dt;
        const f = clamp01(s.off / 0.8);
        g.position.set(p[0], p[1] + Math.sin(k * Math.PI) * 0.35 + f * 0.5, p[2]);
        g.rotation.z = Math.sin(k * Math.PI) * 0.4;
        size *= (1 - 0.3 * k) * (1 - f * f);
        if (f >= 1) drop(s);
      } else if (s.mode === 'nest') {
        const to = o.king.row(s.slot, s.step),
          k = Math.min(1, dt * 7);
        g.position.set(
          g.position.x + (to[0] - g.position.x) * k,
          g.position.y + (to[1] + Math.sin(time * 1.6 + s.slot) * 0.025 - g.position.y) * k,
          g.position.z + (to[2] - g.position.z) * k
        );
        g.rotation.z = Math.sin(time * 1.1 + s.slot * 1.7) * 0.07;
      } else if (s.mode === 'waait') {
        s.v[1] -= 1.6 * dt;
        g.position.x += s.v[0] * dt;
        g.position.y += s.v[1] * dt;
        g.position.z += s.v[2] * dt;
        g.rotation.z += s.spin * dt;
        const k = clamp01((s.t - 0.7) / 0.6);
        size *= 1 - k;
        if (k >= 1) drop(s);
      } else if (s.mode === 'hap') {
        const k = clamp01(s.t / 0.3);
        size *= 1 - k;
        g.position.y -= dt * 0.4;
        if (k >= 1) drop(s);
      } else {
        // 'weg': she was picking him up after all
        size *= 1 - clamp01(s.t / 0.2);
        s.gone2 = (s.gone2 || 0) + dt;
        if (s.gone2 > 0.2) {
          s.gone2 = 0;
          drop(s);
        }
      }
      g.scale.setScalar(Math.max(0.001, size));
    }
  };
  let stuckT = 0,
    creak = -1,
    restless = 0,
    shown = null;
  const off = () => {
    // (the feast, or a new dream: everybody at home, everything in its place; only while nobody sees it)
    for (const m of band) {
      if (m.inst && m.inst !== 'trompet') {
        const n = m.inst;
        m.inst = null;
        holderOf[n].visible = false;
        const q = thing(n);
        q.at = 'rust';
        q.g.visible = true;
      }
      m.cell = null;
      m.path = [];
      m.leg = null;
      m.st = 'thuis';
      m.y = 0;
      if (m.q && m.q.band) {
        m.q.band = false;
        m.q.base = null;
        m.f.floatY = undefined;
      }
    }
    [horn.x, horn.z] = o.wait;
    horn.y = 0;
    for (const s of [...air]) drop(s);
    demo = null;
    level = 0;
    heights = [];
    hand = null;
    patch.visible = false;
  };
  /** where everybody stood when she left off, from the save */
  const restore = () => {
    const g = S.gear.orkest;
    if (!g) return;
    for (const m of band) {
      const v = g[m.n];
      if (!v || !Array.isArray(v) || !o.cols[v[1]] || !o.tiers[v[2]] || inCell(v[1], v[2])) continue;
      if (m !== horn) {
        if (!RESTS.includes(v[0]) || thing(v[0]).at !== 'rust') continue;
        holdIt(m, v[0]);
        m.q.band = true;
        m.q.how = null;
      }
      m.cell = [v[1], v[2]];
      [m.x, m.y, m.z] = cellAt(m.cell);
      m.st = 'op';
      m.f.face = 1;
    }
  };
  const me = {
    finger,
    conduct,
    off,
    tapped: q => tapped(band.find(m => m.q === q)),
    /** the row over his head goes up in the air: he has woken */
    cheer() {
      for (const s of air)
        if (s.mode === 'nest') {
          s.mode = 'waait';
          s.t = -0.2 * s.slot;
          s.v = [(s.slot - 2) * 0.7, 2.6, 0.8];
          s.spin = s.slot % 2 ? 5 : -5;
        }
      for (const m of up()) m.f.hopV = 2.2;
    },
    step(dt, time) {
      const live = o.day();
      if (shown === null || live !== shown) {
        // (day and night change only while she is not here to see it)
        if (shown !== null && !live) {
          off();
          delete S.gear.orkest;
        } else if (live) restore();
        shown = live;
      }
      blazer.g.visible = o.day();
      sheet.visible = true;
      rungT = Math.max(0, rungT - dt);
      for (const q of [...later])
        if ((q.t -= dt) <= 0) {
          later.splice(later.indexOf(q), 1);
          q.go();
        }
      stepDemo(dt);
      stepBand(dt, time);
      stepAir(dt, time);
      sheetKick = Math.max(0, sheetKick - dt * 1.6);
      sheet.rotation.z = Math.sin(sheetKick * 14) * sheetKick * 0.1;
      // the baton: on the step, or in her hand
      if (S.playing() === conduct) {
        const h = S.hand(),
          [ox, oz] = W0();
        baton.position.set(
          h.x - ox - pod.position.x + 0.1 * (conduct.side0 || 1),
          h.y - 0.02,
          h.z - oz - pod.position.z - 0.04
        );
        baton.rotation.z = 1.15 - (conduct.side0 || 0) * 0.55;
      } else {
        baton.position.set(0, POD_H + 0.01, 0.16);
        baton.rotation.z = 0;
      }
      if (!o.live() || !o.near()) return;
      // stuck a long while: no more than this. Before there is a band something on the stage's edge shivers by itself; with
      // everybody up there and the king still asleep, the steps under them creak
      stuckT += dt;
      restless += dt;
      if (!o.open() && restless > 30) {
        restless = 0;
        const idle = things.filter(q => q.at === 'rust');
        if (idle.length === 3 && stuckT > 25) {
          const q = idle[Math.floor(time) % 3];
          q.kick = 0.8;
          sfx.tune(`${STEP[0]}${INST[q.n].oct}:.5`, INST[q.n].voice, 0.3, 0.25);
        } else if (up().length === 4 && stuckT > 75) {
          creak = 0;
          sfx.squeak();
        }
      }
      if (creak >= 0) {
        creak += dt;
        for (const m of up()) m.f.lean = Math.sin(creak * 12) * 0.05 * Math.max(0, 1 - creak);
        if (creak > 1) creak = -1;
      }
    },
    /** (for tests) */
    screenOf(what) {
      const m = band.find(b => b.n === what),
        q = thing(what),
        [ox, oz] = W0();
      if (m) return scr([m.f.x - ox, m.y + 0.8, m.f.z - oz]);
      if (q) return scr([q.rest[0], q.rest[1] + 0.35, q.rest[2]]);
      if (what === 'blad') return scr([o.sheet[0], 0.65, o.sheet[1]]);
      if (what === 'opstap') return scr([o.podium[0], 0.12, o.podium[1] + 0.2]);
      return null;
    },
    cellScreen(c, t) {
      const [x, y, z] = cellAt([c, t]);
      return scr([x, y + 0.8, z]);
    },
    state: () => ({
      band: Object.fromEntries(band.map(m => [m.n, { st: m.st, inst: m.inst, cell: m.cell }])),
      rest: things.filter(q => q.at === 'rust').map(q => q.n),
      phrase: phrase(),
      level,
      row: air.filter(s => s.mode === 'nest').length,
      air: air.map(s => s.mode),
      demo: demo ? demo.i : -1,
      hanging: air.filter(s => s.mode === 'rij').length,
      asked,
      played,
      lastNote,
      conducting: S.playing() === conduct,
      beats: conduct.beats,
      gap: +conduct.gap.toFixed(2)
    })
  };
  return me;
}
