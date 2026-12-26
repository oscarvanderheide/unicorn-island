// The fairy of the fair (docs/islands/regenboog-fair-plan.md, steps 7, 13 and 14): she needs wrapping paper, gets it, everything goes
// black, and there is the surprise, with two parcels in the girl's own paper.
// STAND-INS: one drawing of her, the picture dark for three seconds without eyes, two boxes that burst at one tap.
import { THREE } from './kit.js';
import { E, S as SM, C, U, piece, ink, eye } from './cut.js';
import { bubbleOver } from './bubble.js';
import { come, mine, run } from './sister.js';
import { SPOTS } from './fair.js';

const star = (x, y, r) =>
  SM(
    Array.from({ length: 10 }, (_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 5 + 0.35,
        q = i % 2 ? r * 0.5 : r;
      return [x + Math.cos(a) * q, y + Math.sin(a) * q];
    })
  );
/** the fairy: two buns, wings too small for her, boots too big, a star with a face of its own on her wand */
export const FAIRY = {
  w: 230,
  h: 260,
  size: 1.35,
  frames: 1,
  draw(g) {
    const skin = '#EDC3A0',
      hair = '#E58A4E',
      dress = '#8FD0C2';
    for (const s of [-1, 1]) {
      const q = pts => SM(pts.map(([x, y]) => [112 + s * x, y]));
      piece(
        g,
        '#E9DDF6',
        q([
          [18, 150],
          [50, 112],
          [78, 118],
          [72, 146],
          [40, 162]
        ])
      );
      piece(g, skin, C(112 + s * 14, 208, 112 + s * 15, 230, 7));
      piece(
        g,
        '#EF6F8E',
        q([
          [2, 222],
          [28, 222],
          [34, 248],
          [2, 248]
        ])
      );
    }
    piece(
      g,
      dress,
      SM([
        [92, 132],
        [132, 132],
        [146, 178],
        [164, 210],
        [112, 222],
        [60, 210],
        [78, 178]
      ])
    );
    for (const [x, y] of [
      [88, 194],
      [112, 204],
      [136, 192],
      [100, 174],
      [126, 170]
    ])
      ink(g, '#FFF6EA', E(x, y, 5, 5));
    piece(g, skin, C(88, 148, 62, 176, 8, 7));
    piece(g, skin, C(136, 146, 172, 126, 8, 7));
    piece(g, hair, U(E(112, 74, 56, 52), E(74, 30, 20, 18), E(150, 30, 20, 18)));
    piece(g, skin, E(112, 88, 44, 40), 0.5);
    piece(
      g,
      hair,
      SM([
        [66, 82],
        [70, 44],
        [112, 30],
        [154, 44],
        [158, 82],
        [140, 62],
        [112, 58],
        [92, 72]
      ]),
      0.4
    );
    for (const s of [-1, 1]) {
      ink(g, '#fff', E(112 + s * 18, 90, 11, 12));
      eye(g, 112 + s * 18 + 3, 91, 6.4);
      ink(g, 'rgba(240,120,150,.4)', E(112 + s * 34, 106, 9, 6));
    }
    piece(g, '#C26E6E', E(114, 114, 6, 7), 0.2);
    piece(g, '#B98F68', C(166, 132, 192, 92, 3.4));
    piece(g, '#F2CA62', star(198, 78, 22));
    eye(g, 193, 78, 2.6);
    eye(g, 203, 81, 2.6);
  }
};
/** what she thinks of: a big parcel in colourful paper */
const PARCEL = {
  w: 160,
  h: 160,
  size: 0.8,
  frames: 1,
  draw(g) {
    piece(
      g,
      '#FBF8F0',
      SM([
        [28, 50],
        [80, 46],
        [132, 50],
        [134, 96],
        [130, 142],
        [80, 145],
        [30, 142],
        [26, 96]
      ])
    );
    for (const [x, y, c] of [
      [48, 72, '#8FC3E0'],
      [110, 74, '#E98F8F'],
      [52, 118, '#F2D86B'],
      [112, 120, '#8FCF7A'],
      [80, 98, '#A98BD8']
    ])
      ink(g, c, E(x, y, 9, 7));
    piece(g, '#8A5FD0', U(E(62, 38, 18, 12), E(98, 38, 18, 12), E(80, 42, 8, 8)));
  }
};

export function fairy(S, fair) {
  const { girl, sfx, root } = S,
    me = {};
  const f = S.figure('fee', FAIRY);
  [f.x, f.z] = S.at(SPOTS.fairy);
  const wants = bubbleOver(S, 'gedachte-pakje', PARCEL, 0, 1.2);
  let film = -1,
    again = 0,
    dark = false;

  const near = d => Math.hypot(girl.x - f.x, girl.z - f.z) < d;
  const ask = () => {
    wants.show(4, f);
    sfx.squeak();
    f.hopV = 1.6;
    again = 0;
    fair.go('asked');
  };
  const give = () => {
    if (film >= 0 || fair.at() !== 'small') return;
    film = 0;
    dark = false;
    f.hopV = 2;
    sfx.cheer();
  };
  f.onTap = () => {
    if (fair.at() === 'square' || fair.at() === 'asked') ask();
    else if (fair.at() === 'small') S.walkThen(f.x + 0.9, f.z + 0.3, give, 1.2);
    else {
      f.hopV = 2;
      sfx.giggle();
    }
  };

  /* the two parcels: her sister in one, her unicorn in the other */
  const [px, pz] = SPOTS.parcels,
    open = [false, false];
  const boxes = [-0.95, 0.95].map((dx, i) => {
    const g = new THREE.Group(),
      b = fair.parcel(1.15, 1.2, 0.8);
    g.add(b);
    g.userData.live = g.userData.tapWhenVisible = true;
    g.visible = false;
    g.position.set(px + dx, 0, pz);
    root.add(g);
    S.tap(g, () => tear(i), 'pakje' + i);
    return g;
  });
  const tear = i => {
    if (open[i] || fair.at() !== 'party') return;
    open[i] = true;
    const [x, z] = S.at([px + (i ? 0.95 : -0.95), pz]);
    S.confetti(x, 0.9, z, ['#e98f8f', '#8fc3e0', '#f2d86b'], 24, undefined, 2.6);
    sfx.pop();
    if (i === 0) {
      const z0 = come(S, me, [x, z]);
      if (z0) {
        z0.x = x;
        z0.z = z + 0.2;
        z0.hopV = 2.6;
        z0.view = 'front';
      }
      sfx.giggle();
    } else {
      fair.together();
      if (S.uni) {
        S.uni.x = x;
        S.uni.z = z + 0.2;
        S.uni.hopV = 2.6;
      }
      sfx.neigh();
    }
    if (open[0] && open[1]) setTimeout(() => fair.go('ribbon'), 1200);
  };

  return {
    step({ dt }) {
      wants.step(dt);
      if (S.where() !== 'regenboog') return;
      if (fair.at() !== 'party') open[0] = open[1] = false;
      boxes.forEach((b, i) => (b.visible = fair.at() === 'party' && !open[i]));
      const at = fair.at();
      if (at === 'square' && near(2.2) && !S.playing()) ask();
      if (at === 'asked') {
        again += dt;
        if (again > 14 && near(6)) ask();
      }
      if (at === 'small' && film < 0 && near(1.4) && !S.playing()) give();
      if (film >= 0) {
        film += dt;
        if (film > 0.9 && !dark) {
          dark = true;
          S.dip(
            () => {
              fair.go('party');
              sfx.cheer();
            },
            0.3,
            2.4
          );
        }
        if (film > 4.6) {
          film = -1;
          S.confetti(f.x, 2.4, f.z + 1, ['#e98f8f', '#8fc3e0', '#f2d86b', '#8fcf7a'], 50, undefined, 4);
        }
      }
      // (her sister runs along with them, from the parcels to the boat)
      if ((at === 'ribbon' || at === 'boat') && !S.playing()) {
        if (!mine(S, me)) come(S, me, [girl.x + 1.2, girl.z + 0.6]);
        const z = S.zus();
        if (z && mine(S, me)) {
          if (Math.hypot(z.x - girl.x, z.z - girl.z) > 1.7) run(z, girl.x + 0.8, girl.z + 0.45, dt, 3.2);
          else z.walking = false;
        }
      }
    },
    toys: { fee: { state: () => ({ film: +film.toFixed(1), open: [...open] }), give, tear } },
    spots: { fee: [SPOTS.fairy[0], 0.8, SPOTS.fairy[1]], pakje0: [px - 0.95, 0.6, pz], pakje1: [px + 0.95, 0.6, pz] }
  };
}
