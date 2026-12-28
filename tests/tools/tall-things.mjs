// What stands higher than she flies there (the rising of game/peaks.js counted in), island by island: the spots where she would fly through something
// drawn that stands still. Clusters of them, with where, how high, and how many steps wide. No list: 'nothing'.
//   SETS=wei,kasteel node cdp.mjs tests/tools/tall-things.mjs      LEDGES=1: where she can land on the meadow's rock, too
export default async function (t) {
  // (as the islands are for who can fly: the fair up out of the sea)
  await t.go(`http://127.0.0.1:${process.env.SERVE}/game/${process.env.AT || '?test'}`);
  for (let i = 0; i < 120 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(2500);
  for (const n of (process.env.SETS || 'dorp,bos,wei,strand,regenboog,kasteel,sneeuw').split(',')) {
    const r = await t.ev(`(async () => {
      const { THREE } = await import(new URL('kit.js', location.href).href), s = __p.dbg.sets().find(q => q.name === '${n}');
      if (!s) return 'not there';
      const C = 0.5, cells = new Map(), A = new THREE.Vector3(), B = new THREE.Vector3(), D = new THREE.Vector3(), P = new THREE.Vector3();
      const put = (x, y, z, o) => { const k = Math.round(x / C) + ',' + Math.round(z / C), q = cells.get(k); if (!q || y > q[0]) cells.set(k, [y, o.name || o.parent?.name || o.geometry.type]); };
      const tall = (o, m) => {
        const p = o.geometry.attributes.position, ix = o.geometry.index, N = ix ? ix.count : p.count;
        for (let i = 0; i + 2 < N; i += 3) {
          [A, B, D].forEach((v, j) => v.fromBufferAttribute(p, ix ? ix.getX(i + j) : i + j).applyMatrix4(m));
          if (Math.max(A.y, B.y, D.y) < 3.4) continue;
          const k = Math.min(40, Math.ceil(Math.max(A.distanceTo(B), B.distanceTo(D), D.distanceTo(A)) / C) + 1);
          for (let u = 0; u <= k; u++) for (let w = 0; w <= k - u; w++) { P.copy(A).addScaledVector(B, u / k).addScaledVector(D, w / k).addScaledVector(A, -(u + w) / k); if (P.y > 3.4 && P.y < 60) put(P.x, P.y, P.z, o); }
        }
      };
      s.root.updateMatrixWorld(true);
      const M = new THREE.Matrix4(), I = new THREE.Matrix4();
      s.root.traverse(o => {
        if (!o.isMesh || o.userData.fig) return;
        for (let q = o; q && q !== s.root; q = q.parent) if ((!q.visible && !q.userData.baked)) return;
        if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
        if (o.isInstancedMesh) { for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, I); tall(o, M.multiplyMatrices(o.matrixWorld, I)); } return; }
        const b = new THREE.Box3().setFromObject(o);
        if (b.max.y > 3.4 && b.min.y < 20) tall(o, o.matrixWorld);
      });
      const over = [...cells].map(([k, [y, name]]) => { const [i, j] = k.split(',').map(Number), g = __p.dbg.heightAt(i * C, j * C); return { i, j, y, name, high: y - __p.dbg.flyAt(i * C, j * C) }; })
        .filter(q => q.high > 0);
      const left = new Map(over.map(q => [q.i + ',' + q.j, q])), out = [];
      while (left.size) {
        const [k0, q0] = left.entries().next().value; left.delete(k0);
        const c = [q0];
        for (let n = 0; n < c.length; n++) for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const k = c[n].i + a + ',' + (c[n].j + b), q = left.get(k); if (q) { left.delete(k); c.push(q); } }
        const top = c.reduce((a, q) => (q.y > a.y ? q : a));
        out.push({ at: [+(top.i * C - s.ox).toFixed(1), +(top.j * C - s.oz).toFixed(1)], top: +top.y.toFixed(1), through: +Math.max(...c.map(q => q.high)).toFixed(1), cells: c.length, what: [...new Set(c.map(q => q.name))].slice(0, 3).join('/') });
      }
      return out.sort((a, b) => b.top - a.top).slice(0, 14);
    })()`);
    console.log('== ' + n + (Array.isArray(r) && !r.length ? ': nothing' : ''));
    if (Array.isArray(r)) for (const q of r) console.log('   ', JSON.stringify(q));
    else console.log('   ', r);
  }
  if (process.env.LEDGES) {
    const r = await t.ev(`(() => {
      const s = __p.dbg.sets().find(q => q.name === 'wei'), seen = new Set(), ok = (x, z) => { const p = __p.landFrom(x + s.ox, z + s.oz); return p && Math.hypot(p[0] - x - s.ox, p[1] - z - s.oz) < 0.01; }, out = [], C = 0.25;
      const land = new Map();
      for (let i = 38 / C; i <= 70 / C; i++) for (let j = -19 / C; j <= 8 / C; j++) { const x = i * C, z = j * C, h = __p.dbg.heightAt(x + s.ox, z + s.oz); if (h !== null && (h > 1 || z < -12) && ok(x, z)) land.set(i + ',' + j, [i, j, h]); }
      while (land.size) {
        const [k0, q0] = land.entries().next().value; land.delete(k0); const c = [q0];
        for (let n = 0; n < c.length; n++) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = c[n][0] + a + ',' + (c[n][1] + b), q = land.get(k); if (q && Math.abs(q[2] - c[n][2]) < 0.34) { land.delete(k); c.push(q); } }
        const xs = c.map(q => q[0] * C), zs = c.map(q => q[1] * C);
        out.push({ h: +q0[2].toFixed(1), n: c.length, x: [Math.min(...xs), Math.max(...xs)], z: [Math.min(...zs), Math.max(...zs)], rows: c.length < 260 ? Object.entries(c.reduce((o, q) => ((o[q[1] * C] ??= []).push(q[0] * C), o), {})).sort((a, b) => a[0] - b[0]).filter((_, i) => i % 2 === 0).map(([z, l]) => z + ': ' + Math.min(...l) + '..' + Math.max(...l)).join(' | ') : '' });
      }
      return out.filter(q => q.n > 2);
    })()`);
    console.log('== where she can land on the rock');
    for (const q of r) console.log('   ', JSON.stringify(q));
  }
}
