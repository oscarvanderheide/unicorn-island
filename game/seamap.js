// The little sea map in the boat: a breath of mist in the corner while she sails, hardly there, once the star is hers (the way to the castle and after).
// All of it lies under fog but the islands they have been to, and a small boat shows where they are. Nothing on it says where to go: no
// island they have not seen is drawn under the fog, not even as a shape.
// The five islands of the story are always clear, for by then she has been on each. The others come out of the fog once she has stood on them
// (`gear.been`, in the save); flying over one does not count. The map grows a little when one of them lies outside it.
// How faint it is: FAINT, one number (0 takes it away).
import { ORIGIN, dorpLand, bosLand, weiLand, strandLand, regenboogLand, kasteelLand, sneeuwLand } from './lands.js';
import { blob } from './kit.js';
import { rng } from './cut.js';
import { starPast } from './loststar.js';

const FAINT = 1,
  // the part of the world it shows at least (the world's measure), and its width on the screen in points
  FRAME = [-56, -70, 204, 104],
  W = 122,
  SHARP = 3;
const CREAM = '#f3ead8',
  ISLES = [
    ['bos', bosLand, ['SAND', 'SAND_E']],
    ['dorp', dorpLand, ['SAND', 'ISLE']],
    ['wei', weiLand, ['SAND']],
    ['strand', strandLand, ['SAND']],
    ['regenboog', regenboogLand, ['SAND']]
  ],
  // (the small ones' shores as their own files cut them: set-palm.js, set-duikboot.js, ...)
  rim =
    (...a) =>
    () => ({ RIM: blob(...a) }),
  LATER = [
    ['kasteel', kasteelLand, ['RIM']],
    ['sneeuw', sneeuwLand, ['SNOW']],
    ['palm', rim(0, 0, 7.6, 5.4, 1301, 64, 0.07), ['RIM']],
    ['duikboot', rim(0, 0, 7.6, 5.6, 1201, 64, 0.05), ['RIM']],
    ['verkeer', rim(0, 1, 27.8, 18.8, 1301, 110, 0.03), ['RIM']],
    ['ziekenhuis', rim(0, 0, 13.2, 9.3, 2101, 96, 0.04), ['RIM']],
    ['raket', rim(0, 0, 7.4, 5.7, 1101, 64, 0.05), ['RIM']]
  ];

const sheet = H => {
  const c = document.createElement('canvas');
  c.width = W * SHARP;
  c.height = H * SHARP;
  const g = c.getContext('2d');
  g.scale(SHARP, SHARP);
  g.lineJoin = 'round';
  return [c, g];
};
/** no frame, no sheet of paper, one colour: a breath of mist on the sea itself, open round the islands they know */
function drawMap(been) {
  const isles = [...ISLES, ...LATER.filter(([name]) => been.includes(name))].map(([name, land, keys]) => {
      const L = land(),
        [ox, oz] = ORIGIN[name];
      return keys
        .filter(k => Array.isArray(L[k]) && Array.isArray(L[k][0]))
        .map(k => L[k].map(([x, z]) => [x + ox, z + oz]));
    }),
    all = isles.flat(2),
    X0 = Math.min(FRAME[0], ...all.map(p => p[0] - 10)),
    Z0 = Math.min(FRAME[1], ...all.map(p => p[1] - 10)),
    X1 = Math.max(FRAME[2], ...all.map(p => p[0] + 10)),
    Z1 = Math.max(FRAME[3], ...all.map(p => p[1] + 10)),
    K = W / (X1 - X0),
    H = Math.round((Z1 - Z0) * K),
    at = (x, z) => [(x - X0) * K, (z - Z0) * K],
    [c, g] = sheet(H),
    R = rng(41);
  const shores = isles.map(pieces => {
    const path = new Path2D();
    for (const pts of pieces) {
      pts.forEach(([x, z], n) => path[n ? 'lineTo' : 'moveTo'](...at(x, z)));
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
  const [land, l] = sheet(H),
    [edge, e] = sheet(H);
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
  return { c, H, at };
}

/** the map for the boat: `step(boat, sailing)` every frame */
export function seaMap(S) {
  let el = null,
    pin = null,
    map = null,
    drawn = '',
    on = false;
  const make = () => {
    el = document.createElement('div');
    el.id = 'seamap';
    el.style.cssText = `position:fixed;left:calc(env(safe-area-inset-left) + 16px);bottom:calc(env(safe-area-inset-bottom) + 14px);width:${W}px;opacity:0;transition:opacity 1.2s;pointer-events:none`;
    pin = document.createElement('div');
    pin.style.cssText = 'position:absolute;left:0;top:0;width:10px;height:10px;margin:-8px 0 0 -5px;opacity:.75';
    pin.innerHTML = `<svg viewBox="0 0 10 10" style="display:block"><path d="M5 5.500V.8L8.200 5.500zM.8 6.500h8.400c-.4 1.800-1.400 2.700-2.700 2.700h-3c-1.300 0-2.300-.9-2.700-2.700z" fill="${CREAM}"/></svg>`;
    el.append(pin);
    document.body.appendChild(el);
  };
  /** (drawn again only when she has been somewhere new) */
  const draw = () => {
    const been = S.gear.been || [];
    if (map && drawn === been.join()) return;
    drawn = been.join();
    map?.c.remove();
    map = drawMap(been);
    map.c.style.cssText = `width:${W}px;height:${map.H}px;display:block`;
    el.prepend(map.c);
  };
  return {
    step(boat, sailing) {
      const here = S.where();
      if (LATER.some(([n]) => n === here) && !S.flying() && !S.gear.been?.includes(here))
        S.gear.been = [...(S.gear.been || []), here];
      const now = sailing && starPast(S.gear, 'worn') && !document.body.classList.contains('cinema');
      if (now && !el) make();
      if (!el) return;
      if (now !== on) {
        on = now;
        if (on) draw();
        el.style.opacity = on ? FAINT : 0;
      }
      if (!on) return;
      const [bx, by] = map.at(boat.x, boat.z),
        x = Math.max(6, Math.min(W - 6, bx)),
        y = Math.max(9, Math.min(map.H - 3, by));
      pin.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    }
  };
}
