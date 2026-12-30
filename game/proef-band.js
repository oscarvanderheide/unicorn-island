// A small band whose players can be told to play or to be still, always in time with each other: the singing portraits in the
// castle's gallery (proef-choir.js) and the dance on the court (proef-dance.js). Made of plain tones, nothing recorded.
//   band(parts, { bpm, bars })   parts: { name: (s, t, v, out, hit) => ... } plays sixteenth s of the round at time t, as loud as v
//   .on(name, v) .start() .stop(secs) .beat() how many beats have gone by .open(name) is that mouth open now
let ac = null;
const ctx = () => {
  if (!ac)
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      document.addEventListener('visibilitychange', () => (document.hidden ? ac.suspend() : ac.resume()));
    } catch {
      ac = null;
    }
  if (ac && ac.state === 'suspended' && !document.hidden) ac.resume();
  return ac;
};
for (const e of ['pointerdown', 'touchend', 'keydown']) addEventListener(e, () => ac && ctx(), { passive: true });
export const hz = m => 440 * 2 ** ((m - 69) / 12);

let hiss = null;
const noise = () => {
  if (!hiss) {
    hiss = ac.createBuffer(1, ac.sampleRate * 0.5, ac.sampleRate);
    const d = hiss.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const s = ac.createBufferSource();
  s.buffer = hiss;
  return s;
};
const env = (t, len, v, att, out, rel = 0.06) => {
  const g = ac.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(v, t + att);
  g.gain.setValueAtTime(v, Math.max(t + att, t + len - rel));
  g.gain.linearRampToValueAtTime(0, t + len);
  g.connect(out);
  return g;
};
const fades = (t, len, v, out) => {
  const g = ac.createGain();
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.0006, t + len);
  g.connect(out);
  return g;
};
const osc = (type, f, t, len, to) => {
  const o = ac.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  o.connect(to);
  o.start(t);
  o.stop(t + len + 0.05);
  return o;
};
const VOWEL = { a: [800, 1150, 2900], o: [450, 800, 2830], u: [325, 700, 2700], e: [400, 1700, 2600] };
/** the sounds they are made of; every one at time t, into `out` */
export const V = {
  kick(t, v, out) {
    osc('sine', 150, t, 0.28, fades(t, 0.28, 0.9 * v, out)).frequency.exponentialRampToValueAtTime(44, t + 0.12);
  },
  snare(t, v, out) {
    const f = ac.createBiquadFilter(),
      s = noise();
    f.type = 'highpass';
    f.frequency.value = 1400;
    s.connect(f);
    f.connect(fades(t, 0.16, 0.34 * v, out));
    s.start(t);
    s.stop(t + 0.2);
    osc('triangle', 190, t, 0.1, fades(t, 0.1, 0.25 * v, out));
  },
  clap(t, v, out) {
    for (const d of [0, 0.012, 0.026]) {
      const f = ac.createBiquadFilter(),
        s = noise();
      f.type = 'bandpass';
      f.frequency.value = 1500;
      f.Q.value = 1.4;
      s.connect(f);
      f.connect(fades(t + d, d > 0.02 ? 0.13 : 0.02, 0.5 * v, out));
      s.start(t + d);
      s.stop(t + d + 0.16);
    }
  },
  hat(t, v, out, len = 0.05) {
    const f = ac.createBiquadFilter(),
      s = noise();
    f.type = 'highpass';
    f.frequency.value = 7600;
    s.connect(f);
    f.connect(fades(t, len, 0.16 * v, out));
    s.start(t);
    s.stop(t + len + 0.03);
  },
  // armour on armour
  clank(t, v, out, p = 1) {
    for (const [f, k] of [[523, 1], [1277, 0.6], [1891, 0.4], [2713, 0.25]]) osc('square', f * p, t, 0.16, fades(t, 0.16, 0.045 * k * v, out));
  },
  bass(f, t, len, v, out) {
    const l = ac.createBiquadFilter();
    l.type = 'lowpass';
    l.frequency.setValueAtTime(900, t);
    l.frequency.exponentialRampToValueAtTime(220, t + len);
    l.connect(env(t, len, 0.26 * v, 0.008, out));
    osc('sawtooth', f, t, len, l);
    osc('sine', f / 2, t, len, l);
  },
  pluck(f, t, len, v, out) {
    const g = fades(t, Math.max(0.25, len), 0.16 * v, out);
    osc('triangle', f, t, len, g);
    osc('sine', f * 2, t, len, g);
  },
  bell(f, t, v, out) {
    osc('sine', f, t, 0.8, fades(t, 0.8, 0.13 * v, out));
    osc('sine', f * 2.76, t, 0.3, fades(t, 0.3, 0.05 * v, out));
  },
  chord(fs, t, len, v, out) {
    const l = ac.createBiquadFilter();
    l.type = 'lowpass';
    l.frequency.value = 1900;
    l.connect(env(t, len, 0.055 * v, 0.01, out));
    for (const f of fs) {
      osc('sawtooth', f, t, len, l).detune.value = 5;
      osc('sawtooth', f, t, len, l).detune.value = -6;
    }
  },
  // somebody singing on one vowel
  sing(f, t, len, vowel, v, out, wob = 0) {
    const e = env(t, len, v, Math.min(0.06, len * 0.3), out, Math.min(0.09, len * 0.4)),
      os = ['sawtooth', 'sawtooth'].map((ty, i) => {
        const o = ac.createOscillator();
        o.type = ty;
        o.frequency.value = f;
        o.detune.value = i ? 7 : -7;
        return o;
      });
    VOWEL[vowel].forEach((q, i) => {
      const b = ac.createBiquadFilter(),
        g = ac.createGain();
      b.type = 'bandpass';
      b.frequency.value = q;
      b.Q.value = 7;
      g.gain.value = [1, 0.55, 0.22][i];
      os.forEach(o => o.connect(b));
      b.connect(g);
      g.connect(e);
    });
    if (wob) {
      const w = ac.createOscillator(),
        g = ac.createGain();
      w.frequency.value = 5.6;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(f * 0.022 * wob, t + Math.min(len, 0.35));
      w.connect(g);
      os.forEach(o => g.connect(o.frequency));
      w.start(t);
      w.stop(t + len + 0.05);
    }
    for (const o of os) {
      o.start(t);
      o.stop(t + len + 0.05);
    }
  },
  // a sheet with somebody in it: from one note over to the next
  woo(f0, f1, t, len, v, out) {
    const o = osc('sine', f0, t, len, env(t, len, 0.13 * v, 0.08, out, 0.12));
    o.frequency.setValueAtTime(f0, t + len * 0.25);
    o.frequency.linearRampToValueAtTime(f1, t + len * 0.6);
  },
  woof(f, t, v, out) {
    const l = ac.createBiquadFilter();
    l.type = 'lowpass';
    l.frequency.value = 1300;
    l.connect(fades(t, 0.15, 0.4 * v, out));
    osc('square', f, t, 0.15, l).frequency.exponentialRampToValueAtTime(f * 0.55, t + 0.14);
  },
  squeak(f, t, v, out) {
    osc('sine', f, t, 0.1, fades(t, 0.1, 0.16 * v, out)).frequency.exponentialRampToValueAtTime(f * 1.7, t + 0.07);
  }
};

/** the one that plays now: another one that starts ends it, and so does a new part (proef-kit.js) */
let playing = null;
export const hush = (secs = 0.8) => playing?.stop(secs);
export function band(parts, { bpm = 112, bars = 4 } = {}) {
  const step = 60 / bpm / 4,
    N = bars * 16,
    on = {},
    mouths = {};
  let t0 = null,
    p0 = 0,
    next = 0,
    timer = null,
    out = null;
  const now = () => (ac && ac.state === 'running' && t0 !== null ? ac.currentTime - t0 : (performance.now() - p0) / 1000),
    pump = () => {
      if (!ac || ac.state !== 'running') return;
      if (t0 === null) {
        t0 = ac.currentTime + 0.06;
        next = 0;
      }
      // (after a pause: on from now, on the beat)
      if (t0 + next * step < ac.currentTime - 0.3) next = Math.ceil((ac.currentTime - t0) / step / 16) * 16;
      while (t0 + next * step < ac.currentTime + 0.22) {
        const t = t0 + next * step;
        for (const n in parts)
          if (on[n])
            parts[n](next % N, t, on[n], out, len => {
              (mouths[n] = mouths[n] || []).push([t - t0, t - t0 + len]);
              if (mouths[n].length > 12) mouths[n].shift();
            });
        next++;
      }
    };
  const me = {
    on(name, v = 1) {
      on[name] = v;
    },
    is: name => !!on[name],
    playing: () => !!timer,
    start() {
      if (timer) return;
      if (playing) playing.stop(0.8);
      playing = me;
      window.musicSoft = 0;
      ctx();
      p0 = performance.now();
      t0 = null;
      next = 0;
      if (ac) {
        out = ac.createGain();
        out.gain.value = 0.55;
        const c = ac.createDynamicsCompressor();
        out.connect(c);
        c.connect(ac.destination);
      }
      timer = setInterval(pump, 50);
      pump();
    },
    stop(secs = 0.5) {
      if (!timer) return;
      if (playing === me) playing = null;
      window.musicSoft = 1;
      clearInterval(timer);
      timer = null;
      const o = out;
      if (ac && o) {
        o.gain.setValueAtTime(o.gain.value, ac.currentTime);
        o.gain.linearRampToValueAtTime(0, ac.currentTime + secs);
        setTimeout(() => o.disconnect(), secs * 1000 + 300);
      }
      t0 = null;
    },
    level(v, secs = 0.3) {
      if (ac && out) out.gain.linearRampToValueAtTime(0.55 * v, ac.currentTime + secs);
    },
    beat: () => (timer ? Math.max(0, now()) / (step * 4) : 0),
    open(name) {
      if (!timer || !on[name]) return false;
      if (!ac || ac.state !== 'running') return Math.floor(now() / 0.3) % 2 === 0;
      const q = now();
      return !!mouths[name]?.some(([a, b]) => q >= a && q < b);
    }
  };
  return me;
}
