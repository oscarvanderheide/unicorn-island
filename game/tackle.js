// The fishing things of the beach's jetty, cut from paper (Oscar, 2026-12-23: "There's a bucket with a fishing pole, but it's
// like 3D. I think it should be paper style"): a pail, a rod with its cork grip and red reel, and a float.
import { THREE, PAPER } from './kit.js';
import { E, S, C, U, piece, ink, line, cutout } from './cut.js';

/** a drawing as one flat card, `size` high, standing on its bottom edge (or turning about `pivot`, a point on the drawing) */
export function paperThing(w, h, draw, size, pivot = [w / 2, h], res = 2) {
  const map = new THREE.CanvasTexture(cutout(w, h, draw, PAPER, res, 4)),
    k = size / h,
    geo = new THREE.PlaneGeometry(w * k, size);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  geo.translate((w / 2 - pivot[0]) * k, (pivot[1] - h / 2) * k, 0);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9 }));
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: 0.5 });
  m.castShadow = true;
  return m;
}

/** a pail with its handle lying over its front. `foot`: how far the pail's own bottom is above the card's */
export const PAIL = {
  w: 100,
  h: 92,
  size: 0.46,
  foot: (10 / 92) * 0.46,
  draw(g, col, dark) {
    piece(
      g,
      col,
      S([
        [14, 20],
        [50, 17],
        [86, 20],
        [80, 52],
        [74, 80],
        [50, 82],
        [26, 80],
        [20, 52]
      ])
    );
    // the dark inside, and two hoops
    ink(g, dark, E(50, 21, 33, 5));
    line(g, dark, 3, [
      [21, 60],
      [50, 63],
      [79, 60]
    ]);
    line(g, '#8D6A48', 3, [
      [17, 25],
      [30, 43],
      [50, 49],
      [70, 43],
      [83, 25]
    ]);
    ink(g, '#FCF8F1', U(E(17, 25, 3.4, 3.4), E(83, 25, 3.4, 3.4)));
  }
};

/** the rod, upright: 420 units is `L` in the world; it turns about the bottom of its grip */
export const ROD = {
  w: 60,
  h: 440,
  pivot: [30, 430],
  tip: 420,
  draw(g) {
    piece(
      g,
      '#C98F4E',
      S([
        [27.6, 12],
        [32.4, 12],
        [34.6, 200],
        [36, 420],
        [24, 420],
        [25.4, 200]
      ])
    );
    piece(g, '#E9CFA6', C(30, 350, 30, 422, 9.5), 0.7);
    ink(g, '#CFAE7F', U(E(26, 372, 2, 3), E(33, 392, 2, 3), E(28, 410, 2, 2.4)));
    piece(g, '#D9534F', E(41, 328, 14, 14), 0.8);
    ink(g, '#F7E3D6', E(41, 328, 5, 5));
    // the rings the line runs through
    ink(g, '#8D6A48', U(E(30, 60, 4, 3), E(30, 140, 4.4, 3), E(30, 230, 4.8, 3)));
  }
};

/** the float: red over white, its little stick up */
export const FLOAT = {
  w: 60,
  h: 90,
  size: 0.5,
  // (the water's line on it)
  pivot: [30, 56],
  draw(g) {
    piece(g, '#8D6A48', C(30, 14, 30, 34, 2.6), 0.5);
    piece(g, '#FCF8F1', E(30, 54, 18, 22));
    piece(
      g,
      '#E0564F',
      S([
        [12, 52],
        [16, 38],
        [30, 31],
        [44, 38],
        [48, 52],
        [30, 55]
      ]),
      0.5
    );
  }
};
