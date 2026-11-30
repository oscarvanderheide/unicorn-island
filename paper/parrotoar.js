// The parrot and the oar (Oscar, 2026-11-30: "we need to start something on candy island and not be able to get off
// before we have it"). A prototype of the two parts he doubted: the parrot taking an oar, and drumming with it.
//   the grab     the first time the boat lies at the candy island's jetty while the parrot's feather is wanted, the camera
//                goes to the boat: the parrot flies in, lands on the jetty's end, grabs the handle of an oar in its beak
//                and tugs, three times; it pops loose and the parrot tumbles over backwards with it
//   the size     an oar is twice as long as the parrot, so it never lifts it: it drags it by the handle, walking backwards
//                in little hops and flaps, the blade scraping along behind with puffs of dust
//   the drums    it hops up onto the candy drums and plays them with the oar, held in its beak like a far too big
//                drumstick: up, and BONK on the drum beside it, loud and all over the place
//   her tune     she plays the drums herself: it stops, listens, and bonks her tune back with the oar, drum by drum.
//                After the third tune it is so happy it drags the oar back to the boat, pushes it in, and its feather
//                drifts down. Till then the boat cannot go (a tap on it: she thinks of the parrot)
// Kept in the save as gear.parrotOar: 'taken' (it has the oar, on the drums) or 'back'.
import { THREE, paper } from './kit.js';

const BEAK = [138, 72];   // (where the beak holds things, on the parrot's card: animals2.js drawPapegaai)
const SHAFT = 1.2, BLADE = .62;   // (the boat's oar, boat.js: a shaft 1.2 long, the blade's middle .62 from its middle)

/** parrot: the parrot toy (critters2.js), kit: the candy drums (feathers.js drums), perch: [x, z, height] in the set's measure */
export function oarThief(S, parrot, kit, perch) {
  const { girl, sfx } = S, f = parrot.f, root = S.root;
  // the oar, a copy of the boat's: shaft, a pink blade
  const oar = new THREE.Group(); oar.rotation.order = 'YZX'; oar.visible = false; oar.userData.live = true; root.add(oar);
  const m3 = (geo, col, x = 0) => { const m = new THREE.Mesh(geo, paper(col)); m.castShadow = true; m.position.x = x; oar.add(m); return m; };
  m3(new THREE.BoxGeometry(SHAFT, .035, .05), '#c79a66'); m3(new THREE.BoxGeometry(.3, .03, .14), '#e98f8f', -BLADE);
  const [px, pz] = S.at([perch[0], perch[1]]), PERCH = [px, pz, perch[2]];
  const v = new THREE.Vector3(), local = p => root.worldToLocal(v.set(p[0], p[1], p[2]).clone());
  /** the oar held at `grip` (distance along it from the blade's middle) at `hold`, its blade's middle at `tip` (world) */
  const lay = (hold, tip) => {
    const a = local(hold), b = local(tip), d = b.clone().sub(a), L = d.length() || 1; d.divideScalar(L);
    const mid = a.clone().add(d.clone().multiplyScalar(L - BLADE));   // (the oar's middle: BLADE short of the blade)
    oar.position.copy(mid); oar.rotation.set(0, Math.atan2(d.z, -d.x), Math.asin(Math.max(-1, Math.min(1, -d.y)))); oar.visible = true;
  };
  const beak = () => { const p = f.point(BEAK); return [p.x, p.y, p.z]; };
  const drumTop = i => kit.at()[i];
  const boat = () => S.shared.boat;
  let fr = 0; const setFr = n => { fr = n; }, ownAct = f.act; f.act = tick => mode ? f.setFrame(fr) : ownAct(tick);   // (while it is busy with the oar, its drawing is ours)
  const film = { look: [f.x, f.z], shot: { span: 6.5, tall: 4, rise: .2, riseTall: .3, dof: .6, range: 2.4 }, rate: 1.6, step() {} };
  let mode = S.gear.parrotOar === 'taken' ? 'band' : null, t = 0, calm = 0, from = null, tip = null, on = 1, grabs = 0, bonks = 0, queue = [], whack = null, doneCb = null, gives = 0, dragT = 0;
  if (mode === 'band') { const p = drumTop(on); f.x = p[0]; f.z = p[2] - .05; f.floatY = f.y = p[1]; }
  const hopTo = (i, k) => { const p = drumTop(i), q = drumTop(on); f.x = q[0] + (p[0] - q[0]) * k; f.z = q[2] - .05 + (p[2] - q[2]) * k; f.floatY = f.y = q[1] + (p[1] - q[1]) * k + Math.sin(k * Math.PI) * .25; };
  // a bonk: the blade goes up, then down hard on drum i, from the drum it stands on
  const bonk = (i, hers) => { whack = { i, t: 0, hers }; f.face = Math.sign(drumTop(i)[0] - f.x) || f.face; };
  kit.player = { active: () => mode === 'band', busy: () => !!whack || queue.length > 0 || !!doneCb, copy(notes, done) { queue = [...notes]; doneCb = done; f.hopV = 1.6; sfx.squawk(); t = -.4; } };
  const drag = (to, speed, dt) => {   // walking backwards towards `to`, the oar trailing behind on the ground
    const dx = to[0] - f.x, dz = to[1] - f.z, d = Math.hypot(dx, dz); if (d < .05) return true;
    const st = Math.min(d, speed * dt); f.x += dx / d * st; f.z += dz / d * st; dragT += dt;
    const hop = (dragT * 3.4) % 1; f.floatY = f.y = (S.heightAt(f.x, f.z) ?? 0) + Math.sin(hop * Math.PI) * .07; setFr(hop < .45 ? 1 : 0); f.lean = -.25;
    if (Math.floor(dragT * 3.4) !== Math.floor((dragT - dt) * 3.4)) { sfx.swish(1); S.confetti(tip[0], tip[1] + .03, tip[2], ['#e9d8b8', '#f4d2de', '#fbf5ea'], 3, undefined, .7); }
    const b = beak(), gy = S.heightAt(tip[0], tip[2]) ?? 0, ex = tip[0] - b[0], ez = tip[2] - b[2], e = Math.hypot(ex, ez) || 1, R = SHAFT * .9;   // (the blade follows on a stiff stick, its middle on the ground)
    tip = [b[0] + ex / e * R, gy + .03, b[2] + ez / e * R]; f.face = Math.sign(tip[0] - f.x) || f.face; lay(b, tip); return false;
  };
  const api = {
    state: () => ({ mode, grabs, bonks, gives, has: S.gear.parrotOar === 'taken', queue: queue.length }),
    taken: () => S.gear.parrotOar === 'taken',
    grab() { if (mode) return false; mode = 'fly'; t = 0; from = [f.x, f.z, f.floatY ?? f.y]; S.play(film); sfx.flutter(); sfx.squawk(); return true; },   // (test hook too)
    step({ dt, time }) {
      const B = boat(), lies = B && B.state().lies === 'regenboog' && !B.state().mode && !B.state().empty;
      // the moment: the boat lies at the jetty, she is on the island and nothing else goes on
      if (!mode && lies && S.gear.oars && !S.gear.parrotOar && S.feathers.wants('papegaai') && S.where() === 'regenboog' && !S.playing()) { calm += dt; if (calm > 1.2) api.grab(); } else calm = 0;
      if (!mode) { oar.visible = false; return; }
      t += dt;
      const handle = () => B.oarAt(1);   // { handle, blade } of the boat's oar on her side
      if (mode === 'fly') {   // from the perch to the end of the jetty, by the handle of the oar
        const h = handle().handle, to = [h[0] + .42, h[2] + .02, S.heightAt(h[0] + .42, h[2]) ?? 0], k = Math.min(1, t / 1.6), e = k * k * (3 - 2 * k);
        f.x = from[0] + (to[0] - from[0]) * e; f.z = from[1] + (to[1] - from[1]) * e; f.floatY = f.y = from[2] + (to[2] - from[2]) * e + Math.sin(k * Math.PI) * 1.2; f.face = Math.sign(to[0] - from[0]) || -1; setFr(1 + (Math.floor(t * 8) % 2)); f.lean = 0;
        film.look = [f.x + (to[0] - f.x) * .5, f.z];
        if (k >= 1) { mode = 'tug'; t = 0; f.face = -1; setFr(0); girl.hopV = 2.4; girl.face = Math.sign(f.x - girl.x) || 1; }
      } else if (mode === 'tug') {   // three tugs; the oar slides out of the boat a little each time
        const n = Math.min(3, Math.floor(t / .6)), ph = (t % .6) / .6, pull = Math.sin(Math.min(1, ph * 1.6) * Math.PI);
        f.lean = -pull * .35; setFr(pull > .5 ? 1 : 0); if (Math.floor((t - dt) / .6) !== Math.floor(t / .6) && n < 3) { sfx.squawk(); grabs++; S.confetti(f.x, f.y + .5, f.z + .05, ['#D8574F', '#5B8FD0', '#F2CF5B'], 2, undefined, .6); }
        B.oarOut((n + pull * .7) * .08);   // (the oar in the boat slides towards the jetty)
        film.look = [f.x - .6, f.z];
        if (t > 1.9) { mode = 'pop'; t = 0; B.oarGone(true); const o = handle(); tip = [o.blade[0], o.blade[1], o.blade[2]]; sfx.boing(); f.hopV = 2.6; }
      } else if (mode === 'pop') {   // loose! it tumbles over backwards, the oar comes flying out after it
        const k = Math.min(1, t / .55); f.lean = -.35 - Math.sin(k * Math.PI) * .9; f.x += dt * .6; setFr(1);
        const b = beak(), gy = S.heightAt(f.x - 1, f.z) ?? -.12, aim = [b[0] - SHAFT * .9, gy + .03 + (1 - k) * .5, b[2]];
        tip = [tip[0] + (aim[0] - tip[0]) * Math.min(1, dt * 9), tip[1] + (aim[1] - tip[1]) * Math.min(1, dt * 9), tip[2] + (aim[2] - tip[2]) * Math.min(1, dt * 9)]; lay(b, tip);
        if (k >= 1) { mode = 'drag'; t = 0; sfx.thud(); S.confetti(tip[0], tip[1], tip[2], ['#e9d8b8', '#fbf5ea'], 6, undefined, 1); S.gear.parrotOar = 'taken'; S.save && S.save(); }
      } else if (mode === 'drag') {   // backwards to the drums, the oar scraping behind
        const p = drumTop(on), there = drag([p[0] - .55, p[2] + .05], 1.5, dt); film.look = [f.x, f.z];
        if (there) { mode = 'up'; t = 0; }
      } else if (mode === 'up') {   // onto the drum, the oar after it
        const p = drumTop(on), k = Math.min(1, t / .4); f.x += (p[0] - f.x) * k; f.z += (p[2] - .05 - f.z) * k; f.floatY = f.y = (S.heightAt(f.x, f.z) ?? 0) * (1 - k) + p[1] * k + Math.sin(k * Math.PI) * .35; f.lean = 0;
        lay(beak(), [p[0] + .8, p[1] + .25, p[2]]);
        if (k >= 1) { mode = 'band'; t = 0; sfx.boing(); kit.hitQuiet(on); S.stopPlay(); }
      } else if (mode === 'band') {   // on the drums, banging away; or bonking her tune back
        f.lean *= Math.exp(-dt * 8);
        if (whack) { whack.t += dt; const w = whack, p = drumTop(w.i), UP = .26, DOWN = .09, k = w.t < UP ? w.t / UP : w.t < UP + DOWN ? 1 - (w.t - UP) / DOWN : 0, lift = w.t < UP ? Math.sin(k * Math.PI / 2) : k;
          lay(beak(), [p[0], p[1] + .04 + lift * .55, p[2]]); f.lean = -lift * .3 * f.face; setFr(lift > .3 ? 2 : 0);
          if (w.t >= UP + DOWN && !w.hit) { w.hit = true; kit.hit(w.i); sfx.thud(); bonks++; f.hopV = .8; S.confetti(p[0], p[1] + .05, p[2], ['#fbf5ea', '#f4a6c4'], 3, undefined, .8); }
          if (w.t > UP + DOWN + .12) whack = null; }
        else {
          const rest = drumTop(on === 0 ? 1 : on - 1); lay(beak(), [rest[0], rest[1] + .06, rest[2]]); setFr(0);
          if (queue.length) {   // her tune, note by note: hop next to the drum, bonk it
            if (t > 0) { const i = queue[0], stand = i === 0 ? 1 : i - 1, alt = i === 3 ? 2 : i + 1, want = Math.abs(on - i) === 1 ? on : (Math.abs(stand - on) <= Math.abs(alt - on) ? stand : alt);
              if (want !== on) { if (!from || from.to !== want) { from = { to: want, t: 0 }; } from.t += dt; const k = Math.min(1, from.t / .22); hopTo(want, k); if (k >= 1) { on = want; from = null; sfx.hop(); } }
              else { queue.shift(); bonk(i, true); t = 0; if (!queue.length) t = -.6; } } }
          else if (doneCb && t > 0) { const cb = doneCb; doneCb = null; cb(); }
          else if (!kit.listening() && t > .45 + (Math.sin(time * 7.3) * .5 + .5) * .35) {   // left alone: noise, all over the place
            t = 0; if (Math.random() < .3) { const want = Math.max(0, Math.min(3, on + (Math.random() < .5 ? -1 : 1))); on = want; const p = drumTop(on); f.x = p[0]; f.z = p[2] - .05; f.floatY = f.y = p[1]; f.hopV = 1.4; sfx.hop(); }
            else bonk(on === 0 ? 1 : on === 3 ? 2 : on + (Math.random() < .5 ? -1 : 1), false); }
        }
      } else if (mode === 'joy') {   // wings out for joy, hop, hop, and down off the drum with the oar
        setFr(Math.floor(t * 6) % 2 ? 1 : 2); if (Math.floor(t / .45) !== Math.floor((t - dt) / .45)) { f.hopV = 2; sfx.squawk(); }
        const rest = drumTop(on === 0 ? 1 : on - 1); lay(beak(), [rest[0], rest[1] + .06 + Math.sin(t * 9) * .1, rest[2]]);
        if (t > 1.4) { mode = 'down'; t = 0; S.play(film); const b = beak(); tip = [b[0] + SHAFT * .9 * f.face, (S.heightAt(f.x, f.z) ?? 0) + .03, b[2]]; }
      } else if (mode === 'down') { const k = Math.min(1, t / .35), gy = S.heightAt(f.x + .5, f.z + .4) ?? 0; f.x += dt * 1.2; f.z += dt * 1.0; f.floatY = f.y = (f.floatY ?? f.y) + (gy - (f.floatY ?? f.y)) * k; lay(beak(), tip); if (k >= 1) { mode = 'back'; t = 0; dragT = 0; } }
      else if (mode === 'back') {   // backwards to the jetty's end, the oar trailing towards the boat
        const h = handle().handle; film.look = [f.x, f.z]; if (drag([h[0] + 1.4, h[2] + .02], 1.6, dt)) { mode = 'push'; t = 0; } }
      else if (mode === 'push') {   // it shoves the oar back into the boat
        const k = Math.min(1, t / .8), o = handle(); f.lean = Math.sin(k * Math.PI * 3) * .25; setFr(k < .9 ? 1 : 0); f.x -= dt * .5;
        tip = [tip[0] + (o.blade[0] - tip[0]) * k, tip[1] + (o.blade[1] - tip[1]) * k, tip[2] + (o.blade[2] - tip[2]) * k]; lay(beak(), tip);
        if (k >= 1) { mode = 'thanks'; t = 0; oar.visible = false; B.oarGone(false); B.oarOut(0); S.gear.parrotOar = 'back'; sfx.thud(); sfx.chime(); f.hopV = 2.4;
          if (S.feathers.wants('papegaai')) setTimeout(() => S.feathers.drop('papegaai', f.x, (f.floatY ?? f.y) + .6, f.z + .5), 300); S.save(); } }
      else if (mode === 'thanks') { if (t > 1.4) { mode = 'home'; t = 0; from = [f.x, f.z, f.floatY ?? f.y]; S.stopPlay(); sfx.flutter(); } }
      else if (mode === 'home') { const k = Math.min(1, t / 2), e = k * k * (3 - 2 * k); f.x = from[0] + (PERCH[0] - from[0]) * e; f.z = from[1] + (PERCH[1] - from[1]) * e; f.floatY = f.y = from[2] + (PERCH[2] - from[2]) * e + Math.sin(k * Math.PI) * 1.2; f.face = Math.sign(PERCH[0] - from[0]) || 1; setFr(1 + (Math.floor(t * 8) % 2)); f.lean = 0;
        if (k >= 1) { mode = null; setFr(0); f.face = -1; } }
    },
    /** after the third tune: drag it back to the boat, push it in, and the feather comes (S.gear.parrotOar 'back') */
    giveBack() { if (mode !== 'band') return false; gives++; mode = 'joy'; t = 0; f.hopV = 2.6; sfx.squawk(); return true; },
  };
  kit.player.giveBack = () => api.giveBack();
  return api;
}
