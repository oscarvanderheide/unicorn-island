// The foals in the village's pen, each with a way of its own (pen.js says what they do): the drawings. They are the babies of
// figures.js, in any coat, with poses added after the walk. Each has only its own: frames 0..12 are the baby standing and
// walking, 13 and on are listed under POSES by who does them.
import { E, S, C, U, piece, ink, line, WALK } from './cut.js';
import { COATS, coatIndex, babySpec, babyHead, babyMark } from './figures.js';

const N0 = 1 + WALK;
/** her head with its neck (140, 108 on the standing baby) at (x, y), turned by `rot` (clockwise), looking left if flip is -1 */
function headAt(g, u, x, y, rot = 0, look = 'open', flip = 1) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.scale(flip, 1);
  g.translate(-140, -108);
  babyHead(g, u, false, look);
  g.restore();
}
/** the same turn for a point of the standing head (for what she wears on it) */
const headPoint = (px, py, x, y, rot = 0, flip = 1) => {
  const dx = (px - 140) * flip,
    dy = py - 108;
  return [x + dx * Math.cos(rot) - dy * Math.sin(rot), y + dx * Math.sin(rot) + dy * Math.cos(rot)];
};
/** the curly tail from (x, y) outwards along `a` (the standing one goes left and down) */
function tail(g, u, x, y, a = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  piece(g, u.pink, E(0, 0, 17, 11, -0.7));
  piece(g, u.lilac, E(-8, 16, 15, 10, -0.2));
  piece(g, u.mint, E(-2, 32, 12, 8, 0.5));
  g.restore();
}
/** a leg from (x, y) to its hoof at (hx, hy) */
function leg(g, u, x, y, hx, hy, far = false) {
  const a = Math.atan2(hy - y, hx - x);
  piece(g, far ? u.shade : u.body, C(x, y, hx - Math.cos(a) * 7, hy - Math.sin(a) * 7, far ? 10.5 : 12));
  piece(g, far ? u.hoof2 : u.hoof, E(hx, hy, far ? 7 : 7.5, far ? 12 : 13.5, a));
}
const HORN = [177, 24], // (the tip of her horn, where the standing baby wears what she is given)
  CROWN = [150, 58]; // (between her ears: there when her head is down, where from the tip it would hang in the air)

/* each pose: { draw(g, u), head: [x, y, rot, flip] } */
const hide = tailUp => ({
  // bottom up, head down low and her eyes shut: whom she cannot see, cannot see her
  head: [138, 150, 0.5],
  draw(g, u) {
    leg(g, u, 80, 140, 78, 183, true);
    leg(g, u, 132, 150, 128, 183, true);
    tail(g, u, 40, tailUp ? 84 : 100, tailUp ? 0.9 : 0.35);
    piece(g, u.body, E(94, 128, 58, 38, 0.18));
    leg(g, u, 64, 140, 62, 187);
    leg(g, u, 118, 152, 114, 187);
    babyMark(g, u, 76, 114, 1.25);
    headAt(g, u, 138, 150, 0.5, 'shut');
  }
});
const peek = {
  // the head up again, just to see whether anybody saw
  head: [143, 118, -0.12],
  draw(g, u) {
    leg(g, u, 80, 146, 78, 183, true);
    leg(g, u, 136, 150, 136, 183, true);
    tail(g, u, 40, 112, 0.2);
    piece(g, u.body, E(97, 134, 58, 38, 0.08));
    leg(g, u, 66, 148, 64, 187);
    leg(g, u, 122, 152, 122, 187);
    babyMark(g, u, 78, 121, 1.25);
    headAt(g, u, 143, 118, -0.12);
  }
};
const gallop = out => ({
  head: out ? [146, 104, 0.1] : [138, 100, -0.08],
  draw(g, u) {
    if (out) {
      leg(g, u, 70, 138, 26, 160, true);
      leg(g, u, 138, 142, 180, 166, true);
      tail(g, u, 34, 98, 0.75);
      piece(g, u.body, E(98, 128, 60, 35, -0.05));
      leg(g, u, 60, 140, 22, 178);
      leg(g, u, 130, 146, 168, 181);
    } else {
      leg(g, u, 78, 142, 104, 170, true);
      leg(g, u, 132, 140, 108, 172, true);
      tail(g, u, 40, 104, 0.5);
      piece(g, u.body, E(96, 126, 56, 39, 0.05));
      leg(g, u, 66, 144, 92, 181);
      leg(g, u, 124, 146, 116, 184);
    }
    babyMark(g, u, 78, 116, 1.25);
    headAt(g, u, ...this.head);
  }
});
const brake = {
  // all four hooves dug in, sitting back on her bottom, nose up at the pole
  head: [122, 104, -0.28],
  draw(g, u) {
    leg(g, u, 88, 152, 124, 180, true);
    leg(g, u, 116, 142, 164, 178, true);
    tail(g, u, 26, 128, 0.35);
    piece(g, u.body, E(80, 140, 57, 38, -0.32));
    leg(g, u, 70, 156, 104, 185);
    leg(g, u, 106, 146, 150, 185);
    babyMark(g, u, 60, 132, 1.25);
    headAt(g, u, 122, 104, -0.28);
  }
};
const crawl = b => ({
  // flat on her belly, nose to the grass
  head: [134, 152, 0.5],
  draw(g, u) {
    leg(g, u, 62, 172, b ? 26 : 44, 183, true);
    leg(g, u, 128, 172, b ? 150 : 170, 184, true);
    tail(g, u, 34, 142, 0.5);
    piece(g, u.body, E(88, 157, 60, 29));
    leg(g, u, 56, 176, b ? 46 : 22, 185);
    leg(g, u, 116, 176, b ? 160 : 140, 185);
    babyMark(g, u, 70, 146, 1.1);
    // (held upright her horn would knock the pole off: she lays her head down)
    headAt(g, u, 134, 152, 0.5);
  }
});
const chase = {
  // bent round to her own tail: the head turned back over her side
  head: [98, 96, 0.12, -1],
  draw(g, u) {
    leg(g, u, 82, 150, 86, 183, true);
    leg(g, u, 138, 150, 134, 183, true);
    tail(g, u, 42, 96, 0.75);
    piece(g, u.body, E(104, 136, 56, 38));
    leg(g, u, 70, 152, 74, 187);
    leg(g, u, 128, 152, 122, 187);
    babyMark(g, u, 122, 134, 1.25);
    headAt(g, u, 98, 98, 0.12, 'open', -1);
  }
};
const dizzy = side => ({
  // flopped on her bottom, curls for eyes
  head: [116, 100, side * 0.16],
  draw(g, u) {
    leg(g, u, 120, 140, 132, 183, true);
    tail(g, u, 30, 152, -0.35);
    piece(g, u.body, E(86, 142, 46, 43, -0.55));
    leg(g, u, 70, 170, 112, 184);
    leg(g, u, 108, 140, 116, 187);
    babyMark(g, u, 66, 138, 1.25);
    headAt(g, u, 116, 100, side * 0.16, 'dizzy');
  }
});
/** asleep on her side, her legs along the grass. `kick`: how her two hind legs go, each 0 (lying) to 1 (up in the air) */
const sleep = (kick = [0, 0]) => ({
  head: [138, 152, 0.22],
  draw(g, u) {
    const L = (x, y, k, a0, a1, far) => {
      const a = a0 + (a1 - a0) * k,
        len = 38 + 30 * k;
      leg(g, u, x, y, x + Math.cos(a) * len, y + Math.sin(a) * len, far);
    };
    leg(g, u, 118, 168, 150, 184, true);
    L(74, 166, kick[1], 0.45, -1.15, true);
    tail(g, u, 30, 156, -0.4);
    piece(g, u.body, E(86, 154, 60, 33));
    babyMark(g, u, 62, 142, 1.25);
    headAt(g, u, 138, 152, 0.22, 'shut');
    leg(g, u, 112, 172, 144, 183);
    L(56, 166, kick[0], 0.4, -1.75);
  }
});
const rolled = b => ({
  // on her back, four hooves in the air: the crown of her head away from her feet, her nose to the sky
  head: [136, 152, Math.PI / 2 - 0.15, -1],
  draw(g, u) {
    const s = b ? 1 : -1;
    leg(g, u, 70, 140, 74 + s * 10, 96, true);
    leg(g, u, 118, 140, 122 - s * 10, 94, true);
    tail(g, u, 30, 158, -0.7);
    piece(g, u.body, E(90, 154, 58, 34));
    leg(g, u, 56, 142, 50 - s * 11, 100);
    leg(g, u, 104, 140, 100 + s * 11, 96);
    babyMark(g, u, 74, 158, 1.1);
    headAt(g, u, 136, 152, Math.PI / 2 - 0.15, 'shut', -1);
  }
});

/** who does what: the poses of each, from frame 13 on. `views`: this one is also seen from the front and the back */
const KINDS = {
  copycat: { views: true, poses: {} },
  hider: { poses: { hide: hide(false), hide2: hide(true), peek } },
  jumper: { poses: { gallop: gallop(false), gallop2: gallop(true), brake, crawl: crawl(false), crawl2: crawl(true) } },
  chaser: { views: true, poses: { chase, dizzy: dizzy(1), dizzy2: dizzy(-1) } },
  sleeper: {
    poses: {
      sleep: sleep(),
      one: sleep([0.75, 0]),
      one2: sleep([1, 0]),
      two: sleep([1, 1]),
      two2: sleep([0.72, 0.8]),
      four: rolled(false),
      four2: rolled(true)
    }
  }
};
export const FOALS = Object.keys(KINDS);
/** the frame of a pose: frameOf('jumper', 'brake') */
export const frameOf = (kind, pose) => N0 + Object.keys(KINDS[kind].poses).indexOf(pose);

const specs = new Map();
/** the foal of round n (her coat) as a `kind` of foal */
export function foalSpec(n, kind) {
  const key = coatIndex(n) + kind;
  if (!specs.has(key)) {
    const u = COATS[coatIndex(n)],
      base = babySpec(n),
      { poses, views } = KINDS[kind],
      list = Object.values(poses);
    specs.set(key, {
      ...base,
      draw: (g, f) => (f < N0 ? base.draw(g, f) : list[f - N0].draw(g, u)),
      front: views ? (g, f) => base.front(g, f < N0 ? f : 0) : undefined,
      back: views ? (g, f) => base.back(g, f < N0 ? f : 0) : undefined,
      frames: N0 + list.length,
      still: true, // (its frames past the walk are poses: pen.js says which one shows)
      // the top of the head in every drawing, for what they wear (wear.js)
      heads: [
        ...Array(N0).fill(HORN),
        ...list.map(p => headPoint(...(Math.abs(p.head[2]) > 0.4 ? CROWN : HORN), ...p.head))
      ]
    });
  }
  return specs.get(key);
}
