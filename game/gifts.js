// Every gift its own answer (Oscar, 2026-12-03: "yeah that sounds great ... make sure the objects dont glitch into the
// characters in a weird way or in things like walls or trees"). Whatever she holds she can give to whoever she taps; most
// just hop and munch (paper.js `give`). Some keep what she gave them, and wear it from then on:
//   grandma on her bench    a flower: she tucks it into her hair (the very flower she picked)
//   the pig in the farm     a boot: he wears it upside down on his head, as a hat
//   the lamb on the meadow  a flower: on her head, between her ears
// What is worn is a little card glued onto the wearer's own card, at a point of the wearer's drawing for each of its
// drawings (measured on a sheet with a grid). It is part of the wearer's card, in front of it by a hair: it moves, hops
// and turns with the wearer and cannot stick into a wall, a tree or anybody else. It is kept in the save (gear.worn).
// The answers that are a little act and not a thing to keep live with their animals: the dog's sock (dog.js), the
// fisherman's boot (folk.js), the giant's bun (giant.js).
import { THREE, paperBump, PAPER } from './kit.js';
import { cutout } from './cut.js';
import { holdOf } from './cardfield.js';

const mats = new Map();
/** a paper card's material for drawing D ({ w, h, draw(g, v) }) variant v, made once */
export function matOf(key, D, v = 0) {
  if (!mats.has(key)) {
    const t = new THREE.CanvasTexture(cutout(D.w, D.h, g => D.draw(g, v), PAPER, 1.4));
    t.colorSpace = THREE.SRGBColorSpace;
    mats.set(
      key,
      new THREE.MeshStandardMaterial({
        map: t,
        alphaTest: 0.5,
        side: THREE.DoubleSide,
        roughness: 0.9,
        bumpMap: paperBump,
        bumpScale: 0.6
      })
    );
  }
  return mats.get(key);
}

/** a card glued onto figure f's own card. `at(frame)` gives the point of f's drawing (drawing units) it is glued at, or
 *  null where it is not shown in that drawing; it stands `size` tall, its point `anchor` ([0..1, 0..1] of the card, from
 *  the top left) on that point, turned `rot`. Gives back { set(key, D, v), off(), step() } */
export function glued(f, at, size, anchor = [0.5, 1], rot = 0, front = 0.012) {
  let mesh = null,
    D = null,
    own = null; // (a material of its own, for a wearer cut at the water: the shared one stays whole)
  const me = {
    set(key, d, v = 0) {
      me.off();
      D = d;
      const w = (size * d.w) / d.h,
        geo = new THREE.PlaneGeometry(w, size);
      geo.translate(w * (0.5 - anchor[0]), size * (anchor[1] - 0.5), 0);
      mesh = new THREE.Mesh(geo, matOf(key, d, v));
      mesh.rotation.z = rot;
      mesh.castShadow = true;
      f.mesh.add(mesh);
      me.step();
    },
    off() {
      if (!mesh) return;
      f.mesh.remove(mesh);
      mesh.geometry.dispose();
      if (own) own.dispose();
      own = null;
      mesh = null;
    },
    on: () => !!mesh,
    step() {
      if (!mesh) return;
      const p = f.view === 'side' ? at(f.frame) : null;
      mesh.visible = !!p && f.g.visible;
      if (!p) return;
      // (a swimmer's card is cut off at the water: what it wears is cut there too)
      const cut = f.mat && f.mat.clippingPlanes;
      if (cut && cut.length && !own) mesh.material = own = mesh.material.clone();
      if (own) own.clippingPlanes = cut && cut.length ? cut : null;
      // (in front of the wearer's card by a hair: the figure's card is at 0, and her drawing faces +z)
      mesh.position.set((p[0] / f.w - 0.5) * f.W, (1 - p[1] / f.h) * f.H, front);
    }
  };
  return me;
}

/** the flower she gave, kept: `gave` is { kind, v } of the flower card (props.js bouquet) */
export const flowerOf = gave => {
  const D = gave && holdOf(gave.kind);
  return D ? { key: 'bloem|' + gave.kind + '|' + (gave.v || 0), D, v: gave.v || 0 } : null;
};

/** One wearer: `name` (its key in the save), what it keeps (`kind`: what she gives, as `give` names it), how it shows.
 *  o: { at(frame), size, anchor, rot, D (the drawing, for things that are not flowers), done(f) (its own little act) } */
export function keeps(S, f, name, kind, o) {
  const g = glued(f, o.at, o.size, o.anchor, o.rot);
  // (one thing worn at a time: what they wore before comes off, wear.js; and what they wear that is not this kind is
  // worn by wear.js, after a reload too)
  if (S.keeper) S.keeper(name, kind);
  const put = what => {
    if (kind === 'bloem') {
      const fl = flowerOf(what);
      if (!fl) return false;
      g.set(fl.key, fl.D, fl.v);
    } else if (what === kind) g.set(name + '|' + kind, o.D, 0);
    else return false;
    if (S.wornSlot) S.wornSlot(f, g);
    return true;
  };
  let restored = false;
  const prev = f.onGift;
  // (says true when it answered the gift itself: then nobody else does, paper.js give)
  f.onGift = k => {
    const own = prev ? prev(k) : false;
    if (k !== kind) return own;
    const what = kind === 'bloem' ? S.shared.gave : kind;
    if (!put(what)) return own;
    (S.gear.worn ||= {})[name] = what;
    S.sfx.chime();
    S.confetti(
      f.x,
      (f.y || 0) + f.H * 0.9,
      f.z + 0.1,
      ['#f4a6c4', '#f8dde4', '#f2c65c', '#fffdf8'],
      12,
      S.heartGeo,
      2.2
    );
    if (o.done) o.done(f);
    return true;
  };
  return {
    worn: () => g.on(),
    step() {
      // (after a reload: what was given before is worn again, once the save is in)
      if (!restored && S.gear.worn && S.gear.worn[name]) {
        restored = put(S.gear.worn[name]);
        if (!restored) restored = true;
      }
      g.step();
    }
  };
}
