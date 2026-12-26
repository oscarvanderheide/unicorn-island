// What the surprise of the fair is made of (the film itself: fair-fairy.js give; the street: fair-street.js reveal).
//   darkness  a dark sheet over the picture, with pairs of eyes on it. Lights make holes in it: round, soft and warm
//   sweep     a glued group of which only a part shows: all of it up to some place. With the blank street and the coloured one,
//             each showing what the other does not, the colour walks down the street house by house; without one draw more
import { THREE } from './kit.js';

const BLACK = '23,19,28';

export function darkness(S) {
  const el = document.body.appendChild(document.createElement('div')),
    sheet = el.appendChild(document.createElement('canvas')),
    g = sheet.getContext('2d'),
    pairs = [];
  el.style.cssText = 'position:fixed;inset:0;visibility:hidden;pointer-events:none;z-index:4;overflow:hidden;';
  sheet.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;';
  const svg = (w, h, box, inner) => {
    const d = document.createElement('div');
    d.style.cssText = 'position:absolute;display:none;transform:translate(-50%,-50%);transition:none;';
    d.innerHTML = `<svg width="${w}" height="${h}" viewBox="${box}" style="display:block">${inner}</svg>`;
    el.append(d);
    return d;
  };
  const make = () => {
    const d = svg(
        44,
        30,
        '-22 -15 44 30',
        '<g fill="#fbf8f0"><ellipse cx="-9.5" rx="7.4" ry="10"/><ellipse cx="9.5" rx="7.4" ry="10"/></g><g fill="#2c2433"><circle r="3.9"/><circle r="3.9"/></g>'
      ),
      [white, dots] = d.querySelectorAll('g');
    return { d, white, dots };
  };
  // the little light that goes from lamp to lamp: a burst cut out of yellow paper, and a few snippets behind it
  const burst = (n, a, b) => Array.from({ length: n * 2 }, (_, i) => [Math.sin((i / n) * Math.PI) * (i % 2 ? b : a), -Math.cos((i / n) * Math.PI) * (i % 2 ? b : a)].map(v => v.toFixed(1)).join(',')).join(' ');
  const spark = svg(48, 48, '-24 -24 48 48', `<polygon points="${burst(8, 22, 11)}" fill="#fff6dc"/><polygon points="${burst(8, 17, 8.6)}" fill="#ffd257"/><circle r="5.5" fill="#fff2b8"/>`),
    tail = [0, 1, 2, 3].map(i => svg(16, 16, '-8 -8 16 16', `<polygon points="${burst(4, 7, 3)}" fill="${['#ffd257', '#f7a8bd', '#ffe9a8', '#8fc3e0'][i]}"/>`));
  const past = [];
  const put = (d, x, y, k, turn = 0) => {
    d.style.display = k > 0.02 ? 'block' : 'none';
    d.style.left = x + 'px';
    d.style.top = y + 'px';
    d.style.transform = `translate(-50%,-50%) rotate(${turn}rad) scale(${k})`;
  };
  return {
    /** `k` how dark (0 .. 1); `list`: where eyes are open, [x, y, z, size] in the world, null for a pair that is still shut;
     *  `look`: [x, y] where they look, or a place in the world [x, y, z]; `t` for their blinking;
     *  `holes`: lights, [x, y, z, how far it shines, how bright 0 .. 1] in the world; `at`: the little light, [x, y, z, size], or null */
    show(k, list = [], look = [0, 0], t = 0, holes = [], at = null) {
      const on = k > 0.004 || list.some(Boolean) || at;
      el.style.visibility = on ? 'visible' : 'hidden';
      if (!on) {
        past.length = 0;
        return;
      }
      const big = Math.min(innerWidth, innerHeight * 2) / 640,
        W = 420,
        H = Math.round((W * innerHeight) / innerWidth),
        s = W / innerWidth;
      if (sheet.width !== W || sheet.height !== H) [sheet.width, sheet.height] = [W, H];
      g.globalCompositeOperation = 'source-over';
      g.clearRect(0, 0, W, H);
      g.fillStyle = `rgba(${BLACK},${k})`;
      g.fillRect(0, 0, W, H);
      const pools = holes
        .filter(h => h[4] > 0.01)
        .map(([x, y, z, r, b]) => {
          const [px, py] = S.onScreen(x, y, z),
            [qx] = S.onScreen(x + r, y, z);
          return [px * s, py * s, Math.max(4, Math.abs(qx - px) * s), b];
        });
      const pool = ([x, y, r], a, b, c) => {
        const q = g.createRadialGradient(x, y, 0, x, y, r);
        q.addColorStop(0, a);
        q.addColorStop(0.45, b);
        q.addColorStop(1, c);
        g.fillStyle = q;
        g.fillRect(x - r, y - r, r * 2, r * 2);
      };
      g.globalCompositeOperation = 'destination-out';
      for (const p of pools) pool(p, `rgba(0,0,0,${p[3]})`, `rgba(0,0,0,${p[3] * 0.72})`, 'rgba(0,0,0,0)');
      g.globalCompositeOperation = 'source-over';
      for (const p of pools) pool(p, `rgba(255,196,92,${0.2 * p[3] * k})`, `rgba(255,170,80,${0.1 * p[3] * k})`, 'rgba(255,170,80,0)');
      while (pairs.length < list.length) pairs.push(make());
      const to = look.length > 2 ? S.onScreen(...look) : null;
      pairs.forEach((p, i) => {
        const q = list[i];
        p.d.style.display = q ? 'block' : 'none';
        if (!q) return;
        const [x, y] = S.onScreen(...q),
          // (each blinks in its own time)
          b = (t * 0.55 + i * 0.37) % 1.3,
          shut = b < 0.07 ? 0.12 : 1;
        let [lx, ly] = look;
        if (to) {
          const d = Math.hypot(to[0] - x, to[1] - y);
          [lx, ly] = d < 12 ? [0, 0] : [(to[0] - x) / d, (to[1] - y) / d];
        }
        p.d.style.left = Math.max(26, Math.min(innerWidth - 26, x)) + 'px';
        p.d.style.top = Math.max(24, Math.min(innerHeight - 24, y)) + 'px';
        p.d.style.transform = `translate(-50%,-50%) scale(${big * (q[3] || 1) * (i < 2 ? 1.1 : 0.85 + (i % 3) * 0.13)})`;
        p.white.setAttribute('transform', `scale(1 ${shut})`);
        [...p.dots.children].forEach((c, j) => {
          c.setAttribute('cx', (j ? 9.5 : -9.5) + lx * 2.8);
          c.setAttribute('cy', ly * 4.4);
          c.setAttribute('r', shut < 1 ? 0 : 3.9);
        });
      });
      if (at) {
        const [x, y] = S.onScreen(at[0], at[1], at[2]);
        past.unshift([x, y]);
        past.length = Math.min(past.length, 26);
        put(spark, x, y, big * (at[3] ?? 1), t * 2.2);
        tail.forEach((d, i) => {
          const q = past[Math.min(past.length - 1, 5 + i * 6)];
          put(d, q[0], q[1] + i * 1.5, Math.hypot(q[0] - x, q[1] - y) > 6 ? big * (1 - i * 0.18) * (at[3] ?? 1) : 0, t * 5 + i);
        });
      } else {
        past.length = 0;
        for (const d of [spark, ...tail]) d.style.display = 'none';
      }
    }
  };
}

/** `group` is glued (S.glue). `key(x, z, lit)` says when a piece of it comes, from the middle of each of its triangles in the group's own
 *  measure; `lit`: it is a lamp or a window that shines. The result: show(lamps, rest) shows the lamps and windows up to `lamps`
 *  and all else up to `rest`; hide(rest) shows only what comes after `rest`; whole() all of it, as if nothing had been */
export function sweep(group, key) {
  const meshes = [];
  const sort = () => {
    for (const o of group.children) {
      if (o.name !== 'baked') continue;
      for (const m of o.children) {
        const P = m.geometry.attributes.position,
          n = P.count / 3,
          lit = !!m.material.emissive && m.material.emissive.getHex() !== 0,
          when = new Float32Array(n),
          order = new Uint32Array(n);
        for (let i = 0; i < n; i++) {
          order[i] = i;
          const a = i * 3;
          when[i] = key((P.getX(a) + P.getX(a + 1) + P.getX(a + 2)) / 3, (P.getZ(a) + P.getZ(a + 1) + P.getZ(a + 2)) / 3, lit);
        }
        order.sort((a, b) => when[a] - when[b]);
        const index = new Uint32Array(n * 3);
        for (let i = 0; i < n; i++) index.set([order[i] * 3, order[i] * 3 + 1, order[i] * 3 + 2], i * 3);
        m.geometry.setIndex(new THREE.BufferAttribute(index, 1));
        meshes.push({ m, lit, at: Float32Array.from(order, i => when[i]) });
      }
    }
  };
  /** how many of them have come at `k` */
  const upTo = (at, k) => {
    let a = 0,
      b = at.length;
    while (a < b) {
      const c = (a + b) >> 1;
      if (at[c] <= k) a = c + 1;
      else b = c;
    }
    return a * 3;
  };
  const only = (m, from, to) => {
    m.geometry.setDrawRange(from, to - from);
    m.visible = to > from;
  };
  return {
    show(lamps, rest) {
      if (!meshes.length) sort();
      for (const q of meshes) only(q.m, 0, upTo(q.at, q.lit ? lamps : rest));
    },
    hide(rest) {
      if (!meshes.length) sort();
      for (const q of meshes) only(q.m, upTo(q.at, rest), q.at.length * 3);
    },
    whole() {
      for (const q of meshes) only(q.m, 0, Infinity);
    }
  };
}
