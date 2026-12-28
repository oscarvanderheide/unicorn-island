// The flower table in the village's greenhouse (docs/islands/dorp-market-garden-plan.md, 2026-12-22): she makes a flower
// of her own from cut paper. A sheet over the game, as the colouring page is (atelier.js). No words, nothing to get right.
//   the petals       down the left, one of each kind she has: eight, and four more from the flower lady. A tap, or dragged onto
//                    the flower: a whole ring of them comes out round the heart, one after the other. The next ring lies on top of it, smaller; a fourth takes
//                    the place of the top one
//   the papers       down the right: the petals on the left are cut from the one she chose. With a paper chosen, a tap on a
//                    ring makes that ring this paper
//   a ring           under a finger it turns, and spins on when it is let go; pulled outward its petals grow longer,
//                    pushed inward shorter
//   the heart        a tap: another one (gold, seeds, a star, a face)
//   the puff of wind the top ring blows off
//   the hand         the flower is ready: it goes into her hand (o.done(word), ownflower.js). Once there are three rings it swells and
//                    glows softly, over and over, for then the flower is full; with fewer it lies still, and works too
//   closing          the round ✕, a tap beside the sheet, Escape. What she was making lies there the next time
import { PETALS, TRAY, PAPERS, MOST, petal, reach, drawRing, drawHeart, word } from './ownflower.js';

const CSS = `
#flowertable{position:fixed;inset:0;z-index:10;background:rgba(40,52,60,.55);display:grid;place-items:center;touch-action:none;user-select:none;-webkit-user-select:none}
.ft-sheet{--h:min(clamp(236px,calc(100vh - 44px),470px),calc((100vw - 64px) / var(--wide)));position:relative;padding:12px;border-radius:22px;background:#f7f1e5;box-shadow:0 6px 0 #d8ccb4,0 14px 30px rgba(0,0,0,.35);box-sizing:border-box;display:flex;gap:12px;align-items:center;max-width:calc(100vw - 20px)}
.ft-x{position:absolute;top:-12px;right:-30px;width:46px;height:46px;border-radius:50%;border:0;background:#f3ead8;box-shadow:0 3px 0 #b9a888,0 6px 12px rgba(0,0,0,.25);display:grid;place-items:center;cursor:pointer;z-index:2}
.ft-x svg{width:22px;height:22px}
.ft-col{display:grid;grid-template-columns:repeat(2,auto);gap:6px;align-content:center;height:var(--h)}
.ft-tray{grid-template-columns:repeat(var(--cols),auto)}
.ft-col button{border:0;padding:0;cursor:pointer;touch-action:none;position:relative}
.ft-petal{--s:calc((var(--h) - 18px) / 4);width:var(--s);height:var(--s);border-radius:14px;background:#e9d9b8;box-shadow:inset 0 2px 0 #d8c49c}
.ft-petal canvas{width:100%;height:100%;display:block;pointer-events:none}
.ft-petal:active canvas{transform:scale(1.12)}
.ft-petal.fresh{animation:ftnew .9s cubic-bezier(.3,1.6,.5,1) both}
@keyframes ftnew{0%{transform:translateY(-60px) rotate(-40deg) scale(.2)}100%{transform:none}}
.ft-paper{--s:calc((var(--h) - 18px) / 5.4);width:calc(var(--s) * 1.1);height:var(--s);border-radius:5px;background:linear-gradient(135deg,rgba(255,255,255,.35) 0 50%,transparent 50%) var(--c);background-size:26% 30%;background-repeat:no-repeat;box-shadow:0 3px 0 rgba(90,70,50,.22),0 0 0 2px #fbf5ea;transition:transform .12s}
.ft-paper.on{transform:translateY(-3px) rotate(-4deg) scale(1.14);box-shadow:0 0 0 4px #6b5a4a,0 7px 9px rgba(0,0,0,.22);z-index:1}
.ft-do{height:calc((var(--h) - 18px) / 5.4 * 1.15);border-radius:16px;display:grid;place-items:center}
.ft-do svg{height:78%;pointer-events:none}
.ft-wind{background:#dcebf0;box-shadow:0 3px 0 #b4ccd4}
.ft-done{background:#a9cf7a;box-shadow:0 3px 0 #7fa552}
.ft-done.off,.ft-wind.off{filter:grayscale(.8);opacity:.45}
.ft-done.ready{animation:ftready 1.6s ease-in-out infinite;z-index:1}
@keyframes ftready{0%,100%{transform:scale(1);filter:drop-shadow(0 0 2px rgba(255,210,87,.35))}50%{transform:scale(1.14);filter:brightness(1.1) drop-shadow(0 0 5px #fff6dc) drop-shadow(0 0 12px #ffd257)}}
.ft-do:active{transform:translateY(2px)}
.ft-no{animation:ftno .35s}
@keyframes ftno{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
#flowertable .padsel{outline:4px solid #f4a6c4;outline-offset:2px}
.ft-board{height:var(--h);aspect-ratio:1;border-radius:16px;touch-action:none;cursor:grab;display:block;box-shadow:inset 0 0 0 3px #a67a50;min-width:0}
.ft-ghost{position:fixed;width:110px;height:110px;margin:-55px 0 0 -55px;pointer-events:none;z-index:12;filter:drop-shadow(2px 6px 4px rgba(60,40,30,.35))}
@media (max-aspect-ratio:1/1){
.ft-sheet{--h:min(calc(100vw - 60px),calc((100vh - 90px) / var(--high)));flex-direction:column}
.ft-board{order:-1}
.ft-col{height:auto;grid-template-columns:repeat(5,auto)}
.ft-tray{grid-template-columns:repeat(4,auto)}
.ft-paper{--s:calc((var(--h) - 24px) / 5.5)}
.ft-do{height:auto}
.ft-x{right:-8px;top:-18px}
}
`;
const X_SVG =
  '<svg viewBox="0 0 22 22"><path d="M5 5l12 12M17 5 5 17" stroke="#6b5a4a" stroke-width="3.4" stroke-linecap="round"/></svg>';
const WIND_SVG =
  '<svg viewBox="0 0 48 40"><path d="M3 14h22c8 0 8-10 1-10-4 0-5 3-4 5M3 22h34c9 0 9-11 1-11M3 30h20c8 0 7 8 1 7" fill="none" stroke="#6f9db0" stroke-width="3.6" stroke-linecap="round"/><path d="M36 28q9-3 9 5-8 4-9-5z" fill="#f4a6c4"/></svg>';
const HAND_SVG =
  '<svg viewBox="0 0 48 44"><g fill="#fcf8f1"><circle cx="24" cy="6" r="5"/><circle cx="31" cy="11" r="5"/><circle cx="28" cy="19" r="5"/><circle cx="20" cy="19" r="5"/><circle cx="17" cy="11" r="5"/></g><circle cx="24" cy="13" r="4.4" fill="#f2b63e"/><path d="M24 20v13" stroke="#55793a" stroke-width="3.4" stroke-linecap="round"/><path d="M8 32q16 8 32 0v3q-3 8-16 8T8 35z" fill="#f3cdb0"/></svg>';
let styled = false;

/** what lay on the table when she left it, while the game is loaded */
let left = null;
const NOTE = [523.3, 587.3, 659.3, 784, 880, 987.8, 1046.5, 1174.7, 1318.5];
const TAU = Math.PI * 2;

/** o: { sfx, petals: how many kinds she has, fresh: which of them she sees for the first time ([indices]), done(word),
 *  closed() }. Gives back { close, state(), add(s), color(c), ready() }, or null when a sheet is open */
export function openFlowerTable(o) {
  if (document.getElementById('flowertable')) return null;
  if (!styled) {
    styled = true;
    const st = document.createElement('style');
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  const sfx = o.sfx,
    el = (tag, cls, html = '') => {
      const e = document.createElement(tag);
      e.className = cls;
      e.innerHTML = html;
      return e;
    },
    veil = el('div', 'padbook'),
    sheet = el('div', 'ft-sheet'),
    x = el('button', 'ft-x shop-x', X_SVG),
    tray = el('div', 'ft-col ft-tray'),
    board = document.createElement('canvas'),
    right = el('div', 'ft-col'),
    N = 640;
  veil.id = 'flowertable';
  veil.dataset.cols = 2;
  board.className = 'ft-board';
  board.width = board.height = N;
  sheet.append(tray, board, right, x);
  veil.append(sheet);

  let rings = left ? left.rings : [],
    heart = left ? left.heart : 0,
    paper = left ? left.paper : 0,
    shut = false,
    beat = 0; // (the heart's little hop)
  const falling = [];

  /* the petals and the papers. Never more than four petals under each other, so that a small finger finds them: with more
     than eight there is a third column (upright a third row), and the board makes room */
  const three = o.petals > 8;
  sheet.style.setProperty('--cols', three ? 3 : 2);
  sheet.style.setProperty('--wide', three ? 2.16 : 1.91);
  sheet.style.setProperty('--high', three ? 2.12 : 1.87);
  const petalEls = TRAY.slice(0, o.petals).map((s, i) => {
    const b = el('button', 'ft-petal padcard'),
      c = document.createElement('canvas');
    c.width = c.height = 128;
    b.append(c);
    if (o.fresh && o.fresh.includes(i)) b.classList.add('fresh');
    tray.append(b);
    let ghost = null;
    b.addEventListener('pointerdown', e => {
      e.preventDefault();
      b.setPointerCapture(e.pointerId);
      ghost = { x: e.clientX, y: e.clientY, el: null };
    });
    b.addEventListener('pointermove', e => {
      if (!ghost) return;
      if (!ghost.el && Math.hypot(e.clientX - ghost.x, e.clientY - ghost.y) > 9) {
        ghost.el = document.createElement('canvas');
        ghost.el.width = ghost.el.height = 220;
        ghost.el.className = 'ft-ghost';
        one(ghost.el, s);
        veil.append(ghost.el);
        sfx.swish(1);
      }
      if (ghost.el) {
        ghost.el.style.left = e.clientX + 'px';
        ghost.el.style.top = e.clientY + 'px';
      }
    });
    const up = e => {
      if (!ghost) return;
      const g = ghost,
        r = board.getBoundingClientRect(),
        over = e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom;
      ghost = null;
      if (g.el) g.el.remove();
      if (e.type === 'pointerup' && (!g.el || over)) add(s);
    };
    b.addEventListener('pointerup', up);
    b.addEventListener('pointercancel', up);
    // (the controller's ✕ clicks without a finger)
    b.addEventListener('click', e => e.detail === 0 && add(s));
    return { b, c, s };
  });
  /** one petal by itself on canvas c */
  function one(c, s) {
    const g = c.getContext('2d'),
      k = c.width / 128;
    g.setTransform(k, 0, 0, k, 0, 0);
    g.clearRect(0, 0, 128, 128);
    g.colour = true;
    g.lineJoin = 'round';
    g.strokeStyle = '#fbf5ea';
    g.lineWidth = 9;
    g.beginPath();
    petal(s, 64, 114, 0, 96)(g);
    g.shadowColor = 'rgba(70,45,50,.3)';
    g.shadowBlur = 5 * k;
    g.shadowOffsetY = 3 * k;
    g.stroke();
    g.shadowColor = 'transparent';
    g.fillStyle = PAPERS[paper];
    g.fill();
  }
  const cut = () => petalEls.forEach(q => one(q.c, q.s));
  const paperEls = PAPERS.map((c, i) => {
    const b = el('button', 'ft-paper padcard');
    b.style.setProperty('--c', c);
    b.onclick = () => color(i);
    right.append(b);
    return b;
  });
  function color(i) {
    paper = i;
    paperEls.forEach((b, j) => b.classList.toggle('on', j === i));
    cut();
    sfx.page();
  }
  const wind = el('button', 'ft-do ft-wind padcard', WIND_SVG),
    ready = el('button', 'ft-do ft-done padcard', HAND_SVG);
  right.append(wind, ready);
  const no = b => {
    b.classList.remove('ft-no');
    void b.offsetWidth;
    b.classList.add('ft-no');
    sfx.squeak();
  };
  const buttons = () => {
    wind.classList.toggle('off', !rings.length);
    ready.classList.toggle('off', !rings.length);
    ready.classList.toggle('ready', rings.length >= MOST);
  };

  /* what is done to the flower */
  function blow(i) {
    const [r] = rings.splice(i, 1),
      n = PETALS[r.s].n;
    for (let j = 0; j < n; j++) {
      const a = r.a + (j / n) * TAU;
      falling.push({
        s: r.s,
        c: r.c,
        x: 320 + Math.sin(a) * 50,
        y: 320 - Math.cos(a) * 50,
        vx: 260 + Math.random() * 260 + Math.sin(a) * 90,
        vy: -150 - Math.random() * 160 - Math.cos(a) * 60,
        a,
        va: (Math.random() - 0.5) * 9,
        L: reach(i, r.l) * 2.7 * 0.9
      });
    }
    buttons();
  }
  function add(s) {
    if (shut) return;
    if (rings.length >= MOST) blow(MOST - 1);
    rings.push({ s, c: paper, a: rings.length % 2 ? Math.PI / PETALS[s].n : 0, l: 1, v: 0, age: 0, said: 0 });
    sfx.swish(1);
    buttons();
  }
  wind.onclick = () => {
    if (!rings.length) return no(wind);
    sfx.puff();
    blow(rings.length - 1);
  };
  ready.onclick = () => {
    if (!rings.length) return no(ready);
    const w = word({ rings, heart });
    left = null;
    rings = [];
    sfx.chime();
    close(true);
    o.done(w);
  };

  /* a finger on the flower */
  const K = 2.7,
    where = e => {
      const r = board.getBoundingClientRect(),
        px = ((e.clientX - r.left) / r.width) * N - N / 2,
        py = ((e.clientY - r.top) / r.height) * N - N / 2;
      return { a: Math.atan2(px, -py), r: Math.hypot(px, py) / K };
    };
  let drag = null;
  board.addEventListener('pointerdown', e => {
    e.preventDefault();
    board.setPointerCapture(e.pointerId);
    const p = where(e);
    // (the topmost ring that reaches as far as the finger; between two, the one below. Just past the flower: the widest)
    let i = -1;
    if (p.r > 17) for (let j = rings.length - 1; j >= 0 && i < 0; j--) if (p.r < reach(j, rings[j].l) + 3) i = j;
    if (i < 0 && p.r > 17 && rings.length) {
      const far = rings.map((r, j) => reach(j, r.l));
      i = far.indexOf(Math.max(...far));
    }
    drag = { i, p, x: e.clientX, y: e.clientY, moved: false, t: performance.now(), click: 0 };
    if (i >= 0) rings[i].v = 0;
  });
  board.addEventListener('pointermove', e => {
    if (!drag || drag.i < 0 || !rings[drag.i]) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) return;
    const p = where(e),
      r = rings[drag.i],
      now = performance.now(),
      dt = Math.max(0.008, (now - drag.t) / 1000);
    let da = p.a - drag.p.a;
    if (da > Math.PI) da -= TAU;
    if (da < -Math.PI) da += TAU;
    if (drag.moved && p.r > 8) {
      r.a += da;
      r.v += (Math.max(-14, Math.min(14, da / dt)) - r.v) * 0.4;
      r.l = Math.max(0.68, Math.min(1.25, r.l + (p.r - drag.p.r) / 86));
      drag.click += Math.abs(da);
      if (drag.click > TAU / PETALS[r.s].n) {
        drag.click = 0;
        sfx.tick();
      }
    }
    drag.moved = true;
    drag.p = p;
    drag.t = now;
  });
  const letGo = e => {
    if (!drag) return;
    const d = drag;
    drag = null;
    if (d.moved) {
      if (rings[d.i] && performance.now() - d.t > 90) rings[d.i].v = 0;
      return;
    }
    if (e.type !== 'pointerup') return;
    if (d.p.r <= 17 || !rings.length) {
      heart = (heart + 1) % 4;
      beat = 1;
      sfx.pop();
    } else if (rings[d.i].c !== paper) {
      rings[d.i].c = paper;
      rings[d.i].wave = 0;
      sfx.note(NOTE[paper]);
    } else rings[d.i].v += 5; // (the paper it already is: a flick, and it spins)
  };
  board.addEventListener('pointerup', letGo);
  board.addEventListener('pointercancel', letGo);

  /* the board, drawn anew every frame while the sheet is open */
  const g = board.getContext('2d');
  g.colour = true;
  function draw() {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = '#b98a5e';
    g.fillRect(0, 0, N, N);
    g.fillStyle = 'rgba(110,70,40,.28)';
    for (const y of [158, 322, 484]) g.fillRect(0, y, N, 4);
    // (a mat of grey card to work on)
    g.fillStyle = '#e8dcc4';
    g.beginPath();
    g.arc(320, 320, 292, 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(160,130,95,.16)';
    g.beginPath();
    g.arc(320, 320, 292, 0, TAU);
    g.arc(320, 320, 284, 0, TAU, true);
    g.fill();
    rings.forEach((r, i) => {
      const n = PETALS[r.s].n;
      drawRing(g, 320, 320, K, i, r, j => {
        const u = Math.min(1, Math.max(0, (r.age - j * 0.045) / 0.3)),
          pop = 1 + 1.9 * (u - 1) ** 3 + 0.9 * (u - 1) ** 2,
          w = r.wave === undefined ? 0 : r.wave * (n + 3) - j;
        return Math.max(0, pop) * (w > 0 && w < 3 ? 1 + 0.12 * Math.sin((w / 3) * Math.PI) : 1);
      });
    });
    drawHeart(g, heart, 320, 320, K * (rings.length > 2 ? 0.85 : 1) * (1 + 0.35 * Math.sin(beat * Math.PI)));
    for (const p of falling) {
      g.fillStyle = PAPERS[p.c];
      g.beginPath();
      petal(p.s, p.x, p.y, p.a, p.L, -p.L / 2)(g);
      g.fill();
    }
  }
  let was = performance.now();
  const step = dt => {
    beat = Math.max(0, beat - dt * 3.5);
    rings.forEach((r, i) => {
      r.age += dt;
      if (r.wave !== undefined && (r.wave += dt * 2.6) > 1) delete r.wave;
      const n = PETALS[r.s].n,
        out = Math.min(n, Math.floor(r.age / 0.045));
      // (each petal that comes out has its note, going up)
      if (out > r.said) {
        if (r.said % 2 === 0) sfx.note(NOTE[Math.min(8, Math.floor((r.said / n) * 5) + i * 2)]);
        r.said = out;
      }
      if (!(drag && drag.i === i)) {
        r.a += r.v * dt;
        r.v *= Math.exp(-0.9 * dt);
        if (Math.abs(r.v) < 0.03) r.v = 0;
      }
    });
    for (let i = falling.length - 1; i >= 0; i--) {
      const p = falling[i];
      p.vy += 700 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.a += p.va * dt;
      if (p.y > N + 160) falling.splice(i, 1);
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
    for (const r of rings) r.v = 0;
    if (done !== true) left = { rings, heart, paper };
    veil.remove();
    removeEventListener('keydown', esc);
    if (done !== true) sfx.page();
    if (o.closed) o.closed();
  }
  addEventListener('keydown', esc);
  veil.addEventListener('pointerdown', e => e.target === veil && close());
  x.onclick = () => close();
  document.body.append(veil);
  paperEls[paper].classList.add('on');
  cut();
  buttons();
  requestAnimationFrame(loop);
  return {
    close,
    add,
    color,
    ready: () => ready.onclick(),
    state: () => ({
      rings: rings.map(r => ({ s: r.s, c: r.c, a: +r.a.toFixed(2), l: +r.l.toFixed(2), v: +r.v.toFixed(2) })),
      heart,
      paper,
      petals: petalEls.length
    })
  };
}
