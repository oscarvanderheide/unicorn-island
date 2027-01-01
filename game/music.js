// Each island's own calm music: recorded tracks Oscar picked by ear (sounds.html), see music/CREDITS.md.
// It lives in a file of its own and only looks at the stage from outside (window.__p.stats().set: which set she stands on),
// so paper.js needs no change. One track per island; a room or a cave keeps its island's track, softer. Moving to another
// island crossfades over a few seconds. A track that loops seamlessly starts again with a short overlap; a piece with an
// ending gets a breath of silence first. An island's file is fetched on arrival; unpacked, only the last two islands' stay.
const TRACKS = {
  dorp: 'dorp',
  eiland: 'dorp',
  bos: 'bos',
  wei: 'wei',
  strand: 'strand',
  regenboog: 'regenboog',
  kasteel: 'kasteel',
  sneeuw: 'sneeuw'
};
/** the rooms: each belongs to an island and plays its track, softer (so a save that starts inside one has the right music) */
const ROOMS = {
  huis: 'dorp',
  winkel: 'dorp',
  kat: 'dorp',
  hol: 'bos',
  boomhut: 'bos',
  blokhut: 'bos',
  heksenkamer: 'bos',
  grot: 'wei',
  breiwinkel: 'wei',
  feestwinkel: 'regenboog',
  bladwinkel: 'bos',
  badwinkel: 'strand',
  duik: 'strand',
  kersthuis: 'sneeuw',
  schouwburg: 'regenboog'
};
const roomOf = n => ROOMS[n] || (n.startsWith('kasteel') || n === 'schatkamer' ? 'kasteel' : null);
const LOOPS = new Set(['wei', 'regenboog', 'sneeuw']); // the others end softly and are better after a pause
const VOL = 0.3,
  INDOORS = 0.5,
  FADE = 3,
  OVERLAP = 0.4,
  BREATH = 7,
  // unpacked, a track takes this many samples a second: the files hold next to nothing that needs more, and it is a third less memory
  RATE = 32000;
let ac = null,
  master = null,
  now = null,
  want = null,
  indoors = false;
// No music in a test, or in a set opened on its own, unless ?music. With ?dev it plays as in the game itself.
const has = q => new RegExp(`[?&]${q}\\b`).test(location.search);
const QUIET = (has('test') || (has('set') && !has('dev'))) && !has('music');
const buffers = {},
  loading = {};

function audio() {
  if (!ac) {
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      master = ac.createGain();
      master.gain.value = VOL;
      master.connect(ac.destination);
    } catch {
      ac = null;
    }
  }
  if (ac && !document.hidden) rouse(ac);
  return ac;
}
/** an iPhone has a third state beside running and suspended: `interrupted`, after the lock screen, a call or another app. Out of that it
 *  does not come by itself either, so whatever is not running is asked to go on */
export function rouse(a) {
  if (a.state !== 'running' && a.state !== 'closed') a.resume().catch(() => {});
}
// What became of the last songs a musician was asked for, on this device only: crashes.html shows it (an iPhone keeps its reasons to itself)
let noted = [];
try {
  noted = JSON.parse(localStorage.getItem('eh-paper-songs')) || [];
} catch {}
function note(name, what) {
  if (QUIET) return;
  noted.push({ t: Date.now(), name, what, state: ac ? ac.state : 'none', at: ac ? +ac.currentTime.toFixed(1) : 0, island: now?.name ?? '' });
  try {
    localStorage.setItem('eh-paper-songs', JSON.stringify((noted = noted.slice(-16))));
  } catch {}
}
/** a file's sound, unpacked */
function unpack(bytes) {
  let at = ac;
  try {
    // (sound is unpacked at the rate of whoever unpacks it)
    at = new OfflineAudioContext(2, 1, RATE);
  } catch {}
  return new Promise((ok, no) => at.decodeAudioData(bytes, ok, no));
}
function load(name) {
  if (buffers[name]) return;
  if (loading[name]) return loading[name];
  loading[name] = fetch(`./music/${name}.m4a`)
    .then(r => r.arrayBuffer())
    .then(unpack)
    .then(buf => {
      buffers[name] = buf;
    })
    .catch(() => {})
    .finally(() => {
      delete loading[name];
    });
  return loading[name];
}
/** only what sounds now stays unpacked (up to 50 MB a song): before another part of the world is built, which needs the room */
export function spareSongs() {
  for (const n of Object.keys(buffers)) if (n !== now?.name && n !== want && n !== solo?.name) delete buffers[n];
}
/** one play of a track from `t`, fading in over `fin`; gives back its gain so it can be faded out */
function playOnce(name, t, fin) {
  const src = ac.createBufferSource(),
    g = ac.createGain();
  src.buffer = buffers[name];
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(1, t + fin);
  src.connect(g);
  g.connect(master);
  src.start(t);
  const end = t + src.buffer.duration;
  if (LOOPS.has(name)) {
    g.gain.setValueAtTime(1, end - OVERLAP);
    g.gain.linearRampToValueAtTime(0, end);
  }
  src.onended = () => g.disconnect();
  return { g, src, end };
}
function fadeOut(p, t) {
  p.g.gain.cancelScheduledValues(t);
  p.g.gain.setValueAtTime(p.g.gain.value, t);
  p.g.gain.linearRampToValueAtTime(0, t + FADE);
  try {
    p.src.stop(t + FADE + 0.1);
  } catch {}
}

// Silence the island bus, including any loop already scheduled. A solo goes straight
// to the output, so its ending, even after a tempo change, gives the island back.
let solo = null;
export function prepareSolo(name) {
  if (audio()) load(name);
  note(name, 'asked for');
}
export function soloPlaying(name) {
  return solo?.name === name;
}
/** `round`: [from, to] in seconds: the song goes round between those two until it is stopped. Its tempo then changes at once, `at()` says
 *  where in the song we are (for a dance on its beat), and its memory is given back when it ends.
 *  `from`: where in the song it starts, in seconds (the fair's organ stops and goes on from there) */
export function playSolo(name, island, round = null, from = 0) {
  // Sitting down during the waking tune joins the same performance.
  if (soloPlaying(name)) return solo;
  solo?.stop();
  let src,
    gain,
    speed = 1,
    // (at `t0` on the sound's own clock the song was at `p0`)
    t0 = 0,
    p0 = from;
  const song = {
    name, island,
    done: false,
    /** the same as `at`, but null in a test, which has no sound and runs at a pace of its own */
    where: () => (QUIET ? null : song.at()),
    /** still on its way: fetched or unpacked */
    loading: () => !src && !song.done,
    hurry(rate) {
      if (src) {
        // (from here on at the new pace, so that `at` never leaps)
        p0 += (ac.currentTime - t0) * speed;
        t0 = ac.currentTime;
        if (round) src.playbackRate.setValueAtTime(rate, t0);
        else src.playbackRate.setTargetAtTime(rate, t0, 0.08);
      }
      speed = rate;
    },
    /** the second of the song that is heard now (a little below 0 just before it starts), or null: it does not sound (yet) */
    at() {
      if (!src || song.done) return null;
      // (what is played now is heard a moment later: over a wireless speaker a long one)
      const p = p0 + (ac.currentTime - (ac.outputLatency || ac.baseLatency || 0) - t0) * speed;
      return round && p >= round[1] ? round[0] + ((p - round[0]) % (round[1] - round[0])) : p;
    },
    stop() {
      if (song.done) return;
      if (src) {
        gain.gain.setTargetAtTime(0, ac.currentTime, 0.035);
        src.stop(ac.currentTime + 0.18);
      }
      finish();
    }
  };
  function finish() {
    song.done = true;
    if (round) delete buffers[name];
    if (solo !== song) return;
    solo = null;
    if (src) {
      const t = ac.currentTime;
      const level = master.gain.value;
      master.gain.cancelScheduledValues(t);
      master.gain.setValueAtTime(level, t);
    }
    step();
  }
  solo = song;
  async function begin() {
    if (!audio()) return finish();
    await load(name);
    if (song.done) return;
    // (the sound may still be waking up)
    for (let i = 0; i < 25 && ac.state !== 'running' && !song.done; i++) {
      audio();
      await new Promise(ok => setTimeout(ok, 100));
    }
    if (song.done) return;
    if (!buffers[name] || ac.state !== 'running') {
      note(name, buffers[name] ? 'silent: the sound is not running' : 'silent: no file');
      return finish();
    }
    src = ac.createBufferSource();
    src.buffer = buffers[name];
    src.playbackRate.value = speed;
    if (round) {
      src.loop = true;
      [src.loopStart, src.loopEnd] = round;
    }
    gain = ac.createGain();
    gain.gain.value = from ? 0 : VOL;
    src.connect(gain).connect(ac.destination);
    const t = ac.currentTime;
    const level = master.gain.value;
    master.gain.cancelScheduledValues(t);
    master.gain.setValueAtTime(level, t);
    master.gain.linearRampToValueAtTime(0, t + 0.24);
    src.onended = () => {
      gain.disconnect();
      finish();
    };
    t0 = t + (round || from ? 0.05 : 0.25);
    // (in the middle of a note it comes in softly, or it clicks)
    if (from) {
      gain.gain.setValueAtTime(0, t0);
      gain.gain.linearRampToValueAtTime(VOL, t0 + 0.05);
    }
    src.start(t0, from);
    note(name, 'plays');
    setTimeout(() => note(name, song.done ? 'over within 2 s' : 'after 2 s'), 2000);
  }
  const timeout = setTimeout(() => {
    if (!song.done) note(name, 'silent: took too long');
    song.stop();
  }, 8000);
  begin().catch(finish).finally(() => clearTimeout(timeout));
  return song;
}

function step() {
  if (!ac || ac.state !== 'running' || (QUIET && !solo)) return;
  const here = window.__p?.stats?.().set;
  if (solo && here && here !== solo.island) return solo.stop();
  if (QUIET) return;
  if (here) {
    if (TRACKS[here]) {
      want = TRACKS[here];
      indoors = false;
    } else {
      want = roomOf(here) || want || 'dorp';
      indoors = true;
    }
  } // (a room, a cave, under water: her island's music, softer)
  if (!want) return;
  const t = ac.currentTime;
  // (window.musicSoft: a place where it is still for a while says how much is left of it, 0 to 1: fair-square.js)
  if (!solo) master.gain.setTargetAtTime(VOL * (indoors ? INDOORS : 1) * (want === 'regenboog' ? (window.musicSoft ?? 1) : 1), t, 1);
  if (!buffers[want]) {
    load(want);
    return;
  }
  if (!now || now.name !== want) {
    // to another island: the old track fades out as the new one fades in
    const left = now?.name;
    if (now) fadeOut(now.p, t);
    now = { name: want, p: playOnce(want, t + 0.05, FADE) };
    // (a track is up to 50 MB: on a long trip those of islands farther back go, or an iPhone runs out of memory. The one she just left
    // stays: unpacked again at every step to and fro between two islands, they piled up to hundreds of MB before the browser cleared them)
    // (and a musician's own song goes too)
    for (const n of Object.keys(buffers)) if (n !== want && n !== left && n !== solo?.name) delete buffers[n];
    return;
  }
  // the same island: the next play starts a little before (a loop) or a while after (a piece) this one ends
  const next = LOOPS.has(now.name) ? now.p.end - OVERLAP : now.p.end + BREATH;
  if (next - t < 1.5) now.p = playOnce(now.name, Math.max(t + 0.05, next), LOOPS.has(now.name) ? OVERLAP : 1.5);
}

const wake = () => audio();
// (an iPhone starts sound only when a finger comes up)
for (const e of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, wake, { passive: true });
document.addEventListener('visibilitychange', () => {
  if (!ac) return;
  if (document.hidden) ac.suspend();
  else rouse(ac);
});
setInterval(step, 500);

/** (for tests) what plays: the track, whether it is loaded, the volume */
window.__music = () => ({
  want,
  playing: now && now.name,
  solo: solo?.name ?? null,
  indoors,
  state: ac && ac.state,
  loaded: Object.keys(buffers),
  vol: master ? +master.gain.value.toFixed(2) : 0
});
