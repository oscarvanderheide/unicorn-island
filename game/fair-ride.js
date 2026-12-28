// The roller coaster (docs/islands/regenboog-fair-plan.md, "The ride"): their own boat on wheels, up a lift as high as a tower, down, over
// its head in a looping, over the hills, to and fro, and off the end of the rails: far too high into the sky, where the star is, and
// down into the sea. Later the ordinary cart, that comes home under a parasol.
// How it moves is in fair-track.js (sums only); here is what is seen: rails, boat, cart, who sits where, and the camera.
//   fair.parts.ride = { go(then, again), on(), boat, cart }    `then` runs when it is over; `again`: the cart, no star, home by itself.
//   Whichever stands at the station is shown by fair-station.js (`visible`); in between the ride has it
// The camera is the ride's own (`toy.eye`, asked for by paper.js after its own): SHOTS says where it is. It also sets the three of them in
// the boat, exactly: their cards stand up as the boat does, head down in the looping too, and turn only about that.
// The hull is a copy of the real boat's, taken when that is there. Poses with flying hair: gil0, gil1, waai0, waai1 (kids.js)
import { THREE, card, slab, paper, whiteEdge, circlePts, WATER_Y, rng } from './kit.js';
import { regenboogLand } from './lands.js';
import { come, home, mine, run } from './sister.js';
import { mamaSky } from './mamasky.js';
import { SPOTS } from './fair.js';
import { track, atStation, TONGUE, GLIDE, ROLL } from './fair-track.js';
import { DECK } from './fair-station.js';
import { fireworks } from './fireworks.js';
import { SEATS } from './boat.js';
import { babyPose } from './figures.js';
import { picture } from './fair-jungle.js';
import { SEA } from './zee.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  mix = (a, b, k) => a + (b - a) * k,
  ease = k => ((k = clamp(k, 0, 1)), k * k * (3 - 2 * k)),
  TAU = Math.PI * 2,
  PINK = '#ef6f8e',
  LILAC = '#c9a9e0',
  // the boat's middle above the rail it rolls on
  UP = 0.3,
  // the girls sit a little aside of each other, so that nobody is behind anybody's head, from the front or from behind
  ASIDE = { girl: 0.2, uni: 0, zus: -0.2 },
  // the red cart: from its back to its nose, and half its width
  CART = { back: -1.5, nose: 1.14, wide: 0.6 };

export function ride(S, fair) {
  const { girl, sfx, root } = S,
    V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
    BR = regenboogLand().bridge,
    // (where boat.js lets it lie at this jetty: set-strand.js)
    T = track(THREE, [BR.x0 - 1.24, (BR.z0 + BR.z1) / 2]),
    { PART } = T,
    // (where they go into the sea, and where they come out of it again)
    BED = WATER_Y - 0.6,
    WET_IN = T.P.findIndex((q, i) => i * T.STEP > PART.drop && q.p.y < BED) * T.STEP,
    WET_OUT = T.P.findIndex((q, i) => i * T.STEP > PART.burst && q.p.y > BED) * T.STEP,
    under = () => ph === 'rails' && s > WET_IN && s < WET_OUT,
    [ox, oz] = S.at([0, 0]);

  /* ---------------- the rails ---------------- */
  const live = g => ((g.userData.live = g.userData.walkIn = true), g),
    // a broad band of card along the way from a to b (in steps): pink sides, a white rim, a white top. It leans and turns over as the way does
    band = (a, b, into) => {
      const every = 0.45,
        n = Math.max(2, Math.round((b - a) / every)),
        Q = [],
        q = T.frame(),
        CUT = [
          [-0.27, -0.2],
          [-0.27, -0.045],
          [-0.27, 0],
          [-0.13, 0],
          [0.13, 0],
          [0.27, 0],
          [0.27, -0.045],
          [0.27, -0.2],
          [-0.27, -0.2]
        ],
        HUE = [PINK, '#fbf5ea', '#fbf5ea', '#f7b9c8', '#fbf5ea', '#fbf5ea', PINK, PINK];
      for (let i = 0; i <= n; i++) {
        T.at(mix(a, b, i / n), q);
        Q.push(
          CUT.map(([c, y]) => [
            q.p.x + q.side.x * c + q.up.x * y,
            q.p.y + q.side.y * c + q.up.y * y,
            q.p.z + q.side.z * c + q.up.z * y
          ])
        );
      }
      for (const hue of new Set(HUE)) {
        const v = [],
          uv = [];
        for (let i = 0; i < n; i++)
          HUE.forEach((h, j) => {
            if (h !== hue) return;
            v.push(...Q[i][j], ...Q[i][j + 1], ...Q[i + 1][j + 1], ...Q[i][j], ...Q[i + 1][j + 1], ...Q[i + 1][j]);
            const w = i * every;
            uv.push(0, w, 0.3, w, 0.3, w + every, 0, w, 0.3, w + every, 0, w + every);
          });
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
        g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
        g.computeVertexNormals();
        const m = new THREE.Mesh(g, paper(hue, { side: THREE.DoubleSide }));
        m.castShadow = m.receiveShadow = true;
        into.add(m);
      }
    },
    beam = (a, b, w, into, hue = LILAC) => {
      const d = b.clone().sub(a),
        m = new THREE.Mesh(new THREE.BoxGeometry(w, d.length(), w), paper(hue));
      m.position.copy(a).add(b).multiplyScalar(0.5);
      m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
      m.castShadow = true;
      into.add(m);
    },
    footAt = (x, z) => (S.heightAt(ox + x, oz + z) === null ? -1.2 : 0),
    // (is any other piece of the rails in the way of a leg here, from `y` down?)
    taken = (x, y, z, s) =>
      T.P.some((o, i) => i % 6 === 0 && Math.abs(i * T.STEP - s) > 5 && o.p.y < y + 2.6 && Math.hypot(o.p.x - x, o.p.z - z) < 1.7),
    // two legs that stand a little wider the higher it is, rungs between them, and a slanting beam from each pair to the next
    posts = (a, b, every, into) => {
      let was = null,
        turn = 0;
      const q = T.frame();
      for (let s = a; s <= b; s += every) {
        T.at(s, q);
        const flat = Math.hypot(q.t.x, q.t.z) || 1,
          nx = -q.t.z / flat,
          nz = q.t.x / flat,
          p = q.p.clone(),
          foot = p.y < BED ? -11.4 : footAt(p.x, p.z),
          h = p.y - foot,
          wide = y => 0.22 + 0.032 * (p.y - y),
          leg = (side, y) => V(p.x + nx * side * wide(y), y, p.z + nz * side * wide(y));
        // (none where it lies on its side or upside down, none where it nearly lies on the ground)
        if (q.up.y < 0.35 || h < 0.45 || [-1, 1].some(i => taken(leg(i, foot).x, p.y - 1.4, leg(i, foot).z, s))) {
          was = null;
          continue;
        }
        const thick = h > 12 ? 0.2 : 0.13;
        for (const side of [-1, 1]) {
          beam(leg(side, foot), leg(side, p.y - 0.16), thick, into);
          if (foot >= 0) {
            const m = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.12, 0.3), paper('#fbf5ea'));
            m.position.copy(leg(side, foot)).setY(foot + 0.06);
            m.receiveShadow = true;
            into.add(m);
          }
        }
        for (let y = p.y - 1.1; y > foot + 0.8; y -= 3) beam(leg(-1, y), leg(1, y), 0.09, into, '#e4d3f0');
        if (was && Math.min(was.h, h) > 2) {
          // (crosswise between this pair and the last, storey by storey)
          const low = Math.min(was.p.y, p.y) - 0.3;
          for (let y = low, i = turn++; y > foot + 2.4; y -= 5, i++) {
            const y1 = Math.max(foot + 0.4, y - 5);
            if (i % 2) beam(was.leg(1, y), leg(1, y1), 0.09, into, '#e4d3f0');
            else beam(was.leg(1, y1), leg(1, y), 0.09, into, '#e4d3f0');
          }
        }
        was = { p, h, leg };
      }
    };
  const rails = live(new THREE.Group());
  band(0, T.LEN, rails);
  posts(6, PART.lift, 3.4, rails);
  posts(PART.lift + 2, PART.drop + 1, 4.6, rails);
  posts(WET_IN + 6, WET_OUT - 3, 5, rails);
  posts(PART.skim, PART.loop - 1, 4.2, rails);
  posts(PART.round + 1, PART.launch, 5.2, rails);
  posts(PART.launch + 2, PART.ramp + 5, 5, rails);
  // the looping is held up by a mast on either side; the ramp's end by one behind it
  const LOOP = { x0: 1e9, x1: -1e9, y1: 0, z: 0 };
  {
    let i0 = 0,
      i1 = 0;
    T.P.forEach((q, i) => {
      const s = i * T.STEP;
      if (s < PART.loop + 3 || s > PART.round - 3) return;
      if (q.p.x < LOOP.x0) ((LOOP.x0 = q.p.x), (i0 = i));
      if (q.p.x > LOOP.x1) ((LOOP.x1 = q.p.x), (i1 = i));
      LOOP.y1 = Math.max(LOOP.y1, q.p.y);
    });
    LOOP.z = (T.P[i0].p.z + T.P[i1].p.z) / 2;
    for (const [i, out] of [
      [i0, -1],
      [i1, 1]
    ]) {
      const { p } = T.P[i],
        far = p.x + out * 2.6;
      for (const z of [-0.5, 0.5]) {
        beam(V(far + out * 0.8, -1.2, p.z + z * 2.4), V(far - out * 1.1, p.y + 4.6, p.z + z * 0.6), 0.2, rails);
        beam(V(far - out * 0.35, p.y, p.z + z), V(p.x + out * 0.2, p.y, p.z), 0.13, rails, '#e4d3f0');
        beam(V(far - out * 1.1, p.y + 4.6, p.z + z * 0.6), V(p.x - out * 0.9, p.y + 3.4, p.z), 0.13, rails, '#e4d3f0');
      }
      for (let y = 1; y < p.y + 3; y += 3) beam(V(far + out * (0.7 - y * 0.12), y, p.z - 1), V(far + out * (0.7 - y * 0.12), y, p.z + 1), 0.09, rails, '#e4d3f0');
    }
    const e = T.P[T.P.length - 1].p,
      k = T.P[Math.round((T.LEN - 6) / T.STEP)].p;
    for (const z of [-0.6, 0.6]) {
      beam(V(e.x - 2.4, -1.2, e.z + z * 2), V(e.x - 0.3, e.y - 1.4, e.z + z * 0.4), 0.2, rails);
      beam(V(e.x - 1.7, 3.4, e.z + z * 1.6), V(k.x, k.y - 0.2, k.z + z * 0.4), 0.13, rails, '#e4d3f0');
    }
  }
  const railsW = fair.twin(rails),
    whole = live(new THREE.Group());
  root.add(whole);
  for (const g of [rails, railsW]) {
    live(g);
    whole.add(g);
    S.glue(g);
  }

  /* lamps along both edges of the rails, warm balls of paper that burn in the evening */
  const glowMap = (() => {
      const c = document.createElement('canvas');
      c.width = c.height = 64;
      const g = c.getContext('2d'),
        r = g.createRadialGradient(32, 32, 2, 32, 32, 32);
      r.addColorStop(0, 'rgba(255,255,255,.8)');
      r.addColorStop(0.35, 'rgba(255,255,255,.22)');
      r.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = r;
      g.fillRect(0, 0, 64, 64);
      return new THREE.CanvasTexture(c);
    })(),
    bulbMat = new THREE.MeshBasicMaterial({ color: '#ffffff' }),
    haloMat = new THREE.PointsMaterial({
      size: 1.3,
      map: glowMap,
      color: '#ffc766',
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    }),
    DAY = new THREE.Color('#d9c79a'),
    LIT = new THREE.Color('#ffd983'),
    lamps = live(new THREE.Group());
  {
    const at = [],
      q = T.frame(),
      mm = new THREE.Matrix4();
    for (let s = 0.6, i = 0; s < T.LEN; s += 1.5, i++) {
      T.at(s, q);
      at.push(q.p.clone().addScaledVector(q.side, i % 2 ? 0.34 : -0.34).addScaledVector(q.up, -0.04));
    }
    const balls = new THREE.InstancedMesh(new THREE.SphereGeometry(0.095, 8, 6), bulbMat, at.length),
      halo = new THREE.Points(new THREE.BufferGeometry().setFromPoints(at), haloMat);
    at.forEach((q, i) => balls.setMatrixAt(i, mm.makeTranslation(q.x, q.y, q.z)));
    balls.frustumCulled = halo.frustumCulled = false;
    lamps.add(balls, halo);
    whole.add(lamps);
  }

  /* ---------------- the boat on its wheels, and the ordinary cart ---------------- */
  const vehicle = (ends, wide) => {
    const g = live(new THREE.Group()),
      wheels = new THREE.Group();
    g.userData.tapWhenVisible = true;
    g.rotation.order = 'YZX';
    g.visible = false;
    for (const x of ends)
      for (const z of [-wide, wide]) {
        const w = new THREE.Group();
        w.add(
          card(circlePts(0.2, 31), 0.06, paper('#f2ca62'), whiteEdge),
          card(circlePts(0.07, 32), 0.09, paper('#a8743f'), whiteEdge)
        );
        w.position.set(x, -UP + 0.2, z);
        wheels.add(w);
      }
    g.add(wheels);
    g.userData.wheels = wheels;
    // (one box that nobody sees takes the tap for all of it, as wide as a child aims and before whoever stands behind)
    const box = new THREE.Mesh(new THREE.BoxGeometry(3.1, 2.3, 2.1), new THREE.MeshBasicMaterial({ visible: false }));
    box.position.y = 0.85;
    g.add(box);
    g.userData.mobileTarget = true;
    root.add(g);
    return g;
  };
  const boat = vehicle([-0.78, 0.5], 0.48),
    cart = vehicle([-0.98, 0.66], 0.42);
  {
    // (an open carriage, as long and as wide as whoever sits in it needs: the unicorn's tail inside the back, their skirts inside the sides)
    const at = (m, x, y, z, ry = 0) => {
        m.position.set(x, y, z);
        m.rotation.y = ry;
        cart.add(m);
        return m;
      },
      curve = pts => new THREE.SplineCurve(pts.map(q => new THREE.Vector2(...q))).getPoints(26).map(q => [q.x, q.y]),
      // the upper edge of a side: high round the unicorn's back, low where the girls get in, up again to a round nose
      rim = curve([
        [CART.nose, 0.3],
        [CART.nose - 0.06, 0.52],
        [CART.nose - 0.34, 0.5],
        [0.3, 0.38],
        [-0.5, 0.4],
        [-1.12, 0.6],
        [-1.4, 0.74],
        [CART.back, 0.66]
      ]),
      side = [[CART.back + 0.04, 0.0], [CART.nose - 0.16, 0.0], [CART.nose - 0.04, 0.1], ...rim],
      // (a cream band along that edge)
      band = [...rim, ...rim.map(([x, y]) => [clamp(x, CART.back + 0.02, CART.nose - 0.1), y - 0.11]).reverse()],
      end = (h, round) => [
        [-CART.wide, 0],
        [CART.wide, 0],
        [CART.wide, h - round],
        ...Array.from({ length: 13 }, (_, i) => {
          const a = (i / 12) * Math.PI;
          return [Math.cos(a) * CART.wide, h - round + Math.sin(a) * round];
        }),
        [-CART.wide, h - round]
      ];
    for (const s of [-1, 1]) {
      at(card(side, 0.05, paper('#e98f8f'), whiteEdge), 0, 0, s * CART.wide);
      at(card(band, 0.02, paper('#fbf5ea'), whiteEdge), 0, 0, s * (CART.wide + 0.035));
      // (three yellow dots, as on their boat)
      for (const x of [-0.95, -0.12, 0.62]) at(card(circlePts(0.085, 33), 0.02, paper('#f2ca62'), whiteEdge), x, 0.17, s * (CART.wide + 0.035));
    }
    at(card(end(0.76, 0.12), 0.05, paper('#c96a7c'), whiteEdge), CART.back + 0.03, 0.02, 0, Math.PI / 2);
    at(card(end(0.44, 0.06), 0.05, paper('#c96a7c'), whiteEdge), CART.nose - 0.1, 0.04, 0, Math.PI / 2);
    const across = (x0, x1, y, hue) =>
      cart.add(
        slab(
          [
            [x0, -CART.wide + 0.02],
            [x1, -CART.wide + 0.02],
            [x1, CART.wide - 0.02],
            [x0, CART.wide - 0.02]
          ],
          y,
          0.04,
          paper(hue),
          whiteEdge
        )
      );
    across(CART.back + 0.03, CART.nose - 0.1, SEATS.floor, '#f2d6a8');
    // (a bench for each of the girls)
    for (const x of [SEATS.girl, SEATS.zus]) across(x - 0.1, x + 0.1, SEATS.bench, '#c96a7c');
  }
  /* the hull is the real boat's own, copied once it is there: boat.js makes it for the beach, and it is the same boat */
  let hulled = false,
    flag = null;
  const hull = () => {
    if (hulled || !S.shared.boat) return;
    let top = root,
      real = null;
    while (top.parent) top = top.parent;
    for (const o of top.children) if (o.userData.flag && o.userData.flag.parent === o) real = o;
    if (!real) return;
    hulled = true;
    for (const c of real.children) {
      const own = c.clone(true);
      if (c === real.userData.flag) flag = own;
      boat.add(own);
    }
  };


  /* the parasol that carries the cart home: folded away till it opens over them with a clap */
  const parasol = live(new THREE.Group()),
    shadeOf = new THREE.Group(),
    /** the canopy: how far open it is (1), and how far folded down along its stick (1) */
    shade = (open, shut) => {
      shadeOf.scale.set(Math.max(0.02, open * (1 - 0.92 * shut)), 1 + 0.25 * shut, Math.max(0.02, open * (1 - 0.92 * shut)));
    };
  {
    const n = 12,
      R = 2.5,
      rib = i => V(Math.cos((i / n) * TAU) * R, 2.75, Math.sin((i / n) * TAU) * R),
      tip = V(0, 3.75, 0);
    for (const [k, hue] of ['#f2ca62', '#fbf5ea', '#e98f8f'].entries()) {
      const v = [];
      for (let i = k; i < n; i += 3) v.push(...tip.toArray(), ...rib(i + 1).toArray(), ...rib(i).toArray());
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
      g.computeVertexNormals();
      const m = new THREE.Mesh(g, paper(hue, { side: THREE.DoubleSide }));
      m.castShadow = true;
      shadeOf.add(m);
    }
    // (its stick is stuck in the cart's back, behind the unicorn, and bends forward over them)
    const stick = [V(CART.back + 0.35, 0.05, 0), V(CART.back + 0.35, 1.5, 0), V(-0.25, 2.3, 0), V(0, 2.75, 0), V(0, 3.8, 0)];
    stick.slice(1).forEach((q, i) => beam(stick[i], q, 0.07, parasol, '#fbf5ea'));
    for (let i = 0; i < n; i += 3) beam(V(0, 2.75, 0), rib(i).lerp(V(0, 3.1, 0), 0.35), 0.04, shadeOf, '#fbf5ea');
    parasol.add(shadeOf);
    // (its middle is the stick's foot)
    for (const c of parasol.children) c.position.x -= CART.back + 0.35;
    parasol.position.set(CART.back, 0, 0);
    parasol.visible = false;
    cart.add(parasol);
  }

  /* ---------------- the tongue behind the station ----------------
     As the cart comes home it shoots out over the planks and the water, like the paper blower at a party, the cart comes down on it and rolls in, and it
     curls up again. The same band as the rails, so it is the rails that go on */
  const blower = live(new THREE.Group()),
    strip = new THREE.Group(),
    curl = new THREE.Group();
  {
    const lane = (z0, z1, y0, y1, hue) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(TONGUE, y1 - y0, z1 - z0), paper(hue));
      m.position.set(-TONGUE / 2, (y0 + y1) / 2, (z0 + z1) / 2);
      m.castShadow = m.receiveShadow = true;
      strip.add(m);
    };
    lane(-0.27, -0.13, -0.09, 0, '#fbf5ea');
    lane(-0.13, 0.13, -0.09, -0.002, '#f7b9c8');
    lane(0.13, 0.27, -0.09, 0, '#fbf5ea');
    lane(-0.285, 0.285, -0.12, -0.05, PINK);
    // (what is still rolled up: a disc with a spiral on it, lying on top of the band's end)
    const spiral = [];
    for (let i = 0; i <= 70; i++) spiral.push([Math.cos((i / 70) * TAU * 2.5) * (0.12 + 0.76 * (i / 70)), Math.sin((i / 70) * TAU * 2.5) * (0.12 + 0.76 * (i / 70))]);
    for (let i = 70; i >= 0; i--) spiral.push([Math.cos((i / 70) * TAU * 2.5) * (0.02 + 0.76 * (i / 70)), Math.sin((i / 70) * TAU * 2.5) * (0.02 + 0.76 * (i / 70))]);
    const body = card(circlePts(1, 34, 24), 0.56, paper(PINK), paper('#f7b9c8'));
    curl.add(body);
    for (const z of [-0.29, 0.29]) {
      const m = card(spiral, 0.02, paper('#fbf5ea'), whiteEdge);
      m.position.z = z;
      curl.add(m);
    }
    blower.add(strip, curl);
    blower.position.copy(T.P[0].p);
    blower.rotation.y = -Math.atan2(T.P[0].t.z, T.P[0].t.x);
    root.add(blower);
  }
  /** how far out it is: 0 to 1 */
  const REST = 1.86, // (behind the tail of what stands at the station)
    stickOut = k => {
      const long = mix(REST, TONGUE, k),
        r = 0.42 * Math.sqrt(1 - 0.93 * k);
      strip.scale.x = long / TONGUE;
      curl.position.set(-long, r * 0.94, 0);
      curl.scale.set(r, r, 1);
      curl.rotation.z = (long - REST) * 2.2;
    };
  stickOut(0);
  let lick = 0;

  /* ---------------- far up: the star, clouds of card and small stars of paper round the way they fly ---------------- */
  let halo = null;
  const star = live(new THREE.Group()),
    HANG = (() => {
      const q = T.fly(T.TOP + 0.12, T.frame());
      return [q.p.x, q.p.y + 2.35, q.p.z];
    })();
  star.add(
    card(
      Array.from({ length: 10 }, (_, i) => {
        const a = Math.PI / 2 + (i * Math.PI) / 5,
          r = i % 2 ? 0.29 : 0.6;
        return [Math.cos(a) * r, Math.sin(a) * r];
      }),
      0.1,
      new THREE.MeshBasicMaterial({ color: '#ffd95a' }),
      new THREE.MeshBasicMaterial({ color: '#fff6d8' })
    )
  );
  {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d'),
      r = g.createRadialGradient(64, 64, 6, 64, 64, 64);
    r.addColorStop(0, 'rgba(255,236,170,.55)');
    r.addColorStop(0.4, 'rgba(255,232,170,.14)');
    r.addColorStop(1, 'rgba(255,236,180,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
    halo = new THREE.Mesh(
      new THREE.PlaneGeometry(4.8, 4.8),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })
    );
    halo.position.z = -0.12;
    star.add(halo);
  }

  star.visible = false;
  root.add(star);
  const heights = live(new THREE.Group());
  {
    const cloudOf = seed => {
      const R = rng(seed),
        balls = Array.from({ length: 5 }, (_, i) => [(i - 2) * 0.62 + (R() - 0.5) * 0.2, R() * 0.35 - (i % 4 ? 0 : 0.18), 0.5 + 0.22 * R() + (i % 4 ? 0.14 : 0)]),
        pts = Array.from({ length: 80 }, (_, k) => {
          // (the outline round a few balls: from the middle outwards to the farthest one)
          const a = (k / 80) * TAU,
            c = Math.cos(a),
            n = Math.sin(a);
          let far = 0.3;
          for (const [x, y, q] of balls) {
            const along = x * c + y * n,
              off = x * n - y * c;
            if (Math.abs(off) < q) far = Math.max(far, along + Math.sqrt(q * q - off * off));
          }
          return [c * far, n * far];
        }),
        g = new THREE.Group(),
        back = card(pts, 0.05, paper('#aab6e6', { extra: { emissive: '#36427c' } }), whiteEdge),
        front = card(pts, 0.05, paper('#eef1ff', { extra: { emissive: '#46528c' } }), whiteEdge);
      back.position.set(0.3, 0.22, -0.12);
      g.add(back, front);
      return g;
    };
    // [when in the flight, how far to the west, to the south, how large]: never across their way
    const q = T.frame();
    [
      [0.42, 3.4, 1.6, 1.5],
      [0.55, -3.8, -2.4, 1.9],
      [0.8, 0.6, -4.2, 1.7],
      [1.05, -4.4, 2.2, 1.8],
      [1.5, 4.4, -2.6, 2.1],
      [1.75, -4.8, -0.6, 1.7],
      // (a bank of them behind the boat, up at the star)
      [2.25, 13, -7, 2.7],
      [2.5, 16, 1, 3.4],
      [2.86, 13, 8, 2.9],
      [3.1, 19, 13, 3.6]
    ].forEach(([at, x, z, k], i) => {
      const g = cloudOf(60 + i * 7);
      T.fly(at, q);
      g.position.set(q.p.x + x, q.p.y - (at > 2 ? 3.6 : 0), q.p.z + z);
      g.scale.setScalar(k);
      g.userData.cloud = i;
      g.userData.home = g.position.clone();
      heights.add(g);
    });
    const pts = new THREE.Shape(
        Array.from({ length: 10 }, (_, i) => {
          const a = Math.PI / 2 + (i * Math.PI) / 5,
            r = i % 2 ? 0.42 : 1;
          return new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r);
        })
      ),
      R = rng(77),
      // (one dome of them round the star, and a wide one round the whole ride)
      DOMES = [
        [150, V(HANG[0], HANG[1] - 14, HANG[2]), 55, 30, 1, -0.1],
        [260, V(-16, 0, -8), 130, 40, 2.3, 0.05]
      ],
      small = new THREE.InstancedMesh(
        new THREE.ShapeGeometry(pts),
        new THREE.MeshBasicMaterial({ color: '#fff3cf', fog: false, side: THREE.DoubleSide }),
        410
      ),
      o = new THREE.Object3D();
    let n = 0;
    for (const [N, mid, near, more, size, low] of DOMES)
      for (let i = 0; i < N; i++) {
        const a = R() * TAU,
          up = low + (1 - low) * R(),
          far = near + R() * more,
          w = Math.sqrt(Math.max(0, 1 - up * up));
        o.position.set(mid.x + Math.cos(a) * w * far, mid.y + up * far, mid.z + Math.sin(a) * w * far);
        o.lookAt(mid);
        o.rotateZ(R() * TAU);
        o.scale.setScalar((0.16 + 0.3 * R() ** 2) * size);
        o.updateMatrix();
        small.setMatrixAt(n++, o.matrix);
      }
    small.frustumCulled = false;
    heights.add(small);
  }
  heights.visible = false;
  root.add(heights);

  /* ---------------- under water, for the two seconds that they are there: a room of its own round the rails, only to be seen from inside. Dark
     blue below and lighter above, light falling in, jellyfish that glow, a school of little fish, and the whale who comes to see ---------------- */
  const deep = live(new THREE.Group()),
    JELLIES = [],
    FISH = [],
    BUBBLES = [];
  let deepGlow = null;
  {
    const a = T.at(WET_IN, T.frame()).p.x,
      b = T.at(WET_OUT, T.frame()).p.x,
      mid = (a + b) / 2,
      z0 = T.at(PART.burst, T.frame()).p.z,
      R = rng(31),
      room = new THREE.SphereGeometry(1, 32, 18),
      hue = [],
      low = new THREE.Color('#111c48'),
      top = new THREE.Color('#2f8aa8'),
      c = new THREE.Color(),
      pos = room.attributes.position,
      lit = (col, by = 0.5) => paper(col, { extra: { emissive: col, emissiveIntensity: by } });
    for (let i = 0; i < pos.count; i++) {
      c.lerpColors(low, top, ease(pos.getY(i) * 0.62 + 0.42));
      hue.push(c.r, c.g, c.b);
    }
    room.setAttribute('color', new THREE.Float32BufferAttribute(hue, 3));
    const wall = new THREE.Mesh(room, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false }));
    wall.scale.set((b - a) / 2 + 30, 17, 24);
    wall.position.set(mid, -6, z0);
    deep.add(wall);
    // the bottom, in layers one behind the other, both ways: hills with weed on them, darker the nearer they are
    for (let i = 0; i < 9; i++) {
      const x = a - 14 + (i * (b - a + 26)) / 8,
        n = 26,
        pts = [[-17, -9]];
      for (let k = 0; k <= n; k++) {
        const z = -17 + (k * 34) / n;
        pts.push([z, 1.1 + 0.8 * Math.sin(z * 0.45 + i * 1.7) + 0.075 * Math.min(9, Math.abs(z)) ** 1.5]);
      }
      pts.push([17, -9]);
      const m = card(pts, 0.1, lit(['#27477f', '#2d5590', '#23407a'][i % 3], 0.45), whiteEdge);
      m.rotation.y = -Math.PI / 2;
      m.position.set(x, -11.6, z0);
      deep.add(m);
      for (const side of [-1, 1])
        for (let j = 0; j < 2; j++) {
          // (weed: long leaves that stand up from it, never over the rails)
          const h = 3 + 3.4 * R(),
            w = 0.28 + 0.14 * R(),
            left = [],
            right = [];
          for (let k = 0; k <= 10; k++) {
            const u = k / 10,
              bow = Math.sin(u * 5 + i + j) * 0.32;
            left.push([bow - w * (1 - u * 0.75), u * h]);
            right.unshift([bow + w * (1 - u * 0.75), u * h]);
          }
          const l = card([...left, ...right], 0.05, lit(['#3f9a86', '#7a6cc4', '#4fae9a', '#c07ab0'][(i + j * 2 + (side > 0 ? 1 : 0)) % 4], 0.4), whiteEdge);
          l.rotation.y = -Math.PI / 2;
          l.position.set(x + 0.4, -10.6, z0 + side * (3 + 7 * R()));
          deep.add(l);
        }
    }
    // light that falls in from above
    for (let i = 0; i < 7; i++) {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(1.6 + R() * 1.8, 17),
        new THREE.MeshBasicMaterial({ color: '#8fe0ee', transparent: true, opacity: 0.1, depthWrite: false, fog: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })
      );
      m.position.set(a + ((b - a) * i) / 6, -6, z0 + (i % 2 ? 1 : -1) * (3 + R() * 6));
      m.rotation.set(0.32, -Math.PI / 2, 0, 'YXZ');
      deep.add(m);
    }
    const one = (key, D, high, frame = 0) => {
        const m = picture('ride-' + key, { ...D, draw: g => D.draw(g, frame) }, high, 4, 1.4);
        m.castShadow = false;
        m.userData.walkIn = true;
        deep.add(m);
        return m;
      },
      glow = [];
    for (let i = 0; i < 16; i++) {
      const high = 1.3 + 1.5 * R(),
        side = i % 2 ? 1 : -1,
        m = one('kwal', SEA.jelly, high),
        at = [a - 5 + (i * (b - a + 9)) / 15, -9 + 5.6 * ((i * 0.38) % 1), z0 + side * (2.3 + ((i * 0.62) % 1) * 5)];
      m.position.set(...at);
      JELLIES.push({ m, at, w: i * 1.3 });
      glow.push(V(at[0], at[1] + high * 0.6, at[2]));
    }
    deepGlow = new THREE.Points(
      new THREE.BufferGeometry().setFromPoints(glow),
      new THREE.PointsMaterial({ size: 6.5, map: glowMap, color: '#ff9fe0', transparent: true, opacity: 0.6, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })
    );
    deepGlow.frustumCulled = false;
    deep.add(deepGlow);
    for (let i = 0; i < 14; i++) {
      const m = one(i % 2 ? 'visA' : 'visB', i % 2 ? SEA.fishA : SEA.fishB, 0.42);
      FISH.push({ m, at: [mid - 6 + (i % 5) * 1.1 + (i % 2) * 0.5, -3.6 - (i % 4) * 0.62, z0 + 3.6 + (i % 3) * 0.8], w: i });
    }
    const whale = one('walvis', SEA.whale, 4.6);
    // (his head towards them)
    whale.scale.x = -1;
    FISH.push({ m: whale, at: [a - 3, -8.6, z0 - 10.5], w: 0, slow: true });
    for (let i = 0; i < 34; i++) {
      const m = new THREE.Mesh(new THREE.CircleGeometry(0.05 + 0.1 * R(), 14), new THREE.MeshBasicMaterial({ color: '#dff6fb', transparent: true, opacity: 0.8, fog: false }));
      m.visible = false;
      deep.add(m);
      BUBBLES.push({ m, t: 9, v: V() });
    }
    deep.visible = false;
    root.add(deep);
  }
  let bubbled = 0;
  const stepDeep = (dt, camera) => {
    deep.visible = ph === 'rails' && s > WET_IN - 1 && s < WET_OUT && camera.position.y < BED;
    if (!deep.visible) return;
    JELLIES.forEach((j, i) => {
      const u = Math.sin(all * 2.6 + j.w);
      j.m.position.set(j.at[0], j.at[1] + u * 0.22, j.at[2]);
      j.m.scale.set(1 - 0.09 * u, 1 + 0.1 * u, 1);
      j.m.quaternion.copy(camera.quaternion);
    });
    for (const f of FISH) {
      f.m.position.set(f.at[0] + (f.slow ? 0 : Math.sin(all + f.w) * 0.4), f.at[1] + Math.sin(all * 1.7 + f.w) * 0.12, f.at[2]);
      f.m.quaternion.copy(camera.quaternion);
    }
    // (what they breathe out)
    bubbled += dt * 26;
    for (const b of BUBBLES) {
      b.t += dt;
      if (b.t > 1.1 && bubbled > 1) {
        bubbled -= 1;
        b.t = 0;
        b.m.position.copy(p).addScaledVector(F.up, 1 + Math.random() * 0.8).addScaledVector(F.side, (Math.random() - 0.5) * 1.4).addScaledVector(F.t, Math.random() * 2 - 1);
        b.v.set((Math.random() - 0.5) * 0.8, 1.6 + Math.random() * 1.6, (Math.random() - 0.5) * 0.8);
      }
      b.m.visible = b.t < 1.1;
      b.m.position.addScaledVector(b.v, dt);
      b.m.quaternion.copy(camera.quaternion);
    }
  };

  /* a hoop over the last straight with a sheet of paper in it, a star on it: they go right through */
  let HOOP_Y = 0,
    sunk = 0; // (how far the rails are down in the sea: 0 they stand, 1 gone)
  const sunkAt = [1e9, 0],
    hoop = live(new THREE.Group()),
    HOOP = PART.launch + 13,
    bitsOfIt = [];
  {
    const q = T.at(HOOP, T.frame()),
      R = 1.75,
      ring = Array.from({ length: 40 }, (_, i) => [Math.cos((i / 40) * TAU) * (R + 0.24), Math.sin((i / 40) * TAU) * (R + 0.24)]),
      hole = Array.from({ length: 40 }, (_, i) => [Math.cos((i / 40) * TAU) * R, Math.sin((i / 40) * TAU) * R]);
    hoop.add(card(ring, 0.16, paper('#f2ca62'), whiteEdge, [hole]));
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU,
        b = ((i + 1) / 10) * TAU,
        m = card(
          [
            [0, 0],
            [Math.cos(a) * R, Math.sin(a) * R],
            [Math.cos((a + b) / 2) * R, Math.sin((a + b) / 2) * R],
            [Math.cos(b) * R, Math.sin(b) * R]
          ],
          0.03,
          paper(i % 2 ? '#f7b9c8' : '#fbf5ea'),
          whiteEdge
        ),
        g = new THREE.Group();
      g.userData.a = (a + b) / 2;
      g.add(m);
      hoop.add(g);
      bitsOfIt.push(g);
    }
    hoop.position.copy(q.p).addScaledVector(q.up, 1.2);
    hoop.rotation.y = Math.atan2(q.t.x, q.t.z);
    for (const s of [-1, 1]) beam(V(s * 1.2, -1.45, 0), V(s * 1.45, -hoop.position.y - 1, 0), 0.16, hoop);
    hoop.visible = false;
    root.add(hoop);
    HOOP_Y = hoop.position.y;
  }
  let torn = -1;
  const stepHoop = dt => {
    if (torn >= 0) torn += dt;
    for (const [i, g] of bitsOfIt.entries()) {
      const k = Math.max(0, torn),
        a = g.userData.a;
      g.visible = torn < 1.6;
      g.position.set(Math.cos(a) * k * 9, Math.sin(a) * k * 8 - 3.4 * k * k, k * (3 + (i % 3) * 2.4));
      g.rotation.set(k * (4 + (i % 4)), k * (3 + (i % 3)), k * 2);
    }
  };

  /* strips of paper that fly past when they go fast */
  const streaks = live(new THREE.Group()),
    STREAK = Array.from({ length: 24 }, (_, i) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(1, 0.035),
        new THREE.MeshBasicMaterial({ color: ['#ffffff', '#cfe4f7', '#ffe9b8'][i % 3], fog: false, side: THREE.DoubleSide, transparent: true, opacity: 0.75 })
      );
      m.frustumCulled = false;
      streaks.add(m);
      return { m, on: 0, a: i * 2.4, r: 0 };
    });
  root.add(streaks);
  const stepStreaks = (dt, fast) => {
    streaks.visible = fast > 0.02;
    if (!streaks.visible) return;
    STREAK.forEach((k, i) => {
      k.on -= dt * v;
      if (k.on < -9) {
        k.on = 9 + Math.random() * 14;
        k.a += 2.4;
        k.r = 2.1 + Math.random() * 2.6;
      }
      k.m.visible = i / STREAK.length < fast;
      k.m.position
        .copy(F.p)
        .addScaledVector(F.t, k.on)
        .addScaledVector(F.side, Math.cos(k.a) * k.r)
        .addScaledVector(F.up, 0.8 + Math.sin(k.a) * k.r);
      B.makeBasis(F.t, X.copy(F.up).multiplyScalar(-Math.sin(k.a)).addScaledVector(F.side, -Math.cos(k.a)).normalize().cross(F.t).normalize(), Y.crossVectors(F.t, X));
      k.m.quaternion.setFromRotationMatrix(B);
      k.m.scale.x = 0.6 + v * 0.05;
    });
  };

  /* the splash: tongues of water cut from paper, up all round the boat and down again */
  const splash = live(new THREE.Group()),
    tongue = [
      [-0.32, -0.3],
      [0.32, -0.3],
      [0.27, 0.45],
      [0.33, 0.85],
      [0.42, 1.08],
      [0.42, 1.28],
      [0.3, 1.42],
      [0.12, 1.46],
      [-0.05, 1.38],
      [-0.15, 1.18],
      [-0.2, 0.85],
      [-0.26, 0.4]
    ];
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2,
      h = card(tongue, 0.04, paper(['#cfeaf0', '#b4dce8', '#8fc7d6'][i % 3]), whiteEdge);
    h.position.set(Math.cos(a) * 1.5, 0, Math.sin(a) * 0.8);
    // (the ones before the boat stay low: she is always to be seen)
    h.userData.tall = Math.sin(a) > 0.2 ? 0.42 : 1 + 0.55 * Math.abs(Math.sin(i * 2.4));
    h.userData.out = -Math.cos(a) * 0.5;
    if (Math.cos(a) < 0) h.rotation.y = Math.PI;
    splash.add(h);
  }
  splash.visible = false;
  root.add(splash);
  const splashAt = since => {
    splash.visible = since >= 0 && since < 1.15;
    if (!splash.visible) return;
    const k = Math.sin(Math.min(1, Math.pow(since / 1.15, 0.6)) * Math.PI);
    for (const h of splash.children) {
      h.scale.set(0.7 + 0.5 * k, Math.max(0.01, k * h.userData.tall * 1.7), 1);
      h.rotation.z = -Math.abs(h.userData.out) * (0.4 + 0.5 * k);
      h.position.y = -0.25 * (1 - k);
    }
  };
  /** the same splash at any place: where they go under, and where they come out. `turned` towards where the picture is from */
  let gushed = 9;
  const gush = (x, z, turned = 0, size = 1.3) => {
    gushed = 0;
    splash.position.set(x, WATER_Y, z);
    splash.rotation.y = turned;
    splash.scale.setScalar(size);
    sfx.splash(2);
    for (const [k, n, h] of [
      [0, 40, 7],
      [-1.2, 24, 5],
      [1.2, 24, 5]
    ])
      S.confetti(ox + x + k * Math.cos(turned), WATER_Y + 0.1, oz + z - k * Math.sin(turned), ['#cfeaf0', '#ffffff', '#9fd3e0'], n, undefined, h);
  };
  /* the wheels come off in the splash, bob up behind the boat and drift away on the water */
  const loose = live(new THREE.Group());
  loose.visible = false;
  root.add(loose);
  let adrift = -1;
  const setAdrift = (x, z) => {
      if (!loose.children.length)
        for (let i = 0; i < 4; i++) {
          const w = new THREE.Group(),
            c = new THREE.Group();
          c.add(...boat.userData.wheels.children[i].children.map(m => m.clone()));
          c.rotation.x = -1.25;
          w.add(c);
          loose.add(w);
        }
      loose.position.set(x, WATER_Y, z);
      loose.visible = true;
      adrift = 0;
    },
    stepAdrift = dt => {
      if (adrift < 0) return;
      adrift += dt;
      loose.children.forEach((w, i) => {
        const [vx, vz] = [
            [-0.8, 1.7],
            [0, 0.9],
            [-1.3, 2.9],
            [-3.8, 2.2]
          ][i],
          // (one after the other, in a high bow, down beside the way the boat floats: this is where it stops being a cart)
          t1 = Math.max(0, adrift - 0.3 - i * 0.2),
          far = 1.4 * (1 - Math.exp(-t1 * 1.6)) + t1 * 0.05;
        if (t1 && t1 <= dt) sfx.pop();
        w.position.set(
          vx * far,
          0.02 +
            Math.sin(adrift * 2.4 + i * 1.7) * 0.05 +
            1.7 * Math.sin(Math.min(1, t1 / 1.1) * Math.PI) -
            (t1 ? 0 : 0.6),
          vz * far
        );
        w.rotation.set(
          Math.sin(adrift * 1.9 + i) * 0.12,
          adrift * 0.4 * (i % 2 ? 1 : -1),
          Math.sin(adrift * 2.2 + i * 2) * 0.12
        );
        // (they turn over in the air)
        w.rotation.x += Math.min(1, t1 / 1.1) * Math.PI * 2;
        w.scale.setScalar(1.25 * Math.max(0.01, ease((12 - adrift - i * 0.4) / 1.2)));
      });
      if (adrift > 12) {
        adrift = -1;
        loose.visible = false;
      }
    };
  /* the castle as they see it from up here: far, far away on the edge of the sea, no more than a few layers of paper with a light in
     its windows, and mama's stars right over the tallest tower. The real islands are out of the picture meanwhile (`alone`, paper.js).
     Drawn in steps of its own: 0 is the water's edge, the tall tower stands in the middle */
  const FAR = 100, // (how far off it hangs; it goes along with the camera, as what is very far does)
    WIDE = [-0.33, 1.6],
    TALL = [-0.1, 0.85], // (how far to the right of straight ahead, and its size: on a phone lying down, and upright)
    farAway = live(new THREE.Group()),
    farM = [],
    farPaper = color => {
      const m = new THREE.MeshBasicMaterial({ color, fog: false, transparent: true });
      farM.push(m);
      return m;
    },
    TOWER = 5.6; // (how high the floor on top of the tall tower is)
  {
    const put = (pts, z, col, edge) => {
        const m = new THREE.Mesh(
          new THREE.ShapeGeometry(new THREE.Shape(pts.map(q => new THREE.Vector2(...q)))),
          farPaper(col)
        );
        // (its cut edge: the same shape a little larger behind it)
        const rim = new THREE.Mesh(m.geometry, farPaper(edge)),
          b = new THREE.Box3().setFromBufferAttribute(m.geometry.attributes.position),
          mid = b.getCenter(new THREE.Vector3()),
          size = b.getSize(new THREE.Vector3()),
          kx = 1 + 0.2 / size.x,
          ky = 1 + 0.2 / size.y;
        rim.scale.set(kx, ky, 1);
        rim.position.set(mid.x * (1 - kx), mid.y * (1 - ky) + 0.02, z - 0.02);
        m.position.z = z;
        farAway.add(rim, m);
      },
      // a tower: straight up, with teeth on top or a pointed roof
      tower = (x, w, y, z, roof, col, edge) => {
        const h = w / 2;
        if (roof) {
          put(
            [
              [x - h, 1.6],
              [x + h, 1.6],
              [x + h, y],
              [x - h, y]
            ],
            z,
            col,
            edge
          );
          put(
            [
              [x - h * 1.35, y - 0.05],
              [x + h * 1.35, y - 0.05],
              [x, y + roof]
            ],
            z + 0.04,
            '#8f7fcb',
            edge
          );
        } else
          put(
            [
              [x - h, 1.6],
              [x + h, 1.6],
              [x + h, y - 0.75],
              [x + h * 1.3, y - 0.6],
              [x + h * 1.3, y + 0.3],
              [x + h * 0.78, y + 0.3],
              [x + h * 0.78, y],
              [x + h * 0.26, y],
              [x + h * 0.26, y + 0.3],
              [x - h * 0.26, y + 0.3],
              [x - h * 0.26, y],
              [x - h * 0.78, y],
              [x - h * 0.78, y + 0.3],
              [x - h * 1.3, y + 0.3],
              [x - h * 1.3, y - 0.6],
              [x - h, y - 0.75]
            ],
            z,
            col,
            edge
          );
      };
    const BACK_C = '#5a5fb6',
      HILL = '#6a72bd',
      WALLS = '#b7a3dc',
      SNOW = '#b9bdea',
      RIM = '#9297d8';
    // mountains behind, each with a white top
    for (const [x, w, y] of [
      [-8.6, 4.2, 2.5],
      [-6.0, 4.8, 3.5],
      [6.3, 5.0, 3.4],
      [9.0, 4.0, 2.4],
      [-3.6, 4.2, 2.7],
      [3.9, 4.2, 2.8]
    ]) {
      put(
        [
          [x - w / 2, 0],
          [x + w / 2, 0],
          [x + 0.25, y],
          [x - 0.2, y]
        ],
        0,
        BACK_C,
        RIM
      );
      put(
        [
          [x - w * 0.15, y * 0.7],
          [x - w * 0.05, y * 0.78],
          [x + w * 0.05, y * 0.68],
          [x + w * 0.16, y * 0.72],
          [x + 0.25, y],
          [x - 0.2, y]
        ],
        0.03,
        SNOW,
        SNOW
      );
    }
    tower(-2.5, 1.0, 3.6, 0.1, 1.3, WALLS, '#d9cdf0');
    tower(2.4, 1.1, 3.4, 0.1, 1.4, WALLS, '#d9cdf0');
    tower(0, 1.35, TOWER, 0.14, 0, '#c9b6e6', '#e6dcf6');
    put(
      [
        [-2.6, 1.4],
        [2.5, 1.4],
        [2.5, 2.9],
        [1.9, 2.9],
        [1.9, 2.65],
        [1.3, 2.65],
        [1.3, 2.9],
        [-1.3, 2.9],
        [-1.3, 2.65],
        [-1.9, 2.65],
        [-1.9, 2.9],
        [-2.6, 2.9]
      ],
      0.2,
      WALLS,
      '#d9cdf0'
    );
    // the hill it stands on, down to the water
    const hill = Array.from({ length: 41 }, (_, i) => {
      const u = i / 20 - 1;
      return [
        u * 11,
        Math.max(
          0.28 * (1 - Math.pow(u, 12)),
          1.95 * Math.pow(Math.max(0, Math.cos((u * Math.PI) / 2)), 0.55) + 0.12 * Math.sin(i * 1.9)
        )
      ];
    });
    put([[-10.7, -0.12], [-5, -0.2], [5, -0.2], [10.7, -0.12], ...hill.reverse()], 0.26, HILL, RIM);
    // lights in the windows
    for (const [x, y, w] of [
      [0, 4.35, 0.2],
      [0, 3.5, 0.17],
      [-2.5, 3.0, 0.16],
      [2.4, 2.85, 0.16],
      [-0.95, 2.25, 0.14],
      [0.95, 2.25, 0.14]
    ]) {
      const m = new THREE.Mesh(
        new THREE.ShapeGeometry(
          new THREE.Shape(
            [
              [-w, -w * 1.3],
              [w, -w * 1.3],
              [w, w * 0.6],
              [w * 0.6, w * 1.3],
              [-w * 0.6, w * 1.3],
              [-w, w * 0.6]
            ].map(q => new THREE.Vector2(...q))
          )
        ),
        farPaper('#ffdf8c')
      );
      m.position.set(x, y, 0.32);
      farAway.add(m);
    }
  }
  // bits of starlight that come down from mama to the tower, one after the other
  const motes = Array.from({ length: 7 }, () => {
    const m = new THREE.Mesh(
      new THREE.ShapeGeometry(
        new THREE.Shape(
          Array.from({ length: 8 }, (_, i) => {
            const a = (i * Math.PI) / 4,
              q = i % 2 ? 0.09 : 0.3;
            return new THREE.Vector2(Math.cos(a) * q, Math.sin(a) * q);
          })
        )
      ),
      new THREE.MeshBasicMaterial({ color: '#fff3c4', fog: false, transparent: true, depthWrite: false })
    );
    m.visible = false;
    farAway.add(m);
    return m;
  });
  farAway.visible = false;
  S.world(farAway);
  let farOn = false;
  /** the other islands gone (true), coming back while the camera looks away (false), or simply there (nothing): paper.js, `alone` */
  const others = gone => {
    farOn = false;
    if (gone === undefined) delete toy.alone;
    else toy.alone = gone;
    // (the rocket stands in the world, not on its island)
    if (S.shared.rocketUp) S.shared.rocketUp.visible = !gone;
  };
  const farView = () => (S.camera.aspect < 1 ? TALL : WIDE);
  const stepFar = () => {
    farAway.visible = farOn;
    if (!farOn) return;
    const [AT, FAR_K] = farView();
    const c = S.camera.position;
    // (its foot just before the line where the drawn sea ends, 138 steps off)
    farAway.position.set(c.x + Math.sin(AT) * FAR, c.y - FAR * ((c.y + 0.62) / 138 + 0.012), c.z - Math.cos(AT) * FAR);
    farAway.scale.setScalar(FAR_K);
    motes.forEach((o, i) => {
      const u = (performance.now() / 3600 + i / motes.length) % 1;
      o.visible = mamaK > 0.6;
      o.position.set(Math.sin(i * 2.1 + u * 4) * (0.5 + 1.3 * (1 - u)), TOWER + 0.45 + (1 - u) * 3, 3);
      o.material.opacity = Math.sin(u * Math.PI) * 0.95;
      o.rotation.z = u * 2 + i;
    });
  };
  let mama = null,
    mamaK = 0;
  const showMama = (dt, want, beat) => {
    if (!mama) {
      if (!want) return;
      mama = mamaSky(S);
    }
    mamaK = clamp(mamaK + (want ? dt / 2 : -dt / 0.6), 0, 1);
    if (mamaK > 0 && want) {
      // (whole between the film's bars, the empty tip of her horn too, and her hooves just over the tower)
      const c = S.camera.position,
        [AT, FAR_K] = farView(),
        q = FAR + 2,
        size = q * 0.0148 * FAR_K;
      mama.place(
        [c.x + Math.sin(AT) * q, farAway.position.y + (TOWER + 0.75) * FAR_K + 1.72 * size, c.z - Math.cos(AT) * q],
        size,
        [c.x, c.z]
      );
    }
    mama.set(ease(mamaK) * 0.8, 0, beat);
  };


  /* ---------------- fireworks that go with the ride ----------------
     Each opens at a place of its own beside the way, a little before they come past: over the lift's top, in the looping, along the hills, a
     row beside the last straight, round them as they go up, and they fall down between them. Afloat the sky is full, round the castle and mama,
     who stay free. In the cart, later, it is a few of them.
     [phase, when (steps, or how far into the flight), how much ahead, aside, higher, size, kind] */
  const fire = fireworks(S),
    SHOW = [
      ['rails', PART.top - 9, 15, -9, 1, 2.6, 'flower'],
      ['rails', PART.top - 6, 13, 9, -2, 2.4, 'star'],
      ['rails', PART.round + 3, 16, 7, 4, 2.8, 'heart'],
      ['rails', PART.round + 14, 17, -6, 2, 2.6, 'flower'],
      ['rails', PART.hills + 2, 20, 6, 2, 2.6, 'star'],
      ['rails', PART.twist - 4, 20, -7, 3, 2.8, 'flower'],
      ['rails', PART.twist + 9, 20, 7, 2, 2.8, 'heart'],
      ['rails', PART.zigzag + 8, 12, -8, 4, 2.4, 'ring'],
      ['rails', PART.launch - 14, 32, 6, 3, 2.4, 'flower'],
      ['rails', PART.launch - 8, 36, 6, 5, 2.4, 'star'],
      ['rails', PART.launch, 38, 7, 4, 2.6, 'heart'],
      ['fly', 0.02, 0.75, 7, 0, 3, 'flower'],
      ['fly', 0.3, 0.8, -7, 0, 3, 'star'],
      ['fly', 0.75, 0.75, 8, 0, 3.2, 'heart'],
      ['fly', T.TOP + 0.75, 0.95, -9, 0, 3.2, 'flower'],
      ['fly', T.TOP + 0.95, 1.1, 8, 0, 3.2, 'star'],
      ['fly', T.TOP + 1.15, 1.2, -8, 0, 3.4, 'heart'],
      ['fly', T.TOP + 1.4, 1.2, 9, 0, 3.4, 'flower']
    ],
    G2 = T.frame();
  /** one burst at a place in the picture (from left to right, from below to above), that far off */
  const skyBurst = (nx, ny, size, o, far = FAR + 8) => {
      const [at, unit] = fire.at(nx, ny, far);
      fire.shoot(at, unit * size, o);
    },
    show = (kind, was, now) =>
      SHOW.forEach(([ph, at, on, aside, up, size, form], i) => {
        if (ph !== kind || was >= at || now < at || (again && i % 3)) return;
        if (ph === 'rails') T.at(Math.min(T.LEN, at + on), G2);
        else T.fly(Math.min(T.DOWN, at + on), G2);
        const n = Math.hypot(G2.side.x, G2.side.z) || 1;
        fire.shoot(
          [ox + G2.p.x + (G2.side.x / n) * aside, Math.max(3, G2.p.y + up), oz + G2.p.z + (G2.side.z / n) * aside],
          size,
          { kind: form, hue: i, rise: 1.6, sound: i % 2 === 0 }
        );
      });
  let dusted = 0,
    dusts = 0;
  // stardust that stays hanging where the wheels have been
  const dust = dt => {
    dusted += v * dt;
    const every = again ? 3 : 1.5;
    if (dusted < every) return;
    dusted = 0;
    const side = (++dusts % 3) - 1;
    fire.dust(
      [ox + F.p.x - F.t.x * 1.6 + F.side.x * side * 0.4, F.p.y - F.t.y * 1.6 + 0.15, oz + F.p.z - F.t.z * 1.6 + F.side.z * side * 0.4],
      dusts
    );
  };

  /* ---------------- the ride itself ---------------- */
  const F = T.frame(), // (where the boat is and how it stands)
    { p, t: d } = F,
    X = V(),
    Y = V(),
    Z = V(),
    B = new THREE.Matrix4(),
    Q = new THREE.Quaternion(),
    me = {};
  let frozen = null, // (tests only)
    ph = null,
    t = 0,
    s = 0, // steps along the rails
    q = 0, // how far into the flight
    v = 0,
    hands = false,
    up = 0, // how long their arms stay up by themselves
    air = 0, // how far they come up off their seats
    kick = 0,
    hop = 0,
    cheered = 0,
    again = false,
    it = boat,
    over = null,
    riders = [],
    wet = -1,
    given = 0,
    all = 0; // (seconds since it began)
  const phase = name => {
    ph = name;
    t = 0;
  };
  const cheer = (every = 1.5) => {
    if (all < cheered) return;
    cheered = all + every;
    sfx.cheer();
  };
  /** the boat to its place, as the way stands there */
  const place = () => {
    it.quaternion.setFromRotationMatrix(B.makeBasis(F.t, F.up, F.side));
    it.position.copy(F.p).addScaledVector(F.up, UP);
  };
  /** everybody into it. How their cards stand and which side of them we see is done with the camera: `eye` */
  const sit = dt => {
    const e = it.matrix.compose(it.position, it.quaternion, it.scale).elements,
      wild = v > 9 && wet < 0,
      high = (hands || up > 0) && ph !== 'in';
    for (const r of riders) {
      if (r.in !== undefined && r.in < 1) continue;
      const { f, who } = r,
        uni = who === 'uni';
      r.air = mix(r.air || 0, air * (uni ? 1.5 : 1), 1 - Math.exp(-dt * 9));
      const lift =
          (uni ? SEATS.floor + 0.005 : SEATS.bench - 0.01) +
          r.air +
          kick * Math.sin(kick * Math.PI) * 0.16 +
          (uni ? Math.sin(hop * Math.PI) * 0.55 : 0),
        along = SEATS[who],
        aside = ASIDE[who] * apart * (it === cart ? 0.4 : 1);
      r.at.set(
        it.position.x + e[0] * along + e[4] * lift + e[8] * aside,
        it.position.y + e[1] * along + e[5] * lift + e[9] * aside,
        it.position.z + e[2] * along + e[6] * lift + e[10] * aside
      );
      f.x = ox + r.at.x;
      f.floatY = f.y = r.at.y;
      f.z = oz + r.at.z;
      f.walking = false;
      f.lean = 0;
      const flap = Math.floor(all * 9 + (who === 'zus' ? 0.5 : 0)) % 2;
      if (!uni) f.poseName = under() ? 'duik' + flap : high ? 'gil' + flap : wild ? 'waai' + flap : 'boot';
      else {
        f.inBoat = !hop;
        r.pose = hop || f.view !== 'side' ? null : wild || r.air > 0.06 ? 'swing2' : 'sit';
      }
    }
  };
  /** what throws them up off their seats: how much lighter than nothing they are there */
  const E1 = T.frame(),
    E2 = T.frame();
  const lightness = () => {
    T.at(Math.max(0, s - 0.6), E1);
    T.at(Math.min(T.LEN, s + 0.6), E2);
    X.copy(E2.t)
      .sub(E1.t)
      .multiplyScalar((v * v) / 1.2);
    return clamp(-(X.dot(F.up) + 9.8 * F.up.y) / 90, 0, 0.2);
  };

  /* ---- the camera ----
     One long movement: it swings round them, now behind, now before them, and cuts only where it has to: into the looping, out of it, and down to the sea.
     `az` where it is round the boat (0 behind, half a turn before it, less than 0 to its left), `h` how high, `d` how far off, `on` how far ahead and `ly` how
     high it looks, `roll` how much it leans over with them, `rail` how much it keeps over the rails themselves (before them the rails would else be in between).
     `at`: where in the ride it begins to go there, `over`: in how many seconds; begin only when it is through with the last. `r`: how closely it follows
     the boat's own turning: low and the boat turns in the picture, high and the whole world swings round. */
  const SHOTS = {
      rails: [
        // (in from the station's own picture, which looks north; then behind them along to the side of the sea)
        { at: 0, az: 0.75, h: 2.2, d: 6, fov: 28, on: 0.3, ly: 0.9, r: 4, over: 1.5 },
        // (between them and the lamp on the boardwalk's end)
        { at: 5, az: -1.6, h: 1.3, d: 3.6, azTall: -0.95, dTall: 3.6, fov: 40, on: 0.1, ly: 0.9, r: 4, over: 1.8 },
        { at: PART.bend - 4, az: -0.5, h: 1.5, d: 4.2, fov: 44, on: 2.4, onTall: 0.4, ly: 1.1, r: 4, over: 2 },
        { at: PART.lift + 10, az: -1.25, h: 5, d: 6.6, fov: 32, on: 0, ly: 0.2, r: 4, over: 2.4 },
        // (their faces at the top; and when it is about to tip over, round behind them: there it goes down!)
        { at: PART.top - 17, az: -2.5, h: 0.9, d: 4.3, fov: 38, on: 0, ly: 0.95, r: 4, over: 2.2 },
        { at: PART.top - 2.6, az: 0, h: 2.2, d: 3.9, fov: 46, on: 2, ly: 0.8, roll: 0.6, r: 5, over: 2.1 },
        // (as the water closes over them)
        { at: WET_IN - 1, cut: 'under water, their cheeks full of air', az: 2.75, h: 1, d: 4.4, dTall: 3.6, fov: 40, on: 0, ly: 0.95, rail: 1, r: 5 },
        { at: WET_OUT - 4.8, cut: 'out of the sea and into the looping, from the side', loop: true, fov: 28 },
        { at: PART.round - 1, cut: 'out of the looping', az: 0, h: 1.9, d: 4.1, fov: 44, on: 0.8, ly: 0.85, roll: 0.6, r: 8 },
        // (their faces over the hills)
        { at: PART.hills - 13, az: 2.5, h: 1.4, d: 4.2, fov: 40, on: 0, ly: 0.95, roll: 0.15, rail: 1, r: 6, over: 2 },
        // (from the side and a little below as they turn right over: from above the rails would hide them)
        { at: PART.twist - 9, az: 1.5, h: -0.5, d: 5.6, fov: 38, on: 0, ly: 0.3, r: 6, over: 1 },
        // (to and fro: here the picture does not turn at all. It hangs above the row of bends, looks along it to the garden, and they swing from left to right in it)
        { at: PART.zigzag - 19, still: true, az: 0, h: 5.2, d: 5.2, dTall: 3.85, fov: 37, on: 0.8, ly: 0.7, r: 3.4, over: 1.8 },
        { at: PART.launch - 7, az: 0, h: 1.8, d: 3.9, fov: 52, on: 2.2, ly: 0.95, roll: 0.5, r: 9, over: 1.2 }
      ],
      fly: [
        // (round them and above them: they come up at us, and the whole island gets smaller and smaller)
        { at: 0.25, az: Math.PI - 0.6, h: 1.2, d: 4.6, fov: 42, on: 0, ly: 0.95, roll: 1, r: 5, over: 1.6 },
        { at: T.TOP - 0.95, az: Math.PI / 2 + 0.1, h: 1.1, d: 6, fov: 31, on: 0, ly: 1.35, roll: 1, r: 5, over: 1.8 },
        // (over the edge with them: the sea, far below)
        { at: T.TOP + 0.62, az: 0.45, h: 2.1, d: 4.5, fov: 43, on: 1.4, ly: 0.7, roll: 1, r: 4, over: 2 },
        { at: T.DOWN - 1.1, cut: 'they fall into the sea', sea: true, fov: 30 }
      ],
      // (the cart, later: slowly down under its parasol, the whole fair below it)
      drift: [
        { at: 0, az: Math.PI / 2 + 0.3, h: 2.2, d: 6.6, fov: 32, on: 0, ly: 1.8, r: 3, over: 1.5 },
        { at: 0.18, az: Math.PI / 2 + 0.9, h: 5.4, d: 7, fov: 34, on: 0, ly: 1, r: 3, over: 3.5 },
        // (and lower and from the side, as the picture of the station has it, into which it goes over: `drift` below)
        { at: 0.48, az: Math.PI / 2 - 0.1, h: 3, d: 9, fov: 28, on: 0, ly: 1.4, r: 3, over: 2.6 }
      ]
    },
    eyeUp = V(0, 1, 0),
    ahead = V(1), // (which way the boat goes, as the camera has it: a moment later than the boat)
    above = V(0, 1, 0),
    aheadV = V(),
    aboveV = V(),
    W = V(),
    lens = { az: 0, h: 1, d: 4, on: 0, ly: 1, rail: 0, fov: 40 },
    // (where it set out from for this shot, and how far it is)
    lens0 = { ...lens },
    THERE = T.frame(),
    // (the way the row of bends goes)
    ROW = V().subVectors(T.at(PART.launch, T.frame()).p, T.at(PART.zigzag, T.frame()).p).setY(0).normalize(),
    LEVEL = V(0, 1, 0),
    from = V(),
    to = V(),
    was = { list: null, i: -1, fov: 40, gone: 9 };
  let own = 0, // (how much of the picture is the ride's own: 0 the stage's)
    apart = 0;
  const shotNow = () => {
    const list = SHOTS[ph === 'sea' ? 'fly' : ph],
      now = ph === 'rails' ? s : ph === 'fly' ? q : ph === 'sea' ? 99 : t / DRIFT;
    if (!list) return null;
    let i = 0;
    // (held upright the camera is farther ahead of them, so it is out of the water sooner)
    const early = S.camera.aspect < 1 ? 2.6 : 0;
    while (i < list.length - 1 && list[i + 1].at - (list[i + 1].loop ? early : 0) <= now) i++;
    return { ...list[i], first: was.list !== list || was.i !== i, list, i };
  };
  /** towards `goal` as something heavy goes: it sets out slowly and arrives slowly, never with a jerk */
  const heavy = (at, speed, goal, w, dt) => {
    for (let n = Math.ceil(dt / 0.009), h = dt / n; n > 0; n--) {
      speed.addScaledVector(W.copy(goal).sub(at), w * w * h).multiplyScalar(1 / (1 + 2 * w * h));
      at.addScaledVector(speed, h);
    }
    return at.normalize();
  };
  /** the camera's own place in this frame. `from`, `to`: where it is and what it looks at, in the set's measure */
  const frameIt = dt => {
    const c = shotNow();
    if (!c) return false;
    const tall = S.camera.aspect < 1,
      snap = !was.list || (c.first && !!c.cut),
      far = tall ? 1.35 : 1;
    if (c.first && c.cut && was.list) S.cut(c.cut);
    if (c.first) {
      Object.assign(lens0, lens);
      was.gone = 0;
    }
    was.snap = snap;
    was.list = c.list;
    was.i = c.i;
    was.gone += dt;
    const up = (at, roll = 0) => Z.copy(at.up0).lerp(at.up, roll).normalize();
    if (c.loop) {
      from.set((LOOP.x0 + LOOP.x1) / 2 - 4, 5.4, LOOP.z + (tall ? 30 : 22.5));
      to.set((LOOP.x0 + LOOP.x1) / 2, LOOP.y1 * 0.53, LOOP.z).lerp(p, mix(0.8, 0.4, ease((s - WET_OUT) / (PART.loop + 6 - WET_OUT))));
      eyeUp.set(0, 1, 0);
      was.fov = c.fov;
    } else if (c.sea) {
      // (from the water: high above us they come down, and the picture comes down with them)
      from.set(T.LAND[0] + 2.6, 1.3, T.LAND[1] + (tall ? 13 : 10.5));
      X.set(T.LAND[0], 0, T.LAND[1]).lerp(p, 0.75);
      X.y = Math.max(p.y + 0.6, ph === 'sea' ? 0.9 : 1.6);
      if (snap) to.copy(X);
      else to.lerp(X, 1 - Math.exp(-dt * 13));
      eyeUp.set(0, 1, 0);
      // (as big when they are still far up as when they are here: their faces all the way down)
      was.fov = Math.min(c.fov, (Math.atan(2.6 / from.distanceTo(p)) * 360) / Math.PI);
    } else {
      const k = snap ? 1 : ease(was.gone / (c.over || 1.5));
      for (const n in lens) lens[n] = mix(lens0[n], (tall ? c[n + 'Tall'] : undefined) ?? c[n] ?? 0, k);
      if (snap) {
        Object.assign(lens0, lens);
        ahead.copy(F.t);
        above.copy(up(F, c.roll));
        aheadV.set(0, 0, 0);
        aboveV.set(0, 0, 0);
      } else {
        heavy(ahead, aheadV, c.still ? ROW : F.t, c.r, dt);
        heavy(above, aboveV, c.still ? LEVEL : up(F, c.roll), c.r, dt);
      }
      // (which way is aside: level, whatever the boat does)
      Y.crossVectors(ahead, above).normalize();
      const along = -Math.cos(lens.az) * lens.d * far;
      from.copy(p).addScaledVector(ahead, along);
      if (lens.rail && ph === 'rails') from.lerp(T.at(clamp(s + along, 0, T.LEN), THERE).p, lens.rail);
      from.addScaledVector(Y, Math.sin(lens.az) * lens.d * far).addScaledVector(above, lens.h);
      to.copy(p).addScaledVector(ahead, lens.on).addScaledVector(above, lens.ly);
      eyeUp.copy(above);
      // (never under the water)
      if (ph !== 'rails' || s < WET_IN - 1 || s > WET_OUT) from.y = Math.max(from.y, WATER_Y + 0.9);
      was.fov = lens.fov;
    }
    return true;
  };
  /** the clouds give way, as mist does: never one before the lens, nor between the lens and them */
  const STAR = V(...HANG);
  const partClouds = (camera, them) => {
    for (const g of heights.children) {
      const { home } = g.userData;
      if (!home) continue;
      X.copy(camera.position);
      X.x -= ox;
      X.z -= oz;
      Y.copy(them).sub(X);
      const along = clamp(Z.copy(home).sub(X).dot(Y) / Math.max(0.01, Y.lengthSq()), 0, 1);
      Z.sub(Y.multiplyScalar(along));
      const off = Z.length(),
        room = g.scale.x * 2.3 + 0.8;
      g.position.copy(home);
      if (off < room) g.position.addScaledVector(Z, (room - off) / Math.max(0.01, off));
    }
  };
  const lookAtIt = V(),
    tremble = V(),
    sunTo = V(),
    // (paper.js, `sun3`, as long as this set has it)
    SUN = [-7, 11, 8];
  /** paper.js asks this after it has set its own camera: gives back what is looked at */
  const eye = (camera, camPos, camLook, dt) => {
    if (own > 0 && frameIt(dt)) {
      const k = ease(own),
        shake = clamp((v - 14) / 20, 0, 1) * 0.014 * (wet < 0 ? 1 : 0);
      tremble.set(Math.sin(all * 47), Math.sin(all * 61 + 1), Math.sin(all * 53 + 2)).multiplyScalar(shake);
      // (`from` and `to` stay in the set's measure: the next frame goes on from them)
      tremble.add(from);
      tremble.x += ox;
      tremble.z += oz;
      camPos.lerp(tremble, k);
      X.copy(to);
      X.x += ox;
      X.z += oz;
      lookAtIt.copy(camLook).lerp(X, k);
      camera.position.copy(camPos);
      camera.up.set(0, 1, 0).lerp(eyeUp, k).normalize();
      camera.lookAt(lookAtIt);
      camera.up.set(0, 1, 0);
      const fov = mix(camera.fov, was.fov * (camera.aspect < 1 ? 1.25 : 1), k);
      // (the light comes along, from over the camera's shoulder)
      X.copy(camPos).sub(lookAtIt).normalize();
      // (measured along their own cards, which stand up in the boat: else they are dark when the picture looks at them from far above or below)
      if (ph === 'rails' || ph === 'fly') X.addScaledVector(F.up, -0.85 * X.dot(F.up)).normalize().addScaledVector(F.up, 0.55);
      else X.addScaledVector(eyeUp, 0.75);
      X.normalize();
      toy.sun ||= V(-7, 11, 8);
      const full = Math.hypot(...SUN);
      sunTo.set(...SUN).normalize().lerp(X, k).normalize().multiplyScalar(full);
      toy.sun.lerp(sunTo, was.snap ? 1 : 1 - Math.exp(-dt * 13));
      if (Math.abs(camera.fov - fov) > 0.01) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }
    } else {
      lookAtIt.copy(camLook);
      delete toy.sun;
    }
    camera.updateMatrixWorld();
    stepDeep(dt, camera);
    if (ph === 'fly' || ph === 'drift') partClouds(camera, p);
    if (ph && ph !== 'in' && ph !== 'out') cards(camera);
    return lookAtIt;
  };
  /** their cards: upright in the boat, whichever way up that is, turned about that towards the camera; and drawn from the side we see */
  const cards = camera => {
    const e = it.matrix.elements;
    for (const r of riders) {
      if (r.in !== undefined && r.in < 1) continue;
      const { f } = r;
      Y.set(e[4], e[5], e[6]).normalize();
      Z.set(camera.position.x - ox - r.at.x, camera.position.y - r.at.y, camera.position.z - oz - r.at.z);
      Z.addScaledVector(Y, -Z.dot(Y)).normalize();
      X.crossVectors(Y, Z);
      const ahead = e[0] * Z.x + e[1] * Z.y + e[2] * Z.z,
        right = e[0] * X.x + e[1] * X.y + e[2] * X.z,
        edge = f.view === 'side' ? 0.78 : 0.66,
        view = ahead > edge ? 'front' : ahead < -edge ? 'back' : 'side';
      f.view = view;
      if (Math.abs(right) > 0.2) f.face = Math.sign(right);
      // (drawn in this very frame: after a cut they would otherwise show their old side for a moment)
      if (f.drawnView !== view) f.setFrame(f.frame, view);
      f.mesh.scale.x = f.view === 'side' ? f.face : 1;
      f.g.position.copy(r.at);
      f.g.position.x += ox;
      f.g.position.z += oz;
      // (seen from high above they lean back a little, or there is nothing left of a flat card but its edge)
      W.set(camera.position.x - ox - r.at.x, camera.position.y - r.at.y, camera.position.z - oz - r.at.z).normalize();
      const lie = Math.max(0, Math.asin(clamp(W.dot(Y), -1, 1)) - 0.5);
      if (lie) {
        W.copy(Z);
        Z.multiplyScalar(Math.cos(lie)).addScaledVector(Y, Math.sin(lie));
        Y.multiplyScalar(Math.cos(lie)).addScaledVector(W, -Math.sin(lie));
      }
      f.g.quaternion.setFromRotationMatrix(B.makeBasis(X, Y, Z));
      f.g.updateMatrixWorld(true);
      r.X.copy(X);
      r.Y.copy(Y);
      r.Z.copy(Z);
    }
    // (its flag stands on the far side of whoever sits there, never before a face)
    if (flag) {
      const near = (camera.position.x - ox - p.x) * e[8] + (camera.position.y - p.y) * e[9] + (camera.position.z - oz - p.z) * e[10];
      flag.position.z += ((near > 0 ? -0.3 : 0.3) - flag.position.z) * 0.15;
    }
    starGoes();
  };

  /* the stage's own camera, for the station and for the end: where to look, how far turned, how wide, how high */
  const cam = { yaw: 0, span: 10.5, rise: 0.32, was: null };
  const aim = (dt, at, yaw, span, rise, quick = 1.6) => {
    const k = 1 - Math.exp(-dt * quick);
    cam.yaw += (yaw - cam.yaw) * k;
    cam.span += (span - cam.span) * k;
    cam.rise += (rise - cam.rise) * k;
    toy.look = [ox + at[0], oz + at[2]];
    Object.assign(toy.shot, {
      yaw: cam.yaw,
      span: cam.span,
      tall: cam.span * 0.75,
      rise: cam.rise,
      riseTall: cam.rise + 0.06,
      ly: at[1] - 0.5
    });
  };

  const toy = {
    cinema: true,
    // (without the film's bars once they ride: high things need a high picture)
    get whole() {
      return !!ph && ph !== 'in' && ph !== 'out';
    },
    rate: 1.3,
    look: [0, 0],
    // (`haze`: the picture reaches far, for the view from up there)
    shot: { fy: 0, fx: 1, fz: 1, lag: 1, min: 3, glide: 1, dof: 0.12, range: 14, haze: 1 },
    eye,
    touch() {
      hands = true;
      kick = Math.max(kick, 0.7);
      if (ph === 'rails' || ph === 'fly' || ph === 'drift') cheer();
      const off = () => {
        hands = false;
      };
      return { move() {}, end: off, cancel: off };
    },
    step(dt, inp) {
      t += dt;
      all += dt;
      up = Math.max(0, up - dt);
      kick = Math.max(0, kick - dt * 3);
      hop = Math.max(0, hop - dt * 1.7);
      // (a key does what a finger does)
      if (inp?.act && !toy.key) toy.keyed = toy.touch();
      else if (!inp?.act && toy.key) toy.keyed?.end();
      toy.key = !!inp?.act;
      STEP[ph](dt);
    }
  };
  const SLOW = 2.8; // (seconds the splash goes slowly)
  const DRIFT = GLIDE + ROLL; // (seconds from the opening of the parasol till it stands still)
  const turnWheels = dt => {
      for (const w of it.userData.wheels.children) w.rotation.z -= (v * dt) / 0.2;
    },
    // (while they are at the foot of the steps a little lower and further to us)
    seeStation = dt => aim(dt, ph === 'in' && stage === 'foot' ? [p.x + 0.9, 1.35, p.z + 1.9] : [p.x + 0.7, 1.75, p.z + 1.1], 0, 12, 0.3);
  // when, where in the picture, how large: round the castle and mama, who stand at the left (upright: a little left, halfway up)
  const CROWN = [
      [3.4, 0.62, 0.42, 0.3, 'flower'],
      [3.75, -0.1, 0.56, 0.27, 'heart'],
      [4.15, 0.28, 0.6, 0.32, 'star'],
      [4.45, -0.93, 0.5, 0.24, 'ring'],
      [4.8, 0.85, 0.62, 0.22, 'ring'],
      [5.1, 0.08, 0.26, 0.2, 'star'],
      [5.4, 0.42, 0.3, 0.3, 'willow']
    ],
    CROWN_UP = [
      [3.4, 0.6, 0.55, 0.34, 'flower'],
      [3.75, -0.5, 0.62, 0.34, 'heart'],
      [4.15, 0.1, 0.68, 0.36, 'star'],
      [4.45, -0.8, 0.45, 0.24, 'ring'],
      [4.8, 0.75, 0.3, 0.26, 'ring'],
      [5.1, -0.1, 0.42, 0.26, 'flower'],
      [5.4, 0.3, 0.5, 0.32, 'willow']
    ];
  /** the star from where it hangs into her hands, and round the unicorn's neck. Placed with their cards: `eye` */
  const starGoes = () => {
    if (!star.visible || again || (ph !== 'fly' && ph !== 'sea')) return;
    const u = riders.find(r => r.who === 'uni'),
      g = riders.find(r => r.who === 'girl');
    X.copy(g.at)
      .addScaledVector(g.Y, 1.12)
      .addScaledVector(g.Z, 0.14);
    if (u)
      Y.copy(u.at)
        .addScaledVector(u.X, u.f.view === 'side' ? u.f.face * 0.13 : 0)
        .addScaledVector(u.Y, 0.3)
        .addScaledVector(u.Z, u.f.view === 'back' ? -0.1 : 0.16);
    else Y.copy(X);
    const a = ph === 'sea' ? 1 : ease((q - T.TOP + 0.28) / 0.4),
      b = ph === 'sea' ? 1 : ease((q - T.TOP - 0.5) / 0.42);
    star.position.set(...HANG).lerp(X, a).lerp(Y, b);
    star.position.y += Math.sin(b * Math.PI) * 0.35;
    star.scale.setScalar(mix(mix(1, 0.5, a), 0.24, b));
    halo.scale.setScalar(mix(mix(1, 0.5, a), 0.4, b));
    star.quaternion.copy(S.camera.quaternion);
    // (a little behind them till she has it: its light is no veil over their faces)
    star.position.addScaledVector(g.Z, -0.9 * (1 - a));
    if (b >= 1 && !given) {
      given = 1;
      S.starTo('worn');
      hop = 1;
      sfx.chime();
      sfx.neigh();
      S.confetti(ox + Y.x, Y.y, oz + Y.z, ['#ffe27a', '#ffffff'], 24, undefined, 2);
    }
  };
  // where each of them walks up and stands before the cart: side by side, behind the place where she will sit
  const FOOT = 3.75,
    lane = (who, b = 1.42) => atStation({ uni: -1.22, girl: -0.24, zus: 0.66 }[who], b);
  let stage = 'foot',
    since0 = 0;
  const hitWas = {};
  /** true once, when `now` passes `at` */
  const once = (name, now, at) => {
    const w = hitWas[name] ?? -1;
    hitWas[name] = now;
    return w < at && now >= at;
  };
  const Q0 = new THREE.Quaternion();
  const STEP = {
    // they come to the foot of the steps, walk up side by side, each to her own place, and hop in all at once
    in(dt) {
      s = 0;
      T.at(0, F);
      place();
      sit(dt);
      const steady = f => {
          const h = S.heightAt(f.x, f.z) ?? f.y;
          f.floatY = f.y += (h - f.y) * (1 - Math.exp(-dt * 16));
        },
        every = fn => riders.map(fn).every(Boolean);
      if (stage === 'foot') {
        const there = every(r => {
          // (who is up already waits there)
          // (the unicorn's place is the far one: she goes round in front of the girls, not through them)
          if (r.who === 'uni' && !r.high && !r.round) r.round = run(r.f, ...S.at(lane('uni', FOOT + 0.9)), dt, 4.4);
          const is = r.high || ((r.who !== 'uni' || r.round) && run(r.f, ...S.at(lane(r.who, FOOT)), dt, 3.6));
          if (is) ((r.f.walking = false), (r.f.view = 'back'));
          steady(r.f);
          return is;
        });
        if (there || t > 12) ((stage = 'up'), (since0 = t));
      } else if (stage === 'up') {
        const there = every(r => {
          const [x, z] = S.at(lane(r.who)),
            dx = x - r.f.x,
            dz = z - r.f.z,
            l = Math.hypot(dx, dz),
            go = Math.min(l, dt * 1.9);
          if (l > 0.01) ((r.f.x += (dx / l) * go), (r.f.z += (dz / l) * go), (r.f.dirX = dx / l), (r.f.dirZ = dz / l));
          r.f.walking = l > 0.03;
          r.f.view = 'back';
          steady(r.f);
          return l < 0.03;
        });
        if (there) ((stage = 'hop'), (since0 = t));
      } else {
        // (a breath before it, and then: hop!)
        const k = clamp((t - since0 - 0.4) / 0.6, 0, 1);
        if (k && !riders[0].from) {
          sfx.hop();
          for (const r of riders) r.from = [r.f.x, r.f.y || 0, r.f.z];
        }
        if (k)
          for (const r of riders) {
            const e = ease(k),
              l = Math.hypot(d.x, d.z);
            r.in = k;
            if (k >= 1) continue;
            r.f.x = mix(r.from[0], ox + p.x + (d.x / l) * SEATS[r.who], e);
            r.f.z = mix(r.from[2], oz + p.z + (d.z / l) * SEATS[r.who], e);
            r.f.floatY = r.f.y = mix(r.from[1], p.y + UP + SEATS.bench, k) + Math.sin(k * Math.PI) * 0.6;
            r.f.walking = false;
            if (k > 0.5) ((r.f.face = 1), (r.f.view = 'side'));
          }
        // (it sags and bounces as they plump down in it)
        const down = t - since0 - 1;
        if (down > 0) it.position.y -= 0.1 * Math.sin(down * 11) * Math.exp(-down * 5);
        if (once('in', down, 0)) (sfx.thud(0.4), sfx.giggle());
        if (down > 0.7) {
          sfx.bell?.();
          cheer();
          up = 0.9;
          phase('rails');
          v = 0;
        }
      }
      seeStation(dt);
    },
    rails(dt) {
      own = Math.min(1, own + dt / 1.5);
      apart = Math.min(1, apart + dt / 1.2);
      const before = s;
      if (frozen === null) {
        v = T.speed(s, v, dt);
        s = Math.min(T.LEN, s + Math.max(v, 0.25) * dt);
      } else ((s = frozen), (v = 20));
      T.at(s, F);
      place();
      turnWheels(dt);
      const passed = at => before < at && s >= at;
      // (clack, clack, clack, up the lift; then the wheels only rush)
      const teeth = s < PART.top ? 0.95 : 4.5;
      if (!under() && Math.floor(s / teeth) !== Math.floor(before / teeth)) sfx.tick();
      if (passed(PART.drop + 1.2)) {
        cheered = 0;
        cheer();
        sfx.whoosh();
      }
      if (passed(WET_IN)) {
        gush(p.x + 0.6, p.z, -Math.PI / 2, 1.5);
        air = 0;
      }
      if (under() && Math.floor(all * 4) !== Math.floor((all - dt) * 4)) sfx.blub();
      if (passed(WET_OUT)) {
        gush(p.x, p.z + 0.2, 0, 1.6);
        cheered = 0;
        cheer();
        sfx.whoosh();
      }
      if (passed(PART.loop + 4) || passed(PART.twist) || passed(PART.launch + 1)) {
        sfx.whoosh();
        cheer();
      }
      if (passed(PART.hills + 8) || passed(PART.zigzag + 20)) cheer();
      if (passed(PART.hills + 13)) sfx.neigh();
      for (let i = 0; i < 4; i++) if (passed(PART.zigzag + 5 + i * 13)) sfx.swish(3);
      // (arms up: down the drop, over the head, over the hills, and off)
      if (((s > PART.drop + 1.5 && s < PART.round) && !under()) || (s > PART.hills && s < PART.zigzag) || s > PART.launch + 6) up = 0.15;
      air = lightness();
      sit(dt);
      // (through the spray)
      if (p.y > WATER_Y && p.y < 1.7 && v > 14 && S.heightAt(ox + p.x, oz + p.z) === null && Math.floor(all * 14) !== Math.floor((all - dt) * 14))
        for (const k of [-1, 1])
          S.confetti(ox + p.x + F.side.x * k * 0.9, WATER_Y + 0.2, oz + p.z + F.side.z * k * 0.9, ['#cfeaf0', '#ffffff', '#9fd3e0'], 4, undefined, 3.2);
      if (passed(HOOP)) {
        torn = 0;
        sfx.pop();
        sfx.rustle(2);
        S.confetti(ox + p.x, p.y + 1, oz + p.z, ['#f7b9c8', '#fbf5ea', '#f2ca62'], 26, undefined, 3);
      }
      show('rails', before, s);
      if (!under()) dust(dt);
      if (own < 1) seeStation(dt);
      if (s >= T.LEN) {
        phase('fly');
        q = 0;
        farOn = false;
        star.visible = !again;
        sfx.whoosh();
        cheered = 0;
        cheer();
      }
    },
    fly(dt) {
      const before = q,
        slow = T.pace(q);
      q = Math.min(T.DOWN, q + dt * slow);
      v = Math.abs(q - T.TOP) * 12 * slow;
      T.fly(q, F);
      place();
      turnWheels(dt * 0.4);
      const passed = at => before < at && q >= at;
      // (they float up out of their seats; hands up, till the star is round her neck)
      air = 0.05 + 0.09 * ease((q - 0.3) / 0.8);
      if (q < T.TOP + 0.5 || q > T.TOP + 1) up = 0.15;
      if (passed(T.TOP - 0.3) && !again) sfx.chime();
      if (passed(T.TOP - 0.05) && !again) {
        sfx.giggle();
        S.confetti(ox + HANG[0], HANG[1], oz + HANG[2], ['#ffe27a', '#fff6d8'], 16, undefined, 1.4);
      }
      if (passed(T.TOP + 1.05)) {
        cheered = 0;
        cheer();
        sfx.whoosh();
      }
      if (passed(T.TOP + 2)) sfx.neigh();
      sit(dt);
      show('fly', before, q);
      if (q < 1.6 || q > T.TOP + 1) dust(dt);
      if (again && q >= T.TOP) {
        phase('drift');
        parasol.visible = true;
        sfx.fwoop();
        return;
      }
      if (q > T.DOWN - 0.62 && !farOn && !again) farOn = true;
      if (q >= T.DOWN) {
        phase('sea');
        wet = all;
        v = 0;
        Q0.copy(it.quaternion);
        it.userData.wheels.visible = false;
        setAdrift(p.x, p.z);
        sfx.splash(2.2);
        sfx.thud?.();
        for (const [dx, n, h] of [
          [0, 60, 7],
          [-1.4, 36, 5.4],
          [1.2, 36, 5]
        ])
          S.confetti(ox + p.x + dx, WATER_Y + 0.1, oz + p.z + 0.4, ['#cfeaf0', '#ffffff', '#9fd3e0'], n, undefined, h);
        Object.assign(cam, { yaw: 0, span: 11, rise: 0.07 });
      }
    },
    /* in the water, one thing at a time: the splash, and up they bob; then a quiet while with only them, the star and mama over the far castle;
       the sky fills (3.4 to 5.4); and they float to the jetty */
    sea(dt) {
      // (the splash itself at half the speed: it is a big one, and there is time to see it)
      const since = t < SLOW ? t / 2 : t - SLOW / 2,
        k = mix(0.4 * (1 - Math.exp(-since * 0.9)), 1, ease((since - 6.4) / 4.4)),
        before = t - dt < SLOW ? (t - dt) / 2 : t - dt - SLOW / 2,
        lvl = ease((since - 0.12) / 0.55),
        turned = ease((since - 0.8) / 2.2);
      T.float(k, F);
      let yaw = Math.atan2(-d.z, d.x),
        a = Math.PI - yaw;
      // (it turns by itself till its bow points out to sea, as it lies at the jetty)
      a = Math.atan2(Math.sin(a), Math.cos(a));
      yaw += a * turned;
      const calm = Math.exp(-Math.max(0, since - 0.3) * 1.3);
      // (under for a moment, up again too high, and at rest)
      it.position.set(p.x, WATER_Y - 1.1 * Math.sin(Math.min(1, since / 0.5) * Math.PI) + Math.sin(since * 5 - 2.5) * 0.3 * calm * lvl + Math.sin(all * 3) * 0.04, p.z);
      Q.setFromEuler(new THREE.Euler(0, yaw, 0.34 * Math.sin(since * 4.6) * calm + Math.sin(all * 2.3) * 0.05 * (1 - turned), 'YZX'));
      it.quaternion.copy(Q0).slerp(Q, lvl);
      air = since < 0.25 ? 0.3 : 0;
      apart = 1 - ease((since - 1.4) / 1.2);
      if (since > 0.5 && since < 2) up = 0.2;
      if (once('laugh', since, 0.7)) sfx.giggle();
      if (once('glad', since, 2.4)) {
        hop = 1;
        sfx.neigh();
      }
      sit(dt);
      if (since < 0.6) splash.position.set(p.x, WATER_Y, p.z + 0.1);
      splash.rotation.y = 0;
      splash.scale.setScalar(1.6);
      splashAt(since);
      own = 1 - clamp((since - 1.35) / 2, 0, 1);
      showMama(dt, since > 2 && since < 7.2, 0.5 + 0.5 * Math.sin(all * 4));
      (S.camera.aspect < 1 ? CROWN_UP : CROWN).forEach(([from, nx, ny, size, kind], i) => {
        if (before < from && since >= from) skyBurst(nx, ny, size, { kind, hue: i, sound: i % 2 === 0 });
      });
      // (then the camera looks down at the water: the islands come back)
      const down = ease((since - 6.8) / 2.2);
      if (since > 8.2 && toy.alone) others(false);
      toy.rate = 14;
      aim(dt, [p.x + mix(-2.6, 1.6, down), mix(1.35, 0.4, down), p.z], 0, mix(12.5, 16, down), mix(0.05, 0.38, down), 30);
      if (star.visible && since > 9) star.visible = false;
      if (since > 11.4) leave();
    },
    // (the cart, later: home under the parasol)
    drift(dt) {
      T.drift(t, F);
      v = 0;
      place();
      const land = t - GLIDE;
      // (its springs give a little as the wheels come down)
      if (land > 0) it.position.y -= 0.09 * Math.sin(Math.min(land, 1.4) * 7) * Math.exp(-land * 3.4);
      if (once('blow', t, GLIDE - 2.6)) (sfx.whistle(), sfx.fwoop());
      lick = ease((t - GLIDE + 2.6) / 1.3);
      if (once('touch', t, GLIDE)) {
        sfx.thud(0.5);
        sfx.rubber();
        cheered = 0;
        cheer();
      }
      if (once('here', t, DRIFT - 0.25)) sfx.ding();
      if (land > 0) for (const w of it.userData.wheels.children) w.rotation.z -= (F.v * dt) / 0.2;
      // (the parasol: open with a clap, and folded as soon as they roll, before the station)
      {
        const shut = ease((land - 0.25) / 0.8),
          gone = 1 - ease((land - 1.0) / 0.5);
        shade(ease(t / 0.35) * (1 + 0.12 * Math.sin(t * 9) * Math.exp(-t * 2)), shut);
        parasol.scale.setScalar(gone + 0.001);
        parasol.visible = gone > 0;
        if (once('shut', t, GLIDE + 0.25)) sfx.fwoop();
      }
      air = 0.3 * Math.exp(-t * 3);
      up = t < 1.2 || (land > 0 && land < 0.9) ? 0.2 : up;
      if (once('open', t, 0.3)) (cheer(), sfx.giggle());
      sit(dt);
      show('fly', 0, 0);
      own = 1 - ease((t - GLIDE + 3.4) / 2.2);
      apart = Math.min(apart, 1 - ease((DRIFT - 1 - t) / -1));
      // (from the side: the station with its tongue, and the cart coming in over the water)
      const near = ease((land + 1) / (ROLL + 0.6)),
        home0 = T.P[0].p;
      aim(own > 0.99 ? 9 : dt, [mix(p.x + 2.2, home0.x + 0.7, near), mix(Math.min(p.y, 2.4) * 0.6 + 0.9, 1.75, near), mix(p.z, home0.z + 1.1, near)], 0, 12, 0.3, 1.6);
      if (t >= DRIFT) {
        own = 0;
        phase('out');
      }
    },
    // (home again in the cart: out they hop, all together, onto the stage; the steps are before them)
    out(dt) {
      T.at(0, F);
      place();
      parasol.visible = false;
      let last = t > 0.6;
      riders.forEach((r, i) => {
        const k = clamp((t - 0.45 - i * 0.06) / 0.65, 0, 1),
          to = S.at(lane(r.who));
        if (k < 1) last = false;
        if (!k) return;
        if (r.in !== 0) {
          r.in = 0;
          r.from = [r.f.x, r.f.y, r.f.z];
          r.f.poseName = null;
          r.f.inBoat = false;
          r.f.lean = 0;
          r.f.g.rotation.set(0, 0, 0);
          if (!i) sfx.hop();
        }
        const e = ease(k),
          g = S.heightAt(...to) ?? DECK;
        r.f.x = mix(r.from[0], to[0], e);
        r.f.z = mix(r.from[2], to[1], e);
        r.f.floatY = r.f.y = mix(r.from[1], g, k) + Math.sin(k * Math.PI) * 0.6;
        r.f.view = 'front';
      });
      sit(dt);
      seeStation(dt);
      if (last) leave();
    }
  };
  /** everybody and everything as it was before the ride */
  const release = () => {
    const afloat = ph === 'sea' || ph === 'fly';
    ph = null;
    splash.visible = false;
    hands = false;
    own = apart = air = 0;
    it.visible = false;
    it.userData.wheels.visible = true;
    parasol.visible = streaks.visible = star.visible = deep.visible = false;
    gushed = 9;
    others();
    for (const r of riders) {
      r.f.floatY = undefined;
      r.f.lean = 0;
      r.f.poseName = null;
      r.f.inBoat = false;
      r.f.finger = r.was;
      r.f.busy = false;
      r.f.g.rotation.set(0, 0, 0);
      if (r.act) r.f.act = r.act;
      if (afloat) r.f.y = 0;
    }
    riders = [];
  };
  const leave = () => {
    const afloat = ph === 'sea',
      f = over;
    release();
    S.stopPlay();
    over = null;
    f?.();
    if (!afloat && mine(S, me)) home(S, me, 1);
  };

  let nudge = 0,
    flare = 0; // (the star flares up softly, twice)
  // from the station to the end of the rails and on, straight up, to the star: what a film shows of it (fair-station.js)
  const RISE = new THREE.CatmullRomCurve3([
    T.P[0].p.clone(),
    V(-49.5, 4, -4),
    T.P[T.P.length - 1].p.clone().add(V(1, -4, 0)),
    T.fly(0.7, T.frame()).p.clone(),
    V(...HANG)
  ]);
  fair.parts.ride = {
    boat,
    cart,
    on: () => ph !== null,
    star: HANG,
    nudge: k => (nudge = k),
    twinkle: () => (flare = 1),
    /** from the station up to the star: 0 to 1, in the set's measure */
    back: k => RISE.getPoint(k).toArray(),
    go(then, more = false) {
      if (ph) return false;
      hull();
      over = then;
      again = more;
      it = again ? cart : boat;
      S.play(toy);
      const z = S.zus();
      // (from far off she comes in from the edge of the picture)
      if (z) come(S, me, S.at(lane('zus', FOOT)), { far: 7 });
      riders = [
        { who: 'girl', f: girl },
        ...(S.uni && !S.uni.away ? [{ who: 'uni', f: S.uni }] : []),
        ...(z ? [{ who: 'zus', f: z }] : [])
      ];
      for (const r of riders) {
        Object.assign(r, { at: V(), X: V(1), Y: V(0, 1), Z: V(0, 0, 1), air: 0, pose: null, round: false, from: null });
        // (carried, so faster than she walks: watch.js)
        r.was = r.f.finger;
        r.f.finger = true;
        r.f.busy = true;
        r.f.walking = false;
        r.f.floatY = r.f.y;
        // (who is on the steps or the boards already does not go down again first)
        r.high = (S.heightAt(r.f.x, r.f.z) ?? 0) > 0.15;
        r.in = 0;
        // (her drawings with her hair on end, made while they still get in)
        if (r.who !== 'uni')
          for (const view of ['side', 'front', 'back'])
            for (const n of ['gil0', 'gil1', 'waai0', 'waai1', 'boot', ...(view === 'back' ? [] : ['duik0', 'duik1'])]) r.f.prime?.(0, n, view);
        else {
          // (what the unicorn does in it: sits, or holds on with her eyes wide)
          r.act = r.f.act;
          r.f.act = (...b) => (r.pose && r.f.view === 'side' ? r.f.setFrame(babyPose(r.pose), 'side') : r.act?.(...b));
        }
      }
      stage = 'foot';
      s = q = v = kick = hop = up = all = cheered = given = air = own = apart = 0;
      wet = torn = -1;
      hands = false;
      frozen = null;
      was.list = null;
      for (const n in hitWas) delete hitWas[n];
      it.visible = true;
      it.userData.wheels.visible = true;
      star.visible = !again;
      heights.visible = hoop.visible = true;
      // (no other island in the picture: from up there one sees only the fair, and far away the castle)
      others(true);
      star.position.set(...HANG);
      star.scale.setScalar(1);
      halo.scale.setScalar(1);
      Object.assign(cam, { yaw: 0, span: 10.5, rise: 0.32 });
      toy.rate = 1.3;
      phase('in');
      T.at(0, F);
      seeStation(0);
      return true;
    }
  };
  return {
    step({ dt }) {
      hull();
      // (in again, by itself, once they are out of the cart)
      if (ph !== 'drift') lick = Math.max(0, lick - dt / 1.1);
      stickOut(ease(lick));
      blower.visible = !fair.white();
      // (broken off from outside, by a jump in the story book or a new round)
      if (ph && S.playing() !== toy) {
        release();
        over = null;
      }
      stepAdrift(dt);
      stepHoop(dt);
      gushed += dt;
      if (ph !== 'sea') splashAt(gushed);
      fire.step(dt);
      stepFar();
      stepStreaks(dt, (ph === 'rails' && !under()) || ph === 'fly' ? clamp((v - 13) / 14, 0, 1) : 0);
      const eve = S.eve(),
        waits = fair.past('ribbon') && !fair.past('done');
      bulbMat.color.lerpColors(DAY, LIT, eve);
      haloMat.opacity = 0.75 * eve;
      lamps.visible = !fair.white();
      // (rowing to the castle she comes along behind it, close under the cliff: there it would stand before the lens. So as she rows
      // round the corner it slides down into the sea, all of it, like the scenery of a toy theatre, and comes up again behind her)
      // (and as she comes flying: it is far too high to go over. Sooner then, from all sides, and faster, for she is quick)
      const air = S.flying(),
        dx = girl.x - ox,
        dz = girl.z - oz,
        wide = sunk > 0.5 ? 2 : 0,
        near = air ? dz < 1 + wide && dz > -43 - wide && dx > -73 - wide && dx < 87 + wide : dz < -6 && Math.abs(dx) < 75,
        under0 = !ph && near ? 1 : 0,
        far0 = Math.hypot(girl.x - sunkAt[0], girl.z - sunkAt[1]) > 4;
      sunkAt[0] = girl.x;
      sunkAt[1] = girl.z;
      sunk = far0 || ph ? under0 : clamp(sunk + (under0 ? dt : -dt) / (air ? 2.3 : 3.4), 0, 1);
      whole.position.y = -44 * sunk * sunk * (3 - 2 * sunk);
      whole.visible = sunk < 1;
      if (!ph) deep.visible = false;
      hoop.position.y = HOOP_Y + whole.position.y;
      hoop.visible = (!!ph || !fair.white()) && sunk < 1;
      heights.visible = !!ph || waits;
      for (const g of heights.children)
        if (g.userData.cloud !== undefined) g.quaternion.copy(S.camera.quaternion);
      // (and when a film looks up at the star)
      if (!ph && waits) partClouds(S.camera, STAR);
      if (ph !== 'sea') showMama(dt, false, 0);
      if (!ph) {
        torn = -1;
        // (as long as they do not have it the star hangs up there, over the end of the rails)
        star.visible = waits;
        if (star.visible) {
          star.position.set(...HANG);
          star.rotation.set(0, 0, Math.sin(performance.now() / 700) * 0.12);
          flare = Math.max(0, flare - dt / 2.2);
          const b = Math.sin(flare * TAU) ** 2;
          star.scale.setScalar(1 + 0.22 * b);
          halo.scale.setScalar(1 + 0.12 * b);
          if (flare && Math.floor(flare * 14) !== Math.floor((flare + dt / 2.2) * 14)) {
            const a = flare * 40;
            fire.dust(
              [ox + HANG[0] + Math.cos(a) * 1.3, HANG[1] + Math.sin(a) * 1.1, oz + HANG[2] + 0.3],
              Math.floor(flare * 14)
            );
          }
        }
        // (waiting at the station; it can roll a little to and fro there: `nudge`)
        for (const w of boat.userData.wheels.children) w.rotation.z -= (nudge - s) / 0.2;
        s = nudge;
        T.at(nudge, F);
        for (const g of [boat, cart]) {
          g.position.copy(F.p).addScaledVector(F.up, UP);
          g.quaternion.setFromRotationMatrix(B.makeBasis(F.t, F.up, F.side));
        }
      }
    },
    toys: {
      achtbaan: {
        toy,
        state: () => ({
          ph,
          t: +t.toFixed(1),
          s: +s.toFixed(1),
          q: +q.toFixed(2),
          v: +v.toFixed(1),
          y: +p.y.toFixed(1),
          own: +own.toFixed(2),
          cut: !!was.snap,
          fov: +S.camera.fov.toFixed(1),
          // (the camera, for tests/tools/ride-calm.mjs)
          eye: [...S.camera.position.toArray(), ...S.camera.quaternion.toArray()],
          len: +T.LEN.toFixed(0),
          top: +T.TOP.toFixed(2),
          wet: [WET_IN, WET_OUT],
          parts: PART
        }),
        // (for a test: at once to this place along the rails, or this far into the flight)
        skip: (to, fast = 20) => ph === 'rails' && ((s = to), (v = fast), (own = apart = 1), true),
        soar: to => (ph === 'rails' || ph === 'fly') && (phase('fly'), (q = to), (own = apart = 1), (star.visible = !again), true),
        // (to look for a view: it stands still there)
        still: to => ph === 'rails' && ((frozen = to), (own = apart = 1), true),
        // (how far everybody's card reaches in what they ride in: along it, up and aside, and the same of all below its edge)
        fits: () => {
          const back = new THREE.Matrix4().copy(it.matrixWorld).invert(),
            v = V();
          return riders.map(({ f, who }) => {
            const m = new THREE.Matrix4().multiplyMatrices(back, f.mesh.matrixWorld),
              at = f.mesh.geometry.attributes.position,
              all = [9, -9, 9, -9, 9, -9],
              low = [9, -9, 9, -9];
            for (let i = 0; i < at.count; i++) {
              v.fromBufferAttribute(at, i).applyMatrix4(m);
              v.toArray().forEach((c, k) => ((all[2 * k] = Math.min(all[2 * k], c)), (all[2 * k + 1] = Math.max(all[2 * k + 1], c))));
              if (v.y > 0.72) continue;
              low[0] = Math.min(low[0], v.x);
              low[1] = Math.max(low[1], v.x);
              low[2] = Math.min(low[2], v.z);
              low[3] = Math.max(low[3], v.z);
            }
            const r = a => a.map(c => +c.toFixed(2));
            return { who, view: f.view, frame: f.frameName ?? f.poseName ?? '', all: r(all), low: r(low) };
          });
        }
      }
    }
  };
}
