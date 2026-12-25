// The somersault in the game, picture by picture: ONLY=board|tramp|bar node cdp.mjs tests/t-somersault.mjs -> tmp-shots/som-<part>.jpg
import { film } from './film.mjs';
export default async function (t) {
  const part = process.env.ONLY || 'board',
    ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m),
    until = async (e, s) => {
      for (let i = 0; i < s * 25; i++) {
        if ((await t.ev(e)) === true) return true;
        await t.sleep(40);
      }
      return false;
    },
    set = part === 'board' ? 'strand' : 'wei',
    reel = async (n, every) =>
      (await film(t, { every, n, crop: [110, 0, 500, 313], cols: 5, scale: 0.8, info: `(g => g.pose + '')(__p.info().girl)` })).save(`tmp-shots/som-${part}.jpg`);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=${set}`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1500);
  if (part === 'board') {
    await t.ev(`__p.placeAt(${-8.5 + 63.65}, ${13.6 + 33.53})`);
    await t.sleep(2500);
    await t.ev(`__p.tap('springplank')`);
    await t.ev(`window.__b = setInterval(() => { const s = __p.toy('springplank'); if (s.mode === 'bounce' && s.beat > 0.7) __p.toyDo('springplank', 'tap'); }, 15)`);
    ok(await until(`__p.toy('springplank').mode === 'fly'`, 25), 'she jumps');
    await reel(20, 0.1);
  } else if (part === 'tramp') {
    await t.ev(`(() => { const p = __p.places('wei').trampoline; __p.placeAt(p[0], p[1] + 0.6); })()`);
    await t.sleep(2500);
    await t.ev(`__p.tap('trampoline')`);
    await t.ev(`window.__b = setInterval(() => __p.keys(__p.toy('trampoline').mode === 'mat' ? ['w'] : []), 15)`);
    ok(await until(`__p.toy('trampoline').flips > 0`, 30), 'a somersault');
    await reel(30, 0.08);
    console.log(JSON.stringify(await t.ev(`__p.toy('trampoline')`)));
  } else {
    const [x, z] = await t.ev(`__p.places('wei').hill`);
    await t.ev(`__p.placeAt(${x}, ${z})`);
    await t.sleep(2200);
    await t.ev(`__p.tap('duikelrek')`);
    ok(await until(`__p.toy('duikelrek').mode === 'rust' && __p.toy('duikelrek').turns > 0`, 20), 'on the bar');
    await t.ev(`__p.keys(['d'])`);
    await t.sleep(120);
    await t.ev(`__p.keys([])`);
    ok(await until(`__p.toy('duikelrek').mode === 'vleermuis'`, 12), 'by her knees');
    await t.ev(`__p.keys(['d'])`);
    await until(`__p.toy('duikelrek').amp > 1.4`, 8);
    await t.ev(`__p.keys([])`);
    ok(await until(`__p.toy('duikelrek').mode === 'vlieg'`, 8), 'she lets go');
    await reel(25, 0.07);
  }
  await t.sleep(1500);
  await t.shot(`tmp-shots/som-${part}-end.png`);
  console.log('errors', JSON.stringify(t.logs.filter(l => /Uncaught|EXC/i.test(l)).slice(0, 4)));
}
