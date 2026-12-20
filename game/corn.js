// The meadow's farm (Oscar, 2026-12-19: "some sort of farm like area with a large field of i dunno corn or hay or whatever
// like high stuff that we can walk through. camera angle/position important here. we might go for up close first and
// zoomed out later"). docs/islands/wei-farm-plan.md. What is in here is Claude's (the corn as maize, the bale against the
// gate, the lamb lost in the corn), for Oscar to change:
//   CORN                          a stalk of corn taller than she is, for cardfield.js: it bends aside as anyone walks
//                                 through and bows down out of the camera's way in front of her (cardField's sway, part)
//   farmGate(S, o)                the field gate in the farmyard's fence, a round bale of hay against it. She pushes the
//                                 bale (walks into it) and it rolls off across the yard; the gate swings open into the
//                                 corn. The bale stays a toy: push it and it rolls
//   lostLamb(S, lamb, o)          the lamb is lost somewhere in the corn (one of a few spots, another each game). It bleats
//                                 now and then; near it the stalks shiver. A tap on it, and it is her friend and follows
//   ewePath(S, o)                 (Oscar 2026-12-20, from Claude's list: "should the lamb finding have some story purpose?")
//                                 the lamb's mother stands in the one gap of the fence across the island's waist, on the
//                                 sheep path down to the valley, calling. She will not budge. Bring her the lamb: it leaps
//                                 to her, hearts, and the two trot off down the path into the valley, which is open now
import { piece, line, E, C, S as shape } from './cut.js';
import { THREE, card, paper, whiteEdge } from './kit.js';
import { movers } from './walkfx.js';

const lerp = (a, b, t) => a + (b - a) * t;

/** a stalk of corn: a tall green stem, long leaves arching off it by turns, a cob or two in their husks, a tassel on top */
export const CORN = {
  w: 140,
  h: 330,
  size: 1.75,
  n: 3,
  pick: false,
  border: 1.5,
  draw(g, v) {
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

/**
 * The gate in the farmyard's fence and the round bale lying against it.
 *   o.gate  [x, z] the gate's middle (set); o.along: 'z' (the fence runs north-south here); o.half: half the gap
 *   o.bale  the bale's drawing (set-wei.js BALE); o.open(): already open (saved, or not the first visit)
 *   o.free(x, z): may the bale roll there (the set's measure)
 *   o.wall: the solid across the gap while it is shut (S.wall's array: made nothing wide when it opens)
 *   o.done(): when it swings open
 */
export function farmGate(S, o) {
  const { girl, sfx } = S,
    [gx, gz] = o.gate,
    half = o.half || 0.7,
    WOOD = paper('#b98d5e'),
    root = S.root;
  // the two leaves of the gate, each a frame of card hinged on its post; they swing in, towards the corn
  const leaves = [-1, 1].map(s => {
    const pivot = new THREE.Group();
    pivot.position.set(gx, 0, gz + s * half);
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
  let openK = o.open() ? 1 : 0,
    opening = false;
  const setLeaves = () =>
    leaves.forEach(({ pivot, s }) => {
      pivot.rotation.y = s * openK * 1.75;
    });
  setLeaves();
  if (openK) o.wall[2] = o.wall[3] = 0;

  // the bale: a figure that rolls (turns as it goes); pushed by whoever walks into it
  const f = S.figure('rolbaal', o.bale),
    [ox, oz] = S.at([0, 0]);
  let bx = openK ? o.rest[0] : gx - 0.55,
    bz = openK ? o.rest[1] : gz,
    vx = 0,
    vz = 0;
  const place = () => {
    f.x = bx + ox;
    f.z = bz + oz;
    f.floatY = f.y = 0;
  };
  place();
  const solid = { x: bx, z: bz, r: 0.42 };
  S.solid(solid);
  f.onTap = () => {
    // a tap: she gives it a shove from where she stands
    const dx = f.x - girl.x,
      dz = f.z - girl.z,
      l = Math.hypot(dx, dz) || 1;
    if (l > 2.4) return S.walkThen(f.x - (dx / l) * 0.9, f.z - (dz / l) * 0.9, () => f.onTap());
    push(dx / l, dz / l, 2.6);
  };
  function push(ux, uz, sp) {
    // (pushed against the fence it rolls along it instead)
    if (!o.free(bx + ux * 0.3, bz + uz * 0.3)) {
      if (o.free(bx, bz + (uz >= 0 ? 0.3 : -0.3))) ux = 0;
      else if (o.free(bx + (ux >= 0 ? 0.3 : -0.3), bz)) uz = 0;
      const l = Math.hypot(ux, uz) || 1;
      ux /= l;
      uz /= l;
      if (!ux && !uz) uz = 1;
    }
    vx = ux * sp;
    vz = uz * sp;
    sfx.thud();
    f.hopV = 1.2;
  }
  // (whether it is shut is settled when she arrives on the island: the world is built before the story says where she is)
  let settled = false;
  const settle = () => {
    const was = openK;
    openK = o.open() ? 1 : 0;
    if (openK === was) return;
    setLeaves();
    o.wall[2] = openK ? 0 : 0.1;
    o.wall[3] = openK ? 0 : 0.7;
    [bx, bz] = openK ? o.rest : [gx - 0.55, gz];
    solid.move(bx, bz);
    place();
  };
  return {
    f,
    state: () => ({ open: openK >= 1, bale: [bx, bz], rolling: Math.hypot(vx, vz) > 0.05 }),
    step({ dt }) {
      if (!settled) {
        settle();
        if (S.where() === o.set) settled = true;
      }
      // pushed by whoever walks into it
      for (const m of movers(S)) {
        const dx = f.x - m.x,
          dz = f.z - m.z,
          d = Math.hypot(dx, dz);
        if (m.walking && d < 0.82 && d > 0.01 && Math.hypot(vx, vz) < 0.6) push(dx / d, dz / d, m === S.uni ? 2.8 : 2.2);
      }
      const sp = Math.hypot(vx, vz);
      if (sp > 0.02) {
        const nx = bx + vx * dt,
          nz = bz + vz * dt;
        if (o.free(nx, nz)) {
          bx = nx;
          bz = nz;
        } else if (o.free(bx, nz)) {
          bz = nz;
          vx = 0;
        } else if (o.free(nx, bz)) {
          bx = nx;
          vz = 0;
        } else {
          // (it bumps against the fence or a house and stops)
          vx *= -0.25;
          vz *= -0.25;
        }
        const k = Math.max(0, 1 - dt * 1.1);
        vx *= k;
        vz *= k;
        solid.move(bx, bz);
        place();
        f.face = vx >= 0 ? 1 : -1;
        // off the gate: it swings open (once)
        if (!openK && !opening && Math.hypot(bx - gx, bz - gz) > 1.3) {
          opening = true;
          sfx.door(true);
        }
      } else if (vx || vz) vx = vz = 0;
      if (opening && openK < 1) {
        openK = Math.min(1, openK + dt * 0.9);
        setLeaves();
        if (openK >= 1) {
          opening = false;
          o.wall[2] = o.wall[3] = 0;
          o.done?.();
        }
      }
    }
  };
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
 * measure), wall (the gap's S.wall), waiting() (she stands in the gap: the first time, until they are home), found() (the
 * lamb is no longer lost), onHome() }. Once home the lamb stays by its mother: it no longer follows her.
 */
export function ewePath(S, o) {
  const { girl, sfx } = S,
    ewe = o.ewe,
    lamb = o.lamb,
    [ox, oz] = S.at([0, 0]);
  const w = ([x, z]) => [x + ox, z + oz];
  const GAP = w(o.gap),
    HOME = w(o.home),
    // (down the path: out of the gap eastwards first, then over the grass to where they graze)
    ROUTE = [w([o.gap[0] + 1.3, o.gap[1] - 0.1]), HOME];
  const steps = { ewe: ewe.step, lamb: lamb.step },
    act = ewe.f.act;
  let phase = 'none',
    settled = false,
    t = 0,
    call = 2,
    leg = 0;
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
  // the lamb at home: it keeps by its mother, now and then a little leap
  const atHome = e => {
    const f = lamb.f,
      m = ewe.f,
      tx = m.x - m.face * 0.65,
      tz = m.z + 0.2;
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
      lamb.step = steps.lamb;
    } else {
      phase = 'home';
      [ewe.f.x, ewe.f.z] = HOME;
      [lamb.f.x, lamb.f.z] = [HOME[0] - 0.65, HOME[1] + 0.2];
      shut(false);
      lamb.step = atHome;
    }
  };
  const meet = () => {
    phase = 'meet';
    t = 0;
    lamb.step = () => {};
    lamb.f.hopV = 3.4;
    sfx.peep();
  };
  ewe.step = e => {
    const dt = Math.min(e.dt, 0.05);
    if (!settled) {
      settle();
      if (S.where() === o.set) settled = true;
    }
    if (phase === 'wait') {
      // calling for her lamb over the ridge, looking west; heard from the corn too
      ewe.f.face = -1;
      call -= dt;
      if (call <= 0 && !S.playing()) {
        call = 6 + Math.random() * 3;
        ewe.f.hopV = 1.6;
        if (Math.hypot(girl.x - ewe.f.x, girl.z - ewe.f.z) < 30) sfx.bleat();
      }
      // (the lamb trails a step behind her: near enough once she comes up to the ewe with it)
      const dl = Math.hypot(lamb.f.x - ewe.f.x, lamb.f.z - ewe.f.z),
        dg = Math.hypot(girl.x - ewe.f.x, girl.z - ewe.f.z);
      if (o.found() && (dl < 3.4 || (dg < 2.4 && dl < 5.5))) meet();
      return;
    }
    if (phase === 'meet') {
      t += dt;
      // the lamb bounds to her side; she turns to it, they nuzzle, hearts
      const f = lamb.f,
        tx = ewe.f.x - 0.6,
        tz = ewe.f.z + 0.15;
      if (t < 1.2) toward(f, tx, tz, 2.6, dt, 3.0);
      else {
        f.walking = false;
        f.face = 1;
      }
      ewe.f.face = f.x < ewe.f.x ? -1 : 1;
      if (t > 1.2 && t - dt <= 1.2) {
        ewe.f.hopV = 2.4;
        sfx.bleat();
        S.confetti(ewe.f.x - 0.3, (ewe.f.y || 0) + 0.8, ewe.f.z, ['#f4a6c4', '#f8dde4', '#e98f8f'], 16, undefined, 2.3);
      }
      if (t > 2.0 && t - dt <= 2.0) {
        f.hopV = 2.8;
        sfx.peep();
      }
      if (t > 3.2) {
        phase = 'go';
        leg = 0;
        shut(false);
        ewe.f.act = tick => ewe.f.setFrame(ewe.f.walking ? 1 + (Math.floor(tick / 3) % 2) : 0);
      }
      return;
    }
    if (phase === 'go') {
      // off down the path together, the lamb skipping behind her
      const [x, z] = ROUTE[leg];
      if (toward(ewe.f, x, z, 1.4, dt)) {
        leg++;
        if (leg >= ROUTE.length) {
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
      toward(f, ewe.f.x - ewe.f.face * 0.7, ewe.f.z + 0.2, 1.7, dt, 2.2);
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
      ewe: [+(ewe.f.x - ox).toFixed(2), +(ewe.f.z - oz).toFixed(2)],
      lamb: [+(lamb.f.x - ox).toFixed(2), +(lamb.f.z - oz).toFixed(2)],
      shut: !!(o.wall && o.wall[2])
    })
  };
}
