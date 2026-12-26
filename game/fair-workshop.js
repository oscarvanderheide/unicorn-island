// The workshop behind the fronts (docs/islands/regenboog-fair-plan.md, steps 8 to 12). Here she makes the paper, with her own feet:
//   the paint      three tins have fallen over, and their paint runs right across the way in: she cannot miss it
//   her prints     wet shoes leave prints on the boards, on the big white sheet, and later out on the square. Each foot has its own colour: the last two
//                  she stepped in
//   the horse      a pogo stick. It stands at the sheet's near corner, in the picture from the first step on, and hops from one foot of ground to the next
//                  and back, a star under it each time: that is what it does. A tap: she rides it, and every hop stamps a star where it lands, each in another colour (straight out of the paint: a few in that one). A finger steers; a tap on it and she is off
//   the sheet      with five of its stars on it (or after a minute of printing without them) its far edge curls up and rocks. A tap on that: she pushes, and it
//                  rolls up. Walking or hopping over it does nothing: whoever is still playing is left to play
//   the big roll   a tap: she pushes it to the stage door, where it gets stuck, twice. The potion comes out of her pocket by itself
//   the potion     a tap, a drop, a pop, and the roll is a size smaller; after three it hops into her arms
// How things stand follows from fair.at() (the plan, "The seam"): `sync` puts everything right after a reload or a jump.
// ROUGH: the shed is a stand-in, the tins do not tip by themselves, no struts behind the fronts.
import { THREE, slab, card, ribbon, paper, whiteEdge } from './kit.js';
import { E, C, S as SM, U, piece, ink } from './cut.js';
import { standCard } from './cardfield.js';
import { ANIMALS2 } from './animals2.js';
import { STORY } from './story.js';
import { SPOTS, LINES, standIn } from './fair.js';

const WIDE = 6, // the sheet, in steps
  DEEP = 4,
  [SX, SZ] = SPOTS.sheet,
  X0 = SX - WIDE / 2,
  X1 = SX + WIDE / 2,
  Z0 = SZ - DEEP / 2,
  Z1 = SZ + DEEP / 2,
  DOOR = SPOTS.stage[1],
  WHITE = '#fbf8f0';
const YELLOW = '#f2d86b',
  BLUE = '#8fc3e0',
  RED = '#e98f8f',
  ORANGE = '#f2a35e';
// what the horse stamps, one after the other
const STARS = [ORANGE, '#8fcf7a', '#a98bd8', YELLOW, RED, BLUE];
// the paint, from the stage door to the sheet: one stream after the other across her way
const STREAMS = [
  { x: 9.1, col: YELLOW },
  { x: 10.25, col: BLUE },
  { x: 11.35, col: RED }
];
const SHOE = 0.2, // how large a print is
  STAR = 0.34,
  GAP = 0.42,
  BIG = 0.62, // the big roll's half thickness: as tall as she is
  SMALL = 0.26, // what is left of its size after three drops
  SIZES = [1, 0.68, 0.45, SMALL];
const ease = k => ((k = Math.max(0, Math.min(1, k))), k * k * (3 - 2 * k)),
  lerp = (a, b, k) => a + (b - a) * k;
const starPts = (r, n = 5) =>
  Array.from({ length: n * 2 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / n,
      q = i % 2 ? r * 0.5 : r;
    return [Math.cos(a) * q, Math.sin(a) * q];
  });

/** a tin on its side, its open end to us, the paint running out over the rim */
const tin = col => ({
  w: 120,
  h: 104,
  draw(g) {
    piece(g, '#a9b3bd', U(E(60, 40, 40, 32), C(60, 40, 60, 58, 40, 40)));
    piece(g, '#d3dade', E(60, 58, 42, 36));
    piece(g, col, E(60, 62, 34, 28), 0.4);
    piece(
      g,
      col,
      SM([
        [34, 66],
        [86, 66],
        [92, 96],
        [60, 100],
        [28, 96]
      ]),
      0.3
    );
    ink(g, 'rgba(255,255,255,.4)', E(48, 50, 9, 4, -0.4));
  }
});
/** the loose merry-go-round horse on its pole, a round foot under it with a star cut in: what it stamps with */
const HORSE = {
  w: 214,
  h: 272,
  size: 1.45,
  frames: 1,
  thing: true,
  draw(g) {
    piece(g, '#e6b748', C(100, 16, 100, 246, 5));
    piece(g, '#e6b748', E(100, 14, 10, 10));
    // (the spring)
    for (let i = 0; i < 4; i++) piece(g, i % 2 ? '#c79a35' : '#f0cd74', E(100, 214 + i * 9, 15, 5.5, 0.15), 0.4);
    piece(g, '#c96f8f', E(100, 256, 36, 10));
    ink(g, ORANGE, E(100, 261, 30, 5));
    g.save();
    g.translate(0, 34);
    ANIMALS2.molenpaard.draw(g, 1);
    g.restore();
  }
};
const SADDLE = 0.82, // how high she sits on it
  HOME = [13.5, 18.5], // where it stands: at the near corner of the sheet, on her way in
  BESIDE = [14.6, 18.35], // and where it hops to and back
  STARRY = 5; // so many stars on the sheet, and it is ready to be rolled up

export function workshop(S, fair) {
  const { girl, sfx, root } = S,
    [ox, oz] = S.at([0, 0]);
  standIn(S, SPOTS.shed[0], SPOTS.shed[1], 4, 3, '#b98f68');

  /* ---------------- the paint ---------------- */
  const tins = STREAMS.map((p, i) => {
    const line = [
      [p.x, 11.7],
      [p.x + 0.12, 13.6],
      [p.x - 0.1, 15.6],
      [p.x + 0.1, 17.6],
      [p.x, 19.7]
    ];
    const m = slab(ribbon(line, 0.86, 861 + i, 0.12), 0.026 + i * 0.001, 0.012, paper(p.col), whiteEdge);
    m.userData.walkIn = true;
    root.add(m);
    const g = new THREE.Group();
    g.userData.live = true;
    g.position.set(p.x, 0, 11.5);
    g.add(standCard(tin(p.col), 0.85, 2));
    root.add(g);
    return g;
  });
  const paintAt = (x, z) => (z > 11.8 && z < 19.9 && STREAMS.find(p => Math.abs(x - p.x) < 0.5)) || null;

  /* ---------------- the sheet on the floor ---------------- */
  const sheet = new THREE.Group();
  sheet.userData.live = sheet.userData.walkIn = true;
  sheet.position.x = X0;
  sheet.add(
    slab(
      [
        [0, Z0],
        [WIDE, Z0],
        [WIDE, Z1],
        [0, Z1]
      ],
      0.034,
      0.014,
      paper(WHITE),
      whiteEdge
    )
  );
  root.add(sheet);

  /* ---------------- prints: shoes and stars, on the sheet and off it ---------------- */
  const shapes = {
    shoe: () => {
      const sole = new THREE.Shape(),
        heel = new THREE.Shape();
      sole.absellipse(SHOE * 0.35, 0, SHOE * 0.72, SHOE * 0.46, 0, Math.PI * 2);
      heel.absellipse(-SHOE * 0.8, 0, SHOE * 0.33, SHOE * 0.36, 0, Math.PI * 2);
      return [sole, heel];
    },
    star: () => [new THREE.Shape(starPts(STAR).map(([x, y]) => new THREE.Vector2(x, y)))]
  };
  const M = new THREE.Matrix4(),
    Q = new THREE.Quaternion(),
    UP = new THREE.Vector3(0, 1, 0),
    ONE = new THREE.Vector3(1, 1, 1),
    NONE = new THREE.Matrix4().makeScale(0, 0, 0),
    COL = new THREE.Color(),
    ink3 = new THREE.MeshStandardMaterial({ roughness: 0.9 });
  const layer = (shape, max) => {
    const geo = new THREE.ShapeGeometry(shapes[shape](), 8);
    geo.rotateX(-Math.PI / 2);
    const m = new THREE.InstancedMesh(geo, ink3, max),
      list = [];
    let n = 0;
    m.userData.live = m.userData.walkIn = true;
    m.frustumCulled = false;
    m.receiveShadow = true;
    m.count = 0;
    root.add(m);
    const matrix = p => {
      Q.setFromAxisAngle(UP, -p.a);
      return M.compose(new THREE.Vector3(p.x, p.y, p.z), Q, ONE);
    };
    return {
      add(x, z, a, col) {
        const i = n++ % max;
        list[i] = { x, z, a, y: 0.042 + (n % 12) * 0.0007, shown: true };
        m.setMatrixAt(i, matrix(list[i]));
        m.setColorAt(i, COL.set(col));
        m.count = Math.min(n, max);
        m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true;
      },
      /** only those west of `edge` lie there still: the rest is rolled up */
      upTo(edge) {
        list.forEach((p, i) => {
          const shown = p.x < edge;
          if (shown === p.shown) return;
          p.shown = shown;
          m.setMatrixAt(i, shown ? matrix(p) : NONE);
          m.instanceMatrix.needsUpdate = true;
        });
      },
      clear() {
        n = m.count = list.length = 0;
      }
    };
  };
  const onSheet = [layer('shoe', 160), null, layer('star', 80)],
    loose = [layer('shoe', 160), null, layer('star', 60)];
  let kept = null; // the list of prints that lies on the sheet now
  const NOTHING = [];
  const saved = () => {
    const l = fair.prints();
    return l.length ? l : NOTHING;
  };
  const relay = () => {
    kept = saved();
    for (const l of onSheet) l?.clear();
    for (const [u, v, a, kind, col] of kept) (onSheet[kind] || onSheet[0]).add(X0 + u * WIDE, Z0 + v * DEEP, a, col);
    paint();
  };
  // her paper as a material (fair.sheet) knows shoes and hooves (paperworks.js drawPrints): with her stars on it, it is drawn here
  const paint = () => {
    const c = fair.sheet.map.image,
      g = c.getContext('2d'),
      k = c.width / WIDE;
    if (!kept.length) return;
    g.fillStyle = WHITE;
    g.fillRect(0, 0, c.width, c.height);
    for (const [u, v, a, kind, col] of kept) {
      g.save();
      g.translate(u * c.width, v * c.height);
      g.rotate(a);
      g.fillStyle = col;
      g.beginPath();
      if (kind === 2) starPts(STAR * k).forEach(p => g.lineTo(...p));
      else {
        const r = SHOE * k * 1.1;
        g.ellipse(r * 0.35, 0, r * 0.72, r * 0.46, 0, 0, 7);
        g.moveTo(-r * 0.46, 0);
        g.ellipse(-r * 0.8, 0, r * 0.33, r * 0.36, 0, 0, 7);
      }
      g.fill();
      g.restore();
    }
    fair.sheet.map.needsUpdate = true;
  };
  /** a print at (x, z), the set's measure: on the sheet it is kept, beside it it only lies there */
  const print = (x, z, a, kind, col) => {
    const on = fair.at() === 'asked' && x > X0 + 0.1 && x < edge() - 0.05 && z > Z0 + 0.1 && z < Z1 - 0.1;
    (on ? onSheet : loose)[kind].add(x, z, a, col);
    if (!on) return;
    fair.prints([...saved(), [+((x - X0) / WIDE).toFixed(3), +((z - Z0) / DEEP).toFixed(3), +a.toFixed(2), kind, col]]);
    kept = saved();
    paint();
    made++;
    if (kind === 2) starred++;
  };

  /* ---------------- the roll: the sheet's far edge, curled up a little, a lot, or altogether ---------------- */
  const roll = new THREE.Group(),
    spin = new THREE.Group();
  roll.userData.live = roll.userData.tapWhenVisible = roll.userData.walkIn = true;
  roll.rotation.order = 'ZYX';
  roll.visible = false;
  roll.add(spin);
  {
    // (its thickness is 1 here and set by `spin`. The paper goes round it as large as it lay on the floor)
    const geo = new THREE.CylinderGeometry(1, 1, DEEP, 36, 1, true),
      uv = geo.attributes.uv,
      round = 2 * Math.PI * BIG * (3.3 / WIDE);
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * round, uv.getY(i) * 2.2);
    geo.rotateX(Math.PI / 2);
    const body = new THREE.Mesh(geo, fair.sheet);
    body.castShadow = body.receiveShadow = true;
    spin.add(body);
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = WHITE;
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = '#cbb892';
    g.lineWidth = 5;
    g.beginPath();
    for (let a = 0; a < 7 * Math.PI * 2; a += 0.08)
      g.lineTo(128 + Math.cos(a) * (8 + a * 2.7), 128 + Math.sin(a) * (8 + a * 2.7));
    g.stroke();
    const map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace;
    const end = new THREE.MeshStandardMaterial({ map, roughness: 0.9 });
    for (const s of [-1, 1]) {
      const d = new THREE.Mesh(new THREE.CircleGeometry(1, 36), end);
      d.position.z = (s * DEEP) / 2;
      if (s < 0) d.rotation.y = Math.PI;
      spin.add(d);
    }
  }
  root.add(roll);
  const thick = k => Math.sqrt(0.012 + (k * (BIG * BIG - 0.012)) / WIDE);
  let curl = 0, // how many steps of the sheet are rolled up
    size = 1,
    rx = X0, // the big roll's place, once it is loose
    squash = 0;
  const edge = () => X1 - curl;
  // its way to the door: from the sheet's middle over to the door's, bending as a rolling thing bends
  const STUCK = LINES.fronts.x + 0.16 + BIG,
    wayZ = x => lerp(SZ, DOOR, ease((X0 - x) / (X0 - STUCK - 0.6))),
    wayYaw = x => Math.atan2(wayZ(x - 0.05) - wayZ(x + 0.05), 0.1);
  const layRoll = (x, z, yaw, r) => {
    roll.position.set(x, r * size, z);
    roll.rotation.set(0, yaw, 0);
    roll.scale.setScalar(size);
    spin.scale.set(r * (1 - squash * 0.22), r * (1 + squash * 0.12), 1);
  };

  /* ---------------- the potion ---------------- */
  const bottle = new THREE.Group(),
    shut = standCard({ ...STORY.drankje, draw: g => STORY.drankje.draw(g, 0) }, 0.95, 2),
    open = standCard({ ...STORY.drankje, draw: g => STORY.drankje.draw(g, 2) }, 0.95, 2);
  shut.position.y = open.position.y = -0.475;
  bottle.userData.live = bottle.userData.tapWhenVisible = bottle.userData.walkIn = true;
  bottle.visible = false;
  bottle.add(shut, open);
  root.add(bottle);
  const drop = card(
    [
      [0, 0.16],
      [0.06, 0.03],
      [0.07, -0.04],
      [0, -0.1],
      [-0.07, -0.04],
      [-0.06, 0.03]
    ],
    0.02,
    paper('#ee5f97'),
    whiteEdge
  );
  drop.userData.live = drop.userData.walkIn = true;
  drop.visible = false;
  root.add(drop);

  /* ---------------- her wet shoes ---------------- */
  let wet = null, // { cols: [one foot, the other], n }
    pool = null,
    gone = 0,
    side = 1,
    was = null,
    made = 0,
    starred = 0,
    played = 0,
    dips = 0;
  const dip = (p, x, z, v = 1) => {
    wet = { cols: [p.col, wet && wet.cols[0] !== p.col ? wet.cols[0] : p.col], n: 120 };
    dips++;
    sfx.splash(0.6 * v);
    S.confetti(ox + x, 0.12, oz + z, [p.col, '#fff6ee'], 9, undefined, 1.9);
  };
  const walk = () => {
    const x = girl.x - ox,
      z = girl.z - oz,
      d = was ? Math.hypot(x - was[0], z - was[1]) : 9,
      dir = was && d ? Math.atan2(z - was[1], x - was[0]) : 0;
    was = [x, z];
    // (put down somewhere else: no prints across the gap)
    if (d > 1.5) return (gone = 0);
    const p = paintAt(x, z);
    if (p && p !== pool) dip(p, x, z);
    pool = p;
    gone += d;
    if (!wet || p || !d || gone < GAP) return;
    gone = 0;
    side = -side;
    print(x - Math.sin(dir) * 0.12 * side, z + Math.cos(dir) * 0.12 * side, dir, 0, wet.cols[side < 0 ? 0 : 1]);
    if (--wet.n <= 0) wet = null;
  };

  /* ---------------- the horse ---------------- */
  const horse = S.figure('losspaard', HORSE);
  let ride = null, // { ph, t, from, air, go }
    ridden = 0,
    stamps = 0,
    call = 1.5,
    calls = 0,
    home = null; // { t, from, to, n: so many hops, star }: it goes somewhere by itself
  const HOP = 0.52,
    HIGH = 0.55;
  const stamp = () => {
    const x = horse.x - ox,
      z = horse.z - oz,
      p = paintAt(x, z);
    if (p) {
      ride.col = p.col;
      ride.n = 4;
      sfx.splash(0.6);
      S.confetti(horse.x, 0.12, horse.z, [p.col, '#fff6ee'], 9, undefined, 2);
      return;
    }
    stamps++;
    const col = ride.n-- > 0 ? ride.col : STARS[stamps % STARS.length];
    print(x, z, (stamps * 0.7) % 1.2, 2, col);
    sfx.note([523, 587, 659, 784, 880][stamps % 5]);
    S.confetti(horse.x, 0.15, horse.z, [col], 5, S.starGeo, 1.5);
  };
  const saddle = up => {
    horse.lift = up;
    girl.x = horse.x;
    girl.z = horse.z + 0.03;
    girl.lift = up + SADDLE;
    girl.face = horse.face;
    girl.view = 'side';
    girl.poseName = 'ride';
  };
  const riding = {
    steer: true,
    at: () => [girl.x, girl.z],
    // (the curled edge answers from the saddle as well)
    lets: o => ready() && inside(o, roll),
    step(dt, inp) {
      ride.t += dt;
      if (ride.ph === 'up') {
        const k = Math.min(1, ride.t / 0.4);
        girl.x = lerp(ride.from[0], horse.x, k);
        girl.z = lerp(ride.from[1], horse.z + 0.03, k);
        girl.lift = SADDLE * k + Math.sin(k * Math.PI) * 0.35;
        if (k < 1) return;
        ride.ph = 'go';
        sfx.boing();
        return;
      }
      if (inp.act) return getOff();
      if (ride.air < 0) {
        // on its foot: a small bounce, until she says where to
        ride.rest = (ride.rest || 0) + dt;
        if (inp.move && ride.rest > 0.09) {
          ride.air = 0;
          ride.dir = inp.move;
          sfx.boing();
        }
        saddle(Math.abs(Math.sin(ride.t * 5)) * 0.05);
        return;
      }
      ride.air += dt / HOP;
      if (inp.move) ride.dir = inp.move;
      const far = ((1.05 * dt) / HOP) * Math.min(1, inp.move ? 1 : 0.6),
        [dx, dz] = ride.dir;
      if (Math.abs(dx) > 0.15) horse.face = dx < 0 ? -1 : 1;
      // (it keeps to the workshop: not out by the little door)
      if (girl.x - ox + dx * far > LINES.fronts.x + 1.2 || dx > 0) S.move(girl, dx * far, dz * far);
      horse.x = girl.x;
      horse.z = girl.z - 0.03;
      const up = Math.max(0, 4 * HIGH * ride.air * (1 - ride.air));
      saddle(up);
      if (ride.air < 1) return;
      ride.air = -1;
      ride.rest = 0;
      stamp();
    }
  };
  const getOff = () => {
    if (!ride) return;
    ride = null;
    horse.lift = 0;
    const x = horse.x,
      z = horse.z,
      to = [
        [x - 1.05, z + 0.1],
        [x + 1.05, z + 0.1],
        [x, z + 0.7],
        [x, z - 0.7]
      ].find(p => S.free(p[0], p[1])) || [x, z + 0.3];
    if (S.playing() === riding) S.stopPlay();
    // (a hop down beside it)
    S.play({
      t: 0,
      touch: () => true,
      step(dt) {
        const k = Math.min(1, (this.t += dt / 0.35));
        girl.x = lerp(x, to[0], k);
        girl.z = lerp(z, to[1], k);
        girl.lift = SADDLE * (1 - k) + Math.sin(k * Math.PI) * 0.3;
        if (k < 1) return;
        S.stopPlay();
        was = null;
      }
    });
  };
  // (what she does once she is off it: begun from `step`, for the stage forgets where she was sent from inside a toy)
  let then = null;
  horse.onTap = () => {
    ridden++;
    if (S.playing() || fair.at() === 'small') {
      horse.hopV = 2.4;
      sfx.neigh();
      return;
    }
    const [hx, hz] = home ? home.to : [horse.x, horse.z],
      s = girl.x < hx ? -1 : 1;
    S.walkThen(
      hx + s * 0.6,
      hz + 0.15,
      () => {
        if (S.playing()) return;
        if (home) landed();
        ride = { ph: 'up', t: 0, from: [girl.x, girl.z], air: -1, col: null, n: 0 };
        girl.view = 'side';
        S.play(riding);
        sfx.neigh();
      },
      1
    );
  };
  const goTo = ([x, z], star) => {
    const from = [horse.x, horse.z],
      to = [ox + x, oz + z],
      d = Math.hypot(to[0] - from[0], to[1] - from[1]);
    if (d < 0.05) return;
    if (Math.abs(to[0] - from[0]) > 0.3) horse.face = to[0] < from[0] ? -1 : 1;
    home = { t: 0, from, to, n: Math.max(1, Math.round(d / 1.3)), star };
  };
  const landed = () => {
    [horse.x, horse.z] = home.to;
    horse.lift = 0;
    // (one star at each end: more on top of them is a smudge)
    if (home.star && calls < 3) loose[2].add(horse.x - ox, horse.z - oz, calls * 0.4, STARS[calls % STARS.length]);
    home = null;
  };
  // (wherever she left it, it hops back to its corner by itself before the roll comes)
  const clearHorse = () => goTo(HOME);

  /* ---------------- rolling it up ---------------- */
  const inside = (o, g) => {
    for (; o; o = o.parent) if (o === g) return true;
    return false;
  };
  let film = null, // { ph, t }: what she does with the roll
    curled = 0; // how long the edge has been up
  const enough = () => starred >= STARRY || (made >= 4 && played > 60),
    ready = () => fair.at() === 'asked' && curled > 0.8 && !film;
  const phase = ph => {
    film.ph = ph;
    film.t = 0;
  };
  const behind = (gap, from) => {
    // she stands behind it, nearer its end that we see. `from`: where she stood when it began, she steps up to it
    const a = roll.rotation.y,
      r = spin.scale.x + gap,
      k = from ? ease(from.k) : 1,
      x = ox + roll.position.x + Math.cos(a) * r + Math.sin(a) * 0.7,
      z = oz + roll.position.z - Math.sin(a) * r + Math.cos(a) * 0.7;
    girl.x = from ? lerp(from.x, x, k) : x;
    girl.z = from ? lerp(from.z, z, k) : z;
    girl.face = -1;
    girl.view = 'side';
  };
  const turnBy = (dx, r) => (spin.rotation.z += dx / r);
  const rollUp = () => {
    if (!ready()) return;
    if (ride) {
      then = rollUp;
      return getOff();
    }
    if (S.playing()) return;
    S.walkThen(
      ox + X1 + 0.7,
      oz + SZ + 0.7,
      () => {
        if (!ready() || S.playing()) return;
        clearHorse();
        film = { ph: 'rollup', t: 0, v: 0, up: { x: girl.x, z: girl.z, k: 0 } };
        S.play(pushing);
        sfx.page();
      },
      1.4
    );
  };
  const toDoor = () => {
    if (fair.at() !== 'paper' || film || S.playing()) return;
    S.walkThen(
      ox + rx + BIG + 0.45,
      oz + SZ + 0.7,
      () => {
        if (fair.at() !== 'paper' || film || S.playing()) return;
        film = { ph: 'run', t: 0, v: 0, n: 0, up: { x: girl.x, z: girl.z, k: 0 } };
        S.play(pushing);
      },
      1.6
    );
  };
  const pour = () => {
    if (!film || film.ph !== 'wait') return;
    phase('drop');
    drop.visible = true;
    sfx.gulp();
  };
  const pushing = {
    walks: false,
    touch() {
      pour();
      return true;
    },
    step(dt, inp) {
      const f = film;
      f.t += dt;
      girl.view = 'side';
      girl.face = -1;
      if (inp.act) pour();
      pushing.walks = false;
      if (f.up && (f.up.k += dt / 0.5) >= 1) f.up = null;
      if (f.ph === 'rollup') {
        f.v = Math.min(2.6, f.v + dt * 5);
        const d = Math.min(f.v * dt, WIDE - curl);
        curl += d;
        turnBy(d, thick(curl));
        layRoll(edge(), SZ, 0, thick(curl));
        behind(0.4, f.up);
        girl.poseName = 'hold';
        pushing.walks = true;
        if (Math.floor(f.t / 0.45) !== Math.floor((f.t - dt) / 0.45)) sfx.rustle(0.6);
        if (curl < WIDE - 0.001) return;
        rx = X0;
        film = null;
        S.stopPlay();
        girl.hopV = 2.4;
        S.confetti(ox + X0, 1.5, oz + SZ, [WHITE, RED, BLUE, YELLOW], 22, undefined, 2.6);
        sfx.chime();
        fair.go('paper');
        seen = fair.at();
        return;
      }
      if (f.ph === 'run') {
        // against the door; the second time from further off, and harder
        f.v = Math.min(f.n ? 4.2 : 2.6, f.v + dt * (f.n ? 9 : 5));
        const d = Math.min(f.v * dt, rx - STUCK);
        rx -= d;
        turnBy(d, BIG);
        behind(0.4, f.up);
        girl.poseName = 'hold';
        pushing.walks = true;
        if (rx > STUCK + 0.001) return;
        f.n++;
        squash = 1;
        sfx.bonk(1, f.n > 1 ? 0.7 : 1);
        sfx.thud(f.n > 1 ? 1 : 0.6);
        for (const dz of [-1.2, 1.2])
          S.confetti(
            ox + LINES.fronts.x + 0.4,
            1.1,
            oz + DOOR + dz,
            ['#efe6d4', '#d9c9a8'],
            f.n > 1 ? 12 : 6,
            undefined,
            2
          );
        f.g0 = [girl.x, girl.z];
        phase(f.n > 1 ? 'sit' : 'back');
        return;
      }
      if (f.ph === 'back') {
        // it bounces off, and she steps back with it
        const x = STUCK + 1.5 * ease(f.t / 0.6);
        turnBy(rx - x, BIG);
        rx = x;
        behind(0.4, f.up);
        girl.poseName = f.t < 0.6 ? 'duw' : null;
        if (f.t > 1.3) {
          f.v = 0;
          phase('run');
        }
        return;
      }
      if (f.ph === 'sit') {
        // plop, on her bottom; and up again
        const k = Math.min(1, f.t / 0.35);
        girl.x = f.g0[0] + 0.7 * k;
        girl.z = f.g0[1];
        girl.lift = f.t < 0.35 ? Math.sin(k * Math.PI) * 0.35 : 0;
        girl.poseName = f.t < 1.7 ? 'sit' : null;
        if (f.t - dt < 0.35 && f.t >= 0.35) {
          sfx.thud(0.5);
          sfx.giggle();
        }
        if (f.t > 2.3) {
          phase('bottle');
          bottle.visible = true;
          sfx.chime();
        }
        return;
      }
      const over = [rx + 0.6, 2 * BIG * size + 1.15, wayZ(rx) + 1.1 * size + 0.15];
      if (f.ph === 'bottle') {
        // out of her pocket, up past her face, and over the roll
        const k = ease(f.t / 1.6),
          px = girl.x - ox - 0.1,
          pz = girl.z - oz + 0.15;
        bottle.position.set(lerp(px, over[0], ease((f.t - 0.7) / 0.9)), lerp(0.5, over[1], k), lerp(pz, over[2], k));
        girl.poseName = f.t > 0.8 ? 'wijs' : null;
        if (f.t > 1.7) phase('wait');
        return;
      }
      if (f.ph === 'wait') {
        f.drops ??= 0;
        bottle.position.set(
          over[0],
          lerp(bottle.position.y, over[1], Math.min(1, dt * 5)) + Math.sin(time * 4) * 0.004,
          lerp(bottle.position.z, over[2], Math.min(1, dt * 5))
        );
        girl.poseName = 'wijs';
        // (it twinkles)
        if (Math.floor(f.t / 0.7) !== Math.floor((f.t - dt) / 0.7))
          S.confetti(ox + bottle.position.x, bottle.position.y, oz + bottle.position.z, ['#ee5f97', '#ffe9a8'], 4, S.starGeo, 1.2);
        // (nobody has to know: after a while it drips by itself)
        if (f.t > (f.drops ? 2.6 : 8)) pour();
        return;
      }
      if (f.ph === 'drop') {
        const fall = ease((f.t - 0.22) / 0.3),
          top = 2 * BIG * size;
        drop.visible = f.t > 0.2 && fall < 1;
        drop.position.set(over[0] - 0.4, lerp(over[1] - 0.25, top, fall), over[2] + 0.02);
        if (fall < 1) return;
        f.drops++;
        size = SIZES[f.drops];
        squash = -1.3;
        sfx.pop();
        S.confetti(ox + rx, BIG * size + 0.4, oz + wayZ(rx) + 0.4, ['#ee5f97', '#fbc3d6', WHITE], 16, S.starGeo, 2.4);
        if (f.drops < 3) return phase('wait');
        sfx.chime();
        phase('catch');
        f.g0 = [girl.x, girl.z];
        return;
      }
      if (f.ph === 'catch') {
        // small enough: into her arms
        bottle.position.y += dt * 0.6;
        bottle.scale.setScalar(Math.max(0.01, 1 - f.t / 0.6));
        girl.poseName = 'hold';
        const k = ease((f.t - 0.6) / 0.6);
        if (k > 0) carry(k);
        if (f.t < 1.35) return;
        bottle.visible = false;
        film = null;
        S.stopPlay();
        girl.hopV = 2;
        sfx.giggle();
        fair.go('small');
        seen = fair.at();
      }
    }
  };
  /** in her arms, across her; `k` under 1: on its way there from where it lies */
  const V = new THREE.Vector3();
  const carry = k => {
    const h = S.hand();
    V.set(h.x - ox, h.y + 0.06, h.z - oz + (girl.view === 'back' ? -0.12 : 0.14));
    if (k < 1) {
      V.x = lerp(rx, V.x, k);
      V.z = lerp(wayZ(rx), V.z, k);
      V.y = lerp(BIG * SMALL, V.y, k) + Math.sin(k * Math.PI) * 0.7;
    }
    roll.position.copy(V);
    roll.rotation.set(0, (Math.PI / 2) * k, 0.18 * k * (girl.view === 'side' ? girl.face : 1));
    roll.scale.setScalar(SMALL);
    spin.scale.set(BIG, BIG, 1);
  };
  const tapRoll = () => (fair.at() === 'asked' ? rollUp() : fair.at() === 'paper' ? toDoor() : 'on');
  S.tap(roll, tapRoll, 'rol');

  // the row of fronts stands before the lens on both sides of the stage door: a tap on it is for what lies behind, so through the door
  S.groundTap(x => {
    const F = LINES.fronts.x,
      inShop = girl.x - ox > F;
    if (Math.abs(x - ox - F) > 0.35 || !fair.gate('stage') || S.where() !== 'regenboog') return false;
    if (girl.z - oz > LINES.wall.z - 1 || Math.abs(girl.x - ox - F) > 9) return false;
    S.walkThen(ox + F + (inShop ? -1.3 : 1.3), oz + DOOR, () => {}, 0.5);
    return true;
  });

  /* ---------------- as the story says ---------------- */
  let seen = '',
    carried = false,
    time = 0,
    flop = 0,
    near = 0;
  const sync = () => {
    if (ride || film) S.stopPlay();
    seen = fair.at();
    film = ride = home = then = null;
    horse.x = ox + HOME[0];
    horse.z = oz + HOME[1];
    horse.lift = 0;
    horse.face = 1;
    call = 1.5;
    calls = 0;
    curl = curled = played = squash = near = 0;
    size = 1;
    rx = X0;
    wet = pool = was = null;
    bottle.visible = drop.visible = false;
    bottle.scale.setScalar(1);
    for (const l of loose) l?.clear();
    relay();
    made = kept.length;
    starred = kept.filter(p => p[3] === 2).length;
  };

  return {
    step({ dt, time: now }) {
      time = now;
      const at = fair.at(),
        here = S.where() === 'regenboog';
      if (at !== seen) {
        // (simply one step on, by somebody else: her prints stay where they lie)
        if (!film && !ride && seen && fair.STEPS.indexOf(at) === fair.STEPS.indexOf(seen) + 1) seen = at;
        else sync();
      }
      if (saved() !== kept) relay();
      const x = girl.x - ox,
        z = girl.z - oz,
        inShop = here && x > LINES.fronts.x && z < LINES.wall.z;
      if (then && !S.playing()) {
        const f = then;
        then = null;
        f();
      }
      squash *= Math.exp(-dt * 7);
      shut.visible = !film?.drops && film?.ph !== 'drop';
      open.visible = !shut.visible;
      bottle.scale.setScalar(film?.ph === 'wait' ? 1 + 0.08 * Math.sin(time * 6) : bottle.scale.x);
      bottle.rotation.z = lerp(
        bottle.rotation.z,
        film?.ph === 'drop' ? 2.1 : film?.ph === 'wait' ? 0.25 + Math.sin(time * 3) * 0.12 : 0,
        Math.min(1, dt * 12)
      );

      if (here && !ride && (!S.playing() || S.playing() === pushing) && fair.gate('stage')) walk();
      // the tins glug as long as she has clean shoes
      tins.forEach(
        (g, i) => (g.rotation.z = !wet && at === 'asked' ? Math.max(0, Math.sin(time * 2.4 - i * 0.7)) * 0.09 : 0)
      );

      /* the edge of the sheet */
      sheet.visible = !fair.past('paper');
      if (at === 'asked') {
        if (inShop && (made || ride) && !film) played += dt;
        if (film?.ph !== 'rollup') {
          if (enough() && (curled || !S.playing() || ride)) {
            const was0 = curled;
            curled += dt;
            if (!was0) sfx.page();
            // (it rolls in a little, flops back, and further every time)
            const top = Math.min(1.9, 0.55 + curled * 0.03);
            flop = 0.55 + 0.45 * Math.sin(curled * 2.2);
            const k = top * flop * Math.min(1, curled / 0.8);
            turnBy(k - curl, thick(k));
            curl = k;
          } else curl = 0;
          layRoll(edge(), SZ, 0, thick(curl));
        }
      }
      sheet.scale.x = Math.max(0.001, (WIDE - curl) / WIDE);
      for (const l of onSheet) l?.upTo(fair.past('paper') ? -99 : edge());

      /* the big roll */
      if (at === 'paper') {
        let rock = 0;
        if (!film) {
          // (it rocks towards the door)
          near += dt;
          rock = Math.max(0, Math.sin(time * 2.6)) * Math.min(0.42, 0.16 + near * 0.01);
        }
        if (film?.ph !== 'catch') {
          layRoll(rx - rock, wayZ(rx - rock), wayYaw(rx - rock), BIG);
          if (rock) spin.rotation.z = rock / BIG;
        }
      }
      const held = at === 'small' && here && !fair.parts.rollTaken;
      if (held) {
        if (!S.playing()) girl.poseName = 'hold';
        carry(1);
      } else if (carried && girl.poseName === 'hold') girl.poseName = null;
      carried = held;
      roll.visible = held || at === 'paper' || (at === 'asked' && curl > 0.02);

      /* the horse */
      if (home) {
        home.t += dt / (0.5 * home.n);
        const k = Math.min(1, home.t);
        horse.x = lerp(home.from[0], home.to[0], k);
        horse.z = lerp(home.from[1], home.to[1], k);
        horse.lift = Math.abs(Math.sin(k * Math.PI * home.n)) * 0.55;
        if (k >= 1) landed();
      } else if (inShop && at === 'asked' && !ridden && !S.playing() && (call -= dt) < 0) {
        // (it shows what it does: a hop aside, a star; and back, a star. Then a rest)
        call = ++calls % 2 ? 0.35 : 2.6;
        goTo(calls % 2 ? BESIDE : HOME, true);
        sfx.boing();
      }
    },
    toys: {
      werkplaats: {
        state: () => ({
          prints: fair.prints().length,
          made,
          starred,
          played: Math.round(played),
          dips,
          stamps,
          wet: wet?.cols || null,
          curl: +curl.toFixed(2),
          ready: ready(),
          riding: !!ride,
          film: film?.ph || null,
          drops: film?.drops || 0,
          size: +size.toFixed(2),
          roll: [roll.position.x, roll.position.y, roll.position.z].map(v => +v.toFixed(2)),
          horse: [+(horse.x - ox).toFixed(2), +(horse.z - oz).toFixed(2)]
        }),
        rollUp,
        toDoor,
        pour
      }
    },
    spots: { vel: [SX, 0, SZ], rol: [X0, BIG, SZ] },
    // the whole workshop in one calm picture, from the stage door to the horse
    shots: [
      {
        name: 'werkplaats',
        zone: [LINES.fronts.x, -2, 26, 27.5],
        pad: 0,
        ax: SX - 1,
        az: SZ + 0.2,
        fx: 0.35,
        fz: 0.25,
        lag: 0.8,
        span: 13,
        tall: 9.5,
        rise: 0.6,
        riseTall: 0.7,
        dof: 0.3,
        range: 4
      }
    ]
  };
}
