// The sticker book sketched over the real game at a phone's size (sketch.js): tmp-shots/sb-*.png
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=dorp`);
  for (let i = 0; i < 100; i++) { if (await t.ev('!!window.__p && __p.clock() > 1')) break; await t.sleep(300); }
  await t.ev('__p.placeAt(0.1, -2.3)'); await t.sleep(5000);
  const B = js => t.ev(`(async () => { try { const b = await import('/tests/stickerbook/sketch.js'); return String((() => { ${js} })()); } catch (e) { return String(e.stack); } })()`);
  await t.ev(`document.getElementById('devbar')?.remove()`);
  console.log(await B('b.button()')); await t.sleep(300); await t.shot('tmp-shots/sb-1-button.png');
  // with every button there can be, and the photo camera moved over
  await t.ev(`for (const i of ['ride', 'fly', 'camera']) { const e = document.getElementById(i); if (e) e.hidden = false; } document.getElementById('camera').style.left = '96px'`);
  await t.shot('tmp-shots/sb-1-all.png');
  await t.ev(`for (const i of ['ride', 'fly', 'camera']) { const e = document.getElementById(i); if (e) e.hidden = true; }`);
  console.log(await B('return b.openBook()')); await t.sleep(2400); await t.shot('tmp-shots/sb-2-open.png');
  await B('b.closeAll(); b.button()'); await t.sleep(2200);
  await t.ev(`__p.toyDo('kleed', 'tap')`);
  for (let i = 0; i < 60; i++) { if ((await t.ev(`__p.toy('kleed').mode`)) === 'worn') break; await t.sleep(200); }
  await t.sleep(900);
  const [x, y] = await t.ev(`(g => __p.screenOf(g.x, g.y + 0.7, g.z))(__p.dbg.figures.find(f => f.kid))`);
  console.log('she is at', x, y);
  const bits = (cx, cy, r, n) => JSON.stringify(Array.from({ length: n }, (_, i) => { const a = i / n * 6.283 + .3, q = r * (i % 2 ? 1 : .8); return [cx + Math.cos(a) * q - 4, cy + Math.sin(a) * q * .85 - 3, 9 + i % 3 * 2, ['#F4A6C4', '#F2C65C', '#9ED9CF', '#BBA6EA', '#FCF8F1'][i % 5], i * 47]; }));
  const up = 64;
  await B(`b.button(); b.flying('rug', ${x}, ${up}, 80, -6, ${bits(x, up, 74, 11)})`); await t.sleep(200); await t.shot('tmp-shots/sb-3a.png');
  await B(`b.button({ open: .75 }); b.flying('rug', ${(x + 50) / 2 - 20}, ${Math.max(70, up - 4)}, 74, -28)`); await t.sleep(200); await t.shot('tmp-shots/sb-3b.png');
  await B(`b.button({ open: 0, hop: 26, turn: -9, squash: -.06 }); b.flying('rug', -200, -200, 30, 0, ${bits(48, 232, 50, 8)})`); await t.sleep(200); await t.shot('tmp-shots/sb-3c.png');
}
