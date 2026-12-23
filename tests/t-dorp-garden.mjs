// The village's market garden (docs/islands/dorp-market-garden-plan.md): the flower table in the greenhouse, planting,
// pulling up, and that what was planted is kept. Drawn small and without the lens (px, dof): it is about what happens.
//   SERVE=8811 PORT=9311 node cdp.mjs tests/t-dorp-garden.mjs      ONLY=flowers|press|crates|put|dog|bouquet: one part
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
    ok('four petals to begin with', (await toy('kas')).petals === 4);
    await t.ev(`(()=>{const b=[...document.querySelectorAll('.ft-paper')],p=[...document.querySelectorAll('.ft-petal')];
      const tap=e=>e.dispatchEvent(new MouseEvent('click',{bubbles:true}));tap(b[4]);tap(p[2]);tap(b[3]);tap(p[0]);tap(b[0]);tap(p[1]);})()`);
    await t.sleep(400);
    await t.ev(`${q('.ft-done')}.click()`);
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
  const run = () => toy('waterrad'),
    lady = () => toy('bloemenvrouw');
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
  if (!ONLY || ONLY === 'press') {
    // the whole way with real taps: the ready apple and a pear out of its crate, squashed, poured, drunk
    await t.ev('__p.placeAt(-8.4, 11.8)');
    await t.sleep(4000);
    ok('both crates full', JSON.stringify((await run()).crates) === '[5,5]');
    await t.click(...(await at(-4.2, 0.95, 8.22)));
    ok('a tap lets the ready one go', await until("!__p.toy('waterrad').ready", 5));
    ok('over the wheel into the jar', await until("__p.toy('waterrad').jar.length === 1", 30));
    await t.ev('__p.placeAt(-6.4, 11.9)');
    await t.sleep(2500);
    await pull(await at(-4.55, 0.4, 10.1), await at(-5.0, 0.95, 8.22));
    ok('a finger takes a pear out, into the trough', (await run()).picked === 1 && (await run()).entered === 1);
    await t.ev('__p.placeAt(-8.8, 11.8)');
    ok(
      'an apple and a pear in the jar',
      await until("__p.toy('waterrad').jar.length === 2", 30),
      JSON.stringify((await run()).jar)
    );
    await t.sleep(1500);
    for (let k = 1; k <= 4; k++) {
      await t.click(...(await at(-11.04, 1.0, 8.5)));
      ok('a tap, a quarter down', await until(`__p.toy('waterrad').to === ${k / 4}`, 3));
    }
    ok('squashed', await until("__p.toy('waterrad').down === 1 && __p.toy('waterrad').squashed === 2", 12));
    let s = await run();
    await t.shot('tmp-shots/garden-press.png');
    ok('two pieces of juice, the gate shut', Math.abs(s.level - 2) < 0.05 && s.shut === 1, JSON.stringify(s));
    await t.click(...(await at(-11.82, 0.4, 8.4)));
    ok('the tap pours it', await until("__p.toy('waterrad').poured === 1", 8));
    ok('and the plate goes up', await until("__p.toy('waterrad').down === 0 && !__p.toy('waterrad').shut", 8));
    s = await run();
    ok('the jar empty, the glass full', s.level === 0 && !s.mash.length && s.fill > 0.5, JSON.stringify(s));
    await t.click(...(await at(-11.82, 0.15, 8.4)));
    ok('she drinks it', await until("__p.toy('waterrad').drunk === 1 && __p.toy('waterrad').fill === 0", 15));
    // a finger: down, and up again; in an empty jar it comes up by itself
    await t.sleep(1500);
    await pull(await at(-11.04, 1.3, 8.5), await at(-11.04, 0.95, 8.5));
    const mid = (await run()).to;
    ok('a finger brings it down as far as it goes', mid > 0.3 && mid < 0.9, mid);
    await pull(await at(-11.04, 0.95, 8.5), await at(-11.04, 1.75, 8.5));
    ok('and up again', await until("__p.toy('waterrad').down === 0", 6));
    await call('waterrad', 'screw', 1);
    await until("__p.toy('waterrad').down === 1", 6);
    ok('down in an empty jar: up by itself', await until("__p.toy('waterrad').down === 0", 8));
    ok('nothing fell beside it', (await run()).spilt === 0);
  }
  if (!ONLY || ONLY === 'crates') {
    // both burst open at a tap; five in, of which two wait at the gate till the jar is empty; full again out of sight
    await t.ev('__p.placeAt(-6.4, 11.9)');
    await t.sleep(3000);
    await t.click(...(await at(-5.75, 0.2, 10.4)));
    ok('a tap: it bursts open', await until("__p.toy('waterrad').bursts === 1", 6));
    ok('all out on the grass', await until("__p.toy('waterrad').crates[0] === 0 && __p.toy('fruit').loose >= 5", 10));
    await t.sleep(2500);
    await t.shot('tmp-shots/garden-burst.png');
    const n = (await toy('fruit')).at.find(a => a[3] === 'loose')[4];
    await t.ev(`__p.tap('${n}')`);
    ok('a tap: she picks one up', await until("__p.toy('fruit').held", 12));
    ok('the trough asks for it', await until("__p.toy('waterrad').asks > 0.3", 4));
    await t.click(...(await at(-4.55, 0.3, 10.4)));
    ok('a tap on a crate: she takes it to the trough', await until("__p.toy('waterrad').entered === 1", 12));
    for (let k = 0; k < 4; k++) {
      await t.ev("__p.watch('excuse', 1)");
      await call('waterrad', 'drop', 0, 0.5);
      await t.sleep(900);
    }
    await t.ev('__p.placeAt(-8.8, 11.8)');
    ok(
      'three in, two wait',
      await until("__p.toy('waterrad').jar.length === 3 && __p.toy('waterrad').waiting === 2", 60),
      JSON.stringify(await run())
    );
    await t.sleep(1500);
    await t.shot('tmp-shots/garden-wait.png');
    await call('waterrad', 'screw', 1);
    ok('three squashed', await until("__p.toy('waterrad').down === 1 && __p.toy('waterrad').squashed === 3", 12));
    await t.shot('tmp-shots/garden-three.png');
    ok('the two still wait', (await run()).waiting === 2);
    await call('waterrad', 'tap');
    ok('poured, and in come the two', await until("__p.toy('waterrad').jar.length === 2", 15));
    ok('nothing fell beside it', (await run()).spilt === 0);
    await t.ev('__p.placeAt(-8.2, 21)');
    ok('out of sight the crates are full again', await until("__p.toy('waterrad').crates.join() === '5,5'", 10));
    ok('and one lies ready', await until("__p.toy('waterrad').ready", 10));
  }
  if (!ONLY || ONLY === 'put') {
    // it starts to roll where she puts it down: a tap halfway down the trough, then one high up beside the ready one
    await t.ev('__p.placeAt(-7.4, 11.4)');
    await t.sleep(2500);
    await call('waterrad', 'tapCrate', 0);
    await until("__p.toy('fruit').loose >= 4", 10);
    await t.sleep(2500);
    for (const [k, x] of [-5.7, -4.3].entries()) {
      const n = (await toy('fruit')).at.find(a => a[3] === 'loose')[4];
      await t.ev(`__p.tap('${n}')`);
      ok('she has it', await until("__p.toy('fruit').held", 12), n);
      await t.sleep(900);
      await t.click(...(await t.ev(`__p.point(${x}, ${k ? 0.75 : 0.6}, 8.4)`)));
      ok('put down', await until(`__p.toy('waterrad').entered === ${k + 1}`, 12));
      for (let i = 0; i < 4; i++) await t.shot(`tmp-shots/garden-put-${k}${i}.png`);
      const { put, ready } = await run();
      ok('where her hands are', Math.abs(put[0] - put[1]) < 0.12, JSON.stringify([x, put, ready]));
      await t.sleep(2500);
    }
  }
  if (!ONLY || ONLY === 'dog') {
    // the dog comes along and plays with an apple now and then, but keeps off the run and sits while it is at work
    await t.ev('__p.placeAt(12.4, 1.6)');
    await t.sleep(1500);
    await t.ev("__p.tap('hond')");
    ok('it comes along', await until("__p.toy('dog').mode === 'follow'", 12));
    await t.ev('__p.placeAt(-7.4, 11.6)');
    const watch = async (what, secs) => {
      const m = {};
      let inside = 0,
        far = null;
      for (let i = 0; i < secs * 2; i++) {
        const d = await toy('dog'),
          [x, z] = d.at;
        m[d.mode] = (m[d.mode] || 0) + 1;
        if (i > 16 && x > -12.4 && x < -3.1 && z > 7.5 && z < 11.17) inside++;
        far = [x.toFixed(1), z.toFixed(1), d.frame];
        await t.sleep(500);
      }
      console.log('    ', what, JSON.stringify(m), 'inside', inside, 'at the end', far.join(' '));
      return { m, inside };
    };
    await watch('coming', 9);
    await call('waterrad', 'tapCrate', 0);
    const a = await watch('a crate burst', 12);
    await call('waterrad', 'letGo');
    await t.sleep(1500);
    const b = await watch('an apple on its way', 10);
    await t.shot('tmp-shots/garden-dog.png');
    ok('it leaves the run alone', !a.inside && !b.inside);
    ok('and only watches while one rolls', !b.m.fetch && !b.m.bring);
    let got = 0;
    for (let i = 0; i < 6 && !got; i++) {
      const c = await watch('later', 8);
      got = c.m.fetch || 0;
    }
    ok('and later it fetches one', got > 0);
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
    ok('a new petal at the table', (await toy('kas')).petals === 5);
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
      await until("__p.toy('bloemenvrouw').boxes.post === 3 && !__p.toy('bloemenvrouw').flying", 12)
    );
    ok(
      'and in no other',
      JSON.stringify((await lady()).boxes).match(/3/g).length === 1,
      JSON.stringify((await lady()).boxes)
    );
    ok('kept', (await t.ev('__p.gear().tuin.boxes.post.length')) === 3);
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
