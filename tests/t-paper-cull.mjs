// The same moment drawn with and without what is left out because the camera does not see it (game/still.js, tallgrass.js): not one dot may differ.
//   ONLYSETS=dorp,bos IDX=0,5 node cdp.mjs tests/t-paper-cull.mjs        (which islands, and which of their places)
export default async function (t) {
  const port = process.env.SERVE;
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?set=dorp&fps`);
  for (let i = 0; i < 30 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  await t.sleep(4000);
  const only = (process.env.ONLYSETS || 'dorp,bos,wei,strand,regenboog').split(',');
  for (const set of only) for (const i of (process.env.IDX || '0,5').split(',').map(Number)) {
    const r = await t.ev(`(async () => {
      const P = Object.entries(__p.places('${set}')), [name, q] = P[${i} % P.length]; __p.placeAt(q[0], q[1]);
      await new Promise(r => setTimeout(r, 2600));
      const g = __p.gfx(), gl = g.renderer.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, T = g.THREE;
      const grab = () => { g.draw(); const a = new Uint8Array(W*H*4); gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,a); return a; };
      const diff = (a, b) => { let n = 0, top = 0; for (let i = 0; i < a.length; i++) { const d = Math.abs(a[i]-b[i]); if (d) { n++; if (d > top) top = d; } } return [n, top]; };
      const c = () => g.renderer.info.render.calls, tr = () => g.renderer.info.render.triangles;
      g.cull.on = true; const a0 = grab(), a = grab(), calls = c(), tris = tr();
      const off = [], uc = []; g.scene.traverse(o => { if (o.isInstancedMesh && o.material.customProgramCacheKey?.() === 'tallgrass') { uc.push(o); } });
      g.cull.on = false; for (const o of uc) o.frustumCulled = false; const plain = g.scene.updateMatrixWorld; g.scene.updateMatrixWorld = T.Object3D.prototype.updateMatrixWorld;
      const b = grab(), calls2 = c(), tris2 = tr(); g.cull.on = true; for (const o of uc) o.frustumCulled = true; g.scene.updateMatrixWorld = plain;
      return name + ': draws ' + calls2 + ' -> ' + calls + ', triangles ' + Math.round(tris2/1000) + 'k -> ' + Math.round(tris/1000) + 'k; dots that differ ' + diff(a,b).join(' most ') + ' (twice the same way: ' + diff(a0,a).join(' most ') + ')';
    })()`);
    console.log(/differ 0 /.test(r) ? 'ok  ' : 'FAIL', set, r);
  }
}
