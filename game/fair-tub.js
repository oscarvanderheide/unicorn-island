// The mixing tub in the fair's workshop: four big buckets of paint on the bench under the shelves, a low wide tub on the floor before them.
//   a bucket   a tap: it hops off the bench, pours itself out into the tub and hops back, as full as before. The paint in the tub is all that went in,
//              mixed as paint mixes: yellow and blue make green, white makes it soft. More of one than of another shows
//   the tub    she walks in and out over its low rim: her shoes, and the pogo stick's stamp, have the colour that is in it
//   the plug   a tap: the paint gurgles out, and she can begin again
// The first time a bucket goes by itself, so it is seen how it works; as long as her shoes are dry one of them hops now and then.
import { THREE, card, slab, circlePts, paper, whiteEdge } from './kit.js';
import { E, C, U, P, piece, ink } from './cut.js';
import { standCard } from './cardfield.js';
import { LINES } from './fair.js';

export const TUB = [9.85, 11.6]; // north of the big roll's way to the stage door
const R = 1.12, // the tub, to the inside of its rim
  RIM = 0.3,
  TALL = 0.92, // a bucket
  BENCH = 0.72,
  FULL = 5, // so many buckets fit in
  POUR = [0.5, 0.72, 1.35, 1.55, 2.1]; // over the tub, tipped, empty, upright, home
const PAINTS = [
  { col: '#e8606b', is: [1, 0, 0, 0] },
  { col: '#f5cc3f', is: [0, 1, 0, 0] },
  { col: '#5aa5e0', is: [0, 0, 1, 0] },
  { col: '#fdf8ec', is: [0, 0, 0, 1] }
];
const ease = k => ((k = Math.max(0, Math.min(1, k))), k * k * (3 - 2 * k)),
  lerp = (a, b, k) => a + (b - a) * k,
  part = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)),
  hex = c => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
// what red, yellow and blue make together, each there or not
// (paler than on the buckets: lying flat in the lamplight a colour comes out a good deal deeper)
const FLAT = { '000': '#fdf8ec', 100: '#ec8a8f', '010': '#f5da66', '001': '#8cc2e8', 110: '#f5ae70', '011': '#97d18c', 101: '#b69ddf', 111: '#b18d76' };
// (and as a print on white paper, where a pale colour hardly shows)
const PRINT = { '000': '#e9e2d2', 100: '#e8737b', '010': '#efc53c', '001': '#64ace0', 110: '#f0964f', '011': '#74be6e', 101: '#9c7dd4', 111: '#9c7058' };
/** the colour of so much red, yellow, blue and white */
function mixed([r, y, b, w], CUBE = FLAT) {
  const top = Math.max(r, y, b);
  if (!top) return CUBE['000'];
  const q = [r / top, y / top, b / top],
    out = [0, 0, 0];
  for (const [k, c] of Object.entries(CUBE)) {
    const part = [...k].reduce((a, on, i) => a * (on === '1' ? q[i] : 1 - q[i]), 1);
    rgb(c).forEach((v, i) => (out[i] += v * part));
  }
  const pale = (w / (r + y + b + w)) * 0.7;
  return hex(out.map((v, i) => lerp(v, rgb(CUBE['000'])[i], pale)));
}
/** a big bucket, its paint up to the rim and down its side */
const bucket = col => ({
  w: 112,
  h: 120,
  draw(g) {
    piece(g, '#a9b3bd', U(C(12, 34, 6, 62, 3), C(100, 34, 106, 62, 3)));
    piece(g, '#d3dade', P([[9, 26], [103, 26], [92, 114], [20, 114]]));
    ink(g, 'rgba(90,100,120,.2)', C(19, 92, 93, 92, 3));
    piece(g, col, U(E(56, 26, 47, 15), C(30, 32, 31, 66, 8), C(50, 34, 50, 50, 7), C(78, 34, 77, 58, 6)), 0.6);
    ink(g, 'rgba(255,255,255,.5)', E(40, 22, 15, 4, -0.1));
  }
});

export function tub(S) {
  const { sfx, root } = S,
    [ox, oz] = S.at([0, 0]),
    [TX, TZ] = TUB;

  /* ---------------- the tub ---------------- */
  const it = new THREE.Group();
  it.position.set(TX, 0, TZ);
  it.userData.live = it.userData.walkIn = true;
  root.add(it);
  // (staves round and round, the front ones lower than her knees; two hoops)
  const N = 22;
  for (let i = 0; i < N; i++) {
    const a = ((i + 0.5) / N) * Math.PI * 2,
      w = (Math.PI * (R + 0.06)) / N,
      m = card([[-w, 0], [w, 0], [w * 1.03, RIM], [-w * 1.03, RIM]], 0.09, paper(i % 2 ? '#d79a63' : '#c98a55'), whiteEdge);
    m.position.set(Math.sin(a) * (R + 0.06), 0, Math.cos(a) * (R + 0.06));
    m.rotation.y = a;
    it.add(m);
  }
  const hoop = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.125, R + 0.125, 0.06, 44, 1, true), paper('#8f7fc0', { side: THREE.DoubleSide }));
  hoop.position.y = 0.15;
  it.add(hoop, slab(circlePts(R, 5), 0.03, 0.01, paper('#8a5a3c'), whiteEdge));

  /* ---------------- the paint in it: a drawing, so that a new colour can be seen to swirl in ---------------- */
  const cv = document.createElement('canvas');
  cv.width = cv.height = 192;
  const g2 = cv.getContext('2d'),
    map = new THREE.CanvasTexture(cv);
  map.colorSpace = THREE.SRGBColorSpace;
  const paint = new THREE.Mesh(new THREE.CircleGeometry(R + 0.01, 40), new THREE.MeshStandardMaterial({ map, roughness: 0.7, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.32 }));
  paint.rotation.x = -Math.PI / 2;
  paint.receiveShadow = true;
  it.add(paint);
  let has = [0, 0, 0, 0], // buckets of red, yellow, blue, white
    now = null, // { col }: what a shoe gets in it
    level = 0,
    from = '#fdf8ec', // what it was before the last bucket, that bucket's colour, and how long ago
    fresh = null,
    since = 9,
    out = 0,
    turn = 0;
  const sum = () => has.reduce((a, b) => a + b, 0);
  const draw = () => {
    const k = ease(since / 2.4),
      to = now?.flat || from,
      c = rgb(from).map((v, i) => lerp(v, rgb(to)[i], k));
    g2.fillStyle = hex(c);
    g2.fillRect(0, 0, 192, 192);
    g2.save();
    g2.translate(96, 96);
    g2.rotate(turn);
    g2.lineCap = 'round';
    // (three arms of the new colour, longer and thinner as it is stirred in; a few light rings stay)
    const arm = (col, alpha, wide, off) => {
      g2.strokeStyle = col;
      g2.globalAlpha = alpha;
      for (let j = 0; j < 3; j++) {
        g2.beginPath();
        for (let s = 0; s <= 30; s++) {
          const q = s / 30,
            a = off + (j * Math.PI * 2) / 3 + q * (1.2 + k * 4.4),
            r = 6 + q * (34 + 58 * Math.min(1, since / 1.2));
          g2[s ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
        }
        g2.lineWidth = wide;
        g2.stroke();
      }
    };
    if (fresh && k < 1) arm(fresh, 1 - k * k, 34 - 22 * k, 0);
    arm('#ffffff', 0.2, 4, 1);
    g2.restore();
    map.needsUpdate = true;
  };
  const add = p => {
    if (sum() >= FULL) has = has.map(v => (v * (FULL - 1)) / FULL);
    const pure = mixed(p.is);
    from = now ? now.flat : pure;
    has = has.map((v, i) => v + p.is[i]);
    now = { col: mixed(has, PRINT), flat: mixed(has) };
    fresh = pure;
    since = out = 0;
  };

  /* ---------------- the plug: a fat cork on a string, at the front ---------------- */
  const plug = new THREE.Group();
  plug.userData.live = plug.userData.walkIn = plug.userData.tapWhenVisible = true;
  plug.position.set(TX + 1.2, 0, TZ + 1.0);
  plug.rotation.y = 0.35;
  plug.scale.setScalar(1.35);
  {
    const ring = card(circlePts(0.19, 8, 20), 0.07, paper('#f0c04e'), whiteEdge, [circlePts(0.1, 9, 16)]),
      cork = card([[-0.14, 0], [0.14, 0], [0.18, 0.22], [-0.18, 0.22]], 0.16, paper('#e8786e'), whiteEdge);
    cork.position.y = 0.05;
    ring.position.y = 0.42;
    plug.add(cork, ring);
  }
  root.add(plug);
  let tug = 0;
  const empty = () => {
    tug = 1;
    sfx.pop();
    if (!now || out) return;
    out = 0.001;
    sfx.splash(0.5);
  };
  S.tap(plug, empty, 'verfstop');
  // a tap on the tub: into it with both feet, and a hop so it splashes
  S.tap(
    it,
    () =>
      S.walkThen(ox + TX, oz + TZ, () => {
        S.girl.hopV = 2.6;
        if (now) S.confetti(ox + TX, 0.25, oz + TZ + 0.2, [now.col, '#fff6ee'], 12, undefined, 2.2);
        sfx.splash(now ? 0.9 : 0.1);
      }, 0.35),
    'verfkuip'
  );

  /* ---------------- the buckets, on the bench ---------------- */
  const X0 = LINES.barn.x0 + 0.62,
    GAP = 0.93;
  const list = PAINTS.map((p, i) => {
    const g = new THREE.Group(),
      c = standCard(bucket(p.col), TALL, 2),
      home = [X0 + GAP * i, BENCH, LINES.barn.z + 0.72],
      side = i < 2 ? -1 : 1;
    // (it tips over its foot's middle)
    c.position.y = -TALL * 0.4;
    g.userData.live = g.userData.tapWhenVisible = g.userData.walkIn = true;
    g.add(c);
    root.add(g);
    // what runs out of it: a strip of paper, from its rim down into the tub
    const run = card([[-0.13, 0], [0.13, 0], [0.09, -0.5], [0.12, -1], [-0.12, -1], [-0.08, -0.5]], 0.03, paper(mixed(p.is), { extra: { emissive: mixed(p.is), emissiveIntensity: 0.45 } }), whiteEdge);
    run.userData.live = run.userData.walkIn = true;
    run.visible = false;
    root.add(run);
    const q = { p, i, g, run, home, side, t: 9, hop: 0, over: [TX + side * 0.72, 1.42, TZ - 0.12 + i * 0.09] };
    S.tap(g, () => tip(q), 'verfemmer' + i);
    return q;
  });
  let poured = 0;
  const tip = q => {
    if (q.t < POUR[4]) return;
    q.t = 0;
    sfx.boing();
    sfx.note([523, 659, 784, 988][q.i]);
  };

  return {
    /** the paint at that spot of the floor, or null */
    paintAt: (x, z) => (now && !out && Math.hypot(x - TX, z - TZ) < R - 0.1 ? now : null),
    /** there is paint in it, and no bucket on its way */
    still: () => !!now && !out && since > 1.6 && list.every(q => q.t >= POUR[4]),
    /** as after a reload: with some blue in it, or not touched yet */
    reset(used) {
      has = [0, 0, 0, 0];
      now = null;
      out = level = 0;
      poured = used ? 1 : 0;
      for (const q of list) q.t = 9;
      if (used) {
        add(PAINTS[2]);
        since = 9;
        level = 1;
      }
      draw();
    },
    /** calling: she is in the workshop with dry shoes */
    step(dt, time, calling, unseen) {
      it.visible = plug.visible = !unseen;
      if (calling && !poured && list.every(q => q.t > 8)) {
        poured = 1;
        list[2].t = -0.9;
      }
      for (const q of list) {
        const was = q.t;
        q.t = Math.min(9, q.t + dt);
        const t = q.t,
          [a, b, c, d, e] = POUR,
          there = ease(part(t, 0, a)) - ease(part(t, d, e)),
          up = Math.sin(part(t, 0, a) * Math.PI) + Math.sin(part(t, d, e) * Math.PI),
          lean = ease(part(t, a, b)) - ease(part(t, c, d));
        if (was < 0 && t >= 0) sfx.boing();
        if (was < b && t >= b) {
          sfx.splash(0.8);
          poured++;
          add(q.p);
          S.confetti(ox + TX + q.side * 0.2, 0.35, oz + TZ, [q.p.col, '#fff6ee'], 10, undefined, 1.9);
        }
        if (was < e && t >= e) {
          q.hop = 1;
          sfx.thud(0.3);
        }
        q.hop = Math.max(0, q.hop - dt * 3.5);
        // (dry shoes: now and then one of them stirs)
        const stir = calling && t >= e ? Math.max(0, Math.sin(time * 1.5 + q.i * 1.57) - 0.9) * 1.4 : t < 0 ? 0.12 : 0;
        q.g.visible = !unseen;
        q.g.position.set(
          lerp(q.home[0], q.over[0], there),
          lerp(q.home[1], q.over[1], there) + up * 0.55 + TALL * 0.4 + stir * 0.4,
          lerp(q.home[2], q.over[2], there)
        );
        q.g.rotation.z = q.side * -1.95 * lean * 1 + Math.sin(time * 19) * stir * 0.5;
        q.g.scale.set(1 + 0.12 * q.hop, 1 - 0.14 * Math.sin(q.hop * Math.PI), 1);
        // the paint falls from the lower rim
        const f = part(t, b - 0.1, b + 0.05),
          gone = part(t, c - 0.12, c + 0.05);
        q.run.visible = !unseen && f > 0 && gone < 1;
        const rimX = q.g.position.x - q.side * 0.52,
          rimY = q.g.position.y - 0.12,
          deep = rimY - 0.1;
        q.run.position.set(rimX, rimY - deep * gone, q.g.position.z + 0.12);
        q.run.scale.set(1 + 0.1 * Math.sin(time * 23), Math.max(0.01, deep * (f - gone)), 1);
      }
      if (out) {
        // round and down it goes
        out += dt;
        if (Math.floor(out / 0.28) !== Math.floor((out - dt) / 0.28)) sfx.splash(0.25);
        if (out > 1.3) {
          has = [0, 0, 0, 0];
          now = null;
          out = 0;
        }
      }
      const high = now ? (out ? 1 - ease(out / 1.3) : Math.min(1, 0.55 + sum() * 0.12)) : 0;
      level = lerp(level, high, 1 - Math.exp(-dt * (out ? 14 : 3)));
      paint.visible = !unseen && level > 0.03;
      paint.position.y = 0.035 + level * 0.15;
      since += dt;
      turn += dt * (out ? 9 : 0.25 + 3.2 * Math.exp(-since * 1.1));
      if (paint.visible) draw();
      tug *= Math.exp(-dt * 3);
      plug.position.y = 0.3 * Math.sin(Math.min(1, tug * 1.2) * Math.PI) + (out ? 0.25 : 0);
      plug.rotation.z = Math.sin(time * 21) * 0.25 * tug;
    },
    state: () => ({ col: now?.col || null, has: has.map(v => +v.toFixed(2)), busy: list.filter(q => q.t < POUR[4]).length })
  };
}
