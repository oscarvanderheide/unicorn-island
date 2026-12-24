// The village keeps the stage's AudioContext and the animals' own animation cues.
const calls = {
  hond: 'dog', dorpskat: 'cat', boomgaardkip: 'hen', boomgaardschaap: 'sheep',
  eend1: 'duck', eend2: 'duck'
};
const cues = {
  bark: 'dog', meow: 'cat', cluck: 'hen', bleat: 'sheep', quack: 'duck',
  pigeon: 'pigeon', nestling: 'nestling', duckling: 'duckling', hedgehog: 'hedgehog',
  dolphin: 'dolphin', tortoise: 'tortoise', foal: 'foal'
};
export function villageAudio(context, inVillage) {
  const buffers = new Map(), rest = new Map();
  let loading = false, current = null, next = 0, check = 0, last = null;
  const near = new Set();

  function load(ac) {
    loading = true;
    for (const id of Object.values(cues)) {
      fetch(new URL('./sfx/village/' + id + '.m4a', import.meta.url))
        .then(r => r.arrayBuffer())
        .then(bytes => ac.decodeAudioData(bytes))
        .then(buffer => buffers.set(id, buffer))
        .catch(() => {}); // Keep the original cue on browsers without AAC.
    }
  }

  function fade() {
    if (!current) return;
    const { source, gain } = current;
    const t = source.context.currentTime;
    gain.gain.setTargetAtTime(0, t, 0.008);
    source.stop(t + 0.04);
    current = null;
  }

  function interrupt() {
    if (current?.passing) fade();
    next = Math.max(next, performance.now() + 3000);
  }

  function play(id, volume, passing = false, rate = 1) {
    const ac = context(), buffer = buffers.get(id);
    if (!inVillage() || document.hidden) return true;
    if (!buffer || ac?.state !== 'running') return false;
    if (!passing) interrupt();
    if (current?.id === id) return true;
    fade();
    const source = ac.createBufferSource(), gain = ac.createGain();
    source.buffer = buffer;
    source.playbackRate.value = rate;
    gain.gain.value = volume;
    source.connect(gain).connect(ac.destination);
    current = { source, gain, passing, id };
    source.onended = () => {
      if (current?.source === source) current = null;
    };
    source.start();
    rest.set(id, performance.now() + 45000 + Math.random() * 45000);
    return true;
  }

  function effects(original) {
    const local = Object.create(original);
    for (const [cue, id] of Object.entries(cues)) {
      local[cue] = (...args) => {
        const foal = id === 'foal';
        if (!play(id, foal ? args[1] : 0.8, false, foal ? args[0] : 1)) {
          const fallback = original[cue] || (foal ? original.neigh : original.peep);
          fallback(...args);
        }
      };
    }
    return local;
  }

  function update(girl, figs, busy) {
    const ac = context();
    if (!inVillage() || document.hidden || ac?.state !== 'running') {
      if (current) fade();
      last = null;
      near.clear();
      return;
    }
    if (!loading) load(ac);
    if (busy) {
      if (current?.passing) fade();
      last = null;
      return;
    }
    const now = performance.now();
    if (now < check) return;
    check = now + 150;
    const moved = last && Math.hypot(girl.x - last.x, girl.z - last.z) > 0.04;
    last = { x: girl.x, z: girl.z };
    if (!moved) return;
    let closest = 4, choice;
    for (const f of figs) {
      const id = calls[f.name] || (/^duif[1-5]$/.test(f.name) && 'pigeon');
      if (!id || !f.g.visible || f.perched) continue;
      const d = Math.hypot(f.x - girl.x, f.z - girl.z);
      if (d > 5) near.delete(f);
      if (d >= 4 || near.has(f) || !buffers.has(id)) continue;
      near.add(f);
      if (d < closest && !(rest.get(id) > now)) {
        closest = d;
        choice = id;
      }
    }
    if (choice && !current && now >= next && play(choice, 0.42 - 0.045 * closest, true)) next = now + 12000;
  }
  return { effects, update, interrupt };
}
