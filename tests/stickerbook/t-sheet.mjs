// The drawings that could become stickers, side by side with their frames: tmp-shots/st-frames.png
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 1500, height: 1150, deviceScaleFactor: 1, mobile: false });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/people3.html`);
  await t.sleep(1500);
  console.log(await t.ev(`(async () => { try { const { cutout } = await import('./cut.js');
    const A = (await import('./animals.js')).ANIMALS, A2 = (await import('./animals2.js')).ANIMALS2, P3 = await import('./people3.js'), P = await import('./people.js');
    const { RACCOON } = await import('./raccooncard.js'), { PLEIN } = await import('./pleincards.js'), { DUIVENMAN } = await import('./pigeonman.js'), { hidingMan } = await import('./watchercards.js');
    const { HATS } = await import('./pondfolk.js'), { KROON } = await import('./set-vijverduik.js'), { HOPBALL } = await import('./hopball.js'), { drawKid } = await import('./kids.js');
    document.body.innerHTML = ''; document.body.style.cssText = 'margin:0;background:#a9b95a;font:11px sans-serif;width:1500px';
    const put = (n, s, i) => { const h = 104, k = cutout(s.w, s.h, g => s.draw(g, i), null, 1); k.style.cssText = 'height:' + h + 'px'; const d = document.createElement('div'); d.style.cssText = 'display:inline-block;margin:3px;outline:1px solid #0003'; d.append(k, document.createElement('br'), n + ' ' + i + ' ' + s.w + 'x' + s.h); document.body.append(d); };
    const K = P3.PEOPLE3, all = (n, s, ...f) => f.forEach(i => put(n, s, i));
    all('man', hidingMan('dorp'), 0, 2, 3); all('cat', K.dorpskat, 4, 5, 8, 15, 16, 20); all('vader', K.vader, 2, 3, 7, 8); all('duivenman', DUIVENMAN, 5, 6, 7);
    all('wasbeer', RACCOON.wasbeer, 3, 4, 5); all('tort', A2.landschildpad, 3, 5, 6, 9); all('mol', PLEIN.mol, 0, 1, 2); all('emmer', PLEIN.emmer, 0, 1, 2);
    all('eend', A.eend, 0, 2, 3); all('eendje', P3.PROPS3.eendje, 0, 1); all('duif', A2.duif, 0, 2, 3); all('lelie', HATS.lelie, 0); all('kroon', KROON, 0); all('bal', HOPBALL, 0, 3); all('vis', P.PROPS.vis, 0);
    all('dolfijn', A2.dolfijn, 1); all('muzikant', P.PEOPLE.muzikant, 0, 3);
    const kid = (pose, f = 0, o = {}) => ({ w: 200, h: 240, draw: g => drawKid(g, 'anna', { pose, f, ...o }) });
    for (const p of ['stijf', 'lie', 'plat', 'up', 'whee', 'sit']) try { put(p, kid(p), 0); } catch (e) { }
    put('stijf1', kid('stijf', 1), 0); put('front', kid('stand', 0, { view: 'front' }), 0);
    return 'done ' + document.body.scrollHeight; } catch (e) { return String(e.stack); } })()`));
  await t.sleep(600);
  await t.shot('tmp-shots/st-frames.png');
}
