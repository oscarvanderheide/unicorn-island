// The duck pond's secret (Oscar, 2026-11-30: "i think we should be able to dive in the pond with the ducks in the starting
// island for some funny secret"). In the middle of the village's pond little paper bubbles rise out of a ring of foam. The
// pond is not for swimming in (Oscar, 2026-12-22): a tap on the ring without the snorkel and she thinks of one; with it
// she walks to the west bank, puts it on, looks a moment, leaps in and dives, in a little film. Splash, she is gone, bubbles come up, the ducks paddle
// over and peer down... and up she pops with what she found, held high, a different thing each time:
//   1  an old boot. Water pours out of it, and a little fish jumps out of it back into the pond
//   2  a frog, sitting on her head. It croaks, looks round, and hops off back into the water
//   3  a rubber duckling. She sets it on the water and it stays: it bobs about after the real ducks, and squeaks to a tap
// Then round again. Each find is worth a coin the first time.
import { piece, ink, line, eye, E, S as Sh, C, U } from './cut.js';
import { THREE, slab, card, circlePts, paper, whiteEdge } from './kit.js';
import { PROPS } from './people.js';
import { SNORKEL } from './gear.js';
import { bubbleOver } from './bubble.js';

/** a little frog, sitting, facing right: round and green, two dot eyes on top, a wide smile */
function drawKikker(g) {
  piece(g, '#5f9a4c', U(E(30, 66, 15, 7), E(80, 66, 15, 7))); // the back feet, out to the sides
  piece(g, '#7cb85f', E(55, 52, 32, 22)); // the body
  piece(g, '#a6d38a', E(57, 60, 20, 12), 0.5); // the pale belly
  for (const x of [40, 68]) {
    piece(g, '#7cb85f', E(x, 30, 11, 10), 0.6);
    ink(g, '#fcf8f1', E(x, 29, 7, 7));
    eye(g, x + 1, 30, 4.2);
  }
  line(g, '#33262e', 2.2, [
    [38, 50],
    [48, 56],
    [62, 56],
    [72, 50]
  ]);
  ink(g, 'rgba(240,120,150,.4)', E(36, 52, 4, 2.5));
  ink(g, 'rgba(240,120,150,.4)', E(74, 52, 4, 2.5));
  piece(g, '#7cb85f', U(C(40, 64, 36, 74, 4.5), C(70, 64, 74, 74, 4.5)), 0.4); // the front feet
}
/** a rubber duckling: yellow, an orange beak, a dot eye */
function drawBadeendje(g) {
  piece(
    g,
    '#f2c65c',
    U(
      Sh([
        [14, 54],
        [30, 44],
        [70, 44],
        [86, 50],
        [80, 70],
        [22, 70]
      ]),
      E(28, 50, 10, 10)
    )
  );
  piece(g, '#f2c65c', E(66, 30, 17, 16), 0.8);
  piece(
    g,
    '#e2803e',
    Sh([
      [80, 32],
      [96, 34],
      [94, 40],
      [80, 39]
    ]),
    0.4
  );
  eye(g, 70, 26, 3.6);
  ink(g, 'rgba(240,120,150,.45)', E(62, 36, 4, 2.4));
  ink(
    g,
    '#e6b748',
    Sh([
      [38, 52],
      [56, 50],
      [62, 58],
      [44, 62]
    ])
  ); // a little wing
}
const KIKKER = { w: 112, h: 84, draw: drawKikker, frames: 1, size: 0.32, thing: true };
const BADEENDJE = { w: 104, h: 78, draw: drawBadeendje, frames: 1, size: 0.3, thing: true };
const FINDS = ['laars', 'kikker', 'badeendje'];

/** the pond's secret: `at` the ring's spot (the set's measure), `ground` the grass, `shore` the spot on the bank she jumps
 *  from, `ducks` the pond's two duck figures */
export function pondSecret(S, at, ground, shore, ducks = []) {
  const { girl, sfx } = S,
    [wx, wz] = S.at(at),
    [bx, bz] = S.at(shore),
    y = ground + 0.02,
    think = bubbleOver(S, 'gedachte-vijver', SNORKEL, 0, 1.0),
    LEAP = 0.7,
    // (on the bank first: the mask comes down onto her face, she stands a moment, then she jumps)
    PUT_ON = 0.5,
    READY = 1.5,
    IDLE = -9,
    DEEP = -0.45,
    SPLASH = ['#8fc3cc', '#f6efe2', '#bfe6e2'];
  /* the ring: a few dots of white foam going round, and paper bubbles rising out of the middle */
  const g = new THREE.Group();
  g.position.set(at[0], y + 0.03, at[1]);
  g.userData.live = true;
  S.root.add(g);
  const shade = slab(
    circlePts(0.42, 811, 16).map(([a, b]) => [a * 1.25, b * 0.8]),
    0.004,
    0.004,
    paper('#6faab4'),
    paper('#6faab4')
  );
  g.add(shade);
  const foam = [...Array(9)].map((_, i) => {
    const m = slab(circlePts(0.045 + (i % 3) * 0.02, 820 + i, 9), 0.01, 0.01, paper('#fbf7ee'), whiteEdge);
    g.add(m);
    return { m, a: (i / 9) * Math.PI * 2 };
  });
  const bubs = [...Array(4)].map((_, i) => {
    const b = new THREE.Group(),
      r = 0.05 + (i % 2) * 0.03;
    b.add(card(circlePts(r, 840 + i, 14), 0.01, paper('#eef8fb'), whiteEdge));
    g.add(b);
    return { m: b, ph: i / 4, a: i * 1.9, r: 0.12 + (i % 2) * 0.08 };
  });
  /* what she finds */
  const boot = S.figure('vijver-laars', PROPS.laars),
    fish = S.figure('vijver-vis', PROPS.vis),
    frog = S.figure('vijver-kikker', KIKKER),
    rubber = S.figure('vijver-badeendje', BADEENDJE);
  for (const f of [boot, fish, frog, rubber]) {
    f.g.visible = false;
    f.thing = true;
  }
  boot.g.scale.setScalar(1.6);
  fish.g.scale.setScalar(1.4);
  frog.g.scale.setScalar(1.3);
  rubber.g.scale.setScalar(1.2);
  let floating = false,
    fu = 0; // (the rubber duckling, once set on the water)
  rubber.onTap = () => {
    if (!floating) return;
    rubber.hopV = 1.2;
    sfx.peep();
  };
  const film = {
    cinema: true,
    look: [wx, wz],
    rate: 1,
    shot: { span: 6.2, tall: 4.4, rise: 0.2, riseTall: 0.3, ly: 0.2, fx: 1, fz: 1, lag: 1, dof: 0.9, range: 2.2 },
    step() {}
  };
  // a leap from the bank into the water or back: k 0 to 1, from one spot and depth to another
  const leap = (k, x0, z0, h0, x1, z1, h1) => {
    girl.x = x0 + (x1 - x0) * k;
    girl.z = z0 + (z1 - z0) * k;
    girl.lift = h0 + (h1 - h0) * k + Math.sin(k * Math.PI) * 1.1;
    girl.floatY = girl.y = ground;
    girl.view = 'front';
    girl.poseName = 'up';
    film.mask = true;
  };
  let t = IDLE,
    back = false,
    n = 0,
    kind = null;
  const finds = { laars: 0, kikker: 0, badeendje: 0 };
  const splash = (x, z, k = 12, v = 2.4) => S.confetti(x, y + 0.2, z + 0.05, SPLASH, k, undefined, v);
  const dive = () => {
    if (S.playing() || t > IDLE) return;
    if (!S.gear.snorkel) {
      S.walkThen(
        bx,
        bz,
        () => {
          girl.face = 1;
          think.show(3, girl);
          sfx.rustle();
        },
        0.5
      );
      return;
    }
    S.walkThen(
      bx,
      bz,
      () => {
        if (S.playing() || t > IDLE) return;
        kind = FINDS[n % FINDS.length];
        n++;
        t = -LEAP - READY;
        back = false;
        film.mask = true;
        film.maskUp = 0.5;
        S.play(film);
        sfx.rustle();
      },
      0.2
    );
  };
  S.tap(g, dive, 'vijverduik');
  // back up out of the depths: from the ring, a leap onto the bank (the way down is only S.through, never walked into)
  let up = -1;
  const emerge = () => {
    up = 0;
    girl.g.visible = true;
    // (her baby waits on the bank beside where she will land, not on top of it)
    if (!S.uni.away) {
      S.uni.x = bx - 1.2;
      S.uni.z = bz + 0.1;
    }
    S.play(film);
    leap(0, wx, wz, DEEP, bx, bz, 0);
    sfx.splash();
    sfx.boing();
    splash(wx, wz, 18, 3);
  };
  S.door('vijverduik', [at[0], at[1], at[0] + 0.01, at[1] + 0.01], shore, [1, 0], false, emerge, null, () => false);
  const held = f => {
    const h = S.head();
    f.x = h.x;
    f.z = h.z + 0.06;
    f.floatY = f.y = h.y - 0.03;
    f.face = 1;
  }; // (on top of her head: in the water her arms are under it)
  return {
    state: () => ({ dives: n, diving: t > IDLE, wishing: think.on(), kind: t > IDLE ? kind : null, finds: { ...finds }, floating }),
    step({ dt, time }) {
      for (const f of foam) {
        const a = f.a + time * 0.3;
        f.m.position.set(Math.cos(a) * 0.42, 0, Math.sin(a) * 0.28);
      }
      for (const b of bubs) {
        const k = (time * 0.5 + b.ph) % 1;
        b.m.position.set(Math.cos(b.a) * b.r, 0.03 + k * 0.4, Math.sin(b.a) * b.r * 0.6);
        b.m.scale.setScalar(k < 0.85 ? 0.5 + k * 0.7 : 0);
      }
      // the rubber duckling bobs about behind the ducks, round the pond
      if (floating && t <= IDLE) {
        fu += dt * 0.35;
        const lead = ducks[0];
        const [tx, tz] = lead
          ? [lead.x - Math.cos(fu) * 0.5, lead.z + 0.3]
          : [wx + Math.cos(fu) * 0.6, wz + Math.sin(fu) * 0.3];
        rubber.x += (tx - rubber.x) * Math.min(1, dt * 0.8);
        rubber.z += (tz - rubber.z) * Math.min(1, dt * 0.8);
        rubber.floatY = rubber.y = y + 0.01 + Math.sin(time * 2.2) * 0.012;
        rubber.tilt = Math.sin(time * 1.7) * 0.08;
        rubber.face = lead ? lead.face : 1;
      }
      think.step(dt);
      if (up >= 0) {
        up += dt;
        const k = Math.min(1, up / LEAP);
        film.look = [wx, wz];
        leap(k, wx, wz, DEEP, bx, bz, 0);
        if (k >= 1) {
          up = -1;
          girl.lift = 0;
          girl.floatY = undefined;
          girl.poseName = null;
          if (S.playing() === film) S.stopPlay();
        }
        return;
      }
      if (t <= IDLE) return;
      const was = t;
      t += dt;
      film.look = [wx, wz];
      // on the bank, facing the water: the mask comes down onto her face, and a moment to look
      if (t < -LEAP) {
        const k = Math.min(1, (t + LEAP + READY) / PUT_ON);
        film.maskUp = 0.5 * (1 - k * k);
        girl.face = 1;
        girl.view = 'side';
        girl.poseName = k < 1 ? 'up' : null;
        film.look = [(wx + bx) / 2, wz];
        // (her baby steps round behind her, so it never stands in front of her: first back, then past her. It follows her
        // no further meanwhile, `stay`: it fluttered over to her right across the mask)
        if (!S.uni.away) {
          S.uni.stay = 3;
          const dz = bz - 0.6 - S.uni.z,
            dx = dz < -0.1 && Math.abs(S.uni.x - bx) < 1.3 ? 0 : bx - 1.1 - S.uni.x,
            l = Math.hypot(dx, dz);
          if (l > 0.05) {
            S.uni.x += (dx / l) * Math.min(l, 2.4 * dt);
            S.uni.z += (dz / l) * Math.min(l, 2.4 * dt);
          }
        }
        return;
      }
      // the leap in
      if (was < -LEAP) {
        film.maskUp = 0;
        sfx.boing();
      }
      if (t < 0) {
        leap(1 + t / LEAP, bx, bz, 0, wx, wz, DEEP);
        return;
      }
      if (was < 0) {
        sfx.splash();
        splash(wx, wz, 16, 2.8);
        girl.g.visible = false;
        // (as long as the crown lies down there, the leap goes on into the depths, seen from the side)
        if (!S.gear.crown) {
          t = IDLE;
          n--;
          girl.lift = 0;
          girl.floatY = undefined;
          girl.poseName = null;
          if (S.playing() === film) S.stopPlay();
          S.through('vijverduik');
          return;
        }
      }
      // the leap back out, at the end
      if (back) {
        const k = Math.min(1, (t - 5.6) / LEAP);
        leap(k, wx, wz, DEEP, bx, bz, 0);
        if (k >= 1) {
          t = IDLE;
          girl.lift = 0;
          girl.floatY = undefined;
          girl.poseName = null;
          if (S.playing() === film) S.stopPlay();
        }
        return;
      }
      // under: bubbles come up where she went down, and the ducks paddle over to peer
      if (t < 2.4) {
        if (Math.floor(t * 5) !== Math.floor(was * 5))
          S.confetti(wx + (Math.random() - 0.5) * 0.3, y + 0.1, wz, ['#eef8fb', '#fbf7ee'], 2, undefined, 0.7);
        ducks.forEach((d, i) => {
          const tx = wx + (i ? 0.75 : -0.75),
            tz = wz + 0.15,
            dx = tx - d.x,
            dz = tz - d.z,
            l = Math.hypot(dx, dz);
          if (l > 0.05) {
            d.x += (dx / l) * Math.min(l, 0.9 * dt);
            d.z += (dz / l) * Math.min(l, 0.9 * dt);
          }
          d.face = i ? -1 : 1;
        });
        if (was < 1.5 && t >= 1.5) {
          ducks.forEach(d => {
            d.hopV = 1.2;
          });
          sfx.quack();
        }
        return;
      }
      // up she pops, with it held high
      const f = kind === 'laars' ? boot : kind === 'kikker' ? frog : rubber;
      if (was < 2.4) {
        girl.g.visible = true;
        film.mask = true;
        girl.hopV = 3.2;
        girl.poseName = 'up';
        girl.view = 'front';
        sfx.splash();
        sfx.boing();
        splash(wx, wz, 18, 3);
        f.g.visible = true;
        f.tilt = 0;
        finds[kind]++;
        S.coins.reward('vijver-' + kind, wx, y + 1.6, wz);
      }
      girl.poseName = 'up';
      girl.view = 'front';
      girl.lift = DEEP;
      girl.floatY = girl.y = ground;
      if (kind === 'laars') {
        if (t < 4.6) {
          held(boot);
          boot.tilt = t > 3.2 ? -1.1 : 0;
        } // held up, then tipped over
        if (t > 3.2 && t < 4.4 && Math.floor(t * 8) !== Math.floor(was * 8))
          S.confetti(boot.x + 0.15, boot.y + 0.1, boot.z, ['#8fc3cc', '#bfe6e2'], 3, undefined, 0.8); // the water pours out
        if (was < 3.6 && t >= 3.6) {
          fish.g.visible = true;
          sfx.boing();
        }
        if (fish.g.visible) {
          const k = Math.min(1, (t - 3.6) / 1.0);
          fish.x = boot.x + 0.2 + k * 1.1;
          fish.z = boot.z;
          fish.floatY = fish.y = boot.y + Math.sin(k * Math.PI) * 0.7 - k * (boot.y - y);
          fish.tilt = -1 + k * 2;
          fish.face = 1;
          if (k >= 1) {
            fish.g.visible = false;
            splash(fish.x, fish.z, 10);
            sfx.splash();
            ducks.forEach(d => {
              d.hopV = 1.6;
            });
            sfx.quack();
          }
        }
        if (t > 4.6) boot.g.visible = false;
      } else if (kind === 'kikker') {
        if (t < 4.4) {
          const h = S.head();
          frog.x = h.x;
          frog.z = h.z + 0.06;
          frog.floatY = frog.y = h.y - 0.02;
          frog.face = Math.sin(t * 2) > 0 ? 1 : -1;
        } // on her head, looking round
        if ([3.0, 3.6].some(a => was < a && t >= a)) {
          frog.hopV = 1.2;
          sfx.frog();
        } // kwaak, kwaak
        if (t >= 4.4) {
          const k = Math.min(1, (t - 4.4) / 0.8);
          const h = S.head();
          frog.x = h.x - k * 1.0;
          frog.z = h.z + 0.06;
          frog.floatY = frog.y = h.y - 0.02 + Math.sin(k * Math.PI) * 0.5 - k * (h.y - y);
          frog.face = -1;
          if (k >= 1 && frog.g.visible) {
            frog.g.visible = false;
            splash(frog.x, frog.z, 8);
            sfx.splash();
          }
        }
      } else {
        if (t < 3.8) {
          held(rubber);
          if (was < 3.0 && t >= 3.0) sfx.peep();
          if (was < 3.3 && t >= 3.3) {
            ducks.forEach(d => {
              d.hopV = 1.4;
            });
            sfx.quack();
          }
        } // the ducks: a new little one?
        else if (!floating) {
          floating = true;
          rubber.x = wx + 0.45;
          rubber.z = wz + 0.1;
          rubber.floatY = rubber.y = y + 0.01;
          sfx.splash();
          splash(rubber.x, rubber.z, 6, 1.4);
        }
      }
      if (t > 5.6) {
        back = true;
        for (const q of [boot, fish, frog]) q.g.visible = false;
        sfx.boing();
        splash(wx, wz, 10, 1.6);
      }
    }
  };
}
