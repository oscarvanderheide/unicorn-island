// The top of the castle's tower: the magic (docs/plan/story.md "The castle: the end of the story"). Up the spiral stair
// (set-kasteeltrap.js): a round stone top with battlements, at night, under a sky full of paper stars, the moon low.
//   the stars    one shines brighter than the rest and pulses: a tap on it, and a line of light runs to it from the last
//                one, with a note (each one higher); the next one lights up. Star by star she draws a big unicorn in the sky
//   the last one (Oscar, 2026-12-22: "at the last missing point the star we hold it above our head and it flies to that missing
//                spot and then it makes mother unicorn appear") she draws from the front of the horn's base all the way round
//                to its back; the tip of the horn is empty, and blinks together with the star on her baby's ribbon. A tap on
//                the star, her baby or the empty spot: she takes the star and holds it over her head, it goes once round them
//                and up into its place. After a while without a tap her baby thinks of it (loststar.js)
//   alive        the last line closes the picture: it fills with light and the unicorn is there in the sky, a shooting star
//                goes over, stars rain down on the tower and the camera goes far back
//   mama         (Oscar, 2026-11-28: "at the top of the castle tower in the end we make the mama grown unicorn appear. she lands
//                next to us. then baby and moma take anna and fenna down for the feast and dancing") out of the picture steps
//                the baby's mama, the grown unicorn, wings beating: she glides down and lands on the tower beside her baby, who
//                runs to her; hearts. Her sister comes up the stair after them; the girls climb on, one on each unicorn, and they
//                fly down off the tower to the hall below, which wakes up for the feast (set-kasteelzaal.js)
//                (Oscar, 2026-11-30: "very quickly already we just weirdly instantly transition to feast room. feels buggy"): the
//                reunion takes its time (the baby hopping at her side), and the picture dips slowly to dark as they fly off
//   view         first time up: the sun sets over all she came through, seen from the top, then a dip to dark (not a jump) and the camera rises from close by
//                her to the whole sky. The tower's shot shows her and the baby on the floor under the stars (landscape too)
//   out          walking down off the front: down the stairs to the hall
import { THREE, paper, slab, card, circlePts, PAPER, edgeMat, whiteEdge } from './kit.js';
import { cutout, FIGS } from './figures.js';
import { UNICORN_STARS, STAR_NOTES } from './constellation.js';
import { bubbleOver } from './bubble.js';
import { skyStar, MAMA_KEY } from './loststar.js';

const R = 3.2;
/** the whole unicorn in stars (Oscar: the head outline "does in no way resemble a unicorn"): taken from her own drawing
 *  (figures.js drawGrown, 280 x 284; the horn a little longer, so it stands out as a spike), so the picture that comes alive fits the lines. Round her: the horn's tip, her nose,
 *  her chest, a front hoof, her belly, a back hoof, her rump, the tip of her tail, her back, her ear, and back to the horn.
 *  In the sky's measure: facing left, as the picture does; PX is one drawing unit, the height a little squeezed */
const rng2 = i => ((i * 7919) % 97) / 97;
const PX = 0.023,
  SQ = 0.8,
  CX0 = 0.1,
  CY0 = 3.4;
const sky = ([u, v]) => [CX0 - (u - 140) * PX, CY0 + (142 - v) * PX * SQ];
const DOTS = UNICORN_STARS.map(sky),
  NOTES = STAR_NOTES; // (her mama's outline, dot to dot, never crossing: constellation.js)

export default {
  name: 'kasteeltoren',
  build(S) {
    const { girl, uni, sfx } = S,
      root = S.root,
      P = c => paper(c);
    // the tower's top: a round stone floor, the dark below, battlements round the back, the stair's hatch at the front
    const table = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), new THREE.MeshBasicMaterial({ color: '#232b48' }));
    table.rotation.x = -Math.PI / 2;
    table.position.y = -0.06;
    root.add(table);
    // (eight-sided, as the tower is outside: folded card, castle.js)
    root.add(
      slab(
        [...Array(8)].map((_, i) => {
          const a = Math.PI / 8 + (i * Math.PI) / 4,
            r = R / Math.cos(Math.PI / 8);
          return [Math.cos(a) * r, Math.sin(a) * r];
        }),
        0,
        0.3,
        P('#cfc8d6'),
        P('#b3abc0')
      )
    );
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * (1.05 + i * 0.1),
        x = Math.cos(a) * (R - 0.15),
        z = Math.sin(a) * (R - 0.15),
        m = new THREE.Mesh(new THREE.BoxGeometry(0.5, i % 2 ? 0.55 : 0.8, 0.3), P(i % 2 ? '#c4bccf' : '#d6d0de'));
      m.position.set(x, (i % 2 ? 0.55 : 0.8) / 2, z);
      m.rotation.y = -a + Math.PI / 2;
      m.castShadow = true;
      root.add(m);
    }
    root.add(
      slab(
        [
          [-0.55, R - 0.9],
          [0.55, R - 0.9],
          [0.55, R - 0.2],
          [-0.55, R - 0.2]
        ],
        0.012,
        0.01,
        P('#4a3f5c'),
        P('#4a3f5c')
      )
    ); // the hatch to the stairs
    S.floor(0, circlePts(R - 0.25, 961, 40));
    // (up here it is night, Oscar: "maybe at night"; the view over the island too)
    let nightUp = false;
    S.door('toren', [-R, R - 0.6, R, R + 0.3], [0, R - 1.3], [0, 1], false, () => {
      S.night(true);
      startView();
    }).byTap = 0.6; // (down the hatch: the top of the stair, set-kasteeltrap.js)
    S.door('feest', [90, 90, 91, 91], [0, R - 1.3], [0, 1]); // (after the magic: straight to the hall, where the feast unfolds. Its zone is nowhere)
    // the night sky: a big dark card, a moon, little stars everywhere
    const SKY_Z = -R - 1.2;
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(26, 14), new THREE.MeshBasicMaterial({ color: '#26304f' }));
    sky.position.set(0, 4.5, SKY_Z - 0.2);
    root.add(sky);
    const moon = card(circlePts(0.55, 962, 26), 0.02, new THREE.MeshBasicMaterial({ color: '#f6e7b8' }));
    moon.position.set(-4.6, 4.6, SKY_Z);
    root.add(moon);
    const twinkle = [];
    for (let i = 0; i < 70; i++) {
      const x = (((i * 37) % 100) / 100) * 22 - 11,
        y = 1.6 + (((i * 53) % 100) / 100) * 8.5;
      const m = new THREE.Mesh(
        new THREE.CircleGeometry(0.025 + (i % 3) * 0.015, 6),
        new THREE.MeshBasicMaterial({ color: '#fbf5ea', transparent: true })
      );
      m.position.set(x, y, SKY_Z - 0.1);
      root.add(m);
      twinkle.push(m);
    }
    /* far below on the horizon, dark against the sky, the places she knows (kasteel-plan.md, 11: "lights come on in places they
       know, the whole world is watching"). As the stars are joined, one after another somebody lights a lamp there */
    const far = (pts, x, y = 0, c = '#1b2240', z = SKY_Z + 0.02) => {
      const m = card(pts, 0.01, new THREE.MeshBasicMaterial({ color: c }));
      m.position.set(x, y, z);
      m.castShadow = false;
      root.add(m);
      return m;
    };
    {
      const hills = [[-13, -0.4]];
      for (let x = -13; x <= 13; x += 0.4)
        hills.push([x, 0.1 + 0.13 * Math.sin(x * 0.9) + 0.09 * Math.sin(x * 2.3 + 1)]);
      hills.push([13, -0.4]);
      far(hills, 0, 0, '#202848', SKY_Z);
    }
    const box4 = (w, h, x = 0, y = 0) => [
        [x - w / 2, y],
        [x + w / 2, y],
        [x + w / 2, y + h],
        [x - w / 2, y + h]
      ],
      HOUSE = [
        [-0.3, 0],
        [0.3, 0],
        [0.3, 0.34],
        [0.4, 0.34],
        [0, 0.72],
        [-0.4, 0.34],
        [-0.3, 0.34]
      ],
      // (what stands there, where, and its windows: x, y, half width)
      PLACES = [
        // the mill in the valley, the carousel, the witch's crooked house, the lighthouse, the cake, the mountain with the nest,
        // the village, and last of all home
        [-3.95, [HOUSE, circlePts(0.27, 981, 12).map(([x, y]) => [x + 0.42, y + 0.26])], [[-0.06, 0.2, 0.06]]],
        [
          4.0,
          [
            box4(0.07, 0.5),
            [
              [-0.46, 0.46],
              [0.46, 0.46],
              [0, 0.78]
            ],
            box4(0.8, 0.08)
          ],
          [
            [-0.3, 0.42, 0.035],
            [-0.1, 0.42, 0.035],
            [0.1, 0.42, 0.035],
            [0.3, 0.42, 0.035]
          ]
        ],
        [
          -7.35,
          [
            [
              [-0.24, 0],
              [0.26, 0],
              [0.34, 0.42],
              [0.44, 0.42],
              [0.16, 0.74],
              [0.3, 1.02],
              [-0.08, 0.8],
              [-0.36, 0.4],
              [-0.22, 0.42]
            ]
          ],
          [[0.03, 0.24, 0.075]]
        ],
        [
          6.25,
          [
            [
              [-0.16, 0],
              [0.16, 0],
              [0.1, 0.86],
              [-0.1, 0.86]
            ],
            box4(0.3, 0.05, 0, 0.84),
            box4(0.17, 0.2, 0, 0.88),
            [
              [-0.15, 1.07],
              [0.15, 1.07],
              [0, 1.22]
            ]
          ],
          [[0, 0.98, 0.065]]
        ],
        [
          5.15,
          [box4(0.8, 0.26), box4(0.56, 0.24, 0, 0.24), box4(0.34, 0.22, 0, 0.46)],
          [
            [-0.1, 0.72, 0.03],
            [0, 0.75, 0.03],
            [0.1, 0.72, 0.03]
          ]
        ],
        [
          -6.1,
          [
            [
              [-0.62, 0],
              [-0.3, 0.44],
              [-0.12, 0.7],
              [0.1, 0.72],
              [0.34, 0.4],
              [0.66, 0]
            ]
          ],
          [[0, 0.74, 0.05]]
        ],
        [
          -5.0,
          [HOUSE.map(([x, y]) => [x * 0.8 - 0.26, y * 0.8]), HOUSE.map(([x, y]) => [x * 0.75 + 0.3, y])],
          [
            [-0.26, 0.17, 0.05],
            [0.3, 0.2, 0.05]
          ]
        ],
        [
          7.35,
          [HOUSE.map(([x, y]) => [x * 1.15, y * 1.15]), box4(0.1, 0.3, 0.24, 0.5)],
          [
            [-0.13, 0.22, 0.06],
            [0.13, 0.22, 0.06]
          ]
        ]
      ].map(([x, shapes, wins], n) => {
        for (const q of shapes) far(q, x, 0.12);
        const lamps = wins.map(([wx, wy, r]) => {
          const pane = new THREE.MeshBasicMaterial({ color: '#ffd98a', transparent: true, opacity: 0 }),
            m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2.3), pane),
            halo = new THREE.Mesh(
              new THREE.CircleGeometry(r * 4.2, 18),
              new THREE.MeshBasicMaterial({ color: '#ffcf73', transparent: true, opacity: 0, depthWrite: false })
            );
          m.position.set(x + wx, 0.12 + wy, SKY_Z + 0.045);
          root.add(m);
          halo.position.set(x + wx, 0.12 + wy, SKY_Z + 0.05);
          root.add(halo);
          return { m, halo };
        });
        return { lamps, k: 0, n };
      });
    // the picture's stars: bigger, four points; the next one to tap shines and pulses
    const star4 = r => {
      const p = [];
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + Math.PI / 2,
          q = i % 2 ? r * 0.38 : r;
        p.push([Math.cos(a) * q, Math.sin(a) * q]);
      }
      return p;
    };
    const lit = c => new THREE.MeshBasicMaterial({ color: c, transparent: true });
    const big = DOTS.map(([x, y], i) => {
      const g = new THREE.Group();
      g.position.set(x, y, SKY_Z + 0.05);
      g.userData.live = true;
      root.add(g);
      const s = card(star4(0.22), 0.01, lit('#fff3c4'));
      g.add(s);
      const glow = new THREE.Mesh(new THREE.CircleGeometry(0.34, 20), lit('#ffe9a8'));
      glow.material.opacity = 0;
      glow.position.z = -0.01;
      g.add(glow);
      const hit = new THREE.Mesh(new THREE.CircleGeometry(0.6, 12), new THREE.MeshBasicMaterial({ visible: false }));
      g.add(hit);
      return { g, s, glow, x, y };
    });
    // the empty spot at the tip of the horn: a star's outline
    const TIP = 0,
      N = big.length - 1, // (the stars she draws herself: all but the tip, from the front of the horn's base round to its back)
      gapM = lit('#fff6d0'),
      gapFill = lit('#ffe9a8'),
      gap = new THREE.Group();
    {
      const five = Array.from({ length: 10 }, (_, i) => {
        const a = Math.PI / 2 + (i * Math.PI) / 5,
          q = i % 2 ? 0.17 : 0.31;
        return [Math.cos(a) * q, Math.sin(a) * q];
      });
      five.forEach(([ax, ay], i) => {
        const [bx, by] = five[(i + 1) % 10],
          m = new THREE.Mesh(new THREE.PlaneGeometry(Math.hypot(bx - ax, by - ay) + 0.02, 0.04), gapM);
        m.position.set((ax + bx) / 2, (ay + by) / 2, 0.01);
        m.rotation.z = Math.atan2(by - ay, bx - ax);
        gap.add(m);
      });
      gap.add(
        new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(five.map(p => new THREE.Vector2(...p)))), gapFill)
      );
      gap.position.set(big[TIP].x, big[TIP].y, SKY_Z + 0.06);
      gap.userData.live = true;
      root.add(gap);
      big[TIP].s.visible = big[TIP].glow.visible = false;
    }
    const lost = skyStar(S, 'verloren-ster-toren', 0.66),
      key = bubbleOver(S, 'gedachte-mama-toren', MAMA_KEY, 0, 2.3),
      tipAt = () => {
        const [x, z] = S.at([big[TIP].x, SKY_Z + 0.12]);
        return [x, big[TIP].y - 0.33, z];
      };
    let give = -1, // (the star on its way: the time since she was asked for it)
      takeFrom = null,
      waits = 0,
      blinkT = 0,
      tapped = false;
    const waiting = () => next === N && done < 0 && give < 0;
    const lines = [];
    let next = 0,
      done = -1,
      made = 0,
      first = true;
    const lineTo = (a, b, part = 1) => {
      const dx = (b.x - a.x) * part,
        dy = (b.y - a.y) * part,
        L = Math.hypot(dx, dy),
        m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.07), lit('#ffe9a8'));
      m.position.set(a.x, a.y, SKY_Z + 0.03);
      m.rotation.z = Math.atan2(dy, dx);
      root.add(m);
      lines.push({ m, a, L, t: 0 });
    };
    // (next: how many she has joined; the star to join now is big[next + 1])
    const join = i => {
      const b = big[i];
      if (i === TIP) {
        if (waiting()) offerStar();
        return;
      }
      if (i !== next + 1 || done >= 0) {
        if (done < 0) {
          b.g.userData.wob = 1;
          sfx.peep();
        }
        return;
      }
      sfx.note(NOTES[i]);
      b.glow.material.opacity = 0.6;
      S.confetti(
        ...S.at([b.x, SKY_Z + 0.3]).flatMap((v, j) => (j ? [b.y, v] : [v])),
        ['#fff3c4', '#ffe9a8'],
        6,
        S.starGeo,
        1.2
      );
      if (i > 1) lineTo(big[i - 1], b);
      next++;
      if (next === N) {
        // all but one: the horn's two lines, and both stop short
        lineTo(big[1], big[TIP], 0.6);
        lineTo(big[N], big[TIP], 0.6);
        waits = 0;
        sfx.chime();
      }
    };
    /* a finger may also draw on from star to star in one stroke (a fresh player tried that first, and only one star lit up):
       a thread of light runs from the last star to the finger, and every next star it comes over is joined */
    const thread = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.05), lit('#ffe9a8'));
    thread.visible = false;
    thread.userData.live = true;
    root.add(thread);
    const onGlass = b => {
        const [x, z] = S.at([b.x, SKY_Z + 0.05]);
        return S.onScreen(x, b.y, z);
      },
      stroke = {
        at: [0, 0],
        start(cx, cy) {
          stroke.at = [cx, cy];
          return true;
        },
        move(cx, cy) {
          const [px, py] = stroke.at,
            dx = cx - px,
            dy = cy - py,
            l2 = dx * dx + dy * dy || 1;
          stroke.at = [cx, cy];
          // (a quick finger jumps: every star near the line it went along counts, in their order)
          for (let n = 0, from = 0; n < big.length && next < N && done < 0; n++) {
            const [sx, sy] = onGlass(big[next + 1]),
              u = Math.min(1, Math.max(0, ((sx - px) * dx + (sy - py) * dy) / l2));
            if (u < from - 0.02 || Math.hypot(px + dx * u - sx, py + dy * u - sy) > 24) break;
            from = u;
            join(next + 1);
          }
          const last = next > 0 && next < N && done < 0 ? big[next] : null;
          thread.visible = !!last;
          if (last) {
            const [lx, ly] = onGlass(last),
              // (how big the sky is on the glass here: the picture's stars all hang in one plane that faces the camera)
              far = onGlass({ x: last.x + 1, y: last.y })[0] - lx,
              ax = (cx - lx) / far,
              ay = (ly - cy) / far;
            thread.scale.x = Math.max(0.001, Math.hypot(ax, ay));
            thread.rotation.z = Math.atan2(ay, ax);
            thread.position.set(last.x + ax / 2, last.y + ay / 2, SKY_Z + 0.04);
          }
        },
        end() {
          thread.visible = false;
        },
        cancel() {
          thread.visible = false;
        }
      };
    big.forEach((b, i) => {
      S.tap(b.g, () => join(i), 'ster' + i);
      S.drag(b.g, {
        ...stroke,
        start(cx, cy) {
          join(i);
          return stroke.start(cx, cy);
        }
      });
    });
    // the picture that comes alive: her unicorn's own drawing, glowing, filling the outline
    const tex = new THREE.CanvasTexture(cutout(FIGS.grown.w, FIGS.grown.h, c => FIGS.grown.draw(c, 0), PAPER, 1));
    tex.colorSpace = THREE.SRGBColorSpace;
    const alive = new THREE.Mesh(
      new THREE.PlaneGeometry(FIGS.grown.w * PX, FIGS.grown.h * PX),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false })
    );
    alive.position.set(CX0, CY0 + (142 - FIGS.grown.h / 2) * PX * SQ, SKY_Z + 0.02);
    alive.scale.y = SQ;
    alive.scale.x = -1;
    root.add(alive);
    const shoot = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.06), lit('#fff8dc'));
    shoot.visible = false;
    root.add(shoot);
    const light = S.lamp(0, '#c8d0ff', 9, 1.3);
    light.position.set(0, 3, 0);
    // the magic: the camera goes back, the stars rain, then down to the feast
    const magic = {
      look: S.at([0, SKY_Z + 1.5]),
      rate: 0.5,
      shot: { span: 14.5, tall: 11, rise: 0.1, riseTall: 0.16, ly: 3.2, dof: 0.2, range: 6, fx: 1, fz: 1, lag: 1 },
      step() {}
    };
    // mama's coming: the camera follows her down, then holds the two of them close; it is the stage's, so mama shows while it plays
    const meet = {
      mama: true,
      look: S.at([0, 0]),
      rate: 0.9,
      shot: { span: 9, tall: 6.6, rise: 0.14, riseTall: 0.22, ly: 1.6, dof: 0.5, range: 3, fx: 1, fz: 1, lag: 1 },
      step() {}
    };
    const ease = k => k * k * (3 - 2 * k),
      lerp = (a, b, k) => a + (b - a) * k;
    const LAND = [1.25, -0.55],
      BABY = [-0.15, -0.35],
      HATCH = [0, R - 0.75];
    let mt = -1,
      cycle = S.gear.cycle || 0; // mama's moment: -1 not yet, then the time since she stepped out of the picture; the story round
    const look = { span: 16.5, tall: 10.8, rise: 0.1, riseTall: 0.16, ly: 2.15, dof: 0.25, range: 5 }; // (wide and looking up: the whole picture in the sky shows)
    /* the view (Oscar: "when at the top, we should have a nice view of the island"; kasteel-plan.md, 11): the first time up here
       each story round, before the stars. She steps out: the picture is close behind her and her baby, nothing but sky over the
       battlements. Then it draws back slowly and up, the last wisps of mist drift apart, and there it lies, all she came
       through: the bridge that is down, the carousel, the maze, the lake, the first valley, and the other islands beyond,
       while the sun goes down over them. A dip, and she is back on top under the stars */
    const VIEW = 15,
      FROM = { span: 6, tall: 4.6, rise: 0.12, riseTall: 0.2, ly: 0.5, dof: 0.5, range: 6 },
      TO = { span: 35, tall: 25, rise: 0.36, riseTall: 0.5, ly: -7.6, dof: 0.02, range: 40 },
      // (soft, not cut from paper: seen from above and close by, flat white cards lay over the gardens like snow)
      haze = (() => {
        const c = document.createElement('canvas');
        c.width = 256;
        c.height = 96;
        const g = c.getContext('2d'),
          r = rng2(970);
        for (let k = 0; k < 26; k++) {
          const u = (k + 0.5) / 26,
            q = 16 + Math.sin(u * Math.PI) * 26,
            x = 30 + u * 196,
            y = 52 + ((k * 37) % 11) - 5 + Math.sin(k * 1.9 + r) * 6,
            m = g.createRadialGradient(x, y, 0, x, y, Math.min(q, 42));
          m.addColorStop(0, 'rgba(255,255,255,.22)');
          m.addColorStop(1, 'rgba(255,255,255,0)');
          g.fillStyle = m;
          g.fillRect(0, 0, 256, 96);
        }
        return new THREE.CanvasTexture(c);
      })(),
      wisps = [0, 1, 2, 3, 4, 5].map(i => {
        const m = new THREE.Mesh(
          new THREE.PlaneGeometry(13, 4.2),
          new THREE.MeshBasicMaterial({
            map: haze,
            color: i % 2 ? '#f3e2d6' : '#f7ecdf',
            transparent: true,
            depthWrite: false,
            side: THREE.DoubleSide,
            fog: false
          })
        );
        m.visible = false;
        m.userData.live = true;
        return { m, s: i % 2 ? 1 : -1, i };
      });
    const view = {
      t: 0,
      look: [0, 0],
      rate: 9,
      clearAir: 0,
      shot: { ...FROM, yaw: Math.PI, fx: 1, fy: 1, fz: 1, lag: 1 },
      step(dt, inp) {
        const t = (view.t += dt),
          // (a breath, then slowly, slowly back; it is nearly still at the end)
          k = ease(Math.min(1, Math.max(0, (t - 2.2) / (VIEW - 5.4))));
        // she and her baby stand up there, on the top of the castle's own tall tower, looking out (Oscar: "we see castle
        // zoomed out but we dont see our characters on the tower top"); back to the top of the stair after the dip
        const top = S.shared.towerTop,
          mid = view.mid;
        if (top && !view.back) {
          if (!view.home) view.home = { g: [girl.x, girl.z], u: uni ? [uni.x, uni.z] : null };
          for (const [f, dx, dz] of [
            [girl, -0.28, 0.12],
            [uni, 0.34, -0.12]
          ]) {
            if (!f) continue;
            f.x = top[0] + dx;
            f.z = top[1] + dz;
            f.floatY = f.y = top[2];
            f.walking = f.strolling = false;
            f.view = 'back';
          }
          view.look = [lerp(top[0], mid[0], k), lerp(top[1], mid[1], k)];
          for (const w of wisps) {
            // (hanging in the air between the tower and the gardens; they part to both sides as the picture draws back)
            const [ox, oz] = view.air || [0, 0],
              away = ease(Math.min(1, Math.max(0, (t - 4 - w.i * 0.5) / 6)));
            w.m.visible = away < 1;
            w.m.position.set(
              top[0] - ox + w.s * (2.2 + w.i * 1.1 + away * 26),
              top[2] - 4.6 - (w.i % 3) * 1.5,
              top[1] - oz + 5 + w.i * 2.4
            );
            w.m.rotation.y = Math.PI;
            w.m.material.opacity = 0.85 * (1 - away);
          }
        }
        for (const n in FROM) view.shot[n] = lerp(FROM[n], TO[n], k);
        // (from straight behind her to a little from the east: the way she came, and home beyond it)
        view.shot.yaw = Math.PI - k * 0.3;
        view.clearAir = ease(Math.min(1, Math.max(0, (t - 3) / 6)));
        if (!view.back) S.sunset(0.86 * ease(Math.min(1, Math.max(0, (t - 5) / (VIEW - 5)))));
        if (!view.back && (t > VIEW || (t > 2.5 && (inp.act || inp.x || inp.y)))) {
          view.back = true;
          S.dip(() => {
            for (const w of wisps) w.m.visible = false;
            S.night(true);
            if (view.home) {
              [girl.x, girl.z] = view.home.g;
              girl.floatY = undefined;
              girl.y = S.heightAt(girl.x, girl.z) ?? 0;
              girl.view = 'side';
              if (uni && view.home.u) {
                [uni.x, uni.z] = view.home.u;
                uni.floatY = undefined;
                uni.y = girl.y;
                uni.view = 'side';
              }
              view.home = null;
            }
            S.play(rise);
            rise.t = 0;
          }, 0.9);
        }
      }
    };
    /* back on top: the camera starts close by her and her baby and rises slowly back until the whole sky shows, the first star
       shining in it. It ends where the tower's own shot is, so nothing jumps when it lets go */
    const rise = {
      t: 0,
      look: [0, 0],
      rate: 8,
      shot: { ...look },
      step(dt, inp) {
        const t = (rise.t += dt),
          k = ease(Math.min(1, t / 3.4));
        rise.look = [girl.x, girl.z];
        Object.assign(rise.shot, {
          span: lerp(5.6, look.span, k),
          tall: lerp(4.4, look.tall, k),
          ly: lerp(0.35, look.ly, k),
          rise: lerp(0.2, look.rise, k),
          riseTall: lerp(0.28, look.riseTall, k),
          dof: lerp(0.8, look.dof, k),
          range: lerp(2, look.range, k)
        });
        if (uni && t < 0.1) {
          uni.face = 1;
          uni.hopV = 1.6;
        }
        if (t > 3.6 || (t > 1 && (inp.act || inp.x || inp.y))) S.stopPlay();
      }
    };
    /* the last star: she steps up beside her baby, takes it off the ribbon, holds it up; it leaves her hands by itself, goes
       once round the two of them, and up into the sky */
    const G = { take: 1.1, up: 1.9, go: 2.9, round: 4.7, there: 6.5 };
    const offer = {
      cinema: true,
      look: [0, 0],
      rate: 1.3,
      shot: { ...look },
      step(dt) {
        const was = give;
        give += dt;
        const t = give,
          hit = m => was < m && t >= m,
          her = uni && !uni.away ? uni : null,
          side = her ? Math.sign(girl.x - her.x) || -1 : -1;
        if (hit(0.02) || was <= 0) {
          offer.look = [girl.x, girl.z];
          offer.shot = { ...look, span: 5.4, tall: 4.4, ly: 0.05, rise: 0.12, riseTall: 0.2, dof: 0.5 };
          key.hide();
          if (her) {
            her.busy = true;
            her.view = 'side';
            her.face = side;
          }
        }
        const tx = her ? her.x + side * 0.8 : girl.x,
          tz = her ? her.z + 0.08 : girl.z,
          d = Math.hypot(tx - girl.x, tz - girl.z);
        if (t < G.take && d > 0.05) {
          const st = Math.min(d, 1.9 * dt);
          girl.x += ((tx - girl.x) / d) * st;
          girl.z += ((tz - girl.z) / d) * st;
          girl.walking = true;
          girl.face = Math.sign(tx - girl.x) || 1;
          girl.view = 'side';
        } else {
          girl.walking = false;
          girl.view = 'side';
          girl.face = -side;
        }
        if (hit(G.take)) {
          takeFrom = her
            ? [her.x + side * her.W * 0.14, (her.y || 0) + her.H * 0.42, her.z + 0.06]
            : [girl.x, girl.y + 0.6, girl.z];
          S.starTo('home');
          sfx.chime();
        }
        if (t < G.take) return;
        girl.poseName = t < G.go + 0.6 ? 'up' : null;
        const k = m => ease(Math.max(0, Math.min(1, m))),
          h = S.hand(),
          a = k((t - G.take) / (G.up - G.take)),
          over = [h.x, h.y + 0.24, h.z + 0.02];
        let p = [0, 1, 2].map(i => takeFrom[i] + (over[i] - takeFrom[i]) * a),
          size = 0.4 + 0.6 * a;
        if (hit(G.up)) {
          sfx.note(784);
          if (her) her.hopV = 2;
        }
        if (hit(G.go)) {
          offer.from = [...over];
          sfx.whoosh();
          offer.look = S.at([0, -0.6]);
          offer.shot = { ...look, span: 19.5, tall: 13, ly: 2.75 };
          offer.rate = 1.1;
        }
        if (t >= G.go) {
          // once round them, rising ...
          const f = offer.from,
            u = Math.min(1, (t - G.go) / (G.round - G.go)),
            w = u * Math.PI * 2 + Math.PI / 2,
            cx = her ? (girl.x + her.x) / 2 : girl.x,
            r = 1.35 * Math.sin(Math.PI * Math.min(1, u * 1.15) * 0.5),
            loop = [
              f[0] + (cx + Math.cos(w) * r - f[0]) * k(u * 3),
              f[1] + 1.5 * u + Math.sin(u * Math.PI) * 0.2,
              f[2] + (girl.z + Math.sin(w) * r - f[2]) * k(u * 3)
            ];
          p = loop;
          // ... and off, up to the tip of her horn
          if (t > G.round) {
            const v = k((t - G.round) / (G.there - G.round)),
              to = tipAt();
            offer.last = offer.last || loop;
            p = [0, 1, 2].map(i => offer.last[i] + (to[i] - offer.last[i]) * v);
            p[1] += Math.sin(v * Math.PI) * 1.1 - 0.1 * v;
            size = 1 + 0.3 * v;
          }
          if (Math.floor(t * 14) !== Math.floor(was * 14))
            S.confetti(p[0], p[1] + 0.3, p[2], ['#fff6d0', '#ffe9a8', '#fbf5ea'], 2, S.starGeo, 0.6);
          for (let i = 0; i < 6; i++) if (hit(G.go + 0.3 + i * 0.55)) sfx.note([523, 587, 659, 784, 880, 1047][i]);
        }
        if (her) {
          her.busy = true;
          if (t > G.go + 0.4) her.view = 'back';
        }
        if (t > G.go + 0.9) girl.view = 'back';
        lost.put({ x: p[0], y: p[1], z: p[2], size, spin: t > G.go ? (t - G.go) * 4.5 : 0, glow: 1 });
        if (t >= G.there) {
          // home: the two lines close, and the whole picture shines
          const [x, y, z] = tipAt();
          S.confetti(x, y + 0.3, z + 0.2, ['#fff6d0', '#ffe9a8', '#fbf5ea'], 26, S.starGeo, 2.6);
          sfx.note(NOTES[1] * 2);
          lineTo(big[1], big[TIP]);
          lineTo(big[N], big[TIP]);
          offer.last = null;
          give = -1;
          done = 0;
          made++;
          if (her) her.busy = false;
        }
      }
    };
    function offerStar() {
      if (!waiting() || S.playing()) return;
      give = 0;
      S.play(offer);
    }
    const startView = () => {
      // (they belong to the castle's island: up here only the tower's own room is drawn)
      const air = S.shared.castleAir;
      if (air) {
        view.air = air.at;
        for (const w of wisps) air.root.add(w.m);
      }
      const m = S.middle('kasteel');
      if (!m || S.coins.had('toren-uitzicht')) return;
      S.coins.had('toren-uitzicht', true);
      view.t = 0;
      view.back = false;
      view.mid = S.shared.towerTop ? [S.shared.towerTop[0] - 1.5, S.shared.towerTop[1] + 14.5] : m;
      if (S.shared.towerTop) view.look = [S.shared.towerTop[0], S.shared.towerTop[1]];
      S.play(view);
      S.fadeIn(0.9);
      sfx.swish(2);
    };

    const mama = S.mama(),
      zus = S.zus();
    const sky0 = () => {
      const [x, z] = S.at([CX0 - 0.2, SKY_Z + 0.6]);
      return [x, CY0 + 0.2, z];
    };
    /* the moment's beats (Oscar, 2026-12-02: "it feels rushed after meeting that the girls hop on"): after the hearts the sister
       comes up and they stand together a while; the girls walk up beside the unicorns, and only then climb on and fly */
    const ZUS_UP = 10.2,
      HOP_ON = 15.6,
      FLY = 17.6,
      FLY_END = FLY + 3.8,
      DIP = FLY + 2;
    function stepMama(dt, time) {
      const was = mt;
      mt += dt;
      const t = mt,
        [lx, lz] = S.at(LAND),
        [bx, bz] = S.at(BABY),
        [hx, hz] = S.at(HATCH);
      mama.keep = true;
      mama.g.visible = true;
      mama.busy = true;
      if (uni) {
        uni.busy = true;
        uni.away = false;
        uni.g.visible = true;
      }
      // she steps out of the picture and glides down in a wide curve, wings beating, to the tower beside her baby
      if (t < 4.2) {
        const [x0, y0, z0] = sky0(),
          k = ease(Math.min(1, t / 4.2));
        mama.flapping = true;
        mama.view = 'side';
        mama.face = k < 0.55 ? 1 : -1;
        mama.x = lerp(x0, lx, k) + Math.sin(k * Math.PI) * 2.2;
        mama.z = lerp(z0, lz, k);
        mama.floatY = mama.y = 0;
        mama.lift = lerp(y0, 0, k) + Math.sin(k * Math.PI) * 0.6;
        meet.look = [lerp(x0, (lx + bx) / 2, k), lerp(z0 + 1.5, (lz + bz) / 2, k)];
        meet.shot.ly = lerp(3.4, 1.0, k);
        meet.shot.span = lerp(13, 6.8, k);
        meet.shot.tall = lerp(10, 5, k);
        if (Math.floor(t * 4) !== Math.floor((t - dt) * 4))
          S.confetti(
            mama.x - mama.face * 0.8,
            mama.lift + 1.0,
            mama.z,
            ['#fff3c4', '#e2d8f4', '#f4a6c4'],
            3,
            S.starGeo,
            0.9
          );
        if (uni) {
          uni.view = 'side';
          uni.face = Math.sign(mama.x - uni.x) || 1;
          if (Math.floor(t * 1.4) !== Math.floor((t - dt) * 1.4)) {
            uni.hopV = 2.4;
            sfx.neigh();
          }
        }
      } else if (t < FLY) {
        mama.flapping = false;
        mama.lift = 0;
        mama.x = lx;
        mama.z = lz;
        mama.floatY = undefined;
        mama.face = t < HOP_ON - 0.4 ? -1 : 1;
        mama.view = 'side';
      }
      if (was < 4.2 && t >= 4.2) {
        mama.hopV = 1.6;
        sfx.thud();
        sfx.neigh();
        S.confetti(lx, 0.2, lz + 0.1, ['#fff3c4', '#e2d8f4', '#bba6ea'], 16, S.starGeo, 2.2);
        girl.face = 1;
      }
      if (t >= 4.4 && t < HOP_ON) {
        const [sx, sz] = S.at(t < 12.6 ? [-1.55, 0.35] : [BABY[0] - 0.75, BABY[1] + 0.45]),
          d = Math.hypot(sx - girl.x, sz - girl.z);
        if (d > 0.05) {
          const st = Math.min(d, 1.6 * dt);
          girl.dirX = (sx - girl.x) / d;
          girl.dirZ = (sz - girl.z) / d;
          girl.x += girl.dirX * st;
          girl.z += girl.dirZ * st;
          girl.walking = true;
        } else {
          girl.walking = false;
          girl.face = 1;
          girl.view = 'side';
        }
      }
      // her baby runs to her; they nuzzle; hearts
      if (uni && t >= 4.2 && t < FLY) {
        const d = Math.hypot(bx - uni.x, bz - uni.z);
        if (d > 0.05) {
          const st = Math.min(d, 2.6 * dt);
          uni.x += ((bx - uni.x) / d) * st;
          uni.z += ((bz - uni.z) / d) * st;
          uni.strolling = true;
          uni.face = 1;
        } else {
          // at her mama's side she stands side on, nose to nose with her (Oscar: "only seen from the back when she meets her mum")
          uni.strolling = false;
          uni.face = 1;
          uni.view = 'side';
        }
      }
      if (t > 5.6 && t < 10.4) {
        mama.lean = Math.min(0.16, (t - 5.6) * 0.3);
        if (uni) uni.lean = -Math.min(0.1, (t - 5.6) * 0.2);
      } else if (t >= 10.4 && t < FLY) {
        mama.lean *= Math.exp(-dt * 3);
        if (uni) uni.lean *= Math.exp(-dt * 3);
      }
      if (was < 5.8 && t >= 5.8) {
        sfx.chime();
        if (uni) uni.hopV = 2.8;
      }
      if (t > 5.8 && t < 10.2 && Math.floor(t * 3) !== Math.floor((t - dt) * 3))
        S.confetti(
          (lx + bx) / 2,
          1.5,
          (lz + bz) / 2 + 0.1,
          ['#f4a6c4', '#e98f8f', '#f8dde4'],
          3,
          S.heartGeo || S.starGeo,
          1.2
        );
      // and she is so happy: little hops at her mama's side, a neigh now and then, mama bending down to her
      if (uni && t > 6.6 && t < 10 && Math.floor(t / 1.1) !== Math.floor((t - dt) / 1.1)) {
        uni.hopV = 2 + (Math.floor(t) % 2) * 0.8;
        if (Math.floor(t / 1.1) % 2) sfx.neigh();
      }
      if (t > 4.2 && t < FLY) {
        meet.look = [(lx + bx) / 2 - 0.2, (lz + bz) / 2 + 0.2];
        const k = Math.min(1, (t - 4.2) / 2);
        meet.shot.span = lerp(6.8, 6.0, k);
        meet.shot.ly = 0.9;
      }
      // her sister comes up the stair after them, and runs over
      if (zus && t >= ZUS_UP && t < HOP_ON) {
        zus.out = true;
        zus.dozing = false;
        zus.g.visible = true;
        zus.poseName = null;
        zus.lift = 0;
        zus.lean = 0;
        zus.asleep = false;
        if (was < ZUS_UP) {
          zus.x = hx;
          zus.z = hz;
          zus.y = 0;
          zus.hopV = 2.6;
          sfx.hop();
        }
        const [tx, tz] = S.at([LAND[0] + 0.95, LAND[1] + 0.75]),
          d = Math.hypot(tx - zus.x, tz - zus.z);
        if (d > 0.05) {
          const st = Math.min(d, 1.8 * dt);
          zus.dirX = (tx - zus.x) / d;
          zus.dirZ = (tz - zus.z) / d;
          zus.x += zus.dirX * st;
          zus.z += zus.dirZ * st;
          zus.walking = true;
        } else {
          zus.walking = false;
          zus.view = 'front';
        }
      }
      /* up they climb, one on each unicorn: a little crouch, then a hop in an arc from where she stands up onto its back
         (Oscar: "when the two girls get on the unicorn, its kinda weird it happens like instantly"); her sister a moment
         after her. `k` 0 on the floor, 1 in the seat */
      const ride = (f, u, k = 1) => {
        const st = S.seat(u),
          sx = u.x - u.face * st[3],
          sz = u.z + 0.06,
          from = f.hopFrom || [sx, sz],
          e = ease(k);
        f.x = lerp(from[0], sx, e);
        f.z = lerp(from[1], sz, e);
        f.floatY = f.y = 0;
        f.lift = ((u.lift || 0) + st[0]) * e + Math.sin(k * Math.PI) * 0.55;
        f.poseName = k > 0.55 ? 'ride' : k > 0 ? 'up' : null;
        f.view = 'side';
        f.face = k < 1 ? Math.sign(sx - from[0]) || u.face : u.face;
        f.walking = false;
        f.hopV = 0;
        f.hop = 0;
      };
      const HOP_T = 0.75,
        ZUS_LAG = 0.45;
      if (was < HOP_ON && t >= HOP_ON) {
        girl.hopFrom = [girl.x, girl.z];
        if (zus) zus.hopFrom = [zus.x, zus.z];
      }
      if (was < HOP_ON + 0.25 && t >= HOP_ON + 0.25) sfx.hop();
      if (was < HOP_ON + 0.25 + ZUS_LAG && t >= HOP_ON + 0.25 + ZUS_LAG) sfx.hop();
      if (was < HOP_ON + 0.25 + HOP_T && t >= HOP_ON + 0.25 + HOP_T) {
        sfx.thud();
        if (uni) uni.hopV = 1.2;
      }
      // and off they fly, over the battlements at the front, down to the hall
      if (t >= FLY && t < FLY_END) {
        const k = ease(Math.min(1, (t - FLY) / 3.4));
        mama.flapping = true;
        if (uni) uni.flapping = true;
        for (const [u, x0, z0, up] of [[mama, lx, lz, 0], uni ? [uni, bx, bz, 0.3] : null].filter(Boolean)) {
          u.x = x0 + k * 2.6;
          u.z = z0 + k * 1.6;
          u.floatY = u.y = 0;
          u.lift = up + k * 2.2 + Math.sin(k * Math.PI) * 0.5;
        } // (up and away off the front of the tower: the hall is below)
        meet.shot.span = lerp(6.0, 8.5, k);
        meet.shot.ly = 1.2 + mama.lift * 0.6;
        meet.look = [(mama.x + (uni ? uni.x : mama.x)) / 2 - 0.2, (mama.z + (uni ? uni.z : mama.z)) / 2 - 0.9];
        if (Math.floor(t * 5) !== Math.floor((t - dt) * 5))
          S.confetti(mama.x - 1, mama.lift + 1, mama.z, ['#fff3c4', '#e2d8f4'], 2, S.starGeo, 0.8);
      }
      if (was < FLY && t >= FLY) {
        sfx.whoosh();
        sfx.neigh();
      }
      if (t >= HOP_ON && t < FLY_END) {
        // (a crouch first: 0.25 s standing, knees bent, then the hop)
        const kOf = lag => Math.min(1, Math.max(0, (t - HOP_ON - 0.25 - lag) / HOP_T));
        if (uni) {
          uni.face = 1;
          uni.view = 'side';
          ride(girl, uni, kOf(0));
        }
        mama.face = 1;
        if (zus) ride(zus, mama, kOf(ZUS_LAG));
      }
      if (was < DIP && t >= DIP)
        S.dip(() => {
          // down to the hall, which wakes up for the feast: the picture dips to dark while they fly off, and in the hall they come flying in
          mt = -2;
          mama.flapping = false;
          mama.lift = 0;
          mama.lean = 0;
          mama.busy = false;
          if (uni) {
            uni.flapping = false;
            uni.lift = 0;
            uni.lean = 0;
            uni.busy = false;
            uni.strolling = false;
          }
          for (const f of [girl, zus].filter(Boolean)) {
            f.hopFrom = null;
            f.lift = 0;
            f.poseName = null;
            f.floatY = undefined;
            f.view = 'front';
            f.walking = false;
          }
          S.coins.had('magie', true);
          S.shared.unfoldNext = true;
          S.stopPlay();
          S.through('feest');
        }, 1);
    }

    const starStep = (dt, time, here) => {
      key.step(dt);
      // (whole: the star hangs at the tip of her horn)
      if (done >= 0) {
        if (here) {
          const [x, y, z] = tipAt();
          lost.put({
            x,
            y: y - 0.1,
            z,
            size: 1.3,
            glow: 0.75 + 0.2 * Math.sin(time * 2),
            spin: Math.sin(time * 1.3) * 0.08
          });
        } else lost.put(null);
        gap.visible = false;
        return;
      }
      if (give < 0) lost.put(null);
      const w = waiting(),
        k = 0.5 + 0.5 * Math.sin(time * 4.2);
      gap.visible = true;
      gapM.opacity = w || give >= 0 ? 0.4 + 0.6 * k : 0.22;
      gapFill.opacity = w || give >= 0 ? 0.4 * k : 0;
      gap.scale.setScalar(w ? 1 + 0.12 * k : 1);
      if (!w || !here) return;
      if (!tapped && uni) {
        // (a tap on her baby gives the star too; anything else that listens to her keeps its say)
        tapped = true;
        const before = uni.onTap;
        uni.onTap = () => {
          if (waiting() && S.where() === 'kasteeltoren' && !S.playing()) {
            offerStar();
            return true;
          }
          return !!(before && before());
        };
      }
      if (S.playing()) return;
      // the star on the ribbon blinks with it
      blinkT -= dt;
      if (blinkT < 0 && uni && !uni.away) {
        blinkT = 1.5;
        S.confetti(
          uni.x + uni.face * uni.W * 0.14,
          (uni.y || 0) + uni.H * 0.45,
          uni.z + 0.1,
          ['#fff6d0', '#ffe9a8'],
          5,
          S.starGeo,
          1.1
        );
        sfx.note(1568);
      }
      waits += dt;
      if (waits > 8) {
        waits = -8;
        if (uni && !uni.away) key.show(5.4, uni, null, -1);
      }
    };

    return {
      start: [0, R - 1.3],
      uni: [-1.0, R - 1.6],
      shadow: { follow: 20 },
      step({ dt, time }) {
        // (up here it is night, however she came up: by the stair, a save, the story book)
        const upHere = S.where() === 'kasteeltoren';
        if (upHere && !nightUp) S.night(true);
        nightUp = upHere;
        // a new story round (after the flight home): the stars are dark again, the picture undrawn
        if ((S.gear.cycle || 0) !== cycle) {
          cycle = S.gear.cycle || 0;
          for (const l of lines) {
            root.remove(l.m);
            l.m.geometry.dispose();
          }
          lines.length = 0;
          next = 0;
          give = -1;
          lost.put(null);
          done = -1;
          mt = -1;
          alive.material.opacity = 0;
          first = true;
        }
        if (first) {
          first = false;
          if (S.coins.had('magie')) {
            next = N;
            for (let i = 1; i < big.length; i++) lineTo(big[i - 1], big[i]);
            lineTo(big[N], big[TIP]);
            for (const l of lines) l.t = 1;
            done = 99;
          } else if (S.gear.star === 'home') S.starTo('worn');
          // (a game put away with the star in the air: her baby has it round her neck again)
        } // (drawn before, in this save: the picture is there)
        light.intensity += (1.6 - light.intensity) * Math.min(1, dt * 3);
        for (const [i, m] of twinkle.entries()) m.material.opacity = 0.55 + Math.sin(time * (1 + (i % 4)) + i) * 0.35;
        starStep(dt, time, upHere);
        big.forEach((b, i) => {
          const on = i === next + 1 && done < 0,
            want = on ? 0.4 + Math.sin(time * 5) * 0.25 : i <= next || done >= 0 ? 0.3 : 0;
          b.glow.material.opacity += (want - b.glow.material.opacity) * Math.min(1, dt * 6);
          b.s.scale.setScalar(on ? 1.25 + Math.sin(time * 5) * 0.2 : 1);
          b.g.userData.wob = Math.max(0, (b.g.userData.wob || 0) - dt * 2);
          b.g.rotation.z = Math.sin((b.g.userData.wob || 0) * 16) * (b.g.userData.wob || 0) * 0.3;
        });
        for (const q of PLACES) {
          // (the first after three stars; home when the picture is whole)
          const on = done >= 0 || (next >= 3 + q.n * 2.8 && q.n < 7);
          q.k += ((on ? 1 : 0) - q.k) * Math.min(1, dt * 1.6);
          for (const l of q.lamps) {
            l.m.material.opacity = q.k;
            l.halo.material.opacity = q.k * (0.2 + Math.sin(time * 1.3 + q.n * 2) * 0.03);
          }
        }
        for (const l of lines) {
          l.t = Math.min(1, l.t + dt * 2.2);
          l.m.scale.x = Math.max(0.001, l.L * l.t);
          l.m.position.set(
            l.a.x + (Math.cos(l.m.rotation.z) * l.L * l.t) / 2,
            l.a.y + (Math.sin(l.m.rotation.z) * l.L * l.t) / 2,
            SKY_Z + 0.03
          );
        }
        // her unicorn's horn glows while she draws (up here only: this runs wherever she is, and on every island it rained stars)
        if (
          uni &&
          !uni.away &&
          done < 0 &&
          S.where() === 'kasteeltoren' &&
          Math.floor(time * 1.5) !== Math.floor((time - dt) * 1.5)
        )
          S.confetti(
            uni.x + uni.face * 0.55,
            (uni.y || 0) + 1.75,
            uni.z + 0.05,
            ['#fff3c4', '#e2d8f4'],
            2,
            S.starGeo,
            0.8
          );
        if (done >= 90) alive.material.opacity = 0.9;
        else if (done >= 0) {
          const was = done;
          done += dt;
          if (was < 0.6 && done >= 0.6) {
            S.play(magic);
            sfx.chime();
            sfx.song('twinkle', 'musicbox');
            if (uni && !uni.away) {
              uni.hopV = 3;
              sfx.neigh();
            }
          }
          alive.material.opacity = Math.min(0.9, Math.max(0, (done - 0.6) / 1.6));
          if (done > 2.2 && done < 3.4) {
            const k = (done - 2.2) / 1.2;
            shoot.visible = true;
            shoot.position.set(6 - k * 12, 7.5 - k * 3, SKY_Z + 0.1);
            shoot.rotation.z = 0.24;
          } else shoot.visible = false;
          if (done > 2.8 && done < 6 && Math.floor(done * 5) !== Math.floor((done - dt) * 5)) {
            const [x, z] = S.at([(Math.random() - 0.5) * 5, (Math.random() - 0.5) * 3]);
            S.confetti(x, 4.5, z, ['#fff3c4', '#f4a6c4', '#9ed9cf', '#bba6ea', '#f2c65c'], 10, S.starGeo, 1.4);
          }
          if (was < 3.6 && done >= 3.6) {
            mt = 0;
            S.stopPlay();
            S.play(meet);
            S.coins.reward('magie-sterren', girl.x, girl.y + 1.4, girl.z);
          }
          if (mt >= 0) alive.material.opacity = Math.max(0, 0.9 - mt / 1.2);
        } else alive.material.opacity = 0;
        if (mt >= 0) stepMama(dt, time);
      },
      toys: {
        toren: {
          view: () => startView(),
          state: () => ({
            lamps: PLACES.filter(q => q.k > 0.5).length,
            next,
            of: N,
            waiting: waiting(),
            gave: +give.toFixed(1),
            cloud: key.on(),
            done: done >= 0,
            made,
            magic: S.coins.had('magie'),
            mama: +mt.toFixed(1)
          })
        }
      },
      shots: [{ name: 'toren', ax: 0, az: 0, fx: 0.3, fy: 0.2, fz: 0.2, lag: 1, ...look }],
      spots: Object.fromEntries(big.map((b, i) => ['ster' + i, [b.x, b.y, SKY_Z + 0.05]])),
      places: { start: [0, R - 1.3], middle: [0, 0] }
    };
  }
};
