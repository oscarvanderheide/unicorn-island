// The father on his towel (beachkit.js): a tap wakes him, he waves and dozes off; the lost sock she digs up can be carried to
// him, a crab shoots out of it, and he keeps it on. Pictures: tmp-shots/father-*.png
//   SERVE=<port> PORT=<cdp port> node cdp.mjs tests/t-paper-father.mjs
const OX = 63.65,
  OZ = 33.53;
export default async function (t) {
  const ok = (c, m) => console.log(c ? 'ok  ' : 'FAIL', m);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8800}/game/?set=strand`);
  for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1000);
  const at = (x, z) => t.ev(`__p.placeAt(${x + OX}, ${z + OZ})`),
    pa = () => t.ev(`__p.toy('vader')`),
    dig = () => t.ev(`__p.toy('schep')`),
    shot = n => t.shot(`tmp-shots/father-${n}.png`),
    tapAt = async (x, y, z) => t.click(...(await t.ev(`__p.point(${x + OX}, ${y}, ${z + OZ})`))),
    until = async (f, n = 40) => {
      for (let i = 0; i < n; i++) {
        if (await f()) return true;
        await t.sleep(200);
      }
      return false;
    };
  await at(-9.0, 3.9);
  await t.sleep(2400);
  await shot('doze');
  await tapAt(-10.3, 0.0, 2.5);
  ok(await until(async () => (await pa()).mode === 'look'), 'a tap on the father: he lifts his hat');
  await shot('look');
  ok(await until(async () => (await pa()).waves > 0), 'and waves');
  await shot('wave');
  ok(await until(async () => (await pa()).mode === 'doze'), 'and dozes off again');
  // the spade, and holes till the sock is out
  await at(-3.0, 4.6);
  await t.sleep(1800);
  await t.ev(`__p.tap('schep')`);
  ok(await until(async () => (await dig()).held), 'she takes the spade');
  let n = 0;
  for (const [x, z] of [
    [-6.4, 3.6],
    [-7.4, 3.7],
    [-6.6, 2.9],
    [-8.4, 3.9],
    [-9.4, 4.2]
  ]) {
    if ((await dig()).found.includes('sok')) break;
    const f0 = (await dig()).digs;
    await tapAt(x, -0.32, z);
    await until(async () => (await dig()).digs >= f0 + 3 && !(await dig()).digging, 60);
    n++;
  }
  ok((await dig()).found.includes('sok'), `the sock is out of the sand (${n} holes)`);
  await t.sleep(2600);
  await shot('sock');
  const sock = () => t.ev(`(__p.fallen ? __p.fallen() : []).find(o => o.kind === 'sok') || null`);
  const s = await sock();
  ok(!!s, 'it lies there ' + JSON.stringify(s));
  if (!s) return;
  await t.click(...(await t.ev(`__p.point(${s.at[0]}, ${s.y + 0.12}, ${s.at[1]})`)));
  ok(await until(async () => ((await sock()) || {}).mode === 'held'), 'she picks it up');
  await t.sleep(600);
  await shot('held');
  await tapAt(-10.3, 0.0, 2.5);
  ok(await until(async () => (await pa()).sock, 60), 'a tap on the father: he has his sock');
  ok(await until(async () => (await pa()).crab), 'a crab shoots out of it');
  await t.sleep(700);
  await shot('crab');
  ok(await until(async () => (await pa()).mode === 'doze'), 'he dozes off');
  await t.sleep(500);
  ok((await pa()).frame >= 5, 'with both socks on');
  await shot('both');
}
