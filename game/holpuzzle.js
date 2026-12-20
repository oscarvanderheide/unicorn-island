// The picture on the stone in the cave's first room (set-hol.js; Oscar, 2026-12-20: "maybe an actual puzzle they need to
// make on some pedestal (like a 2d screen appears then)"). A tap on the stone: she walks up to it and a paper sheet opens
// over the game, as the mirror's does. On its left, the stone's face with the picture on it faint, as if worn away: the egg
// in its nest under the moon, what lies at the end of the cave. On its right, the picture's four pieces, cut like a jigsaw,
// lying about. A finger drags a piece; let go near its own place and it clicks in (a soft click, a little hop). Anywhere
// else it stays where it was let go. Nothing to read, no wrong move. All four in: the picture glows, three rising notes,
// the sheet closes by itself and in the room the vines lift.
//   closing   the round green tick (what she placed stays placed), a tap beside the sheet, Escape, or ○ on the controller
//             (paper.js readPad: .padbook, .shop-x)
//   a hint    when nothing has happened for a while, a piece still loose wiggles
import { piece, ink, line, E, S as Sh, P } from './cut.js';

/** the picture, in a 300 × 200 space */
export const PW = 300,
  PH = 200;
const CW = PW / 2,
  CH = PH / 2,
  BUMP = 22,
  M = 28; // (a cell; how far a knob sticks out; the margin round a piece's canvas)
/** which way the knob on each inner edge points: the two upright edges (per row), the two lying ones (per column) */
const KNOB_V = [1, -1],
  KNOB_H = [-1, 1];
/** where each piece lies at first, in the tray right of the stone (its cell's top left corner, in the picture's measure) */
const TRAY = [
  [488, 108],
  [342, 4],
  [486, 0],
  [348, 112]
];
const TILT = [-7, 5, -4, 8];

export function drawPicture(g) {
  g.colour = true;
  // the night over the forest, a moon, three stars
  piece(g, '#8f86c4', q => q.rect(0, 0, PW, PH), 0);
  piece(g, '#a89ed6', E(150, 210, 230, 120), 0.4);
  piece(g, '#f6e3a0', q => {
    q.arc(242, 46, 22, 0, Math.PI * 2);
  });
  piece(g, '#a89ed6', E(252, 40, 19, 19), 0.2);
  const star = (x, y, r) =>
    piece(
      g,
      '#f2c65c',
      P(
        [...Array(10)].map((_, i) => {
          const a = -Math.PI / 2 + (i * Math.PI) / 5,
            k = i % 2 ? r * 0.45 : r;
          return [x + Math.cos(a) * k, y + Math.sin(a) * k];
        })
      ),
      0.5
    );
  star(48, 38, 11);
  star(110, 22, 7);
  star(186, 60, 8);
  // the green hill with its own lighter top, two pines on its side
  piece(g, '#86a86e', E(150, 238, 210, 98), 0.8);
  piece(g, '#9fbf8a', E(150, 236, 170, 84), 0.4);
  for (const [x, h] of [
    [34, 58],
    [272, 50]
  ]) {
    piece(
      g,
      '#5f8a5a',
      P([
        [x, 178 - h],
        [x + 18, 178],
        [x - 18, 178]
      ]),
      0.6
    );
  }
  // the nest: a bowl of twigs, the egg sitting in it
  piece(g, '#8d6a48', E(150, 150, 70, 24), 0.8);
  piece(g, '#fbf5ea', E(150, 118, 34, 44), 1);
  for (const [x, y, r, c] of [
    [138, 98, 7, '#f4a6c4'],
    [164, 110, 6, '#bba6ea'],
    [146, 130, 8, '#9ed9cf'],
    [168, 136, 5, '#f4a6c4'],
    [130, 120, 5, '#bba6ea']
  ])
    ink(g, c, E(x, y, r, r));
  piece(g, '#a97a4e', Sh([[78, 146], [150, 166], [222, 146], [214, 178], [150, 190], [86, 178]]), 1);
  for (let i = 0; i < 7; i++)
    line(g, i % 2 ? '#7a5a3e' : '#c79a66', 3, [
      [92 + i * 18, 152 + (i % 3) * 7],
      [118 + i * 16, 166 + ((i + 1) % 3) * 6]
    ]);
}

/** the outline of piece (c, r) in the picture's measure, its knobs in and out */
function outline(g, c, r, dx = 0, dy = 0) {
  const x0 = c * CW + dx,
    y0 = r * CH + dy,
    x1 = x0 + CW,
    y1 = y0 + CH;
  // an edge from a to b, with a knob that sticks out by (vx, vy) at its middle
  const edge = (ax, ay, bx, by, vx, vy) => {
    const at = t => [ax + (bx - ax) * t, ay + (by - ay) * t];
    if (!vx && !vy) return g.lineTo(bx, by);
    const [p0x, p0y] = at(0.36),
      [p1x, p1y] = at(0.64),
      [c0x, c0y] = at(0.24),
      [c1x, c1y] = at(0.76);
    g.lineTo(p0x, p0y);
    g.bezierCurveTo(c0x + vx * 1.5, c0y + vy * 1.5, c1x + vx * 1.5, c1y + vy * 1.5, p1x, p1y);
    g.lineTo(bx, by);
  };
  const up = r === 1 ? KNOB_H[c] * BUMP : 0, // top edge (shared with the piece above): its knob goes +y when the sign is +
    down = r === 0 ? KNOB_H[c] * BUMP : 0,
    left = c === 1 ? KNOB_V[r] * BUMP : 0,
    right = c === 0 ? KNOB_V[r] * BUMP : 0;
  g.moveTo(x0, y0);
  edge(x0, y0, x1, y0, 0, up);
  edge(x1, y0, x1, y1, right, 0);
  edge(x1, y1, x0, y1, 0, down);
  edge(x0, y1, x0, y0, left, 0);
  g.closePath();
}

/** one piece, cut out of the picture with a white paper edge: a canvas (CW + 2M) × (CH + 2M), scale `k` */
function cutPiece(pic, i, k) {
  const c = i % 2,
    r = (i / 2) | 0,
    cv = document.createElement('canvas');
  cv.width = Math.round((CW + 2 * M) * k);
  cv.height = Math.round((CH + 2 * M) * k);
  const g = cv.getContext('2d');
  g.scale(k, k);
  g.translate(M - c * CW, M - r * CH);
  g.save();
  g.beginPath();
  outline(g, c, r);
  g.clip();
  g.drawImage(pic, 0, 0, PW, PH);
  g.restore();
  g.beginPath();
  outline(g, c, r);
  g.lineWidth = 3;
  g.strokeStyle = '#f7f1e5';
  g.lineJoin = 'round';
  g.stroke();
  return cv;
}

/** the picture as a canvas at scale k */
export function pictureCanvas(k = 2) {
  const cv = document.createElement('canvas');
  cv.width = PW * k;
  cv.height = PH * k;
  const g = cv.getContext('2d');
  g.scale(k, k);
  drawPicture(g);
  return cv;
}

/** the stone's face as it stands in the world: worn stone, the picture faint, the pieces that are in in full (state.placed) */
export function paintStone(g, pic, placed, glow = 0) {
  g.save();
  g.fillStyle = '#cbbfae';
  g.fillRect(0, 0, PW, PH);
  g.globalAlpha = 0.22;
  g.drawImage(pic, 0, 0, PW, PH);
  g.globalAlpha = 1;
  placed.forEach((on, i) => {
    if (!on) return;
    g.save();
    g.beginPath();
    outline(g, i % 2, (i / 2) | 0);
    g.clip();
    g.drawImage(pic, 0, 0, PW, PH);
    g.restore();
  });
  if (glow) {
    g.fillStyle = `rgba(255,240,190,${0.25 * glow})`;
    g.fillRect(0, 0, PW, PH);
  }
  g.restore();
}

const CSS = `
#holpuzzle{position:fixed;inset:0;z-index:10;background:rgba(40,36,44,.55);display:grid;place-items:center;touch-action:none;user-select:none;-webkit-user-select:none}
.hp-sheet{position:relative;border-radius:22px;background:#f7f1e5;box-shadow:0 6px 0 #d8ccb4,0 14px 30px rgba(0,0,0,.35)}
.hp-stage{position:relative}
.hp-board{position:absolute;left:0;top:0;border-radius:10px;box-shadow:0 0 0 7px #b3a595,0 0 0 9px #9c8e7e,0 5px 0 9px #8a7c6c;overflow:hidden}
.hp-board canvas{display:block;width:100%;height:100%}
.hp-board.done{animation:hpglow 1.4s ease-out}
@keyframes hpglow{0%{box-shadow:0 0 0 7px #b3a595,0 0 0 9px #9c8e7e,0 5px 0 9px #8a7c6c}40%{box-shadow:0 0 0 7px #f2c65c,0 0 0 9px #f6e3a0,0 0 40px 18px rgba(255,236,160,.9)}100%{box-shadow:0 0 0 7px #f2c65c,0 0 0 9px #f6e3a0,0 0 24px 8px rgba(255,236,160,.6)}}
.hp-piece{position:absolute;left:0;top:0;cursor:grab;touch-action:none;filter:drop-shadow(2px 4px 3px rgba(60,40,45,.35));transition:filter .15s}
.hp-piece.held{cursor:grabbing;filter:drop-shadow(5px 10px 6px rgba(60,40,45,.35))}
.hp-piece.home{filter:none;cursor:default;pointer-events:none}
.hp-piece.snap{transition:left .18s ease-out,top .18s ease-out,transform .18s ease-out}
.hp-piece.wig{animation:hpwig .9s ease-in-out}
@keyframes hpwig{0%,100%{rotate:0deg}20%{rotate:-6deg}40%{rotate:5deg}60%{rotate:-4deg}80%{rotate:2deg}}
#holpuzzle .hp-x{position:absolute;top:-16px;right:-16px;width:54px;height:54px;border-radius:50%;border:0;background:#6cc47e;box-shadow:inset 0 -4px 0 rgba(0,0,0,.12),0 4px 0 #3f9a55,0 7px 14px rgba(0,0,0,.25);display:grid;place-items:center;cursor:pointer;z-index:20}
#holpuzzle .hp-x:active{transform:translateY(3px);box-shadow:inset 0 -4px 0 rgba(0,0,0,.12),0 1px 0 #3f9a55}
#holpuzzle .hp-x svg{width:30px;height:30px}
`;
let styled = false;

/** o: { state: { placed: [4 × bool], pos: [4 × [x, y] | null] } (kept by the set, so a piece put in stays in),
 *  sfx, onPlace(i), done(solved) } */
export function openPuzzle(o) {
  if (document.getElementById('holpuzzle')) return null;
  if (!styled) {
    styled = true;
    const st = document.createElement('style');
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  const { state, sfx } = o;
  // (the scale: the stone and the tray side by side, as big as the screen allows; at 750 × 313 about 1.05)
  const PAD = 14,
    GAP = 40,
    k = Math.max(0.5, Math.min((innerWidth - 70 - 2 * PAD) / (2 * PW + GAP), (innerHeight - 40 - 2 * PAD) / (PH + 12))),
    dpr = Math.min(2, devicePixelRatio || 1);
  const veil = document.createElement('div');
  veil.id = 'holpuzzle';
  veil.className = 'padbook';
  const sheet = document.createElement('div');
  sheet.className = 'hp-sheet';
  sheet.style.padding = PAD + 'px';
  veil.appendChild(sheet);
  const stage = document.createElement('div');
  stage.className = 'hp-stage';
  stage.style.width = (2 * PW + GAP) * k + 'px';
  stage.style.height = (PH + 12) * k + 'px';
  sheet.appendChild(stage);
  const pic = pictureCanvas(2);
  // the stone: the picture faint, worn
  const board = document.createElement('div');
  board.className = 'hp-board';
  board.style.width = PW * k + 'px';
  board.style.height = PH * k + 'px';
  board.style.top = 6 * k + 'px';
  const bc = document.createElement('canvas');
  bc.width = PW * k * dpr;
  bc.height = PH * k * dpr;
  {
    const g = bc.getContext('2d');
    g.scale(k * dpr, k * dpr);
    paintStone(g, pic, [false, false, false, false]);
    // (where each piece goes: its outline pressed into the stone)
    g.strokeStyle = 'rgba(120,100,85,.35)';
    g.lineWidth = 1.6;
    for (let i = 0; i < 4; i++) {
      g.beginPath();
      outline(g, i % 2, (i / 2) | 0);
      g.stroke();
    }
  }
  board.appendChild(bc);
  stage.appendChild(board);
  const BY = 6; // (the stone's top in the stage, in the picture's measure)
  const home = i => [(i % 2) * CW, ((i / 2) | 0) * CH + BY];
  if (!state.pos) state.pos = TRAY.map(p => [...p]);
  let z = 1,
    idle = 0,
    finished = false;
  const els = [0, 1, 2, 3].map(i => {
    const cv = cutPiece(pic, i, k * dpr),
      el = document.createElement('div');
    el.className = 'hp-piece';
    el.dataset.i = i;
    cv.style.width = (CW + 2 * M) * k + 'px';
    cv.style.height = (CH + 2 * M) * k + 'px';
    cv.style.display = 'block';
    el.appendChild(cv);
    stage.appendChild(el);
    return el;
  });
  const put = i => {
    const [x, y] = state.placed[i] ? home(i) : state.pos[i];
    els[i].style.left = (x - M) * k + 'px';
    els[i].style.top = (y - M) * k + 'px';
    els[i].style.transform = state.placed[i] ? 'none' : `rotate(${TILT[i]}deg)`;
    els[i].classList.toggle('home', !!state.placed[i]);
  };
  els.forEach((_, i) => put(i));
  // dragging: the piece follows the finger (a little bigger, lifted); let go near its place and it clicks in
  els.forEach((el, i) => {
    let from = null;
    el.addEventListener('pointerdown', e => {
      if (state.placed[i] || finished) return;
      e.preventDefault();
      e.stopPropagation();
      el.setPointerCapture?.(e.pointerId);
      from = [e.clientX, e.clientY, ...state.pos[i]];
      el.classList.remove('snap', 'wig');
      el.classList.add('held');
      el.style.zIndex = ++z;
      el.style.transform = 'rotate(0deg) scale(1.06)';
      idle = 0;
      sfx.pop();
    });
    el.addEventListener('pointermove', e => {
      if (!from) return;
      const x = Math.max(-CW / 2, Math.min(2 * PW + GAP - CW / 2, from[2] + (e.clientX - from[0]) / k)),
        y = Math.max(-CH / 2, Math.min(PH + 12 - CH / 2, from[3] + (e.clientY - from[1]) / k));
      state.pos[i] = [x, y];
      el.style.left = (x - M) * k + 'px';
      el.style.top = (y - M) * k + 'px';
    });
    const up = () => {
      if (!from) return;
      from = null;
      el.classList.remove('held');
      el.classList.add('snap');
      const [hx, hy] = home(i),
        [x, y] = state.pos[i];
      if (Math.hypot(x - hx, y - hy) < 48) {
        state.placed[i] = true;
        sfx.click();
        o.onPlace && o.onPlace(i);
        put(i);
        if (state.placed.every(Boolean)) win();
      } else {
        el.style.transform = `rotate(${TILT[i]}deg)`;
        sfx.hop();
      }
    };
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
  });
  // the hint: after a while with nothing done, a loose piece wiggles
  const hint = setInterval(() => {
    if (finished) return;
    idle += 1;
    if (idle < 4) return;
    idle = 0;
    const loose = els.filter((_, i) => !state.placed[i]);
    const el = loose[Math.floor(Math.random() * loose.length)];
    if (!el) return;
    el.classList.remove('wig');
    void el.offsetWidth;
    el.classList.add('wig');
  }, 1000);
  const x = document.createElement('button');
  x.className = 'hp-x shop-x';
  x.setAttribute('aria-label', 'klaar');
  x.innerHTML =
    '<svg viewBox="0 0 30 30"><path d="M7 15.5l5.5 5.5L23.5 9" fill="none" stroke="#fff" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  sheet.appendChild(x);
  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    clearInterval(hint);
    veil.remove();
    removeEventListener('keydown', esc);
    o.done(state.placed.every(Boolean));
  };
  const esc = e => {
    if (e.key === 'Escape') close();
  };
  function win() {
    finished = true;
    board.classList.add('done');
    for (const el of els) el.style.zIndex = 0;
    [392, 523.3, 659.3].forEach((f, n) => setTimeout(() => sfx.note(f), 250 + n * 260));
    setTimeout(close, 1900);
  }
  x.addEventListener('click', close);
  veil.addEventListener('pointerdown', e => {
    if (e.target === veil) close();
  });
  addEventListener('keydown', esc);
  document.body.appendChild(veil);
  sfx.whoosh();
  // (at first a piece wiggles, so it is seen that they move)
  setTimeout(() => {
    const el = els.find((_, i) => !state.placed[i]);
    if (el && !closed) el.classList.add('wig');
  }, 700);
  return { close };
}
