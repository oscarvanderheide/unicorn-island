// The oar comes home (Oscar, 2026-11-30: "ok we can grab the oar but then its not clear how to get out. and its also a bit
// weird that then the oar is immediatly in the boat ... clear that we found something to progress with the boat"). Back on
// the beach from the dive with the oar:
//   up         she holds it up high over her head, a chime and a burst of stars (a little film)
//   carry      she carries it on her shoulder, where it can be seen, and walks to the boat by herself (a tap elsewhere and
//              she goes there instead, the oar still on her shoulder; walking up to the boat herself does it too)
//   in         at the boat she lays it in: it swings from her shoulder into the boat, clunk, the boat bobs, a sparkle
// Until it is laid in, the boat's own oar is not shown. Leaving the beach with it, it is simply in the boat.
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
  const lay = {
    cinema: true,
    look: [0, 0],
    rate: 1.1,
    shot: { span: 6.4, tall: 4.6, rise: 0.25, riseTall: 0.35, ly: 0.4, fx: 1, fz: 1, lag: 1, dof: 0.8, range: 2.6 },
    step() {}
  };
  const stand = () => {
    const s = theBoat.state(),
      i = Math.max(0, s.names.indexOf('strand'));
    return s.lies === 'strand' ? s.stands[i] : null;
  };
  const shoulder = () => {
    const h = S.head();
    return [h.x - girl.face * 0.12, h.y - 0.32, h.z + 0.08];
  };
  const startLay = () => {
    if (mode !== 'carry') return;
    const st = theBoat.state();
    mode = 'in';
    t = 0;
    girl.face = Math.sign(st.boat[0] - girl.x) || 1;
    from = shoulder();
    lay.look = [(girl.x + st.boat[0]) / 2, (girl.z + st.boat[1]) / 2];
    S.play(lay);
  };
  const walkToBoat = () => {
    const s = stand();
    if (s) S.walkThen(s[0], s[1], startLay, 0.7);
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
      if (mode === 'up') {
        const top = S.head();
        girl.view = 'front';
        girl.poseName = 'up';
        oar.visible = true;
        oar.position.set(top.x, top.y + 0.18 + Math.sin(time * 6) * 0.02, top.z + 0.1);
        oar.rotation.set(0, 0, Math.sin(time * 3) * 0.05);
        if (t > 0.5 && t - dt <= 0.5) {
          sfx.chime();
          S.confetti(top.x, top.y + 0.4, top.z, ['#f2c65c', '#fbf7ee', '#9fd8d0', '#f4a6c4'], 24, S.starGeo, 2.8);
        }
        if (t > 2.6) {
          girl.poseName = null;
          if (S.playing() === lift) S.stopPlay();
          mode = 'carry';
          t = 0;
          walkToBoat();
        }
        return;
      }
      if (mode === 'carry') {
        const [x, y, z] = shoulder();
        oar.position.set(x, y, z);
        oar.rotation.set(0, 0, girl.face * 0.55 + (girl.walking ? Math.sin(time * 9) * 0.04 : 0));
        const s = stand();
        if (s && !S.playing() && Math.hypot(girl.x - s[0], girl.z - s[1]) < 0.9) startLay();
        return;
      }
      if (mode === 'in') {
        const { handle, blade } = theBoat.oarAt(),
          to = [(handle[0] + blade[0]) / 2, (handle[1] + blade[1]) / 2, (handle[2] + blade[2]) / 2],
          k = Math.min(1, t / 0.9),
          e = k * k * (3 - 2 * k);
        if (k < 1) {
          oar.position.set(
            from[0] + (to[0] - from[0]) * e,
            from[1] + (to[1] - from[1]) * e + Math.sin(k * Math.PI) * 0.5,
            from[2] + (to[2] - from[2]) * e
          );
          oar.rotation.set((-e * Math.PI) / 2, 0, girl.face * 0.55 * (1 - e));
        }
        if (t >= 0.9 && t - dt < 0.9) {
          oar.visible = false;
          theBoat.oarGone(false);
          theBoat.bump();
          sfx.thud();
          girl.hopV = 2.2;
          S.confetti(to[0], to[1] + 0.3, to[2], ['#f2c65c', '#fbf7ee', '#9fd8d0'], 18, S.starGeo, 2.2);
        }
        if (t >= 1.3 && t - dt < 1.3) sfx.chime();
        if (t > 2.4) {
          if (S.playing() === lay) S.stopPlay();
          mode = null;
        }
      }
    }
  };
}
