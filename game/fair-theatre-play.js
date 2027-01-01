// The play in the jungle's theatre (docs/islands/regenboog-theatre.md): the guests of the fair act out what the two sisters did, with great
// care and very badly. Who plays whom is always the same: the hippo is the unicorn (a carrot tied on for a horn), the kangaroo the younger
// sister and the zebra the older one (paper wigs), the giraffe is mama, the elephant is sea, wind and whatever has to be pulled.
// How everything stands is worked out from the scene and its time, every frame (`pose(n, t)`), so a scene can be shown at any moment.
// The stage it is played on, its curtain and when a tap brings what: set-schouwburg.js. All of it on one sheet, without the game:
// node cdp.mjs tests/t-fair-theatre-sheet.mjs
import { THREE, card, paper, whiteEdge, circlePts, lazyTex, paperBump, PAPER, rng } from './kit.js';
import { cutout, piece, ink, line, E, S as SM, C, P, U } from './cut.js';
import { FOLK, corn } from './fair-folk.js';
import { KEEPERS } from './fair-keepers-card.js';
import { LION } from './fair-lion-card.js';
import { wrapped } from './fair-wrap.js';
import { SAMPLE } from './paperworks.js';
import { starCard } from './loststar.js';

const TAU = Math.PI * 2,
  GOLD = '#f0c04e',
  CREAM = '#fff4e2',
  ROSE = '#e8798f',
  WOOD = '#c98f5f',
  WOOD2 = '#a8734a',
  CARROT = '#f08a35',
  CARROT2 = '#d56f20',
  GREEN = '#6fae72',
  BLOND = '#f3c64e',
  BLOND2 = '#dfab35',
  BROWN = '#7a4a34',
  BROWN2 = '#633a29';
// (the lost star on the stage: the lamps light it, no glow round it)
const STAGE = { shine: 0.35, glow: 0 };
const lit = (c, e, k) => paper(c, { extra: { emissive: e, emissiveIntensity: k } });
/** 0 before `a`, 1 after `b`, soft in between */
export const ramp = (t, a, b) => {
  const k = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
/** up and down again between `a` and `b`, as something thrown */
const arc = (t, a, b) => {
  const k = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return 4 * k * (1 - k);
};

/* ---------------- small paper things ---------------- */
export const box = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; // prettier-ignore
export const disc = (r, x = 0, y = 0, n = 22) => circlePts(r, 11, n).map(([a, b]) => [a + x, b + y]);
const oval = (rx, ry, x = 0, y = 0, n = 26) => Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * TAU) * rx, y + Math.sin((i / n) * TAU) * ry]);
export const star = (r, x = 0, y = 0) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = Math.PI / 2 + (i / 10) * TAU;
    return [x + Math.cos(a) * (i % 2 ? r * 0.46 : r), y + Math.sin(a) * (i % 2 ? r * 0.46 : r)];
  });
/** a piece of card `pts` in colour `c` (or a material) in group `g` */
export const put = (g, pts, c, x = 0, y = 0, z = 0, thick = 0.05) => {
  const m = card(pts, thick, typeof c === 'string' ? paper(c) : c, whiteEdge);
  m.position.set(x, y, z);
  g.add(m);
  return m;
};
const live = parent => {
  const g = new THREE.Group();
  g.userData.live = true;
  parent.add(g);
  return g;
};

/* ---------------- the costumes, drawn over the guest (the heads turn with their drawing: fair-folk.js) ---------------- */
const at = (g, x, y, a, fn) => {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  fn();
  g.restore();
};
/** a carrot for a horn, its foot at (0, 0), pointing up */
const carrot = (g, k = 1) => {
  for (const [a, l] of [[-1.15, 17], [-1.9, 15], [1.2, 14]]) piece(g, GREEN, C(0, 2, Math.sin(a) * l * k, 2 - Math.cos(a) * l * k, 4 * k, 3 * k), 0.4);
  piece(g, CARROT, P([[-11 * k, 1 * k], [-6 * k, 6 * k], [7 * k, 6 * k], [12 * k, 0], [2 * k, -74 * k], [-1 * k, -74 * k]]), 0.8);
  for (const [x, y, w] of [[-7, -10, 9], [1, -24, 8], [-4, -38, 6], [1, -52, 4]]) line(g, CARROT2, 2.4 * k, [[x * k, y * k], [(x + w) * k, (y - 1.5) * k]]);
};
const hippoHead = f => [112, 78 + (f === 5 ? 20 : f === 1 || f === 2 ? -6 : f === 4 ? -8 : 0), f === 3 ? 0.2 : f === 6 ? 0.16 : f === 1 || f === 2 || f === 4 ? -0.12 : 0];
/** the hippo is the unicorn; `bare`: her carrot has fallen off */
const asUnicorn = bare => (g, f) =>
  at(g, ...hippoHead(f), () => {
    // (the string it is tied on with, under her chin)
    piece(g, CREAM, C(20, -40, -6, 41, 2.6), 0.3);
    if (!bare) at(g, 25, -34, 0.3, () => carrot(g, 1.05));
  });
/** the kangaroo, and the little one in her pouch, in yellow wigs with a pink bow */
const asYounger = (g, f) => {
  const dy = f === 1 ? 32 : f === 2 ? 8 : 16,
    bow = (x, y, k) => {
      for (const s of [-1, 1]) piece(g, ROSE, P([[x, y], [x + s * 17 * k, y - 11 * k], [x + s * 17 * k, y + 11 * k]]), 0.5);
      piece(g, '#cf5f78', E(x, y, 5 * k, 5 * k), 0.4);
    };
  if (f === 3 || f === 4) {
    const y = (f === 4 ? 136 : 148) + dy;
    piece(g, BLOND, U(E(112, y - 14, 11, 10), E(126, y - 21, 13, 10), E(140, y - 16, 9, 8), E(104, y - 1, 8, 10)), 0.6);
    bow(116, y - 26, 0.62);
  }
  at(g, 134, 72 + dy, f === 2 ? -0.12 : f === 1 ? 0.1 : 0, () => {
    piece(g, BLOND2, U(E(-34, 26, 13, 13), E(-30, 44, 10, 10), E(-38, 8, 14, 14)), 0.6);
    piece(g, BLOND, U(E(-30, -8, 16, 16), E(-22, -25, 16, 14), E(-4, -32, 17, 13), E(13, -24, 11, 10), E(-26, 12, 12, 13)), 0.8);
    bow(-26, -34, 1.15);
  });
};
/** the zebra in a brown wig with a tail */
const asOlder = (g, f) => {
  const shake = f === 7 ? 1 : f === 8 ? -1 : 0;
  at(g, 160, 54, shake * 0.16 + (f === 10 ? 0.12 : 0), () => {
    piece(g, BROWN2, SM([[-26, -22], [-46, -30], [-64, -12], [-62, 22], [-52, 40], [-44, 22], [-42, 0]]), 0.8);
    piece(g, GOLD, E(-29, -20, 8, 9), 0.5);
    piece(g, BROWN, U(E(-14, -20, 17, 14), E(2, -27, 17, 11), E(16, -20, 10, 8), E(-20, -4, 9, 14)), 0.8);
  });
};
/** the giraffe is mama: a paper mane down that neck, and a carrot of her own */
const asMama = (g, f) => {
  const back = [[121, 96], [113, 118], [107, 140], [100, 162], [92, 184], [82, 206]];
  back.forEach(([x, y], i) => piece(g, ['#f3b7cc', '#c9b5ec', '#a9dcd0'][i % 3], E(x, y, 13, 17, 0.35), 0.6));
  at(g, 144, 78, f === 1 ? -0.75 : f === 18 ? -0.12 : 0, () => {
    piece(g, '#c9b5ec', U(E(-19, -14, 12, 13), E(-6, -26, 11, 9)), 0.6);
    piece(g, '#f3b7cc', U(E(-27, 4, 11, 14), E(5, -24, 8, 7)), 0.6);
    at(g, 17, -21, 0.35, () => carrot(g, 0.92));
  });
};

/* ---------------- whoever stands on the stage: a flat card, a drawing at a time ---------------- */
/** `spec`: { w, h, draw(g, f) }, `high`: how tall in steps; `room`: [left, above, right] round the drawing for what sticks out of it */
export function actor(parent, spec, high, { dress = null, room = [0, 0, 0], cut = null } = {}) {
  const [l, up, r] = room,
    w = spec.w + l + r,
    h = spec.h + up,
    k = high / spec.h,
    geo = new THREE.PlaneGeometry(w * k, h * k),
    mats = new Map(),
    g = live(parent);
  geo.translate(((r - l) / 2) * k, (h / 2) * k, 0);
  const D = {
    w,
    h,
    draw(q, f) {
      q.save();
      q.translate(l, up);
      if (cut) {
        q.beginPath();
        q.rect(...cut);
        q.clip();
      }
      q.save();
      spec.draw(q, f);
      q.restore();
      dress?.(q, f);
      q.restore();
    }
  };
  const mat = f => {
    let m = mats.get(f);
    if (!m) {
      const map = lazyTex(() => cutout(w, h, q => D.draw(q, f), PAPER, 1.25, 4));
      map.colorSpace = THREE.SRGBColorSpace;
      map.anisotropy = 4;
      m = new THREE.MeshStandardMaterial({ map, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.92, bumpMap: paperBump, bumpScale: 0.6 });
      mats.set(f, m);
    }
    return m;
  };
  const mesh = new THREE.Mesh(geo, mat(0));
  mesh.castShadow = true;
  g.add(mesh);
  const me = {
    g,
    D,
    k,
    high,
    /** there it stands, in drawing `f`: `face` 1 right, -1 left; `lean` in its own plane; `turn` round its foot; `flat`: pressed down */
    at(x, y, z, f = 0, { face = 1, lean = 0, turn = 0, flat = 1, on = parent } = {}) {
      if (g.parent !== on) on.add(g);
      g.visible = true;
      g.position.set(x, y, z);
      g.rotation.set(0, turn, lean, 'ZYX');
      g.scale.set(face * (2 - flat), flat, 1);
      mesh.material = mat(f);
      return me;
    },
    off: () => (g.visible = false)
  };
  return me;
}

/** a piece of popcorn */
let cornMat = null;
const picCorn = () => {
  if (!cornMat) {
    const map = lazyTex(() => cutout(40, 40, q => (piece(q, '#FCF8F1', corn(20, 21, 13)), ink(q, '#F1CF6B', E(20, 22, 4, 3.4))), PAPER, 2, 3));
    map.colorSpace = THREE.SRGBColorSpace;
    cornMat = new THREE.MeshStandardMaterial({ map, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.92 });
  }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.24), cornMat);
  m.castShadow = true;
  m.userData.live = true;
  m.visible = false;
  return m;
};

/** her horn by itself: it lies on its side as it rolls */
export const carrotCard = () => {
  const map = lazyTex(() => cutout(60, 116, q => at(q, 30, 88, 0, () => carrot(q, 1.05)), PAPER, 2, 3));
  map.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.66), new THREE.MeshStandardMaterial({ map, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.92 }));
  m.castShadow = true;
  return m;
};

/** the play, in a group of its own: x from -2.5 to 2.5, y 0 on the boards, z from -0.95 (the backdrop) to 0.85.
 *  `fx`: { ...sounds, confetti(x, y, z, colours, n) }, or nothing on the sheet */
export function thePlay(fx = null, prints = () => SAMPLE) {
  const root = new THREE.Group();
  root.userData.live = true;
  /** the two who come out of the paper: in her own prints, costume and all (fair-wrap.js) */
  const wrappedUp = () => {
    const of = (spec, high, dress, [l, up, r]) => {
      const D = {
        w: spec.w + l + r,
        h: spec.h + up,
        size: high,
        draw(q, f) {
          q.save();
          q.translate(l, up);
          q.save();
          spec.draw(q, f);
          q.restore();
          dress(q, f);
          q.restore();
        }
      };
      const W = wrapped(D, prints());
      return actor(root, W, (high * D.h * W.h) / (spec.h * D.h));
    };
    return {
      wrappedHippo: of(FOLK.nijlpaard, 1.32, asUnicorn(false), [0, 74, 40]),
      wrappedKangaroo: of(FOLK.kangoeroe, 1.42, asYounger, [0, 22, 0])
    };
  };
  const say = (name, ...a) => fx?.[name]?.(...a);

  const cast = {
    hippo: actor(root, FOLK.nijlpaard, 1.32, { dress: asUnicorn(false), room: [0, 74, 40] }),
    bareHippo: actor(root, FOLK.nijlpaard, 1.32, { dress: asUnicorn(true), room: [0, 20, 10] }),
    kangaroo: actor(root, FOLK.kangoeroe, 1.42, { dress: asYounger, room: [0, 22, 0] }),
    zebra: actor(root, FOLK.zebra, 1.22, { dress: asOlder, room: [0, 20, 0] }),
    elephant: actor(root, FOLK.olifant, 1.12),
    mama: actor(root, FOLK.giraf, 3.0, { dress: asMama, room: [0, 60, 40] }),
    lion: actor(root, LION, 1.35),
    stilts: actor(root, FOLK.stelten, 2.75),
    // (without his cart)
    panda: actor(root, KEEPERS.panda, 1.62, { cut: [0, 0, 166, 300] })
  };

  /* ---- scenery that more than one scene uses ---- */
  const wave = (parent, w, h, c, o, z) => {
    const pts = [[-w, -0.6], [w, -0.6]]; // prettier-ignore
    const n = Math.round(w * 13);
    for (let i = n; i >= 0; i--) {
      const x = -w + (i * 2 * w) / n;
      pts.push([x, h - 0.26 + Math.abs(Math.sin(x * 2.2 + o)) * 0.26]);
    }
    const g = live(parent);
    put(g, pts, c, 0, 0, z, 0.05);
    return g;
  };
  /** the backdrop: a sheet as wide as the opening, let down behind everything */
  const back = (g, c) => put(g, box(-2.75, -0.1, 2.75, 3.75), c, 0, 0, -1.0, 0.04);
  let round = 0;
  const boat = live(root);
  {
    // (a side in front and one behind, they stand between them: it turns round before everybody's eyes)
    for (const s of [1, -1]) {
      put(boat, [[-1.62, 0.6], [-1.12, -0.28], [1.12, -0.28], [1.62, 0.6]], WOOD, 0, 0, 0.13 * s);
      put(boat, [[-1.7, 0], [1.7, 0], [1.66, 0.13], [-1.66, 0.13]], WOOD2, 0, 0.52, 0.18 * s);
      put(boat, box(-1.3, 0, 1.3, 0.06), WOOD2, 0, 0.1, 0.17 * s, 0.03);
      put(boat, box(-0.21, -0.16, 0.21, 0.16), CREAM, 0.62 * s, 0.22, 0.18 * s, 0.03).rotation.z = 0.08;
    }
  }
  const oars = [-0.62, 0.72].map(x => {
    const g = live(boat);
    put(g, box(-0.035, -0.95, 0.035, 0.42), WOOD2, 0, 0, 0, 0.04);
    put(g, oval(0.11, 0.24, 0, -1.02), WOOD2, 0, 0, 0.005, 0.04);
    g.position.set(x, 0.62, 0.24);
    return g;
  });
  /** the three of them in the boat; `row`: how far they are with it (turns); `faces`: which drawing each is in */
  const crew = (row, { hippo = 0, kangaroo = 0, zebra = 0 } = {}, dip = 1) => {
    const heave = Math.sin(row * TAU);
    cast.kangaroo.at(-0.98, -0.14, 0.0, kangaroo, { on: boat, lean: -0.07 * heave * dip });
    cast.hippo.at(-0.06, -0.1, 0.02, hippo, { on: boat, lean: -0.05 * heave * dip });
    cast.zebra.at(0.95, 0.06, 0.0, zebra, { on: boat, face: 1, lean: -0.07 * heave * dip });
    oars.forEach((g, i) => (g.rotation.z = 0.35 + Math.sin(row * TAU + i * 0.5) * 0.5));
  };

  const scenes = [];
  const scene = (name, long, build) => {
    const g = live(root),
      play = build(g);
    g.visible = false;
    scenes.push({ name, long, g, play });
  };

  /* ---------------- 1: the egg. It rocks, it cracks, and she cannot get out of the lower half ---------------- */
  scene('ei', 7, g => {
    back(g, '#6f6a80');
    const hole = put(g, [[-2.3, 0], [2.3, 0], [2.2, 1.5], [1.6, 2.6], [0.5, 3.15], [-0.7, 3.1], [-1.8, 2.5], [-2.25, 1.3]], '#565068', 0, -0.05, -0.93, 0.04); // prettier-ignore
    hole.receiveShadow = true;
    for (const [x, h, w] of [[-2.0, 1.0, 0.5], [2.0, 1.25, 0.55], [-1.45, 0.5, 0.42], [1.55, 0.45, 0.4]]) put(g, [[-w, 0], [w, 0], [w * 0.75, h * 0.7], [w * 0.1, h], [-w * 0.7, h * 0.75]], h > 0.9 ? '#8a8499' : '#9a94a8', x, 0, -0.75, 0.05); // prettier-ignore
    for (const [x, h] of [[-1.7, 0.62], [-0.9, 0.42], [0.3, 0.7], [1.2, 0.5]]) put(g, [[-0.13, 0], [0.13, 0], [0.02, -h]], '#8a8499', x, 3.3, -0.8, 0.05); // prettier-ignore
    // the egg in two halves, a jagged edge between them
    const RX = 0.8,
      RY = 1.0,
      CY = 1.0,
      side = a => [Math.cos(a) * RX * (1 - 0.13 * Math.sin(a)), CY + Math.sin(a) * RY],
      jag = Array.from({ length: 9 }, (_, i) => [-RX + 0.02 + (i * 2 * (RX - 0.02)) / 8, CY + (i % 2 ? 0.12 : -0.06)]),
      up = Array.from({ length: 17 }, (_, i) => side((i / 16) * Math.PI)),
      down = Array.from({ length: 17 }, (_, i) => side(Math.PI + (i / 16) * Math.PI)),
      SPOTS = [['#f3b7cc', -0.36, 1.45, 0.17], ['#a9dcd0', 0.28, 1.6, 0.13], ['#c9b5ec', 0.4, 1.3, 0.1], ['#f6d98b', -0.05, 1.78, 0.09], ['#c9b5ec', -0.45, 0.62, 0.14], ['#f6d98b', 0.05, 0.6, 0.18], ['#f3b7cc', 0.46, 0.66, 0.12], ['#a9dcd0', -0.12, 0.26, 0.11]], // prettier-ignore
      egg = live(g),
      halves = [true, false].map(top => {
        const h = live(egg);
        put(h, top ? [...up, ...jag] : [...down, ...jag.slice().reverse()], '#fbf1dc', 0, 0, 0, 0.05);
        for (const [c, x, y, r] of SPOTS) if (y > CY + 0.1 === top) put(h, oval(r, r * 1.1, x, y, 16), c, 0, 0, 0.035, 0.02);
        return h;
      });
    // (her feet under the half she keeps on)
    const shoes = live(egg);
    for (const x of [-0.17, 0.17]) put(shoes, oval(0.14, 0.1, x, -0.11, 16), ROSE, 0, 0, -0.04, 0.04);
    return (t, was) => {
      const hit = s => was < s && t >= s,
        rock = ramp(t, 0.5, 1.2) * 0.05 + ramp(t, 1.7, 2.6) * 0.1,
        shake = t < 2.8 ? Math.sin(t * (t > 1.7 ? 15 : 6)) * rock : 0,
        out = t > 2.8,
        walk = ramp(t, 3.7, 4.3) * Math.max(0, t - 3.9),
        x = Math.max(-3.4, -walk * 0.95 - 0.9 * Math.max(0, t - 6)),
        waddle = t > 3.9 ? Math.sin(t * 11) * 0.13 : 0,
        hop = t > 3.9 ? Math.abs(Math.sin(t * 11)) * 0.05 : 0;
      egg.position.set(x, 0.27 + hop, 0.4);
      egg.rotation.z = shake + waddle;
      // (off goes the top)
      const [top, low] = halves,
        k = Math.max(0, t - 2.8);
      top.visible = k < 1.5;
      top.position.set(k * 0.75, 5.2 * k - 6.4 * k * k + (out ? 0.05 : 0), -0.1 * Math.min(1, k * 4) - 0.5 * Math.min(1, k));
      top.rotation.z = -k * 2.6;
      // (round her bottom it stays)
      low.visible = true;
      shoes.visible = out;
      cast.hippo.at(x, 0.05 + hop + 0.2 * arc(t, 2.8, 3.3) + (out ? 0.6 : 0), 0.3, !out ? 0 : t < 3.9 ? 4 : t < 4.6 ? 3 : 0, { lean: shake + waddle, face: t > 4.4 ? -1 : 1 });
      // the two of them stroke it, and are startled
      const pet = t < 1.7 ? Math.sin(t * 5) * 0.06 * ramp(t, 0.1, 0.5) : 0,
        jump = 0.35 * arc(t, 2.85, 3.3);
      cast.kangaroo.at(-1.45 - 0.12 * ramp(t, 1.8, 2.4) + (t > 4.3 ? 0.2 : 0), jump, -0.1, t < 1.7 ? 0 : t < 2.8 ? 1 : t < 3.6 ? 2 : t < 4.6 ? 0 : 5, { lean: -0.05 - pet });
      cast.zebra.at(1.45 + 0.12 * ramp(t, 1.8, 2.4), jump, -0.1, t > 2.9 && t < 4 ? 11 : 0, { face: -1, lean: 0.05 + pet });
      if (hit(0.5) || hit(1.1)) say('rustle', 0.3);
      if (hit(1.8) || hit(2.2)) say('knock');
      if (hit(2.8)) {
        say('pop');
        say('chime');
        say('confetti', 0, 1.6, 0.3, ['#fbf1dc', '#f3b7cc', '#a9dcd0'], 12, undefined, 2);
      }
      for (const s of [4.1, 4.6, 5.1, 5.6, 6.1]) if (hit(s)) say('thud', 0.25);
      if (hit(4.7)) say('giggle');
    };
  });

  /* ---------------- 2: mama. She bends down and nuzzles her; her star falls off, on the elephant's head ---------------- */
  scene('mama', 7.4, g => {
    back(g, '#2f3f7d');
    const R = rng(31);
    for (let i = 0; i < 12; i++) {
      const x = -2.1 + (i * 4.2) / 11 + (R() - 0.5) * 0.2,
        y = 1.9 + R() * 1.3;
      put(g, star(0.07 + R() * 0.07), '#fff1bd', x, y, -0.95, 0.03);
    }
    put(g, disc(0.42), '#f6e7ad', -1.55, 2.75, -0.94, 0.03);
    // the hill she looks over, and the grass in front
    const hill = [[-2.7, 0]]; // prettier-ignore
    for (let i = 0; i <= 24; i++) hill.push([-2.7 + (i * 5.4) / 24, 0.95 + Math.sin(i * 0.33 + 0.4) * 0.22 + (i % 2) * 0.03]);
    hill.push([2.7, 0]);
    put(g, hill.reverse(), '#3f6a72', 0, 0, -0.5, 0.05);
    const bush = [[-0.75, 0], [0.75, 0], [0.8, 0.26], [0.6, 0.5], [0.34, 0.46], [0.12, 0.66], [-0.16, 0.5], [-0.42, 0.62], [-0.62, 0.42], [-0.8, 0.3]]; // prettier-ignore
    put(g, bush, '#4f8a72', 1.35, 0, 0.66, 0.05);
    const gem = live(g);
    gem.add(starCard(0.24, STAGE).g);
    return (t, was) => {
      const hit = s => was < s && t >= s,
        bend = ramp(t, 0.7, 2.1) * (1 - ramp(t, 3.5, 4.3)),
        rub = t > 2.1 && t < 3.5 ? Math.sin((t - 2.1) * 9) * 0.03 : 0,
        lean = bend * 0.74 + rub,
        // her foot is behind the hill
        mx = 1.35 - bend * 0.12,
        my = -0.35 + Math.sin(t * 1.3) * 0.02;
      cast.mama.at(mx, my, -0.72, t < 1.2 ? 0 : t < 4.3 ? 18 : 0, { face: -1, lean });
      // (on the tip of her carrot: in her drawing's measure, turned with her)
      const k = cast.mama.k,
        px = -(178 - 102) * k,
        py = (400 + 14) * k,
        [sx, sy] = [mx + px * Math.cos(lean) - py * Math.sin(lean), my + px * Math.sin(lean) + py * Math.cos(lean)],
        fall = Math.max(0, Math.min(1, (t - 4.2) / 0.75)),
        ex = 1.18,
        ey = 1.2;
      if (t < 4.2) gem.position.set(sx, sy, -0.62);
      else gem.position.set(0.72 + (ex - 0.72) * fall, 2.95 + (ey - 2.95) * fall * fall + 0.32 * arc(t, 4.95, 5.35) + 0.12 * arc(t, 5.35, 5.6), -0.55 + 1.0 * fall);
      gem.rotation.z = t < 4.2 ? lean : fall * 5.4 + ramp(t, 4.95, 5.5) * 0.7;
      const up = t < 3.6;
      cast.hippo.at(-0.62, 0.12 * arc(t, 3.6, 4) + (t > 2.1 && t < 3.5 ? 0.03 : 0), 0.15, t < 2.1 ? 0 : t < 3.5 ? 1 : 6, { lean: up ? 0.16 * ramp(t, 0.2, 0.9) : 0 });
      // the elephant behind the bush: bonk. He looks up; and round. Who was that?
      const bonk = arc(t, 4.95, 5.3);
      cast.elephant.at(1.42, 0.02, 0.45, t < 4.95 ? 0 : t < 5.5 ? 4 - 4 : t < 6.2 ? 3 : 0, { face: t > 6.2 && t < 6.8 ? 1 : -1, flat: 1 - 0.16 * bonk, lean: t > 5.5 && t < 6.2 ? -0.1 : 0 });
      if (hit(0.8)) say('hum');
      if (hit(2.2) || hit(2.9)) say('heart');
      if (hit(3.6)) say('chime');
      if (hit(4.95)) say('bonk');
      if (hit(6.3)) say('giggle');
    };
  });

  /* ---------------- 3: the boat. The star goes on ahead; the elephant with the last wave has to sneeze ---------------- */
  scene('boot', 7.2, g => {
    back(g, '#3b4c92');
    const R = rng(12);
    for (let i = 0; i < 9; i++) put(g, star(0.09 + R() * 0.06), '#fff1bd', -2.1 + R() * 4.2, 2.0 + R() * 1.1, -0.95, 0.03);
    const guide = live(g);
    guide.add(starCard(0.46, STAGE).g);
    for (const x of [-0.13, 0.13]) put(guide, disc(0.045, x, 0.05, 10), '#4a3550', 0, 0, 0.05, 0.02);
    put(guide, box(-0.012, 0.4, 0.012, 1.9), CREAM, 0, 0, -0.02, 0.02);
    const far = wave(g, 2.8, 0.98, '#4f8fb8', 0, -0.7),
      mid = wave(g, 2.7, 0.5, '#6aa9dd', 0.7, 0.42),
      // the last one is the elephant's: it holds it before itself
      last = live(g);
    {
      const pts = [[-0.62, 0], [0.6, 0], [0.66, 0.42], [0.42, 0.62], [0.2, 0.46], [-0.02, 0.66], [-0.24, 0.47], [-0.46, 0.62], [-0.68, 0.4]]; // prettier-ignore
      put(last, pts, '#86bfe2', 0, 0, 0);
    }
    const front = wave(g, 2.7, 0.3, '#86bfe2', 1.6, 0.62);
    return (t, was) => {
      const hit = s => was < s && t >= s,
        row = t < 3.4 ? ramp(t, 0.2, 0.9) * (t - 0.2) * 0.75 : t < 4.9 ? 2.3 : 2.3 + (t - 4.9) * 0.8,
        going = ramp(t, 0.4, 1.4) * (1 - ramp(t, 3.2, 3.6)),
        spin = ramp(t, 3.72, 4.95),
        off = ramp(t, 5.0, 7.2);
      // (the waves are pushed to and fro, each row the other way)
      const sea = Math.sin(t * 1.7) * 0.2;
      far.position.x = sea * 0.6;
      mid.position.x = -sea;
      front.position.x = sea;
      const bob = Math.sin(t * 2.4) * 0.05;
      boat.visible = true;
      boat.scale.setScalar(0.88);
      boat.position.set(-0.42 + 0.27 * ramp(t, 0.4, 3.4) - 0.7 * off, 0.46 + bob + 0.34 * arc(t, 3.7, 4.95), 0);
      boat.rotation.set(0, spin * Math.PI * 3, Math.sin(t * 1.9) * 0.04, 'ZYX');
      const dizzy = t > 3.7 && t < 5.3;
      crew(row, { hippo: dizzy ? 3 : 0, kangaroo: dizzy ? 2 : t > 1.2 && t < 2.2 ? 5 : 0, zebra: dizzy ? 7 + (Math.floor(t * 9) % 2) : 0 });
      guide.position.set(0.6 + 0.7 * ramp(t, 0.4, 3.2), 2.45 + Math.sin(t * 2.1) * 0.06, -0.55);
      guide.rotation.z = Math.sin(t * 2.1) * 0.12;
      // the elephant: it itches; cheeks full; and there it goes
      const f = t < 2.3 ? 0 : t < 3.6 ? 2 : t < 4.3 ? 3 : t < 5.4 ? 0 : 5,
        back2 = 0.12 * ramp(t, 2.3, 3.55) - 0.3 * arc(t, 3.6, 4.2);
      cast.elephant.at(1.42, 0, 0.7, f, { face: -1, lean: -back2 });
      last.position.set(1.16 - 0.08 * going, 0.02 + Math.abs(Math.sin(t * 2.4)) * 0.05 + 0.5 * arc(t, 3.62, 4.4), 0.8);
      // (the second time round he has it upside down)
      last.scale.y = round % 2 ? -1 : 1;
      if (round % 2) last.position.y += 0.55;
      last.rotation.z = 0.1 - 1.2 * arc(t, 3.62, 4.4);
      if (hit(0.3) || hit(1.6) || hit(2.9)) say('splash', 0.35);
      if (hit(2.4)) say('sniff');
      if (hit(3.0)) say('sniff');
      if (hit(3.62)) say('sneeze');
      if (hit(3.8)) say('whoosh');
      if (hit(4.9)) say('thud', 0.4);
      if (hit(5.3)) say('giggle');
      if (hit(6)) say('splash', 0.35);
    };
  });

  /* ---------------- 4: the bang. Everybody is whisked off on strings; the mountain falls over, and there sits the lion ---------------- */
  const corns = Array.from({ length: 22 }, (_, i) => {
    const m = picCorn();
    root.add(m);
    const R = rng(90 + i * 7);
    for (let k = 0; k < 5; k++) R();
    return { m, wait: R() * 1.1, u: (R() - 0.5) * 2.4, v: 4.2 + R() * 1.9, w: 0.2 + R() * 0.7, r: R() * 6 };
  });
  scene('knal', 8.4, g => {
    back(g, '#e9a77c');
    put(g, disc(0.5, 0, 0, 30), '#f6d98b', -1.45, 2.45, -0.95, 0.03);
    wave(g, 2.8, 0.72, '#4f8fb8', 0.4, -0.72);
    const mount = live(g);
    // (it stands on its foot, and that is where it tips over: towards us, flat on its face)
    put(mount, [[-2.0, 0], [0, 0], [-0.62, 1.5], [-0.78, 1.95], [-1.0, 1.86], [-1.2, 1.97], [-1.38, 1.5]], '#8d6f63', 0, 0, 0, 0.06); // prettier-ignore
    put(mount, [[-1.28, 1.62], [-0.7, 1.62], [-0.78, 1.95], [-1.0, 1.86], [-1.2, 1.97]], '#e8623f', 0, 0, 0.045, 0.03); // prettier-ignore
    for (const [x, y, l] of [[-1.3, 1.25, 0.4], [-0.72, 0.9, 0.5], [-1.05, 0.5, 0.35]]) put(mount, [[x - 0.03, y], [x + 0.05, y], [x + 0.02, y - l]], '#745a50', 0, 0, 0.045, 0.02); // prettier-ignore
    const smoke = [0, 1, 2].map(i => {
      const s = live(g);
      put(s, disc(0.13 + i * 0.04), '#f4ecdf', 0, 0, 0, 0.03);
      return s;
    });
    const near = wave(g, 2.7, 0.34, '#6aa9dd', 1.1, 0.5),
      strings = [0, 1, 2].map(() => {
        const s = live(g);
        put(s, box(-0.012, 0, 0.012, 4), CREAM, 0, 0, 0, 0.02);
        return s;
      });
    return (t, was) => {
      const hit = s => was < s && t >= s,
        rum = ramp(t, 0.5, 1.6) * (1 - ramp(t, 3.4, 3.9)),
        fall = Math.max(0, Math.min(1, (t - 5.7) / 0.7)) ** 2;
      near.position.set(Math.sin(t * 1.7) * 0.18, -0.4 * ramp(t, 5.6, 5.9), 0);
      mount.position.set(2.02 + Math.sin(t * 47) * 0.035 * rum, 0, -0.1);
      // (folded double as it lands, or it would hang over the edge)
      mount.scale.y = 1 - 0.48 * fall;
      mount.rotation.set(1.5 * fall - 0.12 * arc(t, 6.4, 6.65), 0, 0.05 * arc(t, 4.9, 5.3) - 0.07 * arc(t, 5.2, 5.7));
      smoke.forEach((s, i) => {
        const u = (t * 0.45 + i / 3) % 1;
        s.visible = t < 1.7 || (t > 4 && t < 5.7);
        s.position.set(1.02 + Math.sin(u * 5 + i) * 0.1, 1.95 + u * 0.85, -0.16);
        s.scale.setScalar(0.5 + u * 0.8);
      });
      // popcorn, high up and all over
      for (const q of corns) {
        const k = t - 1.75 - q.wait;
        q.m.visible = k > 0 && k < 2.4;
        if (!q.m.visible) continue;
        const y = 1.8 + q.v * k - 4.4 * k * k;
        q.m.position.set(1.02 + q.u * k, Math.max(0.05, y), -0.2 + q.w * Math.min(1, k));
        q.m.rotation.z = q.r + (y > 0.05 ? k * 5 : 0);
      }
      // up they go, one after the other
      const lift = i => 3.9 * ramp(t, 2.3 + i * 0.22, 3.6 + i * 0.22),
        three = [
          ['kangaroo', -1.62, 0.1],
          ['hippo', -0.92, 0.3],
          ['zebra', -0.28, 0.1]
        ];
      boat.visible = true;
      boat.scale.setScalar(0.62);
      boat.position.set(-0.95, 0.42 + Math.sin(t * 2.4) * 0.03 + 0.1 * arc(t, 2.3, 2.9), 0.1);
      boat.rotation.set(0, 0, Math.sin(t * 2.1) * 0.05);
      oars.forEach(o => (o.rotation.z = 0.5));
      three.forEach(([who, x, z], i) => {
        const up = lift(i),
          sway = up > 0.05 ? Math.sin(t * 7 + i * 2) * 0.16 : 0,
          down = i === 0 && t > 4.6,
          flying = up > 0.05,
          f = who === 'hippo' ? (flying ? 4 : t > 1.4 ? 3 : 0) : who === 'zebra' ? (flying ? 7 + (Math.floor(t * 8) % 2) : 0) : flying ? 2 : t > 1.4 ? 1 : 0;
        if (!down && up < 3.8) cast[who].at(x, 0.5 + up + (flying ? 0 : Math.sin(t * 2.4) * 0.03), 0.08, f, { lean: sway, on: root });
        strings[i].visible = flying && up < 3.8;
        strings[i].position.set(x, 1.5 + up, 0.05);
      });
      if (t > 4.6) {
        // back she comes, alone, on her bottom
        const k = Math.min(1, (t - 4.6) / 0.55),
          y = 3.6 * (1 - k * k) + 0.28 * arc(t, 5.15, 5.5);
        cast.kangaroo.at(-0.15, y - 0.12 * k, 0.72, t < 5.15 ? 2 : t < 6.6 ? 1 : 3, { lean: 0.35 * k * (1 - ramp(t, 6.1, 6.6)), flat: 1 - 0.18 * arc(t, 5.13, 5.4) });
      }
      // who made that noise
      if (t > 0.4) {
        const f = t < 1.5 ? 4 : t < 3.4 ? 9 : t < 6.2 ? 4 : t < 7 ? 10 : t < 7.4 ? 11 + (Math.floor(t * 9) % 2) : 7;
        cast.lion.at(1.02, 0.3 * arc(t, 6.25, 6.6), -0.3, f, { face: -1 });
      } else cast.lion.at(1.02, 0, -0.3, 4, { face: -1 });
      if (hit(0.5)) say('rumble', 0.7);
      if (hit(1.6)) say('lion');
      for (const s of [1.8, 2.1, 2.5, 2.8]) if (hit(s)) say('pop');
      if (hit(2.4)) say('whoosh');
      if (hit(2.7)) say('squeak');
      if (hit(5.15)) say('thud', 0.7);
      if (hit(5.7)) say('squeak');
      if (hit(6.35)) say('thud', 0.8);
      if (hit(7.2)) say('giggle');
    };
  });

  /* ---------------- 5: the surprise. All dark, only eyes, one pair far too high; and then the light. The hippo cannot get out of her paper ---------------- */
  let paper5 = false;
  scene('verrassing', 8.2, g => {
    back(g, '#f0a9b8');
    for (let i = 0; i < 7; i++) put(g, box(-0.18, 0, 0.18, 3.75), '#f6c3cd', -2.4 + i * 0.8, 0, -0.96, 0.02);
    const flags = live(g);
    for (let i = 0; i < 9; i++) {
      const x = -2.2 + i * 0.55;
      put(flags, [[-0.2, 0], [0.2, 0], [0, -0.36]], ['#86bfe2', GOLD, '#7fcabb', '#b79be3'][i % 4], x, 2.72 + ((i - 4) / 4) ** 2 * 0.35, -0.9, 0.03); // prettier-ignore
    }
    for (const [x, y, c] of [[-1.95, 2.0, ROSE], [-1.6, 2.25, '#86bfe2'], [1.75, 2.1, GOLD], [2.05, 1.8, '#7fcabb']]) {
      put(g, oval(0.2, 0.25, x, y), c, 0, 0, -0.85, 0.03);
      put(g, box(-0.01, 0.6, 0.01, y - 0.24), CREAM, x, 0, -0.86, 0.02);
    }
    const night = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 4.4), new THREE.MeshBasicMaterial({ color: '#1d1a33', transparent: true, opacity: 1, depthWrite: false }));
    night.position.set(0, 2, 0.6);
    night.userData.live = true;
    g.add(night);
    // eyes: [x, y, how big]; the giraffe's are far too high
    const pairs = [[-1.75, 0.95, 1], [-1.05, 1.25, 1.1], [-0.4, 0.78, 0.8], [0.3, 1.02, 1.15], [0.95, 0.85, 0.9], [1.6, 1.15, 1], [1.25, 2.45, 1.15]].map(([x, y, k], i) => { // prettier-ignore
      const e = live(g);
      for (const s of [-1, 1]) {
        put(e, oval(0.085 * k, 0.1 * k, s * 0.12 * k, 0, 16), lit('#fffaf0', '#fffaf0', 0.7), 0, 0, 0, 0.02);
        put(e, oval(0.045 * k, 0.055 * k, s * 0.12 * k + 0.015, -0.005, 12), '#33262e', 0, 0, 0.02, 0.02);
      }
      e.position.set(x, y, 0.66);
      return { e, i };
    });
    return (t, was) => {
      // (made when they are first wanted: she has made her prints by then)
      if (!paper5) paper5 = !!Object.assign(cast, wrappedUp());
      const hit = s => was < s && t >= s,
        on = t > 2,
        k = on ? 0 : 1;
      night.visible = !on;
      night.material.opacity = 0.97 * k;
      for (const { e, i } of pairs) {
        e.visible = !on;
        // (they blink, each when it likes; just before the light all of them stare)
        const blink = t < 1.7 && (t * 0.8 + i * 0.37) % 1.3 < 0.12;
        e.scale.set(1, blink ? 0.08 : 1 + 0.25 * ramp(t, 1.6, 1.9), 1);
      }
      if (!on) {
        // (behind the dark they stand ready)
        if (hit(0.7) || hit(1.3)) say('giggle');
        return;
      }
      const u = t - 2,
        joy = u < 2.4,
        hop = i => (joy ? 0.16 * Math.abs(Math.sin(u * 6.5 + i)) : 0);
      cast.mama.at(1.25, -0.3 + hop(3) * 0.4, -0.7, joy ? 18 : 0, { face: -1 });
      cast.stilts.at(-1.05, hop(5) * 0.4, -0.75, joy ? 8 : 0);
      cast.panda.at(-1.5, hop(1), -0.45, joy ? 6 : 0);
      cast.zebra.at(-0.85, hop(2), -0.1, joy ? 11 : 0, { face: 1 });
      cast.elephant.at(1.45, hop(4), -0.1, joy ? 5 : 0, { face: -1 });
      // the kangaroo is out of her paper in one go; the hippo hops about in hers, blind
      if (u < 1.5) cast.wrappedKangaroo.at(0.75, 0.1 * arc(u, 0.9, 1.4), 0.25, 0, { face: -1, lean: 0.06 * Math.sin(u * 20) * ramp(u, 0.8, 1.1) });
      else cast.kangaroo.at(0.75, 0.3 * arc(u, 1.5, 2), 0.25, u < 3 ? 5 : 0, { face: -1 });
      const path = u < 2 ? 0 : u < 3 ? -0.85 * ramp(u, 2, 3) : u < 4.4 ? -0.85 + 1.5 * ramp(u, 3, 4.4) : 0.65 - 0.75 * ramp(u, 4.4, 5),
        x = -0.1 + path,
        blind = u > 1.6 && u < 5,
        up = blind ? 0.3 * Math.abs(Math.sin((u - 1.6) * 7.4)) : 0;
      if (u < 5.3) cast.wrappedHippo.at(x, up, 0.55, 0, { lean: blind ? Math.sin(u * 7.4) * 0.16 : u > 5 ? 0.16 * ramp(u, 5, 5.3) : 0, flat: blind && up < 0.06 ? 0.9 : 1 });
      else cast.hippo.at(x, 0.25 * arc(u, 5.3, 5.7), 0.55, u < 5.6 ? 3 : 6, {});
      if (hit(2.02)) {
        say('cheer');
        say('confetti', -1, 2.4, 0.4, ['#f6b8cd', '#ffd76a', '#bfe0d4', '#b9d9f2'], 14, undefined, 1);
        say('confetti', 1, 2.4, 0.4, ['#f6b8cd', '#ffd76a', '#bfe0d4', '#b9d9f2'], 14, undefined, 1);
      }
      if (hit(3.5)) {
        say('pop');
        say('confetti', 0.75, 0.9, 0.4, ['#fbf8f0', '#e8798f', '#8a5fd0', '#86bfe2'], 14, undefined, 2);
      }
      for (const s of [4.0, 4.45, 4.9, 5.3, 5.7, 6.15, 6.6]) if (hit(s)) say('hop');
      if (hit(6.7)) say('sniff');
      if (hit(7.25)) {
        say('sneeze');
        say('confetti', -0.2, 0.9, 0.6, ['#fbf8f0', '#e8798f', '#8a5fd0', '#86bfe2'], 22, undefined, 2.6);
      }
      if (hit(7.7)) say('giggle');
    };
  });

  /* ---------------- 6: the star. Up the steep hill and down the other side; crash; one wheel comes back by itself ---------------- */
  scene('ster', 8.6, g => {
    back(g, '#4a5fa5');
    const R = rng(77);
    for (let i = 0; i < 8; i++) put(g, star(0.08), '#fff1bd', -2.1 + i * 0.6, 2.3 + R() * 0.8, -0.95, 0.03);
    // the hill: a plank on trestles, with a face behind it so that nothing is seen through it
    const TOP = [0.35, 1.32],
      L = [-1.75, 0.14],
      E2 = [2.5, 0.1],
      hill = pts => put(g, pts, '#7fae7a', 0, 0, -0.45, 0.05);
    hill([[-2.3, 0], [2.7, 0], [2.6, 0.12], [1.5, 0.72], [TOP[0], TOP[1] + 0.05], [-0.7, 0.72], [-1.9, 0.12]]); // prettier-ignore
    const plank = (a, b) => {
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const m = put(g, box(0, -0.09, d, 0), WOOD, a[0], a[1], -0.1, 0.42);
      m.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]);
    };
    plank(L, TOP);
    plank(TOP, E2);
    for (const [x, h] of [[-0.7, 0.62], [0.35, 1.2], [1.4, 0.62]]) put(g, box(-0.05, 0, 0.05, h), WOOD2, x, 0, 0.12, 0.05);
    const gem = live(g);
    gem.add(starCard(0.3, STAGE).g);
    const wheel = parent => {
        const w = live(parent);
        put(w, disc(0.17), WOOD2, 0, 0, 0, 0.05);
        put(w, disc(0.11), GOLD, 0, 0, 0.03, 0.02);
        put(w, box(-0.11, -0.018, 0.11, 0.018), WOOD2, 0, 0, 0.045, 0.02);
        put(w, box(-0.018, -0.11, 0.018, 0.11), WOOD2, 0, 0, 0.045, 0.02);
        return w;
      },
      wheels = [-0.75, 0.75].map(x => {
        const w = wheel(boat);
        w.position.set(x, -0.3, 0.26);
        w.visible = false;
        w.userData.wheel = true;
        return w;
      }),
      loose = wheel(g),
      rope = live(g);
    put(rope, box(0, -0.014, 1, 0.014), CREAM, 0, 0, 0, 0.02);
    // along the planks: 0 at its foot, 1 at the top, 2 down on the other side
    const on = u => {
      const [a, b, k] = u < 1 ? [L, TOP, u] : [TOP, E2, u - 1];
      return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    };
    return (t, was) => {
      const hit = s => was < s && t >= s,
        tug = t > 0.4 && t < 3.6 ? Math.sin(t * 5.5) * 0.02 : 0,
        u = t < 3.9 ? 0.14 + 0.78 * ramp(t, 0.5, 3.6) + tug : t < 4.5 ? 0.92 + 0.1 * ramp(t, 3.9, 4.5) : 1.02 + 1.7 * ((t - 4.5) / 0.95) ** 2,
        [x, y] = on(Math.min(u, 2.6)),
        lean = Math.atan2(TOP[1] - L[1], TOP[0] - L[0]) * (1 - ramp(u, 0.86, 1.03)) - Math.atan2(TOP[1] - E2[1], E2[0] - TOP[0]) * ramp(u, 1.0, 1.15),
        gone = t > 5.5;
      boat.visible = !gone;
      boat.scale.setScalar(0.6);
      // (behind the curtain it swings round, or its bow would come out beside the tower)
      boat.position.set(Math.min(x, 2.45), y + 0.3, 0.02);
      boat.rotation.set(0, (Math.PI / 2) * ramp(x, 1.55, 2.3), lean, 'YXZ');
      wheels.forEach(w => {
        w.visible = !gone;
        w.rotation.z = -u * 9;
      });
      oars.forEach(o => (o.visible = false));
      if (!gone) crew(0, { hippo: t > 3.9 ? 6 : 0, kangaroo: t > 3.9 ? 5 : 0, zebra: t > 3.9 ? 11 : 0 });
      // the elephant pulls, going backwards; at the top it steps aside behind the hill
      const pull = t < 3.7,
        ex = Math.min(0.62, x + 1.15),
        there = ex + 0.5,
        ey = on(Math.max(0, Math.min(2, there < TOP[0] ? (there - L[0]) / (TOP[0] - L[0]) : 1 + (there - TOP[0]) / (E2[0] - TOP[0]))))[1];
      if (t < 4.6) cast.elephant.at(ex + 0.5, ey - 0.9 * ramp(t, 3.7, 4.3), -0.22, 0, { face: -1, lean: pull && t > 0.4 ? -0.1 + tug * 3 : 0, on: root });
      // the panda gives a push from behind; there he stays, and is very proud of himself
      const px = Math.max(-2.3, x - 1.15),
        pushed = px > -1.3;
      cast.panda.at(Math.min(px, -1.3), 0, 0.3, t < 0.4 ? 0 : pushed ? 6 : 1 + (Math.floor(t * 5) % 2), { lean: pushed ? 0 : -0.12 });
      rope.visible = pull;
      const [ax, ay] = [x + 0.78, y + 0.55],
        [bx, by] = [ex + 0.02, ey + 0.45];
      rope.position.set(ax, ay, -0.05);
      rope.scale.x = Math.hypot(bx - ax, by - ay);
      rope.rotation.z = Math.atan2(by - ay, bx - ax);
      // the star over the top, and then round the unicorn's neck
      const got = ramp(t, 3.75, 4.15),
        cx = x + 0.02,
        cy = y + 0.78;
      gem.visible = !gone && x < 2.3;
      gem.position.set(0.3 + (cx - 0.3) * got, 2.52 + Math.sin(t * 2) * 0.05 + (cy - 2.52) * got, 0.3 * got - 0.1);
      gem.scale.setScalar(1 - 0.42 * got);
      gem.rotation.z = Math.sin(t * 1.7) * 0.1;
      // one wheel comes back, turns a round, and lies down
      const w = t - 6.3;
      loose.visible = w > 0;
      if (w > 0) {
        const roll = 2.3 - 2.6 * ramp(w, 0, 1.1),
          turn = ramp(w, 0.9, 1.7),
          lie = ramp(w, 1.55, 2);
        loose.position.set(roll + Math.sin(turn * TAU) * 0.22, 0.17 * (1 - lie) + 0.04, 0.75 + (1 - Math.cos(turn * TAU)) * 0.1);
        loose.rotation.set(-1.45 * lie, turn * TAU * (1 - lie), roll * -5.5, 'YXZ');
      }
      for (const s of [0.6, 1.7, 2.8]) if (hit(s)) say('squeak');
      if (hit(3.95)) say('chime');
      if (hit(4.6)) say('whoosh');
      if (hit(5.6)) {
        say('thud', 1);
        say('rattle');
      }
      if (hit(6.0)) say('rattle');
      if (hit(8.3)) say('thud', 0.2);
    };
  });

  /* ---------------- the bow. The lion claps too late; and off comes the carrot ---------------- */
  scene('buiging', 7, g => {
    back(g, '#f3d38c');
    for (let i = 0; i < 9; i++) put(g, [[-0.05, 0], [0.05, 0], [0.42, 4.2], [-0.42, 4.2]], '#f7e2ad', 0, -0.4, -0.96, 0.02).rotation.z = (i - 4) * 0.33; // prettier-ignore
    const horn = live(g);
    horn.add(carrotCard());
    return (t, was) => {
      const hit = s => was < s && t >= s,
        dip = Math.max(arc(t, 0.5, 1.7), arc(t, 2.2, 3.4)),
        low = { flat: 1 - 0.2 * dip },
        glad = dip < 0.1 && t > 0.3;
      cast.mama.at(1.55, -0.55 - 0.5 * dip, -0.7, glad ? 18 : 0, { face: -1, lean: 0.12 * dip });
      cast.stilts.at(-0.62, -0.2 * dip, -0.75, glad ? 8 : 0, { lean: -0.05 * dip });
      cast.panda.at(-1.5, 0, -0.4, glad ? 6 : 0, low);
      cast.kangaroo.at(-1.0, 0, 0.1, glad ? 5 : 0, { ...low, lean: -0.1 * dip });
      cast.zebra.at(0.66, 0, 0.05, glad ? 11 : 0, { ...low, face: -1, lean: 0.12 * dip });
      cast.elephant.at(1.5, 0, 0.15, glad ? 5 : 0, { ...low, face: -1, lean: 0.1 * dip });
      // (the second time she goes down too deep)
      const off = t > 2.9;
      (off ? cast.bareHippo : cast.hippo).at(-0.2, 0, 0.25, dip > 0.3 ? 6 : t > 3.6 && t < 5 ? 3 : 6, { ...low, lean: -0.22 * dip });
      const k = t - 2.9;
      horn.visible = off && t < 5.05;
      if (off) {
        // down it falls, over the edge, and from step to step
        const p = Math.min(1, k / 2.1);
        horn.position.set(0.2 + 0.5 * p, k < 0.45 ? 1.15 * (1 - (k / 0.45) ** 2) + 0.05 : p < 0.55 ? 0.05 : 0.05 - 0.68 * ramp(p, 0.55, 1) + 0.06 * Math.abs(Math.sin(p * 21)), 0.5 + 1.75 * ramp(p, 0.12, 1));
        // (it ends lying on its side: set-schouwburg.js has it from there)
        horn.rotation.z = 1.4 + (Math.PI * 4.5 - 1.4) * p;
      }
      // the lion wakes up, and claps when all is over
      cast.lion.at(-0.95 + 1.9, 0, -0.45, t < 4 ? 0 : t < 5 ? 2 : 13, { face: -1 });
      if (t > 4.6) cast.lion.at(0.95, 0.12 * Math.abs(Math.sin(t * 9)), -0.45, 13, { face: -1 });
      if (hit(0.6)) {
        say('clap');
        say('cheer');
      }
      if (hit(1.1)) for (const x of [-1.4, 0, 1.4]) say('confetti', x, 2.6, 0.4, ['#f6b8cd', '#ffd76a', '#bfe0d4', '#b9d9f2', '#c9b3e6'], 12, undefined, 0.8);
      if (hit(2.9)) say('pop');
      if (hit(3.35)) say('knock');
      for (const s of [4.3, 4.6, 4.9]) if (hit(s)) say('knock');
      if (hit(4.7) || hit(5.4)) say('clap');
      if (hit(5.0)) say('carrot');
    };
  });

  let shown = -1,
    before = 0,
    was0 = 0;
  return {
    root,
    scenes,
    cast,
    /** scene `n` as it is at `t` seconds (t 0: how it waits) */
    pose(n, t) {
      if (shown !== n) {
        // (from the bow back to the egg: once more, and small things differ)
        if (n < was0 && !n) round++;
        if (n >= 0) was0 = n;
        shown = n;
        before = t;
        scenes.forEach((s, i) => (s.g.visible = i === n));
      }
      for (const a of Object.values(cast)) a.off();
      boat.visible = false;
      for (const q of corns) q.m.visible = false;
      for (const o of oars) o.visible = true;
      boat.children.forEach(o => o.userData.wheel && (o.visible = false));
      scenes[n]?.play(t, before);
      before = t;
    },
    /** somebody looks out between the two halves of the curtain (`k` 0 to 1) */
    peep(who, k) {
      cast[who].at(0.05, 0, 0.5, who === 'lion' ? 4 : 0, { lean: 0.1 * k });
    }
  };
}
