// The stage on the candy island's square with the cake folded up in it, and the gummy bear beside it who hides the lost star
// (docs/islands/regenboog-party-plan.md, "The story, beat by beat").
//   the stage   low and round, a plain party floor she can walk on. Nobody would think there is a cake in it
//   the bear    huge, behind a lollipop far too thin, the star behind his back, and it glows. While she looks or walks his way he
//               stands still with his eyes shut; when she goes on he peeks out after her. A tap on him, or walking up to him: he
//               is found, and thinks of what is still missing on the party table, one cloud at a time (a sweet, a balloon)
//   he wraps    all three things there: the sheet of paper flies to him, he turns his back and rustles, and light shines out
//               round him. Then it is evening, and he has a star-shaped parcel behind his back (gear.wrapped)
//   the party   the next tap on him: he throws the three hats onto their heads, they go and stand on the stage, and he holds out a
//               small box with one big red button. She presses it (after a while he does). Every light goes out; then the
//               cake shoots up under their feet, all four tiers. From there on mamafly.js has the film
import { THREE, paper, slab, circlePts, whiteEdge } from './kit.js';
import { E, U, P, C, piece, ink, line } from './cut.js';
import { lanternCake } from './lanterncake.js';
import { GOMBEER } from './gummy.js';
import { LOLLY } from './sweetcards.js';
import { parcelCard } from './partytable.js';
import { paperCard, redraw, SAMPLE } from './paperworks.js';
import { skyStar } from './loststar.js';
import { bubbleOver } from './bubble.js';
import { come as sisterCome, run as goTo } from './sister.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  mix = (a, b, k) => a + (b - a) * k,
  ease = k => ((k = clamp(k, 0, 1)), k * k * (3 - 2 * k));
const BIG = 0.69, // how big the cake is
  RING = 2.95, // the stage: its step, and its floor
  FLOOR = 2.62,
  LOW = 0.18,
  HIGH = 0.37,
  FLAP = 0.17, // from one tier to the next as it shoots up
  WAIT = 8, // so long the button waits for her
  DARK = 2.6;
// the bear's drawings (gummy.js): eyes shut tight, looking, arms up, his back, one arm out
const SHUT = 8,
  LOOKS = 0,
  GLAD = 1,
  BACK = 15,
  GIVES = 16;

/** what he thinks of: a wrapped sweet, and a balloon */
const SWEET = {
  w: 170,
  h: 120,
  frames: 1,
  draw(g) {
    for (const s of [-1, 1])
      piece(
        g,
        '#f7a9c0',
        P([
          [85 + s * 34, 60],
          [85 + s * 74, 30],
          [85 + s * 66, 60],
          [85 + s * 74, 90]
        ]),
        0.6
      );
    piece(g, '#e8607f', E(85, 60, 42, 36), 0.8);
    for (const x of [-16, 8])
      line(g, '#fbd3de', 8, [
        [85 + x, 34],
        [85 + x + 10, 86]
      ]);
    ink(g, 'rgba(255,255,255,.7)', E(66, 44, 9, 6, -0.6));
  }
};
const BALLOON = {
  w: 120,
  h: 170,
  frames: 1,
  draw(g) {
    piece(g, '#8a6250', C(60, 98, 64, 162, 2, 2), 0.2);
    piece(
      g,
      '#f2c65c',
      U(
        E(60, 56, 42, 48),
        P([
          [51, 112],
          [69, 112],
          [60, 98]
        ])
      ),
      0.8
    );
    ink(g, 'rgba(255,255,255,.65)', E(44, 38, 8, 14, 0.4));
  }
};
/** his small box with one big red button; 1: pressed in */
const BUTTON = {
  w: 150,
  h: 130,
  frames: 2,
  draw(g, f) {
    piece(g, '#f7dc78', C(32, 86, 118, 86, 30, 30), 0.8);
    ink(g, '#e6bf4e', C(34, 108, 116, 108, 7, 7));
    piece(g, '#fffaf2', E(75, 70, 46, 30), 0.5);
    piece(g, '#a8283a', E(75, 66, 38, 24), 0.3);
    const y = f ? 60 : 44;
    piece(g, '#c9334a', U(E(75, y + 10, 36, 23), E(75, y + 3, 36, 23)), 0.4);
    piece(g, '#ee4b5f', E(75, y, 36, 22), 0.2);
    ink(g, 'rgba(255,255,255,.6)', E(62, y - 9, 13, 5, -0.25));
  }
};

/** x, z: the stage's middle; bear: [x, z] where he stands (the set's measure, on the ground at 0). mama(): mamafly.js */
export function foldingCake(S, x, z, bearAt, mama) {
  const { girl, sfx, root, gear } = S,
    me = {},
    [cx, cz] = S.at([x, z]),
    [bx, bz] = S.at(bearAt),
    // where he stands at the party: on the stage's right, clear of his lollipop
    SIDE = [cx + 3.95, cz + 0.95];
  const uni = () => (S.uni && !S.uni.away ? S.uni : null);

  /* ---------------- what is drawn ---------------- */
  const cake = lanternCake(),
    TOP = 0.035 + BIG * cake.height([1, 1, 1, 1]),
    R = 1.9 * BIG;
  cake.g.position.set(x, 0.035, z);
  cake.g.scale.setScalar(BIG);
  // (it has a solid of its own, below)
  cake.g.userData.live = cake.g.userData.walkIn = true;
  cake.g.visible = false;
  root.add(cake.g);
  const stage = new THREE.Group();
  stage.userData.live = stage.userData.walkIn = true;
  stage.position.set(x, 0, z);
  {
    const disc = (r, y, h, c, side = whiteEdge) => stage.add(slab(circlePts(r, 4, 64), y, h, paper(c), side));
    disc(RING, LOW, LOW, '#f4a6c4', paper('#e98fb0'));
    disc(RING - 0.09, LOW + 0.012, 0.012, '#f7bfd3');
    disc(FLOOR, HIGH, HIGH - LOW, '#fff4dc', paper('#f0cf9c'));
    disc(FLOOR - 0.28, HIGH + 0.012, 0.012, '#9ed9cf');
    disc(FLOOR - 0.42, HIGH + 0.024, 0.012, '#fff8e8');
  }
  root.add(stage);

  // (the cake's own solid, only while it stands tall: `of`, they stand on it)
  const solid = S.solid({ x, z, r: 0.01, of: ['girl', 'zus', 'unicorn'] }),
    disc = r => circlePts(r, 985, 32).map(([a, b]) => [a + x, b + z]),
    floor = S.floor(TOP, disc(R)),
    flats = [S.floor(HIGH + 0.024, disc(FLOOR)), S.floor(LOW + 0.012, disc(RING))];
  floor.off = true;

  const bear = S.figure('gombeer', { ...GOMBEER, size: 2.9 }),
    lolly = S.figure('gombeerlolly', { ...LOLLY, frames: 4, still: true, size: 4 });
  bear.x = bx;
  bear.z = bz;
  lolly.x = bx;
  lolly.z = bz + 0.36;
  lolly.thing = true;
  lolly.with = bear;
  bear.setFrame(SHUT);
  S.solid({ x: bearAt[0], z: bearAt[1], r: 0.72, of: ['gombeerlolly', 'gombeer'] });
  // what he has behind his back: the star, later the parcel with the star glowing through it
  const star = skyStar(S, 'verloren-ster-taart', 0.95),
    PARCEL = parcelCard(() => gear.paper || SAMPLE),
    parcel = S.figure('sterpakje', { ...PARCEL, size: 1.05 }),
    box = S.figure('grote-knop', { ...BUTTON, size: 1.1 });
  for (const f of [parcel, box]) {
    f.thing = f.fx = f.finger = true;
    f.g.visible = false;
  }
  star.f.finger = true;
  const clue = [
    ['snoep', SWEET, 0.8],
    ['ballon', BALLOON, 1.05],
    ['papier', paperCard(() => SAMPLE), 0.85]
  ].map(([n, spec, size]) => bubbleOver(S, 'gedachte-gombeer-' + n, { ...spec, size, frames: 1 }, 0, 1.4));
  const missing = () => [!(gear.sweets || []).length, !gear.lambDown || !!S.shared.balloonsComing, !gear.paper || !!S.shared.paperComing];

  /* ---------------- how it moves: a spring in every tier ---------------- */
  const ks = [0, 0, 0, 0],
    vs = [0, 0, 0, 0],
    rest = [0, 0, 0, 0];
  let state = 'flat', // 'flat' | 'lift' (the party begins: hats, button, up) | 'up'
    lean = 0,
    vl = 0,
    time = 0,
    t = 0;
  const later = [],
    wait = (s, f) => later.push({ at: time + s, f });
  const springs = dt => {
    for (let i = 0; i < 4; i++) {
      vs[i] += (-130 * (ks[i] - rest[i]) - 10 * vs[i]) * dt;
      ks[i] += vs[i] * dt;
      if (ks[i] < 0) ((ks[i] = 0), (vs[i] *= -0.25));
      if (ks[i] > 1.13) ((ks[i] = 1.13), (vs[i] *= -0.3));
    }
    vl += (-60 * lean - 3.2 * vl) * dt;
    lean += vl * dt;
  };
  const V = new THREE.Vector3();
  /** a spot on its top as it stands now, `a`, `b` steps from the middle, in the world's measure */
  const onIt = (a, b) => V.set(a / BIG, cake.ice, b / BIG).applyMatrix4(cake.top.matrixWorld);
  const pose = () => {
    cake.pose(ks, lean);
    cake.g.updateWorldMatrix(true, true);
  };
  pose();
  /** the stage is there, or the cake that came out of it */
  const swap = up => {
    stage.visible = !up;
    cake.g.visible = up;
    for (const f of flats) f.off = up;
    solid.move(x, z, up ? 2.55 : 0.01);
  };

  /* ---------------- the bear ---------------- */
  let found = false,
    party = false, // he stands beside the stage
    shake = 0,
    quiet = 9,
    was = 9,
    away = 0,
    hide = 0,
    wraps = -1,
    evening = false,
    asks = null,
    holding = false,
    calm = false,
    nobody = false; // nobody looks out of the cake's little doors: they would draw the eye
  const giggle = () => {
    shake = 1;
    quiet = 11 + Math.random() * 6;
    sfx.gummy();
  };
  // (his thoughts come out from the ear on the stage's side)
  const ear = { x: bx - 0.95, z: bz + 0.4, y: 0 };
  /** one cloud at a time, of what is not there yet */
  const think = () => {
    if (asks || gear.babyFell) return;
    const list = missing().flatMap((m, i) => (m ? [i] : []));
    if (list.length) asks = { list, t: 0, n: -1 };
  };
  const stepThink = dt => {
    clue.forEach(c => c.step(dt));
    if (!asks) return;
    if (S.playing()) {
      clue.forEach(c => c.hide());
      asks = null;
      return;
    }
    const n = Math.floor(asks.t / 3.1);
    asks.t += dt;
    if (n === asks.n) return;
    asks.n = n;
    if (n >= asks.list.length) asks = null;
    else clue[asks.list[n]].show(2.8, ear, 2.5, -1);
  };
  const caught = () => {
    found = true;
    giggle();
    bear.hopV = 2;
    wait(0.9, think);
  };
  const ready = () => !!gear.wrapped && !gear.babyFell && !gear.sawMama && wraps < 0;
  const askBear = () => {
    if (S.playing()) return;
    if (party || state !== 'flat' || wraps >= 0) {
      giggle();
      if (wraps < 0) bear.hopV = 1.8;
      return;
    }
    if (ready() && uni() && S.quest.stage === 'baby') return S.walkThen(bx - 1.7, bz + 1.9, lift, 0.7);
    if (!found) return caught();
    giggle();
    bear.hopV = 1.6;
    think();
  };
  bear.onTap = lolly.onTap = star.f.onTap = parcel.onTap = askBear;
  let printed = null;
  /** what he holds, behind him: only a tip of it and a little of its light ever show, what it is stays a surprise */
  const holds = () => {
    const has =
      gear.star === 'cake' && !!gear.island && !S.shared.starFell && !gear.babyFell && S.where() === 'regenboog';
    if (!has || me.gone) {
      if (!me.gone) star.put(null);
      parcel.g.visible = false;
      return;
    }
    const out = mix(0.5, 0.3, hide),
      px = bear.x + out,
      py = 0.62 + 0.12 * hide + Math.sin(time * 1.7) * 0.02 + bear.lift,
      pz = bear.z - 0.22,
      pulse = 0.35 + 0.15 * Math.sin(time * 2.4);
    if (wraps >= 0) {
      // he works at it with his back to us: the light comes out all round him
      const k = ease((wraps - 1.4) / 0.8) * (1 - 0.5 * ease((wraps - 5) / 1));
      star.put({
        x: bear.x,
        y: 0.95,
        z: bear.z - 0.35,
        spin: 0,
        size: 1,
        glow: 0.4 + 1.1 * k + 0.2 * Math.sin(time * 11) * k
      });
      parcel.g.visible = false;
      return;
    }
    const wrapped = !!gear.wrapped;
    star.put({
      x: px,
      y: py + (wrapped ? 0.2 : 0),
      z: pz - (wrapped ? 0.04 : 0),
      spin: 0.12 + shake * 0.2 * Math.sin(time * 20),
      size: wrapped ? 0.8 : 1,
      glow: pulse
    });
    parcel.g.visible = wrapped;
    // (in the paper they made themselves)
    if (wrapped && gear.paper && printed !== gear.paper) {
      printed = gear.paper;
      redraw(parcel.mat.map, PARCEL, 1.25);
    }
    if (!wrapped) return;
    parcel.x = px;
    parcel.z = pz;
    parcel.floatY = parcel.y = py;
    parcel.lean = 0.12;
  };
  const stepWrap = dt => {
    const before = wraps,
      at = q => before < q && wraps >= q;
    wraps += dt;
    if (at(0.1)) {
      giggle();
      S.shared.paperTo = [bearAt[0] - 0.3, 1.5, bearAt[1] + 0.3];
    }
    if (at(1.5)) {
      bear.hopV = 1.6;
      bear.setFrame(BACK);
    }
    for (const q of [2.0, 2.7, 3.5, 4.3, 5.0]) if (at(q)) sfx.rustle();
    bear.lean = wraps > 1.6 && wraps < 5.6 ? Math.sin(wraps * 13) * 0.035 : 0;
    bear.lift = 0;
    if (wraps < 6) return;
    wraps = -1;
    gear.wrapped = true;
    S.shared.paperTo = null;
    S.save();
    bear.hopV = 2;
    sfx.chime();
    found = false;
    away = 0;
  };
  const stepBear = dt => {
    shake = Math.max(0, shake - dt * 0.9);
    if (party) {
      if (state !== 'lift') {
        if (bear.frame !== (holding ? GIVES : calm ? LOOKS : GLAD))
          bear.setFrame(holding ? GIVES : calm ? LOOKS : GLAD);
        if (!S.playing()) bear.lean += (Math.sin(time * 2) * 0.04 - bear.lean) * Math.min(1, dt * 5);
      }
      lolly.lean = 0;
      return;
    }
    const d = Math.hypot(girl.x - bx, girl.z - bz),
      here = S.where() === 'regenboog' && d < 16;
    // all three things are there, and she can see him: he wraps. After it, or in a game opened again then, it is evening
    if (here && !S.playing() && gear.star === 'cake' && !gear.babyFell && !gear.sawMama) {
      if (!gear.wrapped && wraps < 0 && d < 13 && !missing().some(q => q)) wraps = 0;
      if (gear.wrapped && wraps < 0 && !evening) {
        evening = true;
        mama().evening();
      }
    }
    if (!gear.wrapped) evening = false;
    if (wraps >= 0) return stepWrap(dt);
    // (does she come his way, or look at him from near by)
    const nears = girl.walking && was - d > dt * 0.35,
      sees = nears || (d < 5 && girl.view === 'side' && Math.sign(bx - girl.x) === girl.face);
    was = d;
    away = sees ? 0 : away + dt;
    if (here && !S.playing()) {
      if (!found && d < 2.1) caught();
      // (away a good while: he hides again)
      else if (found && d > 9) found = false;
      quiet -= dt;
      if (quiet < 0 && d < 6 && !found && gear.star === 'cake') giggle();
    }
    const peeks = !found && away > 0.7,
      frame = found ? LOOKS : peeks ? LOOKS : SHUT;
    if (bear.frame !== frame) bear.setFrame(frame);
    // (quick, behind his back with it: she is looking)
    hide += ((found || !peeks ? 1 : 0) - hide) * Math.min(1, dt * 9);
    const out = found ? 0.17 : peeks ? (girl.x < bx ? 1 : -1) * 0.09 : 0;
    bear.lean += (out - bear.lean) * Math.min(1, dt * 5);
    bear.lift = Math.abs(Math.sin(shake * 18)) * 0.05 * Math.min(1, shake * 3);
    lolly.lean = Math.sin(shake * 24) * 0.045 * shake;
  };
  bear.lean = 0;

  /* ---------------- the party begins ---------------- */
  // where they stand, in steps from the stage's middle: on the lawn for the hats, on the stage at the button, and once it is a cake
  const GATHER = { girl: [1.7, 3.55], zus: [-0.55, 3.6], uni: [0.55, 3.95] },
    ONSTAGE = { girl: [1.95, 0.5], zus: [0.75, 0.2], uni: [-0.4, 0.65] },
    SEAT = { girl: [0.78, 0.2], zus: [0.02, 0.02], uni: [-0.72, 0.42] };
  let riders = [],
    pressed = false;
  const riding = () => {
    const out = [{ who: 'girl', f: girl }],
      s = S.zus(),
      u = uni();
    if (s && s.out && s.owner && !s.leave) out.push({ who: 'zus', f: s });
    if (u) out.push({ who: 'uni', f: u });
    return out;
  };
  const settle = f => {
    f.walking = f.strolling = false;
    f.poseName = null;
  };
  const shot = {
    span: 11,
    tall: 9,
    rise: 0.18,
    riseTall: 0.24,
    ly: 1.0,
    fy: 0,
    fx: 1,
    fz: 1,
    lag: 1,
    min: 3,
    yaw: 0,
    dof: 0.2,
    range: 8
  };
  const press = byBear => {
    if (pressed) return;
    pressed = true;
    box.setFrame(1);
    box.mat.emissiveIntensity = 0;
    box.hopV = 0;
    sfx.click();
    sfx.thud(0.5);
    if (byBear) bear.hopV = 1.4;
    else {
      girl.poseName = 'up';
      girl.hopV = 1.8;
    }
    toy.ph = 'dark';
    t = 0;
  };
  /** everybody walks to their spot; true once all are there */
  const walkTo = (spots, dt, v = 2.6) => {
    let all = true;
    for (const q of riders) {
      if (!goTo(q.f, cx + spots[q.who][0], cz + spots[q.who][1], dt, v)) all = false;
      if (q.who === 'uni') q.f.strolling = q.f.walking;
    }
    return all;
  };
  const look = to => {
    for (const q of riders) {
      settle(q.f);
      q.f.view = 'side';
      q.f.face = Math.sign(to - q.f.x) || 1;
    }
  };
  const toy = {
    cinema: true,
    look: [cx, cz],
    rate: 1.2,
    shot,
    touch(d, px, py) {
      if (toy.ph !== 'button') return null;
      const p = S.fingerAt(px, py, new THREE.Vector3(box.x, 0, box.z));
      if (p && Math.hypot(p.x - box.x, p.y - box.y - 0.5) < 1.1) press();
      else {
        // (beside it: he holds it out once more)
        box.hopV = 1.6;
        sfx.squeak();
      }
      return true;
    },
    step(dt, inp) {
      const before = t,
        at = q => before < q && t >= q;
      t += dt;
      const u = uni();
      if (u) u.busy = true;
      if (toy.ph === 'gather') {
        // he comes out from behind his lollipop, they come and stand before the stage
        const k = ease(t / 1.6);
        bear.x = mix(bx, SIDE[0], k);
        bear.z = mix(bz, SIDE[1], k);
        bear.lean = k < 1 ? Math.sin(t * 9) * 0.07 : 0;
        bear.setFrame(GLAD);
        hide += (1 - hide) * Math.min(1, dt * 6);
        if ((!walkTo(GATHER, dt) || k < 1) && t < 9) return;
        look(bear.x);
        toy.ph = 'hats';
        t = 0;
        mama().party.ready();
        [bear.x, bear.z] = SIDE;
        return;
      }
      if (toy.ph === 'hats') {
        // one by one onto their heads. Now they know
        if (at(0.5)) mama().party.hatsFrom([bear.x - 0.9, 1.9, bear.z + 0.1]);
        for (const i of [0, 1, 2]) if (at(0.5 + i * 0.95)) bear.hopV = 1.5;
        for (const [i, who] of ['girl', 'uni', 'zus'].entries()) {
          const q = riders.find(r => r.who === who);
          if (q && at(1.75 + i * 0.95)) q.f.hopV = who === 'uni' ? 2.6 : 2;
        }
        if (at(3.7)) sfx.neigh();
        if (at(4.6)) for (const q of riders) if (q.who !== 'uni') q.f.view = 'front';
        if (t < 5.6) return;
        toy.ph = 'stage';
        t = 0;
        toy.look = [cx + 1.7, cz + 0.6];
        Object.assign(shot, { span: 9.8, ly: 1.0, rise: 0.4, riseTall: 0.42 });
        return;
      }
      if (toy.ph === 'stage') {
        if (!walkTo(ONSTAGE, dt, 2.1) && t < 8) return;
        look(bear.x);
        toy.ph = 'button';
        t = 0;
        pressed = false;
        bear.setFrame(GIVES);
        bear.lean = 0;
        bear.hopV = 1.4;
        box.setFrame(0);
        sfx.pop?.();
        return;
      }
      if (toy.ph === 'button') {
        const k = ease(t / 0.4),
          s = k * (1 + 0.3 * Math.sin(k * Math.PI));
        box.g.visible = true;
        box.g.scale.setScalar(Math.max(0.001, s));
        box.x = bear.x - 1.08;
        box.z = bear.z + 0.12;
        // (flat on his paw, which shows below it)
        box.floatY = box.y = 1.2;
        box.lean = 0;
        // (it is evening: the button has a light of its own, slowly brighter and dimmer)
        if (box.mat.emissiveMap !== box.mat.map) {
          box.mat.emissiveMap = box.mat.map;
          box.mat.emissive.set('#ffffff');
          box.mat.needsUpdate = true;
        }
        box.mat.emissiveIntensity = 0.42 + 0.16 * Math.sin(t * 3.2);
        if (at(2.8) || at(5.4)) {
          box.hopV = 1.7;
          sfx.squeak();
        }
        if (inp?.act && t > 0.5) press();
        else if (t > WAIT) press(true);
        return;
      }
      if (toy.ph === 'dark') {
        // every light goes out, and it is quiet
        if (at(0.12)) for (let i = 0; i < 6; i++) mama().party.row(i, false);
        S.gloom(ease((t - 0.1) / 0.35));
        if (at(1.2)) {
          box.g.visible = false;
          bear.setFrame(LOOKS);
          swap(true);
          pose();
          for (const q of riders) {
            settle(q.f);
            q.f.finger = true;
            q.f.view = 'front';
          }
          toy.look = [cx, cz];
          toy.rate = 3;
          Object.assign(shot, { span: 22, tall: 15, ly: 2.55, rise: 0.1, riseTall: 0.16, dof: 0.12 });
          S.cut('party: in the dark the stage becomes the cake');
        }
        if (t > 1.2) sit(0);
        if (t < DARK) return;
        toy.ph = 'up';
        t = 0;
        vl = 1.1;
        sfx.fwoop(1.3);
        sfx.boing();
        bear.setFrame(GLAD);
        return;
      }
      // the cake shoots up, a light in every tier as it opens, and everybody jumps out
      for (let i = 0; i < 4; i++)
        if (at(0.02 + i * FLAP)) {
          rest[i] = 1;
          mama().party.row(i, true);
          sfx.note(523 * 2 ** ([0, 4, 7, 12][i] / 12));
        }
      if (at(0.75)) {
        mama().party.row(4, true);
        mama().party.row(5, true);
      }
      S.gloom(1 - ease((t - 0.1) / 0.7));
      if (at(1.0)) mama().party.surprise();
      sit(dt);
      if (at(0.9) || at(2.3)) for (const q of riders) q.f.hopV = 2.2;
      if (t < 3.2) return;
      toy.rate = 1.2;
      tall();
      for (const q of riders) {
        const p = onIt(...SEAT[q.who]);
        q.f.x = p.x;
        q.f.z = p.z;
        settle(q.f);
        q.f.finger = false;
        q.f.floatY = undefined;
        q.f.y = TOP;
      }
      riders = [];
      S.stopPlay();
      mama().begin();
    }
  };
  /** they stand on its top and go with it; a tier that shoots up throws them a little into the air */
  const sit = dt => {
    const fast = vs[0] + vs[1] + vs[2] + vs[3];
    for (const q of riders) {
      if (fast > 4 && !(q.air > 0)) q.va = q.who === 'uni' ? 3.6 : 3;
      q.air = Math.max(0, (q.air || 0) + (q.va || 0) * dt);
      q.va = q.air > 0 ? (q.va || 0) - 11 * dt : 0;
      const p = onIt(...SEAT[q.who]);
      q.f.x = p.x;
      q.f.z = p.z;
      q.f.floatY = q.f.y = p.y + q.air;
      if (q.who !== 'uni') q.f.poseName = q.air > 0.05 ? 'up' : null;
    }
  };
  function lift() {
    if (S.playing() || state !== 'flat' || !ready() || !uni()) return;
    clue.forEach(c => c.hide());
    asks = null;
    state = 'lift';
    party = found = true;
    t = 0;
    toy.ph = 'gather';
    toy.look = [cx + 1.5, cz + 2.9];
    toy.rate = 1.2;
    Object.assign(shot, { span: 12.5, tall: 9.5, ly: 1.0, rise: 0.42, riseTall: 0.45, dof: 0.2 });
    // (the bears round the square run and hide: only the four of them are left, till the surprise)
    S.shared.hush = true;
    sfx.giggle();
    S.play(toy);
    sisterCome(S, me, [cx - 0.5, cz + 4.4]);
    riders = riding();
  }
  // at once tall: after the party it stays so, also in a game opened again
  function tall() {
    rest.fill(1);
    ks.fill(1);
    vs.fill(0);
    lean = vl = 0;
    state = 'up';
    swap(true);
    pose();
    floor.off = false;
  }
  /** a new dream: the stage again */
  const fold = () => {
    rest.fill(0);
    ks.fill(0);
    vs.fill(0);
    state = 'flat';
    swap(false);
    floor.off = true;
    me.gone = evening = found = false;
  };
  const climb = () => state === 'up' && !S.playing() && mama().again();
  S.tap(cake.g, climb, 'vouwtaart');

  return {
    // what mamafly.js asks of the cake it plays on
    tiers: cake.tiers,
    bearHome: [bx, bz],
    bearSpot: SIDE,
    /** he is at the party: he neither hides nor thinks */
    bearOut(out) {
      party = out;
      found = out;
    },
    top: [cx, TOP, cz],
    TOP,
    star,
    parcel,
    /** the film has the star and the parcel now, or he has them again */
    hands(on) {
      me.gone = on;
    },
    onTop: (px, pz) => state === 'up' && Math.hypot(px - cx, pz - cz) < R - 0.05,
    /** in the film: one arm held out, or both up */
    pose(how) {
      holding = how === 'gives';
      calm = how === 'calm';
    },
    doors(on) {
      nobody = !on;
    },
    tall,
    reachFor: climb,
    bear,
    state: () => ({
      state,
      ph: state === 'lift' ? toy.ph : null,
      found,
      missing: missing(),
      thinks: asks ? asks.list[asks.n] : null,
      wraps: +wraps.toFixed(1),
      wrapped: !!gear.wrapped,
      frame: bear.frame,
      button: toy.ph === 'button' && state === 'lift' ? [box.x, box.y + 0.52, box.z] : null,
      ks: ks.map(k => +k.toFixed(2)),
      top: state === 'flat' ? HIGH : +onIt(0, 0).y.toFixed(2)
    }),
    step({ dt }) {
      time += dt;
      for (let i = later.length - 1; i >= 0; i--) if (time >= later[i].at) later.splice(i, 1)[0].f();
      stepBear(dt);
      stepThink(dt);
      holds();
      const been = !!gear.babyFell || !!gear.sawMama;
      if (state === 'flat' && been && !S.playing()) tall();
      if (state === 'up' && !been && !S.playing()) fold();
      // (a game opened again with her inside the tall cake: beside it)
      if (
        state === 'up' &&
        !S.playing() &&
        !S.flying() &&
        (girl.y || 0) < TOP - 1 &&
        Math.hypot(girl.x - cx, girl.z - cz) < 2.6
      ) {
        girl.x = cx - 1;
        girl.z = cz + 3.5;
      }
      if (state === 'flat') return;
      if (state === 'lift' && toy.ph === 'up') {
        const n = Math.max(1, Math.ceil(dt * 240));
        for (let i = 0; i < n; i++) springs(dt / n);
        pose();
        // (whoever stands on it goes with its top in the same frame)
        sit(0);
      }
      // eyes behind the little doors blink, not all at once
      cake.tiers.forEach((q, i) =>
        q.doors.forEach((d, k) =>
          cake.look(
            i,
            k,
            nobody ? 1 : (time * 0.9 + i * 1.7 + k * 2.3) % 4.1 < 0.14 ? 2 : (i * 3 + k) % 4 === 1 ? 1 : 0
          )
        )
      );
    }
  };
}
