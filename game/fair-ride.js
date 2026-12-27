// The ride round the whole fair (docs/islands/regenboog-fair-plan.md, "The ride"): rails round the fair and a side track into the sea, their
// own boat on wheels, the last hill as a swing, the star at the top, the drop, and afloat to the jetty. Later the ordinary cart.
// How it moves is in fair-track.js (sums only); here is what is seen: rails, boat, cart, who sits where, and the camera.
//   fair.parts.ride = { go(then, again), on(), boat, cart }    `then` runs when it is over; `again`: the cart, no star, home by itself.
//   Whichever stands at the station is shown by fair-station.js (`visible`); in between the ride has it
// The hull is a copy of the real boat's, taken when that is there. Poses with flying hair: zoef0, zoef1 (kids.js)
import { THREE, card, slab, paper, whiteEdge, circlePts, WATER_Y } from './kit.js';
import { regenboogLand } from './lands.js';
import { come, home, mine, run } from './sister.js';
import { mamaSky } from './mamasky.js';
import { SPOTS, LINES } from './fair.js';
import { track } from './fair-track.js';
import { fireworks } from './fireworks.js';
import { SEATS } from './boat.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  mix = (a, b, k) => a + (b - a) * k,
  ease = k => ((k = clamp(k, 0, 1)), k * k * (3 - 2 * k)),
  PINK = '#ef6f8e',
  LILAC = '#c9a9e0',
  // the boat's middle above the rail it rolls on
  UP = 0.3,
  // who sits where, in steps from the boat's middle towards its bow: on the rails, and as the real boat has them (boat.js)
  SEAT = { girl: -0.72, uni: -0.06, zus: 0.6 },
  AFLOAT = SEATS,
  // the camera along the way: [x, z of the loop, turned, how wide, how high]. It stands outside the loop, so that the fair is behind them
  VIEW = [
    [-46, 14.0, 0, 10.5, 0.32],
    [-48.7, 19.2, -0.35, 12, 0.36],
    [-44, 25.9, -0.15, 12.5, 0.4],
    [-3.0, 27.0, 0, 12.5, 0.4],
    [15.0, 27.0, 0.15, 12.5, 0.42],
    [24.2, 20.6, 0.8, 12.5, 0.42],
    [24.5, 14.0, 1.1, 12.5, 0.42],
    [23.6, 7.6, 1.0, 12.5, 0.4],
    // (along the north we go round behind them, out over the sea: the whole fair with its lamps lies before them. Round on the outside of
    // the corner, and back over the rails while they are on the second hill, high enough to clear them)
    [19.7, 1.5, 1.8, 14, 0.34],
    [14.4, -0.5, 2.25, 15, 0.34],
    [1.2, -0.6, 2.4, 16, 0.33],
    [-7.6, -0.6, 1.6, 16, 0.5],
    // (over the big wheel, which stands before these rails: nothing of it comes between)
    [-13.2, -0.6, 0.7, 16, 0.8],
    [-19.4, -0.6, 0.3, 16, 0.88],
    [-25.0, -0.6, 0.15, 16, 0.82],
    [-32.4, -0.6, 0.1, 16, 0.28],
    [-44, -0.6, 0, 13, 0.3],
    [-48.2, 5.4, 0, 12.5, 0.34],
    [-45, 12.2, 0, 11, 0.32]
  ];

export function ride(S, fair) {
  const { girl, sfx, root } = S,
    BR = regenboogLand().bridge,
    // (where boat.js lets it lie at this jetty: set-strand.js)
    T = track(THREE, [BR.x0 - 1.24, (BR.z0 + BR.z1) / 2]),
    [ox, oz] = S.at([0, 0]);

  /* ---------------- the rails ---------------- */
  const live = g => ((g.userData.live = g.userData.walkIn = true), g),
    // a broad band of card along `curve` from a to b (in steps): pink sides, a white rim, a white top
    band = (curve, len, a, b, into) => {
      const n = Math.max(2, Math.round((b - a) / 0.42)),
        P = [],
        CUT = [
          [-0.27, -0.2],
          [-0.27, -0.045],
          [-0.27, 0],
          [-0.13, 0],
          [0.13, 0],
          [0.27, 0],
          [0.27, -0.045],
          [0.27, -0.2]
        ],
        HUE = [PINK, '#fbf5ea', '#fbf5ea', '#f7b9c8', '#fbf5ea', '#fbf5ea', PINK];
      for (let i = 0; i <= n; i++) {
        const u = clamp(mix(a, b, i / n) / len, 0, 1),
          p = curve.getPointAt(u),
          d = curve.getTangentAt(u),
          l = Math.hypot(d.x, d.z) || 1;
        P.push(CUT.map(([c, y]) => [p.x - (d.z / l) * c, p.y + y, p.z + (d.x / l) * c]));
      }
      for (const hue of new Set(HUE)) {
        const v = [],
          uv = [];
        for (let i = 0; i < n; i++)
          HUE.forEach((h, j) => {
            if (h !== hue) return;
            v.push(...P[i][j], ...P[i][j + 1], ...P[i + 1][j + 1], ...P[i][j], ...P[i + 1][j + 1], ...P[i + 1][j]);
            const w = i * 0.42;
            uv.push(0, w, 0.3, w, 0.3, w + 0.42, 0, w, 0.3, w + 0.42, 0, w + 0.42);
          });
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
        g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
        g.computeVertexNormals();
        const m = new THREE.Mesh(g, paper(hue, { side: THREE.DoubleSide }));
        m.castShadow = m.receiveShadow = true;
        into.add(m);
      }
    },
    beam = (ax, ay, az, bx, by, bz, w, into, hue = LILAC) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, Math.hypot(bx - ax, by - ay, bz - az), w), paper(hue));
      m.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
      m.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        new THREE.Vector3(bx - ax, by - ay, bz - az).normalize()
      );
      m.castShadow = true;
      into.add(m);
    },
    // trestles: two legs that stand wider the higher it is, rungs between them, and a slanting beam from each to the next, up and down in turn
    posts = (curve, len, a, b, into) => {
      let was = null,
        turn = 0;
      for (let s = a; s <= b; s += 2.3) {
        const u = clamp(s / len, 0, 1),
          p = curve.getPointAt(u),
          d = curve.getTangentAt(u),
          l = Math.hypot(d.x, d.z) || 1,
          nx = -d.z / l,
          nz = d.x / l,
          onWall = Math.abs(p.z - LINES.wall.z) < 0.6 && p.x > LINES.wall.x0 && p.x < LINES.wall.x1,
          foot = onWall ? LINES.wall.high : S.heightAt(ox + p.x, oz + p.z) === null ? -1.2 : 0,
          h = p.y - foot;
        // (none in the doorway, none before the jetty, none where it lies on the ground)
        if (
          h < 0.45 ||
          (onWall && Math.abs(p.x - LINES.doors.x) < LINES.doors.wide / 2 + 0.3) ||
          (p.x < -44 && Math.abs(p.z - 20) < 1.4)
        ) {
          was = null;
          continue;
        }
        const wide = y => 0.2 + (onWall ? 0.02 : 0.1) * (p.y - 0.12 - y),
          leg = (side, y) => [p.x + nx * side * wide(y), y, p.z + nz * side * wide(y)];
        for (const side of [-1, 1]) {
          beam(...leg(side, foot), ...leg(side, p.y - 0.12), 0.12, into);
          if (foot >= 0) {
            const [fx, , fz] = leg(side, foot),
              m = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.12, 0.3), paper('#fbf5ea'));
            m.position.set(fx, foot + 0.06, fz);
            m.receiveShadow = true;
            into.add(m);
          }
        }
        for (let y = p.y - 0.75; y > foot + 0.5; y -= 1.5) beam(...leg(-1, y), ...leg(1, y), 0.08, into, '#e4d3f0');
        if (was && Math.min(was.h, h) > 1.3) {
          const low = (q, f) => Math.max(f + 0.3, q.y - 2.4),
            [hi, lo] = turn++ % 2 ? [was, { p, foot }] : [{ p, foot }, was];
          beam(hi.p.x, hi.p.y - 0.25, hi.p.z, lo.p.x, low(lo.p, lo.foot), lo.p.z, 0.08, into, '#e4d3f0');
        }
        was = { p, h, foot };
      }
    },
    sWest = near([-48.6, 18.2]),
    sEast = near([24.0, 21.6]);
  /** how far along the loop the place nearest to [x, z] is */
  function near([x, z]) {
    let best = 0,
      bd = 1e9;
    for (let s = 0; s < T.LEN; s += 0.2) {
      const q = T.loop.getPointAt(s / T.LEN),
        e = Math.hypot(q.x - x, q.z - z);
      if (e < bd) ((bd = e), (best = s));
    }
    return best;
  }
  // round the west, north and east; and the piece on the wall, which goes down with it while she is north of it (fair-doors.js)
  const round = live(new THREE.Group()),
    south = live(new THREE.Group());
  band(T.loop, T.LEN, sEast, T.LEN, round);
  band(T.loop, T.LEN, 0, sWest, round);
  posts(T.loop, T.LEN, sEast, T.LEN - 1, round);
  band(T.side, T.SLEN, 0.3, 14.6, round);
  posts(T.side, T.SLEN, 2.5, 13, round);
  band(T.loop, T.LEN, sWest, sEast, south);
  posts(T.loop, T.LEN, sWest, sEast, south);
  const roundW = fair.twin(round),
    southW = fair.twin(south);
  for (const g of [round, roundW, south, southW]) {
    live(g);
    root.add(g);
    S.glue(g);
  }

  /* lamps along both edges of the rails, warm balls of paper that burn in the evening; the ones on the wall go down with it */
  const glowMap = (() => {
      const c = document.createElement('canvas');
      c.width = c.height = 64;
      const g = c.getContext('2d'),
        r = g.createRadialGradient(32, 32, 2, 32, 32, 32);
      r.addColorStop(0, 'rgba(255,255,255,.8)');
      r.addColorStop(0.35, 'rgba(255,255,255,.22)');
      r.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = r;
      g.fillRect(0, 0, 64, 64);
      return new THREE.CanvasTexture(c);
    })(),
    bulbMat = new THREE.MeshBasicMaterial({ color: '#ffffff' }),
    haloMat = new THREE.PointsMaterial({
      size: 1.3,
      map: glowMap,
      color: '#ffc766',
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    }),
    DAY = new THREE.Color('#d9c79a'),
    LIT = new THREE.Color('#ffd983');
  const lamps = parts => {
    const g = live(new THREE.Group()),
      at = [];
    for (const [curve, len, a, b] of parts)
      for (let s = a + 0.6, i = 0; s < b; s += 1.15, i++) {
        const q = curve.getPointAt(clamp(s / len, 0, 1)),
          e = curve.getTangentAt(clamp(s / len, 0, 1)),
          l = Math.hypot(e.x, e.z) || 1,
          side = i % 2 ? 0.34 : -0.34;
        at.push(new THREE.Vector3(q.x - (e.z / l) * side, q.y - 0.04, q.z + (e.x / l) * side));
      }
    const balls = new THREE.InstancedMesh(new THREE.SphereGeometry(0.085, 8, 6), bulbMat, at.length),
      mm = new THREE.Matrix4();
    at.forEach((q, i) => balls.setMatrixAt(i, mm.makeTranslation(q.x, q.y, q.z)));
    balls.frustumCulled = false;
    const halo = new THREE.Points(new THREE.BufferGeometry().setFromPoints(at), haloMat);
    halo.frustumCulled = false;
    g.add(balls, halo);
    root.add(g);
    return g;
  };
  const roundL = lamps([
      [T.loop, T.LEN, sEast, T.LEN],
      [T.loop, T.LEN, 0, sWest]
    ]),
    southL = lamps([[T.loop, T.LEN, sWest, sEast]]);

  /* ---------------- the boat on its wheels, and the ordinary cart ---------------- */
  const vehicle = (ends, wide) => {
    const g = live(new THREE.Group()),
      wheels = new THREE.Group();
    g.userData.tapWhenVisible = true;
    g.rotation.order = 'YZX';
    g.visible = false;
    for (const x of ends)
      for (const z of [-wide, wide]) {
        const w = new THREE.Group();
        w.add(
          card(circlePts(0.2, 31), 0.06, paper('#f2ca62'), whiteEdge),
          card(circlePts(0.07, 32), 0.09, paper('#a8743f'), whiteEdge)
        );
        w.position.set(x, -UP + 0.2, z);
        wheels.add(w);
      }
    g.add(wheels);
    g.userData.wheels = wheels;
    // (one box that nobody sees takes the tap for all of it, as wide as a child aims and before whoever stands behind)
    const box = new THREE.Mesh(new THREE.BoxGeometry(3.1, 2.3, 2.1), new THREE.MeshBasicMaterial({ visible: false }));
    box.position.y = 0.85;
    g.add(box);
    g.userData.mobileTarget = true;
    root.add(g);
    return g;
  };
  const boat = vehicle([-0.78, 0.5], 0.48),
    cart = vehicle([-0.55, 0.42], 0.4);
  {
    // (an open carriage: a floor, two low sides, a back and a front)
    const at = (m, x, y, z, ry = 0) => {
        m.position.set(x, y, z);
        m.rotation.y = ry;
        cart.add(m);
      },
      edge = [
        [-0.95, -0.06],
        [0.9, -0.06],
        [1.05, 0.2],
        [1.0, 0.44],
        [0.6, 0.34],
        [-0.55, 0.34],
        [-0.8, 0.5],
        [-1.0, 0.52]
      ],
      end = [
        [-0.36, 0],
        [0.36, 0],
        [0.36, 0.4],
        [-0.36, 0.4]
      ];
    for (const z of [-0.36, 0.36]) at(card(edge, 0.05, paper('#e98f8f'), whiteEdge), 0, 0, z);
    at(card(end, 0.05, paper('#c96a7c'), whiteEdge), -0.96, 0.05, 0, Math.PI / 2);
    at(card(end, 0.05, paper('#c96a7c'), whiteEdge), 0.98, -0.02, 0, Math.PI / 2);
    cart.add(
      slab(
        [
          [-0.95, -0.34],
          [0.95, -0.34],
          [0.95, 0.34],
          [-0.95, 0.34]
        ],
        0.1,
        0.04,
        paper('#f2d6a8'),
        whiteEdge
      )
    );
  }
  /* the hull is the real boat's own, copied once it is there: boat.js makes it for the beach, and it is the same boat */
  let hulled = false,
    flag = null;
  const hull = () => {
    if (hulled || !S.shared.boat) return;
    let top = root,
      real = null;
    while (top.parent) top = top.parent;
    for (const o of top.children) if (o.userData.flag && o.userData.flag.parent === o) real = o;
    if (!real) return;
    hulled = true;
    for (const c of real.children) {
      const own = c.clone(true);
      if (c === real.userData.flag) flag = own;
      boat.add(own);
    }
  };

  /* ---------------- the star over the last top, and mama far behind it ---------------- */
  let halo = null;
  const star = live(new THREE.Group()),
    HANG = [T.loop.getPointAt(T.sTop / T.LEN).x - 0.5, T.high(T.sTop) + 2.4, T.loop.getPointAt(T.sTop / T.LEN).z];
  star.add(
    card(
      Array.from({ length: 10 }, (_, i) => {
        const a = Math.PI / 2 + (i * Math.PI) / 5,
          r = i % 2 ? 0.29 : 0.6;
        return [Math.cos(a) * r, Math.sin(a) * r];
      }),
      0.1,
      new THREE.MeshBasicMaterial({ color: '#ffd95a' }),
      new THREE.MeshBasicMaterial({ color: '#fff6d8' })
    )
  );
  {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d'),
      r = g.createRadialGradient(64, 64, 6, 64, 64, 64);
    r.addColorStop(0, 'rgba(255,236,170,.55)');
    r.addColorStop(0.4, 'rgba(255,232,170,.14)');
    r.addColorStop(1, 'rgba(255,236,180,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
    halo = new THREE.Mesh(
      new THREE.PlaneGeometry(4.8, 4.8),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })
    );
    halo.position.z = -0.12;
    star.add(halo);
  }
  star.visible = false;
  root.add(star);
  // a cloud of card on either side of it (they can close before it: showCloud)
  const cloud = live(new THREE.Group()),
    PUFFS = [
      [
        [-0.95, -0.15, 0.5],
        [-0.45, 0.3, 0.62],
        [0.15, 0.1, 0.62],
        [-0.35, -0.3, 0.5]
      ],
      [
        [0.95, -0.12, 0.48],
        [0.5, 0.35, 0.56],
        [-0.1, 0.0, 0.62],
        [0.4, -0.3, 0.5]
      ]
    ].map((balls, i) => {
      // (the outline round a few balls: from the middle outwards to the farthest one)
      const pts = Array.from({ length: 72 }, (_, k) => {
          const a = (k / 72) * Math.PI * 2,
            c = Math.cos(a),
            n = Math.sin(a);
          let far = 0;
          for (const [x, y, q] of balls) {
            const along = x * c + y * n,
              off = x * n - y * c;
            if (Math.abs(off) < q) far = Math.max(far, along + Math.sqrt(q * q - off * off));
          }
          return [c * far, n * far];
        }),
        g = new THREE.Group(),
        back = card(pts, 0.05, paper('#b9c4ec', { extra: { emissive: '#3c4a86' } }), whiteEdge),
        front = card(pts, 0.05, paper('#f1f3ff', { extra: { emissive: '#4d5a94' } }), whiteEdge);
      back.position.set(i ? 0.2 : -0.2, 0.16, -0.09);
      g.add(back, front);
      cloud.add(g);
      return g;
    });
  cloud.position.set(HANG[0], HANG[1] - 0.05, HANG[2] + 0.4);
  cloud.visible = false;
  root.add(cloud);
  let apart = 0;
  const showCloud = (dt, want) => {
    apart += clamp(want - apart, -dt * 0.9, dt * 0.9);
    const k = ease(apart);
    PUFFS.forEach((g, i) => {
      const side = i ? 1 : -1;
      g.position.set(
        side * (0.42 + (i ? 1.3 : 1.55) * k),
        Math.sin(performance.now() / 900 + i * 2) * 0.05 - 0.25 * k,
        i * 0.12
      );
      g.scale.setScalar(1 - 0.42 * k);
    });
  };

  /* the splash: tongues of water cut from paper, up all round the boat and down again */
  const splash = live(new THREE.Group()),
    tongue = [
      [-0.3, -0.3],
      [0.3, -0.3],
      [0.26, 0.5],
      [0.34, 1.0],
      [0.3, 1.3],
      [0.14, 1.42],
      [-0.02, 1.3],
      [-0.12, 0.9],
      [-0.26, 0.4]
    ];
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2,
      h = card(tongue, 0.04, paper(['#cfeaf0', '#b4dce8', '#8fc7d6'][i % 3]), whiteEdge);
    h.position.set(Math.cos(a) * 1.5, 0, Math.sin(a) * 0.8);
    // (the ones before the boat stay low: she is always to be seen)
    h.userData.tall = Math.sin(a) > 0.2 ? 0.42 : 1 + 0.55 * Math.abs(Math.sin(i * 2.4));
    h.userData.out = -Math.cos(a) * 0.5;
    if (Math.cos(a) < 0) h.rotation.y = Math.PI;
    splash.add(h);
  }
  splash.visible = false;
  root.add(splash);
  const splashAt = since => {
    splash.visible = since >= 0 && since < 1.15;
    if (!splash.visible) return;
    const k = Math.sin(Math.min(1, Math.pow(since / 1.15, 0.6)) * Math.PI);
    for (const h of splash.children) {
      h.scale.set(0.7 + 0.5 * k, Math.max(0.01, k * h.userData.tall * 1.7), 1);
      h.rotation.z = -Math.abs(h.userData.out) * (0.4 + 0.5 * k);
      h.position.y = -0.25 * (1 - k);
    }
  };
  /* the wheels come off in the splash, bob up behind the boat and drift away on the water */
  const loose = live(new THREE.Group());
  loose.visible = false;
  root.add(loose);
  let adrift = -1;
  const setAdrift = (x, z) => {
      if (!loose.children.length)
        for (let i = 0; i < 4; i++) {
          const w = new THREE.Group(),
            c = new THREE.Group();
          c.add(...boat.userData.wheels.children[i].children.map(m => m.clone()));
          c.rotation.x = -1.25;
          w.add(c);
          loose.add(w);
        }
      loose.position.set(x, WATER_Y, z);
      loose.visible = true;
      adrift = 0;
    },
    stepAdrift = dt => {
      if (adrift < 0) return;
      adrift += dt;
      loose.children.forEach((w, i) => {
        const [vx, vz] = [
            [-0.8, 1.7],
            [0, 0.9],
            [-1.3, 2.9],
            [-3.8, 2.2]
          ][i],
          // (one after the other, in a high bow, down beside the way the boat floats: this is where it stops being a cart)
          t1 = Math.max(0, adrift - 0.3 - i * 0.2),
          far = 1.4 * (1 - Math.exp(-t1 * 1.6)) + t1 * 0.05;
        if (t1 && t1 <= dt) sfx.pop();
        w.position.set(
          vx * far,
          0.02 +
            Math.sin(adrift * 2.4 + i * 1.7) * 0.05 +
            1.7 * Math.sin(Math.min(1, t1 / 1.1) * Math.PI) -
            (t1 ? 0 : 0.6),
          vz * far
        );
        w.rotation.set(
          Math.sin(adrift * 1.9 + i) * 0.12,
          adrift * 0.4 * (i % 2 ? 1 : -1),
          Math.sin(adrift * 2.2 + i * 2) * 0.12
        );
        // (they turn over in the air)
        w.rotation.x += Math.min(1, t1 / 1.1) * Math.PI * 2;
        w.scale.setScalar(1.25 * Math.max(0.01, ease((12 - adrift - i * 0.4) / 1.2)));
      });
      if (adrift > 12) {
        adrift = -1;
        loose.visible = false;
      }
    };
  /* the castle as they see it from up here: far, far away on the edge of the sea, no more than a few layers of paper with a light in
     its windows, and mama's stars right over the tallest tower. The real islands are out of the picture meanwhile (`alone`, paper.js).
     Drawn in steps of its own: 0 is the water's edge, the tall tower stands in the middle */
  const FAR = 100, // (how far off it hangs; it goes along with the camera, as what is very far does)
    WIDE = [0.25, 1.6],
    TALL = [0.095, 0.85], // (how far to the right of straight ahead, and its size: on a phone lying down, and upright)
    farAway = live(new THREE.Group()),
    farM = [],
    farPaper = color => {
      const m = new THREE.MeshBasicMaterial({ color, fog: false, transparent: true });
      farM.push(m);
      return m;
    },
    TOWER = 5.6; // (how high the floor on top of the tall tower is)
  {
    const put = (pts, z, col, edge) => {
        const m = new THREE.Mesh(
          new THREE.ShapeGeometry(new THREE.Shape(pts.map(q => new THREE.Vector2(...q)))),
          farPaper(col)
        );
        // (its cut edge: the same shape a little larger behind it)
        const rim = new THREE.Mesh(m.geometry, farPaper(edge)),
          b = new THREE.Box3().setFromBufferAttribute(m.geometry.attributes.position),
          mid = b.getCenter(new THREE.Vector3()),
          size = b.getSize(new THREE.Vector3()),
          kx = 1 + 0.2 / size.x,
          ky = 1 + 0.2 / size.y;
        rim.scale.set(kx, ky, 1);
        rim.position.set(mid.x * (1 - kx), mid.y * (1 - ky) + 0.02, z - 0.02);
        m.position.z = z;
        farAway.add(rim, m);
      },
      // a tower: straight up, with teeth on top or a pointed roof
      tower = (x, w, y, z, roof, col, edge) => {
        const h = w / 2;
        if (roof) {
          put(
            [
              [x - h, 1.6],
              [x + h, 1.6],
              [x + h, y],
              [x - h, y]
            ],
            z,
            col,
            edge
          );
          put(
            [
              [x - h * 1.35, y - 0.05],
              [x + h * 1.35, y - 0.05],
              [x, y + roof]
            ],
            z + 0.04,
            '#8f7fcb',
            edge
          );
        } else
          put(
            [
              [x - h, 1.6],
              [x + h, 1.6],
              [x + h, y - 0.75],
              [x + h * 1.3, y - 0.6],
              [x + h * 1.3, y + 0.3],
              [x + h * 0.78, y + 0.3],
              [x + h * 0.78, y],
              [x + h * 0.26, y],
              [x + h * 0.26, y + 0.3],
              [x - h * 0.26, y + 0.3],
              [x - h * 0.26, y],
              [x - h * 0.78, y],
              [x - h * 0.78, y + 0.3],
              [x - h * 1.3, y + 0.3],
              [x - h * 1.3, y - 0.6],
              [x - h, y - 0.75]
            ],
            z,
            col,
            edge
          );
      };
    const BACK_C = '#5a5fb6',
      HILL = '#6a72bd',
      WALLS = '#b7a3dc',
      SNOW = '#b9bdea',
      RIM = '#9297d8';
    // mountains behind, each with a white top
    for (const [x, w, y] of [
      [-8.6, 4.2, 2.5],
      [-6.0, 4.8, 3.5],
      [6.3, 5.0, 3.4],
      [9.0, 4.0, 2.4],
      [-3.6, 4.2, 2.7],
      [3.9, 4.2, 2.8]
    ]) {
      put(
        [
          [x - w / 2, 0],
          [x + w / 2, 0],
          [x + 0.25, y],
          [x - 0.2, y]
        ],
        0,
        BACK_C,
        RIM
      );
      put(
        [
          [x - w * 0.15, y * 0.7],
          [x - w * 0.05, y * 0.78],
          [x + w * 0.05, y * 0.68],
          [x + w * 0.16, y * 0.72],
          [x + 0.25, y],
          [x - 0.2, y]
        ],
        0.03,
        SNOW,
        SNOW
      );
    }
    tower(-2.5, 1.0, 3.6, 0.1, 1.3, WALLS, '#d9cdf0');
    tower(2.4, 1.1, 3.4, 0.1, 1.4, WALLS, '#d9cdf0');
    tower(0, 1.35, TOWER, 0.14, 0, '#c9b6e6', '#e6dcf6');
    put(
      [
        [-2.6, 1.4],
        [2.5, 1.4],
        [2.5, 2.9],
        [1.9, 2.9],
        [1.9, 2.65],
        [1.3, 2.65],
        [1.3, 2.9],
        [-1.3, 2.9],
        [-1.3, 2.65],
        [-1.9, 2.65],
        [-1.9, 2.9],
        [-2.6, 2.9]
      ],
      0.2,
      WALLS,
      '#d9cdf0'
    );
    // the hill it stands on, down to the water
    const hill = Array.from({ length: 41 }, (_, i) => {
      const u = i / 20 - 1;
      return [
        u * 11,
        Math.max(
          0.28 * (1 - Math.pow(u, 12)),
          1.95 * Math.pow(Math.max(0, Math.cos((u * Math.PI) / 2)), 0.55) + 0.12 * Math.sin(i * 1.9)
        )
      ];
    });
    put([[-10.7, -0.12], [-5, -0.2], [5, -0.2], [10.7, -0.12], ...hill.reverse()], 0.26, HILL, RIM);
    // lights in the windows
    for (const [x, y, w] of [
      [0, 4.35, 0.2],
      [0, 3.5, 0.17],
      [-2.5, 3.0, 0.16],
      [2.4, 2.85, 0.16],
      [-0.95, 2.25, 0.14],
      [0.95, 2.25, 0.14]
    ]) {
      const m = new THREE.Mesh(
        new THREE.ShapeGeometry(
          new THREE.Shape(
            [
              [-w, -w * 1.3],
              [w, -w * 1.3],
              [w, w * 0.6],
              [w * 0.6, w * 1.3],
              [-w * 0.6, w * 1.3],
              [-w, w * 0.6]
            ].map(q => new THREE.Vector2(...q))
          )
        ),
        farPaper('#ffdf8c')
      );
      m.position.set(x, y, 0.32);
      farAway.add(m);
    }
  }
  // bits of starlight that come down from mama to the tower, one after the other
  const motes = Array.from({ length: 7 }, () => {
    const m = new THREE.Mesh(
      new THREE.ShapeGeometry(
        new THREE.Shape(
          Array.from({ length: 8 }, (_, i) => {
            const a = (i * Math.PI) / 4,
              q = i % 2 ? 0.09 : 0.3;
            return new THREE.Vector2(Math.cos(a) * q, Math.sin(a) * q);
          })
        )
      ),
      new THREE.MeshBasicMaterial({ color: '#fff3c4', fog: false, transparent: true, depthWrite: false })
    );
    m.visible = false;
    farAway.add(m);
    return m;
  });
  farAway.visible = false;
  S.world(farAway);
  let farOn = false;
  /** the other islands gone (true), coming back while the camera looks away (false), or simply there (nothing): paper.js, `alone` */
  const others = gone => {
    farOn = false;
    if (gone === undefined) delete toy.alone;
    else toy.alone = gone;
    // (the rocket stands in the world, not on its island)
    if (S.shared.rocketUp) S.shared.rocketUp.visible = !gone;
  };
  const farView = () => (S.camera.aspect < 1 ? TALL : WIDE);
  const stepFar = () => {
    farAway.visible = farOn;
    if (!farOn) return;
    const [AT, FAR_K] = farView();
    const c = S.camera.position;
    // (its foot just before the line where the drawn sea ends, 138 steps off)
    farAway.position.set(c.x + Math.sin(AT) * FAR, c.y - FAR * ((c.y + 0.62) / 138 + 0.012), c.z - Math.cos(AT) * FAR);
    farAway.scale.setScalar(FAR_K);
    motes.forEach((o, i) => {
      const u = (performance.now() / 3600 + i / motes.length) % 1;
      o.visible = mamaK > 0.6;
      o.position.set(Math.sin(i * 2.1 + u * 4) * (0.5 + 1.3 * (1 - u)), TOWER + 0.45 + (1 - u) * 3, 3);
      o.material.opacity = Math.sin(u * Math.PI) * 0.95;
      o.rotation.z = u * 2 + i;
    });
  };
  let mama = null,
    mamaK = 0;
  const showMama = (dt, want, beat) => {
    if (!mama) {
      if (!want) return;
      mama = mamaSky(S);
    }
    mamaK = clamp(mamaK + (want ? dt / 2 : -dt / 0.6), 0, 1);
    if (mamaK > 0 && want) {
      // (whole between the film's bars, the empty tip of her horn too, and her hooves just over the tower)
      const c = S.camera.position,
        [AT, FAR_K] = farView(),
        q = FAR + 2,
        size = q * 0.0148 * FAR_K;
      mama.place(
        [c.x + Math.sin(AT) * q, farAway.position.y + (TOWER + 0.75) * FAR_K + 1.72 * size, c.z - Math.cos(AT) * q],
        size,
        [c.x, c.z]
      );
    }
    mama.set(ease(mamaK) * 0.8, 0, beat);
  };

  /* ---------------- fireworks that go with the ride ----------------
     Nothing here has a place of its own on the island: the hills are looked up in the rails, and each burst opens at a place in the
     picture, a good way behind the boat. So it keeps working when the rails move.
     It builds up: stardust behind the wheels, one burst over the first hill, more over each next one, one for every push that counts on the
     last hill; quiet at the star; and when the unicorn wears it the sky is full, behind the castle and mama, who stay free. In the cart,
     later, it is gentle: a little dust and one small burst over each hill */
  const fire = fireworks(S),
    TOPS = [];
  for (let q = 1; q < T.sDip - 1; q += 0.5)
    if (T.high(q) > 4 && T.high(q) >= T.high(q - 0.5) && T.high(q) > T.high(q + 0.5)) TOPS.push(q);
  // (each: how far along, which hill, up or down)
  const SHOW = TOPS.flatMap((q, i) => [
    [q - 4.5, i, 1],
    [q + 5, i, 0]
  ]);
  let dusted = 0,
    dusts = 0;
  /** one burst at a place in the picture (from left to right, from below to above), `deep` times as far off as the boat */
  const burst = (nx, ny, size, o = {}, deep = 1.35) => {
      const c = S.camera.position,
        far = Math.hypot(c.x - ox - p.x, c.y - p.y, c.z - oz - p.z);
      let [at, unit] = fire.at(nx, ny, far * deep);
      // (never into the ground: then nearer)
      for (let k = deep; at[1] < 1.6 && k > 1.02;) [at, unit] = fire.at(nx, ny, far * (k -= 0.06));
      fire.shoot(at, unit * size, o);
    },
    /** the same, for a place in the picture as it will be when they are at `q` on the rails: the camera climbs and turns with them, and a
     *  burst placed in the picture of now would sink out of it, or hang before the boat, by the time it is open. `on`: ahead of them */
    burstAt = (q, on, ny, size, o, deep = 1.35) => {
      const c = S.camera.position,
        far = Math.hypot(c.x - ox - p.x, c.y - p.y, c.z - oz - p.z),
        [yaw, span, rise] = viewAt(q),
        there = (far * span) / cam.span,
        hh = Math.tan((S.camera.fov * Math.PI) / 360) * there,
        hw = hh * S.camera.aspect,
        e = Math.atan(rise + (S.camera.aspect < 1 ? 0.06 : 0)),
        b = T.loop.getPointAt((q / T.LEN) % 1),
        to = T.loop.getTangentAt((q / T.LEN) % 1),
        nx = on * (Math.sign(to.x * Math.cos(yaw) - to.z * Math.sin(yaw)) || 1);
      const place = deep => {
        const x = nx * hw * deep,
          y = ny * hh * deep,
          back = (deep - 1) * there,
          // (level, away from the camera)
          away = y * Math.sin(e) + back * Math.cos(e);
        return [
          ox + b.x + Math.cos(yaw) * x - Math.sin(yaw) * away,
          b.y + 0.5 + y * Math.cos(e) - back * Math.sin(e),
          oz + b.z - Math.sin(yaw) * x - Math.cos(yaw) * away
        ];
      };
      let at = place(deep);
      while (at[1] < 1.6 && deep > 1.02) at = place((deep -= 0.06));
      fire.shoot(at, Math.min(hh, hw * 0.6) * deep * size, o);
    },
    // (which way they go in the picture: a burst opens ahead of them, and they ride past it)
    ahead = () => Math.sign(d.x * Math.cos(cam.yaw) - d.z * Math.sin(cam.yaw)) || 1,
    /** in the sky behind the castle, that far off: it can cover nothing */
    skyBurst = (nx, ny, size, o) => {
      const [at, unit] = fire.at(nx, ny, FAR + 8);
      fire.shoot(at, unit * size, o);
    },
    show = was => {
      SHOW.forEach(([q, i, rising]) => {
        if (was >= q || s < q) return;
        const h = ahead();
        if (again) {
          if (rising && i === 1) burstAt(q + 6.5, 0.5, 0.12, 0.26, { hue: i });
          else if (rising) burst(h * 0.5, 0.5, 0.26, { hue: i });
          return;
        }
        const big = 0.3 + 0.05 * i;
        if (rising) {
          const first = { hue: i * 2, kind: ['flower', 'star', 'heart', 'flower'][i % 4] };
          // (on the second hill the camera climbs and turns most)
          if (i === 1) burstAt(q + 6.5, 0.5, 0.12, big, first);
          else burst(h * 0.62, i ? 0.2 : 0.5, big, first);
          // (only there: after the third they dive at once, through whatever hangs on this side)
          if (i === 1) burst(h * 0.12, 0.62, big * 0.75, { hue: i * 2 + 1, kind: 'ring', wait: 0.35 });
          if (i > 1) burst(h * 0.92, -0.1, big * 0.85, { hue: i * 2 + 2, kind: 'star', wait: 0.6 });
        } else if (i > 1) burstAt(q + 15, 0.6, 0.42, big, { kind: 'willow', rise: 1.2 }, 1.7);
        else burst(h * 0.75, 0.45, big, { kind: 'willow', rise: 1.2 });
      });
    },
    // stardust that stays hanging where the wheels have been
    dust = () => {
      dusted += Math.abs(v) * 0.016;
      const every = again ? 1.5 : 0.5;
      if (dusted < every) return;
      dusted = 0;
      dusts++;
      const side = (dusts % 3) - 1;
      fire.dust(
        [
          ox + p.x - d.x * 1.3 - d.z * side * 0.35,
          p.y + 0.15 + (dusts % 4) * 0.13,
          oz + p.z - d.z * 1.3 + d.x * side * 0.35
        ],
        dusts
      );
    };

  /* ---------------- the ride itself ---------------- */
  const p = new THREE.Vector3(),
    d = new THREE.Vector3(),
    me = {},
    views = VIEW.map(([x, z, ...v]) => [near([x, z]), ...v]);
  views[0][0] = 0;
  let frozen = null, // (tests only)
    ph = null,
    t = 0,
    s = 0,
    v = 0,
    m = null, // (the swing: fair-track.js)
    hands = false,
    up = 0, // how long their arms stay up by themselves
    kick = 0,
    hop = 0,
    cheered = 0,
    again = false,
    it = boat,
    over = null,
    riders = [],
    wet = -1,
    turned = 0,
    given = 0,
    pushes = 0, // (the ones that counted)
    held = 0,
    all = 0; // (seconds since it began)
  const phase = name => {
    ph = name;
    t = 0;
  };
  const cheer = () => {
    if (all < cheered) return;
    cheered = all + 1.6;
    sfx.cheer();
  };
  const push = () => {
    if (ph !== 'swing') return;
    const got = m.push();
    kick = 1;
    up = 0.5;
    // (every tap is heard and seen; one that counts sounds higher the higher they come)
    if (got > 0) {
      sfx.whoosh();
      sfx.note(330 * Math.pow(2, clamp(m.goal, 0, 1)));
      S.confetti(ox + p.x - d.x, p.y + 0.2, oz + p.z - d.z, ['#ffe27a', '#fff6d8', '#f7b9c8'], 8, undefined, 1.6);
      // (her own firework, each higher and larger. Between the star and the castle, or low on the left: never over either)
      pushes++;
      const g = clamp(m.goal, 0, 1);
      burst(
        [-0.1, -0.75, 0.1, -0.5][pushes % 4] - (S.camera.aspect < 1 ? 0.5 : 0),
        [0.35, 0.1, 0.5, 0.25][pushes % 4] * (0.5 + 0.5 * g),
        0.22 + 0.2 * g,
        {
          hue: pushes,
          kind: ['flower', 'star', 'ring', 'heart'][pushes % 4]
        },
        2.2
      );
    } else sfx.hop();
  };

  /* the camera: where to look, how far turned, how wide, how high. From one part of the ride to the next it glides (`off`) */
  const cam = { yaw: 0, span: 10.5, rise: 0.32, off: [0, 0, 0], was: null, ph: null };
  const aim = (dt, at, yaw, span, rise, quick = 1.6) => {
    if (cam.was && cam.ph !== ph) cam.off = cam.was.map((q, i) => q - at[i]);
    cam.ph = ph;
    const fade = Math.exp(-dt * 1.7),
      now = at.map((q, i) => q + (cam.off[i] *= fade)),
      k = 1 - Math.exp(-dt * quick),
      // (the stage's camera comes after by a quarter of a second: it is told where they will be by then)
      lead = now.map((q, i) => (cam.was && dt > 0 ? clamp((q - cam.was[i]) / dt, -16, 16) / 4 : 0));
    cam.was = now;
    cam.yaw += (yaw - cam.yaw) * k;
    cam.span += (span - cam.span) * k;
    cam.rise += (rise - cam.rise) * k;
    toy.look = [ox + now[0] + lead[0], oz + now[2] + lead[2]];
    Object.assign(toy.shot, {
      yaw: cam.yaw,
      span: cam.span,
      tall: cam.span * 0.75,
      rise: cam.rise,
      riseTall: cam.rise + 0.06,
      ly: now[1] + lead[1] - 0.5
    });
    toy.rate = mix(1.3, 14, ease((all - 0.4) / 2.4));
  };
  const viewAt = q => {
    let i = 0;
    while (i < views.length - 2 && views[i + 1][0] <= q) i++;
    const a = views[i],
      b = views[i + 1],
      k = ease((q - a[0]) / (b[0] - a[0]));
    return [1, 2, 3].map(j => mix(a[j], b[j], k));
  };

  const onLoop = () => {
      const u = (((s / T.LEN) % 1) + 1) % 1;
      T.loop.getPointAt(u, p);
      T.loop.getTangentAt(u, d);
    },
    onSide = () => {
      const u = clamp(s / T.SLEN, 0, 1);
      T.side.getPointAt(u, p);
      T.side.getTangentAt(u, d);
    };
  /** where the star hangs on the unicorn's ribbon, however far she leans (figures.js draws it there) */
  let slope = 0;
  const neckOf = f => {
    const c = Math.cos(slope),
      n = Math.sin(slope);
    return [f.x - ox + f.face * (0.15 * c - 0.28 * n), f.y + 0.15 * n + 0.28 * c, f.z - oz + 0.14];
  };
  /** the boat to its place on the rails or the water, and everybody into it */
  const sit = (dt, water = 0) => {
    const flat = Math.hypot(d.x, d.z) || 1;
    let yaw = Math.atan2(-d.z, d.x),
      pitch = Math.atan2(d.y, flat);
    const bob = water * Math.sin(all * 3) * 0.05 * (1 - turned);
    if (water) {
      // (afloat it turns by itself till its bow points out to sea, as it lies at the jetty)
      let a = Math.PI - yaw;
      a = Math.atan2(Math.sin(a), Math.cos(a));
      yaw += a * turned;
      pitch = mix(pitch, Math.sin(all * 2.3) * 0.07 * (1 - turned), water);
    }
    slope = pitch * 0.9;
    const hx = Math.cos(yaw),
      hz = -Math.sin(yaw),
      cp = Math.cos(pitch),
      sp = Math.sin(pitch),
      y = mix(p.y + UP, WATER_Y, water) + bob;
    it.position.set(p.x, y, p.z);
    it.rotation.set(0, yaw, pitch);
    // (its flag stands on the far side of whoever sits there, never before a face)
    if (flag) flag.position.z += ((Math.cos(yaw - cam.yaw) > 0 ? -0.3 : 0.3) - flag.position.z) * Math.min(1, dt * 6);
    // (which way it goes in the picture)
    const across = hx * Math.cos(cam.yaw) - hz * Math.sin(cam.yaw),
      raised = (hands || up > 0) && ph !== 'take';
    for (const r of riders) {
      if (r.in !== undefined && r.in < 1) continue;
      const { f, who } = r,
        k = wet < 0 ? 0 : ease((all - wet - 0.1) / 0.8),
        along = mix(SEAT[who], AFLOAT[who], k),
        isUni = who === 'uni',
        stands = raised && !isUni,
        lift =
          (isUni ? SEATS.floor + 0.005 : stands ? 0.13 : SEATS.bench - 0.01) +
          Math.sin(k * Math.PI) * 0.85 +
          kick * Math.sin(kick * Math.PI) * 0.16 +
          (isUni ? Math.sin(hop * Math.PI) * 0.75 : 0);
      f.x = ox + p.x + hx * (along * cp - lift * sp);
      f.z = oz + p.z + hz * (along * cp - lift * sp) + (who === 'girl' ? 0.05 * k : 0);
      f.floatY = f.y = y + along * sp + lift * cp;
      f.walking = false;
      if (Math.abs(across) > 0.18) f.face = Math.sign(across);
      // (arms high and laughing at us, down the drop and while a finger holds; in the swing she looks where she wants to go)
      // (fast down: side on, for then their hair flies behind them)
      const races = stands && wet < 0 && d.y < -0.12 && v > 3;
      f.view = stands && !races && wet < 0 && hands && ph === 'round' ? 'front' : 'side';
      f.lean = pitch * across * 0.9;
      if (!isUni)
        f.poseName = races ? 'zoef' + (Math.floor(all * 9 + (who === 'zus' ? 0.5 : 0)) % 2) : stands ? 'up' : 'boot';
      else f.inBoat = !hop;
    }
  };

  const toy = {
    cinema: true,
    rate: 1.3,
    look: [0, 0],
    shot: { fy: 0, fx: 1, fz: 1, lag: 1, min: 3, glide: 1, dof: 0.12, range: 14 },
    touch() {
      hands = true;
      if (ph === 'swing') push();
      // (the tap that brought them up is not yet a tap on the star)
      else if (ph === 'top') t = t > 2.2 ? Math.max(t, 4) : t;
      else if (ph === 'round' || ph === 'drop') cheer();
      const off = () => {
        hands = false;
      };
      return { move() {}, end: off, cancel: off };
    },
    step(dt, inp) {
      t += dt;
      all += dt;
      up = Math.max(0, up - dt);
      kick = Math.max(0, kick - dt * 3);
      hop = Math.max(0, hop - dt * 1.7);
      // (a key does what a finger does)
      if (inp?.act && !toy.key) toy.keyed = toy.touch();
      else if (!inp?.act && toy.key) toy.keyed?.end();
      toy.key = !!inp?.act;
      STEP[ph](dt);
    }
  };
  /* one function for each part of the ride */
  const turnWheels = dt => {
      for (const w of it.userData.wheels.children) w.rotation.z -= (v * dt) / 0.2;
    },
    rattle = was => {
      if (Math.floor(s / 1.3) !== Math.floor(was / 1.3)) sfx.tick();
    },
    follow = (dt, y = 0.55) => {
      const [yaw, span, rise] = viewAt(s);
      // (a little ahead of them)
      aim(dt, [p.x + d.x * 1.2, p.y + y, p.z + d.z * 0.6], yaw, span, rise);
    };
  // when, where in the picture, how large: round the castle and mama, who stand at the right (upright: at the right, halfway up)
  const CROWN = [
      [5.5, -0.82, 0.42, 0.3, 'flower'],
      [5.85, 0.0, 0.52, 0.27, 'heart'],
      [6.25, -0.45, 0.56, 0.32, 'star'],
      [6.55, 0.93, 0.5, 0.24, 'ring'],
      [6.9, -0.72, 0.2, 0.22, 'ring'],
      [7.2, 0.12, 0.2, 0.2, 'star'],
      [7.5, -0.18, 0.62, 0.3, 'willow']
    ],
    CROWN_UP = [
      [5.5, -0.6, 0.55, 0.34, 'flower'],
      [5.85, 0.5, 0.62, 0.34, 'heart'],
      [6.25, -0.1, 0.68, 0.36, 'star'],
      [6.55, 0.8, 0.45, 0.24, 'ring'],
      [6.9, -0.75, 0.3, 0.26, 'ring'],
      [7.2, 0.1, 0.42, 0.26, 'flower'],
      [7.5, -0.3, 0.5, 0.32, 'willow']
    ];
  const STEP = {
    // they hop in, one after the other
    in(dt) {
      onLoop();
      sit(dt);
      let last = true;
      riders.forEach((r, i) => {
        const was = r.in;
        if (r.runs) {
          // (her sister comes running first)
          last = false;
          const [x, z] = S.at(SPOTS.platform);
          if (run(r.f, x + 0.9, z + 0.2, dt, 4.2) || Math.hypot(r.f.x - x, r.f.z - z) < 1.3 || t > 6) {
            r.runs = false;
            r.late = t - 0.1 - i * 0.35;
            r.f.walking = false;
          }
          return;
        }
        r.in = clamp((t - (r.late || 0) - 0.1 - i * 0.35) / 0.65, 0, 1);
        if (r.in < 1) last = false;
        if (!was && r.in > 0) {
          r.from = [r.f.x, r.f.y || 0, r.f.z];
          sfx.hop();
        }
        if (!r.in || r.in >= 1) return;
        const e = ease(r.in),
          l = Math.hypot(d.x, d.z);
        r.f.x = mix(r.from[0], ox + p.x + (d.x / l) * SEAT[r.who], e);
        r.f.z = mix(r.from[2], oz + p.z + (d.z / l) * SEAT[r.who], e);
        r.f.floatY = r.f.y = mix(r.from[1], p.y + UP + SEATS.bench, r.in) + Math.sin(r.in * Math.PI) * 0.7;
        r.f.face = -1;
        r.f.view = 'side';
      });
      follow(dt);
      if (last) {
        sfx.bell?.();
        cheer();
        phase('round');
        v = 0;
      }
    },
    round(dt) {
      if (frozen) {
        s = frozen[0];
        onLoop();
        sit(dt);
        const [, yaw, span, rise, dx = 0, dy = 0.55, dz = 0] = frozen;
        aim(dt, [p.x + dx, p.y + dy, p.z + dz], yaw, span, rise, 20);
        return;
      }
      const was = s;
      v = T.speed(s, !again) * mix(0.12, 1, ease(t / 2.6));
      if (again) v = Math.min(v, 0.5 + Math.max(0, T.LEN - s) * 0.85);
      s += v * dt;
      if (!again && s >= T.sDip) {
        m = T.swing();
        s = m.s;
        phase('swing');
        farOn = true;
        star.visible = cloud.visible = true;
        sfx.chime();
      } else if (again && s >= T.LEN - 0.04) {
        s = 0;
        phase('out');
      }
      onLoop();
      turnWheels(dt);
      rattle(was);
      sit(dt);
      if (again && s > T.sTop + 1 && s < T.sTop + 9) up = 0.2;
      follow(dt);
      show(was);
      dust();
    },
    swing(dt) {
      const was = s,
        say = m.step(dt);
      s = m.s;
      v = m.v;
      // (a finger that stays down goes on pushing: a second finger is not felt while the first one rests there)
      held = hands ? held + dt : 0;
      if (held > 0.8) {
        held = 0;
        push();
      }
      if (say === 'help') {
        // (nobody tapped: the unicorn hops, and it helps)
        hop = 1;
        kick = 1;
        sfx.neigh();
      }
      onLoop();
      turnWheels(dt);
      rattle(was);
      sit(dt);
      showCloud(dt, 1);
      dust();
      if (say === 'top') {
        phase('top');
        sfx.chime();
      }
      // (nearly still and wide, over the dip and up to the last top: the first climb shows the star's glow, the next the star)
      aim(
        dt,
        [mix(-37.5, p.x, 0.6), mix(6.4, p.y + 0.9, 0.6), p.z],
        0,
        20,
        mix(0.21, 0.12, ease((m.goal - 0.4) / 0.6))
      );
    },
    // slow and quiet: she taps the star, or reaches for it by herself
    top(dt) {
      showCloud(dt, 1);
      s += (T.sTop - s) * Math.min(1, dt * 1.8);
      v = 0;
      onLoop();
      sit(dt);
      if (t > 4) {
        phase('take');
        given = 0;
        sfx.chime();
      }
      topView(dt);
    },
    // The biggest moment, one thing at a time: into her hands, and she looks at it (till 2.8); round the unicorn's neck (3.9); a quiet while
    // with only them, the star and mama; the sky fills (5.5 to 7.5); a breath; and down (9.8)
    take(dt) {
      showCloud(dt, 1);
      onLoop();
      sit(dt);
      const u = riders.find(r => r.who === 'uni'),
        her = [girl.x - ox, girl.y + 1.35, girl.z - oz + 0.12],
        neck = u ? neckOf(u.f) : her,
        a = ease(t / 1.1),
        b = ease((t - 2.8) / 1.1);
      girl.poseName = t < 3.3 ? 'up' : 'boot';
      if (t < 3.3) girl.floatY = girl.y -= 0.24;
      star.position.set(
        mix(mix(HANG[0], her[0], a), neck[0], b),
        mix(mix(HANG[1], her[1], a), neck[1], b) + Math.sin(b * Math.PI) * 0.35,
        mix(mix(HANG[2], her[2], a), neck[2], b)
      );
      star.scale.setScalar(mix(mix(1, 0.62, a), 0.26, b) * (given ? 1 + 0.12 * Math.sin(all * 5) : 1));
      halo.scale.setScalar(mix(1, 0.55, b));
      if (t > 3.9 && !given) {
        given = 1;
        S.starTo('worn');
        hop = 1;
        sfx.chime();
        S.confetti(ox + neck[0], neck[1], oz + neck[2], ['#ffe27a', '#ffffff'], 24, undefined, 2);
      }
      // (the sky full of them, round the castle and mama)
      const wasT = t - dt;
      (S.camera.aspect < 1 ? CROWN_UP : CROWN).forEach(([from, nx, ny, size, kind], i) => {
        if (wasT < from && t >= from) skyBurst(nx, ny, size, { kind, hue: i, sound: i % 2 === 0 });
      });
      if (t > 9.8) {
        phase('drop');
        s = 0;
        v = 0.5;
        wet = -1;
        turned = 0;
      }
      topView(dt);
    },
    drop(dt) {
      const wasT = t - dt,
        hit = x => wasT < x && t >= x;
      const [s1, v1] = T.drop(s, v, dt);
      s = s1;
      v = v1;
      onSide();
      if (wet < 0 && t > 0.9) up = 0.3;
      if (wet < 0 && t > 1.0 && !dropped) {
        dropped = true;
        sfx.whoosh();
        cheered = 0;
        cheer();
      }
      if (wet < 0) dust();
      // (they ride down under two of them, that open behind the rails: so far on from the top, that high)
      if (t - dt <= 0) topX = p.x;
      const overDrop = (on, y, back, size, o) =>
        fire.shoot([ox + topX + Math.sign(d.x) * on, y, oz + p.z - back], size, o);
      if (hit(1.15)) overDrop(8, 3.6, 7, 1.15, { kind: 'star', hue: 3, rise: 1.6 });
      if (hit(1.9)) overDrop(14, 1.75, 3, 1.1, { kind: 'flower', hue: 0, rise: 1.6 });
      if (wet < 0 && p.y < -0.2) {
        wet = all;
        it.userData.wheels.visible = false;
        setAdrift(p.x, p.z);
        sfx.splash(1.6);
        for (const [dx, n, h] of [
          [0, 46, 5],
          [-1.2, 30, 4],
          [0.8, 24, 3.4]
        ])
          S.confetti(ox + p.x + dx, WATER_Y + 0.1, oz + p.z + 0.4, ['#cfeaf0', '#ffffff', '#9fd3e0'], n, undefined, h);
      }
      // (first the splash itself; then, afloat and the camera at rest, a last few over the water and the fair)
      if (wet >= 0)
        [
          [1.8, -0.5, 0.2, 0.28, 'flower'],
          [2.5, 0.05, 0.42, 0.26, 'heart'],
          [3.2, -0.45, 0.4, 0.28, 'star']
        ].forEach(([from, nx, ny, size, kind], i) => {
          if (all - dt - wet < from && all - wet >= from) burst(nx, ny, size, { kind, hue: i, rise: 1.2 }, 1.25);
        });
      const since = wet < 0 ? 0 : all - wet,
        water = wet < 0 ? 0 : ease(since / 0.35),
        left = T.SLEN - s;
      turned = wet < 0 ? 0 : Math.max(turned, ease((7.5 - left) / 6.6));
      turnWheels(dt);
      if (wet > 0 && Math.floor(since * 2.5) !== Math.floor((since - dt) * 2.5) && since < 3)
        S.confetti(ox + p.x - d.x, WATER_Y + 0.1, oz + p.z - d.z, ['#cfeaf0', '#ffffff'], 6, undefined, 1.6);
      sit(dt, water);
      // (the star on its ribbon goes along, glowing, till they are in the water)
      const u = riders.find(r => r.who === 'uni');
      if (u && star.visible) {
        star.position.set(...neckOf(u.f));
        star.scale.setScalar(0.26 * (1 - ease((since - 1.5) / 1.5)) + 0.001);
      }
      cloud.visible = t < 2;
      // (afloat, the camera looks down at the water: then the islands come back)
      if (since > 1.4 && toy.alone) others(false);
      if (since < 0.6) splash.position.set(p.x, WATER_Y, p.z + 0.1);
      splashAt(wet < 0 ? -1 : since);
      if (wet < 0) aim(dt, [p.x + d.x * 1.3, p.y + 0.3 + d.y * 0.9, p.z], 0, 14.5, 0.24, 2.2);
      else {
        // (afloat: the fair with all its lamps behind them)
        const k = ease((since - 0.5) / 2);
        aim(
          dt,
          [p.x + 1.6 * k, 0.4, p.z],
          -0.5 * k * (1 - ease((3.5 - left) / 3)),
          mix(13.5, 16, k),
          mix(0.24, 0.38, k)
        );
      }
      if (left < 0.12 && since > 3) leave();
    },
    // (home again in the cart: they hop out)
    out(dt) {
      onLoop();
      let last = t > 0.6;
      riders.forEach((r, i) => {
        const k = clamp((t - 0.2 - i * 0.3) / 0.65, 0, 1),
          [x, z] = S.at(SPOTS.platform),
          to = [x + { girl: 0, uni: -0.9, zus: 1.0 }[r.who], z + { girl: 0, uni: 0.6, zus: 0.3 }[r.who]];
        if (k < 1) last = false;
        if (!k) return;
        if (r.in !== 0) {
          r.in = 0;
          r.from = [r.f.x, r.f.y, r.f.z];
          r.f.poseName = null;
          r.f.inBoat = false;
          r.f.lean = 0;
          sfx.hop();
        }
        const e = ease(k),
          g = S.heightAt(...to) ?? 0;
        r.f.x = mix(r.from[0], to[0], e);
        r.f.z = mix(r.from[2], to[1], e);
        r.f.floatY = r.f.y = mix(r.from[1], g, k) + Math.sin(k * Math.PI) * 0.7;
        r.f.view = 'front';
      });
      sit(dt);
      follow(dt);
      if (last) leave();
    }
  };
  let dropped = false,
    topX = 0; // (where the drop began)
  const topView = dt => {
    showMama(dt, true, ph === 'take' && given ? 0.5 + 0.5 * Math.sin(all * 4) : 0.2);
    // (low, against the sky)
    aim(dt, [p.x + 1.2, p.y + 1.95, p.z], 0, 11, 0.05, 1.5);
  };
  /** everybody and everything as it was before the ride */
  const release = () => {
    const afloat = ph === 'drop';
    ph = null;
    splash.visible = false;
    hands = false;
    it.visible = false;
    it.userData.wheels.visible = true;
    star.visible = cloud.visible = false;
    others();
    for (const r of riders) {
      r.f.floatY = undefined;
      r.f.lean = 0;
      r.f.poseName = null;
      r.f.inBoat = false;
      r.f.finger = r.was;
      r.f.busy = false;
      if (afloat) r.f.y = 0;
    }
    riders = [];
  };
  const leave = () => {
    const afloat = ph === 'drop',
      f = over;
    release();
    S.stopPlay();
    over = null;
    f?.();
    if (!afloat && mine(S, me)) home(S, me, 1);
  };

  fair.parts.ride = {
    boat,
    cart,
    on: () => ph !== null,
    go(then, more = false) {
      if (ph) return false;
      hull();
      over = then;
      again = more;
      it = again ? cart : boat;
      S.play(toy);
      const z = S.zus();
      if (z) come(S, me, [girl.x + 0.9, girl.z + 0.2]);
      riders = [
        { who: 'girl', f: girl },
        ...(S.uni && !S.uni.away ? [{ who: 'uni', f: S.uni }] : []),
        ...(z ? [{ who: 'zus', f: z, runs: Math.hypot(z.x - girl.x, z.z - girl.z) > 2.6 }] : [])
      ];
      for (const r of riders) {
        // (carried, so faster than she walks: watch.js)
        r.was = r.f.finger;
        r.f.finger = true;
        r.f.busy = true;
        r.f.walking = false;
        r.f.floatY = r.f.y;
        r.in = 0;
        // (the two drawings with her hair flying, made while they still get in)
        if (r.who !== 'uni') for (const q of ['zoef0', 'zoef1', 'up']) r.f.prime?.(0, q);
      }
      s = v = kick = hop = up = all = cheered = given = pushes = 0;
      wet = -1;
      turned = 0;
      hands = dropped = false;
      it.visible = true;
      it.userData.wheels.visible = true;
      // (from the garden she has seen it up there: it stays in sight, there they go)
      star.visible = cloud.visible = !again;
      // (up there only the castle, far away; in the cart, later, the islands are simply there)
      others(again ? undefined : true);
      star.position.set(...HANG);
      star.scale.setScalar(1);
      halo.scale.setScalar(1);
      apart = 1;
      showCloud(0, 1);
      Object.assign(cam, { yaw: 0, span: 10.5, rise: 0.32, off: [0, 0, 0], was: null, ph: 'in' });
      phase('in');
      onLoop();
      follow(0);
      return true;
    }
  };
  let down = null,
    nudge = 0,
    flare = 0; // (the star flares up softly, twice)
  Object.assign(fair.parts.ride, {
    star: HANG,
    nudge: q => (nudge = q),
    twinkle: () => (flare = 1),
    /** from the station back along the rails to the top: 0 to 1, in the set's measure */
    back: k => T.loop.getPointAt(mix(1, T.sTop / T.LEN, k)).toArray()
  });
  return {
    step({ dt }) {
      hull();
      // (broken off from outside, by a jump in the story book or a new round)
      if (ph && S.playing() !== toy) {
        release();
        over = null;
      }
      stepAdrift(dt);
      fire.step(dt);
      stepFar();
      const eve = S.eve();
      bulbMat.color.lerpColors(DAY, LIT, eve);
      haloMat.opacity = 0.75 * eve;
      if (star.visible) star.rotation.z = Math.sin(performance.now() / 700) * 0.12;
      if (ph !== 'top' && ph !== 'take') showMama(dt, false, 0);
      if (!ph) {
        // (as long as they do not have it the star hangs over the top of the rails)
        star.visible = cloud.visible = fair.past('ribbon') && !fair.past('done');
        if (star.visible) {
          star.position.set(...HANG);
          flare = Math.max(0, flare - dt / 2.2);
          const b = Math.sin(flare * Math.PI * 2) ** 2;
          star.scale.setScalar(1 + 0.22 * b);
          halo.scale.setScalar(1 + 0.12 * b);
          if (flare && Math.floor(flare * 14) !== Math.floor((flare + dt / 2.2) * 14)) {
            const a = flare * 40;
            fire.dust(
              [ox + HANG[0] + Math.cos(a) * 1.3, HANG[1] + Math.sin(a) * 1.1, oz + HANG[2] + 0.3],
              Math.floor(flare * 14)
            );
          }
          apart = 1;
          showCloud(dt, 1);
        }
        // (waiting at the station; it can roll a little to and fro there: `nudge`)
        for (const w of boat.userData.wheels.children) w.rotation.z -= (nudge - s) / 0.2;
        s = nudge;
        onLoop();
        for (const g of [boat, cart]) {
          g.position.set(p.x, p.y + UP, p.z);
          g.rotation.set(0, Math.atan2(-d.z, d.x), Math.atan2(d.y, Math.hypot(d.x, d.z)));
        }
      }
      // the rails on the wall go down with it, as far as it is, out of the picture, while she is north of it and not on them
      const [, lz] = S.at([0, LINES.wall.z + 0.1]),
        sink = !ph && S.where() === 'regenboog' && girl.z < lz && !S.flying() ? (fair.parts.bell?.sunk() ?? 1) : 0;
      down = down === null ? sink : down + (sink - down) * Math.min(1, dt * (sink ? 14 : 4));
      for (const g of [south, southW]) {
        g.position.y = -8 * down;
        if (down > 0.98) g.visible = false;
      }
      roundL.visible = !fair.white();
      southL.visible = !fair.white() && down < 0.98;
      southL.position.y = -8 * down;
    },
    toys: {
      achtbaan: {
        toy,
        state: () => ({
          ph,
          t: +t.toFixed(1),
          s: +s.toFixed(1),
          v: +v.toFixed(1),
          goal: m ? +m.goal.toFixed(2) : 0,
          y: +p.y.toFixed(1),
          len: +T.LEN.toFixed(0),
          dip: +T.sDip.toFixed(0),
          top: +T.sTop.toFixed(0),
          tops: TOPS
        }),
        push,
        // (for a test: at once to just before the last hill but one)
        skip: () => ph === 'round' && ((s = T.sHill - 9), true),
        // (to look for a view: it stands still at `at` steps along the loop, seen [turned, how wide, how high, dx, dy, dz])
        still: (at, ...view) => ph === 'round' && ((frozen = [at, ...view]), true)
      }
    }
  };
}
