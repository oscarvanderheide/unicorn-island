// Inside the candy town's cake: a tall hollow seen cut open from the front, a room of its own far beside the world, as her
// bedroom is (Oscar, 2026-12-18: "maybe like an entrance at the bottom into the cake and the bubble as an elevator to the
// top"). The gummy bear's bubble floats in at the door in the cake's foot (cake-lift.js) and rises with her and her baby
// up the middle, past the layers of sponge, jam and cream, with berries and sprinkles baked in, towards a round of light at
// the top; there it goes through the hatch and comes out on the cake's top (the cut back to the world). Walking down off
// the room's front is the way out at the bottom.
// Since 2026-12-18 (Oscar: "the cake should not have a door but always be open. inside, the gummy bear should be. when we
// make him rainbow color he will put us in bubble and we go up ... we should be able to go up again by going inside and
// interacting with the gummy bear. so maybe get rid of the hugging interaction"): she walks in at the cake's open arch, and
// here on the left sits the gummy bear in a little pond of lemonade. Pale, he thinks of the sweets he misses and his
// bubbles pop; she brings them in (cake-lift.js). A rainbow bear: a tap on him and he blows the bubble round her and her
// baby, and up it goes on the right, as often as she likes. No hug.
import { THREE, paper, slab, card, circlePts, edgeMat, whiteEdge } from './kit.js';
import { roomShell } from './rooms.js';
import { soapBubble, cakeLink, WANT } from './cake-lift.js';
import { gummyBear } from './gummy.js';
import { bubbleOver } from './bubble.js';

const W = 7.2,
  D = 3.4,
  H = 10.5,
  // the bubble's way up, on the right; the bear's pond on the left
  UP = 1.45,
  BEAR = [-1.7, -0.45];
// the layers from the plate up: [height, sponge or filling colour] (the outside's tiers, macarons.js, in the same colours)
const LAYERS = [
  [2.2, '#f6d2de'],
  [0.3, '#d9534f'],
  [0.45, '#fffaf2'],
  [2.0, '#fbeed2'],
  [0.3, '#f4a6c4'],
  [0.45, '#fffaf2'],
  [2.0, '#cfe8dc'],
  [0.3, '#f2a03d'],
  [0.4, '#fffaf2'],
  [2.1, '#dcccf2']
];
const ease = k => {
  k = Math.max(0, Math.min(1, k));
  return k * k * (3 - 2 * k);
};

export default {
  name: 'taart',
  build(S) {
    const { girl, sfx } = S,
      root = S.root,
      [ox, oz] = S.at([0, 0]);
    const { put } = roomShell(S, {
      W,
      D,
      H,
      floor: '#fbf5ea',
      boards: null,
      wall: '#f6d2de',
      side: '#eebccc',
      dark: '#3a2630',
      door: 'taart'
    });
    // the layers on the back wall and the two side walls, a band of card each
    let y = 0;
    const bands = new THREE.Group();
    bands.userData.live = true;
    root.add(bands);
    LAYERS.forEach(([h, col], i) => {
      const band = card(
        [
          [-W / 2, 0],
          [W / 2, 0],
          [W / 2, h],
          [-W / 2, h]
        ],
        0.02,
        paper(col)
      );
      band.position.set(0, y, -D / 2 + 0.07);
      bands.add(band);
      for (const s of [-1, 1]) {
        const side = card(
          [
            [-D / 2, 0],
            [D / 2, 0],
            [D / 2, h],
            [-D / 2, h]
          ],
          0.02,
          paper(col)
        );
        side.rotation.y = (s * Math.PI) / 2;
        side.position.set(s * (W / 2 - 0.02), y, 0);
        bands.add(side);
      }
      // berries and sprinkles baked into the sponge
      if (h > 1)
        for (let k = 0; k < 7; k++) {
          const bx = -W / 2 + 0.4 + ((k * 0.61 + i * 0.37) % 1) * (W - 0.8),
            by = y + 0.3 + ((k * 0.43 + i * 0.29) % 1) * (h - 0.6),
            berry = k % 3 === 0;
          const d = card(
            berry
              ? circlePts(0.13, 400 + i * 10 + k, 12)
              : [
                  [-0.09, -0.02],
                  [0.09, -0.02],
                  [0.09, 0.02],
                  [-0.09, 0.02]
                ],
            0.01,
            paper(
              berry ? ['#d9534f', '#9e5fc4', '#f2a03d'][k % 3] : ['#ff8fb4', '#ffd166', '#7fd1c7', '#b69cf0'][k % 4]
            )
          );
          d.position.set(bx, by, -D / 2 + 0.1);
          d.rotation.z = k * 1.3;
          bands.add(d);
        }
      y += h;
    });
    S.glue(bands);
    // the round of light at the top: the hatch, with the sky through it
    const sky = new THREE.Mesh(
      new THREE.CircleGeometry(0.62, 28),
      new THREE.MeshBasicMaterial({ color: '#fff6cf', side: THREE.DoubleSide })
    );
    sky.rotation.x = Math.PI / 2;
    sky.position.set(UP, H - 0.02, -0.1);
    root.add(sky);
    root.add(slab(circlePts(0.75, 931, 24).map(([x, z]) => [x + UP, z - 0.1]), H - 0.01, 0.06, paper('#fffaf2'), whiteEdge));
    const light = S.lamp(0, '#ffe7c4', 12, 1.2);
    light.position.set(0, 4, 1);
    // the way on, at the top: through the hatch onto the cake's top (cake-lift.js has its twin). Never by walking
    S.door('taarttop', [UP - 0.3, -0.3, UP + 0.3, 0.3], [UP, 0], [0, -1], false, null, null, () => false);

    /* the rise: she and her baby in their bubbles, from the floor up the middle to the light */
    const big = soapBubble(S),
      small = soapBubble(S);
    const putB = (b, x, yy, z, r) => {
      b.position.set(x - ox, yy, z - oz);
      b.scale.setScalar(r);
      b.visible = true;
    };
    let t = -1,
      rises = 0;
    const RISE = 7.5;
    // (the film's shot, in the world's measure; the room's own shot below is in its own)
    const shot = {
      ax: ox,
      az: oz,
      fx: 0,
      fz: 0,
      span: 9.2,
      tall: 6.5,
      rise: 0.08,
      riseTall: 0.12,
      ly: 0.4,
      fy: 1,
      lag: 1,
      dof: 0.3,
      range: 4,
      min: 3
    };
    const toy = {
      cinema: true,
      rate: 1.6,
      look: [ox, oz],
      shot: {
        ...shot,
        get span() {
          return Math.max(9.2, (4.65 * innerWidth) / innerHeight);
        }
      },
      step(dt) {
        const was = t;
        t += dt;
        const u = S.uni && !S.uni.away ? S.uni : null,
          k = ease(t / RISE),
          hy = 0.25 + k * (H - 1.4) + Math.sin(t * 2.2) * 0.08 * (1 - k);
        // Lead the camera during the fast middle of the climb, then let it
        // settle halfway between the two bubbles as they reach the ceiling.
        toy.shot.ly = u ? -0.8 + 0.9 * Math.sin((Math.PI * t) / RISE) + 0.68 * (1 - ease(t / 2.5)) : 0.3;
        girl.x = ox + UP - (0.35 - Math.sin(t * 1.3) * 0.12) * (1 - k);
        girl.z = oz + 0.1 - 0.2 * k;
        girl.floatY = hy;
        girl.poseName = 'up';
        girl.view = 'front';
        girl.walking = false;
        putB(big, girl.x, hy + 0.55, girl.z + 0.02, 0.72);
        if (u) {
          u.busy = true;
          // Wait for her bubble to clear, then drift into its wake under the hatch.
          const follow = ease((t - 0.65) / RISE);
          u.floatY = Math.max(hy - 1.52, 0.04 + follow * (H - 2.65));
          const line = ease((hy - u.floatY - 0.72) / 0.72);
          u.x = girl.x + 1.28 * (1 - line);
          u.z = girl.z + 0.1 * (1 - line);
          u.face = -1;
          putB(small, u.x, u.floatY + 0.48, u.z + 0.02, 0.62);
        }
        if (Math.floor(was * 1.4) !== Math.floor(t * 1.4))
          sfx.note([392, 440, 494, 523, 587, 659, 698, 784, 880, 988, 1047][Math.min(10, Math.floor(t * 1.4))]);
        if (t >= RISE + 0.3) {
          t = -1;
          big.visible = small.visible = false;
          girl.floatY = undefined;
          if (u) u.floatY = undefined;
          S.stopPlay();
          S.through('taarttop', 0);
        }
      }
    };
    const rise = () => {
      rises++;
      t = 0;
      sfx.whoosh();
      S.play(toy);
    };

    /* the bear in his lemonade (gummy.js), with what he thinks of and the bubble he blows */
    const gummy = gummyBear(S, BEAR[0], 0, BEAR[1], cakeLink.bearO);
    cakeLink.gummy = gummy;
    const thinks = [0, 1, 2].map(f => bubbleOver(S, 'gedachte-gombeer' + f, WANT, f, 1.7));
    const showWant = () => {
      if (S.gear.bearRainbow || gummy.busy()) return;
      for (const q of thinks) q.hide();
      thinks[cakeLink.wants ? cakeLink.wants() : 0].show(3.2, gummy.f, 2.2);
    };
    const puffs = Array.from({ length: 6 }, () => soapBubble(S));
    let synced = null,
      thinkT = 1,
      near = false,
      popT = 1.5,
      popB = null,
      popK = -1,
      blowT = -1,
      blows = 0,
      from = null,
      uFrom = null;
    const uni = () => (S.uni && !S.uni.away && !S.uni.waits ? S.uni : null);
    // where she stands to be blown into her bubble: at the foot of the way up, his side of it
    const STAND = [ox + UP - 0.35, oz + 0.1];
    const blowToy = {
      cinema: true,
      rate: 1.8,
      look: [ox, oz],
      shot,
      step(dt) {
        const was = blowT;
        blowT += dt;
        const tt = blowT,
          at = x => was < x && tt >= x,
          u = uni(),
          [mx, my, mz] = gummy.mouth();
        // she walks over to the foot of the way up, her baby beside her
        const k0 = ease(tt / 0.9);
        girl.x = from[0] + (STAND[0] - from[0]) * k0;
        girl.z = from[1] + (STAND[1] - from[1]) * k0;
        girl.walking = tt < 0.9;
        girl.view = tt < 0.9 ? 'side' : 'front';
        if (u) {
          u.busy = true;
          u.x = uFrom[0] + (STAND[0] + 1.28 - uFrom[0]) * k0;
          u.z = uFrom[1] + (STAND[1] + 0.1 - uFrom[1]) * k0;
          u.strolling = tt < 0.9;
          if (tt >= 0.9) u.face = -1;
        }
        // he breathes in, and blows: a stream of little bubbles over to her
        if (at(1.0)) {
          gummy.f.hopV = 1.2;
          sfx.hum ? sfx.hum() : sfx.peep();
        }
        gummy.f.g.scale.setScalar(1 + 0.06 * Math.sin(Math.PI * ease((tt - 1.0) / 0.8)));
        if (at(1.8)) sfx.whoosh();
        puffs.forEach((b, i) => {
          const k = (tt - 1.8 - i * 0.12) / 0.7;
          if (k < 0 || k > 1) {
            b.visible = false;
            return;
          }
          putB(b, mx + (girl.x - mx) * k, my + (1.0 - my) * k + Math.sin(k * Math.PI) * 0.5, mz + (girl.z - mz) * k, 0.12 + 0.08 * Math.sin(i));
        });
        // the big bubble grows round her, and a smaller one round her baby, and they float up a little
        const g = ease((tt - 2.3) / 0.9),
          lift = ease((tt - 3.3) / 0.8) * 0.25;
        if (at(2.3)) (sfx.boing || sfx.hop)();
        if (at(3.3)) sfx.giggle ? sfx.giggle() : sfx.hello();
        girl.floatY = lift;
        girl.poseName = tt > 2.3 ? 'up' : null;
        putB(big, girl.x, girl.floatY + 0.55, girl.z + 0.02, 0.72 * g);
        if (u) {
          u.floatY = lift * 0.16;
          putB(small, u.x, u.floatY + 0.48, u.z + 0.02, 0.62 * g);
        }
        if (tt >= 4.2) {
          // on up: the rise, from where they float now
          blowT = -1;
          gummy.f.g.scale.setScalar(1);
          rise();
        }
      }
    };
    const blow = () => {
      if (S.playing() || blowT >= 0 || t >= 0 || !S.gear.bearRainbow) return;
      blows++;
      blowT = 0;
      from = [girl.x, girl.z];
      const u = uni();
      uFrom = u ? [u.x, u.z] : null;
      S.play(blowToy);
    };
    cakeLink.blow = blow;
    cakeLink.state = () => ({ blowing: blowT >= 0, blows, thinking: thinks.some(q => q.on()) });
    // a tap on him with nothing in her hands: a rainbow bear blows the bubble; a pale one thinks of what he misses
    cakeLink.bearO.onTap = () => {
      if (S.playing()) return;
      if (S.gear.bearRainbow) {
        // (her baby still waiting where it fell, outside: he only waves, the bubble is for the two of them)
        if (S.uni && S.uni.waits) {
          gummy.f.hopV = 1.5;
          sfx.giggle ? sfx.giggle() : sfx.hello();
          return;
        }
        S.walkThen(STAND[0] - 0.6, STAND[1] + 0.3, blow, 0.5);
      } else {
        gummy.f.hopV = 0.8;
        showWant();
      }
    };
    return {
      start: [0, D / 2 - 0.95],
      uni: [0.9, D / 2 - 0.8],
      shadow: { follow: 20 },
      step(e) {
        const { dt } = e;
        light.intensity += (1.6 - light.intensity) * Math.min(1, dt * 4);
        gummy.step(e);
        for (const q of thinks) q.step(dt);
        // his colour from the save (cake-lift.js keeps what he has had)
        const want = cakeLink.colourNow ? cakeLink.colourNow() : 4;
        if (synced !== want && !gummy.busy() && blowT < 0) {
          synced = want;
          if (gummy.colour() !== want) gummy.setColour(want);
        }
        if (S.where() !== 'taart') return;
        const d = Math.hypot(girl.x - gummy.f.x, girl.z - gummy.f.z);
        if (!S.gear.bearRainbow) {
          // she comes in, and every while she stays: he thinks of what he is missing (not with it in her hands)
          const was = near;
          near = d < 4;
          thinkT -= dt;
          if (near && !S.playing() && (!was || thinkT < 0)) {
            thinkT = 9;
            if (gummy.holding() < 0) showWant();
          }
          // his bubbles pop as soon as they are blown
          popT -= dt;
          if (popT < 0 && popK < 0 && !gummy.busy()) {
            popT = 3.2 + Math.random();
            popB = popB || soapBubble(S);
            popK = 0;
          }
        }
        if (popB && popK >= 0) {
          popK += dt;
          const [mx, my, mz] = gummy.mouth();
          putB(popB, mx + 0.15, my + popK * 0.35, mz + 0.1, 0.05 + 0.22 * ease(popK / 0.7));
          if (popK > 0.75) {
            popB.visible = false;
            popK = -1;
            (sfx.pop || sfx.click)();
            S.confetti(mx + 0.15, my + 0.3, mz + 0.1, ['#fffdf1', '#baf7ff'], 4, undefined, 0.7);
          }
        }
      },
      toys: {
        bel: { state: () => ({ rising: t >= 0, rises, k: t >= 0 ? +(t / RISE).toFixed(2) : null }), rise },
        gombeer: gummy
      },
      shots: [
        { ...shot, ax: 0, az: 0, name: 'taart', fx: 0.15, fz: 0.15, fy: 0.3, span: 9.6, tall: 7.5, rise: 0.22, riseTall: 0.32, ly: 0.9 }
      ],
      places: { start: [0, D / 2 - 0.95], bear: [BEAR[0] + 1.2, BEAR[1] + 1.4] },
      spots: { gombeerhoofd: gummy.spots.gombeerhoofd }
    };
  }
};
