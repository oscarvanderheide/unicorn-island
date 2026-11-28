// The castle stair's puzzle rooms (Oscar: "the puzzles are cramped. we should have like separate puzzle rooms and we get
// rewarded a key that we drag to the gate then"). Each landing of the stair (set-kasteeltrap.js) has a door in the wall to a
// little room of its own; the puzzle there gives the key to the gate at that landing. Toddler-sized: no fail, no timer.
//   1 the paintings   three portraits hang crooked; a tap turns one a quarter. All three straight: they smile, and a key
//                     falls out from behind the middle one and flies to her hands
//   2 the kitten      the castle kitten hides behind the vase, the chest or the plant, its tail peeking out. Found three
//                     times, it comes out with the key in its mouth
//   3 the shape box   a star, a heart and a moon lie about; a box on a table has the same three holes. She carries each to
//                     the box and it drops in; all three in, the box's lid pops open and out comes the key
// The key: she holds it up, then carries it (castlekey.js) out over the front of the room, back onto the stair.
// Her unicorn stays at the bottom of the stair meanwhile (these rooms are small, and it would stand in front of everything).
import { THREE, paper, slab, card, PAPER } from './kit.js';
import { roomShell, roomShot } from './rooms.js';
import { cutout, FIGS } from './figures.js';
import { ANIMALS2 } from './animals2.js';
import { CARDS3 } from './cards3.js';
import { keyCard, carriedKey, KEYCOL } from './castlekey.js';

const W = 6.0, D = 3.6, H = 3.2;
const GOLD = '#e3b04b', GOLD2 = '#c9a46a';
const tex = spec => { const t = new THREE.CanvasTexture(cutout(spec.w, spec.h, c => spec.draw(c, 0), PAPER, 1)); t.colorSpace = THREE.SRGBColorSpace; return t; };
const SHAPES = {
  ster: r => Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; return [Math.cos(a) * q, -Math.sin(a) * q]; }),
  hart: r => Array.from({ length: 28 }, (_, i) => { const a = i / 28 * Math.PI * 2; return [r * .06 * 16 * Math.sin(a) ** 3, r * .06 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) + r * .1]; }),
  maan: r => { const out = []; for (let i = 0; i <= 16; i++) { const a = Math.PI * .25 + i / 16 * Math.PI * 1.5; out.push([Math.cos(a) * r, Math.sin(a) * r]); } for (let i = 16; i >= 0; i--) { const a = Math.PI * .4 + i / 16 * Math.PI * 1.2; out.push([Math.cos(a) * r * .72 - r * .32, Math.sin(a) * r * .72]); } return out; },
};
const SHAPECOL = { ster: '#f4a6c4', hart: '#e8505b', maan: '#f2c65c' }, KINDS = ['ster', 'hart', 'maan'];
const LOOK = {
  1: { wall: '#cfe0d2', side: '#bcd2c0', floor: '#e6dccf', rug: '#9a5fb0' },
  2: { wall: '#f1dcc8', side: '#e3c9b1', floor: '#e2d6c6', rug: '#5f86b0' },
  3: { wall: '#dcd3ee', side: '#c8bde3', floor: '#e6ddd2', rug: '#e98f8f' },
};

function room(k) {
  return {
    name: 'kasteelpuzzel' + k,
    build(S) {
      const { girl, uni, sfx } = S, root = S.root, had = n => S.coins.had(n), mark = n => S.coins.had(n, true), name = 'kasteelpuzzel' + k, L = LOOK[k];
      const { put, box, rect, P } = roomShell(S, { W, D, H, floor: L.floor, wall: L.wall, side: L.side, dark: '#2e2635', skirt: GOLD2, windows: [[-2.1, 2.2, .6, .8], [2.1, 2.2, .6, .8]], sky: ['#bfe3ea', '#cbd3ef', '#e8c6d8'][k - 1], frame: GOLD2, door: 'puzzel' + k, mat: '#d9534f',
        arrive: () => { girl.lift = 0; girl.poseName = null; } });
      root.add(slab(rect(-1.4, -.5, 1.4, .9), .012, .01, P(L.rug), P('#fbf5ea')));
      const light = S.lamp(0, '#ffd7a0', 7, 1.3); light.position.set(0, 2.6, .4);
      const here = () => S.where() === name, local = () => { const [ox, oz] = S.at([0, 0]); return [girl.x - ox, girl.z - oz]; };
      const carried = carriedKey(S, name);
      // the reward: the key flies from `from` (the room's measure) to her hands, she holds it up high, a fanfare
      const KEYN = 'sleutel-' + k, solvedKey = 'puzzel-' + k;
      const flyKey = keyCard(KEYCOL[k]); flyKey.visible = false; flyKey.scale.setScalar(1.4); root.add(flyKey);
      let reward = -1, rewardFrom = null;
      const giveKey = from => { if (had(KEYN) || reward >= 0) return; reward = 0; rewardFrom = from; flyKey.visible = true; sfx.chime(); S.coins.reward(solvedKey, ...S.at([from[0], from[2]]).flatMap((v, j) => j ? [from[1], v] : [v])); };
      const stepReward = dt => { if (reward < 0) return; reward += dt; const t = Math.min(1, reward / 1.3), e = t * t * (3 - 2 * t), h = S.head(), [ox, oz] = S.at([0, 0]);
        flyKey.position.set(rewardFrom[0] + (h.x - ox - rewardFrom[0]) * e, rewardFrom[1] + (h.y + .35 - rewardFrom[1]) * e + Math.sin(t * Math.PI) * .7, rewardFrom[2] + (h.z - oz + .05 - rewardFrom[2]) * e); flyKey.rotation.set(0, 0, reward * 6 * (1 - t));
        if (t >= 1) { girl.poseName = 'up'; girl.view = 'front'; if (reward - dt < 1.3) { sfx.song('fanfare', 'trumpet'); girl.hopV = 2.6; S.confetti(girl.x, girl.y + 1.6, girl.z, [KEYCOL[k], '#fbf5ea', '#f2c65c'], 18, S.starGeo, 2.2); } }
        if (reward > 3.0) { reward = -1; flyKey.visible = false; mark(KEYN); girl.poseName = null; } };
      const busy = () => S.playing() || reward >= 0;
      let puzzle = null;

      /* ---------------- 1: the crooked paintings ---------------- */
      if (k === 1) {
        const PICS = [FIGS.grown, ANIMALS2.draakje, ANIMALS2.pauw], PX = [-1.5, 0, 1.5];
        const paints = PICS.map((spec, i) => { const outer = new THREE.Group(); put(outer, PX[i], 1.75, -D / 2 + .1); const g = new THREE.Group(); g.userData.live = true; outer.add(g);
          g.add(card([[-.46, -.46], [.46, -.46], [.46, .46], [-.46, .46]], .05, P(GOLD2), P(GOLD2), [[[-.37, -.37], [-.37, .37], [.37, .37], [.37, -.37]]]));
          const s = Math.min(.7 / spec.w, .7 / spec.h), pic = new THREE.Mesh(new THREE.PlaneGeometry(spec.w * s, spec.h * s), new THREE.MeshStandardMaterial({ map: tex(spec), alphaTest: .5, roughness: .95 }));
          const bg = new THREE.Mesh(new THREE.PlaneGeometry(.74, .74), P(['#cfe8ee', '#f6e3c8', '#e2f0d8'][i])); bg.position.z = .01; g.add(bg); pic.position.z = .02; g.add(pic);
          const q = { g, q: [1, 2, 3][i], rot: [1, 2, 3][i] }; g.rotation.z = -q.rot * Math.PI / 2;
          S.tap(g, () => { if (done() || busy()) return; S.walkThen(...S.at([PX[i], -D / 2 + 1.1]), () => { }, 3); q.q++; sfx.click(); }, 'puzzel-schilderij' + i); return q; });
        let solved = false; const done = () => solved || had(KEYN);
        puzzle = { state: () => ({ paints: paints.map(q => ((q.q % 4) + 4) % 4), solved }), reset() { solved = false; paints.forEach((q, i) => { q.q = q.rot = [1, 2, 3][i]; }); }, step(dt) {
          if ((had(KEYN) || had('poort-1')) && !solved) { solved = true; for (const q of paints) q.q = q.rot = 4; }
          for (const q of paints) { q.rot += (q.q - q.rot) * Math.min(1, dt * 8); q.g.rotation.z = -q.rot * Math.PI / 2; }
          if (!solved && paints.every(q => q.q % 4 === 0) && paints.every(q => Math.abs(q.rot - q.q) < .02)) { solved = true; sfx.hello(); S.confetti(...S.at([0, -D / 2 + .3]).flatMap((v, j) => j ? [1.75, v] : [v]), ['#f2c65c', '#fbf5ea'], 14, S.starGeo, 1.8); setTimeout(() => giveKey([0, 1.5, -D / 2 + .2]), 700); } } };
      }

      /* ---------------- 2: the kitten hiding ---------------- */
      if (k === 2) {
        const HX = [-1.7, 0, 1.7], HIDES = ['vaas', 'kist', 'plant'], HZ = -D / 2 + .75;
        const hideG = HIDES.map((kind, i) => { const g = new THREE.Group(); g.position.set(HX[i], 0, HZ); g.userData.live = true; root.add(g);
          if (kind === 'vaas') { const v = new THREE.Mesh(new THREE.LatheGeometry([[.05, 0], [.3, .1], [.38, .46], [.3, .82], [.18, .97], [.24, 1.07]].map(([a, b]) => new THREE.Vector2(a, b)), 18), P('#8fc3e0')); v.castShadow = true; g.add(v); const band = new THREE.Mesh(new THREE.TorusGeometry(.37, .03, 6, 18), P('#fbf5ea')); band.rotation.x = Math.PI / 2; band.position.y = .46; g.add(band); }
          if (kind === 'kist') { const c = box(.8, .46, .5, '#b9875a'); c.position.y = .23; g.add(c); const l = box(.84, .12, .54, '#9a6e47'); l.position.y = .52; g.add(l); for (const s of [-.27, .27]) { const b2 = box(.05, .6, .56, GOLD); b2.position.set(s, .3, 0); g.add(b2); } }
          if (kind === 'plant') { const pot = new THREE.Mesh(new THREE.CylinderGeometry(.25, .18, .4, 12), P('#d9706c')); pot.position.y = .2; pot.castShadow = true; g.add(pot); for (const [dx, dy, r] of [[0, .76, .33], [-.2, .62, .25], [.2, .64, .27], [0, 1.0, .23]]) { const b2 = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), P('#7fa676')); b2.position.set(dx, dy, 0); b2.castShadow = true; g.add(b2); } }
          S.solid({ x: HX[i], z: HZ, r: .42 }); return g; });
        const kit = S.figure(name + '-poes', CARDS3.poes), tail = S.figure(name + '-staart', CARDS3.staart); kit.g.visible = false; tail.thing = true;
        let hideAt = 0, found = 0, kitOut = -1, kitDone = false;
        const TOPS = [1.02, .58, 1.1], placeTail = () => { [tail.x, tail.z] = S.at([HX[hideAt] + .06, HZ - .2]); tail.floatY = tail.y = TOPS[hideAt] - .12; tail.face = 1; };
        kit.act = () => kit.setFrame(kitOut >= 0 && kitOut < 1.2 ? 1 : 0); tail.act = tick => tail.setFrame(Math.floor(tick / 6) % 2);
        const findKit = () => { if (kitOut >= 0 || kitDone || busy()) return;
          S.walkThen(...S.at([HX[hideAt] + (hideAt === 2 ? -.7 : .7), HZ + .75]), () => { if (kitOut >= 0) return; found++; kitOut = 0; tail.g.visible = false; kit.g.visible = true; [kit.x, kit.z] = S.at([HX[hideAt] + .45, HZ + .4]); kit.floatY = kit.y = 0; kit.hopV = 3; sfx.meow(); S.confetti(kit.x, .6, kit.z, ['#f2b56b', '#fbf5ea', '#f4a6c4'], 10, S.starGeo, 1.8); }, .4); };
        hideG.forEach((g, i) => S.tap(g, () => { if (i === hideAt) findKit(); else { g.userData.wob = 1; sfx.peep(); } }, 'puzzel-' + HIDES[i]));
        tail.onTap = findKit;
        puzzle = { state: () => ({ found, hideAt, kitDone }), reset() { found = 0; hideAt = 0; kitOut = -1; kitDone = false; kit.g.visible = false; }, step(dt) {
          if (had(KEYN) || had('poort-2')) kitDone = true;
          if (kitDone) { tail.g.visible = false; kit.g.visible = true; if (kitOut < 0) { [kit.x, kit.z] = S.at([.9, .2]); kit.floatY = kit.y = 0; } }
          if (kitOut >= 0) { kitOut += dt; if (kitOut > 1.8) { kitOut = -1;
            if (found >= 3) { kitDone = true; kit.hopV = 2.6; sfx.meow(); [kit.x, kit.z] = S.at([.9, .2]); const [ox, oz] = S.at([0, 0]); giveKey([kit.x - ox, .5, kit.z - oz]); }
            else { kit.g.visible = false; hideAt = (hideAt + 1) % HIDES.length; placeTail(); tail.g.visible = true; } } }
          else if (!kitDone) { tail.g.visible = true; placeTail(); }
          for (const g of hideG) { g.userData.wob = Math.max(0, (g.userData.wob || 0) - dt * 2); g.rotation.z = Math.sin((g.userData.wob || 0) * 18) * (g.userData.wob || 0) * .08; } } };
      }

      /* ---------------- 3: the shape box ---------------- */
      if (k === 3) {
        const BX = 0, BZ = -D / 2 + .7, AT = [[-2.0, .7], [1.9, .9], [-.9, 1.2]];
        // the table, and on it the box: its front a board with the three holes; a lid that pops up at the end
        { const top = box(1.6, .08, .7, '#c79a66'); top.position.set(BX, .62, BZ); root.add(top); for (const [lx, lz] of [[-.7, -.28], [.7, -.28], [-.7, .28], [.7, .28]]) { const l = box(.07, .6, .07, '#9a6e47'); l.position.set(BX + lx, .3, BZ + lz); root.add(l); } S.solid({ x: BX, z: BZ, r: .7 }); }
        const boxG = new THREE.Group(); boxG.position.set(BX, .66, BZ); root.add(boxG);
        { const b = box(1.4, .6, .5, '#8fc3e0'); b.position.y = .3; boxG.add(b); }
        const board = card([[-.7, 0], [.7, 0], [.7, .6], [-.7, .6]], .03, P('#bfe3ea'), P('#8fc3e0'), KINDS.map((s, j) => SHAPES[s](.15).map(([x, y]) => [x + (j - 1) * .4 + (s === 'maan' ? .04 : 0), y + .3]).reverse())); board.position.z = .26; boxG.add(board);
        const dark = card([[-.68, .02], [.68, .02], [.68, .58], [-.68, .58]], .01, P('#3a2f3a')); dark.position.z = .245; boxG.add(dark);
        const lid = new THREE.Group(); lid.position.set(0, .6, -.25); lid.userData.live = true; boxG.add(lid); { const l = box(1.46, .08, .54, '#f2c65c'); l.position.set(0, .04, .25); lid.add(l); }
        const holeAt = j => [BX + (j - 1) * .4 + (j === 2 ? .04 : 0), .66 + .3, BZ + .3];
        const blocks = KINDS.map((s, i) => { const g = new THREE.Group(); g.userData.live = true; root.add(g); const m = card(SHAPES[s](.2), .1, P(SHAPECOL[s]), P('#fbf5ea')); m.position.y = .22; m.castShadow = true; g.add(m); return { s, g, at: [...AT[i]], held: false, on: false, slot: 1, from: null }; });
        let holding = null, popped = -1; const me = {};
        const drop = () => { if (!holding) return; const b = holding; holding = null; b.held = false; girl.poseName = null; const [x, z] = local(); b.at = [x + girl.face * .35, z + .12]; };
        blocks.forEach((b, i) => S.tap(b.g, () => { if (b.on || holding === b || busy()) return; S.walkThen(...S.at([b.at[0] - .45, b.at[1] + .25]), () => { if (holding) { drop(); S.hands.free(me); } S.hands.take(me, drop); holding = b; b.held = true; sfx.hop(); }, .5); }, 'vorm' + i));
        S.tap(boxG, () => { if (busy()) return; if (!holding) { boxG.userData.wob = 1; sfx.peep(); return; } S.walkThen(...S.at([BX, BZ + 1.0]), () => { if (!holding) return; const b = holding; holding = null; b.held = false; S.hands.free(me); girl.poseName = null; b.on = true; b.slot = 0; const [ox, oz] = S.at([0, 0]); b.from = [girl.x - ox, girl.y + .9, girl.z - oz]; sfx.chime();
          const [x, y, z] = holeAt(KINDS.indexOf(b.s)); S.confetti(...S.at([x, z]).flatMap((v, j) => j ? [y, v] : [v]), [SHAPECOL[b.s], '#fbf5ea'], 10, S.starGeo, 1.6);
          if (blocks.every(q => q.on)) setTimeout(() => { popped = 0; sfx.boing(); giveKey([BX, 1.4, BZ]); }, 900); }, .5); }, 'vormdoos');
        puzzle = { state: () => ({ shapes: blocks.map(b => b.on), holding: holding ? holding.s : null }), reset() { popped = -1; for (const [i, b] of blocks.entries()) { b.on = false; b.held = false; b.slot = 1; b.from = null; b.at = [...AT[i]]; } }, step(dt) {
          if (had(KEYN) || had('poort-3')) for (const b of blocks) b.on = true;
          if (popped >= 0) popped = Math.min(1, popped + dt * 2); lid.rotation.x = -(had(KEYN) || had('poort-3') ? 1 : Math.max(0, popped)) * 1.6;
          boxG.userData.wob = Math.max(0, (boxG.userData.wob || 0) - dt * 2); boxG.rotation.z = Math.sin((boxG.userData.wob || 0) * 18) * (boxG.userData.wob || 0) * .05;
          for (const b of blocks) {
            if (b.on) { const [x, y, z] = holeAt(KINDS.indexOf(b.s)); b.slot = Math.min(1, b.slot + dt * 2.5); const e = b.slot * b.slot * (3 - 2 * b.slot), f = b.from || [x, y, z]; b.g.position.set(f[0] + (x - f[0]) * e, f[1] + (y - .22 - f[1]) * e + Math.sin(e * Math.PI) * .4, f[2] + (z + .02 - f[2]) * e); b.g.rotation.set(0, 0, 0); }
            else if (b.held && !S.playing()) { const h = S.hand(), [ox, oz] = S.at([0, 0]); girl.poseName = 'hold'; b.g.position.set(h.x - ox + girl.face * .1, h.y - .3, h.z - oz + .05); }
            else b.g.position.set(b.at[0], 0, b.at[1]); }
          if (!here() && holding) { drop(); S.hands.free(me); } } };
      }

      let parked = false, cycle = S.gear.cycle || 0;
      return {
        start: [0, D / 2 - .95], uni: [-2.2, D / 2 - .8],
        shadow: { follow: 20 },
        step({ dt }) {
          // her unicorn stays at the bottom of the stair: not in here
          if (here() && uni) { parked = true; uni.away = true; uni.busy = true; } else if (parked && uni) { parked = false; uni.away = false; uni.busy = false; }
          light.intensity += (1.8 - light.intensity) * Math.min(1, dt * 3);
          if ((S.gear.cycle || 0) !== cycle) { cycle = S.gear.cycle || 0; if (puzzle) puzzle.reset(); reward = -1; flyKey.visible = false; }   // (a new story round: the puzzle is new again)
          if (puzzle) puzzle.step(dt); stepReward(dt); carried.step(reward >= 0);
        },
        toys: { ['puzzel' + k]: { state: () => ({ ...(puzzle ? puzzle.state() : {}), key: had(KEYN), reward: reward >= 0 }) } },
        shots: [{ ...roomShot(name, 8.0, 6.2), ly: .55 }],
        spots: {},
        places: { start: [0, D / 2 - .95], middle: [0, .3] },
      };
    },
  };
}

export const puzzel1 = room(1), puzzel2 = room(2), puzzel3 = room(3);
