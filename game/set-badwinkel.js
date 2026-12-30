// Inside the beach's outfit shop (beachshop.js): painted boards, a rope for a rail, a round window on the sea.
//   the clothes                a tap: she walks over and the shop's sheet opens at the beach's own page (shopui.js)
//   the hermit crab, a house   a tap: he has four of them in a row, a teacup, a bucket, a boot and a shell, and always likes the next one better. Out he comes, in
//                              his bathing trunks, and dashes into it. From the last he has to go all the way back, sees that he is watched, and hides his eyes
//   the mirror                 a tap: she turns round before it
import { THREE, paper, slab, blob, card, whiteEdge } from './kit.js';
import { roomShot } from './rooms.js';
import { partCard } from './cardfield.js';
import { shopRoom, glow, ringPts } from './shops.js';
import { HERMIT, HOUSES, HOME, WAVES, RUNS, CAUGHT } from './hermit.js';

const W = 5.6,
  D = 3.4,
  H = 2.9,
  TOP = 0.34, // the bench
  AT = i => 0.82 + i * 0.55,
  Z = -0.85,
  PI = Math.PI;
export default {
  name: 'badwinkel',
  build(S) {
    const { sfx, root } = S;
    let mood = 'smile',
      moodT = 0;
    const setMood = how => {
        mood = how;
        moodT = how === 'smile' ? 0 : 2.2;
        if (how === 'wave') sfx.crab();
      },
      room = shopRoom(S, {
        name: 'badwinkel',
        island: 'strand',
        ids: ['onesiehaai', 'zwempak', 'kwaljurk'],
        size: 1.02,
        room: { W, D, H, floor: '#ecd9ae', boards: '#d8bf8c', wall: '#8fd0c6', side: '#7fc0b6', dark: '#3f4a50', skirt: '#fff0cc', mat: '#e76d57', windows: [] },
        rail: { x: -0.85, w: 2.35, hook: '#e76d57' },
        mirror: {
          at: [-2.35, 0.35], turn: 0.55, frame: '#fff0cc', foot: '#c79a66',
          look(g) {
            // (shells and pearls round it)
            for (const [i, [x, y]] of ringPts(0.42, 18, 0, 0.98, 0.76).entries()) {
              const fan = [[0, -0.08], [0.09, 0.02], [0.06, 0.08], [0, 0.1], [-0.06, 0.08], [-0.09, 0.02]],
                m = card(i % 2 ? ringPts(0.045, 10) : fan, 0.03, paper(i % 2 ? '#fcf8f1' : ['#f2a7b8', '#f2c65c', '#e98f6f'][(i / 2) % 3]), whiteEdge);
              m.position.set(x, y, 0.05);
              m.rotation.z = Math.atan2(y - 0.98, x) - PI / 2;
              g.add(m);
            }
          }
        },
        stand: [-0.2, 0.15],
        mood: setMood
      }),
      { put, box, P, BACK } = room;
    // cream boards between the green ones
    for (let i = 0; i < 9; i++) put(box(0.31, H, 0.03, '#fff0cc'), -2.48 + i * 0.62, H / 2, BACK + 0.04);
    // the rail is a rope between two hooks, its strands in two tones
    for (let i = 0; i < 26; i++) {
      const u = (i + 0.5) / 26,
        m = put(box(0.115, 0.055, 0.05, i % 2 ? '#d9b26f' : '#c79a55'), -2.1 + u * 2.5, 1.86 - 0.05 * Math.sin(u * PI), BACK + 0.3, room.rail);
      m.rotation.z = 0.45;
    }
    for (const x of [-2.13, 0.43]) put(box(0.1, 0.16, 0.32, '#e76d57'), x, 1.87, BACK + 0.16, room.rail);
    // the round window over the crab's bench: sky, and two strips of sea
    const PX = 1.65,
      PY = 1.75;
    put(card(ringPts(0.46, 28), 0.07, P('#d9a441'), whiteEdge), PX, PY, BACK + 0.1);
    put(card(ringPts(0.36, 28), 0.03, glow('#cfeaf0', '#bfe3ea', 0.45)), PX, PY, BACK + 0.15);
    for (const [y0, c, z] of [[-0.04, '#7fc3cf', 0.175], [-0.16, '#5fa9ba', 0.195]]) {
      const r = 0.35,
        a = Math.asin(y0 / r),
        rim = Array.from({ length: 13 }, (_, i) => PI - a + ((PI + 2 * a) * i) / 12).map(t => [Math.cos(t) * r, Math.sin(t) * r]),
        x1 = Math.cos(a) * r,
        crest = Array.from({ length: 13 }, (_, i) => [x1 - (2 * x1 * i) / 12, y0 + Math.sin(i * 1.6) * 0.018]);
      put(card([...rim, ...crest.slice(1, -1)], 0.015, P(c), whiteEdge), PX, PY, BACK + z);
    }
    for (let i = 0; i < 8; i++) put(card(ringPts(0.025, 8), 0.02, P('#a97a2e')), PX + Math.cos((i / 8) * PI * 2) * 0.41, PY + Math.sin((i / 8) * PI * 2) * 0.41, BACK + 0.15);
    // a round mat of rope, and a little sand somebody brought in
    [[1.05, 0.56, '#d9b26f'], [0.84, 0.45, '#c79a55'], [0.63, 0.34, '#d9b26f'], [0.42, 0.22, '#c79a55'], [0.21, 0.11, '#d9b26f']].forEach(([a, b, c], i) =>
      root.add(slab(blob(-0.25, 0.6, a, b, 950 + i, 36, 0.02), 0.014 + i * 0.007, 0.007, P(c), P(c)))
    );

    /* ---------------- the crab and his row of houses ---------------- */
    const row = new THREE.Group();
    root.add(row);
    put(box(2.36, 0.07, 0.5, '#c79a66'), AT(1.5), TOP - 0.035, Z, row);
    for (const x of [AT(0) - 0.05, AT(3) + 0.05]) put(box(0.09, TOP - 0.07, 0.4, '#a97a4e'), x, (TOP - 0.07) / 2, Z, row);
    const houses = HOUSES.map((spec, i) => {
      const g = new THREE.Group();
      g.userData.live = true;
      g.position.set(AT(i), TOP, Z - 0.06 + (i % 2) * 0.01);
      g.add(partCard(spec, 0.47));
      row.add(g);
      return g;
    });
    const crab = S.figure('heremiet', HERMIT);
    crab.face = 1;
    const DX = -0.09,
      place = (x, y) => {
        [crab.x, crab.z] = S.at([x + DX * (crab.face || 1), Z + 0.08]);
        crab.floatY = crab.y = TOP + y;
      };
    place(AT(0), 0);
    let i = 0, // whose house he is in
      to = -1,
      t = 0,
      from = 0,
      more = false,
      moves = 0,
      peeked = false;
    const OUT = 0.28,
      IN = 0.26,
      LOOK = 1.15;
    const go = () => {
      if (S.playing()) return;
      if (to >= 0) return void (more = true);
      moodT = 0;
      mood = 'smile';
      to = (i + 1) % 4;
      from = AT(i);
      t = 0;
      peeked = false;
      crab.face = to > i ? 1 : -1;
      sfx.pop();
    };
    S.tap(row, go, 'krabbenhuizen');
    crab.onTap = go;
    const pause = () => to === 0 && t > OUT + 0.6 && t < OUT + 0.6 + LOOK;
    crab.act = tick => {
      if (to >= 0) crab.setFrame(pause() ? CAUGHT : RUNS + (Math.floor(tick * 11) % 2));
      else crab.setFrame(mood === 'wave' ? WAVES : HOME + (Math.floor(tick * 1.3) % 2));
    };
    return {
      ...room.base,
      step({ dt, tick }) {
        room.step(dt);
        if (moodT > 0 && (moodT -= dt) <= 0) mood = 'smile';
        if (to >= 0) {
          t += dt;
          const far = Math.abs(AT(to) - from),
            back = to === 0,
            run = back ? 1.25 : 0.42,
            // (on the way back he stands still for a moment in the middle)
            s = back ? (t < OUT + 0.6 ? t - OUT : Math.max(0.6, t - OUT - LOOK)) : t - OUT,
            u = Math.max(0, Math.min(1, s / run)),
            hop = t < OUT ? Math.sin((t / OUT) * PI) * 0.2 : s > run ? Math.sin(Math.min(1, (s - run) / IN) * PI) * 0.22 : 0;
          place(from + Math.sign(AT(to) - from) * far * u, hop + (u > 0 && u < 1 && !pause() ? Math.abs(Math.sin(tick * 17)) * 0.03 : 0));
          if (pause() && !peeked) {
            peeked = true;
            sfx.squeak();
          }
          if (s >= run + IN) {
            i = to;
            to = -1;
            moves++;
            crab.face = 1;
            place(AT(i), 0);
            sfx.shell();
            if (i === 0) setMood('wave');
            if (more) go();
            more = false;
          }
        }
        // the one he is in sits up on his back, a little askew; the others stand on the bench
        houses.forEach((g, k) => {
          const on = to < 0 && k === i ? 1 : 0,
            e = Math.min(1, dt * 12);
          g.position.y += (TOP + on * (0.15 + 0.012 * Math.sin(tick * 2.6)) - g.position.y) * e;
          g.position.x += (AT(k) + on * 0.07 - g.position.x) * e;
          g.rotation.z += (on * -0.16 - g.rotation.z) * e;
        });
      },
      toys: { badwinkel: { state: () => ({ ...room.state(), house: i, moves, mood }) } },
      shots: [roomShot('badwinkel', 8.0, 6.0)],
      spots: { crab: [AT(0), 0.6, Z], bench: [AT(2), 0.6, Z], rail: [-0.85, 1.3, BACK + 0.34], mirror: [-2.35, 1.0, 0.35] },
      places: room.places
    };
  }
};
