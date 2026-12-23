// Is any part of the village cat ever inside or behind a house? Oscar, 2026-12-23: "cat still goes through part of the
// houses. even in her default sitting position the tail is in the blue house." So it is measured, not looked at: the cat is
// taken through everything it does (all its places, every leap, the fall, the way home, being stroked till it slides off),
// 30 drawings a second, and each one is drawn twice against the houses alone (walls, roofs, sill, chimneys, shutters both
// ways): once whole, once with whatever is before it. The difference is what a house hides. From wherever she may stand
// (AT="8.3,2.1;5,1;..."). HIDE = how much of the drawing may be hidden, in percent (the paper rim of a paw on an edge).
// The worst ones of each part come as a sheet in tmp-shots/clear-<x>_<z>.jpg: red is what is hidden.
import fs from 'node:fs';
export default async function (t) {
  const port = process.env.SERVE || 8765, HIDE = +(process.env.HIDE || 1);
  const spots = (process.env.AT || '8.3,2.1;5,1;7,1.5;10.5,3').split(';').map(s => s.split(',').map(Number));
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test&set=dorp`);
  fs.mkdirSync('tmp-shots', { recursive: true });
  for (let i = 0; i < 100 && !(await t.ev('!!(window.__p && __p.clock() > 1)')); i++) await t.sleep(500);
  let bad = 0;
  for (const [n, [x, z]] of spots.entries()) {
    await t.ev(`__p.placeAt(${x}, ${z})`);
    // (until the camera has settled)
    for (let i = 0, was = ''; i < 40; i++) { await t.sleep(900); const at = JSON.stringify(await t.ev('__p.dbg.camera.position.toArray().map(v => +v.toFixed(2))')); if (at === was) break; was = at; }
    const out = JSON.parse(await t.ev(`(${measure})(${HIDE})`));
    console.log(`she is at ${x}, ${z}: ${out.frames} drawings measured`);
    if (!(out.control > 15)) { bad++; console.log(`FAIL the check itself: pushed into the wall it says only ${out.control}% is hidden`); } else console.log(`ok   the check itself: pushed into the wall, ${out.control.toFixed(0)}% is hidden`);
    for (const [k, v] of Object.entries(out.parts)) { const no = v.worst > HIDE; if (no) bad++; console.log(no ? 'FAIL' : 'ok  ', k.padEnd(16), `most hidden ${v.worst.toFixed(1)}%`, no ? `(${v.bad} of ${v.n} drawings; worst: ${v.at})` : `(${v.n} drawings)`); }
    if (out.passed.length) console.log('     (passes behind another, nearer house in: ' + out.passed.join(', ') + ')');
    if (out.sheet) fs.writeFileSync(`tmp-shots/clear-${x}_${z}.jpg`, Buffer.from(out.sheet.split(',')[1], 'base64'));
  }
  console.log(bad ? `FAIL ${bad} parts where a house hides some of the cat` : 'ok   no house hides any of the cat');
}
/** runs in the page, in one go, so the game itself stands still meanwhile */
async function measure(HIDE) {
  const { THREE } = await import(new URL('kit.js', location.href).href);
  const { renderer, camera, figures } = __p.dbg, f = figures.find(q => q.name === 'dorpskat'), call = (...a) => __p.call('dorpskat', ...a);
  const houses = __p.call('dorpskat', 'houses'), N = 480, PT = 120;
  // the houses by themselves, each piece as it stands now (the glued ones are hidden, but still there)
  const world = new THREE.Scene(), look = new THREE.MeshNormalMaterial({ side: THREE.DoubleSide });
  const lay = () => { world.clear(); for (const h of houses) { h.updateMatrixWorld(true); h.traverse(o => { if (!o.isMesh || o.userData.nohide) return; if (o.parent.name === 'baked') return; const m = new THREE.Mesh(o.geometry, look); m.matrixAutoUpdate = false; m.matrix.copy(o.matrixWorld); m.userData.of = h; world.add(m); }); } };
  lay();
  const cat = new THREE.Mesh(f.mesh.geometry, new THREE.ShaderMaterial({
    // (every bit of the card that is paper, whatever its colour, is plain red)
    uniforms: { map: { value: null } }, side: THREE.DoubleSide,
    vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform sampler2D map; varying vec2 u; void main() { if (texture2D(map, u).a < 0.5) discard; gl_FragColor = vec4(1.0, 0.0, 0.0, 1.0); }'
  }));
  cat.matrixAutoUpdate = false;
  const only = new THREE.Scene(); only.add(cat);
  const rt = new THREE.WebGLRenderTarget(N, N, { depthBuffer: true }), cam = camera.clone(), P = new THREE.Vector3();
  const buf = new Uint8Array(N * N * 4), buf2 = new Uint8Array(N * N * 4), W = innerWidth, H = innerHeight;
  const was = { rt: renderer.getRenderTarget(), ac: renderer.autoClear, sh: renderer.shadowMap.autoUpdate, c: renderer.getClearColor(new THREE.Color()).clone(), a: renderer.getClearAlpha() };
  renderer.autoClear = false; renderer.shadowMap.autoUpdate = false; renderer.setClearColor('#000000', 0);
  camera.updateMatrixWorld(true);
  const parts = {}, passed = new Set();
  let frames = 0;
  const red = b => { let n = 0; for (let i = 0; i < b.length; i += 4) if (b[i] > 200 && b[i + 1] < 20 && b[i + 2] < 20) n++; return n; };
  const one = part => {
    f.g.position.set(f.x, f.y, f.z); f.g.rotation.set(0, f.yaw, f.lean || 0); f.mesh.scale.x = f.face; f.g.updateMatrixWorld(true);
    cat.matrix.copy(f.mesh.matrixWorld); cat.material.uniforms.map.value = f.mat.map;
    P.set(f.x, f.y + 0.45, f.z).project(camera);
    const sx = ((P.x + 1) / 2) * W, sy = ((1 - P.y) / 2) * H;
    cam.copy(camera); cam.setViewOffset(W, H, sx - PT / 2, sy - PT / 2, PT, PT); cam.updateMatrixWorld(true);
    renderer.setRenderTarget(rt); renderer.clear(); renderer.render(only, cam); renderer.readRenderTargetPixels(rt, 0, 0, N, N, buf);
    renderer.clear(); renderer.render(world, cam); renderer.render(only, cam); renderer.readRenderTargetPixels(rt, 0, 0, N, N, buf2);
    const all = red(buf); let hid = all ? (100 * (all - red(buf2))) / all : 100;
    if (hid > HIDE) {
      // (behind a whole other house that stands nearer to us is another matter than in or behind the one it is on)
      for (const m of world.children) m.visible = Math.hypot(m.userData.of.position.x - f.x, m.userData.of.position.z - f.z) < 2.6;
      renderer.clear(); renderer.render(world, cam); renderer.render(only, cam); renderer.readRenderTargetPixels(rt, 0, 0, N, N, buf2);
      for (const m of world.children) m.visible = true;
      const own = (100 * (all - red(buf2))) / all; if (own <= HIDE) passed.add(part); hid = own;
    }
    const q = (parts[part] = parts[part] || { worst: 0, n: 0, bad: 0, at: '' });
    q.n++; frames++; if (hid > HIDE) q.bad++;
    if (hid > q.worst || !q.shot) {
      q.worst = Math.max(q.worst, hid); q.at = 'frame ' + f.frame + ' at ' + [f.x, f.y, f.z].map(v => v.toFixed(2)) + ', drawing ' + q.n;
      const c = (q.shot = q.shot || document.createElement('canvas')); c.width = c.height = N; const g = c.getContext('2d'), im = g.createImageData(N, N);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const a = ((N - 1 - y) * N + x) * 4, b = (y * N + x) * 4, isCat = buf[a] > 200 && buf[a + 1] < 20 && buf[a + 2] < 20, vis = buf2[a] > 200 && buf2[a + 1] < 20 && buf2[a + 2] < 20; const col = isCat ? (vis ? [240, 150, 40] : [255, 0, 0]) : [buf2[a] * 0.6 + 60, buf2[a + 1] * 0.6 + 60, buf2[a + 2] * 0.6 + 60]; im.data.set([...col, 255], b); }
      g.putImageData(im, 0, 0);
    }
  };
  const st = () => __p.toy('dorpskat'), dt = 1 / 30;
  const run = (name, end, max = 1500) => { for (let i = 0; i < max && !end(); i++) { call('step', { dt }); const s = st(); one(name(s)); } };
  for (let i = 0; i < 400 && (st().mode !== 'sit' || st().home); i++) call('step', { dt: 0.1 }); // (home, whatever it was doing)
  for (let i = 0; i < 5 && st().home; i++) { call('onward'); for (let k = 0; k < 2000 && st().mode !== 'sit'; k++) call('step', { dt: 0.05 }); }
  const S0 = st().slides;
  // (first the check itself: on her sill, pushed a hand into the wall, it has to say so)
  { call('step', { dt }); const [ox, oz] = call('sillOut'); f.x -= ox * 0.3; f.z -= oz * 0.3; one('control'); }
  const control = parts.control.worst; delete parts.control; passed.clear();
  let n = 0; run(() => 'sits on 0', () => n++ > 220);
  for (let to = 1; to <= 4; to++) {
    call('onward'); run(s => (s.mode === 'go' ? to + '.' + call('legName') : 'sits on ' + s.home), () => st().mode === 'sit');
    n = 0; run(s => 'sits on ' + s.home, () => n++ > 20);
  }
  run(s => 'stroked ' + s.mode, () => { if (st().slides > S0 && st().mode === 'sit') return true; if (st().slides === S0) call('stroke', 0.02); return false; });
  renderer.setRenderTarget(was.rt); renderer.autoClear = was.ac; renderer.shadowMap.autoUpdate = was.sh; renderer.setClearColor(was.c, was.a); rt.dispose();
  const bad = Object.entries(parts).filter(([, v]) => v.worst > HIDE), show = bad.length ? bad : Object.entries(parts), C = 240, cols = 6, sheet = document.createElement('canvas');
  sheet.width = cols * C; sheet.height = Math.ceil(show.length / cols) * C; const g = sheet.getContext('2d'); g.font = '14px sans-serif';
  show.forEach(([k, v], i) => { const x = (i % cols) * C, y = Math.floor(i / cols) * C; g.drawImage(v.shot, x, y, C, C); g.fillStyle = '#fff'; g.fillRect(x, y, C, 18); g.fillStyle = '#000'; g.fillText(k + ' ' + v.worst.toFixed(1) + '%', x + 3, y + 14); });
  for (const v of Object.values(parts)) delete v.shot;
  return JSON.stringify({ frames, control, parts, passed: [...passed], sheet: sheet.toDataURL('image/jpeg', 0.85) });
}
