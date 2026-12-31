// Ideas for the third outfit of the forest's shop, drawn on the real dolls: nothing of it is in the game (ideas.mjs shows them).
import { piece, ink, line, E, S, C, P, U } from '/game/cut.js';
const RED = '#D8574F', CREAM = '#FBF1E0', DARK = '#4B3D3D', GOLD = '#E6B748';
const within = (g, sh, fn) => { if (!g.colour) return; g.save(); g.beginPath(); sh(g); g.clip(); fn(); g.restore(); };
export const IDEA_SUITS = {
  ladybird: {
    kind: 'idea', c: RED, c2: '#B9443E', belly: '#F3C9B8', btn: DARK,
    own: {
      hoodBehind(g, x, y, r, tilt) {
        const k = r / 41;
        for (const s of tilt ? [0.1, 0.8] : [-1, 1]) { piece(g, DARK, C(x + s * 15 * k, y - 36 * k, x + s * 25 * k, y - 60 * k, 2.8 * k), 0.4); piece(g, DARK, E(x + s * 26 * k, y - 63 * k, 7 * k, 7 * k), 0.5); }
      },
      hood() {},
      headBack(g, x, y, r) { for (const [a, b] of [[-0.45, -0.3], [0.45, -0.3], [0, 0.3]]) ink(g, DARK, E(x + a * r, y + b * r, r * 0.2, r * 0.2)); },
      belly(g, cx, y0, y1, view) {
        const h = y1 - y0;
        for (const [a, b] of view === 'side' ? [[-7, 0.26], [6, 0.52], [-9, 0.8]] : [[-12, 0.24], [12, 0.24], [0, 0.52], [-14, 0.8], [14, 0.8]]) ink(g, DARK, E(cx + a, y0 + h * b, 6.4, 6.4));
      },
      tail() {}
    }
  },
  bear: {
    kind: 'idea', c: '#A87850', c2: '#8D6A48', belly: '#F0DDB4', btn: '#8D6A48',
    own: {
      hoodBehind(g, x, y, r, tilt) {
        const k = r / 41;
        for (const s of tilt ? [-0.75, 0.4] : [-1, 1]) { piece(g, '#A87850', E(x + s * 31 * k, y - 37 * k, 15 * k, 15 * k), 0.7); ink(g, '#F0DDB4', E(x + s * 31 * k, y - 37 * k, 8 * k, 8 * k)); }
      },
      hood() {},
      belly(g, cx, y0, y1, view) { if (view !== 'back') piece(g, '#F0DDB4', E(cx + (view === 'side' ? 8 : 0), (y0 + y1) / 2 + 6, view === 'side' ? 9 : 15, (y1 - y0) * 0.36), 0.3); },
      tail(g, x, y, d) { piece(g, '#8D6A48', E(x - d * 7, y + 5, 9, 9), 0.5); }
    }
  }
};
export const IDEA_DRESSES = {
  toadstool: { cols: [CREAM, '#E6D8BE'], hat: 'toadcap', over() {} },
  gnome: {
    cols: ['#7E9A52', '#5F7A3C'], hat: 'gnomehat',
    over(g, o, cx, view, waist) {
      const y = waist + 3, w = 23;
      piece(g, '#7A5A3E', P([[cx - w, y - 5], [cx + w, y - 5], [cx + w + 1, y + 5], [cx - w - 1, y + 5]]), 0.3);
      if (view !== 'back') piece(g, GOLD, P([[cx - 7, y - 7], [cx + 7, y - 7], [cx + 7, y + 7], [cx - 7, y + 7]]), 0.4);
    }
  }
};
export const IDEA_HATS = {
  toadcap(g, x, y, r, side) {
    const k = r / 41, at = (a, b) => [x + a * k, y + b * k],
      cap = S([at(-62, -16), at(-56, -46), at(-32, -68), at(0, -75), at(32, -68), at(56, -46), at(62, -16), at(32, -22), at(0, -24), at(-32, -22)]);
    piece(g, RED, cap, 1);
    within(g, cap, () => { for (const [a, b, q] of [[-36, -38, 9], [0, -54, 11], [36, -38, 9]]) ink(g, CREAM, E(...at(a, b), q * k, q * k)); });
  },
  gnomehat(g, x, y, r, side) {
    const k = r / 41, top = Math.max(y - 104 * k, 7), at = (a, b) => [x + a * k, y + b * k];
    piece(g, RED, S([at(-46, -14), at(-34, -46), at(-14, -76), [x + 5 * k, top], [x + 13 * k, top + 3], at(22, -72), at(37, -46), at(46, -14), at(22, -23), at(0, -26), at(-22, -23)]), 0.9);
  }
};
