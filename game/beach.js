// What stands on the beach (set-strand.js): folded card, like everything she walks round or builds.
//   palm         a leaning trunk of rings and a crown of fronds. A tap: it shakes, and a paper coconut drops: kick it about
//   parasol      a striped shade on a pole
//   lighthouse   red and white on its rock. A tap lights it, a tap puts it out; lit, two beams turn. At night it is on
//   sandcastle   a heap of sand, a bucket and a spade. Every tap she builds a piece more: a tower, a second, a wall and a
//                gate, a third tower, a flag. It stays as she left it. A tap on the finished castle: she jumps on it, and
//                it is a heap again
import { THREE, rng, paper, card, circlePts, slab } from './kit.js';
import { E, P, piece, line } from './cut.js';
import { ball } from './dog.js';
import { CARDS3 } from './cards3.js';

const mesh = (geo, col, o) => {
  const m = new THREE.Mesh(geo, paper(col, o));
  m.castShadow = m.receiveShadow = true;
  return m;
};
/** folded card: a few flat faces with crisp folds between them (flat shading), not a smooth round */
const folded = (geo, col) => mesh(geo, col, { extra: { flatShading: true } });
// palms, cut from paper (Oscar, 2026-12-01: "make everything but the world itself paper style ... just do it all"): a
// leaning trunk of rings, each ring a piece of card glued over the one below, under a crown of notched fronds and a bunch of
// coconuts. `v` (0..2) picks one of three cuts, each leaning its own way, so a row of palms is not one tree copied
function palmTree(v) {
  const L = [-42, 24, 52][v],
    bx = 160,
    by = 410;
  return {
    w: 320,
    h: 420,
    lean: L,
    draw(g) {
      const R = rng(81 + v * 17),
        T = [bx + L, 128],
        Q = [bx - L * 0.1, 260],
        at = t => [
          (1 - t) * (1 - t) * bx + 2 * (1 - t) * t * Q[0] + t * t * T[0],
          (1 - t) * (1 - t) * by + 2 * (1 - t) * t * Q[1] + t * t * T[1]
        ];
      // the trunk: seven rings from the foot up, each a little narrower, the upper one lying over the lower
      for (let i = 0; i < 7; i++) {
        const t0 = i / 7,
          t1 = Math.min(1, (i + 1) / 7 + 0.03),
          [x0, y0] = at(t0),
          [x1, y1] = at(t1),
          a = Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2,
          w0 = 14 - t0 * 6,
          w1 = 12.5 - t1 * 6,
          c = Math.cos(a),
          s = Math.sin(a);
        piece(
          g,
          i % 2 ? '#b98a5a' : '#a97a4e',
          P([
            [x0 + c * w0, y0 + s * w0],
            [x1 + c * w1, y1 + s * w1],
            [x1 - c * w1, y1 - s * w1],
            [x0 - c * w0, y0 - s * w0]
          ]),
          0.5
        );
      }
      // the fronds: a notched leaf each, arching out and down; the drooping ones behind, the rising ones in front
      const frond = (deg, len, droop, col) => {
        const a = (deg * Math.PI) / 180,
          n = 12,
          mid = [],
          up = [],
          dn = [];
        for (let k = 0; k <= n; k++) {
          const t = k / n;
          mid.push([T[0] + Math.cos(a) * len * t, T[1] + Math.sin(a) * len * t + droop * len * t * t]);
        }
        for (let k = 1; k < n; k++) {
          const [px, py] = mid[k - 1],
            [nx, ny] = mid[k + 1],
            d = Math.hypot(nx - px, ny - py) || 1,
            ox = -(ny - py) / d,
            oy = (nx - px) / d,
            hw = 17 * Math.pow(Math.sin((Math.PI * k) / n), 0.7) * (k % 2 ? 1 : 0.5);
          up.push([mid[k][0] + ox * hw, mid[k][1] + oy * hw]);
          dn.push([mid[k][0] - ox * hw, mid[k][1] - oy * hw]);
        }
        piece(g, col, P([mid[0], ...up, mid[n], ...dn.reverse()]), 0.7);
        line(g, 'rgba(70,90,50,.35)', 1.6, mid.slice(1, -1));
      };
      const lens = () => 100 + R() * 22;
      frond(158, lens(), 0.5, '#7fa676');
      frond(22, lens(), 0.5, '#7fa676');
      frond(-172, lens(), 0.55, '#93b071');
      frond(-8, lens(), 0.55, '#93b071');
      // the coconuts, hanging under the crown
      for (const [dx, dy] of [
        [-11, 13],
        [10, 15],
        [0, 25]
      ])
        piece(g, dy > 20 ? '#7a5a3e' : '#8d6a48', E(T[0] + dx, T[1] + dy, 10, 10.5), 0.6);
      frond(-138, lens(), 0.6, '#7fa676');
      frond(-42, lens(), 0.6, '#7fa676');
      frond(-108 + (R() - 0.5) * 10, lens() * 0.85, 0.75, '#93b071');
      frond(-74 + (R() - 0.5) * 10, lens() * 0.85, 0.75, '#a3bd80');
      piece(g, '#93b071', E(T[0], T[1] - 2, 11, 8), 0.5);
    }
  };
}

export function palm(S, x, y, z, seed = 1, h = 2.5) {
  const v = seed % 3,
    D = palmTree(v),
    H = (h * 420) / 282,
    W = (H * D.w) / D.h,
    px = (D.lean / D.w) * W, // (where the crown is, sideways from the foot: the coconut falls from there)
    py = h;
  // a tap: it shakes (paper.js wobbles every paper tree) and the coconut drops
  let onTap = () => {};
  const t = S.cardTree(x, z, y, 'palm|' + v, D, H, { top: py, r: 0.14, tap: () => onTap() });
  // the coconut: a paper card (cards3.js). A shake and it drops; on the sand it is a ball she can kick (Oscar: "the coconuts
  // falling from the trees should be paper. let us kick them"). Kicked far away, the next shake drops a new one
  const nut = ball(S, x + px + 0.25, y, z + 0.3, undefined, 'kokos' + seed, CARDS3.kokosnoot);
  nut.f.g.visible = false;
  let fall = -1,
    nuts = 0,
    taps = 0,
    down = false;
  const [wx, wz] = S.at([x, z]);
  onTap = () => {
    taps++;
    const away = !down || Math.hypot(nut.x - (wx + px + 0.25), nut.z - (wz + 0.3)) > 2.5;
    if (fall < 0 && away) {
      nuts++;
      fall = 0;
      down = false;
      nut.x = wx + px + 0.25;
      nut.z = wz + 0.3;
      nut.vx = nut.vz = nut.vy = 0;
      nut.f.g.visible = true;
    }
  };
  return {
    nut,
    tree: t,
    state: () => ({ taps, nuts, down, at: [nut.x, nut.z], kicks: nut.kicks }),
    step({ dt }) {
      if (fall >= 0) {
        fall += dt;
        const yy = py - 0.15 - 4.9 * fall * fall;
        nut.f.x = nut.x;
        nut.f.z = nut.z;
        nut.f.lift = Math.max(0.02, yy);
        nut.f.tilt = fall * 6;
        if (yy <= 0.05) {
          fall = -1;
          down = true;
          nut.lift = 0;
          nut.vy = 1.2;
          nut.kick(0.3, 0.2, 0.6, 1.2);
          nut.kicks--;
          S.sfx.thud();
          S.confetti(nut.x, y + 0.1, nut.z, ['#ecd3a0', '#f7ecd0'], 6, undefined, 1.3);
        }
      } else if (down) nut.step(dt);
    }
  };
}

export function parasol(S, x, y, z, a = '#e98f8f', b = '#fbf5ea') {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  S.root.add(g);
  const pole = mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.7, 6), '#efe8dc');
  pole.position.y = 0.85;
  pole.rotation.z = 0.08;
  g.add(pole);
  for (let i = 0; i < 8; i++) {
    const s = mesh(new THREE.ConeGeometry(0.95, 0.36, 1, 1, true, (i / 8) * Math.PI * 2, Math.PI / 4), i % 2 ? a : b, {
      side: THREE.DoubleSide
    });
    s.position.set(-0.07, 1.72, 0);
    s.rotation.z = 0.08;
    g.add(s);
  }
  S.solid({ x, z, r: 0.08 });
}

let glowT = null,
  beamT = null;
/** a soft round glow: bright in the middle, gone at the edge */
export function glowTex() {
  if (glowT) return glowT;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d'),
    r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)');
  r.addColorStop(0.18, 'rgba(255,240,210,.75)');
  r.addColorStop(0.5, 'rgba(255,220,170,.22)');
  r.addColorStop(1, 'rgba(255,210,160,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  glowT = new THREE.CanvasTexture(c);
  glowT.colorSpace = THREE.SRGBColorSpace;
  return glowT;
}
/** a beam: strong at the lamp (the cone's tip, the top of the texture), fading to nothing at its far end and at its sides */
export function beamTex() {
  if (beamT) return beamT;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 256;
  const g = c.getContext('2d'),
    v = g.createLinearGradient(0, 0, 0, 256);
  v.addColorStop(0, 'rgba(255,255,255,.9)');
  v.addColorStop(0.25, 'rgba(255,255,255,.35)');
  v.addColorStop(0.7, 'rgba(255,255,255,.08)');
  v.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = v;
  g.fillRect(0, 0, 64, 256);
  beamT = new THREE.CanvasTexture(c);
  beamT.colorSpace = THREE.SRGBColorSpace;
  return beamT;
}

export function sandcastle(S, x, y, z) {
  const { girl, sfx } = S,
    g = new THREE.Group();
  g.position.set(x, y, z);
  S.root.add(g);
  const SAND = '#e6c98f',
    SAND2 = '#dcbb7c',
    [wx, wz] = S.at([x, z]);
  /* every piece is made in sand, and again in the colours of a drink that is poured over it: `dye` = { bands: its colours from the bottom up, top: what
     its battlements are (foam, or the last colour) } */
  const SANDY = { bands: [SAND], top: SAND2 };
  const heap = dye => {
    const h = new THREE.Group(),
      c = dye.bands[0];
    h.add(slab(circlePts(0.85, 7, 20), 0.07, 0.07, paper(c), paper(dye === SANDY ? SAND2 : c)));
    return h;
  };
  const tower = (px, pz, r, h) => dye => {
    const t = new THREE.Group(),
      n = dye.bands.length,
      wide = k => r * (1 - 0.12 * k);
    // (six folded sides, a battlement on each)
    dye.bands.forEach((c, i) => {
      const b = folded(new THREE.CylinderGeometry(wide((i + 1) / n), wide(i / n), h / n, 6, 1, i < n - 1, Math.PI / 6), c);
      b.position.y = (h * (i + 0.5)) / n;
      t.add(b);
    });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2,
        c = mesh(new THREE.BoxGeometry(r * 0.42, r * 0.42, r * 0.22), dye.top);
      c.position.set(Math.sin(a) * r * 0.66, h + r * 0.2, Math.cos(a) * r * 0.66);
      c.rotation.y = a;
      t.add(c);
    }
    t.position.set(px, 0.07, pz);
    return t;
  };
  const wall = dye => {
    const w = new THREE.Group(),
      n = dye.bands.length;
    dye.bands.forEach((c, i) => {
      const b = mesh(new THREE.BoxGeometry(1.0, 0.26 / n, 0.16), dye === SANDY ? SAND2 : c);
      b.position.set(0, 0.07 + (0.26 * (i + 0.5)) / n, 0.12);
      w.add(b);
    });
    const gate = card(
      [
        [-0.1, 0],
        [-0.1, 0.13],
        [0, 0.2],
        [0.1, 0.13],
        [0.1, 0]
      ],
      0.02,
      paper('#a98a5a')
    );
    gate.position.set(0, 0.07, 0.21);
    w.add(gate);
    return w;
  };
  const flag = (() => {
    const f = new THREE.Group();
    const p = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.42, 4), '#8d6a48');
    p.position.y = 0.21;
    f.add(p);
    const c = card(
      [
        [0, 0],
        [0.22, -0.07],
        [0, -0.14]
      ],
      0.012,
      paper('#e98f8f', { side: THREE.DoubleSide })
    );
    c.position.set(0.01, 0.42, 0);
    f.add(c);
    f.position.set(0, 0.07 + 0.62, -0.12);
    return f;
  })();
  const MADE = [tower(-0.5, 0.12, 0.2, 0.34), tower(0.5, 0.12, 0.2, 0.34), wall, tower(0, -0.12, 0.25, 0.58)],
    // (one small tower stands there from the start, turned out of a bucket: so the heap reads as a sandcastle begun)
    FIRST = [tower(-0.12, 0.5, 0.13, 0.2), heap];
  const parts = [...MADE.map(m => m(SANDY)), flag],
    first = FIRST.map(m => m(SANDY));
  parts.forEach(p => {
    p.visible = true;
    p.userData.live = true;
    g.add(p);
    S.glue(p);
    p.visible = false;
  });
  first.forEach(p => {
    p.userData.live = true;
    g.add(p);
    S.glue(p);
  });
  /* in the colours of a drink: a second skin on each piece, over the sand one that is then out of sight (but still there for a finger) */
  const dyed = []; // { p, skin, t }
  let paint = null; // { dye, order, next, t }
  const sheets = p => p.children.filter(c => c.name === 'baked');
  const wash = () => {
    for (const { p, skin } of dyed.splice(0)) {
      skin.removeFromParent();
      skin.traverse(o => o.isMesh && o.parent?.name === 'baked' && o.geometry.dispose());
      for (const q of sheets(p)) q.visible = true;
    }
    paint = null;
  };
  const dip = (p, make) => {
    const skin = make(paint.dye);
    // (the place of the piece is the piece's own)
    skin.position.set(0, 0, 0);
    skin.userData.live = true;
    for (const q of sheets(p)) q.visible = false;
    p.add(skin);
    S.glue(skin);
    dyed.push({ p, skin, t: 0 });
  };
  // the bucket and the spade lie beside it
  const bucket = folded(new THREE.CylinderGeometry(0.13, 0.1, 0.2, 6, 1, false, Math.PI / 6), '#7fbcc0');
  bucket.position.set(1.05, 0.1, 0.35);
  g.add(bucket);
  const spade = mesh(new THREE.BoxGeometry(0.05, 0.02, 0.34), '#e98f8f');
  spade.position.set(1.3, 0.02, 0.1);
  spade.rotation.y = 0.5;
  g.add(spade);
  S.solid({ x, z, r: 0.5 });
  let stage = 0,
    built = 0,
    stomps = 0,
    t = -1,
    job = null;
  const show = () =>
    parts.forEach((p, i) => {
      p.visible = i < stage;
    });
  const dust = n => S.confetti(wx, y + 0.3, wz + 0.2, ['#ecd3a0', '#f7ecd0', '#e2c58a'], n, undefined, 1.8);
  // her unicorn, coming after her, stopped right on the castle, and every tap meant for it was on the unicorn: while she
  // is beside the castle it walks on round the back of it and stands behind her
  let shoo = null;
  const makeRoom = dt => {
    const u = S.uni,
      by = (f, r) => Math.hypot(f.x - wx, f.z - wz) < r;
    if (!shoo) {
      if (!u || u.away || u.busy || u.lift || S.playing() || girl.walking || !by(girl, 1.7) || !by(u, 1.0)) return;
      shoo = [
        [wx, wz - 1.0],
        [girl.x - 0.45, girl.z - 0.85]
      ];
      u.busy = true;
    }
    const [tx, tz] = shoo[0],
      dx = tx - u.x,
      dz = tz - u.z,
      d = Math.hypot(dx, dz),
      st = Math.min(d, 2 * dt);
    if (d < 0.05) shoo.shift();
    else {
      u.x += (dx / d) * st;
      u.z += (dz / d) * st;
      u.view = 'side';
      u.walking = true;
      if (Math.abs(dx) > 0.1) u.face = Math.sign(dx);
    }
    if (!shoo.length || u.away || girl.walking || S.playing()) {
      shoo = null;
      u.busy = u.walking = false;
    }
  };
  S.tap(g, () => {
    if (S.playing() || t >= 0) return;
    S.walkThen(
      wx - 1.2,
      wz + 0.3,
      () => {
        if (t >= 0) return;
        girl.view = 'side';
        girl.face = 1;
        job = stage < parts.length ? 'build' : 'stomp';
        t = 0;
        if (job === 'stomp') {
          girl.hopV = 3.4;
          sfx.hop();
        } else {
          girl.hopV = 1.2;
          sfx.thud();
        }
      },
      1.3
    );
  });
  return {
    state: () => ({ stage, built, stomps, busy: t >= 0, dyed: dyed.length }),
    busy: () => t >= 0,
    at: [wx, wz],
    /** the top of what stands there, in the world: what is poured comes down on it */
    top: () => new THREE.Vector3(wx, y + (stage > 3 ? 0.75 : stage > 0 ? 0.45 : 0.3), stage > 3 ? wz - 0.05 : wz + 0.2),
    /** it takes these colours (from the bottom up), from the top down, piece by piece; `foam`: white on top. So it stays until it is jumped flat */
    dye(bands, foam) {
      wash();
      // (all its pieces, those she has yet to build as well)
      const all = [3, 0, 1, 2].map(i => [parts[i], MADE[i]]);
      paint = { dye: { bands, top: foam || bands.at(-1) }, order: [...all, [first[0], FIRST[0]], [first[1], FIRST[1]]], t: 0 };
    },
    step({ dt }) {
      makeRoom(dt);
      if (paint?.order.length && (paint.t -= dt) <= 0) {
        const [p, make] = paint.order.shift();
        dip(p, make);
        // (a piece that is not there yet takes no time)
        paint.t = p.visible ? 0.13 : 0;
        if (p.visible) S.confetti(wx + p.position.x, y + 0.4, wz + p.position.z + 0.2, paint.dye.bands, 4, undefined, 1.5);
      }
      for (const q of dyed) {
        if (q.t >= 0.35) continue;
        q.t = Math.min(0.35, q.t + dt);
        const k = Math.sin((q.t / 0.35) * Math.PI);
        q.p.scale.set(1 + 0.08 * k, 1 + 0.16 * k, 1 + 0.08 * k);
      }
      if (t < 0) return;
      t += dt;
      if (job === 'build' && t > 0.35) {
        stage++;
        built++;
        show();
        dust(7);
        t = -1;
        if (stage === parts.length) {
          sfx.hello();
          S.confetti(wx, y + 1.0, wz, ['#e98f8f', '#f2c65c', '#9ed9cf', '#bba6ea'], 16, undefined, 2.4);
        } else sfx.hop();
      } else if (job === 'stomp' && t > 0.5) {
        stage = 0;
        stomps++;
        show();
        if (paint) S.confetti(wx, y + 0.4, wz + 0.2, paint.dye.bands, 16, undefined, 2);
        wash();
        dust(26);
        sfx.thud();
        t = -1;
      }
    }
  };
}
