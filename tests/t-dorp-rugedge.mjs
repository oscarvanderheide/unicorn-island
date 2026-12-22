// The rug's edges: a toy, a ride, leaving, evening: it goes home by itself; the flower stays when she turns; a click on the window itself
export default async function (t) {
  const port = process.env.SERVE || 8765, S = () => t.ev(`__p.toy('kleed')`), ok = (v, m) => console.log(v ? 'ok  ' : 'FAIL', m);
  const until = async (m, s = 12) => { for (let i = 0; i < s * 5; i++) { if ((await S()).mode === m) return true; await t.sleep(200); } return false; };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test&set=dorp`); await t.ev(`__p.placeAt(0.1, -2.3)`); await t.sleep(2500);
  const [x, y] = await t.ev(`__p.screenOf('raam-raam')`); await t.click(x, y); await t.sleep(200); ok((await S()).mode === 'shake', 'a real tap on her window: she shakes the rug');
  await t.click(x, y); ok(['shake', 'sail'].includes((await S()).mode), 'a second tap while it goes changes nothing');
  ok(await until('worn'), 'it lands on her'); await t.sleep(900); await t.shot('tmp-shots/rug-close.png');
  await t.ev(`__p.keys(['s'])`); await t.sleep(900); await t.shot('tmp-shots/rug-walk.png'); await t.ev(`__p.keys([])`);
  // the bench: off it goes
  const go = async () => { await t.ev(`__p.placeAt(0.1, -2.3)`); await t.sleep(900); for (let i = 0; i < 2 && (await S()).mode === 'home'; i++) { await t.ev(`__p.toyDo('kleed', 'tap')`); await t.sleep(300); if ((await S()).mode === 'home') await t.sleep(5500); } return until('worn'); };
  await t.ev(`__p.placeAt(7.7, 2.0)`); await t.sleep(1800); ok((await S()).mode === 'worn', 'still on her by grandma\'s bench'); await t.shot('tmp-shots/rug-bench.png');
  { const [a, b] = await t.ev(`__p.screen('bank')`); await t.click(a, b); } await t.sleep(2500); ok(['up', 'catch', 'home'].includes((await S()).mode), 'she sits down: it floats home ' + (await S()).mode); await t.shot('tmp-shots/rug-off.png');
  await t.ev(`__p.keys(['a'])`); await t.sleep(300); await t.ev(`__p.keys([])`); await until('home');
  ok(await go(), 'and it can fall again'); await t.ev(`__p.placeAt(60, 60)`); await t.sleep(600); ok((await S()).mode !== 'worn', 'far away it is not on her any more: ' + (await S()).mode); await until('home');
  console.log(JSON.stringify(await S()));
}
