// The bell's cave: a room of its own, far beside the world, like her bedroom (a door is a cut: S.door). Its mouth is hidden
// behind hanging flowers on the monkeys' ledge of the meadow's mountain (flowercave.js). A friendly cave: pale lilac
// stone, a pool of light (its singing crystals are gone: Oscar, 2026-12-01). In the middle stands a chest, its secret: in it
// lies a golden bell with a red bow. A tap: the lid flies open, the bell rises out of it in a little film with the fanfare,
// and it is hers for good (her row at the top shows it after her coins); then a few coins (once in a save). With the bell
// she can wake the sleeping giant on the meadow (giant.js): an old drawing on the wall over the chest shows him asleep with the
// bell beside his head (giantmural.js). She leaves by the daylight at the front.
import { THREE, paper, slab, card, blob, circlePts, edgeMat } from './kit.js';
import { THINGS } from './things.js';
import { giftFilm } from './potion.js';
import { ding } from './giant.js';
import { giantMural } from './giantmural.js';

const W = 6.6,
  D = 4.2;
const COL = {
  dark: '#3d3550',
  floor: '#cfc8dc',
  floor2: '#bdb6c9',
  rock: '#a99fc0',
  rock2: '#b9b0cc',
  rock3: '#978daf',
  day: '#f6e7b4',
  wood: '#b9875a',
  wood2: '#9a6e47',
  gold: '#f2c65c',
  moss: '#9fbf8a'
};

export default {
  name: 'grot',
  build(S) {
    const root = S.root,
      P = c => paper(COL[c] || c),
      { girl, sfx } = S;
    const rect = (x0, z0, x1, z1) => [
      [x0, z0],
      [x1, z0],
      [x1, z1],
      [x0, z1]
    ];
    const table = new THREE.Mesh(new THREE.PlaneGeometry(40, 26), P('dark'));
    table.rotation.x = -Math.PI / 2;
    table.position.set(0, -0.06, 0);
    root.add(table);
    const behind = new THREE.Mesh(new THREE.PlaneGeometry(40, 16), P('dark'));
    behind.position.set(0, 6, -D / 2 - 1.6);
    root.add(behind);
    root.add(slab(blob(0, 0, W / 2, D / 2, 801, 48, 0.05), 0, 0.14, P('floor'), P('floor2')));
    root.add(slab(blob(0, D / 2 - 0.5, 1.5, 0.62, 802, 28, 0.06), 0.02, 0.02, P('day'), P('day'))); // daylight falling in at the mouth: the way out
    // the walls: three rows of rock, cut wavy, one behind the other; and rocks at the sides
    const wavy = (w, h, seed, amp) => {
      const pts = [[-w / 2, 0]];
      for (let i = 0; i <= 24; i++) {
        const x = -w / 2 + (i / 24) * w;
        pts.push([x, h + Math.sin(i * 0.9 + seed) * amp + Math.sin(i * 0.37 + seed * 2) * amp * 0.7]);
      }
      pts.push([w / 2, 0]);
      return pts;
    };
    [
      [W + 3.2, 3.4, 1, 0.22, 'rock3', -D / 2 - 0.7],
      [W + 2.2, 2.6, 2, 0.2, 'rock', -D / 2 - 0.35],
      [W + 1.0, 1.7, 3, 0.16, 'rock2', -D / 2 + 0.02]
    ].forEach(([w, h, sd, amp, c, z]) => {
      const pts = wavy(w, h, sd, amp);
      // (the front row rises in the middle, for the drawing to have a bare face of rock)
      if (c === 'rock2') for (const p of pts) if (p[1]) p[1] += 0.3 * Math.min(1, Math.max(0, (3.3 - Math.abs(p[0])) / 0.9));
      const m = card(pts, 0.1, P(c), edgeMat);
      m.position.set(0, 0, z);
      root.add(m);
    });
    const drawing = giantMural(3.2);
    // (left of the middle: his head and the bell stay clear of the chest's open lid)
    drawing.g.position.set(-0.5, 0.5, -D / 2 + 0.078);
    root.add(drawing.g);
    for (const s of [-1, 1]) {
      const m = card(wavy(D + 1.4, 2.3, 5 + s, 0.2), 0.1, P('rock'), edgeMat);
      m.rotation.y = s * (Math.PI / 2 - 0.3);
      m.position.set(s * (W / 2 + 0.5), 0, -0.1);
      root.add(m);
    }
    for (const [x, z, r, c] of [
      [-2.6, -1.2, 0.42, 'rock2'],
      [2.7, -1.0, 0.5, 'rock'],
      [-2.9, 0.9, 0.3, 'rock3'],
      [2.2, 1.3, 0.26, 'rock2']
    ]) {
      // a boulder of stacked card (it was a smooth ball): a wide low slab cut with a few straight sides, a smaller one on top,
      // their edges a shade darker, like the forest's rock by the egg's cave
      const seed = Math.round((x + 5) * 37 + (z + 5) * 11),
        edge = P(c === 'rock3' ? 'rock' : 'rock3');
      root.add(slab(blob(x, z, r * 1.02, r * 0.86, seed, 7, 0.12), r * 0.62, r * 0.62 + 0.02, P(c), edge));
      root.add(
        slab(blob(x + r * 0.08, z - r * 0.08, r * 0.66, r * 0.56, seed + 1, 6, 0.12), r * 1.05, r * 0.45, P(c), edge)
      );
      S.solid({ x, z, r: r * 0.9 });
    }
    S.floor(0, blob(0, 0, W / 2 - 0.15, D / 2 - 0.12, 801, 48, 0.05));
    // (she comes in beside the chest's line, so neither she nor her unicorn stands before it)
    S.door('belgrot', [-1.5, D / 2 - 0.42, 1.5, D / 2 + 0.3], [-1.6, D / 2 - 1.15], [0, 1], true).byTap = 1.2;

    const light = S.lamp(0, '#d9c8ff', 7.5, 1.3);
    light.position.set(0, 2.2, 0); // (a lamp is placed in the set's own measure: in the world's it was far off, and never lit)

    // the chest, on a low stone in the middle
    {
      const dais = slab(circlePts(0.75, 811, 18), 0.1, 0.1, P('rock2'), P('rock'));
      dais.position.set(0, 0, -0.55);
      root.add(dais);
    }
    const chest = new THREE.Group();
    chest.position.set(0, 0.1, -0.55);
    root.add(chest);
    const box = (w, h, d, c, x, y, z, parent = chest) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), P(c));
      m.position.set(x, y, z);
      m.castShadow = m.receiveShadow = true;
      parent.add(m);
      return m;
    };
    box(0.8, 0.36, 0.5, 'wood', 0, 0.18, 0);
    for (const sx of [-0.3, 0.3]) box(0.07, 0.38, 0.52, 'gold', sx, 0.19, 0);
    box(0.12, 0.12, 0.04, 'gold', 0, 0.26, 0.26);
    const lid = new THREE.Group();
    lid.position.set(0, 0.36, -0.25);
    lid.userData.live = true;
    chest.add(lid);
    box(0.84, 0.14, 0.54, 'wood2', 0, 0.07, 0.25, lid);
    for (const sx of [-0.3, 0.3]) box(0.07, 0.16, 0.56, 'gold', sx, 0.07, 0.25, lid);
    S.glue(lid);
    S.solid({ x: 0, z: -0.55, r: 0.5 });
    const [cx, cz] = S.at([0, -0.55]);
    // in the chest lies the giant's bell (Oscar, 2026-12-01: "in the cave, the bell should be in the treasure chest"): a gold
    // light leaks out under the lid while it is in there. A tap: she walks up, the lid flies open, and the bell rises out of it
    // in the gift film, the fanfare; the coins come after (once in a save). A chest that was emptied before there was a bell
    // in it (an older save) stands shut again until the bell is out
    const bellLamp = S.lamp(1, '#ffd98a', 2.4, 1.6);
    bellLamp.position.set(0, 0.75, -0.2);
    let open = 0,
      opened = false,
      busy = false,
      sparkle = 0;
    const film = giftFilm(S, 'bel', {
      spec: THINGS.bel,
      scale: 2.2,
      shot: { span: 7.8, tall: 6.2, ly: 1.15, rise: 0.2, riseTall: 0.3 },
      hold(f, t, dt) {
        const k = Math.floor(t * 3.2);
        if (k !== Math.floor((t - dt) * 3.2) && t > 0.6) {
          f.setFrame(k % 2 ? 1 : 2);
          ding(sfx, k);
        }
      },
      done() {
        S.gear.bell = true;
        S.row('bel');
        S.save();
        busy = false;
        if (!S.coins.had('grotkist')) {
          S.coins.had('grotkist', true);
          setTimeout(() => {
            S.coins.earn(cx, 0.9, cz, 5);
            S.confetti(cx, 1.0, cz, ['#f2c65c', '#fbf5ea', '#bba6ea'], 24, S.starGeo, 3);
            sfx.chime();
          }, 300);
        }
      }
    });
    S.tap(
      chest,
      () => {
        if (S.playing() || opened || busy) return;
        busy = true;
        S.walkThen(
          cx,
          cz + 1.0,
          () => {
            opened = true;
            sfx.click();
            if (!S.gear.bell) setTimeout(() => film.give(cx, 0.55, cz), 350);
            else busy = false;
          },
          1.2
        );
        setTimeout(() => {
          if (!opened) busy = false;
        }, 6000); // (she was stopped on the way: the chest waits for the next tap)
      },
      'kist'
    );

    return {
      start: [0, D / 2 - 1.15],
      uni: [0.9, D / 2 - 1.0],
      shadow: { follow: 20 },
      step({ dt }) {
        if (S.where() === 'grot') drawing.draw();
        if (S.gear.bell && S.coins.had('grotkist')) opened = true; // (emptied already: it stands open)
        open += ((opened ? 1 : 0) - open) * Math.min(1, dt * 7);
        lid.rotation.x = -open * 1.9;
        light.intensity += (1.7 - light.intensity) * Math.min(1, dt * 4);
        // the bell inside: a warm glow leaks out round the lid, and now and then a gold sparkle (no sound: it waits for her)
        const inside = !S.gear.bell && !film.busy();
        bellLamp.intensity += ((inside ? 1.5 : 0) - bellLamp.intensity) * Math.min(1, dt * 3);
        if (inside && !opened) {
          sparkle -= dt;
          if (sparkle < 0) {
            sparkle = 0.9 + Math.random() * 0.8;
            S.confetti(cx + (Math.random() - 0.5) * 0.7, 0.55, cz + 0.2, ['#fff3c4', '#f2c65c'], 2, S.starGeo, 0.5);
          }
        }
      },
      toys: {
        kist: { state: () => ({ opened, bell: !S.gear.bell, film: film.busy() }) }
      },
      shots: [
        {
          name: 'grot',
          ax: 0,
          az: -0.1,
          fx: 0.3,
          fy: 0.2,
          fz: 0.25,
          lag: 1,
          span: 8.6,
          tall: 6.4,
          rise: 0.36,
          riseTall: 0.5
        }
      ],
      spots: { belkist: [0.33, 0.42, -0.3] },
      places: { start: [0, D / 2 - 1.15], chest: [0, 0.6], left: [-1.6, 0.2] }
    };
  }
};
