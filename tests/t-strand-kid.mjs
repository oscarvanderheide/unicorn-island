// The child in the ring (lagoon.js): PART=dive|tow|far|out|whistle
import { film } from './film.mjs';
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=strand`);
  const K = () => t.ev(`__p.toy('zwemkind')`), part = process.env.PART || 'dive';
  const info = `(s => s.mode + ' ' + s.frame)(__p.toy('zwemkind'))`, X = 63.65, Z = 33.53;
  const key = async (k, code, down) => t.send('Input.dispatchKeyEvent', { type: down ? 'keyDown' : 'keyUp', key: k, code: k, windowsVirtualKeyCode: code });
  const until = async (e, secs = 25) => { for (let i = 0; i < secs * 5; i++) { if (await t.ev(e)) return true; await t.sleep(200); } return false; };
  await t.ev(`__p.watch('excuse', 3)`); await t.ev(`__p.placeAt(${X + (part === 'dive' ? 3.2 : 4.6)}, ${Z + (part === 'dive' ? 8 : 11.2)})`); await t.sleep(3000);
  const tap = async () => { const s = await K(); await t.click(...(await t.ev(`__p.point(${s.at[0]}, -0.1, ${s.at[1]})`))); };
  const f = await film(t, { every: 0.4, n: 24, cols: 4, crop: [60, 0, 630, 313], info });
  await tap();
  if (part !== 'dive') {
    await t.sleep(900); await key('ArrowLeft', 37, true); await t.sleep(part === 'far' ? 5200 : 2600); await key('ArrowLeft', 37, false);
    if (part === 'tow') { await key('ArrowDown', 40, true); await t.sleep(1500); await key('ArrowDown', 40, false); await t.sleep(800); await tap(); }
    if (part === 'out') { await key('ArrowUp', 38, true); await t.sleep(5000); await key('ArrowUp', 38, false); }
    if (part === 'whistle') { await t.ev(`__p.tap('badmeester')`); await t.sleep(400); }
  }
  await f.save(`tmp-shots/kid-${part}.jpg`); console.log(part, JSON.stringify(await K()));
  console.log('back in its loop', await until(`!__p.toy('zwemkind').mode`), JSON.stringify(await K()));
}
