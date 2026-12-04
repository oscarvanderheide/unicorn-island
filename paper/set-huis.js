// Inside her house: the girls' bedroom, built like a doll's house with the front wall taken off. It stands far beside
// the world (lands.js ORIGIN), out of every other shot; her front door in the village is a cut to here (S.door).
// Two beds, a lamp between them, a rug, a window. She leaves by walking down over the doormat at the front.
import { THREE, paper, slab, card, blob, facet, edgeMat, whiteEdge } from './kit.js';
import { dream } from './quest.js';
import { cutout, drawKid, lookOf } from './figures.js';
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
  c.width = 512;
  c.height = Math.round((512 * h) / w);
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
      n = 9;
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
  c.width = 512;
  c.height = Math.round((512 * d) / w);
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
const bulbMat = new THREE.MeshStandardMaterial({ color: '#fff3d6', emissive: '#ffcf86', emissiveIntensity: 1.6 });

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
      S.wall(s * BX, -D / 2 + 0.62, 0.86, 0.5);
      // her blanket, drawn on paper and standing at the bed's front: lying flat when the bed is empty, drawn up over whoever lies here
      const [bc, bl] = quilt === 'pink' ? ['#ef9fb8', '#f8c6d6'] : ['#efcb58', '#f7e29a'];
      // (when somebody sleeps here the blanket is part of her drawing, kids.js 'bedL' / 'bedR', and this one is put away)
      const flat = new THREE.Group();
      flat.userData.live = true;
      g.add(flat);
      flat.add(pil);
      {
        const m = blanketCard(bc, bl, s < 0, false, 1.08, 0.3);
        m.position.set(-s * 0.27, 0.44, 0.46);
        flat.add(m);
        const top = blanketTop(bc, bl, s < 0, 1.08, 0.86);
        top.position.set(-s * 0.27, 0.456, 0.02);
        flat.add(top);
      } // (the front drape's top edge meets the flat top at the mattress's front)
      beds[who] = { g, flat, x: s * BX, z: -D / 2 + 0.62, side: s, who };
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
      for (const lx of [-0.27, 0.27]) for (const lz of [-0.19, 0.19]) put(box(0.05, TH - 0.05, 0.05, 'wood2'), TX + lx, (TH - 0.05) / 2, TZ + lz);
      S.wall(TX, TZ, 0.36, 0.28);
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

    S.floor(0, rect(-W / 2 + 0.05, -D / 2 + 0.1, W / 2 - 0.05, D / 2 - 0.02));
    S.door('voordeur', [-W / 2, D / 2 - 0.3, W / 2, D / 2 + 0.1], [0, D / 2 - 0.95], [0, 1]); // walking down off the front of the room, anywhere along it, is the way out (the mat only shows it)

    /* ---------------- a bed is a toy: she hops on and shuts her eyes; any push or a touch and she is up again ---------------- */
    const theDream = dream(S, [0, 1.96, -D / 2 + 0.5]);
    const bedToy = b => {
      let mode = 'on',
        t = 0;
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
          if (mode === 'on') {
            const k = Math.min(1, t / 0.32);
            girl.x = bx - b.side * 0.25;
            girl.z = bz + (1 - k) * 0.75;
            girl.lift = 0.5 * k + Math.sin(k * Math.PI) * 0.3;
            girl.poseName = k > 0.5 ? 'sit' : null;
            girl.view = 'side';
            girl.face = -b.side;
            if (k >= 1) {
              mode = 'bed';
              t = 0;
              sfx.hop();
            }
            return;
          }
          if (mode === 'bed') {
            const dreaming = S.quest.stage === 'dream';
            girl.asleep = dreaming || t > 1.1;
            // morning: she opens her eyes (a few soft stars), sits up a moment, and hops out of bed
            if (waking >= 0) {
              waking += dt;
              if (waking > 0.6) girl.asleep = false;
              if (waking > 0.6 && !woke) {
                woke = true;
                sfx.chime();
                S.confetti(girl.x, 0.95, bz + 0.2, ['#f6efe2', '#f2c65c', '#b9a3e8'], 5, S.starGeo, 1.0, true);
              }
              if (waking > 2.4) {
                waking = -1;
                inp = { act: true };
              }
            }
            girl.z = bz;
            // asleep she lies down: the doll laid along the bed, her head on the pillow (Oscar: "they sit now instead of lying down")
            if (girl.asleep) {
              girl.x = bx - b.side * LIE.feet;
              girl.lift = LIE.lift;
              girl.lean = (-b.side * Math.PI) / 2;
              girl.poseName = b.side < 0 ? 'bedL' : 'bedR';
              girl.view = 'front';
            } else {
              girl.x = bx - b.side * 0.25;
              girl.lift = 0.5;
              girl.lean = 0;
              girl.poseName = 'sit';
              girl.view = 'side';
              girl.face = -b.side;
            }
            if (!dreaming && (inp.act || inp.x)) {
              mode = 'off';
              t = 0;
              girl.asleep = false;
              girl.lean = 0;
              girl.x = bx - b.side * 0.25;
              girl.view = 'side';
            }
            return;
          }
          const k = Math.min(1, t / 0.3);
          girl.z = bz + k * 0.78;
          girl.lift = 0.5 * (1 - k) + Math.sin(k * Math.PI) * 0.25;
          girl.poseName = null;
          if (k >= 1) {
            girl.lift = 0;
            // (out of bed she stands on the floor again: the bed's height, held while she lay there, lets go of her)
            girl.floatY = undefined;
            S.stopPlay();
          }
        }
      };
      b.sleep = () => {
        mode = 'bed';
        t = 5;
        waking = -1;
        woke = false;
        S.play(toy);
      };
      b.wakeUp = () => {
        if (mode === 'bed' && waking < 0) waking = 0;
      }; // (asleep in it from the start: the game's first picture)
      // her sister asleep in it: a tap (on her or her bed) wakes her, and she is the one who plays now (Oscar, 2026-11-29: before, the
      // girl hopped in on top of her, "buggy as fuck"). She walks up to the bed, they swap as the button swaps them (its face changes
      // too), and the one just woken hops out of bed; the other is the one asleep in her own bed now
      const sisterIn = () => {
        const z = S.zus();
        return !z.out && z.kid === b.who;
      };
      // waking her (Oscar: the swap was "too fast/much ... kinda buggy"): the two change who is who at a moment when nothing shows
      // it: the one at the bedside becomes the one at the bedside, the sleeper the sleeper, only the button's face changes. Then it
      // plays slowly: the sleeper opens her eyes (a few soft stars), sits up, climbs out; the one who woke her walks to her own bed
      // and climbs in. The toy ends when both are where they belong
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
        let w = 0,
          zs = 'wait',
          zt = 0,
          out = false;
        const lie = () => {
          girl.x = bx - b.side * LIE.feet;
          girl.z = bz;
          girl.lift = LIE.lift;
          girl.lean = (-b.side * Math.PI) / 2;
          girl.poseName = b.side < 0 ? 'bedL' : 'bedR';
          girl.view = 'front';
        };
        lie();
        girl.asleep = true;
        S.play({
          look: S.at([0, 0]),
          step(dt) {
            w += dt;
            // the woken one: asleep a moment, eyes open, sits up, climbs down
            if (w < 1.3) {
              lie();
              if (w > 0.7 && girl.asleep) {
                girl.asleep = false;
                sfx.chime();
                S.confetti(girl.x, 0.95, bz + 0.2, ['#f6efe2', '#f2c65c', '#b9a3e8'], 5, S.starGeo, 1.0, true);
              }
            } else if (w < 2.1) {
              girl.asleep = false;
              girl.lean = 0;
              girl.x = bx - b.side * 0.25;
              girl.z = bz;
              girl.lift = 0.5;
              girl.poseName = 'sit';
              girl.view = 'side';
              girl.face = -b.side;
              if (!out) {
                out = true;
                sfx.hop();
              }
            } else if (w < 2.6) {
              const k = (w - 2.1) / 0.5,
                e = k * k * (3 - 2 * k);
              girl.z = bz + e * 0.78;
              girl.lift = 0.5 * (1 - e) + Math.sin(k * Math.PI) * 0.15;
              girl.poseName = null;
            } else {
              girl.lift = 0;
              girl.z = bz + 0.78;
              girl.poseName = null;
              // (she was the sister asleep in her bed, held at its height: now she stands on the floor)
              girl.floatY = undefined;
            }
            // the other one: once the sleeper's eyes are open she turns and walks to her own bed, climbs in and lies down
            if (zs === 'wait') {
              if (w > 0.9) zs = 'go';
            } else if (zs === 'go') {
              if (run(z, to[0], to[1], dt, 1.6)) {
                zs = 'climb';
                zt = 0;
                z.walking = false;
              }
            } else if (zs === 'climb') {
              zt += dt;
              const k = Math.min(1, zt / 0.45),
                e = k * k * (3 - 2 * k);
              z.x = to[0];
              z.z = oz + (1 - e) * 0.78;
              z.lift = 0.5 * e + Math.sin(k * Math.PI) * 0.2;
              z.poseName = k > 0.5 ? 'sit' : null;
              z.view = 'side';
              z.face = -other.side;
              if (k >= 1) {
                zs = 'sit';
                zt = 0;
                sfx.hop();
              }
            } else if (zs === 'sit') {
              zt += dt;
              z.lift = 0.5;
              z.poseName = 'sit';
              if (zt > 0.6) {
                zs = 'in';
                z.out = false;
                z.walking = false;
                S.confetti(ox - other.side * LIE.feet, 0.95, oz + 0.2, ['#f6efe2', '#cfeaf0'], 4, undefined, 0.7, true);
              }
            }
            if (w > 2.7 && zs === 'in') {
              S.stopPlay();
            }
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
            S.play(toy);
          },
          1.2
        );
      };
    };
    for (const b of Object.values(beds)) S.tap(b.g, bedToy(b));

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
        for (const [who, b] of Object.entries(beds))
          b.flat.visible = !(
            (S.sister() === who && !S.zus().out) ||
            (Math.abs(girl.lean || 0) > 1 && Math.abs(girl.x - S.at([b.x, b.z])[0]) < 1.2)
          );
      },
      // for the stage: where each sister lies ([x, z, which way she faces]), and the game's start: asleep, the dream, then morning
      beds: Object.fromEntries(
        Object.entries(beds).map(([who, b]) => [
          who,
          [...S.at([b.x - b.side * LIE.feet, b.z]), (-b.side * Math.PI) / 2]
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
