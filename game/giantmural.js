// The old drawing on the wall of the bell's cave (set-grot.js): the giant of the meadow asleep, and the bell beside his head,
// so that she sees whom the bell in the chest is for. It has to look thousands of years old, like the drawing in the egg's
// cave (mural.js): somebody drew it with a burnt stick and rubbed ochre into it with a hand. So: few lines, thick and thin,
// that do not quite meet, gone over twice, no even outline, nothing a pen or a computer would draw (no buttons, bows or
// lines round a ringing bell), and much of it worn away. He lies on his back as on the meadow, his head in the west, from the
// side: the cap with its pompom, the nose up, the beard in strokes, the big belly, his feet up. (No flowers on
// his belly here: drawn like this they were arrows stuck in him.)
import { THREE } from './kit.js';
import { pigment, carve } from './mural.js';

const W = 1500,
  H = 520,
  COAL = '#3f2c22',
  OCHRE = '#9a5a30',
  RED = '#a83a20';

function paint() {
  const { c, g, wear } = pigment(11, W, H, false);
  let n = 77;
  const r = () => {
    n = (n * 16807) % 2147483647;
    return n / 2147483647;
  };
  const speck = (x, y, s) => {
    g.beginPath();
    g.ellipse(x, y, s, s * (0.5 + 0.5 * r()), r() * 3, 0, 7);
    g.fill();
  };
  /** a smooth way through the points, a point every 3 or so */
  const through = p => {
    const out = [],
      at = i => p[Math.max(0, Math.min(p.length - 1, i))];
    for (let i = 0; i < p.length - 1; i++) {
      const [a, b, d, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)],
        m = Math.max(2, Math.round(Math.hypot(d[0] - b[0], d[1] - b[1]) / 3));
      for (let k = 0; k < m; k++) {
        const t = k / m;
        out.push(
          [0, 1].map(
            j =>
              0.5 *
              (2 * b[j] +
                (d[j] - a[j]) * t +
                (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t * t +
                (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t * t * t)
          )
        );
      }
    }
    return out;
  };
  /** a burnt stick drawn over rough rock: it shakes, presses now harder and now softer, and skips where the rock dips */
  const stick = (p, w = 15, col = COAL, passes = 2) => {
    const q = through(p);
    g.fillStyle = col;
    for (let pass = 0; pass < passes; pass++) {
      const [a, b, d, e] = [r() * 9, r() * 9, r() * 9, r() * 9],
        off = pass ? 5 : 0,
        from = pass ? Math.floor(q.length * r() * 0.25) : 0,
        to = pass ? Math.ceil(q.length * (0.7 + r() * 0.3)) : q.length;
      for (let i = from; i < to; i++) {
        const near = Math.min(i - from, to - 1 - i),
          press = (0.62 + 0.3 * Math.sin(i * 0.061 + a) + 0.2 * Math.sin(i * 0.17 + b)) * Math.min(1, 0.35 + near * 0.07),
          x = q[i][0] + Math.sin(i * 0.05 + d) * 3.5 + Math.sin(i * 0.19 + e) * 1.6 + off * Math.sin(i * 0.03 + a),
          y = q[i][1] + Math.sin(i * 0.057 + e) * 3.5 + Math.sin(i * 0.23 + d) * 1.6 + off * Math.cos(i * 0.035 + b),
          half = (w / 2) * (0.55 + 0.6 * press) * (pass ? 0.7 : 1);
        for (let k = 0; k < 9; k++) {
          g.globalAlpha = 0.25 + 0.65 * r() * press;
          const u = (r() + r() - 1) * half * 1.25;
          speck(x + u + (r() - 0.5) * 2, y + (r() + r() - 1) * half * 1.25, 1 + r() * 2.6);
        }
      }
    }
    g.globalAlpha = 1;
  };
  /** ochre rubbed on with a hand: thick here, bare there; `where(x, y)`: how much of it, 0 to 1 */
  const rub = (x0, y0, x1, y1, col, many, where) => {
    g.fillStyle = col;
    for (let i = 0; i < many; i++) {
      const x = x0 + r() * (x1 - x0),
        y = y0 + r() * (y1 - y0),
        cloud = 0.5 + 0.3 * Math.sin(x * 0.021 + y * 0.013) + 0.3 * Math.sin(y * 0.034 - x * 0.011);
      if (r() > where(x, y) * cloud) continue;
      g.globalAlpha = 0.12 + r() * 0.3;
      speck(x, y, 1.5 + r() * r() * 7);
    }
    g.globalAlpha = 1;
  };
  const round = (cx, cy, a, b) => (x, y) => Math.max(0, 1 - ((x - cx) / a) ** 2 - ((y - cy) / b) ** 2) ** 0.4;

  // the ochre first: his belly (most of it along its back and foot), his legs, his cap
  const belly = round(850, 470, 270, 335);
  rub(580, 120, 1130, 476, OCHRE, 9000, (x, y) => (y < 476 ? belly(x, y) * (0.45 + 0.6 * Math.abs((x - 850) / 270)) : 0));
  rub(1080, 370, 1330, 476, OCHRE, 1900, round(1200, 425, 150, 62));
  rub(270, 250, 470, 480, RED, 4200, round(372, 366, 98, 112));

  // his belly, a hill of one long line, and the line of his back, that stops and goes on
  stick(
    [
      [618, 452],
      [640, 330],
      [712, 202],
      [838, 132],
      [964, 160],
      [1052, 262],
      [1088, 372]
    ],
    27
  );
  stick(
    [
      [560, 480],
      [700, 488],
      [860, 482]
    ],
    14,
    COAL,
    1
  );
  stick(
    [
      [930, 486],
      [1100, 480],
      [1290, 486]
    ],
    15,
    COAL,
    1
  );
  // his legs, and his feet up
  stick(
    [
      [1078, 376],
      [1180, 366],
      [1296, 384]
    ],
    17
  );
  stick(
    [
      [1296, 388],
      [1310, 322],
      [1342, 284],
      [1364, 306],
      [1370, 400],
      [1354, 482]
    ],
    20
  );
  stick(
    [
      [1384, 338],
      [1410, 298],
      [1430, 324],
      [1432, 416],
      [1416, 476]
    ],
    15,
    COAL,
    1
  );
  // his arm over his belly, three fingers
  stick(
    [
      [668, 420],
      [748, 366],
      [836, 300]
    ],
    20
  );
  for (const [x, y] of [
    [866, 262],
    [886, 288],
    [878, 318]
  ])
    stick(
      [
        [832, 302],
        [x, y]
      ],
      9,
      COAL,
      1
    );
  // his head from the side, looking up: brow, the big nose, the lip
  stick(
    [
      [440, 256],
      [476, 262],
      [496, 254],
      [512, 226],
      [542, 220],
      [566, 242],
      [562, 270],
      [584, 288]
    ],
    15
  );
  stick(
    [
      [436, 470],
      [500, 484],
      [556, 474]
    ],
    14,
    COAL,
    1
  );
  // his shut eye
  stick(
    [
      [462, 300],
      [474, 324],
      [500, 322]
    ],
    11,
    COAL,
    1
  );
  // the beard: many strokes down from his chin
  for (const [x, y, u, v] of [
    [582, 292, 634, 306],
    [562, 292, 640, 330],
    [548, 312, 632, 366],
    [536, 336, 622, 402],
    [524, 362, 604, 436],
    [512, 390, 578, 460]
  ])
    stick(
      [
        [x, y],
        [(x + u) / 2 + 5, (y + v) / 2 - 7],
        [u, v]
      ],
      11,
      COAL,
      1
    );
  // the cap over the crown of his head, and its pompom
  stick(
    [
      [446, 246],
      [372, 254],
      [300, 306],
      [276, 372],
      [314, 446],
      [430, 482]
    ],
    18
  );
  stick(
    [
      [444, 240],
      [424, 330],
      [434, 480]
    ],
    20
  );
  rub(222, 332, 284, 398, COAL, 700, round(252, 366, 30, 30));

  // the bell beside his head: a bow of a line, its lip, the clapper, red rubbed into it
  // (lifted off the ground, level with his face)
  g.save();
  g.translate(0, -110);
  rub(96, 296, 204, 430, RED, 2600, (x, y) => (Math.abs(x - 150) < 14 + (y - 296) * 0.3 ? 1 : 0));
  stick(
    [
      [100, 424],
      [122, 380],
      [130, 322],
      [150, 298],
      [172, 324],
      [180, 382],
      [204, 420]
    ],
    12,
    RED
  );
  stick(
    [
      [92, 428],
      [150, 434],
      [210, 424]
    ],
    12,
    RED
  );
  rub(138, 436, 164, 464, RED, 260, round(151, 450, 13, 13));
  g.restore();

  // the years: flakes of rock gone, and cracks that run right through it
  wear(0.26, 46);
  g.globalCompositeOperation = 'destination-out';
  for (const [x, y, a, l] of [
    [700, 90, 1.25, 430],
    [1120, 300, 2.0, 230],
    [330, 230, 0.75, 210],
    [900, 330, 0.25, 300]
  ]) {
    let [u, v, t] = [x, y, a];
    for (let i = 0; i < l; i += 4) {
      t = a + (t - a) * 0.94 + (r() - 0.5) * 0.5;
      u += Math.cos(t) * 4;
      v += Math.sin(t) * 4;
      g.globalAlpha = 0.9;
      speck(u, v, 1.5 + r() * 2.5);
    }
  }
  return c;
}

/** the drawing, `wide` steps wide, its bottom middle at the group's own (0, 0); nothing is behind it, so put it just before a
 *  flat wall. draw(): paint it, once, when she comes into the cave */
export function giantMural(wide = 3.2) {
  const tall = (wide * H) / W,
    blank = document.createElement('canvas');
  blank.width = blank.height = 4;
  const map = new THREE.CanvasTexture(blank);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(wide, tall),
    new THREE.MeshStandardMaterial({ map, roughness: 0.95, transparent: true, depthWrite: false, opacity: 0.8 })
  );
  m.position.y = tall / 2;
  m.renderOrder = 1;
  m.receiveShadow = true;
  m.castShadow = false;
  const g = new THREE.Group();
  g.add(m);
  m.userData.live = g.userData.live = true;
  let drawn = false;
  return {
    g,
    draw() {
      if (drawn) return;
      drawn = true;
      // (only a breath of a groove under it: a bright lip all round made it a sticker)
      const flat = paint(),
        cut = carve(flat, 43, 0, 0.45),
        out = document.createElement('canvas');
      out.width = W;
      out.height = H;
      const q = out.getContext('2d');
      q.globalAlpha = 0.45;
      q.drawImage(cut, 0, 0);
      q.globalAlpha = 1;
      q.drawImage(flat, 0, 0);
      map.image = out;
      map.dispose();
      map.needsUpdate = true;
    }
  };
}
