// The witch's hut: an old thing of crooked boards that the wood is slowly taking back, patched wherever a spell went wrong.
// One mishap can be read from left to right: a bottle of growing potion fell over by the door, a vine shot up out of the
// puddle, and on the roof hangs what came of it: a pumpkin that went right through the shingles. (There is a bigger one on
// the village's bridge.)
//   a tap         she walks up; the chimney hiccups and coughs out a cloud in the wrong shape: a fish, a duck, a boot
//   the door      in to her room, with the wand (set-heksenkamer.js), once she has met the witch
//   the light     among her pines it is a little green and dim; the crooked windows are always lit
// Where she, her pot and the films are (west and south of the door: folk.js) nothing of the hut may stand.
import { THREE, paper, card, slab, blob, circlePts } from './kit.js';
import { E, C, P as CUT, piece, ink } from './cut.js';
import { standCard } from './cardfield.js';

const m3 = (geo, col) => {
  const m = new THREE.Mesh(geo, paper(col));
  m.castShadow = m.receiveShadow = true;
  return m;
};
const smooth = k => {
  k = Math.max(0, Math.min(1, k));
  return k * k * (3 - 2 * k);
};
/** a little cloud of smoke cut from card: five round bumps, `r` across, as an outline [x, y] */
function cloudPuff(r) {
  const pts = [];
  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * Math.PI * 2,
      k = 0.82 + 0.18 * Math.abs(Math.cos(a * 2.5));
    pts.push([Math.cos(a) * r * k, Math.sin(a) * r * k * 0.9]);
  }
  return pts;
}
/** a pumpkin cut from paper: ribs of orange side by side, a curly green stem. `v` gives each its own lean */
const PUMPKIN = v => ({
  w: 120,
  h: 96,
  draw(g) {
    const lean = (v - 1) * 3;
    piece(g, '#6f9057', C(60, 34, 64 + lean, 12, 4.5, 3.5), 0.5);
    for (const [dx, rx, c] of [
      [-28, 22, '#d9782f'],
      [28, 22, '#d9782f'],
      [-12, 24, '#e8893a'],
      [12, 24, '#e8893a'],
      [0, 20, '#ef9a4c']
    ])
      piece(g, c, E(60 + dx, 60, rx, 26), 0.6);
    ink(g, 'rgba(255,245,220,.25)', E(50, 50, 6, 10, 0.2));
    piece(g, '#86ad6e', E(76 + lean, 30, 9, 4, -0.5), 0.4);
  }
});
/** the bottle that fell over, its cork beside it */
const BOTTLE = {
  w: 120,
  h: 64,
  draw(g) {
    piece(g, '#a9cfc4', E(76, 38, 28, 19), 0.6);
    piece(g, '#a9cfc4', CUT([[24, 34], [54, 28], [54, 48], [24, 46]]), 0.4);
    ink(g, '#8fcf7e', CUT([[26, 41], [54, 40], [98, 42], [92, 54], [60, 54], [26, 46]]));
    ink(g, 'rgba(255,255,255,.55)', E(80, 27, 12, 3));
    piece(g, '#F4ECDC', CUT([[66, 32], [86, 32], [86, 46], [66, 46]]), 0.3);
    ink(g, '#d9782f', E(76, 39, 6, 5));
  }
};
// the shapes the chimney coughs up, as outlines about 1 wide
const COUGHS = [
  // a fish
  [[-0.5, 0], [-0.3, 0.2], [0, 0.27], [0.22, 0.13], [0.32, 0.06], [0.52, 0.25], [0.48, 0], [0.52, -0.25], [0.32, -0.06], [0.22, -0.13], [0, -0.27], [-0.3, -0.2]],
  // a duck
  [[-0.55, 0.2], [-0.38, 0.26], [-0.32, 0.4], [-0.16, 0.44], [-0.04, 0.32], [-0.06, 0.12], [0.12, 0.08], [0.32, 0.12], [0.54, 0.26], [0.46, -0.08], [0.26, -0.26], [-0.1, -0.28], [-0.3, -0.14], [-0.3, 0.04], [-0.38, 0.14]],
  // a boot
  [[-0.05, 0.48], [0.3, 0.48], [0.28, 0], [0.34, -0.4], [-0.45, -0.4], [-0.5, -0.22], [-0.36, -0.1], [-0.08, -0.02]]
].map(p => p.slice().reverse());
/** a band `w` wide along a line of points, thinner towards its end */
function band(line, w) {
  const L = [],
    R = [];
  line.forEach(([x, y], i) => {
    const [ax, ay] = line[Math.max(0, i - 1)],
      [bx, by] = line[Math.min(line.length - 1, i + 1)],
      l = Math.hypot(bx - ax, by - ay),
      h = (w / 2) * (1 - (0.45 * i) / (line.length - 1)),
      nx = (-(by - ay) / l) * h,
      ny = ((bx - ax) / l) * h;
    L.push([x + nx, y + ny]);
    R.push([x - nx, y - ny]);
  });
  return [...R, ...L.reverse()];
}

/** (x, z): the middle of the hut; its front looks south. Gives back magic(secs), chimney(), step({ dt, eve }) */
export function witchHut(S, x, y, z) {
  const [wx, wz] = S.at([x, z]),
    g = new THREE.Group();
  g.position.set(x, y, z);
  S.root.add(g);
  const add = (m, px, py, pz, to = g) => {
    m.position.set(px, py, pz);
    to.add(m);
    return m;
  };
  const W = 1.7,
    D = 1.4,
    H = 1.3,
    // (the walls widen upwards and lean over to the east; the front and the back stay upright planes)
    lean = (px, py) => px * (1 + (0.12 * py) / H) + (0.11 * py) / H;
  {
    const geo = new THREE.BoxGeometry(W, H, D),
      p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) p.setX(i, lean(p.getX(i), p.getY(i) + H / 2));
    geo.computeVertexNormals();
    add(m3(geo, '#5d4a70'), 0, H / 2, 0);
  }
  /* the walls' boards: old lilac paint, no two as wide or as long; here and there one of bare wood */
  const PAINT = ['#a08bbb', '#8f7aab', '#ab97c4', '#957fb0'],
    front = [0.17, 0.13, 0.19, 0.14, 0.12, 0.15, 0.1];
  let u = 0;
  front.forEach((w, i) => {
    const a = (u - 0.5) * W + 0.008,
      b = (u + w - 0.5) * W - 0.008,
      lo = [0.05, 0.12, 0.03, 0.09, 0.14, 0.04, 0.1][i];
    u += w;
    add(
      card(
        [[lean(a, lo), lo], [lean(b, lo + 0.03), lo + 0.03], [lean(b, H), H], [lean(a, H), H]],
        0.03,
        paper(i === 4 ? '#a9825c' : PAINT[i % 4])
      ),
      0,
      0,
      D / 2 + 0.015
    );
  });
  // (the west side, which the garden's camera sees too: the same boards, leaning with the wall)
  const west = new THREE.Group();
  west.position.set(-W / 2 - 0.012, 0, 0);
  west.rotation.set(0, -Math.PI / 2, 0);
  g.add(west);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5 - 0.5) * D + 0.008,
      b = ((i + 1) / 5 - 0.5) * D - 0.008,
      lo = [0.1, 0.04, 0.13, 0.06, 0.09][i];
    add(card([[a, lo], [b, lo], [b, H], [a, H]], 0.03, paper(i === 1 ? '#a9825c' : PAINT[(i + 2) % 4])), 0, 0, 0, west);
  }
  // mossy stones along the foot
  [
    [-0.78, 0.3, 0.15], [-0.05, 0.34, 0.11], [0.3, 0.3, 0.17], [0.66, 0.36, 0.13]
  ].forEach(([px, w, h], i) => {
    const s = m3(new THREE.BoxGeometry(w, h, 0.14), ['#8d9488', '#7b8a74', '#9aa093'][i % 3]);
    s.rotation.z = [0.04, -0.05, 0.03, -0.03][i];
    add(s, px, h / 2 - 0.01, D / 2 + 0.05);
  });

  /* the roof: rows of plum shingles on a pyramid that sags to one side, with moss on it */
  const roof = new THREE.Group(),
    EX = 1.32,
    EZ = 1.02,
    RH = 1.6;
  roof.position.set(0.08, H - 0.04, 0);
  roof.rotation.z = -0.085;
  g.add(roof);
  {
    const under = m3(new THREE.ConeGeometry(Math.SQRT2, RH, 4, 1), '#46345c');
    under.rotation.y = Math.PI / 4;
    const box = new THREE.Group();
    box.scale.set(EX, 1, EZ);
    box.add(under);
    under.position.y = RH / 2;
    roof.add(box);
  }
  const ROWS = 5,
    SHINGLES = ['#5f4778', '#6e5389', '#574070', '#664c80', '#5f4778'];
  /** the frame of one side of the roof: x along the eave, y up the slope, z out of it */
  const slope = side => {
    const turn = new THREE.Group(),
      out = side % 2 ? EX : EZ,
      half = side % 2 ? EZ : EX,
      f = new THREE.Group();
    turn.rotation.y = (side * Math.PI) / 2;
    f.position.set(0, 0, out);
    f.rotation.x = -Math.atan2(out, RH);
    turn.add(f);
    roof.add(turn);
    return { f, half, long: Math.hypot(out, RH) };
  };
  const faces = [0, 1, 2, 3].map(slope);
  faces.forEach(({ f, half, long }, side) => {
    for (let r = 0; r < ROWS; r++) {
      const u0 = (r / ROWS) * long - 0.05,
        tall = (long / ROWS) * 1.3,
        wAt = u => Math.max(0.02, half * (1 - Math.max(0, u) / long)) + 0.03,
        w0 = wAt(u0),
        w1 = wAt(u0 + tall),
        n = Math.max(2, Math.round(w0 / 0.19)),
        pts = [];
      // (scallops along the bottom, each hanging a little lower or higher than the next)
      for (let i = 0; i < n; i++) {
        const a = -w0 + (2 * w0 * i) / n,
          b = -w0 + (2 * w0 * (i + 1)) / n,
          drop = 0.05 + (((i * 7 + r * 5 + side * 3) % 5) / 5) * 0.07;
        pts.push([a, 0.02], [a + (b - a) * 0.22, -drop], [a + (b - a) * 0.78, -drop], [b - 0.005, 0.02]);
      }
      pts.push([w1, tall], [-w1, tall]);
      const m = card(pts, 0.025, paper(SHINGLES[(r + side) % 5]));
      m.position.set(0, u0, 0.055);
      m.rotation.x = -0.1;
      f.add(m);
    }
  });
  // the tip, bent over like the point of her hat
  const tip = m3(new THREE.ConeGeometry(0.2, 0.62, 5), '#6e5389');
  tip.rotation.z = -0.5;
  add(tip, 0.1, RH + 0.1, 0, roof);
  const on = (m, side, px, up, off = 0.12) => add(m, px, up, off, faces[side].f);
  // moss creeping up from the eaves, and a patch of checked cloth sewn on where another spell got out
  for (const [side, px, up, rx, ry, seed, c] of [
    [0, -0.86, 0.16, 0.36, 0.17, 5, '#6f9462'],
    [0, -0.98, 0.09, 0.22, 0.1, 6, '#88aa72'],
    [3, 0.3, 0.2, 0.42, 0.19, 7, '#6f9462'],
    [3, -0.35, 0.62, 0.24, 0.13, 8, '#88aa72'],
    [1, 0.1, 0.2, 0.5, 0.18, 9, '#6f9462']
  ])
    on(card(blob(0, 0, rx, ry, seed, 26, 0.12), 0.03, paper(c)), side, px, up);
  {
    const patch = card([[-0.17, -0.15], [0.16, -0.18], [0.19, 0.14], [-0.14, 0.17]], 0.025, paper('#c98a7a'));
    patch.rotation.z = 0.2;
    on(patch, 0, -0.36, 0.78);
    for (const [dx, dy, a] of [[-0.17, 0.02, 0.2], [0.18, 0, 0.2], [0, 0.17, 1.7], [0.02, -0.17, 1.7]]) {
      const st = m3(new THREE.BoxGeometry(0.09, 0.02, 0.02), '#F4ECDC');
      st.rotation.z = a;
      on(st, 0, -0.36 + dx, 0.78 + dy, 0.145);
    }
  }

  // pale little toadstools in the moss on the roof, with a light of their own
  const fungus = new THREE.MeshStandardMaterial({
    color: '#bfe6d8',
    emissive: '#7fe0c4',
    emissiveIntensity: 0.55,
    roughness: 0.9
  });
  for (const [side, px, up, s] of [[0, -0.98, 0.2, 0.9], [0, -0.8, 0.26, 1.3], [0, -0.62, 0.2, 0.75], [3, 0.4, 0.24, 1.1], [3, 0.2, 0.2, 0.8]]) {
    const q = new THREE.Group();
    q.rotation.x = side ? 0.65 : 0.5;
    q.scale.setScalar(s);
    q.add(card([[-0.018, 0], [0.018, 0], [0.013, 0.12], [-0.013, 0.12]], 0.02, paper('#F4ECDC')));
    q.add(card([[-0.085, 0.1], [0.085, 0.1], [0.07, 0.155], [0.03, 0.19], [-0.03, 0.19], [-0.07, 0.155]], 0.03, fungus));
    on(q, side, px, up, 0.17);
  }

  /* the mishap: the hole it tore, broken shingles sticking up round it, and the pumpkin */
  const live = [],
    facing = (px, py, pz, D0, height, to = g) => {
      const q = new THREE.Group();
      q.userData.live = true;
      add(q, px, py, pz, to);
      q.add(standCard(D0, height));
      live.push(q);
      return q;
    };
  {
    const jag = [];
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2,
        r = i % 2 ? 0.36 : 0.46;
      // (hardly any of it below: there it would stick out through the pumpkin)
      jag.push([Math.cos(a) * r * 1.1, Math.sin(a) * r * (a > Math.PI ? 0.3 : 1)]);
    }
    on(card(jag, 0.02, paper('#2f2440')), 0, 0.52, 0.8, 0.1);
    for (const [px, up, a] of [[0.02, 0.86, 0.7], [0.36, 1.1, 0.15], [0.86, 0.94, -0.6], [0.0, 0.5, 1.2]]) {
      const b = card([[-0.07, 0], [0.07, 0], [0.08, 0.24], [0.01, 0.32], [-0.08, 0.22]], 0.025, paper('#7d629a'));
      b.rotation.set(0.5, 0, a);
      on(b, 0, px, up, 0.14);
    }
  }
  const big = facing(0.68, H + 0.12, 0.93, PUMPKIN(2), 0.86);
  big.rotation.z = -0.12;
  // (it sits in the hole: the torn edge of the roof stands before its foot)
  const torn = card(
    [[-0.5, -0.04], [0.52, -0.1], [0.5, 0.12], [0.36, 0.05], [0.3, 0.2], [0.14, 0.08], [0.02, 0.17], [-0.1, 0.06], [-0.24, 0.21], [-0.34, 0.08], [-0.5, 0.16]],
    0.03,
    paper('#6e5389')
  );
  torn.rotation.z = -0.06;
  add(torn, 0.68, H + 0.16, 1.1);

  /* where it came from: the puddle, the bottle, the vine */
  const FX = 1.36,
    FZ = 1.2;
  g.add(slab(blob(FX - 0.12, FZ + 0.12, 0.52, 0.27, 611, 30, 0.13), 0.03, 0.012, paper('#8fcf7e'), paper('#8fcf7e')));
  g.add(slab(blob(FX - 0.05, FZ + 0.1, 0.3, 0.14, 612, 24, 0.1), 0.036, 0.008, paper('#b9e6a6'), paper('#b9e6a6')));
  facing(FX - 0.78, 0, FZ + 0.3, BOTTLE, 0.24);
  {
    const line = [];
    for (let i = 0; i <= 22; i++) {
      const k = i / 22;
      line.push([FX - 0.5 * k * k + Math.sin(k * 9) * 0.09, k * (H + 0.42)]);
    }
    add(card(band(line, 0.13), 0.03, paper('#6f9057')), 0, 0, FZ - 0.08);
    const leaf = [[0, 0], [0.14, 0.05], [0.24, 0.2], [0.12, 0.22], [0.1, 0.34], [-0.03, 0.25], [-0.14, 0.24], [-0.1, 0.1]];
    for (const [i, a, s, c] of [[3, -1.1, 0.8, '#86ad6e'], [7, 1.0, 1, '#779f61'], [11, -1.2, 1.05, '#86ad6e'], [15, 0.9, 0.85, '#94ba7b'], [18, -0.9, 0.8, '#779f61']]) {
      const l = card(leaf.map(([lx, ly]) => [lx * s, ly * s]), 0.02, paper(c));
      l.rotation.z = a;
      add(l, line[i][0], line[i][1], FZ - 0.05);
    }
  }
  // the ones that stayed small
  const SMALL = [[FX + 0.42, FZ - 0.02, 1], [FX + 0.72, FZ - 0.34, 0.75]];
  SMALL.forEach(([px, pz, s], i) => {
    facing(px, 0, pz, PUMPKIN(i), 0.44 * s);
    S.solid({ x: x + px, z: z + pz, r: 0.24 * s });
  });

  /* the door: hung askew, of green boards, a mending plank nailed across it */
  const door = new THREE.Group();
  {
    door.position.set(-0.22, 0.1, D / 2 + 0.06);
    door.rotation.z = -0.05;
    g.add(door);
    const arch = (r, h) => {
      const p = [[-r, 0], [r, 0], [r, h]];
      for (let i = 1; i < 12; i++) p.push([Math.cos((i / 12) * Math.PI) * r, h + Math.sin((i / 12) * Math.PI) * r]);
      return [...p, [-r, h]];
    };
    add(card(arch(0.35, 0.56), 0.03, paper('#6d5138')), 0, -0.04, -0.01, door);
    add(card(arch(0.29, 0.55), 0.04, paper('#5f8f6e')), 0, 0, 0.015, door);
    for (const dx of [-0.1, 0.09]) add(m3(new THREE.BoxGeometry(0.014, 0.74, 0.012), '#4a7258'), dx, 0.38, 0.037, door);
    const plank = card([[-0.31, -0.045], [0.29, -0.06], [0.31, 0.04], [-0.29, 0.055]], 0.025, paper('#b98f63'));
    plank.rotation.z = 0.22;
    add(plank, 0, 0.3, 0.055, door);
    const knob = m3(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 6), '#f2c65c');
    knob.rotation.x = Math.PI / 2;
    add(knob, 0.2, 0.52, 0.06, door);
    const step = m3(new THREE.BoxGeometry(0.76, 0.1, 0.32), '#8d9488');
    step.rotation.z = 0.03;
    add(step, -0.22, 0.05, D / 2 + 0.17);
  }
  /* the windows: crooked, always lit; one beside the door, a small one round the corner */
  const glow = new THREE.MeshStandardMaterial({
    color: '#6d5138',
    emissive: '#ffcf86',
    emissiveIntensity: 0.9,
    roughness: 0.8
  });
  const pane = (pts, px, py, pz, a, to, bar = 0.42) => {
    const q = new THREE.Group();
    q.rotation.z = a;
    add(q, px, py, pz, to);
    const m = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(...p)))), glow);
    m.userData.live = true;
    q.add(m);
    add(card(pts.map(([a, b]) => [a * 1.3, b * 1.3]), 0.03, paper('#6d5138'), undefined, [pts.slice().reverse()]), 0, 0, 0.015, q);
    add(m3(new THREE.BoxGeometry(0.025, bar, 0.02), '#6d5138'), 0, 0, 0.02, q);
    add(m3(new THREE.BoxGeometry(bar, 0.025, 0.02), '#6d5138'), 0, 0, 0.02, q);
  };
  pane(circlePts(0.2, 91, 9), 0.52, 0.8, D / 2 + 0.05, 0.12, g);
  pane([[-0.15, -0.19], [0.17, -0.16], [0.14, 0.2], [-0.18, 0.17]], 0.08, 0.76, 0.03, -0.08, west, 0.33);
  // bunches of herbs drying under the eave, west of the door
  const herbs = [[-0.98, 0.17, '#7f9a5e'], [-0.76, 0.24, '#a58bb8'], [-0.56, 0.15, '#94ba7b']].map(([px, long, c], i) => {
    const h = new THREE.Group();
    h.userData.live = h.userData.walkIn = true;
    add(h, px, H + 0.03, D / 2 + 0.24);
    add(m3(new THREE.BoxGeometry(0.014, long, 0.014), '#e2d6c1'), 0, -long / 2, 0, h);
    add(card([[-0.02, 0], [-0.1, -0.2], [-0.05, -0.18], [-0.03, -0.26], [0.01, -0.19], [0.06, -0.25], [0.06, -0.17], [0.11, -0.19], [0.03, 0]], 0.02, paper(c)), 0, -long + 0.02, 0, h);
    return { h, i };
  });

  /* the chimney: three odd boxes on top of each other, a cooking pot for a hat; it coughs */
  const stack = new THREE.Group(),
    SX = -0.86,
    SY = H + 0.32,
    SZ = 0.2;
  stack.userData.live = true;
  add(stack, SX, SY, SZ);
  for (const [i, dx, a, w, c] of [[0, 0, 0.05, 0.34, '#8d9488'], [1, -0.05, -0.1, 0.3, '#7b8a74'], [2, 0.01, 0.13, 0.27, '#9aa093']]) {
    const b = m3(new THREE.BoxGeometry(w, 0.36, w), c);
    b.rotation.z = a;
    add(b, dx, 0.16 + i * 0.33, 0, stack);
  }
  add(m3(new THREE.CylinderGeometry(0.2, 0.15, 0.16, 6), '#6d5138'), 0.0, 1.08, 0, stack).rotation.z = 0.16;
  const TOP = [SX, SY + 1.2, SZ],
    puffMat = paper('#dfe8d8').clone(),
    puffShape = cloudPuff(0.13),
    puffs = [0, 1, 2].map(i => {
      const m = card(puffShape, 0.012, puffMat);
      m.userData.live = m.userData.walkIn = true;
      m.castShadow = false;
      g.add(m);
      return { m, off: i / 3 };
    });
  const coughMats = ['#a9d8c6', '#f0d58c', '#d3b9ec'].map(c => paper(c).clone()),
    coughs = COUGHS.map((p, i) => {
      const m = card(p, 0.02, coughMats[i]);
      m.userData.live = m.userData.walkIn = true;
      m.castShadow = false;
      m.visible = false;
      g.add(m);
      return m;
    });
  let t = 0,
    magic = 0, // how long the windows glow lilac and the chimney puffs fast (the witch arriving: folk.js)
    hic = -1, // seconds since the chimney hiccuped, or -1
    count = 0;
  const cough = () => {
    if (hic >= 0) return;
    hic = 0;
    count++;
    S.sfx.thud();
  };
  S.tap(
    g,
    () => {
      if (S.playing()) return;
      const [sx, sz] = S.at([x + 0.35, z + 2.0]);
      if (Math.hypot(S.girl.x - wx, S.girl.z - wz) < 3.6) cough();
      else S.walkThen(sx, sz, cough, 0.6);
    },
    'heksenhut'
  );
  // her door: open to who has met her (set-heksenkamer.js); before that, and on the rest of the hut, the chimney coughs
  const may = () => !!S.gear.metWitch,
    DOOR = [x - 0.22, z + 1.6];
  S.door('heksenkamer', [x - 0.55, z + 0.95, x + 0.11, z + 1.35], DOOR, [0, -1], false, null, null, may).byTap = 0.36;
  S.tap(
    door,
    () => {
      if (S.playing()) return;
      if (may()) S.walkThen(...S.at(DOOR), () => S.through('heksenkamer'), 0.5);
      else if (Math.hypot(S.girl.x - wx, S.girl.z - wz) < 3.6) cough();
      else S.walkThen(...S.at([x + 0.35, z + 2.0]), cough, 0.6);
    },
    'heksendeur'
  );
  S.solid({ x, z, r: 1.05 });
  const white = puffMat.color.clone(),
    lilac = new THREE.Color('#c9b4ee');
  return {
    g,
    state: () => ({ coughs: count, hic }),
    magic(secs) {
      magic = secs;
    },
    chimney: () => g.localToWorld(new THREE.Vector3(...TOP)),
    step({ dt, time, eve = 0 }) {
      t += dt * (magic > 0 ? 3 : 1);
      if (magic > 0) magic -= dt;
      if (S.where() === 'bos') {
        const d = Math.hypot(S.girl.x - wx + 0.5, S.girl.z - wz - 1);
        if (d < 7 && S.girl.y < y + 4) S.twilight(smooth((7 - d) / 3.5), 'wood');
      }
      glow.emissiveIntensity += ((magic > 0 ? 2.2 : eve > 0.5 ? 1.5 : 0.9) - glow.emissiveIntensity) * Math.min(1, dt * 3);
      glow.emissive.set(magic > 0 ? '#e7c8ff' : '#ffcf86');
      const [cx, cz] = S.camAt(),
        yaw = Math.atan2(cx - wx, cz - wz);
      for (const p of puffs) {
        const k = (t * 0.3 + p.off) % 1;
        p.m.position.set(TOP[0] - k * 0.3 + Math.sin(k * 6) * 0.06, TOP[1] + k * 1.1, TOP[2]);
        p.m.scale.setScalar(0.5 + k * 0.9);
        p.m.visible = k < 0.92 && hic < 0;
        p.m.rotation.y = yaw;
      }
      puffMat.color.copy(magic > 0 ? lilac : white);
      for (const q of live) q.rotation.y = yaw * 0.85;
      for (const { h, i } of herbs) h.rotation.z = Math.sin(time * 1.2 + i * 1.4) * 0.07;
      // the hiccup: it draws itself in, jumps, and out comes the wrong thing
      if (hic >= 0) {
        hic += dt;
        const pull = hic < 0.4 ? smooth(hic / 0.4) : Math.exp(-(hic - 0.4) * 5) * Math.cos((hic - 0.4) * 16);
        stack.scale.set(1 + 0.14 * pull, 1 - 0.2 * pull, 1 + 0.14 * pull);
        const m = coughs[(count - 1) % coughs.length],
          k = (hic - 0.4) / 3;
        m.visible = k > 0 && k < 1;
        if (m.visible) {
          // (out to the left, over the pines and the witch's hat: straight up it left the picture)
          m.position.set(TOP[0] - 0.15 - k * 1.5, TOP[1] - 0.05 + Math.sin(k * Math.PI) * 0.3 - k * 0.45, TOP[2] + 0.45);
          m.rotation.set(0, yaw, Math.sin(k * 14) * 0.12);
          m.scale.setScalar(0.7 * smooth(k / 0.12) * smooth((1 - k) / 0.15) + 0.001);
        }
        if (hic - dt < 0.4 && hic >= 0.4) (S.sfx.pop || S.sfx.peep)();
        if (hic > 3.5) {
          hic = -1;
          stack.scale.set(1, 1, 1);
        }
      } else stack.scale.set(1, 1, 1);
    }
  };
}
