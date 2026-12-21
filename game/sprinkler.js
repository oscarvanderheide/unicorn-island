// The lawn sprinkler from the garden shed (Claude's idea, 2026-12-21. Oscar: the shed "can be opened but thats it. would be
// nice to get an actual piece of equipment we could use"). She takes it out of the shed and carries it; a tap on it puts it
// down where she stands and it starts to turn, throwing two arcs of drops round itself. Every drop really flies and
// falls. Where drops land on bare grass a daisy comes up now and then; who stands in the spray gets wet: she hops, the
// sleeping gardener jumps awake. After a little while a small paper rainbow stands in the spray. A tap on it picks it up
// again, a tap on the shed with it in her hands puts it back.
import { THREE, paper, rng } from './kit.js';

const WATER = ['#cfeaf0', '#e8f4f6', '#bfe3ec'],
  PETALS = ['#fcf8f1', '#f4a6c4', '#f2c65c', '#f8dde4'];

/** o: { door: [x, z] where she stands at the shed's door, inside: [x, y, z] where it stands in the shed, y: the ground,
 *  open(secs): the shed's door swings open, ok(x, z): a flower may grow here, wet: [{ at: () => [x, z], hit() }] who the
 *  spray can wake } (all in the set's own measure) */
export function sprinkler(S, o) {
  const { girl, sfx } = S,
    [ox, oz] = S.at([0, 0]),
    R = rng(733),
    g = new THREE.Group();
  g.userData.live = true;
  S.root.add(g);
  const part = (geo, col) => {
    const m = new THREE.Mesh(geo, paper(col));
    m.castShadow = true;
    g.add(m);
    return m;
  };
  // a round foot, a coil of green hose on it, a short stem, and the arm that turns with a nozzle at each end
  part(new THREE.CylinderGeometry(0.17, 0.2, 0.05, 14), '#e98f6c').position.y = 0.025;
  const coil = part(new THREE.TorusGeometry(0.13, 0.03, 6, 14), '#7fa676');
  coil.rotation.x = Math.PI / 2;
  coil.position.y = 0.075;
  part(new THREE.CylinderGeometry(0.035, 0.035, 0.26, 8), '#f2c65c').position.y = 0.18;
  const arm = new THREE.Group();
  arm.position.y = 0.33;
  g.add(arm);
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.04, 0.05), paper('#f2c65c'));
  bar.castShadow = true;
  arm.add(bar);
  for (const s of [-1, 1]) {
    const n = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.07), paper('#7fb8d8'));
    n.position.set(s * 0.23, 0.02, 0);
    arm.add(n);
  }
  // (a finger is wider than this: an unseen ball round it takes the tap)
  const touch = new THREE.Mesh(
    new THREE.SphereGeometry(0.34, 8, 6),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  touch.position.y = 0.2;
  g.add(touch);

  // the drops: a pool of small balls, each one thrown and falling
  const dropGeo = new THREE.SphereGeometry(0.035, 6, 5),
    drops = [];
  for (let i = 0; i < 56; i++) {
    const m = new THREE.Mesh(dropGeo, paper(WATER[i % 3]));
    m.visible = false;
    S.root.add(m);
    drops.push({ m, on: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 });
  }
  // the daisies it waters up: a stem and a round head of card, at most this many (the oldest goes when another comes)
  const flowers = [],
    stemGeo = new THREE.BoxGeometry(0.018, 0.16, 0.018),
    headGeo = new THREE.CircleGeometry(0.065, 9),
    eyeGeo = new THREE.CircleGeometry(0.025, 7);
  const bloom = (x, z) => {
    if (flowers.some(f => Math.hypot(f.x - x, f.z - z) < 0.28)) return;
    const f = new THREE.Group(),
      st = new THREE.Mesh(stemGeo, paper('#6f9652')),
      hd = new THREE.Mesh(headGeo, paper(PETALS[flowers.length % PETALS.length], { side: THREE.DoubleSide })),
      ey = new THREE.Mesh(eyeGeo, paper('#f2c65c'));
    st.position.y = 0.08;
    hd.position.set(0, 0.19, 0.012);
    ey.position.set(0, 0.19, 0.018);
    f.add(st, hd, ey);
    f.position.set(x, o.y, z);
    f.scale.setScalar(0.001);
    f.userData.live = true;
    S.root.add(f);
    flowers.push({ g: f, x, z, k: 0, out: false });
    if (flowers.filter(q => !q.out).length > 18) flowers.find(q => !q.out).out = true;
    sfx.pop && sfx.pop(0.5);
  };
  // the rainbow: four bows of card standing in the spray, coming when it has turned a while
  const bow = new THREE.Group();
  ['#e98f8f', '#f2c65c', '#9ed9cf', '#9fc0e8'].forEach((c, i) => {
    const m = new THREE.Mesh(
      new THREE.RingGeometry(1.0 - i * 0.09, 1.08 - i * 0.09, 28, 1, 0, Math.PI),
      new THREE.MeshBasicMaterial({
        color: c,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );
    bow.add(m);
  });
  bow.userData.live = true;
  S.root.add(bow);

  // where it is: 'shed' (inside), 'held', 'down' (on the grass, turning)
  let mode = 'shed',
    at = [o.inside[0], o.inside[2]],
    spin = 0,
    emit = 0,
    since = 0,
    wetT = 0,
    tick = 0,
    hits = 0,
    grown = 0;
  const C = {};
  const setDown = () => {
    mode = 'down';
    since = 0;
    girl.poseName = null;
    at = [girl.x - ox + girl.face * 0.55, girl.z - oz + 0.2];
    sfx.thud();
  };
  const take = () => {
    S.hands.take(C, setDown);
    mode = 'held';
    sfx.hop();
  };
  const tapped = () => {
    if (S.playing()) return;
    if (mode === 'held') {
      S.hands.free(C);
      setDown();
    } else if (mode === 'down') S.walkThen(at[0] + ox - 0.4, at[1] + oz + 0.1, () => mode === 'down' && take(), 0.9);
    else shedTap();
  };
  /** a tap on the shed: out it comes, or back in it goes */
  const shedTap = () => {
    if (S.playing()) return;
    o.open(4);
    if (mode === 'down') return;
    S.walkThen(
      o.door[0] + ox,
      o.door[1] + oz,
      () => {
        o.open(2.2);
        if (mode === 'shed') take();
        else if (mode === 'held') {
          S.hands.free(C);
          girl.poseName = null;
          mode = 'shed';
          at = [o.inside[0], o.inside[2]];
          sfx.thud();
        }
      },
      0.9
    );
  };
  S.tap(g, tapped);

  const throwDrop = a => {
    const d = drops.find(q => !q.on);
    if (!d) return;
    const sp = 2.1 + R() * 1.3,
      aa = a + (R() - 0.5) * 0.22;
    d.on = true;
    d.x = at[0] + Math.cos(a) * 0.23;
    d.z = at[1] + Math.sin(a) * 0.23;
    d.y = o.y + 0.36;
    d.vx = Math.cos(aa) * sp;
    d.vz = Math.sin(aa) * sp;
    d.vy = 2.7 + R() * 0.9;
    d.m.visible = true;
  };
  const land = d => {
    d.on = false;
    d.m.visible = false;
    if (R() < 0.05 && o.ok(d.x, d.z)) {
      bloom(d.x, d.z);
      grown++;
    }
  };

  return {
    g,
    shedTap,
    /** (for tests) as a tap on it */
    tap: tapped,
    state: () => ({
      mode,
      at: [+at[0].toFixed(2), +at[1].toFixed(2)],
      drops: drops.filter(d => d.on).length,
      flowers: flowers.length,
      grown,
      hits,
      bow: +bow.children[0].material.opacity.toFixed(2)
    }),
    step({ dt }) {
      tick += dt;
      // where it stands
      if (mode === 'held' && !S.playing()) {
        girl.poseName = 'hold';
        const h = S.hand();
        g.position.set(h.x - ox + girl.face * 0.05, h.y - 0.12, h.z - oz + 0.04);
      } else if (mode === 'held') g.position.set(girl.x - ox + 0.5, o.y, girl.z - oz + 0.3);
      else if (mode === 'shed') g.position.set(o.inside[0], o.inside[1], o.inside[2]);
      else g.position.set(at[0], o.y, at[1]);
      const far = Math.hypot(girl.x - ox - at[0], girl.z - oz - at[1]);
      // on the grass it turns and throws, while she is anywhere near (far off it rests)
      const on = mode === 'down' && far < 16;
      if (on) {
        since += dt;
        spin += dt * 2.3;
        arm.rotation.y = -spin;
        emit -= dt;
        if (emit <= 0) {
          emit = 0.045;
          throwDrop(spin);
          throwDrop(spin + Math.PI);
        }
        if (Math.floor(spin / Math.PI) !== Math.floor((spin - dt * 2.3) / Math.PI) && far < 9 && sfx.swish)
          sfx.swish(0.25);
      } else since = 0;
      // the drops fly and fall
      wetT -= dt;
      for (const d of drops) {
        if (!d.on) continue;
        d.vy -= 9.5 * dt;
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.z += d.vz * dt;
        d.m.position.set(d.x, d.y, d.z);
        if (d.y < o.y + 0.9 && d.vy < 0) {
          // on her: she hops, and the water flies off her
          if (wetT <= 0 && !S.playing() && Math.hypot(d.x + ox - girl.x, d.z + oz - girl.z) < 0.4 && mode === 'down') {
            wetT = 1.1;
            hits++;
            if (!girl.hopV) girl.hopV = 1.5;
            sfx.splash(0.3);
            S.confetti(girl.x, girl.y + 0.8, girl.z, WATER, 7, undefined, 1.6);
            land(d);
            continue;
          }
          for (const w of o.wet || []) {
            const [wx, wz] = w.at();
            if (Math.hypot(d.x - wx, d.z - wz) < 0.5) w.hit();
          }
        }
        if (d.y <= o.y + 0.03) land(d);
      }
      // the daisies come up with a little bounce, and the oldest go down again
      for (let i = flowers.length - 1; i >= 0; i--) {
        const f = flowers[i];
        f.k = Math.max(0, Math.min(1, f.k + (f.out ? -dt * 1.5 : dt * 2.2)));
        const e = f.k < 1 ? f.k * (1 + 0.5 * Math.sin(f.k * Math.PI)) : 1;
        f.g.scale.setScalar(Math.max(0.001, e));
        f.g.rotation.z = Math.sin(tick * 1.7 + i) * 0.06;
        if (f.out && f.k <= 0) {
          S.root.remove(f.g);
          flowers.splice(i, 1);
        }
      }
      // the rainbow stands behind the spray once it has turned for a few seconds
      const want = on && since > 3.5 ? 0.55 : 0;
      bow.position.set(at[0], o.y + 0.05, at[1] - 0.9);
      bow.children.forEach((m, i) => {
        m.material.opacity += (want - m.material.opacity) * Math.min(1, dt * (want ? 0.8 : 3));
        m.visible = m.material.opacity > 0.01;
        m.scale.setScalar(1.7 + i * 0.0);
      });
    }
  };
}
