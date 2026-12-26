// The castle's tower stair (Oscar: "a door to a stairway. maybe circular stairs ... with a camera movement we should get a
// sense of scale that we are really going to climb up some tower. then everytime we go up a part we need to do some puzzle.
// maybe it gives us a key to open a gate"). A round tower cut open at the front like a doll's house, a spiral of stone
// steps round an open well, four turns high, the magic at the top (set-kasteeltoren.js).
//   in          through the door at the back of the treasure room. The camera looks up the whole tower to its top, and
//               comes down to her again. Her unicorn waits at the bottom (it is too big for the stair: nothing in the way)
//   the steps   round and up. Only the steps near her are floor (paper.js floorAt, `band`): the turns stand over each other
//   the gate    one portcullis, at the start of the last turn, with a golden keyhole and a dot in each key's colour: any of the
//               three keys fits (the mark poort-top). On each landing a door into a little puzzle room of its own
//               (set-kasteelpuzzel.js): the paintings, the story blocks, the footstool and the shelf. She picks one, the
//               others are there to play in. The puzzle gives the key; she carries it out, and with a finger it is dragged to the lock
//               (or a tap on the gate): the key flies in, turns, the gate rattles up, and the camera looks up the next turn
//   the camera  high, following her up: the steps in front pass under its line to her and the next turn over it, so no
//               step has to fold away; a step of the turn above that hangs right over her goes see-through meanwhile
//   the top     a door in the wall: out onto the tower's top, under the night sky
import { THREE, paper, slab, card, circlePts, PAPER } from './kit.js';
import { keyCard, keyHeld, topOpen, KEYCOL } from './castlekey.js';

const RW = 2.75,
  RI = 0.8,
  RO = 2.5,
  RL = 2.68,
  TURN = 3,
  PER = 11,
  RISE = TURN / (PER + 1),
  TURNS = 4,
  TOP = TURN * TURNS,
  BAND = 1.5,
  // (how far out from her middle her feet reach, along the screen)
  FOOT = 0.22;
const A0 = -Math.PI * 0.75,
  A1 = -Math.PI * 0.25,
  STEP = (Math.PI * 1.5) / PER; // (the landings: at the back, from A0 to A1; the steps go on from A1, round by the right, the front and the left)
const GOLD = '#e3b04b',
  GOLD2 = '#c9a46a';
const deg = d => (d * Math.PI) / 180;
const pol = (r, a) => [Math.cos(a) * r, Math.sin(a) * r];
const wedge = (a0, a1, r0, r1, n = 5) => {
  const p = [];
  for (let i = 0; i <= n; i++) p.push(pol(r1, a0 + ((a1 - a0) * i) / n));
  for (let i = n; i >= 0; i--) p.push(pol(r0, a0 + ((a1 - a0) * i) / n));
  return p;
};
const facing = a => Math.atan2(-Math.cos(a), -Math.sin(a)); // a card on the round wall at angle a, turned to look into the tower
const tex = spec => {
  const t = new THREE.CanvasTexture(cutout(spec.w, spec.h, c => spec.draw(c, 0), PAPER, 1));
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};
const SHAPES = {
  ster: r =>
    Array.from({ length: 10 }, (_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 5,
        q = i % 2 ? r * 0.45 : r;
      return [Math.cos(a) * q, -Math.sin(a) * q];
    }),
  hart: r =>
    Array.from({ length: 28 }, (_, i) => {
      const a = (i / 28) * Math.PI * 2;
      return [
        r * 0.06 * 16 * Math.sin(a) ** 3,
        r * 0.06 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) + r * 0.1
      ];
    }),
  maan: r => {
    const out = [];
    for (let i = 0; i <= 16; i++) {
      const a = Math.PI * 0.25 + (i / 16) * Math.PI * 1.5;
      out.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    for (let i = 16; i >= 0; i--) {
      const a = Math.PI * 0.4 + (i / 16) * Math.PI * 1.2;
      out.push([Math.cos(a) * r * 0.72 - r * 0.32, Math.sin(a) * r * 0.72]);
    }
    return out;
  }
};
const SIGNS = {
  // over each puzzle room's door, a sign of what is inside: a picture frame, a paw, a star
  1: r => [
    [-r, -r],
    [r, -r],
    [r, r],
    [-r, r]
  ],
  2: r =>
    Array.from({ length: 20 }, (_, i) => {
      const a = (i / 20) * Math.PI * 2;
      return [Math.cos(a) * r * (1 + 0.25 * Math.cos(a * 4)), Math.sin(a) * r * 0.85];
    }),
  3: r => SHAPES.ster(r * 1.3)
};

export default {
  name: 'kasteeltrap',
  build(S) {
    const { girl, uni, sfx } = S,
      root = S.root,
      P = c => paper(c),
      had = k => S.coins.had(k),
      mark = k => S.coins.had(k, true);
    const put = (m, x, y, z, to = root) => {
      m.position.set(x, y, z);
      to.add(m);
      return m;
    };
    const box = (w, h, d, c) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), P(c));
      m.castShadow = m.receiveShadow = true;
      return m;
    };
    const local = () => {
      const [ox, oz] = S.at([0, 0]);
      return [girl.x - ox, girl.z - oz];
    };

    /* ---------------- the tower: the dark it stands in, the round wall at the back, the floor at the bottom ---------------- */
    const table = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), P('#2e2635'));
    table.rotation.x = -Math.PI / 2;
    table.position.y = -0.06;
    root.add(table);
    put(new THREE.Mesh(new THREE.PlaneGeometry(40, 40), P('#2e2635')), 0, 10, -RW - 1.2);
    const WALL_H = TOP + 2.2;
    {
      // (folded card, Oscar, 2026-12-01: "make everything but the world itself paper style": thirteen flat panels, one
      // straight behind the door at the top; their middles stay out past RW, where the stones, windows and doors hang)
      const wallGeo = new THREE.CylinderGeometry(
        RW + 0.08,
        RW + 0.08,
        WALL_H,
        13,
        1,
        true,
        Math.PI / 2 - 0.3,
        Math.PI + 0.6
      ).toNonIndexed();
      wallGeo.computeVertexNormals();
      const wall = new THREE.Mesh(wallGeo, paper('#d7cfdc', { side: THREE.DoubleSide }));
      wall.position.y = WALL_H / 2;
      wall.receiveShadow = true;
      root.add(wall);
      for (const a of [Math.PI / 2 - 0.3, Math.PI * 1.5 + 0.3]) {
        const e = box(0.2, WALL_H, 0.3, '#b9aec4');
        e.position.set(Math.sin(a) * (RW + 0.1), WALL_H / 2, Math.cos(a) * (RW + 0.1));
        e.rotation.y = a;
        root.add(e);
      } // (the cut edges of the wall: its thickness shows)
      // stones: a few lighter and darker blocks on the wall, row by row
      for (let r = 0; r < WALL_H / 0.55; r++)
        for (let i = 0; i < 7; i++) {
          if ((r * 7 + i) % 3) continue;
          const a = deg(-172 + i * 27 + (r % 2) * 13),
            y = 0.3 + r * 0.55;
          const st = card(
            [
              [-0.26, -0.12],
              [0.26, -0.12],
              [0.26, 0.12],
              [-0.26, 0.12]
            ],
            0.02,
            P((r + i) % 2 ? '#cbc2d1' : '#e0d9e4')
          );
          st.rotation.y = facing(a);
          put(st, ...[pol(RW, a)].map(([x, z]) => [x, y, z])[0]);
        }
    }
    // the bottom: a round floor, and a doorstep at the front where she comes in
    root.add(
      slab(
        [...Array(40)].map((_, i) => pol(RL + 0.05, (i / 40) * Math.PI * 2)),
        0,
        0.12,
        P('#cdbfae'),
        P('#a8957f')
      )
    );
    root.add(
      slab(
        [
          [-1.7, 2.2],
          [1.7, 2.2],
          [1.7, 3.7],
          [-1.7, 3.7]
        ],
        0,
        0.12,
        P('#cdbfae'),
        P('#a8957f')
      )
    );
    const mat = slab(
      [
        [-0.5, 3.0],
        [0.5, 3.0],
        [0.5, 3.6],
        [-0.5, 3.6]
      ],
      0.015,
      0.01,
      P('#d9534f'),
      P('#d9534f')
    );
    root.add(mat);
    // (the red mat: the way out, by a tap on it too)
    S.tap(mat, () => {
      const [mx, mz] = S.at([0, 3.6]);
      S.walkThen(mx, mz, () => {}, 0.05);
    });

    /* ---------------- the steps and the landings ---------------- */
    const pieces = [];
    for (let k = 0; k < TURNS; k++)
      for (let i = 1; i <= PER; i++)
        pieces.push({
          k,
          i,
          idx: k * 12 + i,
          h: k * TURN + i * RISE,
          a0: A1 + (i - 1) * STEP,
          a1: A1 + i * STEP,
          r1: RO
        });
    for (let k = 1; k <= TURNS; k++)
      pieces.push({ k, i: 0, idx: k * 12, h: k * TURN, a0: A0, a1: A1, r1: RL, landing: true });
    for (const p of pieces) {
      const g = new THREE.Group();
      g.userData.live = true;
      root.add(g);
      p.g = g;
      const top = (p.landing ? P('#c9b39a') : P(p.i % 2 ? '#ddd5e0' : '#cfc6d6')).clone(),
        side = P(p.landing ? '#9d8670' : '#a99fb2').clone();
      p.mats = [top, side];
      p.op = 1; // (its own paper: it can go see-through)
      g.add(slab(wedge(p.a0, p.a1, RI, p.r1, p.landing ? 10 : 4), p.h, p.landing ? 0.3 : 0.22, top, side));
      if (p.landing)
        g.add(
          slab(
            wedge(p.a0 + 0.12, p.a1 - 0.12, RI + 0.3, p.r1 - 0.3, 10),
            p.h + 0.012,
            0.01,
            P(['#9a5fb0', '#5f86b0', '#e98f8f', '#9ed9a0'][p.k - 1]),
            P('#fbf5ea')
          )
        ); // (a rug on each landing, its own colour)
      p.f = S.floor(p.h, wedge(p.a0 - 0.004, p.a1 + 0.004, RI - 0.2, p.r1, 4), 0, BAND); // (the floor reaches a little further in than the step shows: a wobble on the inner edge must not drop her off it)
      const [cx, cz] = pol((RI + p.r1) / 2, (p.a0 + p.a1) / 2);
      p.c = [cx, cz];
      p.front = cz > 0.3;
      S.tap(g, hit => walkTo(p, hit), p.landing ? 'overloop' + p.k : null);
    }
    S.floor(
      null,
      [...Array(24)].map((_, i) => pol(1.0, (i / 24) * Math.PI * 2))
    ); // (the middle at the bottom is a basin of water: at the bottom too she goes round, never across under the open well, where the steps' inner edges are)
    S.floor(
      0,
      [...Array(40)].map((_, i) => pol(RL, (i / 40) * Math.PI * 2))
    );
    {
      // (a twelve-sided ring of card round the water)
      const gon = (r, n = 12) =>
        [...Array(n)].map((_, i) => [Math.cos((i / n) * Math.PI * 2) * r, Math.sin((i / n) * Math.PI * 2) * r]);
      const rim = slab(gon(0.78), 0.32, 0.32, P('#bdb6c9'), P('#aaa2b8'), [gon(0.62).reverse()]);
      root.add(rim);
      const water = new THREE.Mesh(new THREE.CircleGeometry(0.63, 12), P('#8fc3e0'));
      water.rotation.x = -Math.PI / 2;
      water.position.y = 0.3;
      root.add(water);
      for (let i = 0; i < 3; i++) {
        const l = new THREE.Mesh(new THREE.CircleGeometry(0.1, 10), P('#9ed9a0'));
        l.rotation.x = -Math.PI / 2;
        l.position.set(Math.cos(i * 2.1) * 0.32, 0.31, Math.sin(i * 2.1) * 0.32);
        root.add(l);
      }
    } // (a few lily pads on it)
    S.floor(0, [
      [-1.7, 2.2],
      [1.7, 2.2],
      [1.7, 3.75],
      [-1.7, 3.75]
    ]);
    /** a tap on a step or a landing: she goes there, or (when it is far up or down) as far as the stair goes towards it */
    /** a tap on a step or a landing: she goes there by the stair itself, step by step along their middles (and at the bottom
     *  round the floor to the first step), never by a short cut the finding of ways might take across the open well. Not past
     *  a gate that is down; and as far as the next landing up or down at a time */
    const byIdx = i => pieces.find(o => o.idx === i),
      GROUND_IN = A1 - 0.14;
    function walkTo(p, hit, then = null) {
      if (S.playing()) return;
      const cur = Math.round(girl.y / RISE),
        shut = gates.find(g => g.lift < 0.6 && g.k * 12 >= cur - 1),
        [lx, lz] = local();
      const want = Math.max(
        Math.floor((cur - 1) / 12) * 12,
        Math.min(Math.ceil((cur + 1) / 12) * 12, p.idx, shut ? shut.k * 12 : 99)
      );
      const way = [];
      if (cur === 0 && want > 0) {
        // at the bottom: round the floor (the way the low steps leave free) to the foot of the stair
        let a = Math.atan2(lz, lx);
        const to = GROUND_IN + Math.PI * 2 * Math.ceil((a - GROUND_IN) / (Math.PI * 2) + 0.001);
        for (a += 0.45; a < to; a += 0.45) way.push(pol(1.8, a));
        way.push(pol(1.8, GROUND_IN));
      }
      for (
        let i = cur + Math.sign(want - cur);
        want !== cur && i !== want + Math.sign(want - cur);
        i += Math.sign(want - cur)
      ) {
        const q = byIdx(i);
        if (q) way.push(q.landing ? pol(1.75, (q.a0 + q.a1) / 2) : q.c);
        else if (i === 0) way.push(pol(1.8, GROUND_IN));
      }
      if (want === p.idx && hit && hit.point && (p.idx > 0 || cur > 0)) {
        const [ox, oz] = S.at([0, 0]);
        let x = hit.point.x - ox,
          z = hit.point.z - oz; // (the last bit: where the finger was, but inside that step)
        const mid = (p.a0 + p.a1) / 2,
          half = (p.a1 - p.a0) / 2 - 0.04,
          d = Math.max(
            -half,
            Math.min(half, Math.atan2(Math.sin(Math.atan2(z, x) - mid), Math.cos(Math.atan2(z, x) - mid)))
          ),
          r = Math.max(1.2, Math.min(p.r1 - 0.25, Math.hypot(x, z)));
        if (way.length) way[way.length - 1] = pol(r, mid + d);
        else way.push(pol(r, mid + d));
      }
      if (!way.length) {
        if (then && want === p.idx) then();
        return;
      }
      const go = k => {
        if (k >= way.length) {
          if (then && want === p.idx) then();
          return;
        }
        S.walkThen(...S.at(way[k]), () => go(k + 1), 0.3);
      }; // (`then`: once she is there, if the stair let her get there)
      go(0);
    }
    // the windows: painted views that climb from the hills to the clouds to the evening
    const VIEWS = [
      ['#bfe3ea', '#9ed9a0'],
      ['#bfe3ea', '#fbf5ea'],
      ['#cbd3ef', '#fbf5ea'],
      ['#e8c6d8', '#f8dde4'],
      ['#8f8fc7', '#f6e7b8']
    ];
    for (let k = 0; k <= TURNS; k++)
      for (const a of [deg(-158), deg(-22)]) {
        if (k === TURNS && a < -1) continue;
        const y = k * TURN + 1.75,
          w = new THREE.Group();
        w.rotation.y = facing(a);
        put(w, ...[pol(RW - 0.03, a)].map(([x, z]) => [x, y, z])[0]);
        const arch = (r, h) => [
          [-r, -h],
          [r, -h],
          [r, h * 0.35],
          ...Array.from({ length: 9 }, (_, i) => {
            const t = (i / 8) * Math.PI;
            return [Math.cos(t) * r, h * 0.35 + Math.sin(t) * r];
          }),
          [-r, h * 0.35]
        ];
        w.add(card(arch(0.34, 0.45), 0.03, P(GOLD2)));
        const v = card(arch(0.27, 0.38), 0.02, P(VIEWS[k][0]));
        v.position.z = 0.02;
        w.add(v);
        const [sky, thing] = VIEWS[k]; // what shows through: a green hill down low, clouds higher up, the moon at the top
        if (k === 0) {
          const hill = card(
            [
              [-0.27, -0.38],
              [0.27, -0.38],
              [0.27, -0.18],
              [0.1, -0.08],
              [-0.12, -0.12],
              [-0.27, -0.2]
            ],
            0.01,
            P(thing)
          );
          hill.position.z = 0.035;
          w.add(hill);
        } else if (k < 4) {
          const cl = new THREE.Mesh(new THREE.CircleGeometry(0.11, 14), P(thing));
          cl.scale.x = 1.7;
          cl.position.set(k % 2 ? -0.06 : 0.07, 0.02, 0.035);
          w.add(cl);
        } else {
          const m = new THREE.Mesh(new THREE.CircleGeometry(0.1, 16), new THREE.MeshBasicMaterial({ color: thing }));
          m.position.set(0.05, 0.1, 0.035);
          w.add(m);
        }
      }
    // torches by each landing
    const flame = new THREE.MeshStandardMaterial({
        color: '#ffd98a',
        emissive: '#ffb84d',
        emissiveIntensity: 1.4,
        roughness: 0.8
      }),
      flames = [];
    for (let k = 0; k <= TURNS; k++) {
      const a = deg(-104),
        [x, z] = pol(RW - 0.1, a),
        y = k * TURN + 1.45;
      const st = box(0.06, 0.3, 0.06, '#7a5a3e');
      put(st, x, y, z);
      // (a flame cut from card that glows; it flickers by stretching)
      const f = card(
        [
          [0, 0.14],
          [0.045, 0.07],
          [0.06, 0.03],
          [0.035, 0],
          [-0.035, 0],
          [-0.06, 0.03],
          [-0.045, 0.07]
        ],
        0.012,
        flame
      );
      // (one draw: the flame's cut edge glows as its face does)
      f.geometry.clearGroups();
      f.material = flame;
      f.castShadow = false;
      f.scale.y = 1.6;
      f.rotation.y = facing(a);
      put(f, x, y + 0.14, z);
      f.userData.live = true;
      flames.push(f);
    }

    /* ---------------- the gate: a portcullis at the start of the last turn ---------------- */
    const gates = [3].map(k => {
      const g = new THREE.Group();
      g.userData.live = true;
      g.rotation.y = -A1;
      g.position.y = k * TURN;
      root.add(g);
      for (let x = RI + 0.12; x < RO; x += 0.21) {
        const b = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.35, 6), P('#5d5468'));
        b.position.set(x, 0.68, 0);
        b.castShadow = true;
        g.add(b);
        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.12, 6), P('#5d5468'));
        tip.rotation.x = Math.PI;
        tip.position.set(x, -0.02, 0);
        g.add(tip);
      } // (low bars: drawn up, the gate stays under the landing above)
      for (const y of [0.4, 0.95, 1.32]) {
        const b = box(RO - RI, 0.06, 0.06, '#5d5468');
        b.position.set((RI + RO) / 2, y, 0);
        g.add(b);
      }
      const mid = (RI + RO) / 2,
        plate = new THREE.Group();
      plate.position.set(mid, 0.95, 0);
      g.add(plate);
      plate.add(
        card(
          [
            [-0.24, -0.3],
            [0.24, -0.3],
            [0.24, 0.2],
            [0, 0.32],
            [-0.24, 0.2]
          ],
          0.07,
          P(GOLD),
          P(GOLD2)
        )
      );
      // (a dot in each key's colour: any of the three will do)
      for (const n of [1, 2, 3])
        plate.add(
          card(
            circlePts(0.035, 990 + n, 14).map(([x, y]) => [x + (n - 2) * 0.12, y - 0.24]),
            0.09,
            P(KEYCOL[n])
          )
        );
      const hole = card(
        [
          [-0.04, -0.18],
          [0.04, -0.18],
          [0.04, -0.02],
          [0.08, 0.04],
          [0.04, 0.1],
          [-0.04, 0.1],
          [-0.08, 0.04],
          [-0.04, -0.02]
        ],
        0.08,
        P('#3a2f3a')
      );
      plate.add(hole);
      const first = pieces.find(p => p.k === k && p.i === 1);
      first.f.off = true;
      return { k, g, plate, first, open: 0, lift: 0, keyIn: false };
    });
    const gateOpen = () => topOpen(S);
    const lockAt = gate => {
      const mid = (RI + RO) / 2,
        [x, z] = pol(mid, A1);
      return [x, gate.k * TURN + 0.95, z];
    };

    /* ---------------- a key: from where it is found, through the air into its gate's lock; it turns, the gate goes up ---------------- */
    const makeKey = n => {
      const g = keyCard(KEYCOL[n]);
      g.scale.setScalar(1.3);
      root.add(g);
      return g;
    };
    const keys = [];
    const sendKey = (gate, n, from) => {
      if (gate.keyIn || gateOpen(gate.k)) return;
      gate.keyIn = true;
      keys.push({ gate, g: makeKey(n), from, to: lockAt(gate), t: 0 });
      sfx.chime();
    };
    let lookingUp = null;
    const lookUp = gate => {
      // the gate is up: the camera looks up the turn it opens, then gives the picture back
      const t0 = { t: 0 },
        base = gate.k * TURN;
      const toy = {
        look: S.at([0, 0]),
        rate: 2.2,
        shot: {
          fy: 0,
          ly: base + 1.2,
          span: 9,
          tall: 9,
          rise: 0.12,
          riseTall: 0.2,
          fx: 0,
          fz: 0,
          lag: 1,
          dof: 0.15,
          range: 6
        },
        step(dt, inp) {
          t0.t += dt;
          toy.shot.ly = base + 1.2 + Math.min(1, t0.t / 1.4) * 2.4;
          if (t0.t > 2.6 || (t0.t > 0.6 && (inp.x || inp.y || inp.act))) {
            S.stopPlay();
            lookingUp = null;
          }
        }
      };
      if (!S.playing()) {
        S.play(toy);
        lookingUp = toy;
      }
    };

    /* ---------------- the doors to the puzzle rooms: one on each landing, in the back wall ---------------- */
    const arch = (r, h) => [
      [-r, 0],
      [r, 0],
      [r, h],
      ...Array.from({ length: 9 }, (_, i) => {
        const t = (i / 8) * Math.PI;
        return [Math.cos(t) * r, h + Math.sin(t) * r];
      }),
      [-r, h]
    ];
    const DOOR_A = deg(-100); // (a little left of the landing's middle: the gate stands at its right end)
    for (const k of [1, 2, 3]) {
      const [x, z] = pol(RW - 0.04, DOOR_A),
        d = new THREE.Group();
      d.rotation.y = facing(DOOR_A);
      put(d, x, k * TURN, z);
      d.add(card(arch(0.5, 1.05), 0.05, P(GOLD2)));
      const inside = card(arch(0.41, 1.0), 0.05, P(['#cfe0d2', '#f1dcc8', '#dcd3ee'][k - 1]));
      inside.position.z = 0.02;
      d.add(inside);
      const sign = card(SIGNS[k](0.13), 0.02, P(KEYCOL[k]));
      sign.position.set(0, 1.25, 0.06);
      d.add(sign); // (over the door: what is inside, in the key's colour)
      const [sx, sz] = pol(RW - 0.55, DOOR_A);
      S.door(
        'puzzel' + k,
        [sx - 0.45, sz - 0.5, sx + 0.45, sz + 0.12],
        pol(1.75, DOOR_A),
        [0, -1],
        false,
        () => {
          girl.y = k * TURN;
          girl.lift = 0;
          girl.poseName = null;
        },
        k * TURN
      );
      const goIn = () => S.walkThen(...S.at(pol(1.9, DOOR_A)), () => S.through('puzzel' + k), 0.35);
      S.tap(
        d,
        () => {
          if (S.playing()) return;
          if (Math.abs(girl.y - k * TURN) > 0.5)
            walkTo(
              pieces.find(p => p.idx === k * 12),
              null,
              goIn
            );
          else goIn();
        },
        'deur' + k
      );
    }

    /* ---------------- the key in her hands: dragged to its gate's lock with a finger, or a tap on the gate ---------------- */
    const held = { 1: makeKey(1), 2: makeKey(2), 3: makeKey(3) };
    for (const g of Object.values(held)) {
      g.visible = false;
      const grab = new THREE.Mesh(new THREE.CircleGeometry(0.42, 12), new THREE.MeshBasicMaterial({ visible: false }));
      grab.position.x = -0.05;
      g.add(grab);
    } // (a bigger, unseen place to take hold of it)
    const drag = { on: false, k: 0, at: null, back: 0 };
    const gateOf = () => gates[0];
    const keyNear = () => Math.abs(girl.y - gates[0].k * TURN) < 0.6; // (on the gate's landing)
    const putIn = k => {
      const gate = gateOf(k),
        g = held[k],
        [ox, oz] = S.at([0, 0]);
      sendKey(gate, k, [g.position.x, g.position.y, g.position.z]);
    };
    for (const k of [1, 2, 3])
      S.drag(held[k], {
        start(x, y) {
          if (keyHeld(S) !== k || gateOf(k).keyIn || S.playing()) return false;
          drag.on = true;
          drag.k = k;
          sfx.click();
        },
        move(x, y) {
          if (!drag.on) return;
          const [ox, oz] = S.at([0, 0]),
            g = held[k],
            p = S.fingerAt(x, y, new THREE.Vector3(g.position.x + ox, g.position.y, g.position.z + oz));
          if (p) drag.at = [p.x - ox, p.y, p.z - oz];
        },
        end(x, y) {
          if (!drag.on) return;
          drag.on = false;
          const [lx, ly, lz] = lockAt(gateOf(k)),
            [ox, oz] = S.at([0, 0]),
            [sx, sy] = S.onScreen(lx + ox, ly, lz + oz);
          if (Math.hypot(x - sx, y - sy) < 120 && keyNear(k)) putIn(k);
          else {
            drag.back = 1;
            sfx.peep();
          }
          drag.at = null;
        }
      });
    // a tap on a gate: with its key in her hands she goes to it and the key goes in; without, it rattles a little
    for (const gate of gates)
      S.tap(
        gate.g,
        () => {
          if (S.playing() || gate.keyIn || gateOpen(gate.k)) return;
          if (!keyHeld(S)) {
            gate.g.userData.wob = 1;
            sfx.peep();
            return;
          }
          const there = () =>
            S.walkThen(
              ...S.at(pol(1.75, A1 - 0.3)),
              () => {
                if (keyHeld(S) && !gate.keyIn) putIn(keyHeld(S));
              },
              0.5
            );
          if (!keyNear())
            walkTo(
              pieces.find(p => p.idx === gate.k * 12),
              null,
              there
            );
          else there();
        },
        'poort' + gate.k
      );

    /* ---------------- opening a gate ---------------- */
    const openGate = gate => {
      if (gateOpen(gate.k)) return;
      mark('poort-top');
      gate.open = 0.001;
      sfx.rattle();
    };

    /* ---------------- the top: a door out onto the tower's top ---------------- */
    {
      const a = deg(-90),
        [x, z] = pol(RW - 0.04, a),
        d = new THREE.Group();
      d.rotation.y = facing(a);
      put(d, x, TOP, z);
      const arch = (r, h) => [
        [-r, 0],
        [r, 0],
        [r, h],
        ...Array.from({ length: 9 }, (_, i) => {
          const t = (i / 8) * Math.PI;
          return [Math.cos(t) * r, h + Math.sin(t) * r];
        }),
        [-r, h]
      ];
      d.add(card(arch(0.62, 1.2), 0.05, P(GOLD2)));
      const leaf = card(arch(0.52, 1.15), 0.05, P('#3a2f3a'));
      leaf.position.z = 0.02;
      d.add(leaf);
      for (let i = 0; i < 6; i++) {
        const s = new THREE.Mesh(
          new THREE.CircleGeometry(0.025 + (i % 2) * 0.015, 6),
          new THREE.MeshBasicMaterial({ color: '#fbf5ea' })
        );
        s.position.set(-0.3 + ((i * 0.17) % 0.6), 0.5 + ((i * 0.37) % 1.1), 0.05);
        d.add(s);
      }
    } // (through the open door: the night, and stars)
    S.door(
      'toren',
      [-0.7, -RW - 0.2, 0.7, -RW + 0.52],
      [0, -1.6],
      [0, -1],
      false,
      () => {
        girl.y = TOP;
        girl.lift = 0;
        girl.poseName = null;
      },
      TOP
    );

    /* ---------------- in from the treasure room; her unicorn waits at the bottom ---------------- */
    const PARK = [-1.3, 3.2]; // (at the left of the doorstep: the stair starts at the right, and a tap on its first steps must not land on the unicorn)
    const intro = {
      t: 0,
      look: S.at([0, 0]),
      rate: 2.4,
      shot: {
        fy: 0,
        ly: 1,
        span: 9.5,
        tall: 10,
        rise: 0.06,
        riseTall: 0.12,
        fx: 0,
        fz: 0,
        lag: 1,
        dof: 0.12,
        range: 8
      },
      step(dt, inp) {
        const t = (intro.t += dt),
          e = x => x * x * (3 - 2 * x);
        if (t < 0.9) {
          intro.shot.ly = 1;
          intro.shot.rise = 0.06;
        } else if (t < 3.9) {
          const k = e((t - 0.9) / 3);
          intro.shot.ly = 1 + k * (TOP + 0.6);
          intro.shot.rise = 0.06 - k * 0.2;
        } else if (t < 5.0) {
          intro.shot.ly = TOP + 1.6;
        } else {
          const k = e(Math.min(1, (t - 5) / 2));
          intro.shot.ly = TOP + 1.6 - k * (TOP + 0.6);
          intro.shot.rise = -0.14 + k * 0.32;
          if (t > 7.1) S.stopPlay();
        }
        if (t > 1 && (inp.x || inp.y || inp.act)) S.stopPlay();
      }
    };
    S.door(
      'trap',
      [-1.0, 3.35, 1.0, 3.8],
      [0, 2.75],
      [0, 1],
      false,
      () => {
        girl.lift = 0;
        girl.poseName = null;
        girl.y = 0;
        [uni.x, uni.z] = S.at(PARK);
        intro.t = 0;
        if (!had('trap-gezien')) {
          mark('trap-gezien');
          S.play(intro);
        }
      },
      0
    );
    let footLift = false,
      parked = false,
      wasAway = false,
      onLand = false,
      keyWasHeld = false;
    const light = S.lamp(0, '#ffd7a0', 8, 1.3),
      light2 = S.lamp(1, '#c8d0ff', 7, 1.4);

    return {
      start: [0, 2.75],
      uni: PARK,
      shadow: { follow: 20 },
      step({ dt, time }) {
        const here = S.where() === 'kasteeltrap',
          [lx, lz] = local();
        // her feet on the stair: her card stands across the camera, so a step up beside her, or just in front of her, was drawn
        // over her feet (Oscar, twice: "we can get our feet partly in the stairs"). When a step under any part of her feet, or
        // just in front of them, is higher, she stands on it
        if (here && !S.playing() && girl.y > 0.05) {
          const [cx, cz] = S.camAt(),
            dx = cx - girl.x,
            dz = cz - girl.z,
            l = Math.hypot(dx, dz) || 1,
            [rx, rz] = [dz / l, -dx / l],
            [fx, fz] = [dx / l, dz / l],
            h0 = S.heightAt(girl.x, girl.z) ?? girl.y;
          let up = 0;
          for (const s of [-1, -0.6, -0.3, 0, 0.3, 0.6, 1])
            for (const d of [0, 0.1, 0.2]) {
              const h = S.heightAt(girl.x + rx * s * FOOT + fx * d, girl.z + rz * s * FOOT + fz * d);
              if (h !== null && h > h0 + 0.01) up = Math.max(up, Math.min(RISE, h - h0));
            }
          // (up at once, down softly)
          girl.lift = up > (girl.lift || 0) ? up : girl.lift + (up - girl.lift) * Math.min(1, dt * 14);
          footLift = true;
        } else if (footLift && !S.playing()) {
          footLift = false;
          girl.lift = 0;
        }
        // the unicorn waits at the bottom while she climbs (it would only be in the way on the stair, and it is too big for it)
        if (here && uni) {
          if (!parked) wasAway = !!uni.away;
          parked = true;
          uni.waits = true;
          uni.busy = true;
          [uni.x, uni.z] = S.at(PARK);
          uni.floatY = 0;
          uni.face = -1;
          uni.away = girl.y > 1.4;
        } else if (parked && uni) {
          parked = false;
          uni.waits = false;
          uni.busy = false;
          uni.floatY = undefined;
          uni.away = false;
        } // (at the castle she always has her unicorn: not what it was on arrival, which may be a puzzle room's hiding it)
        // the steps in front that stand higher than she is, between her and the camera, fold out of the way
        const wide = S.playing() === intro || (!!lookingUp && S.playing() === lookingUp); // (and those far above or below, out of the picture, are not drawn: unless the camera looks up the tower)
        const onLanding = (onLand = girl.y > 1 && Math.abs(girl.y - Math.round(girl.y / TURN) * TURN) < 0.3); // (on a landing, where the puzzles are: every higher step in front goes, so all of the landing shows; elsewhere only those right in front of her)
        for (const p of pieces) {
          const far = here && !wide && (p.h > girl.y + 6.2 || p.h < girl.y - 4.2);
          p.g.visible = !far;
        } // (no step folds away any more: the camera looks down from high enough that the steps in front pass under its line to her, and the next turn over it)
        light.position.set(lx, girl.y + 2.2, lz + 0.6);
        light.intensity += (1.7 - light.intensity) * Math.min(1, dt * 3);
        light2.position.set(0, TOP + 1, -1);
        light2.intensity = girl.y > TOP - 3 ? 1.2 : 0;
        for (const [i, f] of flames.entries()) f.scale.y = 1.6 + Math.sin(time * 9 + i) * 0.2;
        // a new beginning (after the flight home): the gates are down again and the puzzles undone
        for (const gate of gates)
          if (!gateOpen(gate.k) && (gate.lift > 0 || !gate.first.f.off)) {
            gate.lift = 0;
            gate.open = 0;
            gate.keyIn = false;
            gate.first.f.off = true;
            gate.g.position.y = gate.k * TURN;
          }
        // the gates: up when open (at once if they were opened before, in this save)
        for (const gate of gates) {
          if (gateOpen(gate.k) && !gate.open) {
            gate.open = 1;
            gate.lift = 1;
            gate.keyIn = true;
          }
          if (gate.open > 0 && gate.open < 1) {
            gate.open = Math.min(1, gate.open + dt / 1.6);
            gate.lift = gate.open * gate.open * (3 - 2 * gate.open);
            if (gate.open >= 1) lookUp(gate);
          }
          gate.g.position.y = gate.k * TURN + gate.lift * 1.45;
          gate.first.f.off = gate.lift < 0.6;
          gate.g.position.x = gate.open > 0 && gate.open < 1 ? Math.sin(time * 40) * 0.012 : 0;
          const w = gate.g.userData.wob || 0;
          if (w > 0) {
            gate.g.userData.wob = Math.max(0, w - dt * 2);
            gate.g.position.x += Math.sin(w * 30) * w * 0.03;
          }
        }
        // keys on their way
        for (let i = keys.length - 1; i >= 0; i--) {
          const q = keys[i];
          q.t += dt;
          const k = Math.min(1, q.t / 1.5),
            e = k * k * (3 - 2 * k);
          if (k < 1) {
            q.g.position.set(
              q.from[0] + (q.to[0] - q.from[0]) * e,
              q.from[1] + (q.to[1] - q.from[1]) * e + Math.sin(k * Math.PI) * 0.9,
              q.from[2] + (q.to[2] - q.from[2]) * e
            );
            q.g.rotation.set(0, -A1 + Math.PI / 2, k * 6.283);
          } else {
            q.g.position.set(...q.to);
            q.g.rotation.set((Math.min(1, (q.t - 1.5) / 0.5) * Math.PI) / 2, -A1 + Math.PI / 2, 0);
            if (q.t > 1.5 && q.t - dt <= 1.5) sfx.click();
            if (q.t > 2.1) {
              root.remove(q.g);
              keys.splice(i, 1);
              openGate(q.gate);
            }
          }
        }
        // the key she carries: at her hands, or under her finger while dragged, or gliding back to her hands after a miss
        {
          const k = here ? keyHeld(S) : 0;
          for (const n of [1, 2, 3]) held[n].visible = n === k && !gateOf(n).keyIn;
          if (k && !gateOf(k).keyIn) {
            const g = held[k],
              h = S.hand(),
              [ox, oz] = S.at([0, 0]),
              hp = [h.x - ox + girl.face * 0.12, h.y - 0.05, h.z - oz + 0.08];
            if (drag.on && drag.at) {
              g.position.set(...drag.at);
              g.rotation.set(0, -A1 + Math.PI / 2, Math.sin(time * 8) * 0.15);
            } else {
              drag.back = Math.max(0, drag.back - dt * 3);
              const e = 1 - drag.back;
              if (drag.back > 0) g.position.lerp(new THREE.Vector3(...hp), e);
              else g.position.set(...hp);
              g.rotation.set(0, 0, girl.face > 0 ? 0.3 : Math.PI - 0.3);
            }
            if (!S.playing()) girl.poseName = 'hold';
            keyWasHeld = true;
          } else if (keyWasHeld) {
            keyWasHeld = false;
            if (girl.poseName === 'hold') girl.poseName = null;
          }
        }
        // a step of the turn above that hangs right over her goes see-through (the camera looks down past it at her)
        {
          const ga = Math.atan2(lz, lx),
            under = Math.hypot(lx, lz) < RO + 0.05;
          for (const p of pieces) {
            const pa = Math.atan2(p.c[1], p.c[0]),
              da = Math.abs(Math.atan2(Math.sin(pa - ga), Math.cos(pa - ga))),
              over = here && under && da < 0.6 && p.h - girl.y > 1.3 && p.h - girl.y < 4.6;
            const want = over ? 0.25 : 1;
            if (Math.abs(p.op - want) > 0.005) {
              p.op += (want - p.op) * Math.min(1, dt * 6);
              for (const m of p.mats) {
                m.transparent = p.op < 0.99;
                m.opacity = p.op;
                m.depthWrite = p.op > 0.99;
              }
            }
          }
        }
      },
      toys: {
        trap: {
          solve: k => {
            for (const g of gates) if (!k || g.k === k) openGate(g);
          },
          state: () => ({
            y: +girl.y.toFixed(2),
            onLand,
            hidden: pieces.filter(p => !p.g.visible).map(p => p.idx),
            step: Math.round(girl.y / RISE),
            gates: gates.map(g => gateOpen(g.k)),
            lifted: gates.map(g => +g.lift.toFixed(2)),
            held: keyHeld(S),
            dragging: drag.on,
            keyScreen: (() => {
              const k = keyHeld(S);
              if (!k) return null;
              const g = held[k],
                [ox, oz] = S.at([0, 0]);
              return S.onScreen(g.position.x + ox, g.position.y, g.position.z + oz);
            })(),
            lockScreen: [1, 2, 3].map(k => {
              const [x, y, z] = lockAt(gates[0]),
                [ox, oz] = S.at([0, 0]);
              return S.onScreen(x + ox, y, z + oz);
            }),
            faded: pieces.filter(p => p.op < 0.9).map(p => p.idx),
            keys: keys.length,
            uniWaits: !!uni.waits
          })
        }
      },
      shots: [
        {
          name: 'trap',
          ax: 0,
          az: 0,
          fx: 0.2,
          fy: 1,
          fz: 0.2,
          lag: 1,
          span: 9.2,
          tall: 9,
          rise: 0.62,
          riseTall: 0.75,
          ly: -0.15,
          dof: 0.2,
          range: 5
        }
      ],
      spots: Object.fromEntries([1, 2, 3].map(k => ['lock' + k, lockAt(gates[0])])),
      places: {
        start: [0, 2.75],
        landing1: pol(1.7, deg(-90)),
        landing2: pol(1.7, deg(-90)),
        landing3: pol(1.7, deg(-90)),
        top: [0, -1.6]
      }
    };
  }
};
