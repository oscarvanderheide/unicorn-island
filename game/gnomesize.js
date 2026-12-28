// As small as the gnomes (docs/islands/bos.md, the bluebells). In their yard the potion's button blinks. One tap, wherever she
// stands in it: the bottle comes down, tips over her and her unicorn (or the egg), and they shrink in one smooth go; her sister
// comes running and shrinks on her way. Then the gnomes put something out before their doors, and a tap there starts a game with
// all of them (gnomeplay.js). A few steps out of the yard everybody grows back as smoothly.
// Set coordinates, unless it says world.
import { THREE } from './kit.js';
import { partCard } from './cardfield.js';
import { STORY } from './story.js';
import { come, home, mine, run } from './sister.js';
import { gnomePlay } from './gnomeplay.js';

const SMALL = 0.42, // how big she is then: her head comes to the big gnome's hat
  SECS = 1.7, // she shrinks or grows in so long
  TIPS = 0.75, // when the bottle tips
  GAP = 0.42, // from one to the next in the line behind her
  PINK = ['#ee5f97', '#fbc3d6', '#ffffff'];
const clamp = k => Math.max(0, Math.min(1, k)),
  ease = k => ((k = clamp(k)), k * k * (3 - 2 * k)),
  lerp = (a, b, k) => a + (b - a) * k,
  arc = k => 4 * k * (1 - k);

/** `crew`: the gnomes (gnometower.js), `mid`: the middle of their glade, `from`: where her sister comes from */
export function gnomeSize(S, { crew, mid, from, ground }) {
  const { root, sfx, girl, uni } = S,
    egg = S.eggCard(),
    [ox, oz] = S.at([0, 0]),
    // how far out of the yard a place is: 1 at its edge
    out = (x, z) => Math.hypot((x - mid[0] - 0.3) / 3.35, (z - mid[1] + 0.4) / 2.1),
    her = () => [girl.x - ox, girl.z - oz];

  const bottles = [0, 2].map(n => partCard({ ...STORY.drankje, draw: g => STORY.drankje.draw(g, n) }, 0.5, 2.4)),
    bottle = new THREE.Group();
  bottle.add(...bottles);
  bottle.visible = false;
  bottle.userData.live = bottle.userData.walkIn = true;
  root.add(bottle);

  const me = {}; // (whose her sister is meanwhile)
  let mode = 'big', // big, film, small, grow
    t = 0,
    near01 = 0, // how far the picture has come closer
    asked = false,
    icon = [170, 40],
    film = null,
    // how big each is: she, her sister, and who came along
    k = 1,
    kz = 1,
    kp = 1,
    line = [], // who walks behind her: { f, s }, each with how far along her trail it is
    trail = [], // her way: { x, z, s }
    along = 0;
  const sister = () => (mine(S, me) ? S.zus() : null),
    /** who came along: the unicorn, or the egg while there is none yet */
    pal = () => (S.quest.stage === 'ei' && egg.g.visible ? egg : uni.g.visible && !uni.away ? uni : null);

  /* ---------------- the line behind her ---------------- */
  const push = (x, z) => {
    const p = trail.at(-1),
      d = p ? Math.hypot(x - p.x, z - p.z) : 0;
    if (!p || d > 0.03) trail.push({ x, z, s: p ? p.s + d : 0 });
  };
  function at(s) {
    let n = trail.findIndex(p => p.s >= s);
    if (n < 0) n = trail.length - 1;
    const b = trail[n],
      a = trail[Math.max(0, n - 1)],
      u = b.s > a.s ? clamp((s - a.s) / (b.s - a.s)) : 1;
    return { x: lerp(a.x, b.x, u), z: lerp(a.z, b.z, u), dx: b.x - a.x, dz: b.z - a.z };
  }
  /** a new trail, from who came along by her sister to her: each from where it stands */
  function fresh() {
    trail = [];
    line = [];
    const z = film || zusComes ? null : sister();
    for (const f of [pal(), z])
      if (f) {
        push(f.x - ox, f.z - oz);
        line.unshift({ f, s: trail.at(-1).s });
      }
    push(...her());
    along = trail.at(-1).s;
    // (they stay where they are until she walks, and close up on the way)
    // (whoever had stayed far behind comes at once)
    for (const [n, q] of line.entries()) q.gap = Math.min(along - q.s, (n + 1) * GAP + 0.6);
  }
  function follow(dt) {
    const before = along;
    push(...her());
    along = trail.at(-1).s;
    for (const [n, q] of line.entries()) {
      const f = q.f,
        was = q.s;
      q.gap = Math.max((n + 1) * GAP, q.gap - (along - before) * 0.5);
      q.s = Math.max(was, Math.min(along - q.gap, was + 2.7 * dt));
      const p = at(q.s),
        moves = q.s - was > dt * 0.25;
      f.x = ox + p.x;
      f.z = oz + p.z;
      f.y = S.heightAt(f.x, f.z) ?? f.y;
      if (f === egg) {
        if (moves && !(f.hop > 0)) f.hopV = 1.9;
        if (moves && Math.abs(p.dx) > 0.02) f.face = Math.sign(p.dx);
        continue;
      }
      f.walking = moves;
      if (!moves) continue;
      f.poseName = null;
      if (Math.abs(p.dx) > Math.abs(p.dz) * 0.7 || !f.kid) {
        f.view = 'side';
        if (Math.abs(p.dx) > 1e-3) f.face = Math.sign(p.dx);
      } else f.view = p.dz > 0 ? 'front' : 'back';
    }
    while (trail.length > 3 && trail[1].s < along - (line.length + 2) * GAP - 1) trail.shift();
  }

  const play = gnomePlay(S, {
    crew,
    mid,
    ground,
    sister: () => (zusComes ? null : sister()),
    pal,
    done: () => fresh()
  });

  me.stepSister = () => play.holdSister(S.zus());

  /* ---------------- one tap ---------------- */
  const button = on => {
    if (on === asked) return;
    asked = on;
    icon = S.potion(on ? tapped : null, on) || icon;
  };
  let zusComes = false; // her sister is on her way, and not in the line yet
  function tapped() {
    if (mode !== 'big' || S.playing()) return;
    crew.clear();
    icon = S.potion(tapped, false) || icon;
    mode = 'film';
    const cam = S.camera.position,
      v = new THREE.Vector3((icon[0] / innerWidth) * 2 - 1, 1 - (icon[1] / innerHeight) * 2, 0.5).unproject(S.camera).sub(cam).normalize(),
      far = 0.7 * Math.hypot(cam.x - girl.x, cam.y - ground(...her()), cam.z - girl.z);
    film = { t: 0, out: [cam.x - ox + v.x * far, cam.y + v.y * far, cam.z - oz + v.z * far], drops: 0 };
    zusComes = !!come(S, me, S.at(from));
    S.play(dropping);
    sfx.chime();
  }
  function aim(x, y, z, tipped) {
    bottle.position.set(x, y, z);
    bottle.rotation.y = Math.atan2(S.camera.position.x - ox - x, S.camera.position.z - oz - z) * 0.85;
    bottle.rotation.z = tipped * Math.PI * 0.8;
    bottles[0].visible = tipped < 0.5;
    bottles[1].visible = tipped >= 0.5;
  }
  const dropping = {
    touch: () => true,
    step(dt) {
      const f = film,
        p = pal(),
        [hx, hz] = her(),
        // over the two of them: from her to who came along
        px = p && Math.hypot(p.x - girl.x, p.z - girl.z) < 2.2 ? p.x - ox : hx,
        pz = px === hx ? hz : p.z - oz,
        top = ground(hx, hz) + girl.H + 0.42;
      f.t += dt;
      girl.view = 'front';
      const u = ease(f.t / TIPS),
        pour = clamp((f.t - TIPS) / 0.75),
        gone = ease((f.t - TIPS - 0.85) / 0.5),
        // (it sways over her, on to the other and back up)
        x = lerp(hx, px, ease(pour)),
        z = lerp(hz, pz, ease(pour)) + 0.06;
      bottle.visible = gone < 0.98;
      bottle.scale.setScalar(Math.max(0.01, lerp(0.4, 1, u) * (1 - gone)));
      aim(lerp(f.out[0], x, u), lerp(f.out[1], top, u) + 0.2 * arc(u) + 0.6 * gone, lerp(f.out[2], z, u), ease((f.t - TIPS + 0.15) / 0.2) * (1 - gone));
      // a shower out of it
      if (f.t > TIPS && pour < 1 && f.drops < pour * 7) {
        f.drops++;
        S.confetti(ox + x, top - 0.02, oz + z, PINK, 4, S.starGeo, 0.5);
        if (f.drops % 2) sfx.pop();
      }
      if (f.t >= TIPS + 0.12 && f.t - dt < TIPS + 0.12) sfx.fwoop(1.5);
      k = lerp(1, SMALL, ease((f.t - TIPS - 0.12) / SECS));
      kp = lerp(1, SMALL, ease((f.t - TIPS - (p === uni || p === egg ? 0.35 : 0.12)) / SECS));
      if (f.t < TIPS + SECS + 0.35) return;
      k = kp = SMALL;
      film = null;
      bottle.visible = false;
      mode = 'small';
      button(false);
      crew.small({ knock: play.knock, open: play.open });
      play.show(true);
      sfx.giggle();
      S.stopPlay();
      fresh();
    }
  };
  /** her sister comes to her, and gets smaller as she runs into the yard */
  function sisterComes(dt) {
    const z = S.zus();
    if (!mine(S, me)) return void (zusComes = false);
    const x0 = z.x - ox,
      z0 = z.z - oz;
    if (kz < 1 || (out(x0, z0) < 1.15 && (mode !== 'film' || film.t > TIPS))) {
      if (kz === 1) {
        S.confetti(z.x, (z.y || 0) + z.H, z.z, PINK, 8, S.starGeo, 1.2);
        sfx.squeak();
        zt = 0;
      }
      zt += dt;
      kz = Math.min(kz, lerp(1, SMALL, ease(zt / SECS)));
    }
    const side = x0 > her()[0] ? 1 : -1,
      there = run(z, girl.x + side * 0.42, girl.z + 0.06, dt, lerp(3.4, 1.7, clamp((1 - kz) / (1 - SMALL))));
    if ((there || Math.hypot(z.x - girl.x, z.z - girl.z) < 0.5) && kz <= SMALL + 0.001 && mode === 'small') {
      kz = SMALL;
      z.walking = false;
      zusComes = false;
      if (!play.on()) fresh();
      else play.join?.();
    }
  }
  let zt = 0;

  /* ---------------- big again ---------------- */
  function grow() {
    mode = 'grow';
    t = 0;
    play.stop();
    play.show(false);
    crew.small(null);
    sfx.chime();
    S.confetti(girl.x, (girl.y || 0) + 0.5, girl.z, PINK, 10, S.starGeo, 1.8);
  }
  function sizes() {
    girl.g.scale.setScalar(k);
    const z = S.zus();
    if (z && mine(S, me)) z.g.scale.setScalar(kz);
    uni.g.scale.setScalar(pal() === uni ? kp : 1);
    egg.g.scale.setScalar(pal() === egg ? kp : 1);
  }
  function over() {
    mode = 'big';
    k = kz = kp = 1;
    for (const f of [girl, uni, egg, S.zus()]) f?.g.scale.setScalar(1);
    egg.lift = egg.lean = 0;
    line = [];
    trail = [];
    zusComes = false;
    uni.waits = egg.waits = false;
    if (!S.riding()) uni.busy = false;
  }
  /** somewhere else all of a sudden (a jump in the story book): as if nothing had been */
  function drop0() {
    film = null;
    bottle.visible = false;
    const z = sister();
    play.stop();
    play.show(false);
    crew.small(null);
    over();
    near01 = 0;
    if (z) z.out = false;
  }

  function step({ dt }) {
    const here = S.where() === 'bos',
      [x, z] = here ? her() : [1e3, 1e3],
      off = here ? out(x, z) : 99,
      toy = S.playing();
    if (mode === 'big') button(!!S.gear.potion && here && !S.flying() && off < 0.9 && !toy);
    else if (off > 2.6 || (toy && toy !== dropping && !play.toys?.has(toy))) drop0();
    // The picture comes closer, and lower, as they shrink: so far that both outer doors stay in it, and not so close that
    // they look their own size again
    near01 += ((mode === 'small' || (film && film.t > TIPS + 0.5) ? 1 : 0) - near01) * Math.min(1, dt * 2);
    if (near01 > 0.01) {
      const q = near01;
      S.lens({
        ax: ox + mid[0] + 0.1 * q,
        az: oz + mid[1] - 0.38 - 0.14 * q,
        fx: lerp(0.32, 0.17, q),
        fz: lerp(0.32, 0.22, q),
        span: lerp(7.6, 6.6, q),
        tall: lerp(6, 4.6, q),
        rise: lerp(0.85, 0.74, q),
        riseTall: lerp(0.85, 0.78, q),
        yaw: -0.04 * q,
        min: lerp(8, 4, q)
      });
    }
    play.step(dt);
    if (mode === 'big') return;

    // (both are ours meanwhile: they walk behind her, or sit where the game wants them)
    const p = pal(),
      late = mode === 'film' && p && Math.hypot(p.x - girl.x, p.z - girl.z) > 1.6; // (still on its way to her: let it come)
    egg.waits = uni.waits = !late;
    if (!uni.away) uni.busy = !late;
    if (zusComes) sisterComes(dt);
    if (mode === 'grow') {
      t += dt;
      const u = ease(t / SECS);
      k = lerp(SMALL, 1, u);
      if (!zusComes) kz = Math.max(kz, k);
      kp = Math.max(kp, k);
    }
    if (mode !== 'film') {
      if (mode === 'small') S.slow(play.pace());
      if (!play.on()) follow(dt);
    }
    sizes();
    if (mode === 'small' && !toy && off > 1) grow();
    if (mode === 'grow' && t > SECS + 0.05) {
      const w = sister();
      over();
      if (w) home(S, me, -1);
    }
  }
  return {
    step,
    state: () => ({
      mode,
      k,
      kz,
      kp,
      asked,
      film: film && film.t,
      line: line.map(q => q.f.name),
      play: play.state(),
      doors: Array.from({ length: crew.count }, (_, i) => {
        const q = crew.door(i);
        return S.at([q.x + q.out[0] * 0.25, q.z + q.out[1] * 0.25]);
      }),
      mid: S.at(mid)
    })
  };
}
