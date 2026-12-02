// The castle stair's puzzle rooms (Oscar: "the puzzles are cramped. we should have like separate puzzle rooms and we get
// rewarded a key that we drag to the gate then"). Each landing of the stair (set-kasteeltrap.js) has a door in the wall to a
// little room of its own; the puzzle there gives the key to the gate at that landing. Toddler-sized: no fail, no timer.
//   1 the paintings   three portraits hang crooked; a tap turns one a quarter. All three straight: they smile, and a key
//                     falls out from behind the middle one and flies to her hands
//   2 the story      (Oscar: the kitten and the shape box "suck"; he picked these two) three big picture blocks on a
//                     bench: the egg, the egg cracking, the baby unicorn, mixed up. A tap lifts one, a tap on another and the
//                     two swap places. Under each place one, two or three dots. In order, the story plays (the egg rocks, the
//                     cracked egg rocks harder, the baby hops) and the key comes out from behind
//   3 the steps      the key lies on a shelf high on the back wall, over a toy chest too tall to climb onto. A red footstool
//                     stands about: walking into it (or a tap) pushes it; against the chest it clicks into place as a step.
//                     Up the stool, onto the chest, and she reaches the key. From the floor she tries on tiptoe and the stool
//                     gives a little hop
// The key: she holds it up, then carries it (castlekey.js) out over the front of the room, back onto the stair.
// Her unicorn stays at the bottom of the stair meanwhile (these rooms are small, and it would stand in front of everything).
import { THREE, paper, slab, card, PAPER } from './kit.js';
import { roomShell, roomShot } from './rooms.js';
import { cutout, FIGS } from './figures.js';
import { ANIMALS2 } from './animals2.js';
import { EGG } from './quest.js';
import { keyCard, carriedKey, KEYCOL } from './castlekey.js';

const W = 6.0,
  D = 3.6,
  H = 3.2;
const GOLD = '#e3b04b',
  GOLD2 = '#c9a46a';
const tex = spec => {
  const t = new THREE.CanvasTexture(cutout(spec.w, spec.h, c => spec.draw(c, 0), PAPER, 1));
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};
const LOOK = {
  1: { wall: '#cfe0d2', side: '#bcd2c0', floor: '#e6dccf', rug: '#9a5fb0' },
  2: { wall: '#f1dcc8', side: '#e3c9b1', floor: '#e2d6c6', rug: '#5f86b0' },
  3: { wall: '#dcd3ee', side: '#c8bde3', floor: '#e6ddd2', rug: '#e98f8f' }
};

function room(k) {
  return {
    name: 'kasteelpuzzel' + k,
    build(S) {
      const { girl, uni, sfx } = S,
        root = S.root,
        had = n => S.coins.had(n),
        mark = n => S.coins.had(n, true),
        name = 'kasteelpuzzel' + k,
        L = LOOK[k],
        pre = {};
      const { put, box, rect, P } = roomShell(S, {
        W,
        D,
        H,
        floor: L.floor,
        wall: L.wall,
        side: L.side,
        dark: '#2e2635',
        skirt: GOLD2,
        // (in the paintings' room the windows stand further out: the paintings hang between them, not in front of them)
        windows: [
          [k === 1 ? -2.45 : -2.1, 2.2, 0.6, 0.8],
          [k === 1 ? 2.45 : 2.1, 2.2, 0.6, 0.8]
        ],
        sky: ['#bfe3ea', '#cbd3ef', '#e8c6d8'][k - 1],
        frame: GOLD2,
        door: 'puzzel' + k,
        mat: '#d9534f',
        before: () => {
          if (k === 3) {
            pre.chest = S.floor(0.62, [
              [0, 0],
              [0, 0],
              [0, 0]
            ]);
            pre.step = S.floor(0.31, [
              [0, 0],
              [0, 0],
              [0, 0]
            ]);
          }
        },
        arrive: () => {
          girl.lift = 0;
          girl.poseName = null;
        }
      });
      root.add(slab(rect(-1.4, -0.5, 1.4, 0.9), 0.012, 0.01, P(L.rug), P('#fbf5ea')));
      const light = S.lamp(0, '#ffd7a0', 7, 1.3);
      light.position.set(0, 2.6, 0.4);
      const here = () => S.where() === name,
        local = () => {
          const [ox, oz] = S.at([0, 0]);
          return [girl.x - ox, girl.z - oz];
        };
      const carried = carriedKey(S, name);
      // the reward: the key flies from `from` (the room's measure) to her hands, she holds it up high, a fanfare
      const KEYN = 'sleutel-' + k,
        solvedKey = 'puzzel-' + k;
      const flyKey = keyCard(KEYCOL[k]);
      flyKey.visible = false;
      flyKey.scale.setScalar(1.4);
      root.add(flyKey);
      let reward = -1,
        rewardFrom = null;
      const giveKey = from => {
        if (had(KEYN) || reward >= 0) return;
        reward = 0;
        rewardFrom = from;
        flyKey.visible = true;
        sfx.chime();
        S.coins.reward(solvedKey, ...S.at([from[0], from[2]]).flatMap((v, j) => (j ? [from[1], v] : [v])));
      };
      const stepReward = dt => {
        if (reward < 0) return;
        reward += dt;
        const t = Math.min(1, reward / 1.3),
          e = t * t * (3 - 2 * t),
          h = S.head(),
          [ox, oz] = S.at([0, 0]);
        flyKey.position.set(
          rewardFrom[0] + (h.x - ox - rewardFrom[0]) * e,
          rewardFrom[1] + (h.y + 0.35 - rewardFrom[1]) * e + Math.sin(t * Math.PI) * 0.7,
          rewardFrom[2] + (h.z - oz + 0.05 - rewardFrom[2]) * e
        );
        flyKey.rotation.set(0, 0, reward * 6 * (1 - t));
        if (t >= 1) {
          girl.poseName = 'up';
          girl.view = 'front';
          if (reward - dt < 1.3) {
            sfx.song('fanfare', 'trumpet');
            girl.hopV = 2.6;
            S.confetti(girl.x, girl.y + 1.6, girl.z, [KEYCOL[k], '#fbf5ea', '#f2c65c'], 18, S.starGeo, 2.2);
          }
        }
        if (reward > 3.0) {
          reward = -1;
          flyKey.visible = false;
          mark(KEYN);
          girl.poseName = null;
        }
      };
      const busy = () => S.playing() || reward >= 0;
      let puzzle = null;

      /* ---------------- 1: the crooked paintings ---------------- */
      if (k === 1) {
        const PICS = [FIGS.grown, ANIMALS2.draakje, ANIMALS2.pauw],
          PX = [-1.35, 0, 1.35];
        const paints = PICS.map((spec, i) => {
          const outer = new THREE.Group();
          put(outer, PX[i], 1.75, -D / 2 + 0.1);
          const g = new THREE.Group();
          g.userData.live = true;
          outer.add(g);
          g.add(
            card(
              [
                [-0.46, -0.46],
                [0.46, -0.46],
                [0.46, 0.46],
                [-0.46, 0.46]
              ],
              0.05,
              P(GOLD2),
              P(GOLD2),
              [
                [
                  [-0.37, -0.37],
                  [-0.37, 0.37],
                  [0.37, 0.37],
                  [0.37, -0.37]
                ]
              ]
            )
          );
          const s = Math.min(0.7 / spec.w, 0.7 / spec.h),
            pic = new THREE.Mesh(
              new THREE.PlaneGeometry(spec.w * s, spec.h * s),
              new THREE.MeshStandardMaterial({ map: tex(spec), alphaTest: 0.5, roughness: 0.95 })
            );
          const bg = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 0.74), P(['#cfe8ee', '#f6e3c8', '#e2f0d8'][i]));
          bg.position.z = 0.01;
          g.add(bg);
          pic.position.z = 0.02;
          g.add(pic);
          const q = { g, q: [1, 2, 3][i], rot: [1, 2, 3][i] };
          g.rotation.z = (-q.rot * Math.PI) / 2;
          S.tap(
            g,
            () => {
              if (done() || busy()) return;
              S.walkThen(...S.at([PX[i], -D / 2 + 1.1]), () => {}, 3);
              q.q++;
              sfx.click();
            },
            'puzzel-schilderij' + i
          );
          return q;
        });
        let solved = false;
        const done = () => solved || had(KEYN);
        puzzle = {
          state: () => ({ paints: paints.map(q => ((q.q % 4) + 4) % 4), solved }),
          reset() {
            solved = false;
            paints.forEach((q, i) => {
              q.q = q.rot = [1, 2, 3][i];
            });
          },
          step(dt) {
            if ((had(KEYN) || had('poort-1')) && !solved) {
              solved = true;
              for (const q of paints) q.q = q.rot = 4;
            }
            for (const q of paints) {
              q.rot += (q.q - q.rot) * Math.min(1, dt * 8);
              q.g.rotation.z = (-q.rot * Math.PI) / 2;
            }
            if (!solved && paints.every(q => q.q % 4 === 0) && paints.every(q => Math.abs(q.rot - q.q) < 0.02)) {
              solved = true;
              sfx.hello();
              S.confetti(
                ...S.at([0, -D / 2 + 0.3]).flatMap((v, j) => (j ? [1.75, v] : [v])),
                ['#f2c65c', '#fbf5ea'],
                14,
                S.starGeo,
                1.8
              );
              setTimeout(() => giveKey([0, 1.5, -D / 2 + 0.2]), 700);
            }
          }
        };
      }

      /* ---------------- 2: the story in order ---------------- */
      if (k === 2) {
        const SX = [-1.35, 0, 1.35],
          SZ = -D / 2 + 0.62,
          BY = 0.34,
          C = 0.78,
          START = [1, 2, 0]; // (picture i stands at place START[i]: the baby first, then the egg, then the crack)
        // a long low bench against the back wall; on its front under each place one, two or three white dots
        {
          const top = box(4.3, 0.08, 0.8, '#c79a66');
          top.position.set(0, BY - 0.04, SZ);
          root.add(top);
          const fr = box(4.3, BY - 0.08, 0.05, '#b9875a');
          fr.position.set(0, (BY - 0.08) / 2, SZ + 0.37);
          root.add(fr);
          SX.forEach((x, i) => {
            for (let d = 0; d <= i; d++) {
              const pip = new THREE.Mesh(new THREE.CircleGeometry(0.05, 14), P('#fbf5ea'));
              pip.position.set(x + (d - i / 2) * 0.15, (BY - 0.08) / 2, SZ + 0.43);
              root.add(pip);
            }
          });
          S.wall(0, SZ, 2.2, 0.43);
        }
        const pic = (spec, f, view) => {
          const t = new THREE.CanvasTexture(cutout(spec.w, spec.h, c => (view || spec.draw)(c, f), PAPER, 1));
          t.colorSpace = THREE.SRGBColorSpace;
          const s = Math.min(0.66 / spec.w, 0.66 / spec.h);
          return new THREE.Mesh(
            new THREE.PlaneGeometry(spec.w * s, spec.h * s),
            new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, roughness: 0.95 })
          );
        };
        // three big picture blocks: the egg, the egg cracking, the baby unicorn (her own story)
        const cubes = [
          [EGG, 0],
          [EGG, 1],
          [FIGS.baby, 0, FIGS.baby.front]
        ].map(([spec, f, view], i) => {
          const g = new THREE.Group();
          g.userData.live = true;
          root.add(g);
          const b = box(C, C, C, ['#f6e3c8', '#cfe8ee', '#e2f0d8'][i]);
          g.add(b);
          const face = new THREE.Mesh(new THREE.PlaneGeometry(C - 0.1, C - 0.1), P('#fbf5ea'));
          face.position.z = C / 2 + 0.005;
          g.add(face);
          const art = new THREE.Group();
          art.position.z = C / 2 + 0.012;
          g.add(art);
          const m = pic(spec, f, view);
          art.add(m);
          const q = {
            i,
            g,
            art,
            slot: START[i],
            x: SX[START[i]],
            from: SX[START[i]],
            t: 1,
            up: 0,
            lift: 0,
            hop: 0,
            wob: 0
          };
          S.tap(g, () => pick(q), 'verhaal' + i);
          return q;
        });
        let sel = null,
          solved = false,
          show = -1;
        const done = () => solved || had(KEYN);
        const pick = q => {
          if (done() || busy() || cubes.some(c => c.t < 1)) return;
          S.walkThen(
            ...S.at([SX[q.slot], SZ + 0.95]),
            () => {
              if (done() || cubes.some(c => c.t < 1)) return;
              if (sel === null) {
                sel = q;
                sfx.hop();
                return;
              }
              if (sel === q) {
                sel = null;
                sfx.click();
                return;
              }
              const a = sel;
              sel = null;
              [a.slot, q.slot] = [q.slot, a.slot];
              for (const [c, up] of [
                [a, 1],
                [q, 0]
              ]) {
                c.from = c.x;
                c.t = 0;
                c.up = up;
              }
              sfx.swish(3);
            },
            0.5
          );
        };
        puzzle = {
          state: () => ({ order: [0, 1, 2].map(s => cubes.find(c => c.slot === s).i), sel: sel && sel.i, solved }),
          reset() {
            solved = false;
            show = -1;
            sel = null;
            cubes.forEach((c, i) => {
              c.slot = START[i];
              c.x = c.from = SX[c.slot];
              c.t = 1;
            });
          },
          step(dt) {
            if ((had(KEYN) || had('poort-2')) && !solved) {
              solved = true;
              sel = null;
              for (const c of cubes) {
                c.slot = c.i;
                c.x = c.from = SX[c.i];
                c.t = 1;
              }
            }
            for (const c of cubes) {
              if (c.t < 1) {
                c.t = Math.min(1, c.t + dt / 0.7);
                const e = c.t * c.t * (3 - 2 * c.t);
                c.x = c.from + (SX[c.slot] - c.from) * e; // a swap: one goes up and over, the other along the front
                c.g.position.set(
                  c.x,
                  BY + C / 2 + (c.up ? Math.sin(c.t * Math.PI) * 0.95 : 0),
                  SZ + (c.up ? 0 : Math.sin(c.t * Math.PI) * 0.5)
                );
                if (c.t >= 1 && c.up && !solved && cubes.every(o => o.slot === o.i)) {
                  solved = true;
                  show = 0;
                  sfx.hello();
                }
              } else c.g.position.set(SX[c.slot], BY + C / 2, SZ);
              c.lift += ((sel === c ? 1 : 0) - c.lift) * Math.min(1, dt * 10);
              c.g.position.y += c.lift * 0.22;
              c.g.rotation.z = sel === c ? Math.sin(performance.now() / 90) * 0.05 : 0;
              c.hop = Math.max(0, c.hop - dt * 2.4);
              c.g.position.y += Math.sin(c.hop * Math.PI) * 0.3;
              c.wob = Math.max(0, c.wob - dt * 1.5);
              c.art.rotation.z = Math.sin(c.wob * 20) * c.wob * 0.25;
            }
            // put right, the story plays once: the egg rocks, the cracked egg rocks harder, the baby hops; then the key comes out from behind
            if (show >= 0) {
              const s0 = show;
              show += dt;
              const at = t => s0 < t && show >= t;
              [0, 1, 2].forEach(i => {
                if (at(0.3 + i * 0.8)) {
                  const c = cubes[i];
                  c.wob = i < 2 ? 0.8 + i * 0.4 : 0;
                  if (i === 2) {
                    c.hop = 1;
                    sfx.neigh();
                  } else sfx.note([392, 523.3][i]);
                  S.confetti(
                    ...S.at([SX[i], SZ + 0.4]).flatMap((v, j) => (j ? [BY + C, v] : [v])),
                    ['#f2c65c', '#fbf5ea', '#f4a6c4'],
                    8,
                    S.starGeo,
                    1.6
                  );
                }
              });
              if (at(2.8)) {
                show = -1;
                giveKey([0, BY + C + 0.4, SZ]);
              }
            }
          }
        };
        puzzle.spots = Object.fromEntries(SX.map((x, i) => ['plaats' + i, [x, BY + C / 2, SZ + C / 2]]));
      }

      /* ---------------- 3: steps up to the shelf ---------------- */
      if (k === 3) {
        const TX = 0.2,
          TS = 0.84,
          TH = 0.62,
          TZ = -D / 2 + 0.1 + TS / 2,
          SS = 0.62,
          SH = 0.31,
          SHELF = 1.86,
          KEYAT = [TX, SHELF + 0.3, -D / 2 + 0.22];
        const XS = [-W / 2 + 0.9, W / 2 - 0.9],
          ZS = [TZ, 0.55]; // where the stool can go: never so near a wall that she cannot get round it, never down where the room's way out is
        // the toy chest under the shelf: too high to climb onto from the floor
        {
          const g = new THREE.Group();
          g.position.set(TX, 0, TZ);
          root.add(g);
          const c = box(TS, TH, TS, '#b9875a');
          c.position.y = TH / 2;
          g.add(c);
          const l = box(TS + 0.04, 0.07, TS + 0.04, '#9a6e47');
          l.position.y = TH;
          g.add(l);
          for (const s of [-0.27, 0.27]) {
            const b2 = box(0.06, TH + 0.02, TS + 0.05, GOLD);
            b2.position.set(s, TH / 2, 0);
            g.add(b2);
          }
          const star = card(
            Array.from({ length: 10 }, (_, i) => {
              const a = -Math.PI / 2 + (i * Math.PI) / 5,
                r = i % 2 ? 0.07 : 0.15;
              return [Math.cos(a) * r, -Math.sin(a) * r];
            }),
            0.02,
            P('#f2c65c')
          );
          star.position.set(0, TH / 2, TS / 2 + 0.02);
          g.add(star);
          pre.chest.pts = rect(TX - TS / 2, TZ - TS / 2, TX + TS / 2, TZ + TS / 2).map(S.at);
        }
        // the shelf high on the back wall, a red cushion on it, and the key on the cushion
        {
          const sh = box(1.2, 0.07, 0.36, '#9a6e47');
          sh.position.set(TX, SHELF, -D / 2 + 0.22);
          root.add(sh);
          for (const s of [-0.45, 0.45]) {
            const br = card(
              [
                [0, 0],
                [0.22, 0],
                [0, -0.26]
              ],
              0.05,
              P('#9a6e47')
            );
            br.rotation.y = -Math.PI / 2;
            br.position.set(TX + s, SHELF - 0.035, -D / 2 + 0.08);
            root.add(br);
          }
          const cu = box(0.46, 0.09, 0.28, '#d9534f');
          cu.position.set(TX, SHELF + 0.08, -D / 2 + 0.22);
          root.add(cu);
        }
        // the footstool: red, on four short legs. It slides the way she pushes it (walking into it, or a tap: she steps round to
        // the side nearest her and gives it a push); against the chest it clicks into place, and then it is a step
        const stool = new THREE.Group();
        stool.userData.live = true;
        root.add(stool);
        {
          const seat = box(SS, 0.09, SS, '#d9534f');
          seat.position.y = SH - 0.045;
          stool.add(seat);
          const rim = box(SS + 0.03, 0.03, SS + 0.03, '#fbf5ea');
          rim.position.y = SH - 0.1;
          stool.add(rim);
          for (const [a, b2] of [
            [-1, -1],
            [1, -1],
            [-1, 1],
            [1, 1]
          ]) {
            const leg = box(0.07, SH - 0.1, 0.07, '#9a6e47');
            leg.position.set(a * (SS / 2 - 0.07), (SH - 0.1) / 2, b2 * (SS / 2 - 0.07));
            stool.add(leg);
          }
        }
        let sx = -1.7,
          sz = 0.3,
          docked = false,
          shove = null,
          nudge = 0,
          reach = -1,
          trying = -1,
          stoolHop = 0;
        const START3 = [sx, sz];
        const step3 = pre.step;
        step3.off = true;
        // (it keeps her out by her own half width too: she is stopped by its side, not with half of her inside it)
        const BODY = 0.22,
          sWall = S.wall(sx, sz, SS / 2 + BODY, SS / 2 + BODY);
        const place = () => {
          step3.pts = rect(sx - SS / 2, sz - SS / 2, sx + SS / 2, sz + SS / 2).map(S.at);
          const [wx, wz] = S.at([sx, sz]);
          sWall[0] = wx;
          sWall[1] = wz;
          sWall[2] = sWall[3] = docked ? 0 : SS / 2 + BODY;
          step3.off = !docked;
        };
        // a slide along one axis; it stops at the walls' margin, and against the chest it docks, lined up with it
        const slide = (ax, d) => {
          if (docked) return 0;
          const half = (SS + TS) / 2;
          if (ax === 'x') {
            let nx = Math.max(XS[0], Math.min(XS[1], sx + d));
            const overlapZ = Math.abs(sz - TZ) < half - 0.02;
            if (overlapZ && Math.abs(nx - TX) < half) {
              nx = TX - Math.sign(TX - sx) * half;
              dock('x');
            }
            const m = Math.abs(nx - sx);
            sx = nx;
            return m;
          }
          let nz = Math.max(ZS[0], Math.min(ZS[1], sz + d));
          const overlapX = Math.abs(sx - TX) < half - 0.02;
          if (overlapX && nz - TZ < half) {
            nz = TZ + half;
            dock('z');
          }
          const m = Math.abs(nz - sz);
          sz = nz;
          return m;
        };
        const dock = ax => {
          if (docked) return;
          docked = true;
          shove = null;
          if (ax === 'x') sz = TZ;
          else sx = TX;
          sfx.thud();
          setTimeout(() => sfx.click(), 120);
          S.confetti(
            ...S.at([sx, sz]).flatMap((v, j) => (j ? [SH + 0.1, v] : [v])),
            ['#f2c65c', '#fbf5ea'],
            10,
            S.starGeo,
            1.6
          );
        };
        let rolled = 0;
        const moved = m => {
          rolled += m;
          if (Math.floor(rolled / 0.5) !== Math.floor((rolled - m) / 0.5)) sfx.thud();
        };
        S.tap(
          stool,
          () => {
            if (docked) {
              tryKey();
              return;
            }
            if (busy() || shove) return;
            const [gx, gz] = local(),
              dx = sx - gx,
              dz = sz - gz,
              ax = Math.abs(dx) > Math.abs(dz) ? 'x' : 'z',
              sg = Math.sign(ax === 'x' ? dx : dz) || 1;
            const from = ax === 'x' ? [sx - sg * (SS / 2 + 0.38), sz] : [sx, sz - sg * (SS / 2 + 0.38)];
            S.walkThen(
              ...S.at(from),
              () => {
                shove = { ax, sg, left: 0.7 };
              },
              0.25
            );
          },
          'krukje'
        );
        const tryKey = () => {
          if (had(KEYN) || busy()) return;
          if (onTop()) {
            reach = 0;
            return;
          }
          if (docked) {
            S.walkThen(...S.at([TX, TZ + 0.1]), () => {}, 0.2);
            return;
          } // (with the step in place she climbs up, and reaches it from the top)
          S.walkThen(
            ...S.at([TX, TZ + TS / 2 + 0.3]),
            () => {
              trying = 0;
              girl.poseName = 'up';
              girl.hopV = 2.4;
              sfx.hop();
            },
            0.4
          );
        };
        S.tap(flyKey, tryKey, 'sleutelplank');
        const onTop = () => {
          const [gx, gz] = local();
          return girl.y > TH - 0.06 && Math.abs(gx - TX) < TS / 2 + 0.05 && Math.abs(gz - TZ) < TS / 2 + 0.05;
        };
        place();
        puzzle = {
          state: () => ({ stool: [sx, sz], docked, onTop: onTop() }),
          reset() {
            docked = false;
            [sx, sz] = START3;
            shove = null;
            reach = -1;
            trying = -1;
            place();
          },
          step(dt) {
            if ((had(KEYN) || had('poort-3')) && !docked) {
              docked = true;
              sx = TX;
              sz = TZ + (SS + TS) / 2;
            }
            // walking into it: it slides the way she walks (along the bigger of her two directions), as the cave's stone does
            if (!docked && !shove && !busy() && here()) {
              const p = S.pushing(),
                [gx, gz] = local(),
                pl = Math.hypot(p[0], p[1]);
              if (pl > 0.5) {
                const ax = Math.abs(p[0]) >= Math.abs(p[1]) ? 'x' : 'z',
                  sg = Math.sign(ax === 'x' ? p[0] : p[1]),
                  along = ax === 'x' ? sx - gx : sz - gz,
                  across = ax === 'x' ? sz - gz : sx - gx;
                if (along * sg > 0 && Math.abs(along) < SS / 2 + 0.5 && Math.abs(across) < SS / 2 + 0.12)
                  moved(slide(ax, sg * 1.1 * dt));
              }
            }
            if (shove) {
              const d = Math.min(shove.left, dt * 1.4);
              shove.left -= d;
              const m = slide(shove.ax, shove.sg * d);
              moved(m);
              girl.poseName = 'hold';
              if (shove && (shove.left <= 0 || m < 1e-4)) {
                shove = null;
                girl.poseName = null;
              }
              if (!shove) girl.poseName = null;
            }
            place();
            stool.position.set(sx, 0, sz);
            // the key: on the shelf until she reaches it from the top of the chest (by herself once she stands up there)
            if (!had(KEYN) && reward < 0) {
              flyKey.visible = true;
              flyKey.position.set(...KEYAT);
              flyKey.rotation.set(0, 0, Math.sin(nudge * 30) * nudge * 0.3);
              nudge = Math.max(0, nudge - dt * 1.5);
            }
            if (reach < 0 && !had(KEYN) && reward < 0 && onTop() && !S.playing()) reach = 0;
            if (reach >= 0) {
              reach += dt;
              girl.poseName = 'up';
              girl.view = 'back';
              if (reach > 0.45) {
                reach = -1;
                girl.poseName = null;
                giveKey([...KEYAT]);
              }
            }
            // from the floor: on tiptoe and a hop, but it is too high. The key wiggles, and the stool gives a little hop: use me
            if (trying >= 0) {
              trying += dt;
              if (trying > 0.2 && nudge === 0 && trying < 0.3) nudge = 1;
              if (trying > 0.8) {
                trying = -1;
                girl.poseName = null;
                if (!docked) stoolHop = 1;
              }
            }
            stoolHop = Math.max(0, stoolHop - dt * 2.5);
            stool.position.y = Math.sin(stoolHop * Math.PI) * 0.12;
          }
        };
        puzzle.spots = { krukje: [START3[0], 0.2, START3[1]], sleutel: [...KEYAT] };
      }

      let parked = false,
        cycle = S.gear.cycle || 0;
      return {
        start: [0, D / 2 - 0.95],
        uni: [-2.2, D / 2 - 0.8],
        shadow: { follow: 20 },
        step({ dt }) {
          // her unicorn stays at the bottom of the stair: not in here
          if (here() && uni) {
            parked = true;
            uni.away = true;
            uni.busy = true;
          } else if (parked && uni) {
            parked = false;
            uni.away = false;
            uni.busy = false;
          }
          light.intensity += (1.8 - light.intensity) * Math.min(1, dt * 3);
          if ((S.gear.cycle || 0) !== cycle) {
            cycle = S.gear.cycle || 0;
            if (puzzle) puzzle.reset();
            reward = -1;
            flyKey.visible = false;
          } // (a new story round: the puzzle is new again)
          if (puzzle) puzzle.step(dt);
          stepReward(dt);
          carried.step(reward >= 0);
        },
        toys: {
          ['puzzel' + k]: { state: () => ({ ...(puzzle ? puzzle.state() : {}), key: had(KEYN), reward: reward >= 0 }) }
        },
        shots: [{ ...roomShot(name, 8.0, 6.2), ly: 0.55 }],
        spots: (puzzle && puzzle.spots) || {},
        places: { start: [0, D / 2 - 0.95], middle: [0, 0.3] }
      };
    }
  };
}

export const puzzel1 = room(1),
  puzzel2 = room(2),
  puzzel3 = room(3);
