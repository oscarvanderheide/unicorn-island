// The disguise from close by (game/fair-disguise.js, fair-doors.js), frame by frame and slowly: strips tmp-shots/lionclose-<part>.png
//   PART=bell,eyes,shy,swing,shed WHO=anna|fenna SLOW=0.35 node cdp.mjs tests/tools/lion-close.mjs
export default async function (t) {
  const fs = await import('node:fs'),
    js = async e => JSON.parse((await t.ev(`JSON.stringify(${e})`)) ?? 'null'),
    [OX, OZ] = [155.05, 53.53],
    who = process.env.WHO || 'anna',
    parts = (process.env.PART || 'bell,eyes,shy').split(','),
    until = async (f, secs = 20) => {
      for (let i = 0; i < secs * 20; i++) {
        if (await f()) return true;
        await t.sleep(50);
      }
      console.log('FAIL waited in vain', String(f));
      return false;
    },
    ready = async () => {
      await until(() => t.ev('!!window.__p'), 30);
      await t.sleep(1500);
      await t.ev(`(() => { const e = document.getElementById('devfast'); if (e) (e.parentElement === document.body ? e : e.parentElement).style.display = 'none'; })()`);
    },
    v = () => js(`__p.toy('vermomming')`),
    free = () => until(async () => !(await js('__p.info()')).playing, 90),
    click = async (x, y, z) => {
      const s = await js(`__p.screenOf(${OX + x}, ${y}, ${OZ + z})`);
      await t.click(s[0], s[1]);
    },
    put = async (x, z) => {
      await t.ev('__p.speed(3)');
      await t.ev(`__p.placeAt(${OX + x}, ${OZ + z})`);
      await t.sleep(1800);
      await t.ev(`__p.speed(${process.env.SLOW || 0.35})`);
    },
    pics = {};
  // `n` pictures, `ms` apart, of `w` by `h` points round (x, y, z) or, without it, round her
  const strip = async (name, at, w, h, n, ms, go = async () => true) => {
    const got = (pics[name] ||= []);
    for (let i = 0; i < n; i++) {
      const s = at ? await js(`__p.screenOf(${OX + at[0]}, ${at[1]}, ${OZ + at[2]})`) : await js(`(q => __p.screenOf(q[0], ${0.6} + (__p.info().lift || 0), q[1]))(__p.info().girl)`),
        r = await t.send('Page.captureScreenshot', { format: 'jpeg', quality: 88, clip: { x: Math.max(0, Math.min(750 - w, s[0] - w / 2)), y: Math.max(0, Math.min(313 - h, s[1] - h / 2)), width: w, height: h, scale: 1 } });
      got.push(r.result.data);
      if (!(await go())) break;
      await t.sleep(ms);
    }
  };
  const save = async () => {
    for (const [name, list] of Object.entries(pics)) {
      const dir = `tests/tmp/lc-${name}`;
      fs.rmSync(dir, { recursive: true, force: true });
      fs.mkdirSync(dir, { recursive: true });
      list.forEach((d, i) => fs.writeFileSync(`${dir}/${String(i).padStart(3, '0')}.jpg`, Buffer.from(d, 'base64')));
      console.log(name, list.length);
    }
  };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 3, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&who=${who}`);
  await ready();
  await t.ev(`__p.story('The fair: alone in the jungle')`);
  await t.sleep(1500);
  await ready();
  await free();
  await t.ev('__p.speed(3)');
  await put(-3.2, 33.6);
  await until(async () => (await js(`__p.toy('reuzenbladeren')`)).film > 7.4, 40);
  await t.shot('tmp-shots/lionclose-wonder.png');
  await until(async () => (q => q.film < 0 && q.open)(await js(`__p.toy('reuzenbladeren')`)), 40);
  await t.ev(`__p.toyDo('vermomming', 'saw')`);
  await free();
  await t.ev(`__p.speed(${process.env.SLOW || 0.35})`);
  if (parts.includes('doors')) {
    await put(-4, 30.2);
    await t.shot('tmp-shots/lionclose-doors.png');
    await put(-3.4, 32.6);
    await t.shot('tmp-shots/lionclose-doors2.png');
    await t.ev(`__p.speed(${process.env.SLOW || 0.35})`);
  }
  if (parts.includes('bell')) {
    await put(-4, 30.2);
    await t.ev(`__p.toyDo('kermisdeuren', 'ring')`);
    await until(async () => (await v()).no >= 0, 20);
    await strip('bell', [-5.5, 1.35, 28.9], 110, 150, 14, 60);
    if (parts.includes('eyes')) {
      await until(async () => (await v()).no >= 4.2, 30);
      await t.shot('tmp-shots/lionclose-doors3.png');
      await strip('eyes', [-1.05, 2.0, 28.2], 130, 100, 16, 160);
    }
    await free();
  }
  if (parts.includes('shy')) {
    await t.ev(`__p.toyDo('vermomming', 'refused')`);
    await put(-3.4, 30.0);
    await strip('shy', [0.1, 0.9, 29.7], 210, 130, 2, 100);
    for (let k = 0; k < 2; k++) {
      await click(0.95, 0.9, 29.7);
      await t.sleep(500);
      await strip('shy', [0.1, 0.9, 29.7], 210, 130, 9, 150);
    }
    await click(0.95, 0.9, 29.7);
    await until(async () => (await v()).lick > 0.5, 20);
    await strip('lick', [-0.3, 0.9, 29.7], 210, 130, 22, 60, async () => (await v()).lick >= 0);
    await free();
    for (let k = 0; k < 3; k++) {
      await click(0.95, 0.9, 29.7);
      await t.sleep(600);
      await strip('coats', [0.1, 0.9, 29.7], 210, 130, 4, 200);
    }
  }
  if (parts.includes('swing')) {
    await t.ev(`__p.toyDo('vermomming', 'refused')`);
    await put(-16.9, 37.6);
    await strip('swing', [-19.3, 1.9, 36.55], 700, 300, 1, 100);
    await click(-18.2, 1.8, 36.55);
    await until(async () => (await v()).pushes === 0, 20);
    for (let i = 0; i < 9 && (await v()).pushes !== null; i++) {
      await strip('swing', [-19.3, 1.9, 36.55], 700, 300, 4, 60, async () => (await v()).pushes !== null);
      await click(-20, 1.5, 36.55);
    }
    await strip('swing', [-19.3, 1.9, 36.55], 700, 300, 10, 120);
  }
  if (parts.includes('shed')) {
    await t.ev(`__p.toyDo('vermomming', 'wear')`);
    await put(-4, 30.2);
    await t.ev(`__p.toyDo('kermisdeuren', 'ring')`);
    await until(async () => (await js(`__p.toy('kermisdeuren')`)).film > 0, 20);
    await until(async () => (await v()).shed >= 0.5, 90);
    await strip('shed', null, 260, 230, 24, 110, async () => (await v()).shed >= 0);
  }
  await save();
  await t.shot('tmp-shots/lionclose-last.png');
  for (const l of t.logs) if (/error|not a|undefined/i.test(l)) console.log('LOG', l.slice(0, 300));
}
