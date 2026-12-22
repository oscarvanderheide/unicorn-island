// The forest's crossing (Oscar, 2026-11-29: "a signpost would be nice but it needs more. its just a weird place. you can
// redesign some paths and whatnot"). The paths from the bridge, to the cave, to the cabin and the witch, and east to the
// orchard and the oak all start at one round place now: a ring of trodden earth round an old silver beech, a signpost at
// its foot, and a ring of thick bushes round the clearing. It is where hide and seek is played (PLAN.md had "hide and seek
// in the bushes" for the forest, and the bushes stood there in grey):
//   a tap on the beech   she walks up to it, stands against the trunk facing us with her hands over her eyes and counts
//                        (ten notes, a paper number floating up with each, the camera close on her), while her sister
//                        runs in and crouches behind one of the bushes
//   then                 she takes her hands away: find her. Coming near the right bush, it rustles and the top of her sister's head
//                        peeks over it, now and then. A tap on a bush: she walks over and looks behind it; the wrong one,
//                        a little bird flutters out of it and somewhere her sister giggles (and peeks); the right one, her
//                        sister jumps up laughing, and they hop together (a coin, the first time)
//   again                her sister waits by the beech a while: a tap on the beech and she hides somewhere else. Walk off
//                        and she runs home
// The signpost is one card cut like the rest (STYLE.md): four boards with pictures, no words, pointing the way the paths go:
// the egg's cave (up and right), the witch (left), the treehouse (right), the village (down and right, the bridge).
import { THREE, paper, rng, facet } from './kit.js';
import { prints } from './walkfx.js';
import { standCard } from './cardfield.js';
import { E, S as SM, C, U, P, piece, ink, line } from './cut.js';
import { come, run, home, mine } from './sister.js';

/* ---------------- the signpost card ---------------- */
const WOOD = '#B48A5E',
  WOOD2 = '#8D6A48',
  BOARD = '#F3E6CC',
  BOARD2 = '#D9C3A0';
/** an arrow board from (x, y) (its middle), `w` long, pointing `dir` (1 right, -1 left), tipped by `tilt` radians */
function board(g, x, y, w, dir, tilt, icon) {
  g.save();
  g.translate(x, y);
  g.rotate(tilt);
  g.scale(dir, 1);
  const h = 46,
    half = w / 2;
  piece(
    g,
    BOARD2,
    P([
      [-half, -h / 2],
      [half - 18, -h / 2],
      [half + 6, 0],
      [half - 18, h / 2],
      [-half, h / 2]
    ])
  );
  ink(
    g,
    BOARD,
    P([
      [-half + 4, -h / 2 + 4],
      [half - 20, -h / 2 + 4],
      [half - 1, 0],
      [half - 20, h / 2 - 4],
      [-half + 4, h / 2 - 4]
    ])
  );
  ink(g, WOOD2, E(-half + 9, 0, 3, 3));
  ink(g, WOOD2, E(half - 24, 0, 3, 3)); // two nails
  g.scale(dir, 1);
  icon(g, -dir * 6);
  g.restore();
}
const icons = {
  grot: (g, x) => {
    piece(
      g,
      '#A9A2B8',
      SM([
        [x - 27, 18],
        [x - 24, 2],
        [x - 13, -14],
        [x + 2, -20],
        [x + 17, -13],
        [x + 26, 2],
        [x + 28, 18]
      ])
    );
    ink(
      g,
      '#CBC5D6',
      SM([
        [x - 17, -3],
        [x - 8, -13],
        [x + 6, -16],
        [x + 1, -9],
        [x - 10, -1]
      ])
    );
    ink(
      g,
      '#3E3850',
      SM([
        [x - 11, 18],
        [x - 10, 3],
        [x - 5, -5],
        [x + 1, -7],
        [x + 7, -4],
        [x + 11, 4],
        [x + 12, 18]
      ])
    );
    ink(g, '#7FA676', E(x, 19, 28, 3));
  }, // the cave: a hump of rock with a big dark mouth (Oscar: show the cave, not the egg)
  heks: (g, x) => {
    piece(
      g,
      '#7A4F9A',
      P([
        [x - 20, 14],
        [x + 20, 14],
        [x + 8, 8],
        [x + 4, -18],
        [x - 4, -12],
        [x - 9, 8]
      ])
    );
    ink(
      g,
      '#C7B4EE',
      P([
        [x - 9, 6],
        [x + 8, 6],
        [x + 9, 10],
        [x - 10, 10]
      ])
    );
    ink(g, '#F2C83F', E(x + 1, -2, 3, 3));
  },
  hut: (g, x) => {
    piece(g, '#608449', U(E(x - 10, -5, 9, 10), E(x + 10, -5, 9, 10), E(x, -10, 12, 8)));
    ink(g, '#795035', C(x, 2, x, 16, 3));
    ink(
      g,
      '#f4cc87',
      P([
        [x - 10, -4],
        [x + 10, -4],
        [x + 10, 7],
        [x - 10, 7]
      ])
    );
    ink(
      g,
      '#ae4940',
      P([
        [x - 14, -3],
        [x, -14],
        [x + 14, -3]
      ])
    );
    ink(g, '#634131', U(C(x - 13, 7, x + 13, 7, 1.8), E(x, -0.5, 2.7, 2.7)));
    for (const dx of [-11, -5]) ink(g, WOOD2, C(x + dx, 8, x + dx, 17, 1));
    for (const y of [11, 15]) ink(g, WOOD2, C(x - 11, y, x - 5, y, 1));
  },
  dorp: (g, x) => {
    piece(
      g,
      '#F6EFE2',
      P([
        [x - 13, -2],
        [x + 13, -2],
        [x + 13, 16],
        [x - 13, 16]
      ])
    );
    piece(
      g,
      '#E98F8F',
      P([
        [x - 17, 0],
        [x, -16],
        [x + 17, 0]
      ])
    );
    ink(
      g,
      '#8D6A48',
      P([
        [x - 3, 6],
        [x + 4, 6],
        [x + 4, 16],
        [x - 3, 16]
      ])
    );
  }
};
/** the signpost with its boards as `boards` says, top to bottom: [icon, 1 right or -1 left, tilt] */
function drawWegwijzer(g, f, boards = SIGN0) {
  piece(
    g,
    WOOD2,
    P([
      [94, 300],
      [94, 30],
      [102, 22],
      [110, 30],
      [110, 300]
    ])
  );
  ink(
    g,
    WOOD,
    P([
      [98, 298],
      [98, 32],
      [102, 28],
      [106, 32],
      [106, 298]
    ])
  );
  ink(g, '#7FA676', E(102, 298, 30, 7)); // moss at its foot
  boards.forEach(([icon, dir, tilt], i) => board(g, dir > 0 ? 128 : 76, 62 + i * 55, 128, dir, tilt, icons[icon]));
}
// (as it was drawn for the old camera, before it knew where the camera is)
const SIGN0 = [
  ['grot', 1, -0.22],
  ['heks', -1, 0.04],
  ['hut', 1, 0.03],
  ['dorp', 1, 0.26]
];
export const WEGWIJZER = { w: 220, h: 310, draw: drawWegwijzer, frames: 1, size: 1.75, thing: true };

/* ---------------- the numbers she counts ---------------- */
// (Oscar, 2026-12-22: "there's counting in letters from 1 to 10. use the same style that is used for the z's when they are
// sleeping": paper letters on a cream one a little bigger, as set-huis.js's Z's, not quite straight)
const GLYPHS = {
  0: [[[50, 14], [72, 28], [74, 62], [50, 86], [28, 70], [26, 36], [50, 14]]],
  1: [[[32, 32], [54, 13], [52, 87]]],
  2: [[[27, 31], [48, 13], [72, 25], [70, 45], [26, 85], [76, 84]]],
  3: [[[27, 17], [70, 15], [46, 45], [73, 60], [65, 83], [27, 84]]],
  4: [[[62, 87], [64, 13], [23, 63], [80, 61]]],
  5: [[[71, 14], [33, 16], [30, 47], [61, 43], [74, 65], [57, 85], [27, 82]]],
  6: [[[66, 14], [37, 40], [28, 66], [46, 86], [69, 78], [70, 57], [48, 49], [31, 62]]],
  7: [[[25, 17], [75, 14], [43, 87]]],
  8: [[[50, 49], [30, 33], [50, 13], [70, 31], [50, 49], [27, 68], [50, 87], [73, 66], [50, 49]]],
  9: [[[69, 37], [50, 51], [30, 40], [35, 20], [57, 13], [71, 28], [69, 55], [58, 87]]]
};
const NUMBER_COLOURS = ['#e8707f', '#e79a4b', '#d9ad2f', '#82ab52', '#4aa6a0', '#6b93d0', '#9a7fd0'];
const NUMBERS = Array.from({ length: 10 }, (_, k) => {
  const text = String(k + 1),
    w = text.length === 1 ? 100 : 160;
  return {
    w,
    h: 100,
    frames: 1,
    size: 0.34,
    thing: true,
    draw(g) {
      const strokes = r =>
        U(
          ...[...text].flatMap((d, j) =>
            GLYPHS[d].flatMap(pts =>
              pts.slice(1).map((q, i) => C(pts[i][0] + j * 62, pts[i][1], q[0] + j * 62, q[1], r))
            )
          )
        );
      piece(g, '#FBF5EA', strokes(12));
      piece(g, NUMBER_COLOURS[k % NUMBER_COLOURS.length], strokes(6.5), 0.5);
    }
  };
});

/* ---------------- the old beech ---------------- */
/** a leafy lump of paper: one piece cut round a few overlapping ovals ([x, y, r], a little flatter than round) */
const lumps = (g, col, list, lift = 1, flat = 0.8) =>
  piece(g, col, U(...list.map(([x, y, r]) => E(x, y, r, r * flat))), lift);
/** the beech's crown cut from paper (Oscar, 2026-12-01: "make everything but the world itself paper style"): wide and low,
 *  four greens, the lightest on top where the sun is. 440 x 210, the lumps' lowest edge near the bottom: the trunk and the
 *  branches (folded, behind it) go up into it */
const BEECH_CROWN = {
  w: 440,
  h: 210,
  draw(g) {
    lumps(g, '#7e9a55', [
      [56, 150, 40],
      [110, 128, 58],
      [190, 104, 70],
      [270, 104, 70],
      [340, 124, 58],
      [388, 152, 38],
      [150, 160, 44],
      [240, 162, 48],
      [320, 166, 40],
      [90, 168, 30]
    ]);
    lumps(g, '#8faa5e', [
      [112, 118, 44],
      [186, 90, 56],
      [266, 90, 54],
      [338, 116, 42],
      [228, 130, 48]
    ]);
    lumps(g, '#a3b96a', [
      [160, 80, 34],
      [236, 66, 40],
      [306, 88, 30]
    ]);
    lumps(
      g,
      '#b2c47a',
      [
        [206, 58, 22],
        [140, 98, 16]
      ],
      0.6
    );
    for (const [x, y, rx] of [
      [122, 136, 22],
      [196, 112, 26],
      [278, 118, 24],
      [350, 140, 18]
    ])
      ink(g, 'rgba(255,255,235,.16)', E(x, y, rx, rx * 0.3, -0.2));
  }
};
/** x, z: its foot (the set's measure: the set's root is in it; figures and her are in the world's). Silver bark, roots spreading
 *  on the ground, a wide low crown: no other tree on any island looks like it. Its trunk, roots and branches are folded card
 *  (few sides, crisp edges), its crown a paper card turned to the camera. A tap gives `onTap` (hide and seek) */
function beech(S, x, z, onTap) {
  const [wx, wz] = S.at([x, z]),
    g = new THREE.Group();
  g.position.set(x, S.heightAt(wx, wz) ?? 0, z);
  S.root.add(g);
  const bark = paper('#b8b3a6'),
    bark2 = paper('#a29d90');
  const trunk = new THREE.Mesh(facet(new THREE.CylinderGeometry(0.3, 0.46, 2.0, 6)), bark);
  trunk.position.y = 1.0;
  trunk.rotation.z = 0.05;
  trunk.castShadow = trunk.receiveShadow = true;
  g.add(trunk);
  // its roots: low humps where the trunk flares into the ground, like a big friendly foot (Oscar, 2026-11-30: the pointed
  // roots it had, cones lying on the grass, made it look scary). Now squat six-sided folds of card, flat on top
  const hump = facet(new THREE.CylinderGeometry(0.5, 1, 1, 6));
  hump.translate(0, 0.5, 0);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * 6.283 + 0.4,
      r = new THREE.Mesh(hump, i % 2 ? bark : bark2);
    r.position.set(Math.cos(a) * 0.36, 0, Math.sin(a) * 0.36);
    r.rotation.y = -a;
    r.scale.set(0.42, 0.22, 0.2);
    r.castShadow = r.receiveShadow = true;
    g.add(r);
  }
  {
    const foot = new THREE.Mesh(hump, bark);
    foot.scale.set(0.56, 0.28, 0.56);
    foot.castShadow = foot.receiveShadow = true;
    g.add(foot);
  }
  for (const [dx, y, dz, a] of [
    [-0.36, 1.9, 0, 0.9],
    [0.34, 2.05, 0.05, -0.8]
  ]) {
    const b = new THREE.Mesh(facet(new THREE.CylinderGeometry(0.08, 0.14, 0.9, 5)), bark);
    b.position.set(dx, y, dz);
    b.rotation.z = a;
    b.castShadow = true;
    g.add(b);
  }
  // the crown: a card a little in front of the trunk's top, so the branches go up behind it into the leaves; it turns to the
  // camera round the trunk (turn), and wobbles when tapped (crown)
  const crown = new THREE.Group();
  crown.position.y = 2.75;
  crown.userData.live = true;
  g.add(crown);
  const turn = new THREE.Group();
  turn.position.y = -0.82;
  crown.add(turn);
  const leaves = standCard(BEECH_CROWN, 2.1);
  leaves.position.z = 0.3;
  turn.add(leaves);
  S.solid({ x, z, r: 0.58 });
  S.tap(g, onTap, 'beuk');
  let wob = 0;
  return {
    g,
    at: [wx, wz],
    shake() {
      wob = 1;
    },
    step(dt) {
      if (wob > 0) {
        wob = Math.max(0, wob - dt * 1.8);
        crown.rotation.z = Math.sin(wob * 20) * 0.03 * wob;
      }
      const [cx, cz] = S.camAt();
      turn.rotation.y = Math.atan2(cx - wx, cz - wz) * 0.85;
    }
  };
}

/* ---------------- the bushes she hides behind ---------------- */
/** a leafy forest shrub (Oscar, 2026-12-22: the young firs looked like the tips of trees): a low, wide thicket of
 *  single pointed leaves, darkest at the back, a couple of twigs showing underneath and two fern fronds at its foot; its
 *  greens are the wood's own. Rainbow berries hang on the front. `v` (0..3) its own cut. 170 x 112: her sister crouched
 *  behind it is hidden and her head shows when she peeks */
const bushDrawing = v => ({
  w: 170,
  h: 112,
  draw(g) {
    const R = rng(700 + v * 31),
      j = k => (R() - 0.5) * k;
    // one leaf from (x, y) pointing the way `a` (0 = right, -PI/2 = up), `n` long, with its midrib
    const leaf = (col, x, y, a, n, lift) => {
      const c = Math.cos(a),
        s = Math.sin(a),
        at = (u, w) => [x + c * u * n - s * w * n, y + s * u * n + c * w * n];
      piece(g, col, SM([at(0, 0), at(0.3, 0.3), at(0.68, 0.24), at(1.05, 0), at(0.68, -0.24), at(0.3, -0.3)]), lift);
      line(g, 'rgba(255,250,215,.28)', 1.2, [at(0.12, 0), at(0.82, 0)]);
    };
    for (const [x, y] of [
      [58, 66],
      [112, 62],
      [86, 56]
    ])
      line(g, '#6d4f38', 5, [
        [85, 110],
        [x + j(8), y]
      ]);
    // the dark heart of it, so nothing shows through
    piece(
      g,
      '#496c4a',
      SM([
        [18, 100],
        [22, 66],
        [48, 40],
        [86, 28],
        [124, 40],
        [150, 68],
        [152, 100],
        [120, 106],
        [52, 106]
      ]),
      1
    );
    // rings of leaves, outside in: [middle, half width, half height, how many, colour, length]
    for (const [cx, cy, rx, ry, n, col, len] of [
      [85, 74, 62, 44, 17, '#557b52', 25],
      [85, 80, 46, 30, 12, '#69905c', 24],
      [58, 84, 26, 18, 8, '#7fa567', 21],
      [116, 82, 26, 18, 8, '#7fa567', 21],
      [86, 62, 24, 18, 8, '#8cb06c', 20]
    ])
      for (let k = 0; k < n; k++) {
        const a = -Math.PI * 1.12 + (k / (n - 1)) * Math.PI * 1.24 + j(0.2);
        leaf(col, cx + Math.cos(a) * rx * 0.72 + j(6), cy + Math.sin(a) * ry * 0.72 + j(5), a + j(0.5), len + j(6), 0.55);
      }
    for (const [x, side] of [
      [30, -1],
      [140, 1]
    ])
      for (let k = 0; k < 6; k++) {
        const u = k / 5,
          px = x + side * u * 22,
          py = 108 - Math.sin(u * 2.2) * 26;
        leaf('#9dbb72', px, py, -Math.PI / 2 + side * (0.5 + u), 13 - k, 0.35);
        leaf('#8aab66', px, py, Math.PI / 2 - side * (1.5 - u), 11 - k, 0.35);
      }
  }
});
// All seven are independent cutouts. Each has a place to return to among the leaves.
const branches = [
  [0.19, 0.51],
  [-0.36, 0.35],
  [0.44, 0.35],
  [-0.13, 0.6],
  [0.03, 0.29],
  [-0.08, 0.43],
  [0.29, 0.25]
];
const dropGeo = new THREE.CircleGeometry(0.018, 7);
const ripe = color => ({
  w: 80,
  h: 80,
  draw(g) {
    piece(g, color, E(40, 42, 29, 28));
    ink(g, 'rgba(255,255,255,.13)', E(37, 39, 26, 24));
    ink(g, '#fff1ce', E(26, 33, 6, 4, -0.65));
    piece(g, '#739441', E(46, 15, 12, 5, -0.4), 0.4);
  }
});
function bush(S, x, z, seed, onTap, onSquish, templates) {
  // (x, z: the set's measure; what it gives back, the world's)
  const [wx, wz] = S.at([x, z]),
    g = new THREE.Group();
  g.position.set(x, S.heightAt(wx, wz) ?? 0, z);
  g.userData.live = true;
  S.root.add(g);
  // a paper card turned to the camera (it was five green balls and six red ones)
  const turn = new THREE.Group();
  g.add(turn);
  turn.add(standCard(bushDrawing(seed % 4), seed % 2 ? 0.94 : 1.03));
  S.solid({ x, z, r: 0.55 });
  S.tap(g, () => onTap(), 'struik' + seed);
  const inward = seed % 2 ? -1 : 1,
    random = rng(seed * 57);
  // A fan of landing spots facing the open lawn. Leave room between neighbouring fruit.
  const landings =
    seed !== 703
      ? [
          [0.7, 0.96],
          [0.08, 1.35],
          [1.35, 0.22],
          [0.5, 1.61],
          [0.96, 0.42],
          [0.15, 0.94],
          [1.09, 1.32]
        ]
      : [
          [1.14, 0.35],
          [1.38, -0.77],
          [0.9, -0.23],
          [1.72, 0.04],
          [0.85, -0.85],
          [1.64, 0.6],
          [1.34, -0.33]
        ];
  let wob = 0,
    next = 0,
    lastSpot = -1;
  const berries = branches.map(([bx, by], i) => {
    const { template, color } = templates[i];
    const card = template.clone();
    card.customDepthMaterial = template.customDepthMaterial;
    card.raycast = template.raycast;
    const berry = new THREE.Group();
    berry.userData.live = true;
    berry.add(card);
    const start = new THREE.Vector3(),
      end = new THREE.Vector3();
    let age = 0,
      spot = -1,
      squashed = false;
    function grow() {
      turn.add(berry);
      berry.position.set(inward * bx, by + (random() - 0.5) * 0.055, 0.015);
      berry.rotation.set(0, 0, 0);
      berry.scale.setScalar(1);
      berry.visible = true;
      card.rotation.z = (random() - 0.5) * 1.5;
      squashed = false;
      spot = -1;
    }
    grow();
    S.tap(
      berry,
      () => {
        if (spot === -1) return onTap(i);
        if (!squashed) S.walkThen(...S.at([end.x, end.z]), () => {});
      },
      'bes' + seed + '-' + i
    );
    return {
      get spot() {
        return spot;
      },
      state: () => (spot === -1 ? null : { at: S.at([berry.position.x, berry.position.z]), squash: squashed }),
      release(k) {
        spot = k;
        age = 0;
        S.root.attach(berry);
        start.copy(berry.position);
        const [dx, dz] = landings[k];
        end.set(x + (seed === 700 ? dx : -dx), 0.074, z + dz);
      },
      step(dt) {
        if (spot === -1) return;
        age += dt;
        if (age >= (squashed ? 4 : 22)) return grow();
        if (squashed) return;
        const fall = Math.min(1, age / 0.32),
          roll = Math.min(1, Math.max(0, (age - 0.32) / 0.82)),
          bounce = Math.min(1, roll * 3.6),
          progress = 0.26 * fall + 0.74 * roll * (2 - roll);
        berry.position.lerpVectors(start, end, progress);
        berry.position.y = start.y + (end.y - start.y) * fall * fall + 0.072 * Math.sin(Math.PI * bounce);
        card.rotation.z = (start.x - end.x) * roll * (2 - roll) * 13;
        const fx = wx + berry.position.x - x,
          fz = wz + berry.position.z - z;
        if (fall === 1 && S.girl.walking && !S.riding?.() && Math.hypot(S.girl.x - fx, S.girl.z - fz) < 0.25) {
          berry.visible = false;
          squashed = true;
          age = 0;
          S.sfx.pop();
          S.confetti(fx, 0.08, fz, [color, '#fff1ce'], 7, dropGeo, 0.55);
          onSquish(color);
        }
      }
    };
  });
  return {
    g,
    x: wx,
    z: wz,
    at: [wx, wz],
    fruit: () => berries.map(b => b.state()),
    drop(index) {
      let i = index ?? next;
      for (let n = 0; n < berries.length && berries[i].spot !== -1; n++) i = (i + 1) % berries.length;
      if (berries[i].spot !== -1) return;
      const free = landings.map((_, k) => k).filter(k => !berries.some(b => b.spot === k));
      if (!free.length) return;
      const choices = free.length > 1 ? free.filter(k => k !== lastSpot) : free;
      lastSpot = lastSpot < 0 ? 0 : choices[Math.floor(random() * choices.length)];
      berries[i].release(lastSpot);
      next = (i + 1) % berries.length;
    },
    shake(k = 1) {
      wob = Math.max(wob, k);
    },
    step(dt) {
      for (const b of berries) b.step(dt);
      if (wob > 0) {
        wob = Math.max(0, wob - dt * 2.2);
        g.rotation.z = Math.sin(wob * 26) * 0.07 * wob;
        g.scale.setScalar(1 + Math.sin(wob * 13) * 0.03 * wob);
      }
      const [cx, cz] = S.camAt();
      turn.rotation.y = Math.atan2(cx - wx, cz - wz) * 0.85;
    }
  };
}

/** the crossing: `c` the beech's foot, `spots` the bushes, both in the set's measure; `ways`: which way each board's path
 *  leaves the crossing, { grot, heks, hut, dorp: [dx, dz] } */
export function crossing(S, c, spots, ways) {
  const { girl, sfx } = S,
    [cx, cz] = S.at(c);
  // Just off the incoming path, clear of the trunk and the counting spot.
  const SP = [c[0] + 1.65, c[1] + 0.78];
  const sign = S.figure('wegwijzer', WEGWIJZER);
  [sign.x, sign.z] = S.at(SP);
  sign.face = 1;
  S.solid({ x: SP[0], z: SP[1], r: 0.16 });
  let signWob = 0;
  sign.onTap = () => {
    signWob = 1;
    sfx.click();
  };
  // The crossing has a fixed view. Project the exits once in that view.
  const yaw = -0.08;
  const boards = Object.keys(ways)
    .sort((a, b) => ways[a][1] - ways[b][1])
    .map(icon => {
      const [x, z] = ways[icon],
        side = x * Math.cos(yaw) - z * Math.sin(yaw),
        forward = -x * Math.sin(yaw) - z * Math.cos(yaw),
        dir = side >= 0 ? 1 : -1;
      return [icon, dir, -dir * Math.max(-0.45, Math.min(0.45, Math.atan2(forward, Math.abs(side)) * 0.5))];
    });
  const shown = boards.map(b => b.join()).join('|');
  sign.views.side = g => drawWegwijzer(g, 0, boards);
  sign.redress();
  sign.act = () => {
    sign.tilt = Math.sin(signWob * 18) * 0.05 * signWob;
  };

  const me = { mode: null, t: 0, at: -1, last: -1, peek: 0, peekT: 0, idle: 0, found: 0, rounds: 0, bird: 0 };
  const tree = beech(S, c[0], c[1], () => start());
  let stepsLeft = 0,
    juice = 0,
    juiceColor;
  const trail = prints(S, {
    walker: girl,
    col: '#c53356',
    tint: () => juiceColor,
    ground: '#b4c376',
    // (three times as long as at first: Oscar, 2026-12-22)
    life: 10.8,
    max: 40,
    lift: 0.042,
    on: () => {
      if (!stepsLeft || S.where() !== 'bos' || S.riding?.()) return false;
      stepsLeft--;
      return true;
    }
  });
  const fruit = ['#b83046', '#dc712e', '#e7b525', '#75a339', '#329c9c', '#4968bd', '#974daf'].map(color => {
    const card = standCard(ripe(color), 0.116);
    card.geometry.translate(0, -0.058, 0);
    return { template: card, color };
  });
  const bushes = spots.map(([x, z], i) =>
    bush(
      S,
      x,
      z,
      700 + i,
      index => look(i, index),
      color => {
        juiceColor = new THREE.Color(color);
        stepsLeft = 18;
        juice = 24;
      },
      fruit
    )
  );
  const COUNT = [523, 587, 659, 698, 784, 880, 988, 1047, 1175, 1319]; // ten notes up: one, two, three ... ten
  // where she counts: just in front of the trunk's roots, which reach about 0.8 out (at 0.62 her feet stood in them)
  const SPOT = [cx, cz + 1.02];
  const numbers = NUMBERS.map((spec, k) => {
    const f = S.figure('tel' + k, spec);
    f.thing = f.fx = true;
    f.g.visible = false;
    return f;
  });
  /** each number comes up over her head with its note and floats away, to one side and the other in turn */
  const count = t => {
    const head = t !== null && S.head(girl);
    numbers.forEach((f, k) => {
      const age = head ? (t - 0.5 - k * 0.45) / 1.1 : -1;
      f.g.visible = age > 0 && age < 1;
      if (!f.g.visible) return;
      const side = k % 2 ? 1 : -1;
      f.x = head.x + side * (0.16 + age * 0.34);
      f.z = head.z + 0.14;
      f.floatY = f.y = head.y + 0.02 + age * 0.55;
      f.tilt = side * (0.12 - age * 0.3);
      f.g.scale.setScalar(Math.min(1, age * 9, (1 - age) * 5));
    });
  };
  const countToy = {
    look: [cx, cz + 0.9],
    rate: 1,
    shot: {
      span: 4.2,
      tall: 3.6,
      rise: 0.14,
      riseTall: 0.24,
      ly: 0.25,
      min: 2.6,
      fx: 1,
      fz: 1,
      lag: 1,
      dof: 1.1,
      range: 1.4
    },
    step() {}
  }; // (close on her at the trunk: where her sister runs is not seen)
  // the bushes she may hide behind: the clearing's own, not the two out by the bluebells and the oak
  const HIDES = [0, 1, 4, 5, 6].filter(i => i < bushes.length);
  const hideAt = i => [bushes[i].x, bushes[i].z - 0.6]; // behind it, away from the camera
  const zs = () => (mine(S, me) ? S.zus() : null);

  function start() {
    if (S.playing() || ['count', 'found'].includes(me.mode)) {
      tree.shake();
      sfx.rustle();
      return;
    }
    me.going = 6;
    S.walkThen(
      SPOT[0],
      SPOT[1],
      () => {
        if (S.playing()) return;
        const free = HIDES.filter(i => i !== me.last),
          i = free[Math.floor(Math.random() * free.length)];
        const z = come(S, me, [bushes[i].x, bushes[i].z - 4]);
        if (!z) {
          tree.shake();
          sfx.rustle();
          return;
        }
        z.onTap = () => {
          if (me.mode === 'seek') look(me.at);
          else {
            z.hopV = 1.6;
            sfx.giggle();
          }
        };
        me.at = i;
        me.mode = 'count';
        me.t = 0;
        me.peek = 0;
        me.idle = 0;
        S.play(countToy);
        sfx.hello();
      },
      0.5
    );
  }
  function look(i, index) {
    const b = bushes[i];
    if (me.mode !== 'seek' || !HIDES.includes(i)) {
      b.drop(index);
      b.shake();
      sfx.rustle();
      return;
    }
    S.walkThen(
      b.x + (girl.x < b.x ? -0.75 : 0.75),
      b.z + 0.75,
      () => {
        // (in front of it and a little to the side, clear of it: she must be free to walk on)

        if (me.mode !== 'seek') return;
        girl.face = girl.x < b.x ? 1 : -1;
        b.shake();
        sfx.rustle();
        if (i === me.at) {
          me.mode = 'found';
          me.t = 0;
          me.found++;
          return;
        }
        // not here: a little bird flutters out, and somewhere her sister giggles and peeks
        me.bird = i;
        S.confetti(b.x, (b.g.position.y || 0) + 0.9, b.z, ['#b58a5e', '#e2c08a', '#7fa676'], 6, undefined, 2.2);
        sfx.flutter ? sfx.flutter() : sfx.peep();
        setTimeout(() => {
          if (me.mode === 'seek') {
            me.peek = 1;
            sfx.giggle();
            bushes[me.at].shake(0.5);
          }
        }, 700);
      },
      0.6
    );
  }

  return {
    tree,
    sign,
    bushes,
    state: () => ({
      mode: me.mode,
      at: me.at,
      found: me.found,
      peeking: me.peek > 0,
      sister: !!zs(),
      sign: shown,
      bushes: bushes.map(b => b.at),
      berries: bushes.map(b => b.fruit()),
      prints: trail.state(),
      stepsLeft
    }),
    step({ dt }) {
      tree.step(dt);
      for (const b of bushes) b.step(dt);
      juice = Math.max(0, juice - dt);
      if (!juice || S.where() !== 'bos') stepsLeft = 0;
      trail.step({ dt });
      if (signWob > 0) signWob = Math.max(0, signWob - dt * 2);
      const z = zs();
      if (me.mode !== 'count') {
        count(null);
        if (girl.poseName === 'hide') {
          girl.poseName = null;
          girl.setFrame(0, 'front');
        }
      }
      if (me.mode && !z) {
        if (S.playing() === countToy) S.stopPlay();
        me.mode = null;
        return;
      } // (she was taken away: home, or another moment)
      // her unicorn steps aside to wait beside the trunk, a step to her left, from the tap on the beech until the counting
      // is over: following her there, it ran into her, and while she counts it stood in front of her (not to her right:
      // there her sister waits between rounds)
      me.going = Math.max(0, (me.going || 0) - dt);
      const u = S.uni && !S.uni.away && !S.riding?.() ? S.uni : null;
      if (u && (me.going > 0 || me.mode === 'count')) {
        u.busy = true;
        if (me.uni !== u) me.via = u.x > SPOT[0] - 0.4 && u.z < SPOT[1] + 1.3;
        me.uni = u;
        // (from the trunk's right it goes round in front, past her and her sister, not through them)
        const [wx, wz] = me.via ? [SPOT[0] + 0.1, SPOT[1] + 1.5] : [SPOT[0] - 0.95, SPOT[1] + 0.35];
        if (me.via && Math.hypot(wx - u.x, wz - u.z) < 0.15) me.via = false;
        const dx = wx - u.x,
          dz = wz - u.z,
          d = Math.hypot(dx, dz),
          k = Math.min(1, (dt * 2.6) / Math.max(0.01, d));
        u.x += dx * k;
        u.z += dz * k;
        u.walking = d > 0.05;
        u.face = d > 0.05 ? (dx > 0 ? 1 : -1) : 1;
      } else if (me.uni) {
        me.uni.busy = false;
        me.uni.walking = false;
        me.uni = null;
      }
      if (!me.mode) return;
      me.t += dt;
      if (me.mode === 'count') {
        girl.view = 'front';
        girl.poseName = 'hide';
        count(me.t);
        girl.x += (SPOT[0] - girl.x) * Math.min(1, dt * 6);
        girl.z += (SPOT[1] - girl.z) * Math.min(1, dt * 6);
        COUNT.forEach((hz, k) => {
          const at = 0.5 + k * 0.45;
          if (me.t >= at && me.t - dt < at) sfx.note(hz);
        });
        const [hx, hz] = hideAt(me.at),
          there = run(z, hx, hz, dt, 3.4);
        if (there) {
          z.lift = Math.max(-0.72, (z.lift || 0) - dt * 3);
          z.view = 'front';
        }
        if (me.t > 8 && !there) {
          z.x = hx;
          z.z = hz;
          z.lift = -0.72;
        } // (never stuck)
        if (me.t >= 5.7 && (there || me.t > 8)) {
          if (S.playing() === countToy) S.stopPlay();
          girl.view = 'front';
          girl.poseName = null;
          count(null);
          girl.hopV = 2;
          sfx.chime();
          me.mode = 'seek';
          me.t = 0;
          me.peekT = 2;
        }
      } else if (me.mode === 'seek') {
        const [hx, hz] = hideAt(me.at);
        z.x = hx;
        z.z = hz;
        z.walking = false;
        z.view = 'front';
        const b = bushes[me.at],
          close = Math.hypot(girl.x - b.x, girl.z - b.z) < 2.4;
        me.peekT -= dt;
        if (close && me.peekT <= 0 && me.peek <= 0) {
          me.peek = 1;
          me.peekT = 3.6;
          b.shake(0.6);
          sfx.rustle();
        } // she cannot keep still when someone is near
        if (me.peek > 0) me.peek = Math.max(0, me.peek - dt * 1.1);
        z.lift = -0.72 + Math.sin((1 - me.peek) * Math.PI) * (me.peek > 0 ? 0.4 : 0);
        if (Math.hypot(girl.x - cx, girl.z - cz) > 11) {
          home(S, me, 1);
          me.mode = null;
        } // she walked off: her sister gives up and runs home
      } else if (me.mode === 'found') {
        z.lift = Math.min(0, (z.lift || 0) + dt * 4);
        if (me.t < dt * 1.5) {
          z.hopV = 3.4;
          girl.hopV = 2.6;
          sfx.giggle();
          S.confetti(
            z.x,
            (z.y || 0) + 1,
            z.z + 0.3,
            ['#f2a7c0', '#f6c6d8', '#fbf7ee', '#eac15a'],
            16,
            S.heartGeo || S.starGeo,
            2.4
          );
          S.coins.reward('verstoppertje', z.x, (z.y || 0) + 1.4, z.z);
        }
        if (me.t > 0.9 && me.t - dt <= 0.9) {
          z.hopV = 2.6;
          girl.hopV = 2.2;
          sfx.giggle();
        }
        if (me.t > 1.6) {
          me.last = me.at;
          me.rounds++;
          me.mode = 'again';
          me.t = 0;
        }
      } else if (me.mode === 'again') {
        // she waits by the beech: a tap on it and she hides again
        run(z, cx + 1.0, cz + 0.55, dt, 2.6);
        if (Math.hypot(z.x - cx - 1.0, z.z - cz - 0.55) < 0.1) {
          z.face = -1;
          z.view = 'side';
        }
        me.idle += dt;
        if (me.idle > 25 || Math.hypot(girl.x - cx, girl.z - cz) > 9) {
          home(S, me, 1);
          me.mode = null;
        }
      }
    }
  };
}
