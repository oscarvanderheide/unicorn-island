// The clothes shop's counter (Oscar: "the washline with clothes to buy is a cute idea but its really difficult for my kids
// to understand. we really need a shop with a vendor"). At the counter a big paper sheet opens over the game, as the
// pixel game's shop did: on the left a mirror with her in it, on the right a card for every thing to wear. No words: under each card
// its price, a coin and a number (bright when she has enough), the cheapest first.
//   a tap on a card   not hers yet and enough coins: the coins fly from her row to the card, and she has it on at once
//                     not enough: the card wobbles and the missing coins blink
//                     hers already: on, or off again (a little heart on the card says it is hers)
//   the three tabs    (Oscar 2026-12-20: "some more outfits ... maybe we need like a second screen with outfits") beside
//                     the mirror, pictures only: clothes (dresses and animal suits), things for her head, and things to
//                     hold or to wear round her neck or on her back. A tap turns the page of cards
//   closing           the round ✕, a tap beside the sheet, Escape, or ○ on the controller (paper.js readPad: .padbook)
import { cutout, drawKid } from './figures.js';
import { drawWearIcon } from './kids.js';
import { PAPER } from './kit.js';

/** the sheet's pages: clothes, things for her head, things to hold and to wear round her neck or on her back. `tab` is
 *  the picture on the page's tab; `rewards` are hers from the story and only shown once she has them */
export const PAGES = [
  {
    tab: 'jurkregenboog',
    ids: [
      'onesie',
      'jurkregenboog',
      'jurkgeel',
      'jurkblauw',
      'jurkstip',
      'jurkbloem',
      'jurkster',
      'onesiepoes',
      'onesiekonijn',
      'onesiedraak'
    ],
    rewards: ['verband', 'kerstpak', 'piraat']
  },
  { tab: 'feesthoed', ids: ['kroon', 'strik', 'krans', 'hoed', 'feesthoed', 'muts', 'kattenoren', 'heksenhoed'], rewards: ['pet'] },
  { tab: 'toverstaf', ids: ['ketting', 'sjaal', 'knuffel', 'ballon', 'beer', 'toverstaf', 'vleugels', 'vlinder', 'cape'], rewards: [] }
];
/** the other islands' shops sell clothes of their own, a page each */
const ISLANDS = {
  wei: { tab: 'onesieschaap', ids: ['tuinbroek', 'onesieschaap', 'onesiebij'], rewards: [] },
  regenboog: { tab: 'onesieleeuw', ids: ['taarthoed', 'papierjurk', 'onesieleeuw'], rewards: [] },
  bos: { tab: 'onesievos', ids: ['bladerjurk', 'kabouterjurk', 'onesielieveheer', 'onesiebeer', 'onesievos'], rewards: [] },
  strand: { tab: 'onesiehaai', ids: ['zwempak', 'kwaljurk', 'onesiehaai'], rewards: [] }
};
/** the pages in the shop of `island`: what it sells, and then together what is hers already from everywhere else, to put on (twelve to a page) */
const pagesOf = (island, owns) => {
  const sold = ISLANDS[island] ? [ISLANDS[island]] : PAGES,
    all = [...PAGES, ...Object.values(ISLANDS)].filter(p => !sold.includes(p)),
    hers = all.flatMap(p => [...p.ids, ...p.rewards]).filter(owns),
    pages = [];
  for (let i = 0; i < hers.length; i += 12) pages.push({ tab: hers[i], ids: [], rewards: hers.slice(i, i + 12) });
  return [...sold, ...pages];
};
/** everything for sale in the village */
export const SHELF = PAGES.flatMap(p => p.ids);
const CSS = `
#shopbook{position:fixed;inset:0;z-index:10;background:rgba(40,52,60,.55);display:grid;place-items:center;touch-action:none}
.shop-sheet{position:relative;display:flex;gap:14px;align-items:stretch;padding:14px;border-radius:22px;background:#f7f1e5;box-shadow:0 6px 0 #d8ccb4,0 14px 30px rgba(0,0,0,.35);
  max-width:calc(100vw - 24px);max-height:calc(100vh - 20px);box-sizing:border-box}
.shop-mirror{order:-2;flex:0 0 auto;width:clamp(100px,17vw,180px);border-radius:50% / 42%;border:9px solid #c79a66;box-shadow:inset 0 0 0 4px #e8d5b0,0 4px 0 #a97a4e;
  background:radial-gradient(ellipse at 40% 30%,#ffffff,#dcebf0 70%);display:flex;align-items:flex-end;justify-content:center;overflow:hidden}
.shop-mirror img{width:86%;margin-bottom:6%;transform-origin:50% 100%}
.shop-mirror img.hup{animation:shophup .5s cubic-bezier(.3,1.5,.5,1)}
@keyframes shophup{0%{transform:scale(1)}30%{transform:scale(.92,1.1) translateY(-12px)}60%{transform:scale(1.06,.94)}100%{transform:scale(1)}}
.shop-grid{--card:clamp(58px,9.7vw,92px);display:grid;grid-template-columns:repeat(var(--n),var(--card));grid-template-rows:repeat(var(--rows),1fr);gap:8px;align-content:center;justify-content:center;
  width:calc(var(--cols)*(var(--card) + 8px) - 8px)}
/* a small shop's sheet, one row of cards: they are as large as in the village, and the sheet is only as wide as they are */
.shop-sheet.small .shop-grid{grid-template-rows:auto}
.shop-sheet.small .shop-mirror{height:clamp(150px,24vw,230px)}
.shop-tabs{order:-1;flex:0 0 auto;display:flex;flex-direction:column;gap:8px;justify-content:center}
.shop-tab{flex:1 1 0;max-height:92px;width:clamp(42px,6.4vw,60px);border:0;border-radius:14px;background:#eadfca;box-shadow:0 3px 0 #d8ccb4;padding:2px;display:grid;place-items:center;cursor:pointer;opacity:.8}
.shop-tab img{width:100%;aspect-ratio:1}
.shop-tab.on{background:#fffdf7;opacity:1;box-shadow:0 0 0 4px #f4a6c4,0 3px 0 #d8ccb4}
.shop-tab.padsel{box-shadow:0 0 0 4px #f2c65c,0 3px 0 #d8ccb4}
.shop-tab:active{transform:translateY(2px)}
.shop-card{position:relative;border:0;border-radius:14px;background:#fffdf7;box-shadow:0 3px 0 #d8ccb4;padding:4px 2px 6px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;cursor:pointer;min-height:clamp(84px,15vw,128px)}
.shop-card:active{transform:translateY(2px);box-shadow:0 1px 0 #d8ccb4}
.shop-card img.icon{width:82%;aspect-ratio:1}
.shop-card.can{background:#fff6cf;box-shadow:0 0 0 3px #f2c65c,0 3px 0 #d8ccb4}
.shop-card.own{background:#f6eefb}
.shop-card.on{background:#e3f6e6;box-shadow:0 0 0 4px #8fd0a0,0 3px 0 #d8ccb4}
.shop-card.padsel{transform:translateY(-4px) scale(1.06);box-shadow:0 0 0 4px #f4a6c4,0 6px 10px rgba(0,0,0,.2)}
.shop-card.no{animation:shopno .45s ease-in-out}
@keyframes shopno{20%{transform:rotate(-7deg)}50%{transform:rotate(6deg)}80%{transform:rotate(-3deg)}}
.shop-cost{display:flex;align-items:center;justify-content:center;gap:4px;min-height:22px;opacity:.45;filter:saturate(.3)}
.shop-cost.has{opacity:1;filter:none}
.shop-cost img{width:20px;height:20px;filter:drop-shadow(0 1px 1px rgba(0,0,0,.25))}
.shop-cost span{font:800 18px/1 ui-rounded,'SF Pro Rounded',system-ui,sans-serif;color:#9a6a1e}
.shop-card.no .shop-cost{animation:shopblink .3s ease-in-out 3}
@keyframes shopblink{50%{opacity:.9;transform:scale(1.2)}}
.shop-heart{width:20px;height:18px}
.shop-x{position:absolute;top:-14px;right:-14px;width:46px;height:46px;border-radius:50%;border:0;background:#f3ead8;box-shadow:0 3px 0 #b9a888,0 6px 12px rgba(0,0,0,.25);display:grid;place-items:center;cursor:pointer}
.shop-x svg{width:22px;height:22px}
`;
const HEART =
  '<svg class="shop-heart" viewBox="0 0 20 18"><path d="M10 17 2.2 9.4A4.6 4.6 0 0 1 10 3.6a4.6 4.6 0 0 1 7.8 5.8z" fill="#f58db9" stroke="#fffdf7" stroke-width="1.5"/></svg>';
const icons = {};
const drawn = id => cutout(120, 120, g => drawWearIcon(g, id), PAPER, 1).toDataURL();
// (the dress of her own wrapping paper is another one each time she prints)
const iconOf = id => (id === 'papierjurk' ? drawn(id) : icons[id] || (icons[id] = drawn(id)));
let styled = false;

/** o: { island: whose shop, kid(), worn(), owns(id), wearing(id), have(), pay(n, [sx, sy], done) -> bool, buy(id), put(id), coin (an image url), prices, sfx, keeper(how) } */
export function openShop(o) {
  if (document.getElementById('shopbook')) return null;
  if (!styled) {
    styled = true;
    const st = document.createElement('style');
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  const veil = document.createElement('div');
  veil.id = 'shopbook';
  veil.className = 'padbook';
  const sheet = document.createElement('div');
  sheet.className = 'shop-sheet';
  veil.appendChild(sheet);
  const mirror = document.createElement('div');
  mirror.className = 'shop-mirror';
  const me = new Image();
  mirror.appendChild(me);
  sheet.appendChild(mirror);
  const grid = document.createElement('div');
  grid.className = 'shop-grid';
  sheet.appendChild(grid);
  const x = document.createElement('button');
  x.className = 'shop-x';
  x.setAttribute('aria-label', 'dicht');
  x.innerHTML =
    '<svg viewBox="0 0 22 22"><path d="M5 5l12 12M17 5 5 17" stroke="#6b5a4a" stroke-width="3.4" stroke-linecap="round"/></svg>';
  sheet.appendChild(x);
  let busy = false;
  const drawMe = hup => {
    me.src = cutout(200, 276, g => drawKid(g, o.kid(), { view: 'front', wear: o.worn() }), PAPER, 1.5).toDataURL();
    me.className = '';
    if (hup) {
      void me.offsetWidth;
      me.className = 'hup';
    }
  };
  const tabs = document.createElement('div');
  tabs.className = 'shop-tabs';
  sheet.appendChild(tabs);
  let page = 0;
  const make = id => {
    {
      const b = document.createElement('button');
      b.className = 'shop-card padcard';
      b.setAttribute('aria-label', id);
      b.dataset.id = id;
      const ic = new Image();
      ic.className = 'icon';
      ic.src = iconOf(id);
      b.appendChild(ic);
      const cost = document.createElement('div');
      cost.className = 'shop-cost';
      b.appendChild(cost);
      b.onclick = () => {
        if (busy) return;
        if (o.owns(id)) {
          o.put(id);
          o.sfx.cloth();
          drawMe(true);
          show();
          return;
        }
        const r = b.getBoundingClientRect();
        if (
          o.pay(o.prices[id], [r.left + r.width / 2, r.top + r.height * 0.4], () => {
            busy = false;
            o.buy(id);
            o.sfx.chime();
            o.keeper('wave');
            drawMe(true);
            show();
          })
        ) {
          busy = true;
          o.keeper('dress');
          show();
          return;
        }
        o.sfx.peep();
        b.classList.remove('no');
        void b.offsetWidth;
        b.classList.add('no');
      };
      return { id, b, cost };
    }
  };
  // each page's cards, the cheapest first, then what the story gave her
  const PG = pagesOf(o.island, o.owns);
  const pages = PG.map(p =>
    [...p.ids]
      .sort((a, b) => o.prices[a] - o.prices[b])
      .concat(p.rewards.filter(id => o.owns(id)))
      .map(make)
  );
  const cards = pages.flat();
  // (every page in one frame, as wide as the fullest one needs: the sheet does not jump when she turns the page)
  const most = Math.max(...pages.map(p => p.length)),
    cols = Math.min(6, Math.max(3, most));
  sheet.classList.toggle('small', most <= 6);
  grid.style.setProperty('--cols', cols);
  veil.dataset.cols = cols;
  const tabBtns = PG.map((p, i) => {
    const b = document.createElement('button');
    b.className = 'shop-tab padcard';
    b.dataset.page = i;
    const ic = new Image();
    ic.src = iconOf(p.tab);
    b.appendChild(ic);
    b.onclick = () => {
      if (busy || page === i) return;
      o.sfx.page();
      turn(i);
    };
    tabs.appendChild(b);
    return b;
  });
  // (one page: nothing to choose)
  if (PG.length < 2) tabs.style.display = 'none';
  function turn(i) {
    page = i;
    veil.dataset.page = i;
    grid.style.setProperty('--n', Math.min(cols, pages[i].length));
    grid.style.setProperty('--rows', Math.max(1, Math.ceil(most / 6)));
    grid.replaceChildren(...pages[i].map(c => c.b));
    tabBtns.forEach((b, k) => b.classList.toggle('on', k === i));
  }
  function show() {
    const have = o.have();
    for (const { id, b, cost } of cards) {
      const own = o.owns(id),
        on = own && o.wearing(id),
        n = o.prices[id];
      b.classList.toggle('own', own);
      b.classList.toggle('on', on);
      b.classList.toggle('can', !own && have >= n);
      if (own) cost.innerHTML = HEART;
      else {
        const im = new Image();
        im.src = o.coin;
        const t = document.createElement('span');
        t.textContent = n;
        cost.replaceChildren(im, t);
        cost.classList.toggle('has', have >= n);
      } // the price: a coin and a number (Oscar: "the prices should also just be numbers")
    }
  }
  const close = () => {
    veil.remove();
    removeEventListener('keydown', esc);
    o.sfx.page();
    o.keeper('smile');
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
  turn(0);
  show();
  document.body.appendChild(veil);
  o.sfx.chime();
  o.keeper('wave');
  return {
    close,
    turn,
    /** bring the page with this thing on it to the front (tests) */
    find: id => turn(Math.max(0, pages.findIndex(p => p.some(c => c.id === id)))),
    refresh: () => {
      drawMe(false);
      show();
    }
  };
}
