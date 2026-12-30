// Inside the fair's outfit shop (fairshop.js), under the party hat: striped walls, bunting, a mirror with lamps round it.
//   the clothes, the ostrich   a tap: she walks over and the shop's sheet opens at the fair's own page (shopui.js)
//   the box of bow ties        a tap: the ostrich dives in with his whole long neck and comes up with one more on. When there is no neck left they turn into
//                              butterflies, flutter through the room, and three of them come back to him
//   the mirror                 a tap: she turns round before it
import { THREE, paper, slab, circlePts, card, edgeMat, whiteEdge } from './kit.js';
import { roomShot } from './rooms.js';
import { partCard, standCard } from './cardfield.js';
import { clothes } from './meadowshop.js';
import { shopRoom, glow, ringPts } from './shops.js';
import { paperSign } from './fair-suits.js';
import { OSTRICH, TIEBOX, TIE, TIES, LOOKS_UP, WAVES } from './ostrich.js';

const W = 5.6,
  D = 3.4,
  H = 3.0,
  START = 3,
  FLIGHT = 5.2;
export default {
  name: 'feestwinkel',
  build(S) {
    const { sfx, root } = S;
    let mood = 'smile',
      moodT = 0;
    const setMood = how => {
        mood = how;
        moodT = how === 'smile' ? 0 : 2.2;
        if (how === 'wave') {
          bird.hopV = 1.2;
          sfx.squawk();
        }
      },
      room = shopRoom(S, {
        name: 'feestwinkel',
        island: 'regenboog',
        ids: ['onesieleeuw', 'papierjurk', 'taarthoed'],
        room: { W, D, H, floor: '#f7e3c4', boards: null, wall: '#f9d3df', side: '#f3bfd0', dark: '#46424e', skirt: '#7b62c4', mat: '#7b62c4' },
        rail: {
          x: -0.45, w: 2.5, col: '#cf9c35', hook: '#7b62c4',
          // (the hat on a stand of its own)
          own(rail, id, x) {
            if (id !== 'taarthoed') return false;
            const z = -D / 2 + 0.45,
              put = (m, y) => (m.position.set(x, y, z), (m.castShadow = true), rail.add(m));
            put(new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.8, 0.09), paper('#7b62c4')), 0.4);
            for (const [r, y] of [[0.24, 0.04], [0.2, 0.82]]) put(new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.07, 10), paper('#7b62c4')), y);
            const m = clothes(id, 0.86);
            m.position.set(x, 0.8, z + 0.02);
            rail.add(m);
            return true;
          }
        },
        mirror: {
          at: [-2.3, 0.3], turn: 0.55, frame: '#f7d04a', foot: '#7b62c4',
          look(g) {
            for (const [i, [x, y]] of ringPts(0.41, 14, 0, 0.98, 0.745).entries()) {
              const m = card(circlePts(0.05, i + 3, 10), 0.03, glow('#fff3c4', '#ffdf86', 0.7), whiteEdge);
              m.position.set(x, y, 0.05);
              g.add(m);
            }
          }
        },
        stand: [0.2, 0.15],
        mood: setMood
      }),
      { put, box, P, BACK } = room;
    // the wall in wide stripes, bunting along the top of it
    for (let i = 0; i < 7; i++) put(card([[-0.2, 0.16], [0.2, 0.16], [0.2, H], [-0.2, H]], 0.01, P('#fbe6ec'), P('#fbe6ec')), -2.4 + i * 0.8, 0, BACK + 0.05);
    for (let i = 0; i < 14; i++) {
      const x = -W / 2 + (i + 0.5) * (W / 14),
        y = H - 0.12 - 0.16 * Math.sin((((i + 0.5) % 7) / 7) * Math.PI);
      put(card([[-0.17, 0], [0, -0.36], [0.17, 0]], 0.02, P(['#7b62c4', '#f7d04a', '#9ed9cf', '#d8574f'][i % 4]), whiteEdge), x, y, BACK + 0.12 + (i % 2) * 0.02);
    }
    // the floor in lozenges
    for (let r = 0; r < 4; r++)
      for (let i = 0; i < 7; i++) {
        const x = -2.4 + i * 0.8,
          z = -1.27 + r * 0.85;
        root.add(slab([[x - 0.26, z], [x, z - 0.27], [x + 0.26, z], [x, z + 0.27]], 0.008, 0.006, P((i + r) % 2 ? '#9ed9cf' : '#f4a6c4'), P('#f7e3c4')));
      }
    // hat boxes on a shelf over the ostrich's corner
    put(box(1.2, 0.06, 0.36, '#cf9c35'), 1.95, 2.0, BACK + 0.22);
    for (const [x, y, w, h, c, d] of [[1.62, 2.03, 0.46, 0.3, '#7b62c4', '#f7d04a'], [1.62, 2.33, 0.34, 0.22, '#9ed9cf', '#d8574f'], [2.18, 2.03, 0.52, 0.36, '#f7d04a', '#7b62c4']]) {
      put(box(w, h, 0.3, c), x, y + h / 2, BACK + 0.22);
      put(box(w + 0.04, 0.07, 0.34, d), x, y + h - 0.02, BACK + 0.22);
    }

    /* ---------------- the ostrich and his box ---------------- */
    const bird = S.figure('struisvogel', OSTRICH);
    [bird.x, bird.z] = S.at([1.6, -0.75]);
    bird.floatY = bird.y = 0;
    bird.face = 1;
    bird.onTap = room.shop;
    const chest = new THREE.Group();
    chest.position.set(2.1, 0, -0.55);
    chest.add(standCard(TIEBOX, 0.6));
    root.add(chest);
    const ties = Array.from({ length: TIES }, (_, i) => {
      const g = new THREE.Group();
      g.userData.live = g.userData.walkIn = true;
      g.visible = false;
      const m = partCard(TIE(i), 0.2);
      m.position.y = -0.1;
      g.add(m);
      root.add(g);
      return g;
    });
    // where on his neck the i-th sits, in the room's measure
    const neck = i => [1.6 + 0.025, 0.71 + i * 0.112, -0.72];
    let n = START,
      dip = 0, // his head is in the box, how long still
      more = false,
      full = 0,
      fly = 0,
      flights = 0,
      sign = paperSign();
    const dive = () => {
      if (S.playing() || fly > 0 || full > 0) return;
      if (dip > 0) return void (more = true);
      moodT = 0;
      mood = 'smile';
      dip = 0.75;
      sfx.rustle();
    };
    S.tap(chest, dive, 'strikjesdoos');
    bird.act = tick =>
      bird.setFrame(
        fly > 0 ? (fly > FLIGHT * 0.3 ? LOOKS_UP : 0) : mood === 'wave' && n === START && !dip ? WAVES : n * 3 + (dip > 0 ? 2 : Math.floor(tick * (full > 0 ? 9 : 0.8)) % 2)
      );
    return {
      ...room.base,
      step({ dt, tick }) {
        room.step(dt);
        // (the dress on the rail is of their newest paper)
        if (sign !== paperSign()) {
          sign = paperSign();
          room.renew(1);
        }
        if (moodT > 0 && (moodT -= dt) <= 0) mood = 'smile';
        if (dip > 0 && (dip -= dt) <= 0) {
          dip = 0;
          n++;
          sfx.pop();
          bird.hopV = 0.8;
          if (n === TIES) {
            full = 1.1;
            sfx.giggle();
          } else if (more) dive();
          more = false;
        }
        if (full > 0 && (full -= dt) <= 0) {
          full = 0;
          n = 0;
          fly = FLIGHT;
          flights++;
          bird.hopV = 1.6;
          sfx.flutter();
        }
        if (fly <= 0) return;
        fly = Math.max(0, fly - dt);
        const t = FLIGHT - fly;
        ties.forEach((g, i) => {
          const from = neck(i),
            home = i < START ? from : [2.1, 0.45, -0.56],
            out = Math.min(1, t / 0.9),
            back = Math.max(0, Math.min(1, (t - (FLIGHT - 1.5) - i * 0.06) / 1.1)),
            a = t * (1.1 + i * 0.13) + i * 1.05,
            free = [Math.cos(a) * (1.3 + (i % 3) * 0.3) + 0.2, 1.75 + Math.sin(a * 1.7 + i) * 0.45, -0.2 + Math.sin(a) * 0.7],
            ease = u => u * u * (3 - 2 * u),
            p = from.map((v, k) => {
              const w = v + (free[k] - v) * ease(out);
              return w + (home[k] - w) * ease(back);
            });
          g.visible = fly > 0 && !(back >= 1 && i >= START);
          g.position.set(...p);
          // (its two loops are the wings)
          g.scale.x = back >= 1 ? 1 : 0.35 + 0.65 * Math.abs(Math.cos(tick * 9 + i * 1.3));
          g.rotation.z = Math.sin(a * 2) * 0.35 * (1 - back);
        });
        if (fly <= 0) {
          n = START;
          for (const g of ties) g.visible = false;
          setMood('wave');
        }
      },
      toys: { feestwinkel: { state: () => ({ ...room.state(), ties: n, flying: fly > 0, flights, mood }) } },
      shots: [roomShot('feestwinkel', 8.0, 6.0)],
      spots: { ostrich: [1.6, 0.9, -0.75], chest: [2.1, 0.3, -0.5], rail: [-1.2, 1.3, BACK + 0.34], mirror: [-2.3, 1.0, 0.3] },
      places: room.places
    };
  }
};
