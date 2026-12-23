// She walks from the lane by grandma's to the forest and back with the key held, in one window (SIZE=desk|phone): every
// frame it is looked at whether a house stands before her, how fast the camera moves, and that she is not caught on a rail.
//   SIZE=desk node cdp.mjs tests/t-dorp-bridgewalk.mjs      stills: tmp-shots/bw-<size>-*.png
export default async function (t) {
  const size = process.env.SIZE || 'desk', [width, height] = { desk: [1090, 755], phone: [750, 313] }[size];
  await t.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=dorp`);
  for (let i = 0; i < 100 && !(await t.ev('!!(window.__p && __p.clock() > 1)')); i++) await t.sleep(300);
  await t.ev('__p.placeAt(10.6, 0.5)');
  await t.sleep(5000);
  await t.ev(`(async () => {
    const { THREE } = await import(new URL('kit.js', location.href).href), { camera } = __p.dbg, hs = __p.call('dorpskat', 'houses'), ms = [], ray = new THREE.Raycaster(), v = new THREE.Vector3(), was = new THREE.Vector3().copy(camera.position);
    for (const h of hs) { h.updateMatrixWorld(true); h.traverse(o => o.isMesh && !o.userData.nohide && o.parent.name !== 'baked' && ms.push(o)); }
    let c = __p.clock(); window.__bw = [];
    const f = () => { const g = __p.info().girl, now = __p.clock(), dt = now - c; if (dt > 0.02) { let hid = 0, by = ''; for (const y of [0.2, 0.5, 0.9]) { v.set(g[0], (g.y || 0) + y, g[1]); const d = v.clone().sub(camera.position); ray.far = d.length() - 0.1; ray.set(camera.position, d.normalize()); const q = ray.intersectObjects(ms, false)[0]; if (q) { hid++; by = [q.object.geometry.type, q.object.visible, q.object.parent.visible, ...q.point.toArray().map(n => +n.toFixed(1)), ...camera.position.toArray().map(n => +n.toFixed(1))].join(' '); } }
      __bw.push([+g[0].toFixed(2), +g[1].toFixed(2), hid, +(camera.position.distanceTo(was) / dt).toFixed(1), __p.shots().on, +__p.shots().yaw.toFixed(2), by]); was.copy(camera.position); c = now; } requestAnimationFrame(f); };
    f();
  })()`);
  const key = (type, k) => t.send('Input.dispatchKeyEvent', { type, key: k, code: k });
  for (const [dir, k, x, z] of [['there', 'ArrowUp', 10.2, -23], ['back', 'ArrowDown', 10.6, 0.5]]) {
    await t.ev(`(window.__bw.length = 0, __p.walkTo(${x}, ${z}), 1)`);
    for (let i = 0, n = 0; i < 60; i++) { await t.sleep(700); if (i % 4 === 1) await t.shot(`tmp-shots/bw-${size}-${dir}-${n++}.png`); const g = await t.ev('__p.info().girl'); if (Math.abs(g[1] - z) < 0.6) break; }
    const r = await t.ev('__bw'), hid = r.filter(q => q[2]), top = r.reduce((a, b) => (b[3] > a[3] ? b : a));
    console.log(hid.length ? 'FAIL' : 'ok  ', `${size} ${dir} by tap: ${r.length} frames, a house before her in ${hid.length}${hid.length ? ' first at ' + hid[0] : ''}; camera fastest ${top[3]} steps/s at ${top[0]}, ${top[1]} (${top[4]}); shots ${[...new Set(r.map(q => q[4]))].join(' > ')}`);
  }
  // and with the key, straight over the planks
  await t.ev('__p.placeAt(10.2, -8)'); await t.sleep(3000);
  await key('keyDown', 'ArrowUp'); await t.sleep(7000); const n = await t.ev('__p.info().girl'); await key('keyUp', 'ArrowUp');
  console.log(n[1] < -17 ? 'ok  ' : 'FAIL', 'up held from the landing: she is at ' + n.slice(0, 2).map(q => (+q).toFixed(1)));
  await t.sleep(500); await key('keyDown', 'ArrowDown'); await t.sleep(8000); const b = await t.ev('__p.info().girl'); await key('keyUp', 'ArrowDown');
  console.log(b[1] > -9 ? 'ok  ' : 'FAIL', 'down held: she is back at ' + b.slice(0, 2).map(q => (+q).toFixed(1)));
}
