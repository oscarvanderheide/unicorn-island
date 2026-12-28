// What stands in the sea where the rowing boat can come, and is not land: the boat would sail through it. Lines through the world at the
// height of the boat's side, north to south and west to east; what they meet over open water, near water the boat can reach, and not
// yet in the boat's own list (`afloat`), is named with where it is.     node cdp.mjs tests/t-boat-things.mjs     STORY=<a story point>
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  const ready = async () => {
    for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
    await t.sleep(2500);
  };
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  await ready();
  // (the game throws the corners of its glued sheets away once they are drawn: here they are needed)
  await t.ev(`import('./kit.js').then(({ THREE }) => { THREE.BufferAttribute.prototype.onUpload = function () { return this; }; })`);
  console.log(await t.ev(`__p.story(${JSON.stringify(process.env.STORY || 'By boat to the castle: the feather, on to the witch')})`));
  await ready();
  const out = await t.ev(`(async () => {
    const { THREE, WATER_Y } = await import('./kit.js'), D = __p.dbg, st = __p.toy('boot'), G = 0.75;
    const dry = (x, z) => { const f = D.floorAt(x, z); return !!f && !f.swim; };
    // the water the boat's middle can come to
    const key = (i, j) => i * 10000 + j, seen = new Set(), todo = [], at = (i, j) => [st.boat[0] + i * G, st.boat[1] + j * G];
    todo.push([0, 0]); seen.add(key(0, 0));
    let box = [1e9, 1e9, -1e9, -1e9];
    for (const [i, j] of todo) {
      const [x, z] = at(i, j); box = [Math.min(box[0], x), Math.min(box[1], z), Math.max(box[2], x), Math.max(box[3], z)];
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = i + a, q = j + b; if (seen.has(key(p, q)) || Math.abs(p) > 260 || Math.abs(q) > 200) continue; const [u, v] = at(p, q); if (u < -75 || u > 190 || v < -60 || v > 130) continue; if (dry(u, v)) continue; seen.add(key(p, q)); todo.push([p, q]); }
    }
    const reach = (x, z) => { const i = Math.round((x - st.boat[0]) / G), j = Math.round((z - st.boat[1]) / G); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (seen.has(key(i + a, j + b))) return true; return false; };
    const boat = D.scene.getObjectByName('roeiboot'), list = [], bb = new THREE.Box3();
    D.scene.updateMatrixWorld(true);
    const shown = o => { for (let p = o; p; p = p.parent) if (!p.visible || p === boat) return false; return true; };
    D.scene.traverse(o => { if (!o.isMesh || !o.geometry?.attributes?.position?.array || !shown(o) || !o.geometry?.attributes?.position || o.material?.visible === false) return;
      if (!o.isInstancedMesh) { bb.setFromObject(o); if (bb.max.y < WATER_Y + 0.12 || bb.min.y > WATER_Y + 1.2) return; } list.push(o); });
    let gone = 0; D.scene.traverse(o => { if (o.isMesh && shown(o) && o.geometry?.attributes?.position && !o.geometry.attributes.position.array) gone++; });
    const ray = new THREE.Raycaster(), hits = new Map();
    const cast = (o, d) => { ray.set(o, d); for (const m of list) { let hs = []; try { hs = ray.intersectObject(m, false); } catch {} for (const h of hs) { const { x, z } = h.point; if (dry(x, z) || !reach(x, z)) continue;
      let fig = null, name = ''; for (let p = h.object; p; p = p.parent) { fig ||= p.userData.fig?.name; name ||= p.name; }
      const src = h.object.userData.from || h.object.parent?.userData?.from || '', k = [fig || name || h.object.type, Math.round(x / 3) * 3, Math.round(z / 3) * 3].join(' '); const q = hits.get(k) || { n: 0, x: [1e9, -1e9], z: [1e9, -1e9], src, col: h.object.material?.color?.getHexString?.(), v: h.object.geometry.attributes.position.count }; q.n++; q.x = [Math.min(q.x[0], x), Math.max(q.x[1], x)]; q.z = [Math.min(q.z[0], z), Math.max(q.z[1], z)]; hits.set(k, q); } } };
    for (const y of [0.18, 0.45]) {
      for (let x = box[0]; x <= box[2]; x += 0.45) cast(new THREE.Vector3(x, WATER_Y + y, box[1] - 5), new THREE.Vector3(0, 0, 1));
      for (let z = box[1]; z <= box[3]; z += 0.9) cast(new THREE.Vector3(box[0] - 5, WATER_Y + y, z), new THREE.Vector3(1, 0, 0));
      await new Promise(r => setTimeout(r, 0));
    }
    return JSON.stringify({ water: seen.size, box, meshes: list.length, gone, hits: [...hits].map(([k, q]) => [k, q.n, q.x.map(v => +v.toFixed(1)), q.z.map(v => +v.toFixed(1)), q.col, q.v, q.src]) });
  })()`);
  if (/^ERR/.test(out)) return console.log(out);
  const o = JSON.parse(out);
  console.log('without corners', o.gone, 'water', o.water, 'box', o.box.map(v => +v.toFixed(0)).join(), 'meshes', o.meshes, 'things', o.hits.length);
  for (const h of o.hits.sort((a, b) => a[2][0] - b[2][0])) console.log('  ', JSON.stringify(h));
}
