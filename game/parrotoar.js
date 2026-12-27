// The parrot and the oar (Oscar, 2026-11-30: "we need to start something on candy island and not be able to get off
// before we have it"; then: "funny but buggy ... at first the parrot doesn't touch the oar, later all kinds of things
// glitch through each other", and the drums: the parrot on a stone of its own, and she copies what it plays).
//   the grab     the first time she comes near the boat at the candy island's jetty while the parrot's feather is wanted,
//                she steps aside (and her unicorn with her) and the camera goes to the boat: the parrot flies in, takes the
//                oar's handle in its toes and tugs, three times, flapping hard; the handle comes up a little each time,
//                the blade still in the boat. Then it pops loose and the parrot shoots up with it, tumbling, the oar
//                dangling under it
//   the size     an oar is twice as long as the parrot, so it lands with it on the jetty, swaps it to its beak and drags
//                it by the handle, walking backwards in little hops, the blade scraping along behind with puffs of dust
//   the drums    it hops up onto its own grey rock behind four candy drums and plays them with the oar, held in its beak
//                like a far too big drumstick: up over its head, and BONK on a drum; between tunes it holds the oar up
//   her copy     a tap on the parrot starts it: she walks onto her mat in front of the drums, off to the left (so she never
//                hides it), her unicorn beside her on it. It plays a little tune: 3 drums. She plays it after it; a wrong drum and
//                it shakes its head and plays it again, and if she does nothing for 8 s it plays it again too (Oscar: 3.6 s
//                was too short for his children). Then 4 drums, then 5. Walking off stops it till the next tap. After the
//                third it is so happy it flies the oar back, lays it in the boat, and its feather drifts down onto the
//                jetty. Till then the boat cannot go (a tap on it: she thinks of the parrot)
// The oar is one rigid card held at one point (its grip) along one direction, never stretched; every pose of it is
// checked along its whole length against the ground, the jetty, the boat, the stone and the drums, and lifted clear.
// Every direction comes from the boat's own oar (ferry().oarAt()), the boat's angle and the jetty's stand/moor pair.
// Kept in the save as gear.parrotOar: 'taken' (it has the oar, on its rock) or 'back'.
import { along as curve } from './witchfly.js';
import { THREE, WATER_Y } from './kit.js';
import { paperOar, HULL_SIZE } from './boat.js';

const BEAK = [138, 72],
  FEET = [96, 172]; // (on the parrot's card, animals2.js drawPapegaai: where the beak and the toes hold things)
const HANDLE = 0.6,
  GRIP = 0.52,
  MID = -0.62,
  END = -0.86; // (along the boat's oar, boat.js paperOar: its handle's end, where it is held, the blade's middle and its end)
const LONG = GRIP - END; // (from the grip to the blade's end)
const SAMPLES = [HANDLE, 0.2, -0.2, MID, END]; // (the points checked for clearance)
const CARRY = -0.75; // (flying, the oar trails down behind it at this slant: heavy, and lower on the screen than hanging straight down)
const TUNES = [3, 4, 5],
  WAIT = 8,
  NEAR = 5.5; // (the copying game: how long each tune is, how long it waits for her, how near she must be)
const UP = 0.42,
  DOWN = 0.1,
  HOLD = 0.25,
  BEAT = 0.9; // (one bonk: the swing up, the slam, the rest; one note every BEAT)
const smooth = k => k * k * (3 - 2 * k),
  lerp = (a, b, k) => a + (b - a) * k,
  lerpA = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
const dirOf = (phi, eps) => [Math.cos(eps) * Math.cos(phi), Math.sin(eps), Math.cos(eps) * Math.sin(phi)];
const norm = v => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};

/** parrot: the parrot toy (critters2.js), kit: the candy drums round its stone (feathers.js drums), perch: [x, z, height] in the set's measure */
export function oarThief(S, parrot, kit, perch) {
  const { girl, sfx } = S,
    uni = S.uni,
    f = parrot.f,
    root = S.root;
  const oar = new THREE.Group();
  oar.rotation.order = 'YZX';
  oar.visible = false;
  oar.userData.live = true;
  root.add(oar);
  oar.add(paperOar()); // (the boat's own, cut from card: boat.js)
  const [px, pz] = S.at([perch[0], perch[1]]),
    PERCH = [px, pz, perch[2]];
  const boat = () => S.shared.boat;
  let fr = 0;
  const ownAct = f.act;
  f.act = tick => (mode ? f.setFrame(fr) : ownAct(tick)); // (while it is busy with the oar, its drawing is ours)
  const SHOT = { fx: 1, fz: 1, lag: 1, min: 4, span: 6.5, tall: 4, rise: 0.2, riseTall: 0.3, dof: 0.6, range: 2.4 };
  const film = { look: [f.x, f.z], shot: { ...SHOT }, rate: 1.6, step() {} };
  const lookAt = G => {
    film.look = [G[0], G[2]];
    film.shot.ly = Math.max(0, G[1] - 0.6) * 0.6;
  }; // (up in the air the camera looks up with it)

  /* ---------- the parrot, placed now (not next frame): what it holds is where its beak or toes really are ---------- */
  const sync = () => {
    f.g.position.set(f.x, f.y + (f.lift || 0), f.z);
    f.g.rotation.z = f.lean || 0;
    f.mesh.scale.x = (f.view || 'side') === 'side' ? f.face : 1;
    f.setFrame(fr);
    f.g.updateMatrixWorld(true);
  };
  const pt = which => {
    const p = f.point(which);
    return [p.x, p.y, p.z];
  };
  const beak = () => (sync(), pt(BEAK));
  /** moves the parrot so that its beak or toes (`which`) are at G */
  const holdAt = (which, G) => {
    for (let n = 0; n < 2; n++) {
      sync();
      const p = pt(which);
      f.x += G[0] - p[0];
      f.z += G[2] - p[2];
      f.floatY = f.y = f.y + G[1] - p[1];
    }
    sync();
  };
  const stand = (x, z, y) => {
    f.x = x;
    f.z = z;
    f.floatY = f.y = y;
  };

  /* ---------- what the oar must stay above ---------- */
  let boatSolid = true; // (off while the oar is in the boat itself: the grab and the laying back)
  const groundAt = (x, z) => {
    let g = S.heightAt(x, z);
    if (g === null || g === undefined) g = WATER_Y;
    const st = kit.stone();
    if (Math.hypot(x - st.x, z - st.z) < st.r + 0.02) g = Math.max(g, st.top);
    kit.at().forEach(([dx, dy, dz], i) => {
      if (Math.hypot(x - dx, z - dz) < kit.radius(i) + 0.02) g = Math.max(g, dy + 0.01);
    });
    const B = boat();
    if (B && boatSolid) {
      const b = B.boat,
        c = Math.cos(b.a),
        s = Math.sin(b.a),
        ox = x - b.x,
        oz = z - b.z,
        lx = ox * c - oz * s,
        lz = ox * s + oz * c;
      if (lx > HULL_SIZE.back - 0.08 && lx < HULL_SIZE.bow + 0.06 && Math.abs(lz) < HULL_SIZE.wide + 0.06) g = Math.max(g, WATER_Y + 0.4);
    } // (the boat as a box up to its rim)
    return g;
  };
  /* ---------- the oar: one rigid card, held at G (a point on it `grip` along from its middle), pointing d (from the grip to the blade) ---------- */
  let cur = null; // { G, d, grip }: how it lies now
  const along = (G, d, grip, q) => [G[0] + d[0] * (grip - q), G[1] + d[1] * (grip - q), G[2] + d[2] * (grip - q)];
  const clearance = (G, d, grip) => {
    let m = 9;
    for (const q of SAMPLES) {
      const p = along(G, d, grip, q);
      m = Math.min(m, p[1] - groundAt(p[0], p[2]));
    }
    return m;
  };
  const v = new THREE.Vector3();
  const put = (G, d, grip = GRIP) => {
    const o = along(G, d, grip, 0);
    root.worldToLocal(v.set(o[0], o[1], o[2]));
    oar.position.copy(v);
    oar.rotation.set(0, Math.atan2(d[2], -d[0]), Math.asin(Math.max(-1, Math.min(1, -d[1]))));
    oar.visible = true;
    cur = { G, d, grip };
  };
  /** held at G, turned phi round and eps up (radians): lifted just as far as it must be to lie on or above everything */
  const aim = (G, phi, eps, grip = GRIP) => {
    let e = eps;
    for (let n = 0; n < 60 && e < 1.5 && clearance(G, dirOf(phi, e), grip) < 0.02; n++) e += 0.03;
    put(G, dirOf(phi, e), grip);
    return e;
  };
  const tipNow = () => (cur ? along(cur.G, cur.d, cur.grip, MID) : null);
  const trail = (G, fallback) => {
    const p = tipNow();
    if (!p) return fallback;
    const dx = p[0] - G[0],
      dz = p[2] - G[2];
    return Math.hypot(dx, dz) > 0.04 ? Math.atan2(dz, dx) : fallback;
  }; // (the way it trails: towards where the blade is now)
  const flat = () => (cur ? Math.atan2(cur.d[2], cur.d[0]) : 0),
    elev = () => (cur ? Math.asin(cur.d[1]) : 0);

  /* ---------- the boat's oar, as it lies in the boat: the blade's end E, and u, from the blade towards the handle ---------- */
  const inBoat = () => {
    const o = boat().oarAt(),
      h = o.handle,
      b = o.blade,
      d = norm([b[0] - h[0], b[1] - h[1], b[2] - h[2]]),
      E = [b[0] + d[0] * (MID - END), b[1] + d[1] * (MID - END), b[2] + d[2] * (MID - END)],
      l = Math.hypot(d[0], d[2]) || 1;
    return { E, u: [-d[0] / l, -d[2] / l] };
  };
  /** the oar pivoting on its blade's end in the boat, the handle raised theta (radians): its grip G and its way d */
  const pivot = th => {
    const { E, u } = inBoat(),
      G = [E[0] + u[0] * Math.cos(th) * LONG, E[1] + Math.sin(th) * LONG, E[2] + u[1] * Math.cos(th) * LONG];
    return { G, d: norm([E[0] - G[0], E[1] - G[1], E[2] - G[2]]) };
  };
  /** the jetty: j points from the boat in to the land; s, where she gets in */
  const jetty = () => {
    const st = boat().state(),
      i = st.names.indexOf('regenboog'),
      s = st.stands[i],
      m = st.moors[i],
      l = Math.hypot(s[0] - m[0], s[1] - m[1]) || 1;
    return { s, j: [(s[0] - m[0]) / l, (s[1] - m[1]) / l] };
  };
  /** where the oar floats, thrown out of the boat when the island rose (Oscar, 2026-12-01: "the oar should be floating in the
   *  water"): out from the jetty's end, off to the side of the boat, in plain sight. G: its grip, phi: which way it points */
  const floating = time => {
    const { s, j } = jetty(),
      n = [-j[1], j[0]],
      st = kit.stone(),
      side = (st.x - s[0]) * n[0] + (st.z - s[1]) * n[1] > 0 ? -1 : 1;
    const x = s[0] - j[0] * 3.6 + n[0] * 1.7 * side,
      z = s[1] - j[1] * 3.6 + n[1] * 1.7 * side;
    return {
      G: [
        x + Math.sin(time * 0.7) * 0.06,
        WATER_Y + 0.05 + Math.sin(time * 1.9) * 0.025,
        z + Math.cos(time * 0.6) * 0.05
      ],
      phi: Math.atan2(n[1], n[0]) + 0.5 + Math.sin(time * 0.5) * 0.12
    };
  };
  const awayFromDrums = () => {
    const st = kit.stone(),
      dd = kit
        .at()
        .map(p => [p[0] - st.x, p[2] - st.z])
        .reduce((a, c) => [a[0] + c[0], a[1] + c[1]], [0, 0]),
      m = Math.hypot(dd[0], dd[1]) || 1;
    return [-dd[0] / m, -dd[1] / m];
  };

  /* ---------- the girl and her unicorn step aside first, off the way the parrot will drag the oar ---------- */
  let aside = null; // { spot, uniTo }
  const freeAt = (x, z) => {
    const h = S.heightAt(x, z);
    return h !== null && h !== undefined && S.free(x, z, h);
  };
  const asideSpot = () => {
    const { s, j } = jetty(),
      st = kit.stone(),
      root0 = [s[0] + j[0] * 2.6, s[1] + j[1] * 2.6];
    let n = [-j[1], j[0]];
    if ((st.x - root0[0]) * n[0] + (st.z - root0[1]) * n[1] > 0) n = [-n[0], -n[1]]; // (the side away from the stone)
    for (const a of [1.7, 2.2, 1.3, 2.8])
      for (const b of [0, 0.6, -0.4, 1.2]) {
        const x = root0[0] + n[0] * a + j[0] * b,
          z = root0[1] + n[1] * a + j[1] * b,
          ux = x + j[0] * 0.95,
          uz = z + j[1] * 0.95;
        if (freeAt(x, z)) return { spot: [x, z], uniTo: freeAt(ux, uz) ? [ux, uz] : [x + n[0] * 0.9, z + n[1] * 0.9] };
      }
    return { spot: [girl.x, girl.z], uniTo: [girl.x + n[0] * 0.9, girl.z + n[1] * 0.9] };
  };
  const stepUni = dt => {
    // her unicorn walks to its spot beside her and waits there
    if (!aside || !uni || uni.away) return;
    const [tx, tz] = aside.uniTo,
      dx = tx - uni.x,
      dz = tz - uni.z,
      d = Math.hypot(dx, dz);
    uni.busy = true;
    if (d > 0.05) {
      const st = Math.min(d, 2.4 * dt);
      uni.x += (dx / d) * st;
      uni.z += (dz / d) * st;
      uni.strolling = true;
      if (Math.abs(dx) > 0.05) uni.face = Math.sign(dx);
    } else {
      uni.strolling = false;
      uni.face = Math.sign(f.x - uni.x) || uni.face;
    }
  };
  const letGo = () => {
    if (aside && uni) {
      uni.busy = false;
      uni.strolling = false;
    }
    aside = null;
  };

  /* ---------- the copying game on the stone ---------- */
  let mode = S.gear.parrotOar === 'taken' ? 'band' : null,
    t = 0,
    calm = 0,
    grabs = 0,
    bonks = 0,
    gives = 0,
    dragT = 0,
    route = null,
    fly = null,
    cruise = 0;
  let round = 0,
    tune = [],
    heard = 0,
    game = 'idle',
    gt = 0,
    shown = 0,
    played = 0,
    wrong = 0,
    won = 0;
  let arm = { phi: 0, eps: -1.2, grip: GRIP },
    whack = null,
    on = 1,
    holding = null; // (how the oar is held on the stone, the swing under way, the drum it rests on; BEAK or FEET: what holds it now)
  const newTune = n => {
    const a = [];
    while (a.length < n) {
      const r = Math.floor(Math.random() * 4);
      if (r !== a[a.length - 1]) a.push(r);
    }
    return a;
  };
  /** from the beak B to drum i: which way, and where along the oar to hold it so the blade's end lands just past the skin's middle (not out over the drum towards her) */
  const toDrum = (i, B) => {
    const p = kit.at()[i],
      dx = p[0] - B[0],
      dz = p[2] - B[2],
      l = Math.hypot(dx, dz, p[1] - B[1]);
    return { phi: Math.atan2(dz, dx), grip: Math.max(0.2, Math.min(GRIP, l + END - 0.1)), x: p[0] };
  };
  const bonk = i => {
    whack = { i, t: 0, from: { ...arm, lean: -(f.lean || 0) * f.face }, flipped: false };
  };
  const near = () => {
    const st = kit.stone();
    return S.where() === 'regenboog' && Math.hypot(girl.x - st.x, girl.z - st.z) < NEAR;
  };
  kit.player = {
    active: () => mode === 'band',
    heard(i) {
      if (game !== 'listen') return;
      gt = 0; // (while it plays, her drums just sound)
      if (i === tune[heard]) {
        // (no hop for a right drum: a hop that small is one stop-motion step, a twitch, oar and all. Oscar: "a weird jittery
        // movement dont do that")
        heard++;
        if (heard >= tune.length) {
          game = 'yay';
          gt = 0;
          won++;
          round++;
          f.hopV = 2.4;
          sfx.parrot();
          sfx.chime();
          const st = kit.stone();
          S.confetti(st.x, st.top + 0.9, st.z + 0.3, ['#f4a6c4', '#f2c65c', '#9ed9cf', '#bba6ea'], 14, S.starGeo, 2);
        }
      } else {
        game = 'oops';
        gt = 0;
        wrong++;
        heard = 0;
        sfx.parrot();
      }
    }
  };
  /** a tap on the parrot on its stone starts the game: she walks to her place in front of the drums, facing it */
  const ready = () => {
    if (game !== 'walk') return;
    game = 'ready';
    gt = 0;
    const st = kit.stone();
    S.faceTo(st.x, st.z);
  };
  const startGame = () => {
    f.hopV = 1.6;
    sfx.parrot();
    if (game !== 'idle') return;
    game = 'walk';
    gt = 0;
    const pl = kit.places(),
      x = pl.her[0],
      z = pl.her[2]; // (her mat in front of the drums: feathers.js)
    if (uni && !uni.away) aside = { spot: [x, z], uniTo: [pl.uni[0], pl.uni[2]] }; // (her unicorn on the mat beside her)
    if (freeAt(x, z)) S.walkThen(x, z, ready, 0.35);
    else ready();
  };
  {
    const own = f.onTap;
    f.onTap = () => {
      if (mode === 'band') startGame();
      else if (own) own();
    };
  }
  const stepGame = dt => {
    gt += dt;
    if (game !== 'yay' && game !== 'idle' && game !== 'walk' && !near()) {
      game = 'idle';
      gt = 0;
      letGo();
    } // (she walked off: it waits for another tap)
    if (game === 'idle') {
      if (!whack && gt > 2.2 + (bonks % 3) * 0.6) {
        gt = 0;
        bonk(Math.floor(Math.random() * 4));
      }
    } // (till she taps it: bonking away now and then)
    else if (game === 'walk') {
      if (gt > 5) ready();
    } // (she walks to her place in front of the drums: walkThen calls ready)
    else if (game === 'ready') {
      if (gt > 0.6 && !whack) {
        game = 'show';
        gt = 0;
        shown = 0;
        heard = 0;
        if (!tune.length) tune = newTune(TUNES[round]);
        f.hopV = 1.6;
        sfx.parrot();
      }
    } else if (game === 'show') {
      if (!whack && shown < tune.length && gt >= shown * BEAT) {
        bonk(tune[shown]);
        shown++;
      }
      if (shown >= tune.length && !whack) {
        game = 'listen';
        gt = 0;
        heard = 0;
        played++;
      }
    } else if (game === 'listen') {
      if (gt > WAIT) {
        game = 'show';
        gt = 0;
        shown = 0;
        heard = 0;
        f.hopV = 1.4;
        sfx.parrot();
      }
    } // (nothing, or only half, for a few seconds: once more)
    else if (game === 'oops') {
      f.lean = Math.sin(gt * 22) * 0.12 * Math.max(0, 1 - gt / 0.8);
      if (gt > 1.3) {
        f.lean = 0;
        game = 'show';
        gt = 0;
        shown = 0;
      }
    } // (it shakes its head, and plays it again)
    else if (game === 'yay') {
      if (Math.floor(gt / 0.45) !== Math.floor((gt - dt) / 0.45) && gt < 1.3) {
        f.hopV = 2;
        sfx.parrot();
      }
      if (gt > 1.8) {
        if (round >= TUNES.length) {
          api.giveBack();
          return;
        }
        tune = newTune(TUNES[round]);
        game = 'show';
        gt = -0.3;
        shown = 0;
        heard = 0;
      }
    }
  };
  /** on the stone: the oar in its beak, resting on a drum, or swinging up over its head and down on one */
  const stepArm = (time, dt) => {
    if (whack) {
      const w = whack,
        k = Math.min(1, w.t / UP);
      // one swing in one flow (Oscar: the bonk "feels ackward"): it leans back as the oar goes up, eases into the top,
      // slams down leaning in, the oar bounces once off the skin, and it settles back upright. No hops, no wobble, no snaps
      if (!w.flipped && k > 0.5) {
        w.flipped = true;
        const s = Math.sign(kit.at()[w.i][0] - f.x);
        if (s && s !== f.face) f.face = s;
      } // (turning to it at the top of the swing)
      const B = beak(),
        to = toDrum(w.i, B),
        BACK = 0.2,
        IN = 0.16;
      if (w.t < UP) {
        const e = smooth(k);
        arm.phi = lerpA(w.from.phi, to.phi, e);
        arm.grip = lerp(w.from.grip, to.grip, e);
        arm.eps = lerp(w.from.eps, 1.35, e);
        f.lean = -lerp(w.from.lean || 0, BACK, e) * f.face;
        fr = k > 0.3 ? 1 : 0;
      } // (up over its head: wings out, it is heavy)
      else if (w.t < UP + DOWN) {
        const kd = Math.min(1, (w.t - UP) / DOWN);
        arm.phi = to.phi;
        arm.grip = to.grip;
        arm.eps = lerp(1.35, -1.2, kd * kd);
        f.lean = lerp(-BACK, IN, kd) * f.face;
        fr = 1;
      } // (the slam)
      else {
        const h = Math.min(1, (w.t - UP - DOWN) / HOLD);
        arm.phi = to.phi;
        arm.grip = to.grip;
        arm.eps = -1.2 + 0.28 * Math.sin(Math.PI * Math.min(1, h * 1.6)) * (1 - h);
        f.lean = IN * (1 - smooth(h)) * f.face;
        fr = h < 0.3 ? 1 : 0;
      } // (the oar bounces once off the skin, and it settles)
      arm.eps = aim(beak(), arm.phi, arm.eps, lerp(arm.grip, GRIP, Math.max(0, Math.min(1, (arm.eps - 0.1) / 0.9)))); // (up high it holds it right at the end, so the handle never digs into its stone)
      if (w.t >= UP + DOWN && !w.hit) {
        w.hit = true;
        on = w.i;
        kit.whack(w.i);
        sfx.thud();
        bonks++;
        const p = kit.at()[w.i];
        S.confetti(p[0], p[1] + 0.08, p[2] + 0.05, ['#fbf5ea', '#f2c65c', '#f4a6c4'], 6, S.starGeo, 1.4);
      }
      if (w.t > UP + DOWN + HOLD) {
        whack = null;
        f.lean = 0;
        fr = 0;
      }
      return;
    }
    if (game !== 'oops') f.lean = 0;
    const B = beak(),
      k = Math.min(1, dt * 5);
    if (game === 'show' && shown < tune.length) {
      const to = toDrum(on, B);
      arm.phi = to.phi;
      arm.grip = to.grip;
      arm.eps = aim(B, arm.phi, -1.2, arm.grip);
      return;
    } // (in the middle of a tune: on the drum it just hit)
    const aw = awayFromDrums();
    arm.phi = lerpA(arm.phi, Math.atan2(aw[1], aw[0]), k);
    arm.grip = lerp(arm.grip, GRIP, k); // (a tune played, or waiting: the oar up off the drums, over its shoulder)
    arm.eps = aim(B, arm.phi, lerp(arm.eps, 0.75 + Math.sin(time * 2.2) * 0.03, k), arm.grip);
  };
  const onStone = () => {
    const st = kit.stone();
    stand(st.x, st.z, st.top);
  };

  /* ---------- for the tests: per part of the film, how far the oar's grip ever is from the beak or toes, how clear the oar stays, how near it comes to her and the unicorn ---------- */
  const worst = {};
  const note = () => {
    if (!mode || !cur || !oar.visible) return;
    const w = worst[mode] || (worst[mode] = { gap: 0, clear: 9, girl: 9, uni: 9 });
    if (holding) {
      const p = pt(holding);
      w.gap = Math.max(w.gap, Math.hypot(p[0] - cur.G[0], p[1] - cur.G[1], p[2] - cur.G[2]));
    }
    if (boatSolid) w.clear = Math.min(w.clear, clearance(cur.G, cur.d, cur.grip));
    for (const q of SAMPLES) {
      const p = along(cur.G, cur.d, cur.grip, q);
      if (p[1] < girl.y + 1.4) w.girl = Math.min(w.girl, Math.hypot(p[0] - girl.x, p[2] - girl.z));
      if (uni && !uni.away && p[1] < uni.y + 1.1) w.uni = Math.min(w.uni, Math.hypot(p[0] - uni.x, p[2] - uni.z));
    }
  };

  const api = {
    state: () => ({
      mode,
      grabs,
      bonks,
      gives,
      has: S.gear.parrotOar === 'taken',
      round,
      tune: [...tune],
      heard,
      game,
      played,
      wrong,
      won,
      on: !!mode,
      worst
    }),
    taken: () => S.gear.parrotOar === 'taken',
    dropFeather() {
      if (S.feathers.wants('papegaai')) S.feathers.drop('papegaai', girl.x + 1.6, (girl.y || 0) + 1.6, girl.z + 0.4);
    }, // (a test hook: its feather, as it leaves it)
    grab() {
      if (mode) return false;
      mode = 'aside';
      t = 0;
      aside = asideSpot();
      S.walkThen(
        aside.spot[0],
        aside.spot[1],
        () => {
          if (mode === 'aside') t = Math.max(t, 9);
        },
        0.35
      );
      f.hopV = 1.4;
      sfx.parrot();
      return true;
    }, // (test hook too)
    step({ dt, time }) {
      const B = boat(),
        lies = B && B.state().lies === 'regenboog' && !B.state().mode && !B.state().empty;
      // the moment: the boat lies at the jetty, she is on the island near it and nothing else goes on
      const nearBoat = lies && Math.hypot(girl.x - B.state().boat[0], girl.z - B.state().boat[1]) < 4.2; // (when she comes near the boat: Oscar)
      const inWater = S.gear.parrotOar === 'water';
      if (
        !mode &&
        nearBoat &&
        S.gear.oars &&
        S.gear.sawMama &&
        (inWater || !S.gear.parrotOar) &&
        S.feathers.wants('papegaai') &&
        S.where() === 'regenboog' &&
        !S.playing()
      ) {
        calm += dt;
        if (calm > 0.25) api.grab();
      } else calm = 0;
      // the oar out on the water, bobbing (until the parrot comes for it)
      if ((!mode || mode === 'aside' || mode === 'fly') && inWater && B && S.where() === 'regenboog') {
        const fl = floating(time);
        boatSolid = false;
        put(fl.G, dirOf(fl.phi, 0));
        oar.visible = true;
        if (Math.floor(time / 1.7) !== Math.floor((time - dt) / 1.7)) {
          const tp = tipNow();
          S.confetti(tp[0], WATER_Y + 0.05, tp[2], ['#cfeaf0', '#fbf7ee'], 2, undefined, 0.4);
        }
      } else if (!mode) oar.visible = false;
      if (!mode) return;
      t += dt;
      boatSolid = true;
      holding = null;
      if (aside) stepUni(dt);
      if (mode === 'aside') {
        // she steps off the way (the parrot ruffles on its perch), then the film starts
        fr = Math.floor(t * 6) % 2;
        if (t > 3.5) {
          girl.face = Math.sign(B.boat.x - girl.x) || 1;
          mode = 'fly';
          t = 0;
          fly = { from: [f.x, f.y, f.z] };
          S.play(film);
          sfx.flutter();
          sfx.parrot();
        }
        return;
      }
      if (mode === 'fly' && inWater) {
        // from the perch out over the water, its toes down to the floating oar's grip
        const k = Math.min(1, t / 2.0),
          e = smooth(k),
          fl = floating(time),
          G = fl.G,
          a = fly.from;
        fr = 1 + (Math.floor(t * 8) % 2);
        f.lean = 0;
        f.face = Math.sign(G[0] - a[0]) || -1;
        sync();
        const p = pt(FEET),
          off = [f.x - p[0], f.y - p[1], f.z - p[2]];
        stand(
          lerp(a[0], G[0] + off[0], e),
          lerp(a[2], G[2] + off[2], e),
          lerp(a[1], G[1] + off[1], e) + Math.sin(k * Math.PI) * 1.3
        );
        lookAt([lerp(f.x, G[0], 0.5), lerp(f.y, G[1], 0.5) + 0.4, lerp(f.z, G[2], 0.5)]);
        if (k >= 1) {
          mode = 'pluck';
          t = 0;
          fly = { G0: G, phi: fl.phi };
          sfx.splash();
          girl.hopV = 2.4;
          S.confetti(G[0], WATER_Y + 0.1, G[2], ['#cfeaf0', '#ffffff', '#9fd3e0'], 12, undefined, 1.8);
        }
      } else if (mode === 'pluck') {
        // wings beating hard, it lifts the oar out of the water with its claws, dripping, the blade last
        boatSolid = false;
        const k = Math.min(1, t / 1.8),
          up = smooth(k) * 1.6 + Math.sin(t * 9) * 0.03,
          G = [fly.G0[0], fly.G0[1] + up, fly.G0[2]];
        fr = 1 + (Math.floor(t * 12) % 2);
        f.lean = Math.sin(t * 7) * 0.12;
        fly.eps = aim(G, fly.phi, lerp(0, CARRY, smooth(k)));
        holdAt(FEET, G);
        holding = FEET;
        lookAt([G[0], G[1] - 0.3, G[2]]);
        if (Math.floor(t * 5) !== Math.floor((t - dt) * 5) && k < 0.9) {
          const tp = tipNow();
          S.confetti(tp[0], tp[1], tp[2], ['#cfeaf0', '#9fd3e0', '#ffffff'], 3, undefined, 0.7);
          if (Math.floor(t * 5) % 2) sfx.splash();
        }
        if (Math.floor((t - dt) / 0.6) !== Math.floor(t / 0.6)) {
          sfx.parrot();
          grabs++;
        }
        if (k >= 1) {
          mode = 'carry';
          t = 0;
          S.gear.parrotOar = 'taken';
          S.save && S.save();
          const { s, j } = jetty();
          fly = { from: G, to: [s[0] + j[0] * 1.25, 0, s[1] + j[1] * 1.25] };
          fly.to[1] = groundAt(fly.to[0], fly.to[2]);
          cruise = Math.max(G[1], fly.to[1] + LONG * Math.sin(-CARRY) + 0.3);
          f.lean = 0;
        }
      } else if (mode === 'fly') {
        // from the perch to the boat, its toes to the oar's handle
        const k = Math.min(1, t / 1.7),
          e = smooth(k),
          G = pivot(0).G,
          a = fly.from;
        fr = 1 + (Math.floor(t * 8) % 2);
        f.lean = 0;
        f.face = Math.sign(G[0] - a[0]) || -1;
        sync();
        const p = pt(FEET),
          off = [f.x - p[0], f.y - p[1], f.z - p[2]];
        stand(
          lerp(a[0], G[0] + off[0], e),
          lerp(a[2], G[2] + off[2], e),
          lerp(a[1], G[1] + off[1], e) + Math.sin(k * Math.PI) * 1.1
        );
        lookAt([lerp(f.x, G[0], 0.5), lerp(f.y, G[1], 0.5), lerp(f.z, G[2], 0.5)]);
        if (k >= 1) {
          mode = 'tug';
          t = 0;
          B.oarGone(true);
          girl.hopV = 2.4;
        }
      } else if (mode === 'tug') {
        // three tugs, flapping: the handle comes up a little each time, the blade's end still in the boat
        boatSolid = false;
        const n = Math.min(3, Math.floor(t / 0.62)),
          ph = (t % 0.62) / 0.62,
          pull = Math.sin(Math.min(1, ph * 1.6) * Math.PI);
        const th = n * 0.1 + pull * 0.16,
          { G, d } = pivot(th);
        fr = 1 + (Math.floor(t * 10) % 2);
        f.lean = pull * 0.3 * f.face;
        put(G, d);
        holdAt(FEET, G);
        holding = FEET;
        if (Math.floor((t - dt) / 0.62) !== Math.floor(t / 0.62) && n < 3) {
          sfx.parrot();
          grabs++;
          S.confetti(G[0], G[1] + 0.5, G[2] + 0.05, ['#D8574F', '#5B8FD0', '#F2CF5B'], 2, undefined, 0.6);
        }
        lookAt(G);
        if (t > 1.95) {
          mode = 'pop';
          t = 0;
          sfx.boing();
          fly = { th };
        }
      } else if (mode === 'pop') {
        // loose! the handle shoots up, the parrot tumbles backwards with it, then the oar hangs from its toes
        boatSolid = false;
        const k = Math.min(1, t / 0.45),
          th = lerp(fly.th, 1.35, 1 - Math.pow(1 - k, 3)),
          { G, d } = pivot(th);
        fr = 1 + (Math.floor(t * 12) % 2);
        f.lean = -Math.sin(k * Math.PI) * 0.8 * f.face;
        put(G, d);
        holdAt(FEET, G);
        holding = FEET;
        if (k >= 1) {
          mode = 'carry';
          t = 0;
          S.gear.parrotOar = 'taken';
          S.save && S.save();
          const { s, j } = jetty();
          fly = { from: G, to: [s[0] + j[0] * 1.25, 0, s[1] + j[1] * 1.25] };
          fly.to[1] = groundAt(fly.to[0], fly.to[2]);
          cruise = fly.to[1] + LONG * Math.sin(-CARRY) + 0.3;
          f.lean = 0;
        }
      } else if (mode === 'carry') {
        // over to the jetty, high enough that the dangling oar clears the boat; then straight down onto the planks
        const a = fly.from,
          b = fly.to,
          K = 1.5,
          k = Math.min(1, t / K),
          e = smooth(k);
        fr = 1 + (Math.floor(t * 9) % 2);
        let G;
        if (k < 1) G = [lerp(a[0], b[0], e), lerp(a[1], cruise, Math.min(1, k * 2.2)), lerp(a[2], b[2], e)];
        else {
          const kd = Math.min(1, (t - K) / 0.9);
          G = [b[0], lerp(cruise, b[1] + 0.1, smooth(kd)), b[2]];
        } // (its toes down on the planks: the blade touches first and lies down behind)
        const { j } = jetty(),
          back = Math.atan2(-j[1], -j[0]),
          phi = k < 1 ? trail(G, back) : lerpA(trail(G, back), back, 0.2);
        f.face = Math.sign(j[0]) || 1;
        holdAt(FEET, G);
        holding = FEET;
        aim(G, phi, lerp(elev(), CARRY, Math.min(1, dt * 4)));
        lookAt(G);
        if (k >= 1 && t > K + 0.9) {
          mode = 'swap';
          t = 0;
          fr = 0;
          sfx.thud();
          const tp = tipNow();
          S.confetti(tp[0], tp[1], tp[2], ['#e9d8b8', '#fbf5ea'], 6, undefined, 1);
          fly = { tip: tp, feet: G };
          f.face = Math.sign(-j[0]) || -1;
        }
      } else if (mode === 'swap') {
        // it turns to the oar, ducks, and takes the handle in its beak instead
        const k = Math.min(1, t / 0.5);
        f.lean = Math.sin(k * Math.PI) * 0.35 * f.face;
        fr = k > 0.6 ? 0 : 2;
        const B2 = beak(),
          G = [
            lerp(fly.feet[0], B2[0], smooth(k)),
            lerp(fly.feet[1], B2[1], smooth(k)),
            lerp(fly.feet[2], B2[2], smooth(k))
          ],
          tp = fly.tip,
          dv = [tp[0] - G[0], tp[1] - G[1], tp[2] - G[2]],
          l = Math.hypot(dv[0], dv[1], dv[2]);
        const dn = norm(dv);
        aim(G, Math.atan2(dn[2], dn[0]), Math.asin(dn[1]), Math.min(GRIP, l + MID));
        holding = k >= 1 ? BEAK : null;
        if (k >= 1) {
          mode = 'drag';
          t = 0;
          dragT = 0;
          arm.grip = Math.min(GRIP, l + MID);
          const { s, j } = jetty(),
            st = kit.stone(),
            aw = awayFromDrums();
          route = [
            [s[0] + j[0] * 2.5, s[1] + j[1] * 2.5],
            [st.x + aw[0] * 0.62, st.z + aw[1] * 0.62]
          ];
        }
      } // (off the jetty, then round behind its stone, away from the drums)
      else if (mode === 'drag') {
        // backwards, in little hops, the blade scraping behind
        const to = route[0],
          dx = to[0] - f.x,
          dz = to[1] - f.z,
          d = Math.hypot(dx, dz);
        if (d < 0.05) {
          route.shift();
          if (!route.length) {
            mode = 'up';
            t = 0;
            fly = { from: [f.x, f.y, f.z] };
          }
        } else {
          const st = Math.min(d, 1.35 * dt);
          f.x += (dx / d) * st;
          f.z += (dz / d) * st;
        }
        dragT += dt;
        const hop = (dragT * 3.4) % 1;
        f.floatY = f.y = (S.heightAt(f.x, f.z) ?? 0) + Math.sin(hop * Math.PI) * 0.07;
        fr = hop < 0.45 ? 1 : 0;
        const phi = trail(beak(), Math.atan2(-dz, -dx));
        f.face = Math.sign(Math.cos(phi)) || f.face;
        f.lean = -0.2 * f.face; // (facing the oar, leaning back into the pull)
        const G = beak();
        aim(G, trail(G, phi), -1.2, arm.grip);
        holding = BEAK;
        if (Math.floor(dragT * 3.4) !== Math.floor((dragT - dt) * 3.4)) {
          sfx.swish(1);
          const tp = tipNow();
          S.confetti(tp[0], tp[1] + 0.03, tp[2], ['#e9d8b8', '#f4d2de', '#fbf5ea'], 3, undefined, 0.7);
        }
        lookAt([f.x, 0, f.z]);
      } else if (mode === 'up') {
        // a hop up onto its stone, the oar sliding after it
        const st = kit.stone(),
          k = Math.min(1, t / 0.45),
          a = fly.from;
        stand(lerp(a[0], st.x, k), lerp(a[2], st.z, k), lerp(a[1], st.top, k) + Math.sin(k * Math.PI) * 0.4);
        f.lean = 0;
        fr = 1;
        const G = beak();
        aim(G, trail(G, flat()), -1.2, arm.grip);
        holding = BEAK;
        if (k >= 1) {
          mode = 'band';
          t = 0;
          sfx.boing();
          fr = 0;
          arm = { phi: flat(), eps: elev(), grip: arm.grip };
          on = 1;
          bonk(on);
          game = 'idle';
          gt = 0;
          S.stopPlay();
          letGo();
        }
      } else if (mode === 'band') {
        // on its stone: the copying game
        onStone();
        if (!cur) {
          const to = toDrum(on, beak());
          arm = { phi: to.phi, eps: -1.2, grip: to.grip };
          f.face = Math.sign(to.x - f.x) || -1;
        } // (back after a reload: on its stone, with the oar)
        if (whack) whack.t += dt;
        stepGame(dt);
        if (mode === 'band') {
          stepArm(time, dt);
          holding = BEAK;
        }
      } else if (mode === 'joy') {
        // wings out for joy, the oar waved high
        onStone();
        fr = Math.floor(t * 6) % 2 ? 1 : 2;
        if (Math.floor(t / 0.45) !== Math.floor((t - dt) / 0.45)) {
          f.hopV = 2;
          sfx.parrot();
        }
        arm.eps = aim(beak(), arm.phi, lerp(arm.eps, 1.15 + Math.sin(t * 9) * 0.15, Math.min(1, dt * 8)), GRIP);
        holding = BEAK;
        if (t > 1.4) {
          mode = 'lift';
          t = 0;
          S.play(film);
          sfx.flutter();
          const st = kit.stone(),
            aw = awayFromDrums();
          fly = { back: Math.atan2(aw[1], aw[0]), from: beak(), up: st.top + LONG * Math.sin(-CARRY) + 0.5 };
        }
      } else if (mode === 'lift') {
        // up off the stone; it shifts the oar to its toes, and the oar swings down behind, away from the drums
        const k = Math.min(1, t / 0.8),
          a = fly.from,
          st = kit.stone();
        fr = 1 + (Math.floor(t * 9) % 2);
        const G = [lerp(a[0], st.x, k * 0.3), lerp(a[1], fly.up, smooth(k)), lerp(a[2], st.z, k * 0.3)];
        holdAt(FEET, G);
        holding = FEET;
        aim(G, lerpA(flat(), fly.back, 0.15), lerp(elev(), CARRY, Math.min(1, dt * 4)));
        lookAt(G);
        if (k >= 1) {
          mode = 'carry back';
          t = 0;
          const p = pivot(1.35);
          fly = { from: G };
          cruise = Math.max(G[1], p.G[1]) + 0.9;
        }
      } else if (mode === 'carry back') {
        // over to the boat, high (over her head and the unicorn's), the oar dangling from its toes
        const a = fly.from,
          b = pivot(1.35),
          K = 2.4,
          k = Math.min(1, t / K),
          e = smooth(k);
        fr = 1 + (Math.floor(t * 9) % 2);
        const G = [
          lerp(a[0], b.G[0], e),
          lerp(a[1], b.G[1], e) + Math.sin(k * Math.PI) * (cruise - Math.max(a[1], b.G[1])),
          lerp(a[2], b.G[2], e)
        ];
        f.face = Math.sign(b.G[0] - a[0]) || -1;
        holdAt(FEET, G);
        holding = FEET;
        aim(G, trail(G, Math.atan2(a[2] - b.G[2], a[0] - b.G[0])), lerp(elev(), CARRY, Math.min(1, dt * 4)));
        if (k > 0.7) {
          const q = (k - 0.7) / 0.3,
            dd = norm([lerp(cur.d[0], b.d[0], q), lerp(cur.d[1], b.d[1], q), lerp(cur.d[2], b.d[2], q)]);
          if (clearance(G, dd, GRIP) >= 0.02) put(G, dd);
        } // (coming in, it hangs as it will go into the boat)
        lookAt(G);
        if (k >= 1) {
          mode = 'stow';
          t = 0;
        }
      } else if (mode === 'stow') {
        // and lays it back in the boat, blade's end first, handle last
        boatSolid = false;
        const k = Math.min(1, t / 0.9),
          th = lerp(1.35, 0, smooth(k)),
          { G, d } = pivot(th);
        fr = 1 + (Math.floor(t * 10) % 2);
        put(G, d);
        holdAt(FEET, G);
        holding = FEET;
        lookAt(G);
        if (k >= 1) {
          mode = 'thanks';
          t = 0;
          oar.visible = false;
          cur = null;
          B.oarGone(false);
          B.oarOut(0);
          S.gear.parrotOar = 'back';
          sfx.thud();
          sfx.chime();
          fly = { from: [f.x, f.y, f.z] };
          S.save();
        }
      } // (its feather comes on the way home, over her head)
      else if (mode === 'thanks') {
        const k = Math.min(1, t / 0.6);
        fr = 1 + (Math.floor(t * 8) % 2);
        f.floatY = f.y = fly.from[1] + smooth(k) * 0.9;
        if (t > 1.4) {
          mode = 'home';
          t = 0;
          const top = S.head();
          fly = { from: [f.x, f.y, f.z], over: [top.x, top.y + 1.5, top.z + 0.1], dropped: false };
          sfx.flutter();
        }
      }
      // home to its perch the long way (Oscar, 2026-11-30: "drop the oar at the boat and fly back again and over our heads and
      // then it drops the feather"): right over her head, where it lets a big feather go, rocking down to her like a real one
      else if (mode === 'home') {
        const k = Math.min(1, t / 3.2),
          e = smooth(k),
          a = fly.from,
          o = fly.over,
          p = curve(
            [
              [a[0], a[1], a[2]],
              [o[0] + (a[0] > o[0] ? 1.2 : -1.2), o[1] + 0.3, o[2]],
              o,
              [PERCH[0], PERCH[2], PERCH[1]]
            ],
            e
          );
        film.look = [(p[0] + girl.x) / 2, (p[2] + girl.z) / 2];
        film.shot.ly = 0.9;
        stand(p[0], p[2], p[1]);
        const nx = curve(
          [
            [a[0], a[1], a[2]],
            [o[0] + (a[0] > o[0] ? 1.2 : -1.2), o[1] + 0.3, o[2]],
            o,
            [PERCH[0], PERCH[2], PERCH[1]]
          ],
          Math.min(1, e + 0.02)
        )[0];
        if (Math.abs(nx - p[0]) > 0.002) f.face = Math.sign(nx - p[0]);
        fr = 1 + (Math.floor(t * 8) % 2);
        f.lean = 0;
        if (!fly.dropped && e > 0.62) {
          fly.dropped = true;
          sfx.parrot();
          if (S.feathers.wants('papegaai')) S.feathers.float('papegaai', f.x, f.y + 0.2, f.z);
        }
        if (k >= 1) {
          mode = 'watch';
          t = 0;
          fr = 0;
          f.face = -1;
          letGo();
        }
      } else if (mode === 'watch') {
        // the camera stays with her while the feather comes down
        film.look = [girl.x, girl.z];
        film.shot.ly = 0.7;
        if (!S.feathers.floating() || t > 8) {
          mode = null;
          if (S.playing() === film) S.stopPlay();
        }
      }
      sync();
      note();
    },
    /** after the third tune: it flies the oar back to the boat, lays it in, and the feather comes (S.gear.parrotOar 'back') */
    giveBack() {
      if (mode !== 'band') return false;
      letGo();
      gives++;
      mode = 'joy';
      t = 0;
      whack = null;
      game = 'idle';
      f.hopV = 2.6;
      sfx.parrot();
      return true;
    }
  };
  return api;
}
