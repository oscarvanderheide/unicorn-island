// The first time she comes to the broken bridge with her baby unicorn (gear.js, leapGap): it has an idea. A little film,
// once for every baby (S.gear.sawLeap); after it the leap is the short one, every time.
//   the baby trots past her to the edge and looks down; the loose board tips over and splashes in, and it jumps back
//   then it looks at the other side, hops on the spot, and thinks: she on its back, over the hole, and across
//   it gallops back to her, bouncing, and waits: a tap or a push (or a few seconds) and she climbs on
//   a run-up, a big high leap with stars, a thud, and both are glad
// Every step ends by itself after a while, so nothing can keep her here.
import { P, S as SM, piece } from './cut.js';
import { drawKid } from './kids.js';
import { FIGS, babyPose } from './figures.js';
import { bubbleOver } from './bubble.js';

/** the thought: the bridge from the side with its hole, and she rides the baby over it: 0 before, 1 high up, 2 across */
const leapThought = who => ({
  w: 340,
  h: 260,
  frames: 3,
  film: [0, 1, 2, 2],
  beat: 0.55,
  coat: true,
  draw(g, f) {
    piece(
      g,
      '#4FA39A',
      SM([
        [6, 236],
        [50, 226],
        [100, 236],
        [150, 226],
        [200, 236],
        [250, 226],
        [300, 236],
        [334, 230],
        [326, 256],
        [170, 260],
        [14, 256]
      ]),
      0.5
    );
    for (const s of [1, -1]) {
      const x = q => (s > 0 ? q : 340 - q);
      for (const q of [26, 84])
        piece(
          g,
          '#8A6A4A',
          P([
            [x(q - 6), 200],
            [x(q + 6), 200],
            [x(q + 6), 240],
            [x(q - 6), 240]
          ]),
          0.4
        );
      piece(
        g,
        '#C9A878',
        P([
          [x(2), 190],
          [x(96), 190],
          [x(122), 200],
          [x(108), 203],
          [x(116), 212],
          [x(92), 206],
          [x(2), 206]
        ]),
        0.7
      );
    }
    const [x, y, a] = [
      [52, 190, 0],
      [170, 128, -0.06],
      [288, 190, 0]
    ][f];
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.scale(0.78, 0.78);
    g.translate(-110, -192);
    FIGS.baby.draw(g, f === 1 ? 4 : 0);
    // (she sits as she does in the game: how big and how high goes by their sizes there)
    const spec = FIGS[who],
      k = spec.size / spec.h / (FIGS.baby.size / FIGS.baby.h);
    g.translate(85, 107);
    g.scale(k, k);
    g.translate(-spec.w / 2, -spec.h);
    drawKid(g, who, { view: 'side', pose: 'ride' });
    g.restore();
  }
});

/** wx: the bridge's middle, wa and wb: its north and south lip (the world's measure). `put(z, up, k)`: the baby at z with
 *  her on its back. over(): it is done, she stands or rides on the far side */
export function leapIdea(S, { wx, wa, wb, deck, wreck, put, over }) {
  const { girl, uni, sfx } = S,
    thoughts = { anna: bubbleOver(S, 'gedachte-sprong-anna', leapThought('anna'), 0, 1.9) };
  thoughts.fenna = bubbleOver(S, 'gedachte-sprong-fenna', leapThought('fenna'), 0, 1.9);
  const STARS = ['#f2c65c', '#f4a6c4', '#b9a3e8', '#9fd8d0', '#fbf5ea'],
    EDGE = wa - 0.55,
    HERS = [wx + 0.12, wa - 2.6],
    ASK = wa - 1.25,
    START = wa - 2.8,
    TO = wb + 0.75;
  let beat = null,
    t = 0,
    was = 0,
    pose = null,
    act = null,
    free = false,
    up0 = null;
  const now = s => was < s && t >= s;
  const go = name => {
    beat = name;
    t = was = 0;
  };
  const show = p => (pose = typeof p === 'string' ? babyPose(p) : p);
  const take = () => {
    act = uni.act;
    uni.act = (...a) => {
      if (pose != null && !uni.walking) uni.setFrame(pose, 'side');
      else if (act) act(...a);
    };
  };
  const letGo = () => {
    uni.act = act;
    act = pose = null;
    uni.strolling = uni.walking = false;
  };
  /** a figure along the bridge to (x, z); true when it is there */
  const walk = (f, x, z, v, dt) => {
    const dx = x - f.x,
      dz = z - f.z,
      d = Math.hypot(dx, dz),
      st = Math.min(d, v * dt),
      there = d < 0.04;
    if (!there) {
      f.x += (dx / d) * st;
      f.z += (dz / d) * st;
      if (Math.abs(dz) > 0.02) f.face = Math.sign(dz);
    }
    f.view = 'side';
    f.walking = !there;
    if (f === uni) uni.strolling = !there;
    return there;
  };
  const neigh = (v = 2.8, p = 1.25) => {
    uni.hopV = v;
    sfx.neigh(p);
  };

  const film = {
    cinema: true,
    look: [wx, (wa + wb) / 2 + 0.25],
    rate: 1.6,
    // (from the south-west: the way over the hole runs from left to right through the picture)
    shot: { yaw: -0.85, span: 10.5, tall: 8, rise: 0.36, riseTall: 0.5, fx: 1, fz: 1, lag: 1, ly: 0.9, min: 7, dof: 0.4, range: 3 },
    step(dt, inp) {
      was = t;
      t += dt;
      uni.busy = true;
      if (beat === 'edge') {
        // she stops, the baby trots past her to the edge
        const a = walk(girl, ...HERS, 1.5, dt),
          b = walk(uni, wx - 0.12, EDGE, 2.4, dt);
        if ((a && b) || t > 3.5) {
          girl.walking = false;
          girl.face = 1;
          uni.strolling = uni.walking = false;
          uni.face = 1;
          go('peer');
        }
      } else if (beat === 'peer') {
        if (t < 1.5) show('peer');
        if (now(0.1)) sfx.sniff();
        if (now(0.75)) wreck.drop();
        if (now(1.5)) {
          // splash!
          show('start');
          neigh(2.4, 1.5);
          girl.hopV = 1.8;
        }
        if (t > 1.5) uni.z = Math.max(EDGE - 0.35, uni.z - dt * 1.4);
        if (t > 2.5) go('idea');
      } else if (beat === 'idea') {
        // over there ... could we? yes!
        if (t < 0.9) show('nose');
        if (now(0.9)) {
          neigh(3, 1.2);
          (thoughts[girl.kid] || thoughts.anna).show(4.6, uni, null, 1);
          S.confetti(uni.x, deck + 1.2, uni.z, STARS, 8, S.starGeo, 1.8);
        }
        if (t > 0.9) show(['tip1', 'tip2', 'tip3', 'tip4'][Math.floor(t / 0.16) % 4]);
        if (now(2.4) || now(3.9)) uni.hopV = 2.4;
        if (t > 5.4) {
          show(null);
          go('back');
        }
      } else if (beat === 'back') {
        // back to her: come on!
        if (walk(uni, wx - 0.12, ASK, 3.0, dt) || t > 2) {
          uni.strolling = uni.walking = false;
          uni.face = -1;
          neigh(3.2, 1.35);
          free = false;
          S.gear.sawLeap = true;
          S.save();
          go('ask');
        }
      } else if (beat === 'ask') {
        // it bounces before her till she says yes (whatever she held down when she came does not count)
        const push = inp && (inp.x || inp.y || inp.act);
        if (!push) free = true;
        const hop = Math.floor(t / 0.75);
        if (hop !== Math.floor(was / 0.75)) {
          uni.hopV = 2.6;
          uni.face = hop % 3 === 2 ? 1 : -1;
          if (hop % 3 === 0) sfx.neigh(1.35, 0.6);
        }
        show(t % 0.75 > 0.4 ? 'tip1' : null);
        if ((t > 0.5 && free && push) || t > 5) {
          show(null);
          girl.hopV = 2;
          sfx.hop();
          go('mount');
          up0 = [girl.x, girl.z, uni.z];
        }
      } else if (beat === 'mount') {
        // she climbs on, and backwards they go for a run-up
        const k = Math.min(1, t / 0.55);
        put(up0[2] + (ASK - up0[2]) * k, 0, k);
        girl.x += (up0[0] - girl.x) * (1 - k);
        girl.z += (up0[1] - girl.z) * (1 - k);
        if (k >= 1) go('reverse');
      } else if (beat === 'reverse') {
        const k = Math.min(1, t / 0.9);
        put(ASK + (START - ASK) * k, 0, 1);
        uni.walking = uni.strolling = k < 1;
        if (t > 0.95) {
          // it scrapes the planks, low before the start
          uni.strolling = uni.walking = false;
          const q = t - 0.95;
          put(START - 0.06 * Math.min(1, q / 0.4), -0.05 * Math.abs(Math.sin(q * 9)), 1);
        }
        if (now(1.0) || now(1.35)) sfx.click();
        if (t > 1.75) {
          sfx.neigh(1.1);
          go('run');
        }
      } else if (beat === 'run') {
        const k = Math.min(1, t / 0.75);
        put(START - 0.06 + (wa - 0.5 - START + 0.06) * k * k, 0, 1);
        uni.walking = uni.strolling = true;
        if (Math.floor(t / 0.13) !== Math.floor(was / 0.13)) sfx.click();
        if (k >= 1) {
          uni.strolling = uni.walking = false;
          show(4);
          sfx.whoosh();
          go('leap');
        }
      } else if (beat === 'leap') {
        const k = Math.min(1, t / 1.15);
        put(wa - 0.5 + (TO - wa + 0.5) * k, Math.sin(k * Math.PI) * 1.15, 1);
        girl.poseName = 'ride';
        if (Math.floor(t / 0.14) !== Math.floor(was / 0.14))
          S.confetti(uni.x, deck + uni.lift + 0.35, uni.z - 0.3, STARS, 3, S.starGeo, 0.9);
        if (k >= 1) {
          show(null);
          sfx.thud();
          S.confetti(wx, deck + 0.4, TO, STARS, 26, S.starGeo, 2.8);
          go('glad');
        }
      } else if (beat === 'glad') {
        put(TO, t < 0.3 ? -0.07 * Math.sin((t / 0.3) * Math.PI) : Math.abs(Math.sin((t - 0.3) * 5)) * 0.22 * (t < 1.55 ? 1 : 0), 1);
        if (now(0.35)) sfx.neigh(1.3);
        if (now(0.8)) sfx.heehee();
        if (t > 1.6) {
          beat = null;
          letGo();
          over();
        }
      }
    }
  };
  return {
    /** may it start: the first time, she on the north side, the baby with her */
    due: () => !S.gear.sawLeap && S.quest.stage === 'baby' && !uni.away && Math.hypot(uni.x - girl.x, uni.z - girl.z) < 6,
    start() {
      S.play(film);
      take();
      girl.view = 'side';
      go('edge');
    },
    busy: () => beat,
    step(dt) {
      // (taken away from it, by a story point or another island: it lets the baby go)
      if (beat && S.playing() !== film) {
        beat = null;
        letGo();
        for (const b of Object.values(thoughts)) b.hide();
      }
      for (const b of Object.values(thoughts)) b.step(dt);
    }
  };
}
