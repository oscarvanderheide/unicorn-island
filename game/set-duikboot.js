// The submarine islet (Oscar, 2026-12-01: "an island where we can enter a submarine thats at a jetty in the water. when we
// enter we go down in some sort of 2d sideview (like when diving)"). A bonus out at sea between the village and the beach,
// reached only by the flying unicorn. One idea: a little rocky harbour where a round yellow submarine waits at its jetty
// (docs/islands/duikboot.md).
//   the submarine  side-on along the jetty's end, bobbing. A tap: she walks out along the jetty, her sister comes running,
//                  and in they go (the boarding, below)
//   the walrus     the submarine's captain, in a navy cap, at the jetty's end. A tap: he tips his cap
//   the hut        his hut of tarred planks on the rise at the back, a round window, lobster pots by its side
//   the light      a red-and-white harbour light on the east point; at night it shines (a tap: it flashes)
//   its own plants sea thrift (pink pompoms) in two patches, blue-grey sea kale by the hut; grey boulders with barnacles
// The boarding, a film in beats (Claude's pitch, which Oscar liked: "the sub part also sounds nice"):
//   1 the jetty    the walrus tips his cap, hops onto the deck and spins the wheel on the tower's round door: it opens
//   2 aboard       she, her unicorn and her sister hop onto the deck and go in by the tower; the walrus last
//   3 the door     close on the door as it swings shut and its wheel spins round by itself
//   4 down         the propeller turns, bubbles boil up round it, it settles lower; the picture dips, and the deep sea
//                  (set-diepzee.js) begins with the camera half above and half below the water
// Home again (from the deep): the submarine bobs up out of the waves at its jetty, the door opens, and out they come.
import {
  THREE,
  paper,
  slab,
  card,
  blob,
  ribbon,
  edgeMat,
  whiteEdge,
  sunPts,
  circlePts,
  inPoly,
  WATER_Y
} from './kit.js';
import { makeSub, DOOR, haul } from './sub.js';
import { gift, TAIL } from './gear.js';
import { SEA } from './zee.js';
import { come } from './sister.js';

const H = 0,
  SHORE = -0.32,
  DECK = -0.12,
  J = -1.3, // the jetty's middle, east to west
  JEND = 9.4, // where it ends, out to sea
  SX = J + 3.42, // where the submarine lies: its middle
  SZ = 8.5,
  SY = WATER_Y - 0.5; // its keel, afloat

export const DUIKBOOT_LAND = () => ({
  RIM: blob(0, 0, 7.6, 5.6, 1201, 64, 0.05),
  LAND: blob(0, -0.1, 6.9, 4.9, 1202, 64, 0.05)
});

export default {
  name: 'duikboot',
  build(S) {
    const root = S.root,
      { girl, uni, sfx } = S,
      [ox, oz] = S.at([0, 0]),
      W = ([x, z]) => [x + ox, z + oz],
      P = c => paper(c),
      put = (m, x, y, z) => {
        m.position.set(x, y, z);
        root.add(m);
        return m;
      };
    const { RIM: RIM0, LAND: LAND0 } = DUIKBOOT_LAND();

    /* ---------------- the jetty's notch: cut out of the shore as wide as the planks, a step deep (islands/README.md) ---------------- */
    const NOTCHES = [{ c: [J, 3.6], u: [0, 1], half: 0.62, wood: '#8a7663', path: 0.85 }];
    // where the line c + n s + u t leaves the polygon outward: [t, edge, point], or null (as in set-wei.js)
    const leave = (Pl, c, u, n, sv) => {
      let best = null;
      for (let i = 0; i < Pl.length; i++) {
        const [ax, az] = Pl[i],
          [bx, bz] = Pl[(i + 1) % Pl.length],
          px = c[0] + n[0] * sv,
          pz = c[1] + n[1] * sv,
          ex = bx - ax,
          ez = bz - az,
          den = u[0] * ez - u[1] * ex;
        if (Math.abs(den) < 1e-9) continue;
        const t = ((ax - px) * ez - (az - pz) * ex) / den,
          q = ((ax - px) * u[1] - (az - pz) * u[0]) / den;
        if (q < 0 || q > 1 || t < 0) continue;
        if (!best || t > best.t) best = { t, i, q, pt: [px + u[0] * t, pz + u[1] * t] };
      }
      return best;
    };
    const notch = (Pl, N) => {
      const u = N.u,
        n = [-u[1], u[0]],
        A = leave(Pl, N.c, u, n, -N.half),
        B = leave(Pl, N.c, u, n, N.half);
      if (!A || !B) return Pl;
      const inner = sv => [N.c[0] + n[0] * sv + u[0] * N.tIn, N.c[1] + n[1] * sv + u[1] * N.tIn];
      A.inner = inner(-N.half);
      B.inner = inner(N.half);
      const L = Pl.length,
        fwd = (B.i - A.i + L) % L,
        back = (A.i - B.i + L) % L;
      let [f, g] = fwd < back || (fwd === 0 && A.q < B.q) ? [A, B] : [B, A];
      if (f.i === g.i && f.q > g.q) [f, g] = [g, f];
      const out = [f.pt, f.inner, g.inner, g.pt],
        m = f.i === g.i ? L : (f.i - g.i + L) % L;
      for (let k = 0; k < m; k++) out.push(Pl[(g.i + 1 + k) % L]);
      return out;
    };
    for (const N of NOTCHES) {
      const n = [-N.u[1], N.u[0]],
        ts = [-N.half, N.half].map(sv => leave(LAND0, N.c, N.u, n, sv).t);
      N.tIn = Math.min(...ts) - 1.0;
      N.end = [N.c[0] + N.u[0] * (N.tIn - 0.02), N.c[1] + N.u[1] * (N.tIn - 0.02)];
    }
    const RIM = NOTCHES.reduce(notch, RIM0),
      LAND = NOTCHES.reduce(notch, LAND0);
    const N0 = NOTCHES[0],
      at0 = (t, sv) => [N0.c[0] + N0.u[0] * t + -N0.u[1] * sv, N0.c[1] + N0.u[1] * t + N0.u[0] * sv];

    /* ---------------- the land: grey rock round the shore, shingle on top, a low turf rise at the back ---------------- */
    root.add(slab(RIM, SHORE, 0.6, P('#9aa3ad'), P('#868f9a')));
    root.add(slab(LAND, H, 0.32, P('#ddd5c4'), P('#c7bda8')));
    S.sea({ land: [RIM], x0: -16, x1: 16, z0: -13, z1: 15, deep: [120, 100, 0, 0], fine: 1.8 });
    S.floor(H, LAND);
    S.floor(SHORE, RIM, 0.22).tread = 'sand';
    const RISE = blob(-2.1, -2.7, 3.7, 1.75, 1203, 40, 0.06),
      RH = 0.22;
    root.add(slab(RISE, H + RH, RH, P('#a9b98a'), P('#93a576')));
    S.floor(H + RH, RISE);
    // the notch's two treads, of the jetty's own wood, up from the planks to the shingle
    [
      [N0.tIn - 0.05, N0.tIn + 0.3, H],
      [N0.tIn + 0.3, N0.tIn + 0.6, H - 0.06]
    ].forEach(([t0, t1, h]) => {
      const w = N0.half - 0.03,
        pts = [at0(t0, -w), at0(t1, -w), at0(t1, w), at0(t0, w)];
      root.add(slab(pts, h, h + 0.6, P(N0.wood), edgeMat));
      S.floor(h, pts).tread = 'wood';
    });

    /* ---------------- the jetty: dark tarred planks on posts, out south past the submarine ---------------- */
    const J0 = N0.tIn + 0.6; // (the deck begins at the lower tread)
    S.floor(DECK, [
      [J - 0.62, J0],
      [J + 0.62, J0],
      [J + 0.62, JEND],
      [J - 0.62, JEND]
    ]).tread = 'wood';
    for (let z = J0; z < JEND - 0.05; z += 0.32)
      root.add(
        slab(
          [
            [J - 0.66, z],
            [J + 0.66, z],
            [J + 0.66, z + 0.28],
            [J - 0.66, z + 0.28]
          ],
          DECK,
          0.06,
          P(Math.round(z / 0.32) % 3 ? '#8a7663' : '#7d6a58'),
          edgeMat
        )
      );
    for (const z of [J0 + 0.9, (J0 + JEND) / 2 + 0.4, JEND - 0.15])
      for (const s of [-0.62, 0.62]) {
        const m = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.9, 0.14), P('#5f5248'));
        m.castShadow = m.receiveShadow = true;
        m.position.set(J + s, DECK - 0.55, z);
        root.add(m);
      }
    // a bollard at the end with the submarine's rope round it, and a life ring on the last post
    {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.26, 10), P('#4b3d3d'));
      b.position.set(J + 0.42, DECK + 0.13, JEND - 0.5);
      root.add(b);
      const ring = card(circlePts(0.22, 3, 24), 0.06, P('#e98f8f'), edgeMat, [circlePts(0.12, 4, 18).reverse()]);
      put(ring, J - 0.62, DECK + 0.28, JEND - 0.05);
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * Math.PI * 2 + 0.4,
          st = card(
            [
              [-0.05, -0.04],
              [0.05, -0.04],
              [0.05, 0.04],
              [-0.05, 0.04]
            ],
            0.02,
            P('#fcf8f1')
          );
        st.rotation.z = a;
        put(st, J - 0.62 + Math.cos(a) * 0.17, DECK + 0.28 + Math.sin(a) * 0.17, JEND + 0.02);
      }
    }
    // the way of trodden shingle: as wide as the planks at the notch, narrowing, up to the landing; a branch to the hut
    const lay = (pts, k) => root.add(slab(pts, H + 0.012 + k * 0.003, 0.012 + k * 0.003, P('#cbc2ad'), whiteEdge));
    {
      const side = [];
      for (let k = 0; k <= 8; k++) {
        const f = k / 8,
          e = f * f * (3 - 2 * f);
        side.push([N0.tIn - 0.02 - f * 1.3, N0.half - 0.03 + (N0.path / 2 - (N0.half - 0.03)) * e]);
      }
      lay([...side.map(([t, h]) => at0(t, h)), ...side.reverse().map(([t, h]) => at0(t, -h))], 0);
    }
    const LANDING = blob(2.6, 1.9, 1.5, 1.0, 1204, 30, 0.06);
    lay(LANDING, 0);
    lay(
      ribbon(
        [
          [J, N0.end[1] - 1.0],
          [J + 0.6, 1.4],
          [1.2, 1.5],
          [2.0, 1.8]
        ],
        0.85,
        1205
      ),
      1
    );
    lay(
      ribbon(
        [
          [J - 0.1, 1.5],
          [-2.3, 0.3],
          [-2.8, -1.3]
        ],
        0.7,
        1206
      ),
      2
    );

    /* ---------------- the walrus's hut on the rise: tarred planks, a round window, a red door ---------------- */
    const HX = -2.8,
      HZ = -2.9,
      hut = new THREE.Group();
    hut.position.set(HX, H + RH, HZ);
    hut.userData.live = true;
    root.add(hut);
    {
      const front = [
        [-1.1, 0],
        [1.1, 0],
        [1.1, 1.25],
        [0, 1.95],
        [-1.1, 1.25]
      ];
      const win = [
        circlePts(0.22, 5, 20)
          .map(([x, y]) => [x + 0.55, y + 0.95])
          .reverse()
      ];
      const add = (m, z) => {
        m.position.z = z;
        hut.add(m);
        return m;
      };
      add(card(front, 0.08, P('#5f5a66'), edgeMat, win), 0);
      add(card(front, 0.08, P('#4f4a58'), edgeMat), -1.3);
      for (let y = 0.2; y < 1.25; y += 0.26)
        add(
          card(
            [
              [-1.1, y],
              [1.1, y],
              [1.1, y + 0.02],
              [-1.1, y + 0.02]
            ],
            0.01,
            P('#4b4552')
          ),
          0.085
        );
      add(
        card(
          [
            [-1.35, 1.12],
            [0, 2.12],
            [1.35, 1.12],
            [1.35, 1.32],
            [0, 2.3],
            [-1.35, 1.32]
          ],
          0.12,
          P('#c25e52'),
          edgeMat
        ),
        0.05
      );
      add(
        card(
          [
            [-0.62, 0],
            [-0.08, 0],
            [-0.08, 0.95],
            [-0.35, 1.08],
            [-0.62, 0.95]
          ],
          0.03,
          P('#d8574f'),
          edgeMat
        ),
        0.09
      );
      add(
        card(
          circlePts(0.29, 6, 20),
          0.03,
          P('#c79a66'),
          edgeMat,
          win.map(h => h.map(([x, y]) => [x - 0.55, y - 0.95]))
        ),
        0.09
      ).position.set(0.55, 0.95, 0.09);
      const glass = add(
        new THREE.Mesh(
          new THREE.CircleGeometry(0.22, 20),
          new THREE.MeshBasicMaterial({ color: '#3d3656', fog: false })
        ),
        -0.2
      );
      glass.position.set(0.55, 0.95, -0.2);
      hut.userData.glass = glass;
      // the chimney and the lobster pots stacked by its side
      add(
        card(
          [
            [0.45, 1.5],
            [0.75, 1.5],
            [0.75, 2.2],
            [0.45, 2.2]
          ],
          0.1,
          P('#8f8aa0')
        ),
        -0.6
      );
      for (const [x, y, s] of [
        [1.55, 0, 1],
        [2.15, 0, 1],
        [1.85, 0.5, 0.9]
      ]) {
        const pot = card(
          [
            [-0.28 * s, 0],
            [0.28 * s, 0],
            [0.24 * s, 0.44 * s],
            [-0.24 * s, 0.44 * s]
          ],
          0.24,
          P('#c9a878'),
          edgeMat
        );
        pot.position.set(x, y, 0.1);
        hut.add(pot);
        for (const k of [0.15, 0.3])
          add(
            card(
              [
                [-0.27 * s, k * s],
                [0.27 * s, k * s],
                [0.27 * s, k * s + 0.025],
                [-0.27 * s, k * s + 0.025]
              ],
              0.01,
              P('#8d6a48')
            ),
            0.36
          ).position.set(x, y, 0.36);
      }
    }
    S.wall(HX + 0.35, HZ - 0.6, 1.95, 0.75);

    /* ---------------- the harbour light on the east point ---------------- */
    const LX = 5.6,
      LZ = -0.9,
      beacon = new THREE.Group();
    beacon.position.set(LX, H, LZ);
    beacon.userData.live = true;
    root.add(beacon);
    for (let k = 0; k < 5; k++) {
      const y0 = k * 0.32,
        y1 = y0 + 0.32,
        w0 = 0.34 - k * 0.035,
        w1 = 0.34 - (k + 1) * 0.035,
        m = card(
          [
            [-w0, y0],
            [w0, y0],
            [w1, y1],
            [-w1, y1]
          ],
          0.12,
          P(k % 2 ? '#fcf8f1' : '#d8574f'),
          edgeMat
        );
      beacon.add(m);
    }
    const lightMat = new THREE.MeshBasicMaterial({ color: '#f6e7ad', fog: false });
    {
      const cage = card(
        [
          [-0.2, 1.6],
          [0.2, 1.6],
          [0.2, 1.95],
          [0, 2.12],
          [-0.2, 1.95]
        ],
        0.1,
        P('#4b3d3d'),
        edgeMat,
        [
          [
            [-0.13, 1.66],
            [-0.13, 1.92],
            [0.13, 1.92],
            [0.13, 1.66]
          ]
        ]
      );
      beacon.add(cage);
      const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.26), lightMat);
      glow.position.set(0, 1.79, 0.04);
      beacon.add(glow);
    }
    S.solid({ x: LX, z: LZ, r: 0.45 });
    let flash = 0;
    S.tap(
      beacon,
      () => {
        flash = 1.2;
        sfx.chime();
        S.confetti(ox + LX, 2.0, oz + LZ + 0.2, ['#fff3c4', '#f6e7ad'], 8, S.starGeo, 1.4);
      },
      'haventorentje'
    );

    /* ---------------- its own plants: sea thrift in two patches, sea kale by the hut; grey boulders ---------------- */
    const thrift = (x, z, h, i) => {
      const g = new THREE.Group();
      g.position.set(x, inPoly(RISE, x, z) ? H + RH : H, z);
      for (let k = 0; k < 3; k++) {
        const lean = (k - 1) * 0.12;
        g.add(
          card(
            [
              [-0.008 + lean * 0, 0],
              [0.008, 0],
              [0.008 + lean * h, h],
              [-0.008 + lean * h, h]
            ],
            0.01,
            P('#8fa38a')
          )
        );
        const head = card(sunPts(0.07, 9), 0.03, P(i % 3 ? '#f4a6c4' : '#e98fb0'));
        head.position.set(lean * h, h, 0.01);
        g.add(head);
      }
      g.add(
        card(
          circlePts(0.14, i, 12).map(([px, py]) => [px, Math.abs(py) * 0.6]),
          0.02,
          P('#7f9a6e')
        )
      );
      root.add(g);
    };
    for (const [cx, cz, n, seed] of [
      [-5.0, -0.6, 8, 1],
      [0.4, -2.1, 7, 2]
    ])
      for (let i = 0; i < n; i++) {
        const a = i * 2.4 + seed,
          r = 0.22 + (i % 4) * 0.24;
        thrift(cx + Math.cos(a) * r * 1.3, cz + Math.sin(a) * r * 0.8, 0.22 + ((i * 7) % 5) * 0.03, i);
      }
    for (let i = 0; i < 5; i++) {
      const x = -0.4 + (i % 3) * 0.42 - 0.4,
        z = -4.1 + Math.floor(i / 3) * 0.35,
        leaf = card(
          [
            [0, 0],
            [0.22, 0.12],
            [0.3, 0.34],
            [0.12, 0.3],
            [0.02, 0.16]
          ],
          0.02,
          P(i % 2 ? '#9fb2b8' : '#8aa0a8'),
          edgeMat
        );
      leaf.scale.x = i % 2 ? 1 : -1;
      put(leaf, x, H + RH, z);
    }
    for (const [x, z, rx, ry, seed] of [
      [-6.0, 1.8, 0.7, 0.45, 1],
      [6.1, 1.6, 0.6, 0.4, 2],
      [-5.4, -2.6, 0.9, 0.62, 3],
      [3.4, 3.7, 0.5, 0.3, 4]
    ]) {
      const pts = [];
      for (let i = 0; i <= 20; i++) {
        const a = (Math.PI * i) / 20;
        pts.push([Math.cos(a) * rx, Math.sin(a) * ry * (1 + Math.sin(i * 1.7 + seed) * 0.07)]);
      }
      put(card(pts, 0.4, P('#7d8794'), edgeMat), x, H, z);
      for (let k = 0; k < 4; k++)
        put(
          card(circlePts(0.035, k + seed, 8), 0.01, P('#eae3d2')),
          x - rx * 0.4 + k * rx * 0.25,
          H + ry * (0.3 + (k % 2) * 0.25),
          z + 0.21
        );
      S.solid({ x, z, r: rx * 0.8 });
    }

    /* ---------------- the submarine at its mooring, and its captain ---------------- */
    const sub = makeSub(S);
    sub.g.position.set(SX, SY, SZ);
    root.add(sub.g);
    // (solid: with her mermaid tail she can swim up to it, and not through it)
    // (the one under its tower is where the crew climbs down inside: they may stand in that one)
    for (let x = SX - 1.9; x <= SX + 1.75; x += 0.9)
      S.solid({
        x,
        z: SZ - 0.25,
        r: 0.55,
        ...(Math.abs(x - SX) < 0.45 ? { of: ['girl', 'unicorn', 'zus', 'walrus'] } : {})
      });
    const walrus = S.figure('walrus', SEA.walrus);
    // the chest the claw brought up from the wreck (sub.js haul): the walrus carries it out and opens it on the jetty, and
    // the mermaid tail in it flies up to her (gear.js gift)
    const kist = S.figure('kist', SEA.chest);
    kist.g.visible = false;
    const giveTail = gift(S, 'zeemeerminstaart', TAIL);
    const KIST = [J + 0.42, JEND - 1.15];
    const WX = J - 0.32,
      WZ = JEND - 0.3;
    walrus.x = ox + WX;
    walrus.z = oz + WZ;
    walrus.face = 1;
    // a tap: he drums on his belly, and fish come up out of the water on the beat: one, then two, then three with a roll of
    // the drum, and he is done with both flippers out (docs/characters-plan.md, section 7). Never while the submarine goes
    const BEAT = 0.36,
      fish = [
        [J - 1.55, JEND - 0.15],
        [J - 2.3, JEND + 0.35],
        [J - 1.35, JEND + 0.8]
      ].map(([x, z], i) => {
        const f = S.figure('trommelvis' + (i + 1), { ...(i % 2 ? SEA.fishB : SEA.fishA), size: 0.4 });
        f.thing = true;
        f.x = ox + x;
        f.z = oz + z;
        f.x0 = f.x;
        f.g.visible = false;
        return f;
      });
    let drum = -1,
      songs = 0,
      drumSong = 1,
      idle = 0;
    walrus.onTap = () => {
      if (mode || drum >= 0 || S.playing()) return;
      drum = 0;
      sfx.walrus();
      drumSong = 1 + (songs++ % 3);
    };
    const drumStep = dt => {
      if (mode) drum = -1;
      if (drum < 0) {
        for (const f of fish) f.g.visible = false;
        if ((idle += dt) > 25) songs = 0;
        return 0;
      }
      idle = 0;
      const was = drum,
        beats = 4 + drumSong * 2,
        end = beats * BEAT;
      drum += dt;
      const b = Math.floor(drum / BEAT);
      if (b < beats && (b !== Math.floor(was / BEAT) || !was)) {
        sfx.thud(b % 2 ? 0.35 : 0.6);
        if (b % 4 === 0) sfx.blub();
      }
      // (each fish a beat later than the one before it: up, over and in again)
      fish.forEach((f, i) => {
        const u = drum / BEAT - 1 - i,
          n = Math.floor(u / 3),
          k = (u / 3 - n) * 1.25,
          on = i < drumSong && n >= 0 && k < 1 && (n + 1) * 3 + i <= beats + 1;
        f.g.visible = on;
        if (!on) return;
        f.face = n % 2 ? -1 : 1;
        f.x = f.x0 + (k - 0.5) * 0.7 * f.face;
        f.floatY = f.y = -0.75 + Math.sin(k * Math.PI) * (1.35 + 0.2 * i);
        f.lean = (k - 0.5) * 2.2 * f.face;
        const d = (dt / BEAT / 3) * 1.25;
        if (k - d < 0.12 && k >= 0.12) S.confetti(f.x, -0.45, f.z, ['#cfe9f0', '#ffffff'], 5, undefined, 1.2);
        if (k - d < 0.9 && k >= 0.9) sfx.splash(0.35);
      });
      if (was < end && drum >= end) sfx.hoho();
      if (drum > end + 1.3) drum = -1;
      return drum < 0 ? 0 : drum < end ? (b % 2 ? 4 : 3) : 5;
    };
    // a little plank from the jetty's edge to the submarine's deck
    const plank = card(
      [
        [0, -0.03],
        [0.62, -0.03],
        [0.62, 0.03],
        [0, 0.03]
      ],
      0.42,
      P('#a08a72'),
      edgeMat
    );
    plank.rotation.z = Math.atan2(SY + 1.54 - DECK, 0.62) * 0.9;
    put(plank, J + 0.6, DECK + 0.02, SZ - 0.45);

    /* ---------------- the films ---------------- */
    let mode = null,
      beat = '',
      t = 0,
      sy = 0, // how far under the submarine is (0 afloat)
      boards = 0,
      homes = 0;
    const deckY = () => SY - sy + 1.54; // the top of its hull, where they walk
    const z = () => (S.zus().out ? S.zus() : null);
    const shotOf = o => ({ fx: 1, fz: 1, fy: 0, lag: 1, dof: 0.35, range: 4, yaw: 0, min: 2, ...o });
    const setBeat = (b, sh) => {
      beat = b;
      t = 0;
      if (sh) {
        film.shot = shotOf(sh);
        S.cut('film: the submarine, a new beat');
      }
    };
    /** put f at the world's (x, y, z), y the height of its feet */
    const stand = (f, x, y, zz) => {
      f.x = ox + x;
      f.z = oz + zz;
      f.lift = y - (f.y || 0);
    };
    // aboard: from the jetty's end (k 0) onto the deck (a hop), along it to the tower (k 1), and down into it (k 1..1.4)
    const board = (f, k) => {
      if (k <= 0) return;
      const x0 = J + 0.3,
        x1 = SX - 1.7,
        x2 = SX + 0.1,
        zz = SZ - 0.25;
      f.view = 'side';
      f.face = 1;
      f.lean = 0;
      if (k < 0.25) {
        const e = k / 0.25;
        stand(f, x0 + (x1 - x0) * e, DECK + (deckY() - DECK) * e + Math.sin(e * Math.PI) * 0.5, SZ + 0.3 - 0.55 * e);
        f.walking = false;
      } else if (k < 1) {
        const e = (k - 0.25) / 0.75;
        stand(f, x1 + (x2 - x1) * e, deckY(), zz);
        f.walking = true;
      } else {
        stand(f, x2, deckY() - Math.min(1.6, (k - 1) * 4), zz);
        f.walking = false;
      }
    };
    /** one step of a walk along the jetty towards (x, z) (the islet's measure); true once there */
    const stepTo = (f, x, zz, dt, v = 1.6) => {
      const dx = ox + x - f.x,
        dz = oz + zz - f.z,
        d = Math.hypot(dx, dz);
      if (d < 0.03) {
        f.walking = false;
        return true;
      }
      const st = Math.min(d, v * dt);
      f.x += (dx / d) * st;
      f.z += (dz / d) * st;
      f.walking = true;
      f.view = Math.abs(dx) > Math.abs(dz) * 0.6 ? 'side' : dz > 0 ? 'front' : 'back';
      if (Math.abs(dx) > 0.02) f.face = Math.sign(dx);
      return false;
    };
    // where each waits on the jetty for her turn to go aboard: one behind the other, none in front of another
    const UNI_WAIT = [J - 0.2, JEND - 1.7],
      SIS_WAIT = [J + 0.3, JEND - 2.6],
      HOP = [J + 0.3, SZ + 0.3]; // (where the hop onto the deck starts: board's k 0)
    // aboard one after the other: each walks to the jetty's end once the one before her is on the deck, and goes
    let line = [],
      allIn = -1;
    const lineStep = dt => {
      let prev = null;
      for (const q of line) {
        if (q.c < 0) {
          const go = prev ? prev.c > prev.dur * 0.4 : true;
          if (go && stepTo(q.f, HOP[0], HOP[1], dt)) q.c = 0;
          else if (!go && q.wait) stepTo(q.f, q.wait[0], q.wait[1], dt);
        } else {
          q.c += dt;
          board(q.f, q.c / q.dur);
        }
        prev = q;
      }
      if (allIn < 0 && line.every(q => q.c >= q.dur * 1.4)) allIn = t;
    };
    const film = {
      cinema: true,
      look: W([SX - 1, SZ - 1]),
      rate: 1.3,
      shot: null,
      step(dt) {
        t += dt;
        const zz = z();
        uni.busy = true;
        if (mode === 'board') {
          if (beat === 'come') {
            // her sister runs out to the jetty's end; she waits there, looking at the submarine
            girl.view = 'side';
            girl.face = 1;
            girl.walking = false;
            const tx = ox + SIS_WAIT[0],
              tz = oz + SIS_WAIT[1];
            const uniThere = stepTo(uni, UNI_WAIT[0], UNI_WAIT[1], dt);
            let there = !zz;
            if (zz) {
              const dx = tx - zz.x,
                dz = tz - zz.z,
                d = Math.hypot(dx, dz);
              there = d < 0.2;
              if (!there) {
                const st = Math.min(d, 2.6 * dt);
                zz.x += (dx / d) * st;
                zz.z += (dz / d) * st;
                zz.walking = true;
                zz.view = Math.abs(dx) > Math.abs(dz) * 0.6 ? 'side' : dz > 0 ? 'front' : 'back';
                zz.face = Math.sign(dx) || 1;
              }
            }
            // (a long wait at most, should she be held up)
            if ((there && uniThere) || t > 10) {
              if (zz) zz.walking = false;
              uni.walking = false;
              setBeat('jetty', { span: 8.5, tall: 6.5, ly: -0.1, rise: 0.1, riseTall: 0.16 });
            }
          } else if (beat === 'jetty') {
            film.look = W([SX - 1.2, SZ - 0.2]);
            // he tips his cap; hops onto the deck; spins the wheel, and the door swings open
            walrus.setFrame(t < 0.9 ? 1 : t > 1.7 && t < 2.8 ? 2 : 0);
            if (t > 0.1 && t - dt <= 0.1) sfx.hoho();
            if (t > 0.9 && t < 1.5) {
              const e = (t - 0.9) / 0.6;
              stand(
                walrus,
                WX + (SX - 0.7 - WX) * e,
                DECK + (deckY() - DECK) * e + Math.sin(e * Math.PI) * 0.5,
                WZ + (SZ + 0.08 - WZ) * e
              );
            } else if (t >= 1.5) stand(walrus, SX - 0.7, deckY(), SZ + 0.08);
            if (t > 1.5 && t - dt <= 1.5) sfx.thud();
            if (t > 1.7) {
              sub.turn(Math.min(1, (t - 1.7) / 0.9) * Math.PI * 3);
              sub.open(Math.max(0, Math.min(1, (t - 2.3) / 0.5)));
            }
            if (t > 1.7 && t - dt <= 1.7) sfx.whirr();
            if (t > 2.6 && t - dt <= 2.6) sfx.clang();
            if (t > 2.9) {
              setBeat('aboard');
              line = [
                { f: girl, dur: 1.8, c: -1 },
                { f: uni, dur: 1.6, c: -1, wait: UNI_WAIT },
                ...(zz ? [{ f: zz, dur: 1.8, c: -1, wait: SIS_WAIT }] : [])
              ];
              allIn = -1;
            }
          } else if (beat === 'aboard') {
            // in they go: she, her unicorn, her sister, and the walrus last
            lineStep(dt);
            const w = allIn < 0 ? -1 : t - allIn - 0.2;
            if (w > 0) {
              const e = Math.min(1, w / 0.5);
              stand(
                walrus,
                SX - 0.7 + 0.8 * e,
                deckY() - (w > 0.5 ? Math.min(1.6, (w - 0.5) * 4) : 0),
                SZ + 0.08 - 0.33 * e
              );
            }
            if (w > 1.2)
              setBeat('door', {
                span: 3.2,
                tall: 2.6,
                ly: SY + DOOR[1] - 0.1,
                rise: 0.03,
                riseTall: 0.05,
                dof: 0.12
              });
          } else if (beat === 'door') {
            film.look = W([SX + DOOR[0], SZ + 0.2]);
            sub.open(Math.max(0, 1 - t / 0.6));
            if (t > 0.6 && t - dt <= 0.6) sfx.clang();
            if (t > 0.8) sub.turn(Math.PI * 3 - Math.min(1, (t - 0.8) / 1.2) * Math.PI * 4);
            if (t > 0.8 && t - dt <= 0.8) sfx.whirr();
            if (t > 2.4) setBeat('down', { span: 9, tall: 7, ly: 0.5, rise: 0.1, riseTall: 0.18 });
          } else if (beat === 'down') {
            film.look = W([SX - 0.4, SZ - 0.6]);
            sub.spin(dt, Math.min(1, t));
            sy = Math.max(0, (t - 0.8) * 0.35);
            if ((t * 4) % 1 < ((t - dt) * 4) % 1)
              S.confetti(
                ox + SX + (Math.random() - 0.5) * 3.6,
                WATER_Y + 0.05,
                oz + SZ + 0.3,
                ['#cfeaf0', '#f6efe2', '#fbf7ee'],
                4,
                undefined,
                1.4,
                true
              );
            if (t > 0.9 && t - dt <= 0.9) sfx.splash();
            if (t > 2.6 && t - dt <= 2.6)
              S.dip(() => {
                mode = null;
                sy = 0;
                // (her sister goes along: on her way through she has no owner, so nobody sends her to bed; the deep sea takes her)
                const q = S.zus();
                if (q.out) q.owner = null;
                S.stopPlay();
                S.through('diepzee');
              }, 1.0);
          }
          return;
        }
        if (mode === 'home') {
          if (crewIn && S.where() === 'duikboot') {
            crewIn = false;
            for (const f of [girl, uni, walrus, z()]) if (f) stand(f, SX + 0.1, deckY() - 1.6, SZ - 0.25);
          }
          if (beat === 'up') {
            // up out of the waves beside the jetty, a splash, and it bobs
            sy = Math.max(0, 2.6 - t * 1.8);
            if (sy < 0.9 && sy + dt * 1.8 >= 0.9) {
              sfx.splash();
              S.confetti(ox + SX, WATER_Y + 0.2, oz + SZ + 0.3, ['#cfeaf0', '#f6efe2', '#fbf7ee'], 18, undefined, 2.6);
            }
            sub.spin(dt, sy > 0 ? 1 : 0);
            if (t > 2.2) setBeat('open');
          } else if (beat === 'open') {
            sub.turn(Math.min(1, t / 1.0) * Math.PI * 3);
            sub.open(Math.max(0, Math.min(1, (t - 0.8) / 0.5)));
            if (t > 0.05 && t - dt <= 0.05) sfx.whirr();
            if (t > 1.2 && t - dt <= 1.2) sfx.clang();
            if (t > 1.4) setBeat('out');
          } else if (beat === 'out') {
            // out of the tower and along the deck, onto the jetty: the walrus first, she, her unicorn, her sister
            const off = (f, k, x, zz) => {
              if (k <= 0) {
                stand(f, SX + 0.1, deckY() - 1.6, SZ - 0.25);
                return;
              }
              if (k < 0.3) {
                stand(f, SX + 0.1, deckY() - 1.6 * (1 - k / 0.3), SZ - 0.25);
                f.walking = false;
              } else if (k < 0.8) {
                const e = (k - 0.3) / 0.5;
                stand(f, SX + 0.1 + (SX - 1.7 - SX - 0.1) * e, deckY(), SZ - 0.25);
                f.walking = true;
                f.face = -1;
              } else if (k < 1) {
                const e = (k - 0.8) / 0.2;
                stand(
                  f,
                  SX - 1.7 + (x - SX + 1.7) * e,
                  deckY() + (DECK - deckY()) * e + Math.sin(e * Math.PI) * 0.5,
                  SZ - 0.25 + (zz - SZ + 0.25) * e
                );
                f.walking = false;
              } else {
                stand(f, x, DECK, zz);
                f.walking = false;
              }
              f.view = 'side';
              f.lean = 0;
            };
            off(walrus, t / 2.2, WX, WZ);
            // (each a step further up the jetty than the one before, and not straight behind the walrus: from the camera
            // that follows her on the islet he hid her)
            off(girl, (t - 1.0) / 2.2, J + 0.3, JEND - 2.3);
            off(uni, (t - 1.8) / 2.0, J - 0.25, JEND - 2.9);
            if (z()) off(z(), (t - 2.6) / 2.2, J + 0.3, JEND - 3.5);
            if (t > 2.2) walrus.face = 1;
            if (haul.chest) {
              // in his flippers as he comes out; set down on the planks beside him once he is there
              kist.g.visible = true;
              kist.setFrame(0);
              // (the side he holds it on follows his turn, round in front of him, not from one flipper to the other at once)
              kistSide += ((walrus.face || 1) - kistSide) * Math.min(1, dt * 6);
              // (in his flippers it is his, as a balloon's basket is the balloon's: until it stands on the planks)
              kist.with = t < 2.8 ? walrus : null;
              const hx = walrus.x + 0.45 * kistSide,
                hz = walrus.z + 0.1 + 0.25 * (1 - Math.abs(kistSide)),
                hy = (walrus.y || 0) + (walrus.lift || 0) + 0.35;
              if (t < 2.2) {
                kist.x = hx;
                kist.z = hz;
                kist.floatY = kist.y = hy;
              } else {
                // (set down beside him on the planks)
                const e = Math.min(1, (t - 2.2) / 0.6),
                  q = e * e * (3 - 2 * e);
                kist.x = hx + (ox + KIST[0] - hx) * q;
                kist.z = hz + (oz + KIST[1] - hz) * q;
                kist.floatY = kist.y = hy + (DECK - hy) * q;
              }
            }
            if (t > 5.2) {
              sub.open(Math.max(0, 1 - (t - 5.2) / 0.6));
              if (t - dt <= 5.2) sfx.clang();
            }
            if (t > 6.0 && haul.chest) {
              // the chest: closer, and from higher up, so the planks show between them
              setBeat('chest', { span: 7, tall: 5.4, ly: 0.1, rise: 0.45, riseTall: 0.55 });
              film.look = W([J + 0.2, JEND - 1.5]);
            } else if (t > 6.0) {
              mode = null;
              homes++;
              for (const f of [girl, uni, walrus, z()]) if (f) f.lift = 0;
              walrus.x = ox + WX;
              walrus.z = oz + WZ;
              girl.face = -1;
              uni.busy = false;
              const q = z();
              if (q) {
                q.owner = ZUS;
                q.ownerSet = 'duikboot';
              }
              S.stopPlay();
              S.save();
            }
          } else if (beat === 'chest') {
            // the walrus turns to it, a flipper on the lid, and up it opens: gold, and a lilac fin. Then the tail is hers
            walrus.face = 1;
            walrus.setFrame(t > 0.3 && t < 1.2 ? 2 : 0);
            girl.face = -1;
            if (t > 0.9 && t - dt <= 0.9) {
              kist.setFrame(1);
              sfx.chime();
              S.confetti(
                kist.x,
                DECK + 0.7,
                kist.z + 0.1,
                ['#E6B748', '#fff3c4', '#BBA6EA', '#9ED9CF'],
                22,
                S.starGeo,
                2.2
              );
            }
            if (t > 2.4) {
              mode = null;
              homes++;
              for (const f of [girl, uni, walrus, z()]) if (f) f.lift = 0;
              walrus.x = ox + WX;
              walrus.z = oz + WZ;
              uni.busy = false;
              const q = z();
              if (q) {
                q.owner = ZUS;
                q.ownerSet = 'duikboot';
              }
              S.stopPlay();
              giveTail([kist.x, DECK + 0.45, kist.z], () => {
                S.gear.tail = true;
                haul.chest = false;
                kist.g.visible = false;
                S.save();
              });
            }
          }
        }
      }
    };
    const ZUS = 'duikboot';
    const goAboard = () => {
      if (mode || S.playing()) return;
      S.walkThen(
        ox + J + 0.32,
        oz + JEND - 0.9,
        () => {
          if (mode || S.playing()) return;
          mode = 'board';
          boards++;
          film.rate = 1.3;
          const q = come(S, ZUS, W([J - 0.3, 3.0]));
          if (q) q.view = 'front';
          setBeat('come');
          film.shot = shotOf({ span: 10, tall: 8.5, ly: 0.6, rise: 0.14, riseTall: 0.22 });
          film.look = W([SX - 1.5, SZ - 1.5]);
          girl.face = 1;
          S.play(film);
        },
        0.4
      );
    };
    S.tap(sub.g, goAboard, 'duikboot');
    S.tap(plank, goAboard);
    // home from the deep: the deep sea's door takes her through; here the submarine comes up beside the jetty
    let crewIn = false,
      kistSide = 1;
    const arriveHome = () => {
      mode = 'home';
      kistSide = walrus.face || 1;
      sy = 2.6;
      sub.open(0);
      film.rate = 1.4;
      // (they go into the submarine only once the game has her on this islet: the door leaves her on the jetty, and on
      // the submarine, out on the water, she would still count as down in the deep sea)
      crewIn = true;
      // the jetty's shot from boarding, a little wider: the whole submarine coming up, and the jetty they step out onto
      setBeat('up', { span: 9.5, tall: 7, ly: -0.1, rise: 0.1, riseTall: 0.16 });
      film.look = W([SX - 1.3, SZ - 0.3]);
      S.play(film);
      S.fadeIn(0.9);
    };
    // (its zone far off, beyond every sea she can swim in: only the deep sea's door brings her here)
    S.door('diepzee', [400, 400, 401, 401], [J, JEND - 1.4], [0, 1], false, arriveHome);

    return {
      start: [2.6, 1.9],
      uni: [1.5, 2.1],
      shadow: { follow: 20 },
      step({ dt, time, eve }) {
        // the submarine bobs at its mooring (and goes down or comes up in the films)
        sub.g.position.y = SY - sy + Math.sin(time * 1.3) * 0.04;
        sub.g.rotation.z = Math.sin(time * 0.9) * 0.012;
        if (mode) drumStep(0);
        if (!mode) {
          sub.spin(dt, 0);
          sy = 0;
          walrus.setFrame(drumStep(dt));
          walrus.lift = 0;
          walrus.face = 1;
        }
        flash = Math.max(0, flash - dt);
        const on = Math.max(eve || 0, flash > 0 ? 1 : 0);
        lightMat.color.set(on > 0.5 ? (Math.floor(time * 1.2) % 2 || flash > 0 ? '#fff6cf' : '#e6c87a') : '#cdbf9a');
        hut.userData.glass.material.color.set((eve || 0) > 0.5 ? '#f2c65c' : '#3d3656');
      },
      toys: {
        duikboot: {
          state: () => ({ mode, beat, t, sy, boards, homes, playing: S.playing() === film })
        },
        walrus: { f: walrus, state: () => ({ drum: drum >= 0, song: drumSong }) }
      },
      // (the picture runs ahead of her: `ahead` in paper.js)
      leads: true,
      shots: [
        {
          name: 'haven',
          zone: [-3.2, 4.4, 6.4, 11],
          span: 11,
          tall: 9,
          rise: 0.14,
          riseTall: 0.26,
          ly: 0.6
        }, // (at the jetty: close on the submarine)
        { name: 'duikboot', span: 14, tall: 9.5, rise: 0.3, ly: 0.4 }
      ],
      spots: {
        duikboot: [SX, SY + 1.2, SZ + 0.1],
        walrus: [WX, DECK + 0.7, WZ],
        haventorentje: [LX, 1.6, LZ]
      },
      places: {
        start: [2.6, 1.9],
        jetty: [J, JEND - 1.2],
        hut: [HX + 0.6, HZ + 1.3],
        light: [LX - 0.9, LZ + 0.9],
        west: [-4.2, 1.6]
      }
    };
  }
};
