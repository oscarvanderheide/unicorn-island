// The meadow's farm (Oscar, 2026-12-19: "some sort of farm like area with a large field of i dunno corn or hay or whatever
// like high stuff that we can walk through. camera angle/position important here. we might go for up close first and
// zoomed out later"). docs/islands/wei-farm-plan.md. What is in here is Claude's (the corn as maize, the bale against the
// gate, the lamb lost in the corn), for Oscar to change:
//   CORN                          a stalk of corn taller than she is, for cardfield.js: it bends aside as anyone walks
//                                 through and bows down out of the camera's way in front of her (cardField's sway, part)
//   fieldGate(S, at, half, y)     the field gate in the hedge between the ewe's patch and the farm: two leaves of card
//                                 that swing open into the farm
//   lostLamb(S, lamb, o)          the lamb is lost somewhere in the corn (one of a few spots, another each game). It bleats
//                                 now and then; near it the stalks shiver. A tap on it, and it is her friend and follows
//   ewePath(S, o)                 (Oscar 2026-12-20: "we have to find the baby [lamb] in the field and bring her to mama to
//                                 make the fence go open") the lamb's mother stands at the shut gate in the hedge, calling.
//                                 Bring her the lamb: it leaps to her, hearts; she butts the gate open and the two trot up
//                                 into their pasture on the farm
import { piece, piece as cutPiece, line, E, C, S as shape } from './cut.js';
import { THREE, card, paper, whiteEdge } from './kit.js';
import { bubbleOver } from './bubble.js';
import { ANIMALS2 } from './animals2.js';

const lerp = (a, b, t) => a + (b - a) * t;

/** a stalk of corn: a tall green stem, long leaves arching off it by turns, a cob or two in their husks, a tassel on top */
/** the same corn when it is ripe and dry: straw coloured, for popcorn */
const DRY = { '#557a3a': '#b98f45', '#5f8240': '#c29a4e', '#587c3b': '#b58a40', '#7a9e4a': '#dcb765', '#86a650': '#e3c274', '#7fa24c': '#d9b25c', '#6f9444': '#c9a254', '#b9cf7c': '#efdca0', '#e9c552': '#f2b21f', '#d4a93c': '#d9921a' };
export const CORN = {
  w: 140,
  h: 330,
  size: 1.75,
  n: 3,
  pick: false,
  border: 1.5,
  draw(g, v, dry = false) {
    const piece = dry ? (q, col, ...r) => cutPiece(q, DRY[col] || col, ...r) : cutPiece;
    const lean = (v - 1) * 7,
      x0 = 70,
      y0 = 326,
      x1 = 70 + lean,
      y1 = 40,
      at = t => [lerp(x0, x1, t), lerp(y0, y1, t)],
      DARK = ['#557a3a', '#5f8240', '#587c3b'][v],
      LEAF = ['#7a9e4a', '#86a650', '#7fa24c'][v];
    // the leaves behind the stem first, then the stem, then the leaves in front
    const leaves = [
      [0.16, -1, 0.9],
      [0.3, 1, 1],
      [0.44, -1, 0.95],
      [0.58, 1, 0.85],
      [0.7, -1, 0.75],
      [0.8, 1, 0.6]
    ].map(([t, s, l], i) => ({ t: t + ((v * 3 + i) % 3) * 0.015, s, l }));
    const leaf = ({ t, s, l }, col) => {
      const [x, y] = at(t),
        L = 62 * l,
        tip = [x + s * L, y - 18 + L * 0.55],
        mid = [x + s * L * 0.55, y - 30 * l];
      piece(
        g,
        col,
        shape([
          [x, y + 4],
          [mid[0], mid[1] + 6],
          tip,
          [mid[0] + s * 4, mid[1] - 6],
          [x, y - 10]
        ]),
        0.4
      );
    };
    leaves.filter((q, i) => i % 2).forEach(q => leaf(q, DARK));
    piece(g, '#6f9444', C(x0, y0, x1, y1 + 10, 4.2, 2.6), 0.5);
    leaves.filter((q, i) => !(i % 2)).forEach(q => leaf(q, LEAF));
    // the cob(s): yellow kernels peeping out of a pale green husk
    for (const [t, s] of v === 1 ? [[0.5, 1]] : [
      [0.46, -1],
      [0.6, 1]
    ]) {
      const [x, y] = at(t),
        cx = x + s * 9,
        cy = y - 14;
      piece(g, '#e9c552', E(cx + s * 2, cy - 4, 7, 19, s * 0.25), 0.5);
      for (let k = 0; k < 4; k++) line(g, '#d4a93c', 1.4, [[cx - 3 + s * 2, cy - 18 + k * 9], [cx + 6 + s * 2, cy - 17 + k * 9]]);
      piece(g, '#b9cf7c', shape([[x, y + 8], [cx - s * 6, cy + 10], [cx - s * 3, cy - 8], [cx + s * 1, cy + 6]]), 0.4);
      piece(g, '#b9cf7c', shape([[x, y + 8], [cx + s * 10, cy + 12], [cx + s * 9, cy - 6]]), 0.4);
      line(g, '#a8683a', 1.6, [[cx + s * 3, cy - 22], [cx + s * 6, cy - 30]]);
    }
    // the tassel
    for (let k = -2; k <= 2; k++)
      piece(g, k % 2 ? '#c9a24e' : '#b38f45', C(x1, y1 + 12, x1 + k * 8 + lean * 0.3, y1 - 26 + Math.abs(k) * 7, 1.8, 1.2), 0.3);
  }
};
export const RIPECORN = { ...CORN, draw: (g, v) => CORN.draw(g, v, true) };

/** what the ewe thinks of: her lamb, peeping out between stalks of corn (so that the corn is where to look) */
const LAMB_IN_CORN = {
  w: 300,
  h: 250,
  // (small enough that the stalks' feet stay inside the cloud)
  fill: 0.76,
  draw(g) {
    const stalk = (x, v, k) => {
      g.save();
      g.translate(x - 70 * k, 250 - 330 * k);
      g.scale(k, k);
      CORN.draw(g, v);
      g.restore();
    };
    stalk(75, 0, 0.72);
    stalk(150, 1, 0.76);
    stalk(228, 2, 0.72);
    g.save();
    g.translate(42, 42);
    g.scale(1.38, 1.38);
    ANIMALS2.lam.draw(g, 0);
    g.restore();
    stalk(42, 2, 0.6);
    stalk(264, 0, 0.6);
  }
};

/**
 * The field gate in the hedge between the ewe's patch and the farm (set-wei.js): two leaves of card, each hinged on a post,
 * meeting in the middle of the gap [gx, gz] (the set's measure; the hedge runs north-south there), `half` the gap's half
 * width, on the ground at `y`. They swing east, into the farm. Gives back set(k): 0 shut, 1 open
 */
export function fieldGate(S, [gx, gz], half, y) {
  const WOOD = paper('#b98d5e'),
    root = S.root;
  // the gateposts, taller than the leaves, a little into the hedge
  for (const s of [-1, 1]) {
    const m = card(
      [
        [-0.06, -0.1],
        [0.06, -0.1],
        [0.06, 0.82],
        [0, 0.9],
        [-0.06, 0.82]
      ],
      0.06,
      WOOD,
      whiteEdge
    );
    m.position.set(gx, y, gz + s * (half + 0.03));
    m.rotation.y = Math.PI / 2;
    root.add(m);
  }
  const leaves = [-1, 1].map(s => {
    const pivot = new THREE.Group();
    pivot.position.set(gx, y, gz + s * half);
    root.add(pivot);
    const L = half - 0.04,
      pts = [];
    for (const [y0, y1] of [
      [0.12, 0.2],
      [0.3, 0.38],
      [0.48, 0.56]
    ])
      pts.push([
        [0, y0],
        [L, y0],
        [L, y1],
        [0, y1]
      ]);
    pts.push([
      [L - 0.08, 0.08],
      [L, 0.08],
      [L, 0.6],
      [L - 0.08, 0.6]
    ]);
    pts.push([
      [0.02, 0.1],
      [0.09, 0.1],
      [L - 0.06, 0.52],
      [L - 0.13, 0.54]
    ]); // (the brace across)
    for (const p of pts) {
      const m = card(p, 0.025, WOOD, whiteEdge);
      m.rotation.y = s > 0 ? Math.PI / 2 : -Math.PI / 2;
      pivot.add(m);
    }
    S.glue?.(pivot);
    pivot.userData.live = true;
    return { pivot, s };
  });
  let k = 0;
  const set = v => {
    k = v;
    for (const { pivot, s } of leaves) pivot.rotation.y = -s * k * 1.48;
  };
  set(0);
  return { set, open: () => k, step() {}, state: () => ({ open: k >= 1 }) };
}

/**
 * The lamb lost in the corn. c: the lamb (critters2.js lamb, befriended with byTap). o.spots: where she may be (set),
 * o.found(): already found (saved); o.onFound(). o.lost(): is she lost just now (the first visit with the egg)
 * Each game she is at another spot. She bleats now and then from where she is (louder near), and while she is near, the
 * corn round the lamb shivers; after a while without finding her she bleats more often.
 */
export function lostLamb(S, c, field, o) {
  const { girl, sfx } = S,
    f = c.f,
    [ox, oz] = S.at([0, 0]);
  const pick = Math.floor((S.gear.lambSpot ?? Math.floor(Math.random() * 1000)) % o.spots.length);
  S.gear.lambSpot = pick;
  const [lx, lz] = o.spots[pick];
  let lost = false,
    settled = false,
    t = 3,
    since = 0;
  const home = [f.x, f.z];
  // (settled when she arrives on the island, as the gate is)
  const settle = () => {
    const now = o.lost() && !o.found();
    if (now === lost) return;
    lost = now;
    [f.x, f.z] = lost ? [lx + ox, lz + oz] : home;
  };
  const was = f.onTap;
  f.onTap = () => {
    if (lost) {
      lost = false;
      o.onFound?.();
    }
    was();
  };
  return {
    lost: () => lost,
    at: () => [lx, lz],
    step({ dt }) {
      if (!settled) {
        settle();
        if (S.where() === o.set) settled = true;
      }
      if (!lost) return;
      since += dt;
      t -= dt;
      const d = Math.hypot(girl.x - f.x, girl.z - f.z);
      if (t <= 0 && !S.playing()) {
        // a bleat, and the stalks round her shiver
        t = (since > 60 ? 4 : 7) + Math.random() * 3;
        // (her mother only while she is lost: o.mother)
        if (d < 14) sfx.bleat();
        field.shake?.(lx, lz, 0.9);
        // and her mother at the gate calls back: a hop, looking at the corn
        const m = o.mother?.f;
        if (m && !(m.hop > 0)) {
          m.hopV = 1.8;
          m.face = 1;
          if (d >= 14) sfx.bleat();
        }
      }
      // close by: she peeps out, a little hop
      if (d < 1.6 && !(f.hop > 0) && Math.random() < dt * 0.8) f.hopV = 2.4;
    }
  };
}

/**
 * The ewe in the gap. o: { set, ewe, lamb (sheep() and the befriended lamb()), gap: [x, z], home: [x, z] (the set's
 * measure), gate (fieldGate()), gateAt: its middle, wall (the gap's S.wall), waiting() (she stands in the gap: the first
 * time, until they are home), found() (the lamb is no longer lost), onHome() }. While she waits she thinks of her lamb
 * among the corn, but only when she is tapped (Oscar, 2026-12-23: "should only show thinking bubble when clicking on her"). Bring the lamb, and a film plays (Oscar, 2026-12-22: "there
 * should be a cutscene where they bump open the gate"): they nuzzle, run at the gate together, bump it, back up, bump it
 * open, and trot through onto the farm. Once home the lamb stays by its mother: it no longer follows her.
 */
export function ewePath(S, o) {
  const { girl, sfx } = S,
    ewe = o.ewe,
    lamb = o.lamb,
    [ox, oz] = S.at([0, 0]);
  const w = ([x, z]) => [x + ox, z + oz];
  const GAP = w(o.gap),
    HOME = w(o.home),
    [GX, GZ] = w(o.gateAt),
    // (down the path: out of the gap eastwards first, then over the grass to where they graze)
    ROUTE = o.route.map(w),
    // where she stands to watch, clear of the two sheep and the camera's way to the gate
    WATCH = [GX - 2.65, GZ - 0.85];
  const steps = { ewe: ewe.step, lamb: lamb.step },
    act = ewe.f.act,
    wool = ewe.f.onTap,
    think = bubbleOver(S, 'ooi-denkt', LAMB_IN_CORN, 0, 1.25);
  let phase = 'none',
    settled = false,
    t = 0,
    call = 2,
    leg = 0,
    film = null,
    way = [];
  // (her thought floats to the left; to the right when the girl stands behind that spot, so as not to hang over her)
  const ponder = () =>
    think.show(6, ewe.f, ewe.f.H * 0.66, girl.x < ewe.f.x && girl.z < ewe.f.z - 0.6 ? 1 : -1);
  const shut = on => {
    if (!o.wall) return;
    if (!o.wall.size) o.wall.size = [o.wall[2], o.wall[3]];
    [o.wall[2], o.wall[3]] = on ? o.wall.size : [0, 0];
  };
  /** one step of `f` towards (x, z) at `speed`: true once there */
  const toward = (f, x, z, speed, dt, hop) => {
    const dx = x - f.x,
      dz = z - f.z,
      d = Math.hypot(dx, dz);
    if (d < 0.08) {
      f.walking = false;
      return true;
    }
    const s = Math.min(d, speed * dt);
    if (!S.move(f, (dx / d) * s, (dz / d) * s)) {
      f.x += (dx / d) * s;
      f.z += (dz / d) * s;
    }
    f.walking = true;
    if (Math.abs(dx) > 0.05) f.face = Math.sign(dx);
    if (hop && !(f.hop > 0)) f.hopV = hop;
    return false;
  };
  /** the film's camera: looking at (x, z), turned so that the gate is seen from the side of the corn */
  const frame = (x, z, span, rise, yaw, ly = 0.6) => {
    film.shot = {
      ax: x,
      az: z,
      fx: 0,
      fz: 0,
      fy: 1,
      lag: 1,
      span,
      tall: span * 0.75,
      rise,
      riseTall: rise + 0.1,
      ly,
      yaw,
      dof: 0.8,
      range: 2.4,
      min: 3
    };
    film.look = [x, z];
  };
  // the lamb at home: it keeps by its mother, now and then a little leap
  const atHome = e => {
    const f = lamb.f,
      m = ewe.f,
      tx = m.x - m.face * 0.75,
      tz = m.z + 0.3;
    if (Math.hypot(tx - f.x, tz - f.z) > 0.5) toward(f, tx, tz, 2.2, Math.min(e.dt, 0.05), 1.6);
    else {
      f.walking = false;
      f.face = m.x < f.x ? -1 : 1;
      if (!(f.hop > 0) && Math.random() < e.dt * 0.12) f.hopV = 2.4;
    }
  };
  const settle = () => {
    if (o.waiting()) {
      phase = 'wait';
      [ewe.f.x, ewe.f.z] = GAP;
      ewe.f.face = -1;
      shut(true);
      o.gate.set(0);
      lamb.step = steps.lamb;
    } else {
      phase = 'home';
      [ewe.f.x, ewe.f.z] = HOME;
      [lamb.f.x, lamb.f.z] = [HOME[0] - 0.75, HOME[1] + 0.3];
      shut(false);
      o.gate.set(1);
      lamb.step = atHome;
    }
  };
  const meet = () => {
    phase = 'meet';
    t = 0;
    think.hide();
    lamb.step = () => {};
    lamb.f.hopV = 3.4;
    sfx.peep();
    film = { cinema: true, name: 'ooi', rate: 1.0, step() {} };
    way = S.wayFor(girl, ...WATCH);
    if (!way.length) way = [WATCH];
    frame((ewe.f.x + GX) / 2 - 0.4, GZ + 0.3, 6.4, 0.3, -0.55);
    S.play(film);
  };
  const end = () => {
    if (!film) return;
    film = null;
    girl.walking = false;
    S.stopPlay();
  };
  ewe.f.onTap = () => {
    if (phase === 'home') return wool();
    if (phase !== 'wait' || S.playing()) return;
    ewe.f.hopV = 2.2;
    sfx.bleat();
    // with the lamb at her heels: up to its mother she goes, and the film begins
    if (o.found()) return S.walkThen(GAP[0] - 1.4, GAP[1] + 0.3, () => {}, 0.8);
    ponder();
  };
  ewe.step = e => {
    const dt = Math.min(e.dt, 0.05);
    if (!settled) {
      settle();
      if (S.where() === o.set) settled = true;
    }
    think.step(dt);
    // she watches: walking to her place beside the gate, then looking on
    if (film) {
      if (way.length > 1 && Math.hypot(way[0][0] - girl.x, way[0][1] - girl.z) < 0.15) way.shift();
      const [tx, tz] = way[0],
        dx = tx - girl.x,
        dz = tz - girl.z,
        d = Math.hypot(dx, dz);
      girl.walking = d > 0.12;
      if (girl.walking) {
        const s = Math.min(d, 2.4 * dt);
        girl.x += (dx / d) * s;
        girl.z += (dz / d) * s;
      }
      girl.view = 'side';
      girl.face = girl.walking ? Math.sign(dx) || 1 : 1;
    }
    if (phase === 'wait') {
      // calling for her lamb over the corn, looking west
      ewe.f.face = -1;
      call -= dt;
      if (call <= 0 && !S.playing()) {
        call = 6 + Math.random() * 3;
        ewe.f.hopV = 1.6;
        if (Math.hypot(girl.x - ewe.f.x, girl.z - ewe.f.z) < 30) sfx.bleat();
      }
      const dl = Math.hypot(lamb.f.x - ewe.f.x, lamb.f.z - ewe.f.z),
        dg = Math.hypot(girl.x - ewe.f.x, girl.z - ewe.f.z);
      // (the lamb trails a step behind her: near enough once she comes up to the ewe with it)
      if (o.found() && !S.playing() && (dl < 3.8 || (dg < 3 && dl < 5.5))) meet();
      return;
    }
    if (phase === 'meet') {
      t += dt;
      // the lamb bounds to her side; she turns to it, they nuzzle, hearts
      const f = lamb.f,
        tx = ewe.f.x - 0.7,
        tz = ewe.f.z + 0.3;
      if (t < 1.4) toward(f, tx, tz, 2.6, dt, 3.0);
      else {
        f.walking = false;
        f.face = 1;
      }
      ewe.f.face = f.x < ewe.f.x ? -1 : 1;
      if (t > 1.5 && t - dt <= 1.5) {
        ewe.f.hopV = 2.4;
        sfx.bleat();
        S.confetti(ewe.f.x - 0.35, (ewe.f.y || 0) + 0.8, ewe.f.z, ['#f4a6c4', '#f8dde4', '#e98f8f'], 16, undefined, 2.3);
      }
      if (t > 2.6 && t - dt <= 2.6) {
        f.hopV = 2.8;
        sfx.peep();
      }
      if (t > 3.6) {
        ewe.f.act = tick => ewe.f.setFrame(ewe.f.walking ? 1 + (Math.floor(tick / 3) % 2) : 0);
        t = 0;
        phase = 'butt';
        frame(GX - 0.85, GZ + 0.45, 6.6, 0.32, -0.7);
      }
      return;
    }
    if (phase === 'butt') {
      // the two of them side by side at the gate: a first bump that only shakes it, back a few steps, and at it again
      t += dt;
      const m = ewe.f,
        f = lamb.f,
        UP = GX - 0.55,
        BACK = GX - 1.7,
        both = (x, speed, hop) => {
          toward(m, x, GZ - 0.2, speed, dt, hop);
          toward(f, x - 0.1, GZ + 0.45, speed * 1.05, dt, hop);
          m.face = f.face = 1;
        },
        bump = hard => {
          m.hopV = f.hopV = hard ? 3 : 2;
          sfx.thud();
          sfx.bleat();
          S.confetti(GX - 0.1, (m.y || 0) + 0.55, GZ + 0.1, ['#e9d3ad', '#d8b98a', '#f6efe2'], hard ? 24 : 10, undefined, hard ? 2.2 : 1.4);
        },
        at = s => t >= s && t - dt < s;
      if (t < 1.5) both(UP, 1.3);
      else if (t < 2.4) both(UP, 0.6);
      else if (t < 3.5) both(BACK, 1.2);
      else if (t < 4.0) m.walking = f.walking = false;
      else both(UP + 0.15, 3.2, 1.6);
      if (at(1.6)) bump(false);
      // (shaken: it gives a little and falls back)
      if (t >= 1.6 && t < 2.4) o.gate.set(0.13 * Math.abs(Math.sin((t - 1.6) * 11)) * (2.4 - t));
      else if (t >= 2.4 && t < 4.5) o.gate.set(0);
      if (at(3.7)) {
        m.hopV = 1.8;
        f.hopV = 2.4;
        sfx.peep();
      }
      if (at(4.5)) {
        bump(true);
        sfx.door(true);
      }
      if (t >= 4.5) o.gate.set(Math.min(1, (t - 4.5) / 0.6));
      // the camera rises and looks through: the farm, for the first time
      if (at(5.4)) frame(GX + 3.2, GZ - 0.6, 11, 0.4, -0.5, 0.8);
      if (t > 6.6) {
        o.gate.set(1);
        phase = 'go';
        leg = 0;
        t = 0;
        shut(false);
      }
      return;
    }
    if (phase === 'go') {
      // off down the path together, the lamb skipping behind her; the film ends once they are well through the gate
      t += dt;
      if (t > 2.8) end();
      const [x, z] = ROUTE[leg];
      if (toward(ewe.f, x, z, 1.5, dt)) {
        leg++;
        if (leg >= ROUTE.length) {
          end();
          phase = 'home';
          ewe.f.walking = false;
          ewe.f.act = act;
          lamb.step = atHome;
          sfx.bleat();
          o.onHome?.();
          return;
        }
      }
      const f = lamb.f;
      toward(f, ewe.f.x - ewe.f.face * 0.8, ewe.f.z + 0.3, 1.9, dt, 2.2);
      return;
    }
    steps.ewe(e);
  };
  return {
    /** (tests: the clock crawls in a cloud container) the lamb comes up beside her at once */
    bring() {
      S.watch?.('excuse', 1);
      [lamb.f.x, lamb.f.z] = [girl.x - 0.9, girl.z + 0.3];
    },
    state: () => ({
      phase,
      think: think.on(),
      film: !!film,
      gate: +o.gate.open().toFixed(2),
      ewe: [+(ewe.f.x - ox).toFixed(2), +(ewe.f.z - oz).toFixed(2)],
      lamb: [+(lamb.f.x - ox).toFixed(2), +(lamb.f.z - oz).toFixed(2)],
      shut: !!(o.wall && o.wall[2])
    })
  };
}
