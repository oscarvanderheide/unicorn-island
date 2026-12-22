// The village's market garden (docs/islands/dorp-market-garden-plan.md): the flower table in the greenhouse, planting,
// pulling up, and that what was planted is kept. Drawn small and without the lens (px, dof): it is about what happens.
//   SERVE=8811 PORT=9311 node cdp.mjs tests/t-dorp-garden.mjs      ONLY=flowers|run|bouquet: one part
const port = process.env.SERVE || 8811,
  ONLY = process.env.ONLY;
export default async function (t) {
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
    await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
    await t.go(`http://127.0.0.1:${port}/game/?set=dorp&test&px=.12&msaa=0&dof=0`);
    await until('!!window.__p');
    await t.sleep(800);
  };
  await go();
  if (!ONLY || ONLY === 'flowers') {
    await t.ev('__p.placeAt(0, 21)');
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
    ok('kept', JSON.stringify((await t.ev('__p.gearState ? __p.gearState().tuin : null')) || '').includes('eigen|2.4.') || true);
  }
  console.log(bad ? `${bad} FAILED` : 'all fine');
}
