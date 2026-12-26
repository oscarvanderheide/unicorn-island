// A small pink armadillo that lives in the ball bath of the fair's garden (fair-bath.js). Rolled up it is a ball among the balls,
// only a little larger and with bands round it, and that is all there is to tell it by.
//   left be     it lies half sunk; now and then the ball opens a crack and two eyes look out
//   found       a tap, or somebody wading into it: it pops open, stands on the balls and looks at her, as startled as she is. Then it
//               rolls itself up and bounces off to another corner, away from everybody, and lies there as if nothing happened
import { E, P, U, eye, ink, line, piece } from './cut.js';
import { THREE } from './kit.js';
import { standCard } from './cardfield.js';

const PINK = '#f2a3b1',
  BAND = '#e0808f',
  FUR = '#fbf1e4',
  SKIN = '#f6c6bd',
  // its size: rolled up it is drawn 100 wide, and that is this wide in the world
  WIDE = 0.74,
  FULL = 120;

/** the ball: a shell with bands; `open` a crack with the eyes in it */
const shell = open => ({
  w: FULL,
  h: FULL,
  draw(g) {
    piece(g, PINK, E(60, 60, 47, 47));
    for (const x of [34, 47, 60, 73, 86])
      line(g, BAND, 3.4, [
        [x, 10],
        [60 + (x - 60) * 1.35, 60],
        [x, 110]
      ]);
    if (!open) return;
    ink(g, '#6d4650', E(60, 62, 30, 13));
    eye(g, 49, 62, 6);
    eye(g, 71, 62, 6);
  }
});
/** on its feet, looking at whoever found it */
const upright = shut => ({
  w: 150,
  h: 130,
  draw(g) {
    // tail, feet
    piece(g, SKIN, P([[24, 92], [4, 112], [8, 116], [34, 106]]));
    for (const x of [50, 72, 96]) piece(g, SKIN, E(x, 118, 9, 8));
    piece(g, FUR, E(72, 92, 46, 24));
    // the shell over its back
    piece(g, PINK, U(E(64, 70, 47, 42), E(40, 84, 24, 26)));
    for (const x of [36, 51, 66, 81])
      line(g, BAND, 3.4, [
        [x + 3, 30],
        [x - 3, 66],
        [x - 6, 104]
      ]);
    // the head, large, with two ears and a long nose
    piece(g, SKIN, E(92, 34, 7, 13, -0.3));
    piece(g, SKIN, E(122, 35, 7, 13, 0.35));
    piece(g, FUR, E(107, 62, 28, 26));
    piece(g, PINK, P([[84, 50], [94, 36], [107, 32], [120, 36], [130, 50], [107, 45]]));
    piece(g, SKIN, E(108, 76, 11, 9));
    ink(g, '#6d4650', E(108, 72, 5, 3.6));
    if (shut)
      for (const x of [96, 120])
        line(g, '#3a2b33', 3, [
          [x - 6, 60],
          [x, 63],
          [x + 6, 60]
        ]);
    else {
      eye(g, 96, 60, 6.6);
      eye(g, 120, 60, 6.6);
    }
  }
});

/** `pit`: the ball bath's (fair-bath.js) */
export function armadillo(S, fair, pit) {
  const { sfx, root } = S,
    g = new THREE.Group(),
    cards = {};
  for (const [name, d, high] of [
    ['ball', shell(false), WIDE],
    ['crack', shell(true), WIDE],
    ['up', upright(false), WIDE * 1.15],
    ['blink', upright(true), WIDE * 1.15]
  ]) {
    const m = standCard(d, high, 2);
    // (they roll about their middle)
    m.geometry.translate(0, -high / 2, 0);
    m.visible = name === 'ball';
    cards[name] = m;
    g.add(m);
  }
  g.userData.live = g.userData.walkIn = true;
  root.add(g);
  const show = name => {
    for (const n in cards) cards[n].visible = n === name;
  };

  // (where it lies, from the bath's middle; what it is at, and for how long)
  let at = [1.55, -0.75],
    y = 0.5,
    stand = 1,
    ph = 'lie',
    t = 0,
    hops = [],
    spin = 0,
    found = 0;
  const go = to => {
    ph = to;
    t = 0;
  };
  const wake = () => {
    if (ph !== 'lie' || fair.white()) return;
    found++;
    go('up');
    sfx.squeak();
    pit.splash(at[0], at[1], 0.25);
    // (on top of the balls, or nobody sees it)
    stand = Math.min(0.62, pit.top(at[0], at[1])) + WIDE * 0.62;
  };
  S.tap(g, wake, 'gordeldier');
  /** the corner farthest from everybody, but not always the same one */
  const away = () => {
    const near = pit.feet().filter(f => f.in);
    let best = null,
      most = -1;
    for (let i = 0; i < 14; i++) {
      const a = Math.random() * Math.PI * 2,
        p = [Math.cos(a) * pit.A * 0.72, Math.sin(a) * pit.B * 0.66],
        from = Math.hypot(p[0] - at[0], p[1] - at[1]);
      if (from < 2) continue;
      const free = Math.min(from, ...near.map(f => Math.hypot(p[0] - f.x, p[1] - f.z)));
      if (free > most) [best, most] = [p, free];
    }
    return best || [-at[0], -at[1]];
  };
  return {
    step(dt) {
      if (S.where() !== 'regenboog' || !dt) return;
      g.visible = !fair.white();
      if (!g.visible) return;
      t += dt;
      const down = () => pit.top(at[0], at[1]) + 0.05;
      if (ph === 'lie') {
        y += (down() - y) * Math.min(1, dt * 8);
        // (it peeps when nobody is close)
        const peep = t % 7 > 5.6;
        show(peep ? 'crack' : 'ball');
        g.rotation.z = Math.sin(t * 1.7) * 0.05;
        if (t > 0.8 && pit.feet().some(f => f.in && Math.hypot(f.x - at[0], f.z - at[1]) < 0.66)) wake();
      } else if (ph === 'up') {
        const k = Math.min(1, t / 0.22);
        y += (stand + Math.sin(k * Math.PI) * 0.3 - y) * Math.min(1, dt * 14);
        g.rotation.z = 0;
        show((t > 0.75 && t < 0.87) || (t > 1.0 && t < 1.12) ? 'blink' : 'up');
        if (t > 1.7) {
          const to = away(),
            n = 3;
          hops = [];
          for (let i = 0; i < n; i++) hops.push([0, 1].map(q => at[q] + ((to[q] - at[q]) * (i + 1)) / n));
          hops.unshift([...at]);
          show('ball');
          spin = to[0] > at[0] ? -1 : 1;
          go('roll');
          sfx.boing();
        }
      } else if (ph === 'roll') {
        const each = 0.42,
          i = Math.min(hops.length - 2, Math.floor(t / each)),
          k = Math.min(1, t / each - i),
          [a, b] = [hops[i], hops[i + 1]],
          floor = 0.75;
        at = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
        y = floor + Math.sin(k * Math.PI) * (0.75 - i * 0.17);
        g.rotation.z += spin * dt * 11;
        if (k > 0 && i > Math.floor((t - dt) / each)) {
          pit.splash(at[0], at[1], 0.35);
          sfx.pop();
        }
        if (t >= each * (hops.length - 1)) {
          pit.splash(at[0], at[1], 0.35);
          g.rotation.z = 0;
          go('lie');
        }
      }
      g.position.set(pit.at[0] + at[0], y, pit.at[1] + at[1]);
      cards.ball.userData.turn(S, g);
    },
    toys: { gordeldier: { state: () => ({ ph, at, found }), wake } },
    spots: { gordeldier: [pit.at[0] + at[0], 0.6, pit.at[1] + at[1]] }
  };
}
