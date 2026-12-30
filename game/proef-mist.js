// The beginning on the ground (docs/islands/kasteel-nieuw.md): one small round of grass with white on every side. Whoever walks
// into the white is gone, and comes out of it somewhere else, behind her sister, with mist sticking to her like a ghost. Then
// there is music from far away, and they go after it, all three together, right through the white. Things stand along the way
// that are only funny: lumps of mist that are rabbits, a bush clipped into a unicorn, a guard who sleeps on his feet beside a
// door that is the wrong one. The music comes from behind the castle's own door. The mist only lies there; it never comes at them.
import { THREE, lazyTex, PAPER } from './kit.js';
import { cutout } from './cut.js';
import { AT, SPOT, ROUND, DOORZ } from './proef-land.js';
import { soft, clamp, mix, past, reach } from './proef-kit.js';
import { note, NOTE_COLOURS, mistRabbit, guard } from './proef-mistcards.js';
import { WINDOW } from './proef-fly.js';
import { run } from './sister.js';

/** where the music goes along: not straight, for there is something to come upon at every turn */
const WAY = [[1.4, 15], [1.2, 12.4], [-1.6, 9.2], [1, 5.4], [7.4, 4.6], [2.4, -1.6], [0, DOORZ + 2]],
  RABBITS = [[4.6, 14.4], [5.5, 14.9], [5.1, 13.7], [6.3, 14.1]],
  GUARD = [AT.hut[0] + 1.9, AT.hut[1] + 0.3],
  // the music: a small round dance, a flute over a harp
  TUNE = [
    ['G4:2 C5 E5:2 C5 D5:2 E5 C5:3', 'C3:3 G3:3 G3:3 C3:3'],
    ['E5:2 G5 F5:2 E5 D5:2 C5 D5:3', 'C3:3 F3:3 G3:3 G3:3'],
    ['G4:2 C5 E5:2 C5 F5:2 E5 D5:3', 'C3:3 G3:3 F3:3 G3:3'],
    ['E5 D5 C5 B4:2 D5 C5:3 C5:3', 'C3:3 G3:3 C3:3 C3:3']
  ],
  BEAT = 0.23;

export function throughMist(S, K, L, I) {
  const { girl, uni, sfx, confetti } = S,
    { cloud, hut, quails } = I,
    { R } = K,
    to = I.to;
  let tries = 0,
    idle = 0,
    seenGreen = false,
    seenHut = false,
    knocked = false,
    away = true;

  /* ---------------- mist that sticks to her ---------------- */
  // (soft, like the mist itself, the only thing here that is not cut from paper)
  const dab = (g, x, y, r, a, c = '252,251,255') => {
      const q = g.createRadialGradient(x, y, 0, x, y, r);
      q.addColorStop(0, `rgba(${c},${a})`);
      q.addColorStop(0.5, `rgba(${c},${a * 0.6})`);
      q.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = q;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    },
    soften = c => {
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    },
    sheetOf = (w, h) => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      return [c, c.getContext('2d')];
    },
    /** a thin sheet of it: over her head, down her back and over the arms she holds out, and at its hem it hangs in long wisps where her
     *  feet should be. Her face looks out. In shares of her height, facing right: 1.7 wide, 1.3 high, her soles at 0.08 */
    veilPicture = () => {
      const [c, g] = sheetOf(272, 208),
        k = 160,
        X = x => 136 + x * k,
        Y = y => 208 - (y + 0.08) * k,
        wide = v => (v > 0.62 ? Math.sqrt(Math.max(0, 0.3 ** 2 - (v - 0.82) ** 2)) : mix(0.4, 0.23, soft(0.1, 0.62, v)));
      // (a lilac fold under the white, so that it shows before a white wall too)
      for (const [col, grow, a] of [['206,200,232', 0.035, 0.32], ['252,251,255', 0, 0.36]])
        for (let i = 0; i < 520; i++) {
          const v = 0.16 + R() * 0.94,
            w = wide(v) + grow,
            back = -0.16 * soft(0.6, 0.1, v);
          if (w > 0.02) dab(g, X(back + (R() * 2 - 1) * w), Y(v), 13 + R() * 9, a * (v > 0.28 && v < 0.6 ? 0.62 : 1), col);
        }
      // the wisps of its hem, blown back
      [[0.2, 0.2], [0.03, 0.27], [-0.17, 0.24], [-0.36, 0.32], [-0.52, 0.2]].forEach(([x, l], i) => {
        for (let q = 0; q <= 14; q++) {
          const s = q / 14;
          dab(g, X(x - s * 0.13 - 0.03 * Math.sin(s * 5 + i)), Y(0.2 - s * l), mix(17, 4, s), 0.62 - s * 0.25);
        }
      });
      // over her arms, and hanging from them
      for (let q = 0; q <= 12; q++) dab(g, X(0.08 + q * 0.028), Y(0.52 + q * 0.004), 11, 0.6);
      [[0.18, 0.2], [0.29, 0.15], [0.4, 0.21]].forEach(([x, l]) => {
        for (let q = 0; q <= 8; q++) dab(g, X(x - q * 0.004), Y(0.5 - (q / 8) * l), mix(10, 3, q / 8), 0.55);
      });
      // her face
      g.globalCompositeOperation = 'destination-out';
      g.save();
      g.translate(X(0.07), Y(0.75));
      g.scale(1, 0.82);
      for (let q = 0; q < 3; q++) dab(g, 0, 0, 36, 1);
      g.restore();
      g.globalCompositeOperation = 'source-over';
      return soften(c);
    };
  let trod = [0, 0], // where she was a moment ago
    veil = null,
    puffs = null,
    flown = -1, // since when it has been flying off her
    sway = 0;
  const haunted = () => {
      if (!veil) {
        veil = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.3, 8, 10).translate(0, 0.57, 0), new THREE.MeshBasicMaterial({ map: veilPicture(), transparent: true, depthWrite: false, side: THREE.DoubleSide }));
        veil.userData.live = veil.userData.walkIn = true;
        veil.userData.flat = veil.geometry.attributes.position.array.slice();
        veil.renderOrder = 4;
        veil.raycast = () => {};
        K.world(veil);
        const [c, g] = sheetOf(64, 64);
        dab(g, 32, 32, 31, 0.9);
        dab(g, 24, 28, 18, 0.5);
        const map = soften(c);
        puffs = Array.from({ length: 9 }, (_, i) => {
          const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false }));
          s.userData.live = s.userData.walkIn = true;
          s.renderOrder = 4;
          s.raycast = () => {};
          s.to = [Math.cos(i * 0.7) * (0.5 + (i % 3) * 0.22), 0.2 + (i % 4) * 0.22];
          K.world(s);
          return s;
        });
      }
      veil.visible = true;
      for (const s of puffs) s.visible = false;
      flown = -1;
    },
    shakeOff = () => {
      flown = 0;
      sfx.puff();
      sfx.whoosh();
    };
  const stepVeil = dt => {
    if (!veil?.visible) return;
    sway += dt;
    const [wx, wz] = S.at([girl.x, girl.z]),
      H = girl.H,
      up = (girl.hop || 0) + (girl.lift || 0) * 0.6,
      k = flown < 0 ? 0 : (flown += dt);
    // (its hem waves)
    const p = veil.geometry.attributes.position,
      f = veil.userData.flat;
    for (let i = 0; i < p.count; i++) {
      const y = f[i * 3 + 1],
        low = soft(0.75, 0, y);
      p.array[i * 3] = f[i * 3] + Math.sin(sway * 2.6 + y * 5) * 0.045 * low;
      p.array[i * 3 + 1] = y + Math.sin(sway * 2 + f[i * 3] * 5) * 0.02 * low;
    }
    p.needsUpdate = true;
    veil.position.set(wx, up + k * 0.5, wz + 0.1);
    veil.scale.set(H * girl.face * (1 + k * 0.7), H * (1 + k * 0.35), 1);
    veil.material.opacity = clamp(1 - k / 0.55, 0, 1);
    if (flown >= 0)
      puffs.forEach((s, i) => {
        const q = clamp(k / 1.1, 0, 1),
          o = 1 - (1 - q) ** 2;
        s.visible = q < 1;
        s.position.set(wx + s.to[0] * o * 1.25, 0.25 + (i % 5) * 0.2 + s.to[1] * o * 1.4, wz + 0.16);
        s.scale.setScalar(0.28 + o * 0.4);
        s.material.opacity = 0.9 * (1 - q) * soft(0, 0.12, q);
      });
    if (k > 1.15) veil.visible = false;
  };

  /* ---------------- the music, and its notes that come drifting out of the white ---------------- */
  const kinds = [0, 1, 2].map(k => NOTE_COLOURS.map((_, c) => {
      const d = note(k, c),
        t = lazyTex(() => cutout(d.w, d.h, d.draw, PAPER, 1.2, 3));
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    })),
    notes = [];
  let playing = false,
    verse = 0,
    nextT = 0,
    sound = null,
    beats = [], // when the next notes leave
    clock = 0;
  const drift = (x, y, z, vx, vz, size = 0.5, life = 5.5) => {
    let n = notes.find(q => !q.on);
    if (!n) {
      if (notes.length > 21) return;
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, alphaTest: 0.4, color: '#f3eee6' }));
      s.userData.live = s.userData.walkIn = true;
      s.renderOrder = 3;
      K.world(s);
      const made = (n = { s });
      notes.push(made);
      S.tapAdrift(s, () => ring(made));
    }
    const k = Math.floor(R() * 3),
      c = Math.floor(R() * 4);
    n.s.material.map = kinds[k][c];
    n.s.material.needsUpdate = true;
    Object.assign(n, { on: true, x, y, z, vx, vz, size, age: 0, life, down: 0, ph: R() * 6.3, c, k });
  };
  /** she walks through one, or taps it: it sounds, and is gone in bits of its own colour */
  const ring = n => {
    n.on = n.s.visible = false;
    sfx.note([523, 659, 784, 1047][n.c] * (n.k === 2 ? 0.5 : 1));
    confetti(n.x, n.y, n.z, [NOTE_COLOURS[n.c], '#fffdf8'], 5, undefined, 0.8);
  };
  const stepNotes = dt => {
    for (const n of notes) {
      if (!n.on) continue;
      n.age += dt;
      n.x += n.vx * dt;
      n.z += n.vz * dt;
      // (the music has stopped: down they come, like leaves)
      if (n.down) {
        n.y = Math.max(0.2, n.y - dt * (n.down += dt * 3));
        n.vx = n.vz = 0;
        n.life = Math.min(n.life, n.age + 1.4);
        if (n.y > 0.2) n.life = n.age + 1.4;
      }
      const y = n.y + Math.sin(n.age * 2.2 + n.ph) * (n.down ? 0.04 : 0.22),
        k = Math.min(1, n.age * 2.6) * clamp((n.life - n.age) / 0.6, 0, 1),
        [wx, wz] = S.at([n.x, n.z]);
      n.s.visible = true;
      n.s.position.set(wx, y, wz);
      n.s.scale.set(n.size * 0.92 * Math.max(0.01, k), n.size * Math.max(0.01, k), 1);
      n.s.material.rotation = Math.sin(n.age * 1.8 + n.ph) * 0.24;
      if (Math.hypot(n.x - girl.x, n.z - girl.z) < 0.36 && y < 1.4 && I.stage === 'mist') ring(n);
      else if (n.age >= n.life) n.on = n.s.visible = false;
    }
  };
  const hushed = (fade = 0.12) => {
      playing = false;
      sound?.forEach(s => s.stop(fade));
      sound = null;
      beats = [];
    },
    strikeUp = (wait = 0) => {
      playing = true;
      nextT = wait;
    };
  /** a line at a time, the softer the further she is from the door; with every long note one of paper sets out */
  const stepMusic = (dt, send) => {
    clock += dt;
    if (!playing) return;
    if ((nextT -= dt) <= 0) {
      const [top, low] = TUNE[verse++ % TUNE.length],
        vol = clamp(1.12 - Math.hypot(girl.x, girl.z - DOORZ) / 36, 0.16, 1);
      sound = [sfx.tune(top, 'flute', BEAT, vol), sfx.tune(low, 'harp', BEAT, vol * 0.7)];
      let at = 0;
      beats = [];
      for (const tok of top.split(' ')) {
        const len = +(tok.split(':')[1] || 1);
        if (len > 1) beats.push(clock + at * BEAT);
        at += len;
      }
      nextT = at * BEAT + (verse % 4 ? 0.02 : 0.9);
    }
    while (beats.length && beats[0] <= clock) {
      beats.shift();
      send();
    }
  };

  /* ---------------- on the grass ---------------- */
  const middle = () => {
    const [x, z] = S.at(SPOT);
    return [x, 0.6, z];
  };
  // they have just come down, and there is only white. Nothing starts and nobody points: she finds out by walking
  const arrive = () => {
    const z = K.sister();
    K.put(girl, 0.15, SPOT[1] + 0.25);
    K.put(uni, -1.25, SPOT[1] + 0.7);
    K.put(z, 1.4, SPOT[1] + 0.5);
    K.stand(girl, 'back');
    K.stand(z, 'back');
    cloud.her = middle();
    cloud.win = WINDOW;
    cloud.clear = 0;
    to('wei');
  };
  const picture = first => {
    if (!first) return;
    K.look(SPOT[0], SPOT[1], {});
    K.film().shot = I.wei();
  };

  /** she goes in, that way, and is gone. Her sister stares at the place; and out she comes from another side, white all over */
  const ghost = () => {
    const z = K.sister(),
      a = Math.atan2(girl.z - SPOT[1], girl.x - SPOT[0]),
      dx = Math.cos(a),
      dz = Math.sin(a),
      sx = dx > 0.15 ? -1 : 1, // the side she comes back from
      on = (r, x = 0, y = 0) => [SPOT[0] + dx * r + x, SPOT[1] + dz * r + y],
      W = on(ROUND - 1.5),
      // (the baby stands out of the ghost's way and sees it all)
      U = Math.abs(dx) > 0.6 ? [SPOT[0] + Math.sign(dx) * 0.6, SPOT[1] - 2.1] : [SPOT[0] - sx * 1.3, SPOT[1] + (dz > 0 ? -1.2 : 1.5)],
      T = [W[0] - dx * 0.95 + sx * (0.95 - Math.abs(dx) * 0.95), W[1] - dz * 0.7 + 0.06],
      E = [SPOT[0] + sx * (ROUND + 2.6), SPOT[1] - 0.5],
      looks = f => (Math.abs(dx) > 0.6 ? K.stand(f, 'side', Math.sign(dx)) : K.stand(f, dz < 0 ? 'back' : 'front'));
    to('film');
    K.play({}, [
      // in she goes, and the white shuts behind her
      [null, (dt, t, first) => {
        picture(first);
        K.go(girl, ...on(ROUND + 4), dt, 1.7);
        const b = K.go(z, ...W, dt, 2.2),
          c = K.go(uni, ...U, dt, 2);
        if (b) looks(z);
        if (c) K.stand(uni, null, Math.sign(W[0] - U[0]) || 1);
        return b && c && t > 2.4;
      }],
      [1.1, (dt, t, first) => first && (K.stand(girl), looks(z))],
      // where is she? A bit closer; bending to see
      [2.4, (dt, t, first) => {
        if (first) sfx.hello?.(0.7);
        z.lean = (Math.abs(dx) > 0.6 ? 0.12 : -0.08) * soft(0.2, 0.9, t) * (1 - soft(1.7, 2.2, t));
      }],
      // something white, without feet
      [null, (dt, t, first) => {
        if (first) {
          K.put(girl, ...E);
          haunted();
          z.lean = 0;
        }
        if (K.every(1.5, t, dt, first) && t < 4) sfx.hum?.(0.62);
        const d = Math.hypot(T[0] - girl.x, T[1] - girl.z),
          there = K.go(girl, ...T, dt, 0.55 + 0.75 * soft(0, 1.6, d));
        // (it does not walk, it floats)
        K.walks(girl, false);
        girl.view = 'side';
        girl.poseName = 'duw';
        girl.lift = 0.1 + Math.sin(t * 3) * 0.05;
        // the baby has seen it, and says nothing
        if (K.at(1.8, t, dt)) {
          K.stand(uni, null, Math.sign(girl.x - uni.x));
          uni.hopV = 1.7;
        }
        return there;
      }],
      // right behind her
      [1.2, (dt, t) => {
        girl.face = Math.sign(z.x - girl.x) || -sx;
        girl.lift = 0.1 + Math.sin(t * 3) * 0.05;
      }],
      [0.6, (dt, t, first) => {
        if (!first) return;
        K.stand(z, 'side', Math.sign(girl.x - z.x) || sx);
      }],
      [1.5, (dt, t, first) => {
        if (first) {
          sfx.squeak();
          z.hopV = 4.8;
          z.poseName = 'up';
        }
        if (K.at(0.12, t, dt)) uni.hopV = 2.8;
        girl.lift = 0.1 * (1 - soft(0.9, 1.3, t));
        if (K.at(1.1, t, dt)) z.poseName = null;
      }],
      // she shakes herself, and off it flies
      [1.2, (dt, t, first) => {
        if (first) girl.poseName = null;
        girl.lean = Math.sin(t * 24) * 0.16 * (1 - soft(0.7, 1, t));
        if (K.at(0.35, t, dt)) shakeOff();
      }],
      [2.3, (dt, t, first) => {
        girl.lean = girl.lift = 0;
        if (first || K.at(0.75, t, dt)) {
          sfx.giggle();
          girl.hopV = 1.9;
          z.hopV = 1.9;
        }
        if (K.at(1.4, t, dt)) uni.hopV = 2;
      }],
      // and then, very far away: music
      [0.9, null],
      [1.9, (dt, t, first) => {
        if (first) {
          verse = 0;
          strikeUp(0);
        }
        if (K.at(0.9, t, dt)) {
          K.stand(z, 'back');
          uni.hopV = 1.6;
        }
        if (K.at(1.4, t, dt)) K.stand(girl, 'back');
      }],
      [2.6, null]
    ], () => {
      tries++;
      idle = 0;
      to('wei');
    });
  };

  /* ---------------- lumps of mist that are not ---------------- */
  const rabbits = RABBITS.map(([x, z], i) => {
    const f = K.folk('konijntje' + i, mistRabbit, { show: 4, bob: 0 });
    f.x = f.x0 = x;
    f.z = f.z0 = z;
    f.face = i % 2 ? 1 : -1;
    f.up = -1;
    f.onTap = () => (f.up < 0 ? (f.up = 0) : jump(f, true));
    return f;
  });
  const jump = (f, tapped) => {
    if (f.hop > 0.02) return;
    f.hopV = 2.7 + R() * 0.5;
    const a = tapped ? R() * 6.28 : Math.atan2(f.z - girl.z, f.x - girl.x) + (R() - 0.5),
      x = clamp(f.x + Math.cos(a) * 1.1, f.x0 - 1.3, f.x0 + 1.3),
      z = clamp(f.z + Math.sin(a) * 0.7, f.z0 - 0.9, f.z0 + 0.9);
    f.fly = [f.x, f.z, x, z, 0];
    f.face = Math.sign(x - f.x) || f.face;
    if (tapped) sfx.peep();
  };
  const stepRabbits = dt => {
    const d0 = Math.min(...rabbits.map(f => Math.hypot(f.x - girl.x, f.z - girl.z)));
    rabbits.forEach((f, i) => {
      // (one after the other their ears come up)
      if (f.up < 0 && d0 < 2.5 && I.stage === 'mist' && rabbits.slice(0, i).every(q => q.up > 0.45)) f.up = 0;
      if (f.up >= 0) {
        const was = f.up;
        f.up += dt;
        if (!was) {
          sfx.pop();
          f.hopV = 1.9;
          f.show = 0;
          f.face = Math.sign(girl.x - f.x) || 1;
          confetti(f.x, 0.4, f.z, ['#ffffff', '#efeaf6'], 6, undefined, 0.9);
        }
        if (f.up > 2.6 && f.wait === undefined) f.wait = 0.4 + i * 0.5;
        if (f.wait !== undefined && (f.wait -= dt) <= 0) {
          f.wait = 2.6 + R() * 4;
          jump(f, false);
        }
      }
      if (f.fly) {
        const q = f.fly,
          k = Math.min(1, (q[4] += dt / 0.52));
        f.x = mix(q[0], q[2], k);
        f.z = mix(q[1], q[3], k);
        f.show = k < 0.85 ? 1 : 2;
        if (k >= 1) {
          f.fly = null;
          f.rest = 0.25;
        }
      } else if (f.up >= 0 && (f.rest = (f.rest || 0) - dt) <= 0) f.show = 0;
    });
  };

  /* ---------------- a horn in the white, and a mane: the baby thinks it is mama. It is a bush in a pot ---------------- */
  const greenOne = () => {
    const z = K.sis(),
      [x, y] = AT.green;
    to('film');
    seenGreen = true;
    K.play({}, [
      [null, (dt, t, first) => {
        if (first) K.look(x + 1.9, y + 1, { span: 10.5, tall: 8.5, rise: 0.15, ly: 1 });
        cloud.clear = Math.min(7, cloud.clear + dt * 1.6);
        const all = [K.go(girl, x + 3.7, y + 1.3, dt), K.go(z, x + 4.7, y + 1.1, dt, 2.8), K.go(uni, x + 2.9, y + 1.9, dt, 2.8)];
        return all.every(Boolean);
      }],
      // she sees it before the others do
      [1.9, (dt, t, first) => {
        if (first) {
          K.stand(girl, 'side', -1);
          K.stand(z, 'side', -1);
          K.stand(uni, null, -1);
        }
        if (K.at(0.5, t, dt)) {
          uni.hopV = 3.2;
          sfx.squeak?.();
          confetti(uni.x - 0.2, 1.4, uni.z + 0.1, ['#f4a6c4', '#f8dde4'], 4, S.heartGeo, 0.8);
        }
        if (K.at(1.2, t, dt)) uni.hopV = 2.6;
      }],
      [null, dt => {
        if (uni.hop < 0.02 && uni.x > x + 2) uni.hopV = 1.7;
        return K.go(uni, x + 1.35, y + 0.45, dt, 3.6);
      }],
      [2.4, (dt, t, first) => {
        if (first) K.stand(uni, null, -1);
        // (nose against it: it smells of leaves)
        uni.lean = 0.12 * soft(0.3, 0.8, t) - 0.12 * soft(1.4, 1.7, t);
        if (K.at(0.9, t, dt)) sfx.rustle();
        if (K.at(1.6, t, dt)) K.stand(uni, null, 1);
      }],
      [null, (dt, t, first) => {
        if (first) sfx.sigh?.();
        uni.lean = -0.08 * soft(0, 0.5, t);
        return t > 0.5 && K.go(girl, x + 2.35, y + 0.5, dt, 2);
      }],
      // a cheek against the baby's; and then it is funny
      [2.6, (dt, t, first) => {
        if (first) K.stand(girl, 'side', -1);
        girl.lean = 0.12 * soft(0, 0.5, t) - 0.12 * soft(1.5, 1.9, t);
        uni.lean = -0.08 * soft(1.4, 0.9, t);
        if (K.at(0.7, t, dt)) confetti(uni.x + 0.4, 1.3, uni.z + 0.1, ['#f4a6c4', '#f8dde4'], 4, S.heartGeo, 0.8);
        if (K.at(1.8, t, dt)) {
          sfx.giggle();
          uni.hopV = 2.6;
          girl.hopV = 1.6;
          z.hopV = 1.8;
        }
      }]
    ], () => {
      girl.lean = uni.lean = 0;
      goOn();
    });
  };

  /* ---------------- the guard, who sleeps on his feet, and the wrong door ---------------- */
  const man = K.folk('wacht', guard, { bob: 0 });
  K.put(man, ...GUARD);
  man.face = -1;
  man.snore = 0;
  S.solid({ x: GUARD[0], z: GUARD[1], r: 0.42 });
  const clank = () => {
    // his visor drops shut. He sleeps on
    man.shut = 1.7;
    sfx.click();
    sfx.thud(0.5);
  };
  man.onTap = clank;
  /** what stands between her and us, further off than she can see, is in the mist like all the rest: not a white shape before her feet */
  const stepBehind = () => {
    const far = (x, z) => I.stage === 'mist' && z > girl.z + 1.4 && Math.hypot(x - girl.x, (z - girl.z) * 1.12) > cloud.clear * 0.94;
    for (const t of L.trees) t.m.g.visible = !far(t.x, t.z);
    hut.g.visible = !far(hut.x, hut.z);
    man.g.visible = !far(man.x, man.z);
    for (const f of rabbits) f.g.visible = !far(f.x, f.z);
  };
  const stepGuard = dt => {
    if (Math.hypot(girl.x - man.x, girl.z - man.z) > 14 || I.stage === 'wei') return;
    const was = man.snore;
    man.snore = (man.snore + dt) % 3.4;
    const k = man.snore / 3.4;
    if (was < 1.5 && man.snore >= 1.5) sfx.snore();
    man.shut = Math.max(0, (man.shut || 0) - dt);
    man.show = man.shut > 0 ? 2 : k > 0.44 && k < 0.8 ? 1 : 0;
    // (over he goes, slowly, and just in time up again)
    man.lean = 0.075 * soft(0, 0.8, k) - 0.105 * soft(0.84, 0.9, k) + 0.03 * soft(0.92, 1, k);
  };
  const wrongDoor = () => {
    const z = K.sis(),
      q = quails[0],
      [x, y] = AT.hut;
    to('film');
    seenHut = true;
    K.play({}, [
      [null, (dt, t, first) => {
        if (first) K.look(x - 0.6, y + 0.9, { span: 11, tall: 8.5, rise: 0.17, ly: 0.7 });
        cloud.clear = Math.min(6.4, cloud.clear + dt * 1.6);
        const all = [K.go(girl, x - 0.62, y + 1.0, dt), K.go(z, x - 1.75, y + 1.25, dt, 2.8), K.go(uni, x - 3.3, y + 1.4, dt, 2.8)];
        return all.every(Boolean);
      }],
      [0.8, (dt, t, first) => {
        if (!first) return;
        K.stand(girl, 'side', 1);
        K.stand(z, 'side', 1);
        K.stand(uni, null, 1);
      }],
      // knock, knock, knock
      [1.5, (dt, t, first) => {
        if (first) girl.poseName = 'duw';
        for (const s of [0.2, 0.55, 0.9]) if (K.at(s, t, dt)) sfx.knock();
        if (K.at(1.2, t, dt)) girl.poseName = null;
      }],
      // open. Up and down it looks at her
      [3.4, (dt, t, first) => {
        if (first) {
          hut.open = true;
          sfx.door(true);
          q.g.visible = true;
          K.put(q, x + 0.05, y + 0.32);
          q.face = -1;
        }
        q.lean = t < 0.7 ? 0 : t < 1.6 ? 0.28 : t < 2.6 ? -0.2 : 0;
        if (K.at(2.7, t, dt)) sfx.cluck();
      }],
      // shut; and down comes the guard's visor. He never woke
      [1.9, (dt, t, first) => {
        if (first) {
          hut.open = false;
          q.g.visible = false;
          sfx.door(false);
          sfx.thud(0.8);
        }
        if (K.at(0.45, t, dt)) clank();
      }],
      [1.8, (dt, t, first) => {
        if (first) {
          sfx.giggle();
          z.hopV = girl.hopV = 1.8;
        }
      }]
    ], goOn);
  };

  /* ---------------- the castle's own door: the music is behind it ---------------- */
  const theDoor = () => {
    const z = K.sis(),
      out = () => drift((R() - 0.5) * 2.2, 1.2 + R() * 1.6, DOORZ + 0.4, (R() - 0.5) * 0.8, 0.45, 0.46);
    to('film');
    away = false;
    knocked = true;
    sending = out;
    K.play({}, [
      [null, (dt, t, first) => {
        if (first) K.look(0, DOORZ + 1.6, { span: 12.5, tall: 9, rise: 0.12, ly: 1.5 });
        cloud.clear = Math.min(8, cloud.clear + dt * 2);
        const all = [K.go(girl, -0.55, DOORZ + 1.1, dt), K.go(z, 0.75, DOORZ + 1.2, dt, 2.8), K.go(uni, -2.3, DOORZ + 1.7, dt, 2.8)];
        return all.every(Boolean);
      }],
      // here it is! One listens, and one cannot keep her feet still
      [4.4, (dt, t, first) => {
        if (first) {
          K.stand(girl, 'back');
          K.stand(z, 'back');
          K.stand(uni, null, 1);
        }
        if (t > 1.2 && K.every(BEAT * 3, t, dt)) (Math.floor(t / (BEAT * 3)) % 2 ? z : uni).hopV = 1.7;
      }],
      [1.4, (dt, t, first) => {
        if (first) {
          K.stand(girl, 'side', 1);
          K.stand(z, 'side', -1);
          girl.poseName = 'duw';
        }
        for (const s of [0.25, 0.6, 0.95]) if (K.at(s, t, dt)) sfx.knock();
        if (K.at(1.1, t, dt)) {
          hushed();
          for (const n of notes) if (n.on) n.down = 0.2;
        }
      }],
      // quiet, all at once
      [2.2, (dt, t, first) => {
        if (first) girl.poseName = null;
        if (K.at(1, t, dt)) K.stand(uni, null, -1);
      }],
      // and off it goes again
      [2.4, (dt, t, first) => {
        if (first) strikeUp(0);
        if (K.at(0.7, t, dt)) {
          sfx.giggle();
          girl.hopV = z.hopV = 1.8;
        }
      }]
    ], goOn);
  };

  /* ---------------- through the white, after the music ---------------- */
  let way = 0,
    best = 99,
    opened = 0,
    sending = null;
  const goOn = () => {
    K.lineUp([K.sis(), uni]);
    best = 99;
    idle = 0;
    to('mist');
  };
  const goal = () => WAY[Math.min(way, WAY.length - 1)];
  /** out of the white, from where the music is, towards her and past her */
  const fromAfar = () => {
    if (I.stage === 'film') return;
    if (I.stage === 'wei') return drift(SPOT[0] + (R() - 0.4) * 3, 1.3 + R() * 0.8, SPOT[1] - ROUND - 0.4, (R() - 0.5) * 0.3, 0.75);
    const [gx, gz] = goal(),
      a = Math.atan2(gz - girl.z, gx - girl.x) + (R() - 0.5) * 0.45,
      far = Math.min(Math.hypot(gx - girl.x, gz - girl.z) + 1.4, 4.2),
      v = 0.8;
    drift(girl.x + Math.cos(a) * far, 0.95 + R() * 0.8, girl.z + Math.sin(a) * far, -Math.cos(a) * v, -Math.sin(a) * v, idle > 9 ? 0.6 : 0.5, (far + 1.4) / v);
    if (idle > 9) drift(girl.x + Math.cos(a) * far * 0.7, 1.2 + R() * 0.7, girl.z + Math.sin(a) * far * 0.7, -Math.cos(a) * v, -Math.sin(a) * v, 0.5);
  };
  sending = fromAfar;

  return {
    arrive,
    /** a start on the way: she has been in and out of the white already */
    begin() {
      tries = 1;
      opened = 1;
      strikeUp(0.6);
      goOn();
    },
    info: () => ({ tries, way, seenGreen, seenHut, knocked, idle: +idle.toFixed(1), notes: notes.filter(n => n.on).length, up: rabbits.filter(f => f.up >= 0).length }),
    /** also while a film goes on */
    always(dt) {
      // (from the landing on the island's own tune is still, or nobody hears where the music comes from)
      window.musicSoft = I.P.at === 'vlieg' ? 1 : 0;
      stepVeil(dt);
      stepNotes(dt);
      stepRabbits(dt);
      stepGuard(dt);
      stepBehind();
      stepMusic(dt, () => sending());
    },
    /** the clapped-shut part of the island: nothing of this is left */
    settle() {
      hushed();
      window.musicSoft = 1;
      for (const f of [...rabbits, man]) f.g.visible = false;
    },
    step(dt) {
      if (S.playing()) return;
      const z = K.sis();
      if (I.stage === 'wei') {
        cloud.her = middle();
        cloud.win = WINDOW;
        idle = girl.walking ? 0 : idle + dt;
        const far = Math.hypot(girl.x - SPOT[0], girl.z - SPOT[1]),
          side = girl.x > 0.6 ? -1.15 : 1.15;
        if (idle > 22) {
          // (she stands about: her sister runs to the edge of the white and points at it)
          if (K.go(z, SPOT[0] + 1.1, SPOT[1] - ROUND + 0.9, dt, 3)) {
            if (z.poseName !== 'wijs') {
              K.stand(z, 'side', 1);
              z.poseName = 'wijs';
              z.hopV = 2.4;
              sfx.giggle();
            }
          }
        } else {
          z.poseName = null;
          const d = Math.hypot(z.x - girl.x - side, z.z - girl.z - 0.25);
          if (d > (z.follows ? 0.1 : 0.8)) z.follows = !run(z, girl.x + side, girl.z + 0.25, dt, 3);
          else K.walks(z, false);
        }
        if (far > ROUND + 0.25) {
          z.poseName = null;
          if (!tries) ghost();
          else {
            if (!past('mist')) reach('mist');
            opened = 0;
            goOn();
          }
        }
        return;
      }
      // through the white: it opens round her, softly
      uni.busy = true;
      opened = Math.min(1, opened + dt / 1.8);
      const m = middle(),
        k = soft(0, 1, opened),
        [wx, wz] = S.at([girl.x, girl.z]);
      cloud.her = opened < 1 ? [mix(m[0], wx, k), 0.6, mix(m[2], wz, k)] : null;
      // (what is near her is clear anyway, so here it need not part before the camera as well)
      cloud.win = WINDOW.map(v => v ** (1 - k) * 9 ** k);
      // (it opens by itself, but it closes only behind her own steps: mist that comes nearer while she stands still is creepy)
      const gone = Math.hypot(girl.x - trod[0], girl.z - trod[1]);
      trod = [girl.x, girl.z];
      if (cloud.clear < 4.8) cloud.clear += (4.8 - cloud.clear) * Math.min(1, dt * 1.2);
      else cloud.clear = Math.max(4.8, cloud.clear - Math.min(gone, 1) * 0.6);
      // along the music's way: the next bit as soon as she is near, or nearer to the one after it
      while (way < WAY.length - 1) {
        const [ax, az] = WAY[way],
          [bx, bz] = WAY[way + 1],
          d = Math.hypot(ax - girl.x, az - girl.z);
        if (d > 1.5 && Math.hypot(bx - girl.x, bz - girl.z) > Math.hypot(bx - ax, bz - az) - 0.3) break;
        way++;
        best = 99;
      }
      const [gx, gz] = goal(),
        d = Math.hypot(gx - girl.x, gz - girl.z);
      // (idle: how long she has not come nearer)
      if (d < best - 0.5) {
        best = d;
        idle = 0;
      } else idle += dt;
      const doorNear = Math.hypot(girl.x, girl.z - DOORZ) < 4.6;
      if (knocked && doorNear) idle = 0;
      if (!doorNear) sending = fromAfar;
      if (idle > 22) {
        // her sister goes in front, and looks round for them
        const px = girl.x + ((gx - girl.x) / d) * Math.min(d, 2),
          pz = girl.z + ((gz - girl.z) / d) * Math.min(d, 2);
        if (Math.hypot(px - z.x, pz - z.z) > 0.5) K.go(z, px, pz, dt, 3);
        else K.stand(z, 'side', girl.x > z.x ? 1 : -1);
        K.row([[uni, 1.6]], dt);
      } else K.row([[z, 1.05], [uni, 2.2]], dt);
      if (!seenGreen && Math.hypot(girl.x - AT.green[0], girl.z - AT.green[1]) < 4.3) greenOne();
      else if (!seenHut && Math.hypot(girl.x - AT.hut[0], girl.z - AT.hut[1]) < 3.1) wrongDoor();
      else if (girl.z < DOORZ + 3.2 && Math.abs(girl.x) < 5) {
        if (away) theDoor();
      } else if (Math.hypot(girl.x, girl.z - DOORZ) > 7) away = true;
    }
  };
}
