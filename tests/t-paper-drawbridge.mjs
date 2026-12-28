// The drawbridge to the forest (drawbridge.js), in two parts of under a minute, with real taps and keys:
//   PART=shut   before the fortune teller: she cannot pass; a tap: the egg in her thought, the purple hut in the keeper's
//   PART=open   after it: the cave in her thought, she turns the wheel with taps and a held key, stops halfway, the planks
//               come down, she walks over
//   PART=again  once it is open she raises it and lets it down herself: taps, a finger round the wheel, the stick; it stops
//               her while it is up, stays where she leaves it, comes down by itself when she is on the forest's side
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
      await t.click(...(await t.ev(`__p.point(...__p.toy('ophaalbrug').hub)`)));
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
  if (part === 'again') {
    await point('The forest awake: to the cave');
    await t.ev('__p.placeAt(10.2, -8.6)');
    await t.sleep(3500);
    const at = async (x, y, z) => t.ev(`__p.point(${x}, ${y}, ${z})`),
      hub = async () => at(...(await toy()).hub),
      tapWheel = async () => t.click(...(await hub())),
      mouse = (type, x, y) =>
        t.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: 1, clickCount: 1, pointerType: 'mouse' });
    ok((await toy()).down === 1, 'it lies down');
    await tapWheel();
    ok(await until(async () => (await toy()).mode === 'crank'), 'a tap on the wheel: she takes hold of it');
    await t.sleep(1500);
    const d1 = (await toy()).down;
    ok(d1 < 0.95 && d1 > 0.6, 'and it goes up a little: down ' + d1.toFixed(2));
    await shot('a1-tap');
    // round with the finger, against the clock: up
    const round = async (turns, way) => {
      const [hx, hy] = await hub(),
        [wx, wy, wz] = (await toy()).hub,
        [ex] = await at(wx + 0.38, wy, wz),
        r = ex - hx;
      await mouse('mousePressed', hx + r, hy);
      for (let i = 1; i <= turns * 16; i++) {
        const a = (i / 16) * 6.2832 * way;
        await mouse('mouseMoved', hx + Math.cos(a) * r, hy - Math.sin(a) * r);
        await t.sleep(60);
      }
      await mouse('mouseReleased', hx + r, hy);
    };
    await round(1, 1);
    await t.sleep(400);
    const d2 = (await toy()).down;
    ok(Math.abs(d1 - d2 - 1 / 3) < 0.08, 'one round with the finger is a third: down ' + d2.toFixed(2));
    await round(0.5, -1);
    await t.sleep(400);
    const d3 = (await toy()).down;
    ok(Math.abs(d3 - d2 - 1 / 6) < 0.06, 'half a round the other way lets it down: ' + d3.toFixed(2));
    await key('keyDown', 'ArrowUp');
    ok(await until(async () => (await toy()).down === 0), 'up held: all the way up');
    await key('keyUp', 'ArrowUp');
    await shot('a2-up');
    ok(await until(async () => !(await toy()).mode), 'she is free by herself');
    ok((await toy()).raised, 'and it stays up');
    // a tap anywhere but on the winch: she lets go, and is not put straight back at it
    for (const [what, x, y, z] of [['the lawn', 10.6, 0, -9], ['her', 7.18, 0.9, -9.58], ['the raised bridge', 10.2, 1.6, -12.9], ['the keeper', 8.95, 0.9, -9.55]]) {
      await t.ev('__p.placeAt(9.6, -8.6)');
      await t.sleep(2500);
      await tapWheel();
      await until(async () => (await toy()).mode === 'crank');
      await t.sleep(800);
      await t.click(...(await at(x, y, z)));
      await t.sleep(1500);
      ok(!(await toy()).mode, 'a tap on ' + what + ': she lets go');
    }
    await tapWheel();
    await until(async () => (await toy()).mode === 'crank');
    await key('keyDown', 'ArrowUp');
    await until(async () => (await toy()).down === 0);
    await key('keyUp', 'ArrowUp');
    await until(async () => !(await toy()).mode);
    await t.ev('__p.placeAt(10.2, -10.6)');
    await t.sleep(600);
    await key('keyDown', 'ArrowUp');
    await t.sleep(4000);
    await key('keyUp', 'ArrowUp');
    ok((await girl())[1] > -13.3, 'she cannot walk past it: z ' + (await girl())[1].toFixed(2));
    await t.ev('__p.placeAt(9.6, -8.4)');
    await t.sleep(3500);
    await t.click(...(await at(10.2, 1.6, -12.9)));
    ok(await until(async () => (await toy()).mode === 'crank'), 'a tap on the planks: she goes to the wheel');
    await t.sleep(1500);
    ok((await toy()).down > 0.1, 'and starts to let it down: ' + (await toy()).down.toFixed(2));
    await key('keyDown', 'ArrowLeft');
    await t.sleep(300);
    await key('keyUp', 'ArrowLeft');
    const d4 = await toy();
    ok(!d4.mode && d4.raised, 'a push away: free, left halfway at ' + d4.down.toFixed(2));
    await t.sleep(500);
    await shot('a3-half');
    await t.sleep(1500);
    await shot('a3-later');
    await tapWheel();
    await until(async () => (await toy()).mode === 'crank');
    for (let i = 0; i < 9 && (await toy()).down < 1; i++) {
      await tapWheel();
      await t.sleep(1000);
    }
    ok((await toy()).down === 1 && !(await toy()).raised, 'taps on the wheel: down again');
    await shot('a4-down');
    await t.sleep(400);
    await tapWheel();
    await t.sleep(1200);
    ok((await toy()).down < 1, 'one more tap: up again');
    await until(async () => !(await toy()).mode);
    await t.ev('__p.placeAt(10.2, -23.5)');
    ok(await until(async () => (await toy()).down === 1), 'she is in the forest: the keeper lets it down');
    await t.ev('__p.walkTo(10.2, -8)');
    ok(await until(async () => (await girl())[1] > -9, 90), 'and she walks home over it');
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
