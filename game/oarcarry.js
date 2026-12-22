// The oar comes home (Oscar, 2026-11-30: "ok we can grab the oar but then its not clear how to get out. and its also a bit
// weird that then the oar is immediatly in the boat ... clear that we found something to progress with the boat"; then
// 2026-12-01: "i'd rather the oar just sort of flies there on its own and we stay in the water"). Back up from the dive with
// the oar, she stays in the water where she came up, and a little film:
//   up         the oar bobs up out of the water beside her, turning, a chime and a burst of stars
//   fly        it sails off by itself in a high arc to the boat, the camera going with it
//   in         it drops into the boat: clunk, the boat bobs, a sparkle, a chime
// Until it is in, the boat's own oar is not shown. Leaving the beach meanwhile, it is simply in the boat.
import { THREE } from './kit.js';
import { paperOar } from './boat.js';

export function oarCarry(S, theBoat) {
  const { girl, sfx } = S,
    oar = new THREE.Group();
  oar.add(paperOar());
  oar.visible = false;
  oar.userData.live = true;
  S.world(oar);
  oar.children[0].rotation.x = Math.PI / 2; // (the card stood up to face us, not lying flat)
  let mode = null,
    t = 0,
    from = null;
  const lift = {
    cinema: true,
    look: [0, 0],
    rate: 1.2,
    shot: { span: 6.2, tall: 4.6, rise: 0.2, riseTall: 0.3, ly: 0.35, fx: 1, fz: 1, lag: 1, dof: 0.8, range: 2.4 },
    step() {}
  };
  return {
    state: () => ({ mode, t: +t.toFixed(1) }),
    step({ dt, time }) {
      // just up out of the water with it
      if (!mode && S.shared.oarFresh && S.where() === 'strand' && !S.playing() && S.gear.oars) {
        S.shared.oarFresh = false;
        theBoat.oarGone(true);
        mode = 'up';
        t = 0;
        from = [girl.x + girl.face * 0.6, (girl.y || 0) + (girl.lift || 0) - 0.3, girl.z + 0.15];
        lift.look = [girl.x, girl.z];
        S.play(lift);
        sfx.splash();
      }
      if (!mode) return;
      t += dt;
      if (S.where() !== 'strand') {
        mode = null;
        oar.visible = false;
        theBoat.oarGone(false);
        return;
      } // (gone off the beach with it: it is in the boat)
      const { handle, blade } = theBoat.oarAt(),
        to = [(handle[0] + blade[0]) / 2, (handle[1] + blade[1]) / 2, (handle[2] + blade[2]) / 2];
      if (mode === 'up') {
        // out of the water beside her, up to over her head, turning a little
        const k = Math.min(1, t / 0.9),
          e = k * k * (3 - 2 * k),
          base = [from[0], from[1], from[2]];
        girl.face = Math.sign(base[0] - girl.x) || girl.face;
        oar.visible = true;
        oar.position.set(base[0], base[1] + e * 1.3 + Math.sin(time * 6) * 0.03 * e, base[2]);
        oar.rotation.set(0, 0, Math.sin(time * 3) * 0.12 + (1 - e) * 0.6);
        if (t > 0.6 && t - dt <= 0.6) {
          sfx.chime();
          const p = oar.position;
          S.confetti(p.x, p.y + 0.3, p.z, ['#f2c65c', '#fbf7ee', '#9fd8d0', '#f4a6c4'], 24, S.starGeo, 2.8);
        }
        if (t > 1.8) {
          mode = 'fly';
          t = 0;
          from = [oar.position.x, oar.position.y, oar.position.z];
          sfx.whoosh ? sfx.whoosh() : sfx.hop();
        }
        lift.look = [(girl.x * 2 + oar.position.x) / 3, (girl.z * 2 + oar.position.z) / 3];
        return;
      }
      if (mode === 'fly') {
        // off by itself in a high arc, spinning round once, and lying down flat as it comes over the boat
        const L = Math.hypot(to[0] - from[0], to[2] - from[2]),
          T = Math.max(1.4, Math.min(3, L * 0.22)),
          k = Math.min(1, t / T),
          e = k * k * (3 - 2 * k);
        const x = from[0] + (to[0] - from[0]) * e,
          z = from[2] + (to[2] - from[2]) * e,
          y = from[1] + (to[1] - from[1]) * e + Math.sin(k * Math.PI) * (1.2 + L * 0.12);
        oar.position.set(x, y, z);
        oar.rotation.set((-e * Math.PI) / 2, 0, (1 - e) * Math.PI * 2 * Math.sign(to[0] - from[0] || 1));
        if (Math.floor(t * 8) !== Math.floor((t - dt) * 8))
          S.confetti(x, y, z, ['#f2c65c', '#fbf7ee'], 1, S.starGeo, 0.5);
        lift.look = [girl.x + (x - girl.x) * Math.min(1, k * 1.4), girl.z + (z - girl.z) * Math.min(1, k * 1.4)];
        lift.shot.span = 6.2 + Math.sin(k * Math.PI) * Math.min(6, L * 0.4);
        girl.face = Math.sign(x - girl.x) || girl.face;
        if (k >= 1) {
          mode = 'in';
          t = 0;
          oar.visible = false;
          theBoat.oarGone(false);
          theBoat.bump();
          sfx.thud();
          S.confetti(to[0], to[1] + 0.3, to[2], ['#f2c65c', '#fbf7ee', '#9fd8d0'], 18, S.starGeo, 2.2);
        }
        return;
      }
      if (mode === 'in') {
        const star = S.shared.seaStar,
          calls = star && star.here(),
          hit = m => t >= m && t - dt < m;
        if (hit(0.4)) sfx.chime();
        // the oar is in. Far out over the water the star twinkles: that is what the boat is for (Oscar, 2026-12-22, the lost
        // star). The camera goes to look, comes back to her, and she thinks of it on the waves
        if (calls && t > 1.4 && t < 5) {
          lift.look = [star.x, star.z];
          lift.shot.span = 11;
          star.shine(1);
        } else if (calls && t >= 5) {
          lift.look = [girl.x, girl.z];
          lift.shot.span = 7;
          if (hit(5)) girl.face = Math.sign(star.x - girl.x) || 1;
        } else {
          lift.look = [to[0], to[2]];
          lift.shot.span = 6.4;
        }
        if (calls && (hit(2.6) || hit(3.5) || hit(4.3))) star.twinkle();
        if (calls && hit(6)) star.think(girl, 3.2);
        if (t > (calls ? 9.4 : 1.8)) {
          if (S.playing() === lift) S.stopPlay();
          lift.shot.span = 6.2;
          mode = null;
        }
      }
    }
  };
}
