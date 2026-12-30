// What all chapters of the castle island's try-out share (set-proef.js the island, set-proefzaal.js inside, set-proeftoren.js
// the tower, set-proefvlucht.js the ride, set-proefthuis.js home). Each chapter is a world of its own: only one is built at a time.
//   P                    how far she is; kept under its own key ('eh-proef'), never in the girls' games
//   kit(S)               moving figures about, films as a list of beats, the row behind her, who flies in a bow, soap bubbles, a song
//   ?set=proef&deel=...  starts at a part (PARTS); the round button at the top right does the same, only in this try-out
import { THREE, rng } from './kit.js';
import { bubblePicture } from './walkfx.js';
import { come } from './sister.js';
import { FIGS } from './figures.js';
import { hush } from './proef-band.js';

/** the parts, in order: [name, the set it is in, what the list calls it] */
export const PARTS = [
  ['vlieg', 'proef', 'Flying in'],
  ['begin', 'proef', 'On the small green spot'],
  ['mist', 'proef', 'After the music'],
  ['deur', 'proef', 'Old: the door that sticks'],
  ['om', 'proef', 'The castle lies flat'],
  ['tuin', 'proef', 'The gardens, the king is back'],
  ['trek', 'proef', 'Everybody pulls'],
  ['staat', 'proef', 'The castle stands'],
  ['zaal', 'proefzaal', 'Inside'],
  ['toren', 'proeftoren', 'Tower: the folding stairs'],
  ['kantel', 'proeftoren', 'Tower: the tipping room'],
  ['schaduw', 'proeftoren', 'Tower: the shadow'],
  ['top', 'proeftoren', 'Mama'],
  ['vlucht', 'proefvlucht', 'The ride'],
  ['feest', 'proef', 'The dance'],
  ['thuis', 'proefthuis', 'Home']
];
const KEY = 'eh-proef',
  read = () => {
    try {
      return JSON.parse(localStorage.getItem(KEY) || 'null');
    } catch {
      return null;
    }
  },
  asked = new URLSearchParams(location.search).get('deel');
export const P = Object.assign({ at: 'vlieg', had: {} }, asked ? null : read());
if (asked && PARTS.some(p => p[0] === asked)) P.at = asked;
/** everybody the pull needs */
export const FRIENDS = ['koning', 'koningin', 'ridders', 'nar', 'spook'];
const order = PARTS.map(p => p[0]);
/** is she past that part (or at it) */
export const past = part => order.indexOf(P.at) >= order.indexOf(part);
if (past('tuin')) P.had.koning = true;
if (past('trek')) for (const f of FRIENDS) P.had[f] = true;
// (for tests: ?had=licht,klok)
for (const n of (new URLSearchParams(location.search).get('had') || '').split(',')) if (n) P.had[n] = true;
// (?vlag=1: with a flag painted already)
if (new URLSearchParams(location.search).get('vlag')) P.flag = Array.from({ length: 34 }, (_, i) => [6 + ((i * 17) % 44), 8 + ((i * 29) % 84), i % 6, i + 3]);
export const keep = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(P));
  } catch {
    // (a private window: it is only not remembered)
  }
};
export const reach = part => {
  P.at = part;
  keep();
};
export const setOf = part => PARTS.find(p => p[0] === part)[1];

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  soft = (a, b, v) => {
    const t = clamp((v - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  },
  mix = (a, b, k) => a + (b - a) * k;
/** a smooth line through points, n steps each */
export const curve = (pts, n = 8) => {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++)
    for (let k = 0; k < n; k++) {
      const p = [pts[i - 1] || pts[i], pts[i], pts[i + 1], pts[i + 2] || pts[i + 1]],
        t = k / n;
      out.push(
        pts[0].map((_, j) => 0.5 * (2 * p[1][j] + (p[2][j] - p[0][j]) * t + (2 * p[0][j] - 5 * p[1][j] + 4 * p[2][j] - p[3][j]) * t * t + (3 * p[1][j] - p[0][j] - 3 * p[2][j] + p[3][j]) * t * t * t))
      );
    }
  out.push(pts[pts.length - 1]);
  return out;
};

// (things put in the world itself and not in the island's group: gone with their chapter)
const loose = [];
let hidden = null,
  list = null;
/** to another part, in the dark */
export function chapter(S, part) {
  reach(part);
  hush(1);
  S.chapter(setOf(part), () => {
    for (const o of loose.splice(0)) o.parent?.remove(o);
    S.shared.castleMist = null;
    S.morning();
  });
}
/** the try-out's own small list of parts, at the top right: only for looking at one part again */
function menu(S) {
  if (!hidden) {
    hidden = document.createElement('style');
    document.head.append(hidden);
  }
  list?.remove();
  list = document.createElement('div');
  list.style.cssText = 'position:fixed;top:10px;right:10px;z-index:9;font:14px/1.2 "Avenir Next",sans-serif;text-align:right;user-select:none;-webkit-user-select:none';
  const b = document.createElement('button'),
    box = document.createElement('div');
  b.textContent = '\u2261';
  b.setAttribute('aria-label', 'parts');
  b.style.cssText = 'width:34px;height:34px;border:0;border-radius:17px;background:rgba(252,248,241,.62);color:#6b5a4c;font-size:20px';
  box.style.cssText = 'display:none;margin-top:6px;max-height:calc(100vh - 66px);overflow:auto;background:rgba(252,248,241,.95);border-radius:12px;padding:6px;-webkit-overflow-scrolling:touch';
  for (const [name, , words] of PARTS) {
    const q = document.createElement('div');
    q.textContent = words;
    q.style.cssText = 'padding:8px 12px;border-radius:8px;color:#4a3d34;cursor:pointer' + (name === P.at ? ';background:#f3dfe6' : '');
    q.addEventListener('click', e => {
      e.stopPropagation();
      P.had = {};
      P.at = name;
      if (past('tuin')) P.had.koning = true;
      if (past('trek')) for (const f of FRIENDS) P.had[f] = true;
      if (name === 'begin') P.keys = null;
      box.style.display = 'none';
      chapter(S, name);
    });
    box.append(q);
  }
  for (const n of ['pointerdown', 'pointerup', 'touchstart', 'touchend']) list.addEventListener(n, e => e.stopPropagation());
  b.addEventListener('click', e => {
    e.stopPropagation();
    box.style.display = box.style.display === 'none' ? 'block' : 'none';
  });
  list.append(b, box);
  document.body.append(list);
}

export function kit(S) {
  const { girl, uni, sfx, confetti } = S,
    R = rng(91),
    me = {},
    K = { me, R };
  menu(S);
  // (the island's recorded music plays unless a band does: proef-band.js)
  window.musicSoft = 1;
  /** which of the game's own buttons show: the ride and the wings only when she may */
  K.buttons = fly => {
    hidden.textContent = `${fly ? '' : '#ride,#fly,'}#who,#sky,#saves${past('om') ? '' : ',#coins'}{display:none!important}`;
    S.gear.wings = !!fly;
  };
  K.buttons(false);
  K.world = o => {
    loose.push(o);
    return S.world(o);
  };
  K.sis = () => S.zus();
  /** her sister is with her, at (x, z) */
  K.sister = (x = girl.x + 1.1, z = girl.z + 0.2) => {
    const q = S.zus();
    if (!q.out || q.owner !== me) {
      come(S, me, [x, z]);
      K.put(q, x, z);
    }
    return q;
  };

  /* ---------------- walking somebody somewhere ---------------- */
  let film = null;
  K.film = () => film;
  K.walks = (f, on) => {
    if (f === girl) {
      if (film) film.walks = on;
    } else if (f === uni) uni.strolling = on;
    else if (f.goes !== undefined) {
      f.goes = on;
      f.away = on && Math.abs(f.dirZ) > Math.abs(f.dirX) * 1.5 && f.dirZ < 0;
    } else f.walking = on;
  };
  /** one frame of `f` on its way to (x, z); true once there */
  K.go = (f, x, z, dt, v = 2.3) => {
    const dx = x - f.x,
      dz = z - f.z,
      d = Math.hypot(dx, dz),
      there = d < 0.05,
      st = Math.min(d, v * dt);
    if (!there) {
      f.x += (dx / d) * st;
      f.z += (dz / d) * st;
      f.dirX = dx / d;
      f.dirZ = dz / d;
      if (Math.abs(dx) > 0.02 && Math.abs(dx) > Math.abs(dz) * 0.25) f.face = Math.sign(dx);
    }
    K.walks(f, !there);
    return there;
  };
  K.stand = (f, view, face) => {
    K.walks(f, false);
    if (view) f.view = view;
    else if (f === uni) f.view = 'side';
    if (face) f.face = face;
    if (f.goes !== undefined) f.away = view === 'back';
  };
  K.put = (f, x, z) => {
    f.x = x;
    f.z = z;
    f.way = null;
  };
  /** a figure of the castle's: `o.frame()` the drawing it shows, `flop`: it waddles as it goes */
  K.folk = (name, spec, o = {}) => {
    const f = S.figure(name, spec);
    f.goes = false;
    f.show = o.show || 0;
    f.act = tick => {
      f.setFrame(o.frame ? o.frame(f, tick) : f.show, f.away && spec.back ? 'back' : 'side');
      const w = f.goes ? 1 : 0;
      f.bob = w * Math.abs(Math.sin(tick * (o.pace || 0.9))) * (o.bob ?? 0.07);
      f.tilt = w * Math.sin(tick * (o.pace || 0.9)) * (o.sway ?? 0.06);
    };
    return f;
  };
  /** over open ground behind somebody who walks herself */
  K.beside = (f, side, dt, v = 3.1, back = 0.25) => {
    const x = girl.x + side,
      z = girl.z + back,
      d = Math.hypot(f.x - x, f.z - z);
    if (d > (f.follows2 ? 0.12 : 0.9)) f.follows2 = !K.go(f, x, z, dt, d > 5 ? 6 : v);
    else {
      f.follows2 = false;
      K.walks(f, false);
      if (Math.abs(girl.x - f.x) > 0.3) f.face = Math.sign(girl.x - f.x);
    }
  };
  /** up on a unicorn's back in a bow: k 0 on the ground where she stood (from), 1 in the seat; `y`: the floor */
  K.mount = (f, u, k, from, y = 0) => {
    const st = S.seat(u),
      sx = u.x - u.face * st[3],
      sz = u.z + 0.06,
      e = k * k * (3 - 2 * k),
      o = from || [sx, sz];
    f.x = mix(o[0], sx, e);
    f.z = mix(o[1], sz, e);
    f.floatY = f.y = y;
    f.lift = ((u.lift || 0) + st[0]) * e + Math.sin(k * Math.PI) * 0.55;
    f.poseName = k > 0.55 ? 'ride' : k > 0 ? 'up' : null;
    f.view = 'side';
    f.face = k < 1 ? Math.sign(sx - o[0]) || u.face : u.face;
    K.walks(f, false);
    f.hopV = f.hop = 0;
  };
  K.hop = (v = 2.6, who = [girl, S.zus(), uni]) => who.forEach(f => f.g.visible && (f.hopV = v));

  /* ---------------- the row: everybody behind her on her own steps ---------------- */
  const trail = [];
  K.trail = trail;
  const mark = () => {
    const l = trail[trail.length - 1];
    if (!l || Math.hypot(l[0] - girl.x, l[1] - girl.z) > 0.08) trail.push([girl.x, girl.z]);
    if (trail.length > 110) trail.shift();
  };
  const behind = far => {
    let d = 0;
    for (let i = trail.length - 1; i > 0; i--) {
      const s = Math.hypot(trail[i][0] - trail[i - 1][0], trail[i][1] - trail[i - 1][1]);
      if (d + s >= far) {
        const k = (far - d) / (s || 1);
        return [mix(trail[i][0], trail[i - 1][0], k), mix(trail[i][1], trail[i - 1][1], k)];
      }
      d += s;
    }
    return null;
  };
  K.row = (who, dt) => {
    mark();
    for (const [f, far] of who) {
      const p = behind(far),
        d = p ? Math.hypot(p[0] - f.x, p[1] - f.z) : 0;
      if (p && d > (f.rowing ? 0.06 : 0.35)) f.rowing = !K.go(f, p[0], p[1], dt, d > 1.4 ? 3.8 : 2.45);
      else {
        f.rowing = false;
        K.walks(f, false);
        if (Math.abs(girl.x - f.x) > 0.3) f.face = Math.sign(girl.x - f.x);
      }
    }
  };
  /** after a film: everybody stays where he stands till she has gone far enough for him to fall in behind her */
  K.lineUp = who => {
    trail.length = 0;
    trail.push([girl.x, girl.z]);
    for (const f of who) f.rowing = false;
  };

  /* ---------------- films ---------------- */
  /** beats: [how many seconds, or null: until the step says so, step(dt, t, first, what she steers)] */
  K.play = (o, beats, then) => {
    let i = 0,
      t = 0,
      first = true;
    film = {
      cinema: true,
      rate: 1.4,
      walks: false,
      ...o,
      step(dt, q) {
        uni.busy = true;
        const [len, fn] = beats[i],
          over = fn?.(dt, t, first, q);
        first = false;
        t += dt;
        if (len === null ? over || t > (film.steer ? 1e9 : 14) : t >= len) {
          i++;
          t = 0;
          first = true;
          if (i >= beats.length) {
            film = null;
            S.stopPlay();
            K.buttonsBack?.();
            then?.();
          }
        }
      }
    };
    S.play(film);
  };
  K.look = (x, z, shot) => {
    if (!film) return;
    film.look = [x, z];
    if (shot) film.shot = { fx: 1, fz: 1, lag: 1, yaw: 0, dof: 0.5, range: 3, haze: 0.6, fy: 0, ...shot };
    // (the lens is sharp where she is: a look at somebody far from her would be a blur)
    if (Math.hypot(girl.x - x, (girl.z - z) * 1.6) > 7 && film.shot) film.shot.dof = Math.min(film.shot.dof, 0.06);
  };
  /** did `s` pass in this step (a sound at a moment of a beat) */
  K.at = (s, t, dt) => t <= s && t + dt > s;
  K.every = (s, t, dt, first) => first || Math.floor(t / s) > Math.floor((t - dt) / s);

  /* ---------------- somebody flies in a bow ---------------- */
  const bows = [];
  K.bow = (f, from, dest, up, secs, land, spin = 4.5) => {
    f.g.visible = true;
    bows.push({ f, from, dest, up, secs, t: 0, land, spin });
    K.put(f, from[0], from[2]);
  };
  const stepBows = dt => {
    for (let i = bows.length - 1; i >= 0; i--) {
      const b = bows[i],
        k = Math.min(1, (b.t += dt) / b.secs),
        [ax, ay, az] = b.from,
        [bx, by, bz] = b.dest;
      b.f.x = mix(ax, bx, k);
      b.f.z = mix(az, bz, k);
      b.f.floatY = mix(ay, by, k) + Math.sin(Math.PI * k) * b.up;
      b.f.lean = k < 1 ? Math.sin(b.t * b.spin) * 0.35 : 0;
      if (k >= 1) {
        bows.splice(i, 1);
        // (down on the ground: it stands there by itself from now on)
        if (!by) b.f.floatY = undefined;
        b.land?.();
      }
    }
  };

  /* ---------------- soap bubbles ---------------- */
  let soapMat = null;
  const soaps = [];
  K.soap = (x, y, z, vx, vz, r = 0.14 + R() * 0.12) => {
    soapMat ??= new THREE.SpriteMaterial({ map: bubblePicture(), transparent: true, alphaTest: 0.3 });
    let b = soaps.find(q => !q.on);
    if (!b) {
      if (soaps.length > 26) return;
      const s = new THREE.Sprite(soapMat),
        mid = new THREE.Vector3(),
        made = (b = { s });
      s.userData.live = true;
      s.renderOrder = 3;
      K.world(s);
      soaps.push(made);
      s.raycast = (rc, hits) => {
        if (!made.on) return;
        s.getWorldPosition(mid);
        const far = rc.ray.origin.distanceTo(mid),
          point = (2 * far) / (rc.camera.projectionMatrix.elements[5] * innerHeight);
        if (rc.ray.distanceToPoint(mid) <= Math.max(made.r, 24 * point)) hits.push({ distance: far, point: mid.clone(), object: s });
      };
      S.tapAdrift(s, () => burst(made));
    }
    Object.assign(b, { on: true, x, y, z, vx, vz, r, age: 0, life: 6 + R() * 3, ph: R() * 6.3 });
  };
  const burst = b => {
    b.on = b.s.visible = false;
    sfx.bubblePop ? sfx.bubblePop() : sfx.pop();
    confetti(b.x, b.y, b.z, ['#fffdf8', '#dff1f6', '#f6dbe8'], 5, undefined, 0.6);
  };
  const stepSoap = dt => {
    for (const b of soaps) {
      if (!b.on) continue;
      b.age += dt;
      b.x += (b.vx + Math.sin(b.age * 1.3 + b.ph) * 0.16) * dt;
      b.z += b.vz * dt;
      b.y += (0.1 + Math.sin(b.age * 1.9 + b.ph) * 0.14) * dt;
      const k = Math.min(1, b.age * 2.4) * (b.age > b.life - 0.4 ? Math.max(0, (b.life - b.age) / 0.4) : 1);
      b.s.visible = true;
      b.s.position.set(b.x, b.y, b.z);
      b.s.scale.setScalar(Math.max(0.01, b.r * 2 * k));
      // (she walks through one: it pops)
      if (Math.hypot(b.x - girl.x, b.z - girl.z) < 0.34 && b.y < 1.3 && !S.flying()) burst(b);
      else if (b.age >= b.life) b.on = b.s.visible = false;
    }
  };
  K.soaps = () => soaps.filter(b => b.on).length;

  /* ---------------- her mother sings in the bath ---------------- */
  const SONG = ['E4 G4 A4:2 G4 E4 D4:2', 'E4 G4 A4 C5 B4:2 A4:2', 'G4 A4 G4 E4 D4 E4 C4:3', 'C5:2 A4 G4 E4 G4 A4:3'];
  let singT = 1.5,
    verse = 0;
  /** a verse at a time, the softer the further she is from (x, z) */
  K.sing = (x, z, dt, reach = 24) => {
    if ((singT -= dt) > 0) return;
    const d = Math.hypot(girl.x - x, girl.z - z),
      s = sfx.tune(SONG[verse++ % SONG.length], 'flute', 0.34, clamp(1.25 - d / reach, 0.1, 1));
    singT = (s?.dur || 3) + 2.2;
  };
  K.singNow = (t = 0) => (singT = t);

  let ticks = 0;
  K.time = () => ticks;
  K.step = dt => {
    ticks += dt;
    // (she flew here: her wings are on her drawing in every part, also where she may not fly)
    if (uni.spec === FIGS.baby) uni.become(FIGS.babyWings);
    stepBows(dt);
    stepSoap(dt);
  };
  return K;
}
