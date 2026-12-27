// The rainbow of the morning after the storm (bow.js), as the film shows it: half drawn, whole, and close. tmp-shots/bow-*.png
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`${process.env.SERVE ? `http://127.0.0.1:${process.env.SERVE}/game/` : t.base}?test`);
  const ready = async () => {
    for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
    await t.sleep(1500);
  };
  await ready();
  await t.ev(`__p.storyPoint('The mountain: the egg up to the nest on the top')`);
  await t.sleep(1500);
  await ready();
  await t.ev(`__p.placeAt(${32 + 44.15}, ${-5.5 + 1.53})`);
  await t.sleep(1500);
  await t.ev(`__p.toyDo('onweer', 'showBow')`);
  await t.sleep(800);
  await t.shot('tmp-shots/bow-half.png');
  await t.sleep(3000);
  await t.shot('tmp-shots/bow-whole.png');
}
