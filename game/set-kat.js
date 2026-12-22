// Inside the fortune-teller cat's hut (fortune.js): a small dim room of deep purple card with golden stars on the walls,
// a round window with the moon in it, a shelf of little bottles, two candles. In the middle a round table under a rose
// cloth with the crystal ball on it, and the cat behind it.
//   the cat, the ball, the table   a tap: she comes to the table; the cat lifts her paws, the ball glows and sparkles, and
//                                  what is next in the story comes up out of it in a bubble; then the cat purrs
//   the first time, looking for the egg (Oscar, 2026-12-22): both sisters are in the hut. A tap, and they think of the egg
//                                  they dreamt of, together; the cat nods, and the ball shows the cave (S.gear.sawCave)
//   out                            walking down off the front of the room, over the mat
import { THREE, paper, slab, blob, card, facet, whiteEdge, PAPER, paperBump } from './kit.js';
import { cutout, E, S as SM, C, P as CUT, piece, ink, line } from './cut.js';
import { roomShell, roomShot } from './rooms.js';
import { KAT, CAVE } from './fortune.js';
import { bubbleOver, bubbleOverTwo } from './bubble.js';
import { EGG } from './quest.js';
import { come, run, mine } from './sister.js';

const W = 4.6,
  D = 3.2,
  H = 2.7;
/** a drawing cut from paper as a flat card `h` tall standing on its foot (or round its middle: `mid`), facing the room.
 *  `glow`: it can glow (the emissive colour; the material's emissiveIntensity is the caller's) */
function paperCard(w, h, draw, height, glow = null, mid = false) {
  const t = new THREE.CanvasTexture(cutout(w, h, draw, PAPER, 2, 4));
  t.colorSpace = THREE.SRGBColorSpace;
  const geo = new THREE.PlaneGeometry((height * w) / h, height);
  if (!mid) geo.translate(0, height / 2, 0);
  const mat = new THREE.MeshStandardMaterial({
    map: t,
    alphaTest: 0.5,
    side: THREE.DoubleSide,
    roughness: 0.9,
    bumpMap: paperBump,
    bumpScale: 0.6,
    ...(glow ? { emissive: glow, emissiveMap: t, emissiveIntensity: 0.25 } : {})
  });
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5 });
  return m;
}
const starPts = (r, n = 5) =>
  [...Array(n * 2)].map((_, i) => {
    const a = Math.PI / 2 + (i * Math.PI) / n,
      q = i % 2 ? r * 0.45 : r;
    return [Math.cos(a) * q, Math.sin(a) * q];
  });

export default {
  name: 'kat',
  build(S) {
    const { girl, sfx } = S,
      root = S.root;
    const { put, box, P } = roomShell(S, {
      W,
      D,
      H,
      floor: '#6a5a8c',
      boards: '#5b4c7c',
      wall: '#4d3f78',
      side: '#43366a',
      dark: '#2a2236',
      skirt: '#8e78c8',
      windows: [[1.45, 1.7, 0.8, 0.8]],
      sky: '#2c3a66',
      frame: '#f2c65c',
      door: 'kat',
      mat: '#c0577a',
      arrive: () => {
        girl.lift = 0;
        girl.poseName = null;
      }
    });
    // golden stars on the back wall, and the moon in the window
    for (const [x, y, r] of [
      [-1.9, 2.2, 0.1],
      [-1.3, 1.6, 0.07],
      [-0.6, 2.3, 0.09],
      [0.3, 2.05, 0.06],
      [-1.7, 1.1, 0.06],
      [2.0, 2.35, 0.07],
      [0.8, 2.4, 0.05]
    ])
      put(card(starPts(r), 0.02, P('#f2c65c')), x, y, -D / 2 + 0.06);
    {
      const m = new THREE.Mesh(
        new THREE.CircleGeometry(0.2, 18),
        new THREE.MeshStandardMaterial({ color: '#fbf0c8', emissive: '#fbe6a0', emissiveIntensity: 0.6 })
      );
      put(m, 1.55, 1.78, -D / 2 - 0.1);
    }
    // a shelf of little bottles on the left
    put(box(1.2, 0.05, 0.26, '#8d6a48'), -1.55, 1.3, -D / 2 + 0.16);
    // (the bottles: one card of paper bottles standing in a row)
    put(
      paperCard(
        240,
        90,
        g =>
          ['#9ed9cf', '#f4a6c4', '#bba6ea', '#f2c65c', '#9fd8a0'].forEach((c, i) => {
            const x = 26 + i * 47,
              tall = i % 2 ? 62 : 50,
              top = 86 - tall;
            piece(g, c, q => q.roundRect(x - 17, top + 16, 34, tall - 16, 9), 0.7);
            piece(g, c, q => q.roundRect(x - 7, top + 4, 14, 16, 3), 0.5);
            piece(g, '#c79a66', q => q.roundRect(x - 8, top - 4, 16, 10, 4), 0.4);
            ink(g, 'rgba(255,255,255,.4)', q => q.roundRect(x - 11, top + 24, 5, tall - 34, 2.5));
          }),
        0.36
      ),
      -1.56,
      1.325,
      -D / 2 + 0.17
    );
    const flame = paperCard(
        40,
        60,
        g => {
          piece(
            g,
            '#ffb84d',
            SM([
              [20, 6],
              [32, 34],
              [28, 52],
              [12, 52],
              [8, 34]
            ]),
            0.3
          );
          piece(g, '#ffe39a', E(20, 40, 6, 9), 0.2);
        },
        0.12,
        '#ffb84d'
      ),
      flameGeo = flame.geometry,
      flameMat = flame.material;
    flameMat.emissiveIntensity = 1.4;
    // the round table under its cloth, the crystal ball on a little golden stand, two candles
    const TZ = -0.35,
      table = new THREE.Group();
    table.position.set(0, 0, TZ);
    root.add(table);
    {
      // (folded card: six panels of rose cloth, a six-sided top)
      const cloth = new THREE.Mesh(
        facet(new THREE.CylinderGeometry(0.68, 0.8, 0.56, 6, 1, true)),
        paper('#c0577a', { side: THREE.DoubleSide })
      );
      cloth.position.y = 0.28;
      cloth.castShadow = cloth.receiveShadow = true;
      table.add(cloth);
      const top = new THREE.Mesh(new THREE.CircleGeometry(0.68, 6), P('#d86b8e'));
      top.rotation.set(-Math.PI / 2, 0, Math.PI / 6);
      top.position.y = 0.565;
      table.add(top);
      // a golden star on each panel, high and low by turns
      for (let i = 0; i < 6; i++) {
        const a = Math.PI / 6 + (i * Math.PI) / 3,
          y = 0.2 + (i % 2) * 0.16,
          r = (0.8 + ((0.68 - 0.8) * y) / 0.56) * Math.cos(Math.PI / 6) + 0.012,
          s = card(starPts(0.06), 0.01, P('#f2c65c'));
        s.position.set(Math.sin(a) * r, y, Math.cos(a) * r);
        s.rotation.set(-0.2, a, 0, 'YXZ');
        table.add(s);
      }
      const stand = new THREE.Mesh(facet(new THREE.CylinderGeometry(0.1, 0.14, 0.08, 6)), P('#e2b04a'));
      stand.position.set(-0.2, 0.61, 0);
      table.add(stand);
      for (const [sx, sz] of [
        [0.47, 0.12],
        [0.18, -0.42]
      ]) {
        // a square candle of card, its flame a little glowing card
        const c = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.2, 0.075), P('#fbf5ea'));
        c.position.set(sx, 0.67, sz);
        table.add(c);
        const fl = new THREE.Mesh(flameGeo, flameMat);
        fl.position.set(sx, 0.77, sz);
        fl.userData.live = true;
        table.add(fl);
      }
    }
    // the crystal ball: a round of pale blue paper cut out, with a swirl, stars and a gleam; it glows (its own material)
    const ballCard = paperCard(
        120,
        120,
        g => {
          piece(
            g,
            '#e2b04a',
            CUT([
              [34, 108],
              [86, 108],
              [80, 100],
              [40, 100]
            ]),
            0.4
          );
          piece(g, '#9fcfe4', E(60, 56, 46, 46), 0.8);
          piece(g, '#cfe8f4', E(60, 56, 39, 39), 0.4);
          ink(
            g,
            'rgba(159,207,228,.7)',
            SM([
              [34, 60],
              [48, 40],
              [70, 44],
              [74, 62],
              [60, 70],
              [52, 58],
              [60, 54]
            ])
          );
          for (const [x, y, r] of [
            [44, 70, 4],
            [74, 40, 3],
            [78, 72, 2.5]
          ])
            ink(g, '#fbf5ea', E(x, y, r, r));
          ink(g, '#ffffff', E(44, 36, 9, 5.5, -0.6));
        },
        0.62,
        '#cfeefa',
        true
      ),
      ballMat = ballCard.material;
    const ball = new THREE.Mesh(ballCard.geometry, ballMat);
    ball.customDepthMaterial = ballCard.customDepthMaterial;
    ball.position.set(-0.2, 0.88, TZ);
    ball.userData.live = true;
    ball.castShadow = true;
    root.add(ball);
    S.solid({ x: 0, z: TZ, r: 0.8 });
    // the cat, behind the table
    // the cat a little right of the ball: the bubble rises out of it on the left
    const cat = S.figure('waarzegster', KAT);
    [cat.x, cat.z] = S.at([0.35, TZ - 0.75]);
    cat.floatY = cat.y = 0.32;
    cat.face = 1; // (on a high stool, so her face shows over the ball)
    {
      const st = new THREE.Mesh(facet(new THREE.CylinderGeometry(0.24, 0.26, 0.32, 6)), P('#8d6a48'));
      st.castShadow = true;
      put(st, 0.35, 0.16, TZ - 0.75);
    }
    S.wall(0, -D / 2 + 0.3, W / 2, 0.3);
    // a round rug, and a lamp low and warm
    root.add(slab(blob(0, 0.55, 1.3, 0.55, 931, 36, 0.04), 0.018, 0.018, P('#8e78c8'), whiteEdge));
    const light = S.lamp(0, '#ffcf9a', 6, 1.4);
    light.position.set(0, 2.2, 0.3);

    let mode = null,
      t = 0,
      asked = 0,
      visit = 0,
      // (asked again in the same visit, she shows more: first where to go, then what is there)
      last = null,
      purrs = 0;
    const [fx, fz] = S.at([1.0, TZ + 0.9]); // (she stands beside the table, not in front of the ball)
    /* the sisters ask about the egg: a little film of about 13 s, started by her tap (never by walking in) */
    const me = {},
      egg = bubbleOverTwo(S, 'kat-droomei', { ...EGG, night: true }, 0, 1.1),
      cave = bubbleOver(S, 'kat-grot', CAVE, 0, 1.3),
      zoek = () => S.quest.stage === 'zoek',
      film = {
        cinema: true,
        look: S.at([0.1, 0]),
        rate: 0.8,
        shot: { ...roomShot('kat-film', 6.2, 5.0), ax: S.at([0.1, 0])[0], az: S.at([0.1, 0])[1], ly: 0.75 },
        step() {}
      };
    // (when each thing happens, in seconds)
    const B = { think: 0.7, nod: 3.0, magic: 4.6, cave: 6.4, joy: 8.0, joyEnd: 9.0, purr: 11.6, end: 13 };
    let filmT = -1,
      together = false;
    const sisterSpot = S.at([1.78, TZ + 0.75]);
    /** her sister is in the hut with her as long as they are looking for the egg: there from the dark of the door on */
    const bringSister = () => {
      const here = S.where() === 'kat';
      if (!here) together = false;
      if (!here || together || !zoek() || S.zus().out) return;
      together = true;
      const [x, z] = S.at([1.4, D / 2 - 0.85]),
        q = come(S, me, [x, z]);
      if (!q) return;
      q.x = x;
      q.z = z;
      q.y = 0;
      q.view = 'back';
    };
    const stepFilm = dt => {
      const was = filmT,
        q = mine(S, me) ? S.zus() : null,
        at = b => was < b && filmT >= b;
      filmT += dt;
      girl.view = 'side';
      girl.face = -1;
      if (q && run(q, ...sisterSpot, dt, 1.8)) {
        q.view = 'side';
        q.face = -1;
      }
      if (at(B.think)) {
        if (q) egg.show(B.magic - B.think - 0.4, girl, q);
      }
      if (at(B.nod)) {
        cat.hopV = 1.4;
        sfx.peep();
      }
      if (at(B.magic)) {
        mode = 'magic';
        t = 0;
        asked++;
        sfx.chime();
      }
      if (at(B.joy)) {
        girl.hopV = 1.8;
        if (q) q.hopV = 2.1;
        (sfx.giggle || sfx.peep)();
      }
      const joy = filmT > B.joy && filmT < B.joyEnd ? 'up' : null;
      girl.poseName = joy;
      if (q) q.poseName = joy;
      if (filmT >= B.end) {
        filmT = -1;
        mode = null;
        S.stopPlay();
      }
    };
    const ask = () => {
      if (S.playing() || mode) return;
      if (zoek() && !S.gear.sawCave) {
        S.walkThen(
          fx,
          fz,
          () => {
            if (mode || filmT >= 0 || S.playing()) return;
            filmT = 0;
            S.play(film);
          },
          0.6
        );
        return;
      }
      S.walkThen(
        fx,
        fz,
        () => {
          if (mode) return;
          girl.view = 'back';
          mode = 'magic';
          t = 0;
          asked++;
          sfx.chime();
        },
        0.6
      );
    };
    cat.onTap = ask;
    S.tap(table, ask, 'waarzegtafel');
    S.tap(ball, ask, 'glazenbol');
    cat.act = () => cat.setFrame(mode === 'magic' ? 1 : mode === 'purr' ? 2 : 0);

    return {
      start: [0, D / 2 - 0.95],
      uni: [-0.9, D / 2 - 0.8],
      shadow: { follow: 20 },
      step({ dt, time }) {
        if (S.where() !== 'kat') visit = 0;
        bringSister();
        if (filmT >= 0) stepFilm(dt);
        egg.step(dt);
        cave.step(dt);
        light.intensity += (1.5 + Math.sin(time * 7) * 0.08 - light.intensity) * Math.min(1, dt * 4);
        const [wx, wz] = S.at([0, TZ]);
        if (mode === 'magic') {
          t += dt;
          ballMat.emissiveIntensity = 0.25 + Math.min(1, t / 1.2) * 1.6 + Math.sin(t * 18) * 0.15;
          ball.scale.setScalar(1 + Math.sin(t * 9) * 0.03);
          if (Math.floor(t * 5) !== Math.floor((t - dt) * 5) && t < 1.3)
            S.confetti(wx - 0.2, 0.97, wz + 0.1, ['#fbf5ea', '#bba6ea', '#9fd8f0', '#f2c65c'], 4, S.starGeo, 1.4);
          // (the bubble floats up left of the cat, its little puffs ending on top of the ball: it comes out of the ball. Oscar: they led to the table)
          if (t - dt < 1.4 && t >= 1.4) {
            const [ax, az] = S.at([-0.46, TZ + 0.05]);
            if (filmT >= 0) {
              cave.show(B.end - B.cave, { x: ax, z: az, y: 1.02 }, 0, -1);
              S.gear.sawCave = true;
              last = 'grot';
            } else last = S.hint({ x: ax, z: az, y: 1.02 }, 0, -1, 0.8, visit++);
            sfx.peep();
          }
          if (filmT >= 0 ? filmT > B.purr : t > 1.9) {
            mode = 'purr';
            t = 0;
            purrs++;
            (sfx.giggle || sfx.peep)();
            cat.hopV = 1.2;
          }
        } else if (mode === 'purr') {
          t += dt;
          ballMat.emissiveIntensity += (0.25 - ballMat.emissiveIntensity) * Math.min(1, dt * 2);
          if (t > 2.4) mode = null;
        } else ballMat.emissiveIntensity = 0.25 + Math.sin(time * 1.6) * 0.08;
      },
      toys: { waarzegster: { state: () => ({ mode, asked, last, purrs, film: filmT, together: mine(S, me) }) } },
      shots: [roomShot('kat', 7.6, 6.3)],
      spots: { ball: [-0.2, 0.88, TZ], cat: [0.35, 1.3, TZ - 0.75] },
      places: { start: [0, D / 2 - 0.95], table: [1.0, TZ + 0.9] }
    };
  }
};
