// The mirror at home (Oscar: "a mirror where we can change the hair style, hair color and also gender for the active
// character", so friends' children can play themselves). At the mirror in her bedroom a big paper sheet opens over the game,
// like the shop's: on the left the mirror with her in it, on the right three rows of round cards, no words:
//   row 1   a girl and a boy (her, in a dress or a shirt and shorts), then five skins
//   row 2   six ways to wear her hair (her face with each)
//   row 3   seven hair colours
// Under the mirror, her face without and with glasses: a pair to choose from, like girl or boy (Oscar: one glasses card
// beside the hairstyles was "confusing", not clearly something that goes on and off). Two tabs on top, each with a face,
// change who is in the mirror: her or her sister (or brother), so both can be made.
// A tap changes her at once (in the mirror and in the world behind the sheet), the card she has gets a ring. A tap on her
// in the mirror turns her round (front, side, back), so she can see her ponytail. Nothing costs coins, nothing is locked.
//   closing   the round green tick (Oscar: the ✕ should be "like a green checkmark or something to indicate we continue
//             with that button": what she chose is kept, nothing is thrown away), a tap beside the sheet, Escape, or ○ on
//             the controller (paper.js readPad: .padbook, .shop-x)
import { cutout, drawKid, KID, SKINS, HAIRS, STYLES, isOnesie } from './figures.js';
import { PAPER } from './kit.js';

const CSS = `
#mirrorbook{position:fixed;inset:0;z-index:10;background:rgba(40,52,60,.55);display:grid;place-items:center;touch-action:none}
.mir-wrap{display:flex;flex-direction:column-reverse;align-items:flex-start;max-width:calc(100vw - 24px);max-height:calc(100vh - 12px)}
/* Real folder tabs (Oscar, 2026-12-21: "it could use some work to maybe make it look like actual tabs"): the one that is
   open is the sheet's own paper, rising out of it with its feet curving into the sheet's edge; the other is darker, lower
   and tucked behind the sheet. Each carries a whole face in a round window, like the cards */
.mir-tabs{display:flex;gap:4px;margin-left:36px;align-items:flex-end;--th:clamp(46px,15vh,68px)}
.mir-tab{position:relative;width:calc(var(--th) * 1.7);height:calc(var(--th) - 7px);border:0;border-radius:20px 20px 0 0;background:#cbbd9f;box-shadow:inset 0 -9px 8px -6px rgba(60,40,20,.35);padding:0;display:flex;align-items:flex-start;justify-content:center;cursor:pointer;transition:height .18s,background .18s}
.mir-tab i{display:block;margin-top:5px;width:calc(var(--th) - 15px);height:calc(var(--th) - 15px);border-radius:50%;overflow:hidden;background:#eee5d0}
.mir-tab img{display:block;width:100%;height:100%;object-fit:contain;filter:saturate(.6)}
.mir-tab.on{height:var(--th);background:#f7f1e5;box-shadow:0 -3px 8px rgba(0,0,0,.18);z-index:2}
.mir-tab.on i{width:calc(var(--th) - 8px);height:calc(var(--th) - 8px);margin-top:5px;background:#fffdf7;box-shadow:0 0 0 3px #f4a6c4}
.mir-tab.on img{filter:none}
.mir-tab.on::before,.mir-tab.on::after{content:'';position:absolute;bottom:0;width:18px;height:18px}
.mir-tab.on::before{left:-18px;background:radial-gradient(circle at 0 0,transparent 17.5px,#f7f1e5 18px)}
.mir-tab.on::after{right:-18px;background:radial-gradient(circle at 100% 0,transparent 17.5px,#f7f1e5 18px)}
.mir-tab.padsel i{box-shadow:0 0 0 4px #f2c65c}
.mir-sheet{position:relative;display:flex;flex-direction:row-reverse;gap:16px;align-items:center;padding:14px;border-radius:22px;background:#f7f1e5;box-shadow:0 6px 0 #d8ccb4,0 14px 30px rgba(0,0,0,.35);
  max-width:calc(100vw - 24px);box-sizing:border-box}
.mir-side{flex:0 0 auto;align-self:stretch;display:flex;flex-direction:column;gap:8px;align-items:center;width:clamp(104px,16vw,190px)}
.mir-pair{display:flex;gap:12px;padding:5px;border-radius:999px;background:#ebe1cc;--c:clamp(38px,min(6.4vw,14vh),64px)}
.mir-glass{flex:1 1 auto;align-self:stretch;min-height:0;border-radius:50% / 42%;border:9px solid #c79a66;box-shadow:inset 0 0 0 4px #e8d5b0,0 4px 0 #a97a4e;
  background:radial-gradient(ellipse at 40% 30%,#ffffff,#dcebf0 70%);position:relative;overflow:hidden;cursor:pointer}
.mir-glass img{position:absolute;inset:0;margin:auto;width:auto;height:76%;max-width:70%;object-fit:contain;transform-origin:50% 100%}
.mir-glass img.hup{animation:mirhup .5s cubic-bezier(.3,1.5,.5,1)}
@keyframes mirhup{0%{transform:scale(1)}30%{transform:scale(.92,1.1) translateY(-12px)}60%{transform:scale(1.06,.94)}100%{transform:scale(1)}}
.mir-grid{display:grid;grid-template-columns:repeat(7,var(--c));gap:12px;align-content:center;--c:clamp(40px,min(8.6vw,calc((100vh - 112px) / 3.4)),84px)}
.mir-card.hair0{grid-column:1}
.mir-card{position:relative;width:var(--c);height:var(--c);border:0;border-radius:50%;background:#fffdf7;box-shadow:0 3px 0 #d8ccb4;padding:0;display:grid;place-items:center;cursor:pointer;overflow:hidden}
.mir-card:active{transform:translateY(2px);box-shadow:0 1px 0 #d8ccb4}
.mir-card img{width:100%;height:100%;object-fit:contain}
.mir-card.body img{width:78%;height:92%}
.mir-card .dot{width:70%;height:70%;border-radius:50%;box-shadow:inset -4px -5px 0 rgba(0,0,0,.14),inset 3px 4px 0 rgba(255,255,255,.35)}
.mir-card.on{background:#e3f6e6;box-shadow:0 0 0 4px #8fd0a0,0 3px 0 #d8ccb4}
.mir-card.padsel{transform:translateY(-4px) scale(1.06);box-shadow:0 0 0 4px #f4a6c4,0 6px 10px rgba(0,0,0,.2)}
.mir-card.pop{animation:mirpop .35s ease-out}
@keyframes mirpop{40%{transform:scale(1.1)}}
#mirrorbook .mir-x{position:absolute;top:-16px;right:-16px;width:54px;height:54px;border-radius:50%;border:0;background:#6cc47e;box-shadow:inset 0 -4px 0 rgba(0,0,0,.12),0 4px 0 #3f9a55,0 7px 14px rgba(0,0,0,.25);display:grid;place-items:center;cursor:pointer;animation:mirtick 2.4s ease-in-out 1.2s infinite}
#mirrorbook .mir-x:active{transform:translateY(3px);box-shadow:inset 0 -4px 0 rgba(0,0,0,.12),0 1px 0 #3f9a55}
#mirrorbook .mir-x svg{width:30px;height:30px}
@keyframes mirtick{0%,80%,100%{transform:scale(1)}88%{transform:scale(1.1)}}
`;
let styled = false;
/** her own hair colour when none is chosen (Anna's is blond, Fenna's brown) */
const ownHair = who => Object.keys(HAIRS).find(k => HAIRS[k][0] === KID[who].hair) || 'blond';
const VIEWS = ['front', 'side', 'back'];

/** o: { kid(), sib(), look(who), set(look, who), worn(who), sfx, done() } */
export function openMirror(o) {
  if (document.getElementById('mirrorbook')) return null;
  if (!styled) {
    styled = true;
    const st = document.createElement('style');
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  const veil = document.createElement('div');
  veil.id = 'mirrorbook';
  veil.className = 'padbook';
  veil.dataset.cols = 7;
  // (in the page the cards come first and the tabs and the glasses last, laid out the other way round by the CSS, so the
  // controller's stick, which counts cards in rows of seven, walks the three rows of cards as they are seen)
  const wrap = document.createElement('div');
  wrap.className = 'mir-wrap';
  veil.appendChild(wrap);
  const sheet = document.createElement('div');
  sheet.className = 'mir-sheet';
  wrap.appendChild(sheet);
  const grid = document.createElement('div');
  grid.className = 'mir-grid';
  sheet.appendChild(grid);
  const side = document.createElement('div');
  side.className = 'mir-side';
  sheet.appendChild(side);
  const glass = document.createElement('div');
  glass.className = 'mir-glass';
  const me = new Image();
  glass.appendChild(me);
  side.appendChild(glass);
  const pair = document.createElement('div');
  pair.className = 'mir-pair';
  side.appendChild(pair);
  const tabs = document.createElement('div');
  tabs.className = 'mir-tabs';
  wrap.appendChild(tabs);
  const x = document.createElement('button');
  x.className = 'mir-x shop-x';
  x.setAttribute('aria-label', 'klaar');
  // (a white tick on green: done, on we go)
  x.innerHTML =
    '<svg viewBox="0 0 30 30"><path d="M7 15.5l5.5 5.5L23.5 9" fill="none" stroke="#fff" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  sheet.appendChild(x);
  // who is in the mirror: she first, her sister (or brother) on the other tab
  let cur = o.kid();
  const who = () => cur,
    sp = (k = cur) => KID[k],
    H = (k = cur) => (k === 'fenna' ? 276 : 240);
  // what she has now, each with its default filled in (so the card she has is ringed even before she chose)
  const now = (k = cur) => {
    const l = o.look(k);
    return {
      body: l.body || 'meisje',
      style: l.style || 'staart',
      skin: l.skin || 'licht',
      hair: l.hair || ownHair(k),
      bril: !!l.bril
    };
  };
  let view = 0;
  const outfit = () => {
    const w = { ...o.worn(cur) };
    if (isOnesie(w.dress)) delete w.dress;
    return w;
  }; // (in the onesie her hood hides her hair: the mirror shows her without it)
  // (her drawing cut down to her outline, so the glass can centre her: the whole sheet has room under her feet and
  // she sat high, her hair at the glass's top. Oscar: "needs to be vertically centered")
  const trim = cv => {
    const { width: w, height: h } = cv,
      d = cv.getContext('2d').getImageData(0, 0, w, h).data;
    let y0 = h,
      y1 = -1,
      x0 = w,
      x1 = -1;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++)
        if (d[(y * w + x) * 4 + 3] > 8) {
          if (y < y0) y0 = y;
          y1 = y;
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
        }
    if (y1 < 0) return cv;
    const out = document.createElement('canvas');
    out.width = x1 - x0 + 1;
    out.height = y1 - y0 + 1;
    out.getContext('2d').drawImage(cv, -x0, -y0);
    return out;
  };
  const drawMe = hup => {
    me.src = trim(
      cutout(200, H(), g => drawKid(g, who(), { view: VIEWS[view], wear: outfit(), look: now() }), PAPER, 1.4)
    ).toDataURL();
    me.className = '';
    if (hup) {
      void me.offsetWidth;
      me.className = 'hup';
    }
  };
  /** her face with a look, cut square round her head and hair (wide enough for bunches and curls) */
  const face = (look, k = cur) => {
    const s = sp(k),
      S2 = 1,
      cv = cutout(200, H(k), g => drawKid(g, k, { view: 'front', look }), PAPER, S2),
      r = s.head * 1.95,
      hx = 100,
      hy = s.headY + 2;
    const out = document.createElement('canvas');
    out.width = out.height = 120;
    out.getContext('2d').drawImage(cv, (hx - r) * S2, (hy - r) * S2, 2 * r * S2, 2 * r * S2, 0, 0, 120, 120);
    return out.toDataURL();
  };
  const whole = look => cutout(200, H(), g => drawKid(g, who(), { view: 'front', look }), PAPER, 0.8).toDataURL();
  const cards = [];
  const card = (kind, val, paint, into = grid) => {
    const b = document.createElement('button');
    b.className = 'mir-card padcard ' + kind;
    b.setAttribute('aria-label', kind + ' ' + val);
    b.dataset.kind = kind;
    b.dataset.val = val;
    b.onclick = () => pick(kind, val, b);
    into.appendChild(b);
    cards.push({ b, kind, val, paint });
    return b;
  };
  const img = (b, src) => {
    let im = b.querySelector('img');
    if (!im) {
      im = new Image();
      b.appendChild(im);
    }
    im.src = src;
  };
  const dot = (b, col) => {
    if (!b.firstChild) {
      const d = document.createElement('div');
      d.className = 'dot';
      b.appendChild(d);
    }
    b.firstChild.style.background = col;
  };
  for (const body of ['meisje', 'jongen'])
    card('body', body, (b, l) =>
      img(
        b,
        whole({
          ...l,
          body,
          style: l.body === body ? l.style : body === 'jongen' && l.style === 'staart' ? 'kort' : l.style
        })
      )
    );
  for (const skin of Object.keys(SKINS)) card('skin', skin, b => dot(b, SKINS[skin][0]));
  for (const style of STYLES) card('style', style, (b, l) => img(b, face({ ...l, style, bril: false })));
  // (the first hair colour starts its own row: the six hairstyles leave the seventh place of theirs empty)
  Object.keys(HAIRS).forEach((hair, i) => card('hair', hair, b => dot(b, HAIRS[hair][0])).classList.add('hair' + i));
  for (const val of ['zonder', 'met']) card('bril', val, (b, l) => img(b, face({ ...l, bril: val === 'met' })), pair);
  // the tabs: each sister's face as she looks now
  const tabBtns = [o.kid(), o.sib()].map(k => {
    const b = document.createElement('button');
    b.className = 'mir-tab padcard';
    b.setAttribute('aria-label', k);
    b.appendChild(document.createElement('i')).appendChild(new Image());
    b.onclick = () => {
      if (cur === k) return o.sfx.click();
      cur = k;
      view = 0;
      o.sfx.click();
      drawMe(true);
      show();
    };
    tabs.appendChild(b);
    return { b, k };
  });
  function show() {
    const l = now();
    for (const c of cards) {
      c.b.classList.toggle('on', c.kind === 'bril' ? l.bril === (c.val === 'met') : l[c.kind] === c.val);
      if (c.paint) c.paint(c.b, l);
    }
    for (const t of tabBtns) {
      t.b.classList.toggle('on', t.k === cur);
      t.b.firstChild.firstChild.src = face(now(t.k), t.k);
    }
  }
  function pick(kind, val, b) {
    const l = now(),
      was = JSON.stringify(l);
    if (kind === 'bril') l.bril = val === 'met';
    else if (kind === 'body') {
      if (l.body !== val) {
        if (val === 'jongen' && l.style === 'staart') l.style = 'kort';
        if (val === 'meisje' && l.style === 'kort') l.style = 'staart';
      }
      l.body = val;
    } // (a boy starts with short hair, a girl with her ponytail; any style can be picked after)
    else l[kind] = val;
    b.classList.remove('pop');
    void b.offsetWidth;
    b.classList.add('pop');
    if (JSON.stringify(l) === was) {
      o.sfx.click();
      return;
    }
    o.set(l, cur);
    drawMe(true);
    show();
  }
  glass.addEventListener('click', () => {
    view = (view + 1) % VIEWS.length;
    o.sfx.click();
    drawMe(true);
  });
  const close = () => {
    veil.remove();
    removeEventListener('keydown', esc);
    o.sfx.click();
    if (o.done) o.done();
  };
  const esc = e => {
    if (e.key === 'Escape') close();
  };
  addEventListener('keydown', esc);
  veil.addEventListener('pointerdown', e => {
    if (e.target === veil) close();
  });
  x.onclick = close;
  drawMe(false);
  show();
  document.body.appendChild(veil);
  o.sfx.chime();
  return {
    close,
    refresh: () => {
      drawMe(false);
      show();
    }
  };
}
