// The people of the islands (drawings in people.js). Like the animals, each lives in one spot, waits for her, and answers a
// tap in a way of their own, always the same; a few have a little more to them if she keeps playing:
//   grandma     knits on a bench (dozes while nobody is near). A tap, or sitting down beside her: she waves
//   the baker   holds out a bun: it is in her hands, and whoever she taps next gets it (and munches)
//   the gardener  asleep in his wheelbarrow, and sleeps through every tap: over he turns, under his hat, under the barrow, and the
//                 barrow walks about on his boots. A full watering can, and up he shoots, hat in the air, and waves sleepily
//   the fisherman  a tap and something bites: a fish, a bigger orange fish, a boot. The fish goes back into the water
//   the painter  every tap she paints on: first strokes, a rainbow, a little unicorn (and is proud); then a clean sheet
//   the accordion player  silent until tapped; she and her sister dance to a single tune (squaredance.js), and he tips his cap
// Nobody makes a sound by themselves. Every maker takes the set's toolbox and a place in the set's own measure, and gives
// back { f, step, state } for the set to step and the tests to ask.
import { prepareSolo, playSolo } from './music.js';
import { squareDance, beatAt, LONG } from './squaredance.js';
import { PEOPLE3 } from './people3.js';
import { THREE, paper, card, slab, facet, PAPER } from './kit.js';
import { PEOPLE, PROPS } from './people.js';
import { PEOPLE2 } from './people2.js';
import { STORY } from './story.js';
import { BITS, WISH, pourer } from './potion.js';
import { bubbleOver, THOUGHTS } from './bubble.js';
import { MAMA_GAP } from './loststar.js';
import { THINGS } from './things.js';
import { ANIMALS } from './animals.js';
import { ANIMALS2 } from './animals2.js';
import { gift } from './gear.js';
import { broomFor } from './witchfly.js';
import { FIGS } from './figures.js';
import { E as cE, P as cP, S as cS, piece as cPiece, ink as cInk, cutout } from './cut.js';
import { portrait } from './portrait.js';
import { partCard } from './cardfield.js';
import { drawWing } from './wing.js';

/* the witch's two feather films (Oscar, 2026-12-02): at her aha she thinks of the feather the girl wears in her hair and
   holds out her hand for it; in the pot it goes, she stirs, coloured steam billows up, and wings rise out of it and fly onto
   the baby. After the try she thinks of the two birds still to visit, each with its feather. With all three: the good wings */
/** a bird with its feather beside it, for her thought bubble: who to go to, and what for. Behind the bird a bit of its own
 *  sky (the owl's night, the gull's blue day), so the white gull does not vanish into the white cloud */
const birdFeather = (bird, spec, sky, sky2) => ({
  w: 260,
  h: 190,
  frames: 1,
  size: 0.55,
  draw(g) {
    cPiece(g, sky, cE(92, 102, 92, 86), 0.4);
    cInk(g, sky2, cE(92, 160, 80, 22));
    const k = Math.min(170 / spec.w, 170 / spec.h);
    g.save();
    g.translate(8, 186 - spec.h * k);
    g.scale(k, k);
    spec.draw(g, 0);
    g.restore();
    const fe = THINGS['veer-' + bird],
      q = 170 / fe.h;
    g.save();
    g.translate(222, 98);
    g.rotate(0.3);
    g.translate((-fe.w * q) / 2, (-fe.h * q) / 2);
    g.scale(q, q);
    fe.draw(g, 0);
    g.restore();
  }
});
/** the feather alone, big: "that feather of yours, please" */
const FEATHER_ASK = {
  w: 200,
  h: 200,
  frames: 1,
  size: 0.5,
  draw(g) {
    const fe = THINGS['veer-papegaai'],
      q = 186 / fe.h;
    g.save();
    g.translate(100, 100);
    g.rotate(0.35);
    g.translate((-fe.w * q) / 2, (-fe.h * q) / 2);
    g.scale(q, q);
    fe.draw(g, 0);
    g.restore();
    for (const [x, y, r] of [
      [38, 40, 10],
      [168, 150, 8],
      [160, 36, 7]
    ])
      cPiece(
        g,
        '#f2c65c',
        cP([
          [x, y - r],
          [x + r * 0.3, y - r * 0.3],
          [x + r, y],
          [x + r * 0.3, y + r * 0.3],
          [x, y + r],
          [x - r * 0.3, y + r * 0.3],
          [x - r, y],
          [x - r * 0.3, y - r * 0.3]
        ]),
        0.4
      );
  }
};
/** a pair of wings rising out of the steam and flying onto the baby (the parrot's red and blue, or the good pearl ones) */
const wingsCard = (under, over) => ({
  w: 240,
  h: 120,
  frames: 1,
  size: 0.5,
  thing: true,
  draw(g) {
    drawWing(g, 112, 96, 84, 1, under, over);
    drawWing(g, 128, 96, 84, -1, under, over);
  }
});
/** a puff of coloured steam, cut from paper */
const puffCard = c => ({
  w: 120,
  h: 100,
  frames: 1,
  size: 0.42,
  thing: true,
  draw(g) {
    cPiece(g, c, cE(60, 56, 40, 32), 0.4);
    cPiece(g, c, cE(34, 62, 26, 22), 0.4);
    cPiece(g, c, cE(86, 60, 28, 24), 0.4);
    cPiece(g, c, cE(60, 34, 28, 24), 0.4);
    cInk(g, 'rgba(255,255,255,.35)', cE(50, 40, 12, 9));
  }
});
/** coloured steam out of the pot: puff(n) sends n more up; step(dt, x, y, z) moves them (the pot's top) */
function steamOf(S, name, cols, n = 9) {
  const ps = Array.from({ length: n }, (_, i) => {
    const f = S.figure(name + i, puffCard(cols[i % cols.length]));
    f.thing = true;
    // (steam drifts through itself and whatever it rises past: not someone running into something, watch.js)
    f.fx = true;
    f.g.visible = false;
    if (f.mesh) f.mesh.castShadow = false;
    return { f, t: -1, dx: 0, i };
  });
  let next = 0;
  return {
    puff(k = 1) {
      for (let j = 0; j < k; j++) {
        const p = ps[next++ % n];
        p.t = 0;
        p.dx = (Math.random() - 0.5) * 0.9;
      }
    },
    step(dt, x, y, z) {
      for (const p of ps) {
        if (p.t < 0) {
          p.f.g.visible = false;
          continue;
        }
        p.t += dt;
        const k = p.t / 2.6;
        if (k >= 1) {
          p.t = -1;
          p.f.g.visible = false;
          continue;
        }
        // up it billows, swelling, swaying, and shrinks away at the top
        p.f.g.visible = true;
        p.f.face = 1;
        p.f.x = x + p.dx * k + Math.sin(p.t * 3 + p.i) * 0.12;
        p.f.z = z + 0.15 + p.i * 0.004;
        p.f.floatY = p.f.y = y + k * 1.7;
        p.f.g.scale.setScalar(Math.max(0.05, (0.6 + k * 1.4) * Math.min(1, (1 - k) * 4)));
      }
    }
  };
}

// what the girls show the witch before her try (Oscar, 2026-11-30: the girls' clouds first, then her aha): mama in
// stars without her last star (loststar.js, MAMA_GAP; 2026-12-22, before that mama on the castle's tower), and the baby on her bottom after trying to fly
const BABY_PLOP = {
  w: 230,
  h: 200,
  frames: 1,
  size: 0.5,
  coat: true,
  draw(g) {
    g.save();
    g.translate(115, 170);
    g.rotate(-0.32);
    g.translate(-110, -190);
    FIGS.baby.draw(g, 0);
    g.restore();
    for (const [x, y, r] of [
      [40, 186, 14],
      [70, 192, 10],
      [176, 188, 13],
      [200, 180, 9]
    ])
      cPiece(g, '#efe6d4', cE(x, y, r, r * 0.7), 0.3);
    for (const a of [-0.9, -0.4, 0.1])
      cInk(
        g,
        '#c9b4ee',
        cP([
          [150 + Math.cos(a) * 30, 40 + Math.sin(a) * 30],
          [150 + Math.cos(a) * 44, 40 + Math.sin(a) * 44],
          [154 + Math.cos(a) * 44, 44 + Math.sin(a) * 44]
        ])
      );
  }
};
import { come as sisterCome, run as sisterRun, home as sisterHome, mine as sisterMine } from './sister.js';

const near = (f, girl, r) => Math.hypot(f.x - girl.x, f.z - girl.z) < r;
const make = (S, name, spec, x, z, r = 0.34) => {
  const f = S.figure(name, spec),
    [wx, wz] = S.at([x, z]);
  f.x = wx;
  f.z = wz;
  if (r) S.solid({ x, z, r });
  return f;
};
const WATER = ['#8fd0e0', '#f6efe2', '#7fbcc0'];

/** grandma, on the right half of a bench (x, z: the bench's middle; `bench`: what props.js bench gave, so she knows when she has company) */
export function grandma(S, x, z, bench, yaw = 0) {
  // (on the right half of the seat, in front of its front slat; turned with the bench, her card square to it)
  const c = Math.cos(yaw),
    s = Math.sin(yaw),
    { girl, sfx } = S,
    // (without the scarf in her drawing: that is a piece of its own, scarf.js)
    f = make(
      S,
      'oma',
      { ...PEOPLE.oma, draw: PEOPLE.oma.withoutScarf },
      x + 0.3 * c + 0.22 * s,
      z - 0.3 * s + 0.22 * c,
      0
    );
  if (yaw) f.yaw = yaw;
  f.lift = 0.13;
  f.face = -1;
  // her card stays square to the bench: turned after the camera, its far end (the knitting) went back into the seat (Oscar: "the wool scarf is partly inside the bench")
  f.turns = 0;
  let wave = 0,
    sat = false,
    waves = 0; // (z + .22: in front of the seat's front slat, which reaches .19; on the edge of the bench, her feet and the scarf hanging in front)
  const hello = () => {
    if (wave > 0) return;
    wave = 1.7;
    waves++;
    sfx.hello();
  };
  let over = null; // (a drawing somebody else asks for: her scarf, scarf.js)
  f.onTap = hello;
  f.act = tick => f.setFrame(over ?? (wave > 0 ? 2 : near(f, girl, 4) ? Math.floor(tick / 4) % 2 : 3));
  return {
    f,
    bench,
    hello,
    show: fr => (over = fr),
    shown: () => over,
    state: () => ({ frame: f.frame, waves }),
    step({ dt }) {
      if (wave > 0) wave -= dt;
      const now = !!bench && bench.state().mode === 'sit';
      if (now && !sat) hello();
      sat = now;
    }
  };
}

/** a father on the playground's bench, at (x, z) the bench's own spot (the set's measure): reading, and nodding off. His
 *  newspaper has two holes in it. A tap: up it goes, and his eyes follow her through them (Oscar, 2026-12-23: "maybe the
 *  newspaper should have eye holes and when we interact he raises it and you see him looking through the holes"). A tap
 *  while he spies: caught! He shuts them tight, nobody here, and then has another look. */
export function father(S, x, z) {
  const f = make(S, 'vader', PEOPLE3.vader, x + 0.22, z + 0.22, 0);
  f.lift = 0.12;
  f.face = -1;
  f.turns = 0;
  const UP = 0.3,
    LOOK = 6.2;
  let t = 0,
    spy = null, // { t: how long the paper has been up, caught: seconds left of being caught }
    spies = 0,
    caughts = 0,
    zz = 0;
  // (a shoe has landed on his newspaper, swingjokes.js: he holds it up, and looks, until she has it back)
  let shoe = false;
  const dozing = () => t % 16 > 9;
  f.onTap = () => {
    if (!spy) {
      if (dozing()) {
        // (wide awake at once)
        f.hopV = 2;
        S.sfx.boing();
      }
      spy = { t: 0, caught: 0 };
      spies++;
      S.sfx.newspaper(true);
    } else if (spy.t > UP && spy.t < LOOK && spy.caught <= 0) {
      spy.caught = 2.1;
      caughts++;
      S.sfx.squeak();
    }
  };
  // where his eyes go: first ahead, left, right; from then on after her (his card faces left: her right is his left)
  const eyes = () => {
    const s = spy.t - UP,
      dx = S.girl.x - f.x;
    if (s < 0.7) return 3;
    if (s < 1.3) return 4;
    if (s < 1.9) return 5;
    if (s % 2.3 < 0.16) return 6;
    return Math.abs(dx) < 0.8 ? 3 : dx > 0 ? 4 : 5;
  };
  f.act = () =>
    f.setFrame(
      !spy
        ? dozing()
          ? 1
          : 0
        : spy.caught > 0
          ? spy.caught > 1.5
            ? 7
            : 6
          : spy.t < UP
            ? 2
            : spy.t > LOOK
              ? 8
              : eyes()
    );
  return {
    f,
    shoe(on) {
      shoe = on;
      if (on) {
        spy = { t: UP + 0.8, caught: 2.1 };
        S.sfx.newspaper(true);
      } else if (spy) spy.t = Math.max(spy.t, LOOK - 0.6);
    },
    /** the top edge of his newspaper when he holds it up before his face */
    top: () => (f.y || 0) + f.lift + (1 - 40 / PEOPLE3.vader.h) * f.H,
    state: () => ({ frame: f.frame, spies, caughts, up: !!spy }),
    step({ dt }) {
      if (spy) {
        if (spy.caught > 0) {
          // (the paper trembles)
          spy.caught -= dt;
          f.lean = spy.caught > 0 && spy.caught < 1.5 ? Math.sin(spy.caught * 40) * 0.012 : 0;
          if (spy.caught <= 0) spy.t = Math.min(spy.t, 2.4);
          return;
        }
        const was = spy.t;
        spy.t += dt;
        if (shoe && spy.t > LOOK - 1) spy.t = 2.4;
        if (was < LOOK && spy.t >= LOOK) S.sfx.newspaper(false);
        if (spy.t > LOOK + 1.1) {
          spy = null;
          t = 0;
        }
        return;
      }
      t += dt;
      if (dozing()) {
        zz -= dt;
        if (zz <= 0) {
          zz = 1.1;
          S.confetti(f.x - 0.2, (f.y || 0) + 1.6, f.z + 0.05, ['#fbf7ee'], 1, undefined, 0.5, true);
        }
      }
    }
  };
}

/** the baker, with his tray. A tap, by turns: a bun for her; he juggles all three; he throws them far too high. Nothing comes down, he
 *  looks up, and then: one on his hat, which goes over his eyes, one for her unicorn (or on the tray), one in her hands */
export function baker(S, x, z, side = 1) {
  // (side -1: she comes to him from his left, when something stands at his right)
  const { girl, sfx } = S,
    f = make(S, 'bakker', PEOPLE.bakker, x, z),
    bun = S.figure('broodje', PROPS.broodje),
    me = {};
  bun.g.visible = false;
  let mode = null,
    t = 0,
    held = false,
    given = 0,
    turn = 0,
    n = 0;
  const FROM = 0.69, // the tray's height, and where his three buns lie on it
    LIE = [0.21, 0.34, 0.47],
    buns = LIE.map((_, i) => {
      const b = S.figure('bakkerbroodje' + i, PROPS.broodje);
      b.g.visible = false;
      return b;
    });
  /** bun i at `d` in front of him and `h` high; without d it is gone */
  const at = (i, d, h, z = 0.06) => {
    const b = buns[i];
    b.g.visible = d != null;
    if (d == null) return;
    b.x = f.x + f.face * d;
    b.z = f.z + z;
    b.floatY = b.y = (f.y || 0) + h;
  };
  const clear = () => buns.forEach((_, i) => at(i));
  const hers = () => {
    S.hands.take(me, down);
    held = true;
  };
  const laugh = () => {
    clear();
    mode = 'laugh';
    t = 0;
    f.hopV = 1.6;
  };
  /** t between a and b, as 0..1 */
  const part = (a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
  const JUGGLE = 1.2, // seconds one bun is in the air
    ROUNDS = 3;
  const juggle = () => {
    LIE.forEach((d, i) => {
      const s = (t - 0.3 - (i * JUGGLE) / 3) / JUGGLE;
      if (s < 0 || s >= ROUNDS) return at(i, d, FROM);
      const k = s % 1;
      at(i, 0.2 + 0.34 * (0.5 - 0.5 * Math.cos(s * Math.PI)), FROM + 4 * k * (1 - k) * 0.95);
    });
    const c = Math.floor((t - 0.3) / (JUGGLE / 3));
    if (c > n && c <= ROUNDS * 3 + 2) {
      n = c;
      sfx.hop();
    }
    if (t > 0.3 + JUGGLE * (ROUNDS + 2 / 3) + 0.25) {
      sfx.giggle();
      laugh();
    }
  };
  const UPTOP = 6;
  let forUni = false;
  const tooHigh = () => {
    const once = (k, when, fn) => {
      if (n === k && t > when) {
        n++;
        fn();
      }
    };
    once(0, 0.35, () => {
      f.hopV = 2.2;
      sfx.boing();
    });
    // up, out of the picture, one just behind the other
    if (t < 1.7) {
      LIE.forEach((d, i) => at(i, d, FROM + UPTOP * part(0.35 + i * 0.08, 1.3 + i * 0.08)));
      return;
    }
    const u = S.uni,
      hat = 1.66;
    once(1, 1.7, () => {
      forUni = !!u && !u.away && Math.hypot(u.x - f.x, u.z - f.z) < 3.5;
    });
    // the first: on his hat
    if (t < 3.0) at(0, 0.03, hat + UPTOP * (1 - part(2.7, 3.0)));
    once(2, 3.0, () => {
      sfx.thud(1);
      f.hopV = 1.2;
    });
    if (t >= 3.0 && t < 5.6) at(0, 0.05 + Math.sin(t * 5) * 0.015, 1.34 + (f.hop || 0));
    // the second: her unicorn has it, or it is back on the tray
    const k = part(3.6, 3.95);
    if (forUni && n < 4) {
      const b = buns[1];
      b.g.visible = k > 0;
      b.x = u.x + u.face * u.W * 0.36;
      b.z = u.z + 0.07;
      b.floatY = b.y = (u.y || 0) + u.H * 0.42 + UPTOP * (1 - k);
    } else if (!forUni) at(1, 0.34, FROM + UPTOP * (1 - k));
    once(3, 3.95, () => {
      if (forUni) {
        at(1);
        u.hopV = 2.2;
        S.confetti(
          u.x + u.face * 0.4,
          (u.y || 0) + u.H * 0.45,
          u.z + 0.1,
          ['#e8c58f', '#d9a066', '#f6efe2'],
          8,
          undefined,
          1.4
        );
        sfx.munch();
      } else sfx.hop();
    });
    // the third: into her hands, if she is still there
    const by = Math.hypot(girl.x - f.x, girl.z - f.z) < 2 && !girl.walking;
    if (n < 5) {
      const q = part(4.4, 4.75),
        b = buns[2];
      if (by) {
        const hand = S.hand();
        b.g.visible = q > 0;
        b.x = hand.x + girl.face * 0.06;
        b.z = hand.z + 0.05;
        b.floatY = b.y = hand.y - 0.08 + UPTOP * (1 - q);
      } else at(2, 0.47, FROM + UPTOP * (1 - q));
    }
    once(4, 4.75, () => {
      sfx.hop();
      if (!by) return;
      at(2);
      hers();
      girl.hopV = 1.4;
    });
    // and the hat comes up again: the bun flies off it, onto the tray
    if (t >= 5.6) {
      const w = part(5.6, 6.1);
      at(0, 0.05 + 0.16 * w, 1.34 + (FROM - 1.34) * w + Math.sin(w * Math.PI) * 0.5);
    }
    once(5, 5.6, () => sfx.boing());
    once(6, 6.15, () => {
      sfx.giggle();
      laugh();
    });
  };
  const down = () => {
    held = false;
    bun.g.visible = false;
    girl.poseName = null;
  }; // (put down, it is simply gone: the baker has more)
  S.offer(
    who => {
      if (!held) return false;
      down();
      S.hands.free(me);
      given++;
      who.hopV = 2.6;
      sfx.munch();
      S.confetti(who.x, (who.y || 0) + 0.6, who.z, ['#e8c58f', '#d9a066', '#f6efe2'], 8, undefined, 1.6);
      if (who === f) {
        mode = 'laugh';
        t = 0;
      }
      return 'broodje';
    },
    () => (held ? 'broodje' : null)
  );
  f.onTap = () => {
    if (S.playing() || mode) return;
    S.walkThen(
      f.x + side * 1.05,
      f.z + 0.12,
      () => {
        if (mode) return;
        girl.view = 'side';
        girl.face = -side;
        f.face = side;
        mode = ['give', 'juggle', 'high'][turn++ % 3];
        t = n = 0;
        sfx.hop();
      },
      1.2
    );
  };
  f.act = () =>
    f.setFrame(
      mode === 'give'
        ? 1
        : mode === 'laugh'
          ? 2
          : mode === 'juggle' || mode === 'high'
            ? mode === 'high' && t >= 3.0 && t < 5.6
              ? 4
              : 3
            : 0
    );
  return {
    f,
    state: () => ({ frame: f.frame, held, given, mode, t: +t.toFixed(1) }),
    step({ dt }) {
      if (mode && S.playing()) {
        clear();
        mode = null;
      }
      if (mode) {
        t += Math.min(dt, 0.05);
        if (mode === 'juggle') juggle();
        else if (mode === 'high') tooHigh();
        if (mode === 'give' && t > 0.7) {
          hers();
          mode = 'laugh';
          t = 0;
          f.hopV = 1.6;
          sfx.hello();
        } else if (mode === 'laugh' && t > 1.3) mode = null;
      }
      if (held) {
        bun.g.visible = !S.playing();
        if (bun.g.visible) {
          girl.poseName = 'hold';
          const h = S.hand();
          bun.x = h.x + girl.face * 0.06;
          bun.z = h.z + 0.05;
          bun.floatY = bun.y = h.y - 0.08;
        }
      }
    }
  };
}

/** the gardener, asleep in his wheelbarrow, and nothing gets him awake but water: a full `can` (the farm's watering can,
 *  farm.js). A tap goes a step further each time, and he sleeps through it all: he turns over, his bottom
 *  up; he slides right down into the barrow, his hat for a lid; he turns once more and it stands on its nose with him in it, and
 *  comes down over him like a blanket; it gets up on his two boots, walks a little way, stands there and snores, walks back, and
 *  drops him in again. Left alone he goes on to the end of what he was at by himself */
export function gardener(S, x, z, can) {
  const { girl, sfx } = S,
    f = S.figure('tuinman', PEOPLE.tuinman),
    [hx, hz] = S.at([x, z]),
    body = S.solid({ x, z, r: 0.5, of: ['tuinman'] }),
    // how far the barrow walks, how fast, and how long he lies in one way before he turns back by himself
    WAY = 1.15,
    SPEED = 0.8,
    PATIENCE = 11;
  [f.x, f.z] = [hx, hz];
  // asleep; turn, over (turned over); sink, deep (under his hat); nose, under (the barrow on top of him); out, doze, back (it
  // walks), drop; and wet: jump, wave
  let mode = 'asleep',
    t = 0,
    again = false,
    woke = 0,
    wet = 0,
    far = 0;
  const REST = { asleep: 1, over: 1, deep: 1, under: 1 },
    to = m => {
      mode = m;
      t = 0;
    },
    dust = (n, dx = 0) =>
      S.confetti(f.x + dx, (f.y || 0) + 0.12, f.z + 0.1, ['#d9c39a', '#c9ad7c', '#f6efe2'], n, undefined, 1.4),
    // somebody stands where the barrow wants to walk
    blocked = dir =>
      [girl, S.uni, S.zus?.()].some(
        q =>
          q && q.g.visible && !q.away && Math.abs(q.z - f.z) < 0.6 && (q.x - f.x) * dir > 0 && (q.x - f.x) * dir < 1.25
      );
  const wake = () => {
    f.x = hx;
    f.face = 1;
    far = 0;
    again = false;
    f.walking = false;
    woke++;
    wet++;
    to('jump');
    f.hopV = 3.4;
    sfx.boing();
    sfx.splash();
    S.confetti(f.x, 0.9, f.z, WATER, 18, undefined, 2.8);
  };
  /** the next step of his sleep */
  const further = () => {
    again = false;
    if (mode === 'asleep') {
      to('turn');
      sfx.sigh();
    } else if (mode === 'over') {
      to('sink');
      sfx.squeeze();
    } else if (mode === 'deep') {
      to('nose');
      sfx.squeeze();
    } else if (mode === 'under') {
      to('out');
      f.hopV = 1.8;
      sfx.hop();
    }
  };
  f.onTap = () => {
    if (S.playing() || mode === 'jump' || mode === 'wave') return;
    if (can && can.holding() && can.full() && REST[mode]) {
      const side = girl.x < f.x ? -1 : 1;
      S.walkThen(
        f.x + side * 1.2,
        f.z + 0.12,
        () => {
          if (REST[mode] && can.pourThen(wake)) girl.face = -side;
        },
        1.2
      );
      return;
    }
    if (can && can.holding() && !can.full()) can.thinkWell(); // (an empty can: he sleeps on, and she thinks of the well)
    // (a tap while he is still at it counts for afterwards; once the barrow walks there is no further)
    if (REST[mode] && t > 0.35) further();
    else if (['turn', 'sink', 'nose', 'under', 'over', 'deep'].includes(mode)) again = true;
  };
  // (something to eat: he takes it on his back, where his mouth is)
  f.onGift = () => {
    if (mode === 'under') to('drop');
    else if (REST[mode] && mode !== 'asleep') to('asleep');
    return false;
  };
  f.act = tick => {
    // (he breathes when somebody is near to see it)
    const s = near(f, girl, 6) ? Math.floor(tick / 8) % 2 : 0;
    f.setFrame(
      mode === 'asleep'
        ? s
        : mode === 'turn' || mode === 'over'
          ? 4 + (mode === 'over' ? s : 0)
          : mode === 'sink' || mode === 'deep'
            ? 6 + (mode === 'deep' ? s : 0)
            : mode === 'nose'
              ? 8
              : mode === 'under'
                ? 9 + s
                : mode === 'out' || mode === 'back'
                  ? f.walking
                    ? 11 + (Math.floor(tick / 2) % 2)
                    : 13
                  : mode === 'doze'
                    ? 13
                    : mode === 'drop'
                      ? t < 0.4
                        ? 8
                        : 6
                      : mode === 'jump'
                        ? 2
                        : 3
    );
    // (the barrow rocks on its one wheel when he turns, and tips further and further before it goes over)
    f.tilt =
      mode === 'turn' || mode === 'sink'
        ? Math.sin(t * 17) * 0.09 * Math.max(0, 1 - t / 0.8)
        : mode === 'nose'
          ? t < 0.8
            ? Math.sin(t * 9) * 0.05
            : -0.55 * Math.min(1, (t - 0.8) / 0.35) ** 2
          : mode === 'doze'
            ? Math.sin(t * 3.4) * 0.03
            : 0;
  };
  return {
    f,
    state: () => ({ frame: f.frame, mode, woke, wet, far: +far.toFixed(2) }),
    /** water lands on him (the sprinkler): he jumps awake, wet */
    splash: () => !!REST[mode] && (wake(), true),
    step({ dt }) {
      const was = t,
        q = v => was < v && t >= v;
      t += Math.min(dt, 0.05);
      if (REST[mode]) {
        if (again && t > 0.45) further();
        else if (mode === 'under' && t > PATIENCE) further();
        else if (mode !== 'asleep' && t > PATIENCE) {
          // (back on his back)
          to('asleep');
          f.hopV = 1.2;
          sfx.sigh();
        }
      } else if (mode === 'turn') {
        if (t > 0.8) to('over');
      } else if (mode === 'sink') {
        if (q(0.25)) sfx.thud(0.4);
        if (t > 0.8) to('deep');
      } else if (mode === 'nose') {
        if (t > 1.15) {
          to('under');
          sfx.thud();
          dust(14);
        }
      } else if (mode === 'out' || mode === 'back') {
        const dir = mode === 'out' ? -1 : 1,
          left = mode === 'out' ? WAY - far : far,
          stop = blocked(dir);
        f.face = -dir;
        // (first he only gets up)
        f.walking = !(mode === 'out' && t < 0.45) && left > 0 && !stop;
        if (f.walking) {
          far -= dir * Math.min(left, SPEED * dt);
          f.x = hx - far;
          if (Math.floor(t * 3.2) !== Math.floor(was * 3.2)) sfx.thud(0.15);
        } else if (mode === 'out' && t >= 0.45) {
          to('doze');
          sfx.snore();
        } else if (mode === 'back' && left <= 0) {
          f.face = 1;
          to('drop');
          f.hopV = 2.2;
          sfx.boing();
        }
      } else if (mode === 'doze') {
        if (t > 1.7) to('back');
      } else if (mode === 'drop') {
        if (q(0.4)) {
          sfx.thud();
          dust(10);
        }
        if (t > 1.1) to('asleep');
      } else if (mode === 'jump') {
        if (t > 1.0) {
          to('wave');
          sfx.hello();
        }
      } else if (t > 2.4) to('asleep');
      body.move(x - far, z);
    }
  };
}

/** the fisherman on his crate; `face` -1: his line hangs to the left of him */
export function fisher(S, x, z, face = -1) {
  const { sfx } = S,
    f = make(S, 'visser', PEOPLE.visser, x, z, 0.4);
  f.face = face;
  let mode = null,
    t = 0,
    n = 0;
  const lineX = () => f.x + face * (PEOPLE.visser.line / PEOPLE.visser.w - 0.5) * f.W,
    plop = k => {
      sfx.splash();
      S.confetti(lineX(), 0.12, f.z, WATER, k, undefined, 1.4);
    };
  f.onTap = () => {
    if (mode) return;
    mode = 'bite';
    t = 0;
    plop(6);
  };
  /* a boot from a tree, given to him (gifts.js): he throws it back into the pond with a big plop, and at once
     there is a fish on his line */
  let lucky = false;
  f.onGift = kind => {
    if (kind !== 'laars' || mode) return false;
    mode = 'bite';
    t = 0;
    lucky = true;
    plop(16);
    S.sfx.hello();
    return true;
  };
  f.act = () =>
    f.setFrame(
      mode === 'bite'
        ? 1
        : mode === 'fish'
          ? n % 3 === 2
            ? 6
            : 2
          : mode === 'boot'
            ? 3
            : mode === 'duck'
              ? 4
              : mode === 'laugh'
                ? 5
                : 0
    );
  return {
    f,
    state: () => ({ frame: f.frame, caught: n, mode }),
    /* the pond's duck comes up under his float (pondfolk.js): he thinks he has a bite, and holds on for as long as it lasts */
    free: () => !mode,
    // (where the end of his line hangs when the duck has it)
    lineEnd: () => f.point([PEOPLE.visser.line, PEOPLE.visser.duckAt]),
    duck(on) {
      mode = on ? 'duck' : 'laugh';
      t = 0;
      if (!on) plop(8);
    },
    step({ dt }) {
      if (!mode || mode === 'duck') return;
      t += dt;
      if (mode === 'bite' && t > 0.9) {
        n++;
        mode = lucky || n % 3 ? 'fish' : 'boot';
        t = 0;
        if (lucky) S.confetti(f.x, (f.y || 0) + 1.4, f.z, ['#f4a6c4', '#f8dde4', '#f2c65c'], 10, S.heartGeo, 2);
        lucky = false;
        f.hopV = 1.4;
        if (n % 3) sfx.hop();
        else sfx.boing();
      } else if (mode !== 'bite' && t > 2.4) {
        if (mode === 'fish') plop(n % 3 === 2 ? 18 : 10);
        mode = null;
      } // the fish goes back into the water
    }
  };
}

/** The painter and her easel (the easel stands to her right). Tapped, she wipes her canvas, measures the girl with her brush
 *  and paints her portrait: a duck, in the girl's own hair and dress. The next tap she wipes it off and tries again: and it is
 *  her, just as she stands there (Oscar, 2026-12-23, liked the idea). After that three taps are a picture
 *  of her own as before; then another portrait, wrong in another way (portrait.js).
 *  One canvas, always the same size (Oscar, 2026-12-23: it grew for the portraits, "that looks very strange"). */
export function painter(S, x, z) {
  const { girl, sfx } = S,
    f = make(S, 'schilder', PEOPLE.schilder, x, z),
    ez = make(S, 'ezel', PROPS.ezel, x + 1.05, z - 0.05, 0.3);
  // her canvas, on the easel's ledge: big, for it is looked at from where the camera always is
  const TALL = 1.14,
    doek = new THREE.Mesh(
      new THREE.PlaneGeometry((TALL * 170) / 180, TALL).translate(0, TALL / 2, 0),
      new THREE.MeshStandardMaterial({ alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9 })
    );
  doek.position.set(0, (1 - 180 / ez.h) * ez.H, 0.02);
  doek.castShadow = true;
  doek.userData.tap = () => paint();
  ez.mesh.add(doek);
  let mode = null, // paint (one of her own) | look | sketch | done | oh | proud
    t = 0,
    pic = 0,
    done = 0,
    turn = 0, // whose turn: 0 a wrong portrait, 1 the right one, 2 to 4 her own picture
    tries = 0,
    shows = null; // what is on the canvas
  const put = (what, n = tries) => {
    shows = what;
    doek.material.map?.dispose();
    const c = portrait(girl.kid, { ...girl.wear }, what, n),
      m = new THREE.CanvasTexture(cutout(c.w, c.h, c.draw, PAPER, 1.4, 2));
    m.colorSpace = THREE.SRGBColorSpace;
    m.anisotropy = 4;
    doek.material.map = m;
    doek.material.needsUpdate = true;
  };
  put('blank');
  // (on the same ledge: not when she stands at the rock's foot below)
  const beside = r => near(f, girl, r) && Math.abs((girl.y || 0) - (f.y || 0)) < 1.5;
  const go = m => {
    mode = m;
    t = 0;
  };
  const paint = () => {
    if (mode) return;
    if (turn < 2) {
      go('look');
      return;
    }
    if (turn === 2) {
      put('blank');
      pic = 0;
      sfx.rustle();
    }
    go('paint');
    sfx.swish(3);
  };
  f.onTap = paint;
  ez.onTap = paint;
  const brush = tick => Math.floor(tick / 2) % 2;
  f.act = tick =>
    f.setFrame(
      mode === 'paint' || mode === 'sketch'
        ? brush(tick)
        : mode === 'proud'
          ? 3
          : mode === 'look' || mode === 'oh' || beside(3.5)
            ? 2
            : 0
    );
  return {
    f,
    state: () => ({ frame: f.frame, pic, done, turn, tries, shows, mode }),
    step({ dt }) {
      if (!mode) return;
      const on = s => t < s && t + dt >= s,
        now = { clean: on(0.35), begun: on(0.8), swish: on(0.1) || on(0.75) || on(1.4) };
      t += dt;
      if (mode === 'look') {
        // a clean canvas, and a good look at her, brush held up
        if (now.clean) {
          put('blank');
          sfx.rustle();
        }
        if (t > 1.3) go('sketch');
      } else if (mode === 'sketch') {
        if (now.swish) sfx.swish(3);
        if (now.begun) put('begun');
        if (t > 2.1) {
          ez.hopV = 1.2;
          if (turn === 0) {
            put('wrong');
            go('oh');
            if (tries % 3) sfx.boing();
            else sfx.quack();
          } else {
            put('right');
            go('proud');
            tries++;
            f.hopV = 2.4;
            sfx.chime();
            S.confetti(
              ez.x,
              (ez.y || 0) + 1.3,
              ez.z + 0.1,
              ['#e98f8f', '#f2c65c', '#9ed9cf', '#bba6ea'],
              18,
              S.heartGeo,
              2.4
            );
          }
          turn++;
        }
      } else if (mode === 'oh') {
        // (she looks from the girl to the canvas and back; the girl finds it very funny)
        f.lean = Math.sin(Math.min(t / 1.6, 1) * Math.PI * 2) * 0.06;
        if (now.begun) {
          sfx.giggle();
          if (beside(4) && !girl.walking && !S.playing()) girl.hopV = 1.4;
        }
        if (t > 1.7) {
          f.lean = 0;
          mode = null;
        }
      } else if (mode === 'paint' && t > 1.3) {
        pic++;
        put('own', pic);
        ez.hopV = 1.2;
        turn = (turn + 1) % 5;
        if (pic === 3) {
          go('proud');
          done++;
          f.hopV = 2.4;
          sfx.chime();
          S.confetti(
            ez.x,
            (ez.y || 0) + 1.3,
            ez.z + 0.1,
            ['#e98f8f', '#f2c65c', '#9ed9cf', '#bba6ea'],
            18,
            undefined,
            2.4
          );
        } else {
          mode = null;
          sfx.hop();
        }
      } else if (mode === 'proud' && t > 2.4) mode = null;
    }
  };
}

/** One performance on his doorstep, and the girls dance to it on the cobbles before him (squaredance.js). Hurrying him changes the live
 *  recording's rate gently. His arms do most of the speeding up, so the reeds never get shrill. */
const SPEEDS = [1, 1.08, 1.16, 1.25];
export function player(S, x, z, dog = null, floor = [x + 1.9, z + 1.7]) {
  const { sfx } = S,
    f = make(S, 'muzikant', PEOPLE.muzikant, x, z),
    dance = squareDance(S, ...floor);
  const notes = [0, 1, 2].map(i => {
    const n = S.figure('noot' + i, PROPS.noot);
    n.g.visible = false;
    n.fx = true;
    n.act = () => n.setFrame(i % 2);
    return { n, t: -1, side: 1 };
  });
  let mode = null, // 'ready' (her sister is on her way) | 'play' | 'wheeze' | 'fold' | 'bow'
    t = 0,
    at = 0, // the second of the tune
    plays = 0,
    next = 0,
    sent = 0,
    gear = 0,
    speed = 1,
    song = null,
    wheezes = 0,
    singer = false;
  /** she stops: at the end, or because she wants to (`to`, a place of the world) */
  function leave(to = null) {
    song?.stop();
    song = null;
    const bowed = mode === 'bow';
    if (mode && !bowed) {
      mode = 'bow';
      t = 0;
      f.hopV = 1.2;
    }
    if (S.playing() === listen) {
      S.stopPlay();
      dance.end();
      if (to) S.walkThen(...to, () => {});
    }
  }
  /** a tap while he plays: faster, faster, faster, and then he has no breath left */
  function hurry() {
    if (mode !== 'play') return;
    f.hopV = 1;
    if (++gear < SPEEDS.length) {
      speed = SPEEDS[gear];
      song?.hurry(speed);
      return;
    }
    song?.stop();
    song = null;
    mode = 'wheeze';
    t = 0;
    wheezes++;
    sfx.wheeze();
  }
  const listen = {
    rest: true,
    look: dance.look,
    // a tap on him or among the dancers hurries him; anywhere else she goes there
    touch(d, px, py) {
      const [x0, y0] = S.onScreen(f.x - 0.5, 1.5, f.z),
        [x1, y1] = S.onScreen(floor[0] + 1.6, 0, floor[1] + 0.5);
      if (px < x0 || px > x1 || py < y0 || py > y1) leave(S.groundAt(px, py));
      else hurry();
      return true;
    },
    step(dt, inp) {
      if (Math.hypot(inp.x || 0, inp.y || 0) > 0.5) return leave();
      if (inp.act) hurry();
    }
  };
  f.onTap = () => {
    if (mode || S.playing()) return;
    prepareSolo('accordion');
    S.walkThen(
      ...dance.hers(),
      () => {
        if (mode || S.playing()) return;
        dance.begin();
        S.play(listen);
        plays++;
        gear = 0;
        speed = 1;
        at = 0;
        mode = 'ready';
        t = 0;
        next = 0.25;
        callDog();
      },
      0.3
    );
  };
  function callDog() {
    if (!dog || singer || !dog.f.follows || Math.hypot(dog.f.x - f.x, dog.f.z - f.z) > 6) return;
    let sat = false;
    // (between him and his door: on his other side the fountain hides it)
    const side = 1;
    singer = dog.errand({
      name: 'howl',
      secs: 60,
      step(dt, h) {
        // beside his stool, looking up at him; until the music is over, or she has gone
        if (!mode || Math.hypot(S.girl.x - f.x, S.girl.z - f.z) > 7) return true;
        // (the postman is at that very door: until he has gone on it stays where it is)
        const p = S.shared.postbode;
        if (!sat && p && p.g.visible && Math.hypot(p.x - f.x - side * 1.05, p.z - f.z - 0.3) < 1.0) return false;
        if (!sat) {
          sat = h.run(f.x + side * 1.05, f.z + 0.3, 3, 0.12);
          return false;
        }
        h.f.face = -side;
        h.show(3);
        return false;
      },
      end() {
        singer = false;
      }
    });
  }
  f.act = tick =>
    f.setFrame(
      mode === 'play'
        ? gear === 3
          ? [4, 1, 2, 1][Math.floor(tick / 1) % 4]
          : [0, 1, 2, 1][(((Math.floor(beatAt(at) * (gear ? 4 : 2)) % 4) + 4) % 4)]
        : mode === 'wheeze'
          ? 5
          : mode === 'fold'
            ? 6
            : mode === 'bow'
              ? 3
              : mode === 'ready' && t % 1 > 0.5
                ? 1
                : 2
    );
  return {
    f,
    state: () => ({
      frame: f.frame,
      plays,
      playing: mode === 'play',
      mode,
      gear,
      speed,
      dancing: S.playing() === listen,
      at,
      heard: song?.at() ?? null,
      ...dance.state(),
      wheezes,
      notes: notes.filter(q => q.t >= 0).length
    }),
    step({ dt }) {
      for (const q of notes)
        if (q.t >= 0) {
          q.t += dt;
          const k = q.t / 1.9;
          q.n.x = f.x + q.side * (0.4 + k * 0.55) + Math.sin(q.t * 3) * 0.08;
          q.n.z = f.z + 0.06;
          q.n.floatY = q.n.y = 1.15 + k * 1.2;
          if (k >= 1) {
            q.t = -1;
            q.n.g.visible = false;
          }
        }
      f.lean = mode === 'play' && gear ? Math.sin(t * 9 * speed) * 0.018 * gear : 0;
      if (!mode) return;
      t += dt;
      // (something else has her now: a film, another island)
      if (dance.on() && S.playing() !== listen) {
        dance.end();
        if (mode !== 'bow') return leave();
      }
      if (mode === 'ready') {
        if (dance.gather(dt)) {
          mode = 'play';
          t = 0;
          song = playSolo('accordion', 'dorp');
        }
      } else if (mode === 'play') {
        // the sound leads: nobody begins before it is there. Without sound (it did not load, a test) they go by our own clock
        const heard = song?.where() ?? null,
          step = dt * speed;
        if (heard !== null) at = Math.max(at, at + step + (heard - at - step) * Math.min(1, dt * 8));
        else if (!song?.loading()) at += step;
        dance.step(dt, at);
        if (at >= LONG) {
          song = null;
          mode = 'bow';
          t = 0;
          f.hopV = 1.2;
          return;
        }
        next -= dt * speed;
        if (next <= 0) {
          next = 0.95;
          const q = notes.find(q => q.t < 0);
          if (q) {
            q.t = 0;
            q.side = sent++ % 2 ? 1 : -1;
            q.n.g.visible = true;
          }
        }
      } else if (mode === 'wheeze') {
        dance.flop(dt, t);
        // (two small puffs of dust out of the tired bellows; he looks at it a good while)
        if (t > 0.35 && t - dt <= 0.35)
          S.confetti(f.x + f.face * 0.4, f.y + 0.45, f.z + 0.12, ['#e2d6c1', '#cfc0a4'], 7, S.circleGeo, 0.9);
        if (t > 2.5) {
          mode = 'fold';
          t = 0;
          sfx.squeak();
        }
      } else if (mode === 'fold') {
        dance.flop(dt, 9);
        if (t > 1.3) leave();
      } else if (t <= 1.4) {
        if (dance.on()) dance.step(dt, (at += dt));
      } else {
        // (they stood there hand in hand while he tipped his cap)
        leave();
        mode = null;
      }
    }
  };
}

/** An animal of the island, made one that can come and listen to a musician: `c` is what its maker gave ({ f, step },
 *  or several figures in `c.figs`: the boar and her piglets). While it is asked, its own step does not run: it walks to
 *  its seat, sits there facing the music, and when the music is over it walks back to where it was and goes on with its
 *  own little life. Made once per animal, the first time it is asked */
const audiences = new WeakMap();
function audience(S, c) {
  if (audiences.has(c)) return audiences.get(c);
  const figs = c.figs || [c.f],
    own = c.step,
    speed = c.pace || 2.6;
  let seats = null,
    back = null,
    on = false,
    look = 0;
  // each walks a real way there, round things and up the steps, as she does (S.wayFor), never straight through a hill: going
  // straight they pressed into the edge of the flute player's hilltop, half hidden in it, and then squeezed through it (Oscar)
  const ways = figs.map(() => null),
    stuck = figs.map(() => 0),
    floats = figs.map(() => undefined);
  const go = (f, i, p, dt) => {
    if (Math.hypot(p[0] - f.x, p[1] - f.z) < 0.12) {
      f.walking = false;
      ways[i] = null;
      stuck[i] = 0;
      return true;
    }
    let w = ways[i];
    if (!w || w.goal !== p || (!w.pts.length && w.again <= 0)) {
      const pts = S.wayFor(f, p[0], p[1]);
      w = ways[i] = { goal: p, pts: pts.length ? pts : [p], again: 0.6 };
    }
    if (!w.pts.length) {
      w.again -= dt;
      f.walking = false;
      stuck[i] += dt;
    } // as near as it could get: it looks again in a moment
    else {
      const tgt = w.pts[0],
        dx = tgt[0] - f.x,
        dz = tgt[1] - f.z,
        d = Math.hypot(dx, dz);
      if (d < 0.1) {
        w.pts.shift();
        return false;
      }
      const sp = Math.min(d, speed * dt),
        x0 = f.x,
        z0 = f.z;
      f.walking = S.move(f, (dx / d) * sp, (dz / d) * sp) && Math.hypot(f.x - x0, f.z - z0) > sp * 0.3;
      if (Math.abs(dx) > 0.1) f.face = Math.sign(dx);
      stuck[i] = f.walking ? 0 : stuck[i] + dt;
      if (!f.walking && stuck[i] > 0.4) {
        w.pts = [];
        w.again = 0.2;
      }
    }
    if (stuck[i] > 2.5) {
      f.x = p[0];
      f.z = p[1];
      f.hopV = 3;
      stuck[i] = 0;
      ways[i] = null;
    } // no way at all (somebody in the way for good): one big hop there
    return false;
  };
  c.step = e => {
    if (!on) {
      own.call(c, e);
      return;
    }
    let all = true;
    figs.forEach((f, i) => {
      if (go(f, i, (seats || back)[i], e.dt)) {
        if (seats) f.face = Math.sign(look - f.x) || f.face;
      } else all = false;
    });
    if (!seats && all) {
      on = false;
      figs.forEach((f, i) => {
        f.floatY = floats[i];
      });
    } // home again: its own life goes on (and its own height, if it had one)
  };
  const a = {
    n: figs.length,
    figs,
    invite(ps, mx) {
      if (!on) {
        back = figs.map(f => [f.x, f.z]);
        figs.forEach((f, i) => {
          floats[i] = f.floatY;
          f.floatY = undefined;
        });
      }
      seats = ps;
      look = mx;
      on = true;
      figs.forEach(f => {
        f.lift = 0;
        f.lean = 0;
      });
    }, // (on the ground while it visits: a fixed height of its own would sink it into a hill)
    leave() {
      if (on) seats = null;
    },
    there: () => !!seats && figs.every((f, i) => Math.hypot(seats[i][0] - f.x, seats[i][1] - f.z) < 0.3)
  };
  audiences.set(c, a);
  return a;
}
/** seats in a part of a circle round (mx, mz) on the camera's side: her own seat in front, then the animals' to her left
 *  and right in turn, as wide as each one is, round to the musician's sides; a second row further out when it is full.
 *  Only where one can stand on this island (`ok`) */
function arc(mx, mz, R, sizes, ok) {
  const at = (r, a) => [mx + Math.sin(a) * r, mz + Math.cos(a) * r];
  let r = R,
    me = null;
  search: for (const dr of [0, -0.4, 0.4])
    for (const a of [0, 0.25, -0.25, 0.5, -0.5, 0.75, -0.75, 1.0, -1.0, 1.3, -1.3, 1.6, -1.6])
      if (ok(...at(R + dr, a))) {
        me = at(R + dr, a);
        break search;
      }
  if (!me) me = at(r, 0);
  const meA = Math.atan2(me[0] - mx, me[1] - mz),
    MAX = 1.75; // (round to the musician's sides, not behind: there they would hide)
  let cur = [meA - 0.42 / r, meA + 0.42 / r]; // (left and right of her)
  const out = sizes.map((w, i) => {
    for (let tries = 0; tries < 40; tries++) {
      const side = (i + tries) % 2,
        half = (w * 0.5 + 0.14) / r,
        a = side ? cur[1] + half : cur[0] - half;
      if (Math.abs(a) > MAX) {
        if (Math.abs(cur[0]) > MAX && Math.abs(cur[1]) > MAX) {
          r += 1.15;
          cur = [meA - 0.2 / r, meA + 0.2 / r];
        } else if (side) cur[1] = 9;
        else cur[0] = -9;
        continue;
      }
      if (side) cur[1] = a + half;
      else cur[0] = a - half;
      for (const dr of [0, -0.35, 0.4]) {
        const p = at(r + dr, a);
        if (ok(...p)) return p;
      }
    }
    return at(r + 1.2, 0);
  });
  return { me, seats: out };
}

/** seats all round the rim of a round patch of lawn (centre cx, cz, half its width rx, half its depth rz, in the world's
 *  measure): her own in front, then the others to her left and right in turn, as wide as each one is, round to the back,
 *  where a gap is left behind the musician (there they would hide). Closer together when they do not all fit. Oscar, at the
 *  harpist: "we sit down but not on the patch he's on but outside it. make us and the animals form like a circle on the
 *  outer rim of the patch" */
function rimArc(cx, cz, rx, rz, sizes, ok, gap = 1.3) {
  const K = 0.78, // (on the lawn, a little in from its edge)
    N = 360,
    len = [0];
  // the length along the rim from the front (a = 0, towards the camera) to the back (a = pi), on either side
  for (let i = 1; i <= N; i++) {
    const a0 = (Math.PI * (i - 1)) / N,
      a1 = (Math.PI * i) / N;
    len.push(len[i - 1] + Math.hypot((Math.sin(a1) - Math.sin(a0)) * rx * K, (Math.cos(a1) - Math.cos(a0)) * rz * K));
  }
  const half = len[N] - gap / 2,
    at = (sAlong, k = K) => {
      const d = Math.abs(sAlong);
      let i = 1;
      while (i < N && len[i] < d) i++;
      const a = ((i - 1 + (d - len[i - 1]) / (len[i] - len[i - 1] || 1)) * Math.PI) / N,
        side = sAlong < 0 ? -1 : 1;
      return [cx + side * Math.sin(a) * rx * k, cz + Math.cos(a) * rz * k];
    };
  const pad = 0.14,
    need = 0.84 + sizes.reduce((n, w) => n + w + 2 * pad, 0),
    f = Math.min(1, (2 * half) / need);
  const place = sAlong => {
    for (const k of [K, K - 0.1, K + 0.1, K - 0.2]) {
      const p = at(sAlong, k);
      if (ok(...p)) return p;
    }
    return at(sAlong);
  };
  const me = place(0);
  let cur = [-0.42 * f, 0.42 * f];
  const seats = sizes.map((w, i) => {
    const side = i % 2,
      h = (w * 0.5 + pad) * f,
      sAlong = side ? cur[1] + h : cur[0] - h;
    if (side) cur[1] = sAlong + h;
    else cur[0] = sAlong - h;
    return place(Math.max(-half, Math.min(half, sAlong)));
  });
  return { me, seats };
}

/** A musician (the guitar on the beach, the harp in the forest, the flute on the meadow, the herald at the castle). Silent
 *  until tapped; a tap and she walks over and sits down in front to listen, and the music goes on and on (a run every
 *  `loop` seconds) until she moves: the stick, a key, a touch anywhere, ✕ (Oscar: "all the musicians should just play
 *  until we move"). Meanwhile the animals of the island (`o.guests()`) come and sit in a part of a circle round the
 *  musician, facing the music (Oscar: "the animals of the area should gather in a (part of a) circle around the
 *  musician"), and go home when it ends; the first time they are all there, a coin. Frames: `o.play` while playing (taking
 *  turns), `o.end` (a bow, a wave) at the end, `o.rest` otherwise; notes float up from `o.from` ([dx, dy] from the card's
 *  middle bottom); `o.sound` makes one run of music; `o.lift` seats them on something */
export function musician(S, name, spec, note, x, z, o) {
  const f = make(S, name, spec, x, z, o.solid ?? 0.34);
  if (o.lift) f.lift = o.lift;
  if (o.face) f.face = o.face;
  if (o.sink) f.sink = o.sink;
  const notes = [0, 1, 2].map(i => {
    const n = S.figure(name + 'noot' + i, note);
    n.g.visible = false;
    n.act = () => n.setFrame(i % 2);
    return { n, t: -1, side: 1 };
  });
  const from = o.from || [0.3, 1.1],
    loop = o.loop || 4.6,
    reward = o.reward || (name === 'harpist' ? 'harp' : 'luister-' + name);
  let tune = null,
    mode = null,
    t = 0,
    plays = 0,
    next = 0,
    sent = 0,
    sit = null,
    st = 0,
    again = 0,
    listens = 0,
    cheered = false,
    guests = [],
    seat = null,
    gigging = false,
    uniSeat = null;
  const ok = (px, pz) => {
    const h = S.heightAt(px, pz);
    return (
      h !== null &&
      Math.abs(h - (f.y || 0)) < 0.3 &&
      S.land(px, pz) &&
      S.free(px, pz, h) &&
      Math.hypot(px - f.x, pz - f.z) > 1.0
    );
  }; // (on the musician's own level: the flute's hilltop, not below it)
  const gather = () => {
    // who comes, and where everybody sits
    guests = (o.guests ? o.guests() : [])
      .filter(c => c && c.f && c.f !== f && !c.f.away && !c.f.perched && c.f.g.visible)
      .map(c => audience(S, c));
    // the small ones nearest her in the middle, the big ones (the deer, the sheep) at the ends; the ring as wide as they need
    const who = guests.flatMap(a => a.figs.map((q, j) => ({ a, j, w: q.W || 0.8 }))).sort((p, q) => p.w - q.w);
    // (on a patch of lawn of the musician's own, `o.rim`: all round its rim, her unicorn too, the biggest, nearest the back)
    const u = S.uni,
      uniToo = !!o.rim && u && !u.away,
      R = o.ring || Math.min(3.0, Math.max(1.9, (who.reduce((n, q) => n + q.w + 0.28, 0) + 0.84) / 3.3)),
      sizes = who.map(q => q.w).concat(uniToo ? [u.W || 1.2] : []),
      { me, seats } = o.rim
        ? rimArc(...S.at([o.rim[0], o.rim[1]]), o.rim[2], o.rim[3], sizes, ok)
        : arc(f.x, f.z, R, sizes, ok);
    seat = o.seat ? S.at(o.seat) : me;
    for (const a of guests) a.seats = [];
    who.forEach((q, i) => {
      q.a.seats[q.j] = seats[i];
    });
    uniSeat = uniToo ? seats[who.length] : null;
    if (o.rim) return;
    // her own unicorn: it is big, so it stands at the back, beside and behind the musician, where it hides nobody
    const near = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1.1;
    search: for (const r of [1.5, 2.0, 2.6])
      for (const a of [2.3, -2.3, 2.7, -2.7, 1.95, -1.95]) {
        const p = [f.x + Math.sin(a) * r, f.z + Math.cos(a) * r];
        if (ok(...p) && !seats.some(q => near(p, q))) {
          uniSeat = p;
          break search;
        }
      }
  };
  const listen = {
    rest: true,
    look: [0, 0],
    step(dt, inp) {
      const { girl, sfx } = S;
      st += dt;
      if (sit === 'on') {
        const k = Math.min(1, st / 0.3);
        girl.x = seat[0];
        girl.z = seat[1];
        girl.lift = Math.sin(k * Math.PI) * 0.25;
        girl.poseName = k > 0.5 ? 'sit' : null;
        girl.view = 'side';
        girl.face = Math.sign(f.x - seat[0]) || 1;
        if (k >= 1) {
          sit = 'sit';
          st = 0;
          listens++;
          cheered = false;
          sfx.hop();
          for (const a of guests) a.invite(a.seats, f.x);
          mode = 'play';
          t = 0;
          next = 0.25;
          plays++;
          tune = o.sound();
          again = Math.max(loop, ((tune && tune.dur) || 0) + 1.2);
        }
        return;
      }
      if (sit === 'sit') {
        girl.lift = 0;
        girl.poseName = 'sit';
        const u = S.uni;
        if (uniSeat && u && !u.away) {
          u.busy = true;
          const dx = uniSeat[0] - u.x,
            dz = uniSeat[1] - u.z,
            d = Math.hypot(dx, dz);
          if (d > 0.1) {
            const sp = Math.min(d, 2.6 * dt);
            if (!S.move(u, (dx / d) * sp, (dz / d) * sp)) {
              u.x += (dx / d) * sp;
              u.z += (dz / d) * sp;
            }
            u.walking = true;
            u.face = Math.sign(dx) || u.face;
          } else {
            u.walking = false;
            u.face = Math.sign(f.x - u.x) || u.face;
          }
        } // (stopPlay lets it go again)
        if (!cheered && guests.length && guests.every(a => a.there())) {
          cheered = true;
          S.coins.reward(reward, f.x, (f.y || 0) + 1.6, f.z);
          S.confetti(f.x, (f.y || 0) + 1.4, f.z, ['#f4a6c4', '#f8dde4', '#f2c65c'], 10, undefined, 2);
        } // everybody is here
        if ((o.once && tune?.done) || (st > 0.4 && (inp.act || inp.x || inp.y))) {
          sit = 'off';
          st = 0;
          if (tune && tune.stop) tune.stop();
          tune = null;
          for (const a of guests) a.leave();
          mode = 'end';
          t = 0;
          f.hopV = 1.2;
        }
        return;
      } // she moves: the music ends
      const k = Math.min(1, st / 0.28);
      girl.lift = Math.sin(k * Math.PI) * 0.2;
      girl.poseName = null;
      if (k >= 1) {
        girl.lift = 0;
        sit = null;
        S.stopPlay();
      }
    }
  };
  const hear = () => {
    if (S.playing() || sit || mode === 'play') return;
    gather();
    listen.look = [f.x, (f.z + seat[1]) / 2];
    S.walkThen(
      seat[0],
      seat[1],
      () => {
        if (S.playing() || sit) return;
        sit = 'on';
        st = 0;
        S.play(listen);
      },
      0.8
    );
  };
  f.onTap = hear;
  f.act = tick =>
    f.setFrame(mode === 'play' ? o.play[Math.floor(tick / 3) % o.play.length] : mode === 'end' ? o.end : o.rest);
  return {
    f,
    /** she comes, sits down (on `o.seat`, or in the ring round the music) and listens: what a tap does, unless the island gives the tap
     *  another meaning */
    hear,
    /** play `song` without her sitting down to listen: in a film (cakefeast.js) or for a dance (beachclub.js); 'rest': he stops a
     *  moment, null: it is over, 'bow': it is over, and the last drawing is `o.end`. `speed`, `from`: as in S.sfx.song. Or `song` is a
     *  recording that plays already (music.js: playSolo): stopping it is then all there is to do here */
    gig(song, inst = 'flute', speed = 1, from = 0) {
      if (tune && tune.stop) tune.stop(gigging && song ? 0.08 : undefined);
      gigging = !!song && song !== 'rest' && song !== 'bow';
      tune = !gigging ? null : song.stop ? song : S.sfx.song(song, inst, speed, from);
      mode = gigging ? 'play' : song === 'bow' ? 'end' : null;
      t = 0;
      next = 0.2;
      return tune;
    },
    state: () => ({
      frame: f.frame,
      plays,
      playing: mode === 'play',
      notes: notes.filter(q => q.t >= 0).length,
      sitting: sit === 'sit',
      listens,
      guests: guests.filter(a => a.there()).length,
      invited: guests.reduce((n, a) => n + a.n, 0),
      seats: guests.flatMap(a => a.seats || []),
      seat,
      who: guests.flatMap(a => a.figs.map(q => [q.name, +q.x.toFixed(1), +q.z.toFixed(1)]))
    }),
    step({ dt }) {
      for (const q of notes) {
        // (a note that has just gone rests a frame, or it is seen to jump back to the flute)
        q.gone = false;
        if (q.t >= 0) {
          q.t += dt;
          const k = q.t / 1.9;
          q.n.x = f.x + f.face * from[0] + q.side * k * 0.5 + Math.sin(q.t * 3) * 0.08;
          q.n.z = f.z + 0.06;
          q.n.floatY = q.n.y = (f.y || 0) + (f.lift || 0) + from[1] + k * 1.2;
          if (k >= 1) {
            q.t = -1;
            q.n.g.visible = false;
            q.gone = true;
          }
        }
      }
      if (!mode) return;
      t += dt;
      if (mode === 'play') {
        next -= dt;
        if (next <= 0) {
          next = 0.95;
          const q = notes.find(q => q.t < 0 && !q.gone);
          if (q) {
            q.t = 0;
            q.side = sent++ % 2 ? 1 : -1;
            q.n.g.visible = true;
          }
        }
        if (sit === 'sit' && !o.once) {
          again -= dt;
          if (again <= 0) {
            plays++;
            tune = o.sound();
            again = Math.max(loop, ((tune && tune.dur) || 0) + 1.2);
          }
        } else if (sit === null && !gigging) {
          mode = 'end';
          t = 0;
        }
      } // (the song again, after a breath)
      else if (t > 1.4) mode = null;
    }
  };
}

/* ---------------- the witch of the forest ---------------- */
/** A kind little witch, stirring a pot (Oscar: "dont make her look too scary ... a story element to be able to progress to
 *  the meadow"). The pot stands at her right (x, z is where she stands).
 *    before the egg is found   she is not there: only her pot, cold (a tap: it wobbles)
 *    the egg behind her        the first time she comes near, a little film (Oscar, 2026-11-29: "encountering her should
 *                              have some special cinematic elements to it to make it feel different from interaction with
 *                              other characters ... then she should have thinking bubbles for the items we need one by
 *                              one"): dark bars slide in, the camera looks off to the west, she flies in from there on her
 *                              broom, swoops over the clearing and lands beside her pot, the cold pot lights itself and
 *                              bubbles while notes rise. She is glad to see the egg, and then thinks, one
 *                              bubble at a time, of what her shrinking potion wants, each thing beside who has it: the red
 *                              mushroom (the boar piglets), the tiniest acorn (the squirrel), grandma's smallest button
 *                              (potion.js WISH). Only from then on can they be found (S.gear.metWitch, saved first)
 *    coming back later         she hops and shows what is still missing, each as a card above the pot (a tap does too)
 *    all three in her row      she beckons; a tap and she walks up, the camera comes close, and one by one each thing flies
 *                              from her into the pot: a splash
 *    all three in              she stirs hard, the pot boils over in stars. Then she shows what it does (Oscar: "when the
 *                              poiton is done. let the witch put her hat on the ground. then she pours some over it and it
 *                              becomes small. then show her thinking about the pumpkin"): she takes off her hat and puts it
 *                              on the ground, tips the bottle over it, pink drops, and the hat shrinks to a thimble; then a
 *                              thought bubble over her: the big pumpkin. She pops the little hat on (it stays small a
 *                              while) and the potion flies to her: it is hers (S.gear.potion)
 *  The potion shrinks the giant pumpkin on the bridge to the meadow (pumpkin.js, set-dorp.js). */
/** the witch's pot cut from paper: 1 drawing unit is 1/200 of the pot's own measure. It is two cards, so she stirs in it
 *  and not behind it (Oscar, 2026-12-22): POTBACK, behind her, is the far half of the rim and the dark inside; POTCARD, in
 *  front, is the belly and the near half of the rim. Her spoon goes down between them. The brew is green and stands a
 *  little under the rim; its near half is on the front card, so the spoon goes into the middle of it */
const BREW = '#86bd8c',
  BREW_Y = 35;
const POTBACK = {
  w: 200,
  h: 190,
  draw(g) {
    cPiece(g, '#6f5a80', cE(100, 30, 84, 24), 0.8);
    cInk(g, '#4a3a5c', cE(100, 32, 72, 18));
    cInk(g, BREW, cE(100, BREW_Y, 69, 14.5));
    cInk(g, '#a9d3a4', cE(112, BREW_Y - 7, 30, 3));
  }
};
const POTCARD = {
  w: 200,
  h: 190,
  draw(g) {
    // three stubby legs, then the belly, widest a little below the middle, drawing in to the rim
    for (const [x0, x1] of [
      [62, 54],
      [100, 100],
      [138, 146]
    ])
      cPiece(
        g,
        '#5e4a6e',
        cP([
          [x0 - 9, 168],
          [x0 + 9, 168],
          [x1 + 6, 184],
          [x1 - 6, 184]
        ]),
        0.5
      );
    // the belly's top is the near half of the rim
    const half = (rx, ry, cy, way) =>
      [...Array(13)].map((_, k) => {
        const a = (way > 0 ? k : 12 - k) * (Math.PI / 12);
        return [100 + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      });
    cPiece(
      g,
      '#8a6f9c',
      cP([...half(84, 24, 30, 1), [10, 80], [22, 128], [56, 168], [144, 168], [178, 128], [190, 80]]),
      1
    );
    // the lit side, printed on, and a darker belly underneath
    cInk(g, 'rgba(60,40,70,.22)', cE(100, 150, 70, 16));
    cInk(g, 'rgba(255,245,255,.22)', cE(60, 82, 15, 27, -0.3));
    // the near half of the brew, before the spoon
    cInk(g, BREW, cP([...half(69, 14.5, BREW_Y, 1)]));
    // the near half of the rim: a band of darker card
    cPiece(g, '#6f5a80', cP([...half(84, 24, 30, 1), ...half(72, 18, 32, -1)]), 0.8);
  }
};
export function witch(S, x, z, house = null) {
  // the pot stands beside her, under the bowl of her spoon: its near side hides the bowl, its rim stays clear of her dress.
  // It keeps to the plane of her card (potStand below), whichever way the camera looks: her card stands between its halves
  const POT = 0.75,
    POT_TOP = 0.7 * POT, // (its size, and the height of its rim and brew)
    POT_OFF = 0.53, // (how far beside her its middle is)
    POT_Z = 0.07; // (how far the pot's front stands before her card)
  const { girl, sfx } = S,
    f = make(S, 'heks', STORY.heks, x, z, 0),
    [px, pz] = [x + POT_OFF, z];
  let [wpx, wpz] = S.at([px, pz]);
  // the pot: round and plum-coloured on three little legs over a paper fire; what is in it shows on top
  const pot = new THREE.Group();
  pot.position.set(px, f.y || 0, pz);
  pot.scale.setScalar(POT);
  pot.userData.live = true;
  S.root.add(pot); // (live: it wobbles, and its fire goes out)
  // (a flat card cut from paper, turned to the camera like her, Oscar, 2026-12-01: "the witches pot should be flat paper i
  // dont like it currently"): a plum belly on three stubby legs with a dark rim band, standing a little in front of her so
  // its front hides her spoon's bowl
  const potCard = partCard(POTCARD, 0.95);
  // (a squat pot on its three legs: the rim lies under her hands, so the spoon is seen going in)
  const SQUAT = 0.86;
  potCard.scale.y = SQUAT;
  potCard.position.set(0, 0, POT_Z);
  pot.add(potCard);
  // (just behind her; lowered by what the camera's downward look would lift it above the front half)
  const potBack = partCard(POTBACK, 0.95);
  potBack.scale.y = SQUAT;
  potBack.position.set(0, -0.04, -0.06);
  potBack.castShadow = false;
  pot.add(potBack);
  // bubbles that swell and pop on the brew while the fire burns
  const bubbles = [-0.17, 0.02, 0.2].map((bx, i) => {
    const m = new THREE.Mesh(new THREE.CircleGeometry(0.045, 14), paper(i % 2 ? '#c9e6bd' : '#a9d3a4'));
    m.position.set(bx, SQUAT * (0.95 - (0.95 * (BREW_Y - 4)) / 190), i % 2 ? -0.045 : POT_Z + 0.01);
    m.userData.live = true;
    pot.add(m);
    return m;
  });
  const fire = new THREE.Group();
  fire.userData.live = true;
  pot.add(fire); // (the fire burns only while she is there)
  for (const [dx, c, h] of [
    [-0.14, '#f2b56b', 0.26],
    [0.02, '#f2d86b', 0.34],
    [0.16, '#e98f8f', 0.22]
  ]) {
    const fl = card(
      [
        [-0.09, 0],
        [-0.06, h * 0.5],
        [0, h],
        [0.06, h * 0.5],
        [0.09, 0]
      ],
      0.02,
      paper(c, { side: THREE.DoubleSide, extra: { emissive: c, emissiveIntensity: 0.5 } })
    );
    fl.position.set(dx, 0, POT_Z + 0.06);
    fire.add(fl);
  }
  S.glue(pot);
  S.solid({ x: px, z: pz, r: 0.5 * POT + 0.05 });
  const COLS = ['#bfe9c9', '#f6e3a0', '#f8c6d8', '#f4a6c4'],
    have = { paddenstoel: false, wantje: false, knoop: false };
  // the wish cards: what her shrinking potion wants (potion.js)
  const wishes = Object.fromEntries(Object.keys(have).map(k => [k, S.figure('heks' + k, BITS[k])]));
  for (const w of Object.values(wishes)) {
    w.g.visible = false;
    w.thing = true;
    w.z = wpz + 0.08;
  }
  wishes.paddenstoel.g.scale.setScalar(1.5);
  wishes.wantje.g.scale.setScalar(2.6);
  wishes.knoop.g.scale.setScalar(2.8);
  let feed = [],
    feedT = 0,
    tiny = 0; // what goes into the pot next, from her row; how long her hat stays small
  // her show of what the potion does: her hat on the ground, the bottle tipped over it, and her thought of the pumpkin
  const hatF = S.figure('heks-hoed', STORY.hoed),
    showBottle = S.figure('heks-fles', STORY.drankje),
    think = bubbleOver(S, 'gedachte-pompoen', THOUGHTS.pompoen, 0, 1.2);
  // the camera comes close while she shows it, so the hat, the drops and her thought are seen
  const showToy = {
    cinema: true,
    look: [0, 0],
    rate: 1.2,
    shot: {
      yaw: -0.4,
      span: 5.2,
      tall: 4,
      rise: 0.42,
      riseTall: 0.5,
      ly: 0.75,
      fx: 1,
      fz: 1,
      lag: 1,
      dof: 0.7,
      range: 2.2
    },
    step() {}
  };
  for (const q of [hatF, showBottle]) {
    q.g.visible = false;
    q.thing = true;
  }
  hatF.g.scale.setScalar(1.6);
  showBottle.g.scale.setScalar(2);
  let tip = 0;
  showBottle.act = () => {
    showBottle.setFrame(tip ? 2 : 1);
    showBottle.tilt = tip;
  };
  const stream = pourer(S, showBottle);
  // (left of her as the camera sees it, so the bottle over it is not before her face)
  const HAT_AT = S.at([x - 0.9, z + 0.21]);
  const present = gift(S, 'drankje', STORY.drankje);
  // her second brew, once the unicorn has hatched: wings, from three feathers (the owl's, the gull's, the peacock's)
  const featherWish = Object.fromEntries(
    ['uil', 'meeuw', 'papegaai'].map(b => {
      const w = S.figure('heksveer-' + b, THINGS['veer-' + b]);
      w.g.visible = false;
      w.thing = true;
      w.z = wpz + 0.08;
      w.g.scale.setScalar(1.9);
      return [b, w];
    })
  );
  let wingWish = false,
    wingsMade = 0,
    tries = 0;
  // her try with the parrot's feather alone (Oscar, 2026-11-30: "then she needs to instruct us to get more things/feathers"):
  // in it goes, the pot boils, and the baby gets ONE little wing: it flaps, goes round in circles, and plops down. She laughs,
  // the feather comes back out, and in the steam she shows the two still missing: the gull's and the owl's
  const mamaThought = bubbleOver(S, 'try-mama', MAMA_GAP, 0, 1.25),
    plopThought = bubbleOver(S, 'try-plop', BABY_PLOP, 0, 1.2),
    TRY_SIS = {};
  const tryToy = {
    cinema: true,
    look: [0, 0],
    rate: 1,
    shot: {
      yaw: -0.4,
      span: 6.6,
      tall: 4.6,
      rise: 0.42,
      riseTall: 0.5,
      ly: 0.8,
      fx: 1,
      fz: 1,
      lag: 1,
      min: 3.5,
      dof: 0.7,
      range: 2.8
    },
    step() {}
  };
  const tryFeather = S.figure('heks-in-veer', THINGS['veer-papegaai']);
  tryFeather.g.visible = false;
  tryFeather.thing = true;
  tryFeather.g.scale.setScalar(1.9);
  // in the steam, over each missing feather, its bird: the gull and the owl (so the kids know whose)
  const steamBirds = {
    meeuw: S.figure('heksvogel-meeuw', ANIMALS2.meeuw),
    uil: S.figure('heksvogel-uil', ANIMALS.uil)
  };
  for (const b of Object.values(steamBirds)) {
    b.g.visible = false;
    b.thing = true;
    b.z = wpz + 0.06;
    b.g.scale.setScalar(0.85);
  }
  const steamBirdsOn = () => S.gear.wingTry && !S.gear.wings;
  const wantsTry = () =>
    S.hatched() && !S.gear.wings && !S.gear.wingTry && S.feathers.have().includes('papegaai') && !S.feathers.all();
  const startTry = () => {
    mode = 'try';
    t = 0;
    show = 0;
    tries++;
    tryToy.look = [wpx + 0.35, wpz + 0.7];
    // (every shot so wide and so low that the unicorn, who stands in front, is whole in it above the lower bar)
    tryToy.shot.span = 8.4;
    tryToy.shot.ly = 0.5;
    S.play(tryToy);
    f.hopV = 2;
    sfx.hello();
  };
  // the try's beats after her think (the girls' clouds and her pondering cloud come first, as before)
  const TRY = { aha: 10.8, ask: 11.6, give: 14.8, wings: 18.4, poof: 27.2, birds: 29.2 };
  TRY.end = TRY.birds + 2 * 3.4 + 0.4;
  // where the baby stands for both films: on the witch's left, past her broom, in the open, where no pine stands between her
  // and the camera (Oscar, 2026-12-02: on the girls' right she was "partly behind ... a tree")
  const BABY_AT = S.at([x - 1.23, z + 0.35]);
  // she and her baby step to where it can all be seen (the baby trots round in front of everybody to the witch's left)
  const stand = dt => {
    const dx = STAND[0] - girl.x,
      dz = STAND[1] - girl.z,
      d = Math.hypot(dx, dz);
    if (t < 3 && d > 0.08) {
      const st = Math.min(d, 2.2 * dt);
      S.move(girl, (dx / d) * st, (dz / d) * st);
      girl.walking = true;
      girl.face = dx > 0.02 ? 1 : dx < -0.02 ? -1 : girl.face;
    } else if (t < 3.2) {
      girl.walking = false;
      girl.face = -1;
    }
    const uni = S.uni;
    if (uni.away) return;
    uni.busy = true;
    if (t < 4) {
      const ux = BABY_AT[0] - uni.x,
        uz = BABY_AT[1] - uni.z,
        ud = Math.hypot(ux, uz);
      // (round the front: while she is to the right of the pot she keeps well in front of it)
      const tz = uni.x > wpx - 0.6 ? Math.max(BABY_AT[1], wpz + 1.9) : BABY_AT[1],
        vx = BABY_AT[0] - uni.x,
        vz = tz - uni.z,
        vd = Math.hypot(vx, vz);
      if (ud > 0.06 && vd > 0.001) {
        const st = Math.min(vd, 2.8 * dt);
        uni.x += (vx / vd) * st;
        uni.z += (vz / vd) * st;
        uni.walking = true;
        uni.face = vx > 0.02 ? 1 : vx < -0.02 ? -1 : uni.face;
      } else {
        uni.walking = false;
        uni.face = 1;
      }
    }
  };
  let flyFrom = null;
  const askThought = bubbleOver(S, 'heks-vraagt-veer', FEATHER_ASK, 0, 1.0),
    owlThought = bubbleOver(S, 'heks-denkt-uil', birdFeather('uil', ANIMALS.uil, '#3e4a7a', '#55608e'), 0, 1.15),
    gullThought = bubbleOver(
      S,
      'heks-denkt-meeuw',
      birdFeather('meeuw', ANIMALS2.meeuw, '#9fcbe8', '#7fb3d6'),
      0,
      1.15
    );
  const redSteam = steamOf(S, 'heks-stoom-rood', ['#f0a39b', '#a9c4ec', '#f4dc8a', '#f6c6d6']),
    pearlSteam = steamOf(S, 'heks-stoom-parel', ['#e9def8', '#fbf7ee', '#f6d9e4', '#d6ecf4', '#f7ecc4'], 12);
  const flying = (name, spec) => {
    const w = S.figure(name, spec);
    w.thing = true;
    w.g.visible = false;
    return w;
  };
  const redWings = flying('heks-vleugels-rood', wingsCard('#5B8FD0', '#D8574F')),
    goodWings = flying('heks-vleugels-goed', wingsCard('#BBA6EA', '#FFFDF8'));
  /** wings that rise out of the steam from `at` (1.2 s, growing), hang there a moment, and fly onto her back (to at + 2.4) */
  const flyWings = (w, at, uni) => {
    if (t < at || t >= at + 2.4 || uni.away) {
      w.g.visible = false;
      w.rang = t >= at;
      return;
    }
    const top = y0now() + POT_TOP;
    w.g.visible = true;
    w.face = 1;
    if (t < at + 1.4) {
      const k = Math.min(1, (t - at) / 1.2);
      w.x = wpx;
      w.z = wpz + 0.2;
      w.floatY = w.y = top + k * 1.0 + Math.sin(t * 5) * 0.04;
      w.g.scale.setScalar(0.3 + k * 0.9);
      if (!w.rang) {
        w.rang = true;
        sfx.chime();
      }
    } else {
      const k = (t - at - 1.4) / 1.0,
        e = k * k * (3 - 2 * k);
      w.x = wpx + (uni.x - wpx) * e;
      w.z = wpz + 0.2 + (uni.z + 0.05 - wpz - 0.2) * e;
      w.floatY = w.y = top + 1.0 + ((uni.y || 0) + uni.H * 0.55 - top - 1.0) * e + Math.sin(k * Math.PI) * 0.5;
      w.g.scale.setScalar(1.2 - e * 0.5);
      if (Math.random() < 0.15) S.confetti(w.x, w.y + 0.1, w.z, ['#fff3c4', '#fbf7ee'], 1, S.starGeo, 0.3);
    }
  };
  // the birds still to visit, each in a bubble over her with its feather, one after the other (from `at`)
  const birdsMissing = () => ['uil', 'meeuw'].filter(b => !S.feathers.have().includes(b));
  const birdLen = () => birdsMissing().length * 3.4 + 0.4;
  const birdThoughts = (at, first = false) => {
    if (first) {
      birdOrder = birdsMissing();
      birdShown = 0;
    }
    birdOrder.forEach((b, i) => {
      if (t >= at + i * 3.4 && !(birdShown & (1 << i))) {
        birdShown |= 1 << i;
        (b === 'uil' ? owlThought : gullThought).show(3.1, f, 1.5, 1);
        f.hopV = 1.2;
      }
    });
  };
  let birdOrder = [],
    birdShown = 0;
  const y0now = () => S.heightAt(f.x, f.z) ?? 0;
  const startBirds = () => {
    mode = 'birds';
    t = 0;
    birdShown = 0;
    birdOrder = birdsMissing();
    f.face = Math.sign(girl.x - f.x) || 1;
    asks++;
    sfx.hello();
  };
  // the good wings (all three feathers): a film of its own
  const WINGS_T = { feathers: 2.4, stir: 6.0, wings: 8.6 };
  // (after the try-out flap: a glad moment, then she walks over to her unicorn and climbs on, each beat its own time)
  WINGS_T.end = WINGS_T.wings + 3.2 + 2.2 + 3.6;
  const wingToy = {
    cinema: true,
    look: [0, 0],
    rate: 1,
    shot: { ...tryToy.shot },
    step() {}
  };
  const startWings = () => {
    mode = 'wings';
    t = 0;
    show = 0;
    wingToy.look = [wpx + 0.35, wpz + 0.7];
    wingToy.shot.span = 6.6;
    wingToy.shot.ly = 0.9;
    S.play(wingToy);
    f.hopV = 2;
    f.face = 1;
    sfx.hello();
  };
  // the first meeting (a little film), her thought bubbles one by one, and the cards that fly into the pot
  const ORDER = ['paddenstoel', 'wantje', 'knoop'],
    home = [f.x, f.z];
  const wishBub = Object.fromEntries(ORDER.map(k => [k, bubbleOver(S, 'heks-wens-' + k, WISH[k], 0, 1.9)]));
  // the meeting's new parts (Oscar, 2026-11-30): she flies in on her broom; both girls think of the giant pumpkin; she gasps,
  // thinks hard ("..." in a cloud, bubble.js), and has her aha; only then her three wishes. Never rushed: every beat has its
  // own time
  const broom = broomFor(S, f),
    // (before each aha she thinks hard: "..." in her cloud, the dots coming and going, bubble.js)
    ponder = bubbleOver(S, 'heks-denkt', THOUGHTS.dots, 0, 1.1, true),
    MEET_SIS = {};
  // a tap on her broom where it leans: it goes up for a little circle
  broom.fig.onTap = () => {
    if (!S.playing() && !mode && !broom.flying() && broom.hop()) sfx.whoosh();
  };
  const girlPumpkin = bubbleOver(S, 'meet-pompoen-zij', THOUGHTS.pompoen, 0, 1.2),
    sisPumpkin = bubbleOver(S, 'meet-pompoen-zus', THOUGHTS.pompoen, 0, 1.2);
  const SIS = [wpx + 1.75, wpz + 1.15]; // where her sister stands: beside her, a little further from the pot
  const meetToy = {
    cinema: true,
    look: [0, 0],
    rate: 0.8,
    shot: {
      yaw: -0.4,
      span: 5.8,
      tall: 4.4,
      // (over the tips of the pines in front, and into the pot)
      rise: 0.4,
      riseTall: 0.5,
      ly: 0.95,
      fx: 1,
      fz: 1,
      lag: 1,
      dof: 0.7,
      range: 2.6
    },
    step() {}
  };
  const flyers = Object.fromEntries(
    ORDER.map(k => {
      const c = S.figure('heks-in-' + k, BITS[k]);
      c.g.visible = false;
      c.thing = true;
      return [k, c];
    })
  );
  flyers.paddenstoel.g.scale.setScalar(1.5);
  flyers.wantje.g.scale.setScalar(2.6);
  flyers.knoop.g.scale.setScalar(2.8);
  const RISE = [440, 523, 659, 784, 880, 1047];
  const base = S.heightAt(f.x, f.z) ?? 0; // (her ground: while she jumps out of the pot her own y is up in the air)   // the notes that rise out of the pot as it wakes
  let away = false,
    beckon = 0;
  const STAND = [wpx + 0.95, wpz + 1.0]; // where she stands to watch, and to give: in front of the pot, on the house's side, so the camera sees her, the pot and the witch
  let hints = [],
    mode = null,
    t = 0,
    show = 0,
    asks = 0,
    made = false,
    here = false,
    jig = 0;
  const egg = () => S.quest.stage !== 'zoek' && S.quest.stage !== 'dream';
  const meet = () => {
    // the first time: saved first, then the film plays (mode 'meet' in step)
    S.gear.metWitch = true;
    S.save();
    mode = 'meet';
    t = 0;
    show = 0;
    // (first the camera stays with her as she walks up and stops; at 1.8 s it glides off to the west, over the clearing:
    // something is coming from there)
    meetToy.look = [STAND[0] - 0.4, STAND[1]];
    meetToy.shot.span = 8.6;
    meetToy.shot.ly = 1.1;
    S.play(meetToy);
  };
  const settle = () => {
    here = true;
    S.solid({ x, z, r: 0.34 });
    broom.lean(home[0] - 1.75, home[1] + 0.12);
  }; // (her broom leans beside her while she is on foot)   // (she is simply there: met before, or the potion made)
  const count = () => Object.values(have).filter(Boolean).length;
  const put = kind => {
    have[kind] = true;
    f.hopV = 1.6;
    sfx.splash();
    S.confetti(wpx, (f.y || 0) + POT_TOP + 0.2, wpz, [COLS[count()], '#fbf7ee'], 14, S.starGeo, 2.2);
    if (count() === 3) {
      mode = 'brew';
      t = 0;
      show = 0;
    } else {
      mode = 'glad';
      t = 0;
    }
  };
  /** in they go from her row, one by one */
  const ready = () => {
    const mine = S.bits.have().filter(k => k in have && !have[k]);
    return mine.length && mine.length + count() >= 3 ? mine : null;
  }; // (only when all three are found: until then she shows the ones still missing)
  const feedPot = () => {
    const mine = ready();
    if (!mine) return false;
    mode = 'give';
    t = 0;
    S.walkThen(
      STAND[0],
      STAND[1],
      () => {
        if (mode !== 'give') return;
        girl.face = -1;
        f.face = 1;
        feed = mine;
        feedT = -0.5;
        S.bits.use();
        showToy.look = [wpx - 0.45, wpz + 0.4];
        showToy.shot.span = 5.6;
        S.play(showToy);
        sfx.hello();
      },
      1.2
    );
    return true;
  };
  f.onGift = () => {
    if (!here || ['meet', 'give', 'brew', 'hat', 'pourhat', 'think'].includes(mode)) return false;
    mode = 'glad';
    t = 0;
    return true;
  };
  const tap = () => {
    if (S.playing() || ['brew', 'meet', 'give'].includes(mode)) return;
    if (!here) {
      jig = 1;
      sfx.click();
      return;
    } // only her cold pot: it wobbles
    if (made || S.gear.potion) {
      if (wantsTry()) {
        startTry();
        return;
      }
      if (S.hatched() && !S.gear.wings) {
        if (S.feathers.all()) startWings();
        else if (S.gear.wingTry && birdsMissing().length) startBirds();
        else {
          mode = 'ask';
          t = 0;
          show = 2.8;
          wingWish = true;
          asks++;
          sfx.hello();
        }
        return;
      } // the wings: all three feathers, or she shows the ones still missing
      mode = 'glad';
      t = 0;
      sfx.hello();
      return;
    }
    if (feed.length || ['brew', 'hat', 'pourhat', 'think'].includes(mode)) return;
    if (feedPot()) return;
    if (mode === 'hints') return; // (she is still thinking them)
    // her thought bubbles again, one for each thing still missing: what it is and where it is found
    hints = ORDER.filter(k => !have[k] && !S.bits.have().includes(k));
    if (hints.length) {
      mode = 'hints';
      t = 0;
      asks++;
      sfx.hello();
      f.hopV = 1.6;
      return;
    }
    mode = 'ask';
    t = 0;
    show = 2.8;
    asks++;
    sfx.hello();
  };
  f.onTap = tap;
  S.tap(pot, () => {
    if (!S.give(f)) tap();
  });
  // (Oscar, 2026-12-05: "she lands ... almost immediately she starts stirring her pot. that feels weird and rushed": after
  // landing she stands a moment, is delighted to see the egg, turns to her cold pot, and only then lights it; every later
  // beat comes LAND later)
  // (Oscar, 2026-12-17: "when we get near her house and the cutscene starts it feels a little bit rushed": the girls now stop
  // and look west first, a twinkle far off, and she comes in from much further away over a longer, even flight, the camera
  // going along with her; down, she stands a little longer before she sees the egg. FLY_AT when she shows up, FLY_FOR how
  // long she flies, LANDED and GLAD hang every later beat on that)
  const FLY_AT = 3.8,
    FLY_FOR = 8.4,
    LANDED = FLY_AT + FLY_FOR,
    GLAD = LANDED + 1.6,
    // (she sets down a step west of her spot, so her broom's tip is not in her pot (Oscar, 2026-12-17: "when she lands near
    // the pot the broom kinda dissapears behind the pot"), and hops the rest of the way over HOP seconds)
    HOP = 1.0,
    TOUCH = 0.9,
    LAND = 3.0 + GLAD - 8.5;
  const meetFrame = tick =>
    t < LANDED
      ? 14
      : t < GLAD
        ? 2
        : t < 10.0 + GLAD - 8.5
          ? 3
          : t < 7.9 + LAND
            ? 2
            : t < 9.3 + LAND
              ? Math.floor(tick / 2) % 2
              : t < 10.6 + LAND
                ? 3
                : t < 14.6 + LAND
                  ? 2
                  : t < 16.9 + LAND
                    ? 12
                    : t < 20.6 + LAND
                      ? 13
                      : t < 22.0 + LAND
                        ? 3
                        : t < 31.4 + LAND
                          ? 2
                          : 3;
  f.act = tick =>
    f.setFrame(
      (mode === 'meet'
        ? meetFrame(tick)
        : mode === 'try'
          ? t > 1.6 && t < 2.4
            ? 3
            : t > 7.8 && t < TRY.aha
              ? 13
              : t >= TRY.aha && t < TRY.ask
                ? 3
                : t > TRY.give + 0.9 && t < TRY.wings + 1.4
                  ? Math.floor(tick / 2) % 2
                  : t >= TRY.poof && t < TRY.poof + 0.8
                    ? 3
                    : t >= TRY.birds - 0.8 && t < TRY.birds
                      ? 13
                      : 2
          : mode === 'wings'
            ? t > WINGS_T.feathers + 3.3 && t < WINGS_T.wings + 1.4
              ? Math.floor(tick / 2) % 2
              : t > WINGS_T.wings + 3.2
                ? 3
                : 2
            : mode === 'ask' || mode === 'think' || mode === 'hints' || mode === 'birds'
              ? 2
              : mode === 'glad' || mode === 'hat' || mode === 'pourhat'
                ? 3
                : mode === 'brew' || mode === 'wings'
                  ? Math.floor(tick / 2) % 2
                  : near(f, girl, 5)
                    ? Math.floor(tick / 6) % 2
                    : 0) + (mode === 'hat' || mode === 'pourhat' || mode === 'think' ? 8 : tiny > 0 ? 4 : 0)
    );
  return {
    f,
    state: () => ({
      frame: f.frame,
      mode,
      t: +t.toFixed(2),
      asks,
      have: { ...have },
      made,
      potion: S.gear.potion,
      wishing: show > 0,
      here,
      wingWish,
      wingsMade,
      tries,
      tiny: tiny > 0
    }),
    step({ dt, time }) {
      const y0 = base;
      think.step(dt);
      broom.step(dt);
      ponder.step(dt);
      girlPumpkin.step(dt);
      sisPumpkin.step(dt);
      mamaThought.step(dt);
      plopThought.step(dt);
      askThought.step(dt);
      owlThought.step(dt);
      gullThought.step(dt);
      redSteam.step(dt, wpx, y0now() + POT_TOP, wpz);
      pearlSteam.step(dt, wpx, y0now() + POT_TOP, wpz);
      if (tiny > 0) {
        tiny -= dt;
        if (tiny <= 0) {
          sfx.hop();
          f.hopV = 1.8;
          S.confetti(f.x, y0 + 2.0, f.z, ['#96599f', '#f2c83f'], 8, S.starGeo, 1.4);
        }
      } // pop! her hat is big again
      // a new story round: her pot is empty again
      if (!S.gear.potion && made && (S.quest.stage === 'dream' || S.quest.stage === 'zoek')) {
        made = false;
        here = false;
        for (const k in have) have[k] = false;
      }
      for (const b of Object.values(wishBub)) b.step(dt);
      // what she found goes into the pot, one by one: each card flies from her up over and into the pot, a splash, a new colour
      if (feed.length) {
        feedT += dt;
        const k = feed[0],
          c = flyers[k],
          u = Math.max(0, Math.min(1, feedT / 0.9)),
          gy = (girl.y || 0) + 1.1;
        c.g.visible = feedT >= 0 && u < 1;
        c.face = 1;
        c.x = girl.x + (wpx - girl.x) * u;
        c.z = girl.z + 0.1 + (wpz + 0.1 - girl.z - 0.1) * u;
        c.floatY = c.y = gy + (y0 + POT_TOP - gy) * u + Math.sin(u * Math.PI) * 0.9;
        if (feedT >= 0 && feedT - dt < 0) {
          sfx.whoosh();
          girl.hopV = 1.4;
        }
        if (feedT >= 0.9 && feedT - dt < 0.9) put(k);
        if (feedT >= 1.6) {
          feed.shift();
          feedT = 0;
        }
      }
      if (!here && egg() && !S.playing()) {
        if (S.gear.metWitch || made || S.gear.potion) settle();
        else if (near(f, girl, 5)) meet();
      }
      // coming back later: she hops and shows what is still missing (or, with all three in her row, beckons to the pot)
      if (here && !near(f, girl, 8)) away = true;
      if (here && (made || S.gear.potion) && !mode && !S.playing() && near(f, girl, 4) && wantsTry()) startTry(); // (she comes with the parrot's feather: the try starts by itself)
      // (and with all three: the wings, by themselves too)
      if (
        here &&
        (made || S.gear.potion) &&
        !mode &&
        !S.playing() &&
        near(f, girl, 4) &&
        S.hatched() &&
        !S.gear.wings &&
        S.feathers.all() &&
        !S.uni.away
      )
        startWings();
      if (here && away && near(f, girl, 4.5) && !mode && !S.playing()) {
        away = false;
        if (!made && !S.gear.potion && !ready()) {
          mode = 'ask';
          t = 0;
          show = 2.8;
          asks++;
          f.hopV = 2;
          sfx.hello();
        } else {
          mode = 'glad';
          t = 0;
          f.hopV = 2;
          sfx.hello();
        }
      }
      if (here && !made && !S.gear.potion && !mode && !feed.length && ready() && near(f, girl, 4.5)) {
        beckon += dt;
        if (beckon > 2.2) {
          beckon = 0;
          f.hopV = 1.6;
          S.confetti(wpx, y0 + POT_TOP + 0.05, wpz, ['#fbf7ee', '#f2c65c', '#c9b4ee'], 5, S.starGeo, 1.6);
        }
      }
      f.g.visible = here;
      fire.visible = here || (mode === 'meet' && t > 0.2);
      if (!here && !broom.flying()) broom.fig.g.visible = false;
      if (jig > 0) {
        jig = Math.max(0, jig - dt * 2.5);
        pot.rotation.z = Math.sin(jig * 18) * 0.08 * jig;
      }
      // the pot turns to the camera about her feet, as her card does, so it stays under her spoon and round it
      {
        const [cx, cz] = S.camAt(),
          a = Math.atan2(cx - home[0], cz - home[1]) * 0.85;
        pot.rotation.y = a;
        wpx = home[0] + Math.cos(a) * POT_OFF;
        wpz = home[1] - Math.sin(a) * POT_OFF;
        pot.position.x = px + wpx - home[0] - POT_OFF;
        pot.position.z = pz + wpz - home[1];
      }
      bubbles.forEach((m, i) => {
        const k = (time * 0.7 + i * 0.37) % 1;
        m.scale.setScalar(fire.visible && fire.scale.x > 0.5 ? Math.max(0.001, k < 0.8 ? k * 1.25 : 0.001) : 0.001);
      });
      if (show > 0) show -= dt;
      const on = show > 0;
      if (!on) wingWish = false;
      {
        const missing = ['uil', 'meeuw', 'papegaai'].filter(b => !S.feathers.have().includes(b)),
          gap = missing.length > 1 && steamBirdsOn() ? 0.95 : 0.62;
        Object.entries(featherWish).forEach(([b, w]) => {
          const i = missing.indexOf(b);
          w.g.visible = on && wingWish && i >= 0;
          if (w.g.visible) {
            w.x = wpx + (i - (missing.length - 1) / 2) * gap;
            w.floatY = w.y = y0 + 1.45 + Math.sin(time * 3 + i) * 0.05;
          }
          const bird = steamBirds[b];
          if (bird) {
            bird.g.visible = w.g.visible && steamBirdsOn();
            if (bird.g.visible) {
              bird.x = w.x;
              bird.floatY = bird.y = y0 + 2.05 + Math.sin(time * 3 + i + 1) * 0.05;
              bird.face = i ? 1 : -1;
            }
          }
        });
      }
      const missing = Object.keys(wishes).filter(k => !have[k] && !S.bits.have().includes(k));
      Object.entries(wishes).forEach(([k, w]) => {
        const i = missing.indexOf(k);
        w.g.visible = on && here && !made && !S.gear.potion && !wingWish && i >= 0;
        if (w.g.visible) {
          w.x = wpx + (i - (missing.length - 1) / 2) * 0.72;
          w.floatY = w.y = y0 + 1.45 + Math.sin(time * 3 + i) * 0.04;
        }
      });
      if (!mode) return;
      t += dt;
      if (mode === 'meet') {
        // she and her sister step to where they see it all, the camera looking off to the west
        if (t < 2.4) {
          const dx = STAND[0] - girl.x,
            dz = STAND[1] - girl.z,
            d = Math.hypot(dx, dz);
          if (d > 0.08) {
            const st = Math.min(d, 2.2 * dt);
            S.move(girl, (dx / d) * st, (dz / d) * st);
            girl.walking = true;
            girl.face = dx > 0.02 ? 1 : dx < -0.02 ? -1 : girl.face;
          } else girl.face = -1;
        }
        if (t >= 0.2 && t - dt < 0.2) sisterCome(S, MEET_SIS, [SIS[0] + 3, SIS[1] + 0.6]);
        // the wind in the trees, and the camera looks off west, high over the clearing; the girls turn to look too
        if (t >= 1.8 && t - dt < 1.8) {
          sfx.rustle();
          meetToy.look = [wpx - 5.6, wpz + 1.2];
          meetToy.shot.span = 12.5;
          meetToy.shot.ly = 2.2;
        }
        if (t > 2.4) {
          girl.face = -1;
          if (sisterMine(S, MEET_SIS) && !S.zus().walking) S.zus().face = -1;
        }
        // a chime before she comes (no sparkles here: Oscar, 2026-12-22, they hung in the air where she once appeared)
        if (t >= 3.0 && t - dt < 3.0) sfx.chime();
        if (sisterMine(S, MEET_SIS)) {
          const z = S.zus();
          if (sisterRun(z, SIS[0], SIS[1], dt, 2.4)) {
            z.face = -1;
            z.view = 'side';
          }
        }
        // whoosh! in on her broom from far off in the west, high over the clearing, a swoop round in front of her pot (west
        // of her house, never by it), a turn, and down beside the pot (Oscar, 2026-11-30: "she seems to be flying from .. her own
        // house. make her fly in from like west")
        if (t >= FLY_AT && t - dt < FLY_AT) {
          here = true;
          f.g.visible = true;
          const H0 = [home[0], y0, home[1]];
          // (points about as far apart all the way, so her speed is even: she slows only at the end)
          broom.fly(
            [
              // (from well outside the picture on the left: Oscar, 2026-12-22, "she sort of instantly appears")
              [wpx - 16.5, y0 + 3.1, wpz + 0.2],
              [wpx - 14.5, y0 + 3.1, wpz + 0.3],
              [wpx - 12.5, y0 + 3.05, wpz + 0.45],
              [wpx - 10.5, y0 + 3.0, wpz + 0.6],
              [wpx - 8.5, y0 + 2.95, wpz + 1.1],
              [wpx - 6.6, y0 + 2.9, wpz + 1.7],
              [wpx - 4.8, y0 + 2.6, wpz + 2.2],
              [wpx - 3.0, y0 + 2.3, wpz + 2.6],
              [wpx - 1.4, y0 + 2.0, wpz + 2.8],
              [wpx + 0.3, y0 + 1.6, wpz + 2.6],
              [wpx + 0.2, y0 + 1.3, wpz + 1.6],
              [wpx - 1.4, y0 + 1.0, wpz + 1.45],
              [H0[0] - TOUCH - 0.85, y0 + 0.5, H0[2] + 0.35],
              [H0[0] - TOUCH - 0.3, y0 + 0.12, H0[2] + 0.1],
              [H0[0] - TOUCH, y0, H0[2]]
            ],
            FLY_FOR,
            () => {
              f.x = home[0] - TOUCH;
              f.z = home[1];
              f.floatY = undefined;
              f.y = y0;
              settle();
              f.hopV = 1.6;
              sfx.hop();
              S.confetti(f.x, y0 + 0.1, f.z, ['#a98f6f', '#c9b4ee'], 10, undefined, 1.3);
              f.face = 1;
            },
            'out'
          );
          sfx.whoosh();
          meetToy.shot.span = 12.5;
          meetToy.shot.min = 3;
        }
        // down a step west of her spot: two little hops over to her pot, past her broom as she props it up
        if (t >= LANDED + 0.2 && t < LANDED + 0.2 + HOP + 0.1) {
          const k = Math.min(1, (t - LANDED - 0.2) / HOP);
          f.x = home[0] - TOUCH * (1 - k);
          f.z = home[1];
          f.face = 1;
          for (const at of [0.2, 0.2 + HOP / 2]) if (t >= LANDED + at && t - dt < LANDED + at) f.hopV = 1.3;
        }
        // the camera goes along with her, half way between her and her pot, and comes down with her
        if (broom.flying()) {
          meetToy.look = [f.x * 0.6 + (wpx - 0.5) * 0.4, wpz + 0.9];
          meetToy.shot.ly = Math.max(1.2, Math.min(2.4, (f.y - y0) * 0.6 + 0.8));
        }
        if (broom.flying() && Math.floor(t * 8) !== Math.floor((t - dt) * 8))
          S.confetti(f.x - f.face * 0.5, (f.y || 0) + 0.35, f.z, ['#c9b4ee', '#fbf7ee', '#f2c65c'], 2, S.starGeo, 0.8);
        // with a snap of her fingers the cold pot lights itself: its fire grows, it bubbles, notes rise
        fire.scale.setScalar(t < 7.9 + LAND ? 0.05 : Math.max(0.05, Math.min(1, (t - 7.9 - LAND) / 1.2)));
        if (t >= 7.9 + LAND && t - dt < 7.9 + LAND) {
          sfx.click();
          meetToy.look = [wpx + 0.3, wpz + 0.7];
          meetToy.shot.span = 7.6;
          meetToy.shot.ly = 0.95;
        }
        if (t > 7.9 + LAND && t < 9.2 + LAND && Math.floor(t * 7) !== Math.floor((t - dt) * 7))
          S.confetti(wpx, y0 + POT_TOP, wpz, ['#c9b4ee', '#bfe9c9', '#fbf7ee'], 2, S.starGeo, 1.6);
        RISE.forEach((hz, i) => {
          const at = 8.1 + LAND + i * 0.22;
          if (t >= at && t - dt < at) sfx.note(hz);
        });
        // down from her broom she stands a moment and looks at the girls; then she sees the egg and is delighted
        if (t >= GLAD && t - dt < GLAD) {
          meetToy.look = [(f.x + girl.x) / 2, wpz + 0.7];
          meetToy.shot.span = 8.6;
          meetToy.shot.ly = 1.0;
          f.hopV = 2.4;
          f.face = 1;
          sfx.giggle ? sfx.giggle() : sfx.hello();
        }
        // (then a breath with her hand out over her cold pot, frame 2, before the snap above)
        // the pot bubbles: a small hop of glee
        if (t >= 9.3 + LAND && t - dt < 9.3 + LAND) {
          f.hopV = 1.4;
          f.face = 1;
        }
        // If they went straight into the forest, the witch introduces the pumpkin herself.
        if (t >= 10.2 + LAND && t - dt < 10.2 + LAND) {
          meetToy.look = [(f.x + SIS[0]) / 2, wpz + 0.6];
          meetToy.shot.span = 10.8;
          meetToy.shot.ly = 1.07;
          f.face = 1;
        }
        if (t >= 10.8 + LAND && t - dt < 10.8 + LAND) {
          if (S.gear.sawPumpkin) girlPumpkin.show(6.0, girl, null, -1);
          else think.show(5.8, f, 1.64, -1);
          girl.hopV = 1.2;
        }
        if (t >= 12.0 + LAND && t - dt < 12.0 + LAND) {
          const z = S.zus();
          if (sisterMine(S, MEET_SIS)) {
            if (S.gear.sawPumpkin) sisPumpkin.show(4.8, z, null, 1);
            z.hopV = 1.2;
          }
        }
        // she looks: oh no, her pumpkin! A gasp, her hand over her mouth
        if (t >= 14.6 + LAND && t - dt < 14.6 + LAND) {
          f.hopV = 2.6;
          sfx.boing();
        }
        // she thinks hard: her hand under her chin, looking up, "..." in her cloud; she sways her head and hums
        if (t >= 16.9 + LAND && t - dt < 16.9 + LAND) {
          meetToy.look = [f.x + 0.4, f.z + 0.4];
          meetToy.shot.span = 8.4;
          meetToy.shot.ly = 1.25;
          f.face = 1;
          ponder.show(3.6, f, 1.72, -1);
        }
        // aha! a star pings over her hat and up she springs
        if (t >= 20.6 + LAND && t - dt < 20.6 + LAND) {
          ponder.hide();
          f.hopV = 3.4;
          sfx.chime();
          sfx.whoosh();
          S.confetti(f.x + 0.05, y0 + f.H + 0.25, f.z + 0.1, ['#f2c65c', '#fff3c4', '#f2c83f'], 22, S.starGeo, 2.4);
        }
        // and now she knows: her shrinking potion, and what it wants, one thing at a time, each beside who has it. The camera
        // steps back and up so each cloud is whole between the film bars (2026-12-17: its top was cut off)
        if (t >= 21.6 + LAND && t - dt < 21.6 + LAND) {
          meetToy.look = [f.x - 0.5, f.z + 0.4];
          meetToy.shot.span = 12.6;
          meetToy.shot.ly = 1.8;
        }
        ORDER.forEach((k, i) => {
          const at = 22.0 + LAND + i * 3.2;
          if (t >= at && t - dt < at) {
            wishBub[k].show(3.0, f, 1.72, -1);
            f.face = -1;
          }
        });
        if (t >= 31.6 + LAND && t - dt < 31.6 + LAND) {
          f.hopV = 2;
          f.face = Math.sign(girl.x - f.x) || 1;
          sfx.chime();
        }
        if (t >= 32.6 + LAND) {
          if (S.playing() === meetToy) S.stopPlay();
          meetToy.shot.ly = 0.95;
          meetToy.shot.span = 5.8;
          delete meetToy.shot.min;
          mode = null;
          away = false;
          sisterHome(S, MEET_SIS, 1);
        }
      } else if (mode === 'hints') {
        hints.forEach((k, i) => {
          const at = 0.3 + i * 2.8;
          if (t >= at && t - dt < at) {
            wishBub[k].show(2.5, f, 1.3, -1);
            f.face = -1;
          }
        });
        if (t > 0.3 + hints.length * 2.8) {
          mode = null;
          f.face = Math.sign(girl.x - f.x) || 1;
        }
      } else if (mode === 'give') {
        if (t > 8 && !feed.length && !S.playing()) mode = null;
      } // (she could not reach the pot: never stuck)
      else if (mode === 'brew') {
        if (Math.floor(t * 6) !== Math.floor((t - dt) * 6))
          S.confetti(wpx, y0 + POT_TOP + 0.05, wpz, COLS, 3, S.starGeo, 1.8);
        if (t > 2.0) {
          mode = 'hat';
          t = 0;
          f.hopV = 1.4;
          sfx.hello();
          showToy.look = [(f.x + HAT_AT[0]) / 2, (f.z + HAT_AT[1]) / 2 + 0.2];
          if (!S.playing()) S.play(showToy);
        }
      }
      // she takes off her hat and puts it on the ground in front of her
      else if (mode === 'hat') {
        const k = Math.min(1, t / 0.9);
        hatF.g.visible = true;
        hatF.g.scale.setScalar(1.6);
        hatF.x = f.x + (HAT_AT[0] - f.x) * k;
        hatF.z = f.z + 0.1 + (HAT_AT[1] - f.z - 0.1) * k;
        hatF.floatY = hatF.y = y0 + (1 - k) * 1.9 + Math.sin(k * Math.PI) * 0.4;
        hatF.face = 1;
        if (t > 1.4) {
          mode = 'pourhat';
          t = 0;
          sfx.click();
        }
      }
      // the bottle over it, tipped: pink drops, and the hat shrinks to a thimble
      else if (mode === 'pourhat') {
        // (slow enough for a small child to follow, Oscar 2026-12-22: the bottle comes up out of her hand, is held over
        // the hat a moment, tips, drips; then the hat shrinks)
        // (above the hat from the start: up out of the hand she holds over it, upright its foot is clear of the hat's tip)
        const up = Math.min(1, t / 1.4),
          e = up * up * (3 - 2 * up),
          tipped = Math.max(0, Math.min(1, (t - 2.4) / 1.4)),
          lean = tipped * 2.05,
          mouth = [HAT_AT[0] - 0.06, y0 + 1.72 - 0.42 * tipped, HAT_AT[1] + 0.12],
          // (from the side away from her: from her side the bottle hid her face)
          foot = stream.foot(mouth, lean, -1);
        showBottle.g.visible = true;
        showBottle.x = f.x - 0.6 + (foot[0] - f.x + 0.6) * e;
        showBottle.z = f.z + 0.2 + (foot[2] - f.z - 0.2) * e;
        showBottle.floatY = showBottle.y = y0 + 1.0 + (foot[1] - y0 - 1.0) * e + Math.sin(e * Math.PI) * 0.15;
        showBottle.face = 1;
        tip = -lean;
        // (its tilt set every frame, with its place: set only on the stop motion's steps it jittered)
        showBottle.pose.rotation.z = tip * showBottle.face;
        stream.step(dt, t > 3.6 && t < 7.0, mouth, -1, y0 + 0.4);
        const s = 1.6 * (t < 5.2 ? 1 : Math.max(0.25, 1 - ((t - 5.2) / 2.2) * 0.75));
        hatF.g.scale.setScalar(s * (1 + (t > 5.2 && t < 7.4 ? Math.sin(t * 14) * 0.04 : 0)));
        if (t > 5.2 && t < 7.4 && Math.floor(t * 4) !== Math.floor((t - dt) * 4)) sfx.peep();
        if (t > 7.6 && t - dt <= 7.6) {
          S.confetti(
            HAT_AT[0],
            y0 + 0.3,
            HAT_AT[1] + 0.1,
            ['#96599f', '#c7b4ee', '#f2c83f', '#f6c3d5'],
            14,
            S.starGeo,
            1.8
          );
          sfx.chime();
        }
        if (t > 8.8) {
          showBottle.g.visible = false;
          tip = 0;
          mode = 'think';
          t = 0;
          think.show(4.2, f, 1.58, -1);
          showToy.look = [f.x - 0.3, f.z + 0.2];
          showToy.shot.ly = 1.18;
          showToy.shot.span = 9.5;
          f.face = Math.sign(girl.x - f.x) || 1;
        }
      }
      // and she thinks of the big pumpkin on the bridge
      else if (mode === 'think') {
        if (t > 4.4) {
          if (S.playing() === showToy) S.stopPlay();
          hatF.g.visible = false;
          tiny = 28;
          f.hopV = 2;
          sfx.hop();
          made = true;
          showToy.shot.ly = 0.75;
          showToy.shot.span = 5.2;
          mode = 'glad';
          t = 0;
          sfx.giggle ? sfx.giggle() : sfx.chime();
          present([wpx, y0 + POT_TOP + 0.05, wpz], () => {
            S.gear.potion = true;
            S.coins.reward('drankje', f.x, y0 + 1.4, f.z);
          });
        }
      } else if (mode === 'try') {
        // her try with the parrot's feather (Oscar, 2026-11-30, and 2026-12-02: "the witch should get aha and then in a
        // thinking bubble and perhaps pointing at hair ... then she puts it in the pot and stirs and there should be some sort
        // of colored steam coming out and then red wings come out and the go on the unicorn and she tries them but fails. and
        // then the witch will think again and show thinking bubbles with the owl and its feather and then the gull and its
        // feather"). First the girls show her the problem, then she thinks, then the aha
        const uni = S.uni,
          [BX, BZ] = BABY_AT,
          gy = (girl.y || 0) + 1.1,
          zs = S.zus(),
          T = TRY;
        stand(dt);
        if (t >= 0.2 && t - dt < 0.2) sisterCome(S, TRY_SIS, [SIS[0] + 3, SIS[1] + 0.6]);
        if (sisterMine(S, TRY_SIS) && sisterRun(zs, SIS[0], SIS[1], dt, 2.6)) {
          zs.face = -1;
          zs.view = 'side';
        }
        if (t >= 1.6 && t - dt < 1.6) {
          f.hopV = 2;
          sfx.hello();
          f.face = 1;
        }
        // they show her: mama in stars, waiting for her last one, and the baby on her bottom
        if (t >= 2.6 && t - dt < 2.6) {
          tryToy.look = [(BX + SIS[0]) / 2, wpz + 0.6];
          tryToy.shot.span = 10.5;
          tryToy.shot.ly = 0.9;
          // (her baby, with the star on its ribbon, thinks of her mama and the empty spot. One cloud at a time: then the girls)
          if (uni.away) mamaThought.show(2.7, girl, null, -1);
          else {
            mamaThought.show(2.7, uni, null, 1);
            uni.hopV = 1.8;
            sfx.neigh();
          }
        }
        if (t >= 5.3 && t - dt < 5.3 && sisterMine(S, TRY_SIS)) {
          plopThought.show(2.5, zs, null, 1);
          zs.hopV = 1.2;
        }
        // she thinks hard (her hand under her chin, looking up, "..." in her cloud, swaying and humming) ... and aha! (a star
        // over her hat, up she springs)
        if (t >= 7.8 && t - dt < 7.8) {
          tryToy.look = [f.x + 0.5, f.z + 0.4];
          tryToy.shot.span = 9.6;
          tryToy.shot.ly = 1;
          f.face = 1;
          ponder.show(3, f, 1.72, -1);
        }
        if (t >= T.aha && t - dt < T.aha) {
          ponder.hide();
          f.hopV = 3.4;
          sfx.chime();
          sfx.whoosh();
          S.confetti(f.x + 0.05, y0 + f.H + 0.25, f.z + 0.1, ['#f2c65c', '#fff3c4', '#f2c83f'], 22, S.starGeo, 2.4);
        }
        // and what she thought of: the feather in the girl's hair. She holds out her hand for it, and it twinkles there
        if (t >= T.ask && t - dt < T.ask) {
          tryToy.look = [(f.x + girl.x) / 2, (f.z + girl.z) / 2 + 0.2];
          tryToy.shot.span = 8.3;
          tryToy.shot.ly = 0.8;
          f.face = Math.sign(girl.x - f.x) || 1;
          askThought.show(T.give - T.ask - 0.2, f, 1.72, 1);
          sfx.hello();
        }
        if (t > T.ask + 0.6 && t < T.give && Math.floor(t * 2.5) !== Math.floor((t - dt) * 2.5)) {
          const h = S.feathers.hairAt('papegaai');
          if (h) S.confetti(h[0], h[1], h[2] + 0.05, ['#f2c65c', '#fff3c4'], 3, S.starGeo, 0.5);
        }
        if (t >= T.ask + 1.2 && t - dt < T.ask + 1.2) {
          girl.hopV = 1.6;
          girl.face = Math.sign(f.x - girl.x) || -1;
        }
        // the feather flies from her hair into the pot
        if (t >= T.give && t < T.give + 0.9) {
          const u = (t - T.give) / 0.9;
          if (t - dt < T.give) {
            flyFrom = S.feathers.hairAt('papegaai') || [girl.x, gy + 0.4, girl.z];
            S.feathers.inHair('papegaai', false);
            sfx.whoosh();
            tryToy.look = [wpx + 0.35, wpz + 0.7];
            tryToy.shot.span = 7.2;
            tryToy.shot.ly = 0.65;
          }
          tryFeather.g.visible = true;
          tryFeather.face = 1;
          tryFeather.x = flyFrom[0] + (wpx - flyFrom[0]) * u;
          tryFeather.z = flyFrom[2] + 0.1 + (wpz - flyFrom[2]) * u;
          tryFeather.floatY = tryFeather.y = flyFrom[1] + (y0 + POT_TOP - flyFrom[1]) * u + Math.sin(u * Math.PI) * 0.9;
        }
        if (t >= T.give + 0.9 && t - dt < T.give + 0.9) {
          tryFeather.g.visible = false;
          f.hopV = 1.6;
          f.face = 1;
          sfx.splash();
          S.confetti(wpx, y0 + 1.1, wpz, ['#D8574F', '#5B8FD0', '#F2CF5B', '#fbf7ee'], 16, S.starGeo, 2.2);
        }
        // she stirs, and coloured steam billows up out of the pot
        if (t > T.give + 0.9 && t < T.wings + 1.2) {
          if (Math.floor(t * 3.2) !== Math.floor((t - dt) * 3.2)) redSteam.puff(1);
          RISE.slice(0, 4).forEach((hz, i) => {
            const at = T.give + 1.1 + i * 0.5;
            if (t >= at && t - dt < at) sfx.note(hz);
          });
        }
        // out of the steam rise two little red wings, and off they fly onto the baby
        flyWings(redWings, T.wings, uni);
        if (t >= T.wings + 2.4 && t - dt < T.wings + 2.4 && !uni.away) {
          uni.oneWing = true;
          sfx.chime();
          S.confetti(uni.x, (uni.y || 0) + 0.8, uni.z, ['#D8574F', '#5B8FD0', '#F2CF5B', '#fbf7ee'], 22, S.starGeo, 2);
          uni.hopV = 2;
          tryToy.look = [uni.x + 0.6, uni.z];
          tryToy.shot.span = 6.6;
          tryToy.shot.ly = 0.55;
        }
        // she tries: flap, flap, a little way up, wobbling ... and bops down on her bottom
        const F = T.wings + 3.2;
        if (t > F && t < F + 2.8 && !uni.away) {
          const k = (t - F) / 2.8;
          uni.lift = Math.sin((Math.min(1, k * 2.2) * Math.PI) / 2) * 0.55 + Math.sin(t * 13) * 0.07;
          uni.lean = Math.sin(t * 6) * 0.3;
          uni.face = Math.sin(t * 2.2) > 0 ? 1 : -1;
          if (Math.floor(t * 3) !== Math.floor((t - dt) * 3)) {
            sfx.flutter();
            S.confetti(uni.x, (uni.y || 0) + uni.lift + 0.4, uni.z, ['#fbf7ee', '#f8c6d8'], 2, undefined, 0.6);
          }
        }
        if (t >= F + 2.8 && t < F + 3.05 && !uni.away) uni.lift = Math.max(0, (uni.lift || 0) - dt * 4);
        if (t >= F + 3.05 && t - dt < F + 3.05 && !uni.away) {
          uni.lift = 0;
          uni.lean = 0.3;
          uni.face = 1;
          sfx.thud();
          uni.hopV = 1.2;
          S.confetti(uni.x, (uni.y || 0) + 0.1, uni.z, ['#a98f6f', '#e9d8b8', '#fbf5ea'], 10, undefined, 1.2);
        }
        // the wings go poof, the witch laughs kindly, and the feather hops back out of the pot into the girl's hair
        if (t >= T.poof && t - dt < T.poof) {
          uni.oneWing = false;
          uni.lean = 0;
          S.confetti(uni.x, (uni.y || 0) + 0.8, uni.z, ['#fbf7ee', '#e2d8f4', '#bba6ea'], 12, S.starGeo, 1.4);
          f.hopV = 2.6;
          sfx.giggle ? sfx.giggle() : sfx.hello();
          f.face = Math.sign(uni.x - f.x) || 1;
          tryToy.look = [wpx + 0.35, wpz + 0.7];
          tryToy.shot.span = 6.6;
        }
        if (t >= T.poof + 0.6 && t < T.poof + 1.4) {
          const u = (t - T.poof - 0.6) / 0.8,
            h = S.head();
          tryFeather.g.visible = true;
          tryFeather.x = wpx + (h.x - wpx) * u;
          tryFeather.z = wpz + (h.z + 0.1 - wpz) * u;
          tryFeather.floatY = tryFeather.y =
            y0 + POT_TOP + (h.y - 0.1 - y0 - POT_TOP) * u + Math.sin(u * Math.PI) * 0.8;
          if (t - dt < T.poof + 0.6) sfx.whoosh();
        }
        if (t >= T.poof + 1.4 && t - dt < T.poof + 1.4) {
          tryFeather.g.visible = false;
          S.feathers.inHair('papegaai', true);
          girl.hopV = 1.4;
          sfx.chime();
        }
        // she thinks again: who else has a feather? The owl, with hers ... and the gull, with his
        if (t >= T.birds && t - dt < T.birds) {
          S.gear.wingTry = true;
          S.save();
          f.hopV = 1.8;
          sfx.hello();
          f.face = 1;
          tryToy.look = [f.x + 0.9, f.z + 0.4];
          tryToy.shot.ly = 0.68;
          tryToy.shot.span = 8.9;
          birdThoughts(T.birds, true);
        }
        birdThoughts(T.birds);
        if (t > T.end) {
          tryToy.shot.ly = 0.8;
          tryToy.shot.span = 6.6;
          if (S.playing() === tryToy) S.stopPlay();
          uni.busy = false;
          uni.lean = 0;
          uni.lift = 0;
          mode = null;
          f.face = Math.sign(girl.x - f.x) || 1;
          sisterHome(S, TRY_SIS, 1);
        }
      } else if (mode === 'birds') {
        // a tap on her while the owl's and the gull's feathers are still to find: she thinks of them again, one after the other
        birdThoughts(0);
        if (t > birdLen()) mode = null;
      } else if (mode === 'wings') {
        // all three feathers (Oscar, 2026-12-02: "there should again be a cutscene where those feathers go in the pot and she
        // stires and then the good wings arise from the colored smoke ... and they go on the unicorn. and then we girl steps on
        // unicorn and she starts flying. and we go back to the game already on the unicorn in flying mode")
        const uni = S.uni,
          W = WINGS_T;
        stand(dt);
        // one by one the feathers fly from her hair into the pot, each a splash in its own colour
        ['uil', 'meeuw', 'papegaai'].forEach((b, i) => {
          const at = W.feathers + i * 1.1,
            c = featherWish[b];
          if (t >= at && t - dt < at) {
            flyFrom = S.feathers.hairAt(b) || [girl.x, (girl.y || 0) + 1.5, girl.z];
            c.from = flyFrom;
            S.feathers.inHair(b, false);
            sfx.whoosh();
            girl.hopV = 1.2;
          }
          if (t >= at && t < at + 0.9) {
            const u = (t - at) / 0.9,
              p = c.from;
            c.g.visible = true;
            c.face = 1;
            c.x = p[0] + (wpx - p[0]) * u;
            c.z = p[2] + 0.1 + (wpz - p[2]) * u;
            c.floatY = c.y = p[1] + (y0 + POT_TOP - p[1]) * u + Math.sin(u * Math.PI) * 0.8;
          }
          if (t >= at + 0.9 && t - dt < at + 0.9) {
            c.g.visible = false;
            f.hopV = 1.4;
            sfx.splash();
            S.confetti(
              wpx,
              y0 + 1.1,
              wpz,
              [
                ['#8d6a48', '#efe6d4'],
                ['#fbf7ee', '#8fc3e0'],
                ['#D8574F', '#5B8FD0']
              ][i],
              12,
              S.starGeo,
              2
            );
          }
        });
        // she stirs, and pearly, rosy steam billows up and up
        if (t > W.stir && t < W.wings + 1.2) {
          if (Math.floor(t * 4) !== Math.floor((t - dt) * 4)) pearlSteam.puff(1);
          RISE.forEach((hz, i) => {
            const at = W.stir + 0.3 + i * 0.4;
            if (t >= at && t - dt < at) sfx.note(hz);
          });
        }
        if (t >= W.stir && t - dt < W.stir) {
          wingToy.look = [(wpx + BABY_AT[0]) / 2 + 0.3, wpz + 0.6];
          wingToy.shot.span = 7.6;
          wingToy.shot.ly = 1.1;
        }
        // the good wings rise out of the steam and fly onto her
        flyWings(goodWings, W.wings, uni);
        if (t >= W.wings + 2.4 && t - dt < W.wings + 2.4) {
          S.giveWings();
          for (const b of ['uil', 'meeuw', 'papegaai']) S.feathers.inHair(b, true);
          wingsMade++;
          wingToy.look = [uni.x + 0.5, uni.z];
          wingToy.shot.span = 6;
          wingToy.shot.ly = 0.6;
        }
        // she tries them: a flap, up off the ground, round, and down again, glad
        const F = W.wings + 3.2;
        if (t > F && t < F + 2.2 && !uni.away) {
          const k = (t - F) / 2.2;
          uni.flapping = true;
          uni.lift = Math.sin(k * Math.PI) * 0.8;
          uni.face = k < 0.5 ? 1 : -1;
          if (Math.floor(t * 3) !== Math.floor((t - dt) * 3)) sfx.flutter();
        }
        if (t >= F + 2.2 && t - dt < F + 2.2 && !uni.away) {
          uni.flapping = false;
          uni.lift = 0;
          uni.hopV = 2.4;
          sfx.neigh();
          f.hopV = 3;
          sfx.giggle ? sfx.giggle() : sfx.chime();
          S.confetti(uni.x, (uni.y || 0) + 1, uni.z, ['#fbf7ee', '#e2d8f4', '#bba6ea', '#f2c65c'], 18, S.starGeo, 2.4);
        }
        // the girl walks over to her unicorn (Oscar, 2026-12-03: the way up felt "rushed"), climbs on, and up they go: the
        // film ends with the first flight's own film (paper.js FIRST), then they fly (so the girls find out how by doing it)
        if (t > F + 3 && t < W.end - 0.7 && !uni.away) {
          const side = girl.x < uni.x ? -1 : 1,
            dx = uni.x + side * 0.6 - girl.x,
            dz = uni.z + 0.25 - girl.z,
            d = Math.hypot(dx, dz);
          if (d > 0.06) {
            const st = Math.min(d, 2 * dt);
            S.move(girl, (dx / d) * st, (dz / d) * st);
            girl.walking = true;
            girl.face = dx > 0.02 ? 1 : dx < -0.02 ? -1 : girl.face;
          } else {
            girl.walking = false;
            girl.face = Math.sign(uni.x - girl.x) || 1;
            uni.face = -girl.face;
          }
          wingToy.look = [(uni.x + girl.x) / 2, uni.z];
        }
        if (t >= W.end - 0.6 && t - dt < W.end - 0.6) {
          girl.walking = false;
          girl.hopV = 2.4;
          girl.face = Math.sign(uni.x - girl.x) || 1;
          sfx.giggle ? sfx.giggle() : sfx.chime();
        }
        if (t > W.end) {
          if (S.playing() === wingToy) S.stopPlay();
          uni.busy = false;
          uni.lean = 0;
          uni.lift = 0;
          uni.flapping = false;
          mode = 'glad';
          t = 0;
          S.remount();
          S.takeOff(true);
        }
      } // (the films: the try, the birds again, the good wings)
      else if (t > (mode === 'ask' ? 2.8 : 1.6)) mode = null;
    }
  };
}
