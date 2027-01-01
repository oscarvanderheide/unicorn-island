// The lost star (Oscar, 2026-12-22, docs/plan/story.md "The lost star"): the one thread from the hatching to the castle's
// tower. Her mama is a picture in stars over the castle, and the star at the tip of her horn is missing. It lies in the
// sea; the lighthouse shows it, the boat goes after it, the eruption throws it on top of the cake, the baby wears it on
// a ribbon round her neck, and on the tower it goes home.
//   starStage(gear)   how far it is: null (not hatched) | 'sent' | 'seen' | 'cake' | 'worn' | 'home'
//   The star looks the same wherever it is: drawLostStar (figures.js) draws it, nobody draws another one.
//   LOSTSTAR          the star itself, a paper card
//   starCard(r)       the same card as a piece of a set, with its soft glow (the ride, the jetty, the theatre)
//   skyStar(S, name)  the star out of the sea: in the air, on the cake, in her hands (put it where it is every frame)
//   MAMA_GAP, MAMA_KEY, STAR_SEA, ...   the pictures that go in the thought bubbles and the crystal ball
import { THREE, PAPER } from './kit.js';
import { glowTex } from './beach.js';
import { E, P, C, U, S as SM, piece, ink, line, cutout } from './cut.js';
import { FIGS, drawLostStar } from './figures.js';
import { UNICORN_STARS } from './constellation.js';
import { THOUGHTS } from './bubble.js';

export const STAGES = ['sent', 'seen', 'cake', 'worn', 'home'];
/** is the star at least as far as `stage`? */
export const starPast = (gear, stage) => STAGES.indexOf(gear.star) >= STAGES.indexOf(stage);
/** a save from before the lost star: where the star must be by what she has done already. A girl who is past the
 *  lighthouse simply has seen it, one who has been on the cake simply has it */
export function starFor(gear) {
  if (gear.star) return gear.star;
  if (gear.wings || gear.wingTry || gear.babyFell || gear.sawMama || (gear.feathers || []).length) return 'worn';
  if (gear.island) return 'cake';
  if (gear.snorkel || gear.oars || gear.treasureMap) return 'seen';
  return 'sent';
}

const SKY = '#3E4A7A',
  SKY2 = '#4C5A8E';
const starPts = (x, y, r, k = 0.5, a0 = -Math.PI / 2) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = a0 + (i * Math.PI) / 5,
      q = i % 2 ? r * k : r;
    return [x + Math.cos(a) * q, y + Math.sin(a) * q];
  });
export const LOSTSTAR = { w: 120, h: 120, frames: 1, size: 0.5, draw: g => drawLostStar(g, 60, 63, 56) };

let starMap = null;
/** the star as a flat card in a set, `r` from its middle to a point, its middle at (0, 0); shine: how much light it gives itself.
 *  { g, m, halo }: all of it, the card (turn this one) and the glow behind it (null without `glow`; its opacity) */
export function starCard(r, { shine = 1, glow = 0.55 } = {}) {
  if (!starMap) {
    starMap = new THREE.CanvasTexture(cutout(LOSTSTAR.w, LOSTSTAR.h, LOSTSTAR.draw, PAPER, 2, 4));
    starMap.colorSpace = THREE.SRGBColorSpace;
    starMap.anisotropy = 4;
  }
  const g = new THREE.Group(),
    u = r / 56,
    geo = new THREE.PlaneGeometry(LOSTSTAR.w * u, LOSTSTAR.h * u);
  // (its middle is a little under the middle of its card)
  geo.translate(0, 3 * u, 0);
  const m = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({
      map: starMap,
      alphaTest: 0.5,
      side: THREE.DoubleSide,
      roughness: 0.92,
      emissiveMap: starMap,
      emissive: '#fff2c4',
      emissiveIntensity: shine
    })
  );
  g.add(m);
  let halo = null;
  if (glow) {
    halo = new THREE.Group();
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex(),
        color: '#ffe6a0',
        transparent: true,
        opacity: glow,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );
    s.scale.setScalar(r * 6);
    halo.add(s);
    halo.position.z = -0.2 * r;
    g.add(halo);
  }
  return { g, m, halo };
}

/** put({ x, y, z, spin, size, glow }): there it is, this frame; put(null): it is not */
export function skyStar(S, name, size = 0.62) {
  const f = S.figure(name, { ...LOSTSTAR, size });
  f.thing = f.fx = true;
  f.g.visible = false;
  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex(),
      color: '#ffe6a0',
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  );
  halo.userData.live = true;
  halo.visible = false;
  S.world(halo);
  return {
    f,
    put(q) {
      f.g.visible = halo.visible = !!q;
      if (!q) return;
      const k = q.size || 1,
        glow = q.glow ?? 0.6;
      // (turning about its own middle, not about its foot)
      const a = q.spin || 0,
        h = (f.H * k) / 2,
        [ex, ez] = S.camAt(),
        cl = Math.hypot(ex - q.x, ez - q.z) || 1;
      f.x = q.x + (Math.sin(a) * h * (ez - q.z)) / cl;
      f.z = q.z - (Math.sin(a) * h * (ex - q.x)) / cl;
      f.floatY = f.y = q.y + h - Math.cos(a) * h;
      f.lift = 0;
      f.lean = a;
      f.face = 1;
      f.g.scale.setScalar(k);
      if (f.mat.emissiveMap !== f.mat.map) {
        f.mat.emissiveMap = f.mat.map;
        f.mat.emissive.set('#fff2c4');
        f.mat.needsUpdate = true;
      }
      f.mat.emissiveIntensity = Math.min(1, glow) * (0.15 + 0.85 * S.eve());
      halo.position.set(q.x, q.y + f.H * k * 0.5, q.z - 0.03);
      halo.scale.setScalar(f.H * k * (1.9 + glow * 1.1));
      halo.material.opacity = Math.min(1, glow) * (0.4 + 0.2 * S.eve());
    }
  };
}

const sky = (g, x, y, rx, ry) => {
  piece(g, SKY, E(x, y, rx, ry), 0.5);
  ink(g, SKY2, E(x - rx * 0.08, y - ry * 0.12, rx * 0.8, ry * 0.7));
};
/** her mama in stars, looking left as she does over the castle, `h` high with her hooves at (x, y).
 *  gap: 'dark' | 'blink' | 'full'; shine: how brightly her own drawing shows inside the stars */
function drawMama(g, x, y, h, gap, shine = 0.22) {
  if (!g.colour) return;
  const k = h / 272,
    at = ([u, v]) => [x - (u - 146) * k, y - (272 - v) * k],
    pts = UNICORN_STARS.map(at);
  g.save();
  g.globalAlpha = shine;
  g.translate(x + 146 * k, y - 272 * k);
  g.scale(-k, k);
  FIGS.grown.draw(g, 0);
  g.restore();
  const w = Math.max(2.4, h * 0.022);
  // (the horn's two lines stop short of its tip while the star is away)
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % pts.length],
      tip = i === 0 || i === pts.length - 1;
    if (!tip || gap === 'full') return line(g, '#FFE9A8', w, [p, q]);
    const [foot, top] = i === 0 ? [q, p] : [p, q];
    line(g, '#FFE9A8', w, [foot, [foot[0] + (top[0] - foot[0]) * 0.5, foot[1] + (top[1] - foot[1]) * 0.5]]);
  });
  pts.forEach((p, i) => {
    if (i && (i % 2 || h > 170)) ink(g, '#FFF6D0', P(starPts(p[0], p[1], h * 0.036, 0.4)));
  });
  const [tx, ty] = pts[0];
  if (gap === 'full') drawLostStar(g, tx, ty, h * 0.15, 0);
  else {
    const ring = starPts(tx, ty, h * 0.14, 0.54);
    if (gap === 'blink') ink(g, 'rgba(255,243,196,.6)', P(ring));
    ring.forEach((p, i) => line(g, gap === 'blink' ? '#FFF6D0' : '#8F9BD0', h * 0.024, [p, ring[(i + 1) % 10]]));
  }
}
const MAMA_W = 250,
  MAMA_H = 214,
  // where the star comes from on its way into the empty spot (a share of the way each)
  FALL = [0, 0.35, 0.72, 1],
  mamaTip = (() => {
    const k = 172 / 272;
    return [130 - (247 - 146) * k, 204 - 272 * k];
  })();
const mama = (g, f) => {
  for (const [x, y, r] of [
    [196, 52, 4],
    [222, 112, 3],
    [32, 150, 3],
    [120, 26, 3]
  ])
    ink(g, '#C9D2F2', E(x, y, r, r));
  drawMama(
    g,
    130,
    204,
    176,
    f < 2 || f < 6 ? (f % 2 ? 'blink' : 'dark') : 'full',
    f >= 6 ? (f === 7 ? 0.85 : 0.6) : 0.24
  );
  if (f >= 2 && f < 6) {
    const k = FALL[f - 2],
      x = 176 + (mamaTip[0] - 176) * k,
      y = 24 + (mamaTip[1] - 24) * k - Math.sin(k * Math.PI) * 14;
    drawLostStar(g, x, y, 24, 0, -Math.PI / 2 + (1 - k) * 0.8);
  }
};
/** the mama cloud: the blinking empty spot at the tip of her horn ... */
export const MAMA_GAP = {
  w: MAMA_W,
  h: MAMA_H,
  frames: 8,
  size: 0.6,
  fill: 1.14,
  night: true,
  draw: mama,
  film: [0, 1],
  beat: 0.5
};
/** ... and with the star dropping into it, and her picture shining */
export const MAMA_KEY = {
  ...MAMA_GAP,
  film: [0, 1, 0, 1, 2, 3, 4, 5, 6, 7, 6, 7, 6, 7, 6, 7, 6, 7],
  beat: 0.24
};

const waves = (g, ys, x0 = 20, x1 = 180, c = '#8fc3e0', w = 6) => {
  for (const y of ys) {
    const n = Math.round((x1 - x0) / 26);
    line(
      g,
      c,
      w,
      Array.from({ length: n + 1 }, (_, i) => [x0 + ((x1 - x0) * i) / n, y - (i % 2 ? 9 : 0)])
    );
  }
};
/** the star on the waves */
export const STAR_SEA = {
  w: 200,
  h: 170,
  frames: 2,
  size: 0.5,
  film: [0, 1],
  beat: 0.6,
  draw(g, f) {
    drawLostStar(g, 100, f ? 78 : 70, 56, 0.6, -Math.PI / 2 + (f ? 0.1 : -0.1));
    piece(
      g,
      '#8FC3E0',
      P([
        [14, 122],
        [40, 108],
        [66, 122],
        [92, 108],
        [118, 122],
        [144, 108],
        [170, 122],
        [188, 112],
        [180, 160],
        [22, 160]
      ]),
      0.6
    );
    waves(g, [142], 34, 168, '#DCEFF6', 5);
  }
};
/** up the lighthouse: how do we get there ... the star, out on the waves ... a boat! (one cloud over both sisters) */
export const TO_THE_STAR = {
  w: 240,
  h: 170,
  frames: 8,
  size: 0.6,
  film: [0, 1, 2, 3, 3, 0, 1, 2, 3, 3, 4, 5, 4, 5, 6, 7],
  beat: 0.42,
  draw(g, f) {
    if (f < 4) {
      for (let i = 0; i < f; i++) piece(g, '#8E93A8', E(62 + i * 58, 88, 17, 17), 0.5);
      return;
    }
    const b = f % 2,
      boat = f > 5;
    drawLostStar(g, boat ? 200 : 120, (boat ? 74 : 66) + b * 7, boat ? 34 : 50, 0.6, -Math.PI / 2 + (b ? 0.1 : -0.1));
    if (boat) {
      g.save();
      g.translate(-4, 14 + (b ? 0 : 5));
      g.scale(0.84, 0.84);
      THOUGHTS.boot.draw(g);
      g.restore();
    }
    piece(
      g,
      '#8FC3E0',
      P([
        [6, 128],
        [36, 114],
        [66, 128],
        [96, 114],
        [126, 128],
        [156, 114],
        [186, 128],
        [212, 114],
        [234, 126],
        [224, 166],
        [18, 166]
      ]),
      0.6
    );
    waves(g, [148], 30, 212, '#DCEFF6', 5);
  }
};
/** just the star */
export const STAR = { w: 140, h: 140, frames: 1, size: 0.5, draw: g => drawLostStar(g, 70, 74, 64) };
/** the lighthouse, its lamp glowing up and down */
export const LIGHTHOUSE = {
  w: 200,
  h: 210,
  frames: 2,
  size: 0.6,
  film: [1, 0],
  beat: 1.1,
  draw(g, f) {
    if (f) {
      // (a glow round its lamp, no beams: as it calls them, lighthouse.js)
      ink(g, 'rgba(255, 220, 130, .35)', E(100, 50, 58, 46));
      ink(g, 'rgba(255, 230, 150, .55)', E(100, 50, 42, 34));
    }
    for (let i = 0; i < 4; i++) {
      const r = j => 30 - j * 2.6,
        y = 200 - i * 32;
      piece(
        g,
        i % 2 ? '#EADFC8' : '#D9706C',
        P([
          [100 - r(i), y],
          [100 + r(i), y],
          [100 + r(i + 1), y - 33],
          [100 - r(i + 1), y - 33]
        ]),
        0.3
      );
    }
    piece(g, '#6F625C', C(72, 70, 128, 70, 5), 0.4);
    piece(
      g,
      f ? '#FFE28A' : '#D9CBB0',
      P([
        [84, 66],
        [116, 66],
        [116, 34],
        [84, 34]
      ]),
      0.3
    );
    if (f) ink(g, '#FFF9DE', E(100, 50, 12, 13));
    piece(
      g,
      '#D9706C',
      P([
        [76, 36],
        [124, 36],
        [100, 8]
      ]),
      0.4
    );
    piece(
      g,
      '#6F625C',
      U(
        E(100, 178, 10, 11),
        P([
          [90, 178],
          [110, 178],
          [110, 200],
          [90, 200]
        ])
      ),
      0.2
    );
  }
};
const hand = (g, x, y, a = 0) => {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  piece(g, '#9FD8D0', C(4, 62, 0, 34, 17, 15), 0.5);
  piece(
    g,
    '#F6CDB0',
    U(
      E(0, 12, 21, 19),
      C(-14, 4, -18, -20, 7, 6),
      C(-3, 0, -5, -28, 7, 6),
      C(9, 2, 9, -24, 7, 6),
      C(17, 14, 30, 2, 7, 6)
    ),
    0.7
  );
  g.restore();
};
/** a hand on the big lamp */
export const LAMPHAND = {
  w: 220,
  h: 190,
  frames: 2,
  size: 0.55,
  film: [0, 1],
  beat: 0.7,
  draw(g, f) {
    g.save();
    g.translate(92, 84);
    g.rotate(f ? 0.16 : -0.16);
    ink(
      g,
      'rgba(255,214,120,.75)',
      P([
        [20, -26],
        [126, -58],
        [126, 58],
        [20, 26]
      ])
    );
    piece(
      g,
      '#6F625C',
      P([
        [-44, -30],
        [20, -42],
        [20, 42],
        [-44, 30]
      ]),
      0.5
    );
    piece(g, '#FFE28A', E(22, 0, 14, 42), 0.4);
    ink(g, '#FFF9DE', E(24, 0, 7, 26));
    g.restore();
    piece(
      g,
      '#8D6A48',
      P([
        [82, 112],
        [102, 112],
        [114, 178],
        [70, 178]
      ]),
      0.4
    );
    hand(g, f ? 58 : 50, f ? 98 : 112, 0.5);
  }
};
/** a ring of bubbles on the water: where she can dive (lagoon.js, set-strand.js) */
export const BUBBLES = {
  w: 200,
  h: 170,
  frames: 2,
  size: 0.5,
  film: [0, 1],
  beat: 0.5,
  draw(g, f) {
    piece(g, '#8FC3E0', E(100, 108, 92, 52), 0.5);
    ink(g, '#B9DCEC', E(100, 108, 58, 30));
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + (f ? 0.18 : 0),
        r = 13 + ((i * 5 + f * 3) % 7);
      const x = 100 + Math.cos(a) * 66,
        y = 104 + Math.sin(a) * 36 - (f && i % 2 ? 9 : 0);
      piece(g, '#F2FAFC', E(x, y, r, r), 0.4);
      ink(g, '#CFE8F2', E(x + 2, y + 2, r * 0.66, r * 0.66));
      ink(g, '#FFFFFB', E(x - r * 0.3, y - r * 0.35, r * 0.22, r * 0.22));
    }
  }
};
/** the gull's three upturned buckets (gullgame.js) */
export const BUCKETS = {
  w: 220,
  h: 130,
  frames: 1,
  size: 0.5,
  draw(g) {
    [
      ['#E98F8F', 42],
      ['#8FC3E0', 110],
      ['#F2C65C', 178]
    ].forEach(([c, x]) => {
      piece(
        g,
        c,
        P([
          [x - 22, 30],
          [x + 22, 30],
          [x + 31, 112],
          [x - 31, 112]
        ]),
        0.6
      );
      piece(g, c, C(x - 32, 112, x + 32, 112, 7), 0.4);
      ink(
        g,
        'rgba(255,255,255,.35)',
        P([
          [x - 15, 38],
          [x - 6, 38],
          [x - 9, 100],
          [x - 20, 100]
        ])
      );
    });
  }
};
/** the castle's tower with her mama in the stars over it */
export const TOWER_STARS = {
  w: 220,
  h: 240,
  frames: 2,
  size: 0.6,
  fill: 1.3,
  night: true,
  film: [0, 1],
  beat: 0.5,
  draw(g, f) {
    sky(g, 110, 92, 108, 90);
    drawMama(g, 114, 150, 126, f ? 'blink' : 'dark', 0.24);
    g.save();
    g.translate(48, 118);
    g.scale(0.62, 0.56);
    THOUGHTS.kasteel.draw(g);
    g.restore();
  }
};
/** her baby with little wings */
export const BABY_WINGS = { ...FIGS.babyWings, frames: 1, coat: true };
/** the nest on the mountain's top */
export const NEST = {
  w: 220,
  h: 190,
  frames: 1,
  size: 0.55,
  draw(g) {
    piece(
      g,
      '#A9B2A0',
      P([
        [10, 186],
        [52, 104],
        [78, 124],
        [104, 66],
        [146, 66],
        [170, 118],
        [186, 108],
        [212, 186]
      ]),
      0.6
    );
    ink(
      g,
      '#8FA07E',
      P([
        [104, 66],
        [146, 66],
        [138, 100],
        [120, 84],
        [108, 108]
      ])
    );
    ink(
      g,
      '#93A08A',
      P([
        [52, 104],
        [78, 124],
        [62, 150]
      ])
    );
    piece(
      g,
      '#C79A66',
      SM([
        [86, 48],
        [164, 48],
        [156, 76],
        [94, 76]
      ]),
      0.6
    );
    for (const [a, b] of [
      [
        [90, 56],
        [140, 66]
      ],
      [
        [104, 68],
        [160, 54]
      ],
      [
        [96, 62],
        [150, 72]
      ]
    ])
      line(g, '#8D6A48', 3, [a, b]);
    piece(g, '#FBF1E2', E(125, 34, 19, 25), 0.5);
    for (const [x, y] of [
      [118, 28],
      [132, 38],
      [124, 46]
    ])
      ink(g, '#F2A7C0', E(x, y, 4, 4));
  }
};
