// The village's market garden (docs/islands/dorp-market-garden-plan.md): the flower table in the greenhouse, planting,
// pulling up, and that what was planted is kept. Drawn small and without the lens (px, dof): it is about what happens.
//   SERVE=8811 PORT=9311 node cdp.mjs tests/t-dorp-garden.mjs      ONLY=flowers|dog|bouquet: one part
//   LOOK=1: real pictures; DPR=2: twice as sharp
const port = process.env.SERVE || 8811,
  ONLY = process.env.ONLY;
export default async function (t) {
  (await import('node:fs')).mkdirSync('tmp-shots', { recursive: true });
  let bad = 0;
  const ok = (what, yes, more = '') => {
    if (!yes) bad++;
    console.log(yes ? 'ok  ' : 'FAIL', what, more);
  };
  const until = async (q, s = 25) => {
    for (let i = 0; i < s * 5; i++) {
      if (await t.ev(q)) return true;
      await t.sleep(200);
    }
    return false;
  };
  const toy = n => t.ev(`__p.toy('${n}')`),
    call = (n, f, ...a) => t.ev(`(__p.call('${n}', '${f}', ...${JSON.stringify(a)}), 1)`);
  const go = async () => {
    await t.send('Emulation.setDeviceMetricsOverride', {
      width: 750,
      height: 313,
      deviceScaleFactor: +process.env.DPR || 1,
      mobile: true
    });
    await t.go(`http://127.0.0.1:${port}/game/?set=dorp&test${process.env.LOOK ? '' : '&px=.12&msaa=0&dof=0'}`);
    await until('!!window.__p');
    await t.sleep(800);
  };
  await go();
  if (!ONLY || ONLY === 'flowers') {
    await t.ev('__p.placeAt(-8.2, 21)');
    await call('kas', 'work');
    ok('the table opens at the greenhouse', await until("__p.toy('kas').open"));
    const q = s => `document.querySelector('#flowertable ${s}')`;
    ok('eight petals to begin with', (await toy('kas')).petals === 8);
    const table = "__p.call('kas', 'table')",
      // a finger on a point of the scene
      press = async (x, y) => {
        const [px, py] = await t.ev(`${table}.at(${x}, ${y})`);
        await t.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: px, y: py }] });
        await t.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        await t.sleep(900);
      },
      pane = i => ((-102.5 + (i + 0.5) * 25.625) * Math.PI) / 180,
      shine = i => press(Math.sin(pane(i)) * 153, 186 - Math.cos(pane(i)) * 153),
      odd = i => press(-335 + Math.sin((i * Math.PI) / 4) * 62, 176 - Math.cos((i * Math.PI) / 4) * 62);
    await t.sleep(500);
    await t.shot('tmp-shots/table-0.png');
    await shine(4);
    await odd(2);
    await odd(0);
    await shine(3);
    await odd(1);
    await shine(0);
    await press(0, 186);
    await t.shot('tmp-shots/table-full.png');
    await t.ev(`${q('.fb-wind')}.click()`);
    await t.sleep(260);
    await t.shot('tmp-shots/table-wind.png');
    await t.sleep(900);
    console.log(JSON.stringify(await t.ev(`${table}.state()`)));
    await t.ev(`${q('.fb-done')}.click()`);
    await t.sleep(250);
    await t.shot('tmp-shots/table-ready.png');
    await until("!__p.toy('kas').open", 5);
    await t.sleep(700);
    await t.shot('tmp-shots/table-after.png');
    ok('the flower is made', (await toy('kas')).made === 1);
    ok('and the table gone', !(await t.ev("!!document.getElementById('flowertable')")));
    const free = (await toy('bloementuin')).free;
    await call('bloementuin', 'use', free);
    ok('planted', await until("__p.toy('bloementuin').planted === 1"));
    ok('grown', await until("__p.toy('bloementuin').grown"));
    let s = await toy('bloementuin');
    ok('it is hers', /^eigen\|2\.4\./.test(s.has[free]), s.has[free]);
    await call('bloementuin', 'use', free);
    ok('a tap plays it', (await toy('bloementuin')).played === 1);
    await call('bloementuin', 'pull', free);
    ok('pulled up', await until("__p.toy('bloementuin').pulled === 1"));
    // onto one that stands there: they change places
    const other = s.has.findIndex((k, i) => k && i !== free),
      was = s.has[other];
    await call('bloementuin', 'use', other);
    ok('changed places', await until("__p.toy('bloementuin').planted === 2"));
    await call('bloementuin', 'use', free);
    ok('and the old one planted', await until("__p.toy('bloementuin').planted === 3"));
    s = await toy('bloementuin');
    ok('both stand', s.has[free] === was && /^eigen\|2\.4\./.test(s.has[other]));
    ok('kept', JSON.stringify(await t.ev('__p.gear().tuin.spots')).includes('eigen|2.4.'));
  }
  const lady = () => toy('bloemenvrouw');
  const mouse = (type, x, y) =>
      t.send('Input.dispatchMouseEvent', {
        type,
        x,
        y,
        button: 'left',
        buttons: type === 'mouseReleased' ? 0 : 1,
        clickCount: 1
      }),
    at = (x, h, z) => t.ev(`__p.point(${x}, ${h}, ${z})`),
    pull = async (a, b, n = 8) => {
      await mouse('mousePressed', ...a);
      for (let i = 1; i <= n; i++) {
        await mouse('mouseMoved', a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n);
        await t.sleep(60);
      }
      await t.sleep(250);
      await mouse('mouseReleased', ...b);
    };
  if (!ONLY || ONLY === 'dog') {
    // the dog comes along and plays with an apple now and then, fetches one that rolls about
    await t.ev('__p.placeAt(12.4, 1.6)');
    await t.sleep(1500);
    await t.ev("__p.tap('hond')");
    ok('it comes along', await until("__p.toy('dog').mode === 'follow'", 12));
    await t.ev('__p.placeAt(-6.4, 12.4)');
    const watch = async (what, secs) => {
      const m = {};
      let far = null;
      for (let i = 0; i < secs * 2; i++) {
        const d = await toy('dog'),
          [x, z] = d.at;
        m[d.mode] = (m[d.mode] || 0) + 1;
        far = [x.toFixed(1), z.toFixed(1), d.frame];
        await t.sleep(500);
      }
      console.log('    ', what, JSON.stringify(m), 'at the end', far.join(' '));
      return { m };
    };
    await watch('coming', 9);
    await call('kratten', 'tapCrate', 0);
    // (it may go after an apple of the burst at once: that counts too)
    const burst = await watch('a crate burst', 6);
    await t.shot('tmp-shots/garden-dog.png');
    let got = burst.m.fetch || 0;
    for (let i = 0; i < 6 && !got; i++) {
      const c = await watch('later', 8);
      got = c.m.fetch || 0;
    }
    ok('it fetches one', got > 0);
  }
  if (!ONLY || ONLY === 'bouquet') {
    const { film } = await import('./film.mjs');
    await t.ev('__p.placeAt(-1.2, 21.7)');
    await t.sleep(4000);
    ok(
      'an empty paper and no thought of her own',
      (await lady()).given === 0 && !(await lady()).asked && !(await lady()).thinking
    );
    await t.shot('tmp-shots/garden-lady-1.png');
    await t.ev("__p.tap('plukster')");
    ok('a tap: she thinks of flowers', await until("__p.toy('bloemenvrouw').thinking", 6));
    await t.sleep(700);
    await t.shot('tmp-shots/garden-lady-2.png');
    for (const [k, kind] of ['sun', 'rose'].entries()) {
      await call('bloemenvrouw', 'give', kind);
      ok(
        'one goes in: ' + kind,
        await until(`__p.toy('bloemenvrouw').given === ${k + 1} && __p.toy('bloemenvrouw').mode === 'wait'`, 6)
      );
      await t.sleep(400);
    }
    await t.shot('tmp-shots/garden-lady-3.png');
    await call('bloemenvrouw', 'give', 'rose');
    ok('three: a bouquet', await until("__p.toy('bloemenvrouw').ties === 1", 8));
    const reel = await film(t, { every: 0.25, n: 24, cols: 6, crop: [250, 100, 300, 190] });
    ok('it comes over', await until("__p.toy('bloemenvrouw').handed === 1", 12));
    ok('and she thinks of a house', await until("__p.toy('bloemenvrouw').thinking", 2));
    await reel.save('tmp-shots/garden-float.jpg');
    ok('a new petal at the table', (await toy('kas')).petals === 9);
    ok('then a new sheet of paper', await until("__p.toy('bloemenvrouw').mode === 'wait'", 12));
    await t.sleep(600);
    await t.shot('tmp-shots/garden-lady-4.png');
    // to the square with it: nothing goes in by itself, however long she stands there
    await t.ev('__p.placeAt(4.4, 1.2)');
    ok('the boxes stir', await until("__p.toy('bloemenvrouw').stirs > 1", 12));
    for (let i = 0; i < 4; i++) {
      await t.shot(`tmp-shots/garden-stir-${i}.png`);
      await t.sleep(300);
    }
    await t.sleep(4000);
    const none = async () => Object.values((await lady()).boxes).every(n => n === 0);
    ok('and stay bare', await none(), JSON.stringify((await lady()).boxes));
    // a real tap on a window box of the post office
    const box = await t.ev("__p.point(...__p.toy('bloemenvrouw').hangs.post)");
    await t.click(...box);
    ok('they fly', await until("__p.toy('bloemenvrouw').flying > 0", 12), JSON.stringify(box));
    for (let i = 0; i < 5; i++) {
      await t.shot(`tmp-shots/garden-fly-${i}.png`);
      await t.sleep(450);
    }
    ok(
      'in the window boxes',
      await until("__p.toy('bloemenvrouw').boxes.post === 1 && !__p.toy('bloemenvrouw').flying", 12)
    );
    ok(
      'and in no other',
      Object.values((await lady()).boxes).filter(n => n).length === 1,
      JSON.stringify((await lady()).boxes)
    );
    ok('kept', (await t.ev('Object.values(__p.gear().tuin.boxes.post)[0].length')) === 3);
    await t.sleep(1000);
    await t.shot('tmp-shots/garden-boxes.png');
    // the next one
    await t.ev('__p.placeAt(-1.2, 21.7)');
    for (const k of ['sun', 'eigen|1.3.0.100|0']) {
      await call('bloemenvrouw', 'give', k);
      await until("__p.toy('bloemenvrouw').mode === 'wait'", 6);
    }
    ok('two in her paper', (await lady()).given === 2 && (await lady()).ties === 1, JSON.stringify(await lady()));
    await t.sleep(600);
    await t.shot('tmp-shots/garden-lady-7.png');
  }
  console.log(bad ? `${bad} FAILED` : 'all fine');
}
