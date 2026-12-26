// The mountain's animals and pillars, seen from where she stands: PART=views,swing,goat,otter node cdp.mjs tests/t-wei-mountainlook.mjs
// Strips tmp-shots/ml-*.jpg, stills tmp-shots/ml-*.png
import { film } from './film.mjs';
const O = [44.15, 1.53];
// `watch(name)`: every drawn frame, how much of a figure is hidden by whatever stands before it, in percent, by what it is doing
async function hid(name, mode) {
  const { THREE } = await import(new URL('kit.js', location.href).href);
  const { renderer, scene, camera, figures } = __p.dbg, f = figures.find(q => q.name === name), N = 160, PT = 90;
  const red = on => new THREE.ShaderMaterial({ uniforms: { map: { value: null } }, side: THREE.DoubleSide, depthTest: on, depthWrite: on, transparent: !on,
    vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform sampler2D map; varying vec2 u; void main() { if (texture2D(map, u).a < 0.5) discard; gl_FragColor = vec4(1.0, 0.0, 0.0, 1.0); }' });
  const A = red(false), B = red(true), rt = new THREE.WebGLRenderTarget(N, N), cam = camera.clone(), P = new THREE.Vector3(), buf = new Uint8Array(N * N * 4);
  const count = () => { let n = 0; for (let i = 0; i < buf.length; i += 4) if (buf[i] > 240 && buf[i + 1] < 5 && buf[i + 2] < 5) n++; return n; };
  const H = (window.__hid = { parts: {}, on: true });
  const step = () => {
    if (!H.on) return;
    if (f.g.visible) {
      f.g.updateMatrixWorld(true); P.setFromMatrixPosition(f.g.matrixWorld); P.y += f.H * 0.5; P.project(camera);
      const sx = ((P.x + 1) / 2) * innerWidth, sy = ((1 - P.y) / 2) * innerHeight, m = f.mesh.material, ro = f.mesh.renderOrder;
      if (sx > 0 && sx < innerWidth && sy > 0 && sy < innerHeight) {
        const was = [renderer.getRenderTarget(), renderer.shadowMap.autoUpdate, renderer.autoClear]; renderer.shadowMap.autoUpdate = false; renderer.autoClear = true;
        cam.copy(camera); cam.setViewOffset(innerWidth, innerHeight, sx - PT / 2, sy - PT / 2, PT, PT); cam.updateMatrixWorld(true);
        const n = [A, B].map((mat, i) => { mat.uniforms.map.value = f.mat.map; f.mesh.material = mat; f.mesh.renderOrder = i ? ro : 9999; renderer.setRenderTarget(rt); renderer.render(scene, cam); renderer.readRenderTargetPixels(rt, 0, 0, N, N, buf); return count(); });
        f.mesh.material = m; f.mesh.renderOrder = ro; renderer.setRenderTarget(was[0]); renderer.shadowMap.autoUpdate = was[1]; renderer.autoClear = was[2];
        const k = String(eval(mode)), h = n[0] ? 100 * (1 - n[1] / n[0]) : 0, q = (H.parts[k] = H.parts[k] || { n: 0, over3: 0, worst: 0, at: null });
        q.n++; if (h > 3) q.over3++; if (h > q.worst) { q.worst = +h.toFixed(1); q.at = [f.x - 44.15, f.y, f.z - 1.53].map(v => +v.toFixed(2)); }
      } else { const q = (H.parts.outside = H.parts.outside || { n: 0 }); q.n++; }
    }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
export default async function (t) {
  const parts = (process.env.PART || 'views,swing,goat,otter').split(',');
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE}/game/?set=wei&test`);
  for (let i = 0; i < 240 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(2000);
  const stand = async (x, z, s = 4) => { await t.ev(`__p.watch('excuse', 3); __p.placeAt(${x + O[0]}, ${z + O[1]})`); await t.sleep(s * 1000); };
  const until = async (c, s) => { for (let i = 0; i < s * 4; i++) { if (await t.ev(c)) return true; await t.sleep(250); } console.log('never', c); return false; };
  const watch = (name, mode) => t.ev(`(${hid})(${JSON.stringify(name)}, ${JSON.stringify(mode)})`);
  const told = async w => { console.log(w); for (const [k, v] of Object.entries(await t.ev('(__hid.on = false, __hid.parts)'))) console.log('   ', k.padEnd(10), JSON.stringify(v)); };
  if (parts.includes('views'))
    for (const [n, x, z] of [['basin', 60.6, 0.2], ['ledge1w', 56.2, -6.1], ['bridge', 60.75, -7.5], ['ledge1e', 63.6, -7.3], ['ledge2e', 64.0, -9.7], ['pillarsE', 61.65, -11.7], ['pillarsW', 60.3, -11.4], ['ledge2w', 58.2, -11.4]]) {
      await stand(x, z); await t.shot(`tmp-shots/ml-${n}.png`);
    }
  if (parts.includes('swing')) {
    await stand(57.6, -6.9);
    await t.shot('tmp-shots/ml-swing0.png');
    await watch('slingeraap', `__p.toy('apen').slingeraap.mode`);
    for (let i = 0; i < 2; i++) { await t.ev(`__p.tap('slingeraap')`); await t.sleep(1200); }
    const r = await film(t, { every: 0.25, n: 24, cols: 4, crop: [200, 0, 450, 313], scale: 0.8, info: `__p.toy('apen').slingeraap.mode + ' ' + __p.toy('apen').slingeraap.th` });
    for (let i = 0; i < 3 && !(await t.ev(`__p.toy('apen').slingeraap.flights`)); i++) { await t.ev(`__p.tap('slingeraap')`); await t.sleep(1200); }
    await r.save('tmp-shots/ml-swing.jpg'); await until(`__p.toy('apen').slingeraap.mode === 'on'`, 12); await t.sleep(1500); await told('monkey');
  }
  if (parts.includes('goat')) {
    await stand(64.2, -6.9);
    await t.shot('tmp-shots/ml-goat0.png');
    await watch('geit', `__p.toy('geit') && (__p.toy('geit').joke || __p.toy('geit')).at + ' ' + (__p.toy('geit').joke || __p.toy('geit')).phase`);
    for (const k of [1, 2, 3, 4]) {
      const r = await film(t, { every: k === 1 || k === 4 ? 0.25 : 0.07, n: 12, cols: 4, crop: [250, 0, 450, 313], scale: 0.8 });
      await t.ev(`__p.tap('geit')`); await r.save(`tmp-shots/ml-goat${k}.jpg`); await t.sleep(2400);
    }
    await told('goat');
  }
  if (parts.includes('otter')) {
    await stand(+(process.env.X || 63.2), +(process.env.Z || -0.6));
    await watch('otter', `__p.toy('otter').mode`);
    const r = await film(t, { every: 0.42, n: 28, cols: 7, crop: [330, 0, 180, 270], scale: 1.4, info: `__p.toy('otter').mode` });
    await t.ev(`__p.tap('otter')`); await r.save('tmp-shots/ml-otter.jpg'); await told('otter');
  }
}
