// The castle's treasure room (Oscar: "then a room that leads into the treasure room with some coins. should really feel like
// a separate room. and then a door to a stairway"). In from the great hall through its golden door; a low vaulted room,
// warm with gold: heaps of coins, chests along the walls, gems on the shelves, a crown on a cushion. At the back a little
// door to the tower's stair (set-kasteeltrap.js).
//   the chests     a tap: she walks over, the lid flies open, coins spill out and are hers (each chest once a story round)
//   the gold heaps a tap: it jingles, coins roll off it and one is hers; five a heap each story round, the heap a little lower
//                  each time (Oscar: "when we interact we get coin"). Cut paper: stepped layers of gold card, paper coins in it
//   the chests     cut card: a box, gold bands, a lock, a lid that flies open
//   the crown      a paper crown (the shop's own drawing) on a cushion. A tap: she walks to it and it floats onto her head;
//                  she wears it while she twirls (part of her drawing, as the shop's crown is); it floats back to its cushion
//   the gems       a tap: they sparkle and ring, each its own note
//   coins          a few lie about on the floor
//   the stair      through the little door at the back
import { THREE, paper, slab, card, blob, circlePts, whiteEdge, PAPER } from './kit.js';
import { roomShell, roomShot } from './rooms.js';
import { cutout } from './cut.js';
import { THINGS } from './things.js';
import { drawWearIcon } from './kids.js';

const W = 6.6,
  D = 3.8,
  H = 3.2;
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
      floor: '#d8c9b8',
      boards: null,
      wall: '#8a6f9a',
      side: '#7b5f8c',
      dark: '#2e2635',
      skirt: GOLD2,
      windows: [],
      openings: [[2.1, 1.2, 2.1]],
      frame: GOLD2,
      door: 'schatkamer',
      mat: '#d9534f',
      arrive: () => {
        girl.lift = 0;
        girl.poseName = null;
      }
    });
    const local = () => {
      const [ox, oz] = S.at([0, 0]);
      return [girl.x - ox, girl.z - oz];
    };
    // the walls: a pattern of little gold diamonds, and arches painted on the back wall
    for (let r = 0; r < 5; r++)
      for (let i = 0; i < 14; i++) {
        const x = -W / 2 + 0.25 + i * 0.47 + (r % 2) * 0.23,
          y = 0.55 + r * 0.55;
        if (Math.abs(x - 2.1) < 0.75 && y < 2.3) continue;
        const d = new THREE.Mesh(new THREE.CircleGeometry(0.05, 4), P('#d9b864'));
        put(d, x, y, -D / 2 + 0.045);
      }
    for (const x of [-2.0, -0.4])
      put(
        card(
          [
            [-0.55, 0],
            [0.55, 0],
            [0.55, 1.7],
            ...Array.from({ length: 9 }, (_, i) => {
              const t = (i / 8) * Math.PI;
              return [Math.cos(t) * 0.55, 1.7 + Math.sin(t) * 0.55];
            }),
            [-0.55, 1.7]
          ],
          0.02,
          P('#7b5f8c'),
          P(GOLD2)
        ),
        x,
        0,
        -D / 2 + 0.05
      );
    // the little door to the stair: an arch of gold round the opening, the first steps going up in the dark behind it
    put(
      card(
        [
          [-0.72, 0],
          [-0.72, 2.1],
          [-0.4, 2.4],
          [0, 2.5],
          [0.4, 2.4],
          [0.72, 2.1],
          [0.72, 0]
        ],
        0.06,
        P(GOLD),
        P(GOLD2),
        [
          [
            [-0.6, 0.02],
            [0.6, 0.02],
            [0.6, 2.08],
            [0, 2.38],
            [-0.6, 2.08]
          ].reverse()
        ]
      ),
      2.1,
      0,
      -D / 2 + 0.07
    );
    for (let i = 0; i < 6; i++)
      put(box(1.1, 0.1, 0.36, '#6f6082'), 2.1 + i * 0.08, 0.1 + i * 0.3, -D / 2 - 0.25 - i * 0.28);
    S.door('trap', [1.5, -D / 2 + 0.02, 2.7, -D / 2 + 0.4], [2.1, -D / 2 + 1.1], [0, -1], false, () => {
      girl.lift = 0;
      girl.poseName = null;
    });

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
    const heaps = [
      [-2.4, -1.2, 0.75, 0.5],
      [0.75, -1.35, 0.6, 0.4]
    ].map(([x, z, r, h], hi) => {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      g.userData.live = true;
      root.add(g);
      const body = new THREE.Group();
      g.add(body);
      const L = 4;
      for (let k = 0; k < L; k++) {
        const f = 1 - k * 0.23,
          m = slab(blob(0, 0, r * f, r * 0.7 * f, 940 + hi * 10 + k, 26, 0.1), ((k + 1) * h) / L, h / L, GOLDP, GOLDE);
        m.castShadow = true;
        body.add(m);
      }
      // (the coins: a row along the front of each step, leaning back on the step above and all facing out, one on top;
      // they stay round when the heap sinks, and move down with it)
      const coins = [];
      const stand = (cx, top, cz, sc, tilt) => {
        const c = coinCard(sc);
        c.rotation.set(-0.22, 0, tilt);
        c.position.set(cx, 0, cz);
        c.userData.y0 = top + COIN_LOW * sc * Math.cos(0.22);
        g.add(c);
        coins.push(c);
      };
      for (let k = 0; k < L - 1; k++) {
        const n = L - 1 - k,
          rr = r * (1 - k * 0.23 - 0.115),
          gap = 0.3 / rr;
        for (let j = 0; j < n; j++) {
          const a = Math.PI / 2 + (j - (n - 1) / 2) * gap;
          stand(Math.cos(a) * rr, ((k + 1) * h) / L, Math.sin(a) * rr * 0.7, 0.8, (((j + k + hi) % 3) - 1) * 0.12);
        }
      }
      stand(0, h, 0, 1.05, 0);
      S.solid({ x, z, r: r * 0.8 });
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
      [-2.6, 0.35, 0.9],
      [-1.1, -1.3, 0],
      [2.6, 0.5, -0.9]
    ]; // [x, z, turned]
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
      const q = { g, lid, open: had('kist-' + i) ? 1 : 0, opening: 0, i, at: [sx, sz] };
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

    /* ---------------- the crown on its cushion, on a little pillar in the middle of the back ---------------- */
    const CX = -0.3,
      CZ = -1.35;
    {
      // (folded card: a six-sided pillar, a cushion with bevelled edges)
      const pilGeo = new THREE.CylinderGeometry(0.23, 0.27, 0.7, 6).toNonIndexed();
      pilGeo.computeVertexNormals();
      const pil = new THREE.Mesh(pilGeo, P('#e8d5b0'));
      pil.position.set(CX, 0.35, CZ);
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
          P('#c9433f'),
          P('#a8332f')
        );
      cush.position.set(CX, 0.72, CZ);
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
        P('#d9544f'),
        P('#c9433f')
      );
      top.position.set(CX, 0.84, CZ);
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
        tassel.position.set(CX + dx * 0.92, 0.64, CZ + dz * 0.92);
        root.add(tassel);
      }
    }
    S.solid({ x: CX, z: CZ, r: 0.32 });
    const CROWN_Y = 0.9,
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
      // (the crown group stands at the cushion's top, 0.875: the card's lowest edge just on it)
      m.position.y = 0.875 + 0.005 - CROWN_Y - (0.31 - reach(cv).bot * 0.62);
      m.castShadow = true;
      crown.add(m);
    }
    let crownT = -1,
      crowns = 0,
      worn = null;
    const [cpx, cpz] = [CX, CZ + 0.75];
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

    /* ---------------- the gems: on two shelves on the side walls ---------------- */
    const GEMS = ['#e8505b', '#5f86b0', '#9ed9a0', '#bba6ea', '#f4a6c4', '#9ed9cf'],
      NOTES = [659.3, 784, 880, 1046.5, 1174.7, 1318.5];
    const gems = [];
    for (const [sx, s] of [
      [-W / 2 + 0.45, 1],
      [W / 2 - 0.45, -1]
    ]) {
      const sh = box(1.2, 0.06, 0.3, '#7a5a3e');
      sh.rotation.y = s * (Math.PI / 2 - 0.28);
      put(sh, sx, 1.35, -0.6);
      for (let i = 0; i < 3; i++) {
        const c = GEMS[gems.length],
          m = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.12, 0),
            new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.3, roughness: 0.3 })
          );
        m.scale.y = 1.3;
        m.userData.live = true;
        put(m, sx + s * 0.05, 1.52, -0.98 + i * 0.38);
        const q = { m, k: gems.length, ring: 0 };
        gems.push(q);
      }
    }
    const gemTap = () => {
      gems.forEach((q, i) =>
        setTimeout(() => {
          q.ring = 1;
          sfx.note(NOTES[i]);
        }, i * 140)
      );
    };
    for (const q of gems) S.tap(q.m, gemTap, q.k ? null : 'edelstenen');

    /* ---------------- coins lying about, and the light ---------------- */
    for (const [cx, cz] of [
      [-1.6, 0.9],
      [1.3, 0.6],
      [2.6, -0.5],
      [-0.3, 1.1]
    ])
      S.coinAt(cx, cz);
    root.add(slab(blob(0.1, 0.55, 1.4, 0.7, 931, 36, 0.04), 0.018, 0.018, P('#c9433f'), whiteEdge));
    root.add(slab(blob(0.1, 0.55, 1.0, 0.45, 932, 28, 0.04), 0.03, 0.012, P('#e3b04b'), whiteEdge));
    const PARK = [-2.05, 1.15];
    let parked = false;
    const light = S.lamp(0, '#ffcf7a', 8, 1.3);
    light.position.set(-0.5, 2.6, 0.2);

    return {
      start: [0, D / 2 - 0.95],
      uni: PARK,
      shadow: { follow: 20 },
      step({ dt, time }) {
        // her unicorn waits by the door (in this low room it only stood between her and the camera)
        const here = S.where() === 'schatkamer';
        if (here && uni && !uni.away) {
          if (!parked) parked = true;
          uni.waits = true;
          uni.busy = true;
          [uni.x, uni.z] = S.at(PARK);
          uni.face = 1;
        } else if (parked && uni) {
          parked = false;
          uni.waits = false;
          uni.busy = false;
        }
        light.intensity += (2.0 - light.intensity) * Math.min(1, dt * 3);
        for (const q of heaps) {
          q.wob = Math.max(0, q.wob - dt * 1.6);
          q.g.rotation.z = Math.sin(q.wob * 22) * q.wob * 0.05;
          const sy = (1 - takenOf(q.hi) * 0.1) * (1 - Math.sin(q.wob * Math.PI) * 0.06);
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
      shots: [roomShot('schatkamer', 8.8, 6.4)],
      spots: {
        kist0: [-2.6, 0.4, 0.35],
        kist1: [-1.1, 0.4, -1.3],
        kist2: [2.6, 0.4, 0.5],
        kroon: [CX, 0.95, CZ],
        goudberg: [-2.4, 0.4, -1.2],
        stair: [2.1, 1.0, -D / 2 + 0.1]
      },
      places: { start: [0, D / 2 - 0.95], stair: [2.1, -D / 2 + 1.1], crown: [cpx, cpz] }
    };
  }
};
