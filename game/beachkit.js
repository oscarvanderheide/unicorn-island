// What people brought to the beach and put down where they are (2026-12-22, docs/islands/strand-sand-plan.md):
//   the toddler        sits at the top of the slope by the sandcastle with a bucket of their own; pats the sand, now and then
//                      lets the bucket run out; claps when the castle is finished, or when it is jumped flat. A tap: they pour
//                      and laugh (Oscar: "Add them")
//   the father         dozes on his towel, one foot bare, until she digs up his sock (father, below)
//   the family's box   a cool box at the towel under the red parasol: a tap and its lid lifts. Small shoes by the towel
//   the swimmers' things   the shoes of the child in the ring and the snorkel boy's flippers, at their towels
//   Ko's landing       the seal's fish in a bucket and a coil of rope, by the posts. A tap: the fish flap their tails
import { THREE, paper, slab, whiteEdge } from './kit.js';
import { CARDS4, PEUTER_HANDS } from './cards4.js';
import { colourOf, FOAM } from './owndrink.js';
import { ANIMALS2 } from './animals2.js';

/** a thing folded out of card: flat faces */
const folded = (geo, col) => {
  const m = new THREE.Mesh(geo, paper(col, { extra: { flatShading: true } }));
  m.castShadow = m.receiveShadow = true;
  return m;
};

export function toddler(S, x, z, castle) {
  const { sfx } = S,
    f = S.figure('peuter', CARDS4.peuter),
    [wx, wz] = S.at([x, z]);
  f.x = wx;
  f.z = wz;
  f.face = -1;
  S.solid({ x, z, r: 0.42 });
  let mode = 'sit',
    t = 0,
    wait = 3,
    claps = 0,
    pours = 0,
    seen = castle.state().stage;
  const go = m => {
    mode = m;
    t = 0;
  };
  const clap = () => {
    claps++;
    go('clap');
    f.hopV = 1;
    sfx.hello();
  };
  const pour = () => {
    pours++;
    go('pour');
    if (S.audible(f.x, f.z)) sfx.splash(0.55);
  };
  f.onTap = () => {
    if (mode === 'pour') return;
    f.laugh = true;
    pour();
  };
  f.act = () =>
    f.setFrame(
      mode === 'pat' ? Math.floor(t / 0.28) % 2 : mode === 'pour' ? 2 : mode === 'clap' ? (t % 0.36 < 0.24 ? 3 : 0) : 0
    );
  /* a drink of her own for the sandcastle (beach-drinks.js): up on two feet, over to it, and out with it in one big fling. A wild one colours it all over,
     with foam on its towers; one that was hardly whirled gives it stripes. Then back to the bucket */
  const up = S.figure('peuter-staand', CARDS4.peuterOp),
    BY = [-1.24, 0.14], // (where it stands for that, from the middle of the castle; and on the way, between the heap and the crab beside it)
    PAST = [-0.8, 1.25];
  up.g.visible = false;
  up.with = f;
  up.x = wx;
  up.z = wz;
  let gift = null, // { d, kit, g, t, go: what it does now }
    gifts = 0;
  /** toddling towards (tx, tz), round whoever stands in the way; true once there */
  const toddle = (tx, tz, dt, frames) => {
    const dx = tx - up.x,
      dz = tz - up.z,
      d = Math.hypot(dx, dz),
      st = Math.min(d, 0.95 * dt);
    if (d < 0.03) return true;
    let vx = dx / d,
      vz = dz / d;
    for (const w of [S.girl, S.uni, S.zus()]) {
      if (!w?.g.visible || w.away) continue;
      const ox = w.x - up.x,
        oz = w.z - up.z,
        far = Math.hypot(ox, oz);
      // (straight ahead and close: along its side, the way that is shorter)
      if (far > 0.85 || far > d || (ox * vx + oz * vz) / far < 0.35) continue;
      const s = ox * vz - oz * vx > 0 ? -1 : 1;
      [vx, vz] = [(-oz / far) * -s, (ox / far) * -s];
    }
    up.x += vx * st;
    up.z += vz * st;
    if (Math.abs(vx) > 0.4) up.face = Math.sign(vx);
    const i = Math.floor(gift.t / 0.17) % 2;
    up.setFrame(frames[i]);
    up.lean = (i ? 1 : -1) * 0.05;
    return false;
  };
  const giftStep = dt => {
    const q = gift,
      was = q.t,
      hit = m => was < m && q.t >= m,
      go = w => {
        q.go = w;
        q.t = 0;
        up.lean = 0;
      },
      say = (name, ...a) => S.audible(up.x, up.z, 8) && sfx[name](...a),
      [cx, cz] = castle.at;
    q.t += dt;
    if (q.go === 'up') {
      up.setFrame(0);
      if (q.t > 0.9) go('there');
    } else if (q.go === 'there') {
      if (!q.past) q.past = toddle(cx + PAST[0], cz + PAST[1], dt, [1, 2]);
      else if (toddle(cx + BY[0], cz + BY[1], dt, [1, 2])) go('fling');
    } else if (q.go === 'fling') {
      up.face = 1;
      up.setFrame(q.t < 0.75 ? 0 : 3);
      up.lean = q.t < 0.4 ? 0 : q.t < 0.75 ? 0.16 : -0.08;
      if (hit(0.75)) {
        up.hopV = 1.6;
        q.kit.fling(q.g.rim(), castle.top, q.d, {
          n: 14,
          secs: 0.5,
          high: 0.5,
          hit() {
            say('splash', 0.7);
            // (its streaks, in no more than eight stripes)
            const s = q.d.slices,
              all = [];
            for (let i = 0; i < 8; i++) all.push(colourOf(s[Math.floor(((i + 0.5) * s.length) / 8)]));
            castle.dye(
              all.filter((c, i) => c !== all[i - 1]),
              q.kit.wild(q.d) && FOAM
            );
          }
        });
        q.g.set(q.kit.left(q.d, 0));
      }
      if (q.t > 1.15 && q.g) {
        q.g.away();
        q.g = null;
      }
      if (q.t > 1.9) go('clap');
    } else if (q.go === 'clap') {
      up.setFrame(q.t % 0.36 < 0.24 ? 4 : 0);
      if (hit(0.05)) {
        up.hopV = 1.4;
        say('hello');
        S.confetti(cx, castle.top().y + 0.2, cz, q.kit.colours(q.d), 12, undefined, 2);
      }
      if (q.t > 2) go('back');
    } else if (q.past) {
      if (toddle(cx + PAST[0], cz + PAST[1], dt, [5, 6])) q.past = false;
    } else if (toddle(wx, wz, dt, [5, 6])) {
      gift = null;
      up.g.visible = false;
      up.lean = 0;
      f.g.visible = true;
      seen = castle.state().stage;
      go0('sit');
      return;
    }
    q.g?.put(...(PEUTER_HANDS[up.frame] || PEUTER_HANDS[0]), up.frame === 3 ? -1.2 : up.lean, { r: 9, edge: 20 }, dt);
  };
  const go0 = go;
  const drink = {
    can: () => !gift && !castle.busy(),
    come: then => S.walkThen(wx + 0.95, wz + 0.15, then, 0.45),
    give(d, from, kit) {
      gifts++;
      f.laugh = false;
      f.g.visible = false;
      up.g.visible = true;
      up.x = wx;
      up.z = wz;
      up.face = 1;
      up.hopV = 1.6;
      up.setFrame(0);
      gift = { d, kit, t: 0, go: 'up', g: kit.glass(up, d, from) };
    }
  };
  return {
    f,
    up,
    drink,
    /** the little boat sails: splendid too */
    cheer: () => mode !== 'clap' && !gift && clap(),
    state: () => ({ mode, claps, pours, frame: f.frame, gifts, gift: gift && gift.go }),
    step({ dt }) {
      if (gift) return giftStep(dt);
      t += dt;
      const s = castle.state().stage;
      // the flag is on, or she jumped it flat: both are splendid
      if (s !== seen) {
        if (s === 5 || (s === 0 && seen === 5)) clap();
        seen = s;
      }
      if (mode === 'clap' && t > 2.4) go('sit');
      if (mode === 'pour' && t > 1.5) {
        if (f.laugh) clap();
        else go('sit');
        f.laugh = false;
      }
      if (mode === 'pat' && t > 1.7) go('sit');
      if (mode === 'sit' && t > wait) {
        wait = 4 + Math.random() * 5;
        if (Math.random() < 0.3) pour();
        else go('pat');
      }
    }
  };
}

/** the father on his towel under the red parasol, one foot bare. He dozes, hat over his eyes; a tap: he lifts it and looks,
 *  waves, and dozes off again. He looks up too when the toddler claps. The lost sock out of the sand is his: given it,
 *  a little crab shoots out of it, and from then on (gear.paSok, in the save) he has both on */
export function father(S, x, z, kid) {
  const { sfx } = S,
    f = S.figure('vader', CARDS4.vader),
    crab = S.figure('sokkrab', { ...ANIMALS2.krab, size: 0.26 }),
    [wx, wz] = S.at([x, z]);
  f.x = wx;
  f.z = wz;
  f.face = -1; // (his head in the shade, his feet towards the castle)
  crab.thing = true;
  crab.g.visible = false;
  for (const dx of [-0.65, 0, 0.65]) S.solid({ x: x + dx, z, r: 0.38 });
  let mode = 'doze',
    t = 0,
    waves = 0,
    run = -1,
    claps = kid.state().claps;
  const go = m => {
    mode = m;
    t = 0;
  };
  const FOOT = wx + 0.8;
  f.onTap = () => {
    if (mode === 'doze') {
      go('look');
      sfx.peep();
    } else if (mode === 'look' && t > 0.3) go('wave');
  };
  f.onGift = kind => {
    if (kind !== 'sok' || S.gear.paSok) return false;
    S.gear.paSok = true;
    go('sock');
    return true;
  };
  f.act = () => {
    const pose = mode === 'doze' ? Math.floor(t / 1.1) % 2 : mode === 'look' || (mode === 'sock' && t < 0.9) ? 2 : 3,
      both = S.gear.paSok && !(mode === 'sock' && t < 0.9);
    f.setFrame(both ? [5, 6, 7, 4][pose] : pose);
  };
  crab.act = tick => crab.setFrame(1 + (Math.floor(tick / 2) % 2));
  return {
    f,
    state: () => ({ mode, waves, sock: !!S.gear.paSok, crab: run >= 0, frame: f.frame }),
    step({ dt }) {
      const was = t;
      t += dt;
      const c = kid.state().claps;
      if (c !== claps) {
        claps = c;
        if (mode === 'doze') go('look');
      }
      if (mode === 'look' && t > 1.5) go('wave');
      if (mode === 'wave' && was === 0) {
        waves++;
        sfx.hello();
      }
      if (mode === 'wave' && t > 2) go('doze');
      if (mode === 'sock') {
        // out of the toe of it shoots a crab, and he laughs
        if (was < 0.5 && t >= 0.5) {
          run = 0;
          crab.g.visible = true;
          crab.x = FOOT;
          crab.z = wz + 0.35;
          crab.floatY = crab.y = f.y;
          crab.hopV = 3.2;
          f.hopV = 1.6;
          sfx.boing();
        }
        if (was < 0.9 && t >= 0.9) {
          sfx.hello();
          S.confetti(FOOT, f.y + 0.4, wz + 0.1, ['#f4a6c4', '#f8dde4', '#f6efe2'], 12, S.heartGeo, 2.2);
        }
        if (t > 4) go('doze');
      }
      if (run >= 0) {
        // the crab runs for the water, and digs in before it gets there
        run += dt;
        if (run > 0.5) crab.z += dt * 1.5;
        if (run > 0.5) crab.x += dt * 0.5;
        if (run > 2) {
          run = -1;
          crab.g.visible = false;
          S.confetti(crab.x, f.y + 0.05, crab.z, ['#ecd3a0', '#f7ecd0', '#e2c58a'], 9, undefined, 1.4);
        }
      }
    }
  };
}

export function beachKit(S, { sand, deck }) {
  const { sfx } = S,
    steps = [];
  const oval = (rx, rz, n = 14, pinch = 0) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2,
        c = Math.cos(a);
      return [c * rx, Math.sin(a) * rz * (1 - pinch * c)];
    });
  const put = (x, y, z, turn = 0) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = turn;
    S.root.add(g);
    return g;
  };
  const block = (w, h, d, col) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), paper(col));
    m.castShadow = m.receiveShadow = true;
    return m;
  };
  /** a thing that answers a tap: k goes 0 to 1 and back in `secs` */
  const answers = (g, secs, sound, move) => {
    let t = -1;
    S.tap(g, () => {
      if (t >= 0) return;
      t = 0;
      sound();
    });
    steps.push(dt => {
      if (t < 0) return;
      t += dt;
      const k = Math.min(1, t / secs);
      move(Math.sin(k * Math.PI), t);
      if (k === 1) t = -1;
    });
  };

  // a pair of small sandals, one a little askew
  const sandals = (x, z, turn, col) => {
    for (const [dx, dz, a] of [
      [-0.08, 0, 0.1],
      [0.09, 0.04, -0.28]
    ]) {
      const g = put(x + dx, sand, z + dz, turn + a);
      g.add(slab(oval(0.055, 0.115), 0.035, 0.03, paper(col), whiteEdge));
      const strap = block(0.115, 0.022, 0.035, '#fbf5ea');
      strap.position.set(0, 0.045, -0.02);
      g.add(strap);
    }
  };
  // two flippers side by side, one a little further, their fans to the right
  const flippers = (x, z, col) => {
    for (const [dx, dz, a, y] of [
      [0, -0.15, Math.PI / 2 + 0.1, 0],
      [0.1, 0.17, Math.PI / 2 - 0.12, 0]
    ]) {
      const g = put(x + dx, sand + y, z + dz, a);
      g.add(
        slab(
          [
            [-0.055, -0.25],
            [0.055, -0.25],
            [0.07, -0.06],
            [0.15, 0.27],
            [0.05, 0.23],
            [0, 0.29],
            [-0.05, 0.23],
            [-0.15, 0.27],
            [-0.07, -0.06]
          ],
          0.03,
          0.025,
          paper(col),
          whiteEdge
        )
      );
      const heel = block(0.13, 0.07, 0.14, '#3f6f8f');
      heel.position.set(0, 0.06, -0.15);
      g.add(heel);
    }
  };
  sandals(-9.95, 3.2, 0.2, '#e98f8f');
  sandals(8.75, 2.75, -0.3, '#bba6ea');
  flippers(11.55, 2.85, '#e8893a');

  // the cool box: blue, a white lid that lifts on its back edge
  {
    const [x, z] = [-9.75, 1.6],
      g = put(x, sand, z, 0.12),
      lid = new THREE.Group(),
      top = block(0.54, 0.07, 0.36, '#fbf5ea'),
      grip = block(0.24, 0.035, 0.05, '#e98f8f'),
      box = block(0.5, 0.28, 0.32, '#5a8fb8'),
      band = block(0.51, 0.05, 0.33, '#fbf5ea');
    box.position.y = 0.14;
    band.position.y = 0.11;
    lid.position.set(0, 0.28, -0.17);
    top.position.set(0, 0.035, 0.17);
    grip.position.set(0, 0.085, 0.17);
    lid.add(top, grip);
    g.add(box, band, lid);
    S.solid({ x, z, r: 0.32 });
    answers(
      g,
      1.4,
      () => sfx.hinge(),
      k => (lid.rotation.x = -Math.min(1, k * 1.5) * 1.0)
    );
  }

  // the seal's fish, tails up in a bucket, and a coil of rope
  {
    const [x, z] = [20.6, -6.4],
      g = put(x, deck, z),
      pail = folded(new THREE.CylinderGeometry(0.18, 0.14, 0.28, 8, 1, false, Math.PI / 8), '#e98f8f'),
      water = folded(new THREE.CylinderGeometry(0.155, 0.155, 0.02, 8, 1, false, Math.PI / 8), '#9ed9cf');
    pail.position.y = 0.14;
    water.position.y = 0.275;
    g.add(pail, water);
    const tails = [
      [-0.07, 0.03, 0.25, '#7fa9c9'],
      [0.06, -0.02, -0.2, '#9fb8c4'],
      [0.01, 0.07, 0.02, '#7fa9c9']
    ].map(([dx, dz, a, col]) => {
      const t = new THREE.Group(),
        sheet = new THREE.Shape();
      sheet.moveTo(-0.03, 0);
      sheet.lineTo(-0.02, 0.1);
      sheet.lineTo(-0.085, 0.21);
      sheet.lineTo(0, 0.17);
      sheet.lineTo(0.085, 0.21);
      sheet.lineTo(0.02, 0.1);
      sheet.lineTo(0.03, 0);
      const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sheet, { depth: 0.015, bevelEnabled: false }), paper(col));
      m.castShadow = true;
      t.add(m);
      t.position.set(dx, 0.26, dz);
      t.rotation.z = a;
      t.userData.a = a;
      g.add(t);
      return t;
    });
    S.solid({ x, z, r: 0.22 });
    answers(
      g,
      1.1,
      () => (sfx.splash ? sfx.splash() : sfx.hop()),
      (k, t) => tails.forEach((q, i) => (q.rotation.z = q.userData.a + Math.sin(t * 22 + i * 2) * 0.35 * k))
    );
    const coil = put(20.6, deck, -5.5);
    for (const [r, y] of [
      [0.2, 0.03],
      [0.185, 0.075],
      [0.15, 0.12]
    ]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.032, 5, 14), paper('#e9dcc0'));
      ring.rotation.x = Math.PI / 2;
      ring.position.y = y;
      ring.castShadow = true;
      coil.add(ring);
    }
    S.solid({ x: 20.6, z: -5.5, r: 0.2 });
  }
  return { step: ({ dt }) => steps.forEach(q => q(dt)) };
}
