// Inside her house: the girls' bedroom, built like a doll's house with the front wall taken off. It stands far beside
// the world (lands.js ORIGIN), out of every other shot; her front door in the village is a cut to here (S.door).
// Two beds, a lamp between them, a rug, a window. She leaves by walking down over the doormat at the front.
import { THREE, paper, slab, card, blob, facet, edgeMat, whiteEdge } from './kit.js';
import { dream } from './quest.js';
import { P, piece } from './cut.js';
import { cutout, drawKid, lookOf, FIGS } from './figures.js';
import { KID, LIG, QUILTS } from './kids.js';
import { PAPER } from './kit.js';
import { rocker } from './hobbel.js';
import { run } from './sister.js';
import { gift } from './gear.js';
import { CAMERA, PRESENT, PHOTOBOOK, openPhotoBook } from './camera.js';

const W = 7.2,
  D = 3.3,
  H = 2.7; // the room: wide, deep, high (wider since the mirror came: it stands beside Fenna's bed with room on both sides)
const BX = 1.45; // how far each bed stands from the middle
const COL = {
  floor: '#cda97c',
  wall: '#bfd9cf',
  wall2: '#a9c9be',
  skirt: '#f4ecdc',
  dark: '#43363a',
  wood: '#b9875a',
  wood2: '#9a6e47',
  sheet: '#fbf5ea',
  pink: '#f4a6c4',
  yellow: '#f2c65c',
  rug: '#e98f8f',
  rug2: '#f6dfc4',
  sky: '#9fcfd8',
  frame: '#f4ecdc',
  mat: '#b98f5c',
  shade: '#f6dfa6'
};
/** the picture out of the bedroom window: night (deep blue, a crescent moon, little stars) or day (pale blue, a sun, a cloud) */
function windowMat(night) {
  const c = document.createElement('canvas');
  c.width = 260;
  c.height = 220;
  const g = c.getContext('2d');
  const blob = (col, x, y, r) => {
    g.fillStyle = col;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  };
  g.fillStyle = night ? '#24304f' : '#9fcfd8';
  g.fillRect(0, 0, 260, 220);
  if (night) {
    for (const [x, y, r] of [
      [40, 40, 3],
      [90, 120, 2.4],
      [200, 60, 2.6],
      [150, 30, 2],
      [60, 170, 2.2],
      [220, 160, 2.8],
      [120, 80, 1.8],
      [30, 110, 1.8]
    ])
      blob('#f6e9b8', x, y, r);
    blob('#f0d98a', 180, 110, 34);
    blob('#24304f', 196, 98, 30);
  } else {
    blob('#f2c65c', 70, 70, 30);
    for (const [x, y, r] of [
      [150, 140, 26],
      [178, 128, 30],
      [208, 142, 24],
      [178, 152, 22]
    ])
      blob('#fcf8f1', x, y, r);
  }
  g.globalCompositeOperation = 'multiply';
  g.drawImage(PAPER, 0, 0, 260, 220);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshBasicMaterial({ map: t, transparent: !night, opacity: 1, depthWrite: night });
}
let skyDay = null;
/** a blanket drawn on paper (Oscar: the boxes "like a 3d sheet on them" were "weird and ugly"): her colour, a patchwork of
 *  lighter squares with little stitches, a white folded hem at the pillow's end, and a scalloped edge that hangs over the
 *  side of the bed; cut out with a white border like every other card. `up`: somebody lies under it (a soft hump), or it
 *  lies flat. `headLeft`: the pillow is on the left */
function blanketCard(col, light, headLeft, up, w, h) {
  const c = document.createElement('canvas');
  // (as wide as the blanket: turned back part way it is narrower, its checks and scallops the same size)
  c.width = Math.max(64, Math.round((512 * w) / 1.08));
  c.height = Math.round((c.width * h) / w);
  const g = c.getContext('2d'),
    CW = c.width,
    CH = c.height;
  if (!headLeft) {
    g.translate(CW, 0);
    g.scale(-1, 1);
  }
  const top = x => {
    const k = x / CW;
    return up
      ? CH * (0.1 + 0.2 * (1 - Math.sin(Math.PI * Math.min(1, Math.max(0, (k - 0.14) / 0.8)))) + 0.05 * k)
      : CH * (0.42 + 0.02 * Math.sin(k * 9));
  };
  const shape = () => {
    g.beginPath();
    g.moveTo(14, top(14));
    for (let x = 14; x <= CW - 14; x += 8) g.lineTo(x, top(x));
    const bot = CH - 16,
      n = Math.max(2, Math.round((9 * CW) / 512));
    g.lineTo(CW - 14, bot - 10);
    for (let i = n; i > 0; i--) {
      const x0 = 14 + ((CW - 28) * i) / n,
        x1 = 14 + ((CW - 28) * (i - 1)) / n;
      g.quadraticCurveTo((x0 + x1) / 2, bot + 14, x1, bot - 10);
    }
    g.closePath();
  };
  g.lineJoin = 'round';
  shape();
  g.lineWidth = 22;
  g.strokeStyle = '#fbf7ee';
  g.stroke();
  g.fillStyle = '#fbf7ee';
  g.fill();
  g.save();
  shape();
  g.clip();
  g.fillStyle = col;
  g.fillRect(0, 0, CW, CH);
  const sq = 44;
  for (let y = 0; y < CH + sq; y += sq)
    for (let x = 0; x < CW + sq; x += sq)
      if (((x + y) / sq) % 2 === 0) {
        g.fillStyle = light;
        g.fillRect(x, y, sq, sq);
      }
  g.strokeStyle = 'rgba(255,255,255,.75)';
  g.lineWidth = 2.5;
  g.setLineDash([7, 6]);
  for (let y = sq; y < CH; y += sq) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(CW, y);
    g.stroke();
  }
  for (let x = sq; x < CW; x += sq) {
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x, CH);
    g.stroke();
  }
  g.setLineDash([]);
  g.fillStyle = '#fbf7ee';
  g.fillRect(0, 0, 34, CH);
  g.fillStyle = 'rgba(0,0,0,.05)';
  g.fillRect(32, 0, 5, CH); // the folded-back hem at the pillow's end
  g.restore();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({
      map: t,
      alphaTest: 0.5,
      transparent: false,
      roughness: 0.95,
      side: THREE.DoubleSide
    })
  );
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}
/** the same blanket's top, lying flat over the mattress from its front edge to the wall (Oscar: on the empty bed it "should cover
 *  the depth of the bed. right now its like only on the side"): the patchwork in her colour, the white hem at the pillow's end,
 *  a white paper border; `d` deep */
function blanketTop(col, light, headLeft, w, d) {
  const c = document.createElement('canvas');
  c.width = Math.max(64, Math.round((512 * w) / 1.08));
  c.height = Math.round((c.width * d) / w);
  const g = c.getContext('2d'),
    CW = c.width,
    CH = c.height;
  if (!headLeft) {
    g.translate(CW, 0);
    g.scale(-1, 1);
  }
  const shape = () => {
    g.beginPath();
    g.roundRect(12, 12, CW - 24, CH - 24, 26);
  };
  shape();
  g.lineWidth = 20;
  g.strokeStyle = '#fbf7ee';
  g.stroke();
  g.fillStyle = '#fbf7ee';
  g.fill();
  g.save();
  shape();
  g.clip();
  g.fillStyle = col;
  g.fillRect(0, 0, CW, CH);
  const sq = 44;
  for (let y = 0; y < CH + sq; y += sq)
    for (let x = 0; x < CW + sq; x += sq)
      if (((x + y) / sq) % 2 === 0) {
        g.fillStyle = light;
        g.fillRect(x, y, sq, sq);
      }
  g.strokeStyle = 'rgba(255,255,255,.75)';
  g.lineWidth = 2.5;
  g.setLineDash([7, 6]);
  for (let y = sq; y < CH; y += sq) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(CW, y);
    g.stroke();
  }
  for (let x = sq; x < CW; x += sq) {
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x, CH);
    g.stroke();
  }
  g.setLineDash([]);
  g.fillStyle = '#fbf7ee';
  g.fillRect(0, 0, 34, CH);
  g.fillStyle = 'rgba(0,0,0,.05)';
  g.fillRect(32, 0, 5, CH);
  g.restore();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d),
    new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, roughness: 0.95 })
  );
  m.rotation.x = -Math.PI / 2;
  m.receiveShadow = true;
  return m;
}
/** the blanket can be turned back (either of the two above, drawn whole, `w` wide): two pieces of the one drawing, the
 *  patchwork, which stays where it lies and is covered from the pillow's end, and the white hem, which slides over it.
 *  Gives the pair and set(len): how long it lies, from the foot's end */
function turnedBack(whole, headLeft, w) {
  const HEMW = 0.095,
    hem = new THREE.Mesh(whole.geometry.clone(), whole.material),
    g = new THREE.Group();
  hem.castShadow = whole.castShadow;
  hem.receiveShadow = true;
  g.add(whole, hem);
  // (from a to b along the blanket, counted from the pillow's end, showing its drawing from ta to tb)
  const lay = (m, a, b, ta, tb) => {
    const at = m.geometry.attributes.position,
      uv = m.geometry.attributes.uv,
      x = p => (headLeft ? p - w / 2 : w / 2 - p),
      u = p => (headLeft ? p / w : 1 - p / w),
      ends = headLeft ? [a, b, ta, tb] : [b, a, tb, ta];
    for (let i = 0; i < 4; i++) {
      at.setX(i, x(ends[i % 2]));
      uv.setX(i, u(ends[2 + (i % 2)]));
    }
    at.needsUpdate = uv.needsUpdate = true;
  };
  return {
    g,
    set(len) {
      const from = w - len;
      lay(whole, from + HEMW, w, from + HEMW, w);
      lay(hem, from, from + HEMW, 0, HEMW);
    }
  };
}
const bulbMat = new THREE.MeshStandardMaterial({ color: '#fff3d6', emissive: '#ffcf86', emissiveIntensity: 1.6 });

/** the sleepers' Z's: letters cut from coloured paper and stuck on a cream one a little bigger, not quite straight, as by
 *  hand (Oscar, 2026-12-21: "dont really think their style matches the game either. paper style z's maybe?") */
const SNORE = ['#bba6ea', '#8fbfe0'].map(colour => ({
  w: 100,
  h: 100,
  frames: 1,
  size: 0.18,
  thing: true,
  draw(g) {
    const cut = (...pts) => P(pts);
    piece(
      g,
      '#FBF5EA',
      cut(
        [11, 12],
        [50, 8],
        [89, 10],
        [91, 37],
        [63, 59],
        [89, 58],
        [90, 89],
        [48, 92],
        [10, 90],
        [9, 63],
        [38, 42],
        [11, 41]
      ),
      1
    );
    piece(
      g,
      colour,
      cut(
        [18, 19],
        [51, 16],
        [82, 17],
        [83, 35],
        [49, 66],
        [82, 65],
        [83, 82],
        [46, 84],
        [17, 83],
        [16, 66],
        [51, 34],
        [18, 34]
      ),
      0.5
    );
  }
}));
export default {
  name: 'huis',
  build(S) {
    const root = S.root,
      P = c => paper(COL[c]),
      { girl, sfx } = S;
    const put = (m, x, y, z) => {
      m.position.set(x, y, z);
      root.add(m);
      return m;
    };
    const box = (w, h, d, c) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), P(c));
      m.castShadow = m.receiveShadow = true;
      return m;
    };
    const rect = (x0, z0, x1, z1) => [
      [x0, z0],
      [x1, z0],
      [x1, z1],
      [x0, z1]
    ];

    /* ---------------- the box: a dark table, the floor, three walls ---------------- */
    const table = new THREE.Mesh(new THREE.PlaneGeometry(40, 26), P('dark'));
    table.rotation.x = -Math.PI / 2;
    table.position.set(0, -0.06, 0);
    table.receiveShadow = true;
    root.add(table);
    const behind = new THREE.Mesh(new THREE.PlaneGeometry(40, 16), P('dark'));
    behind.position.set(0, 6, -D / 2 - 1.2);
    root.add(behind);
    root.add(slab(rect(-W / 2, -D / 2, W / 2, D / 2), 0, 0.12, P('floor'), edgeMat));
    for (let i = 1; i < 6; i++) {
      const z = -D / 2 + (i * D) / 6;
      const l = slab(rect(-W / 2, z - 0.012, W / 2, z + 0.012), 0.004, 0.004, paper('#b7925f'), paper('#b7925f'));
      l.castShadow = false;
      root.add(l);
    } // the gaps between the floorboards
    // the back wall with a window, and the two side walls standing on the floor's edges
    const win = [
      [-0.55, 1.15],
      [0.55, 1.15],
      [0.55, 2.05],
      [-0.55, 2.05]
    ];
    const back = card(
      [
        [-W / 2, 0],
        [W / 2, 0],
        [W / 2, H],
        [-W / 2, H]
      ],
      0.08,
      P('wall'),
      edgeMat,
      [win.slice().reverse()]
    );
    put(back, 0, 0, -D / 2);
    put(
      card(
        [
          [-W / 2, 0],
          [W / 2, 0],
          [W / 2, 0.16],
          [-W / 2, 0.16]
        ],
        0.03,
        P('skirt')
      ),
      0,
      0,
      -D / 2 + 0.06
    );
    {
      // what is out of the window: the night (deep blue, a moon, stars) and over it the day (blue, a sun, a cloud), which
      // shows as the night goes (Oscar, 2026-12-01: "it should be at night ... after the dream it should become day
      // (should be like visible through the window)"). Two pictures of their own, unlit, kept out of the baking
      const view = (night, op) => {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.1), windowMat(night));
        m.userData.live = true;
        m.renderOrder = op;
        return m;
      };
      const nightView = view(true, 0),
        dayView = view(false, 1);
      put(nightView, 0, 1.6, -D / 2 - 0.13);
      put(dayView, 0, 1.6, -D / 2 - 0.12);
      skyDay = dayView.material;
      const fr = card(
        [
          [-0.64, 1.06],
          [0.64, 1.06],
          [0.64, 2.14],
          [-0.64, 2.14]
        ],
        0.03,
        P('frame'),
        P('frame'),
        [win.slice().reverse()]
      );
      put(fr, 0, 0, -D / 2 + 0.06);
      put(
        card(
          [
            [-0.03, 1.15],
            [0.03, 1.15],
            [0.03, 2.05],
            [-0.03, 2.05]
          ],
          0.02,
          P('frame')
        ),
        0,
        0,
        -D / 2 + 0.06
      );
      put(
        card(
          [
            [-0.55, 1.57],
            [0.55, 1.57],
            [0.55, 1.63],
            [-0.55, 1.63]
          ],
          0.02,
          P('frame')
        ),
        0,
        0,
        -D / 2 + 0.06
      );
      for (const s of [-1, 1])
        put(
          card(
            [
              [0, 0],
              [s * 0.34, 0],
              [s * 0.22, -0.5],
              [s * 0.3, -1.0],
              [0, -1.02]
            ],
            0.015,
            paper('#f3c9d3', { side: THREE.DoubleSide })
          ),
          -s * 0.66,
          2.16,
          -D / 2 + 0.1
        );
    } // curtains
    for (const s of [-1, 1]) {
      const side = card(
        [
          [-D / 2, 0],
          [D / 2, 0],
          [D / 2, H],
          [-D / 2, H]
        ],
        0.08,
        P('wall2'),
        edgeMat
      );
      side.rotation.y = (s * Math.PI) / 2;
      put(side, s * (W / 2 + 0.04), 0, 0);
    }
    for (const s of [-1, 1]) {
      const L = D - 0.075,
        sk = card(
          [
            [-L / 2, 0],
            [L / 2, 0],
            [L / 2, 0.16],
            [-L / 2, 0.16]
          ],
          0.03,
          P('skirt')
        );
      sk.rotation.y = (s * Math.PI) / 2;
      put(sk, s * (W / 2 - 0.02), 0, 0.0375);
    } // the skirting board along each side wall too, from the back one's to the front   // standing straight on the floor's side edges, from the back wall to the front (Oscar: turned out they did not line up with the floor)
    // a picture on the wall: a heart cut from pink paper
    {
      put(
        card(
          [
            [-0.3, -0.26],
            [0.3, -0.26],
            [0.3, 0.26],
            [-0.3, 0.26]
          ],
          0.03,
          P('frame')
        ),
        -BX,
        1.75,
        -D / 2 + 0.06
      );
      const heart = [];
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        heart.push([
          0.17 * Math.sin(a) ** 3,
          0.012 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))
        ]);
      }
      put(card(heart, 0.02, P('pink')), -BX, 1.76, -D / 2 + 0.09);
    }

    /* ---------------- two beds, the lamp between them, the rug ---------------- */
    const beds = {};
    // how a sleeper lies (her feet that far from the bed's middle towards its foot, that high), and her blanket fitted to her: from just past
    // her feet to her neck along her (u), from the mattress up over her body (v), just in front of her card: it goes with her, her head stays free
    // (the blanket stands a little in front of her card, which turns towards the camera and would otherwise come through it)
    const LIE = { feet: 0.5, lift: 0.62 };
    // her blanket and the bed's are one (Oscar: "the white stripe of the sheet on the girl should align with how it is on the bed",
    // and the bed's goes back "in the same steps" as hers): the white hem of the blanket drawn over her (kids.js quilt, its
    // edge at `quiltEdge` along her drawing) lies right where the bed's own blanket's hem is. HEM: how far that is from the
    // bed's middle towards the pillow, FOOT: the blanket's end the other way. Each doll lies so her hem is there (`feetOf`,
    // the bed's middle to her feet), and turned back part way the bed's blanket ends where hers does (`hemAt`)
    const HEM = 0.27,
      FOOT = 0.81,
      quiltEdge = (who, part) => {
        const o = KID[who],
          y1 = o.foot + 10;
        return y1 - (y1 - (o.headY + o.head * 0.72)) * part;
      },
      along = who => FIGS[who].size / FIGS[who].h,
      feetOf = who => (FIGS[who].h - quiltEdge(who, 1)) * along(who) - HEM,
      hemAt = (who, part) => -feetOf(who) + (FIGS[who].h - quiltEdge(who, part)) * along(who);
    for (const [who, s, quilt] of [
      ['anna', -1, 'pink'],
      ['fenna', 1, 'yellow']
    ]) {
      const g = new THREE.Group();
      g.position.set(s * BX, 0, -D / 2 + 0.62);
      root.add(g);
      const add = (m, x, y, z) => {
        m.position.set(x, y, z);
        g.add(m);
        return m;
      };
      add(box(1.6, 0.26, 0.9, 'wood'), 0, 0.2, 0);
      for (const lx of [-0.72, 0.72]) for (const lz of [-0.38, 0.38]) add(box(0.09, 0.14, 0.09, 'wood2'), lx, 0.07, lz);
      add(box(0.1, 0.78, 0.94, 'wood2'), s * 0.8, 0.46, 0); // the headboard, at the wall's end
      add(box(1.52, 0.12, 0.84, 'sheet'), 0, 0.39, 0);
      // the empty bed's pillow: a flat paper cushion lying on the sheet (asleep, her own drawing has its pillow under her head)
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.6), P('sheet'));
      pil.castShadow = true;
      pil.position.set(s * 0.5, 0.47, 0);
      // (half her card's width, 0.35, wider than the bed at either end: her middle stopped at the bed's edge, so half of her
      // stood in it. Oscar, 2026-12-23. It closes the slit between the bed and the lamp's table too)
      S.wall(s * BX, -D / 2 + 0.62, 0.8 + 0.35, 0.5);
      // her blanket, drawn on paper and standing at the bed's front: lying flat when the bed is empty, drawn up over whoever lies here
      const [bc, bl] = quilt === 'pink' ? ['#ef9fb8', '#f8c6d6'] : ['#efcb58', '#f7e29a'];
      // (when somebody sleeps here her own blanket is part of her drawing, kids.js 'bedL' / 'bedR', over this one)
      const flat = new THREE.Group();
      flat.userData.live = true;
      g.add(flat);
      pil.userData.live = true;
      g.add(pil);
      // (the front drape's top edge meets the flat top at the mattress's front.) cover(e): how far up it lies, from the bed's
      // middle towards the pillow: the bed is made (HEM), or it is turned back as far as the one drawn over whoever lies in
      // it (the step function below)
      const long = FOOT + HEM,
        mid = (s * (HEM - FOOT)) / 2,
        drape = turnedBack(blanketCard(bc, bl, s < 0, false, long, 0.3), s < 0, long),
        onTop = blanketTop(bc, bl, s < 0, long, 0.86),
        lies = new THREE.Group();
      onTop.rotation.x = 0;
      lies.rotation.x = -Math.PI / 2;
      const spread = turnedBack(onTop, s < 0, long);
      lies.add(spread.g);
      drape.g.position.set(mid, 0.44, 0.46);
      lies.position.set(mid, 0.456, 0.02);
      flat.add(drape.g, lies);
      let lain = null;
      const cover = e => {
        if (e === lain) return;
        lain = e;
        drape.set(FOOT + e);
        spread.set(FOOT + e);
      };
      cover(HEM);
      beds[who] = { g, flat, pil, cover, x: s * BX, z: -D / 2 + 0.62, side: s, who };
    }
    put(box(0.5, 0.46, 0.42, 'wood'), 0, 0.23, -D / 2 + 0.3);
    S.wall(0, -D / 2 + 0.3, 0.3, 0.26);
    const lampG = new THREE.Group();
    lampG.position.set(0, 0.46, -D / 2 + 0.3);
    root.add(lampG);
    {
      // (folded card: a square foot, a square glowing bulb, a four-sided shade)
      const foot = new THREE.Mesh(facet(new THREE.CylinderGeometry(0.03, 0.09, 0.26, 4)), P('wood2'));
      foot.rotation.y = Math.PI / 4;
      foot.position.y = 0.13;
      lampG.add(foot);
      const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 0.1), bulbMat);
      bulb.position.y = 0.3;
      lampG.add(bulb);
      const shade = new THREE.Mesh(
        facet(new THREE.CylinderGeometry(0.15, 0.25, 0.22, 4, 1, true)),
        paper(COL.shade, { side: THREE.DoubleSide, extra: { emissive: '#f2b866', emissiveIntensity: 0.35 } })
      );
      shade.position.y = 0.34;
      shade.rotation.y = Math.PI / 4;
      lampG.add(shade);
    }
    const light = S.lamp(0, '#ffc98a', 5.5, 1.5);
    light.position.set(0, 1.05, -D / 2 + 0.5);
    let lit = true,
      dreamAt = Infinity,
      wakeAt = Infinity,
      sleeper = null;
    S.tap(lampG, () => {
      lit = !lit;
      sfx.click();
    });
    root.add(slab(blob(0, 0.35, 1.25, 0.8, 301, 40, 0.05), 0.018, 0.018, P('rug'), whiteEdge));
    root.add(slab(blob(0, 0.35, 0.85, 0.5, 302, 32, 0.05), 0.03, 0.012, P('rug2'), whiteEdge));
    root.add(slab(rect(-0.5, D / 2 - 0.42, 0.5, D / 2 - 0.08), 0.02, 0.02, P('mat'), whiteEdge)); // the doormat: the way out

    /* ---------------- the mirror (mirrorui.js): a tall standing mirror against the back wall beside Fenna's bed (Oscar: not in front of a bed). She shows in its glass
       when she comes near; a tap, and she walks up to it and the sheet opens: skin, hair, a girl or a boy, glasses ---------------- */
    const MX = 2.95,
      MZ = -0.95,
      MA = -0.35,
      mirror = new THREE.Group();
    mirror.position.set(MX, 0, MZ);
    mirror.rotation.y = MA;
    root.add(mirror);
    const oval = (rx, ry, y0, n = 40) =>
      Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2;
        return [Math.cos(a) * rx, y0 + Math.sin(a) * ry];
      });
    {
      const fr = card(oval(0.33, 0.58, 1.0), 0.05, P('wood'), edgeMat, [oval(0.26, 0.5, 1.0).reverse()]);
      mirror.add(fr);
      for (const s of [-1, 1]) {
        const leg = box(0.05, 0.5, 0.05, 'wood2');
        leg.position.set(s * 0.2, 0.25, 0);
        leg.rotation.z = s * 0.12;
        mirror.add(leg);
      }
      const foot = box(0.62, 0.05, 0.22, 'wood2');
      foot.position.set(0, 0.025, 0);
      mirror.add(foot);
    }
    // the glass is a canvas: pale blue with a white gleam, and her in it (seen from the front) while she is near
    const gc = document.createElement('canvas');
    gc.width = 208;
    gc.height = 400;
    const gg = gc.getContext('2d');
    const glassTex = new THREE.CanvasTexture(gc);
    glassTex.colorSpace = THREE.SRGBColorSpace;
    const glassMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.53, 1.02),
      new THREE.MeshStandardMaterial({
        map: glassTex,
        alphaTest: 0.5,
        roughness: 0.35,
        metalness: 0.05,
        emissive: '#ffffff',
        emissiveMap: glassTex,
        emissiveIntensity: 0.25
      })
    );
    glassMesh.position.set(0, 1.0, 0.006);
    mirror.add(glassMesh);
    let shown = null;
    const paintGlass = me => {
      const key = me ? me.key : '';
      if (key === shown) return;
      shown = key;
      gg.clearRect(0, 0, 208, 400);
      gg.save();
      gg.beginPath();
      gg.ellipse(104, 200, 102, 198, 0, 0, Math.PI * 2);
      gg.clip();
      const gr = gg.createRadialGradient(80, 120, 10, 104, 200, 220);
      gr.addColorStop(0, '#ffffff');
      gr.addColorStop(0.7, '#dcebf0');
      gr.addColorStop(1, '#c4d9e0');
      gg.fillStyle = gr;
      gg.fillRect(0, 0, 208, 400);
      gg.fillStyle = 'rgba(190,170,140,.35)';
      gg.fillRect(0, 330, 208, 70); // the floor behind her, in the glass
      if (me) {
        const h = 270,
          w = (h * me.c.width) / me.c.height;
        gg.drawImage(me.c, 104 - w / 2, 372 - h, w, h);
      }
      gg.strokeStyle = 'rgba(255,255,255,.7)';
      gg.lineWidth = 10;
      gg.lineCap = 'round';
      gg.beginPath();
      gg.moveTo(50, 110);
      gg.lineTo(86, 60);
      gg.moveTo(52, 150);
      gg.lineTo(64, 132);
      gg.stroke();
      gg.restore();
      glassTex.needsUpdate = true;
    };
    paintGlass(null);
    const front = [MX + Math.sin(MA) * 0.62, MZ + Math.cos(MA) * 0.62]; // where she stands to look in it
    S.wall(MX, MZ, 0.3, 0.2);
    const openMirror = () => {
      if (S.playing() || document.getElementById('mirrorbook')) return;
      const [fx, fz] = S.at(front);
      S.walkThen(
        fx,
        fz,
        () => {
          girl.view = 'back';
          S.looks.open(() => {
            girl.view = 'front';
          });
        },
        0.35
      );
    };
    S.tap(mirror, openMirror, 'spiegel');

    /* ---------------- the rocking unicorn (hobbel.js) in the free corner left of Anna's bed: climb on and rock it, in time ---------------- */
    const hobbel = rocker(S, -2.45, 0.62, [-0.9, 1.2]); // (in front of the bed's end, not level with it: Oscar saw it run into the bed; and clear of the side wall, which its mane swept into as it rocked)

    /* ---------------- the camera (camera.js): a present in the front left corner, there from the night her first whole
       round ends (Oscar: "already visible when the unicorns are bringing the kids to bed"), and the photo book on a little
       table in the front right corner ---------------- */
    const photos = S.photos();
    const TX = 2.85,
      TZ = 1.12,
      TH = 0.5;
    {
      // the table: a square top of folded card on four thin legs, in the beds' wood
      put(box(0.66, 0.05, 0.5, 'wood'), TX, TH - 0.025, TZ);
      for (const lx of [-0.27, 0.27])
        for (const lz of [-0.19, 0.19]) put(box(0.05, TH - 0.05, 0.05, 'wood2'), TX + lx, (TH - 0.05) / 2, TZ + lz);
      // (half her card's width wider on either side, as at the beds)
      S.wall(TX, TZ, 0.33 + 0.34, 0.34);
    }
    const album = S.figure('fotoboek', PHOTOBOOK),
      [awx, awz] = S.at([TX, TZ]);
    album.x = awx + 0.12;
    album.z = awz - 0.02;
    album.floatY = album.y = TH;
    album.act = () => album.setFrame(0);
    album.onTap = () => {
      if (S.playing() || !album.g.visible || document.getElementById('photobook')) return;
      S.walkThen(
        awx - 0.68,
        awz + 0.12,
        () => {
          if (S.playing()) return;
          girl.face = 1;
          girl.view = 'side';
          openPhotoBook(photos, sfx);
        },
        0.4
      );
    };
    // (low on the left, between the rocking unicorn and the rug: in the picture at bedtime too, when the camera is close)
    const PRX = -1.58,
      PRZ = 0.3,
      present = S.figure('cadeau', PRESENT),
      [pwx, pwz] = S.at([PRX, PRZ]),
      giveCamera = gift(S, 'fototoestel', CAMERA);
    present.x = pwx;
    present.z = pwz;
    let unwrapping = false;
    const presentDue = () => ((S.gear.cycle || 0) >= 1 || (S.gear.herd || []).length > 0) && !S.gear.camera;
    present.act = tick => {
      present.setFrame(unwrapping ? 1 : 0);
      present.tilt = unwrapping ? 0 : Math.sin(tick * 0.4) * 0.04;
    };
    present.onTap = () => {
      if (S.playing() || unwrapping || !presentDue() || girl.asleep) return;
      S.walkThen(
        pwx + 0.72,
        pwz + 0.02,
        () => {
          if (unwrapping) return;
          unwrapping = true;
          girl.face = -1;
          sfx.boing();
          present.hopV = 2.2;
          S.confetti(pwx, 0.7, pwz, ['#bba6ea', '#e6b748', '#f4a6c4', '#fcf8f1'], 16, S.starGeo, 2);
          setTimeout(() => {
            giveCamera([pwx, 0.45, pwz], () => {
              S.gear.camera = true;
              present.g.visible = false;
              unwrapping = false;
              // it shows what it does, by itself: the view glides into her eyes, looking into the room, click, and out
              // again; then the button wiggles
              S.eye(true);
              setTimeout(() => photos.take(), 1500);
              setTimeout(() => {
                S.eye(false);
                photos.nudge();
              }, 2700);
            });
          }, 650);
        },
        0.3
      );
    };

    // (her card is about 0.7 wide: a margin of half that, or she walked into the side walls)
    S.floor(0, rect(-W / 2 + 0.38, -D / 2 + 0.1, W / 2 - 0.38, D / 2 - 0.02));
    // walking down over the doormat is the way out, and only there (Oscar, 2026-12-23: the whole front of the room was one)
    S.door('voordeur', [-0.6, D / 2 - 0.3, 0.6, D / 2 + 0.1], [0, D / 2 - 0.95], [0, 1]).byTap = 0.5;

    /* ---------------- a bed is a toy: she hops on and lies down under her blanket; any push or a touch and she is up again ---------------- */
    // over a sleeper's head: her head across, the top of her own card up. (Only the card's own sheet: other things hang on it, hidden
    // till they are wanted, and with those measured too the Z's and the puffs hung half a metre too high over the girl who
    // plays. Oscar, 2026-12-23)
    const dreamBox = new THREE.Box3(),
      overHead = f => {
        const h = S.head(f);
        const sheet = f.mesh.geometry;
        if (!sheet.boundingBox) sheet.computeBoundingBox();
        h.y = dreamBox.copy(sheet.boundingBox).applyMatrix4(f.mesh.matrixWorld).max.y;
        return h;
      };
    const theDream = dream(S, [0, 1.96, -D / 2 + 0.5], () =>
      [girl, S.zus()].filter(f => f && f.g.visible && /^bed[LR]/.test(f.poseName || '')).map(overHead)
    );
    // little Z's rising from a sleeper's head, three each, one after the other, until the dream's cloud is there
    // (Oscar, 2026-12-21: "maybe before the dream cycle starts, show like little Z's at both sisters' heads to indicate
    // that they're sleeping. They can go whenever the dream bubbles appear")
    const zeds = [0, 1].map(n =>
      [0, 1, 2].map(i => {
        const z = S.figure('snurk' + n + i, SNORE[(i + n) % SNORE.length]);
        z.thing = z.fx = true;
        z.g.visible = false;
        return z;
      })
    );
    let zedT = 0,
      dreamt = false; // (no Z's between the dream and her getting up: they came back for the last moments, at daylight)
    const snooze = dt => {
      zedT += dt;
      const sleepers = [girl, S.zus()].filter(f => f && f.g.visible && /^bed[LR]$/.test(f.poseName || ''));
      if (theDream.on()) dreamt = true;
      else if (!sleepers.includes(girl)) dreamt = false;
      zeds.forEach((set, n) => {
        const f = !dreamt && sleepers[n];
        const head = f ? overHead(f) : null;
        const out = head && head.x < S.at([0, 0])[0] ? 1 : -1; // (from her face, not the crown by the headboard, and on towards the middle of the room)
        set.forEach((z, i) => {
          // (as slow as a sleeper's breathing: six seconds from her head to gone, a new one every two)
          const k = (zedT / 6 + i / 3 + n * 0.17) % 1;
          // (out of sight as it goes back down to start again)
          z.g.visible = !!head && k > 0.02 && k < 0.98;
          if (!head) return;
          const sway = Math.sin(k * Math.PI * 2);
          z.x = head.x + out * (0.2 + k * 0.32) + sway * 0.035;
          z.z = head.z + 0.12;
          z.floatY = z.y = head.y - 0.3 + k * 0.52;
          z.lean = sway * 0.16;
          // (it grows out of nothing and shrinks away again, softly at both ends)
          const soft = ease(Math.min(1, k / 0.25)) * ease(Math.min(1, (1 - k) / 0.25));
          z.g.scale.setScalar(Math.max(0.01, (0.6 + k * 0.4) * soft));
        });
      });
    };

    /* lying down and getting up: one way between sitting on the bed (k = 0) and lying under her blanket (k = 1), for either
       sister, both ways, so getting up is the same film backwards and a push halfway turns her round where she is.
         0 to TIP   sitting on the bed, her legs out along it, she lies back onto her pillow while its blanket is turned back
         TIP to 1   she pulls her blanket up in two long pulls, from her toes to her chin, the bed's with it
       Every frame has a drawing of its own (kids.js 'lig', 'bedL'): in a few steps at the stop-motion's pace, as the rest of
       the game moves, it was a row of jumps.
       At 1 she lies exactly as her sister lies asleep (paper.js stepSister: home.beds, home.lie), so a hand-over never shows */
    const TIP = 0.42,
      LAYT = 1.3, // seconds from sitting to lying under the blanket
      CLIMB = 0.7; // ...and from the floor to sitting on the bed
    const ease = k => k * k * (3 - 2 * k),
      part = (k, a, b) => Math.max(0, Math.min(1, (k - a) / (b - a)));
    // (from the foot of her card to where she sits, as paper.js seatDrop)
    const seatUp = who => (FIGS[who].h - KID[who].hem - 10) * along(who);
    const lay = (f, b, k) => {
      const [bx, bz] = S.at([b.x, b.z]);
      f.z = bz;
      f.pose.scale.y = 1;
      if (k < TIP) {
        const n = Math.round(ease(k / TIP) * LIG),
          u = n / LIG;
        // (ending with her seat where it is on the drawing of her lying down)
        f.x = bx - b.side * (0.25 + (feetOf(f.kid) - seatUp(f.kid) - 0.25) * u);
        f.lift = 0.5 + (LIE.lift - 0.5) * u;
        f.lean = (-b.side * u * Math.PI) / 2;
        f.poseName = 'lig' + n;
        f.view = 'side';
        f.face = -b.side;
      } else {
        const p = part(k, TIP + 0.05, 1),
          n = Math.floor((p - (0.8 * Math.sin(4 * Math.PI * p)) / (4 * Math.PI)) * QUILTS);
        f.view = 'front';
        f.lean = (-b.side * Math.PI) / 2;
        f.x = bx - b.side * feetOf(f.kid);
        f.lift = LIE.lift;
        f.poseName = (b.side < 0 ? 'bedL' : 'bedR') + (k >= 1 ? '' : Math.min(QUILTS - 1, Math.max(0, n)));
      }
      f.drawNow();
    };
    // between the floor in front of the bed (k = 0) and sitting on it (k = 1), both ways: with her back to it she hops up onto
    // its edge, sits there a moment with her legs down, and swings them up onto the bed
    const climb = (f, b, k) => {
      const [bx, bz] = S.at([b.x, b.z]),
        seat = seatUp(f.kid),
        swing = ease(part(k, 0.62, 1)),
        up = ease(part(k, 0.1, 0.44));
      f.lean = 0;
      f.x = bx - b.side * 0.25;
      f.face = -b.side;
      f.view = swing > 0.5 ? 'side' : 'front';
      f.poseName = up > 0.55 ? (swing > 0.5 ? 'lig0' : 'sit') : null;
      f.z = bz + (swing > 0 ? 0.5 * (1 - swing) : 0.78 - 0.28 * up);
      // (how high her feet are, standing; sitting, how high her seat is)
      f.lift =
        (0.5 - seat) * up +
        Math.sin(up * Math.PI) * 0.12 +
        Math.sin(swing * Math.PI) * 0.06 +
        (f.poseName ? seat : 0);
      // (she bends a little before she hops and as she lands)
      f.pose.scale.y =
        1 - 0.09 * Math.sin(part(k, 0, 0.12) * Math.PI) - 0.05 * Math.sin(part(k, 0.42, 0.56) * Math.PI);
      if (k <= 0) {
        f.lift = 0;
        f.pose.scale.y = 1;
        // (out of bed she stands on the floor again: the bed's height, held while she lay there, lets go of her)
        f.floatY = undefined;
      }
      f.drawNow();
    };
    // the drawings of it, made ahead, one a frame, from when somebody makes for her bed or lies in it
    const readyFor = (f, b) => {
      const list = [['sit', 'front'], [null, 'front']];
      for (let n = 0; n <= LIG; n++) list.push(['lig' + n, 'side']);
      for (let n = 0; n < QUILTS; n++) list.push([(b.side < 0 ? 'bedL' : 'bedR') + n, 'front']);
      return () => {
        const next = list.shift();
        if (next) f.prime(0, next[0] || 'stand', next[1]);
      };
    };
    // (a pose set between two stop-motion ticks shows only at the next one: drawn now, so no frame shows the old drawing)
    const drawn = f => f.drawNow();
    const bedToy = b => {
      let mode = 'on',
        t = 0,
        k = 0,
        want = 1,
        shut = 0,
        ready = () => {};
      const [bx, bz] = S.at([b.x, b.z]);
      let waking = -1,
        woke = false;
      const toy = {
        look: S.at([b.x * 0.5, 0]),
        get shot() {
          return theDream.on() ? { ly: 0.8, span: 10, tall: 6.2, rise: 0.3, riseTall: 0.46 } : null;
        },
        step(dt, inp) {
          // (while they dream the camera looks up a little, to the cloud)
          t += dt;
          ready();
          if (mode === 'on') {
            const k1 = Math.min(1, t / CLIMB);
            climb(girl, b, k1);
            if (t - dt < CLIMB * 0.12 && t >= CLIMB * 0.12) sfx.hop();
            if (k1 >= 1) {
              mode = 'bed';
              t = 0;
              k = 0;
              want = 1;
              shut = 0;
            }
            return;
          }
          if (mode === 'bed') {
            const dreaming = S.quest.stage === 'dream';
            // morning: she opens her eyes (a few soft stars), and a moment later gets up
            if (waking >= 0) {
              waking += dt;
              if (waking > 0.6 && !woke) {
                woke = true;
                sfx.chime();
                S.confetti(girl.x, 0.95, bz + 0.2, ['#f6efe2', '#f2c65c', '#b9a3e8'], 5, S.starGeo, 1.0, true);
              }
              if (waking > 1.4) {
                waking = -1;
                want = 0;
              }
            }
            if (!dreaming && (inp.act || inp.x)) want = 0;
            // (a moment sitting on the bed before she lies down)
            if (want > k && t > 0.08) k = Math.min(1, k + dt / LAYT);
            if (want < k) k = Math.max(0, k - (dt / LAYT) * 1.2);
            lay(girl, b, k);
            // her eyes shut a little while after the blanket is up, and open as soon as she is getting up
            shut = k >= 1 && want === 1 ? shut + dt : 0;
            girl.asleep = dreaming || (shut > 0.5 && !woke);
            if (k <= 0 && want === 0) {
              mode = 'off';
              t = 0;
              girl.asleep = false;
            }
            return;
          }
          const k1 = Math.min(1, t / CLIMB);
          climb(girl, b, 1 - k1);
          if (t - dt < CLIMB * 0.56 && t >= CLIMB * 0.56) sfx.hop();
          if (k1 >= 1) S.stopPlay();
        }
      };
      b.sleep = () => {
        mode = 'bed';
        t = 5;
        k = want = 1;
        shut = 1;
        waking = -1;
        woke = false;
        ready = readyFor(girl, b);
        lay(girl, b, 1);
        S.play(toy);
      };
      b.wakeUp = () => {
        if (mode === 'bed' && waking < 0) waking = 0;
      }; // (asleep in it from the start: the game's first picture)
      // her sister asleep in it: a tap (on her or her bed) wakes her, and she is the one who plays now (Oscar, 2026-11-29: before, the
      // girl hopped in on top of her, "buggy as fuck"). She walks up to the bed, they swap as the button swaps them (its face changes
      // too), and the one just woken gets out of bed; the other is the one asleep in her own bed now
      const sisterIn = () => {
        const z = S.zus();
        return !z.out && z.kid === b.who;
      };
      // waking her (Oscar: the swap was "too fast/much ... kinda buggy", then "buggy visually"): the two change who is who
      // at a moment when nothing shows it: the one at the bedside becomes the one at the bedside, the sleeper the sleeper,
      // drawn at once (before, the one at the bedside stood there for a few frames in the sleeper's drawing, blanket and
      // all), only the button's face changes. Then it plays slowly: the sleeper opens her eyes (a few soft stars), pushes
      // her blanket off and sits up (the lying down backwards), hops out; the one who woke her walks to her own bed (round
      // the unicorn, not through it), climbs in and lies down the same way. The toy ends when both are where they belong
      const wake = () => {
        const g0 = { x: girl.x, z: girl.z, face: girl.face, view: girl.view };
        if (!S.swap(true)) return;
        const z = S.zus(),
          other = Object.values(beds).find(o => o !== b),
          [ox, oz] = S.at([other.x, other.z]),
          to = [ox - other.side * 0.25, oz + 0.78];
        z.out = true;
        z.owner = null;
        z.leave = null;
        z.onTap = null;
        z.asleep = false;
        z.dozing = false;
        z.poseName = null;
        z.lift = 0;
        z.lean = 0;
        z.floatY = undefined;
        z.x = g0.x;
        z.z = g0.z;
        z.face = g0.face;
        z.view = g0.view;
        z.way = null;
        z.eyes = 'open';
        lay(girl, b, 1);
        girl.asleep = true;
        girl.eyes = 'shut';
        drawn(girl);
        drawn(z);
        // her way to her own bed: in front of the unicorn when it stands in the way
        const path = [];
        {
          const u = S.uni;
          if (u && !u.away && u.g.visible) {
            const [ax, az] = [g0.x, g0.z],
              dx = to[0] - ax,
              dz = to[1] - az,
              l2 = dx * dx + dz * dz || 1,
              s1 = Math.max(0, Math.min(1, ((u.x - ax) * dx + (u.z - az) * dz) / l2));
            if (Math.hypot(ax + dx * s1 - u.x, az + dz * s1 - u.z) < 0.6)
              path.push([u.x, Math.max(u.z, az, to[1]) + 0.65]);
          }
          path.push(to);
        }
        let w = 0,
          k = 1,
          zk = 0,
          zs = 'wait',
          zt = 0,
          off = -1;
        const ready1 = readyFor(girl, b),
          ready2 = readyFor(z, other);
        S.play({
          look: S.at([0, 0]),
          step(dt) {
            w += dt;
            ready1();
            ready2();
            // the woken one: asleep a moment, eyes open, gets up (the lying down backwards), hops off the bed
            if (off < 0) {
              if (w > 0.7 && girl.asleep) {
                girl.asleep = false;
                sfx.chime();
                S.confetti(girl.x, 0.95, bz + 0.2, ['#f6efe2', '#f2c65c', '#b9a3e8'], 5, S.starGeo, 1.0, true);
              }
              if (w > 1.0) k = Math.max(0, k - dt / LAYT);
              lay(girl, b, k);
              if (k <= 0 && w > 1.0) {
                off = 0;
              }
            } else if (off < 1) {
              const was = off;
              off = Math.min(1, off + dt / CLIMB);
              climb(girl, b, 1 - off);
              if (was < 0.56 && off >= 0.56) sfx.hop();
            }
            // the other one: once the sleeper's eyes are open she turns and walks to her own bed, climbs in and lies down
            if (zs === 'wait') {
              if (w > 0.9) zs = 'go';
            } else if (zs === 'go') {
              if (run(z, path[0][0], path[0][1], dt, 1.6)) {
                if (path.length > 1) path.shift();
                else {
                  zs = 'climb';
                  zt = 0;
                  z.walking = false;
                }
              }
            } else if (zs === 'climb') {
              zt += dt;
              const k1 = Math.min(1, zt / CLIMB);
              climb(z, other, k1);
              if (zt - dt < CLIMB * 0.12 && zt >= CLIMB * 0.12) sfx.hop();
              if (k1 >= 1) {
                zs = 'lie';
                zt = 0;
              }
            } else if (zs === 'lie') {
              zt += dt;
              if (zt > 0.08) zk = Math.min(1, zk + dt / LAYT);
              lay(z, other, zk);
              if (zk >= 1 && zt > 0.08) {
                // (she lies as stepSister lays her: it takes her over from here, and her eyes shut)
                zs = 'in';
                z.out = false;
                z.walking = false;
                S.confetti(
                  ox - other.side * feetOf(z.kid),
                  0.95,
                  oz + 0.2,
                  ['#f6efe2', '#cfeaf0'],
                  4,
                  undefined,
                  0.7,
                  true
                );
              }
            }
            if (off >= 1 && zs === 'in') S.stopPlay();
          }
        });
      };
      return () => {
        if (S.playing()) return;
        S.walkThen(
          bx - b.side * 0.25,
          bz + 0.78,
          () => {
            if (S.playing()) return;
            if (sisterIn()) {
              wake();
              return;
            }
            mode = 'on';
            t = 0;
            ready = readyFor(girl, b);
            S.play(toy);
          },
          1.2
        );
      };
    };
    for (const b of Object.values(beds)) S.tap(b.g, bedToy(b), 'bed-' + b.who);

    return {
      start: [0, D / 2 - 0.95],
      uni: [0.9, D / 2 - 0.8],
      shadow: { follow: 20 },
      step({ dt }) {
        hobbel.step({ dt });
        album.g.visible = !!S.gear.camera || photos.list().length > 0;
        present.g.visible = unwrapping || presentDue();
        {
          const [fx, fz] = S.at(front),
            near = Math.hypot(girl.x - fx, girl.z - fz) < 1.1 && !girl.asleep && Math.abs(girl.lean || 0) < 0.5; // her reflection, drawn again only when she or her look changes
          if (!near) paintGlass(null);
          else {
            const key = girl.kid + JSON.stringify(lookOf(girl.kid)) + JSON.stringify(girl.wear || {});
            if (key !== shown)
              paintGlass({
                key,
                c: cutout(
                  200,
                  girl.kid === 'fenna' ? 276 : 240,
                  g => drawKid(g, girl.kid, { view: 'front', wear: girl.wear || {} }),
                  PAPER,
                  1
                )
              });
          }
        }
        light.intensity += ((lit ? 1.9 : 0) - light.intensity) * Math.min(1, dt * 6);
        bulbMat.emissiveIntensity = lit ? 1.6 : 0.15;
        theDream.step(dt);
        snooze(dt);
        if (dreamAt < Infinity && (dreamAt -= dt) <= 0) {
          dreamAt = Infinity;
          theDream.start(() => {
            if (S.quest.stage === 'dream') S.quest.stage = 'zoek';
            S.morning();
            lit = false;
            wakeAt = 2.6;
          });
        }
        if (wakeAt < Infinity && (wakeAt -= dt) <= 0) {
          wakeAt = Infinity;
          if (sleeper && beds[sleeper].wakeUp) beds[sleeper].wakeUp();
        }
        if (skyDay) skyDay.opacity = 1 - S.eve();
        // (the bed's own pillow gives way to the one drawn under her head once she lies flat; its bedspread stays, under
        // the blanket she pulls up over herself: before, it went away the moment she lay down, a pop of the whole bed)
        for (const b of Object.values(beds)) {
          const bx = S.at([b.x, b.z])[0],
            on = [girl, S.zus()].filter(
              f => f.g.visible && /^bed[LR]/.test(f.poseName || '') && Math.abs(f.x - bx) < 1.2
            );
          b.pil.visible = !on.length;
          // (as she lies back the pillow gives way under her head: its front half would cover her face)
          let press = 0;
          // her blanket turned back as far as the one drawn over her (in step with her drawing: `drawnPose`); while she lies back, all the way, and made again when she sits up
          // Once somebody has slept in it the bed stays unmade: the blanket stays turned back as she left it (Oscar: it
          // went back over the bed when she got out, "dont do that"), till somebody lies in it again
          const bz = S.at([b.x, b.z])[1];
          let e = b.unmade ?? HEM;
          for (const f of [girl, S.zus()]) {
            if (!f || !f.g.visible || Math.abs(f.x - bx) > 1.2 || Math.abs(f.z - bz) > 0.3) continue;
            const m = /^bed[LR](\d+)?$/.exec(f.drawnPose || ''),
              back = /^lig(\d+)$/.exec(f.drawnPose || '');
            if (m) e = hemAt(f.kid, m[1] === undefined ? 1 : +m[1] / QUILTS);
            else if (back) {
              press = +back[1] / LIG;
              e += (hemAt(f.kid, 0) - e) * Math.min(1, press * 1.5);
            }
            if (m) b.unmade = hemAt(f.kid, 0);
          }
          b.pil.scale.z = 1 - 0.55 * press;
          b.pil.position.z = -0.165 * press;
          b.cover(e);
        }
      },
      // for the stage: where each sister lies ([x, z, which way she faces]), and the game's start: asleep, the dream, then morning
      beds: Object.fromEntries(
        Object.entries(beds).map(([who, b]) => [
          who,
          [...S.at([b.x - b.side * feetOf(who), b.z]), (-b.side * Math.PI) / 2]
        ])
      ),
      bedY: 0,
      lie: LIE.lift,
      // asleep in bed, the lamp off; the dream comes `wait` seconds later (Infinity: not until dreamIn is called). After the
      // dream the morning comes in at the window, and a little later she wakes up and hops out of bed
      sleep(who, wait = 0) {
        lit = false;
        sleeper = who;
        beds[who].sleep();
        dreamAt = wait;
      },
      dreamIn(sec) {
        dreamAt = sec;
      },
      shots: [
        {
          name: 'kamer',
          ax: 0,
          az: -0.1,
          fx: 0.3,
          fy: 0.2,
          fz: 0.25,
          lag: 1,
          span: 9.2,
          tall: 5.6,
          rise: 0.36,
          riseTall: 0.5
        }
      ],
      spots: {
        bed: [beds.anna.x, 0.6, beds.anna.z],
        lamp: [0, 0.8, -D / 2 + 0.3],
        mirror: [MX, 1, MZ],
        album: [TX, TH + 0.2, TZ],
        present: [PRX, 0.3, PRZ]
      },
      places: {
        start: [0, D / 2 - 0.95],
        bed: [beds.anna.x + 0.25, beds.anna.z + 0.78],
        middle: [0, 0.2],
        mirror: front
      },
      toys: { hobbel },
      info: () => ({
        lit,
        dreaming: theDream.on(),
        mirror: !!document.getElementById('mirrorbook'),
        reflection: !!shown,
        present: present.g.visible,
        album: album.g.visible,
        book: !!document.getElementById('photobook')
      })
    };
  }
};
