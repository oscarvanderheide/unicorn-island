// The witch's shrinking potion (Oscar, 2026-11-28: "to get to meadow i also want to change whats blocking the bridge.
// something more creative, and the witch has some funny potion to help. for the potion im ok wiht 3 items but one of them
// needs to be a mushroom (red with white dots) that we can find in the forest. also something we can only find in the
// treehouse"; then "giant pumpkin sounds fun"). Her growing potion went wrong overnight: a pumpkin as big as a house is
// stuck on the bridge to the meadow (pumpkin.js). Small things make things small, so her shrinking potion wants:
//   the mushroom   red with white dots: the boar piglets in the forest root it up (a tap on them)
//   the acorn      the tiniest one, from the squirrel's store up in the treehouse (a tap: the squirrel picks it out for her)
//   the button     grandma's smallest, from her knitting basket on the square (a tap on grandma)
// None of them turns up before the witch has asked for it (Oscar, 2026-11-29: "the things to find for the witch should not
// be findable before we have encountered the witch"; the mushroom lay in the forest's clearing, where the paths meet, and
// was found on the way out of the egg's cave before she was ever met). She asks for them one by one in thought bubbles,
// each thing beside who has it (WISH). Each one, once found, flies into her row beside the coins (paper.js `bits`); the
// witch takes them all at once.
// Three cards cut like the rest (STYLE.md), and the three places that give them.
import { THREE, paper } from './kit.js';
import { E, S as SM, C, U, P, piece, ink, line } from './cut.js';
import { ANIMALS } from './animals.js';
import { PEOPLE } from './people.js';

/** a red mushroom with white dots: a round cap over a short pale stem */
function drawPaddenstoel(g) {
  piece(g, '#F4E9D6', SM([[34, 54], [56, 54], [60, 92], [52, 98], [38, 98], [30, 92]]));
  ink(g, '#E3D3B8', SM([[36, 58], [44, 58], [42, 94], [36, 92]]));
  piece(g, '#E8524F', SM([[6, 58], [12, 34], [28, 16], [45, 10], [62, 16], [78, 34], [84, 58], [64, 64], [45, 66], [26, 64]]));
  ink(g, '#C8403F', SM([[8, 58], [26, 62], [45, 64], [64, 62], [82, 58], [80, 52], [45, 58], [10, 52]]));
  for (const [x, y, r] of [[30, 30, 6], [52, 22, 5], [64, 40, 7], [42, 44, 5.5], [20, 48, 4.5], [72, 54, 3.6]]) ink(g, '#FFF8EE', E(x, y, r, r * .9));
  ink(g, 'rgba(255,255,255,.35)', E(26, 24, 7, 3.6, -.6));
}
/** the tiniest acorn: a smooth brown nut in a little bumpy cup, with a stalk */
function drawEikel(g) {
  piece(g, '#B9874F', SM([[12, 30], [14, 46], [25, 58], [36, 46], [38, 30]]));
  ink(g, '#D2A266', E(19, 40, 3.6, 8, .2));
  piece(g, '#7A5636', SM([[8, 30], [10, 20], [25, 14], [40, 20], [42, 30], [25, 34]]));
  for (const [x, y] of [[14, 24], [21, 21], [29, 21], [36, 25], [18, 29], [26, 28], [33, 29]]) ink(g, '#5E4128', E(x, y, 2.2, 1.8));
  piece(g, '#6A4A2E', C(25, 16, 28, 6, 2.6));
}
/** grandma's smallest button: round and pink, four holes, a thread through them */
function drawKnoop(g) {
  piece(g, '#F08FB2', E(30, 30, 22, 22));
  ink(g, '#D9709A', E(30, 30, 16, 16)); ink(g, '#F6A9C4', E(30, 30, 14, 14));
  for (const [x, y] of [[25, 25], [35, 25], [25, 35], [35, 35]]) ink(g, '#8A3D5C', E(x, y, 2.6, 2.6));
  line(g, '#FBF5EA', 2, [[25, 25], [35, 35]]); line(g, '#FBF5EA', 2, [[35, 25], [25, 35]]);
  ink(g, 'rgba(255,255,255,.45)', E(22, 18, 5, 2.6, -.6));
}
export const BITS = {
  paddenstoel: { w: 90, h: 104, draw: drawPaddenstoel, frames: 1, size: .32, thing: true },
  eikel: { w: 50, h: 64, draw: drawEikel, frames: 1, size: .16, thing: true },
  knoop: { w: 60, h: 60, draw: drawKnoop, frames: 1, size: .14, thing: true },
};
/** the witch's wishes, for her thought bubbles: each thing beside who has it */
export const WISH = {
  paddenstoel: wishOf(BITS.paddenstoel, ANIMALS.zwijn, 3),
  eikel: wishOf(BITS.eikel, ANIMALS.grijzeEekhoorn, 3),
  knoop: wishOf(BITS.knoop, PEOPLE.oma, 0, 1.1),
};

/** what goes in a thought bubble when the witch asks for a thing: the thing, big, and beside it, smaller, who has it (the
 *  piglet rooting, the squirrel with its acorn, grandma knitting), so a child who cannot read knows where to look */
function wishOf(thing, who, frame, k = 1) {
  const W = 236, H = 172;
  return { w: W, h: H, frames: 1, size: 1, draw(g) {
    const s1 = Math.min(112 / thing.w, 140 / thing.h); g.save(); g.translate(4, H - 16 - thing.h * s1); g.scale(s1, s1); thing.draw(g, 0); g.restore();
    const s2 = Math.min(116 / who.w, (H - 8) / who.h) * k; g.save(); g.translate(W - who.w * s2, H - 4 - who.h * s2); g.scale(s2, s2); who.draw(g, frame); g.restore();
  } };
}

/** the red mushroom: the boar piglets root it up (`pigs`: critters.js boars). Once the witch wants it, a tap on a piglet and
 *  she walks over; all three root with their snouts in the earth, the earth flies, and pop! up comes the red mushroom with
 *  white dots; it stands a moment and flies to her row. Before that a tap on them is their own squeal and run. One a round */
export function mushroom(S, pigs) {
  const { girl, sfx } = S, f = S.figure('paddenstoel', BITS.paddenstoel), lead = pigs.f; f.g.visible = false; f.thing = true; f.g.scale.setScalar(1.7);
  const own = lead.onTap; let t = -1, dug = 0;
  const dig = () => {
    if (t >= 0 || S.playing()) return;
    if (!S.bits.wants('paddenstoel')) { if (own) own(); return; }
    S.walkThen(lead.x + 1.35, lead.z + .45, () => { if (!S.bits.wants('paddenstoel')) return; girl.face = -1; t = 0; sfx.oink(); }, 1.0);
  };
  for (const p of pigs.figs) { p.onTap = dig; const act = p.act; p.act = tick => { if (t >= 0 && t < 1.9) { p.setFrame(3); p.tilt = Math.sin(tick * 1.3 + p.x * 3) * .06; } else act(tick); }; }
  return { f, state: () => ({ here: f.g.visible, dug, digging: t >= 0 }), step({ dt }) {
    if (t < 0) { f.g.visible = false; return; }
    t += dt;
    for (const p of pigs.figs) if (t < 1.9) p.face = 1;   // (snouts to the spot, by her)
    const nx = lead.x + .62, nz = lead.z + .12;
    if (t < 1.9 && Math.floor(t * 3.5) !== Math.floor((t - dt) * 3.5)) { S.confetti(nx, (lead.y || 0) + .12, nz, ['#8d6a48', '#a98f6f', '#7a5a3e'], 5, undefined, 1.4); sfx.rustle(); }
    if (t >= 1.9 && t - dt < 1.9) { f.x = nx; f.z = nz; f.y = S.heightAt(nx, nz) ?? 0; f.g.visible = true; f.hopV = 3.4; sfx.boing ? sfx.boing() : sfx.hop(); sfx.oink(); for (const p of pigs.figs) p.hopV = 2.2; S.confetti(nx, f.y + .3, nz, ['#e8524f', '#fff8ee', '#8d6a48'], 12, S.starGeo, 2); }
    if (t >= 3.1) { t = -1; dug++; f.g.visible = false; S.bits.add('paddenstoel', f.x, (f.y || 0) + .5, f.z); }
  } };
}

/** the squirrel's store in the treehouse: a little wooden crate of acorns in a corner, the squirrel sitting on its edge.
 *  A tap (once the witch wants it): the squirrel rummages, holds up the tiniest acorn, and it flies to her row */
export function acornStore(S, x, z, squirrelSpec) {
  const { girl, sfx } = S, g = new THREE.Group(); g.position.set(x, 0, z); S.root.add(g);
  const wood = paper('#a97a4e'), wood2 = paper('#8d6a48');
  const add = (w, h, d, m, px, py, pz) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(px, py, pz); b.castShadow = b.receiveShadow = true; g.add(b); return b; };
  add(.62, .06, .42, wood2, 0, .03, 0); add(.62, .26, .04, wood, 0, .16, .19); add(.62, .26, .04, wood, 0, .16, -.19); add(.04, .26, .42, wood, -.29, .16, 0); add(.04, .26, .42, wood, .29, .16, 0);
  const nut = paper('#b9874f'), cap = paper('#7a5636');
  for (let i = 0; i < 9; i++) { const a = new THREE.Group(); a.position.set(-.2 + (i % 3) * .2 + (i > 5 ? .05 : 0), .26 + Math.floor(i / 3) * .03, -.1 + Math.floor(i / 3) * .1); const n = new THREE.Mesh(new THREE.SphereGeometry(.055, 8, 6), nut); n.scale.y = 1.25; a.add(n); const c = new THREE.Mesh(new THREE.SphereGeometry(.058, 8, 5, 0, 6.283, 0, 1.4), cap); c.position.y = .03; a.add(c); g.add(a); }
  S.glue(g); S.solid({ x, z, r: .4 });
  const sq = S.figure('eekhoorn-huis', squirrelSpec); [sq.x, sq.z] = S.at([x + .36, z + .05]); sq.floatY = sq.y = .2; sq.face = -1;
  let busy = -1, given = 0;
  const ask = () => {
    if (S.playing() || busy >= 0) return;
    if (!S.bits.wants('eikel')) { sq.hopV = 1.8; sfx.peep(); return; }
    const [wx, wz] = S.at([x, z]); S.walkThen(wx - .7, wz + .6, () => { girl.face = 1; busy = 0; sfx.rustle(); }, .9);
  };
  S.tap(g, ask, 'voorraad'); sq.onTap = ask;
  return { state: () => ({ given, busy: busy >= 0 }), step({ dt }) {
    if (busy < 0) { sq.tilt = 0; return; } busy += dt;
    sq.tilt = busy < 1.2 ? Math.sin(busy * 22) * .12 : 0;   // rummaging in the acorns
    if (busy >= 1.2 && busy - dt < 1.2) { sq.hopV = 2.6; sfx.hello(); }
    if (busy >= 1.7) { busy = -1; given++; S.bits.add('eikel', sq.x, (sq.y || 0) + .6, sq.z); }
  } };
}

/** grandma gives her smallest button: wraps grandma's tap (folk.js). Once the witch wants it, a tap on her and she holds one
 *  up out of her knitting basket, and it flies to her row */
export function buttonFrom(S, oma) {
  const own = oma.f.onTap; let t = -1;
  oma.f.onTap = () => {
    if (t >= 0) return;
    if (!S.bits.wants('knoop')) { if (own) own(); return; }
    S.walkThen(oma.f.x - .9, oma.f.z + .5, () => { S.girl.face = 1; t = 0; S.sfx.rustle(); }, 1.0);
  };
  return { step({ dt }) { if (t < 0) return; t += dt; if (t > .5 && t - dt <= .5) { oma.f.hopV = 1.6; S.sfx.hello(); } if (t > 1.3) { t = -1; S.bits.add('knoop', oma.f.x, (oma.f.y || 0) + 1.0, oma.f.z); } } };
}
