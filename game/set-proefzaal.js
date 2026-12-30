// Inside the castle (?set=proef&deel=zaal): a doll's house cut open, five rooms side by side. From west to east the room full
// of gold (proef-gold.js), the hall with the stairs, the gallery of singing pictures (proef-choir.js), the kitchen that
// nobody has turned the right way up yet (proef-cook.js) and the ballroom (proef-ball.js). It lay on its back all day, so everything in it has fallen over.
//   the hall: pitch dark, the candles sleep. Each one she wakes lights its own corner; when all of them are awake the great
//   chandelier joins in, light by light, and there is what the bang has done. The tall clock leans before the stairs: a push.
import { THREE, slab, card, paper, edgeMat, circlePts } from './kit.js';
import { partCard } from './cardfield.js';
import { bubbleOver } from './bubble.js';
import { kit, P, keep, soft, mix, clamp, chapter } from './proef-kit.js';
import { TRY } from './proef-cards.js';
import * as D from './proef-cards2.js';
import { goldRoom } from './proef-gold.js';
import { gallery } from './proef-choir.js';
import { kitchen } from './proef-cook.js';
import { ballroom } from './proef-ball.js';
import { ballWall, ballFloor } from './proef-cards7.js';

export const BACK = -3.7,
  FRONT = 3.7,
  ROOMS = { gold: [-31, -11], hall: [-11, 11], gallery: [11, 36], kitchen: [36, 53], ball: [53, 74] };

export default {
  name: 'proefzaal',
  build(S) {
    const { girl, uni, sfx, confetti, root } = S,
      K = kit(S);
    /* ---------------- the house ---------------- */
    const H = {
      S,
      K,
      // (a drawing as a piece of the room: its foot at y)
      put(spec, tall, x, y, z, o = {}) {
        const m = partCard(spec, tall, o.res || 1.5);
        m.position.set(x, y, z);
        m.castShadow = o.shadow ?? true;
        m.userData.walkIn = true;
        (o.to || root).add(m);
        return m;
      },
      lie(kind, x0, x1) {
        const w = x1 - x0,
          d = FRONT - BACK,
          m = partCard(kind === 'dans' ? ballFloor(w, d) : D.floorOf(kind, w, d), d, 1.4);
        m.rotation.x = -Math.PI / 2;
        m.position.set((x0 + x1) / 2, 0.012, FRONT);
        m.castShadow = false;
        m.receiveShadow = true;
        m.userData.walkIn = true;
        root.add(m);
        return m;
      },
      // (light on paper: a soft round patch that only adds)
      glow(size, col = '#ffc070', k = 0.5) {
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: round(), color: col, transparent: true, opacity: k, blending: THREE.AdditiveBlending, depthWrite: false }));
        s.scale.setScalar(size);
        s.userData.live = true;
        s.raycast = () => {};
        root.add(s);
        return s;
      },
      lit: 0,
      dark: 0.9
    };
    let roundMap = null;
    const round = () => {
      if (roundMap) return roundMap;
      const c = document.createElement('canvas');
      c.width = c.height = 128;
      const g = c.getContext('2d'),
        q = g.createRadialGradient(64, 64, 2, 64, 64, 64);
      q.addColorStop(0, 'rgba(255,255,255,1)');
      q.addColorStop(0.35, 'rgba(255,255,255,.42)');
      q.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = q;
      g.fillRect(0, 0, 128, 128);
      return (roundMap = new THREE.CanvasTexture(c));
    };
    const X0 = ROOMS.gold[0],
      X1 = ROOMS.ball[1],
      rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]],
      table = new THREE.Mesh(new THREE.PlaneGeometry(170, 60), paper('#453a55'));
    table.rotation.x = -Math.PI / 2;
    table.position.set(22, -0.5, 0);
    root.add(table);
    const behind = new THREE.Mesh(new THREE.PlaneGeometry(170, 40), paper('#453a55'));
    behind.position.set(22, 10, BACK - 1);
    root.add(behind);
    root.add(slab(rect(X0, BACK, X1, FRONT), 0, 0.4, paper('#cbb38f'), edgeMat));
    // (what goes dark with the hall)
    const shady = [];
    const walls = { gold: [D.vaultWall, 'stone'], hall: [D.hallWall, 'tiles'], gallery: [D.galleryWall, 'wood'], kitchen: [D.kitchenWall, 'plaster'], ball: [ballWall, 'dans'] };
    for (const [n, [draw, floor]] of Object.entries(walls)) {
      const [a, b] = ROOMS[n],
        m = H.put(draw(b - a), D.WALLH, (a + b) / 2, 0, BACK, { shadow: false, res: 1.35 });
      m.receiveShadow = true;
      const f = H.lie(floor, a, b);
      if (n === 'hall') shady.push(m.material, f.material);
      else if (n !== 'kitchen' && n !== 'ball') shady.push(m.material, f.material);
    }
    // the walls between, each with a wide archway; and the two at the ends
    const arch = (() => {
        const p = [[-2.75, 0.02]];
        for (let i = 0; i <= 12; i++) p.push([0.35 - Math.cos((Math.PI * i) / 12) * 3.1, 3.1 + Math.sin((Math.PI * i) / 12) * 1.7]);
        p.push([3.45, 0.02]);
        return p;
      })(),
      between = (x, hole) => {
        const m = card(rect(BACK, 0, FRONT, D.WALLH), 0.3, paper('#e9dcc6').clone(), edgeMat, hole ? [arch.map(([a, b]) => [-a, b])] : []);
        // (or the sun draws a great slanting shadow over the room behind it)
        m.traverse(o => (o.castShadow = false));
        shady.push(m.material);
        m.rotation.y = Math.PI / 2;
        m.position.set(x - 0.15, 0, 0);
        m.userData.walkIn = true;
        root.add(m);
        if (hole) S.solid({ x, z: BACK + 0.45, r: 0.4 });
      };
    between(X0, false);
    between(ROOMS.hall[0], true);
    between(ROOMS.hall[1], true);
    between(ROOMS.kitchen[0], true);
    between(ROOMS.kitchen[1], true);
    between(X1, false);
    S.floor(0, rect(X0 + 0.3, BACK + 0.25, X1 - 0.3, FRONT - 0.12));
    // the mat at the front: out again
    const mat = slab(rect(-0.8, FRONT - 0.72, 0.8, FRONT - 0.12), 0.03, 0.03, paper('#7fa56b'), edgeMat);
    root.add(mat);
    const leave = () => S.walkThen(0, FRONT - 0.3, () => out());

    /* ---------------- who is there ---------------- */
    const princess = K.folk('prinses', TRY.princess, { bob: 0.07, sway: 0.07 }),
      jester = K.folk('nar', TRY.jester, { bob: 0.09, sway: 0.1, pace: 1.2 }),
      quail = K.folk('kwartel', TRY.quail);
    quail.g.visible = false;
    princess.onTap = () => {
      princess.hopV = 2.8;
      sfx.giggle();
    };
    H.princess = princess;

    /* ---------------- the way up, and the clock before it ---------------- */
    const stairs = H.put(D.stairDoor, 4.7, 0, 0, BACK + 0.09, { shadow: false }),
      blue = H.glow(4.4, '#8fa2ff', 0.55);
    blue.position.set(0, 2.1, BACK + 0.5);
    const clock = new THREE.Group(),
      CX = 2.75,
      clockCard = partCard(D.clock, 4.3),
      swing = new THREE.Group(),
      bob = partCard(D.pendulum, 1.7);
    bob.position.set(0, -1.7, 0.04);
    swing.position.set(0, 2.36, 0);
    swing.add(bob);
    clock.add(clockCard, swing);
    clock.position.set(CX, 0, BACK + 0.62);
    clock.userData.live = clock.userData.walkIn = true;
    root.add(clock);
    let lean = P.had.klok ? 0 : 0.66,
      tickT = 0;
    const clockWall = S.solid({ x: CX, z: BACK + 0.5, r: 0.55 }),
      shut = S.solid({ x: 0.4, z: BACK + 0.35, r: P.had.klok ? 0.01 : 0.9 });
    void clockWall;

    /* ---------------- the candles ---------------- */
    const CANDLES = [[1.9, 1.5, 0.62], [-3.4, -2.7, 1.15], [-8.6, -2.5, 1.15], [5.6, -2.6, 1.15], [9, -2.3, 1.15]],
      candles = CANDLES.map(([x, z, h], i) => {
        const stand = H.put(D.candleStand, h + 0.12, x, 0, z - 0.02);
        stand.userData.walkIn = true;
        S.solid({ x, z: z - 0.05, r: 0.2 });
        const f = S.figure('kaars' + i, { ...D.candle, size: 0.8, thing: true });
        f.act = () => f.setFrame(f.show || 0);
        K.put(f, x, z);
        f.floatY = h;
        const c = { f, x, z, h, awake: !!P.had.licht, t: 9, glow: H.glow(3.6, '#ffb45e', 0), k: P.had.licht ? 1 : 0, n: i };
        c.glow.position.set(x, h + 0.72, z + 0.1);
        f.show = c.awake ? 1 : 0;
        f.onTap = () => wake(c, true);
        S.tap(stand, () => wake(c, true));
        return c;
      });
    const lampA = S.lamp(0, '#ffc070', 7.5, 1.25),
      lampB = S.lamp(1, '#ffcf8a', 26, 0.8);
    let latest = candles[0],
      told = 0;
    const TONES = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.7, 1318.5, 1568];
    /** it wakes with a start, sneezes, and is alight; one that burns already sneezes itself out, and on again */
    const wake = (c, tap) => {
      if (c.t < 1.1) return;
      if (c.awake && !tap) return;
      c.t = 0;
      latest = c;
      if (c.awake) {
        c.again = true;
        sfx.sneeze();
        return;
      }
      c.awake = true;
      sfx.yip?.();
      c.f.hopV = 2.2;
    };
    const stepCandle = (c, dt) => {
      c.t += dt;
      const want = c.awake && !(c.again && c.t < 0.75) && c.t > 0.42 ? 1 : 0;
      if (want && c.k < 0.05 && c.t < 2) {
        c.again = false;
        sfx.pop();
        sfx.note(TONES[c.n]);
        confetti(c.x, c.h + 0.8, c.z + 0.2, ['#ffd77a', '#f6a03c', '#fff3c9'], 8, S.starGeo, 1.4);
      }
      c.k += (want - c.k) * Math.min(1, dt * 7);
      c.f.show = c.awake && c.t < 0.42 ? 2 : want ? 1 : c.awake ? 2 : 0;
      const fl = 1 + Math.sin(K.time() * 11 + c.n * 2) * 0.05 + Math.sin(K.time() * 23 + c.n) * 0.03;
      c.glow.material.opacity = (0.16 + 0.4 * H.dark) * c.k * fl;
      c.glow.scale.setScalar((2.6 + 1.6 * H.dark) * fl);
      // (asleep: it breathes)
      if (!c.awake) c.f.lean = Math.sin(K.time() * 1.6 + c.n * 1.7) * 0.05;
      else c.f.lean *= 0.9;
    };

    /* ---------------- the great chandelier, and the jester on it ---------------- */
    const TOP = 8.6,
      LONG = 4.1,
      lustre = new THREE.Group(),
      big = partCard(D.chandelier, 2.9),
      awake = partCard({ ...D.candle, draw: g => D.candle.draw(g, 1) }, 0.62),
      asleep = partCard({ ...D.candle, draw: g => D.candle.draw(g, 0) }, 0.62);
    big.position.y = -LONG;
    lustre.add(big);
    const nine = Array.from({ length: 9 }, (_, i) => {
      const g = new THREE.Group(),
        a = new THREE.Mesh(asleep.geometry, asleep.material),
        b = new THREE.Mesh(awake.geometry, awake.material);
      b.visible = false;
      g.add(a, b);
      g.position.set(-2.6 + i * 0.65, -LONG + 1.0 + 0.16 * (1 - ((i - 4) / 4) ** 2), 0.05 + (i % 2) * 0.03);
      lustre.add(g);
      return { a, b, on: false };
    });
    lustre.position.set(-1.6, TOP, -0.9);
    lustre.userData.live = lustre.userData.walkIn = true;
    root.add(lustre);
    const sheen = H.glow(9, '#ffc873', 0);
    let sw = 0,
      sv = 0,
      swings = 0,
      nine0 = 0;
    const lightNine = (i, quiet) => {
      const q = nine[i];
      if (q.on) return;
      q.on = q.b.visible = true;
      q.a.visible = false;
      nine0++;
      if (quiet) return;
      sfx.pop();
      sfx.note(TONES[i]);
      confetti(lustre.position.x - 2.6 + i * 0.65, TOP - LONG + 1.7, lustre.position.z + 0.3, ['#ffd77a', '#fff3c9'], 6, S.starGeo, 1.2);
    };
    const throneAt = [-6.1, -2.1];

    /* ---------------- what has fallen over: every tap gives it the next quarter turn ---------------- */
    const tumblers = [],
      tumble = (spec, tall, x, z, turn, o = {}) => {
        const g = new THREE.Group(),
          m = partCard(spec, tall),
          w = (tall * spec.w) / spec.h,
          t = { g, x, z, w, tall, a: turn, from: turn, to: turn, k: 1, hop: 0, ...o };
        m.position.y = -tall / 2;
        g.add(m);
        g.userData.live = g.userData.walkIn = true;
        root.add(g);
        t.lay = () => {
          const c = Math.abs(Math.cos(t.a)),
            s = Math.abs(Math.sin(t.a));
          g.position.set(t.x, (t.tall * c + t.w * s) / 2 + t.hop, t.z);
          g.rotation.z = t.a;
        };
        t.lay();
        t.solid = S.solid({ x, z, r: o.r || 0.5 });
        t.turn = () => {
          if (t.k < 1) return false;
          t.from = t.to;
          t.to += t.dir || Math.PI / 2;
          t.k = 0;
          sfx.hop?.();
          t.start?.();
          return true;
        };
        S.tap(m, () => t.turn());
        tumblers.push(t);
        return t;
      };
    const throne = tumble(D.throne, 2.5, throneAt[0], throneAt[1], P.had.troon ? 0 : Math.PI, { r: 0.75 });
    const vase = tumble(D.vase, 1.25, 6.9, 0.9, Math.PI / 2, {
      r: 0.45,
      dir: Math.PI * 2,
      n: 0,
      start() {
        // (it rolls to the other side, with somebody in it)
        vase.x0 = vase.x;
        vase.x1 = vase.n++ % 2 ? 6.9 : 9.1;
        vase.dir = vase.x1 > vase.x ? -Math.PI * 2 : Math.PI * 2;
        vase.to = vase.from + vase.dir;
      },
      land() {
        if (quail.busy2) return;
        quail.busy2 = true;
        quail.g.visible = true;
        sfx.cluck();
        const to = vase.x + (vase.x < 8 ? -1.6 : 1.3);
        K.bow(quail, [vase.x, 0.35, vase.z + 0.1], [to, 0, vase.z + 0.8], 0.7, 0.6, () => (quail.run = 0), 0);
      }
    });
    const bust = S.figure('borstbeeld', { ...D.bust, thing: true });
    K.put(bust, -9.2, 0.5);
    bust.lean = 0.34;
    bust.act = () => bust.setFrame(bust.show || 0);
    bust.t = 9;
    S.solid({ x: -9.2, z: 0.45, r: 0.45 });
    bust.onTap = () => {
      if (bust.t < 1.6) return;
      bust.t = 0;
      bust.show = 1;
    };

    /* ---------------- the curtains before the other rooms ---------------- */
    const curtains = [ROOMS.hall[0] + 0.12, ROOMS.hall[1] - 0.12].map((x, i) => {
      const g = new THREE.Group(),
        two = [0, 1].map(k => {
          const m = partCard(D.drape, 4.7);
          m.rotation.y = Math.PI / 2;
          m.userData.walkIn = true;
          m.scale.x = 3.2 / 1.88;
          g.add(m);
          m.k = k;
          return m;
        }),
        c = { g, two, open: 0, solid: S.solid({ x: x + (i ? 0.5 : -0.5), z: 0.4, r: 2.9 }), x };
      g.position.set(x, 0, 0);
      g.userData.live = g.userData.walkIn = true;
      root.add(g);
      c.lay = () => {
        const w = mix(3.2, 0.5, c.open);
        two.forEach((m, k) => {
          m.scale.x = w / 1.88;
          m.position.z = k ? 3.5 - w / 2 : -2.8 + w / 2;
        });
      };
      c.lay();
      S.tap(g, () => {
        if (!H.lit) sfx.rustle?.(1);
      });
      return c;
    });
    let drawn = false;
    const open = now => {
      if (drawn) return;
      drawn = true;
      if (now)
        curtains.forEach(c => {
          c.open = 1;
          c.lay();
        });
      else sfx.swish(1.4);
      curtains.forEach(c => c.solid.move(200, 200, 0.01));
    };

    /* ---------------- the story of the hall ---------------- */
    let stage = P.had.licht ? (P.had.klok ? 'vrij' : 'klok') : 'donker',
      dark = P.had.licht ? 0 : 0.9,
      first = true,
      going = false,
      idle = 0,
      left = false;
    const hint = bubbleOver(S, 'proef-klok', { w: 200, h: 180, size: 0.6, draw: g => clockThought(g) }, 0, 1.05);
    const everybody = () => [K.sis(), princess];
    const out = () => {
      if (going) return;
      going = true;
      sfx.door(true);
      chapter(S, 'staat');
    };
    const up = () => {
      if (going) return;
      going = true;
      sfx.door(true);
      P.had.klok = P.had.licht = true;
      chapter(S, 'toren');
    };
    /** all of them awake: the chandelier too */
    const shine = () => {
      stage = 'film';
      const z = K.sis();
      K.play({ rate: 1.1 }, [
        [1.5, (dt, t, a) => {
          if (a) {
            K.look(-1.2, 0.4, { span: 16.5, tall: 12, rise: -0.02, ly: 4.3, dof: 0 });
            K.film().rate = 0.9;
          }
          for (const f of [girl, z, princess]) K.stand(f, 'back');
        }],
        [4.4, (dt, t) => {
          nine.forEach((q, i) => K.at(0.25 + i * 0.36, t, dt) && lightNine(i));
          dark = mix(0.46, 0, soft(0.3, 3.9, t));
          if (K.at(3.6, t, dt)) {
            sfx.chime();
            jester.show = 1;
            jester.hopV = 0;
          }
        }],
        // and who is sitting up there
        [2.6, (dt, t, a) => {
          if (a) {
            sfx.jingle?.();
            sv += 0.9;
          }
          if (K.at(0.8, t, dt)) sfx.giggle();
        }],
        // now for the state it is in
        [4.2, (dt, t, a) => {
          dark = 0;
          if (a) {
            open();
            H.lit = 1;
            K.film().rate = 0.8;
            K.look(-0.4, 0.2, { span: 21, tall: 13, rise: 0.09, ly: 2.6, dof: 0 });
          }
          if (K.at(0.9, t, dt)) princess.hopV = 2.6;
          if (K.at(1.0, t, dt)) sfx.hoho ? sfx.giggle() : 0;
          if (K.at(2.0, t, dt)) vase.turn();
        }],
        // her stairs. She leans on the clock with all she has: no
        [null, (dt, t, a) => {
          if (a) K.look(1.2, -1.2, { span: 13, tall: 10, rise: 0.12, ly: 1.9, dof: 0.2 });
          return K.go(princess, 0.75, BACK + 1.0, dt, 3.2);
        }],
        [2.6, (dt, t, a) => {
          K.stand(princess, 'side', 1);
          princess.lean = -0.16 * Math.abs(Math.sin(t * 5)) * soft(2.4, 1.8, t);
          lean = 0.66 - 0.02 * Math.abs(Math.sin(t * 5)) * soft(2.4, 1.8, t);
          if (a || K.at(1.2, t, dt)) sfx.squeak();
          if (K.at(2.1, t, dt)) {
            sfx.sigh();
            princess.lean = 0;
            princess.face = -1;
          }
          if (a) [girl, z].forEach(f => K.stand(f, 'back'));
        }]
      ], () => {
        P.had.licht = true;
        keep();
        stage = 'klok';
        princess.stays = true;
        K.lineUp([z, uni]);
      });
    };
    /** the two of them and the princess: one, two, and it stands */
    const heave = () => {
      if (stage !== 'klok' || S.playing()) return;
      if (S.riding()) return;
      const z = K.sis();
      stage = 'film';
      K.play({ rate: 1.6 }, [
        [null, (dt, t, a) => {
          if (a) K.look(1.2, -1.2, { span: 13, tall: 10, rise: 0.12, ly: 1.9, dof: 0.2 });
          return [K.go(girl, 1.0, BACK + 1.25, dt, 3), K.go(z, 0.2, BACK + 1.35, dt, 3), K.go(princess, -0.6, BACK + 1.05, dt, 3), K.go(uni, -2.6, -0.7, dt, 3)].every(Boolean);
        }],
        [2.9, (dt, t, a) => {
          const f3 = [girl, z, princess];
          if (a) f3.forEach(f => (K.stand(f, 'side', 1), (f.poseName = 'duw')));
          // (once: it comes back a little. twice: over it goes, a bit too far, and back)
          const k = soft(0.3, 0.8, t) * soft(1.5, 1.1, t) * 0.28 + soft(1.6, 2.5, t);
          lean = 0.66 * (1 - k) - 0.13 * soft(2.3, 2.55, t) * soft(2.9, 2.6, t);
          f3.forEach(f => (f.lean = -0.14 * (soft(0.2, 0.6, t) * soft(1.5, 1.2, t) + soft(1.6, 2, t) * soft(2.6, 2.3, t))));
          if (K.at(0.35, t, dt) || K.at(1.65, t, dt)) sfx.squeak();
          if (K.at(2.5, t, dt)) {
            sfx.thud(1);
            confetti(CX, 0.1, BACK + 1, ['#e9dcc6', '#cbb38f'], 10, S.bitGeo, 1.4);
          }
        }],
        // bong
        [2.8, (dt, t, a) => {
          if (a) {
            [girl, z, princess].forEach(f => ((f.poseName = null), (f.lean = 0)));
            shut.move(200, 200, 0.01);
          }
          for (const s of [0.2, 0.9, 1.6])
            if (K.at(s, t, dt)) {
              sfx.bell();
              lean = 0.05;
              K.hop(1.8, [z, princess]);
            }
          lean = 0.05 * Math.sin(t * 9) * Math.exp(-(t % 0.7) * 5);
          if (K.at(2, t, dt)) sfx.giggle();
        }]
      ], () => {
        lean = 0;
        stage = 'vrij';
        P.had.klok = true;
        keep();
        K.lineUp([z, princess, uni]);
        princess.stays = false;
      });
    };
    const toStairs = () => {
      if (stage === 'klok') S.walkThen(0.9, BACK + 1.7, heave);
      else if (stage === 'vrij') S.walkThen(0, BACK + 0.7, up);
      else sfx.note(392);
    };
    S.tap(stairs, toStairs, 'trap');
    S.tap(clock, () => {
      if (stage === 'klok') return void toStairs();
      sfx.bell();
      tickT = 0;
      lean = 0.06;
    }, 'klok');
    S.tap(mat, leave);
    /** the chandelier pushed: it swings, he whoops; the third time he lets go, and that is how the throne gets its king */
    const shove = () => {
      if (!H.lit) return void (sv += 0.5);
      sv += (sw >= 0 ? 1 : -1) * 0.95 + (sw < 0 ? 0.0 : 0);
      swings++;
      sfx.jingle?.();
      if (swings === 3 && !P.had.troon && jester.up) {
        jester.up = false;
        P.had.troon = true;
        sfx.whistle?.(0.9);
        K.bow(jester, [jester.x, jester.floatY, jester.z], [throneAt[0], 0.95, throneAt[1] + 0.12], 1.4, 1.15, () => {
          throne.from = throne.a;
          throne.to = Math.PI * 2;
          throne.k = 0;
          sfx.boing?.();
          jester.sits = true;
          jester.t = 0;
          jester.lean = 0;
        }, 9);
      }
    };
    S.tap(lustre, shove, 'kroon');
    jester.up = !P.had.troon;
    jester.sits = !!P.had.troon;
    jester.onTap = () => {
      if (jester.up) return void shove();
      jester.hopV = 2.6;
      jester.show = jester.show === 3 ? 1 : 3;
      sfx.jingle?.();
    };

    const rooms = [goldRoom(S, K, H), gallery(S, K, H), kitchen(S, K, H), ballroom(S, K, H)];
    H.rooms = rooms;
    if (P.had.licht) {
      nine.forEach((_, i) => lightNine(i, true));
      H.lit = 1;
      open(true);
    }

    /** which room she is in, and what light it has */
    const party = dt => {
      const z = K.sis();
      uni.busy = false;
      if (S.playing() || S.riding()) return;
      const row = [[z, 1.15]];
      if (!princess.stays) row.push([princess, 2.2]);
      K.row(row, dt);
    };
    return {
      start: [0, 2.3],
      uni: [1.3, 2.8],
      back: -30,
      leads: { near: 0.3 },
      shots: [
        ...rooms.flatMap(r => r.shots || []),
        { name: 'hal', zone: [ROOMS.hall[0], BACK - 1, ROOMS.hall[1], FRONT + 1], ax: 0, az: 0, fx: 0.62, fz: 0.2, fy: 0, span: 18.5, tall: 12, rise: 0.09, ly: 2.35, dof: 0.12, range: 4, haze: 0 }
      ],
      places: { trap: [0, -2], goud: [-13, 1], galerij: [14, 0], keuken: [40, 1], bal: [60, 2.2] },
      info: () => ({ stage, dark: +dark.toFixed(2), awake: candles.filter(c => c.awake).length, nine: nine0, film: !!K.film(), playing: !!S.playing(), had: Object.keys(P.had).join(), rooms: rooms.map(r => r.info?.()) }),
      step({ dt }) {
        dt = Math.min(dt, 0.05);
        K.step(dt);
        hint.step(dt);
        if (first) {
          first = false;
          const z = K.sister(-1.1, 2.5);
          K.put(girl, 0, 2.3);
          K.put(uni, 1.3, 2.8);
          K.put(princess, -2.2, 2.8);
          K.lineUp([z, princess]);
          if (stage === 'klok') {
            princess.stays = true;
            K.put(princess, 0.2, BACK + 1.2);
          }
        }
        // (how dark: the fewer awake the darker; the other rooms have a light of their own)
        const n = candles.filter(c => c.awake && c.t > 0.42).length;
        if (stage === 'donker') dark += ([0.96, 0.9, 0.8, 0.7, 0.58, 0.46][n] - dark) * Math.min(1, dt * 3);
        H.dark = dark;
        if (dark > 0.003) S.gloom(dark);
        candles.forEach(c => stepCandle(c, dt));
        const near = candles.filter(c => c.awake).sort((a, b) => Math.hypot(a.x - girl.x, a.z - girl.z) - Math.hypot(b.x - girl.x, b.z - girl.z))[0] || latest,
          lit = near.k;
        lampA.position.x += (near.x - lampA.position.x) * Math.min(1, dt * 5);
        lampA.position.z += (near.z + 1.1 - lampA.position.z) * Math.min(1, dt * 5);
        lampA.position.y = near.h + 1.1;
        lampA.intensity = lit * (3 + 7 * dark) * (stage === 'donker' ? 1 : 0.5);
        for (const m of shady) if (m.color && m.k !== dark) (m.color0 ??= m.color.clone(), m.color.copy(m.color0).multiplyScalar(1 - 0.72 * dark), (m.k = dark));
        lampB.position.set(lustre.position.x, TOP - LONG + 0.2, 2.2);
        lampB.intensity = nine0 * 0.5;
        // the chandelier hangs, and swings when pushed
        sv += (-sw * 7 - sv * 0.35) * dt;
        sw = clamp(sw + sv * dt, -0.62, 0.62);
        lustre.rotation.z = sw;
        sheen.position.set(lustre.position.x + Math.sin(sw) * LONG, TOP - LONG * Math.cos(sw) + 1.2, lustre.position.z + 0.4);
        sheen.material.opacity = (nine0 / 9) * (0.12 + 0.3 * dark);
        if (jester.up) {
          const l = LONG - 0.42;
          K.put(jester, lustre.position.x + Math.sin(sw) * l + 0.4, lustre.position.z + 0.12);
          jester.floatY = jester.y = TOP - Math.cos(sw) * l - 0.35;
          jester.lean = sw;
          if (H.lit && Math.abs(sv) > 0.9) jester.show = 1;
          else if (stage !== 'film') jester.show = H.lit ? 0 : 2;
        } else if (jester.sits) {
          K.put(jester, throneAt[0], throneAt[1] + 0.12);
          jester.floatY = 0.78 + throne.hop;
          jester.t = (jester.t || 0) + dt;
          jester.face = girl.x > jester.x ? 1 : -1;
        }
        for (const t of tumblers) {
          if (t.k >= 1) continue;
          t.k = Math.min(1, t.k + dt / (t === vase ? 1.1 : 0.62));
          const e = t.k * t.k * (3 - 2 * t.k);
          t.a = mix(t.from, t.to, e);
          t.hop = Math.sin(Math.PI * t.k) * (t === vase ? 0.12 : 0.9);
          if (t === vase) t.x = mix(vase.x0, vase.x1, e);
          t.lay();
          if (t.k >= 1) {
            t.hop = 0;
            t.lay();
            t.solid.move(t.x, t.z);
            sfx.thud(0.7);
            confetti(t.x, 0.1, t.z + 0.3, ['#e9dcc6', '#cbb38f'], 7, S.bitGeo, 1.2);
            t.land?.();
          }
        }
        // the quail out of the vase: once round and away through the front
        if (quail.run !== undefined) {
          quail.run += dt;
          const way = [[4.6, 2.6], [8.6, 2.9], [10.2, 1.2]],
            i = quail.leg || 0;
          if (i < way.length ? K.go(quail, ...way[i], dt, 3.4) : true) quail.leg = i + 1;
          if (i >= way.length) {
            quail.run = undefined;
            quail.leg = 0;
            K.stand(quail, 'side', -1);
          }
        }
        quail.onTap = () => {
          quail.hopV = 2.6;
          sfx.cluck();
          quail.run = 0;
          quail.leg = 0;
        };
        // great-grandfather in marble: all that dust
        if (bust.t < 3) {
          bust.t += dt;
          if (K.at(0.7, bust.t - dt, dt)) {
            sfx.sneeze();
            confetti(-8.8, 1.1, 0.8, ['#efeae2', '#d8d0c6', '#fffdf8'], 22, S.bitGeo, 2.6);
            const c = candles[2];
            if (c.awake) ((c.t = 0), (c.again = true));
          }
          bust.lean = 0.34 + 0.2 * soft(0.2, 0.7, bust.t) * soft(1.2, 0.74, bust.t);
          bust.show = bust.t < 1.2 ? 1 : 0;
        }
        // the clock
        clock.rotation.z = lean;
        if (stage === 'vrij' && !K.film()) lean *= Math.exp(-dt * 4);
        tickT += dt;
        swing.rotation.z = stage === 'vrij' ? Math.sin(tickT * 3.1) * 0.2 - clock.rotation.z : -clock.rotation.z * 0.86;
        blue.material.opacity = 0.35 + 0.25 * dark + 0.08 * Math.sin(K.time() * 1.7);
        for (const c of curtains)
          if (drawn && c.open < 1) {
            c.open = Math.min(1, c.open + dt / 1.3);
            c.lay();
          }
        for (const r of rooms) r.step(dt);
        if (K.film()) return;
        party(dt);
        if (S.playing()) return;
        if (stage === 'donker') {
          told += dt;
          // (the one by the door wakes by itself: that is what candles do)
          if (told > 1.6) wake(candles[0]);
          for (const c of candles) if (!c.awake && Math.hypot(c.x - girl.x, c.z - girl.z) < 1.75) wake(c);
          idle = girl.walking ? 0 : idle + dt;
          if (idle > 13) {
            const c = candles.find(q => !q.awake);
            if (c) wake(c);
            idle = 5;
          }
          if (candles.every(c => c.awake && c.t > 1.3)) shine();
        } else if (stage === 'klok') {
          idle = girl.walking ? 0 : idle + dt;
          if (idle > 9) {
            hint.show(3, princess, princess.H);
            idle = -4;
          }
          if (Math.hypot(girl.x - 0.6, girl.z - (BACK + 1.2)) < 0.8) heave();
        } else if (stage === 'vrij' && girl.z < BACK + 1.05 && Math.abs(girl.x) < 0.95) up();
        if (girl.z < 2) left = true;
        if (left && girl.z > FRONT - 0.42 && Math.abs(girl.x) < 1.1) out();
        void circlePts;
        void everybody;
        void slab;
      }
    };
  }
};
/** in the princess's thoughts: the clock, pushed */
const clockThought = g => {
  g.save();
  g.translate(118, 14);
  g.rotate(0.24);
  g.scale(0.42, 0.42);
  D.clock.draw(g);
  g.restore();
  g.save();
  g.translate(8, 54);
  g.scale(0.44, 0.44);
  TRY.princess.draw(g, 0);
  g.restore();
};
