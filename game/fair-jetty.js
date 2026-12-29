// The end of the first ride (docs/islands/regenboog-fair-plan.md, step 20): the boat has sailed to the jetty by itself, and there stands the
// fairy, beside herself. They hop out. And, did you get the star? The unicorn nods, and there it lights up, at her neck. It stays there, all through the
// film: nothing flies off. Now that it shines they look up, and there, over the castle's tower, mama's stars come out one after the other; only the tip of
// her horn stays empty. Then the picture is back with them: the unicorn wants to go there, and the sisters think of their boat, that lies right there and
// rings its bell. From here on she may go where she likes.
import { THREE, card, paper, whiteEdge } from './kit.js';
import { ORIGIN } from './lands.js';
import { SPOTS } from './fair.js';
import { fairyPose } from './fair-fairy.js';
import { bubbleOver, bubbleOverTwo, THOUGHTS } from './bubble.js';
import { STAR, TOWER_STARS } from './loststar.js';
import { babyPose } from './figures.js';
import { mamaSky } from './mamasky.js';
import { come } from './sister.js';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  ease = k => ((k = clamp(k)), k * k * (3 - 2 * k)),
  mix = (a, b, k) => a + (b - a) * k,
  part = (t, a, b) => ease((t - a) / (b - a)),
  GOLD = ['#ffe27a', '#fff6d0', '#f2ca62'];

// when what happens, in seconds
const AT = {
  hop: 0.5, // out of the boat, onto the planks
  out: 1.3,
  glad: 1.7, // she cannot keep still
  asks: 4.0, // the star, did you get it?
  nod: 8.3, // the unicorn: yes, yes, yes
  lights: 10.2, // and there it shines, at her neck
  wow: 11.0,
  cheer: 11.8,
  look: 13.2, // and up there?
  away: 14.2, // (the picture goes up, over the sea to the tower)
  draws: 17.0, // mama's stars come out, one after the other
  drawn: 20.6,
  blink: 21.0,
  back: 24.2,
  home: 26.6,
  neigh: 27.1,
  castle: 28.1, // there I want to go! (the unicorn)
  turn: 32.8,
  boat: 33.6, // our boat! (the sisters)
  bell: 35.0,
  end: 38.2
};
const NOD = 0.5, // (how long one nod takes; three of them)
  NODS = 3;

export function jetty(S, fair) {
  const { girl, sfx, root } = S,
    me = {},
    [jx, jz] = SPOTS.jetty,
    W = (x, z) => S.at([x, z]),
    // where they stand, from the boat to the shore: her sister, she, the unicorn; and the fairy, where the planks begin
    PLACE = { zus: [jx - 5.75, jz + 0.1], girl: [jx - 4.8, jz], uni: [jx - 3.75, jz + 0.12] },
    HERS = [jx - 1.75, jz + 0.05],
    // (the castle from the sea north of the fair, as the boat's own look ahead has it: fair-cliff.js)
    CASTLE = [103.5, 25],
    tower = () => S.shared.towerTop || [ORIGIN.kasteel[0] + 3, ORIGIN.kasteel[1] - 20, 12];
  const live = g => {
    g.userData.live = g.userData.walkIn = true;
    g.visible = false;
    root.add(g);
    return g;
  };
  const five = r =>
    Array.from({ length: 10 }, (_, i) => {
      const a = Math.PI / 2 + (i * Math.PI) / 5,
        q = i % 2 ? r * 0.5 : r;
      return [Math.cos(a) * q, Math.sin(a) * q];
    });
  // the star at her neck as it lights up: a star of paper with a glow behind it
  const glowing = size => {
    const g = live(new THREE.Group()),
      m = card(five(size), 0.03, paper('#ffd95e', { extra: { emissive: '#ffb830', emissiveIntensity: 0.9 } }), whiteEdge),
      halo = [];
    for (const [r, o] of [
      [2.6, 0.16],
      [1.8, 0.24]
    ]) {
      const h = new THREE.Mesh(
        new THREE.CircleGeometry(size * r, 28),
        new THREE.MeshBasicMaterial({ color: '#ffe9a8', transparent: true, opacity: o, depthWrite: false, fog: false })
      );
      h.position.z = -0.03 - r * 0.004;
      g.add(h);
      halo.push(h);
    }
    m.castShadow = m.receiveShadow = false;
    g.add(m);
    return { g, m, halo };
  };
  const star = glowing(0.15),
    asks = bubbleOver(S, 'gedachte-steiger-ster', STAR, 0, 1.15),
    castle = bubbleOver(S, 'gedachte-steiger-kasteel', TOWER_STARS, 0, 1.6),
    boat = bubbleOverTwo(S, 'gedachte-steiger-boot', THOUGHTS.boot, 0, 1.3);
  let sky = null,
    t = -1, // (seconds since they came to the jetty; -1: no film)
    from = null,
    stays = false, // (she stands there: from the splash until the girl has gone off)
    hops = 0,
    nodder = null; // (the unicorn's own way of standing, while the film makes her nod)
  const V = new THREE.Vector3();
  const uni = () => (S.uni && !S.uni.away ? S.uni : null),
    three = () => [
      ['girl', girl],
      ['uni', uni()],
      ['zus', S.zus()]
    ].filter(([, f]) => f),
    fee = () => fair.parts.fairy.f,
    pose = name => fee().setFrame(fairyPose(name, true)),
    glitter = (x, y, z, n, v = 1.2) => S.confetti(x, y, z, GOLD, n, S.starGeo, v);
  /** the star at the unicorn's neck (`down`: how deep her head is, as she nods) */
  const neck = (v, down = 0) => {
    const u = uni() || girl;
    return v.set(u.x + (u.face || 1) * (0.2 + down * 0.03), (u.y || 0) + (u.lift || 0) + (uni() ? 0.42 - down * 0.05 : 1), u.z + 0.14);
  };
  /** 0: her head up, 1: down */
  const nodding = () => {
    const k = (t - AT.nod) / NOD;
    return k > 0 && k < NODS ? Math.sin((k % 1) * Math.PI) : 0;
  };

  const shot = { fy: 0, fx: 1, fz: 1, lag: 1, min: 3, span: 7.4, tall: 6.4, rise: 0.36, riseTall: 0.4, ly: 0.95, yaw: 0, dof: 0.3, range: 6, haze: 0 },
    NEAR = { ...shot },
    // (nearer, for her nod and the star at her neck)
    CLOSE = { ...shot, span: 6, tall: 5.4, ly: 0.75, rise: 0.3, riseTall: 0.34 },
    FAR = { span: 20, tall: 17, rise: 0.05, riseTall: 0.12, ly: 8.6, yaw: -0.84, dof: 0.1, range: 14, haze: 0.5 };
  const toy = {
    cinema: true,
    name: 'steiger',
    rate: 1.5,
    look: [0, 0],
    shot,
    touch: () => true,
    step(dt) {
      // (whatever breaks in it, she is never held in it)
      try {
        act(dt);
      } catch (e) {
        console.error('the film at the jetty is ended early', e);
        S.stopPlay();
      }
    }
  };
  const act = dt => {
    {
      if (!fair.past('done') || S.where() !== 'regenboog') return S.stopPlay();
      const t0 = t,
        hit = x => t0 < x && t >= x;
      t += dt;
      S.night();
      // --- out of the boat, all at once
      const f = fee(),
        u = uni(),
        z = S.zus();
      if (hit(AT.hop)) sfx.hop();
      for (const [who, q] of three()) {
        const k = clamp((t - AT.hop) / (AT.out - AT.hop)),
          a = from[who] || [...W(...PLACE[who]), 0],
          [x, y] = W(...PLACE[who]),
          e = ease(k);
        q.walking = false;
        q.busy = true;
        if (k < 1 || t0 < AT.out) {
          q.x = mix(a[0], x, e);
          q.z = mix(a[1], y, e);
          q.floatY = q.y = mix(a[2], 0.03, k) + Math.sin(k * Math.PI) * 0.55;
          q.face = 1;
          q.view = 'side';
          if (q !== u) q.poseName = k ? null : 'boot';
          if (k >= 1) q.floatY = undefined;
        }
      }
      if (hit(AT.out)) (sfx.thud(0.3), S.shared.boat?.bump());
      // --- the fairy
      f.face = -1;
      if (t < AT.loop) {
        hopping(dt, 0.55);
        pose(Math.floor(t / 0.3) % 4 < 2 ? 'cheer' : 'arms');
        if (hit(AT.glad) || hit(AT.glad + 0.9)) sfx.giggle();
      } else if (t < AT.nod) {
        // (did you get it? She bends towards them, and can hardly wait for the answer)
        const deep = t > AT.asks + 0.2 ? -0.13 : 0;
        f.lean += (deep - f.lean) * Math.min(1, dt * 6);
        pose(t < AT.asks + 0.5 ? 'arms' : t > AT.asks + 3 && Math.floor(t / 0.35) % 2 ? 'arms' : 'stand');
      } else if (t < AT.wow) {
        f.lean += (-0.16 - f.lean) * Math.min(1, dt * 6);
        pose('boots');
      } else if (t < AT.cheer) {
        f.lean += (0.06 - f.lean) * Math.min(1, dt * 9);
        pose('hush');
      } else if (t < AT.look) {
        f.lean *= Math.exp(-dt * 6);
        hopping(dt, 0.55);
        pose(Math.floor(t / 0.3) % 2 ? 'cheer' : 'arms');
      } else if (t < AT.home) {
        f.lean *= Math.exp(-dt * 6);
        // (up there, look!)
        pose('up');
      } else {
        f.lean = 0;
        if (t < AT.castle) hopping(dt, 0.7);
        pose(t < AT.castle && Math.floor(t / 0.35) % 2 ? 'cheer' : t > AT.bell + 0.8 && Math.floor(t / 0.35) % 2 ? 'cheer' : 'stand');
      }
      if (hit(AT.asks)) {
        sfx.squeak();
        asks.show(3.6, f, null, -1);
      }
      // (all three look at the one who has it)
      if (hit(AT.nod - 0.5)) {
        if (z) z.face = 1;
        girl.face = 1;
      }
      if (hit(AT.wow)) (sfx.squeak(), (f.hopV = 1.6));
      if (hit(AT.cheer)) {
        sfx.giggle();
        for (const q of [girl, z]) if (q) [q.hopV, q.poseName] = [2.2, 'up'];
      }
      if (hit(AT.cheer + 0.9)) for (const q of [girl, z]) if (q) q.poseName = null;
      // --- the unicorn nods
      const down = nodding();
      if (u && hit(AT.nod)) {
        const was = u.act;
        nodder = () => {
          u.act = was;
          nodder = null;
        };
        u.act = (...b) => (t >= AT.nod && t < AT.nod + NOD * NODS ? u.setFrame(babyPose(nodding() > 0.45 ? 'nodDown' : 'nodUp'), 'side') : was?.(...b));
      }
      if (nodder && t > AT.nod + NOD * NODS) nodder();
      for (let i = 0; i < NODS; i++) if (hit(AT.nod + NOD * (i + 0.5))) i ? sfx.tick() : sfx.neigh(1.15, 0.5);
      // --- and there it lights up, where it hangs, and there it stays
      if (hit(AT.lights)) {
        sfx.chime();
        [0, 4, 7, 12].forEach((m, i) => setTimeout(() => sfx.note(523 * 2 ** (m / 12)), i * 170));
        neck(V);
        glitter(V.x, V.y, V.z, 20, 2);
        if (u) u.hopV = 1.6;
      }
      star.g.visible = !!u && t > AT.lights;
      if (star.g.visible) {
        const w = part(t, AT.lights, AT.lights + 0.8);
        star.g.position.copy(root.worldToLocal(neck(V, down)));
        star.g.position.z += 0.06;
        star.g.quaternion.copy(S.camera.quaternion);
        star.m.rotation.z = Math.sin(t * 2.4) * 0.2 + (1 - w) * 6;
        star.g.scale.setScalar(w * (1 + 0.12 * Math.sin(t * 4)) * mix(1, 0.7, part(t, AT.cheer, AT.look)) * (1 - part(t, AT.end - 0.8, AT.end)));
      }
      // --- they all look up (the unicorn stays as she is, so that the star at her neck is never out of sight)
      if (hit(AT.look)) {
        sfx.whistle?.();
        for (const [who, q] of three()) if (who !== 'uni') q.view = 'back';
      }
      stars(t0);
      // --- back with them
      const away = t > AT.away && t < AT.back;
      toy.clearAir = away || (t > AT.back && t < AT.back + 1) ? 1 : undefined;
      // (it sets off softly, and comes to rest softly)
      const far = part(t, AT.away, AT.away + 2.4) * (1 - part(t, AT.back, AT.back + 2)),
        [hx, hz] = W(jx - 3.9, jz);
      toy.look = [mix(hx, CASTLE[0], far), mix(hz, CASTLE[1], far)];
      // (a little nearer for her nod and the star; and back again before they look up)
      const by = part(t, AT.asks + 3, AT.nod + 0.3) * (1 - part(t, AT.cheer, AT.look + 0.4));
      toy.look[0] += (W(jx - 3.5, jz)[0] - hx) * by;
      for (const n in FAR) shot[n] = mix(mix(NEAR[n], CLOSE[n], by), FAR[n], far);
      // (no other island in the picture than the castle's: that is where they are to go. The others come back when nobody looks)
      toy.alone = t < AT.back + 1.5 ? 'kasteel' : false;
      if (hit(AT.back)) {
        for (const [, q] of three()) q.view = 'side';
        girl.face = 1;
        if (z) z.face = 1;
        if (u) u.face = -1;
      }
      if (u && (hit(AT.neigh) || hit(AT.neigh + 0.55))) {
        u.hopV = 2.4;
        sfx.neigh();
        neck(V);
        glitter(V.x, V.y, V.z, 10);
      }
      if (u && hit(AT.castle)) castle.show(4.2, headOf, u.H * 0.82, -1);
      // --- the sisters look at each other: and how do we get there? There it lies
      if (hit(AT.turn)) {
        girl.face = -1;
        if (z) z.face = 1;
      }
      if (hit(AT.boat)) z ? boat.show(3.4, z, girl) : 0;
      if (hit(AT.bell)) {
        S.shared.boat?.bump();
        sfx.bell?.();
        for (const [, q] of three()) q.face = -1;
      }
      if (hit(AT.bell + 1.2)) S.shared.boat?.bump();
      if (t > AT.end) S.stopPlay();
    }
  };
  const headOf = {
    get x() {
      return S.uni.x + (S.uni.face || 1) * S.uni.W * 0.3;
    },
    get z() {
      return S.uni.z;
    },
    get y() {
      return S.uni.y || 0;
    },
    get lift() {
      return S.uni.lift || 0;
    }
  };
  const hopping = (dt, every) => {
    if ((hops -= dt) > 0) return;
    hops = every;
    fee().hopV = 1.7;
  };
  /** mama's stars over the tower: they come out by themselves, one after the other */
  const stars = t0 => {
    if (t < AT.away + 1.8 || t > AT.back + 0.8) return sky?.set(0, 0, 0);
    sky ||= mamaSky(S);
    const come = x => clamp((x - AT.draws) / (AT.drawn - AT.draws)),
      show = Math.min(1, (t - AT.away - 1.8) / 0.6) * (1 - part(t, AT.back - 0.1, AT.back + 0.7)),
      n = Math.floor(come(t) * sky.count);
    sky.above(S.camera, tower(), 2.6);
    sky.trace(come(t));
    sky.set(0.95 * show, 0, t > AT.blink ? 0.5 + 0.5 * Math.sin((t - AT.blink) * 3.6) : 0);
    if (t > AT.draws && n > Math.floor(come(t0) * sky.count) && n % 2 === 0)
      sfx.note(523 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24][Math.min(10, n >> 1)] / 12));
    if (t0 < AT.drawn && t >= AT.drawn) sfx.chime();
  };
  const over = () => {
    t = -1;
    star.g.visible = false;
    nodder?.();
    sky?.set(0, 0, 0);
    asks.hide();
    castle.hide();
    boat.hide();
    fee().lean = 0;
    for (const [, q] of three()) {
      q.floatY = undefined;
      q.poseName = null;
      q.busy = false;
      q.view = 'side';
    }
  };
  fair.parts.jetty = {
    /** she comes to the jetty and waits there, while they are still in the air */
    wait() {
      stays = true;
      fair.parts.fairy.lend(true);
      const f = fee();
      [f.x, f.z] = W(...HERS);
      f.face = -1;
      f.lean = 0;
      f.lift = 0;
    },
    /** they are at the jetty, sitting in the boat: `seats`, where each of them is { girl: [x, z, y], .. } */
    begin(seats) {
      if (!stays) this.wait();
      from = seats;
      t = 0;
      const z = S.zus();
      if (z) come(S, me, seats.zus?.slice(0, 2) || W(...PLACE.zus));
      for (const [who, q] of three()) {
        q.busy = true;
        if (!seats[who]) continue;
        [q.x, q.z] = seats[who];
        q.floatY = q.y = seats[who][2];
        if (q !== S.uni) q.poseName = 'boot';
      }
      // (they have seen the way to the castle: the boat need not show it as they row off, fair-cliff.js)
      S.shared.sawStars = true;
      S.shared.boat?.hide(false);
      // (straight at the tower: she is to stand in the middle)
      FAR.yaw = Math.atan2(CASTLE[0] - tower()[0], CASTLE[1] - tower()[1]);
      toy.look = W(jx - 3.9, jz);
      toy.alone = 'kasteel';
      S.play(toy);
    }
  };
  return {
    step({ dt }) {
      asks.step(dt);
      castle.step(dt);
      boat.step(dt);
      if (t >= 0 && S.playing() !== toy) over();
      if (!stays) return;
      const f = fee();
      if (t < 0) {
        // before and after: she hops and waves. Once the girl is well away, and nobody looks, she is back on the square
        const d = Math.hypot(girl.x - f.x, girl.z - f.z);
        if (fair.parts.ride.on() || d < 5) hopping(dt, 0.9);
        pose(Math.floor(performance.now() / 300) % 4 < 2 ? 'cheer' : 'arms');
        f.face = Math.sign(girl.x - f.x) || -1;
        const at = S.onScreen(f.x, 0.6, f.z);
        if (!fair.past('done') ? !fair.parts.ride.on() : d > 9 && (!at || at[0] < -60 || at[0] > innerWidth + 60 || at[1] < -60 || at[1] > innerHeight + 60)) {
          stays = false;
          fair.parts.fairy.lend(false);
        }
      }
    },
    toys: {
      steiger: {
        state: () => ({ t: +t.toFixed(1), stays, look: toy.look }),
        // (for tests: the film by itself, as if they had just floated in; or from a later moment)
        play: () => fair.parts.jetty.begin({ zus: [...W(jx - 8.1, jz), -0.05], girl: [...W(jx - 7.5, jz), -0.05], uni: [...W(jx - 6.9, jz), -0.2] })
      }
    }
  };
}
