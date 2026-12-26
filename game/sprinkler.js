// The lawn sprinkler from the garden shed (Claude's idea, 2026-12-21. Oscar: the shed "can be opened but thats it. would be
// nice to get an actual piece of equipment we could use"). She takes it out of the shed and carries it; a tap on it puts it
// down where she stands and it starts to turn, throwing two arcs of drops round itself. Every drop really flies and
// falls. Where drops land on bare grass a daisy comes up now and then; who stands in the spray gets wet: she hops, the
// sleeping gardener jumps awake. (No rainbow any more: Oscar, 2026-12-21, "its too buggy to get it right. just the water droplets is fine".) A tap on it picks it up
// again, a tap on the shed with it in her hands puts it back.
import { THREE, paper, rng } from './kit.js';
import { THINGS } from './things.js';

const WATER = ['#cfeaf0', '#e8f4f6', '#bfe3ec'],
  PETALS = ['#fcf8f1', '#f4a6c4', '#f2c65c', '#f8dde4'];

/** o: { door: [x, z] where she stands at the shed's door to take it, look: [x, z] beside the doorway, where she hides
 *  nothing of what is in there, inside: [x, y, z] where it stands in the shed, y: the ground,
 *  open(secs): the shed's door swings open, ok(x, z): a flower may grow here, wet: [{ at: () => [x, z], hit() }] who the
 *  spray can wake } (all in the set's own measure). On ground that is not flat, or for a second sprinkler:
 *  y may be (x, z) => the ground there; name: its figure's own name; slow: the slowest a drop flies off (2.1: a ring round
 *  it stays dry); land(x, z): a drop came down there, true when it was for something else than the grass;
 *  settle([x, z]): where it stands when she puts it down there */
export function sprinkler(S, o) {
  const { girl, sfx } = S,
    [ox, oz] = S.at([0, 0]),
    R = rng(733),
    yAt = typeof o.y === 'function' ? o.y : () => o.y,
    SLOW = o.slow ?? 2.1,
    g = new THREE.Group();
  g.userData.live = true;
  S.root.add(g);
  // The sprinkler is a card cut from paper (things.js `sproeier`), its arm drawn at four points of its turn. (Oscar,
  // 2026-12-21: "the sprinkler should be paper style too": it was a foot, a stem and an arm of solid blocks.)
  const card = S.figure(o.name || 'sproeier', THINGS.sproeier);
  card.thing = true;
  // (a finger is wider than this: an unseen ball round it takes the tap)
  const touch = new THREE.Mesh(
    new THREE.SphereGeometry(0.34, 8, 6),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  touch.position.y = 0.2;
  g.add(touch);

  // the drops: a pool of paper teardrops, flat cut-outs that face the camera and point the way they fly, each one
  // thrown and falling (Oscar, 2026-12-21: "can we make the water droplets paper style": they were small balls)
  const tear = new THREE.Shape();
  tear.moveTo(0.075, 0);
  tear.quadraticCurveTo(0.0, 0.05, -0.045, 0.03);
  tear.quadraticCurveTo(-0.075, 0, -0.045, -0.03);
  tear.quadraticCurveTo(0.0, -0.05, 0.075, 0);
  const dropGeo = new THREE.ShapeGeometry(tear, 5),
    drops = [];
  for (let i = 0; i < 56; i++) {
    const m = new THREE.Mesh(dropGeo, paper(WATER[i % 3], { side: THREE.DoubleSide }));
    m.scale.setScalar(1.35);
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
    f.position.set(x, yAt(x, z), z);
    f.scale.setScalar(0.001);
    f.userData.live = true;
    S.root.add(f);
    flowers.push({ g: f, x, z, k: 0, out: false });
    if (flowers.filter(q => !q.out).length > 18) flowers.find(q => !q.out).out = true;
    sfx.pop && sfx.pop(0.5);
  };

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
  // (into her hands, onto the grass and back into the shed in a short glide; held, exactly at her hands)
  const way = S.glide();
  let was = null;
  const setDown = () => {
    mode = 'down';
    since = 0;
    girl.poseName = null;
    at = [girl.x - ox + girl.face * 0.55, girl.z - oz + 0.2];
    if (o.settle) at = o.settle(at);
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
    else if (o.shed.isOpen()) fetch();
    else shedTap();
  };
  /** a tap on the shed: the door opens and she sees what is in there; with the sprinkler in her hands, back it goes.
   *  It is not taken by this tap (Oscar, 2026-12-21: "dont pick up the sprinkler immediatly when clicking the door") */
  const shedTap = () => {
    if (S.playing()) return;
    const putting = mode === 'held';
    o.shed.peek(putting ? 4 : 12);
    S.walkThen(
      (putting ? o.door : o.look)[0] + ox,
      (putting ? o.door : o.look)[1] + oz,
      () => {
        if (!putting || mode !== 'held') return;
        S.hands.free(C);
        girl.poseName = null;
        mode = 'shed';
        at = [o.inside[0], o.inside[2]];
        sfx.thud();
        o.shed.peek(1.2);
      },
      0.9
    );
  };
  /** out of the open shed into her hands */
  const fetch = () => {
    o.shed.peek(3);
    S.walkThen(o.door[0] + ox, o.door[1] + oz, () => mode === 'shed' && take(), 0.9);
  };
  S.tap(g, tapped);
  card.onTap = tapped;

  const throwDrop = a => {
    const d = drops.find(q => !q.on);
    if (!d) return;
    const sp = SLOW + R() * (3.4 - SLOW),
      aa = a + (R() - 0.5) * 0.22;
    d.on = true;
    d.x = at[0] + Math.cos(a) * 0.23;
    d.z = at[1] + Math.sin(a) * 0.23;
    d.y = yAt(at[0], at[1]) + 0.36;
    d.vx = Math.cos(aa) * sp;
    d.vz = Math.sin(aa) * sp;
    d.vy = 2.7 + R() * 0.9;
    d.m.visible = true;
  };
  const land = d => {
    d.on = false;
    d.m.visible = false;
    if (o.land && o.land(d.x, d.z)) return;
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
      hits
    }),
    step({ dt }) {
      tick += dt;
      // where it stands
      if (mode === 'held' && !S.playing()) {
        girl.poseName = 'hold';
        const h = S.hand();
        g.position.set(h.x - ox + girl.face * 0.05, h.y - 0.12, h.z - oz + 0.04);
      } else if (mode === 'held') g.position.set(girl.x - ox + 0.5, yAt(girl.x - ox + 0.5, girl.z - oz + 0.3), girl.z - oz + 0.3);
      else if (mode === 'shed') g.position.set(o.inside[0], o.inside[1], o.inside[2]);
      else g.position.set(at[0], yAt(at[0], at[1]), at[1]);
      // (the card stands where the unseen ball is; in her hands it belongs against her own card)
      // (and when she bends over it to pick it up)
      card.with = mode === 'held' || Math.hypot(card.x - girl.x, card.z - girl.z) < 0.7 ? girl : null;
      // (it travels to her hands, to the grass and back into the shed in a quick glide instead of being there at once)
      {
        const k = was === null ? 1 : Math.min(1, dt * 9);
        if (was !== null && was !== mode) way.start([card.x, card.y, card.z]);
        was = mode;
        // (in the shed it stands square to the doorway: turned after the camera, half of it went into the shed's back. Oscar,
        // 2026-12-22: "the sprinkler in the shed is partly hidden")
        const turns = mode === 'shed' ? 0 : 0.85;
        card.turns = (card.turns ?? turns) + (turns - (card.turns ?? turns)) * k;
        const [x, y, z] = way.at([g.position.x + ox, g.position.y, g.position.z + oz], dt);
        card.x = x;
        card.z = z;
        card.floatY = card.y = y;
      }
      const far = Math.hypot(girl.x - ox - at[0], girl.z - oz - at[1]);
      // on the grass it turns and throws, while she is anywhere near (far off it rests)
      const on = mode === 'down' && far < 16;
      if (on) {
        since += dt;
        spin += dt * 2.3;
        card.setFrame(Math.floor(spin / (Math.PI / 4)) % 4);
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
        // (its tail behind it: the point leads, down the way it falls)
        d.m.rotation.z = Math.atan2(d.vy, d.vx) + Math.PI;
        const floor = d.vy < 0 ? yAt(d.x, d.z) : -Infinity;
        if (d.y < floor + 0.9) {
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
        if (d.y <= floor + 0.03) land(d);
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
    }
  };
}
