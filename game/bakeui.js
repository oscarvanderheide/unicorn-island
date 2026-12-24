// The bakery's cake game (Oscar, 2026-11-30: "in the meadow the bakery house should have a sort of game where we can make
// our own cake. pixel art version had some thing like this": js/act-bakkerij.js). A tap on the bakery: she goes to its door,
// it opens, and a big paper sheet opens over the game, as the shop's does. No words:
//   left     the cake stand, the cake growing on it, cut from paper like the figures
//   right    three rows of round cards: the layers (five flavours; three at most, each smaller, dropping onto the last),
//            the icing (six pots; it runs over the top and drips down) and the things to put on (strawberries, cherries,
//            hearts, stars, sprinkles, candles, flowers). A tap on one of those drops one onto the top at once and picks it;
//            then a tap on the cake puts another just there
//   the bin  starts again; the green tick: done. The sheet closes and her cake stands on a little table outside the door.
//            A tap on it and she takes a bite, her baby too, crumbs fly, until it is all gone
//   closing  the round ✕, a tap beside the sheet, or Escape (her cake, if any, is still put out)
import { piece, ink, line, E, S as Sh, C, U, P, rng } from './cut.js';

export const FLAVOURS = [
  ['#f4a6c4', '#f8c6d8'],
  ['#9a6a4c', '#b07f5e'],
  ['#f6e3a8', '#fbefc8'],
  ['#b9a3e0', '#cdbcea'],
  ['#f2d86b', '#f7e79a']
]; // strawberry, chocolate, vanilla, blueberry, lemon: side, top
export const ICINGS = ['#f48fb8', '#fcf8f1', '#7a4a34', '#9ed9cf', '#a6cdf0', '#c9b4ee'];
export const TOPS = ['aardbei', 'kers', 'hart', 'ster', 'spikkels', 'kaars', 'bloem'];
const CREAM = '#fbf3e6',
  SPRINKLES = ['#e8524f', '#f2a64a', '#f2d86b', '#8fd0a0', '#7fb6e8', '#b9a3e0', '#fcf8f1'];

/* ---------- the drawing (in a 220 × 250 space: the table at the bottom, the stand, the cake) ---------- */
const CX = 110,
  LW = [146, 114, 86],
  LH = [40, 34, 30],
  BASE = 184;
/** where each layer is: [left, top, right, bottom] */
function layerBoxes(cake) {
  const out = [];
  let b = BASE;
  cake.layers.forEach((f, i) => {
    const w = LW[i],
      h = LH[i],
      dy = cake.drop && i === cake.layers.length - 1 ? cake.drop : 0;
    out.push([CX - w / 2, b - h + dy, CX + w / 2, b + dy]);
    b -= h;
  });
  return out;
}
export const cakeTop = cake => {
  const bx = layerBoxes(cake);
  return bx.length ? bx[bx.length - 1] : null;
};
/** is a point (drawing units) on the cake? */
export function onCake(cake, x, y) {
  return layerBoxes(cake).some(([l, t, r, b]) => x >= l - 2 && x <= r + 2 && y >= t - 10 && y <= b + 6);
}
/** a spot on the top of the cake, for a thing dropped on without aiming */
export function spotOnTop(cake, R = Math.random) {
  const t = cakeTop(cake);
  if (!t) return null;
  const w = t[2] - t[0];
  return [CX + (R() - 0.5) * w * 0.72, t[1] + (R() - 0.5) * 9];
}

function rounded(l, t, r, b, k = 6) {
  return g => {
    g.moveTo(l + k, t);
    g.lineTo(r - k, t);
    g.quadraticCurveTo(r, t, r, t + k);
    g.lineTo(r, b - k);
    g.quadraticCurveTo(r, b, r - k, b);
    g.lineTo(l + k, b);
    g.quadraticCurveTo(l, b, l, b - k);
    g.lineTo(l, t + k);
    g.quadraticCurveTo(l, t, l + k, t);
    g.closePath();
  };
}
const star = (x, y, r1, r2) =>
  P(
    Array.from({ length: 10 }, (_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 5,
        r = i % 2 ? r2 : r1;
      return [x + Math.cos(a) * r, y + Math.sin(a) * r];
    })
  );

/** one thing on the cake, its middle at x, y */
export function drawTop(g, kind, x, y, s = 1) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  if (kind === 'aardbei') {
    piece(
      g,
      '#e8524f',
      Sh([
        [0, 10],
        [-9, -1],
        [-6, -8],
        [6, -8],
        [9, -1]
      ]),
      0.7
    );
    piece(
      g,
      '#6fae5c',
      P([
        [-6, -8],
        [-2, -12],
        [0, -8],
        [2, -12],
        [6, -8],
        [0, -5]
      ]),
      0.4
    );
    for (const [a, b] of [
      [-3, -2],
      [3, -1],
      [0, 3],
      [-4, 3],
      [4, 4]
    ])
      ink(g, '#f7e1a0', E(a, b, 1, 1.3));
  } else if (kind === 'kers') {
    line(g, '#4f7a3e', 1.6, [
      [0, -5],
      [3, -11],
      [6, -15]
    ]);
    piece(g, '#c9344a', E(0, 0, 6.5, 6.5), 0.7);
    ink(g, 'rgba(255,255,255,.6)', E(-2.2, -2.4, 1.8, 1.4));
  } else if (kind === 'hart')
    piece(
      g,
      '#f06f9a',
      U(
        E(-4, -2, 5.2, 5.2),
        E(4, -2, 5.2, 5.2),
        P([
          [-8.8, 0],
          [8.8, 0],
          [0, 9.5]
        ])
      ),
      0.7
    );
  else if (kind === 'ster') piece(g, '#f2c65c', star(0, 0, 10, 4.4), 0.7);
  else if (kind === 'spikkels') {
    const R = rng(Math.round(x * 31 + y * 17) + 5);
    for (let i = 0; i < 6; i++) {
      const a = R() * 6.28,
        px = (R() - 0.5) * 16,
        py = (R() - 0.5) * 8;
      piece(
        g,
        SPRINKLES[Math.floor(R() * SPRINKLES.length)],
        C(px - Math.cos(a) * 2.6, py - Math.sin(a) * 2.6, px + Math.cos(a) * 2.6, py + Math.sin(a) * 2.6, 1.3),
        0.3
      );
    }
  } else if (kind === 'kaars') {
    piece(g, '#9ed9cf', rounded(-2.8, -20, 2.8, 2, 2), 0.6);
    for (const k of [-15, -8, -1])
      ink(
        g,
        '#f4a6c4',
        P([
          [-2.8, k],
          [2.8, k - 3],
          [2.8, k - 1],
          [-2.8, k + 2]
        ])
      );
    line(g, '#4b3d3d', 1, [
      [0, -20],
      [0, -23]
    ]);
    piece(
      g,
      '#f2a64a',
      Sh([
        [0, -33],
        [3.6, -26],
        [0, -22],
        [-3.6, -26]
      ]),
      0.3
    );
    ink(g, '#fff3c4', E(0, -26, 1.5, 2.6));
  } else if (kind === 'bloem') {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * 6.283 - Math.PI / 2;
      piece(g, '#fcf8f1', E(Math.cos(a) * 4.6, Math.sin(a) * 4.6, 3.8, 3.8), 0.5);
    }
    piece(g, '#f2c65c', E(0, 0, 3, 3), 0.3);
  }
  g.restore();
}

/** the whole picture: `table` too (the world's card), or only the stand and the cake (the sheet) */
export function drawCake(g, cake, table = true) {
  if (table) {
    const wood = '#c79a66',
      dark = '#a97a4e';
    piece(g, dark, C(64, 206, 58, 244, 4.5));
    piece(g, dark, C(156, 206, 162, 244, 4.5));
    piece(g, wood, E(CX, 204, 86, 15));
    ink(g, '#d9b27c', E(CX, 201, 80, 10));
  }
  // the stand: a round white plate on a little foot
  piece(
    g,
    '#e2d6c1',
    P([
      [CX - 16, 202],
      [CX + 16, 202],
      [CX + 9, 190],
      [CX - 9, 190]
    ]),
    0.6
  );
  piece(g, '#fcf8f1', E(CX, BASE + 4, 80, 10), 0.8);
  const boxes = layerBoxes(cake);
  boxes.forEach(([l, t, r, b], i) => {
    const [side, top] = FLAVOURS[cake.layers[i]],
      w = (r - l) / 2;
    piece(g, side, U(rounded(l, t, r, b, 5), E(CX, b, w, 7)), 1.1);
    ink(
      g,
      CREAM,
      P([
        [l, t + (b - t) * 0.45],
        [r, t + (b - t) * 0.45],
        [r, t + (b - t) * 0.45 + 5],
        [l, t + (b - t) * 0.45 + 5]
      ])
    ); // the filling
    piece(g, top, E(CX, t, w, 7), 0.4);
  });
  // the icing: over the top, running down the sides in drips
  const tp = boxes[boxes.length - 1];
  if (tp && cake.icing != null) {
    const [l, t, r] = tp,
      w = (r - l) / 2,
      k = cake.iceT ?? 1,
      col = ICINGS[cake.icing],
      R = rng(cake.seed || 7),
      drips = [];
    for (let x = l + 6; x < r - 4; x += 9 + R() * 5) drips.push([x, (6 + R() * 16) * k, 3.2 + R() * 2]);
    piece(
      g,
      col,
      U(
        E(CX, t, w + 2, 8.5),
        rounded(l - 1, t, r + 1, t + 7, 3),
        ...drips.map(([x, len, rr]) => C(x, t + 4, x, t + 6 + len, rr))
      ),
      0.6
    );
    ink(g, 'rgba(255,255,255,.35)', E(CX - w * 0.35, t - 2, w * 0.3, 2.2));
  }
  // the things on it, back to front
  for (const o of [...cake.tops].sort((a, b) => a.y - b.y)) drawTop(g, o.kind, o.x, o.y);
  // bites (in the world): taken out of the paper, from the right
  if (cake.bites && tp) {
    g.save();
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = '#000';
    for (let k = 0; k < cake.bites; k++) {
      const x = CX + 78 - k * 30,
        y = boxes[0][1] + (boxes[0][3] - boxes[0][1]) * 0.2 - (boxes.length - 1) * 12;
      g.beginPath();
      g.arc(x, y, 30, 0, 6.283);
      g.arc(x - 10, y + 26, 20, 0, 6.283);
      g.fill();
    }
    g.restore();
  }
}

/* ---------- the sheet ---------- */
const CSS = `
#bakebook{position:fixed;inset:0;z-index:10;background:rgba(40,52,60,.55);display:grid;place-items:center;touch-action:none}
.bake-sheet{position:relative;display:flex;gap:12px;align-items:center;padding:12px 14px;border-radius:22px;background:#f7f1e5;box-shadow:0 6px 0 #d8ccb4,0 14px 30px rgba(0,0,0,.35);max-width:calc(100vw - 20px);max-height:calc(100vh - 16px);box-sizing:border-box}
.bake-stand{flex:0 0 auto;width:min(46vh,300px,40vw);aspect-ratio:220/215;border-radius:18px;background:radial-gradient(ellipse at 50% 40%,#fffdf7,#efe3cb);box-shadow:inset 0 0 0 3px #e8d5b0;touch-action:none}
.bake-rows{display:flex;flex-direction:column;gap:min(1.6vh,10px)}
.bake-row{display:flex;gap:min(1vw,8px);align-items:center;transition:opacity .3s}
.bake-row.off{opacity:.3;pointer-events:none}
.bake-card{width:min(13vh,58px);height:min(13vh,58px);border:0;border-radius:50%;background:#fffdf7;box-shadow:0 3px 0 #d8ccb4;padding:0;display:grid;place-items:center;cursor:pointer}
.bake-card canvas{width:86%;height:86%}
.bake-card:active{transform:translateY(2px);box-shadow:0 1px 0 #d8ccb4}
.bake-card.pick{background:#fff6cf;box-shadow:0 0 0 4px #f2c65c,0 3px 0 #d8ccb4}
.bake-card.no{animation:bakeno .4s}
@keyframes bakeno{25%{transform:rotate(-12deg)}75%{transform:rotate(12deg)}}
.bake-ends{display:flex;gap:14px;justify-content:flex-end;margin-top:2px}
.bake-end{width:min(14vh,62px);height:min(14vh,62px);border:0;border-radius:50%;display:grid;place-items:center;cursor:pointer;box-shadow:0 3px 0 rgba(0,0,0,.18)}
.bake-end svg{width:58%;height:58%}
.bake-end.done{background:#bfe9c9}
.bake-end.done.ready{animation:bakeready 1.4s ease-in-out infinite}
@keyframes bakeready{0%,100%{transform:scale(1)}50%{transform:scale(1.12)}}
.bake-end.bin{background:#f3ead8}
.bake-x{position:absolute;top:-12px;right:-12px;width:44px;height:44px;border:0;border-radius:50%;background:#f3ead8;box-shadow:0 3px 0 #b9a888;font:700 22px/44px system-ui;color:#7a5a3e;cursor:pointer}
`;
function icon(draw, w = 64, h = 64) {
  const c = document.createElement('canvas');
  c.width = w * 2;
  c.height = h * 2;
  const g = c.getContext('2d');
  g.scale(2, 2);
  g.colour = true;
  draw(g);
  return c;
}

/** opens the sheet. `sfx`: the game's sounds; `done(cake)` when it closes with a cake on the stand (null: none) */
export function openBakery({ sfx, done }) {
  if (document.getElementById('bakebook')) return;
  if (!document.getElementById('bakecss')) {
    const st = document.createElement('style');
    st.id = 'bakecss';
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  const cake = { layers: [], icing: null, tops: [], seed: Math.floor(Math.random() * 1e6), drop: 0, iceT: 1 };
  let pick = null,
    anim = null;
  const veil = document.createElement('div');
  veil.id = 'bakebook';
  veil.className = 'padbook';
  const sheet = document.createElement('div');
  sheet.className = 'bake-sheet';
  veil.appendChild(sheet);
  const stand = document.createElement('canvas');
  stand.className = 'bake-stand';
  sheet.appendChild(stand);
  const rows = document.createElement('div');
  rows.className = 'bake-rows';
  sheet.appendChild(rows);
  const draw = () => {
    const r = stand.getBoundingClientRect(),
      dpr = Math.min(2, devicePixelRatio || 1);
    if (!r.width) return;
    stand.width = Math.round(r.width * dpr);
    stand.height = Math.round(r.height * dpr);
    const g = stand.getContext('2d');
    g.colour = true;
    const k = stand.width / 220;
    g.setTransform(k, 0, 0, k, 0, -18 * k);
    drawCake(g, cake, false);
    doneBtn.classList.toggle('ready', cake.layers.length > 0);
    rowIce.classList.toggle('off', !cake.layers.length);
    rowTop.classList.toggle('off', !cake.layers.length);
  };
  const tick = () => {
    if (!anim) return;
    const t = (performance.now() - anim.t0) / 1000;
    if (anim.kind === 'drop') {
      const k = Math.min(1, t / 0.45);
      cake.drop = -120 * (1 - k * k);
      if (k >= 1) {
        cake.drop = 0;
        anim = null;
        sfx.hop();
      }
    } else if (anim.kind === 'ice') {
      cake.iceT = Math.min(1, t / 0.8);
      if (cake.iceT >= 1) anim = null;
    }
    draw();
    if (anim) requestAnimationFrame(tick);
  };
  const start = kind => {
    anim = { kind, t0: performance.now() };
    requestAnimationFrame(tick);
  };
  const card = (row, pic, fn) => {
    const b = document.createElement('button');
    b.className = 'bake-card';
    b.appendChild(pic);
    b.addEventListener('click', () => fn(b));
    row.appendChild(b);
    return b;
  };
  const no = b => {
    b.classList.remove('no');
    void b.offsetWidth;
    b.classList.add('no');
    sfx.peep();
  };
  // the layers
  const rowLay = document.createElement('div');
  rowLay.className = 'bake-row';
  rows.appendChild(rowLay);
  FLAVOURS.forEach(([side, top], i) =>
    card(
      rowLay,
      icon(g => {
        piece(g, side, U(rounded(10, 26, 54, 46, 5), E(32, 46, 22, 6)));
        ink(
          g,
          CREAM,
          P([
            [10, 34],
            [54, 34],
            [54, 38],
            [10, 38]
          ])
        );
        piece(g, top, E(32, 26, 22, 6), 0.4);
      }),
      b => {
        if (cake.layers.length >= 3 || anim) return no(b);
        cake.layers.push(i);
        cake.icing = null;
        cake.tops = []; // (a new layer goes on top: the icing and the things were on the old top)
        sfx.whoosh();
        start('drop');
      }
    )
  );
  // the icing
  const rowIce = document.createElement('div');
  rowIce.className = 'bake-row off';
  rows.appendChild(rowIce);
  ICINGS.forEach((c, i) =>
    card(
      rowIce,
      icon(g => {
        piece(g, '#e2d6c1', rounded(16, 30, 48, 54, 6));
        piece(g, c, U(E(32, 30, 17, 9), C(24, 32, 24, 42, 3.4), C(38, 32, 38, 39, 3)));
        ink(g, 'rgba(255,255,255,.4)', E(27, 27, 6, 2));
      }),
      b => {
        if (!cake.layers.length || anim) return no(b);
        cake.icing = i;
        cake.seed = Math.floor(Math.random() * 1e6);
        cake.iceT = 0;
        sfx.splash();
        start('ice');
      }
    )
  );
  // the things to put on
  const rowTop = document.createElement('div');
  rowTop.className = 'bake-row off';
  rows.appendChild(rowTop);
  const topCards = TOPS.map(kind =>
    card(
      rowTop,
      icon(g => drawTop(g, kind, 32, kind === 'kaars' ? 44 : 33, 2.1)),
      b => {
        if (!cake.layers.length) return no(b);
        pick = kind;
        topCards.forEach(q => q.classList.toggle('pick', q === b));
        const at = spotOnTop(cake);
        if (at) put(kind, ...at);
      }
    )
  );
  const put = (kind, x, y) => {
    if (cake.tops.length > 60) cake.tops.shift();
    cake.tops.push({ kind, x, y });
    kind === 'ster' || kind === 'kaars' ? sfx.chime() : sfx.click();
    draw();
  };
  // a tap on the cake: the picked thing just there
  stand.addEventListener('pointerdown', e => {
    if (!pick || !cake.layers.length || anim) return;
    const r = stand.getBoundingClientRect(),
      x = ((e.clientX - r.left) / r.width) * 220,
      y = ((e.clientY - r.top) / r.width) * 220 + 18;
    if (onCake(cake, x, y)) put(pick, x, y);
  });
  // start again, and done
  const ends = document.createElement('div');
  ends.className = 'bake-ends';
  rows.appendChild(ends);
  const bin = document.createElement('button');
  bin.className = 'bake-end bin';
  bin.setAttribute('aria-label', 'opnieuw');
  bin.innerHTML =
    '<svg viewBox="0 0 32 32"><path d="M9 11h14l-1.4 16H10.4z" fill="#e98f8f" stroke="#a85a5a" stroke-width="1.6"/><path d="M7 8h18M13 8V5h6v3" stroke="#a85a5a" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
  bin.addEventListener('click', () => {
    if (!cake.layers.length) return;
    cake.layers = [];
    cake.icing = null;
    cake.tops = [];
    pick = null;
    topCards.forEach(q => q.classList.remove('pick'));
    sfx.thud();
    draw();
  });
  const doneBtn = document.createElement('button');
  doneBtn.className = 'bake-end done';
  doneBtn.setAttribute('aria-label', 'klaar');
  doneBtn.innerHTML =
    '<svg viewBox="0 0 32 32"><path d="M7 17l6 6L25 9" stroke="#3f8a55" stroke-width="4.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  ends.appendChild(bin);
  ends.appendChild(doneBtn);
  const x = document.createElement('button');
  x.className = 'bake-x';
  x.textContent = '✕';
  x.setAttribute('aria-label', 'dicht');
  sheet.appendChild(x);
  const close = () => {
    veil.remove();
    removeEventListener('keydown', key);
    removeEventListener('resize', draw);
    done(cake.layers.length ? { ...cake, drop: 0, iceT: 1, tops: cake.tops.slice() } : null);
  };
  const key = e => {
    if (e.key === 'Escape') close();
  };
  doneBtn.addEventListener('click', () => {
    if (!cake.layers.length) return no(doneBtn);
    sfx.chime();
    close();
  });
  x.addEventListener('click', close);
  veil.addEventListener('pointerdown', e => {
    if (e.target === veil) close();
  });
  addEventListener('keydown', key);
  addEventListener('resize', draw);
  document.body.appendChild(veil);
  requestAnimationFrame(draw);
  sfx.chime();
}

/** the bakery in the world: `at` is the set's spot for the little table with the cake (the set's measure). tap() is the
 *  house's tap: she walks to the door, it opens, and the sheet opens; `house` the cottage (props.js), `door` its doorstep */
export function bakeryGame(S, house, door, at) {
  // where the cake is: on the little table by the door, in her hands, or on the long table in the yard (yardfeast.js)
  let where = 'door';
  const me = {};
  let big = null,
    onSet = null,
    fly = null;
  // from where it is to another place, in one short swoop (never put down in one frame)
  const move = () => {
    fly = { x: f.x, y: f.floatY ?? f.y, z: f.z, k: 0 };
  };
  const { girl, sfx } = S;
  let cake = null,
    made = 0,
    eaten = 0,
    open = false;
  const spec = {
    w: 220,
    h: 250,
    frames: 1,
    size: 1.25,
    thing: true,
    draw: g => {
      // (on the long table it needs no little table of its own)
      if (cake) drawCake(g, cake, where !== 'table');
      else drawCake(g, { layers: [], tops: [] }, true);
    }
  };
  const f = S.figure('taart', spec);
  [f.x, f.z] = S.at(at);
  f.y = S.heightAt(f.x, f.z) ?? 0;
  f.face = 1;
  S.solid({ x: at[0], z: at[1], r: 0.45 });
  f.act = () => {
    f.setFrame(0);
    f.tilt = 0;
  };
  const [dx, dz] = S.at(door),
    home = [f.x, f.y, f.z];
  const toDoor = () => {
    move();
    const was = where;
    where = 'door';
    f.with = null;
    f.face = 1;
    f.g.visible = true;
    if (was === 'table') f.redress();
  };
  // put down on the way (a tap on her, or something else taken up): back by the door, whole
  const putBack = () => {
    girl.poseName = null;
    toDoor();
    f.hopV = 1.6;
  };
  const take = () => {
    S.hands.take(me, putBack);
    move();
    where = 'hands';
    f.with = girl;
    sfx.hop();
  };
  const setDown = () => {
    if (where !== 'hands' || S.playing()) return;
    S.walkThen(
      big[0] - 0.55,
      big[2] + 0.75,
      () => {
        if (where !== 'hands') return;
        S.hands.free(me);
        girl.poseName = null;
        girl.view = 'side';
        girl.face = 1;
        move();
        where = 'table';
        f.with = null;
        f.face = 1;
        f.redress();
        sfx.pop?.();
        f.hopV = 1.4;
        onSet && onSet();
      },
      0.4
    );
  };
  const tap = () => {
    if (S.playing() || open) return;
    S.walkThen(
      dx,
      dz,
      () => {
        if (open) return;
        open = true;
        girl.view = 'back';
        if (!house.open) house.toggle();
        openBakery({
          sfx,
          done: c => {
            open = false;
            if (house.open) house.toggle();
            girl.view = 'side';
            if (c) {
              cake = { ...c, bites: 0 };
              made++;
              // (a new one always stands by the door, wherever the last one had got to)
              if (where !== 'door') {
                S.hands.free(me);
                if (where === 'hands') girl.poseName = null;
                where = 'door';
                fly = null;
                f.with = null;
                f.floatY = undefined;
                f.g.visible = true;
                [f.x, f.y, f.z] = home;
              }
              f.redress();
              f.hopV = 2;
              sfx.hop();
              S.confetti(f.x, (f.y || 0) + 1.0, f.z, ['#f4a6c4', '#fbf5ea', '#f2c65c'], 14, S.starGeo, 2);
            }
          }
        });
      },
      0.5
    );
  };
  // a bite: she walks to the table and takes one; her baby, when it is with her, hops for its own
  f.onTap = () => {
    if (S.playing() || !cake) {
      f.hopV = 1.2;
      sfx.click();
      return;
    }
    if (where === 'hands' || fly) return;
    const side = girl.x < f.x ? -1 : 1;
    S.walkThen(
      f.x + side * 0.7,
      f.z + 0.15,
      () => {
        if (!cake) return;
        girl.face = -side;
        girl.view = 'side';
        girl.hopV = 1.6;
        sfx.munch();
        const col = FLAVOURS[cake.layers[0]][0];
        S.confetti(
          f.x + 0.2,
          (f.y || 0) + 0.75,
          f.z + 0.1,
          [col, CREAM, cake.icing != null ? ICINGS[cake.icing] : col],
          10,
          undefined,
          1.6
        );
        const u = S.uni;
        if (u && !u.away && Math.hypot(u.x - f.x, u.z - f.z) < 3.5) {
          u.hopV = 2;
          u.face = Math.sign(f.x - u.x) || 1;
          setTimeout(() => sfx.neigh(), 300);
        }
        cake.bites++;
        if (cake.bites >= 5) {
          cake = null;
          eaten++;
          sfx.chime();
          toDoor();
          S.confetti(f.x, (f.y || 0) + 1.0, f.z, ['#f4a6c4', '#e98f8f', '#f8c6d8'], 10, S.heartGeo || S.starGeo, 1.8);
        }
        f.redress();
      },
      0.5
    );
  };
  return {
    tap,
    f,
    /** the long table's top ([x, y, z], the world's measure), and what happens when a cake is set on it */
    serve(spot, then) {
      big = spot;
      onSet = then;
    },
    /** to the long table with it: fetched from the door first, if it still stands there. False when there is none to bring */
    bring() {
      if (!cake || where === 'table') return false;
      if (where === 'hands') setDown();
      else
        S.walkBeside(
          home[0],
          home[2],
          () => {
            if (!cake || where !== 'door') return;
            take();
            setDown();
          },
          0.6,
          0.3
        );
      return true;
    },
    held: () => where === 'hands',
    step({ dt }) {
      // (gone from the farm with it: it is back by its door)
      if (where === 'hands' && Math.hypot(girl.x - home[0], girl.z - home[2]) > 45) {
        S.hands.free(me);
        putBack();
      }
      if (where === 'hands') {
        f.g.visible = !S.playing();
        if (S.playing()) return;
        girl.poseName = 'hold';
      }
      const h = where === 'hands' && S.hand(),
        to = h ? [h.x + girl.face * 0.12, h.y - 0.22, h.z + 0.05] : where === 'table' ? [big[0], big[1] - f.H * 0.25, big[2]] : home;
      if (!h && !fly) return;
      let [x, y, z] = to;
      if (fly) {
        // (a longer way takes longer: never a long step in one frame)
        fly.k = Math.min(1, fly.k + Math.min(dt, 0.05) / Math.max(0.45, Math.hypot(to[0] - fly.x, to[2] - fly.z) / 7));
        x = fly.x + (x - fly.x) * fly.k;
        z = fly.z + (z - fly.z) * fly.k;
        y = fly.y + (y - fly.y) * fly.k + Math.sin(fly.k * Math.PI) * 0.3;
        if (fly.k === 1) fly = null;
      }
      f.x = x;
      f.z = z;
      f.y = y;
      // (in or out of her hands it passes against her)
      f.with = where === 'hands' || fly ? girl : null;
      // (on the little table it stands on the ground by itself)
      f.floatY = where === 'door' && !fly ? undefined : y;
      f.face = 1;
    },
    state: () => ({
      where,
      made,
      eaten,
      cake: cake ? { layers: cake.layers.length, icing: cake.icing, tops: cake.tops.length, bites: cake.bites } : null,
      open
    })
  };
}
