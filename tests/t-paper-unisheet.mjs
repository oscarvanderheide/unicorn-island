// What her own unicorn does when tapped (game/figures.js BABY_POSES), every drawing in every coat, with what it can wear:
// the wings, the crown, the star, the scarf. And both girls scratching. tmp-shots/unisheet.png. The standing and walking baby
// must be as it was: the hash of its frames is printed (2026-12-23: 361998509, as t-dorp-foalsheet.mjs).
export default async function (t) {
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/people3.html`); await t.sleep(1500);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 1760, height: 980, deviceScaleFactor: 1, mobile: false });
  await t.ev(`(async () => { const F = await import('./figures.js'), { cutout } = await import('./cut.js'); document.body.innerHTML = ''; document.body.style.cssText = 'margin:0;background:#a9b95a;font-size:0;width:1760px';
    const names = F.POSE_NAMES, W = [[0,0,0,0],[1,0,0,0],[0,1,0,0],[0,0,1,0],[0,0,0,1],[1,1,1,1]];
    for (let c = 0; c < 6; c++) for (const n of names) { const [w, k, s, sc] = W[c], q = cutout(220, 200, g => F.drawBaby(g, F.babyPose(n), !!w, F.COATS[c], !!k, !!s, !!sc), null, 1); q.style.cssText = 'width:' + Math.floor(1760 / names.length) + 'px'; document.body.append(q); }
    const d = document.createElement('div'); document.body.append(d); for (const who of ['anna', 'fenna']) for (const f of [0, 1]) { const q = cutout(200, F.FIGS[who].h, g => F.drawKid(g, who, { view: 'side', pose: 'scratch', f }), null, 1); q.style.cssText = 'height:200px'; d.append(q); } })()`);
  await t.sleep(800); await t.shot('tmp-shots/unisheet.png');
}
