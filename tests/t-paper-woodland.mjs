// node cdp.mjs tests/t-paper-woodland.mjs
import assert from 'node:assert/strict';

export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go('http://127.0.0.1:' + (process.env.SERVE || 8765) + '/game/?set=bos');
  const state = () => t.ev("__p.toy('woodland')");
  for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1000);
  const items = () => t.ev("__p.toy('playTable')");
  const center = async (name, h) => {
    const { x, y, z } = (await items()).items.find(o => o.name === name);
    return t.ev(`__p.point(${x},${y + h},${z})`);
  };
  const mouse = (type, [x, y], buttons) =>
    t.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons, clickCount: 1 });
  const { items: finds } = await items();
  const [gx, gz] = (await t.ev('__p.info()')).girl;
  assert(
    finds.every(o => Math.hypot(o.x - gx, o.z - gz) > 5),
    'the forest entrance is clear'
  );
  assert(!finds.some(o => o.name === 'bosmand'), 'no basket any more (Oscar 2026-12-17)');
  assert(!finds.some(o => /^vondst/.test(o.name)), 'no stones either');
  const { fairy, nook } = await t.ev("__p.places('bos')");
  const place = async (x, z) => {
    await t.ev(`__p.placeAt(${x},${z})`);
    await t.sleep(2300);
  };
  const touch = async (x, y, z) => {
    const [sx, sy] = await t.ev(`__p.point(${x},${y},${z})`);
    assert(sx > 0 && sx < 750 && sy > 0 && sy < 313, 'target on screen');
    await t.click(sx, sy);
    await t.sleep(550);
  };
  const {
    door: [x, z],
    bird: [bx, bz]
  } = await state();
  await place(x - 0.6, z + 1.4);
  await t.sleep(2000);
  assert.equal((await state()).flowers, 1, 'waiting quietly brings out the gardener');
  await place(bx - 1.5, bz + 1);
  await t.sleep(700);
  assert.deepEqual((await state()).bird, [bx, bz], 'the bird stays on its trunk');
  await touch(bx, 1.05, bz);
  await t.sleep(900);
  assert.equal((await state()).knocks, 1, 'the woodpecker answers');
  await place(...fairy);
  const before = (await state()).notes;
  const caps = await t.ev("__p.toy('boswakker').caps");
  for (const [x, z] of caps) assert(!(await t.ev('__p.dbg.free(' + x + ',' + z + ',0)')), 'mushroom has a solid foot');
  await t.ev("__p.keys(['w'])");
  await t.sleep(650);
  await t.ev('__p.keys([])');
  assert.equal((await state()).notes, before, 'walking into a mushroom stays quiet');
  await touch(caps[0][0], 0.38, caps[0][1]);
  await t.sleep(1200);
  assert.equal((await state()).notes, before + 2, 'the gold mushroom answers');
  await place(nook[0], nook[1] + 1.6);
  await touch(nook[0] + 0.6, 0.28, nook[1] + 0.29);
  for (let i = 0; i < 15 && !(await state()).hiding; i++) await t.sleep(100);
  assert((await state()).hiding, 'hedgehog underneath');
  await touch(nook[0] + 0.6, 0.28, nook[1] + 0.29);
  assert(!(await state()).hiding, 'hedgehog jumps out');
  const clock = await t.ev('__p.clock()');
  await t.sleep(800);
  assert((await t.ev('__p.clock()')) > clock);
  assert.deepEqual(
    t.logs.filter(l => l.startsWith('EXC')),
    []
  );
  console.log('ok   woodland');
}
