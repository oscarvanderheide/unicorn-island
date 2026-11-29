// Her tools: things of the adventure that are hers for good once she has them (the stage keeps which: S.gear).
//   snorkel   flippers and a snorkel. With them, light water (a pond, the pool under the waterfall) can be walked into,
//             and she swims: up to her shoulders in it, the mask on, slower. The dark sea stays shut
//   (the hookshot is gone, 2026-11-29: the gap in the beach bridge is leapt by the baby unicorn, leapGap)
// A tool is given in a moment of its own (give): it flies up from where it was, she holds it over her head, stars.
// The cards are drawn here; the stage wears the mask on her (paper.js), the sets say where each tool is found and used.
import { THREE, paper } from './kit.js';
import { P, C, piece, ink, line } from './cut.js';
import { FIGS } from './figures.js';
import { bubbleOver } from './bubble.js';

export const SNORKEL = { w: 120, h: 150, frames: 1, size: .72, thing: true, draw(g) {
  piece(g, '#f2b56b', C(92, 100, 92, 34, 6.5)); piece(g, '#f2b56b', C(92, 100, 74, 108, 6)); piece(g, '#e98f8f', C(92, 34, 92, 22, 8.5), .5);            // the tube, its bend to her mouth, its red top
  piece(g, '#5f9fae', P([[16, 62], [26, 52], [74, 52], [84, 62], [84, 84], [74, 94], [26, 94], [16, 84]]));                                              // the mask
  piece(g, '#cfeaf0', P([[24, 64], [30, 59], [70, 59], [76, 64], [76, 82], [70, 87], [30, 87], [24, 82]]), .4);
  ink(g, '#ffffff', P([[30, 64], [44, 62], [36, 72]]));
} };
export const FLIPPERS = { w: 150, h: 90, frames: 1, size: .26, thing: true, draw(g) {
  for (const [x, c] of [[40, '#9ed9cf'], [104, '#7fbcc0']]) { piece(g, c, P([[x - 8, 14], [x + 8, 14], [x + 26, 70], [x + 10, 78], [x, 70], [x - 10, 78], [x - 26, 70]])); line(g, '#5f9fae', 2.4, [[x, 28], [x, 66]]); }
} };
/** The moment a tool becomes hers. Made while the set is built (a card cannot be made later): gift(S, name, spec) gives
 *  back give(from, done). `from`: [x, y, z] in the world, where it comes up from. It flies up and over to her, she holds
 *  it over her head, stars; `done` when it is over. She is busy meanwhile (a toy of its own). */
export function gift(S, name, spec) {
  const { girl, sfx } = S, f = S.figure(name, spec); f.g.visible = false;
  return (from, done) => {
    let t = 0, rang = false; f.g.visible = true; f.x = from[0]; f.z = from[2]; f.floatY = f.y = from[1];
    const toy = { look: [girl.x, girl.z], step(dt) {
      t += dt; const top = S.head(), k = Math.min(1, t / .9), e = k * k * (3 - 2 * k);
      f.x = from[0] + (top.x - from[0]) * e; f.z = from[2] + (top.z + .05 - from[2]) * e; f.floatY = f.y = from[1] + (top.y + .14 - from[1]) * e + Math.sin(k * Math.PI) * 1.1;
      girl.view = 'front'; girl.poseName = k > .7 ? 'up' : null;
      if (!rang && k >= 1) { rang = true; sfx.chime(); S.confetti(top.x, top.y + .5, top.z, ['#f2a7c0', '#b9a3e8', '#9fd8d0', '#eac15a'], 22, S.starGeo, 2.8); }
      if (t > 2.7) { f.g.visible = false; girl.poseName = null; S.stopPlay(); if (done) done(); }
    } };
    S.play(toy);
  };
}

/** A gap in a bridge that runs north-south: the planks are gone between z0 and z1 (the set's measure; `x` the bridge's
 *  middle, `deck` its height). Red and white tape is tied across each lip. Too far to step over, but not for her baby
 *  unicorn (Oscar, 2026-11-29, the story without the hookshot): a tap on the tape and she climbs on, the baby crouches
 *  and leaps over in a big arc with her on its back, lands with a thud, and she slides off. Both ways, every time. Before
 *  the egg has hatched she looks at the gap and thinks of the baby (a bubble): that is who will get her over.
 *  (`mend(planks)` lays the planks for the tests' walk-everywhere check.) */
export function leapGap(S, x, z0, z1, deck, planks) {
  const { girl, uni, sfx } = S, [wx, wa] = S.at([x, z0]), wb = S.at([x, z1])[1], mid = (wa + wb) / 2;
  const wall = S.wall(x, (z0 + z1) / 2, .95, (z1 - z0) / 2 - .05), tape = new THREE.Group(); S.root.add(tape);
  for (const z of [z0 - .12, z1 + .12]) {
    for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.05, .06, .9, 7), paper('#8d6a48')); p.position.set(x + s * .78, deck + .4, z); p.castShadow = true; tape.add(p); }
    { const hit = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.1, .7), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })); hit.position.set(x, deck + .55, z); hit.userData.live = true; tape.add(hit); }   // (a finger's worth round the thin tape: an invisible box to tap)
    for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.26, .07, .012), paper(i % 2 ? '#fbf5ea' : '#d9534f')); m.position.set(x - .65 + i * .26, deck + .7 - Math.sin((i + .5) / 6 * Math.PI) * .06, z); m.castShadow = true; tape.add(m); }
  }
  const think = bubbleOver(S, 'gedachte-baby-kloof', { w: FIGS.baby.w, h: FIGS.baby.h, draw: g => FIGS.baby.draw(g, 0), frames: 1, size: .5 }, 0, 1.1);
  let mode = null, t = 0, from = 0, to = 0, dir = 1, crossings = 0, wishes = 0, mended = false;
  const seat = () => (uni.spec && uni.spec.seat) || [.44, .46, .36, .12];
  const put = (z, up, k) => {   // the baby at z, `up` above the deck; she on its back (k: how far she has climbed on)
    const [sSide, , , sAlong] = seat(); uni.busy = true; uni.walking = false; uni.view = 'side'; uni.face = dir; uni.x = wx; uni.z = z; uni.lift = up;
    girl.view = 'side'; girl.face = dir; girl.poseName = k > .5 ? 'ride' : 'up'; girl.x = wx + dir * sAlong * k; girl.z = z - .06; girl.lift = (sSide + up) * k + Math.sin(k * Math.PI) * .35;
  };
  const toy = { look: [wx, mid], step(dt) {
    t += dt;
    if (mode === 'on') { const k = Math.min(1, t / .45); put(from, 0, k); if (k >= 1) { mode = 'crouch'; t = 0; } return; }
    if (mode === 'crouch') { const k = Math.min(1, t / .35); put(from, -.06 * Math.sin(k * Math.PI), 1); if (k >= 1) { mode = 'leap'; t = 0; sfx.neigh(); sfx.swish(2); } return; }
    if (mode === 'leap') { const k = Math.min(1, t / 1.0), e = k < .5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k);
      put(from + (to - from) * e, Math.sin(k * Math.PI) * 1.35, 1); if (k >= 1) { mode = 'land'; t = 0; sfx.thud(); S.confetti(wx, deck + .3, to, ['#f4a6c4', '#fbf5ea', '#f2c65c'], 12, S.starGeo, 2); } return; }
    if (mode === 'land') { const k = Math.min(1, t / .3); put(to, -.07 * Math.sin(k * Math.PI), 1);
      if (k >= 1) { crossings++; mode = null; girl.x = wx - dir * .55; girl.z = to + dir * .15; girl.lift = 0; girl.poseName = null; uni.lift = 0; uni.busy = false; girl.hopV = 2.2; sfx.hop(); S.stopPlay(); } }
  } };
  const tap = () => {
    if (S.playing() || mended) return;
    const side = girl.z < mid ? 0 : 1, lip = side ? wb + .7 : wa - .7;
    if (S.quest.stage !== 'baby' || uni.away) { wishes++; S.walkThen(wx, lip, () => { girl.face = 1; think.show(2.8, girl); }, 1.4); return; }   // (no baby yet: she thinks of who will get her over)
    S.walkThen(wx, lip, () => { if (S.playing()) return; from = lip; to = side ? wa - .75 : wb + .75; dir = side ? -1 : 1; mode = 'on'; t = 0; S.play(toy); sfx.hop(); }, 1.4);
  };
  S.tap(tape, tap);
  return { toy, tap, mend() { mended = true; wall[2] = 0; if (planks) planks.visible = true; }, state: () => ({ crossings, wishes, wishing: think.on(), mended, busy: !!mode }), step({ dt }) { think.step(dt); } };
}
