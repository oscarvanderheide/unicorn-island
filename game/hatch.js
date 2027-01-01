// The hatching (Oscar, 2026-11-28: "the put sun to bed sounds nice"; and "after the hatching, we should have a camera view
// where we can see the stars and the unicorn sort of starts wagging its tail and try to make it clear to us it wants to go
// there. and you see the tower of the castle". 2026-11-29: "the sun appears blurred ... the hatching is way too fast and
// doesnt feel magical ... when looking up the sky its not clear at all what we are looking for/at"). On the meadow hill's top:
//   the nest     a round nest of twigs and hay. While the egg hops behind her it glows softly and sparkles now and then (the
//                way to it is in the world, not in words). A tap with the egg behind her: she walks up, and the egg hops in
//   the sun      by day, with the egg in the nest, a big paper sun with a face hangs on its thread out over the sea beyond the
//                hill's top, bobbing a little. Each tap puts it further to bed: the first and it
//                yawns, the second and its eyes close, the third and down it goes, slowly, into the sea out behind the hill
//                (Oscar: it should set in the sea, not in the land behind the hill), with sleepy stars: evening. (However night comes, with the sky button too: an egg in
//                the nest at night hatches, if she is near)
//   hatching     slow, a little magic: fireflies come out of the grass and circle the nest, a music box plays, the egg glows
//                in slow beats like a heart and stirs; then a knock from inside, and a crack that runs on with every knock, a
//                bit of shell falls, an eye looks out, a horn comes through the top, and she stands up with the top of the
//                shell on her head, shakes it off and jumps out (the drawings: hatchegg.js, shared with the dream)
//   then         she fluffs up, and the girls hug her in turns, and the next morning comes. (Oscar: "no need to show the castle yet": the
//                star picture seen from the mountain by the waterfall, mountain.js, and the baby's wish for wings at the meadow's
//                east end are the hints)
import { THREE, paper, card, slab, circlePts, sunPts, whiteEdge } from './kit.js';
import { HATCHEGG, LEAP, LEAP_DOWN, SHOWS, POSES as SHELLS, hatcher } from './hatchegg.js';
import { babyPose } from './figures.js';
import { glowTex } from './beach.js';
import { come as sisterCome, run as sisterRun, home as sisterHome, seen } from './sister.js';

const ease = k => k * k * (3 - 2 * k),
  lerp = (a, b, k) => a + (b - a) * k,
  clamp01 = k => Math.max(0, Math.min(1, k));

/** the nest itself, its foot at 0: a ring of twigs round a bed of hay. The egg lies on it at 0.1. Also the egg's own nest
 *  in its cave (set-hol.js: Oscar, 2026-12-20, "the nest design in the cave is kinda shitty. the one on the mountain is
 *  better. use the same design there") */
export function nestModel() {
  const g = new THREE.Group();
  // the nest: a ring of twigs round a bed of hay
  const twig = paper('#9a7350'),
    twig2 = paper('#b88d5f');
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2,
      r = 0.42 + (i % 3) * 0.03,
      m = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.055, 0.055), i % 2 ? twig : twig2);
    m.position.set(Math.cos(a) * r, 0.07 + (i % 4) * 0.035, Math.sin(a) * r * 0.9);
    m.rotation.y = -a + Math.PI / 2 + (i % 2 ? 0.35 : -0.3);
    m.rotation.z = ((i % 3) - 1) * 0.2;
    m.castShadow = true;
    g.add(m);
  }
  // the hay: a flat cake of straw-coloured card with a ragged edge (folded card, not a smooth round)
  const hayPts = circlePts(0.4, 7, 22).map(([px, pz], i) => {
    const k = 1 + (i % 2 ? -0.08 : 0.04) + Math.sin(i * 2.3) * 0.03;
    return [px * k, pz * k];
  });
  const hay = slab(hayPts, 0.095, 0.09, paper('#e8cf86'), paper('#d4b76c'));
  g.add(hay);
  return g;
}

/** x, y, z: where the nest stands (the set's measure). o.drop: how far the sun sinks (to the sea); o.after(done): what comes
 *  after the hatching and the hug (the stars on the mountain), calling done() when it is over */
export function nest(S, x, y, z, o = {}) {
  const { girl, sfx } = S,
    g = nestModel();
  g.position.set(x, y, z);
  S.root.add(g);
  const [wx, wz] = S.at([x, z]);
  S.glue(g);
  S.solid({ x, z, r: 0.5 });
  // its glow while it waits for the egg
  const halo = new THREE.Mesh(
    new THREE.CircleGeometry(0.85, 28),
    new THREE.MeshBasicMaterial({ color: '#fff3c4', transparent: true, opacity: 0, depthWrite: false })
  );
  halo.rotation.x = -Math.PI / 2;
  halo.position.set(x, y + 0.015, z);
  halo.userData.live = true;
  S.root.add(halo);
  const NEST_Y = y + 0.1;
  // and, seen from far below, a soft column of light standing up out of it (Oscar: "its glow seen from below is the
  // invitation"): two crossed sheets of light, breathing, only while the egg is still to be brought
  const beamCol = new THREE.Group();
  beamCol.position.set(x, y, z);
  beamCol.userData.live = true;
  beamCol.visible = false;
  S.root.add(beamCol);
  const colMat = new THREE.MeshBasicMaterial({
    color: '#fff3c4',
    transparent: true,
    opacity: 0,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  for (const r of [0, Math.PI / 2]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 7), colMat);
    m.geometry.translate(0, 3.5, 0);
    m.rotation.y = r;
    beamCol.add(m);
  }

  // the sun: a paper sun with a face on its thread, close behind the hill's top; and the cloud that tucks it in
  const so = o.sun || [1.9, 1.8, -8.6],
    SUN = [x + so[0], y + so[1], z + so[2]],
    DROP = o.drop ?? 5.6,
    sunG = new THREE.Group();
  sunG.position.set(...SUN);
  sunG.userData.live = true;
  sunG.visible = false;
  sunG.scale.setScalar(1.2);
  S.root.add(sunG); // (out over the water, past the land behind the hill, so it sets in the sea: a little bigger, as it is further off)
  const body = new THREE.Group();
  sunG.add(body);
  // a soft glow behind it, breathing while it waits for the next tap (the hint: it is not asleep yet)
  const sunGlow = new THREE.Mesh(
    new THREE.CircleGeometry(1.45, 32),
    new THREE.MeshBasicMaterial({ color: '#fff1c2', transparent: true, opacity: 0, depthWrite: false, fog: false })
  );
  sunGlow.position.z = -0.06;
  sunG.add(sunGlow);
  const lit = (c, k = 0.5) => paper(c, { side: THREE.DoubleSide, extra: { emissive: c, emissiveIntensity: k } }),
    dark = paper('#7a4e33');
  body.add(card(sunPts(0.95, 14), 0.06, lit('#f2b94e', 0.55), whiteEdge));
  {
    const face = card(circlePts(0.62, 7, 30), 0.02, lit('#f7cf6a'));
    face.position.z = 0.05;
    body.add(face);
    for (const s of [-1, 1]) {
      const c = card(circlePts(0.09, 8, 12), 0.01, paper('#f29a7a'));
      c.position.set(s * 0.36, -0.06, 0.07);
      body.add(c);
    }
  }
  const eyesOpen = new THREE.Group(),
    eyesShut = new THREE.Group(),
    smile = new THREE.Group(),
    yawn = new THREE.Group();
  body.add(eyesOpen, eyesShut, smile, yawn);
  for (const s of [-1, 1]) {
    const e = card(circlePts(0.065, 8, 14), 0.01, dark);
    e.position.set(s * 0.22, 0.12, 0.07);
    eyesOpen.add(e);
    const a = card(
      [
        [-0.12, 0],
        [-0.07, -0.05],
        [0, -0.065],
        [0.07, -0.05],
        [0.12, 0],
        [0.07, -0.025],
        [0, -0.035],
        [-0.07, -0.025]
      ],
      0.01,
      dark
    );
    a.position.set(s * 0.22, 0.12, 0.07);
    eyesShut.add(a);
  }
  {
    const m = card(
      [
        [-0.1, 0],
        [0, -0.07],
        [0.1, 0],
        [0, -0.03]
      ],
      0.01,
      dark
    );
    m.position.set(0, -0.17, 0.07);
    smile.add(m);
    const o = card(circlePts(0.08, 9, 16), 0.01, dark);
    o.scale.y = 1.3;
    o.position.set(0, -0.2, 0.07);
    yawn.add(o);
  }
  const blanket = card(
    [
      [-1.1, -0.2],
      [-1.15, 0.2],
      [-0.9, 0.45],
      [-0.55, 0.4],
      [-0.3, 0.62],
      [0.1, 0.5],
      [0.4, 0.66],
      [0.75, 0.45],
      [1.1, 0.3],
      [1.15, -0.2]
    ],
    0.05,
    lit('#fbf7ee', 0.25),
    whiteEdge
  );
  blanket.position.set(0, -2.2, 0.16);
  blanket.visible = false;
  sunG.add(blanket);
  {
    const thread = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 14, 4), paper('#efe8dc'));
    thread.position.y = 7.4;
    sunG.add(thread);
  }
  const hit = new THREE.Mesh(new THREE.CircleGeometry(1.25, 12), new THREE.MeshBasicMaterial({ visible: false }));
  hit.position.z = 0.1;
  sunG.add(hit);
  const face = n => {
    eyesOpen.visible = n < 2;
    eyesShut.visible = n >= 2;
    smile.visible = n !== 1;
    yawn.visible = n === 1;
  };
  face(0);

  // the fireflies of the hatching: soft lights
  const flyMat = new THREE.SpriteMaterial({
    map: glowTex(),
    color: '#fff0a0',
    transparent: true,
    opacity: 0,
    depthWrite: false,
    fog: false
  });
  const flies = Array.from({ length: 16 }, (_, i) => {
    const m = new THREE.Sprite(flyMat);
    m.scale.setScalar(0.17 + (i % 3) * 0.05);
    m.visible = false;
    m.userData.live = true;
    S.world(m);
    return { m, a: (i / 16) * Math.PI * 2, r0: 2.2 + (i % 4) * 0.5, h: 0.2 + (i % 3) * 0.3, sp: 0.6 + (i % 5) * 0.12 };
  });
  // the sun's warmth for the egg: with every tap a few soft bits of light come loose from the sun and drift down into the
  // nest, one after the other, and the egg glows a little warmer as each one reaches it. A few more with every tap, and
  // a little of it stays, so that by the dark it is the sun that wakes her. Soft: nothing flashes
  const soft = (color, size) => {
    const m = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: glowTex(), color, transparent: true, opacity: 0, depthWrite: false, fog: false })
    );
    m.scale.setScalar(size);
    m.visible = false;
    m.userData.live = true;
    S.world(m);
    return m;
  };
  const RAYS = [4, 6, 8],
    starMat = new THREE.MeshBasicMaterial({ color: '#ffb733', side: THREE.DoubleSide, fog: false }),
    // (a little paper star with a soft light round it: light alone was lost on the pale sky and before the yellow sun)
    rays = Array.from({ length: 8 }, () => {
      const star = new THREE.Mesh(S.starGeo, starMat);
      star.visible = false;
      star.userData.live = true;
      S.world(star);
      return { m: soft('#ffa63d', 0.2), star, t: -1, from: new THREE.Vector3(), side: 0 };
    }),
    eggGlow = soft('#ffb347', 1.7);
  let given = 0, // (how much of the sun's light is in the egg, 0 to 1)
    glowK = 0,
    wasLit = false;
  const giveLight = n => {
    const v = sunG.getWorldPosition(new THREE.Vector3());
    rays.slice(0, RAYS[n - 1]).forEach((r, i) => {
      r.t = -0.2 - i * 0.17;
      // (less far out on the left: there they passed over the face of the girl who stands there)
      r.side = (i % 2 ? 1 : -0.55) * (0.25 + (i % 3) * 0.2);
      r.from.set(v.x + r.side * 1.1, v.y - 0.1 + (i % 3) * 0.25, v.z + 0.2);
    });
  };
  const stepLight = dt => {
    for (const r of rays) {
      if (!r.m.visible && r.t === -1) continue;
      r.t += dt;
      const k = clamp01(r.t / 1.5),
        q = ease(k);
      r.m.visible = r.t > 0 && k < 1;
      r.m.position.set(
        lerp(r.from.x, wx, q) + Math.sin(k * Math.PI) * r.side * 0.8,
        lerp(r.from.y, NEST_Y + 0.35, q) + Math.sin(k * Math.PI) * 0.35,
        lerp(r.from.z, wz + 0.12, q)
      );
      // (far off by the sun it is as big in the picture as near by)
      const show = Math.min(1, k * 5, (1 - k) * 6);
      r.m.scale.setScalar(lerp(1.3, 0.5, q));
      r.m.material.opacity = 0.6 * show;
      r.star.visible = r.m.visible;
      r.star.position.copy(r.m.position);
      r.star.rotation.z = r.side * 2 + r.t * 1.5;
      r.star.scale.setScalar(Math.max(0.01, lerp(2.2, 0.9, q) * show));
      if (k >= 1) {
        r.t = -1;
        glowK = Math.min(1, glowK + 0.22);
        given = Math.min(1, given + 1 / 18);
      }
    }
    glowK = Math.max(0, glowK - dt * 0.45);
    // (once it hatches it has its own light)
    const own = hatching >= 0 ? 1 - clamp01(hatching / 2) : 1,
      want = inNest ? own * (given * 0.4 + glowK * 0.45) : 0;
    eggGlow.material.opacity += (want - eggGlow.material.opacity) * Math.min(1, dt * 4);
    eggGlow.visible = eggGlow.material.opacity > 0.01;
    eggGlow.position.set(wx, NEST_Y + 0.33, wz - 0.05);
    const lit = inNest && hatching < 0 ? given * 0.2 + glowK * 0.4 : 0;
    if (lit || wasLit) S.eggGlow(lit);
    wasLit = lit > 0;
  };
  // the egg as it hatches (hatchegg.js): a card of its own that takes the place of the egg's in the nest. The shell and
  // its bits fold away once she is out: the nest is empty (Oscar, 2026-12-24, on the shell that stayed: "it makes it feel
  // crowded up there. dont do that")
  const eggBack = S.figure('broedei-achter', HATCHEGG),
    eggCard = S.figure('broedei', HATCHEGG),
    hatchling = hatcher(eggCard, {
      unit: HATCHEGG.size / HATCHEGG.h,
      add: m => S.world(m),
      sfx,
      hold: true,
      behind: eggBack,
      lit: 0.12,
      // (the bits on the hay, the top of the shell on the grass beside the nest)
      floor: i => (i === 2 ? -0.075 : 0.05)
    });
  eggCard.g.visible = false;
  eggBack.g.visible = false;
  eggBack.act = () => {
    eggBack.setFrame(SHELLS.indexOf('back'));
    glows(eggBack, eggLit);
  };
  eggCard.act = () => {
    eggCard.setFrame(hatchling.frame());
    eggCard.tilt = hatchling.tilt();
    glows(eggCard, eggLit);
  };
  let shellOut = false; // (it stands in the nest: hatching, or empty)
  // a card that shows in the dark by itself, so strongly: the egg, and by its light the baby and the girls
  const glows = (f, k, col = '#fff2c4') => {
    const m = f.mat;
    if (k > 0) {
      if (!m.emissiveMap) m.needsUpdate = true;
      m.emissiveMap = m.map;
      m.emissive.set(col);
      m.emissiveIntensity = k;
    } else if (m.emissiveMap) {
      m.emissive.set('#000000');
      m.emissiveMap = null;
      m.emissiveIntensity = 1;
      m.needsUpdate = true;
    }
  };
  let eggLit = 0,
    warm = 0; // (how bright the egg is; how much of it falls on the three of them)
  const shellAway = () => {
    shellOut = false;
    eggCard.g.visible = eggBack.g.visible = false;
    hatchling.stop();
    hatchling.clear();
    S.eggHide(false);
  };

  const hugOwner = {}; // (her sister, out for the hug and the stars after it)
  // her sister climbs up the last wall to the top, as the girl did, and down it again when it is all over (Oscar,
  // 2026-12-17: "she just kinda randomly appears ... make her climb too ... only show us how shes climbing the final
  // part"). She starts as high on the wall as she can while still out of the picture, so she is quickly up.
  //   climb   { mode: 'up' | 'over' | 'go' | 'drop' | 'down', h (how far up the wall), t }
  let climb = null;
  const wallOf = () => (o.sisterWall ? o.sisterWall() : null);
  const climbStep = dt => {
    const z = S.zus(),
      w = wallOf();
    if (!z || !z.out || z.owner !== hugOwner || !w) {
      if (z && climb) {
        z.lift = 0;
        z.poseName = null;
      }
      climb = null;
      return;
    }
    const H = w.y1 - w.y0,
      onWall = w.foot[1] - 0.33,
      c = climb;
    c.t += dt;
    // (her height over the ground she is drawn on this frame: on the wall's side of the lip that is the tier below, on it
    // the top. The stage has already set z.y for this frame before this step, so measuring from the ground at her new spot
    // dropped her a whole tier for one frame at the lip)
    const liftTo = y => Math.max(0, y - (z.y ?? y));
    if (c.mode === 'up' || c.mode === 'down') {
      const was = c.h;
      c.h = Math.max(0, Math.min(H, c.h + (c.mode === 'up' ? 1.25 : -1.25) * dt));
      z.x += (w.foot[0] - z.x) * Math.min(1, dt * 14);
      z.z += (onWall - z.z) * Math.min(1, dt * 14);
      z.view = 'back';
      z.walking = false;
      z.lift = c.h;
      z.poseName = Math.floor(c.h / 0.34) % 2 ? 'up' : 'hold';
      if (Math.floor(c.h / 0.34) !== Math.floor(was / 0.34)) sfx.click();
      if (c.mode === 'up' && c.h >= H) {
        c.mode = 'over';
        c.t = 0;
        sfx.hop();
      }
      if (c.mode === 'down' && c.h <= 0) {
        z.lift = 0;
        z.poseName = null;
        climb = null;
        sisterHome(S, hugOwner, -1); // (from the foot of the wall, on out of the picture, and home)
      }
      return;
    }
    if (c.mode === 'over' || c.mode === 'drop') {
      // over the lip and onto the top, a little hop; or back over it onto the wall
      const k = Math.min(1, c.t / (c.mode === 'over' ? 0.4 : 0.35)),
        e = k * k * (3 - 2 * k),
        [a, b] = c.mode === 'over' ? [onWall, w.top[1]] : [w.top[1], onWall];
      z.x = w.foot[0];
      z.z = a + (b - a) * e;
      z.view = 'back';
      z.walking = false;
      z.poseName = c.mode === 'over' ? 'up' : 'hold';
      z.lift = c.mode === 'over' ? liftTo(w.y1 + Math.sin(k * Math.PI) * 0.3) : liftTo(w.y1 + Math.sin(k * Math.PI) * 0.15 - 0.05 * e);
      if (k >= 1 && c.mode === 'over') {
        z.lift = 0;
        z.poseName = null;
        climb = null;
      } // (up: she runs on to the nest, below)
      else if (k >= 1) {
        c.mode = 'down';
        c.h = H - 0.05;
        z.z = onWall;
      }
      return;
    }
    if (c.mode === 'go' && sisterRun(z, w.top[0], w.top[1], dt, 2.6)) {
      c.mode = 'drop';
      c.t = 0;
      sfx.hop();
    }
  };
  // her sister is there for it (Oscar, 2026-11-30: "it takes too longer for other girl to get there and the hugging feels
  // rushed"), from the moment the sun hangs on its thread (Oscar, 2026-12-24: "the sister should already join on the scene
  // at the top when the sun sort of hangs by a thread"): once the camera stands still she comes up the last wall and
  // stands on the nest's other side, looking at the sun and the egg with her
  let sisterIn = -1; // (seconds until she sets off, -1: not waiting)
  const sisterUp = () => {
    const was = S.zus();
    if (was && was.out && was.owner === hugOwner && !was.leave) return;
    const wasOut = !!(was && was.out && Math.abs((was.y || 0) - y) < 0.45),
      w = wallOf(),
      z0 = sisterCome(S, hugOwner, w ? w.foot : [wx + 4, wz + 1.5]);
    if (z0 && w && !wasOut) {
      // on the wall, as high as she can be while still out of the picture
      const H = w.y1 - w.y0,
        onWall = w.foot[1] - 0.33;
      let h0 = 0;
      for (let h = H; h >= 0; h -= 0.05)
        if (!seen(w.foot[0], w.y0 + h + (z0.H || 1), onWall)) {
          h0 = h;
          break;
        }
      z0.x = w.foot[0];
      z0.z = onWall;
      z0.y = w.y0;
      z0.lift = h0;
      z0.poseName = 'hold';
      z0.view = 'back';
      climb = { mode: 'up', h: h0, t: 0 };
    }
    if (z0 && o.sisterFrom && !w) {
      [z0.x, z0.z] = S.at(o.sisterFrom);
      z0.y = S.heightAt(z0.x, z0.z) ?? z0.y;
    }
  };
  // after it all she goes and stands by the water slide, hopping: down they go together (Oscar, 2026-12-24: "the other
  // character ... should also go down the water slide"). The slide takes her along (peak.js); goes the girl down another
  // way, she climbs down her wall and home
  let waits = null,
    skipTo = 0; // (for tests)
  const waitStep = dt => {
    const z = S.zus();
    if (!z || !z.out || z.owner !== hugOwner || z.leave) {
      waits = null;
      return;
    }
    if (z.sliding) return;
    waits.t += dt;
    if (S.playing()) return;
    if (y - (girl.y || 0) > 1) {
      waits = null;
      if (wallOf()) climb = { mode: 'go', h: 0, t: 0 };
      else sisterHome(S, hugOwner, -1);
      return;
    }
    if (sisterRun(z, ...S.at(o.slideAt), dt, 2.4)) {
      z.view = 'side';
      z.face = Math.sign(girl.x - z.x) || 1;
      if (Math.floor(waits.t / 3.2) !== Math.floor((waits.t - dt) / 3.2)) z.hopV = 2;
    }
  };
  // when the first knock comes in the film, and when she is out of the shell
  const KNOCK = 4,
    OUT = KNOCK + SHOWS.nest.out,
    SHOOK = OUT + LEAP + 0.05, // (when she shakes herself, after the leap)
    BIG = 1.5, // (the egg swells before it breaks: she grew in it)
    SMALL = 0.9; // (she comes out as big as she looked in the shell, and fluffs up)
  // the hug (Oscar, 2026-12-24: "they hold out their arms. But when the other girl is then hugging, it looks a bit weird that
  // the other girl that's not hugging still has her arms out"): in turns. The baby trots to the girl, who goes down on her
  // knees and takes it in her arms, and it leans into her; then it trots to her sister. Who is not hugging stands with her
  // hands together, waiting. hugAt: when it began in the film; TURN: how long one of them has the baby, TROT: its way there
  const TROT = 0.9,
    TURN = 4.6,
    NEAR = 0.68; // (how close the baby comes: her arm round its neck)
  const spotB = [wx + 0.25, wz + 0.6], // where the baby stands, with a girl on each side
    spotL = [spotB[0] - 1.05, spotB[1] + 0.17],
    spotR = [spotB[0] + 1.05, spotB[1] + 0.17] /* (clear of the stones by the slide) */;
  let hugAt = -1,
    hugs = 2, // (how many girls there are to hug)
    shows = null, // (the baby's drawing, or null: its own)
    actWas = null,
    takes = false;
  const hugLasts = () => hugs * (TROT + TURN) + 1.4;
  const takeBaby = u => {
    if (takes) return;
    takes = true;
    actWas = u.act;
    u.act = tick => {
      if (shows && !u.walking) u.setFrame(babyPose(shows), 'side');
      else if (actWas) actWas(tick);
      glows(u, warm + 0.06);
    };
  };
  const letBaby = u => {
    if (!takes || !u) return;
    takes = false;
    shows = null;
    u.act = actWas;
    u.strolling = u.walking = false;
    u.floatY = undefined;
    u.g.scale.setScalar(1);
    glows(u, 0);
  };
  // (the light of the egg on the two girls)
  const lit2 = () => {
    for (const f of [girl, S.zus()]) if (f) glows(f, warm, '#ffe0b0');
  };
  // one paper heart that goes up slowly, swaying, out of the hug
  const heart = new THREE.Mesh(
    S.heartGeo || S.starGeo,
    paper('#f29ab4', { side: THREE.DoubleSide, extra: { emissive: '#f29ab4', emissiveIntensity: 0.45 } })
  );
  heart.userData.live = true;
  heart.visible = false;
  S.world(heart);
  let heartT = -1,
    heartAt = [0, 0, 0];
  const heartUp = (...p) => {
    heartAt = p;
    heartT = 0;
  };
  const heartStep = dt => {
    heartT += dt;
    const k = heartT / 2;
    heart.visible = k < 1;
    if (k >= 1) heartT = -1;
    heart.position.set(heartAt[0] + Math.sin(heartT * 2.6) * 0.06, heartAt[1] + heartT * 0.09, heartAt[2]);
    heart.rotation.z = Math.sin(heartT * 2.6 + 0.6) * 0.18;
    heart.scale.setScalar(Math.max(0.01, 1.3 * Math.min(1, k * 6) * (1 - ease(clamp01((k - 0.65) / 0.35)))));
  };
  const poses = (a, b) => {
    girl.poseName = a;
    const z = S.zus();
    if (z && z.out && z.owner === hugOwner && !climb) z.poseName = z.walking ? null : b;
  };
  // the drawings of the film, made ahead: one a frame while the fireflies come
  let todo = [];
  let downAt = -1,
    inNest = false,
    sunTo = 0,
    sunK = 0,
    sunIn = 0,
    hatching = -1,
    wob = 0,
    taps = 0,
    looked = 0,
    hatched = 0,
    song = null,
    idle = 0,
    nudgeT = 0,
    nod = 0;
  // where she stands by the nest (where she put the egg in), and where she is held while the sun goes down
  // (north-west of the nest: the last wall comes over the lip south-west of it, and her sister climbs up there. Oscar,
  // 2026-12-17)
  const SPOT = [wx - 0.95, wz - 0.3],
    onTop = () => Math.abs((girl.y || 0) - y) < 0.45;
  const egg = () => S.quest.stage === 'ei';
  // turned to the egg, her face to be seen, whichever way she walked last (her side alone was not enough: who came walking
  // up to the nest from the south kept showing her back)
  const toEgg = f => {
    f.view = 'side';
    f.face = f.x > wx ? -1 : 1;
    f.dirX = f.face;
    f.dirZ = 0;
  };
  // the camera: close and low by the nest while it hatches
  const watch = {
    cinema: true,
    look: [wx, wz],
    rate: 0.7,
    shot: {
      span: 6.4,
      tall: 4.6,
      rise: 0.22,
      riseTall: 0.32,
      ly: -0.3,
      fy: 1,
      fx: 1,
      fz: 1,
      lag: 1,
      dof: 1.2,
      range: 1.1,
      yaw: 0
    },
    // (in the film the finger may still tap the sun, and nothing else)
    lets: o => {
      for (let p = o; p; p = p.parent) if (p === sunG) return true;
      return false;
    },
    step(dt) {
      // she stays by the nest while the sun is put to bed: she cannot walk off (Oscar, 2026-12-17: "a cutscene style
      // should start s.t. we are no longer able to move but the player should manually press the sun a few times")
      if (hatching < 0) {
        girl.walking = false;
        toEgg(girl);
      }
    }
  };
  // the film from the egg in the nest until the sun is down: the nest below, the sun out over the sea above it
  const SUNSHOT = {
    span: 9.5,
    tall: 7,
    rise: 0.2,
    riseTall: 0.3,
    ly: 0.7,
    fy: 1,
    fx: 1,
    fz: 1,
    lag: 1,
    yaw: 0,
    dof: 0.6,
    range: 3.6
  };
  const sunFilm = () => {
    watch.look = [wx - 0.3, wz + 0.2];
    watch.shot = SUNSHOT;
    if (S.playing() !== watch) S.play(watch);
  };
  const CLOSE = watch.shot,
    // (the egg from close by, a girl on each side of it; and then the three of them)
    EGGSHOT = { ...CLOSE, span: 4.4, tall: 2.6, min: 4, rise: 0.16, riseTall: 0.26, ly: 0.06, range: 0.9 },
    HUGSHOT = { ...CLOSE, span: 5.6, tall: 3.1, min: 4, rise: 0.16, riseTall: 0.26, ly: 0.05, range: 1.2 },
    WIDE = { span: 9.5, tall: 7, rise: 0.22, riseTall: 0.3, ly: 0.9, fy: 1, lag: 1, yaw: 0 }; // (fy 1: up on the mountain the camera keeps her own height)

  // the egg hops in, and the sun comes. It is saved that it is in: closed halfway, the game goes on from here (`carryOn`)
  const eggIn = () => {
    inNest = true;
    S.gear.eggIn = true;
    S.save();
    S.eggInNest([wx, NEST_Y, wz]);
    sfx.hop();
    S.confetti(wx, NEST_Y + 0.3, wz + 0.1, ['#e8cf86', '#fbf5ea', '#f2c65c'], 10, S.starGeo, 1.6);
    S.coins.reward('nest', wx, NEST_Y + 1, wz);
    sunFilm();
    sisterIn = 1.4;
  };
  // the first step after a game is loaded. The egg was in the nest: it hops in again by itself. (A save without `eggIn` in which she stands
  // where she puts it in, too: there the sun never came, and she was held on that spot.) Otherwise the egg, put down beside
  // her, may have landed in the ring of twigs, where a tap meant for the nest only makes it hop: it stands clear of it
  const carryOn = () => {
    if (!egg() || inNest || !onTop() || Math.hypot(girl.x - wx, girl.z - wz) > 4) return;
    const there = Math.hypot(girl.x - SPOT[0], girl.z - SPOT[1]) < 1.15;
    if ((S.gear.eggIn || there) && !S.playing() && !o.notNow?.()) {
      [girl.x, girl.z] = SPOT;
      toEgg(girl);
      eggIn();
      return;
    }
    const c = S.eggCard();
    if (Math.hypot(c.x - wx, c.z - wz) < 0.8) [c.x, c.z] = [girl.x, girl.z + 0.5];
  };
  let loaded = true;
  const put = () => {
    if (S.playing() || !egg() || inNest) {
      wob = 1;
      sfx.rustle();
      return;
    }
    S.walkThen(
      SPOT[0],
      SPOT[1],
      () => {
        if (!egg() || inNest) return;
        toEgg(girl);
        if (o.notNow?.()) return o.cold();
        eggIn();
      },
      1.1
    );
  };
  S.tap(g, put, 'nest');
  S.tap(halo, put);
  // a tap on the sun: one step further to bed. She is by the nest for it: from anywhere else (gone down a wall, or off
  // across the top) she first comes back up to her spot by the nest (Oscar, 2026-12-17: his daughter put it to bed from a
  // tier below and the film then played where she could not see the egg). The third tap keeps her there, the camera on
  // the nest, until it hatches
  const tuck = () => {
    if (!inNest || hatching >= 0 || sunTo >= 1) return;
    taps++;
    idle = nudgeT = 0;
    nod = 0;
    sunTo = Math.min(1, sunTo + 1 / 3);
    sunG.userData.wob = 1;
    face(taps);
    giveLight(taps);
    toEgg(girl);
    {
      const zs = S.zus();
      if (zs && zs.out && zs.owner === hugOwner && !climb && !zs.walking) zs.hopV = 1.6;
    }
    if (taps === 1) sfx.yawn ? sfx.yawn() : sfx.peep();
    else sfx.swish(1);
    if (sunTo >= 1) {
      sfx.chime();
      setTimeout(() => S.night(), 2600);
      downAt = 0;
      watch.look = [wx, wz + 0.3];
      watch.shot = WIDE;
      if (S.playing() !== watch) S.play(watch);
    }
  };
  S.tap(
    sunG,
    () => {
      if (!inNest || hatching >= 0 || sunTo >= 1 || sunIn < 0.9 || (S.playing() && S.playing() !== watch)) {
        sunG.userData.wob = 1;
        sfx.peep();
        return;
      }
      if (onTop() && Math.hypot(girl.x - SPOT[0], girl.z - SPOT[1]) < 0.5) return tuck();
      sunG.userData.wob = 0.6;
      const go = () => S.walkThen(SPOT[0], SPOT[1], tuck, 0.5);
      if (!onTop() && o.toTop) o.toTop(go);
      else go();
    },
    'zon'
  );

  return {
    /** the slide has let her sister go in the water: a moment there, and home */
    sisterDown() {
      waits = null;
      setTimeout(() => sisterHome(S, hugOwner, 1), 2500);
    },
    /** (for tests) the sun is down and it hatches: `to` seconds into it at once */
    seek(to = 0) {
      if (!inNest) {
        inNest = true;
        [girl.x, girl.z] = SPOT;
        S.eggInNest([wx, NEST_Y, wz]);
      }
      sunTo = sunK = 1;
      S.night();
      skipTo = to;
    },
    state: () => ({
      inNest,
      sun: +sunK.toFixed(2),
      sunAt: (v => (sunG.getWorldPosition(v), [v.x, v.y, v.z]))(new THREE.Vector3()),
      nestAt: [wx, NEST_Y, wz],
      taps,
      // (how the two of them stand: [the view, which way])
      stand: [girl, S.zus()].map(f => f && [f.view, f.face]),
      hatching: hatching >= 0,
      t: +hatching.toFixed(1),
      looked,
      hatched,
      climb: climb && climb.mode,
      waits: !!waits,
      sisterOut: (z => !!(z && z.out && z.owner === hugOwner))(S.zus())
    }),
    step({ dt, time }) {
      if (loaded) {
        loaded = false;
        carryOn();
      }
      if (climb) climbStep(dt);
      if (shellOut) {
        hatchling.step(dt);
        if (hatching < 0) {
          eggLit = 0;
          if (!inNest && hatchling.light() < 0.01) shellAway();
        }
      }
      if (heartT >= 0) heartStep(dt);
      if (waits) waitStep(dt);
      if (sisterIn > 0 && (sisterIn -= dt) <= 0 && egg()) sisterUp();
      // (up on the top: to her place by the nest)
      if (inNest && egg() && !climb) {
        const zs = S.zus();
        if (zs && zs.out && zs.owner === hugOwner && !zs.leave && sisterRun(zs, wx + 1.1, wz + 0.4, dt, 2.6)) {
          toEgg(zs);
        }
      }
      const eve = S.eve(),
        waiting = egg() && !inNest && !o.notNow?.(),
        u = S.uni;
      // the nest glows and sparkles while the egg is still to be brought
      halo.material.opacity = waiting ? 0.22 + Math.sin(time * 2.4) * 0.1 : inNest && hatching < 0 ? 0.12 : 0;
      beamCol.visible = waiting && !!o.beacon;
      colMat.opacity = 0.16 + Math.sin(time * 1.6) * 0.06;
      if (waiting && Math.floor(time / 1.3) !== Math.floor((time - dt) / 1.3))
        S.confetti(
          wx + (Math.random() - 0.5) * 0.5,
          NEST_Y + 0.4,
          wz + 0.1,
          ['#fff3c4', '#f2c65c', '#fbf5ea'],
          3,
          S.starGeo,
          1.1
        );
      if (wob > 0) {
        wob = Math.max(0, wob - dt * 2.5);
        g.rotation.z = Math.sin(wob * 18) * 0.05 * wob;
      }
      // (another egg to be brought: last round's shell is gone)
      if (shellOut && egg() && !inNest) shellAway();
      // a new round (the story starts again after the flight home): the nest is empty, the sun can be put to bed again
      if (!egg() && S.quest.stage !== 'baby' && (inNest || sunTo > 0)) {
        inNest = false;
        delete S.gear.eggIn;
        sunTo = sunK = 0;
        taps = given = 0;
        hatching = -1;
        sisterIn = -1;
        waits = null;
        letBaby(u);
        warm = 0;
        lit2();
        shellAway();
        face(0);
        blanket.visible = false;
      }
      // day came back (the sky button) before it hatched: up comes the sun again, awake, to be put to bed once more
      if (downAt >= 0) {
        downAt += dt;
        if (downAt > 4 && eve < 0.3 && hatching < 0) {
          if (S.playing() === watch) sunFilm();
          sunTo = 0;
          taps = given = 0;
          downAt = -1;
          face(0);
          blanket.visible = false;
        }
      }
      // the sun: by day, with the egg in the nest, it hangs there bobbing; each tap sinks it a little; the third tucks it in and down it goes
      // (smooth: it glides at an even pace towards where the taps say, a little per tap, all the way down after the third)
      {
        const want = sunTo >= 1 ? 1 : sunTo * 0.4,
          sp = sunTo >= 1 ? 0.28 : 0.35;
        sunK += Math.sign(want - sunK) * Math.min(Math.abs(want - sunK), dt * sp);
      }
      const sunUp = inNest && hatching < 0 && (eve < 0.6 || sunK > 0.02);
      sunIn = sunUp ? Math.min(1, sunIn + dt / 2.6) : 0; // (when the egg goes into the nest it is lowered in from above on its thread, slowly)
      if (sunUp && Math.hypot(girl.x - wx, girl.z - wz) < 9) S.lens({ range: 3.6 }); // (it hangs far out over the sea: the sharp part reaches out to it while it is there)
      sunG.visible = sunUp;
      if (sunUp) {
        const [sx, sy, sz] = SUN,
          w = sunG.userData.wob || 0;
        sunG.userData.wob = Math.max(0, w - dt * 2);
        sunG.position.set(
          sx,
          lerp(sy + 5, sy, ease(sunIn)) - DROP * ease(Math.min(1, sunK)) + Math.sin(time * 1.6) * 0.05,
          sz
        );
        // the hint (Oscar, 2026-12-17: "its not clear that the sun needs to be clicked multiple times"): while it waits for
        // the next tap it glows softly, and every few seconds it nods off, a little sparkle rising, and blinks awake again:
        // not asleep yet. Before the first tap it only wiggles and sparkles, like the nest did
        const ready = sunIn >= 0.9 && sunTo < 1 && inNest && Math.hypot(girl.x - wx, girl.z - wz) < 9;
        idle = ready ? idle + dt : 0;
        if (ready && idle > 2.5 && (nudgeT += dt) > 3.4) {
          nudgeT = 0;
          nod = 1;
          sunG.userData.wob = Math.max(sunG.userData.wob || 0, 0.45);
          const v = sunG.getWorldPosition(new THREE.Vector3());
          S.confetti(v.x, v.y + 0.6, v.z + 0.3, ['#fff3c4', '#f2c65c', '#fbf5ea'], 4, S.starGeo, 1.1);
        }
        nod = Math.max(0, nod - dt / 1.6);
        const dip = Math.sin(Math.PI * nod);
        // (it droops while it nods; after a tap its eyes fall shut for the nod, and flutter open again at the end of it)
        body.position.y = -dip * 0.14;
        if (taps === 1 || taps === 2)
          face(nod > 0.25 && nod < 0.9 ? 2 : taps === 2 && nod > 0 && nod <= 0.25 ? 0 : taps);
        sunGlow.material.opacity = ready ? 0.2 + Math.sin(time * 2.2) * 0.08 + dip * 0.35 : 0;
        body.scale.setScalar(1 + w * 0.08 + dip * 0.04);
        body.rotation.z = Math.sin(w * 14) * 0.12 * w + Math.sin(time * 1.1) * 0.04 + dip * 0.1;
        if (blanket.visible) blanket.position.y = Math.min(-0.05, blanket.position.y + dt * 1.6);
        if (sunTo >= 1 && Math.floor(time * 1.5) !== Math.floor((time - dt) * 1.5))
          S.confetti(
            sunG.position.x + S.root.position.x * 0 + (wx - x),
            sunG.position.y + 0.9,
            sunG.position.z + (wz - z),
            ['#bfd6ee', '#fbf7ee'],
            1,
            S.starGeo,
            0.5
          );
      }
      stepLight(dt);
      // night (the sun put to bed, or the sky button), and she is near: the egg in the nest hatches
      if (
        inNest &&
        egg() &&
        hatching < 0 &&
        eve > 0.8 &&
        (!S.playing() || S.playing() === watch) &&
        onTop() &&
        Math.hypot(girl.x - wx, girl.z - wz) < 7
      ) {
        hatching = 0;
        hugAt = -1;
        watch.look = [wx, wz + 0.3];
        watch.shot = CLOSE;
        if (S.playing() !== watch) S.play(watch);
        toEgg(girl);
        song = sfx.song ? sfx.song('twinkle', 'musicbox') : null;
        for (const f of flies) {
          f.a = Math.random() * 6.28;
          f.m.visible = true;
        }
        shellOut = true;
        [eggCard.x, eggCard.z] = [wx, wz];
        eggCard.y = eggCard.floatY = NEST_Y;
        eggCard.g.scale.setScalar(1);
        eggCard.g.visible = true;
        hatchling.clear();
        hatchling.set('whole');
        S.eggHide(true);
        todo = [
          ...SHELLS.map((_, i) => () => eggCard.prime(i)),
          () => eggBack.prime(SHELLS.indexOf('back')),
          ...['lean2', 'rub2', 'shake', 'shake2'].map(n => () => u && u.prime(babyPose(n))),
          ...['wacht', 'hugA', 'hug1', 'hug2'].flatMap(n => [() => girl.prime(0, n), () => S.zus()?.prime(0, n)])
        ];
      }
      if (hatching >= 0) {
        const was = hatching;
        hatching = Math.max(hatching + dt, skipTo);
        skipTo = 0;
        const t = hatching;
        // fireflies out of the grass, drawing in to circle the nest
        flyMat.opacity =
          Math.min(1, t / 1.5) * (t < OUT ? 1 : Math.max(0, 1 - (t - OUT) / 1.5)) * (0.75 + Math.sin(time * 6) * 0.25);
        for (const f of flies) {
          f.a += dt * f.sp;
          const r = t < OUT ? lerp(f.r0, 0.95, ease(Math.min(1, t / 6))) : 0.95 + (t - OUT) * 2,
            hy = 0.2 + f.h + (t < OUT ? 0 : (t - OUT) * 1.4);
          f.m.position.set(
            wx + Math.cos(f.a) * r,
            NEST_Y + hy + Math.sin(time * 3 + f.a) * 0.08,
            wz + Math.sin(f.a) * 0.4 - 0.85 // (behind the girls, never over their faces)
          );
          f.m.visible = t < OUT + 1.6;
        }
        if (todo.length) todo.shift()();
        lit2();
        // the egg glows in slow beats, like a heart, and swells a little with them; it stirs once, twice
        if (t < OUT) {
          // (once it cracks it keeps an even, softer light, or the cracks are lost in it)
          const beat = Math.min(1, 0.2 + t / 9) * (0.65 + 0.35 * Math.max(0, Math.sin(t * 2.6))) * 0.7;
          eggLit = lerp(beat, 0.3, clamp01(t - KNOCK + 0.6));
          warm = 0.16 * clamp01(t / 5);
          eggCard.g.scale.setScalar(lerp(1, BIG, ease(clamp01((t - 0.6) / 3))));
          if (!girl.walking) toEgg(girl);
        } else eggLit = Math.max(0.12, 0.3 - (t - OUT) * 0.1);
        for (const at of [1.7, 2.9])
          if (was < at && t >= at) {
            eggCard.hopV = 0.8;
            sfx.rustle();
          }
        // the camera comes close for it
        if (was < 1.6 && t >= 1.6) {
          watch.look = [wx + 0.05, wz + 0.2];
          watch.shot = EGGSHOT;
        }
        // a knock, a crack that runs through the shell, a bit that falls, an eye ... (hatchegg.js SHOWS.nest)
        if (was < KNOCK && t >= KNOCK) hatchling.start('nest');
        const zh = S.zus(),
          sisHere = zh && zh.out && zh.owner === hugOwner && !climb;
        if (t > KNOCK + 1 && t < OUT) poses('wacht', 'wacht');
        for (const [at, who] of [
          [KNOCK + 4.9, zh],
          [KNOCK + 6.1, girl],
          [KNOCK + 13.9, girl],
          [KNOCK + 14.1, zh]
        ])
          if (was < at && t >= at && (who === girl || sisHere)) who.hopV = 1.5;
        // out she jumps, over the edge of the shell and onto the grass, still damp and small; she shakes herself and is fluffy
        if (was < OUT && t >= OUT) {
          hatchling.stop();
          hatchling.dim(0.4);
          eggLit = 0.3;
          inNest = false;
          delete S.gear.eggIn;
          hatched++;
          S.hatch(wx, wz + 0.12, true);
          sfx.hop();
          if (u) {
            takeBaby(u);
            u.busy = true;
            hatchling.leap(u, [spotB[0], S.heightAt(...spotB) ?? y, spotB[1]], SMALL, 1);
            glows(u, warm + 0.06);
          } else hatchling.set('empty');
        }
        // (the camera draws back a little before she leaps, so that she stays in the picture)
        if (was < OUT - 0.9 && t >= OUT - 0.9) {
          watch.look = [spotB[0], spotB[1]];
          watch.shot = HUGSHOT;
        }
        // and the empty shell folds away behind her
        if (t > OUT + LEAP_DOWN + 0.1) {
          const left = 1 - ease(clamp01((t - OUT - LEAP_DOWN - 0.1) / 0.7));
          eggCard.g.scale.setScalar(Math.max(0.01, BIG * left));
          eggCard.g.visible = left > 0.02;
        }
        if (u && !u.away && takes && t >= OUT && t < SHOOK + 1.6) {
          const fluff = clamp01((t - SHOOK) / 0.9);
          u.busy = true;
          u.with = eggCard;
          if (!hatchling.leaping()) {
            u.view = 'side';
            u.floatY = undefined;
            u.g.scale.setScalar(lerp(SMALL, 1, ease(fluff)) + Math.sin(fluff * Math.PI) * 0.05);
          }
          shows = t > SHOOK && t < SHOOK + 0.8 ? (Math.floor(t / 0.13) % 2 ? 'shake' : 'shake2') : null;
          if (was < OUT + LEAP_DOWN && t >= OUT + LEAP_DOWN) {
            sfx.click();
          }
          if (was < SHOOK && t >= SHOOK) sfx.rustle();
          if (was < SHOOK + 0.9 && t >= SHOOK + 0.9) {
            sfx.neigh();
            u.hopV = 1.8;
          }
          // (she looks at the one, and at the other)
          if (t > SHOOK + 1.0) u.face = -1;
        }
        // (night by the sky button, with nobody putting the sun to bed: she sets off now)
        if (was < 1.0 && t >= 1.0) sisterUp();
        // the girls hug their baby (Oscar, 2026-11-30: "before the constellation ... let the girls hug the cute baby unicorn"):
        // one girl each side of it, and only once both are there does it go to the first of them (in turns: see TURN above)
        if (u && !u.away && t > OUT + LEAP_DOWN && (hugAt < 0 || t < hugAt + hugLasts())) {
          u.busy = true;
          let inL = true,
            inR = true;
          const sis = zh && zh.out && zh.owner === hugOwner && !climb;
          {
            const dx = spotL[0] - girl.x,
              dz = spotL[1] - girl.z,
              d = Math.hypot(dx, dz);
            if (d > 0.05 && hugAt < 0) {
              const st = Math.min(d, 1.5 * dt),
                x0 = girl.x,
                z0 = girl.z;
              S.move(girl, (dx / d) * st, (dz / d) * st);
              girl.walking = Math.hypot(girl.x - x0, girl.z - z0) > st * 0.2;
              girl.dirX = dx / d;
              girl.dirZ = dz / d;
              inL = false;
            } else {
              girl.walking = false;
              girl.view = 'side';
            }
            girl.face = 1;
          }
          if (sis) {
            if (hugAt < 0) inR = sisterRun(zh, spotR[0], spotR[1], dt, 2);
            if (inR) {
              zh.walking = false;
              zh.face = -1;
              zh.view = 'side';
            }
          }
          if (hugAt < 0 && t > SHOOK + 1.7 && ((inL && inR) || t > SHOOK + 6)) {
            hugAt = t;
            hugs = sis ? 2 : 1;
            sfx.hello();
          }
          if (hugAt < 0) poses(inL ? 'wacht' : null, 'wacht');
          else {
            const k = t - hugAt,
              kw = was - hugAt,
              n = Math.floor(k / (TROT + TURN)),
              m = k - n * (TROT + TURN);
            u.with = girl;
            girl.with = u;
            if (sis) zh.with = u;
            if (n < hugs) {
              // whose turn it is: s, on her side of the baby
              const s = n ? 1 : -1,
                who = n ? zh : girl,
                goal = who.x - s * NEAR,
                dx = goal - u.x,
                off = m > TROT + TURN - 0.7; // (and it lets go again)
              if (Math.abs(dx) > 0.02 && !off) {
                const st = Math.min(Math.abs(dx), 1.25 * dt);
                u.x += Math.sign(dx) * st;
                u.walking = u.strolling = true;
                u.dirX = Math.sign(dx);
                u.dirZ = 0;
              } else u.walking = u.strolling = false;
              u.view = 'side';
              u.face = s;
              const at = m - TROT,
                held = at > 0.15 && !off,
                squeeze = Math.floor((at - 0.15) / 1.1) % 2 === 1;
              shows = held ? (squeeze ? 'rub2' : 'lean2') : null;
              const mine = held ? (squeeze ? 'hug2' : 'hug1') : m > 0.25 ? 'hugA' : 'wacht';
              poses(n ? 'wacht' : mine, n ? mine : 'wacht');
              for (const h of [1.1, 3.2])
                if (at >= h && at - (k - kw) < h) heartUp(u.x + s * 0.3, (u.y || 0) + 1.02, u.z + 0.02);
              if (at >= 0.2 && at - (k - kw) < 0.2) sfx.giggle();
              if (at >= 2.2 && at - (k - kw) < 2.2) sfx.neigh(1.15, 0.5);
            } else {
              // between them again, glad
              const dx = spotB[0] - u.x;
              shows = null;
              if (Math.abs(dx) > 0.03) {
                u.x += Math.sign(dx) * Math.min(Math.abs(dx), 1.2 * dt);
                u.walking = u.strolling = true;
                u.dirX = u.face = Math.sign(dx);
                u.dirZ = 0;
              } else {
                if (u.walking) u.hopV = 1.6;
                u.walking = u.strolling = false;
              }
              poses(null, null);
            }
          }
        }
        if (hugAt >= 0 ? t >= hugAt + hugLasts() : t >= SHOOK + 8) {
          // (no baby to hug: on after a while all the same)
          hatching = -1;
          looked++;
          girl.poseName = null;
          const zs = S.zus();
          if (zs && zs.owner === hugOwner) zs.poseName = null;
          letBaby(u);
          hatchling.dim(0);
          warm = 0;
          lit2();
          sunTo = sunK = 0;
          taps = 0;
          face(0);
          blanket.visible = false;
          if (song && song.stop) song.stop();
          const morning = () => {
            // (out of the hug: the stars film let them step apart from the baby first)
            girl.with = null;
            if (u) u.with = null;
            const zw = S.zus();
            if (zw) zw.with = null;
            if (u) u.busy = false;
            if (o.slideAt && zw && zw.out && zw.owner === hugOwner) {
              zw.poseName = null;
              waits = { t: 0 };
            }
            setTimeout(() => {
              S.morning();
              if (waits) return;
              const zs = S.zus();
              if (wallOf() && zs && zs.out && zs.owner === hugOwner) {
                // (down the wall she came up by, and home)
                zs.poseName = null;
                climb = { mode: 'go', h: 0, t: 0 };
              } else sisterHome(S, hugOwner, -1);
            }, 2500);
          };
          if (o.after) {
            S.stopPlay();
            o.after(morning);
          } else {
            S.stopPlay();
            morning();
          }
        }
      }
    }
  };
}
