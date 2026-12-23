// Gifts kept and worn, by everybody (Oscar, 2026-12-03: after "Characters still don't keep what you give them": "yeah do
// that. and when i give them something else, the first item dissapears"). A flower, a sock or a boot she gives is not
// thrown away any more: it ends up on the head of whoever she gave it to, and stays there (in the save, gear.worn, by the
// figure's name). One thing at a time: what they wore before comes off with a little puff. Food is eaten and leaves
// what they wear alone. (How each one puts it on: likes.js. Grandma's flower, the accordion player's, the lamb's and
// the pig's boot have points measured by hand: gifts.js `keeps`; they share the one slot with this.)
// Where the head is, is measured, not guessed: each drawing of a figure is drawn once on a little canvas and the top of
// the head is the topmost bit of paper in a narrow band where the head is (by kind, and by name for the ones whose head
// is elsewhere, checked on a contact sheet: __p.wearSheet). So it moves with every frame of their walk or their act.
// Claude's: a sock is worn upside down like a night cap, a boot like the pig's hat, a flower stuck in at a slant.
import { glued, flowerOf } from './gifts.js';
import { THINGS } from './things.js';
import { PROPS } from './people.js';

/** where to look for the top of the head: [the middle of the band, half its width], as parts of the drawing's width */
export const HEAD = {
  person: [0.5, 0.12],
  peck: [0.78, 0.12],
  graze: [0.86, 0.1],
  nibble: [0.8, 0.12],
  gulp: [0.75, 0.12]
};
/** by name: [middle, half width] of the band, or { at: [x, y] } a fixed point (parts of the drawing) */
export const HEADS = {
  tuinman: [0.27, 0.08],
  uil: [0.5, 0.15],
  drijver: [0.79, 0.04],
  vader: [0.83, 0.05],
  duivenman: [0.51, 0.05],
  peuter: [0.42, 0.1],
  zonnebader: [0.9, 0.07],
  krab: [0.5, 0.15],
  konijn: [0.62, 0.1],
  pinguin: [0.5, 0.15],
  pinguinkuiken: [0.45, 0.15],
  zeehondje: [0.8, 0.1]
};
/** how each thing is worn: its size (and at most k of the wearer's height), the point of its card on the head, how it
 *  is turned, how far into the head it goes (part of the drawing's height) */
const HOW = {
  bloem: { size: 0.3, k: 0.24, anchor: [0.5, 0.88], rot: -0.35, sink: 0.04 },
  laars: { size: 0.3, k: 0.28, anchor: [0.36, 0.14], rot: Math.PI - 0.15, sink: 0.06, D: PROPS.laars },
  sok: { size: 0.28, k: 0.3, anchor: [0.45, 0.08], rot: Math.PI - 0.12, sink: 0.06, D: THINGS.sok }
};
export const WEARABLE = new Set(Object.keys(HOW));

/** S: { gear, figures, sfx, confetti, heartGeo, typeOf(f) (its kind, likes.js), baseOf(name) } */
export function wearing(S) {
  const slots = new Map(), // f -> the glued card it wears now
    generic = new Set(), // the glued cards that are this file's (not a keeper's)
    keepers = new Map(), // name -> kinds a keeper of its own wears (gifts.js)
    mine = new Map(), // f -> kind -> glued
    heads = new Map(), // f.spec -> frame -> [x, y] or null
    restored = new Set();
  const can = f => !!f && !!S.typeOf(f) && !/^feest-/.test(f.name) && !f.kid && !!f.views && !!f.views.side && !!f.mesh;
  /** the top of f's head in drawing `frame`, in drawing units (or null) */
  function headAt(f, frame) {
    let per = heads.get(f.spec);
    if (!per) heads.set(f.spec, (per = []));
    if (per[frame] !== undefined) return per[frame];
    // (a drawing that says itself where the top of its head is, by frame; null: no head to be seen)
    if (f.spec.heads) return (per[frame] = f.spec.heads[frame] ?? null);
    if (f.spec.headAt?.[frame]) return (per[frame] = f.spec.headAt[frame]);
    const hint = HEADS[S.baseOf(f.name)] || HEAD[S.typeOf(f)] || HEAD.person;
    if (!Array.isArray(hint)) return (per[frame] = [hint.at[0] * f.w, hint.at[1] * f.h]);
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
    const a = g.getImageData(0, 0, w, h).data,
      x0 = Math.max(0, Math.floor((hint[0] - hint[1]) * w)),
      x1 = Math.min(w - 1, Math.ceil((hint[0] + hint[1]) * w)),
      solid = (x, y) => a[(y * w + x) * 4 + 3] > 120;
    let top = -1;
    for (let y = 0; y < h && top < 0; y++)
      for (let x = x0; x <= x1; x++)
        if (solid(x, y)) {
          top = y;
          break;
        }
    if (top < 0) return (per[frame] = null);
    // (the middle of what is there in the first few rows of it: the crown of the head, not one stray hair)
    let sx = 0,
      n = 0;
    for (let y = top; y < Math.min(h, top + Math.max(3, h * 0.04)); y++)
      for (let x = x0; x <= x1; x++)
        if (solid(x, y)) {
          sx += x;
          n++;
        }
    return (per[frame] = [sx / n, top]);
  }
  const atOf = (f, how) => fr => {
    const p = headAt(f, fr);
    return p && [p[0], p[1] + how.sink * f.h];
  };
  const puff = f => {
    const p = headAt(f, f.frame);
    if (p) {
      const q = f.point([p[0], p[1]]);
      S.confetti(q.x, q.y, q.z + 0.05, ['#fffdf8', '#f6efe2', '#e6dccb'], 8, undefined, 1.2);
    }
  };
  /** f wears glued card g from now on; what it wore before comes off */
  function take(f, g) {
    const old = slots.get(f);
    if (old && old !== g) {
      old.off();
      puff(f);
    }
    slots.set(f, g);
  }
  /** f puts on `kind` (`what`: a flower's { kind, v }, else the kind): true if it could */
  function put(f, kind, what, quiet = false) {
    const how = HOW[kind];
    if (!how || !can(f)) return false;
    const card = kind === 'bloem' ? flowerOf(what) : { key: 'worn|' + kind, D: how.D, v: 0 };
    if (!card || !card.D) return false;
    let per = mine.get(f);
    if (!per) mine.set(f, (per = new Map()));
    let g = per.get(kind);
    if (!g) {
      g = glued(f, atOf(f, how), Math.min(how.size, f.H * how.k), how.anchor, how.rot);
      per.set(kind, g);
      generic.add(g);
    }
    take(f, g);
    g.set(card.key, card.D, card.v);
    (S.gear.worn ||= {})[f.name] = what;
    restored.add(f);
    if (!quiet) {
      S.sfx.chime();
      const p = headAt(f, f.frame),
        q = p ? f.point(p) : { x: f.x, y: (f.y || 0) + f.H, z: f.z };
      S.confetti(q.x, q.y + 0.1, q.z + 0.1, ['#f4a6c4', '#f8dde4', '#f2c65c', '#fffdf8'], 10, S.heartGeo, 2);
    }
    return true;
  }
  return {
    can,
    put,
    take,
    keeper(name, kind) {
      if (!keepers.has(name)) keepers.set(name, new Set());
      keepers.get(name).add(kind);
    },
    /** the top of f's head now, as parts of its drawing (for a thing on its way up there) */
    head(f) {
      const p = headAt(f, f.frame);
      return p && [p[0] / f.w, p[1] / f.h];
    },
    headAt,
    /** for the contact sheet (likes.js sheet): `kind` drawn worn on f's drawing 0, in drawing units, and a dot at the
     *  head of every other drawing of f */
    sheetDraw(g, f, kind, what) {
      const how = HOW[kind],
        card = kind === 'bloem' ? flowerOf(what) : { D: how.D, v: 0 };
      for (let i = 0; i < ((f.spec && f.spec.frames) || 1); i++) {
        const q = headAt(f, i);
        if (!q) continue;
        g.fillStyle = i ? '#06c' : '#c00';
        g.fillRect(q[0] - 1.5, q[1] - 1.5, 3, 3);
      }
      const p = headAt(f, 0);
      if (!p || !card || !card.D) return;
      const hh = (Math.min(how.size, f.H * how.k) / f.H) * f.h,
        ww = (hh * card.D.w) / card.D.h;
      g.save();
      g.translate(p[0], p[1] + how.sink * f.h);
      g.rotate(-how.rot);
      g.translate(-how.anchor[0] * ww, -how.anchor[1] * hh);
      g.scale(ww / card.D.w, hh / card.D.h);
      card.D.draw(g, card.v);
      g.restore();
    },
    /** what f wears: 'bloem', 'sok', 'laars' or null */
    wears(f) {
      const w = S.gear.worn && S.gear.worn[f.name];
      return slots.has(f) && w ? (typeof w === 'object' ? 'bloem' : w) : null;
    },
    step() {
      const worn = S.gear.worn || {};
      // (after a reload, or a set built later: what they wore is put on again; a keeper's own kind is its own)
      for (const f of S.figures) {
        if (restored.has(f) || !worn[f.name] || !can(f)) continue;
        restored.add(f);
        const what = worn[f.name],
          kind = typeof what === 'object' ? 'bloem' : what;
        if (keepers.has(f.name) && keepers.get(f.name).has(kind)) continue;
        put(f, kind, what, true);
      }
      for (const [f, g] of slots) {
        // (a new game: nothing is worn any more)
        if (generic.has(g) && !worn[f.name]) {
          g.off();
          slots.delete(f);
          restored.delete(f);
          continue;
        }
        if (generic.has(g)) g.step();
      }
    }
  };
}
