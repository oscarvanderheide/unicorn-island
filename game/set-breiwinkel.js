// Inside the meadow's outfit shop (meadowshop.js), under the giant's woolly hat: the ewe knits everything from her own coat.
//   the clothes, the ewe   a tap: she walks over and the shop's sheet opens at the meadow's own page (shopui.js)
//   the basket of wool     a tap: the ewe knits a stripe, and her coat gets thinner; after the last one she is cold, winds the
//                          scarf round her own neck, and her coat springs back
//   the mirror             a tap: she turns round before it
// Every picture in here is drawn when it is first seen (partCard, S.figure), so the room weighs nothing until she comes in.
import { THREE, paper, slab, blob, card, edgeMat, whiteEdge } from './kit.js';
import { roomShell, roomShot } from './rooms.js';
import { partCard, standCard } from './cardfield.js';
import { clothes } from './meadowshop.js';
import { EWE, BASKET, STRIPES, HELD_UP, WRAPPED, WAVES } from './ewe.js';

const W = 5.6,
  D = 3.4,
  H = 2.8,
  BACK = -D / 2;

export default {
  name: 'breiwinkel',
  build(S) {
    const { girl, sfx, root } = S,
      { put, box, P } = roomShell(S, {
        W, D, H,
        floor: '#e2c08f', boards: '#caa170', wall: '#cfe6ea', side: '#bcd8de', dark: '#46424e', skirt: '#a9714a',
        windows: [[-2.0, 1.75, 0.85, 0.8]], sky: '#bfe3ea', door: 'breiwinkel', mat: '#d8574f',
        arrive: () => {
          girl.lift = 0;
          girl.poseName = null;
        }
      });
    // the hat seen from inside: its ribbed band along the top of the walls
    for (let i = 0; i < 28; i++) put(box(W / 28 - 0.03, 0.42, 0.09, i % 2 ? '#e6b748' : '#d9a83f'), -W / 2 + (i + 0.5) * (W / 28), H - 0.21, BACK + 0.09);

    /* ---------------- the clothes on their rail ---------------- */
    const rail = new THREE.Group();
    root.add(rail);
    put(box(2.55, 0.05, 0.05, '#7a5a3e'), -0.15, 1.82, BACK + 0.3, rail);
    for (const x of [-1.4, 1.1]) put(box(0.06, 0.06, 0.3, '#7a5a3e'), x, 1.82, BACK + 0.16, rail);
    ['onesieschaap', 'onesiebij', 'tuinbroek'].forEach((id, i) => {
      const x = -0.98 + i * 0.83;
      put(clothes(id, 1.12), x, 0.62, BACK + 0.32 + (i % 2) * 0.02, rail);
      // (its loop of wool over the rail)
      put(box(0.03, 0.2, 0.015, '#d8574f'), x, 1.75, BACK + 0.335, rail);
    });

    /* ---------------- the shelf with wool, over the ewe's corner ---------------- */
    put(box(1.25, 0.06, 0.34, '#a9714a'), 2.05, 1.72, BACK + 0.2);
    const skein = (c, d) => ({
      w: 100, h: 90,
      draw(g) {
        g.lineCap = 'round';
        for (const [r, col] of [[36, c], [24, d], [13, c]]) {
          g.fillStyle = col;
          g.beginPath();
          g.ellipse(50, 48, r * 1.12, r, 0, 0, 7);
          g.fill();
        }
      }
    });
    [['#5f86a8', '#7fa3c2'], ['#e6b748', '#f0cf7c'], ['#d8574f', '#e78078'], ['#6f9057', '#8fb06c']].forEach(([c, d], i) =>
      put(partCard(skein(c, d), 0.36), 1.6 + i * 0.3, 1.72, BACK + 0.22 + (i % 2) * 0.05)
    );

    /* ---------------- the mirror ---------------- */
    const mirror = new THREE.Group();
    mirror.position.set(-2.3, 0, 0.3);
    mirror.rotation.y = 0.55;
    root.add(mirror);
    const oval = (rx, ry) => Array.from({ length: 28 }, (_, i) => [Math.cos((i / 28) * Math.PI * 2) * rx, 0.98 + Math.sin((i / 28) * Math.PI * 2) * ry]);
    mirror.add(card(oval(0.46, 0.8), 0.05, P('#d8574f'), edgeMat));
    const glass = card(oval(0.36, 0.69), 0.02, paper('#dcebf0', { extra: { emissive: '#cfe6ee', emissiveIntensity: 0.35 } }));
    glass.position.z = 0.045;
    mirror.add(glass);
    const foot = box(0.62, 0.16, 0.26, '#a9714a');
    foot.position.y = 0.08;
    mirror.add(foot);

    /* ---------------- the ewe and her basket ---------------- */
    const ewe = S.figure('breischaap', EWE);
    [ewe.x, ewe.z] = S.at([1.62, -0.75]);
    ewe.floatY = ewe.y = 0;
    ewe.face = 1;
    const basket = new THREE.Group();
    basket.position.set(2.35, 0, -0.25);
    basket.add(standCard(BASKET, 0.72));
    root.add(basket);
    let n = 0, // stripes on her needles
      more = false,
      busy = 0, // how long she still knits like mad
      end = 0, // the last beats: up with it, round her neck
      mood = 'smile',
      moodT = 0,
      scarves = 0,
      opened = 0,
      twirls = 0,
      spin = 0;
    const setMood = how => {
      mood = how;
      moodT = how === 'smile' ? 0 : 2.2;
      if (how === 'wave') {
        ewe.hopV = 1.2;
        sfx.bleat();
      }
    };
    ewe.act = tick =>
      ewe.setFrame(
        end > 2.6 ? HELD_UP : end > 0 ? WRAPPED : mood === 'wave' ? WAVES : n * 2 + (Math.floor(tick * (busy > 0 || mood === 'dress' ? 11 : 1.6)) % 2)
      );
    const knit = () => {
      if (S.playing() || end > 0) return;
      // (tapped while she knits: one more right after)
      if (busy > 0) return void (more = true);
      moodT = 0;
      mood = 'smile';
      busy = 0.8;
      sfx.cloth();
    };
    S.tap(basket, knit, 'wolmand');
    const [cx, cz] = S.at([0.55, 0.15]);
    const shop = () => {
      if (S.playing() || document.getElementById('shopbook')) return;
      S.walkThen(
        cx,
        cz,
        () => {
          girl.view = 'back';
          opened++;
          setMood('wave');
          S.closet.open(setMood, 'wei');
        },
        0.7
      );
    };
    ewe.onTap = shop;
    S.tap(rail, shop, 'breirek');
    const [mx, mz] = S.at([-1.65, 0.7]);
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
          },
          0.5
        );
      },
      'breispiegel'
    );
    // a round knitted rug, ring in ring
    [[1.2, 0.62, '#d8574f'], [0.98, 0.5, '#f4ecdc'], [0.76, 0.38, '#5f86a8'], [0.52, 0.26, '#f4ecdc'], [0.28, 0.14, '#e6b748']].forEach(([a, b, c], i) =>
      root.add(slab(blob(-0.2, 0.55, a, b, 930 + i, 36, 0.02), 0.014 + i * 0.007, 0.007, P(c), whiteEdge))
    );
    const light = S.lamp(0, '#ffe6c4', 8, 1.2);
    light.position.set(0, 2.3, 0);

    return {
      start: [0, D / 2 - 0.95],
      uni: [-0.9, D / 2 - 0.8],
      shadow: { follow: 20 },
      step({ dt }) {
        light.intensity += (2.6 - light.intensity) * Math.min(1, dt * 4);
        if (moodT > 0 && (moodT -= dt) <= 0) mood = 'smile';
        if (busy > 0 && (busy -= dt) <= 0) {
          if (n < STRIPES) n++;
          else {
            end = 3.8;
            sfx.bleat();
          }
          if (more && !end) knit();
          more = false;
        }
        if (end > 0) {
          const was = end;
          end -= dt;
          if (was > 2.6 && end <= 2.6) sfx.cloth();
          if (end <= 0) {
            // her coat is back, all at once
            n = 0;
            scarves++;
            setMood('wave');
            S.confetti(ewe.x, 0.75, ewe.z + 0.1, ['#fcf8f1', '#f4ecdc'], 16, undefined, 1.8);
          }
        }
        if (spin > 0) {
          spin = Math.max(0, spin - dt * 1.6);
          girl.view = spin > 0.66 ? 'back' : spin > 0.33 ? 'side' : 'front';
          girl.face = spin > 0.5 ? -1 : 1;
        }
      },
      toys: { breiwinkel: { state: () => ({ coins: S.coins.have(), stripes: n, scarves, opened, twirls, mood, open: !!document.getElementById('shopbook') }) } },
      shots: [roomShot('breiwinkel', 8.0, 6.0)],
      spots: { ewe: [1.62, 0.8, -0.75], basket: [2.35, 0.35, -0.25], rail: [-0.15, 1.3, BACK + 0.34], mirror: [-2.3, 1.0, 0.3] },
      places: { start: [0, D / 2 - 0.95], counter: [0.55, 0.15], mirror: [-1.65, 0.7] }
    };
  }
};
