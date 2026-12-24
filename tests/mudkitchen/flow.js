// How mud moves in a round bowl, out of game/mudtub.js, for the mockup (mock.js)
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const MUD = [158, 110, 80];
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

