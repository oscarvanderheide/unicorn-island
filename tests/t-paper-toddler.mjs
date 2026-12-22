// The toddler by the sandcastle (beachkit.js): pours when tapped, claps when the castle is finished and when it is jumped flat;
// the cool box, the fish bucket and the towels in pictures (tmp-shots/toddler-*.png).
//   SERVE=<port> PORT=<cdp port> node cdp.mjs tests/t-paper-toddler.mjs
const OX = 63.65,
  OZ = 33.53;
export default async function (t) {
  const ok = (c, m) => console.log(c ? 'ok  ' : 'FAIL', m);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8800}/game/?set=strand`);
  for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1000);
  const at = (x, z) => t.ev(`__p.placeAt(${x + OX}, ${z + OZ})`),
    kid = () => t.ev(`__p.toy('peuter')`),
    castle = () => t.ev(`__p.toy('zandkasteel')`),
    shot = n => t.shot(`tmp-shots/toddler-${n}.png`),
    until = async (f, n = 30) => {
      for (let i = 0; i < n; i++) {
        if (await f()) return true;
        await t.sleep(200);
      }
      return false;
    };
  const tapCastle = async () => t.click(...(await t.ev(`__p.screen('zandkasteel')`)));
  await at(-4.6, 3.55);
  await t.sleep(2400);
  const n0 = (await kid()).claps;
  for (let k = 1; k <= 5; k++) {
    for (let i = 0; i < 4 && (await castle()).built < k; i++) {
      await tapCastle();
      await until(async () => (await castle()).built >= k, 12);
    }
  }
  ok((await castle()).stage === 5, 'the castle is finished');
  ok(await until(async () => (await kid()).claps > n0), 'the toddler claps for it');
  await shot('clap');
  await t.sleep(1500);
  const n1 = (await kid()).claps;
  await tapCastle();
  ok(await until(async () => (await kid()).claps > n1), 'she jumps it flat: they clap for that too');
  await t.sleep(3200);
  const p0 = (await kid()).pours;
  await t.click(...(await t.ev(`__p.point(${-5.95 + OX}, 0, ${5.65 + OZ})`)));
  ok(await until(async () => (await kid()).pours > p0), 'a tap on the toddler: the bucket runs out');
  await shot('pour');
  for (const [n, x, z] of [
    ['family', -10.0, 3.9],
    ['swimmers', 10.3, 3.6],
    ['landing', 19.4, -5.7]
  ]) {
    await at(x, z);
    await t.sleep(2400);
    await shot(n);
  }
}
