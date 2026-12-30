// The drawings of tests/icecream/look.mjs: the ice cream house with its window open, stood in the running game, and both girls
// with an ice cream in their fist.
import { cutout, paperCanvas, piece, E } from '/game/cut.js';
import { drawKid, kidPoints, KID } from '/game/kids.js';
import { made, drawIce, FLAVOURS } from './ice.js';
const grain = paperCanvas(512, 7),
  ICES = {
    anna: made(0, [[0, 1.3], [2, 1.2], [4, 0.9]], 34),
    fenna: made(1, [[3, 1.1, 0, -20], [1, 1.2, -20, 24], [5, 0.8, 24, 34]], 0),
    big: made(0, [[0, 1.5], [3, 0.8], [0, 0.35]], 40)
  };
const canvas = (w, h, k, draw) => {
  const c = document.createElement('canvas'),
    g = c.getContext('2d');
  c.width = w * k;
  c.height = h * k;
  g.scale(k, k);
  draw(g);
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'source-atop';
  g.globalAlpha = 0.8;
  const p = document.createElement('canvas');
  p.width = c.width;
  p.height = c.height;
  const q = p.getContext('2d');
  q.drawImage(c, 0, 0);
  q.globalCompositeOperation = 'multiply';
  q.drawImage(grain, 0, 0, c.width, c.height);
  g.drawImage(p, 0, 0);
  return c;
};

/** the ice cream in her fist: her own drawing, the cone over it, and a round bit of her hand over the cone */
export function holding(g, who, view, f, x, y, tall) {
  const D = KID[who],
    W = 270,
    H = 360,
    k = tall / H,
    doll = cutout(W, H, q => {
      q.save();
      q.translate(35, 60);
      drawKid(q, who, { view, pose: 'bos', f });
      q.restore();
    }, grain, 3),
    [px, py] = kidPoints(who, view, 'bos', f).hand,
    lean = { side: 0.62, front: 0.86, back: -0.5 }[view],
    ice = q => {
      q.save();
      q.translate(px + 35, py + 60);
      q.rotate(lean);
      q.scale(0.25, 0.25);
      // (the fist is round the lower half of the cone)
      q.translate(0, who === 'fenna' ? -62 : -74);
      drawIce(q, ICES[who], { rim: 11 });
      q.restore();
    };
  g.save();
  g.translate(x - (W * k) / 2, y - tall);
  g.scale(k, k);
  g.shadowColor = 'rgba(70,45,50,.3)';
  g.shadowBlur = 8;
  g.shadowOffsetY = 5;
  if (view === 'back') g.drawImage(canvas(W, H, 3, ice), 0, 0, W, H);
  g.drawImage(doll, 0, 0, W, H);
  g.shadowColor = 'transparent';
  if (view !== 'back') {
    g.drawImage(canvas(W, H, 3, ice), 0, 0, W, H);
    g.beginPath();
    g.arc(px + 35, py + 60, 8, 0, 7);
    g.clip();
    g.drawImage(doll, 0, 0, W, H);
  }
  g.restore();
}
export function sheet() {
  const c = document.createElement('canvas'),
    g = c.getContext('2d');
  c.width = 1500;
  c.height = 900;
  c.style.width = '1500px';
  g.fillStyle = '#EFE4CE';
  g.fillRect(0, 0, 1500, 900);
  ['anna', 'fenna'].forEach((who, j) =>
    [['front', 0], ['side', 0], ['side', 4], ['back', 0]].forEach(([v, f], i) => holding(g, who, v, f, 200 + i * 365, 440 + j * 445, 430))
  );
  return c;
}
export async function stand(at) {
  const p = window.__p,
    { THREE } = await import('/game/kit.js'),
    { HOUSES } = await import('/game/fair-street.js'),
    [hx, hz, turn] = HOUSES[5],
    x = 155.05 + hx,
    z = 53.53 + hz;
  for (const el of document.body.querySelectorAll('*')) if (el.tagName !== 'CANVAS' && !el.querySelector('canvas')) el.style.visibility = 'hidden';
  p.placeAt(...at);
  const g = new THREE.Group(),
    put = (cv, h, px, py, pz, glow = 0) => {
      const tx = new THREE.CanvasTexture(cv);
      tx.colorSpace = THREE.SRGBColorSpace;
      tx.anisotropy = 8;
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry((h * cv.width) / cv.height, h),
        new THREE.MeshStandardMaterial({ map: tx, alphaTest: 0.5, roughness: 0.95, side: THREE.DoubleSide, emissive: '#ffffff', emissiveMap: tx, emissiveIntensity: glow })
      );
      m.castShadow = true;
      m.position.set(px, py + h / 2, pz);
      g.add(m);
      return m;
    };
  g.position.set(x, p.dbg.heightAt(...at) ?? 0, z);
  g.rotation.y = turn;
  // the machine in the open window: a red head with the spout, and a cone ready under it
  put(
    canvas(400, 190, 3, q => {
      piece(q, '#cfe9e2', a => a.rect(4, 4, 392, 182));
      q.fillStyle = '#e2736f';
      q.fillRect(4, 4, 392, 74);
      FLAVOURS.forEach((c, i) => ((q.fillStyle = c), q.beginPath(), q.arc(65 + i * 54, 56, 15, 0, 7), q.fill()));
      q.translate(200, 142);
      q.scale(0.4, 0.4);
      drawIce(q, made(0, [[0, 1.6]]), { rim: 6 });
    }),
    0.86, 0, 0.74, 0.3, 0.5
  );
  // the big ice cream on the front of the house, where the small round sign hangs now
  const big = put(
    canvas(190, 350, 3, q => {
      q.translate(95, 200);
      q.scale(1.08, 1.08);
      drawIce(q, ICES.big, { rim: 9 });
    }),
    2.45, 0, 2.08, 0.62, 0.25
  );
  big.rotation.z = 0.06;
  p.dbg.scene.add(g);
  return p.info().girl;
}
/** the picture to show: the spot, the sheet, and both girls */
export async function poster() {
  const c = document.createElement('canvas'),
    g = c.getContext('2d'),
    load = async n => {
      const i = new Image();
      i.src = `/tmp-shots/${n}.png?` + Math.random();
      await i.decode();
      return i;
    };
  c.width = 1500;
  c.height = 1080;
  g.fillStyle = '#EFE4CE';
  g.fillRect(0, 0, 1500, 1080);
  g.drawImage(await load('ice-spot'), 0, 0, 1500, 626);
  const s = await load('ice-3');
  g.drawImage(s, 180, 0, 1240, 626, 20, 650, 812, 410);
  ['anna', 'fenna'].forEach((who, j) => ['front', 'side'].forEach((v, i) => holding(g, who, v, 0, 925 + j * 305 + i * 155, 1055, 350)));
  return c;
}
