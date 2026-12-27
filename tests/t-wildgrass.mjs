// The high grass in the village and the forest (game/wildgrass.js): a picture of each patch with her walked into it.
//   ONLY=dorp|bos|lane|asleep node cdp.mjs tests/t-wildgrass.mjs     (AT=pond,hill: only those)
const SPOTS = {
  // [where she starts, the way she walks]
  dorp: {
    arch: [-10.6, 0.6, 1, 0], archnorth: [-9.6, -2.6, 1, 0], frontgarden: [-12.6, -9.2, 1, 0],
    pondside: [-14.8, 8.8, 1, 0], kitchen: [-10.6, 12.2, -1, 0],
    hammockback: [2.4, 10.6, 1, 0], glasshouse: [-12.4, 19.4, 0, 1], glassfront: [-9.6, 20.9, -1, 0],
    garden: [-3.5, 23.4, 1, 0], pond: [-20.8, 8.3, 1, 0], hammock: [6.6, 13, -1, 0], jetty: [4, 6.2, 1, 0], hill: [-17.6, -3.4, 1, 0],
    orchard: [-11.6, 13.9, -1, 0], brook: [-10.5, 4.6, 1, 0], shore: [15.2, -2, 0, 1], playground: [-28, -13.7, -1, 0], ridge: [-29.3, -2.8, 1, 0]
  },
  // (in the forest it grows among the trees: each room and way as she sees its wood's edge)
  bos: {
    harp: [8.4, -29.6, 1, 0],
    treehouse: [31, -34.6, -1, 0], nest: [-15.4, -53.2, 1, 0], jetty: [-21.6, -27, 1, -1], cabin: [24, -42.3, -1, 0], glade: [12, -27.4, 0, 1],
    oakway: [22, -37.6, 1, 0], fawn: [15, -38.3, 1, 0], boars: [-18, -51.4, 1, 0], beech: [-8, -42.7, 1, 0], westway: [-15, -43, -1, 0], caveway: [0.5, -45, 1, 0]
  }
};
export default async function (t) {
  const fs = await import('node:fs'),
    port = process.env.SERVE || 8765,
    only = process.env.AT?.split(',');
  fs.mkdirSync('tmp-shots', { recursive: true });
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  const ready = async () => {
    for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
    await t.sleep(1500);
    for (let i = 0; i < 40 && (await t.ev('__p.info().playing')); i++) await t.sleep(500);
  };
  for (const part of (process.env.ONLY || 'dorp,bos,lane,asleep').split(',')) {
    if (part === 'lane') {
      const story = async (point, name) => {
        await t.go(`http://127.0.0.1:${port}/game/?test`);
        await ready();
        await t.ev(`__p.storyPoint('${point}')`);
        await t.sleep(5000);
        await t.shot(`tmp-shots/wild-lane-${name}-0.png`);
        for (const [i, [x, z]] of [[7.4, -31.4], [4.7, -35], [1.2, -38.4]].entries()) {
          await t.ev(`__p.placeAt(${x}, ${z})`);
          await t.sleep(2500);
          await t.shot(`tmp-shots/wild-lane-${name}-${i + 1}.png`);
        }
      };
      await story('The forest awake: to the cave', 'awake');
      continue;
    }
    if (part === 'asleep') {
      // (the lane in the dark, and walking into it; then the egg, that hops through it behind her)
      await t.go(`http://127.0.0.1:${port}/game/?test`);
      await ready();
      await t.ev(`__p.storyPoint('The lane of sleeping trees')`);
      await t.sleep(5000);
      await t.shot('tmp-shots/wild-asleep-0.png');
      await t.ev('__p.walkTo(5.7, -35.9)');
      await t.sleep(2600);
      await t.shot('tmp-shots/wild-asleep-1.png');
      await t.sleep(2600);
      await t.shot('tmp-shots/wild-asleep-2.png');
      await t.ev(`__p.storyPoint('${process.env.EGG}')`);
      await t.sleep(6000);
      await t.ev('__p.placeAt(4.7, -35)');
      await t.sleep(2500);
      await t.ev('__p.walkTo(6.6, -32.6)');
      await t.sleep(1500);
      await t.shot('tmp-shots/wild-asleep-3.png');
      continue;
    }
    await t.go(`http://127.0.0.1:${port}/game/?set=${part}`);
    await ready();
    for (const [name, [x, z, dx, dz]] of Object.entries(SPOTS[part])) {
      if (only && !only.includes(name)) continue;
      await t.ev(`__p.placeAt(${x}, ${z})`);
      await t.sleep(1700);
      const keys = [dx && (dx > 0 ? 'ArrowRight' : 'ArrowLeft'), dz && (dz > 0 ? 'ArrowDown' : 'ArrowUp')].filter(Boolean);
      for (const k of keys) await t.ev(`dispatchEvent(new KeyboardEvent('keydown', { key: '${k}', code: '${k}', bubbles: true }))`);
      await t.sleep(260);
      for (const k of keys) await t.ev(`dispatchEvent(new KeyboardEvent('keyup', { key: '${k}', code: '${k}', bubbles: true }))`);
      await t.sleep(250);
      await t.shot(`tmp-shots/wild-${part}-${name}.png`);
      console.log(part, name, JSON.stringify(await t.ev('__p.info().girl.slice(0, 2)')));
    }
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 5)));
}
