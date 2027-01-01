// The stage of the paper game: the light, the lens, the theatre behind (sky, hills, clouds on threads), the two who are
// always there (she and her unicorn), and the rules of walking and tapping. What stands on the stage are sets (set-*.js):
// the one she is on and its neighbours across a bridge, each at its own place in one world (lands.js), built by loadWorld
// and thrown away by dropSet. Everything is made of the kit (kit.js).
// Everything is drawn in code: the paper is noise + fibres, the figures are cut-paper shapes on canvases.
import {
  THREE,
  rng,
  lerp,
  clamp,
  paperCanvas,
  PAPER,
  tex,
  paperBump,
  paper,
  sheetOf,
  card,
  whiteEdge,
  inPoly,
  edgeDist,
  quickOutlines,
  wavyTop,
  cloudPts,
  sunPts,
  circlePts,
  WATER_Y, SEA_ORDER,
  lazyTex,
  LATER,
  HELD,
  SHOWN,
  letPicturesGo
} from './kit.js';
import {
  FIGS,
  cutout,
  WALK,
  PLUK,
  PLUKLOW,
  FLOSS,
  drawKid,
  kidPoints,
  drawBalloon,
  BALLOON,
  WEAR,
  KID,
  setLook,
  lookOf,
  setCoat,
  setCrown,
  setStarOn,
  setScarfOn,
  coatIndex,
  babySpec,
  babyPose,
  POSE_NAMES
} from './figures.js';
import * as LOST from './loststar.js';
import { CAVE } from './fortune.js';
import { CHEST } from './beach2.js';
import eiland from './set-eiland.js';
import { loadIslandSounds, loadRecordings, recordedEffects } from './recordings.js';
import { paperEffects } from './paper-sound.js';
import { villageAudio } from './village-audio.js';
import dorp from './set-dorp.js';
import bos from './set-bos.js';
import huis from './set-huis.js';
import wei from './set-wei.js';
import { THINGS } from './things.js';
import { ding } from './giant.js';
import { piece, line, S as S2, footOf, FINE, FINE_CARD } from './cut.js';
import { rideOffButton } from './rideoff.js';
import { seatSheet } from './seats.js';
import { umbrellaTree, pineTree } from './flowercards.js';
import { uniPet } from './unipet.js';
import { WANDERERS } from './candy.js';
import { partOf, partAt, stubOf } from './nearby.js';
import { FAR } from './faraway.js';
import { cloudBank } from './cloudbank.js';
import { FIELDS, GROWN } from './cardfield.js';
import { TAILFIN } from './gear.js';
import { PROPS, PEOPLE } from './people.js';
import { ANIMALS2 } from './animals2.js';
import { ANIMALS } from './animals.js';
import { STORY as STORYCARDS } from './story.js';
import { KAPITEIN } from './captain.js';
import { bubbleOver, THOUGHTS } from './bubble.js';
import strand from './set-strand.js';
import regenboog from './set-regenboog.js';
import kasteel from './set-kasteel.js';
import { makeMist, MIST_GLSL } from './mist.js';
import { CASTLE_MARKS } from './castleland.js';
import grot from './set-grot.js';
import hol from './set-hol.js';
import winkel from './set-winkel.js';
import kat from './set-kat.js';
import kasteelzaal from './set-kasteelzaal.js';
import kasteeltoren from './set-kasteeltoren.js';
import schatkamer from './set-schatkamer.js';
import kasteeltrap from './set-kasteeltrap.js';
import kasteelpuzzel1 from './set-kasteelpuzzel1.js';
import kasteelpuzzel2 from './set-kasteelpuzzel2.js';
import kasteelpuzzel3 from './set-kasteelpuzzel3.js';
import sneeuw from './set-sneeuw.js';
import duik from './set-duik.js';
import vijverduik from './set-vijverduik.js';
import boomhut from './set-boomhut.js';
import blokhut from './set-blokhut.js';
import kersthuis from './set-kersthuis.js';
import raket from './set-raket.js';
import palmIsland from './set-palm.js';
import maan from './set-maan.js';
import duikboot from './set-duikboot.js';
import verkeer from './set-verkeer.js';
import ziekenhuis from './set-ziekenhuis.js';
import mri from './set-mri.js';
import schouwburg from './set-schouwburg.js';
import kippenhok from './set-kippenhok.js';
import heksenkamer from './set-heksenkamer.js';
import breiwinkel from './set-breiwinkel.js';
import feestwinkel from './set-feestwinkel.js';
import bladwinkel from './set-bladwinkel.js';
import badwinkel from './set-badwinkel.js';
import diepzee from './set-diepzee.js';
import { POUCH, sprinkle, dustY } from './dust.js';
import { EGG } from './quest.js';
import { watcher } from './watcher.js';
import { seeker, seekAuto } from './seek.js';
import { ALONE, STEPS, fromOld } from './fair.js';
import { BITS, WISH } from './potion.js';
import { wingOutline, drawWing } from './wing.js';
import { CARDS3 } from './cards3.js';
import { WHALE, whaleFoot, SPOUT } from './whale.js';
import { openShop } from './shopui.js';
import { openMirror } from './mirrorui.js';
import { tick as sisterTick, attach as sisterAttach } from './sister.js';
import { PRICES } from './props.js';
import { likes } from './likes.js';
import { wearing } from './wear.js';
import { rainWorld } from './rain.js';
import { makePhotos, makeEye, openViewfinder, wipePrints } from './camera.js';
import { weather, weatherAuto } from './weather.js';
import { SAMPLE as PRINTS } from './paperworks.js';
import { ORIGIN, CASTLE_SEA, WORLDS, SPREAD } from './lands.js';
import { makeWatch } from './watch.js';
import { makeFooting } from './footing.js';
import { glueAside, movedOnly, shadowsInView } from './still.js';
import { makePeaks, peakOf } from './peaks.js';
import { rouse, spareSongs } from './music.js';
const SETS = {
  eiland,
  dorp,
  bos,
  huis,
  wei,
  strand,
  regenboog,
  kasteel,
  grot,
  hol,
  winkel,
  kat,
  boomhut,
  blokhut,
  kasteelzaal,
  kasteeltoren,
  schatkamer,
  kasteeltrap,
  kasteelpuzzel1,
  kasteelpuzzel2,
  kasteelpuzzel3,
  sneeuw,
  duik,
  vijverduik,
  kersthuis,
  raket,
  palm: palmIsland,
  maan,
  duikboot,
  verkeer,
  ziekenhuis,
  mri,
  schouwburg,
  kippenhok,
  heksenkamer,
  breiwinkel,
  feestwinkel,
  bladwinkel,
  badwinkel,
  diepzee
};

// switches in the address, for measuring on a phone what costs what: ?fps shows a readout; ?shadows=0, ?dof=0 (no soft focus),
// ?post=0 (no lens and film pass at all), ?dpr=1 (pixels per point; default the screen's, at most 2), ?bake=0 (every piece drawn on its own). Also ?who=fenna and ?wear=kroon,ballon.
const ASK = new URLSearchParams(location.search);
const MAPS = ASK.has('set') || ASK.has('test') || ASK.has('dev');
// the continuity watchdog: in a test page (?test, or ?watch) it writes down camera jumps, cuts in plain view and things
// running into each other (watch.js); ?watch=0 turns it off
const watch = makeWatch((ASK.has('test') || ASK.has('watch')) && ASK.get('watch') !== '0');
watch.excuse(2, 'the page starts');
// how many pixels the picture may have, in millions: a phone lying down draws about one, a laptop's window at x2 five or more,
// and soft focus, shadows and the film pass are paid per pixel. Over the budget the picture is drawn a little coarser and
// stretched (it is soft and grainy anyway). ?px=4 sets another budget, ?px=0 none; ?dpr=1 fixes the pixels per point instead
// a phone gets warm from every picture drawn, so the game draws thirty a second: half the power of sixty, and it looks smooth enough.
// ?hz=0 as many as the screen asks for, ?hz=60 another number; ?cull=0 leaves nothing out (still.js): to see what each saves
const HZ = ASK.has('hz') ? +ASK.get('hz') || 0 : 30,
  CULL = ASK.get('cull') !== '0';
const BUDGET = ASK.has('px') ? +ASK.get('px') * 1e6 : 3e6;
// ...and the budget follows the machine: when frames keep coming late it shrinks a step, after a long smooth while it grows
// back a step (fitPixels; not when ?px or ?dpr asks for a size)
let budget = BUDGET;
const FIT = !!BUDGET && !ASK.has('px') && !ASK.get('dpr');
let DPR = 1;
const dprFor = (w, h) =>
  ASK.get('dpr')
    ? Math.max(0.5, Math.min(3, +ASK.get('dpr') || 1))
    : Math.min(devicePixelRatio || 1, 2, budget ? Math.sqrt(budget / (w * h)) : 9);
const SLEEP = ASK.get('sleep') !== '0';
const SHADOWS = ASK.get('shadows') !== '0',
  DOF = ASK.get('dof') !== '0',
  // (?blur=12: the soft focus from half as many samples, just as wide; to compare)
  BLUR = Math.max(4, Math.min(24, Math.round(+ASK.get('blur')) || 24)),
  POST = ASK.get('post') !== '0',
  BAKE = ASK.get('bake') !== '0';
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = SHADOWS;
// (a figure's material may cut it off at a plane: the owlets coming up out of their hole, owlseek.js)
renderer.localClippingEnabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.info.autoReset = false;
const scene = new THREE.Scene();
// (the scene itself never moves: without this, three.js works out every piece of every island again each frame, the
// hidden ones too. Now a set's root decides for its own pieces: see `wake` in the frame loop)
scene.matrixAutoUpdate = false;
if (CULL) movedOnly(scene);
const aside = glueAside(scene);
aside.on = CULL;
const camera = new THREE.PerspectiveCamera(26, 1, 0.5, 140);
// (the game's own field of view: the camera's may be widened a while, looking through her eyes: camera.js makeEye)
let camFov = 26;

const STEP = 1 / 12; // figures move like stop motion: their poses change twelve times a second
const WSTEP = 1 / 15; // ...but a walk has twelve drawings per two steps, 15 a second: two calm steps in 0.8 s

/* ---------------- light ---------------- */
const hemi = new THREE.HemisphereLight('#cfe6e4', '#8a6f58', 0.85);
scene.add(hemi);
const key = new THREE.DirectionalLight('#ffe2b8', 2.6);
key.position.set(-7, 11, 8);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.radius = 4;
key.shadow.blurSamples = 12;
Object.assign(key.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 40 });
key.shadow.bias = -0.0006;
key.shadow.normalBias = 0.025;
scene.add(key, key.target);
const fill = new THREE.DirectionalLight('#9fc4d8', 0.45);
fill.position.set(8, 4, -6);
scene.add(fill);
// two lamps a set may place (a street lamp, a lit room). They are always there, dark when unused: adding or taking away
// a light makes the graphics chip rebuild every paper, which would be a hitch whenever a set comes or goes
const lamps = [new THREE.PointLight('#ffc77a', 0, 5, 2), new THREE.PointLight('#ffb866', 0, 4, 1.4)];
scene.add(...lamps);

/* ---------------- backdrop: painted sky, card hills, clouds on strings ---------------- */
const skyMat = new THREE.ShaderMaterial({
  uniforms: {
    t: { value: tex(paperCanvas(256, 11, 300, 1.4), 3) },
    eve: { value: 0 },
    wet: { value: 0 },
    dark: { value: 0 },
    grey: { value: new THREE.Color('#b9c2c8') }
  },
  vertexShader: `varying vec2 vUv; varying float vY; void main(){ vUv=uv; vY=(modelMatrix*vec4(position,1.)).y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform sampler2D t; uniform float eve, wet, dark; uniform vec3 grey; varying vec2 vUv; varying float vY;
    void main(){
      float h=clamp((vY+1.)/9.,0.,1.);
      vec3 dayLo=vec3(1.,.84,.68), dayHi=vec3(.42,.74,.78);
      vec3 eveLo=vec3(.98,.6,.48), eveHi=vec3(.22,.24,.45);
      vec3 dayMid=vec3(.97,.93,.80); vec3 day=mix(mix(dayLo,dayMid,smoothstep(.0,.35,h)),dayHi,smoothstep(.35,.9,h));
      vec3 c=mix(day, mix(eveLo,eveHi,smoothstep(.0,.6,h)), eve);
      float p=texture2D(t,vUv*vec2(6.,2.)).r; c*=.86+.16*p;
      gl_FragColor=vec4(mix(mix(pow(c,vec3(2.2)),grey,wet*.7),vec3(.007,.01,.045),dark*.8),1.);
    }`,
  side: THREE.BackSide,
  depthWrite: false,
  fog: false
});
let skyOff = false;
// (how far the haze over the sea has lifted, 0 .. 1)
let clearing = 0,
  misty = 0;
const sky = new THREE.Mesh(new THREE.CylinderGeometry(46, 46, 40, 48, 1, true, Math.PI * 0.35, Math.PI * 1.3), skyMat);
sky.position.set(0, 16, 4);
scene.add(sky);
// above and beyond the painted sky (looking up from the grass at the treehouse) the background is the sky's own top colour
const skyTop = [
  new THREE.Color().setRGB(0.42, 0.74, 0.78, THREE.SRGBColorSpace),
  new THREE.Color().setRGB(0.22, 0.24, 0.45, THREE.SRGBColorSpace)
];
scene.background = skyTop[0].clone();
scene.fog = new THREE.Fog('#efd2b4', 30, 95);

const theatre = new THREE.Group();
theatre.name = 'theatre';
scene.add(theatre);
const hills = [
  ['#7fb0ad', -16, 1.3, 1],
  ['#9cc4bb', -24, 1.9, 2],
  ['#bcd6c6', -33, 2.6, 3]
];
for (const [col, z, h, s] of hills) {
  const m = card(wavyTop(70, h, s * 5, h * 0.35, 2 + s), 0.12, paper(col));
  m.position.set(0, -1.2, z);
  m.castShadow = false;
  theatre.add(m);
}
// clouds and the sun hang on threads from the top of the theatre
const thread = new THREE.MeshStandardMaterial({ color: '#efe8dc', roughness: 1 }),
  hungs = [],
  skyV = new THREE.Vector3();
function hung(obj, x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.userData.live = true;
  const t = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 20, 4), thread);
  t.position.y = 10;
  g.add(t, obj);
  theatre.add(g);
  hungs.push(g);
  return g; // in the theatre: where a set pushes the hills back, the clouds go along
}
for (const [x, y, z, w, s] of [
  [-7, 3.6, -11, 2.6, 1],
  [5.5, 4.4, -13, 3.4, 2],
  [12, 3.2, -10, 2.2, 3]
]) {
  const c = card(cloudPts(w, s), 0.08, paper('#f7f1e6'), whiteEdge);
  c.castShadow = false;
  hung(c, x, y, z);
}
const sunCard = card(
  sunPts(1.1, 14),
  0.08,
  paper('#f2b94e', { extra: { emissive: '#f2a93e', emissiveIntensity: 0.35 } })
);
sunCard.castShadow = false;
const sun = hung(sunCard, -11, 4.6, -14);
const moonShape = [];
for (let i = 0; i <= 24; i++) {
  const a = -Math.PI / 2 + (Math.PI * i) / 24;
  moonShape.push([Math.cos(a) * 0.9, Math.sin(a) * 0.9]);
}
for (let i = 24; i >= 0; i--) {
  const a = -Math.PI / 2 + (Math.PI * i) / 24;
  moonShape.push([Math.cos(a) * 0.45 - 0.05, Math.sin(a) * 0.82]);
}
const moonCard = card(moonShape, 0.08, paper('#f3e2a0', { extra: { emissive: '#f3e2a0', emissiveIntensity: 0.6 } }));
moonCard.castShadow = false;
const moon = hung(moonCard, 9, 22, -14);
const stars = new THREE.Group();
theatre.add(stars);
{
  const R = rng(9);
  for (let i = 0; i < 16; i++) {
    const s = card(
      sunPts(0.18 + R() * 0.12, 5),
      0.04,
      paper('#f6e7ad', { extra: { emissive: '#f6e7ad', emissiveIntensity: 0.8 } })
    );
    s.castShadow = false;
    const g = hung(s, -20 + R() * 40, 24 + R() * 6, -16 - R() * 6);
    stars.add(g);
  }
}

// rain (rain.js): grey paper clouds on threads, let down while it rains, and a paper rainbow after it
const GLOOM = new THREE.Color('#141a3c');
const GALA = { key: new THREE.Color('#ffd49a'), hemi: new THREE.Color('#ffcfa0') };
const TWILIGHT = {
  violet: {
    sky: new THREE.Color('#7f74ae'),
    key: new THREE.Color('#d9b8e6'),
    hemi: new THREE.Color('#8f88d6'),
    dim: 0.24
  },
  wood: {
    sky: new THREE.Color('#5f8583'),
    key: new THREE.Color('#dfe3b4'),
    hemi: new THREE.Color('#6aa39c'),
    dim: 0.38
  },
  // (round the gnomes' campfire: dusk, so that the fire is what gives light)
  fire: {
    sky: new THREE.Color('#4a4a80'),
    key: new THREE.Color('#8f86cc'),
    hemi: new THREE.Color('#6a68b4'),
    dim: 0.68
  }
};
const DUSK = { sky: new THREE.Color('#f2a27c'), key: new THREE.Color('#ff9d63'), hemi: new THREE.Color('#d79ab0') };
const GREY = {
  sky: new THREE.Color('#b9c2c8'),
  key: new THREE.Color('#cfd6dc'),
  hemi: new THREE.Color('#aab6bf'),
  fog: new THREE.Color('#c3c8cc')
};
const rainClouds = [
  [-9, 3.4, -10.5, 3.0, 11],
  [-2.5, 4.2, -12, 3.8, 12],
  [4.5, 3.6, -10, 3.2, 13],
  [11, 4.4, -12.5, 3.4, 14]
].map(([x, y, z, w, sd]) => {
  const c = card(cloudPts(w, sd), 0.08, paper('#aeb6be'), whiteEdge);
  c.castShadow = false;
  const g = hung(c, x, 26, z);
  Object.assign(g.userData, { y, side: x, far: -10 - z });
  return g;
});
let rainbowT = 0,
  rainbowK = 0;
const rainbow = (() => {
  const g = new THREE.Group(),
    cols = ['#e98f8f', '#f2b56b', '#f2d36b', '#9ed9a0', '#9ec5ea', '#bba6ea'];
  cols.forEach((col, i) => {
    const r1 = 7.2 - i * 0.42,
      r0 = r1 - 0.42,
      pts = [];
    for (let k = 0; k <= 32; k++) pts.push([Math.cos((Math.PI * k) / 32) * r1, Math.sin((Math.PI * k) / 32) * r1]);
    for (let k = 32; k >= 0; k--) pts.push([Math.cos((Math.PI * k) / 32) * r0, Math.sin((Math.PI * k) / 32) * r0]);
    const c = card(pts, 0.05, paper(col));
    c.castShadow = false;
    c.position.z = i * 0.01;
    g.add(c);
  });
  return hung(g, 1.5, 26, -15.5);
})();

/* ---------------- sets: the places that exist right now ----------------
   A set is built by its file's build(S) under one group and thrown away whole. What a set tells the stage: floors (where
   she can stand), walls and solids (what she walks round), taps, trees, who lives there, the sea round it, its shots.
   The toolbox S is all a set file needs besides the kit. A set file thinks in its own measure, with its own middle at
   0, 0; the stage puts it at its place in the world (ORIGIN in lands.js) and moves everything it registers there.
   The set she stands on and its neighbours (NEAR) exist together, in one world: a bridge between two islands is a real
   bridge, owned by one of the two sets, and walking over it changes nothing but which set she is on. */
let sets = [],
  set = null,
  into = null; // every set that exists; the one she stands on; the one being built just now
const world = { ms: 0 };
/* The camera director. A set gives a list of shots; each is a way of looking at her, and all but the last have a zone (a box
   on the floor, [x0, z0, x1, z1]). While she stands in a shot's zone that shot is on; she must walk `pad` beyond its edge to
   leave it again, so a shot never flickers at its border. The last shot is the one for everywhere else. Going from one shot
   to the next every number glides, never jumps: only a door cuts. What a shot says:
     ax, az, fx, fz  the camera looks at a point between (ax, az) and her: fx = fz = 1 keeps her in the middle, less leans
     lag             how much of that the camera itself moves sideways (under 1 it turns a little instead)
     span, tall      how many steps wide the picture is at her distance, lying down and upright: a big span makes her small
     rise, riseTall  how high the camera stands for every step it stands back (lying down, upright)
     yaw             turned round her, in radians: plus looks from the east. Keep it small: 'up' on the stick is always away
                     from the camera, so a wide turn would bend her path while the shot changes
     dof, range      how strong the soft focus is, and how deep the sharp part (2 = twice as deep)
     play            false for a shot she only walks through (a bridge): she may be too small there to tap things
     far             (lying down) how many steps back the camera may stand at most, where a house is behind it: in a squarer
                     window the picture then gets narrower instead of the camera going further back
     ly, min         how far above her the camera looks (a toy's shot: up the ladder), and how close it may come (8 steps, or less)
     near, side      a still camera's give: how far she may come towards it, or to either side, from where it looks before it
                     moves along with her. So there is always ground beyond her to tap on the way back (Oscar, 2026-12-18:
                     "its tricky to walk back because we need to get like almost outside of the visible part of the screen")
     dist            how many steps from her the camera stands, whatever the window's shape (instead of span and tall): where
                     rock or sea is behind it (the meadow's gorge, eastcam.js)
     fov             how wide its lens is, up and down, in degrees (0: the usual one): wide and close by, what stands behind
                     her towers over her
     up              (a toy's or film's shot) what is different on a phone held upright: with dist and fov the picture there is
                     only a quarter as wide as lying down
     ahead           0 to 1: how much the picture runs ahead of her, the way she walks (`leadOn` below). A set that says `leads: true` gives it
                     to all its shots, as much as they go along with her (fx, fz); not where the camera turns far round (`soft`, `hold`) or has rock
                     or a wall behind it (`dist`), unless the shot says so itself. `leads: { near }`: their `aheadNear`
     aheadNear       how much of that goes towards us (0: only to either side, where the camera has rock behind it)
     glide           how fast it goes there (1.7 as usual) */
const SHOT_KEYS = [
  'ax',
  'az',
  'fx',
  'fy',
  'fz',
  'lag',
  'span',
  'tall',
  'rise',
  'riseTall',
  'yaw',
  'dof',
  'range',
  'ly',
  'min',
  'near',
  'side',
  'dist',
  'fov',
  'ahead',
  'aheadNear'
];
const SHOT_DEF = {
  ax: 0,
  az: 0,
  fx: 1,
  fy: 0.5,
  fz: 1,
  lag: 1,
  span: 14,
  tall: 8,
  rise: 0.28,
  riseTall: 0.5,
  near: 99,
  side: 99,
  yaw: 0,
  dof: 1,
  range: 1,
  ly: 0,
  min: 8,
  pad: 0.8,
  dist: 0,
  fov: 0,
  ahead: 0,
  aheadNear: 1,
  play: true
};
const SHOT0 = { ...SHOT_DEF, name: 'eiland', fx: 0.7, fz: 0.6, lag: 0.8, span: 12.5, tall: 7.5 }; // the test island's, and the look it was approved with
let shot = SHOT0,
  camYaw = 0,
  shotChanges = 0,
  lens = null,
  herPace = 1, // (S.slow)
  nudge = false; // (nudge: for this frame, the sky button wiggles to be noticed)   // (lens: a set's wish for this frame only, S.lens: say a deeper sharp part while something far off matters)
const cam = { ...SHOT0, far: 0 }; // (far: how much of its distance is `dist`, 0 to 1)   // what the camera is doing right now: on its way to `shot`
const inZone = (s, x, z, pad = 0) =>
  !s.zone ||
  // (`when`: a shot that is there only part of the story)
  ((!s.when || s.when()) && x > s.zone[0] - pad && x < s.zone[2] + pad && z > s.zone[1] - pad && z < s.zone[3] + pad);
function shotFor(x, z) {
  // (off the paths, in among the trees of a wood (a floor marked `wild`: the forest once it is awake), a room's camera
  // keeps her a good way past its zone, so a step in among the trees does not swing the picture away and back)
  const pad = floorAt(x, z)?.wild ? Math.max(shot.pad || 0, 2) : shot.pad;
  if (shot.zone && inZone(shot, x, z, pad) && sets.some(s => s.shots.includes(shot))) return shot;
  for (const s of sets) {
    const hit = s.shots.find(q => q.zone && inZone(q, x, z));
    if (hit) return hit;
  }
  return set.shots[set.shots.length - 1]; // everywhere else: the last shot of the set she stands on
}
/* The camera sets off before she gets there: while she walks, the shot is chosen for where she will be LEAD seconds on (along
   her way when a tap sent her, straight on when she is steered), so that the new place is in view as she comes into it.
   Stopping short of it keeps the new shot, or the picture would swing back; turning round gives her the old one again.
   Not into or out of a shot that turns far round (`soft`, `hold`): walls stand between, and those keep their own moment. */
const LEAD = 1.2;
const herGo = { x: 0, z: 0, vx: 0, vz: 0, at: null, tapped: false };
function spotAhead(dist) {
  let x = girl.x,
    z = girl.z;
  if (!target) {
    const v = Math.hypot(herGo.vx, herGo.vz);
    return [x + (herGo.vx / v) * dist, z + (herGo.vz / v) * dist];
  }
  for (const [px, pz] of [...(target.way || []), [target.x, target.z]]) {
    const d = Math.hypot(px - x, pz - z);
    if (d >= dist) return [x + ((px - x) * dist) / d, z + ((pz - z) * dist) / d];
    dist -= d;
    x = px;
    z = pz;
  }
  return [x, z];
}
function shotAhead(dt) {
  const now = shotFor(girl.x, girl.z),
    dx = girl.x - herGo.x,
    dz = girl.z - herGo.z;
  herGo.x = girl.x;
  herGo.z = girl.z;
  // (put down somewhere else, in a toy, a doorway or the air: only where she is counts)
  if (camCut || playing || through || flight.on || reveal || dt <= 0 || Math.hypot(dx, dz) > 1) {
    herGo.vx = herGo.vz = 0;
    herGo.at = null;
    return now;
  }
  const k = 1 - Math.exp(-dt * 8);
  herGo.vx += (dx / dt - herGo.vx) * k;
  herGo.vz += (dz / dt - herGo.vz) * k;
  const v = Math.hypot(herGo.vx, herGo.vz),
    turns = q => q.soft || q.hold;
  // (a tap's walk that has just ended: she stands there, however fast she came. Taken for steered, it looked on past the end)
  const ended = !target && (herGo.tapped || Math.hypot(dx, dz) < 1e-4);
  herGo.tapped = !!target;
  if (v < 0.5 || ended) {
    if (herGo.at && Math.hypot(girl.x - herGo.at[0], girl.z - herGo.at[1]) < 4) return shot;
    herGo.at = null;
    return now;
  }
  const at = spotAhead(Math.min(4, v * LEAD)),
    h = heightAt(...at);
  if (h === null || Math.abs(h - (girl.y || 0)) > 1.3) return herGo.at ? shot : now;
  const next = shotFor(...at);
  if (next === shot && !herGo.at) return now === shot || turns(now) ? now : shot;
  // (a picture that opens with her steps closes with them too: left early for the open lawn, it jumped)
  if (turns(next) || turns(now) || (now.opens?.near && !next.zone)) {
    herGo.at = null;
    return now;
  }
  herGo.at = next === now ? null : at;
  return next;
}
// the stick and her drawings think in the screen's left-right and near-far; the floor's east and south are turned by the camera's yaw
const toFloor = (sx, sz, yw = camYaw) => [
  sx * Math.cos(yw) + sz * Math.sin(yw),
  -sx * Math.sin(yw) + sz * Math.cos(yw)
];
// (a shot that turns far round, `hold: true` (the forest's cave, from the east): while the stick stays pushed, 'up' keeps
// meaning what it meant when the push began, so her path does not swing round under her thumb as the camera turns. Let go
// and push again, and it follows the camera. Only for such a shot: everywhere else the stick follows the camera at once)
let stickYaw = null,
  stickShot = null;
/* The picture runs ahead of her, so that where she is going shows long before she is there: to either side, and towards us, where the ground ends
   soonest below in the picture (there the camera rises a little too). It is made of her own steps: each one pushes it on a bit the way she goes, and turned round it comes
   back with the steps back. She stands still, it stays as it is. x, z in the floor's measure */
const LEADS = { side: 2.8, near: 2.5, far: 0.4, push: 1, soft: 2, rise: 0.13 };
const lead = { x: 0, z: 0, px: 0, pz: 0 };
// (how far down the picture her feet may come, 0 the middle and 1 the bottom edge; and for a test, to see how it was without)
const ROOM = 0.5;
let noRoom = false;
// (0 to 1: how far it runs ahead towards us)
let nearer = 0;
function leadOn() {
  const dx = girl.x - lead.px,
    dz = girl.z - lead.pz,
    d = Math.hypot(dx, dz);
  lead.px = girl.x;
  lead.pz = girl.z;
  // (put down somewhere else: from nothing)
  if (camCut || d > 1.5) return void (lead.x = lead.z = 0);
  if (d < 1e-4 || playing || through || flight.on || reveal) return;
  // (her way as the picture sees it)
  const [sx, sz] = toScreen(dx / d, dz / d),
    [tx, tz] = toFloor(sx * LEADS.side, sz * (sz > 0 ? LEADS.near : LEADS.far)),
    left = Math.hypot(tx - lead.x, tz - lead.z);
  if (left < 1e-4) return;
  const by = Math.min(LEADS.push, left / LEADS.soft) * Math.min(d, 1);
  lead.x += ((tx - lead.x) / left) * Math.min(by, left);
  lead.z += ((tz - lead.z) / left) * Math.min(by, left);
}
/* `opens` { from, to, ...how the shot looks there }: the picture changes with her own steps, from the shot itself where she is at
   x = `from` to that other look at x = `to`. Nothing sets off by itself: she stops, it stops (the garden, up to the stair) */
function opened(q, x, z) {
  const o = q.opens;
  if (!o) return q;
  // (`near` [x, z]: `from` and `to` are how far she still is from that spot, whichever way she comes)
  const at = o.near ? Math.hypot(x - o.near[0], z - o.near[1]) : x,
    // (`out`: on her way off again it closes sooner, by her steps too, or she walked out of the picture)
    off = o.out ? clamp((lead.x * (x - o.ax) + lead.z * (z - o.az)) / (Math.hypot(x - o.ax, z - o.az) || 1) / LEADS.side, 0, 1) : 0,
    u = ease01((at - o.from) / (o.to - o.from)) * (1 - ease01(off));
  if (!u) return q;
  const r = { ...q };
  for (const n of SHOT_KEYS) if (n in o) r[n] = lerp(q[n], o[n], u);
  return r;
}
// (seconds since the camera set off on a soft glide, and the ramp that glide starts with)
let softT = Infinity;
// (`ease`: so many seconds in which the camera gets going into or out of that shot, instead of setting off at full speed. The shot may still be chosen ahead of her)
let easeT = Infinity,
  easeFor = 0;
const ease01 = u => {
  const k = Math.max(0, Math.min(1, u));
  return k * k * (3 - 2 * k);
};
const toScreen = (wx, wz) => [
  wx * Math.cos(camYaw) - wz * Math.sin(camYaw),
  wx * Math.sin(camYaw) + wz * Math.cos(camYaw)
];
const baseTaps = []; // meshes that answer a tap on every set (she and her unicorn)
const baseSpots = []; // ...and the things themselves, to find the one nearest a finger that just missed
function tapTarget(obj, fn, list = into.taps, spots = into.tapSpots) {
  obj.traverse(o => {
    if (o.isMesh) {
      o.userData.tap = fn;
      list.push(o);
    }
  });
  spots.push({ obj, fn });
}

// lollipop trees: two slotted card discs on a stick, a smaller disc of another shade glued on each face
function lollipop(x, z, y, r, col, col2, seed, stickH = 1.25) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  into.root.add(g);
  const sway = new THREE.Group();
  sway.userData.live = true;
  g.add(sway);
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, stickH, 8), paper('#7a5a3e'));
  stick.position.y = stickH / 2;
  stick.castShadow = stick.receiveShadow = true;
  sway.add(stick); // (the same shadow flags and side as its crown: the whole tree is then one draw)
  // one disc of card on the stick, with smaller discs of other shades glued on, front and back
  const d = card(circlePts(r, seed), 0.06, paper(col), whiteEdge);
  d.position.y = stickH + r * 0.78;
  sway.add(d);
  for (const side of [1, -1]) {
    const d2 = card(circlePts(r * 0.64, seed + side * 3), 0.03, paper(col2), whiteEdge);
    d2.position.set(0.07 * side, stickH + r * 0.9, 0.05 * side);
    sway.add(d2);
    const d3 = card(circlePts(r * 0.3, seed + side * 5), 0.03, paper(col), whiteEdge);
    d3.position.set(0.12 * side, stickH + r * 1.02, 0.075 * side);
    sway.add(d3);
  }
  bake(sway);
  into.local.push({ x, z, r: 0.3 });
  into.solids.push({ x: x + into.ox, z: z + into.oz, r: 0.3 });
  const t = { g, sway, wob: 0, x, z, top: stickH + r * 0.78, kind: 'leaf' };
  into.trees.push(t);
  tapTarget(g, () => {
    t.wob = 1;
    sfx.rustle();
    if (sets.some(q => q.table?.shake(t))) return;
    // (a tree with fruit of its own, the village's orchard: its apples or pears, loosefruit.js)
    if (t.onShake) return t.onShake();
    shake(t);
  });
  return t;
}
/** a paper tree's card: drawing D cut out once per `key` and shared by every tree of that key (a grove of pines is a handful
 *  of drawings, not one each). Only the paper itself takes a tap, not the card's empty corners */
const treeCards = new Map();
function treeCard(key, D, W, H) {
  let k = treeCards.get(key);
  if (!k) {
    // (it stands on its lowest paper: footOf in cut.js)
    const foot = footOf(D),
      map = lazyTex(() => cutout(D.w, D.h + foot.pad, D.draw, PAPER, FINE_CARD));
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    k = {
      foot,
      // (the cut-out's alpha is read back when a tap first needs it)
      get alpha() {
        return (k.read ||= map.image.getContext('2d').getImageData(0, 0, map.image.width, map.image.height));
      },
      mat: new THREE.MeshStandardMaterial({
        map,
        alphaTest: 0.5,
        side: THREE.DoubleSide,
        roughness: 0.9,
        bumpMap: paperBump,
        bumpScale: 0.6
      }),
      depth: new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: 0.5 })
    };
    treeCards.set(key, k);
  }
  const unit = H / D.h,
    tall = H + k.foot.pad * unit,
    under = (k.foot.pad + k.foot.low) * unit,
    geo = new THREE.PlaneGeometry(W, tall);
  geo.translate(0, tall / 2 - under, 0);
  const m = new THREE.Mesh(geo, k.mat);
  m.userData.under = under;
  m.castShadow = true;
  m.customDepthMaterial = k.depth;
  m.userData.live = true;
  const cast = THREE.Mesh.prototype.raycast;
  m.raycast = function (rc, out) {
    const tmp = [];
    cast.call(this, rc, tmp);
    for (const h of tmp) {
      const { width, height, data } = k.alpha,
        px = Math.round(h.uv.x * (width - 1)),
        py = Math.round((1 - h.uv.y) * (height - 1));
      if (data[(py * width + px) * 4 + 3] > 128) out.push(h);
    }
  };
  return m;
}
/** a paper tree standing at (x, y, z): the card `m` in a group that wobbles when tapped. It turns to the camera as a figure
 *  does (in the frame loop) and is never glued, so it stays itself while she is on another island too */
function paperTree(x, z, y, m, top, kind, r = 0.3, tap = null) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  into.root.add(g);
  const sway = new THREE.Group();
  sway.userData.live = true;
  g.add(sway);
  sway.add(m);
  into.local.push({ x, z, r });
  into.solids.push({ x: x + into.ox, z: z + into.oz, r });
  const t = { g, sway, wob: 0, x, z, top, kind, card: true };
  into.trees.push(t);
  tapTarget(g, () => {
    t.wob = 1;
    sfx.rustle();
    if (sets.some(q => q.table?.shake(t))) return;
    // (a tree with a tap of its own, the beach's palms: their coconut, not the apples and socks every other tree drops)
    if (t.onShake) return t.onShake();
    if (tap) tap(t);
    else shake(t);
    // (one of a wood's own, beside a way: it rustles, and she walks on to the ground behind it)
    return t.passes ? 'on' : null;
  });
  return t;
}
// umbrella trees, the meadow's own: a cut-paper card (Oscar, 2026-12-01: "i want the trees paper style"), a dark trunk forking
// under a wide, flat crown of three layers of paper (flowercards.js umbrellaTree)
function umbrella(x, z, y, r = 1.1, col = '#7f9d5e', col2 = '#9bb877', seed = 1) {
  const D = umbrellaTree(col, col2, seed),
    W = r * 2.25,
    H = (W * D.h) / D.w;
  return paperTree(x, z, y, treeCard(['umbrella', col, col2, seed].join('|'), D, W, H), H * 0.72, 'leaf');
}
// pines, cut from paper too (they were three cones; Oscar, 2026-12-01, wants everything but the ground paper style): three
// tiers with a zigzag hem on a short trunk (flowercards.js pineTree). `h` is how tall the old cones stood; the card is as tall.
// Every pine of a colour shares one of three drawings
function pine(x, z, y, h, col) {
  const v = Math.floor(Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453)) % 3,
    D = pineTree(col, v),
    H = 0.35 + h * 0.9,
    W = (H * D.w) / D.h;
  return paperTree(x, z, y, treeCard(['pine', col, v].join('|'), D, W, H), 0.35 + h * 0.55, 'pine', 0.32);
}
/** the sea: rows of wavy card, like a toy theatre, one sea for everything that exists. Every set says what water it wants
 *  round it (S.sea: the outlines its rows are cut around, how far it reaches); the stage makes one sea of all of that */
const seaRoot = new THREE.Group();
seaRoot.name = 'sea';
scene.add(seaRoot);
let seaRows = [],
  seaChunks = []; // (the sea lies in pieces, each cut when the camera first looks at it: cutPiece)
const view = new THREE.Frustum(),
  viewM = new THREE.Matrix4();
/* Cutting it takes a second. So it is work that can stop after any row: at once when a set is built, and a few milliseconds a frame when the
   island comes up in the middle of a film. The old sea lies there until the new one is whole */
let seaWork = null,
  // (cut ahead, and kept back until a film has something before it: `seaLand(true, 'held')`, `seaShow()`)
  seaHeld = false;
function buildSea(soon = false, held = false) {
  seaHeld = held;
  seaWork = cutSea();
  if (!soon) seaStep(Infinity);
}
function seaStep(ms) {
  const till = performance.now() + ms;
  while (seaWork && performance.now() < till) {
    const q = seaWork.next();
    if (q.done) seaWork = null;
    else if (q.value === 'held') return;
  }
}
function* cutSea() {
  const root = new THREE.Group(),
    rows = [],
    turned = [],
    chunks = [];
  const swap = () => {
    seaRoot.traverse(o => {
      if (o.geometry) o.geometry.dispose();
    });
    seaRoot.clear();
    seaRoot.add(root);
    seaRows = rows;
    seaChunks = chunks;
  };
  const asks = [...sets, ...nearby.stubs].map(s => s.seaAsk).filter(Boolean);
  if (!asks.length) return swap();
  const land = asks.flatMap(a => a.land),
    waveMasks = asks.flatMap(a => (a.wavesUnderLand ? [] : a.land)),
    x0 = Math.min(...asks.map(a => a.x0)),
    x1 = Math.max(...asks.map(a => a.x1)),
    z0 = Math.min(...asks.map(a => a.z0)),
    z1 = Math.max(...asks.map(a => a.z1));
  const deep = asks.length === 1 ? asks[0].deep : [x1 - x0 + 500, z1 - z0 + 400, (x0 + x1) / 2, (z0 + z1) / 2]; // (deep water far beyond the waves: from the balloon the sea has no end)
  const blues = ['#5f9fae', '#6fb0b8', '#4f8ea2', '#7fbcc0', '#5a97a8'],
    fine = Math.min(...asks.map(a => a.fine)); // how many cuts per step along a wave
  const bed = new THREE.Mesh(new THREE.PlaneGeometry(deep[0], deep[1]), paper('#3f6f80'));
  bed.rotation.x = -Math.PI / 2;
  bed.position.set(deep[2], -1.05, deep[3]);
  bed.receiveShadow = true;
  root.add(bed);
  let k = 0;
  for (let z = z0; z <= z1; z += 0.75, k++) {
    // each row has a rhythm of its own: seen from low down, crests that shift evenly from row to row join up into long slanting lines
    const own = (Math.abs(Math.sin((k + 7) * 12.9898) * 43758.5453) % 1) * Math.PI * 2;
    // where land is, the row is cut around it: one stretch of water between every two stretches of land
    const dry = [];
    for (const p of waveMasks) {
      let a = 1e9,
        b = -1e9;
      // (every corner of every shore, for every row: no lists of its own)
      for (let i = 0; i < p.length; i++) {
        const q = p[i],
          x = q[0];
        if (Math.abs(q[1] - z) < 0.5) {
          if (x < a) a = x;
          if (x > b) b = x;
        }
      }
      if (a < b) dry.push([a + 0.4, b - 0.4]);
    }
    dry.sort((p, q) => p[0] - q[0]);
    const parts = [];
    let from = x0;
    for (const [a, b] of dry) {
      if (a > from) parts.push([from, a]);
      from = Math.max(from, b);
    }
    parts.push([from, x1]);
    for (const [a, b] of parts) {
      const w = b - a;
      if (w < 0.5) continue;
      rows.push({ z, base: a, k, w, own, n: Math.ceil(w * fine), col: paper(blues[k % blues.length]) });
    }
    yield;
  }
  seaPieces(rows, root, chunks);
  yield* turnedSea(waveMasks, { x0, x1, z0, z1, fine, blues }, turned);
  seaPieces(turned, root, chunks, true);
  while (seaHeld) yield 'held';
  swap();
  yield* buildSeaLife(land, x0, x1, z0, z1);
}
/** the wave nearest to (x, z): { z: where its card stands, y: how high its crest is there now }. For whatever swims just behind it, so that the
 *  water hides its belly (tickletoes.js). The same sums as in cutSea and its rocking */
let crestRow = null;
function seaCrest(x, z) {
  const fits = r => Math.abs(r.z - z) <= 0.375 && x >= r.base && x <= r.base + r.w;
  if (!crestRow || !seaRows.includes(crestRow) || !fits(crestRow)) crestRow = seaRows.find(fits) || null;
  if (!crestRow) return null;
  const { own, k } = crestRow,
    u = x - Math.sin(tick * 0.05 + k * 1.7) * 0.12;
  return { z: crestRow.z, y: -0.58 + Math.sin(u * 2.1 + own) * 0.085 + Math.sin(u * 0.7 + own * 1.7) * 0.05 };
}
/** the rows of the sea stand like the waves of a toy theatre: right from the front, bare card from the side. So there is a
 *  second sea whose rows run north to south, for when the camera looks east or west; seaFacing lets one sink as the other rises */
function* turnedSea(masks, { x0, x1, z0, z1, fine, blues }, turned) {
  let k = 0;
  for (let x = x0; x <= x1; x += 0.75, k++) {
    // (a rhythm of its own here too)
    const own = (Math.abs(Math.sin(k * 12.9898) * 43758.5453) % 1) * Math.PI * 2;
    // the row is cut wherever it crosses a shore
    const dry = [];
    for (const p of masks) {
      const at = [];
      for (let i = 0; i < p.length; i++) {
        const q = p[i],
          r = p[i + 1 < p.length ? i + 1 : 0],
          ax = q[0],
          bx = r[0],
          az = q[1],
          bz = r[1];
        if (ax > x !== bx > x) at.push(az + ((x - ax) / (bx - ax)) * (bz - az));
      }
      at.sort((a, b) => a - b);
      for (let i = 0; i + 1 < at.length; i += 2) if (at[i + 1] - at[i] > 0.8) dry.push([at[i] + 0.4, at[i + 1] - 0.4]);
    }
    dry.sort((p, q) => p[0] - q[0]);
    const parts = [];
    let from = z0;
    for (const [a, b] of dry) {
      if (a > from) parts.push([from, a]);
      from = Math.max(from, b);
    }
    parts.push([from, z1]);
    for (const [a, b] of parts) {
      const w = b - a;
      if (w < 0.5) continue;
      turned.push({ z: b, base: x, k, w, own, n: Math.ceil(w * fine), col: paper(blues[k % blues.length]) });
    }
    yield;
  }
}
/** which of the two seas stands up: the one whose rows face the camera */
const seaLow = [{ value: 0 }, { value: 1 }];
function seaFacing(yaw) {
  // (one is nearly down before the other comes up: for a moment the water is calm, never a lattice of both)
  const a = Math.abs(Math.sin(yaw)),
    ease = t => {
      t = Math.min(1, Math.max(0, t));
      return t * t * (3 - 2 * t);
    };
  seaLow[0].value = ease((a - 0.5) / 0.22);
  seaLow[1].value = 1 - ease((a - 0.6) / 0.21);
}
/* ---------------- life on the sea (Oscar: "the sea also feels kinda boring") ----------------
   Out on the water, away from the islands: little sailboats drifting slowly round, rocking; now and then a fish leaps
   out in an arc with a splash; gulls glide in wide circles; and once in a while, far out, a whale's back rises and it
   blows a spout. Seen from the boat, the zipline, the telescope, and above all from her flying unicorn */
const seaLife = { boats: [], fish: [], gulls: [], whale: null, figs: null };
// the water by the beach's rowing boat, from behind it to the camera before it: a sailing boat there hides the sisters
const inBoatPicture = (x, z) => Math.abs(x - 87.5) < 16 && z > 26 && z < 60;
// the broad rock off the village's cove (cove.js) and the water before it, where the fish come to her toes: no boat's round goes through it
const onCoveRock = b => Math.abs(Math.hypot(b.cx + 21.8, b.cz - 17.4) - b.r) < 4.4;
// the water before each jetty, where the rowing boat comes in by itself (boat.js): none there either
const onLane = b => {
  const s = shared.boat?.state();
  return !!s?.moors.some(([mx, mz], i) => {
    const [sx, sz] = s.stands[i],
      l = Math.hypot(mx - sx, mz - sz) || 1,
      ux = (mx - sx) / l,
      uz = (mz - sz) / l,
      k = Math.max(0, Math.min(16, (b.cx - mx) * ux + (b.cz - mz) * uz));
    return Math.hypot(mx + ux * k - b.cx, mz + uz * k - b.cz) < b.r + 1.7;
  });
};
const isDry = (x, z) => {
  const f = floorAt(x, z);
  return !!f && !f.swim;
};
const OWN_WAY = /^(zeilboot|zeevis|zeewalvis|kliffwalvis|walvis|zeedolfijn|zeeschildpad|fles|verloren-ster|zeemeeuw|veer)/;
/** what of it the rowing boat goes round (afloat.js) */
const seaAfloat = () => {
  const all = seaLife.boats.map(({ f }) => ({ x: f.x, z: f.z, l: 0.3, r: 0.42 })),
    w = seaLife.whale;
  if (w && w.f.g.visible && w.t < 3.6) all.push({ x: w.x, z: w.z, l: 2.4, r: 0.75 });
  // whoever else is in the water near it: swimmers, mermaids on their rocks, ducks, seals, balls, buoys. Not what has its own place in
  // the list or is there to row up to (OWN_WAY), not what flies or jumps, and nobody right before a jetty: there it has to come in
  const ours = shared.boat?.boat;
  if (ours) {
    const moors = shared.boat.state().moors;
    for (const f of figures) {
      if (f.kid || f.inBoat || f === uni || !f.g.visible || OWN_WAY.test(f.name)) continue;
      const m = f.g.matrixWorld.elements,
        [x, y, z] = [m[12], m[13], m[14]];
      if (Math.abs(x - ours.x) > 7 || Math.abs(z - ours.z) > 7 || y < WATER_Y - 1 || y > WATER_Y + 0.5) continue;
      if (isDry(x, z) || moors.some(([a, b]) => Math.hypot(a - x, b - z) < 2.2)) continue;
      let shown = true;
      for (let o = f.g.parent; o; o = o.parent) shown &&= o.visible;
      // (up out of the water: on a rock, so round the rock)
      if (shown) all.push({ x, z, l: Math.min(0.7, f.W * 0.3), r: y > WATER_Y + 0.12 ? 0.85 : 0.4 });
    }
  }
  return all;
};
function* buildSeaLife(land, x0, x1, z0, z1) {
  // (close enough to the islands to be seen from them: between `far` and far + 9 steps from the nearest shore)
  const R = rng(915),
    near = (x, z) => Math.min(...land.map(p => (inPoly(p, x, z) ? -1 : edgeDist(p, x, z)))),
    out = (x, z, far) => {
      const d = near(x, z);
      return d >= far && d < far + 9;
    };
  let turn = 0; // round the islands in turn, so every island has some life on the water by it
  const spot = far => {
    const p = land[turn++ % land.length];
    let bx0 = 1e9,
      bz0 = 1e9,
      bx1 = -1e9,
      bz1 = -1e9;
    for (const [x, z] of p) {
      bx0 = Math.min(bx0, x);
      bz0 = Math.min(bz0, z);
      bx1 = Math.max(bx1, x);
      bz1 = Math.max(bz1, z);
    }
    for (let i = 0; i < 400; i++) {
      const x = bx0 - far - 8 + R() * (bx1 - bx0 + 2 * far + 16),
        z = bz0 - far - 8 + R() * (bz1 - bz0 + 2 * far + 16);
      if (x > x0 && x < x1 && z > z0 && z < z1 && out(x, z, far)) return [x, z];
    }
    return null;
  };
  if (!seaLife.figs) {
    // the figures are made once; each new sea only finds them new places
    seaLife.figs = {
      fish: [0, 1, 2, 3, 4, 5, 6, 7].map(i => {
        const f = makeFigure('zeevis' + i, PROPS.vis);
        f.thing = true;
        f.g.scale.setScalar(2.2);
        f.g.visible = false;
        return f;
      }),
      gulls: [0, 1, 2, 3, 4, 5, 6, 7].map(i => {
        const f = makeFigure('zeemeeuw' + i, ANIMALS2.meeuw);
        f.thing = true;
        f.g.scale.setScalar(1.15);
        f.act = tick => f.setFrame(1 + (Math.floor(tick / 3 + i) % 2));
        return f;
      }),
      // the sailing boats and the far whale: paper cards, as everything is (Oscar: "the whale should be paper style. the sailboats too")
      boats: [...Array(12)].map((_, i) => {
        const f = makeFigure('zeilboot' + i, CARDS3[['zeilboot', 'zeilboot2', 'zeilboot3', 'zeilboot4'][i % 4]]);
        f.thing = true;
        f.g.visible = false;
        f.act = tick => f.setFrame(Math.floor(tick / 9 + i) % 2);
        return f;
      }),
      whale: (() => {
        const f = makeFigure('zeewalvis', WHALE);
        f.thing = true;
        f.g.scale.setScalar(0.8);
        f.g.visible = false;
        f.act = () => f.setFrame((seaLife.whale && seaLife.whale.frame) || 0);
        return f;
      })()
    };
  }
  yield;
  const boats = [];
  for (const f of seaLife.figs.boats) {
    const c = spot(4);
    yield;
    if (!c) continue;
    boats.push({
      f,
      cx: c[0],
      cz: c[1],
      r: 2 + R() * 2.5,
      a: R() * 6.28,
      sp: (0.04 + R() * 0.04) * (R() < 0.5 ? -1 : 1),
      ph: R() * 6
    });
  }
  const fish = [];
  for (const f of seaLife.figs.fish) {
    const q = { f, at: spot(3), t: -1 - R() * 5 };
    if (q.at) fish.push(q);
    yield;
  }
  const gulls = [];
  for (const [i, f] of seaLife.figs.gulls.entries()) {
    const c = spot(2) || [0, 0];
    yield;
    gulls.push({
      f,
      cx: c[0],
      cz: c[1],
      r: 4 + R() * 3,
      a: R() * 6.28,
      sp: (0.18 + R() * 0.1) * (i % 2 ? 1 : -1),
      h: 3 + R() * 1.5
    });
  }
  // (last, so nothing else changes place)
  const whaleAt = spot(7);
  for (const b of boats)
    for (let i = 0; i < 60 && (inBoatPicture(b.cx, b.cz) || onCoveRock(b) || onLane(b)); i++) {
      const c = spot(4);
      if (c) [b.cx, b.cz] = c;
      yield;
    }
  for (const f of seaLife.figs.boats) f.g.visible = boats.some(b => b.f === f);
  for (const f of seaLife.figs.fish) f.g.visible = false;
  Object.assign(seaLife, { boats, fish, gulls });
  {
    const c = whaleAt;
    seaLife.figs.whale.g.visible = false;
    seaLife.whale = c ? { f: seaLife.figs.whale, x: c[0], z: c[1], t: -6 } : null;
  }
}
function stepSeaLife(dt) {
  const ours = shared.boat?.boat;
  if (shared.afloat && !shared.afloat.includes(seaAfloat)) shared.afloat.push(seaAfloat);
  // (made before the rowing boat's jetties were there, one may sail right before them: that one stays away)
  if (ours && seaLife.lanes !== seaLife.boats) {
    seaLife.boats = seaLife.lanes = seaLife.boats.filter(b => !onLane(b) || (b.f.g.visible = false));
  }
  for (const b of seaLife.boats) {
    const f = b.f;
    // (it waits for the rowing boat to be past, rather than sail into it)
    if (ours) {
      const a = b.a + b.sp * 4,
        d = Math.hypot(f.x - ours.x, f.z - ours.z),
        then = Math.hypot(b.cx + Math.cos(a) * b.r - ours.x, b.cz + Math.sin(a) * b.r * 0.6 - ours.z),
        go = d < 3.4 && then < d ? 0 : 1;
      b.go = (b.go ?? 1) + (go - (b.go ?? 1)) * Math.min(1, dt * 2);
    }
    b.a += b.sp * dt * (b.go ?? 1);
    // (lies the rowing boat right against it, with the shore at its other side perhaps: it drifts a little aside, so nobody gets stuck)
    if (ours) {
      const c = Math.cos(ours.a),
        n = -Math.sin(ours.a),
        k = Math.max(-0.8, Math.min(1, (f.x - ours.x) * c + (f.z - ours.z) * n)),
        dx = f.x - ours.x - c * k,
        dz = f.z - ours.z - n * k,
        d = Math.hypot(dx, dz) || 1;
      if (d < 1.15) {
        const go = Math.min(1.15 - d, 0.7 * dt) / d;
        if (!isDry(f.x + (dx / d) * 1.2, f.z + (dz / d) * 1.2)) {
          b.cx += dx * go;
          b.cz += dz * go;
        }
      }
    }
    f.x = b.cx + Math.cos(b.a) * b.r;
    f.z = b.cz + Math.sin(b.a) * b.r * 0.6;
    f.floatY = f.y = WATER_Y - 0.12 + Math.sin(time * 1.6 + b.ph) * 0.04;
    f.face = -Math.sin(b.a) * Math.sign(b.sp) > 0 ? 1 : -1;
    f.lean = Math.sin(time * 1.1 + b.ph) * 0.05;
  }
  for (const q of seaLife.fish) {
    q.t += dt;
    const f = q.f;
    if (q.t < 0) {
      f.g.visible = false;
      continue;
    }
    // (not up through the rowing boat)
    if (q.t - dt < 0 && ours && Math.hypot(q.at[0] - ours.x, q.at[1] - ours.z) < 2.8) {
      q.t = -1;
      f.g.visible = false;
      continue;
    }
    const k = q.t / 1.1;
    if (k >= 1) {
      q.t = -3 - Math.random() * 6;
      f.g.visible = false;
      confetti(f.x, WATER_Y + 0.1, f.z, ['#cfeaf0', '#f6efe2'], 5, undefined, 1.2);
      continue;
    }
    if (k === q.t / 1.1 && q.t - dt < 0)
      confetti(q.at[0], WATER_Y + 0.1, q.at[1], ['#cfeaf0', '#f6efe2'], 5, undefined, 1.2);
    f.g.visible = true;
    f.x = q.at[0] + (k - 0.5) * 1.6;
    f.z = q.at[1];
    f.floatY = f.y = WATER_Y - 0.1 + Math.sin(k * Math.PI) * 1.1;
    f.face = 1;
    f.lean = (0.5 - k) * 2.2;
  }
  for (const q of seaLife.gulls) {
    q.a += q.sp * dt;
    const f = q.f;
    f.x = q.cx + Math.cos(q.a) * q.r;
    f.z = q.cz + Math.sin(q.a) * q.r * 0.6;
    f.floatY = f.y = q.h + Math.sin(time * 0.9 + q.r) * 0.25;
    f.face = -Math.sin(q.a) * Math.sign(q.sp) > 0 ? 1 : -1;
  }
  const w = seaLife.whale;
  if (w) {
    w.t += dt;
    if (w.t >= 0 && w.t - dt < 0 && ours && Math.hypot(w.x - ours.x, w.z - ours.z) < 5.5) w.t = -1;
    const f = w.f;
    if (w.t < 0) f.g.visible = false;
    else {
      const up =
        w.t < 0.9
          ? w.t / 0.9
          : w.t < 3.6
            ? 1
            : w.t < 3.8
              ? 1 - (w.t - 3.6) / 0.2
              : w.t < 4.3
                ? (w.t - 3.8) / 0.5
                : Math.max(0, 1 - (w.t - 4.3) / 0.8); // up, a blow; then only its tail, and gone
      f.g.visible = up > 0;
      f.x = w.x;
      f.z = w.z;
      f.face = 1;
      f.floatY = f.y = WATER_Y + whaleFoot(up, 0.8);
      w.frame = w.t > 3.8 ? 2 : w.t > 1.0 && w.t < 2.4 ? 1 : 0;
      if (w.t > 1.0 && w.t - dt <= 1.0) {
        const distance = Math.hypot(girl.x - w.x, girl.z - w.z);
        if (set.seaAsk && distance < 10) sfx.splash(0.7 * (1 - distance / 10));
        confetti(
          w.x + SPOUT.x * 0.8,
          WATER_Y + SPOUT.y * 0.8,
          w.z,
          ['#fbf7ee', '#cfeaf0', '#e8f4f6'],
          22,
          undefined,
          3.4,
          true
        );
      } // the spout
      if (w.t > 5.2) w.t = -10 - Math.random() * 10;
    }
  }
}
/** a spot on the castle's island in the world's measure, from its own: the island has moved more than once */
const atCastle = (x, z) => [ORIGIN.kasteel[0] + x, ORIGIN.kasteel[1] + z];
/** build one set at its place in the world */
/** where the birdwatcher hides on each island (the world's measure; watcher.js) */
const WATCH = {
  dorp: [-4.95, 16.75], // (one of the heaps of earth for the big flowers: `taken` in set-dorp.js, keep the two the same)
  bos: [5.4, -43.35], // (in the front row of pines along the way east to the fawn: `WATCHER` in set-bos.js, keep the two the same)
  wei: [41.15, 2.63], // (in the thick of the corn beside the way through: the stalks bow down as she passes, and he does not)
  strand: [71.6, 35.05], // (beside the swimmers' green parasol, a parasol too; his towel is with theirs in set-strand.js)
  kasteel: atCastle(10.7, -12.5), // (a clipped bush in a pot beside the one the rose keeper clips)
  sneeuw: [16.4, -100.6] // (among the penguins: from here he waddles along with them)
};
/** where her sister hides on each island, in hide and seek (seek.js; the forest has its own round at the beech): three
 *  spots each, the world's measure, picked from the island's map */
const HIDES = {
  dorp: [
    // (the kennel on the grass east of grandma's house, past the forest's way; the rose bush further up that way; the
    // washing line on the lawn west of her door, with only grass behind it: Oscar, 2026-12-21)
    [12.9, 0.4],
    [11.9, -3.3],
    // (2026-12-21: south onto the open lawn and half again as wide; behind the flowers it was "sort of hidden")
    [-13.1, -11.2]
  ],
  wei: [
    // (two bales on the farm's lawns, one on the play lawn by the lane, one between the donkey and the rabbits' hill. Only two: the rowing boat by the giant's
    // lawn was the third, and Oscar had it taken away, 2026-12-24)
    [73.6, 2.2],
    [57.4, 6.74]
  ],
  kasteel: [
    // (the valley, the lake's north path, the fair's toy chest: seek.js asks only those she can get to)
    [...atCastle(-23.15, 8.17), [1]],
    atCastle(-4.75, 2.47),
    // (between the valley and the court she always stops at the tent: the whole way is more than she can find in one run)
    [...atCastle(25.3, -12.2), [1]]
  ]
};
function buildSet(def) {
  const t0 = performance.now(),
    [ox, oz] = ORIGIN[def.name] || [0, 0],
    W = ([x, z]) => [x + ox, z + oz];
  const root = new THREE.Group();
  root.name = def.name;
  root.position.set(ox, 0, oz);
  scene.add(root);
  const s = (into = {
    name: def.name,
    root,
    ox,
    oz,
    floors: [],
    walls: [],
    solids: [],
    local: [],
    taps: [],
    tapSpots: [],
    trees: [],
    perches: [],
    ground: [],
    figs: [],
    lamps: [],
    doors: [],
    offers: [],
    names: {},
    spots: {},
    // (what of it stands in the world itself, not in its root: S.world)
    outside: []
  });
  const before = entered();
  const S = {
    THREE,
    FIGS,
    root,
    girl,
    uni,
    sfx: s.name === 'dorp' ? villageVoices.effects(sfx) : sfx,
    confetti,
    bitGeo,
    starGeo,
    heartGeo,
    lollipop,
    pine,
    umbrella,
    // a tree cut from paper: drawing D ({ w, h, draw(g) }, cut out once per `key` and shared), `height` tall, standing at
    // (x, y, z); it turns to the camera, wobbles when tapped and is glued with the others while she is elsewhere.
    // o: { top (where fruit falls from, default 0.7 of the height), kind ('leaf' | 'pine'), r (how wide it stands),
    //      tap (fn(t): what a tap does instead of shaking something down) }
    cardTree: (x, z, y, key, D, height, o = {}) =>
      paperTree(
        x,
        z,
        y,
        treeCard(key, D, (height * D.w) / D.h, height),
        o.top ?? height * 0.7,
        o.kind || 'leaf',
        o.r ?? 0.3,
        o.tap
      ),
    at: W, // a place in the set's own measure -> where that is in the world (for whoever lives here: figures think in the world's measure)
    // the set's ways as a map for finding a far way (wayTo, below): places in the set's measure and which of them join
    routes: (nodes, edges) => {
      s.routes = { nodes: nodes.map(W), edges };
    },
    sea: o => {
      s.seaAsk = {
        wavesUnderLand: o.wavesUnderLand,
        fine: o.fine ?? 3,
        land: o.land.map(p => p.map(W)),
        all: o.land.map(p => p.map(W)),
        x0: (o.x0 ?? -30) + ox,
        x1: (o.x1 ?? 30) + ox,
        z0: (o.z0 ?? -9) + oz,
        z1: (o.z1 ?? 17) + oz,
        deep: o.deep ? [o.deep[0], o.deep[1], o.deep[2] + ox, o.deep[3] + oz] : [120, 80, ox, oz]
      };
    },
    floor: (h, pts, inset = 0, band = 0, skirt = 0) => {
      const f = { h, pts: pts.map(W), inset, band, skirt };
      s.floors.push(f);
      return f;
    },
    // (`band`: it is only there while she is within that much of its height: the castle's spiral stair, its steps over each
    // other. Gives the floor back: `off` takes it away, a shut gate. `skirt`: from below, too high to step onto, it keeps
    // whoever walks there this far off its outline. A rock face: she walked up to it with her middle on the edge, and half
    // her card stood inside the rock, Oscar, 2026-12-04)
    // the feet of a whole wood, each a ring she cannot walk into (`r`: how wide its lowest branches reach): kept in a grid
    // of cells a step wide, so a step asks only the few trees round it, not each of a thousand (the forest, 2026-12-19)
    feet: (pts, r) => {
      const cells = new Map(),
        key = (i, k) => i * 100003 + k;
      for (const p of pts) {
        const [x, z] = W(p),
          c = key(Math.floor(x), Math.floor(z));
        if (!cells.has(c)) cells.set(c, []);
        cells.get(c).push(x, z);
      }
      const R = r + 0.18;
      s.feet = (x, z) => {
        const i0 = Math.floor(x),
          k0 = Math.floor(z);
        for (let i = i0 - 1; i <= i0 + 1; i++)
          for (let k = k0 - 1; k <= k0 + 1; k++) {
            const c = cells.get(key(i, k));
            if (c) for (let j = 0; j < c.length; j += 2) if (Math.hypot(x - c[j], z - c[j + 1]) < R) return true;
          }
        return false;
      };
    },
    // (a low step with a lip: fn(x, z, y), the world's measure, gives the height for who walks there, or null)
    lip: fn => {
      s.lip = fn;
    },
    floorBox: (h, x0, z0, x1, z1) => {
      const f = { h, box: [x0 + ox, z0 + oz, x1 + ox, z1 + oz] };
      s.floors.push(f);
      return f;
    },
    /** a doorstep or a loose board on a floor that is there already: it lies on top, so feet stand on it and not in it */
    doorstep: (h, pts) => {
      const f = { h, pts: pts.map(W), inset: 0, band: 0, skirt: 0, tread: 'wood' };
      s.floors.unshift(f);
      return f;
    },
    /** where on(x, z) holds (the set's measure) her steps sound of `kind`. A whole floor of it: S.floor(...).tread = kind */
    tread: (kind, on) => (s.treads ??= []).push({ kind, on: (x, z) => on(x - ox, z - oz) }),
    wall: (cx, cz, hx, hz) => {
      const w = [cx + ox, cz + oz, hx, hz];
      s.walls.push(w);
      return w;
    }, // (gives the wall back: a gate opens by making it nothing wide)
    solid: o => {
      s.local.push(o);
      const w = { ...o, x: o.x + ox, z: o.z + oz };
      s.solids.push(w);
      // (one that moves: the traffic island's cars. `o.move(x, z, r)` puts it somewhere else, in the set's measure)
      o.move = (x, z, r = w.r) => {
        o.x = x;
        o.z = z;
        w.x = x + ox;
        w.z = z + oz;
        w.r = o.r = r;
      };
      return o;
    },
    solids: s.local, // S.solids: what stands here so far, in the set's own measure
    tap: (obj, fn, name) => {
      // (to this set's own lists, so a thing can start answering a tap long after the set is built: a planted flower)
      tapTarget(obj, fn, s.taps, s.tapSpots);
      if (name) s.names[name] = fn;
    },
    // a small thing adrift that a finger can hit (a soap bubble): only the finger's own ray asks it (its `raycast` says
    // how wide it is to a finger), so a controller's ✕ and a near miss still go to what stands there
    tapAdrift: (obj, fn) => {
      obj.userData.tap = fn;
      s.taps.push(obj);
    },
    // (a row of stones that is crossed by leaping, gorge.js hopWay: { cross(f, goal, dt, q), lift(f) })
    hops: way => {
      (s.hops = s.hops || []).push(way);
    },
    // a rail she is led along (the candy island's cake stair): fn(ix, iz, keys, goal) turns her push into a way along it,
    // [x, z], or null where it has nothing to say. keys: the push is her own (keys, stick); goal: where a walk is taking her
    guide: fn => {
      s.guide = fn;
    },
    levelWay: fn => {
      s.levelWay = fn;
    },
    /** a tap that hit nothing that answers by itself: fn(cx, cy, hit, onHer) with the finger's place on the screen and the piece of
     *  ground under it (three's hit, or null on the sky and the sea's end). True: taken. 'hold': taken, and a finger that
     *  stays down and moves asks again (the meadow's gorge: she keeps to the stones, wherever the finger is) */
    /** fn(p, up, fig): where a tap sends her, before what is under the finger gets it, or null (p: the ground there; up: above her;
     *  fig: the figure under the finger) */
    steerTap: fn => {
      s.steerTap = fn;
    },
    screenTap: fn => {
      s.screenTap = fn;
    },
    groundTap: fn => {
      s.groundTap = fn;
    }, // a tap on the bare ground (the world's measure): fn(x, z, fromHer) says true if it took it (the beach's spade: dig there; fromHer: how far the finger is from her middle on the screen)   // (a name: the tests can tap it by name)
    // a lamp the set may light (two per set). The stage has only two real lights and gives them to the lit lamps nearest her
    lamp: (i, color, distance, decay) =>
      (s.lamps[i] = { color, distance, decay, intensity: 0, position: new THREE.Vector3() }),
    figure: (name, spec) => {
      const f = makeFigure(name, spec);
      f.thing = !!spec.thing || LIFELESS.has(spec);
      f.homeSet = s;
      s.figs.push(f);
      tapTarget(f.g, hit => tapFigure(f, hit), s.taps, s.tapSpots);
      return f;
    },
    // a door: walking into `zone` in the direction `dir` is a cut to the door of the same name on another set, where she then
    // stands at its `stand`. S.through(name) takes her through at once (a tap on the house)
    door: (name, zone, stand, dir, any = false, arrive = null, y = null, ok = null) => {
      const d = {
        name,
        zone: [zone[0] + ox, zone[1] + oz, zone[2] + ox, zone[3] + oz],
        stand: W(stand),
        dir,
        any,
        arrive,
        y,
        ok
      };
      s.doors.push(d);
      return d;
    }, // (`byTap` on what it gives back: half as wide as the way through looks. A tap on it or a finger's width beside it takes her through, doorAt) // (`y`: only at that height: the top of the spiral stair)   // (`arrive`: what happens when she comes out of this door: the treehouse puts her on its ladder)   // (`any`: being in the zone is enough, whichever way she came: a way in through water)
    /** she walks to this set's door and through it, from wherever she stands (a tap on its mat) */
    out: name => {
      const d = s.doors.find(q => q.name === name);
      if (d && !through && !playing) walkOut(d);
    },
    through: (name, end = 0) => {
      const d = s.doors.filter(q => q.name === name)[end];
      if (d) goThrough(d);
    },
    hint: (fig, up, side, size, again) => houseHint(fig, up, side, size, again), // the fortune-teller's crystal ball (set-kat.js)
    // (a cut the camera makes in plain view: `why` says it is meant, and the watchdog notes it without counting it, watch.js)
    cut: why => {
      camCut = true;
      if (why) watch.meantCut = why;
    },
    /** the film bars come in by themselves, this far (0 .. 1), while she still walks on: a film is near. Asked for every frame */
    barsIn: k => {
      barsWant = k;
    },
    /** a roof: no rain under it (rain.js) */
    under: r => rains.under(r),
    /** a few paper drops thrown up from open water (rain.js): (x, the water's height, z, how many, how hard, dx, dz) */
    drops: (...a) => rains.drops(...a),
    /** how hard it rains (0 .. 1) */
    rainNow: () => rains.rain,
    /** it has stopped raining, at once (in the dark of a dip) */
    rainOver: () => {
      rainTarget = 0;
      rains.dry();
    },
    // (`hold`: how many seconds it stays dark)
    dip: (then, secs = 0.7, hold = 0.28) => dip(then, secs, false, hold), // the picture dips to dark over `secs`, `then` runs in the dark (and the camera jumps there), and it comes back over `secs`
    fadeIn: (secs = 0.8) => dip(null, secs, true), // (from dark at once: a door's swap that should come up slowly)
    lens: o => {
      lens = o;
    },
    slow: k => {
      herPace = k;
    }, // for this frame: she walks k times as fast (up the beach's dune: a climb is slower than a walk)
    /** how many steps away a camera with that span (or tall) stands in this window; is it upright; its usual lens; and the
     *  lens that sees `wide` degrees from side to side */
    camDist: (span, tall) =>
      Math.max(8, (portrait ? tall : span) / 2 / (Math.tan(THREE.MathUtils.degToRad(camFov / 2)) * camera.aspect)),
    upright: () => portrait,
    lensFov: () => camFov,
    fovFor: wide =>
      THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(wide / 2)) / camera.aspect)),
    nudgeSky: () => {
      nudge = true;
    }, // for this frame: the day/night button wiggles now and then (the mountain's top by day: night is what is wanted)   // for this frame: shot keys laid over the shot (the meadow's sun out over the sea, sharp while it hangs there)
    /** every light out (0 .. 1), for a film: asked for every frame, or it comes back by itself. Never saved */
    gloom: k => {
      gloom = k;
    },
    /** a square full of lamps (0 .. 1): warm and bright under a night sky. Asked for every frame, as gloom is */
    gala: k => {
      gala = k;
    },
    /** a light of its own for one place (0 .. 1) while it is day elsewhere, asked for every frame: 'violet', early evening on
     *  the fortune teller's islet; 'wood', green and dim under the witch's pines; 'fire', dusk round the gnomes' campfire */
    twilight: (k, tone = 'violet') => {
      twilight = k;
      twilightTone = TWILIGHT[tone];
    },
    night: (now = false) => {
      eveTarget = 1;
      if (now) eve = 1;
      skyIcon(true);
    }, // evening falls (the castle's feast: late, and sleepy)
    // the sun going down before her eyes (the view from the castle's tower): `k` 0 day .. 1 night, set by hand every frame
    sunset: k => {
      eve = k;
      eveTarget = 1;
      dusk = Math.sin(Math.min(1, Math.max(0, k)) * Math.PI);
    },
    /** dark and pouring, asked for every frame (shednight.js): `k` how dark it is (0 .. 1), `rain` how hard it rains (0 .. 1, or just whether), `rise` the
     *  sky glows as at sunrise. The button does nothing meanwhile; not asked for any more, it is an ordinary dry day */
    storm: (k, rain = true, rise = false) => {
      const was = !!eveTarget;
      storming = 2;
      eve = eveTarget = k;
      rainTarget = +rain;
      if (rise) dusk = Math.sin(k * Math.PI);
      const night = k > 0.5;
      if (night !== was || skyNight !== night) {
        skyIcon(night);
        rainTarget = +rain;
      }
    },
    ending: () => goHome(), // the end of the story: the unicorn flies the sleeping girls home to bed, and they dream of an egg again
    // an island under the sea (the rainbow island, until she has rowed through all seven rings: set-regenboog.js). Sunk, it has
    // no ground, is not drawn and nobody on it shows, and the sea is not cut round it; rising, it is drawn, `raise` lifting it
    sink: state => {
      s.sunk = state;
    }, // 'down' | 'rising' | false
    raise: y => {
      s.root.position.y = y;
    },
    seaLand: (on, now = true) => {
      if (!s.seaAsk) return;
      s.seaAsk.land = on ? s.seaAsk.all : [];
      // ('soon': a little every frame, in a film)
      if (now) buildSea(now === 'soon' || now === 'held', now === 'held');
    },
    /** the sea that was cut ahead (`seaLand(true, 'held')`): there it is, whole */
    seaShow: () => {
      seaHeld = false;
      seaStep(Infinity);
    },
    myFigures: () => s.figs, // the camera jumps instead of gliding (the treehouse's telescope: from the room to an island far off, and back)
    // for toys (toys.js): take her over, give her back, send her somewhere first, ask where she can stand (the world's measure)
    play,
    stopPlay,
    playing: () => playing,
    walkThen,
    /** where a tap has sent her: [x, z, is it a finger still held down], or null. `goal(null)`: she stays where she is */
    goal: to => {
      if (to === null) target = hold = null;
      return target ? [target.gx ?? target.x, target.gz ?? target.z, target.gx === undefined] : null;
    },
    camera, // (to draw a thing a little before another: the bottle's teat, farmbits.js)
    /** the unicorn flutters in a bow to (x, z), over what is in between (a hedge that closed between her and it) */
    leap: (x, z) => flutter(x, z),
    walkBeside,
    besideSpot,
    faceTo,
    wayFor: (f, x, z) => wayTo(x, z, f),
    // (may something be there: a ball, a coin, someone set down. Clear of what is drawn by a hand's width, not by her whole card)
    // (by solids and walls only: a car or a ball asks this for itself, and it is drawn there; what is drawn is for whoever
    //  walks, her and her unicorn)
    free: (x, z, fromH) => free(x, z, fromH, girl, -1),
    // (by what is drawn too, a hand's width round: for a small animal that runs about by itself)
    clear: (x, z, fromH) => free(x, z, fromH, girl, 0.1),
    banked: (x, z, h, r) => banked(x, z, h, r), // (is a thing so wide in a bank beside it: 1 right, -1 left, 2 both, 0 no)
    camYaw: () => camYaw,
    heightAt: (x, z) => heightAt(x, z),
    seaCrest,
    riding: () => ride.on,
    doorUsed: () => wentBy,
    takeOff: first => takeOff(first), // (on her winged unicorn's back: up they go, as the wing button does; the witch's wings film ends so, `first`: with the first flight's film)
    remount: () => mount(), // (is she on her unicorn's back; up again, after a moment that took her off: the bridge's gap, gear.js)
    viewOf: f => viewFor(f), // (which side of somebody the camera sees as they go the way they go)
    pushing: () => push, // which way she is pushing right now, in the world's measure ([0, 0]: not at all)
    // (forget where a tap sent the toy she steers: the traffic island's car, when a tap on the garage takes it there by the roads)
    unsteer: () => {
      steerTo = null;
    },
    hands, // one thing in her hands at a time (see `hands`)
    // the flower in her hand is the bouquet's (props.js), one per island: a set hands its own in, and bouquetHere() is the
    // one of the island she is on (or any, where nothing grows)
    bouquetIs: b => {
      s.bouquet = b;
    },
    bouquetHere: () => set.bouquet || sets.find(q => q.bouquet)?.bouquet || null,
    rootHere: () => set.root, // (the island she is on: what she lets go of there belongs to it)
    gear, // her tools (gear.js)
    quest, // where the story stands (quest.js)
    shared, // what one set lets another use (the farm's watering can, for the witch in the forest)
    give: offerGift,
    eggFrame: n => {
      eggShow = n;
    }, // the egg's card as it cracks (0 whole, 1 cracked, 2 open)
    sister: () => zus.kid, // which of the two is at home asleep
    /** she is all alone (the fair, until the surprise): no unicorn, no sister, no button for her. It follows from the save
     *  (gear.fair.step, fair.js). `false`: they are back, a moment before the save says so. Without a word: is she? */
    alone: is => {
      if (is !== undefined) aloneSays = is;
      return isAlone();
    },
    swap: quiet => swapSisters(quiet), // the sisters change places, as the button does (quiet: with no hop or confetti, for a moment that shows the change itself) (a tap on her sister asleep in bed wakes her: set-huis.js)
    zus: () => zus, // her sister herself: a toy may ask her out to play (zus.out), and she goes back to bed when it lets her go
    photos: () => photos, // the camera's prints (camera.js): the photo book at home shows them
    eye: on => (on ? openEye() : closeEye()), // the view from her eyes through the camera, in or out (the camera's first picture)
    morning: () => {
      eveTarget = 0;
      skyIcon(false);
    },
    findEgg: (x, z) => {
      coins.reward('ei', x, 1, z);
      quest.stage = 'ei';
      eggF.x = x;
      eggF.z = z;
      eggF.y = heightAt(x, z) ?? 0;
      eggF.hopV = 2.6;
    }, // the egg is hers: it hops along behind her
    eggAt: () => [eggF.x, eggF.z],
    eggCard: () => eggF,
    eggHop: v => {
      if (!(eggF.hop > 0)) eggF.hopV = v;
    },
    /** the egg leaps after her up or down a climbing wall (climbwall.js): from where it stands to [x, y, z] (the world's
     *  measure) in one arc, `wait` seconds from now. Only while it hops after her. `near`: [x, z] where it leaps from (the
     *  wall's foot or lip): it first hops there along the ground if it lagged behind */
    eggLeap: (to, wait = 0, near = null) => {
      if (quest.stage !== 'ei' || eggNest || !eggF.g.visible) return;
      eggF.leap = { to, t: -wait, from: null, near, run: 0 };
    },
    /** the egg goes into a nest at [x, y, z] (the world's measure), or (null) hops after her again */
    eggInNest: p => {
      eggNest = p;
      eggF.into = p ? { from: [eggF.x, (eggF.y || 0) + eggF.pose.position.y, eggF.z], t: 0 } : null;
      if (p) {
        eggF.leap = null;
        eggF.hop = eggF.hopV = 0;
      }
      if (!p) eggF.floatY = undefined;
    },
    /** the egg glows (0 not at all, 1 brightly): warm in the dark before it hatches */
    eggGlow: k => {
      const m = eggF.mat;
      if (k > 0) {
        if (m.emissiveMap !== m.map) {
          m.emissiveMap = m.map;
          m.needsUpdate = true;
        }
        m.emissive.set('#fff2c4');
        m.emissiveIntensity = k * 0.7;
      } else if (m.emissiveMap) {
        m.emissive.set('#000000');
        m.emissiveMap = null;
        m.emissiveIntensity = 1;
        m.needsUpdate = true;
      }
    },
    /** how dark it is (0 day, 1 night) */
    eve: () => eve,
    /** her unicorn wears grandma's scarf (scarf.js), or takes it off */
    scarf: on => {
      gear.scarf = !!on;
      wearCoat();
      writeSave();
    },
    wearCrown: () => {
      gear.crown = true;
      wearCoat();
      writeSave();
    },
    /** how far the lost star is (loststar.js): 'sent', 'seen', 'cake', 'worn', 'home'. Kept at once */
    starTo: stage => {
      gear.star = stage;
      wearCoat();
      writeSave();
    },
    /** the egg's own card is out of sight while the hatching one stands in for it (hatch.js) */
    eggHide: on => {
      eggHid = on;
    },
    hatch: (x, z, quiet = false) => {
      wearCoat();
      coins.reward('uitgekomen', x, 1, z);
      quest.stage = 'baby';
      eggShow = 0;
      eggNest = null;
      eggHid = false;
      eggF.floatY = undefined;
      uni.away = false;
      uni.x = x;
      uni.z = z;
      uni.y = heightAt(x, z) ?? 0;
      if (quiet) return; // (hatch.js lets her jump out of the shell itself)
      uni.hopV = 3.6;
      sfx.neigh();
      confetti(x, uni.y + 0.9, z, ['#f2a7c0', '#b9a3e8', '#9fd8d0', '#eac15a'], 26, starGeo, 3);
    }, // the egg opens: from now on the unicorn is with her
    water: (h, pts, open = false, wade = 0, shelf = null) => {
      s.floors.push({
        h,
        pts: pts.map(W),
        swim: true,
        open,
        wade,
        shelf: shelf && { d: shelf.d, land: shelf.land.map(p => p.map(W)) }
      });
    }, // light water: she swims on it, snorkel or not (Oscar, 2026-12-04: "lets not do that. let us just enter the water"). `open`: a bathing place, no mask there; `wade`: shallow, she wades in it this deep instead of swimming (the gummy bear's lemonade); `shelf` { d, land: [outlines] }: a sandy shore, she goes in deeper step by step over d from the land, no jump
    wornSlot: (f, g) => wear.take(f, g), // (a keeper's worn thing, gifts.js: one at a time, wear.js)
    keeper: (name, kind) => wear.keeper(name, kind),
    offer: (fn, peek) => {
      // (`peek`: what she holds, without giving it, or null: so that who will not have it can say no first, likes.js)
      if (peek) fn.peek = peek;
      offers.push(fn);
      s.offers.push(fn);
    }, // something she holds that whoever she taps next may be given
    /** everybody and every card thing there is, on all islands (a spot clear of them: the beach's chest) */
    everyone: () => figures,
    hand: (f = girl) => holdPoint(f), // where her two hands are, in the world: for what she carries (or her sister's: S.hand(S.zus()))
    glide, // what she carries goes into her hands, or out of them, through this
    room: (x, z) => free(x, z, girl.y || 0, girl), // could she stand at (x, z) from the height she is at (the world's measure)
    munch: (f, done) => munch(f, done), // she eats the card `f` from her hands
    munching: () => !!meal,
    head: (f = girl) => {
      f.g.updateMatrixWorld(true);
      return f.point(kidPoints(f.kid, f.view, f.poseOf(f.frame), f.frame).top);
    }, // the top of her head, in the world (or her sister's)
    glue: group => bake(group), // a thing that moves as a whole (a windmill's sails): glue its pieces into one, so it is one draw
    move: (f, dx, dz) => move(f, dx, dz),
    way: (f, x, z) => wayTo(x, z, f), // the way for `f` to (x, z) round what stands there ([] when it is straight; a stretch at a time when far): her baby leading her (mamafly.js)   // for whoever lives here: a step that minds walls and edges; false if there was no way
    dry: (x, z) => {
      const f = floorAt(x, z);
      return !!f && !f.swim;
    }, // is there ground here (any island's, a jetty, a mountain), not water? (the boat keeps off it)
    land: (x, z) => s.floors.some(f => f.pts && !f.swim && f.h !== null && inPoly(f.pts, x, z)), // is this spot (the world's measure) on this island's own ground (not a bridge, not the water)?
    // Neighbours keep moving off camera. Only nearby actions on her island are audible.
    audible: (x, z, radius = 6) => set === s && Math.hypot(girl.x - x, girl.z - z) < radius,
    where: () => set.name, // the set she stands on now
    /** a thing the finger can drag: obj's pieces call d.start(x, y), d.move(x, y), d.end(x, y) with the finger's place on the screen */
    drag: (obj, d) => {
      obj.traverse(o => {
        if (o.isMesh) {
          o.userData.drag = d;
          drags.push(o);
        }
      });
    }, // (d.start gives false when it will not be dragged now)
    /** where on the screen a point of the world is ([x, y] in the page's pixels) */
    onScreen: (x, y, z) => onScreen(x, y, z),
    /** where the camera stands: [x, z] on the floor's plan, and its height */
    camAt: () => [camera.position.x, camera.position.z, camera.position.y],
    /** she is up on her flying unicorn */
    flying: () => flight.on,
    /** the finger's line into the world: { from: [x, y, z], to: [x, y, z] (its direction) } */
    fingerRay: (cx, cy) => {
      const r = canvas.getBoundingClientRect();
      ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      return { from: ray.ray.origin.toArray(), to: ray.ray.direction.toArray() };
    },
    /** where the finger points, on the upright plane through `at` (a Vector3 in the world) that faces the camera */
    fingerAt: (cx, cy, at) => {
      const r = canvas.getBoundingClientRect();
      ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      const n = new THREE.Vector3();
      camera.getWorldDirection(n);
      n.y = 0;
      n.normalize().negate();
      return ray.ray.intersectPlane(new THREE.Plane().setFromNormalAndCoplanarPoint(n, at), new THREE.Vector3());
    },
    /** where the finger points on the ground: [x, z] in the world's measure, or null on the sky */
    groundAt: (cx, cy) => {
      const p = groundPoint(cx, cy);
      return p ? [p.x, p.z] : null;
    },
    world: obj => {
      scene.add(obj);
      s.outside.push(obj);
      return obj;
    },
    dropFrom: (kind, x, z, top, from = 'leaf') => {
      const [wx, wz] = W([x, z]);
      dropFrom(kind, new THREE.Vector3(wx, heightAt(wx, wz) ?? 0, wz), top, from);
    }, // something falls out of a tree here (the set's measure; top: how high)
    // A set can share the same food with the girl and a foraging animal.
    // Recheck ownership at arrival: either of them may have got there first.
    branches: () => set.trees,
    treeAt(cx, cy) {
      // In a grove, the nearest projected slot can belong to a tree hidden behind another.
      const r = canvas.getBoundingClientRect();
      ray.setFromCamera(ndc.set(((cx - r.left) / r.width) * 2 - 1, 1 - ((cy - r.top) / r.height) * 2), camera);
      const trees = set.trees.filter(t => t.g.visible && Math.hypot(t.x + set.ox - girl.x, t.z + set.oz - girl.z) < 10);
      let obj = ray.intersectObjects(
        trees.map(t => t.g),
        true
      )[0]?.object;
      while (obj && obj.parent !== set.root) obj = obj.parent;
      return trees.find(t => t.g === obj);
    },
    treeByKey: key => sets.find(q => q.name === key[0])?.trees[key[1]],
    perch: (id, x, y, z, options = {}) => s.perches.push({ name: 'seat:' + s.name + ':' + id, x, y, z, ...options }),
    perches: () => sets.flatMap(q => q.perches),
    // Direct island previews have no story slot. Keep them separate from the children's saves.
    isHere: name => sets.some(q => q.name === name),
    /** the clouds of a swap are over the picture (nearby.js) */
    clouded: () => !!nearby.swap,
    /** an animal that had come along without its island, once it is there again itself */
    letGo: f => partWith(f),
    loadLayout() {
      if (STORY) return gear;
      try {
        return JSON.parse(store.get('eh-paper-play') || '{}');
      } catch {
        return {};
      }
    },
    saveLayout(layout) {
      if (STORY) {
        Object.assign(gear, layout);
        writeSave();
      } else store.set('eh-paper-play', JSON.stringify(layout));
    },
    rides: island => (island ? sets.find(q => q.name === island)?.toys : set.toys),
    waterAt(x, z) {
      const fl = floorAt(x, z, girl);
      return fl?.swim || fl?.sea ? fl.h : null;
    },
    dropSpot: (x, z) => {
      const fl = floorAt(x, z, girl);
      if (!fl || fl.set !== set || fl.sea || fl.swim || !free(x, z, fl.h)) return null;
      return topAt(x, z, fl.h);
    },
    food: {
      offer(o, who) {
        if (o.gone || (heldFall && heldFall !== o) || (inHand && inHand.who !== o)) return false;
        const old = heldFall;
        heldFall = o;
        const result = give(who);
        if (heldFall === o) heldFall = old;
        return !!result && result !== 'nee';
      },
      release(o) {
        if (heldFall === o) {
          hands.free(o);
          heldFall = null;
          girl.poseName = null;
        }
      },
      hold: (o, seen) => holdFallen(o, seen),
      held: () => heldFall,
      lying: () => fallen.filter(o => !o.lifted && o.mode === 'lie' && EATS.has(o.kind)),
      take(o) {
        if (!o || o.gone || o.lifted || !EATS.has(o.kind)) return false;
        if (heldFall === o) {
          hands.free(o);
          heldFall = null;
          girl.poseName = null;
        } else if (o.mode !== 'lie') return false;
        removeFallen(o);
        return true;
      }
    },
    rain: () => rains.rain,
    /** the puddle at x, z in the world's measure while it holds water: { x, z, y } (rain.js), or null */
    puddle: (x, z) => rains.inPool(x, z),
    lying: kind => fallen.filter(o => o.kind === kind && !o.gone).length, // how many of these lie about (or are held) just now
    hatched,
    /** her unicorn's mama (the grown unicorn): a set that shows her says so every frame (mama.keep = true), or she is hidden */
    mama: () => mama,
    /** where a rider sits on a unicorn's back: [from the side, the front, the back, how far back along her] (figures.js `seat`) */
    seat: f => seatOf(f),
    feathers,
    giveWings,
    bits: pocket,
    /** her row at the top drawn again (after a thing of hers changed: the giant's bell); `pop` the one that just came */
    row: pop => showCoins(pop),
    /** the potion in her row at the top, for as long as it is needed: a tap on it is fn(). `calls`: it blinks softly, for now is the time. null: as it was.
     *  Gives where it is on the screen */
    potion(fn, calls) {
      potionTap = fn;
      potionCalls = !!fn && calls;
      showCoins();
      const b = coinRow.querySelector('.drank')?.getBoundingClientRect();
      return b ? [b.left + b.width / 2, b.top + b.height / 2] : null;
    },
    /** what a tap on the bell in her row does besides ringing (the giant: wake up, if she is near) */
    bellHook: fn => {
      bellHook = fn;
    },
    save: () => writeSave(), // (a moment saves what it changed before it plays)
    /** the same, and opened again she stands at (x, z) (the world's measure): a film has taken her on, but she is not there yet */
    saveAt(x, z) {
      lastSpot = [+x.toFixed(2), +z.toFixed(2)];
      lastOn = [s.name, ...(ORIGIN[s.name] || [0, 0])];
      writeSave();
    },
    /** a bird that gives a feather for the wings: its tap does what it always does, and drops the feather if it is still wanted */
    featherFrom(f, bird, up = 0) {
      const own = f.onTap;
      f.onTap = () => {
        if (own) own();
        if (feathers.wants(bird))
          setTimeout(
            () => feathers.drop(bird, f.x + f.face * 0.2, (f.y || 0) + (f.lift || 0) + f.H * 0.7 + up, f.z + 0.3),
            400
          );
      };
    }, // a thing that belongs to no one island (the zipline's cable over the water), in the world's measure: never put away with an island
    coins,
    closet,
    looks,
    /** rock that stands higher than she flies: its outline, or [x, z, radius], and its top. She flies over it (peaks.js). `open`: a roof
     *  she can stand under */
    peak: (pts, h, open = false) => {
      if (typeof pts[0] === 'number') {
        const [x, z, r] = pts;
        pts = Array.from({ length: 10 }, (_, i) => [x + Math.cos(i * 0.6283) * r, z + Math.sin(i * 0.6283) * r]);
      }
      (s.peaks ??= []).push(peakOf(pts.map(W), h, open));
    },
    coinAt: (x, z, y) => {
      const [wx, wz] = W([x, z]);
      s.coinN = (s.coinN || 0) + 1;
      return coinAt(wx, wz, y, s.name + ':' + s.coinN);
    }, // her coins; what she wears; a coin lying somewhere (the set's measure)
    middle: name => {
      const q = sets.find(q => q.name === name) || nearby.stubs.find(q => q.name === name);
      return q ? [q.ox, q.oz] : null;
    } // where another island lies (its own 0, 0, in the world's measure): for the telescope
  };
  {
    const tapped = s.names,
      built = def.build(S);
    Object.assign(s, built);
    // the birdwatcher hiding on this island (watcher.js), stepped after the island's own things
    const w = WATCH[def.name];
    if (w) {
      const bw = watcher(S, def.name, w[0], w[1]),
        own = s.step;
      s.watcher = bw;
      s.step = e => {
        if (own) own(e);
        bw.step({ ...e, away: fallen.some(o => o.kind === 'vogelaar') });
      };
    }
    // hide and seek with her sister on this island (seek.js)
    const hs = HIDES[def.name] && seeker(S, def.name, HIDES[def.name]);
    if (hs) {
      const own = s.step;
      s.seek = hs;
      s.step = e => {
        if (own) own(e);
        hs.step(e);
      };
    }
    s.names = { ...tapped, ...(built.names || {}) };
  } // (names the set gives keep the ones its taps gave)
  s.start = W(s.start);
  s.uni = s.uni ? W(s.uni) : [s.start[0] - 1.2, s.start[1] + 0.4];
  s.places = Object.fromEntries(Object.entries(s.places || {}).map(([n, q]) => [n, W(q)]));
  s.spots = Object.fromEntries(Object.entries(s.spots).map(([n, [x, y, z]]) => [n, [x + ox, y, z + oz]]));
  {
    let x0 = 1e9,
      z0 = 1e9,
      x1 = -1e9,
      z1 = -1e9;
    for (const f of s.floors)
      for (const [x, z] of f.box
        ? [
            [f.box[0], f.box[1]],
            [f.box[2], f.box[3]]
          ]
        : f.pts) {
        x0 = Math.min(x0, x);
        z0 = Math.min(z0, z);
        x1 = Math.max(x1, x);
        z1 = Math.max(z1, z);
      }
    s.box = [x0 - 1, z0 - 1, x1 + 1, z1 + 1];
    s.box3 = new THREE.Box3(new THREE.Vector3(x0 - 4, -3, z0 - 4), new THREE.Vector3(x1 + 4, 9, z1 + 4));
  } // where its floors lie: a far set is passed over quickly
  s.shots = (s.shots || [SHOT0]).map(q => ({
    ...SHOT_DEF,
    ...(s.leads && !q.soft && !q.hold && !q.dist ? { ahead: clamp(((q.fx ?? 1) + (q.fz ?? 1)) / 2, 0, 1), aheadNear: s.leads.near ?? 1 } : {}),
    // (and it gets going gently into every next picture)
    ...(s.leads && !q.soft && !q.hold ? { ease: 1, glide: 1.2, led: !q.glide } : {}),
    ...q,
    ax: (q.ax ?? SHOT_DEF.ax) + ox,
    az: (q.az ?? SHOT_DEF.az) + oz,
    ...(q.opens
      ? { opens: {
            ...q.opens,
            ...(q.opens.near
              ? { near: [q.opens.near[0] + ox, q.opens.near[1] + oz] }
              : { from: q.opens.from + ox, to: q.opens.to + ox }),
            ax: q.opens.ax + ox,
            az: q.opens.az + oz
          } }
      : {}),
    ...(q.zone ? { zone: [q.zone[0] + ox, q.zone[1] + oz, q.zone[2] + ox, q.zone[3] + oz] } : {})
  }));
  root.traverse(o => {
    if (o.isMesh && o.geometry.type === 'ExtrudeGeometry' && !o.userData.tap && !o.userData.through) s.ground.push(o); // (`through`: a hedge, an arch: a tap on it is for the ground behind it)
  }); // card she can be sent to with a tap
  // the flat card she can stand on, kept for her feet (topAt): a path or a plank lies a little above the floor it is on
  {
    root.updateMatrixWorld(true);
    const b = new THREE.Box3(),
      live = o => {
        for (let q = o.parent; q && q !== root; q = q.parent) if (q.userData.live) return true;
        return false;
      };
    s.slabs = [];
    root.traverse(o => {
      if (o.isMesh && o.userData.slab !== undefined && o.visible && !live(o)) {
        b.setFromObject(o);
        s.slabs.push({
          m: o,
          box: [b.min.x - ox, b.min.z - oz, b.max.x - ox, b.max.z - oz, b.max.y - root.position.y]
        });
      }
    });
  }
  ontoGround(s);
  bake(root, true);
  s.farTrees = glueTrees(s);
  // (a card remembers the outline it was cut from, a point object for every corner: nobody asks for it but the map of the tests)
  if (!MAPS)
    root.traverse(o => {
      if (o.geometry?.type === 'ExtrudeGeometry') o.geometry.parameters = undefined;
    });
  into = null;
  s.entered = entered(before);
  s.ms = performance.now() - t0;
  return s;
}
/** the lists that are not an island's own, but in which each island puts something while it is built. Without `before`: how they are now. With it: what
 *  came in since, for `dropSet` to take out again */
function entered(before) {
  const lists = [drags, FIELDS, GROWN, WANDERERS, ...Object.values(shared).filter(Array.isArray)];
  if (!before) return { at: new Map(lists.map(q => [q, q.length])), shared: { ...shared } };
  return {
    lists: lists.map(q => [q, q.slice(before.at.get(q) || 0)]).filter(([, added]) => added.length),
    shared: Object.entries(shared).filter(([k, v]) => v && typeof v === 'object' && before.shared[k] !== v && !(Array.isArray(v) && before.at.has(v)))
  };
}
/** where her feet go at a spot whose floor is at h: on top of the card that is drawn there, if a path, a plank or a step
 *  lies a little higher than the floor (Oscar: her feet disappeared into the planks of the lookout and the mountain's steps) */
const FOOT = [
    [0, 0],
    [-0.07, 0],
    [0.07, 0],
    [0, -0.05],
    [0, 0.05]
  ],
  footRay = new THREE.Raycaster(),
  footDown = new THREE.Vector3(0, -1, 0),
  footFrom = new THREE.Vector3();
function topAt(x, z, h) {
  let best = h;
  for (const s of sets) {
    if (s.sunk || !s.slabs || x < s.box[0] || x > s.box[2] || z < s.box[1] || z > s.box[3]) continue;
    const lx = x - s.root.position.x,
      lz = z - s.root.position.z,
      ly = h - s.root.position.y,
      hit = [];
    for (const q of s.slabs) {
      const [x0, z0, x1, z1, top] = q.box;
      if (
        lx >= x0 - 0.08 &&
        lx <= x1 + 0.08 &&
        lz >= z0 - 0.06 &&
        lz <= z1 + 0.06 &&
        top > ly + 0.005 &&
        top < ly + 0.2
      )
        hit.push(q.m);
    }
    if (!hit.length) continue;
    for (const [dx, dz] of FOOT) {
      footRay.set(footFrom.set(x + dx, h + 0.2, z + dz), footDown);
      footRay.far = 0.2; // (her two feet and a little round: the gaps between planks do not make her dip)
      for (const i of footRay.intersectObjects(hit, false))
        if (i.face && i.face.normal.y > 0.9 && i.point.y > best) best = i.point.y;
    }
  }
  return best;
}
/** what stands a hair under the card that is drawn there (a lawn or a path lies a little over the floor it is on) goes up onto it: trees, the
 *  plants of a card field, and every standCard. `userData.inGround` on a card, or on the group it is in: it is meant to be in it */
const DIP = 0.07;
function ontoGround(s) {
  const [ox, oy, oz] = s.root.position.toArray(),
    hits = [];
  /** how far up from (x, y, z), the set's measure */
  const up = (x, y, z) => {
    let best = 0;
    for (const { m, box } of s.slabs) {
      if (box[4] <= y + 0.002 || box[4] > y + DIP || x < box[0] || x > box[2] || z < box[1] || z > box[3]) continue;
      footRay.set(footFrom.set(x + ox, box[4] + oy + 0.05, z + oz), footDown);
      footRay.far = 0.1;
      hits.length = 0;
      m.raycast(footRay, hits);
      for (const h of hits) if (h.face && h.face.normal.y > 0.9) best = Math.max(best, h.point.y - oy - y);
    }
    return best;
  };
  for (const t of s.trees) if (t.card) t.g.position.y += up(t.x, t.g.position.y, t.z);
  const v = new THREE.Vector3(),
    k = new THREE.Vector3();
  s.root.traverse(o => {
    if (o.userData.field) o.userData.field.rise(up);
    if (!o.userData.stands) return;
    for (let q = o; q; q = q.parent) if (q.userData.inGround) return;
    o.getWorldPosition(v);
    const { x, z } = v,
      d = up(x - ox, v.y - oy, z - oz);
    if (!d) return;
    // (with the groups that turn about its foot: what else hangs in them comes along)
    let g = o;
    while (g.parent !== s.root && Math.hypot(g.parent.getWorldPosition(v).x - x, v.z - z) < 0.02) g = g.parent;
    g.position.y += d / g.parent.getWorldScale(k).y;
  });
}
/** every tree of a set once more, all glued into one piece that stands still: what is drawn of them while she is on another
 *  set (a tree only moves when she taps it). The trees themselves are shown again the moment she steps onto their set */
function glueTrees(s) {
  if (!BAKE || !s.trees.length) return null;
  s.root.updateMatrixWorld(true);
  const inv = s.root.matrixWorld.clone().invert(),
    rel = new THREE.Matrix4(),
    nm = new THREE.Matrix3(),
    v = new THREE.Vector3(),
    lots = new Map();
  for (const t of s.trees)
    for (const m of (t.sway.children.find(c => c.name === 'baked') || { children: [] }).children) {
      const key = m.material.uuid + (m.castShadow ? 'c' : '') + (m.receiveShadow ? 'r' : ''),
        g = m.geometry,
        P = g.attributes.position,
        N = g.attributes.normal,
        U = g.attributes.uv,
        C = g.attributes.color;
      let lot = lots.get(key);
      if (!lot) lots.set(key, (lot = { m, p: [], n: [], u: [], c: [] }));
      rel.multiplyMatrices(inv, m.matrixWorld);
      nm.getNormalMatrix(rel);
      for (let i = 0; i < P.count; i++) {
        v.fromBufferAttribute(P, i).applyMatrix4(rel);
        lot.p.push(v.x, v.y, v.z);
        v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize();
        lot.n.push(v.x, v.y, v.z);
        lot.u.push(U.getX(i), U.getY(i));
        if (C) lot.c.push(C.getX(i), C.getY(i), C.getZ(i));
        else lot.c.push(1, 1, 1);
      }
    }
  const out = new THREE.Group();
  out.name = 'far trees';
  out.userData.live = true;
  out.visible = false;
  for (const lot of lots.values()) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(lot.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(lot.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(lot.u, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(lot.c, 3));
    const m = new THREE.Mesh(g, lot.m.material);
    m.castShadow = lot.m.castShadow;
    m.receiveShadow = lot.m.receiveShadow;
    out.add(m);
  }
  // the paper trees (cards that turn to the camera) are put together too: one piece per drawing, each card in it still turned
  // to the camera (layFarCards). A forest of pines seen from the village is then a handful of draws, not a hundred
  const cardLots = new Map();
  for (const t of s.trees) {
    const m = t.card && t.sway.children[0];
    if (!m || !m.geometry.parameters) continue;
    let lot = cardLots.get(m.material.uuid);
    if (!lot) cardLots.set(m.material.uuid, (lot = { m, list: [] }));
    lot.list.push({ t, hw: m.geometry.parameters.width / 2, H: m.geometry.parameters.height, under: m.userData.under || 0 });
  }
  s.farCards = [];
  for (const lot of cardLots.values()) {
    const n = lot.list.length,
      g = new THREE.BufferGeometry(),
      uv = new Float32Array(n * 8),
      idx = [];
    for (let i = 0; i < n; i++) {
      uv.set([0, 0, 1, 0, 1, 1, 0, 1], i * 8);
      idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
    }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 12), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 12), 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setIndex(idx);
    const m = new THREE.Mesh(g, lot.m.material);
    m.castShadow = true;
    m.customDepthMaterial = lot.m.customDepthMaterial;
    m.frustumCulled = false;
    m.raycast = () => {};
    out.add(m);
    s.farCards.push({ m, list: lot.list });
  }
  s.root.add(out);
  return out;
}
/** turn the cards of a set's glued paper trees to the camera (as the trees themselves turn), when the camera has moved */
function layFarCards(s) {
  const cx = camera.position.x,
    cz = camera.position.z;
  if (Math.abs(cx - (s.farCx ?? NaN)) < 1e-4 && Math.abs(cz - s.farCz) < 1e-4) return;
  s.farCx = cx;
  s.farCz = cz;
  for (const { m, list } of s.farCards) {
    const P = m.geometry.attributes.position.array,
      N = m.geometry.attributes.normal.array;
    list.forEach(({ t, hw, H, under }, i) => {
      const a = Math.atan2(cx - (t.x + s.ox), cz - (t.z + s.oz)) * 0.85,
        rx = Math.cos(a) * hw,
        rz = -Math.sin(a) * hw,
        y = t.g.position.y - under,
        k = i * 12;
      P.set([t.x - rx, y, t.z - rz, t.x + rx, y, t.z + rz, t.x + rx, y + H, t.z + rz, t.x - rx, y + H, t.z - rz], k);
      for (let j = 0; j < 4; j++) N.set([Math.sin(a), 0, Math.cos(a)], k + j * 3);
    });
    m.geometry.attributes.position.needsUpdate = true;
    m.geometry.attributes.normal.needsUpdate = true;
  }
}
/** she stands on `s` now: its trees are themselves, every other set's are the glued piece */
let pinned = false; // (a test may hold her on a set she does not stand on, to see that it makes no difference to the picture)
function standOn(s) {
  loadIslandSounds(ac, s.name);
  set = s;
  for (const q of sets)
    if (q.farTrees) {
      q.farTrees.visible = q !== s;
      for (const t of q.trees) t.g.visible = q === s;
    }
}

/* ---------------- only what is nearby (nearby.js) ----------------
   `on`: this game has only the part of the world she is at, beside what is always there. `part`: which one. `stubs`: what is known of the outdoor
   islands that are not there. `swap`: null, 'closing' (the clouds come), 'busy' (everything stands still, one part goes and the other is built) or
   'opening'. `open`: the gate a save wants open */
const nearby = { on: false, part: null, stubs: [], swap: null, swaps: 0, ms: 0, n: 0, open: null, clouds: null };
const isNear = name => !nearby.on || !partOf(name) || partOf(name) === nearby.part;
/** the islands in their own fixed order, whichever came first: much code takes the first that fits */
const inOrder = () => {
  const order = WORLDS[1];
  if (nearby.on) sets.sort((a, b) => order.indexOf(a.name) - order.indexOf(b.name));
};
const savedPart = sv => {
  if (!sv) return 'home';
  const isle = sv.isle && sv.isle[0];
  if (isle && partOf(isle)) return partOf(isle);
  // (all alone she is at the fair, wherever a save says she stood)
  if (ALONE.includes(sv.gear?.fair?.step)) return 'fair';
  // (a save that does not say on which island)
  return sv.where && !isle ? partAt(sv.where[0], sv.where[1], 'home') : 'home';
};
/** what stays of the islands that are not there: the outline in the sea, the jetty, and the few things others ask of them */
function farAway() {
  if (shared.jetties) for (let i = shared.jetties.length - 1; i >= 0; i--) if (shared.jetties[i].far) shared.jetties.splice(i, 1);
  nearby.stubs = nearby.on
    ? Object.keys(FAR)
        .filter(n => !sets.some(q => q.name === n))
        .map(stubOf)
    : [];
  for (const q of nearby.stubs) {
    if (q.jetty) (shared.jetties ??= []).push({ ...q.jetty, far: true });
    if (q.name === 'kasteel') Object.assign(shared, { towerTop: q.spots.towerTop, keepAt: q.spots.keepAt });
    if (q.name !== 'regenboog') continue;
    // (the fair: under the sea or up, as her story says)
    const sea = on => {
      q.seaAsk.land = on ? q.seaAsk.all : [];
      return true;
    };
    sea(gear.island);
    shared.island = {
      far: true,
      risen: () => !!gear.island,
      middle: [q.ox, q.oz],
      now() {
        if (q.seaAsk.land.length) return;
        gear.island = true;
        sea(true);
        buildSea();
      },
      ready() {},
      rise: () => false
    };
  }
  farPictures();
}
const FLAT = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0),
  flats = new Map();
/** the flat pictures of the far islands, far off behind the sea */
function farPictures() {
  for (const [name, m] of flats)
    if (!nearby.stubs.some(q => q.name === name)) {
      m.removeFromParent();
      m.material.map.dispose();
      m.material.dispose();
      flats.delete(name);
    }
  for (const q of nearby.stubs) {
    if (!q.picture || flats.has(q.name)) continue;
    const map = new THREE.TextureLoader().load(new URL(`./far-${q.name}.webp`, import.meta.url).href);
    map.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(FLAT, new THREE.MeshBasicMaterial({ map, alphaTest: 0.5, side: THREE.DoubleSide }));
    m.name = 'far ' + q.name;
    m.scale.set(q.picture.w, q.picture.h, 1);
    m.position.set((q.box[0] + q.box[2]) / 2, q.picture.low, (q.box[1] + q.box[3]) / 2);
    m.userData.live = true;
    scene.add(m);
    flats.set(q.name, m);
  }
}
function stepFar() {
  for (const [name, m] of flats) {
    m.visible = !mapCam && (!playing?.alone || playing.alone === name) && (name !== 'regenboog' || !!gear.island);
    if (!m.visible) continue;
    m.rotation.y = Math.atan2(camera.position.x - m.position.x, camera.position.z - m.position.z);
    m.material.color.copy(C('#ffffff', '#7d78a8', eve));
    m.updateMatrix();
    m.updateMatrixWorld(true);
  }
}
/** an animal that came along with her when its island went: from now on it lives with what is always there */
function comeAlong(f, from) {
  const to = sets.find(q => q.name === 'strand');
  from.figs.splice(from.figs.indexOf(f), 1);
  to.figs.push(f);
  f.homeSet = to;
  tapTarget(f.g, hit => tapFigure(f, hit), to.taps, to.tapSpots);
  f.onTap = () => {
    f.hopV = 2.4;
    sfx.hop();
  };
}
function forgetTaps(f, taps, spots) {
  const mine = new Set();
  f.g.traverse(o => mine.add(o));
  for (let i = taps.length - 1; i >= 0; i--) if (mine.has(taps[i])) taps.splice(i, 1);
  for (let i = spots.length - 1; i >= 0; i--) if (spots[i].obj === f.g) spots.splice(i, 1);
}
function partWith(f) {
  const q = f.homeSet;
  if (q) {
    q.figs.splice(q.figs.indexOf(f), 1);
    forgetTaps(f, q.taps, q.tapSpots);
  }
  figures.splice(figures.indexOf(f), 1);
  f.g.removeFromParent();
  f.dispose();
  f.homeSet = null;
}
/** what a save asks of an island that is built while she plays, as `restoreSave` does for those that were there */
function asSaved(q) {
  if (q.toys?.braam?.openGate && (purse.seen.has('pompoen') || quest.stage === 'baby')) q.toys.braam.openGate();
  if (nearby.open && q.toys?.[nearby.open]?.openGate) q.toys[nearby.open].openGate();
  if (q.name === 'regenboog' && gear.island) shared.island.now();
}
/** the places whose building leaves the most scrap */
const HEAVY = new Set(['dorp', 'bos', 'regenboog', 'kasteel']);
/** these islands go, and what stands somewhere else of their animals stays there */
function leave(old) {
  for (const q of old) {
    if (!q.pets) continue;
    const stays = f => !old.some(s => s.box && f.x > s.box[0] && f.x < s.box[2] && f.z > s.box[1] && f.z < s.box[3]);
    shared.table?.exclude(q.name, q.pets, stays);
    for (const f of q.pets) if (stays(f)) comeAlong(f, q);
  }
  sets = sets.filter(q => !old.includes(q));
  for (const q of old) dropSet(q);
}
/** these islands are built, one after the other */
function* come(names) {
  const made = [];
  for (const n of names) {
    // (what stood in for it goes first)
    nearby.stubs = nearby.stubs.filter(q => q.name !== n);
    if (shared.jetties) for (let i = shared.jetties.length - 1; i >= 0; i--) if (shared.jetties[i].far && shared.jetties[i].name === n) shared.jetties.splice(i, 1);
    quickOutlines(true);
    const n0 = LATER.length,
      q = buildSet(SETS[n]);
    for (let i = n0; i < LATER.length; i++) LATER[i].home = q;
    sets.push(q);
    made.push(q);
    yield HEAVY.has(n) ? 'tidy' : 12;
  }
  quickOutlines(false);
  inOrder();
  farPictures();
  for (const q of made) asSaved(q);
  for (const q of made) if (q.pets) shared.table?.include(q.name, q.pets);
}
/** Her saved game may have an animal with her, or put down where she is, whose own island is not there. While the saved games are still up, that island comes for
 *  a moment, hands over the animal and goes again */
async function fetchGuests() {
  const seats = gear.petSeats || {},
    // (on her head, on an animal that is there, or on the ground of an island that is there; anything else waits for its own island)
    there = (a, n = 0) =>
      a === 'head' || a?.name === 'head'
        ? true
        : a?.pet
          ? n < 9 && (sets.some(q => q.name === a.pet.split('/')[0]) || there(seats[a.pet], n + 1))
          : a?.x != null && sets.some(q => q.box && a.x > q.box[0] && a.x < q.box[2] && a.z > q.box[1] && a.z < q.box[3]),
    isles = new Set(Object.keys(seats).map(id => id.split('/')[0])),
    names = WORLDS[1].filter(
      n => isles.has(n) && !sets.some(q => q.name === n) && Object.keys(seats).some(id => id.startsWith(n + '/') && there(seats[id]))
    );
  if (!names.length) return;
  nearby.swap = 'busy';
  try {
    for (const ms of come(names)) await (ms === 'tidy' ? tidy() : new Promise(r => setTimeout(r, ms)));
    // (on her head, on each other's backs: each to its seat first, or it still stands at home and goes with it)
    shared.table.step(0);
    leave(sets.filter(q => names.includes(q.name)));
    farAway();
    await tidy();
    standOn(set);
  } catch (e) {
    // (then the animal is missing till its island is there; her game is whole)
    console.error('no guests:', e);
    leave(sets.filter(q => names.includes(q.name)));
    farAway();
  }
  nearby.guests = names;
  nearby.swap = null;
}
/** one part goes, the other is built, island by island: between two of them the page breathes */
function* swapping(to) {
  const t0 = performance.now(),
    old = sets.filter(q => partOf(q.name) === nearby.part),
    table = shared.table;
  writeSave();
  leave(old);
  nearby.part = to;
  farAway();
  // (she is over the sea or in the air: till she stands on something again it counts as the beach's)
  if (old.includes(set)) standOn(sets.find(q => q.name === 'strand'));
  spareSongs();
  // (what went is let go of by the browser before the new comes: both at once is what a phone has no room for)
  yield 'tidy';
  yield* come(WORLDS[1].filter(n => partOf(n) === to));
  standOn(set);
  nearby.swaps++;
  nearby.ms = Math.round(performance.now() - t0);
}
/** Asks the browser to clear away what nobody has any more. There is no order for that, but Safari does it once enough new memory is asked for;
 *  a large block nobody writes in costs nothing itself (smaller ones, 96 MB in all, set off too little). Without it the part that went, the scrap of building and the new part were in
 *  memory together */
async function tidy(times = 4) {
  const mb = +(ASK.get('tidy') ?? 128);
  for (let i = 0; mb && i < times; i++) {
    try {
      tidy.block = new ArrayBuffer(mb * 1048576);
    } catch {}
    tidy.block = null;
    await new Promise(r => setTimeout(r, 40));
  }
}
async function swapTo(to, atOnce = false) {
  if (!nearby.on || nearby.swap || to === nearby.part) return;
  const breath = (ms = 0) => new Promise(r => setTimeout(r, ms));
  nearby.swap = 'closing';
  nearby.clouds ??= cloudBank();
  if (!atOnce) {
    sfx.whoosh();
    await nearby.clouds.close(eveTarget > 0.5);
  }
  nearby.swap = 'busy';
  try {
    for (const ms of swapping(to)) await (ms === 'tidy' ? tidy() : breath(ms));
    await tidy();
  } catch (e) {
    // (half a world is no world: her game is written down, so straight back in)
    console.error('the swap to', to, 'failed:', e);
    if (!TESTING || ASK.has('dev')) {
      goAgain();
      startOver();
    }
    throw e;
  }
  nearby.swap = 'opening';
  // (a few pictures behind the clouds: what has just been built is drawn for the first time)
  if (!atOnce) {
    await breath(260);
    await nearby.clouds.open();
  }
  nearby.swap = null;
  // (what was drawn and glued for the first pictures has left its scrap too)
  setTimeout(() => tidy(3), 600);
}
const FAIR_SOON = ORIGIN.regenboog[0] - 62;
/** every few pictures: is she nearer another part than the one that is there? */
function nearCheck() {
  if (nearby.on && !nearby.guests && !nearby.swap && shared.table?.loaded()) {
    nearby.guests = [];
    fetchGuests();
    return;
  }
  if (!nearby.on || nearby.swap || ++nearby.n % 8 || through || !set || document.getElementById('opening')) return;
  // (out at sea in the boat while the fair still lies under the water: it is there well before it has to come up)
  // and it stays, whatever else is near
  if (!gear.island && playing && playing === shared.boat?.toy && girl.z > 20 && girl.x > FAIR_SOON - (nearby.part === 'fair' ? 6 : 0))
    return void (nearby.part !== 'fair' && swapTo('fair'));
  let p = playing?.nearAt?.();
  if (!p) {
    // (in a room: the part it is in. The telescope may have brought another one)
    if (OUTSIDE.has(set.name) && !homeTrip) {
      const in_ = partOf(set.name) || 'home';
      if (in_ !== nearby.part && !playing) swapTo(in_);
      return;
    }
    if (homeTrip ? !homeTrip.started : playing?.cinema) return;
    p = homeTrip ? [uni.x, uni.z] : [girl.x, girl.z];
  }
  const to = partAt(p[0], p[1], nearby.part);
  if (to !== nearby.part) swapTo(to);
}
/** (tests/tools/faraway.mjs) the flat picture of an island, seen from the south and a little from above, as the boat and the air see it */
function farPortrait(name) {
  const q = sets.find(s => s.name === name),
    E = 0.36,
    b = new THREE.Box3(),
    v = new THREE.Vector3(),
    mid = [(q.box[0] + q.box[2]) / 2, (q.box[1] + q.box[3]) / 2],
    was = { fog: scene.fog, back: scene.background, seen: [] };
  q.root.updateMatrixWorld(true);
  const PX = 1024,
    R = 70,
    cam = new THREE.OrthographicCamera(-R, R, R, -R, 1, 400);
  cam.position.set(mid[0], 150 * Math.sin(E), mid[1] + 150 * Math.cos(E));
  cam.lookAt(mid[0], 0, mid[1]);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld(true);
  for (const o of scene.children) {
    was.seen.push([o, o.visible]);
    if (!o.isLight && o !== q.root && !q.figs.some(f => f.g === o)) o.visible = false;
  }
  for (const f of q.figs) f.g.visible = false;
  q.root.visible = true;
  scene.fog = new THREE.Fog('#fff', 900, 1000);
  scene.background = null;
  const rt = new THREE.WebGLRenderTarget(PX * 2, PX * 2, { samples: 4, type: THREE.UnsignedByteType }),
    px = new Uint8Array(PX * PX * 16),
    lit = renderer.getClearColor(new THREE.Color()),
    alpha = renderer.getClearAlpha();
  rt.texture.colorSpace = THREE.SRGBColorSpace;
  renderer.setRenderTarget(rt);
  renderer.setClearColor('#000', 0);
  renderer.clear();
  for (let i = 0; i < 3; i++) renderer.render(scene, cam);
  renderer.readRenderTargetPixels(rt, 0, 0, PX * 2, PX * 2, px);
  renderer.setRenderTarget(null);
  renderer.setClearColor(lit, alpha);
  rt.dispose();
  for (const [o, seen] of was.seen) o.visible = seen;
  scene.fog = was.fog;
  scene.background = was.back;
  const N = PX * 2;
  let x0 = N, x1 = 0, y0 = N, y1 = 0;
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++)
      if (px[4 * (y * N + x) + 3] > 128) {
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
        y0 = Math.min(y0, y);
        y1 = Math.max(y1, y);
      }
  const w = x1 - x0 + 1,
    h = y1 - y0 + 1,
    whole = document.createElement('canvas'),
    cut = document.createElement('canvas');
  whole.width = w;
  whole.height = h;
  const im = new ImageData(w, h);
  for (let y = 0; y < h; y++) im.data.set(px.subarray(4 * ((y1 - y) * N + x0), 4 * ((y1 - y) * N + x0 + w)), 4 * y * w);
  whole.getContext('2d').putImageData(im, 0, 0);
  const k = Math.min(1, 1024 / w);
  cut.width = Math.round(w * k);
  cut.height = Math.round(h * k);
  const pen = cut.getContext('2d');
  pen.drawImage(whole, 0, 0, cut.width, cut.height);
  // (the castle lies in its mist, as it does for whoever is not there: only the tower and the tips stand out of it)
  if (name === 'kasteel') {
    pen.globalCompositeOperation = 'source-atop';
    const R = rng(31),
      [cw, ch] = [cut.width, cut.height],
      g = pen.createLinearGradient(0, ch * 0.2, 0, ch * 0.42);
    g.addColorStop(0, 'rgba(240,240,242,0)');
    g.addColorStop(1, 'rgba(240,240,242,.97)');
    pen.fillStyle = g;
    pen.fillRect(0, 0, cw, ch);
    for (let i = 0; i < 90; i++) {
      const [x, y, r] = [R() * cw, ch * (0.3 + R() * 0.7), 30 + R() * 60],
        q = pen.createRadialGradient(x, y, 0, x, y, r),
        c = R() > 0.5 ? '250,250,251' : '224,226,231';
      q.addColorStop(0, `rgba(${c},.55)`);
      q.addColorStop(1, `rgba(${c},0)`);
      pen.fillStyle = q;
      pen.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
  }
  const r2 = n => Math.round(n * 100) / 100,
    step = (2 * R) / N;
  // (its lowest edge, the near shore, stands in the water)
  return JSON.stringify({ webp: cut.toDataURL('image/webp', 0.86), px: cut.width + 'x' + cut.height, w: r2(w * step), h: r2(h * step), low: -0.7 });
}
/** throw away what exists and build the set called `name` with its neighbours; she starts on `name` */
/** every gate of the world stands open (brambles in bloom): for a start somewhere beyond them, and for the tests */
function openGates() {
  for (const s of sets) for (const q of Object.values(s.toys || {})) if (q.openGate) q.openGate();
}
function loadWorld(name) {
  for (const _ of building(name));
}
/** the same, set by set: the opening lets the page breathe between two of them */
function* building(name, part = null) {
  nearby.on = part !== null;
  nearby.part = part;
  nearby.guests = null;
  cancelLift();
  const t0 = performance.now();
  for (const s of sets) dropSet(s);
  inHand = null;
  girl.sock = false;
  girl.mesh.visible = true;
  if (girl.poseName === 'bal') {
    girl.poseName = null;
    girl.lift = 0;
  }
  const group = WORLDS.find(w => w.includes(name)) || [name];
  const built = [];
  for (const n of [name, ...group.filter(n => n !== name && SETS[n] && isNear(n))]) {
    // (afresh for each set, so that they do not pile up)
    quickOutlines(true);
    const n0 = LATER.length,
      q = buildSet(SETS[n]);
    // (which island each waiting picture belongs to: hers are drawn first, `drawAhead`)
    for (let i = n0; i < LATER.length; i++) LATER[i].home = q;
    built.push(q);
    yield;
  }
  quickOutlines(false);
  sets = built;
  inOrder();
  farAway();
  const table = sets.find(q => q.table)?.table;
  for (const q of sets) if (q.pets) table?.include(q.name, q.pets);
  standOn(sets.find(q => q.name === name));
  buildSea();
  // the sun's shadow: a set says how wide a sheet covers it (a number: the sheet lies still over the set) or that the sheet follows the camera
  {
    const sh = set.shadow || 13,
      r = sh.follow || sh,
      [cx, cz] = set.shadowAt || [0, 0],
      k = Math.max(1, r / 13);
    Object.assign(key.shadow.camera, { left: -r, right: r, top: r, bottom: -r, far: 40 * k });
    key.shadow.camera.updateProjectionMatrix();
    sun3.set(-7 * k, 11 * k, 8 * k);
    shadowFollow = sh.follow ? r : 0;
    key.target.position.set(set.ox + cx, 0, set.oz + cz);
    key.position.copy(key.target.position).add(sun3);
  }
  // the theatre stands behind everything that exists
  theatre.position.z = Math.min(...[...sets, ...nearby.stubs].map(s => s.back || 0));
  {
    const k = Math.max(...[...sets, ...nearby.stubs].map(s => s.sky || 1));
    sky.scale.set(k, 1, k);
  }
  [girl.x, girl.z] = set.start;
  [uni.x, uni.z] = set.uni;
  uni.face = 1;
  gear.snorkel = gear.oars = gear.potion = gear.wings = name !== group[0] && !nearby.on;
  // (a ?set= link has every tool, the camera too; a story start gets it from the save)
  if (ASK.has('set')) gear.camera = true;
  quest.stage = 'baby';
  gear.star = LOST.starFor({ ...gear, star: null });
  uni.away = false;
  eggShow = 0;
  uni.become(uniSpec());
  if (name !== group[0] && !nearby.on) openGates(); // started beyond the village (a look at one island): the ways there are open
  // a new world is a cut: the camera is there at once
  shot = set.shots[set.shots.length - 1];
  shot = shotFor(girl.x, girl.z);
  Object.assign(cam, shot);
  camCut = true;
  girl.y = heightAt(girl.x, girl.z, girl) ?? 0;
  uni.y = heightAt(uni.x, uni.z, uni) ?? 0;
  target = null;
  hold = null;
  world.ms = performance.now() - t0;
}
const NOTHING = new THREE.BufferGeometry(),
  NO_PAPER = new THREE.MeshBasicMaterial();
/** An island goes: off the stage, out of every list it is in, and emptied. Much code keeps hold of a thing of an island it once met (a closure is
 *  enough), and with that one thing of the whole island. So each of its pieces lets go of its shape, its drawing and its neighbours: what
 *  somebody still holds is then an empty card */
function dropSet(s) {
  s.table?.dispose();
  footing.forget(s);
  const gone = new Set(s.figs);
  for (const f of s.figs) {
    figures.splice(figures.indexOf(f), 1);
    f.dispose();
    f.homeSet = null;
  }
  for (const o of s.offers) offers.splice(offers.indexOf(o), 1);
  // (its coins, which it lays down again itself, and what was shaken down on it)
  for (const o of [...fallen])
    if (o.id ? o.id.startsWith(s.name + ':') : o !== heldFall && s.box && o.x > s.box[0] && o.x < s.box[2] && o.z > s.box[1] && o.z < s.box[3]) {
      removeFallen(o);
      figures.splice(figures.indexOf(o.f), 1);
      gone.add(o.f);
      forgetTaps(o.f, baseTaps, baseSpots);
      o.f.g.removeFromParent();
      o.f.dispose();
    }
  pile.delete(s);
  for (const from of [warm, LATER]) {
    const stay = from.filter(job => homeOf(job) !== s && !gone.has(job.fig));
    from.length = 0;
    for (const job of stay) from.push(job);
  }
  for (const [q, added] of s.entered?.lists || []) {
    const out = new Set(added),
      stay = q.filter(o => !out.has(o));
    q.length = 0;
    for (const o of stay) q.push(o);
  }
  for (const [k, v] of s.entered?.shared || []) if (shared[k] === v) delete shared[k];
  pet.forget(gone);
  const pieces = [];
  for (const top of [s.root, ...s.outside, ...s.figs.map(f => f.g)]) {
    top.removeFromParent();
    top.traverse(o => pieces.push(o));
  }
  aside.forget(pieces);
  for (const o of pieces) {
    if (o.geometry) {
      o.geometry.dispose();
      o.geometry = NOTHING;
      for (const m of Array.isArray(o.material) ? o.material : [o.material])
        // (a drawing another island has too is drawn again there when it is next in the picture)
        for (const k of ['map', 'bumpMap', 'alphaMap', 'emissiveMap']) if (m?.[k]?.ahead) m[k].dispose();
      o.material = NO_PAPER;
      o.customDepthMaterial = undefined;
    }
    if (o.parent) o.parent = null;
    o.children = [];
    o.userData = {};
  }
  // (its pictures that waited with everybody's)
  for (const q of pile.values()) for (const k of ['rest', 'walks']) q[k] = q[k].filter(job => !job.made?.());
  for (const k of Object.keys(s)) if (Array.isArray(s[k])) s[k] = [];
  Object.assign(s, { slabs: null, toys: null, names: {}, spots: {}, step: null, entered: null, farTrees: null, table: null, seaAsk: s.seaAsk, gone: true });
}
const sun3 = new THREE.Vector3(-7, 11, 8);
let shadowFollow = 0;

/* ---------------- cut-paper figures ---------------- */

const figures = [];
// (drawn finer than everybody else, as the girls are)
const HEROES = new Set([FIGS.baby, FIGS.babyWings, FIGS.grown, FIGS.grownRide]);
/** a figure has a side view (facing right, the world flips it) and, if drawn, a front and a back view; each is a standing frame plus a walk.
 *  A sister (spec.kid) is a paper doll: she also has poses (fig.poseName), eyes that shut and things to wear (fig.redress).
 *  Drawings are made when first shown and kept; the usual ones are made ahead, a few per frame (warm), so a walk never stutters. */
/* The drawings made ahead, in order of need. Oscar's Firefox takes 5 ms over one (Chrome 0.3), and all the islands' three
   thousand kept it stuttering for the first minute and a half (2026-12-21). So first the ones of the island she is on and of
   whoever goes along with her: while a frame has time to spare, and else one walk every fourth frame. The other islands' wait
   until she comes there: made ahead, all of them together filled an iPhone's memory in the first half minute, and its Safari
   closed the game. One that is needed sooner is drawn when it is first shown, as ever. */
const pile = new Map(); // the waiting drawings of each island (null: hers, the unicorn's, the stage's own)
let drawCost = 1,
  drawWait = 0;
const homeOf = job => (job.fig ? job.fig.homeSet : job.home) || null;
function sortAhead() {
  for (const from of [warm, LATER]) {
    if (!from.length) continue;
    for (const job of from) {
      // (a walk's drawing just made puts its own picture on the list too: nothing left to do)
      if (job.made?.()) continue;
      const h = homeOf(job);
      if (!pile.has(h)) pile.set(h, { walks: [], rest: [] });
      pile.get(h)[from === warm ? 'walks' : 'rest'].push(job);
    }
    from.length = 0;
  }
}
const waiting = near => {
  sortAhead();
  let n = 0;
  for (const [h, q] of pile) if ((h === null || h === set) === near) n += q.walks.length + q.rest.length;
  return n;
};
/** `now`: when this frame began. Called when all else in the frame is done, so what is left of it is known */
function drawAhead(now) {
  sortAhead();
  // (enough lies ready, 32 MB of it: the rest waits until some of it has been shown)
  if (HELD.px > 8e6) return;
  const next = (kinds = ['walks', 'rest']) => {
    for (const kind of kinds)
      for (const h of [null, set]) {
        const q = pile.get(h);
        if (!q) continue;
        while (q[kind].length && q[kind][0].made?.()) q[kind].shift();
        if (q[kind].length) return q[kind].shift();
      }
    return null;
  };
  drawWait++;
  for (let n = 0; n < 4; n++) {
    const t0 = performance.now(),
      spent = t0 - now,
      // (at thirty pictures a second there is twice the time in each)
      room = spent + drawCost < (HZ && HZ <= 30 ? 24 : 12),
      job = room ? next() : !n && drawWait >= (HZ && HZ <= 30 ? 2 : 4) ? next(['walks']) : null;
    if (!job) return;
    job();
    drawWait = 0;
    drawCost += (Math.min(20, performance.now() - t0) - drawCost) * 0.1;
  }
}
const warm = [],
  figMats = []; // figMats: the materials of figures that left with their set, kept for the next one (a material thrown away takes its program along, and making that again is a hitch)
function makeFigure(name, spec0) {
  const { w: w0, h: h0, draw, front, back, frames, size: size0, kid: kid0 } = spec0;
  let w = w0,
    h = h0,
    size = size0,
    kid = kid0;
  // it stands on its lowest paper (footOf in cut.js): the card is longer below when the drawing runs off it, and `sole` is how much
  // bare card is left under its feet, which goes into the ground. Not a drawing that hangs high on its card (a bird, a cloud), and not the girls
  let sole = 0;
  if (!kid && draw && spec0.sole !== false) {
    // (the lowest of standing and walking)
    const feet = [0, 1, 2].slice(0, spec0.thing ? 1 : frames || 1).map(i => footOf(spec0, i)),
      low = Math.min(...feet.map(q => q.low)),
      pad = Math.max(...feet.map(q => q.pad));
    size *= (h + pad) / h;
    h += pad;
    if (low + pad < h * 0.12) sole = ((low + pad) / h) * size;
    // (a thing whose drawings do not all reach as low, a pine that sleeps and wakes: each on its own foot)
    if (spec0.thing && frames > 1)
      sole = i => {
        const l = footOf(spec0, i).low + pad;
        return l < h * 0.12 ? (l / h) * size : 0;
      };
  }
  // (`shared`: many of the same thing, one set of drawings between them: the lane's eighteen pines)
  const views = { side: draw, front, back },
    cache = spec0.shared ? (spec0.drawings ??= new Map()) : new Map();
  // (left: the figure went with its set; its drawings still waiting in `warm` are not made)
  let left = false;
  const ahead = job => {
    job.fig = fig;
    warm.push(job);
  };
  let H = size,
    W = (size * w) / h;
  const geo = new THREE.PlaneGeometry(W, H);
  geo.translate(0, H / 2, 0);
  const [mat, depth] = figMats.pop() || [
    new THREE.MeshStandardMaterial({
      alphaTest: 0.5,
      side: THREE.DoubleSide,
      roughness: 0.9,
      bumpMap: paperBump,
      bumpScale: 0.6
    }),
    new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, alphaTest: 0.5 })
  ];
  // (a used one may still have a sweet's colour: sweetmood.js)
  mat.color.set('#ffffff');
  if (mat.emissiveMap) {
    mat.emissive.set('#000000');
    mat.emissiveMap = null;
    mat.emissiveIntensity = 1;
    mat.needsUpdate = true;
  }
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = false;
  mesh.customDepthMaterial = depth;
  const g = new THREE.Group(),
    pose = new THREE.Group();
  g.userData.live = true;
  g.add(pose);
  pose.add(mesh);
  scene.add(g);
  const fig = {
    name,
    g,
    pose,
    mesh,
    mat,
    views,
    kid,
    w,
    h,
    W,
    H,
    sole,
    // (more drawings than a walk has are a walk, unless the figure says it is `still`: the gummy bear's colours)
    cyc: frames > WALK && !spec0.still,
    view: 'side',
    x: 0,
    z: 0,
    y: 0,
    face: 1,
    frame: 0,
    walking: false,
    hop: 0,
    hopV: 0,
    tilt: 0,
    dirX: 1,
    dirZ: 0,
    wear: {},
    poseName: null,
    eyes: 'open',
    spec: spec0
  };
  // (armF: her arms are on their way up to hold something, stepArms: which drawing of it)
  const poseOf = i =>
    fig.armF != null && (!fig.poseName || fig.poseName === 'hold')
      ? 'pluk'
      : fig.poseName && fig.poseName !== 'sit'
        ? fig.bosHand && fig.poseName === 'hold'
          ? 'bos'
          : fig.poseName
        : fig.poseName === 'sit' && !i
          ? 'sit'
          : i
            ? 'walk'
            : 'stand';
  const tex = (view, i, ps = poseOf(i), eyes = fig.eyes, spread = fig.spread) => {
    // (a unicorn whose paper wings beat is drawn without her folded wing: `bare`, figures.js)
    const bare = !kid && spread && fig.spec && fig.spec.bare;
    const key = kid
      ? `${view}|${ps}|${i}|${eyes}|${fig.masked ?? ''}|${fig.mood ?? ''}${fig.sock ? '|sock' : ''}`
      : `${view}|${i}${bare ? '|bare' : ''}`;
    let t = cache.get(key);
    if (!t) {
      // (drawn when first shown: what it is made of is taken now, as she may change clothes or become her sister later)
      const [w1, h1, kid1, wear1, dv, mood] = [
        w,
        h,
        kid,
        {
          ...fig.wear,
          ...(fig.masked != null ? { duik: fig.masked } : fig.suit ? { leeuw: fig.suit } : {}),
          // (one shoe off: swingjokes.js)
          ...(fig.sock ? { sock: true } : {})
        },
        (bare && bare[view]) || views[view] || views.side,
        fig.mood
      ];
      t = lazyTex(() =>
        cutout(
          w1,
          h1,
          kid1 ? c => drawKid(c, kid1, { view, pose: ps, f: i, wear: wear1, eyes, mood }) : c => dv(c, i),
          PAPER,
          spec0.res || (kid1 || HEROES.has(spec0) ? 1.25 : FINE) // (the girls and the unicorns fill the picture in the films; `res`: sharper, for a drawing the camera comes close to: the hatching egg)
        )
      );
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      cache.set(key, t);
    }
    return t;
  };
  fig.poseOf = poseOf;
  fig.setFrame = (i, view = fig.view) => {
    if (!views[view]) view = 'side';
    fig.frame = i;
    fig.view = view;
    // (the pose this drawing shows: a pose set between two stop-motion ticks shows only at the next one, and what goes with
    // her drawing, like her bed's blanket turned back in step with hers, follows this)
    fig.drawnPose = fig.poseName;
    fig.drawnView = view;
    const m = tex(view, i);
    if (mat.map !== m) {
      mat.map = m;
      mesh.customDepthMaterial.map = m;
    }
  };
  /** one drawing of a pose made ahead */
  fig.prime = (i, ps, v = 'side') => tex(v, i, ps, 'open').ahead();
  /** the drawing itself, for a second card that goes with hers (her arm over the paddle board's edge) */
  fig.drawing = (i, ps, v = 'side') => tex(v, i, ps, 'open');
  /** her pose drawn this very frame, all of it, not at the next stop-motion tick: for a movement that has to run smoothly */
  fig.drawNow = () => {
    fig.eyes = fig.asleep ? 'shut' : fig.eyes;
    fig.setFrame(0, fig.view);
    fig.sitY = seatDrop(fig);
    fig.bob = fig.tilt = 0;
    pose.position.y = -(fig.sink || 0) - fig.sitY;
    pose.rotation.z = 0;
    mesh.scale.x = fig.view === 'side' ? fig.face : 1;
  };
  /** make the standing frame and the walk of every view ahead of time: at once (now) or a few per frame */
  fig.warmUp = now => {
    for (const v of Object.keys(views))
      if (views[v])
        for (let i = 0; i < frames; i++) {
          if (now) tex(v, i, i ? 'walk' : 'stand', 'open');
          else ahead(() => left || tex(v, i).ahead());
          // (and without her folded wing, for when her paper wings beat: ready before the first flight)
          if (!kid && fig.spec && fig.spec.bare) ahead(() => left || tex(v, i, undefined, undefined, true).ahead());
        }
    // (poses of its own, side on, that a tap brings: `more` = [[frame, pose], ...])
    if (!now)
      for (const [i, ps, v = 'side'] of fig.more || []) ahead(() => left || !views[v] || tex(v, i, ps, 'open').ahead());
  };
  /** put other things on her: every drawing of her is thrown away and made again */
  fig.redress = wear => {
    fig.wear = wear || {};
    for (const t of cache.values()) t.dispose();
    cache.clear();
    mat.map = null;
    fig.setFrame(fig.frame);
    fig.warmUp(false);
  };
  /** how she feels: 'sad', 'confused', or null for glad (kids.js draws it). Her drawings with the other face are thrown away */
  fig.feel = mood => {
    if ((fig.mood ?? null) === (mood ?? null)) return;
    fig.mood = mood ?? null;
    fig.redress(fig.wear);
  };
  /** which pieces of the lion's outfit she has on over her own things (lion-suit.js; fair-disguise.js), '' for none */
  fig.dressUp = suit => {
    if ((fig.suit || '') === (suit || '')) return;
    fig.suit = suit || '';
    fig.redress(fig.wear);
  };
  /** she becomes her sister (the two cards are not the same size): a new sheet of card and new drawings */
  fig.become = spec => {
    ({ w, h, size, kid } = spec);
    fig.spec = spec;
    H = size;
    W = (size * w) / h;
    views.side = spec.draw;
    views.front = spec.front;
    views.back = spec.back;
    Object.assign(fig, { kid, w, h, W, H });
    if (!views[fig.view]) fig.view = 'side';
    mesh.geometry.dispose();
    mesh.geometry = new THREE.PlaneGeometry(W, H);
    mesh.geometry.translate(0, H / 2, 0);
    for (const t of cache.values()) t.dispose();
    cache.clear();
    mat.map = depth.map = null;
    fig.setFrame(fig.frame);
    fig.warmUp(false);
  };
  /** a point on her card (drawing units) as a place in the world */
  fig.point = ([px, py], d = 0) => mesh.localToWorld(new THREE.Vector3((px / w - 0.5) * W, (1 - py / h) * H, d));
  fig.dispose = () => {
    left = true;
    if (!spec0.shared) {
      for (const t of cache.values()) t.dispose();
      cache.clear();
    }
    mat.map = depth.map = null;
    mat.clippingPlanes = depth.clippingPlanes = null;
    figMats.push([mat, depth]);
  };
  // (only the standing frame now, the walk a few per frame afterwards: drawing every frame of every figure at once took
  // most of the five to ten seconds the game needed to start, 2026-12-01)
  fig.warmUp(false);
  fig.setFrame(0);
  mesh.userData.fig = fig;
  figures.push(fig);
  return fig;
}
const fig = (name, k) => makeFigure(name, FIGS[k]);
/** how much bare card under its feet a figure has in the ground: only while it stands on some, not in the water, held or put at a height */
const soleOf = f => {
  if (!f.sole || f.floatY !== undefined || f.lift || f.flat || f.sink) return 0;
  const on = f.stood?.f;
  if (on && (on.swim || on.wade)) return 0;
  // (on ground that rolls one foot is in it sooner than the other above it: half)
  return (typeof f.sole === 'function' ? f.sole(f.frame) : f.sole) * (on && on.fn && !f.thing && !f.spec?.thing ? 0.5 : 1);
};
/** how far a sister's card goes down when she sits (or lies back from sitting), so that her seat is where she is put */
function seatDrop(f) {
  return f.kid && /^(sit|schom|roei|boot\w*|vaar|ride|bal|glijv?|wip\w|lig\d+|gil\d|waai\d|duik\d)$/.test(f.poseName || '')
    ? (1 - (kidPoints(f.kid, 'side', 'sit').seat[1] + 4) / f.h) * f.H
    : 0;
}
/** the unicorn flutters in a bow to (x, z), over what is in between */
function flutter(x, z) {
  if (uniLeap || uni.busy || uni.away || ride.on) return;
  // (down where it can stand, never in a hedge: there, else close by her, else on her own spot)
  const stands = ([a, b]) => heightAt(a, b) !== null && free(a, b, heightAt(a, b), uni);
  [x, z] = [
    [x, z],
    [girl.x + 0.6, girl.z],
    [girl.x - 0.6, girl.z],
    [girl.x, girl.z + 0.5],
    [girl.x, girl.z - 0.5]
  ].find(stands) || [girl.x, girl.z];
  const d = Math.hypot(x - uni.x, z - uni.z);
  uniLeap = { x0: uni.x, z0: uni.z, x1: x, z1: z, t: 0, d: 0.6 + d * 0.14, up: 1.1 + Math.min(1, d * 0.12) };
  if (Math.abs(x - uni.x) > 0.1) uni.face = Math.sign(x - uni.x);
  sfx.flutter();
}
let uniLeap = null, // (S.leap: it flutters over something)
  uniSpot = [0, 0, 0],
  uniRound = 0; // (where the unicorn has been hanging about, and for how long; how long it still goes the long way round)
const uniTrail = []; // (her last steps: the unicorn follows them when she is on another level, below)
let uniWay = [],
  uniWayT = 0; // (a way round to her, when straight at her and along her steps it is stuck: below)
const girl = fig('girl', ASK.get('who') === 'fenna' ? 'fenna' : 'anna');
const uni = fig('unicorn', 'baby');
for (const f of [girl, uni]) tapTarget(f.g, () => tapFigure(f), baseTaps, baseSpots);
/* the egg: once she has found it (quest.stage 'ei') it hops along behind her, as the unicorn will */
const eggF = makeFigure('ei', EGG);
eggF.g.visible = false;
eggF.onTap = () => {
  eggF.hopV = 2.4;
  sfx.peep();
};
tapTarget(eggF.g, () => tapFigure(eggF), baseTaps, baseSpots);
eggF.act = tick => {
  eggF.setFrame(eggShow);
  eggF.tilt = eggF.hop > 0 || eggF.lift > 0.03 ? Math.sin(tick * 1.4) * 0.16 : 0;
};
let eggNest = null; // [x, y, z]: the egg sits in the nest on the meadow's hill (hatch.js) instead of hopping after her
/** one frame over whichever row of stones has them (gorge.js cross); null: none */
function overStones(f, goal, dt, q) {
  for (const s of sets)
    if (s.hops)
      for (const way of s.hops) {
        const r = way.cross(f, goal, dt, q);
        if (r) return r;
      }
  return null;
}
/** a corner of a walk that lies over a row of stones */
const overRow = (f, [x, z]) => sets.some(s => s.hops?.some(way => way.over(f, x, z)));
function stepEgg(dt) {
  const on = quest.stage === 'ei';
  eggF.g.visible = on && !eggHid;
  eggF.follows = on && !eggNest;
  if (on && eggNest) {
    // (it hops in, in one arc from where it stood: put there at once it jumped a few steps in one frame, the continuity
    // watchdog found it, 2026-12-17)
    const q = eggF.into;
    if (q) {
      q.t += dt;
      const k = Math.min(1, q.t / 0.56),
        e = k,
        [ax, ay, az] = q.from,
        [bx, by, bz] = eggNest;
      eggF.x = ax + (bx - ax) * e;
      eggF.z = az + (bz - az) * e;
      eggF.y = eggF.floatY = ay + (by - ay) * e + 2.4 * k * (1 - k);
      if (Math.abs(bx - ax) > 0.1) eggF.face = Math.sign(bx - ax);
      if (k >= 1) eggF.into = null;
      return;
    }
    [eggF.x, eggF.floatY, eggF.z] = eggNest;
    eggF.y = eggNest[1];
    return;
  }
  // (its leap up or down a climbing wall after her: it waits its turn, then one arc and a bounce where it lands)
  const lp = eggF.leap;
  if (lp && on) {
    lp.t += dt;
    if (lp.t < 0) return;
    if (!lp.from && lp.near && lp.run >= 6) {
      eggF.leap = null;
      return;
    } // (far behind: it catches up the old way)
    if (!lp.from && lp.near) {
      // (behind still: hop along the ground to where it leaps from)
      const dx = lp.near[0] - eggF.x,
        dz = lp.near[1] - eggF.z,
        d = Math.hypot(dx, dz);
      if (d > 0.9) {
        lp.run += dt;
        lp.t = 0;
        const st = Math.min(d, 3.1 * dt);
        if (move(eggF, (dx / d) * st, (dz / d) * st)) {
          if (!(eggF.hop > 0)) eggF.hopV = 2.3;
          if (Math.abs(dx) > 0.1) eggF.face = Math.sign(dx);
          return;
        }
      }
    }
    if (!lp.from) {
      lp.from = [eggF.x, eggF.floatY ?? eggF.y ?? 0, eggF.z];
      lp.to = [lp.to[0], heightAt(lp.to[0], lp.to[2], eggF) ?? lp.to[1], lp.to[2]];
      sfx.hop();
    }
    const k = Math.min(1, lp.t / 0.7),
      e = k * k * (3 - 2 * k),
      [ax, ay, az] = lp.from,
      [bx, by, bz] = lp.to;
    eggF.x = ax + (bx - ax) * e;
    eggF.z = az + (bz - az) * e;
    eggF.y = eggF.floatY = ay + (by - ay) * e + Math.sin(k * Math.PI) * (0.5 + Math.abs(by - ay) * 0.35);
    if (Math.abs(bx - ax) > 0.05) eggF.face = Math.sign(bx - ax);
    if (k >= 1) {
      eggF.leap = null;
      eggF.floatY = undefined;
      eggF.y = by;
      eggF.hopV = 1.4;
      confetti(bx, by + 0.3, bz, ['#fbf5ea', '#f2c65c'], 5, undefined, 1.1);
    }
    return;
  }
  if (lp) eggF.leap = null;
  // (`waits`: it stays where it is, while she is as small as the gnomes: gnomesize.js)
  if (!on || eggF.waits) return;
  const dx = girl.x - eggF.x,
    dz = girl.z - eggF.z,
    d = Math.hypot(dx, dz);
  if (
    !playing &&
    overStones(eggF, d > 1.25 ? [girl.x, girl.z] : null, dt * pace, { up: 0.3, long: 0.34, rest: 0.05, after: girl })
  ) {
    if (Math.abs(eggF.dirX) > 0.1 && eggF.lift > 0) eggF.face = Math.sign(eggF.dirX);
    return;
  }
  // (never drawn over her: left in front of or behind her it steps out to her back, in a film too; in the treehouse it sat
  //  on her tummy for the whole of the squirrel's scene, Oscar 2026-12-22)
  if (Math.abs(dx) < 0.85 && Math.abs(dz) < 0.9 && Math.abs((girl.y || 0) - (eggF.y || 0)) < 0.8) {
    const tx = girl.x - girl.face * 1.0 - eggF.x,
      td = Math.abs(tx),
      st = Math.min(td, 2.4 * dt);
    if (td > 0.05 && move(eggF, Math.sign(tx) * st, 0)) {
      if (!(eggF.hop > 0)) eggF.hopV = 1.8;
      eggF.face = Math.sign(tx);
    }
    return;
  }
  if (playing || d < 1.25) return;
  const s = Math.min(3.1, (d - 1.0) * 3) * pace * dt;
  if (move(eggF, (dx / d) * s, (dz / d) * s)) {
    if (!(eggF.hop > 0)) eggF.hopV = 2.3;
    if (Math.abs(dx) > 0.1) eggF.face = Math.sign(dx);
  } else if (d > 4) {
    const c = [
      [girl.x - girl.face * 0.9, girl.z + 0.3],
      [girl.x, girl.z - 0.9],
      [girl.x, girl.z + 0.9],
      [girl.x, girl.z]
    ].find(([x, z]) => heightAt(x, z) !== null);
    [eggF.x, eggF.z] = c;
  }
}
/* her sister: asleep in her own bed at home while the other one is out. The button swaps the two */
const zus = fig('zus', girl.kid === 'anna' ? 'fenna' : 'anna');
zus.g.visible = false;
tapTarget(
  zus.g,
  hit => {
    if (!zus.out || offerGift(zus)) return;
    if (zus.onTap) return void zus.onTap();
    floss(zus);
    // (low on her, and the ground under the finger is a way off: the tap was for that ground as well, or it could not be walked to)
    // (just beside her there is no `hit`: that is always for the ground too)
    if (playing || (hit && hit.point.y - (zus.y || 0) > zus.H * 0.5)) return;
    const { origin, direction } = ray.ray,
      k = ((girl.y || 0) - origin.y) / direction.y;
    if (Math.hypot(origin.x + direction.x * k - girl.x, origin.z + direction.z * k - girl.z) > (hit ? 1.4 : 0.8))
      return 'on';
  },
  baseTaps,
  baseSpots
); // (out with her: a tap is a hello, or what a moment makes of it (zus.onTap), or what she holds is given; asleep in bed she takes no tap)
sisterAttach({
  seen: (x, y, z) => {
    const v = new THREE.Vector3(x, y, z).project(camera);
    return v.z < 1 && Math.abs(v.x) < 1.04 && Math.abs(v.y) < 1.06;
  },
  way: (f, x, z) => {
    // (round whoever stands about too, not only round solids: running to hide she went through the meadow's balloon basket
    //  and the castle's peacock, paper cutting into paper)
    around = standing(f, x, z);
    let pts;
    try {
      pts = wayTo(x, z, f);
    } finally {
      around = null;
    }
    // (when keeping off everyone closes the only gap within reach, a gardener by his hedge, the plain way round solids and
    //  walls is better than ending short and running the rest straight through the hedge)
    const end = pts.length ? pts[pts.length - 1] : [f.x, f.z],
      short = Math.hypot(end[0] - x, end[1] - z);
    if (short > 0.6 && !clearWay(end[0], end[1], x, z, f)) {
      around = standing(f, x, z, false);
      let plain;
      try {
        plain = wayTo(x, z, f);
      } finally {
        around = null;
      }
      const e2 = plain.length ? plain[plain.length - 1] : [f.x, f.z];
      if (Math.hypot(e2[0] - x, e2[1] - z) < short - 0.3) return plain;
    }
    return pts;
  }
}); // (her sister comes and goes outside the picture, round things: sister.js)
/* her unicorn's mama: the grown unicorn (Oscar, 2026-11-28). She is nowhere until she comes down to the top of the castle's
   tower; then she is with them at the feast and flies them home. A set or the ending moves her; nothing else does */
const mama = fig('mama', 'grown');
mama.g.visible = false;
mama.thing = false;
tapTarget(
  mama.g,
  () => {
    if (mama.onTap) mama.onTap();
    else {
      mama.hopV = 2.2;
      sfx.neigh();
    }
  },
  baseTaps,
  baseSpots
);
function stepSister(dt) {
  sisterTick(zus, set && set.name, dt); // (a moment that asked her out to play: sister.js)
  if (zus.out) {
    zus.g.visible = true;
    zus.asleep = !!zus.dozing;
    if (zus.poseName === 'bedL' || zus.poseName === 'bedR') {
      zus.poseName = null;
      zus.lift = 0;
      zus.lean = 0;
      zus.floatY = undefined;
    } // (out of bed: not in her bed's pose)
    if (!zus.dozing && !playing) {
      zus.lean = 0;
      zus.floatY = undefined;
      if (zus.lift > 0 && !zus.poseName) zus.lift = 0;
    }
    zus.owner?.stepSister?.(dt); // Apply a moving seat before drawing her, even when the player is free.
    return;
  } // (out of bed: upright, not still lying as in bed)   // (out with her: awake, unless she has dozed off at the feast)   // out playing (the seesaw)
  const home = sets.find(q => q.name === 'huis' && q.beds);
  zus.g.visible = !!home;
  if (!home) return;
  const b = home.beds[zus.kid];
  zus.x = b[0];
  zus.z = b[1];
  zus.floatY = zus.y = home.bedY || 0;
  zus.lift = home.lie;
  zus.lean = b[2];
  zus.poseName = b[2] > 0 ? 'bedL' : 'bedR';
  zus.view = 'front';
  zus.asleep = true;
}
/* her mermaid tail's fin, out at sea: it flicks up out of the water behind her now and then, a kick of her tail */
const fin = makeFigure('staartvin', TAILFIN);
fin.thing = true;
fin.g.visible = false;
let finT = 0;
function stepFin(dt) {
  const fl = gear.tail && girl.swimming && !playing ? floorAt(girl.x, girl.z, girl) : null;
  fin.g.visible = !!(fl && fl.sea);
  if (!fin.g.visible) {
    finT = 0;
    return;
  }
  const was = finT % 2.2;
  finT += dt;
  const ph = finT % 2.2,
    up = ph < 0.9 ? Math.sin((ph / 0.9) * Math.PI) : 0,
    back = -(girl.face || 1);
  fin.x = girl.x + back * 0.62;
  fin.z = girl.z - 0.04;
  fin.floatY = fin.y = SEA_H - 0.6 + up * 0.7;
  fin.face = girl.face || 1;
  fin.setFrame(ph < 0.45 ? 0 : 1);
  if (ph >= 0.75 && was < 0.75) {
    sfx.splash();
    rains.drops(fin.x, SEA_H, fin.z + 0.1, 8, 2.6, 0, 0, 0.8);
  }
}
/* the mask and snorkel she wears while she swims and dives: drawn on her head itself (kids.js, goggles), so they go with it
   however she lies or turns */
let bubble = 0,
  maskT = 0;
function stepMask(dt) {
  const diving = !!(playing && playing.mask); // (the dive under the pier: a toy that wants her mask on, set-duik.js)
  const fl = girl.swimming ? floorAt(girl.x, girl.z, girl) || {} : {};
  // (not before she has swum there for a moment: on the edge of a bathing place it flashed on for one picture)
  maskT = girl.swimming && gear.snorkel && !playing && !fl.open && !fl.sea ? maskT + dt : 0;
  const on = diving || maskT > 0.15; // (no mask out at sea either: her mermaid tail is how she swims there)
  // (`maskUp`, 0.5 to 0: she is pulling it down over her head, in a few held steps)
  girl.masked = on ? Math.ceil(((diving && playing.maskUp) || 0) * 8) * 11 : null;
  if (!on || diving) return; // (no mask in a bathing place, nor before she has found it)
  bubble -= dt;
  if (bubble <= 0 && girl.walking) {
    bubble = 0.55;
    const top = girl.point(kidPoints(girl.kid, girl.view, girl.poseOf(girl.frame), girl.frame).top);
    confetti(top.x, top.y - 0.45, top.z + 0.1, ['#f6efe2', '#cfeaf0'], 2, undefined, 0.9, true);
  }
}
/** things to wear by their stall ids, sorted into their slots */
const wearOf = ids => {
  const o = {};
  for (const id of ids) for (const [slot, list] of Object.entries(WEAR)) if (list.includes(id)) o[slot] = id;
  return o;
};
if (ASK.get('wear')) girl.redress(wearOf(ASK.get('wear').split(',')));

/* the balloon she holds is its own little card on a thread tied to her hand: it floats above her, trails a little behind when she walks and sways */
const balloon = (() => {
  const t = new THREE.CanvasTexture(cutout(BALLOON.w, BALLOON.h, drawBalloon, PAPER, 1.25));
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  const Hb = BALLOON.size,
    Wb = (Hb * BALLOON.w) / BALLOON.h;
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(Wb, Hb),
    new THREE.MeshStandardMaterial({
      map: t,
      alphaTest: 0.5,
      side: THREE.DoubleSide,
      roughness: 0.85,
      bumpMap: paperBump,
      bumpScale: 0.6
    })
  );
  m.castShadow = true;
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5 });
  const thread = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]),
    new THREE.LineBasicMaterial({ color: '#6f625c' })
  );
  thread.frustumCulled = false;
  const g = new THREE.Group();
  g.userData.live = true;
  g.add(m, thread);
  g.visible = false;
  scene.add(g);
  return { g, m, thread, pos: new THREE.Vector3(), knot: (0.5 - BALLOON.knot[1] / BALLOON.h) * Hb, on: false };
})();
function stepBalloon(dt) {
  const on = girl.wear.hand === 'ballon';
  balloon.g.visible = on;
  if (!on) {
    balloon.on = false;
    return;
  }
  girl.g.updateMatrixWorld(true);
  const hand = girl.point(kidPoints(girl.kid, girl.view, girl.poseOf(girl.frame), girl.frame).hand);
  // it floats out to the side her hand is on, so it never hangs in front of her face
  const want = hand.clone();
  want.x += (hand.x - girl.x) * 0.9 + Math.sin(time * 1.3) * 0.06;
  want.y += 0.98 + Math.sin(time * 1.9) * 0.03;
  const real = v => isFinite(v.x + v.y + v.z);
  if (!real(want)) return; // never let a bad frame in: the balloon eases from where it was, so one bad spot would stay for good
  if (!balloon.on || !real(balloon.pos)) {
    balloon.pos.copy(want);
    balloon.on = true;
  } else balloon.pos.lerp(want, Math.min(1, dt * 3.2));
  balloon.m.position.copy(balloon.pos);
  balloon.m.rotation.y = girl.g.rotation.y;
  balloon.m.rotation.z = (hand.x - balloon.pos.x) * 0.7;
  const knot = balloon.pos.clone();
  knot.y += balloon.knot;
  const mid = hand.clone().lerp(knot, 0.5);
  mid.x += (hand.x - knot.x) * 0.25;
  const pa = balloon.thread.geometry.attributes.position;
  [hand, mid, knot].forEach((v, i) => pa.setXYZ(i, v.x, v.y, v.z));
  pa.needsUpdate = true; // written in place: no new buffer every frame
}

/* ---------------- paper confetti ---------------- */
const bits = [];
const bitGeo = new THREE.PlaneGeometry(0.09, 0.09);
/** bits of paper thrown up from a spot. `float`: they hardly fall and drift off sideways (dandelion seeds) */
function confetti(x, y, z, cols, n = 10, shape = bitGeo, up = 2.2, float = false) {
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(shape, paper(cols[i % cols.length], { side: THREE.DoubleSide }));
    m.position.set(x, y, z);
    m.castShadow = true;
    scene.add(m);
    const a = Math.random() * Math.PI * 2,
      s = 0.8 + Math.random() * 1.2;
    bits.push(
      float
        ? {
            m,
            vx: 0.9 + Math.random() * 1.1,
            vz: (Math.random() - 0.5) * 0.8,
            vy: up * (0.4 + Math.random() * 0.6),
            g: 0.5,
            spin: (Math.random() - 0.5) * 5,
            life: 2.6 + Math.random() * 1.6
          }
        : {
            m,
            vx: Math.cos(a) * s,
            vz: Math.sin(a) * s * 0.6,
            vy: up + Math.random() * 1.5,
            spin: (Math.random() - 0.5) * 12,
            life: 1.1 + Math.random() * 0.5
          }
    );
  }
}
// the very first confetti would make the graphics chip build its program while she watches: draw one bit out of sight at the start
{
  const m = new THREE.Mesh(bitGeo, paper('#ffffff', { side: THREE.DoubleSide }));
  m.castShadow = true;
  m.frustumCulled = false;
  m.position.set(0, -30, 0);
  scene.add(m);
  setTimeout(() => scene.remove(m), 2000);
}
const starGeo = (() => {
  const s = new THREE.Shape(sunPts(0.08, 5).map(([x, y]) => new THREE.Vector2(x, y)));
  return new THREE.ShapeGeometry(s);
})();
/** a little paper heart, for confetti (mama and her baby on the tower) */
const heartGeo = (() => {
  const h = new THREE.Shape(),
    k = 0.09;
  h.moveTo(0, -k);
  h.bezierCurveTo(-k * 1.4, -k * 0.2, -k * 1.1, k * 1.1, 0, k * 0.45);
  h.bezierCurveTo(k * 1.1, k * 1.1, k * 1.4, -k * 0.2, 0, -k);
  return new THREE.ShapeGeometry(h);
})();

/* ---------------- sound: a few soft synth notes ---------------- */
let ac = null;
const villageVoices = villageAudio(
  () => ac,
  () => set?.name === 'dorp'
);
// the sound is set up on her first touch (that takes a tenth of a second here: in the middle of play it was a hitch)
for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, () => audio(), { once: true, capture: true });
// (an iPhone starts sound only when a finger comes up, and lets it lie after the lock screen or a call)
for (const ev of ['pointerup', 'touchend', 'click']) addEventListener(ev, () => ac && rouse(ac), { capture: true, passive: true });
function audio() {
  if (!ac) {
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      loadRecordings(ac);
      loadIslandSounds(ac, set?.name);
    } catch {}
  }
  if (ac) rouse(ac);
  if (ac && !wash && typeof startWash === 'function') setTimeout(startWash, 0);
  return ac;
}
function tone(freq, dur, type = 'sine', vol = 0.12, slide = 0, vib = 0) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime,
    o = a.createOscillator(),
    g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, t + dur);
  if (vib) {
    const l = a.createOscillator(),
      lg = a.createGain();
    l.frequency.value = vib;
    lg.gain.value = freq * 0.06;
    l.connect(lg);
    lg.connect(o.frequency);
    l.start(t);
    l.stop(t + dur);
  }
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g);
  g.connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
}
/** one soft note: `at` seconds from now, `len` long, through a low-pass at `cut`; `rise` is how slowly it starts */
function voice(freq, at, len, type, vol, cut, rise = 0.02, vib = 0, out = null) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + 0.03 + at,
    o = a.createOscillator(),
    g = a.createGain(),
    lp = a.createBiquadFilter();
  o.type = type;
  o.frequency.value = freq;
  lp.type = 'lowpass';
  lp.frequency.value = cut;
  if (vib) {
    const l = a.createOscillator(),
      lg = a.createGain();
    l.frequency.value = vib;
    lg.gain.value = freq * 0.006;
    l.connect(lg);
    lg.connect(o.frequency);
    l.start(t);
    l.stop(t + len + 0.1);
  }
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + rise);
  g.gain.exponentialRampToValueAtTime(0.0008, t + len);
  o.connect(lp);
  lp.connect(g);
  g.connect(out || a.destination);
  o.start(t);
  o.stop(t + len + 0.05);
}
/* ---------------- songs: tunes everybody knows (Oscar: "the musicians should play real songs familiar to anyone"), all old
   and free: a note name and octave, and how many beats (C4:2). Played by an instrument of the stage's own soft voices */
const SONGS = {
  twinkle: {
    beat: 0.42,
    notes:
      'C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2 G4 G4 F4 F4 E4 E4 D4:2 G4 G4 F4 F4 E4 E4 D4:2 C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2'
  },
  jacques: {
    beat: 0.38,
    notes:
      'C4 D4 E4 C4 C4 D4 E4 C4 E4 F4 G4:2 E4 F4 G4:2 G4:.5 A4:.5 G4:.5 F4:.5 E4 C4 G4:.5 A4:.5 G4:.5 F4:.5 E4 C4 C4 G3 C4:2 C4 G3 C4:2'
  },
  ode: {
    beat: 0.4,
    notes: 'E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4:1.5 D4:.5 D4:2 E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4:1.5 C4:.5 C4:2'
  },
  oldmac: { beat: 0.36, notes: 'G4 G4 G4 D4 E4 E4 D4:2 B4 B4 A4 A4 G4:3 D4 G4 G4 G4 D4 E4 E4 D4:2 B4 B4 A4 A4 G4:3' },
  dans: {
    beat: 0.2,
    notes:
      'C5 E5 G5 E5 C5 E5 G5:2 A5 G5 E5 C5 D5:2 G4:2 C5 E5 G5 E5 C5 E5 G5:2 A5 B5 C6 A5 G5:2 C5:2 F5 F5 A5 F5 E5 E5 G5 E5 D5 D5 F5 D5 C5:2 G4:2 C5 E5 G5 E5 F5 A5 C6 A5 G5 E5 D5 G4 C5:4'
  }, // (our own happy dance tune: dance mode at the castle's feast)
  fanfare: { beat: 0.3, notes: 'G4:.5 C5:.5 E5:.5 G5:1.5 E5:.5 G5:2.5' },
  elise: {
    beat: 0.26,
    notes:
      'E5 D#5 E5 D#5 E5 B4 D5 C5 A4:2 C4 E4 A4 B4:2 E4 G#4 B4 C5:2 E4 E5 D#5 E5 D#5 E5 B4 D5 C5 A4:2 C4 E4 A4 B4:2 E4 C5 B4 A4:3'
  },
  birthday: {
    beat: 0.36,
    notes:
      'G4:.75 G4:.25 A4 G4 C5 B4:2 G4:.75 G4:.25 A4 G4 D5 C5:2 G4:.75 G4:.25 G5 E5 C5 B4 A4:2 F5:.75 F5:.25 E5 C5 D5 C5:3'
  }
};
const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 },
  noteHz = n => {
    const m = /^([A-G])(#?)(\d)$/.exec(n);
    return 440 * Math.pow(2, (NOTE[m[1]] + (m[2] ? 1 : 0) + (+m[3] + 1) * 12 - 69) / 12);
  };
/** how each instrument sounds one note (`f`, at `at` seconds from now, `len` long), into `out` */
const PLAY = {
  harp: (f, at, len, out) => {
    voice(f, at, Math.max(1.4, len * 2), 'sine', 0.055, 2400, 0.006, 0, out);
    voice(f * 2, at, 0.9, 'sine', 0.016, 3000, 0.006, 0, out);
  },
  flute: (f, at, len, out) => voice(f * 2, at, len * 0.96 + 0.05, 'sine', 0.045, 3000, 0.06, 5, out),
  trumpet: (f, at, len, out) => {
    voice(f, at, len * 0.92, 'sawtooth', 0.026, 1500, 0.035, 0, out);
    voice(f / 2, at, len * 0.92, 'square', 0.006, 700, 0.035, 0, out);
  },
  guitar: (f, at, len, out) => {
    voice(f, at, Math.max(1.1, len * 1.7), 'triangle', 0.055, 1900, 0.005, 0, out);
    voice(f / 2, at, Math.max(0.8, len), 'triangle', 0.018, 900, 0.005, 0, out);
  },
  musicbox: (f, at, len, out) => {
    voice(f * 2, at, Math.max(1.2, len * 2.5), 'sine', 0.045, 4000, 0.004, 0, out);
    voice(f * 4, at, 0.5, 'sine', 0.012, 5000, 0.004, 0, out);
  },
  accordion: (f, at, len, out) => {
    voice(f, at, len * 0.96 + 0.05, 'sawtooth', 0.018, 1200, 0.05, 4, out);
    voice(f * 1.005, at, len * 0.96 + 0.05, 'square', 0.01, 900, 0.05, 0, out);
  },
};
/** play a song on an instrument; gives back how long it lasts and a way to stop it (it fades out, in `fade` seconds).
 *  `speed`: 2 is twice as fast; `from`: it begins at the first note from that moment on, in the song's own time (seconds at
 *  speed 1): so a song can go on faster from where it is (the accordion man, folk.js) */
function playSong(name, inst, vol = 1, speed = 1, from = 0) {
  const a = audio(),
    S = typeof name === 'string' ? SONGS[name] : name;
  if (!a || !S) return { dur: (6 - Math.min(6, from)) / speed, stop() {} };
  const bus = a.createGain();
  bus.gain.value = vol;
  bus.connect(a.destination);
  let at = 0;
  for (const tok of S.notes.split(' ')) {
    const [n, b] = tok.split(':'),
      len = (b ? +b : 1) * S.beat;
    if (at >= from - 0.01) PLAY[inst](noteHz(n), (at - from) / speed, len / speed, bus);
    at += len;
  }
  return {
    dur: (at - from) / speed,
    stop(fade = 0.35) {
      const t = a.currentTime;
      bus.gain.cancelScheduledValues(t);
      bus.gain.setValueAtTime(bus.gain.value, t);
      bus.gain.linearRampToValueAtTime(0, t + fade);
      setTimeout(() => bus.disconnect(), fade * 1000 + 250);
    }
  };
}
function noise(dur, vol = 0.08, hp = 1200, type = 'highpass') {
  const a = audio();
  if (!a) return;
  const t = a.currentTime,
    b = a.createBuffer(1, a.sampleRate * dur, a.sampleRate),
    d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = a.createBufferSource(),
    f = a.createBiquadFilter(),
    g = a.createGain();
  s.buffer = b;
  f.type = type;
  f.frequency.value = hp;
  g.gain.value = vol;
  s.connect(f);
  f.connect(g);
  g.connect(a.destination);
  s.start(t);
}
/** paper worked by hand, `dur` seconds of it: a hiss through a narrow band round `hz`, as loud at every moment as `shape(k)` says (0 .. 1 of the way);
 *  `grain`: how much of it is loose crackles, 0 all hiss, 1 all crackles */
function handwork(dur, vol, hz, shape, grain = 0) {
  const a = audio();
  if (!a) return;
  const b = a.createBuffer(1, Math.ceil(a.sampleRate * dur), a.sampleRate),
    d = b.getChannelData(0);
  let left = 0;
  for (let i = 0; i < d.length; i++) {
    if (Math.random() < 90 / a.sampleRate) left = 1;
    left *= 1 - 700 / a.sampleRate;
    d[i] = (Math.random() * 2 - 1) * shape(i / d.length) * (1 - grain + grain * left * 1.6);
  }
  const s = a.createBufferSource(),
    f = a.createBiquadFilter(),
    g = a.createGain();
  s.buffer = b;
  f.type = 'bandpass';
  f.frequency.value = hz;
  f.Q.value = 0.8;
  g.gain.value = vol;
  s.connect(f);
  f.connect(g);
  g.connect(a.destination);
  s.start();
}
let blending = null;
const sfx = {
  /** scissors through wrapping paper (fair-fairy.js): the blades slide along it for `dur` seconds, and close with a snick */
  snip(dur = 0.38, v = 1) {
    handwork(dur, 0.2 * v, 3600, k => 0.25 + 0.75 * k, 0.45);
    setTimeout(() => {
      handwork(0.05, 0.22 * v, 5200, k => 1 - k);
      tone(2900, 0.05, 'triangle', 0.02 * v, 0.8);
    }, dur * 1000);
  },
  /** paper folded over: it crackles as it bends, and then a thumb runs along the crease */
  fold(v = 1) {
    handwork(0.42, 0.34 * v, 2300, k => Math.sin(k * Math.PI), 0.95);
    setTimeout(() => handwork(0.26, 0.15 * v, 1700, k => Math.sin(k * Math.PI) ** 0.7, 0.15), 430);
  },
  bleat() {
    tone(330, 0.55, 'sawtooth', 0.05, 0.92, 7);
    tone(495, 0.5, 'triangle', 0.04, 0.9, 7);
  },
  quack() {
    tone(520, 0.12, 'square', 0.05, 0.6);
    setTimeout(() => tone(500, 0.14, 'square', 0.05, 0.55), 150);
  },
  splash(v = 1) {
    noise(0.35, 0.09 * v, 900);
  },
  rustle(v = 1) {
    noise(0.4, 0.06 * v, 2400);
  },
  // a round bale rolling over (farmbits.js): a soft low bump of straw, then its dry rustle. No notes in it
  baleRoll(v = 1) {
    noise(0.3, 0.14 * v, 320, 'lowpass');
    noise(0.45, 0.04 * v, 2400);
  },
  // the push mower (mower.js): one clack of its reel; through long grass a crisp snip over it
  mower(cuts) {
    noise(0.07, 0.05, 700, 'bandpass');
    if (cuts) noise(0.13, 0.035, 3400);
  },
  door(open) {
    tone(open ? 220 : 180, 0.12, 'triangle', 0.1, open ? 1.3 : 0.7);
    noise(0.08, 0.05, 3000);
  },
  neigh(p = 1, v = 1) {
    tone(660 * p, 0.4, 'triangle', 0.06 * v, 1.25, 9);
    setTimeout(() => tone(880 * p, 0.3, 'sine', 0.05 * v), 120);
  },
  hop() {
    tone(440, 0.1, 'sine', 0.07, 1.6);
  },
  // (cavewall.js: a lump of earth over rock, and the little voice of a drawing that gets up)
  scratch() {
    handwork(0.12, 0.07, 2100, k => 1 - k, 0.6);
  },
  drawn(low, n = 1) {
    for (let i = 0; i < n; i++) setTimeout(() => tone(low * (i ? 1.25 : 1), 0.14, 'triangle', 0.07, i ? 1.7 : 1.35), i * 130);
  },
  // (carebits.js: one long stroke of a brush down a coat)
  brush() {
    handwork(0.6, 0.16, 2100, k => Math.sin(k * Math.PI) ** 0.8, 0.7);
  },
  swish(v = 2) {
    noise(0.22, Math.min(0.07, 0.02 * v), 1800);
  },
  // (walkfx.js: a soap bubble popping, a marshmallow tile pressed down, a puffball's cloud)
  pop() {
    tone(1100 + Math.random() * 300, 0.05, 'sine', 0.06, 1.9);
  },
  squeak() {
    tone(620 + Math.random() * 120, 0.16, 'sine', 0.05, 1.5, 6);
  },
  puff() {
    noise(0.3, 0.05, 500);
  },
  whoosh() {
    noise(0.5, 0.08, 700);
    tone(300, 0.45, 'sine', 0.04, 2.2);
  },
  // (the bouncy ball on the ground, hopball.js)
  rubber(v = 1) {
    tone(130 + 50 * v, 0.13, 'sine', 0.1 * v, 1.5);
    noise(0.05, 0.03 * v, 500);
  },
  boing() {
    tone(260, 0.22, 'sine', 0.09, 2.1);
  },
  // (foldcake.js: the paper cake shooting up, and sinking back with a sigh)
  fwoop(k = 1) {
    noise(0.4, 0.09, 700);
    tone(170 * k, 0.38, 'sine', 0.09, 3.2);
  },
  sigh() {
    tone(420, 0.9, 'sine', 0.035, 0.45);
    noise(0.8, 0.03, 900);
  },
  thud(v = 1) {
    tone(120, 0.12, 'sine', 0.12 * v, 0.6);
    noise(0.08, 0.05 * v, 400);
  },
  rumble(v = 1) {
    tone(46, 0.9, 'sine', 0.16 * v, 0.8, 5);
    tone(70, 0.7, 'triangle', 0.05 * v, 0.75);
    noise(0.8, 0.05 * v, 60);
  }, // the sea rumbling (voyage.js: the band)
  cluck() {
    tone(520, 0.07, 'square', 0.05, 0.8);
    setTimeout(() => tone(640, 0.1, 'square', 0.05, 0.7), 110);
  },
  peep() {
    tone(1500, 0.08, 'sine', 0.06, 1.2);
  },
  meow() {
    tone(760, 0.35, 'triangle', 0.045, 0.7, 6);
  },
  moo() {
    tone(150, 0.9, 'sawtooth', 0.045, 0.85, 5);
    tone(300, 0.7, 'sine', 0.02, 0.85);
  },
  /** the donkey: up and in, then down and out, twice (donkey.js) */
  heehaw() {
    [0, 520].forEach(d => {
      setTimeout(() => tone(400, 0.2, 'sawtooth', 0.035, 1.5, 6), d);
      setTimeout(() => tone(300, 0.27, 'sawtooth', 0.05, 0.62, 9), d + 220);
    });
  },
  /** and its foal, higher, and it cracks */
  heehee() {
    tone(720, 0.13, 'triangle', 0.06, 1.5, 6);
    setTimeout(() => tone(620, 0.2, 'sawtooth', 0.03, 0.66, 12), 150);
  },
  bleat() {
    tone(560, 0.45, 'triangle', 0.05, 0.92, 14);
  },
  oink() {
    tone(180, 0.16, 'sawtooth', 0.06, 0.8, 30);
    setTimeout(() => tone(200, 0.14, 'sawtooth', 0.05, 0.8, 30), 220);
  },
  hoot() {
    tone(330, 0.3, 'sine', 0.08, 0.95);
    setTimeout(() => tone(290, 0.45, 'sine', 0.08, 0.9), 380);
  },
  bark() {
    tone(420, 0.09, 'square', 0.06, 0.7);
    tone(210, 0.1, 'sawtooth', 0.04, 0.8);
  },
  // the dog sings along: "aroo-oo" (dog.js)
  howl(v = 1) {
    voice(330, 0, 0.35, 'triangle', 0.05 * v, 1500, 0.1, 0);
    voice(440, 0.22, 1.15, 'triangle', 0.06 * v, 1500, 0.12, 5);
    voice(392, 1.2, 0.5, 'triangle', 0.035 * v, 1300, 0.1, 5);
  },
  // the accordion out of breath: a long sagging wheeze (folk.js)
  wheeze() {
    tone(392, 1.5, 'sawtooth', 0.035, 0.28, 7);
    tone(311, 1.6, 'square', 0.014, 0.3, 5);
    noise(1.3, 0.035, 900);
  },
  // a knock on a tin bucket (sandkids.js)
  bonk(v = 1, p = 1) {
    tone(310 * p, 0.42, 'sine', 0.1 * v, 0.86);
    tone(742 * p, 0.3, 'triangle', 0.045 * v, 0.95);
    noise(0.04, 0.05 * v, 1500);
  },
  // a stiff little step of a robot
  bleep(v = 1) {
    tone(520, 0.07, 'square', 0.022 * v, 1.0);
    setTimeout(() => tone(390, 0.07, 'square', 0.022 * v, 1.0), 90);
  },
  // the raccoon's soft purring chatter (brookplay.js)
  churr() {
    [0, 1, 2, 3, 4].forEach(i => setTimeout(() => tone(500 + i * 45, 0.07, 'triangle', 0.055, 1.25), i * 65));
  },
  yip(v = 1) {
    tone(700, 0.12, 'triangle', 0.07 * v, 1.5);
  },
  burp() {
    tone(150, 0.6, 'square', 0.05, 0.55, 16);
    noise(0.35, 0.03, 500);
  },
  // "uh-uh": no, thank you (likes.js)
  nope() {
    tone(380, 0.16, 'triangle', 0.07, 0.95);
    setTimeout(() => tone(300, 0.26, 'triangle', 0.07, 0.85), 200);
  },
  // a sniff, sniff before a sneeze
  sniff() {
    [0, 160].forEach(d => setTimeout(() => noise(0.08, 0.03, 2600), d));
  },
  // "ah-choo!"
  sneeze() {
    tone(520, 0.22, 'sine', 0.05, 1.5);
    setTimeout(() => noise(0.22, 0.08, 1800), 230);
  },
  munch() {
    [0, 110, 220].forEach(d => setTimeout(() => noise(0.06, 0.06, 1500), d));
  },
  // a little nibble (likes.js: rabbits, squirrels)
  nibble() {
    noise(0.035, 0.045, 2800);
  },
  // "mm-mm!" (likes.js: somebody liked what they ate)
  yum() {
    tone(392, 0.18, 'sine', 0.06, 1.06);
    setTimeout(() => tone(523, 0.3, 'sine', 0.06, 1.04), 200);
  },
  // a lick at a lolly
  lick() {
    tone(900, 0.1, 'sine', 0.035, 1.5);
    noise(0.05, 0.025, 3200);
  },
  // gulp: swallowed whole
  gulp() {
    tone(240, 0.12, 'sine', 0.08, 0.5);
    setTimeout(() => tone(170, 0.16, 'sine', 0.07, 0.6), 140);
  },
  // ptoo: spat out
  ptoo() {
    noise(0.07, 0.06, 2200);
    tone(620, 0.14, 'sine', 0.05, 0.55);
  },
  flutter() {
    [0, 70, 140, 210].forEach(d => setTimeout(() => noise(0.05, 0.035, 3200), d));
  },
  gust() {
    noise(1.6, 0.028, 500);
    tone(240, 1.4, 'sine', 0.01, 1.8);
  },
  note(f) {
    tone(f, 1.7, 'sine', 0.07);
    tone(f * 2, 1.1, 'sine', 0.018);
  },
  /** "hmm-mm": somebody thinking, with her mouth shut (bubble.js, a pondering cloud). `p` her pitch: 1 the witch, higher a girl */
  hum(p = 1) {
    voice(150 * p, 0, 0.5, 'sawtooth', 0.05, 520 * p, 0.12, 4);
    voice(170 * p, 0.42, 0.75, 'sawtooth', 0.05, 520 * p, 0.1, 4);
  },
  /** a whole song: { dur, stop() } (folk.js: the musicians) */
  song: (name, inst, speed = 1, from = 0) => playSong(name, inst, 1, speed, from),
  /** a few notes of our own ('C4 D4 E4:2', as the songs are written), `beat` seconds a beat, `vol` softer under 1: the
   *  forest's harp with strings missing, its bells (boswake.js). { dur, stop() } */
  tune: (notes, inst = 'harp', beat = 0.38, vol = 1) => playSong({ notes, beat }, inst, vol),
  whirr() {
    noise(0.7, 0.035, 2600);
    tone(1200, 0.5, 'triangle', 0.012, 0.7, 22);
  },
  /** the blender at the beach bar (beach-drinks.js): a soft low hum that climbs a little, from `go` until not */
  blender(go) {
    if (blending) {
      const [all, g] = blending,
        t = ac.currentTime;
      blending = null;
      g.gain.cancelScheduledValues(t);
      g.gain.setTargetAtTime(0, t, 0.06);
      for (const q of all) (q.frequency.setTargetAtTime(60, t, 0.1), q.stop(t + 0.5));
    }
    const a = go && audio();
    if (!a) return;
    const t = a.currentTime,
      g = a.createGain(),
      f = a.createBiquadFilter(),
      all = [98, 147.5].map(h => {
        const q = a.createOscillator();
        q.type = 'sawtooth';
        q.frequency.setValueAtTime(h * 0.6, t);
        q.frequency.exponentialRampToValueAtTime(h, t + 0.25);
        q.frequency.linearRampToValueAtTime(h * 1.35, t + 6);
        q.connect(f);
        q.start(t);
        return q;
      });
    f.type = 'lowpass';
    f.frequency.value = 620;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.05, t + 0.12);
    f.connect(g);
    g.connect(a.destination);
    blending = [all, g];
  },
  click() {
    tone(900, 0.04, 'square', 0.04, 0.7);
  },
  /** the camera's shutter: a soft snick, open and shut (camera.js) */
  shutter() {
    noise(0.05, 0.12, 2500);
    tone(1400, 0.03, 'square', 0.035, 0.6);
    setTimeout(() => {
      noise(0.07, 0.09, 1800);
      tone(1000, 0.04, 'square', 0.03, 0.7);
    }, 90);
  },
  /** a little kettle that boils (mudkitchen.js) */
  kettle() {
    tone(880, 1.3, 'sine', 0.03, 1.45, 9);
    noise(1.2, 0.02, 3200);
  },
  /** a slide whistle, high to low: something falling, as in an old cartoon (mamafly.js) */
  whistle(d = 1.0) {
    tone(1700, d, 'sine', 0.05, 0.22, 6);
  },
  /* the deep sea (set-diepzee.js): the submarine's ping and its echo, the whale's song, a bubble */
  sonar(f = 1480) {
    tone(f, 1.1, 'sine', 0.06, 0.98);
    setTimeout(() => tone(f, 0.9, 'sine', 0.018, 0.98), 420);
  },
  whale(f = 196) {
    tone(f, 1.5, 'sine', 0.08, 1.18, 4);
    tone(f * 1.5, 1.2, 'triangle', 0.012, 1.12, 4);
  },
  blub() {
    tone(260, 0.14, 'sine', 0.06, 2.4);
    setTimeout(() => tone(340, 0.1, 'sine', 0.04, 2.2), 110);
  },
  /* the meadow's sleeping giant (giant.js): a slow soft snore, a big sneeze, a giggle in his sleep */
  snore() {
    tone(90, 1.1, 'sawtooth', 0.025, 1.15, 4);
    noise(1.0, 0.02, 300);
  },
  sneeze() {
    tone(520, 0.25, 'triangle', 0.05, 1.4);
    setTimeout(() => {
      noise(0.45, 0.12, 2200);
      tone(300, 0.4, 'sawtooth', 0.05, 0.45);
    }, 260);
  },
  giggle() {
    [0, 90, 180].forEach((d, i) => setTimeout(() => tone(330 + i * 60, 0.1, 'triangle', 0.05, 1.3), d));
  },
  /* Captain Ko's ship on the beach (captain.js): his foghorn, his laugh, his cannon */
  foghorn() {
    tone(110, 1.4, 'sawtooth', 0.05, 0.98, 3);
    tone(165, 1.3, 'square', 0.02, 0.98, 3);
  },
  hoho() {
    tone(196, 0.22, 'triangle', 0.06, 0.9, 6);
    setTimeout(() => tone(175, 0.32, 'triangle', 0.06, 0.85, 6), 260);
  },
  boom() {
    tone(60, 0.6, 'sine', 0.18, 0.5);
    noise(0.5, 0.12, 500);
    setTimeout(() => noise(0.6, 0.04, 3000), 120);
  },
  squawk() {
    tone(880, 0.14, 'square', 0.035, 1.35);
    setTimeout(() => tone(700, 0.16, 'square', 0.03, 0.75), 130);
  },
  /** somebody says hello: two soft voiced notes */
  hello(v = 1) {
    tone(294, 0.26, 'triangle', 0.045 * v, 1.18, 5);
    setTimeout(() => tone(370, 0.36, 'triangle', 0.045 * v, 0.92, 5), 190);
  },
  /** the accordion: a few long, soft, breathing notes out of the island's own chord (never plucked: every note swells and fades) */
  squeeze() {
    const a = audio();
    if (!a) return;
    const ch = CHORDS[tune.chord] || CHORDS[0],
      t0 = a.currentTime + 0.05,
      lp = a.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1400;
    lp.connect(a.destination);
    [2, 3, 1, 2, 3].forEach((n, i) => {
      const f = ch[n] * 2,
        t = t0 + i * 0.95,
        g = a.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.04, t + 0.25);
      g.gain.setValueAtTime(0.04, t + 0.8);
      g.gain.linearRampToValueAtTime(0, t + 1.4);
      g.connect(lp);
      for (const [type, det, v] of [
        ['sawtooth', -6, 0.5],
        ['square', 7, 0.22]
      ]) {
        const o = a.createOscillator(),
          og = a.createGain();
        o.type = type;
        o.frequency.value = f;
        o.detune.value = det;
        og.gain.value = v;
        o.connect(og);
        og.connect(g);
        o.start(t);
        o.stop(t + 1.45);
      }
    });
  },
  /* The other musicians. Like the accordion, each plays out of the island's own chord of the moment, softly, and only
     when asked. `voice` plays one note with a soft start and a long fade through a low-pass, so nothing is a sharp chime. */
  strum() {
    const ch = CHORDS[tune.chord] || CHORDS[0];
    [0, 1.5, 3.0].forEach((at, k) =>
      ch.forEach((f, i) =>
        voice(f * (i < 2 ? 2 : 1), at + (k % 2 ? 3 - i : i) * 0.045, 1.7, 'triangle', 0.03, 1300, 0.012)
      )
    );
  },
  harp() {
    const ch = CHORDS[tune.chord] || CHORDS[0],
      run = [
        ch[0],
        ch[1],
        ch[2],
        ch[3],
        ch[0] * 2,
        ch[1] * 2,
        ch[2] * 2,
        ch[3] * 2,
        ch[2] * 2,
        ch[0] * 2,
        ch[3],
        ch[1]
      ];
    run.forEach((f, i) => voice(f * 2, i * 0.34, 2.6, 'sine', 0.034, 2400, 0.01));
  },
  flute() {
    const ch = CHORDS[tune.chord] || CHORDS[0];
    [2, 3, 2, 1, 3].forEach((n, i) => voice(ch[n] * 4, i * 0.95, 1.25, 'sine', 0.04, 3000, 0.16, 5));
  },
  /* the hospital's scanner (set-mri.js): its slow knock, and the fast buzz of a scan coming in (soft: Oscar's ears) */
  knock() {
    tone(150, 0.09, 'square', 0.022, 0.8);
    noise(0.05, 0.02, 500);
  },
  buzz() {
    tone(880, 0.05, 'square', 0.009, 1);
  },
  /* the hospital island (hospitaltoys.js): a heartbeat in the stethoscope (p: higher and quicker for a unicorn), the
     ambulance's two notes, the scale's spring */
  heart(p = 1) {
    tone(120 * p, 0.12, 'triangle', 0.16, 0.6);
    tone(240 * p, 0.07, 'sine', 0.05, 0.6);
    setTimeout(() => {
      tone(105 * p, 0.14, 'triangle', 0.12, 0.6);
      tone(210 * p, 0.08, 'sine', 0.04, 0.6);
    }, 170 / p);
  },
  siren(hi) {
    tone(hi ? 660 : 495, 0.46, 'triangle', 0.035, 1);
    tone(hi ? 1320 : 990, 0.46, 'sine', 0.008, 1);
  },
  /* the traffic island (set-verkeer.js): a toy car's horn, a bicycle's bell, the lights' tick, the level crossing's bell */
  beep(p = 1) {
    tone(523 * p, 0.12, 'square', 0.03, 0.99);
    tone(659 * p, 0.12, 'triangle', 0.025, 0.99);
    setTimeout(() => {
      tone(523 * p, 0.2, 'square', 0.03, 0.98);
      tone(659 * p, 0.2, 'triangle', 0.025, 0.98);
    }, 170);
  },
  bell() {
    [0, 150].forEach(at =>
      setTimeout(() => {
        tone(2093, 0.55, 'triangle', 0.04, 0.997);
        tone(3136, 0.35, 'sine', 0.018);
      }, at)
    );
  },
  tick() {
    tone(1500, 0.03, 'square', 0.015, 0.8);
  },
  ding() {
    tone(1175, 0.35, 'triangle', 0.035, 0.995);
    tone(1760, 0.2, 'sine', 0.012);
  },
  chug() {
    noise(0.12, 0.035, 900);
  },
  toot() {
    tone(587, 0.5, 'sawtooth', 0.02, 1, 5);
    tone(740, 0.5, 'triangle', 0.025, 1, 5);
  },
  horn() {
    const ch = CHORDS[tune.chord] || CHORDS[0];
    [
      [0, 0, 0.7],
      [1, 0.8, 0.7],
      [2, 1.6, 1.9]
    ].forEach(([n, at, len]) => voice(ch[n] * 2, at, len, 'sawtooth', 0.028, 950, 0.09));
  },
  chime() {
    [784, 988, 1175].forEach((f, i) => setTimeout(() => tone(f, 0.5, 'sine', 0.06), i * 90));
  },
  /* the castle's people (set-kasteelzaal.js) and its stair (set-kasteeltrap.js) */
  clang() {
    tone(1320, 0.55, 'square', 0.03, 0.97);
    tone(1980, 0.45, 'triangle', 0.03, 0.96);
    noise(0.09, 0.05, 5200);
  },
  jingle() {
    [0, 70, 140, 210, 280, 350].forEach((d, i) => setTimeout(() => tone(2100 + (i % 2) * 450, 0.2, 'sine', 0.03), d));
  },
  giggle() {
    [0, 130, 260, 390].forEach((d, i) =>
      setTimeout(() => tone(760 - (i % 2) * 140 + i * 30, 0.12, 'triangle', 0.04, 1.15, 6), d)
    );
  },
  clap() {
    [0, 240, 480, 720, 960].forEach(d =>
      setTimeout(() => {
        noise(0.05, 0.06, 2600);
        noise(0.04, 0.04, 1200);
      }, d)
    );
  },
  cheer() {
    noise(1.3, 0.035, 1500);
    [0, 160, 330].forEach((d, i) => setTimeout(() => tone(520 + i * 130, 0.35, 'triangle', 0.025, 1.25, 8), d));
  },
  rattle() {
    for (let i = 0; i < 9; i++) setTimeout(() => noise(0.04, 0.045, 3400), i * 70);
    tone(140, 0.7, 'sawtooth', 0.018, 1.5);
  }
};

recordedEffects(
  sfx,
  () => ac,
  () => set?.name
);
paperEffects(sfx, () => ac);

/* ---------------- gusts of wind ----------------
   Now and then a gust crosses the picture from the left: a few small, thin grey curls you can half see through, turning as they go. Where it passes,
   the crowns of trees sway, and whatever a set says the wind does (set.wind(x, z): its toy windmills spin). Only out of
   doors, on sets with a sea round them. (Oscar's idea, 2026-11-26.) */
const gust = { g: new THREE.Group(), curls: [], t: -1, next: 9, x: 0, z: 0, n: 0 };
gust.g.userData.live = true;
gust.g.visible = false;
scene.add(gust.g);
{
  const mat = new THREE.MeshStandardMaterial({
    color: '#c9ced2',
    roughness: 1,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.7,
    depthWrite: false
  });
  for (let c = 0; c < 4; c++) {
    // a curl: a ribbon wound into a spiral, with a long tail behind it
    const pos = [],
      w = 0.075,
      turns = 1.6 + c * 0.2,
      R0 = 0.5 + (c % 2) * 0.2,
      N = 46;
    const at = i => {
      const u = i / N;
      if (u < 0.35) {
        const k = u / 0.35;
        return [-1.7 + k * (1.7 - R0), -R0 * 0.0 + Math.sin(k * 3) * 0.06];
      }
      const k = (u - 0.35) / 0.65,
        a = -Math.PI / 2 + k * turns * 6.283,
        r = R0 * (1 - 0.78 * k);
      return [Math.cos(a) * r, R0 + Math.sin(a) * r];
    };
    // a ribbon along the line: at every point a little to both sides of it (across the line from the point before to the point after), so the edges are smooth
    const L = [],
      Rr = [];
    for (let i = 0; i <= N; i++) {
      const [xa, ya] = at(Math.max(0, i - 1)),
        [xb, yb] = at(Math.min(N, i + 1)),
        [x, y] = at(i),
        l = Math.hypot(xb - xa, yb - ya) || 1,
        h = w * (0.35 + 0.65 * Math.min(1, i / 10)) * (i > N - 6 ? (N - i + 1) / 6 : 1);
      L.push([x - ((yb - ya) / l) * h, y + ((xb - xa) / l) * h]);
      Rr.push([x + ((yb - ya) / l) * h, y - ((xb - xa) / l) * h]);
    }
    for (let i = 0; i < N; i++)
      pos.push(
        L[i][0],
        L[i][1],
        0,
        Rr[i][0],
        Rr[i][1],
        0,
        Rr[i + 1][0],
        Rr[i + 1][1],
        0,
        L[i][0],
        L[i][1],
        0,
        Rr[i + 1][0],
        Rr[i + 1][1],
        0,
        L[i + 1][0],
        L[i + 1][1],
        0
      );
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat);
    m.position.set(-c * 1.7 - (c % 2) * 0.5, 1.4 + ((c * 7) % 4) * 0.34, (((c * 5) % 3) - 1) * 1.1 - 0.6);
    m.scale.setScalar(0.5 + (c % 3) * 0.1);
    gust.g.add(m);
    gust.curls.push(m);
  }
}
function stepWind(dt, stepped) {
  stepFloaters(dt);
  if (!set.seaAsk) {
    gust.g.visible = false;
    gust.t = -1;
    return;
  }
  // (the curls blow east and are cut to be seen from the south: with the camera looking along the wind, in the meadow's
  // gorge, they were black hooks before the lens)
  const along = Math.abs(Math.sin(camYaw)) > 0.6;
  if (gust.t < 0) {
    if ((playing && playing.cinema) || along) return;
    /* (no gust starts across a story's film: its dark curls drew the eye away) */ gust.next -= dt;
    // (nor while the camera is turned far round: a gust crosses from the west, and would blow right through the lens)
    if (gust.next > 0 || Math.cos(camYaw) < 0.8) return;
    gust.t = 0;
    gust.n++;
    gust.x = camLook.x - 26;
    gust.z = camLook.z - 5 + Math.random() * 6;
    gust.next = 24 + Math.random() * 22;
    sfx.gust();
  }
  if (((playing && playing.cinema) || along) && gust.t < 5.6) gust.t = 5.6; // (one on its way when a film starts fades away)
  const before = gust.x;
  gust.t += dt;
  gust.x += 8.5 * dt;
  gust.g.visible = true;
  gust.g.position.set(gust.x, 0, gust.z);
  const k = Math.min(1, gust.t / 0.6, Math.max(0, (6.4 - gust.t) / 0.8));
  gust.g.scale.setScalar(Math.max(0.01, k));
  if (stepped)
    gust.curls.forEach((m, i) => {
      m.rotation.z = Math.sin(tick * 0.5 + i) * 0.25;
    });
  for (const q of sets) {
    for (const t of q.trees) {
      const tx = t.x + q.ox;
      if (tx > before - 2 && tx <= gust.x - 2 && Math.abs(t.z + q.oz - gust.z) < 4.5) t.wob = Math.max(t.wob, 0.75);
    }
    if (q.wind) q.wind(gust.x - 2, gust.z, before - 2);
  }
  if (gust.t > 6.4) {
    gust.t = -1;
    gust.g.visible = false;
  }
}

/* ---------------- the island's own sound: one long, soft chord that slowly changes ----------------
   Not a tune: Oscar found single chiming notes distracting ("the chimes make my brain think I need to pay attention to
   something ... needs to be more continuous"). So: four soft voices holding a chord, each swelling and fading on its own
   slow breath, the chord sliding to the next every twenty seconds or so. Nothing ever starts with a click or a pluck.
   Resting on a bench or the picnic cloth it opens up a little; in the evening it is darker; indoors it is quieter. */
const tune = { v: null, out: null, lp: null, chord: 0, t: 0, rest: 0 };
const CHORDS = [
  [130.8, 196, 261.6, 329.6],
  [146.8, 220, 261.6, 349.2],
  [110, 164.8, 261.6, 329.6],
  [98, 196, 246.9, 293.7],
  [130.8, 196, 293.7, 392]
];
const DRONE = false; // Oscar, 2026-11-27: "the background music is weird. its like drone sound ... for now get rid of it". The chord still moves on, silently: the musicians play out of it
function stepTune(dt) {
  if (!DRONE) {
    tune.t -= dt;
    if (tune.t <= 0) {
      tune.t = 18 + Math.random() * 8;
      tune.chord = (tune.chord + 1 + Math.floor(Math.random() * 2)) % CHORDS.length;
    }
    return;
  }
  if (!ac || ac.state !== 'running') return;
  if (!tune.v) {
    tune.lp = ac.createBiquadFilter();
    tune.lp.type = 'lowpass';
    tune.lp.frequency.value = 700;
    tune.out = ac.createGain();
    tune.out.gain.value = 0;
    tune.lp.connect(tune.out);
    tune.out.connect(ac.destination);
    tune.v = CHORDS[0].map((f, i) => {
      const g = ac.createGain();
      g.gain.value = 0;
      g.connect(tune.lp);
      const os = [0, 4].map((cents, k) => {
        const o = ac.createOscillator();
        o.type = k ? 'triangle' : 'sine';
        o.frequency.value = f;
        o.detune.value = cents;
        const og = ac.createGain();
        og.gain.value = k ? 0.25 : 1;
        o.connect(og);
        og.connect(g);
        o.start();
        return o;
      });
      return { g, os, rate: 0.11 + i * 0.037, ph: i * 1.7 };
    });
  }
  const now = ac.currentTime,
    resting = playing && playing.rest ? 1 : 0,
    indoors = set.seaAsk ? 0 : 1;
  tune.rest += (resting - tune.rest) * Math.min(1, dt * 0.8);
  // the chord slides over to the next, slowly
  tune.t -= dt;
  if (tune.t <= 0) {
    tune.t = 18 + Math.random() * 8;
    tune.chord = (tune.chord + 1 + Math.floor(Math.random() * 2)) % CHORDS.length;
    tune.v.forEach((v, i) => v.os.forEach(o => o.frequency.setTargetAtTime(CHORDS[tune.chord][i], now, 3.5)));
  }
  // each voice on its own slow breath
  tune.v.forEach(v => v.g.gain.setTargetAtTime(0.5 + 0.5 * Math.sin(time * v.rate + v.ph), now, 0.8));
  tune.out.gain.setTargetAtTime((0.022 + 0.008 * tune.rest) * (indoors ? 0.55 : 1), now, 1.2);
  tune.lp.frequency.setTargetAtTime((eve > 0.5 ? 480 : 720) + 380 * tune.rest, now, 1.5);
}

/* the water: a soft wash of waves that grows as she comes near the sea or the pond, and is gone indoors */
let wash = null,
  washT = 0;
function startWash() {
  const a = audio();
  if (!a || wash) return;
  const len = a.sampleRate * 4,
    buf = a.createBuffer(1, len, a.sampleRate),
    d = buf.getChannelData(0);
  let v = 0;
  for (let i = 0; i < len; i++) {
    v = (v + 0.03 * (Math.random() * 2 - 1)) / 1.03;
    d[i] = v * 6;
  } // brown noise: the low rush of water
  for (let i = 0; i < 2000; i++) {
    const k = i / 2000;
    d[i] *= k;
    d[len - 1 - i] *= k;
  } // so the loop has no click
  const src = a.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  const lp = a.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 650;
  const swell = a.createGain();
  swell.gain.value = 0.6;
  const lfo = a.createOscillator(),
    lg = a.createGain();
  lfo.frequency.value = 0.14;
  lg.gain.value = 0.4;
  lfo.connect(lg);
  lg.connect(swell.gain);
  lfo.start(); // waves come and go
  const g = a.createGain();
  g.gain.value = 0;
  src.connect(lp);
  lp.connect(swell);
  swell.connect(g);
  g.connect(a.destination);
  src.start();
  wash = { g, lp, near: 0 };
}
/** her footsteps, where what she walks on has a sound (paper-sound.js): planks, sand, snow. In the saddle, in the air and in
 *  the water she has none */
const trod = { x: 0, z: 0, far: 0 };
function stepTread() {
  const d = Math.hypot(girl.x - trod.x, girl.z - trod.z);
  trod.x = girl.x;
  trod.z = girl.z;
  if (!girl.walking || ride.on || flight.on || girl.swimming || (girl.lift || 0) > 0.05 || girl.hop > 0.05 || d > 1.5) {
    // (the first step after standing still is heard soon)
    trod.far = 0.45;
    return;
  }
  trod.far += d;
  if (trod.far < 0.68) return;
  trod.far = 0;
  const fl = floorAt(girl.x, girl.z, girl),
    kind = fl && (fl.f?.tread || fl.set?.treads?.find(q => q.on(girl.x, girl.z))?.kind);
  if (kind) sfx.tread(kind);
}
function stepWater(dt) {
  if (!wash) return;
  washT -= dt;
  if (washT > 0) return;
  washT = 0.25;
  // how near water is: looking round her at three distances for places with no floor (the sea, the pond)
  let n = 0;
  if (set.seaAsk)
    for (const r of [1.3, 2.6, 4])
      for (let a = 0; a < 8; a++)
        if (heightAt(girl.x + Math.cos(a * 0.785) * r, girl.z + Math.sin(a * 0.785) * r) === null)
          n += r < 2 ? 2 : r < 3 ? 1.2 : 0.7;
  const low = (heightAt(girl.x, girl.z, girl) ?? 0) < -0.05; // only down on the sand, or on planks over the water: up on the grass the waves are out of earshot (Oscar's wish)
  wash.near = low ? Math.min(1, n / 9) : 0;
  wash.g.gain.setTargetAtTime(wash.near * 0.06, ac.currentTime, 0.8);
  wash.lp.frequency.setTargetAtTime(500 + wash.near * 500, ac.currentTime, 0.5);
}

/* ---------------- what figures do when tapped (always the same) ---------------- */
/** Where the story stands (quest.js): 'dream' at the very start, 'zoek' while the egg is to be found, 'baby' once the unicorn is with her */
const quest = { stage: 'baby' },
  shared = {};
let eggShow = 0,
  eggHid = false;
/** the baby unicorn's drawing: she stays a baby the whole game (Oscar, 2026-11-28), with little wings once the witch brewed them */
const uniSpec = () => FIGS[gear.wings ? 'babyWings' : 'baby'];
/* Every round of the story has a baby of her own (Oscar, 2026-12-03): gear.coat is this round's coat (figures.js COATS),
   gear.herd the coats of the babies of rounds gone by, who live in the village's pen (pen.js). wearCoat() makes every
   drawing of the baby and the egg again in this round's coat: hers, the dream's, the thought bubbles' (spec.coat) */
let coatShown = 0,
  crownShown = false,
  starShown = false,
  scarfShown = false;
function wearCoat() {
  const n = gear.coat || 0,
    c = !!gear.crown, // (the crown is part of the drawing too)
    w = gear.star === 'worn'; // (and the lost star on its ribbon: loststar.js)
  const sc = !!gear.scarf; // (and grandma's scarf)
  if (coatIndex(n) === coatIndex(coatShown) && c === crownShown && w === starShown && sc === scarfShown) return;
  scarfShown = sc;
  setScarfOn(sc);
  coatShown = n;
  crownShown = c;
  starShown = w;
  setCoat(n);
  setCrown(c);
  setStarOn(w);
  for (const f of figures)
    if (f.spec && (f.spec === FIGS.baby || f.spec === FIGS.babyWings || f.spec === EGG || f.spec.coat))
      f.become(f.spec);
  paintRideBtn();
}
/** she can carry one girl from the moment she has hatched */
const hatched = () => quest.stage === 'baby';
/** Her tools (gear.js): what she has for good. A start somewhere beyond the village has them all, like the open gates */
const gear = {
  snorkel: false,
  crown: false,
  oars: false,
  potion: false,
  wings: false,
  feathers: [],
  bits: [],
  metWitch: false
}; // (metWitch: she has met the witch, so the things for her potion can be found: folk.js witch)   // (bits: what she has found for the witch's shrinking potion: potion.js)   // (wings: the witch brewed them from three feathers. There is no growing any more: an old save's `grown` is dropped)
/** the cards that are things, not somebody: nobody gives them a flower (the scarecrow and its birds do count as somebody) */
const LIFELESS = new Set([
  ...Object.entries(THINGS)
    .filter(([n]) => n !== 'vogelverschrikker' && n !== 'vogel')
    .map(([, v]) => v),
  ...Object.values(PROPS)
]);
/* Her hands: she carries one thing at a time. Whatever she takes says so (and how to put itself down); taking the next
   thing puts the first one down. A flower is the gentle one: with her hands full it goes straight into her hair. */
let inHand = null;
const hands = {
  // (`eat`: what she holds is food, and a tap on her is a bite of it instead of putting it down)
  // (`seat`: she sits on it, the bouncy ball: a toy or a film that takes her over has her off it first. Its `off`, `tip` and `tap`: rideoff.js)
  take(who, drop, eat, seat) {
    if (inHand && inHand.who !== who) {
      const d = inHand.drop;
      inHand = null;
      d();
    }
    inHand = { who, drop, eat, seat };
  },
  free(who) {
    if (inHand && inHand.who === who) inHand = null;
  },
  busy(who) {
    return !!inHand && inHand.who !== who;
  }
};
// eating what she holds (Oscar, 2026-12-21: a tap on her with an apple in her hands "just disappears. She doesn't eat it"):
// the food goes up to her mouth and gets smaller in three bites, crumbs at each, and she gives a little hop at the end
const BITE = 0.55;
let meal = null; // { f: the food's card, t, bites, done }
function munch(f, done) {
  if (meal) meal.end();
  // (she turns to us: from behind her back hid the bite, as at the fruit stall where she stands facing it)
  if (girl.views.front) girl.view = 'front';
  meal = {
    f,
    t: 0,
    bites: 0,
    end() {
      f.g.visible = false;
      f.g.scale.setScalar(1);
      girl.poseName = null;
      meal = null;
      done && done();
    }
  };
}
function stepMeal(dt) {
  if (!meal) return;
  const m = meal,
    f = m.f;
  // (walking off takes it along; a film or a toy ends the meal at once)
  if (playing) return m.end();
  m.t += dt;
  const h = handPoint(),
    top = girl.H || 1,
    n = Math.floor(m.t / BITE),
    u = (m.t % BITE) / BITE,
    up = Math.sin(Math.min(1, u * 1.6) * Math.PI) ** 0.5 || 0; // (up to her mouth, a moment there, down again)
  girl.poseName = 'hold';
  f.g.visible = true;
  f.x = h.x + girl.face * 0.05 * (1 - up);
  f.z = h.z + 0.07;
  f.floatY = f.y = h.y - 0.07 + up * top * 0.2;
  if (u > 0.3 && m.bites === n) {
    m.bites++;
    sfx.munch();
    confetti(f.x, f.y + 0.08, f.z, ['#f6efe2', '#f2d6a0', '#e98f8f'], 4, undefined, 0.8);
  }
  f.g.scale.setScalar(Math.max(0.15, 1 - m.bites * 0.27));
  if (n >= 3) {
    girl.hopV = 2.4;
    m.end();
  }
}
// rain, puddles and splashes (rain.js)
const rains = rainWorld({
  scene,
  camera,
  get girl() {
    return girl;
  },
  get uni() {
    return uni;
  },
  zus: () => zus,
  figures,
  sets: () => sets,
  set: () => set,
  heightAt: (x, z, f) => heightAt(x, z, f),
  topAt: (x, z, h) => topAt(x, z, h),
  confetti: (...a) => confetti(...a),
  sfx,
  audio: () => audio(),
  circleGeo: new THREE.CircleGeometry(0.05, 8)
});
// showers by themselves now and then, and the little grey cloud that rains when tapped (weather.js)
const skies = weather({
  scene,
  girl: () => girl,
  camera,
  set: () => set,
  eve: () => eveTarget,
  busy: () => !!(playing && playing.cinema) || flight.on || !!storming,
  raining: () => rains.rain,
  flies: () => gear.wings,
  start: () => (rainTarget = 1),
  stop: bow => {
    rainTarget = 0;
    if (bow) rainbowT = 26;
  },
  // (not among the spots a finger that just missed looks for: those keep where they were found, and the cloud drifts)
  tapTarget: (obj, fn) => tapTarget(obj, fn, baseTaps, []),
  sfx
});
// gifts kept and worn on the head, one at a time (wear.js)
const wear = wearing({
  gear,
  figures,
  sfx,
  confetti,
  heartGeo,
  typeOf: f => taste.type(f),
  baseOf: n => taste.base(n)
});
const taste = likes({ sfx, confetti, heartGeo, starGeo, girl, shared, wear, hand: () => hands0() }); // who loves what she gives, and who will not have it
const offers = []; // what she is holding that can be given: each is asked when somebody else is tapped, and says true if it was given
/** she gives what she holds to `f`: the first thing that lets itself be given says what it was ('bloem', 'appel', 'broodje'), and `f` is told */
function give(f) {
  // who will not have it says no, and it stays in her hands (likes.js): nothing of it is given
  const holds = offers.map(o => o.peek && o.peek()).find(Boolean);
  if (holds && f !== uni && taste.refuse(f, holds)) return 'nee';
  for (const o of offers) {
    const kind = o(f);
    // (`quiet`: the thing has its own answers for everybody it is for, carebits.js)
    if (kind && o.quiet) return kind;
    if (kind) {
      // one answer to a gift: their very own (onGift: grandma's hair, the dog's sock ...), else a favourite's, else the
      // way they take that kind of thing (likes.js)
      const own = f.onGift && f.onGift(kind);
      if (!own && !taste.love(f, kind)) taste.plain(f, kind);
      return kind;
    }
  }
  return null;
}
// Taps use the normal walk target so steering away cancels the offer.
// Snowballs have no peek: they are thrown from where she stands.
function offerGift(f) {
  if (!offers.some(o => o.peek?.(f))) return give(f);
  target = null;
  approachGift({ f, hand: inHand });
  return true;
}
function approachGift(gift) {
  const { f, hand } = gift;
  if (hand !== inHand || !f.g.visible || (f === zus && !zus.out)) {
    target = null;
    return;
  }
  // A bottle needs space between the two profiles, even on a head-on approach.
  const feed = f.feedAt?.();
  if (feed) {
    // (the third: how far off, for a long one with a pail before its nose)
    const [x, z, gap = 0.89] = feed;
    const [px, pz] = besideSpot(x, z, gap, 0.08);
    // (a fence or a wall may keep her from the very spot: where her walk ends, near enough, will do)
    if (Math.hypot(px - girl.x, pz - girl.z) > 0.13 && !(gift.there && Math.hypot(x - girl.x, z - girl.z) < gap + 0.26)) {
      const then = () => {
        gift.there = true;
        approachGift(gift);
      };
      if (!target && !gift.there) target = goTo(px, pz, { gift, then, near: 1.5 });
      return;
    }
    if (Math.hypot(f.x - x, f.z - z) > 0.12) {
      target = goTo(girl.x, girl.z, { gift, then: () => approachGift(gift) });
      return;
    }
  } else if (Math.hypot(f.x - girl.x, f.z - girl.z) > 1.05) {
    if (!target || Math.hypot(f.x - target.gx, f.z - target.gz) > 0.45) target = goTo(f.x, f.z, { gift });
    return;
  }
  target = null;
  faceTo(f.x, f.z);
  give(f);
}
/** `hit`: where on its card the finger came down (a signpost has a board for every way) */
function tapFigure(f, hit) {
  villageVoices.interrupt();
  if (f !== girl && !f.thing && offerGift(f)) return; // (what she holds is given to the living only: not to the kite, the can or a basket)
  if (f === uni) {
    // (a moment may want the tap on her for itself: on the candy island, fallen off the cake, she waits for her girl)
    if (uni.onTap && uni.onTap()) return;
    // (free beside her: it leans on her, sniffs, tiptoes (unipet.js). On a toy, ridden, in the water: a hop, as before)
    if (pet.tap()) return;
    uni.hopV = 3;
    sfx.neigh();
    confetti(uni.x, 0.9, uni.z, ['#f2a7c0', '#b9a3e8', '#9fd8d0', '#eac15a'], 12, starGeo, 2.4);
  } // (no hint any more: the cat in the village has those, set-kat.js)
  else if (f === girl) {
    // (its head lies against her: a tap there is for it as well)
    if (pet.leaning() && pet.tap()) return;
    pet.end();
    if (inHand?.seat?.tap && !playing) return inHand.seat.tap(); // (on the bouncy ball: a higher hop; off it goes by the button)
    if (inHand && !playing) {
      const d = inHand.eat || inHand.drop;
      inHand = null;
      d();
      return;
    }
    // (something on her that a tap takes off: the flower in her hair, rug.js)
    if (girl.onTap && girl.onTap()) return;
    floss(girl);
  } // (holding something: a tap on her puts it down)
  else if (f.onTap) return f.onTap(hit);
}

/* a tap on one of the sisters: a bit of the floss dance (Oscar, 2026-12-16: "the girls should not jump when clicked but do
   (part of) the floss dance. So when we keep on clicking they keep on flossing"). Each tap is one swing to each side and
   back (FLOSS drawings, kids.js); taps pile up a few swings ahead, so tapping on keeps her going. She turns to us for it.
   The steps are in the figures' loop (flossing). Posed for something else (sitting, on a toy) she gives the old hop */
/** what her unicorn does when it is tapped (unipet.js), while nothing else has it */
const down = new THREE.Raycaster();
// (sprites, such as smoke, can only be looked at by a camera)
down.camera = camera;
/** the height of smooth water at (x, z), or null: a water she can swim in, or a pond or brook that is only there to look at
 *  (nowhere to stand, and what lies there, seen from above, is a flat sheet of blue). Not the sea round the islands: that
 *  is all paper waves, and lies deep below a bank */
const isBlue = c => c && c.b > c.r * 1.25 && c.b > c.g * 1.02,
  sheets = new WeakMap(); // each set's blue pieces, looked up once: a look through a whole island takes too long for a tap
function blueOf(root) {
  let list = sheets.get(root);
  if (!list) {
    list = [];
    root.traverse(o => o.isMesh && [o.material].flat().some(q => isBlue(q?.color)) && list.push(o));
    sheets.set(root, list);
  }
  return list;
}
const lookDown = (x, z) => {
  down.set(new THREE.Vector3(x, (girl.y || 0) + 0.4, z), new THREE.Vector3(0, -1, 0));
  down.far = 2;
};
/** `sure`: also that nothing lies over it (slow: ask it once, for the spot that was chosen) */
function waterAt(x, z, sure = false) {
  const fl = floorAt(x, z);
  if (fl) return fl.swim ? fl.h : null;
  if (OUTSIDE.has(set.name) || seaAt(x, z)) return null;
  lookDown(x, z);
  // (what is drawn in one go has lost its own colour (kit.js bake): the piece it was made from still lies there, unseen)
  const hit = down
    .intersectObjects(blueOf(set.root), false)
    .find(h => isBlue([h.object.material].flat()[h.face?.materialIndex || 0]?.color));
  if (!hit || hit.point.y > (girl.y || 0) + 0.05) return null;
  if (sure) {
    const top = down.intersectObject(set.root, true).find(h => h.object.visible && h.face);
    if (!top || Math.abs(top.point.y - hit.point.y) > 0.012) return null;
  }
  return hit.point.y;
}
// (what a tap brings is drawn ahead too, after the walks)
uni.more = POSE_NAMES.map(n => [babyPose(n)]);
girl.more = [
  [0, 'scratch'],
  [1, 'scratch'],
  // (her arms on their way to what she picks up: made ahead, or each held up the frame it was first shown in)
  [0, 'hold'],
  ...Array.from({ length: PLUK }, (_, i) => [i, 'pluk']),
  [0, 'hold', 'front'],
  ...Array.from({ length: PLUK }, (_, i) => [i, 'pluk', 'front'])
];
/** Her arms going up to hold something, in every toy and errand that gives her the pose 'hold': not from her sides to out
 *  before her in one drawing but through the drawings of 'pluk' (kids.js), a new one every other frame. `girl.reach`: what
 *  she takes stands or lies before her, so her hands go down to it first, and it waits until they are there (S.reaching).
 *  Walking, or on a toy that moves her itself, the pose is there at once as it always was */
const ARMS = 0.6;
let armK = 0,
  armOff = 0;
function stepArms(dt) {
  const f = girl,
    want = f.poseName === 'hold',
    own = !want && f.poseName;
  if (want) armOff = 0;
  else armOff += dt;
  let was = f.armF;
  if (f.walking || playing || own || f.view === 'back' || f.swimming) {
    armK = want ? 1 : 0;
    f.reach = false;
  } else if (want) {
    const goal = f.reach ? PLUKLOW : 1,
      by = dt / ARMS;
    if (Math.abs(goal - armK) <= by) {
      armK = goal;
      f.reach = false;
    } else armK += Math.sign(goal - armK) * by;
  } else {
    // (let go for a moment only: the finger brings it to her and the next instant it is hers)
    f.reach = false;
    if (armOff > 0.1) armK = 0;
  }
  // (`armAt`: between two drawings, so that what she lifts goes up evenly and not a step at every drawing)
  f.armAt = armK * (PLUK + 1) - 1;
  f.armF = want && armK < 1 ? Math.max(0, Math.min(PLUK - 1, Math.round(f.armAt))) : null;
  if (f.armF === was || (f.armF == null && was == null)) return;
  f.eyes = 'open';
  f.setFrame(f.armF ?? (f.walking ? 1 + (f.phase || 0) : 0));
  f.mesh.scale.x = f.view === 'side' ? f.face : 1;
}

for (const f of [uni, girl]) f.warmUp(false);
const pet = uniPet({
  girl,
  uni,
  figures,
  camera,
  scene,
  water: waterAt,
  // (does the camera see that spot, or does something of the island stand before it?)
  seen: (x, y, z) => {
    const o = new THREE.Vector3(x, y, z),
      d = camera.position.clone().sub(o);
    down.far = d.length() - 0.5;
    down.set(o, d.normalize());
    return !down.intersectObject(set.root, true).some(h => h.object.visible);
  },
  sfx,
  confetti: (...a) => confetti(...a),
  free: (x, z, h, f) => free(x, z, h, f),
  floor: (x, z) => floorAt(x, z),
  move: (f, dx, dz) => move(f, dx, dz),
  can: () =>
    hatched() &&
    uni.g.visible &&
    !uni.busy &&
    !uni.away &&
    !uni.waits &&
    !(uni.stay > 0) &&
    !uni.strolling &&
    !uniLeap &&
    !uni.swimming &&
    !uni.lift &&
    !girl.swimming &&
    !girl.lift &&
    !ride.on &&
    !flight.on &&
    !playing &&
    !through &&
    !girl.asleep &&
    (!girl.poseName || ['floss', 'scratch', 'hold'].includes(girl.poseName)),
  handsFull: () => !!inHand || !!heldFall || hands.busy(null),
  left: () => !!target || !!hold,
  // (she stands still for it)
  stop: () => {
    target = null;
  }
});
const FLOSS_T = FLOSS * STEP;
function floss(f) {
  if (!f.kid || (f.poseName && f.poseName !== 'floss')) {
    f.hopV = 2.6;
    sfx.hop();
    return;
  }
  // (at most three swings ahead, ending where a swing ends, so she never stops with her arms out)
  const into = f.poseName === 'floss' ? (f.flossClock || 0) % FLOSS_T : 0;
  f.flossT = Math.min((f.flossT || 0) + FLOSS_T, FLOSS_T * 3 - into);
}
/** one figure's floss, each frame: starts, goes on and ends it; walking off ends it at once */
function flossing(f, dt) {
  const on = f.flossT > 0 && !f.walking && (!f.poseName || f.poseName === 'floss');
  if (on && f.poseName !== 'floss') {
    f.poseName = 'floss';
    f.flossView = f.view;
    f.flossClock = 0;
    f.flossF = -1;
    if (f.views.front) f.view = 'front';
  }
  if (on) {
    f.flossClock += dt;
    f.flossT -= dt;
    // a soft swish at each swing
    const i = Math.floor(f.flossClock / STEP) % FLOSS;
    if (i !== f.flossF && i % (FLOSS / 2) === 0 && f.g.visible && !f.toMusic) sfx.swish(1); // (`toMusic`: at a party the music is enough)
    f.flossF = i;
  }
  if (!on || f.flossT <= 0) {
    f.flossT = 0;
    if (f.poseName === 'floss') {
      f.poseName = null;
      if (!f.walking && f.flossView) f.view = f.flossView;
    }
  }
}

/* ---------------- what falls out of a tree when it is shaken ----------------
   (Oscar: "paper style caterpillars ... could fall outside of trees sometimes. or apples ... when shaking them. or maybe
   even also sometimes weird stuff like a person lol. or a sock ... we can have some fun right")
   Not every shake: a tree has something again only a while after the last time. Mostly fruit (an apple from a leafy
   tree, a pinecone from a pine): it drops, bounces and lies there; a tap and she picks it up, and whoever she taps next
   gets it. Sometimes a caterpillar comes down on its thread, wriggles, and climbs back up (at a tap, or after a while).
   Now and then a sock flutters down, or a boot; and once in a long while a birdwatcher tumbles out, sits a moment dazed,
   waves, and wanders off. What lies about long enough is gone again. */
const fallen = [],
  EATS = new Set(['appel', 'denappel', 'regenboog']);
let shakes = 0,
  heldFall = null;
const threadMat = new THREE.MeshBasicMaterial({ color: '#f6efe2' });
function shake(t) {
  if ((t.next || 0) > time || playing) return;
  t.next = time + 4 + Math.random() * 5;
  const p = new THREE.Vector3();
  t.g.getWorldPosition(p);
  shakes++;
  const r = Math.random(),
    what =
      shakes === 1
        ? 'fruit'
        : r < 0.44
          ? 'fruit'
          : r < 0.7
            ? 'rups'
            : r < 0.8
              ? 'sok'
              : r < 0.86
                ? 'laars'
                : r < 0.94
                  ? 'munt'
                  : 'vogelaar';
  dropFrom(what === 'fruit' ? (t.kind === 'pine' ? 'denappel' : 'appel') : what, p, p.y + t.top, t.kind);
}
function dropFrom(kind, p, top, tree = 'leaf') {
  const side = Math.random() < 0.5 ? -1 : 1;
  let x = p.x + side * (0.45 + Math.random() * 0.3),
    z = p.z + 0.35 + Math.random() * 0.3;
  if (heightAt(x, z) === null) {
    x = p.x;
    z = p.z + 0.4;
  }
  const f = makeFigure('val-' + kind, kind === 'laars' ? PROPS.laars : THINGS[kind]);
  f.thing = kind !== 'vogelaar';
  f.face = side;
  const o = {
    f,
    kind,
    x,
    z,
    y: top,
    vy: 0,
    mode: kind === 'rups' ? 'down' : 'fall',
    t: 0,
    age: 0,
    ground: heightAt(x, z) ?? p.y,
    top,
    bounced: false,
    thread: null
  };
  if (kind === 'rups') {
    o.x = p.x + side * 0.3;
    o.z = p.z + (tree === 'pine' ? 0.72 : 0.35); // (in front of a pine's cone, not inside it)
    o.ground = heightAt(o.x, o.z) ?? p.y;
    o.thread = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1, 3), threadMat);
    scene.add(o.thread);
  }
  f.act = () => {
    f.setFrame(o.frame || 0);
    f.tilt = o.tilt || 0;
    if (o.bob) f.bob = o.bob;
  }; // (the stage resets these every frame; act comes after)
  f.fall = o;
  f.onTap = () => tapFallen(o);
  tapTarget(f.g, () => tapFigure(f), baseTaps, baseSpots);
  fallen.push(o);
  if (tree === 'sand') {
    // (flung up out of a hole by the spade, beach2.js: it lies there a good while, somebody may want it)
    o.vy = 2;
    o.stays = 240;
    sfx.boing();
    return;
  }
  sfx.rustle();
  confetti(p.x, top, p.z + 0.2, ['#7fa676', '#93b071', '#a3c08c'], 6, undefined, 1.2);
}
function tapFallen(o) {
  if (playing) return;
  if (o.kind === 'rups') {
    if (o.mode === 'hang') {
      o.mode = 'up';
      o.t = 0;
      o.f.hopV = 1.2;
      sfx.peep();
    }
    return;
  }
  if (o.kind === 'vogelaar') {
    o.f.hopV = 2;
    sfx.hello();
    return;
  }
  if (o.kind === 'munt') {
    takeCoin(o);
    return;
  }
  if (o.kind.startsWith('veer')) {
    takeFeather(o);
    return;
  }
  if (o.mode !== 'lie' || heldFall === o) return;
  walkThen(
    o.x - girl.face * 0.35,
    o.z + 0.1,
    () => {
      if (o.gone || o.lifted || o.mode !== 'lie') return;
      faceTo(o.x, o.z);
      girl.reach = true;
      holdFallen(o);
    },
    0.9
  );
}
/** a fallen thing goes into her hands: walked up to and picked up, or dragged there with the finger (play-table.js) */
function holdFallen(o, seen = null) {
  // (from where it lies, or where the finger had it, into her hands: stepFallen)
  o.way = glide(0.3);
  o.way.start(seen ? [seen.x, seen.y, seen.z] : [o.x, o.y, o.z]);
  const putDown = () => {
    if (heldFall === o) {
      heldFall = null;
      o.mode = 'lie';
      o.x = girl.x + girl.face * 0.4;
      o.z = girl.z + 0.15;
      o.y = heightAt(o.x, o.z) ?? girl.y;
      o.age = 0;
      girl.poseName = null;
    }
  };
  // (an apple or a rainbow sweet she eats herself at a tap on her; a pinecone she only puts down)
  const eatIt = () => {
    heldFall = null;
    o.lifted = true;
    munch(o.f, () => removeFallen(o));
  };
  hands.take(o, putDown, EATS.has(o.kind) && o.kind !== 'denappel' ? eatIt : null);
  heldFall = o;
  o.mode = 'held';
  sfx.hop();
}
const giveFallen = who => {
  // what fell from a tree, given to whoever she taps next: fruit is eaten, anything else makes them jump
  const o = heldFall;
  if (!o) return false;
  heldFall = null;
  hands.free(o);
  girl.poseName = null;
  removeFallen(o);
  who.hopV = EATS.has(o.kind) ? 2.6 : 3.4;
  if (EATS.has(o.kind)) sfx.munch();
  else sfx.boing();
  confetti(
    who.x,
    (who.y || 0) + 0.7,
    who.z,
    EATS.has(o.kind) ? ['#d9574f', '#f6efe2', '#a77e54'] : ['#e98f8f', '#f6efe2', '#f2c65c'],
    9,
    undefined,
    1.8
  );
  return o.kind;
};
giveFallen.peek = () => heldFall && heldFall.kind;
offers.push(giveFallen);
function removeFallen(o) {
  o.f.g.visible = false;
  o.gone = true;
  if (o.thread) {
    scene.remove(o.thread);
    o.thread.geometry.dispose();
  }
  const i = fallen.indexOf(o);
  if (i >= 0) fallen.splice(i, 1);
}
/** a fallen thing she carries: where it is, from where her hands are now */
function inHerHands(o, dt) {
  // (dt 0: once more in the same frame, after she has moved)
  const h = handPoint(),
    to = [h.x + girl.face * 0.06, h.y - 0.08, h.z + 0.05];
  [o.x, o.y, o.z] = o.way ? o.way.at(to, dt, !!girl.reach) : to;
}
function stepFallen(dt, tick) {
  for (const o of [...fallen]) {
    if (o.lifted) continue;
    const f = o.f;
    o.t += dt;
    o.age += dt;
    if (o.mode === 'fall') {
      // down it comes: fruit and boots drop and bounce once, a sock flutters, the birdwatcher tumbles
      const flutter = o.kind === 'sok' || o.kind.startsWith('veer');
      o.vy -= (flutter ? 2.6 : 9.8) * dt;
      if (flutter) o.vy = Math.max(o.vy, -1.6);
      o.y += o.vy * dt;
      if (flutter) {
        o.x += Math.sin(o.t * 5) * 0.5 * dt;
        o.tilt = Math.sin(o.t * 4) * 0.5;
      } else if (o.kind === 'vogelaar') {
        o.tilt = o.t * 6;
        o.frame = 0;
      }
      if (o.y <= o.ground) {
        o.y = o.ground;
        o.tilt = 0;
        if (!o.bounced && (EATS.has(o.kind) || o.kind === 'laars')) {
          o.bounced = true;
          o.vy = 1.6;
          sfx.thud();
        } else {
          sfx.thud();
          confetti(o.x, o.ground + 0.1, o.z + 0.1, ['#d8c9a8', '#efe6d4'], 6, undefined, 1.2);
          o.mode = o.kind === 'vogelaar' ? 'dazed' : 'lie';
          o.t = 0;
          o.age = 0;
        }
      }
    } else if (o.mode === 'down' || o.mode === 'hang' || o.mode === 'up') {
      // the caterpillar on its thread
      const low = o.ground + 0.95;
      if (o.mode === 'down') {
        o.y = o.top + (low - o.top) * Math.min(1, o.t / 1.4);
        if (o.t >= 1.4) {
          o.mode = 'hang';
          o.t = 0;
        }
      } else if (o.mode === 'hang') {
        o.y = low + Math.sin(o.t * 2) * 0.05;
        o.frame = Math.floor(tick / 4) % 2;
        if (o.t > 8) {
          o.mode = 'up';
          o.t = 0;
        }
      } else {
        o.y = low + (o.top - low) * Math.min(1, o.t / 1.3);
        o.frame = Math.floor(tick / 2) % 2;
        if (o.t >= 1.3) {
          removeFallen(o);
          continue;
        }
      }
      const len = Math.max(0.01, o.top - (o.y + f.H));
      o.thread.scale.y = len;
      o.thread.position.set(o.x, o.y + f.H + len / 2, o.z);
    } else if (o.mode === 'dazed') {
      o.frame = 1;
      if (o.t > 1.8) {
        o.mode = 'wave';
        o.t = 0;
        sfx.hello();
        f.hopV = 1.6;
      }
    } else if (o.mode === 'wave') {
      o.frame = 2;
      if (o.t > 1.4) {
        o.mode = 'off';
        o.t = 0;
      }
    } else if (o.mode === 'off') {
      o.frame = 2;
      o.x += f.face * 1.3 * dt;
      o.bob = Math.abs(Math.sin(o.t * 9)) * 0.05;
      if (o.t > 2.6) {
        removeFallen(o);
        continue;
      }
    } else if (o.mode === 'held') {
      // (it belongs against her card: watch.js)
      f.with = girl;
      inHerHands(o, dt);
      if (!playing) girl.poseName = 'hold';
      f.g.visible = !playing;
    } else if (o.mode === 'lie' && o.kind === 'munt') {
      // (not from the air: she comes down for it)
      if (!playing && flight.alt < 0.6 && Math.hypot(girl.x - o.x, girl.z - o.z) < 0.62) {
        takeCoin(o);
        continue;
      }
    } else if (o.mode === 'lie' && o.kind.startsWith('veer')) {
      if (!playing && Math.hypot(girl.x - o.x, girl.z - o.z) < 0.6) {
        takeFeather(o);
        continue;
      }
    } else if (o.mode === 'lie' && o.age > (o.stays || 45)) {
      removeFallen(o);
      continue;
    }
    if (o.mode !== 'held' && f.with === girl) f.with = null;
    f.x = o.x;
    f.z = o.z;
    f.floatY = f.y = o.y;
  }
}
/* ---------------- coins: what she has is a row of paper coins at the top (no numbers: the girls count by looking) ----------------
   Coins lie about on the islands (S.coinAt), now and then one falls out of a shaken tree, and the first time she does a
   few special things she gets one (S.coins.reward). Each coin she gets flies from where it was to her row. At the shop
   (props.js shop) they fly from her row to what she buys */
const purse = { coins: 0, seen: new Set() },
  coinRow = document.createElement('div');
coinRow.id = 'coins';
document.body.appendChild(coinRow);
let coinSrc = null;
const coinImg = () =>
  coinSrc || (coinSrc = cutout(THINGS.munt.w, THINGS.munt.h, c => THINGS.munt.draw(c, 0), PAPER, 1).toDataURL());
let bellSrc = null,
  bellRings = 0,
  bellHook = null;
const bellImg = () =>
  bellSrc || (bellSrc = cutout(THINGS.bel.w, THINGS.bel.h, c => THINGS.bel.draw(c, 0), PAPER, 1).toDataURL());
let pouchSrc = null;
const pouchImg = () => pouchSrc || (pouchSrc = cutout(POUCH.w, POUCH.h, c => POUCH.draw(c, 0), PAPER, 1).toDataURL());
const featherImgs = {};
const featherImg = b =>
  featherImgs[b] ||
  (featherImgs[b] = cutout(
    THINGS['veer-' + b].w,
    THINGS['veer-' + b].h,
    c => THINGS['veer-' + b].draw(c, 0),
    PAPER,
    1
  ).toDataURL());
/** her coins: one coin and how many (Oscar: "when collecting coins i see all of them individually at the top. just show a number please") */
function showCoins(pop) {
  const im = new Image();
  im.src = coinImg();
  im.className = 'munt' + (pop ? ' pop' : '');
  const n = document.createElement('span');
  n.className = 'n' + (pop ? ' pop' : '');
  n.textContent = purse.coins;
  const bell = [];
  if (gear.bell) {
    const b = new Image();
    b.src = bellImg();
    b.className = 'veer bel' + (pop === 'bel' ? ' pop' : '');
    b.addEventListener('pointerdown', e => {
      e.stopPropagation();
      e.preventDefault();
      ding(sfx, bellRings++);
      b.classList.remove('pop');
      void b.offsetWidth;
      b.classList.add('pop');
      if (bellHook) bellHook();
    }); // (a tap on it rings it, wherever she is; by the giant it wakes him)
    bell.push(b);
  } // (the giant's bell, found in the waterfall cave: right after her coins, for good. giant.js)
  if (gear.moonDust) {
    const b = new Image();
    b.src = pouchImg();
    b.className = 'veer stof' + (pop === 'stof' ? ' pop' : '');
    b.addEventListener('pointerdown', e => {
      e.stopPropagation();
      e.preventDefault();
      b.classList.remove('pop');
      void b.offsetWidth;
      b.classList.add('pop');
      if (playing || flight.on) return;
      sprinkle({ figs: figures, girl, uni, riding: ride.on, confetti, sfx, starGeo });
    });
    bell.push(b);
  } // (moon dust, from the moon's crater: a tap on the pouch and whoever is near floats up. dust.js)
  coinRow.replaceChildren(
    im,
    n,
    ...bell,
    ...(gear.wings ? [] : gear.feathers).map((b, i) => {
      const f = new Image();
      f.src = featherImg(b);
      f.className = 'veer' + (pop && i === gear.feathers.length - 1 ? ' pop' : '');
      return f;
    }),
    // (the potion itself, while she has it and the pumpkin is still big: Oscar, 2026-12-22, "show a potion icon in the top
    // left next to the coin counter")
    ...(potionTap || (gear.potion && !purse.seen.has('pompoen')) ? [potionImg()] : []),
    ...(gear.potion ? [] : gear.bits || []).map((b, i) => {
      const f = new Image();
      f.src = bitImg(b);
      f.className = 'veer ding' + (pop === b ? ' pop' : '');
      return f;
    })
  );
} // (and what she has found for the witch's potion, until it is brewed)
let potionSrc = null,
  potionTap = null,
  potionCalls = false;
function potionImg() {
  const i = new Image();
  i.src =
    potionSrc ||
    (potionSrc = cutout(
      STORYCARDS.drankje.w,
      STORYCARDS.drankje.h,
      c => STORYCARDS.drankje.draw(c, 0),
      PAPER,
      1
    ).toDataURL());
  i.className = 'veer drank' + (potionCalls ? ' roep' : '');
  i.addEventListener('pointerdown', e => {
    if (!potionCalls) return;
    e.stopPropagation();
    e.preventDefault();
    potionTap();
  });
  return i;
}
const bitImgs = {};
const bitImg = b =>
  bitImgs[b] || (bitImgs[b] = cutout(BITS[b].w, BITS[b].h, c => BITS[b].draw(c, 0), PAPER, 1).toDataURL());
/** what she finds for the witch's shrinking potion (potion.js): a find flies into her row; the witch takes them all at once */
const pocket = {
  wants: k =>
    quest.stage !== 'dream' &&
    quest.stage !== 'zoek' &&
    gear.metWitch &&
    !gear.potion &&
    !(gear.bits || []).includes(k), // (nothing for the potion turns up before the witch has asked for it. Oscar)
  have: () => [...(gear.bits || [])],
  add(k, x, y, z) {
    if (!pocket.wants(k)) return false;
    gear.bits = [...(gear.bits || []), k];
    sfx.chime();
    confetti(x, y, z, ['#fbf7ee', '#f2c65c', '#e98f8f'], 12, starGeo, 2);
    showCoins(k);
    writeSave();
    return true;
  },
  use() {
    gear.bits = [];
    showCoins();
  }
}; // (the feathers she has, after the coins: only those she has, never empty places)
const onScreen = (x, y, z) => {
  const v = new THREE.Vector3(x, y, z).project(camera),
    r = canvas.getBoundingClientRect();
  return [r.left + ((v.x + 1) / 2) * r.width, r.top + ((1 - v.y) / 2) * r.height];
};
/** where a coin lands in her row, or leaves it from: her coin at the top */
function slot() {
  const q = coinRow.querySelector('img.munt'),
    r = (q || coinRow).getBoundingClientRect();
  return [r.left + Math.min(r.width, 34) / 2, r.top + Math.min(r.height, 34) / 2];
}
function flyCoin(from, to, done) {
  const im = new Image();
  im.src = coinImg();
  im.className = 'flycoin';
  im.style.left = from[0] + 'px';
  im.style.top = from[1] + 'px';
  document.body.appendChild(im);
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      im.style.left = to[0] + 'px';
      im.style.top = to[1] + 'px';
      im.style.transform = 'rotate(360deg)';
    })
  );
  setTimeout(() => {
    im.remove();
    done();
  }, 720);
}
const coins = {
  taken: id => takenCoins.has(id),
  claim(id) {
    if (takenCoins.has(id)) return false;
    takenCoins.add(id);
    return true;
  },
  have: () => purse.coins,
  earn(x, y, z, n = 1) {
    confetti(x, y + 0.2, z, ['#f2c65c', '#fbf5ea', '#e0a93a'], 10, starGeo, 2);
    for (let k = 0; k < n; k++)
      setTimeout(() => {
        sfx.peep();
        flyCoin(onScreen(x, y, z), slot(), () => {
          purse.coins++;
          showCoins(true);
          sfx.chime();
        });
      }, k * 220);
  },
  /** pay n coins: they fly from her row to (x, y, z), or to a place on the screen ([sx, sy] as x); false if she has too few */
  spend(n, x, y, z, done) {
    if (purse.coins < n) return false;
    const fly = Math.min(n, 6),
      at = () => (Array.isArray(x) ? x : onScreen(x, y, z)); // (at most six fly: a dear thing should not take ages)
    for (let k = 0; k < fly; k++)
      setTimeout(() => {
        const from = slot();
        purse.coins -= Math.floor((n * (k + 1)) / fly) - Math.floor((n * k) / fly);
        showCoins();
        flyCoin(from, at(), () => {
          sfx.peep();
          if (k === fly - 1 && done) done();
        });
      }, k * 170);
    return true;
  },
  /** has this happened before (in this save)? `mark`: and now it has */
  had(key, mark = false) {
    const h = purse.seen.has(key);
    if (mark) purse.seen.add(key);
    return h;
  },
  /** the first time this happens, a coin */
  reward(key, x, y, z) {
    if (purse.seen.has(key)) return;
    purse.seen.add(key);
    setTimeout(() => coins.earn(x, y, z), 700);
  }
};
/** a coin lying on the ground somewhere (the world's measure): she walks over it, or taps it, and it is hers */
const takenCoins = new Set(); // the coins of this save she has picked up (ids: island and number), so they are not there again
function coinAt(x, z, y = heightAt(x, z) ?? 0, id = null) {
  if (id && takenCoins.has(id)) return null;
  const f = makeFigure('munt', THINGS.munt);
  f.thing = true;
  const o = { f, kind: 'munt', x, z, y: y + 0.02, mode: 'lie', t: 0, age: 0, keep: true, frame: 0, id };
  f.act = () => {
    f.setFrame(0);
    f.tilt = 0;
    f.mesh.scale.x = Math.cos(time * 2.4 + x) * 0.9 + (Math.cos(time * 2.4 + x) >= 0 ? 0.1 : -0.1);
    f.bob = 0.06 + Math.sin(time * 3 + z) * 0.04;
  };
  f.onTap = () => takeCoin(o);
  tapTarget(f.g, () => tapFigure(f), baseTaps, baseSpots);
  fallen.push(o);
  return o;
}
function takeCoin(o) {
  if (o.gone) return;
  if (o.id) takenCoins.add(o.id);
  removeFallen(o);
  coins.earn(o.x, o.y + 0.3, o.z);
}
/* what she wears: bought once, then hers (both sisters may wear it), each sister her own things on */
const wardrobe = { own: new Set(), on: { anna: {}, fenna: {} } };
// (what a sweet from the sweet works did to each sister's drawing, sweetmood.js: never saved)
const sweetOn = {};
const redressBoth = () => {
  girl.redress({ ...wardrobe.on[girl.kid], ...(sweetOn[girl.kid] || {}) });
  zus.redress({ ...wardrobe.on[zus.kid], ...(sweetOn[zus.kid] || {}) });
};
const closet = {
  sweet(extra) {
    sweetOn[girl.kid] = extra;
    redressBoth();
  },
  /** the paper her dress is folded from is another one now (fair.js) */
  newPaper() {
    if (['anna', 'fenna'].some(k => wardrobe.on[k].dress === 'papierjurk')) redressBoth();
  },
  owns: id => wardrobe.own.has(id),
  wearing: id => Object.values(wardrobe.on[girl.kid]).includes(id),
  worn: () => ({ ...wardrobe.on[girl.kid] }),
  /** the shop's counter (shopui.js): the sheet with the mirror and the cards; `keeper(how)` lets the shopkeeper smile, hold up a dress or wave */
  open(keeper = () => {}, island = 'dorp') {
    return openShop({
      island,
      kid: () => girl.kid,
      worn: closet.worn,
      owns: closet.owns,
      wearing: closet.wearing,
      have: coins.have,
      pay: (n, at, done) => coins.spend(n, at, 0, 0, done),
      buy: id => closet.buy(id),
      put: id => closet.put(id),
      coin: coinImg(),
      prices: PRICES,
      sfx,
      keeper
    });
  },
  buy(id) {
    wardrobe.own.add(id);
    closet.put(id);
  },
  /** do both sisters have it on */
  bothWear: id => ['anna', 'fenna'].every(k => Object.values(wardrobe.on[k]).includes(id)),
  /** hers from now on, and on both sisters at once, whoever found it (the pirate's chest, set-palm.js) */
  dressBoth(id) {
    const slot = Object.entries(WEAR).find(([, l]) => l.includes(id))[0];
    wardrobe.own.add(id);
    const has = f => wardrobe.on[f.kid][slot] === id,
      fresh = [girl, zus].filter(f => !has(f));
    for (const k of ['anna', 'fenna']) wardrobe.on[k][slot] = id;
    redressBoth();
    sfx.hop();
    for (const f of fresh) {
      if (f === zus && !zus.out) continue;
      // (sitting in the boat she stays on her bench)
      if (!f.poseName) f.hopV = 2.6;
      confetti(f.x, f.y + (f.lift || 0) + 1, f.z, ['#f4a6c4', '#f2c65c', '#9ed9cf', '#bba6ea'], 14, starGeo, 2.2);
    }
  },
  put(id) {
    const slotOf = Object.entries(WEAR).find(([, l]) => l.includes(id))[0],
      me = wardrobe.on[girl.kid];
    if (me[slotOf] === id) delete me[slotOf];
    else me[slotOf] = id;
    redressBoth();
    girl.hopV = 2.6;
    sfx.hop();
    confetti(girl.x, girl.y + 1, girl.z, ['#f4a6c4', '#f2c65c', '#9ed9cf', '#bba6ea'], 14, starGeo, 2.2);
  }
};
/* how each sister looks (the mirror in her bedroom, mirrorui.js; kids.js setLook): skin, hair, a girl or a boy, glasses. Saved with the game */
const looks = {
  of: who => lookOf(who || girl.kid),
  /** (who: she or her sister, the mirror's two tabs; the one changed hops) */
  set(look, who = girl.kid) {
    setLook(who, look);
    redressBoth();
    showWho();
    // (her sister hops only where she is in the picture and not asleep in bed)
    const f = who === zus.kid ? zus : girl;
    sfx.hop();
    if (f !== girl && (!f.g.visible || /^bed/.test(f.poseName || ''))) return;
    f.hopV = 2.6;
    confetti(f.x, f.y + 1, f.z, ['#f4a6c4', '#f2c65c', '#9ed9cf', '#bba6ea'], 12, starGeo, 2.2);
  },
  /** the mirror's sheet; `done` when it closes */
  open(done) {
    return openMirror({
      kid: () => girl.kid,
      sib: () => zus.kid,
      look: who => lookOf(who),
      set: looks.set,
      worn: who => ({ ...wardrobe.on[who] }),
      sfx,
      done
    });
  }
};
/* ---------------- the end of the story: home to bed ----------------
   After the castle's feast the girls fall asleep. The picture dips to dark; their unicorn, wings out, flies them home through
   the night (both on its back, asleep), slowly over the sea and the islands, the camera wide and following. Over the house
   the picture dips again: they are in their beds, and the dream cloud comes: an egg. The story begins again: her clothes,
   coins and tools stay; the unicorn hatches and grows anew, and the castle sleeps again until the next time */
let homeTrip = null;
/** what a new story round forgets: the castle's puzzles, gates and keys, its chests and gold, the magic and the feast */
const RESET_KEYS = [
  ...CASTLE_MARKS,
  'pompoen',
  'nest',
  'magie',
  'feest',
  'poort-1',
  'poort-2',
  'poort-3',
  'poort-top',
  'sleutel-1',
  'sleutel-2',
  'sleutel-3',
  'trap-gezien',
  'toren-uitzicht',
  'kist-0',
  'kist-1',
  'kist-2',
  'goud-0',
  'goud-1',
  'goud-2',
  'goud-3',
  'goud-4',
  'goud-5',
  'goud-6',
  'goud-7',
  'goud-8',
  'goud-9'
];
function goHome() {
  if (homeTrip) return;
  const castle = sets.find(q => q.name === 'kasteel'),
    dorp = sets.find(q => q.name === 'dorp') || nearby.stubs.find(q => q.name === 'dorp');
  if (!castle || !dorp) return;
  fadeEl.style.transition = 'opacity .6s linear';
  fadeEl.style.opacity = 1;
  // (a stub's spots are written [x, z, height])
  const door = (sets.includes(dorp) ? dorp.spots.door : dorp.spots.door && [dorp.spots.door[0], dorp.spots.door[2], dorp.spots.door[1]]) || [dorp.ox, 0, dorp.oz],
    A = [castle.ox - 4, castle.oz + 6],
    B = [door[0], door[2] + 2.5],
    T = 24; // (slow: Oscar, "make sure it doesnt feel rushed")
  homeTrip = { t: -0.7, A, B };
  // (while the picture goes dark the camera stays where it is: given the far castle at once it raced off over the world
  // while it could still be seen; the continuity watchdog saw it, 2026-12-04)
  const FLY_SHOT = { span: 26, tall: 16, rise: 0.4, riseTall: 0.55, ly: 3, dof: 0.15, range: 7, fx: 1, fz: 1, lag: 1 };
  const trip = {
    look: [camLook.x, camLook.z],
    rate: 0.7,
    shot: Object.fromEntries(SHOT_KEYS.map(k => [k, cam[k]])),
    step(dt) {
      const q = homeTrip;
      q.t += dt;
      if (q.t < 0) return;
      if (!q.started) {
        q.started = true;
        trip.shot = { ...FLY_SHOT };
        fadeEl.style.opacity = 0;
        if (ride.on) dismount(true);
        eve = eveTarget = 1;
        skyIcon(true);
        uni.away = false;
        uni.g.visible = true;
        uni.become(uniSpec());
        uni.flapping = true;
        mama.g.visible = true;
        mama.flapping = true;
        mama.busy = true;
        zus.out = true;
        standOn(castle);
        camCut = true;
        sfx.whoosh();
      } // (flapping: her big wings beat, as when she flies with her: stepFlight)
      const k = Math.min(1, q.t / T),
        e = k * k * (3 - 2 * k),
        x = A[0] + (B[0] - A[0]) * e,
        z = A[1] + (B[1] - A[1]) * e + Math.sin(k * Math.PI) * 6,
        alt = 2.2 + Math.sin(k * Math.PI) * 4.5 - k * 1.2,
        face = B[0] < A[0] ? -1 : 1;
      // side by side over the sea: the baby with her in front, her mama with her sister a little behind and higher
      const mx = x - face * 1.9,
        mz = z - 0.9,
        malt = alt + 0.5 + Math.sin(q.t * 1.1) * 0.12;
      for (const [u, ux, uz, ua] of [
        [uni, x, z, alt],
        [mama, mx, mz, malt]
      ]) {
        u.x = ux;
        u.z = uz;
        u.floatY = u.y = WATER_Y;
        u.lift = ua - WATER_Y;
        u.face = face;
        u.view = 'side';
        u.busy = true;
      }
      for (const [f, u] of [
        [girl, uni],
        [zus, mama]
      ]) {
        const st = seatOf(u);
        f.x = u.x - face * st[3];
        f.z = u.z + 0.06;
        f.floatY = f.y = WATER_Y;
        f.lift = u.lift + st[0];
        f.poseName = 'ride';
        f.view = 'side';
        f.face = face;
        f.asleep = true;
        f.dozing = true;
        f.g.visible = true;
      }
      trip.look = [x, z];
      trip.shot.ly = alt * 0.7;
      if (Math.floor(q.t * 0.7) !== Math.floor((q.t - dt) * 0.7))
        confetti(x - face * 1.2, alt + 0.6, z, ['#fbf7ee', '#e2d8f4', '#f2c65c'], 4, starGeo, 1); // a trail of little stars
      if (k >= 1 && !q.down) {
        q.down = true;
        fadeEl.style.opacity = 1;
        setTimeout(toBed, 700);
      }
    }
  };
  const toBed = () => {
    stopPlay();
    homeTrip = null;
    fadeEl.style.transition = 'opacity 1.2s linear';
    uni.flapping = false;
    mama.flapping = false;
    for (const f of [girl, zus, uni, mama]) {
      f.floatY = undefined;
      f.lift = 0;
      f.asleep = false;
      f.dozing = false;
      f.poseName = null;
      f.lean = 0;
    }
    // a new beginning: the story starts again; what she owns stays
    quest.stage = 'dream';
    gear.wings = false;
    gear.feathers = [];
    gear.bits = [];
    gear.potion = false;
    gear.metWitch = false;
    delete gear.sawPumpkin;
    delete gear.sawCave;
    delete gear.sawMural;
    delete gear.bridgeDown;
    delete gear.parrotOar;
    delete gear.rainbowWake;
    delete gear.cubsHome;
    delete gear.cubMask;
    delete gear.metCub;
    delete gear.biscuitOpen;
    delete gear.wingTry;
    delete gear.treasureMap;
    delete gear.boatTry;
    delete gear.sawMama;
    delete gear.babyFell;
    delete gear.star;
    delete gear.fair;
    delete gear.cliff;
    delete gear.sweets;
    delete gear.lambDown;
    delete gear.paper;
    delete gear.wrapped;
    delete gear.scarf; // (hers alone: the next baby gets its own)
    delete gear.picnic;
    delete gear.storm;
    delete gear.penFriends;
    delete gear.foalFriend;
    delete gear.sawLeap;
    delete gear.cakes;
    delete gear.melk;
    delete gear.aardbei;
    gear.cycle = (gear.cycle || 0) + 1;
    // (her baby goes to live in the village's pen, and the next egg will be a baby in the next coat: she herself keeps
    // her own coat tonight, by the bed, and the new one is put on when she has walked out: wearCoat below)
    const was = gear.coat || 0;
    gear.herd = [...(gear.herd || []), was].slice(-12);
    gear.coat = was + 1;
    gear.island = false;
    gear.boat = 'strand'; // (the rainbow island goes down under the sea again, to rise under her boat once more, and the boat is back at the beach: voyage.js, boat.js)
    for (const k of RESET_KEYS) purse.seen.delete(k); // (the gates on the stair down again, the treasure chests full, the gold heaps whole)
    zus.out = false;
    showCoins();
    writeSave();
    /* home, in the night: both asleep in their beds; her unicorn stands by her bed a while, then walks out of the room
       (Oscar: "would also be nice if we see the unicorn in the house standing next to the bed ... and then walk out of the
       house. only then do they start the dream"). Only then the dream cloud */
    const home = sets.find(q => q.name === 'huis'),
      b = home.beds[girl.kid],
      side = b[2] > 0 ? 1 : -1,
      by = home.bedY || 0,
      mid = [(home.beds.anna[0] + home.beds.fenna[0]) / 2, b[1]];
    const lie = () => {
      girl.x = b[0];
      girl.z = b[1];
      girl.floatY = girl.y = by;
      girl.lift = home.lie;
      girl.lean = b[2];
      girl.poseName = side > 0 ? 'bedL' : 'bedR';
      girl.view = 'front';
      girl.asleep = true;
    };
    const stand = [b[0] + side * 1.05, b[1] + 0.95],
      out = [mid[0] + side * 0.3, b[1] + 3.9];
    // (mama by the bed, her baby in front of her, a little nearer the camera)
    const pair = [
      [mama, stand],
      [uni, [stand[0] - side * 0.15, stand[1] + 0.75]]
    ];
    standOn(home);
    lie();
    uni.away = false;
    uni.g.visible = true;
    mama.g.visible = true;
    uni.become(babySpec(was, true));
    for (const [u, p] of pair) {
      u.busy = true;
      [u.x, u.z] = p;
      u.y = by;
      u.floatY = undefined;
      u.face = -side;
      u.view = 'side';
    }
    camCut = true;
    fadeEl.style.opacity = 0;
    setTimeout(() => {
      fadeEl.style.transition = FADE0;
    }, 1300); // (and the doors' quick fade back after)
    const scene = {
      mama: true,
      t: 0,
      look: [(b[0] + mid[0]) / 2, b[1] + 0.4],
      rate: 0.5,
      shot: { span: 7.4, tall: 5.4, rise: 0.3, riseTall: 0.44, ly: 0.6, fx: 1, fz: 1, lag: 1 },
      step(dt) {
        const t = (scene.t += dt);
        lie();
        if (t < 4.6) {
          for (const [u] of pair) {
            u.face = -side;
            u.view = 'side';
          }
          if (t > 2 && t - dt <= 2) {
            mama.lean = -side * 0.12;
            mama.hopV = 0.8;
          }
          if (t > 2.5 && t - dt <= 2.5) {
            uni.hopV = 1.6;
            sfx.neigh();
          }
          if (t > 2.8) mama.lean *= Math.exp(-dt * 3);
        } // (mama bends her head to her a moment; the baby gives a little hop)
        else if (t < 5.4) {
          mama.lean = 0;
          for (const [u] of pair) u.view = 'front';
        } // (they turn round)
        else
          for (const [u, , lag] of [
            [uni, 0, 0],
            [mama, 0, 0.5]
          ]) {
            if (t < 5.4 + lag) continue;
            const dx = out[0] - u.x,
              dz = out[1] - u.z,
              d = Math.hypot(dx, dz); // and walk slowly out at the front of the room, the baby first
            if (d > 0.05) {
              const st = Math.min(d, 1.05 * dt);
              u.x += (dx / d) * st;
              u.z += (dz / d) * st;
              u.strolling = true;
              u.dirX = dx / d;
              u.dirZ = dz / d;
              u.view = viewFor(u);
              if (Math.abs(dx) > 0.1) u.face = Math.sign(dx);
            } else u.strolling = false;
            if (u.z > b[1] + 2.9 && u.g.visible) {
              u.strolling = false;
              u.g.visible = false;
              if (u === mama) {
                scene.gone = true;
                sfx.door(false);
              }
            }
          }
        if (scene.gone && t > (scene.goneAt ??= t) + 2.4) {
          stopPlay();
          for (const [u] of pair) {
            u.busy = false;
            u.strolling = false;
          }
          uni.away = true;
          wearCoat();
          uni.become(FIGS.baby);
          // the quiet room a while, both asleep, before the dream comes (Oscar: "more time between the unicorns leaving
          // ... and the start of the dream")
          home.sleep(girl.kid, 5);
          writeSave();
        }
      }
    };
    uni.dirX = mama.dirX = 0;
    uni.dirZ = mama.dirZ = 1;
    play(scene);
  };
  play(trip);
}

/* ---------------- she rides her unicorn ----------------
   She stays a baby the whole game (Oscar, 2026-11-28: "the baby unicorn can definitly carry one girl"), and from the
   moment she has hatched a round button bottom right (her head) puts the girl on her back: she rides wherever she walks,
   faster; the button again and she slides off. A toy or a door gets her off first. Riding is a way of walking, not a
   toy: taps still go where she rides. Where a rider sits is the drawing's own (figures.js `seat`) */
const ride = { on: false, t: 0, moving: false };
const seatOf = f => (f.spec && f.spec.seat) || [0.8, 0.84, 0.56, 0.08];
function mount() {
  if (ride.on || !hatched() || uni.away || uni.waits || playing || through || flight.on) return;
  if (inHand) {
    const d = inHand.drop;
    inHand = null;
    d();
  }
  ride.on = true;
  ride.t = 0;
  ride.view = 'side';
  uni.busy = true;
  target = null;
  uni.become(uniSpec());
  sfx.neigh();
  confetti(girl.x, girl.y + 1, girl.z, ['#f4a6c4', '#f8dde4'], 8, starGeo, 1.8);
}
function dismount(quick) {
  if (!ride.on) return;
  ride.on = false;
  uni.busy = false;
  uni.lift = 0;
  girl.lift = 0;
  girl.poseName = null;
  girl.view = 'front';
  uni.become(uniSpec());
  if (!quick) {
    const side = [
      [girl.face * 0.9, 0.2],
      [-girl.face * 0.9, 0.2],
      [0, 0.8]
    ]
      .map(([dx, dz]) => [girl.x + dx, girl.z + dz])
      .filter(([x, z]) => heightAt(x, z) !== null && free(x, z, heightAt(x, z), uni))
      // (beside her on the same ground if there is room: on top of a rock not down below it)
      .sort((a, b) => (Math.abs(heightAt(...a) - girl.y) > 0.4) - (Math.abs(heightAt(...b) - girl.y) > 0.4))[0];
    if (side) [uni.x, uni.z] = side;
    girl.hopV = 2.4;
    sfx.hop();
  }
}
function stepRide(dt) {
  if (!ride.on) return;
  ride.t += dt;
  const k = Math.min(1, ride.t / 0.3);
  ride.moving = girl.walking;
  girl.walking = false; // (she sits; the unicorn walks)
  // which way they are seen, as when she walks: from the side, coming towards us, going away
  if (ride.moving) ride.view = viewFor(girl);
  uni.dirX = girl.dirX;
  uni.dirZ = girl.dirZ;
  uni.face = girl.face;
  uni.view = ride.view;
  uni.lift = flight.alt;
  const [sSide, sFront, sBack, sAlong] = seatOf(uni);
  if (ride.view === 'side') {
    uni.x = girl.x + girl.face * sAlong;
    uni.z = girl.z - 0.06;
    girl.poseName = 'ride';
    girl.view = 'side';
    girl.lift = sSide * k + Math.sin(k * Math.PI) * 0.4 + flight.alt;
  } else {
    uni.x = girl.x;
    uni.z = girl.z + 0.1;
    girl.poseName = null;
    girl.view = ride.view;
    girl.lift = (ride.view === 'front' ? sFront : sBack) * k + Math.sin(k * Math.PI) * 0.4 + flight.alt;
  } // (from the front or the back she sits just behind the unicorn's card: her legs are hidden, her body shows above)
}
const rideBtn = document.getElementById('ride');
/* the two buttons are cut from paper like everything else: the unicorn's own head, and one of her wings */
function paintRideBtn() {
  const head = cutout(FIGS.baby.w, FIGS.baby.h, c => FIGS.baby.draw(c, 0), PAPER, 1.5),
    out = document.createElement('canvas');
  out.width = out.height = 128;
  out.getContext('2d').drawImage(head, 104 * 1.5, 12 * 1.5, 116 * 1.5, 116 * 1.5, 0, 0, 128, 128);
  if (rideBtn) rideBtn.style.backgroundImage = `url(${out.toDataURL()})`;
}
paintRideBtn(); // (in her own coat: again when it changes, wearCoat)
const wingIcon = () =>
  cutout(
    120,
    100,
    g => {
      drawWing(g, 108, 84, 76); // (round and soft, like every wing in the game: wing.js)
    },
    PAPER,
    1.4
  );
if (rideBtn)
  rideBtn.addEventListener('click', e => {
    e.stopPropagation();
    if (ride.on) {
      if (!flight.on) dismount();
    } else mount();
  });
function showRide() {
  if (!rideBtn) return;
  const can = hatched() && !uni.away && !uni.waits && !playing && !inHand?.seat && !rideOff.state().shown && !through && !flight.on;
  rideBtn.hidden = !can;
  rideBtn.classList.toggle('on', ride.on);
}
/* the wings: once the unicorn has hatched (she wants to fly to the castle's tower), three birds each let a feather drift down the first time she taps them (the owl
   in the forest, the gull on the beach, the peacock at the castle; again whenever that feather is still missing). She
   picks it up by walking over it; the feathers she has show after her coins. Given all three, the witch brews them into
   wings (folk.js): giveWings */
const BIRDS = ['uil', 'meeuw', 'papegaai']; // (the parrot's, not the peacock's: the castle can only be reached by flying, with the wings)
/* the baby knows what is next (Oscar, 2026-11-29: "no hint at all for the kids"): a tap on her and, while the story has a
   next step, she thinks of it in a bubble: the treasure on the beach (the snorkel), the oars under the waves, the boat,
   the bird whose feather is still missing, the witch (to brew the wings), the castle. Made once here: she goes everywhere */
const hintS = { figure: (name, spec) => makeFigure(name, spec), sfx, eve: () => eve };
const HINTS = {
  ei: EGG,
  grot: CAVE,
  nacht: THOUGHTS.nacht,
  pompoen: THOUGHTS.pompoen,
  paddenstoel: WISH.paddenstoel,
  wantje: WISH.wantje,
  knoop: WISH.knoop,
  nest: LOST.NEST,
  vuurtoren: LOST.LIGHTHOUSE,
  lamp: LOST.LAMPHAND,
  golfster: LOST.STAR_SEA,
  ster: LOST.STAR,
  ko: KAPITEIN,
  schat: CHEST,
  bellen: LOST.BUBBLES,
  roeispanen: THOUGHTS.roeispanen,
  boot: THOUGHTS.boot,
  uil: ANIMALS.uil,
  meeuw: ANIMALS2.meeuw,
  emmers: LOST.BUCKETS,
  papegaai: ANIMALS2.papegaai,
  heks: STORYCARDS.heks,
  vleugeltjes: LOST.BABY_WINGS,
  vleugels: THOUGHTS.vleugels,
  kasteel: THOUGHTS.kasteel,
  mamaster: LOST.MAMA_KEY
};
const hintBubbles = Object.fromEntries(
  Object.entries(HINTS).map(([k, spec]) => [k, bubbleOver(hintS, 'babydenkt-' + k, spec, k === 'heks' ? 2 : 0, 1.35)])
);
let hintsShown = 0,
  hintLast = null;
/** what is next: [where to go, what is there]. The fortune-teller shows the first, and the second when she is asked again in
 *  the same visit (Oscar, 2026-12-22: "think carefully about ... what hints the fortune teller gives"). Never how a puzzle
 *  is solved. docs/plan/story.md, "The lost star" */
function nextHints() {
  if (quest.stage === 'dream' || quest.stage === 'zoek') return ['grot'];
  if (quest.stage === 'ei') {
    if (eggNest) return ['nacht'];
    const opened = purse.seen.has('pompoen');
    if (!opened && !gear.metWitch) return ['heks'];
    if (!opened && !gear.potion) {
      const miss = BITS3.filter(b => !(gear.bits || []).includes(b));
      return miss.length ? miss : ['heks'];
    }
    return opened ? ['nest', 'nacht'] : ['pompoen', 'nest'];
  }
  if (!hatched()) return null;
  if (!LOST.starPast(gear, 'seen')) return ['vuurtoren', 'lamp'];
  // (the boat first: only sitting in it do they find that it has no oar, and then Captain Ko calls)
  if (!gear.oars && !gear.boatTry && !gear.snorkel && !gear.treasureMap) return ['boot', 'golfster'];
  if (!gear.oars) return gear.snorkel ? ['bellen', 'roeispanen'] : ['ko', 'schat'];
  if (!gear.island) return ['boot', 'golfster'];
  if (!LOST.starPast(gear, 'worn')) return ['ster'];
  // (the star is hers: the sea lies open; the castle by boat, until they know it takes wings: fair-cliff.js)
  if (gear.fair && !gear.sawMama && !gear.wings) return ['boot', 'kasteel'];
  if (!gear.wings) {
    if (!gear.feathers.includes('papegaai')) return ['papegaai'];
    if (!gear.wingTry && !feathers.all()) return ['heks', 'vleugeltjes'];
    if (!gear.feathers.includes('meeuw')) return ['meeuw', 'emmers'];
    if (!gear.feathers.includes('uil')) return ['uil', 'nacht'];
    return ['heks', 'vleugels'];
  } // (the parrot's first, then the witch, who asks for the gull's and the owl's, then the witch again)
  return ['kasteel', 'mamaster'];
}
const nextHint = () => {
  const h = nextHints();
  return h ? h[0] : null;
};
/** the fortune-teller cat's crystal ball (set-kat.js): what is next comes up in a bubble over `fig` (Oscar: the baby's hint at
 *  every tap was too easy; now she has to go back to the village for it). `again`: how many times she has asked before in this
 *  visit. Gives the hint's name */
function houseHint(fig, up, side = 1, size = 1, again = 0) {
  const all = nextHints();
  if (!all) return null;
  const k = all[again % all.length];
  for (const b of Object.values(hintBubbles)) {
    b.hide();
    b.fig.g.scale.setScalar(1);
  }
  hintBubbles[k].show(4.5, fig, up, side);
  hintBubbles[k].fig.g.scale.setScalar(size);
  hintsShown++;
  hintLast = k;
  return k;
}
function stepHints(dt) {
  towerThought.step(dt);
  for (const b of Object.values(hintBubbles)) b.step(dt);
}
const feathers = {
  wants: bird =>
    hatched() &&
    !gear.wings &&
    (bird === 'papegaai' || gear.wingTry || gear.feathers.length >= 2) &&
    !gear.feathers.includes(bird) &&
    !fallen.some(o => o.kind === 'veer-' + bird && !o.gone), // (the gull's and the owl's only after the witch tried the parrot's and asked for them, Oscar 2026-11-30: folk.js; an old save that has two already goes on)
  drop(bird, x, y, z) {
    dropFrom('veer-' + bird, new THREE.Vector3(x, heightAt(x, z) ?? 0, z), y, 'leaf');
  },
  have: () => [...gear.feathers],
  /** show or hide the feather in her hair (while a film flies it into the witch's pot); where it is, for the film's start */
  inHair(bird, on = true) {
    if (on) hairOff.delete(bird);
    else hairOff.add(bird);
  },
  hairAt(bird) {
    const f = hairFeathers[bird];
    return f && f.g.visible ? [f.x, f.y + 0.2, f.z] : null;
  },
  all: () => BIRDS.every(b => gear.feathers.includes(b)),
  /** a big feather let go over her head: it rocks down to her like a real one, left, right, left, right, and is hers when it
   *  reaches her hands (Oscar, 2026-11-30: the parrot's, "a bit larger and fall like a real father") */
  floating: () => floaters.length > 0,
  float(bird, x, y, z) {
    const f = makeFigure('veer-zweeft-' + bird + floaters.length, THINGS['veer-' + bird]);
    f.thing = true;
    f.g.scale.setScalar(2.4);
    const q = { f, bird, t: 0, x, y, z, tilt: 0 };
    f.act = () => {
      f.setFrame(0);
      f.tilt = q.tilt;
    };
    floaters.push(q);
    sfx.flutter();
  }
};
const floaters = [];
/* the feathers she has are worn in her hair, sticking up behind her head (Oscar, 2026-12-02: "the feather after getting it
   from the parrot should be worn by the character in hair"), one beside the other in a little fan, till the witch makes the
   wings. A film that sends one into the pot hides it there meanwhile (feathers.inHair(bird, false)) */
const hairFeathers = {},
  hairOff = new Set();
function stepHairFeathers() {
  const worn = hatched() && !gear.wings ? BIRDS.filter(b => gear.feathers.includes(b) && !hairOff.has(b)) : [];
  if (!worn.length && !Object.keys(hairFeathers).length) return;
  const on = girl.g.visible && worn.length;
  let top = null;
  if (on) {
    girl.g.updateMatrixWorld(true);
    top = girl.point(kidPoints(girl.kid, girl.view, girl.poseOf(girl.frame), girl.frame).top);
  }
  BIRDS.forEach(b => {
    const i = worn.indexOf(b);
    let f = hairFeathers[b];
    if (!on || i < 0) {
      if (f) f.g.visible = false;
      return;
    }
    if (!f) {
      f = hairFeathers[b] = makeFigure('veer-haar-' + b, THINGS['veer-' + b]);
      f.thing = true;
      // (in her hair: it belongs on her card, watch.js)
      f.with = girl;
      f.g.scale.setScalar(1.5);
      f.act = () => {
        f.setFrame(0);
        f.tilt = f.lean2 || 0;
      };
    }
    const back = girl.view === 'side' ? -(girl.face || 1) : 0,
      k = i - (worn.length - 1) / 2;
    f.g.visible = true;
    f.face = 1;
    f.x = top.x + back * 0.1 + k * 0.09;
    f.z = top.z - 0.03;
    f.floatY = f.y = top.y - 0.2;
    f.lean2 = (back ? back * 0.45 : 0) - k * 0.35;
  });
}
function stepFloaters(dt) {
  stepHairFeathers();
  for (const q of [...floaters]) {
    q.t += dt;
    const h = hands0(),
      sw = Math.sin(q.t * 2.3);
    // it sways from side to side, tilting into each swing, sinking slowly, and drifts in towards her hands
    q.y -= dt * (0.42 + Math.abs(sw) * 0.25);
    q.x += (h.x - q.x) * Math.min(1, dt * 0.9);
    q.z += (h.z + 0.08 - q.z) * Math.min(1, dt * 0.9);
    q.f.x = q.x + sw * 0.55;
    q.f.z = q.z;
    // The parrot and gull drop their feathers straight into her hair. Catch it at
    // the crown instead of letting it drift down behind her face.
    const crown =
      (q.bird === 'papegaai' || q.bird === 'meeuw') &&
      Math.abs(q.f.x - girl.x) < 0.48 &&
      Math.abs(q.z - girl.z) < 0.6 &&
      q.y <= girl.y + girl.H * 0.92;
    q.f.floatY = q.f.y = q.y + (1 - Math.abs(sw)) * 0.12;
    q.tilt = -Math.cos(q.t * 2.3) * 0.55;
    q.f.face = 1;
    q.f.g.visible = true;
    if (crown || q.y <= h.y + 0.05 || q.t > 9) {
      floaters.splice(floaters.indexOf(q), 1);
      scene.remove(q.f.g);
      q.f.dispose();
      figures.splice(figures.indexOf(q.f), 1);
      if (!gear.feathers.includes(q.bird)) gear.feathers.push(q.bird);
      girl.hopV = 2;
      sfx.chime();
      confetti(h.x, h.y + 0.3, h.z, ['#fbf7ee', '#f2c65c', '#bba6ea'], 14, starGeo, 2);
      showCoins(true);
      writeSave();
    }
  }
}
const hands0 = () => holdPoint(girl);
function takeFeather(o) {
  if (o.gone) return;
  removeFallen(o);
  const bird = o.kind.slice(5);
  if (!gear.feathers.includes(bird)) gear.feathers.push(bird);
  sfx.chime();
  confetti(o.x, o.y + 0.4, o.z, ['#fbf7ee', '#f2c65c', '#bba6ea'], 10, starGeo, 1.8);
  showCoins(true);
  writeSave();
} // (no more floating: the parrot's feather simply is hers until the witch sees it. Oscar, 2026-11-30)
/* the parrot's feather is magic (Oscar, 2026-11-30: "somehow we need to get the idea to go to the witch"): her baby sniffs
   it and floats up off the ground for a moment, wobbling, and plops down on its bottom; then it thinks of the witch, who
   makes magic out of things */
const floatToy = {
  cinema: true,
  look: [0, 0],
  rate: 1.4,
  shot: { span: 6, tall: 4.2, rise: 0.2, riseTall: 0.3, ly: 0.6, fx: 1, fz: 1, lag: 1, min: 4, dof: 0.7, range: 2.4 },
  t: 0,
  floats: 0,
  step(dt) {
    const t = (floatToy.t += dt);
    uni.busy = true;
    floatToy.look = [(girl.x + uni.x) / 2, (girl.z + uni.z) / 2];
    if (t < 0.8) {
      uni.face = Math.sign(girl.x - uni.x) || 1;
      if (Math.floor(t * 5) !== Math.floor((t - dt) * 5)) {
        uni.hopV = 0.5;
        sfx.peep();
      }
    } // (sniff, sniff)
    else if (t < 3.2) {
      const k = (t - 0.8) / 2.4,
        up = Math.sin((Math.min(1, k * 1.6) * Math.PI) / 2) * 0.9;
      uni.lift = up + Math.sin(t * 9) * 0.05;
      uni.lean = Math.sin(t * 5) * 0.25;
      if (t - dt < 0.8) {
        sfx.chime();
        confetti(uni.x, uni.y + 0.5, uni.z, ['#D8574F', '#5B8FD0', '#F2CF5B', '#fbf7ee'], 14, starGeo, 1.6);
      }
      if (Math.floor(t * 4) !== Math.floor((t - dt) * 4))
        confetti(uni.x, uni.y + uni.lift + 0.2, uni.z, ['#fbf7ee', '#f2c65c'], 2, starGeo, 0.6);
    } else if (t < 3.5) {
      uni.lift = Math.max(0, uni.lift - dt * 5);
      uni.lean = 0;
    } else if (t - dt < 3.5) {
      uni.lift = 0;
      sfx.thud();
      uni.hopV = 1.2;
      confetti(uni.x, uni.y + 0.1, uni.z, ['#e9d8b8', '#fbf5ea'], 8, undefined, 1.1);
    } else if (t > 4.1 && t - dt <= 4.1) {
      for (const b of Object.values(hintBubbles)) b.hide();
      hintBubbles.heks.show(3.6, uni, null, uni.face < 0 ? -1 : 1);
      hintLast = 'heks';
    } else if (t > 7.6) {
      uni.busy = false;
      uni.lean = 0;
      stopPlay();
    }
  }
};
function featherFloat() {
  floatToy.t = 0;
  floatToy.floats++;
  floatToy.look = [uni.x, uni.z];
  play(floatToy);
}
function giveWings() {
  gear.wings = true;
  gear.feathers = [];
  showCoins();
  uni.become(uniSpec());
  uni.hopV = 3.2;
  sfx.neigh();
  sfx.chime();
  confetti(uni.x, uni.y + 1.4, uni.z, ['#fbf7ee', '#e2d8f4', '#bba6ea', '#f2c65c'], 30, starGeo, 3);
  coins.reward('vleugels', uni.x, uni.y + 1.8, uni.z);
}
/* ---------------- flying ----------------
   Riding a unicorn with wings, a second round button shows (the wings): a tap and up they go, high over the trees, the
   camera wide and following, big paper wings beating. In the air a tap anywhere is only where to fly (no toys, no doors),
   over the water too, over the islands only. The same button lands: straight down where there is ground to stand on, or
   first to the nearest such ground. While flying it is the only button (Oscar, in the pixel game: one button to land) */
// `h`: how high her feet are, `to`: how high they should be (null: on the ground, or a film flies her); `low`: the ground under
// her without the rock, `rise`: how much higher than usual over that she flies, because of the rock (peaks.js); `go`: how
// fast she may go beside a wall
const flight = {
    on: false,
    alt: 0,
    landing: false,
    landAt: null,
    flights: 0,
    h: null,
    to: 0,
    low: 0,
    rise: 0,
    up: false,
    under: false,
    go: 1
  },
  peaks = makePeaks(() => sets),
  // (over the tips of the ordinary trees; what is higher says so itself: S.peak)
  ALT = 4.2,
  OUTSIDE = new Set([
    'huis',
    'hol',
    'grot',
    'winkel',
    'kat',
    'boomhut',
    'blokhut',
    'kasteelzaal',
    'kasteeltoren',
    'schatkamer',
    'kasteeltrap',
    'kasteelpuzzel1',
    'kasteelpuzzel2',
    'kasteelpuzzel3',
    'duik',
    'vijverduik',
    'kersthuis',
    'schouwburg',
    'kippenhok',
    'heksenkamer',
    'breiwinkel',
    'feestwinkel',
    'bladwinkel',
    'badwinkel',
    'maan',
    'diepzee'
  ]);
const flyBtn = document.getElementById('fly');
if (flyBtn) flyBtn.style.backgroundImage = `url(${wingIcon().toDataURL()})`;
function bounds() {
  let x0 = 1e9,
    z0 = 1e9,
    x1 = -1e9,
    z1 = -1e9;
  for (const s of [...sets, ...nearby.stubs])
    if (!OUTSIDE.has(s.name) && s.box) {
      x0 = Math.min(x0, s.box[0]);
      z0 = Math.min(z0, s.box[1]);
      x1 = Math.max(x1, s.box[2]);
      z1 = Math.max(z1, s.box[3]);
    }
  return [x0 - 4, z0 - 4, x1 + 4, z1 + 4];
}
const landable = (x, z) => {
  const fl = floorAt(x, z);
  return (
    !!fl &&
    !fl.swim &&
    !OUTSIDE.has(fl.set.name) &&
    // (an island may keep some of its ground closed to a landing: the castle's, under the mist: castleland.js)
    (!fl.set.mayLand || fl.set.mayLand(x - fl.set.ox, z - fl.set.oz)) &&
    // (nor down through a roof)
    (flight.under || !peaks.cover(x, z)) &&
    free(x, z, fl.h)
  );
};
function nearestLand() {
  if (landable(girl.x, girl.z)) return [girl.x, girl.z];
  // over an island that keeps some ground closed she comes down on that same island, at the nearest open place, however far
  // it is from there: never over on the neighbour's (docs/islands/kasteel-plan.md, "Enchanted mist and flight")
  const over = sets.find(
    s => s.mayLand && !s.sunk && girl.x > s.box[0] && girl.x < s.box[2] && girl.z > s.box[1] && girl.z < s.box[3]
  );
  if (over) {
    let best = null,
      bd = 1e9;
    for (let x = over.box[0]; x < over.box[2]; x += 0.5)
      for (let z = over.box[1]; z < over.box[3]; z += 0.5) {
        const d = Math.hypot(x - girl.x, z - girl.z);
        if (d < bd && landable(x, z)) {
          bd = d;
          best = [x, z];
        }
      }
    if (best) return best;
  }
  for (let r = 0.5; r < 40; r += 0.5)
    for (let a = 0; a < 24; a++) {
      const x = girl.x + Math.cos((a / 24) * 6.283) * r,
        z = girl.z + Math.sin((a / 24) * 6.283) * r;
      if (landable(x, z)) return [x, z];
    }
  return null;
}
const towerThought = bubbleOver(hintS, 'gedachte-toren-sterren', LOST.TOWER_STARS, 0, 1.9);
// (it shows only at the first flight's end, where the camera has the sun before it)
towerThought.backlit = 1;
function takeOff(first = false) {
  if (!ride.on || !gear.wings || flight.on || playing) return;
  flight.on = true;
  flight.under = peaks.cover(girl.x, girl.z);
  flight.landing = false;
  flight.flights++;
  target = null;
  if (first) {
    // the very first flight is a little film of its own (Oscar, 2026-12-03: "that part feels rushed ... since this is our
    // first time flying, cant we do something cool with the camera"): FIRST below
    // (towards the middle of the island she is on, so the world opens up below them, not the empty sea)
    const b = set && set.box,
      mx = b ? (b[0] + b[2]) / 2 - girl.x : 0,
      mz = b ? (b[1] + b[3]) / 2 - girl.z : 0,
      mid = Math.hypot(mx, mz) > 2,
      dx = mid ? mx : girl.dirX || girl.face || 1,
      dz = mid ? mz : girl.dirZ || 0,
      l = Math.hypot(dx, dz) || 1;
    const keep = shared.towerTop || shared.keepAt,
      kx = keep ? keep[0] - girl.x : 0,
      kz = keep ? keep[1] - girl.z : -1,
      kl = Math.hypot(kx, kz) || 1;
    FIRST_CAM[6][4] = FIRST_CAM[7][4] = Math.PI * 2 + Math.atan2(-kx, -kz) - 0.26;
    flight.castle = [kx / kl, kz / kl];
    flight.intro = { t: 0, x: girl.x, z: girl.z, dx: dx / l, dz: dz / l, rang: {} };
    sfx.neigh();
    return;
  }
  sfx.whoosh();
  sfx.neigh();
  confetti(uni.x, uni.y + 0.5, uni.z, ['#fbf7ee', '#e2d8f4', '#bba6ea'], 14, starGeo, 2.4);
  coins.reward('vliegen', uni.x, uni.y + 2, uni.z);
}
/* The first flight, a film of about eleven seconds (my idea of a special first time, after Oscar's ask). Still on the ground
   her wings open out of the folded one and beat big and slow, the camera close beside them; three strong beats blow
   the dust about, and up they go, slowly, the camera rising with them over the pines; above the wood
   the beats quicken, they climb high with a trail of sparkles, and the camera swings once all the way round them while it
   pulls back, until the whole world lies below; then they glide down to flying height and the girls fly on their own.
   No tap or stick does anything meanwhile, the wing button hides. */
// (then, since 2026-12-22: high up, the star on her baby's ribbon twinkles and pulls towards the castle: we turn to look that
// way, and she thinks of the tower with the stars over it. FIRST.star to FIRST.end)
const FIRST = { open: 1.6, lift: 4.4, climb: 6.4, swing: 9.8, star: 11.6, end: 18.2, far: 7 };
// the camera through it: [time, span, rise, how much of the height it looks up to, turn round them, sharp part]
const FIRST_CAM = [
  // (from the side the witch's film was seen from (folk.js, yaw -0.4), over the tips of the pines before her garden; as
  // they rise the camera comes level with them, by then above the wood)
  [0, 6.6, 0.42, 1, -0.4, 1],
  [FIRST.open, 6.4, 0.4, 1, -0.4, 1],
  [FIRST.lift, 8, 0.2, 1.05, -0.4, 1.6],
  // (up behind them and over the pines first: the turn round them only once the camera is well above the trees)
  [FIRST.climb, 15, 0.5, 0.85, 0.2, 2.4],
  [FIRST.swing, 26, 0.55, 0.85, Math.PI * 2, 3.4],
  [FIRST.star, 20, 0.36, 0.9, Math.PI * 2, 4],
  // (row 6 and 7: turned to look at the castle from behind them; how far is found when the flight begins, takeOff)
  [FIRST.star + 1.9, 11.5, 0.1, 1.02, Math.PI * 2, 5],
  [FIRST.end - 1.2, 11.5, 0.1, 1.02, Math.PI * 2, 5],
  [FIRST.end, 22, 0.42, 0.85, Math.PI * 2, 4]
];
const ease = k => k * k * (3 - 2 * k);
function firstShot(t, alt) {
  let i = 0;
  while (i < FIRST_CAM.length - 2 && t > FIRST_CAM[i + 1][0]) i++;
  const a = FIRST_CAM[i],
    b = FIRST_CAM[i + 1],
    k = ease(clamp((t - a[0]) / (b[0] - a[0]), 0, 1)),
    at = j => a[j] + (b[j] - a[j]) * k,
    // (looking towards the castle: clear air, and sharp all the way there)
    far = ease(clamp((t - FIRST.star) / 1.9, 0, 1)) * (1 - ease(clamp((t - FIRST.end + 1.2) / 1.2, 0, 1)));
  return {
    span: at(1),
    tall: at(1) * 0.62,
    rise: at(2),
    riseTall: at(2) + 0.12,
    ly: alt * at(3),
    yaw: at(4),
    range: at(5),
    dof: 0.6 - 0.55 * far,
    haze: far,
    min: 2,
    fx: 1,
    fz: 1,
    lag: 1
  };
}
/** the height and how far along at time t of the first flight */
function firstPath(t) {
  if (t < FIRST.open) return [0, 0];
  if (t < FIRST.lift) {
    const k = ease((t - FIRST.open) / (FIRST.lift - FIRST.open));
    return [2.2 * k, 0.3 * k];
  }
  if (t < FIRST.swing) {
    const k = ease((t - FIRST.lift) / (FIRST.swing - FIRST.lift));
    return [2.2 + 3 * k, 0.3 + FIRST.far * k];
  }
  const k = ease(clamp((t - FIRST.swing) / (FIRST.star - FIRST.swing), 0, 1));
  return [5.2 + (ALT - 5.2) * k, 0.3 + FIRST.far + 1.2 * k];
}
function stepFirst(dt) {
  const I = flight.intro,
    t0 = I.t;
  I.t += dt;
  const t = I.t,
    once = (at, f) => {
      if (t0 < at && t >= at) f();
    };
  const [alt, along] = firstPath(t),
    [x0, z0, x1, z1] = bounds();
  flight.alt = alt;
  target = null;
  {
    const px = girl.x,
      pz = girl.z;
    girl.x = clamp(I.x + I.dx * along, x0, x1);
    girl.z = clamp(I.z + I.dz * along, z0, z1);
    girl.walking = Math.hypot(girl.x - px, girl.z - pz) > 0.001;
  }
  // the wings: big slow beats on the ground, quicker as they climb, flying's own up high
  uni.beatRate = t < FIRST.open ? 2.6 : t < FIRST.lift ? 3.6 : t < FIRST.swing ? 5.5 : 0;
  if (t < FIRST.lift && Math.floor(t * (uni.beatRate / 6.283)) !== Math.floor(t0 * (uni.beatRate / 6.283))) {
    sfx.flutter();
    if (alt < 0.8)
      confetti(uni.x, (uni.y || 0) + 0.05, uni.z, ['#d8c9a8', '#efe6d4', '#c9e0a8'], 10, undefined, 1.8 - alt);
  }
  once(FIRST.open - 0.3, () => {
    uni.hopV = 2.2;
    sfx.whoosh();
  });
  once(FIRST.lift, () => {
    sfx.whoosh();
    sfx.chime();
  });
  // a rising run of notes as the world opens up, and sparkles behind them
  [0, 1, 2, 3, 4, 5].forEach(i => once(FIRST.lift + 0.6 + i * 0.7, () => sfx.note([523, 587, 659, 784, 880, 1047][i])));
  if (t > FIRST.lift && t < FIRST.star && Math.floor(t * 9) !== Math.floor(t0 * 9))
    confetti(
      uni.x - I.dx * 0.5,
      uni.y + alt + 0.4,
      uni.z - I.dz * 0.5,
      ['#fbf7ee', '#e2d8f4', '#bba6ea', '#f2c65c'],
      2,
      starGeo,
      0.6
    );
  once(FIRST.swing, () => sfx.neigh());
  // the star on the ribbon twinkles, and its sparkles fly off to the castle, one after the other
  if (gear.star === 'worn') {
    const [kx, kz] = flight.castle;
    for (let i = 0; i < 9; i++)
      once(FIRST.star + 1.3 + (i % 3) * 0.32 + Math.floor(i / 3) * 1.5, () => {
        const q = 0.5 + (i % 3) * 1.6;
        confetti(
          uni.x + kx * q,
          uni.y + alt + uni.H * 0.5 + (i % 3) * 0.25,
          uni.z + kz * q,
          ['#fff6d0', '#ffe9a8', '#f2c65c'],
          i % 3 ? 5 : 9,
          starGeo,
          1.1
        );
        sfx.note([1047, 1319, 1568][i % 3]);
      });
    once(FIRST.star + 1.6, () => sfx.neigh());
    once(FIRST.star + 2.0, () => towerThought.show(3.8, uni, null, 1));
  }
  if (t >= FIRST.end) {
    flight.intro = null;
    uni.beatRate = 0;
    girl.walking = false;
    coins.reward('vliegen', uni.x, uni.y + alt + 2, uni.z);
  }
}
function land() {
  if (!flight.on || flight.landing || flight.intro) return;
  flight.landAt = nearestLand();
  if (!flight.landAt) return;
  flight.landing = true;
  target = { x: flight.landAt[0], z: flight.landAt[1] };
  sfx.swish(2);
}
function stepFlight(dt) {
  if (flight.intro) stepFirst(dt);
  const g = girl.y || 0,
    down =
      !flight.on ||
      (flight.landing && Math.hypot(flight.landAt[0] - girl.x, flight.landAt[1] - girl.z) < 0.3);
  if (flight.intro) flight.h = null;
  else if (!down) {
    const top = peaks.over(girl.x, girl.z);
    if (flight.h === null) flight.low = g;
    // (over the rock itself it stays what it was: only she goes up, not the ground she counts from)
    if (top === -Infinity) flight.low = g;
    else if (peaks.roof(girl.x, girl.z) === -Infinity)
      flight.low += ((heightAt(girl.x, girl.z, girl) ?? flight.low) - flight.low) * Math.min(1, dt * 1.7);
    // as high as always, or as the rock asks, going over softly from the one to the other
    const usual = flight.low + ALT,
      q = Math.max(0, 1.2 - Math.abs(usual - top)),
      to = Math.max(usual, top) + (q * q) / 4.8;
    // (with it at once, never trailing behind; only what is still wrong after taking off is made good little by little)
    let off = flight.h === null ? g + flight.alt - to : flight.h - flight.to;
    // (taking off right beside something high no faster than the picture can follow)
    off -= clamp(off * Math.min(1, dt * 1.6), -4.5 * dt, 7 * dt);
    flight.to = to;
    // (taking off right beside something high: up to her usual height no faster than anywhere else, so that the picture keeps up)
    const was = flight.h ?? g + flight.alt;
    flight.h = to + off;
    flight.up = off < -0.3 && to > usual + 0.3;
    if (flight.up) flight.h = Math.min(flight.h, was + (was < usual ? 5 : 6) * dt);
    // (from under a roof: just off the ground till she is out)
    flight.under &&= peaks.cover(girl.x, girl.z);
    if (flight.under) flight.h = Math.min(flight.h, Math.max(g + 0.8, was - 2 * dt));
    flight.alt = Math.max(0, flight.h - g);
  } else {
    // (coming down: from here on she counts from the ground right under her, which may still have been on its way up to her)
    if (flight.h !== null && flight.on) {
      const under = heightAt(girl.x, girl.z, girl) ?? g;
      flight.alt = Math.max(0, flight.h - under);
      girl.y = uni.y = under;
    }
    flight.h = null;
    flight.alt -= Math.min(flight.alt * Math.min(1, dt * 2.4), 8.7 * dt);
    flight.low += (g - flight.low) * Math.min(1, dt * 2.4);
  }
  flight.rise = flight.on && !flight.intro ? Math.max(0, (girl.y || 0) + flight.alt - flight.low - ALT) : 0;
  if (flight.on && flight.landing && down) {
    target = null;
    [girl.x, girl.z] = flight.landAt;
    if (flight.alt < 0.05) {
      flight.on = false;
      flight.landing = false;
      flight.alt = 0;
      sfx.thud();
      confetti(girl.x, girl.y + 0.2, girl.z, ['#d8c9a8', '#efe6d4'], 10, undefined, 1.6);
    }
  }
  if (flight.on) {
    const [x0, z0, x1, z1] = bounds();
    girl.x = clamp(girl.x, x0, x1);
    girl.z = clamp(girl.z, z0, z1);
  } // (in the air: over the islands only)
  // her wings: two paper wings at the unicorn's shoulder, beating while she flies (folded on her side otherwise); her mama's too, when she flies
  // (one pair only: while they are out her drawing has no folded wing, `spread`; the parrot's red try-wings are her only ones)
  uni.spread = beat(uni, wingsG, flight.alt > 0.15 || !!uni.flapping || !!flight.intro, dt) > 0;
  beat(uni, oneWing, !!uni.oneWing, dt);
  if (uni.oneWing) oneWing.scale.multiplyScalar(0.7);
  mama.spread = beat(mama, mamaWings, !!mama.flapping && mama.g.visible, dt) > 0;
}
/** a unicorn's two beating wings, where her drawing says (figures.js `wingAt`). They open out of her folded one (from about
 *  its size, laid back along her side) and fold into it again, in under half a second: the same wing, not a second pair.
 *  `u.beatRate` beats slower or faster than flying's (the first flight's big slow beats). Gives how far open they are */
function beat(u, wg, on, dt) {
  wg.open = clamp((wg.open || 0) + ((on ? 1 : -1) * dt) / 0.45, 0, 1);
  if (!on && wg.open < 0.5) wg.open = 0;
  wg.visible = wg.open > 0;
  if (!wg.visible) return 0;
  const e = wg.open * wg.open * (3 - 2 * wg.open),
    wa = (u.spec && u.spec.wingAt) || [168, 150, 170, 1],
    b = Math.sin(time * (u.beatRate || (u.flapping ? 4 : 7))) * 0.55 * e,
    sc = wa[3] * (0.45 + 0.55 * e),
    [w0, w1] = wg.children;
  if (u.view === 'side') {
    // from the side: both at her shoulder, one behind the other
    w0.position.x = w1.position.x = 0;
    w0.scale.x = w1.scale.x = 1;
    w0.rotation.z = 0.35 * e + b;
    w1.rotation.z = 0.55 * e + b * 0.8;
    // (the near one on her side, in front of her body and behind her rider; the far one behind her)
    w0.position.z = 0.03;
    w1.position.z = -0.03;
    wg.position.set((wa[0] / u.w - 0.5) * u.W * (u.face || 1), (1 - wa[1] / u.h) * u.H, 0);
    wg.scale.set((u.face || 1) * sc, sc, sc);
  } else {
    // from the front or the back: one to each side, beating together
    w0.position.x = -0.3;
    w1.position.x = 0.3;
    w0.scale.x = 1;
    w1.scale.x = -1;
    w0.rotation.z = 0.25 * e + b;
    w1.rotation.z = -(0.25 * e + b);
    w0.position.z = w1.position.z = 0;
    wg.position.set(0, (1 - wa[2] / u.h) * u.H, -0.02);
    wg.scale.set(sc, sc, sc);
  }
  return wg.open;
}
// the beating wings: cut from pearl paper with a lilac underside, like her folded one
// each of the two a lilac wing with a smaller pearl one on it, as the folded wing on her drawing and the wings out of the
// witch's pot: one wing, seen three ways. `two` instead: one wing in each colour (the parrot's red and blue try-wings)
function wingPair(cols = ['#BBA6EA', '#FFFDF8'], two = false) {
  const wg = new THREE.Group();
  wg.visible = false;
  const pts = wingOutline(), // (round and soft: wing.js)
    layer = (k, col, z, dy = 0) => {
      const w = card(
        pts.map(([x, y]) => [-0.6 + (x + 0.6) * k, 0.3 + (y - 0.3) * k + dy]),
        0.015,
        paper(col, { side: THREE.DoubleSide }),
        whiteEdge
      );
      w.position.z = z;
      w.castShadow = true;
      return w;
    };
  if (two) wg.add(layer(1, cols[0], -0.02), layer(0.92, cols[1], 0.02));
  else
    for (let i = 0; i < 2; i++) {
      const g = new THREE.Group();
      g.add(layer(1, cols[0], -0.008), layer(0.8, cols[1], 0.008, 0.05));
      wg.add(g);
    }
  return wg;
}
const wingsG = wingPair(),
  mamaWings = wingPair(),
  oneWing = wingPair(['#5B8FD0', '#D8574F'], true); // (oneWing: the witch's try with only the parrot's feather: two little wings in the parrot's red and blue, folk.js)
uni.g.add(wingsG, oneWing);
mama.g.add(mamaWings);
function showFly() {
  if (!flyBtn) return;
  flyBtn.hidden = !(ride.on && gear.wings && !playing && !through && !flight.intro);
  flyBtn.classList.toggle('on', flight.on);
}
if (flyBtn)
  flyBtn.addEventListener('click', e => {
    e.stopPropagation();
    if (flight.on) land();
    else takeOff();
  });
const handPoint = () => holdPoint(girl);
/** For what she carries: a short glide from where it was into her hands (or out of them), and from then on exactly there.
 *  Never ease a thing after her hands every frame: it trails her as she walks and passes through her as she turns (Oscar,
 *  2026-12-23, the apple and the sprinkler). `start([x, y, z])` as it is taken or let go, `at([x, y, z], dt)` each frame.
 *  It sets off softly and comes to rest softly; `wait()`: it stays where it is as long as that says so */
function glide(secs = 0.22) {
  let from = null,
    t = 0;
  return {
    start(p, s = secs) {
      from = [...p];
      t = 0;
      this.secs = s;
    },
    at(to, dt, wait = false) {
      if (!from) return to;
      if (wait) return [...from];
      t += dt;
      const u = Math.min(1, t / this.secs),
        k = u * u * (3 - 2 * u);
      if (u === 1) return ((from = null), to);
      return to.map((v, i) => from[i] + (v - from[i]) * k);
    }
  };
}
/** where her two hands are, in the world: what she carries goes there. Walking away from the camera her hands are
 *  in front of her, so the point is well behind her card and her back hides what she holds (Oscar, 2026-12-08: "when
 *  walking up while holding something, the object being held is still visible"; the watering can was drawn over her
 *  back). Who carries something nudges it a little towards the camera from here, less than this */
function holdPoint(f) {
  f.g.updateMatrixWorld(true);
  return f.point(
    kidPoints(f.kid, f.view, f.poseOf(f.frame), f.armF != null ? f.armAt : f.frame).hold,
    f.view === 'back' ? -0.2 : 0
  );
}

/* ---------------- toys: something that takes her over for a while (toys.js) ---------------- */
let playing = null,
  playAct = false,
  playTap = false; // (a finger came down, anywhere)
function play(toy) {
  if (ride.on) dismount(true);
  if (inHand?.seat) {
    const d = inHand.drop;
    inHand = null;
    d();
  }
  playing = toy;
  target = null;
  playAct = playTap = false;
}
function stopPlay() {
  steerTo = null;
  playing = null;
  girl.lift = 0;
  girl.lean = 0;
  girl.poseName = null;
  target = null;
  uni.busy = false;
  uni.lift = 0;
  uni.lean = 0;
}
/* ---- all alone (the fair on the island that comes up out of the sea, until the surprise: fair.js) ---- */
let aloneSays = null,
  aloneNow = false;
const aloneStep = () => !!gear.fair && ALONE.includes(gear.fair.step),
  isAlone = () => aloneSays ?? aloneStep();
function stepAlone() {
  if (!aloneStep()) aloneSays = null;
  const is = isAlone();
  // (how she looks while she has lost them: read every frame, so it is right after a reload and a jump in the story book too)
  // (`ownMood`: a film says itself how she looks, fair-cliff.js)
  if (!girl.ownMood) girl.feel(aloneStep() ? set.mood?.() : null);
  girl.dressUp(aloneStep() ? set.suit?.() : '');
  // (out of the first parcel comes only one of them: the button for the other sister waits for the step after it)
  if (whoBtn && whoBtn.hidden !== (is || aloneStep())) whoBtn.hidden = is || aloneStep();
  if (is) {
    if (ride.on) dismount(true);
    uni.away = true;
  }
  if (is === aloneNow) return;
  aloneNow = is;
  if (is) {
    zus.out = false;
    uni.busy = false;
    uni.lift = uni.lean = 0;
  } else if (hatched()) {
    // (back with her: beside her, wherever it was left; a film may put it elsewhere at once)
    uni.away = false;
    uni.x = girl.x - 1;
    uni.z = girl.z + 0.3;
    uni.y = heightAt(uni.x, uni.z) ?? girl.y;
  }
}
/* the button to get off with, and the hand that shows where to tap (rideoff.js) */
const rideOff = rideOffButton({
  toy: () => (through ? null : playing || (inHand?.seat ? inHand.seat : null)),
  her: () => herOnScreen(),
  kid: () => girl.kid,
  draw: (w, h, draw) => cutout(w, h, draw, PAPER, 2)
});
/** send her to a spot and do something when she is there (or as near as she can get, if that is within `near`) */
// (a tapped thing asked for her at a spot where she stands already: then comeUp must not bring her somewhere else)
let inPlace = false;
function walkThen(x, z, then, near = 0.3) {
  if (Math.hypot(girl.x - x, girl.z - z) < 0.2) {
    inPlace = true;
    then();
    return;
  }
  // (a set with levels, the candy island: to a spot on another level she goes by its climbs first, then on from there)
  if (sets.some(q => q.levelWay && q.levelWay(x, z, () => walkThen(x, z, then, near)))) return;
  target = goTo(x, z, { then, near });
}
/** where she stands to do something with a thing at (x, z): beside it as seen on the screen, on the side she comes from and a
 *  little towards us, so she never hides what she does (Oscar: watering stood in front of the plant, and at the well she hid
 *  the bucket going down). The other side when that one is not free; in front when neither is */
function besideSpot(x, z, gap = 0.6, toward = 0.12) {
  const rx = Math.cos(camYaw),
    rz = -Math.sin(camYaw),
    fx = Math.sin(camYaw),
    fz = Math.cos(camYaw),
    first = toScreen(girl.x - x, girl.z - z)[0] < 0 ? -1 : 1;
  for (const s of [first, -first]) {
    const px = x + s * gap * rx + toward * fx,
      pz = z + s * gap * rz + toward * fz,
      h = heightAt(px, pz);
    if (h !== null && free(px, pz, h)) return [px, pz];
  }
  return [x + (gap + toward) * fx, z + (gap + toward) * fz];
}
/** she turns to the thing at (x, z), side on */
function faceTo(x, z) {
  girl.face = toScreen(x - girl.x, z - girl.z)[0] < 0 ? -1 : 1;
  girl.dirX = Math.cos(camYaw) * girl.face;
  girl.dirZ = -Math.sin(camYaw) * girl.face;
  girl.view = 'side';
}
/** walk up beside a thing, turn to it, and do `then` */
function walkBeside(x, z, then, gap = 0.6, near = 0.3) {
  const [px, pz] = besideSpot(x, z, gap);
  walkThen(
    px,
    pz,
    () => {
      faceTo(x, z);
      then();
    },
    near
  );
}

/* ---------------- finding her way: a tap is a place to go, and she walks round what stands between ----------------
   If the straight line is free she takes it. If not, a flood over the floor in small steps from where she stands finds the
   way round (only as far as a few steps beyond the goal: a tap is rarely far), and the corners are cut where she can see
   past them. A finger held down steers her directly instead: no way-finding there. */
const pathStat = { n: 0, ms: 0 };
/** can she walk the straight line from a to b? */
function clearWay(ax, az, bx, bz, me = girl) {
  const d = Math.hypot(bx - ax, bz - az),
    n = Math.max(1, Math.ceil(d / 0.08));
  let h = heightAt(ax, az, me);
  if (h === null) return false;
  let was = inDrawn(ax, az, h, me);
  for (let i = 1; i <= n; i++) {
    const x = ax + ((bx - ax) * i) / n,
      z = az + ((bz - az) * i) / n;
    if (!free(x, z, h, me, 0, was)) return false;
    h = heightAt(x, z, me);
    if (was) was = inDrawn(x, z, h, me);
  }
  return true;
}
/** the corners to walk through to get from her (or `me`, another figure: an animal on its way to a musician) to (gx, gz),
 *  or as near to it as she can get. A goal further than the flood reaches, on a set laid out as rooms joined by ways (the
 *  forest, Oscar 2026-12-19: "make the areas be located a bit further apart"), goes along the set's ways a stretch at a
 *  time: as the crow flies the nearest place to it was often a dead end in the wood */
function wayTo(gx, gz, me = girl) {
  if (clearWay(me.x, me.z, gx, gz, me)) return [];
  const pts = wayNear(gx, gz, me),
    end = pts.length ? pts[pts.length - 1] : [me.x, me.z];
  if (Math.hypot(end[0] - gx, end[1] - gz) < 0.75) return pts;
  const via = routeVia(gx, gz, me);
  if (!via) return pts;
  const leg = clearWay(me.x, me.z, via[0], via[1], me) ? [via] : wayNear(via[0], via[1], me);
  return leg.length ? leg : pts;
}
/** along the set's ways (`S.routes`) towards (gx, gz): the furthest point on that way she can still find her way to from
 *  here, or null */
function routeVia(gx, gz, me) {
  const s = sets.find(
    q => q.routes && q.box && me.x > q.box[0] && me.x < q.box[2] && me.z > q.box[1] && me.z < q.box[3]
  );
  if (!s) return null;
  const R = s.routes,
    N = R.nodes,
    far = (i, x, z) => Math.hypot(N[i][0] - x, N[i][1] - z);
  if (!R.adj) {
    R.adj = N.map(() => []);
    for (const [a, b] of R.edges) {
      const d = far(a, ...N[b]);
      R.adj[a].push([b, d]);
      R.adj[b].push([a, d]);
    }
  }
  // the goal is reached from the nearest point of the ways that sees it (else the nearest)
  let goal = -1,
    gd = 1e9;
  for (let i = 0; i < N.length; i++) {
    const d = far(i, gx, gz);
    if (d < gd && d < 9 && clearWay(N[i][0], N[i][1], gx, gz, me)) [goal, gd] = [i, d];
  }
  if (goal < 0) for (let i = 0; i < N.length; i++) if (far(i, gx, gz) < gd) [goal, gd] = [i, far(i, gx, gz)];
  // how far each point is from there along the ways
  const D = N.map(() => 1e9),
    next = N.map(() => -1),
    done = N.map(() => false);
  D[goal] = 0;
  for (;;) {
    let u = -1;
    for (let i = 0; i < N.length; i++) if (!done[i] && D[i] < 1e9 && (u < 0 || D[i] < D[u])) u = i;
    if (u < 0) break;
    done[u] = true;
    for (const [v, d] of R.adj[u])
      if (D[u] + d < D[v]) {
        D[v] = D[u] + d;
        next[v] = u;
      }
  }
  // onto the ways where it is shortest from her, by a point she sees; then on along them while she could still find it
  let at = -1,
    best = 1e9;
  for (let i = 0; i < N.length; i++) {
    const d = far(i, me.x, me.z);
    if (d < 8 && D[i] < 1e9 && d + D[i] < best && clearWay(me.x, me.z, N[i][0], N[i][1], me))
      [at, best] = [i, d + D[i]];
  }
  if (at < 0) return null;
  let via = N[at];
  // (only a point she can walk straight to: where the way doubles back along the far bank of a brook, its points over
  // there are near too, and she stood at the water looking at them)
  for (let i = next[at]; i >= 0 && far(i, me.x, me.z) < 7; i = next[i])
    if (clearWay(me.x, me.z, N[i][0], N[i][1], me)) via = N[i];
  return Math.hypot(via[0] - me.x, via[1] - me.z) > 0.5 ? via : null;
}
function wayNear(gx, gz, me) {
  graze = 0.03;
  const way = findWay(gx, gz, me);
  graze = 0;
  return way;
}
function findWay(gx, gz, me) {
  const t0 = performance.now(),
    step = 0.25,
    x0 = me.x,
    z0 = me.z,
    R = Math.min(34, Math.ceil((Math.hypot(gx - x0, gz - z0) + 3) / step));
  const key = (i, j) => (i + 64) * 256 + j + 64,
    from = new Map([[key(0, 0), null]]),
    hs = new Map([[key(0, 0), heightAt(x0, z0, me) ?? 0]]),
    was = inDrawn(x0, z0, heightAt(x0, z0, me) ?? 0, me),
    q = [[0, 0]];
  let best = [0, 0],
    bd = Math.hypot(gx - x0, gz - z0);
  for (let n = 0; n < q.length && n < 3600 && bd > step * 0.75; n++) {
    const [i, j] = q[n],
      h = hs.get(key(i, j));
    for (const [di, dj] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1]
    ]) {
      const a = i + di,
        b = j + dj,
        k = key(a, b);
      if (from.has(k) || Math.abs(a) > R || Math.abs(b) > R) continue;
      const x = x0 + a * step,
        z = z0 + b * step;
      // (standing in something she first finds her way out of it)
      const wasIn = was && Math.hypot(x - x0, z - z0) < 0.8 ? was : 0;
      if (!free(x, z, h, me, 0, wasIn) || !past(x0 + i * step, z0 + j * step, x, z, h, me, wasIn)) continue;
      if (
        di &&
        dj &&
        Math.abs((heightAt(x, z, me) ?? h) - h) > 0.01 &&
        !free(x - (di * step) / 2, z - (dj * step) / 2, h, me)
      )
        continue; // (a step across a corner onto another height: the middle of it too, or it jumped a gap she cannot cross)
      from.set(k, [i, j]);
      hs.set(k, heightAt(x, z, me));
      q.push([a, b]);
      const d = Math.hypot(gx - x, gz - z);
      if (d < bd) {
        bd = d;
        best = [a, b];
      }
    }
  }
  const pts = [];
  for (let c = best; c; c = from.get(key(c[0], c[1]))) pts.push([x0 + c[0] * step, z0 + c[1] * step]);
  pts.reverse();
  if (bd < step && clearWay(pts[pts.length - 1][0], pts[pts.length - 1][1], gx, gz, me)) pts.push([gx, gz]);
  // cut the corners: from each point on, go straight to the furthest one she can walk to in a line
  // (only where a band a little wider than a line is clear: a corner cut that grazes a drop let her slip off the line onto the
  //  wrong side of it, and on the meadow's mountain she stood stuck at a tier's edge above the steps down)
  const wide = (a, b) => {
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      l = Math.hypot(dx, dz) || 1,
      nx = (-dz / l) * 0.1,
      nz = (dx / l) * 0.1;
    return (
      clearWay(a[0], a[1], b[0], b[1], me) &&
      clearWay(a[0] + nx, a[1] + nz, b[0] + nx, b[1] + nz, me) &&
      clearWay(a[0] - nx, a[1] - nz, b[0] - nx, b[1] - nz, me)
    );
  };
  const out = [];
  let at = 0;
  while (at < pts.length - 1) {
    let next = at + 1;
    for (let k = Math.min(pts.length - 1, at + 24); k > at + 1; k--)
      if (wide(pts[at], pts[k])) {
        next = k;
        break;
      }
    out.push(pts[next]);
    at = next;
  }
  pathStat.n++;
  pathStat.ms = performance.now() - t0;
  return out;
}
/** a place to go, with the way to it */
function goTo(x, z, more = {}) {
  inviteTo({ gx: x, gz: z, ...more });
  const look = () => {
    const way = wayTo(x, z),
      end = way.length ? way[way.length - 1] : [x, z];
    return { x: end[0], z: end[1], gx: x, gz: z, way, again: 10, ...more };
  };
  loose = false;
  const q = look();
  // (a scene asked her to come and what is drawn closes the only way: then she goes as she always did, past it. Better a
  //  brush along a table than a toy that never starts)
  const short = Math.hypot(q.x - x, q.z - z);
  if ((more.then || more.gift) && short > Math.max(0.3, more.near || 0)) {
    loose = true;
    const p = look();
    if (Math.hypot(p.x - x, p.z - z) < short - 0.3) return { ...p, loose: true };
    loose = false;
  }
  return q;
}
const herOnScreen = () => {
  const v = new THREE.Vector3(girl.x, girl.y + (girl.lift || 0) + 0.5, girl.z).project(camera),
    r = canvas.getBoundingClientRect();
  return [r.left + ((v.x + 1) / 2) * r.width, r.top + ((1 - v.y) / 2) * r.height];
};

/* ---------------- doors: a cut from one set to another ----------------
   The picture dips to dark for a moment, as when you step through a doorway, and she stands at the other door. Nothing is
   built: both sides exist already. She has to step out of a door's zone before it takes her again. */
let doorArmed = true,
  through = null,
  push = [0, 0];
let steerTo = null; // where she steers a toy to (the boat): a tap on the water
/* film bars: a toy that is a little film (the witch's first meeting, her brewing) says `cinema: true`, and while it plays two
   dark bars slide in at the top and the bottom and the buttons step aside (Oscar: "encountering her should have some special
   cinematic elements to it to make it feel different from interaction with other characters") */
{
  const b = document.createElement('div');
  b.id = 'bars';
  b.innerHTML = '<i></i><i></i>';
  document.body.appendChild(b);
}
let barsOn = false,
  barsWant = 0,
  barsAt = 0;
const barEls = document.querySelectorAll('#bars i');
function filmBars(on) {
  // (on their way in before the film: S.barsIn; the film itself takes them on from where they are)
  const k = on ? 0 : barsWant;
  barsWant = 0;
  if (k !== barsAt) {
    barsAt = k;
    barEls.forEach((b, i) => {
      b.style.transition = k ? 'none' : '';
      b.style.transform = k ? `translateY(${(i ? 1 : -1) * (1 - k) * 100}%)` : '';
    });
  }
  if (on === barsOn) return;
  barsOn = on;
  document.body.classList.toggle('cinema', on);
}
const fadeEl = document.body.appendChild(document.createElement('div'));
const FADE0 = 'opacity .13s linear';
let dipT = 0;
/** a slow dip to dark and back (a door's own fade is quick): `then` in the dark, the camera jumping there; from dark at once with `now` */
function dip(then, secs, now = false, hold = 0.28) {
  const id = ++dipT,
    up = () => {
      if (id !== dipT) return;
      camCut = true;
      fadeEl.style.transition = `opacity ${secs}s linear`;
      fadeEl.style.opacity = 0;
      setTimeout(
        () => {
          if (id === dipT) fadeEl.style.transition = FADE0;
        },
        secs * 1000 + 60
      );
    };
  if (now) {
    fadeEl.style.transition = 'none';
    fadeEl.style.opacity = 1;
    void fadeEl.offsetWidth;
    requestAnimationFrame(up);
    return;
  }
  fadeEl.style.transition = `opacity ${secs}s linear`;
  fadeEl.style.opacity = 1;
  setTimeout(
    () => {
      if (id !== dipT) return;
      if (then) then();
      camCut = true;
      setTimeout(up, hold * 1000);
    },
    secs * 1000 + 40
  );
}
fadeEl.style.cssText =
  'position:fixed;inset:0;background:#2c2226;opacity:0;pointer-events:none;z-index:4;transition:' + FADE0 + ';';
/* A small child's finger on a doormat of 50 by 20 points: on it, beside it, just under it, and held down a little long. All of
   that is 'out of the door', and she goes through when she gets there, whichever way she comes. Walking herself (the stick, the
   keys) she still goes through only straight on, so nobody leaves by walking past. Only for a door that says how wide it is to
   a finger (`byTap`) */
const DOOR_BACK = 14,
  DOOR_SIDE = 34,
  DOOR_ON = 60;
let doorSince = -9;
/** the door a finger at (cx, cy) means, or null. `tight`: only on the way through itself, no finger's width round it */
function doorAt(cx, cy, tight = false) {
  if (through || playing || flight.on || time - doorSince < 0.8) return null;
  const p = groundPoint(cx, cy);
  if (!p) return null;
  const r = canvas.getBoundingClientRect(),
    v = new THREE.Vector3(),
    px = (x, z) => {
      v.set(x, girl.y, z).project(camera);
      return [((v.x + 1) / 2) * r.width, ((1 - v.y) / 2) * r.height];
    };
  for (const d of sets.flatMap(q => q.doors)) {
    if (!d.byTap || (d.ok && !d.ok())) continue;
    if (d.y !== null && Math.abs(girl.y - d.y) > 0.8) continue;
    const [e, deep] = doorEdge(d);
    if (Math.hypot(e[0] - girl.x, e[1] - girl.z) > 14) continue;
    const [dx, dz] = d.dir,
      on = (p.x - e[0]) * dx + (p.z - e[1]) * dz,
      side = Math.abs((p.x - e[0]) * dz - (p.z - e[1]) * dx),
      a = px(e[0], e[1]),
      b = px(e[0] + dx * 0.5, e[1] + dz * 0.5),
      c = px(e[0] + dz * 0.5, e[1] - dx * 0.5),
      // (how many steps one point on the screen is there, onward and sideways)
      kOn = tight ? 0 : 0.5 / Math.max(4, Math.hypot(b[0] - a[0], b[1] - a[1])),
      kSide = tight ? 0 : 0.5 / Math.max(4, Math.hypot(c[0] - a[0], c[1] - a[1]));
    if (on > -0.15 - DOOR_BACK * kOn && on < deep + DOOR_ON * kOn && side < d.byTap + DOOR_SIDE * kSide) return d;
  }
  return null;
}
/** the middle of the edge where she steps into a door's zone, and how deep the zone is */
function doorEdge(d) {
  const [x0, z0, x1, z1] = d.zone,
    [dx, dz] = d.dir,
    hx = (x1 - x0) / 2,
    hz = (z1 - z0) / 2,
    half = Math.abs(dx) * hx + Math.abs(dz) * hz,
    mid = [(x0 + x1) / 2, (z0 + z1) / 2],
    // (a zone as wide as the room: its way through is where she comes in)
    along = (d.stand[0] - mid[0]) * dz - (d.stand[1] - mid[1]) * dx,
    wide = Math.abs(dz) * hx + Math.abs(dx) * hz > d.byTap * 1.5 ? along : 0;
  return [[mid[0] - dx * half + dz * wide, mid[1] - dz * half - dx * wide], half * 2];
}
/** she walks to that door and through it */
function walkOut(d) {
  const [e] = doorEdge(d),
    [dx, dz] = d.dir;
  let to = e;
  for (const k of [0.15, 0.05, -0.05, -0.15, -0.3]) {
    const x = e[0] + dx * k,
      z = e[1] + dz * k,
      h = heightAt(x, z, girl);
    if (h === null || !free(x, z, h)) continue;
    to = [x, z];
    break;
  }
  hold = null;
  walkThen(to[0], to[1], () => (!d.ok || d.ok()) && goThrough(d), 0.45);
}
// (the door she went through last: the bouncy ball waits beside it, hopball.js)
let wentBy = null;
function goThrough(d) {
  if (ride.on) dismount(true);
  const twin = sets.flatMap(q => q.doors).find(q => q.name === d.name && q !== d);
  if (!twin || through) return;
  reveal = null;
  wentBy = d;
  through = { twin, t: 0, done: false };
  fadeEl.style.opacity = 1;
  sfx.door(1);
}
function stepDoors(dt) {
  if (through) {
    through.t += dt;
    if (!through.done && through.t >= 0.15) {
      const { stand, dir } = through.twin;
      through.done = true;
      fadeEl.style.opacity = 0;
      doorArmed = false;
      girl.x = stand[0];
      girl.z = stand[1];
      // (through a door she stands on the floor there: a height a bed or a film held her at stays behind. Once one stayed
      // on after the story's end, and out of the house she walked about sunk into the village's raised ground)
      girl.floatY = undefined;
      girl.y = heightAt(girl.x, girl.z, girl) ?? 0;
      girl.dirX = -dir[0];
      girl.dirZ = -dir[1];
      girl.view = viewFor(girl);
      [uni.x, uni.z] =
        [
          [0.9, 0.1],
          [-0.9, 0.1],
          [0, 0]
        ]
          .map(([dx, dz]) => [girl.x + dx, girl.z + dz])
          .find(([x, z]) => heightAt(x, z) !== null && free(x, z, girl.y, uni)) || stand;
      uni.y = girl.y;
      for (const f of figures)
        if (f.follows) {
          [f.x, f.z] = [
            [-0.9, 0.35],
            [0.9, 0.35],
            [0, 0.5],
            [0, 0]
          ]
            .map(([dx, dz]) => [girl.x + dx, girl.z + dz])
            .find(([x, z]) => heightAt(x, z) !== null && free(x, z, girl.y, f));
          f.y = girl.y;
        } // whoever comes along with her comes through too
      target = null;
      hold = null;
      balloon.on = false;
      camCut = true;
      if (through.twin.arrive) through.twin.arrive();
      // the first time out of her front door, the village shows itself wide and the camera glides down to her (REVEAL)
      const home = sets.find(q => q.name === 'huis');
      if (
        through.twin.name === 'voordeur' &&
        home &&
        !home.doors.includes(through.twin) &&
        !coins.had('buiten', true)
      ) {
        reveal = { t: 0 };
        // (and the morning comes up slowly out of the dark, as a film opens)
        dip(null, 1.1, true);
      }
    }
    if (through.t >= 0.32) {
      through = null;
      doorSince = time;
    }
    return;
  }
  const here =
    !flight.on &&
    sets
      .flatMap(q => q.doors)
      .find(d => inZone(d, girl.x, girl.z) && (d.y === null || d.y === undefined || Math.abs(girl.y - d.y) < 0.8));
  if (!here) {
    doorArmed = true;
    return;
  }
  if (
    doorArmed &&
    !playing &&
    (!here.ok || here.ok()) &&
    (here.any || push[0] * here.dir[0] + push[1] * here.dir[1] > 0.5)
  )
    goThrough(here); // only when she walks into it, not past it
}

/* The first time out of the house (Oscar, 2026-12-07: "when exiting the house for the first time, i think we need some
   camera movement where we maybe see the world (not fully) zoomed out a bit and in a smooth glide we zoom in to the normal
   zoom level"). Once a save, the door's dark lifts on the village seen wide and from high up, looking past her doorstep
   towards the square; it holds there a moment, then the camera comes in to her in one glide and ends on her shot.
   Not a straight line (Claude's pick): the camera closes the distance first and loses its height later, so it comes in
   along its view and then settles down behind her, as a crane does. She can walk the whole time; the glide ends on
   whichever shot she is in by then. A toy's own shot or flying ends it at once. */
const REVEAL = { hold: 1.9, glide: 5.4, lower: 0.9, span: 30, tall: 17, rise: 0.62, riseTall: 0.76, lean: 0.5 };
let reveal = null;
/** the shot over `base` at time t of the reveal: every number on its way from the wide view to the shot's own */
function revealShot(t, base) {
  const R = REVEAL,
    // w: how far back it still is (1 wide, 0 at her); the height follows the distance a little later
    w = 1 - ease(clamp((t - R.hold) / R.glide, 0, 1)),
    wh = 1 - ease(clamp((t - R.hold - R.lower) / (R.glide - R.lower), 0, 1)),
    mix = (a, b, k) => a + (b - a) * k,
    dorp = sets.find(q => q.name === 'dorp'),
    F = (dorp && dorp.spots.fountain) || [girl.x, 0, girl.z];
  const o = {
    span: mix(base.span, Math.max(base.span, R.span), w),
    tall: mix(base.tall, Math.max(base.tall, R.tall), w),
    rise: mix(base.rise, Math.max(base.rise, R.rise), wh),
    riseTall: mix(base.riseTall, Math.max(base.riseTall, R.riseTall), wh),
    dof: mix(base.dof, 0.35, w),
    range: mix(base.range, 3.5, w),
    ly: base.ly * (1 - w),
    yaw: base.yaw * (1 - w)
  };
  // where it looks: between her and the square, each way blended as a point (the director looks at ax + (her - ax) * fx)
  for (const [a, f, s] of [
    ['ax', 'fx', F[0]],
    ['az', 'fz', F[2]]
  ]) {
    const fx = mix(base[f], R.lean, w),
      pull = (1 - base[f]) * base[a] * (1 - w) + (1 - R.lean) * s * w;
    o[f] = fx;
    o[a] = 1 - fx > 1e-4 ? pull / (1 - fx) : base[a];
  }
  return o;
}

/* ---------------- where she can stand ---------------- */
/** how high the floor is at a spot, or null where there is none. In each set the first floor that holds the spot counts (a
 *  floor of height null is a hole: the pond); where two sets overlap (a bridge's end under the next shore) the higher one */
/* ---------------- the open sea, for her mermaid tail (set-diepzee.js gives it; Oscar: "a mermaid tail that should allow us
   to swim in the open sea") ----------------
   With the tail the open sea is a floor too, at the waves' height, for her and her unicorn only (and the baby that follows
   her; never for an animal on its beach, and never for the flying, landing, dropping and placing that ask about a spot
   for nobody). The sea is where an island's sea rectangle reaches and no land is: its land outlines less a strip along their edges, where the
   beach floors stop short of the outline, so she can swim right up to the sand and step out. A spot of sea belongs to the
   island whose middle is nearest. Never in a room (a set in OUTSIDE), and not in the first world (its sets ask no sea) */
const SEA_H = -0.58;
// (round the castle's island the sea stays out of reach, this far from its shore: the castle is for flying to)
const SEA_KEEP = { kasteel: 3.5 };
const seaGoer = f => !!gear.tail && !!f && (f === girl || f === uni || !!f.follows);
function seaAt(x, z) {
  let near = null,
    nd = 1e9;
  for (const s of nearby.stubs.length ? [...sets, ...nearby.stubs] : sets) {
    const a = s.seaAsk;
    if (!a || s.sunk || OUTSIDE.has(s.name) || x < a.x0 || x > a.x1 || z < a.z0 || z > a.z1) continue;
    const d = Math.hypot(x - (s.box[0] + s.box[2]) / 2, z - (s.box[1] + s.box[3]) / 2);
    if (d < nd) {
      nd = d;
      near = s;
    }
  }
  if (!near) return null;
  for (const s of nearby.stubs.length ? [...sets, ...nearby.stubs] : sets) {
    const keep = SEA_KEEP[s.name] || 0;
    for (const p of s.seaAsk?.land || []) {
      let b = p.seaBox;
      if (!b) {
        b = p.seaBox = [1e9, 1e9, -1e9, -1e9];
        for (const [px, pz] of p) {
          b[0] = Math.min(b[0], px);
          b[1] = Math.min(b[1], pz);
          b[2] = Math.max(b[2], px);
          b[3] = Math.max(b[3], pz);
        }
      }
      if (x < b[0] - keep || x > b[2] + keep || z < b[1] - keep || z > b[3] + keep) continue;
      const inside = inPoly(p, x, z);
      if (inside ? edgeDist(p, x, z) > 0.3 : keep && edgeDist(p, x, z) < keep) return null;
    }
  }
  return { h: SEA_H, set: near, swim: true, open: false, wade: 0, sea: true };
}
// the crawl: how far over she lies on the water, seen from the side, and how much higher she comes than when she treads
// water (from the side, from the front)
const SWIM = { lean: 1.32, up: 0.08, upFront: 0.07 };
/** how far a girl's card goes down in deep water: to just under her neck, each sister by her own height. That is where her
 *  shoulders are, so she also leans over about them and they stay at the surface */
const afloat = f => ((f.h - KID[f.kid].neck - 10) / f.h) * f.H;
/** she swims: moving through a bathing water's deep part she does the crawl (kids.js, the pose 'swim'): from the side her card
 *  lies along the water, from the front and the back it stays up and her arms go round. Still again, she treads water */
function stroke(f, deep, dt) {
  const go = deep && f.walking && !playing && !flight.on && !ride.on,
    side = f.view === 'side',
    ease = Math.min(1, dt * 6);
  if (go) {
    f.poseName = 'swim';
    f.stroking = true;
  } else if (f.poseName === 'swim') f.poseName = null;
  if (!f.stroking) return;
  if (playing) {
    // (a toy has her now: it leans her itself)
    f.stroking = false;
    f.lean = f.over = f.strokeUp = 0;
    return;
  }
  // (she turns round with her drawing, at once: eased through, she lay on her back for a moment)
  f.over = (f.over || 0) + ((go && side ? SWIM.lean : 0) - (f.over || 0)) * ease;
  if (side) f.overTo = f.mesh.scale.x < 0 ? -1 : 1;
  f.lean = -(f.overTo || 1) * f.over;
  f.strokeUp = (f.strokeUp || 0) + ((go ? (side ? SWIM.up : SWIM.upFront) : 0) - (f.strokeUp || 0)) * ease;
  if (!go && Math.abs(f.lean) < 0.02 && f.strokeUp < 0.01) {
    f.lean = f.over = f.strokeUp = 0;
    f.stroking = false;
  }
}
// (the drops are thrown on as fast as she swims, or she swam into them and they were in her face)
const AHEAD = 2.8;
/** the drops of whoever swims along, `f.y` the water's height: in the crawl a few where a hand goes in and a few from her feet,
 *  else (her unicorn, or she with her head up) a few before the chest. Low and few: they must not draw the eye off her */
function swimDrops(f, go, dt) {
  if (!go) {
    f.wake = 0;
    return;
  }
  const { dirX = 0, dirZ = 0 } = f;
  f.wake = (f.wake || 0) + dt;
  if (!f.stroking) {
    if (f.wake < 0.42) return;
    f.wake = 0;
    rains.drops(f.x + dirX * 0.5, f.y, f.z + dirZ * 0.35 + 0.08, 3, 1.4, dirX * AHEAD, dirZ * AHEAD);
    return;
  }
  // (each hand goes in once in a round of her arms)
  const hand = (f.phase || 0) < WALK / 2 ? 1 : -1;
  if (hand !== f.handIn) {
    f.handIn = hand;
    const side = f.view === 'side',
      ahead = f.H * (side ? 0.5 : 0.15);
    rains.drops(
      f.x + dirX * ahead + (side ? 0 : hand * 0.32),
      f.y,
      f.z + dirZ * ahead + 0.08,
      3,
      1.5,
      dirX * AHEAD,
      dirZ * AHEAD
    );
  }
  if (f.wake > 0.32) {
    f.wake = 0;
    rains.drops(f.x - dirX * f.H * 0.45, f.y, f.z - dirZ * 0.4 + 0.06, 3, 1.7);
  }
}
/** how far out into a water with a sandy shelf (x, z) lies: 0 at the land's edge, 1 from `d` out */
function shelfDeep({ d, land }, x, z) {
  let m = Infinity;
  for (const p of land) m = Math.min(m, inPoly(p, x, z) ? 0 : edgeDist(p, x, z));
  return Math.min(1, m / d);
}
/** the floor at (x, z): the highest that is there (`who`: the figure asking; only she and hers have the open sea) */
function floorAt(x, z, who = null) {
  let best = null;
  for (const s of sets)
    if (!s.sunk && x > s.box[0] && x < s.box[2] && z > s.box[1] && z < s.box[3])
      for (const f of s.floors)
        if (!f.off && (!f.band || (f.h - girl.y >= -f.band && f.h - girl.y < f.band)))
          if (
            f.box
              ? x > f.box[0] && x < f.box[2] && z > f.box[1] && z < f.box[3]
              : inPoly(f.pts, x, z) && (!f.inset || edgeDist(f.pts, x, z) > f.inset)
          ) {
            // (a floor may be a slope: `fn` gives its height at a spot, the world's measure; the candy island's smooth hills)
            const fh = f.fn && f.h !== null ? f.fn(x, z) : f.h;
            if (fh !== null && (!best || fh > best.h))
              best = {
                f,
                h: fh,
                set: s,
                swim: !!f.swim,
                open: !!f.open,
                wade: f.wade || 0,
                shelf: f.shelf,
                wild: !!f.wild
              };
            break;
          }
  if (!best && seaGoer(who)) best = seaAt(x, z);
  return best;
}
const heightAt = (x, z, who = null) => {
  const f = floorAt(x, z, who);
  return f ? f.h : null;
};
/** the ground under a figure, for the frame loop: one that stands still keeps the floor it stands on (whose height is still
 *  read each frame, so a rising one carries it), and looks again a few times a second, for a floor that came or went.
 *  Hers and the unicorn's are looked up every time: the sea and the floors by her height go by where she is */
function groundUnder(f) {
  if (seaGoer(f)) return heightAt(f.x, f.z, f);
  const k = f.stood;
  if (k && k.x === f.x && k.z === f.z && tick < k.until && (!k.f || (!k.f.off && !k.set.sunk))) {
    if (!k.f) return null;
    return k.f.fn && k.f.h !== null ? k.f.fn(f.x, f.z) : k.f.h;
  }
  const fl = floorAt(f.x, f.z, f);
  // (not all in the same frame: two to four ticks of the stop motion, a third of a second at most)
  f.stood = { x: f.x, z: f.z, f: fl && fl.f, set: fl && fl.set, until: tick + 2 + Math.floor(Math.random() * 3) };
  return fl ? fl.h : null;
}
/** while her sister's way is worked out: who stands about on the ground near it, [x, z, how far to keep off] (sister.js) */
let around = null;
function standing(me, gx, gz, people = true) {
  const x0 = Math.min(me.x, gx) - 4,
    x1 = Math.max(me.x, gx) + 4,
    z0 = Math.min(me.z, gz) - 4,
    z1 = Math.max(me.z, gz) + 4,
    out = [];
  for (const f of people ? figures : []) {
    // (small things on the ground too, a chick or the paper aeroplane: she ran right through the aeroplane on the terrace)
    if (f === me || !f.g.visible || f.H < 0.2 || f.x < x0 || f.x > x1 || f.z < z0 || f.z > z1) continue;
    if (/^verstop-/.test(f.name)) continue; // (the things she hides behind are solids already)
    // (what she may walk right into: a puffball to step on, birds that get out of her way: walkfx.js)
    if (f.underfoot) continue;
    const gy = heightAt(f.x, f.z, f) ?? f.y ?? 0;
    if ((f.y || 0) + (f.lift || 0) - gy > 0.5) continue; // (up in the air: a bird, a kite)
    const r = f.W * 0.5 + (f.H < 0.35 ? 0.15 : 0.3);
    // (not one she starts or ends in: she would find no way at all)
    if (Math.hypot(me.x - f.x, me.z - f.z) < r || Math.hypot(gx - f.x, gz - f.z) < r) continue;
    out.push([f.x, f.z, r]);
  }
  // (thin solids, a pole or a flag, the walk keeps off only by a hand's width: a card half as wide as she is brushed them)
  for (const q of sets) {
    if (q.box[2] < x0 || q.box[0] > x1 || q.box[3] < z0 || q.box[1] > z1) continue;
    for (const o of q.solids) {
      if (o.fig || o.r >= 0.3 || o.x < x0 || o.x > x1 || o.z < z0 || o.z > z1) continue;
      const r = o.r + 0.38;
      if (Math.hypot(me.x - o.x, me.z - o.z) < r || Math.hypot(gx - o.x, gz - o.z) < r) continue;
      out.push([o.x, o.z, r]);
    }
  }
  return out;
}
/* ---------------- what is drawn is solid (footing.js) ---------------- */
const reachOf = f => {
  if (f.box) return f.box;
  const b = [1e9, 1e9, -1e9, -1e9];
  for (const [x, z] of f.pts) {
    b[0] = Math.min(b[0], x);
    b[1] = Math.min(b[1], z);
    b[2] = Math.max(b[2], x);
    b[3] = Math.max(b[3], z);
  }
  return b;
};
const NO_FLOOR = [];
const footing = makeFooting({
  // every floor of set `s` there, also one that is only there at her height, or shut just now (asked for every cell: a list is made only if there is one)
  floors: (s, x, z) => {
    let out = NO_FLOOR;
    let top = null;
    for (const f of s.floors) {
      if (f.off && !f.band) continue;
      if (!f.band && top !== null) continue;
      const b = f.reach || (f.reach = reachOf(f));
      if (x < b[0] || x > b[2] || z < b[1] || z > b[3]) continue;
      if (
        f.box
          ? x > f.box[0] && x < f.box[2] && z > f.box[1] && z < f.box[3]
          : inPoly(f.pts, x, z) && (!f.inset || edgeDist(f.pts, x, z) > f.inset)
      ) {
        const h = f.fn && f.h !== null ? f.fn(x, z) : f.h;
        if (!f.band) top = h ?? NaN;
        if (h !== null) out === NO_FLOOR ? (out = [h]) : out.push(h);
      }
    }
    return out;
  },
  range: s => {
    let lo = 1e9,
      hi = -1e9;
    for (const f of s.floors) {
      if (f.h === null) continue;
      const hs = f.fn && f.pts ? [f.h, ...f.pts.map(([x, z]) => f.fn(x, z))] : [f.h];
      // (a slope may bulge between its corners)
      lo = Math.min(lo, ...hs) - (f.fn ? 0.5 : 0);
      hi = Math.max(hi, ...hs) + (f.fn ? 1.5 : 0);
    }
    return [lo, hi];
  },
  her: () => [girl.x, girl.z],
  tell: (s, m, cells) => footTell && footTell(s, m, cells)
});
// she walks past what is drawn, for this walk only (goTo)
let loose = false;
let footTell = null,
  footOn = true;
// half her card, and half the unicorn's (its nose and tail are thin: a little less than the card)
const HALF = 0.26,
  HALF_RIDE = 0.4;
/** how much of `me` standing at (x, z) on a floor at h is in something drawn (0: nothing). Only for her and her unicorn: who
 *  lives here walks as its own scene says. `half`: another width than her own (a ball) */
function inDrawn(x, z, h, me, half = 0) {
  if (!footOn || loose || letOut || (me !== girl && me !== uni)) return 0;
  // (in a toy or a film, or the unicorn on an errand of a scene's, the scene has laid out the way itself)
  if (playing || (me === uni && !ride.on && (uni.busy || uni.strolling))) return 0;
  let n = 0;
  for (const s of sets) {
    if (s.sunk || x < s.box[0] || x > s.box[2] || z < s.box[1] || z > s.box[3]) continue;
    // (a doorway: the door's own card stands in it)
    if (s.doors.some(d => x > d.zone[0] && x < d.zone[2] && z > d.zone[1] && z < d.zone[3])) return 0;
    n += footing.hits(s, x, z, h, half || HALF, camYaw, !half && ride.on ? HALF_RIDE : (!half && girl.wide) || 0, half > 0);
  }
  // (where a scene asks her to stand she may stand, close by what she does it with: at a counter, a well)
  if (n && !half && invite && Math.hypot(x - invite[0], z - invite[1]) < 0.6)
    n = sets.reduce((k, s) => k + (s.sunk ? 0 : footing.hits(s, x, z, h, 0)), 0) && !invite[2] ? 1 : 0;
  return n;
}
// where a scene has asked her to come: [x, z, is that spot itself in something drawn]
let invite = null;
function inviteTo(q) {
  if (!q || !(q.then || q.gift)) return (invite = null);
  const x = q.gx ?? q.x,
    z = q.gz ?? q.z,
    h = heightAt(x, z);
  if (invite && invite[0] === x && invite[1] === z) return invite;
  return (invite = [x, z, h !== null && sets.some(s => !s.sunk && footing.hits(s, x, z, h, 0) > 0)]);
}
/** can `me` step to (x, z) from a floor at fromH. `half`: how wide it is (0: as wide as `me`; -1: never mind what is drawn).
 *  `was`: how much of it is in something already: a step that makes that no worse is always free, so nobody is ever stuck */
/** something `r` to either side of (x, z), standing on ground at h and facing us: is it in a bank or a raised lawn there? 0 no, 1 on its
 *  right, -1 on its left, 2 on both sides (a narrow way: that is allowed). A stair or a slope goes up little by little and is no bank */
function banked(x, z, h, r) {
  const side = q => {
    let was = h;
    for (let d = 0.08; d < r + 0.04; d += 0.08) {
      const e = Math.min(d, r) * q,
        n = heightAt(x + Math.cos(camYaw) * e, z - Math.sin(camYaw) * e);
      if (n === null) return false;
      if (n - was > 0.34) return true;
      was = n;
    }
    return false;
  };
  const a = side(1),
    b = side(-1);
  return a && b ? 2 : a ? 1 : b ? -1 : 0;
}
// (a way is found a finger's breadth clear of every wall: right along the corner of the farm's table her next step was blocked, and she stood there)
let graze = 0;
function free(x, z, fromH, me = girl, half = 0, was = 0) {
  const h = heightAt(x, z, me);
  if (h === null || Math.abs(h - fromH) > 0.34) return false;
  if (around) for (const q of around) if ((x - q[0]) * (x - q[0]) + (z - q[1]) * (z - q[1]) < q[2] * q[2]) return false;
  for (const s of sets) {
    if (x < s.box[0] || x > s.box[2] || z < s.box[1] || z > s.box[3]) continue;
    for (let i = 0; i < s.solids.length; i++) {
      const o = s.solids[i],
        dx = x - o.x,
        dz = z - o.z,
        r = o.r + 0.18;
      if (dx * dx + dz * dz < r * r && r > 0 && o.fig !== me) return false;
    }
    if (s.feet && s.feet(x, z)) return false;
    for (const f of s.floors)
      if (f.skirt && !f.off && f.h - fromH > 0.34 && edgeDist(f.pts, x, z) < f.skirt) return false;
    // (on a way round whoever stands about, the walls by a hand's width too: running round the end of the village's
    //  slide she cut its corner)
    const m = around ? 0.15 : graze;
    for (let i = 0; i < s.walls.length; i++) {
      const w = s.walls[i];
      if (Math.abs(x - w[0]) < w[2] + m && Math.abs(z - w[1]) < w[3] + m) return false;
    }
  }
  // (on the bouncy ball she is as wide as the ball; out of a bank she was in already she may always go)
  if (me === girl && girl.wide && !half) {
    const q = banked(x, z, h, girl.wide);
    if ((q === 1 || q === -1) && !banked(girl.x, girl.z, girl.y || 0, girl.wide)) return false;
  }
  return half < 0 || inDrawn(x, z, h, me, half) <= was;
}
/* ---------------- she walks round who lives here (roundThem, below tryMove's rules) ---------------- */
const wetAt = (x, z, f) => !!floorAt(x, z, f)?.swim || !!floorAt(x, z, f)?.sea;
const footAt = (f, x, z) => floorAt(x, z, f)?.h ?? null;
// (the floor it stands on, or null: up in the air, on a roof, in somebody's arms)
const onFoot = f => {
    const h = footAt(f, f.x, f.z);
    return h !== null && Math.abs((f.y || 0) + (f.lift || 0) - h) < (wetAt(f.x, f.z, f) ? 0.7 : 0.35) ? h : null;
  },
  rootedAt = f =>
    sets.some(s => s.solids.some(o => o.fig === f || (Math.abs(o.x - f.x) < o.r && Math.abs(o.z - f.z) < o.r))),
  // (she was sent up to it)
  meantFor = f => !!invite && Math.hypot(invite[0] - f.x, invite[1] - f.z) < f.W * 0.5 + 0.8;
// (for tests: `ROUND` off, she walks through them)
let roundOn = true;
/* Shut in: an older save, a landing or a toy may put her where what is drawn closes every way out (behind the crags on the
   meadow's mountain, say). Wherever she turns up, a flood over the floor from her feet, a little of it a frame, looks how far
   she can go; if she could go more than three times as far past what is drawn, it lets her through until she is out. */
let letOut = false,
  outJob = null,
  outAt = [1e9, 1e9, ''],
  outNext = 0;
function* roomRound(x0, z0, half, most) {
  const step = 0.25,
    h0 = heightAt(x0, z0) ?? 0,
    was = half < 0 ? 0 : inDrawn(x0, z0, h0, girl),
    seen = new Set(['0,0']),
    q = [[0, 0, h0]];
  for (let n = 0; n < q.length && n < most; n++) {
    if (n % 60 === 59) yield;
    const [i, j, h] = q[n];
    for (const [di, dj] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1]
    ]) {
      const a = i + di,
        b = j + dj,
        k = a + ',' + b;
      if (seen.has(k)) continue;
      const x = x0 + a * step,
        z = z0 + b * step;
      const wasIn = Math.abs(a) < 4 && Math.abs(b) < 4 ? was : 0;
      if (!free(x, z, h, girl, half, wasIn)) continue;
      if (half === 0 && !past(x0 + i * step, z0 + j * step, x, z, h, girl, wasIn)) continue;
      seen.add(k);
      q.push([a, b, heightAt(x, z)]);
    }
  }
  return q.length;
}
function* shutIn() {
  const x = girl.x,
    z = girl.z,
    now = yield* roomRound(x, z, 0, 1500);
  if (now >= 1500) return false;
  const most = now * 3 + 40;
  return (yield* roomRound(x, z, -1, most)) >= most;
}
function stepShutIn() {
  if (playing || flight.on || !footing.ready(set)) {
    outJob = null;
    outAt[0] = 1e9;
    return;
  }
  // (she walks: what she could reach she still can. She turned up somewhere: look again)
  if (Math.hypot(girl.x - outAt[0], girl.z - outAt[1]) > 0.7 || outAt[2] !== set.name) {
    outJob = shutIn();
    outNext = 1e9;
  } else if (!outJob && time > outNext) outJob = shutIn();
  outAt = [girl.x, girl.z, set.name];
  if (!outJob) return;
  const was = letOut;
  letOut = false;
  const r = outJob.next();
  letOut = was;
  if (!r.done) return;
  letOut = r.value;
  outJob = null;
  // (let out: is she out yet? Else now and then, for a gate that has come to rest behind her)
  outNext = time + (letOut ? 0.5 : 20);
}
/** nothing drawn stands between two points, so close that `free` sees both sides of it but not the thing: a paper card is
 *  thinner than one step of the way-finding, or than a stride of hers when the game runs slowly */
function past(ax, az, bx, bz, h, me, was = 0) {
  const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.08);
  for (let i = 1; i < n; i++)
    if (inDrawn(ax + ((bx - ax) * i) / n, az + ((bz - az) * i) / n, h, me) > was) return false;
  return true;
}
function move(f, dx, dz) {
  const x0 = f.x,
    z0 = f.z,
    ok = tryMove(f, dx, dz);
  if (ok) {
    const mx = f.x - x0,
      mz = f.z - z0,
      l = Math.hypot(mx, mz) || 1,
      k = 0.25;
    f.dirX += (mx / l - f.dirX) * k;
    f.dirZ += (mz / l - f.dirZ) * k;
  }
  return ok;
}
/** Whoever lives here and has no solid, animal or person, standing or walking: nobody ever moves because she comes near
 *  (Oscar, 2026-12-24, on animals that stepped aside: "it feels like I'm pushing animals around when I get close"). She goes
 *  round them, along their card. Not a wall: going on at one of them for half a second she is let past, so nobody can ever
 *  shut her in, and on the way to somebody she was sent to she walks right up. Not known to the way-finding */
const pastWho = { f: null, since: 0, last: 0, let: null };
function roundThem(dx, dz) {
  if (playing || loose || letOut || !roundOn) return [dx, dz];
  const x = girl.x,
    z = girl.z,
    st = Math.hypot(dx, dz),
    gw = ride.on ? uni.W : girl.W,
    inIt = (f, px, pz) => {
      const cx = f.x - camera.position.x,
        cz = f.z - camera.position.z,
        l = Math.hypot(cx, cz) || 1,
        ex = px - f.x,
        ez = pz - f.z;
      return Math.abs(ex * cz - ez * cx) / l < (f.W + gw) * 0.31 && Math.abs(ex * cx + ez * cz) / l < 0.32;
    },
    there = figures.filter(
      f =>
        Math.abs(f.x - x) < 2.5 &&
        Math.abs(f.z - z) < 2.5 &&
        f !== girl &&
        f !== uni &&
        f !== zus &&
        f !== eggF &&
        (!f.thing || f.spec.critter) &&
        !(f.flat || f.fx || f.bubble || f.underfoot || f.noAside || f.with === girl) &&
        f.g.visible &&
        f.pose.visible &&
        !meantFor(f) &&
        onFoot(f) !== null &&
        Math.abs((f.y || 0) - (girl.y || 0)) < 0.7 &&
        !rootedAt(f)
    ),
    hit = (px, pz) => there.find(f => f !== pastWho.let && inIt(f, px, pz) && !inIt(f, x, z));
  if (pastWho.let && !inIt(pastWho.let, x, z) && time - pastWho.last > 0.5) pastWho.let = null;
  const f = hit(x + dx, z + dz);
  if (!f) return [dx, dz];
  if (pastWho.f !== f || time - pastWho.last > 0.4) pastWho.since = time;
  pastWho.f = f;
  pastWho.last = time;
  const h = heightAt(x, z) ?? 0,
    // (to the side she is on already)
    e = (x - f.x) * -dz + (z - f.z) * dx < 0 ? -1 : 1;
  for (const a of [0.8, 1.2, Math.PI / 2, -0.8, -1.2, -Math.PI / 2]) {
    const c = Math.cos(a * e),
      s = Math.sin(a * e),
      ax = dx * c - dz * s,
      az = dx * s + dz * c;
    if (!hit(x + ax, z + az) && free(x + ax, z + az, h, girl, 0, inDrawn(x, z, h, girl))) {
      // (round it she comes, as long as that leads on)
      if (a > 0) pastWho.since = Math.max(pastWho.since, time - 0.3);
      return [ax, az];
    }
  }
  if (time - pastWho.since > 0.5) pastWho.let = f;
  return pastWho.let === f || !st ? [dx, dz] : [0, 0];
}
function tryMove(f, dx, dz) {
  if (f === girl) [dx, dz] = roundThem(dx, dz);
  const fromH = heightAt(f.x, f.z, f) ?? 0,
    was = inDrawn(f.x, f.z, fromH, f);
  if (free(f.x + dx, f.z + dz, fromH, f, 0, was) && past(f.x, f.z, f.x + dx, f.z + dz, fromH, f, was)) {
    f.x += dx;
    f.z += dz;
    return true;
  }
  if (Math.abs(dx) > 1e-4 && free(f.x + dx, f.z, fromH, f, 0, was)) {
    f.x += dx;
    return true;
  }
  if (Math.abs(dz) > 1e-4 && free(f.x, f.z + dz, fromH, f, 0, was) && past(f.x, f.z, f.x, f.z + dz, fromH, f, was)) {
    f.z += dz;
    return true;
  }
  // (a little to either side: where two floors meet at a slant, a thin wedge of no floor between them can end right on
  // her way, thinner than the way-finding's step; head-on she stood stuck at its tip, in the forest where a way comes into
  // the beech's room)
  for (const a of [0.45, -0.45, 0.9, -0.9]) {
    const c = Math.cos(a),
      s = Math.sin(a),
      ax = dx * c - dz * s,
      az = dx * s + dz * c;
    if (free(f.x + ax, f.z + az, fromH, f, 0, was) && past(f.x, f.z, f.x + ax, f.z + az, fromH, f, was)) {
      f.x += ax;
      f.z += az;
      return true;
    }
  }
  // (only a shoulder is held, by a pole or the corner of a house: she turns it past, a little to that side as she goes)
  if ((f === girl || f === uni) && free(f.x + dx, f.z + dz, fromH, f, -1)) {
    const st = Math.hypot(dx, dz),
      rx = Math.cos(camYaw),
      rz = -Math.sin(camYaw);
    for (const k of [0.1, 0.2, 0.3, 0.4])
      for (const e of [1, -1]) {
        if (!free(f.x + dx * 2 + rx * e * k, f.z + dz * 2 + rz * e * k, fromH, f, 0, was)) continue;
        const d = e * Math.min(k, st * 0.8);
        if (!free(f.x + rx * d, f.z + rz * d, fromH, f, 0, was)) continue;
        f.x += rx * d;
        f.z += rz * d;
        return true;
      }
  }
  return false;
}
/** walking mostly towards the camera shows her front, mostly away her back, else her side (with a margin so it never flickers) */
function viewFor(f) {
  if (!f.views.front) return 'side';
  const [dx, dz] = toScreen(f.dirX, f.dirZ),
    ax = Math.abs(dx),
    az = Math.abs(dz);
  if (az > ax * 1.5) return dz > 0 ? 'front' : 'back';
  if (ax > az * 1.1) return 'side';
  return f.view;
}

/* ---------------- input: tap to walk, hold to steer, arrows/WASD ---------------- */
const keys = new Set();
addEventListener('keydown', e => {
  keys.add(e.key.toLowerCase());
  audio();
  // Space or Enter: the toy's own act, getting off (Oscar: down and S are walking keys, they threw her off the car and the swing)
  if (e.key === 'Escape' && !e.repeat && rideOff.press()) return;
  if (playing && !e.repeat && [' ', 'enter'].includes(e.key.toLowerCase())) playAct = true;
});
addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
addEventListener('blur', () => keys.clear());
const ray = new THREE.Raycaster(),
  ndc = new THREE.Vector2();
let target = null,
  hold = null;
function pickAt(cx, cy) {
  const r = canvas.getBoundingClientRect();
  ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hits = ray.intersectObjects(
    [...baseTaps, ...sets.flatMap(s => s.taps), ...sets.flatMap(s => s.ground)],
    false
  );
  // a figure is a rectangle of card with a cutout on it: only the cutout (and a finger's width round it) takes the tap
  // (and a card that is put away, a bun not yet handed out, a note not yet played, takes no tap at all)
  const shown = o => {
    for (; o; o = o.parent) if (!o.visible && !o.userData.baked) return false;
    return true;
  }; // (glued pieces are hidden, but stand for what they were glued into)   // (a hidden thing is not there to tap: a plant not grown yet)
  // (an invisible box for one part of a big figure, the giant's nose: only where his card is drawn behind the finger)
  const onCard = f => !f || ray.intersectObject(f.g, true).some(h => h.object.userData.fig === f && solidAt(f, h.uv));
  const fair = h =>
      shown(h.object) &&
      onCard(h.object.userData.partOf) &&
      !(h.object.userData.fig === zus && !zus.out) &&
      (!h.object.userData.fig || (h.object.userData.fig.g.visible && solidAt(h.object.userData.fig, h.uv))),
    first = hits.find(fair);
  // (somebody who shows the way, fair-cliff.js's parrot: a tap where he is drawn is for him, not for the bench he flies over)
  const lead = hits.find(h => h.object.userData.fig?.leads && fair(h));
  if (lead && lead.distance < first.distance + 4) return lead;
  const hers = h => h.object.userData.fig === girl || h.object.userData.inHand;
  // (she wears something a tap takes off: then the tap is for her, whoever stands behind her)
  if (first && hers(first) && !girl.onTap) {
    const behind = hits.find(h => h !== first && fair(h) && h.object.userData.tap && !hers(h));
    if (behind) return behind;
  } // (she is never in the way of what stands behind her: a tap there is for that, the kitten's tail behind her, not a hop)
  return first || null;
}
/** a finger that hit nothing: was it within a finger's width of something that answers a tap? Measured on the screen, so a
 *  thing that is small because the camera stands far back is as easy to hit as a big one (everything is at least 48 points across) */
/* ---------------- a game controller (a PS5 DualSense, an Xbox pad: the browser's 'standard' layout), as in the pixel game ----------------
   Oscar: "i want to be able to play this with playstation controller like pixel art game". Everything here is tapped where
   it stands, and with a controller she walks up to it anyway, so ✕ does what is nearest her (an animal, somebody, a toy,
   a thing; a tree only when nothing else is near; a little paper arrow shows above what it will be). Toys that offer two
   things take ✕ and △ for them (the picnic: an apple, a nut; up in the treehouse: the telescope, the zipline).
     left stick, d-pad   walk (ride, fly, and on a toy: push)       ✕   do what is nearest        ○   hop, or off a toy
     △   a toy's second thing, or hello to the unicorn                 L1  the other sister          L2  on or off her unicorn
     R2  up in the air, and down again                                 R1  day or evening            Options  the three saves
   In the three saves: the stick picks one, ✕ plays it, ○ closes them. (A browser shows a controller to the page only after a button on it is pressed) */
const PB = { X: 0, O: 1, SQ: 2, TRI: 3, L1: 4, R1: 5, L2: 6, R2: 7, OPT: 9, UP: 12, DOWN: 13, LEFT: 14, RIGHT: 15 };
const pad = { on: false, prev: [], move: [0, 0], pick: 0, lastMove: 0 };
const spotAt = s => {
  const f = s.obj.children[0]?.children[0]?.userData.fig;
  if (f) return f.g.visible && f.pose.visible ? new THREE.Vector3(f.x, f.y + (f.lift || 0) + f.H * 0.45, f.z) : null;
  if (s.obj.userData.mobileTarget) return new THREE.Box3().setFromObject(s.obj).getCenter(new THREE.Vector3());
  return s.c || (s.c = new THREE.Box3().setFromObject(s.obj).getCenter(new THREE.Vector3()));
};
function nearestThing() {
  let best = null,
    bd = 2.4;
  const trees = new Set(sets.flatMap(q => q.trees.map(t => t.g)));
  for (const s of [...baseSpots, ...sets.flatMap(q => q.tapSpots)]) {
    if (s.obj.userData.tapWhenVisible && !s.obj.visible) continue;
    const f = s.obj.children[0]?.children[0]?.userData.fig;
    if (f === girl || (f === uni && !inHand && !heldFall) || (f === zus && !zus.owner) || (f && f.thing && !f.onTap))
      continue; // (and not a picture that does nothing: the fruit on the stall's counter)   // (the unicorn only to give her something)
    const v = spotAt(s);
    if (!v || Math.abs(v.y - girl.y) > 3) continue;
    let d = Math.hypot(v.x - girl.x, v.z - girl.z) * (trees.has(s.obj) ? 1.8 : 1);
    if ((v.x - girl.x) * girl.face < -0.4) d += 0.4; // (what is in front of her first; trees last)
    if (d < bd) {
      bd = d;
      best = s;
    }
  }
  return best;
}
const padMark = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.2, 4), paper('#f4a6c4'));
padMark.rotation.x = Math.PI;
padMark.visible = false;
scene.add(padMark);
function readPad() {
  const gp = [...(navigator.getGamepads ? navigator.getGamepads() : [])].find(g => g && g.connected);
  if (!gp) {
    pad.move = [0, 0];
    padMark.visible = false;
    return;
  }
  const b = i => !!gp.buttons[i] && gp.buttons[i].pressed,
    press = i => b(i) && !pad.prev[i];
  let x = gp.axes[0] || 0,
    y = gp.axes[1] || 0;
  if (Math.hypot(x, y) < 0.22) x = y = 0;
  if (b(PB.LEFT)) x = -1;
  if (b(PB.RIGHT)) x = 1;
  if (b(PB.UP)) y = -1;
  if (b(PB.DOWN)) y = 1;
  pad.move = [x, y];
  if (x || y || gp.buttons.some(q => q.pressed)) pad.on = true;
  const book = document.querySelector('.padbook');
  if (book) {
    // a sheet over the game (the three saves, the shop): the stick picks a card, ✕ takes it, ○ closes
    const cards = [...book.querySelectorAll('.padcard')],
      cols = +book.dataset.cols || cards.length,
      n = cards.length;
    if (pad.book !== book) {
      pad.book = book;
      pad.pick = 0;
    }
    if ((Math.abs(x) > 0.5 || Math.abs(y) > 0.5) && performance.now() - pad.lastMove > 260) {
      const d = Math.abs(x) > Math.abs(y) ? Math.sign(x) : Math.sign(y) * cols;
      pad.pick = (((pad.pick + d) % n) + n) % n;
      pad.lastMove = performance.now();
    }
    cards.forEach((c, i) => c.classList.toggle('padsel', i === pad.pick));
    pad.move = [0, 0];
    if (press(PB.X)) cards[pad.pick]?.click();
    if (press(PB.O) || press(PB.OPT)) {
      const xb = book.querySelector('.shop-x');
      if (xb) xb.click();
      else book.remove();
    }
  } else {
    if (press(PB.X)) {
      if (playing) {
        if (playing.pad && playing.pad.x) playing.pad.x();
        else playAct = true;
      } else if (!through) {
        const s = nearestThing();
        if (s) {
          try {
            s.fn();
          } catch (e) {}
        } else {
          girl.hopV = 3.2;
          sfx.hop();
        }
      }
    }
    if (press(PB.O)) {
      if (rideOff.press()) {
      } else if (playing) playAct = true;
      else {
        girl.hopV = 3.2;
        sfx.hop();
      }
    }
    if (press(PB.TRI)) {
      if (playing) {
        if (playing.pad && playing.pad.tri) playing.pad.tri();
      } else if (!uni.away) tapFigure(uni);
    }
    if (press(PB.L1)) swapSisters();
    if (press(PB.L2)) {
      if (ride.on) {
        if (!flight.on) dismount();
      } else mount();
    }
    if (press(PB.R2)) {
      if (flight.on) land();
      else takeOff();
    }
    if (press(PB.R1)) skyBtn.click();
    if (press(PB.SQ) && gear.camera) finder ? closeEye() : openEye();
    if (press(PB.OPT)) {
      pad.pick = saveSlot - 1;
      openSaves();
    }
  }
  pad.prev = gp.buttons.map(q => q.pressed);
  // the little arrow over what ✕ will do
  const s = pad.on && !playing && !through && !flight.on ? nearestThing() : null,
    v = s && spotAt(s);
  padMark.visible = !!v;
  if (v) padMark.position.set(v.x, v.y + 0.55 + Math.sin(time * 5) * 0.06, v.z);
}
function nearTap(cx, cy, reach = 24) {
  const r = canvas.getBoundingClientRect(),
    v = new THREE.Vector3();
  let best = null,
    bd = reach;
  for (const s of [...baseSpots, ...sets.flatMap(q => q.tapSpots)]) {
    if (s.obj.userData.tapWhenVisible && !s.obj.visible) continue;
    // (`exact`: only a finger on the thing itself, not one that just missed it: the fair's paper cutter)
    if (s.obj.userData.exact) continue;
    const f = s.obj.children[0]?.children[0]?.userData.fig;
    if (f && (!f.g.visible || (f === zus && !zus.out))) continue;
    if (f) v.set(f.x, f.y + f.H * 0.45, f.z);
    else v.copy(spotAt(s));
    // On a close climb, distant toys can project onto the steps through the hill.
    if (shot.tapRange && Math.hypot(v.x - girl.x, v.z - girl.z) > shot.tapRange) continue;
    v.project(camera);
    if (v.z > 1) continue;
    const d = Math.hypot(r.left + ((v.x + 1) / 2) * r.width - cx, r.top + ((1 - v.y) / 2) * r.height - cy);
    if (d < bd) {
      bd = d;
      best = s;
    }
  }
  return best;
}
const alphaCache = new WeakMap();
function solidAt(fig, uv) {
  const map = fig.mat.map;
  let cv = alphaCache.get(map);
  if (!cv || cv.version !== map.version) {
    const c = map.image,
      { data } = c.getContext('2d').getImageData(0, 0, c.width, c.height),
      see = new Uint8Array(c.width * c.height);
    for (let i = 0; i < see.length; i++) see[i] = data[i * 4 + 3];
    alphaCache.set(map, (cv = { width: c.width, height: c.height, see, version: map.version }));
  }
  const px = Math.round(uv.x * (cv.width - 1)),
    py = Math.round((1 - uv.y) * (cv.height - 1)),
    // (`reach`: the finger's width round the drawing as a part of the card's width; a huge card wants far less)
    r = Math.max(1, Math.round(cv.width * (fig.reach ?? 0.08)));
  for (let dy = -r; dy <= r; dy += r)
    for (let dx = -r; dx <= r; dx += r) {
      const x = clamp(px + dx, 0, cv.width - 1),
        y = clamp(py + dy, 0, cv.height - 1);
      if (cv.see[y * cv.width + x] > 128) return true;
    }
  return false;
}
function groundPoint(cx, cy) {
  const r = canvas.getBoundingClientRect();
  ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  return ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -girl.y), new THREE.Vector3()); // nothing when the finger is on the sky
}
canvas.addEventListener('pointerdown', e => {
  if (dragging) return;
  audio();
  canvas.setPointerCapture(e.pointerId);
  // (a toy may let her go for a tap that is not meant for it: that tap is then an ordinary one, the drawbridge's winch)
  playing?.past?.(e.clientX, e.clientY);
  if (playing) {
    // while she plays the finger belongs to the toy: on her it lets go, beside her it pushes that way
    if (playing.lets) {
      const hit = pickAt(e.clientX, e.clientY);
      if (hit && hit.object.userData.tap && playing.lets(hit.object)) {
        hit.object.userData.tap(hit);
        return;
      }
    } // (unless the toy lets a few things of its own be tapped: the picnic's food)
    {
      const [hx, hy] = herOnScreen();
      rideOff.pushed();
      const took = playing.touch && playing.touch(Math.hypot(e.clientX - hx, e.clientY - hy), e.clientX, e.clientY);
      // (it may answer with something to drag, as S.drag's: the drawbridge's wheel, turned round with the finger)
      if (took && took.move) dragging = { id: e.pointerId, d: took };
      if (took) return;
    } // (a toy that takes the taps itself, given how far from her they are: the rocking unicorn)
    // (`off`: there is a button to get off with, so a finger on her is a push like any other. `mine`: on her it still does something of its own)
    playTap = true;
    const [hx, hy] = herOnScreen();
    if ((!('off' in playing) || playing.mine) && Math.hypot(e.clientX - hx, e.clientY - hy) < (playing.herself ?? 34)) {
      // (`grab`: a finger may take hold of her and swing: the conductor's baton. Only a finger that comes up again where it
      //  went down is the tap that lets go)
      if (playing.grab)
        hold = {
          id: e.pointerId,
          x: e.clientX,
          y: e.clientY,
          t: performance.now(),
          since: time,
          on: [e.clientX, e.clientY]
        };
      else playAct = true;
    } else hold = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), since: time };
    return;
  }
  if (flight.on) {
    const p = groundPoint(e.clientX, e.clientY);
    if (p && !flight.landing && !flight.intro) target = { x: p.x, z: p.z };
    return;
  } // in the air a tap is only where to fly
  {
    const dh = dragPick(e.clientX, e.clientY);
    if (dh) {
      dragging = { id: e.pointerId, d: dh };
      return;
    }
  } // something to drag with the finger comes first (the castle's keys, to their gate)
  // (a set may say where a tap goes before the thing under the finger does: the forest's lane of pines, where the camera
  // looks along the way. Not a tap on her, her unicorn or her sister)
  if (!through) {
    const fig = pickAt(e.clientX, e.clientY)?.object.userData.fig,
      to =
        !fig || ![girl, uni, zus].includes(fig)
          ? set?.steerTap?.(groundPoint(e.clientX, e.clientY), e.clientY < herOnScreen()[1] + 12, fig)
          : null;
    if (to) {
      target = goTo(...to);
      hold = null;
      return;
    }
  }
  // (on the doormat itself also when she or who is with her stands on it: a tap there is not for them)
  const mat = doorAt(e.clientX, e.clientY, true);
  if (mat) {
    const o = pickAt(e.clientX, e.clientY)?.object.userData;
    if (!o?.tap || [girl, uni, zus].includes(o.fig)) return walkOut(mat);
  }
  const hit = pickAt(e.clientX, e.clientY); // something to drag with the finger (the castle's keys, to their gate)
  // (a thing that answers 'on' only rustled: the tap was for the ground behind it as well)
  const walkOn = () => {
    const p = groundPoint(e.clientX, e.clientY);
    if (p) target = goTo(p.x, p.z);
  };
  function lift(piece) {
    if (through || ride.on) return false;
    const d = sets.find(q => q.table)?.table.grab(piece, e.clientX, e.clientY);
    if (!d) return false;
    dragging = { id: e.pointerId, d };
    target = hold = null;
    return true;
  }
  if (hit && hit.object.userData.tap) {
    if (lift(hit)) return;
    // (with the camera right behind her the stone she wants lies behind her on the picture: the set may say what it means)
    if (
      hit.object.userData.fig === girl &&
      sets.some(q => q.screenTap && q.screenTap(e.clientX, e.clientY, null, true))
    )
      return;
    const was = target;
    inPlace = false;
    if (hit.object.userData.tap(hit) === 'on') walkOn();
    else {
      const f = hit.object.userData.fig;
      if (!hit.object.userData.inHand && !hit.object.userData.worn) comeUp(was, f, f ? f.x : hit.point.x, f ? f.z : hit.point.z);
    }
    return;
  } // (the hit goes along: a field of flowers is one piece and has to know which flower)
  for (const q of sets) {
    const took = q.screenTap && q.screenTap(e.clientX, e.clientY, hit),
      at = [e.clientX, e.clientY];
    if (!took) continue;
    // (or with something to drag, as S.drag's: a line drawn in the sea, fair-sealight.js)
    if (took.move) dragging = { id: e.pointerId, d: took };
    hold = took === 'hold' ? { id: e.pointerId, x: at[0], y: at[1], t: performance.now(), ask: q, at } : null;
    return;
  }
  {
    const d = doorAt(e.clientX, e.clientY);
    if (d) return walkOut(d);
  }
  {
    const p = hit ? hit.point : groundPoint(e.clientX, e.clientY),
      [hx, hy] = herOnScreen(),
      fromHer = Math.hypot(e.clientX - hx, e.clientY - hy);
    if (p && sets.some(q => q.groundTap && q.groundTap(p.x, p.z, fromHer))) return;
  } // (a set may want a tap on the ground for itself, before what is only near the finger: the spade digs where she is told)
  const near = nearTap(e.clientX, e.clientY);
  if (near) {
    const mesh = near.obj.children[0]?.children[0];
    if (mesh?.userData.fig && lift({ object: mesh })) return;
    const was = target,
      f = mesh?.userData.fig,
      at = f || spotAt(near);
    inPlace = false;
    if (near.fn() === 'on') walkOn();
    else if (at) comeUp(was, f, at.x, at.z);
    return;
  }
  const walk = () => {
    const p = hit ? hit.point : groundPoint(e.clientX, e.clientY);
    // (a set with levels, the candy town: a tap on another level goes there by its stairs, as a tap on a thing there does;
    // straight on she walked into the cliff below it)
    if (p && !sets.some(q => q.levelWay && q.levelWay(p.x, p.z, () => (target = goTo(p.x, p.z)))))
      target = goTo(p.x, p.z);
  };
  walk();
  hold = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), walk, from: [e.clientX, e.clientY] };
});
/** On a set that says `comes` a tap always brings her there: a thing that only answers where it stands (a pigeon, a
 *  lantern, a ladybird) has her walk up beside it as well. For a small child a tap is "go there", and one that moves
 *  nothing looks broken. `was`: where she was going before the tap; what the thing itself had her do comes first.
 *  `comes: 'level'`, where there are ledges, cliffs and water: only to what stands on ground about as high as hers */
function comeUp(was, fig, x, z) {
  if (!set?.comes || inPlace || target !== was || playing || through || dragging || flight.on) return;
  if ([girl, uni, zus].includes(fig) || Math.hypot(girl.x - x, girl.z - z) < 1.4) return;
  const to = besideSpot(x, z, 0.8),
    h = heightAt(...to);
  if (set.comes === 'level' && (h === null || Math.abs(h - (girl.y || 0)) > 0.4)) return;
  target = goTo(...to);
}
let dragging = null;
const drags = []; // the pieces of things that can be dragged (S.drag); each piece's userData.drag answers start / move / end
/** a draggable thing under the finger that is willing to be dragged now (its start says so), or null */
function dragPick(cx, cy) {
  const live = drags.filter(o => {
    let v = true;
    o.traverseAncestors(a => {
      if (!a.visible) v = false;
    });
    return v && o.parent && o.parent.visible;
  });
  if (!live.length) return null;
  const r = canvas.getBoundingClientRect();
  ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  for (const h of ray.intersectObjects(live, false)) {
    const d = h.object.userData.drag;
    if (d && d.start(cx, cy) !== false) return d;
  }
  return null;
}
canvas.addEventListener('pointermove', e => {
  if (dragging && dragging.id === e.pointerId) {
    dragging.d.move(e.clientX, e.clientY);
    return;
  }
  if (hold && hold.id === e.pointerId) {
    hold.x = e.clientX;
    hold.y = e.clientY;
    if (hold.on && Math.hypot(hold.x - hold.on[0], hold.y - hold.on[1]) > 12) hold.on = null;
  }
});
const endHold = e => {
  if (dragging && dragging.id === e.pointerId) {
    const d = dragging.d;
    dragging = null;
    if (e.type === 'pointercancel' && d.cancel) d.cancel();
    else d.end(e.clientX, e.clientY);
    return;
  }
  if (hold && hold.id === e.pointerId) {
    if (playing) {
      if (hold.on) {
        hold = null;
        playAct = true;
        return;
      }
      hold.up = time;
      return;
    }
    const h = hold,
      long = performance.now() - h.t;
    hold = null;
    if (h.ask || long <= 220) return;
    target = null;
    if (e.type === 'pointercancel' || flight.on || through) return;
    // (she was steered to a door with the finger: on through it)
    const d = doorAt(e.clientX, e.clientY);
    if (d) walkOut(d);
    // (a small child's tap is a slow one: a finger that stayed where it was is still a place to go, all the way)
    else if (h.walk && long < 800 && Math.hypot(h.x - h.from[0], h.y - h.from[1]) < 14) h.walk();
  }
};
canvas.addEventListener('pointerup', endHold);
canvas.addEventListener('pointercancel', endHold);
function cancelLift() {
  if (dragging?.d.cancel) {
    dragging.d.cancel();
    dragging = null;
  }
}
window.addEventListener('blur', cancelLift);
canvas.addEventListener('lostpointercapture', e => {
  if (e.pointerId === dragging?.id) cancelLift();
});

/* ---------------- day, evening and rain ---------------- */
let eve = 0,
  eveTarget = 0,
  gloom = 0,
  gala = 0,
  dusk = 0,
  storming = 0, // (frames a story's storm still holds the sky: S.storm)
  skyNight = false,
  twilight = 0,
  twilightTone = null,
  rainTarget = 0; // (rain.js: 1 while it rains; never in the evening. It is not chosen: weather.js lets it rain)
const skyBtn = document.getElementById('sky');
/** the button shows the sun by day and the moon at night (an svg has no `hidden` of its own: the attribute is set).
 *  Night always stops the rain */
function skyIcon(night) {
  if (night) rainTarget = 0;
  skyNight = night;
  document.getElementById('sun').toggleAttribute('hidden', night);
  document.getElementById('moon').toggleAttribute('hidden', !night);
}
// (Oscar, 2026-12-04: rain is no longer a third sky on this button, "it serves no story purpose"; it comes by itself, weather.js)
skyBtn.addEventListener('click', () => {
  // (a storm is not to be clicked away)
  if (storming) return void sfx.click();
  eveTarget = eveTarget ? 0 : 1;
  skyIcon(!!eveTarget);
  sfx.chime();
});
const C = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t);

/* ---------------- post: lens focus, glow, film look ---------------- */
const halfOK =
  renderer.extensions.has('EXT_color_buffer_half_float') || renderer.extensions.has('EXT_color_buffer_float');
let rt = null;
// (the cloud over the castle island lies in this pass: mist.js)
const mist = makeMist();
const post = new THREE.ShaderMaterial({
  uniforms: {
    ...mist.uniforms,
    tColor: { value: null },
    tDepth: { value: null },
    res: { value: new THREE.Vector2() },
    near: { value: camera.near },
    far: { value: camera.far },
    focus: { value: 14 },
    dof: { value: 8 },
    range: { value: 1 },
    seed: { value: 0 },
    eve: { value: 0 },
    wet: { value: 0 }
  },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  defines: { TAPS: DOF ? BLUR : 1 },
  fragmentShader: `
    uniform sampler2D tColor; uniform sampler2D tDepth; uniform vec2 res; uniform float near, far, focus, dof, range, seed, eve, wet; varying vec2 vUv;
    float lin(float d){ float z=d*2.-1.; return 2.*near*far/(far+near-z*(far-near)); }
    vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
    vec3 srgb(vec3 c){ c=max(c,0.); return mix(c*12.92, 1.055*pow(c,vec3(1./2.4))-.055, step(vec3(.0031308),c)); }
    float hash(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233))+seed)*43758.5453); }
    float cocAt(vec2 uv){ float d=lin(texture2D(tDepth,uv).r); float df=(d-focus)/range; return df>0. ? clamp((df-2.6)/8.,0.,1.) : clamp((-df-2.)/4.,0.,1.); }   // sharp from 2 in front of her to 2.6 behind (x range), then softening
${MIST_GLSL}
    void main(){
      float coc=cocAt(vUv);
      float r=coc*dof; vec3 acc=vec3(0.); float wsum=0.; vec3 bl=vec3(0.);
      // (a sharp pixel's taps all land on itself: the same colour without the 48 lookups, most of her part of the picture.
      // Inside a branch a lookup cannot work out its own mip level, which drew a line where sharp meets soft: so each
      // lookup is given the slopes it had before, worked out here, outside the branch)
      vec2 gx=dFdx(vUv), gy=dFdy(vUv); float rx=dFdx(r), ry=dFdy(r);
      if(r<=0.){ acc=textureGrad(tColor,vUv,gx,gy).rgb; wsum=1.; }
      else for(int i=0;i<TAPS;i++){ float fi=float(i); float a=fi*2.39996; float rr=sqrt((fi+.5)/${BLUR}.);
        vec2 o=vec2(cos(a),sin(a))*rr;
        vec2 uv=vUv+o*r/res;
        float w=max(cocAt(uv), coc*.6)+.02;          // a sharp thing in front is not smeared over by the blur behind it
        acc+=textureGrad(tColor,uv,gx+o*rx/res,gy+o*ry/res).rgb*w; wsum+=w;
      }
      vec3 col=acc/wsum;
      bl=max(textureLod(tColor,vUv,3.).rgb-.85,0.)*.5+max(textureLod(tColor,vUv,4.5).rgb-.75,0.)*.8+max(textureLod(tColor,vUv,6.).rgb-.6,0.);
      if(mOn>.5){
        vec4 m=mistOver(vUv,lin(textureLod(tDepth,vUv,0.).r),fract(52.9829*fract(dot(floor(vUv*res),vec2(.06711,.00584)))));
        col=mix(col,m.rgb,m.a); bl*=1.-m.a;
      }
      col+=bl*(.25+eve*1.5);
      col=aces(col*1.05);
      // film: lifted blacks, warm highlights, a touch of teal in the shadows
      float l=dot(col,vec3(.2126,.7152,.0722));
      col=mix(col, col*vec3(.92,1.,1.04), (1.-l)*.35);
      col=mix(vec3(l),col,1.12-.5*wet);
      // rain (rain.js): greyer, a little cooler and darker
      col*=mix(vec3(1.),vec3(.9,.95,1.02),wet);
      col=col*.97+.018;
      vec2 q=vUv-.5; col*=1.-dot(q,q)*(.75+eve*.4);
      vec3 o=srgb(col);
      o+=(hash(vUv*res)-.5)*.035;
      gl_FragColor=vec4(o,1.);
    }`,
  depthTest: false,
  depthWrite: false
});
const postScene = new THREE.Scene(),
  postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
{
  const tri = new THREE.BufferGeometry();
  tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  tri.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
  const q = new THREE.Mesh(tri, post);
  q.frustumCulled = false;
  postScene.add(q);
}

let camDist = 15,
  camH = 6.2,
  portrait = false,
  dofBase = 9,
  camCut = true;
function resize() {
  const w = innerWidth,
    h = innerHeight;
  if (!w || !h) return; // a window with no size yet (a page opened in the background): wait for the real size, or the camera ends up nowhere
  DPR = dprFor(w, h);
  renderer.setPixelRatio(DPR);
  renderer.setSize(w, h, false);
  const a = w / h;
  camera.aspect = a;
  portrait = a < 1;
  camera.fov = camFov = portrait ? 34 : 24;
  camera.updateProjectionMatrix();
  const pw = Math.floor(w * DPR),
    ph = Math.floor(h * DPR);
  if (rt) rt.dispose();
  // (?msaa=2, ?hdr=0 and ?mip=0 are for measuring what each part of the lens pass costs; the game uses none of them)
  rt = new THREE.WebGLRenderTarget(pw, ph, {
    type: halfOK && ASK.get('hdr') !== '0' ? THREE.HalfFloatType : THREE.UnsignedByteType,
    samples: ASK.has('msaa') ? +ASK.get('msaa') : 4,
    depthTexture: new THREE.DepthTexture(pw, ph)
  });
  rt.depthTexture.type = THREE.UnsignedIntType;
  rt.texture.generateMipmaps = ASK.get('mip') !== '0';
  rt.texture.minFilter = THREE.LinearMipmapLinearFilter;
  post.uniforms.tColor.value = rt.texture;
  post.uniforms.tDepth.value = rt.depthTexture;
  post.uniforms.res.value.set(pw, ph);
  dofBase = (portrait ? 6 : 9) * DPR * Math.min(1.4, w / 1100 + 0.4);
}
addEventListener('resize', resize);
resize();

/* ---------------- bake: everything that never moves is glued together, one mesh per kind of paper ----------------
   A diorama is hundreds of little pieces of card, and a phone pays for every piece it draws separately. So once the set is
   built, the pieces that stand still (everything outside a group marked userData.live: trees that sway, the door, the sea
   rows, things on threads, figures) are copied into one mesh per kind of paper, each piece's colour kept in its corners.
   The pieces themselves stay where they are, hidden: a tap still finds them (a hidden mesh still answers a ray), and nothing
   else has to know. A thing that moves as a whole (a tree's crown, a cloud on its thread) is glued the same way inside its
   own group: bake(group) on a live group glues what is in it. */
const baked = { ms: 0, pieces: 0, meshes: 0 };
/** is the triangle with the corners `i`, `j` and `l` of the places `P` (x, y, z, x, ...) one with no area */
function sliver(P, i, j, l) {
  const o = i * 3,
    q = j * 3,
    r = l * 3,
    ax = P[o],
    ay = P[o + 1],
    az = P[o + 2],
    bx = P[q] - ax,
    by = P[q + 1] - ay,
    bz = P[q + 2] - az,
    cx = P[r] - ax,
    cy = P[r + 1] - ay,
    cz = P[r + 2] - az,
    long = Math.max(bx * bx + by * by + bz * bz, cx * cx + cy * cy + cz * cz),
    x = by * cz - bz * cy,
    y = bz * cx - bx * cz,
    z = bx * cy - by * cx;
  return x * x + y * y + z * z <= long * long * 1e-10;
}
/** an attribute's numbers one after the other */
const plain = a => {
  if (a.array && !a.isInterleavedBufferAttribute && !a.normalized) return a.array;
  const out = new Float32Array(a.count * a.itemSize);
  for (let i = 0; i < a.count; i++) for (let k = 0; k < a.itemSize; k++) out[i * a.itemSize + k] = a.getComponent(i, k);
  return out;
};
/** glue pieces one after the other into sheets: where their corners are (p), and if asked their facings (n), their places on the drawing (u) and
 *  their colours (c). `parts`: [shape, where it stands, from which corner, to which, colour]. Says how many corners it came to */
function pour(parts, p, n, u, c) {
  const nm = new THREE.Matrix3();
  let k = 0;
  for (const [shape, at, from, till, col] of parts) {
    // (plain numbers, no vectors: a million and more corners are glued while the game starts)
    // (the corners are looked up in place: a copy of every shape with its corners written out was most of what a phone had to throw away)
    const I = shape.index?.array,
      P = plain(shape.attributes.position),
      N = n && plain(shape.attributes.normal),
      U = u && plain(shape.attributes.uv),
      e = at.elements,
      f = n && nm.getNormalMatrix(at).elements;
    for (let i = from; i < till; i++) {
      // (a sliver with no area, three corners in a line, is left out: it has no facing, and the paper's grain divides
      // by nought on it. That one pixel, smeared by the lens pass, was a burst of dark squares over the screen)
      if ((i - from) % 3 === 0 && (I ? sliver(P, I[i], I[i + 1], I[i + 2]) : sliver(P, i, i + 1, i + 2))) {
        i += 2;
        continue;
      }
      const j = I ? I[i] : i,
        a = j * 3,
        b = k * 3;
      if (p) {
        const x = P[a],
          y = P[a + 1],
          z = P[a + 2],
          w = 1 / (e[3] * x + e[7] * y + e[11] * z + e[15]);
        p[b] = (e[0] * x + e[4] * y + e[8] * z + e[12]) * w;
        p[b + 1] = (e[1] * x + e[5] * y + e[9] * z + e[13]) * w;
        p[b + 2] = (e[2] * x + e[6] * y + e[10] * z + e[14]) * w;
      }
      if (n) {
        const nx = N[a],
          ny = N[a + 1],
          nz = N[a + 2],
          tx = f[0] * nx + f[3] * ny + f[6] * nz,
          ty = f[1] * nx + f[4] * ny + f[7] * nz,
          tz = f[2] * nx + f[5] * ny + f[8] * nz,
          l = 1 / (Math.sqrt(tx * tx + ty * ty + tz * tz) || 1);
        n[b] = tx * l;
        n[b + 1] = ty * l;
        n[b + 2] = tz * l;
      }
      if (u) {
        u[k * 2] = U[j * 2];
        u[k * 2 + 1] = U[j * 2 + 1];
      }
      if (c) {
        c[b] = col.r;
        c[b + 1] = col.g;
        c[b + 2] = col.b;
      }
      k++;
    }
  }
  return k;
}
/** the glued sheets the graphics chip has: how many bytes, and each with when it was last seen */
const SHEETS = { bytes: 0, all: new Set() };
/** A set's sheet keeps only the places of its corners in the page. Its facings, colours and places on the drawing are glued when the chip first
 *  asks for them, go as soon as it has them, and are glued again if the sheet was let go (`letSheetsGo`) and comes back into the picture.
 *  All of them for every island at once is more than an iPhone lets a page have */
function sheetWhenSeen(g, lot, k) {
  const parts = lot.parts.map(([shape, at, from, till, col]) => [shape, at, from, till, lot.c ? col.clone() : null]),
    sizes = { normal: 3, uv: 2, ...(lot.c ? { color: 3 } : {}) },
    held = {},
    mine = { seen: 0, bytes: k * 4 * (3 + 3 + 2 + (lot.c ? 3 : 0)), go: () => g.dispose() };
  for (const [name, size] of Object.entries(sizes)) {
    const a = new THREE.BufferAttribute(new Float32Array(0), size);
    let version = 0;
    a.count = k;
    Object.defineProperty(a, 'array', {
      get: () => {
        if (!held[name]) {
          const n = new Float32Array(k * 3),
            u = new Float32Array(k * 2),
            c = lot.c ? new Float32Array(k * 3) : null;
          pour(parts, null, n, u, c);
          Object.assign(held, { normal: n, uv: u, color: c });
        }
        return held[name];
      },
      configurable: true
    });
    // (three asks for the version of all it draws, each frame: so that says when the sheet was last seen)
    Object.defineProperty(a, 'version', {
      get: () => {
        mine.seen = SHOWN.frame;
        return version;
      },
      set: v => {
        version = v;
      },
      configurable: true
    });
    a.onUpload(() => {
      held[name] = null;
      mine.seen = SHOWN.frame;
      if (!SHEETS.all.has(mine)) {
        SHEETS.all.add(mine);
        SHEETS.bytes += mine.bytes;
      }
    });
    g.setAttribute(name, a);
  }
  g.addEventListener('dispose', () => {
    if (SHEETS.all.delete(mine)) SHEETS.bytes -= mine.bytes;
  });
}
/** with more than `most` bytes of sheets on the chip, those longest out of the picture go (never one seen in the last half minute) */
function letSheetsGo(most = 50e6, unseen = 900) {
  if (SHEETS.bytes <= most) return;
  for (const q of [...SHEETS.all].filter(q => SHOWN.frame - q.seen > unseen).sort((a, b) => a.seen - b.seen)) {
    if (SHEETS.bytes <= most) return;
    q.go();
  }
}
/** `still`: the whole of a set, that nothing asks for its corners' colours again: the page's copy of those goes once the chip has them */
function bake(root, still = false) {
  if (!BAKE) return null;
  const t0 = performance.now(),
    lots = new Map(),
    rel = new THREE.Matrix4();
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert(); // glued in the root's own space, so a root that moves takes its glued pieces along
  const walk = o => {
    if (o.userData.live || !o.visible) return;
    if (o.isMesh && o.geometry.attributes.normal && o.geometry.attributes.uv) {
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      if (mats.every(m => m.isMeshStandardMaterial)) {
        const geo = o.geometry,
          many = geo.index ? geo.index.count : geo.attributes.position.count;
        const groups =
          Array.isArray(o.material) && geo.groups.length
            ? geo.groups
            : [{ start: 0, count: many, materialIndex: 0 }];
        rel.multiplyMatrices(inv, o.matrixWorld);
        for (const gr of groups) {
          const m0 = mats[gr.materialIndex] || mats[0],
            sheet = sheetOf(m0),
            m = sheet || m0,
            key = m.uuid + (o.castShadow ? 'c' : '') + (o.receiveShadow ? 'r' : '');
          let lot = lots.get(key);
          if (!lot)
            lots.set(
              key,
              (lot = { m, cast: o.castShadow, recv: o.receiveShadow, n: 0, parts: [], c: !!sheet })
            );
          const till = Math.min(many, gr.start + gr.count);
          lot.n += till - gr.start;
          lot.parts.push([geo, rel.clone(), gr.start, till, m0.color]);
        }
        o.visible = false;
        o.userData.baked = true;
        baked.pieces++;
      }
    }
    for (const c of o.children) walk(c);
  };
  for (const c of root.children) walk(c);
  const out = new THREE.Group();
  out.userData.live = true;
  out.name = 'baked';
  for (const lot of lots.values()) {
    // (straight into sheets of the right size: gathered in lists first, a set took ten times its own memory for a moment)
    const p = new Float32Array(lot.n * 3),
      n = still ? null : new Float32Array(lot.n * 3),
      u = still ? null : new Float32Array(lot.n * 2),
      c = !still && lot.c ? new Float32Array(lot.n * 3) : null,
      k = pour(lot.parts, p, n, u, c),
      g = new THREE.BufferGeometry(),
      put = (name, a, size) =>
        g.setAttribute(name, new THREE.BufferAttribute(k < lot.n ? a.slice(0, k * size) : a, size));
    put('position', p, 3);
    if (still) sheetWhenSeen(g, lot, k);
    else {
      put('normal', n, 3);
      put('uv', u, 2);
      if (c) put('color', c, 3);
    }
    const m = new THREE.Mesh(g, lot.m);
    m.castShadow = lot.cast;
    m.receiveShadow = lot.recv;
    if (still) rayByPlaces(m);
    out.add(m);
    baked.meshes++;
  }
  root.add(out);
  aside.glued(root);
  baked.ms = performance.now() - t0;
  return out;
}
/** once the graphics chip has a glued sheet, the page's own copy goes (an iPhone's Safari closes a page that holds both) */
const letGo = a =>
  a.onUpload(function () {
    this.array = null;
  });
/** a ray that asks what it hits asks only for the places of its corners */
const ghost = new THREE.Mesh();
function rayByPlaces(m) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', m.geometry.attributes.position);
  m.raycast = (rc, out) => {
    const from = out.length;
    ghost.geometry = g;
    ghost.material = m.material;
    ghost.matrixWorld = m.matrixWorld;
    ghost.raycast(rc, out);
    for (let i = from; i < out.length; i++) out[i].object = m;
  };
}
// (what is gone when the chip loses its memory, a long while in the background: then the game opens afresh, straight in)
canvas.addEventListener('webglcontextrestored', () => {
  writeSave();
  goAgain();
  startOver();
});
/** the sea rows rock, each its own way, so they cannot be glued like the rest. Instead the rows of a piece of the sea are one mesh in
 *  which every corner remembers its colour and which row it belongs to (aK), and the graphics chip does the rocking from the clock (uTick).
 *  The sea of the whole world is some four million corners: here it is only written down which steps of which rows lie in which piece, and
 *  `cutPiece` makes the piece when the camera looks at it */
const seaTick = { value: 0 },
  seaMats = new Map(),
  SEA_D = 0.05, // (how thick a row's card is)
  SEA_Y = -1.08; // (where it stands: its foot is under the bed)
/** how high row `r` is, `u` along it */
const crestOf = (r, turned, u) => {
  const q = turned ? r.z - u : r.base + u;
  return 0.5 + Math.sin(q * 2.1 + r.own) * (turned ? 0.08 : 0.085) + Math.sin(q * 0.7 + r.own * 1.7) * 0.05;
};
function seaPieces(rows, root, chunks, turned = false) {
  const lots = new Map(),
    way = turned ? 1 : 0;
  for (const r of rows) {
    const q = i => (turned ? r.z - (i / r.n) * r.w : r.base + (i / r.n) * r.w);
    for (let i = 0; i < r.n; ) {
      const at = Math.floor(q(i) / 44),
        from = i;
      while (i < r.n && Math.floor(q(i) / 44) === at) i++;
      const across = turned ? r.base : r.z,
        key = at + '|' + Math.floor(across / 22);
      let c = lots.get(key);
      if (!c) {
        const m = new THREE.Mesh(new THREE.BufferGeometry(), seaMat(sheetOf(r.col), way));
        m.receiveShadow = true;
        m.frustumCulled = false;
        m.visible = false;
        m.renderOrder = SEA_ORDER;
        root.add(m);
        lots.set(key, (c = { m, way, box: new THREE.Box3(), parts: [], cut: false, seen: 0 }));
        chunks.push(c);
      }
      c.parts.push([r, from, i]);
      for (const [a, b] of [
        [q(from), -0.6],
        [q(i), 0.6]
      ])
        c.box.expandByPoint(
          turned
            ? new THREE.Vector3(across + b, SEA_Y + (b > 0 ? 1.24 : -0.6), a)
            : new THREE.Vector3(a, SEA_Y + (b > 0 ? 1.24 : -0.6), across + b)
        );
    }
  }
  for (const c of lots.values()) c.box.expandByVector(new THREE.Vector3(turned ? 0 : 0.6, 0, turned ? 0.6 : 0));
  root.userData.live = true;
}
function seaMat(sheet, way) {
  let mat = seaMats.get(sheet.uuid + way); // made once and kept: every set has a sea
  if (!mat) {
    seaMats.set(sheet.uuid + way, (mat = sheet.clone()));
    mat.onBeforeCompile = sh => {
      sh.uniforms.uTick = seaTick;
      sh.uniforms.uLow = seaLow[way];
      sh.vertexShader =
        'attribute float aK; uniform float uTick; uniform float uLow;\n' +
        sh.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\n transformed.' +
            (way ? 'z' : 'x') +
            ' += sin(uTick * .05 + aK * 1.7) * .12; transformed.y -= uLow * .66;'
        );
    };
    mat.customProgramCacheKey = () => 'sea' + way;
  }
  return mat;
}
/** the cards of one piece of the sea: of every row its face, its back and its cut edge on top (and at both ends of the row) */
function cutPiece(c) {
  c.cut = true;
  let v = 0,
    t = 0;
  for (const [r, a, b] of c.parts) {
    const n = b - a,
      ends = (a === 0) + (b === r.n);
    v += 4 * (n + 1) + 4 * n + 4 * ends;
    t += 18 * n + 6 * ends;
  }
  const P = new Float32Array(v * 3),
    N = new Float32Array(v * 3),
    U = new Float32Array(v * 2),
    C = new Float32Array(v * 3),
    K = new Float32Array(v),
    I = v > 65535 ? new Uint32Array(t) : new Uint16Array(t),
    D = SEA_D / 2,
    turned = !!c.way;
  let j = 0,
    e = 0;
  // (u along the row, y up, d through the card: a row that runs north to south lies a quarter turn round)
  const put = (r, col, u, y, d, nu, ny, nd, tu, tv) => {
    P[j * 3] = turned ? r.base + d : r.base + u;
    P[j * 3 + 1] = SEA_Y + y;
    P[j * 3 + 2] = turned ? r.z - u : r.z + d;
    N[j * 3] = turned ? nd : nu;
    N[j * 3 + 1] = ny;
    N[j * 3 + 2] = turned ? -nu : nd;
    U[j * 2] = tu;
    U[j * 2 + 1] = tv;
    C[j * 3] = col.r;
    C[j * 3 + 1] = col.g;
    C[j * 3 + 2] = col.b;
    K[j] = r.k;
    return j++;
  };
  const quad = (a, b, q, d) => {
    I[e++] = a;
    I[e++] = b;
    I[e++] = q;
    I[e++] = a;
    I[e++] = q;
    I[e++] = d;
  };
  for (const [r, a, b] of c.parts) {
    const at = i => (i / r.n) * r.w,
      col = r.col.color,
      edge = whiteEdge.color;
    for (const s of [1, -1]) {
      const j0 = j;
      for (let i = a; i <= b; i++) {
        const u = at(i),
          y = crestOf(r, turned, u);
        put(r, col, u, 0, s * D, 0, 0, s, u, 0);
        put(r, col, u, y, s * D, 0, 0, s, u, y);
      }
      for (let i = 0; i < b - a; i++) {
        const q = j0 + i * 2;
        if (s > 0) quad(q, q + 2, q + 3, q + 1);
        else quad(q + 2, q, q + 1, q + 3);
      }
    }
    for (let i = a; i < b; i++) {
      const u0 = at(i),
        u1 = at(i + 1),
        y0 = crestOf(r, turned, u0),
        y1 = crestOf(r, turned, u1),
        l = Math.hypot(u1 - u0, y1 - y0),
        nu = (y0 - y1) / l,
        ny = (u1 - u0) / l,
        // (the measure of kit.js uvGen: along the outline, whichever way it runs)
        flat = Math.abs(y1 - y0) < Math.abs(u1 - u0),
        q = put(r, edge, u0, y0, D, nu, ny, 0, (flat ? u0 : y0) * 0.7, 1);
      put(r, edge, u1, y1, D, nu, ny, 0, (flat ? u1 : y1) * 0.7, 1);
      put(r, edge, u1, y1, -D, nu, ny, 0, (flat ? u1 : y1) * 0.7, 0);
      put(r, edge, u0, y0, -D, nu, ny, 0, (flat ? u0 : y0) * 0.7, 0);
      quad(q, q + 1, q + 2, q + 3);
    }
    for (const [i, s] of [
      [a === 0 ? 0 : -1, -1],
      [b === r.n ? r.n : -1, 1]
    ]) {
      if (i < 0) continue;
      const u = at(i),
        y = crestOf(r, turned, u),
        q = put(r, edge, u, 0, D, s, 0, 0, 0, 1);
      put(r, edge, u, y, D, s, 0, 0, y * 0.7, 1);
      put(r, edge, u, y, -D, s, 0, 0, y * 0.7, 0);
      put(r, edge, u, 0, -D, s, 0, 0, 0, 0);
      if (s < 0) quad(q, q + 1, q + 2, q + 3);
      else quad(q + 3, q + 2, q + 1, q);
    }
  }
  const g = c.m.geometry;
  // (three asks how far it is, and cannot reckon it from what is gone)
  g.boundingSphere = c.box.getBoundingSphere(new THREE.Sphere());
  g.setAttribute('position', letGo(new THREE.BufferAttribute(P, 3)));
  g.setAttribute('normal', letGo(new THREE.BufferAttribute(N, 3)));
  g.setAttribute('uv', letGo(new THREE.BufferAttribute(U, 2)));
  g.setAttribute('color', letGo(new THREE.BufferAttribute(C, 3)));
  g.setAttribute('aK', letGo(new THREE.BufferAttribute(K, 1)));
  g.setIndex(letGo(new THREE.BufferAttribute(I, 1)));
}
bake(theatre);
for (const g of hungs) bake(g);
/* ---------------- saves: three of them, as in the pixel game ----------------
   For girls who cannot read: each save has its own colour and shows who played it and her egg or unicorn. The game opens
   the save played last, where she left it; an empty one begins with the dream. What a save keeps: who she is, where the
   story stands, her tools, her coins (and which coins of the islands she has picked up, and which first times have
   given a coin), what she owns and has on, where she stands, day or evening. It is written every few seconds while she
   plays (not while a toy has her) and when the page is closed. The button top right (three little cards), held a
   moment, opens the three saves: a tap on one plays it (the page starts again in it); hold the bin under one to start it afresh. ?new
   starts the save being played afresh (the tests use it) */
const SLOTS = 3,
  SLOT_COLS = [
    ['#f4a6c4', '#fbd9e6'],
    ['#f2c65c', '#fbe9b0'],
    ['#8fd0c8', '#d2f0ec']
  ],
  slotKey = n => 'eh-paper-save-' + n;
const store = {
  get: k => {
    try {
      return localStorage.getItem(k);
    } catch (e) {
      return null;
    }
  },
  set: (k, v) => {
    try {
      localStorage.setItem(k, v);
    } catch (e) {}
  },
  del: k => {
    try {
      localStorage.removeItem(k);
    } catch (e) {}
  }
};
const TESTING = ASK.has('test') || ASK.has('dev'); // (?dev, or the older ?test: Oscar's story points, below: then the game plays in a save of its own, and the girls' three are left alone)
let saveSlot = TESTING ? 'test' : Math.min(SLOTS, Math.max(1, +store.get('eh-paper-slot') || 1)),
  // (nothing is written until the save being played is back in the game, or the new game has begun: while the world is built
  // the story still stands at its default, and that must never land on top of a girl's game)
  saving = false;
/* the camera's prints are kept per save in the browser's database, never in the save (camera.js): a full store loses
   prints, never the game. (photoKey: where the first version kept them, in localStorage; moved over when read) */
const photoKey = n => 'eh-paper-fotos-' + n;
const dropPrints = n => {
  store.del(photoKey(n));
  wipePrints(String(n));
};
const photos = makePhotos({
  // (a ?set= link saves nothing, so its photos are kept only while the page is open)
  slot: ASK.has('set') ? null : String(saveSlot),
  button: document.getElementById('camera'),
  sfx,
  has: () => !!gear.camera,
  canShoot: () => !(playing && playing.cinema) && !(+fadeEl.style.opacity > 0.05),
  toggle: () => (finder ? closeEye() : openEye())
});
/* first person through the camera (camera.js makeEye): the view glides into her eyes, a finger dragged turns her head, the
   shutter takes the photo. Standing, she is held still meanwhile (a toy of its own: the stick and arrows turn her head, ✕ on
   the controller is the shutter, ○ closes); on a toy, riding or flying her eyes go along and the rest goes on */
const eyeView = makeEye();
let finder = null,
  eyeToy = null,
  eyeHid = [];
function openEye() {
  if (finder || !gear.camera || (playing && playing.cinema) || through || homeTrip) return false;
  eyeView.open(camYaw);
  if (!playing && !ride.on && !flight.on) {
    eyeToy = {
      step(dt, inp) {
        eyeView.turn(-(inp.x || 0) * dt * 1.5, -(inp.y || 0) * dt * 1.0);
        if (inp.act) closeEye();
      },
      pad: { x: () => photos.take() }
    };
    play(eyeToy);
  }
  finder = openViewfinder({ shoot: () => photos.take(), close: () => closeEye(), turn: (a, b) => eyeView.turn(a, b) });
  sfx.click();
  return true;
}
function closeEye() {
  if (!finder) return false;
  finder.remove();
  finder = null;
  eyeView.close();
  if (eyeToy && playing === eyeToy) stopPlay();
  eyeToy = null;
  sfx.click();
  return true;
}
function peekSave(n) {
  try {
    const s = JSON.parse(store.get(slotKey(n)) || 'null');
    return s && s.stage && s.stage !== 'dream' ? s : null;
  } catch (e) {
    return null;
  }
}
function readSave() {
  if (ASK.has('new')) {
    store.del(slotKey(saveSlot));
    store.del(photoKey(saveSlot));
    photos.wipe();
    const u = new URL(location.href);
    u.searchParams.delete('new');
    history.replaceState(null, '', u.href);
    return null;
  }
  return peekSave(saveSlot);
}
let lastSpot = null,
  lastOn = null, // (the island that spot is on and where it lay then: an island can move between two visits)
  testPoint = null;
function writeSave() {
  if (!STORY || !saving || quest.stage === 'dream') return;
  if (!playing && !through && !flight.on && floorAt(girl.x, girl.z, girl)) {
    lastSpot = [+girl.x.toFixed(2), +girl.z.toFixed(2)];
    lastOn = [set.name, ...(ORIGIN[set.name] || [0, 0])];
  }
  store.set(
    slotKey(saveSlot),
    JSON.stringify({
      v: 1,
      who: girl.kid,
      stage: quest.stage,
      gear: { ...gear, feathers: [...gear.feathers], bits: [...(gear.bits || [])] },
      coins: purse.coins,
      seen: [...purse.seen],
      taken: [...takenCoins],
      own: [...wardrobe.own],
      on: wardrobe.on,
      look: { anna: lookOf('anna'), fenna: lookOf('fenna') },
      where: lastSpot,
      isle: lastOn,
      eve: storming ? 0 : eveTarget,
      t: Date.now(),
      point: testPoint
    })
  );
  if (!TESTING) store.set('eh-paper-slot', String(saveSlot));
}
function restoreSave(sv) {
  if (sv.who && sv.who !== girl.kid && FIGS[sv.who]) {
    const a = girl.kid;
    girl.become(FIGS[sv.who]);
    zus.become(FIGS[a]);
  }
  quest.stage = sv.stage;
  delete gear.arranged;
  delete gear.fair;
  delete gear.cliff;
  delete gear.petSeats;
  delete gear.schilderij;
  delete gear.orkest;
  delete gear.sweets;
  delete gear.lambDown;
  delete gear.storm;
  delete gear.penFriends;
  delete gear.foalFriend;
  delete gear.sawLeap;
  delete gear.cakes;
  delete gear.paper;
  delete gear.been;
  delete gear.wrapped;
  gear.crown = gear.scarf = false; // (a save from before the crown, or grandma's scarf, has none)
  Object.assign(gear, sv.gear || {});
  delete gear.grown;
  delete gear.hook;
  // (the lost star: a save from before it gets the star where the story has come to. In the egg's days there is none yet)
  if (quest.stage === 'baby') gear.star = LOST.starFor(sv.gear || {});
  else delete gear.star;
  if (gear.island || (gear.boat && gear.boat !== 'strand')) gear.oars = true;
  // (the fair: a save from before it)
  if (quest.stage === 'baby') {
    gear.fair = fromOld(gear);
    if (!gear.fair) delete gear.fair;
  }
  gear.feathers = [...(gear.feathers || [])];
  // (a save from when the treehouse gave an acorn)
  gear.bits = (gear.bits || []).map(b => (b === 'eikel' ? 'wantje' : b));
  if (gear.bits.length || gear.potion) gear.metWitch = true;
  // (a first game from before the drawbridge that has been in the forest already: it stays open)
  if (quest.stage === 'zoek' && !gear.sawCave && !gear.cycle && (gear.forestHeard || gear.forestAwake))
    gear.bridgeDown = true;
  wearCoat();
  uni.become(uniSpec());
  purse.coins = sv.coins || 0;
  for (const k of sv.seen || []) purse.seen.add(k);
  for (const id of sv.own || []) wardrobe.own.add(id);
  Object.assign(wardrobe.on, sv.on || {});
  for (const w of ['anna', 'fenna']) {
    setLook(w, sv.look && sv.look[w]);
    delete sweetOn[w];
  }
  redressBoth();
  showCoins(); // (the sister button's face is drawn after this, with her look)
  uni.away = ['dream', 'zoek', 'ei'].includes(quest.stage) || isAlone();
  uni.g.visible = !uni.away;
  if (purse.seen.has('pompoen') || quest.stage === 'baby')
    for (const s of sets) if (s.toys && s.toys.braam && s.toys.braam.openGate) s.toys.braam.openGate(); // the pumpkin shrank when she poured the potion over it (not just because she has the potion: then she still pours it)
  nearby.open = sv.open;
  if (sv.open)
    for (const s of sets) if (s.toys && s.toys[sv.open] && s.toys[sv.open].openGate) s.toys[sv.open].openGate();
  eve = eveTarget = sv.eve ? 1 : 0;
  rainTarget = 0; // (a save from when rain was a sky of its own opens by day: the weather lets it rain, weather.js)
  skyIcon(!!eveTarget);
  // the rainbow island is up in this save (or she was standing on it, in a save from before it could sink): up it comes at once, before she is put back
  if (shared.island) {
    const q = sets.find(s => s.name === 'regenboog');
    if (
      gear.island ||
      (q &&
        sv.where &&
        sv.where[0] > q.box[0] &&
        sv.where[0] < q.box[2] &&
        sv.where[1] > q.box[1] &&
        sv.where[1] < q.box[3])
    )
      shared.island.now();
  }
  // (a save whose place is no floor any more, the forest grew round it on 2026-12-19: the nearest floor to it)
  let where = sv.where ? [...sv.where] : sv.spot ? pointWhere(sv.spot) : sv.where;
  // (the island she was on has moved since: the same spot on it. A save from before that was written down, somewhere on
  // the castle's old place: the castle moved east on 2026-12-22)
  if (where) {
    const [name, ox, oz] = sv.isle || [],
      now = ORIGIN[name];
    if (now) where = [where[0] + now[0] - ox, where[1] + now[1] - oz];
    else if (!sv.isle && !sv.point && where[0] > 111 && where[0] < 166 && where[1] < 17) where[0] += CASTLE_SEA;
  }
  if (where && !floorAt(where[0], where[1], girl))
    search: for (let r = 0.5; r <= 8; r += 0.5)
      for (let a = 0; a < 6.283; a += 0.5 / r) {
        const p = [where[0] + Math.cos(a) * r, where[1] + Math.sin(a) * r];
        if (floorAt(p[0], p[1], girl)) {
          where = p;
          break search;
        }
      }
  // (all alone, and not on that island: a save from before the fair)
  if (isAlone()) {
    const q = sets.find(s => s.name === 'regenboog');
    if (!where || floorAt(where[0], where[1], girl)?.set !== q) where = q.standNow();
  }
  // (a place on an island's ground that is still closed, a save from before it was rebuilt: its landing instead)
  {
    const f = where && floorAt(where[0], where[1], girl);
    if (f && f.set.mayStand && !f.set.mayStand(where[0] - f.set.ox, where[1] - f.set.oz))
      where = [...(f.set.standNow ? f.set.standNow() : f.set.start)];
  }
  const at = where && floorAt(where[0], where[1], girl);
  if (at) {
    [girl.x, girl.z] = where;
    standOn(at.set);
    girl.y = at.h;
    const u = [
      [-1, 0.4],
      [1, 0.4],
      [0, 1]
    ]
      .map(([dx, dz]) => [girl.x + dx, girl.z + dz])
      .find(([x, z]) => heightAt(x, z) !== null) || [girl.x, girl.z];
    [uni.x, uni.z] = u;
    uni.y = heightAt(u[0], u[1]) ?? girl.y;
    eggF.x = uni.x;
    eggF.z = uni.z;
    shot = set.shots[set.shots.length - 1];
    shot = shotFor(girl.x, girl.z);
    Object.assign(cam, shot);
    camCut = true;
  }
  lastSpot = where || null;
  lastOn = where && sv.where ? [set.name, ...(ORIGIN[set.name] || [0, 0])] : null;
}
setInterval(writeSave, 4000);
addEventListener('pagehide', writeSave);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) writeSave();
});
/* Signs of life: every two seconds of play where she is and what the game holds, and `out` when the page is left or put away.
   A page that starts and finds no `out` was closed by the browser (index.html): then she goes straight back in */
const life = { from: 0, seen: [], frame: 0, at: 0 };
function noteLife(out) {
  if (!STORY || TESTING || (!saving && !out) || document.getElementById('opening')) return;
  const now = Date.now();
  life.from ||= now;
  if (life.seen.at(-1) !== set.name) life.seen = [...life.seen, set.name].slice(-12);
  const fps = life.at ? Math.round(((SHOWN.frame - life.frame) * 1000) / Math.max(1, now - life.at)) : 0;
  life.frame = SHOWN.frame;
  life.at = now;
  store.set(
    'eh-paper-life',
    JSON.stringify({
      from: life.from,
      t: now,
      out: !!out,
      set: set.name,
      x: +girl.x.toFixed(1),
      z: +girl.z.toFixed(1),
      play: playing ? playing.look || 'playing' : '',
      seen: life.seen,
      pics: renderer.info.memory.textures,
      mpx: Math.round(SHOWN.px / 1e6),
      geo: renderer.info.memory.geometries,
      fps,
      size: canvas.width + 'x' + canvas.height
    })
  );
}
setInterval(() => document.hidden || pageLeft || noteLife(), 2000);
addEventListener('pagehide', () => noteLife(true));
document.addEventListener('visibilitychange', () => noteLife(document.hidden));
/** a save chosen (here or on the opening's cards): the page starts again in it, without the title (opening, below) */
const goAgain = () => {
  try {
    sessionStorage.setItem('eh-paper-go', '1');
  } catch (e) {}
};
/** The page starts again, by way of an empty one (again.html). Straight from game to game the old world is still in memory
 *  while the new one is built, 3.1 GB in all, and an iPhone's Safari closes the page: so the pictures go at once, and the rest there */
let pageLeft = false;
function startOver(href = location.href) {
  noteLife(true);
  saving = false;
  pageLeft = true;
  renderer.forceContextLoss();
  const u = new URL('again.html', href);
  u.search = new URL(href).search;
  location.replace(u.href);
}
function playSlot(n) {
  writeSave();
  goAgain();
  saveSlot = n;
  store.set('eh-paper-slot', String(n));
  const u = new URL(location.href);
  u.searchParams.delete('new');
  startOver(u.href);
}
function wipeSlot(n) {
  store.del(slotKey(n));
  dropPrints(n);
  if (n === saveSlot) {
    goAgain();
    startOver();
  }
}
/* the picker: three big cards in their colours, her face and her egg or unicorn on each; the bin under a card is held to start it afresh */
const savesBtn = document.getElementById('saves');
function savePicture(sv) {
  const out = sv && !['dream', 'zoek', 'ei'].includes(sv.stage),
    spec = out ? babySpec((sv.gear && sv.gear.coat) || 0, !!(sv.gear && sv.gear.wings)) : EGG,
    cv = cutout(
      spec.w,
      spec.h,
      c => {
        // (the egg in that save's coat, and back to this one's)
        setCoat((sv && sv.gear && sv.gear.coat) || 0);
        spec.draw(c, 0);
        setCoat(coatShown);
      },
      PAPER,
      1
    );
  cv.style.cssText = 'width:' + (out ? 96 : 64) + 'px;height:auto;display:block' + (sv ? '' : ';opacity:.4');
  return cv;
}
function faceOf(who, look) {
  const out = faceCut(who, 96, look);
  out.style.cssText = 'width:52px;height:52px;border-radius:50%;background:#fbf7ee';
  return out;
}
/** both sisters' faces for a save's card (each can be dressed up in the mirror): the one played last in front and a
 *  little bigger, her sister tucked in beside her (Oscar: "the save states should show both characters faces") */
function facesOf(sv) {
  const who = sv.who || 'anna',
    other = who === 'anna' ? 'fenna' : 'anna',
    looks = sv.look || {},
    box = document.createElement('div');
  box.className = 'savefaces';
  const a = faceOf(who, looks[who] || {}),
    b = faceOf(other, looks[other] || {});
  b.classList.add('second');
  box.appendChild(a);
  box.appendChild(b);
  return box;
}
/** her face, cut square round the middle of her head (each sister's own measure: Fenna is drawn taller), `px` wide */
function faceCut(who, px, look) {
  const sp = FIGS[who],
    S2 = 1.5,
    cv = cutout(
      sp.w,
      sp.h,
      c => drawKid(c, who, { view: 'front', pose: 'stand', f: 0, wear: {}, eyes: 'open', look }),
      PAPER,
      S2
    ),
    o = KID[who],
    hx = kidPoints(who, 'front').top[0],
    hy = o.headY - o.head * 0.12,
    r = o.head * 1.42;
  const out = document.createElement('canvas');
  out.width = out.height = px;
  out.getContext('2d').drawImage(cv, (hx - r) * S2, (hy - r) * S2, 2 * r * S2, 2 * r * S2, 0, 0, px, px);
  return out;
}
function openSaves() {
  if (document.getElementById('savebook')) return;
  sfx.chime();
  writeSave();
  const veil = document.createElement('div');
  veil.id = 'savebook';
  veil.className = 'padbook';
  const row = document.createElement('div');
  row.className = 'saverow';
  veil.appendChild(row);
  document.body.appendChild(veil);
  const close = () => veil.remove();
  // the finger that held the button open may come up on a card lying under it: a click counts only after a new press in
  // the book (a controller's or a key's click has no detail)
  let pressed = false;
  veil.addEventListener('pointerdown', () => (pressed = true), true);
  veil.addEventListener(
    'click',
    e => {
      if (e.detail && !pressed) e.stopPropagation();
    },
    true
  );
  veil.addEventListener('pointerdown', e => {
    if (e.target === veil) close();
  });
  for (let n = 1; n <= SLOTS; n++) {
    const sv = peekSave(n),
      [col, light] = SLOT_COLS[n - 1],
      colEl = document.createElement('div');
    colEl.className = 'savecol';
    const b = document.createElement('button');
    b.className = 'savecard padcard' + (n === saveSlot ? ' cur' : '');
    b.style.background = `linear-gradient(${light},${col})`;
    b.setAttribute('aria-label', 'Spel ' + n);
    const face = document.createElement('div');
    face.className = 'saveface';
    if (sv) face.appendChild(facesOf(sv));
    b.appendChild(face);
    b.appendChild(savePicture(sv));
    b.onclick = () => {
      if (n === saveSlot) {
        sfx.click();
        close();
      } else {
        sfx.chime();
        playSlot(n);
      }
    };
    colEl.appendChild(b);
    const bin = document.createElement('button');
    bin.className = 'savebin' + (sv ? '' : ' gone');
    bin.setAttribute('aria-label', 'Spel ' + n + ' weggooien (vasthouden)');
    bin.innerHTML =
      '<svg viewBox="0 0 32 32"><path d="M9 11h14l-1.4 16H10.4z" fill="#e98f8f" stroke="#a85a5a" stroke-width="1.6"/><path d="M7 8h18M13 8V5h6v3" stroke="#a85a5a" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
    let held = null;
    const let_ = () => {
      bin.classList.remove('hold');
      clearTimeout(held);
      held = null;
    };
    bin.addEventListener('pointerdown', e => {
      e.preventDefault();
      bin.classList.add('hold');
      held = setTimeout(() => {
        sfx.thud();
        wipeSlot(n);
        close();
        openSaves();
      }, 1300);
    });
    bin.addEventListener('pointerup', let_);
    bin.addEventListener('pointerleave', let_);
    bin.addEventListener('pointercancel', let_);
    colEl.appendChild(bin);
    row.appendChild(colEl);
  }
}
if (savesBtn) {
  if (ASK.has('set') || TESTING) savesBtn.hidden = true;
  // held, not tapped: a small child touches every button, and one tap led straight to another girl's game
  let held = null;
  const let_ = () => {
    savesBtn.classList.remove('holding');
    clearTimeout(held);
    held = null;
  };
  savesBtn.addEventListener('pointerdown', e => {
    e.preventDefault();
    let_();
    savesBtn.classList.add('holding');
    held = setTimeout(() => {
      let_();
      if (!document.body.classList.contains('cinema')) openSaves();
    }, 1500);
  });
  for (const type of ['pointerup', 'pointerleave', 'pointercancel']) savesBtn.addEventListener(type, let_);
  savesBtn.addEventListener('contextmenu', e => e.preventDefault());
}

/* ---------------- the story points (?test): Oscar's quick way to any part of the story ----------------
   Oscar: "i need like a test mode where i can choose all the parts of the story to quickly test. i.e. the start, after
   getting the egg, etc". With ?test a book button top right opens a list of the story's points, in order; a tap starts
   the game again right there, with what she would have by then (her tools, the unicorn as big as it is then, the first
   times that are behind her). It plays in a save of its own, so the girls' saves are never touched. A point may do one
   thing more once it is there (`after`: the feast unfolding, the flight home). Text, not pictures: it is for Oscar */
const FEATHERS3 = ['uil', 'meeuw', 'papegaai'],
  GATES = ['poort-top', 'trap-gezien'];
const T0 = { potion: true, metWitch: true },
  LAMB = { lambFound: true, lambHome: true },
  T1 = { ...T0, snorkel: true },
  T1b = { ...T1, oars: true },
  T2 = { ...T1b, island: true, boat: 'regenboog', sawMama: true },
  T3 = { ...T2, fair: { step: 'done', prints: [] } },
  T4 = { ...T3, wings: true };
const BITS3 = ['paddenstoel', 'wantje', 'knoop'];
const STORY_POINTS = [
  [
    'The beginning',
    [
      ['The dream (a new game)', null],
      ['Morning: looking for the egg', { stage: 'zoek', at: ['dorp', 'start'] }],
      ['The fortune teller: where is the egg?', { stage: 'zoek', at: ['kat', 'start'] }],
      ['The drawbridge: the keeper lets her', { stage: 'zoek', gear: { sawCave: true }, at: ['dorp', 'gate'] }],
      ['The forest asleep: the harpist', { stage: 'zoek', at: ['bos', 'start'] }],
      ['The lane of sleeping trees', { stage: 'zoek', gear: { forestAwake: true }, at: ['bos', 'lane'] }],
      [
        'The forest awake: to the cave',
        { stage: 'zoek', gear: { forestAwake: true, forestLane: [...Array(13).keys()] }, at: ['bos', 'crossing'] }
      ],
      [
        'The cave, its three puzzles solved: to the egg',
        { stage: 'zoek', gear: { forestAwake: true }, open: 'hol', at: ['hol', 'three'] }
      ],
      ['The drawing on the cave wall: the way to the mountain', { stage: 'ei', at: ['hol', 'nest'], seen: ['ei'] }],
      [
        'The egg found, on her way out of its cave',
        { stage: 'ei', gear: { sawMural: true, sawPumpkin: true }, at: ['hol', 'start'], seen: ['ei'] }
      ],
      ['The witch, with the egg (meeting her)', { stage: 'ei', at: ['bos', 'witch'], seen: ['ei'] }],
      [
        'The witch met: nothing found yet',
        { stage: 'ei', gear: { metWitch: true }, at: ['bos', 'witch'], seen: ['ei'] }
      ],
      ['The pumpkin on the bridge', { stage: 'ei', at: ['dorp', 'thorns'], seen: ['ei'] }],
      [
        'The witch: mushroom, mitten, button found',
        { stage: 'ei', gear: { bits: BITS3, metWitch: true }, at: ['bos', 'witch'], seen: ['ei'] }
      ],
      ['The potion: to the pumpkin on the bridge', { stage: 'ei', gear: T0, at: ['dorp', 'thorns'], seen: ['ei'] }],
      ['The meadow: the egg to the nest on the hill', { stage: 'ei', gear: T0, at: ['wei', 'start'], seen: ['ei'] }],
      [
        'The mountain: the first look at it, and the storm',
        { stage: 'ei', gear: { ...T0, ...LAMB }, at: ['wei', 'fall'], seen: ['ei'] }
      ],
      [
        'The storm: the lamb leads them to the shed',
        { stage: 'ei', gear: { ...T0, ...LAMB, storm: 'dark' }, at: ['wei', 'sheep'], seen: ['ei'] }
      ],
      [
        'The mountain: the egg up to the nest on the top',
        { stage: 'ei', gear: { ...T0, ...LAMB, storm: 'done' }, at: ['wei', 'top'], seen: ['ei'] }
      ]
    ]
  ],
  [
    'The little unicorn',
    [
      [
        'The unicorn is out (she can ride her)',
        { stage: 'baby', gear: T0, at: ['wei', 'hill'], seen: ['ei', 'uitgekomen'] }
      ],
      [
        'The gap in the beach bridge: the baby leaps it',
        { stage: 'baby', gear: T0, at: ['strand', 'north'], seen: ['ei', 'uitgekomen'] }
      ],
      [
        'The beach: the lighthouse blinks',
        { stage: 'baby', gear: { ...T0, star: 'sent' }, at: ['strand', 'light'], seen: ['ei', 'uitgekomen'] }
      ],
      [
        'The beach: the star seen, the boat without an oar',
        { stage: 'baby', gear: { ...T0, star: 'seen' }, at: ['strand', 'jetty'], seen: ['ei', 'uitgekomen'] }
      ],
      [
        'The beach: the star seen, Captain Ko waves',
        {
          stage: 'baby',
          gear: { ...T0, star: 'seen', boatTry: true },
          at: ['strand', 'captain'],
          seen: ['ei', 'uitgekomen']
        }
      ],
      [
        'The dive under the pier: the oars',
        { stage: 'baby', gear: T1, at: ['duik', 'start'], seen: ['ei', 'uitgekomen', 'schat'] }
      ],
      [
        'The cave behind the flowers: the bell',
        { stage: 'baby', gear: T1, at: ['grot', 'start'], seen: ['ei', 'uitgekomen', 'schat'] }
      ],
      [
        'The beach: the gull and the ice cream',
        {
          stage: 'baby',
          gear: { ...T1b, wingTry: true, feathers: ['papegaai'] },
          at: ['strand', 'icecream'],
          seen: ['ei', 'uitgekomen']
        }
      ], // (the witch has asked for it: wingTry)
      [
        'The beach: the boat, the seven rings and the star',
        { stage: 'baby', gear: T1b, at: ['boat'], seen: ['ei', 'uitgekomen'] }
      ],
      // (the fair, one for each step in the save: fair.js. Where she stands follows from the step)
      ...[
        ['jungle', 'The fair: washed ashore', 'ashore'],
        ['jungle', 'The fair: alone in the jungle'],
        ['square', 'The fair: through the great doors, all white'],
        ['asked', 'The fair: the fairy has asked, the stage door is open'],
        ['paper', 'The fair: the paper is a roll, too big'],
        ['small', 'The fair: the roll is small, to the fairy'],
        ['party', 'The fair: surprise, two parcels'],
        ['ribbon', 'The fair: together again'],
        ['boat', 'The fair: the boat on its rails'],
        ['done', 'The fair: the star is hers, the sea is open']
      ].map(([step, name, spot]) => [
        name,
        {
          stage: 'baby',
          gear: {
            ...T1b,
            island: true,
            boat: 'regenboog',
            star: step === 'done' ? 'worn' : 'cake',
            fair: { step, prints: STEPS.indexOf(step) >= 3 ? PRINTS : [] },
            ...(step === 'done' ? { parrotOar: 'back' } : {})
          },
          at: ['regenboog', spot || 'stand-' + step],
          seen: ['ei', 'uitgekomen', 'eiland'],
          // (she falls into the sea: fair-ashore.js)
          ...(spot === 'ashore' ? { after: 'ashore' } : {})
        }
      ]),
      // (by boat to the castle: fair-cliff.js. `row`: where the boat is, in the world's measure)
      ...[
        ['By boat to the castle: on the way', {}, [150, 44]],
        ['By boat to the castle: the first try is done', { cliff: 'stacked' }, [150, 34]],
        ['By boat to the castle: the feather, on to the witch', { sawMama: true, feathers: ['papegaai'] }, [142, 40]]
      ].map(([name, more, row]) => [
        name,
        {
          stage: 'baby',
          gear: { ...T3, sawMama: false, star: 'worn', parrotOar: 'back', ...more },
          at: ['regenboog', 'stand-done'],
          seen: ['ei', 'uitgekomen', 'eiland'],
          after: { row }
        }
      ]),
      [
        "The parrot's feather: to the witch",
        {
          stage: 'baby',
          gear: { ...T3, parrotOar: 'back', feathers: ['papegaai'] },
          at: ['bos', 'witch'],
          seen: ['ei', 'uitgekomen', 'eiland']
        }
      ],
      // after the witch's try: she asked for the gull's feather and the owl's (2026-12-02)
      [
        'The gull: on the beach',
        {
          stage: 'baby',
          gear: { ...T3, parrotOar: 'back', wingTry: true, feathers: ['papegaai'] },
          at: ['strand', 'gull'],
          seen: ['ei', 'uitgekomen', 'eiland']
        }
      ],
      [
        'The owl: in the forest',
        {
          stage: 'baby',
          gear: { ...T3, parrotOar: 'back', wingTry: true, feathers: ['papegaai', 'meeuw'] },
          at: ['bos', 'owl'],
          seen: ['ei', 'uitgekomen', 'eiland']
        }
      ]
    ]
  ],
  [
    'Wings',
    [
      [
        'Three feathers: to the witch',
        {
          stage: 'baby',
          gear: { ...T3, feathers: FEATHERS3 },
          at: ['bos', 'witch'],
          seen: ['ei', 'uitgekomen', 'eiland']
        }
      ],
      [
        'Wings: flying',
        { stage: 'baby', gear: T4, at: ['dorp', 'start'], seen: ['ei', 'uitgekomen', 'eiland'], coins: 40 }
      ],
      [
        'The snow island',
        { stage: 'baby', gear: T4, at: ['sneeuw', 'start'], seen: ['ei', 'uitgekomen', 'eiland'], coins: 40 }
      ]
    ]
  ],
  [
    'The castle',
    [
      [
        'The castle island',
        {
          stage: 'baby',
          gear: T4,
          at: ['kasteel', 'start'],
          seen: ['ei', 'uitgekomen', 'eiland'],
          coins: 40
        }
      ],
      [
        'The castle island: the arch is open',
        {
          stage: 'baby',
          gear: T4,
          at: ['kasteel', 'arch'],
          seen: ['ei', 'uitgekomen', 'eiland', 'kk-boog'],
          coins: 40
        }
      ],
      [
        'The castle island: up in the court',
        {
          stage: 'baby',
          gear: T4,
          at: ['kasteel', 'stairs'],
          seen: ['ei', 'uitgekomen', 'eiland', 'kk-boog', 'kk-hof'],
          coins: 40
        }
      ],
      [
        'The castle island: both chains tight',
        {
          stage: 'baby',
          gear: T4,
          at: ['kasteel', 'court'],
          seen: ['ei', 'uitgekomen', 'eiland', 'kk-boog', 'kk-hof', 'kk-oost', 'kk-west'],
          coins: 40
        }
      ],
      [
        'The castle island: over the bridge',
        {
          stage: 'baby',
          gear: T4,
          at: ['kasteel', 'gate'],
          seen: ['ei', 'uitgekomen', 'eiland', 'kk-boog', 'kk-hof', 'kk-oost', 'kk-west', 'kk-brug'],
          coins: 40
        }
      ],
      [
        'The great hall',
        { stage: 'baby', gear: T4, at: ['kasteelzaal', 'start'], seen: ['ei', 'uitgekomen', 'eiland'], coins: 40 }
      ],
      [
        'The treasure room',
        {
          stage: 'baby',
          gear: T4,
          at: ['schatkamer', 'start'],
          seen: ['ei', 'uitgekomen', 'eiland', 'kk-koning'],
          coins: 40
        }
      ],
      [
        'The stair, at the bottom',
        { stage: 'baby', gear: T4, at: ['kasteeltrap', 'start'], seen: ['ei', 'uitgekomen', 'eiland'], coins: 40 }
      ],
      [
        'A puzzle room: the paintings',
        { stage: 'baby', gear: T4, at: ['kasteelpuzzel1', 'start'], seen: ['ei', 'uitgekomen', 'eiland'], coins: 40 }
      ],
      [
        'The stair, with the first key',
        {
          stage: 'baby',
          gear: T4,
          at: ['kasteeltrap', 'start'],
          seen: ['ei', 'uitgekomen', 'eiland', 'sleutel-1'],
          coins: 40
        }
      ],
      [
        'The stair, its gates open',
        {
          stage: 'baby',
          gear: T4,
          at: ['kasteeltrap', 'start'],
          seen: ['ei', 'uitgekomen', 'eiland', ...GATES],
          coins: 40
        }
      ],
      [
        'The tower top: the stars, and mama comes',
        {
          stage: 'baby',
          gear: T4,
          at: ['kasteeltoren', 'start'],
          seen: ['ei', 'uitgekomen', 'eiland', ...GATES],
          coins: 40
        }
      ]
    ]
  ],
  [
    'The end',
    [
      [
        'The feast unfolds',
        {
          stage: 'baby',
          gear: T4,
          at: ['kasteeltoren', 'start'],
          seen: ['ei', 'uitgekomen', 'eiland', ...GATES, 'magie'],
          coins: 40,
          after: 'unfold'
        }
      ],
      [
        'The feast: the music box for the dance',
        {
          stage: 'baby',
          gear: T4,
          at: ['kasteelzaal', 'musicbox'],
          seen: ['ei', 'uitgekomen', 'eiland', ...GATES, 'magie', 'feest'],
          coins: 40
        }
      ],
      [
        'Falling asleep, and the flight home',
        {
          stage: 'baby',
          gear: T4,
          at: ['kasteelzaal', 'start'],
          seen: ['ei', 'uitgekomen', 'eiland', ...GATES, 'magie', 'feest'],
          coins: 40,
          eve: 1,
          after: 'sleepy'
        }
      ],
      [
        'The morning after a round: a present (the camera)',
        { stage: 'zoek', gear: { cycle: 1, coat: 1, herd: [0] }, at: ['huis', 'start'] }
      ],
      [
        'The flight home, and the dream again',
        {
          stage: 'baby',
          gear: T4,
          at: ['kasteelzaal', 'start'],
          seen: ['ei', 'uitgekomen', 'eiland', ...GATES, 'magie', 'feest'],
          coins: 40,
          eve: 1,
          after: 'ending'
        }
      ]
    ]
  ]
];
/** where a point puts her, in the world's measure */
function pointWhere(at) {
  if (at[0] === 'boat') {
    const b = sets.map(q => q.toys && q.toys.boot).find(Boolean);
    return b ? b.state().stands[0].map(v => +v.toFixed(2)) : null;
  }
  const q = sets.find(s => s.name === at[0]);
  const p = q && q.places[at[1]];
  return p ? [+p[0].toFixed(2), +p[1].toFixed(2)] : null;
}
function goToPoint(name, o) {
  saving = false;
  if (!o) {
    store.del(slotKey('test'));
    dropPrints('test');
  } else
    store.set(
      slotKey('test'),
      JSON.stringify({
        v: 1,
        who: girl.kid,
        stage: o.stage,
        gear: {
          snorkel: false,
          hook: false,
          potion: false,
          wings: false,
          island: false,
          boat: 'strand',
          feathers: [],
          ...(o.gear || {})
        },
        coins: o.coins || 0,
        // (every point but the very start has been out of the house already: no first look over the village, REVEAL)
        seen: [...(o.seen || []), 'buiten'],
        taken: [],
        own: [],
        on: {},
        where: pointWhere(o.at),
        // (and by name: an island that is not there yet has no places to ask, nearby.js)
        spot: o.at,
        isle: SETS[o.at[0]] ? [o.at[0], ...(ORIGIN[o.at[0]] || [0, 0])] : undefined,
        eve: o.eve || 0,
        t: Date.now(),
        point: name,
        after: o.after || null,
        // (a place whose puzzles are solved already: the toy whose gates stand open)
        open: o.open || null
      })
    );
  startOver();
}
function openPoints() {
  if (document.getElementById('pointbook')) return;
  sfx.page();
  const veil = document.createElement('div');
  veil.id = 'pointbook';
  veil.style.cssText =
    'position:fixed;inset:0;z-index:10;background:rgba(40,52,60,.6);overflow-y:auto;-webkit-overflow-scrolling:touch;touch-action:pan-y;padding:calc(env(safe-area-inset-top) + 8px) calc(env(safe-area-inset-right) + 10px) 12px calc(env(safe-area-inset-left) + 10px);box-sizing:border-box;font:600 12.5px/1.2 ui-rounded,system-ui,sans-serif;color:#4a3b30';
  const cols = document.createElement('div');
  cols.style.cssText =
    'display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:8px;max-width:1200px;margin:0 auto;align-items:start';
  veil.appendChild(cols);
  for (const [part, points] of STORY_POINTS) {
    const box = document.createElement('div');
    box.style.cssText =
      'background:#f3ead8;border-radius:12px;padding:6px;box-shadow:0 3px 0 #b9a888;display:flex;flex-direction:column;gap:4px';
    const h = document.createElement('div');
    h.textContent = part;
    h.style.cssText = 'font-size:10.5px;text-transform:uppercase;letter-spacing:.06em;color:#9a8466;padding:1px 3px';
    box.appendChild(h);
    for (const [name, o] of points) {
      const b = document.createElement('button');
      b.textContent = name;
      const cur = (SAVED && SAVED.point === name) || (!SAVED && !o);
      b.style.cssText = `text-align:left;border:0;border-radius:8px;padding:5px 7px;font:inherit;color:inherit;cursor:pointer;background:${cur ? '#f4c6d4' : '#fbf7ee'};box-shadow:0 2px 0 #d8c9ad`;
      b.onclick = e => {
        e.stopPropagation();
        sfx.chime();
        goToPoint(name, o);
      };
      box.appendChild(b);
    }
    cols.appendChild(box);
  }
  veil.addEventListener('pointerdown', e => {
    if (e.target === veil) veil.remove();
  });
  document.body.appendChild(veil);
}
if (TESTING) {
  const b = document.createElement('button');
  b.className = 'btn';
  b.id = 'points';
  b.setAttribute('aria-label', 'story points');
  b.style.right = 'calc(env(safe-area-inset-right) + 150px)';
  b.innerHTML =
    '<svg viewBox="0 0 32 32"><path d="M16 9c-3-2-7-2.5-11-2v17c4-.5 8 0 11 2 3-2 7-2.5 11-2V7c-4-.5-8 0-11 2z" fill="#fbf7ee" stroke="#9a7b5c" stroke-width="1.6" stroke-linejoin="round"/><path d="M16 9v17" stroke="#9a7b5c" stroke-width="1.6"/><path d="M8 12h5M8 15.5h5M19 12h5M19 15.5h5" stroke="#f4a6c4" stroke-width="1.6" stroke-linecap="round"/></svg>';
  b.addEventListener('click', e => {
    e.stopPropagation();
    openPoints();
  });
  document.body.appendChild(b);
}

/* The start. With ?set=... : a look at one island, the unicorn there, as before. Without: the game from its beginning.
   Night, the two sisters asleep in their beds at home, and the dream they share (quest.js). Then it is morning; there is
   no unicorn yet, and the egg is to be found. */
const STORY = !ASK.has('set');
const SAVED = STORY ? readSave() : null; // the save being played (saves, below); direct previews keep only their play layout
if (SAVED) for (const id of SAVED.taken || []) takenCoins.add(id);
// with the title up (index.html), one frame for it to be painted before the world is built: building takes seconds on a
// phone, and a page that is busy from the start may show nothing until it is done (no frame comes in a tab not shown: then
// a tenth of a second)
if (document.querySelector('#opening .op-title'))
  await new Promise(r => {
    requestAnimationFrame(() => setTimeout(r, 0));
    setTimeout(r, 100);
  });
{
  const near = STORY && (ASK.has('near') ? ASK.get('near') !== '0' : !TESTING || ASK.has('dev')) ? savedPart(SAVED) : null,
    work = building(STORY ? (near && near !== 'home' ? 'strand' : 'dorp') : SETS[ASK.get('set')] ? ASK.get('set') : 'eiland', near),
    title = document.querySelector('#opening');
  // (behind the title, or the dark when she goes straight in, a breath after every set: the page answers, and what a set needed only while it was built is given back
  // before the next one. In one go it all piled up, more than an iPhone lets a page have)
  while (!work.next().done) if (title) await new Promise(r => setTimeout(r, 0));
}
// Direct links for playtesting the voyage in a fresh, unsaved island preview.
if (!STORY && ASK.has('bay')) {
  const part = ASK.get('bay');
  if (set.name === 'regenboog' && (part === 'landing' || part === 'sail')) {
    const leaving = part === 'sail';
    Object.assign(gear, {
      boat: 'regenboog',
      island: true,
      wings: false,
      sawMama: leaving,
      feathers: leaving ? ['papegaai'] : [],
      star: leaving ? 'worn' : 'cake'
    });
    gear.fair = fromOld({ ...gear, fair: null });
    if (leaving) gear.parrotOar = 'back';
    wearCoat();
    shared.island.now();
    uni.become(uniSpec());
    if (!leaving) {
      shared.rainbow.land();
      camCut = true;
    }
  } else if (set.name === 'strand' && part === 'eruption') {
    gear.wings = false;
    // (her sister is with them on this trip: `crew`, set-regenboog.js)
    Object.assign(gear, { star: 'seen', oars: true, island: false, fair: null });
    quest.stage = 'baby';
    uni.become(uniSpec());
    sets.find(q => q.name === 'strand').toys.voyage.erupt();
    camCut = true;
  } else if (set.name === 'strand' && part === 'voyage') {
    gear.wings = false;
    uni.become(uniSpec());
    const [x, z] = shared.boat.state().stands[0];
    girl.x = x - 2.4;
    girl.z = z;
    uni.x = x - 3.4;
    uni.z = z;
  }
}
if (SAVED) {
  restoreSave(SAVED);
  testPoint = SAVED.point || null;
  saving = true;
} else if (STORY) {
  const home = sets.find(q => q.name === 'huis');
  gear.potion = false;
  quest.stage = 'dream';
  saving = true;
  uni.away = true;
  uni.g.visible = false;
  eve = eveTarget = 1;
  skyIcon(true);
  [girl.x, girl.z] = home.beds[girl.kid];
  girl.y = 0;
  standOn(home);
  camCut = true;
  // asleep, and the dream waits: it comes a while after the opening (below) has let her in
  home.sleep(girl.kid, Infinity);
}
if (TESTING && SAVED && SAVED.after) {
  // a story point that does one thing more once she is there
  const after = SAVED.after;
  delete SAVED.after;
  setTimeout(() => {
    if (after === 'unfold') {
      const d = (sets.find(q => q.name === 'kasteeltoren') || { doors: [] }).doors.find(q => q.name === 'feest');
      if (d) {
        shared.unfoldNext = true;
        goThrough(d);
      }
    }
    // (out at sea, in the boat, all three of them)
    if (after.row) {
      shared.boat.launch('regenboog');
      shared.boat.goTo(...after.row);
      camCut = true;
    }
    if (after === 'ashore') {
      shared.rainbow.land();
      camCut = true;
    }
    if (after === 'ending') goHome();
    if (after === 'sleepy') {
      const z = sets.find(q => q.name === 'kasteelzaal');
      if (z && z.toys && z.toys.zaal && z.toys.zaal.sleep) z.toys.zaal.sleep();
    }
  }, 1200);
}
/* ---------------- the opening ----------------
   Oscar, 2026-12-01: "a loading animation to make it clear something is going on. can be something simple. then when
   its done loading ... show unicorn island in an appropriate font. then a save file selector appears (or just new game
   when there is no save). the new game should start with the character personalization menu. then when done the
   sleeping scene starts. take some more time before the dreaming of the egg starts".
   index.html shows #opening from the first paint: the game's dark blue, the title's letters popping up one by one and three
   bouncing paper dots under it while the game comes and the world is built (Oscar, 2026-12-02: "title first"; it was dots
   first, the title once built). Then the dark thins to show the room behind and the picker comes, at least 1.5 seconds
   after the title began: the three
   save cards as in the save book (a tap plays one), or with no save at all one big play button. A new game opens the
   mirror (her look) first, over the dark before anything of the game shows (Oscar: "the character selection should be
   shown before the actual game starts with the girls in bed"); when it closes the dark lifts off the girls asleep in
   their beds, and a while later the dream. A save chosen from the picker or the
   save book starts the page again, and that start goes straight in (sessionStorage 'eh-paper-go') */
const opening = document.getElementById('opening'),
  DREAM_WAIT = 4.9;
const homeSet = () => sets.find(q => q.name === 'huis');
function newNight() {
  // the title and cards go, the dark thickens again, and the mirror comes over it (above the opening)
  opening.classList.add('mirror');
  looks.open(() =>
    closeOpening(() => {
      const h = homeSet();
      if (h && h.dreamIn) h.dreamIn(DREAM_WAIT);
    })
  );
  const veil = document.getElementById('mirrorbook');
  if (veil) veil.style.zIndex = 31;
}
/** into the game from the opening: a save goes straight in, a new game through the mirror first */
const startGame = () => (SAVED ? closeOpening() : newNight());
// (keys wait while the opening is up, except for the mirror on it)
const blockKeys = e => {
  if (document.getElementById('opening') && !document.getElementById('mirrorbook')) e.stopImmediatePropagation();
};
function closeOpening(then) {
  opening.classList.add('gone');
  removeEventListener('keydown', blockKeys, true);
  removeEventListener('keyup', blockKeys, true);
  setTimeout(() => opening.remove(), 600);
  if (then) then();
}
let thrownAway = false;
function openingPicks() {
  const row = document.createElement('div');
  row.className = 'op-picks';
  const saves = [1, 2, 3].map(peekSave);
  if (!saves.some(Boolean)) {
    // no game yet: one big play button
    const b = document.createElement('button');
    b.className = 'op-play';
    b.setAttribute('aria-label', 'spelen');
    b.innerHTML =
      '<svg viewBox="0 0 32 32"><path d="M11 7.5v17c0 1 1.1 1.6 2 1.1l13-8.5c.8-.5.8-1.7 0-2.2l-13-8.5c-.9-.5-2 .1-2 1.1z" fill="#fcf8f1"/></svg>';
    b.onclick = () => {
      sfx.chime();
      startGame();
    };
    row.appendChild(b);
  } else
    saves.forEach((sv, i) => {
      const n = i + 1,
        [col, light] = SLOT_COLS[i],
        b = document.createElement('button');
      b.className = 'savecard' + (n === saveSlot ? ' cur' : '');
      b.style.background = `linear-gradient(${light},${col})`;
      b.style.animationDelay = i * 0.12 + 's';
      b.setAttribute('aria-label', 'Spel ' + n);
      const face = document.createElement('div');
      face.className = 'saveface';
      if (sv) face.appendChild(facesOf(sv));
      b.appendChild(face);
      b.appendChild(savePicture(sv));
      b.onclick = () => {
        sfx.chime();
        // (the game behind was thrown away just now: a fresh one needs the page started again, straight in)
        if (n === saveSlot && thrownAway) {
          goAgain();
          startOver();
        } else if (n === saveSlot) startGame();
        else playSlot(n);
      };
      // under a card with a game in it: the bin, held a moment to throw that game away (as in the save book)
      const colEl = document.createElement('div');
      colEl.className = 'savecol';
      colEl.appendChild(b);
      colEl.appendChild(
        holdBin(sv, n, () => {
          sfx.thud();
          store.del(slotKey(n));
          dropPrints(n);
          if (n === saveSlot && SAVED) {
            // the game behind is the one thrown away: it is no longer written, and the cards stay where they are
            // (Oscar: the page starting again here looked as if the game reloaded)
            saving = false;
            thrownAway = true;
          }
          row.remove();
          openingPicks();
        })
      );
      row.appendChild(colEl);
    });
  opening.appendChild(row);
  opening.classList.add('picking');
}
/** a bin button that throws away when held for 1.3 seconds (it shakes and goes red while held); hidden when there is no game */
function holdBin(sv, n, gone) {
  const bin = document.createElement('button');
  bin.className = 'savebin' + (sv ? '' : ' gone');
  bin.setAttribute('aria-label', 'Spel ' + n + ' weggooien (vasthouden)');
  bin.innerHTML =
    '<svg viewBox="0 0 32 32"><path d="M9 11h14l-1.4 16H10.4z" fill="#e98f8f" stroke="#a85a5a" stroke-width="1.6"/><path d="M7 8h18M13 8V5h6v3" stroke="#a85a5a" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
  let held = null;
  const let_ = () => {
    bin.classList.remove('hold');
    clearTimeout(held);
    held = null;
  };
  bin.addEventListener('pointerdown', e => {
    e.preventDefault();
    bin.classList.add('hold');
    held = setTimeout(gone, 1300);
  });
  bin.addEventListener('pointerup', let_);
  bin.addEventListener('pointerleave', let_);
  bin.addEventListener('pointercancel', let_);
  return bin;
}
function openingTitle() {
  opening.classList.add('ready');
  // the title is up already (index.html puts it there at the first paint): the cards a while after it began, as ever
  const up = opening.querySelector('.op-title');
  if (up) {
    setTimeout(openingPicks, Math.max(0, +opening.dataset.title + 1500 - performance.now()));
    return;
  }
  const h = document.createElement('div');
  h.className = 'op-title';
  const cols = ['#f4a6c4', '#f2c65c', '#9ed9cf', '#bba6ea', '#e98f8f'];
  let k = 0;
  'Unicorn Island'.split(' ').forEach((word, w) => {
    const wd = document.createElement('span');
    wd.className = 'op-word';
    for (const ch of word) {
      const l = document.createElement('span');
      l.textContent = ch;
      l.style.color = cols[k % cols.length];
      l.style.setProperty('--r', (k % 2 ? 4 : -4) * (0.5 + ((k * 7) % 5) / 5) + 'deg');
      l.style.animationDelay = 0.15 + k * 0.07 + 's';
      wd.appendChild(l);
      k++;
    }
    h.appendChild(wd);
  });
  opening.appendChild(h);
  setTimeout(openingPicks, 1500);
}
if (opening && opening.isConnected && STORY && !TESTING) {
  addEventListener('keydown', blockKeys, true);
  addEventListener('keyup', blockKeys, true);
  let go = false;
  try {
    go = sessionStorage.getItem('eh-paper-go');
    sessionStorage.removeItem('eh-paper-go');
  } catch (e) {}
  // (two frames, so the world is on the screen behind it before the dark thins)
  requestAnimationFrame(() => requestAnimationFrame(() => (go ? startGame() : openingTitle())));
} else {
  if (opening) opening.remove();
  if (STORY && !SAVED) homeSet().dreamIn(DREAM_WAIT);
}
/* the button with her sister's face: a tap, and she is her sister (who was asleep at home, and now the other one is) */
const whoBtn = document.getElementById('who');
function showWho() {
  if (!whoBtn) return;
  whoBtn.style.backgroundImage = `url(${faceCut(zus.kid, 128).toDataURL()})`;
  whoBtn.style.backgroundSize = '70%';
  whoBtn.style.backgroundPosition = 'center';
} // (a face inside the button with room round it: at full size it filled the button to its rim, too big. Oscar)
function swapSisters(quiet) {
  if (playing || through || isAlone() || aloneStep()) return false;
  const a = girl.kid,
    b = zus.kid;
  girl.become(FIGS[b]);
  zus.become(FIGS[a]);
  redressBoth();
  showWho();
  // (quiet: the caller trades their places too, so nothing moves in the picture; the watchdog is told who is who now)
  if (quiet === true) return (watch.trade(girl, zus), true);
  girl.hopV = 2.6;
  sfx.hop();
  confetti(girl.x, girl.y + 0.8, girl.z, ['#f2a7c0', '#b9a3e8', '#9fd8d0', '#eac15a'], 14, starGeo, 2.2);
  return true;
}
if (whoBtn) {
  showWho();
  whoBtn.addEventListener('click', swapSisters);
}

/* ---------------- the readout (?fps): how smoothly it runs here and how big she is on this screen ---------------- */
const stat = { fps: 0, worst: 0, her: 0, calls: 0, tris: 0, n: 0, t0: 0, prev: 0, slow: 0, slows: [] };
const statEl = ASK.has('fps')
  ? document.body.appendChild(Object.assign(document.createElement('div'), { id: 'stat' }))
  : null;
if (statEl)
  statEl.style.cssText =
    'position:fixed;left:calc(env(safe-area-inset-left) + 10px);bottom:calc(env(safe-area-inset-bottom) + 10px);padding:8px 12px;border-radius:10px;background:#f3ead8;color:#4a3b30;font:600 14px/1.45 ui-rounded,system-ui,sans-serif;box-shadow:0 2px 0 #b9a888;white-space:pre;pointer-events:none';
/* The picture's size follows the machine. Most of a frame is the graphics chip's work per pixel (the lens pass above all:
   measured on Oscar's M2, a million pixels fewer is two milliseconds a frame), and a laptop that runs warm, or has other
   things to draw, slows down. Every two seconds: if more than one frame in eight came late (over 20 ms, a missed refresh
   at 60 a second), the picture gets a fifth fewer pixels, down to 1.2 million (a phone has fewer and is never touched).
   After 20 smooth seconds it tries a step back up; a step up that brings late frames back makes the next try wait twice as
   long (at most two minutes). One hitch (a drawing made, a sound set up) is never enough to change anything. */
const fit = { gaps: [], t0: 0, calm: 0, need: 10, up: -1e9, resize: false };
function fitPixels(gap, now) {
  // (a tab coming back after a while, and the first seconds of loading, are not the machine's pace)
  if (!FIT || document.hidden || gap > 250 || time < 4 || mapCam) return;
  fit.gaps.push(gap);
  if (!fit.t0) fit.t0 = now;
  if (now - fit.t0 < 2000 || fit.gaps.length < 40) return;
  const late = fit.gaps.filter(g => g > (HZ ? Math.max(20, 1200 / HZ) : 20)).length / fit.gaps.length,
    px = innerWidth * innerHeight * DPR * DPR;
  fit.gaps = [];
  fit.t0 = now;
  if (late > 0.12 && px > 1.25e6) {
    if (now - fit.up < 12000) fit.need = Math.min(fit.need * 2, 60);
    budget = Math.max(1.2e6, px * 0.8);
    fit.calm = 0;
    fit.resize = true;
  } else if (late < 0.02) {
    if (budget < BUDGET && ++fit.calm >= fit.need) {
      budget = Math.min(BUDGET, budget / 0.8);
      fit.calm = 0;
      fit.up = now;
      fit.resize = true;
    }
  } else fit.calm = 0;
}
function measure(now) {
  if (stat.prev) fitPixels(now - stat.prev, now);
  if (stat.prev) stat.slow = Math.max(stat.slow, now - stat.prev);
  stat.prev = now;
  stat.n++;
  if (!stat.t0) stat.t0 = now;
  if (now - stat.t0 < 1000) return;
  stat.fps = (stat.n * 1000) / (now - stat.t0);
  if ((stat.seen = (stat.seen || 0) + 1) > 2) stat.slows.push(stat.slow);
  if (stat.slows.length > 5) stat.slows.shift(); // the first two seconds are loading, not play
  stat.worst = stat.slows.length ? 1000 / Math.max(...stat.slows) : stat.fps; // the slowest single frame of the last five seconds, as frames a second
  stat.n = 0;
  stat.t0 = now;
  stat.slow = 0;
  stat.calls = renderer.info.render.calls;
  stat.tris = renderer.info.render.triangles;
  // her height on the screen in points: from her feet to the top of her head
  const feet = new THREE.Vector3(girl.x, girl.y, girl.z).project(camera),
    top = new THREE.Vector3(
      girl.x,
      girl.y + (1 - kidPoints(girl.kid, 'front').top[1] / girl.h) * girl.H,
      girl.z
    ).project(camera);
  stat.her = (Math.abs(top.y - feet.y) / 2) * innerHeight;
  if (statEl)
    statEl.textContent = `${stat.fps.toFixed(0)} frames a second (slowest ${stat.worst.toFixed(0)})\nshe is ${stat.her.toFixed(0)} points tall (${shot.name}, ${set.name})\n${stat.calls} draws, ${(stat.tris / 1000).toFixed(0)}k triangles, built in ${world.ms.toFixed(0)} ms\n${innerWidth}×${innerHeight} at ×${+DPR.toFixed(2)}${budget < BUDGET ? ' (fitted to the machine)' : ''}${SHADOWS ? '' : ', no shadows'}${DOF ? '' : ', no soft focus'}${POST ? '' : ', no lens'}${BAKE ? '' : ', nothing glued'}`;
}

/* ---------------- the loop ---------------- */
const camLook = new THREE.Vector3(0, 0, 0.5),
  camPos = new THREE.Vector3();
let tracking = null;
const UP = new THREE.Vector3(0, 1, 0),
  sunDir = new THREE.Vector3(),
  sunRight = new THREE.Vector3(),
  sunUp = new THREE.Vector3();
let last = performance.now(),
  tick = 0,
  acc = 0,
  time = 0,
  wacc = 0,
  still = false; // still: the clock of the stop motion stands (for comparing screenshots)
const wakeBox = new THREE.Box3(),
  HERE = new THREE.Vector3();
// how many pictures have been drawn, and up to which one every island is worked out in each (drawStage)
let drawn = 0,
  allAwake = 0;
// (the island seen from above, for __p.map; null in the game)
let mapCam = null,
  testSpeed = 1,
  // (dev mode's 2× button, devbar.js: how many times as fast she gets about, on foot, swimming, riding and flying, and whoever comes along)
  pace = 1;
// when something last moved that has to move smoothly, when somebody last touched, and where she and the camera were in the last picture
function frame(now) {
  if (pageLeft) return;
  // (behind the closed clouds the world stands still while a part of it is built)
  if (nearby.swap === 'busy') {
    last = now;
    return void requestAnimationFrame(frame);
  }
  nearCheck();
  // (between two refreshes of the screen that are too near each other nothing is done at all)
  // (a test that runs the clock faster needs every picture)
  if (HZ && testSpeed === 1 && now - last < 1000 / HZ - 4) return void requestAnimationFrame(frame);
  // (a new picture size from fitPixels is set here, before drawing: setting it after the frame was drawn wiped the canvas,
  // and Firefox showed the empty canvas for a frame, a dark flash every so often. Oscar 2026-12-05)
  if (fit.resize) {
    fit.resize = false;
    resize();
  }
  // (testSpeed: a test may run the game's clock faster, __p.speed(k); never above three, or walks step through walls)
  const dt = Math.max(0, Math.min(0.05 * testSpeed, ((now - last) / 1000) * testSpeed));
  last = now;
  time += dt; // (never back: the first frame's stamp can be from before the world was built, and the clock started seconds below zero)
  acc += dt;
  let stepped = false;
  while (acc >= STEP) {
    acc -= STEP;
    if (!still) tick++;
    stepped = true;
  }
  wacc += dt;
  let wsteps = 0;
  while (wacc >= WSTEP) {
    wacc -= WSTEP;
    wsteps++;
  }

  // her input
  let ix = 0,
    iz = 0;
  readPad();
  ix += pad.move[0];
  iz += pad.move[1]; // (the controller's stick, like the keys)
  if (keys.has('arrowleft') || keys.has('a')) ix -= 1;
  if (keys.has('arrowright') || keys.has('d')) ix += 1;
  if (keys.has('arrowup') || keys.has('w')) iz -= 1;
  if (keys.has('arrowdown') || keys.has('s')) iz += 1;
  if (flight.landing || flight.intro) ix = iz = 0; // (coming down to land: she is set on where she lands; the first flight flies itself)
  if (ix || iz) {
    target = null;
    if (stickYaw === null) {
      stickYaw = camYaw;
      stickShot = shot;
    }
    [ix, iz] = toFloor(ix, iz, shot.hold || stickShot.hold ? stickYaw : camYaw);
  } else stickYaw = null; // the stick: left is left on the screen, up is away from the camera, whatever the shot
  const ownPush = !!(ix || iz);
  let toGo = 0; // (how far it still is to the next corner of her walk)
  if (hold && hold.ask) {
    // (a set that answers the finger itself: asked again once the finger has gone somewhere else)
    if (!playing && Math.hypot(hold.x - hold.at[0], hold.y - hold.at[1]) > 24 && performance.now() - hold.t > 250) {
      hold.t = performance.now();
      hold.at = [hold.x, hold.y];
      if (!hold.ask.screenTap(hold.x, hold.y, pickAt(hold.x, hold.y))) hold = null;
    }
  } else if (hold && !flight.landing && performance.now() - hold.t > 220) {
    const p = groundPoint(hold.x, hold.y);
    if (p) target = { x: p.x, z: p.z };
  }
  filmBars(!!(playing && playing.cinema));
  // (`whole`: a film without the bars, the whole picture)
  document.body.classList.toggle('whole', !!playing?.whole);
  if (playing) {
    let px = Math.abs(pad.move[0]) > 0.5 ? Math.sign(pad.move[0]) : 0;
    if (keys.has('arrowleft') || keys.has('a')) px -= 1;
    if (keys.has('arrowright') || keys.has('d')) px += 1;
    let py = Math.abs(pad.move[1]) > 0.5 ? Math.sign(pad.move[1]) : 0;
    if (keys.has('arrowup') || keys.has('w')) py -= 1;
    if (keys.has('arrowdown') || keys.has('s')) py += 1; // (up and down: a ladder; y is down on the screen)
    if (hold && !hold.on) {
      const [hx, hy] = herOnScreen();
      if (Math.abs(hold.x - hx) > 14) px = Math.sign(hold.x - hx);
      if (Math.abs(hold.y - hy) > 30) py = Math.sign(hold.y - hy);
      if (hold.up !== undefined && time - Math.max(hold.up, hold.since + 0.28) > 0) hold = null;
    } // a quick tap still pushes for a moment
    // a toy she steers (the boat): which way in the world. The stick and the keys, as when she walks; or a finger on the water: a
    // tap is a place to go there, a finger held down steers towards it
    let move = null;
    if (playing.steer) {
      if (ix || iz) {
        const l = Math.hypot(ix, iz);
        move = [ix / l, iz / l];
        steerTo = null;
      } else {
        if (hold) {
          const p = playing.aim?.(hold.x, hold.y) || groundPoint(hold.x, hold.y);
          if (p) steerTo = [p.x, p.z];
        }
        if (steerTo) {
          const [bx, bz] = playing.at ? playing.at() : [girl.x, girl.z],
            dx = steerTo[0] - bx,
            dz = steerTo[1] - bz,
            d = Math.hypot(dx, dz);
          if (d < 1.2) steerTo = null;
          else move = [dx / d, dz / d];
        }
      }
    }
    const act = playAct,
      tap = playTap,
      // (how long the finger is down already; null for the stick and the keys)
      held = hold ? time - hold.since : null;
    playAct = playTap = false;
    if (act || (!hold && (px || py || move))) rideOff.pushed();
    playing.step(dt, { x: px, y: py, act, tap, held, move, destination: steerTo });
    ix = iz = 0;
    target = null;
  }
  if (target?.gift) approachGift(target.gift);
  if (target && !ix && !iz) {
    while (
      target.way &&
      target.way.length > 1 &&
      Math.hypot(target.way[0][0] - girl.x, target.way[0][1] - girl.z) < 0.12
    )
      target.way.shift(); // a corner reached: on to the next
    const [tx, tz] = target.way && target.way.length > 1 ? target.way[0] : [target.x, target.z],
      dx = tx - girl.x,
      dz = tz - girl.z,
      d = Math.hypot(dx, dz);
    if (d < 0.08) {
      // there. If that was only as near as the first look could find (a far tap), look again from here
      if (target.again && Math.hypot(target.gx - girl.x, target.gz - girl.z) > 0.3) {
        const more = goTo(target.gx, target.gz, { then: target.then, near: target.near, gift: target.gift });
        more.again = target.again - 1;
        target = Math.hypot(more.x - girl.x, more.z - girl.z) > 0.3 ? more : { ...target, again: 0 };
      } else {
        const q = target;
        target = null;
        if (q.then && Math.hypot((q.gx ?? q.x) - girl.x, (q.gz ?? q.z) - girl.z) < Math.max(0.3, q.near || 0)) q.then();
      }
    } else {
      ix = dx / d;
      iz = dz / d;
      toGo = d;
    }
  }
  // a rail (the cake's spiral stair): the set turns her push, or her walk's, into a way along it
  if (!playing && !flight.on)
    for (const q of sets)
      if (q.guide) {
        const g = q.guide(ix, iz, ownPush, target ? [target.gx ?? target.x, target.gz ?? target.z] : null);
        if (g) {
          [ix, iz] = g;
          break;
        }
      }
  loose = !!(target && target.loose);
  if (invite && !(target && (target.then || target.gift))) invite = null;
  else if (target) inviteTo(target);
  // never stuck: if she ever stands where she could not walk (a toy let her off inside a tree), she steps to the nearest spot where she can
  if (!playing && !flight.on) {
    const h = heightAt(girl.x, girl.z, girl);
    // (what is only drawn there never moves her: she can always walk out of it)
    if (h === null || !free(girl.x, girl.z, h, girl, -1))
      // (8 steps out: a save made on the candy bay's old south bank stands in the sea now)
      search: for (let r = 0.2; r < 8; r += 0.2)
        for (let a = 0; a < 12; a++) {
          const x = girl.x + Math.cos(a * 0.5236) * r,
            z = girl.z + Math.sin(a * 0.5236) * r,
            hh = heightAt(x, z, girl);
          if (hh !== null && free(x, z, hh)) {
            girl.x = x;
            girl.z = z;
            break search;
          }
        }
  }
  // (swimming is slower than walking)
  const speed =
      pace *
      (flight.on ? 1 : herPace) *
      (flight.on ? 6.2 : ride.on ? 3.6 : girl.swimming ? (girl.shelved ? 2.2 : 1.45) : 2.3),
    il = Math.hypot(ix, iz);
  herPace = 1;
  push = il ? [ix / il, iz / il] : [0, 0];
  stepDoors(dt);
  stepWater(dt);
  stepWind(dt, stepped);
  stepTune(dt);
  // (a toy that walks her itself, out along the diving board, says so: else she glides)
  girl.walking = !!(playing && playing.walks);
  // (a row of stones has her: from stone to stone in leaps, and in the air her push says nothing)
  // (the corners of her walk that lie over the stones are not hers to turn at: she looks past them)
  let past = 0;
  if (!ownPush && target?.way) while (past < target.way.length - 1 && overRow(girl, target.way[past])) past++;
  const goal = past && (past < target.way.length - 1 ? target.way[past] : [target.x, target.z]);
  const over =
    !playing && !flight.on && !girl.swimming
      ? overStones(
          girl,
          goal ||
            (il ? [girl.x + (ix / il) * (ownPush ? 0.85 : toGo), girl.z + (iz / il) * (ownPush ? 0.85 : toGo)] : null),
          dt * pace
        )
      : null;
  if (over === true && past) target.way.splice(0, past);
  if (over === 'here' && target && !ownPush) {
    // (as near as the stones come to this corner of her walk: on to the next, or she is there)
    if (target.way && target.way.length > 1) target.way.shift();
    else [target.x, target.z] = [girl.x, girl.z];
  }
  if (over && il > 0) {
    const [sx] = toScreen(girl.dirX, girl.dirZ);
    if (Math.abs(sx) > 0.2) girl.face = Math.sign(sx);
  }
  if (il > 0 && !over) {
    // (at double pace, or on slow frames in a test at three times the speed, one step can be longer than what is left to the
    // spot she walks to: no further than that, or she goes to and fro over it)
    const st = !ownPush && toGo ? Math.min(speed * dt, toGo) : speed * dt,
      mx = (ix / il) * st,
      mz = (iz / il) * st;
    if (flight.on && !flight.under) {
      // (just off the ground beside a wall: up first, then on)
      flight.go = flight.intro
        ? 1
        : Math.min(flight.go + dt * 3, peaks.room(girl.x, girl.z, ix / il, iz / il, (girl.y || 0) + flight.alt));
      girl.x += mx * flight.go;
      girl.z += mz * flight.go;
      {
        const l = Math.hypot(mx, mz) || 1;
        girl.dirX += (mx / l - girl.dirX) * 0.25;
        girl.dirZ += (mz / l - girl.dirZ) * 0.25;
      }
      girl.walking = true;
    } // in the air nothing is in the way
    else if (move(girl, mx, mz)) girl.walking = true;
    else if (target && !hold) {
      // blocked on her way: look again from right where she stands (a corner counts as reached a little short of it, and the
      // straight line on from there can run into a drop: coming down the meadow's mountain she stood stuck at a tier's edge,
      // Oscar: "getting down from the mountian is hard"). Only when that finds nothing does she give up
      const q = target,
        gx = q.gx ?? q.x,
        gz = q.gz ?? q.z;
      target = null;
      if (q.again && Math.hypot(gx - girl.x, gz - girl.z) > 0.3) {
        const more = goTo(gx, gz, { then: q.then, near: q.near, gift: q.gift });
        more.again = q.again - 1;
        if (more.way.length) target = more;
      }
      if (!target && q.then && Math.hypot(q.x - girl.x, q.z - girl.z) < q.near) q.then();
    }
    {
      const [sx] = toScreen(ix, iz);
      if (Math.abs(sx) > 0.2 * il) girl.face = Math.sign(sx);
    }
  }
  stepAlone();
  // the unicorn walks after her (or carries her)
  const uniHop = (() => {
    if (flight.on || uniLeap || uni.away || (uni.busy && !ride.on)) return null;
    for (const q of sets)
      if (q.hops)
        for (const h of q.hops) {
          const lift = h.lift(ride.on ? girl : uni);
          if (lift !== null) return { lift };
        }
    return null;
  })();
  stepFlight(dt);
  stepRide(dt);
  showRide();
  rideOff.step(dt);
  showFly();
  {
    const dx = girl.x - uni.x,
      dz = girl.z - uni.z,
      d = Math.hypot(dx, dz);
    const petted = pet.step(dt);
    if (!petted) uni.walking = !!uni.strolling; // (a scene may walk her somewhere itself: the house at the end of the story)
    uni.g.visible = !uni.away;
    if (ride.on) {
      uni.g.visible = true;
      uni.walking = ride.moving;
    } else if (uniLeap) {
      const q = uniLeap,
        k = Math.min(1, (q.t += dt) / q.d),
        e = k * k * (3 - 2 * k);
      uni.x = q.x0 + (q.x1 - q.x0) * e;
      uni.z = q.z0 + (q.z1 - q.z0) * e;
      uni.lift = Math.sin(Math.PI * k) * q.up;
      if (k >= 1) {
        uniLeap = null;
        uni.lift = 0;
        uniWay = [];
      }
    } else if (petted) {
      /* she has tapped it: it does what it does then (unipet.js) */
    } else if (uni.busy || uni.away || (uni.stay > 0 && uni.stay--)) {
      // (`stay`: a toy asks it frame by frame to wait where it is, the strawberry bed; it runs out by itself)
      /* a toy has the unicorn (the seesaw): it stays where the toy puts it; or it is not hatched yet */
    } else if (set.name === 'strand' && girl.walking && d < 1.08 && Math.abs(dz) < 0.5 && Math.abs(dx) < 1.05) {
      // Give her room to double back along the planks or past the spade.
      const aside = Math.sign(-dz || -1) * Math.min(dt * 2.6, 0.5 - Math.abs(dz));
      uni.walking = move(uni, 0, aside);
    } else if (
      overStones(uni, d > 1.35 ? [girl.x, girl.z] : null, dt * pace, {
        up: 0.28,
        tip: 0.16,
        long: 0.34,
        rest: 0.05,
        after: girl
      })
    ) {
      // (it comes after her from stone to stone, one behind)
      if (uni.lift > 0) {
        if (Math.abs(uni.dirX) > 0.3) uni.face = Math.sign(uni.dirX);
      }
    } else if (d > 1.35) {
      // (going to and fro on one spot, in the corner of a stream beside its bridge: one step her way, one step back along her
      // trail, for ever. After a second of that it looks for a way round: the castle's valley, 2026-12-22)
      if (Math.hypot(uni.x - uniSpot[0], uni.z - uniSpot[1]) > 0.4 || d < 2) uniSpot = [uni.x, uni.z, 0];
      else if ((uniSpot[2] += dt) > 1) {
        uniSpot = [uni.x, uni.z, 0];
        uniRound = 8;
        uniWay = [];
      }
      uniRound = d < 2 ? 0 : uniRound - dt;
      const s = Math.min(3.2, (d - 1.1) * 3) * pace * dt;
      // (she on another level than it, the candy town's terrace: it goes the way she went, by the stair, step by step of
      // hers; straight at her it slid along the terrace's edge and was put beside her in one frame, the watchdog found it)
      let k = -1,
        best = 2.5;
      if (Math.abs((girl.y || 0) - (uni.y || 0)) > 0.3)
        uniTrail.forEach(([x, z], i) => {
          const e = Math.hypot(x - uni.x, z - uni.z);
          if (e < best) {
            best = e;
            k = i;
          }
        });
      if (k >= 0) {
        const [tx, tz] = uniTrail[Math.min(uniTrail.length - 1, k + 1)],
          ex = tx - uni.x,
          ez = tz - uni.z,
          e = Math.hypot(ex, ez) || 1;
        if (move(uni, (ex / e) * Math.min(s, e), (ez / e) * Math.min(s, e))) uni.walking = true;
        if (Math.abs(ex) > 0.3) uni.face = Math.sign(ex);
      } else if (uniRound <= 0 && move(uni, (dx / d) * s, (dz / d) * s)) uni.walking = true;
      else if (
        // (straight at her it is stuck, on a corner of a fence or a house: it goes round by her own steps, as between
        //  levels; only with none to follow is it put beside her, the watchdog's "moved in one frame" round the candy
        //  town's gumdrops)
        uniRound <= 0 &&
        (() => {
          let j = -1,
            nb = 2.5;
          uniTrail.forEach(([x, z], i) => {
            const e = Math.hypot(x - uni.x, z - uni.z);
            if (e < nb) {
              nb = e;
              j = i;
            }
          });
          if (j < 0) return false;
          // (the step she took next, or, if a corner is in the way of that one, the one she stood on, or one further on)
          for (const q of [j + 1, j, j + 2, j + 3, j + 4]) {
            if (q >= uniTrail.length) continue;
            const [tx, tz] = uniTrail[q],
              ex = tx - uni.x,
              ez = tz - uni.z,
              e = Math.hypot(ex, ez);
            if (e < 0.05 || !move(uni, (ex / e) * Math.min(s, e), (ez / e) * Math.min(s, e))) continue;
            if (Math.abs(ex) > 0.3) uni.face = Math.sign(ex);
            return true;
          }
          return false;
        })()
      )
        uni.walking = true;
      else if (
        // (or, too far from her steps, it looks for a way round to her as she does, now and then afresh)
        (() => {
          uniWayT -= dt;
          if (!uniWay.length || uniWayT < 0) {
            uniWay = wayTo(girl.x, girl.z, uni) || [];
            uniWayT = 1;
          }
          while (uniWay.length && Math.hypot(uniWay[0][0] - uni.x, uniWay[0][1] - uni.z) < 0.08) uniWay.shift();
          // (nothing in the way any more: straight on again from the next frame)
          if (!uniWay.length && uniRound > 0) {
            uniRound = 0;
            return true;
          }
          if (!uniWay.length) return false;
          const [tx, tz] = uniWay[0],
            ex = tx - uni.x,
            ez = tz - uni.z,
            e = Math.hypot(ex, ez) || 1;
          if (!move(uni, (ex / e) * Math.min(s, e), (ez / e) * Math.min(s, e))) {
            uniWay = [];
            return false;
          }
          if (Math.abs(ex) > 0.3) uni.face = Math.sign(ex);
          return true;
        })()
      )
        uni.walking = true;
      else if (d > 4) {
        const cands = [
          [girl.x - girl.face * 0.9, girl.z + 0.3],
          [girl.x, girl.z - 0.9],
          [girl.x, girl.z + 0.9],
          [girl.x, girl.z]
        ];
        // (out on the water in a boat there is no ground beside her: it waits on the bank)
        const spot = cands.find(([x, z]) => heightAt(x, z) !== null);
        // (seen, it flutters over what is between; from far off it is simply there)
        if (spot && d < 9) flutter(...spot);
        else if (spot) [uni.x, uni.z] = spot;
      }
      if (k < 0 && Math.abs(dx) > 0.3) uni.face = Math.sign(dx);
    }
    // her steps, for the unicorn to follow between levels (above)
    const lt = uniTrail[uniTrail.length - 1];
    if (!lt || Math.hypot(girl.x - lt[0], girl.z - lt[1]) > 0.35) {
      uniTrail.push([girl.x, girl.z]);
      if (uniTrail.length > 60) uniTrail.shift();
    }
    if (d < 0.6 || (lt && Math.hypot(girl.x - lt[0], girl.z - lt[1]) > 3)) uniTrail.length = 0;
  }
  // (over a row of stones it hops, and she with it when she rides)
  if (ride.on) uni.stride = girl.stride;
  if (uniHop) {
    uni.lift = uniHop.lift;
    // (and she stays as high on its back where the floor under the two of them differs: from a low stone to a high one)
    if (ride.on)
      girl.lift +=
        uniHop.lift +
        (heightAt(uni.x, uni.z, uni) ?? 0) -
        (heightAt(girl.x, girl.z, girl) ?? heightAt(uni.x, uni.z, uni) ?? 0);
    uni.hopping = true;
  } else if (uni.hopping) {
    uni.hopping = false;
    if (!uniLeap && !flight.on) uni.lift = 0;
  }

  stepMask(dt);
  stepFin(dt);
  stepHints(dt);
  stepSister(dt);
  stepEgg(dt);
  stepFallen(dt, tick);
  stepMeal(dt);
  taste.step(dt);
  wear.step();
  stepSeaLife(dt);
  // what is drawn is solid: worked out bit by bit after the start, and what moves again wherever it comes to rest
  footing.step(sets, set, time < 3 ? 8 : 4);
  stepShutIn();
  if (stepped && tick % 2 === 0) {
    const who = [
      [girl.x, girl.z],
      [uni.x, uni.z]
    ];
    for (const s of sets)
      if (!s.sunk && girl.x > s.box[0] && girl.x < s.box[2] && girl.z > s.box[1] && girl.z < s.box[3])
        footing.settle(s, girl.x, girl.z, who);
  }
  stepTread();
  // figures: smooth positions, poses that step like stop motion
  // (an island she is not on, and that the camera has not been near for two seconds, sleeps: its figures and its trees are
  // left as they are. Its own step goes on, so whatever happens there while she is away still happens. ?sleep=0 to compare)
  for (const q of sets) {
    if (!SLEEP || q === set || q.root.matrixWorldAutoUpdate || camCut || mapCam || q.sleepAfter == null)
      q.sleepAfter = time + 2;
    q.dozing = time > q.sleepAfter;
  }
  for (const f of figures) {
    // (not one that is out visiting, carried along or in the middle of a jump; and one that just came home is placed first)
    const b = f.homeSet?.dozing && !f.perched && !f.dustT && !f.hopV && !f.dive && !f.flossT ? f.homeSet.box3 : null,
      asleep =
        !!b && b.containsPoint(f.g.position) && f.x >= b.min.x && f.x <= b.max.x && f.z >= b.min.z && f.z <= b.max.z;
    f.g.matrixWorldAutoUpdate = !asleep;
    if (asleep) {
      f.drawnAt = null;
      continue;
    }
    let ground = f.floatY ?? groundUnder(f) ?? f.y;
    // (she rides at the edge of a rock: her unicorn, a hand's width beside her, stands on the rock too and not down below it)
    if (f === uni && ride.on && f.floatY === undefined && !f.hopping && !f.swimming && !playing) {
      const hers = floorAt(girl.x, girl.z, girl);
      if (hers && !hers.swim && hers.h - ground > 0.34 && !floorAt(f.x, f.z, f)?.swim) ground = hers.h;
    }
    if (f.floatY === undefined && !f.swimming && f.g.visible) {
      const k = f.foot;
      if (k && Math.abs(k[0] - f.x) < 0.03 && Math.abs(k[1] - f.z) < 0.03 && k[2] === ground) ground = k[3];
      else {
        const t = topAt(f.x, f.z, ground);
        f.foot = [f.x, f.z, ground, t];
        ground = t;
      }
    } // (on the card drawn there, not in it)
    // (her sister too, where a moment has let her into the water: `swims`, the meadow's slide)
    const dips = f === zus && zus.out && zus.swims;
    if (f === zus && !dips && f.swimY) {
      f.swimY = 0;
      f.swimming = false;
    }
    if (f === girl || f === uni || dips) {
      const fl = floorAt(f.x, f.z, f),
        wet = !f.lift && !(f === uni && uni.away) && !!fl?.swim;
      // (how far in she is, 0 at the shore to 1, where a water has a sandy shelf)
      const deep = wet && fl.shelf ? shelfDeep(fl.shelf, f.x, f.z) : 1;
      // (riding, she is as far down as her unicorn: else she sat in the air above it while it swam)
      const down =
        f === girl && ride.on ? uni.swimY || 0 : wet ? (fl.wade || (f === uni ? 0.34 : afloat(f))) * deep : 0;
      // (`plunge`: she falls into it from high up, this fast, and whoever lets her fall makes the splash. She goes on down with
      // the speed she has, right under, and comes up again to float: no little jump first, as off a jetty, or she stood on the water)
      if (!wet) f.plunge = null;
      if (f.plunge != null) {
        f.swimming = true;
        f.plunge += (21 * (down - (f.swimY || 0)) - 2.9 * f.plunge) * dt;
        f.swimY = (f.swimY || 0) + f.plunge * dt;
        if (Math.abs(f.plunge) < 0.04 && Math.abs(down - f.swimY) < 0.01) f.plunge = null;
      } else f.swimY = (f.swimY || 0) + (down - (f.swimY || 0)) * Math.min(1, dt * 9);
      // (off a sandy shore she walks in and out, deeper with each step: no jump, no splash. Oscar, 2026-12-04: "som sort of
      // jumping animation and sound and splatter. its weird. we should like gradually enter the water")
      const gently = wet ? deep < 1 : f.shelved && f.swimY < 0.2;
      if (wet) f.shelved = !!fl.shelf;
      if (wet !== !!f.swimming && !gently) {
        sfx.splash();
        confetti(
          f.x,
          f.y + 0.15,
          f.z + 0.1,
          fl?.wade ? ['#f6e58a', '#fbf5ea', '#fbf0a8'] : ['#8fc3cc', '#f6efe2', '#7fbcc0'],
          wet ? 18 : 10,
          undefined,
          wet ? 2.8 : 2.2
        );
        f.hopV = wet ? 3.6 : 2.6;
      } // in she jumps with a big splash; out again with a little hop
      f.swimming = wet;
      if (f === girl) stroke(f, wet && !!fl.shelf && deep > 0.8, dt);
      // (out at sea her tail's fin throws them up: stepFin)
      const hers = f === girl && (playing || ride.on || fl?.sea);
      swimDrops(f, wet && deep > 0.8 && !fl.wade && f.walking && !flight.on && !hers, dt);
    }
    // (in the air the ground below only leads her gently up and down: over the castle island's terraces she jumped three
    // steps in one frame)
    const airborne = flight.alt > 0.6 && (f === girl || f === uni);
    // (a low step with a lip, the village's beach: a real jump, up from just before its edge and down just past it)
    const walker = (f === girl || f === uni || f === zus) && f.floatY === undefined && !f.swimming && !airborne;
    if (f.jump && (!walker || !set.lip)) f.jump = null;
    if (walker && set.lip) {
      if (f.jump) ground = f.jump.to;
      else {
        const low = ground < -0.2 ? set.lip(f.x, f.z, f.y) : null;
        if (low !== null) ground = low;
        const step = ground > -0.4 && ground < 0.05 && f.y > -0.4 && f.y < 0.05 && Math.abs(ground - f.y) > 0.2;
        if (step && f.walking && !f.hop && !f.hopV) {
          f.jump = { from: f.y, to: ground, t: 0 };
          if (f === girl) sfx.hop();
        }
      }
    }
    const wasY = f.y;
    f.y += (ground - f.y) * Math.min(1, dt * (airborne ? 1.7 : ground > f.y ? 40 : 14));
    // (the ground comes up or sinks away under her: she stays as high as she flies, in this very frame)
    if (airborne && f === girl && flight.h !== null) {
      flight.alt -= f.y - wasY;
      girl.lift -= f.y - wasY;
      uni.lift -= f.y - wasY;
    }
    // (in the air the two of them count from the same ground, also over an edge)
    if (airborne && f === uni && ride.on) f.y = girl.y;
    if (ground > f.y + 0.05 && !f.floatY && !airborne && !f.jump) f.y = ground - 0.05; // (up a step at once, or her feet are in it while she climbs; down softly)
    if (f.hopV || f.hop > 0) {
      f.hop += f.hopV * dt;
      f.hopV -= 14 * dt;
      if (f.hop <= 0) {
        f.hop = 0;
        f.hopV = 0;
      }
    }
    if (f.jump) {
      // (her feet's height goes over to the new ground, late going down and early going up, with a high arc on top)
      const j = f.jump;
      j.t += dt;
      const k = Math.min(1, j.t / 0.42),
        e = j.to > j.from ? 1 - (1 - k) * (1 - k) : k * k;
      f.y = j.from + (j.to - j.from) * e;
      f.hop = k < 1 ? Math.sin(k * Math.PI) * 0.36 : 0;
      f.hopV = 0;
      if (k === 1) f.jump = null;
    }
    if (f.dive > 0) f.dive = Math.max(0, f.dive - dt);
    if (f.flossT > 0 || f.poseName === 'floss') flossing(f, dt);
    const cyc = f.cyc;
    if (f === girl) stepArms(dt);
    if (cyc && f.walking) f.phase = ((f.phase || 0) + wsteps) % WALK;
    if (stepped || (cyc && f.walking && wsteps)) {
      if (cyc) {
        // walking: the next of twelve drawings, a little bounce on each step, a gentle sway
        const ph = f.stride ?? (f.phase || 0), // (`stride`: held in one drawing, legs apart, in a leap: gorge.js)
          sw = Math.sin((ph / WALK) * Math.PI * 2);
        if (f.walking) {
          f.view = viewFor(f);
          if (f.poseName === 'sit') f.poseName = null;
        }
        // (`f.acting` { view, frame }: a drawing of its own while she goes along; fair-bath-moves.js)
        if (f.acting) f.view = f.acting.view;
        if (f.kid) {
          // a sister blinks now and then while she stands (eyes shut for two stop-motion ticks)
          if (tick >= (f.blinkAt || 0) + 2) f.blinkAt = tick + 36 + Math.floor(Math.random() * 36);
          f.eyes = f.asleep || (!still && !f.walking && f.armF == null && tick >= f.blinkAt) ? 'shut' : 'open';
        }
        f.setFrame(
          f.acting
            ? f.acting.frame
            : f.walking
            ? 1 + ph
            : f.armF != null
              ? f.armF
              : f.poseName === 'floss'
                ? Math.floor(f.flossClock / STEP) % FLOSS
                : f.poseName === 'scratch'
                  ? f.scratch || 0
                  : f.poseName === 'graaf' || f.poseName === 'roei' || f.poseName === 'vaar' || f.poseName === 'sup'
                    ? f.stroke || 0 // (digging: which drawing, and for how long, is the spade's to say: beach2.js)
                    : 0,
          f.view
        );
        f.sitY = seatDrop(f); // sitting, she sits on the ground
        // (`f.tired`, 0 to 1: she trudges, and standing still her whole body goes up and down while she gets her breath back)
        const tired = f.tired || 0;
        f.bob = f.walking ? (1 - Math.abs(sw)) * 0.045 * (1 + 0.6 * tired) : 0;
        f.tilt = f.walking ? sw * (0.03 + 0.055 * tired) : 0;
        if (tired || f.panted) {
          f.pose.scale.y = 1 + (f.walking ? 0 : 0.04 * tired * Math.sin(tick * 0.62));
          f.panted = tired > 0;
        }
        if (f.acting) f.bob = f.tilt = 0;
        if (!f.walking) f.phase = 0;
      } else {
        f.bob = 0;
        f.tilt = 0;
      }
      if (f.act) f.act(tick); // what only this one does (the duck bobs and dives)
      // pose = position snapped to the frame, so even a hop moves in little steps
      f.pose.position.y = f.bob + Math.round(f.hop * 24) / 24 - (f.sink || 0) - (f.sitY || 0) - (f.swimY || 0) - soleOf(f);
      f.pose.rotation.z = f.tilt * f.face;
      f.mesh.scale.x = f.view === 'side' ? f.face : 1;
    }
    // (falling into the water she goes on as smoothly as she fell, not twelve times a second)
    if (f.plunge != null) f.pose.position.y = (f.bob || 0) - f.swimY;
    // (moon dust: whoever it caught floats up a while, on top of where their own owner puts them: dust.js)
    f.g.position.set(
      f.x,
      f.y + (f.lift || 0) + (f.stroking ? f.strokeUp || 0 : 0) + dustY(f, dt) + (f.airUp || 0) + (f.pivot || 0), // (`pivot`: turning a somersault, she turns about her middle: somersault.js)
      f.z
    );
    f.drawnAt = [f.g.position.x, f.g.position.z];
    f.drawnFloat = f.floatY;
    f.g.rotation.z = f.lean || 0; // a toy lifts her and leans her, smoothly, about the point she sits or stands on
    // (`f.turns`: how far a card turns after the camera, 0.85 unless set; grandma on her bench keeps 0, else her knitting swings back into the seat)
    // (`f.yaw`: a card set square to something turned, grandma on her turned bench)
    f.g.rotation.y = f.flat
      ? 0
      : f.yaw != null
        ? f.yaw
        : Math.atan2(camera.position.x - f.x, camera.position.z - f.z) * (f.turns ?? 0.85); // (a figure lying flat on the ground, the giant, does not turn after the camera: it would swing round)
    // (`f.swung`: over she goes to us or away from us, whole, on the swing in the forest: boughswing.js)
    if (f.swung) {
      // (from upright, every frame anew)
      f.g.rotation.set(0, f.yaw || 0, f.lean || 0);
      f.g.quaternion.premultiply(f.swung);
      f.wasSwung = true;
    } else if (f.wasSwung) {
      f.wasSwung = false;
      f.g.rotation.x = 0;
    }
  }
  stepBalloon(dt);
  // trees wobble when tapped, in steps
  // the paper trees turn to the camera, as the figures do
  for (const q of sets) {
    if (q.dozing) continue;
    if (q.farTrees && q.farTrees.visible && q.farCards && q.farCards.length) layFarCards(q);
    for (const t of q.trees)
      if (t.card && t.g.visible)
        t.g.rotation.y = Math.atan2(camera.position.x - (t.x + q.ox), camera.position.z - (t.z + q.oz)) * 0.85;
  }
  if (stepped) {
    // a tree that stands between the camera and her folds down flat to the side, like a page of a pop-up book, and stands
    // up again when she has passed. Only on a set that asks for it (`fold: true`): Oscar, 2026-11-26, liked it but found it odd
    // in the open village, where nobody is lost behind a tree; it is kept for places that hide something. (And only on the set
    // she stands on: the others' trees are glued)
    const cx = camera.position.x,
      cz = camera.position.z,
      D = Math.hypot(girl.x - cx, girl.z - cz) || 1,
      ux = (girl.x - cx) / D,
      uz = (girl.z - cz) / D,
      reach = 2.6 / Math.max(0.15, camH / camDist);
    for (const q of sets)
      for (const t of q.dozing ? [] : q.trees) {
        const tx = t.x + q.ox - cx,
          tz = t.z + q.oz - cz,
          along = tx * ux + tz * uz,
          side = tx * uz - tz * ux;
        const inWay = q === set && q.fold && !still && along < D - 0.35 && along > D - reach && Math.abs(side) < 1.05;
        if (inWay && !t.fold) t.lay = side >= 0 ? 1 : -1; // it falls away from her line of sight, to whichever side it stands on
        t.fold = (t.fold || 0) + ((inWay ? 1 : 0) - (t.fold || 0)) * 0.4;
        if (t.fold < 0.01) t.fold = 0;
        if (t.wob > 0.01) {
          t.wob *= 0.82;
          t.sway.rotation.z = Math.sin(tick * 1.9) * 0.09 * t.wob;
          t.sway.rotation.x = Math.cos(tick * 1.5) * 0.04 * t.wob;
        } else t.sway.rotation.set(0, 0, 0);
        if (t.fold) {
          t.sway.rotation.z += t.fold * 1.5 * (t.lay || 1) * (uz < 0 ? 1 : -1);
        }
      }
  }
  // confetti (its paper is shared with everything else: never thrown away)
  for (let i = bits.length - 1; i >= 0; i--) {
    const b = bits[i];
    b.vy -= (b.g ?? 7) * dt;
    b.m.position.x += b.vx * dt;
    b.m.position.y += b.vy * dt;
    b.m.position.z += b.vz * dt;
    b.m.rotation.x += b.spin * dt;
    b.m.rotation.y += b.spin * 0.7 * dt;
    b.life -= dt;
    if (b.life < 0.3) b.m.scale.setScalar(Math.max(0.01, b.life / 0.3));
    if (b.life <= 0) {
      scene.remove(b.m);
      bits.splice(i, 1);
    }
  }
  // the sea rows rock gently, each its own way
  if (stepped) {
    if (seaWork) seaStep(5);
    seaTick.value = tick;
  }

  // day and evening: the sun is pulled up out of view and the moon let down on its thread
  if (storming && !--storming) {
    eveTarget = rainTarget = 0;
    skyIcon(false);
  }
  eve += (eveTarget - eve) * Math.min(1, dt * 1.6);
  skies.step(dt);
  rains.step(dt, rainTarget);
  skyMat.uniforms.eve.value = eve;
  skyMat.uniforms.dark.value = gloom;
  // (the painted sky goes as grey as what is beyond it: from high up at the castle its edge is in the picture)
  // (rain in the dark, a story's storm: the sky stays a night sky, only a little greyer)
  const greyed = rains.rain * (1 - 0.62 * eve);
  skyMat.uniforms.wet.value = greyed;
  post.uniforms.eve.value = eve;
  post.uniforms.wet.value = rains.rain;
  scene.background.copy(skyTop[0]).lerp(skyTop[1], eve);
  key.color.copy(C('#ffdcae', '#a9b8ea', eve));
  key.intensity = lerp(3.1, 1.0, eve);
  hemi.color.copy(C('#cfe6e4', '#6a6fa0', eve));
  hemi.groundColor.copy(C('#8a6f58', '#4a3848', eve));
  hemi.intensity = lerp(0.85, 1.05, eve);
  fill.intensity = lerp(0.45, 0.25, eve);
  scene.fog.color.copy(C('#efd2b4', '#5a5478', eve));
  if (gala > 0.001) {
    key.color.lerp(GALA.key, gala * 0.85);
    key.intensity = lerp(key.intensity, 2.45, gala);
    hemi.color.lerp(GALA.hemi, gala * 0.8);
    hemi.groundColor.lerp(GALA.hemi, gala * 0.5);
    hemi.intensity = lerp(hemi.intensity, 1.0, gala);
    gala *= Math.exp(-dt * 3);
  }
  // (a scrap of evening by day: S.twilight. At night there is nothing to add)
  if (twilight > 0.001) {
    const k = twilight * (1 - eve);
    key.color.lerp(twilightTone.key, k * 0.85);
    key.intensity *= 1 - twilightTone.dim * k;
    hemi.color.lerp(twilightTone.hemi, k * 0.85);
    scene.background.lerp(twilightTone.sky, k * 0.75);
    scene.fog.color.lerp(twilightTone.sky, k * 0.75);
    twilight *= Math.exp(-dt * 4);
  }
  // (every light out, while a film asks for it: S.gloom)
  if (gloom > 0.001) {
    key.intensity *= 1 - 0.86 * gloom;
    hemi.intensity *= 1 - 0.72 * gloom;
    fill.intensity *= 1 - 0.8 * gloom;
    scene.background.lerp(GLOOM, gloom * 0.8);
    scene.fog.color.lerp(GLOOM, gloom * 0.8);
    gloom *= Math.exp(-dt * 3);
  }
  // (halfway down the sky glows; only while a scene lets the sun set)
  if (dusk > 0.001) {
    scene.background.lerp(DUSK.sky, dusk * 0.62);
    key.color.lerp(DUSK.key, dusk * 0.7);
    hemi.color.lerp(DUSK.hemi, dusk * 0.5);
    scene.fog.color.lerp(DUSK.sky, dusk * 0.6);
    dusk *= Math.exp(-dt * 1.5);
  }
  sun.position.y = lerp(4.6, 24, eve);
  moon.position.y = lerp(22, 4.8, eve);
  // (from the candy island the village's painted sky is a small piece with a hard edge, its foot the sunset's orange)
  // (nor in thick steam: it does not fade with the rest)
  sky.visible = !skyOff && misty < 0.6 && !(set.name === 'regenboog' && eve > 0.4) && !playing?.eye;
  for (const s of stars.children) s.position.y = lerp(28, 3.5 + (s.id % 5) * 0.7, eve);
  // rain: grey and soft, the sun pulled up, grey clouds let down; after it, the rainbow a while (rain.js)
  {
    const r = greyed;
    if (r > 0.001) {
      scene.background.lerp(GREY.sky, r * 0.7);
      key.color.lerp(GREY.key, r * 0.6);
      key.intensity *= 1 - 0.55 * r;
      fill.intensity *= 1 - 0.3 * r;
      hemi.color.lerp(GREY.hemi, r * 0.5);
      scene.fog.color.lerp(GREY.fog, r * 0.6);
      sun.position.y = Math.max(sun.position.y, lerp(4.6, 24, r));
    }
    // (they hang on their threads in front of the camera wherever she is: the theatre itself stands behind the village
    // only. A few steps behind her, in front of the island's far trees, and at the height where they are in the
    // picture: a phone lying down sees little sky, so the clouds come down to the top of the picture and the rainbow
    // arches across it, behind the things round her)
    rainbowT = Math.max(0, rainbowT - dt);
    const bow = rainbowT > 0 && r < 0.4 && eve < 0.3 ? 1 : 0;
    rainbowK += (bow - rainbowK) * Math.min(1, dt * 0.7);
    if (r > 0.001 || rainbowK > 0.001) {
      const fx = -Math.sin(camYaw),
        fz = -Math.cos(camYaw),
        near = Math.min(30, Math.max(12, Math.hypot(girl.x - camera.position.x, girl.z - camera.position.z) + 6)),
        // (`beyond`: an island with something tall on it, the castle, has its weather hang behind that)
        D = near + (set.beyond || 0),
        big = D / near;
      const spot = (side, far) => [camera.position.x + fx * far - fz * side, camera.position.z + fz * far + fx * side];
      // (the height at which a point at x, z is `sy` up the screen, -1..1)
      const heightFor = (x, z, sy) => {
        let lo = -40,
          hi = 80;
        for (let k = 0; k < 22; k++) {
          const m = (lo + hi) / 2;
          if (skyV.set(x, m, z).project(camera).y < sy) lo = m;
          else hi = m;
        }
        return lo;
      };
      const hang = (o, side, far, sy, up) => {
        const [x, z] = spot(side, far);
        o.position.set(x - theatre.position.x, heightFor(x, z, sy) - up, z - theatre.position.z);
        o.rotation.y = camYaw;
      };
      // (how far across the screen one step sideways is, there)
      const [ax, az] = spot(0, D),
        ay = heightFor(ax, az, 0.8),
        across = skyV.set(ax - fz, ay, az + fx).project(camera).x - skyV.set(ax, ay, az).project(camera).x;
      rainClouds.forEach(c => {
        hang(c, (c.userData.side * D) / 22, D - 0.5 + c.userData.far * 0.3, 0.66 + (c.userData.y - 3.4) * 0.12, 0);
        c.scale.setScalar(big);
        c.position.y += lerp(26, 0, r);
      });
      const k = Math.min(2 * big, 0.62 / Math.max(0.01, 7.2 * Math.abs(across)));
      rainbow.scale.setScalar(k);
      hang(rainbow, 0, D, 0.93, 7.2 * k);
      rainbow.position.y += lerp(26, 0, rainbowK);
    } else rainbow.position.y = 26;
  }
  {
    const here = floorAt(girl.x, girl.z, girl);
    if (here && here.set !== set && !pinned) standOn(here.set);
  } // which set she stands on
  mama.keep = false;
  // each set's own doors, lamps and animals
  for (const q of sets) {
    if (!q.step) continue;
    const n0 = LATER.length;
    q.step({ dt, tick, stepped, eve, time });
    // (a picture it thinks of only now is its own too, and goes with it)
    for (let i = n0; i < LATER.length; i++) LATER[i].home ??= q;
  }
  // whoever a set's step moved after the figures were drawn (a driver in a car the set moves) is drawn where it is now,
  // with its car, not where it was a frame ago: that frame's lag jittered them as the frames came faster and slower.
  // (Not a jump, and not one whose drawing someone else has put somewhere since)
  // (what she shook down was placed before she walked this frame: again, or it trails her hands)
  for (const o of fallen)
    if (o.mode === 'held' && !o.lifted) {
      inHerHands(o, 0);
      o.f.x = o.x;
      o.f.z = o.z;
      o.f.floatY = o.f.y = o.y;
    }
  for (const f of figures) {
    const a = f.drawnAt;
    if (!a || f.g.position.x !== a[0] || f.g.position.z !== a[1]) continue;
    if (Math.abs(f.x - a[0]) < 0.5 && Math.abs(f.z - a[1]) < 0.5) {
      f.g.position.x = f.x;
      f.g.position.z = f.z;
      // (its height too: what she carries bobs with her hands)
      const up = f.floatY - f.drawnFloat;
      if (Math.abs(up) < 0.5) {
        f.g.position.y += up;
        f.drawnFloat = f.floatY;
      }
    }
    f.drawnAt = [f.g.position.x, f.g.position.z];
  }
  if (!mama.keep && !homeTrip && !(playing && playing.mama)) {
    mama.g.visible = false;
    mama.flapping = false;
  } // (mama is only where a set or the ending shows her)
  // the two real lights go to the two lit lamps nearest her
  {
    // (a film may do without them: `dark`. The lamp on the castle's stair goes along with her everywhere: thrown into the air it made a white spot on
    //  what came up under her)
    const lit = (playing?.dark ? [] : sets)
      .flatMap(q => q.lamps.filter(Boolean).map(d => ({ d, q })))
      .filter(o => o.d.intensity > 0.001)
      .map(o => ({ ...o, far: Math.hypot(o.d.position.x + o.q.ox - girl.x, o.d.position.z + o.q.oz - girl.z) }))
      .sort((a, b) => a.far - b.far);
    lamps.forEach((l, i) => {
      const o = lit[i];
      if (!o) {
        l.intensity = 0;
        return;
      }
      l.color.set(o.d.color);
      l.distance = o.d.distance;
      l.decay = o.d.decay;
      l.intensity = o.d.intensity;
      l.position.set(o.d.position.x + o.q.ox, o.d.position.y, o.d.position.z + o.q.oz);
    });
  }

  // camera: a still diorama shot that leans a little towards her
  // (was this frame a cut: for the watchdog, after the picture is drawn)
  let wasCut = camCut;
  {
    leadOn();
    const next = shotAhead(dt);
    if (next !== shot) {
      // (into or out of a shot that turns far round, `soft`: the glide starts gently and takes its time)
      softT = next.soft || shot.soft ? 0 : Infinity;
      easeFor = Math.max(next.ease || 0, shot.ease || 0);
      easeT = 0;
      shot = next;
      shotChanges++;
    }
    softT += dt;
    easeT += dt;
    const FLY = flight.intro
      ? firstShot(flight.intro.t, flight.alt)
      : flight.alt > 0.2
        ? {
            span: 22,
            tall: 14,
            rise: 0.42,
            riseTall: 0.58,
            // (the beach's sea mist belongs to its dune walk)
            mist: 0,
            ly: Math.min(flight.alt, ALT) * 0.85,
            dof: 0.3,
            range: 4,
            fx: 1,
            fz: 1,
            lag: 1,
            yaw: 0
          }
        : null;
    const here = opened(shot, girl.x, girl.z),
      base = lens ? { ...here, ...lens } : here;
    lens = null;
    if (reveal && ((playing && playing.shot) || flight.on)) reveal = null;
    if (reveal && (reveal.t += dt) > REVEAL.hold + REVEAL.glide) reveal = null;
    const want =
        playing && playing.shot
          ? { ...base, ...playing.shot, ...(portrait && playing.shot.up) }
          : FLY
            ? { ...base, ...FLY }
            : reveal
              ? { ...base, ...revealShot(reveal.t, base) }
              : base,
      k = camCut
        ? 1
        : 1 -
          Math.exp(
            -dt *
              (playing && playing.shot
                ? playing.rate || 0.9
                : flight.intro
                  ? 3
                  : FLY
                    ? 1.2
                    : reveal
                      ? 3
                      : softT < 8 && (want.led || !want.glide)
                        ? 0.85 * ease01(softT / 2)
                        : (want.glide || 1.7) * (easeFor ? ease01(easeT / easeFor) : 1))
          );
    // (a toy's, a flight's or a look's own span is not held to the place's distance and lens)
    if (want !== base) {
      const own = playing && playing.shot ? playing.shot : FLY || revealShot;
      if (!own.dist) want.dist = 0;
      if (!own.fov) want.fov = 0;
    }
    // (a toy's or a film's own picture is just as it was made; nor does it run ahead in the air)
    const still = FLY || reveal || (playing && (playing.shot || playing.look));
    if (still && cam.ahead < 0.02) lead.x = lead.z = 0;
    const tanH = Math.tan(THREE.MathUtils.degToRad(camFov / 2)) * camera.aspect,
      // (of whoever says the span now: a toy's or a flight's own shot is not held back by the place it is played at)
      far = playing && playing.shot ? playing.shot.far : FLY || reveal ? undefined : base.far;
    for (const n of SHOT_KEYS) {
      if (n === 'dist' || n === 'fov') continue;
      // (the turn round her goes the short way: a shot that circles her, the cake's stair, may leave it a whole turn on)
      let w = n === 'yaw' ? want.yaw + Math.PI * 2 * Math.round((cam.yaw - want.yaw) / (Math.PI * 2)) : want[n];
      if (n === 'ahead' && still) w = 0;
      if (n === 'span' && far && !portrait) w = Math.min(w, 2 * far * tanH);
      cam[n] += (w - cam[n]) * k;
    } // (a toy may bring its own way of looking: the balloon pulls the camera far back)
    const vw = portrait ? cam.tall : cam.span;
    camDist = clamp(vw / 2 / tanH, cam.min, 110);
    if (want.dist) {
      if (cam.far < 0.001) cam.dist = camDist;
      cam.dist += (want.dist - cam.dist) * k;
    }
    cam.far += ((want.dist ? 1 : 0) - cam.far) * k;
    if (cam.far > 0.001) camDist = lerp(camDist, cam.dist, cam.far);
    cam.fov = (cam.fov || camFov) + ((want.fov || camFov) - (cam.fov || camFov)) * k;
    if (Math.abs(cam.fov - camFov) < 0.02) cam.fov = camFov;
    if (camera.fov !== cam.fov) {
      camera.fov = cam.fov;
      camera.updateProjectionMatrix();
    }
    // (running ahead of her, towards us: a little higher too)
    nearer = clamp((lead.x * Math.sin(cam.yaw) + lead.z * Math.cos(cam.yaw)) / LEADS.near, 0, 1) * cam.ahead * cam.aheadNear;
    camH = camDist * ((portrait ? cam.riseTall : cam.rise) + nearer * LEADS.rise);
    {
      // (upright the picture stands far back while she flies: the haze begins behind her there too)
      const far = Math.max(0, camDist - (flight.intro ? 45 : lerp(45, 25, clamp(flight.alt / ALT, 0, 1))));
      scene.fog.near = 30 + far * 1.6;
      scene.fog.far = 95 + far * 3;
      // Clear air across the whole candy island, including the airborne arrival.
      // (it clears little by little, and comes back so)
      clearing = clamp(
        clearing + (want.clearAir || set.name === 'regenboog' || playing?.clearAir === true ? dt / 2.2 : -dt / 2.2),
        0,
        1
      );
      if (clearing > 0) {
        scene.fog.near = lerp(scene.fog.near, 260, clearing * clearing);
        scene.fog.far = lerp(scene.fog.far, 700, clearing * clearing);
      }
      // (a number, 0 to 1: the haze draws back little by little, and at the end it still lies over the far sea: the view from
      //  the castle's tower)
      const air = playing?.clearAir,
        wall = playing?.wall;
      // (looking back over the island the painted sky is seen from behind, with its open side in the middle: plain sky then)
      if ((typeof air === 'number' || typeof wall === 'number') !== !!skyOff) {
        skyOff = !skyOff;
        sky.visible = !skyOff;
      }
      if (typeof air === 'number') {
        scene.fog.near = lerp(30 + far * 1.6, 75, air);
        scene.fog.far = lerp(95 + far * 3, 250, air);
      }
      // (`wall`, 0 to 1: the haze closes round a film on the open sea, over the sky too. Shut, nothing behind it is drawn at all: no far island has to be
      //  made ready for a moment in which an iPhone has no room for it)
      if (typeof wall === 'number') {
        scene.fog.near = lerp(scene.fog.near, 34, wall);
        scene.fog.far = lerp(scene.fog.far, 72, wall);
        scene.background.copy(scene.fog.color);
      }
      // (the first flight's look towards the castle: the haze draws back for it, and comes again)
      // (rough: a sea mist that lets the other islands fade, on top of the beach's dune)
      // (it thins out little by little, also when the shot that brought it is over)
      misty = Math.max(want.mist || 0, misty - dt / 2.6);
      if (misty > 0) {
        const m = misty * misty * (3 - 2 * misty);
        scene.fog.near = lerp(scene.fog.near, 9, m);
        scene.fog.far = lerp(scene.fog.far, 52, m);
        // (the sky too, or all that is far off stands against it as a white shape)
        scene.background.lerp(scene.fog.color, m);
      }
      if (want.haze) {
        scene.fog.near = lerp(scene.fog.near, 170, want.haze);
        scene.fog.far = lerp(scene.fog.far, 480, want.haze);
      }
      const cf = wall === 1 ? 76 : air || want.haze || typeof air === 'number' ? 700 : 140 + far * 3;
      if (Math.abs(camera.far - cf) > 1) {
        camera.far = cf;
        camera.updateProjectionMatrix();
        post.uniforms.far.value = cf;
      }
    } // from far back, the haze and the end of the picture move back too
    const [lx, lz] = playing && playing.look ? playing.look : [girl.x, girl.z]; // on a toy the camera looks at the toy, not at her going to and fro
    let lookX = cam.ax + (lx - cam.ax) * cam.fx,
      lookZ = cam.az + (lz - cam.az) * cam.fz;
    if (!(playing && (playing.shot || playing.look))) {
      // (the give: towards the camera and to either side she may go only so far from where it looks; past that it follows.
      //  Not in a toy's or a film's own way of looking)
      const tx = Math.sin(cam.yaw),
        tz = Math.cos(cam.yaw),
        t = (lx - lookX) * tx + (lz - lookZ) * tz,
        u = (lx - lookX) * tz - (lz - lookZ) * tx;
      if (t > cam.near) {
        lookX += (t - cam.near) * tx;
        lookZ += (t - cam.near) * tz;
      }
      if (Math.abs(u) > cam.side) {
        const d = u - Math.sign(u) * cam.side;
        lookX += d * tz;
        lookZ -= d * tx;
      }
    }
    // (and on top of that: ahead of her)
    {
      const tx = Math.sin(cam.yaw),
        tz = Math.cos(cam.yaw),
        t = Math.max(0, lead.x * tx + lead.z * tz) * (1 - cam.aheadNear);
      lookX += (lead.x - t * tx) * cam.ahead;
      lookZ += (lead.z - t * tz) * cam.ahead;
    }
    // (and whatever the shot says, there is always ground below her to tap, or she cannot walk back towards us: she never
    //  comes lower in the picture than `ROOM`, the picture follows her instead. tests/t-south.mjs)
    if (!playing && !FLY && !reveal && !flight.on && !noRoom) {
      const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)),
        down = Math.atan2(camH, camDist) + Math.atan((set.room ?? ROOM) * half),
        up = girl.y * cam.fy + 0.5 + cam.ly + camH - girl.y,
        most = camDist - up / Math.tan(down),
        tx = Math.sin(cam.yaw),
        tz = Math.cos(cam.yaw),
        over = (girl.x - lookX) * tx + (girl.z - lookZ) * tz - most;
      if (over > 0) {
        lookX += over * tx;
        lookZ += over * tz;
      }
    }
    // (`highUp`: she hangs from her balloons, the picture goes up with her: cloudwood.js)
    // (flying over high rock it goes up with her, not with the ground that comes up under her: `flight.low`, `flight.rise`)
    const flies = flight.on && !flight.intro,
      footing0 = flies ? flight.low : girl.y;
    camLook.lerp(
      new THREE.Vector3(
        lookX,
        (footing0 + (playing ? 0 : girl.highUp || 0)) * cam.fy + 0.5 + cam.ly + (flies ? flight.rise : 0),
        lookZ
      ),
      camCut ? 1 : Math.min(1, dt * (flies && (flight.rise > 0 || flight.up) ? 8 : want.glide ? 4 : 2))
    );
    if (camCut) allAwake = drawn + 3;
    camCut = false;
    camPos.set(
      cam.ax + (camLook.x - cam.ax) * cam.lag + Math.sin(cam.yaw) * camDist,
      camLook.y + camH,
      camLook.z + Math.cos(cam.yaw) * camDist
    );
    // (and never into the rock itself)
    if (flies) camPos.y = Math.max(camPos.y, peaks.over(camPos.x, camPos.z) - 0.8);
    // (`camOver`: a house it swings round behind says how high it goes to look over the roof: set-wei.js)
    else if (!playing && set.camOver) camPos.y = Math.max(camPos.y, set.camOver(camPos.x, camPos.z));
    camera.position.copy(camPos);
    camera.lookAt(camLook);
    // (`eye`: a toy that takes the camera along itself, the roller coaster; it says what is looked at: fair-ride.js)
    const seen = playing?.eye?.(camera, camPos, camLook, dt) || camLook;
    // (its cuts are made here, in this very frame)
    if (camCut) {
      wasCut = true;
      allAwake = drawn + 3;
      camCut = false;
    }
    camYaw = Math.atan2(camPos.x - seen.x, camPos.z - seen.z);
    seaFacing(camYaw);
    if (shadowFollow) {
      // the shadow sheet goes where the camera looks, in whole stitches of its own weave, so shadows never crawl
      // (`sun`: a toy whose camera goes everywhere brings its light along, or half its faces are dark)
      // (a ride with a light of its own: the soft light comes along with it a little, or whoever goes straight up is dark from behind)
      hemi.position.set(0, 1, 0);
      if (playing?.sun) hemi.position.addScaledVector(playing.sun, 1.3 / playing.sun.length());
      const from = playing?.sun || sun3,
        d = sunDir.copy(from).normalize(),
        rt = sunRight.crossVectors(UP, d).normalize(),
        up = sunUp.crossVectors(d, rt),
        st = (2 * shadowFollow) / key.shadow.mapSize.x;
      const a = Math.round(seen.dot(rt) / st) * st,
        b = Math.round(seen.dot(up) / st) * st,
        c = seen.dot(d);
      key.target.position.set(0, 0, 0).addScaledVector(rt, a).addScaledVector(up, b).addScaledVector(d, c);
      key.position.copy(key.target.position).addScaledVector(d, sun3.length());
    }
    post.uniforms.dof.value = dofBase * cam.dof;
    // (what she walks up to, towards us, is not a blur)
    post.uniforms.range.value = cam.range * (1 + 1.3 * nearer);
  }
  if (skyBtn.classList.contains('nudge') !== nudge) skyBtn.classList.toggle('nudge', nudge);
  nudge = false;
  villageVoices.update(girl, set.figs, playing || through || flight.on || homeTrip || opening?.isConnected);
  photos.show(!!gear.camera);
  // a film, a door or the camera taken away (a new game) shuts the viewfinder
  if (finder && ((playing && playing.cinema && playing !== eyeToy) || through || homeTrip || !gear.camera)) closeEye();
  if (eyeToy && playing !== eyeToy) eyeToy = null;
  post.uniforms.focus.value = camera.position.distanceTo(new THREE.Vector3(girl.x, girl.y + 0.5, girl.z));
  {
    // (a toy with a camera of its own, `eye`, has a lens of its own too)
    // first person: the camera from the director, glided into her eyes; she (and the unicorn she rides) out of the way
    const top = (1 - kidPoints(girl.kid, 'front').top[1] / girl.h) * girl.H,
      s = eyeView.apply(camera, [girl.x, girl.y + (girl.lift || 0) + top - 0.2, girl.z], playing?.eye ? camera.fov : cam.fov || camFov, dt),
      hide = s > 0.55;
    if (hide !== eyeHid.length > 0) {
      if (hide) {
        eyeHid = [girl, ...(ride.on ? [uni] : [])].filter(f => f.g.visible);
        for (const f of eyeHid) f.g.visible = false;
      } else {
        for (const f of eyeHid) f.g.visible = true;
        eyeHid = [];
      }
    }
    if (s > 0) {
      // (sharp through her eyes: the diorama's soft focus is for looking down on it)
      post.uniforms.focus.value += (6 - post.uniforms.focus.value) * s;
      post.uniforms.dof.value *= 1 - 0.95 * s;
    }
  }
  if (stepped) post.uniforms.seed.value = (tick % 12) * 1.37;

  if (tracking) {
    const [sx, sz] = toScreen(girl.x - tracking.x, girl.z - tracking.z);
    tracking.x = girl.x;
    tracking.z = girl.z;
    if (sx || sz) {
      tracking.min = Math.min(tracking.min, (sx * tracking.want[0] + sz * tracking.want[1]) / dt);
      tracking.n++;
    }
    tracking.sx += sx;
    tracking.sz += sz;
    if (tracking.last) tracking.slow = Math.max(tracking.slow, now - tracking.last);
    tracking.last = now;
  }
  for (const q of sets) q.table?.step(dt);
  stepFar();
  // Reproject the held cutout after the camera and moving landing spots settle.
  if (dragging?.d.lifted) dragging.d.refresh?.();
  drawStage();
  // a photo is taken from the picture just drawn (the canvas keeps it only until this frame is shown: camera.js)
  if (photos.wants()) photos.grab(canvas, finder && finder.shutter);
  if (watch.on) watchFrame(dt, wasCut);
  drawAhead(now);
  if (++SHOWN.frame % 60 === 0) {
    letPicturesGo();
    letSheetsGo();
  }
  measure(now);
  requestAnimationFrame(frame);
}
function drawStage() {
  renderer.info.reset();
  // the island seen from straight above (__p.map, for designing an island's layout): drawn instead of the game's camera
  const eye = mapCam || camera;
  // (no haze over the map: the game's fog is meant for a camera at her height)
  if (mapCam) {
    scene.fog.near = 500;
    scene.fog.far = 600;
  }
  // a set the camera cannot see sleeps: its pieces are big glued sheets, and without this every island is drawn all the time
  {
    eye.updateMatrixWorld();
    viewM.multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse);
    view.setFromProjectionMatrix(viewM);
    if (playing || mapCam) allAwake = drawn + 3;
    drawn++;
    for (const [i, s] of sets.entries()) {
      const inView = view.intersectsBox(s.box3);
      // (a toy with `alone: true`, the ride up to the star: no other island in the picture; or the name of the one that stays. Each goes and comes back while the camera
      // looks another way, so nobody sees it happen; when the toy is over they are all there again at once)
      const alone = playing?.alone;
      if (alone === undefined || !inView) s.away = !!alone && s !== set && s.name !== alone;
      s.root.visible = s.sunk !== 'down' && !s.away && (s === set || inView);
      if (s.away) {
        s.awayFigs = s.awayFigs || s.figs.filter(f => f.pose.visible);
        for (const f of s.awayFigs) f.pose.visible = !!f.perched;
      } else if (s.awayFigs) {
        for (const f of s.awayFigs) f.pose.visible = true;
        s.awayFigs = null;
      }
      // a set far from the picture keeps the places its pieces had (its glued sheets and the hidden pieces under them
      // were a fifth of every frame); it wakes a stretch before it comes into view, so nothing on it is ever seen out of place
      // (and one in the picture that she is far from is worked out every third time, each in its turn: standing among the balls of the
      // fair six islands are in view, and what moves over there is small. Not in a film or a toy, nor right after a cut)
      const far = s !== set && drawn > allAwake && s.box3.distanceToPoint(HERE.set(girl.x, 0, girl.z)) > 20;
      s.root.matrixWorldAutoUpdate =
        (s.root.visible || view.intersectsBox(wakeBox.copy(s.box3).expandByScalar(10))) &&
        (!far || (drawn + i) % 3 === 0);
      // (a sunk island's figures are hidden by their inner group, so each keeps its own `visible`: risen, a thought
      // bubble that was not showing stays hidden, instead of standing at the world's middle, the village fountain)
      if (s.sunk || s.wasSunk) {
        for (const f of s.figs) f.pose.visible = !s.sunk || !!f.perched; // (one carried off it stays: play-table.js)
        s.wasSunk = !!s.sunk;
      }
    }
    for (const c of seaChunks) {
      c.m.visible = seaLow[c.way].value < 0.99 && view.intersectsBox(c.box);
      if (c.m.visible) {
        c.seen = drawn;
        if (!c.cut) cutPiece(c);
      }
      // (a piece she has long sailed away from is let go, and cut again when she is back)
      else if (c.cut && drawn - c.seen > 900) {
        c.m.geometry.dispose();
        c.m.geometry = new THREE.BufferGeometry();
        c.cut = false;
      }
    }
  }
  if (POST) {
    // (only while its island is in the picture: not sunk, not sent away by a toy, and not on the map)
    const isle = !mapCam && sets.find(s => s.name === 'kasteel' && s.root.visible);
    mist.aim(isle ? shared.castleMist : null, {
      eye,
      her: [girl.x, girl.y + (girl.lift || 0) + 0.6, girl.z],
      fog: scene.fog,
      sun: sun3,
      key,
      hemi,
      eve
    });
    renderer.setRenderTarget(rt);
    aside.draw(() => renderer.render(scene, eye));
    renderer.setRenderTarget(null);
    renderer.render(postScene, postCam);
  } else {
    renderer.setRenderTarget(null);
    aside.draw(() => renderer.render(scene, eye));
  }
}
// (what throws no shadow into the picture is left off the sun's sheet; the camera never sees ground lower than this)
const cull = shadowsInView(key, view, () => Math.min(-3, camLook.y - 10));
cull.on = CULL;
requestAnimationFrame(frame);

/* the watchdog's look at the frame just drawn (watch.js): what the game is doing, and who belongs together */
let watchBroke = false;
function watchFrame(dt, cut) {
  // (the watchdog only looks: if it ever fails, the game goes on, and the failure is written down once)
  if (watchBroke) return;
  try {
    const t0 = performance.now();
    watchLook(dt, cut);
    // (what the watchdog costs: the slowest frame and the time all together, in ms)
    const ms = performance.now() - t0;
    watch.cost = watch.cost || { worst: 0, all: 0, frames: 0 };
    watch.cost.worst = Math.max(watch.cost.worst, ms);
    watch.cost.all += ms;
    watch.cost.frames++;
  } catch (e) {
    watchBroke = true;
    console.error('the continuity watchdog failed and stopped watching:', e);
    watch.events.push({
      kind: 'broken',
      who: 'watchdog',
      what: String(e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e),
      at: time,
      n: 1,
      counted: true,
      her: [girl.x, girl.z]
    });
  }
}
function watchLook(dt, cut) {
  watch.frame({
    dt,
    time,
    camera,
    canvas,
    cut,
    dark: !!through || +getComputedStyle(fadeEl).opacity > 0.85,
    covered: screenCovered,
    map: !!mapCam,
    figures,
    sets,
    girl,
    uni,
    heightAt: (x, z) => heightAt(x, z),
    toy: playing ? toyName(playing) : null,
    film: !!(playing && playing.cinema),
    setName: set && set.name,
    shotName: shot && shot.name,
    // (a rider and what she rides, or two cards put on the very same spot, belong together)
    // (and either girl and a unicorn while she sits on it or is in the air hopping on or off it: the films seat her sister
    // on mama and let her hop down in an arc beside her)
    together: (a, b) =>
      (ride.on && ((a === girl && b === uni) || (a === uni && b === girl))) ||
      Math.hypot(a.x - b.x, a.z - b.z) < 0.05 ||
      riderOf(a, b) ||
      riderOf(b, a) ||
      oneTower(a, b) ||
      oneTower(b, a),
    carried: f => (f === girl && ride.on) || (f === uni && !!uni.busy),
    // (a solid right under someone's feet is theirs: a set put it there for them)
    ownSolid: (f, o) => Math.hypot(f.x - o.x, f.z - o.z) < 0.06
  });
}
/** does `a` ride on `b`, or on something that rides on `b`? (animals stacked on each other: play-table.js sets `with`) */
function oneTower(a, b) {
  for (let f = a.with, n = 0; f && n < 12; f = f.with, n++) if (f === b) return true;
  return false;
}
/** is `r` (one of the girls) on unicorn `u`, or getting on or off it (up in the air right beside it)? */
function riderOf(r, u) {
  if ((r !== girl && r !== zus) || (u !== uni && u !== mama)) return false;
  if (Math.hypot(r.x - u.x, r.z - u.z) > 1.2) return false;
  return r.poseName === 'ride' || (r.lift || 0) > 0.05 || (r.hop || 0) > 0.05;
}
/** is the middle of the picture covered by something over the game (a veil, the shop, the photo album)? Asked only when
 *  the watchdog has found something: what nobody can see is no jump */
function screenCovered() {
  for (const e of document.body.querySelectorAll('body > *, body > * > *')) {
    if (e === canvas || e.contains(canvas)) continue;
    const r = e.getBoundingClientRect();
    if (
      r.left > innerWidth * 0.3 ||
      r.right < innerWidth * 0.7 ||
      r.top > innerHeight * 0.3 ||
      r.bottom < innerHeight * 0.7
    )
      continue;
    const cs = getComputedStyle(e);
    if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.85) continue;
    const bg = cs.backgroundColor;
    if (
      (bg && bg !== 'transparent' && !/rgba\(.*, 0\)$/.test(bg) && !/rgba\(.*, 0?\.[0-7]\d*\)$/.test(bg)) ||
      /^(CANVAS|IMG|VIDEO)$/.test(e.tagName)
    )
      return true;
  }
  return false;
}
/** the name a set gives the toy that plays now */
function toyName(toy) {
  for (const q of sets) if (q.toys) for (const k in q.toys) if (q.toys[k] === toy) return k;
  return toy.name || 'a toy';
}

// for tests and screenshots
window.__p = {
  /** (for measuring what costs what, while it runs: tests/tools/safari/heat.sh) */
  gfx: () => ({ THREE, renderer, scene, camera, key, post, rt, cull, aside, sets, draw: drawStage }),
  /** (for tests) start again at one of the story points, as Oscar's book does: `name` is its line in the book (needs ?test) */
  storyPoint: name => {
    for (const [, pts] of STORY_POINTS)
      for (const [n, o] of pts)
        if (n === name) {
          watch.excuse(1.5, 'story point');
          watch.label = name;
          goToPoint(n, o);
          return true;
        }
    return false;
  },
  /** the first look over the village out of her front door: how far into it (seconds), or null; and whether it has been */
  reveal: () => ({
    t: reveal ? +reveal.t.toFixed(2) : null,
    had: purse.seen.has('buiten'),
    span: +cam.span.toFixed(2)
  }),
  placeAt(x, z) {
    watch.excuse(1.2, 'placeAt');
    girl.x = x;
    girl.z = z;
    uni.x = x;
    uni.z = z - 0.9;
    if (heightAt(uni.x, uni.z) === null) {
      uni.x = x - 1;
      uni.z = z;
    }
    target = null;
  },
  /** (for designing an island: tests/t-paper-map.mjs) look at the set she is on from straight above, north up, and tell
   *  what lies where, all in the world's measure: its floors, every flat piece of card (paths, beds, patches, water), trees,
   *  figures, solids, walls, doors, named places and camera zones. map(false) gives the game its camera back. */
  map(on = true, pad = 3) {
    if (!on) {
      mapCam = null;
      return true;
    }
    const q = set,
      [x0, z0, x1, z1] = q.box,
      X0 = x0 - pad,
      X1 = x1 + pad,
      Z0 = z0 - pad,
      Z1 = z1 + pad;
    const cw = renderer.domElement.clientWidth,
      ch = renderer.domElement.clientHeight;
    // the box fitted into the screen, the rest of the screen round it
    const k = Math.max((X1 - X0) / cw, (Z1 - Z0) / ch),
      cx = (X0 + X1) / 2,
      cz = (Z0 + Z1) / 2,
      hw = (cw * k) / 2,
      hh = (ch * k) / 2;
    const c = new THREE.OrthographicCamera(-hw, hw, hh, -hh, 1, 200);
    c.up.set(0, 0, -1);
    c.position.set(cx, 90, cz);
    c.lookAt(cx, 0, cz);
    c.updateProjectionMatrix();
    mapCam = c;
    const r2 = v => Math.round(v * 100) / 100,
      v = new THREE.Vector3(),
      W = (x, z) => [r2(x + q.ox), r2(z + q.oz)];
    const slabs = [];
    for (const m of q.ground) {
      if (m.userData.slab === undefined) continue;
      const shapes = m.geometry.parameters && m.geometry.parameters.shapes;
      if (!shapes) continue;
      const mat = Array.isArray(m.material) ? m.material[0] : m.material;
      for (const sh of [].concat(shapes)) {
        const pts = sh.getPoints(4).map(p => {
          v.set(p.x, m.userData.slab, -p.y).applyMatrix4(m.matrixWorld);
          return [r2(v.x), r2(v.z)];
        });
        slabs.push({
          top: r2(m.matrixWorld.elements[13] + m.userData.slab),
          col: '#' + (mat.color ? mat.color.getHexString() : 'ffffff'),
          pts
        });
      }
    }
    const figs = q.figs.map(f => {
      f.g.getWorldPosition(v);
      let shown = true;
      for (let o = f.mesh; o; o = o.parent) if (!o.visible) shown = false;
      return { name: f.name, x: r2(v.x), z: r2(v.z), shown };
    });
    return {
      set: q.name,
      view: { x: cx - hw, z: cz - hh, w: hw * 2, h: hh * 2 },
      box: q.box,
      floors: q.floors.map(f => ({ h: f.h, swim: !!f.swim, pts: f.pts, box: f.box })),
      slabs,
      trees: q.trees.map(t => ({ x: W(t.x, t.z)[0], z: W(t.x, t.z)[1], kind: t.kind })),
      figs,
      solids: q.solids.map(({ fig, ...o }) => ({ ...o, fig: fig ? fig.name : undefined })),
      walls: q.walls.map(w => [...w]),
      doors: q.doors.map(d => ({ name: d.name, zone: d.zone })),
      places: q.places,
      shots: q.shots.filter(s => s.zone).map(s => ({ name: s.name, zone: s.zone })),
      taps: Object.keys(q.names)
    };
  },
  walkTo(x, z) {
    target = goTo(x, z);
    return target.way.map(([a, b]) => [+a.toFixed(2), +b.toFixed(2)]);
  },
  /** (for tests) where she is walking to, or null */
  goal: () => target && [target.gx ?? target.x, target.gz ?? target.z],
  /** what fell from trees, and (for tests) let the tree nearest her drop this: 'appel', 'rups', 'sok', 'laars', 'vogelaar' */
  coins: () => purse.coins,
  /** (for tests and screenshots) give her this many coins at once */
  rich(n) {
    purse.coins += n;
    showCoins(true);
    return purse.coins;
  },
  /** (for tests) what a tap at this point of the screen would hit: its name or kind, where, and whether it is a tap target */
  pick(x, y) {
    const h = pickAt(x, y);
    if (!h) return null;
    let o = h.object,
      path = [];
    for (let q = o; q && path.length < 5; q = q.parent) path.push(q.name || q.type);
    return {
      path,
      figure: o.userData.fig?.name,
      partOf: o.userData.partOf?.name,
      card: h.card?.kind,
      at: h.point.toArray().map(v => +v.toFixed(2)),
      tap: !!o.userData.tap
    };
  },
  /** (for tests) the rainbow island rises now, as after the seven rings */
  /** (for tests) the end: the flight home and the new dream */
  ending() {
    goHome();
    return true;
  },
  /** (for tests) the birdwatcher on island `name`: where he hides, and what he does */
  watcher: name => {
    const q = sets.find(s => s.name === name);
    return q && q.watcher ? q.watcher.state() : null;
  },
  /** (for tests) hide and seek on island `name` (seek.js): its state; `hide` i hides her sister behind cover i now, with
   *  `runTo` j she is found there and runs to cover j. seekAuto(true): she hides by herself in a test page too */
  seekAuto: on => seekAuto(on),
  /** (for tests) the washing line's garments on island `name` (laundry.js) */
  wash: name => sets.find(s => s.name === name)?.seek?.wash(),
  seek: (name, hide, peek, runTo) => {
    const q = sets.find(s => s.name === name);
    if (!q || !q.seek) return null;
    if (runTo !== undefined) q.seek.runFrom(hide, runTo);
    else if (hide !== undefined && hide !== null) q.seek.hideNow(hide);
    if (peek) q.seek.peekNow();
    const st = q.seek.state();
    return { ...st, covers: q.seek.covers.map(c => [c.x, c.z, c.W, c.H]), zus: [zus.x, zus.z, zus.y, zus.lift] };
  },
  /** (for tests) the camera: does she have it, how many prints, is the button showing; `take`: a photo now */
  camera(take) {
    if (take) photos.take();
    const b = document.getElementById('camera'),
      top = (1 - kidPoints(girl.kid, 'front').top[1] / girl.h) * girl.H;
    return {
      has: !!gear.camera,
      n: photos.list().length,
      settled: photos.settled(),
      urls: photos.list().map(p => p.url),
      button: !!b && !b.hidden,
      slot: photos.slot,
      finder: !!finder,
      eye: eyeView.k,
      // how far the camera is from her eyes, and whether she is hidden
      fromEyes: camera.position.distanceTo(new THREE.Vector3(girl.x, girl.y + (girl.lift || 0) + top - 0.2, girl.z)),
      herHidden: !girl.g.visible,
      fov: camera.fov
    };
  },
  /** (for tests) the viewfinder in or out, as the button does */
  eye: on => (on ? openEye() : closeEye()),
  /** (for tests) where figure `name` stands */
  posOf: name => (f => f && [f.x, f.z])(figures.find(q => q.name === name)),
  /** (for tests) figure `name` is given `kind` as if from her hands (gifts.js): `gave`, the flower's { kind, v } */
  gift(name, kind, gave) {
    const f = figures.find(q => q.name === name);
    if (!f || !f.onGift) return false;
    if (gave) shared.gave = gave;
    f.onGift(kind);
    return true;
  },
  /** (for tests) this round's coat, and the babies in the pen: coat(n) puts her in coat n, herd(list) fills the pen */
  coat(n, herd) {
    if (herd) gear.herd = herd;
    if (n !== undefined) {
      gear.coat = n;
      wearCoat();
    }
    return { coat: gear.coat || 0, herd: gear.herd || [] };
  },
  home: () => !!homeTrip,
  rise(now = false) {
    if (!shared.island) return false;
    if (now) {
      shared.island.now();
      return true;
    }
    return !!shared.island.rise();
  }, // (now: up at once, for a test that starts on it)
  seaLife: () => ({
    boats: seaLife.boats.map(b => [+b.f.x.toFixed(1), +b.f.z.toFixed(1), b.f.g.visible, true]),
    gulls: seaLife.gulls.map(q => [+q.f.x.toFixed(1), +q.f.z.toFixed(1)]),
    whale: !!seaLife.whale
  }),
  /** riding: whether she is on it, flying, and the unicorn's state */
  ride: () => ({
    on: ride.on,
    fly: flight.on,
    alt: flight.alt,
    film: flight.intro ? +flight.intro.t.toFixed(1) : null,
    wings: gear.wings,
    feathers: [...gear.feathers],
    button: rideBtn ? !rideBtn.hidden : false
  }),
  mount: () => (ride.on ? dismount() : mount(), ride.on),
  /** (first: the first flight's film) */
  fly: first => (flight.on ? land() : takeOff(!!first), flight.on),
  flyTo(x, z) {
    if (flight.on && !flight.landing) target = { x, z };
  },
  /** (for tests) where she would come down if she asked to land above (x, z): [x, z] or null */
  landFrom(x, z) {
    const was = [girl.x, girl.z];
    [girl.x, girl.z] = [x, z];
    const p = nearestLand();
    [girl.x, girl.z] = was;
    return p;
  },
  ground: (x, z) => {
    const fl = floorAt(x, z);
    return fl ? { h: fl.h, set: fl.set.name, swim: fl.swim } : null;
  },
  storyPoints: () => STORY_POINTS.flatMap(p => p[1].map(q => q[0])),
  story: name => {
    const q = STORY_POINTS.flatMap(p => p[1]).find(q => q[0] === name);
    if (q) {
      watch.excuse(1.5, 'story point');
      watch.label = name;
      goToPoint(...q);
    }
    return !!q;
  }, // (the ?test story points, for the tests)
  hatched: () => {
    quest.stage = 'baby';
    uni.away = false;
    uni.x = girl.x - 1;
    uni.z = girl.z + 0.3;
    uni.y = heightAt(uni.x, uni.z) ?? 0;
  }, // (for tests: as if the egg had hatched here)
  hint: show => (
    show && houseHint(uni, null, 1),
    { next: nextHint(), shown: hintsShown, last: hintLast, on: hintLast ? hintBubbles[hintLast].on() : false }
  ), // (`show`: as if the cat were asked, the bubble over the baby)
  gear: o => {
    Object.assign(gear, o || {});
    if (o && ('crown' in o || 'star' in o)) wearCoat();
    delete gear.grown;
    uni.become(uniSpec());
    showCoins();
    return { ...gear };
  }, // (for tests)
  /** (for tests) a flower picked into her hand at once, from the nearest card field that has one (kind: only that kind) */
  async holdFlower(kind) {
    const f = FIELDS.filter(q => q.nearest() < Infinity && (!kind || q.kinds().includes(kind))).sort(
      (a, b) => a.nearest() - b.nearest()
    )[0];
    return f ? f.pickOne(kind) : null;
  },
  /** who is answering a gift right now (likes.js), and what she holds that can be given */
  likes: () => ({ busy: taste.state(), holds: offers.map(o => o.peek && o.peek()).find(Boolean) || null }),
  /** f (by name) is given `kind` as if she gave it: their favourite answer or their plain one (likes.js) */
  likesTry: (name, kind, gave) => {
    const f = figures.find(q => q.name === name);
    if (!f) return null;
    if (gave) shared.gave = gave;
    if (kind === 'bloem') taste.someFlower();
    if (f.onGift && f.onGift(kind)) return 'own';
    return taste.love(f, kind) ? 'love' : taste.plain(f, kind) ? 'plain' : null;
  },
  likesSheet: kind => taste.sheet(figures, kind),
  /** where animals sit on each other's backs: 'kinds' or 'pairs' (seats.js) */
  seatSheet: (mode, only) => seatSheet(sets.find(q => q.table)?.table.pets() || [], mode, only),
  onHead: name => {
    const t = sets.find(q => q.table)?.table,
      f = t?.pets().find(q => q.name === name);
    if (f) t.onHead(f);
    return !!f;
  }, // (for the tests: put an animal on her head)
  offHead: name => {
    const t = sets.find(q => q.table)?.table,
      f = t?.pets().find(q => q.name === name);
    if (f) t.offHead(f);
  },
  petNames: () => (sets.find(q => q.table)?.table.pets() || []).map(f => f.name),
  seatKinds: () => [...new Set((sets.find(q => q.table)?.table.pets() || []).map(f => taste.base(f.name)))],
  wearSheet: kind => taste.sheet(figures, kind, true),
  petFinds: () => pet.finds(),
  petGlass: () => pet.glass(),
  waterAt: (x, z) => waterAt(x, z, true),
  pet: () => pet.state(), // (for tests) what her unicorn is doing after a tap
  wears: name => (f => f && wear.wears(f))(figures.find(q => q.name === name)),
  wearHead: (name, fr = 0) => (f => f && [wear.headAt(f, fr), f.w, f.h])(figures.find(q => q.name === name)),
  /** where figure `name`'s middle is on the screen, in CSS pixels */
  /** where a figure (by name) or a point x, y, z of the world is on the screen, in CSS pixels (for a test's real tap or
   *  held finger). There were two of these, and the second hid the first */
  /** the game's clock k times as fast (1 to 3), so a test plays its walks and films in less time */
  speed: k => (testSpeed = Math.max(0.1, Math.min(3, k || 1))), // (below one: slow motion, to look at a movement picture by picture)
  /** she gets about k times as fast (1 or 2), the rest of the game at its own speed: dev mode's 2× button (devbar.js) */
  pace: k => (pace = Math.max(1, Math.min(2, k || 1))),
  /** (for tests) what a tap at that pixel would do: 'thing' when it lands on something that answers taps, else the place
   *  she would walk to ([x, z]: on a hedge or a house that is its near face, not the ground behind it), or null on the sky */
  tapPoint(cx, cy) {
    const hit = pickAt(cx, cy);
    if (hit && hit.object.userData.tap) {
      const f = hit.object.userData.fig;
      return 'thing ' + ((f && f.name) || hit.object.name || hit.object.parent?.name || hit.object.type);
    }
    {
      const n = nearTap(cx, cy),
        f = n && n.obj.children[0]?.children[0]?.userData.fig;
      if (n) return 'near ' + ((f && f.name) || n.obj.name || '?');
    }
    const p = hit ? hit.point : groundPoint(cx, cy);
    return p ? [p.x, p.z] : null;
  },
  screenOf: (a, y, z) =>
    typeof a === 'number'
      ? onScreen(a, y, z)
      : (f => f && onScreen(f.x, (f.y || 0) + f.H * 0.5, f.z))(figures.find(q => q.name === a)),
  fallen: () => fallen.map(o => ({ kind: o.kind, mode: o.mode, at: [o.x, o.z], y: o.y })),
  drop(kind) {
    const t = set.trees
      .slice()
      .sort(
        (a, b) =>
          Math.hypot(a.x + set.ox - girl.x, a.z + set.oz - girl.z) -
          Math.hypot(b.x + set.ox - girl.x, b.z + set.oz - girl.z)
      )[0];
    const p = new THREE.Vector3();
    t.g.getWorldPosition(p);
    dropFrom(kind, p, p.y + t.top, t.kind);
  },
  tree() {
    const t = set.trees
      .slice()
      .sort(
        (a, b) =>
          Math.hypot(a.x + set.ox - girl.x, a.z + set.oz - girl.z) -
          Math.hypot(b.x + set.ox - girl.x, b.z + set.oz - girl.z)
      )[0];
    const p = new THREE.Vector3();
    t.g.getWorldPosition(p);
    return [p.x, p.y + t.top, p.z, t.kind];
  },
  /** how often she had to look for a way round, and how long the last look took */
  ways() {
    return { ...pathStat };
  },
  tap(name) {
    const f = figures.find(f => f.name === name);
    const named = sets.map(q => q.names[name]).find(Boolean);
    if (f) tapFigure(f);
    else if (named) named();
    else if (name === 'tree') {
      set.trees[0].wob = 1;
    }
  },
  evening(on = true) {
    eveTarget = on ? 1 : 0;
    eve = eveTarget;
    skyIcon(!!eveTarget);
  },
  /** (for tests) rain on or off, at once (`now`) or slowly; the puddles full at once with `now` */
  rain(on = true, now = false) {
    eveTarget = 0;
    eve = now ? 0 : eve;
    rainTarget = on ? 1 : 0;
    skyIcon(false);
    if (now) rains.now(on);
    return { rain: rains.rain, wet: rains.wet, pools: rains.pools() };
  },
  rainStats: () => ({
    ...rains.stats(),
    rain: rains.rain,
    wet: rains.wet,
    rainbow: rainbowK,
    icon: ['sun', 'moon'].find(id => !document.getElementById(id).hasAttribute('hidden')),
    shower: skies.shower,
    cloud: skies.cloud
  }),
  /** (for tests) the weather: `rain` a shower now, `cloud` the little cloud now, `tap` tap it, `clear` none;
   *  `auto` true/false: showers and the cloud by themselves (off in a ?test page). `rain` takes the seconds it lasts;
   *  `screen` is where the little cloud is on the screen, for a finger */
  weather(what, on) {
    if (what === 'auto') weatherAuto(on);
    else if (what === 'rain') skies.rainNow(on);
    else if (what === 'cloud') skies.cloudNow();
    else if (what === 'tap') skies.tap();
    else if (what === 'clear') skies.clear();
    const v = skies.at().project(camera),
      r = canvas.getBoundingClientRect();
    return {
      shower: skies.shower,
      cloud: skies.cloud,
      rain: rains.rain,
      screen: [r.left + ((v.x + 1) / 2) * r.width, r.top + ((1 - v.y) / 2) * r.height]
    };
  },
  /** (for tests) where she is on the screen */
  herScreen: () => herOnScreen(),
  /** the button that gets her off what she is on, and the hand that shows where to tap (rideoff.js) */
  rideOff: () => rideOff.state(),
  /** (for tests) where a figure is */
  where(name) {
    const f = figures.find(f => f.name === name);
    return f && [f.x, f.z, f.face];
  },
  screen(name) {
    const f = figures.find(f => f.name === name);
    const v = f
      ? new THREE.Vector3(f.x, f.y + (f.lift || 0) + 0.4, f.z)
      : new THREE.Vector3(...sets.map(q => q.spots[name]).find(Boolean));
    v.project(camera);
    const r = canvas.getBoundingClientRect();
    return [r.left + ((v.x + 1) / 2) * r.width, r.top + ((1 - v.y) / 2) * r.height];
  },
  frame() {
    return girl.frame;
  },
  still(on = true) {
    still = on;
    if (on) tick = 0;
  },
  stats() {
    return {
      set: set.name,
      sets: sets.map(q => q.name),
      dozing: sets.filter(q => q.dozing).map(q => q.name),
      awake: sets.filter(q => q.root.matrixWorldAutoUpdate).map(q => q.name),
      pieces: (n => (scene.traverse(() => n++), n))(0),
      load: world.ms,
      px: innerWidth * innerHeight * DPR * DPR,
      fps: stat.fps,
      worst: stat.worst,
      her: stat.her,
      calls: stat.calls,
      tris: stat.tris,
      dpr: DPR,
      budget,
      shadows: SHADOWS,
      dof: DOF,
      post: POST,
      bake: BAKE,
      baked
    };
  },
  /** dress her: __p.wear(['kroon', 'ketting', 'jurkregenboog', 'vleugels', 'ballon']); pose her: __p.pose('sit' | 'hold' | 'up' | null); __p.sleep(true) shuts her eyes */
  wear(ids) {
    girl.redress(wearOf(ids || []));
    return girl.wear;
  },
  /** her look (the mirror): __p.look({ body: 'jongen', style: 'krul', hair: 'zwart', skin: 'bruin', bril: true }); __p.look() reads it */
  look(l) {
    if (l) looks.set(l);
    return looks.of();
  },
  pose(name) {
    girl.poseName = name || null;
  },
  sleep(on = true) {
    girl.asleep = on;
  },
  face(view) {
    girl.view = view;
  },
  doll() {
    return {
      who: girl.kid,
      wear: girl.wear,
      pose: girl.poseOf(girl.frame),
      eyes: girl.eyes,
      mood: girl.mood ?? null,
      warm: waiting(true),
      later: waiting(false),
      balloon: balloon.g.visible ? balloon.pos.toArray() : null,
      hand: girl.point(kidPoints(girl.kid, girl.view, girl.poseOf(girl.frame), girl.frame).hand).toArray(),
      y: girl.y
    };
  },
  view(name = 'girl') {
    return figures.find(f => f.name === name).view;
  },
  uniOk() {
    return heightAt(uni.x, uni.z) !== null;
  },
  hop(name) {
    return figures.find(f => f.name === name).hop;
  },
  info() {
    return {
      set: set.name,
      shot: shot && shot.name,
      playing: !!playing,
      lift: girl.lift || 0,
      pose: girl.poseName,
      girl: [girl.x, girl.z, girl.y],
      hop: girl.hop || 0,
      swimY: girl.swimY || 0,
      uni: [uni.x, uni.z],
      egg: [eggF.x, eggF.y || 0, eggF.z],
      eggLeap: eggF.leap
        ? { t: +eggF.leap.t.toFixed(2), run: +eggF.leap.run.toFixed(2), from: !!eggF.leap.from }
        : null,
      eve,
      h: heightAt(girl.x, girl.z, girl),
      ...Object.assign({}, ...sets.map(q => (q.info ? q.info() : {})))
    };
  },
  /** throw away what exists and build the set called `name` with its neighbours; gives how long that took */
  load(name) {
    watch.excuse(1.5, 'load');
    loadWorld(name);
    return world.ms;
  },
  /** the continuity watchdog (watch.js): what it wrote down; 'take' with the pictures, and afresh; 'label' names
   *  what is being watched; 'excuse' lets the next `arg` seconds off (a test moving things by hand) */
  watch(cmd, arg) {
    if (!watch.on) return { on: false };
    if (cmd === 'label') return ((watch.label = arg), true);
    if (cmd === 'excuse') return (watch.excuse(arg ?? 1.2, 'test'), true);
    // (for the watchdog's own test: a camera cut in plain view, as a careless scene would make it)
    if (cmd === 'cut') return ((camCut = true), true);
    if (cmd === 'cost') return watch.cost || null;
    return watch.report(cmd === 'take');
  },
  /** (for tuning a camera while looking at it) change a shot of the sets now loaded, by name, and look again at once */
  tuneShot(name, o) {
    const q = sets.flatMap(s => s.shots).filter(s => s.name === name);
    q.forEach(s => Object.assign(s, o));
    camCut = true;
    return q.length;
  },
  dbg: {
    /** (for tests) what is there of nearby.js, and the swap to another part at once, without the clouds */
    nearby: () => ({ on: nearby.on, part: nearby.part, swap: nearby.swap, swaps: nearby.swaps, ms: nearby.ms, guests: nearby.guests }),
    swapTo: to => swapTo(to, true),
    /** writes her game down now, and says what it wrote */
    save: () => (writeSave(), JSON.parse(store.get(slotKey(saveSlot)))),
    shared: () => shared,
    /** (for tests/near-*.mjs) onto her unicorn and up; and on to a spot in the air */
    up: () => {
      if (!ride.on) mount();
      takeOff();
      return [ride.on, flight.on];
    },
    flyOn: (x, z) => (target = { x, z }),
    portrait: name => farPortrait(name),
    /** the glued sheets on the chip: [how many, MB], after letting go what was not seen for so many frames */
    sheets: (most, unseen) => {
      if (most !== undefined) letSheetsGo(most, unseen);
      return [SHEETS.all.size, Math.round(SHEETS.bytes / 1e5) / 10];
    },
    noRoom: on => (noRoom = on),
    heightAt: (x, z) => heightAt(x, z),
    get set() {
      return set;
    },
    girl: () => girl,
    sets: () => sets,
    /** how high her feet are flying over (x, z) (for tests/tools/tall-things.mjs) */
    flyAt: (x, z) => Math.max((heightAt(x, z) ?? 0) + ALT, peaks.over(x, z)),
    /** (for tests/t-doors.mjs) a door of set `name`: where she steps into it, which way, and how wide it is to a finger */
    doorOf: (name, door) => {
      const d = sets.find(q => q.name === name)?.doors.find(q => q.name === door);
      return d && { edge: doorEdge(d)[0], dir: d.dir, stand: d.stand, byTap: d.byTap, h: heightAt(...d.stand) ?? 0 };
    },
    /** (for tests/t-doors.mjs) every named thing of set `name`, tapped from the nearest place to it: where her walk ends short of
     *  where the thing needs her, so that she gets there and nothing happens */
    shortWalks(name) {
      const s = sets.find(q => q.name === name),
        out = [];
      let n = 0;
      const trees = new Set(s.trees.map(t => t.g));
      for (const spot of [...s.tapSpots]) {
        if (trees.has(spot.obj)) continue;
        const fn = spot.fn,
          k = Object.keys(s.names).find(q => s.names[q] === fn) || spot.obj.children[0]?.children[0]?.userData.fig?.name || '?';
        let v = null;
        try {
          v = spotAt(spot);
        } catch (e) {}
        if (!v) continue;
        const from = Object.values(s.places)
          .filter(p => heightAt(p[0], p[1]) !== null)
          .map(p => [Math.hypot(p[0] - v.x, p[1] - v.z), p])
          .filter(([d]) => d > 1 && d < 18)
          .sort((a, b) => a[0] - b[0])
          .slice(0, 2);
        for (const [d, p] of from) {
          if (playing) stopPlay();
          girl.x = p[0];
          girl.z = p[1];
          girl.y = heightAt(p[0], p[1]);
          target = null;
          try {
            fn();
          } catch (e) {}
          n++;
          let t = target;
          target = null;
          if (playing) stopPlay();
          // (a far one: she looks again from where that ended)
          for (let i = 0; i < 6 && t?.then && t.gx !== undefined; i++) {
            if (Math.hypot(t.x - t.gx, t.z - t.gz) < 0.3 || Math.hypot(t.x - girl.x, t.z - girl.z) < 0.3) break;
            girl.x = t.x;
            girl.z = t.z;
            girl.y = heightAt(t.x, t.z) ?? girl.y;
            t = goTo(t.gx, t.gz, { then: t.then, near: t.near });
          }
          if (!t?.then || t.gx === undefined) continue;
          const short = Math.hypot(t.x - t.gx, t.z - t.gz),
            near = Math.max(0.3, t.near || 0);
          if (short > near)
            out.push([k, +(v.x).toFixed(1), +(v.z).toFixed(1), 'from', ...p.map(q => +q.toFixed(1)), 'to', +t.gx.toFixed(1), +t.gz.toFixed(1), 'short', +short.toFixed(2), 'near', near]);
        }
      }
      return { n, out };
    },
    floorAt: (x, z, who) => floorAt(x, z, who),
    /** (for tests/t-paper-solid.mjs) work out at once what is drawn everywhere, `tell`ing whose each cell is; on or off */
    footing(tell, only) {
      const t0 = performance.now(),
        some = sets.filter(s => !only || only.includes(s.name));
      footTell = tell || null;
      for (const s of some) footing.forget(s);
      const each = {};
      for (const s of some) {
        const t = performance.now();
        footing.step([], s, 1e9);
        footing.settle(s, 0, 0, [], true);
        const g = footing.cells(s);
        each[s.name] = [Math.round(performance.now() - t), g.cells.size, g.live.length, g.moving.size];
      }
      footTell = null;
      return { ms: Math.round(performance.now() - t0), each };
    },
    footCells: s => footing.cells(s),
    /** what the grids cost, a set: [longest single piece, all of it, one round of settling at its start], in ms */
    footTime() {
      const out = {};
      for (const s of sets) {
        footing.forget(s);
        let most = 0,
          all = 0,
          n = 0,
          at = 0;
        for (let ready = false; !ready;) {
          const t = performance.now();
          ready = footing.step([], s, 0);
          const d = performance.now() - t;
          n++;
          if (d > most) [most, at] = [d, n];
          all += d;
        }
        for (let i = 0; i < 12; i++) footing.settle(s, s.start[0], s.start[1], []);
        const t = performance.now();
        for (let i = 0; i < 20; i++) footing.settle(s, s.start[0], s.start[1], []);
        out[s.name] = [most, all, (performance.now() - t) / 20, at, n].map(v => Math.round(v * 10) / 10);
      }
      return out;
    },
    footOn: on => (footOn = on),
    roundOn: on => (roundOn = on),
    letOut: () => letOut,
    /** from (ax, az), on a floor at h, over to (x, z): free, and nothing drawn in between */
    step: (ax, az, x, z, h) => free(x, z, h) && past(ax, az, x, z, h, girl),
    /** how much of her is in something drawn, where she stands now */
    herIn: () => inDrawn(girl.x, girl.z, heightAt(girl.x, girl.z) ?? 0, girl),
    riding: on => (ride.on = on),
    scene,
    renderer,
    figures,
    camera,
    sfx,
    heightAt: (x, z) => heightAt(x, z),
    banked: (x, z, h, r) => banked(x, z, h, r),
    /** (for tests) is (x, z) clear of solids and walls, and ground no more than a step from height h */
    free: (x, z, h) => free(x, z, h),
    /** (for tests) the way she would take to (x, z) from where she stands, and the point of the set's ways it goes by */
    way: (x, z) => ({ way: wayTo(x, z), via: routeVia(x, z, girl), clear: clearWay(girl.x, girl.z, x, z, girl) }),
    /** (for tests) the same, on dry ground only: not the pond's water, not the sea (hers to swim) */
    dryFree: (x, z, h) => free(x, z, h, girl) && !floorAt(x, z, girl)?.swim,
    /** (for tests) every spot she can walk or swim to from (x, z), in steps of `step`: how many on each set's dry
     *  floors, and how many in the open sea */
    reachFrom(x, z, step = 0.4, max = 400000) {
      const key = (i, j) => i * 100003 + j,
        seen = new Set([key(0, 0)]),
        q = [[0, 0, heightAt(x, z, girl)]],
        out = {};
      for (let n = 0; n < q.length && n < max; n++) {
        const [i, j, h] = q[n],
          fl = floorAt(x + i * step, z + j * step, girl);
        const k = fl ? fl.set.name + (fl.sea ? ':sea' : fl.swim ? ':water' : '') : '?';
        out[k] = (out[k] || 0) + 1;
        for (const [a, b] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1]
        ]) {
          const kk = key(i + a, j + b);
          if (seen.has(kk)) continue;
          const px = x + (i + a) * step,
            pz = z + (j + b) * step;
          if (!free(px, pz, h, girl)) continue;
          seen.add(kk);
          q.push([i + a, j + b, heightAt(px, pz, girl)]);
        }
      }
      return out;
    },
    topAt: (x, z) => topAt(x, z, heightAt(x, z) ?? 0),
    /** (for tests: t-paper-holding.mjs) where her fist is (`hand`), or her two hands together (`hold`); what a finger there
     *  finds; the fallen things themselves */
    /** (for tests) her hand as it is drawn; and something fallen, lying at (x, z) */
    drawnHand: () => girl.point(kidPoints(girl.kid, girl.view, girl.poseOf(girl.frame), girl.frame).hand),
    drop: (kind, x, z) => {
      dropFrom(kind, { x, z }, (heightAt(x, z) ?? 0) + 0.3);
      const o = fallen[fallen.length - 1];
      o.x = x;
      o.z = z;
      return o;
    },
    handOf: (which = 'hold') => girl.point(kidPoints(girl.kid, girl.view, girl.poseOf(girl.frame), girl.frame)[which]),
    pickAt: (x, y) => {
      const h = pickAt(x, y);
      return h && { card: h.card, fig: h.object.userData.fig, inHand: !!h.object.userData.inHand };
    },
    fallen,
    /** (for tests) has she something in her hands; and put it down */
    holding: () => !!inHand,
    letGo: () => {
      const d = inHand?.drop;
      inHand = null;
      if (d) d();
    }
  },
  /** what exists right now: to see that a set thrown away is really gone */
  count() {
    const all = k => sets.reduce((n, q) => n + q[k].length, 0);
    return {
      set: set.name,
      ms: world.ms,
      geometries: renderer.info.memory.geometries,
      textures: renderer.info.memory.textures,
      programs: renderer.info.programs.length,
      newest: Math.max(...renderer.info.programs.map(p => p.id)),
      calls: stat.calls,
      taps: all('taps'),
      solids: all('solids'),
      trees: all('trees'),
      ground: all('ground'),
      figures: figures.length,
      things: scene.children.length
    };
  },
  /** which of the set's named places she can walk to from where she starts: a flood over the floor in small steps, by the same rule as her walk */
  /** `trace`: a spot, and the answer tells the way there from the start (where a leak is) */
  reach(step = 0.15, extra = [], trace = null) {
    const key = (i, j) => i * 10000 + j,
      seen = new Map(),
      came = new Map(),
      [sx, sz] = set.start,
      todo = [[0, 0]],
      doors = sets.flatMap(q => q.doors);
    seen.set(key(5000, 5000), heightAt(sx, sz));
    for (let n = 0; n < todo.length; n++) {
      const [i, j] = todo[n],
        h = seen.get(key(i + 5000, j + 5000));
      {
        const x = sx + i * step,
          z = sz + j * step,
          d = doors.find(q => inZone(q, x, z)),
          twin = d && doors.find(q => q.name === d.name && q !== d); // a door is a way on
        if (twin) {
          const ti = Math.round((twin.stand[0] - sx) / step),
            tj = Math.round((twin.stand[1] - sz) / step),
            tk = key(ti + 5000, tj + 5000);
          if (!seen.has(tk)) {
            seen.set(tk, heightAt(twin.stand[0], twin.stand[1]));
            if (trace) came.set(tk, key(i + 5000, j + 5000));
            todo.push([ti, tj]);
          }
        }
      }
      for (const [di, dj] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1]
      ]) {
        const k = key(i + di + 5000, j + dj + 5000);
        if (seen.has(k)) continue;
        const x = sx + (i + di) * step,
          z = sz + (j + dj) * step;
        if (Math.abs(i + di) > 2400 || Math.abs(j + dj) > 2400 || !free(x, z, h)) continue;
        seen.set(k, heightAt(x, z));
        if (trace) came.set(k, key(i + 5000, j + 5000));
        todo.push([i + di, j + dj]);
      }
    }
    const at = ([x, z]) => {
      for (let di = -2; di <= 2; di++)
        for (let dj = -2; dj <= 2; dj++)
          if (seen.has(key(Math.round((x - sx) / step) + di + 5000, Math.round((z - sz) / step) + dj + 5000)))
            return true;
      return false;
    };
    let way = null;
    if (trace) {
      let k = key(Math.round((trace[0] - sx) / step) + 5000, Math.round((trace[1] - sz) / step) + 5000);
      for (way = []; k !== undefined && seen.has(k); k = came.get(k))
        way.unshift([sx + (Math.floor(k / 10000) - 5000) * step, sz + ((k % 10000) - 5000) * step, seen.get(k)]);
    }
    return {
      cells: seen.size,
      way,
      extra: extra.map(at),
      places: Object.fromEntries(
        sets.flatMap(q => Object.entries(q.places).map(([n, p]) => [(q === set ? '' : q.name + ' ') + n, at(p)]))
      )
    };
  },
  /** open every gate of the world */
  open: () => {
    openGates();
    gear.snorkel = gear.oars = gear.potion = true;
    for (const s of sets) for (const q of Object.values(s.toys || {})) if (q.mend) q.mend();
  }, // (and gaps are planked over: the walk-everywhere check walks)
  /** every door of the world, and whether one would take her now */
  doors: () => ({
    list: sets.flatMap(q => q.doors.map(d => [q.name, d.name, d.zone.map(v => +v.toFixed(2)), !!d.any])),
    armed: doorArmed,
    through: !!through,
    here: (sets.flatMap(q => q.doors).find(d => inZone(d, girl.x, girl.z)) || {}).name || null,
    playing: !!playing
  }),
  /** where the story stands; who she is; swap the sisters (as the button does) */
  quest: o => Object.assign(quest, o || {}),
  who: () => ({ girl: girl.kid, zus: zus.kid, uni: !uni.away, egg: [eggF.x, eggF.z] }),
  swap: () => swapSisters(),
  /** her tools: ask, or set some ({ snorkel: true }) */
  /** for tests: treat her as standing on the set called `name` wherever she is (null: as usual again) */
  pin(name) {
    pinned = !!name;
    if (name) standOn(sets.find(q => q.name === name));
  },
  /** the named places of the set she stands on, or of the set called `name` */
  /** (for tests) a set by its name */
  setOf: name => sets.find(q => q.name === name),
  places(name) {
    return (sets.find(q => q.name === name) || set).places;
  },
  names: () => sets.map(q => [q.name, Object.keys(q.names)]),
  /** (for tests) the solids of the set called `name`, in the world's measure */
  solids: name => sets.find(q => q.name === name).solids.map(({ x, z, r }) => ({ x, z, r })),
  /** steer the toy she is on (the boat) towards a place in the world, as a tap on the water does */
  sail(x, z) {
    steerTo = [x, z];
  },
  /** does a finger at this spot on the screen land on something that answers a tap (without the finger's-width margin)? */
  direct(x, y) {
    const h = pickAt(x, y);
    return !!(h && h.object.userData.tap);
  },
  /** whose tap a finger at this spot would get through the margin alone: a figure's name, 'thing', or null */
  near(x, y) {
    const s = nearTap(x, y);
    return s ? s.obj.children[0]?.children[0]?.userData.fig?.name || 'thing' : null;
  },
  /** the set's shots: which is on, how often it changed, and how tall she is in each on this screen (in points) */
  shots() {
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)),
      top = (1 - kidPoints(girl.kid, 'front').top[1] / girl.h) * girl.H;
    return {
      on: shot.name,
      changes: shotChanges,
      yaw: camYaw,
      list: [...sets.flatMap(q => q.shots.filter(s => s.zone)), set.shots[set.shots.length - 1]].map(s => {
        const d = clamp((portrait ? s.tall : s.span) / 2 / (tan * camera.aspect), 8, 60),
          rise = portrait ? s.riseTall : s.rise;
        return {
          name: s.name,
          play: s.play,
          zone: s.zone || null,
          her: (top / (2 * d * Math.hypot(1, rise) * tan)) * innerHeight
        };
      })
    };
  },
  /** a place in the world as a spot on the screen */
  point(x, y, z) {
    const v = new THREE.Vector3(x, y, z).project(camera),
      r = canvas.getBoundingClientRect();
    return [r.left + ((v.x + 1) / 2) * r.width, r.top + ((1 - v.y) / 2) * r.height];
  },
  /** how spread out the sets are (lands.js), and how loud the water is right now (0 to 1) */
  spread: SPREAD,
  water() {
    return wash ? wash.near : null;
  },
  wind(now) {
    if (now) gust.next = 0;
    return { n: gust.n, on: gust.t >= 0, x: gust.x, z: gust.z };
  },
  /** where the camera looks and stands */
  cam() {
    return { look: camLook.toArray(), pos: camPos.toArray(), fov: camera.fov };
  },
  /** what she is playing on (a toy's own state), or null */
  toy(name) {
    const q = sets.map(s => s.toys && s.toys[name]).find(Boolean);
    return q ? { ...q.state(), on: playing === q.toy } : null;
  },
  toyDo(name, what, ...args) {
    const q = sets.map(s => s.toys && s.toys[name]).find(Boolean);
    if (q && typeof q[what] === 'function') {
      q[what](...args);
      return true;
    }
    return false;
  }, // (a toy's own test hook: the tower's view)
  /** (for tests) call a toy's own helper: __p.call('zaal', 'solve') */
  clock: () => time,
  /** (for tests) which toy plays now: its look and shot, to tell which */
  playing: () =>
    playing
      ? {
          look: playing.look || null,
          shot: playing.shot ? Object.keys(playing.shot) : null,
          keys: Object.keys(playing).slice(0, 12)
        }
      : null,
  call(name, fn, ...args) {
    const q = sets.map(s => s.toys && s.toys[name]).find(Boolean);
    return q && q[fn] ? (q[fn](...args) ?? true) : null;
  },
  /** can she walk from where she starts to this spot? */
  canReach(x, z) {
    const r = this.reach(0.15, [[x, z]]);
    return r.extra[0];
  },
  /** hold keys down as a child would ('a', 'd', 'w', 's'), or none */
  keys(list = []) {
    keys.clear();
    for (const k of list) keys.add(k);
  },
  /** follow her for a while: how far she went on the screen's left-right and up-down, and the smallest step along `want` ([right, down]) in any frame: under zero means she turned back */
  track(want) {
    tracking = want ? { want, min: 1e9, sx: 0, sz: 0, x: girl.x, z: girl.z, n: 0, slow: 0, last: 0 } : null;
  },
  tracked() {
    return (
      tracking && {
        min: tracking.min === 1e9 ? 0 : tracking.min,
        sx: tracking.sx,
        sz: tracking.sz,
        n: tracking.n,
        slow: tracking.slow
      }
    );
  } // slow: the longest single frame, in ms
};
