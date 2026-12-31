// The cave's wall where drawings walk (docs/islands/wei-cave/README.md): one paper scene over the whole screen, worked with a finger.
// The cave itself, on the painter's ledge, is drawcave.js.
// No words, no order, nothing to get right. walldraw.js reckons what a drawing becomes; here it is drawn.
//   the wall     a line, and when she lets go it gets legs and a face and walks off
//   the bowls    four hollow stones with ground earth to draw with: a tap, and that is the colour
//   the fire     it lights the wall; a tap, and it flares up
//   her fingers  each draws a line of its own, so two sisters can draw at once
//   getting up   a line of chalk comes off the wall as cut paper, with a pale rim and a shadow, like everybody else in the game
//   the first    a line that draws itself and gets up: so she sees what this wall does
// Closing it: everybody is still there the next time.
import { cutout, paperCanvas, rng, TAU, E, S, C, P, piece, ink, line, eye } from './cut.js';
import { PAPER } from './kit.js';
import { drawKid } from './kids.js';
import { makeWall, bend, WALL } from './walldraw.js';

const W = 750,
  H = 313,
  DARK = '#46364a',
  // (the rock before the wall, three plates of card, the nearest the darkest)
  ROCK = ['#bb9fa0', '#8d7488', '#5e4a63'],
  // (red, yellow, blue and violet earth, each with a shade for what lies behind)
  EARTH = ['#bd4a34', '#dd9a2b', '#4b87a3', '#8a65a8'],
  DEEP = { '#bd4a34': '#96372a', '#dd9a2b': '#b87a1f', '#4b87a3': '#396b84', '#8a65a8': '#6c4d88' },
  RIM = '#fcf6e8',
  BOWLS = EARTH.map((col, i) => ({ col, x: 404 + i * 72, y: 303, up: 0 })),
  FIRE = { x: 297, y: 303 };
/** the red a line has that nobody drew: the first on the wall, and the worm over the mouth */
export const RED = EARTH[0];

/* ---------------- a line of earth ---------------- */
/** rough at its edges and thin in places: the same line three times, each a little beside the others */
function chalk(g, pts, colour, w, seed) {
  g.save();
  g.strokeStyle = g.fillStyle = colour;
  g.lineCap = g.lineJoin = 'round';
  if (pts.length < 2) {
    g.beginPath();
    g.arc(pts[0][0], pts[0][1], w * 0.75, 0, TAU);
    g.fill();
    g.restore();
    return;
  }
  for (let k = 0; k < 3; k++) {
    const R = rng(seed + k * 77);
    g.globalAlpha = [0.72, 0.5, 0.5][k];
    g.lineWidth = w * [0.92, 0.6, 0.6][k];
    g.beginPath();
    pts.forEach(([x, y], i) => {
      const j = w * [0.12, 0.4, 0.4][k],
        a = x + (R() - 0.5) * j,
        b = y + (R() - 0.5) * j;
      i ? g.lineTo(a, b) : g.moveTo(a, b);
    });
    g.stroke();
  }
  g.restore();
}

/** somebody, about its own feet: legs, lines, face; cut out of paper as it gets up */
function somebody(g, c, time = 9) {
  const u = c.state === 'up' ? c.t / 0.9 : 1,
    // (its legs shoot out a little too far, and settle)
    grow = u < 1 ? 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2 : 1,
    size = 1 / c.small + (1 - 1 / c.small) * Math.min(1, u * 1.4),
    gy = c.from + (c.y - c.from) * Math.min(1, u * 1.2),
    out = p => {
      const [x, y] = bend(c, p);
      return [x * size, (y + c.leg * (1 - Math.max(0, grow))) * size];
    },
    jumps = c.kind === 'ball' || c.kind === 'flea',
    thick = c.thick * (c.state === 'up' ? size : 1),
    thin = Math.max(3.4, c.thick * 0.54),
    rim = 2.4 * Math.min(1, u * 2),
    face = c.face * Math.min(1, u * 2.2);
  const legs = c.legs.map(l => {
    const [x, y] = out([l.x, l.y]),
      q = c.phase + l.step * TAU,
      reach = (c.kind === 'tall' ? 13 : c.kind === 'worm' ? 5 : 8) * c.going,
      // (in the air its legs trail behind it, its toes down)
      fx = l.foot + (jumps ? (c.lift ? -c.side * Math.min(7, c.lift * 0.35) : 0) : Math.cos(q) * reach * c.side),
      fy = jumps ? Math.min(6, c.lift * 0.3) : -Math.max(0, -Math.sin(q)) * reach * 0.7,
      ex = x + (fx - x) * Math.min(1, u * 1.3),
      ey = y + (fy - y) * Math.max(0, Math.min(1.1, grow));
    return [[x, y], [(x + ex) / 2 + c.side * (3 + (jumps ? c.squash * 30 : 0)), (y + ey) / 2], [ex, ey], [ex + c.side * 6, ey + 0.5]]; // prettier-ignore
  });
  const lines = c.lines.map(l => l.map(out)),
    head = out(c.head);
  g.save();
  g.translate(c.x, gy - c.lift);
  // (a card that turns: narrow in the middle of it, never quite nothing)
  g.scale(Math.abs(c.turn) < 0.12 ? 0.12 * (Math.sign(c.turn) || 1) : c.turn, 1);
  g.lineCap = g.lineJoin = 'round';
  const path = p => {
      g.moveTo(...p[0]);
      if (p.length < 2) g.lineTo(p[0][0] + 0.01, p[0][1]);
      for (let i = 1; i < p.length; i++) g.lineTo(...p[i]);
    },
    stroke = (list, colour, w) => {
      g.strokeStyle = colour;
      g.lineWidth = w;
      g.beginPath();
      list.forEach(path);
      g.stroke();
    },
    disc = (colour, r) => {
      g.fillStyle = colour;
      g.beginPath();
      g.ellipse(...head, r * 1.08, r, 0, 0, TAU);
      g.fill();
    };
  // its shadow on the wall, its rim, and then itself: legs behind, lines, head
  const all = (w, colour) => {
    if (u > 0.05) stroke(legs, colour, thin + w);
    stroke(lines, colour, thick + w);
    if (!c.ring && face > 1) disc(colour, face + w / 2);
  };
  if (rim > 0.3) {
    g.save();
    g.translate(1.5 * Math.sign(c.turn || 1), 3.2);
    all(rim * 2, 'rgba(96,58,50,.2)');
    g.restore();
    all(rim * 2, RIM);
  }
  if (u > 0.05) stroke(legs, DEEP[c.cols[0]] || c.cols[0], thin);
  if (c.ring && face > 1) disc(RIM, c.ring.r * 1.05);
  lines.forEach((l, i) => stroke([l], c.cols[i], thick));
  // (a paler strip along its upper side: the fire's light on the card)
  lines.forEach(l => {
    if (l.length < 3) return;
    g.globalAlpha = 0.22;
    stroke([l.map(([x, y]) => [x - thick * 0.1, y - thick * 0.2])], '#ffe9c8', thick * 0.34);
    g.globalAlpha = 1;
  });
  if (!c.ring && face > 1) disc(c.cols[0], face);
  features(g, c, head, u, time);
  g.restore();
}
function features(g, c, [x, y], u, time) {
  const r = c.face * Math.min(1, u * 2.2);
  if (r < 1) return;
  const s = c.side,
    k = r / 12;
  g.save();
  g.translate(x, y);
  g.fillStyle = c.ring ? 'rgba(240,120,150,.4)' : 'rgba(255,196,190,.5)';
  for (const e of [-1, 1]) {
    g.beginPath();
    g.ellipse(s * 2.2 * k + e * 8 * k, 3.6 * k, 2.4 * k, 1.7 * k, 0, 0, TAU);
    g.fill();
  }
  const shut = u < 0.62 || (time * 0.9 + c.seed * 0.37) % 4 < 0.13;
  for (const e of [-1, 1]) {
    const ex = s * 2.4 * k + e * 5 * k;
    if (shut) {
      g.strokeStyle = '#33262e';
      g.lineWidth = 1.8 * k;
      g.beginPath();
      g.arc(ex, -2.6 * k, 3 * k, 0.3, Math.PI - 0.3);
      g.stroke();
    } else eye(g, ex, -2 * k, 3.6 * k);
  }
  g.strokeStyle = '#33262e';
  g.lineWidth = 1.7 * k;
  g.beginPath();
  if (c.trick) g.ellipse(s * 2.4 * k, 5 * k, 2 * k, 2.4 * k, 0, 0, TAU);
  else g.arc(s * 2.4 * k, 3.4 * k, 3.4 * k, 0.35, Math.PI - 0.35);
  g.stroke();
  g.restore();
}

/** four pictures of somebody walking, side by side on one canvas (its feet on the line at 0.92): drawcave.js lets it walk on the rock */
export function strip(c, size = 256) {
  const cv = document.createElement('canvas'),
    g = cv.getContext('2d'),
    k = Math.min(5, (size * 0.8) / (c.w + 34), (size * 0.8) / (c.h + c.leg + 26));
  cv.width = size * 4;
  cv.height = size;
  g.colour = true;
  const jumps = c.kind === 'ball' || c.kind === 'flea';
  for (let i = 0; i < 4; i++) {
    g.setTransform(k, 0, 0, k, size * (i + 0.5), size * 0.92);
    somebody(g, {
      ...c,
      x: 0,
      y: 0,
      from: 0,
      state: 'walk',
      turn: 1,
      going: 1,
      trick: 0,
      phase: (i / 4) * TAU,
      squash: jumps ? [0, 0.16, -0.07, -0.04][i] : 0,
      lift: jumps ? [0, 0, 9, 5][i] : 0
    });
  }
  return cv;
}

const CSS = `
#cavewall{position:fixed;inset:0;z-index:10;background:${DARK};touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;animation:cwin .3s ease-out}
@keyframes cwin{0%{opacity:0}100%{opacity:1}}
#cavewall>canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:pointer}
.cw-x{position:absolute;top:10px;right:max(12px,env(safe-area-inset-right));width:48px;height:48px;border:0;border-radius:50%;background:#f3ead8;box-shadow:0 3px 0 #b9a888;display:grid;place-items:center;cursor:pointer}
`;
const X =
  '<svg width="22" height="22" viewBox="0 0 22 22"><path d="M5 5l12 12M17 5 5 17" stroke="#6b5a4a" stroke-width="3.4" stroke-linecap="round"/></svg>';
let styled = false,
  // (who is on the wall, for as long as the game is open)
  kept = null;

/** o: { sfx, girls: [{ kid, wear }] (she who is played first), uni: her unicorn's drawing or null, closed(newest) }. Gives back { close, wall, at, state }, or null when it is open */
export function openCaveWall(o) {
  if (document.getElementById('cavewall')) return null;
  if (!styled) {
    styled = true;
    document.head.append(Object.assign(document.createElement('style'), { textContent: CSS }));
  }
  const { sfx } = o,
    veil = Object.assign(document.createElement('div'), { id: 'cavewall', className: 'padbook' }),
    el = document.createElement('canvas'),
    cross = Object.assign(document.createElement('button'), { className: 'cw-x shop-x', innerHTML: X });
  veil.append(el, cross);
  const g = el.getContext('2d');
  let view = { k: 1, x: 0, y: 0 },
    back,
    front,
    col = EARTH[0],
    glad = 0,
    flare = 0,
    time = 0,
    scratched = 0,
    landed = 0,
    shut = false;
  const grain = PAPER,
    wide = paperCanvas(512, 3, 1200, 1.2),
    say = (what, c) => {
      if (what === 'wake' || what === 'join') glad = 1.3;
      // (deep for the large ones, high for the small)
      const low = 760 / (1 + ((c.h || 0) + (c.w || 0)) / 170);
      if (what === 'wake') sfx.drawn(low, 2);
      else if (what === 'trick') sfx.drawn(low * 1.3, 1);
      else if (what === 'join') sfx.drawn(low * 1.6, 1);
      else if (what === 'land' && time - landed > 0.12) {
        landed = time;
        sfx.thud(0.18);
      }
    },
    fresh = !kept;
  const ear = (...a) => say(...a),
    wall = kept ? kept.wall : makeWall({ say: (...a) => kept.ear(...a) });
  kept = { wall, ear };

  /* ---------------- the first line of all draws itself ---------------- */
  let self = fresh ? -0.7 : null;
  const drawSelf = dt => {
    if (self === null) return;
    const was = self;
    self += dt / 1.5;
    const p = u => [250 + 190 * u, 142 - Math.sin(u * 11) * 22];
    if (was < 0 && self >= 0) wall.down('self', p(0), RED);
    if (self < 0) return;
    if (was < 1) {
      wall.move('self', p(Math.min(1, self)));
      scratch();
      return;
    }
    wall.up('self');
    self = null;
  };
  const scratch = () => {
    if (time - scratched < 0.09) return;
    scratched = time;
    sfx.scratch();
  };

  /* ---------------- what stands still: drawn once ---------------- */
  const sheet = (q, k, colour, build, dy = 5, blur = 14, dark = 0.4) => {
    q.save();
    q.shadowColor = `rgba(50,28,30,${dark})`;
    q.shadowBlur = blur * k;
    q.shadowOffsetY = dy * k;
    q.fillStyle = colour;
    q.beginPath();
    build(q);
    q.fill('evenodd');
    q.restore();
  };
  const layer = draw => {
    const c = document.createElement('canvas');
    c.width = el.width;
    c.height = el.height;
    const q = c.getContext('2d');
    q.colour = true;
    q.setTransform(view.k, 0, 0, view.k, view.x, view.y);
    draw(q, view.k);
    return c;
  };
  /** paper grain over whatever is drawn on this layer, and only there */
  const fibres = (q, much = 0.55) => {
    const c = q.canvas,
      t = document.createElement('canvas'),
      o = t.getContext('2d');
    t.width = c.width;
    t.height = c.height;
    o.drawImage(c, 0, 0);
    o.globalCompositeOperation = 'multiply';
    o.globalAlpha = much;
    o.fillStyle = o.createPattern(wide, 'repeat');
    o.fillRect(0, 0, t.width, t.height);
    o.globalAlpha = 1;
    o.globalCompositeOperation = 'destination-in';
    o.drawImage(c, 0, 0);
    q.save();
    q.setTransform(1, 0, 0, 1, 0, 0);
    q.clearRect(0, 0, c.width, c.height);
    q.drawImage(t, 0, 0);
    q.restore();
    t.width = t.height = 0;
  };
  /** a plate of corrugated card: its cut edge shows as a ribbed rim, as in the game's other caves */
  const plate = (q, k, colour, build, dy = 5, blur = 13) => {
    sheet(q, k, '#c99f66', build, dy, blur, 0.45);
    q.save();
    q.beginPath();
    build(q);
    q.strokeStyle = '#c99f66';
    q.lineWidth = 6;
    q.stroke();
    q.strokeStyle = '#96703f';
    q.setLineDash([1.3, 2.5]);
    q.stroke();
    q.restore();
    sheet(q, k, colour, build, 0, 0, 0);
  };
  const hole = pts => q => {
    q.rect(-900, -900, W + 1800, H + 1800);
    S(pts)(q);
  };
  function still() {
    back = layer(q => {
      q.fillStyle = '#e3c08d';
      q.fillRect(-900, -900, W + 1800, H + 1800);
      // the smooth part, where one draws: two thin sheets
      ink(q, '#ebcd9b', S([[40, 150], [66, 62], [180, 34], [330, 46], [470, 30], [640, 44], [706, 110], [712, 210], [650, 268], [420, 280], [200, 272], [60, 250]])); // prettier-ignore
      ink(q, '#eed3a3', S([[96, 150], [120, 84], [230, 62], [360, 74], [500, 58], [610, 78], [656, 140], [640, 220], [500, 246], [300, 252], [130, 230]])); // prettier-ignore
      // a few cracks, short, at its edges
      for (const l of [[[92, 96], [106, 112], [102, 128], [114, 140]], [[640, 232], [626, 222], [622, 206]], [[560, 62], [570, 76], [566, 88]]]) line(q, '#cfa873', 2, l); // prettier-ignore
      fibres(q);
      // the light of the fire, and the dark where it does not reach
      const lit = q.createRadialGradient(FIRE.x + 60, 200, 30, FIRE.x + 60, 180, 470);
      lit.addColorStop(0, 'rgba(255,240,190,.6)');
      lit.addColorStop(0.45, 'rgba(255,226,160,.12)');
      lit.addColorStop(1, 'rgba(120,70,90,.42)');
      q.fillStyle = lit;
      q.fillRect(-900, -900, W + 1800, H + 1800);
    });
    front = layer((q, k) => {
      // (blunt drips, never points; those in the middle stay above where she draws)
      const far = [[34, 420], [44, 250], [36, 180], [48, 112], [74, 64], [120, 42], [176, 38], [196, 62], [216, 66], [232, 40], [330, 34], [430, 36], [500, 34], [518, 60], [540, 62], [556, 36], [620, 42], [676, 62], [704, 112], [714, 184], [702, 250], [712, 420]], // prettier-ignore
        mid = [[14, 420], [26, 260], [14, 190], [24, 112], [44, 62], [66, 34], [84, 66], [108, 72], [120, 26], [180, 18], [300, 18], [338, 14], [352, 38], [370, 40], [384, 14], [470, 16], [576, 16], [590, 56], [612, 60], [624, 22], [690, 40], [724, 92], [736, 176], [724, 262], [734, 420]], // prettier-ignore
        near = [[-2, 420], [8, 280], [-4, 200], [2, 120], [16, 56], [34, 14], [48, 44], [66, 46], [78, 6], [150, 0], [280, -6], [420, -4], [560, 2], [650, 0], [668, 34], [688, 36], [702, 8], [736, 48], [754, 130], [742, 260], [754, 420]]; // prettier-ignore
      [far, mid, near].forEach((pts, i) => plate(q, k, ROCK[i], hole(pts)));
      // the floor, pale sand, and stones along its back
      plate(q, k, '#dcc6b4', S([[-60, 282], [60, 264], [190, 270], [330, 263], [480, 270], [620, 263], [730, 270], [820, 284], [820, 460], [-60, 460]]), -2, 8); // prettier-ignore
      const stone = (x, y, w, h, colour) => {
        // (folded from card: a top that catches the light, and two sides)
        sheet(q, k, colour, P([[x - w, y], [x - w * 0.8, y - h * 0.9], [x - w * 0.3, y - h * 1.4], [x + w * 0.5, y - h * 1.35], [x + w * 0.9, y - h * 0.8], [x + w, y], [x + w * 0.3, y + h * 0.18], [x - w * 0.5, y + h * 0.16]]), 2, 5, 0.3); // prettier-ignore
        ink(q, 'rgba(255,240,226,.24)', P([[x - w * 0.8, y - h * 0.9], [x - w * 0.3, y - h * 1.4], [x + w * 0.5, y - h * 1.35], [x + w * 0.9, y - h * 0.8], [x + w * 0.15, y - h * 0.66]])); // prettier-ignore
        ink(q, 'rgba(60,40,70,.13)', P([[x + w * 0.15, y - h * 0.66], [x + w * 0.9, y - h * 0.8], [x + w, y], [x + w * 0.3, y + h * 0.18]])); // prettier-ignore
      };
      stone(26, 290, 30, 20, ROCK[1]);
      stone(-2, 304, 26, 22, ROCK[2]);
      stone(716, 286, 28, 21, ROCK[1]);
      stone(746, 302, 24, 20, ROCK[2]);
      for (const [x, y, w] of [[238, 286, 5], [250, 291, 3.5], [352, 282, 4], [664, 297, 5]]) stone(x, y, w, w * 0.7, ROCK[0]); // prettier-ignore
      // the flat stone the bowls stand on
      sheet(q, k, ROCK[1], S([[362, 303], [372, 290], [510, 286], [650, 290], [664, 303], [650, 316], [510, 319], [376, 316]]), 3, 6, 0.32); // prettier-ignore
      sheet(q, k, ROCK[0], S([[364, 299], [376, 287], [510, 283], [648, 287], [660, 299], [646, 309], [510, 312], [378, 309]]), 0, 0, 0); // prettier-ignore
      fibres(q);
      const lit = q.createRadialGradient(FIRE.x, 292, 8, FIRE.x, 292, 190);
      lit.addColorStop(0, 'rgba(255,214,120,.55)');
      lit.addColorStop(1, 'rgba(255,214,120,0)');
      q.globalCompositeOperation = 'source-atop';
      q.fillStyle = lit;
      q.fillRect(0, 262, W, 80);
    });
  }

  /* ---------------- the bowls and the fire ---------------- */
  const bowl = col => q => {
    piece(q, '#8f7f80', E(40, 34, 30, 9), 0.4);
    piece(q, col, S([[12, 36], [18, 22], [30, 12], [42, 8], [54, 15], [64, 26], [68, 36], [40, 44]]), 0.4); // prettier-ignore
    // (loose powder: a lit side and a few grains)
    ink(q, 'rgba(255,236,200,.2)', S([[12, 36], [18, 22], [30, 12], [42, 8], [40, 20], [32, 30], [28, 42]])); // prettier-ignore
    for (const [x, y] of [[44, 18], [52, 25], [36, 26], [57, 32], [45, 32]]) ink(q, 'rgba(60,30,40,.2)', E(x, y, 1.3, 1.1)); // prettier-ignore
    piece(q, '#e9dccb', S([[8, 34], [24, 41], [40, 43], [56, 41], [72, 34], [70, 50], [58, 62], [40, 65], [22, 62], [10, 50]]), 0.8); // prettier-ignore
    ink(q, '#cdbcae', S([[14, 52], [40, 60], [66, 52], [58, 63], [40, 66], [22, 63]])); // prettier-ignore
  };
  const logs = q => {
    piece(q, '#7a5a3e', C(18, 44, 66, 32, 6.5), 0.6);
    piece(q, '#8d6a48', C(16, 32, 64, 45, 6.5), 0.6);
    for (const [x, y] of [[16, 32], [18, 44]]) (ink(q, '#d9b483', E(x, y, 4.4, 5.2)), ink(q, '#b98a5c', E(x, y, 2, 2.6))); // prettier-ignore
    for (const [x, y, w] of [[10, 50, 9], [28, 54, 9], [47, 54, 10], [66, 51, 9]]) piece(q, x % 4 ? '#a59196' : '#bdaaa8', E(x, y, w, w * 0.62), 0.6); // prettier-ignore
  };
  const flames = () => {
    // (nine pictures a second, as cut paper moves)
    const R = rng(Math.floor(time * 9) + 3),
      tall = 1 + flare * 0.9;
    [['#e2703a', 21, 46], ['#f2a93b', 14.5, 33], ['#fde9a6', 8, 19]].forEach(([colour, w, h], i) => { // prettier-ignore
      const tip = (R() - 0.5) * 9,
        a = h * tall * (0.88 + R() * 0.24),
        b = a * (0.5 + R() * 0.14),
        y = FIRE.y - 13 + i;
      sheet(
        g,
        view.k,
        colour,
        S([[FIRE.x - w * 0.8, y], [FIRE.x - w, y - b * 0.5], [FIRE.x - w * 0.62, y - b], [FIRE.x - w * 0.3, y - b * 0.8], [FIRE.x + tip, y - a * 1.12], [FIRE.x + tip, y - a * 1.12], [FIRE.x + w * 0.45, y - b * 0.9], [FIRE.x + w * 0.8, y - b * 1.1], [FIRE.x + w, y - b * 0.4], [FIRE.x + w * 0.7, y]]), // prettier-ignore
        i ? 0 : 1,
        i ? 0 : 7,
        i ? 0 : 0.18
      );
    });
  };

  /* ---------------- figures ---------------- */
  const cards = new Map();
  const figure = (key, w, h, draw, x, y, tall, up = 0) => {
    let c = cards.get(key);
    if (!c) {
      // (its shadow is drawn once, into the card: a blur in every picture makes a phone hot)
      const card = cutout(w, h, draw, grain, 3),
        q = (c = document.createElement('canvas')).getContext('2d');
      c.width = card.width + 60;
      c.height = card.height + 60;
      q.shadowColor = 'rgba(40,20,20,.35)';
      q.shadowBlur = 12 * (h / tall);
      q.shadowOffsetY = 8 * (h / tall);
      q.drawImage(card, 30, 30);
      card.width = card.height = 0;
      cards.set(key, c);
    }
    const k = tall / h,
      pad = 10 * k;
    g.drawImage(c, x - (w * k) / 2 - pad, y - tall - up - pad, w * k + 2 * pad, tall + 2 * pad);
  };

  /* ---------------- one picture ---------------- */
  function draw() {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(back, 0, 0);
    g.setTransform(view.k, 0, 0, view.k, view.x, view.y);
    g.colour = true;
    // (the fire's light moves on the wall)
    const beat = 0.5 + 0.5 * Math.sin(Math.floor(time * 9) * 2.3),
      lit = g.createRadialGradient(FIRE.x, 236, 10, FIRE.x, 236, 210 + 160 * flare);
    lit.addColorStop(0, `rgba(255,206,110,${0.24 + 0.1 * beat + 0.3 * flare})`);
    lit.addColorStop(1, 'rgba(255,206,110,0)');
    g.fillStyle = lit;
    g.fillRect(-200, 0, W + 400, H);
    for (const c of wall.here) {
      if (c.state === 'drawn') c.lines.forEach((l, i) => chalk(g, l, c.cols[i], 9, c.seed + 9 * i));
      else somebody(g, c, time);
    }
    for (const p of wall.pens.values()) chalk(g, p.pts, p.col, 9, 5);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(front, 0, 0);
    g.setTransform(view.k, 0, 0, view.k, view.x, view.y);
    for (const b of BOWLS) {
      b.up += ((b.col === col ? 1 : 0) - b.up) * 0.25;
      if (b.up > 0.05) {
        // (the one she draws with: lifted, with light round it)
        const lit = g.createRadialGradient(b.x, b.y - 24, 12, b.x, b.y - 24, 46);
        lit.addColorStop(0, `rgba(255,246,206,${b.up})`);
        lit.addColorStop(1, 'rgba(255,246,206,0)');
        g.fillStyle = lit;
        g.beginPath();
        g.arc(b.x, b.y - 24, 46, 0, TAU);
        g.fill();
      }
      figure('bowl' + b.col, 80, 74, bowl(b.col), b.x, b.y + 3, 58 + 6 * b.up, b.up * 6);
    }
    flames();
    figure('logs', 96, 70, q => (q.save(), q.translate(9, 0), logs(q), q.restore()), FIRE.x, FIRE.y + 7, 45);
    const hop = glad > 0 ? Math.abs(Math.sin(glad * 7.3)) * 7 : 0,
      pose = glad > 0 ? 'up' : 'stand';
    // (she who is played beside her unicorn; her sister, when she is out too, on her other side)
    o.girls.forEach(({ kid, wear }, i) =>
      figure(kid + pose, 200, 240, q => drawKid(q, kid, { view: 'back', pose, wear }), i ? 58 : 128, 307, kid === 'anna' ? 104 : 118, hop)
    );
    if (o.uni) {
      const b = o.uni.back,
        w = b.w || o.uni.w,
        h = b.h || o.uni.h;
      figure('uni', w, h, q => (b.draw || b)(q, 0), 207, 309, (o.uni.size || 0.95) * 80, hop * 0.7);
    }
  }

  /* ---------------- fingers ---------------- */
  const at = e => [(e.clientX * view.d - view.x) / view.k, (e.clientY * view.d - view.y) / view.k];
  const inWall = ([x, y]) => x > WALL.x0 - 26 && x < WALL.x1 + 26 && y > WALL.y0 - 30 && y < WALL.y1 + 8;
  const down = e => {
    e.preventDefault();
    const p = at(e);
    const b = BOWLS.find(q => Math.abs(p[0] - q.x) < 36 && p[1] > 258);
    if (b) {
      col = b.col;
      sfx.thud(0.5);
      return;
    }
    if (Math.abs(p[0] - FIRE.x) < 30 && p[1] > 258) {
      flare = 1;
      sfx.puff();
      return;
    }
    if (!inWall(p)) return;
    el.setPointerCapture?.(e.pointerId);
    wall.down(e.pointerId, p, col);
  };
  const move = e => {
    if (!wall.pens.has(e.pointerId)) return;
    e.preventDefault();
    const all = e.getCoalescedEvents?.() || [];
    for (const q of all.length ? all : [e]) wall.move(e.pointerId, at(q));
    scratch();
  };
  const up = e => {
    if (wall.pens.has(e.pointerId)) wall.up(e.pointerId);
  };
  el.style.touchAction = 'none';
  el.addEventListener('pointerdown', down);
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
  el.addEventListener('lostpointercapture', up);
  for (const n of ['touchstart', 'touchmove', 'contextmenu']) el.addEventListener(n, e => e.preventDefault(), { passive: false });

  function fit() {
    const w = innerWidth,
      h = innerHeight,
      d = Math.min(2, devicePixelRatio || 1);
    if (!w || !h) return;
    el.width = Math.round(w * d);
    el.height = Math.round(h * d);
    // (it stands on the bottom of the screen: a taller one shows more rock overhead)
    const k = Math.min(el.width / W, el.height / H);
    view = { k, d, x: (el.width - W * k) / 2, y: el.height - H * k };
    for (const q of [back, front]) if (q) q.width = q.height = 0;
    still();
    draw();
  }
  const esc = e => e.key === 'Escape' && close();
  function close() {
    if (shut) return;
    shut = true;
    for (const id of [...wall.pens.keys()]) wall.up(id);
    veil.remove();
    removeEventListener('keydown', esc);
    removeEventListener('resize', fit);
    // (given back now: Safari keeps a canvas nobody uses for many seconds)
    for (const q of [el, back, front, wide, ...cards.values()]) q.width = q.height = 0;
    sfx.page();
    // (who got up last)
    o.closed?.(wall.here.filter(c => c.state === 'up' || c.state === 'walk').pop());
  }
  addEventListener('keydown', esc);
  addEventListener('resize', fit);
  cross.onclick = close;
  document.body.append(veil);
  fit();
  let last = performance.now();
  const frame = t => {
    if (shut) return;
    const dt = Math.min(0.05, Math.max(0, (t - last) / 1000));
    last = t;
    time += dt;
    glad = Math.max(0, glad - dt);
    flare = Math.max(0, flare - dt * 1.4);
    drawSelf(dt);
    wall.step(dt);
    draw();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  return {
    close,
    wall,
    /** (for the tests) where a point of the scene is on the screen */
    at: (x, y) => [(x * view.k + view.x) / view.d, (y * view.k + view.y) / view.d],
    state: () => wall.here.map(c => [c.kind, c.state, Math.round(c.x), Math.round(c.y), c.lines.length])
  };
}
