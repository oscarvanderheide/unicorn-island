// The candy town's own animals (Oscar, 2026-12-18: "im also missing some animals and things to make the world feel alive";
// of Claude's ideas he picked all three). Drawings in animals2.js (sheet: animals2.html). Each lives where it has a reason to:
//   sugar birds   sit on the square's gingerbread roofs; when she walks by under them, or a tap, they flutter up and land
//                 somewhere else on the roofs, peeping now and then while they sit
//   lollipop snail crawls slowly between the mushrooms in the west bend; a tap, or her walking right up to it, and it hides
//                 in its lollipop, peeks out after a while and crawls on
//   marshmallow lambs graze on the cake garden's lawn (candy.js wanderer): a tap and they bounce, bleat and trot after her a bit
import { ANIMALS2 } from './animals2.js';
import { wanderer } from './candy.js';
import { lambJokes } from './candy-jokes.js';

const ease = k => k * k * (3 - 2 * k);

/** sugar birds: `perches` [x, z, y] in the set's measure, more perches than birds */
export function sugarBirds(S, perches, n = 3, name = 'suikervogel') {
  const { girl, sfx } = S,
    P = perches.map(([x, z, y]) => [...S.at([x, z]), y]);
  const birds = [];
  for (let i = 0; i < n; i++) {
    const f = S.figure(name + (i + 1), ANIMALS2.suikervogel),
      at = Math.round((i * (P.length - 1)) / Math.max(1, n - 1));
    const b = { f, at, from: null, to: null, t: -1, calm: 1 + i, peep: 2 + i * 1.7, flights: 0 };
    [f.x, f.z, f.floatY] = P[at];
    f.y = f.floatY;
    f.face = i % 2 ? -1 : 1;
    f.onTap = () => fly(b);
    f.act = tick => f.setFrame(b.t >= 0 ? 1 + (Math.floor(tick / 2) % 2) : b.peep < 0.5 ? 3 : 0);
    // (carried off by her, or put back where she left it in a saved game: no longer on its perch's height)
    f.relocate = () => {
      b.t = -1;
      f.floatY = undefined;
    };
    birds.push(b);
  }
  // (to a free perch, not the one it left, and not one another bird sits on or is flying to)
  // (not while she holds it, or it sits on her head or another animal: play-table.js sets `perched`; put down on the
  // ground it flies up from there, back to a free perch on the roofs)
  const fly = b => {
    if (b.t >= 0 || b.f.perched) return;
    const taken = new Set(birds.map(q => q.at)),
      free = P.map((_, i) => i).filter(i => !taken.has(i));
    if (!free.length) return;
    const next = free.sort((a, c) => Math.abs(a - b.at) - Math.abs(c - b.at))[Math.floor(Math.random() * Math.min(2, free.length))];
    b.from = [b.f.x, b.f.z, b.f.floatY ?? b.f.y ?? 0];
    b.at = next;
    b.to = P[next];
    b.t = 0;
    b.flights++;
    // (back on a roof it is no longer where she put it: a saved game starts it on its perch again)
    b.f.placed = false;
    sfx.flutter();
  };
  return {
    birds: birds.map(b => b.f),
    state: () => ({ flights: birds.reduce((a, b) => a + b.flights, 0), flying: birds.filter(b => b.t >= 0).length }),
    step({ dt }) {
      for (const b of birds) {
        const f = b.f;
        if (f.perched) {
          b.t = -1;
          b.peep = Math.max(b.peep, 1);
          continue;
        }
        if (b.t >= 0) {
          b.t += dt;
          const k = Math.min(1, b.t / (0.9 + 0.12 * Math.hypot(b.to[0] - b.from[0], b.to[1] - b.from[1]))),
            e = ease(k);
          f.x = b.from[0] + (b.to[0] - b.from[0]) * e;
          f.z = b.from[1] + (b.to[1] - b.from[1]) * e;
          f.floatY = f.y = b.from[2] + (b.to[2] - b.from[2]) * e + Math.sin(k * Math.PI) * 1.1;
          if (Math.abs(b.to[0] - b.from[0]) > 0.1) f.face = Math.sign(b.to[0] - b.from[0]);
          if (k >= 1) {
            b.t = -1;
            b.calm = 3;
            f.hopV = 0.6;
          }
          continue;
        }
        b.calm -= dt;
        // (she walks under it: up it goes)
        if (b.calm < 0 && girl.walking && Math.hypot(girl.x - f.x, girl.z - f.z) < 1.6) fly(b);
        b.peep -= dt;
        if (b.peep < -0.6) {
          b.peep = 4 + Math.random() * 6;
          if (Math.hypot(girl.x - f.x, girl.z - f.z) < 9) sfx.peep();
        }
      }
    }
  };
}

/** the lollipop snail: `spots` [x, z] in the set's measure, which it crawls between; `joke` (candy-jokes.js): what a tap does */
export function lollySnail(S, spots, name = 'lollyslak', joke) {
  const { girl, sfx } = S,
    P = spots.map(p => S.at(p)),
    f = S.figure(name, ANIMALS2.lollyslak);
  [f.x, f.z] = P[0];
  f.face = 1;
  let at = 1,
    hid = -1,
    hides = 0,
    rest = 2;
  const hide = () => {
    if (hid >= 0 && hid < 2.5) return;
    hid = 0;
    hides++;
    sfx.click();
  };
  const act = joke?.(f);
  f.onTap = () => (act && hid < 0 && !f.perched ? act.tap() : hide());
  if (act) f.relocate = act.off;
  f.act = tick => f.setFrame(act?.frame(tick) ?? (hid >= 0 ? (hid < 3.2 ? 2 : 3) : f.walking ? (Math.floor(tick / 6) % 2 ? 1 : 0) : 0));
  return {
    f,
    state: () => ({ hides, hidden: hid >= 0 && hid < 3.2, at: [f.x, f.z], ...act?.state() }),
    step({ dt }) {
      if (act?.step(dt)) return;
      if (hid >= 0) {
        f.walking = false;
        hid += dt;
        if (hid > 4.4) hid = -1;
        return;
      }
      // (she comes right up to it walking: in it goes)
      if (girl.walking && Math.hypot(girl.x - f.x, girl.z - f.z) < 0.7) return hide();
      const [tx, tz] = P[at],
        dx = tx - f.x,
        dz = tz - f.z,
        d = Math.hypot(dx, dz);
      if (d < 0.05) {
        f.walking = false;
        if ((rest -= dt) < 0) {
          at = (at + 1) % P.length;
          rest = 3 + Math.random() * 4;
        }
        return;
      }
      const v = 0.12 * dt;
      f.walking = S.move(f, (dx / d) * Math.min(d, v), (dz / d) * Math.min(d, v));
      if (!f.walking) at = (at + 1) % P.length;
      if (Math.abs(dx) > 0.02) f.face = Math.sign(dx);
    }
  };
}

/** marshmallow lambs: one wanderer each, with its own grazing spots in the set's measure */
export function marshLambs(S, herds) {
  // (the first goes flat, the second is sticky: candy-jokes.js)
  const jokes = lambJokes(S);
  return herds.map((spots, i) =>
    wanderer(S, ANIMALS2.spekschaap, spots, 'spekschaap' + (i + 1), () => S.sfx.candyLamb(), jokes[i])
  );
}
