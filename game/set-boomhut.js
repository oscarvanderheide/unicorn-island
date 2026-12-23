// Up in the treehouse: a room of its own far beside the world (Oscar: "i want to go inside a room when entering the
// treehouse, like when entering a house. not just be in the outside world in a treehouse"). She comes in at the top of the
// rope ladder (treehouse.js). Plank walls, and the back wide open to the leaves as the treehouse is outside, with a rail
// across it (Oscar: "the treehouse is open on the front side so why ... does it even need a window?"); a beam overhead that
// the chair and the lantern hang from; a braided rug.
//   the telescope    on its tripod in the open side, looking out over the rail. A tap: she walks over and looks through it, and the picture is far out over another island, a
//                    different one each time; a moment later (or a touch) she is back
//   the chair        a hanging basket chair: a tap and she climbs in; it swings left and right, pushes in time swing it higher
//   the lantern      a tap: on or off
//   the zipline door in the back wall stands open: the cable goes past outside and its red bar hangs in the doorway.
//                    Walking through it she takes hold of the bar and whizzes down to the village (treehouse.js)
//   the hatch        at the front: walking down over it she is on the ladder again, and climbs down
import { THREE, paper, slab, card, blob, whiteEdge } from './kit.js';
import { roomShell, roomShot } from './rooms.js';
import { CARDS3 } from './cards3.js';
import { cutout } from './figures.js';
import { E, piece, ink } from './cut.js';
import { PAPER } from './kit.js';
import { acornStore } from './potion.js';
import { ANIMALS } from './animals.js';

const W = 5.0,
  D = 3.2,
  H = 2.6,
  ZX = 1.5,
  LX = -0.45,
  LW = 1.9; // (ZX: where the zipline doorway is in the back wall; LX, LW: the open lookout)
const LEAF = ['#6f9a5e', '#7fa676', '#86ad6e', '#5f8a55'];

export default {
  name: 'boomhut',
  build(S) {
    const { girl, sfx } = S,
      root = S.root;
    const { put, box, rect, P } = roomShell(S, {
      W,
      D,
      H,
      floor: '#d2a774',
      boards: '#b98a5a',
      wall: '#c99a68',
      side: '#b98a5a',
      dark: '#3d3430',
      windows: [],
      openings: [
        [LX, LW, H - 0.2],
        [ZX, 0.9, 1.8]
      ],
      sky: '#bfe3ea',
      frame: '#8d6a48',
      door: 'boomhut'
    });
    // the planks of the back wall, and leaves crowding round outside the window and the doorway
    for (let i = 0; i < 11; i++) {
      const x = -W / 2 + 0.45 * (i + 1);
      if (Math.abs(x - ZX) < 0.5 || Math.abs(x - LX) < LW / 2 + 0.05) continue;
      put(box(0.025, H - 0.05, 0.01, '#a97a4e'), x, H / 2, -D / 2 + 0.045);
    }
    // the lookout: sky behind the leaves, a rail across it on three posts
    put(new THREE.Mesh(new THREE.PlaneGeometry(LW + 0.6, H - 0.45), P('#bfe3ea')), LX, (H - 0.45) / 2, -D / 2 - 0.9); // (no higher than the wall: from the camera it would show over its top)
    for (const y of [0.55, 0.95]) put(box(LW, 0.06, 0.06, '#a97a4e'), LX, y, -D / 2 + 0.05);
    for (const s of [-1, 0, 1]) put(box(0.07, 0.98, 0.07, '#8d6a48'), LX + s * (LW / 2 - 0.04), 0.49, -D / 2 + 0.05);
    for (const [x, y, r, k] of [
      [-1.2, 1.3, 0.45, 0],
      [0.1, 1.95, 0.5, 1],
      [-0.35, 1.0, 0.35, 2],
      [-0.85, 2.1, 0.4, 3],
      [-1.35, 0.45, 0.4, 1],
      [0.3, 0.6, 0.38, 0],
      [ZX - 0.55, 1.6, 0.45, 2],
      [ZX + 0.5, 1.3, 0.5, 0],
      [ZX + 0.2, 2.0, 0.5, 1],
      [ZX - 0.3, 0.5, 0.4, 3],
      [ZX + 0.45, 0.4, 0.35, 1]
    ]) {
      const c = new THREE.Mesh(new THREE.CircleGeometry(r, 16), P(LEAF[k]));
      put(c, x, y, -D / 2 - 0.4 - k * 0.05);
    }
    // one of the oak's own boughs, reaching past the lookout: the squirrel leaps onto it (potion.js acornStore)
    const bough = new THREE.Group();
    bough.position.set(0.72, 0.99, -D / 2 - 0.3);
    bough.userData.live = true;
    root.add(bough);
    {
      const pts = [
        [0.1, -0.1],
        [-0.45, -0.045],
        [-0.8, 0.0],
        [-1.12, 0.1],
        [-1.14, 0.13],
        [-0.8, 0.055],
        [-0.45, 0.03],
        [0.1, 0.05]
      ];
      put(card(pts, 0.04, P('#7a5a3e'), P('#efe6d4')), 0, 0, 0, bough);
      for (const [lx, ly, k] of [
        [-1.12, 0.16, 0],
        [-1.0, -0.02, 1],
        [-0.28, -0.1, 2]
      ])
        put(new THREE.Mesh(new THREE.CircleGeometry(0.12, 12), P(LEAF[k])), lx, ly, 0.05, bough);
    }
    let bend = 0,
      bendV = 0;
    // outside the doorway: a bit of the deck, the cable going down past it, and the bar hanging in the doorway. A tap on any of
    // it (or walking into the doorway) and she is out on the bar
    const out = new THREE.Group();
    root.add(out);
    put(new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.4), P('#bfe3ea')), ZX, 1.1, -D / 2 - 0.9, out);
    for (let i = 0; i < 3; i++)
      put(box(1.1, 0.05, 0.2, i % 2 ? '#c79a66' : '#d2a774'), ZX, 0.03, -D / 2 - 0.15 - i * 0.22, out);
    {
      const cab = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 3, 5), P('#5a4e66'));
      cab.rotation.z = Math.PI / 2 - 0.35;
      put(cab, ZX + 0.3, 2.0, -D / 2 - 0.3, out);
    }
    const bar = new THREE.Group();
    bar.position.set(ZX - 0.05, 2.0 - 0.02, -D / 2 - 0.3);
    bar.userData.live = true;
    out.add(bar);
    {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 12), P('#e0b453'));
      wheel.rotation.x = Math.PI / 2;
      bar.add(wheel);
      for (const s of [-1, 1]) {
        const r = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.67, 4), P('#d8c9a8'));
        r.position.set(s * 0.13, -0.31, 0);
        r.rotation.z = s * 0.4;
        bar.add(r);
      } // (from the wheel down to the grip's ends: they used to splay out and stop in the air)
      {
        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 0.09), P('#c9973e'));
        cap.position.y = 0.03;
        bar.add(cap);
        const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.14, 6), P('#7a5a3e'));
        pin.rotation.x = Math.PI / 2;
        pin.position.y = -0.02;
        bar.add(pin);
      } // the trolley's housing over the wheel, the ropes hung from its pin
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.55, 8), P('#d9706c'));
      grip.rotation.z = Math.PI / 2;
      grip.position.y = -0.62;
      grip.castShadow = true;
      bar.add(grip);
    }
    S.door('tokkel', [ZX - 0.45, -D / 2 + 0.02, ZX + 0.45, -D / 2 + 0.4], [ZX, -D / 2 + 1.0], [0, -1]); // through the doorway: onto the bar outside (treehouse.js)
    const [zx, zz] = S.at([ZX, -D / 2 + 0.5]);
    S.tap(
      out,
      () => {
        if (S.playing()) return;
        S.walkThen(zx, zz, () => S.through('tokkel'), 0.4);
      },
      'deur-tokkel'
    );
    // the hatch at the front: a square hole with the ladder's top rungs in it
    root.add(slab(rect(-0.42, D / 2 - 0.62, 0.42, D / 2 - 0.06), 0.012, 0.012, P('#4a3a30'), P('#4a3a30')));
    for (const z of [D / 2 - 0.45, D / 2 - 0.22]) put(box(0.5, 0.03, 0.05, '#a97a4e'), 0, 0.03, z);
    for (const s of [-1, 1]) put(box(0.025, 0.02, 0.5, '#d8c9a8'), s * 0.22, 0.03, D / 2 - 0.34);

    /* ---------------- the telescope in the open side, on its tripod by the rail ---------------- */
    const scope = S.figure('kijker', CARDS3.kijker);
    scope.thing = true;
    [scope.x, scope.z] = S.at([-0.3, -D / 2 + 0.45]);
    scope.face = 1; // (a paper card, as everything is)
    S.wall(-0.3, -D / 2 + 0.32, 0.25, 0.38);
    const views = () =>
      ['dorp', 'wei', 'strand', 'kasteel', ...(S.shared.island && S.shared.island.risen() ? ['regenboog'] : [])]
        .map(n => S.middle(n))
        .filter(Boolean); // (the rainbow island only once it has risen from the sea)
    /* looking through it (Oscar, 2026-11-30: "the telescope only shows us one random island. and when tapping or clicking we
       stop looking again. could be nicer"): the picture goes round, as through a spyglass, and travels from island to island
       over the sea, a few seconds each, gliding from one to the next. A tap anywhere, or the stick left or right, goes on to
       the next one (or back) at once; after the last one, or the stick down, she takes her eye from it */
    const ring =
      document.getElementById('spyglass') ||
      document.body.appendChild(Object.assign(document.createElement('div'), { id: 'spyglass' }));
    ring.style.cssText =
      'position:fixed;inset:0;pointer-events:none;z-index:5;opacity:0;transition:opacity .35s;background:radial-gradient(circle at 50% 50%, transparent 0, transparent 41vh, #b88a3e 41.5vh, #e0b453 43vh, #8d6a48 44.5vh, rgba(24,18,14,.94) 45vh)';
    let looks = 0,
      lt = -1,
      V = [],
      vi = 0,
      seen = 0,
      from = null,
      glide = 1,
      lastX = 0;
    const SHOT = { span: 22, tall: 15, rise: 0.5, riseTall: 0.62, dof: 0.1, range: 8, fx: 1, fz: 1, lag: 1 };
    const to = d => {
      from = lookToy.look.slice();
      vi = (vi + d + V.length) % V.length;
      glide = 0;
      lt = 0;
      seen++;
      looks++;
      sfx.swish(1);
    };
    const done = () => {
      lt = -1;
      ring.style.opacity = 0;
      S.cut('the telescope: her eye from it (asked for)');
      S.stopPlay();
    };
    const lookToy = {
      look: [0, 0],
      shot: SHOT,
      rate: 1,
      touch: () => {
        if (lt >= 0.3) {
          if (seen >= V.length) done();
          else to(1);
        }
        return true;
      },
      step(dt, inp) {
        lt += dt;
        girl.view = 'back';
        girl.walking = false;
        if (glide < 1) {
          glide = Math.min(1, glide + dt / 0.9);
          const e = glide * glide * (3 - 2 * glide),
            [x1, z1] = V[vi];
          lookToy.look = [from[0] + (x1 - from[0]) * e, from[1] + (z1 - from[1]) * e];
        } else {
          const [x1, z1] = V[vi];
          lookToy.look = [x1 + Math.sin(lt * 0.5) * 0.8, z1];
        } // (and drifts a little, as a hand on a spyglass does)
        const px = inp.x || 0;
        if (px && px !== lastX && lt > 0.3) to(px);
        lastX = px;
        if (inp.act && lt > 0.3) {
          if (seen >= V.length) {
            done();
            return;
          }
          to(1);
        }
        if ((inp.y || 0) > 0 || (lt > 3.4 && seen >= V.length)) {
          done();
          return;
        }
        if (lt > 3.4) to(1);
      }
    };
    const [sx, sz] = S.at([0.3, -D / 2 + 1.15]);
    const look = () => {
      if (S.playing()) return;
      S.walkThen(
        sx,
        sz,
        () => {
          V = views();
          if (!V.length) return;
          vi = Math.floor(Math.random() * V.length);
          lookToy.look = V[vi].slice();
          seen = 1;
          looks++;
          glide = 1;
          lt = 0;
          lastX = 0;
          S.play(lookToy);
          S.cut('the telescope: through it to an island far off (asked for)');
          ring.style.opacity = 1;
          sfx.swish(2);
          scope.hopV = 1.2;
        },
        0.4
      );
    };
    scope.onTap = look;

    /* ---------------- the hanging chair: a woven basket on a rope from the roof, at the left (Oscar: the hammock was clunky) ----------------
       A tap and she climbs in. It swings left and right like a real pendulum: a push the way it is already going, as it comes
       through the bottom, swings it higher (as the playground's swing); any other touch and she climbs out */
    // (Oscar, 2026-12-02: "the hammock in the treehouse when swinging can go into the wall on the left". It hangs a little
    // further from that wall now, and where its basket meets the post there it knocks against it and swings back, thud)
    const CUT = 50,
      HX = -1.15,
      HZ = 0.45,
      PY = 2.45 - (CUT / 320) * 2.1,
      LS = 1.62 - (CUT / 320) * 2.1,
      hang = new THREE.Group();
    hang.position.set(HX, PY, HZ);
    hang.userData.live = true;
    root.add(hang);
    // (Oscar, 2026-11-30: "needs to be attached with a rope to the roof or at least not look like its just randomly floating in
    // mid air": the beam it hung from was above the picture. Its rope is shorter now and the beam lower, in the picture, the
    // rope tied round it)
    {
      const HS = CARDS3.hangstoel.h - CUT,
        t = new THREE.CanvasTexture(
          cutout(
            CARDS3.hangstoel.w,
            HS,
            c => {
              c.translate(0, -CUT);
              CARDS3.hangstoel.draw(c, 0);
            },
            PAPER,
            1.5
          )
        );
      t.colorSpace = THREE.SRGBColorSpace;
      const Hc = (CARDS3.hangstoel.size * HS) / CARDS3.hangstoel.h,
        Wc = (Hc * CARDS3.hangstoel.w) / HS,
        m = new THREE.Mesh(
          new THREE.PlaneGeometry(Wc, Hc),
          new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, roughness: 0.95, side: THREE.DoubleSide })
        );
      m.position.y = -Hc / 2;
      m.castShadow = true;
      hang.add(m);
    }
    S.solid({ x: HX, z: HZ, r: 0.45 });
    let th = 0,
      om = 0,
      rocks = 0,
      best = 0;
    const K = (9.8 / 1.62) * 0.8; // (as it swung with its longer rope)
    // the basket's middle hangs BD below the beam and is BR wide to either side (the card's drawing: an ellipse 84 across
    // round 176 below the top, at the card's scale); the furthest it can swing left before its side is at the post under the
    // beam's end (it stands at the wall, as deep in the room as the chair; its right face is 0.16 in from the wall, and the
    // card's paper rim reaches past the drawn ellipse, so the basket stops 0.1 short of it: at 0.02 it still overlapped the
    // post in the picture. Oscar, again, 2026-12-02)
    const BD = (176 / 270) * ((CARDS3.hangstoel.size * 270) / 320),
      BR = (86 / 270) * ((CARDS3.hangstoel.size * 270) / 320),
      TH_WALL = Math.asin(Math.max(-1, (-W / 2 + 0.26 + BR - HX) / BD));
    const chairToy = {
      look: S.at([HX + 0.5, HZ]),
      rest: true,
      mode: 'on',
      t: 0,
      step(dt, inp) {
        const q = chairToy;
        q.t += dt;
        const [bx, bz] = S.at([HX, HZ]);
        const seat = a => [bx + Math.sin(a) * LS, PY - Math.cos(a) * LS - 0.14];
        if (q.mode === 'on') {
          const k = Math.min(1, q.t / 0.4),
            [x, y] = seat(th);
          girl.x = bx + (x - bx) * k;
          girl.z = bz + 0.5 * (1 - k) + 0.1;
          girl.lift = y * k + Math.sin(k * Math.PI) * 0.3;
          girl.poseName = k > 0.5 ? 'sit' : null;
          girl.view = 'side';
          girl.face = 1;
          if (k >= 1) {
            q.mode = 'in';
            q.t = 0;
            rocks++;
            sfx.hop();
            om = 0.9;
          }
          return;
        }
        if (q.mode === 'in') {
          // a pendulum: a push in time adds, against it brakes; it sways down by itself
          const px = inp.x || 0;
          if (px && Math.abs(th) < 0.35) om += px * (Math.sign(px) === Math.sign(om || px) ? 2.4 : 1.2) * dt;
          om += (-K * Math.sin(th) - 0.25 * om) * dt;
          th += om * dt;
          if (th < TH_WALL) {
            th = TH_WALL;
            if (om < 0) {
              if (om < -0.4) sfx.thud();
              om = -om * 0.35;
            }
          }
          th = Math.max(-0.9, Math.min(0.9, th));
          best = Math.max(best, Math.abs(th));
          hang.rotation.z = th;
          const [x, y] = seat(th);
          girl.x = x;
          girl.z = bz + 0.1;
          girl.lift = y;
          girl.lean = th;
          girl.poseName = 'sit';
          girl.view = 'side';
          girl.face = om >= 0 ? 1 : -1;
          if (q.t > 0.4 && (inp.act || inp.y)) {
            q.mode = 'off';
            q.t = 0;
          }
          return;
        }
        const k = Math.min(1, q.t / 0.35),
          [x, y] = seat(th);
        girl.x = x;
        girl.z = bz + 0.1 + k * 0.55;
        girl.lift = y * (1 - k) + Math.sin(k * Math.PI) * 0.25;
        girl.poseName = null;
        girl.lean = 0;
        if (k >= 1) {
          girl.lift = 0;
          S.stopPlay();
        }
      }
    };
    const [hx, hz] = S.at([HX + 0.1, HZ + 0.6]);
    S.tap(
      hang,
      () => {
        if (S.playing()) return;
        S.walkThen(
          hx,
          hz,
          () => {
            if (S.playing()) return;
            chairToy.mode = 'on';
            chairToy.t = 0;
            S.play(chairToy);
          },
          0.5
        );
      },
      'hangstoel'
    );

    /* ---------------- a beam overhead, a paper lantern hanging from it, and a rug ---------------- */
    {
      // (a square beam of folded card)
      const beam = new THREE.Mesh(new THREE.BoxGeometry(W, 0.15, 0.15), P('#9a6f46'));
      beam.castShadow = true;
      put(beam, 0, PY + 0.07, HZ); // the chair's rope and the lantern's cord hang from it
      for (const [x, c] of [
        [HX, '#d8c9a8'],
        [0.75, '#5a4e66']
      ]) {
        const knot = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.19, 0.19), P(c));
        put(knot, x, PY + 0.07, HZ);
      } // (the rope and the cord tied round it: a band of their colour)
      for (const s2 of [-1, 1]) put(box(0.12, PY + 0.07, 0.12, '#8d6a48'), s2 * (W / 2 - 0.1), (PY + 0.07) / 2, HZ);
    } // (and a post under each end, at the walls)
    const LY = PY - 0.5,
      lantern = new THREE.Group();
    lantern.position.set(0.75, LY, HZ);
    root.add(lantern);
    // the paper lantern: a card cut from paper, a round of warm paper with ribs and a red rim top and bottom; it glows
    // (the paper glows, the red rims a little less)
    const lampTex = new THREE.CanvasTexture(
      cutout(
        100,
        120,
        g => {
          piece(g, '#d9706c', q => q.roundRect(32, 6, 36, 14, 4), 0.5);
          piece(g, '#d9706c', q => q.roundRect(32, 100, 36, 14, 4), 0.5);
          piece(g, '#f6dfa6', E(50, 60, 44, 46), 0.7);
          for (const k of [-2, -1, 1, 2]) ink(g, 'rgba(217,150,90,.45)', E(50 + k * 14, 60, 1.4, 42 - Math.abs(k) * 6));
          for (const y of [36, 60, 84]) ink(g, 'rgba(217,150,90,.3)', E(50, y, 40 - Math.abs(y - 60) * 0.5, 1.2));
        },
        PAPER,
        2,
        4
      )
    );
    lampTex.colorSpace = THREE.SRGBColorSpace;
    const glow = new THREE.MeshStandardMaterial({
      map: lampTex,
      emissiveMap: lampTex,
      alphaTest: 0.5,
      side: THREE.DoubleSide,
      emissive: '#f2b866',
      emissiveIntensity: 1.2,
      roughness: 0.9
    });
    {
      const b = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.5), glow);
      b.castShadow = true;
      b.customDepthMaterial = new THREE.MeshDepthMaterial({
        depthPacking: THREE.RGBADepthPacking,
        map: lampTex,
        alphaTest: 0.5
      });
      lantern.add(b);
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, PY - LY - 0.2, 4), P('#5a4e66'));
      c.position.y = 0.2 + (PY - LY - 0.2) / 2;
      lantern.add(c);
    }
    const light = S.lamp(0, '#ffc98a', 7, 1.4);
    light.position.set(0.75, LY - 0.1, HZ);
    let lit = true; // (a lamp is placed in the set's own measure)
    S.tap(
      lantern,
      () => {
        lit = !lit;
        sfx.click();
      },
      'lantaarn'
    );
    // a round braided rug, rings of rose, cream and mustard, under the hanging chair: a cosy corner (Oscar, 2026-11-30: it lay
    // in a weird spot, in the middle against the hatch). Its own place, not the chair's: when the chair moved away from the
    // wall the rug went with it, over the hatch (Oscar, 2026-12-02: "now the rug is floating over the ladder hole"); then
    // "the rug should be centered below the hammock. but make sure its not overlapping with other shit". So it lies right
    // under the chair's rope, as far back as the chair hangs: there its round front edge passes the hatch's back corner
    // with 0.2 to spare, its left end stays 0.3 from the post at the wall, and the telescope stands well behind it
    const RUG = [HX, HZ];
    ['#c9605c', '#f3e3c4', '#e0a14e', '#f3e3c4', '#d9706c', '#f6ead4'].forEach((c, i) => {
      const k = 1 - i * 0.16;
      root.add(
        slab(blob(RUG[0], RUG[1], 0.85 * k, 0.62 * k, 951 + i, 40, 0.015), 0.012 + i * 0.003, 0.012, P(c), P(c))
      );
    });
    // the grey squirrel in the near right corner: the witch's potion wants its tiniest acorn (potion.js)
    const store = acornStore(S, W / 2 - 0.63, D / 2 - 0.67, ANIMALS.grijzeEekhoorn, [
      // (into the hanging chair, which swings; out onto the bough, which bends; by its feet from the zipline's grip, head
      // down; and home)
      {
        at: () => [HX + Math.sin(th) * (LS + 0.05), PY - Math.cos(th) * (LS + 0.05), HZ + 0.06],
        face: 1,
        land: d => {
          om += 0.9 * (d || 1);
          sfx.squeak();
        }
      },
      {
        at: () => [0.14, 1.02 + bend * 0.6, -D / 2 - 0.24],
        face: 1,
        land: () => {
          bendV = -1.3;
          sfx.rustle();
        }
      },
      {
        at: () => [
          bar.position.x + Math.sin(bar.rotation.z) * 0.6,
          bar.position.y - Math.cos(bar.rotation.z) * 0.6,
          bar.position.z + 0.05
        ],
        face: -1,
        hang: true,
        land: () => {
          rock = 0.34;
          sfx.squeak();
        }
      }
    ]);
    let rock = 0; // (how far the zipline's bar still swings from its landing)

    return {
      start: [0, D / 2 - 0.95],
      uni: [0.9, D / 2 - 0.85],
      shadow: { follow: 20 },
      step({ dt, time }) {
        light.intensity += ((lit ? 1.9 : 0.15) - light.intensity) * Math.min(1, dt * 6);
        glow.emissiveIntensity = lit ? 1.2 : 0.1;
        if (lt >= 0 && S.playing() !== lookToy) {
          lt = -1;
          ring.style.opacity = 0;
        } // (taken away from it some other way)
        store.step({ dt });
        lantern.rotation.z = Math.sin(time * 1.3) * 0.05;
        rock *= Math.exp(-dt * 0.7);
        bar.rotation.z = Math.sin(time * 1.1) * 0.05 + Math.sin(time * 4.2) * rock;
        bendV += (-60 * bend - 5 * bendV) * dt;
        bend += bendV * dt;
        bough.rotation.z = -bend * 0.7;
        if (S.playing() !== chairToy) {
          om += (-K * Math.sin(th) - 0.6 * om) * dt;
          th += om * dt;
          hang.rotation.z = th;
        } // (empty, it sways to a stop)
      },
      toys: {
        voorraad: store,
        boomkamer: {
          state: () => ({
            looks,
            looking: lt >= 0,
            seen,
            of: V.length,
            rocks,
            lit,
            chair: S.playing() === chairToy ? chairToy.mode : null,
            best: +best.toFixed(2)
          })
        }
      },
      shots: [roomShot('boomhut', 7.4, 5.6)],
      spots: { telescope: [-0.3, 0.62, -D / 2 + 0.45], chair: [HX, 1.0, HZ], zipline: [ZX, 1.4, -D / 2 - 0.3] },
      places: { start: [0, D / 2 - 0.95], zipline: [ZX, -D / 2 + 1.0], telescope: [0.3, -D / 2 + 1.15] }
    };
  }
};
