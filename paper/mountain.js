// Two quiet hints on the meadow of where the story goes next (Oscar, 2026-11-29: "add like a mountain thing we can climb
// (perhaps where the waterfall is as well) ... and then the view changes to have camera low to the ground pointing to the
// sky so we see the girls and unicorns back and then in the sky we see a constellation lighting up one star at a time. and
// thats it. and since meadow is close to the castle and there is a path to the east allready, we should have the unicorn
// shown the thinking bubble with the wings"):
//   summit     at the top of the waterfall's mountain, in the evening (Oscar: "dont [start it by itself] ... let the icon to
//              change to night draw our attention": by day the sky button wiggles while she is up there): she and her
//              unicorn stand side by side with their backs to us, the camera low behind them looking out east over the sea at
//              the castle far off, a warm light in its window (Oscar: "can we somehow make the castle also visible?"), and
//              star by star a picture lights up in the sky above it, with a note each: a big unicorn (the very same one the stars on
//              the castle's tower will draw at the end). Her baby hops and hops, and from then on it is restless to go east
//   wish       at the meadow's east end, where the path goes on towards the castle, a lookout of planks out over the water
//              with a bench on it: while she has no wings yet and stands (or sits) on it, her baby looks out east and its thought
//              bubble of wings stays up for as long as she is there (Oscar: it was too short to see)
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
  const look = { look: [wx, wz - 1.2], rate: .7, shot: { span: 12, tall: 9, rise: .03, riseTall: .05, ly: 3.4, min: 3, yaw: 0, fx: 1, fz: 1, lag: 1, dof: .15, range: 8 }, step() { } };
  let t = -1, armed = true, wasNight = false, shown = 0, wished = false;
  const night = bubbleOver(S, 'gedachte-nacht', THOUGHTS.nacht, 0, 1.75);   // by day up here: her baby thinks of the night sky (and the sky button wiggles)
  const done = () => { t = -1; sky.visible = false; keepGlow.material.opacity = keepHalo.material.opacity = 0; for (const l of lines) { sky.remove(l.m); l.m.geometry.dispose(); } lines.length = 0; for (const b of big) b.on = 0; const u = S.uni; if (u) u.busy = false; S.stopPlay(); S.shared.sawStars = true; };   // (it stays evening: she chose it)
  return { state: () => ({ on: t >= 0, t: +t.toFixed(1), shown, stars: big.filter(b => b.on).length, wish: night.on() }), step({ dt, time }) {
    const here = on(girl.x, girl.z) && Math.abs((S.heightAt(girl.x, girl.z) ?? 0) - ay) < .2;
    if (!here && t < 0) armed = true;
    night.step(dt);
    const day = here && t < 0 && S.eve() < .5, u0 = S.uni, by = u0 && !u0.away ? u0 : girl;
    if (day) { S.nudgeSky(); if (!wished) { wished = true; night.show(1, by, null, -1); sfx.neigh ? sfx.neigh() : 0; } night.keep(.6); }   // by day up here: the sky button asks to be pressed, and her baby thinks of the night
    else { wished = false; if (night.on()) night.hide(); }
    if (here && armed && t < 0 && !S.playing() && !girl.walking && S.eve() > .5) { armed = false; t = 0; shown++; wasNight = true; sfx.chime();
      // look out towards the castle: the camera behind them, the picture in the sky over the castle, a glow at its keep
      const k = S.shared.keepAt; if (k) { const dx = k[0] - wx, dz = k[1] - wz, L = Math.hypot(dx, dz) || 1; dir = [dx / L, dz / L];
        keepGlow.position.set(k[0] - dir[0] * 1.2, k[2] - 1.0, k[1] - dir[1] * 1.2); keepHalo.position.set(k[0] - dir[0] * 1.3, k[2] - .6, k[1] - dir[1] * 1.3); }
      const yaw = Math.atan2(-dir[0], -dir[1]); look.shot.yaw = yaw; look.look = [wx + dir[0] * 1.2, wz + dir[1] * 1.2]; keepGlow.rotation.y = keepHalo.rotation.y = yaw;
      // (the picture higher, and the camera looks further up: the horn touched the top, the hooves the castle's tower. Oscar)
      sky.position.set(ax + dir[0] * 9.5, ay + 4.1, az + dir[1] * 9.5); sky.rotation.y = yaw; S.play(look); sky.visible = true;
      // side by side, across the way she looks, a step towards the castle
      const px = -dir[1], pz = dir[0], [gx, gz] = S.at([ax + px * .45 + dir[0] * .3, az + pz * .45 + dir[1] * .3]), [bx, bz] = S.at([ax - px * .5 + dir[0] * .3, az - pz * .5 + dir[1] * .3]);
      girl.x = gx; girl.z = gz; const u = S.uni; if (u && !u.away) { u.busy = true; u.x = bx; u.z = bz; } }
    if (t < 0) return; const was = t; t += dt;
    girl.view = 'back'; girl.poseName = null; const u = S.uni; if (u && !u.away) { u.view = 'back'; u.strolling = false; }
    dustMat.opacity = Math.min(.9, t / 2) * (.7 + Math.sin(time * 2) * .2);
    { const g = Math.min(1, t / 3) * (t > 19 ? Math.max(0, 1 - (t - 19)) : 1); keepGlow.material.opacity = g * (.8 + Math.sin(time * 3) * .2); keepHalo.material.opacity = g * .18; }
    // star by star, a note each, a line running from the last
    big.forEach((b, i) => { const at = 2.4 + i * .5; if (was < at && t >= at) { b.on = 1; sfx.note(NOTES[i]); if (i > 0) lineTo(big[i - 1], b); }
      const want = b.on ? 1 : .18; b.s.material.opacity += (want - b.s.material.opacity) * Math.min(1, dt * 5); b.glow.material.opacity += ((b.on ? .3 + Math.sin(time * 3 + i) * .08 : 0) - b.glow.material.opacity) * Math.min(1, dt * 4); b.g.scale.setScalar(b.on ? 1.2 : 1); });
    // the last line, back to the first star, on a beat and a note of its own (Oscar: one sound made two lines appear, it looked buggy)
    { const at = 2.4 + big.length * .5; if (was < at && t >= at) { lineTo(big[big.length - 1], big[0]); sfx.note(NOTES[0] * 2); } }
    for (const l of lines) { l.t = Math.min(1, l.t + dt * 2.4); l.m.material.opacity = .8; l.m.scale.x = Math.max(.001, l.L * l.t); l.m.position.set(l.a.x + Math.cos(l.m.rotation.z) * l.L * l.t / 2, l.a.y + Math.sin(l.m.rotation.z) * l.L * l.t / 2, .01); }
    alive.material.opacity = t > 14.4 ? Math.min(.36, (t - 14.4) / 2.5) : 0;   // (and then it is plainly a unicorn)
    if (u && !u.away) [15, 15.9, 16.8, 18.2, 19.1].forEach((at, i) => { if (was < at && t >= at) { u.hopV = 2.2 + (i % 2) * .5; if (i % 2 === 0) sfx.neigh(); } });   // (when the picture is whole, her unicorn hops and hops: it wants to go there)
    if (t > 21) done();
  } };
}

/** at the meadow's east end (`east(x, z)`: is this spot there?), while she has no wings: her baby looks east and thinks of wings */
export function wingWish(S, east, sitting = () => false) {
  const think = bubbleOver(S, 'gedachte-vleugels-oost', THOUGHTS.vleugels, 0, 1.25); let shown = 0, there = false, fidget = 2;
  return { state: () => ({ shown, on: think.on(), there }), step({ dt }) {
    think.step(dt);
    const u = S.uni, girl = S.girl, ok = u && !u.away && !u.busy && !S.gear.wings && S.quest.stage === 'baby' && (!S.playing() || sitting());
    // after the stars on the mountain: restless, now and then a hop and a look east (while it is with her)
    if (ok && S.shared.sawStars && !there) { fidget -= dt; if (fidget <= 0) { fidget = 3 + Math.random() * 2.5; u.hopV = 1.9; u.face = 1; if (Math.random() < .5) S.sfx.neigh(); } }
    const on = ok && east(girl.x, girl.z);
    if (on && !there) { shown++; u.face = 1; u.hopV = 2; S.sfx.neigh(); think.show(1, u, null, -1); }   // she steps onto the lookout: it looks east and thinks of wings
    if (on) { think.keep(.6); u.face = 1; }   // and goes on thinking of them while she stays
    there = on;
  } };
}
