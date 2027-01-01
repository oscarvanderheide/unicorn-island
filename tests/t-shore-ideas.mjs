// Rough pictures of three ideas for the shore (tests/islands/shore-ideas.js), in the real set; nothing of it is in the game.
//   ONLY=weed,hole,flat node cdp.mjs tests/t-shore-ideas.mjs  ->  tmp-shots/shoreidea-<name>.png
export default async function (t) {
  const fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  const js = async e => JSON.parse((await t.ev(`JSON.stringify(${e})`)) ?? 'null'),
    only = (process.env.ONLY || 'weed,hole,flat').split(',');
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  for (let i = 0; i < 200 && !(await t.ev('!!window.__p')); i++) await t.sleep(150);
  await t.sleep(1500);
  await t.ev(`__p.story('The fair: alone in the jungle')`);
  await t.sleep(3500);
  for (let i = 0; i < 100 && (await js('__p.info()')).playing; i++) await t.sleep(200);
  // (no buttons, and not the girl herself: she is in the drawings)
  await t.ev(`document.head.append(Object.assign(document.createElement('style'), { textContent: 'body *:not(canvas):not(:has(canvas)) { visibility: hidden !important }' }))`);
  const names = await t.ev(`import('/tests/islands/shore-ideas.js').then(m => { window.__i = m; return Object.keys(m.SCENES).join() }).catch(e => 'ERR ' + e.stack)`);
  if (/ERR/.test(names)) return console.log(names);
  for (const n of names.split(',')) {
    if (!only.some(o => n.startsWith(o))) continue;
    const [x, z] = await js(`__i.SCENES['${n}'].at`);
    await t.ev(`__p.placeAt(${155.05 + x}, ${53.53 + z})`);
    await t.sleep(1500);
    const r = await t.ev(`(() => { try { __i.draw('${n}');
      const { scene } = __p.gfx(), [gx, gz] = __p.info().girl; let hid = 0;
      for (const o of scene.children) if (o.isGroup && o.children.length && Math.hypot(o.position.x - gx, o.position.z - gz) < 0.05) { o.traverse(q => q.isMesh && q.layers.set(9)); hid++; }
      return 'hid ' + hid; } catch (e) { return 'ERR ' + e.stack } })()`);
    console.log(n, r);
    await t.sleep(700);
    await t.shot(`tmp-shots/shoreidea-${n}.png`);
  }
  for (const l of t.logs) if (/error|not a|undefined/i.test(l)) console.log('LOG', l.slice(0, 300));
}
