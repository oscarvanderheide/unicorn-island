// The little sea map in the boat: a scrap of paper in the corner while she sails, once the star is hers (the way to the castle and after).
// Everything on it lies under fog but the islands they have been to, and a small boat shows where they are. Nothing on it says where to go: no
// island they have not seen is drawn under the fog, not even as a shape.
// A rough one, to look at: the five islands of the story are always clear, for by then she has been on each. Islands she visits later
// (the palm island, the snow, the castle) stay in the fog till the save keeps where she has been.
import { ORIGIN, dorpLand, bosLand, weiLand, strandLand, regenboogLand } from './lands.js';
import { paperCanvas, rng } from './cut.js';
import { starPast } from './loststar.js';

// the part of the world it shows (the world's measure), and its size on the screen in points
const X0 = -56,
  X1 = 204,
  Z0 = -70,
  Z1 = 104,
  W = 164,
  H = Math.round((W * (Z1 - Z0)) / (X1 - X0)),
  K = W / (X1 - X0),
  SHARP = 3;
const px = x => (x - X0) * K,
  pz = z => (z - Z0) * K;

/* one small paper mark on each island, so she knows it again */
const tri = (g, col, x, y, w, h) => {
  g.fillStyle = col;
  g.beginPath();
  g.moveTo(x - w / 2, y);
  g.lineTo(x, y - h);
  g.lineTo(x + w / 2, y);
  g.fill();
};
const box = (g, col, x, y, w, h) => {
  g.fillStyle = col;
  g.fillRect(x - w / 2, y - h, w, h);
};
const MARKS = {
  dorp(g, x, y) {
    box(g, '#fbf5ea', x, y + 3, 7, 5);
    tri(g, '#d9776c', x, y - 2, 10, 5);
  },
  bos(g, x, y) {
    for (const [a, b] of [[-7, 0], [6, -1], [0, 3]]) tri(g, '#4f7f5c', x + a, y + b, 7, 10);
  },
  wei(g, x, y) {
    tri(g, '#a79a8c', x, y + 3, 15, 12);
    tri(g, '#fbf5ea', x, y - 4.6, 5.4, 4.4);
  },
  strand(g, x, y) {
    box(g, '#fbf5ea', x, y + 3, 4, 10);
    box(g, '#d9776c', x, y + 0.5, 4, 2.4);
    box(g, '#d9776c', x, y - 4.5, 4, 2.4);
    tri(g, '#d9776c', x, y - 6.8, 6, 3);
  },
  regenboog(g, x, y) {
    g.strokeStyle = '#fbf5ea';
    g.lineWidth = 1.5;
    g.beginPath();
    g.arc(x, y - 2, 5.5, 0, 7);
    for (let i = 0; i < 3; i++) {
      const c = Math.cos((i * Math.PI) / 3) * 5.5,
        s = Math.sin((i * Math.PI) / 3) * 5.5;
      g.moveTo(x - c, y - 2 - s);
      g.lineTo(x + c, y - 2 + s);
    }
    g.stroke();
  }
};
const ISLES = [
  ['bos', bosLand, ['SAND', 'SAND_E'], '#83ad84'],
  ['dorp', dorpLand, ['SAND', 'ISLE'], '#a9c98a'],
  ['wei', weiLand, ['SAND'], '#c9cf82'],
  ['strand', strandLand, ['SAND'], '#ecd3a0'],
  ['regenboog', regenboogLand, ['SAND'], '#e9afc2']
];

function drawMap() {
  const c = document.createElement('canvas');
  c.width = W * SHARP;
  c.height = H * SHARP;
  const g = c.getContext('2d'),
    R = rng(41);
  g.scale(SHARP, SHARP);
  g.lineJoin = 'round';
  g.fillStyle = '#a9cfd6';
  g.fillRect(0, 0, W, H);
  const shores = ISLES.map(([name, land, keys, col]) => {
    const L = land(),
      [ox, oz] = ORIGIN[name],
      path = new Path2D();
    let a = [1e9, 1e9, -1e9, -1e9];
    for (const [i, k] of keys.entries()) {
      if (!Array.isArray(L[k]) || !Array.isArray(L[k][0])) continue;
      const pts = L[k].map(([x, z]) => [px(x + ox), pz(z + oz)]);
      pts.forEach(([x, y], n) => (n ? path.lineTo(x, y) : path.moveTo(x, y)));
      path.closePath();
      if (!i) for (const [x, y] of pts) a = [Math.min(a[0], x), Math.min(a[1], y), Math.max(a[2], x), Math.max(a[3], y)];
    }
    return { name, path, col, mid: [(a[0] + a[2]) / 2, (a[1] + a[3]) / 2] };
  });
  for (const s of shores) {
    g.save();
    g.shadowColor = 'rgba(50,70,80,.35)';
    g.shadowBlur = 2 * SHARP;
    g.shadowOffsetY = SHARP;
    g.fillStyle = g.strokeStyle = '#fbf5ea';
    g.lineWidth = 2;
    g.stroke(s.path);
    g.restore();
    g.fillStyle = s.col;
    g.fill(s.path);
    MARKS[s.name](g, ...s.mid);
  }
  // the fog: a sheet of its own, the same everywhere, worn away softly round the shores they know
  const f = document.createElement('canvas');
  f.width = c.width;
  f.height = c.height;
  const q = f.getContext('2d');
  q.scale(SHARP, SHARP);
  q.lineJoin = 'round';
  q.fillStyle = '#d3d6d3';
  q.fillRect(0, 0, W, H);
  // (small clouds of paper, row over row, each with a soft shadow on the ones behind)
  q.shadowColor = 'rgba(90,105,115,.28)';
  q.shadowBlur = 2.5 * SHARP;
  for (let y = -4; y < H + 12; y += 9)
    for (let x = -8 + R() * 10; x < W + 12; x += 13 + R() * 9) {
      const r = 6 + R() * 4;
      q.fillStyle = R() < 0.5 ? '#eceae3' : '#e3e4df';
      q.beginPath();
      q.arc(x - r * 0.9, y + 2, r * 0.7, 0, 7);
      q.arc(x, y, r, 0, 7);
      q.arc(x + r, y + 2, r * 0.75, 0, 7);
      q.fill();
    }
  q.shadowColor = 'transparent';
  q.globalCompositeOperation = 'destination-out';
  for (const s of shores) {
    for (let w = 17; w >= 5; w -= 1.5) {
      q.strokeStyle = 'rgba(0,0,0,.24)';
      q.lineWidth = w;
      q.stroke(s.path);
    }
    q.fillStyle = '#000';
    q.fill(s.path);
  }
  g.drawImage(f, 0, 0, W, H);
  // the grain of the paper over all of it
  g.globalCompositeOperation = 'multiply';
  g.globalAlpha = 0.6;
  g.drawImage(paperCanvas(256, 17), 0, 0, W, W);
  return c;
}

/** the map for the boat: `step(boat, sailing)` every frame */
export function seaMap(S) {
  let el = null,
    pin = null,
    on = false;
  const make = () => {
    el = document.createElement('div');
    el.id = 'seamap';
    el.style.cssText = `position:fixed;left:calc(env(safe-area-inset-left) + 16px);bottom:calc(env(safe-area-inset-bottom) + 14px);width:${W}px;height:${H}px;border:4px solid #f3ead8;border-radius:7px 10px 6px 11px;box-shadow:0 2px 0 #b9a888,0 5px 12px rgba(0,0,0,.2);transform:rotate(-1.5deg);opacity:0;transition:opacity 1.2s;pointer-events:none`;
    const c = drawMap();
    c.style.cssText = 'width:100%;height:100%;display:block;border-radius:4px';
    pin = document.createElement('div');
    pin.style.cssText = 'position:absolute;left:0;top:0;width:18px;height:18px;margin:-13px 0 0 -9px';
    pin.innerHTML =
      '<svg viewBox="0 0 18 18" style="display:block;overflow:visible"><path d="M9 11V2" stroke="#8d6a48" stroke-width="1.4"/><path d="M9.6 2l6 2.4-6 2.6z" fill="#ec7fa8"/><path d="M1.5 10.5h15c-.8 3.4-2.6 5-5 5h-5c-2.400 0-4.200-1.600-5-5z" fill="#4f8fbd" stroke="#fbf5ea" stroke-width="1.3" stroke-linejoin="round"/></svg>';
    el.append(c, pin);
    document.body.appendChild(el);
  };
  return {
    step(boat, sailing) {
      const now = sailing && starPast(S.gear, 'worn') && !document.body.classList.contains('cinema');
      if (now && !el) make();
      if (!el) return;
      if (now !== on) {
        on = now;
        el.style.opacity = on ? 0.94 : 0;
      }
      if (!on) return;
      const x = Math.max(8, Math.min(W - 8, px(boat.x))),
        y = Math.max(11, Math.min(H - 5, pz(boat.z)));
      pin.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    }
  };
}
