// Two of the three feathers for the baby's wings come with a little story of their own (Oscar, 2026-11-28: "yeah the
// feather episodes. do it"); and the owl's (2026-11-29, the story without the hookshot):
//   the owl      in the forest, on the cave's ledge. By day she is asleep: a tap wakes her for a moment, and while her
//                feather is wanted she thinks of the moon (a bubble) and the sun/moon button wiggles. At night she is
//                awake: a tap and she hoots, and the girl hoots back; the third time, her feather drifts down
//   the gull     on the beach. While its feather is wanted and she walks about with an ice cream from the ice cream man,
//                the gull swoops down off its post, snatches the ice cream out of her hands and flaps off with it to the
//                top of the parasol by the cart. A tap on the gull there (or running up to it): it squawks, drops the ice cream (plop) and a
//                feather comes drifting down. She walks over it: hers
//   the parrot   on the candy island, four candy drums round its own rock. It steals the boat's oar and, standing on the
//                rock, drums a little tune with it (a tap on it starts it): 3 hits, then 4, then 5. She copies each; when all three are copied it
//                brings the oar back and its feather drifts down (parrotoar.js). The drums play any time
import { THREE, paper, card, circlePts, slab, blob, whiteEdge, facet } from './kit.js';
import { CARDS3 } from './cards3.js';
import { bubbleOver, THOUGHTS } from './bubble.js';

/** a geometry with a crisp edge between every two faces (the candy drums: folded card, not a smooth round thing) */
const drumFacet = geo => {
  const g = geo.index ? geo.toNonIndexed() : geo;
  g.computeVertexNormals();
  return g;
};

/** the gull that steals her ice cream. gull: the gull toy (critters2.js), vendor: the ice cream man (beach2.js),
 *  far: the post it flies off to, [x, z, height] in the set's measure */
export function gullSteals(S, gull, vendor, far) {
  const { girl, sfx } = S,
    f = gull.f,
    ice = S.figure('ijsje-meeuw', CARDS3.ijsje);
  ice.thing = true;
  ice.g.visible = false;
  const [fx, fz] = S.at([far[0], far[1]]),
    FAR = [fx, fz, far[2]];
  let mode = null,
    t = 0,
    wait = 0,
    from = null,
    steals = 0,
    drop = null;
  const own = f.onTap;
  const scare = () => {
    // squawk! the ice cream drops, and the feather drifts down
    mode = 'back';
    t = 0;
    from = [f.x, f.z, f.floatY ?? f.y];
    sfx.squawk ? sfx.squawk() : sfx.peep();
    f.hopV = 2;
    drop = { x: f.x + f.face * 0.2, z: f.z + 0.35, y: (f.floatY ?? f.y) + 0.4, vy: 0 };
    ice.g.visible = true;
    if (S.feathers.wants('meeuw'))
      setTimeout(() => S.feathers.drop('meeuw', f.x, (f.floatY ?? f.y) + 1.0, f.z + 0.4), 250);
  };
  const wish = S.figure('wens-ijsje', CARDS3.ijsje);
  wish.thing = true;
  wish.g.visible = false;
  let showWish = 0;
  f.onTap = () => {
    if (mode === 'perch') {
      scare();
      return;
    }
    if (mode) return;
    if (S.feathers.wants('meeuw') && !vendor.state().held) {
      showWish = 2.6;
      wish.hopV = 2;
      sfx.squawk ? sfx.squawk() : sfx.peep();
      f.hopV = 1.4;
      return;
    }
    if (own) own();
  }; // (a hint: it wants an ice cream)
  const beak = () => [f.x + f.face * 0.22, (f.floatY ?? f.y) + 0.28, f.z + 0.03];
  return {
    state: () => ({ mode, steals, wishing: showWish > 0 }),
    step({ dt }) {
      const vs = vendor.state(),
        here = S.where() === 'strand';
      if (showWish > 0) {
        showWish -= dt;
        wish.g.visible = showWish > 0;
        wish.x = f.x;
        wish.z = f.z + 0.1;
        wish.floatY = wish.y = (f.floatY ?? f.y) + 0.95;
        wish.g.scale.setScalar(1.6);
      } else wish.g.visible = false;
      if (!mode) {
        if (vs.held && here && S.feathers.wants('meeuw') && !gull.state().flying && !S.playing()) {
          wait += dt;
          if (wait > 1.6) {
            mode = 'swoop';
            t = 0;
            wait = 0;
            from = [f.x, f.z, f.floatY ?? f.y];
            sfx.flutter();
          }
        } else wait = 0;
      }
      if (mode === 'swoop') {
        t += dt;
        const k = Math.min(1, t / 1.1),
          e = k * k * (3 - 2 * k),
          h = S.hand(),
          to = [h.x, h.z + 0.1, h.y + 0.15];
        f.x = from[0] + (to[0] - from[0]) * e;
        f.z = from[1] + (to[1] - from[1]) * e;
        f.floatY = f.y = from[2] + (to[2] - from[2]) * e + Math.sin(k * Math.PI) * 0.9;
        if (Math.abs(to[0] - from[0]) > 0.1) f.face = Math.sign(to[0] - from[0]);
        f.setFrame(1 + (Math.floor(t * 8) % 2));
        if (k >= 1) {
          if (vendor.steal()) {
            steals++;
            ice.g.visible = true;
            girl.hopV = 3;
            sfx.squawk ? sfx.squawk() : sfx.peep();
            S.confetti(h.x, h.y + 0.2, h.z, ['#f4a6c4', '#9ed9cf', '#fbf5ea'], 8, undefined, 1.6);
          }
          mode = 'off';
          t = 0;
          from = [f.x, f.z, f.floatY];
        }
      } else if (mode === 'off') {
        t += dt;
        const k = Math.min(1, t / 1.8),
          e = k * k * (3 - 2 * k);
        f.x = from[0] + (FAR[0] - from[0]) * e;
        f.z = from[1] + (FAR[1] - from[1]) * e;
        f.floatY = f.y = from[2] + (FAR[2] - from[2]) * e + Math.sin(k * Math.PI) * 1.4;
        if (Math.abs(FAR[0] - from[0]) > 0.1) f.face = Math.sign(FAR[0] - from[0]);
        f.setFrame(1 + (Math.floor(t * 8) % 2));
        if (k >= 1) {
          mode = 'perch';
          t = 0;
          f.hopV = 0.8;
        }
      } else if (mode === 'perch') {
        t += dt;
        f.setFrame(0);
        if (Math.floor(t / 1.4) !== Math.floor((t - dt) / 1.4)) {
          f.hopV = 1.2;
          sfx.peep();
        } // proud of its ice cream
        if (Math.hypot(girl.x - f.x, girl.z - f.z) < 1.4 && !S.playing()) scare();
      } // (running up to it scares it too)
      else if (mode === 'back') {
        t += dt;
        if (t > 1.2) {
          mode = null;
        }
      }
      // the ice cream: in its beak while it has it, then dropping to the deck, where it is gone after a while
      if (mode === 'off' || mode === 'perch') {
        const [bx, by, bz] = beak();
        ice.x = bx;
        ice.z = bz;
        ice.floatY = ice.y = by - 0.1;
        ice.face = f.face;
        ice.g.visible = true;
      } else if (drop) {
        drop.vy -= 9.8 * dt;
        drop.y += drop.vy * dt;
        const ground = S.heightAt(drop.x, drop.z) ?? 0;
        if (drop.y <= ground) {
          drop.y = ground;
          if (!drop.splat) {
            drop.splat = true;
            drop.t = 0;
            sfx.thud();
            S.confetti(drop.x, ground + 0.1, drop.z, ['#f4a6c4', '#fbf5ea', '#9ed9cf'], 10, undefined, 1.4);
          }
          drop.t += dt;
          if (drop.t > 3) {
            drop = null;
            ice.g.visible = false;
          }
        }
        if (drop) {
          ice.x = drop.x;
          ice.z = drop.z;
          ice.floatY = ice.y = drop.y;
          ice.g.visible = true;
        }
      } else if (!mode) ice.g.visible = false;
    }
  };
}

const DRUM_NOTES = [523.3, 659.3, 784, 1046.5],
  DRUM_COLS = [
    ['#f4a6c4', '#fbe3ec'],
    ['#9ed9cf', '#e2f5f1'],
    ['#f2d86b', '#fbf2c6'],
    ['#bba6ea', '#ece4fb']
  ];
const ARC = [-63, -21, 21, 63].map(d => (d * Math.PI) / 180),
  ARC_X = 1.45,
  ARC_Z = 1.2,
  STONE = { r: 0.36, h: 0.42 };
/** four candy drums in an arc round the parrot's own rock (x, z: the rock, the set's measure; y the ground). The stone
 *  stands behind them, seen from the camera, so the parrot on it never covers a drum. parrot: the parrot toy (critters2.js).
 *  A tap on a drum: a note and a bounce. While the parrot has the oar, it leads a copying game from the stone (parrotoar.js,
 *  kit.player); without it the parrot on its perch just bobs along */
export function drums(S, x, y, z, parrot) {
  const { sfx } = S,
    p = parrot.f,
    list = [];
  // the parrot's rock: a low grey boulder, cut in facets, with two pebbles at its foot (not a drum: Oscar, the lilac one looked like the purple drum)
  {
    const st = new THREE.Group();
    st.position.set(x, y, z);
    st.rotation.y = 0.7;
    S.root.add(st);
    const rock = (r, h, px, pz, col) => {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(r, 7, 4, 0, Math.PI * 2, 0, Math.PI / 2),
        paper(col, { extra: { flatShading: true } })
      );
      m.scale.y = h / r;
      m.position.set(px, 0, pz);
      m.castShadow = m.receiveShadow = true;
      st.add(m);
      return m;
    };
    rock(STONE.r + 0.08, STONE.h, 0, 0, '#a9a49b');
    rock(0.14, 0.1, STONE.r + 0.12, 0.1, '#bdb8ae');
    rock(0.1, 0.07, -0.2, STONE.r + 0.08, '#9b958b');
    S.solid({ x, z, r: STONE.r + 0.05 });
  }
  // her place for the game (Oscar: "a specific patch where we stand on", in front of the drums): a mint mat in the open in front
  // of the arc, a little to the left so she stands before the gap between the two left drums, not before a drum or the parrot; her unicorn beside her
  const HER = [x - 0.9, z + 2.5],
    UNI = [x - 1.9, z + 2.4],
    MAT = [x - 1.4, z + 2.45];
  S.root.add(slab(blob(MAT[0], MAT[1], 1.05, 0.5, 911, 40, 0.04), y + 0.02, 0.02, paper('#bfe8d8'), whiteEdge));
  S.root.add(slab(blob(MAT[0], MAT[1], 0.88, 0.38, 912, 40, 0.04), y + 0.03, 0.01, paper('#f6ead8'), whiteEdge));
  for (let i = 0; i < 4; i++) {
    const dx = Math.sin(ARC[i]) * ARC_X,
      dz = Math.cos(ARC[i]) * ARC_Z;
    const g = new THREE.Group();
    g.position.set(x + dx, y, z + dz);
    g.userData.live = true;
    S.root.add(g);
    const [c, light] = DRUM_COLS[i],
      r = 0.28 + (i === 0 || i === 3 ? 0.02 : 0);
    // folded card (Oscar, 2026-12-01: "make everything but the world itself paper style"): a six-sided drum, a cream
    // stripe down the middle of every side, a six-sided skin on top
    const body = new THREE.Mesh(drumFacet(new THREE.CylinderGeometry(r, r * 1.05, 0.42, 6)), paper(c));
    body.position.y = 0.21;
    body.castShadow = true;
    g.add(body);
    for (let k = 0; k < 6; k++) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.4, 0.02), paper('#fbf5ea'));
      const a = Math.PI / 6 + (k * Math.PI) / 3,
        q = r * 1.025 * Math.cos(Math.PI / 6) + 0.006;
      stripe.position.set(Math.sin(a) * q, 0.21, Math.cos(a) * q);
      stripe.rotation.y = a;
      g.add(stripe);
    }
    const skin = new THREE.Mesh(
      drumFacet(new THREE.CylinderGeometry(r * 0.96, r * 0.96, 0.03, 6)),
      paper(light, { extra: { emissive: c, emissiveIntensity: 0 } })
    );
    skin.position.y = 0.435;
    skin.userData.live = true;
    g.add(skin);
    S.glue(g); // (the drum and its stripes one piece, one draw; the skin, which lights up, stays itself)
    const d = { g, skin, glow: 0, hop: 0, i, r };
    list.push(d);
    S.tap(g, () => hit(i, true), 'trommel' + i);
    S.solid({ x: x + dx, z: z + dz, r: r + 0.05 });
  }
  let hits = 0,
    hint = -1;
  {
    const own = p.onTap;
    p.onTap = () => {
      if (own) own();
      if (S.feathers.wants('papegaai') && S.gear.parrotOar !== 'taken') hint = 0;
    };
  } // (a hint: it plays the drums a little itself, so she sees them)
  function hit(i, hers) {
    const d = list[i];
    d.glow = 1;
    d.hop = 1;
    sfx.note(DRUM_NOTES[i]);
    if (!hers) return;
    hits++;
    if (kit.player && kit.player.active())
      kit.player.heard(i); // (the copying game: parrotoar.js)
    else {
      p.hopV = 1;
      p.face = Math.sign(d.g.position.x - p.x) || p.face;
    } // (the parrot on its perch bobs along)
  }
  const world = (gx, gy, gz) => {
    const v = new THREE.Vector3(gx, gy, gz);
    S.root.localToWorld(v);
    return [v.x, v.y, v.z];
  };
  const at = () => list.map(d => world(d.g.position.x, y + 0.44, d.g.position.z)); // (the middle of each drum's skin, in the world)
  const kit = {
    player: null,
    at,
    radius: i => list[i].r,
    places: () => ({ her: world(HER[0], y, HER[1]), uni: world(UNI[0], y, UNI[1]) }), // (on her mat, in the world)
    stone: () => {
      const [sx, sy, sz] = world(x, y + STONE.h + 0.03, z);
      return { x: sx, z: sz, top: sy, r: STONE.r };
    },
    hit: i => hit(i, false),
    whack: i => {
      hit(i, false);
      list[i].big = 1;
    }, // (whack: the parrot's oar, a much bigger squash: parrotoar.js)
    state: () => ({ hits, at: at(), stone: kit.stone() }),
    step({ dt }) {
      if (hint >= 0) {
        const was = hint;
        hint += dt;
        for (let i = 0; i < 4; i++) if (was < 0.7 + i * 0.35 && hint >= 0.7 + i * 0.35) hit(i, false);
        if (hint > 2.4) hint = -1;
      }
      for (const d of list) {
        d.glow = Math.max(0, d.glow - dt * 2.4);
        d.skin.material.emissiveIntensity = d.glow * 0.9;
        d.hop = Math.max(0, d.hop - dt * 4);
        d.big = Math.max(0, (d.big || 0) - dt * 3.2);
        const b = Math.sin(d.big * Math.PI * 2.5) * d.big;
        d.g.position.y = y + Math.sin(d.hop * Math.PI) * 0.06;
        d.g.scale.set(1 + d.hop * 0.06 + b * 0.14, 1 - d.hop * 0.08 - b * 0.22, 1 + d.hop * 0.06 + b * 0.14);
      }
    }
  };
  return kit;
}

/** the owl's feather (Oscar, 2026-11-30, "owl C": follow her by night). By day she sleeps on the cave's ledge and thinks of the
 *  moon (the sky button wiggles). At night, while her feather is wanted, the girl has a lantern in her hand (its warm light
 *  goes with her), and the owl leads the way through the dark forest: she flies a little way ahead, waits on a branch and
 *  hoots; the girl hoots back (a tap on the owl, or coming near) and off she flies to the next. On the way the lantern finds
 *  fireflies, glowing toadstools and a fox's eyes in the dark. The last stop is her nest by the big oak, two owlets in it;
 *  she plucks a feather and lets it rock down to the girl. owlToy: the owl (critters.js owl);
 *  o.way: the branches she waits on ([x, z, up] in the set's measure, the last is the nest); o.sights: [[x, z, kind], ...] */
export function owlHoots(S, owlToy, o = {}) {
  const { girl, sfx } = S,
    f = owlToy.f,
    // (the night: a crescent moon on dark sky, like the sky button's moon. Oscar, 2026-12-02: "maybe don't do the sun ...
    // but show the moon instead"; the round moon with a face read as the sun)
    think = bubbleOver(S, 'gedachte-nacht', THOUGHTS.nacht, 0, 1.0),
    own = f.onTap;
  const home = [f.x, f.z, f.lift || 0],
    way = (o.way || []).map(([x, z, up]) => [...S.at([x, z]), up]),
    nestAt = way.length ? [...way[way.length - 1]] : null;
  if (way.length) {
    const w = way[way.length - 1];
    way[way.length - 1] = [w[0] + 0.5, w[1] + 0.02, w[2] + 0.12];
  } // (at the end she sits on the nest's rim, beside her owlets)
  // her own ledge is the first stop: when night falls she is awake there and calls, and only when the girl has come and hooted
  // back does she fly on (Oscar, 2026-12-02: "I don't know where to find the owl babies": she used to be gone from her ledge
  // to the first branch the moment it was night, out of sight)
  if (way.length) way.unshift([...home.slice(0, 2), home[2]]);
  let stop = -1,
    fly = null,
    hoot = -1,
    answers = 0,
    nudgeT = 0,
    moons = 0,
    done = false,
    given = false,
    held = false,
    callT = 1.2;
  // the lantern: a little paper lantern in her hand, and a warm light that goes with her
  const lantern = S.figure('uil-lantaarn', LANTERN);
  lantern.thing = true;
  lantern.g.visible = false;
  const lamp = S.lamp(7, '#ffc98a', 7, 1.4),
    [lox, loz] = S.at([0, 0]);
  // the nest at the end: a ring of twigs on a stump, two owlets peeping over its edge
  const last = nestAt,
    nest = new THREE.Group();
  nest.userData.live = true;
  nest.visible = false;
  if (last) {
    nest.position.set(last[0] - lox, S.heightAt(last[0], last[1]) ?? 0, last[1] - loz);
    S.root.add(nest);
    const stump = new THREE.Mesh(facet(new THREE.CylinderGeometry(0.32, 0.38, last[2] - 0.1, 6)), paper('#8d6a48'));
    stump.position.y = (last[2] - 0.1) / 2;
    stump.castShadow = true;
    nest.add(stump);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2,
        m = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.045, 0.045), paper(i % 2 ? '#9a7350' : '#b88d5f'));
      m.position.set(Math.cos(a) * 0.3, last[2] - 0.05 + (i % 3) * 0.03, Math.sin(a) * 0.26);
      m.rotation.y = -a + Math.PI / 2;
      nest.add(m);
    }
  }
  const owlets = [0, 1].map(i => {
    const q = S.figure('uilskuiken' + i, owlToy.f.spec);
    q.thing = true;
    q.g.scale.setScalar(0.5);
    q.g.visible = false;
    q.act = tick => q.setFrame((Math.floor(tick / 5) + i) % 3 === 0 ? 2 : 0);
    return q;
  });
  // what the lantern finds on the way: fireflies, glowing toadstools, a fox's eyes
  const glowMat = c => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false });
  const sights = (o.sights || []).map(([x, z, kind], i) => {
    const [wx, wz] = S.at([x, z]),
      y = S.heightAt(wx, wz) ?? 0,
      g = new THREE.Group();
    g.position.set(x, y, z);
    g.userData.live = true;
    S.root.add(g);
    const mats = [];
    // glowing toadstools: flat cards (a cap like half a moon on a pale stalk), the group turned to the camera in step
    if (kind === 'paddenstoelen')
      for (let k = 0; k < 4; k++) {
        const m = glowMat(k % 2 ? '#c9f2ff' : '#d9c8ff');
        mats.push(m);
        const r = 0.09 + k * 0.015,
          up = 0.12 + (k % 2) * 0.05,
          dome = [];
        for (let i = 0; i <= 8; i++)
          dome.push([Math.cos((i / 8) * Math.PI) * r, Math.sin((i / 8) * Math.PI) * r * 0.7]);
        const cap = card(dome, 0.01, m);
        cap.castShadow = cap.receiveShadow = false;
        cap.position.set((k - 1.5) * 0.22, up, (k % 2) * 0.12 + 0.012);
        const st = card(
          [
            [-0.03, 0],
            [0.03, 0],
            [0.022, up + 0.01],
            [-0.022, up + 0.01]
          ],
          0.01,
          paper('#efe6d4')
        );
        st.position.set(cap.position.x, 0, cap.position.z - 0.006);
        g.add(cap, st);
      }
    if (kind === 'vos')
      for (const dx of [-0.07, 0.07]) {
        const m = glowMat('#ffe28a');
        mats.push(m);
        const e = new THREE.Mesh(new THREE.CircleGeometry(0.035, 10), m);
        e.position.set(dx, 0.42, 0.2);
        g.add(e);
      }
    return { g, kind, wx, wz, y, mats, i, seen: 0 };
  });
  const night = () => S.eve() > 0.5,
    walking = () => night() && S.feathers.wants('uil') && S.where() === 'bos' && !done;
  // while she flies on, the camera glides along with her to her next branch and waits there a moment, so the girls see where
  // she went (mine): then it comes back to the girl
  const glance = {
    look: [0, 0],
    rate: 1.1,
    shot: { span: 9, ly: 0.9 },
    step() {}
  };
  const toStop = i => {
    stop = i;
    const to = way[i];
    glance.look = [(girl.x + to[0]) / 2, (girl.z + to[1]) / 2];
    glance.shot.span = Math.max(9, Math.hypot(to[0] - girl.x, to[1] - girl.z) * 1.7);
    glance.shot.ly = 0.6 + to[2] * 0.5;
    // (a toy takes her off her unicorn's back: on again when the glance is over)
    if (!S.playing()) {
      glance.rode = S.riding();
      S.play(glance);
    }
    // (slower the further she goes, so the girl sees where she flies to)
    fly = { t: 0, from: [f.x, f.lift || 0, f.z], to, secs: Math.max(1.8, Math.hypot(to[0] - f.x, to[1] - f.z) / 2.4) };
    f.hopV = 1.4;
    sfx.flutter();
  };
  f.onTap = () => {
    if (own) own(); // (she wakes, spreads her wings and hoots: critters.js)
    if (!S.feathers.wants('uil')) return;
    // by day: she wants the night (the bubble beside her, not above: she sits high on her ledge)
    if (!night()) {
      moons++;
      setTimeout(() => think.show(3.2, f, f.H * 0.3, 1), 500);
      nudgeT = 7;
      return;
    }
    if (!fly && hoot < 0) hoot = 0; // at night: she hoots, and the girl answers; then on to the next branch
  };
  return {
    state: () => ({ answers, moons, thinking: think.on(), stop, flying: !!fly, lantern: lantern.g.visible, done }),
    step({ dt, time }) {
      think.step(dt);
      // while she thinks of the night and the girl stands near the rock, the camera stands back and up a little, so her
      // bubble is not under the buttons at the top of the close shot at the cave's mouth
      if (think.on() && !S.playing() && Math.hypot(girl.x - f.x, girl.z - f.z) < 5) S.lens({ span: 8.5, ly: 1.3 });
      if (nudgeT > 0) {
        nudgeT -= dt;
        if (!night()) S.nudgeSky();
        else nudgeT = 0;
      }
      const on = walking();
      lantern.g.visible = on;
      if (on) {
        const h = S.hand();
        lantern.x = h.x + girl.face * 0.06;
        lantern.z = h.z + 0.05;
        lantern.floatY = lantern.y = h.y - 0.32;
        lantern.face = girl.face;
        if (!girl.poseName) girl.poseName = 'hold';
        lamp.position.set(h.x - lox, h.y + 0.1, h.z - loz);
        lamp.intensity = 2.6 + Math.sin(time * 9) * 0.15;
        if (stop < 0 && way.length) stop = 0;
      } else {
        lamp.intensity = 0;
        if (held && girl.poseName === 'hold') girl.poseName = null;
      }
      held = on;
      // the sights: they show when the lantern comes near
      const [ccx, ccz] = S.camAt();
      for (const q of sights) {
        if (q.kind === 'paddenstoelen') q.g.rotation.y = Math.atan2(ccx - q.wx, ccz - q.wz) * 0.85;
        const d = Math.hypot(girl.x - q.wx, girl.z - q.wz),
          k = on ? Math.max(0, 1 - (d - 1.5) / 3) : 0;
        for (const m of q.mats)
          m.opacity =
            k *
            (q.kind === 'vos'
              ? Math.floor(time * 0.7 + q.i) % 4 === 0 && Math.sin(time * 20) > 0
                ? 0
                : 1
              : 0.8 + Math.sin(time * 3 + q.i) * 0.2);
        if (q.kind === 'vuurvliegjes' && k > 0 && Math.floor(time * 3) !== Math.floor((time - dt) * 3))
          S.confetti(
            q.wx + (Math.random() - 0.5) * 2,
            q.y + 0.4 + Math.random() * 1.2,
            q.wz + (Math.random() - 0.5) * 1.2,
            ['#fff3a6', '#f2e67a'],
            2,
            S.starGeo,
            0.3
          );
        if (k > 0.6 && !q.seen) {
          q.seen = 1;
          sfx.chime();
        }
      }
      nest.visible = owlets[0].g.visible = owlets[1].g.visible = on || (done && !given) || stop === way.length - 1;
      if (last)
        owlets.forEach((q, i) => {
          q.x = last[0] + (i ? 0.12 : -0.12);
          q.z = last[1] + 0.05;
          q.floatY = q.y = (S.heightAt(last[0], last[1]) ?? 0) + last[2] - 0.05;
          q.face = i ? 1 : -1;
        });
      if (!on && !done) {
        if (S.playing() === glance) S.stopPlay();
        if (stop >= 0 || fly) {
          stop = -1;
          fly = null;
          hoot = -1;
          f.x = home[0];
          f.z = home[1];
          f.lift = home[2];
          f.floatY = f.y = S.heightAt(f.x, f.z) ?? 0;
        }
        return;
      }
      if (done) return;
      // she waits on her branch; coming near is enough to start the hoots
      const at = way[stop];
      if (!fly && at) {
        f.x = at[0];
        f.z = at[1];
        f.floatY = f.y = S.heightAt(at[0], at[1]) ?? 0;
        f.lift = at[2];
        if (hoot < 0 && Math.hypot(girl.x - f.x, girl.z - f.z) < 2.4) hoot = 0;
        // while the girl is not near, she calls now and then from her branch: wings out, a hoot, a few pale stars over her,
        // so she can be found in the dark
        else if (hoot < 0 && (callT -= dt) <= 0) {
          callT = 3.4;
          if (own) own();
          else {
            f.hopV = 1.6;
            sfx.hoot();
          }
          S.confetti(f.x, f.y + f.lift + f.H * 0.9, f.z + 0.05, ['#fff3a6', '#fbf7ee'], 4, S.starGeo, 0.8);
        }
      }
      if (hoot >= 0) {
        const was = hoot;
        hoot += dt;
        if (was < 0.05 && hoot >= 0.05) {
          if (own) own();
          else {
            f.hopV = 1.6;
            sfx.hoot();
          }
        }
        if (was < 0.95 && hoot >= 0.95) {
          answers++;
          girl.hopV = 2.2;
          girl.face = Math.sign(f.x - girl.x) || girl.face;
          sfx.hoot();
          S.confetti(girl.x, girl.y + 1.3, girl.z + 0.1, ['#fbf7ee', '#bba6ea'], 4, S.starGeo, 1.2);
        }
        if (hoot > 1.9) {
          hoot = -1;
          if (stop < way.length - 1) toStop(stop + 1);
          else if (!given) {
            given = true;
            done = true;
            sfx.chime();
            owlets.forEach(q => {
              q.hopV = 2;
            });
            setTimeout(() => S.feathers.float('uil', f.x, (f.y || 0) + f.lift + 0.8, f.z), 500);
          }
        }
      }
      if (fly) {
        fly.t += dt;
        const k = Math.min(1, fly.t / fly.secs),
          e = k * k * (3 - 2 * k),
          [x0, up0, z0] = [fly.from[0], fly.from[1], fly.from[2]],
          [x1, z1, up1] = fly.to;
        f.x = x0 + (x1 - x0) * e;
        f.z = z0 + (z1 - z0) * e;
        f.floatY = f.y = 0;
        f.lift = up0 + (up1 - up0) * e + Math.sin(k * Math.PI) * 1.2 + (S.heightAt(f.x, f.z) ?? 0);
        f.face = Math.sign(x1 - x0) || f.face;
        if (k >= 1) {
          fly = null;
          f.lift = up1;
          f.floatY = f.y = S.heightAt(x1, z1) ?? 0;
          callT = 1.0;
          setTimeout(() => {
            if (S.playing() !== glance) return;
            S.stopPlay();
            if (glance.rode) S.remount();
          }, 900);
        }
        // (a trail of little pale stars behind her as she flies: where she went)
        else if (Math.floor(fly.t * 8) !== Math.floor((fly.t - dt) * 8))
          S.confetti(f.x, f.lift + f.H * 0.5, f.z, ['#fff3a6', '#fbf7ee'], 1, S.starGeo, 0.25);
      }
    }
  };
}
/** her lantern: a little paper lantern with a warm window and a handle */
const LANTERN = {
  w: 80,
  h: 120,
  frames: 1,
  size: 0.34,
  thing: true,
  draw(g) {
    g.strokeStyle = '#6f625c';
    g.lineWidth = 5;
    g.beginPath();
    g.arc(40, 22, 16, Math.PI, 0);
    g.stroke();
    g.fillStyle = '#6f625c';
    g.fillRect(16, 26, 48, 12);
    g.fillRect(12, 104, 56, 12);
    g.fillStyle = '#ffd98a';
    g.fillRect(20, 38, 40, 66);
    g.fillStyle = '#fff3c4';
    g.fillRect(28, 46, 24, 50);
    g.fillStyle = '#6f625c';
    g.fillRect(38, 38, 4, 66);
  }
};
