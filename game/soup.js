// The soup pot in the kitchen gardens (Oscar, 2026-12-21: "right now there isnt really much to do with the food we grow
// here. would be nice to feed some animals. or to put it in some pot to make soup"). A black pot over a little fire.
//   a vegetable in her hands, a tap on the pot   it goes in with a plop and floats there as a piece of its own colour
//   empty hands, a tap                           she stirs: the pieces go round and the broth takes the colour of what
//                                                is in it (carrots orange, tomatoes red, cabbage green, pumpkin yellow,
//                                                and every mix between)
//   stirred, a tap                               a bowl of it in her hands: whoever she taps next gets it and slurps it
//                                                up (likes.js). One bowl for every vegetable that went in
//   a bowl in her hands, a tap on the pot        back in the pot it goes
// Nothing is counted and no mix is wrong; an empty pot gives a little hop when tapped with empty hands.
import { THREE, paper, rng } from './kit.js';
import { THINGS } from './things.js';

const COL = { wortel: '#E2803E', tomaat: '#D9534A', kool: '#8DBF6A', pompoen: '#E8A23A' },
  BROTH = '#EFE3B8',
  MAX = 6;

/** o: { at: [x, z], y: the ground, farm: the farm toy (state().holding, takeHeld()) } (the set's own measure) */
export function soupPot(S, o) {
  const { girl, sfx } = S,
    [px, pz] = o.at,
    y = o.y,
    R = rng(912),
    g = new THREE.Group();
  g.userData.live = true;
  g.position.set(px, y, pz);
  S.root.add(g);
  const part = (geo, col, opt) => {
    const m = new THREE.Mesh(geo, paper(col, opt));
    m.castShadow = true;
    g.add(m);
    return m;
  };
  // three stones, two logs and the flames between them
  for (const a of [0.4, 2.5, 4.6]) {
    const s = part(new THREE.DodecahedronGeometry(0.15, 0), '#b9b2a6');
    s.position.set(Math.cos(a) * 0.46, 0.09, Math.sin(a) * 0.46);
    s.scale.y = 0.75;
  }
  for (const a of [0.5, -0.6]) {
    const l = part(new THREE.CylinderGeometry(0.045, 0.045, 1.15, 7), '#8d6a48');
    l.rotation.z = Math.PI / 2;
    l.rotation.y = a;
    l.position.y = 0.05;
  }
  const flames = [0, 1, 2].map(i => {
    const f = part(new THREE.ConeGeometry(0.09 - i * 0.02, 0.26 - i * 0.04, 5), ['#f2a33c', '#f6c95a', '#e8733a'][i]);
    f.castShadow = false;
    // (licking up round the belly's front, outside it: under the middle they stood up inside the open pot)
    f.position.set((i - 1) * 0.34, 0.12, i === 1 ? 0.54 : 0.38);
    return f;
  });
  // the pot: a round black belly open at the top, a rim, two ears; the soup in it, and the ladle leaning on the rim
  // (wide and open, the soup always near the rim: the camera looks from low down and must see into it)
  const POT_Y = 0.56,
    BR = 0.55,
    OPEN = Math.PI * 0.36,
    belly = part(new THREE.SphereGeometry(BR, 18, 10, 0, Math.PI * 2, OPEN, Math.PI - OPEN), '#4a4650', {
      side: THREE.DoubleSide
    });
  belly.position.y = POT_Y;
  const RIM_R = BR * Math.sin(OPEN),
    RIM_Y = POT_Y + BR * Math.cos(OPEN),
    rim = part(new THREE.TorusGeometry(RIM_R, 0.03, 6, 20), '#3d3a44');
  rim.rotation.x = Math.PI / 2;
  rim.position.y = RIM_Y;
  for (const s of [-1, 1]) {
    const ear = part(new THREE.TorusGeometry(0.07, 0.02, 5, 10, Math.PI), '#3d3a44');
    ear.position.set(s * (RIM_R + 0.06), RIM_Y - 0.06, 0);
    ear.rotation.z = (-s * Math.PI) / 2;
  }
  // (materials of its own for what changes colour: paper()'s are shared by the whole world)
  const soupMat = paper(BROTH).clone(),
    soup = new THREE.Mesh(new THREE.CircleGeometry(RIM_R - 0.015, 20), soupMat);
  soup.rotation.x = -Math.PI / 2;
  g.add(soup);
  const ladle = new THREE.Group();
  {
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.7, 6), paper('#b88a5a'));
    stick.position.y = 0.35;
    const cup = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6, 0, Math.PI * 2, Math.PI / 2), paper('#b88a5a'));
    ladle.add(stick, cup);
    g.add(ladle);
  }
  // what floats in it: one piece for each vegetable, of its colour
  const bits = [...Array(MAX)].map(() => {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.1, 0), paper('#ffffff').clone());
    m.scale.y = 0.55;
    m.visible = false;
    g.add(m);
    return m;
  });
  // the piece that flies from her hands, and three wisps of steam
  const fly = new THREE.Mesh(new THREE.IcosahedronGeometry(0.09, 0), paper('#ffffff').clone());
  fly.visible = false;
  S.root.add(fly);
  const steam = [0, 1, 2].map(i => {
    const m = new THREE.Mesh(
      new THREE.CircleGeometry(0.09, 10),
      new THREE.MeshBasicMaterial({ color: '#fbf7ee', transparent: true, opacity: 0, depthWrite: false })
    );
    m.userData.t = i / 3;
    g.add(m);
    return m;
  });
  S.solid({ x: px, z: pz, r: 0.62 });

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
    hop = 0,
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
    level = () => RIM_Y - 0.075 + Math.min(MAX, items.length) * 0.01,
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
        hop = 1;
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
      hop = 1;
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
  S.tap(g, onTap);

  return {
    at: [px, pz],
    state: () => ({ items: [...items], stirred, stirring: stir > 0, bowl: hasBowl, colour: '#' + shown.getHexString() }),
    /** (for tests) what a tap on the pot does */
    tap: onTap,
    step({ dt }) {
      t += dt;
      const [ox, oz] = S.at([0, 0]);
      flames.forEach((f, i) => {
        f.scale.y = 1 + Math.sin(t * (7 + i * 2.3) + i) * 0.22;
        f.rotation.y += dt * 2;
      });
      hop = Math.max(0, hop - dt * 2.5);
      g.position.y = y + Math.sin(hop * Math.PI) * 0.12;
      if (toss) {
        // from her hands in an arc over the rim, and plop
        toss.t += dt;
        const k = Math.min(1, toss.t / 0.5),
          tx = px + ox,
          tz = pz + oz,
          ty = y + level();
        fly.position.set(
          toss.from[0] + (tx - toss.from[0]) * k,
          toss.from[1] + (ty - toss.from[1]) * k + Math.sin(k * Math.PI) * 0.55,
          toss.from[2] + (tz - toss.from[2]) * k
        );
        fly.rotation.x += dt * 9;
        if (k >= 1) {
          items.push(toss.kind);
          toss = null;
          fly.visible = false;
          stirred = false;
          place();
          sfx.splash();
          hop = 0.5;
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
      const ly = level();
      soup.position.y += (ly - soup.position.y) * Math.min(1, dt * 5);
      soup.visible = true;
      const rr = RIM_R * 0.62;
      bits.forEach((m, i) => {
        const a = spin + (i * Math.PI * 2) / MAX + (i % 2) * 0.5;
        m.position.set(Math.cos(a) * rr * (0.55 + (i % 3) * 0.22), soup.position.y + 0.01 + Math.sin(t * 2 + i) * 0.008, Math.sin(a) * rr * (0.55 + (i % 3) * 0.22));
      });
      // the ladle: leaning on the rim, or going round while she stirs
      const la = stir > 0 ? spin * 1.3 : 0.6;
      ladle.position.set(Math.cos(la) * rr * 0.9, soup.position.y - 0.05, Math.sin(la) * rr * 0.9);
      ladle.rotation.z = -Math.cos(la) * 0.35;
      ladle.rotation.x = Math.sin(la) * 0.35;
      for (const m of steam) {
        m.userData.t = (m.userData.t + dt * (items.length ? 0.45 : 0.2)) % 1;
        const k = m.userData.t;
        m.position.set(Math.sin(k * 5 + m.id) * 0.1, RIM_Y + 0.15 + k * 0.8, 0.02);
        m.scale.setScalar(0.7 + k * 1.2);
        m.material.opacity = Math.sin(k * Math.PI) * (items.length ? 0.6 : 0.25);
      }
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
      void R;
    }
  };
}
