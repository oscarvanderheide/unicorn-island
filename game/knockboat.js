// The rowing boat on the sand beside the village's jetty, keel up, its bow to the sea. Somebody is under it, and nobody ever sees who.
//   a tap              she knocks. A breath later it knocks back: as often as she did, and in the same rhythm
//   every second time  the boat goes up on one side after that, and two eyes look out. A knock now, and it claps shut
//   six or more        that was music: the whole boat dances
import { THREE, paper } from './kit.js';
import { matOf } from './gifts.js';
import { E, piece, ink } from './cut.js';

const LONG = 2.15,
  WIDE = 0.52,
  HIGH = 0.6,
  PLANKS = ['#5f9fae', '#f3e8d2', '#5f9fae', '#d9705c'],
  SAND = ['#ecd3a0', '#e3c48c'],
  eyes = shut => ({
    w: 120,
    h: 56,
    draw(g) {
      for (const x of [40, 80]) {
        if (shut) ink(g, '#f6efe2', E(x, 31, 13, 2.6));
        else {
          piece(g, '#f6efe2', E(x, 29, 13, 14));
          ink(g, '#3b2f2f', E(x + 1, 30, 8.5, 10));
          ink(g, '#ffffff', E(x + 4, 26, 2.6, 3));
        }
      }
    }
  });

/** the hull upside down: planks from the rim up to the keel, a sharp bow east, to the sea, and a flat stern west; its south rim on z = 0 */
function hull() {
  const g = new THREE.Group(),
    N = 14,
    at = (i, a, side) => {
      const u = i / N,
        w = WIDE * Math.min(1, 1.12 * Math.sin(Math.min(1, u * 1.35 + 0.02) * (Math.PI / 2)) ** 0.8) * (u > 0.7 ? 1 - (u - 0.7) * 0.6 : 1),
        h = HIGH * (0.6 + 0.4 * Math.sin(Math.min(1, u * 1.5) * (Math.PI / 2)));
      return [(u - 0.5) * LONG + 0.62 * Math.max(0, 1 - u / 0.45) ** 1.5 * Math.sin(a), h * Math.sin(a) ** 0.85, side * w * Math.cos(a) - WIDE];
    };
  PLANKS.forEach((c, k) => {
    const v = [],
      a0 = (k / PLANKS.length) * (Math.PI / 2),
      a1 = ((k + 1) / PLANKS.length) * (Math.PI / 2);
    for (const side of [1, -1])
      for (let i = 0; i < N; i++) {
        const [p, q, r, s] = [at(i, a0, side), at(i + 1, a0, side), at(i + 1, a1, side), at(i, a1, side)];
        v.push(...(side > 0 ? [p, q, r, p, r, s] : [p, r, q, p, s, r]).flat());
      }
    // (the stern, a flat piece)
    const [a, b, d, e] = [at(N, a0, 1), at(N, a0, -1), at(N, a1, -1), at(N, a1, 1)];
    v.push(...[a, b, d, a, d, e].flat());
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, paper(c, { side: THREE.DoubleSide }));
    m.castShadow = m.receiveShadow = true;
    g.add(m);
  });
  const keel = new THREE.Mesh(new THREE.BoxGeometry(LONG * 0.5, 0.07, 0.06), paper('#c79a66'));
  keel.position.set(0.5, HIGH + 0.01, -WIDE);
  keel.castShadow = true;
  g.add(keel);
  // (built with its bow west: turned round)
  g.rotation.y = Math.PI;
  g.position.z = -2 * WIDE;
  const turned = new THREE.Group();
  turned.add(g);
  return turned;
}

export function knockBoat(S, [x, z], y) {
  const { girl, sfx } = S,
    [ox, oz] = S.at([0, 0]),
    COUNT = { knocks: 0, answers: 0, peeks: 0, dances: 0, claps: 0 },
    root = new THREE.Group(),
    // (it goes up at the front, round its back rim)
    lid = new THREE.Group(),
    boat = hull();
  boat.position.z = 2 * WIDE;
  lid.position.z = -2 * WIDE;
  lid.add(boat);
  const dark = new THREE.Mesh(new THREE.PlaneGeometry(LONG * 0.56, 0.3), new THREE.MeshBasicMaterial({ color: '#33282c' })),
    open = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.29), matOf('klopoog', eyes(false), 0)),
    shut = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.29), matOf('klopdicht', eyes(true), 0));
  dark.position.set(-0.08, 0.15, -0.3);
  for (const m of [open, shut]) m.position.set(0.3, 0.14, -0.26);
  for (const m of [dark, open, shut]) m.visible = false;
  root.add(lid, dark, open, shut);
  root.position.set(x, y - 0.02, z + WIDE);
  root.rotation.y = 0.14;
  root.userData.live = true;
  S.root.add(root);

  let t = 0,
    hers = [], // when she knocked
    back = null, // its answer: { at: [seconds], i, t0 }
    rounds = 0,
    peek = null,
    dance = 0,
    bump = 0,
    bumpV = 0,
    ajar = 0;
  const puff = n => S.confetti(x + ox, y + 0.1, z + WIDE + oz, SAND, n, S.circleGeo, 1.2);
  const knock = () => {
    COUNT.knocks++;
    girl.face = x + ox < girl.x ? -1 : 1;
    girl.hopV = 1.1;
    sfx.woodTap(1);
    bumpV -= 0.5;
    if (peek) {
      // caught: it claps shut
      peek = null;
      hers = [];
      COUNT.claps++;
      sfx.thud(0.7);
      puff(8);
      return;
    }
    if (back || dance > 0) return;
    hers.push(t);
    if (hers.length > 12) hers.shift();
  };
  S.tap(root, () => {
    const dx = girl.x - ox - x,
      dz = girl.z - oz - z;
    if (dx < -0.5 && Math.hypot(dx * 0.7, dz) < 1.6) knock();
    else S.walkThen(x - 1.0 + ox, z + WIDE + 0.45 + oz, knock, 1);
  });
  return {
    state: () => ({ ...COUNT, at: [x, y + 0.4, z + 0.3], peeking: !!peek, answering: !!back, dancing: dance > 0 }),
    step({ dt }) {
      dt = Math.min(dt, 0.05);
      t += dt;
      // a breath after her last knock: the same again, from inside
      if (hers.length && !back && t - hers.at(-1) > 0.95) {
        back = { at: hers.map(h => h - hers[0]), i: 0, t0: t };
        hers = [];
      }
      if (back) {
        while (back.i < back.at.length && t - back.t0 >= back.at[back.i]) {
          back.i++;
          sfx.knock();
          sfx.thud(0.55);
          bumpV = 1.5;
          puff(3);
        }
        if (back.i === back.at.length && t - back.t0 > back.at.at(-1) + 0.7) {
          const n = back.at.length;
          back = null;
          COUNT.answers++;
          rounds++;
          if (n >= 6) {
            dance = 2.6;
            COUNT.dances++;
          } else if (rounds % 2 === 0) {
            peek = { t: 0 };
            COUNT.peeks++;
            sfx.creak?.();
          }
        }
      }
      if (peek && (peek.t += dt) > 3.4) peek = null;
      ajar += ((peek ? 1 : 0) - ajar) * Math.min(1, dt * (peek ? 5 : 16));
      bumpV += (-bump * 160 - bumpV * 9) * dt;
      bump += bumpV * dt;
      let hop = 0,
        lean = 0,
        side = 0;
      if (dance > 0) {
        const was = dance;
        dance = Math.max(0, dance - dt);
        const k = 2.6 - dance,
          beat = Math.floor(k / 0.325);
        hop = Math.abs(Math.sin((k / 0.325) * Math.PI)) * 0.2;
        lean = (beat % 2 ? 1 : -1) * Math.sin(((k / 0.325) % 1) * Math.PI) * 0.12;
        side = Math.sin((k / 2.6) * Math.PI * 4) * 0.16;
        if (beat !== Math.floor((2.6 - was) / 0.325)) {
          sfx.thud(0.5);
          puff(4);
        }
      }
      lid.rotation.x = -(ajar * 0.34 + Math.max(0, bump) * 0.9);
      lid.position.y = hop + Math.max(-0.03, bump * 0.35);
      lid.rotation.z = lean;
      lid.position.x = side;
      const seen = ajar > 0.25,
        blink = peek && (Math.abs(peek.t - 1.3) < 0.08 || Math.abs(peek.t - 2.5) < 0.08);
      dark.visible = seen;
      open.visible = seen && !blink;
      shut.visible = seen && !!blink;
      open.position.x = 0.3 + Math.max(-0.16, Math.min(0.16, (girl.x - ox - x) * 0.12));
    }
  };
}
