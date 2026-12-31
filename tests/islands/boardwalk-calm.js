// Sketches of three calm things for the fair's boardwalk (docs/islands/regenboog-garden.md, "Ideas for the boardwalk"), drawn over the running game, so that place, size and
// evening are the game's own. Nothing of it is in the game. Shot by tests/t-boardwalk-calm.mjs.
import { cutout, paperCanvas, piece, ink, line, eye, E as el, P, S as sm, U as un, C as cap } from '../../game/cut.js';
const O = [155.05, 53.53],
  grain = paperCanvas(512, 7),
  W = 750,
  H = 313;
let glow, g;
const sheet = blend => {
  const c = document.createElement('canvas');
  c.className = 'sketch';
  c.width = W * 2;
  c.height = H * 2;
  c.style.cssText = `position:fixed;left:0;top:0;width:${W}px;height:${H}px;z-index:9999;pointer-events:none;mix-blend-mode:${blend}`;
  document.body.append(c);
  const q = c.getContext('2d');
  q.scale(2, 2);
  return q;
};
/** where a spot of the set is on the screen, and how many points a step is there */
const at = (x, y, z) => {
  const a = window.__p.screenOf(O[0] + x, y, O[1] + z),
    b = window.__p.screenOf(O[0] + x, y + 1, O[1] + z);
  return { x: a[0], y: a[1], k: Math.hypot(a[0] - b[0], a[1] - b[1]) };
};
const light = (x, y, rx, ry, col, o = 1) => {
  glow.save();
  glow.translate(x, y);
  glow.scale(1, ry / rx);
  const q = glow.createRadialGradient(0, 0, 0, 0, 0, rx);
  q.addColorStop(0, col);
  q.addColorStop(1, 'rgba(0,0,0,0)');
  glow.globalAlpha = o;
  glow.fillStyle = q;
  glow.fillRect(-rx, -rx, rx * 2, rx * 2);
  glow.restore();
};
/** a card `w` points wide with its foot (or its middle) at (x, y); `dim` how much of the evening lies on it */
const put = (D, x, y, w, { turn = 0, face = 1, mid = false, dim = 0.12 } = {}) => {
  const im = cutout(D.w, D.h, D.draw, grain, 3, D.rim ?? 4),
    h = (w * D.h) / D.w,
    q = im.getContext('2d');
  q.setTransform(1, 0, 0, 1, 0, 0);
  q.globalCompositeOperation = 'source-atop';
  q.fillStyle = `rgba(60,40,80,${dim})`;
  q.fillRect(0, 0, im.width, im.height);
  g.save();
  g.translate(x, y - (mid ? 0 : h / 2));
  g.rotate(turn);
  g.scale(face, 1);
  g.shadowColor = 'rgba(30,25,45,.35)';
  g.shadowBlur = 4;
  g.shadowOffsetY = 3;
  g.drawImage(im, -w / 2, -h / 2, w, h);
  g.restore();
};

/* ---------- what is drawn ---------- */
const HAND = {
  // the game's own paper hand (rideoff.js)
  w: 62,
  h: 84,
  draw: q => {
    piece(q, '#f6c9a4', sm([[14, 14], [21, 5], [28, 14], [29, 36], [44, 36], [55, 44], [54, 62], [47, 78], [22, 78], [10, 62], [4, 47], [9, 42], [15, 48]]));
    line(q, 'rgba(120,70,50,.35)', 2, [[37, 38], [37, 50]]);
    line(q, 'rgba(120,70,50,.35)', 2, [[46, 41], [45, 52]]);
  }
};
const RAY = {
  w: 170,
  h: 110,
  draw: q => {
    piece(q, '#8f86c9', cap(22, 60, 70, 56, 2.5, 5));
    piece(q, '#a79fdc', sm([[60, 56], [92, 16], [122, 10], [130, 34], [152, 54], [130, 76], [122, 100], [92, 94]]));
    for (const [x, y, r] of [[92, 38, 5], [104, 58, 6], [90, 74, 5], [116, 30, 4], [114, 82, 4]]) ink(q, '#d8fff0', el(x, y, r, r * 0.8));
    eye(q, 136, 46, 3.6);
    eye(q, 136, 64, 3.6);
  }
};
const FISH = {
  w: 120,
  h: 80,
  draw: q => {
    piece(q, '#e9a24b', P([[34, 40], [8, 20], [14, 40], [8, 62]]));
    piece(q, '#f0b860', sm([[28, 40], [52, 18], [84, 18], [108, 40], [84, 60], [52, 60]]));
    ink(q, '#fff0cf', el(62, 50, 24, 7));
    eye(q, 90, 36, 4.4);
  }
};
// (a moth, no butterfly: thick and furry, feathers for feelers, broad wings; at rest they lie over its back like a little cape)
const moth = (a, b, asleep = false) => ({
  w: 150,
  h: 120,
  draw: q => {
    const X = (s, x) => 75 + s * x;
    for (const s of [-1, 1]) {
      piece(q, '#9a7355', sm([[X(s, 5), 36], [X(s, 12), 16], [X(s, 27), 7], [X(s, 27), 18], [X(s, 14), 34]]), 0.5);
      if (asleep) continue;
      piece(q, b, sm([[X(s, 8), 66], [X(s, 42), 68], [X(s, 50), 92], [X(s, 28), 106], [X(s, 8), 90]]));
      piece(q, a, sm([[X(s, 6), 48], [X(s, 34), 34], [X(s, 68), 36], [X(s, 64), 66], [X(s, 36), 80], [X(s, 8), 72]]));
      ink(q, '#fff4e2', el(X(s, 44), 56, 9, 9));
      ink(q, b, el(X(s, 44), 56, 5, 5));
    }
    if (!asleep) piece(q, '#e2c7a2', el(75, 80, 13, 26));
    else
      for (const s of [-1, 1]) {
        piece(q, a, sm([[X(s, 2), 52], [X(s, 24), 56], [X(s, 46), 100], [X(s, 34), 110], [X(s, -4), 106]]));
        ink(q, '#fff4e2', el(X(s, 24), 88, 7, 7));
        ink(q, b, el(X(s, 24), 88, 4, 4));
      }
    piece(q, '#fbf0dc', un(el(75, 58, 25, 13), el(58, 54, 9, 9), el(92, 54, 9, 9)));
    piece(q, '#fbf0dc', el(75, 42, 20, 18));
    for (const s of [-1, 1])
      if (asleep) line(q, '#4b3d3d', 3, [[X(s, 12), 41], [X(s, 8), 45], [X(s, 4), 41]]);
      else eye(q, X(s, 8), 41, 4.2);
  }
});
const MOTHS = [['#e9a9b4', '#c97f95'], ['#e8c27a', '#c98f4a'], ['#b9b0e0', '#8d82c2'], ['#a9cdb8', '#74a58f'], ['#f0cfb0', '#d39a78']];
/** the lanterns for the water: each folded in a shape of its own on the same little tray */
const tray = q => piece(q, '#b98a5c', P([[22, 104], [108, 104], [98, 118], [32, 118]]));
const LANTERN = {
  tulip: q => {
    piece(q, '#e88fa6', P([[40, 104], [30, 56], [46, 34], [65, 58], [84, 34], [100, 56], [90, 104]]));
    piece(q, '#ffd9a0', P([[50, 104], [46, 70], [65, 46], [84, 70], [80, 104]]));
  },
  house: q => {
    piece(q, '#ffe0a3', P([[36, 104], [36, 58], [94, 58], [94, 104]]));
    piece(q, '#d8765f', P([[26, 60], [65, 24], [104, 60]]));
    ink(q, '#fff6dc', P([[46, 70], [60, 70], [60, 88], [46, 88]]));
    ink(q, '#fff6dc', P([[70, 70], [84, 70], [84, 88], [70, 88]]));
  },
  duck: q => {
    piece(q, '#f3c95f', sm([[26, 76], [46, 72], [66, 78], [96, 74], [102, 96], [84, 106], [44, 106]]));
    piece(q, '#ffe39a', el(82, 54, 21, 20));
    piece(q, '#e2803e', P([[100, 50], [118, 58], [100, 64]]), 0.5);
    eye(q, 88, 50, 3.6);
  },
  moon: q => {
    piece(q, '#ffe6a6', sm([[72, 22], [42, 36], [34, 66], [48, 96], [78, 106], [98, 98], [72, 88], [62, 62], [72, 36]]));
    line(q, '#8a6a3a', 2.6, [[46, 62], [50, 66], [55, 63]]);
  },
  fish: q => {
    piece(q, '#7fc3bd', P([[44, 76], [18, 52], [20, 100]]));
    piece(q, '#c9efdf', sm([[36, 76], [62, 48], [94, 50], [112, 76], [92, 102], [60, 102]]));
    eye(q, 94, 70, 4);
  }
};
const lantern = kind => ({ w: 130, h: 124, draw: q => (LANTERN[kind](q), tray(q)) });

/* ---------- the pictures ---------- */
/** light in the water along `pts`, oldest first: small flecks of paper that go out one by one */
const trail = (pts, close = false) => {
  const all = [];
  const n = pts.length;
  for (let i = 0; i < (close ? n : n - 1); i++) {
    const p = j => pts[close ? (j + n) % n : Math.max(0, Math.min(n - 1, j))],
      [a, b, c, d] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
    for (let k = 0; k < 14; k++) {
      const t = k / 14,
        f = m => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t ** 3);
      all.push([f(0), f(1)]);
    }
  }
  all.forEach(([x, y], i) => {
    const age = close ? 1 : 0.25 + (0.75 * i) / all.length,
      s = 0.55 + y / 330,
      r = (m => m - Math.floor(m))(Math.sin(i * 12.99) * 437.5);
    light(x, y, 19 * s, 10 * s, 'rgba(110,255,220,1)', 0.3 * age);
    for (const m of [0, 1, 2]) {
      const q = (v => v - Math.floor(v))(Math.sin((i + 3) * (m + 2) * 7.13) * 911.7);
      if (q > age) continue;
      g.fillStyle = ['#d9fff2', '#9ff2dc', '#fff6d8'][m];
      g.globalAlpha = 0.95;
      g.beginPath();
      g.ellipse(x + (q - 0.5) * 17 * s, y + (r - 0.5 + (m - 1) * 0.5) * 8 * s, (2.6 - m * 0.4) * s, (1.7 - m * 0.2) * s, q * 3, 0, 7);
      g.fill();
    }
    g.globalAlpha = 1;
  });
};
/** the water's line before something that floats */
const ripple = (x, y, w) => {
  g.strokeStyle = '#efe0c2';
  g.lineWidth = 1.1;
  g.beginPath();
  for (let i = 0; i <= 16; i++) g.lineTo(x - w + (i * w) / 8, y + Math.sin(i / 2.5) * 1.4);
  g.stroke();
};
const afloat = (kind, x, z, turn = 0) => {
  const p = at(x, -0.4, z),
    w = p.k * 0.86;
  light(p.x, p.y - w * 0.4, w * 1.5, w * 1.2, 'rgba(255,196,105,1)', 0.75);
  light(p.x, p.y + w * 0.45, w * 0.8, w * 0.35, 'rgba(255,205,120,1)', 0.75);
  put(lantern(kind), p.x, p.y + 3, w, { turn, dim: 0 });
  ripple(p.x, p.y + 3, w * 0.6);
};
const lamp = [-58.76, 11.05];
const PICS = {
  sea1() {
    trail([[36, 246], [96, 262], [150, 232], [120, 196], [76, 212], [110, 246], [190, 236], [236, 196], [206, 158], [160, 164]]);
    put(RAY, 60, 262, 50, { mid: true, turn: 0.1, dim: 0.05 });
    put(HAND, 168, 184, 32, { mid: true, dim: 0, turn: -0.2 });
  },
  sea2() {
    trail([[92, 210], [124, 180], [176, 172], [222, 188], [232, 218], [196, 242], [138, 244], [100, 232]], true);
    light(166, 208, 60, 26, 'rgba(110,255,220,1)', 0.4);
    for (const [x, y] of [[138, 196], [150, 176], [196, 192], [186, 172], [168, 200]]) {
      g.fillStyle = '#d9fff2';
      g.beginPath();
      g.ellipse(x, y, 2.4, 3.4, (x - 166) / 40, 0, 7);
      g.fill();
    }
    put(FISH, 166, 146, 46, { mid: true, turn: -0.45 });
  },
  moth1() {
    const p = at(lamp[0], 0.72, lamp[1]),
      k = p.k;
    light(p.x, p.y, k * 1.1, k, 'rgba(255,205,120,1)', 0.6);
    [[-0.75, -0.25, -0.3], [-0.35, -0.85, 0.2], [0.42, -0.62, 0.35], [0.62, 0.02, -0.2], [-0.62, 0.42, 0.25]].forEach(([dx, dy, turn], i) =>
      put(moth(...MOTHS[i]), p.x + dx * 1.15 * k, p.y + dy * 1.15 * k, k * 0.68, { mid: true, turn })
    );
  },
  moth2() {
    // on whoever stands there: her head, her sister's, the unicorn, and two on the bench's back
    const top = name => {
        const f = window.__p.posOf(name);
        return f && at(f[0] - O[0], { girl: 1.18, zus: 1.36, unicorn: 0.8 }[name] ?? 1.1, f[1] - O[1]);
      },
      k = at(-57, 0.5, 10.6).k;
    [['girl', 0, 0.02], ['zus', 0, 0.02], ['unicorn', 0, 0.3]].forEach(([n, dx, dy], i) => {
      const p = top(n);
      if (p) put(moth(...MOTHS[i], true), p.x + dx * k, p.y + dy * k, k * 0.6, { mid: true, turn: [-0.12, 0.1, -0.3][i] });
    });
    for (const [x, i] of [[-57.45, 3], [-56.6, 4]]) {
      const p = at(x, 0.98, 9.4);
      put(moth(...MOTHS[i], true), p.x, p.y, k * 0.58, { mid: true, turn: x < -57 ? 0.08 : -0.1 });
    }
  },
  float1() {
    afloat('house', -62.6, 9.4, 0.04);
    afloat('duck', -60.9, 11.6, -0.05);
    afloat('tulip', -59.6, 13.7, 0.03);
    stack();
  },
  float2() {
    afloat('fish', -65, 6.6);
    afloat('tulip', -62.4, 7.6, 0.05);
    afloat('house', -64, 10, -0.04);
    afloat('moon', -61.4, 10.9, 0.05);
    afloat('duck', -62.2, 13, -0.05);
    afloat('tulip', -60, 14.2, 0.04);
    const p = at(-63.35, -0.4, 13.1);
    put(FISH, p.x, p.y + 3, p.k * 0.62, {});
    ripple(p.x, p.y + 3, p.k * 0.4);
    stack();
  }
};
/** the lanterns that wait, folded flat, in a low box against the rope */
const stack = () => {
  const p = at(-57.85, 0.05, 15.6);
  put(
    {
      w: 130,
      h: 90,
      draw: q => {
        ['#e88fa6', '#ffe0a3', '#c9efdf', '#f3c95f', '#ffe6a6'].forEach((c, i) => piece(q, c, P([[24 + i * 17, 60], [26 + i * 17, 20 + (i % 2) * 7], [38 + i * 17, 14 + (i % 2) * 7], [44 + i * 17, 60]])));
        piece(q, '#c08d58', P([[12, 46], [118, 46], [112, 82], [18, 82]]));
        ink(q, '#a8763f', P([[14, 62], [116, 62], [116, 65], [14, 65]]));
      }
    },
    p.x,
    p.y,
    p.k * 0.62
  );
};
export function draw(name) {
  document.querySelectorAll('.sketch').forEach(c => c.remove());
  glow = sheet('screen');
  g = sheet('normal');
  PICS[name]();
  return 'ok';
}
/** the look-out's lamps out: their glass and the light on the planks (only in this page, for the picture) */
export function dark() {
  window.__p.gfx().scene.traverse(m => {
    const q = m.material;
    if (!q) return;
    if (q.emissiveIntensity > 1.5 && q.emissive?.getHexString() === 'ffcf86') (q.emissive.set('#000000'), q.color.set('#8b8390'));
    if (q.isMeshBasicMaterial && ['ffcf6b', 'ffe19a'].includes(q.color?.getHexString())) q.opacity = 0;
  });
}
