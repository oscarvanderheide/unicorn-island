// Soft ice she makes herself, at the ice cream house of the fair (fair-ice.js; docs/islands/regenboog-icecream.md): what an
// ice cream is, how it flows, how it is drawn, and the sheet over the game to make it on (as the flower table, flowertable.js).
// No words, no order, nothing to get right.
//   the board     as long as a finger is on it ice runs out of the spout, winding round by itself. The cone goes along with the
//                 finger: the ice leans, or grows a ledge; beside the cone it runs past and melts away
//   the flavours  down the left. Another one halfway gives stripes
//   the shaker    a tap: sprinkles rain down; dragged over the ice they stick where she shakes
//   cone and cup  a fresh one, and the old one tumbles off
//   the hand      ready: o.done(ice). Closing (the round x, a tap beside the sheet, Escape): it is there the next time
// The measure of an ice cream: the middle of the cone's mouth is (0, 0), up is minus.
//   ice = { cone, runs: [{ c, pts: [[x, y], ...] }], bits: [[x, y, colour, turn]] }
export const FLAVOURS = ['#f4a6c4', '#fbeecb', '#9ed9cf', '#8d6248', '#bba6ea', '#f2b65c'];
const SHADE = ['#dd84a9', '#e6d3a4', '#7cc0b4', '#6f4a35', '#a08ad6', '#dc9a3c'],
  BITS = ['#e2736f', '#f2c65c', '#8fc3e0', '#fcf8f1', '#8fbf6a'],
  TAU = Math.PI * 2,
  R = 17,
  MOUTH = 60;
export const TALL = 235;
export const fresh = (cone = 0) => ({ cone, runs: [], bits: [] });

/** the ice as it runs out of the spout: it winds from side to side by itself, narrower the higher it gets */
export function flow(ice) {
  const COL = 6,
    N = 60,
    // how high the ice is above each strip of the mouth; null: nothing to lie on
    high = Array.from({ length: N }, (_, i) => (Math.abs((i - N / 2) * COL) <= MOUTH ? 0 : null)),
    at = x => Math.round(x / COL + N / 2);
  let snap = high.slice(),
    u = 0,
    way = 1,
    run = null,
    last = null,
    side = 0;
  const top = x => {
    let h = null;
    for (let i = at(x - 14); i <= at(x + 14); i++) if (snap[i] != null) h = Math.max(h ?? 0, snap[i]);
    return h;
  };
  return {
    /** the highest point */
    top: () => Math.max(...high.filter(h => h != null)),
    last: () => last,
    /** one step of ice in flavour c, the spout above x: 'on' the ice, 'past' it (it drops), or 'full' */
    step(c, x, dt) {
      const h0 = top(x),
        amp = Math.max(5, 50 * (1 - (h0 ?? 0) / (TALL + 12)));
      if (h0 != null && h0 > TALL) return 'full';
      u += (dt * 300) / (2 * amp + 26);
      const px = x + way * (Math.min(1, u) * 2 - 1) * amp,
        h = top(px);
      if (h == null || Math.abs(px) > 125) {
        if (u >= 1) turn();
        run = null;
        return 'past';
      }
      const y = -(h + 7 + 9 * Math.min(1, u));
      if (!run || run.c !== c) {
        const from = run && last;
        run = { c, pts: from ? [last] : [] };
        ice.runs.push(run);
      }
      run.pts.push((last = [px, y]));
      for (let i = at(px - 12); i <= at(px + 12); i++) if (i >= 0 && i < N) high[i] = Math.max(high[i] ?? 0, h + 21);
      side = way;
      if (u >= 1) turn();
      return 'on';
    },
    side: () => side
  };
  function turn() {
    u = 0;
    way = -way;
    snap = high.slice();
    // (round the back, unseen, and on in front one lap higher)
    run = null;
  }
}

const path = (g, pts, dx = 0, dy = 0) => {
  g.beginPath();
  g.moveTo(pts[0][0] + dx, pts[0][1] + dy);
  for (const [x, y] of pts.slice(1)) g.lineTo(x + dx, y + dy);
  if (pts.length === 1) g.lineTo(pts[0][0] + dx + 0.1, pts[0][1] + dy);
};
export const coneBuild = kind => g => {
  if (kind) {
    // (a paper cup)
    g.moveTo(-66, -6);
    g.lineTo(66, -6);
    g.lineTo(48, 92);
    g.lineTo(-48, 92);
  } else {
    g.moveTo(-64, -4);
    g.lineTo(64, -4);
    g.lineTo(9, 122);
    g.quadraticCurveTo(0, 132, -9, 122);
  }
  g.closePath();
};
export function drawCone(g, kind) {
  g.save();
  g.beginPath();
  coneBuild(kind)(g);
  g.fillStyle = kind ? '#fcf8f1' : '#e2b46a';
  g.fill();
  g.clip();
  if (kind)
    for (let i = -3; i <= 3; i += 2) {
      g.fillStyle = '#e2736f';
      g.beginPath();
      g.moveTo(i * 19 - 9.5, -8);
      g.lineTo(i * 19 + 9.5, -8);
      g.lineTo(i * 14 + 7, 94);
      g.lineTo(i * 14 - 7, 94);
      g.fill();
    }
  else {
    g.strokeStyle = '#c79346';
    g.lineWidth = 4;
    for (let i = -7; i < 8; i++)
      for (const s of [-1, 1]) {
        g.beginPath();
        g.moveTo(i * 26, -10);
        g.lineTo(i * 26 + s * 72, 134);
        g.stroke();
      }
  }
  g.restore();
}
/** the whole ice cream; `tip`: let go, with its little curl on top; `rim`: on a white card */
export function drawIce(g, ice, { tip = true, rim = 0, cone = true } = {}) {
  g.save();
  g.lineCap = g.lineJoin = 'round';
  const end = ice.runs.length && ice.runs[ice.runs.length - 1],
    [ex, ey] = end ? end.pts[end.pts.length - 1] : [0, 0],
    curl = () => {
      g.beginPath();
      g.moveTo(ex - 15, ey - 3);
      g.bezierCurveTo(ex - 11, ey - 20, ex - 5, ey - 24, ex + 3, ey - 40);
      g.quadraticCurveTo(ex + 13, ey - 34, ex + 11, ey - 23);
      g.quadraticCurveTo(ex + 17, ey - 14, ex + 15, ey - 2);
      g.closePath();
    };
  if (rim) {
    g.strokeStyle = g.fillStyle = '#f7f1e5';
    if (cone) {
      g.lineWidth = rim * 2;
      g.beginPath();
      coneBuild(ice.cone)(g);
      g.stroke();
    }
    g.lineWidth = R * 2 + rim * 2;
    for (const r of ice.runs) (path(g, r.pts), g.stroke());
    if (end && tip) ((g.lineWidth = rim * 2), curl(), g.stroke());
  }
  if (cone) drawCone(g, ice.cone);
  for (const r of ice.runs) {
    g.lineWidth = R * 2;
    g.strokeStyle = SHADE[r.c];
    path(g, r.pts, 0, 3);
    g.stroke();
    g.lineWidth = R * 2 - 5;
    g.strokeStyle = FLAVOURS[r.c];
    path(g, r.pts, 0, -1);
    g.stroke();
  }
  if (end && tip) {
    curl();
    g.fillStyle = FLAVOURS[end.c];
    g.fill();
  }
  for (const [x, y, c, a] of ice.bits) bit(g, x, y, c, a);
  g.restore();
}
function bit(g, x, y, c, a) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.strokeStyle = BITS[c];
  g.lineCap = 'round';
  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(-5, 0);
  g.lineTo(5, 0);
  g.stroke();
  g.restore();
}
/** a lick off the top of it: a third of what there was at first (`whole`: how high). False when nothing is left */
export function lick(ice, whole) {
  const top = heightOf(ice) - whole / 3 - 1;
  for (const r of ice.runs) r.pts = r.pts.filter(p => -p[1] <= top);
  ice.runs = ice.runs.filter(r => r.pts.length);
  ice.bits = ice.bits.filter(b => -b[1] <= top + 8);
  return ice.runs.length > 0;
}
export const heightOf = ice => ice.runs.reduce((h, r) => r.pts.reduce((m, p) => Math.max(m, -p[1]), h), 0);
/** its flavours, from the top down, each once */
export const coloursOf = ice => [...new Set(ice.runs.map(r => FLAVOURS[r.c]).reverse())];

/** one made ahead, for the machine in the window and the buttons: a list of [flavour, seconds, where the spout goes from, to] */
export function made(cone, plan, bits = 0) {
  const ice = fresh(cone),
    f = flow(ice);
  for (const [c, secs, a = 0, b = a] of plan)
    for (let t = 0; t < secs; t += 1 / 60) f.step(c, a + ((b - a) * t) / secs, 1 / 60);
  const pts = ice.runs.flatMap(r => r.pts);
  for (let i = 0; i < bits; i++) {
    const [x, y] = pts[Math.floor(((i * 0.618) % 1) * pts.length)];
    ice.bits.push([x + ((i * 7) % 17) - 8, y + ((i * 5) % 13) - 6, i % 5, i * 1.9]);
  }
  return ice;
}

const CSS = `
#icetable{position:fixed;inset:0;z-index:10;background:rgba(40,52,60,.55);display:grid;place-items:center;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.ic-sheet{--h:min(clamp(236px,calc(100vh - 44px),470px),calc((100vw - 90px) / 1.75));position:relative;padding:12px;border-radius:22px;background:#f7f1e5;box-shadow:0 6px 0 #d8ccb4,0 14px 30px rgba(0,0,0,.35);display:flex;gap:12px;align-items:center}
.ic-col{display:grid;gap:8px;height:var(--h);align-content:center}
.ic-fl{grid-template-columns:auto auto}
.ic-sheet button{border:0;padding:0;cursor:pointer;touch-action:none;display:grid;place-items:center}
.ic-f{--s:calc((var(--h) - 16px) / 3);width:calc(var(--s) * .82);height:var(--s);border-radius:16px;background:#e9d9b8;box-shadow:inset 0 2px 0 #d8c49c}
.ic-f canvas{width:92%;pointer-events:none;transition:transform .12s}
.ic-f.on{background:#fffaf0;box-shadow:0 0 0 4px #6b5a4a}
.ic-f.on canvas{transform:scale(1.1)}
.ic-b{--s:calc((var(--h) - 16px) / 3);width:calc(var(--s) * .95);height:var(--s);border-radius:16px;background:#e9d9b8;box-shadow:inset 0 2px 0 #d8c49c}
.ic-b canvas{height:calc(var(--s) * .84);width:auto;pointer-events:none}
.ic-done{background:#a9cf7a;box-shadow:0 3px 0 #7fa552}
.ic-done.off{filter:grayscale(.8);opacity:.45}
.ic-board{height:var(--h);aspect-ratio:1;border-radius:16px;touch-action:none;cursor:pointer;display:block;box-shadow:inset 0 0 0 3px #7cc0b4}
.ic-x{position:absolute;top:-12px;right:-30px;width:46px;height:46px;border-radius:50%;background:#f3ead8;box-shadow:0 3px 0 #b9a888}
.ic-ghost{position:fixed;height:96px;margin:-70px 0 0 -34px;pointer-events:none;z-index:12;transform:rotate(155deg)}
`;
const X =
  '<svg width="22" height="22" viewBox="0 0 22 22"><path d="M5 5l12 12M17 5 5 17" stroke="#6b5a4a" stroke-width="3.4" stroke-linecap="round"/></svg>';
function shaker(g) {
  g.fillStyle = '#8fc3e0';
  g.beginPath();
  g.roundRect(12, 34, 44, 58, 9);
  g.fill();
  g.fillStyle = '#fcf8f1';
  g.fillRect(12, 48, 44, 26);
  [
    [22, 56, 0, 0.6],
    [35, 66, 1, 2],
    [46, 56, 4, 1.2]
  ].forEach(b => bit(g, ...b));
  g.fillStyle = '#e2736f';
  g.beginPath();
  g.moveTo(10, 36);
  g.quadraticCurveTo(34, -8, 58, 36);
  g.fill();
  g.fillStyle = '#f7f1e5';
  for (const [x, y] of [
    [26, 27],
    [34, 21],
    [42, 27]
  ]) {
    g.beginPath();
    g.arc(x, y, 3, 0, TAU);
    g.fill();
  }
}
const pic = (w, h, draw, k = 3) => {
  const c = document.createElement('canvas'),
    g = c.getContext('2d');
  c.width = w * k;
  c.height = h * k;
  g.scale(k, k);
  draw(g);
  return c;
};

/** what stood under the spout when she left it, while the game is loaded */
let left = null,
  styled = false;

/** o: { sfx, done(ice), closed() }. Gives back { close, pick, state(), ready() }, or null when it is open */
export function openIceTable(o) {
  if (document.getElementById('icetable')) return null;
  if (!styled) {
    styled = true;
    const css = document.createElement('style');
    css.textContent = CSS;
    document.head.append(css);
  }
  const el = (tag, cls, html = '') => {
      const e = document.createElement(tag);
      e.className = cls;
      e.innerHTML = html;
      return e;
    },
    { sfx } = o,
    N = 640,
    SPOUT = 112,
    // (how much bigger the ice is drawn here)
    K = 1.2,
    veil = el('div', 'padbook'),
    sheet = el('div', 'ic-sheet'),
    tray = el('div', 'ic-col ic-fl'),
    right = el('div', 'ic-col'),
    board = el('canvas', 'ic-board'),
    x = el('button', 'ic-x shop-x', X);
  veil.id = 'icetable';
  veil.dataset.cols = 2;
  board.width = board.height = N;
  sheet.append(tray, board, right, x);
  veil.append(sheet);
  let ice = left ? left.ice : fresh(0),
    f = left ? left.f : flow(ice),
    c = left ? left.c : 0,
    down = null,
    said = 0,
    shut = false,
    cx = 0,
    // (where the mouth of the cone is: it sinks as the ice grows, so that the spout stays just above it)
    cy = 190 + f.top() * K,
    full = false,
    jolt = 0,
    hop = 0;
  const drops = [],
    rain = [],
    gone = [];

  const tubs = FLAVOURS.map((_, i) => {
    const b = el('button', 'ic-f padcard');
    b.append(
      pic(90, 92, g => {
        g.translate(45, 86);
        g.scale(0.56, 0.56);
        drawIce(g, made(0, [[i, 1.5]]), { cone: false });
      })
    );
    b.onclick = () => pick(i);
    tray.append(b);
    return b;
  });
  function pick(i) {
    c = i;
    tubs.forEach((b, j) => b.classList.toggle('on', j === i));
    sfx.pop();
  }

  /* sprinkles: a tap and they rain down; dragged over the ice they fall where she shakes */
  const shake = el('button', 'ic-b padcard'),
    cones = el('button', 'ic-b padcard'),
    done = el('button', 'ic-b ic-done padcard');
  shake.append(pic(68, 98, shaker));
  cones.append(
    pic(96, 98, g => {
      g.translate(34, 8);
      g.scale(0.46, 0.46);
      drawCone(g, 0);
      g.translate(62, 92);
      drawCone(g, 1);
    })
  );
  done.append(
    pic(100, 98, g => {
      g.save();
      g.translate(50, 44);
      g.scale(0.33, 0.33);
      drawIce(g, made(0, [[0, 1.5]]), { rim: 9 });
      g.restore();
      g.fillStyle = '#f3cdb0';
      for (const [px, py, w] of [
        [29, 58, 40],
        [31, 68, 37],
        [34, 78, 32]
      ]) {
        g.beginPath();
        g.roundRect(px, py, w, 12, 6);
        g.fill();
      }
    })
  );
  right.append(shake, cones, done);
  const sprinkle = (bx, by) =>
    rain.push({
      x: bx,
      y: by,
      vx: (Math.random() - 0.5) * 60,
      vy: 40,
      c: Math.floor(Math.random() * 5),
      a: Math.random() * 6,
      deep: Math.random()
    });
  let ghost = null;
  shake.addEventListener('pointerdown', e => {
    e.preventDefault();
    shake.setPointerCapture(e.pointerId);
    ghost = { x: e.clientX, y: e.clientY, went: 0, el: null };
  });
  shake.addEventListener('pointermove', e => {
    if (!ghost) return;
    const d = Math.hypot(e.clientX - ghost.x, e.clientY - ghost.y);
    if (!ghost.el && d < 9) return;
    if (!ghost.el) {
      ghost.el = pic(68, 98, shaker);
      ghost.el.className = 'ic-ghost';
      veil.append(ghost.el);
    }
    ghost.el.style.left = e.clientX + 'px';
    ghost.el.style.top = e.clientY + 'px';
    ghost.went += d;
    ghost.x = e.clientX;
    ghost.y = e.clientY;
    const r = board.getBoundingClientRect();
    while (ghost.went > 13) {
      ghost.went -= 13;
      sprinkle(((e.clientX - r.left) / r.width) * N + (Math.random() - 0.5) * 40, ((e.clientY - r.top) / r.height) * N);
      if (Math.random() < 0.4) sfx.tick();
    }
  });
  const shower = () => {
    for (let i = 0; i < 12; i++)
      setTimeout(() => {
        if (shut) return;
        sprinkle(320 + cx + (Math.random() - 0.5) * 130, 60);
        sfx.tick();
      }, i * 45);
  };
  // (the controller's button clicks without a finger)
  shake.addEventListener('click', e => e.detail === 0 && shower());
  const letGo = e => {
    if (!ghost) return;
    if (ghost.el) ghost.el.remove();
    else if (e.type === 'pointerup') shower();
    ghost = null;
  };
  shake.addEventListener('pointerup', letGo);
  shake.addEventListener('pointercancel', letGo);
  cones.onclick = () => {
    if (ice.runs.length) gone.push({ ice, x: 320 + cx, y: cy, vy: -120, a: 0 });
    ice = fresh(ice.cone ? 0 : 1);
    f = flow(ice);
    cx = 0;
    cy = 190;
    hop = 1;
    full = false;
    sfx.swish();
    done.classList.add('off');
  };
  done.onclick = () => {
    if (!ice.runs.length) return sfx.squeak();
    sfx.chime();
    const made = ice;
    close(true);
    o.done(made);
  };

  /* the board: as long as a finger is on it ice runs, and the cone goes along with the finger */
  const at = e => {
    const r = board.getBoundingClientRect();
    return ((e.clientX - r.left) / r.width) * N;
  };
  board.addEventListener('pointerdown', e => {
    e.preventDefault();
    board.setPointerCapture(e.pointerId);
    down = { from: at(e), cx, t: 0 };
    full = false;
  });
  board.addEventListener('pointermove', e => down && (cx = Math.max(-150, Math.min(150, down.cx + at(e) - down.from))));
  const up = () => {
    down = null;
    full = false;
  };
  board.addEventListener('pointerup', up);
  board.addEventListener('pointercancel', up);

  const g = board.getContext('2d');
  function draw() {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = '#cfe9e2';
    g.fillRect(0, 0, N, N);
    g.fillStyle = '#b98a5e';
    g.fillRect(0, 612, N, 28);
    g.fillStyle = 'rgba(110,70,40,.28)';
    g.fillRect(0, 612, N, 5);
    for (const p of gone) {
      g.save();
      g.translate(p.x, p.y);
      g.rotate(p.a);
      g.scale(K, K);
      drawIce(g, p.ice, { rim: 6 });
      g.restore();
    }
    const [lx, ly] = f.last() || [0, 0],
      runs = down && !full && down.t > 0;
    g.save();
    g.translate(320 + cx, cy + Math.sin(hop * Math.PI) * -26);
    g.scale(K, K);
    drawIce(g, ice, { tip: !runs, rim: 6 });
    g.restore();
    // the ice between the spout and where it lands, and what runs past
    if (runs) {
      const end = down.on ? [320 + cx + lx * K, cy + ly * K] : [320, 612];
      g.lineCap = 'round';
      g.strokeStyle = SHADE[c];
      g.lineWidth = 38;
      g.beginPath();
      g.moveTo(320, SPOUT - 14);
      g.quadraticCurveTo(320, (SPOUT + end[1]) / 2, ...end);
      g.stroke();
      g.strokeStyle = FLAVOURS[c];
      g.lineWidth = 31;
      g.stroke();
    }
    for (const p of drops) {
      g.fillStyle = FLAVOURS[p.c];
      g.beginPath();
      g.ellipse(p.x, 614, 26 * p.s, 11 * p.s, 0, 0, TAU);
      g.fill();
    }
    for (const p of rain) bit(g, p.x, p.y, p.c, p.a);
    // the machine: a head of folded card with the flavour's colour in its band
    g.save();
    g.translate(320 + Math.sin(jolt * 40) * 5 * jolt, 0);
    g.fillStyle = 'rgba(70,45,50,.18)';
    g.fillRect(-116, 0, 240, 84);
    g.fillStyle = '#e2736f';
    g.fillRect(-120, 0, 240, 76);
    g.fillStyle = FLAVOURS[c];
    g.fillRect(-120, 44, 240, 18);
    g.fillStyle = '#fcf8f1';
    g.beginPath();
    g.moveTo(-40, 76);
    g.lineTo(40, 76);
    g.lineTo(22, SPOUT);
    g.lineTo(-22, SPOUT);
    g.fill();
    g.restore();
  }
  let was = performance.now(),
    owe = 0;
  const step = dt => {
    hop = Math.max(0, hop - dt * 3);
    jolt = Math.max(0, jolt - dt * 2);
    if (down) {
      down.t += dt;
      owe += dt;
      while (owe > 1 / 60) {
        owe -= 1 / 60;
        if (full) continue;
        const r = f.step(c, -cx / K, 1 / 60);
        down.on = r === 'on';
        if (r === 'full') {
          full = true;
          jolt = 1;
          sfx.puff();
        } else if (r === 'past') {
          const p = drops[drops.length - 1];
          if (p && p.c === c && p.s < 2.2 && p.t < 0.2) ((p.s += 0.02), (p.t = 0));
          else drops.push({ x: 320, c, s: 0.6, t: 0 });
        } else done.classList.remove('off');
      }
      said -= dt;
      if (said < 0 && !full) {
        said = 0.13;
        sfx.note(320 + f.top() * 2.4);
      }
    }
    const want = 190 + f.top() * K;
    cy += (want - cy) * Math.min(1, dt * 7);
    for (const p of drops) if ((p.t += dt) > 0.8) p.s -= dt * 1.6;
    for (let i = drops.length - 1; i >= 0; i--) if (drops[i].s <= 0) drops.splice(i, 1);
    for (let i = rain.length - 1; i >= 0; i--) {
      const p = rain[i];
      p.vy += 900 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.a += dt * 6;
      // (it sticks to the first ice under it, some a little further down)
      const X0 = (p.x - 320 - cx) / K,
        Y0 = (p.y - cy) / K,
        hit = ice.runs.some(r => r.pts.some(q => Math.hypot(q[0] - X0, q[1] - Y0) < 13));
      if (hit && (p.stuck = (p.stuck || 0) + p.vy * dt) > p.deep * 130) {
        ice.bits.push([X0, Y0, p.c, p.a]);
        if (ice.bits.length > 140) ice.bits.shift();
        rain.splice(i, 1);
      } else if (p.y > 660) rain.splice(i, 1);
    }
    for (let i = gone.length - 1; i >= 0; i--) {
      const p = gone[i];
      p.vy += 1500 * dt;
      p.y += p.vy * dt;
      p.x += 260 * dt;
      p.a += dt * 2;
      if (p.y > 1100) gone.splice(i, 1);
    }
  };
  const loop = now => {
    if (shut) return;
    step(Math.min(0.05, (now - was) / 1000));
    was = now;
    draw();
    requestAnimationFrame(loop);
  };
  const esc = e => e.key === 'Escape' && close();
  function close(done) {
    if (shut) return;
    shut = true;
    left = done === true ? null : { ice, f, c };
    veil.remove();
    removeEventListener('keydown', esc);
    // (given back now: Safari keeps a canvas nobody uses for many seconds)
    for (const q of veil.querySelectorAll('canvas')) q.width = q.height = 0;
    if (done !== true) sfx.page();
    if (o.closed) o.closed();
  }
  addEventListener('keydown', esc);
  veil.addEventListener('pointerdown', e => e.target === veil && close());
  x.onclick = () => close();
  document.body.append(veil);
  tubs[c].classList.add('on');
  done.classList.toggle('off', !ice.runs.length);
  requestAnimationFrame(loop);
  return {
    close,
    pick,
    ready: () => done.onclick(),
    state: () => ({ top: f.top(), runs: ice.runs.length, bits: ice.bits.length })
  };
}
