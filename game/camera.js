// The camera (Oscar, 2026-12-03: "the camera also sounds nice. should be some item we get from a secret island or maybe
// after finishing the story once"; 2026-12-04: "cant we have like first person view for the camera? ... we should have a
// poto book in the house instead of the pictures on the corkboard ... the present should already be visible when the
// unicorns are bringing the kids to bed. and it should be in like the bottom left corner ... make a small table for the
// photo book"). How it goes is Claude's, within that:
//   getting it   after her first whole round (the castle, the flight home: gear.cycle) a present with a bow stands in the
//                front left corner of her bedroom, there already while the unicorns bring the girls to bed. In the morning
//                a tap: she walks up, the lid pops off, the camera flies up over her head (gift, gear.js), and it shows
//                what it does by itself: the view glides into her eyes, click, and back out
//   the button   a round button bottom left (a little pink camera; □ on the controller). A tap and the view glides into
//                her eyes: first person, a 4 by 3 frame of paper corners, the rest a little dimmed. A finger dragged
//                anywhere turns her head (the stick and arrows too); the big round shutter on the right takes the photo:
//                a click, a white flash, the print slides out and flies off. The ✕ (or the camera button, or ○) and the
//                view glides back out. On a toy (the swing!) her eyes go along with her
//   the prints   kept per save in the browser's database (IndexedDB 'eh-paper-fotos', a small JPEG each, up to 400 a
//                save), never in the save itself, so a full store can never stop the game from being saved
//   the book     a photo album on a little table in the front right corner of the bedroom (set-huis.js). A tap: she
//                walks up and it opens over the game at its newest pages, one print a page; paper arrows (or a swipe)
//                turn the pages; a tap on a print shows it over the whole screen
// Nothing counts the photos.
import { THREE } from './kit.js';
import { P, C, E, S as SH, piece, ink, line } from './cut.js';


/** the camera she holds up: a pink box camera with a big lens, a flash and a red button (faces right like every card) */
export const CAMERA = {
  w: 150,
  h: 124,
  frames: 1,
  size: 0.5,
  thing: true,
  draw(g) {
    const rr = (x0, y0, x1, y1, r) =>
      SH([
        [x0, y0 + r],
        [x0, y0],
        [x0 + r, y0],
        [x1 - r, y0],
        [x1, y0],
        [x1, y0 + r],
        [x1, y1 - r],
        [x1, y1],
        [x1 - r, y1],
        [x0 + r, y1],
        [x0, y1],
        [x0, y1 - r]
      ]);
    // the viewfinder's hump and the red button, under the body's top edge
    piece(g, '#e2d6c1', rr(30, 24, 66, 44, 5));
    piece(g, '#e2803e', rr(104, 26, 122, 42, 4));
    // the body, and a darker band along its bottom
    piece(g, '#f4a6c4', rr(14, 36, 136, 110, 10));
    ink(g, '#e98fb0', rr(14, 92, 136, 110, 8));
    // the flash: a little cream window top right
    piece(g, '#fcf8f1', rr(100, 46, 126, 60, 3), 0.4);
    ink(g, '#f6e9b8', rr(104, 49, 122, 57, 2));
    // the lens: a cream ring, a dark barrel, lilac glass and a glint
    piece(g, '#f4ecdc', E(70, 74, 30, 30));
    piece(g, '#4b3d3d', E(70, 74, 22, 22), 0.5);
    piece(g, '#bba6ea', E(70, 74, 14, 14), 0.3);
    ink(g, '#fcf8f1', E(64, 68, 5, 4, -0.6));
    ink(g, 'rgba(252,248,241,.6)', E(76, 81, 2.4, 2));
  }
};

/** the present on the rug: frame 0 wrapped (lilac paper, a mustard ribbon and bow), frame 1 its lid popped off to the side */
export const PRESENT = {
  w: 170,
  h: 170,
  frames: 2,
  size: 0.6,
  thing: true,
  draw(g, f) {
    // the box
    piece(
      g,
      '#a993e0',
      P([
        [30, 82],
        [140, 82],
        [140, 158],
        [30, 158]
      ])
    );
    ink(
      g,
      '#bba6ea',
      P([
        [30, 82],
        [116, 82],
        [116, 158],
        [30, 158]
      ])
    );
    piece(
      g,
      '#e6b748',
      P([
        [76, 82],
        [94, 82],
        [94, 158],
        [76, 158]
      ]),
      0.4
    );
    if (f === 1) {
      // open: the inside dark at the top, and a few stars of paper still in the air over it
      ink(
        g,
        '#6f5aa8',
        P([
          [34, 82],
          [136, 82],
          [132, 90],
          [38, 90]
        ])
      );
      piece(
        g,
        '#f2c65c',
        SH([
          [60, 64],
          [66, 52],
          [70, 66],
          [62, 72]
        ]),
        0.3
      );
      piece(
        g,
        '#f4a6c4',
        SH([
          [100, 58],
          [108, 48],
          [110, 62],
          [102, 66]
        ]),
        0.3
      );
      // the lid, off to the left and tipped, with its bow
      g.save();
      g.translate(40, 52);
      g.rotate(-0.55);
      piece(
        g,
        '#bba6ea',
        P([
          [-30, -8],
          [34, -8],
          [34, 12],
          [-30, 12]
        ])
      );
      piece(
        g,
        '#e6b748',
        P([
          [-6, -8],
          [10, -8],
          [10, 12],
          [-6, 12]
        ]),
        0.4
      );
      piece(g, '#e6b748', E(-6, -18, 12, 8, -0.5));
      piece(g, '#e6b748', E(12, -18, 12, 8, 0.5));
      piece(g, '#cf9c35', E(2, -12, 6, 5), 0.4);
      g.restore();
      return;
    }
    // the lid
    piece(
      g,
      '#bba6ea',
      P([
        [22, 64],
        [148, 64],
        [148, 86],
        [22, 86]
      ])
    );
    ink(
      g,
      '#cbbaf0',
      P([
        [22, 64],
        [124, 64],
        [124, 86],
        [22, 86]
      ])
    );
    piece(
      g,
      '#e6b748',
      P([
        [76, 64],
        [94, 64],
        [94, 86],
        [76, 86]
      ]),
      0.4
    );
    // the bow: two loops, two tails, a knot
    piece(g, '#cf9c35', C(84, 62, 66, 46, 5, 3));
    piece(g, '#cf9c35', C(86, 62, 104, 46, 5, 3));
    piece(g, '#e6b748', E(64, 50, 20, 13, -0.45));
    piece(g, '#e6b748', E(106, 50, 20, 13, 0.45));
    ink(g, '#cf9c35', E(66, 51, 9, 5, -0.45));
    ink(g, '#cf9c35', E(104, 51, 9, 5, 0.45));
    piece(g, '#f2c65c', E(85, 60, 10, 9), 0.5);
    line(g, 'rgba(255,255,255,.45)', 3, [
      [40, 100],
      [40, 140]
    ]);
  }
};

/** the photo album on the little table: standing up, a pink cloth cover with a darker spine, a photo glued on the front, the
 *  cream page edges, a red ribbon to mark the page */
export const PHOTOBOOK = {
  w: 130,
  h: 140,
  frames: 1,
  size: 0.44,
  thing: true,
  draw(g) {
    // the pages' edges, behind the cover on the right, and the ribbon hanging out at the bottom
    piece(g, '#fcf8f1', P([[30, 22], [114, 26], [114, 124], [30, 126]]), 0.4);
    line(g, '#e2d6c1', 1.4, [[108, 30], [108, 120]]);
    line(g, '#e2d6c1', 1.4, [[103, 30], [103, 121]]);
    piece(g, '#e98f8f', C(70, 118, 76, 132, 3.5, 3), 0.3);
    // the cover and its spine
    piece(g, '#f4a6c4', P([[16, 16], [104, 20], [104, 122], [16, 126]]));
    ink(g, '#e98fb0', P([[16, 16], [30, 17], [30, 125], [16, 126]]));
    line(g, '#d97aa0', 2, [[30, 19], [30, 123]]);
    // the photo on the front: a cream print with a little hill, a sun and the sky
    piece(g, '#fcf8f1', P([[42, 36], [92, 38], [92, 84], [42, 84]]), 0.5);
    ink(g, '#9fcfd8', P([[47, 41], [87, 43], [87, 72], [47, 72]]));
    ink(g, '#9ed9cf', SH([[47, 72], [47, 62], [62, 56], [76, 62], [87, 60], [87, 72]]));
    ink(g, '#f2c65c', E(78, 50, 5, 5));
    // a heart under it
    piece(
      g,
      '#e6b748',
      SH([[67, 112], [56, 101], [57, 94], [63, 92], [67, 97], [71, 92], [77, 94], [78, 101]]),
      0.4
    );
  }
};

/* ---------------- the prints, kept in the browser's database ---------------- */
const MAX = 400,
  PW = 320,
  PH = 240,
  DB = 'eh-paper-fotos',
  ST = 'prints';
let dbP = null;
/** the database (null where the browser has none, or refuses it: then the prints live only while the page is open) */
function db() {
  if (dbP) return dbP;
  dbP = new Promise(res => {
    try {
      const r = indexedDB.open(DB, 1);
      r.onupgradeneeded = () => {
        const s = r.result.createObjectStore(ST, { keyPath: 'id', autoIncrement: true });
        s.createIndex('slot', 'slot');
      };
      r.onsuccess = () => res(r.result);
      r.onerror = () => res(null);
      r.onblocked = () => res(null);
    } catch (e) {
      res(null);
    }
  });
  return dbP;
}
/** one transaction on the prints; resolves when it is done (or failed) */
async function tx(mode, fn) {
  const d = await db();
  if (!d) return null;
  return new Promise(res => {
    try {
      const t = d.transaction(ST, mode);
      const out = fn(t.objectStore(ST));
      t.oncomplete = () => res(out && 'result' in out ? out.result : true);
      t.onerror = t.onabort = () => res(null);
    } catch (e) {
      res(null);
    }
  });
}
/** every print of a save, oldest first */
const readSlot = slot => tx('readonly', s => s.index('slot').getAll(slot));
/** throw away every print of a save (a save wiped) */
export function wipePrints(slot) {
  return tx('readwrite', s => {
    const c = s.index('slot').openKeyCursor(IDBKeyRange.only(slot));
    c.onsuccess = () => {
      const k = c.result;
      if (!k) return;
      s.delete(k.primaryKey);
      k.continue();
    };
  });
}
const toBlob = d =>
  fetch(d)
    .then(r => r.blob())
    .catch(() => null);

const CSS = `
#camera{right:auto;left:calc(env(safe-area-inset-left) + 16px)}
#camera svg{width:40px;height:40px}
body:has(#devbar) #camera{bottom:calc(env(safe-area-inset-bottom) + 52px)}
#camera.nudge{animation:skynudge 1.5s ease-in-out 4}
body.vf .btn,body.vf #coins,body.vf #devbar{opacity:0!important;pointer-events:none!important}
#camflash{position:fixed;inset:0;background:#fffdf7;opacity:0;pointer-events:none;z-index:9}
.camprint{position:fixed;z-index:9;pointer-events:none;background:#fcf8f1;padding:5px 5px 14px;border-radius:3px;box-shadow:0 4px 10px rgba(0,0,0,.3)}
.camprint img{display:block;width:100%;border-radius:1px}
#vf{position:fixed;inset:0;z-index:5;touch-action:none;cursor:grab;opacity:0;transition:opacity .35s}
#vf.in{opacity:1}
#vf .box{position:absolute;box-shadow:0 0 0 200vmax rgba(26,22,34,.38);border-radius:6px;pointer-events:none}
#vf .box i{position:absolute;width:26px;height:26px;border:0 solid #fcf8f1;filter:drop-shadow(0 2px 1px rgba(0,0,0,.35))}
#vf .box i:nth-child(1){left:6px;top:6px;border-width:5px 0 0 5px;border-radius:7px 0 0 0}
#vf .box i:nth-child(2){right:6px;top:6px;border-width:5px 5px 0 0;border-radius:0 7px 0 0}
#vf .box i:nth-child(3){left:6px;bottom:6px;border-width:0 0 5px 5px;border-radius:0 0 0 7px}
#vf .box i:nth-child(4){right:6px;bottom:6px;border-width:0 5px 5px 0;border-radius:0 0 7px 0}
#vf .shoot{position:absolute;right:calc(env(safe-area-inset-right) + 18px);top:50%;width:76px;height:76px;margin-top:-38px;border-radius:50%;border:0;padding:0;cursor:pointer;
  background:#fcf8f1;box-shadow:0 0 0 6px #f4a6c4,0 4px 0 6px #c9789a,0 8px 18px rgba(0,0,0,.35)}
#vf .shoot::after{content:'';position:absolute;inset:12px;border-radius:50%;background:#f4a6c4}
#vf .shoot:active{transform:translateY(3px) scale(.95)}
#vf .vfx{position:absolute;top:calc(env(safe-area-inset-top) + 14px);right:calc(env(safe-area-inset-right) + 14px);width:50px;height:50px;border-radius:50%;border:0;background:#f3ead8;
  box-shadow:0 3px 0 #b9a888,0 6px 12px rgba(0,0,0,.25);display:grid;place-items:center;cursor:pointer}
#vf .vfx svg{width:22px;height:22px}
#photobook{position:fixed;inset:0;z-index:10;background:rgba(40,52,60,.6);display:grid;place-items:center;touch-action:none}
.pbk{position:relative;display:flex;padding:12px;border-radius:16px;background:#f4a6c4;box-shadow:inset 0 0 0 3px #e98fb0,0 6px 0 #c9789a,0 14px 30px rgba(0,0,0,.4);
  --h:min(calc(100vh - 34px),calc((100vw - 150px) * .62))}
.pbk .pg{position:relative;width:calc(var(--h) * .8);height:var(--h);background:#fcf8f1;display:grid;place-items:center;box-sizing:border-box;backface-visibility:hidden}
.pbk .pg.l{border-radius:6px 2px 2px 6px;box-shadow:inset -14px 0 16px -12px rgba(90,60,50,.35);transform-origin:100% 50%}
.pbk .pg.r{border-radius:2px 6px 6px 2px;box-shadow:inset 14px 0 16px -12px rgba(90,60,50,.35);transform-origin:0 50%}
.pbk .shot{position:relative;width:84%;border:0;padding:4% 4% 13%;background:#fffdf7;box-shadow:0 2px 6px rgba(60,40,30,.28);cursor:pointer;transform:rotate(var(--r))}
.pbk .shot img{display:block;width:100%;aspect-ratio:4/3;object-fit:cover}
.pbk .shot b{position:absolute;width:13%;aspect-ratio:1;background:#7a5a3e}
.pbk .shot b:nth-of-type(1){left:-3%;top:-3%;clip-path:polygon(0 0,100% 0,0 100%)}
.pbk .shot b:nth-of-type(2){right:-3%;top:-3%;clip-path:polygon(0 0,100% 0,100% 100%)}
.pbk .shot b:nth-of-type(3){left:-3%;bottom:8%;clip-path:polygon(0 0,0 100%,100% 100%)}
.pbk .shot b:nth-of-type(4){right:-3%;bottom:8%;clip-path:polygon(100% 0,0 100%,100% 100%)}
.pbk .shot.padsel{outline:4px solid #f2c65c;outline-offset:4px}
.pb-turn{position:absolute;top:50%;width:54px;height:54px;margin-top:-27px;border-radius:50%;border:0;background:#f3ead8;box-shadow:0 3px 0 #b9a888,0 6px 12px rgba(0,0,0,.25);display:grid;place-items:center;cursor:pointer}
.pb-turn svg{width:26px;height:26px}
.pb-turn.prev{left:-66px}
.pb-turn.next{right:-66px}
.pb-turn[disabled]{opacity:.35;cursor:default}
.pb-turn.padsel{box-shadow:0 0 0 4px #f2c65c,0 3px 0 #b9a888}
.pb-big{position:fixed;inset:0;z-index:11;display:grid;place-items:center;background:rgba(30,38,46,.7)}
.pb-big div{background:#fcf8f1;padding:10px 10px 30px;border-radius:4px;box-shadow:0 8px 24px rgba(0,0,0,.4);animation:pbpop .35s cubic-bezier(.3,1.4,.5,1)}
.pb-big img{display:block;height:min(78vh,62vw);aspect-ratio:4/3}
@keyframes pbpop{0%{transform:scale(.4) rotate(-6deg)}100%{transform:none}}
.pb-x{position:absolute;top:-16px;right:-16px;width:46px;height:46px;border-radius:50%;border:0;background:#f3ead8;box-shadow:0 3px 0 #b9a888,0 6px 12px rgba(0,0,0,.25);display:grid;place-items:center;cursor:pointer;z-index:2}
.pb-x svg{width:22px;height:22px}
`;
let styled = false;
function style() {
  if (styled) return;
  styled = true;
  const st = document.createElement('style');
  st.textContent = CSS;
  document.head.appendChild(st);
}
const X_SVG =
  '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="#7a5a3e" stroke-width="3.4" stroke-linecap="round"/></svg>';
/** a print's little tilt, from its time (the same every time it is shown) */
const tilt = p => ((p.t % 997) / 997 - 0.5) * 5;

/** where the picture is taken from, in CSS pixels: the frame of the viewfinder, 4 by 3, as big as the screen allows */
export function frameBox() {
  const w = Math.min(innerWidth - 28, ((innerHeight - 24) * 4) / 3),
    h = (w * 3) / 4;
  return { x: (innerWidth - w) / 2, y: (innerHeight - h) / 2, w, h };
}

/** the camera's prints and button. o: { slot (null: kept only while the page is open), button, sfx, has() (does she have
 *  it), canShoot() (not in a fade or a film), toggle() (the button: the viewfinder in or out) }. The photo is taken by the
 *  frame loop (grab) right after it draws, since the picture is gone from the canvas after that */
export function makePhotos(o) {
  style();
  const { slot, button, sfx } = o;
  let list = [],
    want = false,
    last = -1e9,
    shown = null,
    gen = 0,
    loaded = !slot;
  const watchers = new Set();
  const changed = () => {
    for (const fn of watchers) fn(list);
  };
  const keep = r => ({ id: r.id, t: r.t, blob: r.blob, url: URL.createObjectURL(r.blob) });
  // the save's prints from the database; and once, prints kept the old way (a key in localStorage, 2026-12-03) moved in
  const load = async () => {
    const mine = gen,
      old = 'eh-paper-fotos-' + slot;
    let was = null;
    try {
      was = localStorage.getItem(old);
    } catch (e) {}
    if (was) {
      try {
        for (const p of JSON.parse(was) || []) {
          const blob = p && typeof p.d === 'string' ? await toBlob(p.d) : null;
          if (blob) await tx('readwrite', s => s.add({ slot, t: p.t || Date.now(), blob }));
        }
        localStorage.removeItem(old);
      } catch (e) {}
    }
    const rows = (await readSlot(slot)) || [];
    if (mine !== gen) return;
    rows.sort((a, b) => a.t - b.t);
    list = [...rows.map(keep), ...list];
    loaded = true;
    changed();
  };
  if (slot) load();
  const flash = document.body.appendChild(document.createElement('div'));
  flash.id = 'camflash';
  /** the print slides up out of the shutter (or the button), turns to show itself, and flies off up (home, to the book) */
  const flyPrint = (url, from) => {
    const r = from && from.getBoundingClientRect ? from.getBoundingClientRect() : { left: 16, top: innerHeight - 80, width: 66 },
      el = document.createElement('div'),
      img = new Image(),
      w = Math.min(150, innerWidth * 0.22);
    img.src = url;
    el.className = 'camprint';
    el.style.width = w + 'px';
    el.style.left = Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2) + 'px';
    el.style.top = r.top - w * 0.4 + 'px';
    el.appendChild(img);
    document.body.appendChild(el);
    const a = el.animate(
      [
        { transform: 'translateY(40px) scale(.3) rotate(0deg)', opacity: 0 },
        { transform: 'translateY(-20px) scale(1) rotate(-5deg)', opacity: 1, offset: 0.25 },
        { transform: 'translateY(-26px) scale(1) rotate(4deg)', opacity: 1, offset: 0.7 },
        { transform: `translate(${-innerWidth * 0.3}px, ${-innerHeight}px) scale(.4) rotate(-20deg)`, opacity: 0 }
      ],
      { duration: 1700, easing: 'ease-in-out' }
    );
    a.onfinish = () => el.remove();
    setTimeout(() => el.remove(), 2500);
  };
  const api = {
    slot,
    /** a photo with the next frame: false while one is still coming, or a moment after the last one */
    take() {
      if (want || performance.now() - last < 450 || !o.canShoot()) return false;
      want = true;
      return true;
    },
    /** called by the frame loop right after the picture is drawn: the viewfinder's frame, small */
    grab(canvas, from) {
      if (!want) return;
      want = false;
      last = performance.now();
      const W = canvas.width,
        H = canvas.height,
        k = W / (canvas.clientWidth || innerWidth),
        b = frameBox();
      if (!W || !H) return;
      const c = document.createElement('canvas');
      c.width = PW;
      c.height = PH;
      c.getContext('2d').drawImage(canvas, b.x * k, b.y * k, b.w * k, b.h * k, 0, 0, PW, PH);
      sfx.shutter();
      flash.getAnimations().forEach(a => a.cancel());
      flash.animate([{ opacity: 0.95 }, { opacity: 0 }], { duration: 650, easing: 'ease-out' });
      const t = Date.now(),
        p = { t, blob: null, url: c.toDataURL('image/jpeg', 0.8) };
      list.push(p);
      flyPrint(p.url, from);
      changed();
      c.toBlob(
        async blob => {
          if (!blob) return;
          p.blob = blob;
          if (!slot) return;
          const mine = gen,
            id = await tx('readwrite', s => s.add({ slot, t, blob }));
          if (mine !== gen) return;
          p.id = id;
          // the oldest go when there are too many
          while (list.length > MAX) {
            const q = list.shift();
            if (q.id != null) tx('readwrite', s => s.delete(q.id));
          }
          changed();
        },
        'image/jpeg',
        0.8
      );
    },
    /** is a photo waiting for the next frame */
    wants: () => want,
    /** the prints, oldest first: { t, url } */
    list: () => list,
    /** are the save's prints read in yet (and the newest written) */
    settled: () => loaded && list.every(p => p.blob && (!slot || p.id != null)),
    watch(fn) {
      watchers.add(fn);
      fn(list);
    },
    /** the button shows (she has the camera); `nudge`: it wiggles a few times to be noticed */
    show(on) {
      if (button && shown !== on) {
        shown = on;
        button.hidden = !on;
      }
    },
    nudge() {
      if (!button) return;
      button.classList.remove('nudge');
      void button.offsetWidth;
      button.classList.add('nudge');
    },
    /** this save started afresh: its prints go with it */
    wipe() {
      gen++;
      list = [];
      loaded = true;
      if (slot) wipePrints(slot);
      changed();
    }
  };
  if (button)
    button.addEventListener('click', e => {
      e.stopPropagation();
      if (o.has()) o.toggle();
    });
  return api;
}

/* ---------------- first person: the view from her eyes ---------------- */
/** The view glides from the game's camera into her eyes and back (k, 0..1). It moves the game's own camera after the camera
 *  director has placed it, so everything that turns to the camera (every card) turns to her eyes. yaw: which way she
 *  looks round (as the game's camera's yaw: 0 looks north), pitch up and down */
export function makeEye() {
  const e = { on: false, k: 0, yaw: 0, pitch: 0, fov: 56, hid: [] };
  // (a camera of its own to aim: a plain Object3D's lookAt turns its back to the target)
  const dummy = new THREE.Camera(),
    q = new THREE.Quaternion(),
    at = new THREE.Vector3();
  e.open = yaw => {
    if (!e.on && e.k <= 0) {
      e.yaw = yaw;
      e.pitch = -0.06;
    }
    e.on = true;
  };
  e.close = () => {
    e.on = false;
  };
  e.turn = (dyaw, dpitch) => {
    e.yaw += dyaw;
    e.pitch = Math.max(-0.75, Math.min(0.6, e.pitch + dpitch));
  };
  /** after the director: the camera between where it was put and her eyes. `from`: [x, y, z] of her eyes. `base`: the
   *  game's own fov. Gives back how far in the view is (0: not at all) */
  e.apply = (camera, from, base, dt) => {
    e.k = Math.max(0, Math.min(1, e.k + (e.on ? 1 : -1) * dt * 2.2));
    const s = e.k * e.k * (3 - 2 * e.k);
    if (e.k <= 0) {
      if (camera.fov !== base || camera.near !== 0.5) {
        camera.fov = base;
        camera.near = 0.5;
        camera.updateProjectionMatrix();
      }
      return 0;
    }
    dummy.position.set(...from);
    at.set(
      from[0] - Math.sin(e.yaw) * Math.cos(e.pitch),
      from[1] + Math.sin(e.pitch),
      from[2] - Math.cos(e.yaw) * Math.cos(e.pitch)
    );
    dummy.lookAt(at);
    q.copy(dummy.quaternion);
    camera.position.lerp(dummy.position, s);
    camera.quaternion.slerp(q, s);
    camera.fov = base + (e.fov - base) * s;
    camera.near = 0.5 + (0.06 - 0.5) * s;
    camera.updateProjectionMatrix();
    return s;
  };
  return e;
}

/** the viewfinder over the game: the 4 by 3 frame, the shutter, the ✕; a finger dragged turns her head.
 *  o: { shoot(button), close(), turn(dyaw, dpitch) }. Gives back { el, shutter, remove() } */
export function openViewfinder(o) {
  style();
  const el = document.createElement('div');
  el.id = 'vf';
  const box = document.createElement('div');
  box.className = 'box';
  box.innerHTML = '<i></i><i></i><i></i><i></i>';
  const place = () => {
    const b = frameBox();
    Object.assign(box.style, { left: b.x + 'px', top: b.y + 'px', width: b.w + 'px', height: b.h + 'px' });
  };
  place();
  addEventListener('resize', place);
  el.appendChild(box);
  const shutter = document.createElement('button');
  shutter.className = 'shoot';
  shutter.setAttribute('aria-label', 'klik');
  shutter.addEventListener('pointerdown', e => e.stopPropagation());
  shutter.addEventListener('click', e => {
    e.stopPropagation();
    o.shoot(shutter);
  });
  el.appendChild(shutter);
  const x = document.createElement('button');
  x.className = 'vfx';
  x.innerHTML = X_SVG;
  x.addEventListener('pointerdown', e => e.stopPropagation());
  x.addEventListener('click', e => {
    e.stopPropagation();
    o.close();
  });
  el.appendChild(x);
  let drag = null;
  el.addEventListener('pointerdown', e => {
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
    try {
      el.setPointerCapture(e.pointerId);
    } catch (er) {}
  });
  el.addEventListener('pointermove', e => {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    drag.x = e.clientX;
    drag.y = e.clientY;
    // (the world is held and pulled: a finger to the right brings in what is on the left)
    const k = 1.6 / Math.max(innerWidth, innerHeight);
    o.turn(dx * k * 1.4, dy * k);
  });
  const up = e => {
    if (drag && drag.id === e.pointerId) drag = null;
  };
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
  document.body.appendChild(el);
  document.body.classList.add('vf');
  requestAnimationFrame(() => el.classList.add('in'));
  return {
    el,
    shutter,
    remove() {
      removeEventListener('resize', place);
      document.body.classList.remove('vf');
      el.classList.remove('in');
      el.style.pointerEvents = 'none';
      setTimeout(() => el.remove(), 380);
    }
  };
}

/* ---------------- the photo book ---------------- */
/** the album over the game, at its newest pages: one print a page, two pages a spread; the paper arrows, a swipe, or the
 *  arrow keys turn the pages; a tap on a print shows it over the whole screen, a tap again puts it back; the ✕, a tap
 *  beside the book or ○ closes it. Gives back false if it is open already */
export function openPhotoBook(photos, sfx, done) {
  if (document.getElementById('photobook')) return false;
  style();
  const list = photos.list().slice();
  const veil = document.createElement('div');
  veil.id = 'photobook';
  veil.className = 'padbook';
  veil.dataset.cols = 4;
  const book = document.createElement('div');
  book.className = 'pbk';
  veil.appendChild(book);
  const pages = [0, 1].map(i => {
    const pg = document.createElement('div');
    pg.className = 'pg ' + (i ? 'r' : 'l');
    book.appendChild(pg);
    return pg;
  });
  const spreads = Math.max(1, Math.ceil(list.length / 2));
  let at = spreads - 1,
    turning = false;
  const showBig = p => {
    sfx.click();
    const big = document.createElement('div');
    big.className = 'pb-big';
    const card = document.createElement('div'),
      bi = new Image();
    bi.src = p.url;
    card.appendChild(bi);
    big.appendChild(card);
    big.addEventListener('click', ev => {
      ev.stopPropagation();
      big.remove();
    });
    veil.appendChild(big);
  };
  const fill = () => {
    pages.forEach((pg, i) => {
      pg.innerHTML = '';
      const p = list[at * 2 + i];
      if (!p) return;
      const b = document.createElement('button');
      b.className = 'shot padcard';
      b.style.setProperty('--r', tilt(p) + 'deg');
      const im = new Image();
      im.src = p.url;
      b.appendChild(im);
      b.insertAdjacentHTML('beforeend', '<b></b><b></b><b></b><b></b>');
      b.addEventListener('click', e => {
        e.stopPropagation();
        showBig(p);
      });
      pg.appendChild(b);
    });
    prev.disabled = at <= 0;
    next.disabled = at >= spreads - 1;
  };
  /** a page turns over: the one on the side it goes from folds to its edge, the new one unfolds on the other side */
  const turn = d => {
    const to = at + d;
    if (turning || to < 0 || to >= spreads) return;
    turning = true;
    sfx.swish(1.5);
    const [a, b] = d > 0 ? [pages[1], pages[0]] : [pages[0], pages[1]];
    a.animate([{ transform: 'rotateY(0deg)' }, { transform: `rotateY(${d > 0 ? -90 : 90}deg)` }], {
      duration: 170,
      easing: 'ease-in'
    }).onfinish = () => {
      at = to;
      fill();
      b.animate([{ transform: `rotateY(${d > 0 ? 90 : -90}deg)` }, { transform: 'rotateY(0deg)' }], {
        duration: 170,
        easing: 'ease-out'
      }).onfinish = () => {
        turning = false;
      };
    };
  };
  const arrow = (cls, d, path) => {
    const b = document.createElement('button');
    b.className = 'pb-turn padcard ' + cls;
    b.innerHTML = `<svg viewBox="0 0 24 24"><path d="${path}" fill="#c9789a"/></svg>`;
    b.addEventListener('click', e => {
      e.stopPropagation();
      turn(d);
    });
    book.appendChild(b);
    return b;
  };
  const prev = arrow('prev', -1, 'M16 4L6 12l10 8z'),
    next = arrow('next', 1, 'M8 4l10 8-10 8z');
  const close = () => {
    veil.remove();
    removeEventListener('keydown', key);
    sfx.click();
    if (done) done();
  };
  const key = e => {
    if (e.key === 'ArrowLeft') turn(-1);
    else if (e.key === 'ArrowRight') turn(1);
    else if (e.key === 'Escape') close();
  };
  addEventListener('keydown', key);
  // a swipe across the book turns the page
  let sw = null;
  book.addEventListener('pointerdown', e => {
    sw = [e.clientX, e.clientY];
  });
  book.addEventListener('pointerup', e => {
    if (!sw) return;
    const dx = e.clientX - sw[0];
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - sw[1])) turn(dx < 0 ? 1 : -1);
    sw = null;
  });
  const x = document.createElement('button');
  x.className = 'pb-x shop-x';
  x.innerHTML = X_SVG;
  x.addEventListener('click', e => {
    e.stopPropagation();
    const big = veil.querySelector('.pb-big');
    if (big) big.remove();
    else close();
  });
  book.appendChild(x);
  veil.addEventListener('click', e => {
    if (e.target === veil) close();
  });
  fill();
  document.body.appendChild(veil);
  sfx.chime();
  return { turn, at: () => at, spreads };
}
