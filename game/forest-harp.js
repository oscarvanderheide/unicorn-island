// One recording for the ring, the harpist and the lane. Offsets in seconds into Moonlit Birches.
let ac, music, loading, voice, quietUntil = 0, passed = false;
export function forestAudio(context, island) {
  if (island !== 'bos') {
    voice?.stop();
    quietUntil = 0;
    passed = false;
    return;
  }
  if (!context || music || loading) return;
  ac = context;
  loading = true;
  fetch(new URL('./music/moonlit.m4a', import.meta.url))
    .then(r => r.arrayBuffer()).then(bytes => ac.decodeAudioData(bytes))
    .then(buffer => { music = buffer; })
    .catch(() => { /* Keep the original game cues on browsers without AAC. */ })
    .finally(() => { loading = false; });
}

export const forestQuiet = () => ac && ac.currentTime < quietUntil;
export function hush() {
  if (music) quietUntil = Math.max(quietUntil, ac.currentTime + 4);
}

function play(offset, dur, level, attack, release, kind) {
  if (!music) return;
  voice?.stop();
  const t = ac.currentTime, src = ac.createBufferSource(), gain = ac.createGain(), vol = gain.gain;
  src.buffer = music;
  src.connect(gain).connect(ac.destination);
  vol.setValueAtTime(0, t);
  vol.linearRampToValueAtTime(level, t + attack);
  vol.setValueAtTime(level, t + dur - release);
  vol.linearRampToValueAtTime(0, t + dur);
  const handle = { kind, dur, stop() {
    if (voice !== handle) return;
    const now = ac.currentTime, current = vol.value;
    vol.cancelScheduledValues(now);
    vol.setValueAtTime(current, now);
    vol.linearRampToValueAtTime(0, now + 0.18);
    src.stop(now + 0.19);
    voice = null;
    quietUntil = now + 0.5;
  }};
  voice = handle;
  src.onended = () => { if (voice === handle) voice = null; };
  src.start(t, offset, dur);
  if (kind !== 'cap') quietUntil = t + dur + (kind === 'tree' ? 2 : 0);
  return handle;
}

export function capSound(i, reply) {
  if (voice?.kind === 'song') return true;
  return play([0.68, 1.03, 1.77, 3.26, 4.42, 6.66][i], 0.56, reply ? 0.27 : 0.46, 0.065, 0.32, 'cap');
}
export const concert = () => play(0, 18, 0.55, 0.24, 1.2, 'song');
export function passing() {
  if (!passed && !voice && music) {
    passed = true;
    play(0, 8.9, 0.31, 1.2, 1.6, 'pass');
  }
}

// While the song is still ringing, the rising pine adds only its leaves.
const cuts = [0, 1.03, 1.77, 3.26, 4.42, 5.51, 6.66, 8.91, 10, 11.91, 13.36, 14.15, 15.64, 18];
export function pineSound(i) {
  if (voice?.kind === 'song') return true;
  return play(cuts[i], cuts[i + 1] - cuts[i], 0.4, 0.1, 0.41, 'tree');
}
