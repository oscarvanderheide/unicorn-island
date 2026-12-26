// The ride itself on a sheet, with the girls and the unicorn in it: see fair-swings.js here.
import { THREE, LATER } from '../../game/kit.js';
import { theSwings, M } from '../../game/fair-swings-ride.js';
import { standCard } from '../../game/cardfield.js';
import { drawKid, kidPoints } from '../../game/kids.js';
import { FIGS, babyPose } from '../../game/figures.js';
export default async function (q) {
  const ks = (q.get('k') || '0,.3,.6,1').split(',').map(Number),
    near = q.has('near'),
    W = 750,
    H = 470,
    rows = Math.ceil(ks.length / 2),
    r = new THREE.WebGLRenderer({ antialias: true });
  r.setSize(1500, H * rows);
  document.body.append(r.domElement);
  r.shadowMap.enabled = true;
  r.setScissorTest(true);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#8fb9c9');
  scene.add(new THREE.HemisphereLight('#fff6e6', '#b9a58f', 1.9));
  const sun = new THREE.DirectionalLight('#fff0d8', 1.9);
  sun.position.set(-5, 10, 8);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 });
  sun.shadow.mapSize.set(2048, 2048);
  scene.add(sun);
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(60, 30).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#7fa77d' }));
  lawn.receiveShadow = true;
  scene.add(lawn);
  const ride = theSwings();
  scene.add(ride.root, ride.crew);
  const kid = who =>
    Object.fromEntries(
      ['side', 'front', 'back'].map(view => [view, { ...FIGS[who], seat: kidPoints(who, 'side', 'sit').seat, draw: g => drawKid(g, who, { view, pose: 'sit' }) }])
    );
  const cam = new THREE.PerspectiveCamera(20, W / H, 0.1, 100);
  const mine = [];
  const add = (specs, chair) => {
    const g = new THREE.Group(),
      cards = Object.entries(specs).map(([v, D]) => {
        const k = D.size / D.h,
          m = standCard(D, D.size, 2);
        m.position.set(-(D.seat[0] - D.w / 2) * k, -(D.h - D.seat[1]) * k, 0);
        g.add(m);
        return [v, m];
      });
    ride.root.add(g);
    mine.push({ g, cards, chair });
  };
  add(kid('fenna'), 0);
  add(kid('anna'), 1);
  const baby = pose => ({ ...FIGS.baby, seat: [84, 183], draw: g => FIGS.baby.draw(g, babyPose(pose)) });
  add({ side: baby('swing'), side2: baby('swing2') }, 7);
  const sitting = (yaw, out) => {
    for (const m of mine) {
      const p = ride.sitter(ride.chairs[m.chair], yaw),
        uni = m.cards.length < 3,
        v = uni ? (out > 0.7 ? 'side2' : 'side') : p.view;
      for (const [n, o] of m.cards) o.visible = n === v;
      m.g.position.copy(uni ? ride.chairs[m.chair].sit : p.at);
      m.g.rotation.set(0, yaw, p.lean, 'YXZ');
      m.g.scale.x = p.view === 'side' || uni ? p.face : 1;
    }
  };
  // everybody close up, all the way round (?seats=<how far the chairs are out>)
  if (q.has('seats')) {
    const out = +q.get('seats'),
      who = [7, 0, 1, 3, 5, 6],
      [w, h] = [250, 235];
    r.setSize(1500, h * who.length);
    cam.aspect = w / h;
    cam.fov = 5.2;
    cam.updateProjectionMatrix();
    ride.still.visible = false;
    const all = () =>
      who.forEach((n, row) => {
        for (let i = 0; i < 6; i++) {
          r.setViewport(i * w, h * (who.length - 1 - row), w, h);
          r.setScissor(i * w, h * (who.length - 1 - row), w, h);
          ride.pose({ turn: (i / 6) * Math.PI * 2 + 0.25 - (n / 8) * Math.PI * 2, out, rise: 0.2, t: 0 });
          sitting(0, out);
          ride.chairs.forEach((c, j) => (c.g.visible = j === n));
          for (const m of mine) m.g.visible = m.chair === n;
          for (const m of ride.riders) m.g.visible = m.chair === n;
          ride.tent.visible = false;
          const { x, y, z } = ride.chairs[n].sit;
          cam.position.set(x, y + 3, z + 24);
          cam.lookAt(x, y + 0.25, z);
          r.render(scene, cam);
        }
      });
    all();
    while (LATER.length) await new Promise(ok => setTimeout(ok, 50)), LATER.splice(0).forEach(f => typeof f === 'function' && f());
    all();
    window.ready = true;
    return;
  }
  const draw = () =>
    ks.forEach((k, i) => {
      const x = (i % 2) * W,
        y = H * (rows - 1 - Math.floor(i / 2));
      r.setViewport(x, y, W, H);
      r.setScissor(x, y, W, H);
      cam.position.set(0, near ? 3.6 : 8.6, near ? 20 : 24);
      cam.lookAt(0, near ? 2.9 : 2.4, 0);
      const w = k * 2.25,
        turn = +(q.get('turn') || 0.2) + i * 0.5,
        out = Math.atan(w * w * 0.5);
      ride.pose({ turn, out, rise: k, tilt: k * 0.13, round: 0.6 + i, t: i * 0.3 });
      sitting(0, out);
      r.render(scene, cam);
    });
  draw();
  while (LATER.length) await new Promise(ok => setTimeout(ok, 50)), LATER.splice(0).forEach(f => typeof f === 'function' && f());
  draw();
  window.ready = true;
}
