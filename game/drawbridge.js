// The drawbridge to the forest and its keeper (Oscar, 2026-12-22: "the bridge to the forest needs to be gated. we need to meet
// the fortune teller first"; and of this idea: "the drawbridge idea sounds nice yes"). The middle of the forest bridge stands
// straight up between two tall posts, on ropes that run to a winch on the lawn, where the bridge keeper stands.
//   before the hut   a tap on the keeper, the winch or the bridge: she walks over and thinks of the egg from the dream; the
//                    keeper scratches their head and thinks of the purple hut (S.gear.sawCave comes from set-kat.js)
//   after it         she thinks of the cave; the keeper is glad and makes room at the winch. A tap or a held finger turns the
//                    wheel, the planks come down as far as she turns it, and stay where they are when she lets go. A tap on
//                    the winch turns it; a tap anywhere else, on her too, lets go and is an ordinary tap
//   her own toy  once it is down for the story she may turn the wheel whenever she likes, both ways (Oscar, 2026-12-23: "we
//                should also be able to raise the bridge again ourselves"): a finger on the wheel turns it round, clockwise
//                down, the other way up; a tap or a held finger or key goes on the way it was going, and back again from
//                the end; up and down on the stick raise and lower. A push to the left, or a rest, and she is free. It
//                stays where she leaves it, but never shuts anybody out: with her over on the forest's side the keeper
//                lets it down himself, and a new visit to the game finds it down
// Down it stays down for this round of the story (S.gear.bridgeDown); with every new dream it is up again. No arrow and no
// glide of the camera from afar says it can be opened: the ball showed the cave, and she opens the way herself.
import { THREE, paper, slab, card, edgeMat, facet } from './kit.js';
import { bubbleOver } from './bubble.js';
import { EGG } from './quest.js';
import { CAVE, PURPLEHUT } from './fortune.js';
import { PEOPLE3 } from './people3.js';

/** how far the whole way down is, in turns of the wheel */
const TURNS = 3,
  UP = 1.47;
/** o: { x: the bridge's middle line, hinge: z where the leaf turns, len: how long it is (north from there), y: the deck,
 *  ground: the lawn's height, wood, dark: colours, winch: [x, z], keeper: [x, z] }. The set's measure */
export function drawbridge(S, o) {
  const { girl, sfx, gear } = S,
    P = c => paper(c),
    { x, hinge, len, y } = o,
    root = S.root;
  const put = (m, px, py, pz, to = root) => {
      m.position.set(px, py, pz);
      to.add(m);
      return m;
    },
    box = (w, h, d, c) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), P(c));
      m.castShadow = m.receiveShadow = true;
      return m;
    };
  /* the leaf: planks on two beams, turning about its near end */
  const leaf = new THREE.Group();
  leaf.userData.live = true;
  put(leaf, x, y, hinge);
  for (let z = -0.3; z > -len; z -= 0.32)
    leaf.add(
      slab(
        [
          [-0.65, z],
          [0.65, z],
          [0.65, z + 0.28],
          [-0.65, z + 0.28]
        ],
        0,
        0.06,
        P(o.wood),
        edgeMat
      )
    );
  for (const s of [-1, 1]) put(box(0.1, 0.1, len - 0.1, o.dark), s * 0.45, -0.11, -len / 2, leaf);
  /* the two tall posts with a beam across, a wheel for the rope at each end of it */
  const POST = 0.8,
    TOP = 2.75;
  for (const s of [-1, 1]) {
    put(box(0.16, TOP + 0.9, 0.16, o.dark), x + s * POST, y + (TOP - 0.9) / 2, hinge + 0.02);
    put(box(0.24, 0.1, 0.24, o.wood), x + s * POST, y + TOP + 0.05, hinge + 0.02);
    const w = new THREE.Mesh(facet(new THREE.CylinderGeometry(0.16, 0.16, 0.07, 10)), P('#E6B748'));
    w.rotation.x = Math.PI / 2;
    w.castShadow = true;
    put(w, x + s * POST, y + TOP - 0.26, hinge + 0.14);
    S.solid({ x: x + s * POST, z: hinge + 0.02, r: 0.08 });
  }
  put(box(POST * 2 - 0.1, 0.14, 0.12, o.dark), x, y + TOP - 0.12, hinge + 0.02);
  /* the winch: two feet, a drum, and a big wheel with a handle, facing us */
  const [wx, wz] = o.winch,
    WY = o.ground + 0.74;
  for (const s of [-1, 1]) {
    const leg = put(box(0.09, 0.95, 0.1, o.dark), wx + s * 0.2, o.ground + 0.4, wz - 0.12);
    leg.rotation.z = s * 0.38;
  }
  put(box(0.86, 0.09, 0.34, o.wood), wx, o.ground + 0.045, wz - 0.12);
  const drum = new THREE.Mesh(facet(new THREE.CylinderGeometry(0.17, 0.17, 0.3, 10)), P('#EFE2C6'));
  drum.rotation.x = Math.PI / 2;
  drum.castShadow = true;
  put(drum, wx, WY, wz - 0.16);
  const wheel = new THREE.Group();
  wheel.userData.live = true;
  put(wheel, wx, WY, wz + 0.04);
  {
    const ring = (r, n = 26) =>
      [...Array(n)].map((_, i) => [Math.cos((i / n) * 6.2832) * r, Math.sin((i / n) * 6.2832) * r]);
    put(card(ring(0.44), 0.05, P('#C0577A'), edgeMat, [ring(0.33)]), 0, 0, 0, wheel);
    for (let i = 0; i < 3; i++) {
      const b = put(box(0.07, 0.76, 0.04, '#D86B8E'), 0, 0, 0.02, wheel);
      b.rotation.z = (i * Math.PI) / 3;
    }
    put(card(ring(0.11, 12), 0.05, P('#E6B748'), edgeMat), 0, 0, 0.04, wheel);
    put(box(0.09, 0.09, 0.2, '#E6B748'), 0.385, 0, 0.12, wheel);
  }
  S.solid({ x: wx, z: wz - 0.1, r: 0.36 });
  /* the ropes: from the leaf's tip over the wheels up on the beam, and from there down to the drum */
  const ropeMat = P('#EFE2C6');
  const rope = () => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1, 0.045), ropeMat);
    m.userData.live = true;
    m.castShadow = true;
    root.add(m);
    return m;
  };
  const from = new THREE.Vector3(),
    to = new THREE.Vector3(),
    dir = new THREE.Vector3(),
    UPV = new THREE.Vector3(0, 1, 0);
  const stretch = (m, a, b) => {
    from.set(...a);
    to.set(...b);
    dir.subVectors(to, from);
    m.scale.y = dir.length();
    m.position.addVectors(from, to).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(UPV, dir.normalize());
  };
  const tips = [-1, 1].map(s => [s, rope()]);
  // (tied on halfway along the leaf: at its tip they hung before the camera all the way over)
  const ROPED = len * 0.52,
    beamY = y + TOP - 0.12;
  stretch(rope(), [wx, WY + 0.15, wz - 0.16], [x - POST, beamY, hinge + 0.16]);
  stretch(rope(), [x - POST, beamY, hinge + 0.16], [x + POST, beamY, hinge + 0.16]);

  /* the keeper */
  const [kx, kz] = o.keeper,
    man = S.figure('brugwachter', PEOPLE3.brugwachter);
  [man.x, man.z] = S.at([kx, kz]);
  man.face = 1;
  let look = 0;
  man.act = () => man.setFrame(look);
  S.solid({ x: kx, z: kz, r: 0.26 });

  /* what they think of */
  const night = { ...EGG, night: true },
    egg = bubbleOver(S, 'brug-ei', night, 0, 1.25),
    cave = bubbleOver(S, 'brug-grot', CAVE, 0, 1.25),
    hutThought = bubbleOver(S, 'brug-hut', PURPLEHUT, 0, 1.25),
    bubbles = [egg, cave, hutThought];

  const FULL = TURNS * Math.PI * 2,
    wall = S.wall(x, hinge + 0.16, 0.8, 0.1),
    WALL = wall[2],
    // (and the other end of the gap, for somebody who comes from the forest while it is still coming down)
    wall2 = S.wall(x, hinge - len - 0.1, 0.8, 0.1);
  let down = null, // how far the leaf is down, 0 up, 1 down (null: not yet set)
    turned = 0, // how far the wheel is turned
    want = 0,
    seenDown = 0,
    knock = 0,
    mode = null, // 'ask' | 'crank' | 'open'
    t = 0,
    idle = 0,
    agreed = false,
    off = false,
    free = false, // she turns it for fun: the story has it open
    raised = false, // ...and has left it up, or on its way
    way = 1, // which way a tap turns it: 1 down, -1 up
    push = null, // the finger or key now held: the way it turns, 1 or -1
    grip = null, // the finger on the wheel itself
    wait = 0,
    rest = 0;
  const lay = k => {
    down = k;
    turned = want = k * FULL;
    show();
  };
  const show = () => {
    // (it starts slowly out of its upright, as a heavy thing does)
    const a = UP * (1 - down) - Math.sin(knock * 26) * 0.035 * knock,
      tipY = y + Math.sin(a) * ROPED,
      tipZ = hinge - Math.cos(a) * ROPED;
    leaf.rotation.x = a;
    wheel.rotation.z = -turned;
    for (const [s, m] of tips) stretch(m, [x + s * POST, beamY, hinge + 0.02], [x + s * 0.6, tipY + 0.04, tipZ]);
    wall[2] = wall2[2] = down >= 1 ? -1 : WALL;
  };
  /** shut in the story, from the dream until she has let it down */
  const STORY = !new URLSearchParams(location.search).has('set');
  const shut = () => STORY && !gear.bridgeDown && (S.quest.stage === 'dream' || S.quest.stage === 'zoek');

  const [cx, cz] = S.at([(wx + x) / 2 + 0.1, hinge + 2.9]);
  const talk = {
    cinema: true,
    look: [cx, cz],
    rate: 1,
    shot: {
      ax: cx,
      az: cz,
      span: 8.4,
      far: 9.5, // (no further back: grandma's house stands there)
      tall: 6.4,
      rise: 0.24,
      riseTall: 0.34,
      ly: 0.86,
      // (it looks at this spot and not at her: with 1 here it slid over to her as she let go, behind the roofs)
      fx: 0,
      fz: 0,
      lag: 1,
      yaw: 0,
      dof: 0.4,
      range: 4
    },
    step: dt => stepTalk(dt)
  };
  const [ex, ez] = S.at([(wx + x) / 2 + 0.3, hinge + 2.3]);
  const crank = {
    look: [ex, ez],
    rate: 0.9,
    shot: {
      ax: ex,
      az: ez,
      span: 9.8,
      far: 10.2,
      tall: 7.4,
      rise: 0.26,
      riseTall: 0.36,
      ly: 0.6,
      fx: 0,
      fz: 0,
      lag: 1,
      yaw: 0,
      dof: 0.2,
      range: 7
    },
    step: (dt, p) => (free ? stepFree(dt, p) : stepCrank(dt, p)),
    /** a finger on the winch takes hold of its wheel */
    touch: (far, cx, cy) => {
      const a = mode === 'crank' && onWinch(cx, cy);
      if (!a) return false;
      grip = { a: a[0], sum: 0 };
      return turnIt;
    },
    /** a tap anywhere else, on her too: she lets go, and it is an ordinary tap */
    past: (cx, cy) => {
      if (mode !== 'crank' || onWinch(cx, cy)) return;
      letGo();
      // (on the raised bridge or the keeper that same tap would put her straight back at the winch)
      letGoAt = performance.now();
    }
  };
  const ASK = S.at([kx + 1.0, kz + 0.2]),
    TURN = S.at([wx - 0.72, wz + 0.12]);
  // (when each thing happens: she asks; the keeper wonders, and thinks of the hut, or is glad)
  const ASKED = 3.4,
    IDEA = 5.6,
    DONE = 9.6,
    GLAD = 3.2,
    ROOM = 4.8;
  const stepTalk = dt => {
    const was = t,
      at = b => was < b && t >= b;
    t += dt;
    girl.walking = false;
    girl.view = 'side';
    girl.face = -1;
    if (at(0.5)) (gear.sawCave ? cave : egg).show(gear.sawCave ? 3.4 : 3.0, girl);
    if (gear.sawCave) {
      if (at(GLAD)) {
        look = 2;
        man.hopV = 1.8;
        (sfx.giggle || sfx.peep)();
      }
      if (t >= ROOM) {
        look = 3;
        agreed = true;
        mode = null;
        S.stopPlay();
        // (not from in here: the stage forgets where she is going once a film's step is over)
        off = true;
      }
      return;
    }
    if (at(ASKED)) {
      look = 1;
      sfx.hum ? sfx.hum(0.8) : sfx.peep();
    }
    if (at(IDEA)) {
      look = 3;
      man.hopV = 1.4;
      sfx.chime();
      hutThought.show(DONE - IDEA + 1.2, man, null, -1);
    }
    if (t >= DONE) {
      look = 0;
      mode = null;
      S.stopPlay();
    }
  };
  const toWinch = () =>
    S.walkThen(
      ...TURN,
      () => {
        if (mode || S.playing()) return;
        mode = 'crank';
        idle = rest = 0;
        free = !shut();
        grip = push = null;
        wait = 0;
        want = turned;
        // (the first tap takes hold and turns it a little at once)
        if (free) nudge();
        else way = 1;
        S.play(crank);
      },
      0.5
    );
  /* the wheel under a finger: [its angle, how far from the middle] */
  const hub = new THREE.Vector3(),
    onWheel = (cx, cy) => {
      wheel.getWorldPosition(hub);
      const p = S.fingerAt(cx, cy, hub);
      return p && [Math.atan2(p.y - hub.y, p.x - hub.x), Math.hypot(p.x - hub.x, p.y - hub.y)];
    };
  /** the finger on the wheel or its foot (not as far as where she stands): as onWheel says it, else null */
  const onWinch = (cx, cy) => {
    const a = onWheel(cx, cy);
    if (!a) return null;
    const dx = Math.cos(a[0]) * a[1],
      dy = Math.sin(a[0]) * a[1];
    return a[1] < 0.62 || (Math.abs(dx) < 0.55 && dy < 0 && dy > -0.85) ? a : null;
  };
  const turnIt = {
    move(cx, cy) {
      const q = grip && onWheel(cx, cy);
      if (!q || mode !== 'crank') return;
      // (straight over the hub the angle means nothing)
      if (q[1] < 0.06) return;
      let d = q[0] - grip.a;
      d -= Math.round(d / 6.2832) * 6.2832;
      grip.a = q[0];
      grip.sum += Math.abs(d);
      // (clockwise lets it down)
      if (grip.sum > 0.12) {
        want = Math.max(0, Math.min(FULL, want - d));
        if (Math.abs(d) > 0.01) way = d < 0 ? 1 : -1;
      }
    },
    end() {
      const tap = grip && grip.sum <= 0.12;
      grip = null;
      if (tap && mode === 'crank') nudge();
    },
    cancel() {
      grip = null;
    }
  };
  /** a tap: about a third of the way on; from an end, back */
  const nudge = () => {
    if (free) turnBack();
    want = Math.max(0, Math.min(FULL, (way > 0 ? Math.max(want, turned) : Math.min(want, turned)) + way * Math.PI));
  };
  const turnBack = () => {
    if (turned >= FULL - 1e-3) way = -1;
    else if (turned <= 1e-3) way = 1;
  };
  /** her unicorn or her sister on the planks, or beyond them: then it does not go up */
  const someone = () => {
    const z = S.zus && S.zus(),
      [bx, bz] = S.at([x, hinge]);
    return [S.uni, z && z.out ? z : null].some(
      f => f && f.g.visible && !f.away && Math.abs(f.x - bx) < 1.2 && f.z < bz + 0.25 && f.z > bz - 12
    );
  };
  const stepFree = (dt, p) => {
    girl.x += (TURN[0] - girl.x) * Math.min(1, dt * 6);
    girl.z += (TURN[1] - girl.z) * Math.min(1, dt * 6);
    girl.walking = false;
    girl.view = 'side';
    girl.face = 1;
    girl.poseName = 'hold';
    if (p.act) nudge();
    if (p.x < 0 && !grip) return letGo();
    if (p.x || p.y) {
      if (!push) {
        turnBack();
        // (a push up or down means that way, unless it is there already)
        if (p.y < 0 && turned > 1e-3) way = -1;
        if (p.y > 0 && turned < FULL - 1e-3) way = 1;
        push = way;
      }
      want = Math.max(0, Math.min(FULL, turned + push * 0.9));
    } else push = null;
    if (want < turned && someone()) {
      // (the keeper scratches their head: there is somebody on it)
      want = turned;
      if (!wait) sfx.hum ? sfx.hum(0.6) : sfx.peep();
      wait = 1.2;
      look = 1;
    } else if (wait > 0 && (wait -= dt) <= 0) {
      wait = 0;
      look = 0;
    }
    const gap = want - turned,
      go = Math.sign(gap) * Math.min(Math.abs(gap), dt * (grip ? 9 : 4.2));
    if (Math.abs(go) > 1e-4) {
      rest = 0;
      const was = down;
      turned += go;
      click += Math.abs(go);
      girl.lean = -Math.sin(turned) * 0.07;
      if (click > 0.52) {
        click = 0;
        sfx.ratchet();
      }
      down = turned > FULL - 1e-3 ? 1 : turned < 1e-3 ? 0 : turned / FULL;
      raised = down < 1;
      look = 0;
      show();
      if (down === 1 && was < 1) landed();
      if (down === 0 && was > 0) {
        look = 2;
        knock = 0.5;
        sfx.thud(0.8);
      }
    } else if (!grip && !push) {
      // (left alone she lets go of it: sooner when it is all the way up or down)
      rest += dt;
      if (rest > (down === 0 || down === 1 ? 2.2 : 5)) letGo();
    }
  };
  const letGo = () => {
    mode = null;
    free = false;
    grip = push = null;
    want = turned;
    look = 0;
    girl.lean = 0;
    girl.poseName = null;
    S.stopPlay();
  };
  /** the planks come down on the other half: a thud and a splash, and the keeper's arms go up. Nobody hops: she and the
   *  keeper hopping a hand's height in the same instant looked like a stutter of the picture */
  const landed = () => {
    look = 2;
    knock = 1;
    sfx.thud(1.4);
    sfx.splash();
    const [tx, tz] = S.at([x, hinge - len]);
    for (const s of [-0.7, 0, 0.7])
      S.confetti(tx + s, y + 0.25, tz, ['#EAF7F4', '#9FD3DC', '#F6EFE2'], 7, undefined, 2);
  };
  /** she is over the water or on the forest's side: nobody may be shut out there */
  const beyond = () => {
    const [bx, bz] = S.at([x, hinge]);
    return ['bos', 'hol', 'boomhut', 'blokhut', 'heksenkamer'].includes(S.where()) || (Math.abs(girl.x - bx) < 1 && girl.z < bz - 0.1);
  };
  let click = 0;
  const stepCrank = (dt, p) => {
    girl.x += (TURN[0] - girl.x) * Math.min(1, dt * 6);
    girl.z += (TURN[1] - girl.z) * Math.min(1, dt * 6);
    girl.walking = false;
    girl.view = 'side';
    girl.face = 1;
    if (mode === 'open') {
      girl.poseName = null;
      t += dt;
      if (t > 2.6) {
        mode = null;
        look = 0;
        S.stopPlay();
      }
      return;
    }
    girl.poseName = 'hold';
    // a tap is about a third of a turn; a finger (or a key) held down keeps it going
    if (p.act) want = Math.max(want, turned) + Math.PI;
    if (p.x || p.y) want = Math.max(want, turned + 0.9);
    want = Math.min(FULL, want);
    const go = Math.min(want - turned, dt * 4.2);
    if (go > 1e-4) {
      idle = 0;
      turned += go;
      click += go;
      girl.lean = -Math.sin(turned) * 0.07;
      if (click > 0.52) {
        click = 0;
        sfx.ratchet();
      }
      down = turned / FULL;
      look = 0;
      show();
    } else {
      // (left alone a good while the keeper throws up their arms a moment: no more than that)
      idle += dt;
      if (idle > 9) {
        idle = 0;
        look = 2;
        seenDown = 1.2;
      }
    }
    if (down >= 0.9999) {
      down = 1;
      mode = 'open';
      t = 0;
      girl.lean = 0;
      gear.bridgeDown = true;
      S.save();
      landed();
      show();
      S.coins.reward('brug', girl.x, 1, girl.z);
    }
  };
  let letGoAt = -1e9;
  const ask = () => {
    if (S.playing() || mode || performance.now() - letGoAt < 80) return;
    if (!shut() && raised) return toWinch();
    if (!shut()) {
      // (open: the keeper waves)
      look = 2;
      man.hopV = 1.6;
      sfx.hello ? sfx.hello() : sfx.peep();
      seenDown = 1.4;
      return;
    }
    if (agreed && gear.sawCave) return toWinch();
    S.walkThen(
      ...ASK,
      () => {
        if (mode || S.playing() || !shut()) return;
        mode = 'ask';
        t = 0;
        S.play(talk);
      },
      0.5
    );
  };
  man.onTap = ask;
  const atWheel = () =>
    shut() ? ask() : S.playing() || mode || performance.now() - letGoAt < 80 ? null : toWinch();
  // (the whole winch takes the tap, its foot and the gap between the legs too: a finger that missed the wheel's rim there
  // was a tap on the ground behind it, and she walked round to the back of it)
  const whole = new THREE.Mesh(new THREE.BoxGeometry(1.04, 1.24, 0.4), new THREE.MeshBasicMaterial({ visible: false }));
  whole.userData.live = true;
  whole.userData.walkIn = true;
  put(whole, wx, o.ground + 0.62, wz);
  for (const m of [wheel, drum, whole]) S.tap(m, atWheel, m === wheel ? 'windas' : undefined);
  S.tap(leaf, () => (shut() || raised) && ask(), 'ophaalbrug');

  return {
    shut,
    /** she cannot walk over it now: shut in the story, or raised by herself */
    closed: () => shut() || raised,
    ask,
    state: () => ({
      down,
      raised,
      free,
      /** (for tests) the wheel's middle, in the world */
      hub: wheel.getWorldPosition(new THREE.Vector3()).toArray(),
      shut: shut(),
      mode,
      turned,
      agreed,
      look,
      t,
      hut: hutThought.on(),
      egg: egg.on(),
      cave: cave.on()
    }),
    step({ dt }) {
      // (she is over there already: an older save in the forest, a story point. Then it lies down, unseen)
      if (shut() && ['bos', 'hol', 'boomhut', 'blokhut', 'heksenkamer'].includes(S.where())) gear.bridgeDown = true;
      const k = shut() ? 0 : 1;
      if (!k) raised = false;
      if (raised && !mode && !S.flying() && beyond()) {
        // the keeper lets it down for her
        look = 3;
        down = Math.min(1, down + dt * 0.4);
        turned = want = down * FULL;
        show();
        if (down === 1) {
          raised = false;
          landed();
          seenDown = 1.4;
        }
      }
      if (down === null || (!mode && !raised && (k ? down < 1 : down >= 1))) {
        agreed = false;
        lay(k);
      }
      if (knock > 0) {
        knock = Math.max(0, knock - dt * 1.6);
        show();
      }
      if (seenDown > 0 && (seenDown -= dt) <= 0) look = 0;
      if (off && !S.playing()) {
        off = false;
        toWinch();
      }
      for (const b of bubbles) b.step(dt);
    }
  };
}
