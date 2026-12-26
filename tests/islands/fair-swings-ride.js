// The ride itself on a sheet, with the girls and the unicorn in it: see fair-swings.js here.
import { THREE, LATER } from '../../game/kit.js';
import { theSwings, M } from '../../game/fair-swings-ride.js';
import { standCard } from '../../game/cardfield.js';
import { drawKid, kidPoints } from '../../game/kids.js';
import { FIGS } from '../../game/figures.js';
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
  add({ side: { ...FIGS.baby, seat: [FIGS.baby.w * 0.46, FIGS.baby.h * 0.74], draw: g => FIGS.baby.draw(g, 0) } }, 7);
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
      for (const m of mine) {
        const c = ride.chairs[m.chair],
          s = Math.sin(c.a),
          kk = Math.cos(c.a),
          v = m.cards.length < 2 || Math.abs(kk) > 0.6 ? 'side' : s > 0 ? 'back' : 'front';
        for (const [n, o] of m.cards) o.visible = n === v;
        m.g.position.copy(c.sit).addScaledVector(c.up, 0.02);
        m.g.rotation.z = Math.asin(-c.up.x);
        m.g.scale.x = kk < 0 ? -1 : 1;
      }
      r.render(scene, cam);
    });
  draw();
  while (LATER.length) await new Promise(ok => setTimeout(ok, 50)), LATER.splice(0).forEach(f => typeof f === 'function' && f());
  draw();
  window.ready = true;
}
