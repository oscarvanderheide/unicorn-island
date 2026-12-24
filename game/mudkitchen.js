// The sisters' mud kitchen at the end of the crates by the village's brook: old planks, small, at their own size. Oscar, 2026-12-24,
// after a big tub ("feels really out of place such a large tub") and a mockup with a basket and steps in an order ("feels very
// arranged and difficult for girls to understand"): "perhaps we can keep it in a different way where it is just a thing with
// several fixed interactions maybe". So: every part answers a tap by itself and at once, none needs another, none comes first.
//   the pans      each swings on its hook and rings its own note
//   the bowl      the spoon goes round in the mud and it slops over the edge; tap on and it goes faster
//   the oven      rattles, smokes, and a mud cake hops out onto the shelf, another one each time. A cake is a thing like those in
//                 the crates: it can be carried off, and thrown in the brook, where it melts (brookplay.js)
//   the cupboard  its doors open and stay open: a kettle, a pan of mud, a pot of pebbles. A tap, and it hops onto the stove
//   the stove     two plates. Whatever stands on one gets hot: the kettle whistles, the mud plops, the pebbles jump. Anything from
//                 the crates can be put there with a finger too: it sizzles and hops
import { THREE, paper } from './kit.js';
import { E, S as Sm, C, P, piece, ink } from './cut.js';
import { matOf } from './gifts.js';

const PAN = (col, r) => ({
  w: 60,
  h: 120,
  draw(g) {
    piece(g, '#8D6A48', C(30, 8, 30, 62, 4.5));
    piece(g, col, E(30, 86, r, r));
    ink(g, 'rgba(255,255,255,.28)', E(26, 81, r * 0.56, r * 0.56));
  }
});
const OVEN = {
  w: 150,
  h: 104,
  draw(g) {
    piece(
      g,
      '#EFE4CF',
      P([
        [6, 5],
        [144, 5],
        [144, 99],
        [6, 99]
      ])
    );
    for (const x of [28, 52, 76]) piece(g, '#6E9DC4', E(x, 20, 6.5, 6.5), 0.4);
    piece(
      g,
      '#4d494c',
      P([
        [22, 36],
        [128, 36],
        [128, 88],
        [22, 88]
      ]),
      0.5
    );
    const flame = (x, h) => {
      ink(
        g,
        '#E98F4C',
        Sm([
          [x - 11, 86],
          [x - 8, 86 - h * 0.5],
          [x, 86 - h],
          [x + 8, 86 - h * 0.55],
          [x + 11, 86]
        ])
      );
      ink(g, '#F6CF6B', E(x, 82, 5, 4));
    };
    flame(50, 19);
    flame(75, 25);
    flame(101, 18);
  }
};
const DOOR = {
  w: 74,
  h: 104,
  draw(g) {
    piece(
      g,
      '#B98A5A',
      P([
        [4, 5],
        [70, 5],
        [70, 99],
        [4, 99]
      ])
    );
    ink(g, '#A97B4D', C(28, 9, 28, 95, 0.9));
    ink(g, '#A97B4D', C(50, 9, 50, 95, 0.9));
    piece(g, '#EFE4CF', E(60, 50, 5, 5), 0.4);
  }
};
/* what is in the cupboard */
const KETTLE = {
  w: 110,
  h: 100,
  draw(g) {
    piece(g, '#6f9a6a', C(30, 34, 55, 8, 4.5), 0.4);
    piece(g, '#6f9a6a', C(55, 8, 80, 34, 4.5), 0.4);
    piece(g, '#8FB58A', C(80, 66, 102, 42, 6), 0.5);
    piece(g, '#8FB58A', E(55, 64, 33, 29));
    ink(g, '#A9C9A2', E(45, 56, 11, 9));
    piece(g, '#6f9a6a', E(55, 37, 19, 6), 0.5);
    piece(g, '#EFE4CF', E(55, 30, 5.5, 5.5), 0.4);
  }
};
const potOf = (col, rim) => g => {
  piece(g, rim, E(12, 52, 8, 6), 0.4);
  piece(g, rim, E(108, 52, 8, 6), 0.4);
  piece(
    g,
    col,
    P([
      [18, 36],
      [102, 36],
      [96, 92],
      [24, 92]
    ])
  );
};
const MUDPAN = {
  w: 120,
  h: 98,
  draw(g) {
    potOf('#6E9DC4', '#5987ad')(g);
    piece(g, '#7e5742', E(60, 36, 43, 12), 0.6);
    ink(g, '#94694f', E(48, 34, 11, 4));
    ink(g, '#94694f', E(76, 38, 8, 3));
  }
};
const PEBBLES = {
  w: 120,
  h: 98,
  draw(g) {
    potOf('#D98C6A', '#c0744f')(g);
    piece(g, '#6b5148', E(60, 36, 43, 11), 0.6);
    for (const [x, y, c] of [
      [34, 32, '#B9B4AE'],
      [50, 28, '#C9A98A'],
      [66, 30, '#A39C94'],
      [83, 31, '#B9B4AE'],
      [58, 37, '#D8D2C8'],
      [75, 38, '#C9A98A'],
      [42, 38, '#A39C94']
    ])
      piece(g, c, E(x, y, 9, 7), 0.4);
  }
};
/** the cakes: v says what is on top */
const CAKE = {
  w: 150,
  h: 130,
  draw(g, v = 0) {
    piece(
      g,
      '#7E5742',
      Sm([
        [16, 116],
        [22, 78],
        [44, 60],
        [106, 60],
        [128, 78],
        [134, 116],
        [76, 124]
      ])
    );
    ink(g, '#94694F', E(75, 72, 38, 9));
    // (mud runs down it like icing)
    ink(
      g,
      '#5f3f2f',
      Sm([
        [30, 72],
        [75, 62],
        [120, 72],
        [118, 92],
        [108, 84],
        [96, 100],
        [84, 86],
        [68, 96],
        [54, 84],
        [42, 98],
        [32, 86]
      ])
    );
    const daisy = (x, y, c) => {
      for (let i = 0; i < 6; i++)
        piece(g, c, E(x + Math.cos(i * 1.047) * 9.5, y + Math.sin(i * 1.047) * 9.5, 7, 5, i * 1.047), 0.4);
      piece(g, '#F2C65C', E(x, y, 5.5, 5.5), 0.3);
    };
    if (v === 0)
      [
        [48, 58, '#f4a6c4'],
        [102, 58, '#f6efe2'],
        [75, 44, '#bba6ea']
      ].forEach(q => daisy(...q));
    if (v === 1) {
      // a snail that lives on it now
      piece(
        g,
        '#E9C9A0',
        Sm([
          [40, 62],
          [48, 52],
          [92, 52],
          [106, 34],
          [116, 40],
          [110, 62]
        ])
      );
      piece(g, '#D98C6A', E(70, 40, 23, 22));
      ink(g, '#B9694C', E(72, 41, 13, 12));
      ink(g, '#E7A788', E(74, 42, 6, 5.5));
      ink(g, '#3c3335', E(110, 42, 2, 2.4));
    }
    if (v === 2) {
      // feathers and a pebble
      for (const [x, a, c] of [
        [52, -0.35, '#8FC1D4'],
        [75, 0, '#F2C65C'],
        [98, 0.35, '#E98F8F']
      ])
        piece(g, c, E(x + a * 30, 34, 8, 25, a), 0.6);
      piece(g, '#B9B4AE', E(75, 60, 18, 9), 0.5);
    }
    if (v === 3) {
      // apples, stalk and all
      for (const x of [50, 100, 75]) {
        piece(g, '#D9594C', E(x, x === 75 ? 40 : 54, 15, 14));
        piece(g, '#6f9a4e', E(x + 6, x === 75 ? 25 : 39, 7, 3.6, -0.5), 0.4);
      }
    }
  }
};

/** o: { x, z: its middle, a: how far it is turned, y: the ground, brook (brookplay.js) } */
export function mudKitchen(S, o) {
  const { sfx } = S,
    { y, brook } = o,
    [ox, oz] = S.at([0, 0]),
    W = 1.86,
    D = 0.52,
    TOP = 0.66, // (the shelf comes to the little sister's middle)
    root = new THREE.Group();
  const turn = o.a || 0;
  root.position.set(o.x, y, o.z);
  root.rotation.y = turn;
  S.root.add(root);
  /** where in the set a spot (x, z) of the kitchen is */
  const at = (x, z) => [o.x + Math.cos(turn) * x + Math.sin(turn) * z, o.z - Math.sin(turn) * x + Math.cos(turn) * z];
  /* What is carried or thrown goes round it: in front of its wood, over its top, before the back board. In its own measure, along
     its front (u), up (h) and out of it (v) */
  {
    const F = D / 2 + 0.18,
      B = -D / 2 + 0.14,
      loc = (x, z) => [
        Math.cos(turn) * (x - o.x) - Math.sin(turn) * (z - o.z),
        Math.sin(turn) * (x - o.x) + Math.cos(turn) * (z - o.z)
      ],
      out = (u, h, v) => {
        const [x, z] = at(u, v);
        return [x, y + h, z];
      };
    brook.standsInTheWay({
      round(from, to) {
        const p = ([x, h, z]) => {
            const [u, v] = loc(x, z),
              on = Math.abs(u) < W / 2 + 0.15 && Math.abs(v) < D / 2 + 0.02;
            return { u, v, h: h - y, top: on && h - y > TOP - 0.02, in: on && h - y <= TOP - 0.02 };
          },
          a = p(from),
          b = p(to),
          via = [];
        if (a.in) via.push(out(a.u, a.h + 0.03, F), out(a.u, TOP + 0.16, F));
        if (b.v < -D / 2) {
          // (to the water behind it: over the back board, if it comes past there at all)
          const k = (a.v + D / 2) / (a.v - b.v),
            u = a.u + (b.u - a.u) * k;
          if (a.v > -D / 2 && Math.abs(u) < W / 2 + 0.2) via.push(out(u, TOP + 1.0, -D / 2));
        } else if (b.top && !a.in && !a.top) via.push(out(a.u + (b.u - a.u) * 0.6, TOP + 0.34, D / 2 + 0.12));
        else if (b.in) via.push(out(b.u, TOP + 0.16, F), out(b.u, b.h + 0.03, F));
        else if (a.top && !b.top) via.push(out(a.u + (b.u - a.u) * 0.3, TOP + 0.34, D / 2 + 0.12));
        return via;
      },
      skin(ray, half) {
        // (the finger's line, from over the top down: where it first meets the kitchen)
        const top = TOP + 0.09 + half,
          low = 0.06 + half,
          p1 = ray(top),
          p0 = ray(low);
        if (!p1 || !p0) return null;
        const [u1, v1] = loc(...p1),
          [u0, v0] = loc(...p0),
          // (along it, k = 0 at the top's height, 1 low by the ground, less than 0 over the top)
          kAt = v => (v1 - v) / (v1 - v0 || 1e-6),
          k = v1 > F ? kAt(F) : v1 < B ? kAt(B) : 0;
        if (k > 1 || k < -1.2) return null;
        const u = u1 + (u0 - u1) * k,
          h = top + (low - top) * k;
        // (coming in from the side it is up in time)
        if (Math.abs(u) > W / 2 + 0.4) return null;
        const [x, , z] = out(u, 0, v1 + (v0 - v1) * k);
        return [x, z, y + h - half];
      }
    });
  }
  /** bits that fly up at a spot of it */
  const bits = (x, h, z, ...rest) => {
    const [px, pz] = at(x, z);
    S.confetti(px + ox, y + h, pz + oz, ...rest);
  };
  const wood = ['#c79a66', '#d3a873', '#c08f5c'].map(c => paper(c)),
    dark = paper('#8d6a48');
  const plank = (w, h, d, x, q, z, m, to = root) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    b.position.set(x, q, z);
    b.castShadow = b.receiveShadow = true;
    to.add(b);
    return b;
  };
  for (const s of [-1, 1]) {
    plank(0.07, 1.48, 0.07, s * (W / 2 - 0.09), 0.74, -D / 2, dark);
    plank(0.05, TOP - 0.03, D - 0.06, s * (W / 2 - 0.05), TOP / 2, 0, wood[2]);
  }
  for (let i = 0; i < 3; i++) plank(W, 0.17, 0.035, 0, TOP + 0.29 + i * 0.185, -D / 2 + 0.05, wood[i]);
  plank(W + 0.08, 0.06, D + 0.08, 0, TOP, 0.02, wood[1]);
  plank(W - 0.1, TOP - 0.08, 0.03, 0, TOP / 2, -D / 2 + 0.03, dark);
  plank(0.05, TOP - 0.05, D - 0.04, 0.02, TOP / 2, 0, wood[2]);
  plank(W - 0.1, 0.04, D - 0.04, 0, 0.05, 0, wood[2]);
  S.wall(o.x, o.z, W / 2 + 0.04, D / 2 + 0.05 + Math.abs(turn) * 0.5);
  // (a tap on it is never a tap on the water behind it)
  brook.screens.push([o.x + ox, y, o.z + oz - D / 2, W + 0.1, 1.5]);
  const card = (D_, key, w, v = 0, hang = 0) => {
    const h = (w * D_.h) / D_.w,
      geo = new THREE.PlaneGeometry(w, h);
    geo.translate(0, hang ? -h / 2 : h / 2, 0);
    const m = new THREE.Mesh(geo, matOf(key, D_, v));
    m.castShadow = true;
    return m;
  };
  const part = (x, h, z, ...m) => {
    const g = new THREE.Group();
    g.position.set(x, h, z);
    g.userData.live = true;
    if (m.length) g.add(...m);
    root.add(g);
    return g;
  };
  /** what a tap does, while she is not busy with something else */
  const tap = (g, fn, own) =>
    S.tap(g, () => {
      if (S.playing()) return;
      // (with something in her hands a tap on the kitchen puts it on the stove; the cupboard still opens: `own`)
      if (!own && brook.serve(plateFor())) return;
      // (from far off she walks up to it first)
      const [fx, fz] = at(1.15, 0.8);
      if (Math.hypot(S.girl.x - ox - o.x, S.girl.z - oz - o.z) > 3) S.walkThen(fx + ox, fz + oz, fn, 0.5);
      else fn();
    });
  const smoke = (x, h, n) => bits(x, h, 0, ['#f6f1e6', '#e6dfd2'], n, S.circleGeo, 0.9);

  /* the pans */
  const pans = [
    ['#6E9DC4', 25, 0.8],
    ['#B9C2C8', 21, 1.0],
    ['#D98C6A', 17, 1.26]
  ].map(([col, r, pitch], i) => {
    const g = part(-0.68 + i * 0.27, TOP + 0.75, -D / 2 + 0.085, card(PAN(col, r), 'modder-pan' + i, 0.24, 0, 1)),
      p = { g, a: 0, v: 0 };
    tap(g, () => {
      p.v += (p.a > 0 ? -1 : 1) * 7;
      sfx.pan(pitch);
      bits(g.position.x, TOP + 0.5, 0, ['#fbf7ee', '#f2c65c'], 3, undefined, 0.8);
    });
    return p;
  });

  /* the bowl */
  // (clear of the board behind it, all the way round)
  const R = 0.25,
    BOWL_Z = 0.115,
    bowl = part(-0.46, TOP + 0.03, BOWL_Z),
    enamel = new THREE.MeshStandardMaterial({ color: '#efe4cf', side: THREE.DoubleSide, roughness: 0.9 }),
    side = new THREE.Mesh(new THREE.CylinderGeometry(R, R * 0.62, 0.19, 36, 1, true), enamel),
    rim = new THREE.Mesh(new THREE.TorusGeometry(R, 0.016, 6, 40), paper('#6e9dc4')),
    // (streaks in the mud, so that it can be seen going round)
    mc = document.createElement('canvas');
  mc.width = mc.height = 128;
  {
    const g = mc.getContext('2d');
    g.fillStyle = '#7e5742';
    g.fillRect(0, 0, 128, 128);
    g.lineCap = 'round';
    ['#94694f', '#694534', '#a67a5b'].forEach((c, k) => {
      g.strokeStyle = c;
      g.lineWidth = 7 - k;
      g.beginPath();
      for (let i = 0; i <= 40; i++) {
        const a = k * 2.09 + i * 0.13,
          r = 6 + i * 1.3;
        g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r);
      }
      g.stroke();
    });
  }
  const map = new THREE.CanvasTexture(mc);
  map.colorSpace = THREE.SRGBColorSpace;
  const mud = new THREE.Mesh(
      new THREE.CircleGeometry(R * 0.95, 36),
      new THREE.MeshStandardMaterial({ map, roughness: 0.95 })
    ),
    spin = new THREE.Group(),
    spoon = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.022, 0.42, 7), paper('#b98a5a'));
  side.position.y = 0.095;
  side.castShadow = true;
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.19;
  mud.rotation.x = -Math.PI / 2;
  mud.position.y = 0.155;
  spoon.position.set(0.15, 0.31, 0);
  spoon.rotation.z = -0.35;
  spoon.castShadow = true;
  spin.add(spoon);
  bowl.add(side, rim, mud, spin);
  let whirl = 0,
    slop = 0,
    stirs = 0;
  tap(bowl, () => {
    stirs++;
    whirl = Math.min(17, whirl + 6.5);
    sfx.splash(0.3);
  });

  /* the cooking plates: two round slices of a log above the oven (Oscar, 2026-12-24: "the stove in the mud kitchen needs like
     two circular pieces of wood on top as cooking pits"). A cake out of the oven comes to stand on the right one */
  const PLATES = [0.265, 0.685];
  for (const x of PLATES) {
    const disc = (r, h, m) => {
      const q = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.03, 36), m);
      q.position.set(x, TOP + h, 0.05);
      q.castShadow = q.receiveShadow = true;
      root.add(q);
    };
    // (bark, the pale wood, and two rings in it)
    disc(0.18, 0.045, paper('#6f4c33'));
    disc(0.153, 0.05, paper('#ecd2a2'));
    disc(0.1, 0.053, paper('#c08f5c'));
    disc(0.075, 0.056, paper('#ecd2a2'));
    disc(0.03, 0.059, paper('#c08f5c'));
  }

  /* the oven and its cakes */
  const oven = part(0.475, 0.06, D / 2, card(OVEN, 'modder-oven', 0.82)),
    glow = new THREE.Mesh(
      new THREE.PlaneGeometry(0.56, 0.27),
      new THREE.MeshBasicMaterial({ color: '#f6b25c', transparent: true, opacity: 0, depthWrite: false })
    );
  glow.position.set(0.475, 0.06 + 0.23, D / 2 + 0.008);
  glow.userData.live = true;
  root.add(glow);
  let bake = -1,
    baked = 0,
    puffs = 0;
  const cakes = [0, 1, 2, 3].map(v =>
    brook.add(
      'taart',
      { D: CAKE, size: 0.44, deep: 0.3, fast: 0.9, dye: [0.55, 0.34, 0.2], n: v, melts: true },
      'taart|' + v
    )
  );
  const [doorX, doorZ] = at(0.475, D / 2 + 0.05);
  const plates = PLATES.map(px => {
    const [sx, sz] = at(px, 0.07),
      hot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.185, 0.185, 0.012, 36),
        new THREE.MeshBasicMaterial({ color: '#f0803c', transparent: true, opacity: 0, depthWrite: false })
      );
    hot.position.set(px, TOP + 0.077, 0.05);
    hot.userData.live = true;
    root.add(hot);
    return {
      x: sx,
      y: y + TOP + 0.075,
      z: sz,
      tilt: 0,
      once: true,
      stand: at(1.15, 0.8),
      px,
      hot,
      heat: 0,
      last: null,
      beat: 0
    };
  });
  /** the plate to put something on: a free one, the right one first for a cake, or the one that was used longest */
  const plateFor = first => {
    const order = first ? [plates[1], plates[0]] : plates;
    return order.find(p => !brook.on(p)) || [...order].sort((a, b) => b.heat - a.heat)[0];
  };
  // (the plates themselves, for a tap: lying over them and standing behind them, unseen)
  {
    const m = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false }),
      w = PLATES[1] - PLATES[0] + 0.42,
      flat = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.42), m),
      back = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.3), m);
    flat.rotation.x = -Math.PI / 2;
    back.position.set(0, 0.15, -0.16);
    tap(part((PLATES[0] + PLATES[1]) / 2, TOP + 0.085, 0.05, flat, back), () => {
      for (const p of plates) if (!brook.on(p)) smoke(p.px, TOP + 0.15, 2);
      sfx.puff();
    });
  }
  // (a finger lets something go over the stove)
  brook.rests.push((cx, cy) => {
    const far = p => {
        const [sx, sy] = S.onScreen(p.x + ox, p.y + 0.12, p.z + oz);
        return Math.hypot(sx - cx, sy - cy);
      },
      p = plates.reduce((a, b) => (far(a) <= far(b) ? a : b)),
      [lx] = S.onScreen(p.x + ox - 0.4, p.y, p.z + oz),
      [rx] = S.onScreen(p.x + ox + 0.4, p.y, p.z + oz);
    return far(p) < Math.max(30, (rx - lx) * 0.45) ? p : null;
  });
  tap(oven, () => {
    if (bake >= 0) return;
    bake = 0;
    sfx.hinge();
  });

  /* the cupboard, and what is in it */
  const inside = new THREE.Mesh(
    new THREE.PlaneGeometry(0.8, 0.54),
    new THREE.MeshStandardMaterial({ color: '#5a4334', roughness: 1 })
  );
  inside.position.set(-0.44, 0.33, D / 2 - 0.2);
  root.add(inside);
  const doors = [-1, 1].map(s => {
    const g = part(-0.44 + s * 0.405, 0.06, D / 2, card(DOOR, 'modder-deur', 0.4));
    g.children[0].position.x = -s * 0.2;
    g.children[0].scale.x = -s;
    return { g, s };
  });
  const stock = [];
  let open = 0,
    ajar = 0,
    peeks = 0;
  const cupboard = () => {
    if (open > 0) return void (open = Math.min(open, 0.01));
    // (time enough to look and choose)
    open = 14;
    peeks++;
    sfx.door(true);
  };
  for (const d of doors) tap(d.g, cupboard, true);
  let cooked = 0;
  const near = fn => {
    if (S.playing()) return;
    const [fx, fz] = at(1.15, 0.8);
    if (Math.hypot(S.girl.x - ox - o.x, S.girl.z - oz - o.z) > 3) S.walkThen(fx + ox, fz + oz, fn, 0.5);
    else fn();
  };
  [
    ['ketel', KETTLE, -0.71],
    ['modderpan', MUDPAN, -0.44],
    ['keipan', PEBBLES, -0.17]
  ].forEach(([kind, card, px]) => {
    const [sx, sz] = at(px, D / 2 - 0.1),
      kept = { x: sx, y: y + 0.08, z: sz, tilt: 0 },
      K = {
        D: card,
        size: 0.27,
        deep: 0.35,
        fast: 0.8,
        kept,
        // (shut away behind the doors)
        may: t => t.slot !== kept || ajar > 0.6,
        tap: t =>
          near(() => {
            if (t.st !== 'home') return;
            if (t.slot === kept) {
              open = Math.max(open, 8);
              sfx.hop();
              brook.putOn(t, plateFor(), 0.5);
            } else if (t.slot.once) {
              t.slot.heat = 0.9;
              t.slot.sung = false;
            }
          })
      },
      t = brook.add(kind, K, 'modder|' + kind);
    t.slot = kept;
    brook.goHome(t);
    stock.push(kept);
  });

  let glint = 0;
  /** what stands on the stove gets hot, does what it does for a while, and simmers on until it is tapped again */
  const cook = (p, dt) => {
    const t = brook.on(p),
      here = t && t.st === 'home';
    if (!here || p.last !== t) {
      p.last = here ? t : null;
      p.heat = p.beat = 0;
      p.sung = false;
    }
    // (a free plate glows at her when she has something in her hands: here too)
    const wants = !here && brook.holds() ? 0.45 + 0.35 * Math.sin((glint += dt) * 3) : 0;
    p.hot.material.opacity += ((here ? 0.8 : wants) - p.hot.material.opacity) * Math.min(1, dt * 2.5);
    if (!here || t.kind === 'taart') return;
    const was = p.heat;
    p.heat += dt;
    const h = p.heat,
      go = h > 0.9 && h < 6 ? Math.min(1, (h - 0.9) * 1.2, (6 - h) * 1.5) : 0,
      passed = q => was < q && h >= q;
    if (passed(1)) cooked++;
    // (it trembles, and hops the more the hotter it gets)
    t.tilt = Math.sin(h * 38) * 0.035 * go;
    t.y = p.y + Math.abs(Math.sin(h * 11)) * (t.kind === 'ketel' ? 0.02 : t.K.kept ? 0.012 : 0.07) * go;
    brook.place(t);
    p.beat -= dt;
    if (p.beat > 0) return;
    if (!go) {
      p.beat = 1.4;
      if (h > 0.9) smoke(p.px, TOP + 0.42, 1);
      return;
    }
    if (t.kind === 'ketel') {
      p.beat = 0.16;
      bits(p.px + 0.13, TOP + 0.26, 0.08, ['#f6f1e6', '#e6dfd2'], 2, S.circleGeo, 1.3);
      if (h > 2.2 && !p.sung) {
        p.sung = true;
        sfx.kettle();
      }
    } else if (t.kind === 'modderpan') {
      p.beat = 0.28 + Math.random() * 0.3;
      bits(p.px, TOP + 0.3, 0.1, ['#7e5742', '#94694f', '#694534'], 4, S.circleGeo, 1.5);
      sfx.bubblePop();
    } else if (t.kind === 'keipan') {
      p.beat = 0.13 + Math.random() * 0.16;
      bits(p.px, TOP + 0.32, 0.1, ['#B9B4AE', '#C9A98A', '#A39C94', '#D8D2C8'], 2, S.circleGeo, 2.6);
      sfx.stone(0.5);
    } else {
      p.beat = 0.3;
      smoke(p.px, TOP + 0.35, 2);
      if (t.K.squeaks && Math.random() < 0.4) sfx.squeak();
      else sfx.puff();
    }
  };

  return {
    state: () => ({
      stirs,
      whirl: +whirl.toFixed(1),
      baked,
      baking: bake >= 0,
      open: +ajar.toFixed(2),
      peeks,
      cooked,
      stove: plates.map(p => brook.on(p)?.kind || null),
      pans: pans.map(p => +p.a.toFixed(2))
    }),
    step({ dt, tick }) {
      dt = Math.min(dt, 0.05);
      for (const p of pans) {
        p.v += (-p.a * 60 - p.v * 1.5) * dt;
        p.a += p.v * dt;
        p.g.rotation.z = p.a;
      }
      if (whirl > 0.05) {
        const a = whirl * dt;
        spin.rotation.y -= a;
        mud.rotation.z -= a * 0.8;
        whirl *= Math.exp(-dt * 0.75);
        if (whirl < 0.5) whirl = 0;
        slop += a;
        if (slop > 2.6) {
          slop = 0;
          sfx.splash(0.1 + whirl * 0.012);
          if (whirl > 5) {
            const q = Math.random() * 6.28;
            bits(
              -0.46 + Math.cos(q) * R,
              TOP + 0.24,
              BOWL_Z + Math.sin(q) * R,
              ['#7e5742', '#94694f', '#694534'],
              Math.round(whirl / 3),
              S.circleGeo,
              0.7 + whirl * 0.07
            );
          }
        }
      }
      if (bake >= 0) {
        const was = bake;
        bake += dt;
        const k = Math.min(1, bake * 3);
        glow.material.opacity = 0.55 * k * (0.8 + 0.2 * Math.sin(tick * 0.6));
        oven.rotation.z = Math.sin(bake * 42) * 0.012 * k;
        puffs -= dt;
        if (puffs <= 0) {
          puffs = 0.3;
          smoke(0.75, TOP + 0.72, 2);
        }
        if (Math.floor(bake * 5) !== Math.floor(was * 5)) sfx.thud(0.25);
        if (bake > 1.5) {
          // (what still stands there makes room)
          bake = -1;
          glow.material.opacity = 0;
          oven.rotation.z = 0;
          const next = cakes[baked % 4].st === 'gone' ? cakes[baked % 4] : cakes.find(t => t.st === 'gone');
          if (next) {
            baked++;
            smoke(0.48, 0.45, 6);
            sfx.chime();
            const p = plateFor(true),
              old = brook.on(p);
            if (old) brook.leave(old);
            brook.pop(next, [doorX, y + 0.12, doorZ], p);
          }
        }
      }
      if (open > 0) open -= dt;
      const to = open > 0 ? 1 : 0,
        was = ajar;
      ajar += (to - ajar) * Math.min(1, dt * (to ? 9 : 7));
      if (was > 0.12 && ajar <= 0.12) sfx.door(false);
      for (const { g, s } of doors) g.rotation.y = -s * ajar * -1.9;
      for (const slot of stock) {
        const t = brook.on(slot);
        if (t && t.st === 'home') t.g.visible = ajar > 0.02;
      }
      for (const p of plates) cook(p, dt);
    }
  };
}
