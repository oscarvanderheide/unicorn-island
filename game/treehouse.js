// The treehouse in the big oak at the forest's east end (Oscar: "make the treehouse"). A real paper oak, thick brown trunk
// and a wide crown; up in it a deck of planks with a railing, a little hut with a red roof and a pennant, a brass
// telescope on its tripod, and a rope ladder hanging down to the ground.
//   the ladder     she climbs it herself (Oscar: "i want to climb manually by holding up"): walking into its foot, or a tap on
//                  it, and she takes hold; holding up (the stick, an arrow, a finger above her) climbs rung by rung, holding
//                  down climbs down, letting go she just hangs there; down at the foot, down again and she lets go. At the
//                  top she goes in through the hut's door: up there is a room (set-boomhut.js; Oscar: "i want to go inside a
//                  room when entering the treehouse, like when entering a house"), with the telescope, a hammock, the hatch
//                  back down and a door out to the zipline. Out of the hatch she is on the ladder at the top again
//   the zipline    (Oscar: "the zipline back to starting island would be fun") a cable from a post at the deck's corner, over
//                  the forest and the water, to a post in the village. Out of the room's zipline door she takes hold of its
//                  hand-bar and whizzes down it, the camera wide and following, the unicorn flying after; she drops onto a
//                  soft mat in the village. The bar slides back up by itself. (Up on the deck a tap was a push, and a push
//                  sent her down the ladder: she never got to the bar. Oscar: "i cannot seem to reach the zipline")
import { THREE, paper, card, facet } from './kit.js';
import { standCard } from './cardfield.js';
import { E, U, piece, ink } from './cut.js';
import { ACORN } from './forest-jokes.js';

const m3 = (geo, col, o) => {
  const m = new THREE.Mesh(geo, paper(col, o));
  m.castShadow = m.receiveShadow = true;
  return m;
};

/** a leafy lump of paper: one piece cut round a few overlapping ovals ([x, y, r], a little flatter than round) */
const lumps = (g, col, list, lift = 1) => piece(g, col, U(...list.map(([x, y, r]) => E(x, y, r, r * 0.8))), lift);
/** the big oak's crown cut from paper: a deep, round cloud of leaves in four greens, the lightest on top where the sun is.
 *  520 x 330; the hut stands in front of its lower middle */
const OAK_CROWN = {
  w: 520,
  h: 330,
  draw(g) {
    lumps(g, '#5f8a52', [
      [70, 236, 50],
      [124, 176, 70],
      [210, 128, 86],
      [306, 122, 86],
      [392, 168, 72],
      [452, 232, 50],
      [166, 250, 62],
      [260, 240, 72],
      [356, 252, 62],
      [104, 280, 34],
      [416, 280, 34],
      [260, 290, 40]
    ]);
    lumps(g, '#6f9a5e', [
      [130, 196, 54],
      [206, 132, 66],
      [304, 126, 64],
      [384, 190, 52],
      [256, 206, 60]
    ]);
    lumps(g, '#7fa676', [
      [176, 112, 46],
      [258, 86, 52],
      [340, 116, 42],
      [110, 214, 28],
      [410, 210, 26]
    ]);
    lumps(
      g,
      '#93b77e',
      [
        [236, 70, 30],
        [166, 120, 20],
        [316, 98, 22]
      ],
      0.6
    );
    for (const [x, y, rx] of [
      [150, 170, 26],
      [238, 118, 30],
      [330, 140, 26],
      [400, 196, 20],
      [226, 236, 24]
    ])
      ink(g, 'rgba(255,255,235,.15)', E(x, y, rx, rx * 0.3, -0.2));
  }
};

/** the squirrel's hollow in the oak's trunk, on the flat side left of the ladder, its lip of bark with the acorns behind it,
 *  and under it a bough that broke off long ago: its doorstep (forest-jokes.js cheeks). `gy`: the ground there */
function squirrelHollow(add, gy) {
  const STEP = 0.95,
    MID = STEP + 0.27,
    oval = (rx, ry, from = 0, to = 1, n = 16) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const a = (from + ((to - from) * i) / n) * Math.PI * 2;
        return [Math.cos(a) * rx, Math.sin(a) * ry];
      });
  // (the trunk has six flat sides; this one looks to the south-west, where the camera is)
  const r = (0.6 - (0.26 * (gy + MID)) / 4.1) * Math.cos(Math.PI / 6) + 0.012,
    hole = new THREE.Group();
  hole.rotation.order = 'YXZ';
  hole.rotation.set(-0.055, -Math.PI / 6, 0);
  add(hole, -r / 2, gy + MID, -0.15 + r * Math.cos(Math.PI / 6));
  const rim = card(oval(0.19, 0.235), 0.02, paper('#a97f56')),
    dark = card(oval(0.135, 0.18), 0.02, paper('#3a2a26')),
    lip = card([...oval(0.19, 0.235, 0.54, 0.96), [0.08, -0.1], [0, -0.125], [-0.09, -0.095]], 0.02, paper('#b98d62'));
  dark.position.z = 0.012;
  lip.position.z = 0.055;
  for (const m of [rim, dark, lip]) m.castShadow = false;
  hole.add(rim, dark, lip);
  // what it has put by: more of them show over the lip with every load
  const store = [
    [-0.055, -0.15, 0.3],
    [0.05, -0.155, -0.25],
    [0.0, -0.075, 0.08]
  ].map(([px, py, turn], i) => {
    const m = standCard(ACORN, 0.16);
    m.position.set(px, py, 0.034 - (i === 2 ? 0.006 : 0));
    m.rotation.z = turn;
    m.castShadow = false;
    m.visible = false;
    hole.add(m);
    return m;
  });
  // the bough: thick, short, its end worn round and pale, with a sprig of leaves
  const stub = m3(facet(new THREE.CylinderGeometry(0.075, 0.12, 0.8, 6)), '#7a5a3e');
  stub.rotation.z = Math.PI / 2 - 0.06;
  add(stub, -0.74, gy + STEP - 0.085, 0.0);
  const end = m3(new THREE.CylinderGeometry(0.056, 0.056, 0.02, 10), '#e2c79a');
  end.rotation.z = Math.PI / 2 - 0.06;
  add(end, -1.145, gy + STEP - 0.061, 0.0);
  for (const [px, py, a, col] of [
    [-1.03, -0.13, -2.2, '#6f9a5e'],
    [-0.95, -0.15, -1.2, '#86ad6e']
  ]) {
    const leaf = card(
      [
        [0, -0.015],
        [0.07, -0.055],
        [0.16, -0.04],
        [0.2, 0],
        [0.16, 0.04],
        [0.07, 0.055],
        [0, 0.015]
      ],
      0.01,
      paper(col),
      paper('#efe6d4')
    );
    leaf.rotation.z = a;
    add(leaf, px, gy + STEP + py + 0.03, 0.1);
  }
  return {
    hole,
    stub,
    // (in the oak's measure: where it climbs, where it sits, where the acorns go in; the heights are from the grass)
    bark: [-0.47, 0.32],
    step: [-0.72, 0.22, STEP],
    into: [-r / 2, 0.29, MID],
    show: n => store.forEach((m, i) => (m.visible = i < n))
  };
}

export function treehouse(S, x, z) {
  const { girl, sfx } = S,
    g = new THREE.Group();
  g.position.set(x, 0, z);
  S.root.add(g);
  const add = (m, px, py, pz, to = g) => {
    m.position.set(px, py, pz);
    to.add(m);
    return m;
  };
  const DECK = 4.0,
    DW = 2.4,
    DD = 1.9,
    UP = DECK - 2.6; // (Oscar: "the treehouse can even be higher")
  // the oak: a thick trunk that narrows and two branches, folded card with few sides; its crown a paper card behind and above
  // the hut, turned to the camera (Oscar, 2026-12-01: "make everything but the world itself paper style")
  const trunk = add(
    m3(facet(new THREE.CylinderGeometry(0.34, 0.6, DECK + 0.1, 6)), '#8d6a48'),
    0,
    (DECK + 0.1) / 2,
    -0.15
  );
  add(m3(facet(new THREE.CylinderGeometry(0.26, 0.34, 1.9, 6)), '#8d6a48'), 0, DECK + 1.0, -0.45);
  for (const s of [-1, 1]) {
    const b = m3(facet(new THREE.CylinderGeometry(0.08, 0.15, 1.5, 5)), '#7a5a3e');
    b.rotation.z = s * 0.95;
    add(b, s * 0.75, DECK + 1.1, -0.55);
  }
  // (it stands well behind the hut, whose roof reaches back to 1.05 behind the trunk, and turns only a little: turning all
  // the way, its wide ends swung forward through the roof and the deck)
  const crown = new THREE.Group();
  crown.userData.live = true;
  add(crown, 0, DECK + 0.55, -1.45);
  crown.add(standCard(OAK_CROWN, 3.3));
  // the deck: planks on two beams, a railing round three sides (open where the ladder comes up)
  for (let i = 0; i < 7; i++)
    add(
      m3(new THREE.BoxGeometry(DW, 0.07, DD / 7 - 0.02), i % 2 ? '#c79a66' : '#d2a774'),
      0,
      DECK,
      -DD / 2 + ((i + 0.5) * DD) / 7
    );
  for (const s of [-1, 1]) add(m3(new THREE.BoxGeometry(0.12, 0.14, DD), '#8d6a48'), s * (DW / 2 - 0.2), DECK - 0.1, 0);
  for (const s of [-1, 1]) {
    const b = m3(new THREE.BoxGeometry(0.07, 1.5, 0.07), '#7a5a3e');
    b.rotation.x = -s * 0.0;
    b.rotation.z = s * 0.55;
    add(b, s * 0.62, DECK - 0.65, -0.15);
  } // two struts down to the trunk
  const post = (px, pz) => add(m3(new THREE.BoxGeometry(0.06, 0.5, 0.06), '#b9875a'), px, DECK + 0.25, pz);
  for (const px of [-DW / 2 + 0.05, -DW / 4, DW / 4, DW / 2 - 0.05]) post(px, DD / 2 - 0.04);
  for (const pz of [-DD / 2 + 0.1, 0, DD / 2 - 0.04]) {
    post(-DW / 2 + 0.05, pz);
    post(DW / 2 - 0.05, pz);
  }
  for (const [w, px] of [
    [DW / 2 - 0.38, -DW / 2 + 0.05 + (DW / 2 - 0.38) / 2],
    [DW / 2 - 0.38, DW / 2 - 0.05 - (DW / 2 - 0.38) / 2]
  ])
    add(m3(new THREE.BoxGeometry(w, 0.05, 0.05), '#b9875a'), px, DECK + 0.48, DD / 2 - 0.04); // the front rail, open in the middle
  for (const s of [-1, 1])
    add(m3(new THREE.BoxGeometry(0.05, 0.05, DD), '#b9875a'), s * (DW / 2 - 0.05), DECK + 0.48, 0);
  // the hut on the deck: the room she goes into (set-boomhut.js), and it looks like it from outside: the same warm planks, a
  // window in a dark wooden frame, the door the ladder comes up to, a doorway on the side to the zipline, a red roof, a pennant
  const hut = new THREE.Group();
  hut.position.set(-0.1, DECK, -0.4);
  g.add(hut);
  add(m3(new THREE.BoxGeometry(1.6, 1.15, 1.0), '#c99a68'), 0, 0.58, 0, hut);
  for (let k = 0; k < 7; k++)
    add(m3(new THREE.BoxGeometry(0.02, 1.13, 1.02), '#a97a4e'), -0.7 + k * 0.233, 0.58, 0, hut); // the planks, standing
  {
    const roof = m3(new THREE.ConeGeometry(1.25, 0.7, 4), '#d9706c');
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1, 1, 0.72);
    add(roof, 0, 1.5, 0, hut);
  }
  add(m3(new THREE.BoxGeometry(0.42, 0.72, 0.03), '#3d3430'), 0.12, 0.37, 0.51, hut);
  add(m3(new THREE.BoxGeometry(0.5, 0.06, 0.05), '#8d6a48'), 0.12, 0.76, 0.52, hut); // the door
  for (const s2 of [-1, 1])
    add(m3(new THREE.BoxGeometry(0.05, 0.76, 0.05), '#8d6a48'), 0.12 + s2 * 0.23, 0.38, 0.52, hut);
  add(m3(new THREE.BoxGeometry(0.38, 0.32, 0.03), '#bfe3ea'), -0.48, 0.66, 0.51, hut);
  add(m3(new THREE.BoxGeometry(0.46, 0.4, 0.02), '#8d6a48'), -0.48, 0.66, 0.5, hut); // the window
  add(m3(new THREE.BoxGeometry(0.03, 0.7, 0.4), '#3d3430'), 0.81, 0.36, 0.1, hut); // the doorway on the side, towards the zipline's post
  add(m3(new THREE.CylinderGeometry(0.015, 0.015, 0.7, 5), '#7a5a3e'), 0.05, 2.05, 0, hut);
  const flag = card(
    [
      [0, 0],
      [0.36, -0.09],
      [0, -0.18]
    ],
    0.01,
    paper('#f2c65c', { side: THREE.DoubleSide })
  );
  add(flag, 0.06, 2.37, 0, hut);
  flag.userData.live = true;
  // the rope ladder: two ropes and wooden rungs, from the deck's open front down to the grass; it sways while she climbs
  const ladder = new THREE.Group();
  ladder.position.set(0, DECK, DD / 2 + 0.02);
  ladder.userData.live = true;
  g.add(ladder);
  for (const s of [-1, 1])
    add(m3(new THREE.CylinderGeometry(0.015, 0.015, DECK, 5), '#d8c9a8'), s * 0.2, -DECK / 2, 0, ladder);
  const RUNGS = Math.round(DECK / 0.33);
  for (let i = 0; i < RUNGS; i++)
    add(
      m3(new THREE.BoxGeometry(0.46, 0.04, 0.05), '#a97a4e'),
      0,
      -DECK + 0.25 + (i * (DECK - 0.35)) / (RUNGS - 1),
      0,
      ladder
    );
  // (a tap a finger's width beside the thin ropes landed on the trunk or the grass, and walked her off: the ladder is
  // tapped in a wider band, unseen, and the trunk behind it means the same)
  {
    const hit = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, DECK, 0.3),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false })
    );
    hit.position.y = -DECK / 2;
    ladder.add(hit);
  }
  const hollow = squirrelHollow(add, S.heightAt(...S.at([x, z + 0.8])) ?? 0);
  S.solid({ x, z: z - 0.15, r: 0.62 });
  const [wx, wz] = S.at([x, z]),
    foot = [wx, wz + DD / 2 + 0.45],
    top = [wx - 0.2, wz + 0.45],
    onLadder = wz + DD / 2 + 0.14; // (climbing she is just in front of the ladder, not behind it)
  let wantUp = -9,
    upFor = 0,
    autoT = 0,
    auto = 0,
    mode = null,
    t = 0,
    climbs = 0,
    sway = 0,
    rides = 0,
    back = -1,
    h = 0,
    rung = 0;
  /* the zipline: from a post at the deck's front right corner to the village's post (set-dorp.js gives where it stands) */
  const ZT = 5.6,
    uni = S.uni;
  let end = null,
    A = null,
    B = null,
    at = null,
    pEnd = 0.987,
    u0 = null,
    g0 = null;
  add(m3(new THREE.CylinderGeometry(0.05, 0.06, 2.2, 6), '#7a5a3e'), DW / 2 - 0.15, DECK + 1.1, DD / 2 - 0.1); // the cable's post on the deck
  const bar = new THREE.Group();
  bar.visible = false;
  S.root.add(bar); // (in the world's measure once the cable is laid: see lay)
  {
    const wheel = m3(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 12), '#e0b453');
    wheel.rotation.x = Math.PI / 2;
    bar.add(wheel);
    for (const s of [-1, 1]) {
      const r = m3(new THREE.CylinderGeometry(0.012, 0.012, 0.67, 4), '#d8c9a8');
      r.position.set(s * 0.13, -0.31, 0);
      r.rotation.z = s * 0.4;
      bar.add(r);
    } // (from the wheel down to the grip's ends: they used to splay out and stop in the air)
    {
      const cap = m3(new THREE.BoxGeometry(0.2, 0.1, 0.09), '#c9973e');
      cap.position.y = 0.03;
      bar.add(cap);
      const pin = m3(new THREE.CylinderGeometry(0.02, 0.02, 0.14, 6), '#7a5a3e');
      pin.rotation.x = Math.PI / 2;
      pin.position.y = -0.02;
      bar.add(pin);
    } // the trolley's housing over the wheel, the ropes hung from its pin
    const grip = m3(new THREE.CylinderGeometry(0.035, 0.035, 0.55, 8), '#d9706c');
    grip.rotation.z = Math.PI / 2;
    grip.position.y = -0.62;
    bar.add(grip);
  }
  /** the cable: laid once the village (built after this island when the game starts here) has said where its post is */
  const lay = () => {
    end = S.shared.zipEnd;
    if (!end) return;
    A = new THREE.Vector3(...[S.at([x + DW / 2 - 0.15, z + DD / 2 - 0.1])].map(([ax, az]) => [ax, DECK + 2.15, az])[0]);
    B = new THREE.Vector3(end.top[0], end.top[2], end.top[1]);
    at = p => {
      const v = A.clone().lerp(B, p);
      v.y -= 0.9 * Math.sin(Math.PI * p);
      return v;
    };
    // where she lets go: right over the mat, which lies before the village's post
    let best = 9;
    for (let i = 0; i <= 400; i++) {
      const v = at(i / 400),
        d = Math.hypot(v.x - end.at[0], v.z - end.at[1]);
      if (d < best) {
        best = d;
        pEnd = Math.min(0.987, i / 400);
      }
    }
    const curve = new THREE.CatmullRomCurve3(Array.from({ length: 25 }, (_, i) => at(i / 24)));
    const cable = new THREE.Mesh(new THREE.TubeGeometry(curve, 80, 0.018, 5), paper('#5a4e66'));
    cable.castShadow = true;
    S.world(cable);
    S.world(bar);
    bar.visible = true;
    barTo(0.012);
  };
  const barTo = p => {
    bar.position.copy(at(p));
  };
  const climbShot = () => ({ ly: 1.4 + h * 0.75 }); // climbing: the same low shot as at the oak's foot (set-bos.js 'eik'), only lifted as she goes up
  const ZIP = { span: 15, tall: 10, rise: 0.4, riseTall: 0.55, dof: 0.35, range: 4, fx: 1, fz: 1, lag: 1 }; // climbing: from the grass, looking up the ladder past her to the deck
  const toy = {
    look: [wx, wz + 0.9],
    shot: null,
    rate: 0.9,
    step(dt, inp) {
      t += dt;
      if (mode === 'grab') {
        // to the corner, and up on her toes to the bar
        const u = Math.min(1, t / 0.55),
          k = u * u * (3 - 2 * u),
          h = at(0.012);
        girl.poseName = 'up';
        girl.view = 'side';
        girl.face = Math.sign(B.x - A.x) || 1;
        const hand = S.hand();
        const dx = hand.x - girl.x,
          dy = hand.y - girl.lift;
        girl.x = top[0] + (h.x - dx - top[0]) * k;
        girl.z = top[1] + (h.z + 0.05 - top[1]) * k;
        girl.lift = (DECK + 0.04) * (1 - k) + (h.y - 0.64 - dy) * k + 0.15 * Math.sin(k * Math.PI);
        toy.look = [girl.x, girl.z];
        if (k >= 1) {
          // Keep the grip independent of the shore and steps passing underneath.
          girl.floatY = girl.y;
          mode = 'zip';
          t = 0;
          rides++;
          sfx.whoosh();
          toy.rate = 1.6;
          toy.shot = { ...ZIP, ly: DECK * 0.75 };
        }
        return;
      }
      if (mode === 'zip') {
        // down the cable: slow at first, then whizzing, a little slower again at the end
        const k = Math.min(1, t / ZT),
          p = 0.012 + (pEnd - 0.012) * k * k * (3 - 2 * k),
          v = at(p);
        barTo(p);
        girl.poseName = 'up';
        {
          const h = S.hand();
          girl.x += v.x - h.x;
          girl.z = v.z + 0.05;
          girl.lift = (girl.lift || 0) + (v.y - 0.64 - h.y);
        } // her hands on the grip (measured: the pose decides where they are)
        girl.view = 'side';
        girl.face = Math.sign(B.x - A.x) || 1;
        girl.lean = Math.sin(t * 3) * 0.06;
        toy.look = [girl.x, girl.z];
        toy.shot.ly = Math.max(0, girl.lift * 0.75);
        if (uni && !uni.away) {
          const u = at(Math.max(0.012, p - 0.05));
          uni.busy = true;
          uni.x = u.x;
          uni.z = u.z + 0.1;
          uni.lift = u.y - 1.6 - uni.y + Math.sin(t * 5) * 0.1;
          uni.face = girl.face;
        }
        if (Math.floor(t * 1.4) !== Math.floor((t - dt) * 1.4)) sfx.swish(1);
        if (k >= 1) {
          mode = 'drop';
          t = 0;
          u0 = uni && !uni.away ? [uni.x, uni.z] : null;
          g0 = [girl.x, girl.z, girl.lift || 0];
        }
        return;
      }
      if (mode === 'drop') {
        // she lets go, onto the mat
        const k = Math.min(1, t / 0.4),
          [mx, mz] = end.at;
        // from where she hung (no jump), down onto the mat right under her
        girl.x = g0[0] + (mx - g0[0]) * k;
        girl.z = g0[1] + (mz - g0[1]) * k;
        girl.lean = 0;
        girl.lift = Math.max(0, g0[2] * (1 - k * k) + Math.sin(k * Math.PI) * 0.15);
        girl.poseName = k < 0.6 ? 'up' : null;
        if (uni && !uni.away && u0) {
          // down beside her, a little before the mat (from where it hung behind her on the cable: no jump)
          uni.x = u0[0] + (mx + 0.95 - u0[0]) * k;
          uni.z = u0[1] + (mz - 0.1 - u0[1]) * k;
          uni.lift = Math.max(0, uni.lift * (1 - k));
        }
        if (k >= 1) {
          mode = null;
          girl.floatY = undefined;
          girl.lift = 0;
          girl.poseName = null;
          girl.view = 'front';
          sfx.thud();
          S.coins.reward('tokkel', girl.x, girl.y + 1.2, girl.z);
          girl.hopV = 2.4;
          S.confetti(girl.x, girl.y + 0.6, girl.z, ['#f4a6c4', '#f2c65c', '#9ed9cf'], 14, S.starGeo, 2.2);
          if (uni && !uni.away) {
            uni.lift = 0;
            uni.hopV = 3;
          }
          back = 0;
          toy.shot = null;
          S.stopPlay();
        }
        return;
      }
      if (mode === 'ladder') {
        // on the ladder, her back to us: up while she holds up, down while she holds down, still when she lets go; the camera low on the grass, looking up
        let v = -(inp.y || 0) * 1.35;
        const was = h;
        // (tapped: she climbs up by herself, until held down or sideways)
        // (a quick tap pushes sideways for a moment too, when it lands beside her: the tap that set her climbing must not stop it)
        // a tap above her while she hangs there (a short push up, not a hold): she climbs on up by herself
        if (inp.y < 0) upFor += dt;
        else {
          if (upFor > 0 && upFor < 0.4 && !inp.x) auto = 1;
          upFor = 0;
        }
        if (auto) {
          autoT += dt;
          if (v < 0 || (inp.x && autoT > 0.4)) auto = 0;
          else v = 1.35;
        } else autoT = 0;
        h = Math.max(0, Math.min(DECK, h + v * dt));
        toy.shot = climbShot();
        girl.view = 'back';
        girl.x = foot[0];
        girl.z = onLadder;
        girl.lift = h;
        if (v) {
          rung += Math.abs(h - was);
          girl.poseName = Math.floor(rung / 0.3) % 2 ? 'up' : 'hold';
          sway = 0.03;
          if (Math.floor(rung / 0.3) !== Math.floor((rung - Math.abs(h - was)) / 0.3)) sfx.click();
        }
        if (h <= 0 && v < 0 && t > 0.3) {
          mode = null;
          girl.lift = 0;
          girl.poseName = null;
          girl.view = 'front';
          girl.z = foot[1];
          S.stopPlay();
          return;
        } // at the foot, down again: off
        if (
          h <= 0 &&
          !auto &&
          ((inp.x && !(inp.y < 0)) || inp.act) &&
          t > 0.3
        ) /* (a tap up the ladder, a little to one side, is up, not off) */ {
          mode = null;
          girl.lift = 0;
          girl.poseName = null;
          girl.z = foot[1];
          S.stopPlay();
          return;
        }
        if (h >= DECK) {
          auto = 0;
          mode = 'in';
          t = 0;
          climbs++;
          sfx.hop();
          toy.look = null;
          toy.shot = null;
          S.through('boomhut');
        }
        return;
      } // at the top: in through the hut's door, into the room up there (set-boomhut.js)
      if (mode === 'in') {
        if (t > 0.22) {
          mode = null;
          S.stopPlay();
        }
      } // (held up there until the cut at .15 s has put her in the room; the camera already looks at her, so it cuts straight to the room's own shot)
    }
  };
  /** out of the room by its hatch: she is on the ladder at the top, and climbs down holding down */
  const onTop = () => {
    auto = 0;
    mode = 'ladder';
    h = DECK - 0.05;
    rung = 0;
    t = 0.3;
    toy.shot = climbShot();
    toy.look = null;
    toy.rate = 1.6;
    S.play(toy);
    girl.view = 'back';
    girl.x = foot[0];
    girl.z = onLadder;
    girl.lift = h;
  };
  /** out of the room by its zipline door: at the deck's corner she takes hold of the bar, and away she goes */
  const onZip = () => {
    if (!A) {
      onTop();
      return;
    }
    back = -1;
    barTo(0.012);
    mode = 'grab';
    t = 0;
    toy.shot = { ...ZIP, ly: DECK * 0.75 };
    toy.rate = 0.9;
    toy.look = [top[0], top[1]];
    S.play(toy);
    sfx.hop();
    girl.x = top[0];
    girl.z = top[1];
    girl.lift = DECK + 0.04;
  }; // (the camera starts with her up on the deck, already wide: she is in the picture from the start)
  S.door('boomhut', [x - 0.3, z - 0.45, x - 0.05, z - 0.2], [x, z + DD / 2 + 0.45], [0, 1], false, onTop); // (the doors' own spots are in the trunk, where she never walks: she only comes out of them)
  S.door('tokkel', [x + 0.05, z - 0.45, x + 0.3, z - 0.2], [x, z + DD / 2 + 0.45], [0, 1], false, onZip);
  const begin = () => {
    if (S.playing() || mode) return;
    auto = performance.now() - wantUp < 4000 ? 1 : 0;
    wantUp = -9;
    upFor = 0;
    mode = 'ladder';
    h = 0;
    rung = 0;
    t = 0;
    toy.shot = climbShot();
    toy.look = null;
    toy.rate = 1.2;
    S.play(toy);
    girl.view = 'back';
    sfx.hop();
  };
  // a tap on the ladder or the hut: she goes to its foot and climbs up by herself (Oscar, 2026-12-01: a tap used to leave her
  // at the foot waiting for "up", and a second tap let go of it and walked her off). Already on it: up she goes from there
  const climb = () => {
    if (mode === 'ladder') {
      auto = 1;
      return;
    }
    if (S.playing() || mode) return;
    wantUp = performance.now();
    S.walkThen(foot[0], foot[1], begin, 1.0);
  }; // (whichever takes hold first, the walk's end or walking into the foot, she then goes on up)
  S.tap(
    bar,
    () => {
      if (!mode) climb();
    },
    'zipline'
  );
  S.tap(ladder, climb, 'ladder');
  S.tap(hut, climb);
  S.tap(trunk, climb); // (from the grass, everything up there means: up the ladder)
  return {
    toy,
    hollow,
    state: () => ({ mode, climbs, rides, h, back, auto }),
    step({ dt, time }) {
      if (!A && !end) lay();
      {
        const [cx, cz] = S.camAt();
        crown.rotation.y = Math.max(-0.25, Math.min(0.25, Math.atan2(cx - wx, cz - wz + 1.45) * 0.85));
      }
      // walking into the foot of the ladder she takes hold of it, as a tap on it does
      if (!mode && !S.playing() && Math.hypot(girl.x - foot[0], girl.z - foot[1]) < 0.6) {
        const p = S.pushing();
        if (p[1] < -0.6) begin();
      }
      if (back >= 0) {
        back += dt;
        const k = Math.min(1, back / 3.5);
        barTo(pEnd - (pEnd - 0.012) * k * k * (3 - 2 * k));
        if (k >= 1) back = -1;
      } // the bar slides back up by itself
      // (the ladder only ever swings back, away from her: forward, its foot went through her)
      sway = Math.max(0, sway - dt * 0.1);
      ladder.rotation.x = Math.abs(Math.sin(time * 4)) * sway;
      flag.rotation.y = Math.sin(time * 2.2) * 0.35;
    }
  };
}
