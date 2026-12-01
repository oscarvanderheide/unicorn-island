// Why wings (Oscar, 2026-11-30: "the mama flying by and us following her to the castle where she lands on top of the tower and
// then going back to the baby unicorn who then wants to fly is nice"). The first time they stand on the risen candy island:
//   the sky     a chime; the camera behind them, looking out towards the castle far off
//   mama        the big unicorn comes gliding in from behind, high over their heads, wings beating, and on out over the sea;
//               the camera goes with her all the way, and she lands on top of the castle's tower, looks back, and whinnies
//   the baby    back on the island: the baby wants to go too, but has no wings (Oscar: "what does baby unicorn flap with?").
//               She rears up, stretches her neck after her mama, kicks her front legs in the air, hops, and plops on her bottom
//   the girls   her sister comes running; both girls think of the witch on her broom (she flies!)
// S.gear.sawMama: seen (saved). Only then does the parrot take the oar (parrotoar.js), and the meadow's lookout shows the
// baby's wish for wings (mountain.js).
import { bubbleOver } from './bubble.js';
import { STORY } from './story.js';
import { along } from './witchfly.js';
import { come as sisterCome, run as sisterRun, home as sisterHome } from './sister.js';

/** the witch on her broom, for a thought bubble */
const WITCH_FLYING = {
  w: 300,
  h: 340,
  frames: 1,
  size: 0.5,
  draw(g) {
    g.save();
    g.translate(20, -10);
    STORY.heks.draw(g, 3);
    g.restore();
    g.save();
    g.translate(-12, 222);
    STORY.bezem.draw(g, 0);
    g.restore();
  }
};
const ease = k => k * k * (3 - 2 * k);

/** onIsland(x, z): she stands on the candy island (the world's measure) */
export function mamaFlies(S, onIsland, hill = null) {
  // (hill: the macaron hill, macarons.js: her baby leads her up it, and the film plays on its top)
  const { girl, sfx } = S,
    me = {};
  const thinkA = bubbleOver(S, 'gedachte-heksvliegt', WITCH_FLYING, 0, 1.25),
    thinkB = bubbleOver(S, 'gedachte-heksvliegt-zus', WITCH_FLYING, 0, 1.25);
  const film = {
    cinema: true,
    mama: true,
    look: [0, 0],
    rate: 0.8,
    shot: {
      span: 14,
      tall: 10,
      rise: 0.12,
      riseTall: 0.2,
      ly: 2,
      fy: 1,
      fx: 1,
      fz: 1,
      lag: 1,
      min: 3,
      yaw: 0,
      dof: 0.2,
      range: 8
    },
    step() {}
  };
  let lead = null,
    calm = 0;
  let t = -1,
    path = null,
    dir = [0, -1],
    keep = null,
    base = [0, 0];
  const start = () => {
    t = 0;
    sfx.chime();
    const k = S.shared.towerTop || S.shared.keepAt;
    keep = k ? [k[0], k[2], k[1]] : [girl.x - 20, 4, girl.z - 50];
    const dx = keep[0] - girl.x,
      dz = keep[2] - girl.z,
      L = Math.hypot(dx, dz) || 1;
    dir = [dx / L, dz / L];
    base = [girl.x, girl.z];
    // her way: from high behind them, over their heads, out over the sea, and down onto the top of the tower
    const gy = girl.y || 0;
    path = [
      [girl.x - dir[0] * 9, gy + 4, girl.z - dir[1] * 9],
      [girl.x + dir[0] * 1, gy + 2.5, girl.z + dir[1] * 1],
      [girl.x + dir[0] * L * 0.35, Math.max(6.5, gy + 3), girl.z + dir[1] * L * 0.35],
      [keep[0] - dir[0] * 6, keep[1] + 3.2, keep[2] - dir[1] * 6],
      [keep[0], keep[1] + 0.05, keep[2]]
    ];
    film.shot.yaw = Math.atan2(-dir[0], -dir[1]) + 0.7;
    film.look = [girl.x + dir[0] * 1.2, girl.z + dir[1] * 1.2];
    film.shot.span = 7.5;
    film.shot.ly = 0.3;
    film.shot.rise = 0.14;
    S.play(film);
    S.cut();
    const u = S.uni;
    if (u && !u.away) {
      u.busy = true;
      u.face = Math.sign(dir[0]) || 1;
    }
    girl.face = Math.sign(dir[0]) || 1;
  };
  /* her baby leads the way (Oscar, 2026-12-01: "we need to go somewhere or do something to see the movie"; idea A): soon after
     they land she sniffs the air, neighs and trots off across the island to the macaron hill, stopping to look back and call
     whenever the girl falls behind, up the little macarons to the top, and waits there; the girl on the top too: the film */
  const fol = () => hill && hill.steps;
  const leadRoute = () => {
    const s0 = hill.steps[0],
      out = [s0[0] - hill.top[0], s0[2] - hill.top[2]],
      l = Math.hypot(out[0], out[1]) || 1;
    return [s0[0] + (out[0] / l) * 0.9, s0[2] + (out[1] / l) * 0.9];
  };
  const stepLead = dt => {
    const u = S.uni,
      ok =
        hill &&
        !S.gear.sawMama &&
        S.gear.island &&
        S.where() === 'regenboog' &&
        u &&
        !u.away &&
        S.quest.stage === 'baby';
    if (!ok) {
      if (lead && u) {
        u.busy = false;
        u.strolling = false;
      }
      lead = null;
      calm = 0;
      return;
    }
    if (!lead) {
      calm = !S.playing() && onIsland(girl.x, girl.z) ? calm + dt : 0;
      if (calm > 1.6) lead = { phase: 'sniff', t: 0, route: [], wait: 0, onStair: -1 };
      return;
    }
    if (S.playing()) return; // (a toy or film of its own: she waits)
    lead.t += dt;
    u.busy = true;
    const far = Math.hypot(girl.x - u.x, girl.z - u.z);
    if (lead.phase === 'sniff') {
      u.strolling = false;
      u.face = Math.sign(hill.top[0] - u.x) || 1;
      if (Math.floor(lead.t / 0.4) !== Math.floor((lead.t - dt) / 0.4) && lead.t < 1.6) {
        u.hopV = 0.9;
        sfx.peep();
      }
      if (lead.t > 1.9) {
        u.hopV = 2.8;
        sfx.neigh();
        lead.phase = 'go';
        lead.t = 0;
      }
      return;
    }
    // she waits, looking back and calling, while the girl is far behind
    const behind = lead.phase !== 'top' && far > (lead.onStair >= 0 ? 3.2 : 4.6),
      caught = far < (lead.onStair >= 0 ? 2.2 : 3.0);
    if (lead.waiting && caught) lead.waiting = false;
    else if (!lead.waiting && behind) {
      lead.waiting = true;
      lead.wait = 0;
    }
    if (lead.waiting) {
      u.strolling = false;
      u.face = Math.sign(girl.x - u.x) || u.face;
      lead.wait -= dt;
      if (lead.wait <= 0) {
        lead.wait = 1.4;
        u.hopV = 2.2;
        sfx.neigh();
      }
      return;
    }
    if (lead.phase === 'top') {
      u.strolling = false;
      u.face = Math.sign(dir0()[0]) || 1;
      lead.wait -= dt;
      if (lead.wait <= 0) {
        lead.wait = 2.2;
        u.hopV = 1.6;
        if (Math.random() < 0.6) sfx.neigh();
      }
      if (hill.onTop(girl.x, girl.z) && !girl.walking) {
        lead = null;
        start();
      }
      return;
    }
    // on she goes: across the island to the foot of the stair (found a stretch at a time), then up the little macarons
    if (!lead.route.length) {
      if (lead.onStair < 0) {
        const [fx, fz] = leadRoute();
        if (Math.hypot(fx - u.x, fz - u.z) < 0.2) lead.onStair = 0;
        else lead.route = [...S.way(u, fx, fz), [fx, fz]].slice(0, 6);
      }
      if (lead.onStair >= 0) {
        if (lead.onStair < hill.steps.length) {
          const p = hill.steps[lead.onStair++];
          lead.route = [[p[0], p[2]]];
        } else {
          const tp = [
            hill.top[0] + (hill.steps[hill.steps.length - 1][0] - hill.top[0]) * 0.25,
            hill.top[2] + (hill.steps[hill.steps.length - 1][2] - hill.top[2]) * 0.25
          ];
          if (Math.hypot(tp[0] - u.x, tp[1] - u.z) < 0.1) {
            lead.phase = 'top';
            lead.wait = 0.4;
            u.hopV = 2.6;
            sfx.neigh();
            return;
          }
          lead.route = [tp];
        }
      }
    }
    const [tx, tz] = lead.route[0],
      dx = tx - u.x,
      dz = tz - u.z,
      d = Math.hypot(dx, dz),
      sp = lead.onStair >= 0 ? 1.5 : 2.3;
    if (d < 0.06) {
      lead.route.shift();
      return;
    }
    const st = Math.min(d, sp * dt);
    u.x += (dx / d) * st;
    u.z += (dz / d) * st;
    u.strolling = true;
    if (Math.abs(dx) > 0.03) u.face = Math.sign(dx);
  };
  const dir0 = () => {
    const k = S.shared.towerTop || S.shared.keepAt;
    if (!k) return [0, -1];
    const dx = k[0] - girl.x,
      dz = k[1] - girl.z,
      L = Math.hypot(dx, dz) || 1;
    return [dx / L, dz / L];
  };
  return {
    state: () => ({
      film: t >= 0,
      t: +t.toFixed(1),
      seen: !!S.gear.sawMama,
      lead: lead ? lead.phase : null,
      waiting: !!(lead && lead.waiting),
      stair: lead ? lead.onStair : -1
    }),
    start,
    step({ dt }) {
      thinkA.step(dt);
      thinkB.step(dt);
      if (t < 0) {
        stepLead(dt);
        return;
      }
      const was = t;
      t += dt;
      const mama = S.mama(),
        u = S.uni;
      mama.keep = true;
      // mama: gliding in over them and away to the castle
      if (t < 10.5) {
        const k = Math.min(1, Math.max(0, (t - 1) / 9.5)),
          q = along(path, ease(k)),
          q2 = along(path, Math.min(1, ease(k) + 0.01));
        mama.g.visible = t > 1;
        mama.busy = true;
        mama.flapping = k < 0.97;
        mama.view = 'side';
        mama.face = Math.sign(q2[0] - q[0]) || mama.face || 1;
        mama.x = q[0];
        mama.z = q[2];
        mama.floatY = mama.y = 0;
        mama.lift = q[1];
        if (t > 1 && Math.floor(t * 4) !== Math.floor(was * 4))
          S.confetti(
            mama.x - mama.face * 0.8,
            mama.lift + 1,
            mama.z,
            ['#fff3c4', '#e2d8f4', '#f4a6c4'],
            3,
            S.starGeo,
            0.9
          );
        if (was < 2.2 && t >= 2.2) {
          sfx.whoosh();
          sfx.neigh();
        }
        // the camera goes with her: first looking up as she passes over them, then out after her, wider and wider
        if (t < 3.6) {
          film.look = [base[0] + dir[0] * 2, base[1] + dir[1] * 2];
          const m = Math.max(0, Math.min(1, (t - 1.2) / 2.4));
          film.shot.ly = 0.3 + m * 3;
          film.shot.span = 7.5 + m * 6;
          film.shot.yaw = Math.atan2(-dir[0], -dir[1]) + 0.7 * (1 - m);
        } else {
          const m = Math.min(1, (t - 3.6) / 5.4);
          film.look = [mama.x - dir[0] * 4, mama.z - dir[1] * 4];
          film.shot.span = 14 + m * 6;
          film.shot.ly = Math.max(1.2, mama.lift - girl.y - 1);
        }
        if (u && !u.away && t < 5) {
          u.view = 'side';
          u.face = Math.sign(mama.x - u.x) || u.face;
          if (Math.floor(t * 1.3) !== Math.floor(was * 1.3)) {
            u.hopV = 2.4;
            if (Math.floor(t * 1.3) % 2) sfx.neigh();
          }
        }
      }
      // she is on the tower's top: she looks back and whinnies (the camera close by the tower)
      if (t >= 10.5 && t < 13.4) {
        mama.g.visible = true;
        mama.flapping = false;
        mama.x = keep[0];
        mama.z = keep[2];
        mama.floatY = mama.y = 0;
        mama.lift = keep[1];
        mama.face = -(Math.sign(dir[0]) || 1);
        if (was < 10.5) {
          sfx.thud();
          S.confetti(keep[0], keep[1] + 0.3, keep[2], ['#fff3c4', '#e2d8f4', '#bba6ea'], 14, S.starGeo, 2);
          film.look = [keep[0] - dir[0] * 1.5, keep[2] - dir[1] * 1.5];
          film.shot.span = 9;
          film.shot.ly = keep[1] - girl.y - 0.2;
        }
        if (was < 11.4 && t >= 11.4) {
          mama.hopV = 1.4;
          sfx.neigh();
        }
      }
      // back to the baby, who wants to go too
      if (was < 13.4 && t >= 13.4) {
        mama.g.visible = false;
        film.shot.yaw = 0;
        film.look = [u ? (girl.x + u.x) / 2 : girl.x, girl.z];
        film.shot.span = 6.4;
        film.shot.ly = 0.5;
        film.shot.rise = 0.2;
        S.cut();
        {
          const z0 = sisterCome(S, me, [girl.x + 4, girl.z + 1.4]);
          if (z0 && hill && hill.onTop(girl.x, girl.z)) {
            const p = hill.steps[hill.steps.length - 3];
            z0.x = p[0];
            z0.z = p[2];
          }
        }
      } // (up on the hill she comes running up the last little macarons)
      if (t >= 13.4 && u && !u.away) {
        u.busy = true;
        u.view = 'side';
        u.face = Math.sign(dir[0]) || 1;
        // she rears up and stretches her neck after her mama, kicking her front legs ...
        if (t > 14.2 && t < 16.4) {
          const k = Math.min(1, (t - 14.2) / 0.5);
          u.lean = -u.face * 0.55 * k + Math.sin(t * 22) * 0.05;
          u.lift = 0.12 * k;
          if (Math.floor(t * 6) !== Math.floor(was * 6)) sfx.click();
        }
        if (was < 14.4 && t >= 14.4) sfx.neigh();
        // ... a big hop up, as high as she can ...
        if (was < 16.4 && t >= 16.4) {
          u.lean = 0;
          u.lift = 0;
          u.hopV = 4.2;
          sfx.whoosh();
        }
        // ... and plop, down on her bottom
        if (was < 17.4 && t >= 17.4) {
          u.lean = u.face * 0.3;
          sfx.thud();
          S.confetti(u.x, (u.y || 0) + 0.1, u.z, ['#f6d9e4', '#fbf5ea', '#e9d8b8'], 12, undefined, 1.3);
        }
        if (t > 18.6 && t < 19) u.lean *= Math.exp(-dt * 6);
      }
      // her sister comes running, and both girls think of the witch on her broom: she can fly!
      {
        const z = S.zus();
        if (z && z.out && z.owner === me && t < 25) {
          const tx = girl.x + (u ? (u.x > girl.x ? -0.75 : 0.75) : 0.75),
            tz = girl.z + 0.1;
          if (sisterRun(z, tx, tz, dt, 2.8)) {
            z.face = Math.sign(girl.x - z.x) || 1;
            z.view = 'side';
          }
        }
      }
      if (was < 18.9 && t >= 18.9) {
        film.shot.ly = 1.05;
        film.shot.span = 7.4;
      }
      if (was < 19.2 && t >= 19.2) {
        girl.hopV = 1.4;
        thinkA.show(4.6, girl, null, -1);
      }
      if (was < 19.9 && t >= 19.9) {
        const z = S.zus();
        if (z && z.out && z.owner === me) {
          z.hopV = 1.4;
          thinkB.show(4, z, null, 1);
        }
      }
      if (t > 24.4) {
        t = -1;
        S.gear.sawMama = true;
        S.save();
        mama.busy = false;
        mama.flapping = false;
        if (u) {
          u.busy = false;
          u.lean = 0;
          u.lift = 0;
        }
        if (S.playing() === film) S.stopPlay();
        sisterHome(S, me, 1);
      }
    }
  };
}
