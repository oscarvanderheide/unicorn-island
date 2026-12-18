// Inside the candy town's cake: a tall hollow seen cut open from the front, a room of its own far beside the world, as her
// bedroom is (Oscar, 2026-12-18: "maybe like an entrance at the bottom into the cake and the bubble as an elevator to the
// top"). The gummy bear's bubble floats in at the door in the cake's foot (cake-lift.js) and rises with her and her baby
// up the middle, past the layers of sponge, jam and cream, with berries and sprinkles baked in, towards a round of light at
// the top; there it goes through the hatch and comes out on the cake's top (the cut back to the world). Walking down off
// the room's front is the way out at the bottom, if ever she stands here without a bubble.
import { THREE, paper, slab, card, circlePts, edgeMat, whiteEdge } from './kit.js';
import { roomShell } from './rooms.js';
import { soapBubble } from './cake-lift.js';

const W = 4.4,
  D = 2.6,
  H = 10.5;
// the layers from the plate up: [height, sponge or filling colour] (the outside's tiers, macarons.js, in the same colours)
const LAYERS = [
  [2.2, '#f6d2de'],
  [0.3, '#d9534f'],
  [0.45, '#fffaf2'],
  [2.0, '#fbeed2'],
  [0.3, '#f4a6c4'],
  [0.45, '#fffaf2'],
  [2.0, '#cfe8dc'],
  [0.3, '#f2a03d'],
  [0.4, '#fffaf2'],
  [2.1, '#dcccf2']
];
const ease = k => {
  k = Math.max(0, Math.min(1, k));
  return k * k * (3 - 2 * k);
};

export default {
  name: 'taart',
  build(S) {
    const { girl, sfx } = S,
      root = S.root,
      [ox, oz] = S.at([0, 0]);
    const { put } = roomShell(S, {
      W,
      D,
      H,
      floor: '#fbf5ea',
      boards: null,
      wall: '#f6d2de',
      side: '#eebccc',
      dark: '#3a2630',
      door: 'taart',
      arrive: () => rise()
    });
    // the layers on the back wall and the two side walls, a band of card each
    let y = 0;
    const bands = new THREE.Group();
    bands.userData.live = true;
    root.add(bands);
    LAYERS.forEach(([h, col], i) => {
      const band = card(
        [
          [-W / 2, 0],
          [W / 2, 0],
          [W / 2, h],
          [-W / 2, h]
        ],
        0.02,
        paper(col)
      );
      band.position.set(0, y, -D / 2 + 0.07);
      bands.add(band);
      for (const s of [-1, 1]) {
        const side = card(
          [
            [-D / 2, 0],
            [D / 2, 0],
            [D / 2, h],
            [-D / 2, h]
          ],
          0.02,
          paper(col)
        );
        side.rotation.y = (s * Math.PI) / 2;
        side.position.set(s * (W / 2 - 0.02), y, 0);
        bands.add(side);
      }
      // berries and sprinkles baked into the sponge
      if (h > 1)
        for (let k = 0; k < 7; k++) {
          const bx = -W / 2 + 0.4 + ((k * 0.61 + i * 0.37) % 1) * (W - 0.8),
            by = y + 0.3 + ((k * 0.43 + i * 0.29) % 1) * (h - 0.6),
            berry = k % 3 === 0;
          const d = card(
            berry
              ? circlePts(0.13, 400 + i * 10 + k, 12)
              : [
                  [-0.09, -0.02],
                  [0.09, -0.02],
                  [0.09, 0.02],
                  [-0.09, 0.02]
                ],
            0.01,
            paper(
              berry ? ['#d9534f', '#9e5fc4', '#f2a03d'][k % 3] : ['#ff8fb4', '#ffd166', '#7fd1c7', '#b69cf0'][k % 4]
            )
          );
          d.position.set(bx, by, -D / 2 + 0.1);
          d.rotation.z = k * 1.3;
          bands.add(d);
        }
      y += h;
    });
    S.glue(bands);
    // the round of light at the top: the hatch, with the sky through it
    const sky = new THREE.Mesh(
      new THREE.CircleGeometry(0.62, 28),
      new THREE.MeshBasicMaterial({ color: '#fff6cf', side: THREE.DoubleSide })
    );
    sky.rotation.x = Math.PI / 2;
    sky.position.set(0, H - 0.02, -0.1);
    root.add(sky);
    root.add(slab(circlePts(0.75, 931, 24).map(([x, z]) => [x, z - 0.1]), H - 0.01, 0.06, paper('#fffaf2'), whiteEdge));
    // the door at the bottom, seen from inside (its round top against the pink sponge)
    put(card(circlePts(0.6, 932, 20), 0.02, paper('#4a2a30')), 0, 0.55, -D / 2 + 0.09).scale.set(1, 1.2, 1);
    const light = S.lamp(0, '#ffe7c4', 12, 1.2);
    light.position.set(0, 4, 1);
    // the way on, at the top: through the hatch onto the cake's top (cake-lift.js has its twin). Never by walking
    S.door('taarttop', [-0.3, -0.3, 0.3, 0.3], [0, 0], [0, -1], false, null, null, () => false);

    /* the rise: she and her baby in their bubbles, from the floor up the middle to the light */
    const big = soapBubble(S),
      small = soapBubble(S);
    const putB = (b, x, yy, z, r) => {
      b.position.set(x - ox, yy, z - oz);
      b.scale.setScalar(r);
      b.visible = true;
    };
    let t = -1,
      rises = 0;
    const RISE = 7.5;
    // (the film's shot, in the world's measure; the room's own shot below is in its own)
    const shot = {
      ax: ox,
      az: oz,
      fx: 0,
      fz: 0,
      span: 7.2,
      tall: 6.5,
      rise: 0.08,
      riseTall: 0.12,
      ly: 0.4,
      fy: 1,
      lag: 1,
      dof: 0.3,
      range: 4,
      min: 3
    };
    const toy = {
      cinema: true,
      rate: 1.6,
      look: [ox, oz],
      shot,
      step(dt) {
        const was = t;
        t += dt;
        const u = S.uni && !S.uni.away ? S.uni : null,
          k = ease(t / RISE),
          hy = 0.25 + k * (H - 1.4) + Math.sin(t * 2.2) * 0.08 * (1 - k);
        girl.x = ox - 0.35 + Math.sin(t * 1.3) * 0.12;
        girl.z = oz + 0.1;
        girl.floatY = hy;
        girl.poseName = 'up';
        girl.view = 'front';
        girl.walking = false;
        putB(big, girl.x, hy + 0.55, girl.z + 0.02, 0.72);
        if (u) {
          u.busy = true;
          u.x = ox + 0.6 + Math.sin(t * 1.1 + 1) * 0.12;
          u.z = oz + 0.2;
          u.floatY = hy - 0.35 + Math.sin(t * 1.7) * 0.06;
          u.face = -1;
          putB(small, u.x, u.floatY + 0.48, u.z + 0.02, 0.62);
        }
        if (Math.floor(was * 1.4) !== Math.floor(t * 1.4))
          sfx.note([392, 440, 494, 523, 587, 659, 698, 784, 880, 988, 1047][Math.min(10, Math.floor(t * 1.4))]);
        if (t >= RISE + 0.3) {
          t = -1;
          big.visible = small.visible = false;
          girl.floatY = undefined;
          if (u) u.floatY = undefined;
          S.stopPlay();
          S.through('taarttop', 0);
        }
      }
    };
    const rise = () => {
      rises++;
      t = 0;
      sfx.whoosh();
      S.play(toy);
    };
    return {
      start: [0, D / 2 - 0.95],
      uni: [0.9, D / 2 - 0.8],
      shadow: { follow: 20 },
      step({ dt }) {
        light.intensity += (1.6 - light.intensity) * Math.min(1, dt * 4);
      },
      toys: { bel: { state: () => ({ rising: t >= 0, rises, k: t >= 0 ? +(t / RISE).toFixed(2) : null }), rise } },
      shots: [
        { ...shot, ax: 0, az: 0, name: 'taart', fx: 0.2, fz: 0.2, fy: 0.5, span: 7.6, tall: 6, rise: 0.3, riseTall: 0.4, ly: 0 }
      ],
      spots: {},
      places: { start: [0, D / 2 - 0.95] }
    };
  }
};
