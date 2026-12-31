// The old drawing on the wall of the bell's cave (set-grot.js): the giant of the meadow asleep, and the bell beside his head,
// so that she sees whom the bell in the chest is for. Cut into the rock like the drawing in the egg's cave (mural.js), with
// the same earth paint. He lies as he does on the meadow (GIANT in giant.js): his head in the west with the woolly hat and
// its pompom, the round nose, the beard, flowers on his belly, his toe out of his boot. Only the bell is red.
import { THREE } from './kit.js';
import { pigment, carve } from './mural.js';

const W = 1500,
  H = 520,
  COAL = '#5a3d28',
  RED = '#d8371f',
  GROUND = 486;

/** a round of points: middle, half its size, its turn */
const oval = (x, y, a, b, turn = 0) =>
  [...Array(14)].map((_, i) => {
    const t = (i / 14) * 2 * Math.PI,
      [u, v] = [Math.cos(t) * a, Math.sin(t) * b];
    return [x + u * Math.cos(turn) - v * Math.sin(turn), y + u * Math.sin(turn) + v * Math.cos(turn)];
  });

function paint() {
  const p = pigment(11, W, H, false),
    g = p.g,
    line = (pts, w = 13, o = {}, col = COAL) => p.line(pts, w, col, o),
    /** a line all round, and nothing of what lies behind it seen through it */
    shape = (pts, w = 13, col = COAL, o = {}) => {
      g.globalCompositeOperation = 'destination-out';
      p.fill(pts, '#000');
      g.globalCompositeOperation = 'source-over';
      line(pts, w, { closed: true, ...o }, col);
    };

  // the ground he lies on
  line([
    [40, GROUND + 14],
    [420, GROUND + 8],
    [900, GROUND + 14],
    [1470, GROUND + 7]
  ]);

  // his boots, toes up, the far one behind; the near one with his big toe out
  const boot = (x, y) => [
    [x, y],
    [x + 2, y - 130],
    [x + 40, y - 204],
    [x + 92, y - 214],
    [x + 124, y - 160],
    [x + 126, y]
  ];
  shape(boot(1262, GROUND - 14));
  // his legs
  shape([
    [1010, GROUND],
    [1010, 352],
    [1120, 338],
    [1330, 352],
    [1340, GROUND]
  ]);
  shape(oval(1410, 262, 21, 25), 10);
  shape(boot(1316, GROUND));
  line(
    [
      [1318, GROUND - 26],
      [1440, GROUND - 26]
    ],
    9
  );

  // his big round belly, with the flowers that grow on it
  for (const [x, y, h, lean] of [
    [790, 128, 52, -14],
    [886, 104, 62, 4],
    [986, 132, 52, 16]
  ]) {
    line(
      [
        [x, y + 14],
        [x + lean, y - h + 14]
      ],
      7
    );
    for (let i = 0; i < 5; i++) {
      const t = i * 1.257 - 1.57;
      p.fill(oval(x + lean + Math.cos(t) * 13, y - h + Math.sin(t) * 13, 4, 4), COAL);
    }
  }
  shape([
    [640, GROUND],
    [652, 330],
    [716, 186],
    [820, 122],
    [940, 116],
    [1046, 176],
    [1104, 320],
    [1112, GROUND]
  ]);
  // his arm, the hand on his belly
  line([
    [742, 420],
    [800, 352],
    [856, 300]
  ]);
  line([
    [800, 452],
    [856, 388],
    [902, 336]
  ]);
  shape(oval(896, 298, 42, 34, -0.5), 11);
  for (const [x, y] of [
    [912, 284],
    [920, 302]
  ])
    line(
      [
        [x, y],
        [x + 20, y - 8]
      ],
      6
    );

  // his head, looking up
  shape(oval(520, 356, 122, 116));
  // the beard, a cloud over his chin and down his chest, its locks all combed one way (short curls in it looked like a second
  // sleeping face)
  shape([
    [556, 486],
    [560, 440],
    [584, 404],
    [622, 398],
    [650, 372],
    [692, 372],
    [716, 392],
    [756, 396],
    [774, 424],
    [806, 440],
    [806, 474],
    [770, 490],
    [660, 492]
  ]);
  for (const [x, y, l] of [
    [628, 432, 62],
    [664, 410, 74],
    [650, 462, 86]
  ])
    line(
      [
        [x, y],
        [x + l * 0.5, y + 5],
        [x + l, y + 16]
      ],
      7
    );
  // the woolly hat pulled over the crown of his head, its brim and its pompom
  shape([
    [470, 222],
    [400, 226],
    [346, 274],
    [326, 344],
    [350, 420],
    [410, 470],
    [462, 482]
  ]);
  p.fill(
    [
      [462, 214],
      [494, 212],
      [508, 340],
      [484, 484],
      [448, 488],
      [462, 350]
    ],
    COAL
  );
  p.fill(oval(300, 352, 27, 27), COAL);
  // shut eyes, and the big round nose: open, since filled in it is an animal's
  for (const [x, y] of [
    [550, 286],
    [612, 296]
  ])
    line(
      [
        [x - 20, y - 6],
        [x - 9, y + 9],
        [x + 8, y + 9],
        [x + 20, y - 5]
      ],
      9
    );
  shape(oval(588, 352, 32, 27), 11);

  // the bell beside his head, as big as his face: its bow, its body, the lip, the clapper; and two lines on either side, it rings
  const bx = 150,
    by = 206;
  shape(oval(bx, by + 212, 17, 16), 10, RED);
  p.fill(oval(bx, by + 212, 11, 10), RED);
  p.fill(
    [
      [bx, by],
      [bx + 38, by + 16],
      [bx + 54, by + 68],
      [bx + 62, by + 136],
      [bx + 92, by + 178],
      [bx, by + 190],
      [bx - 92, by + 178],
      [bx - 62, by + 136],
      [bx - 54, by + 68],
      [bx - 38, by + 16]
    ],
    RED
  );
  shape(oval(bx - 30, by - 14, 28, 18, 0.4), 10, RED);
  shape(oval(bx + 30, by - 14, 28, 18, -0.4), 10, RED);
  for (const s of [-1, 1])
    for (const [d, h] of [
      [96, 34],
      [126, 52]
    ])
      line(
        [
          [bx + s * d, by + 70 - h],
          [bx + s * (d + 14), by + 70],
          [bx + s * d, by + 70 + h]
        ],
        9,
        {},
        RED
      );
  p.wear(0.2, 26);
  return p.c;
}

/** the drawing, `wide` steps wide, its bottom middle at the group's own (0, 0); nothing is behind it, so put it just before a
 *  flat wall. draw(): paint it, once, when she comes into the cave */
export function giantMural(wide = 4.6) {
  const tall = (wide * H) / W,
    blank = document.createElement('canvas');
  blank.width = blank.height = 4;
  const map = new THREE.CanvasTexture(blank);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(wide, tall),
    new THREE.MeshStandardMaterial({ map, roughness: 0.95, transparent: true, depthWrite: false, opacity: 0.7 })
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
      map.image = carve(paint(), 43, 0.9);
      map.dispose();
      map.needsUpdate = true;
    }
  };
}
