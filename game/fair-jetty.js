// The end of the first ride (docs/islands/regenboog-fair-plan.md, step 20): the boat has floated to the jetty by itself, and there stands the
// fairy, beside herself. They hop out. Well? What did you say to that? Her wand goes once head over heels, as they did. Then she sees the star at the
// unicorn's neck, and does what only she can: it wakes up. Its light flies up, away over the sea to the castle, and draws mama in the stars above
// the tower, star by star; only the tip of her horn stays empty. Then the picture is back with them: the unicorn thinks of the castle, the sisters of
// their boat, that lies right there and rings its bell. From here on she may go where she likes.
import { THREE, card, paper, whiteEdge } from './kit.js';
import { ORIGIN } from './lands.js';
import { SPOTS } from './fair.js';
import { fairyPose } from './fair-fairy.js';
import { bubbleOver, bubbleOverTwo, THOUGHTS } from './bubble.js';
import { TOWER_STARS } from './loststar.js';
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
  loop: 3.6, // that ride: once head over heels, with her wand
  laugh: 5.7,
  sees: 7.6, // what is that, round the unicorn's neck?
  wand: 9.0,
  cast: 9.9,
  wakes: 10.7,
  rise: 12.6, // its light comes loose
  away: 13.9, // and flies off, and the picture with it
  draws: 17.3,
  drawn: 20.9,
  blink: 21.3,
  back: 24.3,
  home: 26.8,
  neigh: 27.3,
  castle: 28.3, // the castle! (the unicorn)
  turn: 33.0,
  boat: 33.8, // our boat! (the sisters)
  bell: 35.2,
  end: 38.4
};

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
  // the star at her neck as it wakes up, and its light that flies off: a star of paper with a glow behind it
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
    light = glowing(0.2),
    castle = bubbleOver(S, 'gedachte-steiger-kasteel', TOWER_STARS, 0, 1.6),
    boat = bubbleOverTwo(S, 'gedachte-steiger-boot', THOUGHTS.boot, 0, 1.3);
  let sky = null,
    t = -1, // (seconds since they came to the jetty; -1: no film)
    from = null,
    stays = false, // (she stands there: from the splash until the girl has gone off)
    hops = 0,
    dust = 0,
    ax = 0, // (where in the picture its light was as it set off, and how far away)
    ay = 0,
    off = 8;
  const V = new THREE.Vector3(),
    A = new THREE.Vector3(),
    B = new THREE.Vector3();
  const uni = () => (S.uni && !S.uni.away ? S.uni : null),
    three = () => [
      ['girl', girl],
      ['uni', uni()],
      ['zus', S.zus()]
    ].filter(([, f]) => f),
    fee = () => fair.parts.fairy.f,
    pose = name => fee().setFrame(fairyPose(name, true)),
    glitter = (x, y, z, n, v = 1.2) => S.confetti(x, y, z, GOLD, n, S.starGeo, v);
  /** the star at the unicorn's neck, and the tip of the wand as she holds it out */
  const neck = v => {
      const u = uni() || girl;
      return v.set(u.x + (u.face || 1) * 0.2, (u.y || 0) + (u.lift || 0) + (uni() ? 0.42 : 1), u.z + 0.14);
    },
    tip = v => v.set(fee().x + fee().face * 0.75, fee().y + (fee().lift || 0) + 0.62, fee().z + 0.1);

  const shot = { fy: 0, fx: 1, fz: 1, lag: 1, min: 3, span: 7.4, tall: 6.4, rise: 0.36, riseTall: 0.4, ly: 0.95, yaw: 0, dof: 0.3, range: 6, haze: 0 },
    NEAR = { ...shot },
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
      } else if (t < AT.laugh) {
        // (head over heels, as they were: the wand draws it in the air)
        const k = clamp((t - AT.loop - 0.35) / 1.3),
          a = -Math.PI / 2 - k * Math.PI * 2;
        pose(k <= 0 || k >= 1 ? 'arms' : Math.sin(a) > 0.2 ? 'up' : 'swish');
        f.lean = -0.1 * Math.sin(k * Math.PI);
        if (k > 0 && k < 1 && (dust -= dt) < 0) {
          dust = 0.035;
          glitter(f.x - 1.0 + Math.cos(a) * 0.55, 1.55 + Math.sin(a) * 0.55, f.z + 0.15, 2, 0.12);
        }
        if (hit(AT.loop + 0.35)) sfx.whoosh();
      } else if (t < AT.sees) {
        // (that you never expected! And they laugh, all of them)
        f.lean = 0;
        pose(t < AT.laugh + 0.8 ? 'hush' : Math.floor(t / 0.3) % 2 ? 'cheer' : 'arms');
        if (t > AT.laugh + 0.8) hopping(dt, 0.6);
        if (hit(AT.laugh)) (sfx.squeak(), (f.hopV = 1.6));
        if (hit(AT.laugh + 0.5)) {
          sfx.giggle();
          for (const [, q] of three()) q.hopV = 2.2;
          for (const q of [girl, z]) if (q) q.poseName = 'up';
          if (u) sfx.neigh(1.1, 0.5);
        }
        if (hit(AT.laugh + 1.3)) for (const q of [girl, z]) if (q) q.poseName = null;
      } else if (t < AT.wand) {
        // (oh? She bends down to it)
        pose('boots');
        f.lean += (-0.16 - f.lean) * Math.min(1, dt * 5);
      } else if (t < AT.cast) {
        f.lean += (0.08 - f.lean) * Math.min(1, dt * 7);
        pose('up');
      } else if (t < AT.wakes + 1) {
        f.lean += (-0.14 - f.lean) * Math.min(1, dt * 9);
        pose('swish');
      } else if (t < AT.home) {
        f.lean *= Math.exp(-dt * 5);
        pose(t < AT.away ? 'up' : 'arms');
      } else {
        f.lean = 0;
        if (t < AT.castle) hopping(dt, 0.7);
        pose(t < AT.castle && Math.floor(t / 0.35) % 2 ? 'cheer' : t > AT.bell + 0.8 && Math.floor(t / 0.35) % 2 ? 'cheer' : 'stand');
      }
      if (hit(AT.sees)) (sfx.squeak(), (f.hopV = 1.1));
      if (hit(AT.wand)) sfx.chime();
      if (hit(AT.cast)) sfx.swish(1);
      // --- glitter from the wand to the star, and the star wakes up
      if (t > AT.cast + 0.1 && t < AT.wakes + 0.5 && (dust -= dt) < 0) {
        dust = 0.05;
        const k = clamp((t - AT.cast - 0.1) / 0.7);
        V.lerpVectors(tip(A), neck(B), k);
        glitter(V.x, V.y + Math.sin(k * Math.PI) * 0.2, V.z + 0.1, 2, 0.3);
      }
      if (hit(AT.wakes)) {
        sfx.chime();
        [0, 4, 7, 12].forEach((m, i) => setTimeout(() => sfx.note(523 * 2 ** (m / 12)), i * 170));
        neck(V);
        glitter(V.x, V.y, V.z, 20, 2);
        if (u) u.hopV = 1.6;
      }
      // (they turn round to look after its light: then it is on her far side)
      star.g.visible = !!u && t > AT.wakes && (t < AT.rise || t >= AT.back);
      if (star.g.visible) {
        const w = part(t, AT.wakes, AT.wakes + 0.8);
        star.g.position.copy(root.worldToLocal(neck(V)));
        star.g.position.z += 0.06;
        star.g.quaternion.copy(S.camera.quaternion);
        star.m.rotation.z = Math.sin(t * 2.4) * 0.2 + (1 - w) * 6;
        star.g.scale.setScalar(w * (1 + 0.12 * Math.sin(t * 4)) * (t > AT.back ? 0.6 : 1));
      }
      // --- its light comes loose, and all four look up at it
      if (hit(AT.rise)) {
        sfx.whistle?.();
        for (const [, q] of three()) q.view = 'back';
      }
      fly(dt, t0);
      // --- back with them
      const away = t > AT.away && t < AT.back;
      toy.clearAir = away || (t > AT.back && t < AT.back + 1) ? 1 : undefined;
      // (it sets off softly, and comes to rest softly)
      const far = part(t, AT.away, AT.away + 2.4) * (1 - part(t, AT.back, AT.back + 2)),
        [hx, hz] = W(jx - 3.9, jz);
      toy.look = [mix(hx, CASTLE[0], far), mix(hz, CASTLE[1], far)];
      for (const n in FAR) shot[n] = mix(NEAR[n], FAR[n], far);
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
  /** the light on its way: up over their heads, off to the castle, and along mama's stars, that light up one after the other where it has been */
  const fly = (dt, t0) => {
    const on = t > AT.rise && t < AT.drawn + 0.5;
    light.g.visible = on;
    if (t > AT.away + 1.8 && t < AT.back + 0.8) {
      sky ||= mamaSky(S);
      const show = Math.min(1, (t - AT.away - 1.8) / 0.6) * (1 - part(t, AT.back - 0.1, AT.back + 0.7)),
        drawn = clamp((t - AT.draws) / (AT.drawn - AT.draws));
      sky.above(S.camera, tower(), 2.6);
      sky.trace(drawn);
      sky.set(0.95 * show, 0, t > AT.blink ? 0.5 + 0.5 * Math.sin((t - AT.blink) * 3.6) : 0);
      const n = Math.floor(drawn * sky.count);
      if (t > AT.draws && n > Math.floor(clamp((t0 - AT.draws) / (AT.drawn - AT.draws)) * sky.count) && n % 2 === 0)
        sfx.note(523 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24][Math.min(10, n >> 1)] / 12));
      if (t0 < AT.drawn && t >= AT.drawn) sfx.chime();
    } else sky?.set(0, 0, 0);
    if (!on) return;
    neck(A);
    if (t < AT.away) {
      const k = ease((t - AT.rise) / (AT.away - AT.rise)),
        a = k * Math.PI * 3;
      light.g.position.set(A.x + Math.sin(a) * 0.55 * k, A.y + k * 1.9, A.z + 0.1);
      light.g.scale.setScalar(mix(0.7, 1.3, k));
    } else {
      // (it flies ahead of the picture, that follows it: always in sight, high in the middle, further and further off, and so to mama's first
      // star. From there it goes along them)
      const c = S.camera,
        k = clamp((t - AT.away) / (AT.draws - AT.away));
      if (sky && t > AT.away + 1.8) B.set(...sky.spot(clamp((t - AT.draws) / (AT.drawn - AT.draws))));
      else B.set(CASTLE[0] + 20, 16, CASTLE[1] - 30);
      if (t0 < AT.away) {
        A.copy(light.g.getWorldPosition(V));
        off = A.distanceTo(c.position);
        A.project(c);
        [ax, ay] = [A.x, A.y];
      }
      if (k < 1) {
        const far = B.distanceTo(c.position),
          end = part(k, 0.72, 1);
        V.copy(B).project(c);
        const u = mix(mix(ax, 0, part(k, 0, 0.45)), V.x, end),
          v = mix(mix(ay, 0.45, part(k, 0, 0.45)), V.y, end);
        V.set(u, v, 0.5).unproject(c).sub(c.position).normalize();
        light.g.position.copy(c.position).addScaledVector(V, mix(off, far, k ** 4));
      } else light.g.position.copy(B);
      const d = light.g.position.distanceTo(S.camera.position);
      light.g.scale.setScalar(Math.max(1.2, d * 0.075) * (1 - part(t, AT.drawn, AT.drawn + 0.5)));
    }
    if ((dust -= dt) < 0) {
      dust = 0.05;
      const q = light.g.position;
      if (t < AT.away + 0.8) glitter(q.x, q.y, q.z, 2, 0.5);
    }
    root.worldToLocal(light.g.position);
    light.g.quaternion.copy(S.camera.quaternion);
    light.m.rotation.z = t * 2;
  };
  const over = () => {
    t = -1;
    star.g.visible = light.g.visible = false;
    sky?.set(0, 0, 0);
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
      dust = 0;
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
