// Two village children on the playground's sand (docs/islands/dorp-v3-plan.md, "Playground"). The girl builds a sand
// castle: she digs with her spade and throws it on the heap until it stands tall with its flag, cheers, sits down to pat
// it smooth, and then, as children do, jumps on it and starts again. The boy stands by, rolls the ball back when it comes
// near and goes down the slide. Each keeps to their own game (Oscar, 2026-12-21: they traded places, which looked "very
// unnatural", and the one at the heap did nothing). She can run over the heap: it goes flat and the girl starts again,
// and a tap on the flat heap has her help. A tap on a child and it hops and says hello.
// They are the sisters' own paper doll in another look (kids.js, the mirror's looks: skin, hair, a boy's shirt), so they
// are cut by the same scissors and need no drawing of their own.
// Never in the way: they keep to the open front of the sand (out of the swing's arc, the slide's run out and the seesaw's
// seats), the one who goes for the ball stands back for the dog, and nothing waits on them.
import { THREE, paper } from './kit.js';
import { drawKid, kidPoints } from './kids.js';
import { WALK } from './cut.js';

const SIT = WALK + 1,
  // the spade's strokes (kids.js): push it in, take a load, lift it, throw it; and both arms up
  STROKE = ['pressSpade', 'scoop', 'liftSpade', 'toss'],
  DIG = SIT + 1,
  CHEER = DIG + STROKE.length,
  EXTRA = [...STROKE, 'up'],
  pose = f => (f === SIT ? 'sit' : f > SIT ? EXTRA[f - DIG] : f ? 'walk' : 'stand');
/** a child's card: drawing 0 stands, 1..WALK walk, WALK + 1 sits on the ground, then the spade's strokes and a cheer */
const child = (look, size) => ({
  w: 200,
  h: 240,
  draw: (g, f) => drawKid(g, 'anna', { pose: pose(f), f: f && f < SIT ? f : 0, look }),
  frames: CHEER + 1,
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
  [[o.mound[0] - 0.62, o.mound[1] + 0.04], o.stand].forEach(([x, z]) => S.solid({ x, z, r: 0.3, of: ['zandkind1', 'zandkind2'] }));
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
    part(0.035, 0.46, '#8d6a48', 0.23);
    part(0.13, 0.035, '#d9574f', 0);
    part(0.14, 0.17, '#d9574f', 0.53);
  }
  let up = 0.3,
    job = 'dig', // what she is at: 'dig', 'cheer', 'pat', 'jump' (on it), 'away' (back to her place)
    jt = 0,
    stroke = 0,
    pats = 0,
    flats = 0,
    helped = 0,
    glance = 5,
    look = 0,
    wag = 0,
    ballWait = 0,
    fetch = false,
    // (the ball as it lay when they came: only one that somebody has kicked since is rolled back)
    seen = o.ball ? o.ball.kicks : 0,
    clock = 0,
    // the slide: who stands by goes up its ladder and down its chute, round and round. null, or
    // { ph: 'to' | 'climb' | 'sit' | 'whoosh' | 'back' | 'home', t }
    ride = null,
    rideIn = 3,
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
    };
  // What they do by themselves is heard only from close by, softly, and fades as she walks off: whole within two steps,
  // nothing from five and a half (Oscar, 2026-12-22: her digging was heard "throughout the entire island its driving me
  // insane"). What she does herself (runs over the heap, helps, taps a child) sounds as everything else does.
  const heard = (f, name, v) => {
    const k = Math.min(1, (5.5 - Math.hypot(S.girl.x - f.x, S.girl.z - f.z)) / 3.5);
    if (k > 0) S.sfx[name](v * k);
  };
  const flatten = () => {
    up = 0.12;
    flats++;
    S.sfx.thud();
    S.confetti(M[0], o.y + 0.2, M[1], ['#e6cf9c', '#f1dfb4', '#d9bf87'], 12, S.circleGeo, 1.6);
    // (the builder looks up, a little hop: oh! and then sets to it again)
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
  for (const k of kids)
    k.f.onTap = () => {
      k.hello = 1.2;
      k.f.hopV = 2.6;
      S.sfx.hello();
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
  return {
    kids: kids.map(k => k.f),
    state: () => ({
      up: +up.toFixed(2),
      pats,
      flats,
      helped,
      job,
      ride: ride ? ride.ph : null,
      rides,
      fetch,
      at: kids.map(k => [+(k.f.x - ox).toFixed(2), +(k.f.z - oz).toFixed(2)])
    }),
    /** (tests) the one who stands by goes on the slide now */
    slide() {
      rideIn = 0;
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
      if (!near && !ride) return;
      // she (or her sister, or the unicorn) runs over the mound: flat it goes
      if (up > 0.5 && job !== 'jump' && Math.hypot(g.x - M[0], g.z - M[1]) < 0.36 && g.walking) flatten();
      if (ride) {
        // up the ladder rung by rung, a moment on the platform, down the chute, a hop off its end, and back to the spot
        const f = R.f;
        ride.t += dt;
        if (ride.ph === 'to') {
          if (walkTo(R, SL.x - 0.38, SL.z + 0.02, dt, 1.4)) ride = { ph: 'climb', t: 0 };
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
          aloft(f, lx <= SL.X0 ? SL.TOP : lx >= SL.X1 ? SL.Y1 : SL.TOP - ((SL.TOP - SL.Y1) * (lx - SL.X0)) / (SL.X1 - SL.X0));
          if (k >= 1) {
            ground(f);
            f.x = SL.x + SL.X1 + 0.55;
            f.hopV = 2.4;
            rides++;
            heard(f, 'hello', 0.5);
            ride = { ph: 'back', t: 0 };
          }
        } else if (ride.ph === 'back') {
          // round the front of the slide and up again, again and again (Oscar, 2026-12-21: "he's just standing there
          // doing nothing"); unless the ball has been kicked his way, or she is at the ladder
          const busy = (b && b.kicks > seen) || Math.hypot(g.x - SL.x, g.z - SL.z) < 1.6 || S.playing();
          if (ride.t > 0.6) {
            // (first out past the chute's end and to the front: a straight line back ran through it)
            if (!ride.out) ride.out = walkTo(R, SL.x + SL.X1 + 0.75, SL.z + 0.7, dt, 1.5);
            else if (busy) ride = { ph: 'home', t: 0 };
            else if (walkTo(R, SL.x + 1.3, SL.z + 0.85, dt, 1.5)) ride = { ph: 'to', t: 0 };
          }
        } else if (walkTo(R, SPOTS[1][0], SPOTS[1][1], dt)) {
          ride = null;
          rideIn = 4;
          glance = 1.5;
        }
        R.riding = ride && (ride.ph === 'sit' || ride.ph === 'whoosh');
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
          dGirl > 1.1 &&
          Math.hypot(b.x - M[0], b.z - M[1]) > 0.9;
        // (the ball belongs against who is at it, as it does against her foot)
        R.f.with = fetch || ballWait > 2.5 ? b.f : null;
        if (fetch) {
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
          glance -= dt;
          if (glance <= 0) {
            glance = 6 + ((pats * 3) % 4);
            look = 1.6;
          }
          look -= dt;
          // (a glance at the other child; else she watches whoever plays nearest: her, when she is close)
          const at = look > 0 ? D.f : Math.hypot(g.x - R.f.x, g.z - R.f.z) < 5 ? g : D.f;
          if (Math.abs(at.x - R.f.x) > 0.15) R.f.face = Math.sign(at.x - R.f.x);
        }
        // a go on the slide, when nothing else is on and she is not on it or at its ladder herself
        rideIn -= dt;
        if (
          SL &&
          rideIn <= 0 &&
          !fetch &&
          ballWait <= 0 &&
          !S.playing() &&
          Math.hypot(R.f.x - SPOTS[1][0], R.f.z - SPOTS[1][1]) < 0.1 &&
          Math.hypot(g.x - SL.x, g.z - SL.z) > 1.6
        ) {
          ride = { ph: 'to', t: 0 };
        }
      }
      // the girl at her heap
      jt += dt;
      const atHeap = Math.hypot(D.f.x - SPOTS[0][0], D.f.z - SPOTS[0][1]) < 0.1;
      if (job === 'away') {
        if (walkTo(D, SPOTS[0][0], SPOTS[0][1], dt)) start(up > 0.95 ? 'pat' : 'dig');
      } else if (job === 'dig') {
        D.f.face = 1;
        // one stroke a third of a second, a throw lands its sand on the heap
        const k = Math.floor(jt / 0.34) % STROKE.length;
        if (k !== stroke) {
          stroke = k;
          if (k === 1) heard(D.f, 'rustle', 0.3);
          if (k === 3) patOnce(0.11);
          if (k === 0 && up >= 1) {
            start('cheer');
            D.f.hopV = 2.8;
            heard(D.f, 'hello', 0.5);
          }
        }
      } else if (job === 'cheer') {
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
          sits = here && job === 'pat';
        k.bob = Math.max(0, (k.bob || 0) - dt);
        const fr = k.moved
          ? 1 + (Math.floor(k.walk / 0.11) % WALK)
          : here && job === 'dig'
            ? DIG + stroke
            : here && job === 'cheer'
              ? CHEER
              : sits || k.riding
                ? SIT
                : 0;
        f.sink = sits ? sitDown(f) + (k.bob > 0.18 ? 0.05 : 0) : k.riding ? sitDown(f) : 0;
        if (fr !== k.shown) {
          k.shown = fr;
          f.setFrame(fr);
        }
      }
      // the spade: in her hands while she digs, else stuck in the sand beside the heap
      wag = Math.max(0, wag - dt);
      flag.rotation.z = Math.sin(clock * 30) * wag * 0.5;
      if (job === 'dig' && D.shown >= DIG && D.f.g.visible) {
        D.f.g.updateMatrixWorld(true);
        const p = kidPoints('anna', 'side', STROKE[stroke]),
          top = D.f.point(p.hold),
          low = D.f.point(p.hand),
          dx = low.x - top.x,
          dy = low.y - top.y;
        spade.position.set(top.x - ox, top.y, top.z - oz + 0.06);
        spade.rotation.set(0, 0, Math.atan2(-dx, dy));
      } else {
        spade.position.set(o.mound[0] + 0.5, o.y + 0.5, o.mound[1] - 0.15);
        spade.rotation.set(0, 0, Math.PI - 0.2);
      }
    }
  };
}
