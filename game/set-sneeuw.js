// The snow island: a bonus far in the north (Oscar: "a bonus area like a snow area with a santa and iglo's, penguins,
// reindeer, christmas trees, sleigh, snowball throwing"). Only the flying unicorn gets here; Santa's sleigh flies her home.
// A little winter wonderland, its own snow, ice, firs, holly and lights (snow.js has what lives and plays here):
//   the big tree      in the middle, on a round of packed snow: a tap and its lights twinkle to a tune
//   Santa             at the door of his red workshop in the north-west; his sleigh and three reindeer beside it
//   the igloos        three, in the north-east; penguins waddle round them and slide across the frozen pond below
//   the snowball yard in the south-west: a heap of snow to make snowballs from, and the snowman she builds
//   the ice           the frozen pond: she glides on it
// The camera looks from the south: tall things stand at the back and the sides, the south is open.
import { shut } from './shut.js';
import { firewood } from './firewood.js';
import { THREE, rng, paper, slab, card, blob, ribbon, inPoly, edgeDist } from './kit.js';
import { sneeuwLand } from './lands.js';
import { cardField } from './cardfield.js';
import { CARDS5 } from './cards5.js';
import { HOLLY, SNOWDROP } from './snowcards.js';
import {
  fir,
  igloo,
  iglooGlow,
  workshop,
  iceLantern,
  lanternsLit,
  christmasTree,
  snowman,
  snowballs,
  santa,
  penguins,
  reindeer,
  sleigh,
  flakes,
  iceGlide,
  snowMap,
  iceMap,
  PUFF,
  jingle
} from './snow.js';
import { prints } from './walkfx.js';
import { fairyLights, lampNose, slippery } from './snow-jokes.js';

const H = 0,
  SHORE = -0.32;

export default {
  name: 'sneeuw',
  build(S) {
    const root = S.root,
      { SNOW: RIM, ICE: LAND } = sneeuwLand(); // (lands.js: the outer outline is the icy shore, the inner one the snow on top)
    const POND = blob(9.6, 1.0, 3.5, 2.0, 911, 40, 0.05);
    // banks of snow round the back and the sides (docs/islands/sneeuw.md): low enough to walk onto anywhere (she steps
    // up 0.34), each pulled in to stay at least half a step inside the snow's edge. The fir woods stand on them.
    const bank = (cx, cz, rx, rz, h, seed) => {
      const pts = blob(cx, cz, rx, rz, seed, 36, 0.06).map(([x, z]) => {
        for (let k = 1; k > 0; k -= 0.02) {
          const px = cx + (x - cx) * k,
            pz = cz + (z - cz) * k;
          if (inPoly(LAND, px, pz) && edgeDist(LAND, px, pz) >= 0.5) return [px, pz];
        }
        return [cx, cz];
      });
      return { pts, h };
    };
    const BANKS = [
      bank(-0.6, -9.3, 5.6, 1.6, 0.26, 931), // the north bank behind the tree
      bank(-13.9, -6.9, 2.0, 1.7, 0.24, 932), // north-west, beside the workshop and behind the sleigh
      bank(-15.0, 1.4, 1.3, 2.2, 0.22, 933), // west, behind the reindeer and the snowman
      bank(15.0, -0.2, 1.4, 2.1, 0.2, 934) // east, past the pond
    ];
    const riseAt = (x, z) => {
      for (const b of BANKS) if (inPoly(b.pts, x, z)) return b.h;
      return H;
    };

    /* ---------------- the land: an icy rim, thick snow on top, the frozen pond ---------------- */
    const SNOWP = paper('#eef3f8', { map: snowMap }),
      RIMP = paper('#d3e4ee', { map: snowMap }),
      SIDE = paper('#e3ecf3'),
      ICEP = paper('#c4e1ec', { map: iceMap });
    root.add(slab(RIM, SHORE, 0.55, RIMP, SIDE));
    root.add(slab(LAND, H, 0.32, SNOWP, SIDE));
    root.add(slab(POND, H + 0.025, 0.025, ICEP, paper('#e9f3f8')));
    // (a bank's cut side a shade bluer than the snow, so the rise reads from the camera)
    const BANKP = paper('#f2f6fa', { map: snowMap }),
      BANKSIDE = paper('#cfdde8');
    for (const b of BANKS) {
      root.add(slab(b.pts, H + b.h, b.h, BANKP, BANKSIDE));
      S.floor(H + b.h, b.pts);
    }
    S.sea({ land: [RIM], x0: -40, x1: 40, z0: -30, z1: 30, deep: [230, 180, 0, 0], fine: 1.8 });
    S.floor(H, POND);
    S.floor(H, LAND);
    S.floor(SHORE, RIM, 0.22); // (the pond is ice, not water: she stands on it, and glides)

    /* ---------------- paths of packed snow ---------------- */
    const laid = [POND];
    let layer = 0;
    // (packed snow gets a cut edge of its own: where a way runs into the round place, a yard or the landing, a pale one drew a
    // seam across it, one piece laid on top of another instead of one trodden way. Oscar, of the forest: "the connections for
    // other paths also feel weird. like just things added on top of each other instead of truly being connected")
    const lay = (pts, c = '#dbe5ee') => {
      const up = 0.015 + layer++ * 0.003,
        m = paper(c, { map: snowMap });
      root.add(slab(pts, H + up, up, m, m));
      laid.push(pts);
      return pts;
    };
    lay(
      ribbon(
        [
          [0.1, 7.9],
          [1.3, 6.6],
          [1.0, 5.0],
          [-0.7, 3.8],
          [0, 2.0]
        ],
        0.95,
        913
      )
    ); // from the landing up to the tree, winding between the firs
    lay(
      ribbon(
        [
          [-2.6, -1.0],
          [-5.2, -2.6],
          [-7.6, -4.2],
          [-8.6, -5.3]
        ],
        0.9,
        914
      )
    ); // west, to Santa's door
    lay(blob(-9.4, -4.7, 2.6, 1.3, 915, 30, 0.06)); // the snow trodden flat before the workshop and the sleigh
    lay(
      ribbon(
        [
          [2.8, -1.0],
          [5.2, -2.8],
          [7.8, -4.2],
          [9.4, -4.6]
        ],
        0.9,
        916
      )
    ); // east, to the igloos
    lay(
      ribbon(
        [
          [10.5, -3.6],
          [10.1, -2.5],
          [9.8, -1.6]
        ],
        0.8,
        921
      )
    ); // the penguins' way from their camp down to the ice (it stops on the bank: the ice is the ice)
    lay(blob(10.4, -4.4, 3.2, 1.4, 917, 30, 0.06));
    lay(
      ribbon(
        [
          [-1.8, 1.6],
          [-4.2, 2.3],
          [-6.4, 2.8]
        ],
        0.85,
        918
      )
    ); // south-west, to the snowball yard
    lay(blob(-8.8, 2.8, 3.4, 1.9, 919, 34, 0.06)); // (the same trodden snow as its way: one piece where they meet)
    // (the round place and the landing last, over the ends of the ways that meet in them; each yard comes after its way)
    lay(blob(0, -0.2, 3.3, 2.4, 912, 40, 0.06)); // the round place round the tree
    lay(blob(0, 8.6, 1.7, 1.1, 920, 30, 0.06)); // the landing: where the unicorn puts her down
    // the reindeer's drinking trough, frozen over, and what ran out of it frozen before it: the third one's slide (snow-jokes.js)
    const PUDDLE = [-9.3, -0.8];
    {
      const pts = blob(PUDDLE[0], PUDDLE[1], 1.35, 0.62, 943, 36, 0.05);
      root.add(slab(pts, H + 0.03, 0.03, ICEP, paper('#e9f3f8')));
      laid.push(pts);
      const [x, z] = [-9.0, -1.85],
        WOOD = paper('#b98a5e'),
        WOOD2 = paper('#9a6f49'),
        box = (w, h, d, dx, dy, dz, m, rx = 0) => {
          const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
          b.position.set(x + dx, H + dy, z + dz);
          b.rotation.x = rx;
          b.castShadow = b.receiveShadow = true;
          root.add(b);
        };
      for (const dx of [-0.55, 0.55]) box(0.12, 0.34, 0.5, dx, 0.17, 0, WOOD2);
      box(1.55, 0.3, 0.07, 0, 0.42, 0.25, WOOD, 0.16);
      box(1.55, 0.3, 0.07, 0, 0.42, -0.25, WOOD, -0.16);
      for (const dx of [-0.76, 0.76]) box(0.07, 0.3, 0.5, dx, 0.42, 0, WOOD2);
      box(1.46, 0.05, 0.46, 0, 0.5, 0, ICEP);
      // (where it ran over: icicles along the front)
      for (const [dx, h] of [
        [-0.5, 0.16],
        [-0.36, 0.26],
        [-0.2, 0.18],
        [0.12, 0.3],
        [0.26, 0.2]
      ]) {
        const c = new THREE.Mesh(new THREE.ConeGeometry(0.045, h, 5), paper('#dceef5'));
        c.rotation.x = Math.PI;
        c.position.set(x + dx, H + 0.53 - h / 2, z + 0.33);
        root.add(c);
      }
      S.solid({ x: x - 0.45, z, r: 0.36 });
      S.solid({ x: x + 0.45, z, r: 0.36 });
    }

    /* ---------------- the things ---------------- */
    const tree = christmasTree(S, 0, H, -1.3);
    const shop = workshop(S, -9.6, H, -8.1);
    // Santa's firewood, stacked from his house to the shore on both sides: behind the house she would be out of sight
    {
      const east = [[-7.5, -8.2], [-6.5, -10.6]],
        west = [[-11.65, -7.5], [-12.6, -8.6]];
      firewood(S, H, east);
      firewood(S, H, west, 62);
      shut(S, [...east, [-6.5, -13.5], [-12.9, -13.5], ...[...west].reverse(), [-11.4, -9.0], [-7.7, -9.0]]);
    }
    // (higher than she flies: she goes over them, peaks.js)
    S.peak([0, -1.3, 1.5], 5.4);
    S.peak([-8.4, -8.4, 0.8], 5.6);
    const igloos = [igloo(S, 10.2, H, -7.4, 1.55), igloo(S, 13.7, H, -4.9, 1.0), igloo(S, 6.6, H, -8.6, 1.05)];
    // lanterns where the ways begin: two at the landing, one at each way out of the square, one where the yard's way ends
    for (const [x, z] of [
      [-1.0, 7.1],
      [1.1, 7.2],
      [1.1, 2.7],
      [-3.7, -2.4],
      [3.9, -2.5],
      [-5.6, 1.7]
    ])
      iceLantern(S, x, H, z);
    const man = snowman(S, -11.6, H, 1.5);
    const santaMan = santa(S, -7.7, -5.4);
    const deer = [
      reindeer(
        S,
        [
          [-12.4, -2.6],
          [-11.0, -2.0],
          [-11.6, -3.0]
        ],
        'rendier',
        slippery(S, { x: S.at(PUDDLE)[0], z: S.at(PUDDLE)[1] })
      ),
      reindeer(
        S,
        [
          [-13.7, -1.0],
          [-13.3, -0.5],
          [-13.9, -1.7]
        ],
        'rendier2',
        fairyLights(S),
        CARDS5.rendierlampjes
      ),
      reindeer(
        S,
        [
          [-11.5, 0.2],
          [-12.1, 0.6],
          [-11.3, 0.5]
        ],
        'rendier3',
        // (the last of the three goes first in the sleigh's row, with the red nose)
        lampNose(S, () => S.eve())
      )
    ];
    deer[1].f.face = -1;
    const VILLAGE = [1, 3.4]; // the square south of the fountain
    const sled = sleigh(S, -13.2, -4.4, santaMan, deer, () => {
      for (let r = 0; r < 6; r += 0.4)
        for (let a = 0; a < 12; a++) {
          const x = VILLAGE[0] + Math.cos(a * 0.52) * r,
            z = VILLAGE[1] + Math.sin(a * 0.52) * r,
            h = S.heightAt(x, z);
          if (
            h !== null &&
            [-2.2, -1.2, 0, 0.9, 2, 3.4, 4.8, 5.6].every(d => S.free(x + d, z, h) && S.free(x + d, z - 0.4, h)) &&
            S.free(x - 0.9, z + 0.3, h)
          )
            return [x, z];
        }
      return VILLAGE;
    });
    const flock = penguins(
      S,
      [7.6, -5.2, 13.6, -3.0],
      POND.map(p => S.at(p)),
      [10.2, -5.0],
      [
        [8.2, -1.6],
        [9.6, -1.8],
        [11.0, -1.4]
      ],
      santaMan.penguin
    );
    const balls = snowballs(
      S,
      -7.6,
      H,
      3.6,
      () => [
        ...man.spheres().map(([x, y, z, r]) => ({ at: () => [x, y, z], r, hit: yy => man.hit(yy) })),
        ...flock.targets(),
        ...deer.map(d => ({
          f: d.f,
          at: () => [d.f.x, (d.f.y || 0) + 0.75, d.f.z],
          r: 0.55,
          hit: () => (d.joke.busy() || d.joke.hit?.() ? jingle(S, 3) : d.hum())
        })),
        ...(santaMan.f.g.visible
          ? [
              {
                f: santaMan.f,
                at: () => [santaMan.f.x, (santaMan.f.y || 0) + 1.0, santaMan.f.z],
                r: 0.6,
                hit: () => santaMan.hit()
              }
            ]
          : []),
        {
          f: S.uni,
          at: () => [S.uni.x, (S.uni.y || 0) + 0.8, S.uni.z],
          r: 0.55,
          hit: () => {
            S.uni.hopV = 3;
            S.sfx.neigh();
            S.confetti(S.uni.x, (S.uni.y || 0) + 1, S.uni.z, PUFF, 10, undefined, 1.8);
          }
        }
      ],
      [-18, -13, 18, 13]
    );
    const snowfall = flakes(S),
      ice = iceGlide(
        S,
        POND.map(p => S.at(p))
      );

    /* ---------------- planting: firs in groves on the banks, holly by Santa's door, snowdrops and reeds by the ice ---------------- */
    // A snowy fir wood (Oscar, on the forest: "the idea is to discover things walking through the trees"): thick stands
    // round the island and across the south, open snow only in the clearings you come upon (the square, Santa's yard, the
    // igloo camp, the ice, the snowball yard, the landing). A fir between the camera and her stays where it is: she is hidden
    // behind it a moment (Oscar, 2026-12-02: trees vanishing when she is behind them, "dont fucking do that"; so no clearView
    // on these shots). [x, z, half its width, half its depth, how many, smallest, tallest]
    const STANDS = [
      [-6.4, 9.6, 4.4, 1.7, 9, 0.75, 1.05], // the south-west wood, along the shore
      [6.2, 9.2, 4.4, 2.0, 9, 0.75, 1.05], // the south-east wood
      [-2.9, 5.9, 1.7, 1.8, 5, 0.7, 1.0], // west of the winding way
      [3.4, 5.2, 1.5, 2.0, 5, 0.7, 1.0], // east of it
      [-4.8, -0.2, 1.4, 1.0, 3, 0.8, 1.05], // between the ways west and south-west
      [4.9, 2.6, 1.3, 1.3, 3, 0.75, 1.0], // between the square and the ice
      [-12.6, 7.6, 1.8, 1.3, 4, 0.75, 1.0], // the south-west corner, behind the yard
      [11.8, 6.8, 2.6, 1.6, 6, 0.75, 1.05], // the south-east corner, past the ice
      [15.0, -0.2, 1.2, 1.9, 3, 0.85, 1.05], // on the east bank
      [-15.0, 1.4, 1.1, 1.9, 3, 0.8, 1.0], // on the west bank
      [-4.0, -9.2, 1.9, 0.8, 4, 0.8, 1.2], // on the north bank, left of the tree
      [3.2, -9.3, 1.6, 0.8, 4, 0.8, 1.15], // and right of it
      [-4.6, -5.0, 1.5, 1.3, 4, 0.85, 1.15], // between the square and Santa's
      [4.5, -5.6, 1.2, 1.3, 3, 0.85, 1.1] // between the square and the igloos
    ];
    const KEEP = [
      [-11.2, -6.5],
      [-6.6, -6.9],
      [-6.0, -7.5],
      [5.0, 0.3],
      [13.3, 4.3],
      [0, -1.3]
    ]; // (the holly, the snowdrops and the big tree, planted after)
    const OPEN = [
      [-12.2, -6.9, -5.4, -2.8], // Santa's yard: the workshop's front, Santa, the sleigh and the reindeer's line
      [-14.6, -3.6, -8.8, 0.4], // where the reindeer wander
      [5.6, -9.8, 14.4, -0.8], // the igloo camp and the penguins' way down
      [-13.2, 0.6, -4.4, 7.4], // the snowball yard: the heap, the fort, the snowman, her sister running about
      [-12.0, 7.4, -5.2, 9.8], // and a clearing in the wood south of it, so no fir stands between the camera and the heap or the snowman
      [6.4, 4.4, 14.4, 7.4], // nor between the camera and the penguins, over the ice (2026-12-23: no closer look at them any more)
      [-2.6, -7.6, 2.6, -2.0] // behind the tree (the three drifts)
    ];
    const treeOk = (x, z) => {
      if (!inPoly(LAND, x, z) || edgeDist(LAND, x, z) < 0.7) return false;
      if (BANKS.some(b => edgeDist(b.pts, x, z) < 0.45)) return false; // (on a bank or off it, never on its edge)
      if (laid.some(o => inPoly(o, x, z) || edgeDist(o, x, z) < 0.6)) return false;
      if (edgeDist(POND, x, z) < 1.0 || Math.hypot(x, z - 8.6) < 2.3) return false; // (the ice's rim; the landing's opening)
      if (OPEN.some(([x0, z0, x1, z1]) => x > x0 && x < x1 && z > z0 && z < z1)) return false;
      if (KEEP.some(([px, pz]) => Math.hypot(x - px, z - pz) < 1.0)) return false;
      if (firs.some(t => Math.hypot(t.x0 - x, t.z0 - z) < 0.95)) return false;
      return !S.solids.some(o => Math.hypot(o.x - x, o.z - z) < (o.r || 0.4) + 0.6);
    };
    const firs = [];
    let seed = 1;
    const plant = (x, z, s) => {
      const t = fir(S, x, H + riseAt(x, z), z, s, seed++);
      t.x0 = x;
      t.z0 = z;
      firs.push(t);
    };
    // the north-west bank, behind the sleigh: two placed by hand (the bank is small)
    plant(-13.0, -6.4, 1.1);
    plant(-13.6, -5.9, 0.85);
    {
      const R = rng(941);
      for (const [sx, sz, srx, srz, many, lo, hi] of STANDS)
        for (let i = 0, got = 0; i < many * 150 && got < many; i++) {
          const a = R() * 6.283,
            rr = Math.sqrt(R()),
            x = sx + Math.cos(a) * srx * rr,
            z = sz + Math.sin(a) * srz * rr;
          if (!treeOk(x, z)) continue;
          // (the tallest in a stand's middle and back, smaller towards its front edge)
          plant(x, z, lo + (hi - lo) * (0.55 * (1 - rr) + 0.45 * R()) * (z < sz ? 1 : 0.85));
          got++;
        }
    }
    // two presents Santa lost in the wood, each under a fir beside a way: found while walking through the trees. A tap and
    // it opens, something pops out; after a while it is wrapped again, to be found again
    const lost = [
      [2.6, 6.0, 2],
      [-4.6, 0.4, 4]
    ].map(([tx, tz, frame], i) => {
      const near = firs.reduce((a, t) => (Math.hypot(t.x0 - tx, t.z0 - tz) < Math.hypot(a.x0 - tx, a.z0 - tz) ? t : a)),
        x = near.x0 - 0.5,
        z = near.z0 + 0.4,
        [wx, wz] = S.at([x, z]),
        y = H + riseAt(x, z),
        box = S.figure('cadeau-bos' + (i + 1), CARDS5.cadeau),
        toy = S.figure('verrassing-bos' + (i + 1), CARDS5.verrassing);
      box.x = wx;
      box.z = wz;
      box.face = 1;
      box.setFrame(frame);
      toy.g.visible = false;
      let open = 0,
        found = 0;
      box.onTap = () => {
        if (open > 0) return;
        open = 14;
        found++;
        box.setFrame(frame + 1);
        toy.setFrame((found + i) % 3);
        toy.x = wx;
        toy.z = wz + 0.03;
        toy.floatY = toy.y = y + 0.1;
        toy.face = 1;
        toy.g.visible = true;
        toy.hopV = 4.2;
        S.sfx.boing();
        setTimeout(() => S.sfx.chime(), 200);
        S.confetti(wx, y + 0.5, wz, ['#f2c65c', '#f4a6c4', '#9ed9cf', '#fcf8f1'], 18, S.starGeo, 2.6);
      };
      return {
        step(dt) {
          if (open > 0 && (open -= dt) <= 0) {
            box.setFrame(frame);
            toy.g.visible = false;
          }
        },
        state: () => ({ open: open > 0, found }),
        at: [x, z]
      };
    });
    // three folded drifts right behind the big tree (solid: there is no room there to be hidden by it)
    const DRIFT = paper('#eef3f8', { map: snowMap, extra: { flatShading: true } });
    const drift = (x, z, rx, rz, h) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(1, 6, 2, 0, Math.PI * 2, 0, Math.PI / 2), DRIFT);
      m.scale.set(rx, h, rz);
      m.rotation.y = x * 1.7;
      m.position.set(x, H, z);
      m.castShadow = m.receiveShadow = true;
      root.add(m);
      S.solid({ x, z, r: Math.min(rx, rz) * 0.9 });
    };
    for (const [x, z, rx, rz, h] of [
      [-0.2, -5.4, 1.7, 0.9, 0.55],
      [1.9, -6.5, 0.9, 0.6, 0.35],
      [-1.9, -6.6, 0.8, 0.55, 0.3]
    ])
      drift(x, z, rx, rz, h);
    // holly by Santa's door and by the workshop's east corner, snowdrops in two patches on the ice's banks: cards cut
    // from paper (snowcards.js), all one piece
    const flora = cardField(S, { holly: HOLLY, snowdrop: SNOWDROP });
    for (const [x, z, s] of [
      [-11.2, -6.5, 0.85],
      [-6.6, -6.9, 1.0],
      [-6.0, -7.5, 0.8]
    ]) {
      flora.add('holly', x, H, z, { scale: s });
      S.solid({ x, z, r: 0.3 * s });
    }
    {
      const R = rng(971);
      for (const [cx, cz] of [
        [5.0, 0.3],
        [13.3, 4.3]
      ])
        for (let i = 0; i < 9; i++) {
          const a = R() * 6.28,
            r = Math.sqrt(R()) * 0.55,
            x = cx + Math.cos(a) * r,
            z = cz + Math.sin(a) * r * 0.7;
          if (inPoly(POND, x, z) || edgeDist(POND, x, z) < 0.25) continue;
          flora.add('snowdrop', x, H, z, { scale: 0.8 + R() * 0.4 });
        }
    }
    flora.build();
    // frosted reeds in two clumps at the ends of the pond's south rim (the middle open: the camera looks across it)
    {
      const R = rng(972);
      for (let i = 0; i < 22; i++) {
        const a = i % 2 ? 0.25 + R() * 0.7 : 2.15 + R() * 0.7,
          x = 9.6 + Math.cos(a) * 3.95,
          z = 1.0 + Math.sin(a) * 2.4 + 0.15;
        if (!inPoly(LAND, x, z) || edgeDist(LAND, x, z) < 0.4 || inPoly(POND, x, z) || edgeDist(POND, x, z) < 0.2)
          continue;
        // (on the bank, never on the ice)
        const h = 0.35 + R() * 0.3,
          m = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.018, h, 4), paper('#9fb6a0'));
        m.position.set(x, H + h / 2, z);
        m.rotation.z = (R() - 0.5) * 0.25;
        m.castShadow = true;
        root.add(m);
        if (i % 3 === 0) {
          const t = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.12, 6), paper('#8d6a48'));
          t.position.set(x, H + h - 0.02, z);
          root.add(t);
          const sn = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 4), paper('#f6f9fb'));
          sn.position.set(x, H + h + 0.05, z);
          root.add(sn);
        }
      }
    }
    // a low wall of snow blocks by the yard: a fort to throw from
    for (let i = 0; i < 6; i++) {
      const a = -0.9 + i * 0.32,
        x = -7.6 + Math.cos(a) * 1.9,
        z = 3.6 + Math.sin(a) * 1.4 + 0.9;
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.32, 0.3), paper('#eaf1f7', { map: snowMap }));
      b.position.set(x, H + 0.16, z);
      b.rotation.y = -a - Math.PI / 2;
      b.castShadow = b.receiveShadow = true;
      root.add(b);
      S.solid({ x, z, r: 0.2 });
    }

    /* ---------------- far out on the sea: icebergs, so the north never ends in nothing ---------------- */
    for (const [x, z, s, seedB] of [
      [-24, -17, 1.3, 1],
      [-9, -22, 1.8, 2],
      [10, -21, 1.5, 3],
      [25, -15, 1.1, 4],
      [27, 6, 0.8, 5],
      [-26, 4, 0.9, 6]
    ]) {
      const R = rng(980 + seedB),
        pts = [[-1.6, 0]];
      let px = -1.6;
      while (px < 1.5) {
        px += 0.35 + R() * 0.5;
        pts.push([Math.min(1.6, px), 0.5 + R() * 1.4 * (1 - Math.abs(px) / 2)]);
      }
      pts.push([1.6, 0]);
      const g = card(
        pts.map(([a, b]) => [a * s, b * s]),
        0.4 * s,
        paper('#eef5f9'),
        paper('#bcd8e6')
      );
      g.position.set(x, -1.05, z);
      g.rotation.y = (R() - 0.5) * 0.6;
      root.add(g);
      const g2 = card(
        pts.map(([a, b]) => [a * s * 0.7, b * s * 0.8]),
        0.3 * s,
        paper('#d4e7f0'),
        paper('#b2cfde')
      );
      g2.position.set(x + 0.6 * s, -1.06, z + 0.5 * s);
      g2.rotation.y = g.rotation.y + 0.4;
      root.add(g2);
    }

    // Deep prints in fresh snow (Oscar, 2026-12-19: "Diepe sporen in verse sneeuw bij het sneeuweiland. Ja, doe dat."):
    // her boots, her sister's and the unicorn's hooves press blue-grey hollows into the loose snow, bigger and longer
    // lasting than on the beach; none on the ice pond or on the packed paths, where nothing sinks in
    const steps = prints(S, {
      on: (x, z) => inPoly(LAND, x, z) && !laid.some(o => inPoly(o, x, z)),
      col: '#9fb2c9',
      ground: '#eef3f8',
      life: 120,
      deep: true,
      max: 300
    });

    const live = {
      santa: santaMan,
      sleigh: sled,
      ...Object.fromEntries(deer.map(d => [d.f.name, d])),
      penguins: flock
    };
    return {
      comes: 'level', // (a tap on anything here brings her to it: comeUp in paper.js)
      start: [0, 8.6],
      uni: [-1.1, 9.0],
      pets: flock.loose(),
      shadow: { follow: 20 },
      sky: 2.6,
      step(e) {
        tree.step(e);
        flora.step(e);
        shop.step(e);
        man.step(e);
        balls.step(e);
        santaMan.step(e);
        flock.step(e);
        sled.step(e);
        snowfall.step(e);
        steps.step(e);
        for (const l of lost) l.step(e.dt);
        ice.step(e);
        if (!sled.busy()) for (const d of deer) d.step(e);
        for (const t of firs) t.step(e);
        iglooGlow(e.eve);
        lanternsLit(e.eve, e.dt);
      },
      toys: {
        kerstboom: tree,
        sneeuwpop: man,
        sneeuwballen: balls,
        kerstman: santaMan,
        slee: sled,
        pinguins: flock,
        ijs: ice,
        voetstappen: steps,
        ...Object.fromEntries(deer.map(d => [d.f.name, d]))
      },
      // (the picture runs ahead of her: `ahead` in paper.js)
      leads: true,
      shots: [
        {
          name: 'iglo',
          zone: [5.4, -10.6, 16.6, -2.4],
          span: 11,
          tall: 7,
          rise: 0.2,
          riseTall: 0.34,
          dof: 1.2
        }, // at the igloos: lower and closer, among the penguins
        {
          name: 'werkplaats',
          zone: [-16.6, -10.6, -5.4, -0.6],
          span: 12.5,
          tall: 8,
          rise: 0.26,
          yaw: 0.22
        }, // at Santa's: a little from the side, the workshop, Santa and the sleigh together
        {
          name: 'achter',
          zone: [-4.6, -11.4, 4.6, -4.4],
          span: 13,
          tall: 8.5,
          rise: 0.75,
          riseTall: 0.9
        }, // behind the big tree: from high up, looking down past it
        { name: 'kerstboom', zone: [-3.6, -4.4, 3.6, 2.0], span: 15.5, tall: 10, rise: 0.26, ly: 1.1 }, // by the tree: further back and looking up, to see it to its star
        { name: 'ijsbaan', zone: [5.4, -2.4, 14.6, 4.4], span: 12.5, tall: 8, rise: 0.44 }, // on the ice: looking down on it
        { name: 'sneeuw', span: 15, tall: 8.5, rise: 0.32 }
      ],
      spots: { kerstboom: [0, 2.5, -1.3], sneeuwpop: [-11.6, 0.8, 1.5], sneeuwhoop: [-7.6, 0.4, 3.6] },
      places: {
        start: [0, 8.6],
        present: [lost[0].at[0] + 0.9, lost[0].at[1] + 0.3],
        present2: [lost[1].at[0] + 0.9, lost[1].at[1] + 0.3],
        way: [1.2, 5.6],
        tree: [0, 1.4],
        santa: [-6.3, -4.8],
        sleigh: [-13.6, -3.4],
        reindeer: [-11.4, -1.0],
        igloos: [8.6, -4.2],
        penguins: [11.6, -3.2],
        pond: [9.6, 1.0],
        heap: [-6.6, 4.2],
        snowman: [-10.5, 2.0],
        west: [-13.4, 1.6],
        east: [14.4, 2.6],
        north: [-1.0, -9.0]
      }
    };
  }
};
