// The mud kitchen's design drawings (tests/mudkitchen/), each a picture: ONLY=place,mix,moments,bowls,eaters,island1,island2,bank,planks
const SIZE = { place: [1500, 626], mix: [1500, 626], moments: [1560, 1180], bowls: [1560, 1010], eaters: [1560, 630], island1: [1500, 626], island2: [1500, 626], bank: [1500, 626], planks: [1500, 626] };
export default async function (t) {
  const port = process.env.SERVE || 8765, only = (process.env.ONLY || Object.keys(SIZE).join()).split(',');
  for (const v of only) {
    const [width, height] = SIZE[v];
    await t.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
    await t.go(`http://127.0.0.1:${port}/tests/mudkitchen/index.html?v=${v}`);
    for (let i = 0; i < 40 && (await t.ev('document.title')) !== 'ready'; i++) await t.sleep(300);
    await t.shot(`tmp-shots/mudkitchen-${v}.png`);
    console.log('shot', v, await t.ev('document.title'));
  }
  console.log('errors', JSON.stringify(t.logs.slice(0, 6)));
}
