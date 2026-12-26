// The station (docs/islands/regenboog-fair-plan.md, steps 16, 19 and 20): the last parcel on the rails, in it their own boat; the ride;
// and later the ordinary cart. The boat and the cart themselves, and all that rolls, are fair-ride.js.
// ROUGH: a plain gate with an awning over the rails, wooden boards to get in from.
import { THREE, card, slab, paper, whiteEdge, circlePts } from './kit.js';
import { SPOTS } from './fair.js';

const ease = k => ((k = Math.max(0, Math.min(1, k))), k * k * (3 - 2 * k));

export function station(S, fair) {
  const { girl, sfx, root } = S,
    [x, z] = SPOTS.station,
    [px, pz] = S.at(SPOTS.platform),
    { boat, cart } = fair.parts.ride;
  const box4 = (w, y0, y1) => [
    [-w / 2, y0],
    [w / 2, y0],
    [w / 2, y1],
    [-w / 2, y1]
  ];

  /* the gate behind the rails, and the boards before them */
  const gate = new THREE.Group();
  gate.userData.walkIn = true;
  for (const s of [-1, 1]) {
    const m = card(box4(0.2, 0, 3.1), 0.14, paper('#c9a9e0'), whiteEdge);
    m.position.set(s * 2.05, 0, 0);
    gate.add(m);
  }
  ['#f2ca62', '#fbf5ea', '#f2ca62', '#fbf5ea', '#f2ca62', '#fbf5ea', '#f2ca62'].forEach((c, i) => {
    // (an awning in strips, each with a round end)
    const w = 0.68,
      m = card(
        [
          [-w / 2, 0.95],
          [-w / 2, 0.1],
          ...Array.from({ length: 7 }, (_, k) => {
            const a = Math.PI + (k / 6) * Math.PI;
            return [(Math.cos(a) * w) / 2, 0.1 + Math.sin(a) * 0.2];
          }),
          [w / 2, 0.95]
        ],
        0.06,
        paper(c),
        whiteEdge
      );
    m.position.set((i - 3) * w, 2.95, 0.12);
    gate.add(m);
  });
  gate.position.set(x + 0.2, 0, z - 2.1);
  const gateW = fair.twin(gate);
  for (const g of [gate, gateW]) {
    root.add(g);
    S.glue(g);
  }
  for (let i = 0; i < 5; i++)
    root.add(
      slab(
        [
          [x + 0.75 + i * 0.48, z + 0.1],
          [x + 1.19 + i * 0.48, z + 0.1],
          [x + 1.19 + i * 0.48, z + 1.9],
          [x + 0.75 + i * 0.48, z + 1.9]
        ],
        0.02,
        0.03,
        paper(i % 2 ? '#cfa878' : '#c79e6c'),
        whiteEdge
      )
    );

  /* the last parcel: her own paper round the boat, five pieces that fall open, tied with the ribbon's end */
  const W = 2.5,
    H = 1.75,
    D = 1.15,
    parcel = new THREE.Group(),
    flaps = [];
  parcel.userData.live = parcel.userData.tapWhenVisible = parcel.userData.walkIn = true;
  parcel.rotation.order = 'YZX';
  parcel.visible = false;
  root.add(parcel);
  const flap = (w, dx, dz, ry) => {
    const g = new THREE.Group(),
      hinge = new THREE.Group();
    g.position.set(dx, 0, dz);
    g.rotation.y = ry;
    hinge.add(fair.wrap(box4(w, 0, H), 0.04));
    // (the ribbon down its middle)
    const r = card(box4(0.24, 0, H), 0.06, paper('#8a5fd0'), whiteEdge);
    hinge.add(r);
    g.add(hinge);
    parcel.add(g);
    flaps.push(hinge);
  };
  flap(W, 0, D / 2, 0);
  flap(W, 0, -D / 2, Math.PI);
  flap(D, W / 2, 0, Math.PI / 2);
  flap(D, -W / 2, 0, -Math.PI / 2);
  const lid = new THREE.Group();
  {
    const top = fair.wrap(box4(W, -D / 2, D / 2), 0.05);
    top.rotation.x = -Math.PI / 2;
    lid.add(top);
    // (a bow as big as her head)
    const loop = Array.from({ length: 24 }, (_, i) => {
      const a = (i / 24) * Math.PI * 2;
      return [0.42 + Math.cos(a) * 0.42, 0.34 + Math.sin(a) * (0.16 + 0.12 * (1 + Math.cos(a)))];
    });
    for (const s of [0, Math.PI]) {
      const m = card(loop, 0.12, paper('#8a5fd0'), whiteEdge);
      m.rotation.y = s;
      m.position.z = s ? 0.01 : 0;
      lid.add(m);
    }
    const knot = card(circlePts(0.17, 41), 0.2, paper('#a67be4'), whiteEdge);
    knot.position.y = 0.34;
    lid.add(knot);
    lid.position.y = H;
    parcel.add(lid);
  }

  // (nobody walks through what stands on the rails, or waits behind it, where she would not be seen)
  S.wall(x, z - 0.95, 1.4, 1.25);
  // (a step aside, where the paper does not fall on her)
  const there = then => () => S.walkThen(px + 0.75, pz, then, 1.6);
  let open = -1, // (seconds since the bow was pulled)
    idle = 0,
    shake = 0;
  S.tap(
    parcel,
    there(() => {
      if (fair.at() !== 'ribbon') return;
      open = 0;
      sfx.pop();
      sfx.rustle();
      const [cx, cz] = S.at([x, z]);
      S.confetti(cx, 2.2, cz, ['#8a5fd0', '#e98f8f', '#8fc3e0', '#f2d86b'], 44, undefined, 3.4);
      fair.go('boat');
    }),
    'grootpak'
  );
  S.tap(
    boat,
    there(() => {
      if (fair.at() !== 'boat' || (open >= 0 && open < 1)) return;
      fair.parts.ride.go(() => {
        fair.go('done');
        // (no boat to put them in: then on the jetty)
        if (!S.shared.boat?.launch('regenboog')) {
          [girl.x, girl.z] = fair.stand('done');
          S.cut('off the ride, no boat');
        }
      });
    }),
    'bootopwielen'
  );
  S.tap(
    cart,
    there(() => {
      if (fair.past('done')) fair.parts.ride.go(null, true);
    }),
    'karretje'
  );
  return {
    step({ dt }) {
      const at = fair.at(),
        free = !fair.parts.ride.on(),
        here = S.where() === 'regenboog' && !S.playing();
      if (open >= 0) open += dt;
      if (open > 2.4 || !fair.past('boat')) open = -1;
      parcel.visible = (at !== null && !fair.past('boat')) || open >= 0;
      if (free) {
        boat.visible = at === 'boat';
        cart.visible = fair.past('done');
        // (what waits for her moves now and then: the parcel wriggles, the boat rocks and rings its bell)
        const waits = here && (at === 'ribbon' || at === 'boat') && Math.hypot(girl.x - px, girl.z - pz) < 7;
        idle = waits ? idle + dt : 0;
        if (idle > 5) {
          idle = 0;
          shake = 1;
          if (at === 'boat') sfx.chime();
          else sfx.rustle();
        }
        shake = Math.max(0, shake - dt * 0.9);
        boat.rotation.x += Math.sin(shake * 22) * 0.1 * shake;
      }
      parcel.position.set(boat.position.x, boat.position.y - 0.28, boat.position.z);
      parcel.rotation.set(Math.sin(shake * 22) * 0.05 * shake, free ? boat.rotation.y : parcel.rotation.y, 0);
      const k = open < 0 ? 0 : ease((open - 0.1) / 0.7),
        gone = open < 0 ? 0 : ease((open - 1.5) / 0.8);
      flaps.forEach((f, i) => {
        f.rotation.x = 1.9 * k;
        f.scale.setScalar(Math.max(0.01, 1 - gone));
        f.position.y = -0.02 * i;
      });
      lid.position.y = H + 2.6 * Math.sin(Math.min(1, Math.max(0, open) / 1.1) * Math.PI * 0.6);
      lid.rotation.y = Math.max(0, open) * 3;
      lid.scale.setScalar(open < 0 ? 1 : Math.max(0.01, 1 - ease((open - 0.3) / 0.7)));
    },
    spots: { grootpak: [x, 1.2, z], bootopwielen: [x, 1, z], karretje: [x, 1, z] }
  };
}
