// The tower's third room, at dusk: a lamp on the floor, a stand with junk on it (a barrel, a stool, an old boot, an umbrella, a
// mop), and on the wall their great shadow. A pale patch is worn into the plaster there, by somebody who stood in the lamplight
// every evening. Each thing turns a quarter with a tap; the one that is right stays. When all five are, it is mama's shadow, and
// it blinks.
import { THREE } from './kit.js';
import { partCard } from './cardfield.js';
import { cutout, FIGS } from './figures.js';
import { grownPose } from './figures.js';
import * as D from './proef-cards3.js';
import { clamp, soft, mix } from './proef-kit.js';

const Y = 28,
  // where each thing sits on the stand, in steps from the barrel's middle; its height; how it leans when it is right; how it
  // stands at first (quarter turns). She looks to the left
  THINGS = [
    ['kruk', 0.12, -0.72, 1.1, 0, 2],
    ['ton', 0.12, 0, 1.08, 0, 1],
    ['dweil', 1.12, -0.2, 1.3, 0.3, 2],
    ['laars', -0.86, 0.84, 1.42, 0, 1],
    ['paraplu', -1.02, 1.86, 1.0, 0.3, 3]
  ],
  PILE = [3.7, Y + 1.62], // the barrel's middle
  SH = [-2.7, Y + 3.0],
  BIG = 1.75,
  DARK = '#463f6e';

export function shadows(S, K, H) {
  const { girl, uni, sfx, confetti, root } = S;
  /** the shape of a drawing as one flat colour */
  const shape = (spec, draw, color, grow = 0) => {
    const c = cutout(spec.w, spec.h, draw, null, 1.5, 5 + grow),
      g = c.getContext('2d');
    g.globalCompositeOperation = 'source-in';
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = color;
    g.fillRect(0, 0, c.width, c.height);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const flat = (map, w, h, o = {}) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, fog: false, ...o }));
    m.userData.live = m.userData.walkIn = true;
    m.castShadow = false;
    root.add(m);
    return m;
  };
  const disc = H.glow(9.4, '#ffd9a0', 0.55);
  disc.position.set(SH[0] - 0.1, SH[1] + 0.6, -2.4);
  disc.scale.set(9.4, 9.4, 1);
  const lamp = H.put(D.lampBig, 1.35, 7.1, Y, 0.7),
    lampGlow = H.glow(2.2, '#ffe9b0', 0.8);
  lampGlow.position.set(6.6, Y + 0.95, 0.9);
  H.put(D.rackPole, 2.5, PILE[0], Y, -0.75);
  const items = THINGS.map(([n, x, y, tall, lean, turn], i) => {
    const spec = D.JUNK[n],
      w = (tall * spec.w) / spec.h,
      g = new THREE.Group(),
      m = partCard(spec, tall, 1.6),
      z = -2.44 + i * 0.012;
    m.position.y = -tall / 2;
    g.add(m);
    g.position.set(PILE[0] + x, PILE[1] + y, -0.5 + i * 0.06);
    g.userData.live = g.userData.walkIn = true;
    root.add(g);
    const pale = flat(shape(spec, spec.draw, '#d9cfe6', 5), w * BIG, tall * BIG, { opacity: 0.55 }),
      dark = flat(shape(spec, spec.draw, DARK), w * BIG, tall * BIG);
    pale.position.set(SH[0] + x * BIG, SH[1] + y * BIG, -2.5);
    pale.rotation.z = lean;
    dark.position.set(SH[0] + x * BIG, SH[1] + y * BIG, z);
    pale.renderOrder = 1;
    dark.renderOrder = 2;
    return { n, i, g, m, pale, dark, lean, k: turn, a: lean - (turn * Math.PI) / 2, to: lean - (turn * Math.PI) / 2, x, y, w, tall, pop: 0, ok: false };
  });
  const fits = q => (q.n === 'ton' ? q.k % 2 === 0 : q.k % 4 === 0);

  /* ---------------- mama's own shadow ---------------- */
  const G = FIGS.grown,
    frames = {},
    frame = f => (frames[f] ??= shape(G, g => G.draw(g, f), DARK)),
    she = flat(null, (6.5 * G.w) / G.h, 6.5, { opacity: 0 });
  she.visible = false;
  she.renderOrder = 3;
  const lid = flat(null, 0.3, 0.34, { color: '#ffe9c4', opacity: 0 });
  lid.geometry = new THREE.CircleGeometry(0.5, 20);
  lid.renderOrder = 4;
  // (her eye in her own drawing, from her middle: to the front and up, as a part of her height)
  const EYE = [0.283, 0.135];
  const M = { x: 0, y: Y + 0.15, size: 6.5, f: 0, face: -1, open: 0, alpha: 0 };
  const drawHer = () => {
    she.visible = M.alpha > 0.01;
    lid.visible = she.visible && M.open > 0.02;
    if (!she.visible) return;
    const map = frame(M.f);
    if (she.material.map !== map) {
      she.material.map = map;
      she.material.needsUpdate = true;
    }
    const k = M.size / 6.5;
    she.material.opacity = M.alpha;
    she.position.set(M.x, M.y + M.size / 2, -2.38);
    she.scale.set(M.face * k, k, 1);
    lid.material.opacity = M.alpha;
    lid.position.set(M.x + M.face * EYE[0] * M.size, M.y + M.size / 2 + EYE[1] * M.size, -2.37);
    lid.scale.set(0.042 * M.size, 0.05 * M.size * M.open, 1);
  };
  const door = [false, true].map(o => {
    const m = H.put(D.smallDoor(o), 2.6, -7.0, Y, -2.5, { shadow: false, live: true });
    m.visible = !o;
    return m;
  });

  let solved = false,
    idle = 0,
    taps = 0,
    helped = 0;
  const TONE = [392, 494, 587, 784, 988];
  const turn = q => {
    if (solved) return;
    idle = 0;
    taps++;
    if (q.ok) {
      q.pop = 1;
      sfx.note(TONE[q.i]);
      return;
    }
    q.k++;
    q.to -= Math.PI / 2;
    q.pop = 1;
    q.t = 0;
    sfx.whirr();
  };
  for (const q of items) S.tap(q.m, () => turn(q), 'rommel' + q.i);
  const touch = (d, cx, cy) => {
    if (solved) return true;
    // (the thing itself, or its shadow)
    const p = S.fingerAt(cx, cy, new THREE.Vector3(0, 0, -0.4)),
      w = S.fingerAt(cx, cy, new THREE.Vector3(0, 0, -2.4));
    let best = 1.25,
      hit = null;
    for (const q of items) {
      if (p) {
        const r = Math.hypot(p.x - q.g.position.x, p.y - q.g.position.y) / (Math.max(q.w, q.tall) * 0.62);
        if (r < best - (q.ok ? -0.3 : 0)) {
          best = r;
          hit = q;
        }
      }
      if (w && w.x < 0.6) {
        const r = Math.hypot(w.x - q.dark.position.x, w.y - q.dark.position.y) / (Math.max(q.w, q.tall) * BIG * 0.55);
        if (r < best) {
          best = r;
          hit = q;
        }
      }
    }
    if (hit) turn(hit);
    else if (p && p.y < Y + 1.6) goal = clamp(p.x, -5.5, 6);
    return true;
  };
  let goal = null,
    pick = 0;
  const toy = {
    name: 'schaduw',
    rate: 1.4,
    look: [0, 0],
    shot: H.shot(Y),
    touch,
    step(dt, q) {
      uni.busy = true;
      idle += dt;
      const z = K.sis();
      if (q?.x) goal = clamp(girl.x + q.x, -5.5, 6);
      if (q?.act) {
        // (a button: the thing nearest to her that is not right yet, one after the other)
        const left = items.filter(i => !i.ok);
        if (left.length) turn(left[pick++ % left.length]);
      }
      if (goal !== null && K.go(girl, goal, 0.6, dt, 2.8)) goal = null;
      girl.floatY = girl.y = Y;
      // her sister and the baby: before the wall, looking up
      if (helped < 2) K.go(z, 0.9, -0.6, dt, 2.2);
      z.floatY = z.y = uni.floatY = uni.y = Y;
      if (!z.walking) z.view = helped < 2 ? 'back' : 'side';
      if (idle > 13 && !solved) {
        idle = 3;
        helped++;
        const w = items.find(i => !i.ok);
        if (helped === 1) {
          // the baby stands where the nose should be, and stretches up to it
          uni.toWall = true;
          sfx.neigh();
        } else if (w) {
          w.pop = 1.6;
          sfx.note(TONE[w.i]);
          z.poseName = 'wijs';
          z.face = 1;
        }
      }
      if (uni.toWall) {
        if (K.go(uni, SH[0] - 2.4, -1.7, dt, 2.2) && K.every(1.5, K.time(), dt)) uni.hopV = 2.6;
      }
      if (items.every(i => i.ok && i.t > 0.9)) her();
    }
  };
  /** nothing, for a breath. Then it blinks */
  const her = () => {
    solved = true;
    S.stopPlay();
    const z = K.sis(),
      at = (x0, x1, k) => mix(x0, x1, k);
    let walkT = 0;
    M.x = SH[0] + 0.05;
    K.play({ rate: 0.9 }, [
      [2.4, (dt, t, a) => {
        if (a) K.look(0, 0, H.shot(Y));
        z.poseName = null;
        [girl, z].forEach((f, i) => K.go(f, 1.3 + i * 1.0, -0.4 + i * 0.3, dt, 2));
        K.go(uni, 0.1, -0.9, dt, 2);
        [girl, z, uni].forEach(f => (f.floatY = f.y = Y));
      }],
      [2.6, (dt, t, a) => {
        [girl, z, uni].forEach(f => (K.stand(f, 'back'), (f.floatY = f.y = Y)));
        M.alpha = soft(0.1, 1.1, t);
        for (const q of items) {
          q.dark.material.opacity = 1 - soft(0.7, 1.7, t);
          q.pale.material.opacity = 0.55 * (1 - soft(0.7, 1.7, t));
        }
        if (a) sfx.sigh?.();
      }],
      // an eye
      [3.2, (dt, t, a) => {
        if (a) sfx.chime();
        M.open = soft(0.2, 0.6, t) * (1 - soft(1.3, 1.45, t) * soft(1.75, 1.6, t)) * (1 - soft(2.1, 2.22, t) * soft(2.5, 2.35, t));
        if (K.at(0.7, t, dt)) {
          uni.hopV = 2.2;
          [girl, z].forEach(f => (f.hopV = 1.4));
        }
      }],
      // it becomes as big as she is, and comes down to her baby
      [3.4, (dt, t) => {
        const k = soft(0, 2.8, t);
        M.size = mix(6.5, 2.6, k);
        M.x = mix(SH[0] + 0.05, -1.15 + 2.0, k);
        M.y = mix(Y + 0.15, Y + 0.42, k);
        disc.position.x = mix(SH[0] - 0.1, 0.2, k);
        disc.position.y = mix(SH[1] + 0.6, Y + 1.7, k);
        disc.scale.setScalar(mix(9.4, 6.4, k));
        K.go(girl, 3.2, 0.3, dt, 1.8);
        K.go(z, 4.2, 0.5, dt, 1.8);
        K.go(uni, -1.05, -1.9, dt, 1.5);
        [girl, z, uni].forEach(f => (f.floatY = f.y = Y));
        if (t > 1.4) K.stand(uni, 'side', 1);
        if (K.at(0.1, t, dt)) {
          K.look(0, 0, H.shot(Y, { span: 15.5, ly: Y + 1.9 }));
          K.film().rate = 0.8;
        }
      }],
      // nose to nose
      [4.6, (dt, t, a) => {
        if (a) M.f = grownPose('nuzzle');
        K.stand(uni, 'side', 1);
        K.stand(girl, 'side', -1);
        K.stand(z, 'side', -1);
        M.open = 1 - soft(0.6, 1.0, t);
        M.f = grownPose(Math.floor(t / 0.8) % 2 ? 'nuzzle2' : 'nuzzle');
        uni.lean = -0.08 * soft(0.3, 1, t);
        if (K.at(1.0, t, dt)) sfx.neigh(1.5, 0.4);
        if (K.at(1.4, t, dt) || K.at(2.6, t, dt)) confetti(-0.3, Y + 1.5, -1.5, ['#f4a6c4', '#f8dde4'], 6, S.heartGeo || S.starGeo, 1.1);
      }],
      // she turns to the door, and up the stairs along the wall
      [null, (dt, t, a) => {
        if (a) {
          M.f = 0;
          uni.lean = 0;
          K.look(0, 0, H.shot(Y, { span: 19, ly: Y + 2.6 }));
        }
        M.open = Math.min(1, M.open + dt * 2);
        walkT += dt;
        if (t > 0.9) {
          M.x -= 1.75 * dt;
          M.f = 1 + (Math.floor(walkT * 12) % 12);
          disc.position.x = M.x;
        }
        // (the baby at once after her, then the girls)
        if (t > 1.5) K.go(uni, -6.0, -1.6, dt, 1.75);
        if (t > 2.3) K.go(girl, -4.7, -1.2, dt, 2.1);
        if (t > 2.7) K.go(z, -3.6, -1.0, dt, 2.1);
        [girl, z, uni].forEach(f => (f.floatY = f.y = Y));
        if (M.x < -5.6 && door[0].visible) {
          door[0].visible = false;
          door[1].visible = true;
          sfx.door(true);
        }
        return M.x < -7.0;
      }],
      [2.6, (dt, t) => {
        M.alpha = 1 - soft(0, 0.8, t);
        disc.material.opacity = 0.55 * (1 - soft(0, 1.4, t));
        [uni, girl, z].forEach((f, i) => {
          if (t < i * 0.5) return;
          if (K.go(f, -6.9, -2.35, dt, 2.2)) f.g.visible = false;
          f.floatY = f.y = Y;
          if (f.g.visible) f.view = 'back';
        });
      }],
      ...ahead(H.climb('top'))
    ], () => {
      M.alpha = 0;
      drawHer();
      H.arrive('top');
    });
    void at;
  };
  /** on the stairs her shadow goes before them */
  const ahead = beats => {
    const [first, rest] = beats,
      line = [[-7.0, Y + 8.98], [0.4, Y + 14]];
    let s = 0.6;
    return [
      [first[0], (dt, t, a) => {
        if (a) {
          M.face = 1;
          M.size = 2.5;
          M.open = 1;
        }
        s += 2.05 * dt;
        const [x, y] = H.along(line, s + 1.0);
        M.x = x;
        M.y = y;
        M.alpha = soft(0, 0.6, t) * (1 - soft(6.6, 8.2, s));
        M.f = 1 + (Math.floor(t * 14) % 12);
        disc.position.set(x, y + 1.3, -2.45);
        disc.scale.setScalar(5);
        disc.material.opacity = 0.4 * M.alpha;
        return first[1](dt, t, a);
      }],
      rest
    ];
  };
  return {
    info: () => ({ ok: items.map(q => +q.ok).join(''), taps, solved }),
    turn: i => turn(items[i]),
    enter() {
      const z = K.sis();
      H.set(girl, 5.2, Y, 0.6, false, -1);
      if (z.x < 2) K.put(z, 0.9, -0.6);
      if (uni.x < -2 || uni.x > 5) K.put(uni, 2.0, 0.2);
      [z, uni].forEach(f => H.set(f, f.x, Y, f.z, false, -1));
      goal = 1.9;
      S.play(toy);
    },
    step(dt) {
      for (const q of items) {
        q.t = (q.t ?? 9) + dt;
        q.a += (q.to - q.a) * Math.min(1, dt * 9);
        q.pop = Math.max(0, q.pop - dt * 2.6);
        const s = 1 + 0.12 * Math.sin(Math.min(1, q.pop) * Math.PI);
        q.g.rotation.z = q.dark.rotation.z = q.a + (q.ok ? 0 : Math.sin(K.time() * 1.3 + q.i) * 0.02);
        q.g.scale.setScalar(s);
        q.dark.scale.setScalar(s);
        if (!q.ok && fits(q) && q.t > 0.45 && q.t < 9) {
          // it fits: its own note, and there it stays
          q.ok = true;
          sfx.note(TONE[q.i]);
          sfx.ding();
          q.pop = 1;
          confetti(q.dark.position.x, q.dark.position.y, -2.2, ['#ffe9b0', '#fffdf8', '#f4c6dc'], 12, S.starGeo, 1.8);
        }
      }
      lampGlow.material.opacity = 0.7 + Math.sin(K.time() * 7) * 0.05;
      drawHer();
      void lamp;
    }
  };
}
