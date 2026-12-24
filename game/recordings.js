// One decoded copy per recording, shared with the village's passing greetings.
export const buffers = new Map();
const voices = {
  owl: 'hoot',
  cow: 'moo',
  calf: 'moo',
  goat: 'bleat',
  lamb: 'peep',
  pig: 'oink',
  boar: 'oink',
  gull: 'squawk',
  seal: 'bark',
  monkey: 'squawk',
  parrot: 'squawk',
  flamingo: 'squawk',
  turtle: 'peep',
  rabbit: 'peep',
  alpaca: 'peep',
  'village/hen': 'cluck',
  'village/sheep': 'bleat',
  'village/duck': 'quack',
  'village/dog': 'bark',
  'village/cat': 'meow'
};
const actions = {
  munch: 0.55,
  gulp: 0.58,
  snore: 0.38,
  clap: 0.46,
  shutter: 0.65,
  open: 0.48,
  close: 0.48,
  knock: 0.52,
  swish: 0.22,
  flutter: 0.36,
  splash: 0.48,
  rustle: 0.38,
  thud: 0.42,
  blub: 0.44
};

// Only fetch the local cast when entering its island.
const localCues = {
  snowfall: ['snowfall', 'rustle'],
  skittles: ['skittles', 'thud'],
  gate: ['gate', 'door'],
  wool: ['wool', 'puff'],
  lion: ['lion', 'rumble'],
  whaleReply: ['whale-song', 'whale'],
  gummy: ['gummy-bear', 'giggle'],
  cub: ['bear-cub', 'giggle'],
  bear: ['bear', 'hello'],
  cygnet: ['cygnet', 'peep'],
  horse: ['horse', 'neigh'],
  stableFoal: ['village/foal', 'neigh'],
  clam: ['clam', 'chime'],
  ray: ['ray', 'whoosh'],
  carp: ['carp', 'boing'],
  puffer: ['puffer', 'wheeze'],
  fishJump: ['fish-jump', 'splash'],
  scarecrow: ['birds-scarecrow', 'flutter'],
  ewe: ['ewe-call', 'bleat'],
  owlet: ['owlet', 'peep'],
  deer: ['deer', 'peep'],
  squirrel: ['squirrel', 'peep'],
  mouse: ['mouse', 'squeak'],
  fox: ['fox', 'pop'],
  woodpecker: ['woodpecker', 'knock'],
  insect: ['bug-buzz', 'flutter'],
  acorn: ['acorn', 'pop'],
  rub: ['rub', 'rustle'],
  leap: ['leap', 'hop'],
  popfree: ['popfree', 'pop'],
  hedgehog: ['village/hedgehog', 'peep'],
  otter: ['otter', 'giggle'],
  dive: ['dive', 'splash'],
  peacock: ['peacock', 'peep'],
  shell: ['shell', 'click'],
  crab: ['crab', 'peep'],
  sandpiper: ['sandpiper', 'peep'],
  sealPup: ['seal-pup', 'yip'],
  swan: ['swan', 'flutter'],
  dragon: ['dragon', 'swish'],
  reindeer: ['reindeer', 'peep'],
  penguin: ['penguin', 'peep'],
  penguinChick: ['penguin-chick', 'peep'],
  slide: ['slide', 'swish'],
  pack: ['pack', 'rustle'],
  snowhit: ['snowhit', 'rustle'],
  skid: ['skid', 'swish'],
  frog: ['frog', 'peep'],
  candyLamb: ['candy-lamb', 'bleat'],
  octopus: ['octopus', 'peep'],
  angler: ['angler', 'chime'],
  jellyfish: ['jellyfish', 'blub'],
  school: ['fish-school', 'splash'],
  walrus: ['walrus', 'hello'],
  goose: ['goose', 'quack']
};
const islandCues = {
  duik: ['shell', 'clam', 'ray'],
  vijverduik: ['carp'],
  bos: [
    'owlet',
    'deer',
    'squirrel',
    'mouse',
    'fox',
    'woodpecker',
    'insect',
    'acorn',
    'rub',
    'leap',
    'popfree',
    'hedgehog'
  ],
  wei: ['wool', 'gate', 'scarecrow', 'ewe', 'otter', 'dive', 'peacock'],
  strand: ['puffer', 'fishJump', 'shell', 'crab', 'sandpiper', 'sealPup'],
  kasteel: ['lion', 'stableFoal', 'cygnet', 'horse', 'swan', 'dragon', 'peacock'],
  sneeuw: ['snowfall', 'skittles', 'reindeer', 'penguin', 'penguinChick', 'slide', 'pack', 'snowhit', 'skid'],
  dorp: ['wool', 'frog'],
  regenboog: ['gummy', 'cub', 'bear', 'candyLamb'],
  diepzee: ['whaleReply', 'octopus', 'angler', 'jellyfish', 'school'],
  duikboot: ['walrus'],
  verkeer: ['goose']
};
export function loadIslandSounds(ac, name) {
  if (ac && islandCues[name])
    loadRecordings(
      ac,
      islandCues[name].map(cue => localCues[cue][0])
    );
}

const requested = new Set();
export function loadRecordings(ac, ids = [...Object.keys(voices), ...Object.keys(actions)]) {
  for (const id of ids) {
    if (requested.has(id)) continue;
    requested.add(id);
    fetch(new URL('./sfx/' + id + '.m4a', import.meta.url))
      .then(r => r.arrayBuffer())
      .then(bytes => ac.decodeAudioData(bytes))
      .then(buffer => buffers.set(id, buffer))
      .catch(() => {}); // The original effect stays available without AAC or network.
  }
}

// Install once, before the islands take references to their cues. Never replay a late download.
export function recordedEffects(sfx, context, island) {
  const active = new Set(),
    original = { ...sfx };
  function play(id, volume, fallback, args) {
    if (document.hidden || active.has(id)) return;
    const ac = context(),
      buffer = buffers.get(id);
    if (!buffer || ac?.state !== 'running') return original[fallback](...args);
    const source = ac.createBufferSource(),
      gain = ac.createGain();
    source.buffer = buffer;
    gain.gain.value = Math.min(0.85, volume);
    source.connect(gain).connect(ac.destination);
    active.add(id);
    source.onended = () => active.delete(id);
    source.start();
  }
  for (const [cue, [id, fallback]] of Object.entries(localCues)) {
    sfx[cue] = (...args) => {
      // A trick may finish after she has sailed away.
      if (!islandCues[island()]?.includes(cue)) return;
      play(id, cue === 'fishJump' ? 0.22 : 0.48, fallback, args);
    };
  }
  for (const [id, fallback] of Object.entries(voices)) {
    const cue = id.startsWith('village/') || ['owl', 'cow', 'pig'].includes(id) ? fallback : id;
    sfx[cue] = () => play(id, 0.64, fallback, []);
  }
  for (const [id, volume] of Object.entries(actions)) {
    if (id === 'open' || id === 'close') continue;
    const scaled = ['swish', 'splash', 'rustle', 'thud'].includes(id);
    sfx[id === 'snore' ? 'kingSnore' : id] = (v = id === 'swish' ? 2 : 1) =>
      play(id, scaled ? volume * v : volume, id, [v]);
  }
  sfx.door = open => {
    const id = open ? 'open' : 'close';
    play(id, actions[id], 'door', [open]);
  };
}
