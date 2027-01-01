// The sticker book as a thing in the world (sketch.js layDown): tmp-shots/sw-*.png
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=dorp`);
  for (let i = 0; i < 100; i++) { if (await t.ev('!!window.__p && __p.clock() > 1')) break; await t.sleep(300); }
  const B = js => t.ev(`(async () => { try { const b = await import('/tests/stickerbook/sketch.js'); return String((() => { ${js} })()); } catch (e) { return String(e.stack); } })()`);
  await t.ev(`{ const s = document.createElement('style'); s.textContent = '#devbar,#camera{display:none!important}'; document.head.append(s); }`);
  const [bx, bz] = (process.env.BOOK || '-11.3,-10.15').split(',').map(Number);
  await t.ev('__p.placeAt(-9.7, -11.3)'); await t.sleep(5000);
  console.log(await B(`const g = __p.dbg.figures.find(f => f.kid); return b.layDown(${bx}, g.y, ${bz}, g.g.rotation.y) + ' ' + g.y`));
  await t.sleep(900); await t.shot('tmp-shots/sw-1-door.png');
  if (process.env.PART === 'door') return;
  const p = (await t.ev(`__p.places('dorp')`)).square;
  await t.ev(`__p.placeAt(${p[0]}, ${p[1]})`); await t.sleep(4000);
  const M = () => t.ev(`(f => f && { x: f.x, z: f.z, fr: f.frame })(__p.dbg.figures.find(f => f.name === 'duivenman'))`);
  const m = await M(); await t.ev(`__p.placeAt(${m.x + 1.7}, ${m.z + 0.5})`); await t.sleep(4000);
  const tap = async () => { const [x, y] = await t.ev(`__p.screenOf('duivenman')`); await t.click(x, y); };
  for (let i = 0; i < 3; i++) { await tap(); await t.sleep(5500); console.log(JSON.stringify(await M())); }
  const at = (n, k) => t.ev(`(f => __p.screenOf(f.x, (f.y || 0) + f.H * ${k}, f.z))(__p.dbg.figures.find(f => ${n}))`);
  const [mx, my] = await at(`f.name === 'duivenman'`, 1), [hx, hy] = await at('f.kid', 0.3);
  console.log('man', mx, my, 'her', hx, hy, await t.ev(`(f => f.kid + ' ' + f.view)(__p.dbg.figures.find(f => f.kid))`));
  const C = ['#F4A6C4', '#F2C65C', '#9ED9CF', '#BBA6EA', '#FCF8F1'];
  const bits = (cx, cy, r, n, s) => JSON.stringify(Array.from({ length: n }, (_, i) => { const a = i / n * 6.283 + .3, q = r * (i % 2 ? 1 : .8); return [cx + Math.cos(a) * q - 4, cy + Math.sin(a) * q * .8 - 3, s + i % 3 * 2, C[i % 5], i * 47]; }));
  await B(`b.flying('pigeons', ${mx}, ${Math.max(58, my - 48)}, 112, -5, ${bits(mx, Math.max(58, my - 48), 80, 11, 9)})`); await t.sleep(150); await t.shot('tmp-shots/sw-3a.png');
  await B(`b.flying('pigeons', ${(mx + hx) / 2}, ${Math.min(my, hy) - 20}, 70, 14)`); await t.sleep(150); await t.shot('tmp-shots/sw-3b.png');
  await B(`b.pocket('pigeons', ${hx}, ${hy}, 14, '#DC6A9E', ${bits(hx, hy - 10, 40, 7, 5)})`); await t.sleep(150); await t.shot('tmp-shots/sw-3c.png');
}
