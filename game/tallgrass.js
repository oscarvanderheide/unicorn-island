// Grass to walk through: cut-paper tufts that stay where they stand, bend away from whoever walks through and slowly stand up again. No wind.
//   tallGrass(S, { box, high, hues, daisies })   one drawing on the screen for all of it, however many tufts
//     box    [x0, z0, x1, z1], the set's measure: where there may be grass
//     high   (x, z) => how high it stands there, 0 none .. 1 up to her knees (more is longer grass)
//     ground (x, z) => how high the land lies there (0)
//     hues   the greens of the fan behind and the one before it, each with its cut edge; `daisies`: false for none, or [petals, heart], their colours
//     fine   true: loose thin blades, each cut by itself, instead of the garden's broad fans (those read as little crowns on a plain lawn)
//     .mow(x, z, r)   cuts it short there (mower.js) and says how many quarter steps were still long; it is long again after some 15 seconds
//     loose  with `fine`: only a few blades in a tuft, each standing by itself with lawn between them
//     walkers () => [[x, z, r]]: who else than the girls and the unicorn walks through it (the set's measure)
// How it bends: a small sheet over the box remembers for every quarter of a step which way the grass lies and how flat; whoever walks presses on it, and every
// frame it rises a little. The card of a tuft looks its bend up in that sheet by itself, so a thousand tufts cost no more thought than ten.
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
  RISE = 0.28,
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
    lie = new Float32Array(nx * nz * 2),
    bytes = new Uint8Array(nx * nz * 4).fill(128),
    pressed = new THREE.DataTexture(bytes, nx, nz, THREE.RGBAFormat);
  pressed.magFilter = pressed.minFilter = THREE.LinearFilter;
  pressed.needsUpdate = true;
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
  const geo = new THREE.PlaneGeometry(WIDE, TALL, 1, 3);
  geo.translate(0, TALL / 2, 0);
  // (lit as the lawn is, not as a card that stands up)
  const n = geo.attributes.normal;
  for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 0.94, 0.34);
  const kind = new Float32Array(at.length);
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
      'attribute float kind; uniform sampler2D uLie; uniform vec4 uBox;\n' +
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
           vec2 foot = instanceMatrix[3].xz;
           vec2 lie = ( texture2D( uLie, ( foot - uBox.xy ) / uBox.zw ).rg - .502 ) * 2. * ( 1. - mown );
           float up = position.y / ${TALL.toFixed(2)}, flat1 = min( 1., length( lie ) );
           mvPosition.xz += lie * up * ( .25 + .75 * up ) * .42;
           mvPosition.y -= ( mvPosition.y - instanceMatrix[3].y ) * flat1 * .86;
           // (pressed down it lies in its own shade: that is the trail behind her)
           // (cut, it has the colour of the plain lawn: it shows because it is short)
           vColor *= ( 1. - .3 * flat1 ) * mix( vec3( 1. ), vec3( 1.12, 1.05, 1.2 ), mown );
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
    q.position.set(x, ground(x, z), z);
    q.rotation.y = (R() - 0.5) * 0.7;
    // (a loose tuft keeps its shape when it is low: squeezed flat, its blades were one low strip)
    q.scale.set(loose ? 0.4 + h * 0.5 : 0.8 + h * 0.3, h, 1);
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
    kind[i] = daisy(x, z) && R() < 0.5 ? KINDS - 1 : Math.floor(R() * (KINDS - 1));
  });
  mesh.receiveShadow = true;
  mesh.castShadow = false;
  mesh.frustumCulled = false;
  mesh.userData.live = mesh.userData.walkIn = true;
  mesh.raycast = () => {};
  root.add(mesh);

  /* ---------------- who walks through it ---------------- */
  const was = new Map();
  let quiet = 0;
  const press = (x, z, r, dx, dz, dt) => {
    const i0 = Math.max(0, Math.floor((x - r - x0) / CELL)),
      i1 = Math.min(nx - 1, Math.ceil((x + r - x0) / CELL)),
      k0 = Math.max(0, Math.floor((z - r - z0) / CELL)),
      k1 = Math.min(nz - 1, Math.ceil((z + r - z0) / CELL));
    for (let k = k0; k <= k1; k++)
      for (let i = i0; i <= i1; i++) {
        const cx = x0 + (i + 0.5) * CELL - x,
          cz = z0 + (k + 0.5) * CELL - z,
          d = Math.hypot(cx, cz);
        if (d > r) continue;
        // away from her, and along with where she goes
        let u = cx / (d + 0.12) + dx * 0.8,
          v = cz / (d + 0.12) + dz * 0.8;
        const l = Math.hypot(u, v) || 1,
          s = Math.min(1, (1 - d / r) * 3.2),
          n = (k * nx + i) * 2,
          now = Math.hypot(lie[n], lie[n + 1]);
        if (s < now) continue;
        const e = 1 - Math.exp(-dt * 16);
        lie[n] += ((u / l) * s - lie[n]) * e;
        lie[n + 1] += ((v / l) * s - lie[n + 1]) * e;
        awake.add(n);
      }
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
      const near = [
        ...movers(S).map(f => [f, f.x - ox, f.z - oz, f === girl || f === S.uni ? 0.62 : 0.56, f.y + (f.lift || 0) - ground(f.x - ox, f.z - oz)]),
        ...walkers().map((p, i) => [i, p[0], p[1], p[2], 0])
      ];
      let rustle = false;
      for (const [who, x, z, r, y] of near) {
        const o = was.get(who) || [x, z];
        was.set(who, [x, z]);
        if (y > 0.35 || x < x0 - 1 || x > x1 + 1 || z < z0 - 1 || z > z1 + 1) continue;
        const dx = x - o[0],
          dz = z - o[1],
          l = Math.hypot(dx, dz);
        press(x, z, r, l > 0.004 ? dx / l : 0, l > 0.004 ? dz / l : 0, dt);
        if (who === girl && l > 0.01 && high(x, z) > 0.3) rustle = true;
      }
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
      const fall = Math.exp(-dt * RISE);
      for (const n of awake) {
        const l = Math.hypot(lie[n], lie[n + 1]),
          // (slowly at first, and at the end not for ever)
          to = Math.max(0, l * fall - dt * 0.05),
          k = l ? to / l : 0;
        lie[n] *= k;
        lie[n + 1] *= k;
        bytes[n * 2] = 128 + Math.round(lie[n] * 127);
        bytes[n * 2 + 1] = 128 + Math.round(lie[n + 1] * 127);
        if (to < 0.004) awake.delete(n);
      }
      pressed.needsUpdate = true;
    }
  };
}
