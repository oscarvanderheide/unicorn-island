// Oscar's dev mode (?dev, or the older ?test): the story book of paper.js (jump to any part of the story) and, from this
// file, a small readout bottom left of where she is: the island, the nearest named place, her spot, the part of the story.
// A tap on it copies a report to paste into a message to Claude: the same line, plus a link that opens exactly this game
// (?dev&load=...: the save, carried in the link; index.html puts it in the dev save before the game starts).
// Three small buttons beside it (1 2 3) bring one of the girls' own saves into dev mode, to report something from real play
// without touching their game. The 2× button makes her walk (swim, ride, fly) twice as fast, until it is tapped again. It only looks at the stage from outside (window.__p, localStorage), like music.js.
const ASK = new URLSearchParams(location.search);
if (ASK.has('dev') || ASK.has('test')) {
  const KEY = 'eh-paper-save-test',
    store = {
      get: k => {
        try {
          return localStorage.getItem(k);
        } catch {
          return null;
        }
      },
      set: (k, v) => {
        try {
          localStorage.setItem(k, v);
        } catch {}
      }
    };
  const bar = document.createElement('div');
  bar.id = 'devbar';
  bar.style.cssText =
    'position:fixed;left:calc(env(safe-area-inset-left) + 10px);bottom:calc(env(safe-area-inset-bottom) + 8px);z-index:8;display:flex;gap:5px;align-items:center;font:600 11px/1.2 ui-monospace,Menlo,monospace;color:#4a3b30';
  const chip =
    'background:rgba(251,247,238,.88);border:0;border-radius:9px;padding:5px 8px;box-shadow:0 2px 0 #d8c9ad;font:inherit;color:inherit;cursor:pointer';
  const where = document.createElement('button');
  where.style.cssText =
    chip + ';text-align:left;max-width:52vw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis';
  where.setAttribute('aria-label', 'copy where she is');
  bar.appendChild(where);
  for (let n = 1; n <= 3; n++) {
    // a girl's own save, brought into dev mode (her own save is left as it is)
    const b = document.createElement('button');
    b.textContent = n;
    b.style.cssText = chip + ';padding:5px 7px';
    b.title = 'open save ' + n + ' here';
    b.onclick = e => {
      e.stopPropagation();
      const s = store.get('eh-paper-save-' + n);
      if (!s) {
        flash(b, 'empty');
        return;
      }
      store.set(KEY, s);
      location.replace(location.pathname + '?dev');
    };
    bar.appendChild(b);
  }
  // 2×: she gets about twice as fast (Oscar, 2026-12-22: faster testing). Remembered over a reload and a jump in the story
  const FAST = 'eh-paper-dev-fast',
    fast = document.createElement('button');
  fast.id = 'devfast';
  fast.textContent = '2×';
  fast.title = 'walk twice as fast';
  fast.setAttribute('aria-label', 'walk twice as fast');
  const isFast = () => store.get(FAST) === '1';
  const showFast = () => {
    fast.style.cssText = chip + ';padding:5px 9px' + (isFast() ? ';background:#4a3b30;color:#fbf7ee' : '');
    fast.setAttribute('aria-pressed', isFast());
    window.__p?.pace?.(isFast() ? 2 : 1);
  };
  fast.onclick = e => {
    e.stopPropagation();
    store.set(FAST, isFast() ? '0' : '1');
    showFast();
    fast.blur(); // (or the space bar would press it again)
  };
  bar.appendChild(fast);
  showFast();
  for (const ev of ['pointerdown', 'pointerup', 'click']) bar.addEventListener(ev, e => e.stopPropagation());
  document.body.appendChild(bar);

  const nearest = (places, x, z) => {
    let best = null,
      d = Infinity;
    for (const [n, p] of Object.entries(places || {})) {
      const q = Math.hypot(p[0] - x, p[1] - z);
      if (q < d) {
        d = q;
        best = n;
      }
    }
    return best ? [best, d] : ['', 0];
  };
  function state() {
    const p = window.__p;
    if (!p || !p.info) return null;
    const i = p.info(),
      [x, z] = i.girl,
      [place, d] = nearest(p.places(i.set), x, z);
    let sv = null;
    try {
      sv = JSON.parse(store.get(KEY) || 'null');
    } catch {}
    return { set: i.set, place, d, x, z, stage: sv && sv.stage, point: sv && sv.point, sv };
  }
  const line = s =>
    `${s.set} · ${s.d < 1.5 ? 'at' : 'near'} ${s.place || '?'}${s.d >= 1.5 ? ` (${s.d.toFixed(1)})` : ''} · x ${s.x.toFixed(2)} z ${s.z.toFixed(2)}${s.stage ? ' · ' + s.stage : ''}`;
  function flash(el, text) {
    const was = el.textContent;
    el.textContent = text;
    setTimeout(() => {
      el.textContent = was;
    }, 1400);
  }
  let paced = false;
  setInterval(() => {
    // (the game is loaded later than this bar: tell it once it is there)
    if (!paced && window.__p?.pace) {
      paced = true;
      showFast();
    }
    const s = state();
    if (s && where.textContent !== 'copied') where.textContent = line(s);
  }, 500);

  where.onclick = async () => {
    dispatchEvent(new Event('pagehide')); // (paper.js writes the save on this: the report carries this very moment)
    const s = state();
    if (!s) return;
    const sv = s.sv || {};
    sv.where = [+s.x.toFixed(2), +s.z.toFixed(2)];
    const b64 = btoa(unescape(encodeURIComponent(JSON.stringify(sv))))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
    const text = `Unicorn Island: ${line(s)}${s.point ? ` (from the story point "${s.point}")` : ''}\n${location.origin}${location.pathname}?dev&load=${b64}`;
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {}
    if (!ok) {
      const t = document.createElement('textarea');
      t.value = text;
      t.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(t);
      t.select();
      try {
        ok = document.execCommand('copy');
      } catch {}
      t.remove();
    }
    window.__devReport = text; // (for the tests)
    flash(where, ok ? 'copied' : 'could not copy');
  };
}
