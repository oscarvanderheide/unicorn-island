// The hatching (Oscar, 2026-11-28: "giant pumpkin sounds fun. the put sun to bed sounds nice"; and "after the hatching, we
// should have a camera view where we can see the stars and the unicorn sort of starts wagging its tail and try to make it
// clear to us it wants to go there. and you see the tower of the castle"). On the top of the meadow's hill:
//   the nest     a round nest of twigs and hay. While the egg hops behind her it glows softly and sparkles now and then (the
//                way to it is in the world, not in words). A tap with the egg behind her: she walks up, and the egg hops in
//   the sun      by day, with the egg in the nest, a big paper sun hangs low over the sea behind the hill, pulsing a little.
//                Each tap puts it further to bed: it sinks, the sky goes orange, and the third tap takes it under the sea:
//                evening comes. (However night comes, with the sky button too: an egg in the nest at night hatches)
//   hatching     in the dark the egg glows, wobbles, cracks, and opens: the baby unicorn is there. The camera close and low
//   the sky      then the camera looks up with her, east, at the stars over the sea and the castle's tower far away, a warm
//                light at its top. She wags her tail, hops, tries to fly there, and plops down on her bottom: she wants to
//                go there, and she cannot fly yet (so: wings). Then the camera comes back, and the next morning comes
import { THREE, paper, card, circlePts, sunPts } from './kit.js';

const ease = k => k * k * (3 - 2 * k), lerp = (a, b, k) => a + (b - a) * k;
const SKYFACE = -1;   // which way her card faces to look at the castle, in the look up (the camera stands west of her, looking east)

/** x, y, z: where the nest stands (the set's measure). keep: the top of the castle's keep, [x, y, z] in the set's measure */
export function nest(S, x, y, z, keep) {
  const { girl, sfx } = S, g = new THREE.Group(); g.position.set(x, y, z); S.root.add(g); const [wx, wz] = S.at([x, z]);
  // the nest: a ring of twigs round a bed of hay
  const twig = paper('#9a7350'), twig2 = paper('#b88d5f');
  for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2, r = .42 + (i % 3) * .03, m = new THREE.Mesh(new THREE.BoxGeometry(.36, .055, .055), i % 2 ? twig : twig2);
    m.position.set(Math.cos(a) * r, .07 + (i % 4) * .035, Math.sin(a) * r * .9); m.rotation.y = -a + Math.PI / 2 + (i % 2 ? .35 : -.3); m.rotation.z = (i % 3 - 1) * .2; m.castShadow = true; g.add(m); }
  const hay = new THREE.Mesh(new THREE.CylinderGeometry(.4, .34, .09, 18), paper('#e8cf86')); hay.position.y = .05; g.add(hay);
  S.glue(g);
  S.solid({ x, z, r: .5 });
  // its glow while it waits for the egg
  const halo = new THREE.Mesh(new THREE.CircleGeometry(.85, 28), new THREE.MeshBasicMaterial({ color: '#fff3c4', transparent: true, opacity: 0, depthWrite: false }));
  halo.rotation.x = -Math.PI / 2; halo.position.set(x, y + .015, z); halo.userData.live = true; S.root.add(halo);
  const NEST_Y = y + .1;

  // the sun of this evening: a big paper sun on a thread, low over the sea behind the hill, with a sleepy face
  const SUN = [x + 2.6, y + 1.35, z - 6.5], sunG = new THREE.Group(); sunG.position.set(...SUN); sunG.userData.live = true; sunG.visible = false; S.root.add(sunG);
  { const body = new THREE.Group(); body.name = 'body'; sunG.add(body);
    body.add(card(sunPts(1.25, 14), .08, paper('#f2b94e', { extra: { emissive: '#f2a93e', emissiveIntensity: .55 } })));
    const face = card(circlePts(.82, 7, 30), .02, paper('#f7cf6a', { extra: { emissive: '#f2b94e', emissiveIntensity: .5 } })); face.position.z = .06; body.add(face);
    const dark = paper('#8a5a3b');
    for (const s of [-1, 1]) { const eye = card([[-.17, 0], [-.1, -.07], [0, -.09], [.1, -.07], [.17, 0], [.1, -.035], [0, -.05], [-.1, -.035]], .01, dark); eye.position.set(s * .3, .14, .085); body.add(eye); }
    const cheek = paper('#f29a7a'); for (const s of [-1, 1]) { const c = card(circlePts(.11, 8, 12), .01, cheek); c.position.set(s * .48, -.08, .085); body.add(c); }
    const mouth = card([[-.12, 0], [0, -.09], [.12, 0], [0, -.04]], .01, dark); mouth.position.set(0, -.22, .085); body.add(mouth);
    const thread = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, 14, 4), paper('#efe8dc')); thread.position.y = 7.6; sunG.add(thread); }
  const hit = new THREE.Mesh(new THREE.CircleGeometry(1.6, 12), new THREE.MeshBasicMaterial({ visible: false })); hit.position.z = .1; sunG.add(hit);

  // the stars over the sea towards the castle, for the look up after the hatching, and a warm light at the top of the keep
  const [kx, ky, kz] = keep, starsG = new THREE.Group(); starsG.userData.live = true; S.root.add(starsG); starsG.visible = false;
  const starMat = new THREE.MeshBasicMaterial({ color: '#fff3c4', transparent: true, opacity: 0, depthWrite: false });
  for (let i = 0; i < 34; i++) { const s = card(sunPts(.16 + (i % 3) * .07, 5), .02, starMat); const a = i * 2.39996, r = 3 + (i * 37 % 100) / 100 * 26;
    s.position.set(kx - 20 + (i * 53 % 100) / 100 * 40, ky + 3 + (i * 71 % 100) / 100 * 13, kz - 6 - (i * 29 % 100) / 100 * 10); s.rotation.y = -Math.PI / 2; starsG.add(s); }
  const keepGlow = new THREE.Mesh(new THREE.CircleGeometry(.75, 24), new THREE.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: 0, depthWrite: false }));
  keepGlow.position.set(kx, ky + .4, kz); keepGlow.rotation.y = -Math.PI / 2; keepGlow.userData.live = true; S.root.add(keepGlow);
  const [kwx, kwz] = S.at([kx, kz]);

  const kite = S.myFigures().find(f => f.name === 'vlieger');   // (it lies on the hill's top, between the camera and her baby in the look up)
  let downAt = -1, inNest = false, sunTo = 0, sunK = 0, hatching = -1, wob = 0, taps = 0, looked = 0, hatched = 0;
  const egg = () => S.quest.stage === 'ei';
  // the camera: close and low by the nest while it hatches; then up at the sky, east, over her and her baby to the castle
  const watch = { look: [wx, wz], rate: 1.1, shot: { span: 5.6, tall: 4.2, rise: .2, riseTall: .32, ly: .1, fx: 1, fz: 1, lag: 1, dof: 1.4, range: .9, yaw: 0 }, step() { } };
  // (the camera stands just behind them, west, and looks east along the line to the keep, low, so the sky fills the picture)
  const toKeep = Math.atan2(-(kx - x), -(kz - z)), sky = { clearView: true, look: [wx, wz], rate: .55, shot: { span: 9.5, tall: 7, rise: .07, riseTall: .1, ly: 1.4, fx: 1, fz: 1, lag: 1, dof: .15, range: 10, yaw: toKeep - .35 }, step() { } };

  const put = () => {
    if (S.playing() || !egg() || inNest) { wob = 1; sfx.rustle(); return; }
    S.walkThen(wx - .95, wz + .55, () => { if (!egg() || inNest) return; girl.face = 1; inNest = true; S.eggInNest([wx, NEST_Y, wz]); sfx.hop(); S.confetti(wx, NEST_Y + .3, wz + .1, ['#e8cf86', '#fbf5ea', '#f2c65c'], 10, S.starGeo, 1.6); S.coins.reward('nest', wx, NEST_Y + 1, wz); }, 1.1);
  };
  S.tap(g, put, 'nest'); S.tap(halo, put);
  S.tap(sunG, () => {
    if (!inNest || hatching >= 0 || sunTo >= 1) { sunG.userData.wob = 1; sfx.peep(); return; }
    taps++; sunTo = Math.min(1, sunTo + 1 / 3); sfx.swish(1); sunG.userData.wob = 1;
    if (sunTo >= 1) { S.night(); sfx.chime(); downAt = 0; }
  }, 'zon');

  return {
    state: () => ({ inNest, sun: +sunK.toFixed(2), sunAt: (v => (sunG.getWorldPosition(v), [v.x, v.y, v.z]))(new THREE.Vector3()), nestAt: [wx, NEST_Y, wz], taps, hatching: hatching >= 0, t: +hatching.toFixed(1), looked, hatched }),
    step({ dt, time }) {
      const eve = S.eve(), waiting = egg() && !inNest;
      // the nest glows and sparkles while the egg is still to be brought
      halo.material.opacity = waiting ? .22 + Math.sin(time * 2.4) * .1 : inNest && hatching < 0 ? .12 : 0;
      if (waiting && Math.floor(time / 1.3) !== Math.floor((time - dt) / 1.3)) S.confetti(wx + (Math.random() - .5) * .5, NEST_Y + .4, wz + .1, ['#fff3c4', '#f2c65c', '#fbf5ea'], 3, S.starGeo, 1.1);
      if (wob > 0) { wob = Math.max(0, wob - dt * 2.5); g.rotation.z = Math.sin(wob * 18) * .05 * wob; }
      // a new round (the story starts again after the flight home): the nest is empty, the sun can be put to bed again
      if (!egg() && S.quest.stage !== 'baby' && (inNest || sunTo > 0)) { inNest = false; sunTo = sunK = 0; hatching = -1; }
      // the sun: by day, with the egg in the nest, it hangs there; each tap sinks it a third of the way into the sea
      // day came back (the sky button) before it hatched: up comes the sun again, to be put to bed once more
      if (downAt >= 0) { downAt += dt; if (downAt > 4 && eve < .3 && hatching < 0) { sunTo = 0; downAt = -1; } }
      sunK += (sunTo - sunK) * Math.min(1, dt * 1.8);
      const sunUp = inNest && hatching < 0 && (eve < .6 || sunK > .02);
      sunG.visible = sunUp; if (sunUp) { const [sx, sy, sz] = SUN; sunG.position.set(sx, lerp(sy, sy - 3.4, ease(sunK)), sz);
        const b = sunG.getObjectByName('body'), w = sunG.userData.wob || 0; sunG.userData.wob = Math.max(0, w - dt * 2); b.scale.setScalar(1 + (sunTo < 1 ? Math.sin(time * 3.2) * .05 : 0) + w * .08); b.rotation.z = Math.sin(w * 14) * .12 * w; }
      // night (the sun put to bed, or the sky button): the egg in the nest hatches
      if (inNest && egg() && hatching < 0 && eve > .8 && !S.playing() && Math.hypot(girl.x - wx, girl.z - wz) < 7) { hatching = 0; watch.look = [wx, wz + .2]; S.play(watch); girl.face = 1; }
      if (hatching >= 0) { const was = hatching; hatching += dt; const t = hatching;
        if (t < 5.2) { S.eggGlow(Math.min(1, t / 1.5)); girl.face = Math.sign(wx - girl.x) || 1; }
        if (t > 1.6 && t < 5 && Math.floor(t * 2.6) !== Math.floor((t - dt) * 2.6)) S.eggHop(1.2 + t * .2);
        if (was < 2.4 && t >= 2.4) { S.eggFrame(1); sfx.click(); S.confetti(wx, NEST_Y + .4, wz + .1, ['#fbf5ea', '#f2c65c'], 6, undefined, 1.4); }
        if (was < 3.7 && t >= 3.7) { S.eggFrame(2); sfx.click(); S.confetti(wx, NEST_Y + .4, wz + .1, ['#fbf5ea', '#f2c65c'], 8, undefined, 1.6); }
        if (was < 5.2 && t >= 5.2) { S.eggGlow(0); S.eggFrame(0); inNest = false; hatched++; S.hatch(wx, wz + .55); S.confetti(wx, NEST_Y + .8, wz + .2, ['#f2a7c0', '#b9a3e8', '#9fd8d0', '#eac15a', '#fbf5ea'], 30, S.starGeo, 2.8); }
        // the look up: east, over her and her baby, to the stars and the castle's tower
        const u = S.uni;
        if (was < 7 && t >= 7) { const [lx, lz] = S.at([x + 2.3, z + .5]); sky.look = [lx, lz]; S.play(sky); sfx.chime();
          // (side by side for the camera: she to the south, her baby to the north, nearer the castle's side of the picture)
          const [gx, gz] = S.at([x - .1, z + .45]), [bx, bz] = S.at([x + .7, z - .4]); girl.x = gx; girl.z = gz; girl.walking = false; if (u) { u.x = bx; u.z = bz; } }
        if (t >= 7 && t < 17) {
          if (u) { u.busy = true; u.view = 'side'; u.face = SKYFACE; const wag = t < 11.5 ? Math.sin(t * 13) * .07 : 0; u.lean = wag; if (t < 11.5 && Math.floor(t * 1.7) !== Math.floor((t - dt) * 1.7)) { u.hopV = 2.2; sfx.neigh(); } }
          if (was < 11.5 && t >= 11.5 && u) { u.hopV = 5.2; sfx.whoosh(); }   // she tries to fly there...
          if (t >= 11.5 && t < 12.6 && u) { u.x += dt * .45; u.z -= dt * .2; u.lean = -.25 * SKYFACE; }
          if (was < 12.6 && t >= 12.6 && u) { sfx.thud(); u.lean = .38 * SKYFACE; S.confetti(u.x, (u.y || 0) + .1, u.z + .1, ['#d8c9a8', '#efe6d4', '#c3d39a'], 12, undefined, 1.8); }   // ...and plops down on her bottom
          if (t >= 12.6 && t < 14.6 && u) u.lean = .38 * SKYFACE * Math.max(0, 1 - Math.max(0, t - 13.6));
          if (was < 14.6 && t >= 14.6 && u) { u.face = Math.sign(girl.x - u.x) || -1; u.hopV = 1.6; sfx.peep(); }   // she looks at her: help!
          keepGlow.material.opacity = Math.min(.85, (t - 7) / 2) * (.75 + Math.sin(time * 3) * .25);
          const k = ease(Math.min(1, (t - 7) / 3)); sky.shot.ly = lerp(.9, 1.5, k);
          girl.face = SKYFACE; girl.view = 'side'; if (kite) kite.g.visible = false; }
        if (was < 17 && t >= 17) { hatching = -1; looked++; sunTo = sunK = 0; if (kite) kite.g.visible = true; keepGlow.material.opacity = 0; if (u) { u.busy = false; u.lean = 0; } S.stopPlay(); setTimeout(() => S.morning(), 2500); } }
      // the stars over the sea come out at night
      starsG.visible = eve > .05; starMat.opacity = Math.max(0, (eve - .3) / .7) * (.8 + Math.sin(time * 2) * .1);
    },
  };
}
