// Two quiet hints on the meadow of where the story goes next (Oscar, 2026-11-29: "add like a mountain thing we can climb
// (perhaps where the waterfall is as well) ... and then the view changes to have camera low to the ground pointing to the
// sky so we see the girls and unicorns back and then in the sky we see a constellation lighting up one star at a time. and
// thats it. and since meadow is close to the castle and there is a path to the east allready, we should have the unicorn
// shown the thinking bubble with the wings"):
//   summit     at the top of the waterfall's mountain, the first time each visit up there: the evening comes, she and her
//              unicorn stand side by side with their backs to us, the camera low behind them looking out east over the sea at
//              the castle far off, a warm light in its window (Oscar: "can we somehow make the castle also visible?"), and
//              star by star a picture lights up in the sky above it, with a note each: a big unicorn (the very same one the stars on
//              the castle's tower will draw at the end). A moment more, and the day comes back
//   wish       at the meadow's east end, where the path goes on towards the castle: while she has no wings yet, her baby
//              stops, looks out east, and a thought bubble shows wings
import { THREE, card, sunPts, PAPER } from './kit.js';
import { cutout, FIGS } from './figures.js';
import { bubbleOver, THOUGHTS } from './bubble.js';
import { UNICORN_STARS as DOTS, STAR_NOTES as NOTES } from './constellation.js';


/** the top of the mountain: `on(x, z)` says whether a spot (the world's measure) is on its top; at: its middle, [x, y, z] in the set's measure */
export function summit(S, on, at) {
  const { girl, sfx } = S, [ax, ay, az] = at, [wx, wz] = S.at([ax, az]);
  // the picture in the sky, far behind the mountain (north), facing the camera; and little stars round it
  const sky = new THREE.Group(); sky.position.set(ax, ay + 3.0, az - 9.5); sky.userData.live = true; sky.visible = false; S.root.add(sky);
  const PX = .0128, SQ = 1, pos = ([u, v]) => [-(u - 140) * PX, (142 - v) * PX * SQ];   // (facing left, as on the tower)
  const lit = c => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false });
  const big = DOTS.map(p => { const [x, y] = pos(p), g = new THREE.Group(); g.position.set(x, y, 0); sky.add(g);
    const s = card(sunPts(.16, 4).map(([a, b], i) => [a * (i % 2 ? .36 : 1), b * (i % 2 ? .36 : 1)]), .01, lit('#fff6d0')); g.add(s);
    const glow = new THREE.Mesh(new THREE.CircleGeometry(.09, 20), lit('#ffe9a8')); glow.position.z = -.01; g.add(glow); return { g, s, glow, x, y, on: 0 }; });
  const lines = [];
  const lineTo = (a, b) => { const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy), m = new THREE.Mesh(new THREE.PlaneGeometry(1, .04), lit('#ffe9a8')); m.rotation.z = Math.atan2(dy, dx); sky.add(m); lines.push({ m, a, L, t: 0 }); };
  // when the last star is lit, her mama's own drawing glows in faintly inside the stars (as on the castle's tower)
  const tex = new THREE.CanvasTexture(cutout(FIGS.grown.w, FIGS.grown.h, c => FIGS.grown.draw(c, 0), PAPER, 1)); tex.colorSpace = THREE.SRGBColorSpace;
  const alive = new THREE.Mesh(new THREE.PlaneGeometry(FIGS.grown.w * PX, FIGS.grown.h * PX * SQ), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false })); alive.scale.x = -1; alive.position.z = -.02; sky.add(alive);
  const dust = new THREE.Group(); sky.add(dust); const dustMat = lit('#fbf5ea');
  for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(.03 + (i % 3) * .02, 6), dustMat); m.position.set(((i * 37) % 100) / 100 * 22 - 11, ((i * 53) % 100) / 100 * 9 - 3, -.05); dust.add(m); }
  // the camera: low behind them, looking out north at the sky; they stand with their backs to it at the bottom of the picture
  // the castle far off: a warm glow at its keep while she looks
  const keepGlow = new THREE.Mesh(new THREE.CircleGeometry(.55, 24), new THREE.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: 0, depthWrite: false })); keepGlow.userData.live = true; S.world(keepGlow);
  const keepHalo = new THREE.Mesh(new THREE.CircleGeometry(1.2, 28), new THREE.MeshBasicMaterial({ color: '#ffe7b0', transparent: true, opacity: 0, depthWrite: false })); keepHalo.userData.live = true; S.world(keepHalo);
  let dir = [0, -1];   // which way she looks: towards the castle (found when she gets to the top)
  const look = { look: [wx, wz - 1.2], rate: .7, shot: { span: 10, tall: 7.5, rise: .03, riseTall: .05, ly: 3.0, min: 3, yaw: 0, fx: 1, fz: 1, lag: 1, dof: .15, range: 8 }, step() { } };
  let t = -1, armed = true, wasNight = false, shown = 0;
  const done = () => { t = -1; sky.visible = false; keepGlow.material.opacity = keepHalo.material.opacity = 0; for (const l of lines) { sky.remove(l.m); l.m.geometry.dispose(); } lines.length = 0; for (const b of big) b.on = 0; const u = S.uni; if (u) u.busy = false; S.stopPlay(); if (!wasNight) S.morning(); };
  return { state: () => ({ on: t >= 0, t: +t.toFixed(1), shown, stars: big.filter(b => b.on).length }), step({ dt, time }) {
    const here = on(girl.x, girl.z) && Math.abs((S.heightAt(girl.x, girl.z) ?? 0) - ay) < .2;
    if (!here && t < 0) armed = true;
    if (here && armed && t < 0 && !S.playing() && !girl.walking) { armed = false; t = 0; shown++; wasNight = S.eve() > .5; S.night(); sfx.chime();
      // look out towards the castle: the camera behind them, the picture in the sky over the castle, a glow at its keep
      const k = S.shared.keepAt; if (k) { const dx = k[0] - wx, dz = k[1] - wz, L = Math.hypot(dx, dz) || 1; dir = [dx / L, dz / L];
        keepGlow.position.set(k[0] - dir[0] * 1.2, k[2] - 1.0, k[1] - dir[1] * 1.2); keepHalo.position.set(k[0] - dir[0] * 1.3, k[2] - .6, k[1] - dir[1] * 1.3); }
      const yaw = Math.atan2(-dir[0], -dir[1]); look.shot.yaw = yaw; look.look = [wx + dir[0] * 1.2, wz + dir[1] * 1.2]; keepGlow.rotation.y = keepHalo.rotation.y = yaw;
      sky.position.set(ax + dir[0] * 9.5, ay + 3.6, az + dir[1] * 9.5); sky.rotation.y = yaw; S.play(look); sky.visible = true;
      // side by side, across the way she looks, a step towards the castle
      const px = -dir[1], pz = dir[0], [gx, gz] = S.at([ax + px * .45 + dir[0] * .3, az + pz * .45 + dir[1] * .3]), [bx, bz] = S.at([ax - px * .5 + dir[0] * .3, az - pz * .5 + dir[1] * .3]);
      girl.x = gx; girl.z = gz; const u = S.uni; if (u && !u.away) { u.busy = true; u.x = bx; u.z = bz; } }
    if (t < 0) return; const was = t; t += dt;
    girl.view = 'back'; girl.poseName = null; const u = S.uni; if (u && !u.away) { u.view = 'back'; u.strolling = false; }
    dustMat.opacity = Math.min(.9, t / 2) * (.7 + Math.sin(time * 2) * .2);
    { const g = Math.min(1, t / 3) * (t > 19 ? Math.max(0, 1 - (t - 19)) : 1); keepGlow.material.opacity = g * (.8 + Math.sin(time * 3) * .2); keepHalo.material.opacity = g * .18; }
    // star by star, a note each, a line running from the last
    big.forEach((b, i) => { const at = 2.4 + i * .5; if (was < at && t >= at) { b.on = 1; sfx.note(NOTES[i]); if (i > 0) lineTo(big[i - 1], b); if (i === big.length - 1) lineTo(b, big[0]); }
      const want = b.on ? 1 : .18; b.s.material.opacity += (want - b.s.material.opacity) * Math.min(1, dt * 5); b.glow.material.opacity += ((b.on ? .3 + Math.sin(time * 3 + i) * .08 : 0) - b.glow.material.opacity) * Math.min(1, dt * 4); b.g.scale.setScalar(b.on ? 1.2 : 1); });
    for (const l of lines) { l.t = Math.min(1, l.t + dt * 2.4); l.m.material.opacity = .8; l.m.scale.x = Math.max(.001, l.L * l.t); l.m.position.set(l.a.x + Math.cos(l.m.rotation.z) * l.L * l.t / 2, l.a.y + Math.sin(l.m.rotation.z) * l.L * l.t / 2, .01); }
    alive.material.opacity = t > 14.4 ? Math.min(.36, (t - 14.4) / 2.5) : 0;   // (and then it is plainly a unicorn)
    if (u && !u.away && was < 15 && t >= 15) { u.hopV = 2.2; sfx.neigh(); }   // (when the picture is whole, her unicorn gives a little hop)
    if (t > 21) done();
  } };
}

/** at the meadow's east end (`east(x, z)`: is this spot there?), while she has no wings: her baby looks east and thinks of wings */
export function wingWish(S, east) {
  const think = bubbleOver(S, 'gedachte-vleugels-oost', THOUGHTS.vleugels, 0, 1.25); let wait = 0, shown = 0;
  return { state: () => ({ shown, on: think.on() }), step({ dt }) {
    think.step(dt); wait = Math.max(0, wait - dt);
    const u = S.uni, girl = S.girl;
    if (wait > 0 || !u || u.away || u.busy || S.gear.wings || S.quest.stage !== 'baby' || S.playing() || !east(girl.x, girl.z)) return;
    wait = 22; shown++; u.face = 1; u.hopV = 2; S.sfx.neigh(); think.show(3.8, u, null, -1);
  } };
}
