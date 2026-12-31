// The treehouse's pine marten and his chest of drawers (marten.js), as contact sheets of the room's right half.
//   ONLY=play   three taps: dives in, long as he is, chases his tail and comes out with a sock on his head   tmp-shots/marter-1..3.jpg
//   ONLY=wish   the witch wants the tiniest mitten: the search, the mitten on his tail, a tap on it, the film  tmp-shots/marter-wish*.jpg
//   ONLY=chair  a push in time, again and again: the chair's whole swing                                        tmp-shots/marter-chair.jpg
//   ONLY=cards  his drawings and the witch's thought                                                            tmp-shots/marter-cards.png
//   ONLY=witch  she brings the witch all three: they fly into the pot, and the potion is hers                    tmp-shots/marter-pot.jpg
//   ONLY=bubble the witch thinks of the marten and the mitten                                                   tmp-shots/marter-bubble.png
import { film } from './film.mjs';
export default async function (t) {
  const only = process.env.ONLY || '',
    ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m),
    toy = () => t.ev(`__p.toy('marter')`),
    until = async (expr, secs) => {
      for (let i = 0; i < secs * 10; i++) {
        if ((await t.ev(expr)) === true) return true;
        await t.sleep(100);
      }
      return false;
    },
    crop = [300, 0, 330, 290],
    // (the page threw: no use waiting for the rest)
    broken = () => {
      const e = (globalThis.__cdpLogs || []).find(l => l.startsWith('EXC'));
      if (e) console.log('FAIL the page threw: ' + e.slice(0, 300));
      return !!e;
    };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  if (only === 'bubble') {
    await t.go(`http://127.0.0.1:${process.env.SERVE}/game/?test`);
    await until('!!window.__p', 20);
    ok(await t.ev(`__p.storyPoint('The witch, with the egg (meeting her)')`), 'the story point');
    await t.sleep(3000);
    ok(await until(`!!window.__p && __p.toy('heks').t >= 35.4`, 60), 'she thinks');
    await t.shot('tmp-shots/marter-bubble.png');
    return;
  }
  if (only === 'witch') {
    await t.go(`http://127.0.0.1:${process.env.SERVE}/game/?test`);
    await until('!!window.__p', 20);
    ok(await t.ev(`__p.storyPoint('The witch: mushroom, mitten, button found')`), 'the story point');
    await t.sleep(3000);
    await until('!!window.__p', 20);
    await t.sleep(2000);
    console.log(JSON.stringify(await t.ev(`__p.gear({}) && 1`)), JSON.stringify(await t.ev(`__p.places('bos').witch`)));
    await t.shot('tmp-shots/marter-witch0.png');
    const q = await t.ev(`__p.screen('heks')`);
    await t.click(q[0], q[1]);
    const reel = await film(t, { every: 0.6, n: 24, cols: 6 });
    await t.sleep(200);
    await reel.save('tmp-shots/marter-pot.jpg');
    ok(await until(`!!__p.toy('heks').potion`, 25), 'the potion is hers');
    return;
  }
  await t.go(`http://127.0.0.1:${process.env.SERVE}/game/?test&set=boomhut`);
  await until('!!window.__p', 20);
  await t.sleep(2000);
  if (!only || only === 'cards') {
    await t.ev(`(async () => {
      const C = await import('./martencard.js'), { cutout } = await import('./cut.js'), { WISH } = await import('./potion.js'), B = await import('./bubble.js');
      const all = [...Array(10).keys()].map(i => ({ w: 350, h: 226, draw: g => C.MARTEN.draw(g, i) }));
      const c0 = B.thought(WISH.wantje, 0, 1);
      all.push(...[0, 1, 2, 3].map(C.HEAD), ...[0, 1].map(C.BEHIND), C.TAIL, C.PAWS, C.MITTEN, C.SOCK(0), C.SITTING, { w: c0.w, h: c0.h, draw: g => c0.draw(g, 0) });
      const d = document.createElement('div');
      d.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#d9c7a7;display:flex;flex-wrap:wrap;align-content:flex-start;gap:2px';
      for (const s of all) { const c = cutout(s.w, s.h, s.draw, null, 2); c.style.width = s.w * 0.4 + 'px'; c.style.height = s.h * 0.4 + 'px'; d.append(c); }
      document.body.append(d);
    })()`);
    await t.sleep(600);
    await t.shot('tmp-shots/marter-cards.png');
    if (only) return;
    await t.ev(`document.body.lastChild.remove()`);
  }
  const p = JSON.parse(JSON.stringify(await t.ev(`__p.places('boomhut').start`)));
  await t.ev(`__p.placeAt(${p[0] + 0.5}, ${p[1] - 0.1})`);
  await t.sleep(1500);
  await t.shot(`tmp-shots/marter-room-${only || 'all'}.png`);
  const press = async () => {
    const q = await t.ev(`__p.point(...__p.dbg.set.spots.marten)`);
    await t.click(q[0], q[1]);
  };
  if (only === 'chair') {
    const at = JSON.stringify([p[0] - 1.6, 0.75, p[1] - 0.2]),
      q = await t.ev(`__p.point(...${at})`);
    await t.click(q[0], q[1]);
    ok(await until(`__p.toy('boomkamer').chair === 'in'`, 6), 'she sits in it');
    const reel = await film(t, { every: 0.3, n: 16, cols: 4, crop: [0, 0, 750, 313] });
    for (let i = 0; i < 20; i++) {
      await t.click(400, 60);
      await t.sleep(90);
    }
    await reel.save('tmp-shots/marter-chair.jpg');
    console.log(JSON.stringify(await t.ev(`__p.toy('boomkamer')`)));
    return;
  }
  if (!only || only === 'play')
    for (const [i, want] of [[1, 'third'], [2, 'long'], [3, 'top']]) {
      const reel = await film(t, { every: 0.22, n: i === 3 ? 24 : 16, cols: 6, crop });
      await press();
      await reel.save(`tmp-shots/marter-${i}.jpg`);
      if (broken()) return;
      ok(await until(`!__p.toy('marter').busy && __p.toy('marter').state === '${want}'`, 8), `tap ${i}: ${want}`);
    }
  if (!only || only === 'wish') {
    await t.ev(`(__p.quest({ stage: 'ei' }), __p.gear({ metWitch: true, potion: false, bits: [] }), 1)`);
    const reel = await film(t, { every: 0.36, n: 24, cols: 6, crop });
    await press();
    await reel.save('tmp-shots/marter-wish1.jpg');
    if (broken()) return;
    ok(await until(`!__p.toy('marter').busy && __p.toy('marter').state === 'offer' && __p.toy('marter').mitten`, 8), 'the mitten is on his tail');
    await t.shot('tmp-shots/marter-offer.png');
    const reel2 = await film(t, { every: 0.45, n: 24, cols: 6, crop });
    await press();
    await reel2.save('tmp-shots/marter-wish2.jpg');
    ok(await until(`__p.toy('marter').given === 1 && !__p.toy('marter').busy && __p.toy('marter').state === 'top'`, 12), 'given, and he is on top again');
    ok(await t.ev(`!!document.querySelector('.veer.ding')`), 'the mitten is in her row');
  }
  console.log(JSON.stringify(await toy()));
}
