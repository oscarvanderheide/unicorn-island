// The station (docs/islands/regenboog-fair-plan.md, steps 16, 19 and 20): the last parcel on the rails, in it their own boat; the ride;
// and later the ordinary cart. STAND-INS: a box with a bow, a roof on two posts.
import { THREE, card, paper, whiteEdge } from './kit.js';
import { SPOTS, standIn } from './fair.js';

export function station(S, fair) {
  const { sfx, root } = S,
    [x, z] = SPOTS.station,
    [px, pz] = S.at(SPOTS.platform);
  standIn(S, x, z - 1.3, 4.2, 2.6, '#f2ca62');
  const group = (tap, name) => {
    const g = new THREE.Group();
    g.userData.live = g.userData.tapWhenVisible = true;
    g.position.set(x, 0, z);
    g.visible = false;
    root.add(g);
    S.tap(g, tap, name);
    return g;
  };
  const box = (w, h, d, y, m) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    b.position.y = y + h / 2;
    b.castShadow = true;
    return b;
  };
  const there = then => () => S.walkThen(px, pz, then, 1.6);
  const parcel = group(
    there(() => {
      if (fair.at() !== 'ribbon') return;
      sfx.pop();
      S.confetti(...S.at([x, 0]).slice(0, 1), 1.6, pz, ['#8a5fd0', '#e98f8f', '#8fc3e0', '#f2d86b'], 40, undefined, 3);
      fair.go('boat');
    }),
    'grootpak'
  );
  const wrapped = fair.parcel(3, 1.7, 1.2);
  wrapped.position.y = 0.5;
  parcel.add(wrapped, box(0.26, 1.74, 1.24, 0.5, paper('#8a5fd0')));
  const hull = c =>
    card(
      [
        [-1.15, 1.2],
        [-0.85, 0.7],
        [0.85, 0.7],
        [1.25, 1.28],
        [0.8, 1.1],
        [-0.8, 1.06]
      ],
      0.7,
      paper(c),
      whiteEdge
    );
  const boat = group(
    there(() => {
      if (fair.at() !== 'boat') return;
      fair.parts.ride.go(() => {
        fair.go('done');
        S.shared.boat?.launch('regenboog');
      });
    }),
    'bootopwielen'
  );
  boat.add(hull('#8fc3e0'));
  const cart = group(
    there(() => {
      if (fair.past('done')) fair.parts.ride.go(null, true);
    }),
    'karretje'
  );
  cart.add(hull('#e98f8f'));
  return {
    step() {
      const at = fair.at(),
        free = !fair.parts.ride.on();
      parcel.visible = at !== null && !fair.past('boat');
      boat.visible = at === 'boat' && free;
      cart.visible = at === 'done' && free;
    },
    spots: { grootpak: [x, 1.2, z], bootopwielen: [x, 1, z], karretje: [x, 1, z] }
  };
}
