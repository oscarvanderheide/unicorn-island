// Sand that can be dug (Oscar, 2026-12-23, about the beach: "the way the sort of pile of sand grows and the hole in the sand, they
// need to be reworked"). The dry sand is one flat card; where somebody digs, a piece of that card is left out and a small sheet of
// sand lies in its place, over a grid of heights. A scoop takes sand out of the grid, a crumb that lands puts it back in, and sand
// that lies too steep slides, so a hole gets its slope and a heap its shape by themselves, and two holes side by side run into one
// another. What is dug up is dark and damp, and dries as it lies. She walks on the same grid (`at`), down into a hole and over a heap.
//   const sand = sandField(S, { y, box: [x0, z0, x1, z1], inside, open, ground: [materials], floor: mesh })
//   sand.scoop(x, z, r, d)   take a bowl out of it, r wide and d deep in the middle; gives back how much sand that was
//   sand.pour(x, z, v, wet)  let v of it fall at a spot
//   sand.throw(from, to, v)  v of it through the air as loose crumbs, each landing where it lands
//   sand.crumbs(x, h, z, n, up)  a few loose crumbs that spring up and roll away (they add nothing)
//   sand.at(x, z)            how much higher (or lower) than the flat sand it is there
//   sand.level(x, z, r, k)   the wind smooths it: k (0 to 1) of what is there within r, back to how it lay at the start
//   sand.carve(box, fn)      what was dug before she came: fn(x, z) is how high it lies there. The wind leaves that be
//   sand.ease(box, fn, k)    k of the way to fn(x, z), there (water washing a gap wider)
// `over`: a slope beside the flat sand that belongs to it, { has(x, z), y(x, z), tone(x, z, colour) }: dug the same, on its own height
//   sand.tread(x, z, dt)     somebody walks over it: a heap is trodden down
import { THREE, sandMap, sandBump, makePaper } from './kit.js';

const CELL = 0.05, // the grid
  T = 8, // a tile of sheet is so many cells wide
  TV = T + 1,
  TILES = 300, // the most tiles that lie open at once
  LOOSE = 0.62, // how steep a heap lies (dry sand: about 32 degrees)
  FIRM = 1.9, // and the wall of a hole, in sand that was never moved
  FLOOR = -0.42, // no deeper than this (the card is 0.55 thick)
  CRUMBS = 420;
const DRY = new THREE.Color('#ecd3a0'),
  DAMP = new THREE.Color('#c79c5e'),
  WET = new THREE.Color('#8a5f36'),
  DARK = new THREE.Color('#5f3f25');

export function sandField(S, { y, box, inside, open, ground = [], floor, over = null }) {
  const [X0, Z0] = box,
    NX = Math.ceil((box[2] - X0) / CELL / T) * T + 1,
    NZ = Math.ceil((box[3] - Z0) / CELL / T) * T + 1,
    TX = (NX - 1) / T,
    TZ = (NZ - 1) / T,
    H = new Float32Array(NX * NZ),
    HOME = new Float32Array(NX * NZ), // how it lies when nobody has dug
    W = new Float32Array(NX * NZ), // how damp what lies there is
    pin = new Int8Array(NX * NZ), // 0 not asked yet, 1 sand that moves, 2 it stays flat (under the boards, at the edge)
    grain = new Float32Array(NX * NZ),
    slot = new Int16Array(TX * TZ).fill(-1),
    never = new Int8Array(TX * TZ);
  const under = (x, z) => (over && over.has(x, z) ? over.y(x, z) : 0);
  let seed = 4711;
  const R = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < grain.length; i++) grain[i] = R();
  const px = i => X0 + i * CELL,
    pz = k => Z0 + k * CELL,
    free = a => {
      if (!pin[a]) pin[a] = open(px(a % NX), pz(Math.floor(a / NX))) ? 1 : 2;
      return pin[a] === 1;
    };

  /* ---- the sheet: one mesh, a slot of corners for every open tile ---- */
  const geo = new THREE.BufferGeometry(),
    P = new THREE.BufferAttribute(new Float32Array(TILES * TV * TV * 3), 3),
    N = new THREE.BufferAttribute(new Float32Array(TILES * TV * TV * 3), 3),
    U = new THREE.BufferAttribute(new Float32Array(TILES * TV * TV * 2), 2),
    C = new THREE.BufferAttribute(new Float32Array(TILES * TV * TV * 3), 3),
    I = new Uint16Array(TILES * T * T * 6);
  for (const b of [P, N, U, C]) b.setUsage(THREE.DynamicDrawUsage);
  for (let s = 0, n = 0; s < TILES; s++)
    for (let k = 0; k < T; k++)
      for (let i = 0; i < T; i++) {
        const a = s * TV * TV + k * TV + i;
        // (the fold runs one way and the other by turns: no combed look on a slope)
        if ((i + k) % 2) I.set([a, a + TV, a + 1, a + 1, a + TV, a + TV + 1], n);
        else I.set([a, a + TV, a + TV + 1, a, a + TV + 1, a + 1], n);
        n += 6;
      }
  geo.setAttribute('position', P);
  geo.setAttribute('normal', N);
  geo.setAttribute('uv', U);
  geo.setAttribute('color', C);
  geo.setIndex(new THREE.BufferAttribute(I, 1));
  geo.setDrawRange(0, 0);
  const sheet = new THREE.Mesh(
    geo,
    makePaper('#ffffff', { map: sandMap, bump: sandBump, extra: { vertexColors: true } })
  );
  sheet.name = 'sandfield';
  sheet.castShadow = sheet.receiveShadow = true;
  // (its corners come and go: the whole field, for whether the camera sees it)
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3((box[0] + box[2]) / 2, y, (box[1] + box[3]) / 2), Math.hypot(box[2] - box[0], box[3] - box[1]) / 2 + 3);
  sheet.userData.live = true;
  // (she walks down into the hole and over the heap: footing.js)
  sheet.userData.walkIn = true;
  S.root.add(sheet);
  const slots = Array.from({ length: TILES }, () => null), // the tile that has it
    stale = new Set();
  let top = 0;

  /* ---- the card under it: left out where a tile lies ---- */
  const mask = new THREE.DataTexture(new Uint8Array(TX * TZ), TX, TZ, THREE.RedFormat, THREE.UnsignedByteType);
  mask.magFilter = mask.minFilter = THREE.NearestFilter;
  mask.unpackAlignment = 1;
  mask.needsUpdate = true;
  const uniforms = {
    uDug: { value: mask },
    uDugBox: { value: new THREE.Vector4(X0, Z0, TX * T * CELL, TZ * T * CELL) }
  };
  const leaveOut = m => {
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, uniforms);
      sh.vertexShader =
        'varying vec2 vDug;\n' +
        sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vDug = position.xz;');
      sh.fragmentShader =
        'varying vec2 vDug; uniform sampler2D uDug; uniform vec4 uDugBox;\n' +
        sh.fragmentShader.replace(
          'void main() {',
          `void main() {
            vec2 dugAt = ( vDug - uDugBox.xy ) / uDugBox.zw;
            if ( dugAt.x > 0. && dugAt.y > 0. && dugAt.x < 1. && dugAt.y < 1. ) {
              // (a hair's breadth of card stays under a tile's edge, or a line of nothing shows between the two)
              vec2 hair = .012 / uDugBox.zw;
              if ( texture2D( uDug, dugAt + hair ).r > .5 && texture2D( uDug, dugAt - hair ).r > .5 &&
                texture2D( uDug, dugAt + vec2( hair.x, -hair.y ) ).r > .5 && texture2D( uDug, dugAt + vec2( -hair.x, hair.y ) ).r > .5 ) discard;
            }`
        );
    };
    m.customProgramCacheKey = () => 'dug';
    m.needsUpdate = true;
    return m;
  };
  if (floor) {
    floor.material = [floor.material].flat().map(m => {
      const own = m.clone();
      own.userData = {};
      return leaveOut(own);
    });
    floor.customDepthMaterial = leaveOut(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }));
    // (glued to nothing: it has a paper of its own now; and her feet go by the grid)
    floor.userData.live = true;
    delete floor.userData.slab;
  }
  for (const m of ground) leaveOut(m);

  const openTile = (tx, tz) => {
    if (tx < 0 || tz < 0 || tx >= TX || tz >= TZ) return false;
    const t = tz * TX + tx;
    if (slot[t] >= 0) return true;
    if (never[t]) return false;
    // (a tile must lie wholly on the card, or it would stick out over its edge)
    for (let i = 0; i <= T; i += 2)
      for (const [a, b] of [
        [i, 0],
        [i, T],
        [0, i],
        [T, i]
      ])
        if (!inside(px(tx * T + a), pz(tz * T + b))) {
          never[t] = 1;
          return false;
        }
    const s = slots.indexOf(null);
    if (s < 0) return false;
    slots[s] = t;
    slot[t] = s;
    mask.image.data[t] = 255;
    mask.needsUpdate = true;
    stale.add(t);
    if (s >= top) geo.setDrawRange(0, (top = s + 1) * T * T * 6);
    return true;
  };
  const shutTile = t => {
    const s = slot[t];
    P.array.fill(0, s * TV * TV * 3, (s + 1) * TV * TV * 3);
    P.addUpdateRange(s * TV * TV * 3, TV * TV * 3);
    P.needsUpdate = true;
    slot[t] = -1;
    slots[s] = null;
    mask.image.data[t] = 0;
    mask.needsUpdate = true;
    stale.delete(t);
    while (top && slots[top - 1] === null) top--;
    geo.setDrawRange(0, top * T * T * 6);
  };

  // where it may still be sliding: [i0, k0, i1, k1], and for how long yet
  let live = null,
    slideT = 0,
    dryT = 0,
    rest = 0;
  const wake = (i0, k0, i1, k1) => {
    i0 = Math.max(1, i0);
    k0 = Math.max(1, k0);
    i1 = Math.min(NX - 2, i1);
    k1 = Math.min(NZ - 2, k1);
    live = live
      ? [Math.min(live[0], i0), Math.min(live[1], k0), Math.max(live[2], i1), Math.max(live[3], k1)]
      : [i0, k0, i1, k1];
    rest = 1.2;
  };
  /** the tiles round corner (i, k) are open, and are drawn anew. False where there can be none: what falls there is gone */
  const touch = (i, k) => {
    if (i < 1 || k < 1 || i > NX - 2 || k > NZ - 2) return false;
    let ok = true;
    // (a corner's slope reaches one cell further: its neighbours' light changes too)
    const x0 = Math.floor((i - 2) / T),
      x1 = Math.floor((i + 1) / T),
      z0 = Math.floor((k - 2) / T),
      z1 = Math.floor((k + 1) / T);
    for (let tz = z0; tz <= z1; tz++)
      for (let tx = x0; tx <= x1; tx++) {
        if (openTile(tx, tz)) stale.add(tz * TX + tx);
        else ok = false;
      }
    return ok;
  };
  const add = (a, v, wet) => {
    const i = a % NX,
      k = (a - i) / NX;
    if (!free(a) || !touch(i, k)) return false;
    if (v > 0 && wet !== undefined) {
      const lies = Math.max(0.012, H[a]);
      W[a] = Math.min(1, (W[a] * lies + wet * v * 1.6) / (lies + v * 1.6));
    }
    H[a] += v;
    return true;
  };

  const slide = () => {
    if (!live) return;
    const [i0, k0, i1, k1] = live;
    let moved = 0,
      m0 = NX,
      n0 = NZ,
      m1 = 0,
      n1 = 0;
    for (let k = k0; k <= k1; k++)
      for (let i = i0; i <= i1; i++) {
        const a = k * NX + i,
          h = H[a];
        // the steepest way down
        let best = 0,
          to = -1;
        for (let q = 0; q < 8; q++) {
          const di = DI[q],
            dk = DK[q],
            b = a + dk * NX + di,
            d = (h - H[b]) / (q < 4 ? CELL : CELL * 1.414);
          if (d > best) {
            best = d;
            to = b;
          }
        }
        if (to < 0) continue;
        // (what lies above the old ground is loose; the ground itself stands steeper. A little different at every spot, so
        // that no heap is a turned cone and no hole a bowl)
        const firm = Math.max(0, Math.min(1, (0.01 - h) / 0.03)),
          hold = (LOOSE + (FIRM - LOOSE) * firm) * (0.78 + 0.44 * grain[a]);
        if (best <= hold) continue;
        const v = Math.min(0.022, (best - hold) * CELL * 0.3);
        if (v < 0.0002) continue;
        if (!free(a)) continue;
        H[a] -= v;
        touch(i, k);
        add(to, v, W[a]);
        moved += v;
        if (i < m0) m0 = i;
        if (i > m1) m1 = i;
        if (k < n0) n0 = k;
        if (k > n1) n1 = k;
      }
    // (from now on only round where something slid)
    if (moved > 0.0003) {
      rest = 0.4;
      live = [Math.max(1, m0 - 3), Math.max(1, n0 - 3), Math.min(NX - 2, m1 + 3), Math.min(NZ - 2, n1 + 3)];
    }
  };
  const DI = [1, -1, 0, 0, 1, 1, -1, -1],
    DK = [0, 0, 1, -1, 1, -1, 1, -1];

  const c = new THREE.Color(),
    smooth = (a, b, v) => {
      v = Math.max(0, Math.min(1, (v - a) / (b - a)));
      return v * v * (3 - 2 * v);
    };
  const draw = t => {
    const s = slot[t],
      tx = t % TX,
      tz = (t - tx) / TX,
      sloping = over && [0, T].some(i => [0, T].some(k => over.has(px(tx * T + i), pz(tz * T + k))));
    let n = s * TV * TV;
    for (let k = tz * T; k <= tz * T + T; k++)
      for (let i = tx * T; i <= tx * T + T; i++, n++) {
        const a = k * NX + i,
          h = H[a],
          l = H[i ? a - 1 : a],
          r = H[i < NX - 1 ? a + 1 : a],
          b = H[k ? a - NX : a],
          f = H[k < NZ - 1 ? a + NX : a],
          x = px(i),
          z = pz(k),
          low = sloping ? under(x, z) : 0,
          nx = (l - r + (sloping ? under(x - CELL, z) - under(x + CELL, z) : 0)) / (2 * CELL),
          nz = (b - f + (sloping ? under(x, z - CELL) - under(x, z + CELL) : 0)) / (2 * CELL),
          m = 1 / Math.hypot(nx, 1, nz);
        P.setXYZ(n, x, y + low + h, z);
        N.setXYZ(n, nx * m, m, nz * m);
        U.setXY(n, px(i), -pz(k));
        // in the hole: damp under the crust, wet lower down, and dark at the bottom, where little light comes. A little
        // up and down along the wall, as layers of sand are
        const deep = -h + (grain[a] - 0.5) * 0.02,
          // (hollow: lower than what lies round it. The foot of a wall is darker than its top)
          round = (l + r + b + f) / 4 - h;
        c.copy(DRY);
        if (sloping && over.has(x, z)) over.tone(x, z, c);
        c.lerp(DAMP, Math.max(smooth(0.012, 0.07, deep), W[a] * smooth(0.0, 0.03, h)));
        c.lerp(WET, smooth(0.06, 0.2, deep)).lerp(DARK, smooth(0.2, 0.42, deep) * 0.75);
        if (h > 0) {
          // (dry too, a heap must stand out from the flat sand: a warmer tone, its crest light, a soft dark line at its foot)
          c.lerp(HEAP, 0.75 * smooth(0.008, 0.07, h) * (1 - W[a] * 0.6));
          c.lerp(DAMP, Math.min(0.5, Math.max(0, round) * 26));
        }
        if (round < 0 && h > 0) c.lerp(LIGHT, Math.min(0.45, -round * 24));
        C.setXYZ(n, c.r, c.g, c.b);
      }
  };
  const LIGHT = new THREE.Color('#fbeac2'),
    HEAP = new THREE.Color('#dcb878');

  /* ---- loose crumbs, in the air and rolling ---- */
  const crumbGeo = new THREE.IcosahedronGeometry(1, 0),
    crumbMesh = new THREE.InstancedMesh(
      crumbGeo,
      makePaper('#ffffff', { map: sandMap, bump: sandBump, extra: { emissive: new THREE.Color('#7a5f35'), emissiveIntensity: 0.6 } }),
      CRUMBS
    ),
    crumbs = [],
    o3 = new THREE.Object3D();
  crumbMesh.userData.live = crumbMesh.userData.walkIn = true;
  // (no shadows on one another: a load in the air turned into brown marbles)
  crumbMesh.castShadow = true;
  crumbMesh.frustumCulled = false;
  crumbMesh.count = 0;
  crumbMesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(CRUMBS * 3), 3);
  S.root.add(crumbMesh);
  const crumb = o => {
    if (crumbs.length >= CRUMBS) return o.v ? pour(o.x, o.z, o.v, o.wet) : undefined;
    crumbs.push({ tone: R(), r: R() * 6, w: (R() - 0.5) * 18, age: 0, lies: 0, ...o });
  };
  const at = (x, z) => {
    const u = (x - X0) / CELL,
      v = (z - Z0) / CELL;
    if (u < 0 || v < 0 || u >= NX - 1 || v >= NZ - 1) return 0;
    const i = Math.floor(u),
      k = Math.floor(v),
      p = u - i,
      q = v - k,
      a = k * NX + i;
    return (H[a] * (1 - p) + H[a + 1] * p) * (1 - q) + (H[a + NX] * (1 - p) + H[a + NX + 1] * p) * q;
  };
  const G = 9;
  const rolling = dt => {
    if (!crumbs.length && !crumbMesh.count) return;
    for (let n = crumbs.length - 1; n >= 0; n--) {
      const q = crumbs[n];
      q.age += dt;
      if (q.wait > 0) {
        q.wait -= dt;
        continue;
      }
      const g = at(q.x, q.z);
      if (!q.down) {
        q.vh -= G * dt;
        q.x += q.vx * dt;
        q.z += q.vz * dt;
        q.h += q.vh * dt;
        q.r += q.w * dt;
        if (q.h <= at(q.x, q.z) && q.vh < 0) {
          q.h = at(q.x, q.z);
          if (q.v) {
            // it lands: that much more sand there; a few go rolling on
            pour(q.x, q.z, q.v, q.wet, 3);
            q.v = 0;
            if (R() > 0.45) {
              crumbs.splice(n, 1);
              continue;
            }
            q.s *= 0.55;
          }
          q.down = true;
          q.vx *= 0.35;
          q.vz *= 0.35;
        }
      } else {
        // down the slope it lies on, slower and slower; then it lies there a while, and is sand like the rest
        const e = CELL,
          gx = (at(q.x + e, q.z) - at(q.x - e, q.z)) / (2 * e),
          gz = (at(q.x, q.z + e) - at(q.x, q.z - e)) / (2 * e),
          drag = Math.exp(-3.2 * dt);
        q.vx = (q.vx - gx * 5 * dt) * drag;
        q.vz = (q.vz - gz * 5 * dt) * drag;
        q.x += q.vx * dt;
        q.z += q.vz * dt;
        q.h = g;
        const v = Math.hypot(q.vx, q.vz);
        q.r -= (Math.sign(q.vx) * v * dt) / q.s;
        if (v < 0.05) q.lies += dt;
        if (q.lies > 0.8) q.s -= dt * 0.03;
        if (q.s < 0.006 || q.age > 9) crumbs.splice(n, 1);
      }
    }
    let n = 0;
    for (const q of crumbs) {
      if (q.wait > 0) continue;
      o3.position.set(q.x, y + q.h + q.s * 0.5, q.z);
      if (q.down) {
        o3.rotation.set(q.r * 0.6, 0.4, -q.r);
        o3.scale.set(q.s * 1.15, q.s * 0.8, q.s);
      } else {
        // (in the air it is drawn out along its way, the more the faster: sand, not marbles)
        const v = Math.hypot(q.vx, q.vh);
        o3.rotation.set(0, 0, Math.atan2(q.vh, q.vx));
        o3.scale.set(q.s * (1 + Math.min(1.1, v * 0.32)), q.s * 0.75, q.s);
      }
      o3.updateMatrix();
      crumbMesh.setMatrixAt(n, o3.matrix);
      c.copy(DRY).lerp(DAMP, q.wet * (0.55 + 0.45 * q.tone));
      crumbMesh.setColorAt(n++, c);
    }
    crumbMesh.count = n;
    crumbMesh.instanceMatrix.needsUpdate = crumbMesh.instanceColor.needsUpdate = true;
  };

  /** v of sand falls at a spot, on a palm's width */
  function pour(x, z, v, wet = 0.6, r = 2) {
    const ci = Math.round((x - X0) / CELL),
      ck = Math.round((z - Z0) / CELL);
    let sum = 0;
    for (let k = -r; k <= r; k++) for (let i = -r; i <= r; i++) sum += Math.max(0, 1 - Math.hypot(i, k) / (r + 0.5));
    const each = v / (sum * CELL * CELL);
    for (let k = -r; k <= r; k++)
      for (let i = -r; i <= r; i++) {
        const w = Math.max(0, 1 - Math.hypot(i, k) / (r + 0.5));
        if (w) add((ck + k) * NX + ci + i, each * w, wet);
      }
    wake(ci - r - 2, ck - r - 2, ci + r + 2, ck + r + 2);
  }
  /** every spot of the box [x0, z0, x1, z1]: fn(its number, x, z) */
  const each = ([x0, z0, x1, z1], fn) => {
    const i1 = Math.min(NX - 2, Math.ceil((x1 - X0) / CELL)),
      k1 = Math.min(NZ - 2, Math.ceil((z1 - Z0) / CELL));
    for (let k = Math.max(1, Math.floor((z0 - Z0) / CELL)); k <= k1; k++)
      for (let i = Math.max(1, Math.floor((x0 - X0) / CELL)); i <= i1; i++) fn(k * NX + i, px(i), pz(k), i, k);
  };
  return {
    carve(at4, fn) {
      each(at4, (a, x, z, i, k) => {
        const h = Math.max(FLOOR, fn(x, z));
        if (Math.abs(h) < 0.002 || !free(a) || !touch(i, k)) return;
        H[a] = h;
      });
      wake(...[at4[0] - X0, at4[1] - Z0, at4[2] - X0, at4[3] - Z0].map(v => Math.round(v / CELL)));
      // (it has lain there a while: what would slide has slid)
      for (let n = 0; n < 90 && live; n++) slide();
      live = null;
      each(at4, a => (HOME[a] = H[a]));
    },
    ease(at4, fn, k) {
      each(at4, (a, x, z, i, kk) => {
        const h = Math.max(FLOOR, fn(x, z));
        if (Math.abs(H[a] - h) < 0.002 || !free(a) || !touch(i, kk)) return;
        H[a] += (h - H[a]) * k;
      });
    },
    // (what lies loose on the sand and cannot hang over a hole: the set fills it in)
    lying: [],
    at,
    pour,
    sheet,
    state: () => ({ tiles: slots.filter(s => s !== null).length, crumbs: crumbs.length, sliding: !!live }),
    /** how deep it goes and how high it stands within r of a spot (tests) */
    range(x, z, r = 0.8) {
      let lo = 0,
        hi = 0;
      for (let dz = -r; dz <= r; dz += CELL)
        for (let dx = -r; dx <= r; dx += CELL) {
          const h = at(x + dx, z + dz);
          lo = Math.min(lo, h);
          hi = Math.max(hi, h);
        }
      return [+lo.toFixed(3), +hi.toFixed(3)];
    },
    scoop(x, z, r, d) {
      const ci = (x - X0) / CELL,
        ck = (z - Z0) / CELL,
        n = Math.ceil(r / CELL) + 1;
      let v = 0;
      for (let k = Math.floor(ck) - n; k <= ck + n; k++)
        for (let i = Math.floor(ci) - n; i <= ci + n; i++) {
          if (i < 1 || k < 1 || i > NX - 2 || k > NZ - 2) continue;
          const a = k * NX + i,
            q = (Math.hypot(i - ci, (k - ck) * 1.12) * CELL) / r;
          if (q >= 1 || !free(a)) continue;
          const take = Math.min(d * Math.pow(1 - q * q, 0.8) * (0.9 + 0.2 * grain[a]), H[a] - FLOOR);
          if (take <= 0 || !touch(i, k)) continue;
          H[a] -= take;
          v += take * CELL * CELL;
        }
      wake(Math.floor(ci) - n, Math.floor(ck) - n, Math.ceil(ci) + n, Math.ceil(ck) + n);
      return v;
    },
    /** v of sand in one throw from `from` ([x, height above the sand, z]) to `to` ([x, z]), `t` seconds in the air */
    throw(from, to, v, t = 0.5, wet = 0.75) {
      const n = 110;
      for (let i = 0; i < n; i++) {
        // (most of it stays together, the rest trails and spreads)
        const loose = i / n,
          sp = 0.05 + loose * loose * 0.24,
          tx = to[0] + (R() + R() - 1) * sp * 1.6,
          tz = to[1] + (R() + R() - 1) * sp * 1.1,
          T1 = t * (0.92 + 0.2 * loose + R() * 0.06),
          x = from[0] + (R() - 0.5) * 0.17,
          h = from[1] + (R() - 0.3) * 0.1,
          z = from[2] + (R() - 0.5) * 0.08;
        crumb({
          x,
          h,
          z,
          vx: (tx - x) / T1,
          vz: (tz - z) / T1,
          vh: (Math.max(0, at(tx, tz)) - h) / T1 + (G * T1) / 2,
          s: 0.014 + (1 - loose) * 0.016 + R() * R() * 0.014,
          v: v / n,
          wet,
          wait: loose * loose * 0.13
        });
      }
    },
    crumbs(x, h, z, n, up = 1.2, wet = 0.4, out = 0.5) {
      for (let i = 0; i < n; i++) {
        const a = R() * Math.PI * 2,
          s = out * (0.3 + R() * 0.7);
        crumb({
          x: x + (R() - 0.5) * 0.1,
          h: h + 0.01,
          z: z + (R() - 0.5) * 0.08,
          vx: Math.cos(a) * s,
          vz: Math.sin(a) * s * 0.7,
          vh: up * (0.5 + R() * 0.6),
          s: 0.013 + R() * 0.014,
          v: 0,
          wet
        });
      }
    },
    level(x, z, r, k) {
      const i0 = Math.max(1, Math.floor((x - r - X0) / CELL)),
        i1 = Math.min(NX - 2, Math.ceil((x + r - X0) / CELL)),
        k0 = Math.max(1, Math.floor((z - r - Z0) / CELL)),
        k1 = Math.min(NZ - 2, Math.ceil((z + r - Z0) / CELL));
      for (let kk = k0; kk <= k1; kk++)
        for (let i = i0; i <= i1; i++) {
          const a = kk * NX + i;
          if (H[a] === HOME[a] || Math.hypot(px(i) - x, pz(kk) - z) > r) continue;
          H[a] += (HOME[a] - H[a]) * k;
          if (Math.abs(H[a] - HOME[a]) < 0.002) {
            H[a] = HOME[a];
            W[a] = 0;
          }
          touch(i, kk);
        }
    },
    tread(x, z, dt) {
      const h = at(x, z);
      if (h < 0.05) return;
      // (some of what is under her goes out to all sides)
      const a = R() * Math.PI * 2,
        v = Math.min(0.006, h * 0.05 * dt * 3);
      const ci = Math.round((x - X0) / CELL),
        ck = Math.round((z - Z0) / CELL);
      let took = 0;
      for (let k = -2; k <= 2; k++)
        for (let i = -2; i <= 2; i++) {
          const b = (ck + k) * NX + ci + i,
            t = Math.min(Math.max(0, H[b]), (v / (CELL * CELL)) * 0.06);
          if (!t || !free(b) || !touch(ci + i, ck + k)) continue;
          H[b] -= t;
          took += t * CELL * CELL;
        }
      if (took) pour(x + Math.cos(a) * 0.24, z + Math.sin(a) * 0.2, took, 0.3);
    },
    step(dt) {
      dt = Math.min(dt, 0.05);
      rolling(dt);
      if (live) {
        // (always the same number of slides a second, or a heap slumps faster on a faster screen)
        slideT += dt;
        while (slideT > 0) {
          slide();
          slideT -= 1 / 90;
        }
        if ((rest -= dt) <= 0) live = null;
      }
      // what was dug up dries in the sun; and a tile that is flat again is card again
      dryT += dt;
      if (dryT > 0.5) {
        const k = dryT * 0.016;
        dryT = 0;
        for (const t of slots) {
          if (t === null) continue;
          const tx = t % TX,
            tz = (t - tx) / TX;
          let any = false,
            wet = false;
          for (let kk = tz * T; kk <= tz * T + T; kk++)
            for (let i = tx * T; i <= tx * T + T; i++) {
              const a = kk * NX + i;
              if (W[a]) {
                W[a] = Math.max(0, W[a] - k);
                wet = true;
              }
              if (H[a]) any = true;
            }
          if (!any && !live) shutTile(t);
          else if (wet) stale.add(t);
        }
      }
      if (stale.size) {
        for (const t of stale)
          if (slot[t] >= 0) {
            draw(t);
            for (const b of [P, N, U, C]) b.addUpdateRange(slot[t] * TV * TV * b.itemSize, TV * TV * b.itemSize);
          }
        stale.clear();
        for (const b of [P, N, U, C]) b.needsUpdate = true;
      }
    }
  };
}
