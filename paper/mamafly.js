// Why wings (Oscar, 2026-11-30: "the mama flying by and us following her to the castle where she lands on top of the tower and
// then going back to the baby unicorn who then wants to fly is nice"). On the risen candy island her baby leads her to the cake
// and up it; the first time she stands on its top (2026-12-01, Oscar: "when we go up the first time there should be the movie
// with mama unicorn"; before that it waited for the big strawberry up there to be eaten, which is gone now):
//   the sky     a chime; the camera behind them, looking out towards the castle far off
//   mama        the big unicorn comes gliding in from behind, high over their heads, wings beating, and on out over the sea;
//               the camera goes with her all the way, and she lands on top of the castle's tower, looks back, and whinnies
//   the baby    back on the cake, the three of them across its top side-on, her baby nearest the castle and nearest us
//               (Oscar: "its not really visible because she's behind our character"). She is so excited: hops, turns about,
//               neighs, little stars. She looks up after her mama; up on her hind legs, kicking, a big hop, plop on her
//               bottom; a run-up of little hops, up! plop again. Then she is sad: head down, falling notes, a tear
//   the girls   her sister has come running up; they think ... and think (a swirl over each) ... aha! a star; and both
//               think of the witch on her broom (she flies!), while her baby looks up at their clouds. Beats: B, below
// S.gear.sawMama: seen (saved). Only then does the parrot take the oar (parrotoar.js).
import { bubbleOver, THOUGHTS } from './bubble.js';
import { STORY } from './story.js';
import { along } from './witchfly.js';
import { come as sisterCome, run as sisterRun, home as sisterHome } from './sister.js';
import { FIGS } from './figures.js';
import { E, U, P, piece, ink, line } from './cut.js';

/** what she wishes (Oscar, 2026-12-02: "make it clear that it wants to fly"): herself up in the sky beside her mama, over the
 *  clouds, no wings of her own (mine: the wings are the witch's answer, not the wish) */
const BABY_FLY = {
  w: 240,
  h: 200,
  frames: 1,
  size: 0.6,
  draw(g) {
    piece(g, '#9fcbe8', E(120, 100, 118, 98), 0.4);
    // little clouds below them
    for (const [x, y, r] of [
      [40, 182, 26],
      [190, 186, 26]
    ])
      piece(g, '#fbf7ee', U(E(x, y, r, r * 0.6), E(x + r * 0.7, y + 4, r * 0.7, r * 0.45)), 0.4);
    // her mama, high on the right, wings out
    const gm = FIGS.grown,
      km = 128 / gm.w;
    g.save();
    g.translate(110, 0);
    g.scale(km, km);
    gm.draw(g, 0);
    g.restore();
    // and she, flying up after her, nose to the sky: whoosh lines behind her
    const gb = FIGS.baby,
      kb = 124 / gb.w;
    g.save();
    g.translate(78, 128);
    g.rotate(-0.42);
    g.translate((-gb.w * kb) / 2, (-gb.h * kb) / 2);
    g.scale(kb, kb);
    gb.draw(g, 0);
    g.restore();
    for (const [y, l] of [
      [150, 30],
      [170, 24],
      [132, 18]
    ])
      line(g, '#ffffff', 7, [
        [4, y + 12],
        [4 + l, y]
      ]);
    ink(g, 'rgba(255,255,255,.2)', E(80, 50, 34, 16));
  }
};
/** a tear: a fat blue drop */
const TEAR = {
  w: 40,
  h: 56,
  frames: 1,
  size: 0.2,
  thing: true,
  draw(g) {
    piece(
      g,
      '#7fb8d6',
      U(
        E(20, 36, 15, 15),
        P([
          [7, 30],
          [20, 4],
          [33, 30]
        ])
      ),
      0.4
    );
    ink(g, 'rgba(255,255,255,.7)', E(15, 33, 4, 6));
  }
};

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
// the film's beats after mama has landed on the tower (Oscar, 2026-12-01: "the baby unicorn should first get visibly excited
// ... then she tries to fly in some way. when it feels she gets sad/dissapointed. then the girls think ... and think ... and
// then they get like aha moment and think of the witch. the timing needs to feel right and not rushed")
const B = {
  back: 13.4, // back on the cake
  glad: 14.0, // she is so excited
  look: 17.6, // she stops and looks up after her mama
  wish: 18.0, // and wishes: herself up there beside her (a bubble, 2026-12-02)
  try1: 21.6, // up on her hind legs, kicking
  jump1: 23.2, // a big hop
  plop1: 24.2, // plop
  try2: 25.4, // a run-up of little hops
  jump2: 26.4, // up!
  plop2: 27.3, // plop again
  sad: 28.1, // her head goes down, falling notes, she cries; her wish comes back
  think: 33.4, // the girls think ... and think
  aha: 38.0, // aha!
  witch: 39.0, // the witch on her broom
  end: 45.4
};

/** onIsland(x, z): she stands on the candy island (the world's measure) */
export function mamaFlies(S, onIsland, hill = null) {
  // (hill: the macaron hill, macarons.js: her baby leads her up it, and the film plays on its top)
  const { girl, sfx } = S,
    me = {};
  const thinkA = bubbleOver(S, 'gedachte-heksvliegt', WITCH_FLYING, 0, 1.25),
    thinkB = bubbleOver(S, 'gedachte-heksvliegt-zus', WITCH_FLYING, 0, 1.25),
    swirlA = bubbleOver(S, 'gedachte-swirl', THOUGHTS.swirl, 0, 1.0),
    swirlB = bubbleOver(S, 'gedachte-swirl-zus', THOUGHTS.swirl, 0, 1.0),
    wishB = bubbleOver(S, 'gedachte-vliegen', BABY_FLY, 0, 1.15);
  // her tears: two drops that fall in turn from her eye while she cries
  const tears = [0, 1].map(i => {
    const q = S.figure('traan' + i, TEAR);
    q.thing = true;
    q.g.visible = false;
    if (q.mesh) q.mesh.castShadow = false;
    return q;
  });
  // the bubble's puffs end at her head, which is at the front of her drawing (side-on), not over her middle
  let wishUp = 0.9;
  const headOf = {
    get x() {
      const u = S.uni;
      return u.x + (u.face || 1) * u.W * 0.3;
    },
    get z() {
      return S.uni.z;
    },
    get y() {
      return S.uni.y || 0;
    },
    get floatY() {
      return S.uni.floatY ?? S.uni.y ?? 0;
    },
    get lift() {
      return S.uni.lift || 0;
    }
  };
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
    calm = 0,
    onTopT = 0;
  let t = -1,
    path = null,
    dir = [0, -1],
    keep = null,
    base = [0, 0],
    right = 1,
    rightV = [1, 0],
    spots = null;
  // which way a thing is on the screen of the film's side-on shot
  const side = (dx, dz) => Math.sign(dx * rightV[0] + dz * rightV[1]);
  // back on the cake: the three of them across its top, side-on to the camera, the castle to one side; her baby nearest it
  // and a little nearer us than her girl, her sister furthest
  const stage = () => {
    const P = hill && hill.onTop(girl.x, girl.z) ? [hill.top[0], hill.top[2]] : [girl.x, girl.z];
    let px = -dir[1],
      pz = dir[0];
    if (pz < 0) {
      px = -px;
      pz = -pz;
    } // (the camera on the island's south side, as all its cameras are)
    const yaw = Math.atan2(px, pz);
    rightV = [Math.cos(yaw), -Math.sin(yaw)];
    right = side(dir[0], dir[1]) || 1;
    spots = {
      uni: [P[0] + dir[0] * 0.5 + px * 0.25, P[1] + dir[1] * 0.5 + pz * 0.25],
      girl: [P[0] - dir[0] * 0.3, P[1] - dir[1] * 0.3],
      zus: [P[0] - dir[0] * 0.9 - px * 0.3, P[1] - dir[1] * 0.9 - pz * 0.3]
    };
    girl.x = spots.girl[0];
    girl.z = spots.girl[1];
    girl.walking = false;
    const u = S.uni;
    if (u && !u.away) {
      u.x = spots.uni[0];
      u.z = spots.uni[1];
      u.face = right;
      u.lean = 0;
      u.lift = 0;
    }
    film.shot.yaw = yaw;
    film.look = [P[0] + dir[0] * 0.15, P[1] + dir[1] * 0.15];
    film.shot.span = 6.2;
    film.shot.ly = 0.05;
    film.shot.rise = 0.16;
  };
  const start = () => {
    t = 0;
    sfx.chime();
    if (hill) hill.hold(true); // (the slide and the top's candles away while the film plays)
    {
      const u = S.uni;
      if (hill && u && !u.away && Math.hypot(u.x - girl.x, u.z - girl.z) > 2) {
        const p = [
          [girl.x + 0.7, girl.z + 0.3],
          [girl.x - 0.7, girl.z + 0.3],
          [girl.x, girl.z + 0.7]
        ].find(([x, z]) => hill.onTop(x, z));
        if (p) [u.x, u.z] = p;
      }
    } // (she ate it up before her baby came up: her baby is there)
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
    // the first time she stands on the cake's top (led up or gone up by herself): the film. A moment to arrive first
    if (hill.onTop(girl.x, girl.z) && !S.playing()) {
      onTopT += dt;
      if ((onTopT > 0.6 && !girl.walking) || onTopT > 2) {
        onTopT = 0;
        u.strolling = false;
        lead = null;
        start();
        return;
      }
    } else onTopT = 0;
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
      // up there she waits for her girl, looking down at her, hopping and calling (the film starts once the girl is up too)
      u.strolling = false;
      // (down off the top without her, the slide: up again)
      if (!hill.onTop(u.x, u.z)) {
        lead.phase = 'go';
        lead.onStair = -1;
        lead.route = [];
        return;
      }
      u.face = Math.sign(girl.x - u.x) || 1;
      lead.wait -= dt;
      if (lead.wait <= 0) {
        lead.wait = 2.2;
        u.hopV = 1.6;
        if (Math.random() < 0.6) sfx.neigh();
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
      swirlA.step(dt);
      swirlB.step(dt);
      wishB.step(dt);
      if (t < 0) {
        tears.forEach(q => (q.g.visible = false));
        if (hill) hill.hold(false);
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
      // while she is sad the camera comes slowly in on her
      if (t >= B.sad && t < B.think && u) {
        const k = Math.min(1, dt * 0.6);
        film.shot.span += (5.6 - film.shot.span) * k;
        film.look = [film.look[0] + (u.x - film.look[0]) * k, film.look[1] + (u.z - film.look[1]) * k];
      }
      // back on the cake, the three of them across its top, side-on to the camera: her baby nearest the castle and nearest us,
      // so nothing stands in front of her (Oscar, 2026-12-01: "the baby tries to fly i think but its not really visible
      // because she's behind our character")
      if (was < B.back && t >= B.back) {
        mama.g.visible = false;
        stage();
        S.cut();
        {
          const z0 = sisterCome(S, me, spots.zus);
          if (z0 && hill && hill.onTop(girl.x, girl.z)) {
            const p = hill.steps[hill.steps.length - 3];
            z0.x = p[0];
            z0.z = p[2];
          }
        } // (up on the cake she comes running up the last wafers)
      }
      if (t >= B.back && u && !u.away) {
        u.busy = true;
        u.view = 'side';
        girl.walking = false;
        girl.view = 'side';
        if (t < B.think) girl.face = side(u.x - girl.x, u.z - girl.z) || girl.face;
        const tick = q => Math.floor(t * q) !== Math.floor(was * q);
        // she is so excited: hop, hop, turning about, neighing, little stars and hearts
        if (t >= B.glad && t < B.look) {
          u.lean = Math.sin(t * 14) * 0.12;
          if (tick(2.2)) {
            u.hopV = 2.2 + Math.random() * 0.5;
            S.confetti(u.x, (u.y || 0) + 0.8, u.z, ['#f4a6c4', '#f2c65c', '#fff3c4', '#bba6ea'], 5, S.starGeo, 1.4);
          }
          if (tick(1.6)) u.face = -u.face;
          if (was < B.glad + 0.2 && t >= B.glad + 0.2) sfx.neigh();
          if (was < B.glad + 1.8 && t >= B.glad + 1.8) sfx.neigh();
          if (was < B.glad + 0.9 && t >= B.glad + 0.9) {
            (sfx.giggle || sfx.hello)();
            girl.hopV = 1.6;
          }
        }
        // she stops, and looks up after her mama
        if (t >= B.look && t < B.try1) {
          u.face = right;
          u.lean = u.lean * Math.exp(-dt * 6) + right * 0.12 * Math.min(1, (t - B.look) / 0.4);
          if (was < B.look + 0.2 && t >= B.look + 0.2) sfx.peep();
        }
        // and wishes: she, up there, flying beside her mama (the camera a little higher, so the bubble is in the picture)
        if (was < B.wish && t >= B.wish) {
          wishUp = u.H * 0.82;
          wishB.show(B.try1 - B.wish - 0.3, headOf, wishUp, right);
          film.shot.ly = 0.7;
          film.shot.span = 6.8;
          sfx.peep();
        }
        if (t >= B.wish && t < B.try1) u.lean = u.lean * Math.exp(-dt * 3) + right * 0.1 * dt * 3;
        if (was < B.try1 && t >= B.try1) {
          film.shot.ly = 0.05;
          film.shot.span = 6.2;
        }
        // she tries: up on her hind legs, stretching after her mama, kicking her front legs ...
        if (t >= B.try1 && t < B.jump1) {
          const k = Math.min(1, (t - B.try1) / 0.5);
          u.face = right;
          u.lean = right * 0.55 * k + Math.sin(t * 22) * 0.05;
          u.lift = 0.12 * k;
          if (tick(6)) sfx.click();
          if (was < B.try1 + 0.2 && t >= B.try1 + 0.2) sfx.neigh();
        }
        // ... a big hop up, as high as she can ...
        if (was < B.jump1 && t >= B.jump1) {
          u.lean = right * 0.2;
          u.lift = 0;
          u.hopV = 4.4;
          sfx.whoosh();
        }
        // ... and plop, down on her bottom
        const plop = at => {
          if (was < at && t >= at) {
            u.lean = right * 0.3;
            sfx.thud();
            S.confetti(u.x, (u.y || 0) + 0.1, u.z, ['#f6d9e4', '#fbf5ea', '#e9d8b8'], 12, undefined, 1.3);
          }
        };
        plop(B.plop1);
        if (t > B.plop1 + 0.6 && t < B.try2) u.lean *= Math.exp(-dt * 5);
        // once more: three quick little hops for a run-up, and up! ... and plop again
        if (t >= B.try2 && t < B.jump2) {
          u.face = right;
          if (tick(3) && t < B.jump2 - 0.15) {
            u.hopV = 1.4;
            sfx.hop();
          }
        }
        if (was < B.jump2 && t >= B.jump2) {
          u.lean = right * 0.35;
          u.hopV = 3.8;
          sfx.whoosh();
          sfx.neigh();
        }
        plop(B.plop2);
        // she is sad: her head goes down, slow falling notes, a tear or two
        if (t >= B.plop2 + 0.4 && t < B.witch + 1) {
          const k = Math.min(1, (t - B.plop2 - 0.4) / 1.2);
          u.lean += (-right * 0.3 * k - u.lean) * Math.min(1, dt * 4);
        }
        [B.sad, B.sad + 0.8, B.sad + 1.8].forEach((at, i) => {
          if (was < at && t >= at) sfx.note([392, 330, 262][i]);
        });
        // she cries: fat tears fall from her eye one after the other, her shoulders shake, little sobs; and her wish comes back
        // over her head (Oscar, 2026-12-02: "then it cries, I think, but it's not really obvious")
        tears.forEach((q, i) => {
          const c = t - B.sad - 0.8 - i * 0.45;
          if (c < 0 || t > B.think + 0.6) {
            q.g.visible = false;
            return;
          }
          const k = (c % 0.9) / 0.9,
            ex = u.x + right * u.W * 0.36,
            ey = (u.y || 0) + u.H * 0.58;
          q.g.visible = true;
          q.face = 1;
          q.x = ex + right * k * 0.06;
          q.z = u.z + 0.06;
          q.floatY = q.y = ey - k * k * (ey - (u.y || 0));
        });
        if (t > B.sad + 0.8 && t < B.think) {
          u.lean += Math.sin(t * 26) * 0.012;
          if (Math.floor((t - B.sad) / 1.3) !== Math.floor((was - B.sad) / 1.3))
            sfx.note(294 - (Math.floor(t) % 2) * 32);
        }
        if (was < B.sad + 1.0 && t >= B.sad + 1.0) {
          wishUp = u.H * 0.7;
          wishB.show(B.think - B.sad - 1.3, headOf, wishUp, right);
          film.shot.ly = 0.75;
        }
        // the girls see it, and think ... and think (a swirl over each) ... and aha! the witch on her broom: she flies!
        if (was < B.think && t >= B.think) {
          wishB.hide();
          girl.face = side(u.x - girl.x, u.z - girl.z) || girl.face;
          film.look = [
            (spots.uni[0] + spots.girl[0] * 2 + spots.zus[0]) / 4,
            (spots.uni[1] + spots.girl[1] * 2 + spots.zus[1]) / 4
          ]; // (all three in it: her baby looks up at their clouds)
          film.shot.span = 7.6;
          film.shot.ly = 0.75;
        }
        if (was < B.think + 0.3 && t >= B.think + 0.3) swirlA.show(B.aha - B.think - 0.3, girl, null, right);
        if (was < B.think + 1.2 && t >= B.think + 1.2) {
          const z = S.zus();
          if (z && z.out && z.owner === me) swirlB.show(B.aha - B.think - 1.2, z, null, -right);
        }
        if (t > B.think + 0.8 && t < B.aha - 0.2 && tick(1.6)) sfx.note(330 + (Math.floor(t * 1.6) % 3) * 40);
        if (was < B.aha && t >= B.aha) {
          swirlA.hide();
          swirlB.hide();
          girl.hopV = 3.2;
          sfx.chime();
          sfx.whoosh();
          S.confetti(girl.x, (girl.y || 0) + 1.25, girl.z + 0.1, ['#f2c65c', '#fff3c4', '#f2c83f'], 22, S.starGeo, 2.4);
        }
        if (was < B.aha + 0.35 && t >= B.aha + 0.35) {
          const z = S.zus();
          if (z && z.out && z.owner === me) z.hopV = 2.6;
        }
        if (was < B.witch && t >= B.witch) thinkA.show(B.end - B.witch - 0.6, girl, null, right);
        if (was < B.witch + 0.7 && t >= B.witch + 0.7) {
          const z = S.zus();
          if (z && z.out && z.owner === me) thinkB.show(B.end - B.witch - 1.3, z, null, -right);
        }
        // her baby looks up at their clouds, and her head comes up again: a little hop, a hopeful neigh
        if (was < B.witch + 1.6 && t >= B.witch + 1.6) {
          u.lean = right * 0.15;
          u.hopV = 2;
          sfx.neigh();
        }
        if (t > B.witch + 2.2) u.lean *= Math.exp(-dt * 3);
      }
      // her sister comes running, to her spot beside her
      {
        const z = S.zus();
        if (z && z.out && z.owner === me && t >= B.back) {
          if (sisterRun(z, spots.zus[0], spots.zus[1], dt, 2.8)) {
            z.face = side(u ? u.x - z.x : girl.x - z.x, u ? u.z - z.z : girl.z - z.z) || 1;
            z.view = 'side';
          }
        }
      }
      if (t > B.end) {
        t = -1;
        tears.forEach(q => (q.g.visible = false));
        wishB.hide();
        S.gear.sawMama = true;
        S.save();
        mama.busy = false;
        mama.flapping = false;
        if (hill) hill.hold(false);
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
