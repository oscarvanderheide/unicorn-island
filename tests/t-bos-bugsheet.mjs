// Every drawing of the forest's ten bugs (game/bosbugs.js) on sheets: tmp-shots/bugsheet-<name>.png. ONLY=rups0,rups3
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 1100, height: 800, deviceScaleFactor: 1, mobile: false });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/people3.html`);
  await t.sleep(800);
  await t.ev(`(async () => { const { cutout } = await import('./cut.js'), { bosBugs } = await import('./bosbugs.js'); window.cut = cutout; window.specs = {};
    bosBugs({ figure: (n, s) => ((window.specs[n] = s), { name: n, g: {} }), at: p => p, solid() {}, sfx: {}, girl: { x: 0, z: 0 } },
      Object.fromEntries('beech oak bluebells fawn glade cabin nook picnic boars witch'.split(' ').map(k => [k, [0, 0]]))); })()`);
  for (const n of process.env.ONLY ? process.env.ONLY.split(',') : await t.ev('Object.keys(window.specs)')) {
    await t.ev(`{ const s = specs['${n}']; document.body.innerHTML = ''; document.body.style.cssText = 'margin:0;background:#a9b95a;font-size:0;width:1100px';
      for (let i = 0; i < s.frames; i++) { const k = cut(s.w, s.h, g => s.draw(g, i), null, 1); k.style.cssText = 'margin:3px;outline:1px dotted #0004;width:' + Math.min(s.w, 178) + 'px'; document.body.append(k); } }`);
    await t.sleep(200);
    await t.shot(`tmp-shots/bugsheet-${n}.png`);
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 4)));
}
