// The witch's shrinking potion (Oscar, 2026-11-28: "to get to meadow i also want to change whats blocking the bridge.
// something more creative, and the witch has some funny potion to help. for the potion im ok wiht 3 items but one of them
// needs to be a mushroom (red with white dots) that we can find in the forest. also something we can only find in the
// treehouse"; then "giant pumpkin sounds fun"). Her growing potion went wrong overnight: a pumpkin as big as a house is
// stuck on the bridge to the meadow (pumpkin.js). Small things make things small, so her shrinking potion wants:
//   the mushroom   red with white dots: the boar piglets in the forest root it up (a tap on them)
//   the acorn      the tiniest one, from the squirrel's store up in the treehouse (a tap: the squirrel picks it out for her)
//   the button     grandma's smallest, from her knitting basket on the square (a tap on grandma)
// None of them turns up before the witch has asked for it (Oscar, 2026-11-29: "the things to find for the witch should not
// be findable before we have encountered the witch"; the mushroom lay in the forest's clearing, where the paths meet, and
// was found on the way out of the egg's cave before she was ever met). She asks for them one by one in thought bubbles,
// each thing beside who has it (WISH). Each one, once found, flies into her row beside the coins (paper.js `bits`); the
// witch takes them all at once.
// Three cards cut like the rest (STYLE.md), and the three places that give them.
import { THREE, paper } from './kit.js';
import { E, S as SM, C, U, P, piece, ink, line } from './cut.js';
import { ANIMALS } from './animals.js';
import { PEOPLE } from './people.js';

/** a red mushroom with white dots: a round cap over a short pale stem */
function drawPaddenstoel(g) {
  piece(
    g,
    '#F4E9D6',
    SM([
      [34, 54],
      [56, 54],
      [60, 92],
      [52, 98],
      [38, 98],
      [30, 92]
    ])
  );
  ink(
    g,
    '#E3D3B8',
    SM([
      [36, 58],
      [44, 58],
      [42, 94],
      [36, 92]
    ])
  );
  piece(
    g,
    '#E8524F',
    SM([
      [6, 58],
      [12, 34],
      [28, 16],
      [45, 10],
      [62, 16],
      [78, 34],
      [84, 58],
      [64, 64],
      [45, 66],
      [26, 64]
    ])
  );
  ink(
    g,
    '#C8403F',
    SM([
      [8, 58],
      [26, 62],
      [45, 64],
      [64, 62],
      [82, 58],
      [80, 52],
      [45, 58],
      [10, 52]
    ])
  );
  for (const [x, y, r] of [
    [30, 30, 6],
    [52, 22, 5],
    [64, 40, 7],
    [42, 44, 5.5],
    [20, 48, 4.5],
    [72, 54, 3.6]
  ])
    ink(g, '#FFF8EE', E(x, y, r, r * 0.9));
  ink(g, 'rgba(255,255,255,.35)', E(26, 24, 7, 3.6, -0.6));
}
/** the tiniest acorn: a smooth brown nut in a little bumpy cup, with a stalk */
function drawEikel(g) {
  piece(
    g,
    '#B9874F',
    SM([
      [12, 30],
      [14, 46],
      [25, 58],
      [36, 46],
      [38, 30]
    ])
  );
  ink(g, '#D2A266', E(19, 40, 3.6, 8, 0.2));
  piece(
    g,
    '#7A5636',
    SM([
      [8, 30],
      [10, 20],
      [25, 14],
      [40, 20],
      [42, 30],
      [25, 34]
    ])
  );
  for (const [x, y] of [
    [14, 24],
    [21, 21],
    [29, 21],
    [36, 25],
    [18, 29],
    [26, 28],
    [33, 29]
  ])
    ink(g, '#5E4128', E(x, y, 2.2, 1.8));
  piece(g, '#6A4A2E', C(25, 16, 28, 6, 2.6));
}
/** grandma's smallest button: round and pink, four holes, a thread through them */
function drawKnoop(g) {
  piece(g, '#F08FB2', E(30, 30, 22, 22));
  ink(g, '#D9709A', E(30, 30, 16, 16));
  ink(g, '#F6A9C4', E(30, 30, 14, 14));
  for (const [x, y] of [
    [25, 25],
    [35, 25],
    [25, 35],
    [35, 35]
  ])
    ink(g, '#8A3D5C', E(x, y, 2.6, 2.6));
  line(g, '#FBF5EA', 2, [
    [25, 25],
    [35, 35]
  ]);
  line(g, '#FBF5EA', 2, [
    [35, 25],
    [25, 35]
  ]);
  ink(g, 'rgba(255,255,255,.45)', E(22, 18, 5, 2.6, -0.6));
}
export const BITS = {
  paddenstoel: { w: 90, h: 104, draw: drawPaddenstoel, frames: 1, size: 0.32, thing: true },
  eikel: { w: 50, h: 64, draw: drawEikel, frames: 1, size: 0.16, thing: true },
  knoop: { w: 60, h: 60, draw: drawKnoop, frames: 1, size: 0.14, thing: true }
};
/** the witch's wishes, for her thought bubbles: each thing beside who has it */
export const WISH = {
  paddenstoel: wishOf(BITS.paddenstoel, ANIMALS.zwijn, 3),
  eikel: wishOf(BITS.eikel, ANIMALS.grijzeEekhoorn, 3),
  knoop: wishOf(BITS.knoop, PEOPLE.oma, 0, 1.1)
};

/** what goes in a thought bubble when the witch asks for a thing: the thing, big, and beside it, smaller, who has it (the
 *  piglet rooting, the squirrel with its acorn, grandma knitting), so a child who cannot read knows where to look */
function wishOf(thing, who, frame, k = 1) {
  // (Oscar, 2026-12-17: "the animals/items in her thinking bubble are not nicely placed ... not like centered": the thing was
  // pinned to the left edge and who has it to the right edge, so both sat in the cloud's corners. Now the two stand side by
  // side on one ground line, the pair in the middle of the picture, and who has it about as big as the thing)
  // (Oscar, 2026-12-22: "it should be made clear that one is giving something ... maybe a little arrow ... we don't need
  // to find the grandma, but we need to get something from her": who has it stands first, then an arrow, then the thing)
  const W = 236,
    H = 172,
    GAP = 56;
  const s1 = Math.min(80 / thing.w, 104 / thing.h),
    s2 = Math.min(100 / who.w, 116 / who.h) * k;
  const w1 = thing.w * s1,
    h1 = thing.h * s1,
    w2 = who.w * s2,
    h2 = who.h * s2,
    x0 = (W - (w1 + GAP + w2)) / 2,
    ground = (H + Math.max(h1, h2)) / 2;
  return {
    w: W,
    h: H,
    frames: 1,
    size: 1,
    draw(g) {
      g.save();
      g.translate(x0, ground - h2);
      g.scale(s2, s2);
      who.draw(g, frame);
      g.restore();
      // the arrow, hopping from the one over to the thing
      const a = x0 + w2 + 8,
        b = x0 + w2 + GAP - 8,
        y = ground - Math.max(h1, h2) * 0.42;
      piece(
        g,
        '#E0625C',
        P([
          [a, y - 7],
          [b - 17, y - 7],
          [b - 17, y - 18],
          [b, y],
          [b - 17, y + 18],
          [b - 17, y + 7],
          [a, y + 7]
        ]),
        0.6
      );
      g.save();
      g.translate(x0 + w2 + GAP, ground - h1);
      g.scale(s1, s1);
      thing.draw(g, 0);
      g.restore();
    }
  };
}

/** pouring the potion, the same at the witch's hat and at the giant pumpkin (Oscar, 2026-12-22: "the potion is tilted,
 *  but there's no droplets coming out, and it's also in a weird position"; "very fast, and also at the wrong sort of
 *  position"): the open bottle is hung so that its mouth is at `mouth`, leaning over from side `from` (-1 left, 1 right),
 *  and drops fall slowly out of the mouth, down to the height `floor`. The drops are flat cut paper, a pastel pink tear on
 *  its white rim (Oscar, 2026-12-22: round ones looked 3D) */
export function pourer(S, bottle) {
  const tear = k => {
      const s = new THREE.Shape();
      s.moveTo(0, 0.13 * k);
      s.quadraticCurveTo(0.02 * k, 0.07 * k, 0.062 * k, 0.012 * k);
      s.absarc(0, -0.02 * k, 0.07 * k, 0.47, Math.PI - 0.47, true);
      s.quadraticCurveTo(-0.02 * k, 0.07 * k, 0, 0.13 * k);
      return new THREE.ShapeGeometry(s, 10);
    },
    mat = new THREE.MeshBasicMaterial({ color: '#f2a0be' }),
    rim = new THREE.MeshBasicMaterial({ color: '#fbf5ea' }),
    geo = tear(0.55),
    edge = tear(0.68),
    drops = Array.from({ length: 14 }, () => {
      const d = new THREE.Group(),
        back = new THREE.Mesh(edge, rim);
      back.position.z = -0.004;
      d.add(back, new THREE.Mesh(geo, mat));
      d.visible = false;
      d.userData.live = true;
      S.world(d);
      return { d, on: false, v: 0, vx: 0 };
    });
  let wait = 0,
    since = 9;
  return {
    /** where the bottle's foot must be, tipped `angle` from upright, for its mouth to be at `mouth` */
    foot(mouth, angle, from) {
      const [cx, cz] = S.camAt(),
        turn = Math.atan2(cx - mouth[0], cz - mouth[2]) * 0.85,
        // (the mouth is at 13 of the drawing's 122, its foot at the bottom)
        L = bottle.H * bottle.g.scale.y * 0.87,
        out = from * L * Math.sin(angle);
      return [mouth[0] + Math.cos(turn) * out, mouth[1] - L * Math.cos(angle), mouth[2] - Math.sin(turn) * out];
    },
    step(dt, pouring, mouth, from, floor) {
      since += dt;
      wait -= dt;
      if (pouring && wait <= 0) {
        wait = 0.34;
        const q = drops.find(q => !q.on);
        if (q) {
          q.on = true;
          q.v = 0.1;
          q.vx = -from * 0.14;
          q.d.position.set(mouth[0], mouth[1] - 0.04, mouth[2] + 0.02);
          q.d.visible = true;
          if (since > 0.55) {
            since = 0;
            S.sfx.splash();
          }
        }
      }
      for (const q of drops)
        if (q.on) {
          q.v += dt * 1.1;
          const [cx, cz] = S.camAt();
          q.d.rotation.y = Math.atan2(cx - q.d.position.x, cz - q.d.position.z);
          q.d.position.y -= q.v * dt;
          q.d.position.x += q.vx * dt;
          q.d.scale.set(1, 1 + Math.min(0.35, q.v * 0.3), 1);
          if (q.d.position.y <= floor) {
            q.on = false;
            q.d.visible = false;
            S.confetti(
              q.d.position.x,
              floor + 0.05,
              q.d.position.z,
              ['#f6c3d5', '#fbdbe6', '#fff6c9'],
              3,
              S.starGeo,
              0.9
            );
          }
        }
    }
  };
}

/** the moment a thing for the witch is given (Oscar, 2026-11-30: "it should hand us the special acorn in like a short movie
 *  setting with fanfare ... same for the button and the mushroom"): the film bars slide in, the camera comes close, the thing
 *  rises from who gives it and floats in an arc over to her, turning and sparkling; she holds it up high over her head, a
 *  fanfare and a burst of stars; a moment so, and then it flies to her row. Made once per place: `give(x, y, z)` from there */
export function giftFilm(S, kind, o = {}) {
  // (o.spec: another drawing than the witch's things, o.scale its size, o.shot the camera's, o.done(x, y, z) what happens at the end instead of
  // flying to the witch's things in her row: the giant's bell, set-grot.js)
  const { girl, sfx } = S,
    f = S.figure('gift-' + kind, o.spec || BITS[kind]);
  f.thing = true;
  f.g.visible = false;
  f.g.scale.setScalar(o.scale || { paddenstoel: 1.5, eikel: 2.6, knoop: 2.8 }[kind] || 2);
  // the thing is the star of its film: drawn over everything, so a lantern or a beam between it and the camera never hides
  // it (Oscar, 2026-11-30: in the treehouse "the lamp is in front of the acorn"). Its material goes back to the pool as usual
  f.mat.depthTest = false;
  f.mesh.renderOrder = 20;
  const dispose = f.dispose;
  f.dispose = () => {
    f.mat.depthTest = true;
    f.mesh.renderOrder = 0;
    dispose();
  };
  let t = -1,
    from = null,
    gave = 0;
  const UP = 1.35,
    HOLD = 4.1;
  const toy = {
    cinema: true,
    look: [0, 0],
    rate: 1.3,
    shot: {
      span: 5.2,
      tall: 4,
      rise: 0.14,
      riseTall: 0.24,
      ly: 0.95,
      fx: 1,
      fz: 1,
      lag: 1,
      dof: 0.9,
      range: 2.2,
      ...(o.shot || {})
    }, // (o.shot: a wider look, where the thing is big: the giant's bell)
    step(dt) {
      t += dt;
      const h = S.head(),
        top = [h.x, h.y + 0.14, h.z + 0.06];
      toy.look = [girl.x, girl.z];
      girl.walking = false;
      if (t < UP) {
        // up out of the giver's paws, and over to her in an arc
        const k = t / UP,
          e = k * k * (3 - 2 * k);
        f.x = from[0] + (top[0] - from[0]) * e;
        f.z = from[2] + (top[2] - from[2]) * e;
        f.floatY = f.y = from[1] + (top[1] - from[1]) * e + Math.sin(k * Math.PI) * 0.75;
        f.tilt = Math.sin(t * 12) * 0.35 * (1 - k);
        if (Math.floor(t * 8) !== Math.floor((t - dt) * 8))
          S.confetti(f.x, f.y + 0.1, f.z, ['#fff3c4', '#fbf5ea'], 2, S.starGeo, 0.6);
        girl.view = 'front';
        return;
      }
      if (t - dt < UP) {
        girl.poseName = 'up';
        girl.view = 'front';
        girl.hopV = 2.4;
        sfx.song('fanfare', 'trumpet');
        S.confetti(top[0], top[1] + 0.2, top[2], ['#f2c65c', '#fbf5ea', '#f4a6c4', '#9ed9cf'], 22, S.starGeo, 2.4);
      }
      if (t < HOLD) {
        girl.poseName = 'up';
        girl.view = 'front';
        f.x = top[0];
        f.z = top[2];
        f.floatY = f.y = top[1] + Math.sin(t * 4) * 0.04;
        f.tilt = Math.sin(t * 3) * 0.08; // up high, over her head
        if (o.hold) o.hold(f, t - UP, dt);
        if (Math.floor(t * 2.5) !== Math.floor((t - dt) * 2.5))
          S.confetti(f.x, f.y + 0.15, f.z, ['#fff3c4', '#f2c65c'], 3, S.starGeo, 0.9);
        return;
      }
      t = -1;
      gave++;
      f.g.visible = false;
      f.floatY = undefined;
      girl.poseName = null;
      S.stopPlay();
      if (o.done) o.done(top[0], top[1], top[2]);
      else S.bits.add(kind, top[0], top[1], top[2]);
    }
  };
  return {
    f,
    busy: () => t >= 0,
    state: () => ({ gave, on: t >= 0 }),
    give(x, y, z) {
      if (t >= 0) return;
      if (S.playing()) S.stopPlay();
      from = [x, y, z];
      t = 0;
      // (the camera looks here from the very first frame: it lurched towards the world's middle before the film's first step)
      toy.look = [girl.x, girl.z];
      f.x = x;
      f.z = z;
      f.floatY = f.y = y;
      f.tilt = 0;
      f.g.visible = true;
      girl.face = Math.sign(x - girl.x) || 1;
      S.play(toy);
      sfx.chime();
    }
  };
}

/** the red mushroom: the boar piglets root it up (`pigs`: critters.js boars). Once the witch wants it, a tap on a piglet and
 *  she walks over; all three root with their snouts in the earth, the earth flies, and pop! up comes the red mushroom with
 *  white dots; it stands a moment and flies to her row. Before that a tap on them is their own squeal and run. One a round */
export function mushroom(S, pigs) {
  const { girl, sfx } = S,
    f = S.figure('paddenstoel', BITS.paddenstoel),
    lead = pigs.f,
    film = giftFilm(S, 'paddenstoel', { shot: { yaw: -0.36, min: 5.4, rise: 0.25, ly: 0.8 } });
  f.g.visible = false;
  f.thing = true;
  f.g.scale.setScalar(1.7);
  const own = lead.onTap;
  let t = -1,
    dug = 0;
  const dig = () => {
    if (t >= 0 || S.playing() || film.busy()) return;
    if (!S.bits.wants('paddenstoel')) {
      if (own) own();
      return;
    }
    S.walkThen(
      lead.x + 1.35,
      lead.z + 0.45,
      () => {
        if (!S.bits.wants('paddenstoel')) return;
        girl.face = -1;
        t = 0;
        sfx.oink();
      },
      1.0
    );
  };
  for (const p of pigs.figs) {
    p.onTap = dig;
    const act = p.act;
    p.act = tick => {
      if (t >= 0 && t < 1.9) {
        p.setFrame(3);
        p.tilt = Math.sin(tick * 1.3 + p.x * 3) * 0.06;
      } else act(tick);
    };
  }
  return {
    f,
    state: () => ({ here: f.g.visible, dug, digging: t >= 0 }),
    step({ dt }) {
      if (t < 0) {
        f.g.visible = false;
        return;
      }
      t += dt;
      for (const p of pigs.figs) if (t < 1.9) p.face = 1; // (snouts to the spot, by her)
      const nx = lead.x + 0.62,
        nz = lead.z + 0.12;
      if (t < 1.9 && Math.floor(t * 3.5) !== Math.floor((t - dt) * 3.5)) {
        S.confetti(nx, (lead.y || 0) + 0.12, nz, ['#8d6a48', '#a98f6f', '#7a5a3e'], 5, undefined, 1.4);
        sfx.rustle();
      }
      if (t >= 1.9 && t - dt < 1.9) {
        f.x = nx;
        f.z = nz;
        f.y = S.heightAt(nx, nz) ?? 0;
        f.g.visible = true;
        f.hopV = 3.4;
        sfx.boing ? sfx.boing() : sfx.hop();
        sfx.oink();
        for (const p of pigs.figs) p.hopV = 2.2;
        S.confetti(nx, f.y + 0.3, nz, ['#e8524f', '#fff8ee', '#8d6a48'], 12, S.starGeo, 2);
      }
      if (t >= 2.8) {
        t = -1;
        dug++;
        f.g.visible = false;
        film.give(f.x, (f.y || 0) + 0.3, f.z);
      } // (and it is hers, in a little film)
    }
  };
}

/** the squirrel in the treehouse, with its acorns (Oscar, 2026-11-30: the crate of acorns it sat in front of was annoying).
 *  A tap: it leaps to the next of `perches`, one further every time, and from the last one home again (docs/characters-plan.md,
 *  section 6). Once the witch wants an acorn, a tap brings it home first if it is out, she walks over, it turns its acorn
 *  round in its paws, and gives her the tiniest one, in a little film (giftFilm). `x, z`: the set's measure. A perch:
 *  { at() its [x, y, z] now (the set's measure; it may swing), face, hang (by its feet, head down), land(): what gives when it comes down there } */
export function acornStore(S, x, z, squirrelSpec, perches) {
  const { girl, sfx } = S,
    film = giftFilm(S, 'eikel');
  const sq = S.figure('eekhoorn-huis', squirrelSpec),
    [ox, oz] = S.at([0, 0]);
  [sq.x, sq.z] = S.at([x, z]);
  sq.floatY = sq.y = 0;
  sq.face = -1;
  const stops = [{ at: () => [x, 0, z], face: -1 }, ...perches];
  let busy = -1,
    given = 0,
    on = 0, // which stop it is at, or leaping to
    leap = null, // { t, from }
    wants = false; // (she asked for the acorn while it was out)
  const ease = k => k * k * (3 - 2 * k);
  const goTo = i => {
    leap = { t: 0, from: [sq.x - ox, sq.y || 0, sq.z - oz], hung: stops[on].hang };
    on = i;
    wants = false;
    sfx.swish(1);
  };
  const give = () => {
    const [wx, wz] = S.at([x, z]);
    S.walkThen(
      wx - 0.76,
      wz - 0.1,
      () => {
        if (on || leap) return;
        girl.face = 1;
        girl.view = 'back';
        busy = 0;
        sfx.rustle();
      },
      0.5
    );
  };
  sq.onTap = () => {
    if (S.playing() || busy >= 0 || film.busy() || leap) return;
    if (S.bits.wants('eikel')) {
      if (!on) give();
      else {
        goTo(0);
        wants = true;
      }
    } else goTo((on + 1) % stops.length);
  };
  sq.act = tick => sq.setFrame(leap ? (leap.t < 0.16 ? 4 : 10) : on && Math.floor(tick / 40) % 4 === 3 ? 6 : 0);
  return {
    state: () => ({ given, busy: busy >= 0 || film.busy(), on, leaping: !!leap }),
    step({ dt }) {
      // (she climbs into the chair, or looks through the telescope: it makes room)
      if (on && !leap && S.playing()) goTo(0);
      const s = stops[on],
        [px, py, pz] = s.at();
      sq.with = undefined;
      if (leap) {
        leap.t += dt;
        const k = Math.max(0, Math.min(1, (leap.t - 0.16) / 0.72)),
          [x0, y0, z0] = leap.from;
        sq.x = ox + x0 + (px - x0) * k;
        sq.z = oz + z0 + (pz - z0) * k;
        sq.floatY = sq.y = y0 + (py - y0) * k + Math.sin(k * Math.PI) * (s.hang ? 0.05 : 0.26);
        sq.face = Math.sign(px - x0) || 1;
        // (to hang by its feet it turns over as it gets there, and back as it lets go)
        sq.lean = Math.PI * (s.hang ? ease(Math.max(0, k * 2 - 1)) : leap.hung ? 1 - ease(Math.min(1, k * 2)) : 0);
        if (k >= 1) {
          leap = null;
          sq.face = s.face;
          if (s.land) s.land(Math.sign(px - x0));
          else sfx.hop();
          if (wants) {
            wants = false;
            give();
          }
        }
        return;
      }
      sq.x = ox + px;
      sq.z = oz + pz;
      sq.floatY = sq.y = py;
      if (busy < 0) {
        sq.tilt = 0;
        return;
      }
      busy += dt;
      sq.tilt = busy < 1.0 ? Math.sin(busy * 22) * 0.12 : 0; // turning it round in its paws
      if (busy >= 1.0 && busy - dt < 1.0) {
        sq.hopV = 2.6;
        sfx.hello();
      }
      if (busy >= 1.4) {
        busy = -1;
        given++;
        film.give(sq.x, 0.35, sq.z + 0.05);
      }
    }
  };
}

/** grandma gives her smallest button: wraps grandma's tap (folk.js). Once the witch wants it, a tap on her and she holds one
 *  up out of her knitting basket, and it flies to her row */
export function buttonFrom(S, oma) {
  const own = oma.f.onTap,
    film = giftFilm(S, 'knoop');
  let t = -1;
  oma.f.onTap = () => {
    if (t >= 0 || film.busy()) return;
    if (!S.bits.wants('knoop')) {
      if (own) own();
      return;
    }
    S.walkThen(
      oma.f.x - 0.9,
      oma.f.z + 0.5,
      () => {
        S.girl.face = 1;
        t = 0;
        S.sfx.rustle();
      },
      1.0
    );
  };
  return {
    step({ dt }) {
      if (t < 0) return;
      t += dt;
      if (t > 0.5 && t - dt <= 0.5) {
        oma.f.hopV = 1.6;
        S.sfx.hello();
      }
      if (t > 1.3) {
        t = -1;
        film.give(oma.f.x + 0.15, (oma.f.y || 0) + 0.9, oma.f.z + 0.05);
      }
    }
  };
}
