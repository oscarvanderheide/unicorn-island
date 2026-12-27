// Grass to walk through: cut-paper tufts that stay where they stand, keep the small footprints of whoever walks through and stand up again within some
// seconds. It does not part for anybody: only what is under a foot lies down. Flowers
// are never trodden on: a tuft with flowers in it leans aside for whoever passes. No wind.
//   tallGrass(S, { box, high, hues, daisies })   one drawing on the screen for all of it, however many tufts
//     box    [x0, z0, x1, z1], the set's measure: where there may be grass
//     high   (x, z) => how high it stands there, 0 none .. 1 up to her knees (more is longer grass)
//     ground (x, z) => how high the land lies there (0)
//     hues   the greens of the fan behind and the one before it, each with its cut edge; `daisies`: false for none, or [petals, heart], their colours
//     fine   true: loose thin blades, each cut by itself, instead of the garden's broad fans (those read as little crowns on a plain lawn)
//     .mow(x, z, r)   cuts it short there (mower.js) and says how many quarter steps were still long; it is long again after some 15 seconds
//     loose  with `fine`: only a few blades in a tuft, each standing by itself with lawn between them
//     walkers () => [[x, z]]: who else than the girls and the unicorn walks through it (the set's measure)
// How it bends: every tuft carries which way it lies and how flat. A foot that is put down presses the few tufts under it, and those rise a little every frame;
// all the others cost nothing. What is mown is kept in a small sheet over the box, for every quarter of a step.
import { THREE, PAPER, rng } from './kit.js';
import { movers } from './walkfx.js';

// the last of them has daisies in it
const KINDS = 5,
  W = 150,
  H = 100,
  // a tuft's card in steps
  TALL = 0.46,
  WIDE = (TALL * W) / H,
  CELL = 0.25,
  // how long it lies before it stands again
  RISE = 0.4,
  EVEN = 0.08,
  // a footprint: how far it reaches [along, across], from the garden's broad tufts to the forest's loose blades: no longer than there is
  // grass left standing before the next one, or the prints run together into a flat trail. How far the feet stand apart, and one step
  FOOT = { broad: [0.42, 0.42], fine: [0.34, 0.26], loose: [0.25, 0.15] },
  // (in grass over her knees wider, and more on the side of the camera: or the grass before it hides every print, and her legs)
  DEEPER = 0.2,
  APART = 0.15,
  STEP = 0.58,
  // being tried (?wobble on the address): no prints. The blades somebody brushes past swing aside, and once they are free they swing back past
  // upright and settle within about a second. BRUSH: how near; SPRING, DAMP: how fast it swings, and how soon it is still
  WOBBLE = typeof location !== 'undefined' && /[?&]wobble\b/.test(location.search),
  BRUSH = 0.62,
  SPRING = 95,
  DAMP = 3.4,
  // how near somebody comes before a flower leans aside
  ROOM = 0.62,
  // cut grass: how long it stays short, and how long it then takes to grow
  SHORT = 12,
  GROW = 4;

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

  /* ---------------- the sheet that remembers ---------------- */
  const nx = Math.ceil((x1 - x0) / CELL),
    nz = Math.ceil((z1 - z0) / CELL),
    bytes = new Uint8Array(nx * nz * 4).fill(128),
    pressed = new THREE.DataTexture(bytes, nx, nz, THREE.RGBAFormat);
  pressed.magFilter = pressed.minFilter = THREE.LinearFilter;
  pressed.needsUpdate = true;
  // (the tufts that lie, till they stand again)
  const awake = new Set(),
    // (the sheet's blue: how much is cut off. `mown`: which cells, and how long ago)
    mown = new Map();
  for (let i = 2; i < bytes.length; i += 4) bytes[i] = 0;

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
    // (which way each lies or leans; and a 1 for a tuft with flowers in it)
    aside = new Float32Array(at.length * 3),
    lean = new THREE.InstancedBufferAttribute(aside, 3),
    blooms = [];
  lean.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('aside', lean);
  geo.setAttribute('kind', new THREE.InstancedBufferAttribute(kind, 1));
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
    sh.uniforms.uLie = { value: pressed };
    sh.uniforms.uBox = { value: new THREE.Vector4(x0, z0, nx * CELL, nz * CELL) };
    sh.vertexShader =
      'attribute float kind; attribute vec3 aside; uniform sampler2D uLie; uniform vec4 uBox;\n' +
      sh.vertexShader
        .replace(
          '#include <uv_vertex>',
          `#include <uv_vertex>\n vMapUv.x = ( vMapUv.x + kind ) / ${KINDS}.;
           // (cut: only the foot of its drawing is left, with a straight edge)
           float mown = texture2D( uLie, ( instanceMatrix[3].xz - uBox.xy ) / uBox.zw ).b, keep = 1. - .8 * mown;
           vMapUv.y *= keep;`
        )
        .replace(
          '#include <project_vertex>',
          `vec4 mvPosition = instanceMatrix * vec4( transformed.x, transformed.y * keep, transformed.z, 1. );
           vec2 lie = aside.xy * ( 1. - mown ) * ( 1. - aside.z ), over = aside.xy * aside.z;
           float up = position.y / ${TALL.toFixed(2)}, flat1 = min( 1., length( lie ) );
           mvPosition.xz += lie * up * ( .25 + .75 * up ) * .42;
           mvPosition.y -= ( mvPosition.y - instanceMatrix[3].y ) * flat1 * .86;
           // (flowers: over to the side, their heads up)
           mvPosition.xz += over * up * up * ${WOBBLE ? '.52' : '.34'};
           ${WOBBLE ? '// (a bent blade catches the light on one side and lies in shade on the other: that shows the swing)\n vColor *= 1. + .3 * over.x - .2 * over.y;' : ''}
           mvPosition.y -= up * dot( over, over ) * .1;
           // (pressed down it lies in its own shade: that is the trail behind her)
           // (cut, it has the colour of the plain lawn: it shows because it is short)
           vColor *= ( 1. - .46 * flat1 ) * mix( vec3( 1. ), vec3( 1.12, 1.05, 1.2 ), mown );
           mvPosition = modelViewMatrix * mvPosition;
           gl_Position = projectionMatrix * mvPosition;`
        );
  };
  mat.customProgramCacheKey = () => 'tallgrass';
  const mesh = new THREE.InstancedMesh(geo, mat, at.length),
    q = new THREE.Object3D(),
    c = new THREE.Color(),
    // light and shade in wide soft patches, as on a real lawn, no lines
    LIGHT = new THREE.Color('#ffffff'),
    SHADE = new THREE.Color('#cfe3c4'),
    soft = (x, z) =>
      0.5 + 0.25 * (Math.sin(x * 0.55 + Math.sin(z * 0.41) * 1.7) + Math.sin(z * 0.62 + Math.sin(x * 0.33 + 2) * 1.9)),
    // daisies stand together, here and there
    daisy = (x, z) => Math.sin(x * 0.9 + 1.3 * Math.sin(z * 0.7)) * Math.sin(z * 0.8 + 0.6) > 0.72;
  at.forEach(([x, z, h], i) => {
    kind[i] = daisy(x, z) && R() < (loose ? 0.18 : 0.5) ? KINDS - 1 : Math.floor(R() * (KINDS - 1));
    const bloom = daisies && kind[i] === KINDS - 1;
    q.position.set(x, ground(x, z), z);
    q.rotation.y = (R() - 0.5) * 0.7;
    // (a loose tuft keeps its shape when it is low: squeezed flat, its blades were one low strip)
    // (narrow: that makes its blades thin, and lets one foot press down only what is under it)
    q.scale.set(loose && !bloom ? 0.24 + h * 0.3 : 0.8 + h * 0.3, loose && bloom ? Math.max(h, Math.min(0.75, h * 1.5)) : h, 1);
    if (loose) q.rotation.y = (R() - 0.5) * 1.3;
    q.updateMatrix();
    mesh.setMatrixAt(i, q.matrix);
    mesh.setColorAt(
      i,
      c
        .copy(SHADE)
        .lerp(LIGHT, soft(x, z))
        .multiplyScalar(0.94 + R() * 0.06)
    );
    if (WOBBLE) aside[i * 3 + 2] = 1;
    if (bloom) {
      aside[i * 3 + 2] = 1;
      blooms.push([x, z, i * 3]);
    }
  });
  mesh.receiveShadow = true;
  mesh.castShadow = false;
  mesh.frustumCulled = false;
  mesh.userData.live = mesh.userData.walkIn = true;
  mesh.raycast = () => {};
  root.add(mesh);

  /* ---------------- the prints on the ground, between loose blades ---------------- */
  // so low and thin a grass shows no print by itself: a darker mark lies in it, a shoe's or a small round hoof's, and pales as the blades stand up
  const MARKS = 60,
    shoe = new THREE.Shape(),
    marks = [];
  let marksMesh = null,
    turn = 0;
  if (loose && !WOBBLE) {
    // (pointing to +y: the ball of the foot broad, the heel narrower)
    shoe.moveTo(0, 0.15);
    shoe.bezierCurveTo(0.085, 0.15, 0.08, 0.02, 0.05, -0.03);
    shoe.bezierCurveTo(0.075, -0.15, -0.075, -0.15, -0.05, -0.03);
    shoe.bezierCurveTo(-0.08, 0.02, -0.085, 0.15, 0, 0.15);
    const flat = new THREE.ShapeGeometry(shoe, 6);
    flat.rotateX(-Math.PI / 2);
    // (it multiplies what lies under it: white is no mark at all)
    marksMesh = new THREE.InstancedMesh(
      flat,
      new THREE.MeshBasicMaterial({
        transparent: true,
        depthWrite: false,
        toneMapped: false,
        fog: false,
        blending: THREE.CustomBlending,
        blendSrc: THREE.DstColorFactor,
        blendDst: THREE.ZeroFactor,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2
      }),
      MARKS
    );
    marksMesh.frustumCulled = false;
    marksMesh.userData.live = marksMesh.userData.walkIn = true;
    marksMesh.raycast = () => {};
    q.scale.setScalar(0);
    q.updateMatrix();
    for (let i = 0; i < MARKS; i++) {
      marksMesh.setMatrixAt(i, q.matrix);
      marksMesh.setColorAt(i, LIGHT);
    }
    root.add(marksMesh);
  }
  const mark = (x, z, dx, dz, hoof) => {
    if (!marksMesh || high(x, z) < 0.05) return;
    const i = turn++ % MARKS;
    q.position.set(x, ground(x, z) + 0.022, z);
    q.rotation.set(0, Math.atan2(-dx, -dz), 0);
    q.scale.set(hoof ? 1 : 0.86, 1, hoof ? 0.5 : 1);
    q.updateMatrix();
    marksMesh.setMatrixAt(i, q.matrix);
    marksMesh.instanceMatrix.needsUpdate = true;
    marks[i] = 1;
  };
  const DARK = new THREE.Color(0.52, 0.66, 0.5);
  const marksStep = dt => {
    let any = false;
    for (let i = 0; i < marks.length; i++) {
      if (!marks[i]) continue;
      marks[i] = Math.max(0, marks[i] - dt / 5);
      marksMesh.setColorAt(i, c.copy(LIGHT).lerp(DARK, Math.min(1, marks[i] * 1.6)));
      any = true;
    }
    if (any) marksMesh.instanceColor.needsUpdate = true;
  };

  /* ---------------- who walks through it ---------------- */
  const was = new Map();
  let quiet = 0;
  // the tufts by the step they stand in
  const byStep = new Map(),
    stepOf = (x, z) => Math.floor(x) * 4096 + Math.floor(z);
  at.forEach(([x, z], i) => {
    if (aside[i * 3 + 2] && !WOBBLE) return;
    const k = stepOf(x, z);
    if (!byStep.has(k)) byStep.set(k, []);
    byStep.get(k).push(i);
  });
  // one foot on the ground: the tufts under it lie down the way she goes, those just round it a little
  const print = FOOT[loose ? 'loose' : fine ? 'fine' : 'broad'];
  const press = (x, z, dx, dz, deep, dt) => {
    const e = 1 - Math.exp(-dt * 14),
      [long, wide] = print.map(v => v + deep),
      r = Math.max(long, wide);
    for (let a = Math.floor(x - r); a <= Math.floor(x + r); a++)
      for (let b = Math.floor(z - r); b <= Math.floor(z + r); b++)
        for (const i of byStep.get(stepOf(a, b)) || []) {
          const u = at[i][0] - x,
            v = at[i][1] - z,
            s = Math.min(1, (1 - Math.hypot((u * dx + v * dz) / long, (u * dz - v * dx) / wide)) * (loose ? 3 : 2)),
            n = i * 3;
          if (s <= 0 || s < Math.hypot(aside[n], aside[n + 1])) continue;
          aside[n] += (dx * s - aside[n]) * e;
          aside[n + 1] += (dz * s - aside[n + 1]) * e;
          awake.add(n);
        }
  };
  // the wobble: each tuft a small spring. `speed`: how fast its top moves; `to`: where it is pushed just now
  const speed = WOBBLE ? new Float32Array(at.length * 3) : null,
    to = WOBBLE ? new Float32Array(at.length * 3) : null;
  let walked = 0;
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
            n = i * 3;
          to[n] += (u / (d + 0.03) + ax * 0.6) * s;
          to[n + 1] += (v / (d + 0.03) + az * 0.6) * s;
          awake.add(n);
        }
    // (now and then a few snippets hop up at her feet)
    if (who === girl && l < 1 && high(x, z) > 0.2 && (walked += l) > 1.7) {
      walked = 0;
      // (light: the grass's own greens were black on their shadow side)
      S.confetti(x + ox, ground(x, z) + 0.1, z + oz, ['#e4f5ac', '#d3ea94', '#c6e084'], 3, undefined, 0.9);
    }
    return l;
  };
  const spring = dt => {
    // (small steps: a stiff spring in one long step flies off)
    const parts = Math.max(1, Math.ceil(dt / 0.012)),
      h = Math.min(dt, 0.06) / parts;
    for (const n of awake) {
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
    lean.needsUpdate = true;
  };
  // left, right, left: every step puts the other foot down, and it stays there until its next turn
  const tread = (who, x, z, dt) => {
    let o = was.get(who);
    if (!o || Math.hypot(x - o.x, z - o.z) > 1) was.set(who, (o = { x, z, dx: 0, dz: -1, gone: STEP, side: 1, feet: [] }));
    const l = Math.hypot(x - o.x, z - o.z);
    if (l > 0.004) {
      o.dx = (x - o.x) / l;
      o.dz = (z - o.z) / l;
    }
    o.x = x;
    o.z = z;
    o.gone += l;
    if (o.gone >= STEP) {
      o.gone = 0;
      o.side = -o.side;
      const deep = DEEPER * Math.min(1, Math.max(0, (high(x, z) - 0.5) / 0.7));
      mark(x - o.dz * APART * o.side, z + o.dx * APART * o.side, o.dx, o.dz, who === S.uni);
      o.feet = [...o.feet.slice(-1), [x - o.dz * APART * o.side, z + o.dx * APART * o.side + deep * 0.7, o.dx, o.dz, deep]];
    }
    for (const f of o.feet) press(...f, dt);
    return l;
  };
  return {
    tufts: at.length,
    mow(x, z, r) {
      let fresh = 0;
      for (let k = Math.max(0, Math.floor((z - r - z0) / CELL)); k <= Math.min(nz - 1, (z + r - z0) / CELL); k++)
        for (let i = Math.max(0, Math.floor((x - r - x0) / CELL)); i <= Math.min(nx - 1, (x + r - x0) / CELL); i++) {
          const cx = x0 + (i + 0.5) * CELL,
            cz = z0 + (k + 0.5) * CELL,
            n = k * nx + i;
          if (Math.hypot(cx - x, cz - z) > r) continue;
          if (bytes[n * 4 + 2] < 128 && high(cx, cz) > 0.05) fresh++;
          mown.set(n, 0);
        }
      return fresh;
    },
    step({ dt }) {
      marksStep(dt);
      const near = [
        ...movers(S).map(f => [f, f.x - ox, f.z - oz, f.y + (f.lift || 0) - ground(f.x - ox, f.z - oz)]),
        ...walkers().map((p, i) => [i, p[0], p[1], 0])
      ];
      let rustle = false;
      const passing = [];
      for (const [who, x, z, y] of near) {
        if (y > 0.35 || x < x0 - 1 || x > x1 + 1 || z < z0 - 1 || z > z1 + 1) {
          was.delete(who);
          continue;
        }
        const l = WOBBLE ? brush(who, x, z) : tread(who, x, z, dt);
        passing.push([x, z]);
        if (who === girl && l > 0.01 && high(x, z) > 0.3) rustle = true;
      }
      // flowers go aside quickly and come back slowly
      let leans = false;
      for (const [x, z, n] of WOBBLE ? [] : blooms) {
        let u = 0,
          v = 0;
        for (const [px, pz] of passing) {
          const d = Math.hypot(x - px, z - pz);
          if (d > ROOM) continue;
          const k = Math.min(1, (1 - d / ROOM) * 1.8) / (d + 0.02);
          u += (x - px) * k;
          v += (z - pz) * k;
        }
        if (!u && !v && !aside[n] && !aside[n + 1]) continue;
        const e = 1 - Math.exp(-dt * (u || v ? 9 : 1.8)),
          m = Math.max(1, Math.hypot(u, v));
        aside[n] += (u / m - aside[n]) * e;
        aside[n + 1] += (v / m - aside[n + 1]) * e;
        if (!u && !v && Math.hypot(aside[n], aside[n + 1]) < 0.01) aside[n] = aside[n + 1] = 0;
        leans = true;
      }
      if (leans || awake.size) lean.needsUpdate = true;
      quiet -= dt;
      if (rustle && quiet <= 0) {
        quiet = 0.42;
        sfx.rustle(0.35);
      }
      for (const [n, t] of mown) {
        const k = Math.min(1, Math.max(0, (t + dt - SHORT) / GROW));
        bytes[n * 4 + 2] = Math.round(255 * (1 - k * k * (3 - 2 * k)));
        if (k < 1) mown.set(n, t + dt);
        else mown.delete(n);
        pressed.needsUpdate = true;
      }
      if (!awake.size) return;
      if (WOBBLE) return spring(dt);
      const fall = Math.exp(-dt * RISE);
      for (const n of awake) {
        const l = Math.hypot(aside[n], aside[n + 1]),
          // (slowly at first, and at the end not for ever)
          to = Math.max(0, l * fall - dt * EVEN),
          k = l ? to / l : 0;
        aside[n] *= k;
        aside[n + 1] *= k;
        if (!to) awake.delete(n);
      }
    }
  };
}
