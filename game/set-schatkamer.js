// The castle's treasure room (Oscar: "then a room that leads into the treasure room with some coins. should really feel like
// a separate room. and then a door to a stairway"). In from the great hall through its golden door; a high vaulted room,
// warm with gold: stepped heaps in the corners, chests along the walls, gems on the walls, a crown on a cushion. At the back
// the king's huge balance stands in front of the door to the tower's stair (set-kasteeltrap.js).
//   the scales     weegschaal.js: seven treasures that lie on the two heaps, a stone unicorn to weigh them against. Level, the
//                  whole balance sinks into the floor and the stair is free
//   the chests     a tap: she walks over, the lid flies open, coins spill out and are hers (each chest once a story round)
//   the gold heaps a tap: it jingles, coins roll off it and one is hers; five a heap each story round, the heap a little lower
//                  each time (Oscar: "when we interact we get coin"). Cut paper: stepped layers of gold card, paper coins in it
//   the chests     cut card: a box, gold bands, a lock, a lid that flies open. An empty one can be rummaged in: something odd
//                  comes up out of it, each time something else, and drops back
//   the crown      a paper crown (the shop's own drawing) on a cushion. A tap: she walks to it and it floats onto her head;
//                  she wears it while she twirls (part of her drawing, as the shop's crown is); it floats back to its cushion
//   the gems       a tap: it sparkles and rings, each its own note
//   coins          a few lie about on the floor
//   the stair      through the little door at the back
import { THREE, paper, slab, card, blob, circlePts, whiteEdge, lazyTex, PAPER } from './kit.js';
import { roomShell, roomShot } from './rooms.js';
import { cutout } from './cut.js';
import { THINGS } from './things.js';
import { drawWearIcon } from './kids.js';
import { PROPS } from './people.js';
import { weegschaal } from './weegschaal.js';

const W = 8.6,
  D = 4.8,
  H = 4.1,
  // the scales: their foot, and where she stands before them
  SX = 0,
  SZ = -1.4,
  STAND = [0, -0.42];
/** how far down a cut-out canvas its card reaches (0 top, 1 bottom), and how far out from its middle (0 to 1 of half its width) */
const reach = cv => {
  const { width: w, height: h } = cv,
    a = cv.getContext('2d').getImageData(0, 0, w, h).data;
  let bot = 0,
    side = 0;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (a[(y * w + x) * 4 + 3] > 127) {
        bot = y + 1;
        side = Math.max(side, Math.abs(x + 0.5 - w / 2) / (w / 2));
      }
  return { bot: bot / h, side };
};
const GOLD = '#e3b04b',
  GOLD2 = '#c9a46a',
  COIN = '#f2c65c';

export default {
  name: 'schatkamer',
  build(S) {
    const { girl, uni, sfx } = S,
      root = S.root,
      had = k => S.coins.had(k),
      mark = k => S.coins.had(k, true);
    const { put, box, P } = roomShell(S, {
      W,
      D,
      H,
      floor: '#dccdb8',
      boards: null,
      wall: '#a583a0',
      side: '#94738f',
      dark: '#2e2635',
      // (its own, below: the shell's would run across the door)
      skirt: null,
      windows: [],
      openings: [[0, 1.3, 2.1]],
      frame: GOLD2,
      door: 'schatkamer',
      mat: '#c9707c',
      arrive: () => {
        girl.lift = 0;
        girl.poseName = null;
      }
    });
    const local = () => {
      const [ox, oz] = S.at([0, 0]);
      return [girl.x - ox, girl.z - oz];
    };
    const starOf = r =>
      [...Array(10)].map((_, i) => {
        const a = Math.PI / 2 + (i * Math.PI) / 5,
          k = i % 2 ? r * 0.45 : r;
        return [Math.cos(a) * k, Math.sin(a) * k];
      });
    // the walls: a pattern of little gold diamonds between four pale pillars
    const PILLARS = [-4.0, -2.45, 2.45, 4.0];
    for (let r = 0; r < 7; r++)
      for (let i = 0; i < 19; i++) {
        const x = -W / 2 + 0.2 + i * 0.47 + (r % 2) * 0.23,
          y = 0.5 + r * 0.55;
        if ((Math.abs(x) < 1.0 && y < 2.9) || PILLARS.some(p => Math.abs(x - p) < 0.24) || x > W / 2 - 0.1) continue;
        put(new THREE.Mesh(new THREE.CircleGeometry(0.05, 4), P('#dcb968')), x, y, -D / 2 + 0.045);
      }
    for (const x of PILLARS) {
      put(box(0.3, H - 0.5, 0.12, '#dccdbd'), x, (H - 0.5) / 2 + 0.2, -D / 2 + 0.1);
      put(box(0.42, 0.24, 0.18, '#c9b8aa'), x, 0.12, -D / 2 + 0.12);
      put(box(0.42, 0.14, 0.18, GOLD), x, H - 0.24, -D / 2 + 0.12);
    }
    // the door to the stair: an arch of gold round the opening, the first steps going up behind it
    const arch = (w, h, top) => [
      [-w, 0],
      [-w, h],
      [-w * 0.62, h + top * 0.72],
      [0, h + top],
      [w * 0.62, h + top * 0.72],
      [w, h],
      [w, 0]
    ];
    put(
      card(arch(0.98, 2.14, 0.62), 0.05, P('#dccdbd'), P('#c9b8aa'), [arch(0.72, 2.1, 0.42).reverse()]),
      0,
      0,
      -D / 2 + 0.06
    );
    put(card(arch(0.8, 2.1, 0.46), 0.07, P(GOLD), P(GOLD2), [arch(0.66, 2.05, 0.3).reverse()]), 0, 0, -D / 2 + 0.09);
    // (over the opening the arch is filled in, with a little gold star)
    put(
      card(
        [
          [-0.7, 2.04],
          [0.7, 2.04],
          [0.7, 2.14],
          [0.44, 2.42],
          [0, 2.54],
          [-0.44, 2.42],
          [-0.7, 2.14]
        ],
        0.03,
        P('#c9b8aa')
      ),
      0,
      0,
      -D / 2 + 0.06
    );
    put(card(starOf(0.12), 0.02, P(GOLD)), 0, 2.24, -D / 2 + 0.09);
    // (whole blocks, turning off to the right as they rise: the foot of a winding stair)
    for (let i = 0; i < 8; i++) {
      const y = 0.25 * (i + 1),
        x = 0.02 * i * i,
        z = -D / 2 - 0.2 - i * 0.14;
      put(box(1.34, y, 0.14, ['#c3b3cb', '#b8a8c2'][i % 2]), x, y / 2, z);
      put(box(1.38, 0.05, 0.19, '#e6dac9'), x, y, z + 0.02);
    }
    // the skirting: along the back on both sides of the door, and along the side walls
    for (const s of [-1, 1]) {
      put(box(W / 2 - 0.98, 0.16, 0.04, GOLD2), s * (W / 4 + 0.49), 0.08, -D / 2 + 0.06);
      put(box(0.04, 0.16, D - 0.08, GOLD2), s * (W / 2 - 0.02), 0.08, 0.04);
    }
    // (a gold paper lantern hangs in the stairwell: it is lit when the way is free)
    const stairLamp = S.lamp(1, '#ffd59a', 5, 1.2);
    stairLamp.position.set(0, 1.7, -D / 2 + 0.25);
    let scales = null;
    S.door(
      'trap',
      [-0.6, -D / 2 + 0.02, 0.6, -D / 2 + 0.7],
      [0, -D / 2 + 1.1],
      [0, -1],
      false,
      () => {
        girl.lift = 0;
        girl.poseName = null;
      },
      null,
      () => scales.open()
    );

    /* ---------------- paper coins: the coin card she collects everywhere, as a flat texture ---------------- */
    const coinCv = cutout(THINGS.munt.w, THINGS.munt.h, c => THINGS.munt.draw(c, 0), PAPER, 1),
      coinTex = new THREE.CanvasTexture(coinCv),
      // (from the coin's middle to the bottom of its card, at scale 1: where it touches what it stands on)
      COIN_LOW = (reach(coinCv).bot - 0.5) * 0.24;
    coinTex.colorSpace = THREE.SRGBColorSpace;
    const coinMat = new THREE.MeshStandardMaterial({
        map: coinTex,
        alphaTest: 0.5,
        roughness: 0.9,
        side: THREE.DoubleSide
      }),
      coinGeo = new THREE.PlaneGeometry(0.24, 0.24);
    const coinCard = (sc = 1) => {
      const m = new THREE.Mesh(coinGeo, coinMat);
      m.scale.setScalar(sc);
      m.castShadow = true;
      return m;
    };
    const GOLDP = paper(COIN),
      GOLDE = paper('#d9a43e');
    const PER_HEAP = 5,
      takenOf = hi => [...Array(PER_HEAP)].filter((_, j) => had('goud-' + (hi * PER_HEAP + j))).length;

    /* ---------------- the gold heaps: stepped layers of gold card, paper coins stuck all over ---------------- */
    // (three broad steps each: the treasures for the scales lie on them, `lie` below; the coins stand between them)
    const STEPS = 3,
      SINKS = 0.07,
      heapTop = hi => 1 - takenOf(hi) * SINKS;
    const heaps = [
      [-3.3, -1.62, 0.92, 0.78],
      [3.3, -1.62, 0.92, 0.78]
    ].map(([x, z, r, h], hi) => {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      g.userData.live = true;
      root.add(g);
      const body = new THREE.Group();
      g.add(body);
      const L = STEPS;
      for (let k = 0; k < L; k++) {
        const f = 1 - k * 0.29,
          m = slab(
            blob(0, 0, r * f, r * 0.78 * f, 940 + hi * 10 + k, 26, 0.05),
            ((k + 1) * h) / L,
            h / L,
            k % 2 ? P('#f0cd76') : GOLDP,
            GOLDE
          );
        m.castShadow = true;
        body.add(m);
      }
      // (the coins: leaning back on the step above and all facing out; they stay round when the heap sinks, and move down
      // with it)
      const coins = [];
      const stand = (cx, top, cz, sc, tilt) => {
        const c = coinCard(sc);
        c.rotation.set(-0.22, 0, tilt);
        c.position.set(cx, 0, cz);
        c.userData.y0 = top + COIN_LOW * sc * Math.cos(0.22);
        g.add(c);
        coins.push(c);
      };
      const st = hi ? -1 : 1;
      stand(0.5 * st, (2 * h) / L, 0.16, 0.8, -0.1);
      stand(-0.5 * st, (2 * h) / L, 0.16, 0.8, 0.12);
      stand(0.76 * st, h / L, 0.2, 0.8, 0.1);
      stand(-0.78 * st, h / L, 0.12, 0.8, -0.12);
      S.solid({ x, z, r: r * 0.86 });
      return { g, body, coins, x, z, r, h, wob: 0, hi };
    });
    const rolling = [];
    const slide = q => {
      q.wob = 1;
      sfx.jingle();
      for (let i = 0; i < 4; i++) {
        const c = coinCard();
        c.userData.live = true;
        root.add(c);
        const a = Math.PI * (0.3 + Math.random() * 0.4),
          sx = Math.random() < 0.5 ? -1 : 1;
        // (its face side on to the way it rolls)
        c.rotation.y = Math.atan2(Math.cos(a) * 1.4 * sx, Math.sin(a) * 1.2) + Math.PI / 2;
        rolling.push({
          c,
          x: q.x,
          y: q.h * 0.8,
          z: q.z,
          vx: Math.cos(a) * 1.4 * sx,
          vz: Math.sin(a) * 1.2,
          vy: 1.2,
          t: 0
        });
      }
    };
    heaps.forEach(q =>
      S.tap(
        q.g,
        () => {
          slide(q);
          const n = takenOf(q.hi);
          if (n < PER_HEAP) {
            mark('goud-' + (q.hi * PER_HEAP + n));
            const [x, z] = S.at([q.x, q.z + q.r * 0.7]);
            S.coins.earn(x, q.h + 0.3, z);
          }
        },
        q.hi ? 'goudbergje' : 'goudberg'
      )
    );

    /* ---------------- the chests: cut card, three along the walls ---------------- */
    const CHESTS = [
      [-3.68, 0.08, 0.9],
      [-3.55, 1.75, 1.0],
      [3.68, 0.08, -0.9]
    ]; // [x, z, turned]
    // what lies at the bottom of each, when the gold is out
    const ODD = [
      [PROPS.laars, THINGS.wortel],
      [PROPS.vis, THINGS.bel],
      [THINGS.sok, PROPS.broodje]
    ];
    const WOOD = '#b9744c',
      WOOD2 = '#8f5639';
    const chests = CHESTS.map(([x, z, ry], i) => {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      g.rotation.y = ry;
      root.add(g);
      const W2 = 0.4,
        D2 = 0.25,
        BH = 0.42,
        rect = (x0, z0, x1, z1) => [
          [x0, z0],
          [x1, z0],
          [x1, z1],
          [x0, z1]
        ];
      const bodyM = slab(rect(-W2, -D2, W2, D2), BH, BH, paper(WOOD2), paper(WOOD));
      bodyM.castShadow = true;
      g.add(bodyM);
      // the front: gold bands and a lock, cut and glued on
      for (const s2 of [-0.27, 0.27]) {
        const b = card(
          [
            [-0.045, 0],
            [0.045, 0],
            [0.045, BH],
            [-0.045, BH]
          ],
          0.02,
          GOLDP,
          GOLDE
        );
        b.position.set(s2, 0, D2 + 0.005);
        g.add(b);
      }
      const lock = card(
        [
          [-0.07, -0.08],
          [0.07, -0.08],
          [0.07, 0.05],
          [0, 0.1],
          [-0.07, 0.05]
        ],
        0.025,
        GOLDP,
        GOLDE
      );
      lock.position.set(0, BH - 0.12, D2 + 0.01);
      g.add(lock);
      const hole = card(circlePts(0.018, 950 + i, 8), 0.01, paper('#4b3d3d'));
      hole.position.set(0, BH - 0.13, D2 + 0.036);
      g.add(hole);
      // inside: gold, and paper coins
      const inside = slab(rect(-W2 + 0.03, -D2 + 0.03, W2 - 0.03, D2 - 0.03), BH - 0.04, 0.02, GOLDP, GOLDP);
      g.add(inside);
      for (let k = 0; k < 5; k++) {
        const c = coinCard(0.8);
        c.position.set(-0.24 + k * 0.12, BH + 0.03, (k % 2) * 0.06 - 0.03);
        c.rotation.x = -0.6;
        g.add(c);
      }
      // the lid: a rounded card at each end, a bent strip over them (three flat cards), a gold band over it; hinged at the back
      const lid = new THREE.Group();
      lid.position.set(0, BH, -D2);
      lid.userData.live = true;
      g.add(lid);
      const arcPts = n =>
        [...Array(n + 1)].map((_, k) => {
          const t = (k / n) * Math.PI;
          return [Math.cos(t) * D2, Math.sin(t) * 0.17];
        });
      for (const s2 of [-1, 1]) {
        const end = card([...arcPts(8).map(([a, b]) => [a, b])], 0.03, paper(WOOD), paper(WOOD2));
        end.rotation.y = Math.PI / 2;
        end.position.set(s2 * (W2 + 0.005), 0, D2);
        lid.add(end);
      }
      const AR = arcPts(3);
      for (let k = 0; k < 3; k++) {
        const [a0, b0] = AR[k],
          [a1, b1] = AR[k + 1],
          len = Math.hypot(a1 - a0, b1 - b0),
          strip = new THREE.Mesh(
            new THREE.BoxGeometry(W2 * 2 + 0.03, 0.025, len + 0.01),
            paper(k === 1 ? WOOD : '#a8653f')
          );
        strip.position.set(0, (b0 + b1) / 2, D2 + (a0 + a1) / 2);
        strip.rotation.x = Math.atan2(b1 - b0, -(a1 - a0));
        strip.castShadow = true;
        lid.add(strip);
      }
      for (const s2 of [-0.27, 0.27])
        for (let k = 0; k < 3; k++) {
          const [a0, b0] = AR[k],
            [a1, b1] = AR[k + 1],
            len = Math.hypot(a1 - a0, b1 - b0),
            band = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.03, len + 0.012), GOLDP);
          band.position.set(s2, (b0 + b1) / 2 + 0.003, D2 + (a0 + a1) / 2);
          band.rotation.x = Math.atan2(b1 - b0, -(a1 - a0));
          lid.add(band);
        }
      S.solid({ x, z, r: 0.42 });
      const [sx, sz] = [x + Math.sin(ry) * 0.85, z + Math.cos(ry) * 0.85];
      const odd = ODD[i].map(D => {
        const t = lazyTex(() => cutout(D.w, D.h, c => D.draw(c, 0), PAPER, 2));
        t.colorSpace = THREE.SRGBColorSpace;
        const s = 0.44,
          m = new THREE.Mesh(
            new THREE.PlaneGeometry(
              (s * D.w) / D.h > 0.6 ? 0.6 : (s * D.w) / D.h,
              (s * D.w) / D.h > 0.6 ? (0.6 * D.h) / D.w : s
            ),
            new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, roughness: 0.9, side: THREE.DoubleSide })
          );
        m.castShadow = true;
        m.visible = false;
        m.userData.live = true;
        root.add(m);
        return m;
      });
      const q = { g, lid, open: had('kist-' + i) ? 1 : 0, opening: 0, i, at: [sx, sz], x, z, odd, oddT: -1, oddN: 0 };
      S.tap(
        g,
        () => {
          if (S.playing()) return;
          S.walkThen(
            ...S.at(q.at),
            () => {
              if (had('kist-' + i)) {
                q.opening = 0.6;
                sfx.jingle();
                // (and up comes something nobody would keep in a treasure chest)
                if (q.oddT < 0) {
                  q.oddT = 0;
                  q.oddN++;
                  setTimeout(() => sfx.boing(), 200);
                }
                return;
              }
              mark('kist-' + i);
              q.opening = 1;
              sfx.door(1);
              setTimeout(() => sfx.jingle(), 250);
              const [wx, wz] = S.at([x, z]);
              S.confetti(wx, 0.7, wz, [COIN, '#fbf5ea', '#e0a93a'], 16, S.starGeo, 2.2);
              setTimeout(() => S.coins.earn(wx, 0.6, wz, 3), 450);
              girl.hopV = 2.4;
            },
            0.5
          );
        },
        'kist' + i
      );
      return q;
    });

    /* ---------------- the crown on its cushion, on a low foot at the front ---------------- */
    const CX = -1.75,
      CZ = 1.85,
      // (low, on the floor: from before the scales it stays out of the picture)
      LOW = 0.55;
    {
      // (folded card: a six-sided pillar, a cushion with bevelled edges)
      const pilGeo = new THREE.CylinderGeometry(0.23, 0.27, 0.7 - LOW, 6).toNonIndexed();
      pilGeo.computeVertexNormals();
      const pil = new THREE.Mesh(pilGeo, P('#e8d5b0'));
      pil.position.set(CX, 0.35 - LOW / 2, CZ);
      pil.castShadow = true;
      root.add(pil);
      const R2 = 0.06,
        cush = slab(
          [
            [-0.29 + R2, -0.24],
            [0.29 - R2, -0.24],
            [0.29, -0.24 + R2],
            [0.29, 0.24 - R2],
            [0.29 - R2, 0.24],
            [-0.29 + R2, 0.24],
            [-0.29, 0.24 - R2],
            [-0.29, -0.24 + R2]
          ],
          0.12,
          0.12,
          P('#8f6fa3'),
          P('#765a8a')
        );
      cush.position.set(CX, 0.72 - LOW, CZ);
      root.add(cush);
      const top = slab(
        [
          [-0.22, -0.17],
          [0.22, -0.17],
          [0.22, 0.17],
          [-0.22, 0.17]
        ],
        0.035,
        0.035,
        P('#a585b8'),
        P('#8f6fa3')
      );
      top.position.set(CX, 0.84 - LOW, CZ);
      root.add(top);
      for (const [dx, dz] of [
        [-0.29, -0.24],
        [0.29, -0.24],
        [0.29, 0.24],
        [-0.29, 0.24]
      ]) {
        const tassel = card(
          [
            [-0.025, 0],
            [0.025, 0],
            [0.012, 0.07],
            [-0.012, 0.07]
          ],
          0.01,
          P('#f2c65c')
        );
        tassel.position.set(CX + dx * 0.92, 0.64 - LOW, CZ + dz * 0.92);
        root.add(tassel);
      }
    }
    S.solid({ x: CX, z: CZ, r: 0.32 });
    const CROWN_Y = 0.9 - LOW,
      crown = new THREE.Group();
    crown.userData.live = true;
    root.add(crown);
    {
      const cv = cutout(120, 120, c => drawWearIcon(c, 'kroon'), PAPER, 2),
        t = new THREE.CanvasTexture(cv);
      t.colorSpace = THREE.SRGBColorSpace;
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(0.62, 0.62),
        new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, roughness: 0.9, side: THREE.DoubleSide })
      );
      // (the crown group stands at the cushion's top: the card's lowest edge just on it)
      m.position.y = 0.875 - LOW + 0.005 - CROWN_Y - (0.31 - reach(cv).bot * 0.62);
      m.castShadow = true;
      crown.add(m);
    }
    let crownT = -1,
      crowns = 0,
      worn = null;
    const [cpx, cpz] = [CX + 0.85, CZ + 0.1];
    S.tap(
      crown,
      () => {
        if (crownT >= 0 || S.playing()) return;
        S.walkThen(
          ...S.at([cpx, cpz]),
          () => {
            crownT = 0;
            crowns++;
            sfx.chime();
            girl.view = 'front';
          },
          0.4
        );
      },
      'kroon'
    );

    /* ---------------- the gems: big ones, each on a gold bracket of its own on the side walls ---------------- */
    const GEMS = ['#d9586a', '#6b93bd', '#9ed9a0', '#bba6ea', '#f4a6c4', '#9ed9cf'],
      NOTES = [659.3, 784, 880, 1046.5, 1174.7, 1318.5];
    const gems = [];
    for (const s of [-1, 1])
      for (const [i, y] of [1.15, 1.6, 1.15].entries()) {
        const c = GEMS[gems.length],
          x = s * (W / 2 - 0.2),
          z = 0.05 + i * 0.68,
          m = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.17, 0),
            new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.3, roughness: 0.3 })
          );
        put(box(0.36, 0.05, 0.3, GOLD2), x, y, z);
        put(box(0.08, 0.16, 0.1, GOLD), x + s * 0.12, y - 0.1, z);
        m.scale.y = 1.3;
        m.userData.live = true;
        put(m, x - s * 0.02, y + 0.26, z);
        // (it rings, and the one beside it hums along)
        const q = { m, k: gems.length, ring: 0 };
        gems.push(q);
        S.tap(
          m,
          () => {
            q.ring = 1;
            sfx.note(NOTES[q.k]);
          },
          q.k ? 'edelsteen' + q.k : 'edelstenen'
        );
      }

    /* ---------------- coins lying about, and the light ---------------- */
    for (const [cx, cz] of [
      [-2.4, 0.85],
      [2.3, 1.0],
      [1.2, 1.25],
      [1.9, 1.95]
    ])
      S.coinAt(cx, cz);
    // a long runner from the door to the stair: the scales stand across it
    const strip = (hx, z0, z1) => [
      [-hx, z0],
      [hx, z0],
      [hx, z1],
      [-hx, z1]
    ];
    root.add(slab(strip(0.68, -D / 2 + 0.1, D / 2 - 0.5), 0.008, 0.008, P(GOLD), P(GOLD2)));
    root.add(slab(strip(0.58, -D / 2 + 0.1, D / 2 - 0.5), 0.013, 0.006, P('#bf6673'), P('#a9525f')));
    const PARK = [3.15, 2.12];
    // the scales, and where their treasures lie: [heap, across, how many steps up, forward]
    const LIE = {
      kroon: [0, 0.02, 3, 0.02],
      buidel: [0, -0.22, 1, 0.58],
      hoefijzer: [0, 0.4, 1, 0.54],
      theepot: [1, 0, 3, 0.02],
      staaf: [1, -0.66, 1, 0.4],
      robijn: [1, -0.2, 1, 0.58],
      beker: [1, 0.25, 1, 0.58]
    };
    const lie = name => {
      const [hi, dx, k, dz] = LIE[name],
        q = heaps[hi];
      return [q.x + dx, ((k * q.h) / STEPS) * q.body.scale.y, q.z + dz];
    };
    scales = weegschaal(S, { room: 'schatkamer', x: SX, z: SZ, stand: STAND, home: lie, lamp: stairLamp });
    // a tap anywhere in the stair's doorway: up she goes, or as far as the scales while they stand in front of it
    const doorway = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 2.1), new THREE.MeshBasicMaterial({ visible: false }));
    doorway.userData.live = true;
    put(doorway, 0, 1.05, -D / 2 + 0.05);
    S.tap(
      doorway,
      () => {
        if (S.playing()) return;
        if (scales.open()) S.walkThen(...S.at([0, -D / 2 + 0.45]), () => S.through('trap'), 0.5);
        else S.walkThen(...S.at(STAND), () => {}, 0.6);
      },
      'trapdeur'
    );
    // here and there the gold catches the light
    const glints = [
      [-3.75, 0.62, -1.0],
      [-2.75, 0.8, -1.1],
      [3.85, 0.72, -1.05],
      [2.72, 0.6, -1.0],
      [-3.3, 0.6, 0.3],
      [3.3, 0.6, 0.3]
    ].map(([x, y, z], i) => {
      const m = new THREE.Mesh(
        new THREE.ShapeGeometry(
          new THREE.Shape(
            [...Array(8)].map((_, j) => {
              const a = (j * Math.PI) / 4,
                r = j % 2 ? 0.022 : 0.1;
              return new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r);
            })
          )
        ),
        new THREE.MeshBasicMaterial({ color: '#fff3cf', side: THREE.DoubleSide })
      );
      m.userData.live = true;
      m.scale.setScalar(0.001);
      put(m, x, y, z);
      return { m, i };
    });
    let parked = false;
    const light = S.lamp(0, '#ffcf7a', 11, 1.2);
    light.position.set(0, 3.3, 0.6);

    return {
      start: [0, D / 2 - 0.95],
      uni: PARK,
      shadow: { follow: 20 },
      step({ dt, time }) {
        scales.step({ dt, time });
        if (S.where() !== 'schatkamer' && !parked && !worn) return;
        // her unicorn waits by the door (in this low room it only stood between her and the camera)
        const here = S.where() === 'schatkamer';
        if (here && uni && !uni.away) {
          if (!parked) parked = true;
          uni.waits = true;
          uni.busy = true;
          [uni.x, uni.z] = S.at(PARK);
          uni.face = -1;
          uni.view = 'side';
        } else if (parked && uni) {
          parked = false;
          uni.waits = false;
          uni.busy = false;
        }
        light.intensity += (3.0 - light.intensity) * Math.min(1, dt * 3);
        for (const q of heaps) {
          q.wob = Math.max(0, q.wob - dt * 1.6);
          q.g.rotation.z = Math.sin(q.wob * 22) * q.wob * 0.05;
          const sy = heapTop(q.hi) * (1 - Math.sin(q.wob * Math.PI) * 0.06);
          q.body.scale.y = sy;
          for (const c of q.coins) c.position.y = c.userData.y0 * sy;
        }
        for (let i = rolling.length - 1; i >= 0; i--) {
          const r = rolling[i];
          r.t += dt;
          r.vy -= 9 * dt;
          r.x += r.vx * dt;
          r.z += r.vz * dt;
          // (on its edge on the floor: its lowest point touches it, never lower; it slows as it rolls, and the walls stop it)
          const low = COIN_LOW;
          r.y = Math.max(low, r.y + r.vy * dt);
          if (r.y <= low) {
            if (r.vy < 0) {
              r.vx *= 0.9;
              r.vz *= 0.9;
            }
            r.vy = Math.abs(r.vy) > 1 ? -r.vy * 0.3 : 0;
            const f = Math.max(0, 1 - dt * 1.8);
            r.vx *= f;
            r.vz *= f;
          }
          if (Math.abs(r.x) > W / 2 - 0.15) {
            r.x = Math.sign(r.x) * (W / 2 - 0.15);
            r.vx = 0;
          }
          r.z = Math.min(r.z, D / 2 - 0.15);
          r.c.position.set(r.x, r.y, r.z);
          r.c.rotation.z -= (Math.hypot(r.vx, r.vz) / low) * dt + dt * 3 * (r.y > low ? 1 : 0);
          if (r.t > 1.6) {
            r.c.scale.setScalar(Math.max(0.01, 1 - (r.t - 1.6) * 3));
            if (r.t > 1.95) {
              root.remove(r.c);
              rolling.splice(i, 1);
            }
          }
        }
        // a new story round (after the flight home): the chests are shut again and full
        for (const q of chests) {
          if (!had('kist-' + q.i) && q.open > 0.5 && q.opening <= 0) q.open = 0;
          if (q.opening > 0) {
            q.opening = Math.max(0, q.opening - dt * 1.4);
            q.open = Math.min(1, q.open + dt * 4);
          }
          q.lid.rotation.x = -q.open * 1.75 + (q.opening > 0 ? Math.sin(q.opening * 30) * 0.06 : 0);
        }
        for (const q of chests) {
          if (q.oddT < 0) continue;
          // (out of the gold it comes, hangs there a moment turning, and back down)
          q.oddT += dt;
          const m = q.odd[q.oddN % 2],
            t = q.oddT,
            k = t < 0.5 ? t / 0.5 : t < 2.2 ? 1 : Math.max(0, 1 - (t - 2.2) / 0.4),
            e = 1 - (1 - k) * (1 - k);
          m.visible = true;
          m.position.set(q.x, 0.3 + e * 0.78 + Math.sin(t * 5) * 0.03 * k, q.z + 0.12);
          m.rotation.z = Math.sin(t * 6) * 0.16 * k;
          if (t > 2.6) {
            m.visible = false;
            q.oddT = -1;
            sfx.pop();
          }
        }
        for (const { m, i } of glints) {
          const s = Math.sin(time * 1.3 + i * 2.1);
          m.scale.setScalar(Math.max(0.001, (s - 0.72) * 3.4));
          m.rotation.z = time * 0.6 + i;
        }
        // the crown: up from its cushion onto her head, a twirl, and back
        if (crownT >= 0) {
          crownT += dt;
          const h = S.head(),
            [ox, oz] = S.at([0, 0]),
            home = new THREE.Vector3(CX, CROWN_Y, CZ),
            on = new THREE.Vector3(h.x - ox, h.y - 0.2, h.z - oz + 0.03);
          // on her head it is part of her drawing (the shop's crown), while she twirls; then the card again, back to the cushion
          const wearing = crownT > 0.8 && crownT < 3.4;
          if (wearing && !worn) {
            worn = { ...(girl.wear || {}) };
            girl.redress({ ...worn, head: 'kroon' });
            sfx.chime();
          }
          if (!wearing && worn) {
            girl.redress(worn);
            worn = null;
          }
          crown.visible = !wearing;
          const k = crownT < 0.8 ? crownT / 0.8 : crownT < 3.4 ? 1 : Math.max(0, 1 - (crownT - 3.4) / 0.8),
            e = k * k * (3 - 2 * k);
          crown.position.lerpVectors(home, on, e);
          crown.position.y += Math.sin(e * Math.PI) * 0.5;
          crown.rotation.y = Math.sin(crownT * 3) * 0.4;
          if (crownT > 1 && crownT < 2.6) {
            const s = (crownT - 1) / 1.6;
            girl.view = s < 0.25 ? 'side' : s < 0.5 ? 'back' : s < 0.75 ? 'side' : 'front';
            girl.face = s < 0.5 ? 1 : -1;
            if (Math.floor(crownT * 4) !== Math.floor((crownT - dt) * 4))
              S.confetti(girl.x, girl.y + 1.3, girl.z, [COIN, '#fbf5ea', '#f4a6c4'], 4, S.starGeo, 1.4);
          }
          if (crownT > 4.2) crownT = -1;
        } else {
          crown.position.set(CX, CROWN_Y, CZ);
          crown.rotation.y = Math.sin(time * 0.8) * 0.35;
          crown.visible = true;
          if (worn) {
            girl.redress(worn);
            worn = null;
          }
        }
        for (const q of gems) {
          q.ring = Math.max(0, q.ring - dt * 1.5);
          q.m.rotation.y = time * 0.8 + q.k + q.ring * 8;
          q.m.material.emissiveIntensity = 0.3 + q.ring * 1.2;
          q.m.scale.setScalar(1 + q.ring * 0.25);
          q.m.scale.y *= 1.3;
        }
      },
      toys: {
        weegschaal: {
          state: scales.state,
          mend: scales.mend,
          solutions: scales.solutions
        },
        schat: {
          state: () => ({
            chests: chests.map(q => had('kist-' + q.i)),
            crown: crownT >= 0,
            crowns,
            coins: S.coins.have(),
            heap: heaps.map(q => takenOf(q.hi))
          })
        }
      },
      shots: [
        // before the scales: close, low and still, so that they are huge
        {
          name: 'schaal',
          zone: [-W / 2, -D / 2, W / 2, 0.1],
          pad: 0.35,
          ax: SX,
          az: SZ + 0.1,
          fx: 0,
          fy: 0,
          fz: 0,
          lag: 1,
          span: 8.3,
          tall: 7.4,
          rise: 0.17,
          riseTall: 0.3,
          ly: 0.72,
          min: 6,
          dof: 0.35,
          range: 2.5
        },
        { ...roomShot('schatkamer', 10.9, 8.4), az: -0.35, fx: 0.12, ly: 0.35, rise: 0.33 }
      ],
      spots: {
        kist0: [-3.68, 0.4, 0.08],
        kist1: [-3.55, 0.4, 1.75],
        kist2: [3.68, 0.4, 0.08],
        kroon: [CX, 0.95 - LOW, CZ],
        goudberg: [-3.3, 0.4, -1.62],
        stair: [0, 1.0, -D / 2 + 0.1]
      },
      places: {
        start: [0, D / 2 - 0.95],
        scales: STAND,
        stair: [0, -D / 2 + 1.1],
        crown: [cpx, cpz]
      }
    };
  }
};
