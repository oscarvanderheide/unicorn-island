// The way up the candy town's cake (Oscar, 2026-12-18: "to get to the top of the cake, i like the idea of the large gummy
// bear and bubbles and we need to do something before we can go to the top with the bubble ... maybe like an entrance at
// the bottom into the cake and the bubble as an elevator to the top"; the task, his pick: a sweet from each quarter).
//   the bear      pale and weak in his lemonade inside the cake (set-taart.js since 2026-12-18; he sat by its door): the
//                 bubbles he blows pop at once, and he thinks of what he is missing, a gummy sweet and a gumball. Out here a
//                 bubble now and then floats out of the cake's open arch and pops: someone is in there
//   the sweets    a gummy sweet hops out of a game house's door when she has won a game in it (the games quarter); the first
//                 gumball the machine turns out is a big green one, twice the others' size, that rolls out a few steps
//                 and lies there (until 2026-12-18 it rolled off into the sprinkle heap and hid: Oscar never saw it). She carries
//                 each in to him and he gobbles it up (gummy.js): red, then with both a rainbow bear
//   the arch      an open arch in the cake's foot (it had a biscuit door, shut until he was a rainbow bear): she walks in
//   inside        the cake's hollow inside (set-taart.js): a rainbow bear, a tap on him and he blows a bubble round her and
//                 her baby, and it rises past the layers; every time she goes in and taps him, up again
//   the top       a cut to the top: they emerge one at a time through the hatch in the icing
// gear.bearFound (bits: 1 the prize won, 2 the gumball found), gear.bearSweets (bits: given to him), gear.bearRainbow
import { THREE, paper, slab, card, circlePts, whiteEdge } from './kit.js';
import { GUMSWEET } from './gummy.js';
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

/** between the town (this file) and the cake's inside (set-taart.js), where the bear sits since 2026-12-18 (Oscar: "the
 *  cake should not have a door but always be open. inside, the gummy bear should be"): the bear and his options, built
 *  there; what he has had and wants, worked out here. Both sets are built together, so each finds the other's half at play */
export const cakeLink = { bearO: { bowl: false, pale: true, hug: false, rx: 1.6, rz: 0.95 }, gummy: null };
/** what the pale bear is missing, in a thought bubble: the gummy sweet and the gumball. Frame: which are still missing
 *  (0 both, 1 the gumball only, 2 the sweet only) */
export const WANT = {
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
    { hill, games, gumMachine, sprinkleAt } = o,
    bearO = cakeLink.bearO,
    G = () => cakeLink.gummy,
    [ox, oz] = S.at([0, 0]),
    W = ([x, z]) => [x + ox, z + oz];
  const TOP = hill.TOP,
    [cx, , cz] = hill.top,
    DOOR = W(o.door), // (the door's middle on the cake's side, the world's measure)
    // (which way the door faces, out from the cake: on its south-west side, beside the bear, so the mama film's second half
    // on the lawn south of the cake has the ground in front of the cake to itself)
    DV = o.dir || [0, 1],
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
  // (always open: no door in it since 2026-12-18; the bear is inside)
  const dark = card(arch(1.08, 1.2), 0.01, paper('#4a2a30'));
  dark.position.set(0, 0, 0.02);
  dg.add(dark);
  const frame = card(arch(1.32, 1.34), 0.02, paper('#f6e3c0'), whiteEdge, [arch(1.08, 1.2)]);
  frame.position.set(0, 0, 0.03);
  dg.add(frame);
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
  // the doors: the cake's foot to its inside (set-taart.js), walked through; the top's hatch, where she comes out up there,
  // by the bubble only
  S.door(
    'taart',
    [o.door[0] - 0.55, o.door[1] - 0.55, o.door[0] + 0.55, o.door[1] + 0.55],
    [o.door[0] + DV[0] * 0.9, o.door[1] + DV[1] * 0.9],
    [-DV[0], -DV[1]]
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
  // It turns about the middle of its disc, which stands RISE above the ground (Oscar, 2026-12-19: "when i get green ball
  // out of the gumball machine, it sort of enters into the ground which is weird": it turned about the card's foot as it
  // rolled, so half of every turn went under the ground). The disc's middle is 0.4 of the card up (gummy.js SWEET frame 4,
  // E(35, 48, 26, 26) on 70 x 80), its radius 0.325 of it; the card hangs from that middle
  ball.mesh.position.y = -0.4 * ball.H;
  const RISE = 0.325 * ball.H * 2.5,
    lay = (x, z, up = 0) => (ball.floatY = ball.y = (S.heightAt(x, z) ?? 0) + RISE + up);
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
  const holding = () => (G() ? G().holding() : -1);
  const pick = (f, c, bit) => {
    if (S.playing() || holding() >= 0) return;
    S.walkThen(
      f.x + 0.35,
      f.z + 0.3,
      () => {
        if (S.playing() || !f.g.visible) return;
        f.g.visible = false;
        G()?.give(c);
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
    if (gear.bearSweets === 3 && !gear.bearRainbow) gear.bearRainbow = true;
    S.save();
  };
  const colourNow = () => (gear.bearRainbow ? 3 : given(1) && given(2) ? 3 : given(1) ? 0 : given(2) ? 1 : 4);
  cakeLink.colourNow = colourNow;
  cakeLink.wants = () => (!given(1) && !given(2) ? 0 : given(1) ? 1 : 2);

  /* ---------------- the arch: a tap on the cake's foot takes her in ---------------- */
  // (before he is a rainbow bear, now and then a bubble floats out of the arch and pops: someone is in there)
  let hintT = 2,
    hintB = null,
    hintK = -1;
  const tapDoor = () => {
    // (up on the top a tap on the cake is nothing: the slide is the way down)
    if (S.playing() || hill.onTop(girl.x, girl.z)) return;
    S.walkThen(hill.doorIn[0], hill.doorIn[1], () => {}, 0.2);
  };
  S.tap(frame, tapDoor, 'taartdeur');
  S.tap(dark, tapDoor);
  S.tap(hill.body, tapDoor, 'taart');
  hill.below = tapDoor; // (a tap on the slide from below: the way up is the door)

  /* ---------------- on the top: out of the hatch, one at a time ---------------- */
  const uni = () => (S.uni && !S.uni.away ? S.uni : null);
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
        k = ease(t / 0.72);
      // The bubbles stay indoors. She steps aside before the baby follows.
      if (t < 1.6) {
        const clear = ease((t - 0.58) / 0.6);
        girl.x = HATCH[0] - 0.5 * clear;
        girl.z = HATCH[1] + 0.05 + 0.46 * clear;
        girl.floatY = TOP - 1.0 + 1.03 * k + 0.15 * Math.sin(Math.PI * clear);
        girl.poseName = k < 1 ? 'up' : null;
        girl.view = 'front';
        if (u) {
          const after = ease((t - 0.75) / 0.8);
          u.busy = true;
          u.x = HATCH[0] + 0.48 * after;
          u.z = HATCH[1] + 0.35 * after;
          u.floatY = TOP - 1 + 1.03 * after;
        }
      }
      if (was < 1.6 && t >= 1.6) {
        sfx.hop();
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
    blow: () => cakeLink.blow?.(),
    tapDoor,
    state: () => ({
      found: gear.bearFound || 0,
      given: gear.bearSweets || 0,
      rainbow: !!gear.bearRainbow,
      open: 1,
      prize: prize.g.visible ? [prize.x, prize.z] : null,
      ball: ballPh,
      ballAt: ball.g.visible ? [ball.x, ball.z] : null,
      carrying,
      blowing: !!cakeLink.state?.().blowing,
      blows: cakeLink.state?.().blows || 0,
      popping: popT2 >= 0,
      thinking: !!cakeLink.state?.().thinking
    }),
    step(e) {
      const { dt, time } = e;
      // a bubble out of the arch now and then, before he is a rainbow bear: someone is in there
      if (!gear.bearRainbow) {
        hintT -= dt;
        if (hintT < 0 && hintK < 0 && Math.hypot(girl.x - DOOR[0], girl.z - DOOR[1]) < 16) {
          hintT = 3.5 + Math.random() * 2;
          hintB = hintB || soapBubble(S);
          hintK = 0;
        }
      }
      if (hintK >= 0) {
        hintK += dt;
        const k = hintK / 1.6;
        putB(
          hintB,
          DOOR[0] + DV[0] * (0.2 + k * 0.9) + Math.sin(hintK * 3) * 0.08,
          (o.y || 0) + 0.6 + k * 1.3,
          DOOR[1] + DV[1] * (0.2 + k * 0.9),
          0.06 + 0.12 * ease(k * 2)
        );
        if (k >= 1) {
          hintB.visible = false;
          hintK = -1;
          if (Math.hypot(girl.x - DOOR[0], girl.z - DOOR[1]) < 8) (sfx.pop || sfx.click)();
          S.confetti(hintB.position.x + ox, hintB.position.y + 0.1, hintB.position.z + oz, ['#fffdf1', '#baf7ff'], 4, undefined, 0.7);
        }
      }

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
          G()?.give(c);
          carrying = bit;
        }
      if (carrying && holding() < 0 && !G()?.busy()) carrying = 0; // (dropped for something else: it goes back to where it lay)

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
          lay(ball.x, ball.z, Math.abs(Math.sin(k * Math.PI * 3)) * 0.3 * (1 - k));
          ball.lean = ball.g.rotation.z = -k * 6;
          if (Math.floor((ballT - dt) * 3) !== Math.floor(ballT * 3)) sfx.tick ? sfx.tick() : sfx.click();
          if (k >= 1) {
            // it comes to rest in the open, with a twinkle
            ball.lean = ball.g.rotation.z = 0;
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
          lay(ball.x, ball.z, 0.1 * Math.sin(((ballT % 6) - 5.6) * 7.8) - RISE * 0.6);
        } else ball.g.visible = false;
      }
      if (ballPh === 'pop') {
        ballT += dt;
        const k = Math.min(1, ballT / 0.8);
        ball.g.visible = true;
        ball.x = HEAP[0] + (BALLREST[0] - HEAP[0]) * k;
        ball.z = HEAP[1] + (BALLREST[1] - HEAP[1]) * k;
        lay(ball.x, ball.z, Math.sin(k * Math.PI) * 0.9);
        if (k >= 1) {
          ballPh = 'out';
          S.confetti(ball.x, 0.3, ball.z, ['#5DBB63', '#A6E3A0', '#fbf5ea'], 10, S.starGeo, 1.4);
        }
      }
      if (ballPh === 'out' && !given(2) && carrying !== 2 && holding() !== 4 && !ball.g.visible) {
        [ball.x, ball.z] = BALLREST;
        ball.g.visible = true;
      }
      if (ballPh === 'out' && ball.g.visible) lay(ball.x, ball.z, 0.04 * (1 + Math.sin(time * 4 + 1)));
      if (given(2)) {
        ballPh = 'given';
        if (carrying !== 2) ball.g.visible = false;
      }
      if (given(1) && carrying !== 1) prize.g.visible = false;
    }
  };
  return api;
}
