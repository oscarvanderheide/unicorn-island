// Inside the farm's hen house (henhouse.js): she crawled in, and it is bigger than it looks. Low walls of old boards, straw
// all over the floor, three nests along the back, and on the right a ladder of perches with a heap of straw beside it.
//   three chicks   sit on the perches and learn to fly. Every tap on one is its next try: first head over heels into the straw,
//                  two feet in the air; then a somersault; the third time it really flies, a round through the room, and lands
//                  on her head. There it rides along, and the others can come and sit on top of it. A tap: home to its perch
//   the hen        sits on the middle nest. A tap: she gets up and looks under her, and there lies a coin (after that: an egg)
//   coins          in the two other nests and in a corner of the straw
//   the straw      flies up round her feet wherever she walks
//   out            walking down off the front, over the mat, and she crawls out backwards
import { THREE, paper, slab, blob, card, whiteEdge, edgeMat, rng, clamp } from './kit.js';
import { E, C, U, P as CUT, piece, line } from './cut.js';
import { roomShell, roomShot } from './rooms.js';
import { standCard, partCard } from './cardfield.js';
import { ANIMALS } from './animals.js';
import { YARDHEN } from './farmcards.js';

const W = 5.2,
  D = 3.3,
  H = 1.9,
  STRAW = ['#f0cf7c', '#d9a94e', '#fbe7ae'];
/** a heap of straw, `n` lumps wide, stalks sticking out of it */
const heap = (w, h, seed, back) => ({
  w,
  h,
  draw(g) {
    const R = rng(seed),
      n = Math.round(w / 46),
      cols = back ? ['#B98A3C', '#C99A45'] : ['#D9A94E', '#EBC568'];
    cols.forEach((c, k) => {
      const at = Array.from({ length: n }, (_, i) => {
        const u = (i + 0.5) / n;
        return [22 + u * (w - 44), h - 16, 32, (h - 34) * (0.5 + 0.5 * Math.sin(u * Math.PI)) * (k ? 0.68 : 1)];
      });
      piece(g, c, U(...at.map(q => E(...q)), CUT([[14, h - 26], [w - 14, h - 26], [w - 10, h - 8], [10, h - 8]])), 0.7);
      for (const [x, , , ry] of at)
        for (let i = 0; i < 4; i++) {
          const px = x + (R() - 0.5) * 34,
            py = h - 14 - ry * (0.2 + R() * 0.65),
            a = (R() - 0.5) * 2.2;
          line(g, k ? '#FBE7AE' : '#EBC568', 4, [[px, py], [px + Math.sin(a) * 20, py - Math.cos(a) * 14]]);
        }
    });
  }
});
const EGG = {
  w: 60,
  h: 74,
  draw(g) {
    piece(g, '#F6EBDA', U(E(30, 42, 21, 25), E(30, 34, 17, 23)));
  }
};

export default {
  name: 'kippenhok',
  build(S) {
    const { girl, sfx } = S,
      root = S.root;
    const { put, box, P } = roomShell(S, {
      W,
      D,
      H,
      floor: '#a87c55',
      boards: '#8a6242',
      wall: '#a9794a',
      side: '#96683d',
      dark: '#33261f',
      skirt: null,
      windows: [[1.55, 1.42, 0.5, 0.42]],
      frame: '#fcf3e0',
      door: 'kippenhok',
      mat: '#c4574f',
      arrive: () => {
        girl.lift = 0;
        girl.poseName = null;
        girl.hopV = 1.2;
        const [x, z] = [girl.x, girl.z];
        S.confetti(x, 0.7, z + 0.1, STRAW, 12, undefined, 1.5);
      }
    });
    // the back wall: old boards of three browns side by side, not all as long; none before the window
    const R = rng(77),
      BOARDS = ['#b98654', '#ad7b4b', '#c4925f'].map(P);
    for (let i = 0; i < 16; i++) {
      const w = W / 16,
        x = -W / 2 + (i + 0.5) * w,
        over = Math.abs(x - 1.55) < 0.25 + 0.07 + w / 2;
      for (const [a, b] of over ? [[0, 1.12], [1.72, H]] : [[0, H - R() * 0.05]])
        put(card([[-w / 2 + 0.008, a], [w / 2 - 0.008, a], [w / 2 - 0.008, b], [-w / 2 + 0.008, b]], 0.02, BOARDS[Math.floor(R() * 3)], edgeMat), x, 0, -D / 2 + 0.055 + (i % 2) * 0.012);
    }
    // a beam under the roof, and the light that falls in
    put(box(W, 0.13, 0.13, '#7a5636'), 0, H - 0.1, -D / 2 + 0.16);
    const light = S.lamp(0, '#fff0d2', 7, 0.9);
    light.position.set(0.4, 1.9, 0.6);

    // straw on the floor: three flat layers, one over the other
    for (const [x, z, rx, rz, c, s] of [
      [-0.3, -0.1, 2.05, 1.2, '#c9a564', 71],
      [0.5, 0.1, 1.6, 0.85, '#d6b677', 72],
      [-1.0, -0.3, 0.95, 0.6, '#e3c990', 73]
    ])
      root.add(slab(blob(x, z, rx, rz, s, 46, 0.09), 0.012 + (s - 70) * 0.006, 0.006, P(c), whiteEdge));

    /* ---------------- the three nests ---------------- */
    const NESTS = [-2.0, -1.2, -0.4],
      NZ = -D / 2 + 0.42;
    put(box(2.5, 0.05, 0.62, '#8a6242'), -1.2, 0.05, NZ);
    for (const x of [-2.43, -1.6, -0.8, 0.03]) put(box(0.05, 0.86, 0.5, '#9a6e48'), x, 0.43, NZ - 0.05);
    put(box(2.52, 0.2, 0.04, '#c4925f'), -1.2, 0.12, NZ + 0.31);
    {
      const roof = put(box(2.62, 0.05, 0.42, '#8fb3a6'), -1.2, 0.92, NZ - 0.16);
      roof.rotation.x = 0.3;
    }
    NESTS.forEach((x, i) => {
      const a = partCard(heap(210, 90, 81 + i, true), 0.32),
        b = partCard(heap(210, 70, 91 + i, false), 0.21);
      put(a, x, 0.06, NZ - 0.12);
      put(b, x, 0.12, NZ + 0.24);
    });
    S.wall(-1.2, NZ, 1.28, 0.34);

    // the hen on the middle one
    const hen = S.figure('hokkip', YARDHEN),
      egg = partCard(EGG, 0.17);
    [hen.x, hen.z] = S.at([NESTS[1], NZ]);
    hen.floatY = hen.y = 0.1;
    hen.face = 1;
    put(egg, NESTS[1] - 0.08, 0.17, NZ + 0.1);
    egg.visible = false;
    let up = 0,
      laid = false,
      hers = null;
    hen.onTap = () => {
      if (up > 0) {
        sfx.cluck();
        return;
      }
      up = 5;
      hen.hopV = 1.8;
      sfx.cluck();
      if (!laid) {
        laid = true;
        // (the same coin every time this round: once taken there is none, and an egg lies there)
        hers = S.coinAt(NESTS[1] + 0.04, NZ + 0.13, 0.2);
        if (hers) sfx.chime();
      }
    };
    hen.act = tick => hen.setFrame(up > 4.6 ? 4 : up > 0 ? (up < 3.6 && up > 2.8 && tick % 4 < 2 ? 1 : 0) : 3);

    /* ---------------- the ladder of perches, and the heap beside it ---------------- */
    const RUNG = [
        [1.42, 0.34, -0.42],
        [1.72, 0.66, -0.78],
        [2.02, 0.98, -1.14]
      ],
      HEAP = [0.62, -0.5];
    for (const sx of [1.08, 2.36]) {
      const rail = put(box(0.07, 1.5, 0.07, '#7a5636'), sx, 0.56, -0.68);
      rail.rotation.x = -0.84;
    }
    for (const [, y, z] of RUNG) put(box(1.42, 0.06, 0.07, '#b98a56'), 1.72, y - 0.03, z);
    S.wall(1.72, -0.85, 0.72, 0.6);
    put(partCard(heap(250, 150, 101, true), 0.5), HEAP[0], 0, HEAP[1] - 0.1);
    const front = put(partCard(heap(270, 104, 102, false), 0.34), HEAP[0], 0, HEAP[1] + 0.14);
    front.name = 'strobult';
    S.solid({ x: HEAP[0], z: HEAP[1], r: 0.42 });

    /* ---------------- the chicks ---------------- */
    const [hx, hz] = S.at(HEAP),
      TALL = 0.36,
      riders = []; // who sits on her head, the lowest first
    const chicks = RUNG.map(([x, y, z], i) => {
      const f = S.figure('hokkuiken' + (i + 1), { ...ANIMALS.kuiken, size: TALL });
      const c = { f, home: [...S.at([x, z]), y], tries: 0, mode: 'sit', t: 0, from: null, beat: i * 0.7, more: false };
      [f.x, f.z] = c.home;
      f.floatY = f.y = y;
      f.face = -1;
      f.onTap = () => tapped(c);
      f.act = tick => f.setFrame(['ready', 'dive', 'fly', 'back'].includes(c.mode) ? 1 + (tick % 2) : 0);
      return c;
    });
    const to = (c, mode) => {
        c.mode = mode;
        c.t = 0;
        c.from = [c.f.x, c.f.z, c.f.floatY];
      },
      /** the chick with its middle at (x, y, z), turned `a` round it */
      place = (c, x, y, z, a = 0) => {
        const { f } = c,
          h = TALL / 2;
        f.lean = a;
        f.x = x + Math.sin(a) * h;
        f.z = z;
        f.floatY = f.y = y - Math.cos(a) * h;
      },
      headTop = k => (girl.y || 0) + (girl.hop || 0) + girl.H * 0.88 + k * TALL * 0.72,
      drop = c => {
        const k = riders.indexOf(c);
        if (k >= 0) riders.splice(k, 1);
      };
    const tapped = c => {
      if (S.playing()) return;
      if (c.mode === 'ride') {
        drop(c);
        to(c, 'back');
        sfx.flutter();
        sfx.peep();
      } else if (c.mode === 'sit') {
        c.tries++;
        to(c, 'ready');
        sfx.peep();
      } else if (c.mode === 'stuck') c.t = Math.max(c.t, 1.5);
      // (on its way home: up it goes again as soon as it is there)
      else if (c.mode !== 'fly') c.more = true;
    };
    const ease = k => k * k * (3 - 2 * k);
    const stepChick = (c, dt) => {
      const { f } = c,
        was = c.t;
      c.t += dt;
      const on = s => was < s && c.t >= s,
        flies = c.tries >= 3;
      if (c.mode === 'sit') {
        [f.x, f.z] = c.home;
        f.floatY = f.y = c.home[2];
        f.lean = 0;
        f.face = -1;
        // (now and then one stretches: they are at it all day)
        if ((c.beat -= dt) < 0) {
          c.beat = 3 + Math.random() * 4;
          f.hopV = 1.1;
        }
      } else if (c.mode === 'ready') {
        // (down on its perch, wings going)
        f.lift = Math.abs(Math.sin(c.t * 14)) * 0.05;
        if (c.t > 0.5) {
          f.lift = 0;
          sfx.flutter();
          to(c, flies ? 'fly' : 'dive');
        }
      } else if (c.mode === 'dive') {
        const T = 0.75 + c.home[2] * 0.3,
          k = clamp(c.t / T, 0, 1),
          [ax, az, ay] = c.from,
          up = 0.5 + (c.tries - 1) * 0.35;
        place(
          c,
          ax + (hx - ax) * k,
          ay + TALL / 2 + (0.3 - ay - TALL / 2) * k + Math.sin(k * Math.PI) * up * (1 - k * 0.4),
          az + (hz + 0.02 - az) * ease(k),
          // (on its nose; the second time once more round before that)
          Math.PI * ease(k) * (c.tries > 1 ? 3 : 1)
        );
        if (k >= 1) {
          to(c, 'stuck');
          sfx.rustle();
          sfx.thud(0.4);
          S.confetti(hx, 0.4, hz + 0.2, STRAW, 16, undefined, 1.9);
        }
      } else if (c.mode === 'stuck') {
        // head down in the heap, kicking
        place(c, hx, 0.44, hz + 0.02, Math.PI + Math.sin(c.t * 22) * 0.22 * (c.t < 1.5 ? 1 : 0));
        if (on(0.7)) sfx.peep();
        if (c.t > 1.7) {
          f.lean = 0;
          f.x = hx;
          f.floatY = f.y = 0.3;
          f.hopV = 2;
          sfx.pop();
          S.confetti(hx, 0.5, hz + 0.2, STRAW, 9, undefined, 1.6);
          to(c, 'shake');
        }
      } else if (c.mode === 'shake') {
        f.lean = c.t < 0.6 ? Math.sin(c.t * 34) * 0.2 : 0;
        if (on(0.7)) sfx.peep();
        if (c.t > 0.95) {
          f.lean = 0;
          to(c, 'back');
        }
      } else if (c.mode === 'back') {
        // home, in hops from rung to rung
        const [ax, az, ay] = c.from,
          [bx, bz, by] = c.home,
          T = 0.9 + Math.hypot(bx - ax, bz - az) * 0.25,
          k = clamp(c.t / T, 0, 1),
          hop = Math.abs(Math.sin(k * Math.PI * 3)) * 0.16;
        f.face = bx > ax ? 1 : -1;
        f.x = ax + (bx - ax) * k;
        f.z = az + (bz - az) * k;
        f.floatY = f.y = ay + (by - ay) * k + hop;
        if (k >= 1) {
          to(c, 'sit');
          if (c.more) tapped(c);
          c.more = false;
        }
      } else if (c.mode === 'fly') {
        // a whole round through the room, and down onto her head
        const T = 3.1,
          k = clamp(c.t / T, 0, 1),
          a = k * Math.PI * 2,
          [cx, cz] = S.at([0, -0.1]),
          rx = 1.75 * Math.sin(k * Math.PI),
          j = ease(clamp((k - 0.62) / 0.38, 0, 1)),
          g = ease(clamp(k / 0.25, 0, 1)),
          px = c.from[0] + (cx + Math.cos(a) * rx - c.from[0]) * g,
          pz = c.from[1] + (cz + Math.sin(a) * 0.7 - c.from[1]) * g,
          py = c.from[2] + (1.42 + Math.sin(c.t * 9) * 0.07 - c.from[2]) * g,
          x = px + (girl.x - px) * j,
          old = f.x;
        f.x = x;
        f.z = pz + (girl.z + 0.03 - pz) * j;
        f.floatY = f.y = py + (headTop(riders.length) - py) * j;
        if (Math.abs(x - old) > 0.002) f.face = Math.sign(x - old);
        if (Math.floor(c.t / 0.5) !== Math.floor(was / 0.5)) sfx.flutter();
        if (k >= 1) {
          riders.push(c);
          to(c, 'ride');
          sfx.peep();
          sfx.giggle();
          girl.hopV = 1.2;
          S.confetti(girl.x, f.y + 0.2, girl.z + 0.1, ['#fbf5ea', '#f2c65c'], 8, S.starGeo, 1.4);
        }
      } else if (c.mode === 'ride') {
        const n = riders.indexOf(c);
        f.x = girl.x;
        f.z = girl.z + 0.03 + n * 0.01;
        f.floatY = f.y = headTop(n);
        f.face = girl.face || 1;
        f.lean = girl.walking ? Math.sin(c.t * 9 + n) * 0.09 : 0;
      }
      f.with = ['ride', 'fly'].includes(c.mode) ? girl : null;
    };

    // coins: two in the nests, one in the corner's straw (always made in this order: each is remembered by its number)
    S.coinAt(NESTS[0], NZ + 0.1, 0.18);
    S.coinAt(NESTS[2], NZ + 0.1, 0.18);
    S.coinAt(-2.15, 0.75, 0);

    let trod = 0;
    return {
      start: [0, D / 2 - 0.95],
      uni: [-0.9, D / 2 - 0.8],
      shadow: { follow: 20 },
      step({ dt }) {
        const here = S.where() === 'kippenhok';
        if (!here) {
          // (whoever rode on her head stays at home)
          if (riders.length || chicks.some(c => c.mode !== 'sit')) {
            riders.length = 0;
            for (const c of chicks) {
              c.f.lift = c.f.lean = 0;
              c.mode = 'sit';
            }
          }
          return;
        }
        light.intensity += (0.9 - light.intensity) * Math.min(1, dt * 4);
        if (up > 0 && (up -= dt) <= 0) sfx.cluck();
        egg.visible = up > 0 && laid && (!hers || hers.gone);
        for (const c of chicks) stepChick(c, dt);
        // straw round her feet
        if (girl.walking && (trod -= dt) < 0) {
          trod = 0.34;
          S.confetti(girl.x, 0.08, girl.z + 0.05, STRAW, 3, undefined, 0.9);
          sfx.rustle(0.35);
        }
      },
      toys: { kuikens: { state: () => ({ up, laid, riders: riders.length, chicks: chicks.map(c => [c.mode, c.tries]) }) } },
      shots: [roomShot('kippenhok', 6.6, 5.6)],
      spots: { hen: [NESTS[1], 0.4, NZ] },
      places: { start: [0, D / 2 - 0.95], nests: [-1.2, -0.4], perch: [0.9, 0.35] }
    };
  }
};
