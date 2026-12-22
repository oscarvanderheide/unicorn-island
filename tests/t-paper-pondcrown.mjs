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
  // real taps, on the spot in the world where a thing is seen: whatever card is in front takes the finger
  const tapAt = async (x, y, z) => { const q = await t.ev(`__p.point(${x}, ${y}, ${z})`); await t.click(q[0], q[1]); };
  const carp = () => tapAt(-378.9, 0.85, 430.2);
  await t.ev('__p.gear({ snorkel: true, crown: false })');
  await t.ev('__p.placeAt(-19.0, 7.5)'); await t.sleep(2500);
  await t.ev('__p.tap("vijverduik")');
  ok(await until('!!__p.toy("vijverdiep") && __p.toy("vijverdiep").playing', 12), 'the leap goes on into the depths');
  // up again before the crown: on the bank without it, and the next leap comes down here again
  await t.sleep(2000);
  await tapAt(-382.4, 4.3, 430.9);
  ok(await until('!__p.toy("vijverdiep").playing && !__p.toy("vijver").diving', 12), 'swum up early');
  await t.sleep(2500);
  ok(await t.ev('!__p.gear().crown'), 'without the crown');
  await t.ev('__p.tap("vijverduik")');
  ok(await until('__p.toy("vijverdiep").playing && __p.toy("vijverdiep").tickles === 0 && !__p.toy("vijverdiep").open', 12), 'down again, all as before');
  await t.sleep(2200); await shot('k-1');
  await carp(); await t.sleep(700); await shot('k-2');
  ok(await t.ev('__p.toy("vijverdiep").tickles === 1'), 'a finger on the carp tickles it');
  await carp(); await t.sleep(3000); await shot('k-3');
  ok(await t.ev('__p.toy("vijverdiep").carpGone'), 'two tickles and the carp swims off');
  await tapAt(-378.5, 0.38, 430.45); await t.sleep(300);
  ok(await until('__p.toy("vijverdiep").h < 0.95', 8), 'she swims down to the crown'); await t.sleep(900); await shot('k-4');
  ok(await until('__p.toy("vijverdiep").done', 8), 'the crown is on the unicorn'); await t.sleep(500); await shot('k-5');
  await t.sleep(5000); await shot('k-6');
  await t.sleep(2500); await shot('k-7');
  ok(await until('!__p.toy("vijverdiep").playing && __p.gear().crown', 8), 'back up, the crown kept');
  // the reward stays: in a game that saves (not a ?set= look), it is there again when the page is opened afresh
  const fresh = async () => {
    await t.go(`http://127.0.0.1:${process.env.SERVE}/game/?test`);
    for (let k = 0; k < 60 && !(await t.ev('!!window.__p')); k++) await t.sleep(250);
    await t.sleep(2500);
  };
  await fresh();
  await t.ev(`__p.story('Morning: looking for the egg')`); await t.sleep(2500);
  await t.ev('__p.gear({ crown: true })');
  await fresh();
  ok(await t.ev('__p.gear().crown === true'), 'after opening the game again the crown is still had');
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 5)));
}
