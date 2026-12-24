// The market's lemonade stand, kept by the honey bear (Oscar, 2026-12-22: "The honey bear"; until then it stood there with
// nobody behind it). A tap on the stand or the bear: she comes to the counter's left side, the bear hops, a glass hops into
// her hands, she drinks it up in two gulps and it hops back.
//
// There is one honey bear (biscuit-gate.js). Once the doors are open it lives on the square, where the whole family hugs
// her; when she is off to the market it is at its stand. It leaves home and comes back there only while that spot is not in
// the picture. The stand can be seen from far along the way, so there it comes up from behind its counter, and ducks down
// behind it again when she leaves.
import { lemonadeStand, lemonadeGlass, cub } from './biscuit-cards.js';

const BUTTER = '#ffae44';

/** x, z: the stand (the set's measure); biscuits: the bay's toy (bearOut), which has the bear at home */
export function lemonadeBear(S, x, z, biscuits, open = () => true) {
  const { girl, sfx, gear } = S,
    [ox, oz] = S.at([0, 0]),
    put = (m, px, py, pz) => {
      m.position.set(px, py, pz);
      S.root.add(m);
      return m;
    };
  const stand = put(lemonadeStand(), x, 0, z);
  S.solid({ x, z, r: 0.5 });
  S.wall(x, z, 1.02, 0.25);
  // the bear behind the counter, and the same with its eyes shut (a blink; and how it enjoys seeing her drink)
  const BZ = z - 0.14,
    bear = put(cub(BUTTER), x, 0, BZ),
    shut = put(cub(BUTTER, false, 1.48, true), x, 0, BZ);
  bear.visible = shut.visible = false;
  const glass = put(lemonadeGlass(), x, 0, z);
  glass.visible = false;
  const AT = [x - 1.0, z + 0.78], // where she stands: the bear stays in sight
    COUNTER = [x - 0.62, 0.62, z + 0.06];

  let here = false, // the bear is at the stand
    time = 0,
    hop = 0,
    near = false,
    drinks = 0,
    sip = -1,
    up = 0, // how far it has come up from behind the counter
    last = null;
  const HOME = [-3.7, 9.9]; // (its spot on the square: biscuit-gate.js home)
  const inPicture = ([px, pz]) => {
    const [, camZ] = S.camAt();
    if (pz + oz > camZ - 0.5) return false;
    return [0.45, 1.45].some(y =>
      [-0.7, 0.7].some(dx => {
        const [sx, sy] = S.onScreen(px + dx + ox, y, pz + oz);
        return sx > -20 && sx < innerWidth + 20 && sy > -20 && sy < innerHeight + 20;
      })
    );
  };
  const shift = dt => {
    const gx = girl.x - ox,
      gz = girl.z - oz,
      jumped = !last || Math.hypot(gx - last[0], gz - last[1]) > 3;
    last = [gx, gz];
    const want = open() && !!gear.biscuitOpen && gz < 24 && gx > (here ? 0.6 : 1.6),
      // (put somewhere else at once, or the doors shut again, a new round of the story: at once)
      now = jumped || !gear.biscuitOpen;
    if (want && !here && !biscuits.state().hugging && (now || !inPicture(HOME))) {
      here = true;
      biscuits.bearOut(true);
    }
    const goal = want && here ? 1 : 0;
    up = now ? goal : Math.max(0, Math.min(1, up + Math.sign(goal - up) * dt * 1.6));
    if (here && !want && up === 0 && (now || !inPicture(HOME))) {
      here = false;
      biscuits.bearOut(false);
    }
  };

  const ease = k => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
  const drink = {
    cinema: false,
    look: S.at([x - 0.3, z + 0.9]),
    step(dt) {
      const was = sip,
        hit = t => was < t && sip >= t;
      sip += dt;
      girl.walking = false;
      girl.view = 'side';
      girl.face = 1;
      girl.poseName = sip < 2.3 ? 'hold' : null;
      const h = S.hand(),
        hand = [h.x - ox + 0.05, h.y - 0.1, h.z - oz + 0.05],
        // (over to her, and back onto the counter)
        k = sip < 1.5 ? ease((sip - 0.15) / 0.55) : 1 - ease((sip - 2.3) / 0.5),
        // (up to her mouth, twice)
        up = Math.max(0, Math.sin(((sip - 0.95) / 0.6) * Math.PI)) * (sip > 0.95 && sip < 2.15 ? 1 : 0);
      glass.visible = true;
      glass.position.set(
        COUNTER[0] + (hand[0] - COUNTER[0]) * k,
        COUNTER[1] + (hand[1] - COUNTER[1]) * k + Math.sin(k * Math.PI) * 0.3 + up * 0.12,
        COUNTER[2] + (hand[2] - COUNTER[2]) * k
      );
      glass.rotation.z = up * 0.5;
      if (hit(0.15)) sfx.hop();
      if (hit(1.2)) sfx.gulp();
      if (hit(1.75)) sfx.gulp();
      if (hit(2.3)) {
        sfx.chime();
        S.confetti(girl.x, 1.1, girl.z, ['#ffe36e', '#fff7c4', '#ffd23f'], 14, undefined, 1.8);
        girl.hopV = 2.2;
        hop = 1;
      }
      if (sip > 2.9) {
        sip = -1;
        glass.visible = false;
        girl.poseName = null;
        S.stopPlay();
      }
    }
  };
  const order = () => {
    if (S.playing()) return;
    S.walkThen(
      AT[0] + ox,
      AT[1] + oz,
      () => {
        if (S.playing()) return;
        drinks++;
        sip = 0;
        hop = 1;
        stand.scale.y = 1.04;
        setTimeout(() => (stand.scale.y = 1), 160);
        S.play(drink);
      },
      0.4
    );
  };
  stand.userData.mobileTarget = bear.userData.mobileTarget = true;
  S.tap(stand, order, 'limonade');
  for (const m of [bear, shut]) S.tap(m, order, m === bear ? 'limonadebeer' : undefined);

  return {
    state: () => ({ drinks, here, up, drinking: sip >= 0, sip, glass: glass.visible }),
    step({ dt }) {
      time += dt;
      shift(dt);
      hop = Math.max(0, hop - dt * 1.8);
      // (it is glad to see her come up)
      const d = Math.hypot(girl.x - ox - x, girl.z - oz - z);
      if (up === 1 && !near && d < 2.4 && !S.playing()) {
        near = true;
        hop = 1;
        sfx.hello();
      } else if (d > 4) near = false;
      const blink = (sip > 0.95 && sip < 2.2) || time % 4.3 < 0.16;
      bear.visible = up > 0 && !blink;
      shut.visible = up > 0 && blink;
      for (const m of [bear, shut]) {
        m.position.y = Math.sin(hop * Math.PI) * 0.09 - 1.25 * (1 - ease(up));
        m.rotation.z = 0.03 * Math.sin(time * 2.2) + 0.05 * Math.sin(hop * Math.PI * 2);
      }
    }
  };
}
