// The mud kitchen by the village's brook: a big old enamel tub on the grass, and all kinds of things to stir into it.
// Oscar, 2026-12-23, of the juice press that stood here: "it looks really low effort. the interaction feels kinda meh ...
// i want something open ended play. my kids like mixing ingredients together"; of the mud kitchen: "yeaah mud kitchen sounds great";
// and of the first drawing: "i dont want it to be like a game room but something in the actual island view". So nothing here
// moves the camera, nothing is right or finished, and she can walk off at any moment. (docs/islands/dorp-mudkitchen-plan.md)
//   the mud     a finger stirs it. How it moves depends on what is in it: with much water it swirls on after the finger and
//               closes again, with much earth the finger leaves a furrow that stays. Colours run through it in streaks, and
//               the longer she stirs the more they become one
//   earth       the heap with its trowel: a finger carries a load over the tub; a tap throws one in by itself
//   water       the bucket, in the same way; it is filled in the brook again each time
//   fruit       out of the crates or off the grass (fruitcrates.js, loosefruit.js): plops in, sinks a bit, and bleeds its colour
//   flowers     one she holds goes in with a tap on the tub; stirred, it falls apart into petals
//   the bench   a few loose finds (pine cone, leaf, pebble, daisy); what is taken lies there again a while later
//   a tap       on something in the mud: out it jumps. On the bare mud: a poke
// The mud is a flat round sheet of paper whose drawing is worked out anew while it moves: the colours are carried along by
// how it flows (`flow`), and its furrows are cut in a few plain shades, like layers of paper.
import { THREE, paper, slab, whiteEdge, clamp } from './kit.js';
import { E as El, S as Sm, C, P, piece, ink, line } from './cut.js';
import { matOf } from './gifts.js';
import { THINGS } from './things.js';
import { DAISY } from './bloomcards.js';
import { holdOf } from './cardfield.js';

/* ---------------- the drawings ---------------- */
const HEAP = {
  w: 230,
  h: 150,
  draw(g) {
    piece(
      g,
      '#7A543A',
      Sm([
        [8, 136],
        [30, 92],
        [66, 50],
        [112, 26],
        [152, 52],
        [196, 96],
        [222, 136],
        [116, 146]
      ])
    );
    ink(
      g,
      '#8C6446',
      Sm([
        [52, 100],
        [78, 58],
        [112, 38],
        [120, 60],
        [96, 90]
      ])
    );
    for (const [x, y, r] of [
      [74, 116, 8],
      [122, 88, 7],
      [156, 72, 6],
      [102, 128, 6],
      [176, 118, 7],
      [40, 124, 7]
    ])
      piece(g, '#8C6446', El(x, y, r, r * 0.8), 0.5);
  }
};
const trowel = full => ({
  w: 90,
  h: 170,
  draw(g) {
    piece(g, '#E98F6C', C(45, 14, 45, 58, 9, 7));
    piece(g, '#8A8F94', C(45, 60, 45, 84, 3.6));
    piece(
      g,
      '#B9C2C8',
      Sm([
        [26, 84],
        [64, 84],
        [64, 130],
        [45, 162],
        [26, 130]
      ])
    );
    if (full)
      piece(
        g,
        '#7A543A',
        Sm([
          [12, 118],
          [24, 88],
          [46, 80],
          [70, 90],
          [80, 120],
          [62, 146],
          [30, 146]
        ])
      );
  }
});
const pail = full => ({
  w: 150,
  h: 170,
  draw(g) {
    const arc = Array.from({ length: 10 }, (_, i) => [
      75 + Math.cos(Math.PI + (i / 9) * Math.PI) * 54,
      58 + Math.sin(Math.PI + (i / 9) * Math.PI) * 46
    ]);
    for (let i = 0; i < 9; i++) piece(g, '#8A8F94', C(...arc[i], ...arc[i + 1], 3.2), 0.4);
    piece(
      g,
      '#9FB9C4',
      P([
        [16, 56],
        [134, 56],
        [116, 158],
        [34, 158]
      ])
    );
    piece(g, '#B9CED6', El(75, 56, 60, 17), 0.6);
    ink(g, full ? '#8FD0E0' : '#7F979F', El(75, 59, 53, 13));
    if (full) ink(g, '#C9ECF3', El(62, 56, 22, 3.4, -0.05));
  }
});
const LEAF = {
  w: 60,
  h: 84,
  size: 0.32,
  draw(g) {
    piece(g, '#B9683A', C(30, 78, 30, 56, 2.4));
    piece(
      g,
      '#E08A4F',
      Sm([
        [30, 8],
        [50, 26],
        [48, 52],
        [30, 66],
        [12, 52],
        [10, 26]
      ])
    );
    line(g, '#B9683A', 2, [
      [30, 16],
      [30, 62]
    ]);
  }
};
const PEBBLE = {
  w: 70,
  h: 54,
  size: 0.2,
  draw(g) {
    piece(
      g,
      '#B9B4AE',
      Sm([
        [8, 34],
        [16, 12],
        [42, 8],
        [62, 22],
        [60, 44],
        [30, 48]
      ])
    );
    ink(g, '#CFCAC2', El(30, 20, 13, 6, -0.3));
  }
};
/** what each thing does in the mud: how deep it goes, how much colour comes out of it and which, and whether it falls apart */
const KINDS = {
  appel: { D: THINGS.appel, size: 0.48, heavy: 1, dye: '#B8392B', much: 3 },
  peer: { D: THINGS.peer, size: 0.54, heavy: 1, dye: '#D8B63A', much: 3 },
  denappel: { D: THINGS.denappel, size: 0.46, heavy: 0.5, dye: '#4A3022', much: 1.5 },
  blad: { D: LEAF, size: 0.5, heavy: 0.15, dye: '#D97A30', much: 1.8 },
  kei: { D: PEBBLE, size: 0.3, heavy: 1, dye: '#B9B4AE', much: 0 },
  madelief: {
    D: { ...DAISY, draw: (g, v) => DAISY.draw(g, v || 1) },
    size: 0.56,
    heavy: 0.1,
    dye: '#E583A8',
    petals: true,
    much: 2
  }
};
const FINDS = ['denappel', 'madelief', 'kei', 'blad'];

const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const EARTH = rgb('#56382A'),
  MUD = rgb('#7E5742'),
  WATERY = rgb('#B9966F');
/** the colour of a drawing, its brightest parts counting most (what a flower bleeds) */
const colours = new Map();
const colourOf = (key, mat) => {
  if (!colours.has(key)) {
    const cv = mat.map.image,
      d = cv.getContext('2d').getImageData(0, 0, cv.width, Math.max(1, Math.round(cv.height * 0.6))).data,
      sum = [0, 0, 0];
    let n = 1e-6;
    for (let i = 0; i < d.length; i += 16) {
      if (d[i + 3] < 200) continue;
      const most = Math.max(d[i], d[i + 1], d[i + 2]),
        s = (most - Math.min(d[i], d[i + 1], d[i + 2])) / (most + 1),
        // (its green is stalk and leaf)
        w = d[i + 1] === most ? s * 0.05 : s ** 3;
      n += w;
      for (let k = 0; k < 3; k++) sum[k] += d[i + k] * w;
    }
    colours.set(
      key,
      sum.map(q => q / n)
    );
  }
  return colours.get(key);
};

/* ---------------- how it flows: a round of mud, -1 .. 1 across, without the game ---------------- */
const N = 168, // the drawing's cells across
  M = 48; // the flow's
export function mudFlow() {
  const col = new Float32Array(N * N * 3),
    was = new Float32Array(N * N * 3),
    high = new Float32Array(N * N), // furrows and lumps
    high2 = new Float32Array(N * N),
    grain = new Float32Array(N * N), // a little lighter and darker here and there, or plain mud would not show that it moves
    grain2 = new Float32Array(N * N),
    fresh = new Float32Array(N * N),
    inside = new Uint8Array(N * N);
  let u = new Float32Array(M * M),
    v = new Float32Array(M * M);
  const p = new Float32Array(M * M),
    div = new Float32Array(M * M),
    wall = new Uint8Array(M * M),
    pix = new Uint8Array(N * N * 4);
  const at = (i, n) => ((i + 0.5) / n) * 2 - 1;
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const k = j * N + i,
        x = at(i, N),
        y = at(j, N);
      inside[k] = Math.hypot(x, y) < 1.03 ? 1 : 0;
      fresh[k] =
        Math.sin(x * 7 + Math.sin(y * 5) * 2) * 0.5 +
        Math.sin(y * 11 + Math.sin(x * 6 + 1) * 2.2) * 0.35 +
        Math.sin((x + y) * 17) * 0.15;
      grain[k] = fresh[k];
      for (let c = 0; c < 3; c++) col[k * 3 + c] = MUD[c];
    }
  for (let j = 0; j < M; j++)
    for (let i = 0; i < M; i++) wall[j * M + i] = Math.hypot(at(i, M), at(j, M)) > 0.97 ? 1 : 0;
  const me = {
    wet: 0.36,
    pix,
    speed: 0,
    /** how it flows at x, y */
    flow(x, y) {
      const i = clamp(Math.floor(((x + 1) / 2) * M), 0, M - 1),
        j = clamp(Math.floor(((y + 1) / 2) * M), 0, M - 1);
      return [u[j * M + i], v[j * M + i]];
    },
    colourAt(x, y) {
      const k = clamp(Math.floor(((y + 1) / 2) * N), 0, N - 1) * N + clamp(Math.floor(((x + 1) / 2) * N), 0, N - 1);
      return [col[k * 3], col[k * 3 + 1], col[k * 3 + 2]];
    },
    /** every cell within r of x, y: fn(cell, how near 0..1, dx, dy) */
    around(x, y, r, fn) {
      const c = q => ((q + 1) / 2) * N,
        R = (r / 2) * N;
      for (let j = Math.max(0, Math.floor(c(y) - R)); j <= Math.min(N - 1, c(y) + R); j++)
        for (let i = Math.max(0, Math.floor(c(x) - R)); i <= Math.min(N - 1, c(x) + R); i++) {
          const dx = at(i, N) - x,
            dy = at(j, N) - y,
            d = Math.hypot(dx, dy) / r;
          if (d < 1 && inside[j * N + i]) fn(j * N + i, 1 - d, dx, dy);
        }
    },
    /** a blot of colour, k: how strong; ragged: with an uneven edge */
    blot(x, y, r, c, k, ragged = 0) {
      me.around(x, y, r, (n, near) => {
        const q = clamp((near + fresh[n] * ragged) * 2.5, 0, 1) * k;
        for (let i = 0; i < 3; i++) col[n * 3 + i] += (c[i] - col[n * 3 + i]) * q;
      });
      me.dirty = true;
    },
    /** all of it a little towards a colour */
    wash(c, k) {
      for (let n = 0; n < N * N; n++) for (let i = 0; i < 3; i++) col[n * 3 + i] += (c[i] - col[n * 3 + i]) * k;
      me.dirty = true;
    },
    /** something falls in: a pit with a thrown-up edge, and it all runs outwards (lump: a heap instead) */
    drop(x, y, r, k, lump = false) {
      me.around(
        x,
        y,
        r,
        (n, near) =>
          (high[n] += lump ? near * k * (1 + fresh[n] * 0.5) : k * (near > 0.45 ? -near : (0.45 - near) * near * 7))
      );
      if (!lump) me.push(x, y, r * 1.6, 0, 0, k * 1.2);
      me.dirty = true;
    },
    /** the flow round x, y takes on (vx, vy), and runs outwards by `out` */
    push(x, y, r, vx, vy, out = 0, k = 1) {
      for (let j = 0; j < M; j++)
        for (let i = 0; i < M; i++) {
          const n = j * M + i;
          if (wall[n]) continue;
          const dx = at(i, M) - x,
            dy = at(j, M) - y,
            d2 = (dx * dx + dy * dy) / (r * r);
          if (d2 > 5) continue;
          const w = Math.exp(-d2) * k;
          if (out) {
            u[n] += (dx / r) * out * w;
            v[n] += (dy / r) * out * w;
          } else {
            u[n] += (vx - u[n]) * w;
            v[n] += (vy - v[n]) * w;
          }
        }
      me.speed = 1;
    },
    /** the finger goes through it from (x0, y0) to (x, y) in dt */
    stir(x0, y0, x, y, dt) {
      const dry = 1 - me.wet,
        l = Math.hypot(x - x0, y - y0),
        steps = Math.max(1, Math.ceil(l / 0.04)),
        most = 3.2,
        k = l / dt > most ? most / (l / dt) : 1;
      me.push((x + x0) / 2, (y + y0) / 2, 0.15 + 0.07 * me.wet, ((x - x0) / dt) * k, ((y - y0) / dt) * k, 0, 0.85);
      // the furrow: down under the finger, up on either side of it
      const deep = 0.22 + 0.78 * dry;
      for (let s = 1; s <= steps; s++) {
        const X = x0 + ((x - x0) * s) / steps,
          Y = y0 + ((y - y0) * s) / steps;
        me.around(X, Y, 0.17, (n, near) => {
          const to = near > 0.4 ? -deep : deep * 0.75 * Math.sin((near / 0.4) * Math.PI);
          if (to < 0) high[n] += (to * Math.min(1, (near - 0.4) * 5) - high[n]) * 0.6;
          else if (high[n] > -0.12) high[n] = Math.max(high[n], to);
        });
      }
      me.dirty = true;
    },
    step(dt) {
      if (me.speed > 0.004) {
        // it slows down: at once in dough, slowly in soup
        const keep = Math.exp(-dt / (0.05 + 2.7 * me.wet ** 1.7));
        for (let n = 0; n < M * M; n++) {
          u[n] = wall[n] ? 0 : u[n] * keep;
          v[n] = wall[n] ? 0 : v[n] * keep;
        }
        // (nothing piles up: what is pushed away flows round, and so it swirls)
        for (let j = 1; j < M - 1; j++)
          for (let i = 1; i < M - 1; i++) {
            const n = j * M + i;
            div[n] = -0.5 * (u[n + 1] - u[n - 1] + v[n + M] - v[n - M]);
            p[n] *= 0.8;
          }
        for (let k = 0; k < 14; k++)
          for (let j = 1; j < M - 1; j++)
            for (let i = 1; i < M - 1; i++) {
              const n = j * M + i;
              if (wall[n]) continue;
              const q = p[n];
              p[n] =
                (div[n] +
                  (wall[n - 1] ? q : p[n - 1]) +
                  (wall[n + 1] ? q : p[n + 1]) +
                  (wall[n - M] ? q : p[n - M]) +
                  (wall[n + M] ? q : p[n + M])) /
                4;
            }
        let most = 0;
        for (let j = 1; j < M - 1; j++)
          for (let i = 1; i < M - 1; i++) {
            const n = j * M + i;
            if (wall[n]) continue;
            const q = p[n];
            u[n] -= 0.5 * ((wall[n + 1] ? q : p[n + 1]) - (wall[n - 1] ? q : p[n - 1]));
            v[n] -= 0.5 * ((wall[n + M] ? q : p[n + M]) - (wall[n - M] ? q : p[n - M]));
            most = Math.max(most, Math.abs(u[n]), Math.abs(v[n]));
          }
        me.speed = most;
        carry(dt);
        me.dirty = true;
      }
      // furrows close: in soup in a moment, in dough they stay for minutes
      const close = Math.exp(-dt / (0.18 + 150 * Math.exp(-me.wet * 9.5)));
      if (close < 0.9995) {
        let any = 0;
        for (let n = 0; n < N * N; n++) {
          high[n] *= close;
          any = Math.max(any, Math.abs(high[n]));
        }
        if (any > 0.01) me.dirty = true;
      }
    },
    /** its drawing anew, in plain shades like layers of paper. pits: [[x, y, r], ...] round what stands in it */
    draw(pits) {
      for (let j = 1; j < N - 1; j++)
        for (let i = 1; i < N - 1; i++) {
          const n = j * N + i;
          if (!inside[n]) continue;
          // (lit from the back left, as everything here)
          const slope = high[n + 1] - high[n - 1] + high[n + N] - high[n - N],
            q = clamp(slope * 1.5, -0.24, 0.17) + clamp(high[n], -1, 0.6) * 0.3 + grain[n] * 0.055,
            m = 1 + Math.round(q * 18) / 18;
          for (let c = 0; c < 3; c++) pix[n * 4 + c] = clamp(col[n * 3 + c] * m, 0, 255);
          pix[n * 4 + 3] = 255;
        }
      for (const [x, y, r] of pits)
        me.around(x, y + r * 0.15, r * 1.5, (n, near, dx, dy) => {
          const d = Math.hypot(dx, dy * 1.5) / r,
            m = d < 0.95 ? 0.7 : d < 1.3 && dy > 0 ? 1.14 : 1;
          for (let c = 0; c < 3; c++) pix[n * 4 + c] = clamp(pix[n * 4 + c] * m, 0, 255);
        });
      me.dirty = false;
    }
  };
  function carry(dt) {
    was.set(col);
    high2.set(high);
    grain2.set(grain);
    const back = (dt * N) / 2,
      renew = Math.min(1, dt * 0.25);
    for (let j = 1; j < N - 1; j++)
      for (let i = 1; i < N - 1; i++) {
        const n = j * N + i;
        if (!inside[n]) continue;
        // the flow here, between the flow's own cells
        const fx = clamp(((i + 0.5) / N) * M - 0.5, 0, M - 1.001),
          fy = clamp(((j + 0.5) / N) * M - 0.5, 0, M - 1.001),
          a = Math.floor(fx),
          b = Math.floor(fy),
          s = fx - a,
          t = fy - b,
          k = b * M + a,
          mix = q => (q[k] * (1 - s) + q[k + 1] * s) * (1 - t) + (q[k + M] * (1 - s) + q[k + M + 1] * s) * t,
          U = mix(u),
          V = mix(v);
        if (Math.abs(U) + Math.abs(V) < 0.004) continue;
        const x = clamp(i - U * back, 0, N - 1.001),
          y = clamp(j - V * back, 0, N - 1.001),
          c = Math.floor(x),
          d = Math.floor(y),
          o = d * N + c;
        // (never from outside its round)
        if (!inside[o] || !inside[o + 1] || !inside[o + N] || !inside[o + N + 1]) continue;
        const e = x - c,
          f = y - d,
          w0 = (1 - e) * (1 - f),
          w1 = e * (1 - f),
          w2 = (1 - e) * f,
          w3 = e * f;
        for (let q = 0; q < 3; q++)
          col[n * 3 + q] =
            was[o * 3 + q] * w0 + was[(o + 1) * 3 + q] * w1 + was[(o + N) * 3 + q] * w2 + was[(o + N + 1) * 3 + q] * w3;
        high[n] = high2[o] * w0 + high2[o + 1] * w1 + high2[o + N] * w2 + high2[o + N + 1] * w3;
        grain[n] = grain2[o] * w0 + grain2[o + 1] * w1 + grain2[o + N] * w2 + grain2[o + N + 1] * w3;
        grain[n] += (fresh[n] - grain[n]) * renew;
      }
  }
  return me;
}

/** o: { x, z, r: the tub's middle and half its width (the set's measure), y: the ground, heap, pail, bench: [x, z],
 *  fruit (loosefruit.js), bunch: the flowers she holds (props.js) } */
export function mudTub(S, o) {
  const { sfx, girl } = S,
    { y, r: R, fruit, bunch } = o,
    [ox, oz] = S.at([0, 0]),
    X = o.x + ox,
    Z = o.z + oz,
    TALL = 0.46;
  const flow = mudFlow(),
    root = new THREE.Group();
  root.position.set(o.x, y, o.z);
  root.userData.live = true;
  S.root.add(root);
  // (for the unicorn, the dog and what rolls: they do not feel what is only drawn, footing.js)
  S.solid({ x: o.x, z: o.z, r: R });
  S.solid({ x: o.heap[0], z: o.heap[1], r: 0.4 });

  /* ---------------- the tub ---------------- */
  const enamel = new THREE.MeshStandardMaterial({ color: '#efe4cf', side: THREE.DoubleSide, roughness: 0.9 }),
    side = new THREE.Mesh(new THREE.CylinderGeometry(R, R * 0.9, TALL, 56, 1, true), enamel);
  side.position.y = TALL / 2;
  side.castShadow = side.receiveShadow = true;
  root.add(side);
  // (enamel, not cut by hand: truly round)
  const round = q =>
    Array.from({ length: 72 }, (_, i) => [Math.cos((i / 72) * 6.2832) * q, Math.sin((i / 72) * 6.2832) * q]);
  const ring = (a, b, top, deep, m) => {
    const g = slab(round(a), top, deep, m, whiteEdge, [round(b)]);
    g.traverse(q => q.isMesh && (q.castShadow = true));
    root.add(g);
    return g;
  };
  const rims = [
    ring(R + 0.1, R - 0.05, TALL + 0.02, 0.05, whiteEdge),
    ring(R + 0.07, R - 0.03, TALL + 0.035, 0.03, paper('#6e9dc4'))
  ];
  const map = new THREE.DataTexture(flow.pix, N, N, THREE.RGBAFormat);
  map.colorSpace = THREE.SRGBColorSpace;
  map.minFilter = map.magFilter = THREE.LinearFilter;
  const mud = new THREE.Mesh(
    new THREE.CircleGeometry(R * 0.985, 56),
    new THREE.MeshStandardMaterial({ map, roughness: 0.95 })
  );
  // (its drawing's rows run from the back of the tub to the front)
  const uv = mud.geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i));
  mud.rotation.x = -Math.PI / 2;
  mud.receiveShadow = true;
  root.add(mud);

  /* ---------------- what is in it ---------------- */
  const HAS = { earth: 0.62, water: 0.35 },
    COUNT = { stirred: 0, dropped: 0, earth: 0, water: 0, out: 0, over: 0, petals: 0 };
  let level = 0.6,
    quiet = 9;
  const top = () => y + 0.14 + 0.24 * level,
    things = [];
  const mudBits = (x, z, n, v = 1.6) => {
    const c = flow.colourAt(x, z).map(Math.round);
    S.confetti(
      X + x * R,
      top() + 0.08,
      Z + z * R,
      [
        `rgb(${c})`,
        `rgb(${c.map(q => Math.round(q * 0.82))})`,
        `rgb(${c.map(q => Math.min(255, Math.round(q * 1.15)))})`
      ],
      n,
      S.circleGeo,
      v
    );
  };
  const pour = (what, x, z) => {
    HAS[what] += 0.2;
    COUNT[what]++;
    quiet = 0;
    const all = HAS.earth + HAS.water;
    if (all > 1.6) {
      // full: it runs over the edge, some of everything
      HAS.earth *= 1.6 / all;
      HAS.water *= 1.6 / all;
      COUNT.over++;
      for (let i = 0; i < 7; i++) {
        const a = 0.3 + (i / 6) * 2.5;
        mudBits(Math.cos(a) * 0.98, Math.sin(a) * 0.98, 3, 1.1);
      }
    }
    if (what === 'earth') {
      flow.blot(x, z, 0.4, EARTH, 0.95, 0.35);
      flow.drop(x, z, 0.36, 0.7, true);
      mudBits(x, z, 8);
      sfx.thud(0.6);
    } else {
      flow.blot(x, z, 0.46, WATERY, 0.8, 0.4);
      flow.wash(WATERY, 0.07);
      flow.drop(x, z, 0.3, 0.8);
      S.confetti(X + x * R, top() + 0.1, Z + z * R, ['#8fd0e0', '#c9ecf3', '#e6f6f9'], 14, S.circleGeo, 2);
      sfx.splash(0.7);
    }
  };
  /** a card of `kind` falls in at x, z (the tub's own measure, -1 .. 1) from `lift` over the mud. D: its drawing, when it is none of KINDS */
  const throwIn = (kind, x, z, lift = 0.7, D = null, v = 0) => {
    const K = KINDS[kind] || { D, size: 0.56, heavy: 0.1, petals: true, much: 2 },
      key = 'tobbe|' + kind + '|' + v,
      mat = matOf(key, K.D, v).clone(),
      w = (K.size * K.D.w) / K.D.h,
      geo = new THREE.PlaneGeometry(w, K.size);
    geo.translate(0, K.size / 2, 0);
    const m = new THREE.Mesh(geo, mat),
      d = Math.hypot(x, z),
      k = d > 0.8 ? 0.8 / d : 1;
    m.castShadow = true;
    m.userData.walkIn = true;
    root.add(m);
    things.push({
      kind,
      K,
      m,
      w: w / R,
      x: x * k,
      z: z * k,
      lift,
      fall: 0,
      sink: 0,
      dip: 0,
      vs: 0,
      turn: (Math.random() - 0.5) * 0.5,
      tilt: 0,
      dirt: 0,
      worn: 0,
      dye: K.dye ? rgb(K.dye) : colourOf(key, mat),
      left: K.much
    });
    COUNT.dropped++;
    quiet = 0;
    // (so many: the oldest goes under for good)
    const old = things.filter(q => !q.petal && !q.gone);
    if (old.length > 14) old[0].gone = true;
  };
  const petalGeo = new THREE.CircleGeometry(0.115, 14);
  petalGeo.scale(1, 0.6, 1);
  const PALE = whiteEdge;
  const fallApart = t => {
    for (let i = 0; i < 5; i++) {
      const g = new THREE.Group(),
        a = (i / 5) * 6.28,
        back = new THREE.Mesh(petalGeo, PALE),
        leaf = new THREE.Mesh(
          petalGeo,
          new THREE.MeshStandardMaterial({ color: new THREE.Color(`rgb(${t.dye.map(Math.round)})`), roughness: 0.9 })
        );
      back.scale.setScalar(1.25);
      leaf.position.z = 0.006;
      g.add(back, leaf);
      g.rotation.set(-Math.PI / 2, 0, a);
      g.userData.walkIn = true;
      root.add(g);
      things.push({
        petal: true,
        m: g,
        w: 0.05,
        x: t.x + Math.cos(a) * 0.09,
        z: t.z + Math.sin(a) * 0.09,
        lift: 0,
        turn: a,
        dye: t.dye,
        left: 0.5,
        worn: 0,
        K: { heavy: 0 }
      });
    }
    COUNT.petals += 5;
    const petals = things.filter(q => q.petal && !q.gone);
    petals.slice(0, Math.max(0, petals.length - 24)).forEach(q => (q.gone = true));
    drop(t);
    sfx.pop();
  };
  const drop = t => {
    things.splice(things.indexOf(t), 1);
    root.remove(t.m);
    if (t.petal) t.m.children[1].material.dispose();
    else {
      t.m.geometry.dispose();
      t.m.material.dispose();
    }
  };
  /** out it jumps: fruit onto the grass, a find back to the bench */
  const jumpOut = t => {
    COUNT.out++;
    mudBits(t.x, t.z, 7, 2);
    flow.drop(t.x, t.z, 0.2, 0.5);
    sfx.boing();
    if (t.kind === 'appel' || t.kind === 'peer') {
      const b = fruit.spare(t.kind, X + t.x * R, Z + t.z * R, top() - y + 0.1);
      fruit.fly(b, t.x * 1.2, 3.4, 2.6 + (1 - t.z) * 1.4, Z + R + 0.35);
    }
    drop(t);
  };

  /* ---------------- the finger ---------------- */
  /** where on the mud the finger points, in the tub's own measure, or null */
  const onMud = (cx, cy, h = top()) => {
    const g = S.groundAt(cx, cy),
      [kx, kz, ky] = S.camAt();
    if (!g || ky <= h) return null;
    const gy = girl.y || 0,
      k = (ky - h) / (ky - gy);
    return [(kx + (g[0] - kx) * k - X) / R, (kz + (g[1] - kz) * k - Z) / R];
  };
  const over = (cx, cy) => {
    const p = onMud(cx, cy);
    return p && Math.hypot(p[0], p[1]) < 1.12 ? p : null;
  };
  let hand = null, // { x, z: where the finger is; px, pz: where it was last frame }
    noise = 0;
  /** she stands where she does not hide the mud: at its far side */
  const stepBack = () => {
    const dx = girl.x - X,
      dz = girl.z - Z;
    if (Math.hypot(dx, dz) < R + 1.3 && dz < -0.2) {
      if (!girl.walking && girl.view === 'back') girl.view = 'front';
      return;
    }
    // (coming from the bucket's side no further than the middle: the unicorn behind her stood in front of the bucket)
    S.walkThen(
      X - (dx < 0 ? R * 0.62 : 0.2),
      Z - R - 0.25,
      () => (girl.view = girl.views.front ? 'front' : girl.view),
      0.4
    );
  };
  const feed = p => {
    // what she has in her hands goes in where the finger is
    const at = p || [0.2 * (girl.x < X ? -1 : 1), -0.2],
      b = fruit.holding() ? fruit : bunch.holds() ? bunch : null;
    if (!b) return false;
    const a = Math.atan2(girl.z - Z, girl.x - X),
      far = Math.hypot(girl.x - X, girl.z - Z) > R + 1;
    const put = () => {
      if (fruit.holding()) {
        const q = fruit.takeHeld(),
          kind = q.kind;
        fruit.gone(q);
        throwIn(kind, at[0], at[1]);
      } else if (bunch.holds()) {
        const q = bunch.takeOut();
        if (holdOf(q.kind)) throwIn(q.kind, at[0], at[1], 0.7, holdOf(q.kind), q.v || 0);
      }
    };
    if (far) S.walkThen(X + Math.cos(a) * (R + 0.4), Z + Math.sin(a) * (R + 0.4), put, 0.9);
    else put();
    return true;
  };
  S.drag(mud, {
    start(cx, cy) {
      if (S.playing() || S.flying()) return false;
      const p = onMud(cx, cy);
      if (!p) return false;
      hand = { from: p, cx, cy, x: p[0], z: p[1], px: p[0], pz: p[1], moved: false };
      return true;
    },
    move(cx, cy) {
      if (!hand) return;
      if (!hand.moved && Math.hypot(cx - hand.cx, cy - hand.cy) < 6) return;
      if (!hand.moved) {
        hand.moved = true;
        COUNT.stirred++;
        stepBack();
      }
      const p = onMud(cx, cy);
      if (!p) return;
      const d = Math.hypot(...p),
        k = d > 0.9 ? 0.9 / d : 1;
      hand.x = p[0] * k;
      hand.z = p[1] * k;
    },
    end() {
      const q = hand;
      hand = null;
      if (!q || q.moved) return;
      if (feed(q.from)) return;
      // (a card stands up over the mud: its picture is a bit behind where it stands)
      const t = things
        .filter(b => !b.petal && !b.lift && Math.abs(b.x - q.x) < 0.14 && q.z - b.z < 0.1 && b.z - q.z < 0.32)
        .sort((a, b) => b.z - a.z)[0];
      if (t) return jumpOut(t);
      flow.drop(q.x, q.z, 0.2, 0.7);
      mudBits(q.x, q.z, 4, 1.2);
      quiet = 0;
      sfx.splash(0.2 + 0.3 * flow.wet);
    },
    cancel() {
      hand = null;
    }
  });
  S.tap(side, () => !S.playing() && feed());
  for (const q of rims) S.tap(q, () => !S.playing() && feed());
  // fruit under a finger (loosefruit.js) goes in here
  let overAt = null;
  Object.assign(fruit.run, {
    at: [X, y + 0.7, Z],
    over: (cx, cy) => !!(overAt = over(cx, cy)),
    bed: () => 0.5,
    enter(b) {
      const [x, z] = overAt || [0, 0],
        kind = b.kind;
      fruit.gone(b);
      throwIn(kind, x, z, 0.5);
      return true;
    },
    tap() {}
  });

  /* ---------------- what a finger carries to it: the trowel, the bucket, the finds ---------------- */
  const carried = [],
    V = new THREE.Vector3();
  /** a card at (x, z), foot h over the grass. use(px, pz): let go over the tub. tips: it is turned over there and comes back */
  const carry = (x, z, h, key, D, size, q) => {
    const g = new THREE.Group(),
      w = (size * D.w) / D.h,
      geo = new THREE.PlaneGeometry(w, size);
    geo.translate(0, size / 2, 0);
    const m = new THREE.Mesh(geo, matOf(key, D));
    m.castShadow = true;
    g.add(m);
    g.position.set(x, y + h, z);
    g.userData.live = true;
    g.userData.walkIn = true;
    S.root.add(g);
    const c = { g, m, home: [x, y + h, z], mode: 'home', to: null, t: 0, size, ...q };
    const go = p => {
      c.at = p;
      c.t = 0;
      c.from = g.position.clone();
      c.mode = 'go';
    };
    /** by itself, into some part of the mud */
    const toss = () => {
      if (c.full) m.material = c.full;
      sfx.hop();
      const a = Math.random() * 6.28,
        d = 0.2 + Math.random() * 0.4;
      go([Math.cos(a) * d, Math.sin(a) * d]);
      return false;
    };
    const drag = {
      start(cx, cy) {
        if (S.playing() || S.flying() || c.mode === 'finger' || c.mode === 'away') return false;
        c.press = [cx, cy];
        // (still on its way from the last time: it goes again when it is back)
        c.late = c.mode !== 'home';
        return true;
      },
      move(cx, cy) {
        if (!c.press) return;
        if (c.late) return;
        if (c.mode === 'home') {
          if (Math.hypot(cx - c.press[0], cy - c.press[1]) < 7) return;
          c.mode = 'finger';
          sfx.pop();
          if (c.full) m.material = c.full;
        }
        const on = over(cx, cy),
          p = S.fingerAt(cx, cy, on ? V.set(X, y, Z + on[1] * R) : V.set(x + ox, y, z + oz));
        c.on = on;
        if (p) c.to = [p.x - ox, Math.max(y + (on ? 0.5 : 0.05), p.y - size * 0.45), on ? o.z + on[1] * R : z];
      },
      end(cx, cy) {
        if (!c.press) return;
        c.press = null;
        if (c.late) c.again = c.mode !== 'home' || toss();
        else if (c.mode === 'finger') {
          const on = over(cx, cy);
          if (on) go(on);
          else {
            c.mode = 'back';
            c.t = 0;
          }
        } else if (c.mode === 'home') toss();
      },
      cancel() {
        c.press = null;
        if (c.mode === 'finger') c.mode = 'back';
      }
    };
    S.drag(c.grip || g, drag);
    if (c.grip) S.drag(g, drag);
    const rest = m.material;
    c.empty ??= rest;
    c.step = dt => {
      c.t += dt;
      const pos = g.position;
      if (c.mode === 'finger') {
        if (c.to) {
          const k = Math.min(1, dt * 18);
          pos.set(pos.x + (c.to[0] - pos.x) * k, pos.y + (c.to[1] - pos.y) * k, pos.z + (c.to[2] - pos.z) * k);
        }
      } else if (c.mode === 'go') {
        // over to the tub in a bow, or just down when the finger let go there
        const k = Math.min(1, c.t / 0.45),
          e = k * k * (3 - 2 * k),
          // (in front of nothing and behind nothing: right over the spot)
          tx = o.x + c.at[0] * R,
          tz = o.z + c.at[1] * R,
          ty = top() + 0.42,
          bow = Math.sin(k * Math.PI) * Math.min(0.7, Math.hypot(c.from.x - tx, c.from.z - tz) * 0.3);
        pos.set(c.from.x + (tx - c.from.x) * e, c.from.y + (ty - c.from.y) * e + bow, c.from.z + (tz - c.from.z) * e);
        if (k >= 1) {
          c.t = 0;
          if (c.tips) c.mode = 'tip';
          else {
            c.use(...c.at);
            g.visible = false;
            c.mode = 'away';
          }
        }
      } else if (c.mode === 'tip') {
        const k = Math.min(1, c.t / 0.3);
        g.rotation.z = c.tips * k;
        if (k >= 1 && !c.did) {
          c.did = true;
          c.use(...c.at);
          m.material = c.empty;
        }
        if (c.t > 0.6) {
          c.mode = c.dips ? 'dip' : 'back';
          c.did = false;
          c.t = 0;
        }
      } else if (c.mode === 'dip') {
        // over to the brook and under in it, and it is full again
        const k = Math.min(1, dt * 8),
          low = c.t > 0.4 && c.t < 0.7;
        pos.set(
          pos.x + (c.dips[0] - pos.x) * k,
          pos.y + (y + (low ? -0.3 : 0.35) - pos.y) * k,
          pos.z + (c.dips[1] - pos.z) * k
        );
        g.rotation.z += ((low ? 0.5 : 0) - g.rotation.z) * k;
        if (low && m.material !== rest) {
          m.material = rest;
          sfx.splash(0.4);
          S.confetti(pos.x + ox, y + 0.1, pos.z + oz, ['#8fd0e0', '#c9ecf3', '#e6f6f9'], 8, S.circleGeo, 1.5);
        }
        if (c.t > 0.9) {
          c.mode = 'back';
          c.t = 0;
        }
      } else if (c.mode === 'back') {
        const k = Math.min(1, dt * 9);
        pos.set(pos.x + (c.home[0] - pos.x) * k, pos.y + (c.home[1] - pos.y) * k, pos.z + (c.home[2] - pos.z) * k);
        g.rotation.z *= 1 - k;
        if (c.t > 0.5) {
          pos.set(...c.home);
          g.rotation.z = 0;
          m.material = rest;
          c.mode = 'home';
          if (c.again) c.again = toss();
        }
      } else if (c.mode === 'away' && c.t > 7) {
        // (there is always another one)
        pos.set(...c.home);
        g.visible = true;
        c.mode = 'home';
        c.t = 0;
        c.grow = 0;
      }
      if (c.grow !== undefined && c.grow < 1) {
        c.grow = Math.min(1, c.grow + dt * 3);
        g.scale.setScalar(Math.max(0.01, c.grow * (1 + 0.25 * Math.sin(c.grow * Math.PI))));
      }
    };
    carried.push(c);
    return c;
  };
  // the heap of earth, the trowel in it
  const heapM = new THREE.Mesh(new THREE.PlaneGeometry(1.5, (1.5 * HEAP.h) / HEAP.w), matOf('tobbe-hoop', HEAP));
  heapM.castShadow = true;
  heapM.position.set(o.heap[0], y + 0.47, o.heap[1]);
  const heapG = new THREE.Group();
  heapG.userData.live = true;
  heapG.add(heapM);
  S.root.add(heapG);
  carry(o.heap[0] + 0.2, o.heap[1] - 0.04, 0.55, 'tobbe-schep', trowel(false), 0.72, {
    grip: heapG,
    full: matOf('tobbe-schep-vol', trowel(true)),
    tips: -1.1,
    use: (x, z) => pour('earth', x, z)
  });
  // (where the bucket stands stays the bucket's while it is away: or a second tap there sent her walking)
  const padG = new THREE.Group(),
    pad = new THREE.Mesh(
      new THREE.PlaneGeometry(0.8, 0.8),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
  pad.position.set(o.pail[0], y + 0.4, o.pail[1] - 0.03);
  padG.userData.live = padG.userData.walkIn = true;
  padG.add(pad);
  S.root.add(padG);
  carry(o.pail[0], o.pail[1], 0, 'tobbe-emmer', pail(true), 0.72, {
    empty: matOf('tobbe-emmer-leeg', pail(false)),
    grip: padG,
    dips: o.dip,
    tips: 2.1,
    use: (x, z) => pour('water', x, z)
  });
  // the bench with the finds
  const bench = new THREE.Group(),
    plank = (w, h, d, x, q, z, c) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), paper(c));
      b.position.set(x, q, z);
      b.castShadow = b.receiveShadow = true;
      bench.add(b);
    };
  bench.position.set(o.bench[0], y, o.bench[1]);
  plank(2.3, 0.07, 0.5, 0, 0.36, 0, '#d3a873');
  for (const s of [-0.9, 0.9]) plank(0.12, 0.33, 0.42, s, 0.165, 0, '#8d6a48');
  S.root.add(bench);
  FINDS.forEach((kind, i) => {
    const K = KINDS[kind];
    carry(
      o.bench[0] - 0.84 + i * 0.56,
      o.bench[1] + (i % 2 ? 0.08 : -0.04),
      0.395,
      'tobbe|' + kind + '|0',
      K.D,
      K.size,
      {
        use: (x, z) => throwIn(kind, x, z, 0.35)
      }
    );
  });

  // for the dog (dog.js): where it does not go, and where it sits and watches while she is at it
  S.calm = {
    busy: () => quiet < 3,
    keep: [X - R - 0.3, Z - R - 0.3, X + R + 0.3, Z + R + 0.3],
    seats: [
      [X + R + 0.9, Z + 0.9],
      [X - R - 0.7, Z + 1.2]
    ],
    look: X
  };

  let calmFor = 0;
  return {
    pour,
    throwIn,
    feed,
    state: () => ({
      ...COUNT,
      wet: +flow.wet.toFixed(3),
      level: +level.toFixed(2),
      speed: +flow.speed.toFixed(3),
      has: things.filter(t => !t.petal).map(t => t.kind),
      at: things.map(t => [+t.x.toFixed(2), +t.z.toFixed(2), +(t.sink || 0).toFixed(2)]),
      petalsIn: things.filter(t => t.petal).length,
      colour: flow.colourAt(0.3, 0.3).map(Math.round),
      busy: quiet < 3,
      carried: carried.map(c => c.mode),
      tub: [X, top(), Z, R]
    }),
    step({ dt }) {
      dt = Math.min(dt, 0.05);
      quiet += dt;
      if (!S.root.visible || Math.hypot(girl.x - X, girl.z - Z) > 19) return;
      for (const c of carried) if (c.mode !== 'home' || c.grow < 1) c.step(dt);
      const all = HAS.earth + HAS.water,
        wet = clamp((HAS.water / all - 0.12) / 0.66, 0, 1),
        ease = Math.min(1, dt * 1.4);
      flow.wet += (wet - flow.wet) * ease;
      level += (clamp(all / 1.6, 0, 1) - level) * ease;
      mud.position.y = top() - y;
      if (hand && hand.moved) {
        const l = Math.hypot(hand.x - hand.px, hand.z - hand.pz);
        if (l > 0.002) {
          flow.stir(hand.px, hand.pz, hand.x, hand.z, dt);
          quiet = 0;
          noise -= l;
          if (noise < 0) {
            noise = 0.75;
            if (flow.wet > 0.45) sfx.splash(0.12 + 0.18 * flow.wet);
            else sfx.rustle(0.35);
          }
        }
        hand.px = hand.x;
        hand.pz = hand.z;
      }
      flow.step(dt);
      // what is in it goes along with it
      for (const t of [...things]) {
        if (t.lift > 0) {
          t.fall += 9 * dt;
          t.lift = Math.max(0, t.lift - t.fall * dt);
          if (!t.lift) {
            const hard = 0.35 + 0.65 * t.K.heavy;
            flow.drop(t.x, t.z, 0.17 + 0.12 * hard, hard * 0.9);
            mudBits(t.x, t.z, Math.round(4 + 9 * hard * (0.4 + flow.wet)), 1.2 + hard);
            t.vs = 2.4 * hard;
            if (t.K.heavy > 0.4) flow.wet > 0.4 ? sfx.splash(0.6) : sfx.thud(0.5);
            else sfx.pop();
            if (t.left) flow.blot(t.x, t.z, 0.15, t.dye, 0.7, 0.9);
          }
        } else {
          const [fx, fz] = flow.flow(t.x, t.z),
            go = Math.hypot(fx, fz);
          t.x += fx * dt * 0.92;
          t.z += fz * dt * 0.92;
          const d = Math.hypot(t.x, t.z),
            most = 0.88 - t.w * 0.5;
          if (d > most) {
            t.x *= most / d;
            t.z *= most / d;
          }
          if (go > 0.12) {
            // stirred about: its colour comes out, it gets muddy, and in the end a flower falls apart
            t.worn += go * dt;
            t.dirt = Math.min(0.5, (t.dirt || 0) + go * dt * 0.12);
            if (t.left > 0) {
              const k = Math.min(t.left, go * dt * 0.5);
              t.left -= k;
              flow.blot(t.x, t.z, t.petal ? 0.06 : 0.12, t.dye, clamp(k * 26, 0.05, 0.9), 0.3);
              // (and all of it a little: three apples make red mud)
              t.gave = (t.gave || 0) + k;
              if (t.gave > 0.15) {
                flow.wash(t.dye, t.gave * 0.06);
                t.gave = 0;
              }
            }
          }
          if (t.K.petals && t.worn > 0.9) {
            fallApart(t);
            continue;
          }
          if (!t.petal) {
            // it bobs in soup and just sits in dough
            const to = t.gone ? 1.1 : 0.12 + 0.4 * t.K.heavy * (0.45 + 0.55 * flow.wet) + (go > 0.4 ? 0.12 : 0);
            t.vs += (to - t.sink) * 60 * dt;
            t.vs *= Math.exp(-dt * (14 - 9 * flow.wet));
            t.sink += t.vs * dt;
            t.tilt += (clamp(fx * 0.45, -0.6, 0.6) - t.tilt) * Math.min(1, dt * 6);
          } else t.turn += (fx - fz) * dt * 1.5;
        }
        if (t.gone && (t.petal || t.sink > 1)) {
          drop(t);
          continue;
        }
        const h = top() - y;
        if (t.petal) {
          t.m.position.set(t.x * R, h + 0.012, t.z * R);
          t.m.rotation.z = t.turn;
        } else {
          t.m.position.set(t.x * R, h + t.lift - t.sink * t.K.size, t.z * R);
          t.m.rotation.z = t.turn + t.tilt;
          const c = flow.colourAt(t.x, t.z);
          t.m.material.color.setRGB(...c.map(q => 1 + (q / 255 - 1) * t.dirt));
        }
      }
      // (two things are not in one spot)
      for (let i = 0; i < things.length; i++)
        for (let j = i + 1; j < things.length; j++) {
          const a = things[i],
            b = things[j],
            dx = b.x - a.x,
            dz = b.z - a.z,
            d = Math.hypot(dx, dz) || 1e-3,
            far = a.petal && b.petal ? 0.07 : a.petal || b.petal ? 0.09 : 0.19;
          if (d > far || a.lift || b.lift) continue;
          const k = ((far - d) / 2 / d) * Math.min(1, dt * 8);
          a.x -= dx * k;
          a.z -= dz * k;
          b.x += dx * k;
          b.z += dz * k;
        }
      calmFor = flow.dirty || flow.speed > 0.004 ? 0 : calmFor + dt;
      if (calmFor < 0.5) {
        flow.draw(things.filter(t => !t.petal && !t.lift).map(t => [t.x, t.z, t.w * 0.55]));
        map.needsUpdate = true;
      }
    }
  };
}
