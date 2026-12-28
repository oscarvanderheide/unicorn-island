// The flowers the girls make themselves (docs/islands/dorp-market-garden-plan.md, 2026-12-22): what such a flower is, and
// how it is drawn. It is one word, so a save, a gift, grandma's hair and a window box can all keep it as they keep any
// flower's kind:   eigen|shape.colour.turn.length|...|heart
// one part for every ring of petals, the lowest (and widest) first, three at most: which petal, which paper, how far the
// ring is turned (degrees) and how long its petals are pulled (hundredths). The last part is the heart, 0 to 3.
import { THREE, paperBump, PAPER } from './kit.js';
import { cutout, piece, ink, E, S as SM, C, U } from './cut.js';

/** the sheets of paper to cut from */
export const PAPERS = ['#f4a6c4', '#e2736f', '#ee9150', '#f2c65c', '#9ed9cf', '#8fc3e0', '#bba6ea', '#fcf8f1'];
/** each paper's shade for the underside of a petal */
const SHADE = ['#e58fb0', '#cd5f5c', '#d97b3c', '#e0b041', '#84c5ba', '#74acce', '#a48ddb', '#e9e0d0'];
export const MOST = 3;
const RING = [86, 62, 42];

/* The petals. Each is cut with its foot at (0, 0) and its tip near (0, 1), as moves of a pair of scissors: M, L, Q, B
   (cubic) with their points. n: how many go round. `does`: how a flower with these on the outside plays (flowerplot.js) */
export const PETALS = [
  // round
  {
    n: 8,
    does: 'bounce',
    d: [
      ['M', -0.07, 0],
      ['B', -0.42, 0.5, -0.34, 1.02, 0, 1.02],
      ['B', 0.34, 1.02, 0.42, 0.5, 0.07, 0]
    ]
  },
  // pointed
  {
    n: 10,
    does: 'whirl',
    d: [
      ['M', -0.08, 0],
      ['Q', -0.3, 0.5, 0, 1.06],
      ['Q', 0.3, 0.5, 0.08, 0]
    ]
  },
  // a heart
  {
    n: 6,
    does: 'hearts',
    d: [
      ['M', -0.05, 0],
      ['B', -0.5, 0.5, -0.5, 1.1, -0.14, 1.03],
      ['Q', -0.04, 1, 0, 0.88],
      ['Q', 0.04, 1, 0.14, 1.03],
      ['B', 0.5, 1.1, 0.5, 0.5, 0.05, 0]
    ]
  },
  // a bell's side: broad, three soft teeth
  {
    n: 7,
    does: 'ring',
    d: [
      ['M', -0.07, 0],
      ['B', -0.2, 0.4, -0.36, 0.5, -0.36, 1.02],
      ['Q', -0.2, 1, -0.17, 0.84],
      ['Q', -0.1, 1.02, 0, 1.06],
      ['Q', 0.1, 1.02, 0.17, 0.84],
      ['Q', 0.2, 1, 0.36, 1.02],
      ['B', 0.36, 0.5, 0.2, 0.4, 0.07, 0]
    ]
  },
  // cut with a zigzag
  {
    n: 9,
    does: 'rattle',
    d: [
      ['M', -0.06, 0],
      ['L', -0.36, 0.62],
      ['L', -0.36, 0.98],
      ['L', -0.24, 0.82],
      ['L', -0.12, 1.06],
      ['L', 0, 0.86],
      ['L', 0.12, 1.06],
      ['L', 0.24, 0.82],
      ['L', 0.36, 0.98],
      ['L', 0.36, 0.62],
      ['L', 0.06, 0]
    ]
  },
  // a pinwheel's sail
  {
    n: 8,
    does: 'whirl',
    d: [
      ['M', -0.06, 0],
      ['B', -0.44, 0.44, -0.3, 0.94, 0.26, 1.04],
      ['B', 0.12, 0.8, 0.26, 0.42, 0.06, 0]
    ]
  },
  // a thin ray with a round end
  {
    n: 13,
    does: 'sparks',
    d: [
      ['M', -0.035, 0],
      ['L', -0.05, 0.8],
      ['B', -0.18, 0.84, -0.16, 1.08, 0, 1.08],
      ['B', 0.16, 1.08, 0.18, 0.84, 0.05, 0.8],
      ['L', 0.035, 0]
    ]
  },
  // a butterfly's wing
  {
    n: 5,
    does: 'fly',
    d: [
      ['M', -0.05, 0],
      ['B', -0.4, 0.14, -0.42, 0.44, -0.2, 0.5],
      ['B', -0.7, 0.62, -0.5, 1.14, -0.06, 1],
      ['Q', 0, 0.94, 0.06, 1],
      ['B', 0.5, 1.14, 0.7, 0.62, 0.2, 0.5],
      ['B', 0.42, 0.44, 0.4, 0.14, 0.05, 0]
    ]
  },
  // a little cloud
  {
    n: 6,
    does: 'puff',
    d: [
      ['M', -0.07, 0],
      ['L', -0.16, 0.5],
      ['B', -0.46, 0.46, -0.5, 0.86, -0.27, 0.86],
      ['B', -0.28, 1.12, 0.28, 1.12, 0.27, 0.86],
      ['B', 0.5, 0.86, 0.46, 0.46, 0.16, 0.5],
      ['L', 0.07, 0]
    ]
  },
  // a star's point, cut straight: five make a star
  {
    n: 5,
    does: 'sparks',
    d: [
      ['M', -0.05, 0],
      ['L', -0.34, 0.47],
      ['L', 0, 1.1],
      ['L', 0.34, 0.47],
      ['L', 0.05, 0]
    ]
  },
  // a strip of paper bent into a loop, open in the middle
  {
    n: 6,
    does: 'ring',
    d: [
      ['M', -0.04, 0],
      ['B', -0.52, 0.45, -0.44, 1.07, 0, 1.07],
      ['B', 0.44, 1.07, 0.52, 0.45, 0.04, 0],
      ['M', 0, 0.42],
      ['B', 0.22, 0.52, 0.24, 0.87, 0, 0.87],
      ['B', -0.24, 0.87, -0.22, 0.52, 0, 0.42]
    ]
  },
  // an arm of a snowflake
  {
    n: 6,
    does: 'puff',
    d: [
      ['M', -0.07, 0],
      ['L', -0.07, 0.36],
      ['L', -0.25, 0.52],
      ['L', -0.18, 0.64],
      ['L', -0.07, 0.56],
      ['L', -0.07, 0.68],
      ['L', -0.27, 0.86],
      ['L', -0.19, 0.98],
      ['L', -0.07, 0.88],
      ['L', 0, 1.1],
      ['L', 0.07, 0.88],
      ['L', 0.19, 0.98],
      ['L', 0.27, 0.86],
      ['L', 0.07, 0.68],
      ['L', 0.07, 0.56],
      ['L', 0.18, 0.64],
      ['L', 0.25, 0.52],
      ['L', 0.07, 0.36],
      ['L', 0.07, 0]
    ]
  }
];
/* (a flower's word keeps its petals by their place in this list: new ones go at the end, and none ever moves or changes) */
/** the petals in the order they lie on the flower table: the first eight from the start, each its own at one glance also as
 *  a whole flower; the rest, closer to those, come one by one with the flower lady's bouquets */
export const TRAY = [0, 1, 2, 3, 9, 11, 10, 6, 4, 5, 7, 8];
export const FIRST = 8;

/** petal `s`, long L, turned a, its foot r0 from (cx, cy): a shape for piece() */
export const petal =
  (s, cx, cy, a, L, r0 = 0) =>
  g => {
    const ca = Math.cos(a),
      sa = Math.sin(a),
      at = (x, y) => {
        const u = x * L,
          v = -(y * L + r0);
        return [cx + u * ca - v * sa, cy + u * sa + v * ca];
      };
    for (const [k, ...p] of PETALS[s].d) {
      const q = [];
      for (let i = 0; i < p.length; i += 2) q.push(...at(p[i], p[i + 1]));
      if (k === 'M') {
        // (a second M: a hole)
        g.closePath();
        g.moveTo(...q);
      } else if (k === 'L') g.lineTo(...q);
      else if (k === 'Q') g.quadraticCurveTo(...q);
      else g.bezierCurveTo(...q);
    }
    g.closePath();
  };
/** how long ring i's petals are */
export const reach = (i, l = 1) => RING[i] * l;

/** the hearts: gold with dots, dark with pale seeds, a star, a face that smiles */
export function drawHeart(g, h, x, y, k = 1) {
  const e = (dx, dy, r, r2 = r) => E(x + dx * k, y + dy * k, r * k, r2 * k);
  if (h === 1) {
    piece(g, '#7a5140', e(0, 0, 19), 0.8);
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4,
        r = 4.3 * Math.sqrt(i);
      ink(g, '#e9cfa0', e(Math.cos(a) * r, Math.sin(a) * r, 1.9));
    }
  } else if (h === 2) {
    piece(g, '#fcf8f1', e(0, 0, 20), 0.8);
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5,
        r = (i % 2 ? 6.4 : 15) * k;
      pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
    }
    piece(
      g,
      '#f2b63e',
      q => {
        q.moveTo(...pts[0]);
        for (const p of pts.slice(1)) q.lineTo(...p);
        q.closePath();
      },
      0.4
    );
  } else if (h === 3) {
    piece(g, '#f6d684', e(0, 0, 22), 0.8);
    ink(g, '#33262e', U(e(-7, -3, 2.5, 3.2), e(7, -3, 2.5, 3.2)));
    ink(g, 'rgba(240,120,150,.45)', U(e(-13, 4, 3.6, 2.6), e(13, 4, 3.6, 2.6)));
    ink(g, '#8a4a46', q => {
      q.moveTo(x - 6 * k, y + 4 * k);
      q.quadraticCurveTo(x, y + 13 * k, x + 6 * k, y + 4 * k);
      q.quadraticCurveTo(x, y + 8.5 * k, x - 6 * k, y + 4 * k);
    });
  } else {
    piece(g, '#e9a93c', e(0, 0, 19), 0.8);
    piece(g, '#f6cf6a', e(0, 0, 13), 0.3);
    for (let i = 0; i < 6; i++) ink(g, '#d08f2a', e(Math.cos(i * 1.047) * 7, Math.sin(i * 1.047) * 7, 1.7));
  }
}
/** one ring: petals of kind s in paper c. grow(i): how far petal i has come out, 0 to 1 */
export function drawRing(g, x, y, k, i, { s, c, a, l }, grow = null) {
  const n = PETALS[s].n,
    L = reach(i, l) * k;
  for (let j = 0; j < n; j++) {
    const u = grow ? grow(j) : 1;
    if (u <= 0.02) continue;
    const an = a + (j / n) * Math.PI * 2;
    piece(g, j % 2 ? SHADE[c] : PAPERS[c], petal(s, x, y, an, L * u), 0.45 * k);
  }
}

/** { rings: [{ s, c, a (radians), l }], heart } to its word and back */
export const word = f =>
  'eigen|' +
  f.rings
    .map(r => {
      const deg = ((Math.round((r.a * 180) / Math.PI) % 360) + 360) % 360;
      return `${r.s}.${r.c}.${deg}.${Math.round(r.l * 100)}`;
    })
    .join('|') +
  '|' +
  f.heart;
const read = new Map();
export function flowerFrom(kind) {
  if (typeof kind !== 'string' || !kind.startsWith('eigen|')) return null;
  if (!read.has(kind)) {
    const parts = kind.split('|').slice(1),
      heart = Math.min(3, Math.max(0, +parts.pop() || 0)),
      rings = parts
        .slice(0, MOST)
        .map(p => p.split('.').map(Number))
        .filter(([s, c]) => PETALS[s] && PAPERS[c])
        .map(([s, c, a, l]) => ({
          s,
          c,
          a: ((a || 0) * Math.PI) / 180,
          l: Math.min(1.3, Math.max(0.6, (l || 100) / 100))
        }));
    read.set(kind, rings.length ? { rings, heart } : null);
  }
  return read.get(kind);
}
/** what the outermost petals make it do */
export const doesOf = kind => {
  const f = flowerFrom(kind);
  if (!f) return 'bounce';
  let far = f.rings[0],
    m = 0;
  f.rings.forEach((r, i) => {
    if (reach(i, r.l) > m) {
      m = reach(i, r.l);
      far = r;
    }
  });
  return PETALS[far.s].does;
};

const HEAD = 236;
function drawHead(g, f, x, y, k = 1) {
  f.rings.forEach((r, i) => drawRing(g, x, y, k, i, r));
  drawHeart(g, f.heart, x, y, k * (f.rings.length > 2 ? 0.85 : 1));
}
const LEAVES = ['#7f9d5e', '#8dab67'],
  STEM = '#6f8f55';
function drawStem(g, x, top, foot, w) {
  for (const [s, at, c] of [
    [-1, 0.3, 0],
    [1, 0.5, 1]
  ]) {
    const y = foot - (foot - top) * at;
    piece(
      g,
      LEAVES[c],
      SM([
        [x, y + 5 * w],
        [x + s * 14 * w, y - 8 * w],
        [x + s * 34 * w, y - 14 * w],
        [x + s * 28 * w, y + 1 * w],
        [x + s * 10 * w, y + 9 * w]
      ]),
      0.5
    );
  }
  piece(g, STEM, C(x, foot, x, top, 3.4 * w, 2.8 * w), 0.5);
}
/** the whole flower on its stem as a drawing, for a hand, for grandma's hair and for the fortune of any flower kept */
const wholes = new Map();
export function wholeOf(kind) {
  const f = flowerFrom(kind);
  if (!f) return null;
  if (!wholes.has(kind))
    wholes.set(kind, {
      w: HEAD,
      h: 360,
      size: 0.95,
      draw(g) {
        drawStem(g, HEAD / 2, HEAD / 2, 352, 1.25);
        drawHead(g, f, HEAD / 2, HEAD / 2);
      }
    });
  return wholes.get(kind);
}
/** only its head, seen from the front (it turns about its middle) */
export const headOf = kind => {
  const f = flowerFrom(kind);
  return f && { w: HEAD, h: HEAD, draw: g => drawHead(g, f, HEAD / 2, HEAD / 2) };
};
/** a tall stem by itself, for a flower that stands in the ground */
export const STALK = { w: 110, h: 300, frames: 1, size: 1.5, draw: g => drawStem(g, 55, 12, 294, 1.2) };

const mats = new Map();
/** the paper of drawing D as a material and its shadow's, made once per key */
export function paperOf(key, D, res = 1.1) {
  if (!mats.has(key)) {
    const map = new THREE.CanvasTexture(cutout(D.w, D.h, D.draw, PAPER, res));
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    mats.set(key, {
      map,
      mat: new THREE.MeshStandardMaterial({
        map,
        alphaTest: 0.5,
        side: THREE.DoubleSide,
        roughness: 0.9,
        bumpMap: paperBump,
        bumpScale: 0.6
      }),
      depth: new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: 0.5 })
    });
  }
  return mats.get(key);
}
/** the flower for her hand, as props.js bouquet wants one: { kind, v, card(big) } */
export function inHand(kind) {
  const D = wholeOf(kind);
  return (
    D && {
      kind,
      v: 0,
      card(big) {
        const p = paperOf('heel|' + kind, D),
          H = D.size * big,
          W = (H * D.w) / D.h,
          geo = new THREE.PlaneGeometry(W, H).translate(0, H / 2, 0),
          m = new THREE.Mesh(geo, p.mat),
          g = new THREE.Group();
        m.castShadow = true;
        m.customDepthMaterial = p.depth;
        g.add(m);
        Object.assign(g.userData, { h: H, w: W, card: true });
        return g;
      }
    }
  );
}
