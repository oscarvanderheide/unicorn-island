// The workshop behind the fronts (docs/islands/regenboog-fair-plan.md, steps 8 to 12). Here she makes the paper, with her own feet:
//   the paper      none lies ready: a bare floor, an empty crocodile, and six coloured rolls in the rack that peep out by turns. The one she taps flies up onto
//                  the wall, and runs through his mouth and out over the floor as her sheet
//   the paint      eight buckets on the shelves (fair-barn.js): the one she taps pours itself out into the one big puddle on the floor (fair-puddles.js), and that
//                  has its colour from then on. She walks through, and it is on her shoes. Nothing mixes
//   her prints     wet shoes leave prints on the boards, on the big white sheet, and later out on the square, in the
//                  colour of the puddle
//   the pogo stick its foot is a stamp. It stands at the sheet's near corner, in the picture from the first step on, and hops to the next spot and back, a
//                  stamp under it each time: that is what it does. Once, soon after she has come in, a bucket pours, and it goes through the puddle, over the paper, onto
//                  the heart and over the paper again. A tap: she rides it, and every hop stamps where it lands, all in the one colour that is on its foot: orange, until
//                  it lands in the puddle, and then that colour. A finger steers; a tap on it and she is off, and it hops back to its place by itself
//   the shapes     five blocks on the floor (fair-stamps.js): the one it lands on is what it stamps from then on
//   the glitter    fair-glitter.js: heaps of it, to walk and hop through. It sticks to the paper. Only for pretty: it is on the roll and on the parcels too
//   the snapper    fair-snapper.js. A jump on its nose cuts the sheet off the store roll, whenever she likes
//   the sheet      with five stamps on it (or after a minute of printing without them) the snapper calls; cut loose, its far edge curls up and rocks. A tap on that: she pushes, and it
//                  rolls up. Walking or hopping over it does nothing: whoever is still playing is left to play
//   the big roll   taller than she is. A tap, or walking up against it: she rolls it to the door, up against it, and once
//                  more, harder. It is far longer than the door is wide. She plops down on her bottom. The picture turns to the door for it. Then the potion's button at the top blinks
//   the potion     a tap on its button (or on the bottle over the roll): a drop, and the roll slowly shrinks a size. After three it hops into her arms, her
//                  prints large on it. Nothing else starts it
// The barn round it, and what stands along its walls: fair-barn.js.
// How things stand follows from fair.at() (the plan, "The seam"): `sync` puts everything right after a reload or a jump.
import { THREE, slab, card, ribbon, paper, whiteEdge } from './kit.js';
import { E, C, S as SM, U, P, piece, ink } from './cut.js';
import { partCard } from './cardfield.js';
import { STORY } from './story.js';
import { SPOTS, LINES, PAPERS, BARNDOOR, ARCH } from './fair.js';
import { drawPrints, printPath, stampPts, SPARKS, SAMPLE } from './paperworks.js';
import { snapper } from './fair-snapper.js';
import { barn } from './fair-barn.js';
import { puddles, PUDDLE } from './fair-puddles.js';
import { stamps as blocks } from './fair-stamps.js';
import { glitterJar, GLITS } from './fair-glitter.js';

const WIDE = 6, // the sheet, in steps
  DEEP = 4,
  [SX, SZ] = SPOTS.sheet,
  X0 = SX - WIDE / 2,
  X1 = SX + WIDE / 2,
  Z0 = SZ - DEEP / 2,
  Z1 = SZ + DEEP / 2,
  WHITE = '#fbf8f0';
const YELLOW = '#f2d86b',
  BLUE = '#8fc3e0',
  RED = '#e98f8f',
  ORANGE = '#f2a35e';
const SHOE = 0.2, // how large a print is
  STAR = 0.34,
  GAP = 0.42,
  BIG = 0.84, // the big roll's half thickness: a good deal taller than she is
  SMALL = 0.175, // what is left of its length after three drops, and it has grown a little slimmer too: 0.7 long and 0.12 thick, the same as in the fairy's arms
  SIZES = [1, 0.66, 0.38, SMALL],
  SLIM = [1, 0.96, 0.9, 0.8],
  SHRINKS = 1.5, // a drop on it, and in so many seconds it is a size smaller
  LONG = DEEP / 2; // from its middle to its end
// the workshop's door stands a little aslant: OUT is the way into the barn from it. The roll comes at it broadside, as it rolls: longer than the hole and nearly as high
const OUT = [Math.sin(BARNDOOR.turn), Math.cos(BARNDOOR.turn)],
  YAW = BARNDOOR.turn - Math.PI / 2,
  JAM = [BARNDOOR.x + OUT[0] * (BIG + 0.3), BARNDOOR.z + OUT[1] * (BIG + 0.3)], // the roll's middle, when it is up against the door
  RUNUP = 1.1;
const ease = k => ((k = Math.max(0, Math.min(1, k))), k * k * (3 - 2 * k)),
  lerp = (a, b, k) => a + (b - a) * k,
  clamp01 = k => Math.max(0, Math.min(1, k));
const starPts = (r, n = 5) =>
  Array.from({ length: n * 2 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / n,
      q = i % 2 ? r * 0.5 : r;
    return [Math.cos(a) * q, Math.sin(a) * q];
  });

/** the pogo stick: two grips, two pegs for her feet, a fat spring, and for a foot a big stamp, with what it stamps on it (`foot`: stampPts), in the colour `dye` it prints in. Frame 1: the spring pushed in */
const pogoOn = (foot, dye) => ({
  w: 150,
  h: 276,
  size: 1.66,
  frames: 2,
  thing: true,
  draw(g, f) {
    const d = f ? 26 : 0,
      peg = 142 + d,
      cx = 75;
    // (the spring, between the pegs and the stamp: one wire, round and round)
    piece(g, '#b9862a', C(cx, peg, cx, 214, 4));
    for (let i = 0; i < 5; i++) {
      const y = peg + 10 + ((208 - peg - 10) * (i + 0.5)) / 5;
      piece(g, i % 2 ? '#dba22f' : '#f2c65c', C(cx - 21, y + 4, cx + 21, y - 4, 5), 0.6);
    }
    piece(g, '#3fa79f', C(cx - 42, peg, cx + 42, peg, 7));
    piece(g, '#d9584f', C(cx, 44 + d, cx, peg, 8));
    for (let i = 0; i < 4; i++) ink(g, '#fbf0e0', P([[cx - 8, 66 + d + i * 19], [cx + 8, 59 + d + i * 19], [cx + 8, 67 + d + i * 19], [cx - 8, 74 + d + i * 19]]));
    piece(g, '#3fa79f', C(cx - 32, 42 + d, cx + 32, 42 + d, 6));
    piece(g, '#8a5fc4', U(C(cx - 42, 42 + d, cx - 26, 42 + d, 9), C(cx + 26, 42 + d, cx + 42, 42 + d, 9)));
    // the stamp
    piece(g, '#c9975f', SM([[cx - 27, 212], [cx + 27, 212], [cx + 37, 228], [cx + 38, 254], [cx - 38, 254], [cx - 37, 228]]));
    piece(g, '#e8786e', C(cx - 34, 258, cx + 34, 258, 7));
    piece(g, dye, P(stampPts(foot, 17).map(([x, y]) => [x + cx, y + 234])), 0.4);
  }
});
const HAND = 0.3, // how far before her the stick is
  PEGS = 0.74, // how high she stands on it, and what the spring gives
  GIVE = 0.16,
  HOME = [SX - 3.35, 18.3], // where it stands: at the near corner of the sheet, on her way in
  BESIDE = [SX - 3.5, 17.2], // and where it hops to and back
  POT = [SX - 1.6, 18.25], // the glitter, beside it; right of that the shapes (fair-stamps.js)
  STARRY = 5; // so many stamps on the sheet, and it is ready to be rolled up

export function workshop(S, fair) {
  const { girl, sfx, root } = S,
    [ox, oz] = S.at([0, 0]);
  // the same three stages again, as often as she likes, once the story of the fair is over: paper to wrap everybody in (fair-wrap.js). Not in the save: closed
  // halfway it begins again with the sheet, her prints still on it
  let again = 'asked';
  const LOOP = ['asked', 'paper', 'small'],
    after = () => fair.at() === 'done',
    stage = () => (after() ? again : fair.at()),
    beyond = step => (after() ? LOOP.indexOf(again) >= LOOP.indexOf(step) : fair.past(step)),
    onTo = step => (after() ? (again = step) : fair.go(step));
  /** is there a sheet for her to paint on, or was there? (Prints without a paper: a save from before the choosing) */
  const hasPaper = () => fair.chosen() || beyond('paper') || saved().length > 0;
  let fresh = 1; // how far the sheet has come out over the floor (0 .. 1)
  const hut = barn(
    S,
    fair,
    (col, from) => choose(col, from),
    col => pourPaint(col)
  );

  /* ---------------- the paint ---------------- */
  const wetFloor = puddles(S),
    paintAt = wetFloor.at;
  /** out of a bucket, into the puddle. Whoever stands in it has it on her shoes at once */
  const pourPaint = col => {
    const { x, z } = PUDDLE;
    wetFloor.pour(col);
    if (S.where() !== 'regenboog') return;
    sfx.splash(0.8);
    S.confetti(ox + x + 0.1, 0.15, oz + z, [col, col, '#fff6ee'], 14, undefined, 2.4);
    if (paintAt(girl.x - ox, girl.z - oz) && !S.playing()) sfx.giggle();
  };
  let inHere = 0; // (how long she has been in the workshop)

  /* ---------------- the sheet on the floor ---------------- */
  const sheet = new THREE.Group();
  sheet.userData.live = sheet.userData.walkIn = true;
  sheet.position.x = X0;
  // (two of them: while another colour runs down over it, the new paper lies behind and the old one before it)
  const lying = [0, 1].map(() => {
    const m = slab(
      [
        [0, 0],
        [WIDE, 0],
        [WIDE, DEEP],
        [0, DEEP]
      ],
      0.034,
      0.014,
      paper(WHITE),
      whiteEdge
    );
    m.position.z = Z0;
    sheet.add(m);
    return m;
  });
  const [oldPaper, newPaper] = lying,
    leaf = (m, col) => (m.material = [paper(col), whiteEdge]);
  /** the first `k` (0 .. 1) of it, from the snapper on, is the new paper */
  const across = k => {
    newPaper.visible = k > 0;
    newPaper.scale.z = Math.max(0.001, k);
    oldPaper.visible = k < 1;
    oldPaper.scale.z = Math.max(0.001, 1 - k);
    oldPaper.position.z = Z0 + k * DEEP;
  };
  across(0);
  root.add(sheet);
  // (what is still on the roll, going ahead of the sheet as it comes out)
  const bobbin = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, WIDE, 26), paper(WHITE));
  bobbin.rotation.z = Math.PI / 2;
  bobbin.castShadow = true;
  bobbin.userData.live = bobbin.userData.walkIn = true;
  bobbin.visible = false;
  root.add(bobbin);

  /* ---------------- prints: shoes and stars, on the sheet and off it ---------------- */
  const shapes = {
    shoe: () => {
      const sole = new THREE.Shape(),
        heel = new THREE.Shape();
      sole.absellipse(SHOE * 0.35, 0, SHOE * 0.72, SHOE * 0.46, 0, Math.PI * 2);
      heel.absellipse(-SHOE * 0.8, 0, SHOE * 0.33, SHOE * 0.36, 0, Math.PI * 2);
      return [sole, heel];
    },
    star: () => [new THREE.Shape(starPts(STAR).map(([x, y]) => new THREE.Vector2(x, y)))],
    heart: () => {
      // (upside down here: laid on the floor it has its point towards us)
      const h = new THREE.Shape(),
        q = STAR * 0.78;
      h.moveTo(0, -q * 1.1);
      h.bezierCurveTo(-q * 1.9, q * 0.1, -q * 1.05, q * 1.35, 0, q * 0.45);
      h.bezierCurveTo(q * 1.05, q * 1.35, q * 1.9, q * 0.1, 0, -q * 1.1);
      return [h];
    },
    ...Object.fromEntries([5, 6, 7].map(k => ['stamp' + k, () => [new THREE.Shape(stampPts(k, STAR * 0.98).map(([x, y]) => new THREE.Vector2(x, -y)))]])),
    blot: () => [new THREE.Shape(Array.from({ length: 14 }, (_, i) => new THREE.Vector2(Math.cos(i / 2.228) * (i % 3 ? 0.17 : 0.21), Math.sin(i / 2.228) * (i % 4 ? 0.14 : 0.18))))],
    glitter: () =>
      SPARKS.map(
        ([x, y, l]) => new THREE.Shape(starPts(l * STAR * 0.8, 4).map(([a, b]) => new THREE.Vector2(a + x * STAR * 0.8, b - y * STAR * 0.8)))
      )
  };
  const M = new THREE.Matrix4(),
    Q = new THREE.Quaternion(),
    UP = new THREE.Vector3(0, 1, 0),
    ONE = new THREE.Vector3(1, 1, 1),
    NONE = new THREE.Matrix4().makeScale(0, 0, 0),
    COL = new THREE.Color(),
    ink3 = new THREE.MeshStandardMaterial({ roughness: 0.9 });
  const layer = (shape, max, above = 0) => {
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
        list[i] = { x, z, a, y: 0.042 + above + (n % 12) * 0.0007, shown: true };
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
      /** those for which test(x, z) holds are gone: the sheet comes down over them */
      gone(test) {
        list.forEach((p, i) => {
          if (p.off || !test(p.x, p.z)) return;
          p.off = true;
          m.setMatrixAt(i, NONE);
          m.instanceMatrix.needsUpdate = true;
        });
      },
      clear() {
        n = m.count = list.length = 0;
      }
    };
  };
  // (by kind: a shoe, nothing, a star, a heart, a pinch of glitter, a flower, a moon, a fish)
  const prints3 = () => [layer('shoe', 160), null, layer('star', 60), layer('heart', 60), layer('glitter', 24, 0.012), ...[5, 6, 7].map(k => layer('stamp' + k, 60))];
  const onSheet = prints3(),
    loose = prints3();
  const blots = layer('blot', 60, -0.012); // what the pogo stick has splashed about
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
  /** her own prints as wrapping paper: all over the sheet, none of it left white, her stars and shoes by turns in the colours and the slant she made them
   *  in. What the parcels are wrapped in, and the roll in her arms (`fair.parts.wrapping()`; a list like fair.prints()) */
  const STAMPED = kind => kind > 1 && kind !== 4;
  let laid = null,
    laidFor = null;
  const wrapping = () => {
    const l = saved();
    if (laidFor === l) return laid;
    laidFor = l;
    const stars = l.filter(p => STAMPED(p[3])),
      shoes = l.filter(p => p[3] < 2),
      glit = l.filter(p => p[3] === 4),
      a = stars.length ? stars : shoes,
      b = shoes.length ? shoes : stars;
    if (!a.length && !b.length) return (laid = [...SAMPLE, ...glit]);
    laid = [];
    const COLS = 6,
      ROWS = 4;
    for (let j = 0; j < ROWS; j++)
      for (let i = 0; i < COLS; i++) {
        const k = j * COLS + i,
          from = (i + j) % 2 ? b : a,
          [, , turn, kind, col] = from[(k >> 1) % from.length];
        laid.push([(i + 0.5 + (j % 2 ? 0.22 : -0.22)) / COLS, (j + 0.5 + (i % 2 ? 0.1 : -0.1)) / ROWS, STAMPED(kind) ? turn : turn + k * 1.3, kind, col]);
      }
    // (her glitter over it: the more she shook, the more of it)
    const at24 = laid.slice(0, 24);
    for (let i = 0; i < Math.min(24, glit.length * 3); i++) {
      const [u, v] = at24[(i * 7) % 24];
      laid.push([u + 0.05, v + (i % 2 ? 0.07 : -0.07), i, 4, glit[i % glit.length][4]]);
    }
    return laid;
  };
  // the same as a material, once round the small roll
  const gift = document.createElement('canvas');
  gift.width = gift.height = 512;
  const giftMap = new THREE.CanvasTexture(gift);
  giftMap.wrapS = giftMap.wrapT = THREE.RepeatWrapping;
  giftMap.colorSpace = THREE.SRGBColorSpace;
  giftMap.anisotropy = 4;
  const giftPaper = new THREE.MeshStandardMaterial({ map: giftMap, roughness: 0.93 });
  // the big sheet's paper (fair.sheet): just as she made it, as long as it is hers to make; wrapping paper from the potion on
  const paint = () => {
    const all = wrapping(),
      w = gift.getContext('2d');
    w.fillStyle = fair.paper();
    w.fillRect(0, 0, 512, 512);
    // (nine of them, each as large as fits: from across the square they must still be hers. Over the seam they go on at the other side)
    for (let k = 0; k < 9; k++) {
      const [, , a, kind, col] = all[k % all.length],
        px = ((k % 3) + 0.5) * 171 + ((k / 3) & 1 ? 40 : -20),
        py = (((k / 3) | 0) + 0.5) * 171 + (k % 2 ? 22 : -14);
      for (const dx of [-512, 0, 512]) for (const dy of [-512, 0, 512]) drawPrints(w, [[0, 0, a, kind, col]], px + dx, py + dy, 1, 1, 1450);
    }
    const glit = all.filter(p => p[3] === 4);
    if (glit.length)
      for (let k = 0; k < 9; k++) {
        const px = ((k % 3) + 0.5) * 171 + ((k / 3) & 1 ? -45 : 65),
          py = (((k / 3) | 0) + 0.5) * 171 + (k % 2 ? -50 : 60);
        for (const dx of [-512, 0, 512])
          for (const dy of [-512, 0, 512]) drawPrints(w, [[0, 0, k, 4, glit[k % glit.length][4]]], px + dx, py + dy, 1, 1, 1450);
      }
    giftMap.needsUpdate = true;
    // (nothing made, a jump in the story book: fair.js shows its sample)
    if (!kept.length) return;
    if (beyond('small')) {
      const c = fair.sheet.map.image,
        g = c.getContext('2d');
      g.fillStyle = fair.paper();
      g.fillRect(0, 0, c.width, c.height);
      drawPrints(g, all, 0, 0, c.width, c.height, c.width);
      fair.sheet.map.needsUpdate = true;
      return;
    }
    asMade();
  };
  const asMade = () => {
    const c = fair.sheet.map.image,
      g = c.getContext('2d'),
      k = c.width / WIDE;
    g.fillStyle = fair.paper();
    g.fillRect(0, 0, c.width, c.height);
    for (const [u, v, a, kind, col] of kept) {
      g.save();
      g.translate(u * c.width, v * c.height);
      g.rotate(a);
      g.fillStyle = col;
      g.beginPath();
      if (kind === 2) starPts(STAR * k).forEach(p => g.lineTo(...p));
      else printPath(g, kind, kind ? (STAR * k * (kind === 4 ? 0.8 : 0.78)) / 0.75 : SHOE * k * 1.1);
      g.fill();
      g.restore();
    }
    fair.sheet.map.needsUpdate = true;
  };
  /** (the save keeps 60 of them. Her steps are the first to make room, not her stamps; and so many pinches of glitter are all it needs) */
  const keep = (...ps) => {
    const l = [...saved(), ...ps],
      out = test => l.splice(l.findIndex(test), 1);
    while (l.filter(q => q[3] === 4).length > 16) out(q => q[3] === 4);
    while (l.length > 60) out(l.filter(q => q[3] === 0).length > 24 ? q => q[3] === 0 : () => true);
    fair.prints(l);
    kept = saved();
    paint();
  };
  const spot = (x, z, a, kind, col) => [+((x - X0) / WIDE).toFixed(3), +((z - Z0) / DEEP).toFixed(3), +a.toFixed(2), kind, col],
    onPaper = (x, z) => stage() === 'asked' && fresh >= 1 && x > X0 + 0.1 && x < edge() - 0.05 && z > Z0 + 0.1 && z < Z1 - 0.1;
  /** a print at (x, z), the set's measure: on the sheet it is kept, beside it it only lies there */
  const print = (x, z, a, kind, col) => {
    const on = onPaper(x, z);
    (on ? onSheet : loose)[kind].add(x, z, a, col);
    if (!on) return;
    keep(spot(x, z, a, kind, col));
    made++;
    if (STAMPED(kind)) starred++;
  };

  /* ---------------- the roll: the sheet's far edge, curled up a little, a lot, or altogether ---------------- */
  const roll = new THREE.Group(),
    spin = new THREE.Group();
  roll.userData.live = roll.userData.tapWhenVisible = roll.userData.walkIn = true;
  roll.rotation.order = 'ZYX';
  roll.visible = false;
  roll.add(spin);
  let body, endPaper;
  {
    // (its thickness is 1 here and set by `spin`. The paper goes round it as large as it lay on the floor)
    const geo = new THREE.CylinderGeometry(1, 1, DEEP, 36, 1, true),
      uv = geo.attributes.uv,
      round = 2 * Math.PI * BIG * (3.3 / WIDE);
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * round, uv.getY(i) * 2.2);
    geo.rotateX(Math.PI / 2);
    giftMap.repeat.set(1 / round, 1 / 2.2);
    body = new THREE.Mesh(geo, fair.sheet);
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
    const end = (endPaper = new THREE.MeshStandardMaterial({ map, roughness: 0.9 }));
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
    drops = 0,
    size = 1,
    thin = SLIM[0],
    squash = 0;
  const lies = { x: X0, z: SZ, yaw: 0 }; // where the big roll is, once it is loose
  const loosen = () => Object.assign(lies, { x: X0, z: SZ, yaw: 0 });
  const edge = () => X1 - curl;
  const layRoll = (x, z, yaw, r) => {
    roll.position.set(x, r * size, z);
    roll.rotation.set(0, yaw, 0);
    // (`squash`: against the door it is pressed shorter and fatter; with a drop on it, the other way)
    roll.scale.set(size, size, size * (1 - squash * 0.06));
    spin.scale.set(r * (1 + squash * 0.1), r * (1 + squash * 0.1), 1);
  };
  // (as big as this nobody walks through it)
  const block = S.wall(X0, SZ, -9, -9);

  /* ---------------- the potion ---------------- */
  const bottle = new THREE.Group(),
    shut = partCard({ ...STORY.drankje, draw: g => STORY.drankje.draw(g, 0) }, 1.7, 2.4),
    open = partCard({ ...STORY.drankje, draw: g => STORY.drankje.draw(g, 2) }, 1.7, 2.4);
  shut.position.y = open.position.y = -0.85;
  bottle.userData.live = bottle.userData.tapWhenVisible = bottle.userData.walkIn = true;
  bottle.visible = false;
  bottle.add(shut, open);
  root.add(bottle);
  S.tap(bottle, () => pour(), 'flesje');
  const drop = card(
    [
      [0, 0.32],
      [0.12, 0.06],
      [0.14, -0.08],
      [0, -0.2],
      [-0.14, -0.08],
      [-0.12, 0.06]
    ],
    0.02,
    paper('#ee5f97'),
    whiteEdge
  );
  drop.userData.live = drop.userData.walkIn = true;
  drop.visible = false;
  root.add(drop);

  /* ---------------- her wet shoes ---------------- */
  let wet = null, // { col, n: so many steps yet }
    pool = 0, // (which pouring of the puddle she is in: 0 is none)
    gone = 0,
    side = 1,
    was = null,
    made = 0,
    starred = 0,
    played = 0,
    dips = 0;
  const dip = (p, x, z, v = 1) => {
    wet = { col: p.col, n: 120 };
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
    if (p && p.poured + 1 !== pool) dip(p, x, z);
    pool = p ? p.poured + 1 : 0;
    gone += d;
    if (!wet || !d || gone < GAP * (p ? 0.7 : 1)) return;
    gone = 0;
    if (p) {
      // (wading: it splashes)
      wetFloor.tread(x, z);
      sfx.splash(0.22);
      return;
    }
    side = -side;
    print(x - Math.sin(dir) * 0.12 * side, z + Math.cos(dir) * 0.12 * side, dir, 0, wet.col);
    if (--wet.n <= 0) wet = null;
  };

  /* ---------------- the horse ---------------- */
  const pogo = S.figure('pogo', pogoOn(2, ORANGE));
  let ride = null, // { ph, t, from, air, go }
    ridden = 0,
    stamps = 0,
    call = 1.5,
    calls = 0,
    home = null, // { t, from, to, n: so many hops, star }: it goes somewhere by itself
    way = [], // and where to after that, hop by hop: [x, z, what it stamps there]
    shown = false,
    teach = 0;
  // a bucket pours; through the puddle, over the paper, onto the heart and over the paper again, once, by itself: so it is seen where the paint comes from, that the
  // shapes on the floor are what it stamps, and what comes of it
  const ROUND = [
    [11.7, 16.7, 'hop'],
    [11.1, 14.6, 'dip'],
    [12.6, 15.2, 'stamp'],
    [14, 15.7, 'stamp'],
    [15.1, 16.6, 'stamp'],
    [16, 18.15, 'foot'],
    [16.6, 16.4, 'stamp'],
    [15.5, 15.3, 'stamp'],
    [14.3, 14.6, 'stamp']
  ];
  /* what is under its foot: the shape it stamps. It lands on another one of the blocks on the floor, and has that */
  const shapes5 = blocks(S);
  let foot = 2,
    errand = false; // (sent to a shape by a tap: there, and home again)
  // the one colour it prints in, to be seen on its foot too. A puddle changes it, and nothing else does
  let dye = ORANGE;
  const refoot = (shape, col) => {
    if (shape === foot && col === dye) return;
    foot = shape;
    dye = col;
    pogo.become(pogoOn(foot, dye));
  };
  const takeShape = p => {
    shapes5.press(p);
    refoot(p.kind, dye);
    sfx.thud(0.35);
    sfx.chime();
    S.confetti(ox + p.x, 0.2, oz + p.z, [p.col, '#fff6ee'], 12, undefined, 2.4);
  };
  // (a star may lie any way up; the others stand nearly upright)
  const slant = n => (foot === 2 ? (n * 0.7) % 1.2 : ((n * 0.7) % 0.7) - 0.35);
  const HOP = 0.52,
    HIGH = 0.55;
  /** the pogo stick lands in the puddle: blots of it fly round about, and lie there */
  const splat = (p, x, z) => {
    const { col } = p;
    refoot(foot, col);
    sfx.splash(1);
    S.confetti(ox + x, 0.15, oz + z, [col, col, '#fff6ee'], 18, undefined, 3);
    wetFloor.tread(x, z);
    for (let i = 0; i < 5; i++) {
      const a = Math.random() * Math.PI * 2,
        d = 1.1 + Math.random() * 1.1,
        [bx, bz] = [x + Math.cos(a) * d, z + Math.sin(a) * d * 0.8];
      // (on the boards only: not on her paper, nor in the puddle or a wall)
      if (paintAt(bx, bz) || bx < 8.9 || bx > 22 || bz > 21.3 || bz < 10 || (bx > X0 - 0.2 && bx < X1 + 0.2 && bz > Z0 - 0.5 && bz < Z1 + 0.2) || shapes5.at(bx, bz)) continue;
      blots.add(bx, bz, a, col);
    }
  };
  const stamp = () => {
    const x = pogo.x - ox,
      z = pogo.z - oz,
      p = paintAt(x, z);
    if (p) {
      splat(p, x, z);
      return;
    }
    const other = shapes5.at(x, z);
    if (other) return takeShape(other);
    jar.puff(x, z);
    stamps++;
    print(x, z, slant(stamps), foot, dye);
    sfx.note([523, 587, 659, 784, 880][stamps % 5]);
    S.confetti(pogo.x, 0.15, pogo.z, [dye], 5, S.starGeo, 1.5);
  };
  /** on its pegs, both hands on the grips; `up`: how high its foot is, `down`: how far the spring is pushed in (0 .. 1) */
  const saddle = (up, down = 0) => {
    pogo.lift = up;
    pogo.setFrame(down > 0.5 ? 1 : 0);
    // (she turns round on it, not from one side to the other in one go)
    ride.off = lerp(ride.off, pogo.face * HAND, 0.22);
    girl.x = pogo.x - ride.off;
    girl.z = pogo.z + 0.05;
    girl.lift = up + PEGS - (down > 0.5 ? GIVE : 0);
    girl.face = pogo.face;
    girl.view = 'side';
    girl.poseName = 'hold';
  };
  const riding = {
    steer: true,
    at: () => [girl.x, girl.z],
    // (the curled edge answers from the saddle as well)
    lets: o => (ready() && inside(o, roll)) || snap.parts.some(q => inside(o, q)) || inside(o, jar.pot) || hut.cans.some(q => inside(o, q)),
    step(dt, inp) {
      ride.t += dt;
      if (ride.ph === 'up') {
        const k = Math.min(1, ride.t / 0.4);
        girl.x = lerp(ride.from[0], pogo.x - pogo.face * HAND, k);
        girl.z = lerp(ride.from[1], pogo.z + 0.05, k);
        girl.lift = PEGS * k + Math.sin(k * Math.PI) * 0.35;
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
        saddle(0, ride.rest < 0.09 ? 1 : Math.sin(ride.t * 9) > 0.2 ? 1 : 0);
        return;
      }
      ride.air += dt / HOP;
      if (inp.move) ride.dir = inp.move;
      const far = ((1.05 * dt) / HOP) * Math.min(1, inp.move ? 1 : 0.6),
        [dx, dz] = ride.dir;
      if (Math.abs(dx) > 0.15) pogo.face = dx < 0 ? -1 : 1;
      // (it keeps to the workshop: not out by the little door)
      girl.x = pogo.x;
      if (girl.z - oz + dz * far > BARNDOOR.z + 0.9 || dz > 0) S.move(girl, dx * far, dz * far);
      pogo.x = girl.x;
      pogo.z = girl.z - 0.05;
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
    pogo.lift = 0;
    pogo.setFrame(0);
    girl.poseName = null;
    const x = girl.x,
      z = girl.z,
      // (out of its way: it hops home as soon as she is off)
      s = pogo.x > ox + HOME[0] ? 1 : -1,
      to = [
        [x + s * 1.05, z + 0.1],
        [x - s * 1.05, z + 0.1],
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
        girl.lift = PEGS * (1 - k) + Math.sin(k * Math.PI) * 0.3;
        if (k < 1) return;
        S.stopPlay();
        was = null;
        // back to where it stands, by itself
        if (Math.hypot(pogo.x - ox - HOME[0], pogo.z - oz - HOME[1]) < 0.05) return;
        goTo(HOME);
        sfx.boing();
      }
    });
    // (still up on it, till the hop begins: a stopped toy puts her on the ground)
    girl.lift = PEGS;
  };
  // (what she does once she is off it: begun from `step`, for the stage forgets where she was sent from inside a toy)
  let then = null;
  pogo.onTap = () => {
    ridden++;
    if (S.playing() || stage() === 'small') {
      pogo.hopV = 2.4;
      sfx.boing();
      return;
    }
    const [hx, hz] = home ? home.to : [pogo.x, pogo.z],
      s = girl.x < hx ? -1 : 1;
    S.walkThen(
      hx + s * 0.6,
      hz + 0.15,
      () => {
        if (S.playing()) return;
        if (home) landed();
        ride = { ph: 'up', off: pogo.face * HAND, t: 0, from: [girl.x, girl.z], air: -1 };
        girl.view = 'side';
        S.play(riding);
        sfx.boing();
      },
      1
    );
  };
  const goTo = ([x, z], star) => {
    const from = [pogo.x, pogo.z],
      to = [ox + x, oz + z],
      d = Math.hypot(to[0] - from[0], to[1] - from[1]);
    if (d < 0.05) return;
    if (Math.abs(to[0] - from[0]) > 0.3) pogo.face = to[0] < from[0] ? -1 : 1;
    home = { t: 0, from, to, n: Math.max(1, Math.round(d / 1.3)), star };
  };
  const leg = () => {
    const to = way.shift();
    goTo(to || HOME);
    if (home && to) {
      home.n = errand ? home.n : 1;
      home.mark = to[2];
    }
    sfx.boing();
  };
  const landed = () => {
    [pogo.x, pogo.z] = home.to;
    pogo.lift = 0;
    const m = home.mark,
      x = pogo.x - ox,
      z = pogo.z - oz;
    if (m === 'dip') {
      splat(paintAt(x, z), x, z);
    } else if (m === 'foot') takeShape(shapes5.at(x, z));
    else if (m === 'hop') sfx.boing();
    else if (m) {
      jar.puff(x, z);
      print(x, z, slant(way.length), foot, dye);
      sfx.note([523, 587, 659, 784, 880][way.length % 5]);
      S.confetti(pogo.x, 0.15, pogo.z, [dye], 5, S.starGeo, 1.5);
    }
    if (m) {
      // (and on; or, the last one done or somebody wants to ride it, it stays or goes home)
      home = null;
      if (!ridden || errand) leg();
      return;
    }
    // (one star at each end: more on top of them is a smudge)
    if (home.star && calls < 3) loose[foot].add(pogo.x - ox, pogo.z - oz, slant(calls), dye);
    home = null;
    // (a shape was tapped while it hopped home: off to that one)
    if (way.length) leg();
    else errand = false;
  };
  for (const p of shapes5.list)
    S.tap(
      p.g,
      () => {
        if (ride || S.playing() || film || stage() !== 'asked') return shapes5.press(p), sfx.thud(0.3);
        errand = true;
        way = [[p.x, p.z, 'foot']];
        if (!home) leg();
      },
      'stempel' + p.kind
    );
  // (wherever she left it, it hops back to its corner by itself before the roll comes)
  const clearPogo = () => {
    way = [];
    // (it may be on its way already)
    if (home && Math.hypot(home.to[0] - ox - HOME[0], home.to[1] - oz - HOME[1]) < 0.05) return;
    goTo(HOME);
  };

  const inside = (o, g) => {
    for (; o; o = o.parent) if (o === g) return true;
    return false;
  };
  /** may she begin something else? Off the pogo stick first, and then it comes back to `next` */
  const free = next => {
    if (ride && next) {
      then = next;
      getOff();
    }
    return !ride && !S.playing() && !film;
  };

  /* ---------------- the snapper: what cuts the sheet off its roll ---------------- */
  const snap = snapper(S, { x0: X0, x1: X1, z0: Z0, free });

  /* ---------------- the glitter: heaps to go through (fair-glitter.js). What comes down on the sheet sticks: a pinch for every few grains of it ---------------- */
  let grains = 0,
    strewn = [], // (kept all at once when nothing comes down any more: drawing the paper anew takes a phone a while)
    quiet = 0;
  const jar = glitterJar(S, {
    home: POT,
    spots: [
      [SX + 0.7, 15.9],
      [SX - 1.3, 14.9],
      [SX + 1.7, 14.3],
      [SX - 0.3, 16.2],
      [SX - 2.1, 16]
    ],
    ok: (x, z) => x > 8.1 && x < X1 + 2.8 && z > Z0 + 0.2 && z < 21.3 && S.free(ox + x, oz + z),
    onPaper,
    stick(x, z, col) {
      quiet = 0.3;
      if (grains++ % 4) return;
      onSheet[4].add(x, z, x * 9, col);
      strewn.push(spot(x, z, x * 9, 4, col));
    },
    free: next => free(next)
  });
  const settle = () => {
    if (strewn.length) keep(...strewn);
    strewn = [];
  };
  const sparkGeo = new THREE.ShapeGeometry(new THREE.Shape(starPts(0.11, 4).map(([x, y]) => new THREE.Vector2(x, y)))),
    sparks = new THREE.InstancedMesh(sparkGeo, new THREE.MeshStandardMaterial({ roughness: 0.6, side: THREE.DoubleSide }), 40),
    E3 = new THREE.Euler();
  sparks.userData.live = sparks.userData.walkIn = true;
  sparks.frustumCulled = false;
  sparks.count = 0;
  root.add(sparks);
  const stepSparks = (dt, now) => {
    let n = 0;
    const put = (x, y, z, turn, size, col) => {
      Q.setFromEuler(E3.set(-Math.PI / 2, 0, turn));
      sparks.setMatrixAt(n, M.compose(new THREE.Vector3(x, y, z), Q, new THREE.Vector3(size, size, size)));
      sparks.setColorAt(n++, COL.set(col));
    };
    if (strewn.length && (quiet -= dt) < 0) settle();
    // (what lies there twinkles: one here, one there)
    const lies = stage() === 'asked' ? kept.filter(p => p[3] === 4) : [];
    for (let i = 0; i < Math.min(lies.length * 2, 16); i++) {
      const p = lies[i % lies.length],
        beat = now * 0.8 + i * 0.37,
        q = SPARKS[(i * 5 + Math.floor(beat) * 3) % SPARKS.length],
        x = X0 + p[0] * WIDE + q[0] * STAR * 0.8;
      if (x < edge() - 0.1) put(x, 0.075, Z0 + p[1] * DEEP + q[1] * STAR * 0.8, beat, 1.5 * Math.sin((beat % 1) * Math.PI), i % 2 ? '#fff6d8' : '#ffe08a');
    }
    for (let i = 0; i < 20; i++) {
      const beat = now * 0.9 + i * 0.31,
        at = jar.some(i * 41 + Math.floor(beat) * 17);
      if (at) put(at[0], at[1] + 0.03, at[2], beat, 1.3 * Math.sin((beat % 1) * Math.PI), i % 2 ? '#fff6d8' : '#ffe08a');
    }
    sparks.count = n;
    sparks.instanceMatrix.needsUpdate = true;
    if (sparks.instanceColor) sparks.instanceColor.needsUpdate = true;
  };

  /* ---------------- rolling it up ---------------- */
  let film = null, // { ph, t }: what she does with the roll
    curled = 0; // how long the edge has been up
  const enough = () => starred >= STARRY || (made >= 4 && played > 60),
    ready = () => stage() === 'asked' && curled > 0.8 && !film;
  const phase = ph => {
    film.ph = ph;
    film.t = 0;
  };
  /** she stands by the roll: `a` steps beside its middle, `b` along it (towards the end that goes first). `from`: where she stood, she steps up to it */
  const by = (a, b, from) => {
    const c = Math.cos(lies.yaw),
      n = Math.sin(lies.yaw),
      k = from ? ease(from.k) : 1,
      x = ox + lies.x + c * a + n * b,
      z = oz + lies.z - n * a + c * b;
    girl.x = from ? lerp(from.x, x, k) : x;
    girl.z = from ? lerp(from.z, z, k) : z;
    girl.face = -1;
    girl.view = 'side';
  };
  // the picture turns to the door: the roll before it, and she behind the roll
  const ALLEY = { pad: 0, fov: 40, span: 6, tall: 4.4, min: 3, fy: 1, dof: 0.35, range: 5, glide: 4 };
  const TO_DOOR = { fx: 1, fz: 1, lag: 1, side: 99, near: 99, span: 11, tall: 9, rise: 0.46, riseTall: 0.55, yaw: 0.12, ly: 0.9, dof: 0.25, range: 4 };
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
        clearPogo();
        delete pushing.shot;
        delete pushing.look;
        film = { ph: 'rollup', t: 0, v: 0, up: { x: girl.x, z: girl.z, k: 0 } };
        S.play(pushing);
        sfx.page();
      },
      1.4
    );
  };
  const startDoor = () => {
    if (stage() !== 'paper' || film || S.playing()) return;
    if (after()) {
      // (she knows by now: straight to the potion)
      film = { ph: 'wait', t: 0, v: 0, n: 0, s: 0 };
      delete pushing.shot;
      delete pushing.look;
      S.play(pushing);
      callPotion();
      return;
    }
    film = { ph: 'roll', t: 0, v: 0, n: 0, s: 0, up: { x: girl.x, z: girl.z, k: 0 } };
    pushing.shot = TO_DOOR;
    pushing.look = [girl.x, girl.z];
    S.play(pushing);
  };
  const toDoor = () => {
    if (stage() !== 'paper' || film || S.playing()) return;
    S.walkThen(ox + X0 + BIG + 0.45, oz + SZ + 0.8, startDoor, 1.6);
  };
  // the button at the top blinks until she taps it. The first time the bottle comes out of it, and over the roll; then every tap is a drop
  const callPotion = () => {
    phase('wait');
    asked = true;
    icon = S.potion(pour, true) || icon;
  };
  let asked = false,
    icon = [170, 40];
  const pour = () => {
    if (film?.ph !== 'wait') return;
    icon = S.potion(pour, false) || icon;
    sfx.gulp();
    if (bottle.visible) {
      phase('drop');
      drop.visible = true;
      return;
    }
    const cam = S.camera.position,
      v = new THREE.Vector3((icon[0] / innerWidth) * 2 - 1, 1 - (icon[1] / innerHeight) * 2, 0.5).unproject(S.camera).sub(cam).normalize(),
      far = 0.6 * Math.hypot(cam.x - ox - lies.x, cam.y, cam.z - oz - lies.z);
    film.out = [cam.x - ox + v.x * far, cam.y + v.y * far, cam.z - oz + v.z * far];
    bottle.position.set(...film.out);
    bottle.scale.setScalar(0.3);
    bottle.visible = true;
    sfx.chime();
    phase('bottle');
  };
  const putAway = () => {
    if (asked) S.potion(null);
    asked = false;
  };
  const pushing = {
    walks: false,
    touch: () => true,
    // (the bottle itself, over the roll, is as good as its button)
    lets: o => film?.ph === 'wait' && inside(o, bottle),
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
        settle();
        jar.rolled((x, z) => x > edge() && x < X1 && z > Z0 && z < Z1);
        turnBy(d, thick(curl));
        layRoll(edge(), SZ, 0, thick(curl));
        lies.x = edge();
        by(thick(curl) + 0.4, 0.7, f.up);
        girl.poseName = 'hold';
        pushing.walks = true;
        if (Math.floor(f.t / 0.45) !== Math.floor((f.t - dt) / 0.45)) sfx.rustle(0.6);
        if (curl < WIDE - 0.001) return;
        loosen();
        film = null;
        S.stopPlay();
        girl.hopV = 2.4;
        S.confetti(ox + X0, 1.5, oz + SZ, [WHITE, RED, BLUE, YELLOW], 22, undefined, 2.6);
        sfx.chime();
        onTo('paper');
        seen = stage();
        return;
      }
      // (the picture glides from her to the door)
      if (pushing.look) {
        const k = 1 - Math.exp(-dt * 2.2);
        pushing.look = [lerp(pushing.look[0], ox + 9.2, k), lerp(pushing.look[1], oz + 10.6, k)];
      }
      const back = [JAM[0] + OUT[0] * RUNUP, JAM[1] + OUT[1] * RUNUP];
      if (f.ph === 'roll') {
        // over to the door, she behind it
        f.v = Math.min(2.4, f.v + dt * 4);
        const len = Math.hypot(back[0] - X0, back[1] - SZ),
          d = Math.min(f.v * dt, len - f.s);
        f.s += d;
        const k = f.s / len;
        lies.x = lerp(X0, back[0], k);
        lies.z = lerp(SZ, back[1], k);
        lies.yaw = YAW * ease(k);
        turnBy(d, BIG);
        by(BIG + 0.4, lerp(0.8, 0.1, ease(k)), f.up);
        girl.poseName = 'hold';
        pushing.walks = true;
        if (Math.floor(f.t / 0.5) !== Math.floor((f.t - dt) / 0.5)) sfx.rustle(0.5);
        if (k > 0.999) phase('run');
        return;
      }
      if (f.ph === 'run') {
        // up against the door; the second time harder
        const was = f.n === f.was ? f.s : 0;
        f.v = Math.min(f.n ? 5 : 3, f.v + dt * (f.n ? 12 : 6));
        f.s = Math.min(RUNUP, was + f.v * dt);
        f.was = f.n;
        lies.x = back[0] - OUT[0] * f.s;
        lies.z = back[1] - OUT[1] * f.s;
        turnBy(f.s - was, BIG);
        by(BIG + 0.4, 0.1);
        girl.poseName = 'hold';
        pushing.walks = true;
        if (f.s < RUNUP) return;
        f.n++;
        squash = 1;
        sfx.bonk(1, f.n > 1 ? 0.7 : 1);
        sfx.thud(f.n > 1 ? 1 : 0.6);
        for (const y of [0.5, 1.8]) S.confetti(ox + BARNDOOR.x + 0.3, y, oz + BARNDOOR.z + 0.1, ['#efe6d4', '#d9c9a8', RED], f.n > 1 ? 14 : 7, undefined, 2.4);
        phase(f.n > 1 ? 'sit' : 'back');
        f.g0 = [girl.x, girl.z];
        return;
      }
      if (f.ph === 'back') {
        // it rolls back from it, and she steps back with it
        const was = lies.x,
          k = RUNUP * (1 - ease(f.t / 0.6));
        lies.x = back[0] - OUT[0] * k;
        lies.z = back[1] - OUT[1] * k;
        turnBy(was - lies.x, BIG);
        by(BIG + 0.4, 0.1);
        girl.poseName = f.t < 0.6 ? 'duw' : null;
        if (f.t > 1.5) {
          f.v = 0;
          phase('run');
        }
        return;
      }
      if (f.ph === 'sit') {
        // plop, on her bottom; and up again
        const k = Math.min(1, f.t / 0.35);
        girl.x = f.g0[0] + OUT[0] * 0.7 * k;
        girl.z = f.g0[1] + OUT[1] * 0.7 * k;
        girl.lift = f.t < 0.35 ? Math.sin(k * Math.PI) * 0.35 : 0;
        girl.poseName = f.t < 1.7 ? 'sit' : null;
        if (f.t - dt < 0.35 && f.t >= 0.35) {
          sfx.thud(0.5);
          sfx.giggle();
        }
        if (f.t > 2.3) callPotion();
        return;
      }
      const over = [lies.x, 2 * BIG * size * thin + 0.98, lies.z];
      if (f.ph === 'bottle') {
        // out of its button, and over the roll
        const k = ease(f.t / 1.1);
        bottle.position.set(lerp(f.out[0], over[0], k), lerp(f.out[1], over[1], k) + Math.sin(k * Math.PI) * 0.3, lerp(f.out[2], over[2], k));
        bottle.scale.setScalar(lerp(0.3, 1, k));
        girl.poseName = 'wijs';
        if (f.t < 1.25) return;
        phase('drop');
        drop.visible = true;
        return;
      }
      if (f.ph === 'wait') {
        if (bottle.visible) bottle.position.set(over[0], lerp(bottle.position.y, over[1], Math.min(1, dt * 5)) + Math.sin(time * 4) * 0.004, over[2]);
        girl.poseName = 'wijs';
        return;
      }
      if (f.ph === 'drop') {
        const fall = ease((f.t - 0.22) / 0.3),
          top = 2 * BIG * size * thin;
        drop.visible = f.t > 0.2 && fall < 1;
        drop.position.set(over[0], lerp(over[1] - 0.7, top, fall), over[2]);
        if (fall < 1) return;
        drops++;
        squash = -1.3;
        sfx.pop();
        sfx.tune('A5 G5 E5 D5 C5 A4', 'musicbox', 0.1, 0.8);
        S.confetti(ox + lies.x + 0.3, BIG * size + 0.5, oz + lies.z + 0.3, ['#ee5f97', '#fbc3d6', WHITE], 16, S.starGeo, 2.4);
        phase('shrink');
        return;
      }
      if (f.ph === 'shrink') {
        // slowly, so that it is seen to shrink
        const k = ease(f.t / SHRINKS);
        size = lerp(SIZES[drops - 1], SIZES[drops], k);
        thin = lerp(SLIM[drops - 1], SLIM[drops], k);
        bottle.position.y = lerp(bottle.position.y, over[1], Math.min(1, dt * 5));
        if (f.t < SHRINKS + 0.15) return;
        if (drops < 3) return callPotion();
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
        putAway();
        film = null;
        S.stopPlay();
        girl.hopV = 2;
        sfx.giggle();
        if (after()) return renew();
        onTo('small');
        seen = stage();
      }
    }
  };
  /** in her arms, across her, on the side we see; `k` under 1: on its way there from where it lies */
  const V = new THREE.Vector3();
  const carry = k => {
    const h = S.hand(),
      [cx, cz] = S.camAt(),
      a = Math.atan2(cx - h.x, cz - h.z),
      d = girl.view === 'back' ? -0.14 : 0.17;
    V.set(h.x - ox + Math.sin(a) * d, h.y - 0.05, h.z - oz + Math.cos(a) * d);
    if (k < 1) {
      V.x = lerp(lies.x, V.x, k);
      V.z = lerp(lies.z, V.z, k);
      V.y = lerp(BIG * SMALL * SLIM[3], V.y, k) + Math.sin(k * Math.PI) * 0.9;
    }
    roll.position.copy(V);
    roll.rotation.set(0, lerp(lies.yaw, a + Math.PI / 2, k), 0.18 * k * (girl.view === 'side' ? girl.face : 1));
    roll.scale.setScalar(SMALL);
    spin.scale.set(BIG * SLIM[3], BIG * SLIM[3], 1);
    if (k === 1) spin.rotation.z = 0.6;
  };
  const tapRoll = () => (stage() === 'asked' ? rollUp() : stage() === 'paper' ? toDoor() : 'on');
  S.tap(roll, tapRoll, 'rol');

  // the wall round the door, and the one along the alley: a tap on it, or behind it, is for the door too
  S.groundTap((x, z) => {
    if (S.where() !== 'regenboog' || !fair.gate('stage') || girl.x - ox < LINES.fronts.x || girl.z - oz > LINES.wall.z - 1) return false;
    // (in the corner behind the doorway, on her way out: one more tap at the edge does not send her back in)
    const corner = girl.z - oz < BARNDOOR.z;
    if (corner && x - ox > LINES.fronts.x + 0.6) return false;
    if (z - oz < 4 || z - oz > LINES.wall.z - 1 || (x - ox > LINES.fronts.x + 0.3 && (x - ox > BARNDOOR.x + 1.6 || z - oz > BARNDOOR.z + 0.35))) return false;
    fair.parts.gateway?.(corner ? 'out' : undefined);
    return true;
  });

  /* ---------------- another paper: a tap on one of the rolls in the rack ---------------- */
  let turning = null; // { col, t }: the new colour on its way down over the sheet
  const dress = () => {
    const col = fair.paper();
    turning = null;
    if (hasPaper()) snap.paper(col);
    else snap.empty();
    fresh = hasPaper() ? 1 : 0;
    leaf(oldPaper, col);
    bobbin.material = paper(col);
    across(0);
    endPaper.color.set(col);
  };
  /** the first one comes out over the bare floor; another one later runs down over the sheet, and whatever is painted stays on it. What is rolled up stays as
   *  it is. `from`: where the roll was. True: it is taken */
  const choose = (col, from) => {
    if (stage() !== 'asked' || film || (fair.chosen() && col === fair.paper())) return false;
    fair.paper(col);
    paint();
    sfx.fwoop();
    snap.load(col, from, () => {
      endPaper.color.set(col);
      if (fresh < 1) {
        leaf(oldPaper, col);
        bobbin.material = paper(col);
        return;
      }
      if (turning) leaf(oldPaper, turning.col);
      leaf(newPaper, col);
      across(0);
      turning = { col, t: 0 };
      sfx.page();
    });
    return true;
  };
  /** the first sheet: out of his mouth, over whatever was dropped on the floor there */
  const comeOut = dt => {
    const out = hasPaper() && snap.through();
    if (out && !fresh) sfx.page();
    if (out && fresh < 1) {
      fresh = Math.min(1, fresh + dt / 1.2);
      const front = Z0 + DEEP * ease(fresh),
        under = (x, z) => x > X0 - 0.15 && x < X1 + 0.15 && z > Z0 - 0.1 && z < front + 0.1;
      for (const l of [...loose, blots]) l?.gone(under);
      jar.rolled(under);
    }
    bobbin.visible = fresh > 0 && fresh < 1;
    if (bobbin.visible) {
      const r = lerp(0.3, 0.05, fresh);
      bobbin.scale.set(r, 1, r);
      bobbin.position.set(SX, r + 0.02, Z0 + DEEP * ease(fresh));
      bobbin.rotation.x = -fresh * 14;
    }
  };

  /** after the story: the roll is hers to wrap with, and she can take another one from the rack */
  const renew = () => {
    fair.parts.gotRoll([...wrapping()], fair.paper());
    again = 'asked';
    fair.prints([]);
    fair.paper(null);
    sync();
  };

  /* ---------------- as the story says ---------------- */
  let seen = '',
    carried = false,
    time = 0,
    flop = 0,
    leaned = false,
    was0x = null,
    inLane = false,
    near = 0;
  const sync = () => {
    if (ride || film) S.stopPlay();
    seen = stage();
    film = ride = home = then = null;
    way = [];
    pogo.x = ox + HOME[0];
    pogo.z = oz + HOME[1];
    pogo.lift = 0;
    pogo.face = 1;
    call = 1.5;
    calls = 0;
    curl = curled = played = squash = near = drops = 0;
    size = 1;
    thin = SLIM[0];
    putAway();
    loosen();
    refoot(foot, ORANGE);
    wet = was = null;
    pool = 0;
    bottle.visible = drop.visible = false;
    bottle.scale.setScalar(1);
    for (const l of loose) l?.clear();
    strewn = [];
    jar.clear();
    snap.reset(beyond('paper'));
    dress();
    relay();
    made = kept.filter(p => p[3] !== 4).length;
    starred = kept.filter(p => STAMPED(p[3])).length;
    shown = made > 0 || after();
    teach = 0;
    blots.clear();
    inHere = 0;
  };

  fair.parts.wrapping = wrapping;
  /** is the small roll in her arms, hers to give? */
  fair.parts.holdsRoll = () => fair.at() === 'small' && !fair.parts.rollTaken && !film;
  /** is the big roll on its way to the door? (it stands open for it: fair-barn.js) */
  fair.parts.rolling = () => !!film && stage() === 'paper';
  fair.parts.rollPaper = giftPaper;
  return {
    step({ dt, time: now }) {
      time = now;
      const at = stage(),
        here = S.where() === 'regenboog';
      // (the story's own sheet is gone: a clean one)
      if (after() && S.gear.fair && !S.gear.fair.again) {
        S.gear.fair.again = true;
        fair.prints([]);
        fair.paper(null);
        dress();
      }
      if (at !== seen) {
        // (simply one step on, by somebody else: her prints stay where they lie)
        if (!film && !ride && seen && fair.STEPS.indexOf(at) === fair.STEPS.indexOf(seen) + 1) seen = at;
        else sync();
      }
      if (saved() !== kept) relay();
      const x = girl.x - ox,
        z = girl.z - oz,
        inShop = here && x > LINES.fronts.x && z < LINES.wall.z;
      // (through the gate the picture cuts, as through every door: a glide would go through a house, and she would be out of sight)
      const lane = here && z > 4 && z < 18.6 && x > ARCH.work[0] + 0.85 && (inLane || x >= ARCH.work[0] + 0.9);
      if (lane !== inLane && Math.abs(x - ARCH.work[0] - 0.9) < 0.6 && !S.flying()) S.cut("through the workshop's gate");
      inLane = lane;
      if (then && !S.playing()) {
        const f = then;
        then = null;
        f();
      }
      squash *= Math.exp(-dt * 7);
      shut.visible = !drops && film?.ph !== 'drop';
      open.visible = !shut.visible;
      if (film?.ph === 'wait') bottle.scale.setScalar(1 + 0.06 * Math.sin(time * 4));
      bottle.rotation.z = lerp(
        bottle.rotation.z,
        film?.ph === 'drop' ? 2.3 : film?.ph === 'wait' ? 0.25 + Math.sin(time * 3) * 0.12 : 0,
        Math.min(1, dt * 12)
      );

      // (bottle and drop are cards: they turn to the camera)
      if (film) {
        const [cx, cz] = S.camAt();
        bottle.rotation.y = drop.rotation.y = Math.atan2(cx - ox - lies.x, cz - oz - lies.z);
      }

      if (here && !ride && (!S.playing() || S.playing() === pushing) && fair.gate('stage')) walk();
      /* the edge of the sheet */
      comeOut(dt);
      sheet.visible = !beyond('paper') && fresh > 0;
      if (at === 'asked') {
        if (inShop && (made || ride) && !film) played += dt;
        if (film?.ph !== 'rollup') {
          if (enough() && snap.cut() && (curled || !S.playing() || ride)) {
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
      if (turning) {
        turning.t += dt;
        across(ease(Math.min(1, turning.t / 0.9)));
        if (turning.t >= 0.9) dress();
      }
      sheet.scale.z = Math.max(0.001, ease(fresh));
      sheet.position.z = Z0 * (1 - sheet.scale.z);
      for (const l of onSheet) l?.upTo(beyond('paper') ? -99 : edge());

      /* the big roll */
      const loosely = at === 'paper' && !film;
      block[2] = loosely ? BIG - 0.1 : -9;
      block[3] = loosely ? LONG : -9;
      if (at === 'paper') {
        let rock = 0;
        if (loosely) {
          // it rocks towards the door, further and further. She lends a hand when she stands by it: that is how it goes
          near += dt;
          const beat = Math.sin(time * 2.6),
            before = Math.sin((time - dt) * 2.6);
          rock = Math.max(0, beat) * Math.min(0.6, 0.18 + near * 0.025);
          const close = inShop && !S.playing() && !girl.walking && x > X0 + BIG && x < X0 + BIG + 1.3 && Math.abs(z - SZ) < LONG;
          if (close && near > 3) {
            girl.view = 'side';
            girl.face = -1;
            girl.poseName = beat > 0 ? 'duw' : null;
            leaned = true;
          }
          if (inShop && near > 3 && beat < 0 && before >= 0) sfx.thud(0.35);
          // (walking up against it is pushing as well)
          if (inShop && !S.playing() && girl.walking && was0x !== null && x < was0x - 0.001 && x > X0 && x < X0 + BIG + 0.42 && Math.abs(z - SZ) < LONG) startDoor();
        }
        if (film?.ph !== 'catch') {
          layRoll(lies.x - rock, lies.z, lies.yaw, BIG * thin);
          if (rock) spin.rotation.z = rock / BIG;
        }
      }
      if (leaned && (S.playing() || girl.walking || !loosely)) {
        leaned = false;
        if (girl.poseName === 'duw' && !S.playing()) girl.poseName = null;
      }
      was0x = x;
      body.material = drops > 1 || at === 'small' ? giftPaper : fair.sheet;
      const held = at === 'small' && here && !fair.parts.rollTaken;
      if (held) {
        if (!S.playing()) girl.poseName = 'hold';
        carry(1);
        // (it twinkles, if there is glitter on it)
        if (Math.floor(time / 0.6) !== Math.floor((time - dt) / 0.6) && kept.some(p => p[3] === 4))
          S.confetti(ox + roll.position.x, roll.position.y + 0.1, oz + roll.position.z + 0.1, GLITS, 2, S.starGeo, 1.2);
      } else if (carried && girl.poseName === 'hold') girl.poseName = null;
      carried = held;
      roll.visible = held || at === 'paper' || (at === 'asked' && curl > 0.02);

      hut.step(dt, time, at === 'asked' && inShop && !hasPaper());
      wetFloor.step(dt, hut.blank());
      inHere = inShop ? inHere + dt : 0;
      snap.step(dt, time, at === 'asked' && inShop && enough() && !snap.cut() && !film, !beyond('paper') && fresh > 0, hut.blank());
      jar.step(dt);
      shapes5.step(dt);
      stepSparks(dt, time);

      /* the horse */
      if (home) {
        home.t += dt / (0.5 * home.n);
        const k = Math.min(1, home.t);
        pogo.x = lerp(home.from[0], home.to[0], k);
        pogo.z = lerp(home.from[1], home.to[1], k);
        pogo.lift = Math.abs(Math.sin(k * Math.PI * home.n)) * 0.55;
        if (k >= 1) landed();
      } else if (inShop && at === 'asked' && !ridden && !shown && !wet && !made && fresh >= 1 && !S.playing() && inHere > 2.2) {
        // (the blue bucket first; the stick is off as the paint lies there)
        if (!teach) hut.pour(4);
        if ((teach += dt) < 0.8) return;
        shown = true;
        way = ROUND.slice();
        leg();
      } else if (inShop && at === 'asked' && !ridden && !S.playing() && (call -= dt) < 0) {
        // (it shows what it does: a hop aside, a star; and back, a star. Then a rest)
        call = ++calls % 2 ? 0.35 : 2.6;
        goTo(calls % 2 ? BESIDE : HOME, true);
        sfx.boing();
      }
    },
    toys: {
      prutspakjes: { state: hut.state },
      werkplaats: {
        state: () => ({
          prints: fair.prints().length,
          paper: fair.chosen() ? fair.paper() : null,
          sheet: +fresh.toFixed(2),
          made,
          starred,
          played: Math.round(played),
          dips,
          stamps,
          glitter: kept.filter(p => p[3] === 4).length,
          foot,
          dye,
          grains: jar.state(),
          hearts: kept.filter(p => p[3] === 3).length,
          snap: snap.state(),
          wet: wet?.col || null,
          puddle: wetFloor.colour(),
          curl: +curl.toFixed(2),
          ready: ready(),
          riding: !!ride,
          film: film?.ph || null,
          drops,
          size: +size.toFixed(2),
          roll: [roll.position.x, roll.position.y, roll.position.z].map(v => +v.toFixed(2)),
          pogo: [+(pogo.x - ox).toFixed(2), +(pogo.z - oz).toFixed(2)]
        }),
        rollUp,
        /** paper n of PAPERS, as if she had tapped it in the rack */
        choose: n => choose(PAPERS[n], [21.5, 1.3, 13.4]),
        jump: snap.jump,
        shake: jar.shake,
        /** bucket n, as if she had tapped it */
        paint: hut.pour,
        toDoor,
        pour
      }
    },
    spots: { vel: [SX, 0, SZ], rol: [X0, BIG, SZ] },
    shots: [
      // (no paper yet: a step back, so that from the door on she sees the empty crocodile and the rack with the rolls)
      {
        name: 'werkplaats-kiezen',
        when: () => stage() === 'asked' && fresh === 0,
        zone: [6.25, 4, 26, 27.5],
        pad: 0,
        ax: SX - 1.1,
        az: SZ - 0.5,
        fx: 0.12,
        fz: 0.2,
        lag: 0.8,
        near: 4,
        side: 7,
        span: 17,
        tall: 11,
        rise: 0.42,
        riseTall: 0.55,
        ly: 0.6,
        glide: 1.7,
        dof: 0.3,
        range: 5
      },
      // the thin alley, from close behind her: wide and low, so that the houses stand tall on either side. As she comes through the gate the picture stands in it
      // already; then it goes along with her
      { name: 'steeg-poort', zone: [ARCH.work[0] + 0.85, 14.7, 6.7, 18.6], ...ALLEY, ax: 5.75, az: 14.6, fx: 0.4, fz: 0.8, lag: 0, dist: 4.6, rise: 0.4, riseTall: 0.45, ly: 1.2 },
      { name: 'steeg-werk', zone: [ARCH.work[0] + 0.4, 4, 6.3, 14.7], ...ALLEY, ax: 5.35, az: 12, fx: 0.45, fz: 1, lag: 1, dist: 5.4, rise: 0.36, riseTall: 0.42, ly: 1.25 },
      // the whole workshop in one calm picture, from the door to the rack
      {
        name: 'werkplaats',
        zone: [6.25, 4, 26, 27.5],
        pad: 0,
        ax: SX - 1.2,
        az: SZ - 0.5,
        fx: 0.62,
        fz: 0.3,
        lag: 0.8,
        // (at the front and at the sides it goes along with her: she never leaves the picture)
        near: 3,
        side: 6.8,
        span: 14,
        tall: 9.5,
        rise: 0.42,
        riseTall: 0.55,
        ly: 0.6,
        // (soon there: the back wall is what she should see as she comes in)
        glide: 1.7,
        dof: 0.3,
        range: 4
      }
    ]
  };
}
