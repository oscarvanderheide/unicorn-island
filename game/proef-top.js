// The top of the tower, at night. Nobody is there. The baby looks over one wall and over the other, and calls; and every time
// she calls, a few stars light up, till a mare stands in the sky, all but the tip of her horn. That star hangs round the
// baby's own neck. Once it is up there mama steps out of her picture and comes down. Then nothing is in a hurry: nose to nose,
// under her wing, a hug for each of the girls, and as long as they like under the stars, till she holds her wings out.
import { THREE, PAPER } from './kit.js';
import { cutout, FIGS, grownPose } from './figures.js';
import { UNICORN_STARS, STAR_NOTES } from './constellation.js';
import { skyStar } from './loststar.js';
import { mamaCare } from './mamacare.js';
import * as D from './proef-cards3.js';
import { chapter, clamp, soft, mix } from './proef-kit.js';
import { herFlag, painted } from './proef-flag.js';

const Y = 42,
  PX = 0.0245,
  AT = [5.2, Y + 8.7, -10], // the tip of her horn is this high; the picture's middle over this x
  STAND = [2.3, -0.7]; // where mama comes down
const pos = ([u, v]) => [AT[0] - (u - 140) * PX, AT[1] - v * PX];
const ring = (n, r0, r1) => Array.from({ length: n * 2 }, (_, i) => [Math.cos(Math.PI / 2 + (i * Math.PI) / n) * (i % 2 ? r1 : r0), Math.sin(Math.PI / 2 + (i * Math.PI) / n) * (i % 2 ? r1 : r0)]);

export function roof(S, K, H) {
  const { girl, uni, sfx, confetti, root } = S,
    mama = S.mama();
  // the wall round it, a step further off at the back, and a flag
  H.put(D.battlement(20.4), 1.55, 0, Y - 0.05, -2.45, { shadow: false });
  // the little house over the stairs they come out of, a light in its door, and the moon
  H.put(D.stairHouse, 3.5, -0.5, Y, -2.2, { shadow: false });
  const doorGlow = H.glow(3.2, '#ffd18a', 0.5);
  doorGlow.position.set(-0.5, Y + 1.0, -1.9);
  H.put(D.moon, 3.0, -9.4, Y + 6.4, -12, { shadow: false }).traverse(o => {
    if (o.material) o.material = new THREE.MeshBasicMaterial({ map: o.material.map, transparent: true, fog: false });
  });
  const lampA = S.lamp(0, '#ffd7a4', 9, 1.1);
  const flag = H.put(painted() ? { ...D.roofFlag, draw: D.roofPole } : D.roofFlag, 3.4, -7.4, Y, -2.0, { live: true });
  if (painted()) {
    // (what they painted themselves on the lawn)
    const own = herFlag(2.7, 1.77);
    own.position.set(-0.52, 3.3, 0.03);
    flag.add(own);
  }
  // stars all over, very small ones and a few larger
  for (const [n, size, sh] of [[170, 0.1, 0], [40, 0.21, 7]]) {
    const p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) p.set([((((i + sh) * 37) % 101) / 101) * 46 - 23, Y - 3 + ((((i + sh * 3) * 61) % 97) / 97) * 22, -12.5], i * 3);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const pts = new THREE.Points(g, new THREE.PointsMaterial({ color: '#fbf5ea', size, transparent: true, opacity: 0.8, fog: false }));
    pts.userData.live = true;
    pts.raycast = () => {};
    root.add(pts);
  }
  /* ---------------- her picture ---------------- */
  const lit = (color, opacity = 0) => {
    const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, fog: false, side: THREE.DoubleSide });
    m.toneMapped = false;
    return m;
  };
  const flat = (pts, m) => new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(...p)))), m);
  const P = UNICORN_STARS.map(pos),
    N = P.length,
    add = (m, z) => {
      m.position.z = z;
      m.userData.live = m.userData.walkIn = true;
      m.castShadow = m.receiveShadow = false;
      root.add(m);
      return m;
    };
  // line i goes from star i to the next one; the two at the horn's tip stop short till the last star is there
  const lines = P.map((p, i) => {
      const q = P[(i + 1) % N],
        d = Math.hypot(q[0] - p[0], q[1] - p[1]),
        m = add(new THREE.Mesh(new THREE.PlaneGeometry(1, 0.09), lit('#ffe9a8')), AT[2]);
      m.rotation.z = Math.atan2(q[1] - p[1], q[0] - p[0]);
      return { m, p, q, d, k: 0, on: false };
    }),
    stars = P.map((p, i) => {
      const m = add(flat(ring(4, 0.42, 0.13), lit('#fff6d0')), AT[2] + 0.05);
      m.position.x = p[0];
      m.position.y = p[1];
      return { m, k: 0, on: false, i };
    });
  const gap = add(flat(ring(5, 0.5, 0.27), lit('#fff6d0')), AT[2] + 0.06);
  gap.position.set(P[0][0], P[0][1], AT[2] + 0.06);
  const tex = new THREE.CanvasTexture(cutout(FIGS.grown.w, FIGS.grown.h, c => FIGS.grown.draw(c, 0), PAPER, 1));
  tex.colorSpace = THREE.SRGBColorSpace;
  const herMat = lit('#ffffff');
  herMat.map = tex;
  const her = add(new THREE.Mesh(new THREE.PlaneGeometry(FIGS.grown.w * PX, FIGS.grown.h * PX), herMat), AT[2] - 0.05);
  her.position.x = AT[0];
  her.position.y = AT[1] - (FIGS.grown.h / 2) * PX;
  her.scale.x = -1;
  const halo = H.glow(13, '#ffe9b8', 0);
  halo.position.set(AT[0], AT[1] - 3.6, AT[2] - 0.3);
  const lost = skyStar(S, 'proefster', 0.62);
  let shown = 0, // how many stars are lit
    toLight = 0,
    lightT = 0,
    ghost = 0,
    whole = false,
    gone = false,
    calls = 0,
    mode = null, // zoek | vraag | film | samen
    since = 0,
    goal = null,
    invites = 0;
  const light = dt => {
    lightT -= dt;
    if (shown < toLight && lightT <= 0) {
      lightT = 0.2;
      shown++;
      stars[shown].on = true;
      if (shown > 1) lines[shown - 1].on = true;
      sfx.note(STAR_NOTES[shown]);
      confetti(P[shown][0], P[shown][1], AT[2] + 0.4, ['#fff6d0', '#ffe9a8'], 4, S.starGeo, 1.2);
    }
    lines.forEach((l, i) => {
      l.k += ((l.on ? 1 : 0) - l.k) * Math.min(1, dt * 7);
      const tip = i === 0 || i === N - 1,
        far = l.d * l.k * (tip && !whole ? 0.55 : 1),
        // (at the horn both lines grow up from its foot)
        [a, b] = i === 0 ? [l.q, l.p] : [l.p, l.q],
        k = far / l.d / 2;
      l.m.visible = l.k > 0.02;
      l.m.scale.x = Math.max(0.001, far);
      l.m.position.x = mix(a[0], b[0], k);
      l.m.position.y = mix(a[1], b[1], k);
      l.m.material.opacity = 0.85 * l.k;
    });
    for (const s of stars) {
      s.k += ((s.on ? 1 : 0) - s.k) * Math.min(1, dt * 8);
      s.m.visible = s.k > 0.02;
      s.m.material.opacity = s.k * (0.82 + 0.18 * Math.sin(K.time() * 3 + s.i * 1.7));
      s.m.scale.setScalar(0.4 + 0.6 * s.k + (s.on ? 0.5 * Math.max(0, 1 - s.k) : 0));
    }
    const blink = !whole && shown >= N - 1 ? 0.5 + 0.5 * Math.sin(K.time() * 4.4) : 0;
    gap.material.opacity += (0.55 * blink - gap.material.opacity) * Math.min(1, dt * 8);
    gap.scale.setScalar(1 + 0.12 * blink);
    gap.visible = gap.material.opacity > 0.01;
    her.visible = ghost > 0.01;
    herMat.opacity = ghost;
    halo.material.opacity += (0.42 * Math.max(ghost, whole && !gone ? 0.35 : 0) - halo.material.opacity) * Math.min(1, dt * 1.6);
  };
  /* ---------------- she calls ---------------- */
  const call = () => {
    if (mode !== 'zoek' || toLight > shown) return;
    calls++;
    since = 0;
    uni.hopV = 2.6;
    sfx.neigh(1.25, 0.8);
    confetti(uni.x + uni.face * 0.4, Y + 1.0, uni.z, ['#fff6d0', '#e2d8f4', '#f4c6dc'], 8, S.starGeo, 1.8);
    toLight = Math.min(N - 1, [6, 12, 17, 22][calls - 1] ?? N - 1);
    lightT = 0.7;
  };
  // the wing and the nose are mama's own from the feast (mamacare.js)
  const care = mamaCare(S, { mama, free: () => mode === 'film' || mode === 'samen', home: () => true });
  // (up in the sky no lamp reaches her: she brings her own light)
  const shine = k => {
    if (mama.mat.emissiveMap !== mama.mat.map) {
      mama.mat.emissiveMap = mama.mat.map;
      mama.mat.emissive.set('#fff6e0');
      mama.mat.needsUpdate = true;
    }
    mama.mat.emissiveIntensity = 0.75 * k;
  };
  const there = dt => {
    mama.keep = true;
    mama.g.visible = true;
    mama.busy = true;
    void dt;
  };
  const pose = p => {
    mama.act = p ? () => mama.setFrame(grownPose(p), 'side') : null;
  };
  const SEARCH = [[-5.4, -1.3], [5.6, -1.3], [0.4, -1.2]];
  let look = 0,
    lookT = 0;
  const touch = (d, cx, cy) => {
    const p = S.fingerAt(cx, cy, new THREE.Vector3(0, 0, -0.4));
    if (!p || mode === 'film') return true;
    const near = f => Math.hypot(p.x - f.x, p.y - Y - f.H * 0.5) < Math.max(0.8, f.H * 0.6);
    if (mode === 'zoek') {
      if (near(uni) || p.y > Y + 2.2) call();
      else goal = [clamp(p.x, -7, 7), clamp(1.3 - (p.y - Y) * 0.9, -1.4, 1.5)];
    } else if (mode === 'vraag') give();
    else if (mode === 'samen') {
      since = Math.min(since, 14);
      if (invites && (near(mama) || near(uni))) off();
      else if (near(mama)) care.tap();
      else if (near(uni) && !care.state().mode) {
        uni.hopV = 2.4;
        sfx.neigh(1.5, 0.5);
      } else if (p.y > Y + 2.2) fall(cx, cy);
      else goal = [clamp(p.x, -7, mama.x - 1.6), clamp(1.3 - (p.y - Y) * 0.9, 0.2, 1.5)];
    }
    return true;
  };
  const toy = {
    name: 'dak',
    rate: 1.2,
    look: [0, 0],
    shot: H.shot(Y, { ly: Y + 3.75 }),
    mama: true,
    touch,
    step(dt, q) {
      since += dt;
      const z = K.sis();
      if (q && (q.x || q.y)) goal = [clamp(girl.x + q.x, -7, 7), clamp(girl.z + q.y, -1.4, 1.5)];
      if (goal && K.go(girl, goal[0], goal[1], dt, 2.6)) goal = null;
      if (mode === 'zoek') {
        uni.busy = true;
        if (q?.act) call();
        // (over one wall, over the other; then she stands in the middle)
        if (toLight === 0) {
          if (K.go(uni, ...SEARCH[look], dt, 2.4)) {
            lookT += dt;
            uni.view = look < 2 ? 'back' : 'side';
            if (lookT > 1.5 && look < 2) {
              look++;
              lookT = 0;
            } else if (look === 2 && lookT > 1.2) call();
          }
        } else {
          K.go(uni, 0.4, -1.2, dt, 2.4);
          if (!uni.strolling) uni.view = shown < toLight ? 'back' : 'side';
          if (shown === toLight && since > 5.4) call();
        }
        K.go(z, -1.7, 0.1, dt, 2.2);
        if (!z.walking) {
          z.view = shown ? 'back' : 'front';
          if (shown && shown < toLight) z.poseName = null;
        }
        if (shown >= N - 1 && since > 1.8) {
          mode = 'vraag';
          since = 0;
        }
      } else if (mode === 'vraag') {
        uni.busy = true;
        K.stand(uni, 'side', -1);
        // the star on her ribbon answers the one that is missing
        if (K.every(0.9, since, dt, since <= dt)) {
          confetti(uni.x + uni.face * 0.24, Y + 0.5, uni.z + 0.1, ['#fff6d0', '#f6d46a'], 4, S.starGeo, 0.9);
          sfx.note(1046, 0.4);
        }
        z.view = 'side';
        z.face = 1;
        if (since > 1.2 && since < 4) z.poseName = 'wijs';
        else z.poseName = null;
        if (q?.act || since > 9) give();
      } else if (mode === 'samen') {
        there(dt);
        care.step(dt);
        if (!care.state().mode) uni.busy = true;
        K.go(z, STAND[0] + 1.75, 0.35, dt, 2);
        if (!z.walking) z.view = Math.floor(since / 5) % 2 ? 'back' : 'side';
        if (!z.walking) z.face = -1;
        if (!care.state().mode && since > 15 && !invites) invite();
        if (invites) {
          invites += dt;
          mama.flapping = Math.sin(invites * 1.9) > 0.1;
          if (K.every(0.5, invites, dt)) confetti(mama.x + 0.2, Y + 1.35, mama.z, ['#fff3c4', '#e2d8f4'], 3, S.starGeo, 0.9);
          if (invites > 12) off();
        }
        if (q?.act) invites ? off() : care.tap();
      }
      if (!goal && !girl.walking && mode !== 'samen') girl.view = shown ? 'back' : girl.view;
    }
  };
  const invite = () => {
    invites = 0.01;
    care.stop();
    sfx.neigh(0.85, 0.6);
    mama.hopV = 1.4;
  };
  /* ---------------- a finger in the sky: a star falls ---------------- */
  const falls = [];
  const fall = (cx, cy) => {
    const p = S.fingerAt(cx, cy, new THREE.Vector3(0, 0, -9));
    if (!p || falls.length > 5) return;
    const s = H.glow(0.9, '#fff3c4', 1);
    falls.push({ s, x: p.x, y: p.y, t: 0, dir: falls.length % 2 ? 1 : -1 });
    sfx.note([880, 988, 1175, 1318][falls.length % 4]);
  };
  const stepFalls = dt => {
    for (let i = falls.length - 1; i >= 0; i--) {
      const f = falls[i];
      f.t += dt;
      f.s.position.set(f.x + f.dir * f.t * 5.5, f.y - f.t * 3.2, -9);
      f.s.material.opacity = soft(1.3, 0.5, f.t);
      confetti(f.s.position.x, f.s.position.y, -9, ['#fff6d0'], 1, S.starGeo, 0.3);
      if (f.t > 1.3) {
        root.remove(f.s);
        f.s.material.dispose();
        falls.splice(i, 1);
      }
    }
  };

  /* ---------------- the last star, and mama ---------------- */
  const give = () => {
    if (mode !== 'vraag') return;
    mode = 'film';
    goal = null;
    S.stopPlay();
    const z = K.sis();
    let from = null,
      last = null;
    const tip = [P[0][0], P[0][1] - 0.3, AT[2] + 0.4],
      wide = (o = {}) => H.shot(Y, { span: 24.5, ly: Y + 4.6, ...o }),
      close = (x, o = {}) => ({ ...H.shot(Y, { span: 10.4, ly: Y + 1.12, rise: 0.07, ...o }), range: 4 }),
      heart = (x, y) => confetti(x, y, 0, ['#f4a6c4', '#f8dde4'], 3, S.heartGeo || S.starGeo, 0.7);
    K.play({ rate: 1.1, mama: true }, [
      // she takes it off the ribbon
      [1.7, (dt, t, a) => {
        if (a) K.look(uni.x - 0.5, 0, close());
        z.poseName = null;
        if (K.go(girl, uni.x - 0.85, uni.z + 0.1, dt, 2.2)) K.stand(girl, 'side', 1);
        K.go(z, -2.0, 0.3, dt, 2);
        uni.face = -1;
      }],
      [2.2, (dt, t, a) => {
        if (a) {
          from = [uni.x - uni.W * 0.14, Y + uni.H * 0.42, uni.z + 0.06];
          S.starTo('home');
          sfx.chime();
        }
        K.stand(girl, 'side', 1);
        K.stand(z, 'side', 1);
        girl.poseName = 'up';
        const h = S.hand(),
          k = soft(0.1, 1.1, t),
          to = [h.x, h.y + 0.2, h.z + 0.03];
        last = from.map((v, i) => mix(v, to[i], k));
        lost.put({ x: last[0], y: last[1], z: last[2], size: 0.4 + 0.6 * k, glow: 1 });
        if (K.at(1.2, t, dt)) {
          uni.hopV = 2;
          sfx.note(784);
        }
      }],
      // it leaves her hands by itself, once round them, and up
      [4.2, (dt, t, a) => {
        if (a) {
          from = [...last];
          sfx.whoosh();
          K.look(0, 0, wide());
          K.film().rate = 1.0;
        }
        girl.poseName = t < 0.7 ? 'up' : null;
        if (t > 1) [girl, z, uni].forEach(f => K.stand(f, 'back'));
        const u = clamp(t / 1.9, 0, 1),
          w = u * Math.PI * 2 + Math.PI / 2,
          cx = (girl.x + uni.x) / 2,
          e = soft(0, 0.35, u),
          loop = [mix(from[0], cx + Math.cos(w) * 1.5, e), from[1] + 1.7 * u, mix(from[2], girl.z + Math.sin(w) * 1.2, e)];
        if (t < 1.9) last = loop;
        else {
          const v = soft(1.9, 4.0, t);
          from.end ??= [...last];
          last = from.end.map((q, i) => mix(q, tip[i], v));
          last[1] += Math.sin(v * Math.PI) * 1.2;
        }
        lost.put({ x: last[0], y: last[1], z: last[2], size: 1 + 1.1 * soft(1.9, 4, t), spin: t * 4.5, glow: 1 });
        if (K.every(0.08, t, dt)) confetti(last[0], last[1] + 0.3, last[2], ['#fff6d0', '#ffe9a8'], 2, S.starGeo, 0.6);
        for (let i = 0; i < 6; i++) if (K.at(0.2 + i * 0.55, t, dt)) sfx.note([523, 587, 659, 784, 880, 1047][i]);
      }],
      // there it is whole
      [3.4, (dt, t, a) => {
        if (a) {
          whole = true;
          lines[0].on = lines[N - 1].on = true;
          sfx.note(STAR_NOTES[1] * 2);
          sfx.chime();
          confetti(tip[0], tip[1], tip[2], ['#fff6d0', '#ffe9a8', '#fbf5ea'], 30, S.starGeo, 3);
        }
        lost.put({ x: tip[0], y: tip[1], z: tip[2], size: 2.1, glow: 0.85 + 0.15 * Math.sin(t * 3), spin: Math.sin(t * 1.3) * 0.08 });
        ghost = 0.95 * soft(0.9, 3.0, t);
      }],
      // and she steps out of it, and comes down
      [5.4, (dt, t, a) => {
        there(dt);
        if (a) {
          sfx.neigh(0.8, 0.9);
          mama.x = AT[0];
          gone = true;
          for (const l of lines) l.on = false;
          for (const s of stars) s.on = false;
        }
        lost.put(null);
        ghost = 0;
        const k = soft(0.3, 5.0, t);
        mama.view = 'side';
        mama.face = -1;
        mama.flapping = true;
        mama.x = mix(AT[0], STAND[0], k) + Math.sin(k * Math.PI) * 2.2;
        mama.z = mix(AT[2] + 0.1, STAND[1], k);
        mama.floatY = mama.y = mix(AT[1] - FIGS.grown.h * PX, Y, soft(0, 1, k)) + Math.sin(k * Math.PI) * 0.7;
        mama.g.scale.setScalar(mix((FIGS.grown.h * PX) / mama.H, 1, k));
        shine(1 - k);
        if (K.every(0.24, t, dt)) confetti(mama.x + 0.9, mama.y + 1.2, mama.z, ['#fff3c4', '#e2d8f4', '#f4a6c4'], 3, S.starGeo, 1);
        if (K.every(0.55, t, dt)) sfx.flutter?.();
        if (t > 2.6) {
          for (const f of [girl, z, uni]) K.stand(f, 'side', 1);
          K.go(girl, -1.5, 0.5, dt, 1.7);
          K.go(z, -2.6, 0.2, dt, 1.7);
        }
        K.look(mix(0, 0.9, k), 0, wide({ span: mix(24.5, 11.5, k), ly: Y + mix(4.6, 1.35, k) }));
        if (t > 3 && K.every(0.8, t, dt)) uni.hopV = 2.2;
      }],
      [1.5, (dt, t, a) => {
        there(dt);
        if (a) {
          mama.g.scale.setScalar(1);
          mama.flapping = false;
          mama.floatY = undefined;
          mama.y = Y;
          sfx.thud(0.5);
          confetti(mama.x, Y + 0.2, mama.z + 0.1, ['#fff3c4', '#e2d8f4', '#bba6ea'], 16, S.starGeo, 2);
        }
        [girl, z, uni].forEach(f => K.stand(f, 'side', 1));
      }],
      // nose to nose; the wing over her; nobody else moves
      [null, (dt, t, a) => {
        there(dt);
        if (a) {
          K.look(1.6, 0, close(0, { span: 9.6 }));
          K.film().rate = 0.8;
          uni.busy = false;
          care.tap();
        }
        const m = care.state().mode;
        if (K.at(3.6, t, dt)) care.tap();
        care.step(dt);
        girl.poseName = z.poseName = t > 1 ? 'wacht' : null;
        if (K.at(2.6, t, dt) || K.at(4.0, t, dt)) heart(1.7, Y + 1.7);
        if (K.at(12.2, t, dt)) care.tap();
        return t > 12.5 && !m;
      }],
      // a hug for each: she first, then her sister
      ...[girl, z].flatMap((f, n) => [
        [null, (dt, t, a) => {
          there(dt);
          if (a) {
            care.stop();
            uni.busy = true;
            f.poseName = null;
            K.look(1.2, 0, close(0, { span: 9.6 }));
          }
          K.go(uni, STAND[0] + 1.15, STAND[1] + 0.75, dt, 1.8);
          if (n) K.go(girl, -0.6, 0.9, dt, 1.6);
          return K.go(f, STAND[0] - 1.0, STAND[1] + 0.12, dt, 1.7) && t > 0.6;
        }],
        [3.6, (dt, t, a) => {
          there(dt);
          K.stand(f, 'side', 1);
          K.stand(uni, 'side', -1);
          pose(t > 0.3 && t < 3.2 ? (Math.floor(t / 0.8) % 2 ? 'nuzzle2' : 'nuzzle') : null);
          f.poseName = t < 0.35 ? 'hugA' : t < 3.1 ? (Math.floor(t / 1.1) % 2 ? 'hug2' : 'hug1') : null;
          if (K.at(1.2, t, dt)) heart(f.x + 0.4, Y + 1.8);
          if (K.at(0.6, t, dt)) sfx.giggle();
          void a;
        }]
      ]),
      [1.6, (dt, t, a) => {
        there(dt);
        if (a) pose(null);
        K.go(z, STAND[0] - 2.2, 0.35, dt, 1.7);
        if (K.at(0.6, t, dt)) K.hop(1.8);
      }]
    ], () => {
      mode = 'samen';
      since = 0;
      toy.shot = H.shot(Y, { span: 15.4, ly: Y + 2.35 });
      toy.look = [1.2, 0];
      girl.poseName = z.poseName = null;
      uni.busy = false;
      S.play(toy);
    });
  };
  /** up on their backs, and away */
  const off = () => {
    if (mode !== 'samen') return;
    mode = 'film';
    care.stop();
    pose(null);
    S.stopPlay();
    const z = K.sis();
    let f1 = null;
    K.play({ rate: 1.1, mama: true }, [
      [null, (dt, t, a) => {
        there(dt);
        if (a) {
          K.look(1.2, 0, H.shot(Y, { span: 14, ly: Y + 1.9 }));
          mama.flapping = false;
        }
        mama.face = -1;
        const u = K.go(uni, 0.1, 0.5, dt, 1.9),
          p = K.go(girl, 1.0, 0.75, dt, 2),
          s = K.go(z, STAND[0] + 0.95, STAND[1] + 0.35, dt, 2);
        if (u) K.stand(uni, 'side', -1);
        return u && p && s && t > 0.8;
      }],
      [2.1, (dt, t, a) => {
        there(dt);
        if (a) f1 = [[girl.x, girl.z], [z.x, z.z]];
        K.mount(girl, uni, clamp((t - 0.25) / 0.75, 0, 1), f1[0], Y);
        K.mount(z, mama, clamp((t - 0.8) / 0.75, 0, 1), f1[1], Y);
        if (K.at(0.25, t, dt) || K.at(0.8, t, dt)) sfx.hop();
        if (K.at(1.0, t, dt)) uni.hopV = 1.2;
      }],
      [3.8, (dt, t, a) => {
        there(dt);
        if (a) {
          sfx.whoosh();
          sfx.neigh(0.9, 0.7);
        }
        const k = soft(0, 4.4, t);
        mama.flapping = uni.flapping = true;
        mama.x = STAND[0] - k * 9;
        mama.z = STAND[1] + k * 0.6;
        uni.x = 0.1 - k * 8.4;
        for (const [u, up] of [[mama, 5.6], [uni, 4.8]]) {
          u.floatY = u.y = Y;
          u.lift = k * up + Math.sin(k * Math.PI) * 0.4;
        }
        K.mount(girl, uni, 1, null, Y);
        K.mount(z, mama, 1, null, Y);
        K.look(mix(1.2, -2.4, k), 0, H.shot(Y, { span: mix(13, 18, k), ly: Y + mix(2.3, 4.6, k) }));
        if (K.every(0.2, t, dt)) confetti(mama.x + 0.9, Y + mama.lift + 1, mama.z, ['#fff3c4', '#e2d8f4'], 3, S.starGeo, 0.9);
        if (K.at(3.2, t, dt)) chapter(S, 'vlucht');
      }],
      [4, dt => there(dt)]
    ]);
  };
  return {
    info: () => ({ mode, shown, calls, since: +since.toFixed(1), care: care.state().mode, invites: +invites.toFixed(1), stage: S.quest.stage }),
    call,
    enter() {
      const z = K.sis();
      if (S.gear.star !== 'worn') S.starTo('worn');
      K.stand(girl, 'side', 1);
      void z;
      uni.floatY = undefined;
      mode = 'zoek';
      since = 0;
      // (for tests: ?vanaf=samen, she is there already)
      if (new URLSearchParams(location.search).get('vanaf') === 'samen') {
        mama.g.visible = mama.keep = true;
        K.put(mama, ...STAND);
        mama.floatY = Y;
        mode = 'samen';
        since = 9;
        toy.shot = H.shot(Y, { span: 15.4, ly: Y + 2.35 });
        toy.look = [1.2, 0];
      }
      S.play(toy);
    },
    step(dt) {
      light(dt);
      if (mode) {
        // (a warm light where they are, by the open door; by the two of them once she is there)
        lampA.position.set(mama.g.visible ? 1.2 : 0, Y + 2.6, 2.6);
        lampA.intensity += (15 - lampA.intensity) * Math.min(1, dt);
      }
      stepFalls(dt);
      flag.scale.x = 1 + 0.05 * Math.sin(K.time() * 2.3);
      flag.rotation.z = 0.015 * Math.sin(K.time() * 1.7);
    }
  };
}
