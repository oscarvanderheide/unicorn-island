// The way up the candy town's cake (Oscar, 2026-12-18: "to get to the top of the cake, i like the idea of the large gummy
// bear and bubbles and we need to do something before we can go to the top with the bubble ... maybe like an entrance at
// the bottom into the cake and the bubble as an elevator to the top"; the task, his pick: a sweet from each quarter).
//   the bear      pale and weak in his lemonade by the cake's door: the bubbles he blows pop at once, and now and then he
//                 thinks of what he is missing, a gummy sweet and a gumball (a thought bubble with the two of them)
//   the sweets    a gummy sweet hops out of a game house's door when she has won a game in it (the games quarter); the first
//                 gumball the machine turns out is a big green one, twice the others' size, that rolls out a few steps
//                 and lies there (until 2026-12-18 it rolled off into the sprinkle heap and hid: Oscar never saw it). She carries each to him and he
//                 gobbles it up (gummy.js): red, then with both a rainbow bear
//   the door      a biscuit door in the cake's foot, shut until he is a rainbow bear; then it opens and a tap on it (or on
//                 him, once more) and he blows a bubble round her and her baby that floats in at the door
//   inside        a cut through the door to the cake's hollow inside (set-taart.js): the bubble rises past the layers
//   the top       a cut to the top: the bubble comes up out of a round hatch in the icing, and pops
// gear.bearFound (bits: 1 the prize won, 2 the gumball found), gear.bearSweets (bits: given to him), gear.bearRainbow
import { THREE, paper, slab, card, circlePts, whiteEdge } from './kit.js';
import { GUMSWEET } from './gummy.js';
import { bubbleOver } from './bubble.js';
import { E, U, piece, ink } from './cut.js';

const ease = k => {
  k = Math.max(0, Math.min(1, k));
  return k * k * (3 - 2 * k);
};
/** a soap bubble, radius 1: a pale film, a white rim and a shine (as bubble-bay's) */
export function soapBubble(S, parent = S.root) {
  const b = new THREE.Group();
  b.userData.live = true;
  const film = new THREE.MeshBasicMaterial({ color: '#baf7ff', transparent: true, opacity: 0.2, depthWrite: false }),
    rim = new THREE.MeshBasicMaterial({ color: '#fffdf1', side: THREE.DoubleSide, transparent: true, opacity: 0.9 });
  const add = (geo, mat, x, y, z) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    b.add(m);
    return m;
  };
  const sphere = new THREE.SphereGeometry(1, 28, 18);
  add(sphere, film, 0, 0, 0);
  add(new THREE.TorusGeometry(0.98, 0.022, 6, 40), rim, 0, 0, 0);
  add(sphere, rim, -0.47, 0.56, 0.68).scale.set(0.18, 0.085, 0.05);
  add(sphere, rim, -0.68, 0.3, 0.67).scale.setScalar(0.055);
  b.visible = false;
  parent.add(b);
  return b;
}

/** what the pale bear is missing, in a thought bubble: the gummy sweet and the gumball. Frame: which are still missing
 *  (0 both, 1 the gumball only, 2 the sweet only) */
const WANT = {
  w: 220,
  h: 150,
  frames: 3,
  size: 0.55,
  draw(g, f) {
    const sweet = f !== 1,
      gum = f !== 2,
      n = (sweet ? 1 : 0) + (gum ? 1 : 0),
      x0 = n === 2 ? 62 : 110;
    if (sweet) {
      piece(
        g,
        '#E8505B',
        U(
          E(x0 - 14, 42, 13, 13),
          E(x0 + 14, 42, 13, 13),
          E(x0, 60, 26, 22),
          E(x0, 96, 28, 28),
          E(x0 - 22, 112, 11, 10),
          E(x0 + 22, 112, 11, 10)
        )
      );
      ink(g, 'rgba(255,255,255,.6)', E(x0 - 9, 88, 5, 11));
      ink(g, '#4A2E36', U(E(x0 - 8, 58, 3, 3), E(x0 + 8, 58, 3, 3)));
    }
    if (gum) {
      const gx = n === 2 ? 160 : 110;
      piece(g, '#5DBB63', E(gx, 82, 34, 34));
      ink(g, 'rgba(255,255,255,.7)', E(gx - 11, 68, 9, 12, -0.5));
    }
  }
};

export function cakeLift(S, o) {
  const { girl, sfx, gear, root } = S,
    { hill, gummy, games, gumMachine, bearO, sprinkleAt } = o,
    [ox, oz] = S.at([0, 0]),
    W = ([x, z]) => [x + ox, z + oz];
  const TOP = hill.TOP,
    [cx, , cz] = hill.top,
    DOOR = W(o.door), // (the door's middle on the cake's side, the world's measure)
    // (which way the door faces, out from the cake: on its south-west side, beside the bear, so the mama film's second half
    // on the lawn south of the cake has the ground in front of the cake to itself)
    DV = o.dir || [0, 1],
    PV = [DV[1], -DV[0]], // (the door's right, seen from in front of it)
    FRONT = [DOOR[0] + DV[0] * 0.95, DOOR[1] + DV[1] * 0.95], // (where she stands to be blown into a bubble)
    HATCH = [cx, cz - 0.55];
  hill.hatch = [HATCH[0], TOP, HATCH[1]];
  hill.doorIn = [DOOR[0] - DV[0] * 0.45, DOOR[1] - DV[1] * 0.45];
  hill.doorOut = [DOOR[0] + DV[0] * 1.4, DOOR[1] + DV[1] * 1.4];

  /* ---------------- the door in the cake's foot ---------------- */
  const arch = (w, h) => {
    const pts = [
      [-w / 2, 0],
      [w / 2, 0],
      [w / 2, h - w / 2]
    ];
    for (let i = 1; i < 12; i++) {
      const a = (i / 12) * Math.PI;
      pts.push([Math.cos(a) * (w / 2), h - w / 2 + Math.sin(a) * (w / 2)]);
    }
    pts.push([-w / 2, h - w / 2]);
    return pts;
  };
  const dg = new THREE.Group();
  dg.position.set(o.door[0], o.y || 0, o.door[1]);
  dg.rotation.y = Math.atan2(DV[0], DV[1]);
  root.add(dg);
  const dark = card(arch(1.08, 1.2), 0.01, paper('#4a2a30'));
  dark.position.set(0, 0, 0.02);
  dg.add(dark);
  const frame = card(arch(1.32, 1.34), 0.02, paper('#f6e3c0'), whiteEdge, [arch(1.08, 1.2)]);
  frame.position.set(0, 0, 0.03);
  dg.add(frame);
  const hinge = new THREE.Group();
  hinge.position.set(-0.53, 0, 0.06);
  hinge.userData.live = true;
  dg.add(hinge);
  const leaf = card(arch(1.04, 1.17), 0.04, paper('#e9a75a'), paper('#c98a42'));
  leaf.position.set(0.52, 0, 0);
  hinge.add(leaf);
  // (holes pricked in it, as in a biscuit, and a round knob)
  for (const [x, y] of [
    [0.3, 0.9],
    [0.74, 0.9],
    [0.3, 0.45],
    [0.74, 0.45],
    [0.52, 0.68]
  ]) {
    const d = card(circlePts(0.035, 70 + x * 10, 8), 0.01, paper('#c98a42'));
    d.position.set(x, y, 0.025);
    hinge.add(d);
  }
  const knob = card(circlePts(0.05, 77, 10), 0.03, paper('#f6e3c0'));
  knob.position.set(0.86, 0.58, 0.03);
  hinge.add(knob);
  // the hatch in the top's icing the bubble comes up through
  {
    const lid = slab(
      circlePts(0.44, 881, 20).map(([x, z]) => [x + HATCH[0] - ox, z + HATCH[1] - oz]),
      TOP + 0.045,
      0.015,
      paper('#f6e3c0'),
      whiteEdge
    );
    root.add(lid);
    const hole = slab(
      circlePts(0.34, 882, 20).map(([x, z]) => [x + HATCH[0] - ox, z + HATCH[1] - oz]),
      TOP + 0.05,
      0.005,
      paper('#4a2a30'),
      paper('#4a2a30')
    );
    root.add(hole);
  }
  // the doors: the cake's foot to its inside (set-taart.js); the top's hatch, where she comes out up there. Neither takes her
  // by walking into it: the bubble does
  S.door(
    'taart',
    [o.door[0] - 0.55, o.door[1] - 0.55, o.door[0] + 0.55, o.door[1] + 0.55],
    [o.door[0] + DV[0] * 0.9, o.door[1] + DV[1] * 0.9],
    [-DV[0], -DV[1]],
    false,
    null,
    null,
    () => false
  );
  S.door(
    'taarttop',
    [HATCH[0] - ox - 0.2, HATCH[1] - oz - 0.2, HATCH[0] - ox + 0.2, HATCH[1] - oz + 0.2],
    [HATCH[0] - ox, HATCH[1] - oz],
    [0, 1],
    false,
    () => popOut(),
    null,
    () => false
  );

  /* ---------------- bubbles ---------------- */
  const big = soapBubble(S),
    small = soapBubble(S);
  const puffs = Array.from({ length: 6 }, () => soapBubble(S));
  // (in the world's measure: the set's root is at the set's origin)
  const putB = (b, x, y, z, r) => {
    b.position.set(x - ox, y, z - oz);
    b.scale.setScalar(r);
    b.visible = r > 0.01;
  };

  /* ---------------- the sweets ---------------- */
  const prize = S.figure('prijssnoep', GUMSWEET),
    ball = S.figure('groenekauwgom', GUMSWEET);
  prize.setFrame(0);
  ball.setFrame(4);
  // (the bear's gumball is twice the size of the machine's own, so it is plainly not one of them)
  ball.g.scale.setScalar(2.5);
  prize.thing = ball.thing = true;
  prize.g.visible = ball.g.visible = false;
  // where each lies once it is out: the prize by the door of the house it was won in, the gumball beside the heap
  let prizeAt = null,
    prizeFly = -1,
    prizeFrom = null,
    ballPh = 'in',
    ballT = 0,
    lastWins = 0,
    lastCranks = null,
    pending = null;
  const HEAP = W(sprinkleAt),
    CHUTE = W([o.gum[0] - 0.2, o.gum[1] + 0.5]),
    // (Oscar, 2026-12-18: "big green ball not coming out of the machine for me? only small other colored ones?": it rolled
    //  off 8 m into the sprinkle heap and hid there. Now it rolls out of the chute and comes to rest a few steps away, in the
    //  open beside the machine)
    BALLREST = W([o.gum[0] - 1.6, o.gum[1] + 1.9]);
  const found = b => !!((gear.bearFound || 0) & b),
    given = b => !!((gear.bearSweets || 0) & b);
  const holding = () => gummy.holding();
  const pick = (f, c, bit) => {
    if (S.playing() || holding() >= 0) return;
    S.walkThen(
      f.x + 0.35,
      f.z + 0.3,
      () => {
        if (S.playing() || !f.g.visible) return;
        f.g.visible = false;
        gummy.give(c);
        carrying = bit;
      },
      0.5
    );
  };
  let carrying = 0;
  prize.onTap = () => pick(prize, 0, 1);
  // (a tap while it still rolls: she goes after it and picks it up where it stops)
  ball.onTap = () => {
    if (ballPh === 'out') return pick(ball, 4, 2);
    if (S.playing() || ballPh !== 'roll') return;
    S.walkThen(BALLREST[0] + 0.35, BALLREST[1] + 0.3, () => ballPh === 'out' && pick(ball, 4, 2), 0.5);
  };
  // which colour he turns: the first sweet his own colour (red for the gummy sweet, green for the gumball), both a rainbow
  bearO.colourFor = c => {
    const bit = c === 4 ? 2 : 1,
      had = gear.bearSweets || 0;
    return (had | bit) === 3 ? 3 : bit === 1 ? 0 : 1;
  };
  bearO.ate = c => {
    const bit = c === 4 ? 2 : 1;
    gear.bearSweets = (gear.bearSweets || 0) | bit;
    carrying = 0;
    if (gear.bearSweets === 3 && !gear.bearRainbow) {
      gear.bearRainbow = true;
      ready = 2.4; // (a moment to see him rainbow, then the door opens)
    }
    S.save();
  };
  const colourNow = () => (gear.bearRainbow ? 3 : given(1) && given(2) ? 3 : given(1) ? 0 : given(2) ? 1 : 4);
  let synced = null;

  /* ---------------- the pale bear's popping bubbles, and his thought ---------------- */
  const thinks = [0, 1, 2].map(f => bubbleOver(S, 'gedachte-gombeer' + f, WANT, f, 1.7));
  let thinkT = 3,
    popT = 1.5,
    popB = null,
    popK = 0,
    near = false;
  const wants = () => (!given(1) && !given(2) ? 0 : given(1) ? 1 : 2);
  const showWant = () => {
    if (gear.bearRainbow || gummy.busy()) return;
    for (const q of thinks) q.hide();
    // (beside his head rather than over it: over it, the garden's camera had it out of the picture)
    thinks[wants()].show(3.2, gummy.f, 2.2);
  };

  /* ---------------- the blow: a bubble round her and her baby, in at the door ---------------- */
  let open = gear.bearRainbow ? 1 : 0,
    ready = -1,
    blowT = -1,
    blows = 0,
    from = null,
    uFrom = null;
  const uni = () => (S.uni && !S.uni.away ? S.uni : null);
  const blowShot = {
    // (a film's own shot is in the world's measure)
    ax: (FRONT[0] + gummy.f.x) / 2,
    az: FRONT[1] + 0.9,
    fx: 0.1,
    fz: 0.1,
    span: 9.5,
    tall: 7,
    rise: 0.26,
    riseTall: 0.36,
    ly: 1.5,
    fy: 1,
    dof: 0.5,
    range: 3
  };
  const blowToy = {
    cinema: true,
    rate: 1.8,
    look: [(FRONT[0] + gummy.f.x) / 2, FRONT[1] + 0.9],
    shot: blowShot,
    step(dt) {
      const was = blowT;
      blowT += dt;
      const t = blowT,
        at = x => was < x && t >= x,
        u = uni(),
        [mx, my, mz] = gummy.mouth();
      // she steps to her place in front of the door, her baby beside her
      const k0 = ease(t / 0.6);
      girl.x = from[0] + (FRONT[0] - from[0]) * k0;
      girl.z = from[1] + (FRONT[1] - from[1]) * k0;
      girl.walking = t < 0.6;
      girl.view = t < 0.6 ? 'side' : 'front';
      if (u) {
        u.busy = true;
        u.x = uFrom[0] + (FRONT[0] + PV[0] * 0.95 + DV[0] * 0.15 - uFrom[0]) * k0;
        u.z = uFrom[1] + (FRONT[1] + PV[1] * 0.95 + DV[1] * 0.15 - uFrom[1]) * k0;
        u.strolling = t < 0.6;
        if (t >= 0.6) u.face = -1;
      }
      // he breathes in, and blows: a stream of little bubbles over to her
      if (at(0.7)) {
        gummy.f.hopV = 1.2;
        sfx.hum ? sfx.hum() : sfx.peep();
      }
      gummy.f.g.scale.setScalar(1 + 0.06 * Math.sin(Math.PI * ease((t - 0.7) / 0.8)));
      if (at(1.5)) sfx.whoosh();
      puffs.forEach((b, i) => {
        const k = (t - 1.5 - i * 0.12) / 0.7;
        if (k < 0 || k > 1) {
          b.visible = false;
          return;
        }
        putB(
          b,
          mx + (girl.x - mx) * k,
          my + (1.0 - my) * k + Math.sin(k * Math.PI) * 0.5,
          mz + (girl.z - mz) * k,
          0.12 + 0.08 * Math.sin(i)
        );
      });
      // the big bubble grows round her, and a smaller one round her baby
      const g = ease((t - 2.0) / 0.9),
        lift = ease((t - 3.0) / 0.8) * 0.45,
        k = ease((t - 3.7) / 1.4);
      if (at(2.0)) (sfx.boing || sfx.hop)();
      if (at(3.0)) {
        sfx.door(1);
        sfx.giggle ? sfx.giggle() : sfx.hello();
      }
      open = Math.max(open, ease((t - 2.6) / 0.8));
      const gx = FRONT[0] + (DOOR[0] + DV[0] * 0.1 - FRONT[0]) * k,
        gz = FRONT[1] + (DOOR[1] + DV[1] * 0.1 - FRONT[1]) * k;
      if (t >= 0.6) {
        girl.x = gx;
        girl.z = gz;
      }
      girl.floatY = (S.heightAt(FRONT[0], FRONT[1]) ?? 0) + lift;
      girl.poseName = t > 2.0 ? 'up' : null;
      putB(big, girl.x, girl.floatY + 0.55, girl.z + 0.02, 0.72 * g);
      if (u) {
        if (t >= 0.6) {
          const a = 0.95 * (1 - k * 0.8),
            b = 0.15 + 0.35 * k;
          u.x = gx + PV[0] * a + DV[0] * b;
          u.z = gz + PV[1] * a + DV[1] * b;
        }
        u.floatY = (S.heightAt(FRONT[0], FRONT[1]) ?? 0) + lift * 0.9;
        putB(small, u.x, u.floatY + 0.48, u.z + 0.02, 0.62 * g);
      }
      if (t >= 5.2) {
        // in at the door: the cut to the cake's inside (set-taart.js picks them up in their bubbles there)
        big.visible = small.visible = false;
        gummy.f.g.scale.setScalar(1);
        S.stopPlay();
        girl.floatY = undefined;
        girl.poseName = null;
        if (u) {
          u.floatY = undefined;
          u.busy = false;
        }
        blowT = -1;
        S.through('taart', 0);
      }
    }
  };
  const blow = () => {
    // (not while her baby lies waiting where it fell off the cake, mamafly.js: the bubble is for the two of them)
    if (S.playing() || blowT >= 0 || !gear.bearRainbow || (S.uni && S.uni.waits)) return;
    S.walkThen(
      FRONT[0] + DV[0] * 0.2 - PV[0] * 0.4,
      FRONT[1] + DV[1] * 0.2 - PV[1] * 0.4,
      () => {
        if (S.playing()) return;
        blows++;
        blowT = 0;
        from = [girl.x, girl.z];
        const u = uni();
        uFrom = u ? [u.x, u.z] : null;
        S.play(blowToy);
      },
      0.6
    );
  };
  // a tap on the door: with him a rainbow bear, the bubble; before that, a knock, and he thinks of what he is missing
  const tapDoor = () => {
    // (up on the top a tap on the cake is nothing: the slide is the way down)
    if (S.playing() || hill.onTop(girl.x, girl.z)) return;
    if (gear.bearRainbow) {
      blow();
      return;
    }
    S.walkThen(
      FRONT[0],
      FRONT[1],
      () => {
        sfx.knock ? sfx.knock() : sfx.door(0);
        hinge.rotation.y = 0.06;
        setTimeout(() => (hinge.rotation.y = 0), 140);
        setTimeout(showWant, 600);
      },
      0.4
    );
  };
  S.tap(leaf, tapDoor, 'taartdeur');
  S.tap(frame, tapDoor);
  S.tap(hill.body, tapDoor, 'taart');
  hill.below = tapDoor; // (a tap on the slide from below: the way up is the door)

  /* ---------------- on the top: out of the hatch in the bubble, pop ---------------- */
  let popT2 = -1;
  const popToy = {
    cinema: false,
    rate: 1.6,
    look: [HATCH[0], HATCH[1] + 0.6],
    step(dt) {
      const was = popT2;
      popT2 += dt;
      const t = popT2,
        u = uni(),
        k = ease(t / 1.1);
      // up out of the hatch until her feet are on the icing (the top's floor is 0.03 over TOP), then the bubble pops; once it
      // has, she is let go (held on above the icing she floated there and never stood on the top, so the mama film never came)
      if (t < 1.4) {
        girl.x = HATCH[0];
        girl.z = HATCH[1] + 0.05;
        girl.floatY = TOP - 1.0 + 1.03 * k;
        girl.poseName = 'up';
        girl.view = 'front';
        putB(big, girl.x, girl.floatY + 0.55, girl.z + 0.02, 0.72);
        if (u) {
          u.busy = true;
          u.x = HATCH[0] + 0.9;
          u.z = HATCH[1] + 0.35;
          u.floatY = TOP - 1.0 + 1.03 * ease((t - 0.25) / 1.1);
          putB(small, u.x, u.floatY + 0.48, u.z + 0.02, 0.62);
        }
      }
      if (was < 1.4 && t >= 1.4) {
        (sfx.pop || sfx.boing)();
        S.confetti(girl.x, TOP + 1.0, girl.z, ['#baf7ff', '#fffdf1', '#f4a6c4'], 18, S.starGeo, 2);
        big.visible = small.visible = false;
        // (on the icing: her floor height was still the one inside the hatch, and she dropped into the cake for a frame)
        girl.floatY = undefined;
        girl.y = TOP + 0.03;
        girl.poseName = null;
        girl.hopV = 2.2;
        if (u) {
          u.floatY = undefined;
          u.y = TOP + 0.03;
          u.hopV = 2;
        }
      }
      if (t > 2.0) {
        popT2 = -1;
        if (u) u.busy = false;
        S.stopPlay();
      }
    }
  };
  const popOut = () => {
    popT2 = 0;
    // (down in the hatch at once, before the picture comes back: put on top first, she dropped into it in plain view)
    girl.floatY = TOP - 1.0;
    const u = uni();
    if (u) u.floatY = TOP - 1.0;
    S.play(popToy);
  };

  const api = {
    shots: [],
    blow,
    tapDoor,
    state: () => ({
      found: gear.bearFound || 0,
      given: gear.bearSweets || 0,
      rainbow: !!gear.bearRainbow,
      open: +open.toFixed(2),
      prize: prize.g.visible ? [prize.x, prize.z] : null,
      ball: ballPh,
      ballAt: ball.g.visible ? [ball.x, ball.z] : null,
      carrying,
      blowing: blowT >= 0,
      blows,
      popping: popT2 >= 0,
      thinking: thinks.some(q => q.on())
    }),
    step(e) {
      const { dt, time } = e;
      // (his colour from the save, once and whenever the game was loaded again)
      const want = colourNow();
      if (synced !== want && !gummy.busy() && blowT < 0) {
        synced = want;
        if (gummy.colour() !== want) gummy.setColour(want);
      }
      for (const q of thinks) q.step(dt);
      const d = Math.hypot(girl.x - gummy.f.x, girl.z - gummy.f.z);
      // she comes near him the first time, and every while she stays: he thinks of what he is missing
      if (!gear.bearRainbow && S.where() === 'regenboog') {
        const was = near;
        near = d < 4.6;
        thinkT -= dt;
        if (near && !S.playing() && (!was || thinkT < 0)) {
          thinkT = 9;
          if (holding() < 0) showWant();
        }
        // his bubbles pop as soon as they are blown
        popT -= dt;
        if (popT < 0 && !gummy.busy() && d < 14) {
          popT = 3.2 + Math.random();
          popB = popB || soapBubble(S);
          popK = 0;
        }
      }
      if (popB && popK >= 0) {
        popK += dt;
        const [mx, my, mz] = gummy.mouth();
        putB(popB, mx + 0.15, my + popK * 0.35, mz + 0.1, 0.05 + 0.22 * ease(popK / 0.7));
        if (popK > 0.75) {
          popB.visible = false;
          popK = -1;
          if (d < 9) (sfx.pop || sfx.click)();
          S.confetti(mx + 0.15, my + 0.3, mz + 0.1, ['#fffdf1', '#baf7ff'], 4, undefined, 0.7);
        }
      }
      // the door opens once he is a rainbow bear (after a moment to see him so)
      if (ready >= 0) {
        ready -= dt;
        if (ready < 0) {
          sfx.door(1);
          sfx.chime();
          S.confetti(
            DOOR[0] + DV[0] * 0.3,
            1.2,
            DOOR[1] + DV[1] * 0.3,
            ['#E8505B', '#F2C14E', '#5DBB63', '#4FA3D8', '#9B72E8'],
            20,
            S.starGeo,
            2
          );
        }
      }
      const target = gear.bearRainbow && ready < 0 ? 1 : 0;
      if (blowT < 0) open += Math.max(-dt * 1.5, Math.min(dt * 1.2, target * 0.35 - open));
      hinge.rotation.y = -open * 1.5;

      // the prize: won in a game house (memory, xylophone or stamps), it hops out of that house's door once she is out
      const wins = Object.values(games).reduce((n, h) => n + (h.state().wins || 0), 0);
      if (wins > lastWins && !found(1) && !given(1))
        pending = Object.values(games).find(h => h.state().wins > 0) || null;
      lastWins = wins;
      if (pending && !document.getElementById('gamebook')) {
        const h = pending;
        pending = null;
        gear.bearFound = (gear.bearFound || 0) | 1;
        S.save();
        const [dx, dz] = W(h.places.door);
        prizeFrom = [dx, dz - 0.6];
        prizeAt = [dx + 0.7, dz + 0.5];
        prizeFly = 0;
        sfx.door(1);
      }
      if (found(1) && !given(1) && carrying !== 1 && holding() !== 0 && prizeFly < 0 && !prize.g.visible) {
        // (back where it was won, at a house door: from a save, or dropped for something else)
        const h = Object.values(games)[0],
          [dx, dz] = W(h.places.door);
        prizeAt = prizeAt || [dx + 0.7, dz + 0.5];
        [prize.x, prize.z] = prizeAt;
        prize.floatY = prize.y = S.heightAt(prize.x, prize.z) ?? 0;
        prize.g.visible = true;
      }
      if (prizeFly >= 0) {
        prizeFly += dt;
        const k = Math.min(1, prizeFly / 0.8),
          gy = S.heightAt(prizeAt[0], prizeAt[1]) ?? 0;
        prize.g.visible = true;
        prize.x = prizeFrom[0] + (prizeAt[0] - prizeFrom[0]) * k;
        prize.z = prizeFrom[1] + (prizeAt[1] - prizeFrom[1]) * k;
        prize.floatY = prize.y = gy + 0.3 + Math.sin(k * Math.PI) * 1.0 - 0.3 * k;
        if (k >= 1) {
          prizeFly = -1;
          sfx.hop();
          S.confetti(prize.x, gy + 0.3, prize.z, ['#E8505B', '#F59AA0', '#fbf5ea'], 10, S.starGeo, 1.4);
        }
      }
      if (prize.g.visible && prizeFly < 0)
        prize.floatY = prize.y = (S.heightAt(prize.x, prize.z) ?? 0) + 0.04 * (1 + Math.sin(time * 4));
      // walking into a sweet that lies about picks it up (one rule per thing: as a tap does)
      for (const [f, c, bit] of [
        [prize, 0, 1],
        [ball, 4, 2]
      ])
        if (
          f.g.visible &&
          !S.playing() &&
          girl.walking &&
          holding() < 0 &&
          Math.hypot(girl.x - f.x, girl.z - f.z) < 0.45 &&
          (f !== ball || ballPh === 'out')
        ) {
          f.g.visible = false;
          gummy.give(c);
          carrying = bit;
        }
      if (carrying && holding() < 0 && !gummy.busy()) carrying = 0; // (dropped for something else: it goes back to where it lay)

      // the gumball: the machine's first turn sends a big green one rolling off into the sprinkle heap
      const cranks = gumMachine.state().cranks;
      if (lastCranks === null) lastCranks = cranks;
      if (cranks > lastCranks && ballPh === 'in' && !found(2) && !given(2)) {
        gumMachine.big = true;
        ballPh = 'roll';
        ballT = -1.0; // (as the crank's turn ends)
      }
      lastCranks = cranks;
      if (ballPh === 'in' && found(2) && !given(2)) ballPh = 'out';
      if (ballPh === 'roll') {
        ballT += dt;
        if (ballT >= 0) {
          const k = Math.min(1, ballT / 1.6),
            e2 = 1 - (1 - k) * (1 - k);
          ball.g.visible = true;
          ball.x = CHUTE[0] + (BALLREST[0] - CHUTE[0]) * e2;
          ball.z = CHUTE[1] + (BALLREST[1] - CHUTE[1]) * e2;
          ball.floatY = ball.y = 0.05 + Math.abs(Math.sin(k * Math.PI * 3)) * 0.3 * (1 - k);
          ball.g.rotation.z = -k * 6;
          if (Math.floor((ballT - dt) * 3) !== Math.floor(ballT * 3)) sfx.tick ? sfx.tick() : sfx.click();
          if (k >= 1) {
            // it comes to rest in the open, with a twinkle
            ball.g.rotation.z = 0;
            ballPh = 'out';
            gear.bearFound = (gear.bearFound || 0) | 2;
            S.save();
            S.confetti(ball.x, 0.3, ball.z, ['#5DBB63', '#A6E3A0', '#fbf5ea'], 10, S.starGeo, 1.4);
          }
        }
      }
      // hidden in the heap: it peeks now and then (a green glint); a kick through the heap brings it out
      if (ballPh === 'hidden') {
        ballT += dt;
        if (Math.hypot(girl.x - HEAP[0], girl.z - HEAP[1]) < 0.75) {
          ballPh = 'pop';
          ballT = 0;
          gear.bearFound = (gear.bearFound || 0) | 2;
          S.save();
          sfx.boing();
        } else if (ballT % 6 > 5.6) {
          ball.g.visible = true;
          ball.x = HEAP[0] + 0.15;
          ball.z = HEAP[1] + 0.05;
          ball.floatY = ball.y = 0.02 + 0.1 * Math.sin(((ballT % 6) - 5.6) * 7.8);
        } else ball.g.visible = false;
      }
      if (ballPh === 'pop') {
        ballT += dt;
        const k = Math.min(1, ballT / 0.8);
        ball.g.visible = true;
        ball.x = HEAP[0] + (BALLREST[0] - HEAP[0]) * k;
        ball.z = HEAP[1] + (BALLREST[1] - HEAP[1]) * k;
        ball.floatY = ball.y = 0.05 + Math.sin(k * Math.PI) * 0.9;
        if (k >= 1) {
          ballPh = 'out';
          S.confetti(ball.x, 0.3, ball.z, ['#5DBB63', '#A6E3A0', '#fbf5ea'], 10, S.starGeo, 1.4);
        }
      }
      if (ballPh === 'out' && !given(2) && carrying !== 2 && holding() !== 4 && !ball.g.visible) {
        [ball.x, ball.z] = BALLREST;
        ball.g.visible = true;
      }
      if (ballPh === 'out' && ball.g.visible) ball.floatY = ball.y = 0.04 * (1 + Math.sin(time * 4 + 1));
      if (given(2)) {
        ballPh = 'given';
        if (carrying !== 2) ball.g.visible = false;
      }
      if (given(1) && carrying !== 1) prize.g.visible = false;
    }
  };
  return api;
}
