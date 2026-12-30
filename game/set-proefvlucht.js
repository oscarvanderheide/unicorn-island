// The ride on their backs, by night, over everything they know (?set=proef&deel=vlucht). The islands are a pop-up book here:
// each lies flat on the water till they come near, folds itself up, and its lights go on. A finger takes them higher and lower;
// the stars on their way ring the next note of a tune, a ribbon of light stays behind them. Every friend waves, takes a bunch
// of balloons, and comes along. In the middle, once, it is quiet: the nest where the baby hatched.
import { THREE, blob, slab, paper, edgeMat } from './kit.js';
import { partCard } from './cardfield.js';
import { kit, chapter, soft, mix, clamp } from './proef-kit.js';
import { band, V, hz } from './proef-band.js';
import { body as gnome, GNOMES } from './gnometower.js';
import { PEOPLE } from './people.js';
import { PEOPLE2 } from './people2.js';
import { PEOPLE3 } from './people3.js';
import { ANIMALS } from './animals.js';
import { ANIMALS2 } from './animals2.js';
import { CARDS3 } from './cards3.js';
import { MERMAIDS } from './mermaidcards.js';
import { KAPITEIN } from './captain.js';
import { LION } from './fair-lion-card.js';
import { FOLK } from './fair-folk.js';
import { KEEPERS } from './fair-keepers-card.js';
import { FAIRY } from './fair-fairy.js';
import { GIANT_UP } from './giant.js';
import { WHALE, WHALE_DEEP } from './whale.js';
import { KAT, PURPLEHUT } from './fortune.js';
import { WITCH_FLYING } from './mamafly.js';
import { TRY, CASTLE } from './proef-cards.js';
import { moon } from './proef-cards3.js';
import * as D from './proef-cards4.js';

const AT = { bos: 66, dorp: 118, wei: 170, berg: 216, strand: 268, kermis: 326, kasteel: 392 },
  SEA = 0,
  SPEED = 4.1,
  // how high the ground of their flight is: up in the clouds first, then down to the water
  high = x => 14 * soft(-26, -4, x) * (1 - soft(30, 52, x));
/** what stands on each island: [drawing, x from its middle, z, how large, lights: [x, y] in steps from its foot] */
const pines = (a, b, z, n, s = 1) => Array.from({ length: n }, (_, i) => [D.pine(i + (z < -3 ? 1 : 0)), a + ((b - a) * i) / (n - 1), z + (i % 2) * 0.5, s * (0.85 + 0.3 * (((i * 7) % 5) / 5)), []]);
const ISLES = {
  bos: { r: [21, 4.6], c: '#5C8F6C', cards: [...pines(-17, 17, -4.2, 11, 1.05), ...pines(-15, -7, -2.2, 3), ...pines(8, 17, -2.4, 4), [D.house('#7E6BA8', '#4B3F78', 1), 4.4, -2.0, 0.95, [[-1, 1], [1, 1]]]] },
  dorp: { r: [21, 4.6], c: '#7FA36B', cards: [
    ...pines(-19, -14, -4, 3), [D.house('#D8ECD0', '#C9677C', 0), -11, -3.4, 1.1, [[-1.1, 1.1], [1.1, 1.1]]], [D.house('#F2D0D8', '#7F9BC8', 1), -5.6, -3.8, 1.15, [[-1.1, 1.1], [1.1, 1.1]]],
    [D.clockHouse, 0, -3.2, 1, [[0, 3.1]]], [D.house('#D9E3F0', '#D08A5C', 0), 5.4, -3.8, 1.1, [[-1.1, 1.1], [1.1, 1.1]]], [D.fountain, 1.9, -1.2, 0.95, []], [PURPLEHUT, 12.4, -2.8, 0.95, [[0, 1]]], ...pines(16, 19, -4, 2)] },
  wei: { r: [21, 4.6], c: '#8FB06A', cards: [[D.barn, -7, -3.4, 1.05, [[0, 3.1], [-1.6, 1.4], [1.6, 1.4]]], [D.hay, -12.6, -2.6, 1, []], [D.hay, -14.6, -3.4, 0.8, []], [D.stall, 1.6, -2.8, 1, [[0, 1.6]]], [D.hay, 5.4, -3.6, 0.9, []], ...pines(17, 19, -4, 2)] },
  berg: { r: [14, 5], c: '#7F88B0', cards: [...pines(-12, -7, -2.4, 3, 0.8), [D.mountain, 0, -3.0, 1, []], ...pines(7, 12, -2.6, 3, 0.8)] },
  strand: { r: [15, 4.4], c: '#E6CF9C', cards: [[D.lighthouse, -9.6, -3.4, 1, [[0, 5.6], [0, 3]]], [D.palm, -5.4, -3.4, 0.95, []], [D.palm, 5.6, -3.0, 0.85, []], [D.stall, 1.0, -3.2, 0.9, [[0, 1.5]]]] },
  kermis: { r: [23, 4.8], c: '#E3A9BC', cards: [[D.tent('#E9849F', '#FCF1E4'), -16, -3.4, 1, [[0, 1.4]]], [D.wheelFoot, -8, -3.0, 1, []], [D.tent('#7FB8D8', '#FCF1E4'), 17.4, -3.6, 0.95, [[0, 1.4]]], [D.stall, 13.2, -2.2, 0.9, [[0, 1.5]]]] },
  kasteel: { r: [24, 5], c: '#7DA56A', cards: [[D.pine(1), -20, -4.4, 0.8, []], [D.pine(2), -7.4, -4.4, 0.9, []], [{ ...CASTLE, draw: g => CASTLE.draw(g) }, 0, -3.6, 0.42, [[3.3, 15], [3.3, 11.7], [3.3, 8.5], [0, 6.9], [-5.5, 6.7], [6.5, 6.7], [-2.7, 1.75], [4.1, 1.75]]], ...pines(13, 20, -4, 4)] }
};
/** who is there: [name, drawing, island, x, z, size, how they come along, resting frame, glad frame, sound] */
const FRIENDS = [
  ['harpist', PEOPLE2.harpist, 'bos', -10.4, -0.8, 1.25, 'ballon', 0, 1, s => s.harp?.()],
  ...GNOMES.map((o, i) => ['kabouter' + i, { ...gnome(o, true), h: 210, draw: g => { g.save(); g.translate(0, 86); gnome(o, true).draw(g); g.restore(); }, frames: 1, size: o.size * 1.9 }, 'bos', -3.2 + i * 1.25, -0.6 - (i % 2) * 0.3, 1, i ? 'blijft' : 'ballon', 0, 0, s => s.giggle()]),
  ['heks', WITCH_FLYING, 'bos', 6.2, -0.4, 3.0, 'bezem', 0, 0, s => s.giggle()],
  ['uil', ANIMALS.uil, 'bos', 11.6, 0.2, 1.7, 'vliegt', 0, 2, s => s.hoot()],
  ['oma', PEOPLE.oma, 'dorp', -8.2, -0.7, 1.25, 'ballon', 0, 2, s => s.hello()],
  ['postbode', PEOPLE3.postbode, 'dorp', -2.6, -0.6, 1.2, 'blijft', 0, 3, s => s.whistle()],
  ['hond', ANIMALS.hond, 'dorp', 5.2, -0.3, 1.5, 'ballon', 0, 0, s => s.bark()],
  ['kat', KAT, 'dorp', 10.4, -0.8, 1.35, 'ballon', 0, 0, s => s.meow()],
  ['schaap', ANIMALS2.schaap, 'wei', -11.4, -0.4, 1.3, 'blijft', 0, 0, s => s.ewe()],
  ['lam', ANIMALS2.lam, 'wei', -9.6, 0.1, 1.6, 'ballon', 0, 1, s => s.lamb()],
  ['koe', CARDS3.koe, 'wei', -3.6, -0.7, 1.2, 'ballon', 0, 1, s => s.moo()],
  ['bakker', PEOPLE.bakker, 'wei', 2.0, -0.9, 1.25, 'ballon', 0, 1, s => s.hello()],
  ['reus', GIANT_UP, 'wei', 10.6, -2.6, 5.2, 'waadt', 0, 1, s => s.hoho()],
  ['zeemeermin1', MERMAIDS.zeemeermin1, 'strand', -19.5, 0.2, 1.3, 'springt', 0, 2, s => s.splash()],
  ['zeemeermin2', MERMAIDS.zeemeermin2, 'strand', -17.2, -0.5, 1.3, 'springt', 0, 2, s => s.splash()],
  ['meeuw', ANIMALS2.meeuw, 'strand', -3.0, 0.2, 1.7, 'vliegt', 0, 1, s => s.gull()],
  ['kapitein', KAPITEIN, 'strand', 2.6, -0.5, 1.25, 'ballon', 0, 2, s => s.boom()],
  ['zeehond', ANIMALS2.zeehond, 'strand', 8.4, 0.1, 1.3, 'blijft', 0, 0, s => s.seal()],
  ['walvis', WHALE, 'strand', 20.0, -2.6, 3.8, 'zwemt', 0, 1, s => s.whale?.()],
  ['olifant', FOLK.olifant, 'kermis', -12.6, -0.6, 1.25, 'blijft', 0, 1, s => s.toot()],
  ['giraf', FOLK.giraf, 'kermis', -3.2, -1.5, 1.1, 'ballon', 0, 1, s => s.giggle()],
  ['fee', FAIRY, 'kermis', 0.6, 0.1, 1.5, 'vliegt', 0, 3, s => s.chime()],
  ['leeuw', LION, 'kermis', 4.6, -0.6, 1.25, 'ballon', 2, 3, s => s.lion()],
  ['panda', KEEPERS.panda, 'kermis', 9.2, -0.7, 1.2, 'blijft', 0, 1, s => s.hello()],
  ['papegaai', ANIMALS2.papegaai, 'kermis', 15.0, 0.3, 1.8, 'vliegt', 0, 1, s => s.parrot()],
  ['koning', TRY.king, 'kasteel', -2.6, -0.5, 1.15, 'blijft', 0, 0, s => s.hoho()],
  ['prinses', TRY.princess, 'kasteel', 2.6, -0.4, 1.2, 'blijft', 0, 0, s => s.giggle()],
  ['nar', TRY.dormouse, 'kasteel', 4.6, 0.0, 1.4, 'blijft', 0, 0, s => s.squeak()]
];

/* ---------------- the tune: one player more over every island ---------------- */
const CH = [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 67]],
  ROOT = [36, 33, 41, 43],
  LEAD = [76, 0, 0, 79, 0, 0, 83, 0, 84, 0, 0, 83, 0, 79, 0, 0, 81, 0, 0, 79, 0, 0, 76, 0, 72, 0, 0, 0, 74, 0, 76, 0, 77, 0, 0, 81, 0, 0, 84, 0, 83, 0, 0, 81, 0, 79, 0, 0, 79, 0, 0, 83, 0, 0, 86, 0, 79, 0, 0, 0, 0, 0, 0, 0];
const PLAYERS = {
  lucht: (s, t, v, o) => s % 16 === 0 && V.chord(CH[(s / 16) | 0].map(hz), t, 2.6, 0.55 * v, o),
  harp: (s, t, v, o) => s % 2 === 0 && V.pluck(hz(CH[(s / 16) | 0][[0, 2, 1, 3, 2, 1, 3, 2][(s / 2) % 8]] + 12), t, 0.5, 0.5 * v, o),
  bas: (s, t, v, o) => [0, 6, 10].includes(s % 16) && V.bass(hz(ROOT[(s / 16) | 0]), t, s % 16 ? 0.3 : 0.7, 0.55 * v, o),
  klok: (s, t, v, o) => LEAD[s] && V.bell(hz(LEAD[s]), t, 0.75 * v, o),
  trom: (s, t, v, o) => {
    if (s % 8 === 0) V.kick(t, 0.5 * v, o);
    if (s % 16 === 8) V.clap(t, 0.32 * v, o);
    if (s % 2 === 0) V.hat(t, 0.5 * v, o);
  },
  zang: (s, t, v, o) => LEAD[s] && V.sing(hz(LEAD[s] - 12), t, 0.42, 'a', 0.1 * v, o, 0.5)
};
const JOINS = [['harp', AT.bos - 16], ['bas', AT.dorp - 16], ['trom', AT.wei - 16], ['klok', AT.strand - 14], ['zang', AT.kermis - 18]];
// (the stars ring notes that fit any of the four chords)
const RING = [60, 64, 67, 72, 74, 76, 79, 76, 74, 72, 67, 64].map(m => hz(m + 12));

export default {
  name: 'proefvlucht',
  build(S) {
    const { girl, uni, sfx, confetti, root } = S,
      K = kit(S),
      mama = S.mama();
    S.floor(0, [[-60, -9], [460, -9], [460, 6], [-60, 6]]).off = 0;
    const put = (spec, tall, x, y, z, o = {}) => {
      const m = partCard(spec, tall, o.res || 1.4);
      m.position.set(x, y, z);
      m.castShadow = false;
      m.userData.live = m.userData.walkIn = true;
      (o.to || root).add(m);
      return m;
    };
    let glowMap = null;
    const glow = (x, y, z, size, col, to = root, k = 0.55) => {
      if (!glowMap) {
        const c = document.createElement('canvas');
        c.width = c.height = 64;
        const g = c.getContext('2d'),
          q = g.createRadialGradient(32, 32, 1, 32, 32, 32);
        q.addColorStop(0, 'rgba(255,255,255,1)');
        q.addColorStop(0.3, 'rgba(255,255,255,.4)');
        q.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = q;
        g.fillRect(0, 0, 64, 64);
        glowMap = new THREE.CanvasTexture(c);
      }
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowMap, color: col, transparent: true, opacity: k, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
      s.position.set(x, y, z);
      s.scale.setScalar(size);
      s.userData.live = true;
      s.raycast = () => {};
      to.add(s);
      return s;
    };
    /* ---------------- sky and sea: they go along with the picture ---------------- */
    const back = new THREE.Group();
    back.userData.live = true;
    root.add(back);
    {
      const c = document.createElement('canvas');
      c.width = 8;
      c.height = 256;
      const g = c.getContext('2d'),
        q = g.createLinearGradient(0, 256, 0, 0);
      for (const [k, col] of [[0, '#4b5a9c'], [0.25, '#35437f'], [0.6, '#232f66'], [1, '#18204a']]) q.addColorStop(k, col);
      g.fillStyle = q;
      g.fillRect(0, 0, 8, 256);
      const map = new THREE.CanvasTexture(c);
      map.colorSpace = THREE.SRGBColorSpace;
      const m = new THREE.MeshBasicMaterial({ map, fog: false });
      m.toneMapped = false;
      const sky = new THREE.Mesh(new THREE.PlaneGeometry(90, 34), m);
      sky.position.set(0, 13, -15);
      back.add(sky);
    }
    const dots = [[260, 0.09, 0], [70, 0.2, 5]].map(([n, size, sh]) => {
      const p = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) p.set([((((i + sh) * 37) % 263) / 263) * 60 - 30, 1.4 + ((((i + sh) * 61) % 197) / 197) * 27, -14.5], i * 3);
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(p, 3));
      const o = new THREE.Points(g, new THREE.PointsMaterial({ color: '#fbf5ea', size: size * 1.4, transparent: true, opacity: 0.85, fog: false }));
      o.raycast = () => {};
      back.add(o);
      return o;
    });
    const lune = put(moon, 3.4, 9.5, 0, -14, { to: back });
    lune.traverse(o => {
      if (o.material) o.material = new THREE.MeshBasicMaterial({ map: o.material.map, transparent: true, fog: false });
    });
    const waves = [[-7.5, '#33447F', '#4A5C9A', 0.7, 1.5], [-5.6, '#3A4D8C', '#5669A8', -0.9, 1.35], [1.9, '#43589A', '#6B7FBE', 0.6, 1.2], [3.1, '#4C62A6', '#7A8ECB', -0.8, 1.2]].map(([z, c, c2, dir, k]) => ({ m: put(D.wave(24, c, c2), 1.75 * k, 0, SEA - 1.05 * k, z, { res: 1 }), dir, k }));
    {
      const sea = new THREE.Mesh(new THREE.PlaneGeometry(90, 12), new THREE.MeshBasicMaterial({ color: '#33447F', fog: false }));
      sea.rotation.x = -Math.PI / 2;
      sea.position.set(0, SEA - 0.16, -1.5);
      back.add(sea);
    }
    /* ---------------- the islands: flat till they are near, then they stand up one card after the other ---------------- */
    const pops = [];
    for (const [n, q] of Object.entries(ISLES)) {
      const x0 = AT[n],
        G = blob(x0, -2.2, q.r[0], q.r[1] * 0.78, 3 + x0, 60, 0.03);
      const g = slab(G, SEA + 0.12, 0.4, paper(q.c), edgeMat);
      g.castShadow = false;
      g.userData.live = true;
      root.add(g);
      q.cards.forEach(([spec, dx, z, k, lights], i) => {
        const hinge = new THREE.Group();
        hinge.position.set(x0 + dx, SEA + 0.13, z);
        hinge.userData.live = true;
        root.add(hinge);
        const foot = spec.foot ? (spec.h - spec.foot) / D.V3 : 0,
          m = put(spec, (spec.tall || spec.h / D.V3) * k, 0, -foot * k, 0, { to: hinge });
        pops.push({ hinge, x: x0 + dx - 1.5 + (i % 3) * 0.8, t: -1, m, lights: lights.map(([lx, ly], j) => ({ s: glow(lx * k, ly * k, 0.12, 0.01, '#ffcf80', hinge, 0.6), late: 0.7 + j * 0.16, size: 1.5 })), wide: spec.w });
        hinge.rotation.x = -Math.PI / 2 + 0.03;
      });
    }
    // corn in front, for whoever flies low; the ship; a rock for the mermaids; the nest; clouds
    const cornRows = [0, 1, 2].map(i => put(D.corn(9), 2.1, AT.wei - 6 + i * 6.3, SEA + 0.1, 1.0)),
      ship = put(D.ship, 5.4, AT.strand + 13.4, SEA - 0.5, -4.6),
      nest = put(D.nest, 1.25, AT.berg + 0.3, 5.15, -2.6);
    put(D.rock, 1.5, AT.strand - 18.4, SEA - 0.3, -0.9);
    const clouds = [];
    // (those in front stay under them: they are never out of sight)
    for (let i = 0; i < 26; i++) {
      const front = i % 4 === 0;
      clouds.push(put(D.cloud(i), front ? 3.2 : 2.2 + (i % 3) * 0.8, -26 + i * 2.7, front ? high(-26 + i * 2.7) - 3.3 + (i % 3) * 0.3 : 11 + ((i * 37) % 23) * 0.42, front ? 2.6 : -4 - (i % 5) * 1.3));
    }
    // (a last bank of them low over the sea between the islands)
    for (const x of [92, 145, 194, 243, 297, 358]) for (const d of [-3, 0, 3.4]) clouds.push(put(D.cloud(Math.abs(d * 3) | 0), 1.7 + (d ? 0 : 0.5), x + d, 5.9 + (d ? 0 : 0.5), -6.4 + d * 0.2));
    // the whale of stars, far under them
    const stars3 = put({ w: WHALE_DEEP.w, h: WHALE_DEEP.h, draw: g => WHALE_DEEP.draw(g, 0) }, 6, 4, 12.4, -9);
    stars3.traverse(o => {
      if (o.material) o.material = new THREE.MeshBasicMaterial({ map: o.material.map, transparent: true, opacity: 0.42, color: '#a9c4ff', depthWrite: false, fog: false });
    });
    // the lighthouse's light
    const beam = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([[0, 0], [15, 2.2], [15, -2.2]].map(p => new THREE.Vector2(...p)))), new THREE.MeshBasicMaterial({ color: '#ffe9ad', transparent: true, opacity: 0.2, depthWrite: false, fog: false, side: THREE.DoubleSide }));
    beam.position.set(AT.strand - 9.6, 5.9, -3.2);
    beam.userData.live = true;
    root.add(beam);
    /* the big wheel and the roller coaster */
    const WX = AT.kermis - 8,
      rim = new THREE.Group();
    rim.position.set(WX, 5.7, -2.9);
    rim.userData.live = true;
    root.add(rim);
    put(D.rim, 8.2, 0, -4.1, 0, { to: rim });
    const cabins = ['#E9849F', '#F2C65C', '#7FB8D8', '#9ED9CF', '#C9A6E4', '#F28C5C', '#8FC97F', '#E9849F', '#F2C65C', '#7FB8D8'].map(c => put(D.cabin(c), 1.25, WX, 0, -2.75));
    const RAIL = [];
    for (let i = 0; i < D.HILLS.length - 1; i++)
      for (let k = 0; k < 8; k++) {
        const [a, b] = [D.HILLS[i], D.HILLS[i + 1]],
          t = k / 8;
        RAIL.push([mix(a[0], b[0], t), mix(a[1], b[1], (1 - Math.cos(t * Math.PI)) / 2)]);
      }
    RAIL.push(D.HILLS[D.HILLS.length - 1]);
    const CX = AT.kermis + 0.4,
      track = put(D.coaster(RAIL), 5, CX + 7.8, SEA + 0.1, -4.4),
      riders = [ANIMALS.eekhoorn, ANIMALS.egel, ANIMALS2.konijn, ANIMALS.kuiken],
      train = ['#E9849F', '#F2C65C', '#7FB8D8', '#9ED9CF'].map((c, i) => {
        const g = new THREE.Group();
        g.userData.live = true;
        root.add(g);
        const r = riders[i] || ANIMALS.egel;
        put({ w: r.w, h: r.h, draw: q => r.draw(q, 0) }, 0.8, 0, 0.42, -0.02, { to: g });
        put(D.wagon(c, i), 0.72, 0, 0, 0.02, { to: g });
        return g;
      });
    void track;
    const railAt = u => {
      const n = RAIL.length - 1,
        s = clamp(u, 0, 0.9999) * n,
        i = s | 0,
        k = s - i,
        [a, b] = [RAIL[i], RAIL[i + 1]];
      return [CX + mix(a[0], b[0], k) - 0.0, SEA + 0.1 + mix(a[1], b[1], k), Math.atan2(b[1] - a[1], b[0] - a[0])];
    };
    /* ---------------- everybody ---------------- */
    let bunches = 0;
    const friends = FRIENDS.map(([name, spec, isle, x, z, size, how, rest, glad, snd]) => {
      const f = K.folk('vlucht-' + name, { ...spec, size: Math.min(spec.size * 1.35, size === 1 ? spec.size : size > 2.4 ? size : spec.size * size) }, { show: rest, bob: 0, sway: 0 });
      f.thing = false;
      const q = { name, f, how, rest, glad, snd, x: AT[isle] + x, z, state: 0, t: 0, y: SEA + 0.12, ph: bunches * 1.7, bal: null, isle };
      K.put(f, q.x, z);
      f.face = -1;
      f.floatY = q.y;
      f.g.visible = false;
      if (how === 'ballon') q.bal = put(D.balloons(bunches++), 2.3, 0, 0, z - 0.05);
      if (q.bal) q.bal.visible = false;
      f.onTap = () => greet(q, true);
      return q;
    });
    const greet = (q, tapped) => {
      if (!tapped && q.state) return;
      q.f.hopV = q.state < 2 ? 3 : 0;
      q.happy = 1.4;
      if (!q.state) {
        q.state = 1;
        q.t = 0;
      }
      if (tapped || !q.said) {
        q.said = true;
        q.snd(sfx);
      }
      confetti(q.f.x, (q.f.floatY || 0) + q.f.H * 0.9, q.f.z + 0.1, ['#fff3c4', '#f4a6c4', '#9ed9cf'], 6, S.starGeo, 1.4);
      if (q.name === 'kapitein') confetti(q.f.x + 0.8, 1.6, q.f.z, ['#e9849f', '#f2c65c', '#7fb8d8', '#8fc97f'], 40, S.bitGeo, 5);
    };
    /* ---------------- the stars on their way, and the ribbon ---------------- */
    const starShape = new THREE.ShapeGeometry(new THREE.Shape(Array.from({ length: 10 }, (_, i) => new THREE.Vector2(Math.cos(Math.PI / 2 + (i * Math.PI) / 5) * (i % 2 ? 0.52 : 1), Math.sin(Math.PI / 2 + (i * Math.PI) / 5) * (i % 2 ? 0.52 : 1)))));
    const way = x => 3.3 + 1.35 * Math.sin(x * 0.19) + 0.4 * Math.sin(x * 0.47 + 1),
      path = [];
    for (let x = -6, i = 0; x < AT.kasteel - 16; x += 2.7, i++) {
      if (Math.abs(x - AT.berg) < 8) continue;
      const m = new THREE.Mesh(starShape, new THREE.MeshBasicMaterial({ color: '#ffe08a', fog: false, transparent: true }));
      m.material.toneMapped = false;
      m.position.set(x, high(x) + way(x), 0.35);
      m.scale.setScalar(0.24);
      m.userData.live = true;
      m.raycast = () => {};
      root.add(m);
      path.push({ m, x, y: high(x) + way(x), i, got: false });
    }
    const NR = 90,
      ribbon = [];
    const strips = ['#ff9db4', '#ffd98a', '#a9e6c4', '#9ccbf2', '#cfaef0'].map(c => {
      const g = new THREE.BufferGeometry(),
        col = new THREE.Color(c),
        p = new Float32Array(NR * 2 * 3),
        a = new Float32Array(NR * 2 * 4),
        ix = [];
      for (let i = 0; i < NR; i++)
        for (let k = 0; k < 2; k++) a.set([col.r, col.g, col.b, 0.85 * (1 - i / (NR - 1)) ** 0.8], (i * 2 + k) * 4);
      for (let i = 0; i < NR - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
      g.setAttribute('position', new THREE.BufferAttribute(p, 3));
      g.setAttribute('color', new THREE.BufferAttribute(a, 4));
      g.setIndex(ix);
      const mat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide });
      mat.toneMapped = false;
      const m = new THREE.Mesh(g, mat);
      m.frustumCulled = false;
      m.userData.live = true;
      m.raycast = () => {};
      root.add(m);
      return p;
    });
    let wide = 0.5;
    const drawRibbon = (x, y) => {
      const l = ribbon[0];
      if (!l || Math.hypot(l[0] - x, l[1] - y) > 0.14) ribbon.unshift([x, y]);
      if (ribbon.length > NR) ribbon.length = NR;
      strips.forEach((p, n) => {
        for (let i = 0; i < NR; i++) {
          const q = ribbon[Math.min(i, ribbon.length - 1)],
            w = 0.085 * (0.6 + wide),
            wob = Math.sin(i * 0.17 - K.time() * 2.2) * 0.1 * Math.min(1, i / 14),
            a = ribbon[Math.max(0, Math.min(i, ribbon.length - 1) - 2)],
            b = ribbon[Math.min(i + 2, ribbon.length - 1)],
            d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1,
            nx = -(a[1] - b[1]) / d || 0,
            ny = (a[0] - b[0]) / d || (d === 1 ? 1 : 0),
            m = wob + (2 - n) * w;
          p[i * 6] = q[0] + nx * (m + w / 2);
          p[i * 6 + 3] = q[0] + nx * (m - w / 2);
          p[i * 6 + 1] = q[1] + ny * (m + w / 2);
          p[i * 6 + 4] = q[1] + ny * (m - w / 2);
          p[i * 6 + 2] = p[i * 6 + 5] = -0.42;
        }
      });
      for (const o of root.children) if (o.geometry?.attributes?.color?.itemSize === 4) o.geometry.attributes.position.needsUpdate = true;
      wide += (0.5 - wide) * 0.03;
    };

    /* ---------------- the flight ---------------- */
    const B = band(PLAYERS, { bpm: 92, bars: 4 }),
      lamp = S.lamp(0, '#ffe2b4', 15, 0.9);
    let X = -24,
      h = 3.2,
      vh = 0,
      hand = null, // where a finger wants them, over the ground of their flight
      free = 0, // (since a finger was there)
      v = 0,
      nestT = -1,
      baby = { x: 1.9, y: -0.3, loop: 9 },
      stage = 'vlucht',
      endT = 0,
      cam = X,
      camH = 0,
      rung = 0,
      followers = 0,
      first = true,
      span = 17;
    const NESTX = AT.berg - 1.1;
    const toy = {
      name: 'vlucht',
      mama: true,
      rate: 3,
      look: [X, 0],
      shot: { span: 17, tall: 9, rise: 0.05, ly: 2.9, fx: 1, fz: 1, lag: 1, yaw: 0, fy: 0, dof: 0.05, range: 6, haze: 0 },
      touch(d, cx, cy) {
        const p = S.fingerAt(cx, cy, new THREE.Vector3(0, 0, 0));
        if (!p) return true;
        const near = friends.filter(q => q.f.g.visible).map(q => [q, Math.hypot(p.x - q.f.x, p.y - (q.f.floatY || 0) - q.f.H / 2) / Math.max(0.8, q.f.H * 0.6)]).sort((a, b) => a[1] - b[1])[0];
        if (near && near[1] < 1) {
          greet(near[0], true);
          return true;
        }
        if (Math.hypot(p.x - uni.x, p.y - (uni.lift || 0) - 0.5) < 0.9) {
          baby.loop = 0;
          sfx.neigh(1.5, 0.5);
          return true;
        }
        const to = (x, y) => {
          const q = S.fingerAt(x, y, new THREE.Vector3(0, 0, 0));
          if (q) hand = clamp(q.y - high(X) - 0.8, 0.35, 5.4);
          free = 0;
        };
        to(cx, cy);
        return { move: to, end: () => (free = 0), cancel: () => (free = 0) };
      },
      step(dt, q) {
        free += dt;
        if (q?.y) {
          hand = clamp((hand ?? h) - q.y * dt * 5, 0.35, 5.4);
          free = 0;
        }
        if (q?.act) baby.loop = 0;
        if (free > 2.6) hand = null;
        fly(dt);
      }
    };
    const heart = (x, y, z) => confetti(x, y, z, ['#f4a6c4', '#f8dde4'], 3, S.heartGeo || S.starGeo, 0.7);
    const fly = dt => {
      mama.keep = true;
      mama.g.visible = mama.busy = uni.busy = true;
      const z = K.sis(),
        near = NESTX - X;
      // slower towards the nest; there they stay a while
      let want = SPEED;
      if (nestT < 0 && near < 6 && near > 0) want = mix(0.5, SPEED, soft(0, 6, near));
      if (nestT < 0 && near <= 0.05) nestT = 0;
      if (nestT >= 0 && nestT < 11) {
        nestT += dt;
        want = nestT > 9.4 ? SPEED * 0.6 : 0;
      }
      const end = AT.kasteel - 7.5 - X;
      if (end < 9) want = Math.min(want, mix(0, SPEED, soft(0, 9, end)));
      v += (want - v) * Math.min(1, dt * 1.6);
      X += v * dt;
      const base = high(X),
        atNest = nestT >= 0 && nestT < 10.2,
        goal = atNest ? 5.4 : end < 12 ? mix(1.2, way(X), soft(2, 12, end)) : hand ?? way(X + 1.4) - 0.75;
      vh += ((goal - h) * 5 - vh * 3.2) * dt;
      h += vh * dt;
      const y = base + h,
        climb = clamp(vh * 0.09 + (high(X + 1) - high(X)) * 0.22, -0.32, 0.32);
      mama.view = uni.view = 'side';
      mama.face = uni.face = 1;
      mama.flapping = uni.flapping = true;
      mama.x = X;
      mama.z = -0.3;
      mama.floatY = mama.y = 0;
      mama.lift = y + Math.sin(K.time() * 2.1) * 0.08;
      mama.lean = climb;
      /* the baby beside her: ahead, over, under; a loop now and then. In the nest she sits down */
      baby.loop += dt;
      const lp = baby.loop < 1.1 ? baby.loop / 1.1 : 1,
        a = lp * Math.PI * 2,
        bx = 2.25 + Math.sin(K.time() * 0.7) * 0.55 + Math.sin(a) * 0.9,
        by = -0.35 + Math.sin(K.time() * 1.1 + 1) * 0.45 + (1 - Math.cos(a)) * 0.8;
      if (atNest) {
        const k = soft(0.2, 2.2, nestT) * (1 - soft(8.4, 9.9, nestT)),
          tx = nest.position.x,
          ty = nest.position.y + 0.42;
        uni.x = mix(X + bx, tx, k);
        uni.lift = mix(y + by, ty, k);
        uni.z = mix(0.05, nest.position.z + 0.12, k);
        uni.flapping = k < 0.97;
        if (K.at(2.3, nestT, dt)) sfx.thud(0.3), (nest.scale.y = 0.8);
        if (K.at(3.4, nestT, dt)) sfx.neigh(1.5, 0.4);
        if (K.at(5.4, nestT, dt)) sfx.neigh(0.85, 0.4);
        if (K.at(4.2, nestT, dt) || K.at(6.2, nestT, dt)) heart(tx, ty + 1.3, -2);
        mama.lean = -0.09 * soft(4.6, 5.4, nestT) * (1 - soft(7.6, 8.4, nestT));
        mama.flapping = true;
      } else {
        uni.x = X + bx;
        uni.lift = Math.max(0.3, y + by);
        uni.z = 0.05;
      }
      nest.scale.y += (1 - nest.scale.y) * Math.min(1, dt * 5);
      uni.floatY = uni.y = 0;
      uni.lean = atNest ? 0 : climb * 1.1 + (lp < 1 ? Math.sin(a) * 0.5 : 0);
      K.mount(girl, uni, 1);
      K.mount(z, mama, 1);
      girl.lean = uni.lean;
      z.lean = mama.lean;
      drawRibbon(X - 1.0, mama.lift + 0.75);
      // stars
      for (const s of path) {
        if (s.got) {
          if (s.got < 1) {
            s.got += dt * 2.6;
            s.m.scale.setScalar(0.24 + 0.5 * s.got);
            s.m.material.opacity = 1 - s.got;
            if (s.got >= 1) s.m.visible = false;
          }
          continue;
        }
        s.m.rotation.z = Math.sin(K.time() * 2 + s.i) * 0.25;
        s.m.scale.setScalar(0.24 + 0.03 * Math.sin(K.time() * 4 + s.i));
        const hit = Math.min(Math.hypot(s.x - X - 0.4, s.y - mama.lift - 0.8), Math.hypot(s.x - uni.x, s.y - uni.lift - 0.5));
        if (hit < 0.95) {
          s.got = 0.01;
          sfx.note(RING[rung++ % RING.length], 0.6);
          wide = Math.min(1.5, wide + 0.45);
          confetti(s.x, s.y, 0.4, ['#fff3c4', '#ffe08a'], 5, S.starGeo, 1.2);
        }
      }
      // low over the sea their hooves are in the water; low over the land everything rustles
      if (mama.lift < 1.0 && base < 0.5 && v > 1 && K.every(0.14, K.time(), dt)) {
        const land = Object.entries(ISLES).some(([n, q]) => Math.abs(X - AT[n]) < q.r[0] - 1);
        confetti(X, 0.2, 0.3, land ? ['#8fb06a', '#e3b95b', '#f4c6dc'] : ['#dff1f6', '#9ccbe6', '#ffffff'], 5, S.bitGeo, 1.7);
        if (K.every(0.42, K.time(), dt)) land ? sfx.rustle() : sfx.splash(0.4);
      }
      cornRows.forEach((c, i) => {
        const d = c.position.x - X,
          k = Math.abs(d) < 3.6 && mama.lift < 2.2 ? 1 : 0;
        c.rotation.z += ((k ? -0.13 * Math.sign(d || 1) : Math.sin(K.time() * 1.4 + i) * 0.015) - c.rotation.z) * Math.min(1, dt * 5);
      });
    };
    /* ---------------- what they do as she comes by, and after ---------------- */
    const everybody = dt => {
      let n = 0;
      const line = friends.filter(q => q.state === 3).sort((a, b) => b.since - a.since);
      for (const q of friends) {
        const f = q.f,
          d = q.x - X;
        q.happy = Math.max(0, (q.happy || 0) - dt);
        f.show = q.happy > 0 || q.state === 1 ? (Math.floor(K.time() * 4 + q.ph) % 2 ? q.glad : q.rest) : q.rest;
        if (q.state < 3) {
          // (up out of the book together with their island)
          const k = soft(10.5, 8.2, d);
          f.g.visible = k > 0.02 && d > -14;
          f.g.scale.setScalar(Math.max(0.05, k));
          f.floatY = q.y;
          K.put(f, q.x, q.z);
          f.face = d < 0 ? 1 : -1;
        }
        if (q.how === 'springt' && f.g.visible) {
          const t = (K.time() * 0.55 + q.ph) % 1,
            up = t < 0.5 ? Math.sin(t * 2 * Math.PI) : 0;
          f.floatY = q.name === 'walvis' ? -0.5 : 0.35 + up * 1.7;
          f.lean = up * 0.25;
          if (K.every(1 / 0.55, K.time() + q.ph / 0.55, dt) && Math.abs(d) < 9) confetti(q.x, 0.4, q.z, ['#dff1f6', '#9ccbe6'], 9, S.bitGeo, 2.2);
        }
        if (q.how === 'zwemt') {
          if (q.state < 3) f.floatY = -1.15 + Math.sin(K.time() * 0.9) * 0.12;
          if (q.state >= 1 && q.state < 3) f.show = 1;
        }
        if (q.how === 'waadt' && q.state < 3) f.floatY = -4.4 + 4.4 * soft(9, 4.5, d);
        if (!q.state && d < 3.4 && stage === 'vlucht') greet(q);
        if (q.state === 1 && (q.t += dt) > 1.3 && d < -0.6 && !['blijft', 'springt'].includes(q.how)) {
          q.state = 2;
          q.t = 0;
          q.from = [q.x, f.floatY || 0, q.z];
          if (q.bal) {
            q.bal.visible = true;
            sfx.squeak();
          } else sfx.flutter?.();
        }
        if (q.state === 2) {
          q.t += dt;
          f.floatY = q.from[1] + soft(0.3, 2.4, q.t) * 1.6;
          if (q.t > 1.6) {
            q.state = 3;
            q.since = K.time();
            q.slot = null;
            followers++;
          }
        }
        if (q.state === 3) {
          // behind them, the last who came the nearest
          const i = line.indexOf(q),
            deep = q.how === 'waadt' || q.how === 'zwemt',
            gx = X - 4.3 - i * 1.75 - (q.f.W > 2 ? 0.8 : 0),
            gy = deep ? (q.how === 'zwemt' ? -1.05 : -2.5) : high(X) + clamp(h, 1.4, 4.6) * 0.5 + [1.1, 2.5, 0.2][i % 3] + Math.sin(K.time() * 1.2 + q.ph) * 0.25;
          q.sl ??= [f.x, f.floatY, f.z];
          q.sl[2] += ((deep ? -4.9 : -1.3 - (i % 3) * 0.7) - q.sl[2]) * Math.min(1, dt * 1.2);
          const st = Math.min(1, dt * 1.5);
          q.sl[0] += v * dt * 0.96 + (gx - q.sl[0]) * st * 0.7;
          q.sl[1] += (gy - q.sl[1]) * st;
          K.put(f, q.sl[0], q.sl[2]);
          f.floatY = q.sl[1];
          f.lean = Math.sin(K.time() * 1.7 + q.ph) * 0.07;
          f.face = 1;
          f.g.visible = f.x > cam - span * 0.75;
          f.g.scale.setScalar(1);
          n++;
        }
        if (q.bal) {
          q.bal.position.set(f.x, (f.floatY || 0) + f.H * 0.78, f.z - 0.06);
          const g = q.state === 2 ? soft(0, 0.7, q.t) : 1;
          q.bal.scale.setScalar(Math.max(0.01, g));
          q.bal.rotation.z = Math.sin(K.time() * 1.7 + q.ph) * 0.06;
          q.bal.visible = q.state >= 2 && f.g.visible;
        }
      }
      return n;
    };
    let popT = 0;
    const book = dt => {
      popT -= dt;
      for (const p of pops) {
        if (p.t < 0 && p.x - cam < span * 0.5 + (p.wide > 500 ? 3 : 1.2)) {
          p.t = 0;
          if (popT < 0) {
            sfx.fold(0.6);
            popT = 0.35;
          }
        }
        if (p.t < 0 || p.t > 6) continue;
        p.t += dt;
        const t = p.t / 0.95,
          e = t >= 1 ? 1 : 1 - (1 - t) ** 3 + Math.sin(t * Math.PI) * 0.16 * t;
        p.hinge.rotation.x = (-Math.PI / 2) * (1 - e);
        for (const l of p.lights) {
          const k = soft(l.late, l.late + 0.35, p.t);
          l.s.scale.setScalar(Math.max(0.01, l.size * k * (1 + 0.35 * Math.sin(Math.min(1, k) * Math.PI))));
        }
      }
      rim.rotation.z -= dt * 0.22;
      cabins.forEach((c, i) => {
        const a = rim.rotation.z + (i * Math.PI * 2) / 10;
        c.position.set(WX + Math.cos(a) * 3.8, 5.7 + Math.sin(a) * 3.8 - 1.2, -2.72);
      });
      const u = (K.time() * 0.17) % 1.25;
      train.forEach((g, i) => {
        const [x, y, r] = railAt(u - i * 0.062);
        g.visible = u - i * 0.062 > 0 && u - i * 0.062 < 1;
        g.position.set(x, y, -4.3 + i * 0.01);
        g.rotation.z = r;
      });
      beam.rotation.z = Math.sin(K.time() * 0.7) * 0.3 + 0.12;
      beam.scale.x = Math.cos(K.time() * 0.35) >= 0 ? 1 : -1;
      ship.rotation.z = Math.sin(K.time() * 0.9) * 0.035;
      stars3.position.x = 2 + K.time() * 0.75;
      stars3.position.y = 12.2 + Math.sin(K.time() * 0.4) * 0.5;
    };
    const place = dt => {
      // the picture: a little ahead of them; at the end far back, with everybody in it
      const far = stage === 'thuis' ? soft(0.5, 5.5, endT) : 0;
      span = mix(17, 34, far);
      const up = soft(0, 2.5, nestT) * (1 - soft(8.6, 11, nestT)),
        goalX = mix(X - 0.2, AT.kasteel - 9.5, far),
        goalH = high(X + 1) + mix(2.9, 5.7, far) + 1.5 * up;
      cam = goalX;
      camH = goalH;
      toy.look = [cam, 0];
      Object.assign(toy.shot, { span, ly: camH });
      back.position.x = cam;
      dots.forEach((o, i) => (o.position.x = -((cam * (0.05 + 0.03 * i)) % 8)));
      lune.position.y = 4.6 + camH * 0.62;
      for (const w of waves) {
        const p = 2 * w.k;
        w.m.position.x = Math.floor(cam / p) * p + ((K.time() * 0.3 * w.dir) % p);
      }
      lamp.position.set(X + 0.6, mama.lift + 1.6, 4.2);
      lamp.intensity = 4.5;
      void dt;
    };
    const players = () => {
      for (const [n, x] of JOINS) if (X > x && !B.is(n)) B.on(n, 1);
      const hush = nestT >= 0 && nestT < 9;
      for (const n of ['bas', 'trom']) if (B.is(n) || hush) B.on(n, hush ? 0 : X > JOINS.find(j => j[0] === n)[1] ? 1 : 0);
    };
    return {
      start: [X, 0],
      uni: [X + 2, 0],
      back: -30,
      shadow: { follow: 13 },
      shots: [{ name: 'vlucht', ...toy.shot, fx: 0, fz: 0, ax: X, az: 0 }],
      info: () => ({ part: 'vlucht', film: !!K.film(), playing: !!S.playing(), x: +X.toFixed(1), h: +h.toFixed(2), v: +v.toFixed(1), nest: +nestT.toFixed(1), stage, followers, rung, shows: friends.filter(q => q.f.g.visible).map(q => q.name).join() }),
      debug: { to: x => (X = cam = x) },
      step({ dt }) {
        dt = Math.min(dt, 0.05);
        K.step(dt);
        S.sunset(1);
        S.gala(0.85);
        if (first) {
          first = false;
          K.sister(X, 0);
          const from = new URLSearchParams(location.search).get('vanaf');
          if (from in AT) X = AT[from] - 17;
          B.start();
          B.on('lucht', 1);
          S.play(toy);
          S.cut?.('up in the air');
        }
        if (!S.playing() && stage !== 'weg') S.play(toy);
        everybody(dt);
        book(dt);
        place(dt);
        players();
        if (stage === 'vlucht' && X > AT.kasteel - 8.6) {
          stage = 'thuis';
          sfx.cheer();
        }
        if (stage === 'thuis' && (endT += dt)) {
          if (K.every(0.7, endT, dt)) confetti(AT.kasteel + Math.sin(endT * 7) * 5, 7 + Math.cos(endT * 5) * 2, -2, ['#f2c65c', '#e9849f', '#9ed9cf', '#fff3c4'], 16, S.starGeo, 3);
          if (endT > 9.5) {
            stage = 'weg';
            B.stop(1.5);
            chapter(S, 'feest');
          }
        }
      }
    };
  }
};
