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
//             the postman, his bag flies open and his letters blow away all over the village. Each has a stamp the colour
//             of the door it goes to; she finds them (in the park's hedge, on the fruit stall's roof, in the brook at the
//             footbridge, on the scarecrow's hat, in the grass by the old babies' pen) and brings each to its door. All
//             five home: his cap is hers (Oscar: "maybe get postman cap/hat as a reward for delivering all letters").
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
 *  along the houses (a stop at each door is a point marked { door: key }), spots: [[x, y, z, fall]] where each letter
 *  lands (fall: it lies up high and flutters down at a tap), doors: { key: index of LETTER_DOORS } who gets which letter,
 *  deliver(i) when letter i is taken in: the door's own answer, given back true when it took it } */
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
    // (one that lands on someone, the scarecrow's hat: it belongs against him)
    if (o.on && o.on[i]) L.with = o.on[i];
    return { L, i, mode: 'away', fly: null, at: o.spots[i], t: Math.random() * 6 };
  });
  let held = null,
    lastFound = 0,
    cheer = 0;
  const place = l => {
    const [x, y, z] = l.at;
    l.L.x = x;
    l.L.z = z;
    l.L.floatY = l.L.y = y;
    l.mode = l.at[3] ? 'high' : 'lie';
    l.L.g.visible = true;
  };
  // after a reload: the letters not yet home lie where they blew to
  {
    const g = gear();
    if (g.drop && !g.cap) for (const l of letters) if (!g.got.includes(l.i)) place(l);
  }
  const blow = () => {
    const g = gear();
    g.drop = true;
    S.save();
    S.sfx.whoosh && S.sfx.whoosh();
    S.sfx.gust && setTimeout(() => S.sfx.gust(), 200);
    letters.forEach((l, k) => {
      l.L.g.visible = true;
      l.fly = { from: [f.x, (f.y || 0) + 1.0, f.z], t: -k * 0.12 };
      l.mode = 'fly';
    });
  };
  const pickUp = l => {
    if (held === l) return;
    if (held) place(held); // (one at a time: the other goes back where it lay)
    held = l;
    l.mode = 'held';
    // (it comes up into her hand, not there at once)
    l.take = { from: [l.L.x, l.L.y, l.L.z], t: 0 };
    lastFound = 0;
    S.sfx.flutter ? S.sfx.flutter() : S.sfx.pop();
  };
  letters.forEach(l => {
    l.L.onTap = () => {
      if (l.mode === 'high') {
        // up high: a tap and it flutters down to the ground in front
        l.mode = 'fall';
        l.fly = { from: [l.L.x, l.L.y, l.L.z], to: [l.at[0], l.at[4] ?? 0, l.at[2] + 0.6], t: 0 };
        S.sfx.flutter ? S.sfx.flutter() : S.sfx.swish(2);
        return;
      }
      // (one that lies where she cannot stand, on the brook's water: she takes it from the dry spot given with it)
      const from = l.at[5] || [l.L.x, l.L.z];
      if (l.mode === 'lie') S.walkThen(from[0], from[1], () => pickUp(l), l.at[5] ? 0.3 : 0.55);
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
    S.walkThen(at[0], at[1], () => {
      if (held !== l) return;
      if (want !== l.i) {
        // not this door: a knock, nobody comes, the letter stays in her hand
        S.sfx.knock ? S.sfx.knock() : S.sfx.thud();
        return;
      }
      held = null;
      l.mode = 'home';
      l.L.g.visible = false;
      const g = gear();
      if (!g.got.includes(l.i)) g.got.push(l.i);
      o.deliver && o.deliver(key, l.i);
      S.sfx.chime();
      S.confetti(at[0], 1.2, at[1] - 0.4, ['#f4a6c4', '#f2c65c', LETTER_DOORS[l.i]], 12, S.heartGeo, 2);
      S.coins.reward('brief-' + l.i, at[0], 1, at[1]);
      cheer = 1.6;
      if (g.got.length >= LETTER_DOORS.length && !g.cap) setTimeout(capTime, 900);
      S.save();
    }, 0.4);
    return true;
  };
  // all five home: he walks up to her, cheers, and his cap is hers
  let capWalk = false;
  function capTime() {
    capWalk = true;
  }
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
      // the letters: blowing away, lying and fluttering now and then (more after a long while), falling, carried
      for (const l of letters) {
        const L = l.L;
        if (l.mode === 'fly' || l.mode === 'fall') {
          l.fly.t += dt;
          const u = Math.max(0, Math.min(1, l.fly.t / (l.mode === 'fly' ? 1.8 : 0.9))),
            to = l.mode === 'fly' ? [l.at[0], l.at[1], l.at[2]] : l.fly.to,
            [ax, ay, az] = l.fly.from;
          L.x = ax + (to[0] - ax) * u;
          L.z = az + (to[2] - az) * u;
          L.floatY = L.y = ay + (to[1] - ay) * u + Math.sin(u * Math.PI) * (l.mode === 'fly' ? 3.5 : 0.3);
          L.tilt = Math.sin(l.fly.t * 9) * 0.4 * (1 - u);
          if (u >= 1) {
            if (l.mode === 'fall') {
              l.at = [to[0], to[1], to[2]];
              l.mode = 'lie';
            } else l.mode = l.at[3] ? 'high' : 'lie';
            L.tilt = 0;
          }
        } else if (l.mode === 'lie' || l.mode === 'high') {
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
          L.tilt = l.wig > 0 ? Math.sin(l.wig * 30) * (long ? 0.35 : 0.18) : 0;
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
