// The bears' bakery on the candy island, cut open: everything in it that is drawn (docs/islands/regenboog-party-plan.md, step 5).
// It is built round the ball's lines in sweetball.js, in the same flat measure (750 wide, y down, 100 to a step), so what a ball
// rolls on is exactly where it is drawn. One thing is one silhouette with one cream edge; what moves hangs on a pin that is seen.
//   the ball's plane is z = 0; a way it rolls on lies a hair behind it, the bears and the walls well behind it
import { THREE, PAPER, paperBump, paper, lazyTex } from './kit.js';
import { cutout, piece, ink, line, E, U, P, S as smooth, C as limb } from './cut.js';
import * as B from './sweetball.js';

/** the shop's floor lies at this height of the flat measure */
export const FLOOR = 1083;
export const X = x => (x - 375) / 100;
export const Y = y => (FLOOR - y) / 100;
/** the cream edge of every card in here, in the flat measure */
const EDGE = 2.4;
export const HUE = {
  biscuit: '#ebb273',
  biscuitDark: '#cf8f4f',
  icing: '#fff1d2',
  copper: '#c8733f',
  copperLight: '#e8a470',
  choc: '#84503a',
  chocLight: '#a56a4c',
  oven: '#d8636d',
  ovenDark: '#b94b58',
  wood: '#a86f45',
  woodLight: '#c98f5c',
  gold: '#f0c257'
};

/** one card: `draw(g)` in the flat measure, inside `box` [x0, y0, x1, y1]; it hangs at its pin `at` (a point of the flat measure) */
export function part(draw, box, z = 0, o = {}) {
  const pad = 8,
    [x0, y0, x1, y1] = [box[0] - pad, box[1] - pad, box[2] + pad, box[3] + pad],
    w = x1 - x0,
    h = y1 - y0,
    at = o.at || [(x0 + x1) / 2, (y0 + y1) / 2],
    make = d =>
      Object.assign(
        lazyTex(() =>
          cutout(
            w,
            h,
            g => {
              g.save();
              g.translate(-x0, -y0);
              d(g);
              g.restore();
            },
            PAPER,
            o.res || 2.4,
            o.edge ?? EDGE
          )
        ),
        { colorSpace: THREE.SRGBColorSpace, anisotropy: 4 }
      ),
    maps = (Array.isArray(draw) ? draw : [draw]).map(make),
    geo = new THREE.PlaneGeometry(w / 100, h / 100);
  geo.translate((x0 + x1) / 200 - at[0] / 100, at[1] / 100 - (y0 + y1) / 200, 0);
  const mat = new THREE.MeshStandardMaterial({
      map: maps[0],
      alphaTest: 0.5,
      side: THREE.DoubleSide,
      roughness: 0.92,
      bumpMap: paperBump,
      bumpScale: 0.6
    }),
    depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: maps[0], alphaTest: 0.5 }),
    m = new THREE.Mesh(geo, mat);
  // (indoors, under four floors: the paper gives back a little light of its own)
  mat.emissive.set('#ffffff');
  mat.emissiveMap = maps[0];
  mat.emissiveIntensity = o.glow || 0.16;
  m.castShadow = o.shadow !== false;
  m.receiveShadow = true;
  m.customDepthMaterial = depth;
  m.position.set(X(at[0]), Y(at[1]), z);
  m.userData.live = true;
  let on = 0;
  /** which of its drawings it shows */
  m.userData.show = i => {
    if (i === on) return;
    on = i;
    mat.map = depth.map = maps[i];
    mat.emissiveMap = maps[i];
  };
  return m;
}

/* ---- shapes ---- */
/** a doorway cut out of a shape (it runs the other way round, so the fill leaves it open) */
const hole = (x0, x1, top, foot) => g => {
  const r = (x1 - x0) / 2,
    ry = Math.min(r, (foot - top) * 0.85);
  g.moveTo(x0, foot);
  g.lineTo(x1, foot);
  g.lineTo(x1, top + ry);
  g.ellipse(x0 + r, top + ry, r, ry, 0, 0, Math.PI, true);
  g.closePath();
};
const eye0 = (x, y, r) => g => {
  g.moveTo(x + r, y);
  g.arc(x, y, r, 0, Math.PI * 2, true);
  g.closePath();
};
const box =
  (x, y, w, h, r = 2) =>
  g => {
    g.roundRect(x, y, w, h, r);
  };
const all =
  (...f) =>
  g =>
    f.forEach(q => q(g));
const yOn = (l, x) => l.y1 + ((l.y2 - l.y1) * (x - l.x1)) / (l.x2 - l.x1);
/** the icing along the top of a way: what the ball rolls on, dripping a little over the front */
const icing = (g, l, xa, xb, col = HUE.icing) => {
  const [a, b] = [Math.min(xa, xb), Math.max(xa, xb)],
    n = Math.max(2, Math.round((b - a) / 15));
  piece(
    g,
    col,
    q => {
      q.moveTo(a, yOn(l, a) - B.T);
      q.lineTo(b, yOn(l, b) - B.T);
      q.lineTo(b, yOn(l, b) + 1);
      for (let i = n; i > 0; i--) {
        const x = a + ((b - a) * (i - 1)) / n,
          m = a + ((b - a) * (i - 0.5)) / n;
        q.quadraticCurveTo(m, yOn(l, m) + (i % 3 ? 9 : 15), x, yOn(l, x) + 1);
      }
      q.closePath();
    },
    0.5
  );
};
const dots = (g, l, xa, xb, down = 17, col = HUE.biscuitDark) => {
  for (let x = xa; x <= xb; x += 19) ink(g, col, E(x, yOn(l, x) + down, 2, 2));
};

/** an arm or a handle: one soft curve from a over b to c, r thick on either side */
const bow = (a, b, c, r) => g => {
  const L = [],
    Q = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10,
      u = 1 - t,
      x = u * u * a[0] + 2 * u * t * b[0] + t * t * c[0],
      y = u * u * a[1] + 2 * u * t * b[1] + t * t * c[1],
      q = Math.atan2(u * (b[1] - a[1]) + t * (c[1] - b[1]), u * (b[0] - a[0]) + t * (c[0] - b[0]));
    L.push([x - Math.sin(q) * r, y + Math.cos(q) * r]);
    Q.push([x + Math.sin(q) * r, y - Math.cos(q) * r]);
  }
  P([...L, ...Q.reverse()])(g);
};

/** a line of piped sugar along a bench's foot, and little sugar hearts */
const piped = (g, a, b) => {
  for (let x = a + 4; x < b - 2; x += 7) ink(g, HUE.icing, E(x, 616.5, 2.6, 1.7));
};
const hearts = (g, at) => {
  for (const [x, y] of at)
    piece(
      g,
      '#ef8fae',
      q => {
        q.moveTo(x, y + 6);
        q.bezierCurveTo(x - 10, y - 1, x - 5, y - 8, x, y - 3);
        q.bezierCurveTo(x + 5, y - 8, x + 10, y - 1, x, y + 6);
      },
      0.2
    );
};

/* ---- the bears who work here ---- */
/** a cub, sitting or standing, 160 x 172 with its feet on the bottom. look -1, 0, 1: where its eyes go */
const cub = (o, look, glad) => g => {
  const { col, shade, belly = '#ffe7bd', nose = '#663949' } = o,
    dark = '#663949';
  for (const x of [36, 124]) {
    piece(g, col, E(x, 35, 25, 25), 0.4);
    ink(g, shade, E(x, 35, 14, 14));
  }
  piece(g, col, E(80, 118, 46, 46), 0.6);
  piece(g, belly, E(80, 126, 29, 31), 0.3);
  for (const x of [48, 112]) piece(g, shade, E(x, 154, 23, 13), 0.4);
  if (o.apron)
    piece(
      g,
      o.apron,
      P([
        [52, 104],
        [108, 104],
        [118, 150],
        [42, 150]
      ]),
      0.5
    );
  if (o.apron) ink(g, '#fff6e2', all(box(66, 122, 28, 16, 5)));
  if (!o.oneArm) piece(g, col, E(126, 120, 14, 21), 0.5);
  piece(g, col, E(34, 120, 14, 21), 0.5);
  piece(g, col, E(80, 70, 62, 51), 0.9);
  piece(g, '#fff0cc', E(80, 88, 28, 20), 0.3);
  for (const x of [48, 112]) {
    ink(g, 'rgba(255,128,120,.55)', E(x - 4 + look * 2, 84, 11, 6.5));
    ink(g, '#33262e', E(x + look * 5, 67, 6, 7.8));
    ink(g, '#fff', E(x + look * 5 + 2, 64, 2.1, 2.1));
  }
  piece(g, nose, E(80 + look * 2, 80, o.nose ? 14 : 9, o.nose ? 10 : 6), 0.2);
  ink(g, 'rgba(255,255,255,.7)', E(77 + look * 2, 77, 3, 1.6));
  if (glad) ink(g, dark, q => (q.moveTo(68, 91), q.quadraticCurveTo(80, 112, 92, 91), q.closePath()));
  else
    line(g, dark, 3, [
      [72, 94],
      [80, 98],
      [88, 94]
    ]);
  if (o.nose) ink(g, nose, U(E(101, 92, 5, 3.4), E(62, 97, 3.6, 2.6)));
  if (o.hat) {
    piece(g, '#fffaf0', U(E(54, 2, 21, 19), E(80, -8, 25, 22), E(106, 2, 21, 19), box(50, 4, 60, 22, 3)), 0.6);
    piece(g, '#f3dfc0', box(48, 17, 64, 12, 4), 0.4);
  }
};
/** a bear at (x, y: its feet), h high: it looks after the ball */
function bear(o, x, y, h, z) {
  const k = h / 172,
    looks = [-1, 0, 1].flatMap(l => [false, true].map(gl => cub(o, l, gl)));
  const m = part(
    looks.map(d => g => {
      g.save();
      g.translate(x - 80 * k, y - 168 * k);
      g.scale(k, k);
      d(g);
      g.restore();
    }),
    [x - 74 * k, y - (o.hat ? 202 : 164) * k, x + 74 * k, y],
    z,
    { at: [x, y], res: 3 }
  );
  let l = 0;
  m.userData.see = (b, glad) => {
    const to = b && Math.abs(b.y - y + h * 0.6) < 190 ? (b.x < x - 26 ? -1 : b.x > x + 26 ? 1 : 0) : 0;
    l = to;
    m.userData.show((l + 1) * 2 + (glad ? 1 : 0));
  };
  return m;
}

/* ---- the seesaw between two storeys: a lever on a pin, in a bearing between the two posts ---- */
function seesaw(add, f) {
  add(
    part(
      g => {
        piece(
          g,
          HUE.wood,
          U(
            P([
              [f.x - 56, f.y + 2],
              [f.x + 56, f.y + 2],
              [f.x + 56, f.y + 13],
              [f.x - 56, f.y + 13]
            ]),
            E(f.x, f.y + 7, 20, 18)
          ),
          0.6
        );
        ink(g, HUE.woodLight, box(f.x - 54, f.y + 4, 108, 3, 1));
      },
      [f.x - 58, f.y - 12, f.x + 58, f.y + 26],
      -0.07
    )
  );
  const lever = add(
    part(
      g => {
        g.translate(f.x, f.y);
        piece(
          g,
          HUE.gold,
          q => {
            q.moveTo(-B.FL - 2, -B.T);
            q.lineTo(B.FL + 2, -B.T);
            q.quadraticCurveTo(B.FL + 7, 0, B.FL + 1, 4);
            q.lineTo(15, 8);
            q.quadraticCurveTo(12, 21, 0, 21);
            q.quadraticCurveTo(-12, 21, -15, 8);
            q.lineTo(-B.FL - 1, 4);
            q.quadraticCurveTo(-B.FL - 7, 0, -B.FL - 2, -B.T);
          },
          0.8
        );
        piece(g, '#fbe7a6', box(-B.FL, -B.T, B.FL * 2, 3.6, 1.6), 0);
        for (const x of [-38, -26, 26, 38]) ink(g, '#d99f3a', E(x, 2.6, 1.8, 1.8));
        ink(g, '#ef8fae', E(0, 9, 9, 9));
      },
      [f.x - 56, f.y - 6, f.x + 56, f.y + 24],
      -0.03,
      { at: [f.x, f.y] }
    )
  );
  add(
    part(
      g => {
        piece(g, HUE.woodLight, E(f.x, f.y + 1, 4.6, 4.6), 0.3);
        ink(g, '#fff1d2', E(f.x - 1, f.y - 0.4, 1.6, 1.6));
      },
      [f.x - 7, f.y - 6, f.x + 7, f.y + 8],
      -0.02,
      { edge: 1 }
    )
  );
  return () => (lever.rotation.z = -f.a);
}

/* ---- the storey with the chocolate and the oven ---- */
function chocolate(add, solid) {
  const left = B.lines[7],
    right = B.lines[8],
    low = B.lines[10],
    lowR = B.lines[11];

  /* the bear's landing, on the lift's posts */
  solid(74, 190, 522, 530, -1.42, -0.13, HUE.woodLight);
  add(
    part(
      g => {
        piece(
          g,
          HUE.wood,
          q => {
            q.moveTo(72, 519);
            q.lineTo(190, 519);
            q.lineTo(190, 530);
            q.lineTo(120, 531);
            q.quadraticCurveTo(88, 536, 84, 572);
            q.lineTo(72, 572);
            q.closePath();
          },
          0.6
        );
        for (const x of [80, 118, 150, 182]) ink(g, '#7d4e30', E(x, 525, 1.8, 1.8));
      },
      [70, 517, 192, 574],
      -0.12
    )
  );

  /* the pan: it hangs by its two ears in a yoke under the beam, and leans over when a sweet comes by */
  add(
    part(
      g => {
        piece(
          g,
          HUE.wood,
          U(
            box(156, 420, 178, 9, 3),
            box(161, 420, 12, 26, 3),
            box(317, 420, 12, 26, 3),
            E(167, 446, 10, 10),
            E(323, 446, 10, 10)
          ),
          0.6
        );
      },
      [154, 418, 336, 458],
      -0.1
    )
  );
  const pan = add(
    part(
      g => {
        piece(
          g,
          HUE.copper,
          q => {
            q.moveTo(171, 440);
            q.bezierCurveTo(171, 482, 196, 502, 245, 502);
            q.bezierCurveTo(294, 502, 319, 482, 319, 440);
            q.ellipse(245, 440, 74, 14, 0, 0, Math.PI, true);
            q.closePath();
            q.moveTo(171, 446);
            q.ellipse(167, 446, 7, 7, 0, 0, 7);
            q.moveTo(330, 446);
            q.ellipse(323, 446, 7, 7, 0, 0, 7);
          },
          0.8
        );
        ink(
          g,
          HUE.copperLight,
          q => (
            q.moveTo(180, 456),
            q.quadraticCurveTo(184, 482, 204, 492),
            q.quadraticCurveTo(192, 476, 190, 458),
            q.closePath()
          )
        );
        ink(g, '#a4562c', E(245, 440, 70, 11));
        ink(g, HUE.choc, E(245, 441, 66, 9));
        ink(g, HUE.chocLight, E(226, 438, 26, 2.6));
        // (the lip: the front edge bends out, and the chocolate goes over it: the fall is drawn from here)
        piece(
          g,
          HUE.copperLight,
          q => (
            q.moveTo(192, 449),
            q.quadraticCurveTo(245, 458, 298, 449),
            q.quadraticCurveTo(300, 462, 290, 465),
            q.quadraticCurveTo(245, 471, 200, 465),
            q.quadraticCurveTo(190, 462, 192, 449)
          ),
          0.4
        );
        ink(
          g,
          HUE.choc,
          q => (
            q.moveTo(196, 443),
            q.lineTo(294, 443),
            q.quadraticCurveTo(286, 450, 284, 468),
            q.lineTo(206, 468),
            q.quadraticCurveTo(204, 450, 196, 443)
          )
        );
        for (const x of [167, 323]) (ink(g, HUE.gold, E(x, 446, 3.6, 3.6)), ink(g, '#fff1d2', E(x - 1, 445, 1.2, 1.2)));
      },
      [158, 424, 332, 504],
      -0.06,
      { at: [245, 446] }
    )
  );

  /* the way under the pan: a long biscuit on a bracket, the copper tray that catches the chocolate is part of it */
  add(
    part(
      g => {
        const l = left;
        piece(
          g,
          HUE.biscuit,
          q => {
            q.moveTo(150, yOn(l, 150) - B.T);
            q.lineTo(345, yOn(l, 345) - B.T);
            q.quadraticCurveTo(353, 466, 349, 476);
            q.lineTo(333, 481);
            q.lineTo(333, 528);
            q.quadraticCurveTo(326, 533, 318, 528);
            q.quadraticCurveTo(316, 500, 296, 494);
            q.lineTo(290, 520);
            q.quadraticCurveTo(287, 530, 276, 530);
            q.lineTo(214, 526);
            q.quadraticCurveTo(202, 525, 199, 514);
            q.lineTo(178, 516);
            q.lineTo(174, 524);
            q.lineTo(148, 524);
            q.closePath();
          },
          0.8
        );
        piece(
          g,
          HUE.copper,
          q => {
            q.moveTo(196, yOn(l, 196) + 9);
            q.lineTo(296, yOn(l, 296) + 9);
            q.lineTo(290, 520);
            q.quadraticCurveTo(287, 530, 276, 530);
            q.lineTo(214, 526);
            q.quadraticCurveTo(202, 525, 200, 514);
            q.closePath();
          },
          0.4
        );
        ink(
          g,
          HUE.copperLight,
          q => (q.moveTo(210, 508), q.lineTo(284, 498), q.lineTo(283, 503), q.lineTo(211, 513), q.closePath())
        );
        dots(g, l, 302, 340, 13);
        icing(g, l, 150, 345);
        // the chocolate lies in the way and runs over its front into the tray
        piece(
          g,
          HUE.choc,
          q => {
            q.moveTo(196, yOn(l, 196) - B.T);
            q.lineTo(294, yOn(l, 294) - B.T);
            q.lineTo(293, yOn(l, 293) + 9);
            [
              [280, 17],
              [266, 8],
              [252, 24],
              [238, 9],
              [224, 18],
              [210, 8]
            ].forEach(([x, d], i, a) => {
              const px = i ? a[i - 1][0] : 293;
              q.quadraticCurveTo((px + x) / 2, yOn(l, x) + d + (d > 12 ? 7 : -3), x, yOn(l, x) + d * 0.72);
            });
            q.quadraticCurveTo(200, yOn(l, 200) + 12, 196, yOn(l, 196) + 2);
            q.closePath();
          },
          0.3
        );
      },
      [144, 458, 354, 534],
      -0.03
    )
  );

  /* the chocolate that falls: from the lip into the way, never still */
  const fall = add(
    part(
      [0, 1, 2, 3].map(n => g => {
        const shape = d => q => {
          const a = 206 - d,
            b = 284 + d;
          q.moveTo(a - 9, 444);
          q.quadraticCurveTo(245, 452, b + 9, 444);
          q.quadraticCurveTo(b, 450, b - 1, 466);
          q.quadraticCurveTo(b - 4, 474, b, yOn(left, b) - 1);
          for (let i = 6; i > 0; i--) {
            const x = a + ((b - a) * (i - 1)) / 6,
              m = a + ((b - a) * (i - 0.5)) / 6;
            q.quadraticCurveTo(m, yOn(left, m) + ((i + n) % 2 ? 5 : 0), x, yOn(left, x) - 1);
          }
          q.quadraticCurveTo(a + 4, 474, a + 1, 466);
          q.quadraticCurveTo(a, 450, a - 9, 444);
        };
        // (a cream edge down its two sides only: at the top it is the pan's chocolate, at the foot the way's)
        g.save();
        g.beginPath();
        g.rect(190, 452, 110, 60);
        g.clip();
        piece(g, B.CREAM, shape(2.4), 0);
        g.restore();
        piece(g, HUE.choc, shape(0), 0);
        for (let i = 0; i < 7; i++) {
          const x = 213 + i * 10.4,
            y = 455 + ((i * 13 + n * 8) % 32),
            foot = yOn(left, x) - 8;
          ink(g, i % 3 ? HUE.chocLight : '#6e3f2d', box(x, y, 3, Math.max(3, Math.min(15, foot - y)), 1.5));
        }
      }),
      [190, 442, 300, 504],
      -0.016,
      { edge: 0, shadow: false }
    )
  );
  const hood = add(
    part(
      g => {
        g.translate(245, 480);
        piece(
          g,
          HUE.choc,
          q => {
            q.moveTo(-24, 8);
            q.bezierCurveTo(-24, -26, 24, -26, 24, 8);
            q.quadraticCurveTo(20, 14, 16, 5);
            q.quadraticCurveTo(10, -3, 5, 3);
            q.quadraticCurveTo(0, 10, -5, 2);
            q.quadraticCurveTo(-11, -4, -15, 5);
            q.quadraticCurveTo(-20, 14, -24, 8);
          },
          0.4
        );
        ink(
          g,
          HUE.chocLight,
          q => (q.moveTo(-14, -8), q.quadraticCurveTo(-4, -18, 8, -13), q.quadraticCurveTo(-3, -13, -14, -8))
        );
      },
      [218, 455, 272, 496],
      0.05,
      { at: [245, 480], edge: 1.4 }
    )
  );
  hood.visible = false;

  /* the long way back to the middle, left: a biscuit bench on arches, with its end turned up so nothing rolls off */
  add(
    part(
      g => {
        const l = low;
        piece(
          g,
          HUE.biscuit,
          all(
            q => {
              q.moveTo(82, 494);
              q.quadraticCurveTo(86, 486, 91, 494);
              q.lineTo(91, 536);
              q.quadraticCurveTo(92, 543, 100, yOn(l, 100) - B.T);
              q.lineTo(334, yOn(l, 334) - B.T);
              q.quadraticCurveTo(343, 608, 338, 620);
              q.lineTo(82, 620);
              q.closePath();
            },
            hole(106, 162, 573, 612),
            hole(178, 222, 590, 612)
          ),
          0.8
        );
        dots(g, l, 236, 326, 11);
        piped(g, 88, 334);
        icing(g, l, 98, 334);
      },
      [80, 486, 345, 620],
      -0.035
    )
  );

  /* right: over the way into the oven, and the long way back out of it */
  add(
    part(
      g => {
        const l = right;
        piece(
          g,
          HUE.biscuit,
          q => {
            q.moveTo(405, yOn(l, 405) - B.T);
            q.lineTo(581, yOn(l, 581) - B.T);
            q.quadraticCurveTo(587, 505, 581, 514);
            q.lineTo(480, 496);
            q.quadraticCurveTo(442, 492, 434, 528);
            q.quadraticCurveTo(427, 533, 419, 528);
            q.lineTo(419, 481);
            q.lineTo(403, 477);
            q.quadraticCurveTo(396, 466, 405, yOn(l, 405) - B.T);
          },
          0.8
        );
        dots(g, l, 440, 566, 11);
        icing(g, l, 405, 580);
      },
      [396, 458, 590, 534],
      -0.03
    )
  );
  add(
    part(
      g => {
        const l = lowR;
        piece(
          g,
          HUE.biscuit,
          all(
            q => {
              q.moveTo(416, yOn(l, 416) - B.T);
              q.lineTo(690, yOn(l, 690) - B.T);
              q.quadraticCurveTo(700, 542, 701, 530);
              q.quadraticCurveTo(706, 523, 711, 530);
              q.lineTo(711, 620);
              q.lineTo(412, 620);
              q.quadraticCurveTo(407, 608, 416, yOn(l, 416) - B.T);
            },
            hole(600, 662, 577, 613),
            hole(530, 580, 593, 613)
          ),
          0.8
        );
        dots(g, l, 426, 516, 11);
        piped(g, 416, 706);
        hearts(g, [
          [686, 580],
          [686, 600],
          [590, 586]
        ]);
        icing(g, l, 416, 692);
      },
      [406, 522, 713, 620],
      -0.035
    )
  );

  /* the oven: one round body with its chimney, a mouth for the sweets and a hole for the fire */
  const body = q => {
    q.moveTo(558, 620);
    q.lineTo(558, 500);
    q.bezierCurveTo(558, 456, 590, 436, 628, 436);
    q.bezierCurveTo(666, 436, 698, 456, 698, 500);
    q.lineTo(698, 620);
    q.closePath();
  };
  add(
    part(
      g => {
        piece(
          g,
          HUE.oven,
          all(body, box(650, 412, 24, 46, 2), hole(576, 680, 454, 547), hole(604, 658, 578, 616)),
          0.9
        );
        piece(
          g,
          HUE.gold,
          all(
            q => (
              q.moveTo(568, 553),
              q.lineTo(568, 506),
              q.ellipse(628, 506, 60, 60, 0, Math.PI, 0),
              q.lineTo(688, 553),
              q.closePath()
            ),
            hole(576, 680, 454, 547)
          ),
          0.4
        );
        ink(g, HUE.ovenDark, box(648, 424, 28, 5, 2));
        for (const [x, y] of [
          [568, 470],
          [688, 470],
          [598, 446],
          [628, 441]
        ])
          ink(g, '#f0a3a0', E(x, y, 3, 3));
      },
      [556, 410, 700, 620],
      -0.06
    )
  );
  const heat = add(
    part(
      g => {
        g.beginPath();
        body(g);
        g.clip();
        piece(g, '#5c2b2c', box(566, 444, 124, 112, 6), 0);
        ink(g, '#8f3d2c', E(628, 552, 58, 84));
        ink(g, '#c9602f', E(628, 554, 48, 62));
        ink(g, '#f0963f', E(628, 556, 38, 42));
        ink(g, '#ffd06a', E(628, 556, 25, 24));
        ink(g, '#3d2226', box(570, 541, 116, 4, 1));
      },
      [566, 444, 690, 556],
      -0.5,
      { edge: 0, glow: 0.4, shadow: false }
    )
  );
  const fire = add(
    part(
      [0, 1, 2].map(n => g => {
        piece(g, '#4a2428', box(596, 572, 70, 48, 3), 0);
        const flame = (x, w, h, c) =>
          piece(
            g,
            c,
            q => {
              q.moveTo(x - w, 612);
              q.quadraticCurveTo(x - w * 1.1, 612 - h * 0.5, x + (n - 1) * 3, 612 - h);
              q.quadraticCurveTo(x + w * 1.1, 612 - h * 0.45, x + w, 612);
              q.closePath();
            },
            0
          );
        flame(617, 11, [26, 31, 23][n], '#ee7a35');
        flame(645, 11, [30, 23, 28][n], '#ee7a35');
        flame(631, 13, [31, 27, 34][n], '#f59a3e');
        flame(631, 7, [19, 15, 21][n], '#ffd76e');
        for (const [x, r] of [
          [618, 0.1],
          [642, -0.12]
        ]) {
          g.save();
          g.translate(x, 612);
          g.rotate(r);
          piece(g, '#9a5a35', box(-17, -3.5, 34, 7, 3), 0);
          ink(g, '#c98a5a', E(-14, 0, 2.4, 2.4));
          g.restore();
        }
      }),
      [596, 572, 666, 620],
      -0.25,
      { edge: 0, glow: 0.6, shadow: false }
    )
  );
  const door = add(
    part(
      g => {
        piece(
          g,
          HUE.ovenDark,
          all(
            q => (
              q.moveTo(574, 549),
              q.lineTo(574, 506),
              q.ellipse(628, 506, 54, 54, 0, Math.PI, 0),
              q.lineTo(682, 549),
              q.closePath()
            ),
            eye0(630, 507, 33)
          ),
          0.7
        );
        piece(g, HUE.gold, all(eyeRing(630, 507, 38), eye0(630, 507, 33)), 0.3);
        piece(g, HUE.woodLight, box(579, 498, 7, 24, 3.5), 0.5);
        for (const y of [482, 532]) piece(g, HUE.gold, box(664, y - 3, 22, 6, 2), 0.3);
      },
      [572, 450, 688, 551],
      -0.045,
      { at: [684, 506] }
    )
  );

  /* who works here */
  const HONEY = '#eda857',
    BROWN = '#cf9263',
    stirrer = add(
      bear({ col: HONEY, shade: '#c9793a', nose: HUE.choc, apron: '#8fd0c2', oneArm: true }, 118, 520, 97, -0.6)
    ),
    baker = add(bear({ col: BROWN, shade: '#a2663d', apron: '#f6c9d2', hat: true, oneArm: true }, 482, 620, 104, -0.6)),
    // (an arm comes from behind the bear's side; the paw at its end lies over what it holds)
    stirArm = add(
      part(g => piece(g, HONEY, bow([134, 502], [168, 494], [170, 446], 7.5), 0.6), [124, 436, 180, 512], -0.63, {
        at: [134, 502]
      })
    ),
    spoon = add(
      part(
        g => {
          piece(g, HUE.woodLight, bow([164, 426], [186, 432], [214, 444], 3), 0.5);
          piece(g, HUE.chocLight, E(216, 446, 12, 4), 0);
          piece(g, HONEY, E(172, 432, 9.5, 9), 0.5);
          ink(g, '#c9793a', all(E(167, 437, 1.6, 2.2), E(172, 439, 1.6, 2.2), E(177, 437, 1.6, 2.2)));
        },
        [160, 420, 230, 452],
        -0.05,
        { at: [172, 432] }
      )
    ),
    lever = add(
      part(
        g => {
          piece(g, HUE.wood, U(limb(566, 556, 536, 548, 3.4, 3), E(566, 556, 7, 7)), 0.5);
          ink(g, HUE.gold, E(566, 556, 3.4, 3.4));
          piece(g, '#ef8fae', E(537, 549, 11, 10), 0.6);
          piece(g, '#fff1d2', box(526, 557, 21, 6, 2.5), 0.3);
        },
        [522, 536, 576, 566],
        -0.05,
        { at: [566, 556] }
      )
    ),
    bakeArm = add(
      part(g => piece(g, BROWN, bow([500, 594], [530, 596], [537, 560], 7.5), 0.6), [490, 552, 548, 606], -0.63, {
        at: [500, 594]
      })
    );

  /* on the wall behind: what they cook with */
  add(
    part(
      g => {
        piece(
          g,
          HUE.wood,
          U(
            box(440, 462, 92, 6, 2),
            P([
              [450, 466],
              [458, 466],
              [458, 480]
            ]),
            P([
              [522, 466],
              [514, 466],
              [514, 480]
            ])
          ),
          0.5
        );
        for (const [x, c, l] of [
          [456, '#a5674a', '#c98a68'],
          [485, '#ef8fae', '#f8c0d0'],
          [514, '#8fd0c2', '#c0e6dc']
        ]) {
          piece(g, '#fdf6e6', box(x - 11, 436, 22, 27, 5), 0.5);
          ink(g, c, box(x - 9, 445, 18, 16, 3));
          ink(g, l, E(x - 4, 450, 2.4, 2.4));
          piece(g, HUE.gold, box(x - 9, 431, 18, 6, 2), 0.3);
        }
      },
      [438, 428, 534, 482],
      -1.3
    )
  );
  const lamp = add(
    part(
      g => {
        piece(g, HUE.wood, box(542.6, 420, 2.8, 14, 1), 0.3);
        piece(g, '#ffe08a', E(544, 446, 6, 6), 0);
        piece(
          g,
          '#ef8fae',
          q => (q.moveTo(536, 432), q.lineTo(552, 432), q.lineTo(561, 446), q.lineTo(527, 446), q.closePath()),
          0.5
        );
      },
      [525, 418, 563, 453],
      -0.8,
      { glow: 0.35 }
    )
  );
  void lamp;

  let open = 0,
    lean = 0,
    pump = 0,
    seen = 0;
  return {
    /** t: the works' clock; b: the ball they look at; dt */
    step(dt, t, b) {
      const near = b && b.st !== 'gone' && b.y > 440 && b.y < 520 && b.x < 345 && b.x > 150,
        o = B.oven;
      lean += ((near ? 1 : 0) - lean) * (1 - Math.exp(-5 * dt));
      pan.rotation.z = 0.012 * Math.cos((Math.floor(t * 12) / 12) * 2.6) * (1 + lean);
      fall.userData.show(Math.floor(t * 9) % 4);
      fall.scale.x = 0.97 + 0.03 * lean;
      // (he stirs round: held poses, twelve a second)
      const q = (Math.floor(t * 12) / 12) * 2.6;
      spoon.position.set(X(172) + 0.05 * Math.cos(q), Y(432) + 0.012 * Math.sin(q), -0.05);
      stirArm.rotation.z = -0.075 * Math.cos(q);
      stirrer.rotation.z = -0.03 * Math.cos(q);
      const under = B.balls.find(v => v.under);
      hood.visible = !!under;
      if (under) {
        const r = B.rad(under);
        hood.position.set(X(under.x), Y(under.y - r * 0.42), 0.05);
        hood.scale.setScalar(r / 17 + 0.02 * Math.sin(t * 30));
      }
      // the oven's door: open for a sweet that comes, shut while it bakes, and it pops open when it is done
      const comes = B.balls.some(
          v => v.st === 'free' && !(v.hot > B.now) && v.x > 455 && v.x < 600 && v.y > 440 && v.y < 520
        ),
        out = B.balls.some(v => v.hot > B.now + 2.3),
        want = o.ball ? (o.t < 0.36 || o.t > 1.24 ? 1 : 0) : comes || out ? 1 : 0;
      open += (want - open) * (1 - Math.exp(-(want && o.ball && o.t > 1 ? 26 : 13) * dt));
      door.rotation.y = 1.9 * open;
      const baking = o.ball && o.t > 0.35;
      pump += ((baking ? 1 : 0) - pump) * (1 - Math.exp(-8 * dt));
      const k = (0.05 + 0.2 * pump) * Math.sin(t * (baking ? 15 : 1.4));
      lever.rotation.z = k;
      bakeArm.rotation.z = -0.62 * k;
      heat.material.emissiveIntensity = 0.3 + 0.75 * o.glow + 0.06 * Math.sin(t * 9);
      fire.userData.show(Math.floor(t * (6 + 5 * pump)) % 3);
      seen -= dt;
      if (o.ball && o.t > 1.24) seen = 1.6;
      stirrer.userData.see(b, !!under || lean > 0.6);
      baker.userData.see(o.ball || b, seen > 0);
      baker.position.y = Y(620) + (seen > 0 ? 0.05 * Math.abs(Math.sin(seen * 9)) : 0);
      return o.glow;
    },
    state: () => ({ door: +open.toFixed(2), lean: +lean.toFixed(2), under: hood.visible })
  };
}
const eyeRing = (x, y, r) => g => {
  g.moveTo(x + r, y);
  g.arc(x, y, r, 0, Math.PI * 2);
  g.closePath();
};

/* ---- the house itself ---- */
// (each storey: where its floor is, its paper: ground, stripe, print)
const STOREYS = [
  [0, 144, '#f7cdc8', '#f3bfba', '#fbe4df'],
  [144, 412, '#cfe6d6', '#c0dcc9', '#e8f4e6'],
  [412, 620, '#f9dfa6', '#f5d592', '#fff0cc'],
  [620, 838, '#d8cdf0', '#cbbde8', '#ebe4f8'],
  [838, FLOOR, '#f8dbe0', '#f3ccd4', '#fdeef0']
];
export const WINDOWS = [
  [0, Y(300), 0.72, 0.8],
  [0, Y(550), 0.72, 0.74],
  [0, Y(766), 0.72, 0.74]
];
function papers(add, D) {
  for (const [y0, y1, c, stripe, print] of STOREYS) {
    const h = y1 - y0,
      map = lazyTex(() => {
        const cv = document.createElement('canvas'),
          s = 1.6;
        cv.width = 750 * s;
        cv.height = h * s;
        const g = cv.getContext('2d');
        g.scale(s, s);
        g.fillStyle = c;
        g.fillRect(0, 0, 750, h);
        g.fillStyle = stripe;
        for (let x = 0; x < 750; x += 50) g.fillRect(x, 0, 25, h);
        g.fillStyle = print;
        for (let x = 12; x < 750; x += 25)
          for (let y = 18 + ((x / 25) & 1 ? 18 : 0); y < h; y += 36) {
            g.beginPath();
            g.ellipse(x, y, 2.6, 2.6, 0, 0, 7);
            g.fill();
          }
        g.globalCompositeOperation = 'multiply';
        g.drawImage(PAPER, 0, 0, 750, h);
        g.globalCompositeOperation = 'destination-out';
        for (const [cx, cy, w, wh] of WINDOWS)
          g.fillRect(cx * 100 + 375 - w * 50, FLOOR - cy * 100 - wh * 50 - y0, w * 100, wh * 100);
        return cv;
      });
    map.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(7.5, h / 100),
      new THREE.MeshStandardMaterial({
        map,
        alphaTest: 0.5,
        roughness: 0.95,
        bumpMap: paperBump,
        bumpScale: 0.8,
        emissive: '#ffffff',
        emissiveMap: map,
        emissiveIntensity: 0.34
      })
    );
    m.receiveShadow = true;
    m.userData.live = true;
    m.position.set(0, Y((y0 + y1) / 2), -D / 2 + 0.05);
    add(m);
  }
}
/** a way that waits for its own storey's turn: the same biscuit, plain */
function plain(add, l) {
  const a = Math.min(l.x1, l.x2),
    b = Math.max(l.x1, l.x2),
    top = Math.min(l.y1, l.y2);
  add(
    part(
      g => {
        piece(
          g,
          HUE.biscuit,
          P([
            [a, yOn(l, a) - B.T],
            [b, yOn(l, b) - B.T],
            [b, yOn(l, b) + 14],
            [a, yOn(l, a) + 14]
          ]),
          0.8
        );
        icing(g, l, a, b);
      },
      [a - 3, top - 8, b + 3, Math.max(l.y1, l.y2) + 18],
      -0.03
    )
  );
}

/** a window: its frame with a cross in it, little curtains, and something cooling on the sill */
function pane(add, z, [, cy, w, h], i) {
  const y = FLOOR - cy * 100,
    a = 375 - w * 50,
    b = 375 + w * 50,
    t = y - h * 50,
    f = y + h * 50,
    open = (x0, y0, x1, y1) => g => (
      g.moveTo(x0, y0),
      g.lineTo(x0, y1),
      g.lineTo(x1, y1),
      g.lineTo(x1, y0),
      g.closePath()
    );
  add(
    part(
      g => {
        piece(
          g,
          '#fdf6e6',
          all(
            q => (
              q.moveTo(a - 6, t - 6),
              q.lineTo(b + 6, t - 6),
              q.lineTo(b + 6, f),
              q.lineTo(b + 9, f),
              q.lineTo(b + 9, f + 8),
              q.lineTo(a - 9, f + 8),
              q.lineTo(a - 9, f),
              q.lineTo(a - 6, f),
              q.closePath()
            ),
            open(a, t, 373, y - 6),
            open(377, t, b, y - 6),
            open(a, y - 2, 373, f),
            open(377, y - 2, b, f)
          ),
          0.6
        );
        for (const s of [-1, 1]) {
          const x = 375 + s * (w * 50 + 5);
          piece(
            g,
            '#f3a9bf',
            q => (
              q.moveTo(x, t - 7),
              q.lineTo(375, t - 7),
              q.quadraticCurveTo(375 + s * 8, t + 16, x, t + 34),
              q.closePath()
            ),
            0.5
          );
          ink(
            g,
            '#fbd3de',
            q => (
              q.moveTo(x - s * 9, t - 6),
              q.lineTo(x - s * 15, t - 6),
              q.quadraticCurveTo(x - s * 12, t + 14, x - s * 2, t + 30),
              q.closePath()
            )
          );
        }
        piece(g, '#e2b04a', box(a - 8, t - 11, w * 100 + 16, 5, 2.5), 0.4);
        // (a tart, a loaf, a pudding)
        const c = ['#d9606a', '#e0a058', '#8fd0c2'][i];
        piece(
          g,
          HUE.woodLight,
          q => (q.moveTo(384, f - 7), q.lineTo(410, f - 7), q.lineTo(406, f), q.lineTo(388, f), q.closePath()),
          0.4
        );
        piece(
          g,
          c,
          q => (
            q.moveTo(386, f - 7),
            q.quadraticCurveTo(388, f - 19, 397, f - 18),
            q.quadraticCurveTo(406, f - 19, 408, f - 7),
            q.closePath()
          ),
          0.3
        );
        ink(g, '#fff1d2', U(E(393, f - 13, 1.8, 1.8), E(401, f - 12, 1.8, 1.8)));
      },
      [a - 10, t - 12, b + 10, f + 9],
      z
    )
  );
}

export function worksRoom(root, D) {
  const add = m => (root.add(m), m),
    solid = (x0, x1, y0, y1, z0, z1, c) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry((x1 - x0) / 100, (y1 - y0) / 100, z1 - z0), paper(c));
      m.position.set(X((x0 + x1) / 2), Y((y0 + y1) / 2), (z0 + z1) / 2);
      // (the house's own floors and posts would keep the sun out of every room below them)
      m.receiveShadow = true;
      return add(m);
    },
    back = -D / 2 + 0.06;
  papers(add, D);
  WINDOWS.forEach((w, i) => pane(add, back + 0.03, w, i));
  // the floors: whole at the back, and open in the middle where the sweets come through
  for (const [, y] of STOREYS.slice(0, 4)) {
    solid(74, 322, y, y + 10, back, -0.13, HUE.woodLight);
    solid(428, 740, y, y + 10, back, -0.13, HUE.woodLight);
    solid(322, 428, y, y + 10, back, -0.6, HUE.woodLight);
    for (const [a, b] of [
      [72, 324],
      [426, 742]
    ])
      add(
        part(
          g => {
            piece(g, HUE.wood, box(a, y, b - a, 12, 2), 0.7);
            const n = Math.round((b - a) / 16);
            piece(
              g,
              '#fff1d2',
              q => {
                q.moveTo(a, y);
                q.lineTo(b, y);
                q.lineTo(b, y + 4);
                for (let i = n; i > 0; i--)
                  q.quadraticCurveTo(a + ((b - a) * (i - 0.5)) / n, y + 12, a + ((b - a) * (i - 1)) / n, y + 4);
                q.closePath();
              },
              0.3
            );
          },
          [a, y, b, y + 12],
          -0.115
        )
      );
  }
  // the two posts beside the opening carry the floors and the ways
  for (const x of [326, 424]) solid(x - 6, x + 6, 154, 838, -0.24, -0.125, HUE.wood);
  // the lift: two posts, a rope and a bucket
  for (const x of [20, 68]) solid(x - 3.5, x + 3.5, 6, 1000, -0.1, -0.03, HUE.wood);
  solid(41.5, 46.5, 14, 940, -0.05, -0.02, '#efd9a8');
  const swings = B.flaps.map(f => seesaw(add, f)),
    choc = chocolate(add, solid);
  B.lines.forEach((l, i) => {
    if (!l.bare && !(i >= 7 && i <= 11)) plain(add, l);
  });
  const bucket = add(
    part(
      g => {
        g.translate(44, 100);
        piece(
          g,
          '#b8a0e6',
          q => (
            q.moveTo(-20, -9),
            q.lineTo(20, -9),
            q.quadraticCurveTo(18, 17, 9, 18),
            q.lineTo(-9, 18),
            q.quadraticCurveTo(-18, 17, -20, -9)
          ),
          0.8
        );
        piece(g, '#d3c3f2', box(-21, -12, 42, 7, 3), 0.3);
      },
      [22, 86, 66, 120],
      0.03,
      { at: [44, 100] }
    )
  );

  /* the sweets themselves: each its own card, drawn anew when it has changed */
  const cards = new Map(),
    SIZE = 84;
  const cardOf = b => {
    let c = cards.get(b.id);
    if (!c) {
      const cv = document.createElement('canvas');
      cv.width = cv.height = SIZE * 3;
      const map = new THREE.CanvasTexture(cv);
      map.colorSpace = THREE.SRGBColorSpace;
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(SIZE / 100, SIZE / 100),
        new THREE.MeshStandardMaterial({ map, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9 })
      );
      m.castShadow = true;
      m.customDepthMaterial = new THREE.MeshDepthMaterial({
        depthPacking: THREE.RGBADepthPacking,
        map,
        alphaTest: 0.5
      });
      m.userData.live = true;
      add(m);
      cards.set(b.id, (c = { m, cv, map, key: '' }));
    }
    const key =
      [...b.paint, b.len, b.air, b.choc, b.baked, b.wet > 0].map(v => Math.round(v * 24)).join() + b.spr.length;
    if (key !== c.key) {
      c.key = key;
      const g = c.cv.getContext('2d');
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, SIZE * 3, SIZE * 3);
      g.scale(3, 3);
      B.drawSweet(g, b, SIZE / 2, SIZE / 2, B.rad(b), 0);
      c.map.needsUpdate = true;
    }
    return c.m;
  };
  return {
    step(dt) {
      const t = B.now,
        inOven = B.oven.ball,
        b = B.focus && B.focus.st !== 'gone' ? B.focus : B.balls[0];
      swings.forEach(f => f());
      const glow = choc.step(dt, t, b);
      bucket.position.y = Y(B.lift.y + 4);
      const seen = new Set();
      for (const b of B.balls) {
        const m = cardOf(b),
          baking = b === inOven && B.oven.t > 0.3;
        seen.add(b.id);
        // (into the oven's mouth and out again; it rises while it bakes)
        const deep =
          b === inOven ? Math.min(1, B.oven.t / 0.3) * (B.oven.t > 1.3 ? Math.max(0, (1.4 - B.oven.t) / 0.1) : 1) : 0;
        m.position.set(X(b.x), Y(b.y), b.st === 'held' ? 0.3 : -0.25 * deep);
        m.rotation.z = -b.a;
        m.scale.setScalar(baking ? 1 + 0.24 * Math.sin(Math.min(1, (B.oven.t - 0.3) / 1.1) * Math.PI * 0.85) : 1);
      }
      for (const [id, c] of cards)
        if (!seen.has(id)) {
          root.remove(c.m);
          c.map.dispose();
          c.m.material.dispose();
          c.m.geometry.dispose();
          cards.delete(id);
        }
      return glow;
    },
    state: () => choc.state()
  };
}
