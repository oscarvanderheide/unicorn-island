// The pogo stick in the fair's workshop (what it does and where it goes: fair-workshop.js). Folded card, for she stands on it and rides it: a striped pole, a bar with two
// purple grips, a plank for her feet, a spring that is pushed in and comes out again, and for a foot a wooden stamp. What it stamps is on the stamp's front, and that and
// its sole are the colour it prints in.
//   by itself    it stands with its bar half towards us, so that one sees what it is
//   under her    the bar turns, one grip to us and one away: the near end ends in her near hand, at the height of that hand (`grip`), and nothing goes past her face
import { THREE, card, circlePts, facet, paper, whiteEdge, lerp } from './kit.js';
import { stampPts } from './paperworks.js';

export const STEP = 0.74, // how high she stands on it
  GIVE = 0.17, // and how far the spring gives
  NEAR = 0.17; // so far before the pole she is: right at the near grip's end
const BLOCK = 0.25, // the stamp's top
  BAR = 1.34, // the bar, when nobody has it
  REST = 0.5, // the bar's turn, standing by itself; and under her
  RIDE = Math.PI / 2,
  SHAPES = [2, 3, 5, 6, 7],
  WOOD = '#dcb27c',
  TEAL = '#3fa79f',
  RED = '#d9584f',
  CREAM = '#fbf0e0',
  PLUM = '#8a5fc4',
  BRASS = '#eebc4e';

export function pogoStick(S, foot, dye) {
  const [ox, oz] = S.at([0, 0]),
    g = new THREE.Group(),
    base = new THREE.Group(),
    upper = new THREE.Group(),
    neck = new THREE.Group(), // the bar, with the pole under it: as high as her hands are
    M = (to, geo, mat, y = 0) => {
      const m = new THREE.Mesh(facet(geo), mat);
      m.position.y = y;
      m.castShadow = m.receiveShadow = true;
      to.add(m);
      return m;
    },
    drum = (r0, r1, h, n = 8) => new THREE.CylinderGeometry(r0, r1, h, n).rotateY(Math.PI / n);
  g.userData.live = g.userData.walkIn = g.userData.tapWhenVisible = true;
  g.add(base, upper);
  upper.add(neck);

  /* the stamp: its sole, the block, and on the front what it stamps */
  const sole = M(base, drum(0.31, 0.31, 0.06), paper(dye), 0.03);
  M(base, drum(0.22, 0.29, BLOCK - 0.06), paper(WOOD), (BLOCK + 0.06) / 2);
  M(base, drum(0.13, 0.15, 0.05), paper(TEAL), BLOCK + 0.02);
  const plate = new THREE.Group();
  plate.position.set(0, 0.155, 0.25);
  plate.rotation.x = -0.33;
  plate.add(card(circlePts(0.105, 5, 20), 0.02, paper(CREAM), whiteEdge));
  const shapes = SHAPES.map(k => {
    const m = card(stampPts(k, k === 7 ? 0.074 : 0.08).map(([x, y]) => [x, -y]), 0.02, paper(dye));
    m.position.z = 0.018;
    plate.add(m);
    return m;
  });
  base.add(plate);

  /* the spring: one flat-sided strip, round and round, and the rod in it */
  const LOW = BLOCK + 0.03,
    HIGH = STEP - 0.07,
    TURNS = 4.5;
  class Coil extends THREE.Curve {
    getPoint(t, to = new THREE.Vector3()) {
      const a = t * TURNS * Math.PI * 2;
      return to.set(Math.cos(a) * 0.125, t * (HIGH - LOW), Math.sin(a) * 0.125);
    }
  }
  const spring = M(g, new THREE.TubeGeometry(new Coil(), Math.round(TURNS * 10), 0.024, 4), paper(BRASS), LOW);
  M(base, drum(0.04, 0.04, 0.3, 6), paper('#a9793f'), BLOCK + 0.15);

  /* the step, the pole with its stripes, the bar and the grips */
  // (the plank does not turn with the bar: it lies the way she stands, before the pole and behind it)
  const plank = new THREE.Group();
  M(plank, drum(0.43, 0.43, 0.05).scale(1, 1, 0.47), paper(TEAL), STEP - 0.037);
  M(plank, drum(0.39, 0.39, 0.012).scale(1, 1, 0.42), paper('#8fd0c6'), STEP - 0.006);
  M(plank, drum(0.1, 0.13, 0.06), paper(RED), STEP - 0.09);
  g.add(plank);
  const BITS = 7,
    bit = 0.09;
  for (let i = 0; i < BITS; i++) M(neck, drum(0.045, 0.045, bit), paper(i % 2 ? CREAM : RED), -bit * (i + 0.5));
  // (what is left between the stripes and the step)
  M(upper, drum(0.044, 0.044, 0.2), paper(RED), STEP + 0.08);
  const across = (r, long, col, x) => {
    const m = M(neck, drum(r, r, long).rotateZ(Math.PI / 2), paper(col));
    m.position.x = x;
  };
  M(neck, drum(0.062, 0.062, 0.1), paper(TEAL), 0);
  across(0.032, 0.34, TEAL, 0);
  for (const s of [-1, 1]) across(0.05, 0.13, PLUM, s * 0.105);
  S.root.add(g);

  const solid = S.solid({ x: 0, z: -400, r: 0.27 });
  let push = 0, // how far the spring is in, 0 .. 1
    hop = 0,
    turn = REST,
    bar = BAR;
  const f = {
    g,
    x: 0,
    z: 0,
    lift: 0,
    face: 1,
    hopV: 0,
    onTap: null,
    /** what it stamps, and in which colour */
    become(kind, col) {
      shapes.forEach((m, i) => {
        m.visible = SHAPES[i] === kind;
        m.material = [paper(col), paper(col)];
      });
      sole.material = paper(col);
    },
    /** under her: { grip: how high over the step her hand is, down: how far the spring should be in, 0 .. 1 } */
    ridden: null,
    step(dt, hidden) {
      const r = f.ridden;
      push = lerp(push, r ? r.down : 0, 1 - Math.exp(-dt * (r ? 24 : 9)));
      turn = lerp(turn, r ? RIDE : REST, 1 - Math.exp(-dt * 11));
      bar = lerp(bar, r ? STEP + r.grip : BAR, 1 - Math.exp(-dt * 14));
      f.hopV -= 14 * dt;
      hop = Math.max(0, hop + f.hopV * dt);
      if (!hop) f.hopV = 0;
      f.place();
      g.visible = !hidden;
      // (standing by itself it is in her way, as whatever stands there; not when she is there already)
      const at = !r && !f.lift && Math.hypot(S.girl.x - f.x, S.girl.z - f.z) > 0.5;
      if (at !== (solid.z > -300) || (at && Math.hypot(solid.x - f.x + ox, solid.z - f.z + oz) > 0.01)) solid.move(at ? f.x - ox : 0, at ? f.z - oz : -400);
    },
    place() {
      g.position.set(f.x - ox, f.lift + hop, f.z - oz);
      upper.position.y = plank.position.y = -push * GIVE;
      upper.rotation.y = -turn;
      neck.position.y = bar;
      spring.scale.y = 1 - (push * GIVE) / (HIGH - LOW);
    },
    /** it lands by itself */
    thump() {
      push = 0.9;
    },
    /** how far she goes down with it */
    get sunk() {
      return push * GIVE;
    }
  };
  f.become(foot, dye);
  S.tap(g, () => f.onTap?.(), 'pogo');
  return f;
}
