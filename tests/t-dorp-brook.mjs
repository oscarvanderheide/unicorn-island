// The brook's toys and hidden bits (brook.js): the paper boat's whole trip, the water wheel, the ducklings, the nest.
// Shots after the camera settles. ONLY=boat,wheel,ducks,nest  WAIT=ms
export default async function (t) {
  const port = process.env.SERVE || 8765, wait = +(process.env.WAIT || 8000);
  const only = (process.env.ONLY || 'boat,wheel,ducks,nest').split(',');
  const bad = [], no = m => (bad.push(m), console.log('BAD', m));
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test&set=dorp`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1500);
  const until = async (js, secs, what) => {
    for (let i = 0; i < secs * 4; i++) { if (await t.ev(js)) return true; await t.sleep(250); }
    no('timed out: ' + what); return false;
  };
  if (only.includes('nest')) {
    await t.ev(`__p.placeAt(0.51, -7.3)`); await t.sleep(wait);
    await t.ev(`__p.toyDo('nestje', 'tap')`); await t.sleep(600);
    await t.shot('tmp-shots/brook-nest.png');
  }
  if (only.includes('wheel')) {
    await t.ev(`__p.placeAt(-5.6, 9.6)`); await t.sleep(wait);
    await t.shot('tmp-shots/brook-wheel.png');
    await t.ev(`__p.toyDo('waterrad', 'tap')`); await t.sleep(800);
    await t.shot('tmp-shots/brook-wheel-tap.png');
  }
  if (only.includes('ducks')) {
    await t.ev(`__p.placeAt(-18.3, 3.4)`); await t.sleep(wait);
    await t.shot('tmp-shots/brook-reeds.png');
    await t.ev(`__p.toyDo('riet', 'tap')`);
    await until(`__p.toy('riet').d > 3`, 60, 'ducklings out');
    await t.shot('tmp-shots/brook-ducks.png');
    await until(`!__p.toy('riet').out`, 120, 'ducklings home');
  }
  if (only.includes('boat')) {
    await t.ev(`__p.placeAt(-17.6, 3.9)`); await t.sleep(wait);
    await t.shot('tmp-shots/brook-boat0.png');
    await t.ev(`__p.toyDo('bootje', 'tap')`);
    await until(`__p.toy('bootje').sailing`, 60, 'boat put in');
    console.log('boat', JSON.stringify(await t.ev(`__p.toy('bootje')`)));
    for (const [d, px, pz, n] of [[9, -9.5, 9.6, 1], [17.5, -1.0, 10.6, 2], [27, 6.6, 12.6, 3], [33, 8.4, 15.0, 4]]) {
      if (!(await until(`__p.toy('bootje').d > ${d - 4}`, 150, 'boat at ' + d))) break;
      await t.ev(`__p.placeAt(${px}, ${pz})`);
      await until(`__p.toy('bootje').d > ${d}`, 90, 'boat at ' + d);
      await t.shot(`tmp-shots/brook-boat${n}.png`);
    }
    await until(`__p.toy('bootje').sunk`, 120, 'boat sunk');
    await t.ev(`__p.placeAt(-9.5, 9.6)`);
    await until(`!__p.toy('bootje').sailing`, 60, 'new boat on the bank');
  }
  console.log('bad', JSON.stringify(bad));
}
