// The drawbridge to the forest (drawbridge.js), in two parts of under a minute, with real taps and keys:
//   PART=shut   before the fortune teller: she cannot pass; a tap: the egg in her thought, the purple hut in the keeper's
//   PART=open   after it: the cave in her thought, she turns the wheel with taps and a held key, stops halfway, the planks
//               come down, she walks over
//   PART=saves  what a saved game meets: a new one shut, one from before the drawbridge open, a story point in the forest open
// Stills: tmp-shots/gate-*      PART=shut SERVE=8852 PORT=9452 node cdp.mjs tests/t-paper-drawbridge.mjs
export default async function (t) {
  // (DESK=1: in a squarer window, where the camera would stand further back)
  const desk = !!process.env.DESK;
  const part = process.env.PART || 'shut',
    ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m),
    toy = () => t.ev(`__p.toy('ophaalbrug')`),
    girl = () => t.ev('__p.info().girl'),
    key = (type, k) => t.send('Input.dispatchKeyEvent', { type, key: k, code: k }),
    shot = l => t.shot(`tmp-shots/gate-${desk ? 'desk-' : ''}${l}.png`);
  const until = async (fn, n = 90) => {
    for (let i = 0; i < n; i++) {
      if (await fn()) return true;
      await t.sleep(200);
    }
    return false;
  };
  const point = async name => {
    ok(await t.ev(`__p.storyPoint(${JSON.stringify(name)})`), 'story point: ' + name);
    await t.sleep(3000);
    await until(() => t.ev('!!window.__p'));
    await t.sleep(2500);
  };
  await t.send('Emulation.setDeviceMetricsOverride', { width: desk ? 1090 : 750, height: desk ? 755 : 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  await until(() => t.ev('!!window.__p'));
  if (part === 'shut') {
    await point('Morning: looking for the egg');
    ok((await toy()).shut && (await toy()).down === 0, 'the bridge stands up');
    await t.ev('__p.placeAt(10.4, -4)');
    await t.sleep(5000);
    await shot('0far');
    await t.ev(`__p.placeAt(10.2, -10.6)`);
    await t.sleep(4000);
    await key('keyDown', 'ArrowUp');
    await t.sleep(4000);
    await key('keyUp', 'ArrowUp');
    ok((await girl())[1] > -13.3, 'she cannot walk past it: z ' + (await girl())[1].toFixed(2));
    await shot('1stop');
    await t.ev(`__p.tap('ophaalbrug')`);
    ok(await until(async () => (await toy()).egg), 'she thinks of the egg');
    await t.sleep(1800);
    await shot('2egg');
    ok(await until(async () => (await toy()).look === 1), 'the keeper wonders');
    await t.sleep(900);
    await shot('3wonder');
    ok(await until(async () => (await toy()).hut), 'the keeper thinks of the purple hut');
    await t.sleep(1800);
    await shot('4hut');
    ok(await until(async () => !(await toy()).mode), 'and she is free again');
    ok((await toy()).shut, 'still shut');
  }
  if (part === 'open') {
    await point('The drawbridge: the keeper lets her');
    await shot('5before');
    await t.ev(`__p.tap('windas')`);
    ok(await until(async () => (await toy()).cave), 'she thinks of the cave');
    await t.sleep(1800);
    await shot('6cave');
    ok(await until(async () => (await toy()).mode === 'crank'), 'she stands at the winch');
    if ((await toy()).mode !== 'crank') return;
    await t.sleep(1500);
    for (let i = 0; i < 3; i++) {
      await t.click(desk ? 545 : 375, desk ? 380 : 160);
      await t.sleep(1300);
    }
    const half = (await toy()).down;
    ok(half > 0.2 && half < 0.8, 'three taps: down ' + half.toFixed(2));
    await t.sleep(1500);
    ok(Math.abs((await toy()).down - half) < 0.05, 'and it stays there when she lets go');
    await shot('7half');
    await key('keyDown', 'ArrowRight');
    ok(await until(async () => (await toy()).mode === 'open'), 'a key held: all the way down');
    await key('keyUp', 'ArrowRight');
    await shot('8down');
    ok(await until(async () => !(await toy()).mode), 'free');
    await t.ev('__p.walkTo(10.2, -23)');
    await until(async () => (await girl())[1] < -17, 60);
    await shot('9over');
    ok(await until(async () => (await girl())[1] < -21.5, 60), 'she walks over to the forest');
  }
  if (part === 'saves') {
    for (const [name, open] of [
      ['Morning: looking for the egg', false],
      ['The forest awake: to the cave', true],
      ['The pumpkin on the bridge', true]
    ]) {
      await point(name);
      const s = await toy();
      ok(s.shut === !open && s.down === (open ? 1 : 0), open ? 'it lies down' : 'it stands up');
    }
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /Uncaught|SyntaxError|EXC/i.test(l)).slice(0, 3)));
}
