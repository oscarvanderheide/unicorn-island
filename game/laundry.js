// The washing on the line beside her house (the line, its poles and the basket are one of hide and seek's things, seek.js).
// Every garment is a card of its own (Oscar, 2026-12-21: "now it just moves all clothes at the same time. let me shake
// each item individually ... put things from basket on the line or the other way around"):
//   a tap on one       it swings on its pegs
//   the basket         stands on the grass a little southwest of the line (Oscar, 2026-12-21: "instead of underneath it")
//   dragged            it comes along with the finger: let go over the line and it is pegged up where there is room,
//                      let go over the basket and it goes in, its top peeping out; anywhere else it goes back
//   all on the line    a coin
import { THREE } from './kit.js';
import { P, E, piece, ink, line as stroke, S as SM } from './cut.js';

// where things are on the washing line's card, in its drawing's own pixels (seek.js: 375 by 200)
const CARD = { w: 375, h: 200 };
const SLOTS = [62, 114, 168, 222, 270, 320];
const LINE = [
  [22, 32],
  [125, 41],
  [187, 43],
  [250, 41],
  [353, 32]
];
export const POLES = [22, 353];
const lineY = x => {
  const i = LINE.findIndex(([px]) => px >= x),
    [ax, ay] = LINE[Math.max(0, i - 1)],
    [bx, by] = LINE[Math.max(1, i)];
  return ay + ((by - ay) * (x - ax)) / (bx - ax);
};
// the basket's card, and where it stands from the middle of the line
const BW = 180,
  BH = 92,
  AT = [-0.55, 1.15];
const BASKET = {
  w: BW,
  h: BH,
  frames: 1,
  thing: true,
  draw(g) {
    g.translate(-35, -105);
    piece(
      g,
      '#C79A66',
      P([
        [50, 140],
        [200, 140],
        [192, 192],
        [58, 192]
      ])
    );
    for (const y of [156, 170, 184])
      ink(
        g,
        '#A97E4E',
        P([
          [40, y],
          [210, y],
          [210, y + 2.5],
          [40, y + 2.5]
        ])
      );
    for (let x = 66; x < 190; x += 14)
      stroke(g, '#A97E4E', 1.6, [
        [x, 146],
        [x + 2, 190]
      ]);
    piece(
      g,
      '#A97E4E',
      P([
        [44, 134],
        [206, 134],
        [206, 146],
        [44, 146]
      ])
    );
    for (const x of [62, 188]) ink(g, '#7A5A3E', E(x, 140, 7, 3));
  }
};
// (in the basket, their tops over its rim: [x, y of the top, how it lies], x and y as when it stood under the line)
const IN = [
  [92, 100, 0.3],
  [158, 104, -0.22],
  [124, 96, 0.06],
  [106, 114, -0.3],
  [146, 116, 0.34],
  [125, 118, -0.1]
];

const box =
  (col, ...pts) =>
  g =>
    piece(g, col, P(pts));
const flat =
  (col, ...pts) =>
  g =>
    ink(g, col, P(pts));
/* each drawn about its top's middle (0, 0), which is where it hangs; w, h: its card */
const CLOTHES = [
  // a pink T-shirt with a mint stripe
  {
    w: 70,
    h: 72,
    pegs: [-17, 7],
    art: [
      box(
        '#F4A6C4',
        [-21, -2],
        [-11, -2],
        [-5, 4],
        [1, -2],
        [11, -2],
        [27, 12],
        [20, 22],
        [13, 17],
        [13, 52],
        [-13, 52],
        [-13, 17],
        [-20, 22],
        [-27, 12]
      ),
      flat('#9ED9CF', [-13, 28], [13, 28], [13, 35], [-13, 35])
    ]
  },
  // blue trousers, hung by the waist
  {
    w: 60,
    h: 92,
    pegs: [-14, 14],
    art: [
      box('#7FB3CC', [-18, -1], [18, -1], [21, 72], [5, 72], [0, 22], [-5, 72], [-21, 72]),
      flat('#6A9CB6', [-19, -1], [19, -1], [19, 6], [-19, 6])
    ]
  },
  // a lilac dress with white dots
  {
    w: 72,
    h: 80,
    pegs: [-10, 8],
    art: [
      box(
        '#BBA6EA',
        [-13, -2],
        [-7, -2],
        [-1, 4],
        [5, -2],
        [11, -2],
        [15, 12],
        [11, 16],
        [27, 60],
        [-27, 60],
        [-11, 16],
        [-15, 12]
      ),
      g => {
        for (const [x, y] of [
          [-9, 30],
          [7, 26],
          [-1, 44],
          [-15, 50],
          [15, 48]
        ])
          ink(g, '#FCF8F1', E(x, y, 3.5, 3.5));
      }
    ]
  },
  // a pair of yellow socks
  {
    w: 42,
    h: 50,
    pegs: [-7, 4],
    art: [...[-11, 0].map(x => box('#E6B748', [x, -1], [x + 8, -1], [x + 8, 20], [x + 13, 26], [x + 11, 32], [x, 30]))]
  },
  // a cream towel with a pink stripe
  {
    w: 54,
    h: 80,
    pegs: [-15, 15],
    art: [
      box('#F4ECDC', [-19, -1], [19, -1], [19, 63], [-19, 63]),
      flat('#F4A6C4', [-19, 47], [19, 47], [19, 54], [-19, 54])
    ]
  },
  // a small red shirt
  {
    w: 60,
    h: 62,
    pegs: [-13, 6],
    art: [
      box(
        '#E98F8F',
        [-17, -1],
        [-9, -1],
        [-4, 4],
        [1, -1],
        [9, -1],
        [22, 11],
        [16, 19],
        [11, 15],
        [11, 43],
        [-11, 43],
        [-11, 15],
        [-16, 19],
        [-22, 11]
      )
    ]
  }
];
const TOP = 10; // (from the card's upper edge down to where it hangs)

/** the washing of the line card `line`; `tapped()` when a garment is tapped, so that who hides behind it is found */
export function laundry(S, line, tapped) {
  const px = line.H / CARD.h; // (the world's measure of one pixel of the line's drawing)
  // on the line to begin with, and two in the basket, to hang up: each garment's place { slot } or { inside }
  const START = [{ slot: 0 }, { slot: 1 }, { slot: 3 }, { slot: 4 }, { inside: 0 }, { inside: 1 }];
  const basket = S.figure('wasmand', { ...BASKET, size: BH * px });
  basket.x = line.x + AT[0];
  basket.z = line.z + AT[1];
  {
    const [ox, oz] = S.at([0, 0]);
    S.solid({ x: basket.x - ox, z: basket.z - oz, r: 0.42 });
  }
  let wob = 0;
  basket.act = () => {
    basket.tilt = Math.sin(wob * 22) * 0.06 * wob;
    wob = Math.max(0, wob - 0.03);
  };
  basket.onTap = () => {
    wob = 1;
    S.sfx.rustle();
  };
  const all = CLOTHES.map((c, i) => {
    const f = S.figure('was-' + i, {
      w: c.w,
      h: c.h,
      size: c.h * px,
      frames: 1,
      thing: true,
      draw(g) {
        g.translate(c.w / 2, TOP);
        for (const a of c.art) a(g);
        for (const x of c.pegs)
          piece(
            g,
            '#E2803E',
            P([
              [x - 2.5, -8],
              [x + 2.5, -8],
              [x + 2.5, 7],
              [x - 2.5, 7]
            ]),
            0.5
          );
      }
    });
    f.with = START[i].inside != null ? basket : line;
    f.fx = true; // (cards pegged and lying against one another, which is meant)
    return { f, at: START[i], swing: 0, t: i, was: START[i], pos: null, held: null };
  });
  const v = new THREE.Vector3();
  /** the world point at (x, y) of the line's drawing, `near` towards the camera */
  const spot = (x, y, near = 0) => {
    line.g.updateMatrixWorld();
    return line.g.localToWorld(v.set((x - CARD.w / 2) * px, (CARD.h - y) * px, near)).clone();
  };
  /** where its top is when it rests there, and how it leans */
  const rest = q => {
    if (q.at.slot != null) {
      const x = SLOTS[q.at.slot];
      return { p: spot(x, lineY(x), 0.02 + q.at.slot * 0.002), lean: 0 };
    }
    const [x, y, lean] = IN[q.at.inside];
    basket.g.updateMatrixWorld();
    const p = basket.g.localToWorld(v.set((x - 125) * px, (197 - y) * px, -0.06 + q.at.inside * 0.006)).clone();
    return { p, lean };
  };
  const free = (kind, n) => {
    const taken = all.filter(q => !q.held).map(q => q.at[kind]);
    return Array.from({ length: n }, (_, i) => i).filter(i => !taken.includes(i));
  };
  const shake = (q, a = 0.42) => {
    q.swing = Math.max(q.swing, a);
    q.t = 0;
  };
  const mouth = () => S.onScreen(basket.x, basket.y + basket.H * 0.75, basket.z);
  /** is the finger at the basket? (on the screen: as wide as the basket, and a bit) */
  const atBasket = (x, y) => {
    const [bx, by] = mouth(),
      r = Math.hypot(S.onScreen(basket.x + basket.W / 2, basket.y + basket.H * 0.75, basket.z)[0] - bx, 0) * 1.25;
    return Math.hypot(x - bx, (y - by) * 1.2) < r;
  };
  // (what is in the hand goes along at the depth of what it is over: the basket stands nearer than the line)
  const finger = (x, y) =>
    atBasket(x, y)
      ? S.fingerAt(x, y, new THREE.Vector3(basket.x, basket.y + 0.4, basket.z + 0.08))
      : S.fingerAt(x, y, spot(CARD.w / 2, 60, 0.12));

  for (const q of all)
    S.drag(q.f.g, {
      start(x, y) {
        if (S.playing() || S.flying()) return false;
        q.held = { x, y, moved: false, p: null, vx: 0 };
        return true;
      },
      move(x, y) {
        const h = q.held;
        if (!h) return;
        if (!h.moved && Math.hypot(x - h.x, y - h.y) < 14) return;
        if (!h.moved) {
          h.moved = true;
          q.was = q.at;
          S.sfx.swish(2);
        }
        const p = finger(x, y);
        if (!p) return;
        if (h.p) h.vx = (p.x - h.p.x) * 6;
        h.p = p;
      },
      end(x, y) {
        const h = q.held;
        q.held = null;
        if (!h) return;
        if (!h.moved) {
          shake(q);
          S.sfx.rustle();
          tapped();
          return;
        }
        const p = finger(x, y);
        if (!p) return;
        const l = line.g.worldToLocal(p.clone()),
          lx = l.x / px + CARD.w / 2,
          ly = CARD.h - l.y / px;
        // over the basket: in it goes
        if (atBasket(x, y)) {
          const n = q.was.inside ?? free('inside', IN.length)[0];
          q.at = { inside: n };
          q.f.with = basket;
          wob = 0.5;
          S.sfx.rustle();
        } else if (lx > 0 && lx < CARD.w && ly > -50 && ly <= 125) {
          // on the line: the nearest peg place with room (its own counts)
          const room = free('slot', SLOTS.length).concat(q.was.slot ?? []);
          const n = room.sort((a, b) => Math.abs(SLOTS[a] - lx) - Math.abs(SLOTS[b] - lx))[0];
          if (n != null) {
            q.at = { slot: n };
            q.f.with = line;
            shake(q, 0.3);
            S.sfx.cloth();
            // all of the washing hung up: a coin, the first time (Oscar, 2026-12-21)
            if (all.every(o => o.at.slot != null)) {
              S.sfx.chime();
              S.coins.reward('was', line.x, line.y + line.H, line.z);
            }
          }
        }
      },
      cancel() {
        q.held = null;
      }
    });

  return {
    /** someone runs past under the line: what hangs there flaps */
    flutter() {
      for (const q of all) if (q.at.slot != null) shake(q, 0.22 + Math.random() * 0.08);
    },
    /** (for tests) each garment: where it is, and where on the screen its middle is */
    state: () =>
      all.map(q => {
        const h = q.f.H * 0.5;
        return { at: q.at, swing: +q.swing.toFixed(2), screen: S.onScreen(q.f.x, q.f.y + h, q.f.z).map(Math.round) };
      }),
    /** (for tests) where on the screen the line's drawing has (x, y) */
    basket: () => mouth().map(Math.round),
    screen: (x, y) => {
      const p = spot(x, y, 0.02);
      return S.onScreen(p.x, p.y, p.z).map(Math.round);
    },
    step(dt) {
      for (const q of all) {
        q.t += dt;
        q.swing = q.swing < 0.01 ? 0 : q.swing * Math.exp(-dt * 1.5);
        const r = rest(q),
          h = q.held;
        const to = h?.moved && h.p ? h.p : r.p;
        const lean = (h?.moved ? Math.max(-0.5, Math.min(0.5, h.vx)) : r.lean) + q.swing * Math.sin(q.t * 7.5);
        // (it glides to where it goes: no jumping from the finger to its pegs)
        if (!q.pos) q.pos = to.clone();
        else {
          // (and never far in one frame, however long the frame took)
          const d = q.pos.distanceTo(to);
          if (d > 0) q.pos.lerp(to, Math.min(d * Math.min(1, dt * (h ? 14 : 10)), 0.22) / d);
        }
        if (h) h.vx *= Math.exp(-dt * 6);
        // the card turns about its foot, so put the foot where the top stays on its pegs
        const f = q.f,
          d = f.H - TOP * px,
          yaw = f.g.rotation.y,
          side = Math.sin(lean) * d;
        f.x = q.pos.x + Math.cos(yaw) * side;
        f.z = q.pos.z - Math.sin(yaw) * side;
        f.floatY = f.y = q.pos.y - Math.cos(lean) * d;
        f.lean = lean;
      }
    }
  };
}
