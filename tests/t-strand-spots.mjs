// The treasure's ring and the gull's buckets on the beach, each only in its own part of the story.   node cdp.mjs tests/t-strand-spots.mjs
export default async function (t) {
  const ok = (w, g, ...a) => console.log(g ? 'ok  ' : 'FAIL', w, ...a),
    load = async p => {
      await t.ev(`__p.storyPoint(${JSON.stringify(p)})`);
      await t.sleep(2500);
      for (let i = 0; i < 60 && !(await t.ev('!!window.__p && !!__p.toy("schep")')); i++) await t.sleep(300);
      await t.sleep(1200);
    },
    vis = () => t.ev(`__p.toy('meeuwspel').visible`),
    stand = async (n, x, z) => {
      await t.ev(`__p.placeAt(${63.65 + x}, ${33.53 + z})`);
      await t.sleep(2300);
      await t.shot(`tmp-shots/spots-${n}.png`);
    };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
  await load('The beach: the star seen, Captain Ko waves');
  ok('no buckets while the treasure is there', !(await vis()));
  await stand('ring', -5.3, -3.6);
  await stand('camp', -7.2, 2.6);
  await load('The gull: on the beach');
  ok('the buckets are there when the feather is wanted', await vis());
  await stand('buckets', -7.4, -0.9);
  await t.ev(`__p.gear({ feathers: ['papegaai', 'meeuw'] })`);
  await t.sleep(600);
  ok('and stay while she stands there', await vis());
  await t.ev('__p.placeAt(72, 35)');
  await t.sleep(1200);
  ok('gone once she has the feather and has walked off', !(await vis()));
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
