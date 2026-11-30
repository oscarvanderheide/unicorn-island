// Inside the fortune-teller cat's hut (fortune.js): a small dim room of deep purple card with golden stars on the walls,
// a round window with the moon in it, a shelf of little bottles, two candles. In the middle a round table under a rose
// cloth with the crystal ball on it, and the cat behind it.
//   the cat, the ball, the table   a tap: she comes to the table; the cat lifts her paws, the ball glows and sparkles, and
//                                  what is next in the story comes up out of it in a bubble; then the cat purrs
//   out                            walking down off the front of the room, over the mat
import { THREE, paper, slab, blob, card, whiteEdge } from './kit.js';
import { roomShell, roomShot } from './rooms.js';
import { KAT } from './fortune.js';

const W = 4.6, D = 3.2, H = 2.7;
const starPts = (r, n = 5) => [...Array(n * 2)].map((_, i) => { const a = Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r * .45 : r; return [Math.cos(a) * q, Math.sin(a) * q]; });

export default {
  name: 'kat',
  build(S) {
    const { girl, sfx } = S, root = S.root;
    const { put, box, P } = roomShell(S, { W, D, H, floor: '#6a5a8c', boards: '#5b4c7c', wall: '#4d3f78', side: '#43366a', dark: '#2a2236', skirt: '#8e78c8', windows: [[1.45, 1.7, .8, .8]], sky: '#2c3a66', frame: '#f2c65c', door: 'kat', mat: '#c0577a',
      arrive: () => { girl.lift = 0; girl.poseName = null; } });
    // golden stars on the back wall, and the moon in the window
    for (const [x, y, r] of [[-1.9, 2.2, .1], [-1.3, 1.6, .07], [-.6, 2.3, .09], [.3, 2.05, .06], [-1.7, 1.1, .06], [2.0, 2.35, .07], [.8, 2.4, .05]]) put(card(starPts(r), .02, P('#f2c65c')), x, y, -D / 2 + .06);
    { const m = new THREE.Mesh(new THREE.CircleGeometry(.2, 18), new THREE.MeshStandardMaterial({ color: '#fbf0c8', emissive: '#fbe6a0', emissiveIntensity: .6 })); put(m, 1.55, 1.78, -D / 2 - .1); }
    // a shelf of little bottles on the left
    put(box(1.2, .05, .26, '#8d6a48'), -1.55, 1.3, -D / 2 + .16);
    ['#9ed9cf', '#f4a6c4', '#bba6ea', '#f2c65c', '#9fd8a0'].forEach((c, i) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(.06, .08, .2 + (i % 2) * .08, 8), P(c)); put(b, -2.0 + i * .22, 1.42 + (i % 2) * .04, -D / 2 + .16); const k = new THREE.Mesh(new THREE.SphereGeometry(.04, 6, 4), P('#c79a66')); put(k, -2.0 + i * .22, 1.55 + (i % 2) * .08, -D / 2 + .16); });
    // the round table under its cloth, the crystal ball on a little golden stand, two candles
    const TZ = -.35, table = new THREE.Group(); table.position.set(0, 0, TZ); root.add(table);
    { const cloth = new THREE.Mesh(new THREE.CylinderGeometry(.66, .78, .56, 18, 1, true), paper('#c0577a', { side: THREE.DoubleSide })); cloth.position.y = .28; cloth.castShadow = cloth.receiveShadow = true; table.add(cloth);
      const top = new THREE.Mesh(new THREE.CircleGeometry(.66, 18), P('#d86b8e')); top.rotation.x = -Math.PI / 2; top.position.y = .565; table.add(top);
      for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, s = card(starPts(.05), .01, P('#f2c65c')); s.position.set(Math.sin(a) * .73, .2 + (i % 2) * .16, Math.cos(a) * .73); s.rotation.y = a; table.add(s); }
      const stand = new THREE.Mesh(new THREE.CylinderGeometry(.1, .14, .08, 12), P('#e2b04a')); stand.position.set(-.2, .61, 0); table.add(stand);
      for (const [sx, sz] of [[.47, .12], [.18, -.42]]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, .2, 8), P('#fbf5ea')); c.position.set(sx, .67, sz); table.add(c);
        const fl = new THREE.Mesh(new THREE.SphereGeometry(.035, 8, 6), new THREE.MeshStandardMaterial({ color: '#ffd27a', emissive: '#ffb84d', emissiveIntensity: 1.4 })); fl.scale.y = 1.6; fl.position.set(sx, .82, sz); fl.userData.live = true; table.add(fl); } }
    const ballMat = new THREE.MeshStandardMaterial({ color: '#cfe8f4', transparent: true, opacity: .78, roughness: .08, emissive: '#9fd8f0', emissiveIntensity: .25 });
    const ball = new THREE.Mesh(new THREE.SphereGeometry(.24, 20, 14), ballMat); ball.position.set(-.2, .88, TZ); ball.userData.live = true; ball.castShadow = true; root.add(ball);
    const shine = new THREE.Mesh(new THREE.CircleGeometry(.05, 10), new THREE.MeshBasicMaterial({ color: '#ffffff' })); shine.position.set(-.28, .96, TZ + .22); shine.userData.live = true; root.add(shine);
    S.solid({ x: 0, z: TZ, r: .8 });
    // the cat, behind the table
    // the cat a little right of the ball: the bubble rises out of it on the left
    const cat = S.figure('waarzegster', KAT); [cat.x, cat.z] = S.at([.35, TZ - .75]); cat.floatY = cat.y = .32; cat.face = 1;   // (on a high stool, so her face shows over the ball)
    { const st = new THREE.Mesh(new THREE.CylinderGeometry(.24, .26, .32, 12), P('#8d6a48')); st.castShadow = true; put(st, .35, .16, TZ - .75); }
    S.wall(0, -D / 2 + .3, W / 2, .3);
    // a round rug, and a lamp low and warm
    root.add(slab(blob(0, .55, 1.3, .55, 931, 36, .04), .018, .018, P('#8e78c8'), whiteEdge));
    const light = S.lamp(0, '#ffcf9a', 6, 1.4); light.position.set(0, 2.2, .3);

    let mode = null, t = 0, asked = 0, last = null, purrs = 0;
    const [fx, fz] = S.at([1.0, TZ + .9]);   // (she stands beside the table, not in front of the ball)
    const ask = () => { if (S.playing() || mode) return; S.walkThen(fx, fz, () => { if (mode) return; girl.view = 'back'; mode = 'magic'; t = 0; asked++; sfx.chime(); }, .6); };
    cat.onTap = ask; S.tap(table, ask, 'waarzegtafel'); S.tap(ball, ask, 'glazenbol');
    cat.act = () => cat.setFrame(mode === 'magic' ? 1 : mode === 'purr' ? 2 : 0);

    return {
      start: [0, D / 2 - .95], uni: [-.9, D / 2 - .8],
      shadow: { follow: 20 },
      step({ dt, time }) {
        light.intensity += (1.5 + Math.sin(time * 7) * .08 - light.intensity) * Math.min(1, dt * 4);
        const [wx, wz] = S.at([0, TZ]);
        if (mode === 'magic') { t += dt;
          ballMat.emissiveIntensity = .25 + Math.min(1, t / 1.2) * 1.6 + Math.sin(t * 18) * .15; ball.scale.setScalar(1 + Math.sin(t * 9) * .03);
          if (Math.floor(t * 5) !== Math.floor((t - dt) * 5) && t < 1.3) S.confetti(wx - .2, .97, wz + .1, ['#fbf5ea', '#bba6ea', '#9fd8f0', '#f2c65c'], 4, S.starGeo, 1.4);
          // (the bubble floats up left of the cat, its little puffs ending on top of the ball: it comes out of the ball. Oscar: they led to the table)
          if (t - dt < 1.4 && t >= 1.4) { const [ax, az] = S.at([-.46, TZ + .05]); last = S.hint({ x: ax, z: az, y: 1.02 }, 0, -1, .8); sfx.peep(); }
          if (t > 1.9) { mode = 'purr'; t = 0; purrs++; (sfx.giggle || sfx.peep)(); cat.hopV = 1.2; } }
        else if (mode === 'purr') { t += dt; ballMat.emissiveIntensity += (.25 - ballMat.emissiveIntensity) * Math.min(1, dt * 2); if (t > 2.4) mode = null; }
        else ballMat.emissiveIntensity = .25 + Math.sin(time * 1.6) * .08;
      },
      toys: { waarzegster: { state: () => ({ mode, asked, last, purrs }) } },
      shots: [roomShot('kat', 7.6, 6.3)],
      spots: { ball: [-.2, .88, TZ], cat: [.35, 1.3, TZ - .75] },
      places: { start: [0, D / 2 - .95], table: [1.0, TZ + .9] },
    };
  },
};
