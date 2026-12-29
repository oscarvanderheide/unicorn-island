// The two sisters and the drawbridge's two chains (docs/islands/kasteel.md, beats 4 and 5). From the top of the maze's stairs
// until the king is awake her sister is out with her.
//   along        she comes running up the stairs and stays beside the girl, out of the unicorn's way
//   each one     the girl walks into a wing, to the gears or to the water: her sister hops and runs off to the other one, and is
//                busy there until it is done. Does the girl sit down at that one after all, then her sister takes the first
//   together     the girl's chain is tight: the picture runs along it over the court to the other wing, and there her sister does
//                hers with the machine's own means (help() in gearworks.js and waterworks.js), as fast as it really goes. Both
//                chains tight: the picture halts at the lion on its way back. Then she comes running to the girl
// Both machines stay toys afterwards. Nothing of this is saved but the chains themselves: with one tight (a game opened again)
// she is at the other one, and the film comes a moment later.
import { come, home, mine, run, seen } from './sister.js';

// beside her, a little towards us or a little behind
const SLOTS = [
    [1.2, 0.3],
    [-1.2, 0.3],
    [1.15, -0.55],
    [-1.15, -0.55]
  ],
  ease = k => k * k * (3 - 2 * k),
  mix = (a, b, k) => a + (b - a) * k;

/** machines: { oost, west }, each { toy, help(), stand: [x, z] of the world where she stands at it, face }.
 *  wing(): which machine's wing the girl is in, or null. lion: [x, z] of the world. foot: where she comes up from. hall(): the king is awake */
export function sisters(S, { stage, bridge, machines, wing, lion, foot, hall }) {
  const { girl, sfx } = S,
    me = {},
    other = { oost: 'west', west: 'oost' },
    tight = n => stage.is[n](),
    // (the one that is left to do, once the first is done)
    left = () => (tight('oost') === tight('west') ? null : tight('oost') ? 'west' : 'oost'),
    wants = () => S.where() === 'kasteel' && stage.is.hof() && !hall() && !S.flying(),
    trail = [];
  let job = null, // the machine she is at, or on her way to
    slot = 0,
    trots = false,
    unseen = 0,
    joy = 0,
    wait = 0,
    film = null;
  const gone = z => !seen(z.x, (z.y || 0) + 0.5, z.z) && !seen(z.x, (z.y || 0) + z.H, z.z);
  const put = (z, [x, y]) => {
    z.x = x;
    z.z = y;
    z.y = S.heightAt(x, y) ?? z.y;
    z.way = null;
    z.walking = false;
  };

  /* ---------------- beside her ---------------- */
  const beside = (z, dt) => {
    const u = S.uni && !S.uni.away ? S.uni : null,
      fromUni = (x, y) => (u ? Math.hypot(u.x - x, u.z - y) : 9),
      spots = SLOTS.map(([x, y]) => [girl.x + x, girl.z + y]),
      // (nor right before the lion: the ball goes in there, and everybody wants to see it)
      before = ([x, y]) => Math.abs(x - lion[0]) < 1.3 && Math.abs(y - lion[1]) < 4,
      fits = i => S.room(...spots[i]) && fromUni(...spots[i]) > 0.95 && !before(spots[i]),
      end = trail[trail.length - 1];
    if (!end || Math.hypot(end[0] - girl.x, end[1] - girl.z) > 0.35) trail.push([girl.x, girl.z]);
    if (trail.length > 16) trail.shift();
    if (!fits(slot)) {
      const free = [0, 1, 2, 3].filter(fits);
      if (free.length)
        slot = free.reduce((a, b) =>
          Math.hypot(spots[a][0] - z.x, spots[a][1] - z.z) <= Math.hypot(spots[b][0] - z.x, spots[b][1] - z.z) ? a : b
        );
      else {
        // (no room beside her, on a stair or the bridge: in line, behind the unicorn)
        const back = trail.findLast(
          ([x, y]) =>
            Math.hypot(x - girl.x, y - girl.z) > (fromUni(girl.x, girl.z) < 1.6 ? 2 : 1.1) && fromUni(x, y) > 0.9
        );
        if (back && Math.hypot(z.x - girl.x, z.z - girl.z) > 1.3) run(z, ...back, dt, 3.2);
        else z.walking = trots = false;
        return;
      }
    }
    const to = spots[slot],
      d = Math.hypot(z.x - to[0], z.z - to[1]);
    if (trots || d > 0.9) trots = !run(z, ...to, dt, d > 5 ? 4.2 : 3.2);
    else z.walking = false;
    if (!z.walking) z.face = girl.x > z.x ? 1 : -1;
  };

  /* ---------------- at a machine ---------------- */
  const atWork = (z, dt) => {
    const m = machines[job],
      far = Math.hypot(z.x - m.stand[0], z.z - m.stand[1]);
    // (off she runs, in plain view; out of the picture she need not be waited for)
    unseen = gone(z) ? unseen + dt : 0;
    if (far > 0.1 && unseen > 1.2) {
      // (no cut of the camera: it stays with the girl who walks)
      put(z, m.stand);
    } else if (far > 0.1) {
      z.poseName = null;
      run(z, ...m.stand, dt, 3.6);
      return;
    }
    z.walking = false;
    if (film?.done) {
      z.poseName = null;
      return;
    }
    z.view = 'side';
    z.face = m.face;
    // busy: her hands up at it, and down again
    joy += dt;
    z.poseName = joy % 1.5 < 1 ? 'up' : null;
  };

  /* ---------------- the film ---------------- */
  const show = n => {
    const m = machines[n],
      from = machines[other[n]].toy.look,
      there = m.toy.look,
      // (sharp all over: the sharpness would stay with the girl)
      NEAR = { ...machines[other[n]].toy.shot, dof: 0 },
      THERE = { ...m.toy.shot, dof: 0 },
      WIDE = { span: 14, tall: 10, rise: 0.12, riseTall: 0.24, ly: 2.1, fx: 1, fz: 1, lag: 1, dof: 0 },
      // the parts of it, one after the other: [seconds, what]
      GO = 5.6,
      ON = 3.4,
      BACK = 3.4;
    film = { t: 0, part: 'her', done: false };
    const next = p => {
      film.part = p;
      film.t = 0;
    };
    const scene = {
      rate: 3,
      look: [...from],
      shot: NEAR,
      step(dt) {
        const t0 = film.t,
          t = (film.t += dt),
          at = s => t0 < s && t >= s;
        girl.walking = false;
        if (film.part === 'her') {
          // hers is tight: she jumps for joy, and looks where the other one is
          if (at(0.2)) girl.hopV = 2.4;
          if (at(0.9)) {
            girl.view = 'side';
            girl.face = there[0] > girl.x ? 1 : -1;
            bridge.pluck(n === 'west' ? 'east' : 'west');
          }
          if (t > 1.7) next('go');
        } else if (film.part === 'go') {
          const k = ease(Math.min(1, t / GO));
          scene.look = [mix(from[0], there[0], k), mix(from[1], there[1], k)];
          scene.shot = t < GO * 0.62 ? WIDE : THERE;
          if (t >= GO) {
            next('busy');
            m.help();
          }
        } else if (film.part === 'busy') {
          if (t > 16) stage.earn(n);
          if (tight(n)) {
            film.done = true;
            next('joy');
          }
        } else if (film.part === 'joy') {
          const z = S.zus();
          if (z && mine(S, me)) {
            if (at(0.15) || at(0.75)) z.hopV = 2.6;
            if (at(0.2)) {
              z.view = 'front';
              sfx.giggle();
            }
          }
          if (t > 2.2) next('lion');
        } else if (film.part === 'lion') {
          // both tight, and still the bridge stands: whose are those teeth
          const k = ease(Math.min(1, t / ON));
          scene.look = [mix(there[0], lion[0], k), mix(there[1], lion[1] + 0.6, k)];
          scene.shot = WIDE;
          if (at(ON)) {
            bridge.pluck('west');
            bridge.pluck('east');
          }
          if (t > ON + 2.6) next('back');
        } else {
          const k = ease(Math.min(1, t / BACK));
          scene.look = [mix(lion[0], from[0], k), mix(lion[1] + 0.6, from[1], k)];
          if (t > BACK * 0.5) scene.shot = NEAR;
          if (t >= BACK) {
            film = null;
            job = null;
            S.stopPlay();
          }
        }
      }
    };
    S.play(scene);
  };

  return {
    /** (the tests) a machine done by itself */
    help: n => machines[n].help(),
    state: () => ({ job, film: film && film.part, out: mine(S, me) }),
    step({ dt }) {
      const z = S.zus();
      if (!z) return;
      if (film && !S.playing()) {
        // (something took the picture away from it: her sister does hers all the same)
        const n = left();
        if (n) machines[n].help();
        film = job = null;
      }
      if (!wants()) {
        if (mine(S, me)) home(S, me, girl.x > z.x ? -1 : 1);
        job = null;
        wait = 0;
        trail.length = 0;
        return;
      }
      // (another moment has her: hide and seek)
      if (z.out && z.owner !== me && z.owner && !z.leave) return;
      if (!mine(S, me)) {
        const up = girl.z < foot[1] && Math.hypot(girl.x - foot[0], girl.z - foot[1]) < 9;
        if (S.playing() && !left()) return;
        if (!come(S, me, up ? foot : [girl.x + 1.2, girl.z + 0.3])) return;
        slot = 0;
        trots = true;
      }
      const n = left(),
        plays = Object.keys(machines).find(k => S.playing() === machines[k].toy),
        // (only walking about in the other wing she does not chase her sister away from there)
        hers = plays || (job ? null : wing());
      if (n) job = n;
      else if (tight('oost')) {
        // (off to the girl once the picture has left her)
        if (!film || (film.part === 'lion' && film.t > 1.5) || film.part === 'back') job = null;
      } else if (hers && job !== other[hers]) {
        job = other[hers];
        joy = unseen = 0;
        z.hopV = 2.4;
        sfx.giggle();
      }
      if (n && !film) {
        // hers is done: a moment for it, and then the other one
        wait += dt;
        if (wait > 1.6 && (plays || !S.playing()) && !girl.walking && !S.riding()) {
          wait = 0;
          if (plays) S.stopPlay();
          if (gone(z)) put(z, machines[n].stand);
          show(n);
        }
      }
      if (job) atWork(z, dt);
      else {
        if (z.poseName === 'up') z.poseName = null;
        if (!S.playing()) beside(z, dt);
        else if (!trots) z.walking = false;
        else beside(z, dt);
      }
    }
  };
}
