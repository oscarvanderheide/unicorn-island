// The party train (docs/islands/regenboog-party-plan.md, step 4): the way down from the cake after the surprise. A streamer
// shoots out from the cake's top and turns into a rail, three macaron carriages pop open on it, the three of them hop in, her baby in the last,
// and down it goes: once round the cake, behind the chocolate fall, low through the west wood, past the houses, through the wrapping
// machine and along the front of the square. A finger on the picture and up go their arms.
// Later, as often as they like, a tap on the tall cake: the train starts on the square, climbs the cake first, and does it all
// again, the baby in the last carriage.
// The rail, its poles, the fall and the machine are there only while it rides, so nothing about where she can walk changes.
// The fall and the machine stand in for the sweet works' and the paper works' own (step 5): the way is one list, PATH.
import { THREE, paper, makePaper, card, circlePts, whiteEdge } from './kit.js';
import { E, U, P, S as SM, piece, ink } from './cut.js';
import { standCard } from './cardfield.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  mix = (a, b, k) => a + (b - a) * k,
  ease = k => ((k = clamp(k, 0, 1)), k * k * (3 - 2 * k));
// the way, in steps from the cake's middle: [x, height, z]
const PATH = [
    // (the climb, only when they ride again later: from the front of the square twice round, close to the cake)
    [2.4, 0.5, 3.5],
    [0, 0.5, 3.5],
    [-2.3, 0.6, 2.6],
    [-3.15, 0.9, 0],
    [-2.2, 1.25, -2.25],
    [0.1, 1.6, -3.1],
    [2.25, 1.9, -2.2],
    [3.1, 2.15, 0],
    [2.0, 2.45, 2.15],
    [-0.1, 2.75, 2.85],
    [-2.1, 3.05, 1.95],
    [-2.8, 3.4, -0.1],
    [-1.9, 3.75, -1.95],
    [0.1, 4.1, -2.6],
    [1.95, 4.45, -1.7],
    [2.7, 4.8, 0.3],
    // (the top)
    [1.95, 5.02, 1.82],
    [0, 5.02, 1.85],
    [-1.95, 4.98, 1.67],
    [-3.15, 4.8, -0.13],
    [-2.15, 4.55, -2.23],
    [0.05, 4.35, -2.93],
    [2.15, 4.15, -2.13],
    [2.65, 3.7, -0.13],
    [2.6, 3.0, 2.9],
    [-0.15, 2.4, 4.0],
    [-3.55, 2.15, 4.1],
    // (behind the chocolate fall, and into the west wood)
    [-8.05, 2.1, 3.87],
    [-11.6, 1.3, 3.2],
    [-12.75, 0.9, 1.07],
    [-12.5, 1.3, -1.53],
    [-10.6, 2.3, -3.1],
    [-8.0, 3.3, -3.1],
    [-4.45, 3.4, -4.33],
    // (behind the cake, before the houses, and high past the tree in front of it: she stays in the picture)
    [0.15, 3.35, -4.73],
    [4.55, 3.5, -4.5],
    [8.15, 3.6, -2.8],
    [11.7, 3.0, -2.1],
    // (down into the wrapping machine)
    [14.45, 1.15, 0.3],
    [14.85, 0.9, 3.67],
    // (and the front of the square)
    [11.55, 0.85, 5.47],
    [7.35, 0.7, 5.47],
    [3.35, 0.55, 5.37],
    [0.15, 0.5, 5.07],
    [-1.65, 0.5, 4.77]
  ],
  TOP = 16, // the point of the way at the cake's top, where the first ride begins
  FALL = 26.75, // which points of the way the fall and the machine stand at
  WRAP = 38.45,
  GAP = 1.2, // from one carriage to the next
  RIDE = 28, // from the top down, in seconds
  CLIMB = 17,
  LINE = ['#fff3ee', '#e0457b'],
  CARS = [
    ['#f08fb4', '#fbe3ec'],
    ['#b799e0', '#fff4d8'],
    ['#7fd3bd', '#fff4d8']
  ];

/** cake: foldcake.js, party: party.js */
/** a bow in one drawing, its knot at (x, y): two loops, two tails, the knot; about 150 wide */
const drawBow = (d, x, y, c) => {
  const at = pts => pts.map(([a, b]) => [x + a, y + b]),
    flip = pts => pts.map(([a, b]) => [-a, b]),
    tail = [
      [-4, 0],
      [-34, 56],
      [-20, 54],
      [-10, 66],
      [10, 4]
    ],
    loop = [
      [0, 4],
      [-26, -34],
      [-58, -42],
      [-72, -12],
      [-58, 20],
      [-26, 18]
    ],
    fold = [
      [-14, 0],
      [-34, -16],
      [-52, -14],
      [-50, 4],
      [-32, 8]
    ];
  piece(d, c, U(P(at(tail)), P(at(flip(tail)))), 0.4);
  piece(d, c, U(SM(at(loop)), SM(at(flip(loop)))), 0.7);
  ink(d, 'rgba(40,60,70,.22)', U(SM(at(fold)), SM(at(flip(fold)))));
  piece(d, c, E(x, y, 15, 17), 0.6);
};

export function partyTrain(S, cake, party) {
  const { girl, sfx } = S,
    [cx, , cz] = cake.top,
    curve = new THREE.CatmullRomCurve3(
      PATH.map(p => new THREE.Vector3(cx + p[0], p[1], cz + p[2])),
      false,
      'centripetal'
    );
  curve.arcLengthDivisions = 600;
  const LEN = curve.getLength(),
    N = 380,
    pts = curve.getSpacedPoints(N),
    // how far along point i of the list lies
    along = i => {
      const p = curve.getPoint(i / (PATH.length - 1));
      let best = 0,
        d = 1e9;
      pts.forEach((q, k) => {
        const e = q.distanceToSquared(p);
        if (e < d) ((d = e), (best = k));
      });
      return (best / N) * LEN;
    };
  const all = new THREE.Group();
  all.userData.live = all.userData.walkIn = true;
  all.visible = false;
  S.world(all);
  const add = (o, x = 0, y = 0, z = 0, to = all) => {
    o.position.set(x, y, z);
    to.add(o);
    return o;
  };

  /* ---- the rail: a broad streamer, two colours by turns, with a folded rim on each side ---- */
  const across = i => {
      const a = pts[Math.max(0, i - 1)],
        b = pts[Math.min(N, i + 1)],
        l = Math.hypot(b.x - a.x, b.z - a.z) || 1;
      return [-(b.z - a.z) / l, (b.x - a.x) / l];
    },
    v = [],
    col = [],
    uv = [],
    CUT = [
      [-0.3, -0.1],
      [-0.3, 0],
      [0.3, 0],
      [0.3, -0.1]
    ],
    tint = new THREE.Color();
  for (let i = 0; i < N; i++) {
    tint.set(LINE[Math.floor(i / 2) % 2]);
    const c = (k, e) => {
      const [nx, nz] = across(k);
      return [pts[k].x + nx * e[0], pts[k].y + e[1], pts[k].z + nz * e[0]];
    };
    for (let s = 0; s < 3; s++) {
      const A = c(i, CUT[s]),
        B = c(i, CUT[s + 1]),
        C = c(i + 1, CUT[s + 1]),
        D = c(i + 1, CUT[s]);
      v.push(...A, ...B, ...C, ...A, ...C, ...D);
      const w = i * 0.1;
      uv.push(0, w, 0.2, w, 0.2, w + 0.1, 0, w, 0.2, w + 0.1, 0, w + 0.1);
      for (let q = 0; q < 6; q++) col.push(tint.r, tint.g, tint.b);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.computeVertexNormals();
  const striped = makePaper('#ffffff', { side: THREE.DoubleSide, extra: { vertexColors: true } }),
    rail = new THREE.Mesh(geo, striped);
  rail.castShadow = rail.receiveShadow = true;
  rail.frustumCulled = false;
  all.add(rail);

  /* ---- what it stands on: candy canes, where there is ground under it and nothing in the way ---- */
  const cane = (h, r = 0.075) => {
    const n = Math.max(2, Math.round(h / 0.22)),
      g = new THREE.CylinderGeometry(r, r, h, 7, n).toNonIndexed(),
      p = g.attributes.position,
      c = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i += 3) {
      const y = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3;
      tint.set(LINE[Math.floor(((y + h / 2) / h) * n) % 2]);
      for (let q = 0; q < 3; q++) tint.toArray(c, (i + q) * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, striped);
    m.castShadow = true;
    return m;
  };
  const poles = [];
  for (let i = 8; i < N - 4; i += 13) {
    const p = pts[i],
      near = Math.hypot(p.x - cx, p.z - cz),
      y0 = S.heightAt(p.x, p.z) ?? 0;
    // (round the cake it hangs from the layers' rims by itself: poles would stand before the little doors)
    if (near < 4.6 || p.y - y0 < 0.75) continue;
    const m = add(cane(p.y - y0 - 0.08), p.x, y0 + (p.y - y0 - 0.08) / 2, p.z);
    poles.push({ m, s: (i / N) * LEN, y: y0, h: p.y - y0 - 0.08 });
  }

  /* ---- the chocolate fall: a curtain of brown strips between two canes, the train goes by behind it ---- */
  const sFall = along(FALL),
    sWrap = along(WRAP),
    pf = curve.getPointAt(sFall / LEN),
    fall = new THREE.Group(),
    drips = [];
  add(fall, pf.x, 0, pf.z + 0.75);
  for (const s of [-1, 1]) add(cane(5.3, 0.12), s * 1.45, 2.65, 0, fall);
  add(new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.34, 0.4), paper('#fff3ee')), 0, 5.3, 0, fall);
  // (sheets of milk chocolate with fat round drips at their foot, as icing has: each pours down in front of the one before)
  const MILK = ['#9c6a50', '#ae7d63', '#8a5a42', '#a47157'],
    LOBES = [0.34, 0.1, 0.52, 0.22, 0.44, 0.06],
    sheet = (c, turn) => {
      const n = LOBES.length,
        w = 2.72 / n,
        pts = [];
      for (let i = 0; i < n; i++) {
        const x = -1.36 + i * w,
          y = -4.5 - LOBES[(i + turn) % n];
        // (a drip, and the round bay up to the next one)
        for (let k = 0; k <= 8; k++) {
          const a = Math.PI + (k / 8) * Math.PI;
          pts.push([x + w * 0.4 + Math.cos(a) * w * 0.4, y + Math.sin(a) * w * 0.4]);
        }
        if (i < n - 1)
          for (let k = 1; k < 5; k++) {
            const a = Math.PI - (k / 5) * Math.PI;
            pts.push([x + w * 0.9 + Math.cos(a) * w * 0.1, -4.1 + Math.sin(a) * w * 0.1]);
          }
      }
      const right = pts[pts.length - 1][0];
      // (no white edge: all of it is one stream of chocolate)
      return card([...pts, [right, 0], [-1.36, 0]], 0.05, paper(c), paper(c));
    };
  add(sheet(MILK[2], 3), 0.05, 5.2, -0.05, fall);
  for (let i = 0; i < 4; i++) {
    const m = add(sheet(MILK[i], i), 0.05, 5.2, 0, fall);
    m.castShadow = true;
    drips.push(m);
  }
  // the puddle it falls in
  for (const [r, y, c] of [
    [1.75, 0.02, MILK[0]],
    [1.35, 0.05, MILK[1]]
  ]) {
    const m = card(
      Array.from({ length: 48 }, (_, k) => {
        const a = (k / 48) * Math.PI * 2,
          q = r * (1 + 0.06 * Math.sin(a * 5) + 0.04 * Math.sin(a * 3 + 1));
        return [Math.cos(a) * q, Math.sin(a) * q * 0.5];
      }),
      0.03,
      paper(c),
      paper('#ecd3c8')
    );
    m.rotation.x = -Math.PI / 2;
    add(m, 0, y, 0.25, fall);
  }

  /* ---- the wrapping machine: a gift box with a doorway, a big bow on its lid. It comes out towards us ---- */
  // (one drawing, loops, tails and knot together; its middle is where it is put)
  const bow = (s, c) => {
    const g = new THREE.Group(),
      m = standCard({ w: 160, h: 130, draw: d => drawBow(d, 80, 50, c) }, 1.05 * s, 2);
    m.position.y = -0.6 * s;
    g.add(m);
    return g;
  };
  const pw = curve.getPointAt(sWrap / LEN),
    box = new THREE.Group();
  add(box, pw.x, 0, pw.z);
  {
    const W = 1.15,
      H = 2.75,
      door = [
        [-0.72, 0],
        [-0.72, 1.95],
        [-0.45, 2.3],
        [0.45, 2.3],
        [0.72, 1.95],
        [0.72, 0]
      ],
      wall = [
        [-W, 0],
        [W, 0],
        [W, H],
        [-W, H]
      ];
    add(card(wall, 0.06, paper('#f2a65a'), whiteEdge, [door]), 0, 0, -0.78, box);
    for (const x of [-W + 0.04, W - 0.04])
      add(new THREE.Mesh(new THREE.BoxGeometry(0.06, H, 1.56), paper('#d98a45')), x, H / 2, 0, box);
    add(new THREE.Mesh(new THREE.BoxGeometry(2 * W + 0.24, 0.32, 1.58), paper('#c93a6a')), 0, H + 0.1, 0, box);
    // (its face is one drawing: the box, the ribbon round it, the lid and the bow tied on top hang together)
    const face = standCard(
      {
        w: 280,
        h: 400,
        draw(d) {
          const strip = (a, b, y0, y1) =>
            P([
              [a, y0],
              [b, y0],
              [b, y1],
              [a, y1]
            ]);
          piece(
            d,
            '#f2a65a',
            P([
              [25, 396],
              [25, 110],
              [255, 110],
              [255, 396],
              [212, 396],
              [212, 201],
              [185, 170],
              [95, 170],
              [68, 201],
              [68, 396]
            ]),
            0.4
          );
          ink(d, '#e0457b', U(strip(38, 55, 110, 393), strip(225, 242, 110, 393), strip(130, 150, 110, 167)));
          piece(d, '#e0457b', strip(12, 268, 98, 132), 0.8);
          drawBow(d, 140, 76, '#7fd3bd');
        }
      },
      4,
      1.6
    );
    add(face, 0, -0.03, 0.81, box);
  }

  /* ---- the carriages: a macaron each, hollow, on biscuit wheels ---- */
  const cars = CARS.map(([shell, cream]) => {
    const g = new THREE.Group(),
      under = '#' + new THREE.Color(shell).multiplyScalar(0.82).getHexString(),
      // (flat rounds of paper, one on the other: the shell, the cream with its wavy edge, the shell; hollow where she stands)
      round = (r, y, h, c, side, { wave = 0, hole = 0 } = {}) => {
        const pts = Array.from({ length: 72 }, (_, k) => {
          const a = (k / 72) * Math.PI * 2,
            q = r + wave * Math.sin(a * 14);
          return [Math.cos(a) * q, Math.sin(a) * q];
        });
        const m = card(pts, h, paper(c), paper(side), hole ? [circlePts(hole, 28)] : []);
        m.rotation.x = -Math.PI / 2;
        m.castShadow = true;
        return add(m, 0, y, 0, g);
      };
    round(0.46, 0.12, 0.07, shell, under);
    round(0.54, 0.19, 0.12, shell, shell);
    round(0.56, 0.31, 0.03, shell, under);
    round(0.54, 0.34, 0.1, cream, '#fffaf0', { wave: 0.035, hole: 0.34 });
    round(0.56, 0.44, 0.03, shell, under, { hole: 0.34 });
    round(0.54, 0.47, 0.1, shell, shell, { hole: 0.34 });
    round(0.47, 0.57, 0.06, shell, under, { hole: 0.34 });
    // (one biscuit board under it carries the shell and the four wheels, and reaches back to the next carriage)
    const board = card(
      [
        [-0.74, -0.09],
        [-0.46, -0.09],
        [-0.46, -0.44],
        [0.46, -0.44],
        [0.46, 0.44],
        [-0.46, 0.44],
        [-0.46, 0.09],
        [-0.74, 0.09]
      ],
      0.07,
      paper('#c98d4b'),
      paper('#b67c3d')
    );
    board.rotation.x = -Math.PI / 2;
    add(board, 0, 0.1, 0, g);
    for (const x of [-0.27, 0.27])
      for (const z of [-0.47, 0.44]) add(card(circlePts(0.13, 12), 0.04, paper('#e0ab66'), whiteEdge), x, 0.12, z, g);
    // (a bow on each side: which one we see hangs on the way it goes)
    const ribbon = add(new THREE.Group(), 0, 0.42, 0, g);
    for (const s of [0, Math.PI]) {
      const b = bow(0.42, '#ffd45e');
      b.rotation.y = s;
      add(b, 0, 0, s ? -0.55 : 0.55, ribbon);
    }
    ribbon.visible = false;
    g.rotation.order = 'YZX';
    g.scale.set(1.08, 1, 0.86);
    all.add(g);
    return { g, ribbon };
  });
  /* ---- the ride ---- */
  const p = new THREE.Vector3(),
    d = new THREE.Vector3(),
    S0 = along(TOP) - 0.35, // where the first ride's rail begins
    START = S0 + 0.35 + GAP * 2,
    LOW = 0.35 + GAP * 2,
    END = LEN - 0.3,
    // how fast: slow off the top, faster the lower it is
    speeds = (() => {
      const out = [0],
        n = 400;
      for (let i = 1; i <= n; i++) {
        const s = mix(START, END, (i - 0.5) / n),
          y = curve.getPointAt(s / LEN).y,
          v = (1.5 + 2.6 * ease((s - START) / 14) + 0.45 * (4.4 - y)) * mix(0.3, 1, ease((END - s) / 5));
        out.push(out[i - 1] + (END - START) / n / v);
      }
      return out.map(q => q / out[n]);
    })(),
    // the head's place on the rail, k 0 .. 1 of the ride's time
    far = k => {
      if (k >= 1) return END;
      let i = 1;
      while (speeds[i] < k) i++;
      return mix(START, END, (i - 1 + (k - speeds[i - 1]) / (speeds[i] - speeds[i - 1])) / (speeds.length - 1));
    };
  let t = -1,
    again = false, // from the square, the climb first
    ph = null,
    head = START,
    hands = false,
    riders = [],
    waved = 0,
    over = null,
    baby = null,
    wrapped = false,
    shown = 0,
    from = 0;
  const show = (a, b) => {
      // the rail from a to b (in steps along it), and whatever stands along that piece
      from = a;
      shown = b;
      const i = Math.floor((clamp(a, 0, LEN) / LEN) * N),
        j = Math.floor((clamp(b, 0, LEN) / LEN) * N);
      geo.setDrawRange(i * 18, Math.max(0, j - i) * 18);
      const there = s => s >= a && s <= b;
      // (each comes up out of the ground as the rail gets there, and goes down again behind the train)
      const grown = s => ease(clamp((b - s) / 1.4, 0, 1)) * ease(clamp((s - a) / 1.4, 0, 1));
      for (const q of poles) {
        const e = grown(q.s);
        q.m.visible = there(q.s) && e > 0.01;
        q.m.scale.y = Math.max(0.01, e);
        q.m.position.y = q.y + (q.h / 2) * e;
      }
      for (const [g, s] of [
        [fall, sFall],
        [box, sWrap]
      ]) {
        const e = grown(s);
        g.visible = e > 0.01;
        g.scale.setScalar(Math.max(0.01, e));
      }
    },
    seat = (i, s = head) => {
      curve.getPointAt(clamp((s - i * GAP) / LEN, 0, 1), p);
      curve.getTangentAt(clamp((s - i * GAP) / LEN, 0, 1), d);
      return p;
    },
    place = () => {
      cars.forEach((q, i) => {
        seat(i);
        q.g.position.copy(p);
        q.g.rotation.set(0, Math.atan2(-d.z, d.x), Math.atan2(d.y, Math.hypot(d.x, d.z)));
        const s = head - i * GAP;
        if (ph === 'go' && !q.ribbon.visible && s > sWrap) {
          q.ribbon.visible = true;
          sfx.pop?.();
          S.confetti(p.x, p.y + 1.2, p.z + 0.9, ['#ffd45e', '#7fd3bd', '#e0457b'], 12, undefined, 2);
          if (i === 2) wrapped = true;
        }
      });
    },
    sit = q => {
      seat(q.seat);
      const f = q.f;
      f.x = p.x;
      f.z = p.z;
      f.floatY = f.y = p.y + 0.15;
      if (Math.abs(d.x) > 0.2) f.face = Math.sign(d.x);
      f.view = hands && q.who !== 'uni' ? 'front' : 'side';
      if (q.who !== 'uni') f.poseName = hands ? 'up' : null;
      f.lean = 0;
    },
    hop = (q, k, x, y, z) => {
      const e = ease(k);
      q.f.x = mix(q.at[0], x, e);
      q.f.z = mix(q.at[2], z, e);
      q.f.floatY = q.f.y = mix(q.at[1], y, k) + Math.sin(k * Math.PI) * 0.8;
    },
    next = name => {
      ph = name;
      t = 0;
      for (const q of riders) {
        q.at = [q.f.x, q.f.y || 0, q.f.z];
        q.gone = false;
      }
    };
  const OFF = { girl: [cx - 1.0, cz + 3.6], zus: [cx - 2.2, cz + 3.4], uni: [cx + 0.6, cz + 3.9] },
    LAY = 3.0,
    // only the piece of rail near the train lies there: it rolls out before them and rolls up behind them, so that there is one
    // rail to look at and not five loops of it
    AHEAD = 6,
    BEHIND = GAP * 2 + 2.6;
  const toy = {
    cinema: true,
    rate: 1.2,
    look: [cx, cz],
    shot: {
      span: 15,
      tall: 12,
      rise: 0.12,
      riseTall: 0.18,
      ly: 0,
      fy: 0,
      fx: 1,
      fz: 1,
      lag: 1,
      min: 3,
      yaw: 0,
      dof: 0.15,
      range: 9
    },
    /** a finger on the picture: up go their arms, as long as it stays */
    touch() {
      if (ph !== 'go') return null;
      hands = true;
      sfx.cheer();
      const off = () => {
        hands = false;
      };
      return { move() {}, end: off, cancel: off };
    },
    step(dt, inp) {
      t += dt;
      if (baby) baby.busy = true;
      if (ph === 'lay') {
        // the streamer shoots out, and lies there as a rail; the carriages open on it one by one
        show(again ? 0 : S0, mix(again ? 0 : S0, head + AHEAD, ease(t / LAY)));
        cars.forEach((q, i) => {
          const k = clamp((t - 1.5 - i * 0.35) / 0.35, 0, 1),
            s = k * (1 + 0.35 * Math.sin(k * Math.PI));
          if (k > 0 && !q.g.visible) sfx.fwoop(1.1 + i * 0.12);
          q.g.visible = k > 0;
          q.g.scale.set(1.08 * s + 0.001, s + 0.001, 0.86 * s + 0.001);
        });
        place();
        for (const q of riders) if (q.who !== 'uni') q.f.view = 'front';
        if (t > LAY) next('in');
        return;
      }
      if (ph === 'in') {
        let last = true;
        riders.forEach((q, i) => {
          const k = clamp((t - 0.15 - i * 0.45) / 0.8, 0, 1);
          if (k < 1) last = false;
          if (k > 0 && !q.gone) sfx.hop();
          q.gone = k > 0;
          seat(q.seat);
          if (k > 0) hop(q, k, p.x, p.y + 0.15, p.z);
        });
        place();
        if (last && t > 2) {
          next('go');
          sfx.cheer();
        }
        return;
      }
      if (ph === 'go') {
        const was = head;
        const up = again ? CLIMB : 0,
          k = clamp(t / up, 0, 1);
        // (up slowly, evenly, and over the top into the ride down)
        head = t < up ? mix(LOW, START, k * (1 + 0.25 * k * (k - 1))) : far((t - up) / RIDE);
        // (a key held does what a finger does)
        if (inp?.act) hands = true;
        else if (toy.key) hands = false;
        toy.key = !!inp?.act;
        show(Math.max(again ? 0 : S0, head - BEHIND), Math.min(LEN, head + AHEAD));
        place();
        riders.forEach(q => sit(q));
        seat(0.5, head);
        toy.look = [p.x + clamp(d.x, -1, 1) * 1.0, p.z];
        const down = again && t < up ? 0.4 : ease((head - START) / 9);
        Object.assign(toy.shot, {
          span: mix(11.5, 10.5, down),
          ly: p.y - 0.25 + Math.min(0, d.y) * 1.8,
          rise: mix(0.26, 0.4, down),
          riseTall: 0.42
        });
        // the curtain swings as they go by, and a few drops fall off them
        const near = Math.exp(-(((head - GAP - sFall) / 1.6) ** 2));
        drips.forEach((m, i) => {
          const q = (t * 0.42 + i / 3) % (4 / 3);
          m.scale.y = 0.03 + 0.97 * Math.min(1, q);
          m.position.z = 0.06 + (4 / 3 - q) * 0.22;
          m.rotation.x = -near * 0.1 * Math.abs(Math.sin(t * 5 + i));
        });
        if (was < sFall + 1 && head >= sFall + 1) {
          sfx.swish(1);
          S.confetti(p.x, p.y + 1.2, p.z + 0.4, MILK, 16, undefined, 2);
        }
        if (Math.floor(head / 1.1) !== Math.floor(was / 1.1)) sfx.tick?.();
        // everybody waves as it goes round the square
        if (t > waved) {
          waved = t + 7;
          party.wave();
          sfx.tune('C5:.5 E5:.5 G5:1 E5:.5 G5:.5 A5:1 G5:.5 E5:.5 C5:1 D5:.5 E5:.5 D5:1 C5:2', undefined, 0.28, 0.8);
        }
        if (t >= up + RIDE) {
          hands = false;
          riders.forEach(q => sit(q));
          next('out');
        }
        return;
      }
      // out: they hop off, and the streamer rolls up behind them
      let last = true;
      riders.forEach((q, i) => {
        const k = clamp((t - 0.4 - i * 0.4) / 0.85, 0, 1),
          [x, z] = OFF[q.who];
        if (k < 1) last = false;
        if (k > 0 && !q.gone) sfx.hop();
        q.gone = k > 0;
        if (q.who !== 'uni') {
          q.f.view = 'front';
          q.f.poseName = null;
        }
        if (k > 0) hop(q, k, x, S.heightAt(x, z) ?? 0, z);
      });
      toy.look = [cx - 1.6, cz + 1.4];
      Object.assign(toy.shot, { span: 14, ly: 0.9, rise: 0.18, riseTall: 0.24 });
      if (t > 1.8) {
        const k = (t - 1.8) / 1.7;
        show(mix(END - BEHIND, LEN, ease(k)), LEN);
        cars.forEach((q, i) => {
          // (whole till the last: then it bursts into confetti)
          const s = t < 2.2 + i * 0.3 ? 1 : 0;
          if (s <= 0 && q.g.visible) {
            q.g.visible = false;
            S.confetti(q.g.position.x, 0.8, q.g.position.z, CARS[i], 14, undefined, 2.4);
          }
          q.g.scale.set(1.08 * s + 0.001, s + 0.001, 0.86 * s + 0.001);
        });
        if (k < 1) last = false;
      }
      if (!last) return;
      all.visible = false;
      for (const q of riders) {
        q.f.floatY = undefined;
        q.f.walking = false;
        q.f.finger = q.was;
      }
      if (baby) baby.busy = false;
      baby = null;
      ph = null;
      t = -1;
      S.stopPlay();
      const f = over;
      over = null;
      f?.();
    }
  };
  show(0, 0);
  return {
    /** down from the top; `then` once they stand on the square */
    ride(then, low = false) {
      over = then;
      again = low;
      // (first of all: off her unicorn, if she rides it)
      S.play(toy);
      const z = S.zus();
      riders = [{ who: 'girl', f: girl, seat: 0 }];
      if (z && z.out && z.owner && !z.leave) riders.push({ who: 'zus', f: z, seat: 1 });
      // (her baby in the last carriage, when it is with her: then no balloons, and no present)
      const u = S.uni;
      baby = u && !u.away ? u : null;
      if (baby) riders.push({ who: 'uni', f: baby, seat: 2 });
      for (const q of riders) {
        // (carried, so faster than she walks: watch.js)
        q.was = q.f.finger;
        q.f.finger = true;
        q.f.walking = false;
        q.f.poseName = null;
        q.f.floatY = q.f.y;
      }
      head = again ? LOW : START;
      wrapped = hands = false;
      waved = 0;
      all.visible = true;
      for (const q of cars) q.g.visible = q.ribbon.visible = false;
      toy.look = [cx, cz];
      Object.assign(toy.shot, { span: 18, ly: again ? 2.6 : 3.7, rise: 0.12, riseTall: 0.18 });
      next('lay');
      show(0, 0);
      sfx.whoosh();
    },
    state: () => ({
      ph,
      t: +t.toFixed(2),
      head: +(head - S0).toFixed(1),
      len: +LEN.toFixed(1),
      hands,
      wrapped,
      shown: +(shown - from).toFixed(1)
    })
  };
}
