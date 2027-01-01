// The voyage to the rainbow island (Oscar: "we need to travel further over sea and encounter things like whales, maybe rings
// to row through, other kind of sea things"). Out on the open water between the beach's jetty and the island's:
//   the rings      seven floating rings, red and white, in a winding row along the way. They lie under the water till she
//                  sits in the boat, then come up one after the other (Oscar, 2026-12-23). Rowing through one: it turns
//                  gold with a little tune, one note higher for each; all seven on one trip and a coin. They lead the way by
//                  themselves. Past the last one (while the island still lies under the sea) she sails on a little, and then
//                  the film (starchase.js); at its end the island rises right under the boat and throws her up onto the rainbow
//   the whale      a big blue paper whale about halfway, a little off the way. When the boat comes near it rises, blows a
//                  fountain from its back, and slaps its tail as it goes down again. A tap on it, and it blows for her too
//   the dolphins   two dolphins that leap beside the boat now and then, for a stretch of the way
//   the bottle     a bottle bobbing on the waves with a note rolled up inside: rowing up to it she fishes it out (a coin)
//   the turtle     a sea turtle paddling slowly round in circles near the island
// All in the world's measure (S.world): they are on the water between two islands, and belong to neither.
import { THREE, paper, card, WATER_Y } from './kit.js';
import { ANIMALS2 } from './animals2.js';
import { CARDS3 } from './cards3.js';
import { WHALE, whaleFoot, SPOUT } from './whale.js';
import { castleCliff } from './fair-cliff.js';
import { starChase } from './starchase.js';
import { starPast } from './loststar.js';
import { E, S as SH, C, piece, ink, line, eye } from './cut.js';

const m3 = (geo, col, o) => {
  const m = new THREE.Mesh(geo, paper(col, o));
  m.castShadow = m.receiveShadow = true;
  return m;
};

/** the sea turtle, swimming, facing right: drawn from the waterline (y 92 on the card) up, the shell and head above the
 *  water, the flippers reaching down into it. Four frames: the front flipper's stroke, back and down and forward again
 *  (Oscar: the beach's walking turtle sunk in the sea "you just see his paws ... doesnt look like swimming") */
const STROKE = [0.15, 0.55, 1.0, 0.6];
const SEA_TURTLE = {
  w: 240,
  h: 130,
  frames: 4,
  size: 0.8,
  thing: true,
  draw(g, f) {
    const sh = '#6FAE7A',
      sh2 = '#57935F',
      pat = '#A5D29A',
      sk = '#BBDB8E',
      sk2 = '#9DC576',
      a = STROKE[f] || 0.15,
      b = STROKE[(f + 2) % 4] || 0.6;
    // the back flipper, far side, and the near one, short paddles under the shell's tail
    piece(g, sk2, C(62, 94, 62 - Math.cos(b) * 26, 96 + Math.sin(b) * 22, 7, 4));
    // the far front flipper, half a stroke behind the near one
    piece(g, sk2, C(146, 92, 146 - Math.cos(b) * 50, 94 + Math.sin(b) * 34, 10, 4));
    // the head on its neck, up out of the water, looking ahead
    piece(g, sk, C(166, 88, 192, 78, 12, 11));
    piece(g, sk, E(202, 74, 19, 15));
    eye(g, 209, 69, 4.6);
    ink(g, 'rgba(240,120,150,.4)', E(199, 81, 6, 4));
    line(g, '#8A3D4C', 2, [
      [208, 81],
      [213, 83],
      [218, 80]
    ]);
    // the shell: a low dome on the water, a cream rim along its foot
    piece(g, '#F4ECDC', C(46, 94, 178, 94, 7));
    piece(
      g,
      sh,
      SH([
        [40, 96],
        [44, 70],
        [74, 44],
        [128, 40],
        [168, 58],
        [182, 96]
      ])
    );
    for (const [x, y, rx, ry] of [
      [110, 60, 18, 11],
      [78, 72, 13, 10],
      [142, 74, 13, 10],
      [111, 82, 14, 6]
    ])
      piece(g, pat, E(x, y, rx, ry), 0.3);
    piece(g, sh2, C(48, 92, 174, 92, 5), 0.5);
    // the near front flipper: long, sweeping back and down through the water and forward again
    piece(g, sk, C(150, 92, 150 - Math.cos(a) * 58, 94 + Math.sin(a) * 36, 11, 4));
  }
};

const ease = k => ((k = Math.max(0, Math.min(1, k))), k * k * (3 - 2 * k));
/** `over`: a place over the sunk island (the world's measure): at the end of the film after the last ring, the island rises there
 *  under the boat */
export function voyage(S, ferry, over = null) {
  const { girl, sfx } = S,
    st = ferry.state(),
    [A, B] = st.moors.map(([x, z]) => ({ x, z }));
  const dx = B.x - A.x,
    dz = (over ? A.z + 59 : B.z) - A.z,
    L = Math.hypot(dx, dz),
    ux = dx / L,
    uz = dz / L,
    nx = -uz,
    nz = ux;
  /** a place along the way: k from the beach (0) to the island (1), `side` steps off the line (+ to the right going out) */
  const along = (k, side = 0) => ({ x: A.x + dx * k + nx * side, z: A.z + dz * k + nz * side });
  const boatAt = () => ferry.boat,
    sailing = () => ferry.state().mode === 'sail';
  const near = (p, r) => Math.hypot(boatAt().x - p.x, boatAt().z - p.z) < r;

  /* ---------------- the rings ---------------- */
  const gold = paper('#f2c65c'),
    red = paper('#e8505b'),
    white = paper('#fbf5ea');
  // in steps from the beach's mooring: out east, winding south, then in one bend to the east, and the last two in a row on the line
  // to the lost star (`over`, just before it). So she has the star before her, and the film after the seventh goes straight on
  const WAY = [
      [6.2, 5],
      [9, 12.3],
      [6.4, 19.8],
      [3.2, 27],
      [5.4, 33.8]
    ],
    LAST = [
      [-24.7, 6.3],
      [-17.6, 4.6]
    ],
    // once the island is up, its shore and jetty lie on that way: then they go wide round it in the south
    // (well west of the fair's boardwalk, its jetty and the water its coaster drops into: lands.js, fair-track.js)
    WIDE = [
      [6.2, 5],
      [7.4, 15.5],
      [5.2, 27],
      [3.2, 38.5],
      [4.6, 49.5],
      [13.6, 58.2],
      [22.6, 59]
    ],
    risen = () => !over || !!S.shared.island?.risen(),
    ringAt = (i, wide) => {
      if (!wide && i >= WAY.length) return { x: over.x + LAST[i - WAY.length][0], z: over.z + LAST[i - WAY.length][1] };
      const [x, z] = (wide ? WIDE : WAY)[i];
      return { x: A.x + x, z: A.z + z };
    },
    // it stands square across the way, so the boat goes straight through. Where the way goes east the camera turns along (`turnEast`), or there it would
    // be seen from its edge
    lay = (r, i, wide) => {
      const p = ringAt(i, wide),
        a = i ? ringAt(i - 1, wide) : A,
        b = i < 6 ? ringAt(i + 1, wide) : wide || !over ? { x: p.x + 1, z: p.z } : over;
      r.wide = wide;
      r.p = p;
      r.g.position.set(p.x, WATER_Y + 0.15, p.z);
      r.g.rotation.y = Math.atan2(b.x - a.x, b.z - a.z);
    },
    /** how far the camera has turned to look along the way east (0 .. 1), by where the boat is: from the fifth ring on, and only while the rings are up */
    turnEast = bt => {
      const r = rings[4].p,
        end = rings[6].p;
      return (
        ease(rings[6].up) * ease((bt.x - r.x + 1.8) / 4.5) * ease((bt.z - r.z + 9) / 6) * (1 - ease((bt.x - end.x - 14) / 12))
      );
    };
  const rings = [0, 1, 2, 3, 4, 5, 6].map(i => {
    const g = new THREE.Group();
    S.world(g);
    const parts = [];
    // folded card (Oscar, 2026-12-01: "just do it all": nothing smooth and round): eight thick pieces of card, red and
    // white, standing as an eight-sided ring with a flat side down on the water
    const IN = 1.9 / Math.cos(Math.PI / 8),
      OUT = 2.24 / Math.cos(Math.PI / 8);
    for (let s = 0; s < 8; s++) {
      const a0 = ((s - 0.5) * Math.PI) / 4,
        a1 = ((s + 0.5) * Math.PI) / 4,
        m = card(
          [
            [Math.cos(a0) * IN, Math.sin(a0) * IN],
            [Math.cos(a0) * OUT, Math.sin(a0) * OUT],
            [Math.cos(a1) * OUT, Math.sin(a1) * OUT],
            [Math.cos(a1) * IN, Math.sin(a1) * IN]
          ],
          0.3,
          s % 2 ? white : red
        );
      m.receiveShadow = false;
      g.add(m);
      parts.push(m);
    } // (big enough for the boat with her unicorn standing in it: Oscar saw it go through the ring)
    g.visible = false;
    const r = { g, parts, done: false, wob: 0, up: 0 };
    lay(r, i, !over);
    return r;
  });
  let passed = 0,
    trips = -1,
    allRings = 0,
    cineT = 0,
    blasts = 0,
    onward = false,
    rowT = 0;
  // the last ring is one more on the way, as far from the one before as the others (Oscar). Through it, or
  // past it close by, with the island still under the sea: the film, also when she left out a ring on the way (starchase.js; until 2026-12-22 a band she could only row onwards in: "the sea
  // starts rumbling and at some point further east the island rises"). It rises under the boat, as before
  // (Oscar: "it doesnt rise next to us but underneath us. and we get sort of blasted upwards and then we land on the rainbow")

  const canBlast = () =>
    !!over && !!S.shared.island && !S.shared.island.risen() && !!S.uni && !S.uni.away && !!S.shared.rainbow;
  const chase = over ? starChase(S, ferry, over) : null;
  const cliff = castleCliff(S, ferry); // (by boat to the castle)
  const riseFar = bt => {
    if (!S.shared.island || !S.shared.island.rise()) return;
    const [ix, iz] = S.shared.island.middle; // the island rises out of the sea, and the camera goes far back to watch
    ferry.cine({
      look: [(bt.x + ix * 2) / 3, (bt.z + iz * 2) / 3],
      shot: { span: 64, tall: 38, rise: 0.34, riseTall: 0.5, dof: 0.1, range: 12, fx: 1, fz: 1, lag: 1 },
      rate: 0.5
    });
    cineT = 7.5;
  };

  /* ---------------- the whale: a big paper card (whale.js), rising out of the water ---------------- */
  // (west of the fourth ring, in the open water south of the lagoon)
  const wp = { x: A.x - 4, z: A.z + 35 },
    whale = S.figure('walvis', WHALE);
  whale.thing = true;
  whale.x = wp.x;
  whale.z = wp.z;
  whale.face = ux >= 0 ? 1 : -1;
  whale.g.visible = false;
  const W = { t: -1, up: 0, blows: 0, met: false, blowT: 0 };
  const spout = () => new THREE.Vector3(whale.x + whale.face * SPOUT.x, WATER_Y + SPOUT.y, whale.z + 0.1);
  const blow = () => {
    W.blows++;
    W.blowT = 1.3;
    sfx.whoosh();
    const top = spout();
    for (let i = 0; i < 4; i++)
      setTimeout(() => S.confetti(top.x, top.y, top.z, ['#cfeaf0', '#ffffff', '#9fd3e0'], 12, undefined, 3.6), i * 120);
  };
  whale.onTap = () => {
    if (W.up > 0.5 && W.t < 5.6) blow();
    else if (W.t < 0 && !inWay(boatAt().x, boatAt().z, 1.4)) W.t = 0;
  };
  // (his tail goes over and back as he lies there)
  whale.act = () => whale.setFrame(W.t > 5.8 ? 2 : W.blowT > 0 ? 1 : W.t % 1.6 < 0.8 ? 0 : 7);

  /* ---------------- the dolphins ---------------- */
  const dolphins = [0, 1].map(i => {
    const f = S.figure('zeedolfijn' + i, ANIMALS2.dolfijn);
    f.thing = true;
    f.g.visible = false;
    f.g.scale.setScalar(1.25);
    return { f, t: -1.5 - i * 1.6, leap: null };
  });

  /* ---------------- the bottle: a paper card (cards3.js), bobbing on the waves ---------------- */
  const bp = along(0.3, 5.5),
    bottle = S.figure('fles', CARDS3.fles);
  bottle.thing = true;
  bottle.x = bp.x;
  bottle.z = bp.z;
  bottle.face = 1;
  let fished = false;

  /* ---------------- the turtle ---------------- */
  const turtle = S.figure('zeeschildpad', SEA_TURTLE);
  turtle.thing = true;
  let stroke = 0;
  turtle.act = () => turtle.setFrame(stroke);
  // (south of the fair's jetty: she can be seen from the boardwalk)
  const tc = { x: A.x + 12, z: A.z + 51 };
  let ta = 0;
  // A tap: she dives, and only bubbles show where she goes; up she comes beside the boat with a breath of air, and swims along
  // with it a while, longer with every tap. Then down again, and back to her round. (No boat out: up again further on.)
  let tm = 'round', // round | down | under | along | home (under water, back) | up
    tt = 0,
    bub = 0,
    dives = 0;
  const DEEP = 0.75,
    BUBBLE = new THREE.CircleGeometry(0.12, 14);
  const turtleGo = m => {
    tm = m;
    tt = 0;
  };
  const ringOf = a => ({ x: tc.x + Math.cos(a) * 2.6, z: tc.z + Math.sin(a) * 1.6 });
  const escort = () => sailing() && near(tc, 26);
  /** her place beside the boat: on the camera's side of it, level with the bow */
  const beside = () => {
    const b = boatAt();
    return { x: b.x + Math.cos(b.a) * 1.3, z: b.z - Math.sin(b.a) * 0.6 + 2.1 };
  };
  const breathOut = () =>
    S.confetti(
      turtle.x + turtle.face * 0.45,
      WATER_Y + 0.35,
      turtle.z + 0.05,
      ['#ffffff', '#cfeaf0'],
      4,
      undefined,
      0.9,
      true
    );
  turtle.onTap = () => {
    if (tm !== 'round' && tm !== 'along') return;
    if (tm === 'round') dives++;
    // (beside the boat already: down, and up on the spot again)
    turtleGo('down');
    sfx.splash(0.5);
    S.confetti(turtle.x, WATER_Y + 0.05, turtle.z, ['#cfeaf0', '#f6efe2'], 5, undefined, 1);
  };
  // (a tap while she sails steers the boat, except on these)
  // (nobody rows through him while he lies there, and he does not come up under the boat)
  const inWay = (x, z, room = 0) => Math.abs(x - wp.x) < 4.2 + room && Math.abs(z - wp.z) < 0.9 + room;
  S.shared.afloat.push(() => {
    const all = [];
    if (W.up > 0.5 && W.t < 5.6) all.push({ x: wp.x, z: wp.z, l: 3.3, r: 0.9 });
    if (tm === 'round') all.push({ x: turtle.x, z: turtle.z, l: 0.3, r: 0.5 });
    // (a ring stands in the water with both its sides: through it, not through them)
    for (const r of rings)
      if (r.up > 0.7)
        for (const s of [-2.07, 2.07])
          all.push({ x: r.p.x + Math.cos(r.g.rotation.y) * s, z: r.p.z - Math.sin(r.g.rotation.y) * s, r: 0.24 });
    return all;
  });
  ferry.friends.push({ f: turtle }, { f: whale, now: () => W.up > 0.5 && W.t < 5.6 });
  const stepTurtle = (dt, time) => {
    tt += dt;
    // down she tips, up she comes
    const dip =
      tm === 'round'
        ? 0
        : tm === 'down' || tm === 'home'
          ? Math.min(1, tt / 0.8)
          : tm === 'along'
            ? Math.max(0, 1 - tt / 0.8)
            : 1;
    let speed = 0.55;
    if (tm === 'round') {
      ta += dt * 0.25;
      const p = ringOf(ta);
      turtle.x = p.x;
      turtle.z = p.z;
      turtle.face = -Math.sin(ta) >= 0 ? 1 : -1;
    } else if (tm === 'down') {
      if (tt > 0.85) turtleGo('under');
    } else if (tm !== 'up' && (tm !== 'home' || tt > 0.85)) {
      const with_ = tm !== 'home' && escort();
      if (tm === 'under' && !with_ && tt < dt * 1.5) ta += 2.2;
      const q = with_ ? beside() : ringOf(ta),
        dx = q.x - turtle.x,
        dz = q.z - turtle.z,
        d = Math.hypot(dx, dz),
        // (under water as fast as it takes; above it she keeps up with the boat, no faster)
        s = Math.min(d, (tm === 'along' ? 3.4 : 5) * dt);
      if (d > 1e-3) {
        turtle.x += (dx / d) * s;
        turtle.z += (dz / d) * s;
      }
      if (Math.abs(dx) > 0.15) turtle.face = Math.sign(dx);
      speed = 0.9;
      if (tm === 'along') {
        if (tt > 0.5 && tt - dt <= 0.5) {
          breathOut();
          sfx.puff();
        }
        if (d < 0.2 && sailing()) turtle.face = Math.cos(boatAt().a) >= 0 ? 1 : -1;
        if (!escort() || tt > Math.min(18, 5 + dives * 4)) {
          turtleGo('home');
          sfx.splash(0.4);
        }
      } else {
        if ((bub -= dt) <= 0) {
          bub = 0.13;
          S.confetti(turtle.x, WATER_Y + 0.05, turtle.z, ['#ffffff', '#cfeaf0'], 2, BUBBLE, 0.3);
        }
        if (d < 0.15 && tt > (tm === 'home' ? 1.5 : 0.7)) {
          if (with_) turtleGo('along');
          else {
            // (up on her own round again)
            turtleGo('up');
            sfx.splash(0.4);
          }
        }
      }
    }
    const up = tm === 'up' ? Math.max(0, 1 - tt / 0.8) : dip;
    if (tm === 'up' && tt > 0.8) {
      turtleGo('round');
      breathOut();
      sfx.puff();
    }
    const sp = (time * speed) % 1;
    stroke = sp < 0.5 ? Math.min(3, Math.floor(sp * 8)) : 0;
    turtle.floatY = turtle.y =
      WATER_Y - turtle.H * (22 / 130) + Math.sin(time * 1.1) * 0.025 + (stroke ? 0.02 : 0) - up * DEEP;
    turtle.lean = (tm === 'down' || tm === 'home' ? -0.5 : 0.35) * Math.sin(up * Math.PI) * turtle.face;
    turtle.walking = false;
  };

  return {
    // (for a test: the first n rings rowed through; on to this second of the film)
    pass(n) {
      passed = n;
      rings.forEach((r, i) => (r.done = i < n));
    },
    seek: to => chase.seek(to),
    /** the island comes up now, wherever she was */
    erupt() {
      onward = true;
      blasts++;
      passed = 7;
      ferry.putAt(over.x, over.z);
      chase.now();
    },
    state: () => ({
      rings: rings.map(r => r.done),
      passed,
      allRings,
      blasts,
      chase: chase ? chase.state() : null,
      cliff: cliff.state(),
      over: over ? [over.x, over.z] : null,
      blastable: canBlast(),
      whale: { up: W.up > 0.5, blows: W.blows, at: [wp.x, wp.z], frame: whale.frame },
      fished,
      ringsAt: rings.map(r => [r.p.x, r.p.z]),
      ringsUp: rings.map(r => +r.up.toFixed(2)),
      bottle: [bp.x, bp.z],
      turtle: { mode: tm, at: [turtle.x, turtle.z], round: [tc.x, tc.z] }
    }),
    step({ dt, time }) {
      const fs = ferry.state(),
        bt = boatAt();
      cliff.step({ dt, time });
      // (the cloud over the castle island keeps behind it: castleMist)
      S.shared.cliffUp = cliff.near();
      if (cineT > 0) {
        cineT -= dt;
        if (cineT <= 0) ferry.cine(null);
      }
      // a new trip: the rings are red and white again
      if (fs.crossings !== trips) {
        trips = fs.crossings;
        passed = 0;
        onward = false;
        for (const r of rings) {
          r.done = false;
          r.parts.forEach((m, s) => (m.material = s % 2 ? white : red));
        }
      }
      if (chase) chase.step(dt);
      ferry.turn(-0.55 * turnEast(bt));
      // (somebody in the boat, sitting: the rings come up, the nearest first; nobody: down they go again)
      const rows = fs.mode === 'sail' || fs.mode === 'dock';
      rowT = rows ? rowT + dt : 0;
      for (const [i, r] of rings.entries()) {
        // The return trip is free sailing. The hoops come back at the beach.
        const wants =
            rows && !!S.gear.oars && rowT > 0.7 + i * 0.45 && !(fs.lies === 'regenboog' && S.gear.parrotOar === 'back'),
          was = r.up;
        // (only while it is under water, and all seven of them)
        if (!was && r.wide !== risen() && rings.every(o => !o.up || o.wide === risen())) lay(r, i, risen());
        r.up = Math.max(0, Math.min(1, r.up + (wants ? dt / 0.9 : -dt / 0.7)));
        r.g.visible = r.up > 0;
        if (!r.g.visible) continue;
        if (wants && !was) {
          sfx.splash(0.35);
          S.confetti(r.p.x, WATER_Y + 0.15, r.p.z, ['#cfeaf0', '#ffffff'], 10, undefined, 2.2);
        }
        // (a little too high, and back)
        const e = r.up >= 1 ? 1 : 1 - (1 - r.up) ** 2 * (1 - 1.6 * r.up);
        r.g.position.y = WATER_Y + 0.15 + Math.sin(time * 1.4 + r.p.x) * 0.06 - (1 - e) * 2.8;
        r.wob = Math.max(0, r.wob - dt);
        r.g.rotation.z = Math.sin(r.wob * 14) * r.wob * 0.25;
        if (!r.done && r.up > 0.7 && sailing() && near(r.p, 1.8)) {
          r.done = true;
          r.wob = 1;
          passed++;
          for (const m of r.parts) m.material = gold;
          sfx.note(523 * Math.pow(2, ((passed - 1) / 7) * 1.2));
          S.confetti(r.p.x, WATER_Y + 1.1, r.p.z, ['#f2c65c', '#fbf5ea', '#e8505b'], 14, S.starGeo, 2.4);
          if (passed === rings.length) {
            allRings++;
            sfx.chime();
            S.coins.reward('ringen', bt.x, WATER_Y + 1.4, bt.z);
            S.confetti(
              bt.x,
              WATER_Y + 1.4,
              bt.z,
              ['#e98f8f', '#f2b56b', '#f2d86b', '#9ed9a0', '#8fc3e0', '#bba6ea'],
              30,
              S.starGeo,
              3.2
            );
          }
        }
      }
      // past the last ring, through it or round it, however wide: on to the island, or she could row east for ever. There is
      // nothing else out there while the island is sunk. (Without her unicorn there is no film.)
      const end = rings[6];
      if (
        chase &&
        !onward &&
        !chase.on() &&
        sailing() &&
        end.up > 0.7 &&
        (end.done || (bt.x > end.p.x + 1 && (bt.z > end.p.z - 24 || bt.x > over.x)))
      ) {
        onward = true;
        if (canBlast()) {
          // (never without a star: a save from before it had one)
          if (!starPast(S.gear, 'seen')) S.starTo('seen');
          if (chase.start()) blasts++;
          else riseFar(bt);
        } else riseFar(bt);
      }
      // the whale: up when the boat comes near (or when tapped), a blow, a while to look at it, then down with its tail up
      // (not while the one at the castle's cliff is up: there is one whale)
      if (W.t < 0 && sailing() && near(wp, 11) && !inWay(boatAt().x, boatAt().z, 1.4) && !cliff.whaleUp()) W.t = 0;
      W.blowT = Math.max(0, W.blowT - dt);
      if (W.t >= 0) {
        W.t += dt;
        if (W.t - dt < 1.5 && W.t >= 1.5) {
          blow();
          if (!W.met) {
            W.met = true;
            S.coins.reward('walvis', wp.x, WATER_Y + 1.6, wp.z);
          }
        }
        if (W.t - dt < 4.2 && W.t >= 4.2) blow();
        if (W.t - dt < 5.8 && W.t >= 5.8) sfx.splash();
        if (W.t - dt < 7.0 && W.t >= 7.0) {
          sfx.splash();
          S.confetti(wp.x, WATER_Y + 0.3, wp.z, ['#cfeaf0', '#ffffff'], 22, undefined, 3.4);
        }
        // up over 1.2 s, there till 5.6; then only its tail, rising and going down again by 7.4
        W.up =
          W.t < 1.2
            ? W.t / 1.2
            : W.t < 5.6
              ? 1
              : W.t < 5.8
                ? 1 - (W.t - 5.6) / 0.2
                : W.t < 6.4
                  ? (W.t - 5.8) / 0.6
                  : Math.max(0, 1 - (W.t - 6.4) / 1.0);
        if (W.t > 9 + (near(wp, 11) ? 6 : 0)) W.t = -1;
      }
      whale.g.visible = W.up > 0.01;
      whale.floatY = whale.y = WATER_Y + whaleFoot(W.up) + Math.sin(time) * 0.04 * W.up;
      // the dolphins: leaping beside the boat for the middle stretch of the way. Each leap is laid down in the water where it
      // starts, along the way the boat was going then: steering does not swing them about (Oscar: "when i steer the boat, they
      // also change their jumping direction and that feels weird"). One leap at a time each, unhurried, with a rest between
      const k = ((bt.x - A.x) * ux + (bt.z - A.z) * uz) / L,
        fx = Math.cos(bt.a),
        fz = -Math.sin(bt.a);
      for (const [i, d] of dolphins.entries()) {
        const onWay =
          sailing() &&
          !(chase && chase.on()) &&
          !cliff.near() &&
          bt.v > 1 &&
          ((k > 0.12 && k < 0.26) || (k > 0.74 && k < 0.88)) &&
          W.t < 0 &&
          !near(wp, 16); // (Oscar: "when the whale is there no dolphins please": early on, and late, never by the whale)
        if (!d.leap) {
          d.f.g.visible = false;
          if (!onWay) {
            d.t = -1.5 - i * 1.6;
            continue;
          }
          d.t += dt;
          if (d.t < 0) continue;
          const side = i ? -2.3 : 2.5;
          d.leap = {
            x: bt.x + fx * 1.2 - fz * side,
            z: bt.z + fz * 1.2 + fx * side,
            dx: fx,
            dz: fz,
            v: Math.max(1.5, bt.v) + 0.5,
            t: 0
          };
          sfx.splash();
          S.confetti(d.leap.x, WATER_Y + 0.1, d.leap.z, ['#cfeaf0', '#f6efe2'], 6, undefined, 1.4);
        }
        const q = d.leap;
        q.t += dt;
        const u = q.t / 1.6;
        if (u >= 1) {
          d.leap = null;
          d.t = -1.8 - Math.random() * 1.6;
          d.f.g.visible = false;
          sfx.splash();
          S.confetti(d.f.x, WATER_Y + 0.1, d.f.z, ['#cfeaf0', '#f6efe2'], 8, undefined, 1.6);
          continue;
        }
        const face = q.dx >= 0 ? 1 : -1;
        d.f.g.visible = true;
        // (never over the boat, if that turns towards him: a little further off)
        {
          const off = (q.x + q.dx * q.v * q.t - bt.x) * -q.dz + (q.z + q.dz * q.v * q.t - bt.z) * q.dx,
            s = i ? -1 : 1,
            k = Math.min(1.9 - off * s, 4 * dt);
          if (k > 0 && off * s > 0) {
            q.x -= q.dz * s * k;
            q.z += q.dx * s * k;
          }
        }
        d.f.x = q.x + q.dx * q.v * q.t;
        d.f.z = q.z + q.dz * q.v * q.t;
        d.f.floatY = d.f.y = WATER_Y - 0.3 + Math.sin(u * Math.PI) * 1.2;
        d.f.face = face;
        d.f.lean = (0.5 - u) * 1.4 * face;
        d.f.act = () => d.f.setFrame(u < 0.35 ? 0 : u < 0.65 ? 1 : 2);
      }
      // the bottle: bobbing, and fished out when the boat comes alongside
      if (!fished) {
        bottle.floatY = bottle.y = WATER_Y - 0.18 + Math.sin(time * 2) * 0.05;
        bottle.lean = Math.sin(time * 1.7) * 0.25;
        if (sailing() && near(bp, 1.7)) {
          fished = true;
          sfx.splash();
          bottle.g.visible = false;
          S.confetti(bp.x, WATER_Y + 0.8, bp.z, ['#9fd8b8', '#fbf5ea', '#f2c65c'], 16, S.starGeo, 2.6);
          S.coins.earn(bp.x, WATER_Y + 1, bp.z);
        }
      }
      // the turtle, swimming round: shell and head above the water (the card's waterline on it), rising and sinking a little
      // with each stroke of its flippers, slow strokes and a glide between
      stepTurtle(dt, time);
    }
  };
}
