// The soup pot in the farm's yard (Oscar, 2026-12-21: "right now there isnt really much to do with the food we grow
// here. would be nice to feed some animals. or to put it in some pot to make soup"). An enamel pan on a brick stove.
//   a vegetable in her hands, a tap on the pot   it goes in with a plop and floats there as a piece of its own colour
//   empty hands, a tap                           she stirs: the pieces go round and the broth takes the colour of what
//                                                is in it (carrots orange, tomatoes red, cabbage green, pumpkin yellow,
//                                                and every mix between)
//   stirred, a tap                               a bowl of it in her hands: whoever she taps next gets it and slurps it
//                                                up (likes.js). One bowl for every vegetable that went in
//   a bowl in her hands, a tap on the pot        back in the pot it goes
// Nothing is counted and no mix is wrong; an empty pot gives a little hop when tapped with empty hands.
import { THREE, paper } from './kit.js';
import { THINGS } from './things.js';

const COL = { wortel: '#E2803E', tomaat: '#D9534A', kool: '#8DBF6A', pompoen: '#E8A23A' },
  BROTH = '#EFE3B8',
  MAX = 6;

/** o: { at: [x, z], y: the ground, farm: the farm toy (state().holding, takeHeld()) } (the set's own measure) */
export function soupPot(S, o) {
  const { girl, sfx } = S,
    // (o.at is in the set's measure; figures, walking and confetti want the world's. Given the set's, the pot stood
    // over the sea off the village: Oscar saw it from the zipline, 2026-12-22)
    [lx, lz] = o.at,
    [px, pz] = S.at(o.at),
    y = o.y;
  // The pot is a card cut from paper like everything that lives here (things.js `soeppan`: the pan on its stove, the fire in
  // two drawings that take turns, the steam). Oscar, 2026-12-21, of the first one, a smooth round pot with cones for
  // flames: "use a paper style pot instead". What changes lies on that card as flat sheets of its own: the soup in the
  // pot's mouth, the pieces floating on it, the ladle.
  const D = THINGS.soeppan,
    pot = S.figure('soeppan', D);
  pot.thing = true;
  pot.x = px;
  pot.z = pz;
  const H = D.size,
    W = (D.size * D.w) / D.h,
    at = (cx, cy) => [(cx / D.w - 0.5) * W, (1 - cy / D.h) * H],
    k = H / D.h,
    [mx, my] = at(110, 100),
    RX = 58 * k,
    RY = 13 * k,
    RIM_Y = my;
  const flat = (geo, col, z) => {
    // (materials of its own for what changes colour: paper()'s are shared by the whole world)
    const m = new THREE.Mesh(geo, paper(col, { side: THREE.DoubleSide }).clone());
    m.position.z = z;
    pot.pose.add(m);
    return m;
  };
  const soup = flat(new THREE.CircleGeometry(1, 28), BROTH, 0.012),
    soupMat = soup.material;
  soup.position.set(mx, my, 0.012);
  soup.scale.set(RX, RY, 1);
  const bits = [...Array(MAX)].map((_, i) => {
    const m = flat(new THREE.CircleGeometry(0.075, 5 + (i % 3)), '#ffffff', 0.016 + i * 0.001);
    m.scale.y = 0.55;
    m.visible = false;
    return m;
  });
  const ladle = new THREE.Group();
  {
    const stick = new THREE.Mesh(new THREE.PlaneGeometry(0.045, 0.62), paper('#C79A66', { side: THREE.DoubleSide }));
    stick.position.y = 0.31;
    ladle.add(stick);
    ladle.position.set(mx + RX * 0.45, my - 0.02, 0.024);
    pot.pose.add(ladle);
  }
  // the piece that flies from her hands
  const fly = new THREE.Mesh(new THREE.CircleGeometry(0.1, 6), paper('#ffffff', { side: THREE.DoubleSide }).clone());
  fly.visible = false;
  S.world(fly);
  S.solid({ x: lx, z: lz, r: 0.5 });

  // the bowl she carries (a card, like the vegetables)
  const bowl = S.figure('soepkom', THINGS.soep);
  bowl.thing = true;
  // (it belongs against her card, in her hands)
  bowl.with = girl;
  bowl.g.visible = false;

  const items = []; // the kinds in the pot, one bowl each
  let stirred = false,
    stir = 0,
    hasBowl = false,
    toss = null,
    spin = 0,
    t = 0;
  const me = {},
    shown = new THREE.Color(BROTH),
    want = new THREE.Color(BROTH),
    mix = () => {
      // the colour of what is in it: the broth with every vegetable's own colour stirred through
      const c = new THREE.Color(BROTH);
      if (!items.length) return c;
      let r = 0,
        gg = 0,
        b = 0;
      for (const k of items) {
        const q = new THREE.Color(COL[k] || '#E2803E');
        r += q.r;
        gg += q.g;
        b += q.b;
      }
      return c.lerp(new THREE.Color(r / items.length, gg / items.length, b / items.length), 0.82);
    },
    place = () => {
      bits.forEach((m, i) => {
        m.visible = i < items.length && !stirred;
        if (i < items.length) m.material.color.set(COL[items[i]] || '#E2803E');
      });
      want.copy(stirred ? mix() : new THREE.Color(BROTH));
    },
    beside = () => {
      // (at the pot's side she comes from, a little towards the camera: she and the pot stand next to each other)
      const s = girl.x < px ? -1 : 1;
      return [px + s * 1.15, pz + 0.12];
    },
    putBack = () => {
      // the bowl goes back in the pot (also when something else takes her hands)
      if (!hasBowl) return;
      hasBowl = false;
      bowl.g.visible = false;
      girl.poseName = null;
      items.push(putBack.kind || 'wortel');
      place();
      sfx.splash();
    };
  place();
  S.offer(
    who => {
      if (!hasBowl) return false;
      hasBowl = false;
      bowl.g.visible = false;
      girl.poseName = null;
      S.hands.free(me);
      return 'soep';
    },
    () => (hasBowl ? 'soep' : null)
  );
  const onTap = () => {
    if (S.playing() || toss || stir > 0) return;
    const [bx, bz] = beside(),
      holds = o.farm.state().holding;
    if (holds) {
      if (items.length >= MAX) {
        // full to the rim: the pot says so with a hop, and she keeps what she holds
        pot.hopV = 2.2;
        sfx.peep();
        return;
      }
      S.walkThen(bx, bz, () => {
        const kind = o.farm.takeHeld();
        if (!kind) return;
        const h = S.hand();
        fly.material.color.set(COL[kind] || '#E2803E');
        fly.visible = true;
        toss = { kind, t: 0, from: [h.x, h.y, h.z] };
        sfx.hop();
      });
      return;
    }
    if (hasBowl) {
      S.walkThen(bx, bz, () => {
        if (!hasBowl) return;
        S.hands.free(me);
        putBack();
      });
      return;
    }
    if (!items.length) {
      pot.hopV = 2.2;
      sfx.peep();
      return;
    }
    S.walkThen(bx, bz, () => {
      if (!items.length || hasBowl || stir > 0) return;
      if (!stirred) {
        // she stirs: round goes the ladle, and the pieces with it
        stir = 2.4;
        sfx.swish();
        return;
      }
      // a bowl of it, out of the pot and into her hands
      putBack.kind = items.pop();
      place();
      // (the last bowl out leaves clear broth for the next soup)
      if (!items.length) stirred = false;
      S.hands.take(me, putBack);
      hasBowl = true;
      sfx.pop();
    });
  };
  pot.onTap = onTap;

  return {
    at: [px, pz],
    state: () => ({ items: [...items], stirred, stirring: stir > 0, bowl: hasBowl, colour: '#' + shown.getHexString() }),
    /** (for tests) what a tap on the pot does */
    tap: onTap,
    step({ dt }) {
      t += dt;
      // the fire and the steam: two drawings that take turns, held like stop motion
      pot.setFrame(Math.floor(t * 3.2) % 2);
      if (toss) {
        // from her hands in an arc over the rim, and plop
        toss.t += dt;
        const q = Math.min(1, toss.t / 0.5),
          tx = px,
          tz = pz + 0.03,
          ty = y + RIM_Y;
        fly.position.set(
          toss.from[0] + (tx - toss.from[0]) * q,
          toss.from[1] + (ty - toss.from[1]) * q + Math.sin(q * Math.PI) * 0.55,
          toss.from[2] + (tz - toss.from[2]) * q
        );
        fly.rotation.z += dt * 9;
        if (q >= 1) {
          items.push(toss.kind);
          toss = null;
          fly.visible = false;
          stirred = false;
          place();
          sfx.splash();
          pot.hopV = 1.4;
          S.confetti(px, y + RIM_Y + 0.1, pz, ['#fbf7ee', '#' + shown.getHexString()], 7, undefined, 1.3);
        }
      }
      if (stir > 0) {
        stir -= dt;
        spin += dt * 5.5;
        girl.poseName = 'hold';
        if (stir <= 0) {
          stirred = true;
          girl.poseName = null;
          place();
          sfx.chime();
          S.confetti(px, y + RIM_Y + 0.2, pz, ['#' + mix().getHexString(), '#fbf7ee'], 8, S.starGeo, 1.4);
        } else if (stir < 1.4) want.copy(mix());
      } else spin += dt * 0.25;
      shown.lerp(want, Math.min(1, dt * 2.2));
      soupMat.color.copy(shown);
      bits.forEach((m, i) => {
        const a = spin + (i * Math.PI * 2) / MAX + (i % 2) * 0.5,
          r = 0.45 + (i % 3) * 0.17;
        m.position.x = mx + Math.cos(a) * RX * r;
        m.position.y = my + Math.sin(a) * RY * r;
      });
      // the ladle: leaning in the pot, or going round while she stirs
      ladle.position.x = mx + (stir > 0 ? Math.cos(spin * 1.3) * RX * 0.5 : RX * 0.45);
      ladle.rotation.z = stir > 0 ? -Math.cos(spin * 1.3) * 0.45 : -0.4;
      if (hasBowl) {
        bowl.g.visible = !S.playing();
        if (bowl.g.visible) {
          girl.poseName = 'hold';
          const h = S.hand();
          bowl.x = h.x + girl.face * 0.06;
          bowl.z = h.z + 0.05;
          bowl.floatY = bowl.y = h.y - 0.08;
        }
      }
    }
  };
}
