// The little sea map in the boat: a breath of mist in the corner while she sails, hardly there, once the star is hers (the way to the castle and after).
// All of it lies under fog but the islands they have been to, and a small boat shows where they are. Nothing on it says where to go: no
// island they have not seen is drawn under the fog, not even as a shape.
// A rough one, to look at: the five islands of the story are always clear, for by then she has been on each. Islands she visits later
// (the palm island, the snow, the castle) stay in the fog till the save keeps where she has been.
import { ORIGIN, dorpLand, bosLand, weiLand, strandLand, regenboogLand } from './lands.js';
import { rng } from './cut.js';
import { starPast } from './loststar.js';

// the part of the world it shows (the world's measure), and its size on the screen in points
const X0 = -56,
  X1 = 204,
  Z0 = -70,
  Z1 = 104,
  W = 122,
  H = Math.round((W * (Z1 - Z0)) / (X1 - X0)),
  K = W / (X1 - X0),
  SHARP = 3;
const px = x => (x - X0) * K,
  pz = z => (z - Z0) * K;

const CREAM = '#f3ead8',
  ISLES = [
    ['bos', bosLand, ['SAND', 'SAND_E']],
    ['dorp', dorpLand, ['SAND', 'ISLE']],
    ['wei', weiLand, ['SAND']],
    ['strand', strandLand, ['SAND']],
    ['regenboog', regenboogLand, ['SAND']]
  ];

const sheet = () => {
  const c = document.createElement('canvas');
  c.width = W * SHARP;
  c.height = H * SHARP;
  const g = c.getContext('2d');
  g.scale(SHARP, SHARP);
  g.lineJoin = 'round';
  return [c, g];
};
/** no frame, no sheet of paper, one colour: a breath of mist on the sea itself, open round the islands they know */
function drawMap() {
  const [c, g] = sheet(),
    R = rng(41);
  const shores = ISLES.map(([name, land, keys]) => {
    const L = land(),
      [ox, oz] = ORIGIN[name],
      path = new Path2D();
    for (const k of keys) {
      if (!Array.isArray(L[k]) || !Array.isArray(L[k][0])) continue;
      L[k].forEach(([x, z], n) => path[n ? 'lineTo' : 'moveTo'](px(x + ox), pz(z + oz)));
      path.closePath();
    }
    return path;
  });
  // the mist: soft puffs, the same everywhere
  g.fillStyle = 'rgba(243,234,216,.1)';
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 110; i++) {
    const x = R() * W,
      y = R() * H,
      r = 9 + R() * 10,
      s = g.createRadialGradient(x, y, 0, x, y, r);
    s.addColorStop(0, 'rgba(243,234,216,.045)');
    s.addColorStop(1, 'rgba(243,234,216,0)');
    g.fillStyle = s;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  g.globalCompositeOperation = 'destination-out';
  for (const p of shores) {
    for (let w = 11; w >= 2; w -= 1.5) {
      g.strokeStyle = 'rgba(0,0,0,.2)';
      g.lineWidth = w;
      g.stroke(p);
    }
    g.fillStyle = '#000';
    g.fill(p);
  }
  // it has no edge: it thins out to nothing on every side
  g.globalCompositeOperation = 'destination-in';
  for (const [x1, y1, m] of [[W, 0, 26 / W], [0, H, 20 / H]]) {
    const s = g.createLinearGradient(0, 0, x1, y1);
    s.addColorStop(0, 'rgba(0,0,0,0)');
    s.addColorStop(m, '#000');
    s.addColorStop(1 - m, '#000');
    s.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = s;
    g.fillRect(0, 0, W, H);
  }
  g.globalCompositeOperation = 'source-over';
  // (each on a sheet of its own first, so that shores of two pieces have no line through them)
  const [land, l] = sheet(),
    [edge, e] = sheet();
  l.fillStyle = e.strokeStyle = CREAM;
  e.lineWidth = 1.5;
  for (const p of shores) {
    l.fill(p);
    e.stroke(p);
  }
  e.globalCompositeOperation = 'destination-out';
  for (const p of shores) e.fill(p);
  g.globalAlpha = 0.2;
  g.drawImage(land, 0, 0, W, H);
  g.globalAlpha = 0.42;
  g.drawImage(edge, 0, 0, W, H);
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
    el.style.cssText = `position:fixed;left:calc(env(safe-area-inset-left) + 16px);bottom:calc(env(safe-area-inset-bottom) + 14px);width:${W}px;height:${H}px;opacity:0;transition:opacity 1.2s;pointer-events:none`;
    const c = drawMap();
    c.style.cssText = 'width:100%;height:100%;display:block';
    pin = document.createElement('div');
    pin.style.cssText = 'position:absolute;left:0;top:0;width:10px;height:10px;margin:-8px 0 0 -5px;opacity:.75';
    pin.innerHTML = `<svg viewBox="0 0 10 10" style="display:block"><path d="M5 5.500V.8L8.200 5.500zM.8 6.500h8.400c-.4 1.800-1.400 2.700-2.700 2.700h-3c-1.300 0-2.300-.9-2.700-2.700z" fill="${CREAM}"/></svg>`;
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
        el.style.opacity = on ? 1 : 0;
      }
      if (!on) return;
      const x = Math.max(8, Math.min(W - 8, px(boat.x))),
        y = Math.max(11, Math.min(H - 5, pz(boat.z)));
      pin.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    }
  };
}
