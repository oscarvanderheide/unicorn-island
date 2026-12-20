// The beach's fishing jetty (2026-12-20, docs/islands/strand-dune-plan.md): who sits on it when she comes off the bridge.
//   the crabbing boy   on the jetty's edge, legs swinging over the water. A tap and he pulls up a crab on his line and
//                      drops it in his bucket; with three in it he tips the bucket out and they plop back in
//   the fisherwoman    dozing on her stool at the jetty's far end, a gull on the post beside her. A tap and she wakes with
//                      a bite and holds up a fish, proud, and the gull swoops down and flies off with it. Her face; then she
//                      dozes off again, and in a while the gull comes back to its post
// Both are cards that reach down to the water under the jetty (people2.js, JETTY), so their lines end in it.
import { PEOPLE2 } from './people2.js';
import { ANIMALS2 } from './animals2.js';
import { WATER_Y } from './kit.js';

const SPLASH = ['#8fd0e0', '#f6efe2', '#7fbcc0'];

/** the crabbing boy, sitting at (x, z) on the jetty's edge (z: the edge facing the camera, he sits just off it) */
export function crabber(S, x, z, deckY) {
  const spec = PEOPLE2.krabber,
    f = S.figure('krabber', spec),
    k = spec.size / spec.h,
    [wx, wz] = S.at([x, z]);
  f.x = wx;
  f.z = wz;
  // (the card's bottom 10 units under the water's top; the planks are `deck` units up it)
  f.floatY = f.y = WATER_Y - 10 * k;
  f.turns = 0;
  S.solid({ x, z: z + 0.32, r: 0.38 });
  let mode = null,
    t = 0,
    crabs = 0,
    pulls = 0;
  const lineAt = () => [f.x + (46 / spec.w - 0.5) * spec.w * k * (f.face || 1), WATER_Y, f.z];
  f.onTap = () => {
    if (mode) return;
    if (crabs >= 3) {
      mode = 'tip';
      t = 0;
      S.sfx.rustle();
      return;
    }
    mode = 'pull';
    t = 0;
    pulls++;
    S.sfx.splash();
    S.confetti(...lineAt(), SPLASH, 6, undefined, 1.2);
  };
  f.act = tick =>
    f.setFrame(mode === 'pull' && t > 0.25 ? 2 : mode === 'tip' ? 3 : Math.floor(tick / 5) % 2 ? 1 : 0);
  return {
    f,
    state: () => ({ frame: f.frame, crabs, pulls, mode }),
    step({ dt }) {
      if (!mode) return;
      t += dt;
      if (mode === 'pull' && t > 0.25 && t - dt <= 0.25) {
        f.hopV = 1.2;
        S.sfx.hop();
      }
      if (mode === 'pull' && t > 2.2) {
        crabs++;
        mode = null;
      }
      if (mode === 'tip' && t > 0.5 && t - dt <= 0.5) {
        const [lx, , lz] = lineAt();
        S.sfx.splash();
        S.confetti(lx - 0.6 * (f.face || 1), WATER_Y, lz, SPLASH, 12, undefined, 1.4);
      }
      if (mode === 'tip' && t > 2.4) {
        crabs = 0;
        mode = null;
        S.sfx.hello();
      }
    }
  };
}

/** the fisherwoman on her stool at (x, z), on the jetty, looking out over its end (`face`: which way on the screen her line
 *  is, as a figure's face), and the gull on the post `perch` [x, z, y] beside her */
export function fisherwoman(S, x, z, face, perch) {
  const spec = PEOPLE2.visvrouw,
    f = S.figure('visvrouw', spec),
    k = spec.size / spec.h,
    W = spec.w * k,
    [sx, sz] = S.at([x, z]);
  // her seat (canvas x VIS.cx) stands at (x, z); the card's middle is off to one side of it
  const along = (spec.w / 2 - spec.seat[0]) * k;
  f.face = face;
  f.x = sx + along * face;
  f.z = sz;
  f.floatY = f.y = WATER_Y - 10 * k;
  f.turns = 0;
  S.solid({ x, z, r: 0.42 });
  // where on the world her fish hangs when she holds it up, and where her float is
  const fishAt = () => [f.x + ((spec.line - 150) / spec.w) * W * face * 0.7, f.floatY + (spec.h - 10 - 94) * k, f.z + 0.05];
  const floatAt = () => [f.x + ((spec.line - spec.w / 2) * k) * face, WATER_Y, f.z];

  const gull = S.figure('meeuw-steiger', ANIMALS2.meeuw),
    [px, pz] = S.at([perch[0], perch[1]]),
    home = [px, perch[2], pz];
  gull.x = px;
  gull.z = pz;
  gull.floatY = gull.y = perch[2];
  gull.face = face;
  let mode = null,
    t = 0,
    fish = 0,
    stolen = 0,
    gm = 'post',
    gt = 0,
    from = null;
  f.onTap = () => {
    if (mode) return;
    mode = 'bite';
    t = 0;
    S.sfx.splash();
    S.confetti(...floatAt(), SPLASH, 8, undefined, 1.3);
  };
  gull.onTap = () => {
    if (gm !== 'post') return;
    gull.hopV = 1.0;
    S.sfx.click();
  };
  f.act = tick =>
    f.setFrame(mode === 'bite' ? 1 : mode === 'fish' ? 2 : mode === 'gone' ? 3 : 0);
  gull.act = tick =>
    gull.setFrame(gm === 'post' ? 0 : gm === 'away' ? 3 : 1 + (Math.floor(tick / 2) % 2));
  const arc = (a, b, h, e) => [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e + Math.sin(e * Math.PI) * h, a[2] + (b[2] - a[2]) * e];
  const ease = e => e * e * (3 - 2 * e);
  return {
    f,
    gull,
    state: () => ({ frame: f.frame, mode, fish, stolen, gull: gm }),
    step({ dt }) {
      if (mode) t += dt;
      if (mode === 'bite' && t > 0.9) {
        mode = 'fish';
        t = 0;
        fish++;
        f.hopV = 1.3;
        S.sfx.hop();
      } else if (mode === 'fish' && t > 1.0 && gm === 'post') {
        // the gull has seen it
        gm = 'swoop';
        gt = 0;
        from = [gull.x, gull.floatY, gull.z];
        S.sfx.click();
      } else if (mode === 'gone' && t > 3.2) mode = null;
      gt += dt;
      if (gm === 'swoop') {
        const e = Math.min(1, gt / 0.9),
          [x, y, z] = arc(from, fishAt(), 0.5, ease(e));
        gull.x = x;
        gull.floatY = gull.y = y;
        gull.z = z;
        if (e >= 1) {
          gm = 'away';
          gt = 0;
          from = [gull.x, gull.floatY, gull.z];
          mode = 'gone';
          t = 0;
          stolen++;
          S.sfx.boing();
          S.confetti(gull.x, gull.floatY + 0.3, gull.z, ['#fbf7ee', '#cfd8e0'], 6, undefined, 1.0);
        }
      } else if (gm === 'away') {
        // off with it, out over the water beyond the jetty's end and up, away from the camera
        const e = Math.min(1, gt / 3.0),
          to = [from[0] + face * 7, from[1] + 2.6, from[2] + 1.5];
        const [x, y, z] = arc(from, to, 0.6, e);
        gull.x = x;
        gull.floatY = gull.y = y;
        gull.z = z;
        if (e >= 1) {
          gm = 'gone';
          gt = 0;
          gull.g.visible = false;
        }
      } else if (gm === 'gone' && gt > 9) {
        gm = 'back';
        gt = 0;
        from = [home[0] + face * 7, home[1] + 2.6, home[2] + 1.5];
        gull.g.visible = true;
      } else if (gm === 'back') {
        const e = Math.min(1, gt / 2.6),
          [x, y, z] = arc(from, home, 0.4, ease(e));
        gull.x = x;
        gull.floatY = gull.y = y;
        gull.z = z;
        if (e >= 1) gm = 'post';
      }
    }
  };
}
