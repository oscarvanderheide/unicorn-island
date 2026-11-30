// The boat to the rainbow island (Oscar: "in pixel art we had the boat to get to the island where we eat the fruit ...
// bring that back"). A short jetty stands on the beach and one on the rainbow island far out at sea; a little blue rowing
// boat lies at one of them. She sails it herself (Oscar: "we should also be able to control the boat we need to get to
// candy island initially ourselves ... we need to travel further over sea and encounter things"):
//   the boat     a tap (or ✕ near it): she walks out on the jetty and climbs in, her unicorn hops in behind
//   sailing      the stick or the arrows steer as when she walks; a tap on the water rows there, a finger held down on the
//                water steers towards it. The oars go as fast as the boat. Land and jetties stop it (it bumps, gently)
//   arriving     near any jetty the boat glides in by itself and she steps out on it. Every island but the castle's and
//                the snow island has one (Oscar: "keep the jetties at the other islands we can then travel by boat"):
//                the beach, the rainbow island, and the village, the meadow and the forest (jetty.js)
//   far side     if she stands at the end of a jetty and the boat lies at another, it rows off and comes in to fetch her
//   no oars      at first the boat has none (Oscar, 2026-11-29: the story without the hookshot): they lie on the sea's
//                bottom under the pier (set-duik.js). A tap on the boat then: she walks out, looks in, and thinks of the
//                oars under the waves. With them found, they lie in the boat and it goes
//   the band     after the last ring, on the way to the sunk island: only onwards, east, in a band, while the sea rumbles (voyage.js)
// The boat belongs to no island (S.world): it is on the water between them, and never put away with one.
import { THREE, paper, WATER_Y } from './kit.js';
import { bubbleOver, THOUGHTS } from './bubble.js';
import { ANIMALS2 } from './animals2.js';

const m3 = (geo, col) => { const m = new THREE.Mesh(geo, paper(col)); m.castShadow = m.receiveShadow = true; return m; };
const SPEED = 3.4, TURN = 2.4, DOCK = 2.8;

/** `ends0`: the beach's and the rainbow island's jetties in the world's measure, each { name, stand: [x, z] where she gets in
 *  and out, moor: [x, z] where the boat lies }; the other islands' come from S.shared.jetties (jetty.js), when they are built */
export function ferry(S, ends0) {
  const { girl, uni, sfx } = S, g = new THREE.Group(); S.world(g);
  const hull = [[-1.0, 0], [-.7, .34], [.55, .36], [1.05, 0], [.55, -.36], [-.7, -.34]].map(([px, pz]) => new THREE.Vector2(px, pz)), sh = new THREE.Shape(hull), inner = new THREE.Shape(hull.map(v => v.clone().multiplyScalar(.82)));
  const body = m3(new THREE.ExtrudeGeometry(sh, { depth: .3, bevelEnabled: false }), '#8fc3e0'); body.rotation.x = -Math.PI / 2; g.add(body);
  const rim = m3(new THREE.ExtrudeGeometry(sh, { depth: .04, bevelEnabled: false }), '#fbf5ea'); rim.rotation.x = -Math.PI / 2; rim.position.y = .3; rim.scale.set(1.03, 1.03, 1); g.add(rim);
  const deck = m3(new THREE.ShapeGeometry(inner), '#e8d5b0'); deck.rotation.x = -Math.PI / 2; deck.position.y = .345; g.add(deck);
  for (const px of [-.3, .35]) { const seat = m3(new THREE.BoxGeometry(.16, .04, .6), '#c79a66'); seat.position.set(px, .37, 0); g.add(seat); }
  const oars = [-1, 1].map(s => { const o = new THREE.Group(); o.position.set(.05, .42, s * .3); g.add(o); const shaft = m3(new THREE.BoxGeometry(1.2, .035, .05), '#c79a66'); o.add(shaft); const bl = m3(new THREE.BoxGeometry(.3, .03, .14), '#e98f8f'); bl.position.set(-.62, 0, 0); o.add(bl); return { o, s }; });
  // a little pennant on a stick at the bow, so she can see which way it points
  { const st = m3(new THREE.CylinderGeometry(.012, .012, .7, 5), '#8d6a48'); st.position.set(.85, .65, 0); g.add(st);
    const fl = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(-.32, -.08), new THREE.Vector2(0, -.16)])), paper('#f4a6c4', { side: THREE.DoubleSide })); fl.position.set(.85, .98, 0); fl.userData.live = true; g.add(fl); g.userData.flag = fl; }
  const think = bubbleOver(S, 'gedachte-roeispanen', THOUGHTS.roeispanen, 0, 1.1), thinkParrot = bubbleOver(S, 'gedachte-papegaai', ANIMALS2.papegaai, 0, 1.1), oarsOk = () => !!S.gear.oars && S.gear.parrotOar !== 'taken'; let wished = 0, oarGone = false, oarOut = 0;   // (the parrot on the candy island has one of them: parrotoar.js)
  let at = 0, mode = null, t = 0, from = null, to = null, crossings = 0, empty = false, wait = 0, left = false, bumps = 0, fetchTo = -1;
  let ends = ends0; const allEnds = () => { const more = (S.shared.jetties || []).filter(j => !ends0.some(e => e.name === j.name)); if (ends.length !== ends0.length + more.length) ends = [...ends0, ...more]; return ends; };
  const boat = { x: 0, z: 0, a: 0, v: 0 };   // where the boat is and which way it points (a: as atan2(-dz, dx), so rotation.y = a)
  const dock = i => { const [mx, mz] = ends[i].moor, [sx, sz] = ends[i].stand; return { x: mx, z: mz, a: Math.atan2(-(sz - mz), sx - mx) }; };   // moored: its bow to the jetty
  const place = (x, z, a, bob) => { boat.x = x; boat.z = z; boat.a = a; g.position.set(x, WATER_Y + bob, z); g.rotation.set(0, a, Math.sin(bob * 9) * .05); };
  { const d = dock(0); place(d.x, d.z, d.a, 0); }
  const oarsGo = (k, time) => { for (const { o, s } of oars) { o.rotation.y = s * (.2 + Math.sin(time * 4.4) * .45 * k); o.rotation.z = Math.cos(time * 4.4) * .12 * k; } };
  const seat = () => {   // she sits in the middle, her unicorn behind her
    const fx = Math.cos(boat.a), fz = -Math.sin(boat.a);
    girl.x = boat.x + fx * .05; girl.z = boat.z + fz * .05 + .05; girl.lift = WATER_Y + .4 - girl.y; girl.poseName = 'sit'; girl.view = 'side'; if (Math.abs(fx) > .2) girl.face = Math.sign(fx);
    if (!uni.away) { uni.busy = true; uni.x = boat.x - fx * .55; uni.z = boat.z - fz * .55; uni.lift = WATER_Y + .36 - uni.y; uni.face = girl.face; }
  };
  const SAIL = { span: 19, tall: 12, rise: .46, riseTall: .62, dof: .35, range: 4, fx: 1, fz: 1, lag: 1 }, LOW = { span: 9.5, tall: 6.5, rise: .1, riseTall: .16, ly: .5, yaw: -.85, dof: .5, range: 3, fx: 1, fz: 1, lag: 1 };   // (yaw: from the south-west, so the island stands before her)
  let cine = null, lane = null;   // (lane: the band after the last ring, { x0, z0, ux, uz, half, shake }: voyage.js)   // (the voyage may take the camera for a while: { look, shot, rate })
  // the island rising under the boat (voyage.js): a rumble, then the boat is thrown up into the sky; she and her unicorn fly
  // in a high arc, she onto the top of the rainbow (set-regenboog.js), it down beside it, and the boat tumbles over and comes
  // down with a splash by the island's jetty, where it lies for her (Oscar: "its ok to just have the boat at the jetty")
  let blastQ = null;
  const remember = () => { S.gear.boat = ends[at].name; };   // (where the boat lies is kept in the save: she is never left on an island without it)
  const toy = { look: [0, 0], shot: SAIL, rate: 1.2, steer: true, at: () => [boat.x, boat.z], step(dt, inp) {
    t += dt;
    if (mode === 'in') {   // she climbs in from the jetty, her unicorn hops in behind
      const k = Math.min(1, t / .5), [sx, sz] = ends[at].stand; girl.x = sx + (boat.x - sx) * k; girl.z = sz + (boat.z + .05 - sz) * k; girl.lift = Math.sin(k * Math.PI) * .4 + (WATER_Y + .4 - girl.y) * k; girl.poseName = k > .5 ? 'sit' : null; girl.view = 'side';
      if (!uni.away) { uni.busy = true; uni.x = girl.x - .5; uni.z = girl.z - .02; uni.lift = Math.sin(k * Math.PI) * .5 + (WATER_Y + .36 - uni.y) * k; }
      if (k >= 1) { mode = 'sail'; t = 0; left = false; boat.v = 0; sfx.splash(); } return; }
    if (mode === 'sail') {
      // steering: turn towards where she wants to go, row faster the straighter the boat points there; let go and it drifts to a stop
      let m = inp.move, pull = 0;
      // in the band after the last ring (voyage.js): only onwards. Steering back is not heard, and with nothing to steer the sea carries her on, slowly
      if (lane) { const la = Math.atan2(-lane.uz, lane.ux); let d0 = m ? Math.atan2(-m[1], m[0]) - la : 0; d0 = Math.atan2(Math.sin(d0), Math.cos(d0));
        if (!m || Math.cos(d0) < -.2) { m = [lane.ux, lane.uz]; pull = 1; } else { const w = la + Math.max(-.6, Math.min(.6, d0)); m = [Math.cos(w), -Math.sin(w)]; } }
      if (m) { const want = Math.atan2(-m[1], m[0]); let d = want - boat.a; d = Math.atan2(Math.sin(d), Math.cos(d)); boat.a += Math.sign(d) * Math.min(Math.abs(d), TURN * dt); boat.v += ((pull ? 1.1 : SPEED) * Math.max(.25, Math.cos(d)) - boat.v) * Math.min(1, dt * 1.6); }
      else boat.v *= Math.exp(-dt * 1.1);
      const fx = Math.cos(boat.a), fz = -Math.sin(boat.a); let nx = boat.x + fx * boat.v * dt, nz = boat.z + fz * boat.v * dt;
      // (and it keeps to the band: never further to the side than `half`, never back behind where it began)
      if (lane) { const sx = -lane.uz, sz = lane.ux, side = (nx - lane.x0) * sx + (nz - lane.z0) * sz, on = (nx - lane.x0) * lane.ux + (nz - lane.z0) * lane.uz, cs = Math.max(-lane.half, Math.min(lane.half, side)), co = Math.max(0, on);
        nx = lane.x0 + lane.ux * co + sx * cs; nz = lane.z0 + lane.uz * co + sz * cs; }
      // land ahead (the bow and both sides of it): it bumps and stops
      if (boat.v > .05 && [0, .45, -.45].some(o => S.dry(nx + fx * 1.15 - fz * o, nz + fz * 1.15 + fx * o))) { if (boat.v > .8) { sfx.thud(); bumps++; S.confetti(nx + fx * 1.1, WATER_Y + .2, nz + fz * 1.1, ['#cfeaf0', '#f6efe2'], 8, undefined, 1.6); } boat.v = 0; }
      else place(nx, nz, boat.a, Math.sin(t * 3) * .03 + (lane ? (Math.sin(t * 29) * .05 + Math.sin(t * 17) * .03) * lane.shake : 0));
      if (Math.hypot(boat.x - ends[at].moor[0], boat.z - ends[at].moor[1]) > DOCK + 2) left = true;
      oarsGo(Math.min(1, boat.v / SPEED), t * (.6 + boat.v / SPEED));
      if (boat.v > .8 && Math.floor(t * 1.6) !== Math.floor((t - dt) * 1.6)) { sfx.swish(1); S.confetti(boat.x - fx * 1.0, WATER_Y + .15, boat.z - fz * 1.0 + .2, ['#cfeaf0', '#f6efe2'], 4, undefined, 1.1); }
      seat(); toy.look = [boat.x + fx * 2.5, boat.z + fz * 1.5];
      // the camera: as the voyage asks (the island rising: far back), or low over the water as she comes in to a jetty far out,
      // so the island stands tall over her (Oscar: "when we get close to the part where we can park our boat we can get the
      // camera low again for a different sensation of scale")
      const far = ends.findIndex(e => e.low && Math.hypot(boat.x - e.moor[0], boat.z - e.moor[1]) < 13 && (!e.open || e.open()));
      if (cine) { toy.look = cine.look; toy.shot = cine.shot; toy.rate = cine.rate || .5; }
      else if (far >= 0) { const [jx, jz] = ends[far].moor; toy.look = [boat.x * .4 + jx * .6, boat.z * .4 + jz * .6]; toy.shot = LOW; toy.rate = .8; }
      else { toy.shot = SAIL; toy.rate = 1.2; }
      // near a jetty (the other one, or back at her own once she has been out): in it glides by itself
      for (let i = 0; i < ends.length; i++) { if (i === at && !left) continue; if (ends[i].open && !ends[i].open()) continue; if (Math.hypot(boat.x - ends[i].moor[0], boat.z - ends[i].moor[1]) < DOCK) { mode = 'dock'; t = 0; from = { ...boat }; to = dock(i); at = i; remember(); sfx.chime(); break; } }
      return; }
    if (mode === 'blast') { const B = blastQ; B.t += dt; const T = B.t;
      if (T < B.wait) {   // the rumble: the water boils round the boat, it shakes
        place(boat.x, boat.z, boat.a, Math.sin(T * 34) * .05 * T); seat(); boat.v = 0; oarsGo(0, t);
        if (Math.floor(T * 8) !== Math.floor((T - dt) * 8)) { const a = Math.random() * 6.283, r = 1 + Math.random() * 1.5; S.confetti(boat.x + Math.cos(a) * r, WATER_Y + .1, boat.z + Math.sin(a) * r, ['#cfeaf0', '#ffffff', '#9fd3e0'], 6, undefined, 2.4); sfx.splash(); }
        toy.look = [boat.x, boat.z]; toy.shot = { span: 15, tall: 10, rise: .3, riseTall: .45, dof: .3, range: 5, fx: 1, fz: 1, lag: 1 }; toy.rate = 1.2; return; }
      if (!B.up) { B.up = true; B.from = { x: boat.x, z: boat.z, a: boat.a, ux: uni.x, uz: uni.z }; B.onUp(); sfx.whoosh(); S.confetti(boat.x, WATER_Y + .8, boat.z, ['#cfeaf0', '#ffffff', '#9fd3e0', '#8fc3e0'], 30, undefined, 4.2); }
      const k = Math.min(1, (T - B.wait) / 2.8), e = k, top = 8.5, [tx, ty, tz] = B.to;   // (up high, then down onto the arch's top)
      const gy = WATER_Y + .4 + (ty - WATER_Y - .4) * e + Math.sin(k * Math.PI) * top;
      girl.x = B.from.x + (tx - B.from.x) * e; girl.z = B.from.z + (tz - B.from.z) * e; girl.lift = gy - girl.y; girl.view = 'side'; girl.face = tx >= B.from.x ? 1 : -1; girl.poseName = k < .8 ? 'up' : 'sit'; girl.lean = k < .8 ? -k / .8 * Math.PI * 2 * girl.face : 0;   // (a somersault on the way)
      if (!uni.away) { const ku = Math.min(1, k * 1.02), [ux, uz] = B.uniTo, uy = WATER_Y + .36 + (B.uniY - WATER_Y - .36) * ku + Math.sin(ku * Math.PI) * (top - 1); uni.busy = true; uni.x = B.from.ux + (ux - B.from.ux) * ku; uni.z = B.from.uz + (uz - B.from.uz) * ku; uni.lift = uy - uni.y; uni.face = girl.face; uni.lean = Math.sin(k * Math.PI) * .4 * -uni.face; }
      toy.look = [girl.x, girl.z]; toy.shot = { span: 26, tall: 18, rise: .2, riseTall: .34, ly: gy + (k < .5 ? 1.2 : .2), dof: .15, range: 10, fx: 1, fz: 1, lag: 1 }; toy.rate = 4;   // (a little ahead of her on the way up: she goes up fast)
      if (Math.floor(T * 6) !== Math.floor((T - dt) * 6)) S.confetti(girl.x, gy + .3, girl.z, ['#fbf7ee', '#e98f8f', '#f2d86b', '#8fc3e0'], 2, S.starGeo, .8);
      { const kb = Math.min(1, k / .85), d = dock(B.at), by = Math.sin(kb * Math.PI) * (top + 1.5);   // the boat: tumbling over in the air, down by the island's jetty
        boat.x = B.from.x + (d.x - B.from.x) * kb; boat.z = B.from.z + (d.z - B.from.z) * kb; g.position.set(boat.x, WATER_Y + by, boat.z); g.rotation.set(kb < 1 ? kb * Math.PI * 2 : 0, B.from.a + (d.a - B.from.a) * kb, kb < 1 ? kb * Math.PI * 1.3 : 0); oarsGo(kb < 1 ? 1 : 0, T * 3);
        if (kb >= 1 && !B.splashed) { B.splashed = true; at = B.at; remember(); place(d.x, d.z, d.a, 0); sfx.splash(); S.confetti(d.x, WATER_Y + .3, d.z, ['#cfeaf0', '#ffffff', '#9fd3e0'], 20, undefined, 3.2); } }
      if (k >= 1) { mode = null; blastQ = null; girl.lean = 0; if (!uni.away) { uni.lift = 0; uni.lean = 0; uni.busy = false; uni.hopV = 3; } sfx.thud(); B.onLand(); }
      return; }
    if (mode === 'dock') {   // gliding in, bow to the jetty
      const k = Math.min(1, t / 1.1), e = k * k * (3 - 2 * k); let d = to.a - from.a; d = Math.atan2(Math.sin(d), Math.cos(d));
      place(from.x + (to.x - from.x) * e, from.z + (to.z - from.z) * e, from.a + d * e, Math.sin(t * 3) * .02); oarsGo(1 - k, t); seat(); toy.look = [boat.x, boat.z];
      if (k >= 1) { mode = 'out'; t = 0; crossings++; } return; }
    if (mode === 'out') {   // out onto the jetty
      const k = Math.min(1, t / .5), [sx, sz] = ends[at].stand; girl.x = boat.x + (sx - boat.x) * k; girl.z = boat.z + (sz - boat.z) * k; girl.lift = (WATER_Y + .4 - girl.y) * (1 - k) + Math.sin(k * Math.PI) * .4; girl.poseName = null;
      if (!uni.away) { uni.x = girl.x - .8; uni.z = girl.z + .2; uni.lift = (WATER_Y + .36 - uni.y) * (1 - k) + Math.sin(k * Math.PI) * .5; }
      if (k >= 1) { mode = null; girl.lift = 0; uni.lift = 0; S.stopPlay(); sfx.hop(); } }
  } };
  const board = () => { if (S.playing() || mode || empty) return; const [sx, sz] = ends[at].stand; if (!oarsOk()) { S.walkThen(sx, sz, () => { wished++; girl.face = Math.sign(boat.x - girl.x) || 1; (S.gear.parrotOar === 'taken' ? thinkParrot : think).show(3, girl); sfx.rustle(); }, .9); return; } S.walkThen(sx, sz, () => { if (S.playing() || mode) return; mode = 'in'; t = 0; toy.look = [boat.x, boat.z]; S.play(toy); sfx.hop(); }, .9); };
  S.tap(g, () => { if (!mode && !empty && Math.hypot(girl.x - ends[at].stand[0], girl.z - ends[at].stand[1]) < 10) board(); }, 'boot');
  const outOf = i => { const [mx, mz] = ends[i].moor, [sx, sz] = ends[i].stand, l = Math.hypot(mx - sx, mz - sz) || 1; return [(mx - sx) / l, (mz - sz) / l]; };   // (from that jetty out to sea)
  const oarAt = i => { const o = oars[i].o, w = p => { const v = o.localToWorld(new THREE.Vector3(p, 0, 0)); return [v.x, v.y, v.z]; }; return { handle: w(.6), blade: w(-.62) }; };
  return { toy, oarAt, oarGone: b => { oarGone = b; }, oarOut: d => { oarOut = d; }, goTo: (x, z) => { boat.x = x; boat.z = z; }, cine: o => { cine = o; }, lane: o => { lane = o; }, blast: o => { if (mode !== 'sail') return false; allEnds(); cine = null; lane = null; mode = 'blast'; blastQ = { t: 0, up: false, wait: 1.5, at: Math.max(0, ends.findIndex(e => e.name === 'regenboog')), ...o }; sfx.whoosh(); return true; },
    state: () => ({ oars: oarsOk(), wished, wishing: think.on(), at, lies: ends[at].name, mode, lane: !!lane, crossings, empty, bumps, cine: !!cine, stands: ends.map(e => e.stand), moors: ends.map(e => e.moor), names: ends.map(e => e.name), boat: [boat.x, boat.z], v: boat.v }), boat, step({ dt, time }) {
    allEnds(); think.step(dt); thinkParrot.step(dt); for (const { o, s } of oars) { o.visible = !!S.gear.oars && !(s > 0 && (oarGone || S.gear.parrotOar === 'taken')); if (s > 0) o.position.x = .05 + oarOut; }
    // where the save says it lies (and back at the beach in a new story round, paper.js goHome)
    if (!mode && !empty) { const i = ends.findIndex(e => e.name === (S.gear.boat || 'strand')); if (i >= 0 && i !== at && (!ends[i].open || ends[i].open())) at = i; }
    if (!mode && !empty) { const d = dock(at); place(d.x, d.z, d.a, Math.sin(time * 1.6) * .025);
      // she waits at the end of another jetty: the boat rows off out to sea, and comes in to fetch her there
      const j = !oarsOk() ? -1 : ends.findIndex((e, i) => i !== at && (!e.open || e.open()) && Math.hypot(girl.x - e.stand[0], girl.z - e.stand[1]) < 1.2);
      wait = j >= 0 && !S.playing() ? wait + dt : 0; if (j >= 0 && wait > .8) { empty = true; t = 0; fetchTo = j; const [ox, oz] = outOf(at); from = dock(at); to = { x: from.x + ox * 9, z: from.z + oz * 9 }; sfx.swish(1); } }
    else if (empty) { t += dt; const T = Math.hypot(to.x - from.x, to.z - from.z) / 4.5, k = Math.min(1, t / T), e = k * k * (3 - 2 * k), x = from.x + (to.x - from.x) * e, z = from.z + (to.z - from.z) * e;
      place(x, z, Math.atan2(-(to.z - from.z), to.x - from.x), Math.sin(t * 3) * .03); oarsGo(1, t);
      if (k >= 1) { if (fetchTo >= 0) { const [ox, oz] = outOf(fetchTo), d = dock(fetchTo); from = { x: d.x + ox * 10, z: d.z + oz * 10 }; to = d; t = 0; at = fetchTo; fetchTo = -1; remember(); }   // (out of sight, then in from the open sea to her jetty)
        else empty = false; } }
    const fl = g.userData.flag; fl.rotation.y = Math.sin(time * 3) * .4 + (mode === 'sail' ? Math.PI * .1 * Math.min(1, boat.v) : 0);
  } };
}
