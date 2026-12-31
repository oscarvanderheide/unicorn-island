// Paper sounds made by code: folds, tears, crumpling, and her footsteps on planks, sand, snow and dry leaves. No recordings, so
// nothing to load, and no two are quite the same. paperEffects(sfx, context) puts them among the game's sounds:
//   sfx.tread(kind)      a step on 'wood', 'sand', 'snow' or 'leaves' (paper.js says which: a floor's `tread`, or S.tread)
//   sfx.newspaper(up)    sfx.unroll()    sfx.letter()    sfx.crumple(level)    sfx.tearOpen()
// The first half is out of paper-sound.js by Shikhar, github.com/xikhar/papercraft:
/*
MIT License

Copyright (c) 2026 Shikhar

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => {
  t = clamp(t, 0, 1);
  return t * t * (3 - 2 * t);
};

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// RBJ biquad (bp = constant 0 dB peak gain)
class Biquad {
  constructor(type, f, q, sr) {
    const w0 = (2 * Math.PI * clamp(f, 20, sr * 0.45)) / sr,
      cs = Math.cos(w0),
      al = Math.sin(w0) / (2 * q),
      a0 = 1 + al;
    let b0, b1, b2;
    if (type === 'lp') {
      b0 = (1 - cs) / 2;
      b1 = 1 - cs;
      b2 = b0;
    } else if (type === 'hp') {
      b0 = (1 + cs) / 2;
      b1 = -(1 + cs);
      b2 = b0;
    } else {
      b0 = al;
      b1 = 0;
      b2 = -al;
    }
    this.b0 = b0 / a0;
    this.b1 = b1 / a0;
    this.b2 = b2 / a0;
    this.a1 = (-2 * cs) / a0;
    this.a2 = (1 - al) / a0;
    this.x1 = this.x2 = this.y1 = this.y2 = 0;
  }
  run(x) {
    const y = this.b0 * x + this.b1 * this.x1 + this.b2 * this.x2 - this.a1 * this.y1 - this.a2 * this.y2;
    this.x2 = this.x1;
    this.x1 = x;
    this.y2 = this.y1;
    this.y1 = y;
    return y;
  }
}

function noiseGen(seed) {
  let s = seed | 0 || 0x2545f491;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return (s | 0) / 2147483648;
  };
}

/** One crackle grain: enveloped noise burst (3-sample fade-in, exponential decay tau seconds). */
function grain(buf, sr, noise, t, amp, tau) {
  const i0 = Math.floor(t * sr),
    n = buf.length;
  if (i0 < 0 || i0 + 4 >= n) return;
  const d = Math.exp(-1 / Math.max(1, tau * sr)),
    end = Math.min(n, i0 + Math.ceil(tau * sr * 5.5) + 4);
  let e = amp;
  for (let i = i0, j = 0; i < end; i++, j++) {
    buf[i] += noise() * e * (j === 0 ? 0.15 : j === 1 ? 0.5 : j === 2 ? 0.85 : 1);
    e *= d;
  }
}

/** Fades, "loudest sample in the onset" rule, and loudness-aware normalisation (peak ~1). */
function finish(out, sr, { attack, tailFrom, peakWithin = 0.0055 }) {
  const n = out.length,
    na = Math.max(1, Math.round(attack * sr));
  for (let i = 0; i < na && i < n; i++) {
    const u = i / na;
    out[i] *= u * u * (3 - 2 * u);
  }
  const f0 = Math.floor(tailFrom * n),
    nf = Math.max(1, n - f0);
  for (let i = f0; i < n; i++) {
    const u = 1 - (i - f0) / nf;
    out[i] *= u * u * (3 - 2 * u);
  }
  const np = Math.min(n, Math.round(peakWithin * sr));
  let early = 1e-9;
  for (let i = 0; i < np; i++) early = Math.max(early, Math.abs(out[i]));
  const knee = early * 0.42,
    room = early * Math.min(0.17, 0.97 - 0.42);
  let peak = 0,
    ss = 0;
  for (let i = 0; i < n; i++) {
    let v = out[i];
    const a = Math.abs(v);
    if (i >= np && a > knee) {
      v = Math.sign(v) * (knee + room * Math.tanh((a - knee) / room));
      out[i] = v;
    }
    peak = Math.max(peak, Math.abs(v));
    ss += v * v;
  }
  const crest = peak / Math.sqrt(ss / n + 1e-12);
  const g = (1 / early) * clamp(Math.pow(crest / 8, 0.85), 0.8, 1.25);
  for (let i = 0; i < n; i++) out[i] *= g;
  return out;
}

const FLAP_BASE = {
  gain: 0.13,
  downGainDb: -9,
  downBright: 0.9,
  sizeGainMin: 0.85,
  durMin: 0.096,
  durMax: 0.23,
  durCurve: 1.4,
  durPitch: 0.3,
  durJitter: 0.035,
  pitchMin: 0.5,
  pitchMax: 0.82,
  pitchRandSt: 4.3,
  pitchSizeSt: 0.4,
  pitchMinStepSt: 0.7,
  brightSmall: 0.95,
  brightLarge: 0.72,
  brightFrom: 0.25,
  brightTo: 0.75,
  bedHz: 2500,
  bedQ: 0.4,
  bedGain: 0.45,
  bedGainDown: 0.4,
  resHz: [1350, 2750, 4900],
  resQ: [1.5, 1.8, 2.0],
  resGain: [0.3, 0.15, 0.05],
  grainDirect: 0.7,
  tiltSmall: 4200,
  tiltLarge: 1700,
  tiltSmallDown: 3400,
  tiltLargeDown: 1700,
  airTilt: 0.45,
  airLp: 0.35,
  lpHz: 2600,
  hpHz: 520,
  downHp: 0.78,
  decayNepers: 2.2,
  decayFast: 8,
  decayFastMix: 0.42,
  lumpMin: 0.2,
  lumpEvery: 0.022,
  gateEvery: 0.00035,
  bedSmooth: 0.35,
  grainsMin: 16,
  grainsMax: 38,
  microMin: 50,
  microMax: 130,
  grainAmp: 0.1,
  microAmp: 0.025,
  grainThin: 3.2,
  stopShare: 0.3,
  tick: 0.04,
  onsetGrains: 5,
  stopTick: 0.15,
  downTick: 1.15,
  downGrains: 0.5,
  patGain: 2.4,
  thump: 0.5,
  thumpHz: 430,
  thumpQ: 1.6,
  thumpDown: 0.4,
  airHz: 1100,
  airQ: 0.75,
  airLpHz: 2400,
  airGain: 0.55,
  airGainDown: 0.3,
  airSmall: 0.7,
  airRise: 0.016,
  airRiseDown: 0.03,
  lowHz: 190,
  lowQ: 1.1,
  lowGain: 2.2,
  lowFrom: 0.4,
  lowTau: 0.014,
  lowDown: 0.1,
  downSwell: 0.022,
  downSwellFrom: 0.3,
  downStop: 0.5,
  attackUp: 0.0022,
  attackDown: 0.0048
};

// (the voicing that was chosen by ear: it sits behind the music, without sharp edges)
const FLAP = {
  ...FLAP_BASE,
  pitchMin: 0.45,
  pitchMax: 0.74,
  bedHz: 1750,
  hpHz: 390,
  lpHz: 1620,
  airLpHz: 1500,
  tiltSmall: 2150,
  tiltLarge: 1280,
  tiltSmallDown: 1850,
  tiltLargeDown: 1200,
  grainAmp: 0.074,
  microAmp: 0.018,
  tick: 0.024,
  attackUp: 0.0032,
  attackDown: 0.0056
};

/** Pitch / duration / level for one flap. Pitch is recentred in the allowed range (keeps variety when the range moves). */
function flapParams({ size = 0.5, up = true, seed = 1, lastSt = null }, F = FLAP) {
  const r = mulberry32(seed ^ 0x51ed);
  const lo = 12 * Math.log2(F.pitchMin),
    hi = 12 * Math.log2(F.pitchMax),
    mid = (lo + hi) / 2,
    half = (hi - lo) / 2;
  let st = clamp(mid + F.pitchSizeSt * (1 - 2 * size) + (r() * 2 - 1) * Math.min(F.pitchRandSt, half), lo, hi);
  if (lastSt !== null && Math.abs(st - lastSt) < F.pitchMinStepSt) {
    const dir = st >= lastSt ? 1 : -1;
    let cand = lastSt + dir * F.pitchMinStepSt * 1.5;
    if (cand > hi || cand < lo) cand = lastSt - dir * F.pitchMinStepSt * 1.5;
    st = clamp(cand, lo, hi);
  }
  const pitch = Math.pow(2, st / 12);
  const dur =
    lerp(F.durMin, F.durMax, Math.pow(size, F.durCurve)) *
    Math.pow(pitch, -F.durPitch) *
    (1 + (r() * 2 - 1) * F.durJitter);
  const level = F.gain * lerp(F.sizeGainMin, 1, size) * (up ? 1 : Math.pow(10, F.downGainDb / 20));
  return { st, pitch, dur, level, synthSeed: (r() * 4294967296) >>> 0 };
}

/**
 * Synthesise one flap into a Float32Array (mono, peak ~1; multiply by params.level when playing).
 * size 0..1 (0 = a tab, 1 = a page-sized flap), up = rising (else closing), air 0..1 = distance softening.
 */
function synthFlap({ size = 0.5, up = true, pitch = 0.7, dur = 0.15, seed = 1, air = 0, sr = 48000 }, F = FLAP) {
  const s = clamp(size, 0, 1),
    T = dur,
    n = Math.ceil((T + 0.012) * sr);
  const rng = mulberry32(seed);
  const resF = [0, 1, 2].map(() => 1 + (rng() * 2 - 1) * 0.06),
    resG = [0, 1, 2].map(() => 1 + (rng() * 2 - 1) * 0.18);
  const big01 = smooth((s - F.brightFrom) / (F.brightTo - F.brightFrom));
  const bright = F.brightSmall * Math.pow(F.brightLarge / F.brightSmall, big01) * (up ? 1 : F.downBright);
  const tiltHz =
    (up
      ? F.tiltSmall * Math.pow(F.tiltLarge / F.tiltSmall, big01)
      : F.tiltSmallDown * Math.pow(F.tiltLargeDown / F.tiltSmallDown, big01)) *
    Math.pow(pitch, 0.5) *
    (1 - F.airTilt * air);
  const fs = pitch * bright,
    ts = 1 / Math.sqrt(fs);
  const noise = noiseGen((rng() * 4294967296) | 0);
  const bed = new Float32Array(n),
    gr = new Float32Array(n),
    th = new Float32Array(n),
    out = new Float32Array(n);

  // brush bed: noise x two-stage decay x lumps x heavy-tailed micro gate (x swell-in when closing)
  const tauE = (T / F.decayNepers) * (up ? 1 : 1.1),
    tauF = T / F.decayFast,
    mixF = F.decayFastMix;
  const E = t => (1 - mixF) * Math.exp(-t / tauE) + mixF * Math.exp(-t / tauF);
  const segN = Math.max(4, Math.round((T / F.lumpEvery) * (0.8 + rng() * 0.4))),
    segLen = Math.ceil(n / segN);
  const gateEvery = Math.max(2, Math.round((F.gateEvery * sr) / fs)),
    gSmooth = 1 - Math.exp(-2.2 / gateEvery);
  const kSw = up ? 0 : Math.exp(-1 / (F.downSwell * sr));
  let v0 = up ? 0.7 + rng() * 0.3 : 0.5 + rng() * 0.3,
    v1 = F.lumpMin + rng() * (1 - F.lumpMin);
  let gate = 1,
    gTarget = 1,
    gateLeft = 0,
    sw = up ? 0 : 1 - F.downSwellFrom;
  for (let i = 0; i < n; i++) {
    if (i > 0 && i % segLen === 0) {
      v0 = v1;
      v1 = F.lumpMin + rng() * (1 - F.lumpMin);
    }
    if (--gateLeft <= 0) {
      gateLeft = gateEvery;
      const r = noise(),
        r2 = r * r;
      gTarget = F.bedSmooth + (1 - F.bedSmooth) * 5 * r2 * r2;
    }
    gate += gSmooth * (gTarget - gate);
    const u = (i % segLen) / segLen;
    bed[i] = noise() * E(i / sr) * (v0 + (v1 - v0) * u * u * (3 - 2 * u)) * gate * (1 - sw);
    sw *= kSw;
  }
  // onset: a handful of grains over ~4 ms (a soft "fp", not a click)
  const nOn = up ? F.onsetGrains : F.onsetGrains - 1;
  for (let k = 0; k < nOn; k++) {
    const t = (up ? 0.0008 : 0.0014) + rng() * (up ? 0.0034 : 0.0036);
    grain(
      gr,
      sr,
      noise,
      t,
      F.tick * (k === 0 ? 1 : 0.5 + rng() * 0.45) * (up ? 1 : F.downTick),
      (up ? 0.0005 + rng() * 0.0008 : 0.001 + rng() * 0.001) * ts
    );
  }
  // crackle clusters thinning out as the card slows, 30 % around the stop; micro fizz
  const dens = up ? 1 : F.downGrains,
    span = 1 - Math.exp(-F.grainThin);
  const thin = () => (-Math.log(1 - rng() * span) / F.grainThin) * T * 0.84;
  const tStop = T * (up ? 0.38 + rng() * 0.24 : F.downStop + rng() * 0.16);
  let left = Math.round(lerp(F.grainsMin, F.grainsMax, s) * dens);
  while (left > 0) {
    const tc = rng() < F.stopShare ? Math.max(0.003, tStop + (rng() + rng() - 1) * T * 0.11) : 0.003 + thin();
    const inCl = Math.min(left, 1 + Math.floor(rng() * rng() * 7)),
      width = 0.0012 + rng() * 0.006,
      r = rng();
    const ac = F.grainAmp * (0.14 + r * r * r) * E(tc);
    let tg = tc;
    for (let k = 0; k < inCl; k++) {
      grain(gr, sr, noise, tg, ac * (0.45 + 0.55 * rng()), (0.00015 + rng() * 0.0008) * ts);
      tg += (-Math.log(1 - rng() * 0.95) * width) / 2.2;
    }
    left -= inCl;
  }
  const nMic = Math.round(lerp(F.microMin, F.microMax, s) * dens);
  for (let k = 0; k < nMic; k++) {
    const t = 0.001 + thin() * 1.1;
    grain(gr, sr, noise, t, F.microAmp * (0.2 + rng()) * E(t), (0.0001 + rng() * 0.0003) * ts);
  }
  // stop: up = a few crisp grains; down = a dull pat in the bed band
  if (up) {
    const k = 3 + Math.floor(rng() * 3);
    for (let i = 0; i < k; i++)
      grain(
        gr,
        sr,
        noise,
        tStop + rng() * 0.003,
        F.tick * F.stopTick * (0.6 + rng() * 0.4),
        (0.0003 + rng() * 0.0006) * ts
      );
  } else {
    const k = 2 + Math.floor(rng() * 2);
    for (let i = 0; i < k; i++)
      grain(
        bed,
        sr,
        noise,
        tStop + rng() * 0.004,
        F.grainAmp * F.patGain * (0.5 + rng() * 0.5) * E(tStop),
        0.0012 + rng() * 0.0014
      );
  }
  // quiver after the stop
  const nq = 2 + Math.floor(rng() * 4);
  for (let k = 0; k < nq; k++) {
    const t = tStop + 0.007 + rng() * Math.max(0, 0.88 * T - tStop - 0.007);
    grain(gr, sr, noise, t, F.grainAmp * (0.25 + rng() * 0.5) * E(t), (0.0002 + rng() * 0.0005) * ts);
  }
  // thump excitation for big cards
  if (s > 0.3) {
    const big = (s - 0.3) / 0.7,
      k = 1 + Math.floor(rng() * 2);
    for (let i = 0; i < k; i++)
      grain(th, sr, noise, 0.001 + rng() * 0.004, F.thump * Math.pow(big, 1.4) * (up ? 1 : F.thumpDown), 0.0035);
  }

  // filters: y = HP( LP( LP( tilt( gBed*BPbed(bed) + sum gRes*BPk(gr) + direct*gr ) ) ) ) + BPthump(th)
  const bpBed = new Biquad('bp', F.bedHz * fs, F.bedQ, sr),
    gBed = up ? F.bedGain : F.bedGainDown;
  const modes = F.resHz.map((h, k) => new Biquad('bp', h * fs * resF[k], F.resQ[k], sr));
  const gRes = F.resGain.map((g, k) => g * resG[k]);
  const aT = 1 - Math.exp((-2 * Math.PI * Math.min(tiltHz, sr * 0.45)) / sr);
  const lp1 = new Biquad('lp', F.lpHz * (1 - F.airLp * air), 0.6, sr),
    lp2 = new Biquad('lp', F.lpHz * (1 - F.airLp * air), 0.6, sr);
  const hp = new Biquad('hp', F.hpHz * Math.sqrt(fs) * (up ? 1 : F.downHp), 0.7, sr);
  const bpTh = new Biquad('bp', (F.thumpHz * pitch) / (0.8 + 0.4 * s), F.thumpQ, sr);
  let tl = 0;
  for (let i = 0; i < n; i++) {
    let x = gBed * bpBed.run(bed[i]) + F.grainDirect * gr[i];
    for (let k = 0; k < 3; k++) x += gRes[k] * modes[k].run(gr[i]);
    tl += aT * (x - tl);
    out[i] = hp.run(lp2.run(lp1.run(tl))) + bpTh.run(th[i]);
  }
  // air whoosh (alpha-function swell just behind the onset) and a low body for large cards, un-tilted
  const fA = 2 * Math.sin((Math.PI * F.airHz * Math.sqrt(pitch) * (up ? 1 : F.downBright)) / sr),
    qA = 1 / F.airQ;
  const tr = (up ? F.airRise : F.airRiseDown) * (0.8 + 0.4 * rng()) * (0.7 + 0.6 * s),
    kA = Math.exp(-1 / (tr * sr));
  const gA = (up ? F.airGain : F.airGainDown) * lerp(F.airSmall, 1, big01) * Math.E * (1 - kA);
  const aL = 1 - Math.exp((-2 * Math.PI * F.airLpHz * Math.sqrt(pitch)) / sr);
  const lowAmp = F.lowGain * Math.pow(clamp((s - F.lowFrom) / (1 - F.lowFrom), 0, 1), 0.8) * (up ? 1 : F.lowDown);
  const fT = 2 * Math.sin((Math.PI * ((F.lowHz * Math.sqrt(pitch)) / (0.8 + 0.4 * s))) / sr),
    qT = 1 / F.lowQ,
    kT = Math.exp(-1 / (F.lowTau * sr));
  let e1 = 1,
    e2 = 0,
    al = 0,
    ab = 0,
    aw = 0,
    lo2 = 0,
    lb = 0,
    eT = lowAmp;
  for (let i = 0; i < n; i++) {
    const x = noise();
    e2 = e2 * kA + e1;
    e1 *= kA;
    al += fA * ab;
    ab += fA * (x - al - qA * ab);
    aw += aL * (ab - aw);
    let y = aw * e2 * gA;
    if (lowAmp > 0) {
      lo2 += fT * lb;
      lb += fT * (x * eT - lo2 - qT * lb);
      eT *= kT;
      y += lb;
    }
    out[i] += y;
  }
  return finish(out, sr, { attack: up ? F.attackUp : F.attackDown, tailFrom: 0.82 });
}

const SURFACES = {
  wood: {
    bedHz: 800,
    bedQ: 0.7,
    bedGain: 0.55,
    resHz: [420, 950],
    resQ: [1.8, 1.5],
    grain: 0.2,
    scuffs: 2,
    lpHz: 1600,
    knock: 0.5,
    gain: 1.0
  }
};

/** A paper footstep: a dull ~70 ms tap. Returns { buf, level }. */
function synthStep({ surface = 'wood', foot = 0, seed = 1, sr = 48000 } = {}) {
  const V = SURFACES[surface],
    r = mulberry32(seed);
  const st = (r() * 2 - 1) * 1.6 + (foot ? 0.5 : -0.5),
    fs = Math.pow(2, st / 12);
  const T = 0.07 * (0.92 + r() * 0.16) * Math.pow(fs, -0.3),
    n = Math.ceil((T + 0.01) * sr);
  const noise = noiseGen((r() * 4294967296) | 0);
  const bed = new Float32Array(n),
    gr = new Float32Array(n),
    kn = new Float32Array(n),
    out = new Float32Array(n);
  const kBed = Math.exp(-1 / ((T / 4.6) * sr));
  for (let i = 0, env = 1; i < n; i++) {
    bed[i] = noise() * env;
    env *= kBed;
  }
  grain(gr, sr, noise, 0.0006 + r() * 0.0008, 1, (0.0005 + r() * 0.0006) / fs);
  grain(gr, sr, noise, 0.0018 + r() * 0.0016, 0.5 + r() * 0.3, (0.0004 + r() * 0.0006) / fs);
  for (let k = 0; k < V.scuffs; k++) {
    const t = 0.003 + r() * T * 0.6;
    grain(gr, sr, noise, t, (0.12 + 0.3 * r()) * Math.exp((-t / T) * 3), (0.0002 + r() * 0.0006) / fs);
  }
  if (V.knock > 0) grain(kn, sr, noise, 0.0008, V.knock, 0.003);
  const bp = new Biquad('bp', V.bedHz * fs, V.bedQ, sr),
    m = V.resHz.map((h, k) => new Biquad('bp', h * fs * (0.92 + r() * 0.16), V.resQ[k], sr));
  const lp1 = new Biquad('lp', V.lpHz * fs, 0.62, sr),
    lp2 = new Biquad('lp', V.lpHz * fs, 0.62, sr),
    hp = new Biquad('hp', 300, 0.7, sr),
    kb = new Biquad('bp', 560 * fs, 2.6, sr);
  for (let i = 0; i < n; i++) {
    const x = V.bedGain * bp.run(bed[i]) + V.grain * (m[0].run(gr[i]) + m[1].run(gr[i])) + 0.25 * V.grain * gr[i];
    out[i] = hp.run(lp2.run(lp1.run(x))) + 5 * kb.run(kn[i]);
  }
  finish(out, sr, { attack: 0.0016, tailFrom: 0.7 });
  return { buf: out, level: 0.02 * V.gain * (0.85 + r() * 0.3) };
}

/** 50 ms stereo "book on a small wooden table" impulse response (direct + table bounce + a few early reflections). */
function roomIR(ctx, seed = 7) {
  const sr = ctx.sampleRate,
    n = Math.ceil(0.05 * sr),
    ir = ctx.createBuffer(2, n, sr),
    r = mulberry32(seed);
  const taps = [
    [0.0013, 0.26, 0],
    [0.0049, 0.13, -0.6],
    [0.0071, 0.12, 0.6],
    [0.0117, 0.08, -0.8],
    [0.0143, 0.075, 0.8],
    [0.0196, 0.05, -0.4],
    [0.0233, 0.045, 0.5]
  ];
  for (let ch = 0; ch < 2; ch++) {
    const d = ir.getChannelData(ch);
    d[0] = 1;
    let lp = 0;
    const a = 1 - Math.exp((-2 * Math.PI * 3200) / sr);
    for (let i = Math.round(0.003 * sr); i < n; i++) {
      lp += a * (r() * 2 - 1 - lp);
      const t = i / sr - 0.003;
      d[i] += lp * 0.03 * Math.exp(-t / 0.009) * Math.min(1, t / 0.002);
    }
    for (const [t, g, pan] of taps) {
      const i = Math.round(t * sr),
        gg = g * Math.min(1, ch ? 1 + pan : 1 - pan);
      d[i - 1] += gg * 0.25;
      d[i] += gg * 0.5;
      d[i + 1] += gg * 0.25;
    }
    for (let i = n - Math.round(0.004 * sr); i < n; i++) d[i] *= (n - i) / (0.004 * sr);
  }
  return ir;
}

function buildChain(ctx, dest) {
  const bus = ctx.createGain();
  const conv = ctx.createConvolver();
  conv.normalize = false;
  conv.buffer = roomIR(ctx);
  const pre = ctx.createGain();
  pre.gain.value = 0.5;
  const shaper = ctx.createWaveShaper();
  const curve = new Float32Array(4097),
    k = 0.6;
  for (let i = 0; i < curve.length; i++) {
    const x = (i / 2048 - 1) * 2,
      a = Math.abs(x);
    curve[i] = Math.sign(x) * (a <= k ? a : k + (1 - k) * Math.tanh((a - k) / (1 - k))) * 0.5;
  }
  shaper.curve = curve;
  const master = ctx.createGain();
  master.gain.value = 0.855 * 2;
  bus.connect(conv);
  conv.connect(pre);
  pre.connect(shaper);
  shaper.connect(master);
  master.connect(dest);
  return { bus, master };
}

/* ---- more paper sounds, made out of the kit's own parts (noiseGen, grain, Biquad) ---- */
const fadeEnds = (o, sr, a, b) => {
  const na = Math.round(a * sr),
    nb = Math.round(b * sr),
    n = o.length;
  for (let i = 0; i < na && i < n; i++) o[i] *= smooth(i / na);
  for (let i = 0; i < nb && i < n; i++) o[n - 1 - i] *= smooth(i / nb);
  let p = 1e-9;
  for (const v of o) p = Math.max(p, Math.abs(v));
  for (let i = 0; i < n; i++) o[i] /= p;
  return o;
};
/** noise that keeps catching, as paper does, instead of a smooth hiss */
function brushBed(n, sr, noise, env, every = 0.0006) {
  const o = new Float32Array(n),
    hold = Math.max(2, Math.round(every * sr)),
    k = 1 - Math.exp(-2.2 / hold);
  let g = 1,
    to = 1;
  for (let i = 0; i < n; i++) {
    if (i % hold === 0) {
      const r = noise();
      to = 0.35 + 3.25 * r ** 4;
    }
    g += k * (to - g);
    o[i] = noise() * g * env(i / n);
  }
  return o;
}
const through = (b, sr, ...chain) => {
  const o = b.slice();
  for (const [type, hz, q] of chain) {
    const f = new Biquad(type, hz, q, sr);
    for (let i = 0; i < o.length; i++) o[i] = f.run(o[i]);
  }
  return o;
};
/** loose crackles: `n` clusters, placed by at(r) 0..1, as strong as amp(k) */
function crackles(o, sr, noise, r, n, dur, at, amp, tau = 0.0009) {
  for (let i = 0; i < n; i++) {
    const k = at(r()),
      t0 = k * dur * 0.94,
      m = 1 + Math.floor(r() * 5);
    let t = t0 + 0.002;
    for (let j = 0; j < m; j++) {
      grain(o, sr, noise, t, amp(k) * (0.15 + r() ** 3), (0.25 + r()) * tau);
      t += 0.001 + r() * 0.006;
    }
  }
}
const more = {
  /** a sheet drawn over a table, or through the air */
  slide(seed, sr, dur = 0.4, hz = 1300) {
    const r = mulberry32(seed),
      no = noiseGen(seed),
      p = 0.85 + r() * 0.3,
      n = Math.ceil(dur * p * sr);
    const b = brushBed(n, sr, no, k => Math.sin(Math.PI * k ** 0.7) ** 1.3);
    return fadeEnds(through(b, sr, ['bp', hz * (0.9 + r() * 0.2), 0.6], ['lp', hz * 1.9, 0.6]), sr, 0.02, 0.08);
  },
  /** a sheet torn across: the crackles come faster and faster */
  tear(seed, sr) {
    const r = mulberry32(seed),
      no = noiseGen(seed),
      dur = 0.5 + r() * 0.15,
      n = Math.ceil((dur + 0.05) * sr),
      g = new Float32Array(n);
    crackles(
      g,
      sr,
      no,
      r,
      230,
      dur,
      x => x ** 0.62,
      k => 0.35 + 0.65 * k,
      0.0008
    );
    const b = brushBed(n, sr, no, k => 0.16 * k * (k < 0.93 ? 1 : 0), 0.0004);
    for (let i = 0; i < n; i++) g[i] += b[i];
    return fadeEnds(through(g, sr, ['hp', 420, 0.7], ['lp', 3000, 0.6], ['lp', 3600, 0.6]), sr, 0.01, 0.05);
  },
  /** wrapping paper crumpled in two hands */
  crumple(seed, sr, dur = 0.8, lp = 2600, dens = 1) {
    const r = mulberry32(seed),
      no = noiseGen(seed),
      n = Math.ceil((dur + 0.06) * sr),
      g = new Float32Array(n);
    const at = Array.from({ length: Math.max(2, Math.round(dur * 6)) }, () => r());
    crackles(
      g,
      sr,
      no,
      r,
      Math.round(dur * 170 * dens),
      dur,
      x => clamp(at[Math.floor(r() * at.length)] + (x - 0.5) * 0.3, 0, 1),
      k => 0.3 + 0.7 * Math.sin(Math.PI * clamp(k, 0.04, 0.96)),
      0.0014
    );
    const b = brushBed(n, sr, no, k => 0.05 * Math.sin(Math.PI * k));
    for (let i = 0; i < n; i++) g[i] += b[i];
    const body = through(g, sr, ['bp', 900, 1.2]),
      top = through(g, sr, ['hp', 380, 0.7], ['lp', lp, 0.6], ['lp', lp * 1.2, 0.6]);
    return fadeEnds(
      top.map((v, i) => v + 0.9 * body[i]),
      sr,
      0.006,
      0.09
    );
  },
  /** a foot in something soft: down, and a little away again */
  soft(kind, foot, seed, sr) {
    const V = {
      sand: [0.2, 1250, 1800, 26, 0.35, 0.5],
      snow: [0.24, 760, 1450, 80, 0.9, 0.22],
      leaves: [0.26, 1300, 2700, 60, 1, 0.1]
    }[kind];
    const r = mulberry32(seed),
      no = noiseGen(seed),
      up = Math.pow(2, ((foot ? 1 : -1) + (r() * 3 - 1.5)) / 12);
    const dur = V[0] * (0.88 + r() * 0.24),
      n = Math.ceil((dur + 0.03) * sr),
      g = new Float32Array(n);
    crackles(
      g,
      sr,
      no,
      r,
      V[3],
      dur,
      x => (r() < 0.68 ? 0.4 * x * x : 0.55 + 0.35 * x),
      k => V[4] * (k < 0.5 ? 1 : 0.45),
      0.0013
    );
    const b = brushBed(n, sr, no, k => V[5] * (Math.exp(-7 * k) + 0.35 * Math.exp(-(((k - 0.65) / 0.13) ** 2))));
    for (let i = 0; i < n; i++) g[i] += b[i];
    const th = new Float32Array(n);
    grain(th, sr, no, 0.001, 0.5, 0.004);
    const x = through(g, sr, ['bp', V[1] * up, 0.55], ['lp', V[2] * up, 0.6]),
      t = through(th, sr, ['bp', 260 * up, 1.4]);
    return fadeEnds(
      x.map((v, i) => v + t[i]),
      sr,
      0.003,
      0.06
    );
  }
};

/* ---------------- among the game's sounds ---------------- */
const db = d => 10 ** (d / 20);
// (a sound is worked out once in so many ways, the first times it is asked for, and then they take turns: a phone is not to
// work one out at every step)
const WAYS = 6;
export function paperEffects(sfx, context) {
  const made = new Map(),
    busy = new Map();
  let bus = null,
    foot = 0,
    was = '';
  /** one of the ways of sound `name`; make(seed, rate) gives { buf, d }: its samples, and how loud, in dB. The first is made
   *  at once, the others after it, one at a time between the frames */
  const one = (ac, name, make) => {
    let list = made.get(name);
    if (!list) {
      made.set(name, (list = []));
      const more = () => {
        const { buf, d } = make((Math.random() * 4294967296) | 1, ac.sampleRate),
          b = ac.createBuffer(1, buf.length, ac.sampleRate);
        b.getChannelData(0).set(buf);
        list.push({ b, d });
        if (list.length < WAYS) setTimeout(more, 150);
      };
      more();
    }
    // (never the same one twice in a row)
    let i = Math.floor(Math.random() * list.length);
    if (i === list.last) i = (i + 1) % list.length;
    list.last = i;
    return list[i];
  };
  /** plays parts [name, make, seconds from now], and holds off the same `key` for `hold` seconds */
  const play = (key, hold, level, parts) => {
    const ac = context();
    if (!ac || ac.state !== 'running' || document.hidden) return;
    const now = ac.currentTime;
    if (now < (busy.get(key) || 0)) return;
    busy.set(key, now + hold);
    bus ??= buildChain(ac, ac.destination).bus;
    for (const [name, make, wait = 0] of parts) {
      const { b, d } = one(ac, name, make),
        s = ac.createBufferSource(),
        g = ac.createGain();
      s.buffer = b;
      s.playbackRate.value = 0.96 + Math.random() * 0.08;
      g.gain.value = db(d) * level;
      s.connect(g).connect(bus);
      s.onended = () => g.disconnect();
      s.start(now + 0.004 + wait);
    }
  };
  const flap = (size, up, d) => (seed, sr) => {
      const p = flapParams({ size, up, seed });
      return { buf: synthFlap({ size, up, pitch: p.pitch, dur: p.dur, seed: p.synthSeed, sr }), d };
    },
    slide = (dur, hz, d) => (seed, sr) => ({ buf: more.slide(seed, sr, dur, hz), d }),
    crumple = (dur, d, lp, dens) => (seed, sr) => ({ buf: more.crumple(seed, sr, dur, lp, dens), d });
  const LOUD = { wood: -23, sand: -27, snow: -24, leaves: -24 };
  Object.assign(sfx, {
    tread(kind, level = 1) {
      foot = 1 - foot;
      const side = foot,
        make = (seed, sr) => ({
          buf:
            kind === 'wood'
              ? synthStep({ surface: 'wood', foot: side, seed, sr }).buf
              : more.soft(kind, side, seed, sr),
          d: LOUD[kind]
        });
      // (a new kind of ground is heard at once)
      play('tread', kind === was ? 0.16 : 0, level, [[kind + side, make]]);
      was = kind;
    },
    step: () => sfx.tread('wood'),
    newspaper(up = true) {
      play('newspaper', 0.4, 1, [
        ['news-hands', crumple(0.45, -25, 2200, 0.6)],
        up ? ['news-up', flap(0.6, true, -19), 0.32] : ['news-down', flap(0.6, false, -22), 0.3]
      ]);
    },
    unroll() {
      play('unroll', 0.4, 1, [
        ['roll', slide(0.55, 1500, -24)],
        ['roll-end', flap(0.45, true, -21), 0.5]
      ]);
    },
    letter() {
      play('letter', 0.25, 1, [
        ['letter', slide(0.2, 1700, -26)],
        ['letter-end', flap(0.15, true, -21), 0.17]
      ]);
    },
    // (short: what is wrapped or pushed asks for it again and again)
    crumple: (level = 1) => play('crumple', 0.4, level, [['crumple', crumple(0.55, -20)]]),
    tearOpen() {
      play('tear', 0.3, 1, [
        ['tear', (seed, sr) => ({ buf: more.tear(seed, sr), d: -21 })],
        ['tear-end', crumple(0.35, -26), 0.55]
      ]);
    }
  });
}
