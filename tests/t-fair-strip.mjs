// The strip along the wall on the square's side: she is to be seen everywhere, down to her feet.
// NAME=<a part of the story book>, AT="x,z;x,z" (in the island's measure)   (node cdp.mjs tests/t-fair-strip.mjs)
export default async function (t) {
  const O = [155.05, 53.53],
    js = async e => JSON.parse(await t.ev(`JSON.stringify(${e})`));
  const ready = async () => {
    for (let i = 0; i < 50 && (await t.ev('!!window.__p')) !== true; i++) await t.sleep(300);
    await t.sleep(2500);
  };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  await ready();
  await t.ev(`__p.story(${JSON.stringify(process.env.NAME || 'The fair: through the great doors, all white')})`);
  await t.sleep(2500);
  await ready();
  for (const [i, p] of (process.env.AT || '-1.9,25.2;-1.9,26;3.5,26.4;2.7,26;-7,26.4;-1.9,24.2').split(';').entries()) {
    const [x, z] = p.split(',').map(Number);
    await t.ev(`__p.placeAt(${O[0] + x}, ${O[1] + z})`);
    await t.sleep(2500);
    const g = (await js('__p.info()')).girl;
    console.log(i, p, 'she', (g[0] - O[0]).toFixed(1), (g[1] - O[1]).toFixed(1), 'feet on the screen', JSON.stringify(await js(`__p.screenOf(${g[0]}, 0, ${g[1]})`)));
    await t.shot(`tmp-shots/strip-${i}.png`);
  }
}
