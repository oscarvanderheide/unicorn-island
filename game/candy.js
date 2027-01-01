// Who lives on the rainbow island besides the flamingos, the parrot and the rabbit (Oscar: "candy island ... is missing
// animals and people. it feels not alive as a result"):
//   the candy floss lady   at her cart: a tap and she spins her a candy floss (beach2.js vendor)
//   the alpacas            two fluffy alpacas strolling about their corner. A tap: a happy hop and a hum, and it trots after her a little way
//   the monkey             sitting on top of a giant lollipop. A tap: it claps; again: it hangs by one arm and swings; again: it waves
//   the children           two children of the island dancing round a maypole, a ribbon each. When she comes near they cheer; a tap and they jump
import { come, run, home } from './sister.js';
import { CARDS3, KNOOP } from './cards3.js';
import { vendor } from './beach2.js';
import { paper } from './kit.js';
import { partCard } from './cardfield.js';
import { POMPOM_TOP } from './sweetcards.js';
import { POLE, maypoleRibbons, weave } from './maypole.js';
import { kidPoints } from './kids.js';

/** a geometry with a crisp edge between every two faces (folded card, not a smooth round thing) */
const facet = geo => {
  const g = geo.index ? geo.toNonIndexed() : geo;
  g.computeVertexNormals();
  return g;
};

/** an alpaca: hums */
export const alpaca = (S, spots, name = 'alpaca', joke) =>
  wanderer(
    S,
    CARDS3.alpaca,
    spots,
    name,
    () => S.sfx.alpaca(),
    joke
  );
/** the candy floss seller. Asked again while she still holds her floss: a tuft of it sticks to the seller's lip, a splendid
 *  moustache, and it gets a twirl; then it is blown off again */
export function candyFloss(S, x, z) {
  const { sfx } = S;
  let t = -1;
  const me = vendor(
      S,
      'suikerspin',
      'spin',
      x,
      z,
      { rest: 0, make: 0, give: 1, wave: 2 },
      {
        again() {
          if (t >= 0) return;
          t = 0;
          sfx.lick();
          S.confetti(f.x + 0.2, (f.y || 0) + 1.25, f.z + 0.1, ['#ffb3bd', '#f8c3da', '#ec5f98'], 7, undefined, 1.2);
        }
      }
    ),
    { f, step } = me,
    act = f.act;
  // (0.8 s it only has it; then it twirls the end, three times)
  const twirl = () => t > 0.9 && t < 3.3 && Math.floor((t - 0.9) / 0.4) % 2 === 0;
  f.act = tick => (t >= 0 ? f.setFrame(twirl() ? 4 : 3) : act(tick));
  return {
    ...me,
    wave: () => (t < 0 ? me.wave() : undefined),
    state: () => ({ ...me.state(), moustache: t >= 0 }),
    step(e) {
      step(e);
      if (t < 0) return;
      const was = t;
      t += e.dt;
      for (const at of [0.9, 1.7, 2.5]) if (was < at && t >= at) sfx.squeak();
      if (was < 3.3 && t >= 3.3) sfx.giggle();
      if (t > 4.4) {
        t = -1;
        sfx.puff();
        S.confetti(f.x + 0.25, (f.y || 0) + 1.25, f.z + 0.1, ['#ffb3bd', '#f8c3da', '#ec5f98'], 14, undefined, 2);
        me.wave();
      }
    }
  };
}

/** every wanderer, so they keep out of one another's way (a calf walked right through her mother the cow) */
export const WANDERERS = [];
const inTheWay = (f, x, z) =>
  WANDERERS.some(o => o !== f && Math.abs(o.z - z) < 0.4 && Math.abs(o.x - x) < (o.W + f.W) * 0.35 && o.g.visible);

/** `joke` (candy-jokes.js; without one a tap is the hop): joke(f, me) gives { tap(), step(dt): true while it stands still for it,
 *  frame(tick): its drawing now, or null, off(): she picked it up }; me: { follow(secs), errand(), aside() } */
/** an animal wandering between `spots` (the set's measure): a tap and it is happy (frame 3), says so (`say`), and trots after her a little way */
export function wanderer(S, spec, spots, name, say, joke) {
  const { girl } = S,
    P = spots.map(p => S.at(p)),
    f = S.figure(name, spec);
  [f.x, f.z] = P[0];
  f.face = 1;
  WANDERERS.push(f);
  let at = 0,
    wait = 1 + Math.random() * 2,
    happy = 0,
    follow = 0,
    hums = 0,
    // an errand (sugar.js): [x, z] in the world's measure to walk to, and what to do there
    job = null,
    stuck = 0,
    // (seconds spent walking round her on this stretch)
    round = 0;
  const hum = () => {
    happy = 1.2;
    follow = 5;
    hums++;
    f.hopV = 2.8;
    say();
    S.confetti(f.x, (f.y || 0) + 1.2, f.z, ['#f4a6c4', '#f8dde4', '#bba6ea'], 8, undefined, 1.8);
  };
  // (it turns away from another one close before its nose, so what it does shows)
  const aside = () => {
    const o = WANDERERS.find(o => o !== f && Math.hypot(o.x - f.x, o.z - f.z) < 1.7 && (o.x - f.x) * f.face > 0);
    if (o) f.face = -f.face;
  };
  const act = joke?.(f, { follow: s => (follow = s), errand: () => !!job, aside, hum });
  f.onTap = () => {
    if (!act) return hum();
    // (carried on a head or a back it only says so)
    if (f.perched) return say();
    hums++;
    act.tap();
  };
  // (the candy ones, with a joke, walk round the girl and the unicorn: who stands in the way at x, z)
  const inFront = (x, z) =>
    [girl, S.uni].find(
      o => o && !o.away && o.g.visible && Math.abs(o.z - z) < 0.45 && Math.abs(o.x - x) < (o.W + f.W) * 0.4
    );
  f.act = tick =>
    f.setFrame(
      (happy > 0 ? null : act?.frame(tick)) ?? (happy > 0 ? 3 : f.walking ? 1 + (Math.floor(tick / 4) % 2) : 0)
    );
  if (act)
    f.relocate = () => {
      follow = 0;
      act.off();
    };
  return {
    f,
    /** the plain happy hop, for who asks it from elsewhere (bubble-bay.js) */
    hum,
    joke: act,
    /** on an errand (`send`) */
    errand: () => !!job,
    state: () => ({ hums, following: follow > 0, at: [f.x, f.z], frame: f.frame, ...act?.state?.() }),
    /** send it to x, z (the world's measure); `there` when it has come, `v`: how fast. Nothing (null): the errand is off */
    send(x, z, there, v = 0.7) {
      job = x === null ? null : { x, z, there, v };
      stuck = round = 0;
    },
    step({ dt }) {
      happy = Math.max(0, happy - dt);
      if (act?.step(dt)) {
        f.walking = false;
        return;
      }
      follow = Math.max(0, follow - dt);
      // (following, it comes to her on the side it is on: to her far side it walked through her card)
      const [tx, tz] = follow > 0 ? [girl.x + (f.x < girl.x ? -1.3 : 1.3), girl.z + 0.3] : job ? [job.x, job.z] : P[at],
        dx = tx - f.x,
        dz = tz - f.z,
        d = Math.hypot(dx, dz);
      if (happy > 0 || d < (follow > 0 ? 0.8 : 0.1)) {
        f.walking = false;
        if (job && follow <= 0 && happy <= 0) {
          const j = job;
          job = null;
          wait = 1.2;
          j.there();
          return;
        }
        if (follow <= 0 && (wait -= dt) < 0) {
          at = (at + 1) % P.length;
          round = 0;
          wait = 2 + Math.random() * 3;
        }
        return;
      }
      const v = (follow > 0 ? 2.2 : job ? job.v : 0.7) * dt;
      let sx = (dx / d) * Math.min(d, v),
        sz = (dz / d) * Math.min(d, v);
      // (another wanderer in the way, and getting closer: off to the next spot instead, after a little wait; the candy ones
      //  stop short of each other when they trot after her, too)
      if (
        (follow <= 0 || act) &&
        !job &&
        inTheWay(f, f.x + sx, f.z + sz) &&
        inTheWay(f, f.x + sx * 8, f.z + sz * 8) &&
        !inTheWay(f, f.x - sx * 8, f.z - sz * 8)
      ) {
        f.walking = false;
        at = (at + 1) % P.length;
        wait = 1 + Math.random() * 2;
        return;
      }
      // (along the edge of the room she takes up; when she stands right where it has to be, straight on after a while)
      const o = act && follow <= 0 && stuck < 1 && round < 4 && !inFront(f.x, f.z) && inFront(f.x + sx, f.z + sz);
      if (o) {
        round += dt;
        if (Math.abs(o.z - f.z) >= 0.45) {
          sx = f.x < o.x ? -v : v;
          sz = 0;
        } else if (Math.abs(dz) > 0.3) {
          sx = 0;
          sz = Math.sign(dz) * v;
        } else {
          sx = 0;
          sz = f.z < o.z ? -v : v;
        }
      }
      f.walking = S.move(f, sx, sz);
      if (Math.abs(dx) > 0.05) f.face = Math.sign(dx);
      if (f.walking) stuck = 0;
      else if (follow <= 0 && job) {
        // (something stands in its way: it waits, and after a while counts itself there)
        stuck += dt;
        if (stuck > 5) {
          const j = job;
          job = null;
          j.there();
        }
      } else if (follow <= 0) at = (at + 1) % P.length;
    }
  };
}

/** the monkey on top of something `y` high */
export function monkey(S, x, z, y, ground = 0, open = () => true) {
  // (Oscar, 2026-12-18: "the monkey doesnt really seem to do anything"; it only struck a pose up on its lollipop. Now a tap
  // and it slides down the stick, cartwheels over the terrace to her, claps, cartwheels back and climbs up again; and up
  // there, when she is near, it waves at her by itself now and then)
  const { sfx, girl } = S,
    f = S.figure('aapje', CARDS3.aapje),
    [wx, wz] = S.at([x, z]);
  f.x = wx;
  f.z = wz;
  f.floatY = f.y = y;
  f.face = -1;
  let mode = null,
    t = 0,
    tricks = 0,
    idle = 4,
    to = null;
  const DOWN = 0.9,
    CART = 1.6,
    CLAP = 1.2,
    UP = 1.3;
  f.onTap = () => {
    if (mode) return;
    tricks++;
    t = 0;
    // (over to her, a step short of her and at most some 3 m, only over open ground of its own level: she below or
    //  away from it, it waves from up there instead)
    const dx = girl.x - wx,
      dz = girl.z - wz,
      d = Math.hypot(dx, dz) || 1;
    let go = 0;
    if (open(girl.x, girl.z))
      for (let k = 0.3; k <= Math.min(d - 0.9, 3.2); k += 0.15) {
        if (!open(wx + (dx / d) * k, wz + (dz / d) * k)) break;
        go = k;
      }
    if (go < 0.6) {
      mode = 'wave';
      sfx.monkey();
      return;
    }
    mode = 'down';
    sfx.whoosh();
    to = [wx + (dx / d) * go, wz + (dz / d) * go];
  };
  f.act = tick =>
    f.setFrame(
      mode === 'clap'
        ? Math.floor(t / 0.18) % 2
        : mode === 'down' || mode === 'up' || mode === 'there' || mode === 'back'
          ? 2
          : mode === 'wave'
            ? 3
            : 0
    );
  const ease = k => k * k * (3 - 2 * k);
  return {
    f,
    state: () => ({ mode, tricks, frame: f.frame, at: [f.x, f.z] }),
    step({ dt }) {
      t += dt;
      if (!mode) {
        f.lean = 0;
        f.floatY = f.y = y;
        // (up there, she near: a wave now and then)
        idle -= dt;
        if (idle < 0) {
          idle = 6 + Math.random() * 5;
          if (Math.hypot(girl.x - wx, girl.z - wz) < 7) {
            mode = 'wave';
            t = 0;
            sfx.monkey();
          }
        }
        return;
      }
      if (mode === 'wave') {
        if (t > 1.4) mode = null;
        return;
      }
      if (mode === 'down' || mode === 'up') {
        // down the stick, hand over hand, swaying; or up it again
        const k = ease(Math.min(1, t / (mode === 'down' ? DOWN : UP)));
        f.floatY = f.y = mode === 'down' ? y + (ground - y) * k : ground + (y - ground) * k;
        f.lean = Math.sin(t * 9) * 0.12;
        if (t >= (mode === 'down' ? DOWN : UP)) {
          if (mode === 'down') {
            mode = 'there';
            sfx.hop();
          } else {
            mode = 'wave';
            sfx.monkey();
          }
          t = 0;
        }
        return;
      }
      if (mode === 'there' || mode === 'back') {
        // a cartwheel: along the ground, turning right over, two turns
        const k = Math.min(1, t / CART),
          e = ease(k),
          [ax, az] = mode === 'there' ? [wx, wz] : to,
          [bx, bz] = mode === 'there' ? to : [wx, wz];
        f.x = ax + (bx - ax) * e;
        f.z = az + (bz - az) * e;
        if (Math.abs(bx - ax) > 0.05) f.face = Math.sign(bx - ax);
        f.lean = -f.face * e * Math.PI * 4;
        f.floatY = f.y = ground + Math.abs(Math.sin(e * Math.PI * 2)) * 0.25;
        if (Math.floor(e * 4) !== Math.floor(ease(Math.max(0, k - dt / CART)) * 4)) sfx.hop();
        if (k >= 1) {
          f.lean = 0;
          f.floatY = f.y = ground;
          t = 0;
          if (mode === 'there') {
            mode = 'clap';
            f.face = girl.x < f.x ? -1 : 1;
            sfx.click();
            setTimeout(() => sfx.click(), 180);
            setTimeout(() => sfx.click(), 360);
          } else {
            mode = 'up';
            f.face = -1;
          }
        }
        return;
      }
      if (mode === 'clap') {
        f.hopV = t < dt * 1.5 ? 1.6 : f.hopV;
        if (t > CLAP) {
          mode = 'back';
          t = 0;
        }
      }
    }
  };
}

/** a striped candy pole, top up, for the maypole: cream with a pink spiral, like the island's canes */
function poleTex(THREE) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#fbf5ea';
  g.fillRect(0, 0, 128, 128);
  g.fillStyle = '#f4a6c4';
  for (let y = -128; y < 256; y += 32) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(128, y + 24);
    g.lineTo(128, y + 38);
    g.lineTo(0, y + 14);
    g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1, 4);
  return t;
}

/** two children dancing round a maypole at (`cx`, `cz`), each holding a ribbon from its top (Oscar, 2026-12-01: "the two kids
 *  with curly hair running in circles ... they arent running around anything"). When she comes near they cheer; a tap on
 *  them or on the pole and they jump. Two more ribbons hang loose from the top and sway: the sisters', who braid the pole with them (maypole.js) */
export function children(S, cx, cz, r = 1.38, y = 0) {
  const { girl, sfx, THREE, root } = S,
    [ox, oz] = S.at([cx, cz]),
    [bx, bz] = S.at([0, 0]),
    TOP = POLE.top,
    // (where they stand to begin: none of them straight before the pole or behind it, and a quarter round from the next)
    // (so they pass each other beside the pole, and straight before and behind it: anywhere else a ribbon lies across a face)
    A0 = Math.PI / 4,
    ROUND = Math.PI * 4,
    IN = 0.34,
    kids = [0, 1].map(i => {
      const f = S.figure('kind' + (i ? '2' : ''), CARDS3.kind);
      if (i) f.g.scale.setScalar(0.9);
      return { f, a: A0 + i * Math.PI, jump: 0 };
    });
  // the pole: a striped stick on a round cream foot, a pink pompom on top with a little lilac collar the ribbons hang from
  const pole = new THREE.Group();
  pole.position.set(cx, y, cz);
  root.add(pole);
  const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, ...o });
  // folded paper (Oscar, 2026-12-01: "make everything but the world itself paper style"): a six-sided striped stick on a
  // six-sided foot, the pompom a round card of wool turned to the camera
  const stick = new THREE.Mesh(
    facet(new THREE.CylinderGeometry(POLE.r, POLE.r + 0.015, TOP, 8)),
    paper('#ffffff', { map: poleTex(THREE) })
  );
  stick.position.y = TOP / 2;
  stick.castShadow = true;
  pole.add(stick);
  const foot = new THREE.Mesh(facet(new THREE.CylinderGeometry(0.26, 0.32, 0.12, 6)), paper('#f4ecdc'));
  foot.position.y = 0.06;
  foot.castShadow = foot.receiveShadow = true;
  pole.add(foot);
  const collar = new THREE.Mesh(facet(new THREE.CylinderGeometry(0.21, 0.16, 0.09, 8)), paper('#bba6ea'));
  collar.position.y = TOP - 0.02;
  collar.castShadow = true;
  pole.add(collar);
  const ball = partCard(POMPOM_TOP, 0.52);
  ball.position.y = TOP - 0.05;
  pole.add(ball);
  S.solid({ x: cx, z: cz, r: 0.3 });
  // the ribbons: the children's go round one way, the sisters' the other
  const band = maypoleRibbons(
      [
        { colour: '#e98f8f', at: A0, dir: -1 },
        { colour: '#7fcdc1', at: A0 + Math.PI, dir: -1 },
        { colour: '#f2cf55', at: A0 + Math.PI / 2, dir: 1 },
        { colour: '#a78fe6', at: A0 + Math.PI * 1.5, dir: 1 }
      ],
      ROUND
    ),
    strips = band.group;
  strips.position.set(cx, y, cz);
  root.add(strips);
  // (where a child's hand is in each of its drawings: cards3.js drawKind)
  const HANDS = { 3: [126, 58], 4: [146, 92], 5: [146, 92], 6: [112, 176] },
    /** the hand that holds the ribbon, as it is drawn this very frame (a new pose is drawn only at the next tick), in the ribbons' own measure */
    handOf = f => {
      f.g.position.x = f.x;
      f.g.position.z = f.z;
      f.g.updateMatrixWorld(true);
      return strips.worldToLocal(
        f.point(f.kid ? kidPoints(f.kid, f.view, f.drawnPose || f.poseOf(f.frame), f.frame).hand : HANDS[f.frame] || [164, 122])
      );
    };
  let cheers = 0,
    near = false,
    t = 0;
  const cheer = () => {
    cheers++;
    sfx.hello();
    for (const k of kids) {
      k.jump = 1.2;
      k.f.hopV = 3;
    }
    S.confetti(ox, 2.2, oz, ['#f4a6c4', '#f2c65c', '#9ed9cf', '#bba6ea'], 14, S.starGeo, 2.2);
  };
  // the first child runs the wrong way round, the second the right way: the ribbons wind round the pole and end in one enormous bow.
  // Both look at it, everybody turns back, and it comes undone
  const bow = partCard(KNOOP, 1.25);
  bow.position.set(cx, y + TOP - 1.55, cz + 0.16);
  bow.visible = false;
  root.add(bow);
  const WIND = 3.2,
    STARE = 1.9,
    BACK = 2.6,
    soft = k => k * k * (3 - 2 * k);
  let knot = -1,
    knots = 0,
    wound = 0; // 0 not, 1 all of it round the pole
  const tangle = () => {
    if (knot >= 0 || dancing || full >= 0 || turn > 0) return;
    // (she stands where they would run, or the two are not across from each other just now: the cheer)
    // (they start from wherever they are in their round, opposite each other)
    if (
      Math.cos(kids[1].a - kids[0].a) > -0.9 ||
      [girl, S.uni].some(f => f && !f.away && Math.hypot(f.x - ox, f.z - oz) < r + 0.35)
    )
      return cheer();
    knot = 0;
    for (const k of kids) {
      k.from = k.a;
      k.jump = 0;
    }
    sfx.giggle();
  };
  // the second child has his cheeks full: he says hello and cannot, and a gumball rolls out, and another
  const GUMS = ['#fa596e', '#ffbd32', '#6acbc0', '#9168cb', '#82b849', '#fc91bd'],
    gums = GUMS.map(c => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), mat(c, { roughness: 0.3 }));
      m.castShadow = true;
      m.visible = false;
      m.userData.live = true;
      root.add(m);
      return { m, t: -1, v: [0, 0, 0] };
    });
  let full = -1,
    nextGum = 0,
    spat = 0;
  const hello = () => {
    if (knot >= 0 || dancing || full >= 0 || turn > 0) return;
    full = 0;
    kids[1].jump = 0;
    kids[1].f.walking = false;
    sfx.hum(0.7);
  };
  const OUT = [1.3, 2.5];
  const spit = () => {
    const b = gums[nextGum++ % gums.length],
      f = kids[1].f;
    b.t = 0;
    b.m.visible = true;
    b.m.scale.setScalar(1);
    b.m.position.set(f.x - bx + f.face * 0.13, (f.y || 0) + 0.58, f.z - bz + 0.1);
    b.v = [f.face * (0.35 + 0.25 * (nextGum % 2)), 0.9, 0.5 + 0.2 * (nextGum % 2)];
    spat++;
    sfx.pop();
  };
  const rollGums = dt => {
    for (const b of gums) {
      if (b.t < 0) continue;
      b.t += dt;
      const p = b.m.position,
        floor = y + 0.13;
      b.v[1] -= 7 * dt;
      p.x += b.v[0] * dt;
      p.y += b.v[1] * dt;
      p.z += b.v[2] * dt;
      if (p.y < floor) {
        p.y = floor;
        if (b.v[1] < -0.7) sfx.click();
        b.v[1] = b.v[1] < -0.5 ? -b.v[1] * 0.45 : 0;
      }
      const drag = Math.exp(-0.75 * dt);
      b.v[0] *= drag;
      b.v[2] *= drag;
      if (b.t > 7) b.m.scale.setScalar(Math.max(0.01, 1 - (b.t - 7) * 3));
      if (b.t > 7.3) {
        b.t = -1;
        b.m.visible = false;
      }
    }
  };
  let dancing = false,
    joined = false,
    still = false,
    rounds = 0,
    sister,
    danceT = 0,
    lastBeat = -1,
    turn = 0, // (how far they have gone round, all four: the braid is as long as this says)
    held = 0, // (the sisters' ribbons, from hanging loose, 0, to in their hands, 1)
    bob = 0;
  // ("In and Out the Dusty Bluebells", the old ring game of weaving in and out under the arms, Oscar 2026-12-18: "use
  //  another song"; its first lines and the "tippy tippy tappy" ending, a note a beat)
  const TUNE = [
      784, 784, 659, 784, 880, 784, 659, 523, 587, 659, 587, 523, 440, 392, 392, 392, 784, 784, 659, 784, 880, 784, 659,
      523, 587, 659, 587, 392, 523, 523, 523, 523, 659, 659, 659, 659, 587, 587, 587, 587, 523, 587, 659, 587, 523, 523,
      523, 523
    ],
    BEAT = 0.3,
    // (they braid it on the tune's first two lines, hop before it on the third, and it comes undone on the first two again)
    LINES2 = 32,
    BACK2 = TUNE.length,
    DANCE = (BACK2 + LINES2) * BEAT;
  /** how far round after `b` beats: once past somebody every four beats, softly off and softly to a stop */
  const roundAt = b => {
    const n = LINES2,
      e = 2,
      u = b < n ? Math.max(0, b) : b < BACK2 ? n : Math.max(0, BACK2 + n - b);
    return (ROUND * (u < e ? (u * u) / (2 * e) : u > n - e ? n - e - (n - u) ** 2 / (2 * e) : u - e / 2)) / (n - e);
  };
  /** a dancer's place: `from` where she began, `dir` which way round */
  const goes = (f, from, dir) => {
    const a = from + dir * turn,
      rr = r - 0.16 * (turn / ROUND) + IN * dir * weave(turn);
    f.x = ox + rr * Math.cos(a);
    f.z = oz + rr * Math.sin(a);
    return a;
  };
  /** a sister, her ribbon in the hand on the pole's side of her */
  const holds = (f, a, dir) => {
    const right = Math.cos(a) < 0,
      vx = -Math.sin(a) * dir,
      vz = Math.cos(a) * dir,
      // (standing before it they look at us)
      side = !still && Math.abs(vx) > Math.abs(vz);
    f.walking = false;
    if (side) f.face = vx > 0 ? 1 : -1;
    f.poseName = side ? (vx > 0 === right ? 'walsV' : 'walsA') : right ? 'walsR' : 'walsL';
    f.acting = {
      view: side ? 'side' : still || vz > 0 ? 'front' : 'back',
      frame: still ? 0 : 1 + 3 * (Math.floor((danceT / BEAT) * 2) % 4)
    };
    f.lift = 0.12 * bob;
  };
  /** the dance is over: at its end, or because she wants to go somewhere (`to`, in the world) */
  const over = to => {
    // (is it braided still, then the two children run it undone: step)
    for (const f of [girl, sister]) {
      f.acting = null;
      f.poseName = null;
    }
    still = false;
    dancing = joined = false;
    danceT = 0;
    lastBeat = -1;
    girl.lift = sister.lift = 0;
    girl.walking = sister.walking = false;
    home(S, dance, 1);
    S.stopPlay();
    if (to) S.walkThen(...to, () => {});
  };
  const dance = {
    // a tap somewhere else, and that is where she goes; one on the ring or the pole is for the dance
    touch(d, px, py) {
      const at = S.groundAt(px, py),
        [x0, y0] = S.onScreen(ox, y, oz),
        [, y1] = S.onScreen(ox, y + TOP + 0.4, oz),
        [x1] = S.onScreen(ox + 0.5, y, oz),
        pole = Math.abs(px - x0) < Math.abs(x1 - x0) && py > y1 && py < y0;
      if (at && !pole && Math.hypot(at[0] - ox, at[1] - oz) > r + 0.7) over(at);
      return true;
    },
    look: [ox, oz],
    shot: { span: 10.6, tall: 7.4, fy: 1, ly: 1.05, rise: 0.42 },
    rate: 2,
    step(dt, inp) {
      // (and so does pushing her that way)
      if (inp && joined && danceT > 0.8 && Math.hypot(inp.x || 0, inp.y || 0) > 0.5) return over();
      if (S.uni && !S.uni.away) {
        S.uni.busy = true;
        const u = S.uni;
        const dx = ox + 1.9 - u.x,
          dz = oz + 1.75 - u.z,
          k = Math.min(1, (dt * 3) / Math.max(0.01, Math.hypot(dx, dz)));
        u.x += dx * k;
        u.z += dz * k;
        u.face = -1;
      }
      if (!joined) {
        // Wait outside the circle for the loose ends to reach the sisters.
        const [ga, za] = [A0 + Math.PI / 2, A0 + Math.PI * 1.5],
          ready = run(sister, ox + r * Math.cos(za), oz + r * Math.sin(za), dt, 5);
        if (knot < 0 && full < 0 && turn === 0 && kids.every((k, i) => Math.abs(off(k, i)) < 0.01)) {
          const dx = ox + r * Math.cos(ga) - girl.x,
            dz = oz + r * Math.sin(ga) - girl.z,
            d = Math.hypot(dx, dz),
            step = Math.min(1, (dt * 2) / Math.max(0.01, d));
          girl.x += dx * step;
          girl.z += dz * step;
          girl.walking = d > 0.04;
          joined = ready && d < 0.04;
        }
        if (joined) {
          danceT = 0;
          lastBeat = -1;
          cheer();
        }
        return;
      }
      // the dance, as it really goes round a maypole: the sisters one way and the boys the other, in and out past each other, and the
      // ribbons braid down the pole. A hop on every beat. Then back the same way, and on the last note it is undone and all four jump
      danceT += dt;
      const b = danceT / BEAT,
        beat = Math.floor(b);
      if (beat !== lastBeat && beat < BACK2 + LINES2) {
        if (lastBeat < LINES2 && beat >= LINES2)
          S.confetti(ox, 2.6, oz, ['#e98f8f', '#f2cf55', '#7fcdc1', '#a78fe6'], 10, S.starGeo, 1.6);
        lastBeat = beat;
        sfx.note(TUNE[beat % TUNE.length]);
      }
      turn = roundAt(b);
      still = b >= LINES2 && b < BACK2;
      bob = Math.abs(Math.sin(b * Math.PI));
      const dir = b < BACK2 ? 1 : -1;
      holds(girl, goes(girl, A0 + Math.PI / 2, 1), dir);
      holds(sister, goes(sister, A0 + Math.PI * 1.5, 1), dir);
      if (danceT >= DANCE) {
        rounds++;
        turn = 0;
        over();
        cheer();
      }
    }
  };
  const join = () => {
    if (S.playing()) return;
    S.walkThen(
      ox,
      oz + r + 0.8,
      () => {
        if (S.playing()) return;
        sister = come(S, dance, [ox + 6, oz - 0.8], { far: 8 });
        if (!sister) return;
        dancing = true;
        S.play(dance);
      },
      0.3
    );
  };
  S.tap(pole, join, 'meiboom');
  S.tap(strips, join);
  for (const k of kids) {
    const i = kids.indexOf(k);
    k.f.onTap = i ? hello : tangle;
    k.f.act = tick =>
      k.f.setFrame(
        i && full >= 0
          ? OUT.some(at => full > at - 0.12 && full < at + 0.3)
            ? 5
            : full < OUT[1]
              ? 4
              : 3
          : knot > WIND && knot < WIND + STARE
            ? 6
            : k.jump > 0 && !joined
              ? 3
              : full >= 0
                ? 9
                : still || !k.f.walking
                  ? 9
                  : 10 + (Math.floor(tick / 3) % 2)
      );
  }
  /** how far a child still is from where it begins the dance */
  const off = (k, i) => Math.atan2(Math.sin(A0 + i * Math.PI - k.a), Math.cos(A0 + i * Math.PI - k.a));
  let frameT = 0;
  const loose = new THREE.Vector3();
  /** somebody stands where they run: they go round the outside of her, not through her */
  const past = (a, rr) => {
    let out = 0;
    for (const f of [girl, S.uni, S.zus()]) {
      if (!f || f.away || f.out === false) continue;
      const dx = f.x - ox,
        dz = f.z - oz,
        d = Math.hypot(dx, dz);
      if (d > r + 0.9 || d < 0.3) continue;
      const da = Math.atan2(dz, dx) - a,
        w = soft(Math.max(0, 1 - Math.abs(Math.atan2(Math.sin(da), Math.cos(da))))) * Math.min(1, (r + 0.9 - d) / 0.5);
      out = Math.max(out, (d + 0.6 - rr) * w);
    }
    return out;
  };
  const place = (k, rr = r) => {
    // (standing they stay where they are, whoever comes near)
    const want = k.f.walking ? past(k.a, rr) : 0,
      was = k.out || 0;
    k.out = was + Math.max(-3 * frameT, Math.min(3 * frameT, want - was));
    rr += k.out;
    k.f.x = ox + Math.cos(k.a) * rr;
    k.f.z = oz + Math.sin(k.a) * rr;
  };
  for (const k of kids) place(k);
  return {
    kids: kids.map(k => k.f),
    pole,
    state: () => ({
      cheers,
      dancing,
      rounds,
      knots,
      knot: knot >= 0,
      bow: bow.visible,
      full: full >= 0,
      joined,
      still,
      turn: +turn.toFixed(2),
      spat,
      at: kids.map(k => [k.f.x, k.f.z])
    }),
    step({ dt }) {
      t += dt;
      frameT = dt;
      ball.userData.turn(S, { position: pole.position, rotation: ball.rotation });
      const close = Math.hypot(girl.x - ox, girl.z - oz) < r + 2;
      if (close && !near) cheer();
      near = close;
      // (she went away in the middle of it: the two of them run it undone)
      if (!joined && turn > 0) turn = Math.max(0, turn - dt * 2.3);
      held = Math.max(0, Math.min(1, held + (joined ? dt : -dt) / 0.45));
      rollGums(dt);
      if (full >= 0) {
        const was = full;
        full += dt;
        for (const at of OUT) if (was < at && full >= at) spit();
        if (was < OUT[1] + 0.4 && full >= OUT[1] + 0.4) {
          sfx.hello();
          kids[1].f.hopV = 2.2;
        }
        if (full > OUT[1] + 1.5) full = -1;
      }
      if (knot >= 0) {
        const was = knot;
        knot += dt;
        wound =
          knot < WIND
            ? soft(knot / WIND)
            : knot < WIND + STARE
              ? 1
              : 1 - soft(Math.min(1, (knot - WIND - STARE) / BACK));
        const k = Math.min(1, Math.max(0, (wound - 0.45) / 0.5));
        bow.visible = k > 0.02;
        bow.scale.setScalar(
          Math.max(0.02, knot > WIND && knot < WIND + 0.4 ? 1 + 0.12 * Math.sin(((knot - WIND) / 0.4) * Math.PI) : k)
        );
        bow.userData.turn(S, { position: bow.position, rotation: bow.rotation });
        if (was < WIND && knot >= WIND) {
          sfx.squeeze();
          sfx.boing();
        }
        if (was < WIND + 0.7 && knot >= WIND + 0.7) sfx.nope();
        if (was < WIND + STARE && knot >= WIND + STARE) sfx.whirr();
        if (knot >= WIND + STARE + BACK) {
          knot = -1;
          knots++;
          wound = 0;
          bow.visible = false;
          for (const q of kids) q.a = q.from;
          cheer();
        }
        kids[0].f.with = knot >= 0 ? kids[1].f : null;
      }
      kids.forEach((k, i) => {
        k.jump = Math.max(0, k.jump - dt);
        if (knot >= 0) {
          // (each its own way round, the one inside the other, closer to the pole as the ribbon gets shorter)
          const s = i ? 1 : -1,
            running = knot < WIND || knot > WIND + STARE;
          k.a = k.from + s * wound * Math.PI * 2;
          place(k, r - wound * 0.3 + s * 0.2 * Math.min(1, wound * 6));
          k.f.lift = 0;
          k.f.walking = running;
          if (running) k.f.face = -Math.sin(k.a) >= 0 === (s > 0 === knot < WIND) ? 1 : -1;
          else k.f.face = k.f.x < ox ? 1 : -1;
        } else if (full >= 0) {
          // (the other one stands and looks at it)
          k.f.walking = false;
          if (!i) k.f.face = kids[1].f.x > k.f.x ? 1 : -1;
        } else if (joined || turn > 0) {
          const from = A0 + i * Math.PI,
            back = !joined || danceT / BEAT >= BACK2;
          k.a = goes(k.f, from, -1);
          if (!joined) place(k, Math.hypot(k.f.x - ox, k.f.z - oz));
          k.f.lift = joined ? 0.12 * bob : 0;
          k.f.walking = !still;
          // (he goes the way he looks; behind the pole, once he is past it, he looks at it, or his ribbon would lie across his face)
          const right = Math.cos(k.a) < 0,
            vx = Math.sin(k.a) * (back ? -1 : 1);
          k.f.face = !still && Math.sin(k.a) > 0.92 ? (vx > 0 ? 1 : -1) : right ? 1 : -1;
        } else if (k.jump <= 0 || close) {
          if (!dancing && !close) k.a += dt * 0.9;
          else {
            const d = off(k, i);
            k.a += Math.sign(d) * Math.min(Math.abs(d), dt * 2.8);
          }
          place(k);
          k.f.lift = 0;
          k.f.walking = !close || Math.abs(off(k, i)) > 0.02;
          k.f.face = Math.cos(k.a) < 0 ? 1 : -1;
          if (k.f.walking && Math.sin(k.a) > 0.7) k.f.face = -1;
        }
        // his ribbon ends in his hand (wound round the pole, it comes off lower down, out of the bow)
        band.lay(i, joined || turn > 0 ? turn : 0, handOf(k.f), {
          a0: joined || turn > 0 ? null : k.a,
          drop: wound * 0.95,
          tail: 0.32 * (1 - turn / ROUND) + 0.05
        });
      });
      // the sisters': in their hands, or hanging down the pole, swaying a little
      for (const j of [2, 3]) {
        const at = A0 + Math.PI * (j - 1.5),
          a = at + turn + Math.sin(t * 1.3 + j) * 0.3,
          out = 0.24 + Math.sin(t * 1.7 + j * 2) * 0.05,
          k = soft(held);
        loose.set(Math.cos(a) * out, 0.24 + j * 0.05, Math.sin(a) * out);
        if (k > 0 && sister) loose.lerp(handOf(j === 2 ? girl : sister), k);
        band.lay(j, turn, loose, { a0: at, tail: k * (0.32 * (1 - turn / ROUND) + 0.05), slack: 0.03 * k });
      }
    }
  };
}
