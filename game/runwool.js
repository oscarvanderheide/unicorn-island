// Grandma's runaway wool: how the witch's smallest button (potion.js) is got. Once the witch wants it, a tap on grandma, and:
//   she holds the button up on its thread. Her cat on the sill above her sees it dangle, wiggles, and jumps
//   it lands on the ball of wool, button and all, and off it rolls with the cat running on top: through the pigeons, once round
//   the fountain, past the old man, and bonk, into the lantern beside the shop. Its thread stays behind on the ground
//   she follows the thread with her own steps, and at its end sits the cat, tied up, the button on its nose
//   a tap on it: a ripple runs home along the thread, a breath, the thread snaps taut, and grandma hauls it in, back the way it came. It
//   never gets further ahead of her than the picture is wide: when she lags it sits and waits
//   at grandma's feet it has to sneeze: the wool flies off, and the button is hers in the film of the witch's things (giftFilm)
// All in the square's own picture, no camera of its own, and she may walk off at any moment: everything waits as it is.
import { THREE, paper } from './kit.js';
import { BALL, TURNS } from './woolcards.js';
import { WOOLLY } from './people3.js';
import { OMA_KNIT, OMA_THREAD } from './people.js';

// the way it rolls, in the village's own measure: from grandma's feet to the lantern. The fountain is at (1, 0)
const ROUND = (a, r) => [1 + Math.cos(a) * r, Math.sin(a) * r],
  WAY = [
    [8.7, 2.6],
    [7.3, 2.95],
    [5.6, 2.85],
    [4.1, 2.25],
    [2.6, 1.65],
    ROUND(1.75, 1.5),
    ...[2.4, 3.05, 3.7, 4.35, 5.0, 5.65, 6.3, 6.95].map(a => ROUND(a, 1.42)),
    ROUND(7.6, 1.62),
    [-0.5, 1.95],
    [-2.2, 2.1],
    [-3.9, 2.1],
    [-5.7, 1.75],
    [-7.4, 1.2],
    [-8.75, 0.72]
  ];
const GAP = 0.05, // (between two points of the thread)
  WIDE = 0.065,
  AHEAD = 5.2, // (so far it gets ahead of her before it waits)
  NEAR = 3.4,
  BACK = 0.5;
const clamp = (k, a = 0, b = 1) => Math.max(a, Math.min(b, k)),
  mix = (a, b, k) => a + (b - a) * k,
  soft = k => k * k * (3 - 2 * k);

/** `film`: the witch's thing goes over to her (giftFilm), `KNOP`: the button's drawing */
export function runWool(S, { oma, cat, pigeons, feeder }, KNOP, film) {
  const { girl, sfx } = S,
    own = oma.f.onTap,
    [ox, oz] = S.at([0, 0]),
    ball = S.figure('wolbol', BALL),
    knop = S.figure('knoop-draad', KNOP);
  for (const q of [ball, knop]) {
    q.thing = q.critter = q.still = true;
    q.turns = 0;
    q.with = oma.f;
  }
  knop.g.visible = false;
  knop.g.scale.setScalar(2);

  /* ---------------- the way, and the thread on it ---------------- */
  const line = [];
  {
    const c = new THREE.CatmullRomCurve3(WAY.map(p => new THREE.Vector3(...S.at(p)).set(S.at(p)[0], 0, S.at(p)[1])), false, 'centripetal'),
      n = Math.round(c.getLength() / GAP);
    for (const p of c.getSpacedPoints(n)) line.push([p.x, S.heightAt(p.x, p.z) ?? 0, p.z]);
  }
  const N = line.length,
    END = (N - 1) * GAP,
    /** the place `s` steps along it, and which way it goes there */
    on = s => {
      const u = clamp(s / GAP, 0, N - 1.001),
        i = Math.floor(u),
        k = u - i,
        a = line[i],
        b = line[i + 1];
      return { x: mix(a[0], b[0], k), y: mix(a[1], b[1], k), z: mix(a[2], b[2], k), dx: (b[0] - a[0]) / GAP, dz: (b[2] - a[2]) / GAP };
    };
  const LEAD = 14, // (from her hand down to where it lies on the ground)
    ribbon = n => {
      const g = new THREE.BufferGeometry(),
        idx = [];
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3));
      g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 6).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
      g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 4), 2));
      for (let i = 0; i < n - 1; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3);
      g.setIndex(idx);
      const m = new THREE.Mesh(g, paper(WOOLLY[0], { side: THREE.DoubleSide }));
      m.frustumCulled = false;
      m.castShadow = false;
      m.userData.live = m.userData.walkIn = true;
      m.visible = false;
      S.root.add(m);
      return m;
    },
    thread = ribbon(N),
    lead = ribbon(LEAD);
  // (it hangs in the air: its lit side is towards us)
  for (let i = 0; i < LEAD * 2; i++) lead.geometry.attributes.normal.setXYZ(i, 0, 0.8, 0.6);
  let slack = 1, // 1: lies there loosely, 0: taut
    wave = null, // a ripple on its way along it: { s, v }
    laid = '';
  const layThread = s => {
    const key = [s.toFixed(2), slack.toFixed(2), wave ? wave.s.toFixed(2) : ''].join('|');
    if (key === laid) return;
    laid = key;
    const P = thread.geometry.attributes.position,
      n = clamp(Math.ceil(s / GAP) + 1, 2, N);
    for (let i = 0; i < n; i++) {
      const q = on(Math.min(i * GAP, s)),
        u = i * GAP,
        // (never quite straight where nobody pulls)
        off = slack * (Math.sin(u * 2.1) * 0.06 + Math.sin(u * 5.3 + 1) * 0.035) * Math.min(1, u, (s - u) * 2),
        up = wave ? 0.26 * Math.exp(-(((u - wave.s) / 0.32) ** 2)) : 0,
        nx = -q.dz,
        nz = q.dx,
        y = q.y + 0.022 + (1 - slack) * 0.035 + up;
      for (const [j, m] of [
        [0, -1],
        [1, 1]
      ])
        P.setXYZ(i * 2 + j, q.x - ox + nx * (off + (m * WIDE) / 2), y, q.z - oz + nz * (off + (m * WIDE) / 2));
    }
    P.needsUpdate = true;
    thread.geometry.setDrawRange(0, (n - 1) * 6);
  };
  /** a thread through the air from a to b, hanging through by `sag`: turned towards us */
  const air = (a, b, sag) => {
    const P = lead.geometry.attributes.position;
    for (let i = 0; i < LEAD; i++) {
      const k = i / (LEAD - 1),
        x = mix(a[0], b[0], k) - ox,
        y = mix(a[1], b[1], k) - Math.sin(k * Math.PI) * sag,
        z = mix(a[2], b[2], k) - oz,
        dx = b[0] - a[0],
        dy = b[1] - a[1] - Math.cos(k * Math.PI) * Math.PI * sag,
        l = Math.hypot(dx, dy) || 1,
        // (wound so that its front is towards us, whichever way it runs)
        w = dx < 0 ? -0.034 : 0.034;
      for (const [j, m] of [
        [0, -1],
        [1, 1]
      ])
        P.setXYZ(i * 2 + j, x - ((dy / l) * m * w) / 2, Math.max(0.02, y + ((dx / l) * m * w) / 2), z);
    }
    P.needsUpdate = true;
  };

  /* ---------------- who is where ---------------- */
  let mode = 'rest', // rest | wait | show | leap | land | roll | bonk | tied | ring | taut | haul | home | sneeze | after
    t = 0,
    s = 0, // how far along the way the ball, or the cat, is
    v = 0,
    turned = 0,
    lent = null, // the cat, while it is ours
    from = null,
    waits = false,
    aside = 0,
    called = 0,
    gave = 0;
  const HOME = 0.12,
    go = m => {
      mode = m;
      t = 0;
    },
    at = (sec, dt) => t >= sec && t - dt < sec,
    dist = (x, z) => Math.hypot(girl.x - x, girl.z - z),
    size = () => mix(1, 0.72, s / END),
    top = () => 0.36 * size(),
    hand = () => oma.f.point(OMA_THREAD[oma.f.frame] || OMA_KNIT[oma.f.frame] || OMA_KNIT[0]);
  /** the ball at s, standing on the ground */
  const putBall = () => {
    const q = on(s);
    ball.x = q.x;
    ball.z = q.z;
    ball.floatY = ball.y = q.y;
    ball.g.scale.setScalar(size());
    const n = ((Math.floor(turned / ((Math.PI * 0.4) / TURNS)) % TURNS) + TURNS) % TURNS;
    ball.setFrame(n + (['leap', 'rest', 'wait', 'show', 'home', 'sneeze', 'after'].includes(mode) ? 0 : TURNS));
    return q;
  };
  /** what flies up from the pigeons as something comes by */
  const shoo = (x, z) => {
    for (const b of pigeons.birds) if (Math.hypot(b.f.x - x, b.f.z - z) < 1.35 && ['eat', 'perch'].includes(b.mode)) pigeons.off(b, x, z);
    if (Math.abs(x - feeder.f.x) < 0.25 && !feeder.f.hopV && !(feeder.f.hop > 0)) feeder.f.hopV = 1.7;
  };
  /** beside the cat at grandma's feet, where she hides nothing of it */
  const ASIDE = () => [oma.f.x - 2.25, oma.f.z + 0.75];
  const ripple = home => {
    wave = home ? { s, v: -15 } : { s: 0, v: 13 };
    sfx.swish(1);
  };

  /* ---------------- taps ---------------- */
  const start = () => {
    if (mode !== 'rest' || S.playing()) return;
    S.faceTo(oma.f.x, oma.f.z);
    go('wait');
  };
  oma.f.onTap = () => {
    if (film.busy()) return;
    if (mode === 'rest') {
      if (!S.bits.wants('knoop')) {
        if (own) own();
        return;
      }
      // (a good way before her: there the square with its fountain is in the picture, and the ball goes by behind her, over her head)
      S.walkThen(oma.f.x - 1.95, oma.f.z + 2.3, start, 0.9);
    } else if (mode === 'tied') {
      // (that way! A ripple runs off along the thread)
      oma.hello();
      if (!wave) ripple(false);
    } else oma.f.hopV ||= 1;
  };
  const pull = () => {
    if (mode !== 'tied' || S.playing()) return;
    S.faceTo(cat.f.x, cat.f.z);
    girl.hopV = 1.8;
    sfx.meow();
    ripple(true);
    go('ring');
  };
  const tapCat = () => {
    if (mode === 'tied') {
      const q = on(s);
      if (dist(q.x, q.z) < 1.5 && !S.riding()) pull();
      else S.walkThen(q.x + 0.85, q.z + 0.35, pull, 0.8);
    } else if (mode === 'home') S.walkThen(...ASIDE(), () => {}, 0.5);
    else if (mode === 'haul') sfx.meow();
  };

  return {
    ball,
    tapCat,
    state: () => ({ mode, t: +t.toFixed(2), s: +s.toFixed(2), end: +END.toFixed(2), waits, gave, at: [cat.f.x - ox, cat.f.z - oz].map(n => +n.toFixed(2)) }),
    step({ dt }) {
      dt = Math.min(dt, 0.05);
      t += dt;
      if (wave) {
        wave.s += wave.v * dt;
        if (wave.s < -0.6 || wave.s > s + 0.6) wave = null;
      }
      const loose = mode === 'taut' || (mode === 'haul' && !waits) ? 0 : 1;
      slack += clamp(loose - slack, -dt * 5, dt * 1.6);

      /* ---- grandma holds it up, and the cat has seen it ---- */
      if (mode === 'wait') {
        // (her scarf may still be at something, or the cat hang from its sill)
        if (!oma.busy() && (lent = cat.lend(tapCat))) {
          from = lent.at;
          sfx.rustle();
          go('show');
        }
      } else if (mode === 'show') {
        oma.show(t < 0.35 ? 4 : t < 0.6 ? 5 : 6);
        if (at(0.6, dt)) {
          oma.f.hopV = 1.2;
          sfx.hello();
        }
        const d = t - 1.5;
        cat.f.setFrame(d < 0 ? (t < 0.7 ? 0 : 6) : d > 0.35 && Math.floor(d * 9) % 2 ? 3 : 2);
        lent.put(from.p, from.yaw, d < 0 ? 1 : from.p[0] > hand().x ? -1 : 1, from.a);
        if (at(1.5, dt)) sfx.sniff();
        if (t > 2.9) {
          sfx.whoosh();
          sfx.meow();
          go('leap');
        }
      } else if (mode === 'leap') {
        const q = on(0),
          k = clamp(t / 0.72),
          to = [q.x, q.y + top(), q.z + 0.01],
          p = from.p.map((n, i) => mix(n, to[i], k));
        p[1] += 4 * 0.42 * k * (1 - k);
        cat.f.setFrame(4);
        lent.put(p, mix(from.yaw, 0, k), to[0] < from.p[0] ? -1 : 1, 0);
        if (k > 0.6) oma.show(7);
        if (k >= 1) {
          sfx.thud(0.3);
          sfx.squeak();
          go('land');
        }
      } else if (mode === 'land') {
        // a breath: there it stands, on a ball
        const q = putBall(),
          w = Math.sin(t * 13) * 0.12 * Math.min(1, t * 1.6);
        cat.f.setFrame(t < 0.2 ? 5 : 22 + (Math.floor(t * 5) % 2));
        lent.put([q.x, q.y + top(), q.z + 0.01], 0, -1, w);
        ball.x += w * 0.3;
        if (t > 1.05) {
          v = 0.4;
          sfx.baleRoll?.(0.7);
          go('roll');
        }
      } else if (mode === 'roll') {
        /* ---- off it goes ---- */
        v = Math.min(4.6, v + dt * 3.4);
        s = Math.min(END, s + v * dt);
        const q = on(s);
        turned += Math.sign(q.dx || 1) * v * dt;
        putBall();
        cat.f.setFrame(22 + (Math.floor(t * 11) % 2));
        lent.put(
          [q.x, q.y + top() + Math.abs(Math.sin(t * 17)) * 0.03, q.z + 0.01],
          0,
          Math.abs(q.dx) < 0.25 ? cat.f.face : Math.sign(q.dx),
          Math.sin(t * 9) * 0.16
        );
        oma.show(t < 2.4 ? 7 : 5);
        // (she turns to look after it)
        if (!girl.walking && !S.playing() && Math.abs(girl.x - q.x) > 0.5) S.faceTo(q.x, q.z);
        shoo(q.x, q.z);
        if (Math.floor(t * 2.6) !== Math.floor((t - dt) * 2.6)) sfx.swish(1);
        if (at(1.2, dt) || at(4.2, dt)) sfx.meow();
        if (s >= END) {
          sfx.bonk(0.6);
          S.confetti(q.x - 0.25, q.y + 0.3, q.z, [WOOLLY[0], WOOLLY[1], '#fbf5ea'], 12, undefined, 2);
          ball.g.visible = false;
          go('bonk');
        }
      } else if (mode === 'bonk') {
        const q = on(s),
          k = clamp(t / 0.55);
        cat.f.setFrame(k < 1 ? 4 : 17);
        lent.put([q.x, q.y + (1 - k) * top() + 4 * 0.5 * k * (1 - k), q.z], 0, k < 1 ? -1 : 1, k < 1 ? k * 0.5 : 0);
        if (k >= 1) {
          sfx.thud(0.6);
          sfx.rustle();
          called = 0;
          go('tied');
        }
      } else if (mode === 'tied' || mode === 'ring' || mode === 'taut') {
        /* ---- there it sits ---- */
        const q = on(s),
          close = dist(q.x, q.z) < 4.2,
          // (it wriggles and waves its one free paw, more when she is there)
          u = t % (close ? 2.4 : 5),
          wr = mode !== 'taut' && u < 0.9;
        cat.f.setFrame(wr && Math.floor(u * 7) % 2 === 0 ? 18 : 17);
        lent.put([q.x, q.y, q.z], 0, girl.x < q.x - 0.4 ? -1 : 1, wr ? Math.sin(u * 14) * 0.05 : 0);
        if (mode === 'tied') {
          oma.show(t < 1.5 ? 5 : null);
          if (close && t - called > 4.8) {
            called = t;
            sfx.meow();
          }
        }
        if (mode === 'ring' && t > END / 15 + 0.55) {
          // (grandma has felt it)
          wave = { s: 0, v: 40 };
          go('taut');
        }
        if (mode === 'taut') {
          if (at(0.3, dt)) sfx.boing();
          if (t > 0.95) {
            v = 0;
            waits = false;
            sfx.meow();
            go('haul');
          }
        }
      } else if (mode === 'haul') {
        /* ---- and home, on its bottom ---- */
        const q = on(s),
          h = on(HOME),
          far = dist(q.x, q.z),
          // (is she behind it? Then it waits for her when the picture gets too small for the two of them)
          behind = dist(h.x, h.z) > Math.hypot(q.x - h.x, q.z - h.z);
        if (waits ? !behind || far < AHEAD - 1.6 : behind && far > AHEAD) {
          waits = !waits;
          t = 0;
          if (!waits) sfx.boing();
        }
        v = waits ? Math.max(0, v - dt * 14) : Math.min(4.4, v + dt * 7);
        s = Math.max(HOME, s - v * dt);
        // (she pulls hand over hand; nobody but who stands there sees it)
        oma.show(waits ? 12 : 11 + (Math.floor(t * 5) % 2));
        const slides = v > 0.6,
          way = Math.abs(q.dx) < 0.25 ? cat.f.face : -Math.sign(q.dx);
        cat.f.setFrame(slides ? 19 : waits && t % 1.6 < 0.8 && Math.floor(t * 6) % 2 ? 18 : 17);
        // (round behind her, where she stands or walks on the thread)
        const by = clamp(1 - (Math.abs(girl.x - q.x) - 0.35) / 0.5) * clamp(0.36 - (girl.z - q.z), 0, girl.z > q.z - 0.3 ? 0.66 : 0);
        aside += clamp(by - aside, -dt * 1.6, dt * 1.6);
        lent.put([q.x, q.y + (slides ? Math.abs(Math.sin(t * 15)) * 0.025 : 0), q.z - aside], 0, slides ? way : girl.x < q.x ? -1 : 1, slides ? Math.sin(t * 11) * 0.05 : 0);
        if (slides) {
          shoo(q.x, q.z);
          if (Math.floor(t * 9) !== Math.floor((t - dt) * 9))
            S.confetti(q.x - way * 0.2, q.y + 0.05, q.z + 0.05, ['#e9dcc0', '#d9c6a2'], 1, undefined, 0.9);
          if (Math.floor(t * 3) !== Math.floor((t - dt) * 3)) sfx.swish(1);
        } else if (waits && at(1.2, dt)) sfx.meow();
        if (s <= HOME) {
          sfx.thud(0.4);
          oma.show(8);
          sfx.giggle();
          go('home');
        }
      } else if (mode === 'home') {
        /* ---- something tickles ---- */
        const q = on(s),
          here = dist(q.x, q.z) < NEAR && !S.playing() && !S.riding() && !girl.walking;
        cat.f.setFrame(17);
        lent.put([q.x, q.y, q.z], 0, 1, 0);
        oma.show(t < 1.6 ? 8 : 0);
        if (!here) t = Math.min(t, 1.2);
        if (t > 1.7) {
          // (she stands before it: a few steps aside first, or she would miss it)
          if (Math.abs(girl.x - q.x) < 0.6 && girl.z > q.z) {
            t = 1;
            S.walkThen(...ASIDE(), () => {}, 0.3);
          } else {
            sfx.sniff();
            go('sneeze');
          }
        }
      } else if (mode === 'sneeze') {
        const q = on(s),
          k = t < 1.1 ? Math.floor(t * 6) % 2 : 0;
        cat.f.setFrame(t < 1.1 ? 20 : t < 1.42 ? 21 : 6);
        // (it sneezes itself out of the wool, backwards)
        const u = clamp((t - 1.1) / 0.32);
        lent.put([q.x - BACK * u, q.y + 0.5 * u * (1 - u), q.z + 0.1 * u], 0, 1, t < 1.1 ? -t * 0.1 + k * 0.03 : 0);
        if (at(0.55, dt)) sfx.sniff();
        if (at(0.9, dt)) sfx.sneeze();
        if (at(1.1, dt)) {
          // (atchoo! Off flies the button, and the wool with it)
          const [nx, ny] = [q.x + 0.12, q.y + 0.32];
          S.confetti(nx, ny, q.z + 0.1, ['#fbf5ea', '#dff0f2'], 12, undefined, 2);
          oma.show(7);
          if (S.playing()) S.stopPlay();
          film.give(nx, ny, q.z + 0.1);
          gave++;
        }
        if (at(1.42, dt)) {
          S.confetti(q.x, q.y + 0.2, q.z, [WOOLLY[0], WOOLLY[1], WOOLLY[2]], 14, undefined, 1.8);
          sfx.rustle();
        }
        if (t > 2 && !film.busy()) go('after');
      } else if (mode === 'after') {
        // it washes a paw as if nothing happened, and up it goes to its sill
        const q = on(s);
        oma.show(t < 2 ? 8 : null);
        if (at(0.1, dt)) sfx.giggle();
        cat.f.setFrame(t < 0.5 ? 6 : 7);
        lent.put([q.x - BACK, q.y, q.z + 0.1], 0, 1, 0);
        if (t > 2.4) {
          lent.back([q.x - BACK, q.y, q.z + 0.1]);
          lent = null;
          s = turned = 0;
          go('rest');
        }
      }

      /* ---- the ball at her feet, the button on its thread, and the thread ---- */
      const calm = ['rest', 'wait', 'show', 'leap', 'after'].includes(mode) || (mode === 'sneeze' && t > 1.42);
      if (calm) {
        ball.g.visible = true;
        putBall();
      } else if (!['land', 'roll'].includes(mode)) ball.g.visible = false;
      const h = hand();
      knop.g.visible = (mode === 'show' && t > 0.6) || (mode === 'leap' && t < 0.6);
      if (knop.g.visible) {
        const a = mode === 'show' ? Math.sin(t * 4.2) * 0.35 * clamp((t - 0.6) * 2) : 0;
        knop.x = h.x + Math.sin(a) * 0.3;
        knop.z = h.z + 0.02;
        knop.floatY = knop.y = h.y - 0.3 * Math.cos(a) - 0.26;
        knop.tilt = a;
        // (the cat has it: down with its paws)
        if (mode === 'leap' && t > 0.45) {
          knop.x = cat.f.x - 0.2;
          knop.z = cat.f.z + 0.03;
          knop.floatY = knop.y = cat.f.y + 0.3;
        }
      }
      const out = !calm && !(mode === 'sneeze') && !(mode === 'home' && s <= HOME);
      thread.visible = out && s > 0.3;
      if (thread.visible) layThread(s);
      lead.visible = knop.g.visible || out;
      if (knop.g.visible && t < 9) air([h.x, h.y, h.z + 0.01], [knop.x, knop.y + 0.24, knop.z + 0.01], 0);
      else if (out) {
        const g = on(Math.min(s, 0.05));
        air([h.x, h.y, h.z + 0.02], [g.x, g.y + (s < 0.3 ? 0.2 : 0.025), g.z], 0.22 * slack);
      }
    }
  };
}
