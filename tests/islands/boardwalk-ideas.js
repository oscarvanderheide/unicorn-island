// Rough pictures of what could stand at the end of the fair's boardwalk (docs/islands/regenboog-garden.md), drawn with the game's own
// figures on a plain page: the water balls, the crooked mirrors, the hammer. Two moments of each (tests/t-boardwalk-ideas.mjs).
import { cutout, paperCanvas, piece, ink, E as el, P, U as un, C as cap } from '../../game/cut.js';
import { FIGS } from '../../game/figures.js';
import { drawKid } from '../../game/kids.js';
import { ANIMALS2 } from '../../game/animals2.js';
const grain = paperCanvas(512, 7),
  c = document.body.appendChild(document.createElement('canvas')),
  g = c.getContext('2d'),
  W = 740,
  H = 470,
  U = 88,
  CREAM = '#fff4e2',
  PLUM = '#4a3550';
c.width = W * 2 + 20;
c.height = (H + 20) * 3;
const card = (w, h, draw, s = 2) => cutout(w, h, draw, grain, s, 4);
const kid = (who, how) => ({
  im: card(FIGS[who].w, FIGS[who].h, q => drawKid(q, who, how)),
  h: FIGS[who].size * U,
  w: (FIGS[who].size * U * FIGS[who].w) / FIGS[who].h
});
const beast = (sp, f, size = sp.size) => ({
  im: card(sp.w, sp.h, q => sp.draw(q, f)),
  h: size * U,
  w: (size * U * sp.w) / sp.h
});
/** a figure with its feet at (x, y); `face` -1: the other way round; `turn` about its own middle */
const put = (o, x, y, { face = 1, turn = 0, k = 1 } = {}) => {
  g.save();
  g.translate(x, y - (o.h * k) / 2);
  g.rotate(turn);
  g.scale(face * k, k);
  g.shadowColor = 'rgba(40,30,50,.35)';
  g.shadowBlur = 5;
  g.shadowOffsetY = 3;
  g.drawImage(o.im, -o.w / 2, -o.h / 2, o.w, o.h);
  g.restore();
};
const shade = (x, y, w) => {
  g.fillStyle = 'rgba(40,30,60,.22)';
  g.beginPath();
  g.ellipse(x, y, w, w * 0.22, 0, 0, 7);
  g.fill();
};
/** the sea, and the round end of the boardwalk with its rope and its lamp; `cx`, `cy` its middle, `gap` an opening in the rope to the west */
const place = (cx, cy, { gap = false, rx = 225, ry = 92 } = {}) => {
  g.fillStyle = '#5c93a6';
  g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(255,250,235,.55)';
  g.lineWidth = 2;
  for (let y = 14, n = 0; y < H; y += 22, n++) {
    g.beginPath();
    for (let x = 0; x <= W; x += 8) g.lineTo(x, y + Math.sin(x / 34 + n * 1.7) * 4);
    g.stroke();
  }
  const floor = dy => {
    g.beginPath();
    g.ellipse(cx, cy + dy, rx, ry, 0, 0, 7);
  };
  // the walk that comes to it from the south
  const walk = dy => {
    g.beginPath();
    g.moveTo(cx - 70, cy + 40 + dy);
    g.lineTo(cx + 120, cy + 40 + dy);
    g.lineTo(cx + 190, H + 20);
    g.lineTo(cx - 60, H + 20);
    g.closePath();
  };
  g.fillStyle = '#8d6a48';
  floor(12);
  g.fill();
  walk(0);
  g.fillStyle = '#d79c5f';
  g.fill();
  g.save();
  walk(0);
  g.clip();
  g.strokeStyle = CREAM;
  for (let y = cy + 60; y < H + 20; y += 17) {
    g.beginPath();
    g.moveTo(cx - 200, y);
    g.lineTo(cx + 300, y);
    g.stroke();
  }
  g.restore();
  floor(0);
  g.fillStyle = '#eab97f';
  g.fill();
  g.strokeStyle = CREAM;
  g.lineWidth = 4;
  g.stroke();
  g.beginPath();
  g.ellipse(cx, cy, rx * 0.68, ry * 0.68, 0, 0, 7);
  g.lineWidth = 7;
  g.strokeStyle = '#fbe3c8';
  g.stroke();
  // the rope
  const post = a => [cx + Math.cos(a) * rx * 0.95, cy + Math.sin(a) * ry * 0.95];
  const list = [2.55, 3.05, 3.55, 4.05, 4.55, 5.05, 5.5];
  list.forEach((a, i) => {
    const [x, y] = post(a);
    if (i && !(gap && i === 1)) {
      const [px, py] = post(list[i - 1]);
      g.strokeStyle = CREAM;
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(px, py - 30);
      g.quadraticCurveTo((px + x) / 2, (py + y) / 2 - 12, x, y - 30);
      g.stroke();
    }
    g.fillStyle = '#b98a5c';
    g.strokeStyle = CREAM;
    g.lineWidth = 2.5;
    g.beginPath();
    g.rect(x - 6, y - 38, 12, 40);
    g.fill();
    g.stroke();
  });
};
const frame = (col, row, draw) => {
  g.save();
  g.translate(col * (W + 20), row * (H + 20));
  g.beginPath();
  g.roundRect(0, 0, W, H, 14);
  g.clip();
  draw();
  // evening comes a little
  g.fillStyle = 'rgba(70,50,110,.10)';
  g.fillRect(0, 0, W, H);
  g.restore();
};
const uni = beast(FIGS.baby, 0);

/* ---------- 1. a ball to run in, on the water ---------- */
/** a see-through ball of radius r whose middle is at (x, y): whoever is in it, then the clear sheet, the rim and its stars, turned by `a` */
const ball = (x, y, r, a, hue, inside, wet = true) => {
  if (wet) {
    g.strokeStyle = 'rgba(255,255,255,.85)';
    g.lineWidth = 4;
    for (const k of [1.15, 1.4]) {
      g.beginPath();
      g.ellipse(x, y + r * 0.86, r * k * 0.8, r * 0.17 * k, 0, 0.1, Math.PI - 0.1);
      g.stroke();
    }
  } else shade(x, y + r, r * 0.7);
  g.save();
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.fillStyle = 'rgba(255,255,255,.30)';
  g.fill();
  inside?.();
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.fillStyle = 'rgba(214,240,250,.20)';
  g.fill();
  g.restore();
  const K = 200;
  const rim = card(
    K,
    K,
    q => {
      const M = K / 2,
        R = 92,
        ring = z => {
          const p = new Path2D();
          p.arc(M, M, R, 0, 7);
          p.arc(M, M, R - 11, 0, 7, true);
          return p;
        };
      for (let i = 0; i < 12; i++) {
        const b = a + (i * Math.PI) / 6,
          pts = [];
        for (let k = 0; k <= 6; k++)
          pts.push([M + Math.cos(b + (k * Math.PI) / 36) * R, M + Math.sin(b + (k * Math.PI) / 36) * R]);
        for (let k = 6; k >= 0; k--)
          pts.push([M + Math.cos(b + (k * Math.PI) / 36) * (R - 13), M + Math.sin(b + (k * Math.PI) / 36) * (R - 13)]);
        piece(q, i % 2 ? CREAM : hue, P(pts), 0.4);
      }
    },
    2
  );
  g.drawImage(rim, x - (r * K) / 184, y - (r * K) / 184, (r * 2 * K) / 184, (r * 2 * K) / 184);
  // two more hoops that say it is a ball, and a glint
  g.strokeStyle = hue;
  g.globalAlpha = 0.55;
  g.lineWidth = 5;
  g.beginPath();
  g.ellipse(x, y, r * 0.93, r * 0.36, a, 0, 7);
  g.stroke();
  g.globalAlpha = 1;
  g.strokeStyle = 'rgba(255,255,255,.9)';
  g.lineWidth = 7;
  g.lineCap = 'round';
  g.beginPath();
  g.arc(x, y, r * 0.74, 3.6, 4.3);
  g.stroke();
};
const drops = (x, y, n, s = 1) => {
  for (let i = 0; i < n; i++) {
    const a = -Math.PI * (0.15 + (0.7 * i) / (n - 1)),
      d = (40 + ((i * 37) % 30)) * s;
    g.fillStyle = i % 2 ? '#ffffff' : '#cfeaf0';
    g.beginPath();
    g.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d, 6, 9, a + 1.57, 0, 7);
    g.fill();
  }
};
frame(0, 0, () => {
  place(560, 262, { gap: true });
  // the ball that waits on the planks
  ball(652, 212, 72, 0.4, '#8b6fd0', null, false);
  put(kid('fenna', { view: 'side', pose: 'up' }), 552, 300, { face: -1 });
  put(uni, 470, 318, { face: -1 });
  ball(210, 215, 88, 0.2, '#ee6f8e', () =>
    put(kid('anna', { view: 'side', pose: 'walk', f: 4 }), 214, 296, { face: -1 })
  );
  drops(120, 300, 7, 0.9);
});
frame(1, 0, () => {
  place(760, 200, { gap: true });
  ball(200, 270, 92, 1.1, '#ee6f8e', () => put(kid('anna', { view: 'side', pose: 'rol2' }), 200, 338, { turn: 2.6 }));
  drops(150, 372, 8, 1.1);
  ball(392, 292, 100, 0.7, '#8b6fd0', () =>
    put(kid('fenna', { view: 'side', pose: 'up' }), 392, 384, { face: -1, turn: -0.22 })
  );
  drops(296, 268, 7, 0.9);
  ball(498, 120, 58, 0.2, '#f0b93e', () => put(uni, 498, 172, { face: -1, k: 0.95 }));
});

/* ---------- 2. crooked mirrors ---------- */
/** what somebody looks like in glass that is `sx(v)` wide and drawn from `sy(v)`: v 0 at the top of the glass, 1 at its foot */
const bent = (o, x, y, w, h, sx, sy) => {
  const N = 120;
  for (let i = 0; i < N; i++) {
    const v = i / N,
      from = sy(v);
    if (from < 0 || from > 1) continue;
    const k = o.w * sx(v);
    g.drawImage(
      o.im,
      0,
      Math.min(from, 0.994) * o.im.height,
      o.im.width,
      Math.max(2, o.im.height / N),
      x - k / 2,
      y - h + v * h,
      k,
      h / N + 1
    );
  }
};
const mirror = (x, y, w, h, col, show) => {
  shade(x, y + 2, w * 0.7);
  const K = 2,
    im = card(
      w + 60,
      h + 70,
      q => {
        const a = 30,
          b = 50;
        piece(
          q,
          col,
          P([
            [a - 16, h + b + 6],
            [a - 16, b],
            [a + w * 0.18, b - 30],
            [a + w * 0.5, b - 42],
            [a + w * 0.82, b - 30],
            [a + w + 16, b],
            [a + w + 16, h + b + 6]
          ])
        );
        piece(
          q,
          '#dff0f3',
          P([
            [a, h + b - 8],
            [a, b + 6],
            [a + w * 0.22, b - 14],
            [a + w * 0.5, b - 22],
            [a + w * 0.78, b - 14],
            [a + w, b + 6],
            [a + w, h + b - 8]
          ]),
          0.3
        );
        for (let i = 0; i < 9; i++)
          for (const s of [-8, w + 8]) ink(q, CREAM, el(a + s, b + 10 + (i * (h - 10)) / 9, 5, 5));
        piece(q, '#f0c04e', el(a + w * 0.5, b - 40, 13, 13));
      },
      K
    );
  g.drawImage(im, x - (w + 60) / 2, y - h - 56, w + 60, h + 70);
  g.save();
  g.beginPath();
  g.rect(x - w / 2 + 3, y - h - 2, w - 6, h - 6);
  g.clip();
  show(x, y - 10, w, h - 14);
  g.fillStyle = 'rgba(200,232,240,.22)';
  g.fillRect(x - w / 2, y - h - 20, w, h + 20);
  g.strokeStyle = 'rgba(255,255,255,.75)';
  g.lineWidth = 8;
  g.beginPath();
  g.moveTo(x - w * 0.36, y - h * 0.62);
  g.lineTo(x - w * 0.14, y - h * 0.86);
  g.stroke();
  g.restore();
};
const thin = o => (x, y, w, h) =>
    bent(
      o,
      x,
      y,
      w,
      h,
      () => 0.55,
      v => (v - 0.02) / 0.98
    ),
  fat = o => (x, y, w, h) =>
    bent(
      o,
      x,
      y,
      w,
      h,
      v => 0.75 + 1.25 * Math.sin(Math.min(1, Math.max(0, (v - 0.4) / 0.6)) * Math.PI) ** 1,
      v => (v - 0.36) / 0.64
    ),
  head = o => (x, y, w, h) =>
    bent(
      o,
      x,
      y,
      w,
      h,
      v => (v < 0.62 ? 1.45 : 0.62),
      v => (v < 0.62 ? ((v - 0.06) / 0.56) * 0.5 : 0.5 + ((v - 0.62) / 0.38) * 0.5)
    );
frame(0, 1, () => {
  place(370, 285, { rx: 320, ry: 120 });
  mirror(185, 262, 118, 196, '#ee7f9c', thin(kid('anna', { view: 'front' })));
  mirror(370, 242, 138, 196, '#7cc4b4', fat(kid('anna', { view: 'front' })));
  mirror(556, 262, 126, 196, '#8b6fd0', head(kid('fenna', { view: 'front' })));
  put(kid('anna', { view: 'back' }), 292, 366);
  put(kid('fenna', { view: 'back' }), 566, 378);
  put(uni, 130, 392);
});
frame(1, 1, () => {
  place(370, 285, { rx: 320, ry: 120 });
  mirror(185, 262, 118, 196, '#ee7f9c', (x, y, w, h) => {
    const u2 = beast(FIGS.baby, 0);
    // the baby's neck grows as long as a giraffe's
    const N = 120;
    for (let i = 0; i < N; i++) {
      const v = i / N,
        from =
          v < 0.32 ? (v / 0.32) * 0.5 : v < 0.7 ? 0.5 + ((v - 0.32) / 0.38) * 0.07 : 0.57 + ((v - 0.7) / 0.3) * 0.43,
        k = u2.w * 0.95;
      g.drawImage(
        u2.im,
        0,
        Math.min(from, 0.993) * u2.im.height,
        u2.im.width,
        3,
        x - k / 2,
        y - h + v * h,
        k,
        h / N + 1
      );
    }
  });
  mirror(370, 242, 138, 196, '#7cc4b4', fat(kid('fenna', { view: 'front', pose: 'up' })));
  // this one does not do what she does: she has gone, and it still stands there and waves
  mirror(556, 262, 126, 196, '#8b6fd0', head(kid('anna', { view: 'front', pose: 'hold' })));
  put(uni, 205, 372);
  put(kid('fenna', { view: 'back', pose: 'up' }), 372, 372);
  put(kid('anna', { view: 'side', pose: 'walk', f: 4 }), 668, 372);
});

/* ---------- 3. the hammer ---------- */
const mast = (x, y, h, up, glow) => {
  shade(x + 10, y + 4, 90);
  const w = 46,
    im = card(200, h + 80, q => {
      piece(
        q,
        '#e0574f',
        P([
          [100 - 60, h + 64],
          [100 - 34, h + 30],
          [100 + 34, h + 30],
          [100 + 60, h + 64]
        ])
      );
      for (let i = 0; i < 8; i++)
        piece(
          q,
          i % 2 ? CREAM : ['#ee7f9c', '#f0c04e', '#7cc4b4', '#8b6fd0'][(i / 2) | 0],
          P([
            [100 - w / 2, 34 + (i * h) / 8],
            [100 + w / 2, 34 + (i * h) / 8],
            [100 + w / 2, 34 + ((i + 1) * h) / 8],
            [100 - w / 2, 34 + ((i + 1) * h) / 8]
          ]),
          0.3
        );
      ink(q, PLUM, cap(100, 44, 100, h + 24, 4));
      piece(
        q,
        '#8d6a48',
        P([
          [60, 24],
          [140, 24],
          [134, 40],
          [66, 40]
        ])
      );
    });
  g.drawImage(im, x - 100, y - h - 66, 200, h + 80);
  const p = card(80, 60, q => {
    piece(q, '#f0c04e', el(40, 30, 32, 20));
    ink(q, PLUM, el(30, 27, 4, 5));
    ink(q, PLUM, el(50, 27, 4, 5));
  });
  const py = y - 20 - (h - 34) * up;
  if (glow) {
    g.strokeStyle = 'rgba(255,240,190,.9)';
    g.lineWidth = 5;
    for (const s of [-14, 0, 14]) {
      g.beginPath();
      g.moveTo(x + s, py + 34);
      g.lineTo(x + s, py + 110 - Math.abs(s) * 2);
      g.stroke();
    }
  }
  g.drawImage(p, x - 40, py - 30, 80, 60);
};
const pad = (x, y, k = 1) => {
  shade(x, y + 6, 60);
  g.drawImage(
    card(160, 70, q => {
      piece(q, '#4a3550', el(80, 48, 66, 16));
      piece(q, '#ee6f8e', un(el(80, 44 - 14 * k, 54, 10 + 12 * k)));
      ink(q, CREAM, el(58, 42 - 16 * k, 8, 5));
      ink(q, CREAM, el(96, 40 - 16 * k, 10, 6));
    }),
    x - 80,
    y - 50,
    160,
    70
  );
};
const hammer = (x, y, turn) => {
  g.save();
  g.translate(x, y);
  g.rotate(turn);
  g.drawImage(
    card(120, 170, q => {
      piece(q, '#c79a66', cap(60, 40, 60, 158, 6));
      piece(
        q,
        '#8b6fd0',
        P([
          [14, 12],
          [106, 12],
          [106, 62],
          [14, 62]
        ])
      );
      piece(
        q,
        CREAM,
        P([
          [28, 12],
          [38, 12],
          [38, 62],
          [28, 62]
        ]),
        0.2
      );
      piece(
        q,
        CREAM,
        P([
          [82, 12],
          [92, 12],
          [92, 62],
          [82, 62]
        ]),
        0.2
      );
    }),
    -60,
    -150,
    120,
    170
  );
  g.restore();
};
const gull = f => beast(ANIMALS2.meeuw, f, 0.72);
frame(0, 2, () => {
  place(360, 340, { rx: 300, ry: 100 });
  mast(470, 330, 250, 0.36);
  put(gull(0), 470, 90, { face: -1 });
  pad(350, 366, 1);
  hammer(276, 292, -0.35);
  put(kid('anna', { view: 'side', pose: 'up' }), 262, 376);
  put(kid('fenna', { view: 'side' }), 130, 372);
  put(uni, 620, 392, { face: -1 });
});
frame(1, 2, () => {
  place(360, 340, { rx: 300, ry: 100 });
  mast(470, 330, 250, 0.93, true);
  put(gull(1), 520, 62, { turn: 0.5 });
  for (const [x, y, a] of [
    [420, 60, 0.4],
    [600, 120, 1.2],
    [440, 120, 2]
  ]) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.fillStyle = '#fff';
    g.beginPath();
    g.ellipse(0, 0, 5, 14, 0, 0, 7);
    g.fill();
    g.restore();
  }
  pad(350, 366, 0.1);
  put(kid('anna', { view: 'side', pose: 'hold' }), 196, 380);
  put(kid('fenna', { view: 'side', pose: 'hold' }), 244, 372);
  hammer(262, 332, 1.4);
  put(uni, 620, 392, { face: -1 });
});
window.ready = true;
