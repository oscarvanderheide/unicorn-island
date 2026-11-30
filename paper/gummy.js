// The candy island's giant gummy bear (Oscar, 2026-11-29: the candy island "needs a memorable character"). A huge
// see-through gummy bear sits in a pond of lemonade, lemon slices floating round him, and next to the pond stands a bowl
// of gummy sweets in four colours.
//   his tummy   a tap: he wobbles and jiggles all over, boing, and giggles
//   a sweet     a tap on the bowl and she takes one (the next colour); a tap on him then and he gobbles it up, and turns
//               that colour: red, green, yellow, and the rainbow one makes him a rainbow bear
//   his head    a tap: he lets her climb up, and she slides down his tummy into the lemonade, splash, and hops out
import { THREE, paper, slab, blob, whiteEdge } from './kit.js';
import { E, S as SM, C, U, P, piece, ink, line, eye } from './cut.js';

const COLS = [['#E8505B', '#F59AA0', '#B8323F'], ['#5DBB63', '#A6E3A0', '#3C8E46'], ['#F2C14E', '#FBE39A', '#C9962A'], null];   // red, green, yellow, rainbow: body, shine, shade
const RAINBOW = ['#E8505B', '#F2994A', '#F2C14E', '#5DBB63', '#4FA3D8', '#9B72E8'];
const NAMES = ['rood', 'groen', 'geel', 'regenboog'];

/** a little gummy bear, cut from paper: see-through colour with a bright streak */
const gummyBit = (g, x, y, s, col, a = 0) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
  piece(g, col, U(E(0, -16, 11, 10), E(-8, -24, 4.5, 4.5), E(8, -24, 4.5, 4.5), E(0, 4, 13, 15), E(-13, -2, 4.5, 6), E(13, -2, 4.5, 6), E(-7, 18, 5.5, 5), E(7, 18, 5.5, 5)), .4);
  ink(g, 'rgba(255,255,255,.45)', E(-4, -2, 3, 8)); ink(g, 'rgba(255,255,255,.5)', E(-3, -19, 2.5, 2)); g.restore(); };
/** the bowl of gummy sweets by his pond: a mint paper bowl with a white rim, heaped with little paper gummy bears */
const BOWLCARD = { w: 240, h: 200, frames: 1, size: .78, thing: true, draw(g) {
  const B = ['#E8505B', '#5DBB63', '#F2C14E', '#4FA3D8', '#F2994A', '#9B72E8'];
  [[70, 92, -.4], [104, 74, .2], [138, 80, -.1], [172, 92, .45], [88, 104, .3], [122, 98, -.3], [156, 104, .1]].forEach(([bx, by, a], i) => gummyBit(g, bx, by, 1.15, B[i % B.length], a));
  piece(g, '#9ED9CF', SM([[18, 118], [222, 118], [206, 162], [160, 184], [80, 184], [34, 162]]));
  piece(g, '#FBF5EA', P([[12, 112], [228, 112], [226, 126], [14, 126]]), .4);
  for (let i = 0; i < 6; i++) ink(g, '#F4A6C4', E(42 + i * 31, 150 + (i % 2) * 6, 7, 7));
  piece(g, '#86C9BE', P([[92, 182], [148, 182], [160, 198], [80, 198]]), .3);
} };

/** frames: colour * 2 + (0 calm, 1 happy: mouth open, arms up) */
export const GOMBEER = { w: 300, h: 340, frames: 8, size: 3.0, draw(g, f) {
  const c = f >> 1, happy = f & 1, [body, shine, shade] = COLS[c] || ['#F2994A', '#FBD3A8', '#C9762A'];
  const fill = (build, base, lift = 1) => { if (c !== 3) { piece(g, base, build, lift); return; } piece(g, base, build, lift); g.save(); g.beginPath(); build(g); g.clip(); RAINBOW.forEach((col, i) => ink(g, col, P([[0, 30 + i * 52], [300, 30 + i * 52 - 30], [300, 30 + (i + 1) * 52 - 30], [0, 30 + (i + 1) * 52]]))); g.restore(); };
  // legs, sitting, his round feet towards us
  fill(U(E(98, 300, 44, 30), E(202, 300, 44, 30)), body); ink(g, shade, U(E(98, 304, 22, 14), E(202, 304, 22, 14)));
  // the arms: down on his tummy, or up for joy
  if (happy) { fill(U(C(78, 176, 28, 96, 26, 22), C(222, 176, 272, 96, 26, 22)), body); }
  else { fill(U(C(78, 170, 70, 240, 26, 22), C(222, 170, 230, 240, 26, 22)), body); }
  // the body, the round tummy
  fill(E(150, 222, 86, 92), body); ink(g, 'rgba(255,255,255,.25)', E(150, 238, 52, 54));
  // the head and ears
  fill(U(E(92, 62, 28, 28), E(208, 62, 28, 28)), body); ink(g, shade, U(E(92, 64, 14, 14), E(208, 64, 14, 14)));
  fill(E(150, 112, 74, 66), body);
  fill(E(150, 136, 34, 24), shine, .4);   // the snout
  ink(g, '#4A2E36', E(150, 124, 10, 7));
  if (happy) { ink(g, '#8A3D4C', gg => { gg.moveTo(166, 140); gg.arc(150, 140, 16, 0, Math.PI); gg.closePath(); }); ink(g, '#EE8FA6', E(150, 150, 8, 4)); }
  else line(g, '#8A3D4C', 3, [[136, 142], [143, 148], [150, 142], [157, 148], [164, 142]]);
  eye(g, 120, 100, 7); eye(g, 180, 100, 7);
  ink(g, 'rgba(240,120,140,.45)', E(106, 128, 12, 8)); ink(g, 'rgba(240,120,140,.45)', E(194, 128, 12, 8));
  // the gummy shine: bright streaks, as on a real gummy sweet
  ink(g, 'rgba(255,255,255,.75)', E(110, 76, 16, 7, -.5)); ink(g, 'rgba(255,255,255,.6)', E(98, 190, 10, 26, .3)); ink(g, 'rgba(255,255,255,.5)', E(120, 290, 9, 5));
} };
/** a gummy sweet she carries: one per colour */
const SWEET = { w: 70, h: 80, frames: 4, size: .3, thing: true, draw(g, f) {
  const [body, shine] = COLS[f] || ['#F2994A', '#FBD3A8'];
  piece(g, body, U(E(22, 16, 10, 10), E(48, 16, 10, 10), E(35, 30, 20, 18), E(35, 58, 22, 22), E(18, 70, 9, 8), E(52, 70, 9, 8)));
  if (f === 3) { g.save(); g.beginPath(); E(35, 58, 22, 22)(g); g.clip(); RAINBOW.forEach((c, i) => ink(g, c, P([[0, 36 + i * 8], [70, 36 + i * 8], [70, 44 + i * 8], [0, 44 + i * 8]]))); g.restore(); }
  ink(g, 'rgba(255,255,255,.6)', E(28, 50, 4, 9)); ink(g, '#4A2E36', U(E(29, 28, 2.4, 2.4), E(41, 28, 2.4, 2.4)));
} };

/** the bear in his pond at (x, z) in the set's measure (the pond's middle), the ground at height y */
export function gummyBear(S, x, y, z) {
  const { sfx, girl } = S, [ox, oz] = S.at([0, 0]), RX = 2.5, RZ = 1.5, P3 = c => paper(c);
  // the pond of lemonade, with a white rim and lemon slices floating
  const pond = blob(x, z, RX, RZ, 771, 40, .05);
  S.root.add(slab(blob(x, z, RX + .18, RZ + .14, 771, 40, .05), y + .02, .02, P3('#FBF5EA'), whiteEdge));
  S.root.add(slab(pond, y + .035, .02, P3('#F6E58A'), whiteEdge));
  const lemons = [[-1.6, .5], [1.4, .7], [1.9, -.2], [-1.0, .9]].map(([dx, dz], i) => { const g = new THREE.Group(); g.position.set(x + dx, y + .05, z + dz); g.userData.live = true; S.root.add(g);
    const rind = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, .03, 16), P3('#F2C14E')); g.add(rind); const flesh = new THREE.Mesh(new THREE.CylinderGeometry(.18, .18, .035, 16), P3('#FBF0A8')); g.add(flesh);
    for (let k = 0; k < 6; k++) { const s = new THREE.Mesh(new THREE.BoxGeometry(.16, .04, .015), P3('#F7E27A')); s.rotation.y = k * Math.PI / 6; g.add(s); } return { g, ph: i * 1.7 }; });
  for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2; S.solid({ x: x + Math.cos(a) * RX * .72, z: z + Math.sin(a) * RZ * .72, r: .7 }); } S.solid({ x, z, r: 1.2 });
  // the bear, sitting in the back half of the pond, up to his ankles in it
  const f = S.figure('gombeer', GOMBEER), [bx, bz] = S.at([x, z - .35]); f.x = bx; f.z = bz; f.floatY = f.y = y - .05; f.face = 1; f.thing = true;   // (thing: what she holds goes to his own tap, not the gift system)
  // the bowl of sweets by the pond, on her side
  // (cut from paper like him, Oscar: it was a 3D bowl of balls)
  const BOWL = [x + RX + .7, z + .7], bowl = S.figure('snoeppot', BOWLCARD); [bowl.x, bowl.z] = S.at(BOWL); bowl.floatY = bowl.y = y; bowl.face = 1;
  S.solid({ x: BOWL[0], z: BOWL[1], r: .45 });
  const sweet = S.figure('gombeersnoep', SWEET); sweet.g.visible = false; const me = {};
  let colour = 0, holding = -1, nextSweet = 1, mode = null, t = 0, jiggles = 0, eaten = 0, slides = 0, slideFrom = null, eatC = 0;
  const drop = () => { holding = -1; sweet.g.visible = false; };
  bowl.onTap = () => { if (S.playing() || mode) return; S.walkThen(S.at(BOWL)[0] + .2, S.at(BOWL)[1] + .6, () => { holding = nextSweet; nextSweet = (nextSweet + 1) % 4; S.hands.take(me, drop); sweet.setFrame(holding); sweet.g.visible = true; sfx.peep(); bowl.hopV = 1.2; }, .9); };
  const jiggle = () => { mode = 'jiggle'; t = 0; jiggles++; sfx.boing(); (sfx.giggle || sfx.peep)(); };
  const eat = () => { const c = holding; S.hands.free(me); drop(); mode = 'eat'; t = 0; eaten++; sweet.setFrame(c); sweet.g.visible = true; eatC = c; sfx.munch(); };
  f.onTap = () => { if (mode || S.playing()) return; if (holding >= 0) { S.walkThen(bx + 1.6, bz + 1.9, eat, 1.2); return; } jiggle(); };
  // his head: a tap and she climbs up and slides down his tummy into the lemonade
  const slideToy = { look: [bx, bz + .6], step(dt) { t += dt;
    const top = [bx, f.y + GOMBEER.size * .82], k1 = Math.min(1, t / .9), k2 = Math.max(0, Math.min(1, (t - 1.2) / .8));
    if (t < .9) { girl.x = slideFrom[0] + (top[0] - slideFrom[0]) * k1; girl.z = slideFrom[1] + (bz + .12 - slideFrom[1]) * k1; girl.lift = (top[1] - girl.y) * k1 + Math.sin(k1 * Math.PI) * .6; girl.poseName = 'up'; girl.view = 'front'; }
    else if (t < 1.2) { girl.poseName = 'sit'; girl.view = 'front'; }
    else { const e = k2 * k2; girl.z = bz + .12 + e * 1.5; girl.lift = (top[1] - girl.y) * (1 - e) - Math.sin(k2 * Math.PI) * .05; girl.poseName = 'sit'; f.setFrame(colour * 2 + 1);
      if (k2 >= 1 && !slideToy.splashed) { slideToy.splashed = true; sfx.splash(); S.confetti(girl.x, y + .2, girl.z, ['#F6E58A', '#FBF5EA', '#FBF0A8'], 26, undefined, 3); } }
    if (t > 2.4) { girl.lift = 0; girl.poseName = null; girl.z = bz + RZ + 1.0; girl.hopV = 3; sfx.hop(); mode = null; f.setFrame(colour * 2); S.stopPlay(); }
  } };
  const head = new THREE.Mesh(new THREE.BoxGeometry(1.4, .9, .5), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })); head.position.set(x, y + GOMBEER.size * .72, z - .1); head.userData.live = true; S.root.add(head);
  S.tap(head, () => { if (mode || S.playing()) return; if (holding >= 0) { f.onTap(); return; } S.walkThen(bx + .2, bz + RZ + 1.0, () => { if (S.playing()) return; mode = 'slide'; t = 0; slides++; slideToy.splashed = false; slideFrom = [girl.x, girl.z]; sfx.hop(); S.play(slideToy); }, 1.4); }, 'gombeerhoofd');
  const spots = { gombeer: null, snoeppot: [BOWL[0], y + .4, BOWL[1]], gombeerhoofd: [x, y + GOMBEER.size * .72, z - .1] };
  return { f, spots, state: () => ({ colour: NAMES[colour], holding, jiggles, eaten, slides, mode }), step({ dt, time }) {
    for (const l of lemons) { l.g.position.y = y + .05 + Math.sin(time * 1.4 + l.ph) * .012; l.g.rotation.y += dt * .1; }
    if (holding >= 0) { const h = S.hand(); sweet.x = h.x; sweet.z = h.z + .05; sweet.floatY = sweet.y = h.y - .05; }
    if (mode === 'jiggle') { t += dt; const k = Math.max(0, 1 - t / 1.4); f.g.scale.set(1 + Math.sin(t * 22) * .07 * k, 1 - Math.sin(t * 22) * .07 * k, 1); f.setFrame(colour * 2 + (t < 1 ? 1 : 0)); if (t > 1.4) { mode = null; f.g.scale.set(1, 1, 1); } }
    else if (mode === 'eat') { t += dt; const k = Math.min(1, t / .6), h = S.hand(), mouth = [f.x, f.y + GOMBEER.size * .62, f.z + .2];
      sweet.x = h.x + (mouth[0] - h.x) * k; sweet.z = h.z + (mouth[2] - h.z) * k; sweet.floatY = sweet.y = h.y + (mouth[1] - h.y) * k + Math.sin(k * Math.PI) * .5;
      if (t > .6 && sweet.g.visible) { sweet.g.visible = false; colour = eatC; f.setFrame(colour * 2 + 1); sfx.chime(); S.confetti(f.x, f.y + GOMBEER.size * .5, f.z + .3, colour === 3 ? RAINBOW : [COLS[colour][0], COLS[colour][1], '#FBF5EA'], 26, S.starGeo, 3); f.hopV = 1.5; }
      if (t > .6) { const k2 = Math.max(0, 1 - (t - .6) / 1.2); f.g.scale.set(1 + Math.sin(t * 20) * .06 * k2, 1 - Math.sin(t * 20) * .06 * k2, 1); }
      if (t > 1.9) { mode = null; f.setFrame(colour * 2); f.g.scale.set(1, 1, 1); } }
  } };
}
