// SERVE=8873 PORT=9483 node cdp.mjs tests/t-paper-candyjumps.mjs
import assert from 'node:assert/strict';
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go('http://127.0.0.1:' + (process.env.SERVE || 8873) + '/game/?test');
  const wait = async expr => {
    for (let i = 0; i < 100; i++) {
      if ((await t.ev(expr)) === true) return;
      await t.sleep(100);
    }
    assert.fail(expr);
  };
  await wait('!!window.__p');
  await t.ev("__p.story('Candy island: the town, the doors open')");
  await t.sleep(2200);
  await wait("!!window.__p && !!__p.toy('springbos')");
  const p = await t.ev("__p.places('regenboog')");
  const [x, z] = p.shrooms;
  await t.ev(`__p.placeAt(${x + 0.15},${z - 1.13})`);
  await t.sleep(2100);
  const state = "__p.toy('springbos')";
  for (const i of [4, 2, 0, 3, 1]) {
    const [sx, sy] = await t.ev(state + '.targets[' + i + ']');
    assert(sx > 0 && sx < 750 && sy > 0 && sy < 313);
    await t.click(sx, sy);
    await wait(`((s)=>s.on && s.perch===${i} && !s.jumping)(${state})`);
    await t.sleep(450);
    console.log('landed', i);
  }
  await wait(state + '.bouncing');
  await wait('!' + state + '.bouncing');
  await wait(state + '.bouncing');
  await t.click(580, 232);
  await wait('!' + state + '.on');
  await t.ev(`__p.placeAt(${p.pond[0] - 0.35},${p.pond[1] - 0.65})`);
  await t.sleep(2000);
  const bob = await t.ev(`(async()=>{
    __p.walkTo(${p.pond[0] + 5.4},${p.pond[1] - 0.92});
    const heights=[];
    for(let i=0;i<100;i++){
      await new Promise(r=>setTimeout(r,40));
      const f=__p.dbg.figures.find(f=>f.name==='unicorn');
      heights.push(f.g.position.y-f.y-(f.lift||0));
    }
    return Math.max(...heights);
  })()`);
  console.log('unicorn rise', bob);
  assert(bob > 0.04 && bob < 0.19);
}
