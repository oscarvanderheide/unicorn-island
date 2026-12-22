// The dive to the bottom of the village pond: the carp tickled away, the crown onto the baby unicorn, and back up.
//   SERVE=8795 node cdp.mjs tests/t-paper-pondcrown.mjs
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE}/game/?test&set=dorp`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1500);
  const until = async (e, s) => { for (let i = 0; i < s * 10; i++) { if (await t.ev(e) === true) return true; await t.sleep(100); } return false; };
  const fs = await import('node:fs'); fs.mkdirSync('tmp-shots', { recursive: true });
  const shot = n => t.shot(`tmp-shots/${n}.png`);
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  await t.ev('__p.gear({ snorkel: true, crown: false })');
  await t.ev('__p.placeAt(-19.0, 7.5)'); await t.sleep(2500);
  await t.ev('__p.tap("vijverduik")');
  ok(await until('!!__p.toy("vijverdiep") && __p.toy("vijverdiep").playing', 12), 'the leap goes on into the depths');
  await t.sleep(2200); await shot('k-1');
  await t.ev('__p.tap("karper")'); await t.sleep(700); await shot('k-2');
  await t.ev('__p.tap("karper")'); await t.sleep(3000); await shot('k-3');
  ok(await t.ev('__p.toy("vijverdiep").carpGone'), 'two tickles and the carp swims off');
  await t.ev('__p.tap("kroon-duik")'); await t.sleep(300);
  ok(await until('__p.toy("vijverdiep").h < 0.95', 8), 'she swims down to the crown'); await t.sleep(900); await shot('k-4');
  ok(await until('__p.toy("vijverdiep").done', 8), 'the crown is on the unicorn'); await t.sleep(500); await shot('k-5');
  await t.sleep(5000); await shot('k-6');
  await t.sleep(2500); await shot('k-7');
  ok(await until('!__p.toy("vijverdiep").playing && __p.gear().crown', 8), 'back up, the crown kept');
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 5)));
}
