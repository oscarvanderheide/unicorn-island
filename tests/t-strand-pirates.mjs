// The pirate's suit: out of the chest on the palm island for both sisters at once (ONLY=chest), and what Captain Ko does when he sees
// two pirates before his ship (ONLY=ko): a strip through the whole of it. Pictures in tmp-shots/pirates-*
import { film } from './film.mjs';
export default async function (t) {
  const only = process.env.ONLY || '',
    ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m),
    until = async (js, s) => { for (let i = 0; i < s * 5; i++) { if (await t.ev(js)) return true; await t.sleep(200); } return false; };
  const open = async set => {
    await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
    await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=${set}`);
    await until('!!window.__p', 20);
    await t.ev('__p.hatched();__p.gear({star:"worn",boat:"regenboog",island:true,oars:true,snorkel:true,sawLeap:true})');
  };
  if (only === 'chest') {
    await open('palm');
    const wear = () => t.ev("[__p.doll(), __p.dbg.figures.find(f => f.name === 'zus') || {}].map(f => f.wear?.dress || '-').join()"), p = await t.ev("__p.places('palm').chest");
    await t.ev(`__p.placeAt(${p[0] + 1}, ${p[1] + 0.6})`); await t.sleep(1500);
    console.log('before', await wear());
    await t.ev("__p.tap('piratenkist')"); await until("__p.toy('piratenkist').open", 8); await t.sleep(700);
    ok((await wear()) === 'piraat,piraat', 'both wear it');
    console.log('after', await wear());
    await t.shot('tmp-shots/pirates-chest.png');
  }
  // the drawings close up: both sisters in the outfit in every pose of the dance, and Captain Ko's own four
  if (only === 'sheet') {
    await t.send('Emulation.setDeviceMetricsOverride', { width: 1100, height: 700, deviceScaleFactor: 1, mobile: false });
    await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/people3.html`); await t.sleep(900);
    console.log('cut off:', await t.ev(`(async () => {
      const K = await import('./kids.js'), { FIGS } = await import('./figures.js'), { cutout } = await import('./cut.js'), { KAPITEIN } = await import('./captain.js'), bad = [];
      document.body.innerHTML = ''; document.body.style.cssText = 'margin:0;background:#e6d3a0;display:flex;flex-wrap:wrap;align-content:flex-start';
      const put = (w, h, draw, px, name) => { const c = cutout(w, h, draw, null, 2), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let e = 0;
        for (let y = 0; y < c.height; y++) e += d[y * c.width * 4 + 3] + d[(y * c.width + c.width - 1) * 4 + 3]; for (let x = 0; x < c.width; x++) e += d[x * 4 + 3]; if (e) bad.push(name);
        c.style.cssText = 'width:' + px + 'px;height:' + (px * h) / w + 'px'; document.body.append(c); };
      for (const who of ['anna', 'fenna']) for (const [pose, view] of [['houtR', 'front'], ['houtL', 'front'], ['houtH', 'front'], ['up', 'front'], ['stand', 'side'], ['up', 'side'], ['duw', 'side']])
        put(FIGS[who].w, FIGS[who].h, g => K.drawKid(g, who, { view, pose, wear: { dress: 'piraat' } }), 150, who + pose + view);
      for (const f of [3, 12, 13, 14, 15, 2]) put(KAPITEIN.w, KAPITEIN.h, g => KAPITEIN.draw(g, f), 175, 'ko' + f);
      return JSON.stringify(bad); })()`));
    await t.sleep(200); await t.shot('tmp-shots/pirates-sheet.png');
  }
  // FROM / STEP / N / CROP: which part of the scene the strip shows (seconds after the tap)
  if (only === 'ko') {
    await open('strand');
    const E = process.env;
    if (E.WHO) await t.ev("document.querySelector('#who').click()"), await t.sleep(600);
    await t.ev(`__p.wear(['piraat'])`);
    await t.ev(`{ const z = __p.dbg.figures.find(f => f.name === 'zus'); z && z.redress({ dress: 'piraat' }); }`);
    const k = await t.ev(`(() => { const f = __p.dbg.figures.find(f => f.name === 'kapitein'); return [f.x, f.z]; })()`);
    await t.ev(`__p.placeAt(${k[0] + 2.6}, ${k[1] + 2.4})`); await t.sleep(2000);
    ok(await until("__p.toy('kapitein').jig.invites > 0", 5), 'he knocks on his rail for two pirates');
    await t.sleep(1500);
    await t.click(...(await t.ev("__p.screenOf('kapitein')")));
    ok(await until("__p.toy('kapitein').jig.phase", 5), 'a tap: the dance begins');
    if (E.AT === 'push') { await until("(j => j.phase === 'stuck' && j.t > 1.6)(__p.toy('kapitein').jig)", 40); await t.click(375, 200); }
    if (E.AT) await until(`__p.toy('kapitein').jig.phase === '${E.AT}'`, 30);
    if (E.LEAVE) {
      await t.sleep(1500); await t.click(120, 235); await t.sleep(400);
      const j = await t.ev("[__p.toy('kapitein').jig.phase, __p.info().playing, __p.info().pose]"), a = await t.ev("__p.where('zus')"); await t.sleep(900);
      ok(j[0] === null && !j[1] && !j[2], 'a tap on the sand far off ends it ' + JSON.stringify(j)); const b = await t.ev("__p.where('zus')");
      return ok(Math.hypot(a[0] - b[0], a[1] - b[1]) > 0.5, 'and her sister runs off');
    }
    if (E.PIC) { await t.sleep(+E.PIC); return t.shot(`tmp-shots/pirates-pic-${E.AT}.png`); }
    const reel = await film(t, { every: +(E.STEP || 0.7), n: +(E.N || 48), crop: JSON.parse(E.CROP || '[200,20,400,275]'), cols: +(E.COLS || 6), scale: +(E.SCALE || 0.75), info: "(j => (j.phase || '-') + ' ' + j.t.toFixed(1))(__p.toy('kapitein').jig)" });
    if (E.PUSH) { await until("(j => j.phase === 'stuck' && j.t > 2.5)(__p.toy('kapitein').jig)", 30); await t.click(375, 200); }
    await reel.save(`tmp-shots/pirates-ko${E.AT || ''}${E.WHO || ''}.jpg`);
    console.log(JSON.stringify(await t.ev("__p.toy('kapitein').jig")), 'errors', JSON.stringify(t.logs.filter(l => /Uncaught|EXC/i.test(l)).slice(0, 4)));
  }
}
