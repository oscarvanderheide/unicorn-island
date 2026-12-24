// The sweet works' few sounds, made as the game makes its own (paper.js sfx): a tone that slides, a breath of noise.
let a = null;
export function wake() {
  try {
    a = a || new (window.AudioContext || window.webkitAudioContext)();
    if (a.state === 'suspended') a.resume();
  } catch {
    a = null;
  }
}
export function tone(f, dur, type = 'sine', vol = 0.06, slide = 1, at = 0) {
  if (!a) return;
  const t = a.currentTime + at,
    o = a.createOscillator(),
    g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  o.connect(g);
  g.connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
}
export function noise(dur, vol = 0.06, hp = 1200) {
  if (!a) return;
  const t = a.currentTime,
    b = a.createBuffer(1, Math.ceil(a.sampleRate * dur), a.sampleRate),
    d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = a.createBufferSource(),
    f = a.createBiquadFilter(),
    g = a.createGain();
  s.buffer = b;
  f.type = 'highpass';
  f.frequency.value = hp;
  g.gain.value = vol;
  s.connect(f);
  f.connect(g);
  g.connect(a.destination);
  s.start(t);
}
export const sfx = {
  drip: () => tone(700 + Math.random() * 300, 0.07, 'sine', 0.035, 1.5),
  tick: () => tone(420, 0.05, 'triangle', 0.05, 0.8),
  hatch: () => (tone(240, 0.09, 'triangle', 0.08, 0.7), noise(0.05, 0.03, 3000)),
  hop: () => tone(440, 0.1, 'sine', 0.06, 1.6),
  thud: (v = 1) => tone(130, 0.1, 'sine', 0.09 * v, 0.6),
  puff: () => (noise(0.3, 0.07, 500), tone(200, 0.25, 'sine', 0.05, 1.7)),
  roll: () => tone(170, 0.12, 'triangle', 0.05, 1.2),
  shake: () => noise(0.12, 0.05, 4500),
  ding: () => (tone(1318, 0.7, 'sine', 0.06), tone(2637, 0.4, 'sine', 0.018)),
  note: i => tone([523, 587, 659, 784, 880, 1047][i % 6], 0.7, 'sine', 0.07),
  crunch: () => [0, 0.09, 0.2].forEach(t => setTimeout(() => noise(0.07, 0.14, 1800), t * 1000)),
  gulp: () => tone(300, 0.14, 'sine', 0.08, 0.55),
  sneeze: () => (tone(500, 0.18, 'triangle', 0.05, 1.6), setTimeout(() => noise(0.25, 0.12, 1500), 230)),
  boing: () => tone(260, 0.22, 'sine', 0.08, 2.1),
  fwoop: (k = 1) => (noise(0.4, 0.09, 700), tone(170 * k, 0.38, 'sine', 0.09, 3.2)),
  sigh: () => (tone(420, 0.9, 'sine', 0.035, 0.45), noise(0.8, 0.03, 900)),
  giggle: () => [0, 0.11, 0.22, 0.36].forEach((t, i) => tone([620, 720, 660, 560][i], 0.09, 'triangle', 0.045, 1.15, t))
};
