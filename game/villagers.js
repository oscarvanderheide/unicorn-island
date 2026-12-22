// The people of the village going about their own day (2026-12-20, docs/islands/dorp-v2-plan.md; Oscar: "would be nice
// to have a real cozy but alive feel with other characters feeling like they are living there too", "add the new people").
//
//   windows   every house answers a tap on a window: its shutters swing shut and open again, and somebody may look out
//             (the window lady at hers, notes from the accordion man's). At night the shutters are shut and the panes lit;
//             in the morning they open one by one.
//   cat       the village cat on grandma's windowsill: a tap and it purrs.
//   lady      the window lady (people3.js): now and then she leans out of her window, shakes out her rug or waters her
//             window box; when she comes near, or taps the window, she waves.
//   postman   walks his round from the post office along the houses, stops at each door, and the door opens for the post.
//   letters   the thread (optional, nothing waits on it; Oscar: "yeah sounds great but its optional right?"): the first tap on
//             the postman, his bag flies open and his letters blow away, one after the other, each with a trail of its own
//             colour. They come down beside the ways round the square. An envelope has the colour and the picture of the
//             house it goes to, and so has that house's door; when she picks one up she thinks of the house.
//             All five home: his cap is hers (Oscar: "maybe get postman cap/hat as a reward for delivering all letters").
import { THREE, PAPER } from './kit.js';
import { cutout } from './figures.js';
import { bubbleOver } from './bubble.js';
import { PEOPLE3, PROPS3, LETTER_DOORS } from './people3.js';

/** the windows' life. houses: { key: townhouse }; peek: { key: { win, fig } } somebody who looks out of window `win` */
export function windows(S, houses, o = {}) {
  const list = Object.entries(houses);
  const peekers = {};
  for (const [key, p] of Object.entries(o.peek || {})) {
    const h = houses[key],
      w = h.wins[p.win],
      f = S.figure(key + '-raam', p.spec);
    // (she leans out over the sill: the card's bottom is the sill, just in front of the wall)
    f.x = w.at[0] + h.out[0] * 0.2;
    f.z = w.at[2] + h.out[1] * 0.2;
    f.floatY = f.y = w.at[1] - w.h / 2 - 0.05;
    f.g.visible = false;
    f.thing = false;
    peekers[key] = { f, h, w, up: 0, want: 0, stay: 0, frame: 0, sill: w.at[1] - w.h / 2 - 0.04 };
  }
  let night = null,
    morning = 0;
  const lookOut = (key, frame = 1, secs = 3) => {
    const p = peekers[key];
    if (!p) return false;
    p.want = 1;
    p.stay = secs;
    p.frame = frame;
    return true;
  };
  // a tap on a window: whoever lives there looks out, or the shutters swing
  for (const [key, h] of list)
    for (const w of h.wins) {
      const pane = h.panes[w.i];
      if (!pane) continue;
      S.tap(pane, () => {
        if (o.onHouse && o.onHouse(key)) return;
        const p = peekers[key];
        if (p && p.w.i === w.i) {
          lookOut(key, 1, 3);
          S.sfx.hello && S.sfx.hello();
        } else if (o.onWindow && o.onWindow(key, w)) {
          /* (the house's own answer) */
        } else if (!h.swing(w.i)) {
          S.sfx.knock && S.sfx.knock();
        }
      });
    }
  return {
    lookOut,
    peekers,
    step(e) {
      const { dt, eve } = e;
      // night: the shutters shut one by one; morning: they open one by one
      const dark = eve > 0.72;
      if (night === null) night = dark;
      if (dark !== night) {
        night = dark;
        morning = 0;
      }
      morning += dt;
      let n = 0;
      for (const [, h] of list)
        for (const w of h.wins) {
          if (!w.shutters) continue;
          n++;
          if (morning > n * 0.45) h.shut(w.i, night);
        }
      for (const p of Object.values(peekers)) {
        if (p.stay > 0 && (p.stay -= dt) <= 0) p.want = 0;
        if (night) p.want = 0;
        const show = p.want > 0;
        if (show && !p.f.g.visible) p.f.hopV = 1.4;
        p.f.g.visible = show;
        p.f.floatY = p.f.y = p.sill;
        p.f.setFrame(p.frame);
      }
    }
  };
}

/** the window lady's own day: every so often she leans out and shakes her rug or waters her box; she waves when she passes */
export function windowLady(S, win, key = 'raam') {
  let t = 8 + Math.random() * 6,
    waved = false;
  return {
    step({ dt, eve }) {
      const p = win.peekers[key];
      if (!p || eve > 0.72) return;
      const near = Math.hypot(S.girl.x - p.f.x, S.girl.z - (p.f.z + 1.2)) < 3.2;
      if (near && !waved) {
        waved = true;
        win.lookOut(key, 1, 3);
      }
      if (!near && Math.hypot(S.girl.x - p.f.x, S.girl.z - (p.f.z + 1.2)) > 5) waved = false;
      if ((t -= dt) <= 0) {
        t = 22 + Math.random() * 18;
        const fr = Math.random() < 0.5 ? 2 : 3;
        win.lookOut(key, fr, 4.5);
        if (fr === 2) S.sfx.flutter && S.sfx.flutter();
      }
    }
  };
}

/** the village cat on a windowsill at (x, y, z): a tap and it purrs, eyes shut, tail up */
export function sillCat(S, x, y, z) {
  const f = S.figure('dorpskat', PEOPLE3.dorpskat);
  f.x = x;
  f.z = z;
  f.floatY = f.y = y;
  f.face = -1;
  let purr = 0;
  f.onTap = () => {
    purr = 2.4;
    f.hopV = 1.2;
    S.sfx.hum ? S.sfx.hum() : S.sfx.chime();
    S.confetti(f.x, y + 0.5, f.z, ['#f4a6c4', '#f8dde4'], 6, S.heartGeo, 1.4);
  };
  return {
    f,
    step({ dt }) {
      purr -= dt;
      f.floatY = f.y = y;
      f.setFrame(purr > 0 ? 1 : 0);
    }
  };
}

/** the postman and his letters. o: { houses: { key: townhouse }, office: key of his house, round: [[x, z], ...] his walk
 *  along the houses (a stop at each door is a point marked { door: key }), spots: [[x, y, z]] where each letter comes
 *  down, doors: { key: index of LETTER_DOORS } who gets which letter, seals: { key: [door, x, y, z] } where the
 *  seal with its picture is stuck, deliver(key, i) when letter i is taken in: the door's own answer } */
export function postman(S, o) {
  const f = S.figure('postbode', PEOPLE3.postbode),
    home = o.round[0];
  f.x = home[0];
  f.z = home[1];
  const gear = () => (S.gear.post = S.gear.post || { drop: false, got: [], cap: false });
  let leg = 0,
    pause = 2,
    inside = false,
    wave = 0,
    walking = false,
    tick = 0;
  // the letters: one card each, hidden until they blow away
  const letters = LETTER_DOORS.map((_, i) => {
    const L = S.figure('brief' + i, PROPS3.brief);
    L.thing = true;
    L.g.visible = false;
    L.setFrame(i);
    return { L, i, mode: 'away', fly: null, at: o.spots[i], spot: i, t: Math.random() * 6 };
  });
  // the seals on the doors, each with its letter's picture
  const seals = {};
  for (const [key, [door, x, y, z]] of Object.entries(o.seals)) {
    const i = o.doors[key],
      D = PROPS3.zegel,
      map = new THREE.CanvasTexture(cutout(D.w, D.h, g => D.draw(g, i), PAPER, 2));
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(D.size, D.size),
      new THREE.MeshStandardMaterial({ map, alphaTest: 0.5, roughness: 0.9 })
    );
    m.position.set(x, y, z);
    m.userData.live = true;
    door.add(m);
    seals[i] = m;
  }
  // which house a letter goes to, in her thoughts; and which letter is still out, in his
  const where = bubbleOver(S, 'brief-adres', PROPS3.adres, 0, 1.7, 'pick'),
    which = bubbleOver(S, 'brief-zoek', PROPS3.brief, 0, 0.95, 'pick');
  const think = secs => held && where.show(secs, S.girl, null, 1, held.i);
  let held = null,
    lastFound = 0,
    carried = 0,
    asked = 0,
    cheer = 0;
  const place = l => {
    const [x, y, z] = l.at;
    l.L.x = x;
    l.L.z = z;
    l.L.floatY = l.L.y = y;
    l.mode = 'lie';
    l.L.g.visible = true;
  };
  /** letter l flies in a bow from where it is to `to`, in `secs`, `up` high, and then `then()` */
  const send = (l, to, secs, up, then, wait = 0) => {
    l.mode = 'fly';
    l.fly = { from: [l.L.x, l.L.y, l.L.z], to, secs, up, then, t: -wait, puff: 0 };
  };
  const blow = () => {
    const g = gear();
    g.drop = true;
    S.save();
    S.sfx.whoosh && S.sfx.whoosh();
    S.sfx.gust && setTimeout(() => S.sfx.gust(), 200);
    // (one after the other, slow enough to look after each)
    letters.forEach((l, k) => {
      l.L.x = f.x;
      l.L.z = f.z;
      l.L.floatY = l.L.y = (f.y || 0) + 1.0;
      send(
        l,
        l.at,
        2.4,
        2.2,
        () => {
          l.mode = 'lie';
          S.confetti(l.L.x, l.L.y + 0.2, l.L.z, [LETTER_DOORS[l.i]], 6, S.circleGeo, 1.2);
        },
        k * 0.8
      );
    });
  };
  const pickUp = l => {
    if (held === l || l.mode !== 'lie') return;
    if (held) {
      // (one at a time: the other goes down where this one lay)
      // (a step beside it, not under her feet; and back on the spot itself when this one lay beside it)
      const was = held,
        [sx, sy, sz] = o.spots[l.spot];
      was.spot = l.spot;
      was.at = l.at[0] === sx ? [sx + 0.75, sy, sz] : [sx, sy, sz];
      was.L.with = S.girl;
      l.L.with = was.L;
      send(was, was.at, 0.5, 0.4, () => (was.mode = 'lie'));
    }
    held = l;
    l.mode = 'held';
    // (it comes up into her hand, not there at once)
    l.take = { from: [l.L.x, l.L.y, l.L.z], t: 0 };
    lastFound = carried = 0;
    S.sfx.flutter ? S.sfx.flutter() : S.sfx.pop();
    think(4.5);
  };
  letters.forEach(l => {
    l.L.onTap = () => {
      if (l.mode === 'lie') S.walkThen(l.L.x, l.L.z, () => pickUp(l), 0.55);
      else if (l.mode === 'held') think(4);
    };
  });
  /** she taps house `key` (or its door, or a window): with the right letter she brings it; with another the door stays
   *  shut and knocks back, kindly. Gives back true when it took the tap */
  const tapHouse = key => {
    if (!held) return false;
    const want = o.doors[key];
    if (want === undefined) return false;
    const at = o.doorAt(key);
    const l = held;
    S.walkThen(
      at[0],
      at[1],
      () => {
        if (held !== l) return;
        if (want !== l.i) {
          // not this door: a knock, nobody comes, the letter stays in her hand
          // (and she thinks again of the house it is for)
          S.sfx.knock ? S.sfx.knock() : S.sfx.thud();
          think(4);
          return;
        }
        held = null;
        where.hide();
        const g = gear();
        if (!g.got.includes(l.i)) g.got.push(l.i);
        S.save();
        // to the seal on the door it goes, and then the house answers
        const b = seals[l.i].getWorldPosition(new THREE.Vector3());
        send(l, [b.x, b.y - 0.2, b.z + 0.06], 0.55, 0.45, () => {
          l.mode = 'home';
          l.L.g.visible = false;
          o.deliver && o.deliver(key, l.i);
          S.sfx.chime();
          S.confetti(b.x, b.y + 0.3, b.z + 0.2, ['#f4a6c4', '#f2c65c', LETTER_DOORS[l.i]], 12, S.heartGeo, 2);
          S.coins.reward('brief-' + l.i, at[0], 1, at[1]);
          cheer = 1.6;
        });
      },
      0.4
    );
    return true;
  };
  // all five home: he walks up to her, cheers, and his cap is hers
  let capWalk = false,
    capWait = 0.9;
  const giveCap = () => {
    const g = gear();
    g.cap = true;
    capWalk = false;
    cheer = 2.2;
    S.closet.buy('pet');
    S.sfx.cheer ? S.sfx.cheer() : S.sfx.chime();
    S.confetti(S.girl.x, S.girl.y + 1.4, S.girl.z, ['#3f6a9e', '#e6b748', '#fcf8f1', '#f4a6c4'], 22, S.starGeo, 2.6);
    S.save();
  };
  f.onTap = () => {
    const g = gear();
    if (!g.drop) {
      // the first time: he waves hello, his bag swings open, and away go his letters
      wave = 1.2;
      pause = Math.max(pause, 3);
      setTimeout(blow, 500);
      return;
    }
    wave = 1.2;
    S.sfx.hello && S.sfx.hello();
    // later: with a letter in her hand she thinks of its house again; else he thinks of one that is still out
    if (held) return void think(4.5);
    const out = letters.filter(l => l.mode === 'lie');
    if (!out.length) return;
    const l = out[asked++ % out.length];
    which.show(3.5, f, null, 1, l.i);
    l.t = 0;
  };
  const walkTo = (tx, tz, dt) => {
    const dx = tx - f.x,
      dz = tz - f.z,
      d = Math.hypot(dx, dz);
    if (d < 0.06) return true;
    const st = Math.min(d, 0.95 * dt);
    f.x += (dx / d) * st;
    f.z += (dz / d) * st;
    if (Math.abs(dx) > 0.02) f.face = Math.sign(dx);
    walking = true;
    return false;
  };
  f.act = tk => {
    tick = tk;
  };
  return {
    f,
    letters,
    tapHouse,
    /** (for tests) a tap on letter i */
    tapLetter: i => letters[i].L.onTap(),
    /** (for tests) a tap on him */
    tap: () => f.onTap(),
    state: () => ({
      ...gear(),
      held: held ? held.i : null,
      at: [f.x, f.z],
      inside,
      letters: letters.map(l => [l.mode, +l.L.x.toFixed(2), +l.L.z.toFixed(2)])
    }),
    blow,
    step({ dt, eve }) {
      const g = gear();
      walking = false;
      wave -= dt;
      cheer -= dt;
      lastFound += dt;
      // a game taken up again: the letters not yet home lie where they blew to (the save is read after the island is
      // built, so this is seen here and not at the start: they used to be gone for good)
      if (g.drop && !g.cap) for (const l of letters) if (l.mode === 'away' && !g.got.includes(l.i)) place(l);
      // the last one brought: a moment, and he sets off with his cap
      if (g.got.length >= LETTER_DOORS.length && !g.cap && !letters.some(l => l.mode === 'fly') && !capWalk)
        capWalk = (capWait -= dt) <= 0;
      // the evening: he goes in at his own door and stays in for the night
      const bagless = g.drop && !g.cap;
      if (capWalk) {
        // to her, then the cap
        // (a step nearer the camera than she is: her unicorn stands beside her, at her own depth)
        if (walkTo(S.girl.x + 0.9 * (f.x > S.girl.x ? 1 : -1), S.girl.z + 0.4, dt)) giveCap();
      } else if (bagless) {
        // his bag empty: he waits by his own door, scratching his head
        walkTo(home[0], home[1] + 0.3, dt);
      } else if (eve > 0.72) {
        if (walkTo(home[0], home[1], dt)) inside = true;
      } else {
        inside = false;
        if (pause > 0) pause -= dt;
        else {
          const p = o.round[leg];
          if (walkTo(p[0], p[1], dt)) {
            if (p[2]) {
              o.houses[p[2]].openDoor(1.4, 0.6);
              S.sfx.click && S.sfx.click();
              pause = 2.2;
            } else pause = leg === 0 ? 14 : 0.1;
            leg = (leg + 1) % o.round.length;
          }
        }
      }
      f.g.visible = !inside;
      // how he looks: walking, waving, cheering, or his bag empty
      const fr = walking
        ? 1 + (Math.floor(tick / 3) % 2)
        : cheer > 0 || wave > 0
          ? 4
          : bagless
            ? Math.floor(tick / 40) % 3 === 0
              ? 3
              : 0
            : 0;
      f.setFrame(fr);
      // carrying one for a long while: she thinks of its house once more
      if (held && (carried += dt) > 25) {
        carried = 0;
        think(3.5);
      }
      where.step(dt);
      which.step(dt);
      // the letters: blowing away, lying and fluttering now and then (more after a long while), carried
      for (const l of letters) {
        const L = l.L;
        if (l.mode === 'fly') {
          const w = l.fly;
          w.t += dt;
          L.g.visible = w.t >= 0;
          const u = Math.max(0, Math.min(1, w.t / w.secs)),
            [ax, ay, az] = w.from;
          L.x = ax + (w.to[0] - ax) * u;
          L.z = az + (w.to[2] - az) * u;
          L.floatY = L.y = ay + (w.to[1] - ay) * u + Math.sin(u * Math.PI) * w.up;
          L.tilt = Math.sin(w.t * 6) * 0.3 * (1 - u);
          // a trail of paper dots in its colour
          if (w.secs > 1 && w.t > 0 && (w.puff -= dt) <= 0) {
            w.puff = 0.12;
            S.confetti(L.x, L.y + 0.2, L.z, [LETTER_DOORS[l.i]], 1, S.circleGeo, 0.4);
          }
          if (u >= 1) {
            L.tilt = 0;
            w.then();
          }
        } else if (l.mode === 'lie') {
          // a little flutter every few seconds gives it away to who looks; more, and a rustle, once she has searched a while
          l.t -= dt;
          const long = lastFound > 50,
            near = Math.hypot(S.girl.x - L.x, S.girl.z - L.z) < 6;
          if (l.t <= 0) {
            l.t = long ? 2.5 : 5 + Math.random() * 3;
            l.wig = 0.6;
            if (long && near) S.sfx.rustle && S.sfx.rustle();
          }
          l.wig = Math.max(0, (l.wig || 0) - dt);
          L.tilt = 0.1 + (l.wig > 0 ? Math.sin(l.wig * 30) * (long ? 0.35 : 0.18) : 0);
          L.floatY = L.y = l.at[1] + (l.wig > 0 ? Math.abs(Math.sin(l.wig * 15)) * 0.06 : 0);
        } else if (l.mode === 'held') {
          const h = S.hand(),
            k = l.take;
          let u = 1;
          if (k) {
            k.t += dt;
            u = Math.min(1, k.t / 0.3);
            if (u >= 1) l.take = null;
          }
          const [ax, ay, az] = k ? k.from : [0, 0, 0];
          L.x = ax + (h.x - ax) * u;
          L.z = az + (h.z + 0.02 - az) * u;
          L.floatY = L.y = ay + (h.y - 0.1 - ay) * u;
          L.tilt = 0;
        }
      }
    }
  };
}
