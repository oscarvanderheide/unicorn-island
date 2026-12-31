// Inside the forest's outfit shop (forestshop.js), under the roof of leaves: log walls, a branch for a rail, and the inchworm who is his own measuring tape.
//   the clothes            a tap: she walks over and the shop's sheet opens at the forest's own page (shopui.js)
//   the inchworm           a tap: he loops his back and stretches up along the wooden figure, to its knee, its waist, its shoulder, its crown, and where he has
//                          measured a piece of a dress of leaves is pinned on. Then he lets go like a tape does: zip, a roll, down on the floor, and the bump
//                          shakes all the leaves off. He rolls back and unrolls
//   the mirror             a tap: she turns round before it
import { THREE, paper, slab, card, whiteEdge } from './kit.js';
import { roomShot } from './rooms.js';
import { partCard } from './cardfield.js';
import { shopRoom, glow, ringPts } from './shops.js';
import { WORM, ROLL, DRESSED, LOOSE, LEAVES, HEIGHTS, LOOP, REACH, BARE, WAVES } from './inchworm.js';

const W = 5.6,
  D = 3.4,
  H = 2.9,
  // where he stands with his figure, and how large one step of his drawing is
  AT = [1.62, -0.72],
  U = WORM.size / WORM.h,
  spot = (px, py) => [AT[0] + (px - WORM.w / 2) * U, (410 - py) * U],
  LEAFPTS = [[0, 0], [0.12, -0.3], [0.34, -0.46], [0.62, -0.42], [0.84, -0.22], [1, 0], [0.84, 0.22], [0.62, 0.42], [0.34, 0.46], [0.12, 0.3]];
const RUG = [[0, 0], [0.12, -0.6], [0.34, -0.96], [0.5, -0.8], [0.62, -0.84], [0.84, -0.42], [1, 0], [0.84, 0.42], [0.62, 0.84], [0.5, 0.8], [0.34, 0.96], [0.12, 0.6]];
export default {
  name: 'bladwinkel',
  build(S) {
    const { sfx, root } = S;
    let mood = 'smile',
      moodT = 0;
    const setMood = how => {
        mood = how;
        moodT = how === 'smile' ? 0 : 2.2;
        if (how === 'wave') sfx.squeak();
      },
      room = shopRoom(S, {
        name: 'bladwinkel',
        island: 'bos',
        ids: ['onesievos', 'bladerjurk', 'onesiebeer', 'kabouterjurk', 'onesielieveheer'],
        room: { W, D, H, floor: '#d9b581', boards: '#c39a66', wall: '#a97b52', side: '#9a6f49', dark: '#3f3a34', skirt: '#6b4c33', mat: '#7e9a52', windows: [] },
        rail: { x: -0.4, w: 2.5, hook: '#7e9a52' },
        mirror: {
          at: [-2.3, 0.3], turn: 0.55, frame: '#8a6444', foot: '#6b4c33',
          look(g) {
            // (a wreath of leaves round it)
            for (const [i, [x, y]] of ringPts(0.44, 16, 0, 0.98, 0.78).entries()) {
              const m = card(LEAFPTS.map(([u, v]) => [(u - 0.4) * 0.26, v * 0.26]), 0.02, paper(['#a9c46c', '#ee9a52', '#8fb06c', '#f2c65c'][i % 4]), whiteEdge);
              m.position.set(x, y, 0.04 + (i % 2) * 0.02);
              m.rotation.z = (i / 16) * Math.PI * 2 + 1.9;
              g.add(m);
            }
          }
        },
        stand: [0.35, 0.15],
        mood: setMood
      }),
      { put, box, P, BACK } = room;
    // the logs the wall is made of
    for (let i = 0; i < 9; i++) put(box(W, 0.27, 0.07, i % 2 ? '#b98b60' : '#a97b52'), 0, 0.3 + i * 0.32, BACK + 0.05);
    // the branch the clothes hang from, on two forked twigs
    const drum = (a, b, l, c, x, y, z, r, into = root) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(a, b, l, 7), P(c));
      m.rotation.z = r;
      m.castShadow = true;
      return put(m, x, y, z, into);
    };
    drum(0.035, 0.05, 2.75, '#6b4c33', -0.4, 1.82, BACK + 0.3, Math.PI / 2 - 0.02, room.rail);
    for (const [x, y, r, l] of [[-1.6, 1.95, 0.6, 0.34], [0.2, 1.93, -0.7, 0.28], [0.85, 1.7, 2.4, 0.3]]) drum(0.018, 0.028, l, '#6b4c33', x, y, BACK + 0.3, r, room.rail);
    for (const [x, y, r, c] of [[-1.72, 2.08, 2.3, '#7e9a52'], [0.3, 2.03, 0.6, '#e2803e'], [0.94, 1.58, -0.9, '#e6b748']]) {
      const m = put(card(LEAFPTS.map(([u, v]) => [u * 0.24, v * 0.24]), 0.02, P(c), whiteEdge), x, y, BACK + 0.34, room.rail);
      m.rotation.z = r;
    }
    // a round window over the figure's corner
    put(card(ringPts(0.4, 24), 0.05, P('#f0ddb4'), whiteEdge), 2.3, 1.95, BACK + 0.12);
    put(card(ringPts(0.31, 24), 0.03, glow('#cfe3b4', '#b7d59a', 0.5)), 2.3, 1.95, BACK + 0.16);
    for (const [w, h] of [[0.05, 0.62], [0.62, 0.05]]) put(box(w, h, 0.03, '#f0ddb4'), 2.3, 1.95, BACK + 0.2);
    // one great leaf for a rug
    root.add(slab(RUG.map(([u, v]) => [-1.35 + u * 2.5, 0.62 + v * 0.62]), 0.016, 0.01, P('#e2803e'), whiteEdge));
    for (const [u, v] of [[0.2, 0.55], [0.42, 0.5], [0.64, 0.34]])
      for (const s of [-1, 1]) {
        const x = -1.35 + u * 2.5;
        root.add(slab([[x, 0.62], [x + 0.05, 0.62], [x + 0.3, 0.62 + s * v * 0.62], [x + 0.27, 0.62 + s * v * 0.62]].slice()[s > 0 ? 'slice' : 'reverse'](), 0.021, 0.006, P('#b96a2c'), P('#b96a2c')));
      }
    root.add(slab([[-1.2, 0.6], [0.85, 0.605], [0.85, 0.635], [-1.2, 0.64]], 0.022, 0.006, P('#b96a2c'), P('#b96a2c')));

    /* ---------------- the inchworm ---------------- */
    const worm = S.figure('meetrups', WORM);
    [worm.x, worm.z] = S.at(AT);
    worm.floatY = worm.y = 0;
    worm.face = 1;
    const live = (spec, size) => {
      const g = new THREE.Group();
      g.userData.live = g.userData.walkIn = true;
      g.visible = false;
      g.add(partCard(spec, size));
      root.add(g);
      return g;
    };
    const roll = live(ROLL, 110 * U),
      dressed = live(DRESSED, WORM.size),
      leaves = LEAVES.map((_, i) => live(LOOSE(i), 50 * U * 1.5));
    roll.children[0].position.y = -55 * U;
    dressed.position.set(AT[0], -10 * U, AT[1] + 0.01);
    const R = 40 * U,
      TOP = spot(190, 90),
      LAND = spot(96, 402)[0];
    let k = 0, // how high he has measured
      loop = 0,
      more = false,
      down = -1, // since he let go
      hit = false,
      zips = 0;
    const T = { fall: 0.45, off: 1.25, back: 2.3, end: 2.6 };
    const measure = () => {
      if (S.playing() || down >= 0) return;
      if (loop > 0) return void (more = true);
      moodT = 0;
      mood = 'smile';
      if (k === HEIGHTS) {
        down = 0;
        hit = false;
        zips++;
        sfx.whirr();
        return;
      }
      loop = 0.42;
      sfx.cloth();
    };
    worm.onTap = measure;
    worm.act = tick => {
      const slow = Math.floor(tick * 1.4) % 2;
      worm.setFrame(down >= 0 ? BARE : loop > 0 ? LOOP(k + 1) : k ? REACH(k) + slow : mood === 'wave' ? WAVES : slow);
    };
    return {
      ...room.base,
      step({ dt }) {
        room.step(dt);
        if (moodT > 0 && (moodT -= dt) <= 0) mood = 'smile';
        if (loop > 0 && (loop -= dt) <= 0) {
          loop = 0;
          k++;
          sfx.pop();
          if (k === HEIGHTS) sfx.chime();
          if (more) measure();
          more = false;
        }
        if (down < 0) return;
        down += dt;
        // zip: down he comes, hops once, rolls off to the left and back
        const u = Math.min(1, down / T.fall),
          v = Math.max(0, down - T.fall),
          hop = v < 0.35 ? Math.sin((v / 0.35) * Math.PI) * 0.16 : 0,
          away = v <= 0 ? 0 : down < T.off ? Math.sin(((down - T.fall) / (T.off - T.fall)) * (Math.PI / 2)) : 0.5 + 0.5 * Math.cos(Math.min(1, (down - T.off) / (T.back - T.off)) * Math.PI),
          x = TOP[0] + (LAND - TOP[0]) * u - away * 0.55;
        roll.visible = down < T.end - 0.12;
        roll.position.set(x, TOP[1] + (R - TOP[1]) * u * u + hop, AT[1] + 0.12);
        roll.rotation.z = u * 5 + (away * 0.55) / R;
        dressed.visible = !hit;
        if (u >= 1 && !hit) {
          hit = true;
          sfx.bonk();
          sfx.rustle();
        }
        leaves.forEach((g, i) => {
          const s = down - T.fall - i * 0.04,
            y0 = spot(0, [262, 240, 200, 155, 280, 90][i])[1],
            f = Math.max(0, s / (0.7 + y0 * 0.45));
          g.visible = hit && f < 1.5;
          g.position.set(spot(224 + (i - 2.5) * 16, 0)[0] + Math.sin(s * 5 + i) * 0.13, Math.max(0.03 + i * 0.004, y0 * (1 - f)), AT[1] + 0.06 + i * 0.03);
          g.rotation.z = f < 1 ? Math.sin(s * 5 + i * 2) * 0.7 : g.rotation.z;
          g.rotation.x = f < 1 ? 0 : -1.4;
        });
        if (down >= T.end) {
          down = -1;
          k = 0;
          for (const g of [roll, dressed, ...leaves]) g.visible = false;
          setMood('wave');
        }
      },
      toys: { bladwinkel: { state: () => ({ ...room.state(), height: k, zips, mood }) } },
      shots: [roomShot('bladwinkel', 8.0, 6.0)],
      spots: { worm: [AT[0] - 0.25, 0.4, AT[1]], rail: [-0.4, 1.3, BACK + 0.34], mirror: [-2.3, 1.0, 0.3] },
      places: room.places
    };
  }
};
