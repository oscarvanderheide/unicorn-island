// The fortune teller's islet: a scrap of evening where the moon sleeps by day. Soft and a little secret, never dark.
//   the twilight   falls as she comes over the footbridge, and stays behind when she goes back
//   the moon       hangs asleep over the little pines, a nightcap on its horn. A tap: one eye opens, it swings on its thread;
//                  a tap while it looks: a big yawn. When it is really night it is not there: it is up in the sky, at work
//   the stones     five stepping stones, a new moon at the bridge and a full one at her door. Each lights up under her feet
//                  with a note of its own and goes out slowly. All five alight at once: the moon wakes, and stars come down
//   the mist       a few torn strips of thin paper on the water round the shore
import { THREE, paper, slab, blob, card, circlePts, whiteEdge, PAPER, paperBump, clamp, lazyTex } from './kit.js';
import { cutout, E, S as SM, P as CUT, piece, ink, line } from './cut.js';

const smooth = k => {
  k = clamp(k, 0, 1);
  return k * k * (3 - 2 * k);
};
const ring = (cx, cy, r, a0, a1, n) =>
  [...Array(n + 1)].map((_, i) => {
    const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  });

/** frames: 0 asleep, 1 one eye open, 2 a yawn, 3 awake and glad */
const MOON = {
  w: 220,
  h: 230,
  draw(g, f) {
    piece(g, '#F3DC94', CUT([...ring(100, 124, 90, -64, -337, 44), ...ring(140, 109, 66, 49, 269, 32)]));
    // a paler inner rim, a second sheet of paper on the first
    ink(g, '#FAEBB9', CUT([...ring(100, 124, 80, -76, -322, 40), ...ring(134, 112, 68, 62, 262, 32)]));
    ink(g, 'rgba(240,130,140,.4)', E(32, 140, 9, 6));
    ink(g, 'rgba(240,130,140,.4)', E(66, 156, 8, 6));
    const eye = (x, y, open) => {
      if (open) {
        ink(g, '#4B3D3D', E(x, y, 5, 6.5));
        ink(g, '#fff', E(x + 1.6, y - 2.4, 1.8, 1.8));
      } else line(g, '#4B3D3D', 3.4, ring(x, y - 2, 7, 160, 20, 7));
    };
    eye(34, 122, f === 1 || f === 3);
    eye(60, 130, f === 3);
    if (f === 2) ink(g, '#A2555F', E(44, 156, 8, 11));
    else line(g, '#4B3D3D', 3, ring(45, f === 3 ? 143 : 146, f === 3 ? 9 : 5, 170, 20, 7));
    // the nightcap on its upper horn, its tip hanging over
    piece(
      g,
      '#6C7FC0',
      SM([
        [92, 46],
        [104, 18],
        [136, 8],
        [170, 26],
        [184, 60],
        [168, 50],
        [150, 48],
        [122, 62]
      ])
    );
    piece(
      g,
      '#F4ECDC',
      SM([
        [86, 44],
        [96, 38],
        [126, 56],
        [122, 68],
        [110, 66]
      ]),
      0.6
    );
    piece(g, '#F4ECDC', E(184, 66, 11, 11), 0.6);
  }
};

const NOTES = [523.25, 587.33, 659.25, 783.99, 1046.5];
/** the golden part of moon `i` of 5: a thin sickle, a half, ... the whole round */
function phase(i, r) {
  if (i === 4) return circlePts(r, 41, 26);
  const n = 14,
    bulge = [-0.62, -0.05, 0.4, 0.75][i],
    out = [];
  for (let k = 0; k <= n; k++) {
    const a = -Math.PI / 2 + (Math.PI * k) / n;
    out.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  for (let k = n - 1; k > 0; k--) {
    const a = -Math.PI / 2 + (Math.PI * k) / n;
    out.push([-Math.cos(a) * r * bulge, Math.sin(a) * r]);
  }
  return out;
}

/** o: { y (the lawn), stones: [[x, z] x 5], moon: [x, y, z], mist: [[x, z, wide], ...], bridge: [x where the evening
 *  begins, x where it is all there] } */
export function fortuneIsle(S, o) {
  const { girl, sfx } = S;
  /* the moon on its thread */
  const mats = [0, 1, 2, 3].map(f => {
    const map = lazyTex(() => cutout(MOON.w, MOON.h, g => MOON.draw(g, f), PAPER, 2, 5));
    map.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshStandardMaterial({
      map,
      alphaTest: 0.5,
      side: THREE.DoubleSide,
      roughness: 0.9,
      bumpMap: paperBump,
      bumpScale: 0.6,
      emissive: '#ffe9a8',
      emissiveMap: map,
      emissiveIntensity: 0.4
    });
  });
  const TALL = 1.75,
    hang = new THREE.Group(),
    face = new THREE.Mesh(new THREE.PlaneGeometry((TALL * MOON.w) / MOON.h, TALL), mats[0]),
    thread = new THREE.Mesh(new THREE.BoxGeometry(0.018, 14, 0.018), paper('#efe8dc'));
  hang.userData.live = true;
  hang.userData.walkIn = true;
  // (it swings from high up its thread: the group's middle is up there)
  const ARM = 5;
  hang.position.set(o.moon[0], o.moon[1] + ARM, o.moon[2]);
  face.position.y = -ARM;
  thread.position.y = -ARM + TALL * 0.44 + 7;
  hang.add(thread, face);
  S.root.add(hang);
  let look = 0, // seconds it stays awake
    yawn = 0,
    swing = 0,
    glad = 0,
    taps = 0;
  S.tap(
    face,
    () => {
      taps++;
      swing = 1;
      if (look > 0 && !yawn && !glad) {
        yawn = 1.7;
        look = 0;
        sfx.hum(1.5);
      } else if (!yawn && !glad) {
        look = 3.2;
        sfx.note(392);
      }
    },
    'slaapmaan'
  );

  /* the stones, from the new moon to the full one */
  const stones = o.stones.map(([x, z], i) => {
    const g = new THREE.Group(),
      base = paper('#76739f').clone(),
      gold = paper('#b9a77c').clone();
    g.userData.live = true;
    g.userData.walkIn = true;
    g.position.set(x, 0, z);
    g.add(slab(circlePts(0.33, 300 + i, 18), o.y + 0.02, 0.02, base, whiteEdge));
    g.add(slab(phase(i, 0.22), o.y + 0.032, 0.012, gold, gold));
    base.emissive.set('#8f86e0');
    gold.emissive.set('#ffd873');
    base.emissiveIntensity = gold.emissiveIntensity = 0;
    S.root.add(g);
    return { x, z, base, gold, lit: 0, on: false };
  });
  const DIM = new THREE.Color('#b9a77c'),
    BRIGHT = new THREE.Color('#ffe08a');
  let told = false, // (all five have been alight: once, until one goes out)
    rounds = 0;

  /* the mist: two thin sheets to a strip */
  const wisps = (o.mist || []).map(([x, z, w], i) => {
    const g = new THREE.Group();
    g.userData.live = true;
    g.userData.walkIn = true;
    for (const [k, c, dy, a] of [
      [1, '#e2dcf5', 0, 0.45],
      [0.66, '#faf8ff', -0.05, 0.55]
    ]) {
      const n = 9,
        top = [...Array(n * 3 + 1)].map((_, j) => {
          const u = j / (n * 3);
          return [
            (u - 0.5) * w * k,
            Math.sin(Math.PI * u) * 0.34 * k + Math.abs(Math.sin(u * n * 0.62 * Math.PI + i)) * 0.13 * Math.sin(Math.PI * u)
          ];
        }),
        m = card(
          [...top, ...top.slice(1, -1).reverse().map(([px, py]) => [px, -py * 0.28])].reverse(),
          0.015,
          new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: a, depthWrite: false, roughness: 1 })
        );
      m.castShadow = m.receiveShadow = false;
      m.position.set(k < 1 ? 0.22 * (i % 2 ? 1 : -1) : 0, dy, k < 1 ? 0.05 : 0);
      g.add(m);
    }
    g.position.set(x, -0.42, z);
    S.root.add(g);
    return { g, x, i };
  });

  return {
    state: () => ({
      frame: mats.indexOf(face.material),
      taps,
      rounds,
      lit: stones.map(s => +s.lit.toFixed(2)),
      moonY: hang.position.y - ARM
    }),
    step({ dt, time, eve }) {
      const [gx, gz] = [girl.x - S.at([0, 0])[0], girl.z - S.at([0, 0])[1]],
        here = S.where() === 'dorp';
      // the evening: by where she is on the bridge, and only down here (from the air the islet is a day like the rest)
      if (here && gx < o.bridge[0] && gz > -3 && gz < 12)
        S.twilight(smooth((o.bridge[0] - gx) / (o.bridge[0] - o.bridge[1])) * smooth((4.5 - girl.y) / 2.5));
      // the moon goes up when it is night, and comes down to bed in the morning
      hang.position.y = o.moon[1] + ARM + smooth(eve) * 16;
      hang.visible = eve < 0.98;
      look = Math.max(0, look - dt);
      yawn = Math.max(0, yawn - dt);
      glad = Math.max(0, glad - dt);
      swing *= Math.exp(-dt * 0.7);
      hang.rotation.z = Math.sin(time * 0.7) * 0.008 + Math.sin(time * 2.6) * 0.075 * swing;
      const frame = glad ? 3 : yawn ? 2 : look ? 1 : 0;
      if (face.material !== mats[frame]) face.material = mats[frame];
      mats[frame].emissiveIntensity = 0.4 + (glad ? 0.3 : 0) + Math.sin(time * 1.3) * 0.05;
      // the stones
      for (const [i, s] of stones.entries()) {
        const on = here && girl.y < o.y + 0.3 && Math.hypot(gx - s.x, gz - s.z) < 0.42;
        if (on && !s.on) {
          sfx.note(NOTES[i]);
          const [wx, wz] = S.at([s.x, s.z]);
          S.confetti(wx, o.y + 0.12, wz + 0.1, ['#f2c65c', '#fbf5ea', '#bba6ea'], 4, S.starGeo, 1.5);
        }
        s.on = on;
        // (it goes out slowly, in nine seconds: time enough to step on all five. Walking straight to the door misses some)
        s.lit = on ? Math.min(1, s.lit + dt * 7) : Math.max(0, s.lit - dt / 9);
        const k = Math.min(1, s.lit * 1.6);
        s.gold.color.copy(DIM).lerp(BRIGHT, k);
        s.gold.emissiveIntensity = k * 1.1;
        s.base.emissiveIntensity = k * 0.45;
      }
      const all = stones.every(s => s.lit > 0);
      if (all && !told) {
        told = true;
        rounds++;
        if (eve < 0.5) {
          glad = 4;
          yawn = look = 0;
          swing = 0.8;
        }
        sfx.chime();
        for (let k = 0; k < 7; k++) {
          const [wx, wz] = S.at([o.stones[2][0] - 2.4 + k * 0.75, o.stones[2][1] - 0.2 + (k % 3) * 0.3]);
          S.confetti(wx, o.y + 2.9 + (k % 2) * 0.5, wz, ['#ffe9a8', '#fff6d8', '#e6dcff'], 2, S.starGeo, 0.5, true);
        }
      } else if (!all) told = false;
      for (const w of wisps) w.g.position.x = w.x + Math.sin(time * 0.16 + w.i * 1.9) * 0.7;
    }
  };
}

/** the darker moss under the grove, cut from a sheet of its own */
export const mossPatch = (S, x, z, rx, rz, y, mat) => {
  const m = slab(blob(x, z, rx, rz, 417, 44, 0.09), y + 0.012, 0.012, mat, mat);
  S.root.add(m);
  return m;
};
