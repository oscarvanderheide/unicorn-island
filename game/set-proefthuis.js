// The end of it (?set=proef&deel=thuis): asleep on their backs over the sea, the islands' lights going out one by one; mama and the
// baby bring them to bed and go out quietly; the dream, with an egg in a cave and a foal of quite another colour; and the morning,
// with their own baby in the pen, and over the fence a head that nobody knows yet. She can play on there.
import { THREE, blob, slab, paper, edgeMat, whiteEdge } from './kit.js';
import { partCard } from './cardfield.js';
import { kit, soft, mix, clamp } from './proef-kit.js';
import { band, V, hz } from './proef-band.js';
import { babySpec, grownPose } from './figures.js';
import { eggShell } from './hatchegg.js';
import { cardField } from './cardfield.js';
import { moon } from './proef-cards3.js';
import * as R4 from './proef-cards4.js';
import * as D from './proef-cards6.js';

// (the one in the dream: a coat that no round of the game has)
const NEW = {
    body: '#A6C6F2',
    shade: '#83A9E0',
    pink: '#F6D06B',
    lilac: '#FFFDF8',
    mint: '#F39A86',
    horn: '#FFF1B8',
    horn2: '#E3BE5E',
    hoof: '#6786C8',
    hoof2: '#5472B2',
    muzzle: '#DDE9FB',
    mark: 'stars',
    markCol: '#F6D06B'
  },
  // (where the hat sits on its head, facing right)
  HAT = [0.36, -0.9],
  ROOMX = 90,
  GARDEN = 180;
const LULL = [76, 0, 79, 0, 72, 0, 0, 0, 74, 0, 76, 0, 72, 0, 0, 0, 72, 0, 74, 0, 69, 0, 0, 0, 71, 0, 72, 0, 67, 0, 0, 0],
  SUN = [72, 0, 76, 79, 0, 76, 0, 0, 77, 0, 81, 79, 0, 76, 0, 0, 74, 0, 77, 81, 0, 79, 0, 77, 76, 0, 74, 0, 72, 0, 0, 0];
const PLAYERS = {
  doos(s, t, v, o) {
    if (s % 2 === 0 && LULL[s / 2]) V.bell(hz(LULL[s / 2]), t, 0.7 * v, o);
    if (s % 16 === 0) V.chord([[48, 55, 64], [45, 52, 60], [41, 48, 57], [43, 50, 59]][s >> 4].map(hz), t, 2.4, 0.45 * v, o);
  },
  dag(s, t, v, o) {
    if (s % 2 === 0 && SUN[s / 2]) V.pluck(hz(SUN[s / 2]), t, 0.5, 0.9 * v, o);
    if (s % 8 === 0) V.pluck(hz([48, 55, 53, 57, 50, 55, 48, 52][s >> 3]), t, 0.9, 0.7 * v, o);
  }
};
const egg = k => ({ w: 124, h: 150, draw: g => eggShell(g, NEW, k) });

export default {
  name: 'proefthuis',
  build(S) {
    const { girl, uni, sfx, confetti, root } = S,
      K = kit(S),
      mama = S.mama(),
      B = band(PLAYERS, { bpm: 76, bars: 4 }),
      far = ['daar', 'kamer', 'tuin', 'droom'].indexOf(new URLSearchParams(location.search).get('vanaf'));
    S.floor(0, [[-60, -12], [240, -12], [240, 12], [-60, 12]]);
    const put = (spec, tall, x, y, z, o = {}) => {
      const m = partCard(spec, tall, o.res || 1.6);
      m.position.set(x, y, z);
      m.userData.live = m.userData.walkIn = true;
      if (o.shadow === false) m.castShadow = false;
      (o.to || root).add(m);
      return m;
    };
    let soften = null;
    const glow = (x, y, z, size, color, k = 0.5) => {
      if (!soften) {
        const c = document.createElement('canvas');
        c.width = c.height = 64;
        const g = c.getContext('2d'),
          q = g.createRadialGradient(32, 32, 1, 32, 32, 32);
        q.addColorStop(0, 'rgba(255,255,255,1)');
        q.addColorStop(0.3, 'rgba(255,255,255,.4)');
        q.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = q;
        g.fillRect(0, 0, 64, 64);
        soften = new THREE.CanvasTexture(c);
      }
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: soften, color, transparent: true, opacity: k, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
      s.position.set(x, y, z);
      s.scale.setScalar(size);
      s.userData.live = true;
      s.raycast = () => {};
      root.add(s);
      return s;
    };
    const plainSky = (x, z, w, h, y, stops) => {
      const c = document.createElement('canvas');
      c.width = 8;
      c.height = 256;
      const g = c.getContext('2d'),
        q = g.createLinearGradient(0, 256, 0, 0);
      for (const [k, col] of stops) q.addColorStop(k, col);
      g.fillStyle = q;
      g.fillRect(0, 0, 8, 256);
      const map = new THREE.CanvasTexture(c);
      map.colorSpace = THREE.SRGBColorSpace;
      const mat = new THREE.MeshBasicMaterial({ map, fog: false });
      mat.toneMapped = false;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
      m.position.set(x, y, z);
      m.userData.live = true;
      m.raycast = () => {};
      root.add(m);
      return m;
    };
    const flat = m =>
      m.traverse(o => {
        if (o.material) o.material = new THREE.MeshBasicMaterial({ map: o.material.map, alphaTest: 0.5, side: THREE.DoubleSide, fog: false });
      });
    const starsAt = (x, z, w, h, y0, n) => {
      const p = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) p.set([x + (((i * 37) % 263) / 263 - 0.5) * w, y0 + (((i * 61) % 197) / 197) * h, z], i * 3);
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(p, 3));
      const o = new THREE.Points(g, new THREE.PointsMaterial({ color: '#fbf5ea', size: 0.13, transparent: true, opacity: 0.85, fog: false }));
      o.raycast = () => {};
      root.add(o);
      return o;
    };

    /* ---------------- 1. over the sea ---------------- */
    const NIGHT = [[0, '#4b5a9c'], [0.25, '#35437f'], [0.6, '#232f66'], [1, '#18204a']];
    plainSky(6, -15, 96, 30, 11, NIGHT);
    starsAt(6, -14.6, 80, 22, 3, 240);
    flat(put(moon, 3.2, 14, 8.2, -14, { shadow: false }));
    const seas = [[-6.8, '#33447F', '#4A5C9A', 1.2], [-3.4, '#3A4D8C', '#5669A8', 1.05], [0.8, '#43589A', '#6B7FBE', 0.9]].map(([z, c, c2, k], i) => put(R4.wave(26, c, c2), 1.75 * k * (52 / 45.5), 6, -1.45, z, { res: 1, shadow: false }) && { z, i });
    void seas;
    // the islands far below: small, each with its lights
    const isles = [
      [-10, [[R4.pine(0), 1.3, -1.1], [R4.pine(1), 1.6, 0], [R4.pine(2), 1.2, 1]], '#5C8F6C'],
      [-3, [[R4.house('#D8ECD0', '#C9677C', 0), 1, -0.9], [R4.clockHouse, 1.7, 0.2], [R4.house('#F2D0D8', '#7F9BC8', 1), 1, 1.2]], '#7FA36B'],
      [4, [[R4.barn, 1.3, -0.4], [R4.hay, 0.6, 1.1]], '#8FB06A'],
      [11, [[R4.lighthouse, 1.9, -0.4], [R4.palm, 1.2, 0.8]], '#E6CF9C'],
      [18, [[R4.tent('#E9849F', '#FCF1E4'), 1.3, -0.8], [R4.tent('#7FB8D8', '#FCF1E4'), 1.1, 0.8]], '#E3A9BC']
    ].map(([x, cards, c], i) => {
      const g = slab(blob(x, -4.6, 2.7, 0.9, 9 + i, 36, 0.05), 0.42, 0.5, paper(c), edgeMat);
      g.castShadow = false;
      root.add(g);
      cards.forEach(([d, h, dx]) => put(d, h * 1.25, x + dx * 1.15, 0.42, -4.7 + Math.abs(dx) * 0.05, { shadow: false }));
      return { x, lights: [[-0.8, 0.5], [0.2, 0.75], [1.0, 0.45]].map(([dx, y]) => glow(x + dx, y + 0.5, -4.2, 1.3, '#ffcf80', 0.7)), out: false };
    });
    const clouds1 = [0, 1, 2, 3, 4].map(i => put(R4.cloud(i), 1.5 + (i % 3) * 0.4, -14 + i * 9, 6.5 + (i % 2) * 1.6, -9 + (i % 3), { shadow: false }));

    /* ---------------- 2. the room ---------------- */
    const RW = 18,
      BZ = -2.35,
      wood = paper('#CDA578');
    plainSky(ROOMX, -9, 26, 14, 4, NIGHT);
    starsAt(ROOMX, -8.8, 9, 5, 2, 46);
    flat(put(moon, 1.0, ROOMX + 0.9, 2.3, -8.6, { shadow: false }));
    root.add(slab([[ROOMX - RW / 2, -3.1], [ROOMX + RW / 2, -3.1], [ROOMX + RW / 2, 3.2], [ROOMX - RW / 2, 3.2]], 0.01, 0.3, wood, whiteEdge));
    root.add(slab(blob(ROOMX, -0.1, 2.5, 1.05, 301, 40, 0.03), 0.03, 0.02, paper('#E8B7C4'), whiteEdge));
    root.add(slab(blob(ROOMX, -0.1, 1.8, 0.7, 302, 36, 0.03), 0.045, 0.02, paper('#F6E3CF'), whiteEdge));
    put(D.wall, 6, ROOMX, 0, -3.05, { shadow: false, res: 2 });
    for (const s of [-1, 1]) put(D.curtain(s), 3.4, ROOMX + s * 1.72, 0.95, -2.96, { shadow: false });
    put(D.picture, 1.15, ROOMX - 4.6, 2.5, -2.98, { shadow: false });
    const BX = 3.1,
      beds = [-1, 1].map(s => put(D.bed(s), 1.72, ROOMX + s * BX, 0, BZ + 0.16)),
      lampOff = put(D.table(false), 1.9, ROOMX - 0.95, 0, -2.7),
      lampOn = put(D.table(true), 1.9, ROOMX - 0.95, 0, -2.7);
    void beds;
    // whoever walks by outside in the moonlight
    const passers = [put({ ...babySpec(0), draw: g => babySpec(0).draw(g, 0) }, 0.62, ROOMX, 1.5, -4.2, { shadow: false }), null];
    passers[0].visible = false;

    /* ---------------- 3. the dream ---------------- */
    const dream = new THREE.Group();
    dream.position.set(ROOMX, 3.1, 0.1);
    dream.userData.live = true;
    dream.visible = false;
    root.add(dream);
    const inD = (spec, tall, x, y, z) => {
      const m = put(spec, tall, x, y, z, { to: dream, shadow: false, res: 2 });
      flat(m);
      return m;
    };
    inD(D.dreamCloud, 5.0, 0, -2.5, 0);
    const eggs = [0, 1].map(k => inD(egg(k), 1.15, 0, -1.45, 0.08)),
      foalSpec = babySpec(NEW),
      foals = [0, 1, 2, 3].map(f => inD({ w: foalSpec.w, h: foalSpec.h, draw: g => (f < 3 ? foalSpec.draw(g, f) : foalSpec.front(g, 0)) }, 1.45, 0, -1.5, 0.1)),
      halves = [0, 1].map(k => inD({ w: 124, h: 150, draw: g => {
        g.save();
        g.beginPath();
        const zig = [[0, 74], [22, 86], [42, 66], [62, 88], [82, 66], [102, 86], [124, 72]];
        zig.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
        k ? (g.lineTo(124, 0), g.lineTo(0, 0)) : (g.lineTo(124, 150), g.lineTo(0, 150));
        g.closePath();
        g.clip();
        eggShell(g, NEW, 0);
        g.restore();
      } }, 1.15, 0, -1.45, k ? 0.14 : 0.13)),
      puffs = [-1, 1].flatMap(s => [0, 1, 2].map(i => {
        const m = put(D.puff, 0.5 - i * 0.12, ROOMX + s * (2.4 + i * 0.36), 1.95 - i * 0.32, 0.1, { shadow: false });
        flat(m);
        m.visible = false;
        return m;
      })),
      halo = (() => {
        const g = glow(0, 0, 0, 1, '#fff', 0),
          m = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.6), new THREE.MeshBasicMaterial({ map: soften, color: '#ffe2a0', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
        g.visible = false;
        m.position.set(0, -0.9, 0.05);
        m.raycast = () => {};
        dream.add(m);
        return m;
      })(),
      sparks = Array.from({ length: 12 }, (_, i) => glow(ROOMX, 2, 0.4, 0.42, ['#FCF3CF', '#F6D06B', '#9CC2FF'][i % 3], 0));
    let sparkT = 9;

    /* ---------------- 4. the garden, in the morning ---------------- */
    const G0 = GARDEN;
    plainSky(G0, -16, 90, 26, 9, [[0, '#f7e9d2'], [0.3, '#cfe6f0'], [1, '#9fcbe8']]);
    const sun = put(D.sunCard, 2.6, G0 - 0.6, 5.0, -14.5, { shadow: false });
    flat(sun);
    root.add(slab(blob(G0, 0, 26, 11, 71, 60, 0.02), 0, 0.4, paper('#93BE78'), edgeMat));
    put(D.hillStrip('#A9CFA0', 3), 4.6, G0, -0.6, -12.5, { shadow: false });
    put(D.hillStrip('#9CC68E', 8), 3.2, G0 + 5, -0.6, -11.4, { shadow: false });
    put(D.home, 6.2, G0 - 6.6, 0, -4.6);
    root.add(slab([[G0 - 7.5, -4.4], [G0 - 5.7, -4.4], [G0 - 5.0, -2.4], [G0 - 1.4, -1.6], [G0 + 2.6, -1.5], [G0 + 2.5, -0.5], [G0 - 1.6, -0.5], [G0 - 6.2, -1.4]], 0.02, 0.02, paper('#E6D3AE'), whiteEdge));
    // the pen: a fence behind and one at the side; open towards us
    const FX = [G0 + 0.4, G0 + 9.6],
      FZ = -3.9;
    put(D.fence(14), 1.2, (FX[0] + FX[1]) / 2, 0, FZ, {});
    put(D.fence(15), 0.6, G0 + 7.2, 0, -0.75, {});
    S.wall(G0 + 7.2, -0.75, 2.4, 0.14);
    put(D.appleTree, 5.2, G0 + 10.8, 0, -4.6);
    put(D.appleTree, 4.6, G0 - 12.6, 0, -4.2);
    S.solid({ x: G0 + 10.8, z: -4.5, r: 0.5 });
    S.wall((FX[0] + FX[1]) / 2, FZ, 4.7, 0.2);
    S.wall(G0 - 6.6, -4.7, 3.2, 0.4);
    const F = cardField(S, {
      daisy: { w: 48, h: 50, size: 0.4, n: 2, draw: (g, v) => {
        for (const [x, y] of v ? [[15, 20], [33, 26]] : [[24, 18]]) {
          g.strokeStyle = '#6FA35A';
          g.lineWidth = 4;
          g.beginPath();
          g.moveTo(x, y);
          g.lineTo(24, 47);
          g.stroke();
          g.fillStyle = '#FCF8F1';
          for (let i = 0; i < 7; i++) {
            g.beginPath();
            g.arc(x + Math.cos(i * 0.9) * 8, y + Math.sin(i * 0.9) * 8, 5.4, 0, 7);
            g.fill();
          }
          g.fillStyle = '#F2C65C';
          g.beginPath();
          g.arc(x, y, 5.4, 0, 7);
          g.fill();
        }
      } }
    }, null);
    for (const [cx, cz, n] of [[-9.6, -1.8, 8], [1.2, 3.4, 9], [8.8, 2.2, 8]]) for (let i = 0; i < n; i++) F.add('daisy', G0 + cx + Math.cos(i * 2.4) * (0.3 + i * 0.14), 0, cz + Math.sin(i * 2.4) * (0.2 + i * 0.08), { scale: 0.8 + (i % 3) * 0.2 });
    F.build();
    const friends = [1, 2].map((c, i) => {
        const f = K.folk('hok' + c, { ...babySpec(c), size: 0.92 }, { bob: 0, sway: 0 });
        f.g.visible = false;
        K.put(f, G0 + 5.9 + i * 1.5, -1.9 + i * 0.35);
        f.onTap = () => ((f.hopV = 3), sfx.neigh(1.3 + i * 0.2, 0.6));
        return f;
      }),
      head = K.folk('nieuw', { ...babySpec(NEW), size: 1.12 }, { bob: 0, sway: 0 });
    head.g.visible = false;
    head.k = 0;
    head.want = 0;
    head.spot = 0;
    const SPOTS = [4.9, 2.4, 6.9, 1.3];
    head.onTap = () => {
      // peekaboo: down behind the fence, and up again somewhere else
      if (!head.want) return;
      sfx.neigh(1.7, 0.6);
      sfx.giggle();
      confetti(head.x, 1.5, FZ + 0.3, ['#A6C6F2', '#F6D06B', '#FFFDF8'], 12, S.starGeo, 2.4);
      head.want = 0;
      head.again = 1.1;
      head.jumps = (head.jumps || 0) + 1;
    };

    /* ---------------- the film ---------------- */
    const lamp = S.lamp(0, '#ffdca8', 12, 0.9),
      front = S.lamp(1, '#ffe6c8', 16, 0.7),
      pose = p => (mama.act = p ? () => mama.setFrame(grownPose(p), 'side') : null);
    let stage = 'begin',
      night = 1,
      warm = 7,
      dreamK = 0,
      free = false,
      hoof = 0;
    const keep = () => {
      mama.keep = mama.g.visible = mama.busy = true;
    };
    const bedAt = (f, s) => {
      f.x = ROOMX + s * (BX + 0.84 - ((f.spec && f.spec.size) || 1.28));
      f.z = BZ;
      f.y = f.floatY = 0;
      f.lift = 0.98;
      f.lean = (-s * Math.PI) / 2;
      f.poseName = s < 0 ? 'bedL' : 'bedR';
      f.view = 'front';
      f.face = 1;
      f.asleep = true;
    };
    let inBed = false;
    // (the stage gets a sister who is out of doors up out of bed every step: she is laid back after it)
    K.me.stepSister = () => {
      if (inBed) bedAt(K.sis(), 1);
    };
    const awake = () => {
      inBed = false;
      for (const f of [girl, K.sis()]) {
        f.lift = f.lean = 0;
        f.floatY = undefined;
        f.poseName = null;
        f.asleep = f.dozing = false;
        f.view = 'front';
      }
    };
    const LONG = 27;
    const flight = [
      LONG,
      (dt, t, first) => {
        keep();
        const x = mix(-15, 21, t / LONG),
          y = 3.7 + Math.sin(t * 0.7) * 0.3;
        if (first) {
          for (const f of [girl, K.sis()]) f.dozing = true;
          mama.flapping = uni.flapping = true;
          pose(null);
        }
        Object.assign(mama, { x: x - 1.2, z: -0.4, y: 0, floatY: 0, lift: y, view: 'side', face: 1, lean: 0.04 });
        Object.assign(uni, { x: x + 1.5, z: 0.1, y: 0, floatY: 0, lift: y - 0.7 + Math.sin(t * 1.1) * 0.2, view: 'side', face: 1, lean: 0.04 });
        K.mount(girl, uni, 1);
        K.mount(K.sis(), mama, 1);
        for (const f of [girl, K.sis()]) {
          f.asleep = true;
          f.lean = 0.24 + Math.sin(t * 0.9) * 0.03;
        }
        for (const q of isles) {
          // its lights go out, one after the other, as they come over
          q.lights.forEach((l, i) => {
            const k = 1 - soft(q.x - 1.5 + i * 1.2, q.x - 0.7 + i * 1.2, x);
            l.material.opacity = 0.7 * k;
            if (k < 0.5 && !l.off) ((l.off = true), sfx.note(hz([79, 76, 72][i]), 0.25));
          });
        }
        clouds1.forEach((c, i) => (c.position.x -= dt * (0.15 + i * 0.03)));
        if (K.every(0.9, t, dt)) confetti(x - 2.4, y + 0.7, -0.4, ['#fbf7ee', '#e2d8f4', '#f2c65c'], 3, S.starGeo, 0.8);
        lamp.position.set(x, y + 2.2, 4);
        lamp.intensity = 5;
        K.look(x + 0.6, 0, { span: 14.5, tall: 7.4, rise: 0.05, ly: 3.0, dof: 0.05, range: 8, haze: 0 });
      }
    ];
    const near = { span: 9.6, tall: 5, rise: 0.12, ly: 1.12, dof: 0.05, range: 7, haze: 0 };
    const room = { span: 14.5, tall: 6.4, rise: 0.12, ly: 1.8, dof: 0.05, range: 7, haze: 0 };
    const bring = [
      [0.9, (dt, t, first) => {
        // in the dark: from the sky to the room
        if (first) S.dip(() => {
          awake();
          inBed = true;
          bedAt(girl, -1);
          mama.flapping = uni.flapping = false;
          for (const u of [mama, uni]) Object.assign(u, { lift: 0, floatY: undefined, y: 0, lean: 0 });
          K.put(mama, ROOMX - 0.3, -0.75);
          K.put(uni, ROOMX + 1.0, -0.2);
          mama.face = -1;
          uni.face = 1;
          stage = 'kamer';
          S.cut?.('from the sky to their room, in the dark');
        }, 0.5);
        keep();
      }],
      [2.6, dt => (keep(), void dt, K.look(ROOMX, -0.6, room))],
      // to the youngest: her nose along the blanket
      [null, dt => (keep(), K.look(ROOMX - 1.9, -0.6, near), K.go(mama, ROOMX - 1.25, -0.95, dt, 1.0))],
      [2.8, (dt, t) => {
        keep();
        K.stand(mama, 'side', -1);
        pose(t < 2.3 ? (Math.floor(t / 0.75) % 2 ? 'nuzzle2' : 'nuzzle') : null);
        if (K.at(0.7, t, dt)) sfx.neigh(0.8, 0.3);
        if (K.at(1.4, t, dt)) confetti(ROOMX - 2.6, 1.4, -1.6, ['#f4a6c4', '#f8dde4'], 3, S.heartGeo || S.starGeo, 0.6);
      }],
      // and to the eldest
      [null, dt => (keep(), pose(null), K.look(ROOMX + 1.6, -0.6, near), K.go(uni, ROOMX - 0.1, -0.2, dt, 0.9), K.go(mama, ROOMX + 1.25, -0.95, dt, 1.0))],
      [2.8, (dt, t) => {
        keep();
        K.stand(mama, 'side', 1);
        K.stand(uni, 'side', -1);
        pose(t < 2.3 ? (Math.floor(t / 0.75) % 2 ? 'nuzzle2' : 'nuzzle') : null);
        if (K.at(1.4, t, dt)) confetti(ROOMX + 2.6, 1.4, -1.6, ['#f4a6c4', '#f8dde4'], 3, S.heartGeo || S.starGeo, 0.6);
      }],
      // the light off
      [1.6, (dt, t) => {
        keep();
        K.look(ROOMX, -0.6, room);
        pose(null);
        if (K.at(0.8, t, dt)) (sfx.click(), (warm = 2.2), (lampOn.visible = false));
      }],
      // the baby looks a long time; one little sound, and they go
      [2.6, (dt, t) => {
        keep();
        K.stand(uni, 'side', t < 1.3 ? -1 : 1);
        if (K.at(1.9, t, dt)) sfx.neigh(1.6, 0.2);
      }],
      [null, (dt, t) => {
        keep();
        const a = K.go(uni, ROOMX + 2.2, 4.6, dt, 1.15),
          b = t > 0.8 && K.go(mama, ROOMX + 1.6, 4.8, dt, 1.15);
        if (K.every(0.62, t, dt)) sfx.step?.();
        return a && b;
      }],
      // (and it is quiet)
      [3.4, (dt, t, first) => {
        if (first) {
          mama.g.visible = uni.g.visible = false;
          uni.away = true;
        }
        mama.keep = true;
        void t;
      }]
    ];
    const dreaming = [
      [1.8, (dt, t) => {
        puffs.forEach((p, i) => {
          const k = soft((2 - (i % 3)) * 0.4, (2 - (i % 3)) * 0.4 + 0.4, t);
          p.visible = k > 0;
          p.scale.setScalar(Math.max(0.01, k));
        });
        if (K.at(0.1, t, dt) || K.at(0.5, t, dt) || K.at(0.9, t, dt)) sfx.bubblePop?.();
        dreamK = soft(1.0, 1.8, t);
        K.look(ROOMX, -0.4, { ...room, ly: 2.35 });
      }],
      // an egg in a cave: it lies there; it rocks; it lies still again; it rocks harder
      [6.2, (dt, t) => {
        const go = soft(2.0, 2.3, t) * (1 - soft(2.9, 3.2, t)) * 0.08 + soft(4.2, 4.5, t) * (1 - soft(5.4, 5.8, t)) * 0.13;
        eggs[0].rotation.z = Math.sin(t * 13) * go;
        for (const s of [2.1, 2.6, 4.3, 4.7, 5.1]) if (K.at(s, t, dt)) sfx.knock?.();
      }],
      [3.6, (dt, t, first) => {
        if (first) sfx.hatch?.() ?? sfx.pop();
        eggs[0].visible = false;
        eggs[1].visible = true;
        eggs[1].rotation.z = Math.sin(t * 16) * 0.11 * (1 - soft(0.7, 1.1, t)) + Math.sin(t * 21) * 0.13 * soft(2.3, 2.8, t);
        halo.material.opacity = 0.35 * soft(0.2, 3.2, t);
      }],
      // out it comes, and it is not white; half the shell sits on its head
      [14.5, (dt, t, first) => {
        if (first) {
          eggs[1].visible = false;
          halves.forEach(h => (h.visible = true));
          sfx.chime();
          sfx.neigh(1.7, 0.6);
          sparkT = 0;
        }
        const up = soft(0, 0.6, t),
          // where it walks: a little to the right, back past the middle, and to the middle again
          x = 0.62 * soft(6.4, 7.8, t) - 1.1 * soft(8.8, 10.8, t) + 0.48 * soft(11.4, 12.2, t),
          walks = (t > 6.4 && t < 7.8) || (t > 8.8 && t < 10.8) || (t > 11.4 && t < 12.2),
          left = (t > 2.6 && t < 3.9) || (t > 8.8 && t < 10.9),
          hop = t > 7.8 && t < 8.8 ? Math.abs(Math.sin((t - 7.8) * Math.PI * 2)) * 0.3 : 0,
          shake = soft(4.3, 4.5, t) * (1 - soft(5.2, 5.4, t)) * Math.sin(t * 38),
          f = foals[t > 12.4 ? 3 : walks ? 1 + (Math.floor(t * 6) % 2) : 0];
        foals.forEach(m => (m.visible = m === f));
        f.position.set(x, -1.5 + 0.12 * Math.sin(Math.min(1, t / 0.5) * Math.PI) + hop, 0.1);
        f.scale.set((left ? -1 : 1) * mix(0.3, 1, up), mix(0.3, 1, up), 1);
        f.rotation.z = shake * 0.06;
        // the lower half rolls aside; the upper half is a hat till it shakes its head
        halves[0].position.x = mix(0, 1.35, soft(0.2, 0.9, t));
        halves[0].rotation.z = -0.35 * soft(0.2, 0.9, t);
        const off = soft(5.0, 5.7, t),
          s = left ? -1 : 1;
        halves[1].scale.setScalar(mix(1, 0.8, up));
        halves[1].position.set(mix(HAT[0] * s * up, -1.05, off), mix(mix(-1.45, HAT[1], up), -1.72, off) + Math.sin(off * Math.PI) * 0.5, 0.14);
        halves[1].rotation.z = mix(-0.16 * s * up, 1.0, off) + shake * 0.12;
        if (K.at(4.4, t, dt)) sfx.rustle();
        if (K.at(5.6, t, dt)) sfx.pop();
        if (K.at(7.85, t, dt) || K.at(8.35, t, dt)) sfx.hop();
        if (K.at(10.9, t, dt)) sfx.neigh(1.6, 0.3);
        if (K.at(13.0, t, dt)) sfx.neigh(1.8, 0.5);
        halo.material.opacity = 0.35;
      }],
      [2.4, (dt, t) => {
        dreamK = 1 - soft(0.4, 1.8, t);
        halo.material.opacity = 0.35 * dreamK;
        puffs.forEach(p => p.scale.setScalar(Math.max(0.01, 1 - soft(0, 0.8, t))));
        night = 1 - 0.5 * soft(1.0, 2.4, t);
      }]
    ];
    const garden = { span: 17, tall: 9, rise: 0.17, ly: 2.0, dof: 0.05, range: 9, haze: 0.3 };
    const morning = [
      [0.9, (dt, t, first) => {
        if (first) S.dip(() => {
          awake();
          stage = 'tuin';
          night = 0;
          B.on('doos', 0);
          B.on('dag', 1);
          uni.away = false;
          uni.g.visible = true;
          Object.assign(uni, { lift: 0, floatY: undefined, y: 0, lean: 0, view: 'side', face: -1 });
          K.put(uni, G0 + 3.5, -1.7);
          K.put(mama, G0 + 8.9, -2.7);
          mama.face = -1;
          mama.g.visible = true;
          for (const f of friends) f.g.visible = true;
          K.put(girl, G0 - 6.7, -4.0);
          K.put(K.sis(), G0 - 6.6, -4.1);
          girl.g.visible = K.sis().g.visible = false;
          S.cut?.('the next morning, in the garden');
        }, 0.6);
        mama.keep = mama.busy = true;
      }],
      [2.6, (dt, t) => {
        keep();
        K.look(G0 + 1.4, -1.2, garden);
        if (K.at(1.2, t, dt)) (sfx.neigh(1.4, 0.6), (uni.hopV = 3));
        if (K.at(2.0, t, dt)) (sfx.door(true), (girl.g.visible = K.sis().g.visible = true));
      }],
      // out of the door, over the path, to the fence
      [null, (dt, t) => {
        keep();
        const z = K.sis(),
          run = (f, late, x, zz) => {
            if (t < late) return false;
            if (!f.p) f.p = 1;
            if (f.p === 1) K.go(f, G0 - 4.8, -1.5, dt, 3.2) && (f.p = 2);
            else return K.go(f, x, zz, dt, 3.2);
            return false;
          };
        const a = run(girl, 0, G0 + 2.2, -0.9),
          b = run(z, 0.5, G0 + 1.0, -0.6);
        if (a) K.stand(girl, 'side', 1);
        if (b) K.stand(z, 'side', 1);
        return a && b;
      }],
      [2.6, (dt, t, first) => {
        keep();
        if (first) {
          girl.p = K.sis().p = 0;
          for (const f of [girl, K.sis()]) K.stand(f, 'side', 1);
        }
        if (K.at(0.3, t, dt)) ((uni.hopV = 3), sfx.neigh(1.5, 0.6), confetti(uni.x - 0.5, 1.2, uni.z + 0.2, ['#f4a6c4', '#f8dde4'], 8, S.heartGeo || S.starGeo, 1.6));
        if (K.at(1.0, t, dt)) (K.hop(2.8, [girl, K.sis()]), sfx.giggle());
        pose(t > 1.4 && t < 2.4 ? 'nuzzle' : null);
      }],
      // behind the fence something goes down and up; then a head that nobody knows
      [2.6, (dt, t) => {
        keep();
        pose(null);
        head.g.visible = true;
        head.want = t > 0.5 && t < 0.95 ? 0.32 : t > 1.7 ? 1 : 0;
        if (K.at(0.5, t, dt)) sfx.rustle();
        if (K.at(1.7, t, dt)) sfx.neigh(1.8, 0.7);
        if (K.at(2.1, t, dt)) for (const f of [girl, K.sis()]) ((f.view = 'back'), (f.hopV = 2.4));
        K.look(G0 + 3.6, -1.6, { ...garden, span: 13.5, ly: 1.5 });
      }],
      [4.2, (dt, t) => {
        keep();
        uni.face = t > 0.5 ? 1 : -1;
        if (K.at(1.0, t, dt)) (sfx.neigh(1.4, 0.6), (uni.hopV = 2.8));
        if (K.at(2.0, t, dt)) (sfx.neigh(1.8, 0.6), (head.hopV = 2.2));
        if (t > 2.8) for (const f of [girl, K.sis()]) f.view = 'front';
        if (K.at(3.0, t, dt)) (K.hop(3, [girl, K.sis(), uni]), confetti(G0 + 3, 2.4, -2, ['#FCF3CF', '#F39A86', '#9ED9CF', '#8DB2EA', '#f4a6c4'], 30, S.starGeo, 3));
      }]
    ];
    const begin = () => {
      B.start();
      B.on('doos', 1);
      K.play({ mama: true, rate: 3 }, far === 3 ? [bring[0], bring[bring.length - 1], ...dreaming, ...morning] : far === 2 ? morning : far === 1 ? [...bring, ...dreaming, ...morning] : [flight, ...bring, ...dreaming, ...morning], () => {
        free = true;
        stage = 'vrij';
        head.want = 1;
        mama.busy = false;
        for (const f of [girl, K.sis()]) f.view = 'front';
        K.buttons(false);
      });
    };
    // (in this order: dream and egg are hidden till they come)
    for (const m of [eggs[1], ...foals, ...halves]) m.visible = false;
    void clamp;
    void passers;
    return {
      start: [GARDEN + 2.2, -0.9],
      uni: [GARDEN + 3.5, -1.7],
      back: -30,
      shadow: { follow: 13 },
      shots: [{ name: 'tuin', span: 17, tall: 9, rise: 0.17, ly: 1.8, dof: 0.12, range: 6, haze: 0.3, ahead: 0.5 }],
      info: () => ({ part: 'thuis', stage, film: !!K.film(), playing: !!S.playing(), head: +head.k.toFixed(2), jumps: head.jumps || 0 }),
      step({ dt }) {
        dt = Math.min(dt, 0.05);
        K.step(dt);
        F.step({ dt });
        if (stage === 'begin') {
          stage = 'lucht';
          K.sister(-15, 0);
          K.buttons(false);
          if (far > 0) {
            K.put(girl, ROOMX, 0);
          }
          begin();
        }
        if (night > 0) S.sunset(night);
        else S.sunset(0);
        if (stage === 'lucht') S.gala(0.3);
        if (stage === 'kamer') {
          S.gala(0.12 + 0.02 * warm);
          if (inBed) bedAt(girl, -1);
          lamp.position.set(ROOMX - 0.9, 2.1, -0.6);
          lamp.intensity += (warm * 0.8 - lamp.intensity) * Math.min(1, dt * 7);
          // (a second light on our side, or their faces are in the dark)
          front.position.set(ROOMX, 3.2, 5.2);
          front.intensity = lamp.intensity * 0.95;
          lampOff.visible = !lampOn.visible;
        }
        if (stage === 'tuin' || stage === 'vrij') lamp.intensity = front.intensity = 0;
        dream.visible = dreamK > 0.01;
        dream.scale.setScalar(Math.max(0.01, dreamK));
        dream.position.y = 3.35 + Math.sin(K.time() * 1.1) * 0.05;
        sparkT += dt;
        sparks.forEach((s, i) => {
          const k = Math.min(1, sparkT / 1.7),
            a = (i / 12) * 6.283 + 0.2,
            r = 0.3 + 2.0 * (1 - (1 - k) ** 2) * (0.75 + (i % 3) * 0.14);
          s.material.opacity = 0.95 * (1 - k);
          s.position.set(ROOMX + Math.cos(a) * r, 2.5 + Math.sin(a) * r * 0.62 - k * k * 0.4, 0.5);
        });
        for (const p of puffs) p.visible = p.visible && dreamK > 0.01 ? true : dreamK > 0.01 || p.scale.x > 0.02 ? p.visible : false;
        // the head behind the fence
        if (head.again && (head.again -= dt) <= 0) {
          head.again = 0;
          head.spot = (head.spot + 1) % SPOTS.length;
          head.want = 1;
        }
        head.k += (head.want - head.k) * Math.min(1, dt * 9);
        K.put(head, G0 + SPOTS[head.spot], FZ - 0.35);
        head.floatY = mix(-1.35, 0.55, head.k);
        head.view = 'side';
        head.face = girl.x < head.x ? -1 : 1;
        head.g.visible = head.g.visible && (head.k > 0.02 || head.want > 0);
        if (head.want > 0) head.g.visible = true;
        if (!free) return;
        // she can stay as long as she likes: they graze, and look up when she comes
        hoof += dt;
        const near = Math.hypot(girl.x - uni.x, girl.z - uni.z);
        if (hoof > 7) {
          hoof = 0;
          friends[(K.time() | 0) % 2].hopV = 2.4;
        }
        void near;
        mama.keep = mama.g.visible = true;
        uni.busy = true;
        K.beside(K.sis(), girl.x > K.sis().x ? -1.1 : 1.1, dt);
      }
    };
  }
};
