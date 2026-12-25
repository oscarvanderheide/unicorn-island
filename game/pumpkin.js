// The giant pumpkin on the bridge to the meadow (Oscar, 2026-11-28: "giant pumpkin sounds fun"; 2026-11-29: "the large
// pumkpin should be paper style and the small one too"). The witch's growing potion went wrong in the night: one of her
// pumpkins grew as big as a house and rolled onto the bridge, and there it is stuck. It is made like a paper honeycomb
// pumpkin: flat card slices in its outline, standing round its middle, a card stalk and a card leaf. Big or small, the same.
//   a tap          she walks up to it, bonk, and thinks: "..." as long as she does not know the witch; once she has met her,
//                  a thought bubble shows what she needs: the witch's potion
//   with the potion  (Oscar: "when i have the potion i just walk up to the pumkping and it shrinks. theres no kind of
//                  indication that its related to the potion at all") she walks up, holds the bottle over it and tips it:
//                  pink drops fall on the pumpkin, it sparkles pink, and then with a long squeak it shrinks and shrinks to a
//                  little paper pumpkin, which hops to the side of the bridge and stays there (a tap: boing)
// The same toy as the brambles were (paper.js restoreSave and openGates call openGate; tests read state().open)
import { THREE, paper, card, whiteEdge } from './kit.js';
import { bubbleOver, THOUGHTS } from './bubble.js';
import { STORY } from './story.js';
import { pourer } from './potion.js';
import { broomFor } from './witchfly.js';

/** the pumpkin's outline from the side, standing on y = 0: wide, a little flat, a dip at the stalk */
function outline(rx, ry) {
  const pts = [];
  for (let i = 0; i < 44; i++) {
    const a = (i / 44) * Math.PI * 2,
      x = rx * Math.sin(a),
      c = Math.cos(a);
    pts.push([x, ry + ry * c * (c > 0 ? 0.92 : 1) - (c > 0 ? ry * 0.2 * Math.exp(-((x / (rx * 0.28)) ** 2)) : 0)]);
  }
  return pts;
}
/** a paper pumpkin (a group): `n` card slices round its middle, a stalk, a leaf. It stands on y = 0 */
export function paperPumpkin(rx = 1.35, ry = 0.95, n = 6) {
  const g = new THREE.Group(),
    cols = ['#ef8f3a', '#f6a552', '#e57a2c'],
    pts = outline(rx, ry);
  for (let i = 0; i < n; i++) {
    const c = card(pts, 0.035, paper(cols[i % 3], { side: THREE.DoubleSide }), whiteEdge);
    c.rotation.y = (i / n) * Math.PI;
    c.castShadow = c.receiveShadow = true;
    g.add(c);
  }
  const stalk = [
    [-0.07, 0],
    [-0.09, 0.28],
    [-0.02, 0.46],
    [0.12, 0.52],
    [0.2, 0.46],
    [0.08, 0.4],
    [0.04, 0.28],
    [0.07, 0]
  ].map(([x, y]) => [x, y + ry * 1.7]);
  for (const r of [0, Math.PI / 2]) {
    const s = card(stalk, 0.03, paper('#6f8a45', { side: THREE.DoubleSide }), whiteEdge);
    s.rotation.y = r;
    s.castShadow = true;
    g.add(s);
  }
  const leaf = card(
    [
      [0, 0],
      [0.22, 0.14],
      [0.5, 0.14],
      [0.66, 0.32],
      [0.4, 0.44],
      [0.18, 0.38],
      [0.04, 0.2]
    ],
    0.025,
    paper('#86a466', { side: THREE.DoubleSide }),
    whiteEdge
  );
  leaf.rotation.set(-1.0, 0.5, 0);
  leaf.position.set(-0.1, ry * 1.72, 0.05);
  g.add(leaf);
  return g;
}

/** x, y, z: the middle of the bridge's deck where it sits (the set's measure); span: how wide the bridge is (it runs east-west);
 *  potion: { holding() } (does she have the witch's potion); wishFor: the potion's card, for her thought bubble and her bottle */
export function pumpkin(S, x, y, z, span, potion, wishFor) {
  const { girl, sfx } = S,
    g = new THREE.Group();
  g.position.set(x, y, z);
  g.userData.live = true;
  S.root.add(g);
  const R = 1.35,
    body = paperPumpkin(R, 0.95);
  g.add(body);
  S.glue(body);
  const wall = S.wall(x, z, R * 0.95, span / 2 + 0.2),
    [wx, wz] = S.at([x, z]);
  const think = bubbleOver(S, 'gedachte-drankje', wishFor, 0, 1.4),
    // (before she has met the witch she has no idea what to do: "...", her hand under her chin. Oscar, 2026-12-24: "they should
    // just think without knowing an answer")
    wonder = bubbleOver(S, 'gedachte-weetniet', THOUGHTS.dots, 0, 1.1, true);
  // the camera comes close while she pours, so the bottle and the drops are seen
  const pourToy = {
    look: [0, 0],
    rate: 1.2,
    shot: { span: 7.8, tall: 5.4, rise: 0.2, riseTall: 0.3, ly: 1.25, fx: 1, fz: 1, lag: 1, dof: 0.6, range: 2.4 },
    step() {}
  };
  // the bottle she pours from, and the drops that fall out of it
  const bottle = S.figure('pompoen-drankje', wishFor);
  bottle.thing = true;
  bottle.g.visible = false;
  bottle.g.scale.setScalar(2.2);
  let tip = 0;
  bottle.act = () => {
    bottle.setFrame(tip ? 2 : 1);
    bottle.tilt = tip;
  }; // (the stage clears a card's tilt every step: it is set again here)
  const stream = pourer(S, bottle);
  // once it is small, the witch comes flying on her broom to see (Oscar, 2026-11-30): a happy loop over the bridge, a wave,
  // and home again. So the children have seen her fly before the baby ever wants to
  const flyer = S.figure('pompoen-heks', STORY.heks);
  flyer.g.visible = false;
  flyer.act = () => flyer.setFrame(14); // (astride her broom: story.js frame 14)
  const broom = broomFor(S, flyer, 'pompoen-bezem');
  let flyby = -1;
  const flyBy = () => {
    const yW = S.heightAt(wx, wz) ?? y;
    flyby = 0;
    flyer.g.visible = true;
    pourToy.cinema = true;
    pourToy.shot.span = 10;
    pourToy.shot.ly = 1.1;
    pourToy.look = [(wx + girl.x) / 2, wz + 0.3];
    sfx.whoosh();
    broom.fly(
      [
        [wx - 9, yW + 3.6, wz - 2.5],
        [wx - 3.5, yW + 2.3, wz + 0.4],
        [wx - 0.4, yW + 1.8, wz + 1.5],
        [wx + 1.6, yW + 2.2, wz + 0.8],
        [wx + 0.6, yW + 2.8, wz - 0.4],
        [wx - 1.3, yW + 2.3, wz + 0.5],
        [wx + 0.2, yW + 2.0, wz + 1.3],
        [wx + 4.5, yW + 3.0, wz + 0.4],
        [wx + 11, yW + 4.5, wz - 2.5]
      ],
      7.5,
      () => {
        flyby = -1;
        flyer.g.visible = false;
        broom.hide();
        pourToy.cinema = false;
        pourToy.shot.span = 7.8;
        pourToy.shot.ly = 1.25;
        pourToy.look = [wx, wz + 0.3];
        if (S.playing() === pourToy) S.stopPlay();
      }
    );
  };
  // the little pumpkin it becomes: hops to the side of the bridge, at the meadow's end, and stays
  const SIDE = [x + R * 0.9, z + span / 2 - 0.22],
    SMALL = 0.14;
  let at = 0,
    t = 0,
    wob = 0,
    boing = 0,
    pour = -1,
    side = 1,
    glow = 0; // at: 0 big, 1 shrinking, 2 small; pour: how long she has been pouring
  const set = n => {
    at = n;
    if (n === 2) {
      body.scale.setScalar(SMALL);
      g.position.set(SIDE[0], y, SIDE[1]);
      wall[2] = 0;
    }
    if (n === 0) {
      body.scale.setScalar(1);
      g.position.set(x, y, z);
      wall[2] = R * 0.95;
    }
  };
  S.tap(
    g,
    () => {
      if (S.playing() || pour >= 0) return;
      if (at === 2) {
        boing = 1;
        sfx.boing ? sfx.boing() : sfx.hop();
        return;
      }
      if (at === 1) return;
      side = girl.x < wx ? -1 : 1;
      S.walkThen(
        wx + side * (R + 0.35),
        wz + 0.25,
        () => {
          if (at !== 0) return;
          girl.face = -side;
          girl.view = 'side';
          if (potion.holding()) {
            pour = 0;
            sfx.click();
            pourToy.look = [wx + side * (R * 0.5), wz + 0.3];
            S.play(pourToy);
          } // she holds the bottle over it and tips it
          else {
            wob = 1;
            sfx.thud();
            S.gear.sawPumpkin = true;
            S.save();
            if (S.gear.metWitch) think.show(3.2, girl, null, side);
            else wonder.show(4.2, girl, null, side);
          }
        },
        1.0
      ); // bonk: and she thinks of what she needs
    },
    'pompoen'
  );
  return {
    state: () => ({ stage: at, open: at === 2, wishing: think.on(), wondering: wonder.on(), pouring: pour >= 0 }),
    openGate() {
      set(2);
    },
    step({ dt, tick, stepped, time }) {
      // a new story round (after the flight home): the witch's pumpkin is big on the bridge again
      if (at === 2 && S.quest.stage !== 'baby' && !S.coins.had('pompoen')) set(0);
      think.step(dt);
      wonder.step(dt);
      broom.step(dt);
      if (flyby >= 0) {
        const was = flyby;
        flyby += dt;
        if (Math.floor(flyby * 8) !== Math.floor(was * 8))
          S.confetti(
            flyer.x - flyer.face * 0.5,
            (flyer.y || 0) + 0.35,
            flyer.z,
            ['#c9b4ee', '#fbf7ee', '#f2c65c'],
            2,
            S.starGeo,
            0.8
          );
        if (was < 3.6 && flyby >= 3.6) {
          sfx.giggle ? sfx.giggle() : sfx.hello();
          S.confetti(
            flyer.x,
            (flyer.y || 0) + 1.6,
            flyer.z,
            ['#f2c65c', '#c9b4ee', '#f4a6c4', '#fbf7ee'],
            16,
            S.starGeo,
            2
          );
        }
      }
      // pouring: the bottle up over the pumpkin, tipped; pink drops fall on it; it sparkles pink; then it shrinks
      {
        // (above the pumpkin all the time, stalk and all: upright its foot is over the stalk, and it sinks a little as it tips)
        const yW = S.heightAt(wx, wz) ?? y,
          tipped = Math.max(0, Math.min(1, (pour - 2.4) / 1.3)),
          mouth = [wx + side * 0.12, yW + 3.05 - 0.45 * tipped, wz + 0.3];
        if (pour >= 0) {
          pour += dt;
          const h = S.hand(),
            up = Math.min(1, pour / 2),
            e = up * up * (3 - 2 * up),
            lean = tipped * 2.05,
            foot = stream.foot(mouth, lean, side),
            // (out of her hands it rises straight up first and then goes over the top, never through the pumpkin)
            mid = [h.x + side * 0.1, mouth[1] + 0.3, mouth[2]],
            at3 = k => (1 - e) * (1 - e) * [h.x, h.y, h.z][k] + 2 * e * (1 - e) * mid[k] + e * e * foot[k];
          bottle.g.visible = pour < 6.6;
          bottle.x = at3(0);
          bottle.floatY = bottle.y = at3(1);
          bottle.z = at3(2);
          bottle.face = -side;
          tip = -lean;
          // (its tilt set every frame, with its place: set only on the stop motion's steps it jittered)
          bottle.pose.rotation.z = tip * bottle.face;
          girl.poseName = pour < 6.6 ? 'up' : null;
          if (pour > 4) glow = 1;
          if (pour >= 6.8) {
            pour = -1;
            girl.poseName = null;
            bottle.g.visible = false;
            at = 1;
            t = 0;
          }
        }
        stream.step(dt, pour > 3.4 && pour < 6, mouth, side, yW + 1.75);
      }
      if (glow > 0 && at < 2 && Math.floor(time * 6) !== Math.floor((time - dt) * 6))
        S.confetti(
          wx + (Math.random() - 0.5) * 2.4,
          y + 0.4 + Math.random() * 1.6,
          wz + 1.0,
          ['#f6c3d5', '#fbdbe6', '#fff6c9'],
          2,
          S.starGeo,
          0.9
        );
      if (at === 1) {
        t += dt;
        // a long squeaky shrink, wobbling as it goes
        const k = Math.min(1, t / 2.2),
          e = 1 - (1 - k) * (1 - k),
          s = 1 - e * (1 - SMALL);
        body.scale.set(s + Math.sin(t * 20) * 0.04 * (1 - k), s - Math.sin(t * 20) * 0.04 * (1 - k), s);
        if (Math.floor(t * 7) !== Math.floor((t - dt) * 7) && t < 2.2) sfx.peep();
        if (t > 2.3 && t - dt <= 2.3) {
          glow = 0;
          sfx.chime();
          S.confetti(wx, y + 0.8, wz, ['#ef8f3a', '#f8dde4', '#bba6ea', '#f2c65c'], 26, S.starGeo, 2.6);
          wall[2] = 0;
        }
        if (t > 2.3) {
          const k2 = Math.min(1, (t - 2.3) / 0.6);
          g.position.set(x + (SIDE[0] - x) * k2, y + Math.sin(k2 * Math.PI) * 0.8, z + (SIDE[1] - z) * k2);
        }
        if (t > 2.9) {
          set(2);
          S.coins.reward('pompoen', wx, y + 1, wz);
          if (S.playing() === pourToy) flyBy();
        }
      }
      if (stepped) {
        if (wob > 0.03) {
          wob *= 0.8;
          g.rotation.z = Math.sin(tick * 2.2) * 0.06 * wob;
        } else g.rotation.z = 0;
      }
      if (boing > 0) {
        boing = Math.max(0, boing - dt * 2.2);
        body.scale.set(
          SMALL * (1 + Math.sin(boing * 14) * 0.2 * boing),
          SMALL * (1 - Math.sin(boing * 14) * 0.2 * boing),
          SMALL
        );
      }
    }
  };
}
