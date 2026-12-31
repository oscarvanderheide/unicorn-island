// Sketches of calm things for the fair's boardwalk over the running game (tests/islands/boardwalk-calm.js): ONLY=sea1,moth2 -> tmp-shots/calm-<name>.png
const O = [155.05, 53.53],
  // where she comes from and where she stands for each
  AT = { sea1: [-56.6, 17.5, -57.3, 14.2], sea2: 0, float1: [-56.6, 17.5, -57.5, 14.4], float2: 0, moth1: [-56.6, 13.6, -57.4, 11.1], moth2: 0 };
export default async function (t) {
  const fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
  await t.sleep(1500);
  await t.ev(`__p.story('The fair: the star is hers, the sea is open')`);
  await t.sleep(4500);
  await t.ev(`(() => { const s = document.createElement('style'); s.textContent = '#devbar,#devfast{display:none!important}'; document.head.append(s); })()`);
  for (const n of Object.keys(AT)) {
    if (process.env.ONLY && !process.env.ONLY.split(',').includes(n) && !AT[n]) continue;
    if (AT[n]) {
      const [a, b, c, d] = AT[n];
      await t.ev(`document.querySelectorAll('.sketch').forEach(c => c.remove()); __p.placeAt(${O[0] + a}, ${O[1] + b})`);
      await t.sleep(700);
      await t.ev(`__p.walkTo(${O[0] + c}, ${O[1] + d})`);
      await t.sleep(3000);
    }
    if (n === 'moth2') await t.ev(`import('/tests/islands/boardwalk-calm.js').then(m => m.dark())`), await t.sleep(300);
    console.log(n, await t.ev(`import('/tests/islands/boardwalk-calm.js').then(m => m.draw('${n}')).catch(e => 'ERR ' + e.stack)`));
    await t.sleep(200);
    await t.shot(`tmp-shots/calm-${n}.png`);
  }
  // all six on one sheet: a row for each idea
  const pics = Object.keys(AT).filter(n => fs.existsSync(`tmp-shots/calm-${n}.png`)),
    img = n => `<img style="width:750px;border-radius:12px" src="data:image/png;base64,${fs.readFileSync(`tmp-shots/calm-${n}.png`).toString('base64')}">`,
    row = (k, a, b) => `<div style="display:flex;gap:14px;align-items:center;margin:0 0 14px"><b style="font:700 44px ui-rounded,system-ui;color:#4a3550;width:44px;text-align:center">${k}</b>${img(a)}${img(b)}</div>`;
  if (pics.length < 6) return;
  await t.send('Emulation.setDeviceMetricsOverride', { width: 1600, height: 996, deviceScaleFactor: 1, mobile: false });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/tests/islands/boardwalk-ideas.html`);
  await t.ev(`document.open(); document.write(${JSON.stringify(`<body style="margin:0;padding:14px;background:#f7efdf">${row(1, 'sea1', 'sea2')}${row(2, 'moth1', 'moth2')}${row(3, 'float1', 'float2')}</body>`)}); document.close(); 1`);
  await t.sleep(1200);
  await t.shot('tmp-shots/calm-sheet.png');
}
