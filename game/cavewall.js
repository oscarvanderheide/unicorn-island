// The cave's wall where drawings walk (docs/islands/wei-cave/README.md): one paper scene over the whole screen, worked with a finger.
// The cave itself, on the painter's ledge, is drawcave.js.
// No words, no order, nothing to get right. walldraw.js reckons what a drawing becomes; here it is drawn.
//   the wall     a line, and when she lets go it gets legs and a face and walks off
//   the lumps    four lumps of earth to draw with: a tap, and that is the colour
//   her fingers  each draws a line of its own, so two sisters can draw at once
//   the first    a line that draws itself and gets up: so she sees what this wall does
// Closing it: everybody is still there the next time.
import { cutout, paperCanvas, rng, TAU, E, S, C, U, P, piece, ink, eye } from './cut.js';
import { PAPER } from './kit.js';
import { drawKid } from './kids.js';
import { makeWall, bend, WALL } from './walldraw.js';

const W = 750,
  H = 313,
  DARK = '#533a3f',
  FRAME = ['#b58f76', '#80594f', DARK],
  EARTH = ['#a8432c', '#c98a24', '#58808c', '#f8efdd'],
  LUMPS = EARTH.map((col, i) => ({ col, x: 338 + i * 64, y: 288 }));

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

/** somebody, about its own feet: legs, lines, face */
function somebody(g, c, time = 9) {
  const u = c.state === 'up' ? c.t / 0.9 : 1,
    // (its legs shoot out a little too far, and settle)
    grow = u < 1 ? 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2 : 1,
    size = 1 / c.small + (1 - 1 / c.small) * Math.min(1, u * 1.4),
    gy = c.from + (c.y - c.from) * Math.min(1, u * 1.2),
    out = p => {
      const [x, y] = bend(c, p);
      return [x * size, (y + c.leg * (1 - Math.max(0, grow))) * size];
    };
  g.save();
  g.translate(c.x, gy - c.lift);
  // (a card that turns: narrow in the middle of it, never quite nothing)
  g.scale(Math.abs(c.turn) < 0.12 ? 0.12 * (Math.sign(c.turn) || 1) : c.turn, 1);
  const jumps = c.kind === 'ball' || c.kind === 'flea',
    thin = Math.max(3, c.thick * 0.5);
  c.legs.forEach((l, i) => {
    const [x, y] = out([l.x, l.y]),
      q = c.phase + l.step * TAU,
      reach = (c.kind === 'tall' ? 13 : c.kind === 'worm' ? 5 : 8) * c.going,
      // (in the air its legs trail behind it, its toes down)
      fx = l.foot + (jumps ? (c.lift ? -c.side * Math.min(7, c.lift * 0.35) : 0) : Math.cos(q) * reach * c.side),
      fy = jumps ? Math.min(6, c.lift * 0.3) : -Math.max(0, -Math.sin(q)) * reach * 0.7,
      ex = x + (fx - x) * Math.min(1, u * 1.3),
      ey = y + (fy - y) * Math.max(0, Math.min(1.1, grow)),
      knee = [(x + ex) / 2 + c.side * (3 + (jumps ? c.squash * 30 : 0)), (y + ey) / 2];
    if (u > 0.05) chalk(g, [[x, y], knee, [ex, ey], [ex + c.side * 6, ey + 0.5]], c.cols[0], thin, c.seed + i); // prettier-ignore
  });
  c.lines.forEach((l, i) => chalk(g, l.map(out), c.cols[i], c.thick * (c.state === 'up' ? size : 1), c.seed + 9 * i));
  face(g, c, out(c.head), u, time);
  g.restore();
}
function face(g, c, [x, y], u, time) {
  const r = c.face * Math.min(1, u * 2.2);
  if (r < 1) return;
  const s = c.side,
    k = r / 12;
  g.save();
  g.translate(x, y);
  // (in a head she drew herself only the eyes and the mouth)
  if (!c.ring) chalk(g, [[-r * 0.2, 0], [r * 0.2, 0]], c.cols[0], r * 1.9, c.seed + 5); // prettier-ignore
  const shut = u < 0.62 || (time * 0.9 + c.seed * 0.37) % 4 < 0.13;
  for (const e of [-1, 1]) {
    const ex = s * 2.4 * k + e * 5 * k;
    if (shut) {
      g.strokeStyle = '#33262e';
      g.lineWidth = 1.8 * k;
      g.lineCap = 'round';
      g.beginPath();
      g.arc(ex, -2.6 * k, 3 * k, 0.3, Math.PI - 0.3);
      g.stroke();
    } else eye(g, ex, -2 * k, 3.6 * k);
  }
  g.strokeStyle = '#33262e';
  g.lineWidth = 1.7 * k;
  g.lineCap = 'round';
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
    if (was < 0 && self >= 0) wall.down('self', p(0), EARTH[0]);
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
  /** paper grain over whatever is drawn on this layer already */
  const fibres = q => {
    q.save();
    q.globalAlpha = 0.5;
    q.globalCompositeOperation = 'multiply';
    // (multiply would also fill the hole: only the wall's layer gets it, the frame's is laid on top)
    q.fillStyle = q.createPattern(wide, 'repeat');
    q.scale(0.5, 0.5);
    q.fillRect(-1200, -1200, 4000, 3200);
    q.restore();
  };
  function still() {
    back = layer((q, k) => {
      q.fillStyle = '#dfc3a0';
      q.fillRect(-600, -600, 2000, 1600);
      const R = rng(5);
      for (const [y, h] of [
        [58, 9],
        [176, 7]
      ]) {
        const a = [],
          b = [];
        for (let x = -20; x <= W + 20; x += 48) {
          const d = (R() - 0.5) * 12;
          a.push([x, y + d]);
          b.unshift([x, y + h + d + (R() - 0.5) * 5]);
        }
        ink(q, '#d2b28c', S([...a, ...b]));
      }
      const glow = q.createRadialGradient(390, 130, 0, 390, 130, 330);
      glow.addColorStop(0, 'rgba(255,232,170,.75)');
      glow.addColorStop(1, 'rgba(255,232,170,0)');
      q.fillStyle = glow;
      q.fillRect(0, 0, W, H);
      fibres(q);
    });
    front = layer((q, k) => {
      sheet(q, k, '#8c6a5c', S([[-30, 270], [120, 260], [300, 267], [480, 259], [640, 266], [790, 260], [800, 620], [-40, 620]]), -3, 9, 0.35); // prettier-ignore
      const R = rng(8);
      FRAME.forEach((colour, i) => {
        const m = 46 - i * 17,
          pts = [];
        for (let n = 0; n < 26; n++) {
          const a = (n / 26) * TAU,
            c = Math.cos(a),
            s = Math.sin(a),
            j = 1 + (R() - 0.5) * 0.09,
            e = 0.42;
          pts.push([
            W / 2 + Math.sign(c) * Math.abs(c) ** e * (W / 2 - m + 6) * j,
            150 + Math.sign(s) * Math.abs(s) ** e * (s < 0 ? (146 - m * 0.55) * j : 520)
          ]);
        }
        sheet(q, k, colour, z => {
          z.rect(-900, -900, W + 1800, H + 1800);
          S(pts)(z);
        });
      });
    });
  }

  /* ---------------- figures ---------------- */
  const cards = new Map();
  const figure = (key, w, h, draw, x, y, tall, up = 0) => {
    let c = cards.get(key);
    if (!c) cards.set(key, (c = cutout(w, h, draw, grain, 3)));
    const k = tall / h;
    g.save();
    g.shadowColor = 'rgba(40,20,20,.35)';
    g.shadowBlur = 4 * view.k;
    g.shadowOffsetY = 3 * view.k;
    g.drawImage(c, x - (w * k) / 2, y - tall - up, w * k, tall);
    g.restore();
  };

  /* ---------------- one picture ---------------- */
  function draw() {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(back, 0, 0);
    g.setTransform(view.k, 0, 0, view.k, view.x, view.y);
    g.colour = true;
    for (const c of wall.here) {
      if (c.state === 'drawn') c.lines.forEach((l, i) => chalk(g, l, c.cols[i], 9, c.seed + 9 * i));
      else somebody(g, c, time);
    }
    for (const p of wall.pens.values()) chalk(g, p.pts, p.col, 9, 5);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(front, 0, 0);
    g.setTransform(view.k, 0, 0, view.k, view.x, view.y);
    for (const l of LUMPS) {
      const on = l.col === col,
        R = rng(Math.round(l.x)),
        pts = [];
      l.up = (l.up || 0) + ((on ? 1 : 0) - (l.up || 0)) * 0.25;
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * TAU,
          j = 1.02 + R() * 0.24;
        pts.push([l.x + Math.cos(a) * 25 * j, l.y - l.up * 8 + Math.sin(a) * 14 * j]);
      }
      sheet(g, view.k, l.col, S(pts), 3 + l.up * 6, 5 + l.up * 5, 0.38);
    }
    const hop = glad > 0 ? Math.abs(Math.sin(glad * 7.3)) * 7 : 0,
      pose = glad > 0 ? 'up' : 'stand';
    // (she who is played on the left with her unicorn; her sister, when she is out too, on the right)
    o.girls.forEach(({ kid, wear }, i) =>
      figure(kid + pose, 200, 240, q => drawKid(q, kid, { view: 'back', pose, wear }), i ? 612 : 132, 305, kid === 'anna' ? 104 : 118, hop)
    );
    if (o.uni) {
      const b = o.uni.back,
        w = b.w || o.uni.w,
        h = b.h || o.uni.h;
      figure('uni', w, h, q => (b.draw || b)(q, 0), 204, 307, (o.uni.size || 0.95) * 80, hop * 0.7);
    }
  }

  /* ---------------- fingers ---------------- */
  const at = e => [(e.clientX * view.d - view.x) / view.k, (e.clientY * view.d - view.y) / view.k];
  const inWall = ([x, y]) => x > WALL.x0 - 26 && x < WALL.x1 + 26 && y > WALL.y0 - 30 && y < WALL.y1 + 8;
  const down = e => {
    e.preventDefault();
    const p = at(e);
    const l = LUMPS.find(q => Math.abs(p[0] - q.x) < 32 && Math.abs(p[1] - q.y) < 26);
    if (l) {
      col = l.col;
      sfx.thud(0.5);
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
    const k = Math.min(el.width / W, el.height / H);
    view = { k, d, x: (el.width - W * k) / 2, y: (el.height - H * k) / 2 };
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
