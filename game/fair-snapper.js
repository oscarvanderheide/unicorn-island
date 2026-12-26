// The paper cutter in the fair's workshop: a wooden snapper. The paper comes down from a giant roll on the barn's back wall, runs through its open mouth and lies
// on the floor as her sheet.
//   a jump     a tap on the red cushion on its nose, and only there: she jumps onto it, down goes the jaw, SNAP, and the paper is through. It throws her off again
//   a tickle   a tap anywhere else on him, or on the paper in his mouth: he shuts his eye, giggles, shakes, and out come some snippets. Nothing is cut
//   the paper  nothing hangs there at first, only a bare tube on the wall. The roll she takes from the rack flies up onto it (`load`), grows as wide as the
//              sheet, and the paper comes down from it into his mouth (`through()`), and from there out over the floor
//   the cut    the first snap cuts the sheet loose (`cut()`). Whenever she likes: with one print on it, or full of stars
//   and then   every next snap cuts a chain out of the end that hangs in its mouth: hearts, stars, fishes, each time another. It sways down and lies there
//              a moment
// It never moves from its place, and nothing depends on who jumps first. `call`: it snaps at the air by itself, when the sheet is ready for it.
import { THREE, slab, card, paper, whiteEdge } from './kit.js';
import { LINES } from './fair.js';

const GREEN = '#7fb58a',
  DARK = '#5f9670',
  WHITE = '#fbf8f0',
  RED = '#d9584f';
const OPEN = 0.17, // how far its mouth stands open
  LIP = 0.4, // the height of its mouth line
  LONG = 6.25, // from the hinge to the cushion's middle
  THICK = 0.44;
const lerp = (a, b, k) => a + (b - a) * k,
  ease = k => ((k = Math.max(0, Math.min(1, k))), k * k * (3 - 2 * k));

/** x0, x1: the paper's left and right side; z0: where the sheet on the floor begins; ready(): she may jump; busy(): not now */
export function snapper(S, { x0, x1, z0, free }) {
  const { girl, sfx, root } = S,
    [ox, oz] = S.at([0, 0]),
    HX = x1 + 0.35,
    Z = z0 - 0.3,
    NOSE = HX - LONG;
  const it = new THREE.Group();
  it.userData.live = it.userData.walkIn = it.userData.tapWhenVisible = true;
  root.add(it);

  /* ---------------- the lower jaw, and the back of its head ---------------- */
  const low = card(
    [
      [-6.62, 0.1],
      [-6.45, -LIP],
      [0.95, -LIP],
      [1.08, 0.1],
      [0.98, 0.52],
      [0.5, 0.62],
      [0.1, 0.2],
      [-0.35, 0],
      [-6.5, 0]
    ],
    THICK - 0.06,
    paper(DARK),
    whiteEdge
  );
  low.position.set(HX, LIP, Z);
  it.add(low);

  /* ---------------- the upper jaw: the lever, and the blade ---------------- */
  const jaw = new THREE.Group();
  jaw.position.set(HX, LIP, Z);
  it.add(jaw);
  jaw.add(
    card(
      [
        [0.55, 0.1],
        [0.72, 0.5],
        [0.6, 0.86],
        [0.3, 1.12],
        [-0.1, 1.2],
        [-0.52, 1.08],
        [-0.85, 0.74],
        [-1.5, 0.54],
        [-3.4, 0.44],
        [-5.1, 0.42],
        [-5.5, 0.46],
        [-6.5, 0.48],
        [-6.82, 0.3],
        [-6.8, 0.1],
        [-6.6, 0.02],
        [-0.4, 0.02]
      ],
      THICK,
      paper(GREEN),
      whiteEdge
    )
  );
  // (its teeth, the blade: zigzag, and so is what it cuts)
  const TEETH = 22,
    teeth = [];
  for (let i = 0; i <= TEETH * 2; i++) teeth.push([lerp(-6.55, -0.55, i / (TEETH * 2)), i % 2 ? -0.2 : 0]);
  const blade = card([...teeth, [-0.55, 0.12], [-6.55, 0.12]], THICK + 0.05, paper(WHITE), whiteEdge);
  jaw.add(blade);
  const disc = (r, n = 14) => Array.from({ length: n }, (_, i) => [Math.cos((i / n) * Math.PI * 2) * r, Math.sin((i / n) * Math.PI * 2) * r]);
  const on = (pts, col, x, y, up) => {
    const m = card(pts, 0.03, paper(col), up > 1 ? paper(col) : whiteEdge);
    m.position.set(x, y, THICK / 2 + 0.02 * up);
    jaw.add(m);
    return m;
  };
  on(disc(0.27), WHITE, -0.12, 0.8, 1);
  const pupil = on(disc(0.12), '#33262e', -0.2, 0.8, 2);
  // (its eye shuts as it bites)
  const lid = on(
    [
      [-0.3, 0],
      [-0.26, 0.2],
      [0, 0.32],
      [0.26, 0.2],
      [0.3, 0]
    ],
    DARK,
    -0.12,
    0.8,
    2.6
  );
  on(disc(0.06, 10), DARK, -6.6, 0.34, 1);
  on(disc(0.13, 12), '#e9a0a0', -1, 0.34, 1);
  // where she jumps: a red cushion on its nose
  const cushion = new THREE.Group();
  cushion.position.set(-LONG, 0.47, 0);
  const flat = r => disc(r, 16).map(([x, z]) => [x * 1.15, z]);
  // (good and thick: it is all a finger has to hit)
  cushion.add(slab(flat(0.56), 0.17, 0.17, paper(RED), whiteEdge), slab(flat(0.46), 0.32, 0.15, paper('#e8786e'), whiteEdge));
  jaw.add(cushion);
  // (a finger's room round it, not to be seen: up and to the left, over the bare floor. Not over the paper, nor over the rest of him)
  const room = new THREE.Mesh(
    new THREE.ShapeGeometry(new THREE.Shape([[-0.95, -0.04], [0.62, -0.04], [0.62, 0.24], [-0.1, 0.3], [-0.1, 0.72], [-0.95, 0.72]].map(p => new THREE.Vector2(...p)))),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false })
  );
  room.position.z = THICK / 2 + 0.03;
  cushion.add(room);
  const TOP = 0.47 + 0.32;

  /* ---------------- the giant roll on the back wall, and the paper that comes down from it ---------------- */
  const R = 0.85,
    ZR = LINES.barn.z + 1.25,
    YR = 3.55,
    WIDE = x1 - x0;
  const store = new THREE.Mesh(new THREE.CylinderGeometry(R, R, WIDE, 32), [paper(WHITE), paper('#e6dcc6'), paper('#e6dcc6')]);
  const strip = col => paper(col, { side: THREE.DoubleSide });
  store.rotation.z = Math.PI / 2;
  store.position.set((x0 + x1) / 2, YR, ZR);
  store.castShadow = store.receiveShadow = true;
  const spin = new THREE.Group(),
    // (one like it: the next roll, on its way up there)
    fly = store.clone(),
    tube = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, WIDE, 18), paper('#b98f62'));
  tube.rotation.z = Math.PI / 2;
  tube.position.copy(store.position);
  tube.castShadow = true;
  fly.visible = false;
  spin.userData.live = spin.userData.walkIn = spin.userData.tapWhenVisible = true;
  spin.add(store, tube, fly);
  for (const [x, s] of [[x0, -1], [x1, 1]]) {
    // (a red disc at each end, and the arm on the wall it hangs in)
    const end = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.2, R + 0.2, 0.14, 28), paper('#e8798f'));
    end.rotation.z = Math.PI / 2;
    end.position.set(x + s * 0.08, YR, ZR);
    end.castShadow = true;
    const arm = card([[-0.14, -0.14], [ZR - LINES.barn.z, -0.14], [ZR - LINES.barn.z, 0.5], [0.14, 0.14], [-0.14, 0.14]], 0.12, paper('#8a5a3c'), whiteEdge);
    arm.rotation.y = Math.PI / 2;
    arm.position.set(x + s * 0.24, YR, ZR);
    spin.add(end, arm);
  }
  root.add(spin);
  /** paper from the roll through its mouth: a strip that follows `line` ([z, y]) */
  const hang = line => {
    const g = new THREE.BufferGeometry(),
      pos = [],
      uv = [],
      idx = [];
    line.forEach(([z, y], i) => {
      pos.push(x0, y, z, x1, y, z);
      uv.push(0, i * 0.4, WIDE, i * 0.4);
      if (i) idx.push(i * 2 - 2, i * 2, i * 2 - 1, i * 2 - 1, i * 2, i * 2 + 1);
    });
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, strip(WHITE));
    m.castShadow = m.receiveShadow = true;
    m.userData.live = m.userData.walkIn = m.userData.tapWhenVisible = true;
    root.add(m);
    return m;
  };
  const [zTop, zLow] = [ZR + R, Z - THICK / 2],
    off = [
      // (it hangs through a little)
      ...Array.from({ length: 14 }, (_, i) => {
        const u = i / 14;
        return [lerp(zTop, zLow, u) - Math.sin(u * Math.PI) * 0.25, lerp(YR, LIP + 0.03, u)];
      }),
      [zLow, LIP + 0.03],
      [Z + THICK / 2, LIP + 0.03]
    ],
    whole = hang([...off, [z0 - 0.02, LIP * 0.5], [z0 + 0.1, 0.045]]),
    end = hang([...off, [Z + THICK / 2 + 0.1, LIP - 0.05]]);

  let bare = true, // no paper on the wall
    down = 0, // how far it has come down (0 .. 1: through his mouth)
    flight = null; // { t, from, col, then }
  const strips = [whole, end].map(m => [m, m.geometry.index.count / 6]),
    dressed = col => {
      store.material = [paper(col), store.material[1], store.material[2]];
      whole.material = end.material = strip(col);
    };
  const stepPaper = dt => {
    if (flight) {
      // up from the rack in a bow, turning lengthwise, and out to its full width as it comes to its hooks
      const q = flight,
        k = Math.min(1, (q.t += dt / 0.95)),
        e = ease(k),
        wide = ease((k - 0.45) / 0.55);
      fly.visible = true;
      fly.position.set(lerp(q.from[0], store.position.x, e), lerp(q.from[1], YR, e) + Math.sin(k * Math.PI) * 0.9, lerp(q.from[2], ZR, e) + Math.sin(k * Math.PI) * 1.3);
      fly.rotation.set(0, (1 - ease(k * 1.5)) * (Math.PI / 2), Math.PI / 2);
      fly.scale.set(lerp(0.4, 1.01, wide), lerp(0.07, 1, wide), lerp(0.4, 1.01, wide));
      if (k < 1) return;
      flight = null;
      fly.visible = false;
      dressed(q.col);
      sfx.thud(0.6);
      bounce = 1;
      if (bare) down = 0;
      bare = false;
      q.then();
    } else if (!bare && down < 1) {
      if (!down) sfx.page();
      down = Math.min(1, down + dt / 0.45);
    }
  };

  /* ---------------- the chains it cuts ---------------- */
  const COLS = ['#ee8fb0', '#8fc3e0', '#f2c65c', '#a98bd8', '#8fcf7a'];
  const heart = r =>
    Array.from({ length: 24 }, (_, i) => {
      const a = (i / 24) * Math.PI * 2;
      return [(r * 16 * Math.sin(a) ** 3) / 15, (r * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))) / 15];
    });
  const star = r => Array.from({ length: 10 }, (_, i) => [Math.sin((i * Math.PI) / 5) * r * (i % 2 ? 0.52 : 1.1), Math.cos((i * Math.PI) / 5) * r * (i % 2 ? 0.52 : 1.1)]);
  const fish = r =>
    [
      [-1.1, 0],
      [-0.6, 0.5],
      [0, 0.62],
      [0.5, 0.34],
      [0.75, 0.12],
      [1.1, 0.52],
      [1.1, -0.52],
      [0.75, -0.12],
      [0.5, -0.34],
      [0, -0.62],
      [-0.6, -0.5]
    ].map(([x, y]) => [x * r, y * r]);
  const chains = [heart, star, fish].map((shape, k) => {
    const g = new THREE.Group(),
      N = 8;
    for (let i = 0; i < N; i++) {
      const m = card(shape(0.33), 0.03, paper(COLS[(i + k) % COLS.length]), whiteEdge);
      m.position.set((i - (N - 1) / 2) * 0.62, 0, (i % 2) * 0.012);
      g.add(m);
    }
    const string = card([[-2.3, 0.02], [2.3, 0.02], [2.3, 0.09], [-2.3, 0.09]], 0.02, paper(WHITE), whiteEdge);
    string.position.z = -0.03;
    g.add(string);
    g.userData.live = g.userData.walkIn = true;
    g.visible = false;
    root.add(g);
    return g;
  });
  let chain = null, // { g, t }
    snips = 0;
  const cutChain = () => {
    if (chain) chain.g.visible = false;
    chain = { g: chains[snips++ % chains.length], t: 0 };
    chain.g.visible = true;
  };

  /* ---------------- the jump ---------------- */
  S.wall((NOSE - 0.4 + HX + 1) / 2, Z, (HX + 1.4 - NOSE) / 2, THICK / 2 - 0.02);
  // (nor under the paper that hangs there)
  S.wall((x0 + x1) / 2, (LINES.barn.z + zLow) / 2, WIDE / 2 + 0.3, (zLow - LINES.barn.z) / 2);
  let open = OPEN,
    cut = false,
    call = 0, // how long it has been calling
    called = false,
    bounce = 0,
    jumps = 0;
  const nose = () => [HX - Math.cos(open) * LONG + Math.sin(open) * TOP, LIP + Math.sin(open) * LONG + Math.cos(open) * TOP];
  const snap = () => {
    sfx.thud(0.8);
    sfx.bonk(1, 0.6);
    // (nothing in his mouth yet: he bites the air)
    if (bare || down < 1) return void jumps++;
    sfx.page();
    const bits = [WHITE, '#efe6d4', WHITE];
    for (let i = 0; i < 4; i++) S.confetti(ox + lerp(x0, x1, (i + 0.5) / 4), LIP + 0.25, oz + z0, bits, 7, undefined, 2);
    if (cut) cutChain();
    cut = true;
    jumps++;
  };
  const start = () => {
    if (S.playing()) return;
    const from = [girl.x, girl.z];
    let t = 0,
      ph = 'crouch',
      v = 0;
    const next = p => {
      ph = p;
      t = 0;
    };
    const on = () => {
      const [x, y] = nose();
      girl.x = ox + x;
      girl.z = oz + Z + 0.03;
      girl.lift = y - 0.02;
    };
    S.play({
      touch: () => true,
      step(dt) {
        t += dt;
        girl.view = 'side';
        girl.face = 1;
        if (ph === 'crouch') {
          if (t < 0.12) return;
          sfx.boing();
          next('up');
        } else if (ph === 'up') {
          const k = Math.min(1, t / 0.62),
            [x, y] = nose();
          girl.poseName = 'sprong';
          girl.x = lerp(from[0], ox + x, ease(k));
          girl.z = lerp(from[1], oz + Z + 0.03, ease(k));
          girl.lift = y * ease(k * 1.15) + Math.sin(k * Math.PI) * 0.75;
          if (k < 1) return;
          girl.poseName = null;
          bounce = 1;
          v = 0;
          next('down');
        } else if (ph === 'down') {
          // (down with her on it, slowly at first)
          v += dt * 3.4;
          open = Math.max(0, open - v * dt);
          on();
          if (open > 0) return;
          snap();
          next('shut');
        } else if (ph === 'shut') {
          on();
          if (t < 0.5) return;
          sfx.boing();
          next('off');
        } else {
          // (it opens, and off she goes)
          const k = Math.min(1, t / 0.6);
          open = OPEN * ease(k * 2.2);
          const [x, y] = nose();
          girl.poseName = 'sprong';
          girl.x = lerp(ox + x, ox + NOSE + 0.35, k);
          girl.z = lerp(oz + Z, oz + z0 + 1.05, ease(k));
          girl.lift = Math.max(0, y * (1 - k * k) + Math.sin(k * Math.PI) * 0.45);
          if (k < 1) return;
          girl.lift = 0;
          girl.poseName = null;
          S.stopPlay();
        }
      }
    });
  };
  const jump = () => {
    if (!it.visible || !free(jump)) return;
    S.walkThen(ox + NOSE + 0.1, oz + z0 + 0.55, () => free(null) && start(), 0.6);
  };
  let tickled = 0; // (runs from 1 to 0)
  const tickle = () => {
    if (!it.visible || tickled > 0.4) return;
    tickled = 1;
    sfx.giggle();
  };
  for (const g of [it, spin, whole, end]) S.tap(g, tickle, 'happer');
  // (after him: what is tapped last counts for the cushion)
  S.tap(cushion, jump, 'rodeknop');
  // (only the finger itself, no near miss: a tap on the sheet or the floor close by is for the sheet or the floor)
  for (const g of [it, spin, whole, end, cushion]) g.userData.exact = true;
  cushion.userData.mobileTarget = true;

  return {
    jump,
    cut: () => cut,
    /** what cuts: the only part of it that answers from the pogo stick too */
    parts: [cushion],
    /** the giant roll, and what hangs from it, is of this paper */
    paper(col) {
      dressed(col);
      flight = null;
      fly.visible = bare = false;
      down = 1;
    },
    /** nothing on the wall but the tube */
    empty() {
      flight = null;
      fly.visible = false;
      bare = true;
      down = 0;
    },
    /** a roll flies up from `from` (the set's measure); `then`: it hangs there */
    load(col, from, then) {
      fly.material = [paper(col), store.material[1], store.material[2]];
      flight = { t: 0, from, col, then };
    },
    /** the paper has come down and through his mouth */
    through: () => !bare && down >= 1,
    /** a new sheet hangs in its mouth (or not: done) */
    reset(done) {
      cut = !!done;
      open = OPEN;
      call = 0;
      if (chain) chain.g.visible = false;
      chain = null;
    },
    state: () => ({ cut, jumps, tickled: tickled > 0, open: +open.toFixed(3), calling: called, nose: nose().map(v => +v.toFixed(2)).concat(Z) }),
    /** calling: the sheet is ready for it. lying: the sheet is there. unseen: not from the white street */
    step(dt, time, calling, lying, unseen) {
      it.visible = spin.visible = !unseen;
      stepPaper(dt);
      store.visible = !bare;
      whole.visible = !unseen && !bare && lying && !cut;
      end.visible = !unseen && !bare && !(lying && !cut);
      for (const [m, n] of strips) m.geometry.setDrawRange(0, Math.ceil(down * n) * 6);
      const riding = S.playing() && girl.lift > 0.3 && Math.abs(girl.z - oz - Z) < 0.2;
      called = calling;
      if (!S.playing()) {
        // it breathes; and calls: wide open, and a small snap at the air, twice, then a rest
        let to = OPEN + Math.sin(time * 1.6) * 0.006;
        if (calling) {
          call += dt;
          const k = call % 3.4;
          if (k < 0.45) to = OPEN + 0.05 * ease(k / 0.45);
          else if (k < 0.58) to = OPEN * 0.45;
          else if (k < 0.8) to = OPEN + 0.04;
          else if (k < 0.93) to = OPEN * 0.45;
          for (const s of [0.56, 0.91])
            if (k >= s && k - dt < s) {
              sfx.thud(0.3);
              bounce = 1;
            }
        } else call = 0;
        open += (to - open) * Math.min(1, dt * 26);
      }
      bounce *= Math.exp(-dt * 5);
      const q = Math.sin(time * 22) * bounce * 0.25;
      cushion.scale.set(1 - q * 0.3, 1 + q - (riding ? 0.25 : 0), 1 - q * 0.3);
      if (tickled > 0) {
        const was = tickled;
        tickled = Math.max(0, tickled - dt / 1.1);
        if (was > 0.45 && tickled <= 0.45) {
          sfx.pop();
          S.confetti(ox + HX - 1.3, LIP + 0.35, oz + Z + 0.4, ['#ee8fb0', '#8fc3e0', '#f2c65c'], 6, undefined, 1.6);
        }
      }
      // (tickled he opens wider, never further shut: it must not look like a bite)
      const shake = Math.sin(Math.min(1, tickled * 1.6) * Math.PI * 0.5) * (tickled > 0 ? 1 : 0);
      jaw.rotation.z = -open - shake * (0.05 + 0.025 * Math.sin(time * 34));
      lid.visible = tickled > 0.3 || open < 0.05 || (time * 0.23) % 1 < 0.03;
      pupil.position.x = calling ? -0.22 : -0.2 + Math.sin(time * 0.5) * 0.03;
      if (chain) {
        const g = chain.g,
          t = (chain.t += dt),
          k = Math.min(1, t / 1.7);
        g.position.set((x0 + x1) / 2 - 0.2 + Math.sin(t * 3.2) * 0.35 * (1 - k), lerp(1.5, 0.07, k * k) + Math.sin(Math.min(1, t / 0.5) * Math.PI) * 0.5, lerp(z0, z0 + 1.6, k));
        g.rotation.set(-1.45 * ease(k), 0, Math.sin(t * 3.2 + 1) * 0.14 * (1 - k));
        g.scale.setScalar(t < 0.3 ? 0.3 + (t / 0.3) * 0.7 : Math.max(0.01, 1 - Math.max(0, t - 5) / 0.5));
        if (t > 5.45) {
          g.visible = false;
          chain = null;
        }
      }
    }
  };
}
