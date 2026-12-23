// The pond's odd moments. PART=dive: she dives (the film has the ducks) while everybody is busy; fisher: the fisherman tapped
// when the duck wants his float, and while it has it; gift: a flower on the hat duck and on the mother, and then their jokes
import { film } from './film.mjs';
export default async function (t) {
  const port = process.env.SERVE || 8765, part = process.env.PART || 'dive';
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test&set=dorp`);
  const until = async (e, secs = 14) => { for (let i = 0; i < secs * 5; i++) { if (await t.ev(e)) return true; await t.sleep(200); } return false; };
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m), crop = [190, 30, 330, 170];
  const idle = `(s => s.mode === 'float' && !s.out && s.kids.every(k => k === 'home'))(__p.toy('eend2')) && __p.toy('eend1').mode === 'float'`;
  const info = `(__p.toy('eend1').mode + ' ' + __p.toy('eend2').mode + ' ' + __p.toy('eend2').aboard)`;
  if (part === 'dive') {
    await t.ev(`__p.gear({ snorkel: true, crown: true })`); await t.ev(`__p.placeAt(-19, 7)`); await t.sleep(2500);
    const a = await film(t, { every: 0.45, n: 30, cols: 6, crop: [190, 0, 370, 240], info });
    for (const n of (process.env.TAPS || 'eend1,eend2').split(',')) n === 'riet' ? await t.ev(`__p.toyDo('riet', 'tap')`) : await t.ev(`__p.tap('${n}')`);
    await t.ev(`__p.tap('vijverduik')`);
    ok(await until(`__p.toy('vijver').diving`), 'she dives');
    await a.save(`tmp-shots/edge-dive${process.env.TAPS ? '2' : ''}.jpg`); ok(await until(`!__p.toy('vijver').diving`, 12), 'and is out again'); ok(await until(idle, 60), 'everybody idle again');
  } else if (part === 'fisher') {
    await t.ev(`__p.placeAt(-20.5, 6.6)`); await t.sleep(2500);
    for (let i = 0; i < 3; i++) { await t.ev(`__p.tap('eend1')`); await until(`__p.toy('eend1').mode === 'show'`); await until(`__p.toy('eend1').mode === 'float'`); }
    await t.ev(`__p.tap('eend1')`); await until(`__p.toy('eend1').mode === 'under'`); await t.ev(`__p.tap('visser')`);
    ok(await until(`__p.toy('eend1').hat === 'dobber'`, 12), 'he was busy with a fish: the duck waits under water, then takes the float');
    ok((await t.ev(`__p.toy('visser')`)).mode === 'duck', 'he has a duck'); await t.sleep(900); await t.ev(`__p.tap('visser')`); await t.ev(`__p.tap('eend1')`);
    ok(await until(`__p.toy('visser').mode === 'laugh'`), 'he laughs'); await t.sleep(500); await t.shot('tmp-shots/edge-laugh.png');
    ok(await until(`!__p.toy('visser').mode`), 'and fishes on'); await t.ev(`__p.tap('visser')`); ok(await until(`__p.toy('visser').mode === 'fish' || __p.toy('visser').mode === 'boot'`), 'a tap still brings something up');
    await until(`!__p.toy('visser').mode`); for (let i = 0; i < 3; i++) { await t.ev(`__p.tap('eend1')`); await until(`__p.toy('eend1').mode === 'show'`); await until(`__p.toy('eend1').mode === 'float'`); }
    await t.ev(`__p.tap('visser')`); await t.ev(`__p.tap('eend1')`); ok((await t.ev(`__p.toy('eend1')`)).kind === 'lelie', 'busy when the duck goes down: another hat');
  } else {
    await t.ev(`__p.placeAt(-20.5, 6.6)`); await t.sleep(2500);
    await t.ev(`__p.gear({ worn: { eend1: { kind: 'tulip', v: 0 }, eend2: 'laars', eendje3: 'sok' } })`); await t.sleep(600); await t.shot('tmp-shots/edge-gift0.png');
    const a = await film(t, { every: 0.45, n: 24, cols: 6, crop, info });
    await t.ev(`__p.tap('eend1')`); await t.ev(`__p.tap('eend2')`); await until(`__p.toy('eend2').aboard === 4`); await t.sleep(700); await t.shot('tmp-shots/edge-gift1.png'); await a.save('tmp-shots/edge-gift.jpg');
    ok(await until(idle, 40), 'everybody idle again');
  }
}
