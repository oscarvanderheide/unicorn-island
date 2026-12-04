// The camera (Oscar, 2026-12-03: "the camera also sounds nice. should be some item we get from a secret island or maybe
// after finishing the story once"). How it goes is Claude's:
//   getting it   the morning after her first whole round (the castle, the flight home, the dream: gear.cycle), a present
//                with a bow stands on the rug in her bedroom. A tap: she walks up, the lid pops off, the camera flies up
//                over her head (gift, gear.js), and it takes its first picture by itself: her, in her room. Saves that
//                have finished a round already find the present the next time she is home
//   the button   a round button bottom left (a little pink camera); a tap is a photo of what is on the screen, no words:
//                a click of the shutter, a white flash, and the print slides out of the button and flies off home
//   the prints   kept with the save (a key of their own, eh-paper-fotos-<save>, the newest twelve, small pictures), so a
//                full browser store can never stop the game itself from being saved
//   the wall     a cork board over Fenna's bed (set-huis.js) with the prints pinned on it, newest first. A tap on it
//                and the prints come up big on a cork sheet; a tap on one shows it over the whole screen
// Nothing counts the photos, and there are no empty places on the board to fill.
import { THREE, paper, card, edgeMat } from './kit.js';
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

/* ---------------- the prints ---------------- */
const MAX = 12,
  PW = 240,
  PH = 180,
  CSS = `
#camera{right:auto;left:calc(env(safe-area-inset-left) + 16px)}
#camera svg{width:40px;height:40px}
body:has(#devbar) #camera{bottom:calc(env(safe-area-inset-bottom) + 52px)}
#camera.nudge{animation:skynudge 1.5s ease-in-out 4}
#camflash{position:fixed;inset:0;background:#fffdf7;opacity:0;pointer-events:none;z-index:6}
.camprint{position:fixed;z-index:7;pointer-events:none;background:#fcf8f1;padding:5px 5px 14px;border-radius:3px;box-shadow:0 4px 10px rgba(0,0,0,.3)}
.camprint img{display:block;width:100%;border-radius:1px}
#photobook{position:fixed;inset:0;z-index:10;background:rgba(40,52,60,.55);display:grid;place-items:center;touch-action:none}
.pb-sheet{position:relative;padding:16px 18px;border-radius:18px;background:#c79a66;box-shadow:inset 0 0 0 7px #9a6e47,0 6px 0 #7a5a3e,0 14px 30px rgba(0,0,0,.35);
  max-width:calc(100vw - 40px);max-height:calc(100vh - 28px);box-sizing:border-box;display:grid;grid-template-columns:repeat(var(--n),var(--w));gap:12px 10px;--w:clamp(70px,min(16vw,28vh),150px)}
.pb-print{position:relative;width:var(--w);border:0;padding:5% 5% 15%;background:#fcf8f1;border-radius:3px;box-shadow:0 3px 6px rgba(0,0,0,.3);cursor:pointer;transform:rotate(var(--r))}
.pb-print img{display:block;width:100%;aspect-ratio:4/3;object-fit:cover}
.pb-print::before{content:'';position:absolute;left:50%;top:-5px;width:12px;height:12px;margin-left:-6px;border-radius:50%;background:var(--pin);box-shadow:0 2px 0 rgba(0,0,0,.25)}
.pb-print.padsel{outline:4px solid #f2c65c;outline-offset:3px}
.pb-big{position:fixed;inset:0;z-index:11;display:grid;place-items:center;background:rgba(30,38,46,.7)}
.pb-big div{background:#fcf8f1;padding:10px 10px 30px;border-radius:4px;box-shadow:0 8px 24px rgba(0,0,0,.4);animation:pbpop .35s cubic-bezier(.3,1.4,.5,1)}
.pb-big img{display:block;height:min(78vh,62vw);aspect-ratio:4/3}
@keyframes pbpop{0%{transform:scale(.4) rotate(-6deg)}100%{transform:none}}
.pb-x{position:absolute;top:-16px;right:-16px;width:46px;height:46px;border-radius:50%;border:0;background:#f3ead8;box-shadow:0 3px 0 #b9a888,0 6px 12px rgba(0,0,0,.25);display:grid;place-items:center;cursor:pointer}
.pb-x svg{width:22px;height:22px}
`;
const PINS = ['#e98f8f', '#f2c65c', '#9ed9cf', '#bba6ea', '#f4a6c4', '#e2803e'];
/** a print's little tilt and pin colour, from its time (the same on the wall and in the sheet, every time) */
const tilt = p => ((p.t % 997) / 997 - 0.5) * 0.12;
const pin = p => PINS[p.t % PINS.length];
let styled = false;
function style() {
  if (styled) return;
  styled = true;
  const st = document.createElement('style');
  st.textContent = CSS;
  document.head.appendChild(st);
}

/** the camera's prints and button. o: { key (null: kept only while the page is open), button, sfx, has() (does she have it), canShoot() (not in a fade or a film) }.
 *  The photo is taken by the frame loop (grab) right after it draws, since the picture is gone from the canvas after that */
export function makePhotos(o) {
  style();
  const { key, button, sfx } = o;
  const read = () => {
    if (!key) return [];
    try {
      const a = JSON.parse(localStorage.getItem(key) || '[]');
      return Array.isArray(a) ? a.filter(p => p && typeof p.d === 'string' && p.d.startsWith('data:image/')) : [];
    } catch (e) {
      return [];
    }
  };
  let list = read(),
    want = false,
    last = -1e9,
    shown = null,
    stamp = 0;
  const watchers = new Set();
  /** written, and read back to be sure; if the browser's store is full, the oldest prints go until it fits */
  const write = () => {
    if (!key) return true;
    for (let n = list.length; n >= 0; n--) {
      const keep = list.slice(list.length - n),
        s = JSON.stringify(keep);
      try {
        localStorage.setItem(key, s);
        if (localStorage.getItem(key) === s) {
          list = keep;
          return true;
        }
      } catch (e) {}
    }
    return false;
  };
  const changed = () => {
    stamp++;
    for (const fn of watchers) fn(list);
  };
  const flash = document.body.appendChild(document.createElement('div'));
  flash.id = 'camflash';
  /** the print slides up out of the button, turns to show itself, and flies off up (home, to the wall) */
  const flyPrint = d => {
    const r =
        button && !button.hidden ? button.getBoundingClientRect() : { left: 16, top: innerHeight - 80, width: 66 },
      el = document.createElement('div'),
      img = new Image(),
      w = Math.min(150, innerWidth * 0.22);
    img.src = d;
    el.className = 'camprint';
    el.style.width = w + 'px';
    el.style.left = r.left + r.width / 2 - w / 2 + 'px';
    el.style.top = r.top - w * 0.4 + 'px';
    el.appendChild(img);
    document.body.appendChild(el);
    const a = el.animate(
      [
        { transform: 'translateY(40px) scale(.3) rotate(0deg)', opacity: 0 },
        { transform: 'translateY(-20px) scale(1) rotate(-5deg)', opacity: 1, offset: 0.25 },
        { transform: 'translateY(-26px) scale(1) rotate(4deg)', opacity: 1, offset: 0.7 },
        { transform: `translate(${innerWidth * 0.3}px, ${-innerHeight}px) scale(.4) rotate(20deg)`, opacity: 0 }
      ],
      { duration: 1700, easing: 'ease-in-out' }
    );
    a.onfinish = () => el.remove();
    setTimeout(() => el.remove(), 2500);
  };
  const api = {
    /** a photo now (the button): false while one is still coming, or a moment after the last one */
    take() {
      if (want || performance.now() - last < 450 || !o.canShoot()) return false;
      want = true;
      return true;
    },
    /** called by the frame loop right after the picture is drawn: the middle of the screen, 4 by 3, small */
    grab(canvas) {
      if (!want) return;
      want = false;
      last = performance.now();
      const W = canvas.width,
        H = canvas.height;
      if (!W || !H) return;
      let cw = W,
        ch = H;
      if (W / H > PW / PH) cw = (H * PW) / PH;
      else ch = (W * PH) / PW;
      const c = document.createElement('canvas');
      c.width = PW;
      c.height = PH;
      const g = c.getContext('2d');
      g.drawImage(canvas, (W - cw) / 2, (H - ch) / 2, cw, ch, 0, 0, PW, PH);
      const d = c.toDataURL('image/jpeg', 0.74);
      sfx.shutter();
      flash.getAnimations().forEach(a => a.cancel());
      flash.animate([{ opacity: 0.95 }, { opacity: 0 }], { duration: 650, easing: 'ease-out' });
      list.push({ d, t: Date.now() });
      if (list.length > MAX) list = list.slice(-MAX);
      write();
      changed();
      flyPrint(d);
    },
    /** where the prints are kept (null: nowhere, a ?set= link) */
    key,
    /** is a photo waiting for the next frame */
    wants: () => want,
    /** the prints, oldest first */
    list: () => list,
    stamp: () => stamp,
    watch(fn) {
      watchers.add(fn);
      fn(list);
    },
    /** the button shows (she has the camera, and nothing hides the buttons); `nudge`: it wiggles a few times to be noticed */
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
    /** a save started afresh: its prints go with it */
    wipe() {
      list = [];
      try {
        if (key) localStorage.removeItem(key);
      } catch (e) {}
      changed();
    }
  };
  if (button)
    button.addEventListener('click', e => {
      e.stopPropagation();
      if (o.has()) api.take();
    });
  return api;
}

/* ---------------- the board on the wall at home ---------------- */
/** a cork board `bw` by `bh` (the set's measure), with the newest prints pinned on it; one canvas, painted again when they
 *  change. Gives back its group (stand it against a wall: it faces +z) */
export function photoBoard(photos, bw = 1.36, bh = 1.0) {
  const g = new THREE.Group();
  g.userData.live = true;
  const PX = 360,
    cw = Math.round(bw * PX),
    ch = Math.round(bh * PX),
    cv = document.createElement('canvas');
  cv.width = cw;
  cv.height = ch;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  // the frame: folded card in the room's wood, the cork a lit picture just in front of it
  const fr = card(
    [
      [-bw / 2 - 0.06, -bh / 2 - 0.06],
      [bw / 2 + 0.06, -bh / 2 - 0.06],
      [bw / 2 + 0.06, bh / 2 + 0.06],
      [-bw / 2 - 0.06, bh / 2 + 0.06]
    ],
    0.04,
    paper('#9a6e47'),
    edgeMat
  );
  g.add(fr);
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(bw, bh),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95, metalness: 0 })
  );
  face.position.z = 0.045;
  face.receiveShadow = true;
  g.add(face);
  const cork = () => {
    const x = cv.getContext('2d');
    x.fillStyle = '#c79a66';
    x.fillRect(0, 0, cw, ch);
    // little specks of cork, the same every time
    let s = 7;
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 900; i++) {
      x.fillStyle = r() < 0.5 ? 'rgba(122,90,62,.35)' : 'rgba(240,214,170,.35)';
      x.fillRect(r() * cw, r() * ch, 1 + r() * 2.5, 1 + r() * 2.5);
    }
    return x;
  };
  let painting = 0;
  const paint = list => {
    const mine = ++painting,
      show = list.slice(-MAX).reverse(),
      imgs = show.map(p => {
        const i = new Image();
        i.src = p.d;
        return i.decode
          ? i.decode().then(
              () => i,
              () => null
            )
          : Promise.resolve(i);
      });
    Promise.all(imgs).then(done => {
      if (mine !== painting) return;
      // as many places as there are prints, so the board is never half empty: one big, then two by two, three by
      // three, four by three
      const n = show.length,
        x = cork(),
        cols = n <= 1 ? 1 : n <= 4 ? 2 : n <= 9 ? 3 : 4,
        rows = Math.max(1, Math.ceil(n / cols)),
        cellW = cw / cols,
        cellH = ch / rows,
        pw = Math.min(cellW * 0.8, (cellH * 0.74) / (PH / PW)),
        ph = pw * (PH / PW);
      show.forEach((p, i) => {
        const im = done[i];
        if (!im) return;
        // (the last row, if it is short, sits in the middle)
        const row = Math.floor(i / cols),
          inRow = Math.min(cols, n - row * cols),
          cx = cw / 2 + ((i % cols) - (inRow - 1) / 2) * cellW,
          cy = row * cellH + cellH / 2 + 2,
          m = pw * 0.05;
        x.save();
        x.translate(cx, cy);
        x.rotate(tilt(p));
        x.shadowColor = 'rgba(60,40,30,.45)';
        x.shadowBlur = 6;
        x.shadowOffsetY = 3;
        x.fillStyle = '#fcf8f1';
        x.fillRect(-pw / 2 - m, -ph / 2 - m, pw + 2 * m, ph + 3.4 * m);
        x.shadowColor = 'transparent';
        x.drawImage(im, -pw / 2, -ph / 2, pw, ph);
        x.fillStyle = pin(p);
        x.beginPath();
        x.arc(0, -ph / 2 - m * 0.2, Math.max(6, pw * 0.05), 0, Math.PI * 2);
        x.fill();
        x.fillStyle = 'rgba(255,255,255,.6)';
        x.beginPath();
        x.arc(-1.8, -ph / 2 - m * 0.2 - 1.8, 2, 0, Math.PI * 2);
        x.fill();
        x.restore();
      });
      tex.needsUpdate = true;
    });
  };
  cork();
  tex.needsUpdate = true;
  photos.watch(paint);
  return g;
}

/** the prints big, on a cork sheet over the game: newest first; a tap on one shows it over the whole screen, a tap again
 *  puts it back; the ✕, a tap beside the sheet or ○ closes. Gives back false if there is nothing to show */
export function openPhotoBook(photos, sfx, done) {
  if (document.getElementById('photobook')) return false;
  style();
  const list = photos.list().slice().reverse();
  const veil = document.createElement('div');
  veil.id = 'photobook';
  veil.className = 'padbook';
  const cols = list.length <= 4 ? Math.max(1, list.length) : list.length <= 8 ? 4 : 6;
  veil.dataset.cols = cols;
  const sheet = document.createElement('div');
  sheet.className = 'pb-sheet';
  sheet.style.setProperty('--n', cols);
  if (list.length > 8) sheet.style.setProperty('--w', 'clamp(60px,min(12.5vw,25vh),130px)');
  veil.appendChild(sheet);
  const close = () => {
    veil.remove();
    sfx.click();
    if (done) done();
  };
  for (const p of list) {
    const b = document.createElement('button');
    b.className = 'pb-print padcard';
    b.style.setProperty('--r', tilt(p) * 57 + 'deg');
    b.style.setProperty('--pin', pin(p));
    const im = new Image();
    im.src = p.d;
    b.appendChild(im);
    b.addEventListener('click', e => {
      e.stopPropagation();
      sfx.click();
      const big = document.createElement('div');
      big.className = 'pb-big';
      const card = document.createElement('div'),
        bi = new Image();
      bi.src = p.d;
      card.appendChild(bi);
      big.appendChild(card);
      big.addEventListener('click', ev => {
        ev.stopPropagation();
        big.remove();
      });
      veil.appendChild(big);
    });
    sheet.appendChild(b);
  }
  const x = document.createElement('button');
  x.className = 'pb-x shop-x';
  x.innerHTML =
    '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="#7a5a3e" stroke-width="3.4" stroke-linecap="round"/></svg>';
  x.addEventListener('click', e => {
    e.stopPropagation();
    const big = veil.querySelector('.pb-big');
    if (big) big.remove();
    else close();
  });
  sheet.appendChild(x);
  veil.addEventListener('click', e => {
    if (e.target === veil) close();
  });
  document.body.appendChild(veil);
  sfx.chime();
  return true;
}
