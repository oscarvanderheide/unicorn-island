// The hatching (Oscar, 2026-11-28: "the put sun to bed sounds nice"; and "after the hatching, we should have a camera view
// where we can see the stars and the unicorn sort of starts wagging its tail and try to make it clear to us it wants to go
// there. and you see the tower of the castle". 2026-11-29: "the sun appears blurred ... the hatching is way too fast and
// doesnt feel magical ... when looking up the sky its not clear at all what we are looking for/at"). On the meadow hill's top:
//   the nest     a round nest of twigs and hay. While the egg hops behind her it glows softly and sparkles now and then (the
//                way to it is in the world, not in words). A tap with the egg behind her: she walks up, and the egg hops in
//   the sun      by day, with the egg in the nest, a big paper sun with a face hangs on its thread just behind the hill's top,
//                close, so it is as sharp as she is, bobbing a little. Each tap puts it further to bed: the first and it
//                yawns, the second and its eyes close, the third and a paper cloud tucks it in like a blanket and down it
//                goes behind the hill, with sleepy stars: evening. (However night comes, with the sky button too: an egg in
//                the nest at night hatches, if she is near)
//   hatching     slow, a little magic: fireflies come out of the grass and circle the nest, a music box plays, the egg glows
//                in slow beats like a heart, rocks once, twice, three times, cracks with light shining out of the crack,
//                cracks again (the tip of a horn and two ears peep out), and then bursts in a flash: the baby unicorn
//   the castle   then, so a child sees what she wants (Oscar: "make it clear"): she looks up and wags, and a thought bubble
//                over her shows the castle's tower; the camera flies far out over the sea to that very castle, its window
//                at the top glowing warm under the stars, and back to her; she tries to fly there, hops and plops down on her
//                bottom, and a second bubble shows wings: that is what she needs. Then the next morning comes
import { THREE, paper, card, circlePts, sunPts, whiteEdge } from './kit.js';
import { bubbleOver, THOUGHTS } from './bubble.js';

const ease = k => k * k * (3 - 2 * k), lerp = (a, b, k) => a + (b - a) * k;
const SKYFACE = -1;   // which way her card faces to look at the castle (the camera stands west of her, looking east)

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

  // the sun: a paper sun with a face on its thread, close behind the hill's top; and the cloud that tucks it in
  const SUN = [x + 1.9, y + 2.0, z - 2.3], sunG = new THREE.Group(); sunG.position.set(...SUN); sunG.userData.live = true; sunG.visible = false; S.root.add(sunG);
  const body = new THREE.Group(); sunG.add(body);
  const lit = (c, k = .5) => paper(c, { side: THREE.DoubleSide, extra: { emissive: c, emissiveIntensity: k } }), dark = paper('#7a4e33');
  body.add(card(sunPts(.95, 14), .06, lit('#f2b94e', .55), whiteEdge));
  { const face = card(circlePts(.62, 7, 30), .02, lit('#f7cf6a')); face.position.z = .05; body.add(face);
    for (const s of [-1, 1]) { const c = card(circlePts(.09, 8, 12), .01, paper('#f29a7a')); c.position.set(s * .36, -.06, .07); body.add(c); } }
  const eyesOpen = new THREE.Group(), eyesShut = new THREE.Group(), smile = new THREE.Group(), yawn = new THREE.Group(); body.add(eyesOpen, eyesShut, smile, yawn);
  for (const s of [-1, 1]) { const e = card(circlePts(.065, 8, 14), .01, dark); e.position.set(s * .22, .12, .07); eyesOpen.add(e);
    const a = card([[-.12, 0], [-.07, -.05], [0, -.065], [.07, -.05], [.12, 0], [.07, -.025], [0, -.035], [-.07, -.025]], .01, dark); a.position.set(s * .22, .12, .07); eyesShut.add(a); }
  { const m = card([[-.1, 0], [0, -.07], [.1, 0], [0, -.03]], .01, dark); m.position.set(0, -.17, .07); smile.add(m);
    const o = card(circlePts(.08, 9, 16), .01, dark); o.scale.y = 1.3; o.position.set(0, -.2, .07); yawn.add(o); }
  const blanket = card([[-1.1, -.2], [-1.15, .2], [-.9, .45], [-.55, .4], [-.3, .62], [.1, .5], [.4, .66], [.75, .45], [1.1, .3], [1.15, -.2]], .05, lit('#fbf7ee', .25), whiteEdge);
  blanket.position.set(0, -2.2, .16); blanket.visible = false; sunG.add(blanket);
  { const thread = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, 14, 4), paper('#efe8dc')); thread.position.y = 7.4; sunG.add(thread); }
  const hit = new THREE.Mesh(new THREE.CircleGeometry(1.25, 12), new THREE.MeshBasicMaterial({ visible: false })); hit.position.z = .1; sunG.add(hit);
  const face = n => { eyesOpen.visible = n < 2; eyesShut.visible = n >= 2; smile.visible = n !== 1; yawn.visible = n === 1; }; face(0);

  // the fireflies of the hatching, and the light that shines out of the cracks
  const flyMat = new THREE.MeshBasicMaterial({ color: '#fff3a6', transparent: true, opacity: 0, depthWrite: false });
  const flies = Array.from({ length: 16 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.045, 6, 5), flyMat); m.visible = false; m.userData.live = true; S.world(m); return { m, a: i / 16 * Math.PI * 2, r0: 2.2 + (i % 4) * .5, h: .2 + (i % 3) * .3, sp: .6 + (i % 5) * .12 }; });
  const beamMat = new THREE.MeshBasicMaterial({ color: '#fff6cf', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  const beams = new THREE.Group(); beams.userData.live = true; beams.visible = false; S.world(beams);
  for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(new THREE.PlaneGeometry(.07, 1.3), beamMat); b.geometry.translate(0, .65, 0); b.rotation.z = (i - 3) * .42; beams.add(b); }
  const flash = new THREE.Mesh(new THREE.CircleGeometry(1.4, 28), new THREE.MeshBasicMaterial({ color: '#fffbe6', transparent: true, opacity: 0, depthWrite: false })); flash.userData.live = true; flash.visible = false; S.world(flash);

  // the castle far off: a warm light at the top of its keep, and stars round it, for the camera's flight out there
  const [kx, ky, kz] = keep; let [kwx, kwz] = S.at([kx, kz]); const starsG = new THREE.Group(); starsG.userData.live = true; S.root.add(starsG); starsG.visible = false;
  const starMat = new THREE.MeshBasicMaterial({ color: '#fff3c4', transparent: true, opacity: 0, depthWrite: false });
  for (let i = 0; i < 22; i++) { const s = card(sunPts(.18 + (i % 3) * .08, 5), .02, starMat); s.position.set(kx - 14 + (i * 53 % 100) / 100 * 28, ky + 4 + (i * 71 % 100) / 100 * 9, kz - 8 - (i * 29 % 100) / 100 * 8); s.rotation.y = -Math.PI / 2; starsG.add(s); }
  const keepGlow = new THREE.Mesh(new THREE.CircleGeometry(.42, 24), new THREE.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: 0, depthWrite: false }));
  keepGlow.position.set(kx - .2, ky - .2, kz); keepGlow.rotation.y = -Math.PI / 2; keepGlow.userData.live = true; S.root.add(keepGlow);

  const kite = S.myFigures().find(f => f.name === 'vlieger');   // (it lies on the hill's top, between the camera and her baby in the look up)
  const castleThought = bubbleOver(S, 'gedachte-kasteel', THOUGHTS.kasteel, 0, 1.25), wingThought = bubbleOver(S, 'gedachte-vleugels', THOUGHTS.vleugels, 0, 1.25);
  let downAt = -1, inNest = false, sunTo = 0, sunK = 0, hatching = -1, wob = 0, taps = 0, looked = 0, hatched = 0, song = null;
  const egg = () => S.quest.stage === 'ei';
  // the camera: close and low by the nest while it hatches
  const watch = { look: [wx, wz], rate: .7, shot: { span: 6.4, tall: 4.6, rise: .22, riseTall: .32, ly: .2, fx: 1, fz: 1, lag: 1, dof: 1.2, range: 1.1, yaw: 0 }, step() { } };
  // then from just behind them, looking east along the line to the keep; it flies out to the castle and back
  const toKeep = Math.atan2(-(kx - x), -(kz - z)), sky = { clearView: true, look: [wx, wz], rate: .55, shot: { span: 7.5, tall: 6, rise: .12, riseTall: .16, ly: .9, fx: 1, fz: 1, lag: 1, dof: .6, range: 3, yaw: toKeep - .35 }, step() { } };

  // the castle itself, cut to like in a film: from the sea in front of it, above the mountains round it, its window glowing
  const castleView = { look: [kwx, kwz], rate: 1, shot: { span: 17, tall: 12, rise: .42, riseTall: .5, ly: 2.2, fx: 1, fz: 1, lag: 1, dof: .15, range: 8, yaw: -.35 }, step() { } };
  const put = () => {
    if (S.playing() || !egg() || inNest) { wob = 1; sfx.rustle(); return; }
    S.walkThen(wx - .95, wz + .55, () => { if (!egg() || inNest) return; girl.face = 1; inNest = true; S.eggInNest([wx, NEST_Y, wz]); sfx.hop(); S.confetti(wx, NEST_Y + .3, wz + .1, ['#e8cf86', '#fbf5ea', '#f2c65c'], 10, S.starGeo, 1.6); S.coins.reward('nest', wx, NEST_Y + 1, wz); }, 1.1);
  };
  S.tap(g, put, 'nest'); S.tap(halo, put);
  S.tap(sunG, () => {
    if (!inNest || hatching >= 0 || sunTo >= 1) { sunG.userData.wob = 1; sfx.peep(); return; }
    taps++; sunTo = Math.min(1, sunTo + 1 / 3); sunG.userData.wob = 1; face(taps);
    if (taps === 1) sfx.yawn ? sfx.yawn() : sfx.peep(); else sfx.swish(1);
    if (sunTo >= 1) { blanket.visible = true; sfx.chime(); setTimeout(() => S.night(), 1200); downAt = 0; }
  }, 'zon');

  return {
    state: () => ({ inNest, sun: +sunK.toFixed(2), sunAt: (v => (sunG.getWorldPosition(v), [v.x, v.y, v.z]))(new THREE.Vector3()), nestAt: [wx, NEST_Y, wz], taps, hatching: hatching >= 0, t: +hatching.toFixed(1), looked, hatched }),
    step({ dt, time }) {
      const eve = S.eve(), waiting = egg() && !inNest, u = S.uni;
      // the nest glows and sparkles while the egg is still to be brought
      halo.material.opacity = waiting ? .22 + Math.sin(time * 2.4) * .1 : inNest && hatching < 0 ? .12 : 0;
      if (waiting && Math.floor(time / 1.3) !== Math.floor((time - dt) / 1.3)) S.confetti(wx + (Math.random() - .5) * .5, NEST_Y + .4, wz + .1, ['#fff3c4', '#f2c65c', '#fbf5ea'], 3, S.starGeo, 1.1);
      if (wob > 0) { wob = Math.max(0, wob - dt * 2.5); g.rotation.z = Math.sin(wob * 18) * .05 * wob; }
      // a new round (the story starts again after the flight home): the nest is empty, the sun can be put to bed again
      if (!egg() && S.quest.stage !== 'baby' && (inNest || sunTo > 0)) { inNest = false; sunTo = sunK = 0; taps = 0; hatching = -1; face(0); blanket.visible = false; }
      // day came back (the sky button) before it hatched: up comes the sun again, awake, to be put to bed once more
      if (downAt >= 0) { downAt += dt; if (downAt > 4 && eve < .3 && hatching < 0) { sunTo = 0; taps = 0; downAt = -1; face(0); blanket.visible = false; } }
      // the sun: by day, with the egg in the nest, it hangs there bobbing; each tap sinks it a little; the third tucks it in and down it goes
      sunK += (sunTo - sunK) * Math.min(1, dt * 1.4);
      const sunUp = inNest && hatching < 0 && (eve < .6 || sunK > .02);
      sunG.visible = sunUp; if (sunUp) { const [sx, sy, sz] = SUN, down = sunTo >= 1 ? 1 : sunK * .45, w = sunG.userData.wob || 0; sunG.userData.wob = Math.max(0, w - dt * 2);
        sunG.position.set(sx, lerp(sy, sy - 3.2, ease(Math.min(1, down))) + Math.sin(time * 1.6) * .05, sz); body.scale.setScalar(1 + w * .08); body.rotation.z = Math.sin(w * 14) * .12 * w + Math.sin(time * 1.1) * .04;
        if (blanket.visible) blanket.position.y = Math.min(-.05, blanket.position.y + dt * 3.2);
        if (sunTo >= 1 && Math.floor(time * 1.5) !== Math.floor((time - dt) * 1.5)) S.confetti(sunG.position.x + S.root.position.x * 0 + (wx - x), sunG.position.y + .9, sunG.position.z + (wz - z), ['#bfd6ee', '#fbf7ee'], 1, S.starGeo, .5); }
      // night (the sun put to bed, or the sky button), and she is near: the egg in the nest hatches
      if (inNest && egg() && hatching < 0 && eve > .8 && !S.playing() && Math.hypot(girl.x - wx, girl.z - wz) < 7) { hatching = 0; watch.look = [wx, wz + .3]; S.play(watch); girl.face = 1; song = sfx.song ? sfx.song('twinkle', 'musicbox') : null; for (const f of flies) { f.a = Math.random() * 6.28; f.m.visible = true; } }
      if (hatching >= 0) { const was = hatching; hatching += dt; const t = hatching;
        // fireflies out of the grass, drawing in to circle the nest
        flyMat.opacity = Math.min(1, t / 1.5) * (t < 12 ? 1 : Math.max(0, 1 - (t - 12) / 1.5)) * (.75 + Math.sin(time * 6) * .25);
        for (const f of flies) { f.a += dt * f.sp; const r = t < 12 ? lerp(f.r0, .7, ease(Math.min(1, t / 5))) : .7 + (t - 12) * 3, hy = t < 12 ? lerp(f.h, .5 + f.h, ease(Math.min(1, t / 5))) : .8 + f.h + (t - 12) * 2;
          f.m.position.set(wx + Math.cos(f.a) * r, NEST_Y + hy + Math.sin(time * 3 + f.a) * .08, wz + Math.sin(f.a) * r * .6); f.m.visible = t < 14; }
        // the egg glows in slow beats, like a heart, brighter and brighter
        if (t < 12) S.eggGlow(Math.min(1, .2 + t / 9) * (.65 + .35 * Math.max(0, Math.sin(t * 2.6))));
        girl.face = Math.sign(wx - girl.x) || 1;
        for (const [at, v] of [[4.6, 1.2], [6.0, 1.6], [7.2, 2.2]]) if (was < at && t >= at) { S.eggHop(v); sfx.click(); }   // it rocks: once, twice, three times
        if (was < 8.2 && t >= 8.2) { S.eggFrame(1); sfx.click(); beams.visible = true; S.confetti(wx, NEST_Y + .5, wz + .1, ['#fbf5ea', '#f2c65c'], 8, undefined, 1.4); }   // a crack, and light shines out
        if (was < 10.2 && t >= 10.2) { S.eggFrame(2); sfx.click(); sfx.chime(); S.confetti(wx, NEST_Y + .5, wz + .1, ['#fbf5ea', '#f2c65c'], 10, undefined, 1.6); }   // the tip of a horn and two ears peep out
        if (beams.visible) { beams.position.set(wx, NEST_Y + .45, wz + .08); beams.rotation.z = Math.sin(time * .8) * .2; const grow = t < 10.2 ? .5 : t < 12 ? .8 + (t - 10.2) * .4 : 1.6; beams.scale.setScalar(grow); beamMat.opacity = (t < 12 ? .55 : Math.max(0, .55 - (t - 12) * 1.2)) * (.8 + Math.sin(time * 9) * .2); }
        if (was < 12 && t >= 12) { S.eggGlow(0); S.eggFrame(0); inNest = false; hatched++; S.hatch(wx, wz + .55); flash.visible = true; sfx.chime(); S.confetti(wx, NEST_Y + .8, wz + .2, ['#f2a7c0', '#b9a3e8', '#9fd8d0', '#eac15a', '#fbf5ea'], 40, S.starGeo, 3.2); }   // and bursts: the baby
        if (flash.visible) { const k = (t - 12) / .9; flash.position.set(wx, NEST_Y + 1.0, wz + .3); flash.scale.setScalar(.4 + k * 1.5); flash.material.opacity = Math.max(0, .9 - k); if (k >= 1) flash.visible = false; }
        if (t > 13 && beams.visible && beamMat.opacity <= 0) beams.visible = false;
        if (u && t > 12.8 && t < 15) { u.busy = true; if (was < 13.2 && t >= 13.2) { u.hopV = 2.4; sfx.neigh(); } if (was < 14.2 && t >= 14.2) { u.hopV = 1.6; S.confetti(u.x, (u.y || 0) + 1, u.z, ['#f4a6c4', '#e98f8f'], 4, S.heartGeo || S.starGeo, 1.2); } }
        // she looks up, wags, and thinks of the castle
        if (was < 15.5 && t >= 15.5) { const [lx, lz] = S.at([x + 1.4, z + .3]); sky.look = [lx, lz]; S.play(sky); sfx.chime();
          // where the castle really is (its island's middle, the keep 5 steps north of it): the light and the stars go there
          { const m = S.shared.keepAt; if (m) { kwx = m[0]; kwz = m[1]; const ox = wx - x, oz = wz - z; keepGlow.position.set(kwx - ox, m[2] - 1.25, kwz - oz + 1.15); keepGlow.rotation.y = -.35; starsG.position.set(kwx - ox - kx, 0, kwz - oz - kz); } }
          const [gx, gz] = S.at([x - .1, z + .45]), [bx, bz] = S.at([x + .7, z - .4]); girl.x = gx; girl.z = gz; girl.walking = false; if (u) { u.x = bx; u.z = bz; } }
        if (t >= 15.5 && t < 33) { if (kite) kite.g.visible = false; girl.face = SKYFACE; girl.view = 'side';
          if (u) { u.busy = true; u.view = 'side'; u.face = SKYFACE; u.lean = t < 18.5 ? Math.sin(t * 13) * .07 : u.lean * Math.exp(-dt * 4); if (t < 18.5 && Math.floor(t * 1.7) !== Math.floor((t - dt) * 1.7)) { u.hopV = 2; sfx.neigh(); } } }
        if (was < 16.3 && t >= 16.3 && u) castleThought.show(3.6, u, null, -1);
        // a whoosh, and there is the castle itself, far over the sea: its window at the top glowing warm under the stars
        if (was < 20 && t >= 20) { castleView.look = [kwx, kwz + .6]; S.play(castleView); S.cut(); sfx.whoosh(); }
        if (t >= 20 && t < 26) keepGlow.material.opacity = Math.min(.95, (t - 20) * 1.5) * (.7 + Math.sin(time * 3) * .3);
        if (was < 26 && t >= 26) { keepGlow.material.opacity = 0; S.play(sky); S.cut(); sfx.whoosh(); }   // and back to her on the hill
        // she tries to fly there, and plops down; and thinks of wings
        if (u) { if (was < 27.2 && t >= 27.2) { u.hopV = 5.2; sfx.whoosh(); }
          if (t >= 27.2 && t < 28.3) { u.x += dt * .4; u.z -= dt * .18; u.lean = -.25 * SKYFACE; }
          if (was < 28.3 && t >= 28.3) { sfx.thud(); u.lean = .38 * SKYFACE; S.confetti(u.x, (u.y || 0) + .1, u.z + .1, ['#d8c9a8', '#efe6d4', '#c3d39a'], 12, undefined, 1.8); }
          if (t >= 28.3 && t < 30.4) u.lean = .38 * SKYFACE * Math.max(0, 1 - Math.max(0, t - 29.4)); }
        if (was < 29 && t >= 29 && u) wingThought.show(3.4, u, null, -1);
        castleThought.step(dt); wingThought.step(dt);
        if (was < 33 && t >= 33) { hatching = -1; looked++; keepGlow.material.opacity = 0; if (kite) kite.g.visible = true; if (u) { u.busy = false; u.lean = 0; } sunTo = sunK = 0; taps = 0; face(0); blanket.visible = false; if (song && song.stop) song.stop(); S.stopPlay(); setTimeout(() => S.morning(), 2500); } }
      // the stars over the sea come out at night
      starsG.visible = eve > .05; starMat.opacity = Math.max(0, (eve - .3) / .7) * (.8 + Math.sin(time * 2) * .1);
    },
  };
}
