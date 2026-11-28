// The giant pumpkin on the bridge to the meadow (Oscar, 2026-11-28: "giant pumpkin sounds fun"). The witch's growing
// potion went wrong in the night: one of her pumpkins grew as big as a house and rolled onto the bridge, and there it
// is stuck. It is folded card like everything she walks round: fat ribbed lobes, a curly stalk and a leaf.
//   a tap          it wobbles (bonk), and above it shows what is wanted: the witch's potion bottle
//   with the potion  she walks up and pours it over: a sparkle, and with a long squeaky "pfffiieeuw" it shrinks and
//                  shrinks to a little pumpkin, which hops to the side of the bridge and stays there (a tap: boing)
// The same toy as the brambles were (paper.js restoreSave and openGates call openGate; tests read state().open)
import { THREE, paper, card } from './kit.js';

/** x, y, z: the middle of the bridge's deck where it sits (the set's measure); span: how wide the bridge is (it runs east-west);
 *  potion: { holding(), full(), pourThen(done), hint() }; wishFor, wishFrame: the card it shows when it wants something */
export function pumpkin(S, x, y, z, span, potion, wishFor, wishFrame = 0) {
  const { girl, sfx } = S, g = new THREE.Group(); g.position.set(x, y, z); g.userData.live = true; S.root.add(g);
  const body = new THREE.Group(); g.add(body);
  // the lobes: twelve fat slices round a middle, in two oranges
  const R = 1.35, oranges = [paper('#ef8f3a'), paper('#e57a2c'), paper('#f39c48')];
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, m = new THREE.Mesh(new THREE.SphereGeometry(R * .55, 14, 12), oranges[i % 3]);
    m.scale.set(.62, 1, 1.0); m.position.set(Math.cos(a) * R * .52, R * .72, Math.sin(a) * R * .52); m.rotation.y = -a; m.castShadow = m.receiveShadow = true; body.add(m); }
  { const core = new THREE.Mesh(new THREE.SphereGeometry(R * .78, 18, 14), oranges[1]); core.scale.y = .86; core.position.y = R * .72; body.add(core); }
  // the stalk, curling over, and a big leaf lying on top
  { const stalk = new THREE.Mesh(new THREE.CylinderGeometry(.09, .15, .55, 8), paper('#6f8a45')); stalk.position.set(.05, R * 1.42, 0); stalk.rotation.z = -.35; stalk.castShadow = true; body.add(stalk);
    const tip = new THREE.Mesh(new THREE.TorusGeometry(.14, .05, 6, 12, Math.PI * 1.3), paper('#6f8a45')); tip.position.set(.2, R * 1.66, 0); tip.rotation.z = .6; body.add(tip);
    const leaf = card([[0, 0], [.25, .18], [.55, .16], [.7, .34], [.42, .46], [.2, .4], [.05, .2]], .02, paper('#86a466', { side: THREE.DoubleSide })); leaf.rotation.x = -1.2; leaf.position.set(-.55, R * 1.4, .1); body.add(leaf);
    const vine = new THREE.Mesh(new THREE.TorusGeometry(.22, .025, 5, 14, Math.PI * 1.6), paper('#7f9d5e')); vine.position.set(-.25, R * 1.5, .35); vine.rotation.set(.4, .3, 1.2); body.add(vine); }
  S.glue(body);
  const wall = S.wall(x, z, R * .95, span / 2 + .2), [wx, wz] = S.at([x, z]);
  const wish = S.figure('wens', wishFor); wish.g.visible = false; wish.x = wx; wish.z = wz + R; wish.g.scale.setScalar(2.4); wish.act = () => wish.setFrame(wishFrame);
  // the little pumpkin it becomes: hops to the side of the bridge, at the meadow's end, and stays
  const SIDE = [x + R * .9, z + span / 2 - .22];
  let at = 0, t = 0, show = 0, wob = 0, boing = 0;   // at: 0 big, 1 shrinking, 2 small
  const set = n => { at = n; if (n === 2) { body.scale.setScalar(.13); g.position.set(SIDE[0], y, SIDE[1]); wall[2] = 0; } if (n === 0) { body.scale.setScalar(1); g.position.set(x, y, z); wall[2] = R * .95; } };
  S.tap(g, () => {
    if (S.playing()) return;
    if (at === 2) { boing = 1; sfx.boing ? sfx.boing() : sfx.hop(); return; }
    if (at === 1) return;
    if (potion.holding() && potion.full()) { const side = girl.x < wx ? -1 : 1; S.walkThen(wx + side * (R + .45), wz, () => { if (at === 0 && potion.pourThen(() => { at = 1; t = 0; })) girl.face = -side; }, 1.2); return; }
    wob = 1; show = 2.4; wish.hopV = 2.2; sfx.thud(); potion.hint();   // bonk: it wobbles, and shows what it wants
  }, 'pompoen');
  return { state: () => ({ stage: at, open: at === 2, wishing: show > 0 }), openGate() { set(2); }, step({ dt, tick, stepped, time }) {
    // a new story round (after the flight home): the witch's pumpkin is big on the bridge again
    if (at === 2 && S.quest.stage !== 'baby' && !S.coins.had('pompoen')) set(0);
    if (at === 1) { t += dt;
      // a long squeaky shrink, wobbling as it goes
      const k = Math.min(1, t / 1.8), e = 1 - (1 - k) * (1 - k); body.scale.set(1 - e * .87 + Math.sin(t * 20) * .04 * (1 - k), 1 - e * .87 - Math.sin(t * 20) * .04 * (1 - k), 1 - e * .87);
      if (Math.floor(t * 7) !== Math.floor((t - dt) * 7) && t < 1.8) sfx.peep();
      if (t > 1.9 && t - dt <= 1.9) { sfx.chime(); S.confetti(wx, y + .8, wz, ['#ef8f3a', '#f8dde4', '#bba6ea', '#f2c65c'], 26, S.starGeo, 2.6); wall[2] = 0; }
      if (t > 1.9) { const k2 = Math.min(1, (t - 1.9) / .6); g.position.set(x + (SIDE[0] - x) * k2, y + Math.sin(k2 * Math.PI) * .8, z + (SIDE[1] - z) * k2); }
      if (t > 2.5) { set(2); S.coins.reward('pompoen', wx, y + 1, wz); } }
    if (show > 0) { show -= dt; wish.g.visible = show > 0; wish.floatY = wish.y = y + R * 1.75; }
    if (stepped) { if (wob > .03) { wob *= .8; g.rotation.z = Math.sin(tick * 2.2) * .06 * wob; } else g.rotation.z = 0; }
    if (boing > 0) { boing = Math.max(0, boing - dt * 2.2); body.scale.set(.13 * (1 + Math.sin(boing * 14) * .2 * boing), .13 * (1 - Math.sin(boing * 14) * .2 * boing), .13); }
  } };
}
