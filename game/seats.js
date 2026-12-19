// Where one animal sits on another's back (Oscar, 2026-12-17: "the stacking of animals looks weird in many cases. like
// floating on top of eachother or just sitting at a weird spot"). Before this, a rider was set down on the highest bit of
// paper anywhere under it: a head, ears, antlers or a raised tail, so it hung in the air above the back, and always on the
// middle of the drawing, wherever the back was. Now each kind says by hand where its back is (BACKS) and the paper's
// edge is measured there for every drawing, as wear.js does for the top of the head: a rider's belly rests on that spot
// and its legs hang down in front of the host's flank, so it sits astride. Checked on a contact sheet: __p.seatSheet().
import { cutout } from './cut.js';

/** by kind (the name without its number): where the back is and where the belly is, as parts of the drawing's width.
 *  back: [middle, half width] of the band whose top is the back. belly: [middle, half width] of the band whose lowest
 *  paper (from the top down, before the first gap) is the belly. { at: [x, y] } a fixed point instead (parts of the
 *  drawing). `frames`: other bands or points for some drawings, by number. Kinds not here keep the old fit. */
export const BACKS = {
  // (the squirrel sits up: a rider goes on its head, behind the ears, as on a standing penguin (Oscar: "it should sit on
  // its head instead of its back": on its back the rider hid it); running, on its back)
  eekhoorn: {
    back: [0.74, 0.03],
    belly: [0.52, 0.04],
    frames: { 1: { back: [0.58, 0.05] }, 2: { back: [0.58, 0.05] } }
  },
  egel: { back: [0.42, 0.07], belly: [0.45, 0.07], frames: { 3: { back: [0.45, 0.05], belly: [0.45, 0.05] } } },
  // (behind the neck, in front of the white tail; the belly between the front and back legs)
  hert: { back: [0.36, 0.06], belly: [0.38, 0.03] },
  kip: { back: [0.45, 0.05], belly: [0.4, 0.04] },
  // (the chick is one round body: it sits on its bottom, just above its feet)
  kuiken: { back: [0.45, 0.06], belly: { at: [0.5, 0.84] } },
  varken: { back: [0.42, 0.08], belly: { at: [0.47, 0.8] } },
  eend: { back: [0.38, 0.06], belly: [0.45, 0.08], frames: { 1: { back: [0.3, 0.05] } } },
  koe: { back: [0.38, 0.08], belly: [0.44, 0.04] },
  kalf: { back: [0.4, 0.08], belly: [0.45, 0.04] },
  geit: { back: [0.36, 0.08], belly: [0.45, 0.04], frames: { 3: { back: { at: [0.2, 0.45] } } } },
  schaap: { back: [0.45, 0.08], belly: [0.42, 0.03] },
  lam: {
    back: [0.45, 0.08],
    belly: [0.46, 0.02],
    frames: { 3: { back: { at: [0.35, 0.42] }, belly: { at: [0.4, 0.75] } } }
  },
  // (the otter floats on its back: a rider sits on its tummy, between the shell and the head)
  otter: {
    back: [0.58, 0.02],
    belly: [0.5, 0.1],
    frames: { 1: { back: { at: [0.56, 0.62] } }, 2: { back: [0.42, 0.04] } }
  },
  // (the crab's back is between its eye stalks)
  krab: { back: [0.48, 0.03], belly: [0.5, 0.06], frames: { 2: { back: { at: [0.48, 0.58] } } } },
  schildpad: { back: [0.38, 0.1], belly: [0.45, 0.04] },
  zeehond: { back: [0.4, 0.08], belly: [0.5, 0.1] },
  // (the flamingo's wings stand up when it flaps: the rider stays on its back, in front of them)
  flamingo: { back: [0.33, 0.06], belly: [0.3, 0.05], frames: { 2: { back: { at: [0.35, 0.36] } } } },
  // (the rabbit's ears stand over its back: the band is behind them)
  konijn: {
    back: [0.33, 0.06],
    belly: [0.45, 0.08],
    frames: { 1: { back: [0.35, 0.06], belly: [0.3, 0.05] }, 3: { back: { at: [0.62, 0.5] } } }
  },
  // (on the alpaca's blanket)
  alpaca: { back: [0.35, 0.1], belly: { at: [0.45, 0.81] } },
  // (the peacock's fan rises behind the back: a fixed seat, in front of it)
  pauw: { back: { at: [0.6, 0.5] }, belly: [0.62, 0.05] },
  // (standing up, a penguin carries a rider on its head; sliding, on its back)
  pinguin: { back: [0.5, 0.08], belly: [0.5, 0.1] },
  // the candy town's own (candy-critters.js, 2026-12-19): the marshmallow lamb on its flat top, between its legs below;
  // the lollipop snail carries a rider on top of its lollipop, and sits on its foot; the sugar bird on its back behind
  // the head (in front of the raised wing when it flaps), and on its tummy
  spekschaap: { back: [0.38, 0.08], belly: [0.43, 0.04] },
  lollyslak: { back: [0.4, 0.06], belly: [0.4, 0.08], frames: { 2: { back: [0.42, 0.06] } } },
  suikervogel: { back: [0.5, 0.04], belly: [0.5, 0.05], frames: { 1: { back: { at: [0.5, 0.43] } } } }
};
BACKS.grijzeEekhoorn = BACKS.eekhoorn;
BACKS.baaivogel = BACKS.suikervogel;
BACKS.baaislak = BACKS.lollyslak;

/** on her head, by kind, where the belly band is when it is not the one above (play-table.js crowned): an animal there
 *  lies on her crown with its legs behind her head, but the flamingo's legs are longer than her head, so a foot poked
 *  out under her chin; it stands on her head on its feet instead ('feet': the lowest paper of the drawing) */
export const HEADS = {
  flamingo: { belly: 'feet' }
};

/** how heavy each kind is, for the order of a tower: lighter on heavier (Oscar: big ones on small ones looked silly).
 *  Equal may sit on each other: three squirrels make a tower, a hedgehog may sit on a squirrel's head. Chosen by hand
 *  by how big and solid each looks in the game, not by its card (the peacock's tail and the flamingo's legs are light) */
export const WEIGHT = {
  kuiken: 1,
  suikervogel: 1,
  krab: 1.5,
  lollyslak: 1.5,
  egel: 2,
  eekhoorn: 2,
  grijzeEekhoorn: 2,
  kip: 2.5,
  eend: 2.5,
  konijn: 3,
  pinguin: 3.5,
  schildpad: 3.5,
  otter: 4,
  pauw: 4,
  flamingo: 4.5,
  lam: 4.5,
  spekschaap: 4.5,
  zeehond: 5,
  varken: 5.5,
  geit: 6,
  schaap: 6,
  kalf: 6.5,
  hert: 7,
  alpaca: 8,
  koe: 9
};
// (the bay's sugar birds and lollipop snail are the town's, under names of their own)
WEIGHT.baaivogel = WEIGHT.suikervogel;
WEIGHT.baaislak = WEIGHT.lollyslak;
/** f's weight, or null for a kind not in the list (it may go anywhere, as before) */
export const weightOf = f => WEIGHT[base(f.name)] ?? null;


const base = name =>
  (name || '')
    .replace(/^feest-/, '')
    .replace(/-(huis|duik|staand)$/, '')
    .replace(/[0-9]+$/, '');

const solidOf = new Map(); // spec -> frame -> { w, h, a }
function pixels(f, frame) {
  let per = solidOf.get(f.spec);
  if (!per) solidOf.set(f.spec, (per = []));
  if (per[frame]) return per[frame];
  const w = Math.ceil(f.w),
    h = Math.ceil(f.h),
    cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const g = cv.getContext('2d');
  try {
    f.views.side(g, frame);
  } catch (e) {
    return (per[frame] = null);
  }
  return (per[frame] = { w, h, a: g.getImageData(0, 0, w, h).data });
}

const median = v => {
  v.sort((p, q) => p - q);
  return v.length ? v[Math.floor(v.length / 2)] : null;
};

function hint(f, frame, what, on) {
  const b = (on === 'head' && HEADS[base(f.name)]?.[what] && HEADS[base(f.name)]) || BACKS[base(f.name)];
  if (!b) return null;
  return (b.frames && b.frames[frame] && b.frames[frame][what]) || b[what] || null;
}

/** the top of f's back in drawing `frame`, in drawing units, or null (not a kind with a back) */
export function backOf(f, frame = f.frame) {
  const h = hint(f, frame, 'back');
  if (!h) return null;
  if (!Array.isArray(h)) return [h.at[0] * f.w, h.at[1] * f.h];
  const p = pixels(f, frame);
  if (!p) return null;
  const x0 = Math.max(0, Math.floor((h[0] - h[1]) * p.w)),
    x1 = Math.min(p.w - 1, Math.ceil((h[0] + h[1]) * p.w)),
    tops = [];
  for (let x = x0; x <= x1; x++)
    for (let y = 0; y < p.h; y++)
      if (p.a[(y * p.w + x) * 4 + 3] > 120) {
        tops.push(y);
        break;
      }
  const y = median(tops);
  return y == null ? null : [h[0] * f.w, y];
}

/** the underside of f's body in drawing `frame` (where it rests on a back, or `on` 'head': on her head), in drawing units,
 *  or null */
export function bellyOf(f, frame = f.frame, on = 'back') {
  const h = hint(f, frame, 'belly', on);
  if (!h) return null;
  if (h === 'feet') {
    const p = pixels(f, frame);
    if (!p) return null;
    for (let y = p.h - 1; y >= 0; y--) {
      const xs = [];
      for (let x = 0; x < p.w; x++) if (p.a[(y * p.w + x) * 4 + 3] > 120) xs.push(x);
      if (xs.length) return [((median(xs) + 0.5) / p.w) * f.w, ((y + 1) / p.h) * f.h];
    }
    return null;
  }
  if (!Array.isArray(h)) return [h.at[0] * f.w, h.at[1] * f.h];
  const p = pixels(f, frame);
  if (!p) return null;
  const x0 = Math.max(0, Math.floor((h[0] - h[1]) * p.w)),
    x1 = Math.min(p.w - 1, Math.ceil((h[0] + h[1]) * p.w)),
    lows = [];
  for (let x = x0; x <= x1; x++) {
    let y = 0;
    while (y < p.h && !(p.a[(y * p.w + x) * 4 + 3] > 120)) y++;
    if (y >= p.h) continue;
    while (y < p.h && p.a[(y * p.w + x) * 4 + 3] > 120) y++;
    lows.push(y);
  }
  const y = median(lows);
  return y == null ? null : [h[0] * f.w, y];
}

/** how far into the back a belly sinks, in world units (the paper edges overlap a little, so they read as touching) */
const SINK = 0.02;

/** where `rider` stands (its card's bottom middle) when it rides on `host`, relative to the host's card's bottom middle,
 *  in the host card's own measure: [along it, up]. `hf`, `rf`: which way each faces (1 or -1, as drawn or mirrored).
 *  Null when either kind has no seat here. */
export function rideOffset(host, rider, hf = host.face, rf = rider.face, hi = host.frame, ri = rider.frame) {
  const b = backOf(host, hi),
    u = bellyOf(rider, ri);
  if (!b || !u) return null;
  const bx = (b[0] / host.w - 0.5) * host.W * hf,
    by = (1 - b[1] / host.h) * host.H,
    ux = (u[0] / rider.w - 0.5) * rider.W * rf,
    uy = (1 - u[1] / rider.h) * rider.H;
  return [bx - ux, by - uy - SINK];
}

/** for the tests: a contact sheet. mode 'kinds': every kind's drawings on a grid of tenths, its back (red) and belly
 *  (blue) marked. mode 'pairs': every kind riding every other, as the game sets them */
export function seatSheet(figs, mode = 'kinds', only = null) {
  const seen = new Set(),
    list = figs.filter(f => {
      if (only && !only.includes(base(f.name))) return false;
      const b = base(f.name);
      if (seen.has(b) || !f.views || !f.views.side) return false;
      seen.add(b);
      return true;
    });
  const card = (f, i) => {
    const k = f.spec,
      key = '__card' + i;
    if (!k[key]) k[key] = cutout(f.w, f.h, g => f.views.side(g, i), null, 1);
    return k[key];
  };
  const frames = f => (f.spec && f.spec.frames) || 1;
  if (mode === 'kinds') {
    const CW = 220,
      CH = 210,
      rows = list.map(f => frames(f)),
      cols = Math.max(...rows),
      cv = document.createElement('canvas');
    cv.width = CW * cols + 110;
    cv.height = CH * list.length;
    const g = cv.getContext('2d');
    g.fillStyle = '#ddd8cc';
    g.fillRect(0, 0, cv.width, cv.height);
    list.forEach((f, r) => {
      g.fillStyle = '#222';
      g.font = '15px sans-serif';
      g.fillText(base(f.name), 6, r * CH + 20);
      for (let i = 0; i < frames(f); i++) {
        const k = Math.min((CW - 20) / f.w, (CH - 20) / f.h),
          x0 = 110 + i * CW + 10,
          y0 = r * CH + 10;
        g.drawImage(card(f, i), x0, y0, f.w * k, f.h * k);
        g.strokeStyle = 'rgba(0,0,0,0.25)';
        g.lineWidth = 1;
        g.font = '9px sans-serif';
        g.fillStyle = '#444';
        for (let t = 0; t <= 10; t++) {
          g.beginPath();
          g.moveTo(x0 + t * 0.1 * f.w * k, y0);
          g.lineTo(x0 + t * 0.1 * f.w * k, y0 + f.h * k);
          g.moveTo(x0, y0 + t * 0.1 * f.h * k);
          g.lineTo(x0 + f.w * k, y0 + t * 0.1 * f.h * k);
          g.stroke();
          if (t % 2 === 0) g.fillText(t, x0 + t * 0.1 * f.w * k - 2, y0 + f.h * k + 9);
        }
        for (const [p, c] of [
          [backOf(f, i), '#d00'],
          [bellyOf(f, i), '#06f']
        ])
          if (p) {
            g.fillStyle = c;
            g.beginPath();
            g.arc(x0 + p[0] * k, y0 + p[1] * k, 4, 0, 7);
            g.fill();
          }
      }
    });
    return cv.toDataURL('image/png');
  }
  // pairs: a row per host, a column per rider, all at the world's own sizes
  const PX = 150,
    CW = 170,
    CH = 230,
    cv = document.createElement('canvas');
  cv.width = CW * (list.length + 1);
  cv.height = CH * (list.length + 1);
  const g = cv.getContext('2d');
  g.fillStyle = '#ddd8cc';
  g.fillRect(0, 0, cv.width, cv.height);
  g.font = '14px sans-serif';
  g.fillStyle = '#222';
  list.forEach((f, i) => {
    g.fillText(base(f.name), CW * (i + 1) + 8, 20);
    g.fillText(base(f.name), 6, CH * (i + 1) + 20);
  });
  const draw = (f, i, x, y, face) => {
    const W = f.W * PX,
      H = f.H * PX;
    g.save();
    g.translate(x, y);
    g.scale(face, 1);
    g.drawImage(card(f, i), -W / 2, -H, W, H);
    g.restore();
  };
  list.forEach((host, r) =>
    list.forEach((rider, c) => {
      const x = CW * (c + 1) + CW / 2,
        y = CH * (r + 1) + CH - 12,
        o = rideOffset(host, rider, 1, 1, 0, 0);
      g.strokeStyle = 'rgba(0,0,0,0.15)';
      g.strokeRect(CW * (c + 1), CH * (r + 1), CW, CH);
      draw(host, 0, x, y, 1);
      if (o) draw(rider, 0, x + o[0] * PX, y - o[1] * PX, 1);
      else {
        g.fillStyle = '#a00';
        g.fillText('—', x - 4, y - host.H * PX - 10);
      }
    })
  );
  return cv.toDataURL('image/png');
}
