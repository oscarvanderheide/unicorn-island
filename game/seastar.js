// The lost star on the waves (loststar.js, the story). It lies in the sea where the candy island sleeps, from the moment her mama
// lost it till the eruption throws it up, and it never leaves that spot: nobody rows after it, the rings lead the way
// (voyage.js). From the shore nobody sees it. From the top of the lighthouse only one tip sticks out of the waves, small, with a
// faint light of its own; where the lamp's light rests on it, it slowly comes up (`peek`). From then on it lies there, shining softly.
import { THREE, WATER_Y } from './kit.js';
import { glowTex } from './beach.js';
import { LOSTSTAR, STAR_SEA } from './loststar.js';
import { bubbleOver } from './bubble.js';

// how much of it sticks out of the waves before it is found
const TIP = 0.3;
/** home: where it lies ([x, z], the world's measure) while nobody rows */
export function seaStar(S, home) {
  const f = S.figure('verloren-ster', { ...LOSTSTAR, size: 1.5, thing: true });
  f.thing = true;
  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex(),
      color: '#ffe6a0',
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  );
  halo.userData.live = true;
  // (it gives light itself: by night it is not a dark card)
  const lit = m => {
    if (m.emissiveMap !== m.map) {
      m.emissiveMap = m.map;
      m.emissive.set('#fff2c4');
      m.needsUpdate = true;
    }
    return m;
  };
  S.world(halo);
  const think = bubbleOver(S, 'gedachte-ster', STAR_SEA, 0, 1.15);
  let glow = 0,
    want = 0.5,
    hold = 0,
    flare = 0,
    // how much of it is there to see (0: under the waves, not found yet), and a faint gleam where it lies
    vis = 0,
    gleam = 0,
    // the lamp's work: how far it has come up (0 to 1), and for how long that still counts
    risen = 0,
    peekT = 0,
    time = 0,
    held = null,
    twinkles = 0,
    wished = false;
  const o = {
    f,
    home,
    // (there it stays: she rows past it, never after it)
    x: home[0],
    z: home[1],
    here: () => S.gear.star === 'sent' || S.gear.star === 'seen',
    /** how brightly it shines (0 to 1), said again every frame by who wants it so */
    shine(k) {
      want = k;
      hold = 0.3;
    },
    /** seen from the lighthouse, not found yet; said again every frame. up: how far it has come up in the light (0 to 1), hint:
     *  how much its own faint light swells (0 to 1) for who does not find it */
    peek(up, hint = 0) {
      risen = up;
      gleam = hint;
      peekT = 0.3;
    },
    twinkle() {
      flare = 1;
      twinkles++;
      S.sfx.note(1046.5 * 2 ** ([0, 4, 7][twinkles % 3] / 12));
      // (by night its bits of paper are dark specks: then its own light swelling is enough)
      if (S.eve() < 0.5) S.confetti(o.x, WATER_Y + 1.1, o.z, ['#fff6d0', '#ffe9a8', '#fbf5ea'], 7, S.starGeo, 1.6);
    },
    /** the girl thinks of it: the star on the waves */
    think(fig, secs = 3.2) {
      think.show(secs, fig);
    },
    thinking: () => think.on(),
    /** a film has it: { x, y, z, spin, size }, set by hand every frame; null: let go */
    take(q) {
      held = q;
    },
    state: () => ({
      x: o.x,
      z: o.z,
      glow: +glow.toFixed(2),
      vis: +vis.toFixed(2),
      here: o.here(),
      twinkles,
      wished,
      held: !!held
    }),
    step({ dt, eve }) {
      time += dt;
      think.step(dt);
      const on = held || (o.here() && S.quest.stage === 'baby');
      if (!on) {
        f.g.visible = halo.visible = false;
        vis = 0;
        return;
      }
      // (not found yet: only while the lamp's light lies on it, and then it comes up out of the waves)
      const secret = !held && S.gear.star === 'sent',
        see = !secret ? 1 : peekT > 0 ? TIP + (1 - TIP) * risen * risen * (3 - 2 * risen) : 0;
      peekT -= dt;
      vis += Math.sign(see - vis) * Math.min(Math.abs(see - vis), dt * 0.7);
      if (held) vis = 1;
      if (!secret || peekT < 0) gleam = Math.max(0, gleam - dt);
      f.g.visible = vis > 0.02;
      halo.visible = f.g.visible;
      hold -= dt;
      if (hold < 0) want = 0.45;
      flare = Math.max(0, flare - dt * 1.5);
      glow += (want - glow) * Math.min(1, dt * 5);
      const k = Math.sin(time * 1.5) * 0.07,
        up = f.H * (f.g.scale.x || 1);
      // (from far off, up the lighthouse, it is drawn bigger, or it was a speck: back to its own size as the camera comes near)
      const [ex, ez, ey] = S.camAt(),
        away = Math.max(1, Math.min(1.7, Math.hypot(ex - o.x, ez - o.z, ey - WATER_Y) / 28));
      // (always its own size: it comes up out of the waves, it never grows)
      f.g.scale.setScalar((held && held.size) || (1 + flare * 0.25) * away);
      f.x = held ? held.x : o.x;
      f.z = held ? held.z : o.z;
      f.floatY = f.y = held ? held.y : WATER_Y - 0.28 + k - (1 - vis) * f.H * away;
      f.lean = held ? held.spin || 0 : Math.sin(time * 1.1) * 0.16;
      f.face = 1;
      lit(f.mat).emissiveIntensity = Math.min(1, glow * 0.8 + flare * 0.4) * (0.15 + 0.85 * eve);
      const faint = gleam * 0.22;
      halo.position.set(f.x, Math.max(WATER_Y + 0.2, f.y + up * 0.5), f.z + 0.05);
      halo.scale.setScalar(up * (2.2 + flare * 1.6));
      halo.material.opacity = Math.min(1, faint + vis * Math.min(1, glow * 0.5 + flare * 0.6) * (0.35 + 0.65 * eve));
    }
  };
  S.shared.seaStar = o;
  return o;
}
