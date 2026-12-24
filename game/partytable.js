// The party table on the candy island's square (docs/islands/regenboog-party-plan.md, step 2): a white cloth, and on it what
// the bears have ready for guests they do not know yet. Three small hats, one with a hole in it, just right for a horn.
// The stand of sweets, the balloons and the present come from the three places still to be built (the sweet works, the cloud
// wood, the paper works); until those are there, their things lie on the table already (`have`). A tap on a thing: it hops.
import { THREE, paper, slab, card, whiteEdge } from './kit.js';
import { E, P, S as SM, C, U, piece, ink, line } from './cut.js';
import { standCard } from './cardfield.js';

const DOTS = (g, pts, col) => pts.forEach(([x, y]) => ink(g, col, E(x, y, 4, 4)));
/** a paper party hat; `hole`: the one for a horn */
const hat = (col, dots, hole) => ({
  w: 90,
  h: 116,
  draw(g) {
    piece(
      g,
      col,
      SM([
        [45, 16],
        [58, 52],
        [80, 102],
        [45, 109],
        [10, 102],
        [32, 52]
      ]),
      0.8
    );
    DOTS(
      g,
      hole
        ? [
            [24, 94],
            [45, 99],
            [67, 93]
          ]
        : [
            [44, 46],
            [33, 70],
            [56, 72],
            [24, 94],
            [45, 95],
            [67, 93]
          ],
      dots
    );
    if (hole) {
      piece(g, '#fbf5ea', E(45, 66, 14, 17), 0.3);
      ink(g, '#5a3540', E(45, 66, 10, 13));
    }
    piece(g, '#fbf5ea', E(45, 17, 11, 11), 0.6);
  }
});
/** the three of them, by who they are for: her, her baby (the hole), her sister */
export const HATS = [hat('#4fa3d8', '#ffe08a'), hat('#8fd0c2', '#e98fb0', true), hat('#f2ca62', '#e98fb0')];
/** a stand of three plates with a sweet on each */
const SWEETS = {
  w: 170,
  h: 190,
  draw(g) {
    piece(g, '#7fc4b6', C(85, 178, 85, 26, 5, 4), 0.4);
    piece(g, '#7fc4b6', E(85, 178, 34, 6), 0.4);
    for (const [y, r] of [
      [150, 74],
      [96, 52],
      [46, 32]
    ])
      piece(g, '#9ed9cf', E(85, y, r, 9), 0.6);
    // (each looks like what was done to it: a round pink one dipped in chocolate, a long yellow one, a small lilac puff)
    piece(g, '#f08fb0', E(48, 126, 25, 22), 0.6);
    ink(
      g,
      '#7a4a3a',
      SM([
        [24, 118],
        [48, 100],
        [73, 118],
        [64, 124],
        [56, 117],
        [46, 126],
        [34, 117]
      ])
    );
    piece(g, '#f2c65c', C(98, 132, 134, 126, 13, 13), 0.6);
    for (const x of [104, 116, 128])
      line(g, '#fff3c4', 4, [
        [x - 4, 143 - (x - 104) * 0.16],
        [x + 4, 117 - (x - 104) * 0.16]
      ]);
    piece(g, '#bba6ea', U(E(70, 76, 14, 12), E(88, 70, 16, 15), E(102, 79, 12, 10)), 0.6);
    DOTS(
      g,
      [
        [74, 72],
        [87, 64],
        [98, 74],
        [86, 78]
      ],
      '#fff6e8'
    );
    piece(g, '#f4a6c4', E(85, 26, 15, 13), 0.6);
    ink(g, 'rgba(255,255,255,.7)', E(80, 21, 4, 3));
  }
};
/** three balloons on a wooden stand */
const BALLOONS = {
  w: 170,
  h: 270,
  draw(g) {
    piece(g, '#c79a66', C(85, 262, 85, 176, 6, 5), 0.5);
    piece(g, '#c79a66', E(85, 261, 28, 6), 0.5);
    for (const [x, y, col] of [
      [46, 86, '#f08fa8'],
      [124, 82, '#8fc3e0'],
      [85, 54, '#f2c65c']
    ]) {
      line(g, '#8a6250', 2.6, [
        [x, y + 40],
        [85, 178]
      ]);
      piece(
        g,
        col,
        U(
          E(x, y, 33, 39),
          P([
            [x - 7, y + 47],
            [x + 7, y + 47],
            [x, y + 34]
          ])
        ),
        0.7
      );
      ink(g, 'rgba(255,255,255,.6)', E(x - 12, y - 14, 6, 11, 0.4));
    }
  }
};
/** something wrapped up, a bow on it */
const PRESENT = {
  w: 130,
  h: 128,
  draw(g) {
    piece(
      g,
      '#e98fb0',
      P([
        [14, 52],
        [116, 52],
        [111, 120],
        [19, 120]
      ]),
      0.8
    );
    DOTS(
      g,
      [
        [32, 70],
        [46, 98],
        [88, 74],
        [100, 100],
        [30, 110]
      ],
      '#fbd9e4'
    );
    piece(
      g,
      '#f4a6c4',
      P([
        [8, 38],
        [122, 38],
        [122, 58],
        [8, 58]
      ]),
      0.6
    );
    piece(
      g,
      '#9ed9cf',
      P([
        [56, 38],
        [74, 38],
        [74, 120],
        [56, 120]
      ]),
      0.3
    );
    piece(g, '#9ed9cf', U(E(44, 25, 22, 12, 0.4), E(86, 25, 22, 12, -0.4)), 0.6);
    piece(g, '#7fc4b6', E(65, 30, 9, 9), 0.5);
  }
};

const H = 0.6, // the table's top
  W = 1.45, // half its length
  D = 0.36;

/** x, z: its middle (the set's measure) */
export function partyTable(S, x, z, have = { sweets: true, balloons: true, present: true }) {
  const { root, sfx } = S,
    wood = paper('#c79a66'),
    cloth = paper('#fffaf0', { side: THREE.DoubleSide });
  const at = (o, px, py, pz) => {
    o.position.set(x + px, py, z + pz);
    root.add(o);
    return o;
  };
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, H, 0.08), wood);
      leg.castShadow = true;
      at(leg, sx * (W - 0.14), H / 2, sz * (D - 0.08));
    }
  root.add(
    slab(
      [
        [x - W, z - D],
        [x + W, z - D],
        [x + W, z + D],
        [x - W, z + D]
      ],
      H + 0.02,
      0.03,
      cloth,
      whiteEdge
    )
  );
  // the cloth hangs down with a scalloped hem, in front and at both ends
  const hang = (w, n) => {
    const pts = [
      [-w, 0],
      [w, 0]
    ];
    for (let i = 0; i < n; i++)
      for (let k = i ? 1 : 0; k <= 6; k++) {
        const u = (i + k / 6) / n;
        pts.push([w - 2 * w * u, -0.33 - Math.sin((k / 6) * Math.PI) * 0.09]);
      }
    return card(pts, 0.02, cloth, whiteEdge);
  };
  const front = at(hang(W + 0.01, 9), 0, H + 0.01, D + 0.01);
  for (const s of [-1, 1]) at(hang(D, 2), s * (W + 0.01), H + 0.01, 0).rotation.y = Math.PI / 2;

  const things = [];
  const thing = (name, spec, high, px, pz, sound) => {
    const g = new THREE.Group();
    g.userData.live = true;
    g.add(standCard(spec, high, 2));
    at(g, px, H + 0.02, pz);
    const q = { g, t: 0, y: H + 0.02, name };
    things.push(q);
    S.tap(
      g,
      () => {
        q.t = 1;
        sound();
      },
      name
    );
  };
  if (have.sweets) thing('feestsnoep', SWEETS, 0.86, -1.05, -0.08, () => sfx.squeak());
  if (have.balloons) thing('feestballonnen', BALLOONS, 1.5, 0.93, -0.2, () => sfx.squeak());
  if (have.present) thing('cadeautje', PRESENT, 0.44, 1.2, 0.08, () => sfx.rustle());
  // (the hats big, at the front edge, the one for a horn in the middle: they say who the party is for)
  thing('feesthoed1', HATS[0], 0.66, -0.46, 0.2, () => sfx.note(523));
  thing('feesthoed3', HATS[1], 0.8, 0.12, 0.24, () => sfx.note(659));
  thing('feesthoed2', HATS[2], 0.66, 0.68, 0.2, () => sfx.note(587));
  // (a tap on the cloth: she comes and stands at its end, never in front of the hats)
  const [ax, az] = S.at([x - W - 0.45, z + 0.62]);
  S.tap(front, () => S.walkThen(ax, az, () => {}, 0.3), 'feesttafel');

  return {
    /** are the hats on it? (at the party they are on three heads) */
    hats(on) {
      for (const q of things) if (q.name.startsWith('feesthoed')) q.g.visible = on;
    },
    state: () => ({ things: things.length, hopping: things.filter(q => q.t > 0).length }),
    step({ dt }) {
      for (const q of things)
        if (q.t > 0) {
          q.t = Math.max(0, q.t - dt * 1.3);
          q.g.position.y = q.y + Math.abs(Math.sin(q.t * Math.PI * 2)) * 0.13 * q.t;
          q.g.rotation.z = Math.sin(q.t * 15) * 0.13 * q.t;
        }
    }
  };
}
