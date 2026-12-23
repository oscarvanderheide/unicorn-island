// The old man who feeds the pigeons, on the village square west of the fountain (Oscar, 2026-12-23, of the spot where the
// dog used to be: "feels a little bit empty on the left side of the fountain", and then "do A": an old man, crumbs, and in the
// end all the pigeons sit on his head and arms). The beats in between are Claude's.
//
//   by himself   he looks at his pigeons, and now and then lets a few crumbs fall; one or two that are near walk over
//   a tap        his hand goes into the paper bag in his pocket, crumbs fly, and all the pigeons come down round him to eat
//   the next     the same, but one of them would rather sit on his hat. He looks up at it
//   the next     he lays crumbs on his own sleeves and holds out his arms: they all come and sit on him, one after another
//   then         a tap tickles: he laughs, they flap and stay. After a while, or the third tickle, off they fly
//
// They are the square's own pigeons (walkfx.js flock): each still flies up at a tap or when she walks into it, wherever it
// sits. The camera does nothing.
import { THREE, paper } from './kit.js';
import { E, S as SH, P, piece, ink, line } from './cut.js';
import { head, leg, sleeve, hand, SKIN, round } from './people2.js';

const CX = 215,
  // where the pigeons' feet go: on his hat, and along his arms (drawing units)
  HAT = [CX + 5, 27],
  ARMS = [
    [CX + 172, 158],
    [CX - 172, 158],
    [CX + 88, 157],
    [CX - 88, 157]
  ],
  THROW = [CX + 92, 208],
  COAT = '#5C8068',
  COAT2 = '#486A55',
  FELT = '#8D6A48',
  FELT2 = '#6E5038',
  HAIR = '#FCF8F1';

// a small old man: a brown bowler, white tufts over his ears and a big white moustache, round glasses, a long green coat with
// patches on its elbows, a red scarf, a paper bag of bread sticking out of his pocket.
// 0 looks at the pigeons, 1 looks ahead, 2 his hand in the bag, 3 throws, 4 looks up at his hat, 5 arms out, 6 arms out and
// laughs, 7 arms out with crumbs on them
function drawDuivenman(g, f) {
  const cx = CX,
    [sk, sk2] = SKIN.rose,
    out = f >= 5;
  leg(g, '#6B6078', '#3A2E2E', [cx - 14, 262], [cx - 14, 284], [cx - 15, 302], 11);
  leg(g, '#7D7189', '#4B3D3D', [cx + 13, 262], [cx + 13, 284], [cx + 13, 303], 11);
  if (out) {
    sleeve(g, COAT2, [cx - 20, 166], [cx - 92, 170], [cx - 160, 168], 11);
    hand(g, sk2, [cx - 174, 168], 10);
  } else {
    sleeve(g, COAT2, [cx - 20, 168], [cx - 40, 204], [cx - 30, 236]);
    hand(g, sk2, [cx - 29, 239], 9);
  }
  piece(
    g,
    COAT,
    SH([
      [cx - 28, 140],
      [cx + 28, 140],
      [cx + 40, 186],
      [cx + 50, 276],
      [cx, 284],
      [cx - 50, 276],
      [cx - 40, 186]
    ])
  );
  line(g, COAT2, 3, [
    [cx + 6, 170],
    [cx + 8, 278]
  ]);
  ink(g, FELT2, E(cx - 2, 194, 3.6, 3.6));
  ink(g, FELT2, E(cx - 1, 220, 3.6, 3.6));
  // the paper bag, sticking out of his pocket
  piece(
    g,
    '#E2C08E',
    P([
      [cx + 14, 206],
      [cx + 20, 211],
      [cx + 26, 205],
      [cx + 32, 210],
      [cx + 40, 204],
      [cx + 42, 246],
      [cx + 16, 246]
    ]),
    0.6
  );
  piece(
    g,
    COAT2,
    round(
      [
        [cx + 10, 230],
        [cx + 46, 230],
        [cx + 47, 260],
        [cx + 11, 260]
      ],
      5
    ),
    0.6
  );
  // the near arm
  if (out) {
    sleeve(g, COAT, [cx + 20, 166], [cx + 92, 170], [cx + 160, 168], 11);
    hand(g, sk, [cx + 174, 168], 10.5);
    for (const s of [-1, 1]) ink(g, FELT, E(cx + s * 92, 171, 12, 7));
    if (f === 7)
      for (const s of [-1, 1])
        for (const [dx, dy] of [
          [58, -10],
          [76, -12],
          [96, -10],
          [120, -12],
          [142, -10],
          [170, -11]
        ])
          piece(g, dx % 4 ? '#D9A066' : '#FBF0D8', E(cx + s * dx, 168 + dy, 5, 4), 0.4);
  } else if (f === 2) {
    sleeve(g, COAT, [cx + 20, 168], [cx + 56, 188], [cx + 32, 206]);
    ink(g, FELT, E(cx + 53, 187, 7, 9));
  } else if (f === 3) {
    sleeve(g, COAT, [cx + 20, 168], [cx + 52, 196], [cx + 82, 206]);
    ink(g, FELT, E(cx + 52, 196, 8, 7));
    hand(g, sk, THROW, 10.5);
  } else {
    sleeve(g, COAT, [cx + 20, 168], [cx + 46, 202], [cx + 40, 226]);
    ink(g, FELT, E(cx + 45, 200, 6.5, 9));
    hand(g, sk, [cx + 38, 229], 9.5);
  }
  // the scarf
  piece(
    g,
    '#C9574F',
    round(
      [
        [cx - 26, 134],
        [cx + 30, 134],
        [cx + 30, 152],
        [cx - 26, 152]
      ],
      8
    ),
    0.7
  );
  if (!out)
    piece(
      g,
      '#B0463F',
      round(
        [
          [cx - 22, 146],
          [cx - 6, 146],
          [cx - 8, 186],
          [cx - 24, 186]
        ],
        4
      ),
      0.6
    );
  // where he looks: the glint of his glasses is his eyes, big enough to be seen from across the square
  const [lx, ly] = [
    [3, 4],
    [3, 0],
    [1, 5],
    [4, 2],
    [0, -5],
    [0, 0],
    [0, 0],
    [3, 3]
  ][f];
  head(g, cx + 5, 97, [0.1, 0, 0.14, 0.05, -0.1, 0, -0.06, 0.05][f], {
    skin: [sk, sk2],
    ear: true,
    mouth: f === 6 ? 'laugh' : f === 4 ? 'oh' : 'none',
    back: (_, r) => piece(g, HAIR, E(-r + 2, 8, 15, 17)),
    front: (_, r) => {
      for (const x of [2, 27]) {
        ink(g, FELT2, E(x, 1, 12.5, 12.5));
        ink(g, '#FCF8F1', E(x, 1, 10.5, 10.5));
        if (f === 6)
          line(g, '#33262E', 3, [
            [x - 6, 4],
            [x, -2],
            [x + 6, 4]
          ]);
        else ink(g, '#33262E', E(x + lx, 1 + ly, 4.8, 5.4));
      }
      // the moustache
      const m = f === 6 ? 12 : 17;
      piece(
        g,
        HAIR,
        SH([
          [14, m - 4],
          [30, m - 5],
          [46, m + 9],
          [34, m + 9],
          [15, m + 6],
          [-3, m + 10],
          [-17, m + 8],
          [0, m - 5]
        ]),
        0.7
      );
      ink(g, sk2, E(16, m - 5, 6, 5));
      // the bowler
      piece(
        g,
        FELT,
        SH([
          [-r + 3, -16],
          [-r + 3, -46],
          [-22, -72],
          [22, -72],
          [r - 3, -46],
          [r - 3, -16]
        ])
      );
      piece(
        g,
        '#C9574F',
        P([
          [-r + 5, -30],
          [r - 5, -30],
          [r - 4, -20],
          [-r + 4, -20]
        ]),
        0.4
      );
      piece(
        g,
        FELT2,
        round(
          [
            [-r - 10, -22],
            [r + 12, -22],
            [r + 12, -13],
            [-r - 10, -13]
          ],
          5
        ),
        0.8
      );
    }
  });
}
export const DUIVENMAN = {
  w: CX * 2,
  h: 330,
  draw: drawDuivenman,
  frames: 8,
  size: 1.5,
  still: true,
  feet: CX,
  does: [
    'looks at them',
    'looks ahead',
    'hand in the bag',
    'throws',
    'looks up',
    'arms out',
    'tickled',
    'crumbs on his arms'
  ]
};

/** x, z: his spot (the set's measure); flock: the square's pigeons (walkfx.js) */
export function pigeonMan(S, x, z, flock) {
  const { sfx, girl } = S,
    f = S.figure('duivenman', DUIVENMAN),
    birds = flock.birds;
  [f.x, f.z] = S.at([x, z]);
  S.solid({ x, z, r: 0.34, of: birds.map(b => b.f.name) });

  /* ---------------- the crumbs: little rounds of paper that fly in a bow and lie on the cobbles until they are eaten ---------------- */
  const geo = new THREE.CircleGeometry(0.07, 7),
    cols = ['#fffaf0', '#b9733a', '#c98a4a'].map(c => paper(c, { side: THREE.DoubleSide }));
  const crumbs = Array.from({ length: 18 }, (_, i) => {
    const m = new THREE.Mesh(geo, cols[i % cols.length]);
    m.userData.live = true;
    m.visible = false;
    m.rotation.x = -Math.PI / 2;
    S.world(m);
    return { m, t: 0, from: null, to: null };
  });
  let nextCrumb = 0;
  /** `n` crumbs from his hand to round (x, z), the world's measure; gives back what eats one of them */
  const toss = (tx, tz, n) => {
    const p = f.point(THROW),
      mine = [];
    for (let i = 0; i < n; i++) {
      const c = crumbs[nextCrumb++ % crumbs.length],
        a = i * 2.4 + tx * 7,
        cx = tx + Math.cos(a) * 0.13 * (i ? 1 : 0),
        cz = tz + 0.08 + Math.sin(a) * 0.09 * (i ? 1 : 0);
      Object.assign(c, {
        t: -i * 0.04,
        from: [p.x, p.y, p.z],
        to: [cx, (S.heightAt(cx, cz) ?? f.y) + 0.035, cz],
        eaten: false
      });
      mine.push(c);
    }
    return () => {
      const c = mine.find(q => q.to && !q.eaten);
      if (!c) return;
      c.eaten = true;
      c.m.visible = false;
    };
  };

  /* ---------------- where they come down to eat: round him, away from her ---------------- */
  const RING = [
    [0.8, 0.55],
    [-0.8, 0.55],
    [0, 0.9],
    [1.3, 0.2],
    [-1.3, 0.2],
    [0.55, 1.2],
    [-0.55, 1.2],
    [1.4, 0.85],
    [-1.4, 0.85],
    [1.9, 0.5],
    [-1.9, 0.5]
  ];
  const gap = (px, pz) =>
    Math.min(
      ...[girl, S.riding() ? null : S.uni].filter(q => q && q.g.visible).map(q => Math.hypot(q.x - px, q.z - pz))
    );
  const places = n => {
    const all = RING.map(([dx, dz]) => [f.x + dx, f.z + dz]).filter(([a, b]) => S.free(a, b));
    return [...all.filter(p => gap(...p) > 0.85), ...all.filter(p => gap(...p) <= 0.85)].slice(0, n);
  };
  const near = (n, r) =>
    birds
      .filter(b => b.mode === 'idle')
      .map(b => [Math.hypot(b.f.x - f.x, b.f.z - f.z), b])
      .filter(([d]) => d < r)
      .sort((a, b) => a[0] - b[0])
      .slice(0, n)
      .map(q => q[1]);
  /** a pigeon's feet at a point of his drawing */
  const on = (p, k) => () => {
    const q = f.point(p);
    return [q.x, q.y - 0.035, f.z + 0.03 + k * 0.012];
  };

  let stage = 0, // which tap is next: 0 crumbs, 1 one on his hat, 2 all of them on him
    act = null, // null | 'feed' | 'hat' | 'arms'
    ph = '', // of `act`: 'reach', 'throw', 'after'; of 'arms' also 'full'
    t = 0,
    rest = 0, // since the last beat
    idle = 4,
    small = 0, // his own small throw: how long it has been going
    tickle = 0,
    tickles = 0,
    asked = 0,
    hatBird = null,
    seen = 0, // how long he has been looking up at the one on his hat
    secs = 0;
  const count = { feeds: 0, hats: 0, full: 0, tickles: 0 };
  const to = p => {
    ph = p;
    t = 0;
  };
  const begin = kind => {
    asked = small = 0;
    act = kind;
    to('reach');
    if (kind !== 'arms') f.face = girl.x > f.x ? -1 : 1;
    sfx.rustle(0.7);
  };
  const letGo = () => {
    birds.forEach((b, i) => b.mode === 'perch' && flock.off(b, f.x, f.z - 0.5, i * 0.12));
    hatBird = null;
    act = null;
    stage = tickle = tickles = 0;
    rest = 0;
    idle = 6;
  };
  f.onTap = () => {
    if (asked > 0 || S.playing()) return;
    if (act === 'arms' && ph === 'full') {
      if (tickle > 0) return;
      tickle = 1.3;
      tickles++;
      count.tickles++;
      sfx.giggle();
      birds.forEach(b => b.mode === 'perch' && (b.flap = 0.9 + Math.random() * 0.3));
      return;
    }
    if (act) return;
    if (stage < 2) return begin(stage ? 'hat' : 'feed');
    // (his arms need room: is she right beside him, she first steps out of the way)
    const dx = girl.x - f.x;
    if (S.riding() || S.flying() || Math.abs(dx) > 1.45 || Math.abs(girl.z - f.z) > 0.9) return begin('arms');
    asked = 4;
    S.walkThen(f.x + (dx < 0 ? -1.7 : 1.7), f.z + 0.6, () => asked > 0 && begin('arms'), 0.5);
  };
  const feed = (list, own) => {
    const at = places(list.length);
    // (one that is eating at a spot already goes first: it stays where it is)
    const stays = b => (at.some(q => Math.hypot(q[0] - b.f.x, q[1] - b.f.z) < 0.15) ? 0 : 1);
    list = list.slice().sort((p, q) => stays(p) - stays(q));
    list.forEach((b, i) => {
      if (!at.length) return;
      // (each to the crumbs nearest to it, so that they do not cross)
      at.sort((p, q) => Math.hypot(p[0] - b.f.x, p[1] - b.f.z) - Math.hypot(q[0] - b.f.x, q[1] - b.f.z));
      const [px, pz] = at.shift(),
        eat = toss(px, pz, own ? 2 : 3);
      flock.call(b, {
        at: () => [px, S.heightAt(px, pz) ?? f.y, pz],
        then: 'eat',
        secs: own ? 2.5 : 5 + i * 0.5,
        delay: 0.25 + i * 0.16,
        walk: own,
        eat
      });
    });
  };
  const perch = (b, p, k, delay) => {
    b.f.with = f;
    flock.call(b, {
      at: on(p, k),
      then: 'perch',
      delay,
      high: p === HAT,
      face: p === HAT ? f.face : Math.sign(p[0] - CX) * f.face
    });
  };
  return {
    f,
    state: () => ({ stage, act, ph, frame: f.frame, ...count, sit: birds.filter(b => b.mode === 'perch').length }),
    step({ dt }) {
      dt = Math.min(dt, 0.05);
      secs += dt;
      for (const c of crumbs) {
        if (!c.to || c.eaten) continue;
        c.t += dt;
        const k = Math.max(0, Math.min(1, c.t / 0.5)),
          [ax, ay, az] = c.from,
          [bx, by, bz] = c.to;
        c.m.visible = c.t > 0 && c.t < 14;
        c.m.position.set(ax + (bx - ax) * k, ay + (by - ay) * k * k + Math.sin(k * Math.PI) * 0.25, az + (bz - az) * k);
      }
      if (Math.hypot(girl.x - f.x, girl.z - f.z) > 16) return;
      if (asked > 0) asked -= dt;
      t += dt;
      rest += dt;
      let fr = secs % 9 < 6 ? 0 : 1;
      f.lean = 0;
      // (the picture stays as it is; only what is sharp in it reaches him)
      if (
        act &&
        Math.hypot(girl.x - f.x, girl.z - f.z) > 3 &&
        Math.hypot(girl.x - f.x, girl.z - f.z) < 9 &&
        !S.playing()
      )
        S.lens({ range: 4 });
      if (act) {
        rest = 0;
        if (ph === 'reach') {
          fr = 2;
          if (t > 0.75) {
            to('throw');
            if (act === 'arms') {
              sfx.rustle(0.5);
              const left = birds.filter(b => b !== hatBird || b.mode !== 'perch');
              if (left.length === birds.length) hatBird = null;
              const spots = hatBird ? ARMS : [...ARMS, HAT];
              // (each to the side it is on already, if that can be)
              spots.forEach((p, i) => {
                const wx = f.point(p).x;
                left.sort((a, b) => Math.abs(a.f.x - wx) - Math.abs(b.f.x - wx));
                const b = left.shift();
                if (b) perch(b, p, p === HAT ? 0 : i, 0.7 + i * 0.4);
              });
            } else {
              sfx.rustle(0.4);
              const list = birds
                .slice()
                .sort((a, b) => Math.hypot(a.f.x - f.x, a.f.z - f.z) - Math.hypot(b.f.x - f.x, b.f.z - f.z));
              if (act === 'hat') {
                hatBird = list.shift();
                perch(hatBird, HAT, 0, 0.6);
              }
              feed(list);
            }
          }
        } else if (act === 'arms') {
          const sit = birds.filter(b => b.mode === 'perch').length;
          fr = sit > 1 ? 5 : 7;
          if (ph === 'throw' && (sit === birds.length || t > 6)) {
            to('full');
            count.full++;
          }
          if (ph === 'full') {
            fr = 5;
            if (tickle > 0) {
              tickle -= dt;
              fr = 6;
              f.lean = Math.sin(secs * 26) * 0.022;
              if (tickle <= 0) {
                t = Math.min(t, 4);
                if (tickles >= 3) return letGo();
              }
            }
            if (!sit || (t > 10 && tickle <= 0)) letGo();
          }
        } else {
          fr = t < 0.55 ? 3 : 0;
          const up = act === 'hat' && hatBird && hatBird.mode === 'perch';
          if (act === 'hat' && t > 0.55) fr = up ? 4 : 1;
          if (up) seen += dt;
          if (act === 'feed' ? t > 2.4 : seen > 1.6 || t > 5) {
            if (act === 'feed') count.feeds++;
            else count.hats++;
            stage++;
            act = null;
            seen = 0;
          }
        }
      } else {
        // (the one on his hat: he keeps an eye on it)
        if (hatBird && hatBird.mode !== 'perch') hatBird = null;
        if (hatBird) fr = rest % 5 < 3 ? 4 : 1;
        if (stage && rest > 25) letGo();
        // now and then a few crumbs, just like that
        if (!stage && !S.playing()) {
          if (small > 0) {
            const was = small;
            small += dt;
            fr = small < 0.7 ? 2 : 3;
            if (was < 0.7 && small >= 0.7) feed(near(2, 3.4), true);
            if (small > 1.2) small = 0;
          } else if ((idle -= dt) <= 0) {
            idle = 8 + Math.random() * 6;
            const [b] = near(1, 3.4);
            if (b) {
              f.face = b.f.x < f.x ? -1 : 1;
              small = 0.01;
            }
          }
        }
      }
      f.setFrame(fr);
    }
  };
}
