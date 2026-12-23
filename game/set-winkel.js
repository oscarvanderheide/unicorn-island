// Inside the clothes shop: a room of its own far beside the world, in through the shop's door in the village (Oscar: "the
// store where we can buy outfits should also be like a room we enter, not us standing in the outside world").
// Pink walls, a wooden floor, a rail of dresses along the back wall, hats on a little table, a tall mirror, and the counter
// with the shopkeeper behind it.
//   the counter, the shopkeeper, the clothes    a tap: she walks to the counter, and the shop's sheet opens (shopui.js)
//   the mirror                                    a tap: she walks over, looks at herself and gives a little twirl
//   out                                            walking down off the front of the room, over the mat
import { THREE, paper, slab, blob, card, edgeMat, whiteEdge } from './kit.js';
import { cutout } from './figures.js';
import { drawWearIcon } from './kids.js';
import { PEOPLE } from './people.js';
import { SHELF } from './shopui.js';
import { roomShell, roomShot } from './rooms.js';

const W = 5.6,
  D = 3.4,
  H = 2.8;
/** a band of card along an arc (r outside, r0 inside; r0 = 0: a whole disc), from angle a0 to a1 */
const arcBand = (r, r0, a0, a1, n = 12) => {
  const out = Array.from({ length: n + 1 }, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / n;
    return [Math.cos(a) * r, Math.sin(a) * r];
  });
  if (!r0) return out;
  return [
    ...out,
    ...Array.from({ length: n + 1 }, (_, i) => {
      const a = a1 - ((a1 - a0) * i) / n;
      return [Math.cos(a) * r0, Math.sin(a) * r0];
    })
  ];
};

export default {
  name: 'winkel',
  build(S) {
    const { girl, sfx } = S,
      root = S.root;
    const { put, box, P } = roomShell(S, {
      W,
      D,
      H,
      floor: '#d9b58a',
      boards: '#c39d70',
      wall: '#f8dde4',
      side: '#f4c6d4',
      dark: '#4a3640',
      skirt: '#fbf5ea',
      windows: [[-1.85, 1.75, 0.9, 0.8]],
      sky: '#bfe3ea',
      door: 'winkel',
      mat: '#e98fae',
      arrive: () => {
        girl.lift = 0;
        girl.poseName = null;
      }
    });
    // the wallpaper: rows of little white dots
    for (let r = 0; r < 5; r++)
      for (let i = 0; i < 12; i++) {
        const x = -W / 2 + 0.25 + i * 0.46 + (r % 2) * 0.23,
          y = 0.5 + r * 0.48;
        if (Math.abs(x + 1.85) < 0.62 && Math.abs(y - 1.75) < 0.55) continue;
        put(new THREE.Mesh(new THREE.CircleGeometry(0.035, 8), P('#fdf1f4')), x, y, -D / 2 + 0.045);
      }
    const pic = (id, w) => {
      const art = cutout(120, 120, c => drawWearIcon(c, id), null, 1.5);
      const t = new THREE.CanvasTexture(art);
      t.colorSpace = THREE.SRGBColorSpace;
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, w),
        new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, roughness: 0.95, side: THREE.DoubleSide })
      );
      m.castShadow = true;
      // where the drawing itself begins and ends, from the card's middle: the card has empty room round it, so a thing
      // placed by its card floats
      const px = art.getContext('2d').getImageData(0, 0, art.width, art.height).data,
        solid = (x, y) => px[(y * art.width + x) * 4 + 3] > 127,
        rows = [];
      for (let y = 0; y < art.height; y++)
        for (let x = 0; x < art.width; x++)
          if (solid(x, y)) {
            rows.push(y);
            break;
          }
      m.userData.bottom = w * (0.5 - (rows.at(-1) + 1) / art.height);
      // the drawing's top edge, dx across from the card's middle: where a peg takes hold of it
      m.userData.topAt = dx => {
        const x = Math.round((0.5 + dx / w) * art.width);
        let y = 0;
        while (y < art.height - 1 && !solid(x, y)) y++;
        return w * (0.5 - y / art.height);
      };
      return m;
    };
    const clothes = new THREE.Group();
    root.add(clothes);

    /* ---------------- the clothes pegged along a line on the back wall ---------------- */
    {
      const z = -D / 2 + 0.3,
        from = -1.32,
        to = 1.48,
        // (the line hangs from a knob at each end and sags in the middle)
        line = x => 2.01 - 0.09 * (1 - ((2 * (x - from)) / (to - from) - 1) ** 2);
      for (const x of [from, to]) put(box(0.07, 0.07, 0.3, '#a97a4e'), x, line(x), -D / 2 + 0.16, clothes);
      for (let i = 0; i < 24; i++) {
        const x0 = from + ((to - from) * i) / 24,
          x1 = from + ((to - from) * (i + 1)) / 24,
          dy = line(x1) - line(x0);
        const bit = box(Math.hypot(x1 - x0, dy) + 0.004, 0.018, 0.018, '#8d6a48');
        bit.rotation.z = Math.atan2(dy, x1 - x0);
        put(bit, (x0 + x1) / 2, (line(x0) + line(x1)) / 2, z, clothes);
      }
      // (each with how far from its middle the two pegs sit: the dresses at the neck, the suit by its ears, the wings
      // by each wing)
      [
        ['jurkgeel', 0.065],
        ['onesie', 0.075],
        ['jurkregenboog', 0.065],
        ['vleugels', 0.13],
        ['jurkblauw', 0.065]
      ].forEach(([id, dx], i) => {
        const x = -1 + i * 0.55,
          m = pic(id, 0.62),
          high = z + 0.02 + (i % 2) * 0.01;
        const y = (line(x - dx) - m.userData.topAt(-dx) + line(x + dx) - m.userData.topAt(dx)) / 2;
        put(m, x, y - 0.008, high, clothes);
        // a wooden clothes peg over the line and the edge of the cloth, with its little spring
        for (const s of [-1, 1]) {
          const at = x + s * dx;
          put(box(0.036, 0.12, 0.02, '#c79a66'), at, line(at) - 0.008, high + 0.015, clothes);
          put(box(0.038, 0.014, 0.022, '#7b7470'), at, line(at) + 0.012, high + 0.016, clothes);
        }
      });
    }
    /* ---------------- hats and little things on a low table at the left ---------------- */
    // (far enough from the mirror that all three are seen)
    put(box(1.3, 0.06, 0.55, '#e8d5b0'), -1.7, 0.62, -D / 2 + 0.55, clothes);
    for (const s of [-1, 1]) put(box(0.06, 0.6, 0.5, '#c79a66'), -1.7 + s * 0.58, 0.3, -D / 2 + 0.55, clothes);
    ['kroon', 'hoed', 'krans'].forEach((id, i) => {
      const m = pic(id, 0.42);
      put(m, -1.97 + i * 0.38, 0.65 - m.userData.bottom, -D / 2 + 0.6, clothes);
    });
    S.wall(-1.7, -D / 2 + 0.55, 0.68, 0.32);
    /* ---------------- the mirror: a tall oval in a wooden frame, standing at the left front ---------------- */
    const mirror = new THREE.Group();
    mirror.position.set(-2.35, 0, 0.35);
    mirror.rotation.y = 0.55;
    root.add(mirror);
    {
      const oval = new THREE.Mesh(
        new THREE.CircleGeometry(0.36, 28),
        new THREE.MeshStandardMaterial({
          color: '#dcebf0',
          roughness: 0.25,
          metalness: 0.1,
          emissive: '#cfe6ee',
          emissiveIntensity: 0.25
        })
      );
      oval.scale.y = 1.6;
      oval.position.set(0, 1.05, 0.03);
      mirror.add(oval);
      const shine = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.5), P('#ffffff'));
      shine.rotation.z = -0.5;
      shine.position.set(-0.12, 1.25, 0.04);
      mirror.add(shine);
      // the frame: an oval of card with an oval hole, as the mirror in her room
      const ring = (rx, ry, n = 40) =>
        Array.from({ length: n }, (_, i) => [
          Math.cos((i / n) * Math.PI * 2) * rx,
          Math.sin((i / n) * Math.PI * 2) * ry
        ]);
      const rim = card(ring(0.44, 0.66), 0.05, P('#c79a66'), edgeMat, [ring(0.355, 0.57).reverse()]);
      rim.position.set(0, 1.05, 0.02);
      rim.castShadow = true;
      mirror.add(rim);
      for (const s of [-1, 1]) {
        const l = box(0.05, 0.5, 0.05, '#a97a4e');
        l.position.set(s * 0.22, 0.25, 0);
        mirror.add(l);
      }
    }
    S.solid({ x: -2.35, z: 0.35, r: 0.3 });
    /* ---------------- the counter, and the shopkeeper behind it ---------------- */
    const counter = new THREE.Group();
    counter.position.set(1.45, 0, -0.25);
    root.add(counter);
    {
      const add = (m, x, y, z) => {
        m.position.set(x, y, z);
        counter.add(m);
        return m;
      };
      add(box(1.9, 0.82, 0.55, '#d9a8b8'), 0, 0.41, 0);
      add(box(2.02, 0.07, 0.66, '#e8d5b0'), 0, 0.855, 0);
      for (let i = 0; i < 4; i++) add(box(0.03, 0.6, 0.01, '#f4c6d4'), -0.7 + i * 0.47, 0.42, 0.28);
      [
        ['#f7b6cf', 0.9],
        ['#9ed9cf', 0.96],
        ['#f2c65c', 0.92]
      ].forEach(([c, w], i) => add(box(0.36 * w, 0.07, 0.28, c), 0.6, 0.93 + i * 0.075, 0));
      // the counter's bell: a dome of gold card on a little foot, a knob on top
      const bell = card(
        [
          [-0.09, 0],
          [0.09, 0],
          [0.09, 0.012],
          [0.072, 0.012],
          ...Array.from({ length: 9 }, (_, i) => {
            const a = (i / 8) * Math.PI;
            return [Math.cos(a) * 0.07, 0.012 + Math.sin(a) * 0.07];
          }),
          [-0.072, 0.012],
          [-0.09, 0.012]
        ],
        0.05,
        P('#e0b453')
      );
      add(bell, -0.6, 0.89, 0.05);
      add(card(arcBand(0.018, 0, 0, Math.PI * 2, 10), 0.03, P('#e0b453')), -0.6, 0.995, 0.05);
      // (the cuddly rabbit sits on the counter beside her; the balloon is only in the shop's sheet)
      const k = pic('knuffel', 0.56);
      add(k, -0.35, 0.89 - k.userData.bottom, 0.08);
    }
    S.wall(1.45, -0.25, 1.0, 0.33);
    S.wall(1.45, -1.15, 1.2, 0.6); // (behind the counter is hers, the shopkeeper's)
    const keeper = S.figure('winkelier', PEOPLE.winkelier);
    [keeper.x, keeper.z] = S.at([1.45, -0.95]);
    keeper.floatY = keeper.y = 0;
    keeper.face = -1;
    let mood = 'smile',
      moodT = 0,
      opened = 0,
      twirls = 0,
      spin = 0;
    const FR = { smile: 0, dress: 1, wave: 2 };
    keeper.act = () => keeper.setFrame(FR[mood] || 0);
    const setMood = how => {
      mood = how;
      moodT = how === 'smile' ? 0 : 2.2;
      if (how === 'wave') keeper.hopV = 1.4;
    };
    const [cx, cz] = S.at([1.3, 0.45]);
    const shop = () => {
      if (S.playing() || document.getElementById('shopbook')) return;
      S.walkThen(
        cx,
        cz,
        () => {
          girl.view = 'back';
          opened++;
          setMood('wave');
          S.closet.open(setMood);
        },
        0.7
      );
    };
    keeper.onTap = shop;
    S.tap(counter, shop, 'toonbank');
    S.tap(clothes, shop);
    const [mx, mz] = S.at([-1.75, 0.75]);
    S.tap(
      mirror,
      () => {
        if (S.playing()) return;
        S.walkThen(
          mx,
          mz,
          () => {
            twirls++;
            spin = 1;
            girl.hopV = 2.2;
            sfx.chime();
            S.confetti(girl.x, girl.y + 1, girl.z, ['#f4a6c4', '#fbf7ee', '#bba6ea'], 10, S.starGeo, 1.6);
          },
          0.5
        );
      },
      'spiegel'
    );
    // a round pink rug in the middle, and a lamp
    root.add(slab(blob(-0.2, 0.55, 1.1, 0.6, 911, 36, 0.04), 0.018, 0.018, P('#f4b4c9'), whiteEdge));
    root.add(slab(blob(-0.2, 0.55, 0.7, 0.36, 912, 28, 0.04), 0.03, 0.012, P('#fbe3ea'), whiteEdge));
    const light = S.lamp(0, '#ffd7b0', 7, 1.4);
    light.position.set(0, 2.3, 0); // (a lamp is placed in the set's own measure)

    return {
      start: [0, D / 2 - 0.95],
      uni: [-0.9, D / 2 - 0.8],
      shadow: { follow: 20 },
      step({ dt }) {
        light.intensity += (1.8 - light.intensity) * Math.min(1, dt * 4);
        if (moodT > 0) {
          moodT -= dt;
          if (moodT <= 0) mood = 'smile';
        }
        if (spin > 0) {
          spin = Math.max(0, spin - dt * 1.6);
          girl.view = spin > 0.66 ? 'back' : spin > 0.33 ? 'side' : 'front';
          girl.face = spin > 0.5 ? -1 : 1;
        }
      },
      toys: {
        toonbank: {
          state: () => ({
            coins: S.coins.have(),
            own: SHELF.filter(id => S.closet.owns(id)),
            wearing: SHELF.filter(id => S.closet.wearing(id)),
            open: !!document.getElementById('shopbook'),
            opened,
            mood,
            twirls
          })
        }
      },
      shots: [roomShot('winkel', 8.0, 6.0)],
      spots: { counter: [1.45, 0.9, -0.25], mirror: [-2.35, 1.0, 0.35], rail: [0.2, 1.7, -D / 2 + 0.34] },
      places: { start: [0, D / 2 - 0.95], counter: [1.3, 0.45], mirror: [-1.75, 0.75] }
    };
  }
};
