// Grass to walk through: cut-paper tufts that stay where they stand. The blades somebody brushes past swing aside, flowers and all, and swing back
// once they are free. No prints and no flat trail. No wind.
//   tallGrass(S, { box, high, hues, daisies })   one drawing on the screen for every twelve steps square, however many tufts
//     box    [x0, z0, x1, z1], the set's measure: where there may be grass
//     high   (x, z) => how high it stands there, 0 none .. 1 up to her knees (more is longer grass)
//     ground (x, z) => how high the land lies there (0)
//     hues   the greens of the fan behind and the one before it, each with its cut edge; `daisies`: false for none, or [petals, heart], their colours
//     fine   true: loose thin blades, each cut by itself, instead of the garden's broad fans (those read as little crowns on a plain lawn)
//     .mow(x, z, r)   cuts away the tufts that stand there (mower.js) and says how many were still long; bare lawn first, then short, and long again after some 15 seconds
//     loose  with `fine`: only a few blades in a tuft, each standing by itself with lawn between them
//     walkers () => [[x, z]]: who else than the girls and the unicorn walks through it (the set's measure)
// How it bends: every tuft is a small spring, pushed away from whoever is near; all that hang still cost nothing. Each tuft keeps for itself
// how much of it is cut, so a mown strip has a clean edge.
import { THREE, PAPER, rng } from './kit.js';
import { movers } from './walkfx.js';

// the last of them has daisies in it
const KINDS = 5,
  W = 150,
  H = 100,
  // a tuft's card in steps
  TALL = 0.46,
  WIDE = (TALL * W) / H,
  // the blades swing back past upright, once and only just, and are still: more than that is a wave that runs after her.
  // BRUSH: how near; SPRING, DAMP: how fast it swings, and how soon it is still
  BRUSH = 0.58,
  SPRING = 80,
  DAMP = 6,
  // cut grass: how long there is none at all, how long the first short blades take to come up, when it starts to grow long, and how long that takes
  BARE = 6,
  SPROUT = 1.5,
  SHORT = 12,
  GROW = 4,
  CELL = 12;

/** the two flowers that stand in the last kind of tuft */
function flowers(g, daisies) {
  for (const [x, y] of [
    [48, 24],
    [96, 36]
  ]) {
    g.strokeStyle = '#6fa56b';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(x + 6, H - 20);
    g.lineTo(x, y);
    g.stroke();
    g.fillStyle = daisies[0] || '#fffaf0';
    g.beginPath();
    for (let i = 0; i < 7; i++)
      g.ellipse(
        x + Math.cos((i / 7) * 6.283) * 8.5,
        y + Math.sin((i / 7) * 6.283) * 8.5,
        7,
        4.6,
        (i / 7) * 6.283,
        0,
        7
      );
    g.fill('nonzero');
    g.fillStyle = daisies[1] || '#f3c65c';
    g.beginPath();
    g.arc(x, y, 5.4, 0, 7);
    g.fill();
  }
}
/** one tuft: a darker fan behind, a lighter one before it, each of one sheet */
function draw(g, v, [dark, darkRim, light, lightRim], daisies) {
  const R = rng(v * 71 + 9),
    fan = (n, col, rim, y0, y1, w0) => {
      const pts = [[W * w0, H - 3]];
      for (let i = 0; i < n; i++) {
        const u = W * (w0 + ((1 - 2 * w0) * (i + 0.5)) / n),
          s = (i + 0.5) / n - 0.5,
          top = y0 + (y1 - y0) * R(),
          half = (W * (1 - 2 * w0)) / n / 2;
        pts.push(
          [u - half * 0.55 + s * 9, top + (H - top) * 0.42],
          [u + s * 34 + (R() - 0.5) * 12, top],
          [u + half * 0.55 + s * 9, top + (H - top) * 0.42],
          [u + half, H - 16 - R() * 8]
        );
      }
      pts.push([W * (1 - w0), H - 3]);
      // (a pale cut edge as thin as a hair: a white one round every blade made the whole lawn white)
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.closePath();
      g.fillStyle = col;
      g.strokeStyle = rim;
      g.lineWidth = 1.7;
      g.lineJoin = 'round';
      g.fill();
      g.stroke();
    };
  fan(5, dark, darkRim, 6, 34, 0.08);
  if (daisies && v === KINDS - 1) flowers(g, daisies);
  fan(4, light, lightRim, 28, 54, 0.12);
}

/** one tuft of loose blades: thin, bowed, no two as tall, nothing that joins them at the foot and no pale edge round them */
function drawFine(g, v, hues, daisies, loose) {
  const R = rng(v * 137 + 21),
    blade = (x, top, lean, w, col) => {
      const bow = lean * (0.25 + R() * 0.2),
        mid = H - (H - top) * 0.55;
      g.fillStyle = col;
      g.beginPath();
      g.moveTo(x - w, H);
      g.quadraticCurveTo(x - w * 0.9 + bow * 0.6, mid, x + lean, top);
      g.quadraticCurveTo(x + w * 0.9 + bow * 0.6, mid, x + w, H);
      g.closePath();
      g.fill();
    },
    row = (n, cols, y0, y1, w0, w1) => {
      for (let i = 0; i < n; i++) {
        const x = 16 + ((W - 32) * (i + 0.15 + R() * 0.7)) / n;
        blade(x, y0 + (y1 - y0) * R(), (R() - 0.5) * 34 + (x / W - 0.5) * 14, w0 + (w1 - w0) * R(), cols[Math.floor(R() * cols.length)]);
      }
    },
    [dark, , light, tip] = hues;
  if (loose && daisies && v === KINDS - 1) {
    // (the flowers' tuft is not made narrow, so its blades are drawn thin)
    for (let i = 0; i < 11; i++) blade(16 + 11.5 * (i + (R() - 0.5) * 0.5), 12 + 44 * R(), (R() - 0.5) * 24, 1.7 + R() * 0.6, [dark, hues[1], light, tip][(i * 3 + v) % 4]);
    flowers(g, daisies);
    return;
  }
  if (loose) {
    // (few, each on a foot of its own with lawn between it and the next)
    for (let i = 0; i < 6; i++) blade(20 + 22 * (i + (R() - 0.5) * 0.5), 6 + 44 * R(), (R() - 0.5) * 36, 3.6 + R() * 1.2, [dark, hues[1], light, tip][(i * 3 + v) % 4]);
    return;
  }
  row(12, [dark, dark, hues[1]], 4, 46, 2.9, 4);
  if (daisies && v === KINDS - 1) flowers(g, daisies);
  row(12, [hues[1], light, light, tip], 26, 66, 2.7, 3.8);
}

const LAWN = ['#76ab74', '#8dbd86', '#8fc285', '#b3d9a0'];
export function tallGrass(S, { box, high, walkers = () => [], apart = 0.36, hues = LAWN, daisies = true, ground = () => 0, fine = false, loose = false }) {
  const { root, girl, sfx } = S,
    [x0, z0, x1, z1] = box,
    [ox, oz] = S.at([0, 0]),
    R = rng(404),
    at = [];
  // in rows that are none: every spot a little off its place
  for (let z = z0, k = 0; z < z1; z += apart * 0.72, k++)
    for (let x = x0 + (k % 2) * apart * 0.5; x < x1; x += apart) {
      const px = x + (R() - 0.5) * apart * 0.7,
        pz = z + (R() - 0.5) * apart * 0.5,
        h = high(px, pz);
      if (h > 0.05) at.push([px, pz, h * (0.82 + R() * 0.36)]);
    }

  // It is drawn a square of CELL steps at a time, so that what the camera does not see costs nothing (the forest's grass is 165,000 triangles).
  // The tufts of a square stand together in `at`; `turn` is the order they were sown in, which decides what each looks like
  const squareOf = ([x, z]) => Math.floor(x / CELL) * 4096 + Math.floor(z / CELL),
    sown = at.map((t, i) => [t, i]).sort((a, b) => squareOf(a[0]) - squareOf(b[0]) || a[1] - b[1]),
    turn = new Uint32Array(at.length);
  sown.forEach(([t, i], k) => {
    at[k] = t;
    turn[i] = k;
  });

  // the tufts that swing, till they are still; and those that are cut, with how long ago
  const awake = new Set(),
    mown = new Map();

  /* ---------------- the cards ---------------- */
  const sheet = document.createElement('canvas'),
    RES = 1.7;
  sheet.width = W * RES * KINDS;
  sheet.height = H * RES;
  const g = sheet.getContext('2d');
  for (let v = 0; v < KINDS; v++) {
    g.setTransform(RES, 0, 0, RES, v * W * RES, 0);
    (fine ? drawFine : draw)(g, v, hues, daisies, loose);
  }
  // (the grain of the paper)
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.save();
  g.globalCompositeOperation = 'source-atop';
  g.globalAlpha = 0.16;
  g.drawImage(PAPER, 0, 0, sheet.width, sheet.height);
  g.restore();
  const map = new THREE.CanvasTexture(sheet);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 2;
  // (the low loose ones bend in two parts, not three: there are many more of them)
  const geo = new THREE.PlaneGeometry(WIDE, TALL, 1, loose ? 2 : 3);
  geo.translate(0, TALL / 2, 0);
  // (lit as the lawn is, not as a card that stands up)
  const n = geo.attributes.normal;
  for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 0.94, 0.34);
  const kind = new Float32Array(at.length),
    // (which way each leans)
    aside = new Float32Array(at.length * 2),
    // (how much of each is cut off: 0 none, 1 all but the foot, 2 all of it)
    gone = new Float32Array(at.length),
    stands = new Float32Array(at.length * 16),
    colours = new Float32Array(at.length * 3);
  // (no relief: on a card pressed almost flat it came out as black specks)
  const mat = new THREE.MeshStandardMaterial({ map, alphaTest: fine ? 0.36 : 0.5, roughness: 0.93, side: THREE.DoubleSide });
  mat.onBeforeCompile = sh => {
    // (lit from above on both its sides: a card pressed over backwards was black)
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <normal_fragment_begin>',
        THREE.ShaderChunk.normal_fragment_begin.replace(/gl_FrontFacing \? 1\.0 : - ?1\.0/, '1.0')
      )
      // (the pixels on a blade's edge are mixed with nothing: without their black)
      .replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb /= max( diffuseColor.a, .4 );');
    sh.vertexShader =
      'attribute float kind; attribute vec2 aside; attribute float gone;\n' +
      sh.vertexShader
        .replace(
          '#include <uv_vertex>',
          `#include <uv_vertex>\n vMapUv.x = ( vMapUv.x + kind ) / ${KINDS}.;
           // (cut: only the foot of its drawing is left, with a straight edge)
           float mown = min( gone, 1. ), keep = gone < 1. ? 1. - .8 * gone : .2 * ( 2. - gone );
           vMapUv.y *= keep;`
        )
        .replace(
          '#include <project_vertex>',
          `vec4 mvPosition = instanceMatrix * vec4( transformed.x, transformed.y * keep, transformed.z, 1. );
           // (cut, it stands still)
           vec2 over = aside * ( 1. - mown );
           float up = position.y / ${TALL.toFixed(2)};
           // (over to the side, the tops furthest)
           mvPosition.xz += over * up * up * .5;
           mvPosition.y -= up * dot( over, over ) * .1;
           // (cut, it has the colour of the plain lawn: it shows because it is short)
           vColor *= mix( vec3( 1. ), vec3( 2.5, 1.9, 2.6 ), mown );
           mvPosition = modelViewMatrix * mvPosition;
           gl_Position = projectionMatrix * mvPosition;`
        );
  };
  mat.customProgramCacheKey = () => 'tallgrass';
  const q = new THREE.Object3D(),
    c = new THREE.Color(),
    // light and shade in wide soft patches, as on a real lawn, no lines
    LIGHT = new THREE.Color('#ffffff'),
    SHADE = new THREE.Color('#cfe3c4'),
    soft = (x, z) =>
      0.5 + 0.25 * (Math.sin(x * 0.55 + Math.sin(z * 0.41) * 1.7) + Math.sin(z * 0.62 + Math.sin(x * 0.33 + 2) * 1.9)),
    // daisies stand together, here and there
    daisy = (x, z) => Math.sin(x * 0.9 + 1.3 * Math.sin(z * 0.7)) * Math.sin(z * 0.8 + 0.6) > 0.72;
  for (const i of turn) {
    const [x, z, h] = at[i];
    kind[i] = daisy(x, z) && R() < (loose ? 0.18 : 0.5) ? KINDS - 1 : Math.floor(R() * (KINDS - 1));
    const bloom = daisies && kind[i] === KINDS - 1;
    q.position.set(x, ground(x, z), z);
    q.rotation.y = (R() - 0.5) * 0.7;
    // (a loose tuft keeps its shape when it is low: squeezed flat, its blades were one low strip)
    // (narrow: that makes its blades thin, and lets each lean by itself)
    q.scale.set(loose && !bloom ? 0.24 + h * 0.3 : 0.8 + h * 0.3, loose && bloom ? Math.max(h, Math.min(0.75, h * 1.5)) : h, 1);
    if (loose) q.rotation.y = (R() - 0.5) * 1.3;
    q.updateMatrix();
    q.matrix.toArray(stands, i * 16);
    c.copy(SHADE)
      .lerp(LIGHT, soft(x, z))
      .multiplyScalar(0.94 + R() * 0.06)
      .toArray(colours, i * 3);
  }
  const squares = [];
  for (let from = 0; from < at.length; ) {
    let till = from;
    while (till < at.length && squareOf(at[till]) === squareOf(at[from])) till++;
    const own = new THREE.BufferGeometry(),
      part = (a, size) => new THREE.InstancedBufferAttribute(a.subarray(from * size, till * size), size),
      lean = part(aside, 2),
      short = part(gone, 1);
    own.index = geo.index;
    for (const k of ['position', 'normal', 'uv']) own.setAttribute(k, geo.attributes[k]);
    lean.setUsage(THREE.DynamicDrawUsage);
    short.setUsage(THREE.DynamicDrawUsage);
    own.setAttribute('aside', lean);
    own.setAttribute('gone', short);
    own.setAttribute('kind', part(kind, 1));
    const mesh = new THREE.InstancedMesh(own, mat, 0);
    mesh.instanceMatrix = part(stands, 16);
    mesh.instanceColor = part(colours, 3);
    mesh.count = till - from;
    // (as high as the tallest, and leaning over)
    const room = new THREE.Box3();
    for (let i = from; i < till; i++) {
      const [x, z, h] = at[i],
        y = ground(x, z);
      room.expandByPoint(q.position.set(x - 1, y - 0.5, z - 1));
      room.expandByPoint(q.position.set(x + 1, y + TALL * h + 0.5, z + 1));
    }
    mesh.boundingSphere = room.getBoundingSphere(new THREE.Sphere());
    mesh.receiveShadow = true;
    mesh.castShadow = false;
    mesh.userData.live = mesh.userData.walkIn = true;
    mesh.raycast = () => {};
    root.add(mesh);
    squares.push({ till, lean, short });
    from = till;
  }
  /** the square tuft `i` stands in */
  const squareAt = i => squares.find(s => i < s.till);

  /* ---------------- who walks through it ---------------- */
  const was = new Map();
  let quiet = 0;
  // the tufts by the step they stand in
  const byStep = new Map(),
    stepOf = (x, z) => Math.floor(x) * 4096 + Math.floor(z);
  at.forEach(([x, z], i) => {
    const k = stepOf(x, z);
    if (!byStep.has(k)) byStep.set(k, []);
    byStep.get(k).push(i);
  });
  // `speed`: how fast its top moves; `to`: where it is pushed just now
  const speed = new Float32Array(at.length * 2),
    to = new Float32Array(at.length * 2);
  const brush = (who, x, z) => {
    const o = was.get(who) || { x, z },
      l = Math.hypot(x - o.x, z - o.z),
      // (it goes along with her a little, and more to the side)
      [ax, az] = l > 0.004 && l < 1 ? [(x - o.x) / l, (z - o.z) / l] : [0, 0];
    was.set(who, { x, z });
    for (let a = Math.floor(x - BRUSH); a <= Math.floor(x + BRUSH); a++)
      for (let b = Math.floor(z - BRUSH); b <= Math.floor(z + BRUSH); b++)
        for (const i of byStep.get(stepOf(a, b)) || []) {
          const u = at[i][0] - x,
            v = at[i][1] - z,
            d = Math.hypot(u, v);
          if (d >= BRUSH) continue;
          const s = Math.min(1, (1 - d / BRUSH) * 1.7),
            n = i * 2;
          to[n] += (u / (d + 0.03) + ax * 0.3) * s;
          to[n + 1] += (v / (d + 0.03) + az * 0.3) * s;
          awake.add(n);
        }
    return l;
  };
  const spring = dt => {
    // (small steps: a stiff spring in one long step flies off)
    const parts = Math.max(1, Math.ceil(dt / 0.012)),
      h = Math.min(dt, 0.06) / parts;
    const changed = new Set();
    for (const n of awake) {
      changed.add(squareAt(n / 2));
      const l = Math.max(1, Math.hypot(to[n], to[n + 1])),
        u = to[n] / l,
        v = to[n + 1] / l;
      for (let k = 0; k < parts; k++) {
        speed[n] += ((u - aside[n]) * SPRING - speed[n] * DAMP) * h;
        speed[n + 1] += ((v - aside[n + 1]) * SPRING - speed[n + 1] * DAMP) * h;
        aside[n] += speed[n] * h;
        aside[n + 1] += speed[n + 1] * h;
      }
      to[n] = to[n + 1] = 0;
      if (!u && !v && Math.hypot(aside[n], aside[n + 1]) < 0.02 && Math.hypot(speed[n], speed[n + 1]) < 0.2) {
        aside[n] = aside[n + 1] = speed[n] = speed[n + 1] = 0;
        awake.delete(n);
      }
    }
    for (const s of changed) s.lean.needsUpdate = true;
  };
  return {
    tufts: at.length,
    mow(x, z, r) {
      let fresh = 0;
      for (let a = Math.floor(x - r); a <= Math.floor(x + r); a++)
        for (let b = Math.floor(z - r); b <= Math.floor(z + r); b++)
          for (const i of byStep.get(stepOf(a, b)) || []) {
            if (Math.hypot(at[i][0] - x, at[i][1] - z) > r) continue;
            if (gone[i] < 0.5) fresh++;
            mown.set(i, 0);
          }
      return fresh;
    },
    step({ dt }) {
      const near = [
        ...movers(S).map(f => [f, f.x - ox, f.z - oz, f.y + (f.lift || 0) - ground(f.x - ox, f.z - oz)]),
        ...walkers().map((p, i) => [i, p[0], p[1], 0])
      ];
      let rustle = false;
      for (const [who, x, z, y] of near) {
        if (y > 0.35 || x < x0 - 1 || x > x1 + 1 || z < z0 - 1 || z > z1 + 1) {
          was.delete(who);
          continue;
        }
        const l = brush(who, x, z);
        if (who === girl && l > 0.01 && high(x, z) > 0.3) rustle = true;
      }
      quiet -= dt;
      if (rustle && quiet <= 0) {
        quiet = 0.42;
        sfx.rustle(0.35);
      }
      const ease = u => ((u = Math.min(1, Math.max(0, u))), u * u * (3 - 2 * u));
      for (const [i, t] of mown) {
        const now = t + dt,
          v = 2 - ease((now - BARE) / SPROUT) - ease((now - SHORT) / GROW);
        if (v > 0) mown.set(i, now);
        else mown.delete(i);
        if (v === gone[i]) continue;
        gone[i] = v;
        squareAt(i).short.needsUpdate = true;
      }
      if (awake.size) spring(dt);
    }
  };
}
