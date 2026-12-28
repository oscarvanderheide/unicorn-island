// The title: every letter is folded from a strip of coloured paper, pale on its other side. At first the strips hang straight
// down the screen; then they fold themselves, letter after letter, into UNICORN ISLAND.
// A letter is one or two strips. Of each strip one piece lies still (`root`, two points) and the paper goes on past its ends:
// `on` past the second point, `back` past the first, each a list of the next corners. A corner is a real fold: the crease runs
// along the sum of the two directions, and all that comes after it flips over, so every other piece shows the pale side.
// A plain script and only transforms, each one animation from the first paint to the end with its wait inside it: Safari then
// runs them all by itself while the page is busy building the world (with a delay it starts each from the page, and they stuck).
(() => {
  const W = 21, // how wide a strip is; a letter is 100 high
    // the middle of a strip along the left, the top and the bottom of a letter
    L = 11,
    T = 11,
    B = 89;
  // [width of the letter, its strips]
  const GLYPHS = {
    U: [72, [{ root: [[L, 0], [L, B]], on: [[61, B], [61, 0]] }]],
    N: [78, [{ root: [[L, 100], [L, T]], on: [[67, B], [67, 0]] }]],
    I: [22, [{ root: [[L, 0], [L, 100]], on: [[L, 62]] }]],
    C: [66, [{ root: [[L, T], [L, B]], on: [[66, B]], back: [[66, T]] }]],
    O: [76, [{ root: [[L, T], [L, B]], on: [[65, B], [65, 40]], back: [[65, T], [65, 60]] }]],
    R: [72, [{ root: [[L, 0], [L, 100]] }, { root: [[59, T], [59, 54]], on: [[24, 54], [61, 100]], back: [[8, T]], up: 1 }]],
    S: [66, [{ root: [[L, T], [L, 50]], on: [[55, 50], [55, B], [0, B]], back: [[66, T]] }]],
    L: [60, [{ root: [[L, 0], [L, B]], on: [[60, B]] }]],
    A: [84, [{ root: [[12, 100], [42, T]], on: [[72, 100]] }, { root: [[20, 68], [64, 68]], up: 1, slide: 1 }]],
    D: [74, [{ root: [[L, 0], [L, 100]] }, { root: [[63, T], [63, B]], on: [[8, B]], back: [[8, T]], up: 1 }]]
  };
  // each colour with its pale side
  const COLS = [
    ['#f08fb4', '#fbd3e1'],
    ['#f2be4c', '#fbe6b0'],
    ['#6fc6b9', '#cdece6'],
    ['#a98fe4', '#e0d6f7'],
    ['#ec8378', '#f9cfc8']
  ];
  const HANG = 0.75, // seconds the strips hang there first
    NEXT = 0.13, // from one letter to the next
    STEP = 0.34, // from one fold to the next in a strip
    FOLD = 0.62; // how long a fold takes

  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]],
    add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k],
    unit = v => [v[0] / Math.hypot(...v), v[1] / Math.hypot(...v)],
    cross = (a, b) => a[0] * b[1] - a[1] * b[0],
    /** the crease at b, for paper that goes from a to b and on to c (straight across it when it comes all the way back) */
    crease = (a, b, c) => {
      const d = unit(sub(b, a)),
        s = add(d, unit(sub(c, b)));
      return Math.hypot(...s) < 0.01 ? [-d[1], d[0]] : unit(s);
    },
    mirror = (q, [p, d]) => {
      const v = sub(q, p),
        k = 2 * (v[0] * d[0] + v[1] * d[1]);
      return [p[0] + k * d[0] - v[0], p[1] + k * d[1] - v[1]];
    },
    /** the part of `poly` on that side of the line [p, d] where `keep` is */
    cut = (poly, [p, d], keep) => {
      const s = Math.sign(cross(d, sub(keep, p))) || 1,
        out = [];
      poly.forEach((a, i) => {
        const b = poly[(i + 1) % poly.length],
          u = cross(d, sub(a, p)) * s,
          v = cross(d, sub(b, p)) * s;
        if (u >= 0) out.push(a);
        if (u * v < 0) out.push(add(a, sub(b, a), u / (u - v)));
      });
      return out;
    },
    el = (cls, into) => {
      const e = document.createElement('i');
      e.className = cls;
      into.appendChild(e);
      return e;
    },
    e = v => `calc(var(--e)*${v.toFixed(2)})`;

  /** a small tile of paper grain, to lie over any colour: soft specks and a few fibres */
  function grain() {
    const c = document.createElement('canvas'),
      g = c.getContext('2d');
    c.width = c.height = 128;
    let s = 7;
    const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 420; i++) {
      const x = R() * 128,
        y = R() * 128,
        a = R() * 6.3,
        l = i % 6 ? 1 + R() * 3 : 6 + R() * 9;
      g.strokeStyle = R() < 0.5 ? 'rgba(255,255,250,.2)' : 'rgba(110,70,70,.1)';
      g.lineWidth = i % 6 ? 1.3 : 0.9;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + Math.cos(a + 0.7) * l * 0.5, y + Math.sin(a + 0.7) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l);
      g.stroke();
    }
    const url = c.toDataURL();
    c.width = c.height = 0;
    return url;
  }
  /** one flat piece of the strip from a to b, cut off along its creases; `lies` puts its corners where they are in the group g */
  function flat(g, a, b, c1, c2, lies, [col, pale]) {
    const d = unit(sub(b, a)),
      n = [(-d[1] * W) / 2, (d[0] * W) / 2],
      from = c1 ? add(a, d, -W) : a,
      to = c2 ? add(b, d, W) : b,
      mid = add(a, sub(b, a), 0.5);
    let p = [add(from, n), add(to, n), add(to, n, -1), add(from, n, -1)];
    if (c1) p = cut(p, [a, c1], mid);
    if (c2) p = cut(p, [b, c2], mid);
    p = p.map(lies);
    const xs = p.map(q => q[0]),
      ys = p.map(q => q[1]),
      x = Math.min(...xs),
      y = Math.min(...ys),
      w = Math.max(...xs) - x,
      h = Math.max(...ys) - y;
    // (a little shade where it comes out of a fold)
    const A = lies(a),
      D = sub(lies(b), A);
    for (const back of [0, 1]) {
      const f = el('fo-f', g),
        way = Math.atan2(back ? -D[0] : D[0], -D[1]),
        shade = (c, turn) => (c ? `linear-gradient(${(way + turn).toFixed(3)}rad,rgba(96,44,70,.3),rgba(96,44,70,.07) ${e(20)},transparent ${e(38)}),` : ''),
        at = q => ((back ? x + w - q[0] : q[0] - x) / w) * 100;
      f.style.cssText =
        `left:${e(x)};top:${e(y)};width:${e(w)};height:${e(h)};background:${shade(c1, 0)}${shade(c2, Math.PI)}var(--grain) 0 0/64px ${back ? pale : col};` +
        `clip-path:polygon(${p.map(q => at(q).toFixed(2) + '% ' + (((q[1] - y) / h) * 100).toFixed(2) + '%').join()})` +
        (back ? ';transform:rotateY(180deg)' : '');
    }
  }
  /** the paper past b (it came from a), corner after corner. All that comes after a crease is in that crease's own group and
   *  turns with it. In the group it is written as it lay before the folds: each fold undone again, the last one first */
  function chain(g, a, b, corners, t, cols, jobs) {
    const folds = [];
    corners.forEach((c, i) => {
      const before = q => folds.reduceRight(mirror, q),
        cr = crease(a, b, c),
        p = before(b),
        ax = sub(before(add(b, cr)), p),
        up = i % 2 ? -1 : 1; // (folded over once, its own front looks away)
      folds.push([b, cr]);
      const lies = q => folds.reduceRight(mirror, q),
        next = corners[i + 1];
      g = el('fo-g', g);
      g.style.transformOrigin = `${e(p[0])} ${e(p[1])} ${up}px`;
      flat(g, b, c, cr, next && crease(b, c, next), lies, cols);
      // (towards whoever looks at it)
      jobs.push({ g, ax, turn: Math.sign(cross(ax, sub(lies(c), p))) * up * 180, t: t + i * STEP });
      a = b;
      b = c;
    });
  }

  /** puts the title in `host`; gives back its element, with `seconds`, how long the folding takes, and `anims` */
  window.foldTitle = host => {
    const title = document.createElement('div'),
      jobs = [];
    title.className = 'op-title';
    title.style.setProperty('--grain', `url(${grain()})`);
    title.setAttribute('role', 'img');
    title.setAttribute('aria-label', 'Unicorn Island');
    let k = 0;
    for (const word of ['UNICORN', 'ISLAND']) {
      const wd = document.createElement('span');
      wd.className = 'op-word';
      title.appendChild(wd);
      for (const ch of word) {
        const [w, strips] = GLYPHS[ch],
          cols = COLS[k % COLS.length],
          box = el('fo-l', wd),
          t = HANG + k++ * NEXT;
        box.style.width = e(w);
        for (const { root, on = [], back = [], up, slide } of strips) {
          const g = el('fo-g', box),
            [a, b] = root;
          if (up) g.style.transform = 'translateZ(3px)';
          flat(g, a, b, back.length && crease(b, a, back[0]), on.length && crease(a, b, on[0]), q => q, cols);
          chain(g, a, b, on, t, cols, jobs);
          chain(g, b, a, back, t + (on.length ? STEP * 0.6 : 0), cols, jobs);
          if (slide) {
            g.style.transformOrigin = `${e(a[0])} 0`;
            jobs.push({ g, slide, t: t + STEP });
          }
        }
      }
    }
    host.insertBefore(title, host.firstChild);
    const all = Math.max(...jobs.map(j => j.t)) + FOLD + 0.05;
    title.seconds = all;
    title.anims = jobs.map(({ g, ax, turn, t, slide }) => {
      const at = v => (slide ? `translateZ(3px) scaleX(${v})` : `rotate3d(${ax[0].toFixed(4)},${ax[1].toFixed(4)},0,${turn * v}deg)`);
      if (!g.animate) {
        g.style.transform = at(1);
        return null;
      }
      return g.animate(
        [
          { transform: at(slide ? 0.001 : 0), offset: 0 },
          { transform: at(slide ? 0.001 : 0), offset: t / all, easing: 'cubic-bezier(.5,.05,.5,1)' },
          { transform: at(1), offset: (t + FOLD) / all },
          { transform: at(1), offset: 1 }
        ],
        { duration: all * 1000, fill: 'both' }
      );
    });
    return title;
  };
})();
