// The camera while she walks about by the drawbridge's winch (a phone lying down): no house may stand before her.
// Sampled on the way, with the camera gliding as it does in play.
//   ROOD=0 node cdp.mjs tests/t-dorp-winchwalk.mjs
const WALKS = {
  edge: [[7.4, -7.4], [4.2, -8.2], [4.4, -9.6], [6.8, -6.3], [8.6, -6.3], [10.2, -6.5]],
  lane: [[10.4, -5.5], [9.95, -9.35], [7.18, -9.58]],
  talk: [[9.95, -9.35], [7.18, -9.58]],
  round: [[9.95, -9.35], [8.8, -7.8], [7.2, -7.8], [6.2, -8.6], [7.18, -9.58]],
  west: [[7.18, -9.58], [5.6, -9.4], [5.2, -7.6], [7.4, -7.0], [9.0, -7.4], [10.2, -9]]
};
export default async function (t) {
  const fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=dorp`);
  for (let i = 0; i < 100 && !(await t.ev('!!(window.__p && __p.clock() > 1)')); i++) await t.sleep(300);
  console.log('loaded');
  for (const [k, o] of Object.entries(process.env.TRY ? JSON.parse(process.env.TRY) : {})) await t.ev(`__p.tuneShot(${JSON.stringify(k)}, ${JSON.stringify(o)})`);
  const only = process.env.ONLY?.split(',');
  let bad = 0;
  for (const [name, way] of Object.entries(WALKS)) {
    if (only && !only.includes(name)) continue;
    await t.ev(`__p.placeAt(${way[0][0]}, ${way[0][1]})`);
    await t.sleep(300);
    // (at rest first: the camera is put there at once, or it is still on its way from where the game began)
    await t.ev(`(async () => { for (let i = 0; i < 6; i++) { __p.watch('cut'); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); } })()`);
    let worst = 0, shots = 0;
    for (const [n, [x, z]] of way.slice(1).entries()) {
      await t.ev(`__p.walkTo(${x}, ${z})`);
      for (let i = 0; i < 30; i++) {
        await t.sleep(150);
        const m = await t.ev(`(${peek})()`);
        const g = await t.ev('[__p.info().girl[0], __p.info().girl[1]]');
        const her = m.hid.her ?? 0;
        worst = Math.max(worst, her);
        if (her > 0.05 || m.fill > 0.25) {
          bad++;
          console.log('FAIL', name, n, `at ${g[0].toFixed(1)},${g[1].toFixed(1)} ${m.shot} her hidden ${Math.round(her * 100)}% houses fill ${Math.round(m.fill * 100)}% back ${m.dist} cam ${m.cam}`);
          if (shots++ < 2) await t.shot(`tmp-shots/ww-${name}-${n}-${i}.png`);
        }
        if (!(await t.ev('!!__p.goal()'))) break;
      }
      const g = await t.ev('[__p.info().girl[0], __p.info().girl[1]]');
      console.log('    ', name, 'reached', g.map(v => v.toFixed(1)).join(','), 'of', x, z);
    }
    console.log(name, 'worst hidden', Math.round(worst * 100) + '%');
  }
  console.log(bad ? `FAIL ${bad} samples with a house in the way` : 'ok   no house in the way');
}
/** in the page: how much of her the houses hide, and (coarsely) how much of the picture they take */
async function peek() {
  const { THREE } = await import(new URL('kit.js', location.href).href);
  const { camera } = __p.dbg;
  if (!window.__houses) {
    window.__houses = [];
    for (const h of __p.call('dorpskat', 'houses')) {
      h.updateMatrixWorld(true);
      h.traverse(o => o.isMesh && !o.userData.nohide && o.parent.name !== 'baked' && window.__houses.push(o));
    }
  }
  const ray = new THREE.Raycaster(), v = new THREE.Vector3(), g = __p.info().girl;
  camera.updateMatrixWorld(true);
  let n = 0, h = 0;
  for (let i = 0; i < 10; i++) for (let j = 0; j < 6; j++) {
    ray.setFromCamera({ x: (i + 0.5) / 5 - 1, y: (j + 0.5) / 3 - 1 }, camera);
    ray.far = 200;
    if (ray.intersectObjects(window.__houses, false).length) n++;
  }
  for (const dx of [-0.2, 0, 0.2]) for (const y of [0.2, 0.6, 1.0]) {
    v.set(g[0] + dx, y, g[1]).sub(camera.position);
    ray.far = v.length() - 0.05;
    ray.set(camera.position, v.normalize());
    if (ray.intersectObjects(window.__houses, false).length) h++;
  }
  return { hid: { her: h / 9 }, fill: n / 60, shot: __p.shots().on, cam: camera.position.toArray().map(c => c.toFixed(1)).join(' '), dist: +camera.position.distanceTo(v.set(g[0], 0.5, g[1])).toFixed(1) };
}
