// The theatre and its play without the game: scene `n` at the moments `at`, on one sheet (tests/t-fair-theatre-sheet.mjs).
import { THREE, LATER } from '../../game/kit.js';
import { thePlay } from '../../game/fair-theatre-play.js';
import { theFront, FLOOR } from '../../game/fair-theatre-front.js';
const q = new URLSearchParams(location.search),
  n = +(q.get('n') || 0),
  at = (q.get('at') || '0,1,2,3').split(',').map(Number),
  COLS = +(q.get('cols') || 3),
  W = 1500 / COLS,
  H = W * 0.62,
  rows = Math.ceil(at.length / COLS);
const r = new THREE.WebGLRenderer({ antialias: true });
r.setSize(1500, H * rows);
document.body.append(r.domElement);
r.shadowMap.enabled = true;
r.setScissorTest(true);
const scene = new THREE.Scene();
scene.background = new THREE.Color('#7fa77d');
scene.add(new THREE.HemisphereLight('#fff6e6', '#b9a58f', 1.9));
const sun = new THREE.DirectionalLight('#fff0d8', 1.9);
sun.position.set(-4, 9, 10);
sun.castShadow = true;
Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 });
sun.shadow.mapSize.set(2048, 2048);
scene.add(sun);
const play = thePlay(),
  front = theFront();
play.root.position.y = FLOOR;
front.root.add(play.root);
scene.add(front.root);
const cam = new THREE.PerspectiveCamera(17, W / H, 0.1, 100);
const near = q.has('near');
cam.position.set(0, near ? 5 : 6.4, near ? 17 : 23);
cam.lookAt(0, near ? 2.3 : 2.9, 0);
window.count = play.scenes.length;
const draw = () =>
  at.forEach((t, i) => {
    const x = (i % COLS) * W,
      y = H * (rows - 1 - Math.floor(i / COLS));
    r.setViewport(x, y, W, H);
    r.setScissor(x, y, W, H);
    // (from the beginning, in small steps, as the game does it)
    play.pose(n, 0);
    for (let u = 0; u < t; u += 0.05) play.pose(n, u);
    play.pose(n, t);
    r.render(scene, cam);
  });
draw();
while (LATER.length) await new Promise(ok => setTimeout(ok, 50)), LATER.splice(0).forEach(f => typeof f === 'function' && f());
draw();
window.ready = true;
