// As small as the gnomes (docs/islands/bos.md, the bluebells). In their yard the potion's button blinks: a tap, a drop, and she
// shrinks; her sister comes running, looks down at her, and gets a drop too. Then a tap at a door sends them in there and
// out of another one, and the gnome who lives there runs along behind them, until all four do. The next door is too much:
// they all shoot out of it at once and land in a heap. A few steps out of the yard they grow back.
// As long as there is an egg it gets the last drop, and hops along as small as they are. The unicorn stays big and looks on from
// the edge. Set coordinates, unless it says world.
import { THREE } from './kit.js';
import { partCard } from './cardfield.js';
import { ink, S as curve } from './cut.js';
import { STORY } from './story.js';
import { come, home, mine, run } from './sister.js';

const SMALL = 0.42, // how big she is then: her head comes to the big gnome's hat
  SECS = 1.5, // a girl shrinks or grows in so long
  GAP = 0.42, // from one to the next in the line
  INSIDE = 1, // how long the way through the tree is
  PACE = 1.9, // how fast they run through
  LEADS = [2, 0, 3, 1], // the door in, and which it comes out of: round and round it passes all four
  PINK = ['#ee5f97', '#fbc3d6', '#ffffff'];
const clamp = k => Math.max(0, Math.min(1, k)),
  ease = k => ((k = clamp(k)), k * k * (3 - 2 * k)),
  lerp = (a, b, k) => a + (b - a) * k,
  arc = k => 4 * k * (1 - k),
  // (not all at once: three little jerks)
  jerks = k => (Math.min(2, Math.floor(clamp(k) * 3)) + ease((clamp(k) * 3 - Math.min(2, Math.floor(clamp(k) * 3))) * 1.5)) / 3;

const tear = {
  w: 40,
  h: 56,
  draw(g) {
    ink(
      g,
      '#ee5f97',
      curve([
        [20, 4],
        [33, 30],
        [30, 46],
        [20, 51],
        [10, 46],
        [7, 30]
      ])
    );
  }
};

/** `crew`: the gnomes (gnometower.js), `mid`: the middle of their glade, `from`: where her sister comes from */
export function gnomeSize(S, { crew, mid, from, ground }) {
  const { root, sfx, girl, uni } = S,
    [ox, oz] = S.at([0, 0]),
    near = (x, z) => [mid[0] + x, mid[1] + z],
    SPOT = near(0.25, -0.2), // where she stands for the drop
    HERS = near(-0.35, -0.15), // and her sister
    ITS = near(-0.95, -0.05), // and the egg
    WAITS = near(-1.75, 0.45), // the unicorn: it stands there and looks after them
    // round the open middle of the yard they run on, once out of a door
    RING = Array.from({ length: 16 }, (_, n) => near(0.1 + 0.95 * Math.cos((n * Math.PI) / 8), -0.6 + 0.42 * Math.sin((n * Math.PI) / 8))),
    // how far out of the yard a place is: 1 at its edge
    out = (x, z) => Math.hypot((x - mid[0] - 0.6) / 3.35, (z - mid[1] + 0.6) / 2.25),
    her = () => [girl.x - ox, girl.z - oz];

  const bottles = [0, 2].map(n => partCard({ ...STORY.drankje, draw: g => STORY.drankje.draw(g, n) }, 0.5, 2.4)),
    bottle = new THREE.Group(),
    drop = partCard(tear, 0.16);
  bottle.add(...bottles);
  for (const m of [bottle, drop]) {
    m.visible = false;
    m.userData.live = m.userData.walkIn = true;
    root.add(m);
  }

  const me = {}; // (whose her sister is meanwhile)
  let mode = 'big', // big, film, small, grow
    k = 1, // how big she is, and her sister
    k2 = 1,
    k3 = 1, // and the egg
    t = 0,
    near01 = 0, // how far the picture has come closer
    asked = false,
    icon = [170, 40],
    film = null,
    been = 0, // how often she has shrunk since the game was opened
    line = [], // who runs behind her: { gnome }, { sister } or { egg }, each with how far along the trail it is
    trail = [], // her way: { x, z, s, hid } (`hid`: the stretch that ends here lies inside the tree)
    along = 0, // where she is on it
    going = null, // running through: { a, b, next, heap }
    runs = 0,
    heaps = 0;
  const sister = () => (mine(S, me) ? S.zus() : null),
    egg = S.eggCard(),
    hasEgg = () => S.quest.stage === 'ei' && egg.g.visible;

  /* ---------------- the trail ---------------- */
  const push = (x, z, hid = false) => {
    const p = trail.at(-1),
      d = p ? Math.hypot(x - p.x, z - p.z) : 0;
    if (p && !hid && d < 0.03) return;
    trail.push({ x, z, s: p ? p.s + (hid ? INSIDE : d) : 0, hid });
  };
  function at(s) {
    let n = trail.findIndex(p => p.s >= s);
    if (n < 0) n = trail.length - 1;
    const b = trail[n],
      a = trail[Math.max(0, n - 1)],
      u = b.s > a.s ? clamp((s - a.s) / (b.s - a.s)) : 1;
    // (small in a doorway, as the gnomes are)
    let door = 1;
    for (const [i, p] of trail.entries())
      if (p.hid) {
        const d = s < p.s - INSIDE / 2 ? trail[i - 1].s - s : s - p.s;
        door = Math.min(door, 0.6 + 0.4 * clamp(d / 0.4));
      }
    return { x: lerp(a.x, b.x, u), z: lerp(a.z, b.z, u), dx: b.x - a.x, dz: b.z - a.z, hid: b.hid && u > 0 && u < 1, door };
  }
  /** a new trail, from the egg to her sister's feet and on to hers */
  function fresh() {
    trail = [];
    line = line.filter(q => !q.gnome);
    for (const f of [line.some(q => q.egg) && egg, sister()])
      if (f) {
        push(f.x - ox, f.z - oz);
        const q = line.find(p => (f === egg ? p.egg : p.sister));
        if (q) q.s = trail.at(-1).s;
      }
    push(...her());
    if (trail.length < 2) trail.push({ ...trail[0], s: trail[0].s + 0.001 });
    along = trail.at(-1).s;
  }
  const look = (f, dx, dz) => {
    if (Math.hypot(dx, dz) < 1e-4) return;
    if (Math.abs(dx) > Math.abs(dz) * 0.7) {
      f.view = 'side';
      f.face = Math.sign(dx);
    } else f.view = dz > 0 ? 'front' : 'back';
  };

  /* ---------------- through the doors ---------------- */
  const stoop = (i, d) => {
    const q = crew.door(i);
    return [q.x + q.out[0] * d, q.z + q.out[1] * d];
  };
  function enter(i) {
    if (mode !== 'small') return;
    sfx.knock();
    crew.rattle(i);
    if (going) return void (going.next = i);
    if (S.playing()) return;
    S.walkThen(...S.at(stoop(i, 0.7)), () => through(i), 0.6);
  }
  function through(a) {
    if (mode !== 'small' || S.playing()) return;
    const b = LEADS[a],
      heap = line.filter(q => q.gnome).length === crew.count;
    // whoever lives there comes after them
    const g = heap || line.some(q => q.i === a) ? null : crew.take(a);
    if (g) line.push({ gnome: g, i: a, s: null });
    push(...her());
    push(...stoop(a, 0.42));
    push(...stoop(a, 0.1));
    const s0 = trail.at(-1).s;
    push(...stoop(b, 0.1), true);
    const s1 = trail.at(-1).s;
    push(...stoop(b, 0.65));
    // round the yard, till the last one is out behind her
    const far = s1 + 0.75 + line.length * GAP;
    let n = RING.reduce((m, p, q) => (dist(p, trail.at(-1)) < dist(RING[m], trail.at(-1)) ? q : m), 0);
    while (trail.at(-1).s < far) push(...RING[n++ % RING.length]);
    going = { a, b, s0, s1, heap, end: trail.at(-1).s, next: null, t: 0, ph: 'run' };
    runs++;
    sfx.door(true);
    sfx.giggle();
    S.play(running);
  }
  const dist = (p, q) => Math.hypot(p[0] - q.x, p[1] - q.z);
  const running = {
    walks: true,
    touch: () => true,
    lets: o => !!o.userData.gnomeDoor,
    step(dt) {
      const r = going;
      r.t += dt;
      if (r.ph === 'run') {
        // (all in: the tree has them for a moment, then it is too much)
        const stop = r.heap ? r.s1 - 0.05 : r.end;
        along = Math.min(stop, along + PACE * dt);
        const p = at(along);
        [girl.x, girl.z] = [ox + p.x, oz + p.z];
        look(girl, p.dx, p.dz);
        girl.g.scale.setScalar(p.hid ? 0.01 : SMALL * p.door);
        if (r.heap) {
          if (along >= stop && line.every(q => at(q.s).hid || q.s >= r.s0)) phase('shake');
        } else if (along >= stop) finish();
        return;
      }
      running.walks = false;
      if (r.ph === 'shake') {
        if (Math.floor(r.t * 7) !== Math.floor((r.t - dt) * 7)) {
          crew.rattle(Math.floor(r.t * 7) % crew.count);
          sfx.knock();
        }
        if (r.t > 0.95) burst();
      } else heapStep(dt);
    }
  };
  const phase = ph => {
    going.ph = ph;
    going.t = 0;
  };
  function finish() {
    const next = going.next;
    going = null;
    running.walks = true;
    S.stopPlay();
    girl.g.scale.setScalar(SMALL);
    if (next !== null) enter(next);
  }

  /* ---------------- the heap ---------------- */
  // from below: how far beside the middle, how high, which way over; and where each gets up
  const PILE = [
    { x: -0.12, y: 0, lean: 1, up: [-0.75, -0.25] },
    { x: 0.16, y: 0.05, lean: -1, up: [0.95, -0.6] },
    { x: -0.2, y: 0.24, lean: -1, up: [-0.95, -0.7] },
    { x: 0.12, y: 0.27, lean: 1, up: [1.4, -0.35] },
    { x: 0.17, y: 0.44, up: [0.62, -0.05] },
    { x: -0.12, y: 0.47, up: [0.0, 0.05] },
    // (the egg, on their heads)
    { x: 0.03, y: 0.8, up: [1.15, 0.1] }
  ];
  function burst() {
    phase('heap');
    const g = line.filter(q => q.gnome).sort((p, q) => p.i - q.i),
      z = sister();
    going.who = [
      ...g.map((q, n) => ({ ...PILE[n], gnome: q.gnome })),
      ...(z ? [{ ...PILE[4], f: z }] : []),
      { ...PILE[5], f: girl },
      ...(line.some(q => q.egg) ? [{ ...PILE[6], f: egg }] : [])
    ];
    going.who.forEach((q, n) => {
      q.start = n * 0.13;
      q.down = false;
    });
    // (it sits on their heads: meant)
    egg.with = z || girl;
    going.open = true;
    heaps++;
    sfx.whoosh();
    sfx.boing();
  }
  function heapStep() {
    const { who, t, b } = going,
      d = stoop(b, 0.12),
      c = near(0.3, -0.35),
      last = who.at(-1).start + 0.6,
      rise = last + 1.5, // when they get up
      done = rise + 0.75;
    for (const [n, q] of who.entries()) {
      const u = clamp((t - q.start) / 0.6),
        v = ease((t - rise - (who.length - 1 - n) * 0.05) / 0.45),
        up = near(...q.up),
        lie = [c[0] + q.x, c[1] + n * 0.03],
        gy = ground(...c),
        wob = u >= 1 && v < 1 ? Math.sin(t * 13 + n) * 0.03 * (1 - v) : 0;
      let x = lerp(lerp(d[0], lie[0], u), up[0], v),
        z = lerp(lerp(d[1], lie[1], u), up[1], v),
        y = lerp(q.y * u + 1.05 * arc(u), 0, v) + 0.3 * arc(v);
      if (u >= 1 && !q.down) {
        q.down = true;
        sfx.thud(0.4);
        if (n === who.length - 1) {
          sfx.giggle();
          S.confetti(ox + c[0], gy + 0.5, oz + c[1], ['#e0a13c', '#c9764f', '#87b958', '#f6d98a'], 18, S.bitGeo, 2.2);
          if (uni.g.visible && !uni.away) {
            uni.hopV = 2.6;
            sfx.neigh();
          }
        }
      }
      const size = 0.5 + 0.5 * clamp(u * 4);
      if (q.gnome) {
        q.gnome.cheer = u < 1 || v > 0;
        q.gnome.tilt = q.lean * (u < 1 ? u * u * (Math.PI / 2) : (Math.PI / 2) * (1 - v)) + wob;
        crew.put(q.gnome, x, gy + y + 0.1 * Math.abs(Math.sin(q.gnome.tilt)), z, t < q.start ? 0.01 : size);
      } else {
        q.f.x = ox + x;
        q.f.z = oz + z;
        q.f.y = S.heightAt(q.f.x, q.f.z) ?? 0;
        q.f.lift = y;
        q.f.lean = wob;
        if (q.f !== egg) q.f.view = v > 0.5 ? 'front' : 'side';
        q.f.face = q.f === girl ? -1 : 1;
        q.f.walking = false;
        if (q.f !== egg) q.f.poseName = v > 0.3 || u < 0.15 ? null : 'sit';
        q.f.g.scale.setScalar(t < q.start ? 0.01 : SMALL * size);
      }
    }
    if (t < done) return;
    for (const q of who) {
      if (q.gnome) {
        q.gnome.cheer = false;
        q.gnome.tilt = 0;
        crew.send(q.gnome);
      } else {
        q.f.lift = q.f.lean = 0;
        if (q.f === egg) egg.with = null;
        q.f.poseName = null;
      }
    }
    line = line.filter(q => !q.gnome);
    fresh();
    finish();
  }

  /* ---------------- the drop ---------------- */
  const button = on => {
    if (on === asked) return;
    asked = on;
    icon = S.potion(on ? tapped : null, on) || icon;
  };
  function tapped() {
    if (mode !== 'big' || S.playing()) return;
    S.walkThen(...S.at(SPOT), start, 1.2);
  }
  function start() {
    if (mode !== 'big' || S.playing()) return;
    crew.clear();
    icon = S.potion(tapped, false) || icon;
    mode = 'film';
    const y = ground(...SPOT),
      cam = S.camera.position,
      v = new THREE.Vector3((icon[0] / innerWidth) * 2 - 1, 1 - (icon[1] / innerHeight) * 2, 0.5).unproject(S.camera).sub(cam).normalize(),
      far = 0.7 * Math.hypot(cam.x - girl.x, cam.y - y, cam.z - girl.z);
    film = {
      ph: 'bottle',
      t: 0,
      out: [cam.x - ox + v.x * far, cam.y + v.y * far, cam.z - oz + v.z * far],
      here: false
    };
    come(S, me, S.at(from));
    S.play(dropping);
    sfx.chime();
  }
  /** the bottle over the head of whoever it is for, and the drop: true once it has fallen */
  function pour(f, big, t0) {
    const x = f.x - ox,
      z = f.z - oz,
      top = ground(x, z) + f.H * big,
      fall = clamp((t0 - 0.25) / 0.32);
    aim(x, top + 0.4, z + 0.05, t0 > 0.1 && t0 < 0.7);
    drop.visible = t0 > 0.25 && fall < 1;
    drop.position.set(x, lerp(top + 0.3, top - 0.08, fall * fall), z + 0.06);
    drop.rotation.y = bottle.rotation.y;
    return fall >= 1;
  }
  function aim(x, y, z, tipped) {
    bottle.position.set(x, y, z);
    bottle.rotation.y = Math.atan2(S.camera.position.x - ox - x, S.camera.position.z - oz - z) * 0.85;
    bottle.rotation.z = tipped ? Math.PI * 0.85 : 0;
    bottles[0].visible = !tipped;
    bottles[1].visible = tipped;
  }
  const splash = f => {
    sfx.pop();
    sfx.squeak();
    S.confetti(f.x, (f.y || 0) + f.H * f.g.scale.x, f.z, PINK, 14, S.starGeo, 2);
  };
  const dropping = {
    touch: () => true,
    step(dt) {
      const f = film,
        z = S.zus(),
        next = ph => {
          f.ph = ph;
          f.t = 0;
        };
      f.t += dt;
      girl.view = 'front';
      // her sister, on her way meanwhile; there she looks at her
      if (!f.here && mine(S, me)) {
        const [x, y] = S.at(HERS);
        if (run(z, x, y, dt, 3.4)) {
          f.here = true;
          f.at = 0;
          z.walking = false;
        }
      } else if (f.here) {
        f.at += dt;
        z.view = 'side';
        z.face = 1;
      }
      if (hasEgg()) hopTo(...S.at(ITS), dt);
      const top = ground(...SPOT) + girl.H + 0.4;
      if (f.ph === 'bottle') {
        const u = ease(f.t / 0.9);
        bottle.visible = true;
        bottle.scale.setScalar(lerp(0.4, 1, u));
        aim(lerp(f.out[0], girl.x - ox, u), lerp(f.out[1], top, u) + 0.2 * arc(u), lerp(f.out[2], girl.z - oz + 0.05, u), false);
        if (f.t > 1.05) next('drop');
      } else if (f.ph === 'drop') {
        if (pour(girl, 1, f.t)) {
          splash(girl);
          next('shrink');
        }
      } else if (f.ph === 'shrink') {
        k = lerp(1, SMALL, jerks(f.t / SECS));
        squeaks(f, dt);
        // (the bottle waits over there, for her)
        const u = ease((f.t - 0.3) / 0.8),
          [hx, hz] = HERS;
        aim(lerp(girl.x - ox, hx, u), lerp(top, ground(hx, hz) + z.H + 0.4, u), lerp(girl.z - oz, hz, u) + 0.05, false);
        // (she has a good look at her first; and whoever cannot come is not waited for)
        if (f.t > SECS + 0.3 && f.here && f.at > 0.9) next('drop2');
        else if (f.t > SECS + 6) next('away');
      } else if (f.ph === 'drop2') {
        if (pour(z, 1, f.t)) {
          splash(z);
          next('shrink2');
        }
      } else if (f.ph === 'shrink2') {
        k2 = lerp(1, SMALL, jerks(f.t / SECS));
        squeaks(f, dt);
        // (and the egg? it hops: it wants some too)
        if (hasEgg()) {
          const u = ease((f.t - 0.3) / 0.8),
            [hx, hz] = HERS,
            [ex, ez] = ITS;
          aim(lerp(hx, ex, u), lerp(ground(hx, hz) + z.H + 0.4, ground(ex, ez) + egg.H + 0.4, u), lerp(hz, ez, u) + 0.05, false);
          if (!(egg.hop > 0)) egg.hopV = 1.9;
        }
        if (f.t > SECS + 0.1) {
          sfx.giggle();
          next(hasEgg() ? 'drop3' : 'away');
        }
      } else if (f.ph === 'drop3') {
        if (pour(egg, 1, f.t)) {
          splash(egg);
          next('shrink3');
        }
      } else if (f.ph === 'shrink3') {
        k3 = lerp(1, SMALL, jerks(f.t / SECS));
        squeaks(f, dt);
        if (f.t > SECS + 0.1) {
          egg.hopV = 2.4;
          sfx.giggle();
          next('away');
        }
      }
      if (f.ph === 'away' || f.ph === 'shrink3' || (f.ph === 'shrink2' && !hasEgg())) {
        bottle.position.y += dt * 0.9;
        const u = f.ph === 'away' ? 0 : 1 - ease(f.t / 0.6);
        bottle.scale.setScalar(Math.max(0.01, u));
        bottle.visible = u > 0.02;
      }
      girl.g.scale.setScalar(k);
      if (mine(S, me)) z.g.scale.setScalar(k2);
      egg.g.scale.setScalar(k3);
      if (f.ph !== 'away') return;
      film = null;
      drop.visible = bottle.visible = false;
      mode = 'small';
      been++;
      button(false);
      crew.small({ knock: enter, open });
      line = mine(S, me) && k2 < 1 ? [{ sister: true, s: 0 }] : [];
      if (k3 < 1) line.push({ egg: true, s: 0 });
      S.stopPlay();
      fresh();
    }
  };
  /** the egg hops to (x, z), the world's measure */
  function hopTo(x, z, dt) {
    const dx = x - egg.x,
      dz = z - egg.z,
      d = Math.hypot(dx, dz);
    if (d < 0.02) return;
    const s = Math.min(d, 2.4 * dt);
    egg.x += (dx / d) * s;
    egg.z += (dz / d) * s;
    egg.y = S.heightAt(egg.x, egg.z) ?? egg.y;
    if (!(egg.hop > 0)) egg.hopV = 1.8;
    if (Math.abs(dx) > 0.1) egg.face = Math.sign(dx);
  }
  /** a squeak at each of the three jerks */
  const squeaks = (f, dt) => {
    for (const n of [1, 2]) if (f.t >= (n * SECS) / 3 && f.t - dt < (n * SECS) / 3) sfx.squeak();
  };

  /** does door i stand open: somebody goes in or comes out */
  function open(i) {
    if (!going) return false;
    if (going.open && i === going.b) return going.t < 1.4;
    const [x, z] = stoop(i, 0.1),
      by = p => !p.hid && Math.hypot(p.x - x, p.z - z) < 0.55;
    return (i === going.a || i === going.b) && (by(at(along)) || line.some(q => q.s !== null && by(at(q.s))));
  }

  /* ---------------- big again ---------------- */
  function grow() {
    mode = 'grow';
    t = 0;
    crew.small(null);
    for (const q of line) if (q.gnome) crew.send(q.gnome);
    line = line.filter(q => !q.gnome);
    sfx.chime();
    S.confetti(girl.x, (girl.y || 0) + 0.5, girl.z, PINK, 10, S.starGeo, 1.8);
  }
  function over() {
    mode = 'big';
    k = k2 = k3 = 1;
    girl.g.scale.setScalar(1);
    egg.g.scale.setScalar(1);
    egg.lift = egg.lean = 0;
    egg.with = null;
    const z = S.zus();
    if (z) z.g.scale.setScalar(1);
    line = [];
    trail = [];
    leave();
  }
  /** the unicorn and the egg come along again */
  function leave() {
    uni.waits = false;
    if (!S.riding()) uni.busy = false;
    egg.waits = false;
  }
  /** somewhere else all of a sudden (a jump in the story book): as if nothing had been */
  function drop0() {
    film = going = null;
    drop.visible = bottle.visible = false;
    crew.small(null);
    for (const q of line) if (q.gnome) crew.send(q.gnome);
    const z = sister();
    over();
    near01 = 0;
    if (z) z.out = false;
  }

  function step({ dt }) {
    const here = S.where() === 'bos',
      [x, z] = here ? her() : [1e3, 1e3],
      off = here ? out(x, z) : 99;
    if (mode === 'big') {
      const z2 = S.gear.potion && here && !S.flying() && off < 0.85;
      // (a toy or a film has her, this one's walk not: the button waits)
      button(z2 && !S.playing());
    } else if (off > 2.6 || (S.playing() && S.playing() !== dropping && S.playing() !== running)) return drop0();
    // (while she shrinks it still is the ordinary picture: it comes along with her sister)
    near01 += ((mode === 'small' || /shrink2|drop3|shrink3|away/.test(film?.ph) ? 1 : 0) - near01) * Math.min(1, dt * 2);
    // Closer, and lower, keeping both outer doors in view; not so close that they look their own size again
    if (near01 > 0.01) {
      const q = near01;
      S.lens({
        ax: ox + mid[0] + 0.45 + 0.1 * q,
        az: oz + mid[1] - 0.5 - 0.14 * q,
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
    if (mode === 'big') return;

    // the unicorn stands at the edge and looks on
    egg.waits = true;
    if (!uni.away) {
      uni.busy = uni.waits = true;
      const [ux, uz] = S.at(WAITS),
        dx = ux - uni.x,
        dz = uz - uni.z,
        d = Math.hypot(dx, dz);
      if (d > 0.05) {
        const s = Math.min(d, 1.9 * dt);
        uni.x += (dx / d) * s;
        uni.z += (dz / d) * s;
        uni.y = S.heightAt(uni.x, uni.z) ?? uni.y;
        uni.walking = true;
        if (Math.abs(dx) > 0.1) uni.face = Math.sign(dx);
      } else {
        uni.walking = false;
        if (Math.abs(girl.x - uni.x) > 0.3) uni.face = Math.sign(girl.x - uni.x);
      }
    }
    if (mode === 'film') return;

    const w = sister();
    if (mode === 'grow') {
      t += dt;
      k = lerp(SMALL, 1, jerks(t / SECS));
      squeaks({ t }, dt);
      k2 = Math.max(k2, k);
      k3 = Math.max(k3, k);
      girl.g.scale.setScalar(k);
    } else S.slow(0.66);

    // the line behind her
    if (!going) {
      push(x, z);
      along = trail.at(-1).s;
    }
    if (!(going && going.ph === 'heap'))
      for (const [n, q] of line.entries()) {
        if (q.sister && !w) continue;
        const want = along - (n + 1) * GAP;
        if (q.s === null) {
          // (he comes out behind the last one)
          if (!going || want < going.s1) {
            crew.put(q.gnome, stoop(q.i, 0)[0], 0, stoop(q.i, 0)[1], 0.01);
            continue;
          }
          q.s = going.s1;
          sfx.hop();
        }
        const was = q.s;
        q.s = Math.max(was, Math.min(want, was + 2.7 * dt));
        // (all in there together before the heap)
        if (going?.heap && going.ph !== 'heap' && along >= going.s1 - 0.06) q.s = Math.min(going.s1 - 0.05, was + 2.4 * dt);
        const p = at(q.s),
          moves = q.s - was > dt * 0.25;
        if (q.sister) {
          w.x = ox + p.x;
          w.z = oz + p.z;
          w.y = S.heightAt(w.x, w.z) ?? w.y;
          w.walking = moves;
          if (moves) look(w, p.dx, p.dz);
          w.g.scale.setScalar(p.hid ? 0.01 : k2 * p.door);
        } else if (q.egg) {
          egg.x = ox + p.x;
          egg.z = oz + p.z;
          egg.y = S.heightAt(egg.x, egg.z) ?? egg.y;
          if (moves && !(egg.hop > 0)) egg.hopV = 1.9;
          if (moves && Math.abs(p.dx) > 0.02) egg.face = Math.sign(p.dx);
          egg.g.scale.setScalar(p.hid ? 0.01 : k3 * p.door);
        } else {
          q.step = (q.step || 0) + (moves ? dt * 11 : 0);
          q.gnome.cheer = !!going;
          q.gnome.tilt = moves ? (Math.floor(q.step / Math.PI) % 2 ? 0.1 : -0.1) : 0;
          crew.put(q.gnome, p.x, ground(p.x, p.z) + (moves ? 0.05 * Math.abs(Math.sin(q.step)) : 0), p.z, p.hid ? 0.01 : p.door);
        }
      }
    while (!going && trail.length > 3 && trail[1].s < along - (line.length + 2) * GAP - 1) trail.shift();

    if (mode === 'small' && !S.playing() && off > 1) grow();
    if (mode === 'grow' && t > SECS + 0.1) {
      over();
      if (w) home(S, me, -1);
    }
  }
  return {
    step,
    state: () => ({
      mode,
      k,
      k2,
      k3,
      asked,
      runs,
      heaps,
      going: going && { a: going.a, b: going.b, ph: going.ph, t: going.t },
      film: film && film.ph,
      line: line.map(q => (q.sister ? 'sister' : q.egg ? 'egg' : q.i)),
      doors: Array.from({ length: crew.count }, (_, i) => S.at(stoop(i, 0.25))),
      spot: S.at(SPOT),
      mid: S.at(mid)
    })
  };
}
