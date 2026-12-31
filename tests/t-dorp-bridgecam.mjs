// The camera round the forest's bridge (Oscar, 2026-12-23: "camera work around the bridge to forest not good"): no house may
// stand before her, the wheel, the keeper or the bridge's posts, nor fill the picture, wherever she stands from the lane
// behind grandma's to the far end of the bridge. On a phone lying down, on a phone upright and in his two desktop windows
// (a squarer window puts the camera further back, behind the houses: there he saw it).
// (On the first stretch of the lane, in the village's ordinary picture, only she counts.)
//   node cdp.mjs tests/t-dorp-bridgecam.mjs      (SIZES=phone,desk TAG=after SHOTS=0; TRY='[{"brugwachter":{"yaw":0.3}}]')
const SIZES = { phone: [750, 313], desk: [1090, 755], square: [930, 826], tall: [390, 780] };
const SPOTS = [['lane', 10.6, 0.6], ['lane2', 10.5, -2.5], ['lane3', 10.6, -5], ['lane4', 10.3, -7], ['lane5', 10.2, -7.9], ['landing', 10.2, -9], ['keeper', 9.4, -9.0], ['wheel', 7.2, -9.5], ['before', 8.6, -8.5], ['west', 5.6, -9.4], ['swest', 5.2, -7.6], ['south', 7.4, -7.4], ['seast', 9.0, -7.4], ['left', 6.4, -8.8], ['lane-yard', 10.3, -7.2],  ['bridge1', 10.2, -10.8], ['bridge2', 10.2, -13], ['bridge3', 10.2, -16.5]];
export default async function (t) {
  const fs = await import('node:fs'), tag = process.env.TAG || 'now', tries = process.env.TRY ? JSON.parse(process.env.TRY) : [null];
  const sizes = (process.env.SIZES || 'phone,desk,square,tall').split(','), only = process.env.SPOTS?.split(',');
  fs.mkdirSync('tmp-shots', { recursive: true });
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=dorp`);
  for (let i = 0; i < 100 && !(await t.ev('!!(window.__p && __p.clock() > 1)')); i++) await t.sleep(300);
  let bad = 0;
  for (const [n, T] of tries.entries()) {
    if (T) for (const [k, o] of Object.entries(T)) await t.ev(`__p.tuneShot(${JSON.stringify(k)}, ${JSON.stringify(o)})`);
    for (const s of sizes) {
      const [width, height] = SIZES[s];
      await t.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: true });
      await t.sleep(500);
      for (const [name, x, z] of SPOTS) {
        if (only && !only.includes(name)) continue;
        await t.ev(`__p.placeAt(${x}, ${z})`);
        await t.sleep(300);
        // (at once where it would come to rest: a cut, twice, as where it looks follows her)
        await t.ev(`(async () => { for (let i = 0; i < 6; i++) { __p.watch('cut'); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); } })()`);
        const m = await t.ev(`(${look})()`);
        if (typeof m === 'string') { console.log(m); return; }
        const far = ['dorp', 'noordlaan-in'].includes(m.shot), hid = Object.entries(m.hid).filter(([k, v]) => v > 0.05 && (!far || k === 'her')).map(([k, v]) => `${k} ${Math.round(v * 100)}%`), no = hid.length || (!far && m.fill > 0.25);
        if (no) bad++;
        console.log(no ? 'FAIL' : 'ok  ', `${n} ${s.padEnd(6)} ${name.padEnd(8)} ${m.shot.padEnd(12)} houses fill ${String(Math.round(m.fill * 100)).padStart(2)}%  back ${m.dist}  ${hid.length ? 'hidden: ' + hid.join(', ') : ''}${m.out.length ? '  out of the picture: ' + m.out.join(', ') : ''}`);
        if (process.env.SHOTS !== '0') await t.shot(`tmp-shots/bc-${tag}${tries.length > 1 ? n : ''}-${s}-${name}.png`);
      }
    }
  }
  console.log(bad ? `FAIL ${bad} spots with a house in the way` : 'ok   no house in the way');
}
/** in the page: how much of the picture the houses take, and how much of each thing they hide */
async function look() {
  const { THREE } = await import(new URL('kit.js', location.href).href);
  const { camera } = __p.dbg, houses = __p.call('dorpskat', 'houses'), ray = new THREE.Raycaster(), v = new THREE.Vector3();
  camera.updateMatrixWorld(true);
  const meshes = []; for (const h of houses) { h.updateMatrixWorld(true); h.traverse(o => o.isMesh && !o.userData.nohide && o.parent.name !== 'baked' && meshes.push(o)); }
  let n = 0, all = 0;
  for (let i = 0; i < 24; i++) for (let j = 0; j < 14; j++) { ray.far = 200; ray.setFromCamera({ x: (i + 0.5) / 12 - 1, y: (j + 0.5) / 7 - 1 }, camera); all++; if (ray.intersectObjects(meshes, false).length) n++; }
  const g = __p.info().girl, hid = {}, out = [];
  const T = { her: [g[0], g[1], 0.25, 0.15, 1.1], wheel: [7.9, -9.66, 0.44, 0.4, 1.35], keeper: [8.95, -9.55, 0.3, 0.2, 1.4], posts: [10.2, -13, 0.8, 0.1, 2.4] };
  const R = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
  for (const [k, [x, z, w, y0, y1]] of Object.entries(T)) {
    let h = 0, c = 0, seen = 0;
    for (let i = -2; i <= 2; i++) for (let j = 0; j < 5; j++) {
      v.set(x + (R.x * w * i) / 2, y0 + ((y1 - y0) * j) / 4, z + (R.z * w * i) / 2);
      const p = v.clone().project(camera); if (Math.abs(p.x) > 1 || Math.abs(p.y) > 1 || p.z > 1) continue;
      c++; const d = v.clone().sub(camera.position); ray.far = d.length() - 0.05; ray.set(camera.position, d.normalize()); if (ray.intersectObjects(meshes, false).length) h++;
    }
    if (c < 13) out.push(k); if (c) hid[k] = h / c;
  }
  return { hid, out, fill: n / all, shot: __p.shots().on, dist: +camera.position.distanceTo(v.set(g[0], 0.5, g[1])).toFixed(1) };
}
