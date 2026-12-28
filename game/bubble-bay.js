import { THREE, paper, card, whiteEdge } from './kit.js';
import { standCard, partCard } from './cardfield.js';
import { ANIMALS2 } from './animals2.js';
import { CLOUD } from './sweetcards.js';
import { BANDS } from './wonders.js';

export function bubbleBay(S, folk, lawn) {
  const { girl, uni, sfx, root } = S;
  const [ox, oz] = S.at([0, 0]);
  const group = (x, y, z, parent = root) => {
    const g = new THREE.Group();
    g.userData.live = true;
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  };

  const add = (g, geo, mat, x, y, z) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    g.add(m);
    return m;
  };
  const film = new THREE.MeshBasicMaterial({ color: '#baf7ff', transparent: true, opacity: 0.17, depthWrite: false });
  const rim = new THREE.MeshBasicMaterial({ color: '#fffdf1', side: THREE.DoubleSide });
  const sphere = new THREE.SphereGeometry(1, 28, 18),
    ring = new THREE.TorusGeometry(0.98, 0.027, 6, 40);
  function bubble(x, y, z, r) {
    const b = group(x, y, z);
    b.scale.setScalar(r);
    add(b, sphere, film, 0, 0, 0);
    add(b, ring, rim, 0, 0, 0);
    add(b, sphere, rim, -0.47, 0.56, 0.68).scale.set(0.18, 0.085, 0.05);
    add(b, sphere, rim, -0.68, 0.3, 0.67).scale.setScalar(0.055);
    return b;
  }
  // Real paired doorways, so the unicorn and anything following her come along.
  const mouths = [
    [-3.68, 11.97],
    [15.65, 8.3]
  ];
  const crumbs = [];
  const sugar = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.036, 0.036, 0.19, 6),
    new THREE.MeshStandardMaterial(),
    42
  );
  sugar.userData.live = true;
  sugar.frustumCulled = false;
  root.add(sugar);
  function sprinkle(x, z) {
    const p = new THREE.Object3D();
    p.position.set(x, 0.047, z);
    p.userData.live = true;
    p.rotation.z = Math.PI / 2;
    p.rotation.y = crumbs.length * 2.7;
    const index = crumbs.length;
    sugar.setColorAt(index, new THREE.Color(BANDS[index % 6]));
    p.updateMatrix();
    sugar.setMatrixAt(index, p.matrix);
    crumbs.push({ p, index, v: 0, dx: 0, dz: 0 });
  }
  for (let i = 0; i < 42; i++)
    sprinkle(-6.48 + Math.cos(i * 2.4) * Math.sqrt(i) * 0.21, 13.62 + Math.sin(i * 2.4) * Math.sqrt(i) * 0.135);
  // A cutaway wall of chocolate behind the pool. Leave its sides open
  // for the walk round the headland and the neighbouring climbing wall.
  const recess = group(19.2, 0, 5.48);
  for (let i = 0; i < 3; i++) {
    const r = 4.46 - 0.38 * i;
    const edge = [
      [-r, 0],
      ...Array.from({ length: 29 }, (_, j) => {
        const a = (j * Math.PI) / 28;
        return [-r * Math.cos(a), 0.62 + (r - 0.7) * Math.sin(a) + 0.11 * Math.sin(6 * a)];
      }),
      [r, 0]
    ];
    const piece = card(edge, 0.11, paper(['#bd7e63', '#9d6262', '#765166'][i]), whiteEdge);
    piece.position.z = 0.12 * i;
    recess.add(piece);
  }
  for (let i = 0; i < 15; i++) {
    const x = 15 + i * 0.6;
    S.solid({ x, z: 5.66, r: 0.33 });
  }
  S.glue(recess);
  const pops = [];
  function pop(x, y, z) {
    S.confetti(ox + x, y, oz + z, BANDS, 18, S.starGeo, 2.1);
    sfx.hop();
  }
  for (const [i, [x, z]] of mouths.entries()) {
    const gate = group(x, 0, z);
    const arch = r => [
      [-r, 0],
      ...Array.from({ length: 21 }, (_, j) => [
        -r * Math.cos((j * Math.PI) / 20),
        0.77 + r * Math.sin((j * Math.PI) / 20)
      ]),
      [r, 0]
    ];
    for (const [k, c] of ['#bf7858', '#f5c180', '#f8a4c4', '#fff0ce', '#543853'].entries()) {
      const m = card(arch(1.58 - k * 0.17), 0.12, paper(c), whiteEdge);
      m.position.z = k * 0.095;
      gate.add(m);
    }
    for (let j = 0; j < 9; j++) {
      const a = ((j + 0.5) * Math.PI) / 9;
      add(gate, sphere, paper(BANDS[j % 6]), Math.cos(a) * 1.25, 0.77 + Math.sin(a) * 1.25, 0.32).scale.set(
        0.085,
        0.085,
        0.07
      );
    }
    for (const side of [-1, 1]) S.solid({ x: x + side * 1.25, z: z + 0.22, r: 0.37 });
    S.door(
      'wafeltunnel',
      [x - 0.65, z + 0.26, x + 0.65, z + 0.73],
      [x, z + 1.52],
      [0, -1],
      true,
      () => {
        if (i && uni && !uni.away) {
          uni.x = girl.x - 0.95;
          uni.z = girl.z + 0.25;
        }
      },
      0
    );
    const through = () => {
      if (!S.playing()) S.walkThen(ox + x, oz + z + 0.93, () => S.through('wafeltunnel', i), 0.35);
    };
    S.glue(gate);
    S.tap(gate, through, i ? 'terugwafel' : 'wafel');
    for (let j = 0; j < 3; j++) {
      const b = bubble(x + (i ? 1 : -1) * (0.35 + j * 0.48), 0.82 + j * 0.22, z + 0.68 + j * 0.21, 0.13 + j * 0.04);
      pops.push(b);
      S.tap(b, through);
    }
  }
  // The little traveller demonstrates what the big bubble does. The same rabbit
  // appears in the grotto and can be sent up to the ribbon clearing ahead of her.
  const rabbit = standCard({ ...ANIMALS2.konijn, draw: g => ANIMALS2.konijn.draw(g, 0) }, 0.85);
  root.add(rabbit);
  const small = bubble(-5.8, 1.22, 13.08, 0.69);
  let stage = 0,
    hop = 0,
    t = 0,
    trips = 0;
  function release() {
    if (hop || S.playing()) return;
    if (stage === 2) {
      pop(6.35, lawn + 0.5, 6.6);
      stage = 0;
      return;
    }
    hop = 0.001;
    pop(small.position.x, small.position.y, small.position.z);
  }
  S.tap(small, release, 'belkonijn');
  S.tap(rabbit, release);
  // The soda straw leads from the pool to the floating ride.
  const straw = group(19.93, 0.05, 8.15);
  for (let i = 0; i < 11; i++) {
    const seg = add(
      straw,
      new THREE.CylinderGeometry(0.065, 0.065, 0.165, 9),
      paper(i % 2 ? '#f2738a' : '#fff4d8'),
      i < 7 ? 0.035 * i : 0.21 - 0.15 * (i - 7),
      i < 7 ? 0.155 * i : 1.04,
      i < 7 ? 0 : 0.045 * (i - 7)
    );
    seg.rotation.z = i < 7 ? -0.22 : 1.57;
  }
  const fizz = [0, 1, 2].map(i => bubble(19.53 + i * 0.13, 1.1 + i * 0.11, 8.61 + i * 0.38, 0.09 + i * 0.055));
  const start = [19.99, 10.18],
    end = [10.26, 6.4];
  const shortcut = bubble(0.42, 4.35, 0.1, 0.79);
  shortcut.visible = false;
  let homeward = false;

  const lift = bubble(start[0], 1, start[1], 0.86);
  const petBubble = bubble(0, 0, 0, 0.76);
  petBubble.visible = false;
  let flying = false;
  function ride(back = false) {
    const [sx, sz] = back ? [0.42, 0.1] : start;
    const dest = back ? [-22.4, 0.15] : end;
    const ground = back ? 0 : lawn;
    const vehicle = back ? shortcut : lift;
    if (S.playing() || flying) return;
    S.walkThen(
      ox + sx,
      oz + sz,
      () => {
        if (S.playing()) return;
        const passengers = [girl];
        if (uni && !uni.away) {
          passengers.push(uni);
          uni.busy = true;
        }
        const from = passengers.map(f => [f.x, f.y, f.z]);
        const side = uni && uni.x < girl.x ? -1 : 1;
        let sec = 0;
        flying = true;
        homeward = back;
        sfx.whoosh();
        const toy = {
          rate: 2.4,
          shot: { span: 10, tall: 7, rise: 0.36, fy: 1, ly: 0.45, fx: 1, fz: 1, lag: 1 },
          step(dt) {
            sec += dt;
            const a = Math.min(1, sec / (back ? 6.6 : 3.65)),
              k = a * a * (3 - 2 * a);
            passengers.forEach((f, i) => {
              const [x, y, z] = from[i],
                b = i ? petBubble : vehicle;
              // Let the smaller bubble float over hers, landing on the
              // outside of the clearing so she has a clear run to the ribbons.
              const over = !back && side < 0;
              const separation = over ? -1.55 * Math.cos(Math.PI * k) : side * (1.55 + 0.45 * Math.sin(Math.PI * a));
              f.x = x + (ox + dest[0] - x) * k + i * separation * Math.min(1, sec * 1.8);
              if (i) f.x -= (x - from[0][0]) * (1 - k) * Math.min(1, sec * 1.8);
              f.z = z + (oz + dest[1] + i * (back ? 0.82 : 0.22) - z) * k;
              f.floatY = f.y =
                y + (ground - y) * k + Math.sin(Math.PI * a) * ((back ? 5.15 : 3.4) + i * (over ? 1.98 : 0.44));
              b.visible = true;
              b.position.set(f.x - ox, f.y + 0.59, f.z - oz);
              b.scale.setScalar((i ? 0.76 : 0.93) * (0.72 + 0.28 * Math.min(1, sec * 3)));
            });
            girl.poseName = 'sit';
            girl.view = 'front';
            if (a < 1) return;
            for (const f of passengers) {
              f.floatY = undefined;
              f.busy = false;
              f.hopV = 1.6;
            }
            girl.poseName = null;
            pop(dest[0], ground + 0.6, dest[1]);
            petBubble.visible = false;
            vehicle.position.set(sx, back ? 4.35 : 1, sz);
            homeward = false;
            flying = false;
            trips++;
            S.stopPlay();
          }
        };
        S.play(toy);
      },
      0.38
    );
  }
  S.tap(lift, () => ride(), 'belvaart');
  S.tap(straw, () => ride());
  fizz.forEach(b => S.tap(b, () => ride()));
  S.tap(
    shortcut,
    () => {
      if (shortcut.visible) ride(true);
    },
    'terugbel'
  );
  const clouds = [
    [-2.2, 14.4],
    [0.05, 15.8],
    [2.5, 14.8]
  ].map(([x, z], i) => {
    const m = partCard({ ...CLOUD, draw: g => CLOUD.draw(g, i % 2) }, 1.05);
    root.add(m);
    m.position.set(x, 0, z);
    const c = { m, x, z, up: 0, inside: false };
    const puff = () => {
      c.up = 1;
      (i === 1 ? folk.alpaca : folk.alpaca2).hum();
      pop(x, 0.35, z);
    };
    S.tap(m, puff, 'wolk' + i);
    c.puff = puff;
    return c;
  });
  return {
    state: () => ({ stage, trips, flying }),
    step({ dt }) {
      t += dt;
      const gx = girl.x - ox,
        gz = girl.z - oz;
      for (const c of crumbs) {
        const m = c.p.position;
        if (girl.walking && !c.v && Math.hypot(m.x - gx, m.z - gz) < 0.38 && girl.y < 0.3) {
          c.v = 1.6 + Math.random() * 1.7;
          c.dx = (m.x - gx) * 3;
          c.dz = (m.z - gz) * 3;
        }
        if (c.v) {
          c.v -= 9 * dt;
          m.y += dt * c.v;
          m.x += c.dx * dt;
          m.z += c.dz * dt;
          if (m.y < 0.047) {
            m.y = 0.047;
            c.v = 0;
          }
          c.p.updateMatrix();
          sugar.setMatrixAt(c.index, c.p.matrix);
          sugar.instanceMatrix.needsUpdate = true;
        }
      }
      for (const c of clouds) {
        const inside = Math.hypot(c.x - gx, c.z - gz) < 0.95;
        if (inside && !c.inside) c.puff();
        c.inside = inside;
        c.up = Math.max(0, c.up - dt * 0.56);
        c.m.position.y = 1.65 * Math.sin(c.up * Math.PI);
      }
      pops.forEach((b, i) => (b.position.y = 0.82 + (i % 3) * 0.22 + 0.1 * Math.sin(t * 2 + i)));
      fizz.forEach((b, i) => (b.position.y = 1.1 + i * 0.11 + 0.08 * Math.sin(t * 2 + i)));
      shortcut.visible =
        homeward || (!S.playing() && S.gear.sawMama && girl.y > lawn + 0.9 && Math.hypot(gx - 0.42, gz - 0.1) < 6);
      if (!homeward) shortcut.position.y = 4.35 + 0.14 * Math.sin(t * 1.8);
      if (!flying) lift.position.y = 1.08 + 0.14 * Math.sin(t * 1.8);
      if (hop) {
        hop = Math.min(1, hop + dt / (stage ? 1.5 : 1.75));
        if (hop >= 1) {
          stage++;
          hop = 0;
        }
      }
      const x = stage === 0 ? -5.8 + hop * 2.12 : stage === 1 ? 17.47 : 6.35;
      const z = stage === 0 ? 13.08 - hop * 0.68 : stage === 1 ? 9.42 : 6.6;
      const y =
        stage === 0
          ? Math.max(0.02, 1.08 - hop * 5) + 0.47 * Math.abs(Math.sin(hop * Math.PI * 3))
          : stage === 1
            ? 0.04 + 4.4 * hop * hop
            : lawn;
      rabbit.position.set(x, y + (!stage && !hop ? 0.11 * Math.sin(t * 2) : 0), z);
      small.visible = (!stage && !hop) || (stage === 1 && !!hop);
      small.position.copy(rabbit.position);
      small.position.y += 0.42;
    }
  };
}
