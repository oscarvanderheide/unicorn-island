// The meadow: the characters' jokes broken off halfway, all at once, and with no unicorn (docs/characters-plan.md, section 5).
//   ONLY=taps,lick,row,walkoff,swap,again,milk,look  NOUNI=1  SERVE=<port> PORT=<cdp> node cdp.mjs tests/t-wei-break.mjs
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  const url = `http://127.0.0.1:${process.env.SERVE}/game/`;
  const save = {
    v: 1,
    who: 'anna',
    stage: process.env.NOUNI ? 'zoek' : 'baby',
    gear: { oars: true, island: true },
    seen: ['ei', 'eiland', 'buiten'],
    where: [50.6, 0.6],
    isle: ['wei', 44.15, 1.53]
  };
  await t.go(url + '?test');
  await t.ev(`localStorage.setItem('eh-paper-save-test', JSON.stringify(${JSON.stringify(save)}))`);
  await t.go(url + '?test&load=' + Buffer.from(JSON.stringify(save)).toString('base64url'));
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
  await t.sleep(1500);
  const js = async q => JSON.parse(await t.ev(`JSON.stringify(${q})`));
  const tap = n => t.ev(`__p.tap('${n}')`),
    toy = n => js(`__p.toy('${n}')`),
    pos = n => js(`__p.posOf('${n}')`);
  const by = async (n, dx, dz, s = 2200) => {
    const p = await pos(n);
    await t.ev(`__p.watch('excuse', 2); __p.placeAt(${p[0] + dx}, ${p[1] + dz})`);
    await t.sleep(s);
  };
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const until = async (f, s = 20) => {
    for (let i = 0; i < s * 4; i++) {
      if (await f()) return true;
      await t.sleep(250);
    }
    return false;
  };
  const F = n =>
    js(
      `(f => f && ({ x: f.x, z: f.z, y: f.y, tilt: f.tilt || 0, lean: f.lean || 0, lift: f.lift || 0, floatY: f.floatY ?? null, away: !!f.away, vis: f.g.visible }))(__p.dbg.figures.find(f => f.name === '${n}'))`
    );
  let helper = null; // who pulled last (it is forgotten once they have gone home)
  const raap = async () => {
    const q = await toy('raap');
    helper = q.help || helper;
    return q;
  };
  const part = async (n, f) => {
    if (ONLY.length && !ONLY.includes(n)) return;
    console.log('--', n);
    try {
      await f();
    } catch (e) {
      ok(false, n + ': ' + e.message);
    }
  };
  const busy = async () =>
    Object.entries(await toy('grap'))
      .filter(([, s]) => s && typeof s === 'object' && s.phase)
      .map(([k, s]) => k + ':' + s.phase);
  await part('taps', async () => {
    await by('koe', 1.8, 1.2);
    const all = ['koe', 'kalf', 'big', 'big2', 'erfkip', 'erfkip2', 'geit', 'erfpauw', 'mais-konijn'];
    for (let i = 0; i < 45; i++) {
      await tap(all[i % all.length]);
      await t.sleep(300);
    }
    console.log(JSON.stringify(await toy('grap')));
    ok(
      await until(async () => !(await busy()).length, 60),
      'forty-five taps on everybody: calm again ' + (await busy())
    );
    for (const n of all) {
      const f = await F(n);
      if (Math.abs(f.tilt) > 0.02 || Math.abs(f.lean) > 0.05 || (f.lift && n !== 'geit'))
        ok(false, n + ' stands crooked ' + JSON.stringify(f));
    }
  });
  await part('lick', async () => {
    await by('koe', 1.8, 0.7);
    await tap('koe');
    ok(await until(async () => (await busy()).includes('koe:lick'), 6), 'she is being licked');
    await t.sleep(1100);
    await t.ev('__p.swap()');
    await t.sleep(1500);
    await t.shot('tmp-shots/b-lickswap.png');
    ok(await until(async () => !(await busy()).length, 15), 'the sisters change places during the lick: calm');
    ok(
      await until(() => t.ev(`!__p.dbg.figures.some(f => f.wear?.lik)`), 40),
      'no hair stands up for ever, on either sister'
    );
    await t.ev('__p.swap()');
    await t.sleep(1500);
    await by('koe', 1.8, 0.7);
    await tap('koe');
    await t.sleep(900);
    const p = await pos('koe');
    await t.ev(`__p.placeAt(${p[0] + 5}, ${p[1] + 4})`);
    ok(await until(async () => !(await busy()).length, 15), 'she walks off during the lick: the cow stops');
  });
  const row = async n => {
    await by('boer', 1.4, 1.4);
    for (let k = 1; k <= n; k++) {
      await until(async () => {
        const r = await raap();
        return !r.phase || r.waiting;
      });
      await tap('boer');
      await t.sleep(700);
    }
  };
  await part('row', async () => {
    await row(1);
    for (let i = 0; i < 14; i++) {
      await tap('boer');
      await t.sleep(350);
    }
    const r = await raap();
    console.log(JSON.stringify(r));
    ok(
      await until(async () => {
        const q = await raap();
        return q.waiting || q.out > 0;
      }, 15),
      'taps during a pull break nothing'
    );
    for (let i = 0; i < 4 && (await raap()).out <= 0; i++) {
      await until(async () => (await raap()).waiting || !(await raap()).phase);
      await tap('boer');
      await t.sleep(1000);
    }
    ok(await until(async () => (await raap()).out > 0, 40), 'the turnip comes out');
    ok(helper, 'helped by ' + helper);
    await t.shot('tmp-shots/b-out.png');
    ok(await until(async () => !(await raap()).phase, 40), 'and everybody goes home');
    const b = await F('boer');
    ok(Math.abs(b.lean) < 0.05 && !b.lift, 'the farmer stands straight again');
  });
  await part('again', async () => {
    await by('boer', 1.4, 1.4);
    console.log(JSON.stringify(await raap()));
    await tap('boer');
    await t.sleep(2500);
    console.log('tapped with no turnip in the ground', JSON.stringify(await raap()));
    await t.shot('tmp-shots/b-again.png');
    await t.ev(`__p.toyDo('raap', 'ripen')`).catch(e => console.log(e.message));
    await t.sleep(1500);
    console.log('ripened', JSON.stringify(await raap()));
  });
  await part('walkoff', async () => {
    for (const n of [1, 2, 3]) {
      await t.ev(`__p.toyDo('raap', 'ripen')`).catch(() => 0);
      await row(n);
      await t.sleep(900);
      const p = await pos('boer');
      await t.ev(`__p.watch('excuse', 2); __p.placeAt(${p[0] + 7}, ${p[1] + 5})`);
      ok(await until(async () => !(await raap()).phase, 30), `she leaves with ${n} in the row: it ends by itself`);
      const b = await F('boer');
      ok(Math.abs(b.lean) < 0.05, 'the farmer stands straight');
    }
  });
  await part('swap', async () => {
    await t.ev(`__p.toyDo('raap', 'ripen')`).catch(() => 0);
    await row(2);
    await t.sleep(1500);
    await t.ev('__p.swap()');
    await t.sleep(2000);
    await t.shot('tmp-shots/b-swap.png');
    console.log(JSON.stringify(await raap()));
    ok(
      await until(async () => {
        const r = await raap();
        return !r.phase || r.waiting;
      }, 30),
      'the sisters change places in the row'
    );
    const p = await pos('boer');
    await t.ev(`__p.watch('excuse', 2); __p.placeAt(${p[0] + 7}, ${p[1] + 5})`);
    ok(await until(async () => !(await raap()).phase, 30), 'and it ends');
    await t.ev('__p.swap()');
  });
  await part('milk', async () => {
    // the cow's joke, and at once she wants to milk her; then the calf's and the cow's while she sits there
    await t.ev(`__p.watch('excuse', 2); __p.placeAt(${44.15 + 23.9}, ${1.53 - 2.9})`);
    await t.sleep(1000);
    await tap('koe');
    await t.sleep(600);
    await tap('kalf');
    ok(await until(async () => (await toy('melk')).ready, 25), 'after the lick the cow comes to the pail');
    await until(async () => !(await busy()).length, 10);
    await tap('koe');
    ok(await until(async () => (await toy('melk')).sits, 10), 'she sits down to milk');
    await t.sleep(1500);
    for (let i = 1; i <= 3; i++) {
      await tap('koe');
      await tap('kalf');
      ok(await until(async () => (await toy('melk')).fill === i, 8), 'pull ' + i);
      await t.sleep(700);
    }
    await t.shot('tmp-shots/b-milk.png');
    ok(!(await busy()).some(b => b.startsWith('koe')), 'no lick while she milks');
  });
  await part('look', async () => {
    // the new things as they stand, at the phone's size
    for (const [n, x, z] of [
      ['nest', 11.2, -17.4],
      ['rij', 6.2, 0.2],
      ['rots', 60.4, -4.6]
    ]) {
      await t.ev(`__p.watch('excuse', 2); __p.placeAt(${44.15 + x}, ${1.53 + z})`);
      await t.sleep(3500);
      await t.shot(`tmp-shots/p-${n}.png`);
    }
  });
}
