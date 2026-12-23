// Two village children on the playground's sand (docs/islands/dorp-v3-plan.md, "Playground"). The girl builds a sand
// castle: she digs beside her, turns and throws it on the heap until it stands tall with its flag, cheers, sits down to pat
// it smooth, and then, as children do, jumps on it and starts again. The boy makes towers with his bucket: fills it by hand,
// turns it over, pats its bottom, lifts it, and there it stands; and down it comes. He looks at that, and starts again; every
// third one holds for a while. He rolls the ball back when it comes near. Each keeps to their own game (Oscar, 2026-12-21:
// they traded places, which looked "very unnatural"). She can run over the heap or a tower: it goes flat, and they start
// again, and a tap on the flat heap has her help.
// A tap on a child (docs/islands/dorp-characters-plan.md, round 3):
//   the girl   digs herself a hole, down and down until only sand flies out; then up she pops with a bone, a teapot or a very
//              surprised mole on her head, by turns. It all goes back in, and the hole closes. The bone is for the dog, if it is with
//              the sister: a proud round with it, and it buries it again itself.
//   the boy    by turns: puts his bucket on his head and is a robot: stiff steps, bleep, bleep, over to the heap, and flat on
//              his face into it (a tap on the way goes bonk, and he has to think which way he was going); and goes down the
//              slide, arms up, onto his bottom in the sand (Oscar, 2026-12-23: "an additional interaction instead" of all day
//              long). A tap on the bucket is always the robot.
// They are the sisters' own paper doll in another look (kids.js, the mirror's looks: skin, hair, a boy's shirt), so they
// are cut by the same scissors and need no drawing of their own.
// Never in the way: they keep to the open front of the sand (out of the swing's arc, the slide's run out and the seesaw's
// seats), the one who goes for the ball stands back for the dog, and nothing waits on them.
import { THREE, paper } from './kit.js';
import { drawKid, kidPoints, DIGS, SCOOPS } from './kids.js';
import { WALK } from './cut.js';
import { glued } from './gifts.js';
import { PLEIN } from './pleincards.js';

const SIT = WALK + 1,
  // the spade's strokes (kids.js): push it in, take a load, lift it, throw it; and both arms up
  STROKE = ['pressSpade', 'scoop', 'liftSpade', 'toss'],
  DIG = SIT + 1,
  CHEER = DIG + STROKE.length,
  EXTRA = [...STROKE, 'up'],
  // the robot's four stiff steps, his arms straight out: feet together, one far out, together, the other. His curls are
  // squashed flat under the bucket, so that nothing of his head sticks out (Oscar, 2026-12-23)
  ROBOT = CHEER + 1,
  STEPS = [1, 4, 7, 10],
  // the bucket gone, flat on the sand, his arms still out; her digging; his hands in the sand; down the slide; hm
  FLAT = ROBOT + STEPS.length,
  SHOVEL = FLAT + 1,
  SCOOP = SHOVEL + DIGS.length,
  WHEE = SCOOP + SCOOPS.length,
  THINK = WHEE + 1,
  drawing = f =>
    f >= THINK
      ? ['think', 0]
      : f >= WHEE
        ? ['whee', 0]
        : f >= SCOOP
          ? ['schep', f - SCOOP]
          : f >= SHOVEL
            ? ['dig', f - SHOVEL]
            : f >= FLAT
              ? ['stijf', STEPS[0]]
              : f >= ROBOT
                ? ['stijf', STEPS[f - ROBOT]]
                : f === SIT
                  ? ['sit', 0]
                  : f > SIT
                    ? [EXTRA[f - DIG], 0]
                    : f
                      ? ['walk', f]
                      : ['stand', 0],
  pose = f => drawing(f)[0],
  leg = f => drawing(f)[1];
// How long each drawing of her digging is held, in seconds: a slow push, a heave, a wait with the load, and a quick throw
const HELD = [0.14, 0.12, 0.07, 0.2, 0.22, 0.14, 0.13, 0.16, 0.22, 0.07, 0.08, 0.2, 0.13, 0.28],
  THROWS = 10; // (the drawing in which the load leaves the blade)
const FINDS = ['bot', 'theepot', 'mol'];
/** a child's card: drawing 0 stands, 1..WALK walk, WALK + 1 sits on the ground, then the spade's strokes and a cheer */
const child = (look, size) => ({
  w: 200,
  h: 240,
  draw: (g, f) =>
    drawKid(g, 'anna', {
      pose: pose(f),
      f: leg(f),
      look: f >= ROBOT && f < FLAT ? { ...look, style: 'kort' } : look
    }),
  frames: THINK + 1,
  // (their drawings are turned over here, not by the walk of the sisters)
  still: true,
  size
});
const CARDS = [
  child({ skin: 'perzik', hair: 'rood', style: 'twee' }, 1.0), // at the heap
  child({ skin: 'bruin', hair: 'zwart', style: 'krul', body: 'jongen' }, 1.08) // by the ball and the slide
];

/** o: { mound: [x, z] where the heap of sand is, stand: [x, z] where the other child stands, y, ball (dog.js), dog (dog.js),
 *  sand: the sand's paper } */
export function sandKids(S, o) {
  const [ox, oz] = S.at([0, 0]),
    M = [o.mound[0] + ox, o.mound[1] + oz],
    // (who pats it sits a step to its left, as we look; who waits stands off to the right)
    SPOTS = [
      [M[0] - 0.62, M[1] + 0.04],
      [o.stand[0] + ox, o.stand[1] + oz]
    ],
    sitDown = f => (1 - (kidPoints('anna', 'side', 'sit').seat[1] + 4) / 240) * f.H;
  // (nobody walks into a child where it sits or stands: its two spots are solid, and theirs to be in)
  [[o.mound[0] - 0.62, o.mound[1] + 0.04], o.stand].forEach(([x, z]) =>
    S.solid({ x, z, r: 0.3, of: ['zandkind1', 'zandkind2'] })
  );
  const kids = CARDS.map((c, i) => {
    const f = S.figure('zandkind' + (i + 1), c);
    f.x = SPOTS[i][0];
    f.z = SPOTS[i][1];
    f.face = i ? -1 : 1;
    return { f, i, at: i, walk: 0, hello: 0, shown: -1 };
  });
  // the mound: a low heap of folded sand paper with a little paper flag in its top
  const heap = new THREE.Group();
  heap.position.set(o.mound[0], o.y, o.mound[1]);
  heap.userData.live = true;
  S.root.add(heap);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.36, 7), o.sand || paper('#e6cf9c'));
  cone.geometry.translate(0, 0.18, 0);
  cone.castShadow = cone.receiveShadow = true;
  heap.add(cone);
  const stick = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.3, 0.025), paper('#8d6a48'));
  stick.position.y = 0.48;
  heap.add(stick);
  const flag = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.12, 0.012), paper('#f4a6c4'));
  flag.position.set(0.11, 0.57, 0);
  heap.add(flag);
  // her spade: a wooden shaft with a red grip and blade, held where her two hands are on each stroke
  const spade = new THREE.Group();
  spade.userData.live = true;
  S.root.add(spade);
  {
    const part = (w, h, col, y) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.03), paper(col));
      m.position.y = y;
      m.castShadow = true;
      spade.add(m);
    };
    part(0.035, 0.36, '#8d6a48', 0.18);
    part(0.13, 0.035, '#d9574f', 0);
    part(0.14, 0.17, '#d9574f', 0.43);
  }
  // the load on its blade, and the same sand on its way to the heap
  const lump = (parent, size) => {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(size, 0), o.sand || paper('#e6cf9c'));
    m.castShadow = true;
    m.visible = false;
    m.userData.live = true;
    parent.add(m);
    return m;
  };
  const load = lump(spade, 0.1),
    clod = lump(S.root, 0.09);
  load.position.set(0, 0.42, 0.03);
  load.scale.set(0.55, 0.95, 0.75);
  let thrown = null; // the clod in the air: { t, from }
  // (put there from the start: nobody here moves while she is far off, and until she had been near the sand it stood at the
  // world's middle, beside the fountain on the square: Oscar, 2026-12-23)
  const spadeRests = () => {
    spade.position.set(o.mound[0] + 0.5, o.y + 0.4, o.mound[1] - 0.15);
    spade.rotation.set(0, 0, Math.PI - 0.2);
  };
  spadeRests();
  // the sand she has thrown up in front of her hole, and what she finds in it
  const thing = (name, spec, by) => {
    const c = S.figure('zand-' + name, spec);
    c.thing = true;
    c.g.visible = false;
    c.with = by;
    return c;
  };
  const rim = thing('rand', PLEIN.zandrand, kids[0].f),
    finds = Object.fromEntries(FINDS.map(n => [n, thing(n, PLEIN[n], kids[0].f)]));
  rim.x = SPOTS[0][0];
  rim.z = SPOTS[0][1] + 0.13;
  // the boy's bucket stands behind him in the sand; on his head it is a card on his own card
  const PAIL = [SPOTS[1][0] + 0.47, SPOTS[1][1] + 0.03],
    pail = thing('emmer', PLEIN.emmer, kids[1].f),
    helmet = glued(
      kids[1].f,
      fr => {
        const p = kidPoints('anna', 'side', pose(fr), leg(fr)).top;
        return [p[0], p[1] + 94];
      },
      PLEIN.emmer.size,
      [0.5, 0.8],
      0,
      0.022 // (over whatever he wears on his head)
    );
  S.solid({ x: PAIL[0] - ox, z: PAIL[1] - oz, r: 0.15, of: ['zandkind2', 'zand-emmer'] });
  pail.g.visible = true;
  [pail.x, pail.z] = PAIL;
  pail.y = pail.floatY = o.y;
  const tower = thing('toren', PLEIN.zandtoren, kids[1].f);
  tower.x = PAIL[0];
  tower.z = PAIL[1] - 0.012;
  tower.y = tower.floatY = o.y;
  /** the bucket at (x, z), its underside `h` above the sand, turned over by k (0 upright, 1 upside down) round its own middle */
  let turned = 0,
    raised = 0;
  const PH = PLEIN.emmer.size,
    setPail = (x, z, h, k) => {
      turned = k;
      raised = h;
      // (upside down it is a drawing of its own, its handle fallen the other way)
      pail.setFrame(k >= 1 ? 2 : 0);
      pail.lean = k * Math.PI;
      pail.x = x + (Math.sin(k * Math.PI) * PH) / 2;
      pail.z = z;
      pail.y = pail.floatY = o.y + h + ((1 - Math.cos(k * Math.PI)) * PH) / 2 - 0.05 * k;
    };
  // the boy at his towers: { ph, t }; and the tower that stands or comes down: { t, falls }
  let build = null,
    stands = null,
    towers = 0;
  let up = 0.3,
    hole = null, // the girl in her hole: { ph: 'down' | 'up' | 'dog' | 'back' | 'out' | 'close', t, find }
    wantHole = false,
    holes = 0,
    robot = null, // the boy with his bucket on: { ph: 'to' | 'on' | 'walk' | 'fall' | 'lie' | 'sit' | 'home', t }
    // (what a tap asked of him: 'robot' or 'slide'; `turn` counts them: they take turns)
    want = null,
    turn = 0,
    bonks = 0,
    robots = 0,
    job = 'dig', // what she is at: 'dig', 'cheer', 'pat', 'jump' (on it), 'away' (back to her place), 'hole'
    jt = 0,
    stroke = 0,
    pats = 0,
    flats = 0,
    helped = 0,
    dig = 0, // her digging: which drawing, for how long already, and how many loads since she last patted the heap
    digT = 0,
    loads = 0,
    side = -1,
    wag = 0,
    ballWait = 0,
    fetch = false,
    // (the ball as it lay when they came: only one that somebody has kicked since is rolled back)
    seen = o.ball ? o.ball.kicks : 0,
    clock = 0,
    // the slide: up its ladder and down its chute, once a tap. null, or
    // { ph: 'to' | 'climb' | 'sit' | 'whoosh' | 'bump' | 'back' | 'home', t }
    ride = null,
    rides = 0;
  const SL = o.slide ? { x: o.slide[0] + ox, z: o.slide[1] + oz, TOP: 1.25, X0: 0.9, X1: 2.95, Y1: 0.2 } : null,
    ground = f => {
      f.y = o.y;
      f.floatY = undefined;
    },
    aloft = (f, h) => {
      f.floatY = f.y = o.y + h;
    };
  const [D, R] = kids,
    start = what => {
      job = what;
      jt = 0;
      dig = digT = loads = 0;
      load.visible = false;
    };
  // What they do by themselves is heard only from close by, softly, and fades as she walks off: whole within two steps,
  // nothing from five and a half (Oscar, 2026-12-22: her digging was heard "throughout the entire island its driving me
  // insane"). What she does herself (runs over the heap, helps, taps a child) sounds as everything else does.
  const heard = (f, name, v) => {
    const k = Math.min(1, (5.5 - Math.hypot(S.girl.x - f.x, S.girl.z - f.z)) / 3.5);
    if (k > 0) S.sfx[name](v * k);
  };
  const SAND = ['#e6cf9c', '#f1dfb4', '#d9bf87'];
  const flatten = quiet => {
    up = 0.12;
    flats++;
    if (!quiet) S.sfx.thud();
    S.confetti(M[0], o.y + 0.2, M[1], SAND, 12, S.circleGeo, 1.6);
    // (the builder looks up, a little hop: oh! and then sets to it again)
    // (down her hole she has not seen a thing)
    if (hole) return;
    D.f.hopV = 2.2;
    start('away');
  };
  const patOnce = (by, hers) => {
    up = Math.min(1, up + by);
    pats++;
    if (hers) S.sfx.thud(0.6);
    else heard(D.f, 'thud', 0.25);
    S.confetti(M[0], o.y + 0.1 + up * 0.3, M[1], ['#e6cf9c', '#f1dfb4'], 3, S.circleGeo, 0.5);
  };
  // a tap on the mound when it lies flat: she comes and helps pat it up
  S.tap(heap, () => {
    if (up > 0.9) {
      // (whole: a pat on it, and its flag wags)
      S.sfx.pop();
      wag = 0.5;
      return;
    }
    S.walkThen(
      M[0] + 0.7,
      M[1] + 0.12,
      () => {
        helped++;
        patOnce(0.45, true);
        S.girl.hopV = 1.6;
      },
      0.35
    );
  });
  D.f.onTap = () => {
    if (!hole) wantHole = true;
    else if (hole.ph === 'up' || hole.ph === 'dog') {
      // (a giggle, and a puff of sand)
      S.confetti(D.f.x, o.y + 0.25, D.f.z + 0.1, SAND, 5, S.circleGeo, 1.2);
      S.sfx.pop();
    }
  };
  const nearLadder = () => Math.hypot(S.girl.x - SL.x, S.girl.z - SL.z) < 1.6;
  const tapBoy = bucket => {
    if (robot) {
      if (robot.ph === 'walk' && !(robot.bonk > 0)) {
        robot.bonk = 1.5;
        bonks++;
        S.sfx.bonk();
      }
    } else if (ride) {
      // (on his way: a laugh)
      if (bucket) want = 'robot';
      else heard(R.f, 'giggle', 0.8);
    } else if (!want) {
      // (is she at the ladder herself, he does the robot, and the slide the next time)
      want = bucket || turn % 2 === 0 || !SL || nearLadder() || S.playing() ? 'robot' : 'slide';
      if (want === 'slide' || !bucket) turn = want === 'slide' ? 0 : 1;
    }
  };
  R.f.onTap = () => tapBoy(false);
  pail.onTap = () => tapBoy(true);
  /** down it comes, by itself or because she ran through it */
  const topple = () => {
    if (!stands || stands.falls) return;
    stands = { t: 0, falls: true };
    heard(tower, 'rustle', 0.6);
  };
  tower.onTap = topple;
  const at = (c, x, y, z) => {
      c.x = x;
      c.z = z;
      c.y = c.floatY = y;
    },
    /** c in a bow from where it was to (x, y, z), k from 0 to 1 */
    bow = (c, from, x, y, z, k, high) =>
      at(
        c,
        from[0] + (x - from[0]) * k,
        from[1] + (y - from[1]) * k + Math.sin(k * Math.PI) * high,
        from[2] + (z - from[2]) * k
      ),
    pos = c => [c.x, c.y, c.z];
  /** the bone is the dog's, when it is about with her: it takes it out of her hands, runs a proud round, and buries it again */
  const callDog = it => {
    const dog = o.dog;
    if (!dog || !dog.f.follows || Math.hypot(dog.f.x - D.f.x, dog.f.z - D.f.z) > 8) return false;
    // (round the open front of the sand, clear of the heap)
    const ROUND = [
      [-1.0, 0.75],
      [0.9, 1.35],
      [2.0, 0.9],
      [0.5, 1.2],
      [-0.52, 0.3]
    ];
    let leg = -1,
      took = null,
      wt = 0;
    return dog.errand({
      name: 'bot',
      food: true,
      secs: 16,
      step(dt, h) {
        if (!hole) return true;
        wt += dt;
        if (leg < 0) {
          if (!took) {
            if (!h.run(D.f.x - 0.72, D.f.z + 0.14, 3, 0.15)) return false;
            h.f.face = 1;
            took = { t: 0, from: pos(it) };
            h.bark();
          }
          took.t += dt;
          const k = Math.min(1, took.t / 0.45),
            m = h.f.point([165, 88]);
          h.f.face = 1;
          bow(it, took.from, m.x, m.y - 0.08, m.z + 0.03, k, 0.12);
          if (k >= 1) {
            it.g.visible = false;
            it.lean = 0;
            h.hold('bot', PLEIN.bot);
            leg = 0;
          }
          return false;
        }
        const [x, z] = ROUND[leg];
        if (h.run(D.f.x + x, D.f.z + z, 3.2, 0.25)) leg++;
        if (leg < ROUND.length) return false;
        // over the edge, and in it goes
        h.f.face = 1;
        const m = h.f.point([165, 88]);
        h.hold(null);
        at(it, m.x, m.y - 0.08, m.z + 0.03);
        it.g.visible = true;
        return true;
      },
      end() {
        // (called away with it: it lets it fall, and she tidies it up)
        if (!hole) return;
        if (!it.g.visible) {
          const m = dog.f.point([165, 88]);
          at(it, m.x, m.y - 0.08, m.z + 0.03);
          it.g.visible = true;
        }
        hole = { ...hole, ph: 'back', t: 0, from: pos(it) };
      }
    });
  };
  // (beside her face, not before it)
  const held = f => {
    const p = f.point(kidPoints('anna', 'side', 'up').hold);
    p.x += 0.17 * f.face;
    p.y += 0.06;
    return p;
  };
  /** the girl in her hole */
  const digging = dt => {
    const f = D.f,
      h = hole,
      it = finds[h.find],
      was = h.t;
    h.t += dt;
    const t = h.t,
      past = s => t >= s && was < s,
      next = ph => {
        hole.ph = ph;
        hole.t = 0;
      },
      POP = f.H * 0.2;
    f.face = 1;
    if (h.ph === 'down') {
      // stroke after stroke, a step deeper with each load; then nothing to be seen of her but the sand that flies
      const k = Math.floor(t / 0.16);
      if (k !== Math.floor(was / 0.16)) {
        stroke = k % STROKE.length;
        if (stroke === 1) heard(f, 'rustle', 0.4);
        if (stroke === 3) {
          h.deep = Math.min(1.12, h.deep + 0.23);
          S.confetti(f.x - 0.05, o.y + 0.2, f.z + 0.08, SAND, 9, S.circleGeo, 2.6);
        }
      }
      h.sink += (h.deep * f.H - h.sink) * Math.min(1, dt * 12);
      rim.g.visible = true;
      rim.g.scale.setScalar(Math.min(1, 0.15 + h.deep * 0.8));
      if (t > 4.6) next('wait');
    } else if (h.ph === 'wait') {
      // (quite still, a moment)
      if (t > 0.7) {
        next('up');
        heard(f, 'thud', 0.7);
        S.confetti(f.x, o.y + 0.2, f.z + 0.1, SAND, 14, S.circleGeo, 2.4);
        it.g.visible = true;
        it.lean = 0;
        it.setFrame(0);
      }
    } else if (h.ph === 'up') {
      h.sink += (POP - h.sink) * Math.min(1, dt * 11);
      if (h.find === 'mol') {
        // on her head it sits, its eyes screwed up against the light; they open; oh! and back down it dives
        const p = f.point(kidPoints('anna', 'side', 'stand').top);
        at(it, p.x, p.y - 0.05, p.z + 0.02);
        if (past(1.3)) {
          it.setFrame(1);
          heard(f, 'yip', 0.7);
        }
        if (t > 1.3 && t < 1.7) it.y = it.floatY = p.y - 0.05 + Math.sin(((t - 1.3) / 0.4) * Math.PI) * 0.1;
        if (t > 2.7) {
          it.setFrame(2);
          hole.from = pos(it);
          next('back');
        }
      } else {
        const p = held(f);
        at(it, p.x, p.y - 0.04, p.z + 0.03);
        if (h.find === 'theepot') {
          // (she pours: sand)
          if (past(1.1)) {
            it.setFrame(1);
            heard(f, 'rustle', 0.5);
          }
          if (t > 1.2 && t < 2.3 && Math.floor(t * 12) !== Math.floor(was * 12))
            S.confetti(p.x + 0.2, p.y + 0.02, p.z + 0.08, SAND, 2, S.circleGeo, 0.3);
          if (t > 2.6) it.setFrame(0);
        } else {
          it.lean = Math.sin(t * 7) * 0.12;
          if (past(0.9) && callDog(it)) {
            it.lean = 0;
            return next('dog');
          }
        }
        if (t > 3) {
          hole.from = pos(it);
          next('back');
        }
      }
    } else if (h.ph === 'dog') {
      // (she watches where it goes with it)
      const d = o.dog.f;
      if (!it.g.visible || Math.hypot(d.x - f.x, d.z - f.z) > 1.2) f.face = Math.sign(d.x - f.x) || 1;
      else {
        const p = held(f);
        if (Math.hypot(d.x - f.x, d.z - f.z) > 0.95) at(it, p.x, p.y - 0.04, p.z + 0.03);
      }
      // (never kept waiting for ever: the errand has its own time, this is behind it)
      if (t > 20) {
        hole.from = pos(it);
        next('back');
      }
    } else if (h.ph === 'back') {
      // down into the hole with it, behind the edge
      const k = Math.min(1, t / 0.5);
      bow(it, h.from, f.x + 0.12, o.y - 0.5, f.z + 0.05, k, 0.25);
      it.lean = 0;
      if (k >= 1) {
        it.g.visible = false;
        heard(f, 'thud', 0.4);
        next('out');
      }
    } else if (h.ph === 'out') {
      if (past(0.35)) f.hopV = 2.6;
      if (t > 0.35) h.sink += (0 - h.sink) * Math.min(1, dt * 9);
      if (t > 1.1) next('close');
    } else {
      // and with a pat and a stamp it is only sand again
      h.sink = 0;
      if (past(0.3) || past(0.8)) {
        f.hopV = 1.6;
        heard(f, 'thud', 0.4);
        S.confetti(f.x, o.y + 0.1, f.z + 0.15, SAND, 5, S.circleGeo, 0.8);
      }
      rim.g.scale.setScalar(Math.max(0.05, 1 - Math.max(0, t - 0.25) * 1.2));
      if (t > 1.1) {
        rim.g.visible = false;
        hole = null;
        start('dig');
      }
    }
  };
  const walkTo = (k, tx, tz, dt, speed = 1.25) => {
    const f = k.f,
      dx = tx - f.x,
      dz = tz - f.z,
      d = Math.hypot(dx, dz);
    if (d < 0.05) return true;
    const st = Math.min(d, speed * dt);
    f.x += (dx / d) * st;
    f.z += (dz / d) * st;
    if (Math.abs(dx) > 0.03) f.face = Math.sign(dx);
    k.walk += st;
    k.moved = true;
    return false;
  };
  /** the boy, a robot */
  const marching = dt => {
    const f = R.f,
      r = robot,
      g = S.girl,
      was = r.t;
    r.t += dt;
    const t = r.t,
      past = s => t >= s && was < s,
      next = (ph, more) => {
        robot = { bleeps: r.bleeps, ...more, ph, t: 0 };
      },
      // (beside the heap, where he lets himself fall; and room for whoever stands on it)
      FROM = [M[0] + 1.0, M[1] + 0.1],
      onIt = () =>
        Math.hypot(g.x - M[0], g.z - M[1]) < 0.9 ||
        job === 'jump' ||
        (S.uni && !S.uni.away && Math.hypot(S.uni.x - M[0], S.uni.z - M[1]) < 0.7);
    // whoever is about ahead of him: the nearest way past that is clear of them all, before them or behind them (z), or null
    const lane = dir => {
      const all = [
          g,
          S.uni && !S.uni.away ? S.uni : null,
          o.dog && o.dog.f,
          o.ball && !o.ball.held ? o.ball : null
        ].filter(w => w && (w.x - f.x) * dir > -0.6 && (w.x - f.x) * dir < 1.5),
        clear = (z, room) => all.every(w => Math.abs(w.z - z) > room);
      if (!all.length) return null;
      if (clear(f.z, 0.76)) return f.z;
      let best = null;
      for (let z = SPOTS[1][1] - 0.9; z <= SPOTS[1][1] + 1.75; z += 0.05)
        if (clear(z, 0.82) && (best === null || Math.abs(z - f.z) < Math.abs(best - f.z))) best = z;
      return best ?? f.z;
    };
    if (r.ph === 'to') {
      if (walkTo(R, SPOTS[1][0], SPOTS[1][1], dt, 1.5)) next('take');
    } else if (r.ph === 'take') {
      // he turns to it, up it comes, and over his head
      f.face = 1;
      if (t > 0.35) {
        const k = Math.min(1, (t - 0.35) / 0.6),
          from = (r.from ||= [pail.x, raised, turned]),
          mix = (a, b) => a + (b - a) * k;
        // (from wherever it was: on the sand, or over a tower)
        setPail(
          mix(from[0], f.x + 0.027),
          f.z + 0.03,
          mix(from[1], f.H * 0.39) + Math.sin(k * Math.PI) * 0.45,
          mix(from[2], 1)
        );
        if (k >= 1) {
          pail.g.visible = false;
          helmet.set('emmer1', PLEIN.emmer, 1);
          heard(f, 'bonk', 0.6);
          next('on');
        }
      }
    } else if (r.ph === 'on') {
      R.robot = 0;
      if (past(0.5)) heard(f, 'bleep', 1);
      if (past(0.7)) f.face = -1;
      if (t > 1.2) next('walk', { bonk: 0 });
    } else if (r.ph === 'walk') {
      if (r.bonk > 0) {
        // bonk: he stands and rings, turns the wrong way, and back
        r.bonk -= dt;
        f.lean = Math.sin(r.bonk * 26) * 0.09 * Math.max(0, r.bonk - 0.7);
        R.robot = 0;
        if (r.bonk < 0.95 && r.bonk > 0.4) f.face = 1;
        else if (r.bonk <= 0.4) f.face = -1;
        if (r.bonk <= 0) f.lean = 0;
        r.t = was;
        return;
      }
      // a step, a stop, a step: straight on, and a stiff turn aside for who is in his way
      const dx = FROM[0] - f.x,
        by = lane(-1),
        beat = 0.46,
        step = t % beat < 0.3,
        n = Math.floor(t / beat);
      if (f.x - FROM[0] < 0.3 && onIt()) {
        // (somebody is on the heap: he waits a moment, quite still, and then lets himself fall where he is, before it)
        R.robot = 0;
        f.lean = 0;
        r.t = was;
        f.face = -1;
        if ((r.wait = (r.wait || 0) + dt) > 2.2) next('fall', { aside: Math.max(0.01, f.z - FROM[1]) });
        return;
      }
      if (n !== r.n) {
        r.n = n;
        heard(f, 'bleep', 0.8);
      }
      R.robot = step ? (n % 2 ? 1 : 3) : n % 2 ? 2 : 0;
      f.lean = step ? (n % 2 ? 0.05 : -0.05) : 0;
      if (step) {
        const st = 1.7 * dt;
        if (by !== null && Math.abs(dx) > 0.05) {
          const off = by - f.z;
          f.z += Math.sign(off) * Math.min(st, Math.abs(off));
          if (Math.abs(off) < 0.1) f.x = Math.max(FROM[0], f.x - st);
        } else if (Math.abs(dx) > 0.05) {
          f.x += Math.sign(dx) * Math.min(st, Math.abs(dx));
          f.face = Math.sign(dx);
        } else if (Math.abs(FROM[1] - f.z) > 0.05)
          f.z += Math.sign(FROM[1] - f.z) * Math.min(st, Math.abs(FROM[1] - f.z));
        else {
          f.face = -1;
          next('fall');
        }
      }
    } else if (r.ph === 'fall') {
      // he sways, and over he goes, as stiff as a plank
      R.robot = 0;
      if (t < 0.7) f.lean = Math.sin(t * 9) * 0.07;
      else {
        const k = Math.min(1, (t - 0.7) / 0.45);
        f.lean = 1.42 * k * k;
        if (k >= 1) {
          heard(f, 'thud', 1);
          S.confetti(M[0], o.y + 0.25, M[1] + 0.1 + (r.aside || 0), SAND, 26, S.circleGeo, 2.8);
          if (!(r.aside > 0.4)) flatten(true);
          // off it flies, all the way back
          helmet.off();
          setPail(PAIL[0], PAIL[1], 0, 0);
          pail.g.visible = true;
          at(pail, M[0] - 0.05, o.y + 0.3, M[1] + 0.2 + (r.aside || 0));
          fly = { t: 0, from: pos(pail) };
          next('lie', { aside: r.aside });
        }
      }
    } else if (r.ph === 'lie') {
      f.lean = 1.42;
      R.robot = FLAT - ROBOT;
      if (t > 0.9) {
        f.lean = 0;
        R.robot = null;
        // (where the middle of him lay)
        f.x -= 0.4;
        f.hopV = 1.6;
        next('sit');
      }
    } else if (r.ph === 'sit') {
      // and there he sits laughing, sand in his hair
      R.sits = true;
      f.face = -1;
      if (past(0.3) || past(0.75) || past(1.2)) {
        R.bob = 0.3;
        S.confetti(f.x, o.y + 0.75, f.z + 0.05, SAND, 3, S.circleGeo, 0.7);
      }
      if (past(0.3)) heard(f, 'giggle', 1);
      if (t > 2.2) {
        R.sits = false;
        next('home');
      }
    } else if (t < 9 && f.x < SPOTS[1][0] - 0.5 && lane(1) !== null) {
      // home again, past whoever is there too
      const z = lane(1);
      walkTo(R, f.x + (Math.abs(z - f.z) < 0.1 ? 1 : 0.1), z, dt, 1.4);
    } else if (walkTo(R, SPOTS[1][0], SPOTS[1][1], dt, 1.4) && !fly) {
      robot = null;
      robots++;
      build = null;
    }
  };
  /** the boy at his towers. The bucket goes where `h` (how high) and `k` (turned over) say, at a child's pace */
  const LIFT = 0.5;
  const building = dt => {
    const f = R.f,
      b = (build ||= { ph: 'look', t: 0 }),
      was = b.t;
    b.t += dt;
    const t = b.t,
      past = s => t >= s && was < s,
      next = ph => {
        build = { ph, t: 0 };
      };
    let h = 0,
      k = 0;
    f.face = 1;
    R.does = 0;
    if (b.ph === 'look') {
      // (back from somewhere: an old tower goes first)
      if (stands && !stands.falls && t > 0.6) topple();
      if (t > 0.8 && !stands) next('fill');
    } else if (b.ph === 'fill') {
      // both hands down in the sand, up with it, and in; the third time he presses it down
      const n = Math.floor(t / 1.15),
        u = t - n * 1.15;
      R.does = u < 0.42 ? SCOOP : u < 0.6 ? SCOOP + 1 : u < 0.95 ? SCOOP + 2 : 0;
      for (const m of [0, 1, 2]) {
        if (past(m * 1.15 + 0.15)) heard(f, 'rustle', 0.2);
        if (past(m * 1.15 + 0.66)) S.confetti(PAIL[0] - 0.1, o.y + 0.62, PAIL[1] + 0.03, SAND, 5, S.circleGeo, 0.4);
      }
      if (n > 2) next('turn');
    } else if (b.ph === 'turn') {
      // up, over, and down with a thump
      k = 1;
      h = turned < 1 ? 0.32 : 0;
      R.does = raised > 0.12 ? CHEER : SCOOP + 2;
      if (turned >= 1 && raised <= 0) {
        heard(pail, 'thud', 0.5);
        S.confetti(PAIL[0], o.y + 0.05, PAIL[1] + 0.08, SAND, 6, S.circleGeo, 0.8);
        next('pat');
      }
    } else if (b.ph === 'pat') {
      k = 1;
      const u = t % 0.36;
      R.does = t > 0.3 && t < 1.38 && u < 0.18 ? SCOOP + 2 : SCOOP + 3;
      for (const m of [1, 2, 3]) if (past(m * 0.36)) heard(pail, 'bonk', 0.16);
      if (t > 1.6) {
        stands = { t: 0 };
        tower.g.visible = true;
        tower.g.scale.setScalar(1);
        tower.setFrame(0);
        next('lift');
      }
    } else if (b.ph === 'lift') {
      // slowly, straight up; there it is!
      k = 1;
      h = LIFT;
      R.does = raised > 0.2 ? CHEER : SCOOP + 3;
      if (raised >= LIFT) {
        f.hopV = 2.2;
        towers++;
        heard(f, 'hello', 0.4);
        next('there');
      }
    } else if (b.ph === 'there') {
      k = 1;
      h = LIFT;
      R.does = CHEER;
      const holds = towers % 3 === 0 ? 5 : 1.1;
      if (holds > 2 && past(1.6)) f.hopV = 2.2;
      if (t > holds) topple();
      // (his arms still up; oh)
      if (stands && stands.falls && stands.t > 1.1) next('down');
    } else if (b.ph === 'down') {
      R.does = raised > 0.2 ? CHEER : 0;
      if (turned <= 0 && raised <= 0) next('hm');
    } else if (b.ph === 'hm') {
      R.does = t > 0.25 && t < 1.7 ? THINK : 0;
      if (t > 2) next('fill');
    }
    // (also when this was its last moment: what comes next takes over from there)
    build.h = h;
    build.k = k;
  };
  /** the bucket follows his hands, and goes down by itself when he is off after the ball; and the tower */
  const pailAndTower = dt => {
    const busy = robot && !['to', 'home', 'sit', 'lie'].includes(robot.ph);
    if (!fly && !busy) {
      const h = build ? build.h || 0 : 0,
        k = build ? build.k || 0 : 0,
        go = (a, b, v) => (a < b ? Math.min(b, a + v * dt) : Math.max(b, a - v * dt));
      // (over the sand's edge it turns: not while it stands)
      const lift = k !== turned && raised < 0.3 && !(h > raised) ? 0.32 : h;
      setPail(
        PAIL[0],
        PAIL[1],
        go(raised, lift, build && build.ph === 'lift' ? 0.55 : 1.5),
        raised > 0.15 ? go(turned, k, 2.2) : turned
      );
    }
    if (!stands) {
      // (what is left of the last one goes into the bucket again)
      if (tower.g.visible && build && build.ph === 'fill') {
        const left = tower.g.scale.x - dt * 0.32;
        if (left < 0.15) tower.g.visible = false;
        else tower.g.scale.setScalar(left);
      }
      return;
    }
    stands.t += dt;
    if (!stands.falls) {
      if (S.girl.walking && Math.hypot(S.girl.x - PAIL[0], S.girl.z - PAIL[1]) < 0.62) topple();
      return;
    }
    const n = stands.t < 0.3 ? 1 : stands.t < 0.6 ? 2 : 3;
    if (n !== tower.frame) {
      tower.setFrame(n);
      S.confetti(PAIL[0], o.y + 0.35 - n * 0.08, PAIL[1] + 0.05, SAND, 6, S.circleGeo, 0.9);
      if (n === 3) heard(tower, 'thud', 0.4);
    }
    if (stands.t > 1.2) stands = null;
  };
  /** the girl digs beside her and throws it over on the heap; now and then she pats it with the flat of the blade */
  const shovelling = dt => {
    const f = D.f,
      patting = loads >= 3;
    digT += dt;
    if (patting) {
      // up, down, up, down
      side = 1;
      const n = Math.floor(digT / 0.2);
      if (n !== Math.floor((digT - dt) / 0.2) && n % 2 === 1 && n < 6) {
        heard(f, 'thud', 0.2);
        S.confetti(M[0] - 0.15, o.y + 0.1 + up * 0.25, M[1] + 0.1, SAND, 2, S.circleGeo, 0.4);
      }
      dig = n < 6 && n % 2 ? 15 : 14;
      if (digT > 1.45) dig = digT = loads = 0;
    } else {
      while (digT >= HELD[dig]) {
        digT -= HELD[dig];
        dig++;
        if (dig === 3) heard(f, 'rustle', 0.3);
        if (dig === 6) load.visible = true;
        if (dig === THROWS) {
          load.visible = false;
          thrown = { t: 0, from: null };
        }
        if (dig >= HELD.length) {
          dig = 0;
          loads++;
          if (up >= 1) {
            start('cheer');
            f.hopV = 2.8;
            heard(f, 'hello', 0.5);
            break;
          }
        }
      }
      // (she turns round with it, the load held back for a moment)
      side = dig >= 8 && dig < 13 ? 1 : -1;
    }
    f.face = side;
  };
  /** the load in the air, from the blade to the top of the heap */
  const flying2 = dt => {
    if (!thrown) return;
    if (!thrown.from) {
      spade.updateMatrixWorld(true);
      const p = spade.localToWorld(new THREE.Vector3(0, 0.42, 0.05));
      thrown.from = [p.x - ox, p.y, p.z - oz];
      clod.visible = true;
    }
    thrown.t += dt;
    const k = Math.min(1, thrown.t / 0.3),
      [x, y, z] = thrown.from;
    clod.position.set(
      x + (o.mound[0] - x) * k,
      y + (o.y + 0.36 * up - y) * k + Math.sin(k * Math.PI) * 0.16,
      z + (o.mound[1] + 0.05 - z) * k
    );
    clod.rotation.z = -k * 4;
    if (k >= 1) {
      clod.visible = false;
      thrown = null;
      if (job === 'dig') patOnce(0.13);
    }
  };
  let fly = null; // the bucket, on its way back to its place
  const flying = dt => {
    // three bounces, each lower
    fly.t += dt;
    const t = fly.t,
      k = Math.min(1, t / 1.9),
      [x, y, z] = fly.from,
      b =
        k < 0.55
          ? Math.sin((k / 0.55) * Math.PI) * 1.5
          : k < 0.83
            ? Math.sin(((k - 0.55) / 0.28) * Math.PI) * 0.45
            : Math.sin(((k - 0.83) / 0.17) * Math.PI) * 0.14;
    at(pail, x + (PAIL[0] - x) * k, o.y + (y - o.y) * Math.max(0, 1 - k * 2) + b, z + (PAIL[1] - z) * k);
    pail.lean = -(1 - k) * (1 - k) * 9;
    for (const s of [0.55, 0.83, 1]) if (k >= s && (t - dt) / 1.9 < s) heard(pail, 'bonk', 0.45);
    if (k >= 1) {
      setPail(PAIL[0], PAIL[1], 0, 0);
      fly = null;
    }
  };
  return {
    kids: kids.map(k => k.f),
    state: () => ({
      up: +up.toFixed(2),
      pats,
      flats,
      helped,
      job,
      hole: hole ? hole.find + ' ' + hole.ph : null,
      holes,
      robot: robot ? robot.ph : null,
      robots,
      bonks,
      ride: ride ? ride.ph : null,
      rides,
      build: build ? build.ph : null,
      tower: stands ? (stands.falls ? 'falls' : 'stands') : null,
      towers,
      fetch,
      at: kids.map(k => [+(k.f.x - ox).toFixed(2), +(k.f.z - oz).toFixed(2)])
    }),
    /** (tests) what she finds next: 0 the bone, 1 the teapot, 2 the mole */
    find(n) {
      holes = n;
    },
    /** (tests) the boy goes on the slide now */
    slide() {
      want = 'slide';
    },
    /** (tests) she does `what` now, the heap as high as `h` */
    build(what, h) {
      start(what);
      if (h !== undefined) up = h;
    },
    step({ dt }) {
      dt = Math.min(dt, 0.05);
      clock += dt;
      const g = S.girl,
        b = o.ball,
        near = Math.hypot(g.x - M[0], g.z - M[1]) < 16;
      for (const k of kids) {
        k.moved = false;
        k.hello = Math.max(0, k.hello - dt);
      }
      if (!near && !ride && !robot && !hole) return;
      if (fly) flying(dt);
      // (a tap on him. Down from the slide first; and the bucket back on the ground)
      if (want && !robot && !ride && !fly) {
        if (want === 'robot') robot = { ph: 'to', t: 0 };
        else if (SL) ride = { ph: 'to', t: 0 };
        want = null;
        build = null;
        fetch = false;
        R.f.with = null;
      }
      // she (or her sister, or the unicorn) runs over the mound: flat it goes
      if (up > 0.5 && job !== 'jump' && Math.hypot(g.x - M[0], g.z - M[1]) < 0.36 && g.walking) flatten();
      if (robot) marching(dt);
      else if (ride) {
        // up the ladder rung by rung, a moment on the platform, down the chute, a hop off its end, and back to the spot
        const f = R.f;
        ride.t += dt;
        if (ride.ph === 'to') {
          // (she wants it herself: hers it is)
          if (nearLadder() || S.playing()) ride = { ph: 'home', t: 0 };
          else if (walkTo(R, SL.x - 0.38, SL.z + 0.02, dt, 1.4)) ride = { ph: 'climb', t: 0 };
        } else if (ride.ph === 'climb') {
          const k = Math.min(1, ride.t / 1.3),
            rung = Math.floor(k * 5) / 5;
          f.x = SL.x - 0.14 + 0.5 * rung;
          f.z = SL.z + 0.02;
          f.face = 1;
          aloft(f, SL.TOP * rung);
          if (k >= 1) ride = { ph: 'sit', t: 0 };
        } else if (ride.ph === 'sit') {
          f.x = SL.x + SL.X0 - 0.15;
          aloft(f, SL.TOP + 0.04);
          if (ride.t > 0.9) {
            ride = { ph: 'whoosh', t: 0 };
            heard(f, 'swish', 1);
          }
        } else if (ride.ph === 'whoosh') {
          const k = Math.min(1, ride.t / 0.8),
            lx = SL.X0 - 0.15 + (SL.X1 + 0.3 - SL.X0) * k * k;
          f.x = SL.x + lx;
          aloft(
            f,
            lx <= SL.X0 ? SL.TOP : lx >= SL.X1 ? SL.Y1 : SL.TOP - ((SL.TOP - SL.Y1) * (lx - SL.X0)) / (SL.X1 - SL.X0)
          );
          if (k >= 1) {
            ground(f);
            f.x = SL.x + SL.X1 + 0.55;
            rides++;
            heard(f, 'thud', 0.8);
            S.confetti(f.x, o.y + 0.1, f.z + 0.1, SAND, 18, S.circleGeo, 2.2);
            ride = { ph: 'bump', t: 0 };
          }
        } else if (ride.ph === 'bump') {
          // off its end, and there he sits in the sand, laughing
          const was = ride.t - dt;
          if (ride.t >= 0.35 && was < 0.35) heard(f, 'giggle', 1);
          for (const s of [0.35, 0.75, 1.15]) if (ride.t >= s && was < s) R.bob = 0.3;
          if (ride.t > 1.8) {
            f.hopV = 1.8;
            ride = { ph: 'back', t: 0 };
          }
        } else if (ride.ph === 'back') {
          // (first out past the chute's end and to the front: a straight line back ran through it)
          if (ride.t > 0.4 && walkTo(R, SL.x + SL.X1 + 0.75, SL.z + 0.7, dt, 1.5)) ride = { ph: 'home', t: 0 };
        } else if (walkTo(R, SPOTS[1][0], SPOTS[1][1], dt)) {
          ride = null;
        }
        R.riding = !!ride && ['sit', 'whoosh', 'bump'].includes(ride.ph);
        R.f.with = null;
      } else {
        // the other: after the ball when it lies near and nobody else is at it, else at his spot, glancing over
        const dogBusy =
            o.dog && /fetch|bring|roll/.test(o.dog.state().mode) && Math.hypot(o.dog.f.x - b.x, o.dog.f.z - b.z) < 4,
          still = b && !b.held && b.lift < 0.02 && Math.hypot(b.vx, b.vz) < 0.2,
          dHome = b ? Math.hypot(b.x - SPOTS[1][0], b.z - SPOTS[1][1]) : 99,
          dGirl = b ? Math.hypot(b.x - g.x, b.z - g.z) : 0;
        ballWait -= dt;
        fetch =
          !!b &&
          b.kicks > seen &&
          still &&
          !dogBusy &&
          ballWait <= 0 &&
          dHome < 2.3 &&
          dHome > 0.5 &&
          Math.hypot(b.x - PAIL[0], b.z - PAIL[1]) > 0.5 &&
          dGirl > 1.1 &&
          Math.hypot(b.x - M[0], b.z - M[1]) > 0.9;
        // (the ball belongs against who is at it, as it does against her foot)
        R.f.with = fetch || ballWait > 2.5 ? b.f : null;
        if (fetch) {
          build = null;
          // up to it from his own side, and a soft roll back: to her when she is about, else out into the open sand
          const dx = b.x - R.f.x,
            dz = b.z - R.f.z,
            d = Math.hypot(dx, dz) || 1;
          if (d < 0.5 || walkTo(R, b.x - (dx / d) * 0.42, b.z - (dz / d) * 0.42, dt, 1.5)) {
            const to = Math.hypot(g.x - b.x, g.z - b.z) < 8 ? [g.x, g.z] : [SPOTS[1][0] - 1.6, SPOTS[1][1] + 1.2];
            b.kick(to[0] - b.x, to[1] - b.z, 3.1, 0.5);
            ballWait = 3.5;
            seen = b.kicks;
          }
        } else if (walkTo(R, SPOTS[1][0], SPOTS[1][1], dt)) {
          building(dt);
        } else build = null;
      }
      pailAndTower(dt);
      flying2(dt);
      // the girl at her heap
      jt += dt;
      const atHeap = Math.hypot(D.f.x - SPOTS[0][0], D.f.z - SPOTS[0][1]) < 0.1;
      if (wantHole && atHeap && ['dig', 'cheer', 'pat'].includes(job)) {
        wantHole = false;
        start('hole');
        hole = { ph: 'down', t: 0, find: FINDS[holes++ % FINDS.length], deep: 0, sink: 0 };
        stroke = 0;
      }
      if (job === 'hole') digging(dt);
      else if (job === 'away') {
        if (walkTo(D, SPOTS[0][0], SPOTS[0][1], dt)) start(up > 0.95 ? 'pat' : 'dig');
      } else if (job === 'dig') {
        shovelling(dt);
      } else if (job === 'cheer') {
        D.f.face = 1;
        if (jt > 1.6) start('pat');
      } else if (job === 'pat') {
        D.f.face = 1;
        if (Math.floor(jt / 0.8) !== Math.floor((jt - dt) / 0.8)) {
          D.bob = 0.3;
          pats++;
          S.confetti(M[0] - 0.2, o.y + 0.15, M[1] + 0.1, ['#e6cf9c', '#f1dfb4'], 3, S.circleGeo, 0.4);
          heard(D.f, 'thud', 0.2);
        }
        // (not on it while she stands close: it is hers to flatten then)
        if (jt > 5.5 && Math.hypot(g.x - M[0], g.z - M[1]) > 1.2) {
          start('jump');
          D.f.hopV = 4.2;
        }
      } else if (job === 'jump') {
        // up and onto it, and flat it goes as she lands
        walkTo(D, M[0] - 0.12, M[1] + 0.06, dt, 1.3);
        if (jt > 0.55 && up > 0.2) {
          up = 0.12;
          flats++;
          heard(D.f, 'thud', 0.5);
          S.confetti(M[0], o.y + 0.2, M[1], ['#e6cf9c', '#f1dfb4', '#d9bf87'], 14, S.circleGeo, 1.8);
        }
        if (jt > 1.3) {
          D.f.hopV = 2.4;
          start('away');
        }
      }
      // the mound, as high as it is patted; its flag only when it stands whole
      heap.scale.y += (up - heap.scale.y) * Math.min(1, dt * 9);
      stick.visible = flag.visible = up > 0.9;
      flag.rotation.y = Math.sin(clock * 2.3) * 0.35;
      // which drawing each shows: walking, the spade's stroke, cheering, sitting at the heap, or standing
      for (const k of kids) {
        const f = k.f,
          here = k === D && !k.moved && atHeap,
          sits = (here && job === 'pat') || (k === R && !!R.sits),
          inHole = k === D && !!hole;
        k.bob = Math.max(0, (k.bob || 0) - dt);
        const fr = inHole
          ? hole.ph === 'down'
            ? DIG + stroke
            : (hole.ph === 'up' && hole.find !== 'mol') || (hole.ph === 'dog' && finds.bot.g.visible)
              ? CHEER
              : 0
          : k === R &&
              robot &&
              R.robot !== null &&
              R.robot !== undefined &&
              ['on', 'walk', 'fall', 'lie'].includes(robot.ph)
            ? ROBOT + R.robot
            : k.moved
              ? 1 + (Math.floor(k.walk / 0.11) % WALK)
              : here && job === 'dig'
                ? SHOVEL + dig
                : here && job === 'cheer'
                  ? CHEER
                  : k.riding && ride && ride.ph !== 'sit' && !(ride.ph === 'bump' && ride.t > 0.6)
                    ? WHEE
                    : sits || k.riding
                      ? SIT
                      : k === R && build && !robot && !ride
                        ? R.does || 0
                        : 0;
        f.sink = inHole
          ? hole.sink
          : sits
            ? sitDown(f) + (k.bob > 0.18 ? 0.05 : 0)
            : k.riding
              ? sitDown(f) + (k.bob > 0.18 ? 0.05 : 0)
              : 0;
        if (fr !== k.shown) {
          k.shown = fr;
          f.setFrame(fr);
        }
      }
      // the spade: in her hands while she digs, else stuck in the sand beside the heap
      wag = Math.max(0, wag - dt);
      flag.rotation.z = Math.sin(clock * 30) * wag * 0.5;
      helmet.step();
      const digs = D.shown >= SHOVEL && D.shown < SCOOP;
      if ((digs || (hole && hole.ph === 'down' && D.shown >= DIG && D.shown < CHEER)) && D.f.g.visible) {
        D.f.g.updateMatrixWorld(true);
        const p = kidPoints('anna', 'side', pose(D.shown), leg(D.shown)),
          top = D.f.point(p.hold),
          low = D.f.point(p.hand),
          dx = low.x - top.x,
          dy = low.y - top.y;
        spade.position.set(top.x - ox, top.y, top.z - oz + 0.06);
        spade.rotation.set(0, 0, Math.atan2(-dx, dy));
        // (the sand lies on top of the blade)
        load.position.x = 0.045 * Math.sign(Math.sin(spade.rotation.z));
      } else spadeRests();
    }
  };
}
