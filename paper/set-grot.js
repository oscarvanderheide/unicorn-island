// The cave behind the waterfall: a room of its own, far beside the world, like her bedroom (a door is a cut: S.door).
// She gets in by swimming under the fall in the meadow's pool, so only with the snorkel. A friendly cave: pale lilac
// stone, crystals that each sing a note and glow, a pool of light. In the middle stands a chest: a tap and it opens, and
// coins fly out (once in a save; the hookshot that lay in it is gone). She leaves through the water at the front.
// Its secret (Oscar, 2026-12-01): high in the back wall, over the chest, a little arched hollow glows gold, and in it hangs a
// golden bell with a red bow. A tap: it floats down to her, she holds it up, the fanfare, and it is hers for good (her row at
// the top shows it after her coins). With it she can wake the sleeping giant on the meadow (giant.js).
import { THREE, paper, slab, card, blob, circlePts, edgeMat, whiteEdge } from './kit.js';
import { THINGS } from './things.js';
import { giftFilm } from './potion.js';
import { ding } from './giant.js';

const W = 6.6,
  D = 4.2;
const COL = {
  dark: '#3d3550',
  floor: '#cfc8dc',
  floor2: '#bdb6c9',
  rock: '#a99fc0',
  rock2: '#b9b0cc',
  rock3: '#978daf',
  water: '#8fc3cc',
  wood: '#b9875a',
  wood2: '#9a6e47',
  gold: '#f2c65c',
  moss: '#9fbf8a'
};
const NOTES = [392, 440, 523.3, 587.3, 659.3, 784],
  CRYS = ['#f4a6c4', '#bba6ea', '#8fc3e0', '#9ed9cf', '#f2d86b', '#f2b56b'];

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
    root.add(slab(blob(0, D / 2 - 0.5, 1.5, 0.62, 802, 28, 0.06), 0.02, 0.02, P('water'), whiteEdge)); // the water she came in by: the way out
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
      const m = card(wavy(w, h, sd, amp), 0.1, P(c), edgeMat);
      m.position.set(0, 0, z);
      root.add(m);
    });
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
      const b = new THREE.Mesh(new THREE.SphereGeometry(r, 9, 7), P(c));
      b.scale.y = 0.7;
      b.position.set(x, r * 0.4, z);
      b.castShadow = b.receiveShadow = true;
      root.add(b);
      S.solid({ x, z, r: r * 0.9 });
    }
    S.floor(0, blob(0, 0, W / 2 - 0.15, D / 2 - 0.12, 801, 48, 0.05));
    S.door('waterval', [-1.5, D / 2 - 0.42, 1.5, D / 2 + 0.3], [0, D / 2 - 1.15], [0, 1], true);

    // the crystals along the back: each sings its note and glows for a moment
    const crystals = CRYS.map((c, i) => {
      const g = new THREE.Group(),
        x = -2.5 + i * 1.0,
        z = -D / 2 + 0.5 + (i % 2) * 0.22;
      g.position.set(x, 0, z);
      g.userData.live = true;
      root.add(g);
      const mat = new THREE.MeshStandardMaterial({
        color: c,
        emissive: c,
        emissiveIntensity: 0.35,
        roughness: 0.5,
        flatShading: true
      });
      for (const [dx, h, r, lean] of [
        [0, 0.9 + (i % 3) * 0.2, 0.16, 0],
        [-0.17, 0.5, 0.11, 0.3],
        [0.16, 0.58, 0.1, -0.28]
      ]) {
        const m = new THREE.Mesh(new THREE.CylinderGeometry(0, r, h, 5), mat);
        m.position.set(dx, h / 2, 0);
        m.rotation.z = lean;
        m.castShadow = true;
        g.add(m);
      }
      S.solid({ x, z, r: 0.22 });
      const q = { g, mat, glow: 0, x, z };
      S.tap(g, () => {
        q.glow = 1;
        sung++;
        sfx.note(NOTES[i]);
        S.confetti(...S.at([x, z]).flatMap((v, k) => (k ? [1.0, v] : [v])), [c, '#fbf7ee'], 6, S.starGeo, 1.6);
      });
      return q;
    });
    let sung = 0;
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
    let open = 0,
      opened = false,
      busy = false;
    S.tap(chest, () => {
      if (S.playing() || opened || busy) return;
      busy = true;
      S.walkThen(
        cx,
        cz + 1.0,
        () => {
          opened = true;
          sfx.click();
          if (!S.coins.had('grotkist')) {
            S.coins.had('grotkist', true);
            setTimeout(() => {
              S.coins.earn(cx, 0.9, cz, 5);
              S.confetti(cx, 1.0, cz, ['#f2c65c', '#fbf5ea', '#bba6ea'], 24, S.starGeo, 3);
              sfx.chime();
            }, 450);
          }
        },
        1.2
      );
    });

    // the bell's hollow: a dark arch cut into the front row of rock, over the chest, between the blue and the green crystal
    const BZ = -D / 2 + 0.125,
      BY = 1.3;
    {
      const arch = [[-0.34, 0.9]];
      for (let i = 0; i <= 12; i++) {
        const a = Math.PI - (i / 12) * Math.PI;
        arch.push([Math.cos(a) * 0.34, BY + Math.sin(a) * 0.34]);
      }
      arch.push([0.34, 0.9]);
      const m = card(arch, 0.01, P('dark'), edgeMat);
      m.position.set(0, 0, BZ - 0.005);
      root.add(m);
    }
    const bellAt = S.at([0, BZ + 0.06]),
      bell = S.figure('grot-bel', THINGS.bel),
      bellLamp = S.lamp(1, '#ffd98a', 2.2, 1.6);
    bellLamp.position.set(0, BY, BZ + 0.45);
    bell.thing = true;
    bell.flat = true;
    bell.x = bellAt[0];
    bell.z = bellAt[1];
    bell.floatY = bell.y = BY - 0.32;
    let sway = 0,
      sparkle = 0,
      took = false;
    const film = giftFilm(S, 'bel', {
      spec: THINGS.bel,
      scale: 2.2,
      hold(f, t, dt) {
        const k = Math.floor(t * 3.2);
        if (k !== Math.floor((t - dt) * 3.2) && t > 0.6) {
          f.setFrame(k % 2 ? 1 : 2);
          ding(sfx, k);
        }
      },
      done(x, y, z) {
        S.gear.bell = true;
        S.row('bel');
        S.save();
      }
    });
    const take = () => {
      if (S.gear.bell || took || film.busy() || S.playing()) return;
      took = true;
      S.walkThen(
        cx,
        cz + 1.0,
        () => {
          bell.g.visible = false;
          film.give(bell.x, bell.y + 0.2, bell.z);
        },
        1.2
      );
      setTimeout(() => {
        if (!film.busy() && !S.gear.bell) took = false;
      }, 6000); // (she was stopped on the way: the bell waits for the next tap)
    };
    bell.onTap = take;
    {
      const hit = new THREE.Mesh(
        new THREE.BoxGeometry(1.0, 1.0, 0.5),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
      );
      hit.position.set(0, BY - 0.05, BZ + 0.3);
      hit.userData.live = true;
      root.add(hit);
      S.tap(hit, take, 'bel');
    } // (a finger's worth round the little bell)

    return {
      start: [0, D / 2 - 1.15],
      uni: [0.9, D / 2 - 1.0],
      shadow: { follow: 20 },
      step({ dt }) {
        if (S.coins.had('grotkist')) opened = true; // (emptied already: it stands open)
        open += ((opened ? 1 : 0) - open) * Math.min(1, dt * 7);
        lid.rotation.x = -open * 1.9;
        light.intensity += (1.7 - light.intensity) * Math.min(1, dt * 4);
        // the bell in its hollow: it sways a little, glows, and now and then a gold sparkle (no sound: it waits for her)
        const here = !S.gear.bell && !took;
        if (!film.busy()) bell.g.visible = here;
        bellLamp.intensity += ((here ? 1.4 : 0) - bellLamp.intensity) * Math.min(1, dt * 3);
        if (here) {
          sway += dt;
          bell.lean = Math.sin(sway * 1.3) * 0.05;
          sparkle -= dt;
          if (sparkle < 0) {
            sparkle = 1.1 + Math.random() * 0.8;
            S.confetti(
              bell.x + (Math.random() - 0.5) * 0.4,
              BY + 0.1,
              bell.z + 0.15,
              ['#fff3c4', '#f2c65c'],
              2,
              S.starGeo,
              0.5
            );
          }
        }
        for (const q of crystals) {
          if (q.glow > 0.01) q.glow *= Math.exp(-dt * 1.6);
          q.mat.emissiveIntensity = 0.35 + q.glow * 1.6;
        }
      },
      toys: {
        kist: { state: () => ({ opened, sung }) },
        bel: { state: () => ({ here: bell.g.visible, took, film: film.busy() }) }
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
      spots: { kist: [0.33, 0.42, -0.3], kristal: [-2.5, 0.6, -D / 2 + 0.5], bel: [0, BY - 0.05, BZ + 0.3] },
      places: { start: [0, D / 2 - 1.15], chest: [0, 0.6], left: [-1.6, 0.2] }
    };
  }
};
